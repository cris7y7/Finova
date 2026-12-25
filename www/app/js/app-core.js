// ══════════════════════════════════════════
// NOVYRA CORE APP, ROUTER, EXPENSES CRUD & INIT
// ══════════════════════════════════════════

// ── OPTIMIZACIÓN RAF BATCHED LUCIDE ICONS (60 FPS) ──
let _lucideRaf = null;
function renderIconsOptimized(rootNode) {
  if (typeof lucide === "undefined") return;
  if (_lucideRaf) cancelAnimationFrame(_lucideRaf);
  _lucideRaf = requestAnimationFrame(() => {
    _lucideRaf = null;
    try {
      if (rootNode && rootNode.nodeType === 1) {
        lucide.createIcons({ root: rootNode });
      } else {
        lucide.createIcons();
      }
    } catch(e) {
      if (typeof lucide !== "undefined" && lucide.createIcons) lucide.createIcons();
    }
  });
}
window.renderIconsOptimized = renderIconsOptimized;

// Auto-batch global calls to lucide.createIcons
if (typeof lucide !== "undefined" && !window._lucideHooked) {
  window._lucideHooked = true;
  const _origLucide = lucide.createIcons.bind(lucide);
  let _batchRaf = null;
  lucide.createIcons = function(opts) {
    if (opts && opts.root) {
      return _origLucide(opts);
    }
    if (_batchRaf) cancelAnimationFrame(_batchRaf);
    _batchRaf = requestAnimationFrame(() => {
      _batchRaf = null;
      _origLucide();
    });
  };
}

// ── FASE 2: FORMULARIOS COLAPSABLES BAJO DEMANDA ──
window.toggleFormContainer = function(formId, btn) {
  const form = document.getElementById(formId);
  if (!form) return;
  const isHidden = form.style.display === "none" || form.style.display === "";
  if (isHidden) {
    form.style.display = "block";
    form.classList.add("collapsible-form-body");
    if (btn) {
      btn.classList.add("open");
      btn.setAttribute("data-orig-text", btn.innerHTML);
      btn.innerHTML = "✕ Cerrar formulario";
    }
    renderIconsOptimized(form);
  } else {
    form.style.display = "none";
    if (btn) {
      btn.classList.remove("open");
      const orig = btn.getAttribute("data-orig-text");
      if (orig) btn.innerHTML = orig;
    }
  }
};

// ── DETECCIÓN DE PLATAFORMA WEB / PWA vs. ANDROID NATIVO ──
function esPlataformaNativa() {
  return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
}
window.esPlataformaNativa = esPlataformaNativa;

function verificarPlataformaNativa() {
  const esNativo = esPlataformaNativa();
  const esPwaStandalone = !esNativo && !!(
    (typeof window.matchMedia === "function" && window.matchMedia("(display-mode: standalone)").matches) ||
    (typeof navigator !== "undefined" && navigator.standalone === true)
  );

  if (typeof document !== "undefined" && document.body) {
    document.body.classList.toggle("is-native", esNativo);
    document.body.classList.toggle("is-web", !esNativo);
    document.body.classList.toggle("is-pwa-standalone", esPwaStandalone);
  }

  const btnApk = document.getElementById("btnDescargarApk");
  if (btnApk) {
    btnApk.classList.toggle("oculto", esNativo || esPwaStandalone);
  }

  const chkAutoNotif = document.getElementById("toggleAutoNotifBancaria");
  if (chkAutoNotif) chkAutoNotif.disabled = !esNativo;

  const rowFlag = document.getElementById("rowFlagSecureSetting");
  if (rowFlag) rowFlag.setAttribute("aria-disabled", esNativo ? "false" : "true");

  const rowRadar = document.getElementById("rowDetectorBancarioSetting");
  if (rowRadar) rowRadar.setAttribute("aria-disabled", esNativo ? "false" : "true");

  return esNativo;
}
window.verificarPlataformaNativa = verificarPlataformaNativa;

function manejarClickRadarBancarioAjustes() {
  const esNativo = esPlataformaNativa();
  if (!esNativo) {
    if (typeof toast === "function") {
      const es = typeof idioma === "undefined" || idioma === "es";
      toast(
        es
          ? "El Atrapador Bancario en 2° plano requiere permisos del sistema Android (descarga el APK)"
          : "Background Bank Catcher requires Android system permissions (download the APK)",
        "info"
      );
    }
    return;
  }
  if (typeof abrirBandejaNotificacionesBancarias === "function") {
    abrirBandejaNotificacionesBancarias();
  }
}
window.manejarClickRadarBancarioAjustes = manejarClickRadarBancarioAjustes;

function registrarServiceWorkerPWA() {
  if (esPlataformaNativa()) return;
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
  const proto = (typeof location !== "undefined" && location.protocol) || "";
  const host = (typeof location !== "undefined" && location.hostname) || "";
  const contextoSeguro = proto === "https:" || host === "localhost" || host === "127.0.0.1";
  if (!contextoSeguro) return;

  navigator.serviceWorker
    .register("./sw.js?v=4.4", { scope: "./" })
    .then((reg) => {
      if (reg && typeof reg.update === "function") {
        reg.update().catch(() => {});
      }
    })
    .catch((err) => {
      console.warn("Registro SW PWA omitido:", err && err.message ? err.message : err);
    });
}
window.registrarServiceWorkerPWA = registrarServiceWorkerPWA;

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      verificarPlataformaNativa();
      registrarServiceWorkerPWA();
    });
  } else {
    verificarPlataformaNativa();
    registrarServiceWorkerPWA();
  }
}

async function irA(sec) {
  if (sec === "presupuesto") sec = "pres";
  try { sessionStorage.setItem("novyra_seccion_activa", sec); } catch(e){}
  if (document.body) document.body.setAttribute("data-seccion-activa", sec);
  cerrarDrawer();
  window.toggleHeaderTools?.(false);
  document.querySelectorAll(".seccion").forEach(s => s.classList.remove("activa"));
  document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("activo"));
  document.querySelectorAll(".drawer-item").forEach(b => b.classList.remove("activo"));
  document.getElementById("sec-" + sec)?.classList.add("activa");
  document.getElementById("nav-" + sec)?.classList.add("activo");
  document.getElementById("drawer-item-" + sec)?.classList.add("activo");
  window.scrollTo({ top: 0, behavior: "smooth" });
  renderIconsOptimized();
  if (sec === "trends") { renderTendencias(); rellenarGrafMes(); actualizarGrafica(); actualizarGrafica6(); }
  if (sec === "cal") { generarCalendario(); renderRecMes(); }
  if (sec === "historial") { rellenarFiltros(); mostrar(); }
  if (sec === "pres") { renderPresupuesto(); renderRec(); }
  if (sec === "config") { 
    renderTasas(false); 
    actualizarEstadoNotif(); 
    actualizarEstadoRecuerdos(); 
    actualizarEstadoResumenSemanal();
    actualizarEstadoToggleAutoNotif(); 
    if (typeof renderConfigPin === "function") renderConfigPin(); 
    if (typeof renderConfigBio === "function") renderConfigBio(); 
    if (typeof renderConfigFlagSecure === "function") renderConfigFlagSecure(); 
    if (typeof verificarPlataformaNativa === "function") verificarPlataformaNativa();
    if (typeof renderDriveEstado === "function") renderDriveEstado(); 
    if (typeof inicializarDrive === "function") inicializarDrive().catch(e => console.warn(e)); 
  }
  if (sec === "perfiles") renderPerfiles();
  if (sec === "deudas") { renderDeudas(); verificarDeudas(); }
  if (sec === "inicio") { renderRacha(); renderSemana(); renderLimiteDiario(); renderNoviAiNudge(); }
  if (sec === "metas") renderMetasAhorro();
  if (sec === "cuentas" && typeof renderCuentas === "function") renderCuentas();
  document.body.classList.toggle("view-ia-activa", sec === "ia");
  if (sec === "ia") {
    let keySection = document.getElementById("iaKeySection");
    if (keySection) keySection.style.display = "none";
    if (typeof renderFinancialPredictor === "function") {
      renderFinancialPredictor();
    }
  }
  if (sec === "finanzas") renderFinanzas();
  if (sec === "compartido" && typeof renderGastosCompartidos === "function") renderGastosCompartidos();
  if (sec === "patrimonio" && typeof renderPatrimonioNeto === "function") renderPatrimonioNeto();
  if (sec === "suscripciones" && typeof renderRadarSuscripciones === "function") renderRadarSuscripciones();
  if (sec === "extensiones" && typeof renderExtensionesHub === "function") renderExtensionesHub();
  if (window.NovyraExtensions && typeof window.NovyraExtensions.applyDOMVisibility === "function") {
    window.NovyraExtensions.applyDOMVisibility();
  }
}

function toggleDrawer() {
  const overlay = document.getElementById("drawerOverlay");
  const drawer = document.getElementById("sideDrawer");
  if (!overlay || !drawer) return;
  const isOpening = !drawer.classList.contains("active");
  overlay.classList.toggle("active", isOpening);
  drawer.classList.toggle("active", isOpening);
  if (isOpening && typeof lucide !== "undefined") {
    lucide.createIcons();
  }
}

function cerrarDrawer() {
  document.getElementById("drawerOverlay")?.classList.remove("active");
  document.getElementById("sideDrawer")?.classList.remove("active");
}

window.toggleHeaderTools = function (forzar) {
  const dd = document.getElementById("headerToolsDropdown");
  if (!dd) return;
  const mostrar = typeof forzar === "boolean" ? forzar : (dd.style.display === "none" || !dd.style.display);
  dd.style.display = mostrar ? "flex" : "none";
};

document.addEventListener("click", (e) => {
  const dd = document.getElementById("headerToolsDropdown");
  const btn = document.getElementById("btnHeaderToolsToggle");
  if (!dd || dd.style.display === "none") return;
  if (!dd.contains(e.target) && !btn?.contains(e.target)) {
    dd.style.display = "none";
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    cerrarDrawer();
    window.toggleHeaderTools(false);
  }
});

const CAT_EMOJIS = {
  "Comida": "🍔", "Alimentación": "🍔", "Restaurante": "🍽️", "Mercado": "🛒", "Supermercado": "🛒",
  "Transporte": "🚗", "Gasolina": "⛽", "Ocio": "🎮", "Entretenimiento": "🎬", "Servicios": "💡",
  "Hogar": "🏠", "Salud": "💊", "Educación": "📚", "Mascotas": "🐾", "Viajes": "✈️",
  "Ropa": "👕", "Tecnología": "💻", "Ahorro": "💙", "Suscripciones": "🍿", "Otros": "📦"
};

function normalizarTexto(txt) {
  return (txt || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

const KEYWORDS_CAT = {
  "Comida": ["almuerzo", "cena", "desayuno", "comida", "restaurante", "rappi", "domicilio", "mcdonalds", "kfc", "burger", "pizza", "sushi", "starbucks", "cafe", "panaderia", "mercado", "exito", "jumbo", "olimpica", "d1", "ara", "supermercado", "compras", "frutas", "verduras", "carne", "pollo", "pan", "leche", "huevo", "snack"],
  "Transporte": ["uber", "didi", "cabify", "indriver", "taxi", "bus", "metro", "pasaje", "gasolina", "peaje", "parqueadero", "taller", "mecanico", "gasolinera", "bici", "llanta", "aceite"],
  "Ocio": ["cine", "pelicula", "teatro", "concierto", "fiesta", "bar", "cerveza", "trago", "juego", "steam", "playstation", "xbox", "spotify", "netflix", "hbo", "disney", "prime", "boleta"],
  "Servicios": ["luz", "agua", "gas", "internet", "wifi", "arriendo", "alquiler", "celular", "claropay", "tigo", "movistar", "plan", "administracion", "recarga", "bateria", "baterias", "pila", "pilas", "cargador", "cable", "bombillo", "foco", "ferreteria", "reparacion", "herramienta"],
  "Hogar": ["bateria", "baterias", "pila", "pilas", "bombillo", "foco", "mueble", "silla", "cama", "sabana", "toalla", "detergente", "jabon", "limpieza", "plato", "vaso", "ferreteria", "hogar"],
  "Salud": ["farmacia", "drogueria", "medico", "doctor", "hospital", "clinica", "examen", "remedio", "pastillas", "optica", "dentista", "salud", "vitamina"],
  "Mascotas": ["perro", "gato", "veterinario", "mascota", "purina", "comida perro", "comida gato", "arena"],
  "Viajes": ["hotel", "vuelo", "tiquete", "pasaje avion", "airbnb", "resort", "hospedaje", "viaje"],
  "Ahorro": ["ahorro", "inversion", "deposito", "transferencia", "banco"]
};

let catManualModificada = false;

function getEmojiCat(nombreCat) {
  if (!nombreCat) return "🏷️";
  let nNorm = normalizarTexto(nombreCat);
  let matchKey = Object.keys(CAT_EMOJIS).find(k => nNorm.includes(normalizarTexto(k)));
  return matchKey ? CAT_EMOJIS[matchKey] : "🏷️";
}

function traducirCat(cat) {
  if (idioma !== "en") return cat;
  const M = {
    "Comida": "Food", "Alimentación": "Food", "Restaurante": "Dining", "Mercado": "Groceries", "Supermercado": "Groceries",
    "Transporte": "Transport", "Gasolina": "Gasoline", "Ocio": "Leisure", "Entretenimiento": "Entertainment",
    "Servicios": "Utilities", "Hogar": "Home", "Salud": "Health", "Educación": "Education", "Mascotas": "Pets",
    "Viajes": "Travel", "Ropa": "Clothing", "Tecnología": "Tech", "Ahorro": "Savings", "Suscripciones": "Subscriptions", "Otros": "Other"
  };
  return M[cat] || cat;
}

function renderCatChips(catSel = null, esAuto = false) {
  const cont = document.getElementById("catChipsContainer");
  if (!cont) return;

  let ac = catSel || document.getElementById("categoria")?.value || categorias[0] || "Otros";

  let html = categorias.map(c => {
    let emoji = getEmojiCat(c);
    let esActiva = c === ac;
    let autoClass = (esActiva && esAuto) ? " auto-suggested" : "";
    return `<span class="cat-chip${esActiva ? " sel" : ""}${autoClass}" onclick="seleccionarCatChip('${c}')">${emoji} ${traducirCat(c)}</span>`;
  }).join("");

  html += `<span class="cat-chip" onclick="toggleNuevaCatRow()" style="border-style:dashed;color:var(--verde);">➕ ${T("addcat")}</span>`;

  cont.innerHTML = html;
}

function toggleNuevaCatRow() {
  const row = document.getElementById("nuevaCatRow");
  if (!row) return;
  const estaVis = row.style.display !== "none";
  row.style.display = estaVis ? "none" : "flex";
  if (!estaVis) {
    document.getElementById("nuevaCat")?.focus();
  }
}

function seleccionarCatChip(cat, esAuto = false) {
  let sel = document.getElementById("categoria");
  if (sel) sel.value = cat;
  if (!esAuto) catManualModificada = true;
  renderCatChips(cat, esAuto);
}

function detectarAutoEtiqueta(norm) {
  if (!norm) return;
  if (["mercado", "arriendo", "luz", "agua", "gas", "salud", "medicina", "bus", "metro", "colegio", "gasolina", "almuerzo"].some(k => norm.includes(k))) {
    selEtiqueta('necesario');
  } else if (["cine", "juego", "ropa", "fiesta", "bar", "cerveza", "restaurante", "viaje", "hotel", "hamburguesa", "pizza", "starbucks"].some(k => norm.includes(k))) {
    selEtiqueta('lujo');
  } else if (["urgente", "medico", "urgencia", "taller", "multa", "reparacion"].some(k => norm.includes(k))) {
    selEtiqueta('urgente');
  } else if (["inversion", "ahorro", "banco", "deposito"].some(k => norm.includes(k))) {
    selEtiqueta('ahorro');
  }
}

function detectarAutoCategoria(texto) {
  if (!texto || texto.trim().length < 2) return;
  const norm = normalizarTexto(texto);
  detectarAutoEtiqueta(norm);
  for (const [catName, keywords] of Object.entries(KEYWORDS_CAT)) {
    if (keywords.some(kw => norm.includes(normalizarTexto(kw)))) {
      let catMatch = categorias.find(c => normalizarTexto(c) === normalizarTexto(catName));
      if (!catMatch) {
        catMatch = categorias.find(c => normalizarTexto(c).includes(normalizarTexto(catName).slice(0, 4)));
      }
      if (!catMatch && (catName === "Servicios" || catName === "Hogar")) {
        catMatch = categorias.find(c => normalizarTexto(c).includes("otro") || normalizarTexto(c).includes("serv") || normalizarTexto(c).includes("hogar"));
      }
      if (catMatch) {
        seleccionarCatChip(catMatch, true);
        break;
      }
    }
  }
}

function cargarCategorias() {
  ["categoria", "presCat", "recCat"].forEach(id => {
    let s = document.getElementById(id);
    if (s) s.innerHTML = categorias.map(c => `<option value="${c}">${traducirCat(c)}</option>`).join("");
  });
  renderCatChips();
}

function agregarCategoria() {
  let n = document.getElementById("nuevaCat").value.trim();
  if (!n) return toast(T("tCatVacia"), "warn");
  if (categorias.includes(n)) return toast(T("tCatExiste"), "warn");
  categorias.push(n);
  localStorage.setItem(claveP("categorias"), JSON.stringify(categorias));
  if (typeof window.notificarCambioYBackupDrive === "function") window.notificarCambioYBackupDrive();
  document.getElementById("nuevaCat").value = "";
  cargarCategorias(); rellenarFiltros(); toast(T("tCatOk"));
}

function calcularMetricasSafeToSpendYRunway() {
  const hoy = new Date();
  const diaActual = Math.max(1, hoy.getDate());
  const ultimoDia = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0).getDate();
  const diasRestantes = Math.max(1, ultimoDia - diaActual + 1);

  const tMes = (Array.isArray(gastos) ? gastos : []).reduce((s, g) => {
    const f = parseFechaLocal(g.fecha);
    return (f.getMonth() === mesHoy() && f.getFullYear() === anioHoy()) ? s + (Number(g.monto) || 0) : s;
  }, 0);

  let ingMensual = (typeof meta !== "undefined" && meta && Number(meta.ingreso) > 0)
    ? Number(meta.ingreso)
    : parseFloat(localStorage.getItem("ingresoMensual") || "0");
  if (ingMensual <= 0 && typeof cargarIngresos === "function") {
    try {
      ingMensual = cargarIngresos().reduce((s, i) => s + (Number(i.mensual) || 0), 0);
    } catch (e) {}
  }
  const metaAhorro = (typeof meta !== "undefined" && meta && Number(meta.ahorro) > 0) ? Number(meta.ahorro) : 0;

  // Descontar suscripciones aún pendientes este mes (estilo Rocket Money Safe-to-Spend)
  let subsPendientes = 0;
  if (typeof SubscriptionsRadar !== "undefined" && typeof SubscriptionsRadar.cargarSuscripciones === "function") {
    try {
      SubscriptionsRadar.cargarSuscripciones().forEach(s => {
        if (s && s.estado === "activa" && Number(s.diaCobro) > diaActual) {
          subsPendientes += Number(s.monto) || 0;
        }
      });
    } catch (e) {}
  }

  // Liquidez disponible consolidada para calcular Age of Money / Días de Autonomía (estilo YNAB)
  let liquidez = 0;
  if (typeof cargarCuentas === "function") {
    try {
      liquidez = cargarCuentas()
        .filter(c => c.tipo !== "credito")
        .reduce((a, c) => a + Math.max(0, Number(c.saldo) || 0), 0);
    } catch (e) {}
  }
  if (liquidez <= 0 && ingMensual > 0) {
    liquidez = Math.max(0, ingMensual - tMes);
  }

  const burnDiario = tMes > 0 ? (tMes / diaActual) : 0;
  const diasAutonomia = burnDiario > 0 && liquidez > 0 ? Math.min(365, Math.round(liquidez / burnDiario)) : null;

  const limDiarioManual = parseFloat(localStorage.getItem("limiteDiario") || "0");
  let margenSeguroHoy = null;
  if (ingMensual > 0) {
    const bolsaLibreRestante = Math.max(0, ingMensual - metaAhorro - tMes - subsPendientes);
    margenSeguroHoy = Math.round(bolsaLibreRestante / diasRestantes);
  } else if (limDiarioManual > 0) {
    margenSeguroHoy = Math.max(0, Math.round(limDiarioManual - totalHoyGastos()));
  }

  return { margenSeguroHoy, diasAutonomia, subsPendientes, burnDiario };
}
window.calcularMetricasSafeToSpendYRunway = calcularMetricasSafeToSpendYRunway;

function renderNoviAiNudge() {
  const card = document.getElementById("noviAiNudgeCard");
  if (!card) return;

  if (!gastos || gastos.length === 0) {
    card.style.display = "none";
    return;
  }
  card.style.display = "";

  const isEn = (typeof idioma !== "undefined" ? idioma : "es") === "en";
  const mHoy = totalHoyGastos();
  const lim = parseFloat(localStorage.getItem("limiteDiario") || "0");
  const ingr = (typeof meta !== "undefined" && meta && Number(meta.ingreso) > 0)
    ? Number(meta.ingreso)
    : parseFloat(localStorage.getItem("ingresoMensual") || "0");
  const tMes = gastos.reduce((s, g) => {
    const f = parseFechaLocal(g.fecha);
    return (f.getMonth() === mesHoy() && f.getFullYear() === anioHoy()) ? s + g.monto : s;
  }, 0);

  const pulse = calcularMetricasSafeToSpendYRunway();
  let pillsPulseHtml = "";
  if (pulse.margenSeguroHoy !== null || pulse.diasAutonomia !== null) {
    pillsPulseHtml = `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;">
      ${pulse.margenSeguroHoy !== null ? `<span style="font-size:10.5px;font-weight:800;padding:3px 9px;border-radius:999px;background:rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.28);color:var(--verde);">${isEn ? "Safe today:" : "Seguro hoy:"} ${fmtMoneda(pulse.margenSeguroHoy)}</span>` : ""}
      ${pulse.diasAutonomia !== null ? `<span style="font-size:10.5px;font-weight:700;padding:3px 9px;border-radius:999px;background:rgba(56,189,248,0.1);border:1px solid rgba(56,189,248,0.25);color:#38bdf8;">${isEn ? "Runway:" : "Autonomía:"} ${pulse.diasAutonomia}d</span>` : ""}
    </div>`;
  }

  let badge = isEn ? "NOVI AI Financial Insights" : "Consejos de NOVI AI";
  let mensaje = "";

  if (lim > 0 && mHoy > lim) {
    badge = isEn ? "Daily Spend Alert" : "Alerta de Gasto Diario";
    mensaje = isEn
      ? `You exceeded your daily limit by <strong>${fmtMoneda(mHoy - lim)}</strong>. We recommend pausing discretionary spending for the next 24h.`
      : `Superaste tu límite diario por <strong>${fmtMoneda(mHoy - lim)}</strong>. Te sugerimos frenar consumos discrecionales por las próximas 24h.`;
  } else if (lim > 0 && mHoy > lim * 0.8) {
    badge = isEn ? "Cap Caution" : "Precaución de Tope";
    mensaje = isEn
      ? `You are at <strong>${Math.round((mHoy/lim)*100)}%</strong> of your daily limit (${fmtMoneda(mHoy)} of ${fmtMoneda(lim)}). Keep control tonight!`
      : `Estás al <strong>${Math.round((mHoy/lim)*100)}%</strong> de tu límite diario (${fmtMoneda(mHoy)} de ${fmtMoneda(lim)}). ¡Mantén el control en la noche!`;
  } else if (ingr > 0 && tMes > ingr) {
    badge = isEn ? "Monthly Budget Alert" : "Alerta de Presupuesto Mensual";
    mensaje = isEn
      ? `Your monthly expenses (${fmtMoneda(tMes)}) exceed your income (${fmtMoneda(ingr)}). Avoid unnecessary purchases.`
      : `Tus gastos del mes (${fmtMoneda(tMes)}) superan tus ingresos (${fmtMoneda(ingr)}). Evita compras innecesarias.`;
  } else if (gastos.length > 0) {
    const catMap = {};
    gastos.forEach(g => {
      const f = parseFechaLocal(g.fecha);
      if (f.getMonth() === mesHoy() && f.getFullYear() === anioHoy()) {
        catMap[g.categoria] = (catMap[g.categoria] || 0) + g.monto;
      }
    });
    let topCat = Object.keys(catMap).sort((a,b) => catMap[b] - catMap[a])[0];
    if (topCat && catMap[topCat] > 0) {
      mensaje = (pillsPulseHtml || "") + (isEn
        ? `Your highest spending this month is in <strong>${traducirCat(topCat)}</strong> (${fmtMoneda(catMap[topCat])}). Want to simulate if a new purchase fits your budget?`
        : `Tu mayor consumo este mes es en <strong>${traducirCat(topCat)}</strong> (${fmtMoneda(catMap[topCat])}). ¿Quieres simular si te conviene una nueva compra?`);
      pillsPulseHtml = "";
    } else {
      mensaje = isEn
        ? `Great financial pace! You have <strong>${calcularRacha()} consecutive days</strong> recording your expenses.`
        : `¡Excelente ritmo financiero! Llevas <strong>${calcularRacha()} días</strong> consecutivos registrando tus gastos.`;
    }
  } else {
    mensaje = isEn
      ? `Welcome to NOVYRA. Record your daily expenses and set your goal to receive real-time financial insights.`
      : `Bienvenido a NOVYRA. Registra tus gastos diarios y configura tu meta para recibir diagnósticos en tiempo real.`;
  }

  card.innerHTML = `
    <div class="novi-nudge-header">
      <div class="novi-nudge-badge">${badge}</div>
      <button class="tut-close" onclick="cerrarNudgeCard()" style="font-size:11px;opacity:0.6;">✕</button>
    </div>
    <div class="novi-nudge-body">${mensaje}</div>
    <div class="novi-nudge-actions">
      <button class="novi-btn-action" data-extension="ext_simulator" onclick="abrirSimuladorCompra()">${isEn ? "Purchase Simulator" : "Simulador de Compra"}</button>
      <button class="novi-btn-action" onclick="irA('ia')" style="background:rgba(255,255,255,0.05);color:var(--text2);">${isEn ? "NOVI AI Advisor" : "Asesor NOVI AI"}</button>
    </div>
  `;
  if (window.NovyraExtensions && typeof window.NovyraExtensions.applyDOMVisibility === "function") {
    window.NovyraExtensions.applyDOMVisibility();
  }
}

function cerrarNudgeCard() {
  const el = document.getElementById("noviAiNudgeCard");
  if (el) el.style.display = "none";
}

function abrirSimuladorCompra() {
  if (typeof window.activarExtensionAutomaticamente === "function") {
    window.activarExtensionAutomaticamente("ext_simulator");
  }
  const modal = document.getElementById("modalSimuladorCompra");
  if (!modal) return;
  modal.style.display = "flex";
  let resWrap = document.getElementById("simResultadoWrap");
  if (resWrap) resWrap.style.display = "none";
  let sM = document.getElementById("simMonto"), sC = document.getElementById("simConcepto");
  if (sM) sM.value = "";
  if (sC) sC.value = "";

  // Cargar cuentas en el selector del simulador
  const cSel = document.getElementById("simCuenta");
  if (cSel) {
    const cuentas = typeof cargarCuentas === "function" ? cargarCuentas() : [];
    cSel.innerHTML = cuentas.map(c => {
      if (c.tipo === "credito") {
        const cupoLibre = Math.max(0, (c.limiteCredito || 0) - (c.deudaActual || 0));
        return `<option value="${c.id}">${c.icono || '💳'} ${c.nombre} (Cupo libre: ${fmtMoneda(cupoLibre)})</option>`;
      } else {
        return `<option value="${c.id}">${c.icono || '🏦'} ${c.nombre} (Saldo: ${fmtMoneda(c.saldo || 0)})</option>`;
      }
    }).join("");
  }

  if (typeof lucide !== "undefined") lucide.createIcons();
}

function cerrarSimuladorCompra() {
  const modal = document.getElementById("modalSimuladorCompra");
  if (modal) modal.style.display = "none";
}

function evaluarSimulacionCompra() {
  const elSimM = document.getElementById("simMonto");
  const elSimC = document.getElementById("simConcepto");
  const val = parseFloat(elSimM ? elSimM.value : "0");
  const conc = (elSimC ? elSimC.value.trim() : "") || "Compra proyectada";
  const resWrap = document.getElementById("simResultadoWrap");
  if (!resWrap) return;

  if (isNaN(val) || val <= 0) {
    return toast(T("tMontoMal"), "warn");
  }

  const mHoy = totalHoyGastos();
  const lim = parseFloat(localStorage.getItem("limiteDiario") || "0");
  const ingr = parseFloat(localStorage.getItem("ingresoMensual") || "0");
  const tMes = gastos.reduce((s, g) => {
    const f = parseFechaLocal(g.fecha);
    return (f.getMonth() === mesHoy() && f.getFullYear() === anioHoy()) ? s + g.monto : s;
  }, 0);

  // Cálculo de días restantes del mes y Disponible Real
  const hoy = new Date();
  const ultimoDiaMes = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0).getDate();
  const diaActual = hoy.getDate();
  const diasRestantes = Math.max(1, ultimoDiaMes - diaActual + 1);

  const dispReal = typeof obtenerDisponibleReal === "function" ? obtenerDisponibleReal() : (ingr > 0 ? (ingr - tMes) : 0);
  const dispRestanteAntes = Math.max(0, dispReal);
  const diarioAntes = Math.round(dispRestanteAntes / diasRestantes);
  const dispRestanteDespues = dispReal - val;
  const diarioDespues = Math.max(0, Math.round(dispRestanteDespues / diasRestantes));
  const impactoDiario = diarioAntes - diarioDespues;

  let estadoClass = "segura";
  let titulo = "COMPRA COMPATIBLE";
  let recomendacion = "";

  const dispMensual = ingr > 0 ? (ingr - tMes) : null;

  if (dispMensual !== null && val > dispMensual) {
    estadoClass = "riesgo";
    titulo = "RIESGO FINANCIERO ALTO";
    recomendacion = `Esta compra de <strong>${fmtMoneda(val)}</strong> supera tu dinero disponible mensual restante (${fmtMoneda(dispMensual)}). Te recomendamos postergarla o financiarla sin comprometer tu liquidez básica.`;
  } else if (lim > 0 && (mHoy + val) > lim) {
    estadoClass = "precaucion";
    titulo = "PRECAUCIÓN DE TOPE DIARIO";
    recomendacion = `La compra se ajusta a tu ingreso mensual, pero hará que superes tu límite diario por <strong>${fmtMoneda((mHoy + val) - lim)}</strong>.`;
  } else {
    estadoClass = "segura";
    titulo = "COMPRA COMPATIBLE";
    recomendacion = `¡Adelante! La compra de <strong>${fmtMoneda(val)}</strong> en "${conc}" mantiene tu presupuesto en verde. Conservarás <strong>${fmtMoneda(Math.max(0, dispRestanteDespues))}</strong> disponibles este mes.`;
  }

  // Evaluación de la cuenta seleccionada
  const elSimCu = document.getElementById("simCuenta");
  const cId = elSimCu ? elSimCu.value : "";
  const cuentas = typeof cargarCuentas === "function" ? cargarCuentas() : [];
  const cSel = cuentas.find(c => c.id === cId) || cuentas[0];
  let cuentaInfoHtml = "";

  if (cSel) {
    if (cSel.tipo === "credito") {
      const cupoLibreAntes = Math.max(0, (cSel.limiteCredito || 0) - (cSel.deudaActual || 0));
      const cupoLibreDespues = cupoLibreAntes - val;
      const sinCupo = cupoLibreDespues < 0;
      cuentaInfoHtml = `
        <div style="background:rgba(168,85,247,0.08);border:1px solid rgba(168,85,247,0.25);border-radius:12px;padding:10px;margin-top:10px;font-size:11.5px;text-align:left;">
          <div style="font-weight:800;color:#c084fc;margin-bottom:4px;">Saldo en ${cSel.nombre}:</div>
          <div>Cupo disponible: <strong>${fmtMoneda(cupoLibreAntes)}</strong> ➔ <strong style="color:${sinCupo ? '#ef4444' : '#22c55e'};">${fmtMoneda(Math.max(0, cupoLibreDespues))}</strong></div>
          ${sinCupo ? `<div style="color:#ef4444;font-weight:700;margin-top:3px;">Esta compra sobrepasa tu cupo libre en ${fmtMoneda(Math.abs(cupoLibreDespues))}.</div>` : ''}
        </div>
      `;
    } else {
      const saldoAntes = Number(cSel.saldo) || 0;
      const saldoDespues = saldoAntes - val;
      const saldoInsuficiente = saldoDespues < 0;
      cuentaInfoHtml = `
        <div style="background:rgba(59,130,246,0.08);border:1px solid rgba(59,130,246,0.25);border-radius:12px;padding:10px;margin-top:10px;font-size:11.5px;text-align:left;">
          <div style="font-weight:800;color:#60a5fa;margin-bottom:4px;">Saldo en ${cSel.nombre}:</div>
          <div>Saldo en cuenta: <strong>${fmtMoneda(saldoAntes)}</strong> ➔ <strong style="color:${saldoInsuficiente ? '#ef4444' : '#22c55e'};">${fmtMoneda(saldoDespues)}</strong></div>
          ${saldoInsuficiente ? `<div style="color:#ef4444;font-weight:700;margin-top:3px;">Fondos insuficientes en esta cuenta (faltan ${fmtMoneda(Math.abs(saldoDespues))}).</div>` : ''}
        </div>
      `;
    }
  }

  const diarioInfoHtml = `
    <div style="background:var(--card2);border:1px solid var(--border);border-radius:12px;padding:10px;margin-top:10px;font-size:11.5px;text-align:left;">
      <div style="font-weight:800;color:var(--text);margin-bottom:4px;">Impacto en tu Presupuesto Diario (${diasRestantes} días restantes):</div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-top:4px;">
        <span style="color:var(--muted);">Disponible por día:</span>
        <span><strong style="color:var(--muted);">${fmtMoneda(diarioAntes)}/día</strong> ➔ <strong style="color:${diarioDespues < 15000 ? '#ef4444' : '#22c55e'};">${fmtMoneda(diarioDespues)}/día</strong></span>
      </div>
      <div style="font-size:10.5px;color:#d97706;font-weight:600;margin-top:3px;">
        Reduce tu margen de gasto seguro en <strong>-${fmtMoneda(impactoDiario)}/día</strong> de aquí a fin de mes.
      </div>
    </div>
  `;

  resWrap.style.display = "block";
  resWrap.innerHTML = `
    <div class="sim-veredicto-box ${estadoClass}">
      <div style="font-weight:800;font-size:14px;margin-bottom:6px;">${titulo}</div>
      <div>${recomendacion}</div>
    </div>
    ${diarioInfoHtml}
    ${cuentaInfoHtml}
  `;
}

