// ══════════════════════════════════════════
// NOVYRA FINANCES, NET WORTH, CASH FLOW, DEBTS & SAVINGS GOALS
// ══════════════════════════════════════════

// ── Storage & Helper Functions ─────────────
function cargarMetas() {
  return JSON.parse(localStorage.getItem(claveP("metasAhorro")) || "[]");
}
function guardarMetas(metas) {
  localStorage.setItem(claveP("metasAhorro"), JSON.stringify(metas));
}

let metaEmojiSel = "✈️";
let metaAbonarId = null;

function selMetaEmoji(emoji) {
  metaEmojiSel = emoji;
  document.querySelectorAll(".meta-emoji-btn").forEach(b => b.classList.remove("sel"));
  document.getElementById("meta-emoji-" + emoji)?.classList.add("sel");
}

function agregarMetaAhorro() {
  const nomEl = document.getElementById("metaNombre");
  const objEl = document.getElementById("metaObjetivo");
  const fecEl = document.getElementById("metaFecha");
  if (!nomEl || !objEl || !fecEl) return;
  const nombre = nomEl.value.trim();
  const objetivo = parseFloat(objEl.value);
  const fecha = fecEl.value;

  if (!nombre) return toast(idioma === "es" ? "Escribe un nombre ✏️" : "Write a name ✏️", "warn");
  if (!objetivo || objetivo <= 0) return toast(idioma === "es" ? "Ingresa el monto objetivo" : "Enter target amount", "warn");
  if (!fecha) return toast(idioma === "es" ? "Elige una fecha límite" : "Choose a deadline", "warn");

  const metas = cargarMetas();
  metas.push({
    id: Date.now(),
    nombre,
    emoji: metaEmojiSel,
    objetivo: toCOP(objetivo),
    actual: 0,
    fecha,
    creada: new Date().toISOString(),
  });
  guardarMetas(metas);

  nomEl.value = "";
  objEl.value = "";
  fecEl.value = "";
  selMetaEmoji("✈️");

  renderMetasAhorro();
  toast(idioma === "es" ? "Meta creada 🎯" : "Goal created 🎯");
}

function eliminarMetaAhorro(id) {
  if (!confirm(idioma === "es" ? "¿Eliminar esta meta?" : "Delete this goal?")) return;
  guardarMetas(cargarMetas().filter(m => m.id !== id));
  renderMetasAhorro();
  toast(idioma === "es" ? "Meta eliminada 🗑️" : "Goal deleted 🗑️");
}

function abrirModalAbonar(id) {
  const metas = cargarMetas();
  const meta = metas.find(m => m.id === id);
  if (!meta) return;
  metaAbonarId = id;

  const falta = Math.max(meta.objetivo - meta.actual, 0);
  let nomEl = document.getElementById("abonarMetaNombre");
  let progEl = document.getElementById("abonarMetaProgreso");
  let mntEl = document.getElementById("abonarMonto");
  if (nomEl) nomEl.innerText = `${meta.emoji} ${meta.nombre}`;
  if (progEl) progEl.innerText = `${fmtMoneda(meta.actual)} / ${fmtMoneda(meta.objetivo)} — ${idioma === "es" ? "Faltan" : "Remaining"}: ${fmtMoneda(falta)}`;
  if (mntEl) {
    mntEl.value = "";
    mntEl.placeholder = idioma === "es" ? `Máx. ${fmtMoneda(falta)}` : `Max. ${fmtMoneda(falta)}`;
  }

  document.getElementById("modalAbonarMeta")?.classList.add("visible");
}

function cerrarModalAbonar() {
  document.getElementById("modalAbonarMeta")?.classList.remove("visible");
  metaAbonarId = null;
}

