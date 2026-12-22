const COMPONENTS = [
  { code: "distancia", label: "Tarifa por distancia", legacy: "distance_ars" },
  { code: "tiempo", label: "Tarifa por tiempo", legacy: "time_ars" },
  { code: "espera", label: "Tarifa por espera", legacy: "wait_ars" },
  { code: "base_dinamica", label: "Tarifa base dinámica", legacy: "dynamic_base_ars" },
  { code: "diferencial", label: "Precio diferencial", legacy: "differential_price_ars" },
  { code: "reembolso_tarifario", label: "Reembolso tarifario", legacy: "fare_reimbursement_ars" }
];
const COMPONENT_BY_CODE = new Map(COMPONENTS.map((item) => [item.code, item]));
const PRIME_HOURS = new Set([7, 8, 9, 17, 18, 19, 20, 21, 22]);
const WEEKDAY_LABELS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const TIME_BANDS = [
  { key: "dawn", label: "00–06", startHour: 0, endHour: 6 },
  { key: "morning", label: "06–12", startHour: 6, endHour: 12 },
  { key: "afternoon", label: "12–18", startHour: 12, endHour: 18 },
  { key: "evening-1", label: "18–20", startHour: 18, endHour: 20 },
  { key: "evening-2", label: "20–22", startHour: 20, endHour: 22 },
  { key: "evening-3", label: "22–24", startHour: 22, endHour: 24 }
];
const DISTANCE_BANDS = [
  { key: "short", label: "Corto ≤3 km", minExclusive: 0, maxInclusive: 3 },
  { key: "medium", label: "Medio >3–8 km", minExclusive: 3, maxInclusive: 8 },
  { key: "long", label: "Largo >8 km", minExclusive: 8, maxInclusive: null }
];
const PRIME_TIME_BANDS = [
  { key: "07-09", label: "07–09", startHour: 7, endHour: 9 },
  { key: "17-19", label: "17–19", startHour: 17, endHour: 19 },
  { key: "19-22", label: "19–22", startHour: 19, endHour: 22 },
  { key: "22-24", label: "22–24", startHour: 22, endHour: 24 }
];
const MIN_OPERATIONAL_TRIPS = 5;
const MIN_OPERATIONAL_COVERAGE_PERCENT = 90;
const HELIO_RECOMMENDATION_MIN_TRIPS = 5;
const HELIO_RECOMMENDATION_MIN_ACTIVE_DATES = 3;

function validCalendarDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = Date.parse(value + "T00:00:00.000Z");
  return Number.isFinite(parsed) && new Date(parsed).toISOString().slice(0, 10) === value;
}

