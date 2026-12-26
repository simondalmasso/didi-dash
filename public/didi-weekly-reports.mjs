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
