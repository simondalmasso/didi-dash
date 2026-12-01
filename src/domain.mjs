const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const PLATFORM_RE = /^[a-z][a-z0-9_-]{1,19}$/;
const SOURCE_RE = /^[a-z][a-z0-9_-]{1,31}$/;
const encoder = new TextEncoder();

function assertObject(value, label) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(`${label} must be an object`);
  }
}

function validDate(value) {
  if (typeof value !== "string" || !DATE_RE.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function requireDate(value) {
  if (!validDate(value)) throw new Error("date must be a real YYYY-MM-DD date");
  return value;
}

function requireTime(value, field) {
  if (typeof value !== "string" || !TIME_RE.test(value)) {
    throw new Error(`${field} must use HH:mm (24-hour)`);
  }
  return value;
}

function finiteNumber(value, field, { min = 0, max = Number.MAX_SAFE_INTEGER, integer = false } = {}) {
  const number = Number(value);
  if (!Number.isFinite(number) || number < min || number > max || (integer && !Number.isInteger(number))) {
    throw new Error(`${field} is outside the accepted range`);
  }
  return number;
}

function safeLabel(value, field, maxLength = 40) {
  if (value == null || value === "") return null;
  if (typeof value !== "string") throw new Error(`${field} must be text`);
  const clean = value.trim();
  // Keep only coarse zone labels, not street addresses or numeric house details.
  if (clean.length > maxLength || !/^[\p{L}\p{M} .'-]+$/u.test(clean)) {
    throw new Error(`${field} must be a coarse zone label, not an address`);
  }
  return clean;
}

function safeId(value) {
  if (value == null || value === "") return null;
  if (typeof value !== "string" || value.length > 128 || !/^[A-Za-z0-9:_-]+$/.test(value)) {
    throw new Error("id must contain only letters, numbers, :, _ or - (max 128)");
  }
  return value;
}

function platformName(value) {
  const platform = String(value ?? "").trim().toLowerCase();
  if (!PLATFORM_RE.test(platform)) throw new Error("platform must be a short identifier such as didi or uber");
  return platform;
}

export async function stableId(parts) {
  const bytes = encoder.encode(parts.join("|"));
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

const BREAKDOWN_COMPONENTS = {
  distancia: "Tarifa por distancia",
  tiempo: "Tarifa por tiempo",
  espera: "Tarifa por espera",
  base_dinamica: "Tarifa base dinámica",
  diferencial: "Precio diferencial",
  reembolso_tarifario: "Reembolso tarifario"
};

function normaliseBreakdown(value, tripAmount) {
  if (value == null) return {};
  assertObject(value, "breakdown");
  const source = String(value.source ?? "").trim().toLowerCase();
  if (source === "unknown") return {};
  if (source !== "actual") {
    throw new Error("breakdown.source must be actual or unknown");
  }
  if (!Array.isArray(value.components) || value.components.length < 1 || value.components.length > 12) {
    throw new Error("breakdown.components must contain between 1 and 12 rows");
  }
  const components = value.components.map((item) => {
    assertObject(item, "breakdown component");
    const rawCode = typeof item.code === "string" ? item.code.trim().toLowerCase() : "";
    const known = Object.hasOwn(BREAKDOWN_COMPONENTS, rawCode);
    const code = known ? rawCode : "otro";
    const fallbackLabel = known ? BREAKDOWN_COMPONENTS[code] : null;
    const label = safeLabel(item.label ?? fallbackLabel, "breakdown component label", 48);
    if (!label) throw new Error("breakdown component label is required");
    const amount = finiteNumber(item.amount, "breakdown component amount", {
      min: 0, max: 100000000, integer: true
    });
    return { code, label, amount };
  });
  const componentTotal = components.reduce((sum, item) => sum + item.amount, 0);
  if (Math.abs(componentTotal - tripAmount) > 2) {
    return { breakdown_status: "review" };
  }
  return { breakdown: { source: "actual", components } };
}

export async function normaliseTrip(input) {
  assertObject(input, "trip");
  const date = requireDate(input.date);
  const start = requireTime(input.start, "start");
  const amount = finiteNumber(input.amount, "amount", { min: 1, max: 100000000, integer: true });
  const platform = platformName(input.platform);
  const source = String(input.source ?? "sentinelx_ocr").trim().toLowerCase();
  if (!SOURCE_RE.test(source)) throw new Error("source must be a short identifier");
  const historyList = source === "didi_history";
  const observedKm = historyList || input.km == null || input.km === ""
    ? null
    : finiteNumber(input.km, "km", { min: 0, max: 1000 });
  const km = observedKm != null && observedKm > 0 ? observedKm : null;
  const km_source = km != null ? String(input.km_source ?? "actual").trim().toLowerCase() : "unknown";
  if (!["actual", "estimated", "unknown"].includes(km_source)) throw new Error("km_source must be actual, estimated or unknown");
  const min = historyList ? 0 : finiteNumber(input.min, "min", { min: 0, max: 1440 });
  const duration_seconds = historyList || input.duration_seconds == null || input.duration_seconds === ""
    ? undefined
    : finiteNumber(input.duration_seconds, "duration_seconds", { min: 1, max: 86400, integer: true });
  const providedId = safeId(input.id);
  const id = providedId ?? await stableId([
    date, start, String(amount), km == null ? "" : km.toFixed(3), min.toFixed(2), platform
  ]);

  const service_type = historyList ? null : safeLabel(input.service_type, "service_type", 32);
  const modality = safeLabel(historyList ? (input.modality ?? input.service_type) : input.modality, "modality", 32);
  const normalizedBreakdown = historyList ? {} : normaliseBreakdown(input.breakdown, amount);
  const fareKeys = [
    "distance_ars", "time_ars", "wait_ars", "dynamic_base_ars",
    "differential_price_ars", "fare_reimbursement_ars"
  ];
  let fare_breakdown;
  if (!historyList && input.fare_breakdown != null) {
    assertObject(input.fare_breakdown, "fare_breakdown");
    fare_breakdown = Object.fromEntries(fareKeys.map((key) => [
      key,
      input.fare_breakdown[key] == null || input.fare_breakdown[key] === ""
        ? null
        : finiteNumber(input.fare_breakdown[key], "fare_breakdown." + key, {
          min: 0, max: 100000000, integer: true
        })
    ]));
  }
  const optionalFareAmount = (key) => historyList || input[key] == null || input[key] === ""
    ? undefined
    : finiteNumber(input[key], key, { min: 0, max: 100000000, integer: true });
  const fare_total_ars = optionalFareAmount("fare_total_ars");
  const adjusted_from_ars = optionalFareAmount("adjusted_from_ars");
  for (const key of (historyList ? [] : ["earnings_adjusted", "detail_verified"])) {
    if (input[key] != null && typeof input[key] !== "boolean") {
      throw new Error(key + " must be a boolean");
    }
  }

  // Whitelist trip analytics fields; passenger and location data are never persisted.
  return {
    id, date, start, amount, km, km_source, min, platform, source,
    ...(duration_seconds !== undefined ? { duration_seconds } : {}),
    ...(service_type ? { service_type } : {}),
    ...(modality ? { modality } : {}),
    ...(normalizedBreakdown.breakdown ? { breakdown: normalizedBreakdown.breakdown } : {}),
    ...(normalizedBreakdown.breakdown_status ? { breakdown_status: normalizedBreakdown.breakdown_status } : {}),
    ...(fare_breakdown ? { fare_breakdown } : {}),
    ...(fare_total_ars !== undefined ? { fare_total_ars } : {}),
    ...(adjusted_from_ars !== undefined ? { adjusted_from_ars } : {}),
    ...(!historyList && input.earnings_adjusted != null ? { earnings_adjusted: input.earnings_adjusted } : {}),
    ...(normalizedBreakdown.breakdown_status === "review"
      ? { detail_verified: false }
      : !historyList && input.detail_verified != null ? { detail_verified: input.detail_verified } : {})
  };
}

export async function normaliseReward(input) {
  assertObject(input, "reward");
  const date = requireDate(input.date);
  const start = requireTime(input.start, "start");
  const amount = finiteNumber(input.amount, "amount", { min: 1, max: 100000000, integer: true });
  const label = safeLabel(input.label ?? "Recompensa", "label", 40) ?? "Recompensa";
  const source = String(input.source ?? "sentinelx_ocr").trim().toLowerCase();
  if (!SOURCE_RE.test(source)) throw new Error("source must be a short identifier");
  const providedId = safeId(input.id);
  const id = providedId ?? await stableId([date, start, String(amount), label, source]);
  // Rewards are intentionally separate from rides; passenger and location fields are discarded.
  return { id, date, start, amount, label, source };
}

export async function normaliseFuelLog(input) {
  assertObject(input, "fuel log");
  const providedId = safeId(input.id);
  const date = input.date == null || input.date === "" ? null : requireDate(input.date);
  if (date == null && !providedId) throw new Error("undated fuel log requires an explicit stable id");
  const time = input.time == null || input.time === "" ? null : requireTime(input.time, "time");
  const odometer_km = input.odometer_km == null || input.odometer_km === ""
    ? null
    : finiteNumber(input.odometer_km, "odometer_km", { min: 0, max: 10000000 });
  const liters = input.liters == null || input.liters === ""
    ? null
    : finiteNumber(input.liters, "liters", { min: 0.01, max: 200 });
  const total_ars = finiteNumber(input.total_ars, "total_ars", { min: 1, max: 100000000 });
  const station = safeLabel(input.station, "station", 60);
  const full_tank = input.full_tank === true || input.full_tank === 1 ? 1 : 0;
  const identityParts = [
    date ?? "",
    odometer_km == null ? "" : String(odometer_km),
    liters == null ? "" : liters.toFixed(3),
    String(total_ars), station ?? "", String(full_tank)
  ];
  if (time) identityParts.push(time);
  const id = providedId ?? await stableId(identityParts);
  return {
    id, date, ...(time ? { time } : {}), odometer_km, liters, total_ars,
    price_per_liter: liters == null ? null : total_ars / liters,
    station, full_tank
  };
}

export async function normaliseWithdrawal(input) {
  assertObject(input, "withdrawal");
  const date = requireDate(input.date);
  const amount_ars = finiteNumber(input.amount_ars, "amount_ars", { min: 1, max: 100000000 });
  const fee_ars = input.fee_ars == null || input.fee_ars === ""
    ? null
    : finiteNumber(input.fee_ars, "fee_ars", { min: 0, max: 100000000 });
  if (input.reconciled != null && typeof input.reconciled !== "boolean") throw new Error("reconciled must be a boolean");
  const reconciled = input.reconciled === true;
  if (reconciled && fee_ars == null) throw new Error("reconciled withdrawal requires an observed fee_ars (zero is explicit)");
  const source = String(input.source ?? "didi_wallet").trim().toLowerCase();
  if (!SOURCE_RE.test(source)) throw new Error("source must be a short identifier");
  const providedId = safeId(input.id);
  const id = providedId ?? await stableId([date, String(amount_ars), fee_ars == null ? "unknown" : String(fee_ars), source]);
  // Withdrawal principal is a transfer of cash, not an expense. A fee affects cash only when the evidence is reconciled.
  return { id, date, amount_ars, fee_ars, reconciled, source };
}

export async function normaliseWorkSession(input) {
  assertObject(input, "work session");
  const date = requireDate(input.date);
  const platform = platformName(input.platform);
  const connected_start = requireTime(input.connected_start, "connected_start");
  const connected_end = requireTime(input.connected_end, "connected_end");

  const toMinutes = (time) => {
    const [hour, minute] = time.split(":").map(Number);
    return hour * 60 + minute;
  };
  const start = toMinutes(connected_start);
  let end = toMinutes(connected_end);
  if (end <= start) end += 24 * 60;
  const connected_minutes = end - start;
  if (connected_minutes > 16 * 60) throw new Error("connected session cannot exceed 16 hours");

  const hasStartOdo = input.odometer_start != null && input.odometer_start !== "";
  const hasEndOdo = input.odometer_end != null && input.odometer_end !== "";
  if (hasStartOdo !== hasEndOdo) throw new Error("odometer_start and odometer_end must be supplied together");

  const odometer_start = hasStartOdo
    ? finiteNumber(input.odometer_start, "odometer_start", { min: 0, max: 10000000 })
    : null;
  const odometer_end = hasEndOdo
    ? finiteNumber(input.odometer_end, "odometer_end", { min: 0, max: 10000000 })
    : null;
  if (odometer_start != null && odometer_end < odometer_start) {
    throw new Error("odometer_end cannot be lower than odometer_start");
  }
  const odometer_km = odometer_start == null ? null : odometer_end - odometer_start;

  const providedId = safeId(input.id);
  // Shift identity must stay stable when odometer details are added later.
  const id = providedId ?? await stableId([
    date, platform, connected_start, connected_end
  ]);

  return {
    id, date, platform, connected_start, connected_end, connected_minutes,
    odometer_start, odometer_end, odometer_km
  };
}
