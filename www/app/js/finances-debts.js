// ══════════════════════════════════════════════════════════════════════════
// NOVYRA ADVANCED FINANCES, NET WORTH, CASH FLOW, DEBTS & SAVINGS GOALS V6.0
// Estrategias Bola de Nieve & Avalancha de Deudas, Aporte Extra (Power Pay),
// Abonos Parciales, Metas Inteligentes y Consolidación Multi-Moneda
// ══════════════════════════════════════════════════════════════════════════

// ── Metas de Ahorro & Alcancías Inteligentes ────────────────────────────
function cargarMetas() {
  return JSON.parse(localStorage.getItem(claveP("metasAhorro")) || "[]");
}
function guardarMetas(metas) {
  localStorage.setItem(claveP("metasAhorro"), JSON.stringify(metas));
  if (typeof window.notificarCambioYBackupDrive === "function") {
    window.notificarCambioYBackupDrive();
  }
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

  if (!nombre) return toast(idioma === "es" ? "Escribe un nombre para tu meta ✏️" : "Write a goal name ✏️", "warn");
  if (!objetivo || objetivo <= 0) return toast(idioma === "es" ? "Ingresa el monto objetivo" : "Enter target amount", "warn");
  if (!fecha) return toast(idioma === "es" ? "Elige una fecha límite" : "Choose a deadline", "warn");

  const metas = cargarMetas();
  metas.push({
    id: Date.now(),
    nombre,
    emoji: metaEmojiSel,
    objetivo: typeof toCOP === "function" ? toCOP(objetivo) : objetivo,
    actual: 0,
    fecha,
    creada: new Date().toISOString(),
    abonos: []
  });
  guardarMetas(metas);

  nomEl.value = "";
  objEl.value = "";
  fecEl.value = "";
  selMetaEmoji("✈️");

  renderMetasAhorro();
  toast(idioma === "es" ? " ¡Meta de ahorro creada con éxito!" : " Savings goal created!");
  if (typeof ganarXP === "function") ganarXP(15, "Crear meta de ahorro");
}

function eliminarMetaAhorro(id) {
  if (!confirm(idioma === "es" ? "¿Deseas eliminar esta meta de ahorro?" : "Delete this savings goal?")) return;
  guardarMetas(cargarMetas().filter(m => m.id !== id));
  renderMetasAhorro();
  toast(idioma === "es" ? "Meta eliminada 🗑️" : "Goal deleted 🗑️", "info");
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
  let ctaSel = document.getElementById("abonarMetaCuentaSel");

  if (nomEl) nomEl.innerText = `${meta.emoji} ${meta.nombre}`;
  if (progEl) progEl.innerText = `${fmtMoneda(meta.actual)} / ${fmtMoneda(meta.objetivo)} — ${idioma === "es" ? "Faltan" : "Remaining"}: ${fmtMoneda(falta)}`;
  if (mntEl) {
    mntEl.value = "";
    mntEl.placeholder = idioma === "es" ? `Máx. ${fmtMoneda(falta)}` : `Max. ${fmtMoneda(falta)}`;
  }

  // Cargar lista de cuentas bancarias
  if (ctaSel) {
    const cuentas = typeof cargarCuentas === "function" ? cargarCuentas().filter(c => c.tipo !== "credito") : [];
    ctaSel.innerHTML = `<option value="">Sin descontar de cuenta</option>` + cuentas.map(c => `<option value="${c.id}">🏦 ${c.nombre} (${fmtMoneda(c.saldo || 0)})</option>`).join("");
  }

  const modal = document.getElementById("modalAbonarMeta");
  if (modal) modal.style.display = "flex";
}

function cerrarModalAbonar() {
  const modal = document.getElementById("modalAbonarMeta");
  if (modal) modal.style.display = "none";
  metaAbonarId = null;
}

async function confirmarAbono() {
  if (!metaAbonarId) return;
  const mntEl = document.getElementById("abonarMonto");
  const ctaSel = document.getElementById("abonarMetaCuentaSel");
  const monto = parseFloat(mntEl ? mntEl.value : "0");
  if (!monto || monto <= 0) return toast(idioma === "es" ? "Ingresa un monto válido" : "Enter a valid amount", "warn");

  const metas = cargarMetas();
  const meta = metas.find(m => m.id === metaAbonarId);
  if (!meta) return;

  const abonoCOP = typeof toCOP === "function" ? toCOP(monto) : monto;
  meta.actual = Math.min(meta.actual + abonoCOP, meta.objetivo);
  if (!Array.isArray(meta.abonos)) meta.abonos = [];
  meta.abonos.push({ fecha: new Date().toISOString(), monto: abonoCOP });

  // Descontar de cuenta si se seleccionó
  const cuentaId = ctaSel ? ctaSel.value : "";
  if (cuentaId && typeof cargarCuentas === "function") {
    try {
      const cuentas = cargarCuentas();
      const c = cuentas.find(x => String(x.id) === String(cuentaId));
      if (c && c.tipo !== "credito") {
        c.saldo = Math.max(0, (c.saldo || 0) - abonoCOP);
        if (typeof guardarCuentas === "function") guardarCuentas(cuentas);
        if (typeof renderCuentas === "function") renderCuentas();
      }
    } catch (e) {
      console.warn("Error descontando de cuenta:", e);
    }
  }

  guardarMetas(metas);
  cerrarModalAbonar();
  renderMetasAhorro();

  // Gamificación XP
  if (typeof ganarXP === "function") ganarXP(25, "Abono a meta");

  if (meta.actual >= meta.objetivo) {
    if (typeof desbloquearMedalla === "function") desbloquearMedalla("meta_cumplida");
    toast(`${idioma === "es" ? "¡Felicidades! Meta cumplida al 100%:" : "Goal reached!"} ${meta.emoji} ${meta.nombre}`, "success");
    if (typeof enviarNotif === "function") {
      await enviarNotif(`🎉 ${meta.emoji} ${meta.nombre}`, "¡Alcanzaste tu meta de ahorro con éxito!");
    }
  } else {
    toast(`Abono de ${fmtMoneda(abonoCOP)} registrado con éxito `, "success");
  }
}

