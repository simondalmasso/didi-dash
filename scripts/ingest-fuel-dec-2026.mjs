const records = [
  { id: "fuel-user-20261204-30000", date: "2026-12-04", total_ars: 30000, station: null, full_tank: 0 },
  { id: "fuel-user-20261207-30000", date: "2026-12-07", total_ars: 30000, station: null, full_tank: 0 },
  { id: "fuel-user-20261209-25000", date: "2026-12-09", total_ars: 25000, station: null, full_tank: 0 },
  { id: "fuel-user-20261211-40000", date: "2026-12-11", total_ars: 40000, station: null, full_tank: 0 }
];
if (!process.env.INGEST_TOKEN || !process.env.WORKER_URL) throw new Error("Required ingestion environment is missing.");
const headers = { authorization: `Bearer ${process.env.INGEST_TOKEN}`, "content-type": "application/json" };
const body = JSON.stringify({ trips: [], rewards: [], fuel: records, sessions: [], withdrawals: [] });
async function ingest(dry) {
  const response = await fetch(`${process.env.WORKER_URL}/api/ingest${dry ? "?dry=1" : ""}`, { method: "POST", headers, body });
  const payload = await response.json();
  if (!response.ok) throw new Error(`ingest HTTP ${response.status}: ${JSON.stringify(payload)}`);
  return payload;
}
const preview = await ingest(true);
if (preview.dry_run !== true || preview.fuel?.received !== 4 || preview.fuel?.inserted !== 4 ||
    preview.fuel?.duplicates !== 0 || preview.fuel?.ambiguous !== 0 || preview.inserted !== 4) {
  throw new Error(`dry-run guard failed; no commit performed: ${JSON.stringify(preview)}`);
}
console.log("DRY_RUN_OK", JSON.stringify(preview));
const committed = await ingest(false);
if (committed.dry_run !== false || committed.fuel?.inserted !== 4 ||
    committed.fuel?.duplicates !== 0 || committed.fuel?.ambiguous !== 0 || committed.inserted !== 4) {
  throw new Error(`commit response did not match preview: ${JSON.stringify(committed)}`);
}
const response = await fetch(`${process.env.WORKER_URL}/api/export`);
if (!response.ok) throw new Error(`export HTTP ${response.status}`);
const ledger = await response.json();
const found = ledger.fuel.filter(x => records.some(r => r.date === x.date && r.total_ars === x.total_ars && r.id === x.id));
const fuelTotal = ledger.fuel.reduce((s, x) => s + Number(x.total_ars || 0), 0);
const cashAfterFuel = ledger.trips.reduce((s, x) => s + Number(x.amount || 0), 0) + ledger.rewards.reduce((s, x) => s + Number(x.amount || 0), 0) - fuelTotal;
if (found.length !== 4 || ledger.fuel.length !== 20 || Math.abs(fuelTotal - 655000.06) > 0.01 ||
    Math.abs(cashAfterFuel - 1558465.94) > 0.01 || ledger.truncated?.fuel !== false) {
  throw new Error(`post-commit verification failed: ${JSON.stringify({ found: found.length, fuel_count: ledger.fuel.length, fuelTotal, cashAfterFuel })}`);
}
console.log("COMMIT_OK", JSON.stringify(committed));
console.log("POST_EXPORT_OK", JSON.stringify({ exported_at: ledger.exported_at, trips: ledger.trips.length, rewards: ledger.rewards.length, fuel: ledger.fuel.length, fuel_total_ars: fuelTotal, cash_after_fuel: cashAfterFuel, new_rows: found }));
