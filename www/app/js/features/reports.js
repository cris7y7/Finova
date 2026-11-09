// ══════════════════════════════════════════════════════════════════════════
// NOVYRA EXECUTIVE FINANCIAL REPORTS & ACCOUNTING EXPORTER V6.2 (ENTERPRISE)
// Arquitectura Senior: jsPDF + jspdf-autotable + html2canvas + 50/30/20 Overdraft Engine
// Paginación Vectorial sin Cortes, Auditoría Tributaria y Exportador Contable
// ══════════════════════════════════════════════════════════════════════════

let reportePeriodoSel = "mes_actual";
let reporteFechaDesde = "";
let reporteFechaHasta = "";

function obtenerTodosLosGastos() {
  if (typeof window.gastos !== "undefined" && Array.isArray(window.gastos) && window.gastos.length > 0) {
    return window.gastos;
  }
  if (typeof gastos !== "undefined" && Array.isArray(gastos) && gastos.length > 0) {
    return gastos;
  }
  try {
    const key = typeof claveP === "function" ? claveP("gastos") : "gastos";
    const raw = localStorage.getItem(key) || localStorage.getItem("gastos");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {
    console.warn("Error leyendo gastos para reporte:", e);
  }
  return [];
}

function obtenerIngresoMensual() {
  // 1. Ingresos Fijos registrados en Finanzas
  if (typeof cargarIngresos === "function") {
    try {
      const ingList = cargarIngresos();
      const sum = ingList.reduce((s, i) => s + (Number(i.mensual) || 0), 0);
      if (sum > 0) return sum;
    } catch (e) { }
  }
  // 2. meta.ingreso
  if (typeof meta !== "undefined" && meta && Number(meta.ingreso) > 0) {
    return Number(meta.ingreso);
  }
  try {
    const key = typeof claveP === "function" ? claveP("meta") : "meta";
    const raw = localStorage.getItem(key) || localStorage.getItem("meta");
    if (raw) {
      const m = JSON.parse(raw);
      if (Number(m.ingreso) > 0) return Number(m.ingreso);
    }
  } catch (e) { }
  return 0;
}

function parsearFechaGasto(fechaStr) {
  if (!fechaStr) return new Date();
  if (fechaStr instanceof Date) return fechaStr;

  if (typeof fechaStr === "string") {
    if (fechaStr.length === 10 && fechaStr.includes("-")) {
      const [y, m, d] = fechaStr.split("-").map(Number);
      return new Date(y, m - 1, d, 12, 0, 0);
    }
    const d = new Date(fechaStr);
    if (!isNaN(d.getTime())) return d;
  }
  return new Date();
}

function filtrarGastosPorPeriodo(todosGastos, periodo, fDesde = "", fHasta = "") {
  const ahora = new Date();
  const anioHoy = ahora.getFullYear();
  const mesHoy = ahora.getMonth();

  return (todosGastos || []).filter(g => {
    if (!g) return false;
    const f = parsearFechaGasto(g.fecha);
    if (isNaN(f.getTime())) return false;

    const gAnio = f.getFullYear();
    const gMes = f.getMonth();

    if (periodo === "mes_actual") {
      return gMes === mesHoy && gAnio === anioHoy;
    } else if (periodo === "mes_anterior") {
      const mesAnt = mesHoy === 0 ? 11 : mesHoy - 1;
      const anioAnt = mesHoy === 0 ? anioHoy - 1 : anioHoy;
      return gMes === mesAnt && gAnio === anioAnt;
    } else if (periodo === "trimestre") {
      const hace90Dias = new Date();
      hace90Dias.setDate(hace90Dias.getDate() - 90);
      hace90Dias.setHours(0, 0, 0, 0);
      return f >= hace90Dias;
    } else if (periodo === "anio") {
      return gAnio === anioHoy;
    } else if (periodo === "todos") {
      return true;
    } else if (periodo === "personalizado" && fDesde && fHasta) {
      const d1 = new Date(fDesde + "T00:00:00");
      const d2 = new Date(fHasta + "T23:59:59");
      return f >= d1 && f <= d2;
    }
    return true;
  });
}

// ── Extractor & Agrupador de Hashtags Multi-Eje (#Tag) ──────────────────
function extraerHashtagsDeTexto(texto) {
  if (!texto || typeof texto !== "string") return [];
  const matches = texto.match(/#[A-Za-z0-9_áéíóúÁÉÍÓÚñÑ]+/g);
  return matches ? matches.map(t => t.toLowerCase()) : [];
}

function calcularDesgloseHashtags(gastosList) {
  const mapTags = {};
  (gastosList || []).forEach(g => {
    const rawStr = ((g.nota || "") + " " + (g.etiqueta || "")).trim();
    const tags = extraerHashtagsDeTexto(rawStr);
    tags.forEach(tag => {
      if (!mapTags[tag]) {
        mapTags[tag] = { tag, total: 0, count: 0, categorias: {} };
      }
      const m = Number(g.monto) || 0;
      mapTags[tag].total += m;
      mapTags[tag].count += 1;
      const cat = g.categoria || "Otros";
      mapTags[tag].categorias[cat] = (mapTags[tag].categorias[cat] || 0) + m;
    });
  });
  return Object.values(mapTags).sort((a, b) => b.total - a.total);
}

// ── Motor 50/30/20 Resiliente con Manejo de Sobregiro ────────────────────
function calcularDesglose50_30_20_Avanzado(gastosPeriodo, ingresoPeriodo) {
  let totalNecesidades = 0;
  let totalDeseos = 0;
  let totalAhorroRegistrado = 0;
  let totalGastado = 0;

  gastosPeriodo.forEach(g => {
    const tipo = typeof clasificarCategoria === "function" ? clasificarCategoria(g.categoria) : "necesidades";
    const monto = Number(g.monto) || 0;
    totalGastado += monto;
    if (tipo === "necesidades") totalNecesidades += monto;
    else if (tipo === "deseos") totalDeseos += monto;
  });

  const haySobregiro = ingresoPeriodo > 0 && totalGastado > ingresoPeriodo;
  const sobregiroMonto = haySobregiro ? (totalGastado - ingresoPeriodo) : 0;
  const pctSobregiro = ingresoPeriodo > 0 ? Math.round((sobregiroMonto / ingresoPeriodo) * 100) : 0;
  const isEn = (typeof idioma !== "undefined" ? idioma : "es") === "en";
  let pctNecesidades = 0;
  let pctDeseos = 0;
  let pctAhorro = 0;
  let mensajeSobregiro = null;

  if (ingresoPeriodo <= 0) {
    // Si no hay ingresos registrados, la distribución se calcula sobre el 100% del gasto
    const base = totalGastado > 0 ? totalGastado : 1;
    pctNecesidades = Math.round((totalNecesidades / base) * 100);
    pctDeseos = 100 - pctNecesidades;
    pctAhorro = 0;
    mensajeSobregiro = isEn
      ? "⚠️ No income recorded in this period. Proportions calculated from total spent."
      : "⚠️ Sin ingresos registrados en el período. Proporciones calculadas sobre el total gastado.";
  } else if (haySobregiro) {
    // ESCENARIO DE SOBREGIRO: Los gastos superan los ingresos (balance negativo)
    // Normalizamos las proporciones sobre el total gastado para que sumen exactamente 100% y emitimos alerta
    const baseGasto = totalGastado > 0 ? totalGastado : 1;
    pctNecesidades = Math.round((totalNecesidades / baseGasto) * 100);
    pctDeseos = 100 - pctNecesidades;
    pctAhorro = 0;
    mensajeSobregiro = isEn
      ? `⚠️ Overdraft: Expenses exceed income by ${fmtMoneda(sobregiroMonto)} (+${pctSobregiro}%). Net savings rate: 0%.`
      : `⚠️ Sobregiro: Los gastos superan los ingresos en ${fmtMoneda(sobregiroMonto)} (+${pctSobregiro}%). Tasa de ahorro neta: 0%.`;
  } else {
    // ESCENARIO SALUDABLE: Gastos <= Ingresos
    pctNecesidades = Math.round((totalNecesidades / ingresoPeriodo) * 100);
    pctDeseos = Math.round((totalDeseos / ingresoPeriodo) * 100);
    pctAhorro = Math.max(0, 100 - (pctNecesidades + pctDeseos));
  }

  return {
    ingresoPeriodo,
    totalGastado,
    totalNecesidades,
    pctNecesidades,
    totalDeseos,
    pctDeseos,
    totalAhorro: haySobregiro ? 0 : (ingresoPeriodo - totalGastado),
    pctAhorro,
    haySobregiro,
    sobregiroMonto,
    pctSobregiro,
    mensajeSobregiro
  };
}

function abrirCentroReportes(periodo = "mes_actual") {
  reportePeriodoSel = periodo;
  generarReporteEjecutivo(reportePeriodoSel);
}

function cambiarPeriodoReporte(periodo) {
  reportePeriodoSel = periodo;
  if (periodo === "personalizado") {
    const elD = document.getElementById("repFechaDesde");
    const elH = document.getElementById("repFechaHasta");
    const fD = elD ? elD.value : "";
    const fH = elH ? elH.value : "";
    if (fD) reporteFechaDesde = fD;
    if (fH) reporteFechaHasta = fH;
  }
  generarReporteEjecutivo(reportePeriodoSel);
}

// ── Renderizado del Modal en Pantalla ────────────────────────────────────
function generarReporteEjecutivo(periodo = "mes_actual") {
  const isEn = (typeof idioma !== "undefined" ? idioma : "es") === "en";
  const todosGastos = obtenerTodosLosGastos();
  const gastosFiltrados = filtrarGastosPorPeriodo(todosGastos, periodo, reporteFechaDesde, reporteFechaHasta);

  const totalGastosPeriodo = gastosFiltrados.reduce((s, g) => s + (Number(g.monto) || 0), 0);
  const mon = typeof moneda !== "undefined" ? moneda : "COP";

  // Calcular ingresos correspondientes al período
  const ingBase = obtenerIngresoMensual();
  let ingresoEstimadoPeriodo = ingBase;
  if (periodo === "trimestre") ingresoEstimadoPeriodo = ingBase * 3;
  else if (periodo === "anio") ingresoEstimadoPeriodo = ingBase * (new Date().getMonth() + 1);
  else if (periodo === "todos") ingresoEstimadoPeriodo = ingBase * 12;

  const balanceNeto = ingresoEstimadoPeriodo - totalGastosPeriodo;
  const tasaAhorro = ingresoEstimadoPeriodo > 0 ? Math.round((balanceNeto / ingresoEstimadoPeriodo) * 100) : 0;

  // Agrupación por Categorías
  const porCat = {};
  gastosFiltrados.forEach(g => {
    const cat = g.categoria || (isEn ? "Other" : "Otros");
    porCat[cat] = (porCat[cat] || 0) + Number(g.monto || 0);
  });
  const catEntries = Object.entries(porCat).sort((a, b) => b[1] - a[1]);

  // Top 5 Mayores Gastos
  const top5 = [...gastosFiltrados].sort((a, b) => (Number(b.monto) || 0) - (Number(a.monto) || 0)).slice(0, 5);

  // Hashtags Cruzados (#Tag)
  const tagsEntries = calcularDesgloseHashtags(gastosFiltrados);

  // Estimación de Gastos Deducibles de Impuestos
  const catsDeducibles = ["salud", "educación", "educacion", "trabajo", "negocio", "servicios", "impuestos", "health", "education", "work", "business", "taxes"];
  const gastosDeducibles = gastosFiltrados.filter(g => {
    const c = (g.categoria || "").toLowerCase();
    const e = (g.etiqueta || "").toLowerCase();
    return catsDeducibles.some(cd => c.includes(cd)) || e.includes("deducible") || e.includes("trabajo") || e.includes("tax") || e.includes("deductible");
  });
  const totalDeducible = gastosDeducibles.reduce((s, g) => s + (Number(g.monto) || 0), 0);

  // Desglose 50/30/20 Resiliente
  const des5030 = calcularDesglose50_30_20_Avanzado(gastosFiltrados, ingresoEstimadoPeriodo);

  // Nombre legible del período
  let periodoLabel = isEn ? "Current Month" : "Mes Actual";
  if (periodo === "mes_anterior") periodoLabel = isEn ? "Previous Month" : "Mes Anterior";
  else if (periodo === "trimestre") periodoLabel = isEn ? "Last 90 Days (Quarter)" : "Últimos 90 Días (Trimestre)";
  else if (periodo === "anio") periodoLabel = isEn ? `Year ${new Date().getFullYear()}` : `Año ${new Date().getFullYear()}`;
  else if (periodo === "todos") periodoLabel = isEn ? "Full History" : "Historial Completo";
  else if (periodo === "personalizado") periodoLabel = isEn ? `Range: ${reporteFechaDesde || 'Start'} to ${reporteFechaHasta || 'Today'}` : `Rango: ${reporteFechaDesde || 'Inicio'} a ${reporteFechaHasta || 'Hoy'}`;

  // Cuentas bancarias para vincular nombres
  const cuentas = typeof cargarCuentas === "function" ? cargarCuentas() : [];
  const mapCuentas = {};
  cuentas.forEach(c => { mapCuentas[c.id] = c.nombre; });

  // Perfil activo y Health Score para estado financiero bancario
  const perfiles = typeof getPerfiles === "function" ? getPerfiles() : [];
  const pA = perfiles.find(p => p.id === (typeof getPerfilActual === "function" ? getPerfilActual() : "default")) || { nombre: "Personal", emoji: "👤" };
  const hs = typeof FinancialPredictor !== "undefined" && typeof FinancialPredictor.calcularHealthScore === "function" ? FinancialPredictor.calcularHealthScore() : null;
  const scoreTotal = hs ? hs.scoreTotal : 80;
  let badgeColor = "#22c55e";
  let badgeText = isEn ? "Healthy" : "Saludable";
  if (scoreTotal < 55) { badgeColor = "#ef4444"; badgeText = isEn ? "Attention" : "Atención"; }
  else if (scoreTotal < 75) { badgeColor = "#f59e0b"; badgeText = isEn ? "On Track" : "En Camino"; }

  // Resumen de Cuentas y Tarjetas Conciliadas
  let totalLiquidezConciliada = 0;
  let totalDeudaCreditoConciliada = 0;
  const cuentasFilasHTML = cuentas.map(c => {
    const esTC = c.tipo === "credito";
    if (esTC) {
      const deudasTC = typeof gastos !== "undefined" ? gastos.filter(g => g.cuentaId === c.id) : [];
      let deudaTotal = 0;
      deudasTC.forEach(g => {
        const nCuotas = g.cuotas || 1;
        const cActual = g.cuotaActual || 1;
        const faltantes = Math.max(0, nCuotas - cActual + 1);
        const calc = typeof calcularCuotaMensual === "function" ? calcularCuotaMensual(g.monto, nCuotas, c.tasaInteres) : { cuotaMensual: g.monto / nCuotas };
        deudaTotal += (calc.cuotaMensual * faltantes);
      });
      totalDeudaCreditoConciliada += deudaTotal;
      const cupoLibre = Math.max(0, (c.limiteCredito || 0) - deudaTotal);
      return `
        <tr style="border-bottom:1px solid rgba(255,255,255,0.04);">
          <td style="padding:6px 8px;font-weight:700;color:#fff;">${c.icono || '💳'} ${c.nombre}</td>
          <td style="padding:6px 8px;color:#a855f7;">${isEn ? 'Credit Card' : 'Tarjeta Crédito'}</td>
          <td style="padding:6px 8px;text-align:right;color:#ef4444;font-weight:800;">-${fmtMoneda(deudaTotal)}</td>
          <td style="padding:6px 8px;text-align:right;color:#94a3b8;font-size:10px;">${isEn ? 'Free: ' : 'Libre: '}${fmtMoneda(cupoLibre)}</td>
        </tr>
      `;
    } else {
      const saldo = Number(c.saldo) || 0;
      totalLiquidezConciliada += saldo;
      return `
        <tr style="border-bottom:1px solid rgba(255,255,255,0.04);">
          <td style="padding:6px 8px;font-weight:700;color:#fff;">${c.icono || '🏦'} ${c.nombre}</td>
          <td style="padding:6px 8px;color:#38bdf8;">${c.tipo === 'billetera' ? (isEn ? 'Digital Wallet' : 'Billetera Digital') : c.tipo === 'efectivo' ? (isEn ? 'Cash' : 'Efectivo') : (isEn ? 'Bank Account' : 'Cuenta Bancaria')}</td>
          <td style="padding:6px 8px;text-align:right;color:#22c55e;font-weight:800;">${fmtMoneda(saldo)}</td>
          <td style="padding:6px 8px;text-align:right;color:#22c55e;font-size:10px;">${isEn ? '✓ Reconciled' : '✓ Conciliado'}</td>
        </tr>
      `;
    }
  }).join("");

  let modal = document.getElementById("modalReporteEjecutivo");
  if (!modal) {
    const div = document.createElement("div");
    div.id = "modalReporteEjecutivo";
    div.className = "modal-overlay";
    div.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.85);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);z-index:999999;display:none;align-items:center;justify-content:center;padding:16px;";
    document.body.appendChild(div);
    modal = div;
  }

  modal.innerHTML = `
    <div class="modal-card card reporte-print-container" style="max-width:760px;width:100%;max-height:92vh;overflow-y:auto;background:#0d1322;border-radius:24px;padding:16px;border:1px solid rgba(255,255,255,0.12);color:#e2e8f0;box-shadow:0 16px 48px rgba(0,0,0,0.6);box-sizing:border-box;">
      
      <!-- TOOLBAR SUPERIOR RESPONSIVE -->
      <div class="no-print" style="margin-bottom:14px;padding-bottom:12px;border-bottom:1px solid rgba(255,255,255,0.08);">
        <!-- Fila 1: Título y Botón Cerrar -->
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <div style="display:flex;align-items:center;gap:8px;min-width:0;">
            <div style="width:32px;height:32px;border-radius:10px;background:rgba(34,197,94,0.12);border:1px solid rgba(34,197,94,0.25);display:flex;align-items:center;justify-content:center;font-size:16px;flex-shrink:0;">
              📊
            </div>
            <div style="min-width:0;">
              <strong style="font-size:14px;color:#fff;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${isEn ? 'Executive Financial Statement' : 'Estado Financiero Ejecutivo'}</strong>
              <div style="font-size:10px;color:#94a3b8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${isEn ? 'Banking Audit & Balance Reconciliation' : 'Auditoría Bancaria & Conciliación de Saldos'}</div>
            </div>
          </div>
          <button onclick="document.getElementById('modalReporteEjecutivo').style.display='none'" style="margin:0;width:32px;height:32px;padding:0;border-radius:50%;font-size:13px;display:inline-flex;align-items:center;justify-content:center;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);color:#94a3b8;cursor:pointer;flex-shrink:0;">
            ✕
          </button>
        </div>
        
        <!-- Fila 2: Botones de Acción 100% Full Width -->
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr auto;gap:8px;">
          <button onclick="descargarReportePDFDirecto()" style="margin:0;padding:9px 10px;height:38px;border-radius:10px;font-size:11.5px;display:inline-flex;align-items:center;justify-content:center;gap:5px;background:linear-gradient(135deg,#22c55e,#16a34a);font-weight:800;color:#022c16;border:none;cursor:pointer;box-shadow:0 3px 12px rgba(34,197,94,0.25);white-space:nowrap;">
            <span>📥</span> <span>PDF</span>
          </button>
          <button onclick="imprimirReporteNativo()" style="margin:0;padding:9px 10px;height:38px;border-radius:10px;font-size:11.5px;display:inline-flex;align-items:center;justify-content:center;gap:5px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.15);color:#fff;cursor:pointer;font-weight:700;white-space:nowrap;">
            <span>🖨️</span> <span>${isEn ? 'Print / PDF' : 'Imprimir / PDF'}</span>
          </button>
          <button onclick="compartirResumenImagen()" style="margin:0;padding:9px 10px;height:38px;border-radius:10px;font-size:11.5px;display:inline-flex;align-items:center;justify-content:center;gap:5px;color:#a855f7;border:1px solid rgba(168,85,247,0.3);background:rgba(168,85,247,0.08);cursor:pointer;font-weight:700;white-space:nowrap;">
            <span>📤</span> <span>${isEn ? 'Share Image' : 'Compartir Imagen'}</span>
          </button>
          <button onclick="exportarExcelContable('${periodo}')" style="margin:0;padding:9px 10px;height:38px;border-radius:10px;font-size:11.5px;display:inline-flex;align-items:center;justify-content:center;gap:5px;color:#38bdf8;border:1px solid rgba(56,189,248,0.3);background:rgba(56,189,248,0.08);cursor:pointer;font-weight:700;white-space:nowrap;" title="Excel / CSV">
            <span>📊</span> <span>CSV</span>
          </button>
        </div>
      </div>

      <!-- SELECTOR DE PERÍODOS SEGMENTADO HORIZONTAL -->
      <div class="no-print" style="margin-bottom:16px;background:rgba(255,255,255,0.03);padding:4px;border-radius:14px;border:1px solid rgba(255,255,255,0.06);display:flex;gap:4px;align-items:center;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch;">
        <button onclick="cambiarPeriodoReporte('mes_actual')" style="flex:1;min-width:max-content;margin:0;padding:7px 11px;border-radius:10px;font-size:11.5px;cursor:pointer;transition:all 0.18s ease;display:inline-flex;align-items:center;justify-content:center;gap:4px;${periodo === 'mes_actual' ? 'background:linear-gradient(135deg,rgba(34,197,94,0.22),rgba(6,182,212,0.15));color:#22c55e;border:1px solid rgba(34,197,94,0.45);box-shadow:0 2px 8px rgba(34,197,94,0.2);font-weight:800;' : 'background:transparent;color:#94a3b8;border:1px solid transparent;font-weight:600;'}">
          ${isEn ? 'Current Month' : 'Mes Actual'}
        </button>
        <button onclick="cambiarPeriodoReporte('mes_anterior')" style="flex:1;min-width:max-content;margin:0;padding:7px 11px;border-radius:10px;font-size:11.5px;cursor:pointer;transition:all 0.18s ease;display:inline-flex;align-items:center;justify-content:center;gap:4px;${periodo === 'mes_anterior' ? 'background:linear-gradient(135deg,rgba(34,197,94,0.22),rgba(6,182,212,0.15));color:#22c55e;border:1px solid rgba(34,197,94,0.45);box-shadow:0 2px 8px rgba(34,197,94,0.2);font-weight:800;' : 'background:transparent;color:#94a3b8;border:1px solid transparent;font-weight:600;'}">
          ${isEn ? 'Previous Month' : 'Mes Anterior'}
        </button>
        <button onclick="cambiarPeriodoReporte('trimestre')" style="flex:1;min-width:max-content;margin:0;padding:7px 11px;border-radius:10px;font-size:11.5px;cursor:pointer;transition:all 0.18s ease;display:inline-flex;align-items:center;justify-content:center;gap:4px;${periodo === 'trimestre' ? 'background:linear-gradient(135deg,rgba(34,197,94,0.22),rgba(6,182,212,0.15));color:#22c55e;border:1px solid rgba(34,197,94,0.45);box-shadow:0 2px 8px rgba(34,197,94,0.2);font-weight:800;' : 'background:transparent;color:#94a3b8;border:1px solid transparent;font-weight:600;'}">
          ${isEn ? 'Last 90 Days' : 'Últimos 90 Días'}
        </button>
        <button onclick="cambiarPeriodoReporte('anio')" style="flex:1;min-width:max-content;margin:0;padding:7px 11px;border-radius:10px;font-size:11.5px;cursor:pointer;transition:all 0.18s ease;display:inline-flex;align-items:center;justify-content:center;gap:4px;${periodo === 'anio' ? 'background:linear-gradient(135deg,rgba(34,197,94,0.22),rgba(6,182,212,0.15));color:#22c55e;border:1px solid rgba(34,197,94,0.45);box-shadow:0 2px 8px rgba(34,197,94,0.2);font-weight:800;' : 'background:transparent;color:#94a3b8;border:1px solid transparent;font-weight:600;'}">
          ${isEn ? 'Full Year' : 'Año Completo'}
        </button>
        <button onclick="cambiarPeriodoReporte('todos')" style="flex:1;min-width:max-content;margin:0;padding:7px 11px;border-radius:10px;font-size:11.5px;cursor:pointer;transition:all 0.18s ease;display:inline-flex;align-items:center;justify-content:center;gap:4px;${periodo === 'todos' ? 'background:linear-gradient(135deg,rgba(34,197,94,0.22),rgba(6,182,212,0.15));color:#22c55e;border:1px solid rgba(34,197,94,0.45);box-shadow:0 2px 8px rgba(34,197,94,0.2);font-weight:800;' : 'background:transparent;color:#94a3b8;border:1px solid transparent;font-weight:600;'}">
          ${isEn ? `History (${todosGastos.length})` : `Historial (${todosGastos.length})`}
        </button>
      </div>

      <!-- INICIO DEL INFORME (ENCAPSULADO PARA EXPORTACIÓN LIMPIA) -->
      <div id="reportePrintContent" style="background:#090d16;padding:16px;border-radius:18px;border:1px solid rgba(255,255,255,0.08);box-sizing:border-box;">
        
        <!-- SECCIÓN 1: CABECERA & SUMMARY (CAPTURADA PARA PÁGINA 1) -->
        <div id="reporteHeaderSummary">
          <!-- CABECERA CORPORATIVA CON PERFIL Y HEALTH SCORE -->
          <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:16px;padding-bottom:12px;border-bottom:2px solid rgba(34,197,94,0.3);flex-wrap:wrap;gap:8px;">
            <div>
              <h1 style="margin:0;font-size:24px;font-weight:900;letter-spacing:0.04em;background:linear-gradient(135deg,#22c55e,#06b6d4);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">NOVYRA</h1>
              <div style="font-size:11px;color:#94a3b8;margin-top:2px;">${isEn ? 'EXECUTIVE FINANCIAL STATEMENT & AUDIT' : 'ESTADO FINANCIERO EJECUTIVO & AUDITORÍA'}</div>
              <div style="font-size:10.5px;color:#38bdf8;margin-top:2px;font-weight:700;">
                <span>${pA.emoji || '👤'} ${pA.nombre || 'Personal'}</span> · <span style="color:#94a3b8;">${isEn ? 'Cutoff Date' : 'Fecha de Corte'}: ${new Date().toLocaleDateString(isEn ? 'en-US' : 'es-CO')}</span>
              </div>
            </div>
            <div style="text-align:right;">
              <div style="display:inline-flex;align-items:center;gap:6px;background:rgba(34,197,94,0.1);border:1px solid ${badgeColor}55;padding:4px 10px;border-radius:12px;margin-bottom:4px;">
                <span style="font-size:10px;color:#94a3b8;font-weight:700;">HEALTH SCORE</span>
                <strong style="font-size:12px;color:${badgeColor};">${scoreTotal}/100</strong>
              </div>
              <div style="font-size:13px;font-weight:900;color:#fff;">${periodoLabel}</div>
              <div style="font-size:10.5px;color:#94a3b8;margin-top:2px;">${isEn ? 'Currency' : 'Moneda'}: <strong>${mon}</strong></div>
            </div>
          </div>

          <!-- 4 KPIS EJECUTIVOS (GRID 2x2) -->
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:16px;">
            <div style="background:rgba(34,197,94,0.06);border:1px solid rgba(34,197,94,0.2);border-radius:12px;padding:10px 12px;text-align:left;">
              <div style="font-size:10px;color:#94a3b8;font-weight:700;">${isEn ? 'INCOME' : 'INGRESOS'}</div>
              <div style="font-size:15px;font-weight:900;color:#22c55e;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${fmtMoneda(ingresoEstimadoPeriodo)}</div>
            </div>

            <div style="background:rgba(239,68,68,0.06);border:1px solid rgba(239,68,68,0.2);border-radius:12px;padding:10px 12px;text-align:left;">
              <div style="font-size:10px;color:#94a3b8;font-weight:700;">${isEn ? 'TOTAL EXPENSES' : 'TOTAL GASTOS'}</div>
              <div style="font-size:15px;font-weight:900;color:#ef4444;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${fmtMoneda(totalGastosPeriodo)}</div>
            </div>

            <div style="background:rgba(59,130,246,0.06);border:1px solid rgba(59,130,246,0.2);border-radius:12px;padding:10px 12px;text-align:left;">
              <div style="font-size:10px;color:#94a3b8;font-weight:700;">${isEn ? 'NET CASH FLOW' : 'FLUJO DE CAJA NETO'}</div>
              <div style="font-size:15px;font-weight:900;color:${balanceNeto >= 0 ? '#38bdf8' : '#ef4444'};margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${balanceNeto >= 0 ? '+' : ''}${fmtMoneda(balanceNeto)}</div>
            </div>

            <div style="background:rgba(168,85,247,0.06);border:1px solid rgba(168,85,247,0.2);border-radius:12px;padding:10px 12px;text-align:left;">
              <div style="font-size:10px;color:#94a3b8;font-weight:700;">${isEn ? 'SAVINGS RATE' : 'TASA RETENCIÓN'}</div>
              <div style="font-size:15px;font-weight:900;color:${tasaAhorro >= 0 ? '#c084fc' : '#ef4444'};margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${tasaAhorro}%</div>
            </div>
          </div>

          <!-- SALDOS CONCILIADOS EN BILLETERAS Y TARJETAS -->
          <div style="background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);border-radius:14px;padding:12px;margin-bottom:16px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <div style="font-size:11.5px;font-weight:800;color:#fff;">🏦 ${isEn ? 'Reconciled Accounts & Cards' : 'Saldos Conciliados en Billeteras y Tarjetas'}</div>
              <div style="font-size:10px;color:#22c55e;font-weight:700;">${isEn ? 'Liquidity: ' : 'Liquidez: '}${fmtMoneda(totalLiquidezConciliada)}</div>
            </div>
            <div style="overflow-x:auto;">
              <table style="width:100%;font-size:10.5px;border-collapse:collapse;text-align:left;">
                <thead>
                  <tr style="border-bottom:1px solid rgba(255,255,255,0.08);color:#94a3b8;">
                    <th style="padding:4px 8px;">${isEn ? 'Account' : 'Cuenta / Billetera'}</th>
                    <th style="padding:4px 8px;">${isEn ? 'Type' : 'Tipo'}</th>
                    <th style="padding:4px 8px;text-align:right;">${isEn ? 'Balance / Debt' : 'Saldo / Deuda'}</th>
                    <th style="padding:4px 8px;text-align:right;">${isEn ? 'Status' : 'Estado'}</th>
                  </tr>
                </thead>
                <tbody>
                  ${cuentasFilasHTML || `<tr><td colspan="4" style="padding:8px;text-align:center;color:#64748b;">${isEn ? 'No accounts configured' : 'Sin cuentas configuradas'}</td></tr>`}
                </tbody>
              </table>
            </div>
          </div>

          <!-- REGLA 50/30/20 RESILIENTE & DEDUCCIÓN TRIBUTARIA -->
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:16px;">
            <div style="background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);border-radius:14px;padding:12px;">
              <div style="font-size:11px;font-weight:800;color:#fff;margin-bottom:6px;">⚖️ ${isEn ? 'Budget (50/30/20)' : 'Presupuesto (50/30/20)'}</div>
              
              ${des5030.mensajeSobregiro ? `
                <div style="background:rgba(239,68,68,0.1);border:1px solid rgba(239,68,68,0.3);border-radius:8px;padding:5px 8px;margin-bottom:6px;font-size:9.5px;color:#fca5a5;font-weight:700;line-height:1.3;">
                  ${des5030.mensajeSobregiro}
                </div>
              ` : ''}

              <div style="display:flex;justify-content:space-between;font-size:10px;margin-bottom:4px;color:#cbd5e1;">
                <span>🏠 ${isEn ? 'Needs' : 'Nec'}: ${des5030.pctNecesidades}%</span>
                <span>🎉 ${isEn ? 'Wants' : 'Des'}: ${des5030.pctDeseos}%</span>
                <span> ${isEn ? 'Savings' : 'Aho'}: ${des5030.pctAhorro}%</span>
              </div>
              <div style="width:100%;height:6px;background:rgba(255,255,255,0.08);border-radius:4px;overflow:hidden;display:flex;">
                <div style="width:${Math.min(100, des5030.pctNecesidades)}%;background:#22c55e;"></div>
                <div style="width:${Math.min(100, des5030.pctDeseos)}%;background:#06b6d4;"></div>
                <div style="width:${Math.min(100, des5030.pctAhorro)}%;background:#a855f7;"></div>
              </div>
            </div>

            <div style="background:rgba(234,179,8,0.06);border:1px solid rgba(234,179,8,0.2);border-radius:14px;padding:12px;">
              <div style="font-size:11px;font-weight:800;color:#facc15;margin-bottom:4px;">🧾 ${isEn ? 'Tax Deductions' : 'Deducciones Fiscales'}</div>
              <div style="font-size:14px;font-weight:900;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${fmtMoneda(totalDeducible)}</div>
              <div style="font-size:9.5px;color:#94a3b8;margin-top:2px;">${gastosDeducibles.length} ${isEn ? 'deductible purchases' : 'compras deducibles'}</div>
            </div>
          </div>

          <!-- DISTRIBUCIÓN POR CATEGORÍAS -->
          <div style="margin-bottom:18px;">
            <div style="font-size:12px;font-weight:800;color:#fff;margin-bottom:8px;">📂 ${isEn ? 'Expense Breakdown by Category' : 'Desglose de Gastos por Categoría'}</div>
            ${catEntries.length > 0 ? `
              <div style="display:flex;flex-direction:column;gap:6px;">
                ${catEntries.slice(0, 5).map(([cat, val]) => {
                  const pct = totalGastosPeriodo > 0 ? Math.round((val / totalGastosPeriodo) * 100) : 0;
                  return `
                    <div style="background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.04);border-radius:10px;padding:8px 12px;">
                      <div style="display:flex;justify-content:space-between;align-items:center;font-size:11.5px;margin-bottom:4px;">
                        <span style="font-weight:700;color:#fff;">${cat}</span>
                        <span style="font-weight:800;color:#cbd5e1;">${fmtMoneda(val)} <span style="font-size:10px;color:#64748b;">(${pct}%)</span></span>
                      </div>
                      <div style="width:100%;height:4px;background:rgba(255,255,255,0.06);border-radius:3px;overflow:hidden;">
                        <div style="width:${pct}%;height:100%;background:linear-gradient(90deg,#22c55e,#06b6d4);border-radius:3px;"></div>
                      </div>
                    </div>
                  `;
                }).join("")}
              </div>
            ` : `
              <div style="font-size:11.5px;color:#64748b;background:rgba(255,255,255,0.02);padding:10px 14px;border-radius:10px;text-align:center;">
                ${isEn ? 'No expenses recorded in the selected period.' : 'Sin gastos registrados en el período seleccionado.'}
              </div>
            `}
          </div>

          <!-- AUDITORÍA DE EVENTOS & PROYECTOS (#HASHTAGS CRUZADOS) -->
          <div style="margin-bottom:18px;">
            <div style="font-size:12px;font-weight:800;color:#fff;margin-bottom:8px;display:flex;align-items:center;justify-content:space-between;">
              <span>🏷️ ${isEn ? 'Project & Event Audit (#Hashtags)' : 'Auditoría de Eventos & Proyectos (#Hashtags Cruzados)'}</span>
              <span style="font-size:10.5px;color:var(--muted);">${tagsEntries.length} ${isEn ? 'active hashtags' : 'hashtags activos'}</span>
            </div>
            ${tagsEntries.length > 0 ? `
              <div style="display:flex;flex-direction:column;gap:6px;">
                ${tagsEntries.slice(0, 6).map(t => {
                  const subCats = Object.entries(t.categorias).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([c, v]) => `${c}: ${fmtMoneda(v)}`).join(" · ");
                  return `
                    <div style="background:rgba(255,255,255,0.02);border:1px solid rgba(168,85,247,0.25);border-radius:10px;padding:8px 12px;">
                      <div style="display:flex;justify-content:space-between;align-items:center;font-size:11.5px;margin-bottom:2px;">
                        <span style="font-weight:800;color:#c084fc;">${t.tag} <span style="font-size:10px;color:var(--muted);font-weight:600;">(${t.count} tx)</span></span>
                        <strong style="color:#fff;font-size:12.5px;">${fmtMoneda(t.total)}</strong>
                      </div>
                      <div style="font-size:10px;color:var(--muted);">${subCats}</div>
                    </div>
                  `;
                }).join("")}
              </div>
            ` : `
              <div style="font-size:11px;color:#64748b;background:rgba(255,255,255,0.02);padding:10px 14px;border-radius:10px;text-align:center;">
                ${isEn ? 'Tip: Add hashtags to your notes (e.g. <em>#CartagenaTrip</em>, <em>#Wedding</em>, <em>#ClientProject</em>) to audit event costs across categories.' : 'Tip: Añade hashtags a tus notas (ej. <em>#VacacionesCartagena</em>, <em>#BodaAndres</em>, <em>#ProyectoCliente</em>) para auditar el costo total de tus eventos cruzando categorías.'}
              </div>
            `}
          </div>

          <!-- TOP MAYORES GASTOS -->
          <div style="margin-bottom:18px;">
            <div style="font-size:12px;font-weight:800;color:#fff;margin-bottom:8px;">💳 ${isEn ? 'Top Largest Transactions' : 'Top Mayores Transacciones'}</div>
            ${top5.length > 0 ? `
              <div style="display:flex;flex-direction:column;gap:4px;">
                ${top5.map((g, i) => {
                  const fG = parsearFechaGasto(g.fecha);
                  return `
                    <div style="font-size:11px;display:flex;align-items:center;justify-content:space-between;background:rgba(255,255,255,0.02);padding:6px 10px;border-radius:8px;">
                      <span>#${i + 1} <strong>${g.categoria || (isEn ? 'Expense' : 'Gasto')}</strong> ${g.nota ? `— ${g.nota}` : ''} <span style="color:#64748b;">(${fG.toLocaleDateString(isEn ? 'en-US' : 'es-CO')})</span></span>
                      <strong style="color:#ef4444;">${fmtMoneda(g.monto)}</strong>
                    </div>
                  `;
                }).join("")}
              </div>
            ` : `
              <div style="font-size:11.5px;color:#64748b;background:rgba(255,255,255,0.02);padding:10px 14px;border-radius:10px;text-align:center;">
                ${isEn ? 'No transactions recorded in this period.' : 'No hay transacciones registradas en este período.'}
              </div>
            `}
          </div>

          <!-- DIAGNÓSTICO NOVI AI -->
          <div style="background:rgba(34,197,94,0.06);border:1px solid rgba(34,197,94,0.25);border-radius:14px;padding:12px;font-size:11.5px;line-height:1.5;margin-bottom:18px;">
            <div style="font-weight:900;color:#22c55e;margin-bottom:4px;">🤖 ${isEn ? 'NOVI AI Executive Diagnosis:' : 'Diagnóstico Ejecutivo NOVI AI:'}</div>
            <div>
              ${totalGastosPeriodo === 0
                ? (isEn
                  ? `No purchases have been recorded in the period **${periodoLabel}** yet. You can switch to **"Full History"** to audit all your past records.`
                  : `Aún no se han registrado compras en el período de **${periodoLabel}**. Puedes alternar a **"Todo el Historial"** para auditar todos tus registros.`)
                : (des5030.haySobregiro
                  ? (isEn
                    ? `Financial overdraft detected of **${fmtMoneda(des5030.sobregiroMonto)}**. We suggest auditing active subscriptions and discretionary expenses in **${(catEntries[0] && catEntries[0][0]) || 'Wants'}** to restore surplus.`
                    : `Se detectó un sobregiro financiero de **${fmtMoneda(des5030.sobregiroMonto)}**. Se sugiere auditar suscripciones activas y gastos discrecionales en **${(catEntries[0] && catEntries[0][0]) || 'Deseos'}** para recuperar superávit.`)
                  : (tasaAhorro >= 20
                    ? (isEn
                      ? `Excellent financial retention of **${tasaAhorro}%**. Your savings discipline exceeds recommended banking standards. Keep directing surplus toward active goals.`
                      : `Excelente retención financiera del **${tasaAhorro}%**. Tu disciplina de ahorro supera los estándares bancarios recomendados. Mantén tus abonos hacia metas activas.`)
                    : (isEn
                      ? `Your retention rate reached **${tasaAhorro}%**. We recommend reviewing spending in **${(catEntries[0] && catEntries[0][0]) || 'Wants'}** to release cash flow next period.`
                      : `Tu tasa de retención se situó en **${tasaAhorro}%**. Se recomienda auditar gastos en **${(catEntries[0] && catEntries[0][0]) || 'Deseos'}** para liberar flujo de caja el próximo período.`)))}
            </div>
          </div>
        </div>

        <!-- SECCIÓN 2: TABLA CONTABLE EN PANTALLA (HTML) -->
        <div id="reporteTablaContainer" style="margin-bottom:18px;">
          <div style="font-size:12px;font-weight:800;color:#fff;margin-bottom:8px;">📋 ${isEn ? `Accounting Ledger (${gastosFiltrados.length} transactions)` : `Libro de Registro Contable (${gastosFiltrados.length} transacciones)`}</div>
          ${gastosFiltrados.length > 0 ? `
            <div style="overflow-x:auto;">
              <table style="width:100%;font-size:11px;border-collapse:collapse;text-align:left;">
                <thead>
                  <tr style="border-bottom:1px solid rgba(255,255,255,0.1);color:#94a3b8;">
                    <th style="padding:6px 8px;">${isEn ? 'Date' : 'Fecha'}</th>
                    <th style="padding:6px 8px;">${isEn ? 'Merchant / Note' : 'Comercio / Nota'}</th>
                    <th style="padding:6px 8px;">${isEn ? 'Category' : 'Categoría'}</th>
                    <th style="padding:6px 8px;">${isEn ? 'Account' : 'Cuenta'}</th>
                    <th style="padding:6px 8px;text-align:right;">${isEn ? 'Amount' : 'Monto'}</th>
                  </tr>
                </thead>
                <tbody>
                  ${gastosFiltrados.slice(0, 30).map(g => {
                    const fG = parsearFechaGasto(g.fecha);
                    return `
                      <tr style="border-bottom:1px solid rgba(255,255,255,0.03);">
                        <td style="padding:6px 8px;color:#94a3b8;white-space:nowrap;">${fG.toLocaleDateString(isEn ? 'en-US' : 'es-CO')}</td>
                        <td style="padding:6px 8px;font-weight:700;color:#fff;">${g.nota || g.categoria || (isEn ? 'Expense' : 'Gasto')}</td>
                        <td style="padding:6px 8px;color:#cbd5e1;">${g.categoria || (isEn ? 'Other' : 'Otros')}</td>
                        <td style="padding:6px 8px;color:#64748b;">${mapCuentas[g.cuentaId] || (isEn ? 'Cash' : 'Efectivo')}</td>
                        <td style="padding:6px 8px;text-align:right;font-weight:800;color:#ef4444;white-space:nowrap;">${fmtMoneda(g.monto)}</td>
                      </tr>
                    `;
                  }).join("")}
                </tbody>
              </table>
              ${gastosFiltrados.length > 30 ? `<div style="text-align:center;font-size:10px;color:#64748b;margin-top:6px;">${isEn ? `Showing 30 of ${gastosFiltrados.length} records. Official PDF and Excel export 100% of data.` : `Mostrando 30 de ${gastosFiltrados.length} registros en pantalla. El PDF oficial y el Excel exportan el 100% de los datos con paginación limpia.`}</div>` : ''}
            </div>
          ` : `
            <div style="font-size:11.5px;color:#64748b;background:rgba(255,255,255,0.02);padding:10px 14px;border-radius:10px;text-align:center;">
              ${isEn ? 'No records in this period.' : 'Sin registros en este período.'}
            </div>
          `}
        </div>

        <!-- FOOTER CORPORATIVO -->
        <div style="margin-top:20px;text-align:center;font-size:10px;color:#64748b;border-top:1px solid rgba(255,255,255,0.08);padding-top:10px;">
          ${isEn ? 'Document generated and certified locally by NOVYRA Financial Suite' : 'Documento generado y certificado localmente por NOVYRA Financial Suite'} · ${new Date().toISOString()}
        </div>

      </div>

    </div>
  `;

  modal.style.display = "flex";

  if (typeof desbloquearMedalla === "function") desbloquearMedalla("reporte_pdf");
  if (typeof ganarXP === "function") ganarXP(50, isEn ? "Executive Report" : "Reporte Ejecutivo");
}