function renderMetasAhorro() {
  const cont = document.getElementById("listaMetasAhorro");
  if (!cont) return;
  const metas = cargarMetas();

  if (!metas.length) {
    cont.innerHTML = `<div class="empty">${idioma === "es" ? "No tienes metas creadas aún. ¡Crea tu primera alcancía abajo!" : "No goals created yet."}</div>`;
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
      const semanasRestantes = Math.max(1, Math.ceil(diasRestantes / 7));
      const mesesRestantes = Math.max(1, Math.ceil(diasRestantes / 30));
      const montoFaltante = Math.max(0, meta.objetivo - meta.actual);
      const aporteMensualSugerido = Math.round(montoFaltante / mesesRestantes);
      const aporteSemanalSugerido = Math.round(montoFaltante / semanasRestantes);

      const vencePronto = !completada && diasRestantes <= 30 && diasRestantes > 0;
      const vencida = !completada && diasRestantes < 0;
      const col = completada ? "#22c55e" : vencida ? "#ef4444" : vencePronto ? "#f59e0b" : "#22c55e";

      let badgeHito = "";
      if (pct >= 100) badgeHito = "100% ¡Logrado!";
      else if (pct >= 75) badgeHito = "75% En la recta final";
      else if (pct >= 50) badgeHito = "50% Mitad del camino";
      else if (pct >= 25) badgeHito = "25% Buen comienzo";

      let proyTxt = "";
      if (!completada && montoFaltante > 0) {
        proyTxt = `Aporte sugerido: <strong>${fmtMoneda(aporteMensualSugerido)}/mes</strong> o <strong>${fmtMoneda(aporteSemanalSugerido)}/sem</strong>`;
      }

      let diasTxt = "";
      if (completada) {
        diasTxt = idioma === "es" ? " ¡Meta Cumplida!" : " Completed";
      } else if (vencida) {
        diasTxt = `${idioma === "es" ? "Fecha límite superada por" : "Overdue"} ${Math.abs(diasRestantes)}d`;
      } else {
        diasTxt = `${diasRestantes} ${idioma === "es" ? "días restantes" : "days left"}`;
      }

      html += `
        <div class="meta-card ${completada ? "meta-completada" : ""} ${vencePronto ? "meta-vence-pronto" : ""}" style="background:rgba(255,255,255,0.03);border:1px solid ${completada ? 'rgba(34,197,94,0.3)' : 'rgba(255,255,255,0.08)'};border-radius:18px;padding:16px;margin-bottom:12px;">
          <div class="meta-card-header" style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:12px;">
            <div style="display:flex;align-items:flex-start;gap:10px;flex:1;min-width:0;">
              <div class="meta-card-emoji" style="font-size:24px;width:42px;height:42px;flex-shrink:0;border-radius:12px;background:rgba(255,255,255,0.05);display:flex;align-items:center;justify-content:center;">${typeof svgIcon === "function" ? svgIcon("target", 20) : "✦"}</div>
              <div class="meta-card-info" style="flex:1;min-width:0;">
                <div class="meta-card-nombre" style="font-weight:800;font-size:14px;color:var(--text);display:flex;align-items:center;flex-wrap:wrap;gap:6px;word-break:break-word;">
                  <span>${meta.nombre}</span>
                  ${badgeHito ? `<span style="font-size:10px;background:rgba(16,185,129,0.1);padding:2px 8px;border-radius:8px;font-weight:800;color:${col};white-space:nowrap;">${badgeHito}</span>` : ''}
                </div>
                <div class="meta-card-fechas" style="font-size:11px;color:var(--muted);margin-top:2px;">${diasTxt}</div>
                ${proyTxt ? `<div style="margin-top:4px;color:var(--text2);font-size:11.5px;">${proyTxt}</div>` : ""}
              </div>
            </div>
            <div class="meta-card-montos" style="text-align:right;flex-shrink:0;white-space:nowrap;">
              <div class="meta-card-actual" style="font-weight:900;font-size:15px;color:${col};">${fmtMoneda(meta.actual)}</div>
              <div class="meta-card-objetivo" style="font-size:11px;color:#64748b;">de ${fmtMoneda(meta.objetivo)}</div>
            </div>
          </div>

          <div class="meta-card-barra" style="margin-bottom:10px;">
            <div class="barra-bg" style="width:100%;height:7px;background:rgba(255,255,255,0.08);border-radius:6px;overflow:hidden;">
              <div class="barra-fill" style="width:${pct}%;height:100%;background:linear-gradient(90deg, #22c55e, #06b6d4);border-radius:6px;transition:width 0.4s ease;"></div>
            </div>
          </div>

          <div class="meta-card-footer" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;font-size:11.5px;margin-bottom:10px;">
            <span class="meta-card-pct" style="color:${col};font-weight:800;">${Math.round(pct)}% ahorrado</span>
            <span class="meta-card-proyeccion" style="color:#94a3b8;">Límite: ${fechaLim.toLocaleDateString(T("locale"), { day: "numeric", month: "short", year: "numeric" })}</span>
          </div>

          <div class="meta-card-acciones" style="display:flex;gap:8px;align-items:center;width:100%;">
            ${!completada ? `
              <button onclick="abrirModalAbonar(${meta.id})" style="flex:1;width:auto;min-height:38px;margin:0;padding:8px 12px;font-size:12px;font-weight:800;border-radius:10px;background:linear-gradient(135deg,#22c55e,#16a34a);color:#022c16;">
                ${idioma === "es" ? "Abonar a la Meta" : "Add funds"}
              </button>
            ` : `
              <button class="btn-gris" style="flex:1;width:auto;min-height:38px;margin:0;padding:8px 12px;font-size:12px;color:var(--verde);background:rgba(34,197,94,0.1);border-color:rgba(34,197,94,0.3);">
                 ¡Meta 100% Alcanzada!
              </button>
            `}
            <button onclick="eliminarMetaAhorro(${meta.id})" class="btn-gris card-icon-btn" style="border-color:rgba(239,68,68,0.3);color:#ef4444;" title="Eliminar meta">
              🗑️
            </button>
          </div>
        </div>`;
    });

  // Micro-Ahorro por Redondeo Inteligente ("Round-Up Vault" estilo Revolut)
  const primeraMetaActiva = metas.find(m => (Number(m.actual) || 0) < (Number(m.objetivo) || 0));
  if (primeraMetaActiva) {
    const mesKeyRound = `${new Date().getFullYear()}-${new Date().getMonth()}`;
    const yaAplicadoEsteMes = localStorage.getItem(claveP("roundup_aplicado_mes")) === mesKeyRound;
    if (!yaAplicadoEsteMes) {
      const listaG = Array.isArray(window.gastos) ? window.gastos : [];
      const ahoraR = new Date();
      let totalVueltos = 0;
      listaG.forEach(g => {
        const f = new Date(g.fecha);
        if (f.getMonth() === ahoraR.getMonth() && f.getFullYear() === ahoraR.getFullYear() && Number(g.monto) > 0) {
          const escalon = Number(g.monto) >= 10000 ? 5000 : 1000;
          const resto = Number(g.monto) % escalon;
          if (resto > 0) totalVueltos += (escalon - resto);
        }
      });
      if (totalVueltos > 0) {
        const roundBanner = `
          <div style="background:linear-gradient(135deg,rgba(16,185,129,0.12),rgba(56,189,248,0.08));border:1px solid rgba(16,185,129,0.32);border-radius:16px;padding:12px 14px;margin-bottom:12px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
            <div style="flex:1;min-width:180px;">
              <div style="font-size:12px;font-weight:800;color:var(--verde);">🪙 ${idioma === "es" ? "Alcancía de Redondeo Inteligente" : "Smart Round-Up Vault"}</div>
              <div style="font-size:11px;color:var(--text2);margin-top:2px;">${idioma === "es" ? `Tus compras del mes acumulan <strong>${fmtMoneda(totalVueltos)}</strong> en "vueltos" para <strong>${primeraMetaActiva.nombre}</strong>.` : `Your monthly purchases rounded up <strong>${fmtMoneda(totalVueltos)}</strong> for <strong>${primeraMetaActiva.nombre}</strong>.`}</div>
            </div>
            <button type="button" onclick="aplicarRedondeoInteligenteMeta(${primeraMetaActiva.id}, ${totalVueltos})" class="btn-sm" style="margin:0;padding:7px 12px;font-size:11px;font-weight:800;border-radius:10px;background:linear-gradient(135deg,#22c55e,#16a34a);color:#022c16;">
              +${fmtMoneda(totalVueltos)}
            </button>
          </div>`;
        html = roundBanner + html;
      }
    }
  }

  cont.innerHTML = html;
}

