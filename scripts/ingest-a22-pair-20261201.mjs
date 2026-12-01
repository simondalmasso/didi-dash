import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const BASE = "https://didi-dash.simondalmasso44.workers.dev";
const TOKEN = process.env.INGEST_TOKEN;
if (!TOKEN || TOKEN.length < 32) throw new Error("INGEST_TOKEN is unavailable to this workflow.");

const PAYLOAD = {
  trips: [
    {
      date: "2026-11-25",
      start: "21:43",
      amount: 2700,
      km: null,
      km_source: "unknown",
      min: 0,
      platform: "didi",
      source: "a22_same_minute_pair"
    },
    {
      date: "2026-11-25",
      start: "21:43",
      amount: 3400,
      km: null,
      km_source: "unknown",
      min: 0,
      platform: "didi",
      source: "a22_same_minute_pair"
    }
  ]
};

const outDir = path.join(process.env.GITHUB_WORKSPACE || process.cwd(), "a22-pair-artifacts");
await mkdir(outDir, { recursive: true });

async function save(name, value) {
  await writeFile(path.join(outDir, name), JSON.stringify(value, null, 2) + "\n", "utf8");
}

function completeExport(ledger) {
  return ledger && typeof ledger === "object" &&
    Array.isArray(ledger.trips) &&
    Array.isArray(ledger.rewards) &&
    Array.isArray(ledger.fuel) &&
    Array.isArray(ledger.sessions) &&
    Array.isArray(ledger.withdrawals) &&
    ledger.truncated &&
    Object.values(ledger.truncated).length === 5 &&
    Object.values(ledger.truncated).every((value) => value === false);
}

async function readExport(label) {
  const response = await fetch(BASE + "/api/export?_=" + Date.now(), {
    headers: {
      accept: "application/json",
      "cache-control": "no-cache",
      pragma: "no-cache"
    }
  });
  const body = await response.json().catch(() => null);
  if (!response.ok || !completeExport(body)) {
    throw new Error(label + " export failed or is incomplete (HTTP " + response.status + ").");
  }
  return body;
}

async function postIngest(dryRun) {
  const url = BASE + "/api/ingest" + (dryRun ? "?dry=1" : "");
  const response = await fetch(url, {
    method: "POST",
    headers: {
      authorization: "Bearer " + TOKEN,
      "content-type": "application/json",
      accept: "application/json"
    },
    body: JSON.stringify(PAYLOAD)
  });
  const body = await response.json().catch(() => null);
  if (!response.ok || !body?.ok || body.dry_run !== dryRun) {
    throw new Error("Ingest request failed (HTTP " + response.status + ").");
  }
  return { status: response.status, body };
}

function expectedTripSummary(result) {
  return result?.trips?.received === 2 &&
    result.trips.inserted === 2 &&
    result.trips.updated === 0 &&
    result.trips.duplicates === 0 &&
    result.trips.ambiguous === 0 &&
    result.inserted === 2 &&
    result.updated === 0 &&
    result.duplicates === 0 &&
    result.ambiguous === 0;
}

const pre = await readExport("PRE");
await save("ledger-pre.json", pre);

const priorDay = pre.trips.filter((row) => row.date === "2026-11-25");
const priorDayGross = priorDay.reduce((sum, row) => sum + Number(row.amount || 0), 0);
assert.equal(priorDay.length, 19, "25 Nov trip count changed; stop for review.");
assert.equal(priorDayGross, 68000, "25 Nov trip gross changed; stop for review.");
assert.equal(
  pre.trips.filter((row) =>
    row.date === "2026-11-25" &&
    row.start === "21:43" &&
    String(row.platform || "").toLowerCase() === "didi"
  ).length,
  0,
  "The 21:43 slot is no longer empty; stop for collision review."
);

const preview = await postIngest(true);
await save("preview-receipt.json", preview);
if (!expectedTripSummary(preview.body)) {
  throw new Error("PREVIEW GATE FAILED; production was not written. See preview receipt.");
}
console.log("PREVIEW PASS: 2 distinct A22 cards, 0 updates, 0 duplicates, 0 ambiguous. KV unchanged.");

const commit = await postIngest(false);
await save("commit-receipt.json", commit);
if (!expectedTripSummary(commit.body)) {
  throw new Error("COMMIT RESPONSE DID NOT MATCH THE APPROVED PREVIEW. Post-export reconciliation is required.");
}

const post = await readExport("POST");
await save("ledger-post.json", post);

assert.equal(post.trips.length, pre.trips.length + 2, "Unexpected trip collection delta.");
const priorById = new Map(pre.trips.map((row) => [row.id, row]));
assert.equal(priorById.size, pre.trips.length, "PRE has non-unique trip IDs; stop for review.");
for (const row of post.trips) {
  if (priorById.has(row.id)) {
    assert.deepStrictEqual(row, priorById.get(row.id), "A pre-existing trip changed.");
    priorById.delete(row.id);
  }
}
assert.equal(priorById.size, 0, "A pre-existing trip is missing from POST.");
for (const collection of ["rewards", "fuel", "sessions", "withdrawals"]) {
  assert.deepStrictEqual(post[collection], pre[collection], collection + " changed unexpectedly.");
}

const imported = post.trips.filter((row) =>
  row.date === "2026-11-25" &&
  row.start === "21:43" &&
  row.source === "a22_same_minute_pair"
);
assert.equal(imported.length, 2, "POST does not contain exactly the two marked A22 cards.");
assert.deepStrictEqual(imported.map((row) => row.amount).sort((a, b) => a - b), [2700, 3400]);
assert.ok(imported.every((row) =>
  row.platform === "didi" &&
  row.km == null &&
  row.km_source === "unknown" &&
  Number(row.min) === 0
), "A22 records contain a guessed distance/duration or unexpected platform.");

const postDay = post.trips.filter((row) => row.date === "2026-11-25");
const postDayGross = postDay.reduce((sum, row) => sum + Number(row.amount || 0), 0);
assert.equal(postDay.length, 21);
assert.equal(postDayGross, 74100);
const beforeGross = pre.trips.reduce((sum, row) => sum + Number(row.amount || 0), 0);
const afterGross = post.trips.reduce((sum, row) => sum + Number(row.amount || 0), 0);
assert.equal(afterGross - beforeGross, 6100);

console.log("COMMIT PASS: 2 A22 trips inserted.");
console.log(
  "POST RECONCILED: " +
  pre.trips.length + " → " + post.trips.length + " trips; " +
  "25 Nov " + priorDay.length + " / ARS " + priorDayGross +
  " → " + postDay.length + " / ARS " + postDayGross + "; " +
  "delta ARS " + (afterGross - beforeGross) + "."
);
console.log("Rewards, fuel, sessions and withdrawals are byte-equivalent to PRE; all five collections are complete.");
console.log("Distance and duration remain unknown; source is marked A22 same-minute pair.");