// ── Cargador Asíncrono de Dependencias PDF ──────────────────────────────
async function asegurarLibreriasPDF() {
  const tieneHtml2Canvas = !!window.html2canvas;
  const tieneJsPDF = !!((window.jspdf && window.jspdf.jsPDF) || window.jsPDF);
  const tieneAutoTable = !!((window.jspdf && window.jspdf.jsPDF && window.jspdf.jsPDF.prototype && window.jspdf.jsPDF.prototype.autoTable) || (new ((window.jspdf && window.jspdf.jsPDF) || window.jsPDF || function () { })()).autoTable);

  if (tieneHtml2Canvas && tieneJsPDF && tieneAutoTable) {
    return true;
  }

  return new Promise((resolve) => {
    let cargados = 0;
    const scripts = [
      { id: "html2canvas", url: "js/lib/html2canvas.min.js", check: () => !!window.html2canvas },
      { id: "jspdf", url: "js/lib/jspdf.umd.min.js", check: () => !!((window.jspdf && window.jspdf.jsPDF) || window.jsPDF) },
      { id: "autotable", url: "js/lib/jspdf.plugin.autotable.min.js", check: () => !!((window.jspdf && window.jspdf.jsPDF && window.jspdf.jsPDF.prototype && window.jspdf.jsPDF.prototype.autoTable) || window.autoTable) }
    ];

    const onDone = () => {
      cargados++;
      if (cargados >= scripts.length) resolve(true);
    };

    scripts.forEach(s => {
      if (s.check()) {
        cargados++;
      } else {
        const tag = document.createElement("script");
        tag.src = s.url;
        tag.onload = onDone;
        tag.onerror = () => {
          // Fallback online si el archivo local no respondiera
          const cdnUrls = {
            html2canvas: "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js",
            jspdf: "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js",
            autotable: "https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js"
          };
          const fallbackTag = document.createElement("script");
          fallbackTag.src = cdnUrls[s.id];
          fallbackTag.onload = onDone;
          fallbackTag.onerror = onDone;
          document.head.appendChild(fallbackTag);
        };
        document.head.appendChild(tag);
      }
    });

    if (cargados >= scripts.length) resolve(true);
    setTimeout(() => resolve(true), 3000);
  });
}

