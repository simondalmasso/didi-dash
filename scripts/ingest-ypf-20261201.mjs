const BASE = "https://didi-dash.simondalmasso44.workers.dev";
const token = process.env.INGEST_TOKEN;
if (!token || token.length < 32) throw new Error("INGEST_TOKEN is unavailable to this workflow.");

const payload = {
  fuel: [
    {
      date: "2026-11-30",
      time: "22:58",
      station: "YPF Super",
      total_ars: 40000,
      liters: null,
      odometer_km: null,
      full_tank: false
    },
    {
      date: "2026-11-28",
      time: "22:37",
      station: "YPF Super",
      total_ars: 40000.03,
      liters: null,
      odometer_km: null,
      full_tank: false
    },
    {
      date: "2026-11-28",
      time: "03:47",
      station: "YPF Super",
      total_ars: 40000.03,
      liters: null,
      odometer_km: null,
      full_tank: false
    }
  ]
};

async function postIngest(dryRun) {
  const url = BASE + "/api/ingest" + (dryRun ? "?dry=1" : "");
  const response = await fetch(url, {
    method: "POST",
    headers: {
      authorization: "Bearer " + token,
      "content-type": "application/json",
      accept: "application/json"
    },
    body: JSON.stringify(payload)
  });
  const body = await response.json().catch(() => null);
  if (!response.ok || !body?.ok || body.dry_run !== dryRun) {
    throw new Error("Ingest request failed (HTTP " + response.status + "): " + JSON.stringify(body));
  }
  return body;
}

const preview = await postIngest(true);
if (preview.fuel?.received !== 3 ||
    preview.fuel?.inserted !== 3 ||
    preview.fuel?.duplicates !== 0 ||
    preview.fuel?.ambiguous !== 0 ||
    preview.inserted !== 3 ||
    preview.duplicates !== 0 ||
    preview.ambiguous !== 0) {
  throw new Error("PREVIEW GATE FAILED; KV was not changed: " + JSON.stringify(preview));
}
console.log("PREVIEW PASS: 3 new YPF fuel records, 0 duplicates, 0 ambiguous. No write performed.");

const commit = await postIngest(false);
if (commit.fuel?.received !== 3 ||
    commit.fuel?.inserted !== 3 ||
    commit.fuel?.duplicates !== 0 ||
    commit.fuel?.ambiguous !== 0 ||
    commit.inserted !== 3) {
  throw new Error("COMMIT RESPONSE DID NOT MATCH THE APPROVED PREVIEW: " + JSON.stringify(commit));
}

const exported = await fetch(BASE + "/api/export?_=" + Date.now(), {
  headers: { accept: "application/json", "cache-control": "no-cache" }
});
if (!exported.ok) throw new Error("Post-commit export failed: HTTP " + exported.status);
const ledger = await exported.json();
const expected = payload.fuel;
const present = expected.every((item) => ledger.fuel.some((row) =>
  row.date === item.date &&
  row.time === item.time &&
  row.station === item.station &&
  Number(row.total_ars) === item.total_ars &&
  row.liters == null &&
  row.odometer_km == null
));
const fuelTotal = ledger.fuel.reduce((sum, row) => sum + Number(row.total_ars || 0), 0);
const complete = ledger.truncated &&
  Object.values(ledger.truncated).every((value) => value === false);
if (ledger.trips.length !== 493 || ledger.fuel.length !== 15 ||
    Math.abs(fuelTotal - 500000.06) > 0.001 ||
    !present || !complete) {
  throw new Error("POST-EXPORT RECONCILIATION FAILED: " + JSON.stringify({
    trips: ledger.trips.length,
    fuel: ledger.fuel.length,
    fuelTotal,
    newPurchasesPresent: present,
    truncated: ledger.truncated
  }));
}
console.log("COMMIT PASS: 3 YPF records inserted.");
console.log("EXPORT RECONCILED: 493 trips unchanged; 15 fuel purchases; ARS " + fuelTotal.toFixed(2) + "; all collections complete.");
for (const item of expected) {
  console.log(item.date + " " + item.time + " — ARS " + item.total_ars.toFixed(2) + " — " + item.station);
}
