// ══════════════════════════════════════════
// NOVYRA STATE MANAGEMENT, CURRENCY & THEMES
// ══════════════════════════════════════════

let gastos = [], categorias = [], presupuesto = {}, recurrentes = [], meta = { ahorro: 0, ingreso: 0 };

// Exposición reactiva en window para total interoperabilidad con NOVI AI, Predictor y Servicios
try {
  Object.defineProperty(window, "gastos", {
    get: () => gastos,
    set: (v) => { gastos = Array.isArray(v) ? v : []; },
    configurable: true,
    enumerable: true
  });
  Object.defineProperty(window, "presupuesto", {
    get: () => presupuesto,
    set: (v) => { presupuesto = v; },
    configurable: true,
    enumerable: true
  });
  Object.defineProperty(window, "categorias", {
    get: () => categorias,
    set: (v) => { categorias = v; },
    configurable: true,
    enumerable: true
  });
  Object.defineProperty(window, "meta", {
    get: () => meta,
    set: (v) => { meta = v; },
    configurable: true,
    enumerable: true
  });
  Object.defineProperty(window, "recurrentes", {
    get: () => recurrentes,
    set: (v) => { recurrentes = v; },
    configurable: true,
    enumerable: true
  });
} catch (e) {
  window.gastos = gastos;
  window.presupuesto = presupuesto;
  window.categorias = categorias;
  window.meta = meta;
  window.recurrentes = recurrentes;
}

let recordatoriosCal = {};
let idioma = localStorage.getItem("idioma") || "es";
let moneda = localStorage.getItem("moneda") || "COP";
let tema = localStorage.getItem("tema") || "dark";
let tasas = JSON.parse(localStorage.getItem("tasas") || '{"USD":0.00025,"EUR":0.00023,"MXN":0.0043,"CLP":0.24,"ARS":0.26,"PEN":0.00094,"BRL":0.0014,"GBP":0.00020}');
let ordenHistorial = "fecha";
let editandoId = null, chart = null, chart6 = null, fechaActual = new Date(), startX = 0;
let LocalNotifications = null, notifDisponibles = false;
let tutorialPaso = 0, diaSeleccionado = null, etiquetaSel = "", fotoTempBase64 = null;

const MINFO = {
  COP: { sym: "$", loc: "es-CO", dec: 0 },
  USD: { sym: "US$", loc: "en-US", dec: 2 },
  EUR: { sym: "€", loc: "de-DE", dec: 2 },
  MXN: { sym: "MX$", loc: "es-MX", dec: 2 },
  CLP: { sym: "CLP$", loc: "es-CL", dec: 0 },
  ARS: { sym: "ARS$", loc: "es-AR", dec: 2 },
  PEN: { sym: "S/", loc: "es-PE", dec: 2 },
  BRL: { sym: "R$", loc: "pt-BR", dec: 2 },
  GBP: { sym: "£", loc: "en-GB", dec: 2 }
};
const COLORS = ["#22c55e", "#3b82f6", "#f59e0b", "#ef4444", "#a855f7", "#06b6d4", "#ec4899", "#84cc16", "#f97316", "#14b8a6"];

function guardarTodoElEstado() {
  try {
    localStorage.setItem(claveP("gastos"), JSON.stringify(gastos));
    localStorage.setItem(claveP("categorias"), JSON.stringify(categorias));
    localStorage.setItem(claveP("presupuesto"), JSON.stringify(presupuesto));
    localStorage.setItem(claveP("recurrentes"), JSON.stringify(recurrentes));
    localStorage.setItem(claveP("meta"), JSON.stringify(meta));
    localStorage.setItem(claveP("recordatoriosCal"), JSON.stringify(recordatoriosCal));

    if (typeof _aesKey !== "undefined" && _aesKey && typeof guardarDatosEncriptados === "function") {
      guardarDatosEncriptados(_aesKey);
    }
  } catch (e) {
    console.error("Error guardando datos:", e);
  }
}

let driveDebounceTimer = null;
function subirBackupDriveDebounced() {
  if (localStorage.getItem("driveConectado") !== "true") return;
  if (typeof window.notificarCambioYBackupDrive === "function") {
    window.notificarCambioYBackupDrive();
    return;
  }
  if (driveDebounceTimer) clearTimeout(driveDebounceTimer);
  driveDebounceTimer = setTimeout(() => {
    if (typeof subirBackupDrive === "function") {
      subirBackupDrive(false).catch(e => console.warn("Drive debounced backup:", e));
    }
  }, 1500);
}

const guardar = () => {
  guardarTodoElEstado();
  try {
    if (localStorage.getItem("driveConectado") === "true") {
      subirBackupDriveDebounced();
    }
    if (typeof sincronizarWidget === "function") sincronizarWidget();
  } catch (e) {}
};

const mesHoy = () => new Date().getMonth();
const anioHoy = () => new Date().getFullYear();

