"use strict";

const APP_VERSION = "1.0.0";

// ---- Datos (data/calendars.js) ----
const MONTHS = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
const WEEKDAYS = ["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"];
const WEEKDAY_NAMES = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const FIRST_YEAR = 2026;
const PREVIEW_MONTHS = 2;
const DEFAULT_REGION = "Comunidad de Madrid";
const BASE_BALANCE = 24;
const MAX_CARRYOVER_UNITS = 2;
const MAX_MUNICIPAL_HOLIDAYS = 2;
const MAX_CUSTOM_HOLIDAYS = 6;
const HOLIDAY_PERIOD_WEIGHT = 0.9;
// Un año con la jornada revisada puede tener una lista vacía de excepciones.
const EXTRA_REDUCED_DATES_BY_YEAR = {
  2026: ["12-09", "12-10"],
  2027: ["01-07", "12-07", "12-09"],
};
const fullDate = new Intl.DateTimeFormat("es-ES", { dateStyle: "full" });

const HOLIDAY_TYPES = {
  national: { className: "national-holiday", label: "Festivo nacional" },
  regional: { className: "regional-holiday", label: "Festivo autonómico" },
  local: { className: "local", label: "Festivo local" },
};

const CHANGE_PREFIX = "vacation-calculator:record:";
const PROFILE_PREFIX_V1 = "VC1:";
const PROFILE_PREFIX_V2 = "VC2:";
const PROFILE_PREFIX = "VC3:";
const MAX_PROFILE_BYTES = 5 * 1024 * 1024;
const DEFAULT_LAST_MODIFIED = "1970-01-01T00:00:00.000Z";
const profileDateFormat = new Intl.DateTimeFormat("es-ES", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: "UTC",
});

// ---- Estado ----
function createState() {
  return {
    planningYear: String(FIRST_YEAR),
    region: DEFAULT_REGION,
    lastModified: DEFAULT_LAST_MODIFIED,
    customHolidays: [],
    municipalHolidays: [],
    customOverrides: {}, // calendario personalizado activo por año
    carryoverUnits: {},
    balanceStarts: {},
    dayWeights: {},
    selections: {}, // fechas ISO por año
  };
}

const state = createState();

