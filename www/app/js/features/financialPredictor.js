// ══════════════════════════════════════════════════════════════════════════
// NOVYRA FINANCIAL PREDICTOR, HEALTH SCORE & WHAT-IF SIMULATOR V6.0 (PHASE 10)
// Suite Predictiva de Flujo de Caja, Score de Salud Financiera y Simulador de Compras
// ══════════════════════════════════════════════════════════════════════════

window.FinancialPredictor = (function () {
  let tabActual = "health"; // "health" | "forecast" | "whatif" | "chat"

  // ── 1. CÁLCULO DEL SCORE DE SALUD FINANCIERA (0 - 100 PTS) ─────────────
  function calcularHealthScore() {
    const ahora = new Date();
    const mesActual = ahora.getMonth();
    const anioActual = ahora.getFullYear();

    let listaGastos = [];
    if (typeof gastos !== "undefined" && Array.isArray(gastos) && gastos.length > 0) {
      listaGastos = gastos;
    } else if (typeof window.gastos !== "undefined" && Array.isArray(window.gastos) && window.gastos.length > 0) {
      listaGastos = window.gastos;
    } else {
      try {
        const k = typeof claveP === "function" ? claveP("gastos") : "gastos";
        const raw = localStorage.getItem(k) || localStorage.getItem("gastos");
        if (raw) listaGastos = JSON.parse(raw);
      } catch(e) {}
    }
    if (!Array.isArray(listaGastos)) listaGastos = [];

    const fnParse = typeof parseFechaLocal === "function" ? parseFechaLocal : function(fStr) {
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
    };

    // Gastos del mes actual
    const gastosMes = listaGastos.filter(g => {
      const f = fnParse(g.fecha);
      return f.getMonth() === mesActual && f.getFullYear() === anioActual;
    });
    const totalGastosMes = gastosMes.reduce((acc, g) => acc + (Number(g.monto || g.valor) || 0), 0);

    // Ingresos del mes
    const ingBase = (window.meta && window.meta.ingreso) ? Number(window.meta.ingreso) : (typeof meta !== "undefined" && meta && meta.ingreso ? Number(meta.ingreso) : 0);
    let ingresoMensual = ingBase > 0 ? ingBase : (totalGastosMes > 0 ? totalGastosMes * 1.3 : 2500000);

    // Total de Deudas
    const deudasArr = typeof cargarDeudas === "function" ? cargarDeudas() : (Array.isArray(window.deudas) ? window.deudas : (typeof deudas !== "undefined" && Array.isArray(deudas) ? deudas : []));
    const deudasMias = deudasArr.filter(d => (d.tipo === "debo" || d.tipo === "yo_debo" || !d.tipo) && !d.pagada);
    const totalDeuda = deudasMias.reduce((acc, d) => acc + (Number(d.monto) || 0), 0);

    // Liquidez y Cuentas
    let totalLiquidez = 0;
    if (typeof obtenerDisponibleReal === "function") {
      totalLiquidez = obtenerDisponibleReal();
    } else if (typeof cargarCuentas === "function") {
      const ctas = cargarCuentas();
      if (Array.isArray(ctas) && ctas.length > 0) {
        totalLiquidez = ctas.filter(c => c.tipo !== "credito").reduce((a, c) => a + (Number(c.saldo) || 0), 0);
      } else {
        totalLiquidez = Math.max(0, ingresoMensual - totalGastosMes);
      }
    } else if (typeof cuentas !== "undefined" && Array.isArray(cuentas)) {
      totalLiquidez = cuentas.filter(c => c.tipo !== "credito").reduce((a, c) => a + (Number(c.saldo) || 0), 0);
    } else {
      totalLiquidez = Math.max(0, ingresoMensual - totalGastosMes);
    }

    // ── PILAR 1: Tasa de Ahorro (0 a 25 pts) ──
    const ahorroMes = Math.max(0, ingresoMensual - totalGastosMes);
    const tasaAhorroPct = ingresoMensual > 0 ? (ahorroMes / ingresoMensual) * 100 : 0;
    let scorePilarAhorro = 2;
    if (tasaAhorroPct >= 30) scorePilarAhorro = 25;
    else if (tasaAhorroPct >= 20) scorePilarAhorro = 20;
    else if (tasaAhorroPct >= 10) scorePilarAhorro = 14;
    else if (tasaAhorroPct > 0) scorePilarAhorro = 8;

    // ── PILAR 2: Carga de Deuda (0 a 20 pts) ──
    const ratioDeuda = ingresoMensual > 0 ? (totalDeuda / ingresoMensual) : 0;
    let scorePilarDeuda = 2;
    if (totalDeuda === 0) scorePilarDeuda = 20;
    else if (ratioDeuda <= 0.3) scorePilarDeuda = 16;
    else if (ratioDeuda <= 0.6) scorePilarDeuda = 11;
    else if (ratioDeuda <= 1.0) scorePilarDeuda = 6;

    // ── PILAR 3: Fondo de Emergencia (0 a 20 pts) ──
    const gastoMensualPromedio = totalGastosMes > 0 ? totalGastosMes : (ingresoMensual * 0.7);
    const mesesColchon = gastoMensualPromedio > 0 ? (totalLiquidez / gastoMensualPromedio) : 0;
    let scorePilarFondo = 1;
    if (mesesColchon >= 6) scorePilarFondo = 20;
    else if (mesesColchon >= 3) scorePilarFondo = 15;
    else if (mesesColchon >= 1) scorePilarFondo = 10;
    else if (mesesColchon > 0.3) scorePilarFondo = 5;

    // ── PILAR 4: Disciplina de Presupuesto (0 a 20 pts) ──
    let scorePilarPresupuesto = 15;
    if (typeof presupuesto !== "undefined" && presupuesto && Object.keys(presupuesto).length > 0) {
      let categoriasExcedidas = 0;
      let totalCategorias = 0;
      const gastosPorCat = {};
      gastosMes.forEach(g => { gastosPorCat[g.categoria] = (gastosPorCat[g.categoria] || 0) + g.monto; });

      for (const [cat, limite] of Object.entries(presupuesto)) {
        if (Number(limite) > 0) {
          totalCategorias++;
          if ((gastosPorCat[cat] || 0) > Number(limite)) {
            categoriasExcedidas++;
          }
        }
      }
      if (totalCategorias > 0) {
        const pctCumplido = ((totalCategorias - categoriasExcedidas) / totalCategorias);
        scorePilarPresupuesto = Math.round(pctCumplido * 20);
      }
    }

    // ── PILAR 5: Diversificación & Metas (0 a 15 pts) ──
    let scorePilarDiversificacion = 8;
    const invArr = Array.isArray(window.inversiones) ? window.inversiones : [];
    const metasArr = Array.isArray(window.metas) ? window.metas : [];
    if (invArr.length > 0 && metasArr.length > 0) scorePilarDiversificacion = 15;
    else if (invArr.length > 0 || metasArr.length > 0) scorePilarDiversificacion = 12;
    else scorePilarDiversificacion = 6;

    const scoreTotal = Math.min(100, Math.max(0, scorePilarAhorro + scorePilarDeuda + scorePilarFondo + scorePilarPresupuesto + scorePilarDiversificacion));

    const isEn = (typeof idioma !== "undefined" ? idioma : "es") === "en";
    let nivel = {
      titulo: isEn ? "At Risk" : "En Riesgo",
      color: "#ef4444",
      icon: "alert",
      badge: isEn ? "CRITICAL" : "CRÍTICO",
      desc: isEn ? "Your finances require immediate adjustments to avoid overdrafts and excess debt." : "Tus finanzas requieren ajustes inmediatos para evitar sobreendeudamiento."
    };
    if (scoreTotal >= 85) {
      nivel = {
        titulo: isEn ? "Financial Freedom" : "Libertad Financiera",
        color: "#22c55e",
        icon: "award",
        badge: isEn ? "EXCELLENT" : "EXCELENTE",
        desc: isEn ? "Elite financial health! You are building solid, long-term wealth." : "¡Salud financiera de clase élite! Estás construyendo patrimonio sólido."
      };
    } else if (scoreTotal >= 70) {
      nivel = {
        titulo: isEn ? "Healthy and Stable" : "Saludable y Estable",
        color: "#06b6d4",
        icon: "check",
        badge: isEn ? "HEALTHY" : "SALUDABLE",
        desc: isEn ? "Your finances are doing great. Keep up the savings and investing habit." : "Tus finanzas van muy bien. Mantén el hábito de ahorro e inversión."
      };
    } else if (scoreTotal >= 50) {
      nivel = {
        titulo: isEn ? "Moderate / Vulnerable" : "Moderado / Vulnerable",
        color: "#f59e0b",
        icon: "sparkles",
        badge: isEn ? "REGULAR" : "REGULAR",
        desc: isEn ? "Decent control, but you need to build your emergency fund and trim micro-expenses." : "Tienes buen control, pero falta reforzar tu fondo de emergencia y reducir gastos."
      };
    }

    const recomendaciones = [];
    if (tasaAhorroPct < 20) {
      recomendaciones.push({
        icono: "sparkles",
        titulo: isEn ? "Raise your savings rate to 20%" : "Eleva tu tasa de ahorro al 20%",
        detalle: isEn
          ? `You currently retain ${tasaAhorroPct.toFixed(1)}%. Audit subscriptions and impulse buys to free an extra 10%.`
          : `Actualmente retienes el ${tasaAhorroPct.toFixed(1)}%. Audita tus suscripciones y micro-gastos para liberar un 10% adicional.`
      });
    }
    if (mesesColchon < 3) {
      recomendaciones.push({
        icono: "shield",
        titulo: isEn ? "Build your 3-Month Emergency Cushion" : "Construye tu Colchón de 3 Meses",
        detalle: isEn
          ? `Your liquidity covers ${mesesColchon.toFixed(1)} months of expenses. Set a savings goal of ${typeof fmtMoneda === "function" ? fmtMoneda(Math.round(gastoMensualPromedio * 3)) : '$' + Math.round(gastoMensualPromedio * 3)}.`
          : `Tu liquidez cubre ${mesesColchon.toFixed(1)} meses de gastos. Crea una meta de ahorro para emergencias de ${typeof fmtMoneda === "function" ? fmtMoneda(Math.round(gastoMensualPromedio * 3)) : '$' + Math.round(gastoMensualPromedio * 3)}.`
      });
    }
    if (totalDeuda > 0) {
      recomendaciones.push({
        icono: "zap",
        titulo: isEn ? "Apply Debt Snowball Method" : "Aplica Método Bola de Nieve en Deudas",
        detalle: isEn
          ? `You have ${typeof fmtMoneda === "function" ? fmtMoneda(totalDeuda) : '$' + totalDeuda} in active debts. Prioritize paying off the smallest one first for quick psychological momentum.`
          : `Tienes ${typeof fmtMoneda === "function" ? fmtMoneda(totalDeuda) : '$' + totalDeuda} en deudas. Prioriza liquidar la más pequeña para ganar victorias rápidas.`
      });
    }

    return {
      scoreTotal,
      nivel,
      pilares: {
        ahorro: { score: scorePilarAhorro, max: 25, label: isEn ? "Savings Rate" : "Tasa de Ahorro", valor: `${tasaAhorroPct.toFixed(1)}%` },
        deuda: { score: scorePilarDeuda, max: 20, label: isEn ? "Debt Load" : "Carga de Deuda", valor: totalDeuda > 0 ? (typeof fmtMoneda === "function" ? fmtMoneda(totalDeuda) : '$' + totalDeuda) : (isEn ? "Debt-free" : "Sin deudas") },
        fondo: { score: scorePilarFondo, max: 20, label: isEn ? "Emergency Fund" : "Fondo Emergencia", valor: `${mesesColchon.toFixed(1)} ${isEn ? "months" : "meses"}` },
        presupuesto: { score: scorePilarPresupuesto, max: 20, label: isEn ? "Budget Discipline" : "Control Presupuesto", valor: `${Math.round((scorePilarPresupuesto/20)*100)}%` },
        diversificacion: { score: scorePilarDiversificacion, max: 15, label: isEn ? "Diversification" : "Diversificación", valor: invArr.length > 0 ? `${invArr.length} ${isEn ? "assets" : "activos"}` : (isEn ? "Cash only" : "Solo efectivo") }
      },
      recomendaciones,
      ingresoMensual,
      totalGastosMes,
      totalLiquidez,
      totalDeuda
    };
  }

  // ── 2. PREDICTOR DE FLUJO DE CAJA & BURN RATE A FIN DE MES ─────────────
  function calcularPrediccionFinDeMes() {
    const ahora = new Date();
    const diaActual = ahora.getDate();
    const ultimoDiaMes = new Date(ahora.getFullYear(), ahora.getMonth() + 1, 0).getDate();
    const diasRestantes = Math.max(1, ultimoDiaMes - diaActual);

    const health = calcularHealthScore();
    const gastosMes = health.totalGastosMes;
    const ingreso = health.ingresoMensual;
    const disponible = health.totalLiquidez;

    const burnRateDiario = diaActual > 0 ? (gastosMes / diaActual) : 0;

    let suscripcionesPendientesMonto = 0;
    let suscripcionesPendientesLista = [];
    const radarSubs = typeof SubscriptionsRadar !== "undefined" && typeof SubscriptionsRadar.cargarSuscripciones === "function"
      ? SubscriptionsRadar.cargarSuscripciones()
      : (Array.isArray(window.suscripcionesRadar) ? window.suscripcionesRadar : []);
    radarSubs.forEach(s => {
      const costo = Number(s.monto) || Number(s.costo) || 0;
      if (s.estado !== "cancelada" && s.diaCobro > diaActual && s.diaCobro <= ultimoDiaMes) {
        suscripcionesPendientesMonto += costo;
        suscripcionesPendientesLista.push(s);
      }
    });

    const gastoProyectadoRestante = (burnRateDiario * diasRestantes) + suscripcionesPendientesMonto;
    const gastoProyectadoTotal = gastosMes + gastoProyectadoRestante;
    const balanceProyectadoFinDeMes = ingreso - gastoProyectadoTotal;

    let diaCero = null;
    let tieneRiesgoSobregiro = false;
    if (burnRateDiario > 0) {
      const diasDeVidaRestantes = Math.floor(disponible / burnRateDiario);
      if (diasDeVidaRestantes < diasRestantes && disponible < gastoProyectadoRestante) {
        diaCero = Math.min(ultimoDiaMes, diaActual + diasDeVidaRestantes);
        tieneRiesgoSobregiro = true;
      }
    }

    return {
      diaActual,
      ultimoDiaMes,
      diasRestantes,
      gastosMesHastaHoy: gastosMes,
      burnRateDiario,
      suscripcionesPendientesMonto,
      suscripcionesPendientesLista,
      gastoProyectadoTotal,
      balanceProyectadoFinDeMes,
      tieneRiesgoSobregiro,
      diaCero,
      ingresoMensual: ingreso,
      disponibleActual: disponible
    };
  }

  // ── 3. SIMULADOR DE ESCENARIOS "WHAT-IF" ────────────────────────────────
  function simularCompraWhatIf(montoCompra, cuotas = 1, tasaInteresEA = 28.5) {
    const monto = Number(montoCompra) || 0;
    const numCuotas = Math.max(1, parseInt(cuotas) || 1);
    const health = calcularHealthScore();
    const pred = calcularPrediccionFinDeMes();

    let cuotaMensual = monto;
    let interesesTotales = 0;

    if (numCuotas > 1 && tasaInteresEA > 0) {
      const tasaMensual = Math.pow(1 + (tasaInteresEA / 100), 1 / 12) - 1;
      cuotaMensual = (monto * tasaMensual) / (1 - Math.pow(1 + tasaMensual, -numCuotas));
      interesesTotales = (cuotaMensual * numCuotas) - monto;
    } else if (numCuotas > 1) {
      cuotaMensual = monto / numCuotas;
    }

    const impactoMesActual = numCuotas === 1 ? monto : cuotaMensual;
    const nuevoBalanceProyectado = pred.balanceProyectadoFinDeMes - impactoMesActual;
    const nuevoDisponible = pred.disponibleActual - impactoMesActual;

    // Cálculo de horas de trabajo requeridas
    const horasTrabajoPorMes = 160; // estándar 40h/semana x 4 semanas
    const valorHora = health.ingresoMensual > 0 ? (health.ingresoMensual / horasTrabajoPorMes) : 15000;
    const horasTrabajoRequeridas = Math.round((monto + interesesTotales) / valorHora);

    let veredicto = { badge: "COMPRA SEGURA", color: "#22c55e", icon: "check", mensaje: "Tienes la capacidad financiera para absorber esta compra sin comprometer tu estabilidad." };
    if (nuevoBalanceProyectado < 0 || nuevoDisponible < 0) {
      veredicto = { badge: "ALTO RIESGO DE SOBREGIRO", color: "#ef4444", emoji: "🛑", mensaje: "Esta compra causará déficit en tu mes actual. Te recomendamos posponerla o ahorrar primero." };
    } else if (nuevoBalanceProyectado < (health.ingresoMensual * 0.1) || cuotaMensual > (health.ingresoMensual * 0.25)) {
      veredicto = { badge: "COMPRA AJUSTADA", color: "#f59e0b", emoji: "⚠️", mensaje: "La compra es viable, pero reducirá significativamente tu margen de seguridad para imprevistos." };
    }

    return {
      monto,
      numCuotas,
      cuotaMensual,
      interesesTotales,
      impactoMesActual,
      nuevoBalanceProyectado,
      nuevoDisponible,
      horasTrabajoRequeridas,
      veredicto
    };
  }

  let drawerPredictivoAbierto = false;
  let tabDrawerActual = "health";

  // ── 4. RENDERIZADOR DE INTERFAZ UNIFICADA EN #sec-ia (GEMINI FULL-SCREEN) ──
  function renderVistaPredictor(forzar = false) {
    const container = document.getElementById("sec-ia");
    if (!container) return;

    const isEn = (typeof idioma !== "undefined" ? idioma : "es") === "en";
    const esClaro = document.body.classList.contains("claro") || document.body.classList.contains("light") || (typeof tema !== "undefined" && tema === "light");
    const personalidad = localStorage.getItem("novi_personalidad") || "analista";
    const badgePersonalidad = personalidad === "roast"
      ? (isEn ? "NO-FILTER" : "SIN FILTRO")
      : personalidad === "coach"
      ? (isEn ? "ALLY COACH" : "COACH ALIADO")
      : (isEn ? "PRO ANALYST" : "ANALISTA PRO");

    const screenExistente = container.querySelector(".gemini-chat-screen");
    const chatBox = document.getElementById("iaChatBox");

    // Si ya existe la estructura del chat Gemini y no se fuerza un reinicio,
    // preservamos los mensajes y actualizamos los chips de personalidad
    if (!forzar && screenExistente && chatBox && chatBox.children.length > 0) {
      container.querySelectorAll(".gemini-pers-chip").forEach(ch => {
        ch.classList.toggle("activo", ch.getAttribute("data-pers") === personalidad);
      });
      if (typeof restaurarChatEnContenedores === "function") {
        restaurarChatEnContenedores();
      }
      return;
    }

    const health = calcularHealthScore();
    const pred = calcularPrediccionFinDeMes();
    const fmt = typeof fmtMoneda === "function" ? fmtMoneda : (v) => `$${Number(v).toLocaleString()}`;

    container.innerHTML = `
      <div class="gemini-chat-screen">
        <!-- 1. BARRA SUPERIOR COMPACTA ESTILO GEMINI -->
        <div class="gemini-top-bar" id="noviPersonalidadBar">
            <button class="gemini-pers-chip ${personalidad === 'analista' ? 'activo' : ''}" data-pers="analista" onclick="cambiarPersonalidadNovi('analista')">
              ${isEn ? "Pro Analyst" : "Analista Pro"}
            </button>
            <button class="gemini-pers-chip ${personalidad === 'roast' ? 'activo' : ''}" data-pers="roast" onclick="cambiarPersonalidadNovi('roast')">
              ${isEn ? "No-Filter (Roast)" : "Sin Filtro (Roast)"}
            </button>
            <button class="gemini-pers-chip ${personalidad === 'coach' ? 'activo' : ''}" data-pers="coach" onclick="cambiarPersonalidadNovi('coach')">
              ${isEn ? "Ally Coach" : "Coach Aliado"}
            </button>
          <button class="gemini-btn-predictivo" onclick="FinancialPredictor.togglePanelPredictivo()">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg> <span>${isEn ? "Predictive Panel" : "Panel Predictivo"}</span>
          </button>
        </div>

        <!-- 2. LIENZO DE CONVERSACIÓN ABIERTO (SIN CAJAS ENCERRADAS) -->
        <div id="iaChatBox" class="gemini-chat-canvas">
          <div class="ai-msg bot gemini-msg-bot">
            <div class="gemini-bot-header">
              <span class="gemini-bot-sparkle">NOVI AI</span>
              <span class="gemini-bot-badge">${badgePersonalidad}</span>
            </div>
            <div class="gemini-bot-content">
              ${isEn
                ? "Hello! I'm NOVI AI, your executive financial intelligence copilot. I've synced your real-time bank balances, Burn Rate, and predictive health score. Tell me an expense to record, attach a receipt photo, or ask me for financial strategy!"
                : "¡Hola! Soy NOVI AI, tu copiloto de inteligencia financiera ejecutiva. He sincronizado tus saldos bancarios en tiempo real, tu Burn Rate y tu salud predictiva. Puedes pedirme que anote un gasto, adjuntar la foto de una factura, o pedirme una estrategia financiera."}
            </div>
          </div>
        </div>

        <!-- 3. BASE INFERIOR: CHIPS DE SUGERENCIAS + CÁPSULA GEMINI -->
        <div class="gemini-bottom-bar">
          <div class="gemini-quick-chips">
            <button class="gemini-quick-chip" onclick="FinancialPredictor.enviarPreguntaRapida('¿Llegaré con dinero a fin de mes o tengo riesgo de sobregiro?')">
              ${isEn ? "¿Reach month-end?" : "¿Llegaré a fin de mes?"}
            </button>
            <button class="gemini-quick-chip" onclick="FinancialPredictor.enviarPreguntaRapida('Audita mis gastos hormiga de este mes')">
              ${isEn ? "Audit small expenses" : "Gastos hormiga"}
            </button>
            <button class="gemini-quick-chip" onclick="FinancialPredictor.enviarPreguntaRapida('¿Cómo organizar mi sueldo con la regla 50/30/20?')">
              ${isEn ? "50/30/20 Rule" : "Regla 50/30/20"}
            </button>
            <button class="gemini-quick-chip" onclick="FinancialPredictor.enviarPreguntaRapida('¿Cuánto dinero seguro puedo gastar este fin de semana?')">
              ${isEn ? "Weekend budget" : "Presupuesto finde"}
            </button>
            <button class="gemini-quick-chip" onclick="FinancialPredictor.enviarPreguntaRapida('¿Qué recorte inteligente puedo hacer hoy?')">
              ${isEn ? "Smart cut" : "Recorte inteligente"}
            </button>
          </div>

          <div class="gemini-input-pill">
            <input type="file" id="iaImgInput" accept="image/*" style="display:none;" onchange="procesarImagenChatIA(event)">
            <input type="text" id="iaPrompt" placeholder="${isEn ? "Ask NOVI AI..." : "Pregúntale a NOVI..."}" onkeydown="if(event.key==='Enter')enviarPromptIA()">
            <button id="btnAttachImageIA" class="gemini-pill-btn" onclick="abrirCamaraChatIA('iaImgInput')" title="${isEn ? "Attach receipt/photo" : "Adjuntar foto o recibo"}"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg></button>
            <button id="btnMicIA" class="gemini-pill-btn" onclick="iniciarDictadoVozIA()" title="${isEn ? "Voice input" : "Dictar por voz"}"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg></button>
            <button id="btnEnviarChatIA" class="gemini-send-btn" onclick="enviarPromptIA()" aria-label="${isEn ? "Send" : "Enviar"}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="19" x2="12" y2="5"></line><polyline points="5 12 12 5 19 12"></polyline></svg></button>
          </div>
        </div>

        <!-- 4. MODAL / DRAWER COLAPSABLE: PANEL PREDICTIVO -->
        <div id="panelPredictivoModal" class="gemini-predictivo-drawer" style="display:${drawerPredictivoAbierto ? 'flex' : 'none'};">
          <div class="gemini-drawer-backdrop" onclick="FinancialPredictor.togglePanelPredictivo(false)"></div>
          <div class="gemini-drawer-sheet">
            <div class="gemini-drawer-handle"></div>
            <div class="gemini-drawer-header">
              <div style="display:flex;align-items:center;gap:8px;">
                <span style="font-size:18px;">📊</span>
                <span style="font-size:15px;font-weight:900;color:var(--text);">${isEn ? "Predictive Financial Panel" : "Panel Predictivo & Métricas"}</span>
              </div>
              <button class="gemini-drawer-close" onclick="FinancialPredictor.togglePanelPredictivo(false)">✕</button>
            </div>

            <!-- TABS DEL PANEL PREDICTIVO -->
            <div class="gemini-drawer-tabs">
              <button class="gemini-drawer-tab ${tabDrawerActual === 'health' ? 'activo' : ''}" data-tab="health" onclick="FinancialPredictor.cambiarTabDrawer('health')">
                🛡️ Health
              </button>
              <button class="gemini-drawer-tab ${tabDrawerActual === 'forecast' ? 'activo' : ''}" data-tab="forecast" onclick="FinancialPredictor.cambiarTabDrawer('forecast')">
                🔮 ${isEn ? "Forecast" : "Fin de Mes"}
              </button>
              <button class="gemini-drawer-tab ${tabDrawerActual === 'whatif' ? 'activo' : ''}" data-tab="whatif" onclick="FinancialPredictor.cambiarTabDrawer('whatif')">
                🛍️ What-If
              </button>
            </div>

            <div id="geminiDrawerBody" class="gemini-drawer-body">
              ${tabDrawerActual === 'health' ? renderTabHealthScore(health, fmt) : (tabDrawerActual === 'forecast' ? renderTabForecast(pred, fmt) : renderTabWhatIf(health, pred, fmt))}
            </div>
          </div>
        </div>
      </div>
    `;

    if (typeof lucide !== "undefined") {
      lucide.createIcons();
    }
    if (typeof restaurarChatEnContenedores === "function") {
      setTimeout(restaurarChatEnContenedores, 50);
    }
  }

  function renderTabContent(health, pred, fmt) {
    if (tabActual === "health") return renderTabHealthScore(health, fmt);
    if (tabActual === "forecast") return renderTabForecast(pred, fmt);
    if (tabActual === "whatif") return renderTabWhatIf(health, pred, fmt);
    if (tabActual === "chat") return renderTabChatIA();
    return "";
  }

  // ── TAB 1: HEALTH SCORE ────────────────────────────────────────────────
  function renderTabHealthScore(health, fmt) {
    const isEn = (typeof idioma !== "undefined" ? idioma : "es") === "en";
    const { scoreTotal, nivel, pilares, recomendaciones } = health;
    const strokeOffset = 314 - (314 * (scoreTotal / 100));

    return `
      <div style="background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);border-radius:20px;padding:20px;text-align:center;margin-bottom:16px;position:relative;overflow:hidden;">
        <div style="position:absolute;top:0;left:0;right:0;height:3px;background:linear-gradient(90deg,${nivel.color},#06b6d4);"></div>

        <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;margin-bottom:10px;">
          <div style="position:relative;width:130px;height:130px;display:flex;align-items:center;justify-content:center;">
            <svg width="130" height="130" viewBox="0 0 120 120" style="transform:rotate(-90deg);">
              <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="10" />
              <circle cx="60" cy="60" r="50" fill="none" stroke="${nivel.color}" stroke-width="10" stroke-dasharray="314" stroke-dashoffset="${strokeOffset}" stroke-linecap="round" style="transition:stroke-dashoffset 1s ease-in-out;" />
            </svg>
            <div style="position:absolute;text-align:center;">
              <div style="font-size:32px;font-weight:900;color:#fff;line-height:1;">${scoreTotal}</div>
              <div style="font-size:10px;font-weight:800;color:${nivel.color};letter-spacing:0.05em;">/ 100 PTS</div>
            </div>
          </div>

          <div style="display:inline-block;background:${nivel.color}22;color:${nivel.color};border:1px solid ${nivel.color}55;padding:4px 12px;border-radius:20px;font-size:11px;font-weight:800;margin-top:8px;">
            ${nivel.badge} — ${nivel.titulo}
          </div>
          <p style="font-size:12.5px;color:var(--text2);margin:8px 0 0;max-width:320px;">${nivel.desc}</p>
        </div>
      </div>

      <h4 style="font-size:13px;font-weight:800;color:#fff;margin:0 0 10px;display:flex;align-items:center;gap:6px;">
        📊 ${isEn ? '5 Financial Pillars Breakdown' : 'Desglose de los 5 Pilares Financieros'}
      </h4>
      
      <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:18px;">
        ${Object.values(pilares).map(p => `
          <div style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);border-radius:14px;padding:10px 14px;">
            <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;margin-bottom:6px;">
              <span style="font-weight:700;color:#fff;">${p.label}</span>
              <span style="color:#38bdf8;font-weight:800;">${p.score} / ${p.max} pts <span style="color:#64748b;font-weight:500;">(${p.valor})</span></span>
            </div>
            <div style="width:100%;height:5px;background:rgba(255,255,255,0.08);border-radius:3px;overflow:hidden;">
              <div style="width:${(p.score/p.max)*100}%;height:100%;background:linear-gradient(90deg,#22c55e,#06b6d4);border-radius:3px;"></div>
            </div>
          </div>
        `).join("")}
      </div>

      <h4 style="font-size:13px;font-weight:800;color:#fff;margin:0 0 10px;display:flex;align-items:center;gap:6px;">
        💡 ${isEn ? 'NOVI AI Recommendations' : 'Recomendaciones de NOVI AI'}
      </h4>

      <div style="display:flex;flex-direction:column;gap:8px;">
        ${recomendaciones.map(r => `
          <div style="background:linear-gradient(135deg,rgba(34,197,94,0.08),rgba(6,182,212,0.04));border:1px solid rgba(34,197,94,0.25);border-radius:16px;padding:12px 14px;text-align:left;">
            <div style="font-size:12.5px;font-weight:800;color:#fff;margin-bottom:3px;display:flex;align-items:center;gap:6px;">
              <span style="color:var(--verde);display:inline-flex;">${typeof svgIcon === "function" ? svgIcon(r.icono || "sparkles", 14) : "✦"}</span>
              <span>${r.titulo}</span>
            </div>
            <div style="font-size:11.5px;color:var(--text2);line-height:1.4;">${r.detalle}</div>
          </div>
        `).join("")}
      </div>
    `;
  }

  // ── TAB 2: PREVISIÓN FIN DE MES & FLUJO SANKEY COMPACTO (MONARCH STYLE) ──
  function renderTabForecast(pred, fmt) {
    const isEn = (typeof idioma !== "undefined" ? idioma : "es") === "en";
    const { diaActual, ultimoDiaMes, diasRestantes, gastosMesHastaHoy, burnRateDiario, suscripcionesPendientesMonto, gastoProyectadoTotal, balanceProyectadoFinDeMes, tieneRiesgoSobregiro, diaCero, ingresoMensual, disponibleActual } = pred;
    const esSuperavit = balanceProyectadoFinDeMes >= 0;

    // Desglose visual de Flujo de Dinero (Cash-Flow Waterfall / Mini-Sankey)
    const baseFlujo = Math.max(ingresoMensual, gastoProyectadoTotal, 1);
    const pctGastadoHoy = Math.min(100, Math.round((gastosMesHastaHoy / baseFlujo) * 100));
    const pctSubsRest = Math.min(100 - pctGastadoHoy, Math.round((suscripcionesPendientesMonto / baseFlujo) * 100));
    const pctLibreProy = Math.max(0, 100 - pctGastadoHoy - pctSubsRest);
    const diasRunway = burnRateDiario > 0 ? Math.min(365, Math.round(disponibleActual / burnRateDiario)) : null;

    return `
      <div style="background:${tieneRiesgoSobregiro ? 'linear-gradient(135deg,rgba(239,68,68,0.15),rgba(245,158,11,0.08))' : 'linear-gradient(135deg,rgba(34,197,94,0.15),rgba(6,182,212,0.08))'};border:1px solid ${tieneRiesgoSobregiro ? 'rgba(239,68,68,0.4)' : 'rgba(34,197,94,0.4)'};border-radius:20px;padding:18px;margin-bottom:14px;text-align:left;">
        
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px;">
          <span style="font-size:11px;font-weight:800;color:${tieneRiesgoSobregiro ? '#ef4444' : 'var(--verde)'};text-transform:uppercase;letter-spacing:0.05em;">
            ${tieneRiesgoSobregiro ? (isEn ? '⚠️ OVERDRAFT ALERT' : '⚠️ ALERTA DE SOBREGIRO') : (isEn ? '🎯 CLOSING PROJECTION' : '🎯 PROYECCIÓN DE CIERRE')}
          </span>
          <span style="font-size:11px;color:#94a3b8;">${isEn ? `Day ${diaActual} of ${ultimoDiaMes} (${diasRestantes}d left)` : `Día ${diaActual} de ${ultimoDiaMes} (${diasRestantes}d restantes)`}</span>
        </div>

        <div style="display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:6px;">
          <div style="font-size:24px;font-weight:900;color:${esSuperavit ? 'var(--verde)' : '#ef4444'};">
            ${esSuperavit ? '+' : ''}${fmt(balanceProyectadoFinDeMes)}
          </div>
          ${diasRunway !== null ? `<span style="font-size:11px;font-weight:800;color:#38bdf8;background:rgba(56,189,248,0.12);border:1px solid rgba(56,189,248,0.3);padding:2px 9px;border-radius:999px;">⏳ ${isEn ? `Runway: ${diasRunway} days` : `Autonomía: ${diasRunway} días`}</span>` : ''}
        </div>

        <p style="font-size:12.5px;color:#cbd5e1;line-height:1.4;margin:0 0 12px;">
          ${tieneRiesgoSobregiro
            ? (isEn
              ? `At current spend velocity (${fmt(burnRateDiario)}/day), <strong>your available funds will deplete on day ${diaCero} of this month</strong>. Limit spending to a max of ${fmt(disponibleActual / diasRestantes)}/day to finish with a positive balance.`
              : `Al ritmo actual de gasto (${fmt(burnRateDiario)}/día), <strong>tu disponible se agotará el día ${diaCero} del mes</strong>. Ajusta tus gastos a un máximo de ${fmt(disponibleActual / diasRestantes)}/día para cerrar en balance positivo.`)
            : (isEn
              ? `At current spend velocity (${fmt(burnRateDiario)}/day), <strong>you will close the month with a free surplus of ${fmt(balanceProyectadoFinDeMes)}</strong> ready for your savings goals.`
              : `Al ritmo actual de gasto (${fmt(burnRateDiario)}/día), <strong>cerrarás el mes con un excedente libre de ${fmt(balanceProyectadoFinDeMes)}</strong> listo para tus metas de ahorro.`)
          }
        </p>

        <!-- Mapa de Flujo de Dinero estilo Monarch -->
        <div style="background:rgba(0,0,0,0.28);border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:10px 12px;">
          <div style="font-size:10.5px;font-weight:800;color:#94a3b8;text-transform:uppercase;margin-bottom:6px;">${isEn ? "Monthly Cash-Flow Distribution" : "Mapa de Flujo de Caja del Mes"}</div>
          <div style="width:100%;height:9px;border-radius:6px;overflow:hidden;display:flex;background:rgba(255,255,255,0.06);margin-bottom:6px;">
            <div style="width:${pctGastadoHoy}%;background:#38bdf8;" title="Ejecutado"></div>
            <div style="width:${pctSubsRest}%;background:#f59e0b;" title="Suscripciones pendientes"></div>
            <div style="width:${pctLibreProy}%;background:#22c55e;" title="Margen proyectado"></div>
          </div>
          <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;font-size:10px;color:#cbd5e1;">
            <span>🔵 ${isEn ? "Spent:" : "Ejecutado:"} <strong>${pctGastadoHoy}%</strong></span>
            <span>🟡 ${isEn ? "Upcoming bills:" : "Fijos pend.:"} <strong>${pctSubsRest}%</strong></span>
            <span>🟢 ${isEn ? "Free margin:" : "Margen:"} <strong>${pctLibreProy}%</strong></span>
          </div>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:16px;">
        <div style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);border-radius:14px;padding:12px;text-align:left;">
          <div style="font-size:10.5px;color:#94a3b8;font-weight:700;">${isEn ? '🔥 Daily Burn Rate' : '🔥 Burn Rate Diario'}</div>
          <div style="font-size:15px;font-weight:900;color:#38bdf8;margin-top:2px;">${fmt(burnRateDiario)}${isEn ? '/day' : '/día'}</div>
          <div style="font-size:10px;color:#64748b;margin-top:2px;">${isEn ? 'Average spending per day' : 'Gasto promedio por día'}</div>
        </div>

        <div style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);border-radius:14px;padding:12px;text-align:left;">
          <div style="font-size:10.5px;color:#94a3b8;font-weight:700;">${isEn ? '🔄 Pending Renewals' : '🔄 Cobros Pendientes'}</div>
          <div style="font-size:15px;font-weight:900;color:#c084fc;margin-top:2px;">${fmt(suscripcionesPendientesMonto)}</div>
          <div style="font-size:10px;color:#64748b;margin-top:2px;">${isEn ? 'Upcoming subscription charges' : 'Suscripciones por debitar'}</div>
        </div>
      </div>
    `;
  }

  // ── TAB 3: SIMULADOR WHAT-IF ───────────────────────────────────────────
  function renderTabWhatIf(health, pred, fmt) {
    const isEn = (typeof idioma !== "undefined" ? idioma : "es") === "en";
    return `
      <div style="text-align:left;">
        <div style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);border-radius:18px;padding:16px;margin-bottom:16px;">
          
          <div style="margin-bottom:12px;">
            <label style="font-size:11px;font-weight:700;color:#94a3b8;display:block;margin-bottom:4px;">${isEn ? 'What do you want to buy or spend on?' : '¿Qué deseas comprar o gastar?'}</label>
            <input type="text" id="whatIfNombre" placeholder="${isEn ? 'E.g. New Phone, Trip, Clothes...' : 'Ej: Celular Nuevo, Viaje, Ropa...'}" value="${isEn ? 'New Phone' : 'Celular Nuevo'}" style="margin:0;width:100%;font-size:13px;background:rgba(0,0,0,0.4);">
          </div>

          <div style="display:grid;grid-template-columns:1.2fr 1fr;gap:10px;margin-bottom:14px;">
            <div>
              <label style="font-size:11px;font-weight:700;color:#94a3b8;display:block;margin-bottom:4px;">${isEn ? 'Total Amount ($)' : 'Monto Total ($)'}</label>
              <input type="number" id="whatIfMonto" placeholder="${isEn ? 'E.g. 1500000' : 'Ej: 1500000'}" value="1200000" style="margin:0;width:100%;font-size:14px;font-weight:800;background:rgba(0,0,0,0.4);" oninput="FinancialPredictor.ejecutarSimulacionWhatIf()">
            </div>

            <div>
              <label style="font-size:11px;font-weight:700;color:#94a3b8;display:block;margin-bottom:4px;">${isEn ? 'Payment Terms' : 'Modalidad'}</label>
              <select id="whatIfCuotas" style="margin:0;width:100%;font-size:12px;background:rgba(0,0,0,0.4);border-radius:12px;" onchange="FinancialPredictor.ejecutarSimulacionWhatIf()">
                <option value="1">${isEn ? '1 payment (Cash / Debit)' : '1 pago (Contado / Débito)'}</option>
                <option value="3">${isEn ? '3 installments (Credit Card)' : '3 cuotas (Tarjeta)'}</option>
                <option value="6" selected>${isEn ? '6 installments (Credit Card)' : '6 cuotas (Tarjeta)'}</option>
                <option value="12">${isEn ? '12 installments (Credit Card)' : '12 cuotas (Tarjeta)'}</option>
                <option value="24">${isEn ? '24 installments (Credit Card)' : '24 cuotas (Tarjeta)'}</option>
                <option value="36">${isEn ? '36 installments (Credit Card)' : '36 cuotas (Tarjeta)'}</option>
              </select>
            </div>
          </div>

          <button onclick="FinancialPredictor.ejecutarSimulacionWhatIf()" class="btn-primary" style="margin:0;padding:10px;border-radius:12px;font-size:13px;font-weight:800;width:100%;background:linear-gradient(135deg,#f59e0b,#d97706);color:#451a03;cursor:pointer;">
            ⚡ ${isEn ? 'Evaluate Financial Impact' : 'Evaluar Impacto Financiero'}
          </button>
        </div>

        <div id="whatIfResultContainer">
          ${renderResultadoWhatIf(simularCompraWhatIf(1200000, 6), fmt)}
        </div>
      </div>
    `;
  }

  function renderResultadoWhatIf(res, fmt) {
    const { monto, numCuotas, cuotaMensual, interesesTotales, impactoMesActual, nuevoBalanceProyectado, horasTrabajoRequeridas, veredicto } = res;

    return `
      <div style="background:linear-gradient(135deg,rgba(0,0,0,0.6),rgba(15,23,42,0.4));border:1px solid ${veredicto.color}55;border-radius:20px;padding:16px;text-align:left;box-shadow:0 8px 30px rgba(0,0,0,0.4);">
        
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <span style="font-size:11px;font-weight:900;color:${veredicto.color};background:${veredicto.color}22;padding:4px 10px;border-radius:12px;border:1px solid ${veredicto.color}44;">
            ${veredicto.emoji} ${veredicto.badge}
          </span>
          <span style="font-size:11px;color:#94a3b8;">${numCuotas === 1 ? 'Pago Único' : `${numCuotas} cuotas de ${fmt(cuotaMensual)}`}</span>
        </div>

        <p style="font-size:12.5px;color:#fff;margin:0 0 14px;line-height:1.4;">${veredicto.mensaje}</p>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:14px;">
          <div style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);border-radius:12px;padding:10px;">
            <div style="font-size:10.5px;color:#94a3b8;">Impacto en mes actual</div>
            <div style="font-size:14px;font-weight:800;color:#ef4444;margin-top:2px;">- ${fmt(impactoMesActual)}</div>
          </div>

          <div style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);border-radius:12px;padding:10px;">
            <div style="font-size:10.5px;color:#94a3b8;">Nuevo balance fin de mes</div>
            <div style="font-size:14px;font-weight:800;color:${nuevoBalanceProyectado >= 0 ? 'var(--verde)' : '#ef4444'};margin-top:2px;">${fmt(nuevoBalanceProyectado)}</div>
          </div>
        </div>

        <div style="font-size:11.5px;color:#cbd5e1;background:rgba(59,130,246,0.08);border:1px solid rgba(59,130,246,0.2);padding:8px 12px;border-radius:10px;margin-bottom:10px;">
          ⏳ <strong>Costo en Tiempo de Vida:</strong> Esta compra equivale a aproximadamente <strong>${horasTrabajoRequeridas} horas de trabajo</strong> de tu sueldo base.
        </div>

        ${interesesTotales > 0 ? `
          <div style="font-size:11.5px;color:#cbd5e1;background:rgba(239,68,68,0.08);border:1px solid rgba(239,68,68,0.2);padding:8px 12px;border-radius:10px;margin-bottom:10px;">
            💳 <strong>Intereses Bancarios:</strong> Pagarás <strong>${fmt(interesesTotales)} extra</strong> en intereses al diferir a ${numCuotas} cuotas (Total: ${fmt(monto + interesesTotales)}).
          </div>
        ` : ''}

        <button onclick="FinancialPredictor.consultarIaWhatIf()" class="btn-gris btn-sm" style="width:100%;border-radius:12px;font-size:12px;font-weight:700;padding:9px;background:rgba(34,197,94,0.1);color:var(--verde);border-color:rgba(34,197,94,0.3);">
          🤖 Pedir Consejo a NOVI AI sobre esta compra
        </button>
      </div>
    `;
  }

  // ── TAB 4: CHAT NOVI AI 2.0 (REDISEÑADO, MODOS & TOOL CALLING) ─────────
  function renderTabChatIA() {
    const isEn = (typeof idioma !== "undefined" ? idioma : "es") === "en";
    const esClaro = document.body.classList.contains("claro") || document.body.classList.contains("light") || (typeof tema !== "undefined" && tema === "light");
    const personalidad = localStorage.getItem("novi_personalidad") || "analista";
    return `
      <div style="text-align:left;">
        <!-- SELECTOR DE PERSONALIDAD NOVI AI 2.0 -->
        <div id="noviPersonalidadBar" style="display:flex;gap:6px;margin-bottom:12px;overflow-x:auto;padding-bottom:2px;scrollbar-width:none;">
          <button class="novi-pers-chip" data-pers="analista" onclick="cambiarPersonalidadNovi('analista')" style="flex:1;min-width:max-content;padding:7px 11px;border-radius:12px;font-size:11.5px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:4px;transition:all 0.2s ease;${personalidad === 'analista' ? 'background:linear-gradient(135deg,rgba(34,197,94,0.25),rgba(6,182,212,0.18));border:1px solid rgba(34,197,94,0.6);color:#22c55e;font-weight:800;box-shadow:0 2px 8px rgba(34,197,94,0.2);' : (esClaro ? 'background:#f1f5f9;border:1px solid #cbd5e1;color:#1e293b;font-weight:600;' : 'background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);color:#94a3b8;font-weight:600;')}">
            👔 ${isEn ? "Pro Analyst" : "Analista Pro"}
          </button>
          <button class="novi-pers-chip" data-pers="roast" onclick="cambiarPersonalidadNovi('roast')" style="flex:1;min-width:max-content;padding:7px 11px;border-radius:12px;font-size:11.5px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:4px;transition:all 0.2s ease;${personalidad === 'roast' ? 'background:linear-gradient(135deg,rgba(239,68,68,0.25),rgba(249,115,22,0.18));border:1px solid rgba(239,68,68,0.6);color:#ef4444;font-weight:800;box-shadow:0 2px 8px rgba(239,68,68,0.2);' : (esClaro ? 'background:#f1f5f9;border:1px solid #cbd5e1;color:#1e293b;font-weight:600;' : 'background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);color:#94a3b8;font-weight:600;')}">
            🔥 ${isEn ? "No-Filter (Roast)" : "Sin Filtro (Roast)"}
          </button>
          <button class="novi-pers-chip" data-pers="coach" onclick="cambiarPersonalidadNovi('coach')" style="flex:1;min-width:max-content;padding:7px 11px;border-radius:12px;font-size:11.5px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:4px;transition:all 0.2s ease;${personalidad === 'coach' ? 'background:linear-gradient(135deg,rgba(56,189,248,0.25),rgba(168,85,247,0.18));border:1px solid rgba(56,189,248,0.6);color:#38bdf8;font-weight:800;box-shadow:0 2px 8px rgba(56,189,248,0.2);' : (esClaro ? 'background:#f1f5f9;border:1px solid #cbd5e1;color:#1e293b;font-weight:600;' : 'background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);color:#94a3b8;font-weight:600;')}">
            🧘‍♂️ ${isEn ? "Ally Coach" : "Coach Aliado"}
          </button>
        </div>

        <div id="iaChatBox" class="predictor-chat-box" style="background:${esClaro ? '#f8fafc' : 'rgba(8,8,8,0.7)'};border:1px solid ${esClaro ? '#e2e8f0' : 'var(--border)'};border-radius:18px;padding:16px;min-height:220px;max-height:360px;overflow-y:auto;display:flex;flex-direction:column;gap:12px;margin-bottom:14px;">
          <div class="ai-msg bot" style="${esClaro ? 'background:#ffffff;border:1px solid #e2e8f0;color:#0f172a;box-shadow:0 2px 8px rgba(0,0,0,0.04);' : ''}">
            <div style="font-size:11px;font-weight:800;color:#22c55e;margin-bottom:4px;">🤖 NOVI AI 3.0 Vision</div>
            ${isEn ? "Hello! I've loaded your real-time bank balances, Burn Rate, and Financial Health Score. Tell me what to record, attach a receipt/photo 📷, or ask for guidance!" : "¡Hola! He cargado tus saldos bancarios en tiempo real, tu Burn Rate diario y tu Health Score. Puedes pedirme que anote un gasto, subir una foto de un recibo o producto 📷, o pedirme un diagnóstico."}
          </div>
        </div>

        <!-- PÍLDORAS DE ACCESO RÁPIDO -->
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;">
          <button class="btn-gris btn-sm" onclick="FinancialPredictor.enviarPreguntaRapida('¿Llegaré con dinero a fin de mes o tengo riesgo de sobregiro?')" style="font-size:11.5px;padding:6px 10px;border-radius:10px;cursor:pointer;background:rgba(6,182,212,0.12);color:#0284c7;border:1px solid rgba(6,182,212,0.3);">🔮 ¿Llegaré a fin de mes?</button>
          <button class="btn-gris btn-sm" onclick="FinancialPredictor.enviarPreguntaRapida('Audita mis gastos hormiga de este mes')" style="font-size:11.5px;padding:6px 10px;border-radius:10px;cursor:pointer;background:rgba(234,179,8,0.12);color:#b45309;border:1px solid rgba(234,179,8,0.3);">🐜 Gastos hormiga</button>
          <button class="btn-gris btn-sm" onclick="FinancialPredictor.enviarPreguntaRapida('¿Cómo organizar mi sueldo con la regla 50/30/20?')" style="font-size:11.5px;padding:6px 10px;border-radius:10px;cursor:pointer;background:rgba(34,197,94,0.12);color:#15803d;border:1px solid rgba(34,197,94,0.3);">📊 Regla 50/30/20</button>
          <button class="btn-gris btn-sm" onclick="FinancialPredictor.enviarPreguntaRapida('¿Cuánto dinero seguro puedo gastar este fin de semana?')" style="font-size:11.5px;padding:6px 10px;border-radius:10px;cursor:pointer;background:rgba(168,85,247,0.12);color:#7e22ce;border:1px solid rgba(168,85,247,0.3);">🎉 Presupuesto finde</button>
        </div>

        <div style="display:flex;gap:8px;">
          <input type="file" id="iaImgInput" accept="image/*" style="display:none;" onchange="procesarImagenChatIA(event)">
          <input type="text" id="iaPrompt" placeholder="Pregúntale a NOVI AI o 'Recuerda que...'..." style="margin-top:0;flex:1;font-size:13px;background:${esClaro ? '#ffffff' : 'rgba(0,0,0,0.5)'};color:${esClaro ? '#0f172a' : '#ffffff'};border:1px solid ${esClaro ? '#cbd5e1' : 'rgba(255,255,255,0.12)'};" onkeydown="if(event.key==='Enter')enviarPromptIA()">
          <button id="btnAttachImageIA" onclick="abrirCamaraChatIA('iaImgInput')" class="btn-gris" style="width:40px;height:40px;border-radius:14px;display:flex;align-items:center;justify-content:center;padding:0;flex-shrink:0;cursor:pointer;" title="Adjuntar foto o recibo con Visión IA">📷</button>
          <button id="btnMicIA" onclick="iniciarDictadoVozIA()" class="btn-gris" style="width:40px;height:40px;border-radius:14px;display:flex;align-items:center;justify-content:center;padding:0;flex-shrink:0;cursor:pointer;" title="Hablar con NOVI AI">🎙️</button>
          <button onclick="enviarPromptIA()" class="btn-primary" style="width:auto;padding:0 16px;margin-top:0;font-size:13px;border-radius:14px;background:linear-gradient(135deg,#22c55e,#16a34a);color:#022c16;font-weight:800;flex-shrink:0;">Enviar ➔</button>
        </div>
      </div>
    `;
  }

  // ── MÉTODOS PÚBLICOS ───────────────────────────────────────────────────
  function togglePanelPredictivo(abrir = null) {
    if (typeof abrir === "boolean") {
      drawerPredictivoAbierto = abrir;
    } else {
      drawerPredictivoAbierto = !drawerPredictivoAbierto;
    }
    const drawer = document.getElementById("panelPredictivoModal");
    if (drawer) {
      drawer.style.display = drawerPredictivoAbierto ? "flex" : "none";
      if (drawerPredictivoAbierto) {
        actualizarContenidoDrawer();
      }
    }
  }

  function cambiarTabDrawer(tab) {
    tabDrawerActual = tab;
    actualizarContenidoDrawer();
  }

  function actualizarContenidoDrawer() {
    const health = calcularHealthScore();
    const pred = calcularPrediccionFinDeMes();
    const fmt = typeof fmtMoneda === "function" ? fmtMoneda : (v) => `$${Number(v).toLocaleString()}`;
    const tabs = document.querySelectorAll(".gemini-drawer-tab");
    tabs.forEach(t => {
      const p = t.getAttribute("data-tab");
      t.classList.toggle("activo", p === tabDrawerActual);
    });
    const body = document.getElementById("geminiDrawerBody");
    if (body) {
      if (tabDrawerActual === "health") body.innerHTML = renderTabHealthScore(health, fmt);
      else if (tabDrawerActual === "forecast") body.innerHTML = renderTabForecast(pred, fmt);
      else if (tabDrawerActual === "whatif") body.innerHTML = renderTabWhatIf(health, pred, fmt);
    }
    if (typeof lucide !== "undefined") {
      lucide.createIcons();
    }
  }

  function cambiarTab(tab) {
    if (tab === "chat") {
      togglePanelPredictivo(false);
    } else {
      tabDrawerActual = tab;
      togglePanelPredictivo(true);
    }
  }

  function ejecutarSimulacionWhatIf() {
    const elMonto = document.getElementById("whatIfMonto");
    const elCuotas = document.getElementById("whatIfCuotas");
    const monto = parseFloat(elMonto ? elMonto.value : "0") || 0;
    const cuotas = parseInt(elCuotas ? elCuotas.value : "1") || 1;
    const res = simularCompraWhatIf(monto, cuotas);
    const container = document.getElementById("whatIfResultContainer");
    if (container) {
      const fmt = typeof fmtMoneda === "function" ? fmtMoneda : (v) => `$${Number(v).toLocaleString()}`;
      container.innerHTML = renderResultadoWhatIf(res, fmt);
    }
  }

  function consultarIaWhatIf() {
    const elNombre = document.getElementById("whatIfNombre");
    const elMonto = document.getElementById("whatIfMonto");
    const elCuotas = document.getElementById("whatIfCuotas");
    const nombre = (elNombre ? elNombre.value : "") || "este artículo";
    const monto = parseFloat(elMonto ? elMonto.value : "0") || 0;
    const cuotas = parseInt(elCuotas ? elCuotas.value : "1") || 1;
    const res = simularCompraWhatIf(monto, cuotas);
    const fmt = typeof fmtMoneda === "function" ? fmtMoneda : (v) => `$${Number(v).toLocaleString()}`;

    const promptPregunta = `Hola NOVI AI, estoy evaluando comprar "${nombre}" por un valor de ${fmt(monto)} a ${cuotas === 1 ? '1 solo pago (contado)' : `${cuotas} cuotas de ${fmt(res.cuotaMensual)}`}. Mi simulación indica: ${res.veredicto.badge} (${res.veredicto.mensaje}). ¿Qué me recomiendas hacer y qué estrategia me sugieres para no afectar mi estabilidad económica? Responde directamente sin pasos internos de razonamiento.`;

    togglePanelPredictivo(false);
    setTimeout(() => {
      if (typeof enviarPromptIA === "function") {
        enviarPromptIA(promptPregunta);
      }
    }, 200);
  }

  function enviarPreguntaRapida(pregunta) {
    if (typeof enviarPromptIA === "function") {
      enviarPromptIA(pregunta);
    }
  }

  function actualizarTodo() {
    renderVistaPredictor();
    if (typeof toast === "function") toast("Diagnóstico predictivo actualizado", "info");
  }

  return {
    render: renderVistaPredictor,
    cambiarTab,
    togglePanelPredictivo,
    cambiarTabDrawer,
    calcularHealthScore,
    calcularPrediccionFinDeMes,
    simularCompraWhatIf,
    ejecutarSimulacionWhatIf,
    consultarIaWhatIf,
    enviarPreguntaRapida,
    actualizarTodo
  };
})();

window.renderFinancialPredictor = function () {
  window.FinancialPredictor.render();
};