function shiftCalendarDate(date, days) {
  const value = new Date(date + "T00:00:00.000Z");
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

function buildHelioWorkRecommendations(rows, from, to) {
  const validDates = rows.map((row) => row?.date).filter(validCalendarDate).sort();
  const end = validCalendarDate(to) ? to : validDates.at(-1) ?? null;
  const start = validCalendarDate(from) ? from : end ? shiftCalendarDate(end, -30) : null;
  if (!start || !end || start > end) {
    return {
      status: "insufficient", from: start, to: end, calendarDays: 0,
      weekdays: [], timeBands: [], bestWeekdays: [], bestTimeBands: [],
      rewardGrossExcluded: true,
      method: "Bruto de viajes por día calendario; no mide demanda, conexión ni ganancia neta."
    };
  }

  const calendar = [];
  for (let date = start; date <= end && calendar.length < 3660; date = shiftCalendarDate(date, 1)) {
    calendar.push(date);
  }
  const calendarDays = calendar.length;
  const weekdayOccurrenceCounts = Array(7).fill(0);
  for (const date of calendar) {
    weekdayOccurrenceCounts[new Date(date + "T12:00:00.000Z").getUTCDay()] += 1;
  }
  const selected = rows.filter((row) => validCalendarDate(row?.date) &&
    row.date >= start && row.date <= end);
  const weekdays = WEEKDAY_LABELS.map((label, day) => {
    const matching = selected.filter((row) =>
      new Date(row.date + "T12:00:00.000Z").getUTCDay() === day);
    const gross = matching.reduce((sum, row) => sum + (validAmount(row.amount) ?? 0), 0);
    const activeDates = new Set(matching.map((row) => row.date)).size;
    const calendarOccurrences = weekdayOccurrenceCounts[day];
    const ranked = calendarOccurrences >= 3 &&
      matching.length >= HELIO_RECOMMENDATION_MIN_TRIPS &&
      activeDates >= 2;
    const reason = calendarOccurrences < 3 ? "menos de 3 fechas calendario"
      : matching.length < HELIO_RECOMMENDATION_MIN_TRIPS ? "muestra menor a 5 viajes"
      : activeDates < 2 ? "actividad concentrada en una fecha" : null;
    return {
      day, label, gross, tripCount: matching.length, activeDates,
      calendarOccurrences,
      grossPerCalendarDate: calendarOccurrences ? gross / calendarOccurrences : null,
      ranked, reason
    };
  });
  const timeBands = TIME_BANDS.map((band) => {
    const matching = selected.filter((row) => {
      const hour = tripStartHour(row);
      return hour != null && hour >= band.startHour && hour < band.endHour;
    });
    const gross = matching.reduce((sum, row) => sum + (validAmount(row.amount) ?? 0), 0);
    const activeDates = new Set(matching.map((row) => row.date)).size;
    const ranked = matching.length >= HELIO_RECOMMENDATION_MIN_TRIPS &&
      activeDates >= HELIO_RECOMMENDATION_MIN_ACTIVE_DATES;
    const reason = matching.length < HELIO_RECOMMENDATION_MIN_TRIPS
      ? "muestra menor a 5 viajes"
      : activeDates < HELIO_RECOMMENDATION_MIN_ACTIVE_DATES
        ? "menos de 3 fechas con actividad" : null;
    return {
      ...band, gross, tripCount: matching.length, activeDates,
      grossPerCalendarDate: calendarDays ? gross / calendarDays : null,
      ranked, reason
    };
  });
  const bestWeekdays = weekdays.filter((row) => row.ranked).slice()
    .sort((a, b) => b.grossPerCalendarDate - a.grossPerCalendarDate);
  const bestTimeBands = timeBands.filter((row) => row.ranked).slice()
    .sort((a, b) => b.grossPerCalendarDate - a.grossPerCalendarDate);
  return {
    status: bestWeekdays.length && bestTimeBands.length ? "ranked" : "insufficient",
    from: calendar[0], to: calendar.at(-1), calendarDays,
    weekdays, timeBands, bestWeekdays: bestWeekdays.slice(0, 3),
    bestTimeBands: bestTimeBands.slice(0, 3),
    rewardGrossExcluded: true,
    method: "Bruto de viajes dividido por días calendario del período, incluidos los días sin viajes. Recompensas y reembolsos quedan fuera."
  };
}

function tripStartHour(trip) {
  const match = /^(?:([01]\d|2[0-3])):[0-5]\d$/.exec(String(trip?.start ?? ""));
  return match ? Number(match[1]) : null;
}

function performanceMetrics(rows, minimumDates) {
  const durationRows = rows.filter((row) => tripDurationSeconds(row) > 0);
  const coveredGross = durationRows.reduce((sum, row) => sum + (validAmount(row.amount) ?? 0), 0);
  const durationSeconds = durationRows.reduce((sum, row) => sum + tripDurationSeconds(row), 0);
  const dateCount = new Set(rows.map((row) => row.date).filter((date) => inRange(date, null, null))).size;
  const coveragePercent = rows.length ? durationRows.length / rows.length * 100 : 0;
  const grossPerPassengerHour = durationSeconds > 0
    ? coveredGross / (durationSeconds / 3600)
    : null;
  const reason = rows.length < MIN_OPERATIONAL_TRIPS
    ? "muestra menor a 5 viajes"
    : dateCount < minimumDates
      ? `menos de ${minimumDates} fechas con actividad`
      : coveragePercent < MIN_OPERATIONAL_COVERAGE_PERCENT
        ? "cobertura de duración menor a 90%"
        : grossPerPassengerHour == null
          ? "sin duración observada"
          : null;
  return {
    tripCount: rows.length,
    durationTrips: durationRows.length,
    coveragePercent,
    coveredGross,
    durationSeconds,
    dateCount,
    grossPerPassengerHour,
    ranked: reason == null,
    reason
  };
}

function validAmount(value) {
  if (value == null || value === "") return null;
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount < 0 || amount > 100000000) return null;
  const cents = Math.round(amount * 100);
  return Math.abs(amount * 100 - cents) <= 1e-6 ? cents / 100 : null;
}