// ---- Utilidades ----
function parseISO(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function weekdayName(iso) {
  return WEEKDAY_NAMES[mondayIndex(parseISO(iso).getDay())];
}

function mondayIndex(weekday) {
  return (weekday + 6) % 7;
}

function toISO(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function monthGrid(year, month) {
  const offset = mondayIndex(new Date(year, month, 1).getDay());
  const lastDay = new Date(year, month + 1, 0).getDate();
  const previousLastDay = new Date(year, month, 0).getDate();
  const trailingDays = (7 - (offset + lastDay) % 7) % 7;
  return { firstOutsideDay: previousLastDay - offset + 1, previousLastDay, lastDay, trailingDays };
}

function formatDayMonth(iso) {
  const [, month, day] = iso.split("-");
  return `${Number(day)} de ${MONTHS[Number(month) - 1].toLowerCase()}`;
}

function formatDate(iso) {
  const [year, month, day] = iso.split("-");
  return `${day}/${month}/${year}`;
}

function fmtNum(n) {
  return n.toLocaleString("es-ES", { maximumFractionDigits: 3 });
}

function uiIcon(name) {
  return `<svg class="ui-icon" aria-hidden="true"><use href="#icon-${name}"></use></svg>`;
}

function lastAvailableYear() {
  const today = new Date();
  const currentYear = today.getFullYear();
  const planningYear = today.getMonth() >= 9 ? currentYear + 1 : currentYear;
  return Math.max(FIRST_YEAR, planningYear);
}

function isAvailableYear(year) {
  return Number.isInteger(year) && year >= FIRST_YEAR && year <= lastAvailableYear();
}

function isWeekend(weekday) {
  return weekday === 0 || weekday === 6;
}

function balanceStart(year) {
  return state.balanceStarts[year] || `${year}-03-01`;
}

function limitCarryover(value) {
  return Math.max(-MAX_CARRYOVER_UNITS, Math.min(MAX_CARRYOVER_UNITS, value));
}

function usesCustomHolidays(year) {
  return state.customOverrides[year] === true;
}

// Las fechas extra usan los festivos de su propio año.
function holidayForDate(iso, useCustom) {
  const year = iso.slice(0, 4);
  const official = CALENDARS[year]?.regions[state.region];
  const holiday = official?.[iso];
  if (holiday?.type === "national") return holiday;
  const fixed = !official && FIXED_NATIONAL_HOLIDAYS[iso.slice(5)];
  if (fixed) return { name: fixed, type: "national" };
  if (useCustom ?? usesCustomHolidays(year)) {
    const custom = savedHolidayAt(state.customHolidays, iso);
    return custom && { name: custom.holidayName, type: custom.fixed ? "regional" : "local" };
  }
  if (holiday) return holiday;
  const municipal = savedHolidayAt(state.municipalHolidays, iso, state.region);
  return municipal && { name: municipal.holidayName, type: "local" };
}

function savedHolidayAt(holidays, iso, region) {
  return holidays.find((holiday) => holiday.iso === iso && holiday.region === region);
}

function escapeHtml(text) {
  const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
  return text.replace(/[&<>"]/g, (character) => entities[character]);
}

function isBookable(iso) {
  return !isWeekend(parseISO(iso).getDay()) && !holidayForDate(iso);
}

function dateWeight(iso) {
  const weekday = parseISO(iso).getDay();
  return isWeekend(weekday) || holidayForDate(iso) ? 0 : workingDayWeight(iso, weekday);
}

function easterSundayUTC(year) {
  // Cómputo gregoriano de Meeus/Jones/Butcher.
  const goldenNumber = year % 19;
  const century = Math.floor(year / 100);
  const yearInCentury = year % 100;
  const leapCenturies = Math.floor(century / 4);
  const lunarCorrection = Math.floor((century - Math.floor((century + 8) / 25) + 1) / 3);
  const epact = (19 * goldenNumber + century - leapCenturies - lunarCorrection + 15) % 30;
  const weekdayOffset = (32 + 2 * (century % 4) + 2 * Math.floor(yearInCentury / 4) - epact - yearInCentury % 4) % 7;
  const correction = Math.floor((goldenNumber + 11 * epact + 22 * weekdayOffset) / 451);
  const dateOffset = epact + weekdayOffset - 7 * correction + 114;
  return Date.UTC(year, Math.floor(dateOffset / 31) - 1, dateOffset % 31 + 1);
}

function isReducedHolidayPeriod(iso) {
  const monthDay = iso.slice(5);
  if ((monthDay >= "01-02" && monthDay <= "01-05") ||
      (monthDay >= "12-22" && monthDay <= "12-30")) return true;
  if (monthDay < "03-01" || monthDay > "04-30") return false;
  const year = Number(iso.slice(0, 4));
  const daysUntilEaster = (easterSundayUTC(year) - Date.parse(iso)) / 86_400_000;
  return daysUntilEaster === -1 || (daysUntilEaster >= 4 && daysUntilEaster <= 6);
}

function workingDayWeight(iso, weekday) {
  const monthDay = iso.slice(5);
  const fixedWeight = state.dayWeights[iso] ?? SPECIAL_WEIGHTS[monthDay];
  if (fixedWeight !== undefined) return fixedWeight;
  const month = iso.slice(5, 7);
  if (weekday === 5 || month === "07" || month === "08") return FRIDAY_WEIGHT;
  const hasAnnualException = EXTRA_REDUCED_DATES_BY_YEAR[iso.slice(0, 4)]?.includes(monthDay);
  return hasAnnualException || isReducedHolidayPeriod(iso) ? HOLIDAY_PERIOD_WEIGHT : 1;
}

// ---- Persistencia ----
let storageAvailable = true;

function showStorageWarning() {
  storageAvailable = false;
  document.getElementById("storage-warning").textContent =
    "No se puede guardar en este navegador. Los cambios se mantienen en esta pestaña hasta que la cierres o recargues.";
}

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isStoredYear(value) {
  return typeof value === "string" && /^\d{4}$/.test(value) && Number(value) >= FIRST_YEAR;
}

function isStoredDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value) || !isStoredYear(value.slice(0, 4))) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function isValidDayWeight(weight) {
  return Number.isFinite(weight) && weight >= 0 && weight <= 1 && Number(weight.toFixed(3)) === weight;
}

function filterUnique(values, isValid) {
  return Array.isArray(values) ? [...new Set(values.filter(isValid))] : [];
}

function recoverHolidays(values, isCustom) {
  if (!Array.isArray(values)) return [];
  const validRecords = new Map();
  for (const holidayEntry of values) {
    if (!isRecord(holidayEntry)) continue;
    const { iso, region, holidayName, fixed } = holidayEntry;
    const validRegion = isCustom ? region === undefined : REGIONS.includes(region);
    if (!isStoredDate(iso) || !validRegion || typeof holidayName !== "string" || !holidayName.trim()) continue;
    const recordKey = JSON.stringify([iso, region]);
    if (validRecords.has(recordKey)) continue;
    const recovered = { iso, holidayName };
    if (!isCustom) recovered.region = region;
    if (isCustom && fixed === true) recovered.fixed = true;
    validRecords.set(recordKey, recovered);
  }
  return [...validRecords.values()];
}

function applyChange(stateData, change) {
  const { kind, planningYear, region, iso, recordValue } = change;
  switch (kind) {
    case "planningYear":
      if (!isStoredYear(planningYear)) return false;
      stateData.planningYear = planningYear;
      break;
    case "region":
      if (!REGIONS.includes(region)) return false;
      stateData.region = region;
      break;
    case "lastModified": {
      if (typeof recordValue !== "string" || recordValue.length !== 24 || recordValue < DEFAULT_LAST_MODIFIED) return false;
      const date = new Date(recordValue);
      if (!Number.isFinite(date.getTime()) || date.toISOString() !== recordValue) return false;
      stateData.lastModified = recordValue;
      break;
    }
    case "balanceStarts":
      if (!isStoredYear(planningYear) || !isStoredDate(iso) || !iso.startsWith(`${planningYear}-`) || iso > `${planningYear}-03-01`) return false;
      stateData.balanceStarts[planningYear] = iso;
      break;
    case "carryoverUnits":
      if (!isStoredYear(planningYear) || !Number.isFinite(recordValue)) return false;
      stateData.carryoverUnits[planningYear] = limitCarryover(recordValue);
      break;
    case "customOverrides":
      if (!isStoredYear(planningYear) || typeof recordValue !== "boolean") return false;
      if (recordValue) stateData.customOverrides[planningYear] = true;
      else delete stateData.customOverrides[planningYear];
      break;
    case "dayWeight":
      if (!isStoredDate(iso) || (recordValue !== false && !isValidDayWeight(recordValue))) return false;
      if (recordValue === false) delete stateData.dayWeights[iso];
      else stateData.dayWeights[iso] = recordValue;
      break;
    case "days": {
      const validDates = filterUnique(change.dateList, isStoredDate);
      if (!validDates.length || typeof recordValue !== "boolean") return false;
      for (const selectedDate of validDates) {
        const dateYear = selectedDate.slice(0, 4);
        const dateList = new Set(stateData.selections[dateYear] || []);
        if (recordValue) dateList.add(selectedDate);
        else dateList.delete(selectedDate);
        if (dateList.size > 0) stateData.selections[dateYear] = [...dateList].sort();
        else delete stateData.selections[dateYear];
      }
      break;
    }
    case "holiday": {
      const { holidayList, holidayName } = change;
      const personal = holidayList === "customHolidays";
      if (!(personal ? region === undefined : holidayList === "municipalHolidays" && REGIONS.includes(region)) ||
          !isStoredDate(iso) || typeof recordValue !== "boolean") return false;
      const holidayEntries = stateData[holidayList];
      if (recordValue) {
        const holidayLimit = personal ? MAX_CUSTOM_HOLIDAYS : MAX_MUNICIPAL_HOLIDAYS;
        const holidaysInScope = holidayEntries.filter((holidayEntry) =>
          holidayEntry.region === region && holidayEntry.iso.startsWith(iso.slice(0, 5)),
        );
        if (typeof holidayName !== "string" || !holidayName.trim()) return false;
        const existingIndex = holidayEntries.findIndex((holidayEntry) => holidayEntry.region === region && holidayEntry.iso === iso);
        const holidayEntry = { iso, holidayName };
        if (!personal) holidayEntry.region = region;
        if (personal && change.fixed === true) holidayEntry.fixed = true;
        if (existingIndex >= 0 || holidaysInScope.length >= holidayLimit) return false;
        else holidayEntries.push(holidayEntry);
      } else {
        stateData[holidayList] = holidayEntries.filter((holidayEntry) => holidayEntry.iso !== iso || holidayEntry.region !== region);
      }
      break;
    }
    case "import": {
      if (!isStoredYear(planningYear) || !Array.isArray(recordValue)) return false;
      const holidayEntries = recoverHolidays(recordValue, true).filter((holidayEntry) =>
        holidayEntry.iso.startsWith(`${planningYear}-`),
      );
      if (!holidayEntries.length || holidayEntries.length !== recordValue.length || holidayEntries.length > MAX_CUSTOM_HOLIDAYS) return false;
      stateData.customHolidays = stateData.customHolidays
        .filter((holidayEntry) => !holidayEntry.iso.startsWith(`${planningYear}-`))
        .concat(holidayEntries);
      break;
    }
    default:
      return false;
  }
  return true;
}

function changeKey({ kind, planningYear, region, holidayList, iso }) {
  switch (kind) {
    case "planningYear":
    case "region":
    case "lastModified": return [kind];
    case "balanceStarts":
    case "carryoverUnits": return [kind, planningYear];
    case "customOverrides": return [kind, planningYear];
    case "day":
    case "dayWeight": return [kind, iso];
    case "holiday": return holidayList === "customHolidays" ? [kind, holidayList, iso] : [kind, holidayList, region, iso];
    default: return null;
  }
}

function readState() {
  try {
    const storage = localStorage;
    const stateData = createState();
    let discarded = false;
    const rejectedRecords = [];
    for (const recordKey of Object.keys(storage).filter((key) => key.startsWith(CHANGE_PREFIX)).sort()) {
      const raw = storage.getItem(recordKey);
      let change;
      try {
        change = JSON.parse(raw);
      } catch {
        discarded = true;
        continue;
      }
      if (raw === null) continue;
      const recordIdentity = isRecord(change) ? changeKey(change) : null;
      if (!recordIdentity || recordKey !== CHANGE_PREFIX + JSON.stringify(recordIdentity) || change.recordValue === false) {
        discarded = true;
        continue;
      }
      // Si coinciden más altas que plazas, se admiten por el orden de sus claves.
      if (!applyStoredChange(stateData, change)) {
        discarded = true;
        if (change.kind === "holiday") rejectedRecords.push({ recordKey, change, raw });
      }
    }
    return { stateData, discarded, rejectedRecords };
  } catch {
    showStorageWarning();
    return null;
  }
}

function applyStoredChange(stateData, change) {
  const operation = change.kind === "day" ? { ...change, kind: "days", dateList: [change.iso] } : change;
  return applyChange(stateData, operation);
}

function availablePlanningYear(planningYear) {
  return isAvailableYear(Number(planningYear))
    ? planningYear
    : String(Math.max(FIRST_YEAR, new Date().getFullYear()));
}

function loadState() {
  const stored = readState();
  if (stored) {
    Object.assign(state, stored.stateData);
    if (stored.discarded) {
      document.getElementById("storage-recovery-warning").hidden = false;
    }
  }
  state.planningYear = availablePlanningYear(state.planningYear);
}

function changesToPersist(change, previousState) {
  if (change.kind === "days") {
    return filterUnique(change.dateList, isStoredDate).map((iso) =>
      ({ kind: "day", iso, recordValue: change.recordValue }),
    );
  }
  if (change.kind === "import") {
    const { planningYear, recordValue } = change;
    const newRecords = new Set(recordValue.map((holidayEntry) => holidayEntry.iso));
    const outgoingHolidays = previousState.customHolidays.filter((holidayEntry) =>
      holidayEntry.iso.startsWith(`${planningYear}-`) && !newRecords.has(holidayEntry.iso),
    );
    return [
      ...outgoingHolidays.map(({ iso }) => ({ kind: "holiday", holidayList: "customHolidays", iso, recordValue: false })),
      ...recordValue.map((holidayEntry) => ({ ...holidayEntry, kind: "holiday", holidayList: "customHolidays", recordValue: true })),
    ];
  }
  return [change];
}

function writeRecord(storage, recordKey, recordValue) {
  if (recordValue === null) storage.removeItem(recordKey);
  else storage.setItem(recordKey, recordValue);
}

function writeRecordBatch(updateRecords) {
  const writtenRecords = [];
  let storage;
  try {
    storage = localStorage;
    function applyRecord(recordKey, recordValue) {
      const previousValue = storage.getItem(recordKey);
      if (previousValue === recordValue) return;
      writeRecord(storage, recordKey, recordValue);
      writtenRecords.push({ recordKey, previousValue, recordValue });
    }

    updateRecords(storage, applyRecord);
    return true;
  } catch {
    for (const { recordKey, previousValue, recordValue } of writtenRecords.reverse()) {
      try {
        // Otra pestaña puede haber editado ese registro después de escribirlo.
        if (storage.getItem(recordKey) === recordValue) writeRecord(storage, recordKey, previousValue);
      } catch {
        showStorageWarning();
      }
    }
    return false;
  }
}

function writeChanges(change, stored, lastModified) {
  const saved = writeRecordBatch((storage, applyRecord) => {
    // Descarta las altas sobrantes del ámbito antes de liberar sus plazas.
    if (change.kind === "import" || (change.kind === "holiday" && change.recordValue === false)) {
      const holidayList = change.kind === "import" ? "customHolidays" : change.holidayList;
      const planningYear = change.planningYear ?? change.iso.slice(0, 4);
      for (const { recordKey, change: holidayEntry, raw } of stored.rejectedRecords) {
        if (holidayEntry.holidayList === holidayList && holidayEntry.region === change.region && typeof holidayEntry.iso === "string" && holidayEntry.iso.startsWith(`${planningYear}-`) &&
            storage.getItem(recordKey) === raw) applyRecord(recordKey, null);
      }
    }
    const operations = changesToPersist(change, stored.stateData);
    if (lastModified) operations.push({ kind: "lastModified", recordValue: lastModified });
    for (const operation of operations) {
      const recordKey = CHANGE_PREFIX + JSON.stringify(changeKey(operation));
      applyRecord(recordKey, operation.recordValue === false ? null : JSON.stringify(operation));
    }
  });
  if (!saved) showStorageWarning();
}

function saveChange(change, refresh = renderAll) {
  const stored = storageAvailable ? readState() : null;
  let otherTabChanges = false;
  if (stored) {
    // Conserva la vista local; solo un cambio explícito actualiza la preferencia.
    const stateData = { ...stored.stateData, planningYear: state.planningYear, region: state.region };
    otherTabChanges = JSON.stringify(stateData) !== JSON.stringify(state);
    Object.assign(state, structuredClone(stateData));
  }

  const previous = JSON.stringify(state);
  const changed = applyChange(state, change);
  if (changed) {
    const updatedPreference = stored && (change.kind === "planningYear" || change.kind === "region") &&
      stored.stateData[change.kind] !== state[change.kind];
    const modified = updatedPreference || JSON.stringify(state) !== previous;
    if (modified) state.lastModified = new Date().toISOString();
    if (stored) writeChanges(change, stored, modified ? state.lastModified : null);
  }
  if (otherTabChanges) renderAll();
  else if (changed) refresh();
  return changed;
}

// ---- Copia del perfil ----
function profileRecords(profile) {
  return [
    { kind: "planningYear", planningYear: profile.planningYear },
    { kind: "region", region: profile.region },
    { kind: "lastModified", recordValue: profile.lastModified },
    ...Object.entries(profile.balanceStarts).map(([planningYear, iso]) => ({ kind: "balanceStarts", planningYear, iso })),
    ...Object.entries(profile.carryoverUnits).map(([planningYear, recordValue]) => ({ kind: "carryoverUnits", planningYear, recordValue })),
    ...Object.keys(profile.customOverrides).map((planningYear) => ({ kind: "customOverrides", planningYear, recordValue: true })),
    ...Object.entries(profile.dayWeights).map(([iso, recordValue]) => ({ kind: "dayWeight", iso, recordValue })),
    ...Object.values(profile.selections).flatMap((dates) => dates.map((iso) => ({ kind: "day", iso, recordValue: true }))),
    ...profile.municipalHolidays.map((entry) => ({ ...entry, kind: "holiday", holidayList: "municipalHolidays", recordValue: true })),
    ...profile.customHolidays.map((entry) => ({ ...entry, kind: "holiday", holidayList: "customHolidays", recordValue: true })),
  ];
}

function profileFromRecords(records, legacy) {
  if (!Array.isArray(records)) throw new Error("Perfil inválido");
  const profile = createState();
  const supplied = new Map();
  for (const record of records) {
    const identity = isRecord(record) && changeKey(record);
    const key = JSON.stringify(identity);
    if (!identity || supplied.has(key) || !applyStoredChange(profile, record)) throw new Error("Registro inválido");
    supplied.set(key, record);
  }
  const canonical = profileRecords(profile).filter((record) => !legacy || record.kind !== "lastModified");
  if (canonical.length !== supplied.size || canonical.some((record) => {
    const original = supplied.get(JSON.stringify(changeKey(record)));
    return !original || Object.keys(record).length !== Object.keys(original).length ||
      Object.entries(record).some(([field, value]) => original[field] !== value);
  })) throw new Error("Perfil incompleto o inválido");
  return profile;
}

async function encodeProfile(profile) {
  const json = JSON.stringify({ appVersion: APP_VERSION, records: profileRecords(profile) });
  const input = new Blob([json]);
  if (input.size > MAX_PROFILE_BYTES) throw new Error("Perfil demasiado grande");
  const compressed = input.stream().pipeThrough(new CompressionStream("gzip"));
  const bytes = new Uint8Array(await new Response(compressed).arrayBuffer());
  if (bytes.length > MAX_PROFILE_BYTES) throw new Error("Perfil demasiado grande");
  return PROFILE_PREFIX + btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(""));
}

async function decodeProfile(code) {
  const text = code.replace(/\s/g, "");
  const prefix = text.slice(0, PROFILE_PREFIX.length);
  if (![PROFILE_PREFIX_V1, PROFILE_PREFIX_V2, PROFILE_PREFIX].includes(prefix) ||
      text.length > prefix.length + Math.ceil(MAX_PROFILE_BYTES / 3) * 4) {
    throw new Error("Formato de perfil inválido");
  }
  const bytes = Uint8Array.from(atob(text.slice(prefix.length)), (char) => char.charCodeAt(0));
  if (bytes.length > MAX_PROFILE_BYTES) throw new Error("Perfil demasiado grande");
  const reader = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip")).getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let json = "";
  try {
    for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
      size += chunk.value.length;
      if (size > MAX_PROFILE_BYTES) throw new Error("Perfil demasiado grande");
      json += decoder.decode(chunk.value, { stream: true });
    }
    const data = JSON.parse(json + decoder.decode());
    if (prefix !== PROFILE_PREFIX) {
      return { profile: profileFromRecords(data, prefix === PROFILE_PREFIX_V1), appVersion: null };
    }
    if (!isRecord(data) || Object.keys(data).length !== 2 || typeof data.appVersion !== "string" ||
        !/^\d{1,9}\.\d{1,9}\.\d{1,9}$/.test(data.appVersion)) {
      throw new Error("Metadatos de perfil inválidos");
    }
    return { profile: profileFromRecords(data.records, false), appVersion: data.appVersion };
  } finally {
    await reader.cancel().catch(() => {});
  }
}

