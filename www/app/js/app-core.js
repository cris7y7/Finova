// ══════════════════════════════════════════
// NOVYRA CORE APP, ROUTER, EXPENSES CRUD & INIT
// ══════════════════════════════════════════

async function irA(sec) {
  cerrarDrawer();
  document.querySelectorAll(".seccion").forEach(s => s.classList.remove("activa"));
  document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("activo"));
  document.querySelectorAll(".drawer-item").forEach(b => b.classList.remove("activo"));
  document.getElementById("sec-" + sec)?.classList.add("activa");
  document.getElementById("nav-" + sec)?.classList.add("activo");
  document.getElementById("drawer-item-" + sec)?.classList.add("activo");
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (typeof lucide !== "undefined") lucide.createIcons();
  if (sec === "trends") { renderTendencias(); rellenarGrafMes(); actualizarGrafica(); actualizarGrafica6(); }
  if (sec === "cal") { generarCalendario(); renderRecMes(); }
  if (sec === "historial") { rellenarFiltros(); mostrar(); }
  if (sec === "config") { renderTasas(false); actualizarEstadoNotif(); actualizarEstadoRecuerdos(); actualizarEstadoToggleAutoNotif(); renderConfigPin(); renderDriveEstado(); await inicializarDrive(); renderConfigBio(); }
  if (sec === "perfiles") renderPerfiles();
  if (sec === "deudas") { renderDeudas(); verificarDeudas(); }
  if (sec === "inicio") { renderRacha(); renderSemana(); renderLimiteDiario(); renderNoviAiNudge(); }
  if (sec === "metas") renderMetasAhorro();
  if (sec === "cuentas" && typeof renderCuentas === "function") renderCuentas();
  if (sec === "ia") {
    let keySection = document.getElementById("iaKeySection");
    if (keySection) keySection.style.display = "none";
  }
  if (sec === "finanzas") renderFinanzas();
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

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") cerrarDrawer();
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
  document.getElementById("nuevaCat").value = "";
  cargarCategorias(); rellenarFiltros(); toast(T("tCatOk"));
}

function renderNoviAiNudge() {
  const card = document.getElementById("noviAiNudgeCard");
  if (!card) return;

  const mHoy = totalHoyGastos();
  const lim = parseFloat(localStorage.getItem("limiteDiario") || "0");
  const ingr = parseFloat(localStorage.getItem("ingresoMensual") || "0");
  const tMes = gastos.reduce((s, g) => {
    const f = parseFechaLocal(g.fecha);
    return (f.getMonth() === mesHoy() && f.getFullYear() === anioHoy()) ? s + g.monto : s;
  }, 0);

  let badge = "🤖 Consejos de NOVI AI";
  let mensaje = "";

  if (lim > 0 && mHoy > lim) {
    badge = "🚨 Alerta de Gasto Diario";
    mensaje = `Superaste tu límite diario por <strong>${fmtMoneda(mHoy - lim)}</strong>. Te sugerimos frenar consumos discrecionales por las próximas 24h.`;
  } else if (lim > 0 && mHoy > lim * 0.8) {
    badge = "⚠️ Precaución de Tope";
    mensaje = `Estás al <strong>${Math.round((mHoy/lim)*100)}%</strong> de tu límite diario (${fmtMoneda(mHoy)} de ${fmtMoneda(lim)}). ¡Mantén el control en la noche!`;
  } else if (ingr > 0 && tMes > ingr) {
    badge = "🚨 Alerta de Presupuesto Mensual";
    mensaje = `Tus gastos del mes (${fmtMoneda(tMes)}) superan tus ingresos (${fmtMoneda(ingr)}). Evita compras innecesarias.`;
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
      mensaje = `Tu mayor consumo este mes es en <strong>${traducirCat(topCat)}</strong> (${fmtMoneda(catMap[topCat])}). ¿Quieres simular si te conviene una nueva compra?`;
    } else {
      mensaje = `¡Excelente ritmo financiero! Llevas <strong>${calcularRacha()} días</strong> consecutivos registrando tus gastos.`;
    }
  } else {
    mensaje = `Bienvenido a NOVYRA. Registra tus gastos diarios y configura tu meta para recibir diagnósticos en tiempo real.`;
  }

  card.innerHTML = `
    <div class="novi-nudge-header">
      <div class="novi-nudge-badge">✨ ${badge}</div>
      <button class="tut-close" onclick="cerrarNudgeCard()" style="font-size:11px;opacity:0.6;">✕</button>
    </div>
    <div class="novi-nudge-body">${mensaje}</div>
    <div class="novi-nudge-actions">
      <button class="novi-btn-action" onclick="abrirSimuladorCompra()">🛍️ Simulador de Compra</button>
      <button class="novi-btn-action" onclick="irA('ia')" style="background:rgba(255,255,255,0.05);color:var(--text2);">💬 Asesor NOVI AI</button>
    </div>
  `;
}

function cerrarNudgeCard() {
  const el = document.getElementById("noviAiNudgeCard");
  if (el) el.style.display = "none";
}

function abrirSimuladorCompra() {
  const modal = document.getElementById("modalSimuladorCompra");
  if (!modal) return;
  modal.style.display = "flex";
  let resWrap = document.getElementById("simResultadoWrap");
  if (resWrap) resWrap.style.display = "none";
  let sM = document.getElementById("simMonto"), sC = document.getElementById("simConcepto");
  if (sM) sM.value = "";
  if (sC) sC.value = "";
  if (typeof lucide !== "undefined") lucide.createIcons();
}

function cerrarSimuladorCompra() {
  const modal = document.getElementById("modalSimuladorCompra");
  if (modal) modal.style.display = "none";
}

