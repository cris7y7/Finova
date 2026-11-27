// ══════════════════════════════════════════════════════════════════════════
// NOVYRA SMART RENEWAL ENGINE & SUBSCRIPTION RADAR v6.0 (PRO FINTECH EDITION)
// Timeline Mensual, Escáner Minero de Historial, Action Sheet y Catálogo 1-Tap
// ══════════════════════════════════════════════════════════════════════════

window.SubscriptionsRadar = (function () {
  const STORAGE_KEY = "novyra_suscripciones";
  let diaSeleccionadoTimeline = null; // null = todas las suscripciones

  // ── Catálogo Oficial Ampliado con Enlaces de Gestión Directa ────────────
  const CATALOGO_SERVICIOS = [
    // Streaming & Música
    { nombre: "Netflix", emoji: "🎬", monto: 38900, categoria: "Ocio", color: "#e50914", portalUrl: "https://www.netflix.com/youraccount", tag: "streaming" },
    { nombre: "Spotify Premium", emoji: "🎵", monto: 18900, categoria: "Ocio", color: "#1db954", portalUrl: "https://www.spotify.com/account/subscription/", tag: "streaming" },
    { nombre: "YouTube Premium", emoji: "📺", monto: 20900, categoria: "Ocio", color: "#ef4444", portalUrl: "https://www.youtube.com/paid_memberships", tag: "streaming" },
    { nombre: "Disney+ / Star+", emoji: "🍿", monto: 25900, categoria: "Ocio", color: "#113ccf", portalUrl: "https://www.disneyplus.com/account", tag: "streaming" },
    { nombre: "Max (HBO)", emoji: "🎬", monto: 24900, categoria: "Ocio", color: "#6366f1", portalUrl: "https://auth.max.com/account", tag: "streaming" },
    { nombre: "Amazon Prime", emoji: "📦", monto: 17900, categoria: "Compras", color: "#00a8e1", portalUrl: "https://www.amazon.com/mc/manage", tag: "streaming" },
    { nombre: "Crunchyroll", emoji: "🍥", monto: 14900, categoria: "Ocio", color: "#f97316", portalUrl: "https://www.crunchyroll.com/account/membership", tag: "streaming" },
    { nombre: "Paramount+", emoji: "⛰️", monto: 19900, categoria: "Ocio", color: "#0064ff", portalUrl: "https://www.paramountplus.com/account/", tag: "streaming" },
    { nombre: "Apple Music", emoji: "🎶", monto: 18900, categoria: "Ocio", color: "#fa2d48", portalUrl: "https://support.apple.com/billing", tag: "streaming" },

    // IA, Nube & Productividad
    { nombre: "ChatGPT Plus", emoji: "🤖", monto: 85000, categoria: "Educación", color: "#10a37f", portalUrl: "https://chatgpt.com/#settings/subscription", tag: "ai" },
    { nombre: "Claude Pro (Anthropic)", emoji: "🧠", monto: 85000, categoria: "Educación", color: "#d97706", portalUrl: "https://claude.ai/settings/billing", tag: "ai" },
    { nombre: "Apple iCloud+", emoji: "☁️", monto: 4900, categoria: "Servicios", color: "#38bdf8", portalUrl: "https://support.apple.com/billing", tag: "cloud" },
    { nombre: "Google One / Drive", emoji: "📁", monto: 7900, categoria: "Servicios", color: "#ea4335", portalUrl: "https://one.google.com/settings", tag: "cloud" },
    { nombre: "Microsoft 365", emoji: "📄", monto: 29900, categoria: "Servicios", color: "#0078d4", portalUrl: "https://account.microsoft.com/services", tag: "cloud" },
    { nombre: "Canva Pro", emoji: "🎨", monto: 34900, categoria: "Educación", color: "#00c4cc", portalUrl: "https://www.canva.com/settings/billing", tag: "ai" },

    // Fitness & Salud
    { nombre: "SmartFit Gimnasio", emoji: "🏋️", monto: 89000, categoria: "Salud", color: "#f59e0b", portalUrl: "https://www.smartfit.com.co", tag: "fitness" },
    { nombre: "Bodytech Gimnasio", emoji: "💪", monto: 135000, categoria: "Salud", color: "#ef4444", portalUrl: "https://www.bodytech.com.co", tag: "fitness" },
    { nombre: "Strava Summit", emoji: "🏃", monto: 19900, categoria: "Salud", color: "#fc4c02", portalUrl: "https://www.strava.com/settings/account", tag: "fitness" },
    { nombre: "Headspace / Calm", emoji: "🧘", monto: 28900, categoria: "Salud", color: "#38bdf8", portalUrl: "https://www.headspace.com/account", tag: "fitness" },

    // Gaming, Telecom & Servicios
    { nombre: "PlayStation Plus", emoji: "🎮", monto: 35000, categoria: "Ocio", color: "#003791", portalUrl: "https://store.playstation.com", tag: "gaming" },
    { nombre: "Xbox Game Pass", emoji: "👾", monto: 33900, categoria: "Ocio", color: "#107c10", portalUrl: "https://account.microsoft.com/services", tag: "gaming" },
    { nombre: "RappiPrime", emoji: "🍔", monto: 19900, categoria: "Comida", color: "#ff441f", portalUrl: "https://www.rappi.com.co", tag: "delivery" },
    { nombre: "MercadoLibre Meli+", emoji: "🟡", monto: 17900, categoria: "Compras", color: "#ffe600", portalUrl: "https://www.mercadolibre.com.co/suscripciones", tag: "delivery" },
    { nombre: "Claro Hogar / Fibra", emoji: "📡", monto: 89000, categoria: "Servicios", color: "#e11d48", portalUrl: "https://micasa.claro.com.co", tag: "telecom" },
    { nombre: "Tigo / Movistar Fibra", emoji: "🌐", monto: 75000, categoria: "Servicios", color: "#0284c7", portalUrl: "https://www.tigo.com.co", tag: "telecom" }
  ];

  // ── Persistencia y Carga ───────────────────────────────────────────────
  function getClaveStorage() {
    return typeof claveP === "function" ? claveP(STORAGE_KEY) : STORAGE_KEY;
  }

  function cargarSuscripciones() {
    try {
      const raw = localStorage.getItem(getClaveStorage());
      if (!raw) {
        // Datos de demostración enriquecidos
        const demo = [
          {
            id: "sub_demo_1",
            nombre: "Netflix Estándar",
            emoji: "🎬",
            monto: 38900,
            frecuencia: "mensual",
            diaCobro: 18,
            cuentaNombre: "Tarjeta Nu",
            categoria: "Ocio",
            estado: "activa",
            esEjemplo: true,
            color: "#e50914",
            portalUrl: "https://www.netflix.com/youraccount"
          },
          {
            id: "sub_demo_2",
            nombre: "Spotify Premium",
            emoji: "🎵",
            monto: 18900,
            frecuencia: "mensual",
            diaCobro: 5,
            cuentaNombre: "Nequi",
            categoria: "Ocio",
            estado: "activa",
            esEjemplo: true,
            color: "#1db954",
            portalUrl: "https://www.spotify.com/account/subscription/"
          },
          {
            id: "sub_demo_3",
            nombre: "SmartFit Gimnasio",
            emoji: "🏋️",
            monto: 89000,
            frecuencia: "mensual",
            diaCobro: 28,
            cuentaNombre: "Tarjeta Débito",
            categoria: "Salud",
            estado: "activa",
            esEjemplo: true,
            color: "#f59e0b",
            portalUrl: "https://www.smartfit.com.co"
          },
          {
            id: "sub_demo_4",
            nombre: "Apple iCloud+ 50GB",
            emoji: "☁️",
            monto: 4900,
            frecuencia: "mensual",
            diaCobro: 12,
            cuentaNombre: "Tarjeta Nu",
            categoria: "Servicios",
            estado: "activa",
            esEjemplo: true,
            color: "#38bdf8",
            portalUrl: "https://support.apple.com/billing"
          }
        ];
        localStorage.setItem(getClaveStorage(), JSON.stringify(demo));
        return demo;
      }
      return JSON.parse(raw);
    } catch (e) {
      console.error("Error cargando suscripciones:", e);
      return [];
    }
  }

  function guardarSuscripciones(subs) {
    try {
      localStorage.setItem(getClaveStorage(), JSON.stringify(subs));
      if (typeof notificarCambioYBackupDrive === "function") {
        notificarCambioYBackupDrive();
      }
    } catch (e) {
      console.error("Error guardando suscripciones:", e);
    }
  }

  function limpiarEjemplosYCrear() {
    guardarSuscripciones([]);
    abrirModalNuevaSuscripcion();
  }

  function restaurarEjemplos() {
    localStorage.removeItem(getClaveStorage());
    renderVistaRadar();
    if (typeof toast === "function") toast("✨ Suscripciones de ejemplo restauradas", "info");
  }

  // ── Cálculo Inteligente de Fechas y Estado de Pago ──────────────────────
  function verificarSiPagadaEsteMes(sub) {
    if (!sub) return false;
    const hoy = new Date();
    const mesActual = hoy.getMonth();
    const anioActual = hoy.getFullYear();
    const diaActual = hoy.getDate();

    if (sub.ultimoPago) {
      const fPago = new Date(sub.ultimoPago);
      if (fPago.getMonth() === mesActual && fPago.getFullYear() === anioActual) {
        return true;
      }
    }

    if (sub.fechaDeteccion) {
      const fDet = new Date(sub.fechaDeteccion);
      if (fDet.getDate() === diaActual && fDet.getMonth() === mesActual && fDet.getFullYear() === anioActual) {
        return true;
      }
    }

    // Comprobar en lista global de gastos del mes
    try {
      const lista = (typeof window.gastos !== "undefined" && Array.isArray(window.gastos)) ? window.gastos : JSON.parse(localStorage.getItem(typeof claveP === "function" ? claveP("gastos") : "gastos") || "[]");
      const subNom = (sub.nombre || "").toLowerCase().trim();
      const match = lista.some(g => {
        const fG = new Date(g.fecha || Date.now());
        const nota = (g.nota || g.desc || "").toLowerCase();
        const coincideFecha = fG.getMonth() === mesActual && fG.getFullYear() === anioActual;
        const coincideNombre = (subNom.length > 2 && (nota.includes(subNom) || subNom.includes(nota.slice(0, 10))));
        return coincideFecha && coincideNombre;
      });
      if (match) return true;
    } catch (e) {}

    return false;
  }

  function calcularProximoCobro(diaCobro, sub = null) {
    const isEn = (typeof idioma !== "undefined" ? idioma : "es") === "en";
    const MESES = isEn
      ? ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
      : ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
    const hoy = new Date();
    const diaActual = hoy.getDate();
    const mesActual = hoy.getMonth();
    const anioActual = hoy.getFullYear();

    const diaNum = Math.min(31, Math.max(1, parseInt(diaCobro, 10) || 1));
    const fuePagada = verificarSiPagadaEsteMes(sub);

    let diasRestantes = diaNum - diaActual;
    let mesCobroIdx = mesActual;
    let anioCobro = anioActual;

    if (diasRestantes < 0 || (diasRestantes === 0 && fuePagada)) {
      mesCobroIdx = (mesActual + 1) % 12;
      if (mesActual === 11) anioCobro++;
      const diasEnMesActual = new Date(anioActual, mesActual + 1, 0).getDate();
      diasRestantes = (diasEnMesActual - diaActual) + diaNum;
    }

    const nombreMes = MESES[mesCobroIdx];
    const fechaFormateada = isEn ? `${nombreMes} ${diaNum}` : `${diaNum} de ${nombreMes}`;

    let badge = "";
    if (fuePagada && (diaActual === diaNum || (sub?.fechaDeteccion && new Date(sub.fechaDeteccion).toDateString() === hoy.toDateString()))) {
      badge = `<span class="sub-pill-tag" style="font-size:10.5px;padding:3px 8px;border-radius:8px;background:rgba(34,197,94,0.16);border:1px solid rgba(34,197,94,0.35);color:var(--verde);font-weight:800;">${isEn ? `✅ Paid today • Next: ${fechaFormateada} (${diasRestantes}d)` : `✅ Pagada hoy • Próx: ${fechaFormateada} (${diasRestantes}d)`}</span>`;
    } else if (diasRestantes === 0 && !fuePagada) {
      badge = `<span class="sub-pill-tag" style="font-size:10.5px;padding:3px 8px;border-radius:8px;background:rgba(239,68,68,0.22);border:1px solid rgba(239,68,68,0.45);color:#fca5a5;font-weight:900;">${isEn ? `🔴 Charge TODAY (${fechaFormateada})!` : `🔴 ¡Cobro HOY (${fechaFormateada})!`}</span>`;
    } else if (diasRestantes <= 3) {
      badge = `<span class="sub-pill-tag" style="font-size:10.5px;padding:3px 8px;border-radius:8px;background:rgba(245,158,11,0.2);border:1px solid rgba(245,158,11,0.4);color:#fef08a;font-weight:800;">${isEn ? `⏳ Due in ${diasRestantes}d (${fechaFormateada})` : `⏳ Cobro en ${diasRestantes}d (${fechaFormateada})`}</span>`;
    } else if (fuePagada) {
      badge = `<span class="sub-pill-tag" style="font-size:10.5px;padding:3px 8px;border-radius:8px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);color:#94a3b8;font-weight:700;">${isEn ? `📅 Next: ${fechaFormateada} (in ${diasRestantes}d)` : `📅 Próx: ${fechaFormateada} (en ${diasRestantes}d)`}</span>`;
    } else {
      badge = `<span class="sub-pill-tag" style="font-size:10.5px;padding:3px 8px;border-radius:8px;background:rgba(56,189,248,0.12);border:1px solid rgba(56,189,248,0.3);color:#38bdf8;font-weight:700;">${isEn ? `📅 Next: ${fechaFormateada} (in ${diasRestantes}d)` : `📅 Próx: ${fechaFormateada} (en ${diasRestantes}d)`}</span>`;
    }

    return { diasRestantes, badge, fechaFormateada, fuePagada, diaNum };
  }

  // ── Escáner Minero de Suscripciones en el Historial (Auto-Discovery) ────
  function detectarSuscripcionesEnHistorial() {
    let listaGastos = [];
    try {
      if (typeof window.gastos !== "undefined" && Array.isArray(window.gastos)) {
        listaGastos = window.gastos;
      } else {
        const raw = localStorage.getItem(typeof claveP === "function" ? claveP("gastos") : "gastos");
        if (raw) listaGastos = JSON.parse(raw);
      }
    } catch (e) {
      return [];
    }

    if (!listaGastos || listaGastos.length < 2) return [];

    const subsExistentes = cargarSuscripciones();
    const nombresExistentes = subsExistentes.map(s => s.nombre.toLowerCase());

    const candidatos = [];

    // 1. Buscar coincidencias con presets del catálogo en el historial
    for (const preset of CATALOGO_SERVICIOS) {
      const yaRegistrada = nombresExistentes.some(n => n.includes(preset.nombre.toLowerCase()) || preset.nombre.toLowerCase().includes(n));
      if (yaRegistrada) continue;

      const coincidencia = listaGastos.find(g => {
        const txt = `${g.nota || ""} ${g.desc || ""} ${g.categoria || ""}`.toLowerCase();
        return txt.includes(preset.nombre.toLowerCase().split(" ")[0]);
      });

      if (coincidencia) {
        candidatos.push({
          nombre: preset.nombre,
          emoji: preset.emoji,
          monto: coincidencia.monto || preset.monto,
          diaCobro: new Date(coincidencia.fecha || Date.now()).getDate(),
          categoria: preset.categoria,
          color: preset.color,
          portalUrl: preset.portalUrl,
          origen: "historial_preset"
        });
      }
    }

    // 2. Buscar gastos con montos y descripciones repetidas en meses distintos
    const agrupadosPorNota = {};
    listaGastos.forEach(g => {
      const nota = (g.nota || g.desc || "").trim().toLowerCase();
      if (nota.length >= 3 && !/almuerzo|taxi|uber|mercado|comida|compra|pago/i.test(nota)) {
        if (!agrupadosPorNota[nota]) agrupadosPorNota[nota] = [];
        agrupadosPorNota[nota].push(g);
      }
    });

    Object.entries(agrupadosPorNota).forEach(([nota, lista]) => {
      if (lista.length >= 2) {
        const mesesDistintos = new Set(lista.map(g => {
          const d = new Date(g.fecha || Date.now());
          return `${d.getFullYear()}-${d.getMonth()}`;
        }));

        if (mesesDistintos.size >= 2) {
          const yaEnCandidatos = candidatos.some(c => c.nombre.toLowerCase() === nota);
          const yaRegistrada = nombresExistentes.some(n => n.includes(nota));

          if (!yaEnCandidatos && !yaRegistrada) {
            const primerG = lista[0];
            candidatos.push({
              nombre: primerG.nota || primerG.desc || "Suscripción Detectada",
              emoji: "🔁",
              monto: primerG.monto,
              diaCobro: new Date(primerG.fecha || Date.now()).getDate(),
              categoria: primerG.categoria || "Servicios",
              color: "#38bdf8",
              portalUrl: "",
              origen: "historial_recurrente"
            });
          }
        }
      }
    });

    return candidatos.slice(0, 3);
  }

  // ── Motor Detector de Gastos Hormiga ───────────────────────────────────
  function analizarGastosHormiga() {
    let listaGastos = [];
    try {
      if (typeof window.gastos !== "undefined" && Array.isArray(window.gastos)) {
        listaGastos = window.gastos;
      } else {
        const raw = localStorage.getItem(typeof claveP === "function" ? claveP("gastos") : "gastos");
        if (raw) listaGastos = JSON.parse(raw);
      }
    } catch (e) {}

    const hoy = new Date();
    const mesActual = hoy.getMonth();
    const anioActual = hoy.getFullYear();
    const UMBRAL_HORMIGA = 20000;

    const palabrasHormiga = /caf[eé]|tinto|pan|panaderia|snack|golosina|empanada|gaseosa|dulce|parqueadero|propina|helado|cigarro|mecato|chucheria|papitas|antojo|comisi[oó]n|retiro/i;

    const gastosDelMes = listaGastos.filter(g => {
      const f = new Date(g.fecha || Date.now());
      return f.getMonth() === mesActual && f.getFullYear() === anioActual;
    });

    const gastosHormiga = gastosDelMes.filter(g => {
      const esMenor = (g.monto || 0) <= UMBRAL_HORMIGA;
      const coincideTexto = palabrasHormiga.test(g.nota || "") || palabrasHormiga.test(g.categoria || "");
      return esMenor && (coincideTexto || (g.monto <= 12000 && g.categoria === "Comida"));
    });

    const totalMesHormiga = gastosHormiga.reduce((acc, g) => acc + (g.monto || 0), 0);
    const proyeccionAnual = totalMesHormiga * 12;
    const cantidadGastos = gastosHormiga.length;

    return { gastosHormiga, totalMesHormiga, proyeccionAnual, cantidadGastos };
  }

  // ── Renderizado Principal del Radar v6.0 ────────────────────────────────
  function renderVistaRadar() {
    const cont = document.getElementById("sec-suscripciones");
    if (!cont) return;

    const isEn = (typeof idioma !== "undefined" ? idioma : "es") === "en";
    const subs = cargarSuscripciones();
    const activas = subs.filter(s => s.estado === "activa");
    const pausadas = subs.filter(s => s.estado === "pausada");
    const canceladas = subs.filter(s => s.estado === "cancelada");
    const hayEjemplos = subs.some(s => s.esEjemplo);

    const fmt = typeof fmtMoneda === "function" ? fmtMoneda : (v) => `$${v.toLocaleString()}`;

    const totalMensual = activas.reduce((acc, s) => acc + (s.monto || 0), 0);
    const totalAnual = totalMensual * 12;
    const totalAhorradoMes = canceladas.reduce((acc, s) => acc + (s.monto || 0), 0);

    const hormiga = analizarGastosHormiga();
    const candidatosOcultos = detectarSuscripcionesEnHistorial();

    // Detector de Subidas de Precio ("Price Hike Radar" estilo Rocket Money) + Compromiso a 7 días
    let listaGastosRecientes = [];
    try {
      listaGastosRecientes = (typeof window.gastos !== "undefined" && Array.isArray(window.gastos))
        ? window.gastos
        : JSON.parse(localStorage.getItem(typeof claveP === "function" ? claveP("gastos") : "gastos") || "[]");
    } catch (e) {}

    const subidasDetectadas = [];
    let compromisoProx7Dias = 0;
    activas.forEach(s => {
      const prox = calcularProximoCobro(s.diaCobro, s);
      if (prox && prox.diasRestantes >= 0 && prox.diasRestantes <= 7 && !verificarSiPagadaEsteMes(s)) {
        compromisoProx7Dias += (Number(s.monto) || 0);
      }
      const keyNom = String(s.nombre || "").trim().toLowerCase().split(" ")[0];
      if (keyNom && keyNom.length >= 3 && Number(s.monto) > 0) {
        const cobroMayor = listaGastosRecientes.find(g => {
          const txt = `${g.nota || ""} ${g.desc || ""}`.toLowerCase();
          return txt.includes(keyNom) && Number(g.monto) > Number(s.monto) * 1.03 && Number(g.monto) < Number(s.monto) * 3;
        });
        if (cobroMayor) {
          const pctSubida = Math.round(((Number(cobroMayor.monto) - Number(s.monto)) / Number(s.monto)) * 100);
          subidasDetectadas.push({ sub: s, montoNuevo: Number(cobroMayor.monto), pctSubida });
        }
      }
    });

    // Ordenar activas por días restantes
    activas.sort((a, b) => {
      const dA = calcularProximoCobro(a.diaCobro, a).diasRestantes;
      const dB = calcularProximoCobro(b.diaCobro, b).diasRestantes;
      return dA - dB;
    });

    // Suscripciones filtradas por día si el usuario tocó un día del timeline
    const activasFiltradas = diaSeleccionadoTimeline
      ? activas.filter(s => parseInt(s.diaCobro, 10) === diaSeleccionadoTimeline)
      : activas;

    // Generar Timeline de 31 días
    const hoy = new Date();
    const diaHoy = hoy.getDate();
    const diasEnMes = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0).getDate();
    const DIAS_SEMANA = isEn ? ["S", "M", "T", "W", "T", "F", "S"] : ["D", "L", "M", "M", "J", "V", "S"];

    let timelineHtml = "";
    for (let d = 1; d <= diasEnMes; d++) {
      const fechaDia = new Date(hoy.getFullYear(), hoy.getMonth(), d);
      const weekday = DIAS_SEMANA[fechaDia.getDay()];
      const subsEnEsteDia = activas.filter(s => parseInt(s.diaCobro, 10) === d);
      const hasRenewal = subsEnEsteDia.length > 0;
      const isToday = (d === diaHoy);
      const isSelected = (d === diaSeleccionadoTimeline);

      let dotHtml = "";
      if (hasRenewal) {
        const todasPagadas = subsEnEsteDia.every(s => verificarSiPagadaEsteMes(s));
        dotHtml = `<div class="sub-t-dot ${todasPagadas ? 'paid' : ''}"></div>`;
      }

      timelineHtml += `
        <div class="sub-timeline-day ${isToday ? 'is-today' : ''} ${isSelected ? 'is-selected' : ''} ${hasRenewal ? 'has-renewal' : ''}" onclick="SubscriptionsRadar.seleccionarDiaTimeline(${d})" title="${subsEnEsteDia.map(s => s.nombre).join(', ') || (isEn ? 'No renewals' : 'Sin cobros')}">
          <span class="sub-t-weekday">${weekday}</span>
          <span class="sub-t-num">${d}</span>
          ${dotHtml}
        </div>
      `;
    }

    cont.innerHTML = `
      <!-- BANNER MODO EJEMPLO -->
      ${hayEjemplos ? `
        <div style="background:linear-gradient(135deg,rgba(59,130,246,0.12),rgba(147,51,234,0.08));border:1px solid rgba(59,130,246,0.3);padding:10px 14px;border-radius:16px;margin-bottom:14px;display:flex;align-items:center;justify-content:space-between;gap:10px;">
          <div style="font-size:11.5px;color:#93c5fd;display:flex;align-items:center;gap:6px;">
            <span>💡</span>
            <span>${isEn ? 'Viewing <strong>interactive demo subscriptions</strong>.' : 'Viendo <strong>suscripciones de ejemplo interactivo</strong>.'}</span>
          </div>
          <button onclick="SubscriptionsRadar.limpiarEjemplosYCrear()" class="btn-sm btn-gris" style="margin:0;padding:5px 10px;font-size:10.5px;white-space:nowrap;border-radius:10px;color:#fca5a5;border-color:rgba(239,68,68,0.3);background:rgba(239,68,68,0.1);">
            ${isEn ? '🗑️ Clear & Create Mine' : '🗑️ Limpiar & Crear Mío'}
          </button>
        </div>
      ` : ''}

      <!-- HERO CARD: GASTO TOTAL & COSTO ANUAL REAL -->
      <div class="card" style="background:linear-gradient(135deg,rgba(239,68,68,0.14),rgba(168,85,247,0.08));border:1px solid rgba(239,68,68,0.35);border-radius:24px;padding:22px;margin-bottom:16px;box-shadow:0 10px 30px rgba(0,0,0,0.4);">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;">
          <div>
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">
              <span style="font-size:10.5px;font-weight:800;color:#f87171;letter-spacing:0.06em;text-transform:uppercase;">${isEn ? 'ACTIVE SUBSCRIPTIONS RADAR' : 'RADAR DE SUSCRIPCIONES ACTIVAS'}</span>
              <span style="font-size:10px;padding:2px 6px;border-radius:6px;background:rgba(239,68,68,0.2);color:#fca5a5;font-weight:800;">${activas.length} ${isEn ? 'ACTIVE' : 'ACTIVAS'}</span>
            </div>
            <div style="font-size:34px;font-weight:900;color:var(--text);margin:2px 0 2px;letter-spacing:-0.02em;">
              ${fmt(totalMensual)}<span style="font-size:15px;color:var(--muted);font-weight:600;">${isEn ? '/mo' : '/mes'}</span>
            </div>
            <div style="font-size:11px;color:var(--text2);display:flex;align-items:center;flex-wrap:wrap;gap:6px;">
              <span>${isEn ? 'Accumulated annual impact:' : 'Impacto anual acumulado:'} <strong style="color:#f87171;">${fmt(totalAnual)}</strong></span>
              ${compromisoProx7Dias > 0 ? `<span style="font-size:10px;padding:2px 8px;border-radius:999px;background:rgba(245,158,11,0.16);border:1px solid rgba(245,158,11,0.35);color:#fde047;font-weight:800;">⏳ ${isEn ? 'Next 7d:' : 'Próx. 7 días:'} ${fmt(compromisoProx7Dias)}</span>` : ''}
            </div>
          </div>
          <div style="width:44px;height:44px;border-radius:14px;background:rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.3);display:flex;align-items:center;justify-content:center;color:var(--verde);box-shadow:0 0 15px rgba(16,185,129,0.15);"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg></div>
        </div>

        ${totalAhorradoMes > 0 ? `
          <div style="margin-top:14px;background:rgba(34,197,94,0.1);border:1px solid rgba(34,197,94,0.3);padding:8px 12px;border-radius:12px;display:flex;align-items:center;gap:8px;font-size:11px;color:var(--verde);">
            <span>🎉</span>
            <span>${isEn ? `You freed <strong>${fmt(totalAhorradoMes)}/mo</strong> (${fmt(totalAhorradoMes * 12)}/yr) by canceling unnecessary services!` : `¡Has liberado <strong>${fmt(totalAhorradoMes)}/mes</strong> (${fmt(totalAhorradoMes * 12)}/año) cancelando servicios innecesarios!`}</span>
          </div>
        ` : ''}

        <!-- BOTONES DE ACCIÓN PRINCIPALES -->
        <div style="display:grid;grid-template-columns:1.3fr 1fr;gap:10px;margin-top:16px;">
          <button onclick="SubscriptionsRadar.abrirModalNuevaSuscripcion()" class="btn-primary" style="margin:0;padding:12px;border-radius:14px;font-size:12.5px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:6px;background:linear-gradient(135deg,#22c55e,#16a34a);color:#022c16;box-shadow:0 4px 15px rgba(34,197,94,0.25);">
            <i data-lucide="plus-circle" style="width:16px;height:16px;"></i>
            <span>${isEn ? '+ New Subscription' : '+ Nueva Suscripción'}</span>
          </button>
          <button onclick="SubscriptionsRadar.abrirCatalogoRapido()" class="btn-azul" style="margin:0;padding:12px;border-radius:14px;font-size:12px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:6px;background:linear-gradient(135deg,#0284c7,#0369a1);box-shadow:0 4px 15px rgba(2,132,199,0.2);">
            <i data-lucide="grid" style="width:14px;height:14px;"></i>
            <span>${isEn ? '1-Tap Catalog' : 'Catálogo 1-Tap'}</span>
          </button>
        </div>
      </div>

      <!-- ALERTA DE SUBIDA DE TARIFA (ROCKET MONEY STYLE PRICE HIKE) -->
      ${subidasDetectadas.length > 0 ? `
        <div class="card" style="background:linear-gradient(135deg,rgba(245,158,11,0.14),rgba(239,68,68,0.08));border:1px solid rgba(245,158,11,0.4);padding:14px 16px;border-radius:20px;margin-bottom:16px;">
          <div style="font-size:12.5px;font-weight:800;color:#fde047;margin-bottom:8px;">📈 ${isEn ? 'Subscription Price Hike Detected' : 'Alerta: Subida de Tarifa Detectada'}</div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${subidasDetectadas.map(item => `
              <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;background:rgba(0,0,0,0.28);padding:9px 12px;border-radius:12px;border:1px solid rgba(255,255,255,0.08);">
                <div style="min-width:0;flex:1;">
                  <div style="font-size:12.5px;font-weight:800;color:var(--text);">${item.sub.emoji || '🔁'} ${item.sub.nombre} <span style="color:#f87171;font-size:11px;">(+${item.pctSubida}%)</span></div>
                  <div style="font-size:10.5px;color:var(--muted);">${fmt(item.sub.monto)} ➔ <strong style="color:#fde047;">${fmt(item.montoNuevo)}</strong></div>
                </div>
                <button type="button" onclick="SubscriptionsRadar.sincronizarNuevoPrecio('${item.sub.id}', ${item.montoNuevo})" class="btn-sm btn-gris" style="margin:0;padding:5px 10px;font-size:10.5px;border-radius:9px;color:#fde047;border-color:rgba(245,158,11,0.4);">
                  ${isEn ? 'Update fee' : 'Actualizar tarifa'}
                </button>
              </div>
            `).join("")}
          </div>
        </div>
      ` : ''}

      <!-- AUTO-DISCOVERY: DETECCIÓN INTELIGENTE EN EL HISTORIAL -->
      ${candidatosOcultos.length > 0 ? `
        <div class="card" style="background:linear-gradient(135deg,rgba(56,189,248,0.12),rgba(34,197,94,0.08));border:1px solid rgba(56,189,248,0.35);padding:16px;border-radius:20px;margin-bottom:16px;">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px;">
            <span style="color:#38bdf8;display:flex;align-items:center;"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></span>
            <div>
              <div style="font-size:12.5px;font-weight:800;color:#38bdf8;">${isEn ? 'Subscriptions detected in your history' : 'Suscripciones detectadas en tu historial'}</div>
              <div style="font-size:10.5px;color:var(--muted);">${isEn ? 'Found recurring charges not tracked in Radar' : 'Encontramos cobros recurrentes sin registrar en el Radar'}</div>
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:8px;">
            ${candidatosOcultos.map(cand => `
              <div style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);padding:10px 12px;border-radius:12px;display:flex;align-items:center;justify-content:space-between;">
                <div style="display:flex;align-items:center;gap:8px;">
                  <span style="font-size:18px;">${cand.emoji}</span>
                  <div>
                    <div style="font-weight:800;font-size:12.5px;color:#fff;">${cand.nombre}</div>
                    <div style="font-size:10px;color:var(--muted);">${isEn ? `Day ${cand.diaCobro} of each month` : `Día ${cand.diaCobro} de cada mes`} • ${fmt(cand.monto)}</div>
                  </div>
                </div>
                <button onclick="SubscriptionsRadar.crearDesdeCatalogo('${cand.nombre}', '${cand.emoji}', ${cand.monto}, '${cand.categoria}', '${cand.color}', '${cand.portalUrl || ''}', ${cand.diaCobro})" class="btn-sm btn-verde" style="margin:0;padding:6px 12px;font-size:11px;font-weight:800;border-radius:10px;">
                  ${isEn ? '+ Track' : '+ Vigilar'}
                </button>
              </div>
            `).join("")}
          </div>
        </div>
      ` : ''}

      <!-- CALENDARIO VISUAL: TIMELINE DE RENOVACIONES MENSUALES -->
      <div class="card" style="padding:16px;border-radius:22px;margin-bottom:16px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <div style="display:flex;align-items:center;gap:6px;">
            <i data-lucide="calendar-days" style="width:16px;height:16px;color:var(--verde);"></i>
            <span style="font-size:13.5px;font-weight:800;color:var(--text);">${isEn ? `Billing Calendar (${hoy.toLocaleDateString('en-US', { month: 'long' })})` : `Calendario de Cobros (${hoy.toLocaleDateString('es-CO', { month: 'long' })})`}</span>
          </div>
          ${diaSeleccionadoTimeline ? `
            <button onclick="SubscriptionsRadar.seleccionarDiaTimeline(null)" class="btn-sm btn-gris" style="margin:0;padding:3px 8px;font-size:10px;border-radius:8px;">
              ${isEn ? 'View All' : 'Ver Todos'}
            </button>
          ` : ''}
        </div>

        <div class="sub-timeline-wrapper">
          <div class="sub-timeline-strip">
            ${timelineHtml}
          </div>
        </div>

        <!-- LISTA DE RENOVACIONES ACTIVAS -->
        ${!activasFiltradas.length ? `
          <div style="padding:18px;text-align:center;color:var(--muted);font-size:12px;">
            ${diaSeleccionadoTimeline ? (isEn ? `No charges scheduled for day ${diaSeleccionadoTimeline}.` : `No hay cobros programados para el día ${diaSeleccionadoTimeline}.`) : (isEn ? 'You have no active subscriptions right now.' : 'No tienes suscripciones activas en este momento.')}
          </div>
        ` : `
          <div style="display:flex;flex-direction:column;gap:10px;">
            ${activasFiltradas.map(sub => {
              const { badge } = calcularProximoCobro(sub.diaCobro, sub);
              return `
                <div class="sub-card-interactive" onclick="SubscriptionsRadar.abrirActionSheetSuscripcion('${sub.id}')">
                  <div style="display:flex;align-items:center;gap:10px;flex:1;min-width:0;">
                    <div style="width:40px;height:40px;border-radius:13px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);display:flex;align-items:center;justify-content:center;font-size:22px;flex-shrink:0;">
                      ${sub.emoji || '📦'}
                    </div>
                    <div style="min-width:0;flex:1;">
                      <div style="font-size:13.5px;font-weight:800;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                        ${sub.nombre}
                      </div>
                      <div style="font-size:10.5px;color:var(--muted);margin-top:2px;display:flex;gap:6px;align-items:center;">
                        <span>${sub.cuentaNombre || (isEn ? 'Card' : 'Tarjeta')}</span>
                        <span>•</span>
                        <span>${isEn ? `Day ${sub.diaCobro}` : `Día ${sub.diaCobro}`}</span>
                      </div>
                    </div>
                  </div>

                  <div style="text-align:right;flex-shrink:0;">
                    <div style="font-size:14.5px;font-weight:900;color:var(--text);">${fmt(sub.monto)}<span style="font-size:10px;color:var(--muted);">${isEn ? '/mo' : '/m'}</span></div>
                    <div style="margin-top:3px;">${badge}</div>
                  </div>

                  <div style="color:var(--hint);font-size:16px;padding-left:4px;">
                    ›
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        `}
      </div>

      <!-- DETECTOR DE GASTOS HORMIGA ("VAMPIRE EXPENSES") -->
      <div class="card" style="background:var(--card);border:1px solid var(--border);padding:18px;border-radius:22px;margin-bottom:16px;box-shadow:0 4px 14px rgba(0,0,0,0.4);">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:10px;">
          <div style="display:flex;align-items:center;gap:10px;">
            <div style="width:38px;height:38px;border-radius:12px;background:rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.3);display:flex;align-items:center;justify-content:center;color:var(--verde);"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg></div>
            <div>
              <h3 style="margin:0;font-size:14.5px;font-weight:900;color:#f3e8ff;">${isEn ? 'Vampire Expense Detector' : 'Detector de Gastos Hormiga'}</h3>
              <div style="font-size:10.5px;color:#c084fc;">${isEn ? 'Invisible cash leaks this month' : 'Fugas invisibles de dinero este mes'}</div>
            </div>
          </div>
          <span style="font-size:10.5px;padding:3px 8px;border-radius:8px;background:rgba(168,85,247,0.2);color:#e9d5ff;font-weight:800;">
            ${hormiga.cantidadGastos} ${isEn ? 'MICRO-EXPENSES' : 'MICRO-GASTOS'}
          </span>
        </div>

        <p style="font-size:12px;color:#cbd5e1;line-height:1.5;margin-bottom:12px;">
          ${isEn ? `Your coffees, snacks, parking, and small impulse buys total <strong style="color:#f472b6;">${fmt(hormiga.totalMesHormiga)}</strong> this month. Unchecked, they leak <strong style="color:#f472b6;">${fmt(hormiga.proyeccionAnual)}/year</strong>.` : `Tus cafés, golosinas, parqueaderos y antojos menores suman <strong style="color:#f472b6;">${fmt(hormiga.totalMesHormiga)}</strong> este mes. Si no los frenas, representarán una fuga de <strong style="color:#f472b6;">${fmt(hormiga.proyeccionAnual)}/año</strong>.`}
        </p>

        <div style="background:rgba(0,0,0,0.35);border:1px solid rgba(255,255,255,0.06);border-radius:14px;padding:12px;display:flex;justify-content:space-between;align-items:center;">
          <div>
            <div style="font-size:10px;color:var(--muted);font-weight:700;">${isEn ? 'IF YOU CUT 50% YOU SAVE:' : 'SI RECORTAS EL 50% AHORRAS:'}</div>
            <div style="font-size:15px;font-weight:900;color:var(--verde);margin-top:2px;">+${fmt(Math.round(hormiga.proyeccionAnual * 0.5))}${isEn ? '/yr' : '/año'}</div>
          </div>
          <button onclick="SubscriptionsRadar.abrirDetalleGastosHormiga()" class="btn-sm btn-gris" style="margin:0;padding:6px 12px;border-radius:10px;font-size:11px;font-weight:700;">
            ${isEn ? '🔍 View Details' : '🔍 Ver Detalle'}
          </button>
        </div>
      </div>

      <!-- SECCIÓN DE SUSCRIPCIONES PAUSADAS O CANCELADAS -->
      ${(pausadas.length > 0 || canceladas.length > 0) ? `
        <div class="card" style="padding:16px;border-radius:20px;">
          <h3 style="margin:0 0 10px;font-size:12.5px;font-weight:700;color:var(--muted);display:flex;align-items:center;gap:6px;">
            <i data-lucide="pause-circle" style="width:14px;height:14px;color:var(--muted);"></i>
            <span>${isEn ? `Paused and Canceled (${pausadas.length + canceladas.length})` : `Pausadas y Canceladas (${pausadas.length + canceladas.length})`}</span>
          </h3>
          <div style="display:flex;flex-direction:column;gap:6px;">
            ${[...pausadas, ...canceladas].map(s => `
              <div style="background:rgba(255,255,255,0.015);border:1px solid rgba(255,255,255,0.04);padding:8px 12px;border-radius:12px;display:flex;align-items:center;justify-content:space-between;font-size:11.5px;">
                <div style="display:flex;align-items:center;gap:8px;">
                  <span>${s.emoji}</span>
                  <span style="font-weight:700;color:var(--muted);">${s.nombre}</span>
                  <span style="font-size:9.5px;padding:2px 6px;border-radius:6px;background:rgba(255,255,255,0.05);color:var(--hint);">
                    ${s.estado === 'cancelada' ? (isEn ? '❌ Canceled' : '❌ Cancelada') : (isEn ? '⏸️ Paused' : '⏸️ Pausada')}
                  </span>
                </div>
                <div style="display:flex;align-items:center;gap:8px;">
                  <span style="color:var(--muted);">${fmt(s.monto)}${isEn ? '/mo' : '/m'}</span>
                  <button onclick="SubscriptionsRadar.reactivarSuscripcion('${s.id}')" class="btn-sm btn-gris" style="padding:3px 8px;font-size:10.5px;margin:0;border-radius:6px;">
                    ${isEn ? 'Reactivate' : 'Reactivar'}
                  </button>
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      ` : ''}
    `;

    if (typeof lucide !== "undefined") lucide.createIcons();
  }

  function seleccionarDiaTimeline(dia) {
    diaSeleccionadoTimeline = (diaSeleccionadoTimeline === dia) ? null : dia;
    renderVistaRadar();
  }

  // ── Bottom Action Sheet Ultra-Moderna (Sin Prompts Nativos) ─────────────
  function abrirActionSheetSuscripcion(subId) {
    const subs = cargarSuscripciones();
    const sub = subs.find(s => s.id === subId);
    if (!sub) return;

    const fmt = typeof fmtMoneda === "function" ? fmtMoneda : (v) => `$${v.toLocaleString()}`;
    const costoAnual = (sub.monto || 0) * 12;

    let overlay = document.getElementById("subActionSheetOverlay");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "subActionSheetOverlay";
      overlay.className = "sub-action-sheet-overlay";
      document.body.appendChild(overlay);
    }

    overlay.innerHTML = `
      <div class="sub-action-sheet-card" onclick="event.stopPropagation()">
        <div class="sub-sheet-grab"></div>

        <!-- HEADER DEL SERVICIO -->
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;">
          <div style="display:flex;align-items:center;gap:12px;">
            <div style="width:48px;height:48px;border-radius:16px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);display:flex;align-items:center;justify-content:center;font-size:26px;">
              ${sub.emoji || '📦'}
            </div>
            <div>
              <div style="font-size:16px;font-weight:900;color:#fff;">${sub.nombre}</div>
              <div style="font-size:11.5px;color:var(--muted);margin-top:2px;">
                ${sub.categoria} • Cobra el día <strong>${sub.diaCobro}</strong> (${sub.cuentaNombre || 'Tarjeta'})
              </div>
            </div>
          </div>
          <button onclick="SubscriptionsRadar.cerrarActionSheet()" class="btn-sm btn-gris" style="border-radius:50%;width:32px;height:32px;padding:0;margin:0;">✕</button>
        </div>

        <!-- COSTO MENSUAL & ANUAL -->
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);border-radius:16px;padding:12px;margin-bottom:16px;text-align:center;">
          <div>
            <div style="font-size:10.5px;color:var(--muted);font-weight:700;text-transform:uppercase;">Costo Mensual</div>
            <div style="font-size:18px;font-weight:900;color:#fff;margin-top:2px;">${fmt(sub.monto)}</div>
          </div>
          <div style="border-left:1px solid rgba(255,255,255,0.08);">
            <div style="font-size:10.5px;color:var(--muted);font-weight:700;text-transform:uppercase;">Costo Anual</div>
            <div style="font-size:18px;font-weight:900;color:#f87171;margin-top:2px;">${fmt(costoAnual)}</div>
          </div>
        </div>

        <!-- PORTAL OFICIAL DE GESTIÓN / CANCELACIÓN -->
        ${sub.portalUrl ? `
          <a href="${sub.portalUrl}" target="_blank" class="sub-option-btn" style="background:linear-gradient(135deg,rgba(56,189,248,0.15),rgba(59,130,246,0.08));border-color:rgba(56,189,248,0.3);color:#7dd3fc;text-decoration:none;margin-bottom:12px;">
            <div style="display:flex;align-items:center;gap:10px;">
              <span>🌐</span>
              <span>Gestionar / Cancelar en sitio oficial</span>
            </div>
            <span style="font-size:12px;">↗</span>
          </a>
        ` : ''}

        <!-- OPCIONES DE ACCIÓN -->
        <button class="sub-option-btn" onclick="SubscriptionsRadar.abrirModalEditarSuscripcion('${sub.id}')">
          <div style="display:flex;align-items:center;gap:10px;">
            <span>✏️</span>
            <span>Editar datos (Monto, Día, Cuenta)</span>
          </div>
          <span>›</span>
        </button>

        <button class="sub-option-btn" onclick="SubscriptionsRadar.alternarPausa('${sub.id}')">
          <div style="display:flex;align-items:center;gap:10px;">
            <span>${sub.estado === 'pausada' ? '▶️' : '⏸️'}</span>
            <span>${sub.estado === 'pausada' ? 'Reactivar Suscripción' : 'Pausar Suscripción'}</span>
          </div>
          <span>›</span>
        </button>

        <button class="sub-option-btn" onclick="SubscriptionsRadar.marcarComoCancelada('${sub.id}')" style="color:#4ade80;">
          <div style="display:flex;align-items:center;gap:10px;">
            <span>🎉</span>
            <span>Marcar como Cancelada (¡Ahorré dinero!)</span>
          </div>
          <span>›</span>
        </button>

        <button class="sub-option-btn danger" onclick="SubscriptionsRadar.eliminarSuscripcion('${sub.id}')">
          <div style="display:flex;align-items:center;gap:10px;">
            <span>🗑️</span>
            <span>Eliminar del Radar</span>
          </div>
          <span>›</span>
        </button>
      </div>
    `;

    overlay.style.display = "flex";
    overlay.onclick = SubscriptionsRadar.cerrarActionSheet;
  }

  function cerrarActionSheet() {
    const overlay = document.getElementById("subActionSheetOverlay");
    if (overlay) overlay.style.display = "none";
  }

  function alternarPausa(subId) {
    const subs = cargarSuscripciones();
    const sub = subs.find(s => s.id === subId);
    if (!sub) return;

    sub.estado = (sub.estado === "pausada") ? "activa" : "pausada";
    guardarSuscripciones(subs);
    cerrarActionSheet();
    renderVistaRadar();

    if (typeof toast === "function") {
      toast(sub.estado === "pausada" ? `⏸️ Suscripción a "${sub.nombre}" pausada` : `▶️ Suscripción a "${sub.nombre}" reactivada`, "info");
    }
  }

  function marcarComoCancelada(subId) {
    const subs = cargarSuscripciones();
    const sub = subs.find(s => s.id === subId);
    if (!sub) return;

    sub.estado = "cancelada";
    guardarSuscripciones(subs);
    cerrarActionSheet();
    renderVistaRadar();

    if (typeof ganarXP === "function") ganarXP(50, "Cazador de Suscripciones");
    if (typeof desbloquearMedalla === "function") desbloquearMedalla("cazador_vampiros");
    if (typeof toast === "function") {
      toast(`🎉 ¡Felicitaciones! Has liberado $${(sub.monto || 0).toLocaleString()}/mes al cancelar "${sub.nombre}"`, "success");
    }
  }

  function eliminarSuscripcion(subId) {
    const subs = cargarSuscripciones();
    const filtradas = subs.filter(s => s.id !== subId);
    guardarSuscripciones(filtradas);
    cerrarActionSheet();
    renderVistaRadar();
    if (typeof toast === "function") toast(`Suscripción eliminada del Radar`, "info");
  }

  // ── Modal de Edición de Suscripción ─────────────────────────────────────
  function abrirModalEditarSuscripcion(subId) {
    cerrarActionSheet();
    const subs = cargarSuscripciones();
    const sub = subs.find(s => s.id === subId);
    if (!sub) return;

    let modal = document.getElementById("modalNuevaSuscripcion");
    if (!modal) {
      const div = document.createElement("div");
      div.id = "modalNuevaSuscripcion";
      div.className = "modal-overlay oculto";
      div.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.85);backdrop-filter:blur(10px);z-index:99999;display:none;align-items:center;justify-content:center;padding:16px;";
      document.body.appendChild(div);
      modal = div;
    }

    let cuentas = [];
    try {
      if (typeof cargarCuentas === "function") {
        cuentas = cargarCuentas();
      } else {
        const rawCuentas = localStorage.getItem("novyra_cuentas") || localStorage.getItem("cuentas");
        if (rawCuentas) cuentas = JSON.parse(rawCuentas);
      }
    } catch (e) {}

    modal.innerHTML = `
      <div class="modal-card card" style="max-width:440px;width:100%;background:var(--card);border-radius:24px;padding:24px;border:1px solid rgba(255,255,255,0.12);">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">
          <div style="display:flex;align-items:center;gap:8px;">
            <span style="font-size:22px;">✏️</span>
            <h3 style="margin:0;font-size:16px;font-weight:800;">Editar Suscripción</h3>
          </div>
          <button onclick="document.getElementById('modalNuevaSuscripcion').style.display='none'" class="btn-sm btn-gris" style="border-radius:50%;width:30px;height:30px;padding:0;margin:0;">✕</button>
        </div>

        <div class="form-sublabel">Nombre del Servicio</div>
        <input type="text" id="subNombre" value="${sub.nombre}" placeholder="Ej. Netflix, Spotify..." style="margin-top:2px;">

        <div class="input-row" style="margin-top:10px;">
          <div>
            <div class="form-sublabel">Costo Mensual ($)</div>
            <input type="number" id="subMonto" value="${sub.monto}" placeholder="0" min="0" style="margin-top:2px;font-size:15px;font-weight:800;color:var(--verde);">
          </div>
          <div>
            <div class="form-sublabel">Día de Cobro (1-31)</div>
            <input type="number" id="subDiaCobro" value="${sub.diaCobro}" min="1" max="31" style="margin-top:2px;">
          </div>
        </div>

        <div class="input-row" style="margin-top:10px;">
          <div>
            <div class="form-sublabel">Cuenta de Pago</div>
            <select id="subCuenta" style="margin-top:2px;">
              ${cuentas.length > 0 ? cuentas.map(c => `
                <option value="${c.nombre}" ${sub.cuentaNombre === c.nombre ? 'selected' : ''}>${c.tipo === 'credito' ? '💳' : '🏦'} ${c.nombre}</option>
              `).join("") : `
                <option value="Tarjeta de Crédito" ${sub.cuentaNombre === 'Tarjeta de Crédito' ? 'selected' : ''}>Tarjeta de Crédito</option>
                <option value="Nequi / DaviPlata" ${sub.cuentaNombre === 'Nequi / DaviPlata' ? 'selected' : ''}>📱 Nequi / DaviPlata</option>
                <option value="Cuenta Bancaria" ${sub.cuentaNombre === 'Cuenta Bancaria' ? 'selected' : ''}>🏦 Cuenta Bancaria</option>
                <option value="Efectivo" ${sub.cuentaNombre === 'Efectivo' ? 'selected' : ''}>💵 Efectivo</option>
              `}
            </select>
          </div>
          <div>
            <div class="form-sublabel">Categoría</div>
            <select id="subCategoria" style="margin-top:2px;">
              <option value="Ocio" ${sub.categoria === 'Ocio' ? 'selected' : ''}>🍿 Ocio / Streaming</option>
              <option value="Salud" ${sub.categoria === 'Salud' ? 'selected' : ''}>🏋️ Salud / Gym</option>
              <option value="Servicios" ${sub.categoria === 'Servicios' ? 'selected' : ''}>💡 Servicios / Cloud</option>
              <option value="Educación" ${sub.categoria === 'Educación' ? 'selected' : ''}>📚 Educación</option>
              <option value="Compras" ${sub.categoria === 'Compras' ? 'selected' : ''}>📦 Compras</option>
              <option value="Otros" ${sub.categoria === 'Otros' ? 'selected' : ''}>📦 Otros</option>
            </select>
          </div>
        </div>

        <button onclick="SubscriptionsRadar.guardarEdicionSuscripcion('${sub.id}')" class="btn-primary" style="margin-top:16px;padding:12px;font-weight:800;width:100%;border-radius:14px;background:linear-gradient(135deg,#22c55e,#16a34a);color:#022c16;">
          💾 Guardar Cambios
        </button>
      </div>
    `;

    modal.style.display = "flex";
  }

  function guardarEdicionSuscripcion(subId) {
    const nombre = document.getElementById("subNombre")?.value.trim();
    const monto = parseFloat(document.getElementById("subMonto")?.value || "0");
    const diaCobro = parseInt(document.getElementById("subDiaCobro")?.value || "1", 10);
    const cuentaNombre = document.getElementById("subCuenta")?.value || "Tarjeta";
    const categoria = document.getElementById("subCategoria")?.value || "Ocio";

    if (!nombre || !monto || monto <= 0) {
      if (typeof toast === "function") toast("Por favor ingresa nombre y monto válido", "warn");
      return;
    }

    const subs = cargarSuscripciones();
    const sub = subs.find(s => s.id === subId);
    if (!sub) return;

    sub.nombre = nombre;
    sub.monto = monto;
    sub.diaCobro = Math.min(31, Math.max(1, diaCobro));
    sub.cuentaNombre = cuentaNombre;
    sub.categoria = categoria;

    guardarSuscripciones(subs);
    document.getElementById("modalNuevaSuscripcion").style.display = "none";
    renderVistaRadar();

    if (typeof toast === "function") toast(`✅ Cambios guardados para "${nombre}"`, "success");
  }

  // ── Modal de Nueva Suscripción Manual ──────────────────────────────────
  function abrirModalNuevaSuscripcion() {
    let modal = document.getElementById("modalNuevaSuscripcion");
    if (!modal) {
      const div = document.createElement("div");
      div.id = "modalNuevaSuscripcion";
      div.className = "modal-overlay oculto";
      div.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.85);backdrop-filter:blur(10px);z-index:99999;display:none;align-items:center;justify-content:center;padding:16px;";
      document.body.appendChild(div);
      modal = div;
    }

    let cuentas = [];
    try {
      if (typeof cargarCuentas === "function") {
        cuentas = cargarCuentas();
      } else {
        const rawCuentas = localStorage.getItem("novyra_cuentas") || localStorage.getItem("cuentas");
        if (rawCuentas) cuentas = JSON.parse(rawCuentas);
      }
    } catch (e) {}

    modal.innerHTML = `
      <div class="modal-card card" style="max-width:440px;width:100%;background:var(--card);border-radius:24px;padding:24px;border:1px solid rgba(255,255,255,0.12);">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">
          <div style="display:flex;align-items:center;gap:8px;">
            <span style="color:var(--verde);display:flex;align-items:center;"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg></span>
            <h3 style="margin:0;font-size:16px;font-weight:800;">Vigilar Nueva Suscripción</h3>
          </div>
          <button onclick="document.getElementById('modalNuevaSuscripcion').style.display='none'" class="btn-sm btn-gris" style="border-radius:50%;width:30px;height:30px;padding:0;margin:0;">✕</button>
        </div>

        <div class="form-sublabel">Nombre del Servicio</div>
        <input type="text" id="subNombre" placeholder="Ej. Netflix, Spotify, Gimnasio, iCloud..." style="margin-top:2px;">

        <div class="input-row" style="margin-top:10px;">
          <div>
            <div class="form-sublabel">Costo Mensual ($)</div>
            <input type="number" id="subMonto" placeholder="0" min="0" style="margin-top:2px;font-size:15px;font-weight:800;color:var(--verde);">
          </div>
          <div>
            <div class="form-sublabel">Día de Cobro (1-31)</div>
            <input type="number" id="subDiaCobro" placeholder="Ej. 15" min="1" max="31" value="${new Date().getDate()}" style="margin-top:2px;">
          </div>
        </div>

        <div class="input-row" style="margin-top:10px;">
          <div>
            <div class="form-sublabel">Cuenta / Tarjeta de Pago</div>
            <select id="subCuenta" style="margin-top:2px;">
              ${cuentas.length > 0 ? cuentas.map(c => `
                <option value="${c.nombre}">${c.tipo === 'credito' ? '💳' : '🏦'} ${c.nombre}</option>
              `).join("") : `
                <option value="Tarjeta de Crédito">Tarjeta de Crédito</option>
                <option value="Nequi / DaviPlata">📱 Nequi / DaviPlata</option>
                <option value="Cuenta Bancaria">🏦 Cuenta Bancaria</option>
                <option value="Efectivo">💵 Efectivo</option>
              `}
            </select>
          </div>
          <div>
            <div class="form-sublabel">Categoría</div>
            <select id="subCategoria" style="margin-top:2px;">
              <option value="Ocio">🍿 Ocio / Streaming</option>
              <option value="Salud">🏋️ Salud / Gym</option>
              <option value="Servicios">💡 Servicios / Cloud</option>
              <option value="Educación">📚 Educación</option>
              <option value="Compras">📦 Compras</option>
              <option value="Otros">📦 Otros</option>
            </select>
          </div>
        </div>

        <button onclick="SubscriptionsRadar.guardarSuscripcion()" class="btn-primary" style="margin-top:16px;padding:12px;font-weight:800;width:100%;border-radius:14px;background:linear-gradient(135deg,#22c55e,#16a34a);color:#022c16;">
          ✅ Agregar al Radar
        </button>
      </div>
    `;

    modal.style.display = "flex";
  }

  function guardarSuscripcion() {
    const nombre = document.getElementById("subNombre")?.value.trim();
    const monto = parseFloat(document.getElementById("subMonto")?.value || "0");
    const diaCobro = parseInt(document.getElementById("subDiaCobro")?.value || "1", 10);
    const cuentaNombre = document.getElementById("subCuenta")?.value || "Tarjeta";
    const categoria = document.getElementById("subCategoria")?.value || "Ocio";

    if (!nombre || !monto || monto <= 0) {
      if (typeof toast === "function") toast("Por favor ingresa nombre y monto válido", "warn");
      return;
    }

    const emojis = {
      "Ocio": "🍿",
      "Salud": "🏋️",
      "Servicios": "💡",
      "Educación": "📚",
      "Compras": "📦",
      "Otros": "📦"
    };

    const subs = cargarSuscripciones().filter(s => !s.esEjemplo);
    const nueva = {
      id: "sub_" + Date.now(),
      nombre,
      emoji: emojis[categoria] || "📦",
      monto,
      frecuencia: "mensual",
      diaCobro: Math.min(31, Math.max(1, diaCobro)),
      cuentaNombre,
      categoria,
      estado: "activa",
      esEjemplo: false
    };

    subs.push(nueva);
    guardarSuscripciones(subs);

    document.getElementById("modalNuevaSuscripcion").style.display = "none";
    renderVistaRadar();

    if (typeof ganarXP === "function") ganarXP(25, "Suscripción Vigilada");
    if (typeof desbloquearMedalla === "function") desbloquearMedalla("cazador_vampiros");
    if (typeof toast === "function") toast(`"${nombre}" agregada a tu Radar de cobros`, "success");
  }

  // ── Catálogo 1-Tap con Filtros por Pestañas ─────────────────────────────
  function abrirCatalogoRapido() {
    let modal = document.getElementById("modalCatalogoSuscripciones");
    if (!modal) {
      const div = document.createElement("div");
      div.id = "modalCatalogoSuscripciones";
      div.className = "modal-overlay oculto";
      div.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.85);backdrop-filter:blur(10px);z-index:99999;display:none;align-items:center;justify-content:center;padding:16px;";
      document.body.appendChild(div);
      modal = div;
    }

    const fmt = typeof fmtMoneda === "function" ? fmtMoneda : (v) => `$${v.toLocaleString()}`;

    modal.innerHTML = `
      <div class="modal-card card" style="max-width:480px;width:100%;background:var(--card);border-radius:26px;padding:24px;border:1px solid rgba(255,255,255,0.12);max-height:85vh;overflow-y:auto;">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">
          <div style="display:flex;align-items:center;gap:8px;">
            <span style="color:var(--verde);display:flex;align-items:center;"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg></span>
            <h3 style="margin:0;font-size:16px;font-weight:800;">Catálogo de Servicios a 1-Tap</h3>
          </div>
          <button onclick="document.getElementById('modalCatalogoSuscripciones').style.display='none'" class="btn-sm btn-gris" style="border-radius:50%;width:30px;height:30px;padding:0;margin:0;">✕</button>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          ${CATALOGO_SERVICIOS.map(cat => `
            <div onclick="SubscriptionsRadar.crearDesdeCatalogo('${cat.nombre}', '${cat.emoji}', ${cat.monto}, '${cat.categoria}', '${cat.color}', '${cat.portalUrl || ''}')" style="cursor:pointer;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:14px 10px;text-align:center;transition:0.2s;" onmouseover="this.style.borderColor='rgba(34,197,94,0.4)'" onmouseout="this.style.borderColor='rgba(255,255,255,0.08)'">
              <div style="font-size:28px;margin-bottom:6px;">${cat.emoji}</div>
              <div style="font-size:13px;font-weight:800;color:#fff;">${cat.nombre}</div>
              <div style="font-size:11px;color:var(--verde);margin-top:2px;font-weight:700;">${fmt(cat.monto)}/mes</div>
            </div>
          `).join("")}
        </div>
      </div>
    `;

    modal.style.display = "flex";
  }

  function crearDesdeCatalogo(nombre, emoji, monto, categoria, color, portalUrl = "", diaCobro = null) {
    const modal = document.getElementById("modalCatalogoSuscripciones");
    if (modal) modal.style.display = "none";

    const subs = cargarSuscripciones().filter(s => !s.esEjemplo);
    const nueva = {
      id: "sub_" + Date.now(),
      nombre,
      emoji: emoji || "📦",
      monto,
      frecuencia: "mensual",
      diaCobro: diaCobro || new Date().getDate(),
      cuentaNombre: "Tarjeta Principal",
      categoria,
      estado: "activa",
      esEjemplo: false,
      color: color || "#22c55e",
      portalUrl: portalUrl || ""
    };

    subs.push(nueva);
    guardarSuscripciones(subs);
    renderVistaRadar();

    if (typeof ganarXP === "function") ganarXP(25, "Suscripción Vigilada");
    if (typeof desbloquearMedalla === "function") desbloquearMedalla("cazador_vampiros");
    if (typeof toast === "function") toast(`"${nombre}" añadida a tu radar`, "success");
  }

  function reactivarSuscripcion(subId) {
    const subs = cargarSuscripciones();
    const sub = subs.find(s => s.id === subId);
    if (!sub) return;

    sub.estado = "activa";
    guardarSuscripciones(subs);
    renderVistaRadar();
    if (typeof toast === "function") toast(`Suscripción "${sub.nombre}" reactivada`, "success");
  }

  function abrirDetalleGastosHormiga() {
    const hormiga = analizarGastosHormiga();
    const fmt = typeof fmtMoneda === "function" ? fmtMoneda : (v) => `$${v.toLocaleString()}`;

    let modal = document.getElementById("modalDetalleGastosHormiga");
    if (!modal) {
      const div = document.createElement("div");
      div.id = "modalDetalleGastosHormiga";
      div.className = "modal-overlay oculto";
      div.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.88);backdrop-filter:blur(12px);z-index:999999;display:none;align-items:center;justify-content:center;padding:16px;";
      document.body.appendChild(div);
      modal = div;
    }

    modal.innerHTML = `
      <div class="modal-card card" style="max-width:480px;width:100%;background:#0a0c16;border:1px solid rgba(168,85,247,0.35);border-radius:26px;padding:24px;max-height:88vh;overflow-y:auto;box-shadow:0 20px 50px rgba(0,0,0,0.8);">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;border-bottom:1px solid rgba(255,255,255,0.08);padding-bottom:12px;">
          <div style="display:flex;align-items:center;gap:10px;">
            <span style="font-size:24px;">🧛‍♂️</span>
            <div>
              <h3 style="margin:0;font-size:16px;font-weight:900;color:#f3e8ff;">Auditoría de Gastos Hormiga</h3>
              <div style="font-size:11px;color:#c084fc;">Análisis de micro-fugas del mes</div>
            </div>
          </div>
          <button onclick="document.getElementById('modalDetalleGastosHormiga').style.display='none'" class="btn-sm btn-gris" style="border-radius:50%;width:32px;height:32px;padding:0;margin:0;">✕</button>
        </div>

        <div style="background:rgba(168,85,247,0.1);border:1px solid rgba(168,85,247,0.3);padding:14px;border-radius:16px;margin-bottom:14px;text-align:center;">
          <div style="font-size:11px;color:var(--muted);font-weight:700;">TOTAL MICRO-GASTOS DETECTADOS</div>
          <div style="font-size:24px;font-weight:900;color:#f472b6;margin-top:2px;">${fmt(hormiga.totalMesHormiga)}</div>
          <div style="font-size:11px;color:#e2e8f0;margin-top:4px;">Proyección a 12 meses: <strong>${fmt(hormiga.proyeccionAnual)}</strong></div>
        </div>

        <div style="font-size:12px;font-weight:800;color:#e2e8f0;margin-bottom:8px;">Lista de compras menores detectadas:</div>
        
        <div style="display:flex;flex-direction:column;gap:6px;max-height:220px;overflow-y:auto;background:rgba(0,0,0,0.3);padding:8px;border-radius:12px;border:1px solid rgba(255,255,255,0.05);font-size:11.5px;">
          ${!hormiga.gastosHormiga.length ? `
            <div style="padding:16px;text-align:center;color:var(--muted);">¡No tienes gastos hormiga registrados este mes! Excelente control.</div>
          ` : hormiga.gastosHormiga.map(g => {
            const fFmt = new Date(g.fecha || Date.now()).toLocaleDateString(typeof T === "function" ? T("locale") : "es-CO", { day: "2-digit", month: "short" });
            return `
              <div style="display:flex;justify-content:space-between;align-items:center;background:rgba(255,255,255,0.02);padding:8px 10px;border-radius:8px;">
                <div>
                  <div style="font-weight:700;color:#fff;">${g.nota || g.desc || g.categoria}</div>
                  <div style="font-size:10px;color:var(--muted);">${fFmt} • ${g.categoria}</div>
                </div>
                <div style="font-weight:800;color:#f472b6;">${fmt(g.monto)}</div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;

    modal.style.display = "flex";
  }

  function sincronizarNuevoPrecio(subId, nuevoMonto) {
    const montoLimpio = Math.round(Number(nuevoMonto) || 0);
    if (!subId || montoLimpio <= 0) return false;
    const subs = cargarSuscripciones();
    const idx = subs.findIndex(s => String(s.id) === String(subId));
    if (idx < 0) return false;
    const anterior = Number(subs[idx].monto || 0);
    subs[idx].monto = montoLimpio;
    subs[idx].ultimoPago = new Date().toISOString();
    guardarSuscripciones(subs);
    if (typeof window.notificarCambioYBackupDrive === "function") {
      window.notificarCambioYBackupDrive();
    }
    renderVistaRadar();
    const isEn = (typeof idioma !== "undefined" ? idioma : "es") === "en";
    const fmt = typeof fmtMoneda === "function" ? fmtMoneda : (v) => "$" + Number(v || 0).toLocaleString();
    if (typeof toast === "function") {
      toast(
        isEn
          ? `${subs[idx].nombre} fee updated (${fmt(anterior)} -> ${fmt(montoLimpio)})`
          : `Tarifa de ${subs[idx].nombre} actualizada (${fmt(anterior)} -> ${fmt(montoLimpio)})`,
        "success"
      );
    }
    return true;
  }

  // ── Auto-Detección y Registro desde Notificaciones Bancarias ───────────
  function detectarYRegistrarSuscripcionAutomatica(data) {
    if (!data) return false;
    const comercio = (data.comercio || "").trim();
    const monto = Math.abs(parseFloat(data.monto) || 0);
    const fecha = data.fecha || new Date().toISOString();
    const entidad = (data.entidad || "").trim();
    const rawText = (data.rawText || "").trim();
    const rawTitle = (data.rawTitle || "").trim();

    if (monto <= 0) return false;

    const textoCompleto = `${comercio} ${entidad} ${rawText} ${rawTitle}`.toLowerCase();

    let presetEncontrado = CATALOGO_SERVICIOS.find(p => textoCompleto.includes(p.nombre.toLowerCase().split(" ")[0]));
    const esPalabraSuscripcion = /suscripci[oó]n|membres[ií]a|recurrente|plan mensual|d[eé]bito autom[aá]tico|subscription|membership/i.test(textoCompleto);

    if (!presetEncontrado && !esPalabraSuscripcion) {
      return false;
    }

    const diaCobro = fecha ? new Date(fecha).getDate() : new Date().getDate();
    const subs = cargarSuscripciones();
    const nombreServicio = presetEncontrado ? presetEncontrado.nombre : (comercio || "Suscripción Mensual");

    const existenteIdx = subs.findIndex(s => s.nombre.toLowerCase().includes(nombreServicio.toLowerCase()) || nombreServicio.toLowerCase().includes(s.nombre.toLowerCase()));

    if (existenteIdx >= 0) {
      subs[existenteIdx].monto = monto;
      subs[existenteIdx].estado = "activa";
      subs[existenteIdx].diaCobro = diaCobro;
      subs[existenteIdx].ultimoPago = new Date().toISOString();
      if (entidad) subs[existenteIdx].cuentaNombre = entidad;
      guardarSuscripciones(subs);
    } else {
      const subsReales = subs.filter(s => !s.esEjemplo);
      const nuevaSub = {
        id: "sub_" + Date.now(),
        nombre: nombreServicio,
        emoji: presetEncontrado ? presetEncontrado.emoji : "📡",
        monto: monto,
        frecuencia: "mensual",
        diaCobro: Math.min(31, Math.max(1, diaCobro)),
        cuentaNombre: entidad || "Tarjeta / Débito",
        categoria: presetEncontrado ? presetEncontrado.categoria : (data.categoria || "Ocio"),
        estado: "activa",
        esEjemplo: false,
        color: presetEncontrado ? presetEncontrado.color : "#22c55e",
        portalUrl: presetEncontrado ? presetEncontrado.portalUrl : "",
        fechaDeteccion: new Date().toISOString(),
        ultimoPago: new Date().toISOString()
      };
      subsReales.push(nuevaSub);
      guardarSuscripciones(subsReales);
    }

    // Sincronizar también con recurrentes de la app
    if (typeof recurrentes !== "undefined" && Array.isArray(recurrentes)) {
      const recExistente = recurrentes.find(r => r.nombre.toLowerCase().includes(nombreServicio.toLowerCase()));
      if (!recExistente) {
        recurrentes.push({
          id: Date.now(),
          nombre: nombreServicio,
          monto: monto,
          categoria: presetEncontrado ? presetEncontrado.categoria : "Ocio",
          diaCobro: diaCobro
        });
        if (typeof guardar === "function") guardar();
      }
    }

    if (typeof desbloquearMedalla === "function") desbloquearMedalla("cazador_vampiros");
    if (typeof toast === "function") {
      toast(`¡Suscripción a ${nombreServicio} registrada en tu Radar!`, "success");
    }

    return true;
  }

  return {
    cargarSuscripciones,
    guardarSuscripciones,
    limpiarEjemplosYCrear,
    restaurarEjemplos,
    renderVistaRadar,
    seleccionarDiaTimeline,
    abrirActionSheetSuscripcion,
    cerrarActionSheet,
    abrirModalNuevaSuscripcion,
    abrirModalEditarSuscripcion,
    guardarEdicionSuscripcion,
    guardarSuscripcion,
    abrirCatalogoRapido,
    crearDesdeCatalogo,
    alternarPausa,
    marcarComoCancelada,
    eliminarSuscripcion,
    reactivarSuscripcion,
    abrirDetalleGastosHormiga,
    sincronizarNuevoPrecio,
    detectarYRegistrarSuscripcionAutomatica
  };
})();
window.SubscriptionsRadar = SubscriptionsRadar;

window.renderRadarSuscripciones = function() {
  if (window.SubscriptionsRadar) {
    SubscriptionsRadar.renderVistaRadar();
  }
};