function replaceProfile(profile) {
  const nextRecords = new Map(profileRecords(profile).map((record) =>
    [CHANGE_PREFIX + JSON.stringify(changeKey(record)), JSON.stringify(record)],
  ));
  return writeRecordBatch((storage, applyRecord) => {
    for (const key of Object.keys(storage)) {
      if (key.startsWith(CHANGE_PREFIX) && !nextRecords.has(key)) applyRecord(key, null);
    }
    for (const [key, value] of nextRecords) applyRecord(key, value);
  });
}

// ---- Render ----
const $planningYear = document.getElementById("planning-year");
const $region = document.getElementById("region");
const $baseBalance = document.getElementById("base-balance");
const $carryoverUnits = document.getElementById("carryover-units");
const $balanceStartDate = document.getElementById("balance-start");
const $localHolidayDate = document.getElementById("local-holiday-date");
const $localHolidayName = document.getElementById("local-holiday-name");
const $customDate = document.getElementById("custom-holiday-date");
const $customName = document.getElementById("custom-holiday-name");
const $localRegionSource = document.getElementById("local-region-source");
const $importCustomHolidays = document.getElementById("import-custom-holidays");
const $customHolidayEditor = document.getElementById("custom-holiday-editor");
const $customRegional = document.getElementById("custom-regional");
const $customHolidayList = document.getElementById("custom-holidays-list");
const $localHolidayList = document.getElementById("local-holiday-list");
const $localHolidayCoverage = document.getElementById("local-holiday-coverage");
const $annualDataWarning = document.getElementById("annual-data-warning");
const $yearNotice = document.getElementById("year-notice");
const $calendar = document.getElementById("calendar");
const $colorByWeight = document.getElementById("color-by-weight");
const $weightLegend = document.getElementById("weight-legend");
const $balanceSummary = document.getElementById("balance-summary");
const $weightBreakdown = document.getElementById("weight-breakdown");
const $weightBreakdownRows = document.getElementById("weight-breakdown-rows");
const $selectedDaysList = document.getElementById("selected-days-list");
const $dayWeightDate = document.getElementById("day-weight-date");
const $dayWeightValue = document.getElementById("day-weight-value");
const $dayWeightError = document.getElementById("day-weight-error");
const $dayWeightsList = document.getElementById("day-weights-list");
const $holidayNotices = document.getElementById("holiday-notices");
const $holidayNoticeDetails = document.getElementById("holiday-notice-details");
const $holidayConsiderations = document.getElementById("holiday-considerations");
const $holidayConsiderationDetails = document.getElementById("holiday-consideration-details");
const $weightsButton = document.getElementById("weights-button");
const $weightsDialog = document.getElementById("weights-dialog");
const $weightsTitle = document.getElementById("weights-title");
const $closeWeightsButton = document.getElementById("close-weights-button");
const $weightsContent = document.getElementById("weights-content");
const $datePicker = document.getElementById("date-picker");
const $datePickerTitle = document.getElementById("date-picker-title");
const $datePickerDays = document.getElementById("date-picker-days");
let datePickerTrigger;

function setDateControl(control, iso) {
  control.value = iso;
  control.textContent = iso ? formatDate(iso) : "dd/mm/aaaa";
}

function renderYearSelector() {
  const lastYear = lastAvailableYear();
  if (Number($planningYear.lastElementChild?.value) !== lastYear) {
    $planningYear.innerHTML = Array.from({ length: lastYear - FIRST_YEAR + 1 }, (_, index) => {
      const year = FIRST_YEAR + index;
      return `<option value="${year}">${year}</option>`;
    }).join("");
  }
  $planningYear.value = state.planningYear;
}

function regionalHolidayEntries(year, region) {
  const official = CALENDARS[year]?.regions[region] ?? {};
  return Object.entries(official).filter(([, holiday]) => holiday.type === "regional");
}

function isHolidayInCurrentYear(holiday) {
  return holiday.iso.startsWith(`${state.planningYear}-`);
}

function isCurrentMunicipalHoliday(holiday) {
  return holiday.region === state.region && isHolidayInCurrentYear(holiday);
}

function renderLocalSources() {
  const selected = $localRegionSource.value;
  const sources = REGIONS.filter((region) => {
    if (region === state.region) return false;
    const count = regionalHolidayEntries(state.planningYear, region).length;
    return count > 0 && count <= MAX_CUSTOM_HOLIDAYS;
  });
  const available = sources.length > 0;
  const placeholder = available ? "Elige una comunidad" : "Sin festivos para importar";
  $localRegionSource.innerHTML = `<option value="" disabled>${placeholder}</option>` + sources.map((region) =>
    `<option value="${region}">${region}</option>`,
  ).join("");
  $localRegionSource.value = sources.includes(selected) ? selected : "";
  $localRegionSource.disabled = !available;
  $importCustomHolidays.disabled = !$localRegionSource.value;
}

function renderAnnualDataWarning(hasOfficialCalendar) {
  const year = state.planningYear;
  const pending = [];
  if (!hasOfficialCalendar) {
    pending.push("Calendario laboral del BOE pendiente. Por ahora solo se indican los festivos nacionales de fecha fija.");
  }
  if (!Object.hasOwn(EXTRA_REDUCED_DATES_BY_YEAR, year)) {
    pending.push("Revisar si hay excepciones de peso adicionales por días especiales o puentes.");
  }
  $annualDataWarning.innerHTML = pending.length
    ? `<div class="annual-data-warning">
        <p><strong>${uiIcon("warning")} Datos pendientes para ${year}</strong></p>
        <ul>${pending.map((item) => `<li>${item}</li>`).join("")}</ul>
      </div>`
    : "";
}

function renderControls() {
  renderYearSelector();
  $region.value = state.region;
  renderLocalSources();

  $carryoverUnits.value = state.carryoverUnits[state.planningYear] ?? 0;
  setDateControl($balanceStartDate, balanceStart(state.planningYear));
  const customCalendar = usesCustomHolidays(state.planningYear);
  $customRegional.checked = customCalendar;
  $customHolidayEditor.hidden = !customCalendar;
  const cal = CALENDARS[state.planningYear];
  const source = cal?.regions[state.region] && cal.source;
  $yearNotice.innerHTML = source
    ? `Festivos nacionales y regionales según el <a href="${source}">calendario laboral oficial</a>.`
    : "";
  $yearNotice.hidden = !source;
  renderAnnualDataWarning(Boolean(source));
}

function renderDatePicker() {
  const year = state.planningYear;
  const fullYear = datePickerTrigger !== $balanceStartDate;
  const lastMonth = fullYear ? 11 : 2;
  $datePickerTitle.textContent = fullYear ? year : "";
  $datePickerTitle.hidden = !fullYear;
  $datePicker.setAttribute("aria-labelledby", fullYear ? "date-picker-title" : "balance-date-label");
  $datePicker.classList.toggle("date-picker-full-year", fullYear);

  let html = "";
  for (let month = 0; month <= lastMonth; month++) {
    html += renderDatePickerMonth(year, month);
  }
  if (datePickerTrigger === $dayWeightDate) {
    for (let month = 0; month < PREVIEW_MONTHS; month++) {
      html += renderDatePickerMonth(Number(year) + 1, month);
    }
  }
  $datePickerDays.innerHTML = html;
  const activeDay = $datePickerDays.querySelector('button[aria-pressed="true"]:enabled')
    || $datePickerDays.querySelector("button:enabled");
  activeDay.tabIndex = 0;
  return activeDay;
}

