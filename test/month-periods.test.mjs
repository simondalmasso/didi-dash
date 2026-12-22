import assert from "node:assert/strict";
import test from "node:test";
import {
  dashboardRangeFromSearch,
  dashboardRangeBounds,
  dashboardMonthOptions,
  dashboardUrlWithRange,
  selectFuelPurchasesForPeriod,
  dashboardCalendarDays,
  dashboardUrlWithPeriod
} from "../public/finance.mjs";

test("dashboard period parsing defaults to current local month, supports month deep links and legacy day ranges", () => {
  const localNow = new Date(2026, 11, 22, 12, 0, 0);
  assert.equal(dashboardRangeFromSearch("", localNow), "2026-12");
  assert.equal(dashboardRangeFromSearch("?source=share", localNow), "2026-12");
  assert.equal(dashboardRangeFromSearch("?range=all", localNow), 0);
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

test("month fuel filtering excludes undated purchases from dated periods", () => {
  const rows = [
    { date: "2026-11-02", total_ars: 10000 },
    { date: "2026-12-01", total_ars: 20000 },
    { date: null, total_ars: 30000 }
  ];
  assert.deepEqual(
    selectFuelPurchasesForPeriod(rows, { range: "2026-11", from: "2026-11-01", to: "2026-11-30" }),
    [rows[0]]
  );
  assert.deepEqual(selectFuelPurchasesForPeriod(rows, { range: 0 }), rows);
});


test("hierarchical period parser supports explicit GLOBAL, year, month and calendar day URLs", () => {
  assert.equal(dashboardRangeFromSearch("?range=all"), 0);
  assert.equal(dashboardRangeFromSearch("?period=year&year=2026"), "2026");
  assert.equal(dashboardRangeFromSearch("?period=month&year=2026&month=02"), "2026-02");
  assert.equal(dashboardRangeFromSearch("?period=day&year=2026&month=02&day=28"), "2026-02-28");
  assert.equal(dashboardRangeFromSearch("?period=day&year=2026&month=02&day=29"), 0);
  assert.equal(dashboardRangeFromSearch("?period=month&year=2026&month=13"), 0);
});
test("calendar day options follow the selected year and month", () => {
  assert.equal(dashboardCalendarDays(2026, 2), 28);
  assert.equal(dashboardCalendarDays(2027, 2), 28);
  assert.equal(dashboardCalendarDays(2026, 4), 30);
  assert.equal(dashboardCalendarDays(2026, 3), 31);
  assert.equal(dashboardCalendarDays("", 3), 0);
});
test("hierarchical URLs preserve unrelated parameters and clear all period fields for GLOBAL", () => {
  assert.equal(dashboardUrlWithPeriod("/trips/", "?source=share&range=7", "#latest", "2026-11-28"), "/trips/?source=share&period=day&year=2026&month=11&day=28#latest");
  assert.equal(dashboardUrlWithPeriod("/fuel/", "?source=share&range=2026-11&period=month&year=2026&month=11", "", 0), "/fuel/?source=share");
});
test("year and day bounds use full calendar years and exact inclusive days", () => {
  assert.deepEqual(dashboardRangeBounds("2026", "2026-12-01"), { from:"2026-01-01", to:"2026-12-01", days:335 });
  assert.deepEqual(dashboardRangeBounds("2026-11-28", "2026-12-01"), { from:"2026-11-28", to:"2026-11-28", days:1 });
});
test("undated fuel remains global-only while dated fuel follows year and day selectors", () => {
  const rows=[{date:"2026-11-28",total_ars:10000},{date:"2026-11-29",total_ars:20000},{date:"2027-11-28",total_ars:30000},{date:null,total_ars:40000}];
  assert.deepEqual(selectFuelPurchasesForPeriod(rows,{range:"2026-11-28",from:"2026-11-28",to:"2026-11-28"}),[rows[0]]);
  assert.deepEqual(selectFuelPurchasesForPeriod(rows,{range:"2026",from:"2026-01-01",to:"2026-12-31"}),[rows[0],rows[1]]);
  assert.deepEqual(selectFuelPurchasesForPeriod(rows,{range:0}),rows);
});
