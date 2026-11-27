// ══════════════════════════════════════════════════════════════════════════
// NOVYRA ADVANCED BUDGETING, FREELANCER BUFFER & 50/30/20 RULE ENGINE V4.4
// Semáforo Dinámico, Gasto Diario Permitido, Modo Freelancer & Fondo de Estabilización
// ══════════════════════════════════════════════════════════════════════════

const CLASIFICACION_50_30_20 = {
  necesidades: ["Comida", "Alimentación", "Supermercado", "Vivienda", "Arriendo", "Servicios", "Luz", "Agua", "Gas", "Transporte", "Gasolina", "Salud", "Farmacia", "Educación", "Mascotas", "Ajustes"],
  deseos: ["Salidas", "Restaurantes", "Bares", "Entretenimiento", "Cine", "Compras", "Ropa", "Suscripciones", "Streaming", "Viajes", "Vacaciones", "Hobbies", "Belleza", "Gimnasio"],
  ahorro: ["Ahorro", "Inversión", "Fondo de Emergencia", "Alcancía", "Metas", "Cripto", "Acciones", "Pago Deuda", "Amortización", "Fondo Estabilización"]
};

function clasificarCategoria(cat) {
  const norm = (cat || "").toLowerCase().trim();
  for (const item of CLASIFICACION_50_30_20.necesidades) {
    if (norm.includes(item.toLowerCase())) return "necesidades";
  }
  for (const item of CLASIFICACION_50_30_20.deseos) {
    if (norm.includes(item.toLowerCase())) return "deseos";
  }
  for (const item of CLASIFICACION_50_30_20.ahorro) {
    if (norm.includes(item.toLowerCase())) return "ahorro";
  }
  return "necesidades"; // Por defecto
}

// ── Gestión del Fondo de Estabilización (Modo Freelancer / Ingreso Irregular) ──
function cargarConfigFreelancer() {
  const key = typeof claveP === "function" ? claveP("freelancer_buffer") : "novyra_freelancer_buffer";
  const raw = localStorage.getItem(key);
  if (!raw) return { activo: false, sueldoBase: 0, fondoSaldo: 0 };
  try {
    return JSON.parse(raw);
  } catch (e) {
    return { activo: false, sueldoBase: 0, fondoSaldo: 0 };
  }
}

function guardarConfigFreelancer(cfg) {
  const key = typeof claveP === "function" ? claveP("freelancer_buffer") : "novyra_freelancer_buffer";
  localStorage.setItem(key, JSON.stringify(cfg));
  if (typeof window.notificarCambioYBackupDrive === "function") {
    window.notificarCambioYBackupDrive();
  }
}

// ── Rollovers Mensuales por Categoría (Estilo Copilot Money & Monarch) ──
function cargarRolloversPresupuesto() {
  const key = typeof claveP === "function" ? claveP("presupuesto_rollover") : "novyra_presupuesto_rollover";
  try {
    return JSON.parse(localStorage.getItem(key) || "{}");
  } catch (e) {
    return {};
  }
}

function toggleRolloverCategoria(cat) {
  if (!cat) return;
  const key = typeof claveP === "function" ? claveP("presupuesto_rollover") : "novyra_presupuesto_rollover";
  const cfg = cargarRolloversPresupuesto();
  cfg[cat] = !cfg[cat];
  localStorage.setItem(key, JSON.stringify(cfg));
  if (typeof window.notificarCambioYBackupDrive === "function") {
    window.notificarCambioYBackupDrive();
  }
  renderPresupuestoAvanzado();
  if (typeof toast === "function") {
    const isEn = (typeof idioma !== "undefined" ? idioma : "es") === "en";
    toast(cfg[cat]
      ? (isEn ? `↻ Monthly rollover enabled for ${cat}` : `↻ Rollover mensual activado en ${cat}`)
      : (isEn ? `Rollover disabled for ${cat}` : `Rollover desactivado en ${cat}`), "info");
  }
}
window.toggleRolloverCategoria = toggleRolloverCategoria;