function renderDatePickerMonth(year, month) {
  const { firstOutsideDay, previousLastDay, lastDay, trailingDays } = monthGrid(year, month);

  const heading = String(year) === state.planningYear ? MONTHS[month] : `${MONTHS[month]} ${year}`;
  let html = `<section class="date-picker-month"><h4>${heading}</h4><div class="grid">`;
  html += WEEKDAYS.map((day) => `<span class="weekday-header" aria-hidden="true">${day}</span>`).join("");
  for (let day = firstOutsideDay; day <= previousLastDay; day++) {
    html += `<span class="date-picker-outside" aria-hidden="true">${day}</span>`;
  }
  for (let day = 1; day <= lastDay; day++) {
    const iso = toISO(year, month, day);
    const disabled = datePickerTrigger === $balanceStartDate && month === 2 && day > 1 ? "disabled" : "";
    html += `<button type="button" class="date-picker-day" data-date="${iso}" tabindex="-1" ${disabled}
      aria-label="${weekdayName(iso)} ${formatDate(iso)}" aria-pressed="${iso === datePickerTrigger.value}">${day}</button>`;
  }
  for (let day = 1; day <= trailingDays; day++) {
    html += `<span class="date-picker-outside" aria-hidden="true">${day}</span>`;
  }
  return html + "</div></section>";
}

function closeDatePicker(restoreFocus = false) {
  if (!datePickerTrigger) return;
  $datePicker.hidden = true;
  datePickerTrigger.setAttribute("aria-expanded", "false");
  if (restoreFocus) datePickerTrigger.focus();
  datePickerTrigger = null;
}

function openDatePicker(control) {
  if (datePickerTrigger === control) {
    closeDatePicker();
    return;
  }
  closeDatePicker();
  datePickerTrigger = control;
  control.parentElement.append($datePicker);
  control.setAttribute("aria-expanded", "true");
  $datePicker.hidden = false;
  const initialDay = renderDatePicker();
  const room = document.documentElement.clientWidth - control.getBoundingClientRect().left - 8;
  $datePicker.style.left = `${Math.min(0, room - $datePicker.offsetWidth)}px`;
  initialDay.focus();
}

function matchHolidayDates(localDates, referenceDates) {
  const remainingReference = new Set(referenceDates);
  const matches = new Map();
  for (const date of localDates) {
    if (remainingReference.delete(date)) matches.set(date, date);
  }

  const locals = localDates.filter((date) => !matches.has(date)).sort();
  const references = [...remainingReference].sort();
  const localsAreShorter = locals.length <= references.length;
  const [shorter, longer] = localsAreShorter ? [locals, references] : [references, locals];
  const shorterTimestamps = shorter.map((date) => Date.parse(date));
  const longerTimestamps = longer.map((date) => Date.parse(date));
  const costs = Array.from({ length: shorter.length + 1 }, () => Array(longer.length + 1).fill(Infinity));
  costs[shorter.length].fill(0);

  // Empareja todas las fechas de la lista corta y minimiza la distancia total.
  const pairCost = (i, j) => Math.abs(shorterTimestamps[i] - longerTimestamps[j]) + costs[i + 1][j + 1];
  for (let i = shorter.length - 1; i >= 0; i--) {
    for (let j = longer.length - 1; j >= 0; j--) {
      costs[i][j] = Math.min(pairCost(i, j), costs[i][j + 1]);
    }
  }
  for (let i = 0, j = 0; i < shorter.length && j < longer.length; j++) {
    if (pairCost(i, j) !== costs[i][j]) continue;
    if (localsAreShorter) matches.set(shorter[i], longer[j]);
    else matches.set(longer[j], shorter[i]);
    i++;
  }
  return matches;
}

function holidayListItem({ iso, holidayName, fixed }, match = "") {
  const date = formatDayMonth(iso);
  const remove = fixed ? "" : `<button class="remove-button" type="button" title="Quitar" aria-label="Quitar el ${date}" data-iso="${iso}">✕</button>`;
  return `<li${fixed ? ' class="fixed-holiday"' : ""}>
    ${remove}
    <span>${date} · ${escapeHtml(holidayName)}</span>
    ${match}
  </li>`;
}

function renderCustomHolidays() {
  const sortedHolidays = state.customHolidays
    .filter(isHolidayInCurrentYear)
    .sort((a, b) => a.iso.localeCompare(b.iso));

  const official = CALENDARS[state.planningYear]?.regions[state.region];
  const isNationalDate = (iso) => official ? official[iso]?.type === "national" : Boolean(FIXED_NATIONAL_HOLIDAYS[iso.slice(5)]);
  const referenceHolidays = new Map(regionalHolidayEntries(state.planningYear, state.region));
  for (const { iso, holidayName } of state.municipalHolidays.filter(isCurrentMunicipalHoliday)) {
    if (!isNationalDate(iso) && !referenceHolidays.has(iso)) referenceHolidays.set(iso, { name: holidayName });
  }
  const referenceDates = [...referenceHolidays.keys()].sort();
  const localDates = sortedHolidays.map((holiday) => holiday.iso).filter((iso) => !isNationalDate(iso));
  const matches = matchHolidayDates(localDates, referenceDates);
  $customHolidayList.innerHTML = sortedHolidays.map((f) => {
    const matchedDate = matches.get(f.iso);
    const match = matchedDate && matchedDate !== f.iso
      ? `<span class="regional-arrow" role="img" aria-label="reemplaza a">→</span>
        <span class="regional-match">${formatDayMonth(matchedDate)} · ${escapeHtml(referenceHolidays.get(matchedDate).name)}</span>`
      : "";
    return holidayListItem(f, match);
  }).join("");

  $localHolidayCoverage.textContent = "";
  if ((!official && referenceDates.length === 0) || (localDates.length === 0 && !usesCustomHolidays(state.planningYear))) return;
  const assigned = new Set(matches.values());
  const missing = referenceDates.filter((date) => !assigned.has(date));
  const surplus = localDates.filter((date) => !matches.has(date));
  if (missing.length > 0) {
    $localHolidayCoverage.textContent = `Festivos por cubrir (${missing.length}) · ${missing.map(formatDayMonth).join(", ")}`;
  } else if (surplus.length > 0) {
    $localHolidayCoverage.textContent = `Festivos personalizados de más (${surplus.length}) · ${surplus.map(formatDayMonth).join(", ")}`;
  }
}

function renderMunicipalHolidays() {
  const holidays = state.municipalHolidays.filter(isCurrentMunicipalHoliday);
  const regional = regionalHolidayEntries(state.planningYear, state.region)
    .map(([iso, holiday]) => ({ iso, holidayName: holiday.name, fixed: true }));
  $localHolidayList.classList.toggle("custom-calendar-active", usesCustomHolidays(state.planningYear));
  $localHolidayList.innerHTML = [...regional, ...holidays]
    .sort((a, b) => a.iso.localeCompare(b.iso))
    .map((holiday) => holidayListItem(holiday)).join("");
}

function renderDayCell(iso, dayOfMonth, selected) {
  const dateYear = iso.slice(0, 4);
  const customCalendar = usesCustomHolidays(dateYear);
  const holiday = holidayForDate(iso, customCalendar);
  const date = parseISO(iso);
  const weekday = date.getDay();
  const weekend = isWeekend(weekday);
  const canRequest = !holiday && !weekend;
  const disabled = !canRequest && !selected;
  const weight = canRequest ? workingDayWeight(iso, weekday) : 0;

  let classes = "calendar-day";
  let title = "";
  if (holiday) {
    const type = HOLIDAY_TYPES[holiday.type];
    classes += ` ${type.className}`;
    title = `${type.label} · ${holiday.name}`;
  } else if (weekend) {
    classes += " weekend";
    title = "Fin de semana";
  } else {
    classes += " bookable";
    title = `Peso: ${fmtNum(weight)} ud`;
    // Días antes del "inicio del saldo": cargo al saldo del año anterior
    const startDate = balanceStart(dateYear);
    if (iso < startDate) {
      if (iso <= `${dateYear}-01-07`) {
        classes += " unlimited";
        title = `Cargo a ${dateYear - 1} (sin límite) · ${title}`;
      } else {
        classes += " max-2";
        title = `Cargo a ${dateYear - 1} (máx. 2 días) · ${title}`;
      }
    } else if (iso === startDate) {
      title = `Inicio del saldo · ${title}`;
    }
  }

  if (!holiday && customCalendar) {
    const reference = holidayForDate(iso, false);
    if (reference) {
      const type = HOLIDAY_TYPES[reference.type];
      classes += ` ${type.className}-reference`;
      const label = `${type.label} de referencia · ${reference.name}`;
      title = title ? `${title} · ${label}` : label;
    }
  }

  const label = `${fullDate.format(date)} · ${title}`;
  if (selected) {
    if (customCalendar && holiday && holiday.type !== "national") {
      title += " · Día escogido";
    } else {
      classes += " selected";
      title = `Escogido · ${title}`;
    }
  }

  return `<button class="${classes}" data-iso="${iso}" tabindex="-1" aria-label="${escapeHtml(label)}"
    title="${escapeHtml(title)}"
    ${canRequest ? `data-weight="${weight}"` : ""}
    ${disabled ? "disabled" : `aria-pressed="${selected}"`}><span class="day-number">${dayOfMonth}</span></button>`;
}

function renderMonth(monthIndex, planningYear, selected) {
  let html = `<div class="month"><h4>${MONTHS[monthIndex]}</h4><div class="grid">`;
  html += WEEKDAYS.map((d) => `<span class="weekday-header">${d}</span>`).join("");

  const { firstOutsideDay, previousLastDay, lastDay, trailingDays } = monthGrid(planningYear, monthIndex);

  for (let dayOfMonth = firstOutsideDay; dayOfMonth <= previousLastDay; dayOfMonth++) {
    html += `<span class="calendar-day outside-month" aria-hidden="true"><span class="day-number">${dayOfMonth}</span></span>`;
  }
  for (let dayOfMonth = 1; dayOfMonth <= lastDay; dayOfMonth++) {
    const iso = toISO(planningYear, monthIndex, dayOfMonth);
    html += renderDayCell(iso, dayOfMonth, selected.has(iso));
  }
  for (let dayOfMonth = 1; dayOfMonth <= trailingDays; dayOfMonth++) {
    html += `<span class="calendar-day outside-month" aria-hidden="true"><span class="day-number">${dayOfMonth}</span></span>`;
  }
  return html + "</div></div>";
}