function cleanCanonicalComponents(value) {
  if (!Array.isArray(value)) return [];
  const result = [];
  for (const item of value) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const amount = validAmount(item.amount);
    if (amount == null) continue;
    const known = COMPONENT_BY_CODE.get(item.code);
    const code = known ? known.code : "otro";
    const label = typeof item.label === "string" && item.label.trim()
      ? item.label.trim().slice(0, 48)
      : known?.label ?? "Otro";
    result.push({ code, label, amount });
  }
  return result;
}

export function readTripBreakdown(trip) {
  if (!trip || typeof trip !== "object") {
    return { status: "missing", components: [], total: 0, missingAmount: 0 };
  }
  const tripAmount = validAmount(trip.amount) ?? 0;
  const canonical = trip.breakdown;
  if (canonical && typeof canonical === "object" && !Array.isArray(canonical)) {
    if (canonical.source !== "actual") {
      return { status: "missing", components: [], total: 0, missingAmount: tripAmount };
    }
    const components = cleanCanonicalComponents(canonical.components);
    const total = components.reduce((sum, item) => sum + item.amount, 0);
    const reconciled = components.length > 0 && Math.abs(total - tripAmount) <= 2;
    return {
      status: reconciled ? "verified" : "partial",
      components,
      total,
      missingAmount: Math.max(0, tripAmount - total),
      difference: total - tripAmount
    };
  }

  const legacy = trip.fare_breakdown;
  if (legacy && typeof legacy === "object" && !Array.isArray(legacy)) {
    const components = COMPONENTS.flatMap((item) => {
      const amount = validAmount(legacy[item.legacy]);
      return amount == null ? [] : [{ code: item.code, label: item.label, amount }];
    });
    const total = components.reduce((sum, item) => sum + item.amount, 0);
    if (!components.length) {
      return { status: "missing", components: [], total: 0, missingAmount: tripAmount };
    }
    const reconciled = trip.detail_verified === true && Math.abs(total - tripAmount) <= 2;
    return {
      status: reconciled ? "verified" : "partial",
      components,
      total,
      missingAmount: Math.max(0, tripAmount - total),
      difference: total - tripAmount
    };
  }

  if (trip.breakdown_status === "review") {
    return { status: "partial", components: [], total: 0, missingAmount: tripAmount };
  }
  return { status: "missing", components: [], total: 0, missingAmount: tripAmount };
}

function inRange(date, from, to) {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  return (!from || date >= from) && (!to || date <= to);
}

function tripDurationSeconds(trip) {
  const seconds = Number(trip.duration_seconds);
  if (Number.isInteger(seconds) && seconds > 0 && seconds <= 86400) return seconds;
  const minutes = Number(trip.min);
  return Number.isFinite(minutes) && minutes > 0 && minutes <= 1440
    ? Math.round(minutes * 60)
    : 0;
}

export function deduplicateWorkSessions(sessions) {
  const seen = new Set();
  return (Array.isArray(sessions) ? sessions : []).filter((row) => {
    if (!row || typeof row !== "object" || Array.isArray(row)) return false;
    const identityParts = [
      row.date,
      String(row.platform ?? "").toLowerCase(),
      row.connected_start,
      row.connected_end
    ];
    const hasNaturalIdentity = identityParts.every((part) =>
      typeof part === "string" && part.length > 0
    );
    const identity = hasNaturalIdentity
      ? identityParts.join("|")
      : typeof row.id === "string" && row.id ? "id:" + row.id : null;
    if (identity == null) return true;
    if (seen.has(identity)) return false;
    seen.add(identity);
    return true;
  });
}

