import { createRemoteJWKSet, jwtVerify } from "jose";

const jwksByIssuer = new Map();
const ACCESS_JWKS_PATH = "/cdn-cgi/access/certs";

function accessIssuer(value) {
  if (typeof value !== "string" || !value.trim()) throw new Error("Cloudflare Access team domain is not configured");
  const url = new URL(value);
  if (url.protocol !== "https:" || !url.hostname.endsWith(".cloudflareaccess.com") ||
      url.username || url.password || url.search || url.hash ||
      (url.pathname !== "/" && url.pathname !== "")) {
    throw new Error("Cloudflare Access team domain must be an HTTPS cloudflareaccess.com origin");
  }
  return url.origin;
}

function remoteJwks(issuer) {
  let keySet = jwksByIssuer.get(issuer);
  if (!keySet) {
    keySet = createRemoteJWKSet(new URL(ACCESS_JWKS_PATH, issuer), {
      timeoutDuration: 5000, cooldownDuration: 30000, cacheMaxAge: 10 * 60 * 1000
    });
    jwksByIssuer.set(issuer, keySet);
  }
  return keySet;
}

export async function verifyAccessAssertion(assertion, {
  issuer, audience, allowedEmail, serviceTokenClientId
}, keySet) {
  if (typeof assertion !== "string" || !assertion.trim()) throw new Error("Cloudflare Access assertion is missing");
  if (typeof audience !== "string" || !audience.trim()) throw new Error("Cloudflare Access audience is not configured");
  if (typeof allowedEmail !== "string" || !allowedEmail.trim()) throw new Error("Cloudflare Access allowed email is not configured");
  if (typeof serviceTokenClientId !== "string" || !serviceTokenClientId.trim()) {
    throw new Error("Cloudflare Access service token client ID is not configured");
  }

  const normalizedIssuer = accessIssuer(issuer);
  const { payload } = await jwtVerify(assertion, keySet ?? remoteJwks(normalizedIssuer), {
    issuer: normalizedIssuer,
    audience,
    algorithms: ["RS256"],
    requiredClaims: ["iss", "aud", "sub", "exp", "iat", "type"],
    maxTokenAge: "10m",
    clockTolerance: 5
  });
  if (payload.type !== "app") throw new Error("Cloudflare Access token type is not allowed");

  const email = typeof payload.email === "string" ? payload.email.trim().toLowerCase() : "";
  if (email && email === allowedEmail.trim().toLowerCase() && payload.sub) {
    return { type: "user", email, subject: String(payload.sub) };
  }

  // Access service-token assertions carry the Client ID in common_name and an empty sub.
  const commonName = typeof payload.common_name === "string" ? payload.common_name : "";
  if (commonName && commonName === serviceTokenClientId && payload.sub === "") {
    return { type: "service", clientId: commonName };
  }
  throw new Error("Cloudflare Access identity is not allowed");
}

export async function authenticateCloudflareAccess(request, env) {
  const issuer = env?.CF_ACCESS_TEAM_DOMAIN;
  const audience = env?.CF_ACCESS_AUD;
  const allowedEmail = env?.CF_ACCESS_ALLOWED_EMAIL;
  const serviceTokenClientId = env?.CF_ACCESS_SERVICE_TOKEN_CLIENT_ID;
  if (!issuer || !audience || !allowedEmail || !serviceTokenClientId) {
    return { ok: false, status: 503, code: "access_not_configured", message: "Cloudflare Access is not configured" };
  }

  const assertion = request.headers.get("cf-access-jwt-assertion");
  if (!assertion) {
    return { ok: false, status: 401, code: "access_required", message: "Sign in with the authorized Cloudflare Access account" };
  }

  try {
    const identity = await verifyAccessAssertion(assertion, {
      issuer, audience, allowedEmail, serviceTokenClientId
    });
    return { ok: true, identity };
  } catch (error) {
    const forbidden = error?.message === "Cloudflare Access identity is not allowed";
    return {
      ok: false, status: forbidden ? 403 : 401,
      code: forbidden ? "access_denied" : "invalid_access_assertion",
      message: forbidden ? "This Cloudflare Access identity is not authorized" : "Cloudflare Access assertion is invalid or expired"
    };
  }
}