function renderPreviewNotes(year) {
  const cutoff = balanceStart(year);
  const carryover = cutoff > `${year}-01-01`
    ? `<div class="calendar-note">
        ${uiIcon("clock")}
        <div>
          <h4>Saldo de ${year - 1}</h4>
          <p>Para vacaciones antes del ${formatDayMonth(cutoff)} de ${year}.</p>
        </div>
      </div>`
    : "";
  const provisional = CALENDARS[year]?.regions[state.region] ? "" : `<div class="calendar-note provisional">
    ${uiIcon("warning")}
    <div>
      <h4>Calendario provisional</h4>
      <p>Falta el calendario oficial. Solo festivos fijos y añadidos.</p>
    </div>
  </div>`;
  return carryover || provisional ? `<div class="calendar-preview-info">${carryover}${provisional}</div>` : "";
}

function updateTodayHighlight(now = new Date()) {
  const iso = toISO(now.getFullYear(), now.getMonth(), now.getDate());
  const previous = $calendar.querySelector(".today");
  if (previous?.dataset.iso === iso) return;
  previous?.classList.remove("today");
  previous?.removeAttribute("aria-current");
  const today = calendarDayButton(iso);
  today?.classList.add("today");
  today?.setAttribute("aria-current", "date");
}

function refreshTodayAtMidnight() {
  const now = new Date();
  updateTodayHighlight(now);
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  setTimeout(refreshTodayAtMidnight, midnight - now);
}

function renderCalendar() {
  const previous = $calendar.querySelector('button[tabindex="0"]');
  const hadFocus = previous === document.activeElement;
  const planningYear = Number(state.planningYear);
  const nextYear = planningYear + 1;
  const selected = new Set(selectedDates(planningYear));
  let html = `<h3 class="calendar-year">${planningYear}</h3>`;

  for (let monthIndex = 0; monthIndex < 12; monthIndex++) {
    html += renderMonth(monthIndex, planningYear, selected);
  }

  // Enero y febrero del año siguiente se planifican desde el calendario actual
  const nextSelected = new Set(selectedDates(nextYear));
  html += `<h3 class="calendar-year">${nextYear}</h3>`;
  for (let month = 0; month < PREVIEW_MONTHS; month++) {
    html += renderMonth(month, nextYear, nextSelected);
  }
  html += renderPreviewNotes(nextYear);

  $calendar.innerHTML = html;
  updateTodayHighlight();
  const sameDay = previous && calendarDayButton(previous.dataset.iso);
  const tabStop = sameDay && !sameDay.disabled ? sameDay : $calendar.querySelector("button:enabled");
  setCalendarTabStop(tabStop);
  if (hadFocus) tabStop?.focus({ preventScroll: true });
}

// ---- Imagen del calendario ----
function paintCalendarImage(canvas, image) {
  const bounds = image.getBoundingClientRect();
  const scale = 2;
  canvas.width = Math.ceil(bounds.width * scale);
  canvas.height = Math.ceil(bounds.height * scale);
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) throw new Error("No se pudo dibujar el calendario");
  context.scale(scale, scale);
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width / scale, canvas.height / scale);
  context.textBaseline = "middle";
  const range = document.createRange();

  function drawBox(x, y, width, height, radius, fill, border, lineWidth, dashed = false) {
    context.beginPath();
    context.roundRect(x, y, width, height, radius);
    if (fill) {
      context.fillStyle = fill;
      context.fill();
    }
    if (lineWidth) {
      context.strokeStyle = border;
      context.lineWidth = lineWidth;
      context.setLineDash(dashed ? [3, 2] : []);
      context.stroke();
    }
  }

  function drawIcon(element, style, x, y, width, height) {
    const ref = element.querySelector("use")?.getAttribute("href");
    const symbol = ref?.startsWith("#") && document.getElementById(ref.slice(1));
    if (!symbol) return;
    const viewBox = symbol.viewBox.baseVal;
    context.save();
    context.translate(x, y);
    context.scale(width / viewBox.width, height / viewBox.height);
    context.translate(-viewBox.x, -viewBox.y);
    context.strokeStyle = style.stroke;
    context.lineWidth = parseFloat(style.strokeWidth);
    context.lineJoin = style.strokeLinejoin;
    context.lineCap = style.strokeLinecap;
    context.setLineDash([]);
    for (const shape of symbol.children) {
      if (shape.localName === "path") {
        context.stroke(new Path2D(shape.getAttribute("d")));
      } else if (shape.localName === "circle") {
        context.beginPath();
        context.arc(shape.cx.baseVal.value, shape.cy.baseVal.value, shape.r.baseVal.value, 0, 2 * Math.PI);
        context.stroke();
      }
    }
    context.restore();
  }

  function drawText(node, style) {
    context.fillStyle = style.color;
    context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const drawLine = (text, box) => context.fillText(
      text.replace(/\s+/g, " "), box.left - bounds.left, box.top - bounds.top + box.height / 2,
    );
    const text = node.data.trim();
    const offset = node.data.length - node.data.trimStart().length;
    range.setStart(node, offset);
    range.setEnd(node, offset + text.length);
    const lines = range.getClientRects();
    if (lines.length === 1) {
      drawLine(text, lines[0]);
      return;
    }
    let firstWordBox;
    let lineStart;
    let lineEnd;
    for (const word of text.matchAll(/\S+/g)) {
      range.setStart(node, offset + word.index);
      range.setEnd(node, offset + word.index + word[0].length);
      const box = range.getBoundingClientRect();
      if (firstWordBox && box.top !== firstWordBox.top) {
        drawLine(text.slice(lineStart, lineEnd), firstWordBox);
        firstWordBox = undefined;
      }
      if (!firstWordBox) {
        firstWordBox = box;
        lineStart = word.index;
      }
      lineEnd = word.index + word[0].length;
    }
    if (firstWordBox) drawLine(text.slice(lineStart, lineEnd), firstWordBox);
  }

  function drawElement(element) {
    const style = getComputedStyle(element);
    if (style.display === "none" || style.visibility === "hidden") return;
    const box = element.getBoundingClientRect();
    const x = box.left - bounds.left;
    const y = box.top - bounds.top;
    if (element instanceof SVGSVGElement) {
      drawIcon(element, style, x, y, box.width, box.height);
      return;
    }
    const radius = style.borderTopLeftRadius.endsWith("%")
      ? parseFloat(style.borderTopLeftRadius) * Math.min(box.width, box.height) / 100
      : parseFloat(style.borderTopLeftRadius);
    const background = style.backgroundColor === "rgba(0, 0, 0, 0)" ? null : style.backgroundColor;
    const borderWidth = style.borderTopColor === "rgba(0, 0, 0, 0)" ? 0 : parseFloat(style.borderTopWidth);
    if (background || borderWidth) {
      drawBox(x, y, box.width, box.height, radius, background, style.borderTopColor, borderWidth, style.borderTopStyle === "dashed");
    }
    if (style.outlineStyle !== "none") {
      const lineWidth = parseFloat(style.outlineWidth);
      const gap = parseFloat(style.outlineOffset) + lineWidth / 2;
      drawBox(x - gap, y - gap, box.width + 2 * gap, box.height + 2 * gap, radius + gap, null, style.outlineColor, lineWidth);
    }
    for (const node of element.childNodes) {
      if (node.nodeType === Node.ELEMENT_NODE) {
        drawElement(node);
      } else if (node.nodeType === Node.TEXT_NODE && node.data.trim()) {
        drawText(node, style);
      }
    }
  }

  drawElement(image);
}

function calendarImageCanvas() {
  const image = document.createElement("section");
  image.className = "card calendar-image";
  image.inert = true;
  image.setAttribute("aria-hidden", "true");
  const title = document.createElement("h2");
  title.textContent = "Calendario";
  const legend = $calendar.previousElementSibling.cloneNode(true);
  legend.querySelectorAll(".carryover-info, .weight-legend").forEach((element) => element.remove());
  const calendar = $calendar.cloneNode(true);
  calendar.removeAttribute("id");
  calendar.classList.remove("color-by-weight");
  calendar.querySelectorAll(".unlimited, .max-2").forEach((day) => day.classList.remove("unlimited", "max-2"));
  image.append(title, legend, calendar);
  document.body.append(image);
  try {
    const canvas = document.createElement("canvas");
    paintCalendarImage(canvas, image);
    return canvas;
  } finally {
    image.remove();
  }
}

function selectedDates(year) {
  return state.selections[year] || [];
}

function isVisibleCalendarDate(iso) {
  const nextYear = Number(state.planningYear) + 1;
  return isStoredDate(iso) && iso >= `${state.planningYear}-01-01` && iso < toISO(nextYear, PREVIEW_MONTHS, 1);
}

function daysChargedTo(year) {
  const nextYear = Number(year) + 1;
  const start = balanceStart(year);
  const nextBalanceStart = balanceStart(nextYear);
  return selectedDates(year).filter((iso) => iso >= start)
    .concat(selectedDates(nextYear).filter((iso) => iso < nextBalanceStart));
}

function selectedDaysWithWeights() {
  return daysChargedTo(state.planningYear).map((iso) => ({ iso, weight: dateWeight(iso) }));
}