function evaluarSimulacionCompra() {
  const val = parseFloat(document.getElementById("simMonto")?.value);
  const conc = document.getElementById("simConcepto")?.value.trim() || "Compra proyectada";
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

  let estadoClass = "segura";
  let titulo = "🟢 COMPRA COMPATIBLE";
  let recomendacion = "";

  const dispMensual = ingr > 0 ? (ingr - tMes) : null;

  if (dispMensual !== null && val > dispMensual) {
    estadoClass = "riesgo";
    titulo = "🔴 RIESGO FINANCIERO ALTO";
    recomendacion = `Esta compra de <strong>${fmtMoneda(val)}</strong> supera tu dinero disponible mensual restante (${fmtMoneda(dispMensual)}). Te recomendamos postergarla.`;
  } else if (lim > 0 && (mHoy + val) > lim) {
    estadoClass = "precaucion";
    titulo = "🟡 PRECAUCIÓN DE TOPE DIARIO";
    recomendacion = `La compra se ajusta a tu ingreso mensual, pero hará que superes tu límite diario por <strong>${fmtMoneda((mHoy + val) - lim)}</strong>.`;
  } else {
    estadoClass = "segura";
    titulo = "🟢 COMPRA COMPATIBLE";
    recomendacion = `¡Adelante! La compra de <strong>${fmtMoneda(val)}</strong> en "${conc}" mantiene tu presupuesto en verde. Conservarás <strong>${fmtMoneda(dispMensual !== null ? dispMensual - val : 0)}</strong> disponibles este mes.`;
  }

  resWrap.style.display = "block";
  resWrap.innerHTML = `
    <div class="sim-veredicto-box ${estadoClass}">
      <div style="font-weight:800;font-size:14px;margin-bottom:6px;">${titulo}</div>
      <div>${recomendacion}</div>
    </div>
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
    const { Preferences } = window.Capacitor.Plugins;
    if (!Preferences) return;

    const totalMes = gastos.reduce((s, g) => {
      const f = new Date(g.fecha);
      return f.getMonth() === mesHoy() && f.getFullYear() === anioHoy()
        ? s + g.monto : s;
    }, 0);

    const limite = localStorage.getItem("limiteDiario") || "0";

    await Preferences.set({ key: "widget_moneda", value: moneda });
    await Preferences.set({ key: "widget_totalMes", value: String(totalMes) });
    await Preferences.set({ key: "widget_totalHoy", value: String(totalHoyGastos()) });
    await Preferences.set({ key: "widget_racha", value: String(calcularRacha()) });
    await Preferences.set({ key: "widget_limite", value: limite });

    if (window.Capacitor.Plugins.CapacitorWidget) {
      await window.Capacitor.Plugins.CapacitorWidget.update();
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
  const L = { necesario: "✅ Nec.", lujo: "💜 Lujo", urgente: "🔴 Urg.", ahorro: "💙 Ahorro" };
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

  // Descontar saldo de la cuenta si es de débito/efectivo
  if (typeof cargarCuentas === "function") {
    const cuentas = cargarCuentas();
    const cMatch = cuentas.find(c => c.id === cuentaId);
    if (cMatch && cMatch.tipo !== "credito") {
      cMatch.saldo = Math.max(0, (cMatch.saldo || 0) - cop);
      guardarCuentas(cuentas);
    }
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

  if (localStorage.getItem("driveConectado") === "true" && driveAccessToken && !driveSubiendoAhora) {
    subirBackupDrive().catch(e => console.warn("Drive backup:", e));
  }
}

// ── BANNER NOTIFICACIÓN BANCARIA (PRODUCTION GRADE) ─────────────
let gastoNotifTemp = null;
let notifBannerTimer = null;

function onNotificacionBancariaDetectada(data, esPrueba = false) {
  if (!esPrueba && localStorage.getItem("autoNotifBancariasActivo") !== "true") return;
  if (typeof parsearNotificacionBancaria !== "function") return;
  const res = parsearNotificacionBancaria(data);
  if (!res) return;

  gastoNotifTemp = res;

  const banner = document.getElementById("bannerNotifBancaria");
  const bancoEl = document.getElementById("notifBannerBanco");
  const montoEl = document.getElementById("notifBannerMonto");
  const comercioEl = document.getElementById("notifBannerComercio");

  if (bancoEl) bancoEl.innerText = `${res.iconoBanco || '⚡'} ${res.entidad}`;
  if (montoEl) montoEl.innerText = fmtMoneda(res.monto, true);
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
    nota: `${gastoNotifTemp.comercio} (${gastoNotifTemp.entidad})`,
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
  cerrarBannerNotifBancaria();
  toast(idioma === "es" ? "Gasto registrado automáticamente ⚡" : "Expense auto-registered ⚡");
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
  if (window.Android && typeof window.Android.abrirAjustesLectorNotificaciones === "function") {
    window.Android.abrirAjustesLectorNotificaciones();
    toast(idioma === "es" ? "Otorga permiso a NOVYRA en la lista 📲" : "Grant NOVYRA permission in the list 📲");
  } else {
    toast(idioma === "es" ? "Disponible en la app nativa Android 📱" : "Available in native Android app 📱", "warn");
  }
}

function simularNotificacionBancaria() {
  const simBanco = prompt(idioma === "es" ? "Elige el banco a simular:\n(1) Nequi\n(2) Bancolombia\n(3) Nu Bank\n(4) DaviPlata" : "Choose bank:\n(1) Nequi\n(2) Bancolombia\n(3) Nu Bank\n(4) DaviPlata", "1");
  if (!simBanco) return;

  let payload = {};
  if (simBanco === "1" || simBanco.toLowerCase().includes("nequi")) {
    payload = {
      title: "Nequi",
      text: "Transaccion exitosa por $35.000 en CAFE JUAN VALDEZ",
      packageName: "com.nequi.MobileApp"
    };
  } else if (simBanco === "2" || simBanco.toLowerCase().includes("bancolombia")) {
    payload = {
      title: "Bancolombia",
      text: "Bancolombia le informa compra por $85.500 en SUPERMERCADO EXITO con tarjeta *4321",
      packageName: "com.bancolombia.persona"
    };
  } else if (simBanco === "3" || simBanco.toLowerCase().includes("nu")) {
    payload = {
      title: "Nu",
      text: "Compra aprobada por $120.000 en RESTAURANTE EL CORRAL",
      packageName: "com.nu.production"
    };
  } else {
    payload = {
      title: "DaviPlata",
      text: "DaviPlata: Pagaste $22.000 en RAPPI",
      packageName: "com.daviplata"
    };
  }

  onNotificacionBancariaDetectada(payload, true);
  toast(idioma === "es" ? "Notificación bancaria simulada ⚡ ¡Mira el banner arriba!" : "Simulated bank notification ⚡", "success");
}

function toggleAutoNotifBancarias(activo) {
  localStorage.setItem("autoNotifBancariasActivo", String(activo));
  if (activo) {
    solicitarPermisoLectorNotificaciones();
    toast(idioma === "es" ? "⚡ Auto-registro Bancario activado" : "⚡ Auto-registry enabled");
  } else {
    toast(idioma === "es" ? "Auto-registro Bancario desactivado 🔒" : "Auto-registry disabled 🔒");
  }
  actualizarEstadoToggleAutoNotif();
}

function actualizarEstadoToggleAutoNotif() {
  const chk = document.getElementById("toggleAutoNotifBancaria");
  if (chk) {
    chk.checked = (localStorage.getItem("autoNotifBancariasActivo") === "true");
  }
}

function verHistorialNotificacionesCapturadas() {
  if (typeof obtenerHistorialNotificaciones !== "function") return;
  const list = obtenerHistorialNotificaciones();
  const modal = document.getElementById("modalNotifHistorial");
  const cont = document.getElementById("listaNotifHistorial");
  if (!modal || !cont) return;

  if (!list.length) {
    cont.innerHTML = `<div class="empty">${idioma === "es" ? "No hay notificaciones bancarias capturadas aún 📲" : "No captured bank notifications yet 📲"}</div>`;
  } else {
    cont.innerHTML = list.map(item => `
      <div class="cuota-item" style="margin-bottom:8px;">
        <div style="flex:1;">
          <div style="font-weight:800;font-size:13px;">${item.iconoBanco || '⚡'} ${item.entidad} — ${item.comercio}</div>
          <div style="font-size:11px;color:var(--hint);">${new Date(item.fecha).toLocaleString()}</div>
        </div>
        <div style="font-weight:900;color:var(--verde);font-size:14px;">
          ${fmtMoneda(item.monto)}
        </div>
      </div>
    `).join("");
  }
  modal.style.display = "flex";
}

function cerrarModalNotifHistorial() {
  const modal = document.getElementById("modalNotifHistorial");
  if (modal) modal.style.display = "none";
}



let gastoEliminadoTemp = null;
let undoTimer = null;

function eliminarGasto(id) {
  gastoEliminadoTemp = gastos.find(g => g.id === id);
  gastos = gastos.filter(g => g.id !== id);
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
  gastos.push(gastoEliminadoTemp);
  gastos.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
  gastoEliminadoTemp = null;
  if (undoTimer) clearTimeout(undoTimer);
  guardar();
  mostrar();
  ocultarToastUndo();
  toast(idioma === "es" ? "Gasto restaurado ✅" : "Expense restored ✅");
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
  let g = gastos.find(x => x.id === id); if (!g) return;
  let dv = moneda === "COP" ? g.monto : +(g.monto * (tasas[moneda] || 1)).toFixed(moneda === "USD" ? 4 : 0);
  document.getElementById("monto").value = dv;
  document.getElementById("categoria").value = g.categoria;
  let fs = new Date(g.fecha).toISOString().split("T")[0];
  document.getElementById("fechaGasto").value = fs; actualizarChip();
  document.getElementById("nota").value = g.nota || "";
  etiquetaSel = g.etiqueta || ""; selEtiqueta(etiquetaSel);
  editandoId = id;
  let btnG = document.getElementById("L-btnGasto");
  if (btnG) btnG.innerText = T("guardarCambios");
  toast(T("tEditando"));
  abrirBottomSheetGasto();
  if (g.foto) {
    fotoTempBase64 = g.foto;
    mostrarPreviewFoto(g.foto);
  } else {
    limpiarFormularioFoto();
  }
}

function totalHoyGastos() {
  let s = new Date().toDateString();
  return gastos.reduce((t, g) => parseFechaLocal(g.fecha).toDateString() === s ? t + g.monto : t, 0);
}

function guardarLimiteDiario() {
  let val = parseFloat(document.getElementById("inputLimiteDiario").value);
  if (!val || val <= 0) return toast(T("tLimMal"), "warn");
  localStorage.setItem("limiteDiario", String(toCOP(val)));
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
  if (fStr instanceof Date) return fStr;
  if (typeof fStr === "number") return new Date(fStr);
  if (typeof fStr === "string") {
    let s = fStr.trim();
    if (s.length === 10 && /^\d{4}-\d{2}-\d{2}$/.test(s)) {
      let [y, m, d] = s.split("-").map(Number);
      return new Date(y, m - 1, d, 12, 0, 0);
    }
  }
  return new Date(fStr);
}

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

  let filtrados = gastos.filter(g => {
    let f = parseFechaLocal(g.fecha);
    let mk = `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, "0")}`;
    if (fm && mk !== fm) return false;
    if (fc && g.categoria !== fc) return false;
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

  let html = "";
  if (!filtrados.length) { html = `<div class="empty">${T("sinGastos")}</div>`; }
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
  const ee = etiquetaHTML(g.etiqueta || "");
  const ff = g.foto ? `<img class="gasto-foto" src="${g.foto}" onclick="verFotoCompleta('${g.foto}')" title="Ver recibo">` : "";
  const nn = g.nota ? `<div class="gasto-nota"><i data-lucide="message-square" style="width:11px;height:11px;vertical-align:-1px;margin-right:3px;"></i>${g.nota}</div>` : "";
  const rec = g.esRecurrente ? `<span class="gasto-badge-rec"><i data-lucide="repeat" style="width:9px;height:9px;"></i></span>` : "";

  return `