function interpretarBusquedaNatural(q) {
  if (!q) return null;
  const qNorm = normalizarTexto(q);

  let montoMayor = null;
  const matchMayor = qNorm.match(/(?:mayor|mas|superiore?s?|>)\s*(?:a|de)?\s*\$?([0-9kK\.\,]+)/);
  if (matchMayor) {
    let raw = matchMayor[1].toLowerCase().replace(/,/g, '');
    if (raw.endsWith('k')) raw = parseFloat(raw.replace('k', '')) * 1000;
    else raw = parseFloat(raw);
    if (!isNaN(raw)) montoMayor = raw;
  }

  let montoMenor = null;
  const matchMenor = qNorm.match(/(?:menor|menos|inferiore?s?|<)\s*(?:a|de)?\s*\$?([0-9kK\.\,]+)/);
  if (matchMenor) {
    let raw = matchMenor[1].toLowerCase().replace(/,/g, '');
    if (raw.endsWith('k')) raw = parseFloat(raw.replace('k', '')) * 1000;
    else raw = parseFloat(raw);
    if (!isNaN(raw)) montoMenor = raw;
  }

  if (montoMayor !== null || montoMenor !== null) {
    return { montoMayor, montoMenor };
  }
  return null;
}

async function activarNotificaciones() {
  if (!notifDisponibles) return toast(T("tNotifNoSop"), "warn");
  try {
    if (LocalNotifications) {
      let perm = await LocalNotifications.requestPermissions();
      if (perm.display === "granted") {
        localStorage.setItem("notifPermiso", "granted");
        actualizarEstadoNotif();
        toast(T("tNotifOk"));
        await enviarNotif(T("notifBienvenidaTitulo"), T("notifBienvenidaCuerpo"));
      } else toast(T("tNotifDenegada"), "error");
    } else {
      let p = await Notification.requestPermission();
      localStorage.setItem("notifPermiso", p);
      actualizarEstadoNotif();
      if (p === "granted") {
        toast(T("tNotifOk"));
        new Notification(T("notifBienvenidaTitulo"), { body: T("notifBienvenidaCuerpo") });
      } else toast(T("tNotifDenegada"), "error");
    }
  } catch (e) { toast(T("tNotifError"), "error"); }
}

function actualizarEstadoNotif() {
  let p = localStorage.getItem("notifPermiso");
  let dot = document.getElementById("notifDot");
  let text = document.getElementById("notifEstado");
  if (dot && text) {
    if (p === "granted") {
      dot.className = "notif-dot verde";
      text.innerText = T("notifActivas");
    } else {
      dot.className = "notif-dot gris";
      text.innerText = T("notifInactivas");
    }
  }
}

async function sincronizarWidget() {
  if (!window.Capacitor?.isNativePlatform()) return;
  try {
    const { Preferences } = window.Capacitor?.Plugins || {};
    if (!Preferences) return;

    const totalMes = gastos.reduce((s, g) => {
      const f = new Date(g.fecha);
      return f.getMonth() === mesHoy() && f.getFullYear() === anioHoy()
        ? s + g.monto : s;
    }, 0);

    const limite = localStorage.getItem("limiteDiario") || "0";
    const dispReal = typeof obtenerDisponibleReal === "function" ? obtenerDisponibleReal() : 0;

    await Preferences.set({ key: "widget_moneda", value: moneda });
    await Preferences.set({ key: "widget_disponibleReal", value: String(dispReal) });
    await Preferences.set({ key: "widget_totalMes", value: String(totalMes) });
    await Preferences.set({ key: "widget_totalHoy", value: String(totalHoyGastos()) });
    await Preferences.set({ key: "widget_racha", value: String(calcularRacha()) });
    await Preferences.set({ key: "widget_limite", value: limite });

    if (window.Android && typeof window.Android.actualizarWidgetNativo === "function") {
      window.Android.actualizarWidgetNativo();
    }
  } catch (e) {
    console.error("Widget sync error:", e);
  }
}

function actualizarChip() {
  let val = document.getElementById("fechaGasto")?.value;
  let chip = document.getElementById("fechaChip"), txt = document.getElementById("fechaTxt");
  if (!chip || !txt) return;
  if (!val) { chip.style.display = "none"; return; }
  let hoy = new Date().toISOString().split("T")[0];
  chip.style.display = "inline-flex";
  txt.innerText = val === hoy ? T("hoy") : new Date(val + "T12:00:00").toLocaleDateString(T("locale"), { day: "numeric", month: "short", year: "numeric" });
}

function selEtiqueta(e) {
  etiquetaSel = e;
  ["ninguna", "necesario", "lujo", "urgente", "ahorro"].forEach(k => {
    document.getElementById("et-" + k)?.classList.toggle("sel", (e === '' && k === "ninguna") || (e === k));
  });
}

function etiquetaHTML(e) {
  if (!e) return "";
  const M = { necesario: "etiqueta-necesario", lujo: "etiqueta-lujo", urgente: "etiqueta-urgente", ahorro: "etiqueta-ahorro" };
  const L = { necesario: "Nec.", lujo: "Lujo", urgente: "Urg.", ahorro: "Ahorro" };
  return `<span class="etiqueta ${M[e] || ''}">${L[e] || e}</span>`;
}

function abrirBottomSheetGasto() {
  const backdrop = document.getElementById("backdropGasto");
  if (!backdrop) return;
  if (typeof cargarCuentasEnSelects === "function") cargarCuentasEnSelects();
  if (typeof evaluarMostrarCuotasGasto === "function") evaluarMostrarCuotasGasto();
  backdrop.style.display = "flex";
  requestAnimationFrame(() => backdrop.classList.add("visible"));
  setTimeout(() => { document.getElementById("monto")?.focus(); }, 150);
  if (typeof lucide !== "undefined") lucide.createIcons();
}

function cerrarBottomSheetGasto() {
  const backdrop = document.getElementById("backdropGasto");
  if (!backdrop) return;
  backdrop.classList.remove("visible");
  setTimeout(() => { backdrop.style.display = "none"; }, 300);
}

function cerrarBottomSheetGastoOnBackdrop(e) {
  if (e.target.id === "backdropGasto") cerrarBottomSheetGasto();
}

function evaluarMostrarCuotasGasto() {
  const cuentaId = document.getElementById("gastoCuenta")?.value;
  const wrap = document.getElementById("gastoCuotasWrap");
  if (!wrap) return;
  if (typeof cargarCuentas === "function") {
    const cuentas = cargarCuentas();
    const c = cuentas.find(x => x.id === cuentaId);
    wrap.style.display = (c && c.tipo === "credito") ? "block" : "none";
  }
}

async function agregarGasto() {
  let mntEl = document.getElementById("monto");
  let catEl = document.getElementById("categoria");
  let fecEl = document.getElementById("fechaGasto");
  let notaEl = document.getElementById("nota");
  let cuentaEl = document.getElementById("gastoCuenta");
  let cuotasEl = document.getElementById("gastoCuotas");

  let monto = parseFloat(mntEl?.value || "0");
  let cat = catEl?.value || "Otros";
  let fi = fecEl?.value || "";
  let fecha = fi ? new Date(fi + "T12:00:00").toISOString() : new Date().toISOString();
  let nota = notaEl?.value.trim() || "";
  let cuentaId = cuentaEl?.value || "efectivo";
  let cuotas = parseInt(cuotasEl?.value || "1");

  if (!monto || monto <= 0) return toast(T("tMontoMal"), "warn");
  let cop = toCOP(monto);

  // Actualizar saldo de la cuenta (restaurando saldo anterior si se está editando)
  if (typeof cargarCuentas === "function") {
    const cuentas = cargarCuentas();
    if (editandoId) {
      let gOld = gastos.find(x => x.id === editandoId);
      if (gOld && gOld.cuentaId) {
        const cOld = cuentas.find(c => c.id === gOld.cuentaId);
        if (cOld) {
          if (cOld.tipo === "credito") {
            cOld.deudaActual = Math.max(0, (Number(cOld.deudaActual) || 0) - (Number(gOld.monto) || 0));
          } else {
            cOld.saldo = (Number(cOld.saldo) || 0) + (Number(gOld.monto) || 0);
          }
        }
      }
    }
    const cMatch = cuentas.find(c => c.id === cuentaId);
    if (cMatch) {
      if (cMatch.tipo === "credito") {
        cMatch.deudaActual = (Number(cMatch.deudaActual) || 0) + cop;
      } else {
        cMatch.saldo = Math.max(0, (Number(cMatch.saldo) || 0) - cop);
      }
    }
    guardarCuentas(cuentas);
  }

  if (editandoId) {
    let g = gastos.find(x => x.id === editandoId);
    if (g) {
      g.monto = cop; g.categoria = cat; g.fecha = fecha;
      g.nota = nota; g.etiqueta = etiquetaSel;
      g.cuentaId = cuentaId; g.cuotas = cuotas;
      g.foto = fotoTempBase64 || g.foto || null;
    }
    etiquetaSel = ""; selEtiqueta("");
    editandoId = null;
    let btnG = document.getElementById("L-btnGasto");
    if (btnG) btnG.innerText = T("btnGasto");
    toast(T("tGastoEditOk"));
  } else {
    gastos.push({
      id: Date.now(),
      monto: cop,
      categoria: cat,
      fecha,
      nota,
      esRecurrente: false,
      etiqueta: etiquetaSel,
      cuentaId,
      cuotas,
      cuotaActual: 1,
      foto: fotoTempBase64 || null
    });
    etiquetaSel = ""; selEtiqueta("");
    toast(T("tGastoOk")); verificarPresupuesto(cat); verificarLimiteDiario(cop);
    if (typeof ganarXP === "function") ganarXP(10, "Registro de gasto");
    if (typeof renderWidgetNivel === "function") renderWidgetNivel();
  }

  guardar();
  if (mntEl) mntEl.value = "";
  if (notaEl) notaEl.value = "";
  catManualModificada = false;
  renderCatChips();
  mostrar();
  if (typeof renderCuentas === "function") renderCuentas();
  limpiarFormularioFoto();
  programarNotificacionesInteligentes().catch(e => console.warn("Notif:", e));
  cerrarBottomSheetGasto();
}

// ── BANNER NOTIFICACIÓN BANCARIA (PRODUCTION GRADE) ─────────────
let gastoNotifTemp = null;
let notifBannerTimer = null;

function onNotificacionBancariaDetectada(data, esPrueba = false) {
  if (typeof parsearNotificacionBancaria !== "function") return;
  const res = parsearNotificacionBancaria(data, esPrueba);
  if (!res) return;

  // Si tiene monto > 0 y no es sinMonto: auto-registro 100% silencioso (PROHIBIDO abrir banners o modales)
  if (res.monto > 0 && !res.sinMonto) {
    if (typeof ejecutarRegistroAutomatico === "function") {
      ejecutarRegistroAutomatico(res, false);
    }
    return;
  }

  // Si es sin monto: modal morado de Nequi
  if (res.sinMonto || res.monto <= 0) {
    if (typeof abrirModalCompletarMontoNequi === "function") {
      abrirModalCompletarMontoNequi(res);
    }
    return;
  }

  gastoNotifTemp = res;

  const banner = document.getElementById("bannerNotifBancaria");
  const bancoEl = document.getElementById("notifBannerBanco");
  const montoEl = document.getElementById("notifBannerMonto");
  const comercioEl = document.getElementById("notifBannerComercio");

  if (bancoEl) bancoEl.innerText = `${res.iconoBanco || '⚡'} ${res.entidad}`;
  if (montoEl) montoEl.innerText = fmtMoneda(res.monto, true) + (res.notaExtra ? ` ${res.notaExtra}` : "");
  if (comercioEl) comercioEl.innerText = res.comercio;

  if (banner) {
    banner.style.display = "block";
    if (typeof vibrarNativo === "function") {
      vibrarNativo(200);
    } else if (window.Android && typeof window.Android.vibrar === "function") {
      window.Android.vibrar(200);
    } else if (navigator.vibrate) {
      try { navigator.vibrate([100, 50, 100]); } catch(e){}
    }
    if (notifBannerTimer) clearTimeout(notifBannerTimer);
    // Auto descartar a los 12 segundos si el usuario no interactúa
    notifBannerTimer = setTimeout(() => {
      cerrarBannerNotifBancaria();
    }, 12000);
  }
}

function cerrarBannerNotifBancaria() {
  const banner = document.getElementById("bannerNotifBancaria");
  if (banner) banner.style.display = "none";
  if (notifBannerTimer) clearTimeout(notifBannerTimer);
  gastoNotifTemp = null;
}