export function buildDataFina({
  trips = [],
  sessions = [],
  rewards = [],
  fuel = [],
  withdrawalFees = [],
  from = null,
  to = null,
  dailyGoal = 80000
} = {}) {
  const selectedTrips = (Array.isArray(trips) ? trips : []).filter((row) => inRange(row?.date, from, to));
  const selectedSessions = deduplicateWorkSessions(
    (Array.isArray(sessions) ? sessions : []).filter((row) => inRange(row?.date, from, to))
  );
  const recordedSessions = selectedSessions.filter((row) => {
    const minutes = Number(row?.connected_minutes);
    return Number.isFinite(minutes) && minutes > 0;
  });
  const connectedMinutes = recordedSessions.reduce((sum, row) => sum + Number(row.connected_minutes), 0);
  const connectedHours = recordedSessions.length ? connectedMinutes / 60 : null;
  const selectedRewards = (Array.isArray(rewards) ? rewards : []).filter((row) => inRange(row?.date, from, to));
  const selectedWithdrawalFees = (Array.isArray(withdrawalFees) ? withdrawalFees : [])
    .filter((row) => inRange(row?.date, from, to));
  const allFuel = Array.isArray(fuel) ? fuel : [];
  const hasDateRange = Boolean(from || to);
  // Undated fuel belongs to all-time cash only; it cannot be assigned to a dated period.
  const selectedFuel = allFuel.filter((row) =>
    row?.date ? inRange(row.date, from, to) : !hasDateRange
  );

  const tripGross = selectedTrips.reduce((sum, row) => sum + (validAmount(row.amount) ?? 0), 0);
  const rewardGross = selectedRewards.reduce((sum, row) => sum + (validAmount(row.amount) ?? 0), 0);
  const fuelSpend = selectedFuel.reduce((sum, row) => sum + (validAmount(row.total_ars) ?? 0), 0);
  const withdrawalEvidence = selectedWithdrawalFees.length > 0 && selectedWithdrawalFees.every((row) =>
    row?.reconciled === true && validAmount(row.fee_ars) != null
  );
  const withdrawalFeeSpend = withdrawalEvidence
    ? selectedWithdrawalFees.reduce((sum, row) => sum + validAmount(row.fee_ars), 0)
    : null;
  const withdrawalFeeCount = withdrawalEvidence
    ? selectedWithdrawalFees.filter((row) => validAmount(row.fee_ars) > 0).length
    : null;
  const undatedFuel = allFuel.filter((row) => !row?.date);
  const undatedFuelSpend = undatedFuel.reduce((sum, row) => sum + (validAmount(row.total_ars) ?? 0), 0);
  const actualKmTrips = selectedTrips.filter((row) =>
    row.km_source === "actual" && Number.isFinite(Number(row.km)) && Number(row.km) > 0
  );
  const durationTrips = selectedTrips.filter((row) => tripDurationSeconds(row) > 0);
  const actualKm = actualKmTrips.reduce((sum, row) => sum + Number(row.km), 0);
  const actualKmGross = actualKmTrips.reduce((sum, row) => sum + (validAmount(row.amount) ?? 0), 0);
  const durationCoveredGross = durationTrips.reduce((sum, row) => sum + (validAmount(row.amount) ?? 0), 0);
  const reportedSeconds = durationTrips.reduce((sum, row) => sum + tripDurationSeconds(row), 0);

  const categoryTotals = new Map();
  let unclassifiedTrips = 0;
  for (const trip of selectedTrips) {
    const serviceType = typeof trip.service_type === "string" && trip.service_type.trim()
      ? trip.service_type.trim()
      : typeof trip.modality === "string" && trip.modality.trim()
        ? trip.modality.trim()
        : null;
    if (!serviceType) {
      unclassifiedTrips += 1;
      continue;
    }
    const current = categoryTotals.get(serviceType) ?? { serviceType, trips: 0, gross: 0 };
    current.trips += 1;
    current.gross += validAmount(trip.amount) ?? 0;
    categoryTotals.set(serviceType, current);
  }

  const componentTotals = new Map(COMPONENTS.map((item) => [
    item.code, { ...item, amount: 0, trips: 0 }
  ]));
  let verifiedTrips = 0;
  let partialTrips = 0;
  let missingTrips = 0;
  let verifiedGross = 0;
  let partialGross = 0;
  let missingGross = 0;
  for (const trip of selectedTrips) {
    const breakdown = readTripBreakdown(trip);
    if (breakdown.status === "verified") {
      verifiedTrips += 1;
      verifiedGross += Number(trip.amount) || 0;
      for (const component of breakdown.components) {
        const current = componentTotals.get(component.code) ??
          { code: component.code, label: component.label, legacy: null, amount: 0, trips: 0 };
        current.amount += component.amount;
        current.trips += 1;
        componentTotals.set(component.code, current);
      }
    } else if (breakdown.status === "partial") {
      partialTrips += 1;
      partialGross += Number(trip.amount) || 0;
    } else {
      missingTrips += 1;
      missingGross += Number(trip.amount) || 0;
    }
  }
  const verifiedBreakdownTotal = [...componentTotals.values()]
    .reduce((sum, component) => sum + component.amount, 0);
  const unallocatedGross = partialGross + missingGross;

  const daysMap = new Map();
  const hours = Array.from({ length: 24 }, (_, hour) => ({
    hour, gross: 0, trips: 0, prime: PRIME_HOURS.has(hour)
  }));
  let primeGross = 0;
  for (const trip of selectedTrips) {
    const amount = validAmount(trip.amount) ?? 0;
    const day = daysMap.get(trip.date) ?? { date: trip.date, gross: 0, trips: 0 };
    day.gross += amount;
    day.trips += 1;
    daysMap.set(trip.date, day);
    const hour = tripStartHour(trip);
    if (hour != null) {
      hours[hour].gross += amount;
      hours[hour].trips += 1;
      if (PRIME_HOURS.has(hour)) primeGross += amount;
    }
  }
  const goal = Number.isFinite(Number(dailyGoal)) && Number(dailyGoal) > 0
    ? Number(dailyGoal)
    : 80000;
  const days = [...daysMap.values()].sort((a, b) => a.date.localeCompare(b.date))
    .map((day) => ({ ...day, metGoal: day.gross >= goal }));
  const activeDays = days.length;
  const workDates = new Set([
    ...selectedTrips.map((row) => row.date),
    ...recordedSessions.map((row) => row.date)
  ]);
  const workDays = workDates.size;
  const workSessionCount = recordedSessions.length;
  const daysAtGoal = days.filter((day) => day.metGoal).length;
  const bestHour = hours.reduce((best, item) =>
    item.gross > (best?.gross ?? -1) ? item : best, null);
  // Unknown withdrawal evidence is displayed as unknown; cash net keeps an explicit zero-fee assumption for arithmetic only.
  const cashNet = tripGross + rewardGross - fuelSpend - (withdrawalFeeSpend ?? 0);
  const passengerHours = reportedSeconds / 3600;
  const rowsWithValidStart = selectedTrips.filter((row) => tripStartHour(row) != null);
  const unassignedStartTimeRows = selectedTrips.filter((row) => tripStartHour(row) == null);
  const timeBands = TIME_BANDS.map((band) => {
    const rows = rowsWithValidStart.filter((row) => {
      const hour = tripStartHour(row);
      return hour >= band.startHour && hour < band.endHour;
    });
    return {
      ...band,
      gross: rows.reduce((sum, row) => sum + (validAmount(row.amount) ?? 0), 0),
      grossPerTrip: rows.length
        ? rows.reduce((sum, row) => sum + (validAmount(row.amount) ?? 0), 0) / rows.length
        : null,
      ...performanceMetrics(rows, 2)
    };
  });
  const rankedTimeBands = timeBands.filter((band) => band.ranked).slice().sort((a, b) =>
    b.grossPerPassengerHour - a.grossPerPassengerHour
  );

  const weekdayRows = Array.from({ length: 7 }, (_, day) => ({
    day,
    label: WEEKDAY_LABELS[day],
    rows: []
  }));
  for (const trip of selectedTrips) {
    const date = trip?.date;
    if (!inRange(date, null, null)) continue;
    const day = new Date(date + "T12:00:00.000Z").getUTCDay();
    weekdayRows[day].rows.push(trip);
  }
  const weekdays = weekdayRows.map((weekday) => {
    const metrics = performanceMetrics(weekday.rows, 3);
    const gross = weekday.rows.reduce((sum, row) => sum + (validAmount(row.amount) ?? 0), 0);
    return {
      day: weekday.day,
      label: weekday.label,
      gross,
      grossPerActiveDate: metrics.dateCount ? gross / metrics.dateCount : null,
      ...metrics
    };
  });
  const rankedWeekdays = weekdays.filter((weekday) => weekday.ranked).slice().sort((a, b) =>
    b.grossPerPassengerHour - a.grossPerPassengerHour
  );
  const weekdayPrimeBands = weekdayRows.map((weekday) => ({
    day: weekday.day,
    label: weekday.label,
    bands: PRIME_TIME_BANDS.map((band) => {
      const rows = weekday.rows.filter((row) => {
        const hour = tripStartHour(row);
        return hour != null && hour >= band.startHour && hour < band.endHour;
      });
      const gross = rows.reduce((sum, row) => sum + (validAmount(row.amount) ?? 0), 0);
      return {
        ...band,
        gross,
        grossPerTrip: rows.length ? gross / rows.length : null,
        ...performanceMetrics(rows, 2)
      };
    })
  }));

  const actualKmRows = selectedTrips.filter((row) =>
    row.km_source === "actual" && Number.isFinite(Number(row.km)) && Number(row.km) > 0
  );
  const distanceBands = DISTANCE_BANDS.map((band) => {
    const rows = actualKmRows.filter((row) => {
      const km = Number(row.km);
      return km > band.minExclusive && (band.maxInclusive == null || km <= band.maxInclusive);
    });
    const gross = rows.reduce((sum, row) => sum + (validAmount(row.amount) ?? 0), 0);
    const actualKm = rows.reduce((sum, row) => sum + Number(row.km), 0);
    return {
      ...band,
      gross,
      actualKm,
      grossPerKm: actualKm > 0 ? gross / actualKm : null,
      grossPerTrip: rows.length ? gross / rows.length : null,
      ...performanceMetrics(rows, 2)
    };
  });
  const rankedDistanceBands = distanceBands.filter((band) => band.ranked).slice().sort((a, b) =>
    b.grossPerPassengerHour - a.grossPerPassengerHour
  );
  const distanceCoverage = {
    actualKmTrips: actualKmRows.length,
    unknownOrEstimatedTrips: Math.max(0, selectedTrips.length - actualKmRows.length),
    actualKmPercent: selectedTrips.length ? actualKmRows.length / selectedTrips.length * 100 : 0
  };
  const distanceRecommendation = rankedDistanceBands.length >= 2
    ? {
        status: "ranked",
        preferred: rankedDistanceBands[0],
        alternative: rankedDistanceBands[1],
        excluded: distanceBands.filter((band) => !band.ranked),
        upliftPercent: rankedDistanceBands[1].grossPerPassengerHour > 0
          ? (rankedDistanceBands[0].grossPerPassengerHour / rankedDistanceBands[1].grossPerPassengerHour - 1) * 100
          : null,
        metric: "grossPerPassengerHour",
        disclaimer: "Bruto por hora con pasajero; no es ganancia neta ni hora conectada."
      }
    : {
        status: "insufficient",
        preferred: null,
        alternative: null,
        excluded: distanceBands.filter((band) => !band.ranked),
        eligibleCount: rankedDistanceBands.length,
        metric: "grossPerPassengerHour",
        disclaimer: "Se necesitan al menos dos categorías elegibles para recomendar una."
      };

  const helioWorkRecommendations = buildHelioWorkRecommendations(selectedTrips, from, to);

  return {
    helioWorkRecommendations,
    tripCount: selectedTrips.length,
    gross: tripGross,
    rewardGross,
    fuelSpend,
    withdrawalFeeSpend,
    withdrawalFeeCount,
    withdrawalRecordCount: selectedWithdrawalFees.length,
    withdrawalUnreconciledCount: withdrawalEvidence ? 0 : selectedWithdrawalFees.length,
    withdrawalEvidence,
    cashNet,
    cashNetAssumesZeroWithdrawalFees: !withdrawalEvidence,
    undatedFuelCount: undatedFuel.length,
    undatedFuelSpend,
    actualKm,
    actualKmGross,
    actualKmTrips: actualKmTrips.length,
    durationTrips: durationTrips.length,
    durationCoveredGross,
    reportedSeconds,
    passengerHours,
    workDays,
    workSessionCount,
    connectedMinutes,
    connectedHours,
    grossPerPassengerHour: passengerHours > 0 ? durationCoveredGross / passengerHours : null,
    timeBands,
    rankedTimeBands,
    timeBandMinCoveragePercent: MIN_OPERATIONAL_COVERAGE_PERCENT,
    timeBandMinTrips: MIN_OPERATIONAL_TRIPS,
    timeBandMinDates: 2,
    unassignedStartTimeTrips: unassignedStartTimeRows.length,
    unassignedStartTimeGross: unassignedStartTimeRows.reduce((sum, row) => sum + (validAmount(row.amount) ?? 0), 0),
    weekdays,
    rankedWeekdays,
    weekdayMinDates: 3,
    weekdayPrimeBands,
    primeTimeBands: PRIME_TIME_BANDS,
    distanceBands,
    rankedDistanceBands,
    distanceRecommendation,
    distanceCoverage,
    grossPerKm: actualKm > 0 ? actualKmGross / actualKm : null,
    cashMarginPerKm: null,
    categoryCoverage: {
      classifiedTrips: selectedTrips.length - unclassifiedTrips,
      unclassifiedTrips,
      coveragePercent: selectedTrips.length
        ? (selectedTrips.length - unclassifiedTrips) / selectedTrips.length * 100
        : 0,
      byType: [...categoryTotals.values()].sort((a, b) => a.serviceType.localeCompare(b.serviceType, "es"))
    },
    dailyAverage: activeDays > 0
      ? days.reduce((sum, day) => sum + day.gross, 0) / activeDays
      : null,
    dailyGoal: goal,
    activeDays,
    daysAtGoal,
    days,
    hours,
    primeGross,
    primeSharePercent: tripGross > 0 ? primeGross / tripGross * 100 : 0,
    bestHour: bestHour?.trips ? bestHour.hour : null,
    bestHourGross: bestHour?.trips ? bestHour.gross : 0,
    components: [...componentTotals.values()]
      .filter((item) => item.amount > 0)
      .sort((a, b) => b.amount - a.amount),
    breakdown: {
      verifiedTrips,
      partialTrips,
      missingTrips,
      coveragePercent: selectedTrips.length ? verifiedTrips / selectedTrips.length * 100 : 0,
      verifiedGross,
      partialGross,
      missingGross,
      unallocatedGross,
      verifiedBreakdownTotal
    }
  };
}