<div class="gasto-item" id="gasto-${g.id}"
  data-id="${g.id}"
  ontouchstart="swipeStart(event,${g.id})"
  ontouchmove="swipeMove(event,${g.id})"
  ontouchend="swipeEnd(event,${g.id})">

  <div class="swipe-bg swipe-delete">
    <i data-lucide="trash-2" style="width:18px;height:18px;color:#fff;"></i>
  </div>
  <div class="swipe-bg swipe-edit">
    <i data-lucide="pencil" style="width:18px;height:18px;color:#fff;"></i>
  </div>

  <div class="gasto-content">
    <div class="gasto-left">
      <div class="gasto-cat-icon">${g.categoria.charAt(0).toUpperCase()}</div>
      <div class="gasto-info">
        <div class="gasto-cat-row">
          <span class="gasto-cat-name">${g.categoria}</span>
          ${rec}${ee}
        </div>
        ${nn}
      </div>
    </div>
    <div class="gasto-right">
      <div class="gasto-monto">${fmtMoneda(g.monto)}</div>
      ${ff}
    </div>
  </div>
</div>`;
}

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
  document.getElementById("presVal").value = ""; toast(T("tLimOk", cat)); mostrar();
}
function renderPresupuesto() {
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
  else if (pct >= 90) { toast(T("tCerca", cat, Math.round(pct)), "warn"); await enviarNotif(`⚡ ${cat}`, T("tCerca", cat, Math.round(pct)), 1002); }
}

function guardarMeta() {
  let ing = parseFloat(document.getElementById("inputIngreso").value);
  let aho = parseFloat(document.getElementById("inputMeta").value);
  if (!ing || !aho) return toast(T("tMetaMal"), "warn");
  meta = { ahorro: toCOP(aho), ingreso: toCOP(ing) };
  localStorage.setItem(claveP("meta"), JSON.stringify(meta));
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
  document.getElementById("recNombre").value = ""; document.getElementById("recMonto").value = "";
  renderRec(); toast(T("tRecOk"));
}
function eliminarRec(id) {
  recurrentes = recurrentes.filter(r => r.id !== id);
  localStorage.setItem(claveP("recurrentes"), JSON.stringify(recurrentes));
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
  let file = document.getElementById("archivoCsv").files[0];
  if (!file) { document.getElementById("csvPreview").innerHTML = ""; return; }
  let rd = new FileReader();
  rd.onload = e => {
    try {
      let texto = e.target.result;
      let lineas = texto.split(/\r?\n/).filter(l => l.trim());
      if (lineas.length < 2) { document.getElementById("csvPreview").innerHTML = `<div class="empty">${T("csvVacio")}</div>`; return; }
      let sep = ";";
      if (lineas[0].split(",").length > lineas[0].split(";").length) sep = ",";
      if (lineas[0].split("\t").length > lineas[0].split(sep).length) sep = "\t";
      let headers = lineas[0].split(sep).map(h => h.replace(/"/g, "").trim().toLowerCase());
      let iDate = -1, iMonto = -1, iDesc = -1;
      const hF = ["fecha", "date", "fec", "fecha_transaccion"], hM = ["monto", "valor", "amount", "debito", "debito_cop", "cargo", "débito", "value"], hD = ["descripcion", "description", "concepto", "comercio", "desc", "detalle", "nombre"];
      headers.forEach((h, i) => {
        if (iDate < 0 && hF.some(f => h.includes(f))) iDate = i;
        if (iMonto < 0 && hM.some(f => h.includes(f))) iMonto = i;
        if (iDesc < 0 && hD.some(f => h.includes(f))) iDesc = i;
      });
      if (iDate < 0) iDate = 0; if (iMonto < 0) iMonto = headers.length > 2 ? 2 : 1; if (iDesc < 0) iDesc = headers.length > 1 ? 1 : 0;
      csvDatosDetectados = [];
      let preview = `<div style="font-size:12px;font-weight:700;color:var(--muted);margin-bottom:8px;">${T("csvPreviewTit")}</div>`;
      lineas.slice(1).forEach(linea => {
        let cols = linea.split(sep).map(c => c.replace(/"/g, "").trim());
        if (cols.length < 2) return;
        let fechaStr = cols[iDate] || "";
        let montoStr = (cols[iMonto] || "").replace(/\./g, "").replace(",", ".");
        let monto = parseFloat(montoStr.replace(/[^0-9.\-]/g, ""));
        let desc = cols[iDesc] || "Sin descripción";
        if (isNaN(monto) || monto === 0) return;
        monto = Math.abs(monto);
        let fecha = new Date();
        let fp = fechaStr.match(/(\d{1,4})[\/\-\.](\d{1,2})[\/\-\.](\d{2,4})/);
        if (fp) { let a = parseInt(fp[1]), b = parseInt(fp[2]), c = parseInt(fp[3]); if (a > 31) fecha = new Date(a, b - 1, c); else fecha = new Date(c > 99 ? c : c + 2000, b - 1, a); }
        csvDatosDetectados.push({ fecha: fecha.toISOString(), monto, desc });
        if (csvDatosDetectados.length <= 5) {
          preview += `<div class="csv-row-preview">
      <span class="csv-badge">${fecha.toLocaleDateString(T("locale"), { day: "2-digit", month: "2-digit" })}</span>
      <span class="csv-badge" style="color:var(--verde);">${fmtMoneda(monto)}</span>
      <span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${desc}</span>
    </div>`;
        }
      });
      if (!csvDatosDetectados.length) { document.getElementById("csvPreview").innerHTML = `<div class="empty">${T("csvVacio")}</div>`; document.getElementById("btnImportarCSV").style.display = "none"; return; }
      if (csvDatosDetectados.length > 5) preview += `<div style="font-size:11px;color:var(--hint);padding:6px 0;">+${csvDatosDetectados.length - 5} más</div>`;
      document.getElementById("csvPreview").innerHTML = `<div class="csv-preview">${preview}</div>`;
      document.getElementById("btnImportarCSV").style.display = "block";
    } catch (ex) { document.getElementById("csvPreview").innerHTML = `<div class="empty" style="color:#ef4444;">${T("csvError")}</div>`; }
  };
  rd.readAsText(file, "UTF-8");
}
function importarCSV() {
  if (!csvDatosDetectados.length) return;
  csvDatosDetectados.forEach(d => { gastos.push({ id: Date.now() + Math.random(), monto: d.monto, categoria: "Otros", fecha: d.fecha, nota: d.desc, esRecurrente: false }); });
  guardar(); mostrar(); rellenarFiltros(); toast(T("csvOk", csvDatosDetectados.length));
  csvDatosDetectados = []; document.getElementById("archivoCsv").value = "";
  document.getElementById("csvPreview").innerHTML = ""; document.getElementById("btnImportarCSV").style.display = "none";
}

function exportarBackup() {
  const d = { gastos, categorias, presupuesto, recurrentes, meta, recordatoriosCal };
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
      }).then(() => toast(T("tExportOk")))
        .catch(err => {
          if (err.name !== "AbortError") descargarArchivo(blob, nombreArchivo);
        });
      return;
    }
  }

  descargarArchivo(blob, nombreArchivo);
  toast(T("tExportOk"));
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

  if (f.size > 10 * 1024 * 1024) {
    return toast("Archivo demasiado grande (máx 10MB) ❌", "error");
  }

  if (!f.name.toLowerCase().endsWith(".json")) {
    return toast("Solo se aceptan archivos .json ❌", "error");
  }

  const rd = new FileReader();
  rd.onload = e => {
    try {
      let d;
      try {
        d = JSON.parse(e.target.result);
      } catch (e) {
        return toast(T("tImportMal"), "error");
      }

      const { ok, errores } = validarBackup(d);
      if (!ok) {
        mostrarErroresImport(errores);
        return toast(T("tImportMal"), "error");
      }

      d = sanitizarDatos(d);

      gastos = d.gastos;
      categorias = d.categorias;
      presupuesto = d.presupuesto || {};
      recurrentes = d.recurrentes || [];
      meta = d.meta || { ahorro: 0, ingreso: 0 };
      recordatoriosCal = d.recordatoriosCal || {};

      guardarDatosPerfil();
      cargarCategorias();
      renderRec();
      rellenarFiltros();
      mostrar();
      toast(T("tImportOk"));

    } catch (e) {
      toast(T("tImportErr"), "error");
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
          : "No registraste nada hoy. NOVYRA te ayuda a entender tu dinero 💚";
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
}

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
  if (localStorage.getItem("notifPermiso") !== "granted") return toast(T("tNotifPrimero"), "warn");
  await enviarNotif(T("notifPruebaTitulo"), T("notifPruebaCuerpo"));
  toast(T("tNotifPruebaOk"));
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

function renderTutorialPaso() {
  let pasos = T("tut"), total = pasos.length, paso = pasos[tutorialPaso];
  let badgeEl = document.getElementById("tutStepBadge");
  if (badgeEl) badgeEl.innerText = `${idioma === "es" ? "Paso" : "Step"} ${tutorialPaso + 1} ${idioma === "es" ? "de" : "of"} ${total}`;
  let progEl = document.getElementById("tutProgreso");
  if (progEl) progEl.style.width = `${((tutorialPaso + 1) / total) * 100}%`;
  let dots = document.getElementById("tutDots");
  if (dots) {
    dots.innerHTML = "";
    for (let i = 0; i < total; i++) dots.innerHTML += `<div class="tut-dot ${i === tutorialPaso ? "activo" : ""}"></div>`;
  }
  let contEl = document.getElementById("tutContenido");
  if (contEl) contEl.innerHTML = `<div class="tut-icon">${reemplazarEmojisA3D(paso.icon, 36)}</div><div class="tut-titulo">${reemplazarEmojisA3D(paso.titulo)}</div><div class="tut-desc">${reemplazarEmojisA3D(paso.desc)}</div>`;
  if (typeof lucide !== "undefined") lucide.createIcons();
  let ant = document.getElementById("tutBtnAnt"); if (ant) ant.style.display = tutorialPaso > 0 ? "block" : "none";
  let sig = document.getElementById("tutBtnSig");
  if (sig) sig.innerText = tutorialPaso === total - 1 ? (idioma === "es" ? "✅ ¡Completar tutorial!" : "✅ Complete tutorial!") : (idioma === "es" ? "Siguiente →" : "Next →");
}

function tutNav(dir) {
  let total = T("tut").length;
  tutorialPaso += dir;
  if (tutorialPaso >= total) {
    localStorage.setItem("tutorialCompletado", "true");
    cerrarTutorial();
    actualizarVisibilidadTutorial();
    toast(idioma === "es" ? "¡Tutorial completado! 🎉" : "Tutorial completed! 🎉");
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
  let diasConGasto = new Set(gastos.map(g => { let f = new Date(g.fecha); f.setHours(0, 0, 0, 0); return f.getTime(); }));
  let racha = 0;
  for (let i = 0; i < 365; i++) {
    let d = new Date(); d.setDate(d.getDate() - i); d.setHours(0, 0, 0, 0);
    if (diasConGasto.has(d.getTime())) racha++;
    else if (i > 0) break;
  }
  return racha;
}

function renderRacha() {
  let cont = document.getElementById("rachaContenido"); if (!cont) return;
  let r = calcularRacha();
  let emoji = r === 0 ? "💤" : r < 3 ? "🌱" : r < 7 ? "🔥" : r < 14 ? "⚡" : r < 30 ? "🚀" : "👑";
  let msgs_es = ["Empieza hoy 💪", "¡Buen comienzo!", "¡Vas bien!", "¡Excelente racha!", "¡Imparable! 🏆"];
  let msgs_en = ["Start today 💪", "Good start!", "Keep it up!", "Excellent streak!", "Unstoppable! 🏆"];
  let msgs = idioma === "es" ? msgs_es : msgs_en;
  let msg = r === 0 ? msgs[0] : r < 3 ? msgs[1] : r < 7 ? msgs[2] : r < 14 ? msgs[3] : msgs[4];
  let label = idioma === "es" ? `día${r !== 1 ? "s" : ""} consecutivo${r !== 1 ? "s" : ""}` : `consecutive day${r !== 1 ? "s" : ""}`;
  cont.innerHTML = `<div class="racha-box">