function renderBalanceSummary(chargedDays = selectedDaysWithWeights()) {
  const startDate = balanceStart(state.planningYear);
  const previousBalanceUsed = selectedDates(state.planningYear).filter((iso) => iso < startDate)
    .reduce((acc, iso) => acc + dateWeight(iso), 0);
  const countsByWeight = new Map();
  let thousandthsUsed = 0;
  for (const { weight } of chargedDays) {
    thousandthsUsed += Math.round(weight * 1000);
    countsByWeight.set(weight, (countsByWeight.get(weight) ?? 0) + 1);
  }
  const balanceUsed = thousandthsUsed / 1000;
  const carryoverUnits = state.carryoverUnits[state.planningYear] ?? 0;
  const initialBalance = BASE_BALANCE + carryoverUnits;
  const balanceRemaining = initialBalance - balanceUsed;
  const remainingClass = balanceRemaining < 0 ? "negative" : "ok";

  // Validaciones del arrastre del año anterior
  const notices = [];
  if (previousBalanceUsed > 0) {
    const units = previousBalanceUsed === 1 ? "1 unidad" : `${fmtNum(previousBalanceUsed)} unidades`;
    notices.push(`<div><span class="balance-info">Este año disfrutas de ${units} del saldo de ${state.planningYear - 1}</span></div>`);
  }
  const visibleYear = Number(state.planningYear);
  const exceedsCarryoverLimit = [visibleYear, visibleYear + 1].some((year) => {
    const start = balanceStart(year);
    const count = selectedDates(year).filter(
      (iso) => iso >= `${year}-01-08` && iso < start && isBookable(iso),
    ).length;
    return count > 2;
  });
  if (exceedsCarryoverLimit) {
    notices.push(`<div><span class="negative">${uiIcon("warning")} Has superado el máximo de 2 días de arrastre desde el 8/1</span></div>`);
  }
  $balanceSummary.innerHTML = `
    <div><span>Saldo inicial</span><span>${fmtNum(initialBalance)} ud</span></div>
    <div><span>Días escogidos</span><span>${chargedDays.length}</span></div>
    <div><span>Unidades usadas</span><span>${fmtNum(balanceUsed)} ud</span></div>
    <div><span>Unidades restantes</span><span class="${remainingClass}">${fmtNum(balanceRemaining)} ud</span></div>
    ${balanceRemaining < 0 ? `<div><span></span><span class="negative">${uiIcon("warning")} Te has pasado de saldo</span></div>` : ""}
    ${notices.join("")}
  `;
  $weightBreakdown.hidden = countsByWeight.size === 0;
  $weightBreakdownRows.innerHTML = [...countsByWeight].sort(([a], [b]) => b - a)
    .map(([weight, count]) => `<div><dt>${fmtNum(weight)} ud/día</dt><dd>${count} ${count === 1 ? "día" : "días"}</dd></div>`).join("");
}

function weightRowClass(weight, holiday) {
  if (holiday) return "holiday-row";
  if (weight > 0 && weight < 0.75) return "half-weight";
  if (weight > 0 && weight < 1) return "reduced-weight";
  return "";
}

function renderSelectedDays(chargedDays) {
  if (chargedDays.length === 0) {
    $selectedDaysList.innerHTML = '<tr><td class="empty-state" colspan="4">Todavía no hay días escogidos con cargo a este saldo.</td></tr>';
    return;
  }
  chargedDays.sort((a, b) => a.iso.localeCompare(b.iso));
  $selectedDaysList.innerHTML = chargedDays.map(({ iso, weight }) => {
    const date = formatDate(iso);
    const nonWorking = weight === 0 && !isBookable(iso);
    return `<tr class="${weightRowClass(weight, nonWorking)}">
      <td class="badge-cell"><span class="day-badge">${weekdayName(iso)}</span></td>
      <td class="date-cell"><time datetime="${iso}">${date}</time></td>
      <td class="weight-cell">${fmtNum(weight)}${nonWorking ? " · No laborable" : ""}</td>
      <td class="remove"><button class="remove-button" type="button" aria-label="Quitar el ${date}" data-iso="${iso}">✕</button></td>
    </tr>`;
  }).join("");
}

function renderDayWeights() {
  const dates = Object.keys(state.dayWeights).filter(isVisibleCalendarDate).sort();
  $dayWeightsList.innerHTML = dates.map((iso) => {
    const date = formatDate(iso);
    const weight = state.dayWeights[iso];
    const formattedWeight = fmtNum(weight);
    const bookable = isBookable(iso);
    const weightCell = bookable
      ? `<button type="button" class="edit-day-weight" data-edit-weight="${iso}" aria-label="Editar peso del ${date}: ${formattedWeight}">${formattedWeight}</button>`
      : `${formattedWeight} · No laborable`;
    return `<tr class="${weightRowClass(weight, !bookable)}">
      <td class="badge-cell"><span class="day-badge">${weekdayName(iso)}</span></td>
      <td class="date-cell"><time datetime="${iso}">${date}</time></td>
      <td class="weight-cell">${weightCell}</td>
      <td class="remove"><button type="button" class="remove-button" data-iso="${iso}" aria-label="Quitar el peso personalizado del ${date}">✕</button></td>
    </tr>`;
  }).join("") || '<tr><td class="empty-state" colspan="4">Todavía no hay pesos personalizados.</td></tr>';
}

function holidayNoticeRows(dates) {
  return dates.map(({ iso, name, note }) =>
    `<li><time datetime="${iso}">${formatDate(iso)}</time> · ${escapeHtml(name)}${note ? ` <span>(${note})</span>` : ""}</li>`,
  ).join("");
}

function holidayNoticeList(title, instructions, dates) {
  if (dates.length === 0) return "";
  return `<div><h4>${title} (${dates.length})</h4><p>${instructions}</p><ul>${holidayNoticeRows(dates)}</ul></div>`;
}

function renderHolidayNotices() {
  const year = state.planningYear;
  $holidayNotices.hidden = !usesCustomHolidays(year);
  $holidayConsiderations.hidden = true;
  if ($holidayNotices.hidden) return;

  const official = CALENDARS[year]?.regions[state.region];
  const dates = new Set([
    ...Object.keys(official ?? {}),
    ...state.municipalHolidays.filter(isCurrentMunicipalHoliday).map(({ iso }) => iso),
    ...state.customHolidays.filter(isHolidayInCurrentYear).map(({ iso }) => iso),
  ]);
  const selected = new Set(selectedDates(year));
  const personalOnly = [];
  const referenceOnly = [];
  const vacationOnReferenceHoliday = [];
  const weekendDifferences = [];
  for (const iso of [...dates].sort()) {
    const reference = holidayForDate(iso, false);
    const personal = holidayForDate(iso);
    if (Boolean(reference) === Boolean(personal)) continue;

    if (isWeekend(parseISO(iso).getDay())) {
      weekendDifferences.push({
        iso,
        name: (personal ?? reference).name,
        note: personal ? "Tu calendario" : "Calendario de referencia",
      });
    } else if (personal) {
      personalOnly.push({ iso, name: personal.name });
    } else if (selected.has(iso)) {
      vacationOnReferenceHoliday.push({ iso, name: reference.name });
    } else {
      referenceOnly.push({ iso, name: reference.name });
    }
  }

  $holidayConsiderations.hidden = vacationOnReferenceHoliday.length === 0 && weekendDifferences.length === 0;
  const vacationList = holidayNoticeList(
    "Vacaciones en festivos de referencia",
    "Has escogido vacaciones en estas fechas. Se descuentan del saldo según tu calendario personalizado.",
    vacationOnReferenceHoliday,
  );
  const weekendList = holidayNoticeList(
    "Festivos en fin de semana",
    "Son días no laborables en ambos calendarios.",
    weekendDifferences,
  );
  $holidayConsiderationDetails.innerHTML = vacationList + weekendList;

  const provisional = official ? "" : "<p>El calendario de referencia es provisional. Revisa las fechas antes de avisar.</p>";
  if (personalOnly.length === 0 && referenceOnly.length === 0) {
    $holidayNoticeDetails.innerHTML = provisional + `<p>No hay fechas que comunicar en ${year}.</p>`;
    return;
  }

  const personalList = holidayNoticeList(
    "Tendrás festivo",
    "Son días laborables en el calendario de referencia.",
    personalOnly,
  );
  const referenceList = holidayNoticeList(
    "Trabajarás",
    "Son festivos en el calendario de referencia.",
    referenceOnly,
  );
  $holidayNoticeDetails.innerHTML = `${provisional}<p>Fechas de ${year} para comunicar por el canal que corresponda.</p>
    <div class="holiday-notice-summary">${personalList}${referenceList}</div>`;
}

function renderSelection() {
  const chargedDays = selectedDaysWithWeights();
  renderBalanceSummary(chargedDays);
  renderSelectedDays(chargedDays);
  renderHolidayNotices();
}

function renderAll() {
  renderControls();
  renderCalendar();
  renderSelection();
  renderDayWeights();
  renderMunicipalHolidays();
  renderCustomHolidays();
}

function renderWeights() {
  const planningYear = Number(state.planningYear);
  let html = "";

  for (let monthIndex = 0; monthIndex < 12; monthIndex++) {
    html += `<h4 class="month-title">${MONTHS[monthIndex]} ${planningYear}</h4><table class="weights-table"><tbody>`;
    const daysInMonth = new Date(planningYear, monthIndex + 1, 0).getDate();
    for (let dayOfMonth = 1; dayOfMonth <= daysInMonth; dayOfMonth++) {
      const iso = toISO(planningYear, monthIndex, dayOfMonth);
      const weekday = parseISO(iso).getDay();
      if (isWeekend(weekday)) continue;
      const holiday = holidayForDate(iso);
      const description = holiday ? escapeHtml(holiday.name) : "";
      const icon = holiday?.type === "local" ? `${uiIcon("pin")} ` : "";
      const dayWeight = holiday ? 0 : workingDayWeight(iso, weekday);
      const circleClass = holiday ? HOLIDAY_TYPES[holiday.type].className : "";
      html += `<tr class="${weightRowClass(dayWeight, Boolean(description))}">` +
        `<td class="badge-cell"><span class="day-badge ${circleClass}">${WEEKDAY_NAMES[mondayIndex(weekday)]}</span></td>` +
        `<td class="date-cell">${formatDate(iso)}</td><td class="description-cell">${icon}${description}</td><td class="weight-cell">${fmtNum(dayWeight)}</td></tr>`;
    }
    html += `</tbody></table>`;
  }
  $weightsContent.innerHTML = html;
}

function openWeightsDialog() {
  $weightsTitle.textContent = `Pesos ${state.planningYear} · ${state.region}`;
  renderWeights();
  $weightsDialog.showModal();
  $weightsContent.scrollTop = 0;
}

