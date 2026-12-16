const frame = document.getElementById("app");
const result = document.getElementById("result");
const prefix = "vacation-calculator:record:";
const storage = { "otro-proyecto": "intacto" };
let confirmed = false;
let confirmation = "";
let removalsBeforeFailure = Infinity;

Object.defineProperties(storage, {
  getItem: { value: (key) => storage[key] ?? null },
  setItem: { value: (key, value) => { storage[key] = String(value); } },
  removeItem: { value: (key) => {
    if (removalsBeforeFailure-- === 0) throw new DOMException("Cuota agotada", "QuotaExceededError");
    delete storage[key];
  } },
});

window.testProfile = {
  storage,
  confirm(message) {
    confirmation = message;
    return confirmed;
  },
};

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function store(identity, record) {
  storage.setItem(prefix + JSON.stringify(identity), JSON.stringify(record));
}

function waitFor(check) {
  return new Promise((resolve, reject) => {
    const start = performance.now();
    function poll() {
      if (check()) resolve();
      else if (performance.now() - start > 3000) reject(new Error("La operación no terminó a tiempo."));
      else setTimeout(poll, 20);
    }
    poll();
  });
}

try {
  const response = await fetch("../index.html");
  assert(response.ok, "No se pudo cargar la calculadora.");
  const base = new URL("../", location.href);
  const html = (await response.text()).replace("<head>", `<head><base href="${base}"><script>
    Object.defineProperty(window, "localStorage", { value: parent.testProfile.storage });
    window.confirm = parent.testProfile.confirm;
  </script>`);

  async function load() {
    const loaded = new Promise((resolve) => frame.addEventListener("load", resolve, { once: true }));
    frame.srcdoc = html;
    await loaded;
    const doc = frame.contentDocument;
    assert(doc.getElementById("planning-year").options.length, "La calculadora no se inició.");
    return (id) => doc.getElementById(id);
  }

  store(["planningYear"], { kind: "planningYear", planningYear: "2026" });
  const dates = ["2026-01-12", "2026-03-05", "2026-03-06", "2027-01-11"];
  for (const iso of dates) store(["day", iso], { kind: "day", iso, recordValue: true });
  store(["dayWeight", "2026-03-05"], { kind: "dayWeight", iso: "2026-03-05", recordValue: 0.5 });
  store(["carryoverUnits", "2026"], { kind: "carryoverUnits", planningYear: "2026", recordValue: 1 });
  store(["holiday", "customHolidays", "2027-02-02"], {
    kind: "holiday", holidayList: "customHolidays", iso: "2027-02-02", holidayName: "Festivo de prueba", recordValue: true,
  });

  let byId = await load();
  const summary = byId("balance-summary").textContent;
  assert(summary.includes("Saldo inicial25 ud") && summary.includes("Unidades usadas2,375 ud") &&
    summary.includes("1 unidad del saldo de 2025"), "El saldo, los pesos o el arrastre son incorrectos.");

  byId("profile-button").click();
  assert(byId("profile-last-modified").textContent === "Sin fecha registrada", "Debe indicarse que falta la fecha.");
  await waitFor(() => byId("profile-export").value);
  const originalCopy = byId("profile-export").value;
  const before = { ...storage };
  byId("clear-profile-button").click();
  assert(confirmation.includes("todos los años") && byId("profile-dialog").open, "Cancelar debe mantener abierto el diálogo.");
  assert(Object.entries(before).every(([key, value]) => storage.getItem(key) === value), "Cancelar cambió los datos.");

  confirmed = true;
  removalsBeforeFailure = 1;
  byId("clear-profile-button").click();
  assert(byId("profile-dialog").open && byId("profile-clear-status").textContent.includes("No se pudieron borrar"),
    "El error de guardado debe aparecer en el diálogo.");
  assert(Object.entries(before).every(([key, value]) => storage.getItem(key) === value), "El fallo dejó un borrado parcial.");
  assert(byId("balance-summary").textContent === summary, "El fallo alteró el saldo visible.");

  removalsBeforeFailure = Infinity;
  byId("clear-profile-button").click();
  assert(!byId("profile-dialog").open && byId("profile-result").textContent === "Datos locales borrados",
    "El borrado debe cerrar el diálogo e informar del resultado.");
  const personalRecords = Object.keys(before).filter((key) => key.startsWith(prefix) && key !== prefix + '["planningYear"]');
  assert(personalRecords.every((key) => storage.getItem(key) === null), "No se borraron todos los datos personales.");
  assert(storage.getItem("otro-proyecto") === "intacto", "El borrado afectó a otra clave.");
  byId = await load();
  assert(byId("carryover-units").value === "0" && byId("balance-summary").textContent.includes("Días escogidos0"),
    "El perfil inicial no se conservó al recargar.");

  byId("profile-button").click();
  assert(byId("profile-last-modified").querySelector("time")?.dateTime, "El borrado debe registrar la fecha.");
  byId("profile-import").value = originalCopy;
  byId("profile-import-form").requestSubmit();
  await waitFor(() => !byId("profile-dialog").open);
  assert(/Copia exportada con la versión \d+\.\d+\.\d+/.test(confirmation) &&
    confirmation.includes("Última modificación: Sin fecha registrada"),
    "La confirmación debe mostrar la versión y la ausencia de fecha de la copia.");
  assert(byId("balance-summary").textContent === summary, "La importación no restauró el saldo.");
  const app = frame.contentWindow;
  const pageFont = app.getComputedStyle(frame.contentDocument.body).fontFamily;
  assert(app.getComputedStyle(byId("profile-button")).fontFamily === pageFont &&
    app.getComputedStyle(byId("planning-year")).fontFamily === pageFont &&
    app.getComputedStyle(byId("carryover-units")).fontFamily === pageFont &&
    app.getComputedStyle(byId("profile-export")).fontFamily === "monospace", "Las fuentes de los controles son incorrectas.");

  result.textContent = "Correcto. Saldo, cancelación, reversión, borrado, importación y tipografía.";
  result.dataset.status = "passed";
} catch (error) {
  result.textContent = error.stack;
  result.dataset.status = "failed";
}