<div class="racha-fuego">${render3DEmoji(emoji, 34)}</div>
<div class="racha-info"><div class="racha-num">${r}</div><div class="racha-label">${label}</div><div class="racha-msg">${reemplazarEmojisA3D(msg)}</div></div>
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
  rows += `<div class="quick-row"><span class="quick-key">🔥 ${idioma === "es" ? "Racha" : "Streak"}</span><span class="quick-val">${racha} ${idioma === "es" ? "días" : "days"}</span></div>`;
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
function guardarDeudas(d) { localStorage.setItem(claveP("deudas"), JSON.stringify(d)); }
function agregarDeuda() {
  let nombre = document.getElementById("deudaNombre").value.trim();
  let monto = parseFloat(document.getElementById("deudaMonto").value);
  let tipo = document.getElementById("deudaTipo").value;
  let desc = document.getElementById("deudaDesc").value.trim();
  let vence = document.getElementById("deudaVence").value;
  if (!nombre || !monto || monto <= 0) return toast(T("tDeudaVenceMal"), "warn");
  let deudas = cargarDeudas();
  deudas.push({ id: Date.now(), nombre, monto: toCOP(monto), tipo, desc, vence, pagada: false });
  guardarDeudas(deudas);
  ["deudaNombre", "deudaMonto", "deudaDesc", "deudaVence"].forEach(id => { let el = document.getElementById(id); if (el) el.value = ""; });
  renderDeudas(); toast(T("tDeudaOk"));
}
function eliminarDeuda(id) { let d = cargarDeudas().filter(x => x.id !== id); guardarDeudas(d); renderDeudas(); toast(T("tDeudaElim")); }
function marcarPagada(id) { let d = cargarDeudas(); let item = d.find(x => x.id === id); if (item) { item.pagada = !item.pagada; guardarDeudas(d); renderDeudas(); } }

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