function confirmarGastoNotifDetectado() {
  if (!gastoNotifTemp) return;
  const cop = toCOP(gastoNotifTemp.monto);
  const nuevo = {
    id: Date.now(),
    monto: cop,
    categoria: gastoNotifTemp.categoria || "Otros",
    fecha: new Date().toISOString(),
    nota: `${gastoNotifTemp.comercio} (${gastoNotifTemp.entidad})${gastoNotifTemp.notaExtra ? ' ' + gastoNotifTemp.notaExtra : ''}`,
    esRecurrente: false,
    etiqueta: "necesario"
  };

  if (typeof cargarCuentas === "function") {
    const cuentas = cargarCuentas();
    const cMatch = cuentas.find(c => c.nombre.toLowerCase().includes(gastoNotifTemp.entidad.toLowerCase()));
    if (cMatch) {
      nuevo.cuentaId = cMatch.id;
      if (cMatch.tipo !== "credito") {
        cMatch.saldo = Math.max(0, (cMatch.saldo || 0) - cop);
        guardarCuentas(cuentas);
      }
    }
  }

  gastos.push(nuevo);
  guardar();
  mostrar();
  if (typeof renderCuentas === "function") renderCuentas();
  verificarPresupuesto(nuevo.categoria);
  verificarLimiteDiario(cop);

  // Auto-Detección y Registro en el Radar de Suscripciones
  if (window.SubscriptionsRadar && typeof window.SubscriptionsRadar.detectarYRegistrarSuscripcionAutomatica === "function") {
    try {
      window.SubscriptionsRadar.detectarYRegistrarSuscripcionAutomatica({
        comercio: gastoNotifTemp.comercio,
        monto: cop,
        fecha: nuevo.fecha,
        entidad: gastoNotifTemp.entidad,
        categoria: nuevo.categoria,
        rawText: gastoNotifTemp.rawText || "",
        rawTitle: gastoNotifTemp.rawTitle || ""
      });
    } catch (e) {
      console.warn("Error en auto-registro de suscripción:", e);
    }
  }

  cerrarBannerNotifBancaria();
  toast(idioma === "es" ? `Gasto de ${gastoNotifTemp.entidad} registrado` : "Expense auto-registered ⚡");
}

function editarGastoNotifDetectado() {
  if (!gastoNotifTemp) return;
  abrirBottomSheetGasto();
  const mntEl = document.getElementById("monto");
  const catEl = document.getElementById("categoria");
  const notaEl = document.getElementById("nota");

  if (mntEl) mntEl.value = gastoNotifTemp.monto;
  if (catEl) catEl.value = gastoNotifTemp.categoria || "Otros";
  if (notaEl) notaEl.value = `${gastoNotifTemp.comercio} (${gastoNotifTemp.entidad})`;

  cerrarBannerNotifBancaria();
}

function solicitarPermisoLectorNotificaciones() {
  if (window.Android && typeof window.Android.abrirConfiguracionPermisoNotificaciones === "function") {
    window.Android.abrirConfiguracionPermisoNotificaciones();
    toast(idioma === "es" ? "Otorga permiso a NOVYRA en la lista de accesos" : "Grant NOVYRA permission in the list");
  } else if (window.Android && typeof window.Android.abrirAjustesLectorNotificaciones === "function") {
    window.Android.abrirAjustesLectorNotificaciones();
    toast(idioma === "es" ? "Otorga permiso a NOVYRA en la lista" : "Grant NOVYRA permission in the list");
  } else {
    toast(idioma === "es" ? "Disponible en la app instalada en Android" : "Available in native Android app", "info");
  }
}

function simularNotificacionBancaria() {
  if (typeof abrirBandejaNotificacionesBancarias === "function") {
    abrirBandejaNotificacionesBancarias();
  } else {
    abrirSimuladorBancario();
  }
}

function abrirSimuladorBancario() {
  if (typeof abrirBandejaNotificacionesBancarias === "function") {
    abrirBandejaNotificacionesBancarias();
  } else {
    const modal = document.getElementById("modalSimuladorBancario");
    if (modal) modal.style.display = "flex";
  }
}

function cerrarSimuladorBancario() {
  const modal = document.getElementById("modalSimuladorBancario");
  if (modal) modal.style.display = "none";
}

function ejecutarSimulacionBanco(bankKey) {
  let banco = "Bancolombia";
  let monto = 45000;
  let comercio = "Éxito";

  switch(bankKey) {
    case "nequi":
      banco = "Nequi"; monto = 25000; comercio = "Juan Valdez"; break;
    case "bancolombia":
      banco = "Bancolombia"; monto = 85500; comercio = "Éxito"; break;
    case "nu":
      banco = "Nu Bank"; monto = 18900; comercio = "Spotify"; break;
    case "daviplata":
      banco = "DaviPlata"; monto = 15000; comercio = "Cruz Verde"; break;
    case "bbva":
      banco = "BBVA"; monto = 95000; comercio = "El Corral"; break;
    case "chase":
      banco = "Chase Bank"; monto = 28500; comercio = "Whole Foods"; break;
    case "mercadopago":
      banco = "Mercado Pago"; monto = 42000; comercio = "Primax"; break;
    case "davivienda":
      banco = "Davivienda"; monto = 150000; comercio = "Falabella"; break;
  }

  cerrarSimuladorBancario();
  if (typeof probarNotificacionSimulada === "function") {
    probarNotificacionSimulada(banco, monto, comercio);
  } else {
    onNotificacionBancariaDetectada({ title: banco, text: `Compra por $${monto} en ${comercio} aprobada`, packageName: "com.banco" }, true);
  }
}

function ejecutarSimulacionPersonalizada() {
  const txtInput = document.getElementById("simCustomTexto");
  const val = txtInput ? txtInput.value.trim() : "";
  if (!val) {
    toast(idioma === "es" ? "Ingresa un texto de notificación de prueba" : "Enter a test notification text", "warn");
    return;
  }
  cerrarSimuladorBancario();
  if (typeof probarTextoPersonalizadoNotif === "function") {
    const inp = document.getElementById("inputCustomSimNotif");
    if (inp) inp.value = val;
    probarTextoPersonalizadoNotif();
  } else {
    onNotificacionBancariaDetectada({ title: "Banco Test", text: val, packageName: "com.banco.test" }, true);
  }
  if (txtInput) txtInput.value = "";
}

function toggleAutoNotifBancarias(activo) {
  localStorage.setItem("autoNotifBancariasActivo", String(activo));
  if (activo) {
    solicitarPermisoLectorNotificaciones();
    toast(idioma === "es" ? "Auto-registro Bancario activado" : "Auto-registry enabled");
  } else {
    toast(idioma === "es" ? "Auto-registro Bancario desactivado" : "Auto-registry disabled");
  }
  actualizarEstadoToggleAutoNotif();
}

function actualizarEstadoToggleAutoNotif() {
  const chk = document.getElementById("toggleAutoNotifBancaria");
  if (chk) {
    chk.checked = (localStorage.getItem("autoNotifBancariasActivo") !== "false");
  }
}

function solicitarExclusionBateriaApp() {
  if (window.Android && typeof window.Android.solicitarExclusionBateria === "function") {
    window.Android.solicitarExclusionBateria();
    toast(idioma === "es" ? "Selecciona 'Sin restricciones' para no pausar las notificaciones bancarias" : "Select 'Unrestricted' for continuous background notifications", "info");
  } else {
    toast(idioma === "es" ? "Ajuste disponible en la app instalada en Android" : "Available in Android app", "info");
  }
}

function verHistorialNotificacionesCapturadas() {
  if (typeof abrirBandejaNotificacionesBancarias === "function") {
    abrirBandejaNotificacionesBancarias();
  } else {
    const modal = document.getElementById("modalNotifHistorial");
    if (modal) modal.style.display = "flex";
  }
}

function cerrarModalNotifHistorial() {
  const modal = document.getElementById("modalNotifHistorial");
  if (modal) modal.style.display = "none";
}



let gastoEliminadoTemp = null;
let undoTimer = null;

function eliminarGasto(id) {
  gastoEliminadoTemp = gastos.find(g => String(g.id) === String(id));
  if (gastoEliminadoTemp && gastoEliminadoTemp.cuentaId && typeof cargarCuentas === "function") {
    const cuentas = cargarCuentas();
    const cMatch = cuentas.find(c => c.id === gastoEliminadoTemp.cuentaId);
    if (cMatch) {
      if (cMatch.tipo === "credito") {
        cMatch.deudaActual = Math.max(0, (Number(cMatch.deudaActual) || 0) - (Number(gastoEliminadoTemp.monto) || 0));
      } else {
        cMatch.saldo = (Number(cMatch.saldo) || 0) + (Number(gastoEliminadoTemp.monto) || 0);
      }
      guardarCuentas(cuentas);
      if (typeof renderCuentas === "function") renderCuentas();
    }
  }
  gastos = gastos.filter(g => String(g.id) !== String(id));
  guardar();
  mostrar();
  if (undoTimer) clearTimeout(undoTimer);
  mostrarToastUndo();
  undoTimer = setTimeout(() => {
    gastoEliminadoTemp = null;
    ocultarToastUndo();
  }, 5000);
}

function deshacerEliminar() {
  if (!gastoEliminadoTemp) return;
  if (gastoEliminadoTemp.cuentaId && typeof cargarCuentas === "function") {
    const cuentas = cargarCuentas();
    const cMatch = cuentas.find(c => c.id === gastoEliminadoTemp.cuentaId);
    if (cMatch) {
      if (cMatch.tipo === "credito") {
        cMatch.deudaActual = (Number(cMatch.deudaActual) || 0) + (Number(gastoEliminadoTemp.monto) || 0);
      } else {
        cMatch.saldo = Math.max(0, (Number(cMatch.saldo) || 0) - (Number(gastoEliminadoTemp.monto) || 0));
      }
      guardarCuentas(cuentas);
      if (typeof renderCuentas === "function") renderCuentas();
    }
  }
  gastos.push(gastoEliminadoTemp);
  gastos.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
  gastoEliminadoTemp = null;
  if (undoTimer) clearTimeout(undoTimer);
  guardar();
  mostrar();
  ocultarToastUndo();
  toast(idioma === "es" ? "Gasto restaurado" : "Expense restored");
}

function mostrarToastUndo() {
  let el = document.getElementById("toastUndo");
  if (!el) {
    el = document.createElement("div");
    el.id = "toastUndo";
    document.body.appendChild(el);
  }
  el.innerHTML = `
<span>${idioma === "es" ? "Gasto eliminado" : "Expense deleted"}</span>
<button onclick="deshacerEliminar()">
  <i data-lucide="rotate-ccw" style="width:13px;height:13px;"></i>
  ${idioma === "es" ? "Deshacer" : "Undo"}
</button>
`;
  el.classList.add("visible");
  if (typeof lucide !== "undefined") lucide.createIcons();
}

function ocultarToastUndo() {
  const el = document.getElementById("toastUndo");
  if (el) el.classList.remove("visible");
}

function editarGasto(id) {
  let g = gastos.find(x => String(x.id) === String(id)); if (!g) return;
  let dv = moneda === "COP" ? g.monto : +(g.monto * (tasas[moneda] || 1)).toFixed(moneda === "USD" ? 4 : 0);
  document.getElementById("monto").value = dv;
  document.getElementById("categoria").value = g.categoria;
  let fs = new Date(g.fecha).toISOString().split("T")[0];
  document.getElementById("fechaGasto").value = fs; actualizarChip();
  document.getElementById("nota").value = g.nota || "";
  etiquetaSel = g.etiqueta || ""; selEtiqueta(etiquetaSel);
  editandoId = g.id;
  let btnG = document.getElementById("L-btnGasto");
  if (btnG) btnG.innerText = T("guardarCambios");
  toast(T("tEditando"));
  abrirBottomSheetGasto();
  const cSel = document.getElementById("gastoCuenta");
  if (cSel && g.cuentaId) cSel.value = g.cuentaId;
  const cuoSel = document.getElementById("gastoCuotas");
  if (cuoSel) cuoSel.value = String(g.cuotas || 1);
  if (typeof alCambiarCuentaGasto === "function") alCambiarCuentaGasto();
  if (g.foto) {
    fotoTempBase64 = g.foto;
    mostrarPreviewFoto(g.foto);
  } else {
    limpiarFormularioFoto();
  }
}

function abrirOpcionesGasto(id) {
  if (window._haHechoSwipeReciente) return;
  const g = gastos.find(x => String(x.id) === String(id));
  if (!g) return;

  let modal = document.getElementById("modalOpcionesGasto");
  if (!modal) {
    const div = document.createElement("div");
    div.id = "modalOpcionesGasto";
    div.className = "modal-overlay oculto";
    div.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.75);backdrop-filter:blur(10px);z-index:99999;display:none;align-items:flex-end;justify-content:center;padding:16px;";
    document.body.appendChild(div);
    modal = div;
  }

  const montoFmt = typeof fmtMoneda === "function" ? fmtMoneda(g.monto) : `$${g.monto}`;
  const fFmt = new Date(g.fecha).toLocaleDateString(typeof T === "function" ? T("locale") : "es-CO", { day: "2-digit", month: "short", year: "numeric" });

  modal.innerHTML = `
    <div class="modal-card card" style="max-width:430px;width:100%;background:var(--card);border-radius:26px 26px 20px 20px;padding:20px 20px 24px;border:1px solid var(--border2);box-shadow:0 -12px 40px rgba(0,0,0,0.45);animation:slideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1);">
      <!-- Grab Bar -->
      <div style="width:36px;height:4px;border-radius:2px;background:var(--border2);margin:0 auto 16px;"></div>

      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:18px;padding-bottom:14px;border-bottom:1px solid var(--border);">
        <div style="flex:1;min-width:0;">
          <div style="font-size:11px;color:var(--muted);font-weight:700;text-transform:uppercase;letter-spacing:0.6px;">${g.categoria} • ${fFmt}</div>
          <h3 style="margin:4px 0 0;font-size:16px;font-weight:800;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${g.nota || g.categoria}</h3>
        </div>
        <div style="font-size:18px;font-weight:900;color:var(--verde);flex-shrink:0;text-align:right;">${montoFmt}</div>
      </div>

      <div style="display:flex;flex-direction:column;gap:10px;">
        <button onclick="cerrarOpcionesGasto(); editarGasto('${g.id}')" style="width:100%;margin:0;padding:13px;font-size:14px;font-weight:800;border-radius:14px;background:linear-gradient(135deg,#22c55e,#16a34a);color:#022c16;display:flex;align-items:center;justify-content:center;gap:8px;border:none;box-shadow:0 4px 16px rgba(34,197,94,0.35);cursor:pointer;">
          <i data-lucide="pencil" style="width:17px;height:17px;"></i>
          <span>Editar Gasto</span>
        </button>

        ${g.foto ? `
          <button onclick="cerrarOpcionesGasto(); verFotoCompleta('${g.foto}')" class="btn-gris" style="width:100%;margin:0;padding:13px;font-size:14px;font-weight:700;border-radius:14px;display:flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;">
            <i data-lucide="image" style="width:17px;height:17px;"></i>
            <span>Ver Recibo / Factura</span>
          </button>
        ` : ''}

        <button onclick="cerrarOpcionesGasto(); eliminarGasto('${g.id}')" style="width:100%;margin:0;padding:13px;font-size:14px;font-weight:800;border-radius:14px;color:#f87171;border:1px solid rgba(239,68,68,0.25);background:rgba(239,68,68,0.12);display:flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;">
          <i data-lucide="trash-2" style="width:17px;height:17px;"></i>
          <span>Eliminar Gasto</span>
        </button>

        <button onclick="cerrarOpcionesGasto()" style="width:100%;margin-top:2px;padding:12px;font-size:13px;font-weight:600;border-radius:12px;background:transparent;border:none;color:var(--muted);cursor:pointer;">
          Cancelar
        </button>
      </div>
    </div>
  `;

  modal.style.display = "flex";
  requestAnimationFrame(() => modal.classList.remove("oculto"));
  if (typeof lucide !== "undefined") lucide.createIcons();
}

function cerrarOpcionesGasto() {
  const modal = document.getElementById("modalOpcionesGasto");
  if (!modal) return;
  modal.classList.add("oculto");
  setTimeout(() => { modal.style.display = "none"; }, 250);
}

function totalHoyGastos() {
  let s = new Date().toDateString();
  return gastos.reduce((t, g) => parseFechaLocal(g.fecha).toDateString() === s ? t + g.monto : t, 0);
}

function guardarLimiteDiario() {
  let val = parseFloat(document.getElementById("inputLimiteDiario").value);
  if (!val || val <= 0) return toast(T("tLimMal"), "warn");
  localStorage.setItem("limiteDiario", String(toCOP(val)));
  if (typeof window.notificarCambioYBackupDrive === "function") window.notificarCambioYBackupDrive();
  toast(T("limiteDiarioOk", fmtMoneda(toCOP(val))));
  renderLimiteDiario();
  sincronizarWidget();
}

function verificarLimiteDiario(nuevo) {
  let lim = parseFloat(localStorage.getItem("limiteDiario") || "0");
  if (!lim) return;
  let total = totalHoyGastos();
  let pct = (total / lim) * 100;
  if (pct >= 100) { toast(T("limiteDiarioSuperado"), "error"); enviarNotif("🚨 NOVYRA", T("limiteDiarioSuperado"), 2010); }
  else if (pct >= 80) { toast(T("limiteDiarioAlerta", Math.round(pct)), "warn"); }
}

function renderLimiteDiario() {
  let cont = document.getElementById("limiteDiarioContenido"); if (!cont) return;
  let lim = parseFloat(localStorage.getItem("limiteDiario") || "0");
  if (!lim) { cont.innerHTML = `<p style="font-size:12px;color:var(--hint);margin:0;">${T("limiteDiarioNoConf")}</p>`; return; }
  let total = totalHoyGastos();
  let pct = Math.min((total / lim) * 100, 100);
  let col = pct < 70 ? "#22c55e" : pct < 90 ? "#f59e0b" : "#ef4444";
  let estado = pct >= 100 ? T("limiteDiarioSuperado") : pct >= 80 ? T("limiteDiarioAlerta", Math.round(pct)) : T("limiteDiarioBien");
  cont.innerHTML = `<div class="limite-header"><span class="limite-nombre">${fmtMoneda(total)}</span><span class="limite-montos">/ ${fmtMoneda(lim)}</span></div>
<div class="barra-bg"><div class="barra-fill" style="width:${pct}%;background:${col};"></div></div>
<div class="presup-alerta" style="color:${col};margin-top:4px;">${estado}</div>`;
}

function renderSemana() {
  let cont = document.getElementById("semanaGrid"); if (!cont) return;
  let hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  let dias = [];
  for (let i = 6; i >= 0; i--) {
    let d = new Date(hoy); d.setDate(d.getDate() - i);
    let total = gastos.reduce((s, g) => {
      let f = parseFechaLocal(g.fecha); f.setHours(0, 0, 0, 0);
      return f.getTime() === d.getTime() ? s + g.monto : s;
    }, 0);
    dias.push({ d, total, esHoy: i === 0 });
  }
  let maxVal = Math.max(...dias.map(d => d.total), 1);
  let labels = T("diasCortos");
  cont.innerHTML = `<div class="semana-grid">${dias.map(d => {
    let pct = Math.max((d.total / maxVal) * 100, d.total > 0 ? 6 : 0);
    let col = d.esHoy ? "var(--verde)" : d.total > 0 ? "#3b82f6" : "var(--input2)";
    let lbl = labels[(d.d.getDay() + 6) % 7];
    let kstr = d.total >= 1000 ? (d.total / 1000).toFixed(0) + "k" : d.total > 0 ? Math.round(d.total).toLocaleString() : "";
    return `<div class="semana-dia ${d.esHoy ? "semana-hoy" : ""}">
<div class="semana-lbl">${lbl}</div>
<div class="semana-barra-wrap"><div class="semana-barra" style="height:${pct}%;background:${col};"></div></div>
<div class="semana-monto">${kstr}</div>
</div>`;
  }).join("")}</div>`;
}

function setOrden(o) {
  ordenHistorial = o;
  ["fecha", "monto", "cat"].forEach(k => document.getElementById("ord-" + k)?.classList.toggle("sel", k === o));
  mostrar();
}

function parseFechaLocal(fStr) {
  if (!fStr) return new Date();
  if (fStr instanceof Date) return isNaN(fStr.getTime()) ? new Date() : fStr;
  if (typeof fStr === "number") return new Date(fStr);
  if (typeof fStr === "string") {
    let s = fStr.trim();
    if (s.length === 10 && /^\d{4}-\d{2}-\d{2}$/.test(s)) {
      let [y, m, d] = s.split("-").map(Number);
      return new Date(y, m - 1, d, 12, 0, 0);
    }
    if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(s)) {
      let [d, m, y] = s.split("/").map(Number);
      return new Date(y, m - 1, d, 12, 0, 0);
    }
    let parsed = new Date(s);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  return new Date();
}
window.parseFechaLocal = parseFechaLocal;

function rellenarFiltros() {
  let meses = {};
  gastos.forEach(g => {
    let f = parseFechaLocal(g.fecha);
    let k = `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, "0")}`;
    meses[k] = f.toLocaleDateString(T("locale"), { month: "long", year: "numeric" });
  });
  let sm = document.getElementById("filtroMes"); if (!sm) return;
  let av = sm.value;
  sm.innerHTML = `<option value="">${T("todosMeses")}</option>`;
  Object.keys(meses).sort().reverse().forEach(k => { sm.innerHTML += `<option value="${k}"${k === av ? " selected" : ""}>${meses[k]}</option>`; });
  let sc = document.getElementById("filtroCat"), ac = sc ? sc.value : "";
  if (sc) {
    sc.innerHTML = `<option value="">${T("todasCats")}</option>`;
    categorias.forEach(c => { sc.innerHTML += `<option value="${c}"${c === ac ? " selected" : ""}>${c}</option>`; });
  }
}

let filtroRapidoHistorial = "todos"; // "todos" | "hoy" | "recurrentes" | "recibo" | "duplicados"
let alertaDuplicadosOcultaSesion = false;

function detectarIdsPosiblesDuplicados(listaGastos) {
  const ids = new Set();
  const arr = Array.isArray(listaGastos) ? listaGastos : [];
  for (let i = 0; i < arr.length; i++) {
    const a = arr[i];
    if (!a || a.esRecurrente || !(Number(a.monto) > 0)) continue;
    const tA = parseFechaLocal(a.fecha).getTime();
    const nA = String(a.nota || a.categoria || "").trim().toLowerCase().slice(0, 18);
    for (let j = i + 1; j < arr.length; j++) {
      const b = arr[j];
      if (!b || b.esRecurrente || Number(a.monto) !== Number(b.monto)) continue;
      const tB = parseFechaLocal(b.fecha).getTime();
      if (Math.abs(tA - tB) <= 24 * 60 * 60 * 1000) {
        const nB = String(b.nota || b.categoria || "").trim().toLowerCase().slice(0, 18);
        if (a.categoria === b.categoria || (nA && nA === nB)) {
          ids.add(String(a.id));
          ids.add(String(b.id));
        }
      }
    }
  }
  return ids;
}
window.detectarIdsPosiblesDuplicados = detectarIdsPosiblesDuplicados;

function setFiltroRapidoHistorial(modo) {
  filtroRapidoHistorial = modo || "todos";
  mostrar();
}
window.setFiltroRapidoHistorial = setFiltroRapidoHistorial;