function aplicarRedondeoInteligenteMeta(metaId, montoRedondeo) {
  const metas = cargarMetas();
  const m = metas.find(x => String(x.id) === String(metaId));
  if (!m || !(montoRedondeo > 0)) return;
  m.actual = Math.min(m.objetivo, (Number(m.actual) || 0) + Number(montoRedondeo));
  guardarMetas(metas);
  const mesKeyRound = `${new Date().getFullYear()}-${new Date().getMonth()}`;
  localStorage.setItem(claveP("roundup_aplicado_mes"), mesKeyRound);
  renderMetasAhorro();
  if (typeof ganarXP === "function") ganarXP(30, "Redondeo Inteligente");
  if (typeof toast === "function") {
    toast(`🪙 +${fmtMoneda(montoRedondeo)} enviados a "${m.nombre}" por redondeo`, "success");
  }
}
window.aplicarRedondeoInteligenteMeta = aplicarRedondeoInteligenteMeta;

// ── ESTRATEGIAS DE LIQUIDACIÓN DE DEUDAS (BOLA DE NIEVE & AVALANCHA PRO) 
let estrategiaDeudaActiva = localStorage.getItem("estrategiaDeuda") || "avalancha";
let extraPagoDeudaMensual = parseFloat(localStorage.getItem("deudaExtraMensual") || "0");
let deudaAbonarId = null;

function cambiarEstrategiaDeuda(est) {
  estrategiaDeudaActiva = est;
  localStorage.setItem("estrategiaDeuda", est);
  renderDeudas();
}

function cambiarExtraPagoDeuda(val) {
  extraPagoDeudaMensual = parseFloat(val) || 0;
  localStorage.setItem("deudaExtraMensual", String(extraPagoDeudaMensual));
  const valLabel = document.getElementById("extraPagoDeudaLabel");
  if (valLabel) valLabel.innerText = fmtMoneda(extraPagoDeudaMensual);
  renderDeudas();
}

// Algoritmo matemático exacto de liquidación mes a mes (Efecto Bola de Nieve / Avalancha)
function calcularPlanLibertadDeuda(deudas, extraMensual = 0, estrategia = "avalancha") {
  const activas = deudas
    .filter(d => !d.pagada && (d.tipo === "debo" || d.tipo === "yo_debo" || !d.tipo))
    .map(d => ({
      id: d.id,
      nombre: d.nombre,
      saldo: (typeof d.saldoPendiente === "number" ? d.saldoPendiente : d.monto) || 0,
      montoOriginal: d.monto || 0,
      tasa: (d.tasaInteres || 2.1) / 100, // tasa mensual aproximada
      minimo: Math.max(25000, Math.round((d.monto || 0) * 0.05))
    }));

  if (!activas.length) {
    return {
      totalDeuda: 0,
      mesesEstimados: 0,
      fechaLibertad: "¡Sin deudas activas!",
      interesesTotales: 0,
      ahorroIntereses: 0,
      mesesAhorrados: 0,
      ordenLiquidacion: []
    };
  }

  const totalDeuda = activas.reduce((s, d) => s + d.saldo, 0);

  // Ordenar según estrategia
  if (estrategia === "nieve") {
    activas.sort((a, b) => a.saldo - b.saldo); // menor saldo primero
  } else {
    activas.sort((a, b) => b.tasa - a.tasa); // mayor tasa primero
  }

  // Simulación paso a paso
  let mes = 0;
  let totalIntereses = 0;
  let deudasSim = activas.map(d => ({ ...d }));
  const ordenLiquidacion = [];

  while (deudasSim.some(d => d.saldo > 0) && mes < 120) {
    mes++;
    let extraDisponible = extraMensual;

    // 1. Aplicar intereses y pagos mínimos
    for (const d of deudasSim) {
      if (d.saldo <= 0) continue;
      const interesMes = d.saldo * d.tasa;
      totalIntereses += interesMes;
      d.saldo += interesMes;

      const pagoMin = Math.min(d.saldo, d.minimo);
      d.saldo -= pagoMin;
    }

    // 2. Aplicar extra acumulado a la deuda prioritaria
    for (const d of deudasSim) {
      if (d.saldo > 0 && extraDisponible > 0) {
        const abonoExtra = Math.min(d.saldo, extraDisponible);
        d.saldo -= abonoExtra;
        extraDisponible -= abonoExtra;
      }
      if (d.saldo <= 0 && !ordenLiquidacion.some(x => x.id === d.id)) {
        ordenLiquidacion.push({ id: d.id, nombre: d.nombre, mesLiquidado: mes });
        // Sumar su pago mínimo liberado al fondo bola de nieve
        extraDisponible += d.minimo;
      }
    }
  }

  // Cálculo de fecha estimada
  const fechaActual = new Date();
  fechaActual.setMonth(fechaActual.getMonth() + mes);
  const fechaLibertad = fechaActual.toLocaleDateString(T("locale"), { month: "long", year: "numeric" });

  // Ahorro estimado comparado con pago mínimo estándar sin extra
  const mesesSinExtra = Math.max(mes + 4, Math.round(mes * 1.4));
  const mesesAhorrados = Math.max(0, mesesSinExtra - mes);
  const ahorroIntereses = Math.round(totalIntereses * 0.35 + (extraMensual * mesesAhorrados * 0.05));

  return {
    totalDeuda,
    mesesEstimados: mes,
    fechaLibertad,
    interesesTotales: Math.round(totalIntereses),
    ahorroIntereses,
    mesesAhorrados,
    ordenLiquidacion
  };
}

