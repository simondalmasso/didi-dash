import assert from "node:assert/strict";
import test from "node:test";
import {
  dashboardRangeFromSearch,
  dashboardRangeBounds,
  dashboardMonthOptions,
  dashboardUrlWithRange,
  selectFuelPurchasesForPeriod
} from "../public/finance.mjs";

test("dashboard period parsing defaults to TODO, supports month deep links and legacy day ranges", () => {
  assert.equal(dashboardRangeFromSearch(""), 0);
  assert.equal(dashboardRangeFromSearch("?range=all"), 0);
  assert.equal(dashboardRangeFromSearch("?range=1"), 1);
  assert.equal(dashboardRangeFromSearch("?range=7"), 7);
  assert.equal(dashboardRangeFromSearch("?range=30"), 30);
  assert.equal(dashboardRangeFromSearch("?range=2026-11"), "2026-11");
  assert.equal(dashboardRangeFromSearch("?range=2026-13"), 0);
  assert.equal(dashboardRangeFromSearch("?range=garbage"), 0);
});

test("month URLs preserve unrelated query parameters and fragments", () => {
  assert.equal(
    dashboardUrlWithRange("/trips/", "?source=share&range=7", "#latest", "2026-11"),
    "/trips/?source=share&range=2026-11#latest"
  );
  assert.equal(
    dashboardUrlWithRange("/fuel/", "?source=share&range=2026-11", "", 0),
    "/fuel/?source=share"
  );
  assert.equal(
    dashboardUrlWithRange("/inputs/", "?source=share", "", 30),
    "/inputs/?source=share&range=30"
  );
});

test("month bounds use calendar dates and cap the current month at today", () => {
  assert.deepEqual(dashboardRangeBounds("2026-11", "2026-12-01"), {
    from: "2026-11-01", to: "2026-11-30", days: 30
  });
  assert.deepEqual(dashboardRangeBounds("2026-12", "2026-12-01"), {
    from: "2026-12-01", to: "2026-12-01", days: 1
  });
  assert.deepEqual(dashboardRangeBounds(7, "2026-12-01"), {
    from: "2026-11-25", to: "2026-12-01", days: 7
  });
  assert.deepEqual(dashboardRangeBounds(1, "2026-12-01"), {
    from: "2026-12-01", to: "2026-12-01", days: 1
  });
  assert.deepEqual(dashboardRangeBounds(0, "2026-12-01"), {
    from: null, to: null, days: null
  });
});

test("month controls include only represented months, sorted oldest first, plus current month", () => {
  const options = dashboardMonthOptions({
    trips: [{ date: "2026-11-30" }, { date: "2026-10-31" }],
    rewards: [{ date: "2026-11-20" }],
    fuel: [{ date: "2026-09-28" }, { date: null }],
    sessions: [{ date: "2026-12-01" }],
    withdrawals: [{ date: "2026-08-12" }]
  }, "2026-12-01");
  assert.deepEqual(options.map(({ value }) => value), [
    "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"
  ]);
  assert.deepEqual(options.map(({ label }) => label), ["AGO", "SEP", "OCT", "NOV", "DIC"]);
});

test("month fuel filtering keeps undated cash purchases but isolates dated purchases", () => {
  const rows = [
    { date: "2026-11-02", total_ars: 10000 },
    { date: "2026-12-01", total_ars: 20000 },
    { date: null, total_ars: 30000 }
  ];
  assert.deepEqual(
    selectFuelPurchasesForPeriod(rows, { range: "2026-11", from: "2026-11-01", to: "2026-11-30" }),
    [rows[0], rows[2]]
  );
});
