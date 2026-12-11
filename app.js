"use strict";

// ---- Datos (data/calendars.js) ----
const MONTHS = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
const WEEKDAYS = ["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"];
const WEEKDAY_NAMES = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const FIRST_YEAR = 2026;
const MAX_MUNICIPAL_HOLIDAYS = 2;
const MAX_CUSTOM_HOLIDAYS = 6;
const TODAY = new Date().toISOString().slice(0, 10);

const HOLIDAY_TYPES = {
  national: { className: "national-holiday", label: "Festivo nacional" },
  regional: { className: "regional-holiday", label: "Festivo regional" },
  local: { className: "local", label: "Festivo local" },
};

const STORAGE_KEY = "vacation-calculator";

// ---- Estado ----
let state = {
  planningYear: String(FIRST_YEAR),
  region: "Comunidad de Madrid",
  customHolidays: [],           // calendario personalizado, por fecha y territorio
  municipalHolidays: [],        // festivos añadidos por fecha y territorio
  customOverrides: {},          // regiones con calendario personalizado, por año
  annualBalances: { "2026": 24, "2027": 24 },
  carryoverUnits: { "2026": 0, "2027": 0 },              // días arrastrados del año anterior (+/-)
  balanceStarts: { "2026": "2026-03-01", "2027": "2027-03-01" }, // desde aquí solo cuenta el saldo del año
  selections: { "2026": [], "2027": [] }, // fechas ISO por año
};