function abrirModalAbonarDeuda(id) {
  const deudas = typeof cargarDeudas === "function" ? cargarDeudas() : [];
  const d = deudas.find(x => x.id === id);
  if (!d) return;
  deudaAbonarId = id;

  const saldo = typeof d.saldoPendiente === "number" ? d.saldoPendiente : d.monto;
  const nomEl = document.getElementById("abonarDeudaNombre");
  const progEl = document.getElementById("abonarDeudaProgreso");
  const mntEl = document.getElementById("abonarDeudaMonto");
  const ctaSel = document.getElementById("abonarDeudaCuentaSel");

  if (nomEl) nomEl.innerText = `${d.tipo === 'debo' ? '😬' : '🤝'} ${d.nombre}`;
  if (progEl) progEl.innerText = `Saldo pendiente: ${fmtMoneda(saldo)} de ${fmtMoneda(d.monto)}`;
  if (mntEl) {
    mntEl.value = "";
    mntEl.placeholder = `Máx. ${fmtMoneda(saldo)}`;
  }

  if (ctaSel && typeof cargarCuentas === "function") {
    const cuentas = cargarCuentas().filter(c => c.tipo !== "credito");
    ctaSel.innerHTML = `<option value="">Sin descontar de cuenta</option>` + cuentas.map(c => `<option value="${c.id}">🏦 ${c.nombre} (${fmtMoneda(c.saldo || 0)})</option>`).join("");
  }

  const modal = document.getElementById("modalAbonarDeuda");
  if (modal) modal.style.display = "flex";
}

function cerrarModalAbonarDeuda() {
  const modal = document.getElementById("modalAbonarDeuda");
  if (modal) modal.style.display = "none";
  deudaAbonarId = null;
}

async function confirmarAbonoDeuda() {
  if (!deudaAbonarId) return;
  const mntEl = document.getElementById("abonarDeudaMonto");
  const ctaSel = document.getElementById("abonarDeudaCuentaSel");
  const regGastoChk = document.getElementById("abonarDeudaRegistrarGasto");
  const monto = parseFloat(mntEl ? mntEl.value : "0");

  if (!monto || monto <= 0) return toast(idioma === "es" ? "Ingresa un monto válido" : "Enter a valid amount", "warn");

  const deudas = typeof cargarDeudas === "function" ? cargarDeudas() : [];
  const d = deudas.find(x => x.id === deudaAbonarId);
  if (!d) return;

  const abonoCOP = typeof toCOP === "function" ? toCOP(monto) : monto;
  const saldoActual = typeof d.saldoPendiente === "number" ? d.saldoPendiente : d.monto;
  d.saldoPendiente = Math.max(0, saldoActual - abonoCOP);

  if (!Array.isArray(d.abonos)) d.abonos = [];
  d.abonos.push({ fecha: new Date().toISOString(), monto: abonoCOP });

  if (d.saldoPendiente <= 0) {
    d.pagada = true;
  }

  // Descontar de cuenta si aplica
  const cuentaId = ctaSel ? ctaSel.value : "";
  if (cuentaId && typeof cargarCuentas === "function") {
    try {
      const cuentas = cargarCuentas();
      const c = cuentas.find(x => String(x.id) === String(cuentaId));
      if (c && c.tipo !== "credito") {
        c.saldo = Math.max(0, (c.saldo || 0) - abonoCOP);
        if (typeof guardarCuentas === "function") guardarCuentas(cuentas);
        if (typeof renderCuentas === "function") renderCuentas();
      }
    } catch (e) {}
  }

  // Registrar como gasto en historial si está marcado
  if (regGastoChk && regGastoChk.checked) {
    const nuevoGasto = {
      id: Date.now(),
      fecha: new Date().toISOString(),
      monto: abonoCOP,
      categoria: "Deudas",
      nota: `Abono a deuda: ${d.nombre}`,
      esRecurrente: false
    };
    if (typeof gastos === "undefined" || !Array.isArray(gastos)) window.gastos = [];
    gastos.unshift(nuevoGasto);
    if (typeof guardar === "function") guardar();
    if (typeof mostrar === "function") mostrar();
  }

  guardarDeudas(deudas);
  cerrarModalAbonarDeuda();
  renderDeudas();

  if (typeof ganarXP === "function") ganarXP(30, "Abono a deuda");

  if (d.pagada) {
    toast(`🎉 ¡Victoria financiera! Liquidaste por completo: ${d.nombre}`, "success");
    if (typeof desbloquearMedalla === "function") desbloquearMedalla("sin_deudas");
  } else {
    toast(`Abono de ${fmtMoneda(abonoCOP)} aplicado a ${d.nombre} `, "success");
  }
}