function toast(msg, type = "success") {
  let el = document.getElementById("toast");
  if (!el) return;
  el.className = type === "error" ? "show error" : type === "warn" ? "show warn" : "show";
  el.innerText = msg; clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove("show", "error", "warn"), 2800);
}
let modoIncognito = localStorage.getItem("modoIncognito") === "true";

function actualizarIconoIncognito() {
  let btn = document.getElementById("btnModoIncognito");
  if (!btn) return;
  const svgHtml = modoIncognito
    ? `<svg fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="#ef4444" style="width:17px;height:17px;transition:transform 0.2s ease, stroke 0.2s ease;"><path stroke-linecap="round" stroke-linejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" /></svg>`
    : `<svg fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="var(--verde)" style="width:17px;height:17px;transition:transform 0.2s ease, stroke 0.2s ease;"><path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" /><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>`;

  if (btn.classList.contains("header-tool-item")) {
    const isEn = (typeof idioma !== "undefined" ? idioma : "es") === "en";
    const lbl = modoIncognito
      ? (isEn ? "Show Balances" : "Mostrar Saldos")
      : (isEn ? "Privacy Mode" : "Modo Privacidad");
    btn.innerHTML = `<span class="tool-item-icon">${svgHtml}</span><span class="tool-item-label">${lbl}</span>`;
  } else {
    btn.innerHTML = svgHtml;
  }
}

function toggleModoIncognito() {
  modoIncognito = !modoIncognito;
  localStorage.setItem("modoIncognito", String(modoIncognito));
  if (window.Android && typeof window.Android.activarPantallaPrivacidad === "function") {
    window.Android.activarPantallaPrivacidad(modoIncognito);
  }
  actualizarIconoIncognito();
  if (typeof mostrar === "function") mostrar();
  if (typeof renderCuentas === "function") renderCuentas();
  if (typeof renderFinanzas === "function") renderFinanzas();
  if (typeof renderConfigPin === "function") renderConfigPin();
  if (typeof renderConfigBio === "function") renderConfigBio();
  toast(modoIncognito ? (idioma === "es" ? "🙈 Modo Incógnito activado (Pantalla Segura)" : "Privacy mode on") : (idioma === "es" ? "👁️ Saldos visibles" : "Balances visible"));
}

document.addEventListener("DOMContentLoaded", actualizarIconoIncognito);

function fmtMoneda(cop, forceShow = false) {
  if (modoIncognito && !forceShow) {
    const m = MINFO[moneda] || { sym: "$" };
    return m.sym + " ••••••";
  }
  let v;
  if (moneda === "COP") {
    v = cop;
  } else {
    const tasa = tasas[moneda];
    if (!tasa) return "—";
    v = cop * tasa;
  }
  const m = MINFO[moneda];
  v = Math.round(v * Math.pow(10, m.dec)) / Math.pow(10, m.dec);
  return m.sym + " " + v.toLocaleString(m.loc, {
    minimumFractionDigits: m.dec,
    maximumFractionDigits: m.dec
  });
}
function toCOP(v) {
  if (moneda === "COP") return v;
  const tasa = tasas[moneda];
  if (!tasa) return v;
  return Math.round(v / tasa);
}

// ══ PALETAS DE COLOR ══
const PALETAS = {
  verde: { nombre: "Verde", color: "#1ea84e", clase: "" },
  azul: { nombre: "Azul", color: "#2563eb", clase: "paleta-azul" },
  morado: { nombre: "Morado", color: "#7c3aed", clase: "paleta-morado" },
  naranja: { nombre: "Naranja", color: "#ea580c", clase: "paleta-naranja" },
  teal: { nombre: "Teal", color: "#0e9e8e", clase: "paleta-teal" }
};

let paleta = localStorage.getItem("paleta") || "verde";

function aplicarPaleta(p) {
  paleta = p;
  localStorage.setItem("paleta", p);
  Object.values(PALETAS).forEach(pal => {
    if (pal.clase) document.body.classList.remove(pal.clase);
  });
  if (PALETAS[p] && PALETAS[p].clase) document.body.classList.add(PALETAS[p].clase);
  renderConfigPaleta();
}