// ---- Eventos ----
const $profileButton = document.getElementById("profile-button");
const $profileResult = document.getElementById("profile-result");
const $profileDialog = document.getElementById("profile-dialog");
const $profileLastModified = document.getElementById("profile-last-modified");
const $profileExport = document.getElementById("profile-export");
const $profileImport = document.getElementById("profile-import");
const $copyProfileButton = document.getElementById("copy-profile-button");
const $importProfileButton = document.getElementById("import-profile-button");
const $clearProfileButton = document.getElementById("clear-profile-button");
const $profileExportStatus = document.getElementById("profile-export-status");
const $profileImportStatus = document.getElementById("profile-import-status");
const $profileClearStatus = document.getElementById("profile-clear-status");
let profileDialogSession = 0;

function formatProfileDate(date) {
  return date === DEFAULT_LAST_MODIFIED ? "Sin fecha registrada" : `${profileDateFormat.format(new Date(date))} UTC`;
}

function finishProfileReplacement(profile, message) {
  storageAvailable = true;
  document.getElementById("storage-warning").textContent = "";
  document.getElementById("storage-recovery-warning").hidden = true;
  Object.assign(state, profile, { planningYear: availablePlanningYear(profile.planningYear) });
  resetHolidayDrafts();
  resetDayWeightForm();
  renderAll();
  $profileDialog.close();
  $profileResult.textContent = message;
}

$profileResult.addEventListener("animationend", () => {
  $profileResult.textContent = "";
});

$profileButton.addEventListener("click", async () => {
  const session = ++profileDialogSession;
  $profileResult.textContent = "";
  $profileExport.value = $profileImport.value = "";
  $copyProfileButton.disabled = true;
  $importProfileButton.disabled = false;
  $clearProfileButton.disabled = false;
  $profileExportStatus.textContent = "Generando código…";
  $profileImportStatus.textContent = "";
  $profileClearStatus.textContent = "";
  $profileDialog.showModal();
  try {
    const stored = storageAvailable ? readState() : null;
    const profile = stored
      ? { ...stored.stateData, planningYear: state.planningYear, region: state.region }
      : state;
    const modifiedDate = document.createElement(profile.lastModified === DEFAULT_LAST_MODIFIED ? "span" : "time");
    if (modifiedDate instanceof HTMLTimeElement) modifiedDate.dateTime = profile.lastModified;
    modifiedDate.textContent = formatProfileDate(profile.lastModified);
    $profileLastModified.replaceChildren(modifiedDate);
    const code = await encodeProfile(profile);
    if (!$profileDialog.open || session !== profileDialogSession) return;
    $profileExport.value = code;
    $copyProfileButton.disabled = false;
    $profileExportStatus.textContent = "";
  } catch {
    if ($profileDialog.open && session === profileDialogSession) {
      $profileExportStatus.textContent = "No se pudo generar el código del perfil en este navegador.";
    }
  }
});

document.getElementById("close-profile-button").addEventListener("click", () => $profileDialog.close());
$profileDialog.addEventListener("close", () => $profileButton.focus());

$copyProfileButton.addEventListener("click", async () => {
  const session = profileDialogSession;
  $copyProfileButton.disabled = true;
  try {
    await navigator.clipboard.writeText($profileExport.value);
    if (!$profileDialog.open || session !== profileDialogSession) return;
    $profileExportStatus.textContent = "Código copiado";
    setTimeout(() => {
      if (!$profileDialog.open || session !== profileDialogSession) return;
      $copyProfileButton.disabled = false;
      $profileExportStatus.textContent = "";
    }, 2000);
  } catch {
    if (!$profileDialog.open || session !== profileDialogSession) return;
    $copyProfileButton.disabled = false;
    $profileExport.focus();
    $profileExport.select();
    $profileExportStatus.textContent = "Copia el código seleccionado.";
  }
});

document.getElementById("profile-import-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if ($importProfileButton.disabled) return;
  const session = profileDialogSession;
  const code = $profileImport.value;
  $importProfileButton.disabled = true;
  $clearProfileButton.disabled = true;
  $profileClearStatus.textContent = "";
  $profileImportStatus.textContent = "Revisando código…";
  try {
    let imported;
    try {
      imported = await decodeProfile(code);
    } catch {
      if ($profileDialog.open && session === profileDialogSession) {
        $profileImportStatus.textContent = "El código del perfil es inválido, está incompleto o no es compatible.";
      }
      return;
    }
    if (!$profileDialog.open || session !== profileDialogSession) return;
    if ($profileImport.value !== code) {
      $profileImportStatus.textContent = "El código cambió durante la revisión. Pulsa «Revisar e importar» de nuevo.";
      return;
    }
    $profileImportStatus.textContent = "";
    const { profile, appVersion } = imported;
    const source = appVersion ? `Copia exportada con la versión ${appVersion}` : "Versión de origen desconocida";
    const modifiedDate = formatProfileDate(profile.lastModified);
    if (!window.confirm(`${source}\nÚltima modificación: ${modifiedDate}\n\nSe reemplazarán los ajustes y selecciones de todos los años en este navegador. ¿Importar el perfil?`)) return;
    if (!replaceProfile(profile)) {
      $profileImportStatus.textContent = "No se pudo guardar la copia en este navegador.";
      return;
    }
    finishProfileReplacement(profile, "Perfil importado");
  } finally {
    if (session === profileDialogSession) {
      $importProfileButton.disabled = false;
      $clearProfileButton.disabled = false;
    }
  }
});

$clearProfileButton.addEventListener("click", () => {
  $profileClearStatus.textContent = "";
  if (!window.confirm("Se borrarán los días escogidos, festivos añadidos, pesos personalizados y ajustes de todos los años en este navegador. ¿Limpiar los datos?")) return;
  const profile = { ...createState(), lastModified: new Date().toISOString() };
  if (!replaceProfile(profile)) {
    $profileClearStatus.textContent = "No se pudieron borrar los datos de este navegador.";
    return;
  }
  finishProfileReplacement(profile, "Datos locales borrados");
});

function resetHolidayDrafts() {
  closeDatePicker();
  setDateControl($localHolidayDate, "");
  setDateControl($customDate, "");
  $localHolidayName.value = $customName.value = "";
  setHolidayError($localHolidayDate);
  setHolidayError($customDate);
  $localRegionSource.value = "";
}

$planningYear.addEventListener("focus", renderYearSelector);
$planningYear.addEventListener("change", () => {
  if (!isAvailableYear(Number($planningYear.value))) {
    renderYearSelector();
    return;
  }
  const planningYear = $planningYear.value;
  resetHolidayDrafts();
  resetDayWeightForm();
  saveChange({ kind: "planningYear", planningYear });
});

$region.addEventListener("change", () => {
  const region = $region.value;
  resetHolidayDrafts();
  saveChange({ kind: "region", region });
});

$balanceStartDate.addEventListener("click", () => openDatePicker($balanceStartDate));

$datePickerDays.addEventListener("click", (event) => {
  const iso = event.target.closest("button[data-date]")?.dataset.date;
  if (!iso) return;
  const control = datePickerTrigger;
  setDateControl(control, iso);
  closeDatePicker(true);
  if (control === $balanceStartDate) {
    saveChange({ kind: "balanceStarts", planningYear: state.planningYear, iso });
  } else if (control === $dayWeightDate) {
    fillDayWeightForm(iso);
  } else {
    setHolidayError(control);
  }
});

$datePickerDays.addEventListener("keydown", (event) => {
  const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key];
  const iso = event.target.dataset.date;
  if (!step || !iso) return;
  event.preventDefault();
  const nextDate = parseISO(iso);
  nextDate.setDate(nextDate.getDate() + step);
  const nextIso = toISO(nextDate.getFullYear(), nextDate.getMonth(), nextDate.getDate());
  const nextDay = $datePickerDays.querySelector(`[data-date="${nextIso}"]:not(:disabled)`);
  if (!nextDay) return;
  event.target.tabIndex = -1;
  nextDay.tabIndex = 0;
  nextDay.focus();
});

function dismissDatePickerOutside(event) {
  if (datePickerTrigger && !datePickerTrigger.parentElement.contains(event.target)) closeDatePicker();
}

document.addEventListener("click", dismissDatePickerOutside);
document.addEventListener("focusin", dismissDatePickerOutside);

$customRegional.addEventListener("change", () => {
  saveChange({ kind: "customOverrides", planningYear: state.planningYear, recordValue: $customRegional.checked });
});

$localRegionSource.addEventListener("change", () => {
  $importCustomHolidays.disabled = !$localRegionSource.value;
});

$importCustomHolidays.addEventListener("click", () => {
  const { planningYear, region } = state;
  const source = $localRegionSource.value;
  if (!source || source === region) return;
  const entries = regionalHolidayEntries(planningYear, source);
  if (entries.length === 0 || entries.length > MAX_CUSTOM_HOLIDAYS) return;
  if (state.customHolidays.some(isHolidayInCurrentYear) &&
      !window.confirm(`¿Reemplazar la lista de festivos personalizados de ${planningYear}?`)) return;
  const imported = entries
    .map(([iso, holiday]) => ({ iso, holidayName: holiday.name, fixed: true }));
  setHolidayError($customDate);
  saveChange({ kind: "import", planningYear, recordValue: imported });
});

function fillDayWeightForm(iso) {
  setDateControl($dayWeightDate, iso);
  $dayWeightValue.value = state.dayWeights[iso] ?? (isBookable(iso) ? dateWeight(iso) : "");
  $dayWeightError.textContent = "";
  $dayWeightDate.removeAttribute("aria-invalid");
  $dayWeightValue.removeAttribute("aria-invalid");
  $dayWeightValue.focus();
}

function resetDayWeightForm() {
  setDateControl($dayWeightDate, "");
  $dayWeightValue.value = "";
  $dayWeightError.textContent = "";
  $dayWeightDate.removeAttribute("aria-invalid");
  $dayWeightValue.removeAttribute("aria-invalid");
}

$dayWeightDate.addEventListener("click", () => openDatePicker($dayWeightDate));

document.getElementById("day-weight-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const iso = $dayWeightDate.value;
  if (!isVisibleCalendarDate(iso) || !isBookable(iso)) {
    $dayWeightError.textContent = "Elige un día laborable del calendario.";
    $dayWeightDate.setAttribute("aria-invalid", "true");
    $dayWeightDate.focus();
    return;
  }
  const weight = $dayWeightValue.valueAsNumber;
  if (!isValidDayWeight(weight)) {
    $dayWeightError.textContent = "Introduce un peso entre 0 y 1 con hasta tres decimales.";
    $dayWeightValue.setAttribute("aria-invalid", "true");
    $dayWeightValue.focus();
    return;
  }
  if (saveChange({ kind: "dayWeight", iso, recordValue: weight })) {
    resetDayWeightForm();
    $dayWeightsList.querySelector(`[data-edit-weight="${iso}"]`)?.focus();
  }
});

