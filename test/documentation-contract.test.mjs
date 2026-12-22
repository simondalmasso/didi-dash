import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const agents = read("../AGENTS.md");
const status = read("../docs/DATA-STATUS.md");
const readme = read("../README.md");
const schema = read("../docs/DATA-FINA-SCHEMA.md");
const oldPlan = read("../docs/plans/2026-11-11-didi-dash-import-audit.md");
const extraccion = read("../docs/EXTRACCION-A22.md");
const runbook = read("../scripts/tiron/README_RUNBOOK.md");

test("agent contract records privacy, safe preview/commit, fuel and verification boundaries", () => {
  assert.match(agents, /docs\/DATA-STATUS\.md/);
  assert.match(agents, /passenger names, phone numbers, pickup\/drop-off addresses/i);
  assert.match(agents, /\?dry=1/);
  assert.match(agents, /dialog.*memory|memory.*dialog/i);
  assert.doesNotMatch(agents, /DPAPI|local Companion/i);
  assert.match(agents, /undated.*stable id/i);
  assert.match(agents, /npm test/);
});

test("data status records the A22 2026-11-14 production reconciliation without passenger data", () => {
  assert.match(status, /18/);
  assert.match(status, /ARS 106,400/);
  assert.match(status, /96\.0 km/);
  assert.match(status, /14,135 s/);
  assert.match(status, /17 \/ 18/);
  assert.match(status, /22:25/);
  assert.match(status, /ARS 900 remains unexplained/);
  assert.match(status, /2026-11-14/);
  assert.match(status, /ARS 30,000/);
  assert.match(status, /three pre-existing undated/i);
  assert.match(status, /zero synced work sessions/i);
  assert.doesNotMatch(status, /\b\d{2,4} [A-Z][a-z]+ \d{1,4},/);
});

test("README documents detailed trip fields, browser-memory credential, and preview", () => {
  assert.match(readme, /duration_seconds/);
  assert.match(readme, /fare_breakdown/);
  assert.match(readme, /daily journey timeline/i);
  assert.match(readme, /unclassified/i);
  assert.match(readme, /dialog.*memory/i);
  assert.doesNotMatch(readme, /DPAPI|Companion/);
  assert.match(readme, /authenticated dry-run preview/i);
  assert.match(readme, /GET \/api\/withdrawals/);
  assert.match(oldPlan, /Historical proposal — superseded for v1/);
});
test("data-fina documentation preserves the historical sample and records the current production snapshot", () => {
  assert.match(status, /209/);
  assert.match(status, /ARS 800,900/);
  assert.match(status, /ARS 109,300/);
  assert.match(status, /ARS 710,200/);
  assert.match(status, /668\.2 km/);
  assert.match(status, /109,811 seconds/);
  assert.match(status, /86\.9%/);
  assert.match(status, /17 reconciled detail screens/);
  assert.match(status, /ARS 100,000/);
  assert.match(status, /ARS 700,900/);
  assert.match(status, /Snapshot vigente — producción verificada el 2026-12-22 07:10 UTC/);
  assert.match(status, /Viajes \| \*\*537 \/ ARS 2\.104\.166\*\*/);
  assert.match(status, /Recompensas \| \*\*7 \/ ARS 109\.300\*\*/);
  assert.match(status, /Combustible \| \*\*20 \/ ARS 655\.000,06\*\*/);
  assert.match(status, /537\/537 idénticos/);
  assert.match(status, /Histórico — snapshot verificado el 2026-12-05 09:06 UTC/);
  assert.match(status, /Histórico — snapshot verificado el 2026-12-02 07:16 UTC/);
  assert.match(status, /Viajes \| \*\*537\*\*/);
  assert.match(status, /ARS 2\.104\.166/);
  assert.match(status, /16 viajes y 1 combustible insertados/);
  assert.match(status, /Histórico — snapshot verificado el 2026-12-01 14:20 UTC/);
  assert.match(status, /Viajes \| \*\*513\*\*/);
  assert.match(status, /ARS 1\.983\.866/);
  assert.match(status, /ARS 1\.593\.165,94/);
  assert.match(status, /13 viajes \/ ARS 52\.300/);
  assert.match(status, /ARS 2\.090\.066/);
  assert.match(status, /Viajes \| \*\*509\*\*/);
  assert.match(status, /ARS 1\.967\.166/);
  assert.match(status, /15 \/ ARS 500\.000,06/);
  assert.match(status, /ARS 120\.000,06/);
  assert.match(status, /ARS 1\.576\.465,94/);
  assert.match(status, /a22_same_minute_pair/);
  assert.match(status, /46655835891/);
  assert.match(status, /0df6400d5031afa8ed777b6ca1889ecd35ebfeb7956f8eee95e6f7ce31990879/);
  assert.match(status, /workflow de un solo uso y su script fueron eliminados del repositorio/);
  assert.match(status, /46665632401/);
  assert.match(status, /27 de 30 días/);
  assert.match(status, /ARS 56\.000/);
  assert.match(status, /2026-11-23/);
  assert.match(status, /28 viajes \/ ARS 100\.500/);
  assert.match(status, /fa063123c5cb7ee97d9857ade52d66bcdb2cd04c5a2c54304dbebb86324c4d50/);
  assert.match(status, /1e088dd9b049f7d3ff93f1f6785ebe993cb4dbe93182164c69bf18e41936e856/);
  assert.match(schema, /tolerancia máxima de ARS 2/);
  assert.match(readme, /DATA-FINA-SCHEMA/);
});
test("docs state same-trip duration coverage, unranked bands, and unknown withdrawal fees", () => {
  assert.match(agents, /same duration-known trips for both numerator and denominator/i);
  assert.match(agents, /reconciled: true/i);
  assert.match(agents, /90% duration coverage/i);
  assert.match(schema, /coveragePercent = durationTrips \/ tripCount/i);
  assert.match(schema, /fee_ars: null/);
  assert.match(status, /2026-11-15 23:42:53 UTC/);
  assert.match(status, /182 \/ 209/);
  assert.match(status, /Withdrawals \| 0 records observed/);
});

