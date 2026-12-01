import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const html = readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
const iconPath = new URL("../public/attach-money.svg", import.meta.url);

test("header uses the requested didi travel-history identity and compact money mark", () => {
  assert.match(html, /<title>didi \| Historial de viajes<\/title>/);
  assert.match(html, /<h1>didi<\/h1>/);
  assert.match(html, /<p class="subtitle">Historial de viajes<\/p>/);
  assert.match(html, /<img class="mark-icon" src="\/attach-money\.svg" alt="" aria-hidden="true">/);
  assert.ok(existsSync(iconPath), "the supplied SVG is served as a local asset");
  const icon = readFileSync(iconPath, "utf8");
  assert.match(icon, /^<svg\b/);
  assert.match(html, /\.mark-icon\s*\{[^}]*width:\s*12px[^}]*height:\s*21px/s);
});

test("driver profile facts appear in a compact, accessible header summary", () => {
  assert.match(html, /class="driver-profile"[^>]*aria-label="Perfil de conductor"/);
  for (const fact of ["SIMON", "4.9 ⭐", "VIAJES 500+", "1 mes", "Logros", "***", "1.000 km"]) {
    assert.ok(html.includes(fact), "missing profile fact: " + fact);
  }
  assert.match(html, /\.driver-profile\s*\{[^}]*display:\s*flex/s);
  assert.match(html, /@media\(max-width:760px\)[\s\S]*?\.driver-profile/);
  assert.match(html, /@media\(max-width:390px\)[\s\S]*?\.header-main\s*\{[^}]*flex-wrap:\s*wrap/s);
  assert.match(html, /@media\(max-width:390px\)[\s\S]*?\.header-main>\.row\s*\{[^}]*width:\s*100%[^}]*max-width:\s*none/s);
  assert.match(html, /@media\(max-width:390px\)[\s\S]*?\.header-main>\.row #connection\s*\{[^}]*flex:\s*0 0 100%[^}]*max-width:\s*100%[^}]*white-space:\s*normal/s);
});

test("visible vehicle copy no longer brands the dashboard as Etios", () => {
  for (const phrase of [
    "<title>Etios</title>",
    "<h1>Etios</h1>",
    "rendimiento del Etios",
    "Referencia Etios",
    "Etios 1.5 manual",
    "odómetro del Etios",
    "Eficiencia del Etios",
    "referencia de prueba del Etios",
    "Referencia de prueba Etios",
    "<footer>Etios"
  ]) {
    assert.ok(!html.includes(phrase), "stale visible copy remains: " + phrase);
  }
  assert.match(html, /<footer>didi · Historial de viajes<\/footer>/);
});

test("data status records the supplied daily reconciliation and keeps missing earnings un-ingested", () => {
  const status = readFileSync(new URL("../docs/DATA-STATUS.md", import.meta.url), "utf8");
  assert.match(status, /2\.129\.366/);
  assert.match(status, /2\.012\.966/);
  assert.match(status, /116\.400/);
  assert.match(status, /23 de 30/);
  assert.match(status, /2026-11-23.*57\.400/);
  assert.match(status, /2026-11-24.*52\.200/);
  assert.match(status, /2026-11-25.*6\.100/);
  assert.match(status, /ledger de producción se mantuvo sin cambios/);
});