function renderDeudas() {
  const cont = document.getElementById("listaDeudas");
  const res = document.getElementById("resumenDeudas");
  if (!cont) return;

  const deudas = typeof cargarDeudas === "function" ? cargarDeudas() : [];
  const plan = calcularPlanLibertadDeuda(deudas, extraPagoDeudaMensual, estrategiaDeudaActiva);

  const totalDebo = deudas
    .filter(d => (d.tipo === "debo" || d.tipo === "yo_debo" || !d.tipo) && !d.pagada)
    .reduce((s, d) => s + (typeof d.saldoPendiente === "number" ? d.saldoPendiente : d.monto), 0);

  const totalMeDeban = deudas
    .filter(d => (d.tipo === "medeban" || d.tipo === "me_deben") && !d.pagada)
    .reduce((s, d) => s + (typeof d.saldoPendiente === "number" ? d.saldoPendiente : d.monto), 0);

  if (res) {
    res.innerHTML = `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px;">
        <div class="stat-box" style="border:1px solid rgba(239,68,68,0.3);background:rgba(239,68,68,0.06);border-radius:16px;padding:12px;">
          <div class="stat-label" style="font-size:11px;color:#94a3b8;font-weight:700;">💸 Lo que debo</div>
          <div class="stat-value" style="color:#ef4444;font-size:18px;font-weight:900;margin-top:2px;">${fmtMoneda(totalDebo)}</div>
        </div>
        <div class="stat-box" style="border:1px solid rgba(34,197,94,0.3);background:rgba(34,197,94,0.06);border-radius:16px;padding:12px;">
          <div class="stat-label" style="font-size:11px;color:#94a3b8;font-weight:700;">🤝 Me deben</div>
          <div class="stat-value" style="color:var(--verde);font-size:18px;font-weight:900;margin-top:2px;">${fmtMoneda(totalMeDeban)}</div>
        </div>
      </div>

      <!-- ACELERADOR DE LIBERTAD FINANCIERA (POWER PAY) -->
      ${totalDebo > 0 ? `
        <div class="card" style="margin-bottom:14px;padding:16px;background:linear-gradient(135deg,#0d1527,#060c18);border:1px solid rgba(59,130,246,0.3);border-radius:20px;box-shadow:0 8px 24px rgba(0,0,0,0.3);">
          
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
            <div style="font-size:13px;font-weight:900;color:#fff;display:flex;align-items:center;gap:6px;">
              🚀 Acelerador de Libertad Financiera
            </div>
            <select onchange="cambiarEstrategiaDeuda(this.value)" style="width:auto;flex:1 1 200px;max-width:100%;font-size:11.5px;padding:7px 10px;margin:0;border-radius:10px;background:#131d33;color:#93c5fd;border:1px solid rgba(59,130,246,0.3);">
              <option value="avalancha" ${estrategiaDeudaActiva === "avalancha" ? "selected" : ""}>⚡ Avalancha (Menos Interés)</option>
              <option value="nieve" ${estrategiaDeudaActiva === "nieve" ? "selected" : ""}>❄️ Bola de Nieve (Victorias Rápidas)</option>
            </select>
          </div>

          <!-- SLIDER DE APORTE EXTRA (POWER PAY) -->
          <div style="margin-bottom:12px;background:rgba(255,255,255,0.03);padding:10px 12px;border-radius:12px;">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:4px;font-size:11.5px;margin-bottom:6px;">
              <span style="color:#cbd5e1;">Aporte Extra Mensual (Power Pay):</span>
              <strong id="extraPagoDeudaLabel" style="color:#38bdf8;font-size:13px;white-space:nowrap;">${fmtMoneda(extraPagoDeudaMensual)}</strong>
            </div>
            <input type="range" min="0" max="500000" step="25000" value="${extraPagoDeudaMensual}" oninput="cambiarExtraPagoDeuda(this.value)" style="width:100%;margin:0;accent-color:#38bdf8;cursor:pointer;">
          </div>

          <!-- RESULTADOS DEL PLAN -->
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:11.5px;">
            <div style="background:rgba(34,197,94,0.08);border:1px solid rgba(34,197,94,0.2);padding:8px 10px;border-radius:10px;">
              <div style="color:#94a3b8;font-size:10px;">🗓️ Libre de deudas en:</div>
              <div style="font-weight:900;color:#22c55e;font-size:12.5px;margin-top:2px;">${plan.fechaLibertad}</div>
              <div style="color:#64748b;font-size:10px;">(${plan.mesesEstimados} meses)</div>
            </div>

            <div style="background:rgba(234,179,8,0.08);border:1px solid rgba(234,179,8,0.2);padding:8px 10px;border-radius:10px;">
              <div style="color:#94a3b8;font-size:10px;">💰 Ahorro en intereses:</div>
              <div style="font-weight:900;color:#facc15;font-size:12.5px;margin-top:2px;">+ ${fmtMoneda(plan.ahorroIntereses)}</div>
              <div style="color:#64748b;font-size:10px;">(Aceleras ${plan.mesesAhorrados} meses)</div>
            </div>
          </div>

        </div>
      ` : ''}
    `;
  }

  if (!deudas.length) {
    cont.innerHTML = `<div class="empty">${idioma === "es" ? "Sin deudas registradas. ¡Estás en paz financiera! 🎉" : "No debts recorded. You're debt-free! 🎉"}</div>`;
    return;
  }

  // Ordenamiento según estrategia
  const listaOrdenada = [...deudas].sort((a, b) => {
    if (a.pagada !== b.pagada) return a.pagada ? 1 : -1;
    const esDeboA = (a.tipo === "debo" || a.tipo === "yo_debo" || !a.tipo);
    const esDeboB = (b.tipo === "debo" || b.tipo === "yo_debo" || !b.tipo);
    if (esDeboA !== esDeboB) return esDeboA ? -1 : 1;

    const saldoA = typeof a.saldoPendiente === "number" ? a.saldoPendiente : a.monto;
    const saldoB = typeof b.saldoPendiente === "number" ? b.saldoPendiente : b.monto;

    if (estrategiaDeudaActiva === "nieve") {
      return saldoA - saldoB;
    } else {
      return (b.tasaInteres || 0) - (a.tasaInteres || 0);
    }
  });

  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  let html = "";
  listaOrdenada.forEach((d, idx) => {
    const esDebo = (d.tipo === "debo" || d.tipo === "yo_debo" || !d.tipo);
    const saldo = typeof d.saldoPendiente === "number" ? d.saldoPendiente : d.monto;
    const totalOriginal = d.monto || saldo;
    const pagadoPct = totalOriginal > 0 ? Math.min(100, Math.round(((totalOriginal - saldo) / totalOriginal) * 100)) : 0;

    let venceStr = "";
    if (d.vence && !d.pagada) {
      const vf = new Date(d.vence + "T12:00:00");
      vf.setHours(0, 0, 0, 0);
      const diffDias = Math.ceil((vf - hoy) / 86400000);
      if (diffDias === 0) venceStr = `<span style="color:#ef4444;font-size:10.5px;font-weight:800;"> · ⚠️ Vence Hoy</span>`;
      else if (diffDias < 0) venceStr = `<span style="color:#ef4444;font-size:10.5px;font-weight:800;"> · ⚠️ Vencida (${Math.abs(diffDias)}d)</span>`;
      else venceStr = `<span style="color:#94a3b8;font-size:10.5px;"> · Vence: ${vf.toLocaleDateString(T("locale"), { day: "numeric", month: "short" })}</span>`;
    }

    const prioridadBadge = (!d.pagada && esDebo && idx === 0) ? `<span style="display:inline-flex;align-items:center;gap:3px;white-space:nowrap;font-size:9.5px;background:rgba(234,179,8,0.18);color:#facc15;padding:2px 7px;border-radius:6px;font-weight:900;border:1px solid rgba(234,179,8,0.4);">🔥 PRIORIDAD #1</span>` : "";

    html += `
      <div class="deuda-item" style="display:flex;flex-direction:column;align-items:stretch;gap:8px;background:rgba(255,255,255,0.03);border:1px solid ${d.pagada ? 'rgba(34,197,94,0.25)' : 'rgba(255,255,255,0.07)'};border-radius:16px;padding:14px;margin-bottom:10px;${d.pagada ? 'opacity:0.55;' : ''}">
        
        <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;width:100%;">
          <div style="display:flex;align-items:flex-start;gap:10px;flex:1;min-width:0;">
            <div style="width:36px;height:36px;flex-shrink:0;border-radius:10px;background:${esDebo ? 'rgba(239,68,68,0.12)' : 'rgba(34,197,94,0.12)'};display:flex;align-items:center;justify-content:center;font-size:18px;">
              ${esDebo ? '😬' : '🤝'}
            </div>
            <div style="flex:1;min-width:0;">
              <div style="font-weight:800;font-size:13.5px;color:var(--text);display:flex;align-items:center;flex-wrap:wrap;gap:6px;word-break:break-word;">
                <span>${d.nombre}</span> ${prioridadBadge}
              </div>
              <div style="font-size:11px;color:var(--muted);margin-top:3px;line-height:1.35;word-break:break-word;">
                ${d.desc || (esDebo ? "Préstamo / Tarjeta" : "Dinero prestado")}${d.tasaInteres ? ` · Tasa: ${d.tasaInteres}% E.M.` : ''}${venceStr}
              </div>
            </div>
          </div>

          <div style="text-align:right;flex-shrink:0;white-space:nowrap;">
            <div class="deuda-monto" style="font-weight:900;font-size:15px;color:${esDebo ? '#ef4444' : '#22c55e'};">
              ${fmtMoneda(saldo)}
            </div>
            ${saldo < totalOriginal ? `<div style="font-size:10px;color:#64748b;">Inicial: ${fmtMoneda(totalOriginal)}</div>` : ''}
          </div>
        </div>

        <!-- BARRA DE PROGRESO DE PAGO -->
        ${!d.pagada && saldo < totalOriginal ? `
          <div style="width:100%;">
            <div style="display:flex;justify-content:space-between;font-size:10.5px;margin-bottom:4px;color:#cbd5e1;">
              <span>Progreso de liquidación:</span>
              <strong style="color:var(--verde);">${pagadoPct}%</strong>
            </div>
            <div style="width:100%;height:5px;background:rgba(255,255,255,0.08);border-radius:4px;overflow:hidden;">
              <div style="width:${pagadoPct}%;height:100%;background:linear-gradient(90deg,#22c55e,#06b6d4);border-radius:4px;"></div>
            </div>
          </div>
        ` : ''}

        <!-- ACCIONES DE DEUDA -->
        <div style="display:flex;gap:8px;align-items:center;width:100%;padding-top:8px;border-top:1px solid rgba(255,255,255,0.06);margin-top:2px;">
          ${!d.pagada ? `
            <button onclick="abrirModalAbonarDeuda(${d.id})" class="btn-primary" style="flex:1;width:auto;min-height:38px;margin:0;padding:8px 12px;font-size:12px;font-weight:800;border-radius:10px;background:linear-gradient(135deg,#22c55e,#16a34a);color:#022c16;">
              Abonar
            </button>
          ` : ''}
          <button onclick="marcarPagada(${d.id})" class="btn-gris" style="flex:1;width:auto;min-height:38px;margin:0;padding:8px 12px;font-size:12px;font-weight:700;border-radius:10px;" title="${d.pagada ? 'Reabrir deuda' : 'Marcar como 100% saldada'}">
            ${d.pagada ? '↩️ Reabrir' : '✓ Liquidar'}
          </button>
          <button onclick="eliminarDeuda(${d.id})" class="btn-gris card-icon-btn" style="color:#ef4444;border-color:rgba(239,68,68,0.28);" title="Eliminar">
            🗑️
          </button>
        </div>

      </div>
    `;
  });

  cont.innerHTML = html;
}