test("extraction procedure documents the TIRÓN pipeline, its validation gate and PII boundaries", () => {
  assert.match(extraccion, /scripts\/tiron/);
  assert.match(extraccion, /muestra real/i);
  assert.match(extraccion, /no volver a sondear/i);
  assert.match(extraccion, /allowBackup=false/);
  assert.match(extraccion, /didi_history_detail/);
  assert.match(extraccion, /dry=1/);
  assert.match(extraccion, /DATA-FINA-SCHEMA/);
  assert.match(extraccion, /DATA-STATUS/);
  assert.match(extraccion, /direcciones/i);
  assert.match(agents, /docs\/EXTRACCION-A22\.md/);
  assert.match(readme, /EXTRACCION-A22/);
  assert.match(runbook, /candidatos\.csv/);
  assert.match(runbook, /ambiguous/);
});

test("TIRON documents and tests redacted, allowlisted, non-cached OCR", () => {
  assert.match(agents, /solid privacy mask/i);
  assert.match(agents, /Existing OCR JSON is always regenerated/i);
  assert.match(extraccion, /copia por una imagen completamente enmascarada/i);
  assert.match(extraccion, /nunca texto OCR libre/i);
  assert.match(runbook, /test_privacy\.py/);
  assert.match(runbook, /siempre reprocesa los frames/i);
});

test("backup and restore procedure documents the single-value KV risk and both recovery tiers", () => {
  const backupDoc = read("../docs/BACKUP-RESTORE.md");
  assert.match(backupDoc, /api\/export/);
  assert.match(backupDoc, /truncada/i);
  assert.match(backupDoc, /npm run backup/);
  assert.match(backupDoc, /ledger:v1/);
  assert.match(backupDoc, /wrangler/i);
  assert.match(backupDoc, /3-2-1/);
  assert.match(agents, /BACKUP-RESTORE/);
  assert.match(readme, /BACKUP-RESTORE/);
});