function descartarAlertaDuplicadosHistorial() {
  alertaDuplicadosOcultaSesion = true;
  if (filtroRapidoHistorial === "duplicados") filtroRapidoHistorial = "todos";
  mostrar();
}
window.descartarAlertaDuplicadosHistorial = descartarAlertaDuplicadosHistorial;

function mostrar() {
  let hoyStr = new Date().toDateString(), tD = 0, tM = 0, cD = 0, cM = 0;
  gastos.forEach(g => {
    let f = parseFechaLocal(g.fecha);
    if (f.toDateString() === hoyStr) { tD += g.monto; cD++; }
    if (f.getMonth() === mesHoy() && f.getFullYear() === anioHoy()) { tM += g.monto; cM++; }
  });
  let el_tD = document.getElementById("totalDia"); if (el_tD) el_tD.innerText = fmtMoneda(tD);
  let el_tM = document.getElementById("totalMes"); if (el_tM) el_tM.innerText = fmtMoneda(tM);
  let cd = document.getElementById("cntDia"); if (cd) cd.innerText = T("cntGastos", cD);
  let cm = document.getElementById("cntMes"); if (cm) cm.innerText = T("cntGastos", cM);

  let lista = document.getElementById("lista"); if (!lista) return;
  let fm = document.getElementById("filtroMes")?.value || "";
  let fc = document.getElementById("filtroCat")?.value || "";
  let busq = (document.getElementById("buscarInput")?.value || "").toLowerCase().trim();
  const idsDuplicados = detectarIdsPosiblesDuplicados(gastos);
  const isEn = (typeof idioma !== "undefined" ? idioma : "es") === "en";

  let filtrados = gastos.filter(g => {
    let f = parseFechaLocal(g.fecha);
    let mk = `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, "0")}`;
    if (fm && mk !== fm) return false;
    if (fc && g.categoria !== fc) return false;
    if (filtroRapidoHistorial === "hoy" && f.toDateString() !== hoyStr) return false;
    if (filtroRapidoHistorial === "recurrentes" && !g.esRecurrente) return false;
    if (filtroRapidoHistorial === "recibo" && !(g.foto || g.fotoRecibo)) return false;
    if (filtroRapidoHistorial === "duplicados" && !idsDuplicados.has(String(g.id))) return false;
    if (busq) {
      const interp = interpretarBusquedaNatural(busq);
      if (interp) {
        if (interp.montoMayor !== null && g.monto < interp.montoMayor) return false;
        if (interp.montoMenor !== null && g.monto > interp.montoMenor) return false;
      } else {
        let enNota = (g.nota || "").toLowerCase().includes(busq);
        let enCat = g.categoria.toLowerCase().includes(busq);
        let enMonto = fmtMoneda(g.monto).toLowerCase().includes(busq) || String(g.monto).includes(busq);
        if (!enNota && !enCat && !enMonto) return false;
      }
    }
    return true;
  });

  if (ordenHistorial === "monto") filtrados.sort((a, b) => b.monto - a.monto);
  else if (ordenHistorial === "cat") filtrados.sort((a, b) => a.categoria.localeCompare(b.categoria));
  else filtrados.sort((a, b) => parseFechaLocal(b.fecha) - parseFechaLocal(a.fecha));

  const chips = [
    { id: "todos", lbl: isEn ? "All" : "Todos" },
    { id: "hoy", lbl: isEn ? "Today" : "Hoy" },
    { id: "recibo", lbl: isEn ? "With Receipt" : "Con Recibo" },
    { id: "recurrentes", lbl: isEn ? "Recurring" : "Recurrentes" }
  ];
  if (idsDuplicados.size > 0) {
    chips.push({ id: "duplicados", lbl: `${isEn ? "Duplicates" : "Duplicados"} (${idsDuplicados.size})` });
  }

  let smartHeaderHtml = `<div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:6px;margin-bottom:8px;scrollbar-width:none;">
    ${chips.map(ch => {
      const sel = filtroRapidoHistorial === ch.id;
      return `<button type="button" class="btn-sm ${sel ? "" : "btn-gris"}" onclick="setFiltroRapidoHistorial('${ch.id}')" style="width:auto !important;margin:0;padding:5px 11px;border-radius:999px;font-size:11px;font-weight:700;white-space:nowrap;${sel ? "background:rgba(16,185,129,0.18);color:var(--verde);border:1px solid rgba(16,185,129,0.45);" : ""}">${ch.lbl}</button>`;
    }).join("")}
  </div>`;

  if (idsDuplicados.size >= 2 && !alertaDuplicadosOcultaSesion && filtroRapidoHistorial !== "duplicados") {
    smartHeaderHtml += `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 12px;margin-bottom:10px;border-radius:12px;background:rgba(245,158,11,0.1);border:1px solid rgba(245,158,11,0.32);font-size:11.5px;color:#fcd34d;">
      <span style="flex:1;min-width:0;">⚠️ ${isEn ? `Detected <strong>${idsDuplicados.size}</strong> possible duplicate charges (<24h).` : `Detectamos <strong>${idsDuplicados.size}</strong> posibles cobros duplicados (<24h).`}</span>
      <div style="display:flex;gap:6px;flex-shrink:0;">
        <button type="button" class="btn-sm btn-gris" onclick="setFiltroRapidoHistorial('duplicados')" style="padding:4px 9px;font-size:10.5px;margin:0;color:#fde047;border-color:rgba(245,158,11,0.4);">${isEn ? "Review" : "Revisar"}</button>
        <button type="button" class="btn-sm btn-gris" onclick="descartarAlertaDuplicadosHistorial()" style="padding:4px 7px;font-size:10.5px;margin:0;">✕</button>
      </div>
    </div>`;
  }

  let html = smartHeaderHtml;
  if (!filtrados.length) { html += `<div class="empty">${T("sinGastos")}</div>`; }
  else if (ordenHistorial === "fecha") {
    let grupos = {};
    filtrados.forEach(g => {
      let clave = parseFechaLocal(g.fecha).toLocaleDateString(T("locale"));
      if (!grupos[clave]) grupos[clave] = { ts: parseFechaLocal(g.fecha).getTime(), items: [] };
      grupos[clave].items.push(g);
    });
    Object.keys(grupos).sort((a, b) => grupos[b].ts - grupos[a].ts).forEach(f => {
      let tot = 0; html += `<div class="fecha-label">${f}</div>`;
      grupos[f].items.forEach(g => { tot += g.monto; html += gastoHTML(g); });
      html += `<div class="dia-total"><span>${T("totalDia")}</span><span>${fmtMoneda(tot)}</span></div>`;
    });
  } else {
    filtrados.forEach(g => { html += gastoHTML(g); });
  }
  lista.innerHTML = html;

  analizar(); renderPresupuesto(); renderMeta(tM); renderRacha(); renderSemana(); renderLimiteDiario(); renderNoviAiNudge();
  let secCal = document.getElementById("sec-cal"), secTrends = document.getElementById("sec-trends");
  if (secCal && secCal.classList.contains("activa")) generarCalendario();
  if (secTrends && secTrends.classList.contains("activa")) renderTendencias();
  if (typeof lucide !== "undefined") lucide.createIcons();
}

function gastoHTML(g) {
  const notaTexto = g.nota || g.desc || "";
  const fotoUrl = g.foto || g.fotoRecibo || "";
  const ee = etiquetaHTML(g.etiqueta || "");
  const ff = fotoUrl ? `<img class="gasto-foto" src="${fotoUrl}" onclick="event.stopPropagation(); verFotoCompleta('${fotoUrl}')" title="Ver recibo">` : "";
  const nn = notaTexto ? `<div class="gasto-nota"><i data-lucide="message-square" style="width:11px;height:11px;vertical-align:-1px;margin-right:3px;"></i>${notaTexto}</div>` : "";
  const rec = g.esRecurrente ? `<span class="gasto-badge-rec"><i data-lucide="repeat" style="width:9px;height:9px;"></i></span>` : "";

  let cuentaBadge = "";
  if (g.cuentaId && typeof cargarCuentas === "function") {
    try {
      const cObj = cargarCuentas().find(c => String(c.id) === String(g.cuentaId));
      if (cObj && cObj.nombre) {
        cuentaBadge = `<span style="font-size:9.5px;padding:1px 6px;border-radius:6px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);color:var(--muted);font-weight:600;">${cObj.nombre}</span>`;
      }
    } catch (e) {}
  }

  return `
<div class="gasto-item" id="gasto-${g.id}"
  data-id="${g.id}"
  ontouchstart="swipeStart(event, '${g.id}')"
  ontouchmove="swipeMove(event, '${g.id}')"
  ontouchend="swipeEnd(event, '${g.id}')">

  <div class="swipe-bg swipe-delete" onclick="eliminarGasto('${g.id}')">
    <i data-lucide="trash-2" style="width:18px;height:18px;color:#fff;"></i>
  </div>
  <div class="swipe-bg swipe-edit" onclick="editarGasto('${g.id}')">
    <i data-lucide="pencil" style="width:18px;height:18px;color:#fff;"></i>
  </div>

  <div class="gasto-content" onclick="abrirOpcionesGasto('${g.id}')">
    <div class="gasto-left">
      <div class="gasto-cat-icon">${g.categoria.charAt(0).toUpperCase()}</div>
      <div class="gasto-info">
        <div class="gasto-cat-row" style="display:flex;align-items:center;flex-wrap:wrap;gap:5px;">
          <span class="gasto-cat-name">${g.categoria}</span>
          ${rec}${ee}${cuentaBadge}
        </div>
        ${nn}
      </div>
    </div>
    <div class="gasto-right" style="display:flex;align-items:center;gap:6px;">
      <div class="gasto-monto">${fmtMoneda(g.monto)}</div>
      ${ff}
      <button class="btn-sm btn-gris" onclick="event.stopPropagation(); abrirOpcionesGasto('${g.id}')" style="border-radius:8px;padding:3px 7px;margin:0;color:var(--hint);font-size:14px;" title="Opciones">
        ⋮
      </button>
    </div>
  </div>
</div>`;
}

function verFotoCompleta(url) {
  if (!url) return;
  const m = document.getElementById("modalFoto");
  const img = document.getElementById("modalFotoImg");
  if (m && img) {
    img.src = url;
    m.style.display = "flex";
  }
}

function cerrarModalFoto() {
  const m = document.getElementById("modalFoto");
  if (m) m.style.display = "none";
}
window.verFotoCompleta = verFotoCompleta;
window.cerrarModalFoto = cerrarModalFoto;

function limpiarBuscar() { let el = document.getElementById("buscarInput"); if (el) { el.value = ""; mostrar(); } }

function analizar() {
  let dias = {}, tot = 0;
  gastos.forEach(g => {
    let f = parseFechaLocal(g.fecha);
    if (f.getMonth() === mesHoy() && f.getFullYear() === anioHoy()) {
      let d = f.getDate(); dias[d] = (dias[d] || 0) + g.monto; tot += g.monto;
    }
  });
  let diaHoyNum = new Date().getDate();
  let prom = diaHoyNum > 0 ? tot / diaHoyNum : 0;
  let mxD = 0, mxV = 0; for (let d in dias) { if (dias[d] > mxV) { mxV = dias[d]; mxD = d; } }
  let el_p = document.getElementById("promedio"); if (el_p) el_p.innerText = fmtMoneda(prom);
  let el_m = document.getElementById("mayorGasto");
  if (el_m) {
    el_m.innerText = mxD ? `${idioma === "en" ? "Day" : "Día"} ${mxD} (${fmtMoneda(mxV)})` : "—";
  }
}

function getTotalMes(m, a) { return gastos.reduce((s, g) => { let f = new Date(g.fecha); return f.getMonth() === m && f.getFullYear() === a ? s + g.monto : s; }, 0); }
function getDiasMes(m, a) { return new Date(a, m + 1, 0).getDate(); }

function renderTendencias() {
  let grid = document.getElementById("trendGrid"), proyBar = document.getElementById("proyeccionBar"), catList = document.getElementById("catTrendList");
  if (!grid) return;
  let mA = mesHoy() === 0 ? 11 : mesHoy() - 1, aA = mesHoy() === 0 ? anioHoy() - 1 : anioHoy();
  let totAct = getTotalMes(mesHoy(), anioHoy()), totAnt = getTotalMes(mA, aA);
  let diff = totAct - totAnt, diffPct = totAnt > 0 ? Math.round((diff / totAnt) * 100) : 0;
  let diffCol = diff > 0 ? "trend-up" : diff < 0 ? "trend-down" : "trend-neutral";
  let diffStr = (diff > 0 ? "+" : "") + fmtMoneda(Math.abs(diff));
  grid.innerHTML = `
<div class="trend-box"><div class="trend-label">${T("trendMesAnt")}</div><div class="trend-value" style="color:var(--muted)">${fmtMoneda(totAnt)}</div></div>
<div class="trend-box"><div class="trend-label">${T("trendMesAct")}</div><div class="trend-value" style="color:var(--verde)">${fmtMoneda(totAct)}</div><div class="trend-diff ${diffCol}">${diffStr} (${diffPct > 0 ? "+" : ""}${diffPct}%)</div></div>`;
  let dt = new Date().getDate(), dm = getDiasMes(mesHoy(), anioHoy());
  let promDia = dt > 0 ? totAct / dt : 0, proy = promDia * dm;
  let limG = meta.ingreso > 0 ? meta.ingreso - meta.ahorro : 0;
  let pctG = Math.min((totAct / Math.max(proy, 1)) * 100, 100);
  let pctL = limG > 0 ? Math.min((limG / Math.max(proy, 1)) * 100, 100) : 0;
  let colP = proy > limG && limG > 0 ? "#ef4444" : proy > limG * .8 && limG > 0 ? "#f59e0b" : "#22c55e";
  if (proyBar) {
    proyBar.innerHTML = `<div class="proy-header"><span style="color:var(--muted);font-size:13px;">${T("trendProy")}</span><span style="font-weight:700;color:${colP};">${fmtMoneda(proy)}</span></div>
<div class="proy-wrap"><div class="proy-fill" style="width:${pctG}%;background:${colP};"></div>${pctL > 0 ? `<div class="proy-marker" style="left:${pctL}%;"></div>` : ""}</div>
<div style="display:flex;justify-content:space-between;font-size:11px;color:var(--hint);margin-top:5px;">
  <span>${T("trendProyLabel")}: ${fmtMoneda(proy)}</span>${limG > 0 ? `<span>${T("trendPresupLabel")}: ${fmtMoneda(limG)}</span>` : ""}
</div>`;
  }
  let byCatA = {}, byCatAnt = {};
  gastos.forEach(g => {
    let f = new Date(g.fecha);
    if (f.getMonth() === mesHoy() && f.getFullYear() === anioHoy()) byCatA[g.categoria] = (byCatA[g.categoria] || 0) + g.monto;
    if (f.getMonth() === mA && f.getFullYear() === aA) byCatAnt[g.categoria] = (byCatAnt[g.categoria] || 0) + g.monto;
  });
  let cats = Object.keys({ ...byCatA, ...byCatAnt }).sort((a, b) => (byCatA[b] || 0) - (byCatA[a] || 0));
  if (!cats.length) { if (catList) catList.innerHTML = `<div class="empty">${T("trendSinDatos")}</div>`; return; }
  let html = "";
  cats.forEach((cat, i) => {
    let act = byCatA[cat] || 0, ant = byCatAnt[cat] || 0, d = act - ant;
    let col = COLORS[i % COLORS.length], ar = d > 0 ? "↑" : d < 0 ? "↓" : "→", ac = d > 0 ? "#ef4444" : d < 0 ? "#22c55e" : "var(--hint)";
    html += `<div class="cat-trend-item">
<div class="cat-trend-dot" style="background:${col};"></div>
<div class="cat-trend-info"><div class="cat-trend-nombre">${cat}</div>
<div class="cat-trend-sub" style="color:${ac};">${ar} ${d !== 0 ? fmtMoneda(Math.abs(d)) : "="}</div></div>
<div class="cat-trend-monto">${fmtMoneda(act)}</div></div>`;
  });
  if (catList) catList.innerHTML = html;
}

function rellenarGrafMes() {
  let meses = {};
  gastos.forEach(g => { let f = new Date(g.fecha), k = `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, "0")}`; meses[k] = f.toLocaleDateString(T("locale"), { month: "long", year: "numeric" }); });
  let hk = `${anioHoy()}-${String(mesHoy() + 1).padStart(2, "0")}`;
  meses[hk] = meses[hk] || new Date().toLocaleDateString(T("locale"), { month: "long", year: "numeric" });
  let sel = document.getElementById("grafMesSel"); if (!sel) return;
  let av = sel.value || hk;
  let html = "";
  Object.keys(meses).sort().reverse().forEach(k => { html += `<option value="${k}"${k === av ? " selected" : ""}>${meses[k]}</option>`; });
  sel.innerHTML = html;
}

function actualizarGrafica() {
  rellenarGrafMes();
  let sv = document.getElementById("grafMesSel")?.value; if (!sv) return;
  let [ay, am] = sv.split("-").map(Number); am--;
  let r = {};
  gastos.forEach(g => { let f = new Date(g.fecha); if (f.getFullYear() === ay && f.getMonth() === am) r[g.categoria] = (r[g.categoria] || 0) + g.monto; });
  let cv = document.getElementById("grafica"), vacio = document.getElementById("grafVacio"); if (!cv) return;
  let ctx = cv.getContext("2d");
  if (!Object.keys(r).length) { ctx.clearRect(0, 0, cv.width, cv.height); if (vacio) vacio.style.display = "block"; if (chart) { chart.destroy(); chart = null; } return; }
  if (vacio) vacio.style.display = "none"; if (chart) chart.destroy();

  const paletaNovyra = [
    "#1ea84e", "#0e9e8e", "#2d6a4f", "#40916c", "#74c69d",
    "#1b4332", "#52b788", "#95d5b2", "#d8f3dc", "#081c15"
  ];

  chart = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: Object.keys(r),
      datasets: [{
        data: Object.values(r).map(v => moneda === "COP" ? v : v * (tasas[moneda] || 1)),
        backgroundColor: paletaNovyra,
        borderWidth: 0,
        borderRadius: 4,
        hoverOffset: 8,
        spacing: 2
      }]
    },
    options: {
      responsive: true,
      cutout: "70%",
      plugins: {
        legend: {
          position: "bottom",
          labels: {
            color: tema === "light" ? "#1e293b" : "#a0adb8",
            font: { size: 11, family: "Inter" },
            padding: 16,
            usePointStyle: true,
            pointStyle: "circle"
          }
        },
        tooltip: {
          backgroundColor: "#111111",
          borderColor: "rgba(255,255,255,0.07)",
          borderWidth: 1,
          titleColor: "#e8edf2",
          bodyColor: "#a0adb8",
          padding: 12,
          callbacks: {
            label: c => " " + fmtMoneda(Object.values(r)[c.dataIndex])
          }
        }
      }
    }
  });
}

function actualizarGrafica6() {
  let cv = document.getElementById("grafica6"), vacio = document.getElementById("grafica6vacio"); if (!cv) return;
  let ctx = cv.getContext("2d");
  let labels = [], data = [];
  for (let i = 5; i >= 0; i--) {
    let d = new Date(anioHoy(), mesHoy() - i, 1);
    let mes = d.getMonth(), anio = d.getFullYear();
    let total = getTotalMes(mes, anio);
    labels.push(d.toLocaleDateString(T("locale"), { month: "short" }));
    data.push(moneda === "COP" ? total : total * (tasas[moneda] || 1));
  }
  if (data.every(v => v === 0)) { if (vacio) vacio.style.display = "block"; if (chart6) { chart6.destroy(); chart6 = null; } ctx.clearRect(0, 0, cv.width, cv.height); return; }
  if (vacio) vacio.style.display = "none"; if (chart6) chart6.destroy();

  const gradient = ctx.createLinearGradient(0, 0, 0, cv.offsetHeight || 130);
  gradient.addColorStop(0, "rgba(30,168,78,0.3)");
  gradient.addColorStop(1, "rgba(30,168,78,0.0)");

  chart6 = new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [{
        label: "",
        data,
        borderColor: "#1ea84e",
        backgroundColor: gradient,
        borderWidth: 2.5,
        pointBackgroundColor: "#111111",
        pointBorderColor: "#1ea84e",
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 7,
        pointHoverBackgroundColor: "#1ea84e",
        tension: 0.4,
        fill: true
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: "#111111",
          borderColor: "rgba(255,255,255,0.07)",
          borderWidth: 1,
          titleColor: "#e8edf2",
          bodyColor: "#a0adb8",
          padding: 12,
          callbacks: { label: c => " " + fmtMoneda(c.raw) }
        }
      },
      scales: {
        x: {
          ticks: { color: "#3d4d5c", font: { size: 11 } },
          grid: { display: false },
          border: { display: false }
        },
        y: {
          ticks: {
            color: "#3d4d5c",
            font: { size: 11 },
            callback: v => fmtMoneda(v)
          },
          grid: { color: "rgba(255,255,255,0.04)" },
          border: { display: false }
        }
      }
    }
  });
}

if (window.Capacitor?.isNativePlatform()) {
  const btn = document.getElementById("btnDescargarApk");
  if (btn) btn.style.display = "none";
}

function porCatMes() {
  let r = {};
  gastos.forEach(g => { let f = new Date(g.fecha); if (f.getMonth() === mesHoy() && f.getFullYear() === anioHoy()) r[g.categoria] = (r[g.categoria] || 0) + g.monto; });
  return r;
}
function guardarPresupuesto() {
  let cat = document.getElementById("presCat").value, val = parseFloat(document.getElementById("presVal").value);
  if (!val || val <= 0) return toast(T("tLimMal"), "warn");
  presupuesto[cat] = toCOP(val);
  localStorage.setItem(claveP("presupuesto"), JSON.stringify(presupuesto));
  if (typeof window.notificarCambioYBackupDrive === "function") window.notificarCambioYBackupDrive();
  document.getElementById("presVal").value = ""; toast(T("tLimOk", cat)); mostrar();
}
function renderPresupuesto() {
  if (typeof renderPresupuestoAvanzado === "function") {
    renderPresupuestoAvanzado();
    return;
  }
  let cont = document.getElementById("listaPres"); if (!cont) return;
  let pc = porCatMes(), tiene = false, html = "";
  categorias.forEach(cat => {
    if (!presupuesto[cat]) return; tiene = true;
    let lim = presupuesto[cat], gas = pc[cat] || 0, pct = Math.min((gas / lim) * 100, 100);
    let col = pct < 70 ? "#22c55e" : pct < 90 ? "#f59e0b" : "#ef4444";
    let alert = pct >= 100 ? T("limiteSup") : pct >= 90 ? T("limiteCerca") : "";
    html += `<div class="presup-item">
<div class="presup-header"><span class="presup-nombre">${cat}</span><span class="presup-montos">${fmtMoneda(gas)} / ${fmtMoneda(lim)}</span></div>
<div class="barra-bg"><div class="barra-fill" style="width:${pct}%;background:${col};"></div></div>
${alert ? `<div class="presup-alerta" style="color:${col};">${alert}</div>` : ""}
</div>`;
  });
  if (!tiene) html = `<p style="color:var(--hint);font-size:13px;">${T("sinLimites")}</p>`;
  cont.innerHTML = html;
}
async function verificarPresupuesto(cat) {
  if (!presupuesto[cat]) return;
  let pc = porCatMes(), pct = ((pc[cat] || 0) / presupuesto[cat]) * 100;
  if (pct >= 100) { toast(T("tSupera", cat), "error"); await enviarNotif(`⚠️ ${cat}`, T("tSupera", cat), 1001); }
  else if (pct >= 90) { toast(T("tCerca", cat, Math.round(pct)), "warn"); await enviarNotif(`${cat}`, T("tCerca", cat, Math.round(pct)), 1002); }
}