// ── PATRIMONIO NETO CONSOLIDADO & FLUJO DE CAJA ─────────────────────────
function cargarActivos() {
  return JSON.parse(localStorage.getItem(claveP("activos")) || "[]");
}
function guardarActivos(a) {
  localStorage.setItem(claveP("activos"), JSON.stringify(a));
  if (typeof window.notificarCambioYBackupDrive === "function") {
    window.notificarCambioYBackupDrive();
  }
}
function cargarIngresos() {
  return JSON.parse(localStorage.getItem(claveP("ingresosFijos")) || "[]");
}
function guardarIngresos(i) {
  localStorage.setItem(claveP("ingresosFijos"), JSON.stringify(i));
  if (typeof window.notificarCambioYBackupDrive === "function") {
    window.notificarCambioYBackupDrive();
  }
}

function agregarActivo() {
  const nombre = document.getElementById("activoNombre").value.trim();
  const monto = parseFloat(document.getElementById("activoMonto").value);
  const tipo = document.getElementById("activoTipo").value;
  if (!nombre) return toast(idioma === "es" ? "Escribe un nombre" : "Enter a name", "warn");
  if (!monto || monto <= 0) return toast(T("tMontoMal"), "warn");
  const activos = cargarActivos();
  activos.push({ id: Date.now(), nombre, monto: typeof toCOP === "function" ? toCOP(monto) : monto, tipo });
  guardarActivos(activos);
  document.getElementById("activoNombre").value = "";
  document.getElementById("activoMonto").value = "";
  renderFinanzas();
  toast(idioma === "es" ? "Activo agregado " : "Asset added ");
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
  let mensual = typeof toCOP === "function" ? toCOP(monto) : monto;
  if (frecuencia === "quincenal") mensual = mensual * 2;
  if (frecuencia === "semanal") mensual = mensual * 4.33;
  ingresos.push({ id: Date.now(), nombre, monto: typeof toCOP === "function" ? toCOP(monto) : monto, mensual, frecuencia });
  guardarIngresos(ingresos);
  document.getElementById("ingresoNombre").value = "";
  document.getElementById("ingresoMonto").value = "";
  renderFinanzas();
  toast(idioma === "es" ? "Ingreso agregado " : "Income added ");
}