async function confirmarAbono() {
  if (!metaAbonarId) return;
  const mntEl = document.getElementById("abonarMonto");
  const monto = parseFloat(mntEl ? mntEl.value : "0");
  if (!monto || monto <= 0) return toast(idioma === "es" ? "Ingresa un monto válido" : "Enter a valid amount", "warn");

  const metas = cargarMetas();
  const meta = metas.find(m => m.id === metaAbonarId);
  if (!meta) return;

  const abonoCOP = toCOP(monto);
  meta.actual = Math.min(meta.actual + abonoCOP, meta.objetivo);

  guardarMetas(metas);
  cerrarModalAbonar();
  renderMetasAhorro();

  if (meta.actual >= meta.objetivo) {
    toast(`🎉 ${idioma === "es" ? "¡Meta alcanzada!" : "Goal reached!"} ${meta.emoji} ${meta.nombre}`);
    if (typeof enviarNotif === "function") {
      await enviarNotif(
        `🎉 ${meta.emoji} ${meta.nombre}`,
        idioma === "es" ? "¡Alcanzaste tu meta de ahorro!" : "You reached your savings goal!",
        5000 + meta.id % 999
      );
    }
  } else {
    toast(idioma === "es" ? `Abono registrado ✅` : `Payment recorded ✅`);
  }
}

function calcularProyeccion(meta) {
  const falta = meta.objetivo - meta.actual;
  const diasTransc = Math.max((Date.now() - new Date(meta.creada).getTime()) / 86400000, 1);
  const ritmo = meta.actual / diasTransc;
  if (ritmo <= 0 || falta <= 0) return null;
  const diasFaltan = Math.ceil(falta / ritmo);
  return new Date(Date.now() + diasFaltan * 86400000);
}

function renderMetasAhorro() {
  const cont = document.getElementById("listaMetasAhorro");
  if (!cont) return;
  const metas = cargarMetas();

  if (!metas.length) {
    cont.innerHTML = `<div class="empty">${idioma === "es" ? "Sin metas creadas aún." : "No goals created yet."}</div>`;
    return;
  }

  const hoy = new Date();
  let html = "";

  [...metas]
    .sort((a, b) => {
      if (a.actual >= a.objetivo && b.actual < b.objetivo) return 1;
      if (a.actual < a.objetivo && b.actual >= b.objetivo) return -1;
      return new Date(a.fecha) - new Date(b.fecha);
    })
    .forEach(meta => {
      const pct = Math.min((meta.actual / meta.objetivo) * 100, 100);
      const completada = meta.actual >= meta.objetivo;
      const fechaLim = new Date(meta.fecha + "T12:00:00");
      const diasRestantes = Math.ceil((fechaLim - hoy) / 86400000);
      const vencePronto = !completada && diasRestantes <= 30 && diasRestantes > 0;
      const vencida = !completada && diasRestantes < 0;

      const col = completada ? "#22c55e" : vencida ? "#ef4444" : vencePronto ? "#f59e0b" : "#22c55e";

      const proyFecha = calcularProyeccion(meta);
      let proyTxt = "";
      if (!completada && proyFecha) {
        proyTxt = idioma === "es"
          ? `📈 Proyección: ${proyFecha.toLocaleDateString(T("locale"), { day: "numeric", month: "short", year: "numeric" })}`
          : `📈 Projection: ${proyFecha.toLocaleDateString(T("locale"), { day: "numeric", month: "short", year: "numeric" })}`;
      }

      let diasTxt = "";
      if (completada) {
        diasTxt = idioma === "es" ? "✅ Completada" : "✅ Completed";
      } else if (vencida) {
        diasTxt = `⚠️ ${idioma === "es" ? "Venció" : "Overdue"} ${Math.abs(diasRestantes)}d`;
      } else {
        diasTxt = `📅 ${diasRestantes} ${idioma === "es" ? "días restantes" : "days left"}`;
      }

      html += `
  <div class="meta-card ${completada ? "meta-completada" : ""} ${vencePronto ? "meta-vence-pronto" : ""}">
    <div class="meta-card-header">
      <div style="display:flex;align-items:flex-start;">
        <div class="meta-card-emoji">${meta.emoji}</div>
        <div class="meta-card-info">
          <div class="meta-card-nombre">${meta.nombre}</div>
          <div class="meta-card-fechas">${diasTxt}</div>
          ${proyTxt ? `<div class="meta-card-fechas" style="margin-top:2px;">${proyTxt}</div>` : ""}
        </div>
      </div>
      <div class="meta-card-montos">
        <div class="meta-card-actual">${fmtMoneda(meta.actual)}</div>
        <div class="meta-card-objetivo">/ ${fmtMoneda(meta.objetivo)}</div>
      </div>
    </div>
    <div class="meta-card-barra">
      <div class="barra-bg">
        <div class="barra-fill" style="width:${pct}%;background:${col};"></div>
      </div>
    </div>
    <div class="meta-card-footer">
      <span class="meta-card-pct" style="color:${col};">${Math.round(pct)}%</span>
      <span class="meta-card-proyeccion">${idioma === "es" ? "Límite" : "Deadline"}: ${fechaLim.toLocaleDateString(T("locale"), { day: "numeric", month: "short", year: "numeric" })}</span>
    </div>
    ${!completada ? `
    <div class="meta-card-acciones">
      <button onclick="abrirModalAbonar(${meta.id})" style="font-size:12px;">
        💰 ${idioma === "es" ? "Abonar" : "Add funds"}
      </button>
      <button onclick="eliminarMetaAhorro(${meta.id})" class="btn-peligro" style="font-size:12px;">
        🗑️
      </button>
    </div>` : `
    <div class="meta-card-acciones">
      <button onclick="eliminarMetaAhorro(${meta.id})" class="btn-gris" style="font-size:12px;">
        🗑️ ${idioma === "es" ? "Archivar" : "Archive"}
      </button>
    </div>`}
  </div>`;
    });
  cont.innerHTML = html;
}