function calcularRolloverMesAnterior(cat, limiteBase) {
  if (!limiteBase || limiteBase <= 0) return 0;
  const hoy = new Date();
  const mesAnt = hoy.getMonth() === 0 ? 11 : hoy.getMonth() - 1;
  const anioAnt = hoy.getMonth() === 0 ? hoy.getFullYear() - 1 : hoy.getFullYear();
  const lista = typeof gastos !== "undefined" && Array.isArray(gastos) ? gastos : [];
  let tuvoActividadMesAnt = false;
  let gastadoAnt = 0;
  lista.forEach(g => {
    const f = typeof parseFechaLocal === "function" ? parseFechaLocal(g.fecha) : new Date(g.fecha);
    if (f.getMonth() === mesAnt && f.getFullYear() === anioAnt) {
      tuvoActividadMesAnt = true;
      if (g.categoria === cat) gastadoAnt += Number(g.monto) || 0;
    }
  });
  if (!tuvoActividadMesAnt) return 0;
  return Math.round(limiteBase - gastadoAnt);
}

function calcularDesglose50_30_20() {
  const hoy = new Date();
  const mes = mesHoy();
  const anio = anioHoy();

  let gastosMes = typeof gastos !== "undefined" ? gastos.filter(g => {
    const f = new Date(g.fecha);
    return f.getMonth() === mes && f.getFullYear() === anio;
  }) : [];

  let totalNecesidades = 0;
  let totalDeseos = 0;
  let totalAhorro = 0;
  let totalGastado = 0;

  gastosMes.forEach(g => {
    const tipo = clasificarCategoria(g.categoria);
    totalGastado += Number(g.monto || 0);
    if (tipo === "necesidades") totalNecesidades += Number(g.monto || 0);
    else if (tipo === "deseos") totalDeseos += Number(g.monto || 0);
    else if (tipo === "ahorro") totalAhorro += Number(g.monto || 0);
  });

  const flCfg = cargarConfigFreelancer();
  let ingresoReal = (typeof meta !== "undefined" && meta.ingreso > 0) ? meta.ingreso : Math.max(totalGastado, 1);
  let ingresoBase = ingresoReal;
  let excedenteBuffer = 0;
  let deficitAmortiguado = 0;

  // Lógica del Modo Freelancer: Sueldo Base vs Excedentes / Déficit
  if (flCfg.activo && flCfg.sueldoBase > 0) {
    ingresoBase = flCfg.sueldoBase;
    if (ingresoReal > flCfg.sueldoBase) {
      excedenteBuffer = ingresoReal - flCfg.sueldoBase;
    } else if (ingresoReal < flCfg.sueldoBase) {
      const faltante = flCfg.sueldoBase - ingresoReal;
      deficitAmortiguado = Math.min(flCfg.fondoSaldo, faltante);
    }
  }

  const pctNecesidades = Math.round((totalNecesidades / ingresoBase) * 100);
  const pctDeseos = Math.round((totalDeseos / ingresoBase) * 100);
  const pctAhorro = Math.round((totalAhorro / ingresoBase) * 100);

  return {
    ingresoBase,
    ingresoReal,
    flCfg,
    excedenteBuffer,
    deficitAmortiguado,
    totalGastado,
    totalNecesidades,
    pctNecesidades,
    totalDeseos,
    pctDeseos,
    totalAhorro,
    pctAhorro
  };
}

