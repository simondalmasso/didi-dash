import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
const dashboard = readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
test("dashboard exposes three synchronized GLOBAL/YEAR/MONTH/DAY selector groups", () => {
  assert.equal((dashboard.match(/<div class="period period-hierarchical" data-period-controls/g) || []).length, 3);
  assert.equal((dashboard.match(/<select data-period-year/g) || []).length, 3);
  assert.equal((dashboard.match(/<select data-period-month/g) || []).length, 3);
  assert.equal((dashboard.match(/<select data-period-day/g) || []).length, 3);
  assert.equal((dashboard.match(/<button type="button" class="period-global active" data-period-global/g) || []).length, 3);
  assert.equal((dashboard.match(/>GLOBAL</g) || []).length, 3);
  assert.match(dashboard, />AÑO</); assert.match(dashboard, />MES</); assert.match(dashboard, />DÍA</);
  assert.match(dashboard, /dashboardCalendarDays/); assert.match(dashboard, /dashboardUrlWithPeriod/);
  assert.doesNotMatch(dashboard, /data-range="1">HOY/);
});
test("historical record module is global and renders six evidence-derived records", () => {
  assert.match(dashboard, /id="historical-records"/);
  assert.match(dashboard, /buildHistoricalRecords/);
  assert.match(dashboard, /renderHistoricalRecords\(state\.trips,\s*state\.rewards/);
  assert.match(dashboard, /SIN DATOS DE SESIONES/);
  for (const label of ["Día con mayor ganancia registrada","Horario con mayor ingreso bruto","Viaje mejor pago","Viaje más largo","Día con más horas conectado","Día con más kilómetros reales"]) assert.ok(dashboard.includes(label));
});
test("recommendation area is explicitly labelled as one evidence-gated engine", () => {
  assert.match(dashboard, /MOTOR DE RECOMENDACIÓN/);
  assert.match(dashboard, /result\.distanceRecommendation/);
  assert.match(dashboard, /result\.rankedTimeBands/);
  assert.match(dashboard, /result\.weekdayPrimeBands/);
  assert.match(dashboard, /90%/);
});

test("period selectors wait for explicit IR before changing the applied period", () => {
  assert.equal((dashboard.match(/data-period-apply/g) || []).length >= 3, true);
  assert.ok(dashboard.includes('data-period-apply disabled>IR</button>'));
  assert.ok(dashboard.includes('.period.period-hierarchical button.period-apply:not(:disabled)'));
  assert.ok(dashboard.includes('let pendingPeriodRange = state.range;'));
  assert.ok(dashboard.includes('if (event.target.closest("[data-period-apply]")) setDashboardPeriod(pendingPeriodRange);'));
  assert.ok(dashboard.includes('pendingPeriodRange = target.value || 0;'));
  assert.ok(dashboard.includes('pendingPeriodRange = target.value ? year + "-" + target.value : year;'));
  assert.ok(dashboard.includes('pendingPeriodRange = target.value ? year + "-" + month + "-" + target.value : year + "-" + month;'));
});