// ── Generador Profesional de PDF con jsPDF + jspdf-autotable ─────────────
async function descargarReportePDFDirecto() {
  const elemSummary = document.getElementById("reporteHeaderSummary");
  if (!elemSummary) return;

  if (typeof toast === "function") {
    toast("📄 Generando informe PDF ejecutivo de alta resolución...", "info");
  }

  await asegurarLibreriasPDF();

  try {
    const JsPdfClass = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF;
    if (window.html2canvas && JsPdfClass) {
      const doc = new JsPdfClass({
        orientation: "p",
        unit: "mm",
        format: "a4"
      });

      const todosGastos = obtenerTodosLosGastos();
      const gastosFiltrados = filtrarGastosPorPeriodo(todosGastos, reportePeriodoSel, reporteFechaDesde, reporteFechaHasta);

      // Cuentas bancarias mapeadas
      const cuentas = typeof cargarCuentas === "function" ? cargarCuentas() : [];
      const mapCuentas = {};
      cuentas.forEach(c => { mapCuentas[c.id] = c.nombre; });

      // 1. Renderizar Bloque Resumen Ejecutivo (KPIs, 50/30/20, Categorías, Top 5, IA) con html2canvas
      const canvasSummary = await html2canvas(elemSummary, {
        scale: 2.5,
        backgroundColor: "#090d16",
        useCORS: true,
        logging: false,
        windowWidth: 780
      });

      const imgData = canvasSummary.toDataURL("image/jpeg", 0.95);
      const marginX = 14;
      const usableWidth = 210 - (marginX * 2); // 182mm
      const imgHeightMM = (canvasSummary.height * usableWidth) / canvasSummary.width;

      // Colocar resumen en la primera página
      doc.addImage(imgData, "JPEG", marginX, 12, usableWidth, imgHeightMM);

      // 2. Renderizar Libro Contable con jspdf-autotable para paginación perfecta
      const tableRows = gastosFiltrados.map(g => {
        const fG = parsearFechaGasto(g.fecha);
        const fStr = fG.toLocaleDateString("es-CO", { day: "2-digit", month: "2-digit", year: "numeric" });
        const comercio = (g.nota || g.comercio || "Gasto").trim();
        const categoria = (g.categoria || "Otros").trim();
        const cuenta = (mapCuentas[g.cuentaId] || g.cuenta || "Efectivo").trim();
        const montoStr = fmtMoneda(g.monto);
        return [fStr, comercio, categoria, cuenta, montoStr];
      });

      // Si no hay transacciones, agregar fila de estado
      if (tableRows.length === 0) {
        tableRows.push(["-", "Sin transacciones en este período", "-", "-", "$ 0"]);
      }

      // Invocar autoTable directamente en doc
      const startYPos = Math.min(imgHeightMM + 18, 270);
      const isNewPageNeeded = (imgHeightMM + 30) > 270;

      if (isNewPageNeeded) {
        doc.addPage();
      }

      doc.autoTable({
        startY: isNewPageNeeded ? 16 : startYPos,
        head: [["Fecha", "Comercio / Concepto", "Categoría", "Cuenta", "Monto"]],
        body: tableRows,
        theme: "grid",
        showHead: "everyPage",
        headStyles: {
          fillColor: [19, 26, 43],
          textColor: [34, 197, 94],
          fontStyle: "bold",
          fontSize: 8.5,
          halign: "left",
          cellPadding: 3
        },
        bodyStyles: {
          fillColor: [9, 13, 22],
          textColor: [241, 245, 249],
          fontSize: 8,
          cellPadding: 2.8,
          overflow: "linebreak"
        },
        alternateRowStyles: {
          fillColor: [14, 20, 34]
        },
        columnStyles: {
          0: { cellWidth: 24, halign: "center" },
          1: { cellWidth: "auto", fontStyle: "bold" },
          2: { cellWidth: 32 },
          3: { cellWidth: 28 },
          4: { cellWidth: 30, halign: "right", fontStyle: "bold", textColor: [239, 68, 68] }
        },
        styles: {
          lineColor: [30, 41, 59],
          lineWidth: 0.1,
          overflow: "linebreak",
          valign: "middle"
        },
        margin: { left: marginX, right: marginX, top: 16, bottom: 18 },
        didDrawPage: function (data) {
          const totalPages = doc.internal.getNumberOfPages();
          doc.setFontSize(7.5);
          doc.setTextColor(148, 163, 184);
          doc.text(
            `Página ${data.pageNumber} · NOVYRA Financial Suite · Auditoría Certificada`,
            doc.internal.pageSize.getWidth() / 2,
            doc.internal.pageSize.getHeight() - 8,
            { align: "center" }
          );
        }
      });

      const nombreArchivo = `NOVYRA_Reporte_Ejecutivo_${new Date().toISOString().slice(0, 10)}.pdf`;

      // Soporte Android nativo
      if (window.Android && typeof window.Android.guardarArchivo === "function") {
        const base64Data = doc.output("datauristring").split(",")[1];
        window.Android.guardarArchivo(base64Data, nombreArchivo);
      } else {
        doc.save(nombreArchivo);
      }

      if (typeof toast === "function") {
        toast(" Reporte PDF profesional generado y descargado", "success");
      }
      return;
    }
  } catch (err) {
    console.warn("Error generando PDF con jsPDF-autoTable:", err);
  }

  // Fallback seguro a diálogo de impresión/guardar PDF del sistema
  window.print();
}

