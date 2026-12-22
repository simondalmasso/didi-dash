import test from "node:test";
import assert from "node:assert/strict";
import { buildDailyEarnings, buildDataFina, buildHistoricalRecords, readTripBreakdown } from "../public/data-fina.mjs";
import { REPORTED_DAILY_EARNINGS } from "../public/didi-weekly-reports.mjs";

const components = [
  { code: "distancia", label: "Tarifa por distancia", amount: 1000 },
  { code: "tiempo", label: "Tarifa por tiempo", amount: 500 }
];

test("canonical actual breakdown is read as verified only when its components reconcile", () => {
  const valid = readTripBreakdown({
    amount: 1500,
    breakdown: { source: "actual", components }
  });
  assert.equal(valid.status, "verified");
  assert.equal(valid.total, 1500);
  assert.equal(valid.missingAmount, 0);

  const mismatch = readTripBreakdown({
    amount: 1800,
    breakdown: { source: "actual", components }
  });
  assert.equal(mismatch.status, "partial");
  assert.equal(mismatch.total, 1500);
  assert.equal(mismatch.missingAmount, 300);
});

test("legacy flat fare_breakdown preserves the wait component and requires detail verification", () => {
  const verified = readTripBreakdown({
    amount: 1600,
    detail_verified: true,
    fare_breakdown: {
      distance_ars: 500, time_ars: 500, wait_ars: 100,
      dynamic_base_ars: 300, differential_price_ars: 100,
      fare_reimbursement_ars: 100
    }
  });
  assert.equal(verified.status, "verified");
  assert.equal(verified.components.find((x) => x.code === "espera").amount, 100);
  assert.equal(verified.total, 1600);

  const partial = readTripBreakdown({
    amount: 1600, detail_verified: false,
    fare_breakdown: { distance_ars: 500, time_ars: 500, dynamic_base_ars: 300 }
  });
  assert.equal(partial.status, "partial");
  assert.equal(partial.missingAmount, 300);
});

test("aggregate uses real reconciled breakdowns only and keeps partial/unobserved gross unallocated", () => {
  const trips = [
    { id: "a", date: "2026-11-14", start: "18:00", amount: 1500, km: 2, km_source: "actual", min: 3, duration_seconds: 180, breakdown: { source: "actual", components } },
    { id: "b", date: "2026-11-14", start: "19:00", amount: 1600, km: 3, km_source: "actual", min: 2, duration_seconds: 120, detail_verified: true, fare_breakdown: { distance_ars: 500, time_ars: 500, wait_ars: 100, dynamic_base_ars: 300, differential_price_ars: 100, fare_reimbursement_ars: 100 } },
    { id: "c", date: "2026-11-14", start: "20:00", amount: 900, km: 1, km_source: "actual", min: 1, duration_seconds: 60, detail_verified: false, fare_breakdown: { distance_ars: 300, time_ars: 300, dynamic_base_ars: 300 } },
    { id: "d", date: "2026-11-13", start: "18:30", amount: 700, km: 1, km_source: "actual", min: 2, duration_seconds: 120 }
  ];
  const result = buildDataFina({
    trips,
    rewards: [{ date: "2026-11-14", amount: 200 }],
    fuel: [
      { date: "2026-11-14", total_ars: 100 },
      { date: null, total_ars: 30 },
      { date: "2026-11-01", total_ars: 50 }
    ],
    from: "2026-11-14",
    to: "2026-11-14",
    dailyGoal: 1500
  });
  assert.equal(result.tripCount, 3);
  assert.equal(result.gross, 4000);
  assert.equal(result.rewardGross, 200);
  assert.equal(result.fuelSpend, 100);
  assert.equal(result.cashNet, 4100);
  assert.equal(result.undatedFuelCount, 1);
  assert.equal(result.undatedFuelSpend, 30);
  assert.equal(result.breakdown.verifiedTrips, 2);
  assert.equal(result.breakdown.partialTrips, 1);
  assert.equal(result.breakdown.missingTrips, 0);
  assert.equal(result.breakdown.verifiedGross, 3100);
  assert.equal(result.breakdown.unallocatedGross, 900);
  assert.equal(result.components.find((x) => x.code === "espera").amount, 100);
  assert.equal(result.actualKm, 6);
  assert.equal(result.reportedSeconds, 360);
  assert.equal(result.grossPerPassengerHour, 40000);
  assert.equal(result.days.length, 1);
  assert.equal(result.days[0].metGoal, true);
});

