import assert from "node:assert/strict";
import test from "node:test";
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT } from "jose";
import { verifyAccessAssertion } from "../src/access-auth.mjs";

const ISSUER = "https://didi-team.cloudflareaccess.com";
const AUDIENCE = "didi-dash-ingest-audience";
const EMAIL = "owner@example.test";
const SERVICE_CLIENT_ID = "aabbccddeeff00112233445566778899.access.example.com";
const CONFIG = { issuer: ISSUER, audience: AUDIENCE, allowedEmail: EMAIL, serviceTokenClientId: SERVICE_CLIENT_ID };

async function fixture() {
  const { privateKey, publicKey } = await generateKeyPair("RS256");
  const jwk = await exportJWK(publicKey);
  Object.assign(jwk, { kid: "test-access-key", alg: "RS256", use: "sig" });
  const jwks = createLocalJWKSet({ keys: [jwk] });
  async function token(overrides = {}) {
    const now = Math.floor(Date.now() / 1000);
    return new SignJWT({
      type: "app", email: overrides.email ?? EMAIL, ...(overrides.claims ?? {})
    })
      .setProtectedHeader({ alg: "RS256", kid: "test-access-key", typ: "JWT" })
      .setIssuer(overrides.issuer ?? ISSUER)
      .setAudience(overrides.audience ?? AUDIENCE)
      .setSubject(overrides.subject ?? "test-user")
      .setIssuedAt(now)
      .setNotBefore(now)
      .setExpirationTime(overrides.expiration ?? now + 300)
      .sign(privateKey);
  }
  return { jwks, token };
}

test("accepts the allowlisted human identity", async () => {
  const keys = await fixture();
  const identity = await verifyAccessAssertion(await keys.token(), CONFIG, keys.jwks);
  assert.deepEqual(identity, { type: "user", email: EMAIL, subject: "test-user" });
});

test("rejects a different audience", async () => {
  const keys = await fixture();
  const assertion = await keys.token({ audience: "other-app" });
  await assert.rejects(() => verifyAccessAssertion(assertion, CONFIG, keys.jwks), /aud/i);
});

test("rejects a different issuer", async () => {
  const keys = await fixture();
  const assertion = await keys.token({ issuer: "https://attacker.cloudflareaccess.com" });
  await assert.rejects(() => verifyAccessAssertion(assertion, CONFIG, keys.jwks), /iss/i);
});

test("rejects an email outside the allowlist", async () => {
  const keys = await fixture();
  const assertion = await keys.token({ email: "someone-else@example.com" });
  await assert.rejects(() => verifyAccessAssertion(assertion, CONFIG, keys.jwks), /not allowed/i);
});

test("rejects expired assertions", async () => {
  const keys = await fixture();
  const assertion = await keys.token({ expiration: Math.floor(Date.now() / 1000) - 60 });
  await assert.rejects(() => verifyAccessAssertion(assertion, CONFIG, keys.jwks), /exp/i);
});

test("accepts only the exact configured service-token Client ID", async () => {
  const keys = await fixture();
  const assertion = await keys.token({ subject: "", email: "", claims: { common_name: SERVICE_CLIENT_ID } });
  const identity = await verifyAccessAssertion(assertion, CONFIG, keys.jwks);
  assert.deepEqual(identity, { type: "service", clientId: SERVICE_CLIENT_ID });
});

test("rejects a different service-token Client ID", async () => {
  const keys = await fixture();
  const assertion = await keys.token({ subject: "", email: "", claims: { common_name: "other-client.access.example.com" } });
  await assert.rejects(() => verifyAccessAssertion(assertion, CONFIG, keys.jwks), /not allowed/i);
});

test("rejects insecure and non-team issuer origins", async () => {
  const keys = await fixture();
  const assertion = await keys.token();
  for (const issuer of ["http://localhost:8787", "https://example.com", "https://team.cloudflareaccess.com/path"]) {
    await assert.rejects(() => verifyAccessAssertion(assertion, { ...CONFIG, issuer }, keys.jwks));
  }
});

test("accepts a Cloudflare service-token JWT without an optional nbf claim", async () => {
  const { privateKey, publicKey } = await generateKeyPair("RS256");
  const jwk = await exportJWK(publicKey);
  Object.assign(jwk, { kid: "service-no-nbf", alg: "RS256", use: "sig" });
  const jwks = createLocalJWKSet({ keys: [jwk] });
  const now = Math.floor(Date.now() / 1000);
  const assertion = await new SignJWT({ type: "app", common_name: SERVICE_CLIENT_ID })
    .setProtectedHeader({ alg: "RS256", kid: "service-no-nbf", typ: "JWT" })
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setSubject("")
    .setIssuedAt(now)
    .setExpirationTime(now + 300)
    .sign(privateKey);
  const identity = await verifyAccessAssertion(assertion, CONFIG, jwks);
  assert.deepEqual(identity, { type: "service", clientId: SERVICE_CLIENT_ID });
});