function guardarMeta() {
  let ing = parseFloat(document.getElementById("inputIngreso").value);
  let aho = parseFloat(document.getElementById("inputMeta").value);
  if (!ing || !aho) return toast(T("tMetaMal"), "warn");
  meta = { ahorro: toCOP(aho), ingreso: toCOP(ing) };
  localStorage.setItem(claveP("meta"), JSON.stringify(meta));
  if (typeof window.notificarCambioYBackupDrive === "function") window.notificarCambioYBackupDrive();
  document.getElementById("inputIngreso").value = ""; document.getElementById("inputMeta").value = "";
  toast(T("tMetaOk")); mostrar();
}
async function renderMeta(gastoMesCOP) {
  if (!meta.ingreso || !meta.ahorro) return;
  let disp = meta.ingreso - gastoMesCOP, pct = Math.min(Math.max((disp / meta.ahorro) * 100, 0), 100);
  let alcanza = disp >= meta.ahorro, col = alcanza ? "#22c55e" : disp > 0 ? "#f59e0b" : "#ef4444";
  let el_a = document.getElementById("metaAhorro"); if (el_a) { el_a.innerText = fmtMoneda(Math.max(disp, 0)); el_a.style.color = col; }
  let el_e = document.getElementById("metaEstado"); if (el_e) el_e.innerText = alcanza ? T("metaAlcanza", fmtMoneda(meta.ahorro)) : disp <= 0 ? T("metaSuperada") : T("metaFaltan", fmtMoneda(meta.ahorro - disp));
  if (disp <= 0) await enviarNotif("❌ NOVYRA", T("metaSuperada"), 1003);
  let cv = document.getElementById("metaCanvas");
  if (!cv) return;
  let cx = cv.getContext("2d");
  cx.clearRect(0, 0, 84, 84);
  cx.beginPath(); cx.arc(42, 42, 32, 0, Math.PI * 2); cx.strokeStyle = tema === "light" ? "#e2e8f0" : "#1e293b"; cx.lineWidth = 9; cx.stroke();
  let ini = -Math.PI / 2;
  cx.beginPath(); cx.arc(42, 42, 32, ini, ini + (Math.PI * 2 * pct / 100)); cx.strokeStyle = col; cx.lineWidth = 9; cx.lineCap = "round"; cx.stroke();
  cx.fillStyle = tema === "light" ? "#0f172a" : "#e2e8f0"; cx.font = "bold 14px Segoe UI"; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillText(Math.round(pct) + "%", 42, 42);
}

function cambiarTab(tab) {
  document.querySelectorAll('.mini-tab').forEach(t => {
    t.classList.remove('activo');
    t.setAttribute('aria-selected', 'false');
  });
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('activo'));

  const selTab = document.getElementById('tab-' + tab);
  const selPanel = document.getElementById('panel-' + tab);

  if (selTab) {
    selTab.classList.add('activo');
    selTab.setAttribute('aria-selected', 'true');
  }
  if (selPanel) {
    selPanel.classList.add('activo');
  }

  if (tab === "semana") renderSemana();
  else if (tab === "limite") renderLimiteDiario();
  else if (tab === "racha") renderRacha();
  else if (tab === "meta") renderMeta(gastos.reduce((s, g) => { let f = parseFechaLocal(g.fecha); return f.getMonth() === mesHoy() && f.getFullYear() === anioHoy() ? s + g.monto : s; }, 0));
  if (typeof lucide !== "undefined") lucide.createIcons();
}

function agregarRecurrente() {
  let n = document.getElementById("recNombre").value.trim(), m = parseFloat(document.getElementById("recMonto").value), cat = document.getElementById("recCat").value;
  if (!n || !m || m <= 0) return toast(T("tRecMal"), "warn");
  recurrentes.push({ id: Date.now(), nombre: n, monto: toCOP(m), categoria: cat });
  localStorage.setItem(claveP("recurrentes"), JSON.stringify(recurrentes));
  if (typeof window.notificarCambioYBackupDrive === "function") window.notificarCambioYBackupDrive();
  document.getElementById("recNombre").value = ""; document.getElementById("recMonto").value = "";
  renderRec(); toast(T("tRecOk"));
}
function eliminarRec(id) {
  recurrentes = recurrentes.filter(r => r.id !== id);
  localStorage.setItem(claveP("recurrentes"), JSON.stringify(recurrentes));
  if (typeof window.notificarCambioYBackupDrive === "function") window.notificarCambioYBackupDrive();
  renderRec(); toast(T("tRecElim"));
}
function renderRec() {
  let cont = document.getElementById("listaRec"); if (!cont) return;
  if (!recurrentes.length) { cont.innerHTML = `<p style="color:var(--hint);font-size:13px;">${T("sinRec")}</p>`; return; }
  let tot = recurrentes.reduce((a, r) => a + r.monto, 0);
  let html = "";
  recurrentes.forEach(r => {
    html += `<div class="recurrente-item">
<div class="rec-info"><div class="rec-nombre">${r.nombre}</div><div class="rec-detalle">${r.categoria} · ${T("mensual")}</div></div>
<span class="rec-monto">${fmtMoneda(r.monto)}</span>
<span class="eliminar" onclick="eliminarRec(${r.id})">✕</span>
</div>`;
  });
  html += `<div class="dia-total" style="margin-top:8px;"><span>${T("totalFijo")}</span><span>${fmtMoneda(tot)}</span></div>`;
  cont.innerHTML = html;
}
async function aplicarRecurrentes() {
  if (!recurrentes.length) return toast(T("tRecVacio"), "warn");
  let ya = gastos.filter(g => g.esRecurrente && new Date(g.fecha).getMonth() === mesHoy() && new Date(g.fecha).getFullYear() === anioHoy()).map(g => g.recId);
  let n = 0;
  recurrentes.forEach(r => {
    if (ya.includes(r.id)) return;
    gastos.push({ id: Date.now() + Math.random(), monto: r.monto, categoria: r.categoria, fecha: new Date().toISOString(), esRecurrente: true, recId: r.id, nota: T("gastoRec") }); n++;
  });
  if (!n) return toast(T("tRecYa"));
  guardar(); mostrar(); toast(T("tRecN", n)); await enviarNotif("🔁 NOVYRA", T("tRecN", n), 1004);
}

function previsualizarCSV() {
  if (window.UniversalImporter) UniversalImporter.abrirModal();
}
function importarCSV() {
  if (window.UniversalImporter) UniversalImporter.abrirModal();
}

async function exportarBackup() {
  const todosLosDatos = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && !k.startsWith("driveAccessToken") && !k.startsWith("driveTokenTime") && !k.startsWith("driveUser") && k !== "driveRefreshToken" && k !== "bioCachedPin") {
      todosLosDatos[k] = localStorage.getItem(k);
    }
  }

  const d = {
    app: "NOVYRA",
    version: "4.1",
    timestamp: new Date().toISOString(),
    gastos: typeof gastos !== "undefined" ? gastos : [],
    categorias: typeof categorias !== "undefined" ? categorias : [],
    presupuesto: typeof presupuesto !== "undefined" ? presupuesto : {},
    recurrentes: typeof recurrentes !== "undefined" ? recurrentes : [],
    meta: typeof meta !== "undefined" ? meta : {},
    deudas: typeof deudas !== "undefined" ? deudas : [],
    metas: typeof metas !== "undefined" ? metas : [],
    recordatoriosCal: typeof recordatoriosCal !== "undefined" ? recordatoriosCal : {},
    perfilesFull: todosLosDatos
  };

  if (typeof calcularChecksumSHA256 === "function") {
    d.checksum = await calcularChecksumSHA256(d);
  }

  const json = JSON.stringify(d, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const fechaHoy = new Date().toISOString().split("T")[0];
  const nombreArchivo = `novyra_backup_${fechaHoy}.json`;

  if (navigator.share && navigator.canShare) {
    const file = new File([blob], nombreArchivo, { type: "application/json" });
    if (navigator.canShare({ files: [file] })) {
      navigator.share({
        files: [file],
        title: "NOVYRA Backup",
      }).then(() => toast(T("tExportOk") + " (SHA-256)"))
        .catch(err => {
          if (err.name !== "AbortError") descargarArchivo(blob, nombreArchivo);
        });
      return;
    }
  }

  descargarArchivo(blob, nombreArchivo);
  toast(T("tExportOk") + " (SHA-256)");
}

function escaparCeldaCSV(valor) {
  if (valor === null || valor === undefined) return "";
  let str = String(valor);

  if (/^[=+\-@|%\t\r]/.test(str)) {
    str = "'" + str;
  }

  if (str.includes(",") || str.includes("\n") || str.includes('"') || str.includes(";")) {
    str = '"' + str.replace(/"/g, '""') + '"';
  }

  return str;
}

function exportarCSV() {
  if (!gastos.length) return toast(T("sinGastos"), "warn");

  const headers = idioma === "es"
    ? ["Fecha", "Monto", "Moneda", "Categoría", "Nota", "Recurrente", "Etiqueta"]
    : ["Date", "Amount", "Currency", "Category", "Note", "Recurring", "Tag"];

  const rows = gastos.map(g => {
    const montoConvertido = moneda === "COP"
      ? g.monto
      : +(g.monto * (tasas[moneda] || 1)).toFixed(MINFO[moneda].dec);
    return [
      escaparCeldaCSV(new Date(g.fecha).toLocaleDateString(T("locale"))),
      escaparCeldaCSV(montoConvertido),
      escaparCeldaCSV(moneda),
      escaparCeldaCSV(g.categoria),
      escaparCeldaCSV(g.nota || ""),
      escaparCeldaCSV(g.esRecurrente ? "✓" : ""),
      escaparCeldaCSV(g.etiqueta || ""),
    ];
  });

  const csv = [headers, ...rows].map(r => r.join(",")).join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const fechaHoy = new Date().toISOString().split("T")[0];
  const nombreArchivo = `novyra_gastos_${fechaHoy}.csv`;

  if (navigator.share && navigator.canShare) {
    const file = new File([blob], nombreArchivo, { type: "text/csv" });
    if (navigator.canShare({ files: [file] })) {
      navigator.share({
        files: [file],
        title: "NOVYRA Gastos",
      }).then(() => toast(T("tExportCSVOk")))
        .catch(err => {
          if (err.name !== "AbortError") descargarArchivo(blob, nombreArchivo);
        });
      return;
    }
  }

  descargarArchivo(blob, nombreArchivo);
  toast(T("tExportCSVOk"));
}

async function descargarArchivo(blob, nombre) {
  if (window.Capacitor?.isNativePlatform() && window.Capacitor?.Plugins?.Filesystem) {
    try {
      const { Filesystem } = window.Capacitor.Plugins;
      await Filesystem.requestPermissions();
      const base64 = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(",")[1]);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });

      await Filesystem.writeFile({
        path: `Download/${nombre}`,
        data: base64,
        directory: "EXTERNAL_STORAGE",
        recursive: true,
      });

      toast(idioma === "es"
        ? `✅ Guardado en Descargas: ${nombre}`
        : `✅ Saved to Downloads: ${nombre}`);
      return;

    } catch (e) {
      console.error("Filesystem error:", e);
      try {
        const { Filesystem } = window.Capacitor.Plugins;
        const base64 = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result.split(",")[1]);
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
        await Filesystem.writeFile({
          path: nombre,
          data: base64,
          directory: "DOCUMENTS",
          recursive: true,
        });
        toast(idioma === "es"
          ? `✅ Guardado en Documentos: ${nombre}`
          : `✅ Saved to Documents: ${nombre}`);
        return;
      } catch (e2) {
        console.error("Segundo intento fallido:", e2);
      }
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nombre;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); }, 300);
}

function sanitizarTexto(str, maxLen = 200) {
  if (typeof str !== "string") return "";
  return str
    .replace(/</g, "")
    .replace(/>/g, "")
    .replace(/javascript:/gi, "")
    .replace(/on\w+=/gi, "")
    .trim()
    .slice(0, maxLen);
}

function validarBackup(d) {
  const errores = [];

  if (typeof d !== "object" || d === null || Array.isArray(d)) {
    return { ok: false, errores: ["El archivo no tiene formato válido."] };
  }

  if (!Array.isArray(d.gastos)) {
    errores.push("El campo 'gastos' debe ser una lista.");
  } else {
    d.gastos.forEach((g, i) => {
      if (typeof g.monto !== "number" || g.monto < 0 || g.monto > 1e12)
        errores.push(`Gasto #${i + 1}: monto inválido (${g.monto}).`);
      if (typeof g.categoria !== "string" || !g.categoria.trim())
        errores.push(`Gasto #${i + 1}: categoría vacía o inválida.`);
      if (typeof g.fecha !== "string" || isNaN(Date.parse(g.fecha)))
        errores.push(`Gasto #${i + 1}: fecha inválida (${g.fecha}).`);
      if (g.nota !== undefined && typeof g.nota !== "string")
        errores.push(`Gasto #${i + 1}: nota debe ser texto.`);
      if (g.etiqueta !== undefined) {
        const etiquetasValidas = ["", "necesario", "lujo", "urgente", "ahorro"];
        if (!etiquetasValidas.includes(g.etiqueta))
          errores.push(`Gasto #${i + 1}: etiqueta inválida (${g.etiqueta}).`);
      }
    });
  }

  if (!Array.isArray(d.categorias)) {
    errores.push("El campo 'categorias' debe ser una lista.");
  } else {
    if (d.categorias.length > 50)
      errores.push("Demasiadas categorías (máx. 50).");
    d.categorias.forEach((c, i) => {
      if (typeof c !== "string" || !c.trim())
        errores.push(`Categoría #${i + 1}: valor inválido.`);
    });
  }

  if (d.presupuesto !== undefined) {
    if (typeof d.presupuesto !== "object" || Array.isArray(d.presupuesto))
      errores.push("El campo 'presupuesto' tiene formato inválido.");
    else {
      Object.entries(d.presupuesto).forEach(([cat, val]) => {
        if (typeof val !== "number" || val < 0 || val > 1e12)
          errores.push(`Presupuesto '${cat}': valor inválido (${val}).`);
      });
    }
  }

  if (d.recurrentes !== undefined) {
    if (!Array.isArray(d.recurrentes))
      errores.push("El campo 'recurrentes' debe ser una lista.");
    else {
      d.recurrentes.forEach((r, i) => {
        if (typeof r.nombre !== "string" || !r.nombre.trim())
          errores.push(`Recurrente #${i + 1}: nombre inválido.`);
        if (typeof r.monto !== "number" || r.monto < 0 || r.monto > 1e12)
          errores.push(`Recurrente #${i + 1}: monto inválido.`);
      });
    }
  }

  if (d.meta !== undefined) {
    if (typeof d.meta !== "object" || Array.isArray(d.meta))
      errores.push("El campo 'meta' tiene formato inválido.");
    else {
      if (typeof d.meta.ahorro !== "number" || d.meta.ahorro < 0)
        errores.push("Meta: campo 'ahorro' inválido.");
      if (typeof d.meta.ingreso !== "number" || d.meta.ingreso < 0)
        errores.push("Meta: campo 'ingreso' inválido.");
    }
  }

  if (errores.length > 10) {
    return { ok: false, errores: ["El archivo contiene demasiados errores. Verifica que sea un backup válido de NOVYRA."] };
  }

  return { ok: errores.length === 0, errores };
}

function sanitizarDatos(d) {
  d.gastos = d.gastos.slice(0, 10000).map(g => ({
    id: typeof g.id === "number" ? g.id : Date.now() + Math.random(),
    monto: Math.abs(parseFloat(g.monto)) || 0,
    categoria: sanitizarTexto(g.categoria, 50),
    fecha: new Date(g.fecha).toISOString(),
    nota: sanitizarTexto(g.nota || "", 500),
    esRecurrente: !!g.esRecurrente,
    recId: typeof g.recId === "number" ? g.recId : undefined,
    etiqueta: ["necesario", "lujo", "urgente", "ahorro"].includes(g.etiqueta) ? g.etiqueta : "",
  }));

  d.categorias = [...new Set(
    d.categorias.slice(0, 50).map(c => sanitizarTexto(c, 50)).filter(Boolean)
  )];

  const presLimpio = {};
  if (d.presupuesto) {
    Object.entries(d.presupuesto).slice(0, 50).forEach(([cat, val]) => {
      const catLimpia = sanitizarTexto(cat, 50);
      if (catLimpia) presLimpio[catLimpia] = Math.abs(parseFloat(val)) || 0;
    });
  }
  d.presupuesto = presLimpio;

  if (d.recurrentes) {
    d.recurrentes = d.recurrentes.slice(0, 200).map(r => ({
      id: typeof r.id === "number" ? r.id : Date.now() + Math.random(),
      nombre: sanitizarTexto(r.nombre, 100),
      monto: Math.abs(parseFloat(r.monto)) || 0,
      categoria: sanitizarTexto(r.categoria || "Otros", 50),
    }));
  }

  if (d.meta) {
    d.meta = {
      ahorro: Math.abs(parseFloat(d.meta.ahorro)) || 0,
      ingreso: Math.abs(parseFloat(d.meta.ingreso)) || 0,
    };
  }

  return d;
}

function mostrarErroresImport(errores) {
  const lista = errores.slice(0, 5).map(e => `• ${e}`).join("\n");
  const extra = errores.length > 5 ? `\n...y ${errores.length - 5} más.` : "";
  alert(`❌ El archivo tiene problemas:\n\n${lista}${extra}`);
}

function importarBackup() {
  const f = document.getElementById("archivoBackup").files[0];
  if (!f) return toast(T("tSinArchivo"), "warn");

  if (f.size > 15 * 1024 * 1024) {
    return toast("Archivo demasiado grande (máx 15MB)", "error");
  }

  if (!f.name.toLowerCase().endsWith(".json")) {
    return toast("Solo se aceptan archivos .json", "error");
  }

  const rd = new FileReader();
  rd.onload = async e => {
    // ── Instantánea de Rollback seguro ──
    const rollbackMemoria = {
      gastos: typeof gastos !== "undefined" ? JSON.parse(JSON.stringify(gastos)) : [],
      categorias: typeof categorias !== "undefined" ? JSON.parse(JSON.stringify(categorias)) : [],
      presupuesto: typeof presupuesto !== "undefined" ? JSON.parse(JSON.stringify(presupuesto)) : {},
      recurrentes: typeof recurrentes !== "undefined" ? JSON.parse(JSON.stringify(recurrentes)) : [],
      meta: typeof meta !== "undefined" ? JSON.parse(JSON.stringify(meta)) : {},
      deudas: typeof deudas !== "undefined" ? JSON.parse(JSON.stringify(deudas)) : [],
      metas: typeof metas !== "undefined" ? JSON.parse(JSON.stringify(metas)) : [],
      recordatoriosCal: typeof recordatoriosCal !== "undefined" ? JSON.parse(JSON.stringify(recordatoriosCal)) : {}
    };
    const rollbackStorage = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && !k.startsWith("driveAccessToken") && !k.startsWith("driveTokenTime")) {
        rollbackStorage[k] = localStorage.getItem(k);
      }
    }

    try {
      let d;
      try {
        d = JSON.parse(e.target.result);
      } catch (e) {
        return toast(T("tImportMal"), "error");
      }

      // Validación de integridad SHA-256 si el archivo incluye hash
      if (d.checksum && typeof validarIntegridadPayload === "function") {
        const payloadAValidar = { ...d };
        delete payloadAValidar.checksum;
        const esIntegro = await validarIntegridadPayload(payloadAValidar, d.checksum);
        if (!esIntegro) {
          return toast("⚠️ Falló la validación de integridad SHA-256: Archivo corrupto o alterado.", "error");
        }
      }

      const { ok, errores } = validarBackup(d);
      if (!ok) {
        mostrarErroresImport(errores);
        return toast(T("tImportMal"), "error");
      }

      d = sanitizarDatos(d);

      if (d.perfilesFull && typeof d.perfilesFull === "object") {
        Object.keys(d.perfilesFull).forEach(k => {
          localStorage.setItem(k, d.perfilesFull[k]);
        });
      }

      if (d.gastos) gastos = d.gastos;
      if (d.categorias) categorias = d.categorias;
      if (d.presupuesto) presupuesto = d.presupuesto || {};
      if (d.recurrentes) recurrentes = d.recurrentes || [];
      if (d.meta) meta = d.meta || { ahorro: 0, ingreso: 0 };
      if (d.deudas && typeof deudas !== "undefined") deudas = d.deudas;
      if (d.metas && typeof metas !== "undefined") metas = d.metas;
      if (d.recordatoriosCal) recordatoriosCal = d.recordatoriosCal || {};

      guardarDatosPerfil();
      cargarCategorias();
      renderRec();
      rellenarFiltros();
      mostrar();
      if (typeof renderDeudas === "function") renderDeudas();
      if (typeof renderMetas === "function") renderMetas();
      if (typeof sincronizarWidget === "function") sincronizarWidget();

      toast(idioma === "es" ? "Copia restaurada exitosamente 🛡️ (Integridad Verificada)" : "Backup restored successfully 🛡️ (Integrity Verified)", "success");

    } catch (e) {
      console.error("Error importando backup:", e);
      // Rollback
      if (typeof gastos !== "undefined") gastos = rollbackMemoria.gastos;
      if (typeof categorias !== "undefined") categorias = rollbackMemoria.categorias;
      if (typeof presupuesto !== "undefined") presupuesto = rollbackMemoria.presupuesto;
      if (typeof recurrentes !== "undefined") recurrentes = rollbackMemoria.recurrentes;
      if (typeof meta !== "undefined") meta = rollbackMemoria.meta;
      if (typeof deudas !== "undefined") deudas = rollbackMemoria.deudas;
      if (typeof metas !== "undefined") metas = rollbackMemoria.metas;
      if (typeof recordatoriosCal !== "undefined") recordatoriosCal = rollbackMemoria.recordatoriosCal;
      Object.keys(rollbackStorage).forEach(k => localStorage.setItem(k, rollbackStorage[k]));
      toast(T("tImportErr") + " (Rollback seguro aplicado 🛡️)", "error");
    }
  };
  rd.readAsText(f);
}

function confirmarReset() {
  if (!confirm(T("resetConfirm"))) return;
  gastos = []; categorias = ["Comida", "Transporte", "Ocio", "Servicios", "Otros"];
  presupuesto = {}; recurrentes = []; meta = { ahorro: 0, ingreso: 0 }; recordatoriosCal = {};
  guardarDatosPerfil(); cargarCategorias(); renderRec(); rellenarFiltros(); mostrar(); toast(T("tResetOk"));
}