$dayWeightsList.addEventListener("click", (event) => {
  const edit = event.target.closest("button[data-edit-weight]");
  if (edit) {
    fillDayWeightForm(edit.dataset.editWeight);
    return;
  }
  const remove = event.target.closest("button.remove-button[data-iso]");
  if (!remove) return;
  const { iso } = remove.dataset;
  const row = remove.closest("tr");
  const neighbor = row.nextElementSibling || row.previousElementSibling;
  const nextIso = neighbor?.querySelector(".remove-button")?.dataset.iso;
  saveChange({ kind: "dayWeight", iso, recordValue: false });
  if ($dayWeightDate.value === iso) resetDayWeightForm();
  const nextRemove = nextIso && $dayWeightsList.querySelector(`[data-iso="${nextIso}"]`);
  (nextRemove || $dayWeightDate).focus();
});

function setHolidayError(dateControl, message = "", invalidDate = false) {
  const feedback = document.getElementById(dateControl.getAttribute("aria-describedby"));
  feedback.textContent = message;
  dateControl.setAttribute("aria-invalid", String(invalidDate));
}

function bindHolidayForm(formId, dateControl, nameControl, list, stateKey, limit) {
  const custom = stateKey === "customHolidays";
  const inScope = custom ? isHolidayInCurrentYear : isCurrentMunicipalHoliday;
  dateControl.addEventListener("click", () => openDatePicker(dateControl));
  document.getElementById(formId).addEventListener("submit", (event) => {
    event.preventDefault();
    const { planningYear } = state;
    const region = custom ? undefined : state.region;
    const iso = dateControl.value;
    const holidays = state[stateKey];
    if (!iso.startsWith(`${planningYear}-`)) {
      setHolidayError(dateControl, `Elige una fecha de ${planningYear}.`, true);
      return;
    }
    if (savedHolidayAt(holidays, iso, region)) {
      setHolidayError(dateControl, "Esta fecha ya está añadida a la lista.", true);
      return;
    }
    const reference = holidayForDate(iso, false);
    if (reference?.type === "national") {
      setHolidayError(dateControl, "Esta fecha ya es festivo nacional.", true);
      return;
    }
    if (!custom && reference?.type === "regional") {
      setHolidayError(dateControl, "Esta fecha ya es festivo autonómico de referencia.", true);
      return;
    }
    if (holidays.filter(inScope).length >= limit) {
      setHolidayError(dateControl, `La lista admite hasta ${limit} festivos ${custom ? "personalizados" : "municipales"}.`);
      return;
    }
    const holidayName = nameControl.value.trim() || "Festivo local";
    if (!saveChange({ kind: "holiday", holidayList: stateKey, iso, region, holidayName, recordValue: true })) {
      const message = savedHolidayAt(state[stateKey], iso, region)
        ? "Esta fecha ya está añadida a la lista."
        : `La lista admite hasta ${limit} festivos ${custom ? "personalizados" : "municipales"}.`;
      setHolidayError(dateControl, message);
      return;
    }
    setDateControl(dateControl, "");
    nameControl.value = "";
    setHolidayError(dateControl);
  });
  list.addEventListener("click", (event) => {
    const button = event.target.closest("button.remove-button[data-iso]");
    if (!button) return;
    const index = [...list.querySelectorAll("button.remove-button")].indexOf(button);
    const { iso } = button.dataset;
    const region = custom ? undefined : state.region;
    setHolidayError(dateControl);
    saveChange({ kind: "holiday", holidayList: stateKey, iso, region, recordValue: false });
    const remaining = list.querySelectorAll("button.remove-button");
    const nextFocus = remaining[index] || remaining[index - 1] || dateControl;
    nextFocus.focus({ preventScroll: true });
  });
}

bindHolidayForm("municipal-holiday-form", $localHolidayDate, $localHolidayName, $localHolidayList, "municipalHolidays", MAX_MUNICIPAL_HOLIDAYS);
bindHolidayForm("custom-holiday-form", $customDate, $customName, $customHolidayList, "customHolidays", MAX_CUSTOM_HOLIDAYS);

$carryoverUnits.addEventListener("keydown", (event) => {
  if (event.key === "ArrowUp" || event.key === "ArrowDown") event.preventDefault();
});

$carryoverUnits.addEventListener("change", () => {
  const planningYear = state.planningYear;
  const value = limitCarryover(Number($carryoverUnits.value) || 0);
  $carryoverUnits.value = value;
  saveChange({ kind: "carryoverUnits", planningYear, recordValue: value }, renderBalanceSummary);
});

function calendarDayButton(iso) {
  return $calendar.querySelector(`button[data-iso="${iso}"]`);
}

function setCalendarTabStop(button) {
  if (!button) return;
  const current = $calendar.querySelector('button[tabindex="0"]');
  if (current) current.tabIndex = -1;
  button.tabIndex = 0;
}

function nextEnabledCalendarDay(iso, step) {
  const date = parseISO(iso);
  while (true) {
    date.setDate(date.getDate() + step);
    const button = calendarDayButton(toISO(date.getFullYear(), date.getMonth(), date.getDate()));
    if (!button || !button.disabled) return button;
  }
}

$calendar.addEventListener("focusin", (e) => {
  if (e.target.matches("button[data-iso]:enabled")) setCalendarTabStop(e.target);
});

$calendar.addEventListener("keydown", (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
  if (!step || !e.target.matches("button[data-iso]:enabled")) return;
  e.preventDefault();
  nextEnabledCalendarDay(e.target.dataset.iso, step)?.focus();
});

function updateCalendarDay(button, selected) {
  const iso = button.dataset.iso;
  const hadFocus = document.activeElement === button;
  const wasTabStop = button.tabIndex === 0;
  button.outerHTML = renderDayCell(iso, Number(iso.slice(8)), selected);
  updateTodayHighlight();
  if (wasTabStop) {
    const replacement = calendarDayButton(iso);
    const tabStop = replacement.disabled
      ? nextEnabledCalendarDay(iso, 1) || nextEnabledCalendarDay(iso, -1)
      : replacement;
    setCalendarTabStop(tabStop);
    if (hadFocus) tabStop?.focus({ preventScroll: true });
  }
}

function saveDay(iso, isSelected) {
  saveChange({ kind: "days", dateList: [iso], recordValue: isSelected }, () => {
    const button = calendarDayButton(iso);
    if (button) updateCalendarDay(button, isSelected);
    renderSelection();
  });
}

$calendar.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-iso]:enabled");
  if (!btn) return;
  const iso = btn.dataset.iso;
  setCalendarTabStop(btn);
  saveDay(iso, !selectedDates(iso.slice(0, 4)).includes(iso));
});

$selectedDaysList.addEventListener("click", (e) => {
  const remove = e.target.closest("button.remove-button[data-iso]");
  if (!remove) return;
  const iso = remove.dataset.iso;
  const row = remove.closest("tr");
  const neighbor = row.nextElementSibling || row.previousElementSibling;
  const nextIso = neighbor?.querySelector("button.remove-button")?.dataset.iso;
  saveDay(iso, false);
  const nextRemove = nextIso && $selectedDaysList.querySelector(`button.remove-button[data-iso="${nextIso}"]`);
  (nextRemove || document.getElementById("selected-days-heading")).focus();
});

function updateWeightColors() {
  $calendar.classList.toggle("color-by-weight", $colorByWeight.checked);
  $weightLegend.hidden = !$colorByWeight.checked;
}

$colorByWeight.addEventListener("change", updateWeightColors);
window.addEventListener("pageshow", updateWeightColors);

const $downloadCalendarButton = document.getElementById("download-calendar-button");
const $calendarDownloadStatus = document.getElementById("calendar-download-status");
$downloadCalendarButton.addEventListener("click", async () => {
  $downloadCalendarButton.disabled = true;
  $calendarDownloadStatus.textContent = "";
  const filename = `calendario-${state.planningYear}.png`;
  try {
    const canvas = calendarImageCanvas();
    const png = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!png) throw new Error("No se pudo generar el PNG");
    const url = URL.createObjectURL(png);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch {
    $calendarDownloadStatus.textContent = "No se pudo descargar la imagen del calendario.";
  } finally {
    $downloadCalendarButton.disabled = false;
  }
});

$weightsButton.addEventListener("click", openWeightsDialog);
$closeWeightsButton.addEventListener("click", () => $weightsDialog.close());
$weightsDialog.addEventListener("close", () => $weightsButton.focus());
$weightsDialog.addEventListener("keydown", (e) => {
  if (e.key !== "Tab") return;
  const boundary = e.shiftKey ? $closeWeightsButton : $weightsContent;
  if (document.activeElement !== boundary) return;
  e.preventDefault();
  (e.shiftKey ? $weightsContent : $closeWeightsButton).focus();
});
$weightsDialog.addEventListener("click", (e) => {
  if (e.target !== $weightsDialog) return;
  const { left, right, top, bottom } = $weightsDialog.getBoundingClientRect();
  if (e.clientX < left || e.clientX > right || e.clientY < top || e.clientY > bottom) {
    $weightsDialog.close();
  }
});
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || !datePickerTrigger) return;
  e.preventDefault();
  closeDatePicker(true);
});

document.getElementById("clear-selection-button").addEventListener("click", () => {
  const dateList = daysChargedTo(state.planningYear);
  saveChange({ kind: "days", dateList, recordValue: false }, () => {
    renderCalendar();
    renderSelection();
  });
});

// ---- Init ----
loadState();
document.getElementById("app-version").textContent = `v${APP_VERSION}`;
$region.innerHTML = REGIONS.map((region) =>
  `<option value="${region}">${region}</option>`).join("");
$baseBalance.value = BASE_BALANCE;
$carryoverUnits.min = -MAX_CARRYOVER_UNITS;
$carryoverUnits.max = MAX_CARRYOVER_UNITS;
document.getElementById("carryover-limit").value = MAX_CARRYOVER_UNITS;
setDateControl($localHolidayDate, "");
setDateControl($customDate, "");
renderAll();
updateWeightColors();
refreshTodayAtMidnight();
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) updateTodayHighlight();
});