function validHistoricalDate(value) {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value + "T00:00:00Z"));
}


export function buildDailyEarnings({ trips = [], rewards = [], reportedDailyEarnings = [] } = {}) {
  const byDate = new Map();
  const addDay = (date) => {
    if (!byDate.has(date)) byDate.set(date, { date, gross: 0, tripCount: 0, source: "ledger" });
    return byDate.get(date);
  };

  for (const row of (Array.isArray(trips) ? trips : [])) {
    if (!row || !validHistoricalDate(row.date)) continue;
    const amount = validAmount(row.amount);
    if (amount == null) continue;
    const day = addDay(row.date);
    day.gross += amount;
    day.tripCount += 1;
  }

  for (const row of (Array.isArray(rewards) ? rewards : [])) {
    if (!row || !validHistoricalDate(row.date) || /reembolso/i.test(String(row.label ?? ""))) continue;
    const amount = validAmount(row.amount);
    if (amount == null) continue;
    addDay(row.date).gross += amount;
  }

  // A weekly screenshot is authoritative for dates it covers.
  // Replace ledger sums instead of adding them, avoiding duplicate earnings.
  for (const report of (Array.isArray(reportedDailyEarnings) ? reportedDailyEarnings : [])) {
    if (!report || !validHistoricalDate(report.date)) continue;
    const gross = validAmount(report.gross);
    if (gross == null) continue;
    const day = addDay(report.date);
    day.gross = gross;
    day.source = "didi_weekly_summary";
  }

  return [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
}

function validConnectedMinutes(session) {
  const minutes = Number(session?.connected_minutes);
  if (Number.isFinite(minutes) && minutes > 0 && minutes <= 16 * 60) return minutes;
  const start = /^(?:([01]\\d|2[0-3])):([0-5]\\d)$/.exec(String(session?.connected_start ?? ""));
  const end = /^(?:([01]\\d|2[0-3])):([0-5]\\d)$/.exec(String(session?.connected_end ?? ""));
  if (!start || !end) return null;
  const startMinutes = Number(start[1]) * 60 + Number(start[2]);
  let endMinutes = Number(end[1]) * 60 + Number(end[2]);
  if (endMinutes <= startMinutes) endMinutes += 24 * 60;
  const duration = endMinutes - startMinutes;
  return duration > 0 && duration <= 16 * 60 ? duration : null;
}

export function buildHistoricalRecords({ trips = [], rewards = [], sessions = [], reportedDailyEarnings = [] } = {}) {
  const tripRows = (Array.isArray(trips) ? trips : []).filter((row) =>
    row && validHistoricalDate(row.date) && validAmount(row.amount) != null
  );
  const rewardRows = (Array.isArray(rewards) ? rewards : []).filter((row) =>
    row && validHistoricalDate(row.date) && validAmount(row.amount) != null &&
    !/reembolso/i.test(String(row.label ?? ""))
  );
  const earningsByDay = new Map();
  const addDay = (date) => {
    if (!earningsByDay.has(date)) earningsByDay.set(date, { date, gross: 0, tripCount: 0 });
    return earningsByDay.get(date);
  };
  for (const row of tripRows) {
    const day = addDay(row.date);
    day.gross += validAmount(row.amount);
    day.tripCount += 1;
  }
  for (const row of rewardRows) addDay(row.date).gross += validAmount(row.amount);
  // An observed DiDi weekly daily total is authoritative for that calendar date.
  // It replaces (never adds to) ledger sums to avoid counting the same earnings twice.
  for (const report of (Array.isArray(reportedDailyEarnings) ? reportedDailyEarnings : [])) {
    if (!report || !validHistoricalDate(report.date)) continue;
    const gross = validAmount(report.gross);
    if (gross == null) continue;
    const day = addDay(report.date);
    day.gross = gross;
    day.source = "didi_weekly_summary";
  }
  const bestEarningDay = [...earningsByDay.values()].sort((a, b) =>
    b.gross - a.gross || a.date.localeCompare(b.date)
  )[0] ?? null;

  const byHour = new Map();
  for (const row of tripRows) {
    const hour = tripStartHour(row);
    if (hour == null) continue;
    const entry = byHour.get(hour) ?? { hour, gross: 0, tripCount: 0 };
    entry.gross += validAmount(row.amount);
    entry.tripCount += 1;
    byHour.set(hour, entry);
  }
  const bestHour = [...byHour.values()].sort((a, b) =>
    b.gross - a.gross || a.hour - b.hour
  )[0] ?? null;

  const bestPaidTrip = tripRows.slice().sort((a, b) =>
    validAmount(b.amount) - validAmount(a.amount) ||
    a.date.localeCompare(b.date) || String(a.start ?? "").localeCompare(String(b.start ?? ""))
  )[0] ?? null;

  const actualKmTrips = tripRows.filter((row) => {
    const km = Number(row.km);
    const source = row.km_source ?? (km > 0 ? "actual" : "unknown");
    return Number.isFinite(km) && km > 0 && source === "actual";
  });
  const longestTripRow = actualKmTrips.slice().sort((a, b) =>
    Number(b.km) - Number(a.km) ||
    a.date.localeCompare(b.date) || String(a.start ?? "").localeCompare(String(b.start ?? ""))
  )[0] ?? null;
  const longestTrip = longestTripRow ? {
    id: longestTripRow.id ?? null,
    date: longestTripRow.date,
    start: longestTripRow.start ?? null,
    km: Number(longestTripRow.km),
    amount: validAmount(longestTripRow.amount)
  } : null;

  const kmByDay = new Map();
  for (const row of actualKmTrips) {
    const entry = kmByDay.get(row.date) ?? { date: row.date, km: 0, tripCount: 0 };
    entry.km += Number(row.km);
    entry.tripCount += 1;
    kmByDay.set(row.date, entry);
  }
  const mostPassengerKmDay = [...kmByDay.values()].sort((a, b) =>
    b.km - a.km || a.date.localeCompare(b.date)
  )[0] ?? null;
  if (mostPassengerKmDay) mostPassengerKmDay.km = Math.round((mostPassengerKmDay.km + Number.EPSILON) * 100) / 100;

  const connectedByDay = new Map();
  for (const row of (Array.isArray(sessions) ? sessions : [])) {
    if (!row || !validHistoricalDate(row.date)) continue;
    const minutes = validConnectedMinutes(row);
    if (minutes == null) continue;
    connectedByDay.set(row.date, (connectedByDay.get(row.date) ?? 0) + minutes);
  }
  const connectedDay = [...connectedByDay].sort((a, b) =>
    b[1] - a[1] || a[0].localeCompare(b[0])
  )[0] ?? null;
  const mostConnectedHours = connectedDay
    ? { status: "recorded", date: connectedDay[0], minutes: connectedDay[1] }
    : { status: "unavailable", date: null, minutes: null };

  return {
    bestEarningDay: bestEarningDay ? {
      date: bestEarningDay.date,
      gross: Math.round((bestEarningDay.gross + Number.EPSILON) * 100) / 100,
      tripCount: bestEarningDay.tripCount,
      ...(bestEarningDay.source ? { source: bestEarningDay.source } : {})
    } : null,
    bestHour: bestHour ? { ...bestHour } : null,
    bestPaidTrip: bestPaidTrip ? {
      id: bestPaidTrip.id ?? null, date: bestPaidTrip.date, start: bestPaidTrip.start ?? null,
      amount: validAmount(bestPaidTrip.amount), km: bestPaidTrip.km ?? null,
      km_source: bestPaidTrip.km_source ?? null
    } : null,
    longestTrip,
    mostConnectedHours,
    mostPassengerKmDay
  };
}

export const DATA_FINA_COMPONENTS = COMPONENTS.map(({ code, label }) => ({ code, label }));