// ---- Utilidades ----
function parseISO(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function weekdayName(iso) {
  return WEEKDAY_NAMES[(parseISO(iso).getDay() + 6) % 7];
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
  return Math.max(FIRST_YEAR, new Date().getFullYear());
}

function isAvailableYear(year) {
  return Number.isInteger(year) && year >= FIRST_YEAR && year <= lastAvailableYear();
}

function isWeekendDay(iso) {
  const dayOfMonth = parseISO(iso).getDay();
  return dayOfMonth === 0 || dayOfMonth === 6;
}

function usesCustomHolidays(year) {
  return state.customOverrides[year]?.includes(state.region) ?? false;
}

// Las fechas extra usan los festivos de su propio año.
function holidayForDate(iso) {
  const year = iso.slice(0, 4);
  const official = CALENDARS[year]?.regions[state.region];
  const holiday = official?.[iso];
  if (holiday?.type === "national") return holiday;
  const fixed = !official && FIXED_NATIONAL_HOLIDAYS[iso.slice(5)];
  if (fixed) return { name: fixed, type: "national" };
  if (usesCustomHolidays(year)) {
    const custom = savedHolidayAt(state.customHolidays, iso);
    return custom && { name: custom.holidayName, type: "local" };
  }
  if (holiday) return holiday;
  const municipal = savedHolidayAt(state.municipalHolidays, iso);
  return municipal && { name: municipal.holidayName, type: "local" };
}

function savedHolidayAt(holidays, iso) {
  return holidays.find((holiday) => holiday.iso === iso && holiday.region === state.region);
}

function escapeHtml(text) {
  const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
  return text.replace(/[&<>"]/g, (character) => entities[character]);
}

function isBookable(iso) {
  return !isWeekendDay(iso) && !holidayForDate(iso);
}

function dateWeight(iso) {
  if (!isBookable(iso)) return 0;
  return SPECIAL_WEIGHTS[iso.slice(5)] ?? (parseISO(iso).getDay() === 5 ? FRIDAY_WEIGHT : 1);
}

// ---- Persistencia ----
function loadState() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    for (const key of Object.keys(state)) {
      state[key] = stored?.[key] ?? state[key];
    }
  } catch { /* estado por defecto */ }
  if (!REGIONS.includes(state.region)) state.region = DEFAULT_REGION;
  const savedYear = typeof state.planningYear === "string" ? Number(state.planningYear) : NaN;
  state.planningYear = String(isAvailableYear(savedYear) ? savedYear : lastAvailableYear());
}

function saveChange() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// ---- Render ----
const $planningYear = document.getElementById("planning-year");
const $region = document.getElementById("region");
const $baseBalance = document.getElementById("base-balance");
const $carryoverUnits = document.getElementById("carryover-units");
const $balanceStartDate = document.getElementById("balance-start");
const $localHolidayDate = document.getElementById("local-holiday-date");
const $localHolidayName = document.getElementById("local-holiday-name");
const $localHolidayButton = document.getElementById("add-local-holiday-button");
const $customDate = document.getElementById("custom-holiday-date");
const $customName = document.getElementById("custom-holiday-name");
const $addCustomHoliday = document.getElementById("add-custom-holiday");
const $localRegionSource = document.getElementById("local-region-source");
const $customRegional = document.getElementById("custom-regional");
const $customHolidayList = document.getElementById("custom-holidays-list");
const $localHolidayList = document.getElementById("local-holiday-list");
const $localHolidayCoverage = document.getElementById("local-holiday-coverage");
const $yearNotice = document.getElementById("year-notice");
const $calendar = document.getElementById("calendar");
const $legend = document.getElementById("legend");
const $balanceSummary = document.getElementById("balance-summary");
const $weightBreakdown = document.getElementById("weight-breakdown");
const $weightBreakdownRows = document.getElementById("weight-breakdown-rows");
const $selectedDaysList = document.getElementById("selected-days-list");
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

function isCurrentHoliday(holiday) {
  return holiday.region === state.region && holiday.iso.startsWith(`${state.planningYear}-`);
}

function renderLocalSources() {
  const sources = REGIONS.filter((region) => region !== state.region).filter((region) => {
    const count = regionalHolidayEntries(state.planningYear, region).length;
    return count > 0 && count <= MAX_CUSTOM_HOLIDAYS;
  });
  const available = sources.length > 0;
  const placeholder = available ? "Importar" : "Sin festivos para importar";
  $localRegionSource.innerHTML = `<option value="" selected disabled>${placeholder}</option>` + sources.map((region) =>
    `<option value="${region}">${region}</option>`,
  ).join("");
  $localRegionSource.disabled = !available;
}

function renderControls() {
  renderYearSelector();
  $region.innerHTML = REGIONS.map((region) =>
    `<option value="${region}">${region}</option>`).join("");
  $region.value = state.region;
  renderLocalSources();

  $baseBalance.value = state.annualBalances[state.planningYear] ?? 24;
  $carryoverUnits.value = state.carryoverUnits[state.planningYear] ?? 0;
  setDateControl($balanceStartDate, state.balanceStarts[state.planningYear] || `${state.planningYear}-03-01`);
  const pendingDate = $localHolidayDate.value;
  setDateControl($localHolidayDate, pendingDate.startsWith(`${state.planningYear}-`) ? pendingDate : "");
  const pendingCustomDate = $customDate.value;
  setDateControl($customDate, pendingCustomDate.startsWith(`${state.planningYear}-`) ? pendingCustomDate : "");
  const customCalendar = usesCustomHolidays(state.planningYear);
  $customRegional.checked = customCalendar;
  const cal = CALENDARS[state.planningYear];
  const source = cal?.regions[state.region] && cal.source;
  const officialScope = customCalendar ? "Festivos nacionales" : "Festivos nacionales y regionales";
  $yearNotice.innerHTML = source
    ? `${officialScope} según el <a href="${source}">calendario laboral oficial</a>.`
    : "Calendario provisional. La base oficial incluye los festivos nacionales de fecha fija.";
  $yearNotice.classList.toggle("warning", !source);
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
  $datePickerDays.innerHTML = html;
  const days = [...$datePickerDays.querySelectorAll("button:not(:disabled)")];
  const activeDay = days.find((day) => day.dataset.date === datePickerTrigger.value) || days[0];
  activeDay.tabIndex = 0;
  return activeDay;
}

function renderDatePickerMonth(year, month) {
  const monthNumber = String(month + 1).padStart(2, "0");
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  const lastDay = new Date(year, month + 1, 0).getDate();
  const previousLastDay = new Date(year, month, 0).getDate();
  const trailingDays = (7 - (offset + lastDay) % 7) % 7;

  let html = `<section class="date-picker-month"><h4>${MONTHS[month]}</h4><div class="grid">`;
  html += WEEKDAYS.map((day) => `<span class="weekday-header" aria-hidden="true">${day}</span>`).join("");
  for (let day = previousLastDay - offset + 1; day <= previousLastDay; day++) {
    html += `<span class="date-picker-outside" aria-hidden="true">${day}</span>`;
  }
  for (let day = 1; day <= lastDay; day++) {
    const iso = `${year}-${monthNumber}-${String(day).padStart(2, "0")}`;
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

function renderLegend() {
  $legend.innerHTML = `
    <div class="legend-row">
      <span><i class="legend-swatch national-holiday"></i> Nacional</span>
      <span><i class="legend-swatch regional"></i> ${state.region}</span>
      <span><i class="legend-swatch local"></i> Festivo local</span>
      <span><i class="legend-swatch selected"></i> Escogido</span>
    </div>
    <div class="carryover-info">
      <p>Antes de «Inicio del saldo», los días se cargan al año anterior.</p>
      <div class="legend-row">
        <span><i class="legend-swatch unlimited"></i> Sin límite hasta el 7/1</span>
        <span><i class="legend-swatch max-2"></i> Máx. 2 días del 8/1 al 28/2</span>
      </div>
    </div>
  `;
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

function renderCustomHolidays() {
  const sortedHolidays = state.customHolidays
    .filter(isCurrentHoliday)
    .sort((a, b) => a.iso.localeCompare(b.iso));
  const limitReached = sortedHolidays.length >= MAX_CUSTOM_HOLIDAYS;
  $customDate.disabled = $customName.disabled = $addCustomHoliday.disabled = limitReached;

  const official = CALENDARS[state.planningYear]?.regions[state.region];
  const isNationalDate = (iso) => official ? official[iso]?.type === "national" : Boolean(FIXED_NATIONAL_HOLIDAYS[iso.slice(5)]);
  const referenceHolidays = new Map(regionalHolidayEntries(state.planningYear, state.region));
  for (const { iso, holidayName } of state.municipalHolidays.filter(isCurrentHoliday)) {
    if (!isNationalDate(iso) && !referenceHolidays.has(iso)) referenceHolidays.set(iso, { name: holidayName });
  }
  const referenceDates = [...referenceHolidays.keys()].sort();
  const localDates = sortedHolidays.map((holiday) => holiday.iso).filter((iso) => !isNationalDate(iso));
  const matches = matchHolidayDates(localDates, referenceDates);
  $customHolidayList.innerHTML = sortedHolidays.map((f) => {
    const matchedDate = matches.get(f.iso);
    const date = formatDayMonth(f.iso);
    const match = matchedDate && matchedDate !== f.iso
      ? `<span class="regional-arrow" role="img" aria-label="reemplaza a">→</span>
        <span class="regional-match">${formatDayMonth(matchedDate)} · ${escapeHtml(referenceHolidays.get(matchedDate).name)}</span>`
      : "";
    return `
    <li>
      <button class="remove-button" type="button" title="Quitar" aria-label="Quitar el ${date}" data-iso="${f.iso}">✕</button>
      <span>${date} · ${escapeHtml(f.holidayName)}</span>
      ${match}
    </li>`;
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
  const holidays = state.municipalHolidays.filter(isCurrentHoliday);
  const limitReached = holidays.length >= MAX_MUNICIPAL_HOLIDAYS;
  $localHolidayDate.disabled = $localHolidayName.disabled = $localHolidayButton.disabled = limitReached;
  $localHolidayList.innerHTML = holidays
    .sort((a, b) => a.iso.localeCompare(b.iso)).map((holiday) => {
      const date = formatDayMonth(holiday.iso);
      return `<li>
        <button class="remove-button" type="button" title="Quitar" aria-label="Quitar el ${date}" data-iso="${holiday.iso}">✕</button>
        <span>${date} · ${escapeHtml(holiday.holidayName)}</span>
      </li>`;
    }).join("");
}

function renderDayCell(iso, dayOfMonth) {
  const dateYear = iso.slice(0, 4);
  const holiday = holidayForDate(iso);
  const yearSelection = new Set(state.selections[dateYear] || []);
  const startDate = state.balanceStarts[dateYear] || `${dateYear}-03-01`;

  let classes = "calendar-day";
  let title = "";
  if (holiday) {
    const type = HOLIDAY_TYPES[holiday.type];
    classes += ` ${type.className}`;
    title = `${type.label} · ${holiday.name}`;
  } else if (isWeekendDay(iso)) {
    classes += " weekend";
  } else {
    classes += " bookable";
    title = `Peso: ${fmtNum(dateWeight(iso))} ud`;
    // Días antes del "inicio del saldo": cargo al saldo del año anterior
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

  if (yearSelection.has(iso)) {
    classes += " selected";
    title = `Escogido · ${fmtNum(dateWeight(iso))} ud`;
  }

  if (iso === TODAY) classes += " today";

  const disabled = holiday || isWeekendDay(iso) ? "disabled" : "";
  return `<button class="${classes}" data-iso="${iso}" title="${escapeHtml(title)}" ${disabled}><span class="day-number">${dayOfMonth}</span></button>`;
}

function renderMonth(monthIndex, planningYear) {
  let html = `<div class="month"><h4>${MONTHS[monthIndex]}</h4><div class="grid">`;
  html += WEEKDAYS.map((d) => `<span class="weekday-header">${d}</span>`).join("");

  const offset = (new Date(planningYear, monthIndex, 1).getDay() + 6) % 7; // lunes primero
  const daysInMonth = new Date(planningYear, monthIndex + 1, 0).getDate();

  // Días finales del mes anterior
  const daysInPreviousMonth = new Date(planningYear, monthIndex, 0).getDate();
  for (let i = 0; i < offset; i++) {
    const dayOfMonth = daysInPreviousMonth - offset + 1 + i;
    html += `<span class="calendar-day outside-month"><span class="day-number">${dayOfMonth}</span></span>`;
  }

  // Días del mes
  for (let dayOfMonth = 1; dayOfMonth <= daysInMonth; dayOfMonth++) {
    const iso = `${planningYear}-${String(monthIndex + 1).padStart(2, "0")}-${String(dayOfMonth).padStart(2, "0")}`;
    html += renderDayCell(iso, dayOfMonth);
  }

  // Relleno con los primeros días del mes siguiente
  const cellCount = offset + daysInMonth;
  const trailingCellCount = (7 - (cellCount % 7)) % 7;
  for (let i = 1; i <= trailingCellCount; i++) {
    html += `<span class="calendar-day outside-month"><span class="day-number">${i}</span></span>`;
  }

  html += `</div></div>`;
  return html;
}

function renderPreviewHeading(year) {
  const balanceStart = state.balanceStarts[year] || `${year}-03-01`;
  const carryover = balanceStart > `${year}-01-01`
    ? `<span class="year-charge" title="Los días anteriores al inicio del saldo de ${year} se cargan a ${year - 1}.">Cargo a ${year - 1}</span>`
    : "";
  const note = CALENDARS[year]?.regions[state.region] ? "" : '<span class="year-note">Calendario provisional</span>';
  return `<h3 class="calendar-year">${year}${carryover}${note}</h3>`;
}

function renderCalendar() {
  const planningYear = Number(state.planningYear);
  const nextYear = planningYear + 1;
  let html = `<h3 class="calendar-year">${planningYear}</h3>`;

  for (let monthIndex = 0; monthIndex < 12; monthIndex++) {
    html += renderMonth(monthIndex, planningYear);
  }

  // Enero y febrero del año siguiente se planifican desde el calendario actual
  html += renderPreviewHeading(nextYear);
  html += renderMonth(0, nextYear);
  html += renderMonth(1, nextYear);

  $calendar.innerHTML = html;
}

function selectedDates(year) {
  return (state.selections[year] || []).filter((iso) => iso.startsWith(`${year}-`));
}

function daysChargedTo(year) {
  const balanceStart = state.balanceStarts[year] || `${year}-03-01`;
  const nextYear = Number(year) + 1;
  const nextBalanceStart = state.balanceStarts[nextYear] || `${nextYear}-03-01`;
  return selectedDates(year).filter((iso) => iso >= balanceStart)
    .concat(selectedDates(nextYear).filter((iso) => iso < nextBalanceStart));
}

function renderBalanceSummary() {
  const startDate = state.balanceStarts[state.planningYear] || `${state.planningYear}-03-01`;
  const previousBalanceUsed = selectedDates(state.planningYear).filter((iso) => iso < startDate)
    .reduce((acc, iso) => acc + dateWeight(iso), 0);
  const chargedDays = daysChargedTo(state.planningYear);
  const countsByWeight = new Map();
  let balanceUsed = 0;
  for (const iso of chargedDays) {
    const weight = dateWeight(iso);
    balanceUsed += weight;
    countsByWeight.set(weight, (countsByWeight.get(weight) ?? 0) + 1);
  }
  const annualBalance = state.annualBalances[state.planningYear] ?? 24;
  const carryoverUnits = state.carryoverUnits[state.planningYear] ?? 0;
  // El cargo al año anterior consume como máximo el arrastre positivo.
  const remainingCarryover = carryoverUnits - Math.min(previousBalanceUsed, Math.max(carryoverUnits, 0));
  const balanceRemaining = annualBalance + remainingCarryover - balanceUsed;
  const remainingClass = balanceRemaining < 0 ? "negative" : "ok";

  // Validaciones del arrastre del año anterior
  const notices = [];
  if (previousBalanceUsed > 0) {
    const units = previousBalanceUsed === 1 ? "1 unidad" : `${fmtNum(previousBalanceUsed)} unidades`;
    notices.push(`<div><span class="balance-info">Este año disfrutas de ${units} del saldo de ${state.planningYear - 1}</span></div>`);
  }
  const visibleYear = Number(state.planningYear);
  const exceedsCarryoverLimit = [visibleYear, visibleYear + 1].some((year) => {
    const balanceStart = state.balanceStarts[year] || `${year}-03-01`;
    const count = selectedDates(year).filter(
      (iso) => iso >= `${year}-01-08` && iso <= `${year}-02-28` && iso < balanceStart && isBookable(iso),
    ).length;
    return count > 2;
  });
  if (exceedsCarryoverLimit) {
    notices.push(`<div><span class="negative">${uiIcon("warning")} Violación de la regla de 2 días antes del 28/2</span></div>`);
  }
  if (startDate > `${state.planningYear}-03-01`) {
    notices.push(`<div><span></span><span class="negative">${uiIcon("warning")} El inicio del saldo no puede ser posterior al 1/3 (regla de los 2 días)</span></div>`);
  }

  $balanceSummary.innerHTML = `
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

function renderSelectedDays() {
  const yearSelection = daysChargedTo(state.planningYear).sort();
  if (yearSelection.length === 0) {
    $selectedDaysList.innerHTML = '<tr><td class="empty-state" colspan="4">Todavía no hay días escogidos con cargo a este saldo.</td></tr>';
    return;
  }
  $selectedDaysList.innerHTML = yearSelection.map((iso) => {
    const weight = dateWeight(iso);
    const date = formatDate(iso);
    return `<tr class="${weightRowClass(weight, !isBookable(iso))}">
      <td class="badge-cell"><span class="day-badge">${weekdayName(iso)}</span></td>
      <td class="date-cell"><time datetime="${iso}">${date}</time></td>
      <td class="weight-cell">${fmtNum(weight)} ud</td>
      <td class="remove"><button class="remove-button" type="button" aria-label="Quitar el ${date}" data-iso="${iso}">✕</button></td>
    </tr>`;
  }).join("");
}

function renderAll() {
  renderControls();
  renderLegend();
  renderCalendar();
  renderBalanceSummary();
  renderSelectedDays();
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
      const iso = `${planningYear}-${String(monthIndex + 1).padStart(2, "0")}-${String(dayOfMonth).padStart(2, "0")}`;
      if (isWeekendDay(iso)) continue;
      const holiday = holidayForDate(iso);
      const description = holiday ? escapeHtml(holiday.name) : "";
      const icon = holiday?.type === "local" ? `${uiIcon("pin")} ` : "";
      const dayWeight = dateWeight(iso);
      const circleClass = holiday ? HOLIDAY_TYPES[holiday.type].className : "";
      html += `<tr class="${weightRowClass(dayWeight, Boolean(description))}">` +
        `<td class="badge-cell"><span class="day-badge ${circleClass}">${weekdayName(iso)}</span></td>` +
        `<td class="date-cell">${formatDate(iso)}</td><td class="description-cell">${icon}${description}</td><td class="weight-cell">${fmtNum(dayWeight)}</td></tr>`;
    }
    html += `</tbody></table>`;
  }
  $weightsContent.innerHTML = html;
}

function openWeightsDialog() {
  $weightsTitle.textContent = `Pesos ${state.planningYear} · ${state.region}`;
  renderWeights();
  $weightsDialog.classList.remove("is-hidden");
}

function closeWeightsDialog() {
  $weightsDialog.classList.add("is-hidden");
}

// ---- Eventos ----
function resetHolidayDrafts() {
  closeDatePicker();
  setDateControl($localHolidayDate, "");
  setDateControl($customDate, "");
  $localHolidayName.value = $customName.value = "";
}

$planningYear.addEventListener("focus", renderYearSelector);
$planningYear.addEventListener("change", () => {
  if (!isAvailableYear(Number($planningYear.value))) {
    renderYearSelector();
    return;
  }
  resetHolidayDrafts();
  state.planningYear = $planningYear.value;
  state.selections[state.planningYear] ??= [];
  saveChange();
  renderAll();
});

$region.addEventListener("change", () => {
  state.region = $region.value;
  resetHolidayDrafts();
  saveChange();
  renderAll();
});

$balanceStartDate.addEventListener("click", () => openDatePicker($balanceStartDate));

$datePickerDays.addEventListener("click", (event) => {
  const iso = event.target.closest("button[data-date]")?.dataset.date;
  if (!iso) return;
  const control = datePickerTrigger;
  setDateControl(control, iso);
  closeDatePicker(true);
  if (control === $balanceStartDate) {
    state.balanceStarts[state.planningYear] = iso;
    saveChange();
    renderAll();
  }
});

$datePickerDays.addEventListener("keydown", (event) => {
  const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key];
  const iso = event.target.dataset.date;
  if (!step || !iso) return;
  event.preventDefault();
  const nextDate = parseISO(iso);
  nextDate.setDate(nextDate.getDate() + step);
  const month = String(nextDate.getMonth() + 1).padStart(2, "0");
  const day = String(nextDate.getDate()).padStart(2, "0");
  const nextIso = `${nextDate.getFullYear()}-${month}-${day}`;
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
  const regions = new Set(state.customOverrides[state.planningYear] || []);
  if ($customRegional.checked) regions.add(state.region);
  else regions.delete(state.region);
  state.customOverrides[state.planningYear] = [...regions];
  saveChange();
  renderAll();
});

$localRegionSource.addEventListener("change", () => {
  const source = $localRegionSource.value;
  if (!source || source === state.region) return;
  const entries = regionalHolidayEntries(state.planningYear, source);
  if (entries.length === 0 || entries.length > MAX_CUSTOM_HOLIDAYS) return;
  const imported = entries
    .map(([iso, holiday]) => ({ iso, holidayName: holiday.name, region: state.region }));
  state.customHolidays = state.customHolidays.filter((holiday) => !isCurrentHoliday(holiday)).concat(imported);
  saveChange();
  renderAll();
});

function bindHolidayForm(formId, dateControl, nameControl, list, stateKey, limit) {
  dateControl.addEventListener("click", () => openDatePicker(dateControl));
  document.getElementById(formId).addEventListener("submit", (event) => {
    event.preventDefault();
    const iso = dateControl.value;
    const holidays = state[stateKey];
    if (!iso.startsWith(`${state.planningYear}-`) || holidays.filter(isCurrentHoliday).length >= limit || savedHolidayAt(holidays, iso)) return;
    holidays.push({ iso, holidayName: nameControl.value.trim() || "Festivo local", region: state.region });
    setDateControl(dateControl, "");
    nameControl.value = "";
    saveChange();
    renderAll();
  });
  list.addEventListener("click", (event) => {
    const button = event.target.closest("button.remove-button[data-iso]");
    if (!button) return;
    state[stateKey] = state[stateKey].filter((holiday) =>
      holiday.iso !== button.dataset.iso || holiday.region !== state.region,
    );
    saveChange();
    renderAll();
  });
}

bindHolidayForm("municipal-holiday-form", $localHolidayDate, $localHolidayName, $localHolidayList, "municipalHolidays", MAX_MUNICIPAL_HOLIDAYS);
bindHolidayForm("custom-holiday-form", $customDate, $customName, $customHolidayList, "customHolidays", MAX_CUSTOM_HOLIDAYS);

$baseBalance.addEventListener("change", () => {
  state.annualBalances[state.planningYear] = parseFloat($baseBalance.value) || 0;
  saveChange();
  renderBalanceSummary();
});

$carryoverUnits.addEventListener("change", () => {
  state.carryoverUnits[state.planningYear] = parseFloat($carryoverUnits.value) || 0;
  saveChange();
  renderBalanceSummary();
});

$calendar.addEventListener("click", (e) => {
  const btn = e.target.closest(".calendar-day");
  const iso = btn?.dataset?.iso;
  if (!iso || !isBookable(iso)) return;
  // La selección pertenece al año del día (los meses extra del año siguiente
  // se guardan en la selección de ese año)
  const dateYear = iso.slice(0, 4);
  state.selections[dateYear] ??= [];
  const yearSelection = state.selections[dateYear];
  const i = yearSelection.indexOf(iso);
  if (i >= 0) yearSelection.splice(i, 1); else yearSelection.push(iso);
  saveChange();
  renderCalendar();
  renderLegend();
  renderBalanceSummary();
  renderSelectedDays();
});

$selectedDaysList.addEventListener("click", (e) => {
  if (!e.target.classList.contains("remove-button")) return;
  const iso = e.target.dataset.iso;
  const yearSelection = state.selections[iso.slice(0, 4)] || [];
  const i = yearSelection.indexOf(iso);
  if (i < 0) return;
  yearSelection.splice(i, 1);
  saveChange();
  renderCalendar();
  renderBalanceSummary();
  renderSelectedDays();
});

$weightsButton.addEventListener("click", openWeightsDialog);
$closeWeightsButton.addEventListener("click", closeWeightsDialog);
$weightsDialog.addEventListener("click", (e) => {
  if (e.target === $weightsDialog) closeWeightsDialog(); // clic fuera de la caja
});
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (datePickerTrigger) {
    e.preventDefault();
    closeDatePicker(true);
  } else if (!$weightsDialog.classList.contains("is-hidden")) {
    closeWeightsDialog();
  }
});

document.getElementById("clear-selection-button").addEventListener("click", () => {
  // Limpia los años visibles: el actual y el siguiente (meses extra)
  state.selections[state.planningYear] = [];
  state.selections[String(Number(state.planningYear) + 1)] = [];
  saveChange();
  renderAll();
});

// ---- Init ----
loadState();
renderAll();
