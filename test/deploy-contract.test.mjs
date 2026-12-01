import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const deployScript = readFileSync(new URL("../scripts/deploy.mjs", import.meta.url), "utf8");
const workflow = readFileSync(new URL("../.github/workflows/deploy.yml", import.meta.url), "utf8");

test("Worker deploy does not require or write an ingestion bearer secret", () => {
  assert.doesNotMatch(deployScript, /INGEST_TOKEN|secrets-file|\.wrangler-secrets\.json/);
  assert.match(deployScript, /"deploy", "--config", configPath/);
  assert.match(workflow, /CLOUDFLARE_ACCOUNT_ID/);
  assert.match(workflow, /CLOUDFLARE_API_TOKEN/);
  assert.doesNotMatch(workflow, /INGEST_TOKEN/);
});

test("Worker deploy keeps the test gate before production deployment", () => {
  assert.match(workflow, /deploy:\s*\n\s*needs: test/);
  assert.match(workflow, /if: github\.event_name == 'push' && github\.ref == 'refs\/heads\/main'/);
});

test("TIRÓN ingestion uses Cloudflare Access service credentials from Windows Credential Manager, never Bearer", () => {
  const script = readFileSync(new URL("../scripts/tiron/invoke-ingest.ps1", import.meta.url), "utf8");
  assert.match(script, /didi-dash\/CF_ACCESS_CLIENT_ID/);
  assert.match(script, /didi-dash\/CF_ACCESS_CLIENT_SECRET/);
  assert.match(script, /CF-Access-Client-Id/);
  assert.match(script, /CF-Access-Client-Secret/);
  assert.doesNotMatch(script, /INGEST_TOKEN|Authorization.*Bearer/);
});

test("TIRÓN credential provisioning stores the service-token pair in Windows Credential Manager without plaintext output", () => {
  const script = readFileSync(new URL("../scripts/tiron/set-access-credentials.ps1", import.meta.url), "utf8");
  assert.match(script, /Read-Host .* -AsSecureString/);
  assert.match(script, /CredWriteW/);
  assert.match(script, /didi-dash\/CF_ACCESS_CLIENT_ID/);
  assert.match(script, /didi-dash\/CF_ACCESS_CLIENT_SECRET/);
  assert.match(script, /ZeroFreeBSTR/);
  assert.doesNotMatch(script, /Write-Output.*secret|INGEST_TOKEN|Authorization.*Bearer/i);
});