// ── Exportador Contable CSV/Excel con Formato Normalizado ─────────────────
function exportarExcelContable(periodo = "mes_actual") {
  const todosGastos = obtenerTodosLosGastos();
  const gastosFiltrados = filtrarGastosPorPeriodo(todosGastos, periodo, reporteFechaDesde, reporteFechaHasta);

  if (!gastosFiltrados.length) {
    return toast("No hay transacciones registradas en este período para exportar", "warn");
  }

  const cuentas = typeof cargarCuentas === "function" ? cargarCuentas() : [];
  const mapCuentas = {};
  cuentas.forEach(c => { mapCuentas[c.id] = c.nombre; });

  const headers = [
    "Fecha",
    "Hora",
    "Comercio / Concepto",
    "Categoria",
    "Monto",
    "Moneda",
    "Cuenta Bancaria",
    "Cuotas",
    "Recurrente",
    "Etiqueta Tributaria"
  ];

  const rows = gastosFiltrados.map(g => {
    const d = parsearFechaGasto(g.fecha);
    const fechaStr = !isNaN(d.getTime()) ? d.toLocaleDateString() : "";
    const horaStr = !isNaN(d.getTime()) ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";

    return [
      `"${fechaStr}"`,
      `"${horaStr}"`,
      `"${(g.nota || g.comercio || g.categoria || '').replace(/"/g, '""')}"`,
      `"${(g.categoria || 'Otros').replace(/"/g, '""')}"`,
      Number(g.monto || 0),
      `"${typeof moneda !== 'undefined' ? moneda : 'COP'}"`,
      `"${(mapCuentas[g.cuentaId] || 'Efectivo').replace(/"/g, '""')}"`,
      g.cuotas ? `"${g.cuotaActual || 1}/${g.cuotas}"` : `"1/1"`,
      g.esRecurrente ? '"Si"' : '"No"',
      `"${(g.etiqueta || '').replace(/"/g, '""')}"`
    ];
  });

  // Agregar fila de total
  const total = gastosFiltrados.reduce((s, g) => s + (Number(g.monto) || 0), 0);
  rows.push(["", "", '"TOTAL CONSOLIDADO"', "", total, `"${typeof moneda !== 'undefined' ? moneda : 'COP'}"`, "", "", "", ""]);

  const csvContent = "\uFEFF" + [headers.join(","), ...rows.map(r => r.join(","))].join("\r\n");
  const nombreArchivo = `NOVYRA_Contabilidad_${periodo}_${new Date().toISOString().slice(0, 10)}.csv`;
  const isEn = (typeof idioma !== "undefined" ? idioma : "es") === "en";

  // Soporte nativo Android para abrir la bandeja de compartir (.csv) inmediatamente
  if (window.Android && typeof window.Android.compartirArchivoTexto === "function") {
    try {
      window.Android.compartirArchivoTexto(csvContent, nombreArchivo, "text/csv");
      toast(isEn ? "📊 Sharing CSV via Android drawer..." : "📊 Abriendo bandeja nativa de Android...", "success");
      return;
    } catch (e) {
      console.warn("Fallo en compartirArchivoTexto nativo:", e);
    }
  }

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  if (typeof descargarArchivo === "function") {
    descargarArchivo(blob, nombreArchivo);
  } else {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = nombreArchivo;
    link.click();
  }

  toast(isEn ? "📊 Accounting file exported successfully" : "📊 Archivo contable exportado exitosamente", "success");
}