test("all-time aggregation keeps undated fuel in cash but not in a dated bucket", () => {
  const result = buildDataFina({
    trips: [{ date: "2026-11-14", start: "18:00", amount: 1000, km: 1, km_source: "actual", min: 2 }],
    rewards: [],
    fuel: [{ date: null, total_ars: 30000 }, { date: "2026-11-13", total_ars: 20000 }],
    dailyGoal: 80000
  });
  assert.equal(result.fuelSpend, 50000);
  assert.equal(result.cashNet, -49000);
  assert.equal(result.undatedFuelSpend, 30000);
  assert.equal(result.days.length, 1);
  assert.equal(result.dailyAverage, 1000);
});

test("hour buckets use trip start time and mark prime bands without inferring connected hours", () => {
  const result = buildDataFina({
    trips: [
      { date: "2026-11-14", start: "08:10", amount: 1000, min: 10 },
      { date: "2026-11-14", start: "18:10", amount: 2000, min: 10 },
      { date: "2026-11-14", start: "23:10", amount: 500, min: 10 }
    ],
    rewards: [], fuel: [], dailyGoal: 10000
  });
  assert.equal(result.primeGross, 3000);
  assert.equal(result.primeSharePercent, 85.71428571428571);
  assert.equal(result.bestHour, 18);
  assert.equal(result.grossPerPassengerHour, 7000);
  assert.equal(result.connectedHours, null);
});

test("null legacy fare components remain absent instead of becoming zero-valued components", () => {
  const breakdown = readTripBreakdown({
    amount: 6000,
    detail_verified: true,
    fare_breakdown: {
      distance_ars: 2900,
      time_ars: 1600,
      wait_ars: null,
      dynamic_base_ars: 1500,
      differential_price_ars: null,
      fare_reimbursement_ars: null
    }
  });
  assert.equal(breakdown.status, "verified");
  assert.deepEqual(breakdown.components.map((item) => item.code), [
    "distancia", "tiempo", "base_dinamica"
  ]);
});

test("live 14 November fare component counts reflect observed non-null detail lines", () => {
  const trips = [
    { date:"2026-11-14", start:"17:44", amount:6000, detail_verified:true, fare_breakdown:{distance_ars:2900,time_ars:1600,wait_ars:null,dynamic_base_ars:1500,differential_price_ars:null,fare_reimbursement_ars:null} },
    { date:"2026-11-14", start:"18:02", amount:6400, detail_verified:true, fare_breakdown:{distance_ars:3000,time_ars:1900,wait_ars:null,dynamic_base_ars:900,differential_price_ars:600,fare_reimbursement_ars:null} },
    { date:"2026-11-14", start:"19:56", amount:7600, detail_verified:true, fare_breakdown:{distance_ars:3300,time_ars:1600,wait_ars:200,dynamic_base_ars:1800,differential_price_ars:700,fare_reimbursement_ars:null} },
    { date:"2026-11-14", start:"20:54", amount:3900, detail_verified:true, fare_breakdown:{distance_ars:500,time_ars:900,wait_ars:100,dynamic_base_ars:1000,differential_price_ars:1400,fare_reimbursement_ars:null} },
    { date:"2026-11-14", start:"21:43", amount:4400, detail_verified:true, fare_breakdown:{distance_ars:1100,time_ars:1200,wait_ars:100,dynamic_base_ars:1000,differential_price_ars:700,fare_reimbursement_ars:300} },
    { date:"2026-11-14", start:"22:25", amount:6400, detail_verified:false, fare_breakdown:{distance_ars:1900,time_ars:2600,wait_ars:null,dynamic_base_ars:1000,differential_price_ars:null,fare_reimbursement_ars:null} }
  ];
  const result=buildDataFina({trips,rewards:[],fuel:[],from:"2026-11-14",to:"2026-11-14"});
  const counts=Object.fromEntries(result.components.map((item)=>[item.code,item.trips]));
  assert.equal(counts.distancia,5);
  assert.equal(counts.tiempo,5);
  assert.equal(counts.espera,3);
  assert.equal(counts.base_dinamica,5);
  assert.equal(counts.diferencial,4);
  assert.equal(counts.reembolso_tarifario,1);
});

test("per-hour and per-km rates use only trip gross with matching observed duration or km coverage", () => {
  const result = buildDataFina({
    trips: [
      { date: "2026-11-14", start: "18:00", amount: 1000, km: 2, km_source: "actual", min: 10, duration_seconds: 600 },
      { date: "2026-11-14", start: "19:00", amount: 4000, km: 0, km_source: "unknown", min: 0 }
    ],
    rewards: [],
    fuel: [],
    dailyGoal: 80000
  });
  assert.equal(result.gross, 5000);
  assert.equal(result.durationCoveredGross, 1000);
  assert.equal(result.actualKmGross, 1000);
  assert.equal(result.grossPerPassengerHour, 6000);
  assert.equal(result.grossPerKm, 500);
});

