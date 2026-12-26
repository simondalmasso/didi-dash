import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { dashboardPageFromPath } from "../public/finance.mjs";
const html = readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
test("root opens the dashboard and Helio history remains available at /trips/", () => {
  assert.equal(dashboardPageFromPath("/"), "home");
  assert.equal(dashboardPageFromPath("/panel/"), "home");
  assert.equal(dashboardPageFromPath("/trips/"), "trips");
  assert.equal(dashboardPageFromPath("/inputs/"), "inputs");
  assert.ok(html.includes('href="/trips/" data-nav="trips">Helio'));
  assert.ok(html.includes('href="/" data-nav="home">Panel'));
  assert.ok(html.includes('pathname.startsWith("/trips")'));
});

test("fuel dashboard route is distinct and linked from primary navigation", () => {
  assert.equal(dashboardPageFromPath("/fuel/"), "fuel");
  assert.ok(html.includes('href="/fuel/" data-nav="fuel">Nafta'));
  assert.ok(html.includes('data-area="fuel"'));
});
