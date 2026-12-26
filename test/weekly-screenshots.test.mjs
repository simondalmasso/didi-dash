import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const page = readFileSync(new URL("../public/ganancias-semanales.html", import.meta.url), "utf8");
const index = readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
const status = readFileSync(new URL("../docs/DATA-STATUS.md", import.meta.url), "utf8");

test("weekly screenshot report preserves both DiDi weekly totals and channel splits", () => {
  for (const value of ["$469.000", "$353.800", "$22.900", "$446.100", "$30.400", "$323.400"]) {
    assert.ok(page.includes(value), "missing " + value);
  }
});

test("weekly screenshot report preserves all visible category breakdowns", () => {
  for (const value of ["$418.600", "$48.700", "$800", "$900", "$352.000", "$1.800"]) {
    assert.ok(page.includes(value), "missing " + value);
  }
  assert.match(page, /Tarifa del viaje/);
  assert.match(page, /Recompensa/);
  assert.match(page, /Propina/);
  assert.match(page, /Reembolso de DiDi/);
});

test("reported daily totals are present for all fourteen days", () => {
  for (const value of ["$44.600", "$53.400", "$92.400", "$278.600", "$74.900", "$62.600", "$69.900", "$41.000", "$40.500", "$64.900"]) {
    assert.ok(page.includes(value), "missing " + value);
  }
  assert.match(page, /dom\. 13/);
  assert.match(page, /sáb\. 12/);
});

test("report clearly separates screenshot aggregates from individual ledger records", () => {
  assert.match(page, /El ledger productivo no fue modificado/);
  assert.match(page, /7–13 dic\. al corte del export 13\/12:[\s\S]*no había viajes ni recompensas del período/);
  assert.match(page, /Esa observación es histórica/);
  assert.doesNotMatch(page, /no contiene todavía viajes ni recompensas del 7 al 13 de diciembre/);
  assert.match(page, /no se inventaron horarios, IDs ni viajes/);
  assert.match(page, /\$106\.300/);
  assert.match(status, /Capturas semanales de DiDi — corte 2026-12-13/);
});

test("main navigation exposes the weekly earnings report", () => {
  assert.ok(index.includes('<a href="/ganancias-semanales.html" data-nav="weekly">Ganancias</a>'));
});