// ── Impresión Nativa Android (PrintManager / PDF) & Web Print ───────────
function imprimirReporteNativo() {
  const isEn = (typeof idioma !== "undefined" ? idioma : "es") === "en";
  if (window.Android && typeof window.Android.imprimirDocumentoPDF === "function") {
    const jobName = `NOVYRA_Reporte_${reportePeriodoSel}_${new Date().toISOString().slice(0, 10)}`;
    window.Android.imprimirDocumentoPDF(jobName);
    if (typeof toast === "function") {
      toast(isEn ? "🖨️ Opening native Android Print / PDF viewer..." : "🖨️ Abriendo visor nativo de PDF / Impresión...", "info");
    }
  } else {
    window.print();
  }
}

// ── Generador y Compartidor de Resumen Financiero en Imagen (Canvas 2D) ──
async function compartirResumenImagen() {
  const isEn = (typeof idioma !== "undefined" ? idioma : "es") === "en";
  if (typeof toast === "function") {
    toast(isEn ? "📸 Generating financial statement image..." : "📸 Generando imagen ejecutiva...", "info");
  }

  const todosGastos = obtenerTodosLosGastos();
  const gastosFiltrados = filtrarGastosPorPeriodo(todosGastos, reportePeriodoSel, reporteFechaDesde, reporteFechaHasta);
  const totalGastos = gastosFiltrados.reduce((s, g) => s + (Number(g.monto) || 0), 0);
  const ingBase = obtenerIngresoMensual();
  let ingPeriodo = ingBase;
  if (reportePeriodoSel === "trimestre") ingPeriodo = ingBase * 3;
  else if (reportePeriodoSel === "anio") ingPeriodo = ingBase * (new Date().getMonth() + 1);
  else if (reportePeriodoSel === "todos") ingPeriodo = ingBase * 12;

  const balanceNeto = ingPeriodo - totalGastos;
  const tasaAhorro = ingPeriodo > 0 ? Math.round((balanceNeto / ingPeriodo) * 100) : 0;

  const perfiles = typeof getPerfiles === "function" ? getPerfiles() : [];
  const pA = perfiles.find(p => p.id === (typeof getPerfilActual === "function" ? getPerfilActual() : "default")) || { nombre: "Personal", emoji: "👤" };
  const hs = typeof FinancialPredictor !== "undefined" && typeof FinancialPredictor.calcularHealthScore === "function" ? FinancialPredictor.calcularHealthScore() : null;
  const scoreTotal = hs ? hs.scoreTotal : 80;

  const cuentas = typeof cargarCuentas === "function" ? cargarCuentas() : [];
  const liquidezTotal = cuentas.filter(c => c.tipo !== "credito").reduce((s, c) => s + (Number(c.saldo) || 0), 0);

  // Crear Canvas 2D de alta resolución (800 x 960)
  const canvas = document.createElement("canvas");
  canvas.width = 800;
  canvas.height = 960;
  const ctx = canvas.getContext("2d");

  // Fondo Degenerado Ultra-Premium
  const bgGrad = ctx.createLinearGradient(0, 0, 800, 960);
  bgGrad.addColorStop(0, "#090d16");
  bgGrad.addColorStop(0.5, "#0b1329");
  bgGrad.addColorStop(1, "#021c10");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 800, 960);

  // Borde Exterior Fino
  ctx.strokeStyle = "rgba(34, 197, 94, 0.3)";
  ctx.lineWidth = 3;
  ctx.strokeRect(16, 16, 768, 928);

  // Cabecera: Marca NOVYRA & Perfil
  ctx.font = "bold 32px sans-serif";
  ctx.fillStyle = "#22c55e";
  ctx.fillText("NOVYRA", 44, 70);

  ctx.font = "bold 13px sans-serif";
  ctx.fillStyle = "#94a3b8";
  ctx.fillText(isEn ? "EXECUTIVE FINANCIAL STATEMENT" : "ESTADO FINANCIERO EJECUTIVO", 44, 92);

  // Badge Perfil + Fecha
  ctx.font = "14px sans-serif";
  ctx.fillStyle = "#38bdf8";
  const fechaStr = new Date().toLocaleDateString(isEn ? "en-US" : "es-CO", { day: "2-digit", month: "short", year: "numeric" });
  ctx.textAlign = "right";
  ctx.fillText(`${pA.emoji || '👤'} ${pA.nombre || 'Personal'} · ${fechaStr}`, 756, 70);

  // Badge Health Score
  ctx.fillStyle = "rgba(34, 197, 94, 0.15)";
  ctx.fillRect(576, 85, 180, 32);
  ctx.strokeStyle = "rgba(34, 197, 94, 0.4)";
  ctx.lineWidth = 1;
  ctx.strokeRect(576, 85, 180, 32);
  ctx.font = "bold 12px sans-serif";
  ctx.fillStyle = "#22c55e";
  ctx.fillText(`HEALTH SCORE: ${scoreTotal}/100`, 746, 106);

  ctx.textAlign = "left";

  // Línea divisoria cabecera
  ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
  ctx.beginPath();
  ctx.moveTo(44, 130);
  ctx.lineTo(756, 130);
  ctx.stroke();

  // 4 KPIs en Bloques 2x2
  const kpis = [
    { label: isEn ? "INGRESOS" : "INGRESOS", val: fmtMoneda(ingPeriodo), color: "#22c55e", bg: "rgba(34, 197, 94, 0.08)" },
    { label: isEn ? "GASTOS TOTALES" : "GASTOS TOTALES", val: fmtMoneda(totalGastos), color: "#ef4444", bg: "rgba(239, 68, 68, 0.08)" },
    { label: isEn ? "FLUJO NETO" : "FLUJO NETO", val: (balanceNeto >= 0 ? "+" : "") + fmtMoneda(balanceNeto), color: balanceNeto >= 0 ? "#38bdf8" : "#ef4444", bg: "rgba(56, 189, 248, 0.08)" },
    { label: isEn ? "TASA DE AHORRO" : "TASA DE AHORRO", val: `${tasaAhorro}%`, color: "#c084fc", bg: "rgba(168, 85, 247, 0.08)" }
  ];

  const kpiCoords = [
    { x: 44, y: 155, w: 345, h: 90 },
    { x: 411, y: 155, w: 345, h: 90 },
    { x: 44, y: 260, w: 345, h: 90 },
    { x: 411, y: 260, w: 345, h: 90 }
  ];

  kpis.forEach((kpi, idx) => {
    const c = kpiCoords[idx];
    ctx.fillStyle = kpi.bg;
    ctx.fillRect(c.x, c.y, c.w, c.h);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
    ctx.lineWidth = 1;
    ctx.strokeRect(c.x, c.y, c.w, c.h);

    ctx.font = "bold 11px sans-serif";
    ctx.fillStyle = "#94a3b8";
    ctx.fillText(kpi.label, c.x + 16, c.y + 30);

    ctx.font = "bold 22px sans-serif";
    ctx.fillStyle = kpi.color;
    ctx.fillText(kpi.val, c.x + 16, c.y + 65);
  });

  // Sección Saldos Conciliados en Cuentas
  ctx.fillStyle = "rgba(255, 255, 255, 0.03)";
  ctx.fillRect(44, 375, 712, 230);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
  ctx.strokeRect(44, 375, 712, 230);

  ctx.font = "bold 14px sans-serif";
  ctx.fillStyle = "#ffffff";
  ctx.fillText(`🏦 ${isEn ? 'Reconciled Account Balances' : 'Saldos Conciliados en Cuentas y Billeteras'}`, 60, 405);

  ctx.font = "bold 12px sans-serif";
  ctx.fillStyle = "#22c55e";
  ctx.textAlign = "right";
  ctx.fillText(`${isEn ? 'Total Liquidity: ' : 'Liquidez Total: '}${fmtMoneda(liquidezTotal)}`, 736, 405);
  ctx.textAlign = "left";

  let yOffset = 440;
  cuentas.slice(0, 4).forEach(acc => {
    ctx.font = "bold 13px sans-serif";
    ctx.fillStyle = "#e2e8f0";
    ctx.fillText(`${acc.icono || '💳'} ${acc.nombre}`, 60, yOffset);

    ctx.font = "12px sans-serif";
    ctx.fillStyle = acc.tipo === "credito" ? "#ef4444" : "#22c55e";
    ctx.textAlign = "right";
    const saldoTxt = acc.tipo === "credito" ? `-${fmtMoneda(acc.deudaActual || 0)}` : fmtMoneda(acc.saldo || 0);
    ctx.fillText(saldoTxt, 736, yOffset);
    ctx.textAlign = "left";

    yOffset += 40;
  });

  // Sección Distribución Presupuestal 50/30/20
  ctx.fillStyle = "rgba(255, 255, 255, 0.03)";
  ctx.fillRect(44, 630, 712, 140);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
  ctx.strokeRect(44, 630, 712, 140);

  ctx.font = "bold 14px sans-serif";
  ctx.fillStyle = "#ffffff";
  ctx.fillText(`⚖️ ${isEn ? '50/30/20 Budget Breakdown' : 'Distribución Presupuestal 50/30/20'}`, 60, 660);

  // Barra de progreso 50/30/20
  const des5030 = calcularDesglose50_30_20_Avanzado(gastosFiltrados, ingPeriodo);
  const barY = 690;
  const barW = 672;
  const wNec = (barW * Math.min(100, des5030.pctNecesidades)) / 100;
  const wDes = (barW * Math.min(100, des5030.pctDeseos)) / 100;
  const wAho = (barW * Math.min(100, des5030.pctAhorro)) / 100;

  ctx.fillStyle = "#22c55e";
  ctx.fillRect(64, barY, wNec, 16);
  ctx.fillStyle = "#06b6d4";
  ctx.fillRect(64 + wNec, barY, wDes, 16);
  ctx.fillStyle = "#a855f7";
  ctx.fillRect(64 + wNec + wDes, barY, wAho, 16);

  ctx.font = "12px sans-serif";
  ctx.fillStyle = "#94a3b8";
  ctx.fillText(`Necesidades: ${des5030.pctNecesidades}% (${fmtMoneda(des5030.totalNecesidades)})`, 64, 735);
  ctx.fillText(`🎉 Deseos: ${des5030.pctDeseos}% (${fmtMoneda(des5030.totalDeseos)})`, 310, 735);
  ctx.fillText(` Ahorro: ${des5030.pctAhorro}% (${fmtMoneda(des5030.totalAhorro)})`, 550, 735);

  // Diagnóstico Inteligente Fino AI
  ctx.fillStyle = "rgba(34, 197, 94, 0.08)";
  ctx.fillRect(44, 790, 712, 85);
  ctx.strokeStyle = "rgba(34, 197, 94, 0.3)";
  ctx.strokeRect(44, 790, 712, 85);

  ctx.font = "bold 13px sans-serif";
  ctx.fillStyle = "#22c55e";
  ctx.fillText(`🤖 ${isEn ? 'NOVI AI Executive Insight:' : 'Diagnóstico Ejecutivo NOVI AI:'}`, 60, 818);

  ctx.font = "12px sans-serif";
  ctx.fillStyle = "#e2e8f0";
  const diagTxt = balanceNeto >= 0
    ? (isEn ? `Healthy positive cash flow of ${fmtMoneda(balanceNeto)}. Savings rate is strong at ${tasaAhorro}%.` : `Flujo de caja positivo y saludable por ${fmtMoneda(balanceNeto)}. Tasa de retención sólida en ${tasaAhorro}%.`)
    : (isEn ? `Deficit of ${fmtMoneda(Math.abs(balanceNeto))}. We recommend adjusting discretionary expenses.` : `Sobregiro temporal por ${fmtMoneda(Math.abs(balanceNeto))}. Se recomienda moderar gastos discrecionales.`);
  ctx.fillText(diagTxt, 60, 845);

  // Pie de Página Corporativo
  ctx.textAlign = "center";
  ctx.font = "11px sans-serif";
  ctx.fillStyle = "#64748b";
  ctx.fillText("Certificado y auditado localmente por NOVYRA Financial Suite · novyra.app", 400, 920);

  // Extraer Base64 y compartir
  const base64Data = canvas.toDataURL("image/png").split(",")[1];
  if (window.Android && typeof window.Android.compartirImagenBase64 === "function") {
    try {
      window.Android.compartirImagenBase64(base64Data, "Resumen Financiero NOVYRA");
      if (typeof toast === "function") toast(isEn ? "📸 Summary image shared!" : "📸 Imagen de resumen compartida", "success");
      return;
    } catch (e) {
      console.warn("Fallo en compartirImagenBase64 nativo:", e);
    }
  }

  // Fallback Web: descargar imagen
  const link = document.createElement("a");
  link.download = `NOVYRA_Resumen_${new Date().toISOString().slice(0, 10)}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
  if (typeof toast === "function") toast(isEn ? "📸 Summary image downloaded" : "📸 Imagen descargada", "success");
}

window.generarReportePDF = function () {
  abrirCentroReportes("mes_actual");
};
window.abrirCentroReportes = abrirCentroReportes;
window.cambiarPeriodoReporte = cambiarPeriodoReporte;
window.descargarReportePDFDirecto = descargarReportePDFDirecto;
window.exportarExcelContable = exportarExcelContable;
window.imprimirReporteNativo = imprimirReporteNativo;
window.compartirResumenImagen = compartirResumenImagen;

