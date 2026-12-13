import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const workflow = readFileSync(new URL("../.github/workflows/one-time-fuel-import.yml", import.meta.url), "utf8");
const docs = readFileSync(new URL("../docs/DATA-STATUS.md", import.meta.url), "utf8");
const page = readFileSync(new URL("../public/ganancias-semanales.html", import.meta.url), "utf8");

test("one-time fuel import is gated to the exact authorized commit message", () => {
  assert.match(workflow, /github\.event\.head_commit\.message == 'data: import four fuel purchases 2026-12-13'/);
  assert.match(workflow, /INGEST_TOKEN: \$\{\{ secrets\.INGEST_TOKEN \}\}/);
});

test("fuel import previews four unambiguous records before committing", () => {
  assert.match(workflow, /preview\.fuel\?\.inserted !== 4/);
  assert.match(workflow, /preview\.fuel\?\.ambiguous !== 0/);
  assert.match(workflow, /const committed = await ingest\(false\)/);
  assert.match(workflow, /ledger\.fuel\.length !== 20/);
});

test("four dated fuel amounts are documented and visible", () => {
  for (const value of ["30.000", "25.000", "40.000", "125.000"]) {
    assert.ok(docs.includes(value), "missing docs value " + value);
    assert.ok(page.includes("$" + value), "missing page value " + value);
  }
});