// ── ACTIVOS & INGRESOS (VALOR NETO Y FLUJO DE CAJA) ──
function cargarActivos() {
  return JSON.parse(localStorage.getItem(claveP("activos")) || "[]");
}
function guardarActivos(a) {
  localStorage.setItem(claveP("activos"), JSON.stringify(a));
}
function cargarIngresos() {
  return JSON.parse(localStorage.getItem(claveP("ingresosFijos")) || "[]");
}
function guardarIngresos(i) {
  localStorage.setItem(claveP("ingresosFijos"), JSON.stringify(i));
}

function agregarActivo() {
  const nombre = document.getElementById("activoNombre").value.trim();
  const monto = parseFloat(document.getElementById("activoMonto").value);
  const tipo = document.getElementById("activoTipo").value;
  if (!nombre) return toast(idioma === "es" ? "Escribe un nombre" : "Enter a name", "warn");
  if (!monto || monto <= 0) return toast(T("tMontoMal"), "warn");
  const activos = cargarActivos();
  activos.push({ id: Date.now(), nombre, monto: toCOP(monto), tipo });
  guardarActivos(activos);
  document.getElementById("activoNombre").value = "";
  document.getElementById("activoMonto").value = "";
  renderFinanzas();
  toast(idioma === "es" ? "Activo agregado ✅" : "Asset added ✅");
}

function eliminarActivo(id) {
  guardarActivos(cargarActivos().filter(a => a.id !== id));
  renderFinanzas();
  toast(T("tGastoElim"));
}

function agregarIngreso() {
  const nombre = document.getElementById("ingresoNombre").value.trim();
  const monto = parseFloat(document.getElementById("ingresoMonto").value);
  const frecuencia = document.getElementById("ingresoFrecuencia").value;
  if (!nombre) return toast(idioma === "es" ? "Escribe un nombre" : "Enter a name", "warn");
  if (!monto || monto <= 0) return toast(T("tMontoMal"), "warn");
  const ingresos = cargarIngresos();
  let mensual = toCOP(monto);
  if (frecuencia === "quincenal") mensual = toCOP(monto) * 2;
  if (frecuencia === "semanal") mensual = toCOP(monto) * 4.33;
  ingresos.push({ id: Date.now(), nombre, monto: toCOP(monto), mensual, frecuencia });
  guardarIngresos(ingresos);
  document.getElementById("ingresoNombre").value = "";
  document.getElementById("ingresoMonto").value = "";
  renderFinanzas();
  toast(idioma === "es" ? "Ingreso agregado ✅" : "Income added ✅");
}

function eliminarIngreso(id) {
  guardarIngresos(cargarIngresos().filter(i => i.id !== id));
  renderFinanzas();
}

function calcularValorNeto() {
  const activos = cargarActivos();
  const deudas = typeof cargarDeudas === "function" ? cargarDeudas().filter(d => !d.pagada && d.tipo === "debo") : [];
  const totalActivos = activos.reduce((s, a) => s + a.monto, 0);
  const totalPasivos = deudas.reduce((s, d) => s + d.monto, 0);
  return { totalActivos, totalPasivos, neto: totalActivos - totalPasivos };
}