function renderPresupuestoAvanzado() {
  const cont = document.getElementById("listaPres");
  const box5030 = document.getElementById("resumen5030Box");
  if (!cont) return;

  const pc = typeof porCatMes === "function" ? porCatMes() : {};
  const cats = typeof categorias !== "undefined" ? categorias : [];
  const pres = typeof presupuesto !== "undefined" ? presupuesto : {};

  // Renderizar 50/30/20 y Tarjeta de Modo Freelancer
  if (box5030) {
    const des = calcularDesglose50_30_20();
    const colNec = des.pctNecesidades <= 50 ? "var(--verde)" : "#ef4444";
    const colDes = des.pctDeseos <= 30 ? "var(--teal)" : "#ef4444";
    const colAho = des.pctAhorro >= 20 ? "#3b82f6" : "#eab308";

    box5030.innerHTML = `
      <div class="card" style="margin-bottom:14px;padding:14px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);border-radius:18px;">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">
          <div style="font-size:13px;font-weight:800;display:flex;align-items:center;gap:6px;">
            <span>Regla 50 / 30 / 20</span>
            ${des.flCfg.activo ? `<span style="font-size:10px;padding:2px 8px;border-radius:8px;background:rgba(168,85,247,0.2);color:#c084fc;font-weight:800;">Modo Freelancer </span>` : ''}
          </div>
          <button onclick="abrirModalConfigFreelancer()" class="btn-sm btn-gris" style="margin:0;padding:4px 8px;font-size:10.5px;border-radius:8px;">
            ${des.flCfg.activo ? 'Configurar Buffer' : 'Activar Modo Freelancer'}
          </button>
        </div>

        ${des.flCfg.activo ? `
          <div style="background:rgba(168,85,247,0.08);border:1px solid rgba(168,85,247,0.25);border-radius:12px;padding:10px 12px;margin-bottom:12px;font-size:11.5px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
              <span style="color:#e9d5ff;font-weight:700;">Fondo de Estabilización Acumulado:</span>
              <strong style="color:var(--verde);font-size:13px;">${fmtMoneda(des.flCfg.fondoSaldo)}</strong>
            </div>
            <div style="font-size:10.5px;color:var(--muted);">
              Sueldo Base Presupuestal: <strong>${fmtMoneda(des.flCfg.sueldoBase)}</strong> · 
              Cobertura: <strong>${des.flCfg.sueldoBase > 0 ? (des.flCfg.fondoSaldo / des.flCfg.sueldoBase).toFixed(1) : 0} meses</strong> de amortiguación
            </div>
            ${des.excedenteBuffer > 0 ? `
              <div style="margin-top:6px;font-size:11px;color:#38bdf8;font-weight:700;">
                ¡Mes extraordinario! Tienes un excedente de +${fmtMoneda(des.excedenteBuffer)} listo para enviar a tu colchón en lugar de inflar gastos innecesarios.
              </div>
            ` : ''}
          </div>
        ` : ''}

        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;text-align:center;margin-bottom:10px;">
          <div style="background:rgba(255,255,255,0.02);padding:8px;border-radius:12px;border:1px solid rgba(255,255,255,0.04);">
            <div style="font-size:10px;color:var(--muted);font-weight:700;">Necesidades (50%)</div>
            <div style="font-size:14px;font-weight:900;color:${colNec};">${des.pctNecesidades}%</div>
            <div style="font-size:10px;color:var(--hint);">${fmtMoneda(des.totalNecesidades)}</div>
          </div>
          <div style="background:rgba(255,255,255,0.02);padding:8px;border-radius:12px;border:1px solid rgba(255,255,255,0.04);">
            <div style="font-size:10px;color:var(--muted);font-weight:700;">🎉 Deseos (30%)</div>
            <div style="font-size:14px;font-weight:900;color:${colDes};">${des.pctDeseos}%</div>
            <div style="font-size:10px;color:var(--hint);">${fmtMoneda(des.totalDeseos)}</div>
          </div>
          <div style="background:rgba(255,255,255,0.02);padding:8px;border-radius:12px;border:1px solid rgba(255,255,255,0.04);">
            <div style="font-size:10px;color:var(--muted);font-weight:700;"> Ahorro (20%)</div>
            <div style="font-size:14px;font-weight:900;color:${colAho};">${des.pctAhorro}%</div>
            <div style="font-size:10px;color:var(--hint);">${fmtMoneda(des.totalAhorro)}</div>
          </div>
        </div>

        <div style="width:100%;height:8px;background:rgba(255,255,255,0.06);border-radius:6px;overflow:hidden;display:flex;">
          <div style="width:${Math.min(100, des.pctNecesidades)}%;background:#22c55e;" title="Necesidades"></div>
          <div style="width:${Math.min(100, des.pctDeseos)}%;background:#06b6d4;" title="Deseos"></div>
          <div style="width:${Math.min(100, des.pctAhorro)}%;background:#a855f7;" title="Ahorro"></div>
        </div>
      </div>
    `;
  }

  // Días restantes en el mes para el cálculo de gasto diario permitido y curva de velocidad (Pacing)
  const hoy = new Date();
  const ultimoDiaMes = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0).getDate();
  const diasRestantesMes = Math.max(1, ultimoDiaMes - hoy.getDate() + 1);
  const pctMesTranscurrido = Math.round((hoy.getDate() / ultimoDiaMes) * 100);
  const rollovers = cargarRolloversPresupuesto();
  const isEn = (typeof idioma !== "undefined" ? idioma : "es") === "en";

  let tiene = false;
  let html = "";

  cats.forEach(cat => {
    if (!pres[cat]) return;
    tiene = true;
    const limBase = Number(pres[cat]) || 0;
    const rolloverOn = !!rollovers[cat];
    const deltaRollover = rolloverOn ? calcularRolloverMesAnterior(cat, limBase) : 0;
    const lim = Math.max(1, limBase + deltaRollover);
    const gas = pc[cat] || 0;
    const pctReal = (gas / lim) * 100;
    const pct = Math.min(pctReal, 100);
    const restante = Math.max(0, lim - gas);
    const gastoDiarioPermitido = Math.round(restante / diasRestantesMes);
    const desvioVelocidad = Math.round(pctReal - pctMesTranscurrido);

    // Semáforo dinámico
    let col = pct < 70 ? "#22c55e" : pct < 90 ? "#f59e0b" : "#ef4444";
    let estadoTexto = pct >= 100
      ? (isEn ? "🔴 Limit Exceeded" : "🔴 Límite Superado")
      : pct >= 90
        ? (isEn ? "⚠️ Near Limit" : "⚠️ Cerca del Límite")
        : pct >= 70
          ? (isEn ? "🟡 Caution Pace" : "🟡 Ritmo de Precaución")
          : (isEn ? "🟢 Safe Pace" : "🟢 Ritmo Seguro");

    const pacingBadge = desvioVelocidad > 12
      ? `<span style="color:#f59e0b;font-size:10px;font-weight:700;">⚡ +${desvioVelocidad}% ${isEn ? "ahead of month" : "sobre ritmo del mes"}</span>`
      : `<span style="color:#38bdf8;font-size:10px;font-weight:700;">🛡️ ${isEn ? "Controlled velocity" : "Velocidad controlada"}</span>`;

    const catEsc = String(cat).replace(/'/g, "\\'");

    html += `
      <div class="presup-item" style="background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.05);padding:12px 14px;border-radius:14px;margin-bottom:10px;">
        <div class="presup-header" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:6px;">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span class="presup-nombre" style="font-weight:800;font-size:13px;">${cat}</span>
            <button type="button" class="btn-sm btn-gris" onclick="toggleRolloverCategoria('${catEsc}')" style="padding:2px 7px;font-size:9.5px;margin:0;border-radius:999px;${rolloverOn ? 'color:var(--verde);border-color:rgba(16,185,129,0.45);background:rgba(16,185,129,0.12);' : 'color:var(--muted);'}" title="${isEn ? 'Carry over unspent balance from last month' : 'Acumular saldo sobrante del mes anterior'}">
              ↻ Rollover ${rolloverOn ? "ON" : "OFF"}
            </button>
          </div>
          <span class="presup-montos" style="font-weight:800;font-size:13px;color:var(--text);white-space:nowrap;">${fmtMoneda(gas)} / ${fmtMoneda(lim)}</span>
        </div>
        ${rolloverOn && deltaRollover !== 0 ? `<div style="font-size:10px;color:${deltaRollover > 0 ? 'var(--verde)' : '#f87171'};margin-bottom:5px;">${deltaRollover > 0 ? `+${fmtMoneda(deltaRollover)} ${isEn ? 'carried over from last month' : 'acumulado del mes anterior'}` : `${fmtMoneda(deltaRollover)} ${isEn ? 'adjusted from last month' : 'ajustado del mes anterior'}`}</div>` : ""}
        <div class="barra-bg" style="position:relative;height:8px;background:rgba(255,255,255,0.06);border-radius:6px;overflow:hidden;margin-bottom:6px;">
          <div class="barra-fill" style="width:${pct}%;background:${col};height:100%;border-radius:6px;"></div>
          <div style="position:absolute;top:0;bottom:0;left:${Math.min(99, pctMesTranscurrido)}%;width:2px;background:rgba(255,255,255,0.5);" title="${isEn ? 'Today marker' : 'Día actual del mes'}"></div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;font-size:11px;color:var(--muted);">
          <span style="color:${col};font-weight:700;">${estadoTexto} (${Math.round(pctReal)}%)</span>
          ${restante > 0 ? `<span>💡 ${isEn ? 'Safe:' : 'Gasto seguro:'} <strong>${fmtMoneda(gastoDiarioPermitido)}/${isEn ? 'day' : 'día'}</strong></span>` : `<span style="color:#ef4444;font-weight:700;">${isEn ? 'Exceeded by' : 'Excedido por'} ${fmtMoneda(gas - lim)}</span>`}
        </div>
        <div style="margin-top:4px;">${pacingBadge}</div>
      </div>
    `;
  });

  if (!tiene) {
    html = `<p style="color:var(--hint);font-size:13px;">No has configurado límites por categoría. Añade uno abajo para empezar a proteger tu dinero.</p>`;
  }

  cont.innerHTML = html;
}