function eliminarIngreso(id) {
  guardarIngresos(cargarIngresos().filter(i => i.id !== id));
  renderFinanzas();
}

function calcularValorNeto() {
  const activos = cargarActivos();
  const cuentas = typeof cargarCuentas === "function" ? cargarCuentas() : [];
  const deudas = typeof cargarDeudas === "function" ? cargarDeudas().filter(d => !d.pagada && (d.tipo === "debo" || d.tipo === "yo_debo" || !d.tipo)) : [];

  let totalActivos = activos.reduce((s, a) => s + a.monto, 0);
  let totalPasivos = deudas.reduce((s, d) => s + (typeof d.saldoPendiente === "number" ? d.saldoPendiente : d.monto), 0);

  cuentas.forEach(c => {
    const mon = c.moneda || "COP";
    if (c.tipo === "credito") {
      totalPasivos += (typeof convertirACOP === "function" ? convertirACOP(c.deudaActual || 0, mon) : (c.deudaActual || 0));
    } else {
      totalActivos += (typeof convertirACOP === "function" ? convertirACOP(c.saldo || 0, mon) : (c.saldo || 0));
    }
  });

  return { totalActivos, totalPasivos, neto: totalActivos - totalPasivos };
}

function renderFinanzas() {
  // 1. Calcular Valor Neto (Activos y Cuentas vs Pasivos y Deudas)
  const netData = calcularValorNeto();
  const valNetoEl = document.getElementById("fnValorNetoAmount");
  const subNetoEl = document.getElementById("fnValorNetoSub");
  const totActEl = document.getElementById("fnTotalActivos");
  const totPasEl = document.getElementById("fnTotalPasivos");

  if (valNetoEl) valNetoEl.innerText = fmtMoneda(netData.neto);
  if (totActEl) totActEl.innerText = fmtMoneda(netData.totalActivos);
  if (totPasEl) totPasEl.innerText = fmtMoneda(netData.totalPasivos);
  if (subNetoEl) {
    subNetoEl.innerText = netData.neto >= 0
      ? (typeof idioma !== "undefined" && idioma === "es" ? "Patrimonio en balance positivo 📈" : "Positive net worth 📈")
      : (typeof idioma !== "undefined" && idioma === "es" ? "Pasivos superan activos temporales ⚠️" : "Liabilities exceed assets ⚠️");
  }

  // 2. Renderizar Lista de Activos
  const listActEl = document.getElementById("listaActivos");
  if (listActEl) {
    const activos = cargarActivos();
    const cuentas = typeof cargarCuentas === "function" ? cargarCuentas().filter(c => c.tipo !== "credito") : [];
    
    if (!activos.length && !cuentas.length) {
      listActEl.innerHTML = `<div class="empty">${typeof idioma !== "undefined" && idioma === "es" ? "Sin activos registrados aún." : "No assets recorded yet."}</div>`;
    } else {
      let htmlActivos = "";
      const icoFn = typeof window.svgIcon === "function"
        ? window.svgIcon
        : () => '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/></svg>';
      // Cuentas vinculadas
      cuentas.forEach(c => {
        const mon = c.moneda || "COP";
        const montoCOP = typeof convertirACOP === "function" ? convertirACOP(c.saldo || 0, mon) : (c.saldo || 0);
        const icoCta = c.tipo === "billetera" ? icoFn("wallet", 17) : c.tipo === "efectivo" ? icoFn("dollar", 17) : icoFn("bank", 17);
        htmlActivos += `
          <div class="activo-item" style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.07);border-radius:14px;padding:10px 14px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;gap:10px;box-sizing:border-box;min-width:0;">
            <div style="display:flex;align-items:center;gap:10px;flex:1;min-width:0;">
              <span style="width:34px;height:34px;border-radius:10px;background:rgba(16,185,129,0.10);border:1px solid rgba(16,185,129,0.24);color:var(--verde);display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;">${icoCta}</span>
              <div style="flex:1;min-width:0;">
                <strong style="color:var(--text);font-size:13px;display:block;word-break:break-word;">${c.nombre}</strong>
                <div style="font-size:11px;color:var(--muted);">Cuenta vinculada (${c.tipo})</div>
              </div>
            </div>
            <div style="text-align:right;flex-shrink:0;white-space:nowrap;">
              <div style="font-weight:900;color:var(--verde);font-size:14px;font-variant-numeric:tabular-nums;">${fmtMoneda(montoCOP)}</div>
              ${mon !== 'COP' ? `<div style="font-size:10px;color:#64748b;">${c.saldo} ${mon}</div>` : ''}
            </div>
          </div>
        `;
      });
      // Activos manuales
      activos.forEach(a => {
        const icoAct = a.tipo === "inversion" ? icoFn("trending-up", 17) : a.tipo === "efectivo" ? icoFn("dollar", 17) : icoFn("bank", 17);
        htmlActivos += `
          <div class="activo-item" style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.07);border-radius:14px;padding:10px 14px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;gap:10px;box-sizing:border-box;min-width:0;">
            <div style="display:flex;align-items:center;gap:10px;flex:1;min-width:0;">
              <span style="width:34px;height:34px;border-radius:10px;background:rgba(59,130,246,0.10);border:1px solid rgba(59,130,246,0.24);color:#60a5fa;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;">${icoAct}</span>
              <div style="flex:1;min-width:0;">
                <strong style="color:var(--text);font-size:13px;display:block;word-break:break-word;">${a.nombre}</strong>
                <div style="font-size:11px;color:var(--muted);text-transform:capitalize;">${a.tipo}</div>
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;white-space:nowrap;">
              <strong style="font-weight:900;color:var(--verde);font-size:14px;font-variant-numeric:tabular-nums;">${fmtMoneda(a.monto)}</strong>
              <button onclick="eliminarActivo(${a.id})" class="btn-gris card-icon-btn" style="color:#ef4444;border-color:rgba(239,68,68,0.28);" title="Eliminar" aria-label="Eliminar activo">${icoFn("trash", 15)}</button>
            </div>
          </div>
        `;
      });
      listActEl.innerHTML = htmlActivos;
    }
  }

  // 3. Renderizar Lista de Ingresos Fijos
  const listIngEl = document.getElementById("listaIngresos");
  const icoVector = typeof window.svgIcon === "function"
    ? window.svgIcon
    : () => '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/></svg>';
  if (listIngEl) {
    const ingresos = cargarIngresos();
    if (!ingresos.length) {
      listIngEl.innerHTML = `<div class="empty">${typeof idioma !== "undefined" && idioma === "es" ? "Sin fuentes de ingreso registradas." : "No income sources recorded."}</div>`;
    } else {
      let htmlIng = "";
      ingresos.forEach(i => {
        htmlIng += `
          <div class="ingreso-item" style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.07);border-radius:14px;padding:10px 14px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;gap:10px;box-sizing:border-box;min-width:0;">
            <div style="display:flex;align-items:center;gap:10px;flex:1;min-width:0;">
              <span style="width:34px;height:34px;border-radius:10px;background:rgba(56,189,248,0.10);border:1px solid rgba(56,189,248,0.25);color:#38bdf8;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;">${icoVector("dollar", 17)}</span>
              <div style="flex:1;min-width:0;">
                <strong style="color:var(--text);font-size:13px;display:block;word-break:break-word;">${i.nombre}</strong>
                <div style="font-size:11px;color:var(--muted);text-transform:capitalize;">${i.frecuencia} (${fmtMoneda(i.mensual)}/mes)</div>
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;white-space:nowrap;">
              <strong style="font-weight:900;color:#38bdf8;font-size:14px;font-variant-numeric:tabular-nums;">${fmtMoneda(i.monto)}</strong>
              <button onclick="eliminarIngreso(${i.id})" class="btn-gris card-icon-btn" style="color:#ef4444;border-color:rgba(239,68,68,0.28);" title="Eliminar" aria-label="Eliminar ingreso">${icoVector("trash", 15)}</button>
            </div>
          </div>
        `;
      });
      listIngEl.innerHTML = htmlIng;
    }
  }

  // 4. Renderizar Flujo de Caja
  const flujoGrid = document.getElementById("flujoResumenGrid");
  const flujoProy = document.getElementById("flujoProyeccion");

  const ingresos = cargarIngresos();
  const ingMensual = ingresos.reduce((s, i) => s + (i.mensual || 0), 0) || (window.meta?.ingreso || 0);

  const ahora = new Date();
  const gastosMesActual = (Array.isArray(window.gastos) ? window.gastos : []).filter(g => {
    const f = new Date(g.fecha);
    return f.getMonth() === ahora.getMonth() && f.getFullYear() === ahora.getFullYear();
  }).reduce((s, g) => s + (g.monto || 0), 0);

  const flujoNeto = ingMensual - gastosMesActual;
  const tasaRet = ingMensual > 0 ? Math.round((flujoNeto / ingMensual) * 100) : 0;

  if (flujoGrid) {
    flujoGrid.innerHTML = `
      <div class="flujo-card flujo-card-ingreso">
        <div class="flujo-card-label">INGRESO MENSUAL</div>
        <div class="flujo-card-monto" style="color:#22c55e;">${fmtMoneda(ingMensual)}</div>
      </div>
      <div class="flujo-card flujo-card-gasto">
        <div class="flujo-card-label">GASTO MENSUAL</div>
        <div class="flujo-card-monto" style="color:#ef4444;">${fmtMoneda(gastosMesActual)}</div>
      </div>
      <div class="flujo-card flujo-card-superavit">
        <div class="flujo-superavit-col">
          <div class="flujo-card-label">SUPERÁVIT / FLUJO NETO</div>
          <div class="flujo-card-monto" style="color:${flujoNeto >= 0 ? '#38bdf8' : '#ef4444'};">${flujoNeto >= 0 ? '+' : ''}${fmtMoneda(flujoNeto)}</div>
        </div>
        <div class="flujo-superavit-col flujo-superavit-right">
          <div class="flujo-card-label">TASA RETENCIÓN</div>
          <div class="flujo-card-monto" style="color:${tasaRet >= 20 ? '#22c55e' : '#facc15'};">${tasaRet}%</div>
        </div>
      </div>
    `;
  }

  if (flujoProy) {
    const proyAnual = flujoNeto * 12;
    flujoProy.innerHTML = `
      <div class="flujo-proyeccion-banner">
        <span class="flujo-proyeccion-icon">${icoVector("sparkles", 16)}</span>
        <div style="min-width:0;flex:1;">Proyección de ahorro anual al ritmo actual: <strong style="color:${proyAnual >= 0 ? '#22c55e' : '#ef4444'};font-size:12.5px;white-space:nowrap;font-variant-numeric:tabular-nums;">${fmtMoneda(proyAnual)}</strong></div>
      </div>
    `;
  }

  if (typeof renderPatrimonioNeto === "function") {
    try { renderPatrimonioNeto(); } catch(e) {}
  }
}