test("withdrawal fees reduce cash net only for the selected dates and are reported separately", () => {
  const result = buildDataFina({
    trips: [{ date: "2026-11-14", start: "18:00", amount: 10000, min: 10 }],
    rewards: [{ date: "2026-11-14", amount: 500 }],
    fuel: [{ date: "2026-11-14", total_ars: 1000 }],
    withdrawalFees: [
      { date: "2026-11-14", amount_ars: 50000, fee_ars: 500, reconciled: true },
      { date: "2026-11-01", amount_ars: 50000, fee_ars: 500, reconciled: true },
      { date: null, amount_ars: 50000, fee_ars: 500, reconciled: true }
    ],
    from: "2026-11-14",
    to: "2026-11-14"
  });
  assert.equal(result.withdrawalFeeSpend, 500);
  assert.equal(result.cashNet, 9000);
});

test("service category coverage exposes classified and unclassified trips without inference", () => {
  const result = buildDataFina({
    trips: [
      { date: "2026-11-14", start: "18:00", amount: 1000, service_type: "Express" },
      { date: "2026-11-14", start: "19:00", amount: 1500, service_type: "Pone tu precio" },
      { date: "2026-11-14", start: "20:00", amount: 2000 }
    ],
    rewards: [], fuel: []
  });
  assert.equal(result.categoryCoverage.classifiedTrips, 2);
  assert.equal(result.categoryCoverage.unclassifiedTrips, 1);
  assert.equal(result.categoryCoverage.coveragePercent, 2 / 3 * 100);
  assert.deepEqual(result.categoryCoverage.byType, [
    { serviceType: "Express", trips: 1, gross: 1000 },
    { serviceType: "Pone tu precio", trips: 1, gross: 1500 }
  ]);
});

test("missing withdrawal evidence remains null while cash arithmetic marks its zero-fee assumption", () => {
  const result = buildDataFina({
    trips: [{ date: "2026-11-15", amount: 1000 }], rewards: [], fuel: [], withdrawalFees: []
  });
  assert.equal(result.withdrawalEvidence, false);
  assert.equal(result.withdrawalFeeSpend, null);
  assert.equal(result.withdrawalFeeCount, null);
  assert.equal(result.withdrawalRecordCount, 0);
  assert.equal(result.cashNet, 1000);
  assert.equal(result.cashNetAssumesZeroWithdrawalFees, true);
});

test("withdrawal principal is never treated as a fee", () => {
  const result = buildDataFina({
    trips: [{ date: "2026-11-15", amount: 1000 }], rewards: [], fuel: [],
    withdrawalFees: [{ date: "2026-11-15", amount_ars: 900, fee_ars: 0, reconciled: true }]
  });
  assert.equal(result.withdrawalEvidence, true);
  assert.equal(result.withdrawalFeeSpend, 0);
  assert.equal(result.cashNet, 1000);
});

test("operational time bands use duration-covered gross and duration for the same trips", () => {
  const trips = [];
  const makeBand = (startHours, totalTrips, knownTrips, grossPerHour) => {
    const start = startHours[0];
    for (let i = 0; i < totalTrips; i += 1) {
      const known = i < knownTrips;
      trips.push({
        date: i % 2 ? "2026-11-14" : "2026-11-13",
        start: String(start).padStart(2, "0") + ":" + String(i % 2 ? 30 : 10).padStart(2, "0"),
        amount: known ? (i === 0 ? Math.round(grossPerHour) : 0) : 9000,
        duration_seconds: known ? (i === 0 ? 3600 - (knownTrips - 1) : 1) : null,
        min: known ? (i === 0 ? (3600 - (knownTrips - 1)) / 60 : 1 / 60) : 0
      });
    }
  };
  makeBand([18, 19], 70, 66, 22003);
  makeBand([20, 21], 10, 9, 26026);
  makeBand([22, 23], 5, 4, 26405);
  const result = buildDataFina({ trips, rewards: [], fuel: [] });
  const byLabel = Object.fromEntries(result.timeBands.map((band) => [band.label, band]));
  assert.equal(byLabel["18–20"].tripCount, 70);
  assert.equal(byLabel["18–20"].durationTrips, 66);
  assert.ok(Math.abs(byLabel["18–20"].coveragePercent - 66 / 70 * 100) < 0.001);
  assert.equal(byLabel["18–20"].grossPerPassengerHour, 22003);
  assert.equal(byLabel["20–22"].tripCount, 10);
  assert.equal(byLabel["20–22"].durationTrips, 9);
  assert.equal(byLabel["20–22"].grossPerPassengerHour, 26026);
  assert.equal(byLabel["20–22"].ranked, true);
  assert.equal(byLabel["22–24"].tripCount, 5);
  assert.equal(byLabel["22–24"].durationTrips, 4);
  assert.equal(byLabel["22–24"].coveragePercent, 80);
  assert.equal(byLabel["22–24"].grossPerPassengerHour, 26405);
  assert.equal(byLabel["22–24"].ranked, false);
  assert.equal(result.connectedHours, null);
});

