import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const html = readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
const status = readFileSync(new URL("../docs/DATA-STATUS.md", import.meta.url), "utf8");

test("journey timeline and ledger audit copy render proper Spanish", () => {
  assert.match(html, /<h2>Jornada · cronología de viajes<\/h2>/);
  assert.match(html, /Construyendo cronología…/);
  assert.ok(html.includes('" · Exportación: "'), "ledger audit export suffix");
  assert.ok(html.includes('"Viajes sin duración"'), "ledger audit heading");
});

test("no mojibake question marks survive inside Spanish word stems", () => {
  assert.doesNotMatch(html, /(cronolog|duraci|exportaci|estaci|conciliaci|configuraci|informaci|recomendaci|categor|modalidad|recompensa)\?/i);
  assert.doesNotMatch(html, /Jornada \? /);
});

test("daily reconciliation is recorded exactly once in the data status", () => {
  const headers = status.match(/## Control cruzado de importes diarios aportados por el usuario — 2026-12-01/g) || [];
  assert.equal(headers.length, 1);
  assert.match(status, /los días 23–25\/11 concentran ARS 115\.700/);
  assert.doesNotMatch(status, /\u200d/, "zero-width joiner corrupted the duplicated copy");
});