function renderDeudas() {
  let cont = document.getElementById("listaDeudas"), res = document.getElementById("resumenDeudas"); if (!cont) return;
  let deudas = cargarDeudas();
  let totalDebo = deudas.filter(d => d.tipo === "debo" && !d.pagada).reduce((s, d) => s + d.monto, 0);
  let totalMeDeban = deudas.filter(d => d.tipo === "medeban" && !d.pagada).reduce((s, d) => s + d.monto, 0);
  if (!deudas.length) { if (res) res.innerHTML = ""; cont.innerHTML = `<div class="empty">${T("sinDeudas")}</div>`; return; }
  if (res) {
    res.innerHTML = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:4px;">
<div class="stat-box"><div class="stat-label">${T("opDebo")}</div><div class="stat-value" style="color:#ef4444;">${fmtMoneda(totalDebo)}</div></div>
<div class="stat-box"><div class="stat-label">${T("opMeDeben")}</div><div class="stat-value">${fmtMoneda(totalMeDeban)}</div></div>
</div>`;
  }
  let html = "";
  let hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  let manana = new Date(hoy); manana.setDate(manana.getDate() + 1);
  [...deudas].sort((a, b) => a.pagada - b.pagada).forEach(d => {
    let esDebo = d.tipo === "debo";
    let venceStr = "";
    if (d.vence && !d.pagada) {
      let vf = new Date(d.vence + "T12:00:00"); vf.setHours(0, 0, 0, 0);
      if (vf.getTime() === hoy.getTime())
        venceStr = `<span style="color:#ef4444;font-size:11px;font-weight:700;"> ${T("deudaVenceHoy")}</span>`;
      else if (vf.getTime() === manana.getTime())
        venceStr = `<span style="color:#f59e0b;font-size:11px;font-weight:700;"> ${T("deudaVenceMañana")}</span>`;
      else
        venceStr = `<span style="color:var(--hint);font-size:11px;"> ${T("deudaVence")} ${vf.toLocaleDateString(T("locale"), { day: "numeric", month: "short" })}</span>`;
    }
    let pagadaBadge = d.pagada ? `<span style="font-size:10px;background:rgba(34,197,94,.15);color:#4ade80;border:1px solid rgba(34,197,94,.3);border-radius:10px;padding:2px 7px;font-weight:700;">${T("deudaPagada")}</span>` : "";
    html += `<div class="deuda-item" style="${d.pagada ? "opacity:.45;" : ""}">
<div class="deuda-avatar ${esDebo ? "deuda-debo" : "deuda-medeban"}">${esDebo ? "😬" : "🤝"}</div>
<div class="deuda-info">
  <div class="deuda-nombre">${d.nombre} ${pagadaBadge}${venceStr}</div>
  <div class="deuda-desc">${d.desc || ""}</div>
</div>
<div style="font-weight:800;font-size:14px;margin-right:8px;flex-shrink:0;color:${esDebo ? "#ef4444" : "#22c55e"};">${fmtMoneda(d.monto)}</div>
<div style="display:flex;flex-direction:column;gap:4px;">
  <span class="btn-editar" onclick="marcarPagada(${d.id})" style="font-size:11px;">${d.pagada ? "↩️" : "✅"}</span>
  <span class="eliminar" onclick="eliminarDeuda(${d.id})">✕</span>
</div>
</div>`;
  });
  cont.innerHTML = html;
}

let obMonedaEleg = "COP";

document.addEventListener("DOMContentLoaded", () => {
  if (typeof obSelMoneda === "function") obSelMoneda("COP");
});

function terminarOnboarding(verTut) {
  moneda = obMonedaEleg;
  localStorage.setItem("moneda", moneda);

  localStorage.setItem("onboardingDone", "1");
  aplicarIdioma();

  let ob = document.getElementById("onboarding");
  if (ob) {
    ob.classList.add("oculto");
    setTimeout(() => {
      ob.style.display = "none";
      if (verTut) abrirTutorial();
      if (pinActivo()) mostrarPinLock("unlock");
      else renderConfigPin();
    }, 400);
  }
}

async function compartirResumen() {
  const ahora = new Date();
  const mesNombre = ahora.toLocaleDateString(T("locale"), { month: "long", year: "numeric" });

  let fEl = document.getElementById("shareCardFecha"); if (fEl) fEl.innerText = mesNombre;
  let tEl = document.getElementById("shareCardTotal"); if (tEl) tEl.innerText = document.getElementById("totalMes")?.innerText || "";
  let cEl = document.getElementById("shareCardGastos"); if (cEl) cEl.innerText = document.getElementById("cntMes")?.innerText || "";
  let hEl = document.getElementById("shareCardHoy"); if (hEl) hEl.innerText = document.getElementById("totalDia")?.innerText || "";
  let pEl = document.getElementById("shareCardProm"); if (pEl) pEl.innerText = document.getElementById("promedio")?.innerText || "";
  let mEl = document.getElementById("shareCardMayor"); if (mEl) mEl.innerText = document.getElementById("mayorGasto")?.innerText || "";
  let rEl = document.getElementById("shareCardRacha"); if (rEl) rEl.innerText = calcularRacha() + (idioma === "es" ? " días" : " days");

  const card = document.getElementById("shareCard");
  if (!card) return;

  card.style.left = "-9999px";
  card.style.top = "0";
  card.style.position = "fixed";

  try {
    toast(idioma === "es" ? "Generando imagen..." : "Generating image...");

    const canvas = await html2canvas(card, {
      backgroundColor: "#080808",
      scale: 2,
      useCORS: true,
      logging: false
    });

    const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
    const file = new File([blob], "novyra-resumen.png", { type: "image/png" });

    if (navigator.share && navigator.canShare({ files: [file] })) {
      await navigator.share({
        title: "Mi resumen NOVYRA",
        text: `Mi resumen financiero de ${mesNombre} 💚`,
        files: [file]
      });
    } else {
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "novyra-resumen.png";
      a.click();
      URL.revokeObjectURL(url);
      toast(idioma === "es" ? "Imagen descargada 📥" : "Image downloaded 📥");
    }
  } catch (e) {
    console.error("Error compartiendo:", e);
    toast(idioma === "es" ? "Error al generar imagen ❌" : "Error generating image ❌", "error");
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
      splash.style.opacity = "0";
      setTimeout(() => { splash.style.display = "none"; }, 400);
    }, 250);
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
let swipeCurrentX = 0;
let swipeActive = null;
const SWIPE_THRESHOLD = 80;

function swipeStart(e, id) {
  swipeStartX = e.touches[0].clientX;
  swipeCurrentX = 0;
  swipeActive = id;
  document.querySelectorAll('.gasto-content.swiped-left, .gasto-content.swiped-right').forEach(el => {
    el.classList.remove('swiped-left', 'swiped-right');
    el.style.transform = '';
  });
}

function swipeMove(e, id) {
  if (swipeActive !== id) return;
  const diff = e.touches[0].clientX - swipeStartX;
  swipeCurrentX = diff;
  const content = document.querySelector(`#gasto-${id} .gasto-content`);
  if (!content) return;
  const limited = Math.max(-SWIPE_THRESHOLD - 20, Math.min(SWIPE_THRESHOLD + 20, diff));
  content.style.transform = `translateX(${limited}px)`;
  content.style.transition = 'none';
}

function swipeEnd(e, id) {
  if (swipeActive !== id) return;
  const content = document.querySelector(`#gasto-${id} .gasto-content`);
  if (!content) return;
  content.style.transition = 'transform 0.2s ease';

  if (swipeCurrentX < -SWIPE_THRESHOLD) {
    content.style.transform = `translateX(-${SWIPE_THRESHOLD}px)`;
    content.classList.add('swiped-left');
    setTimeout(() => eliminarGasto(id), 400);
  } else if (swipeCurrentX > SWIPE_THRESHOLD) {
    content.style.transform = `translateX(${SWIPE_THRESHOLD}px)`;
    content.classList.add('swiped-right');
    setTimeout(() => {
      editarGasto(id);
      content.style.transform = '';
      content.classList.remove('swiped-right');
    }, 200);
  } else {
    content.style.transform = '';
    content.classList.remove('swiped-left', 'swiped-right');
  }
  swipeActive = null;
}

let mouseSwipeStartX = 0;
let mouseSwipeActive = null;
let mouseDown = false;

document.addEventListener('mousedown', (e) => {
  const item = e.target.closest('.gasto-item');
  if (!item) return;
  const id = parseInt(item.dataset.id);
  mouseSwipeStartX = e.clientX;
  mouseSwipeActive = id;
  mouseDown = true;
});

document.addEventListener('mousemove', (e) => {
  if (!mouseDown || !mouseSwipeActive) return;
  const diff = e.clientX - mouseSwipeStartX;
  const content = document.querySelector(`#gasto-${mouseSwipeActive} .gasto-content`);
  if (!content) return;
  const limited = Math.max(-SWIPE_THRESHOLD - 20, Math.min(SWIPE_THRESHOLD + 20, diff));
  content.style.transform = `translateX(${limited}px)`;
  content.style.transition = 'none';
});

document.addEventListener('mouseup', (e) => {
  if (!mouseDown || !mouseSwipeActive) return;
  const diff = e.clientX - mouseSwipeStartX;
  const id = mouseSwipeActive;
  const content = document.querySelector(`#gasto-${id} .gasto-content`);

  mouseDown = false;
  mouseSwipeActive = null;

  if (!content) return;
  content.style.transition = 'transform 0.2s ease';

  if (diff < -SWIPE_THRESHOLD) {
    content.style.transform = `translateX(-${SWIPE_THRESHOLD}px)`;
    setTimeout(() => eliminarGasto(id), 400);
  } else if (diff > SWIPE_THRESHOLD) {
    content.style.transform = `translateX(${SWIPE_THRESHOLD}px)`;
    setTimeout(() => {
      editarGasto(id);
      content.style.transform = '';
    }, 200);
  } else {
    content.style.transform = '';
  }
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
    mostrar(); renderPerfiles(); renderDeudas();
    renderRacha(); renderSemana(); renderLimiteDiario();
    cargarTasas(); reprogramarRecordatorios(); verificarDeudas(); aplicarPaleta(paleta);

    if (typeof programarNotificacionesInteligentes === "function") {
      programarNotificacionesInteligentes().catch(e => console.warn("Notif:", e));
    }
    if (typeof verificarRachaEnPeligro === "function") {
      verificarRachaEnPeligro();
    }

    if (!localStorage.getItem("onboardingDone")) {
      let loc = navigator.language || "es";
      let mon = loc.startsWith("en-US") ? "USD" : loc.startsWith("es-MX") ? "MXN" : "COP";
      obSelMoneda(mon);
      if (loc.startsWith("en")) { idioma = "en"; localStorage.setItem("idioma", "en"); }
      aplicarIdioma();
    } else {
      let ob = document.getElementById("onboarding");
      if (ob) ob.style.display = "none";
      if (pinActivo()) mostrarPinLock("unlock");
      else renderConfigPin();
      sincronizarWidget();
    }

    if (typeof lucide !== "undefined") lucide.createIcons();

    setTimeout(async () => {
      if (localStorage.getItem("driveConectado") === "true") {
        try {
          await inicializarDrive();

          if (window.Capacitor?.isNativePlatform()) {
            if (driveAccessToken) {
              const test = await fetch("https://www.googleapis.com/drive/v3/about?fields=user", {
                headers: { Authorization: `Bearer ${driveAccessToken}` }
              }).catch(() => null);

              if (test?.status === 401) {
                toast(
                  idioma === "es"
                    ? "Sesión de Drive expirada — reconectando..."
                    : "Drive session expired — reconnecting...",
                  "warn"
                );
                setTimeout(() => conectarDrive(), 1500);
              } else if (test?.ok) {
                iniciarAutoBackupDrive();
              }
            } else {
              renderDriveEstado();
            }
          } else {
            iniciarAutoBackupDrive();
          }
        } catch (e) {
          console.error("Error iniciando Drive:", e);
        }
      }
    }, 2000);

  } catch (e) {
    console.error("Error en onload:", e);
  } finally {
    if (typeof ocultarSplash === "function") ocultarSplash();
  }
};

document.addEventListener("DOMContentLoaded", () => {
  setTimeout(() => {
    if (typeof ocultarSplash === "function") ocultarSplash();
  }, 1500);
});
