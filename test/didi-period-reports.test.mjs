import test from "node:test";
import assert from "node:assert/strict";
import { REPORTED_DAILY_EARNINGS, REPORTED_PERIOD_EARNINGS } from "../public/didi-weekly-reports.mjs";

function breakdownTotal(breakdown) {
  return Object.values(breakdown).reduce((sum, value) => sum + value, 0);
}

test("December 26 monthly DiDi report reconciles channels and category breakdown", () => {
  const report = REPORTED_PERIOD_EARNINGS.find((row) => row.period_type === "month" && row.period === "2026-12");
  assert.ok(report);
  assert.equal(report.from, "2026-12-01");
  assert.equal(report.through, "2026-12-26");
  assert.equal(report.total, 1695519);
  assert.equal(report.cash + report.online, report.total);
  assert.equal(breakdownTotal(report.breakdown), report.total);
  assert.equal(report.breakdown.trip_fare, 1613300);
  assert.equal(report.breakdown.reward, 72700);
  assert.equal(report.breakdown.tip, 3800);
  assert.equal(report.breakdown.didi_refund, 5719);
});

test("December 21-27 weekly report reconciles and contains the observed December 26 daily total", () => {
  const report = REPORTED_PERIOD_EARNINGS.find((row) => row.period_type === "week" && row.period === "2026-12-21/2026-12-27");
  assert.ok(report);
  assert.equal(report.total, 401900);
  assert.equal(report.cash + report.online, report.total);
  assert.equal(breakdownTotal(report.breakdown), report.total);
  assert.deepEqual(report.observed_daily, [{ date: "2026-12-26", gross: 43900 }]);

  const dailyPeriod = REPORTED_PERIOD_EARNINGS.find((row) => row.period_type === "day" && row.period === "2026-12-26");
  assert.ok(dailyPeriod);
  assert.equal(dailyPeriod.total, 43900);
  assert.equal(dailyPeriod.cash + dailyPeriod.online, dailyPeriod.total);
  assert.equal(breakdownTotal(dailyPeriod.breakdown), dailyPeriod.total);
  assert.equal(dailyPeriod.breakdown.trip_fare, 41900);
  assert.equal(dailyPeriod.breakdown.didi_refund, 2000);

  const daily = REPORTED_DAILY_EARNINGS.find((row) => row.date === "2026-12-26");
  assert.deepEqual(daily, {
    date: "2026-12-26",
    gross: 43900,
    source: "didi_daily_screenshot"
  });
  assert.equal(report.observed_daily[0].gross, daily.gross);
});

test("the daily observation is not treated as an extra amount on top of the week or month", () => {
  const month = REPORTED_PERIOD_EARNINGS.find((row) => row.period_type === "month");
  const week = REPORTED_PERIOD_EARNINGS.find((row) => row.period_type === "week");
  assert.ok(week.total < month.total);
  assert.ok(week.observed_daily[0].gross <= week.total);
  assert.equal(REPORTED_DAILY_EARNINGS.filter((row) => row.date === "2026-12-26").length, 1);
});

test("the public earnings page exposes the December 26 monthly, weekly and daily evidence", async () => {
  const { readFileSync } = await import("node:fs");
  const page = readFileSync(new URL("../public/ganancias-semanales.html", import.meta.url), "utf8");
  for (const value of [
    "$1.695.519", "$401.900", "$43.900", "$1.613.300", "$72.700",
    "$3.800", "$5.719", "$387.900", "$11.000", "$41.900", "$2.000",
    "no se suman nuevamente", "no se convierten en viajes sintéticos"
  ]) assert.ok(page.includes(value), "missing published report value: " + value);
});