function renderConfigPaleta() {
  const cont = document.getElementById("configPaletaContenido");
  if (!cont) return;
  cont.innerHTML = `
<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px;">
${Object.entries(PALETAS).map(([key, pal]) => `
  <div onclick="aplicarPaleta('${key}')" style="
    width:42px;height:42px;border-radius:50%;
    background:${pal.color};
    cursor:pointer;
    border:3px solid ${paleta === key ? '#ffffff' : 'transparent'};
    box-shadow:${paleta === key ? '0 0 0 2px ' + pal.color : 'none'};
    transition:all .2s;
    display:flex;align-items:center;justify-content:center;
  ">
    ${paleta === key ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>' : ''}
  </div>
`).join('')}
</div>
<div style="font-size:11px;color:var(--hint);margin-top:8px;">
${(PALETAS[paleta] && PALETAS[paleta].nombre) || 'Verde'}
</div>
`;
}

function obGoTo(paso) {
  const stepIdx = Math.max(0, Math.min(1, Number(paso) || 0));
  document.querySelectorAll(".ob-step").forEach(s => s.classList.remove("activo"));
  const obEl = document.getElementById("ob-" + stepIdx);
  if (obEl) {
    obEl.classList.add("activo");
    obEl.querySelectorAll(".ob-dot").forEach((d, idx) => {
      d.classList.toggle("activo", idx === stepIdx);
    });
  }
}

function obSelMoneda(m, silent) {
  if (!m) return;
  moneda = m;
  if (typeof obMonedaEleg !== "undefined") obMonedaEleg = m;
  window.obMonedaEleg = m;
  localStorage.setItem("moneda", m);
  ["COP", "USD", "MXN"].forEach(code => {
    const card = document.getElementById("ob-" + code.toLowerCase());
    if (card) card.classList.toggle("sel", code === m);
    const opt = document.getElementById("opt-" + code);
    if (opt) opt.classList.toggle("sel", code === m);
  });
  let sym = document.getElementById("monedaSym");
  if (sym && MINFO[m]) sym.innerText = MINFO[m].sym;
  if (!silent && typeof mostrar === "function") {
    mostrar();
  }
}

function obSelModoEspacio(presetKey) {
  if (!presetKey) return;
  ["minimalista", "estandar", "pro"].forEach(k => {
    const el = document.getElementById("ob-mode-" + k);
    if (el) el.classList.toggle("sel", k === presetKey);
  });
  if (window.NovyraExtensions && typeof window.NovyraExtensions.applyPreset === "function") {
    window.NovyraExtensions.applyPreset(presetKey, true);
  }
}
window.obGoTo = obGoTo;
window.obSelMoneda = obSelMoneda;
window.obSelModoEspacio = obSelModoEspacio;

function aplicarTema() {
  let esC = tema === "light";
  document.body.classList.toggle("light", esC);
  document.body.classList.toggle("claro", esC);
  let track = document.getElementById("temaTrack"), icono = document.getElementById("temaIcono"), label = document.getElementById("temaLabel");
  if (track) track.classList.toggle("on", !esC);
  if (icono) {
    icono.innerHTML = esC
      ? (typeof window.svgIcon === "function" ? window.svgIcon("sun", 18) : "")
      : (typeof window.svgIcon === "function" ? window.svgIcon("moon", 18) : "");
  }
  if (label && typeof T === "function") label.innerText = esC ? T("temaClaro") : T("temaOscuro");
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute("content", esC ? "#f1f5f9" : "#020617");
  if (typeof aplicarPaleta === "function" && typeof paleta !== "undefined") {
    aplicarPaleta(paleta);
  }
}
function toggleTema() { tema = tema === "dark" ? "light" : "dark"; localStorage.setItem("tema", tema); aplicarTema(); toast(T("tTemaOk")); }

async function cargarTasas() {
  try {
    let r = await fetch("https://open.er-api.com/v6/latest/USD").catch(() => null);
    if (r && r.ok) {
      let d = await r.json();
      if (d && d.rates && d.rates.COP) {
        tasas = {
          USD: 1 / d.rates.COP,
          MXN: (d.rates.MXN || 17.15) / d.rates.COP
        };
        localStorage.setItem("tasas", JSON.stringify(tasas));
        renderTasas(false);
        return;
      }
    }
    let r2 = await fetch("https://api.frankfurter.app/latest?from=USD&to=COP,MXN").catch(() => null);
    if (r2 && r2.ok) {
      let d2 = await r2.json();
      if (d2 && d2.rates && d2.rates.COP) {
        tasas = {
          USD: 1 / d2.rates.COP,
          MXN: (d2.rates.MXN || 17.15) / d2.rates.COP
        };
        localStorage.setItem("tasas", JSON.stringify(tasas));
        renderTasas(false);
        return;
      }
    }
  } catch (e) {}
  renderTasas(true);
}
function renderTasas(fallback) {
  let box = document.getElementById("tasaBox"); if (!box) return;

  const rateUsdCop = tasas.USD ? +(1 / tasas.USD).toFixed(2) : 3180.15;
  const rateMxnCop = tasas.MXN ? +(1 / tasas.MXN).toFixed(2) : 185.38;
  const rateUsdMxn = (tasas.USD && tasas.MXN) ? +(tasas.MXN / tasas.USD).toFixed(2) : 17.15;
  const rateMxnUsd = (tasas.USD && tasas.MXN) ? +(tasas.USD / tasas.MXN).toFixed(4) : 0.0583;

  let htmlRows = "";
  if (moneda === "COP") {
    htmlRows = `
<div class="tasa-row"><span class="tasa-key">USD · 1 Dólar →</span><span class="tasa-val">$${rateUsdCop.toLocaleString("es-CO")} COP</span></div>
<div class="tasa-row"><span class="tasa-key">MXN · 1 Peso →</span><span class="tasa-val">$${rateMxnCop.toLocaleString("es-CO")} COP</span></div>`;
  } else if (moneda === "USD") {
    htmlRows = `
<div class="tasa-row"><span class="tasa-key">COP · 1 USD →</span><span class="tasa-val">$${rateUsdCop.toLocaleString("es-CO")} COP</span></div>
<div class="tasa-row"><span class="tasa-key">MXN · 1 USD →</span><span class="tasa-val">$${rateUsdMxn.toLocaleString("es-MX")} MXN</span></div>`;
  } else if (moneda === "MXN") {
    htmlRows = `
<div class="tasa-row"><span class="tasa-key">COP · 1 MXN →</span><span class="tasa-val">$${rateMxnCop.toLocaleString("es-CO")} COP</span></div>
<div class="tasa-row"><span class="tasa-key">USD · 1 MXN →</span><span class="tasa-val">$${rateMxnUsd} USD</span></div>`;
  }

  let note = fallback
    ? `<div class="tasa-nota" style="display:flex;align-items:center;gap:6px;">${typeof window.svgIcon === "function" ? window.svgIcon("alert", 13) : ""}<span>${T("tasaFallback")}</span></div>`
    : `<div class="tasa-nota" style="display:flex;align-items:center;gap:6px;color:var(--verde);">${typeof window.svgIcon === "function" ? window.svgIcon("check", 13) : ""}<span>${T("tasasTitle")}</span></div>`;
  box.innerHTML = `<div class="tasa-row"><span class="tasa-key">${T("monedaActual")}</span><span class="tasa-val" style="color:var(--verde);font-weight:700;">${moneda}</span></div>
${htmlRows}
${note}`;
}

const T = (k, ...a) => { let v = TR[idioma][k]; return typeof v === "function" ? v(...a) : (v !== undefined && v !== null ? v : k); };

function aplicarIdioma() {
  const M = {
    "L-h-metas": "hMetas",
    "NL-metas": "navMetas",
    "L-nuevaMetaTitle": "nuevaMetaTitle",
    "L-metaEmojiLabel": "metaEmojiLabel",
    "L-btnAgregarMeta": "btnAgregarMeta",
    "L-btnAbonar": "btnAbonar",
    "L-btnCancelar": "btnCancelar",
    "L-sub": "sub", "L-h-registro": "hRegistro", "L-h-resumen": "hResumen", "L-h-meta": "hMeta",
    "L-h-historial": "hHistorial", "L-h-pres": "hPres", "L-h-rec": "hRec", "L-h-grafica": "hGrafica",
    "L-h-grafica6": "hGrafica6",
    "L-h-cal": "hCal", "L-h-config": "hConfig", "L-h-trends": "hTrends", "L-h-cattrend": "hCatTrend",
    "L-h-perfiles": "hPerfiles", "L-h-deudas": "hDeudas", "L-h-racha": "hRacha",
    "L-h-perfilesSec": "hPerfilesSec", "L-perfilesDescSec": "perfilesDescSec",
    "L-crearPerfilTitleSec": "crearPerfilTitleSec", "L-crearPerfilBtnSec": "crearPerfilBtnSec",
    "L-h-semana": "hSemana", "L-h-limiteDiario": "hLimiteDiario", "L-h-recMes": "hRecMes",
    "L-addcat": "addcat", "L-btnGasto": "btnGasto", "L-guardmeta": "guardmeta", "L-guardlim": "guardlim",
    "L-guardLimDiario": "guardLimDiario",
    "L-addrec": "addrec", "L-aplicarrec": "aplicarrec", "L-exportar": "exportar",
    "L-exportarCSV": "exportarCSV", "L-importar": "importar", "L-exportTitle": "exportTitle",
    "L-hoy": "hoy", "L-mes": "mes", "L-prom": "prom", "L-mayor": "mayor",
    "L-disponible": "disponible", "L-recDesc": "recDesc", "L-temaTitle": "temaTitle",
    "L-idiomaTitle": "idiomaTitle", "L-monedaTitle": "monedaTitle", "L-cargando": "cargando",
    "NL-inicio": "navInicio", "NL-historial": "navHistorial", "NL-pres": "navPres",
    "NL-trends": "navTrends", "NL-cal": "navCal", "NL-config": "navConfig",
    "NL-finanzas": "navFinanzas", "NL-menu": "navMenu",
    "DL-inicio": "navInicio", "DL-historial": "navHistorial", "DL-pres": "navPres",
    "DL-trends": "navTrends", "DL-cal": "navCal", "DL-finanzas": "navFinanzas",
    "DL-metas": "navMetas", "DL-deudas": "navDeudas", "DL-perfiles": "navPerfiles", "DL-config": "navConfig", "DL-ia": "hIA",
    "L-drawer-principal": "drawerPrincipal", "L-drawer-analisis": "drawerAnalisis", "L-drawer-sistema": "drawerSistema",
    "L-notifTitle": "notifTitle", "L-btnActivarNotif": "btnActivarNotif", "L-btnProbarNotif": "btnProbarNotif",
    "L-recuerdoTitle": "recuerdoTitle", "L-recuerdoHoraLabel": "recuerdoHoraLabel",
    "L-recuerdoHoraBtn": "recuerdoHoraBtn", "L-recuerdo24hLabel": "recuerdo24hLabel",
    "L-peligroTitle": "peligroTitle", "L-peligroSub": "peligroSub", "L-resetBtn": "resetBtn",
    "L-fabricaTitle": "fabricaTitle", "L-fabricaSub": "fabricaSub", "L-fabricaBtn": "fabricaBtn",
    "L-perfilesDesc": "perfilesDesc", "L-crearPerfil": "crearPerfil",
    "L-csvTitle": "csvTitle", "L-csvImportar": "csvImportar",
    "L-tutTitle": "tutTitle", "L-tutBtn": "tutBtn", "L-verTutorial": "verTutorial",
    "L-calTip": "calTip", "L-etiquetaLabel": "etiquetaLabel",
    "L-nuevaDeudaTitle": "nuevaDeudaTitle", "L-addDeuda": "addDeuda",
    "L-opDebo": "opDebo", "L-opMeDeben": "opMeDeben",
    "L-calcUsar": "calcUsar",
    "L-ordFecha": "ordFecha", "L-ordMonto": "ordMonto", "L-ordCat": "ordCat",
    "L-h-ia": "hIA", "NL-ia": "navIA", "L-btnReporteIA": "btnReporteIA",
    "recFormLabel": "recFormLabel", "recDiaGuardarBtn": "recGuardarBtn",
    "recDiaInfoBox": "recInfoBox",
    "ob-titulo-0": "ob_titulo_0", "ob-desc-0": "ob_desc_0", "ob-btn-0": "ob_btn_0",
    "ob-titulo-1": "ob_titulo_1", "ob-desc-1": "ob_desc_1", "ob-btn-1": "ob_btn_1", "ob-skip-1": "ob_skip_1",
    "ob-feat1-title": "ob_feat1_title", "ob-feat1-desc": "ob_feat1_desc",
    "ob-feat2-title": "ob_feat2_title", "ob-feat2-desc": "ob_feat2_desc",
    "ob-feat3-title": "ob_feat3_title", "ob-feat3-desc": "ob_feat3_desc",
    "recTipoPago": "recTipoPago", "recTipoNota": "recTipoNota", "recTipoMeta": "recTipoMeta",
    "L-resumenSemanalTitle": "resumenSemanalTitle",
    "L-resumenSemanalDesc": "resumenSemanalDesc",
    "L-driveTitle": "driveTitle",
    "NL-finanzas": "navFinanzas",
    "L-fn-valorNeto": "fnValorNeto",
    "L-fn-activos": "fnActivos",
    "L-fn-nuevoActivo": "fnNuevoActivo",
    "L-fn-tipoBanco": "fnTipoBanco",
    "L-fn-tipoEfectivo": "fnTipoEfectivo",
    "L-fn-tipoInversion": "fnTipoInversion",
    "L-fn-btnAgregarActivo": "fnBtnAgregarActivo",
    "L-fn-flujoCaja": "fnFlujoCaja",
    "L-fn-ingresos": "fnIngresos",
    "L-fn-ingresosDesc": "fnIngresosDesc",
    "L-fn-frecMensual": "fnFrecMensual",
    "L-fn-frecQuincenal": "fnFrecQuincenal",
    "L-fn-frecSemanal": "fnFrecSemanal",
    "L-fn-btnAgregarIngreso": "fnBtnAgregarIngreso",
    "L-lblFecha": "lblFecha",
    "L-lblCategoria": "lblCategoria",
    "L-lblCatRapidas": "lblCatRapidas",
    "et-ninguna": "tagNinguna",
    "et-necesario": "tagNecesario",
    "et-lujo": "tagLujo",
    "et-urgente": "tagUrgente",
    "et-ahorro": "tagAhorro",
    "L-footer-android": "footerDescargar",
    "L-footer-terms": "footerTerminos",
    "L-footer-privacy": "footerPrivacidad",
    "L-btnCompartir": "btnCompartir",
    "L-btnQuickNLP": "btnQuickNLP",
    "L-tagsLabel": "tagsLabel",
    "L-tagVacaciones": "tagVacaciones",
    "L-tagTrabajo": "tagTrabajo",
    "L-tagHogar": "tagHogar",
    "L-tagPareja": "tagPareja",
    "L-tagSalud": "tagSalud",
    "L-tagProyecto": "tagProyecto",
    "L-h-semana-tab": "tabSemana",
    "L-tabLimite": "tabLimite",
    "L-tabRacha": "tabRacha",
    "L-tabMeta": "tabMeta",
    "L-h-registro-btn": "hRegistroBtn",
    "L-simTitulo": "simTitulo",
    "L-simSub": "simSub",
    "L-simDesc": "simDesc",
    "L-simMontoLabel": "simMontoLabel",
    "L-simConceptoLabel": "simConceptoLabel",
    "L-simBtnEvaluar": "simBtnEvaluar",
    "L-btnTogglePres": "btnTogglePres",
    "L-btnToggleRec": "btnToggleRec",
    "L-btnToggleDeuda": "btnToggleDeuda",
    "L-btnTogglePerfil": "btnTogglePerfil",
    "L-btnToggleMeta": "btnToggleMeta",
    "L-btnToggleActivo": "btnToggleActivo",
    "L-btnToggleIngreso": "btnToggleIngreso",
    "L-reportesCardTitulo": "reportesCardTitulo",
    "L-reportesCardSub": "reportesCardSub",
    "L-btnVerInformePDF": "btnVerInformePDF",
    "L-btnExcelCSV": "btnExcelCSV",
    "L-btnAbrirPortafolio": "btnAbrirPortafolio",
    "L-fn-tipoInmueble": "fnTipoInmueble",
    "L-fn-tipoVehiculo": "fnTipoVehiculo",
    "L-cuentasHeaderTitulo": "cuentasHeaderTitulo",
    "L-cuentasSelloTitulo": "cuentasSelloTitulo",
    "L-cuentasSelloDesc": "cuentasSelloDesc",
    "L-tcVacioTitulo": "tcVacioTitulo",
    "L-tcVacioDesc": "tcVacioDesc",
    "L-tcVacioBtn": "tcVacioBtn",
    "L-btnNuevaCuenta": "btnNuevaCuenta",
    "L-btnNuevaTC": "btnNuevaTC",
    "L-btnTransferirCuentas": "btnTransferirCuentas",
    "L-mncTitulo": "mncTitulo",
    "L-mncSelloTitulo": "mncSelloTitulo",
    "L-mncSelloDesc": "mncSelloDesc",
    "L-mncPresetsLabel": "mncPresetsLabel",
    "L-mncNombreLabel": "mncNombreLabel",
    "L-mncTipoLabel": "mncTipoLabel",
    "L-mncMonedaLabel": "mncMonedaLabel",
    "L-mncSaldoLabel": "mncSaldoLabel",
    "L-mncUltimos4Label": "mncUltimos4Label",
    "L-btnGuardarCuenta": "btnGuardarCuenta",
    "L-transfTitulo": "transfTitulo",
    "L-transfOrigenLabel": "transfOrigenLabel",
    "L-transfDestinoLabel": "transfDestinoLabel",
    "L-transfMontoLabel": "transfMontoLabel",
    "L-btnRealizarTransf": "btnRealizarTransf",
    "L-notifHistorialTitulo": "notifHistorialTitulo",
    "L-notifHistorialSub": "notifHistorialSub",
    "L-notifHistorialBtnPrueba": "notifHistorialBtnPrueba",
    "L-ocrTitulo": "ocrTitulo",
    "L-ocrComercioLabel": "ocrComercioLabel",
    "L-ocrMontoLabel": "ocrMontoLabel",
    "L-ocrFechaLabel": "ocrFechaLabel",
    "L-ocrCatLabel": "ocrCatLabel",
    "L-ocrMetodoLabel": "ocrMetodoLabel",
    "L-ocrItemsTitulo": "ocrItemsTitulo",
    "L-ocrBtnCancelar": "ocrBtnCancelar",
    "L-ocrBtnConfirmar": "ocrBtnConfirmar",
    "L-abonarMontoLabel": "abonarMontoLabel",
    "L-abonarCuentaLabel": "abonarCuentaLabel",
    "L-abonarMetaBtnCancelar": "abonarMetaBtnCancelar",
    "L-abonarMetaBtnConfirmar": "abonarMetaBtnConfirmar",
    "L-abonarDeudaMontoLabel": "abonarDeudaMontoLabel",
    "L-abonarDeudaCuentaLabel": "abonarDeudaCuentaLabel",
    "L-abonarDeudaCheckLabel": "abonarDeudaCheckLabel",
    "L-abonarDeudaBtnCancelar": "abonarDeudaBtnCancelar",
    "L-abonarDeudaBtnConfirmar": "abonarDeudaBtnConfirmar",
    "L-tcOnboardingTitulo": "tcOnboardingTitulo",
    "L-tcOnboardingSub": "tcOnboardingSub",
    "L-tcOnboardingSelloTitulo": "tcOnboardingSelloTitulo",
    "L-tcOnboardingSelloDesc": "tcOnboardingSelloDesc",
    "L-tcPresetsLabel": "tcPresetsLabel",
    "L-btnMagicVoiceTCTxt": "btnMagicVoiceTCTxt",
    "L-tcNombreLabel": "tcNombreLabel",
    "L-tcUltimos4Label": "tcUltimos4Label",
    "L-tcCupoLabel": "tcCupoLabel",
    "L-tcCorteLabel": "tcCorteLabel",
    "L-tcColorLabel": "tcColorLabel",
    "L-tcBtnCancelar": "tcBtnCancelar",
    "L-tcBtnGuardar": "tcBtnGuardar",
    "L-gastoCuentaLabel": "gastoCuentaLabel",
    "L-gastoCuotasLabel": "gastoCuotasLabel",
    "L-grpApariencia": "grpApariencia",
    "L-grpColorAcento": "grpColorAcento",
    "L-grpCuentaPerfiles": "grpCuentaPerfiles",
    "L-grpIdiomaMoneda": "grpIdiomaMoneda",
    "L-grpNotificaciones": "grpNotificaciones",
    "L-grpAutomatizacion": "grpAutomatizacion",
    "L-cfgDetectorTitulo": "cfgDetectorTitulo",
    "L-cfgDetectorDesc": "cfgDetectorDesc",
    "L-cfgAutoRegTitulo": "cfgAutoRegTitulo",
    "L-cfgAutoRegSub": "cfgAutoRegSub",
    "L-btnPermisosAndroid": "btnPermisosAndroid",
    "L-btnBandejaNotifs": "btnBandejaNotifs",
    "L-btnBateriaExclusion": "btnBateriaExclusion",
    "L-grpSeguridad": "grpSeguridad",
    "L-cfgPinTitulo": "cfgPinTitulo",
    "L-grpDatos": "grpDatos",
    "L-cfgMigrarTitulo": "cfgMigrarTitulo",
    "L-cfgMigrarDesc": "cfgMigrarDesc",
    "L-btnMigracionUniversal": "btnMigracionUniversal",
    "L-restaurarJsonLabel": "restaurarJsonLabel",
    "L-grpAyuda": "grpAyuda",
    "L-grpPeligro": "grpPeligro",
    "DL-cuentas": "dlCuentas",
    "DL-compartido": "dlCompartido",
    "DL-suscripciones": "dlSuscripciones",
    "DL-notifs": "dlNotifs",
    "DL-patrimonio": "dlPatrimonio",
    "L-footerDescargarApk": "footerDescargarApk",
    "L-footerTerminos": "footerTerminos",
    "L-footerPrivacidad": "footerPrivacidad",
    "pinTitulo": "pinTitulo",
    "pinSub": "pinSub",
    "btnBioLabel": "btnBioLabel",
    "btnPinOlvide": "btnPinOlvide",
    "L-pinRecupTitulo": "pinRecupTitulo",
    "L-pinRecupDesc": "pinRecupDesc",
    "L-btnValidarRecuperacion": "btnValidarRecuperacion",
    "L-btnVolverTecladoPin": "btnVolverTecladoPin",
    "L-btnRestablecerFabricaPin": "btnRestablecerFabricaPin",
  };
  if (typeof renderDriveEstado === "function") renderDriveEstado();

  for (let id in M) {
    let el = document.getElementById(id);
    if (el) {
      // Escudo estructural: jamás sobrescribir contenedores que albergan controles interactivos
      if (typeof el.querySelector === "function" && el.querySelector("button, input, select, .settings-row-left")) {
        continue;
      }
      const txt = T(M[id]);
      el.innerHTML = reemplazarEmojisA3D(txt);
    }
  }
  if (typeof lucide !== "undefined") lucide.createIcons();

  const bioTitleEl = document.getElementById("bioTitle");
  if (bioTitleEl) bioTitleEl.innerHTML = `${idioma === "es" ? "Biometría (Huella / Face ID)" : "Biometrics (Fingerprint / Face ID)"}`;
  if (typeof renderConfigPin === "function") renderConfigPin();
  if (typeof renderConfigBio === "function") renderConfigBio();

  const on_rs = document.getElementById("opt-resumen-on");
  const off_rs = document.getElementById("opt-resumen-off");
  if (on_rs) on_rs.innerText = T("resumenSemanalOn");
  if (off_rs) off_rs.innerText = T("resumenSemanalOff");
  if (typeof actualizarEstadoResumenSemanal === "function") actualizarEstadoResumenSemanal();

  const PH = {
    "monto": "pMonto", "nuevaCat": "pNuevaCat", "nota": "pNota",
    "inputIngreso": "pIngreso", "inputMeta": "pMeta", "presVal": "pLim",
    "recNombre": "pRecNom", "recMonto": "pRecMonto", "nuevoPerfilNombre": "pNuevoNombrePH",
    "ob-ingreso": "pIngreso", "inputLimiteDiario": "pLimiteDiario",
    "buscarInput": "pBuscar",
    "deudaNombre": "deudaNombrePH", "deudaMonto": "deudaMontoPH", "deudaDesc": "deudaDescPH",
    "recDiaTitulo": "recGuardadoFail",
    "metaNombre": "pNuevaCat",
    "metaObjetivo": "pMonto", "activoNombre": "pActivoNom",
    "activoMonto": "pActivoMonto",
    "ingresoNombre": "pIngresoNom",
    "ingresoMonto": "pIngresoMonto",
    "inputQuickNLP": "pQuickNLP",
    "simMonto": "pSimMonto",
    "simConcepto": "pSimConc",
    "cuentaNombre": "pCuentaNom",
    "cuentaSaldo": "pCuentaSaldo",
    "cuentaUltimos4": "pCuentaU4",
    "tcNombre": "pTcNom",
    "tcUltimos4": "pCuentaU4",
    "tcCupoVisual": "pCuentaSaldo",
    "transfMonto": "pTransfMonto",
    "abonarMonto": "pAbonarMonto",
    "abonarDeudaMonto": "pAbonarDeudaMonto",
    "deudaTasaInteres": "pDeudaTasa"
  };
  for (let id in PH) { let el = document.getElementById(id); if (el) el.placeholder = T(PH[id]); }

  let csvd = document.getElementById("L-csvDesc"); if (csvd) csvd.innerText = T("csvDesc");

  ["es", "en"].forEach(function(l) {
    const el = document.getElementById("opt-" + l);
    if (el) el.classList.toggle("sel", idioma === l);
  });
  ["COP", "USD", "MXN"].forEach(function(c) {
    const el = document.getElementById("opt-" + c);
    if (el) el.classList.toggle("sel", moneda === c);
    const obEl = document.getElementById("ob-" + c.toLowerCase());
    if (obEl) obEl.classList.toggle("sel", moneda === c);
  });
  const isEnLang = idioma === "en";
  const obSkip0 = document.getElementById("ob-skip-top-0");
  if (obSkip0) obSkip0.innerText = isEnLang ? "Skip" : "Omitir";
  const obSkip1 = document.getElementById("ob-skip-top-1");
  if (obSkip1) obSkip1.innerText = isEnLang ? "Skip" : "Omitir";
  const obBack1 = document.getElementById("ob-back-1");
  if (obBack1) obBack1.innerText = isEnLang ? "← Back" : "← Volver";
  const obWsLbl = document.getElementById("ob-workspace-label");
  if (obWsLbl) obWsLbl.innerText = isEnLang ? "INITIAL WORKSPACE PROFILE" : "MODO DE ESPACIO INICIAL";
  const obCurrLbl = document.getElementById("ob-currency-label");
  if (obCurrLbl) obCurrLbl.innerText = isEnLang ? "PRIMARY CURRENCY" : "MONEDA PRINCIPAL";
  if (typeof actualizarIconoIncognito === "function") actualizarIconoIncognito();
  document.documentElement.lang = idioma;

  let gv = document.getElementById("grafVacio"); if (gv) gv.innerText = T("grafVacio");
  let g6v = document.getElementById("grafica6vacio"); if (g6v) g6v.innerText = T("grafica6vacio");
  let ms = document.getElementById("metaEstado"); if (ms && !meta.ingreso) ms.innerText = T("metaDefine");

  let on24 = document.getElementById("opt-24h-on"), off24 = document.getElementById("opt-24h-off");
  if (on24) on24.innerText = T("recuerdo24hOn"); if (off24) off24.innerText = T("recuerdo24hOff");
  let r24 = localStorage.getItem("recuerdo24h") === "true";
  if (on24) on24.classList.toggle("sel", r24);
  if (off24) off24.classList.toggle("sel", !r24);

  let sym = document.getElementById("monedaSym"); if (sym) sym.innerText = MINFO[moneda].sym;

  let ld = localStorage.getItem("limiteDiario");
  if (ld) { let el = document.getElementById("inputLimiteDiario"); if (el) el.value = parseFloat(ld); }

  aplicarTema();
  if (typeof actualizarEstadoNotif === "function") actualizarEstadoNotif();
  if (typeof actualizarEstadoRecuerdos === "function") actualizarEstadoRecuerdos();
}

function cambiarIdioma(l) {
  idioma = l;
  localStorage.setItem("idioma", l);
  aplicarIdioma();
  rellenarFiltros();
  mostrar();
  renderTasas(false);

  // Refrescar todos los módulos dinámicos inmediatamente
  if (typeof renderCuentas === "function") renderCuentas();
  if (typeof renderPresupuesto === "function") renderPresupuesto();
  if (typeof renderRec === "function") renderRec();
  if (typeof renderPerfiles === "function") renderPerfiles();
  if (typeof renderDeudas === "function") renderDeudas();
  if (typeof renderMetas === "function") renderMetas();
  if (typeof renderTendencias === "function") renderTendencias();
  if (typeof renderFinanzas === "function") renderFinanzas();
  if (typeof renderWidgetNivel === "function") renderWidgetNivel();
  if (window.renderGastosCompartidos) window.renderGastosCompartidos();
  if (window.renderRadarSuscripciones) window.renderRadarSuscripciones();
  if (window.renderPatrimonioNeto) window.renderPatrimonioNeto();
  if (window.renderFinancialPredictor) window.renderFinancialPredictor();
  if (typeof renderNoviAI === "function") renderNoviAI();
  if (typeof renderHistorialNotifs === "function") renderHistorialNotifs();
  if (typeof renderExtensionesHub === "function") renderExtensionesHub();

  toast(T("tIdiomaOk"));
}

function cambiarMoneda(c) {
  moneda = c;
  localStorage.setItem("moneda", c);
  aplicarIdioma();
  mostrar();
  renderTasas(false);
  if (typeof renderCuentas === "function") renderCuentas();
  if (typeof renderFinanzas === "function") renderFinanzas();
  toast(T("tMonedaOk", c));
}
