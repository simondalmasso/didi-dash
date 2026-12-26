// Daily totals transcribed from user-provided DiDi Conductor weekly earnings screenshots.
// These are calendar-day aggregates, not individual trips. A reported daily total
// supersedes ledger trip+reward sums for that same date in the historical best-day metric.
export const REPORTED_DAILY_EARNINGS = Object.freeze([
  { date: "2026-11-30", gross: 74900, source: "didi_weekly_screenshot" },
  { date: "2026-12-01", gross: 62600, source: "didi_weekly_screenshot" },
  { date: "2026-12-02", gross: 69900, source: "didi_weekly_screenshot" },
  { date: "2026-12-03", gross: 41000, source: "didi_weekly_screenshot" },
  { date: "2026-12-04", gross: 40500, source: "didi_weekly_screenshot" },
  { date: "2026-12-05", gross: 0, source: "didi_weekly_screenshot" },
  { date: "2026-12-06", gross: 64900, source: "didi_weekly_screenshot" },
  { date: "2026-12-07", gross: 44600, source: "didi_weekly_screenshot" },
  { date: "2026-12-08", gross: 53400, source: "didi_weekly_screenshot" },
  { date: "2026-12-09", gross: 92400, source: "didi_weekly_screenshot" },
  { date: "2026-12-10", gross: 0, source: "didi_weekly_screenshot" },
  { date: "2026-12-11", gross: 278600, source: "didi_weekly_screenshot" },
  { date: "2026-12-12", gross: 0, source: "didi_weekly_screenshot" },
  { date: "2026-12-13", gross: 0, source: "didi_weekly_screenshot" },
  { date: "2026-12-26", gross: 43900, source: "didi_daily_screenshot" }
]);

// Period totals remain separate from the individual trip ledger. A weekly/monthly
// aggregate must never be expanded into synthetic trips or summed with its daily observations.
export const REPORTED_PERIOD_EARNINGS = Object.freeze([
  Object.freeze({
    period_type: "month",
    period: "2026-12",
    from: "2026-12-01",
    through: "2026-12-26",
    total: 1695519,
    cash: 55500,
    online: 1640019,
    breakdown: Object.freeze({
      trip_fare: 1613300,
      reward: 72700,
      tip: 3800,
      didi_refund: 5719,
      other: 0
    }),
    source: "didi_monthly_screenshot",
    source_file: "Screenshot_20261226_042838_DiDi Conductor.jpg",
    captured_at: "2026-12-26T04:28:38-03:00"
  }),
  Object.freeze({
    period_type: "week",
    period: "2026-12-21/2026-12-27",
    from: "2026-12-21",
    through: "2026-12-27",
    total: 401900,
    cash: 0,
    online: 401900,
    breakdown: Object.freeze({
      trip_fare: 387900,
      reward: 11000,
      tip: 0,
      didi_refund: 3000,
      other: 0
    }),
    source: "didi_weekly_screenshot",
    source_file: "Screenshot_20261226_042833_DiDi Conductor.jpg",
    captured_at: "2026-12-26T04:28:33-03:00",
    observed_daily: Object.freeze([
      Object.freeze({ date: "2026-12-26", gross: 43900 })
    ])
  }),
  Object.freeze({
    period_type: "day",
    period: "2026-12-26",
    from: "2026-12-26",
    through: "2026-12-26",
    total: 43900,
    cash: 0,
    online: 43900,
    breakdown: Object.freeze({
      trip_fare: 41900,
      reward: 0,
      tip: 0,
      didi_refund: 2000,
      other: 0
    }),
    source: "didi_daily_screenshot",
    source_file: "Screenshot_20261226_042827_DiDi Conductor.jpg",
    captured_at: "2026-12-26T04:28:27-03:00"
  })
]);


function sumReportedLedgerRows(rows, from, through) {
  return (Array.isArray(rows) ? rows : []).reduce((sum, row) => {
    if (typeof row?.date !== "string" || row.date < from || row.date > through) return sum;
    const amount = Number(row.amount);
    return Number.isFinite(amount) && amount > 0 ? sum + amount : sum;
  }, 0);
}

// Show the screenshot aggregate only when the complete observed month is selected.
// Daily and weekly figures are contained observations, not additive amounts.
export function buildReportedPeriodDashboard({
  trips = [],
  rewards = [],
  from = null,
  to = null,
  reports = REPORTED_PERIOD_EARNINGS
} = {}) {
  if (from !== "2026-12-01" || typeof to !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(to)) return null;

  const month = reports.find((row) => row.period_type === "month" && row.period === "2026-12");
  const week = reports.find((row) => row.period_type === "week" && row.period === "2026-12-21/2026-12-27");
  const day = reports.find((row) => row.period_type === "day" && row.period === "2026-12-26");
  if (!month || !week || !day || to < month.through) return null;

  const compare = (report) => {
    const capturedOn = typeof report.captured_at === "string" ? report.captured_at.slice(0, 10) : null;
    const ledgerThrough = capturedOn && /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(capturedOn) && capturedOn < report.through
      ? capturedOn
      : report.through;
    const ledgerGross =
      sumReportedLedgerRows(trips, report.from, ledgerThrough) +
      sumReportedLedgerRows(rewards, report.from, ledgerThrough);
    return Object.freeze({
      report,
      ledgerThrough,
      ledgerGross,
      difference: report.total - ledgerGross
    });
  });
  const monthResult = compare(month);
  const weekResult = compare(week);
  const dayResult = compare(day);

  return Object.freeze({
    month: monthResult,
    week: weekResult,
    day: dayResult,
    dailyIncludedInWeek: day.from >= week.from && day.through <= week.through,
    dailyIncludedInMonth: day.from >= month.from && day.through <= month.through
  });
}