test("time-band hourly rate stays null when duration coverage is absent", () => {
  const result = buildDataFina({
    trips: [{ date: "2026-11-03", start: "18:10", amount: 10000, min: 0 }],
    rewards: [], fuel: []
  });
  assert.equal(result.timeBands.find((x) => x.label === "18–20").grossPerPassengerHour, null);
  assert.equal(result.timeBands.find((x) => x.label === "18–20").ranked, false);
});


test("work totals merge active trip dates with recorded work sessions without double-counting days", () => {
  const result = buildDataFina({
    trips: [
      { date: "2026-11-14", start: "18:00", amount: 1000, min: 30 },
      { date: "2026-11-13", start: "19:00", amount: 1000, min: 15 }
    ],
    sessions: [
      { date: "2026-11-14", connected_minutes: 90 },
      { date: "2026-11-12", connected_minutes: 120 },
      { date: "2026-11-11", connected_minutes: 60 },
      { date: "2026-11-12", connected_minutes: 0 }
    ],
    rewards: [],
    fuel: [],
    from: "2026-11-12",
    to: "2026-11-14"
  });

  assert.equal(result.workDays, 3);
  assert.equal(result.workSessionCount, 2);
  assert.equal(result.connectedMinutes, 210);
  assert.equal(result.connectedHours, 3.5);
  assert.equal(result.activeDays, 2);
  assert.equal(result.passengerHours, 0.75);
});

test("work-hour total stays unknown when no connected work sessions are recorded", () => {
  const result = buildDataFina({
    trips: [{ date: "2026-11-14", start: "18:00", amount: 1000, min: 10 }],
    sessions: [],
    rewards: [],
    fuel: []
  });

  assert.equal(result.workDays, 1);
  assert.equal(result.workSessionCount, 0);
  assert.equal(result.connectedMinutes, 0);
  assert.equal(result.connectedHours, null);
  assert.equal(result.passengerHours, 10 / 60);
});


test("recorded work sessions count once when a local session is also present in the synced ledger", () => {
  const synced = {
    id: "server-session-1",
    date: "2026-11-14",
    platform: "didi",
    connected_start: "17:00",
    connected_end: "18:30",
    connected_minutes: 90,
    odometer_start: 1000,
    odometer_end: 1010,
    odometer_km: 10
  };
  const localCopy = {
    ...synced,
    id: "local-session-1",
    odometer_start: null,
    odometer_end: null,
    odometer_km: null
  };
  const result = buildDataFina({
    trips: [],
    sessions: [synced, localCopy],
    rewards: [],
    fuel: []
  });

  assert.equal(result.workDays, 1);
  assert.equal(result.workSessionCount, 1);
  assert.equal(result.connectedMinutes, 90);
  assert.equal(result.connectedHours, 1.5);
});

test("weekday intelligence uses recorded trip dates and refuses to rank fewer than three active dates", () => {
  const trips = [
    { date: "2026-11-07", start: "18:10", amount: 1000, duration_seconds: 600 },
    { date: "2026-11-07", start: "19:10", amount: 1000, duration_seconds: 600 },
    { date: "2026-11-14", start: "18:10", amount: 1000, duration_seconds: 600 },
    { date: "2026-11-14", start: "19:10", amount: 1000, duration_seconds: 600 },
    { date: "2026-11-21", start: "18:10", amount: 1000, duration_seconds: 600 }
  ];
  const result = buildDataFina({ trips, rewards: [], fuel: [] });
  const saturday = result.weekdays.find((row) => row.day === 6);

  assert.equal(saturday.tripCount, 5);
  assert.equal(saturday.dateCount, 3);
  assert.equal(saturday.durationTrips, 5);
  assert.equal(saturday.coveragePercent, 100);
  assert.equal(saturday.grossPerPassengerHour, 6000);
  assert.equal(saturday.ranked, true);
});