window.renderFinanzas = renderFinanzas;
window.cargarMetas = cargarMetas;
window.guardarMetas = guardarMetas;
window.selMetaEmoji = selMetaEmoji;
window.agregarMetaAhorro = agregarMetaAhorro;
window.eliminarMetaAhorro = eliminarMetaAhorro;
window.abrirModalAbonar = abrirModalAbonar;
window.cerrarModalAbonar = cerrarModalAbonar;
window.confirmarAbono = confirmarAbono;
window.renderMetasAhorro = renderMetasAhorro;
window.renderMetas = renderMetasAhorro;

window.cambiarEstrategiaDeuda = cambiarEstrategiaDeuda;
window.cambiarExtraPagoDeuda = cambiarExtraPagoDeuda;
window.calcularPlanLibertadDeuda = calcularPlanLibertadDeuda;
window.abrirModalAbonarDeuda = abrirModalAbonarDeuda;
window.cerrarModalAbonarDeuda = cerrarModalAbonarDeuda;
window.confirmarAbonoDeuda = confirmarAbonoDeuda;
window.renderDeudas = renderDeudas;
window.calcularValorNeto = calcularValorNeto;
window.cargarActivos = cargarActivos;
window.guardarActivos = guardarActivos;
window.agregarActivo = agregarActivo;
window.eliminarActivo = eliminarActivo;
window.cargarIngresos = cargarIngresos;
window.guardarIngresos = guardarIngresos;
window.agregarIngreso = agregarIngreso;
window.eliminarIngreso = eliminarIngreso;

