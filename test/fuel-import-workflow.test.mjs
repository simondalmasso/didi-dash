import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const workflow = readFileSync(new URL("../.github/workflows/deploy.yml", import.meta.url), "utf8");
const docs = readFileSync(new URL("../docs/DATA-STATUS.md", import.meta.url), "utf8");
const page = readFileSync(new URL("../public/ganancias-semanales.html", import.meta.url), "utf8");

test("four fuel purchases are imported only on the exact one-time commit", () => {
  assert.match(workflow, /github\.event\.head_commit\.message == 'data: import four fuel purchases 2026-12-13'/);
  assert.match(workflow, /INGEST_TOKEN: \$\{\{ secrets\.INGEST_TOKEN \}\}/);
  assert.match(workflow, /preview\.fuel\?\.inserted !== 4/);
  assert.match(workflow, /preview\.fuel\?\.ambiguous !== 0/);
  assert.match(workflow, /const committed = await ingest\(false\)/);
});

test("the four purchases and their total are documented and displayed", () => {
  for (const value of ["30.000", "25.000", "40.000", "125.000"]) {
    assert.ok(docs.includes(value), "missing docs value " + value);
    assert.ok(page.includes("$" + value), "missing page value " + value);
  }
  assert.match(docs, /ARS 655\.000,06/);
  assert.match(docs, /ARS 1\.558\.465,94/);
});