test("weekday with only two active dates remains descriptive even with full duration coverage", () => {
  const result = buildDataFina({
    trips: [
      { date: "2026-11-07", start: "18:10", amount: 1000, duration_seconds: 600 },
      { date: "2026-11-07", start: "19:10", amount: 1000, duration_seconds: 600 },
      { date: "2026-11-14", start: "18:10", amount: 1000, duration_seconds: 600 },
      { date: "2026-11-14", start: "19:10", amount: 1000, duration_seconds: 600 },
      { date: "2026-11-14", start: "20:10", amount: 1000, duration_seconds: 600 }
    ],
    rewards: [], fuel: []
  });
  const saturday = result.weekdays.find((row) => row.day === 6);
  assert.equal(saturday.coveragePercent, 100);
  assert.equal(saturday.ranked, false);
  assert.match(saturday.reason, /3 fechas/);
});

test("operational time bands cover madrugada, mañana, tarde and split night using matched duration samples", () => {
  const trips = [];
  const starts = ["01:10", "07:10", "13:10", "18:10", "20:10", "22:10"];
  for (const date of ["2026-11-13", "2026-11-14"]) {
    for (const start of starts) {
      for (let i = 0; i < 3; i += 1) {
        trips.push({ date, start, amount: 1000, duration_seconds: 600 });
      }
    }
  }
  const result = buildDataFina({ trips, rewards: [], fuel: [] });
  assert.deepEqual(result.timeBands.map((row) => row.label), [
    "00–06", "06–12", "12–18", "18–20", "20–22", "22–24"
  ]);
  assert.equal(result.timeBands.every((row) => row.ranked), true);
  assert.equal(result.timeBands.find((row) => row.label === "06–12").grossPerPassengerHour, 6000);
});

test("trip-distance intelligence uses actual kilometres only and keeps insufficient long-trip coverage unranked", () => {
  const trips = [];
  for (const date of ["2026-11-13", "2026-11-14"]) {
    for (let i = 0; i < 5; i += 1) {
      trips.push({ date, start: "18:10", amount: 1000, km: 2, km_source: "actual", duration_seconds: 600 });
      trips.push({ date, start: "19:10", amount: 1000, km: 5, km_source: "actual", duration_seconds: 600 });
      trips.push({ date, start: "20:10", amount: 1000, km: 10, km_source: "actual", duration_seconds: i < 4 ? 600 : null });
    }
    trips.push({ date, start: "21:10", amount: 9000, km: 2, km_source: "estimated", duration_seconds: 600 });
    trips.push({ date, start: "22:10", amount: 9000, km: null, km_source: "unknown", duration_seconds: 600 });
  }
  const result = buildDataFina({ trips, rewards: [], fuel: [] });
  const short = result.distanceBands.find((row) => row.key === "short");
  const medium = result.distanceBands.find((row) => row.key === "medium");
  const long = result.distanceBands.find((row) => row.key === "long");

  assert.equal(short.tripCount, 10);
  assert.equal(short.grossPerKm, 500);
  assert.equal(short.ranked, true);
  assert.equal(medium.ranked, true);
  assert.equal(long.tripCount, 10);
  assert.equal(long.coveragePercent, 80);
  assert.equal(long.ranked, false);
  assert.equal(result.distanceCoverage.actualKmTrips, 30);
  assert.equal(result.distanceCoverage.unknownOrEstimatedTrips, 4);
});


test("invalid or missing start times remain unassigned in hourly intelligence", () => {
  const result = buildDataFina({
    trips: [
      { date: "2026-11-14", start: "08:10", amount: 1000, duration_seconds: 600 },
      { date: "2026-11-14", start: "08:bad", amount: 2000, duration_seconds: 600 },
      { date: "2026-11-14", start: null, amount: 3000, duration_seconds: 600 }
    ],
    rewards: [], fuel: []
  });
  assert.equal(result.hours[8].gross, 1000);
  assert.equal(result.timeBands.find((row) => row.label === "06–12").tripCount, 1);
  assert.equal(result.unassignedStartTimeTrips, 2);
  assert.equal(result.unassignedStartTimeGross, 5000);
  assert.equal(result.hours.reduce((sum, row) => sum + row.gross, 0), 1000);
});