function calcularFlujoCaja() {
  const ingresos = cargarIngresos();
  const ingMensual = ingresos.reduce((s, i) => s + i.mensual, 0);
  const ingresoTotal = ingMensual > 0 ? ingMensual : (meta.ingreso || 0);

  const hoy = new Date();
  let totalGastos3M = 0, mesesConDatos = 0;
  for (let i = 0; i < 3; i++) {
    const mes = new Date(hoy.getFullYear(), hoy.getMonth() - i, 1);
    const tot = typeof getTotalMes === "function" ? getTotalMes(mes.getMonth(), mes.getFullYear()) : 0;
    if (tot > 0) { totalGastos3M += tot; mesesConDatos++; }
  }
  const gastoPromMensual = mesesConDatos > 0 ? totalGastos3M / mesesConDatos : 0;
  const flujoProy = ingresoTotal - gastoPromMensual;

  const meses = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(hoy.getFullYear(), hoy.getMonth() - i, 1);
    const gasto = typeof getTotalMes === "function" ? getTotalMes(d.getMonth(), d.getFullYear()) : 0;
    meses.push({
      label: d.toLocaleDateString(T("locale"), { month: "short" }),
      ingreso: ingresoTotal,
      gasto,
      saldo: ingresoTotal - gasto
    });
  }

  return { ingresoTotal, gastoPromMensual, flujoProy, meses };
}

function renderFinanzas() {
  renderValorNeto();
  renderListaActivos();
  renderFlujoCaja();
  renderListaIngresos();
}

function renderValorNeto() {
  const { totalActivos, totalPasivos, neto } = calcularValorNeto();
  const esPos = neto >= 0;

  const amountEl = document.getElementById("fnValorNetoAmount");
  const subEl = document.getElementById("fnValorNetoSub");
  const activosEl = document.getElementById("fnTotalActivos");
  const pasivosEl = document.getElementById("fnTotalPasivos");

  if (amountEl) {
    amountEl.innerText = fmtMoneda(Math.abs(neto));
    amountEl.className = `fn-amount ${esPos ? "positivo" : "negativo"}`;
  }
  if (subEl) subEl.innerText = esPos
    ? (idioma === "es" ? "Patrimonio positivo 📈" : "Positive net worth 📈")
    : (idioma === "es" ? "Patrimonio negativo ⚠️" : "Negative net worth ⚠️");
  if (activosEl) activosEl.innerText = fmtMoneda(totalActivos);
  if (pasivosEl) pasivosEl.innerText = fmtMoneda(totalPasivos);
}

function renderListaActivos() {
  const cont = document.getElementById("listaActivos");
  if (!cont) return;
  const activos = cargarActivos();
  if (!activos.length) {
    cont.innerHTML = `<div class="empty">${idioma === "es" ? "Sin activos registrados." : "No assets registered."}</div>`;
    return;
  }
  const iconos = { banco: "🏦", efectivo: "💵", inversion: "📈" };
  const labels = {
    banco: idioma === "es" ? "Cuenta bancaria" : "Bank account",
    efectivo: idioma === "es" ? "Efectivo" : "Cash",
    inversion: idioma === "es" ? "Inversión" : "Investment"
  };
  let html = "";
  activos.forEach(a => {
    html += `
<div class="activo-item">
  <div class="activo-icon ${a.tipo}">${iconos[a.tipo] || "💰"}</div>
  <div class="activo-info">
    <div class="activo-nombre">${a.nombre}</div>
    <div class="activo-tipo">${labels[a.tipo] || a.tipo}</div>
  </div>
  <div class="activo-monto">${fmtMoneda(a.monto)}</div>
  <span class="eliminar" onclick="eliminarActivo(${a.id})" style="margin-left:8px;">✕</span>
</div>`;
  });
  const total = activos.reduce((s, a) => s + a.monto, 0);
  html += `<div class="dia-total"><span>${idioma === "es" ? "Total activos" : "Total assets"}</span><span>${fmtMoneda(total)}</span></div>`;
  cont.innerHTML = html;
}