function claveFecha(y, m, d) { return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`; }

function cambiarMes(v) {
  let g = document.getElementById("calGrid");
  if (!g) return;
  g.style.opacity = "0"; g.style.transform = `translateX(${v > 0 ? "-20px" : "20px"})`;
  setTimeout(() => { fechaActual.setMonth(fechaActual.getMonth() + v); generarCalendario(); renderRecMes(); g.style.opacity = "1"; g.style.transform = "translateX(0)"; }, 150);
}

function generarCalendario() {
  let cont = document.getElementById("calGrid"), txtm = document.getElementById("mesActual");
  if (!cont) return;
  let año = fechaActual.getFullYear(), mes = fechaActual.getMonth();
  if (txtm) txtm.innerText = fechaActual.toLocaleDateString(T("locale"), { month: "long", year: "numeric" });
  let totD = {};
  gastos.forEach(g => { let f = new Date(g.fecha); if (f.getFullYear() === año && f.getMonth() === mes) { let d = f.getDate(); totD[d] = (totD[d] || 0) + g.monto; } });
  let vals = Object.values(totD), prom = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
  let ley = document.getElementById("leyendaCal");
  if (ley) {
    if (prom > 0) { ley.innerHTML = `<span>🟢 &lt;${fmtMoneda(prom * .33)}</span><span>🟡 –${fmtMoneda(prom * .66)}</span><span>🔴 &gt;${fmtMoneda(prom * .66)}</span>`; }
    else { ley.innerHTML = `<span style="color:var(--hint)">${T("leyendaSin")}</span>`; }
  }
  let html = "";
  T("dias").forEach(d => { html += `<div style="text-align:center;font-size:10px;color:var(--hint);padding:3px 0;">${d}</div>`; });
  let pd = new Date(año, mes, 1).getDay(), dm = new Date(año, mes + 1, 0).getDate();
  let off = pd === 0 ? 6 : pd - 1;
  for (let i = 0; i < off; i++)html += "<div></div>";
  let hoy = new Date();
  for (let i = 1; i <= dm; i++) {
    let tot = totD[i] || 0;
    let col = ""; if (tot > 0) col = (!prom || tot <= prom * .33) ? "cal-verde" : tot <= prom * .66 ? "cal-amarillo" : "cal-rojo";
    let esHoy = i === hoy.getDate() && mes === hoy.getMonth() && año === hoy.getFullYear();
    let mi = MINFO[moneda], sv = moneda === "COP" ? tot : tot * (tasas[moneda] || 1);
    let kstr = tot ? `<small>${sv >= 1000 ? (sv / 1000).toFixed(0) + "k" : sv.toFixed(mi.dec)}</small>` : "";
    let claveD = claveFecha(año, mes, i);
    let tieneRec = recordatoriosCal[claveD] && recordatoriosCal[claveD].length > 0;
    let recDot = tieneRec ? `<div class="dia-rec-dot"></div>` : "";
    html += `<div class="dia ${col} ${esHoy ? "hoy" : ""}" onclick="abrirModalDia(${i})"><strong>${i}</strong>${kstr}${recDot}</div>`;
  }
  cont.innerHTML = html;
}

function abrirModalDia(dia) {
  let año = fechaActual.getFullYear(), mes = fechaActual.getMonth();
  diaSeleccionado = { dia, mes, año };
  let clave = claveFecha(año, mes, dia);
  let fecha = new Date(año, mes, dia);
  let fechaStr = fecha.toLocaleDateString(T("locale"), { weekday: "long", day: "numeric", month: "long" });
  let mTit = document.getElementById("recModalTitulo"), mFec = document.getElementById("recModalFecha");
  if (mTit) mTit.innerText = (idioma === "es" ? "📅 Día " : "📅 Day ") + dia;
  if (mFec) mFec.innerText = fechaStr;
  let dTit = document.getElementById("recDiaTitulo"), dHor = document.getElementById("recDiaHora");
  if (dTit) dTit.value = "";
  if (dHor) dHor.value = "09:00";
  renderRecDia(clave);
  let c = document.getElementById("recDiaGastos");
  let gsDia = gastos.filter(g => { let f = new Date(g.fecha); return f.getDate() === dia && f.getMonth() === mes && f.getFullYear() === año; });
  let html = "";
  if (gsDia.length) {
    let tot = gsDia.reduce((s, g) => s + g.monto, 0);
    html = `<div style="font-size:12px;font-weight:700;color:var(--muted);margin-bottom:8px;">💸 ${T("diaLabel", dia)}</div>`;
    gsDia.forEach(g => {
      html += `<div class="rec-dia-item"><div class="rec-dia-icono">💳</div>
  <div class="rec-dia-info"><div class="rec-dia-titulo">${g.categoria}</div>${g.nota ? `<div class="rec-dia-hora">${g.nota}</div>` : ""}</div>
  <div style="font-weight:700;color:var(--verde);font-size:13px;flex-shrink:0;">${fmtMoneda(g.monto)}</div>
</div>`;
    });
    html += `<div class="dia-total"><span>${T("total")}</span><span>${fmtMoneda(tot)}</span></div>`;
  }
  if (c) c.innerHTML = html;
  document.getElementById("modalRecordatorio")?.classList.add("visible");
}

function renderRecDia(clave) {
  let lista = document.getElementById("recDiaLista");
  if (!lista) return;
  let recs = recordatoriosCal[clave] || [];
  let html = "";
  if (recs.length) {
    recs.forEach(r => {
      let tC = r.tipo === "pago" ? "tipo-pago" : r.tipo === "nota" ? "tipo-nota" : "tipo-meta";
      let tL = r.tipo === "pago" ? "💳" : r.tipo === "nota" ? "📝" : "🎯";
      html += `<div class="rec-dia-item">
  <div class="rec-dia-icono">🔔</div>
  <div class="rec-dia-info"><div class="rec-dia-titulo">${r.titulo}</div><div class="rec-dia-hora">⏰ ${r.hora}</div></div>
  <span class="rec-dia-tipo ${tC}">${tL}</span>
  <span class="eliminar" style="margin-left:6px;" onclick="eliminarRecDia('${clave}',${r.id})">✕</span>
</div>`;
    });
  }
  lista.innerHTML = html;
}

async function guardarRecordatorioDia() {
  if (!diaSeleccionado) return;
  let titulo = document.getElementById("recDiaTitulo").value.trim();
  if (!titulo) return toast(T("recGuardadoFail"), "warn");
  let hora = document.getElementById("recDiaHora").value || "09:00";
  let tipo = document.getElementById("recDiaTipo").value;
  let { dia, mes, año } = diaSeleccionado;
  let clave = claveFecha(año, mes, dia);
  if (!recordatoriosCal[clave]) recordatoriosCal[clave] = [];
  let id = Date.now();
  recordatoriosCal[clave].push({ id, titulo, hora, tipo });
  localStorage.setItem(claveP("recordatoriosCal"), JSON.stringify(recordatoriosCal));
  if (typeof window.notificarCambioYBackupDrive === "function") window.notificarCambioYBackupDrive();
  await programarRecordatorioDia(año, mes, dia, hora, titulo, id);
  renderRecDia(clave); generarCalendario(); renderRecMes();
  document.getElementById("recDiaTitulo").value = "";
  toast(T("recGuardadoOk"));
}

async function programarRecordatorioDia(año, mes, dia, hora, titulo, id) {
  if (localStorage.getItem("notifPermiso") !== "granted") return;
  let [hh, mm] = hora.split(":").map(Number);
  let disparo = new Date(año, mes, dia, hh, mm, 0);
  if (disparo < new Date()) return;
  try {
    if (LocalNotifications) { await LocalNotifications.schedule({ notifications: [{ title: T("recNotifTitulo"), body: T("recNotifCuerpo", titulo), id: id % 9999, schedule: { at: disparo, repeats: false }, iconColor: "#f59e0b" }] }); }
    else if ("Notification" in window && Notification.permission === "granted") { let ms = disparo.getTime() - Date.now(); if (ms > 0) setTimeout(() => new Notification(T("recNotifTitulo"), { body: T("recNotifCuerpo", titulo) }), ms); }
  } catch (e) { }
}

function eliminarRecDia(clave, id) {
  if (!recordatoriosCal[clave]) return;
  recordatoriosCal[clave] = recordatoriosCal[clave].filter(r => r.id !== id);
  if (!recordatoriosCal[clave].length) delete recordatoriosCal[clave];
  localStorage.setItem(claveP("recordatoriosCal"), JSON.stringify(recordatoriosCal));
  if (typeof window.notificarCambioYBackupDrive === "function") window.notificarCambioYBackupDrive();
  renderRecDia(clave); generarCalendario(); renderRecMes(); toast(T("recElimOk"));
}

function cerrarModalRecordatorio() { document.getElementById("modalRecordatorio")?.classList.remove("visible"); diaSeleccionado = null; }

function renderRecMes() {
  let cont = document.getElementById("listaRecMes"); if (!cont) return;
  let año = fechaActual.getFullYear(), mes = fechaActual.getMonth();
  let items = [];
  Object.keys(recordatoriosCal).forEach(clave => {
    try {
      let [y, m, d] = clave.split("-").map(Number);
      if (y === año && m === mes + 1) (recordatoriosCal[clave] || []).forEach(r => { items.push({ dia: d, clave, ...r }); });
    } catch (e) { }
  });
  items.sort((a, b) => a.dia - b.dia || a.hora.localeCompare(b.hora));
  if (!items.length) { cont.innerHTML = `<div class="empty">${T("sinRecMes")}</div>`; return; }
  let html = "";
  items.forEach(r => {
    let tC = r.tipo === "pago" ? "tipo-pago" : r.tipo === "nota" ? "tipo-nota" : "tipo-meta";
    let tL = r.tipo === "pago" ? "💳" : r.tipo === "nota" ? "📝" : "🎯";
    html += `<div class="rec-dia-item" style="cursor:pointer;" onclick="abrirModalDia(${r.dia})">
<div class="rec-dia-icono">🔔</div>
<div class="rec-dia-info"><div class="rec-dia-titulo">${r.titulo}</div><div class="rec-dia-hora">${idioma === "es" ? "Día" : "Day"} ${r.dia} · ⏰ ${r.hora}</div></div>
<span class="rec-dia-tipo ${tC}">${tL}</span>
</div>`;
  });
  cont.innerHTML = html;
}

async function programarNotificacionesInteligentes() {
  try {
    if (localStorage.getItem("notifPermiso") !== "granted") return;
    if (!LocalNotifications) return;

    const ahora = new Date();
    const hoy = `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, "0")}-${String(ahora.getDate()).padStart(2, "0")}`;

    const gastosHoy = gastos?.filter(g => g.fecha?.startsWith(hoy)).length || 0;
    const rachaActual = calcularRacha?.() || 0;
    const ultimoDia = new Date(ahora.getFullYear(), ahora.getMonth() + 1, 0).getDate();
    const diasRestantes = ultimoDia - ahora.getDate();

    try {
      await LocalNotifications.cancel({
        notifications: [
          { id: 9001 }, { id: 9002 }, { id: 9003 }, { id: 9004 }
        ]
      });
    } catch (e) { }

    const notifs = [];

    const almuerzo = new Date();
    almuerzo.setHours(13, 0, 0, 0);
    if (almuerzo > ahora) {
      notifs.push({
        title: "🍽️ ¿Gastaste en el almuerzo?",
        body: gastosHoy === 0
          ? "No has registrado nada hoy. ¡Tarda 10 segundos!"
          : `Llevas ${gastosHoy} gasto${gastosHoy > 1 ? "s" : ""} hoy. ¡Sigue así!`,
        id: 9001,
        schedule: { at: almuerzo }
      });
    }

    const noche = new Date();
    noche.setHours(21, 0, 0, 0);
    if (noche > ahora) {
      let cuerpoNoche = "";
      if (gastosHoy === 0) {
        cuerpoNoche = rachaActual > 3
          ? `⚠️ Tu racha de ${rachaActual} días está en peligro. ¡Registra algo!`
          : "No registraste nada hoy. NOVYRA te ayuda a entender tu dinero";
      } else {
        cuerpoNoche = `✅ ${gastosHoy} gasto${gastosHoy > 1 ? "s" : ""} registrado${gastosHoy > 1 ? "s" : ""} hoy. ¡Racha de ${rachaActual} días!`;
      }
      notifs.push({
        title: "📊 Resumen de tu día",
        body: cuerpoNoche,
        id: 9002,
        schedule: { at: noche }
      });
    }

    if (diasRestantes <= 3 && diasRestantes >= 0) {
      const finMes = new Date();
      finMes.setHours(18, 0, 0, 0);
      if (finMes > ahora) {
        notifs.push({
          title: "📅 ¡Cierra tu mes!",
          body: `Quedan ${diasRestantes} día${diasRestantes !== 1 ? "s" : ""} del mes. Registra tus gastos para ver tu resumen completo.`,
          id: 9003,
          schedule: { at: finMes }
        });
      }
    }

    if (rachaActual >= 3 && gastosHoy === 0) {
      const peligro = new Date();
      peligro.setHours(20, 0, 0, 0);
      if (peligro > ahora) {
        notifs.push({
          title: `🔥 ¡${rachaActual} días de racha!`,
          body: "No pierdas tu racha. Registra al menos un gasto hoy.",
          id: 9004,
          schedule: { at: peligro }
        });
      }
    }

    if (notifs.length > 0) {
      await LocalNotifications.schedule({
        notifications: notifs.map(n => ({
          title: n.title,
          body: n.body,
          id: n.id,
          schedule: n.schedule,
          smallIcon: "ic_stat_novyra",
          largeIcon: "ic_stat_novyra",
          iconColor: "#1ea84e"
        }))
      });
    }

  } catch (e) {
    console.warn("programarNotificacionesInteligentes:", e);
  }
}

function verificarRachaEnPeligro() {
  try {
    if (localStorage.getItem("notifPermiso") !== "granted") return;
    const ahora = new Date();
    const hoy = `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, "0")}-${String(ahora.getDate()).padStart(2, "0")}`;
    const gastosHoy = gastos?.filter(g => g.fecha?.startsWith(hoy)).length || 0;
    const racha = calcularRacha?.() || 0;

    if (racha >= 3 && gastosHoy === 0 && ahora.getHours() >= 18) {
      toast(
        idioma === "es"
          ? `🔥 ¡Tu racha de ${racha} días está en peligro! Registra un gasto.`
          : `🔥 Your ${racha}-day streak is at risk! Log an expense.`,
        "warn"
      );
    }
  } catch (e) {
    console.warn("verificarRachaEnPeligro:", e);
  }
}

const ID_REC_HORA = 2001, ID_REC_24H = 2002;
function registroHoy() { let s = new Date().toDateString(); return gastos.some(g => new Date(g.fecha).toDateString() === s); }
function horasDesdeUltimo() {
  if (!gastos.length) return 9999;
  let u = gastos.reduce((m, g) => new Date(g.fecha) > new Date(m.fecha) ? g : m, gastos[0]);
  return (Date.now() - new Date(u.fecha).getTime()) / 3600000;
}
async function cancelarNotif(id) { try { if (LocalNotifications) await LocalNotifications.cancel({ notifications: [{ id }] }); } catch (e) { } }

async function programarRecordatorioHora(h) {
  if (localStorage.getItem("notifPermiso") !== "granted") return;
  await cancelarNotif(ID_REC_HORA);
  let [hh, mm] = h.split(":").map(Number), ahora = new Date(), disparo = new Date();
  disparo.setHours(hh, mm, 0, 0); if (disparo <= ahora) disparo.setDate(disparo.getDate() + 1);
  let hayG = registroHoy();
  let titulo = hayG ? T("recuerdoTituloConGastos") : T("recuerdoTituloSinGastos");
  let cuerpo = hayG ? T("recuerdoCuerpoConGastos", fmtMoneda(totalHoyGastos())) : T("recuerdoCuerpoSinGastos");
  try {
    if (LocalNotifications) { await LocalNotifications.schedule({ notifications: [{ title: titulo, body: cuerpo, id: ID_REC_HORA, schedule: { at: disparo, repeats: false }, smallIcon: "ic_stat_novyra", largeIcon: "ic_stat_novyra", iconColor: "#22c55e" }] }); }
    else if ("Notification" in window && Notification.permission === "granted") { let ms = disparo.getTime() - Date.now(); if (ms > 0) setTimeout(() => new Notification(titulo, { body: cuerpo }), ms); }
  } catch (e) { }
}

async function guardarRecordatorioHora() {
  if (localStorage.getItem("notifPermiso") !== "granted") return toast(T("recuerdoHoraSinNotif"), "warn");
  let h = document.getElementById("recuerdoHora").value || "21:00";
  localStorage.setItem("recuerdoHora", h); await programarRecordatorioHora(h);
  actualizarEstadoRecuerdos(); toast(T("recuerdoHoraOk", h));
}

async function toggle24h(activo) {
  if (activo && localStorage.getItem("notifPermiso") !== "granted") return toast(T("recuerdoHoraSinNotif"), "warn");
  localStorage.setItem("recuerdo24h", String(activo));
  if (!activo) await cancelarNotif(ID_REC_24H);
  aplicarIdioma(); toast(activo ? T("recuerdo24hOkOn") : T("recuerdo24hOkOff"));
  const on_rs = document.getElementById("opt-resumen-on");
  const off_rs = document.getElementById("opt-resumen-off");
  if (on_rs) on_rs.innerText = T("resumenSemanalOn");
  if (off_rs) off_rs.innerText = T("resumenSemanalOff");
  actualizarEstadoResumenSemanal();
}

async function verificarAlerta24h() {
  if (localStorage.getItem("recuerdo24h") !== "true" || localStorage.getItem("notifPermiso") !== "granted") return;
  if (horasDesdeUltimo() >= 24) {
    await cancelarNotif(ID_REC_24H);
    try {
      if (LocalNotifications) { await LocalNotifications.schedule({ notifications: [{ title: T("recuerdo24hTitulo"), body: T("recuerdo24hCuerpo"), id: ID_REC_24H, schedule: { at: new Date(Date.now() + 1000) }, smallIcon: "ic_stat_novyra", largeIcon: "ic_stat_novyra", iconColor: "#f59e0b" }] }); }
      else if ("Notification" in window && Notification.permission === "granted") { new Notification(T("recuerdo24hTitulo"), { body: T("recuerdo24hCuerpo") }); }
    } catch (e) { }
  }
}

function actualizarEstadoRecuerdos() {
  let hg = localStorage.getItem("recuerdoHora"), r24 = localStorage.getItem("recuerdo24h") === "true";
  let dh = document.getElementById("recuerdoHoraDot"), th = document.getElementById("recuerdoHoraEstado");
  let d24 = document.getElementById("recuerdo24hDot"), t24 = document.getElementById("recuerdo24hEstado");
  if (dh && th) { if (hg) { dh.className = "notif-dot verde"; th.innerText = T("recuerdoHoraActivo", hg); let el = document.getElementById("recuerdoHora"); if (el) el.value = hg; } else { dh.className = "notif-dot gris"; th.innerText = T("recuerdoHoraInactivo"); } }
  if (d24 && t24) { if (r24) { d24.className = "notif-dot verde"; t24.innerText = T("recuerdo24hActivoEstado"); } else { d24.className = "notif-dot gris"; t24.innerText = T("recuerdo24hInactivo"); } }
  document.getElementById("opt-24h-on")?.classList.toggle("sel", r24);
  document.getElementById("opt-24h-off")?.classList.toggle("sel", !r24);
}

function actualizarEstadoResumenSemanal() {
  const activo = localStorage.getItem("resumenSemanal") === "true";
  document.getElementById("opt-resumen-on")?.classList.toggle("sel", activo);
  document.getElementById("opt-resumen-off")?.classList.toggle("sel", !activo);
  const dot = document.getElementById("resumenSemanalDot");
  const txt = document.getElementById("resumenSemanalEstado");
  if (dot) dot.className = activo ? "notif-dot verde" : "notif-dot gris";
  if (txt) txt.innerText = activo
    ? (idioma === "es" ? "Resumen dominical activo (8:00 PM)" : "Weekly summary active (Sun 8:00 PM)")
    : (idioma === "es" ? "Resumen semanal desactivado" : "Weekly summary disabled");
}

async function toggleResumenSemanal(activo) {
  localStorage.setItem("resumenSemanal", activo ? "true" : "false");
  actualizarEstadoResumenSemanal();
  if (activo) {
    await programarResumenSemanal();
    toast(idioma === "es" ? "Resumen semanal activado" : "Weekly summary enabled", "success");
  } else {
    await cancelarNotif(9005);
    toast(idioma === "es" ? "Resumen semanal desactivado" : "Weekly summary disabled", "info");
  }
}
window.toggleResumenSemanal = toggleResumenSemanal;
window.eliminarFotoTemp = function() {
  if (typeof limpiarFormularioFoto === "function") limpiarFormularioFoto();
};

async function programarResumenSemanal() {
  if (localStorage.getItem("resumenSemanal") !== "true" || localStorage.getItem("notifPermiso") !== "granted") return;
  try {
    if (typeof LocalNotifications !== "undefined" && LocalNotifications) {
      let proximoDomingo = new Date();
      proximoDomingo.setDate(proximoDomingo.getDate() + (7 - proximoDomingo.getDay()) % 7);
      proximoDomingo.setHours(20, 0, 0, 0);
      if (proximoDomingo <= new Date()) proximoDomingo.setDate(proximoDomingo.getDate() + 7);
      await LocalNotifications.schedule({
        notifications: [{
          title: "📊 Resumen Semanal NOVYRA",
          body: "Revisa tu resumen de gastos de esta semana.",
          id: 9005,
          schedule: { at: proximoDomingo, repeats: true, every: "week" },
          smallIcon: "ic_stat_novyra",
          largeIcon: "ic_stat_novyra",
          iconColor: "#1ea84e"
        }]
      });
    }
  } catch (e) {}
}

async function reprogramarRecordatorios() {
  let h = localStorage.getItem("recuerdoHora");
  if (h && localStorage.getItem("notifPermiso") === "granted") await programarRecordatorioHora(h);
  await verificarAlerta24h();
  let hoy = new Date();
  Object.keys(recordatoriosCal).forEach(clave => {
    try {
      let [y, m, d] = clave.split("-").map(Number);
      let fecha = new Date(y, m - 1, d);
      if (fecha >= hoy) (recordatoriosCal[clave] || []).forEach(r => { programarRecordatorioDia(y, m - 1, d, r.hora, r.titulo, r.id % 9999); });
    } catch (e) { }
  });
  await programarResumenSemanal();
}

let notifIdCounter = parseInt(localStorage.getItem("notifId") || "1");
function nextNotifId() { notifIdCounter = (notifIdCounter % 9999) + 1; localStorage.setItem("notifId", String(notifIdCounter)); return notifIdCounter; }

async function enviarNotif(titulo, cuerpo, id) {
  if (localStorage.getItem("notifPermiso") !== "granted") return;
  let nid = id || nextNotifId();
  try {
    if (LocalNotifications) {
      await LocalNotifications.schedule({
        notifications: [{
          title: titulo,
          body: cuerpo,
          id: nid,
          schedule: { at: new Date(Date.now() + 500) },
          smallIcon: "ic_stat_novyra",
          largeIcon: "ic_stat_novyra",
          iconColor: "#1ea84e"
        }]
      });
    } else if ("Notification" in window && Notification.permission === "granted") {
      new Notification(titulo, { body: cuerpo });
    }
  } catch (e) { console.warn("enviarNotif:", e); }
}

async function probarNotificacion() {
  if (window.Android && typeof window.Android.emitirNotificacionLocal === "function") {
    window.Android.emitirNotificacionLocal("NOVYRA", "¡Notificación de prueba enviada con éxito!");
    toast(idioma === "es" ? "Notificación enviada a la barra de estado de Android" : "Notification sent to Android status bar", "success");
    return;
  }
  if (localStorage.getItem("notifPermiso") !== "granted") {
    if ("Notification" in window) {
      try {
        const perm = await Notification.requestPermission();
        if (perm === "granted") localStorage.setItem("notifPermiso", "granted");
      } catch (e) {}
    }
  }
  await enviarNotif(T("notifPruebaTitulo") || "NOVYRA", T("notifPruebaCuerpo") || "Notificación de prueba del sistema.");
  toast(T("tNotifPruebaOk") || "Notificación ejecutada con éxito", "success");
}

function abrirTutorial() {
  tutorialPaso = 0;
  document.getElementById("tutorialModal")?.classList.add("visible");
  renderTutorialPaso();
}

function cerrarTutorial() {
  document.getElementById("tutorialModal")?.classList.remove("visible");
  actualizarVisibilidadTutorial();
}

function irAPasoTutorial(idx) {
  let pasos = T("tut");
  if (!Array.isArray(pasos) || idx < 0 || idx >= pasos.length) return;
  tutorialPaso = idx;
  renderTutorialPaso();
}
window.irAPasoTutorial = irAPasoTutorial;

function renderTutorialPaso() {
  let pasos = T("tut"), total = pasos.length, paso = pasos[tutorialPaso];
  let badgeEl = document.getElementById("tutStepBadge");
  if (badgeEl) badgeEl.innerText = `${idioma === "es" ? "PASO" : "STEP"} ${tutorialPaso + 1} / ${total}`;
  let progEl = document.getElementById("tutProgreso");
  if (progEl) progEl.style.width = `${((tutorialPaso + 1) / total) * 100}%`;
  let dots = document.getElementById("tutDots");
  if (dots) {
    dots.innerHTML = "";
    for (let i = 0; i < total; i++) {
      dots.innerHTML += `<button type="button" class="tut-dot ${i === tutorialPaso ? "activo" : ""}" onclick="irAPasoTutorial(${i})" aria-label="Paso ${i + 1}"></button>`;
    }
  }
  const cleanTitulo = String(paso.titulo || "").replace(/^\d+\.\s*/, "");
  let contEl = document.getElementById("tutContenido");
  if (contEl) {
    contEl.innerHTML = `
      <div class="tut-slide-body">
        <div class="tut-icon-showcase">
          ${render3DEmoji(paso.icon, 30)}
        </div>
        <div class="tut-titulo">${reemplazarEmojisA3D(cleanTitulo)}</div>
        <div class="tut-desc">${reemplazarEmojisA3D(paso.desc)}</div>
      </div>
    `;
  }
  if (typeof lucide !== "undefined") lucide.createIcons();
  let ant = document.getElementById("tutBtnAnt");
  if (ant) {
    ant.style.display = tutorialPaso > 0 ? "inline-flex" : "none";
    ant.innerHTML = idioma === "es" ? `← Anterior` : `← Back`;
  }
  let sig = document.getElementById("tutBtnSig");
  if (sig) {
    if (tutorialPaso === total - 1) {
      const checkSvg = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;
      sig.innerHTML = `${checkSvg}<span>${idioma === "es" ? "¡Comenzar ahora!" : "Get Started!"}</span>`;
    } else {
      sig.innerHTML = `<span>${idioma === "es" ? "Siguiente" : "Next"}</span><span>→</span>`;
    }
  }
}

function tutNav(dir) {
  let total = T("tut").length;
  tutorialPaso += dir;
  if (tutorialPaso >= total) {
    localStorage.setItem("tutorialCompletado", "true");
    cerrarTutorial();
    actualizarVisibilidadTutorial();
    toast(idioma === "es" ? "¡Tutorial completado!" : "Tutorial completed!");
    return;
  }
  if (tutorialPaso < 0) tutorialPaso = 0;
  renderTutorialPaso();
}

function actualizarVisibilidadTutorial() {
  const completado = localStorage.getItem("tutorialCompletado") === "true";
  const ids = ["cardBotonTutorial", "btnTutorialInicio", "L-verTutorialCard"];
  ids.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = completado ? "none" : "";
  });
}

function calcularRacha() {
  if (!gastos.length) return 0;
  let diasConGasto = new Set(gastos.map(g => { let f = parseFechaLocal(g.fecha); f.setHours(0, 0, 0, 0); return f.getTime(); }));
  let diasCongelados = new Set();
  if (typeof window.obtenerDiasEscudoRacha === "function") {
    try {
      diasCongelados = new Set(window.obtenerDiasEscudoRacha());
    } catch (e) {}
  }

  let racha = 0;
  for (let i = 0; i < 365; i++) {
    let d = new Date(); d.setDate(d.getDate() - i); d.setHours(0, 0, 0, 0);
    const ts = d.getTime();
    if (diasConGasto.has(ts)) {
      racha++;
    } else if (diasCongelados.has(ts)) {
      racha++;
    } else if (i === 1 && diasConGasto.size > 0 && typeof window.consumirEscudoRachaParaFecha === "function") {
      // Si ayer olvidó registrar pero antesdeayer sí tenía racha y posee Escudo Protector (estilo Duolingo), aplicarlo automáticamente
      let anteayer = new Date(); anteayer.setDate(anteayer.getDate() - 2); anteayer.setHours(0, 0, 0, 0);
      if (diasConGasto.has(anteayer.getTime()) && window.consumirEscudoRachaParaFecha(ts)) {
        diasCongelados.add(ts);
        racha++;
      } else {
        break;
      }
    } else if (i > 0) {
      break;
    }
  }
  return racha;
}

function renderRacha() {
  let cont = document.getElementById("rachaContenido"); if (!cont) return;
  let r = calcularRacha();
  if (r >= 7 && typeof desbloquearMedalla === "function") {
    desbloquearMedalla("racha_7");
  }
  let escudosDisp = typeof window.obtenerEscudosRachaDisponibles === "function" ? window.obtenerEscudosRachaDisponibles() : 0;
  let emoji = r === 0 ? "💤" : r < 3 ? "🌱" : r < 7 ? "🔥" : r < 14 ? "⚡" : r < 30 ? "🚀" : "👑";
  let msgs_es = ["Empieza hoy 💪", "¡Buen comienzo!", "¡Vas bien!", "¡Excelente racha!", "¡Imparable! 🏆"];
  let msgs_en = ["Start today 💪", "Good start!", "Keep it up!", "Excellent streak!", "Unstoppable! 🏆"];
  let msgs = idioma === "es" ? msgs_es : msgs_en;
  let msg = r === 0 ? msgs[0] : r < 3 ? msgs[1] : r < 7 ? msgs[2] : r < 14 ? msgs[3] : msgs[4];
  let label = idioma === "es" ? `día${r !== 1 ? "s" : ""} consecutivo${r !== 1 ? "s" : ""}` : `consecutive day${r !== 1 ? "s" : ""}`;
  let shieldBadge = escudosDisp > 0
    ? `<div style="margin-top:6px;display:inline-flex;align-items:center;gap:4px;font-size:10.5px;font-weight:700;padding:2px 8px;border-radius:999px;background:rgba(56,189,248,0.12);border:1px solid rgba(56,189,248,0.3);color:#38bdf8;">🛡️ ${escudosDisp} ${idioma === "es" ? (escudosDisp === 1 ? "Escudo protector activo" : "Escudos protectores activos") : "Streak Freeze active"}</div>`
    : "";
  cont.innerHTML = `<div class="racha-box">