test("weekly prime-time matrix contains all seven weekdays and keeps low-coverage cells unranked", () => {
  const trips = [];
  for (const date of ["2026-11-13", "2026-11-20"]) {
    for (let i = 0; i < 3; i += 1) {
      trips.push({ date, start: "19:10", amount: 1000, duration_seconds: 600 });
    }
  }
  trips.push({ date: "2026-11-20", start: "22:10", amount: 9000, duration_seconds: null });
  const result = buildDataFina({ trips, rewards: [], fuel: [] });
  assert.equal(result.weekdayPrimeBands.length, 7);
  const friday = result.weekdayPrimeBands.find((row) => row.day === 5);
  const evening = friday.bands.find((row) => row.key === "19-22");
  assert.equal(evening.tripCount, 6);
  assert.equal(evening.durationTrips, 6);
  assert.equal(evening.coveragePercent, 100);
  assert.equal(evening.ranked, true);
  const late = friday.bands.find((row) => row.key === "22-24");
  assert.equal(late.tripCount, 1);
  assert.equal(late.ranked, false);
  assert.match(late.reason, /5 viajes/);
});

test("distance recommendation prefers only eligible distance bands and labels its rate as gross passenger-hour", () => {
  const trips = [];
  for (const date of ["2026-11-13", "2026-11-14"]) {
    for (let i = 0; i < 5; i += 1) {
      trips.push({ date, start: "18:10", amount: 1200, km: 2, km_source: "actual", duration_seconds: 600 });
      trips.push({ date, start: "19:10", amount: 1000, km: 5, km_source: "actual", duration_seconds: 600 });
      trips.push({ date, start: "20:10", amount: 1800, km: 10, km_source: "actual", duration_seconds: i < 4 ? 600 : null });
    }
  }
  const result = buildDataFina({ trips, rewards: [], fuel: [] });
  assert.equal(result.distanceRecommendation.status, "ranked");
  assert.equal(result.distanceRecommendation.preferred.key, "short");
  assert.equal(result.distanceRecommendation.alternative.key, "medium");
  assert.equal(result.distanceRecommendation.metric, "grossPerPassengerHour");
  assert.equal(result.distanceRecommendation.excluded.length, 1);
  assert.equal(result.distanceRecommendation.excluded[0].key, "long");
  assert.equal(result.distanceRecommendation.excluded[0].ranked, false);
});

test("distance recommendation stays insufficient when fewer than two distance bands qualify", () => {
  const result = buildDataFina({
    trips: [{ date: "2026-11-14", start: "18:10", amount: 1000, km: 2, km_source: "actual", duration_seconds: 600 }],
    rewards: [], fuel: []
  });
  assert.equal(result.distanceRecommendation.status, "insufficient");
  assert.equal(result.distanceRecommendation.preferred, null);
});


test("historical records compute global day/hour/trip/km maxima and leave missing sessions unknown", () => {
  const trips=[
    {id:"day-best-1",date:"2026-11-28",start:"18:10",amount:100000,km:null,km_source:"unknown"},
    {id:"day-best-2",date:"2026-11-28",start:"18:30",amount:65000,km:null,km_source:"unknown"},
    {id:"hour-best-1",date:"2026-11-21",start:"21:05",amount:150000,km:null,km_source:"unknown"},
    {id:"hour-best-2",date:"2026-11-22",start:"21:45",amount:133400,km:null,km_source:"unknown"},
    {id:"paid-long",date:"2026-11-20",start:"17:29",amount:38300,km:54.5,km_source:"actual"},
    {id:"km-day",date:"2026-11-14",start:"19:10",amount:1000,km:50,km_source:"actual"},
    {id:"km-day-2",date:"2026-11-14",start:"20:10",amount:1000,km:46,km_source:"actual"},
    {id:"estimated-only",date:"2026-11-30",start:"18:00",amount:5000,km:120,km_source:"estimated"}
  ];
  const records=buildHistoricalRecords({trips,rewards:[{date:"2026-11-28",amount:1000,label:"Bono de actividad"},{date:"2026-11-28",amount:9000,label:"Reembolso de DiDi"}],sessions:[]});
  assert.deepEqual(records.bestEarningDay,{date:"2026-11-28",gross:166000,tripCount:2});
  assert.deepEqual(records.bestHour,{hour:21,gross:283400,tripCount:2});
  assert.equal(records.bestPaidTrip.id,"hour-best-1");
  assert.deepEqual(records.longestTrip,{id:"paid-long",date:"2026-11-20",start:"17:29",km:54.5,amount:38300});
  assert.deepEqual(records.mostPassengerKmDay,{date:"2026-11-14",km:96,tripCount:2});
  assert.deepEqual(records.mostConnectedHours,{status:"unavailable",date:null,minutes:null});
});
test("connected-hours historical record sums known session duration by date", () => {
  const records=buildHistoricalRecords({trips:[],rewards:[],sessions:[{date:"2026-11-20",connected_minutes:240},{date:"2026-11-20",connected_minutes:180},{date:"2026-11-21",connected_minutes:300}]});
  assert.deepEqual(records.mostConnectedHours,{status:"recorded",date:"2026-11-20",minutes:420});
});