function renderFlujoCaja() {
  const resGrid = document.getElementById("flujoResumenGrid");
  const mesesEl = document.getElementById("flujoMesesLista");
  const proyEl = document.getElementById("flujoProyeccion");
  if (!resGrid) return;

  const { ingresoTotal, gastoPromMensual, flujoProy, meses } = calcularFlujoCaja();
  const esPos = flujoProy >= 0;
  const col = esPos ? "#22c55e" : "#ef4444";

  resGrid.innerHTML = `
<div class="flujo-stat">
  <div class="flujo-stat-label">${idioma === "es" ? "Ingresos" : "Income"}</div>
  <div class="flujo-stat-value" style="color:#22c55e;">${fmtMoneda(ingresoTotal)}</div>
</div>
<div class="flujo-stat">
  <div class="flujo-stat-label">${idioma === "es" ? "Gasto prom." : "Avg. expense"}</div>
  <div class="flujo-stat-value" style="color:#ef4444;">${fmtMoneda(gastoPromMensual)}</div>
</div>
<div class="flujo-stat">
  <div class="flujo-stat-label">${idioma === "es" ? "Flujo neto" : "Net flow"}</div>
  <div class="flujo-stat-value" style="color:${col};">${fmtMoneda(flujoProy)}</div>
</div>`;

  const maxVal = Math.max(...meses.map(m => Math.max(m.ingreso, m.gasto)), 1);
  let html = "";
  meses.forEach(m => {
    const pctI = Math.max((m.ingreso / maxVal) * 28, m.ingreso > 0 ? 3 : 0);
    const pctG = Math.max((m.gasto / maxVal) * 28, m.gasto > 0 ? 3 : 0);
    const esP = m.saldo >= 0;
    html += `
<div class="flujo-mes">
  <div class="flujo-mes-label">${m.label}</div>
  <div class="flujo-mes-barras">
    <div class="flujo-barra-wrap">
      <div class="flujo-barra ingreso" style="height:${pctI}px;"></div>
    </div>
    <div class="flujo-barra-wrap">
      <div class="flujo-barra gasto" style="height:${pctG}px;"></div>
    </div>
  </div>
  <div class="flujo-mes-saldo ${esP ? "flujo-positivo" : "flujo-negativo"}">
    ${esP ? "+" : ""}${fmtMoneda(m.saldo)}
  </div>
</div>`;
  });
  if (mesesEl) mesesEl.innerHTML = html;

  const proxMes = new Date();
  proxMes.setMonth(proxMes.getMonth() + 1);
  const nomProx = proxMes.toLocaleDateString(T("locale"), { month: "long" });
  if (proyEl) {
    proyEl.innerHTML = `
<div class="info-box" style="border-color:${esPos ? "rgba(34,197,94,.2)" : "rgba(239,68,68,.2)"};">
  <div style="font-size:11px;font-weight:700;color:${col};margin-bottom:4px;">
    ${idioma === "es" ? `📅 Proyección para ${nomProx}` : `📅 Projection for ${nomProx}`}
  </div>
  <div style="font-size:13px;color:var(--text);font-weight:600;">
    ${idioma === "es"
        ? `Si mantienes tu ritmo actual, ${esPos ? "ahorrarás" : "tendrás un déficit de"} ${fmtMoneda(Math.abs(flujoProy))} el próximo mes.`
        : `At your current pace, you'll ${esPos ? "save" : "have a deficit of"} ${fmtMoneda(Math.abs(flujoProy))} next month.`}
  </div>
</div>`;
  }
}

function renderListaIngresos() {
  const cont = document.getElementById("listaIngresos");
  if (!cont) return;
  const ingresos = cargarIngresos();
  if (!ingresos.length) {
    cont.innerHTML = `<div class="empty">${idioma === "es" ? "Sin ingresos registrados." : "No income registered."}</div>`;
    return;
  }
  const freqLabel = {
    mensual: idioma === "es" ? "mensual" : "monthly",
    quincenal: idioma === "es" ? "quincenal" : "biweekly",
    semanal: idioma === "es" ? "semanal" : "weekly"
  };
  let html = "";
  ingresos.forEach(i => {
    html += `
<div class="recurrente-item">
  <div class="rec-info">
    <div class="rec-nombre">${i.nombre}</div>
    <div class="rec-detalle">${freqLabel[i.frecuencia]} · ${idioma === "es" ? "Mensual equiv." : "Monthly equiv."}: ${fmtMoneda(i.mensual)}</div>
  </div>
  <span class="rec-monto">${fmtMoneda(i.monto)}</span>
  <span class="eliminar" onclick="eliminarIngreso(${i.id})">✕</span>
</div>`;
  });
  const totalMensual = ingresos.reduce((s, i) => s + i.mensual, 0);
  html += `<div class="dia-total"><span>${idioma === "es" ? "Total mensual" : "Monthly total"}</span><span>${fmtMoneda(totalMensual)}</span></div>`;
  cont.innerHTML = html;
}

// ── BIOMETRÍA HELPERS ──
function getBiometricPlugin() {
  if (!window.Capacitor?.Plugins) return null;
  return window.Capacitor.Plugins.BiometricAuth ||
         window.Capacitor.Plugins.BiometricAuthNative ||
         window.Capacitor.Plugins.NativeBiometric ||
         null;
}

function bioActiva() {
  return localStorage.getItem("bioActiva") === "true" && typeof pinActivo === "function" && pinActivo();
}

async function verificarSoporteBiometria() {
  if (!window.Capacitor?.isNativePlatform()) return false;
  try {
    const bio = getBiometricPlugin();
    if (!bio) return false;
    if (typeof bio.checkBiometry === "function") {
      const info = await bio.checkBiometry();
      return !!(info?.isAvailable || info?.has);
    }
    if (typeof bio.isAvailable === "function") {
      const info = await bio.isAvailable();
      return !!(info?.isAvailable || info?.has);
    }
    return true;
  } catch (e) {
    return false;
  }
}

async function activarBiometria() {
  if (typeof pinActivo === "function" && !pinActivo()) {
    toast(idioma === "es" ? "Activa el PIN primero 🔒" : "Enable PIN first 🔒", "warn");
    return;
  }
  const soportada = await verificarSoporteBiometria();
  if (!soportada) {
    toast(idioma === "es" ? "Este dispositivo no soporta biometría o no tiene huella configurada ❌" : "This device doesn't support biometrics or has no enrolled fingerprint ❌", "error");
    return;
  }
  try {
    const bio = getBiometricPlugin();
    if (!bio) throw new Error("Plugin de biometría no disponible");

    if (typeof bio.authenticate === "function") {
      await bio.authenticate({
        reason: idioma === "es" ? "Verifica tu identidad para activar la biometría" : "Verify your identity to enable biometrics",
        cancelTitle: idioma === "es" ? "Cancelar" : "Cancel",
      });
    } else if (typeof bio.internalAuthenticate === "function") {
      await bio.internalAuthenticate({
        reason: idioma === "es" ? "Verifica tu identidad para activar la biometría" : "Verify your identity to enable biometrics",
        cancelTitle: idioma === "es" ? "Cancelar" : "Cancel",
      });
    }

    localStorage.setItem("bioActiva", "true");
    const tempPin = localStorage.getItem("temp_last_pin");
    if (tempPin) await guardarPinParaBiometria(tempPin);

    toast(idioma === "es" ? "Biometría activada ✅" : "Biometrics enabled ✅");
    renderConfigBio();
  } catch (e) {
    console.error("activarBiometria:", e);
    toast(idioma === "es" ? "No se pudo activar la biometría ❌" : "Could not enable biometrics ❌", "error");
  }
}

function desactivarBiometria() {
  if (!confirm(idioma === "es" ? "¿Desactivar biometría? Necesitarás el PIN para acceder." : "Disable biometrics? You'll need your PIN to access.")) return;
  localStorage.removeItem("bioActiva");
  toast(idioma === "es" ? "Biometría desactivada 🔒" : "Biometrics disabled 🔒");
  renderConfigBio();
}

let _biometriaEnEjecucion = false;

async function autenticarBiometria() {
  if (!window.Capacitor?.isNativePlatform()) return;
  if (!bioActiva()) return;
  if (_biometriaEnEjecucion) return;
  _biometriaEnEjecucion = true;
  try {
    const bio = getBiometricPlugin();
    if (!bio) return;

    if (typeof bio.authenticate === "function") {
      await bio.authenticate({
        reason: idioma === "es" ? "Desbloquea NOVYRA" : "Unlock NOVYRA",
        cancelTitle: idioma === "es" ? "Usar PIN" : "Use PIN",
      });
    } else if (typeof bio.internalAuthenticate === "function") {
      await bio.internalAuthenticate({
        reason: idioma === "es" ? "Desbloquea NOVYRA" : "Unlock NOVYRA",
        cancelTitle: idioma === "es" ? "Usar PIN" : "Use PIN",
      });
    }

    const pinGuardado = localStorage.getItem("pinHash");
    if (!pinGuardado) { ocultarPinLock(); return; }

    const { Preferences } = window.Capacitor.Plugins || {};
    let pinVal = null;
    if (Preferences) {
      const pinRes = await Preferences.get({ key: "bio_pin_enc" }).catch(() => null);
      if (pinRes?.value) pinVal = pinRes.value;
    }
    if (!pinVal) {
      pinVal = localStorage.getItem("bio_pin_backup");
    }

    if (pinVal && _aesKey === null) {
      const saltHex = localStorage.getItem("pinSalt");
      if (saltHex) {
        _aesKey = await derivarClave(pinVal, saltHex);
        const ok = await cargarDatosEncriptados(_aesKey);
        if (ok) {
          cargarCategorias(); renderRec(); rellenarFiltros(); mostrar();
          renderPerfiles(); renderDeudas(); renderRacha();
          renderSemana(); renderLimiteDiario();
        }
      }
    }
    localStorage.setItem("pinIntentos", "0");
    localStorage.removeItem("pinBloqueadoHasta");
    ocultarPinLock();
    toast(idioma === "es" ? "Bienvenido 👆" : "Welcome 👆");

  } catch (e) {
    console.log("Biometría cancelada o ignorada:", e);
  } finally {
    _biometriaEnEjecucion = false;
  }
}

async function guardarPinParaBiometria(pin) {
  if (!pin) return;
  localStorage.setItem("bio_pin_backup", pin);
  if (!window.Capacitor?.isNativePlatform()) return;
  try {
    const { Preferences } = window.Capacitor.Plugins || {};
    if (Preferences) {
      await Preferences.set({ key: "bio_pin_enc", value: pin });
    }
  } catch (e) {
    console.error("Error guardando PIN para biometría:", e);
  }
}

async function actualizarBotónBio() {
  const btn = document.getElementById("btnBiometria");
  if (!btn) return;
  if (bioActiva() && window.Capacitor?.isNativePlatform()) {
    const soportada = await verificarSoporteBiometria();
    btn.style.display = soportada ? "flex" : "none";
  } else {
    btn.style.display = "none";
  }
}

function renderConfigBio() {
  const cont = document.getElementById("configBioContenido");
  if (!cont) return;
  const activa = bioActiva();
  const es = idioma === "es";
  if (activa) {
    cont.innerHTML = `
<div class="pin-config-card">
  <div class="pin-config-row">
    <span class="pin-config-label">👆 ${es ? "Biometría activa" : "Biometrics active"}</span>
    <span style="color:var(--verde);font-size:12px;font-weight:700;">${es ? "Activa" : "Active"}</span>
  </div>
  <div class="pin-config-row">
    <span class="pin-config-label">${es ? "Tipo" : "Type"}</span>
    <span class="pin-config-val">${es ? "Huella / Face ID" : "Fingerprint / Face ID"}</span>
  </div>
</div>
<button onclick="desactivarBiometria()" class="btn-peligro" style="margin-top:10px;font-size:13px;">
  🔒 ${es ? "Desactivar biometría" : "Disable biometrics"}
</button>`;
  } else {
    cont.innerHTML = `
<div class="info-box" style="margin-bottom:10px;">
  ${es
        ? "Desbloquea NOVYRA con tu huella dactilar o Face ID sin necesidad de ingresar el PIN."
        : "Unlock NOVYRA with your fingerprint or Face ID without entering your PIN."}
</div>
<button onclick="activarBiometria()" style="font-size:13px;">
  👆 ${es ? "Activar biometría" : "Enable biometrics"}
</button>`;
  }
}