<div class="racha-fuego">${render3DEmoji(emoji, 34)}</div>
<div class="racha-info"><div class="racha-num">${r}</div><div class="racha-label">${label}</div><div class="racha-msg">${reemplazarEmojisA3D(msg)}</div>${shieldBadge}</div>
</div>`;
}

function toggleQuick() {
  let m = document.getElementById("quickModal");
  if (!m) return;
  if (m.classList.contains("visible")) { cerrarQuick(); return; }
  let tD = totalHoyGastos(), cD = gastos.filter(g => new Date(g.fecha).toDateString() === new Date().toDateString()).length;
  let tM = gastos.reduce((s, g) => { let f = new Date(g.fecha); return f.getMonth() === mesHoy() && f.getFullYear() === anioHoy() ? s + g.monto : s; }, 0);
  let disp = meta.ingreso > 0 ? Math.max(meta.ingreso - tM, 0) : null;
  let racha = calcularRacha(), ld = parseFloat(localStorage.getItem("limiteDiario") || "0");
  let rows = `<div class="quick-row"><span class="quick-key">${T("hoy")}</span><span class="quick-val">${fmtMoneda(tD)} (${cD})</span></div>
<div class="quick-row"><span class="quick-key">${T("mes")}</span><span class="quick-val">${fmtMoneda(tM)}</span></div>`;
  if (disp !== null) rows += `<div class="quick-row"><span class="quick-key">${T("disponible")}</span><span class="quick-val" style="color:${disp > 0 ? "var(--verde)" : "#ef4444"}">${fmtMoneda(disp)}</span></div>`;
  if (ld > 0) { let pct = Math.round((tD / ld) * 100); rows += `<div class="quick-row"><span class="quick-key">🎯 Límite diario</span><span class="quick-val" style="color:${pct >= 100 ? "#ef4444" : pct >= 80 ? "#f59e0b" : "var(--verde)"}">${pct}%</span></div>`; }
  rows += `<div class="quick-row"><span class="quick-key">${idioma === "es" ? "Racha" : "Streak"}</span><span class="quick-val">${racha} ${idioma === "es" ? "días" : "days"}</span></div>`;
  let qContent = document.getElementById("quickContent");
  if (qContent) qContent.innerHTML = rows;
  m.classList.add("visible");
  let qClose = document.getElementById("quickClose");
  if (qClose) qClose.style.display = "block";
}

function cerrarQuick() {
  document.getElementById("quickModal")?.classList.remove("visible");
  let qClose = document.getElementById("quickClose");
  if (qClose) qClose.style.display = "none";
}

function cargarDeudas() { return JSON.parse(localStorage.getItem(claveP("deudas")) || "[]"); }
function guardarDeudas(d) {
  localStorage.setItem(claveP("deudas"), JSON.stringify(d));
  if (typeof window.notificarCambioYBackupDrive === "function") {
    window.notificarCambioYBackupDrive();
  }
}
function agregarDeuda() {
  let nombre = document.getElementById("deudaNombre").value.trim();
  let monto = parseFloat(document.getElementById("deudaMonto").value);
  let tipo = document.getElementById("deudaTipo").value;
  let desc = document.getElementById("deudaDesc").value.trim();
  let vence = document.getElementById("deudaVence").value;
  let tasaInteres = parseFloat(document.getElementById("deudaTasaInteres")?.value || "0");
  if (!nombre || !monto || monto <= 0) return toast(T("tDeudaVenceMal"), "warn");
  let cop = typeof toCOP === "function" ? toCOP(monto) : monto;
  let deudas = cargarDeudas();
  deudas.push({ id: Date.now(), nombre, monto: cop, saldoPendiente: cop, tipo, desc, vence, tasaInteres, pagada: false, abonos: [] });
  guardarDeudas(deudas);
  ["deudaNombre", "deudaMonto", "deudaDesc", "deudaVence", "deudaTasaInteres"].forEach(id => { let el = document.getElementById(id); if (el) el.value = ""; });
  renderDeudas(); toast(T("tDeudaOk") || "Deuda registrada", "success");
}
function eliminarDeuda(id) { let d = cargarDeudas().filter(x => x.id !== id); guardarDeudas(d); renderDeudas(); toast(T("tDeudaElim") || "Deuda eliminada 🗑️", "info"); }
function marcarPagada(id) { 
  let d = cargarDeudas(); 
  let item = d.find(x => x.id === id); 
  if (item) { 
    item.pagada = !item.pagada; 
    if (item.pagada) item.saldoPendiente = 0;
    else item.saldoPendiente = item.monto;
    guardarDeudas(d); 
    renderDeudas(); 
    if (item.pagada && typeof ganarXP === "function") ganarXP(30, "Deuda liquidada");
  } 
}

async function verificarDeudas() {
  if (localStorage.getItem("notifPermiso") !== "granted") return;
  let deudas = cargarDeudas();
  let hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  let manana = new Date(hoy); manana.setDate(manana.getDate() + 1);
  for (let d of deudas) {
    if (d.pagada || !d.vence) continue;
    let vf = new Date(d.vence + "T12:00:00"); vf.setHours(0, 0, 0, 0);
    if (vf.getTime() === hoy.getTime()) {
      await enviarNotif(`${T("deudaVenceHoy")}: ${d.nombre}`, fmtMoneda(d.monto), 3000 + d.id % 999);
    } else if (vf.getTime() === manana.getTime()) {
      await enviarNotif(`${T("deudaVenceMañana")}: ${d.nombre}`, fmtMoneda(d.monto), 4000 + d.id % 999);
    }
  }
}

let obMonedaEleg = localStorage.getItem("moneda") || "COP";

function terminarOnboarding(verTut) {
  moneda = obMonedaEleg || moneda || "COP";
  localStorage.setItem("moneda", moneda);

  localStorage.setItem("onboardingDone", "1");
  aplicarIdioma();
  mostrar();

  let ob = document.getElementById("onboarding");
  if (ob) {
    ob.classList.add("oculto");
    setTimeout(() => {
      ob.style.display = "none";
      if (verTut) abrirTutorial();
      if (pinActivo()) mostrarPinLock("unlock");
      else renderConfigPin();
      sincronizarWidget();
    }, 340);
  }
}

// ── Generador Nativo de Tarjeta de Resumen en Canvas 2D (Sin dependencias ni lag) ──
function generarCanvasResumen2D(datos) {
  const canvas = document.createElement("canvas");
  canvas.width = 760;
  canvas.height = 920;
  const ctx = canvas.getContext("2d");

  function roundRect(x, y, w, h, r, fillStyle, strokeStyle, lineWidth = 1) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    if (fillStyle) {
      ctx.fillStyle = fillStyle;
      ctx.fill();
    }
    if (strokeStyle) {
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
  }

  // 1. Fondo elegante oscuro con degradado premium
  const bgGrad = ctx.createLinearGradient(0, 0, 760, 920);
  bgGrad.addColorStop(0, "#080c14");
  bgGrad.addColorStop(0.5, "#0d1527");
  bgGrad.addColorStop(1, "#070a10");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 760, 920);

  // Destellos de luz sutiles esmeralda
  const radialGrad = ctx.createRadialGradient(380, 0, 20, 380, 0, 450);
  radialGrad.addColorStop(0, "rgba(16, 185, 129, 0.20)");
  radialGrad.addColorStop(1, "rgba(16, 185, 129, 0)");
  ctx.fillStyle = radialGrad;
  ctx.fillRect(0, 0, 760, 450);

  // Borde exterior decorativo de la tarjeta
  roundRect(24, 24, 712, 872, 32, null, "rgba(255, 255, 255, 0.08)", 2);

  // 2. Cabecera (Logo + Título + Período)
  // Badge NOVYRA
  roundRect(50, 52, 140, 36, 12, "rgba(16, 185, 129, 0.15)", "rgba(16, 185, 129, 0.4)", 1.5);
  ctx.fillStyle = "#10b981";
  ctx.font = "bold 15px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("NOVYRA", 120, 75);

  // Badge Fecha / Mes
  const badgeWidth = 250;
  roundRect(760 - 50 - badgeWidth, 52, badgeWidth, 36, 12, "rgba(255, 255, 255, 0.05)", "rgba(255, 255, 255, 0.12)", 1);
  ctx.fillStyle = "#94a3b8";
  ctx.font = "600 13px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(datos.mes.toUpperCase(), 760 - 50 - (badgeWidth / 2), 75);

  // Título Principal
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 34px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  ctx.fillText("Resumen Financiero", 50, 140);

  ctx.fillStyle = "#64748b";
  ctx.font = "500 15px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  ctx.fillText("Control inteligente y balance mensual de gastos", 50, 168);

  // 3. Card Principal del Total del Mes
  roundRect(50, 200, 660, 200, 24, "rgba(15, 23, 42, 0.85)", "rgba(16, 185, 129, 0.35)", 2);

  ctx.fillStyle = "#10b981";
  ctx.font = "bold 13px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("TOTAL GASTADO EN EL MES", 80, 245);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 52px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  ctx.fillText(datos.totalMes || "$ 0", 80, 310);

  roundRect(80, 335, 230, 32, 10, "rgba(255, 255, 255, 0.06)", null);
  ctx.fillStyle = "#94a3b8";
  ctx.font = "600 13px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  ctx.fillText(`📊 ${datos.cntMes || "0"} transacciones registradas`, 95, 356);

  // 4. Grid 2x2 de Estadísticas Clave
  const boxW = 318;
  const boxH = 110;
  const col1X = 50;
  const col2X = 392;
  const row1Y = 425;
  const row2Y = 555;

  // Cuadro 1: Hoy
  roundRect(col1X, row1Y, boxW, boxH, 20, "rgba(15, 23, 42, 0.65)", "rgba(255, 255, 255, 0.08)", 1.5);
  ctx.fillStyle = "#94a3b8";
  ctx.font = "600 13px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  ctx.fillText("GASTO DE HOY", col1X + 24, row1Y + 38);
  ctx.fillStyle = "#f87171";
  ctx.font = "bold 26px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  ctx.fillText(datos.totalDia || "$ 0", col1X + 24, row1Y + 80);

  // Cuadro 2: Promedio Diario
  roundRect(col2X, row1Y, boxW, boxH, 20, "rgba(15, 23, 42, 0.65)", "rgba(255, 255, 255, 0.08)", 1.5);
  ctx.fillStyle = "#94a3b8";
  ctx.font = "600 13px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  ctx.fillText("PROMEDIO DIARIO", col2X + 24, row1Y + 38);
  ctx.fillStyle = "#38bdf8";
  ctx.font = "bold 26px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  ctx.fillText(datos.promedio || "$ 0", col2X + 24, row1Y + 80);

  // Cuadro 3: Mayor Gasto
  roundRect(col1X, row2Y, boxW, boxH, 20, "rgba(15, 23, 42, 0.65)", "rgba(255, 255, 255, 0.08)", 1.5);
  ctx.fillStyle = "#94a3b8";
  ctx.font = "600 13px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  ctx.fillText("MAYOR GASTO REGISTRADO", col1X + 24, row2Y + 38);
  ctx.fillStyle = "#fbbf24";
  ctx.font = "bold 24px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  ctx.fillText(datos.mayorGasto || "$ 0", col1X + 24, row2Y + 80);

  // Cuadro 4: Racha de Control
  roundRect(col2X, row2Y, boxW, boxH, 20, "rgba(15, 23, 42, 0.65)", "rgba(255, 255, 255, 0.08)", 1.5);
  ctx.fillStyle = "#94a3b8";
  ctx.font = "600 13px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  ctx.fillText("RACHA DE REGISTRO", col2X + 24, row2Y + 38);
  ctx.fillStyle = "#34d399";
  ctx.font = "bold 26px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  ctx.fillText(datos.racha || "1 día", col2X + 24, row2Y + 80);

  // 5. Card Inferior con Frase Motivacional y Sello de Seguridad
  roundRect(50, 690, 660, 110, 20, "rgba(16, 185, 129, 0.08)", "rgba(16, 185, 129, 0.2)", 1);
  ctx.fillStyle = "#10b981";
  ctx.font = "bold 15px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  ctx.fillText("💡 HÁBITO FINANCIERO", 75, 725);
  ctx.fillStyle = "#e2e8f0";
  ctx.font = "500 14px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  ctx.fillText("«Tener claridad de cada gasto es el primer paso hacia tu libertad económica.»", 75, 755);
  ctx.fillStyle = "#64748b";
  ctx.font = "400 12px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  ctx.fillText("Datos 100% privados y procesados localmente en tu dispositivo.", 75, 780);

  // 6. Pie de Página
  ctx.fillStyle = "#475569";
  ctx.font = "500 13px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Generado con NOVYRA • App Móvil de Control Financiero Inteligente", 380, 840);

  ctx.fillStyle = "#334155";
  ctx.font = "400 11px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  ctx.fillText(`Exportado el ${new Date().toLocaleDateString()} a las ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`, 380, 862);

  return canvas;
}

async function compartirResumen() {
  if (typeof toast === "function") {
    toast("📸 Generando imagen de tu resumen...", "info");
  }

  const ahora = new Date();
  const mesNombre = ahora.toLocaleDateString(typeof T === "function" ? T("locale") : "es-ES", { month: "long", year: "numeric" });

  const totalMes = document.getElementById("totalMes")?.innerText || "$ 0";
  const cntMes = document.getElementById("cntMes")?.innerText || "0";
  const totalDia = document.getElementById("totalDia")?.innerText || "$ 0";
  const promedio = document.getElementById("promedio")?.innerText || "$ 0";
  const mayorGasto = document.getElementById("mayorGasto")?.innerText || "$ 0";
  const racha = (typeof calcularRacha === "function" ? calcularRacha() : 0) + (idioma === "es" ? " días" : " days");

  try {
    // 1. Dibujar tarjeta ultra nítida con Canvas 2D nativo (100% libre de errores offscreen y 10x más rápido)
    const canvas = generarCanvasResumen2D({
      mes: mesNombre,
      totalMes,
      cntMes,
      totalDia,
      promedio,
      mayorGasto,
      racha
    });

    const dataUrl = canvas.toDataURL("image/png");

    // 2. PUENTE NATIVO ANDROID: Si estamos en el APK nativo, compartir vía FileProvider + Intent nativo
    if (window.Android && typeof window.Android.compartirImagenBase64 === "function") {
      window.Android.compartirImagenBase64(dataUrl, "Mi Resumen Financiero NOVYRA");
      if (typeof toast === "function") {
        toast("📤 Abriendo menú para compartir...", "success");
      }
      return;
    }

    // 3. ENTORNO WEB / PC: Fallback con Web Share API o descarga de archivo PNG
    const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/png", 0.95));
    if (!blob) throw new Error("No se pudo generar la imagen del resumen.");

    const fileName = `novyra-resumen-${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, "0")}.png`;
    const file = new File([blob], fileName, { type: "image/png" });

    let compartidoExitoso = false;
    if (navigator.share) {
      let puedeCompartirArchivo = false;
      try {
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          puedeCompartirArchivo = true;
        }
      } catch (errCanShare) {
        puedeCompartirArchivo = false;
      }

      if (puedeCompartirArchivo) {
        try {
          await navigator.share({
            title: "Resumen NOVYRA",
            text: `Mis finanzas este mes (${mesNombre})`,
            files: [file]
          });
          compartidoExitoso = true;
        } catch (errShare) {
          if (errShare.name === "AbortError") return;
          console.warn("navigator.share no pudo compartir archivo:", errShare);
        }
      }
    }

    if (!compartidoExitoso) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      if (typeof toast === "function") {
        toast(idioma === "es" ? "Imagen descargada" : "Image downloaded", "success");
      }
    }
  } catch (err) {
    console.error("Error al compartir resumen con Canvas 2D:", err);
    if (typeof toast === "function") {
      toast("Error al generar imagen de resumen", "error");
    }
  }
}

// ══ SPLASH SCREEN ══
(function () {
  const bar = document.getElementById("splashBar");
  const splash = document.getElementById("splashScreen");
  if (!bar || !splash) return;
  let progress = 0;

  const interval = setInterval(() => {
    progress += Math.random() * 20;
    if (progress > 90) progress = 90;
    bar.style.width = progress + "%";
  }, 80);

  window.ocultarSplash = function () {
    if (interval) clearInterval(interval);
    if (!bar || !splash) return;
    bar.style.width = "100%";
    setTimeout(() => {
      splash.classList.add("splash-exit");
      setTimeout(() => {
        splash.classList.add("splash-hidden");
        splash.style.display = "none";
      }, 350);
    }, 180);
  };

  // Fallback de seguridad: asegura que el splash siempre desaparezca a los 1.8 segundos
  setTimeout(() => {
    if (typeof window.ocultarSplash === "function") window.ocultarSplash();
  }, 1800);
})();

async function iniciarCapacitor() {
  try {
    if (window.Capacitor?.isNativePlatform() && window.Capacitor.Plugins?.LocalNotifications) {
      LocalNotifications = window.Capacitor.Plugins.LocalNotifications;
      notifDisponibles = true;
    } else if ("Notification" in window) {
      notifDisponibles = true;
    }
  } catch (e) {
    if ("Notification" in window) notifDisponibles = true;
  }
  actualizarEstadoNotif();
}

// ══ SWIPE HISTORIAL ══
let swipeStartX = 0;
let swipeStartY = 0;
let swipeCurrentX = 0;
let swipeActive = null;
const SWIPE_THRESHOLD = 75;
window._haHechoSwipeReciente = false;