test("fuel amounts preserve centavos in dated and undated cash totals", () => {
  const result = buildDataFina({
    trips: [{ date: "2026-11-30", start: "18:00", amount: 100000 }],
    rewards: [],
    sessions: [],
    fuel: [{ date: "2026-11-30", total_ars: 40000.03 }, { date: null, total_ars: 40000.03 }]
  });
  assert.equal(result.fuelSpend, 80000.06);
  assert.equal(result.undatedFuelSpend, 40000.03);
  assert.ok(Math.abs(result.cashNet - 19999.94) < 0.000001);
});

test("global cash reconciles all 15 live fuel receipts including fractional cents and undated purchases", () => {
  const fuel = [
    { date: null, total_ars: 30000 }, { date: null, total_ars: 30000 }, { date: null, total_ars: 30000 },
    { date: "2026-11-30", total_ars: 40000 },
    { date: "2026-11-28", total_ars: 40000.03 }, { date: "2026-11-28", total_ars: 40000.03 },
    { date: "2026-11-23", total_ars: 40000 }, { date: "2026-11-21", total_ars: 40000 },
    { date: "2026-11-20", total_ars: 40000 }, { date: "2026-11-19", total_ars: 30000 },
    { date: "2026-11-17", total_ars: 30000 }, { date: "2026-11-14", total_ars: 30000 },
    { date: "2026-11-12", total_ars: 30000 }, { date: "2026-11-11", total_ars: 30000 },
    { date: "2026-11-10", total_ars: 20000 }
  ];
  const result = buildDataFina({
    trips: [{ date: "2026-12-01", start: "18:00", amount: 1903666 }],
    rewards: [{ date: "2026-12-01", amount: 109300 }],
    sessions: [], fuel
  });
  assert.equal(result.fuelSpend, 500000.06);
  assert.equal(result.undatedFuelSpend, 90000);
  assert.ok(Math.abs(result.cashNet - 1512965.94) < 0.000001);
});

test("monthly cash excludes undated fuel while retaining it as an unassigned ledger total", () => {
  const fuel = [
    { date: "2026-12-02", total_ars: 30000 },
    { date: "2026-12-04", total_ars: 30000 },
    { date: "2026-12-07", total_ars: 30000 },
    { date: "2026-12-09", total_ars: 25000 },
    { date: "2026-12-11", total_ars: 40000 },
    { date: "2026-12-14", total_ars: 35000.10 },
    { date: "2026-12-16", total_ars: 30000 },
    { date: "2026-12-18", total_ars: 40000 },
    { date: null, total_ars: 30000 },
    { date: null, total_ars: 30000 },
    { date: null, total_ars: 30000 }
  ];
  const input = {
    trips: [{ date: "2026-12-22", start: "18:00", amount: 1430500 }],
    rewards: [],
    sessions: [],
    fuel
  };
  const monthly = buildDataFina({ ...input, from: "2026-12-01", to: "2026-12-22" });
  assert.equal(monthly.fuelSpend, 260000.10);
  assert.equal(monthly.undatedFuelCount, 3);
  assert.equal(monthly.undatedFuelSpend, 90000);
  assert.ok(Math.abs(monthly.cashNet - 1170499.90) < 0.000001);

  const global = buildDataFina(input);
  assert.equal(global.fuelSpend, 350000.10);
  assert.equal(global.undatedFuelCount, 3);
  assert.equal(global.undatedFuelSpend, 90000);
  assert.ok(Math.abs(global.cashNet - 1080499.90) < 0.000001);
});


