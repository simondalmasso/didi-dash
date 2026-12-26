import assert from "node:assert/strict";import { readFileSync } from "node:fs";import test from "node:test";const dashboard = readFileSync(new URL("../public/index.html", import.meta.url), "utf8");test("dashboard exposes the local financial-entry forms", () => {  for (const formId of [    "monthly-cost-form",    "one-off-cost-form",    "local-session-form",    "local-fuel-form"  ]) {    assert.match(dashboard, new RegExp('id="' + formId + '"'));  }  assert.match(dashboard, /localStorage\.setItem/);  assert.match(dashboard, /createWorkSession/);  assert.match(dashboard, /createFuelEntry/);  assert.doesNotMatch(dashboard, /Modo solo lectura/i);});test("daily and monthly profitability views remain available alongside manual entry", () => {  assert.match(dashboard, /id="daily-summary"/);  assert.match(dashboard, /id="monthly-summary"/);  assert.match(dashboard, /calculateProfitability\(/);});test("dashboard exposes a primary fuel-consumption KPI with its measured/reference distinction", () => {  assert.match(dashboard, /<div class="label">Consumo nafta<\/div>/);  assert.match(dashboard, /id="fuel-consumption"/);  assert.match(dashboard, /id="fuel-consumption-hint"/);  assert.match(dashboard, /financial\.consumptionSource/);});test("dashboard keeps undated fuel visible but unassigned from dated periods", () => {  assert.match(dashboard, /selectFuelPurchasesForPeriod\(allFuelLogs/);  assert.match(dashboard, /sin asignación temporal en este período/);  assert.match(dashboard, /solo se incluyen en caja GLOBAL/);  assert.match(dashboard, /no se descuentan de meses, años ni días/);});test("dashboard KPI markup does not contain a literal escaped newline between cards", () => {  assert.doesNotMatch(dashboard, /\\n\s*<div class="kpi">/);});test("dashboard exposes three distinct views and a provisional trip-net primary KPI", () => {  assert.match(dashboard, /document\.documentElement\.dataset\.page\s*=\s*location\.pathname\.startsWith/);  assert.match(dashboard, /href="\/trips\/" data-nav="trips">Helio/); assert.match(dashboard, /href="\\/" data-nav="home">Panel/);  assert.match(dashboard, /href="\/inputs\/"[^>]*>Inputs/);  assert.match(dashboard, /href="\/trips\/" data-nav="trips">Helio/);  assert.match(dashboard, /data-area="dashboard"/);  assert.match(dashboard, /data-area="inputs"/);  assert.match(dashboard, /data-area="history"/);  assert.match(dashboard, /Neto provisional tras nafta/);  assert.match(dashboard, /calculateTripNetAfterFuel\(/);  assert.match(dashboard, /\$\(?"hero-margin"\)?\.textContent/);});test("page-specific toolbars and hierarchical period selectors stay in their own views", () => {
  assert.match(dashboard, /<div class="toolbar" data-area="dashboard">/);
  assert.match(dashboard, /<div class="toolbar" data-area="inputs">/);
  assert.match(dashboard, /<div class="toolbar" data-area="history">/);
  assert.equal((dashboard.match(/<div class="period period-hierarchical" data-period-controls/g) || []).length, 3);
  assert.equal((dashboard.match(/<button type="button" class="period-global active" data-period-global/g) || []).length, 3);
  for (const key of ["year","month","day"]) assert.equal((dashboard.match(new RegExp("<select data-period-" + key,"g")) || []).length, 3);
  assert.doesNotMatch(dashboard, /data-range="1">HOY|>TODO</);
});
test("dashboard hierarchical periods preserve state in shareable URLs and accept legacy deep links", () => {
  assert.equal((dashboard.match(/<button type="button" class="period-global active" data-period-global/g) || []).length, 3);
  assert.match(dashboard, /dashboardRangeFromSearch\(location\.search\)/);
  assert.match(dashboard, /dashboardUrlWithPeriod\(location\.pathname, location\.search, location\.hash, range\)/);
  assert.match(dashboard, /window\.history\.replaceState/);
  assert.match(dashboard, /dashboardRangeBounds\(state\.range, isoToday\)/);
  assert.match(dashboard, /dashboardCalendarDays/);
  assert.match(dashboard, /aria-pressed/);
});test("navigation sets aria-current from the actual path and labels cash with rewards explicitly", () => {  assert.match(dashboard, /dashboardPageFromPath\(location\.pathname\)/);  assert.match(dashboard, /document\.documentElement\.dataset\.page = currentPage/);  assert.match(dashboard, /document\.querySelectorAll\("\.app-nav a"\)/);  assert.match(dashboard, /link\.setAttribute\("aria-current", "page"\)/);  assert.match(dashboard, /link\.removeAttribute\("aria-current"\)/);  assert.match(dashboard, /Caja disponible \(recompensas incluidas\)/);  assert.match(dashboard, /Viajes \+ recompensas − nafta comprada − otros costos/);});test("inputs guide the driver to active trip days missing odometer coverage", () => {  assert.match(dashboard, /id="missing-odometer-days"/);  assert.match(dashboard, /missingOdometerDates/);  assert.match(dashboard, /Carg\\u00e1 un turno con od\\u00f3metro para cada d\\u00eda/);});test("dashboard API requests bypass browser caches and use unique URLs", () => {  assert.match(dashboard, /dashboardApiUrl\(path, Date\.now\(\) \+ "-" \+ \(\+\+apiRequestSequence\)\)/);  assert.match(dashboard, /cache: "no-store"/);  assert.match(dashboard, /"Cache-Control": "no-store, max-age=0"/);  assert.match(dashboard, /"Pragma": "no-cache"/);});test("history uses an in-memory password credential with same-origin preview and commit", () => {  assert.match(dashboard, /connect-src 'self'/);  assert.doesNotMatch(dashboard, /127\.0\.0\.1:43197|loopback-network|targetAddressSpace|companionRequest/);  assert.match(dashboard, /id="import-dialog"/);  assert.match(dashboard, /id="import-file"/);  assert.match(dashboard, /id="ingest-credential"/);  assert.match(dashboard, /type="password"/);  assert.match(dashboard, /autocomplete="off"/);  assert.match(dashboard, /submitImportPayload/);  assert.match(dashboard, /dryRun: true/);  assert.match(dashboard, /dryRun: false/);  assert.match(dashboard, /dialog.addEventListener\("close", clearSession\)/);  assert.match(dashboard, /id="preview-import"/);  assert.match(dashboard, /id="commit-import"/);  assert.doesNotMatch(dashboard, /localStorage\.setItem\([^)]*ingest-credential/i);  assert.match(dashboard, /id="import-status"/);});test("ledger coverage UI distinguishes partial data, truncation, and unsynced shifts", () => {  assert.match(dashboard, /audit\.mjs/);  assert.match(dashboard, /id="ledger-coverage"/);  assert.match(dashboard, /id="ledger-audit-summary"/);  assert.match(dashboard, /id="ledger-audit-days"/);  assert.match(dashboard, /Sin turnos sincronizados/);  assert.match(dashboard, /No comparado contra A22/);});test("dashboard renders fare detail and a per-day trip timeline without claiming gaps as wait time", () => {  assert.match(dashboard, /id="daily-trip-timeline"/);  assert.match(dashboard, /id="trip-timeline"/);  assert.match(dashboard, /buildTripTimeline/);  assert.match(dashboard, /renderTripTimeline\(trips\)/);  assert.match(dashboard, /espera/);  assert.match(dashboard, /breakdown\.status === "verified"/);  assert.match(dashboard, /conexion no registrada/);  assert.match(dashboard, /duration_seconds/);});test("data-fina dashboard uses the live canonical aggregator and keeps finance evidence labelled", () => {  assert.match(dashboard, /import \{ buildDailyEarnings, buildDataFina, buildHistoricalRecords, deduplicateWorkSessions \} from "\/data-fina\.mjs"/);
  assert.match(dashboard, /deduplicateWorkSessions\(\[\.\.\.state\.sessions, \.\.\.localSettings\.vehicleSessions\]\)/);  assert.match(dashboard, /function renderDataFina\(trips, rewards, ledgerFuel, withdrawals = \[\], sessions = \[\], financial = \{\}\)/);
  assert.match(dashboard, /renderDataFina\(trips, rewards, allFuelLogs, withdrawals, sessions, financial\)/);
  assert.match(dashboard, /Total de días trabajados/);
  assert.match(dashboard, /Horas conectadas registradas/);  assert.ok(dashboard.includes("tiempo de conexión anotado; no equivale a tiempo efectivo conduciendo"));
  assert.match(dashboard, /Horas con pasajero/);
  assert.match(dashboard, /Sin turnos registrados; total desconocido/);  assert.match(dashboard, /buildDataFina\(/);  for (const id of [    "data-fina-hero", "data-fina-cash-net", "data-fina-daily-target",    "data-fina-detail-pct", "data-fina-allocation-bar",    "data-fina-components", "data-fina-days-chart",    "data-fina-hours-chart", "data-fina-efficiency"  ]) assert.match(dashboard, new RegExp('id="' + id + '"'));  assert.match(dashboard, /comprado/);  assert.match(dashboard, /no beneficio operativo/);  assert.match(dashboard, /no se consideran espera ni tiempo conectado/);  assert.match(dashboard, /solo se incluyen importes observados en pantallas reales/i);});test("daily gross goal is user-editable and persisted locally, not written to the public ledger", () => {  assert.match(dashboard, /dailyGrossTarget: 80000/);  assert.match(dashboard, /localSettings\.dailyGrossTarget/);  assert.match(dashboard, /saveLocalSettings\(\)/);  assert.match(dashboard, /initDataFinaControls\(\)/);});test("withdrawal dashboard distinguishes missing evidence from a zero fee", () => {  assert.match(dashboard, /Comisiones de retiro/);  assert.match(dashboard, /id="withdrawal-fees"/);  assert.match(dashboard, /Sin datos registrados/);  assert.match(dashboard, /id="withdrawals-card"/);  assert.match(dashboard, /sin comisión totalmente reconciliada/);});
test("withdrawal dashboard distinguishes missing evidence from a zero fee", () => {
  assert.match(dashboard, /Comisiones de retiro/);
  assert.match(dashboard, /id="withdrawal-fees"/);
  assert.match(dashboard, /Sin datos registrados/);
  assert.match(dashboard, /id="withdrawals-card"/);
  assert.match(dashboard, /sin comisión totalmente reconciliada/);
});
test("operational intelligence publishes same-trip duration coverage and leaves connected time unknown", () => {  for (const id of ["data-fina-operations", "data-fina-operational-bands", "data-fina-operational-signal", "data-fina-operational-caption"]) assert.match(dashboard, new RegExp('id="' + id + '"'));  assert.match(dashboard, /result\.timeBands/);  assert.match(dashboard, /result\.rankedTimeBands/);  assert.match(dashboard, /durationTrips/);  assert.match(dashboard, /result\.timeBandMinCoveragePercent/);  assert.match(dashboard, /no son turnos conectados/);});
test("import action stays globally visible in the shared header on every dashboard view", () => {
  const headerStart = dashboard.indexOf("<header>");
  const headerEnd = dashboard.indexOf("</header>", headerStart);
  const importButton = dashboard.indexOf('id="open-import"');
  assert.ok(headerStart >= 0 && headerEnd > headerStart, "shared header exists");
  assert.ok(importButton > headerStart && importButton < headerEnd, "import action is inside the always-visible shared header");
  assert.equal((dashboard.match(/id="open-import"/g) || []).length, 1, "import action has one unique id");
  assert.match(dashboard.slice(headerStart, headerEnd), /Importar JSON/);
});


test("live fuel ledger shows observed purchase date and time per receipt", () => {
  assert.match(dashboard, /function renderFuel\(fuel\)/);
  assert.match(dashboard, /row\.time/);
  assert.match(dashboard, /row\.date/);
  assert.match(dashboard, /row\.total_ars/);
});

test("fuel has a dedicated dashboard with purchase, litre, price and consumption evidence", () => {
  for (const id of [
    "fuel-dashboard-kpis",
    "fuel-board-spend",
    "fuel-board-liters",
    "fuel-board-price",
    "fuel-board-consumption",
    "fuel-board-estimated-cost",
    "fuel-board-cost-km",
    "fuel-board-table"
  ]) assert.match(dashboard, new RegExp('id="' + id + '"'));
  assert.match(dashboard, /function renderFuelDashboard\(fuel, financial\)/);
  assert.match(dashboard, /renderFuelDashboard\(fuelPurchases, financial\)/);
  assert.match(dashboard, /financial\.consumptionSource === "tank_to_tank"/);
});

test("Helio exposes a seven-day prime-time matrix and a distance recommendation with coverage disclaimers", () => {
  assert.match(dashboard, /id="weekly-prime-matrix"/);
  assert.match(dashboard, /money\.format\(band\.gross\)/);
  assert.match(dashboard, /result\.weekdayPrimeBands\.find/);
  assert.match(dashboard, /\[1, 2, 3, 4, 5, 6, 0\]/);
  assert.match(dashboard, /result\.weekdayPrimeBands/);
  assert.match(dashboard, /id="data-fina-distance-recommendation"/);
  assert.match(dashboard, /result\.distanceRecommendation/);
  assert.match(dashboard, /No equivale a beneficio neto/i);
});


test("root dashboard shows official December DiDi month, week and day aggregates separately from ledger cash", () => {
  assert.match(dashboard, /buildReportedPeriodDashboard/);
  assert.match(dashboard, /id="reported-didi-period-summary"/);
  for (const id of [
    "reported-didi-month-total",
    "reported-didi-week-total",
    "reported-didi-day-total",
    "reported-didi-ledger-gap"
  ]) assert.match(dashboard, new RegExp('id="' + id + '"'));
  assert.match(dashboard, /renderReportedPeriodSummary\(trips, rewards, rangeBounds\)/);
  assert.match(dashboard, /Los agregados de DiDi no se suman a viajes individuales ni a la caja neta/);
});