function swipeStart(e, id) {
  if (!e.touches || !e.touches[0]) return;
  swipeStartX = e.touches[0].clientX;
  swipeStartY = e.touches[0].clientY;
  swipeCurrentX = 0;
  swipeActive = String(id);
  window._haHechoSwipeReciente = false;
  document.querySelectorAll('.gasto-item.is-swiping').forEach(item => item.classList.remove('is-swiping'));
  document.querySelectorAll('.gasto-content.swiped-left, .gasto-content.swiped-right').forEach(el => {
    el.classList.remove('swiped-left', 'swiped-right');
    el.style.transform = '';
  });
}

function swipeMove(e, id) {
  if (swipeActive !== String(id) || !e.touches || !e.touches[0]) return;
  const diffX = e.touches[0].clientX - swipeStartX;
  const diffY = e.touches[0].clientY - swipeStartY;

  // Si el movimiento es más vertical que horizontal, no interferir con el scroll
  if (Math.abs(diffY) > Math.abs(diffX) && Math.abs(diffX) < 15) return;

  const el = document.getElementById("gasto-" + id);
  if (Math.abs(diffX) > 10) {
    window._haHechoSwipeReciente = true;
    if (el) el.classList.add('is-swiping');
  }

  swipeCurrentX = diffX;
  const content = el ? el.querySelector('.gasto-content') : null;
  if (!content) return;
  const limited = Math.max(-SWIPE_THRESHOLD - 20, Math.min(SWIPE_THRESHOLD + 20, diffX));
  content.style.transform = `translateX(${limited}px)`;
  content.style.transition = 'none';
}

function swipeEnd(e, id) {
  if (swipeActive !== String(id)) return;
  const el = document.getElementById("gasto-" + id);
  const content = el ? el.querySelector('.gasto-content') : null;
  if (!content) {
    if (el) el.classList.remove('is-swiping');
    swipeActive = null;
    return;
  }
  content.style.transition = 'transform 0.2s ease';

  if (swipeCurrentX < -SWIPE_THRESHOLD) {
    content.style.transform = `translateX(-${SWIPE_THRESHOLD}px)`;
    content.classList.add('swiped-left');
    setTimeout(() => {
      if (el) el.classList.remove('is-swiping');
      eliminarGasto(id);
    }, 350);
  } else if (swipeCurrentX > SWIPE_THRESHOLD) {
    content.style.transform = `translateX(${SWIPE_THRESHOLD}px)`;
    content.classList.add('swiped-right');
    setTimeout(() => {
      editarGasto(id);
      content.style.transform = '';
      content.classList.remove('swiped-right');
      if (el) el.classList.remove('is-swiping');
    }, 200);
  } else {
    content.style.transform = '';
    content.classList.remove('swiped-left', 'swiped-right');
    if (el) el.classList.remove('is-swiping');
  }
  swipeActive = null;
  setTimeout(() => { window._haHechoSwipeReciente = false; }, 300);
}

let mouseSwipeStartX = 0;
let mouseSwipeActive = null;
let mouseDown = false;

document.addEventListener('mousedown', (e) => {
  const item = e.target.closest('.gasto-item');
  if (!item) return;
  const id = item.dataset.id;
  mouseSwipeStartX = e.clientX;
  mouseSwipeActive = id;
  mouseDown = true;
});

document.addEventListener('mousemove', (e) => {
  if (!mouseDown || !mouseSwipeActive) return;
  const diff = e.clientX - mouseSwipeStartX;
  const el = document.getElementById("gasto-" + mouseSwipeActive);
  if (Math.abs(diff) > 10) {
    window._haHechoSwipeReciente = true;
    if (el) el.classList.add('is-swiping');
  }
  const content = el ? el.querySelector('.gasto-content') : null;
  if (!content) return;
  const limited = Math.max(-SWIPE_THRESHOLD - 20, Math.min(SWIPE_THRESHOLD + 20, diff));
  content.style.transform = `translateX(${limited}px)`;
  content.style.transition = 'none';
});

document.addEventListener('mouseup', (e) => {
  if (!mouseDown || !mouseSwipeActive) return;
  const diff = e.clientX - mouseSwipeStartX;
  const id = mouseSwipeActive;
  const el = document.getElementById("gasto-" + id);
  const content = el ? el.querySelector('.gasto-content') : null;

  mouseDown = false;
  mouseSwipeActive = null;

  if (!content) {
    if (el) el.classList.remove('is-swiping');
    return;
  }
  content.style.transition = 'transform 0.2s ease';

  if (diff < -SWIPE_THRESHOLD) {
    content.style.transform = `translateX(-${SWIPE_THRESHOLD}px)`;
    setTimeout(() => {
      if (el) el.classList.remove('is-swiping');
      eliminarGasto(id);
    }, 350);
  } else if (diff > SWIPE_THRESHOLD) {
    content.style.transform = `translateX(${SWIPE_THRESHOLD}px)`;
    setTimeout(() => {
      editarGasto(id);
      content.style.transform = '';
      if (el) el.classList.remove('is-swiping');
    }, 200);
  } else {
    content.style.transform = '';
    if (el) el.classList.remove('is-swiping');
  }
  setTimeout(() => { window._haHechoSwipeReciente = false; }, 300);
});

// ══════════════════════════════════════════
// INIT
// ══════════════════════════════════════════
window.onload = async function () {
  try {
    initPerfiles(); cargarDatosPerfil();
    const ahora = new Date();
    const hoy = `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, "0")}-${String(ahora.getDate()).padStart(2, "0")}`;
    let fG = document.getElementById("fechaGasto");
    if (fG) {
      fG.value = hoy;
      fG.addEventListener("change", actualizarChip);
    }
    let cal = document.getElementById("calGrid");
    if (cal) {
      cal.addEventListener("touchstart", e => { startX = e.touches[0].clientX; });
      cal.addEventListener("touchend", e => { let d = e.changedTouches[0].clientX - startX; if (d > 50) cambiarMes(-1); else if (d < -50) cambiarMes(1); });
    }

    if (typeof iniciarCapacitor === "function") {
      await iniciarCapacitor();
    }

    aplicarIdioma();
    aplicarTema();
    actualizarChip(); cargarCategorias(); renderRec(); rellenarFiltros();
    selEtiqueta("");
    mostrar();
    renderRacha(); renderSemana(); renderLimiteDiario();
    cargarTasas(); reprogramarRecordatorios(); verificarDeudas(); aplicarPaleta(paleta);
    verificarPlataformaNativa();

    if (typeof programarNotificacionesInteligentes === "function") {
      programarNotificacionesInteligentes().catch(e => console.warn("Notif:", e));
    }
    if (typeof verificarRachaEnPeligro === "function") {
      verificarRachaEnPeligro();
    }

    actualizarVisibilidadTutorial();

    if (!localStorage.getItem("onboardingDone")) {
      let loc = navigator.language || "es";
      let mon = loc.startsWith("en-US") ? "USD" : loc.startsWith("es-MX") ? "MXN" : "COP";
      if (loc.startsWith("en")) { idioma = "en"; localStorage.setItem("idioma", "en"); }
      obSelMoneda(mon, true);
      aplicarIdioma();
      let ob = document.getElementById("onboarding");
      if (ob) {
        ob.style.display = "flex";
        ob.classList.remove("oculto");
      }
      obGoTo(0);
    } else {
      let ob = document.getElementById("onboarding");
      if (ob) ob.style.display = "none";
      if (pinActivo()) mostrarPinLock("unlock");
      else renderConfigPin();
      sincronizarWidget();
      
      // Restaurar última sección activa vista por el usuario
      try {
        const secPersistida = sessionStorage.getItem("novyra_seccion_activa");
        if (secPersistida && secPersistida !== "inicio") {
          irA(secPersistida);
        }
      } catch(e){}
    }

    renderIconsOptimized();

    // Procesar acciones de widget pendientes al iniciar app
    setTimeout(() => {
      if (typeof window.procesarAccionWidget === "function") {
        window.procesarAccionWidget();
      }
    }, 150);

    setTimeout(async () => {
      if (localStorage.getItem("driveConectado") === "true") {
        try {
          await inicializarDrive();
        } catch (e) {
          console.error("Error iniciando Drive:", e);
        }
      }
    }, 1500);

  } catch (e) {
    console.error("Error en onload:", e);
  } finally {
    if (typeof ocultarSplash === "function") ocultarSplash();
  }
};

window.procesarAccionWidget = function(actionOverride) {
  let action = actionOverride;
  if (!action && window.Android && typeof window.Android.obtenerAccionWidgetPendiente === "function") {
    try {
      action = window.Android.obtenerAccionWidgetPendiente();
    } catch(e) {
      console.warn("Error consultando widget nativo:", e);
    }
  }

  if (!action && window.pendingWidgetAction) {
    action = window.pendingWidgetAction;
  }

  if (!action) return;

  // Si la app tiene PIN activo y el modal de PIN está visible, encolar acción para post-desbloqueo
  if (typeof pinActivo === "function" && pinActivo()) {
    const pinEl = document.getElementById("pinLock");
    if (pinEl && pinEl.style.display !== "none") {
      window.pendingWidgetAction = action;
      return;
    }
  }

  window.pendingWidgetAction = null;

  if (action === "ACTION_QUICK_EXPENSE") {
    if (typeof abrirBottomSheetGasto === "function") {
      abrirBottomSheetGasto();
    } else {
      setTimeout(() => {
        if (typeof abrirBottomSheetGasto === "function") abrirBottomSheetGasto();
      }, 400);
    }
  } else if (action === "ACTION_OPEN_AI") {
    if (typeof irA === "function") irA("ia");
    if (typeof toggleIAModal === "function") toggleIAModal();
    else if (typeof abrirModalIA === "function") abrirModalIA();
  }
};

document.addEventListener("DOMContentLoaded", () => {
  setTimeout(() => {
    if (typeof ocultarSplash === "function") ocultarSplash();
    if (typeof window.procesarAccionWidget === "function") window.procesarAccionWidget();
    if (typeof window.sincronizarColaNotificacionesNativas === "function") {
      window.sincronizarColaNotificacionesNativas();
    }
  }, 1200);
});

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") {
    if (typeof window.sincronizarColaNotificacionesNativas === "function") {
      window.sincronizarColaNotificacionesNativas();
    }
  }
});

// ==========================================
// TÉRMINOS Y POLÍTICA DE PRIVACIDAD MODAL
// ==========================================
function abrirModal(tipo) {
  const m = document.getElementById("modalLegal");
  const titulo = document.getElementById("modalLegalTitulo");
  const contenido = document.getElementById("modalLegalContenido");
  if (!m || !titulo || !contenido) return;

  const isEn = typeof idioma !== "undefined" && idioma === "en";
  const lang = isEn ? "en" : "es";
  const docTipo = (tipo === "terminos" || tipo === "terms") ? "terminos" : "privacidad";

  const tabPrivacidadActivo = docTipo === "privacidad";
  const tabsHtml = `
    <div style="display:flex;gap:6px;background:var(--input);padding:4px;border-radius:14px;margin-bottom:14px;">
      <button type="button" onclick="abrirModal('privacidad')" class="${tabPrivacidadActivo ? 'btn-primary' : 'btn-gris'}" style="flex:1;padding:8px 4px;font-size:11.5px;font-weight:700;border-radius:10px;margin:0;border:none;box-shadow:none;">
        ${isEn ? "Privacy Policy" : "Privacidad"}
      </button>
      <button type="button" onclick="abrirModal('terminos')" class="${!tabPrivacidadActivo ? 'btn-primary' : 'btn-gris'}" style="flex:1;padding:8px 4px;font-size:11.5px;font-weight:700;border-radius:10px;margin:0;border:none;box-shadow:none;">
        ${isEn ? "Terms of Use" : "Términos"}
      </button>
    </div>
  `;

  if (window.TEXTOS_LEGALES && window.TEXTOS_LEGALES[lang] && window.TEXTOS_LEGALES[lang][docTipo]) {
    const doc = window.TEXTOS_LEGALES[lang][docTipo];
    titulo.innerHTML = doc.titulo;
    contenido.innerHTML = tabsHtml + doc.html;
  }

  m.onclick = (e) => {
    if (e.target === m) cerrarModalLegal();
  };

  m.style.display = "flex";
}

function cerrarModalLegal() {
  const m = document.getElementById("modalLegal");
  if (m) m.style.display = "none";
}

window.abrirModal = abrirModal;
window.cerrarModalLegal = cerrarModalLegal;

// ══════════════════════════════════════════════════════════════════════════
// LIQUID GLASS DOCK MORPHING (iOS 26/27): el dock se compacta al bajar y se
// expande al subir. Listener pasivo + rAF; cero lógica de negocio involucrada.
// ══════════════════════════════════════════════════════════════════════════
(function initLiquidDockMorph() {
  if (window.__novyraDockMorph) return;
  window.__novyraDockMorph = true;

  const UMBRAL_COMPACTAR = 48;
  const UMBRAL_TOPE = 30;
  const DELTA_MIN = 6;
  let ultimoY = Math.max(0, window.pageYOffset || 0);
  let compacto = false;
  let programado = false;

  function enVistaIA() {
    const b = document.body;
    return !!b && (b.classList.contains("view-ia-activa") || b.getAttribute("data-seccion-activa") === "ia");
  }

  function aplicarDock() {
    programado = false;
    const nav = document.querySelector(".bottom-nav");
    if (!nav) return;

    const y = Math.max(0, window.pageYOffset || document.documentElement.scrollTop || 0);
    let siguiente = compacto;

    if (enVistaIA() || y < UMBRAL_TOPE) {
      siguiente = false;
    } else if (y > ultimoY + DELTA_MIN && y > UMBRAL_COMPACTAR) {
      siguiente = true;
    } else if (y < ultimoY - DELTA_MIN) {
      siguiente = false;
    }

    if (Math.abs(y - ultimoY) >= DELTA_MIN || y < UMBRAL_TOPE) ultimoY = y;

    if (siguiente !== compacto) {
      compacto = siguiente;
      nav.classList.toggle("dock-compact", compacto);
    }
  }

  window.addEventListener("scroll", function () {
    if (programado) return;
    programado = true;
    requestAnimationFrame(aplicarDock);
  }, { passive: true });
})();

// ══════════════════════════════════════════════════════════════════════════
// ZONA DE RIESGO — RESTABLECIMIENTO DE FÁBRICA CON DOBLE FRICCIÓN (v4.3)
// Exige escribir exactamente "BORRAR" + autenticación PIN/Biometría si está activa.
// ══════════════════════════════════════════════════════════════════════════
let _zonaRiesgoBioAutenticada = false;

function asegurarModalZonaRiesgoDOM() {
  let modal = document.getElementById("modalZonaRiesgoReset");
  if (modal) return modal;
  modal = document.createElement("div");
  modal.id = "modalZonaRiesgoReset";
  modal.className = "modal-overlay";
  modal.style.cssText = "display:none;position:fixed;inset:0;z-index:100000;align-items:center;justify-content:center;padding:18px;";
  modal.innerHTML = `
    <div id="modalZonaRiesgoCard" class="modal-card liquid-glass zona-riesgo-modal-card">
      <div class="zona-riesgo-modal-title">Restablecimiento de Fábrica</div>
      <input type="text" id="inputConfirmarBorrarFabrica" oninput="validarInputZonaRiesgo(this.value)">
      <div id="grupoPinZonaRiesgo" style="display:none;">
        <input type="password" id="inputPinZonaRiesgo" maxlength="4">
        <button type="button" id="btnBioZonaRiesgo" onclick="autenticarBiometriaZonaRiesgo()">Huella / Face ID</button>
      </div>
      <div id="msgErrorZonaRiesgo" style="display:none;"></div>
      <button type="button" id="btnConfirmarBorradoTotal" disabled onclick="confirmarYEjecutarBorradoTotal()">Confirmar Borrado Total</button>
      <button type="button" onclick="cerrarModalZonaRiesgo()">Cancelar</button>
    </div>
  `;
  document.body.appendChild(modal);
  return modal;
}

function abrirModalZonaRiesgo() {
  const modal = asegurarModalZonaRiesgoDOM();
  _zonaRiesgoBioAutenticada = false;

  const inpBorrar = document.getElementById("inputConfirmarBorrarFabrica");
  const inpPin = document.getElementById("inputPinZonaRiesgo");
  const grpPin = document.getElementById("grupoPinZonaRiesgo");
  const btnBio = document.getElementById("btnBioZonaRiesgo");
  const btnConfirm = document.getElementById("btnConfirmarBorradoTotal");
  const msgErr = document.getElementById("msgErrorZonaRiesgo");

  if (inpBorrar) inpBorrar.value = "";
  if (inpPin) inpPin.value = "";
  if (btnConfirm) btnConfirm.disabled = true;
  if (msgErr) {
    msgErr.style.display = "none";
    msgErr.innerText = "";
  }

  const requiereAuth = typeof window.pinActivo === "function" && window.pinActivo();
  if (grpPin) grpPin.style.display = requiereAuth ? "block" : "none";
  if (btnBio) {
    const bioDisp = requiereAuth && typeof window.bioActiva === "function" && window.bioActiva() && typeof window.tieneBiometriaDisponible === "function" && window.tieneBiometriaDisponible();
    btnBio.style.display = bioDisp ? "inline-flex" : "none";
  }

  modal.style.display = "flex";
  if (inpBorrar && typeof inpBorrar.focus === "function") {
    setTimeout(() => inpBorrar.focus(), 80);
  }
}

function cerrarModalZonaRiesgo() {
  _zonaRiesgoBioAutenticada = false;
  const modal = document.getElementById("modalZonaRiesgoReset");
  if (modal) modal.style.display = "none";
}

function validarInputZonaRiesgo(valor) {
  const btnConfirm = document.getElementById("btnConfirmarBorradoTotal");
  const coincide = String(valor ?? "") === "BORRAR";
  if (btnConfirm) {
    btnConfirm.disabled = !coincide;
  }
  return coincide;
}

async function autenticarBiometriaZonaRiesgo() {
  if (typeof window.autenticarConBiometriaPromesa !== "function") return false;
  const ok = await window.autenticarConBiometriaPromesa();
  if (ok) {
    _zonaRiesgoBioAutenticada = true;
    const msgErr = document.getElementById("msgErrorZonaRiesgo");
    if (msgErr) msgErr.style.display = "none";
    if (typeof toast === "function") toast("Identidad biométrica verificada", "success");
  }
  return ok;
}

async function confirmarYEjecutarBorradoTotal() {
  const inpBorrar = document.getElementById("inputConfirmarBorrarFabrica");
  const msgErr = document.getElementById("msgErrorZonaRiesgo");
  const mostrarError = (txt) => {
    if (msgErr) {
      msgErr.innerText = txt;
      msgErr.style.display = "block";
    }
    if (typeof toast === "function") toast(txt, "error");
  };

  if (!inpBorrar || inpBorrar.value !== "BORRAR") {
    mostrarError("Debes escribir exactamente la palabra BORRAR en mayúsculas.");
    return false;
  }

  const requiereAuth = typeof window.pinActivo === "function" && window.pinActivo();
  if (requiereAuth && !_zonaRiesgoBioAutenticada) {
    const inpPin = document.getElementById("inputPinZonaRiesgo");
    const pinIngresado = inpPin ? String(inpPin.value || "").trim() : "";

    if (pinIngresado.length === 4 && typeof window.verificarPinActual === "function") {
      const pinValido = await window.verificarPinActual(pinIngresado);
      if (!pinValido) {
        if (inpPin) inpPin.value = "";
        mostrarError("PIN incorrecto. Verifica tu PIN de 4 dígitos para autorizar el borrado.");
        return false;
      }
    } else if (
      typeof window.bioActiva === "function" &&
      window.bioActiva() &&
      typeof window.tieneBiometriaDisponible === "function" &&
      window.tieneBiometriaDisponible() &&
      typeof window.autenticarConBiometriaPromesa === "function"
    ) {
      const bioOk = await window.autenticarConBiometriaPromesa();
      if (!bioOk) {
        mostrarError("Autenticación requerida: ingresa tu PIN de 4 dígitos o confirma con biometría.");
        return false;
      }
      _zonaRiesgoBioAutenticada = true;
    } else {
      mostrarError("Ingresa tu PIN actual de 4 dígitos para autorizar el restablecimiento.");
      if (inpPin && typeof inpPin.focus === "function") inpPin.focus();
      return false;
    }
  }

  await restablecerAppDeFabrica();
  return true;
}

async function restablecerAppDeFabrica() {
  // 1. Limpiar variables en memoria para evitar re-escrituras residuales en beforeunload
  try {
    if (typeof window.gastos !== "undefined") window.gastos = [];
    if (typeof gastos !== "undefined") gastos = [];
    if (typeof categorias !== "undefined") categorias = [];
    if (typeof presupuesto !== "undefined") presupuesto = {};
    if (typeof recurrentes !== "undefined") recurrentes = [];
    if (typeof meta !== "undefined") meta = { ahorro: 0, ingreso: 0 };
  } catch (eMem) {}

  // 2. Reiniciar claves del Widget en CapacitorStorage / Preferences a $ 0
  try {
    const Preferences = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Preferences;
    if (Preferences) {
      const clavesWidgetCero = [
        ["widget_moneda", "COP"],
        ["widget_disponibleReal", "0"],
        ["widget_totalMes", "0"],
        ["widget_totalHoy", "0"],
        ["widget_racha", "0"],
        ["widget_limite", "0"]
      ];
      for (const [k, v] of clavesWidgetCero) {
        if (typeof Preferences.set === "function") {
          await Preferences.set({ key: k, value: v });
        }
      }
      if (typeof Preferences.clear === "function") {
        await Preferences.clear();
      }
    }
  } catch (ePref) {
    console.warn("Error limpiando Capacitor Preferences:", ePref);
  }

  // 3. Limpiar SharedPreferences nativas + actualizar widget Android a $ 0
  try {
    if (window.Android) {
      if (typeof window.Android.limpiarDatosNativos === "function") {
        window.Android.limpiarDatosNativos();
      } else if (typeof window.Android.actualizarWidgetNativo === "function") {
        window.Android.actualizarWidgetNativo();
      }
    }
  } catch (eAnd) {
    console.warn("Error limpiando estado nativo Android:", eAnd);
  }

  // 4. Purgar almacenamiento Web (localStorage, sessionStorage, IndexedDB, CacheStorage)
  try { localStorage.clear(); } catch (eLs) {}
  try { sessionStorage.clear(); } catch (eSs) {}

  if (typeof window !== "undefined" && window.indexedDB) {
    try {
      if (typeof window.indexedDB.databases === "function") {
        const dbs = await window.indexedDB.databases();
        for (const db of (dbs || [])) {
          if (db && db.name) window.indexedDB.deleteDatabase(db.name);
        }
      } else {
        ["novyra_db", "GastosAppDB", "Dexie_novyra", "offline_sync", "keyval-store", "localforage"].forEach(n => {
          try { window.indexedDB.deleteDatabase(n); } catch (e) {}
        });
      }
    } catch (eIdb) {}
  }

  if (typeof window !== "undefined" && window.caches && typeof window.caches.keys === "function") {
    try {
      const cacheKeys = await window.caches.keys();
      await Promise.all(cacheKeys.map(k => window.caches.delete(k)));
    } catch (eCache) {}
  }

  cerrarModalZonaRiesgo();

  // 5. Recargar aplicación completamente en cero
  if (typeof window !== "undefined" && window.location && typeof window.location.reload === "function") {
    window.location.reload();
  }
  return true;
}

window.abrirModalZonaRiesgo = abrirModalZonaRiesgo;
window.cerrarModalZonaRiesgo = cerrarModalZonaRiesgo;
window.validarInputZonaRiesgo = validarInputZonaRiesgo;
window.autenticarBiometriaZonaRiesgo = autenticarBiometriaZonaRiesgo;
window.confirmarYEjecutarBorradoTotal = confirmarYEjecutarBorradoTotal;
window.restablecerAppDeFabrica = restablecerAppDeFabrica;