test("Helio work recommendations rank gross per calendar date with zero-trip dates included", () => {
  const trips = [
    { date: "2026-11-07", start: "20:10", amount: 12000 },
    { date: "2026-11-14", start: "20:20", amount: 18000 },
    { date: "2026-11-21", start: "20:30", amount: 30000 },
    { date: "2026-11-28", start: "20:40", amount: 40000 },
    { date: "2026-11-07", start: "20:50", amount: 12000 },
    { date: "2026-11-06", start: "18:10", amount: 10000 },
    { date: "2026-11-13", start: "18:20", amount: 15000 },
    { date: "2026-11-20", start: "18:30", amount: 25000 },
    { date: "2026-11-27", start: "18:40", amount: 35000 }
  ];
  const result = buildDataFina({ trips, rewards: [{ date: "2026-11-28", amount: 50000 }], fuel: [] });
  const recommendation = result.helioWorkRecommendations;
  assert.equal(recommendation.status, "ranked");
  assert.equal(recommendation.from, "2026-10-29");
  assert.equal(recommendation.to, "2026-11-28");
  assert.equal(recommendation.calendarDays, 31);
  const saturday = recommendation.weekdays.find((row) => row.day === 6);
  assert.equal(saturday.calendarOccurrences, 5);
  assert.equal(saturday.activeDates, 4);
  assert.equal(saturday.gross, 112000);
  assert.equal(saturday.grossPerCalendarDate, 22400);
  const band20 = recommendation.timeBands.find((row) => row.key === "evening-2");
  assert.equal(band20.tripCount, 5);
  assert.equal(band20.activeDates, 4);
  assert.equal(band20.gross, 112000);
  assert.equal(band20.grossPerCalendarDate, 112000 / 31);
  assert.equal(recommendation.rewardGrossExcluded, true);
  assert.match(recommendation.method, /calendario/);
});

test("Helio work recommendations refuse thin samples and expose the actual date window", () => {
  const result = buildDataFina({
    trips: [{ date: "2026-11-28", start: "08:00", amount: 90000 }],
    rewards: [], fuel: []
  });
  const recommendation = result.helioWorkRecommendations;
  assert.equal(recommendation.status, "insufficient");
  assert.equal(recommendation.weekdays.find((row) => row.day === 6).ranked, false);
  assert.equal(recommendation.timeBands.find((row) => row.key === "morning").ranked, false);
  assert.equal(recommendation.timeBands.find((row) => row.key === "morning").reason, "muestra menor a 5 viajes");
});

test("weekly DiDi daily totals override ledger sums for the same date and update the historical earnings record", () => {
  const records = buildHistoricalRecords({
    trips: [
      { id: "historic-best", date: "2026-11-28", start: "18:00", amount: 165100 },
      { id: "friday-ledger-trip", date: "2026-12-11", start: "18:00", amount: 200000 }
    ],
    rewards: [{ date: "2026-12-11", amount: 20000, label: "Bono de actividad" }],
    sessions: [],
    reportedDailyEarnings: [
      { date: "2026-12-11", gross: 278600, source: "didi_weekly_screenshot" }
    ]
  });
  assert.deepEqual(records.bestEarningDay, {
    date: "2026-12-11",
    gross: 278600,
    tripCount: 1,
    source: "didi_weekly_summary"
  });
});

test("weekly screenshot daily amounts reconcile to their displayed totals and the latest peak is Friday Dec 11", () => {
  const weekOne = REPORTED_DAILY_EARNINGS.filter((row) => row.date >= "2026-11-30" && row.date <= "2026-12-06");
  const weekTwo = REPORTED_DAILY_EARNINGS.filter((row) => row.date >= "2026-12-07" && row.date <= "2026-12-13");
  assert.equal(weekOne.reduce((sum, row) => sum + row.gross, 0), 353800);
  assert.equal(weekTwo.reduce((sum, row) => sum + row.gross, 0), 469000);
  const records = buildHistoricalRecords({ trips: [], rewards: [], sessions: [], reportedDailyEarnings: REPORTED_DAILY_EARNINGS });
  assert.deepEqual(records.bestEarningDay, {
    date: "2026-12-11",
    gross: 278600,
    tripCount: 0,
    source: "didi_weekly_summary"
  });
});


test("daily activity uses weekly DiDi totals instead of double-counting ledger amounts on reported dates", () => {
  const rows = buildDailyEarnings({
    trips: [
      { date: "2026-12-11", amount: 200000 },
      { date: "2026-12-12", amount: 1200 },
      { date: "2026-12-12", amount: 800 }
    ],
    rewards: [
      { date: "2026-12-11", amount: 20000, label: "Bono de actividad" },
      { date: "2026-12-11", amount: 900, label: "Reembolso de DiDi" },
      { date: "2026-12-12", amount: 500, label: "Recompensa" }
    ],
    reportedDailyEarnings: [
      { date: "2026-12-11", gross: 278600, source: "didi_weekly_screenshot" },
      { date: "2026-12-13", gross: 0, source: "didi_weekly_screenshot" }
    ]
  });

  assert.deepEqual(rows, [
    { date: "2026-12-11", gross: 278600, tripCount: 1, source: "didi_weekly_summary" },
    { date: "2026-12-12", gross: 2500, tripCount: 2, source: "ledger" },
    { date: "2026-12-13", gross: 0, tripCount: 0, source: "didi_weekly_summary" }
  ]);
});