// ── Modal de Configuración Modo Freelancer & Buffer ────────────────────
function abrirModalConfigFreelancer() {
  let modal = document.getElementById("modalConfigFreelancer");
  if (!modal) {
    const div = document.createElement("div");
    div.id = "modalConfigFreelancer";
    div.className = "modal-overlay";
    div.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.85);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);z-index:999999;display:none;align-items:center;justify-content:center;padding:16px;";
    document.body.appendChild(div);
    modal = div;
  }

  const cfg = cargarConfigFreelancer();
  const ingresoMeta = typeof meta !== "undefined" && meta.ingreso ? meta.ingreso : 3000000;

  modal.innerHTML = `
    <div class="modal-card card" style="max-width:440px;width:100%;background:#0d1322;border:1px solid rgba(168,85,247,0.3);border-radius:24px;padding:24px;color:#fff;box-shadow:0 20px 50px rgba(0,0,0,0.8);">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
        <div style="display:flex;align-items:center;gap:10px;">
          <div style="width:36px;height:36px;border-radius:10px;background:rgba(168,85,247,0.15);display:flex;align-items:center;justify-content:center;font-size:18px;">
            
          </div>
          <div>
            <h3 style="margin:0;font-size:15px;font-weight:900;">Modo Freelancer & Buffer</h3>
            <div style="font-size:11px;color:var(--muted);">Fondo de estabilización para ingresos variables</div>
          </div>
        </div>
        <button onclick="document.getElementById('modalConfigFreelancer').style.display='none'" class="btn-gris btn-sm" style="margin:0;width:30px;height:30px;padding:0;border-radius:50%;">✕</button>
      </div>

      <p style="font-size:12px;color:var(--muted);line-height:1.4;margin:0 0 14px;">
        Diseñado para independientes y comerciantes. Evita que en meses con ventas altas te gastes el dinero en deseos, enviando el excedente a tu <strong>colchón de estabilización</strong> para cubrir meses con bajas ventas.
      </p>

      <div style="display:flex;align-items:center;justify-content:space-between;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:12px;margin-bottom:14px;">
        <div>
          <div style="font-size:13px;font-weight:800;">Activar Modo Ingreso Variable</div>
          <div style="font-size:10.5px;color:var(--muted);">Fijar regla 50/30/20 al sueldo base</div>
        </div>
        <input type="checkbox" id="chkModoFreelancer" ${cfg.activo ? 'checked' : ''} style="width:20px;height:20px;accent-color:#a855f7;cursor:pointer;">
      </div>

      <div style="margin-bottom:14px;">
        <label style="font-size:11.5px;color:var(--muted);display:block;margin-bottom:4px;font-weight:700;">
          Sueldo Base Presupuestal Mensual:
        </label>
        <input type="number" id="inputSueldoBaseFreelancer" value="${cfg.sueldoBase || ingresoMeta}"
          style="width:100%;font-size:16px;font-weight:900;padding:10px 12px;background:#131a2b;color:#fff;border:1px solid rgba(255,255,255,0.12);border-radius:12px;margin:0;"
        >
        <span style="font-size:10px;color:var(--hint);">El monto fijo que necesitas cada mes para vivir tranquilo.</span>
      </div>

      <div style="margin-bottom:16px;">
        <label style="font-size:11.5px;color:var(--muted);display:block;margin-bottom:4px;font-weight:700;">
          Saldo Actual en tu Fondo de Estabilización (Buffer):
        </label>
        <input type="number" id="inputFondoSaldoFreelancer" value="${cfg.fondoSaldo || 0}"
          style="width:100%;font-size:16px;font-weight:900;padding:10px 12px;background:#131a2b;color:var(--verde);border:1px solid rgba(34,197,94,0.3);border-radius:12px;margin:0;"
        >
      </div>

      <div style="display:flex;gap:8px;">
        <button onclick="guardarAjustesFreelancerModal()" style="flex:1;margin:0;padding:12px;font-size:13px;font-weight:800;border-radius:12px;background:linear-gradient(135deg,#a855f7,#7e22ce);color:#fff;border:none;cursor:pointer;">
          Guardar Configuración
        </button>
        <button onclick="document.getElementById('modalConfigFreelancer').style.display='none'" class="btn-gris" style="flex:1;margin:0;padding:12px;font-size:12px;">
          Cerrar
        </button>
      </div>
    </div>
  `;

  modal.style.display = "flex";
}

function guardarAjustesFreelancerModal() {
  const activo = document.getElementById("chkModoFreelancer")?.checked || false;
  const sueldoBase = parseFloat(document.getElementById("inputSueldoBaseFreelancer")?.value || "0");
  const fondoSaldo = parseFloat(document.getElementById("inputFondoSaldoFreelancer")?.value || "0");

  guardarConfigFreelancer({ activo, sueldoBase, fondoSaldo });
  document.getElementById("modalConfigFreelancer").style.display = "none";
  renderPresupuestoAvanzado();
  toast(activo ? " Modo Freelancer & Buffer activado" : "Modo Freelancer desactivado", "success");
}

// Globales
window.renderPresupuestoAvanzado = renderPresupuestoAvanzado;
window.abrirModalConfigFreelancer = abrirModalConfigFreelancer;
window.guardarAjustesFreelancerModal = guardarAjustesFreelancerModal;
window.cargarConfigFreelancer = cargarConfigFreelancer;
window.guardarConfigFreelancer = guardarConfigFreelancer;

// Conectar con renderPresupuesto legacy
if (typeof renderPresupuesto !== "undefined") {
  window.renderPresupuesto = renderPresupuestoAvanzado;
}
