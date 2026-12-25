// ══════════════════════════════════════════════════════════════════════════
// NOVYRA HANDS-FREE VOICE EXPENSE LOGGER V5.2 (ROCK-SOLID INTEGRATION)
// Registro de Gastos por Comandos de Voz con IA y Auto-Confirmación Inteligente
// ══════════════════════════════════════════════════════════════════════════

window.VoiceExpenseLogger = (function () {
  let recognition = null;
  let isListening = false;
  let timerAutoConfirm = null;
  let countdownSeconds = 3;
  let lastParsedExpense = null;
  let usandoMotorNativo = false;

  // ── Handlers Globales para Bridge Android Nativo ───────────────────────
  window.recibirTranscripcionVozNativa = function (texto, esFinal) {
    if (!texto) return;

    // Si hay un callback específico esperando la voz (ej: Onboarding Tarjetas de Crédito, OCR, Chat)
    if (window._activeVoiceCallback) {
      if (typeof window._activeVoiceFeedback === "function") {
        window._activeVoiceFeedback(texto, esFinal);
      }
      if (esFinal) {
        const cb = window._activeVoiceCallback;
        window._activeVoiceCallback = null;
        window._activeVoiceFeedback = null;
        cb(texto);
      }
      return;
    }

    mostrarTranscripcionEnVivo(texto);
    if (esFinal) {
      procesarTextoVoz(texto);
    }
  };

  window.recibirEventoVozNativo = function (tipo, valor) {
    if (window._activeVoiceCallback) {
      if (tipo === "error") {
        if (typeof window._activeVoiceError === "function") {
          window._activeVoiceError(valor);
        }
        window._activeVoiceCallback = null;
        window._activeVoiceFeedback = null;
      }
      return;
    }

    if (tipo === "estado") {
      actualizarEstadoUI(valor);
    } else if (tipo === "error") {
      console.warn("SpeechRecognizer nativo error:", valor);
      actualizarEstadoUI("error");
    } else if (tipo === "permiso" && valor === "denegado") {
      actualizarEstadoUI("error");
      if (typeof toast === "function") toast("Permiso de micrófono requerido", "error");
    }
  };

  // ── Inicializar Reconocimiento de Voz Web ──────────────────────────────
  function inicializarReconocimiento() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn("Web Speech API no está soportada en este navegador/webview.");
      return null;
    }

    const rec = new SpeechRecognition();
    rec.lang = typeof T === "function" && T("locale") ? T("locale") : "es-CO";
    rec.continuous = false;
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    rec.onstart = function () {
      isListening = true;
      actualizarEstadoUI("escuchando");
    };

    rec.onresult = function (event) {
      let interimTranscript = "";
      let finalTranscript = "";

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }

      const textoActual = finalTranscript || interimTranscript;
      mostrarTranscripcionEnVivo(textoActual);

      if (finalTranscript) {
        procesarTextoVoz(finalTranscript);
      }
    };

    rec.onerror = function (event) {
      console.error("Error en reconocimiento de voz:", event.error);
      isListening = false;
      if (event.error === "not-allowed") {
        if (typeof toast === "function") toast("Permiso de micrófono denegado", "error");
      }
      actualizarEstadoUI("error");
    };

    rec.onend = function () {
      isListening = false;
      if (!lastParsedExpense) {
        actualizarEstadoUI("inactivo");
      }
    };

    return rec;
  }

  // ── Parser Semántico en Español para Comandos de Voz ────────────────────
  function parsearTextoHablado(texto) {
    if (!texto || typeof texto !== "string") return null;

    if (window.QuickInputNLP && typeof window.QuickInputNLP.parsearTexto === "function") {
      const parsed = window.QuickInputNLP.parsearTexto(texto);
      if (parsed) {
        return {
          concepto: parsed.nota.replace(/\s*\([^)]*\)$/, ""),
          monto: parsed.monto,
          categoria: parsed.categoria,
          categoriaSugerida: parsed.categoriaSugerida,
          medioPago: parsed.metodoPago || "Efectivo",
          fecha: parsed.fecha,
          textoOriginal: texto
        };
      }
    }

    let limpio = texto.trim().toLowerCase();

    // Fallback básico si QuickInputNLP no estuviera disponible
    limpio = limpio
      .replace(/^(anota|registra|pon|agrega|anótame|gaste|gasté|pague|pagué|compré|compre)\s+/i, "")
      .replace(/^(un gasto de|un pago de|una compra de)\s+/i, "");

    limpio = convertirPalabrasANumeros(limpio);

    let medioPago = "Efectivo";
    if (/tarjeta de cr[eé]dito|con la cr[eé]dito|tc/i.test(limpio)) medioPago = "Tarjeta de Crédito";
    else if (/tarjeta de d[eé]bito|con la d[eé]bito|td/i.test(limpio)) medioPago = "Tarjeta Débito";
    else if (/tarjeta/i.test(limpio)) medioPago = "Tarjeta";
    else if (/nequi/i.test(limpio)) medioPago = "Nequi";
    else if (/daviplata/i.test(limpio)) medioPago = "DaviPlata";
    else if (/bancolombia|transferencia/i.test(limpio)) medioPago = "Bancolombia";
    else if (/efectivo/i.test(limpio)) medioPago = "Efectivo";

    limpio = limpio.replace(/\s+(con|por|en|mediante)\s+(tarjeta de cr[eé]dito|tarjeta de d[eé]bito|tarjeta|nequi|daviplata|bancolombia|transferencia|efectivo)/i, "");

    let fecha = new Date().toISOString();
    if (/\bayer\b/i.test(limpio)) {
      fecha = new Date(Date.now() - 86400000).toISOString();
      limpio = limpio.replace(/\bayer\b/i, "");
    } else if (/\bantier\b|\banteayer\b/i.test(limpio)) {
      fecha = new Date(Date.now() - 86400000 * 2).toISOString();
      limpio = limpio.replace(/\bantier\b|\banteayer\b/i, "");
    }

    let monto = 0;
    const matchMonto = limpio.match(/(\$?\s*\d+(?:[\.,]\d+)?\s*(?:k|mil|m|millon(?:es)?)?)/i);

    if (matchMonto) {
      const strMonto = matchMonto[1].replace("$", "").trim();
      monto = parsearMontoNLP(strMonto);
      limpio = limpio.replace(matchMonto[0], " ").trim();
    }

    let concepto = limpio
      .replace(/\s+(de|en|por)\s+/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    if (!concepto) concepto = "Gasto por voz";
    concepto = concepto.charAt(0).toUpperCase() + concepto.slice(1);

    const categoria = inferirCategoriaVoz(concepto);

    if (!monto || monto <= 0) return null;

    return {
      concepto,
      monto,
      categoria,
      medioPago,
      fecha,
      textoOriginal: texto
    };
  }

  function convertirPalabrasANumeros(str) {
    return str
      .replace(/\bmedio mill[oó]n\b/gi, "500000")
      .replace(/\bun mill[oó]n y medio\b/gi, "1500000")
      .replace(/\bun mill[oó]n\b/gi, "1000000")
      .replace(/\bdos millones\b/gi, "2000000")
      .replace(/\btres millones\b/gi, "3000000")
      .replace(/\bcinco millones\b/gi, "5000000")
      .replace(/\bdiez millones\b/gi, "10000000")
      .replace(/\bcien mil\b/gi, "100000")
      .replace(/\bdoscientos mil\b/gi, "200000")
      .replace(/\btrescientos mil\b/gi, "300000")
      .replace(/\bcuatrocientos mil\b/gi, "400000")
      .replace(/\bquinientos mil\b/gi, "500000")
      .replace(/\bseiscientos mil\b/gi, "600000")
      .replace(/\bsetecientos mil\b/gi, "700000")
      .replace(/\bochocientos mil\b/gi, "800000")
      .replace(/\bnovecientos mil\b/gi, "900000")
      .replace(/\bveinticinco mil\b/gi, "25000")
      .replace(/\bcincuenta mil\b/gi, "50000")
      .replace(/\btreinta mil\b/gi, "30000")
      .replace(/\bveinte mil\b/gi, "20000")
      .replace(/\bdiez mil\b/gi, "10000")
      .replace(/\bquince mil\b/gi, "15000")
      .replace(/\bcinco mil\b/gi, "5000")
      .replace(/\bdos mil\b/gi, "2000");
  }

  function parsearMontoNLP(raw) {
    if (!raw) return 0;
    let s = raw.toLowerCase().replace(/\s+/g, "").replace("$", "");

    if (s.includes("millon") || s.includes("millones")) {
      const num = parseFloat(s.replace(/millon(es)?/, "").replace(",", ".")) || 1;
      return Math.round(num * 1000000);
    }
    if (s.endsWith("m") && !s.endsWith("mil")) {
      const num = parseFloat(s.slice(0, -1).replace(",", "."));
      return isNaN(num) ? 0 : Math.round(num * 1000000);
    }
    if (s.endsWith("k") || s.endsWith("mil")) {
      const base = s.replace("mil", "").replace("k", "").replace(",", ".");
      const num = parseFloat(base);
      return isNaN(num) ? 0 : Math.round(num * 1000);
    }

    const numLimpio = parseFloat(s.replace(/\./g, "").replace(",", "."));
    return isNaN(numLimpio) ? 0 : Math.round(numLimpio);
  }

  function inferirCategoriaVoz(txt) {
    const s = txt.toLowerCase();
    if (/almuerzo|cena|desayuno|comida|restaurante|hamburguesa|pizza|cafe|café|mercado|supermercado|panaderia|helado|cerveza|bar|didi food|rappi/i.test(s)) return "Comida";
    if (/uber|taxi|gasolina|peaje|bus|transmilenio|metro|parqueadero|taller|mantenimiento carro|moto/i.test(s)) return "Transporte";
    if (/luz|agua|gas|internet|arriendo|alquiler|administracion|claro|tigo|etb|movistar|energia/i.test(s)) return "Servicios";
    if (/cine|netflix|spotify|disney|hbo|concierto|fiesta|juego|ocio|rumba|bar|discoteca/i.test(s)) return "Ocio";
    if (/farmacia|medico|doctor|medicina|drogueria|cita|odontologo|hospital|salud/i.test(s)) return "Salud";
    if (/ropa|zapatos|zapatillas|camisa|pantalon|mall|centro comercial|amazon|aliexpress|compras/i.test(s)) return "Compras";
    if (/curso|universidad|colegio|libro|udemy|platzi|educacion/i.test(s)) return "Educación";
    return "Otros";
  }

  // ── Flujo de Grabación y UI de Voz ─────────────────────────────────────

  function iniciarEscuchaVoz() {
    abrirModalVoz();
    lastParsedExpense = null;
    actualizarEstadoUI("escuchando");

    // 1. Intentar primero con el motor nativo de Android (100% confiable y sin fallos en APK)
    if (window.Android && typeof window.Android.iniciarReconocimientoVozNativo === "function") {
      usandoMotorNativo = true;
      try {
        window.Android.iniciarReconocimientoVozNativo();
        return;
      } catch (e) {
        console.warn("Fallo al invocar motor nativo, intentando Web Speech API:", e);
      }
    }

    // 2. Fallback a Web Speech API en navegadores de escritorio
    usandoMotorNativo = false;
    if (!recognition) {
      recognition = inicializarReconocimiento();
    }

    if (recognition) {
      try {
        recognition.start();
      } catch (e) {
        console.warn("Reconocimiento web ya estaba iniciado:", e);
      }
    } else {
      const dictadoManual = prompt("Ingresa tu gasto por comando de texto rápido:\nEj: 'Almuerzo 25 mil restaurante con tarjeta'");
      if (dictadoManual) {
        procesarTextoVoz(dictadoManual);
      }
    }
  }

  function detenerEscuchaVoz() {
    if (usandoMotorNativo && window.Android && typeof window.Android.detenerReconocimientoVozNativo === "function") {
      try { window.Android.detenerReconocimientoVozNativo(); } catch (e) {}
    }
    if (recognition && isListening) {
      try { recognition.stop(); } catch (e) {}
    }
    isListening = false;
  }

  function abrirModalVoz() {
    let modal = document.getElementById("modalVoiceExpenseOverlay");
    if (!modal) {
      const div = document.createElement("div");
      div.id = "modalVoiceExpenseOverlay";
      div.className = "modal-overlay";
      div.style.cssText = "position:fixed;inset:0;background:rgba(2,6,15,0.92);backdrop-filter:blur(16px);z-index:999999;display:flex;align-items:center;justify-content:center;padding:16px;";
      document.body.appendChild(div);
      modal = div;
    }

    modal.innerHTML = `
      <div class="card" style="max-width:420px;width:100%;background:#080e18;border:1px solid rgba(34,197,94,0.35);border-radius:28px;padding:26px 20px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,0.8);position:relative;">
        
        <button onclick="VoiceExpenseLogger.cerrarModalVoz()" class="btn-gris btn-sm" style="position:absolute;top:16px;right:16px;border-radius:50%;width:32px;height:32px;padding:0;margin:0;">✕</button>

        <div style="font-size:11px;font-weight:800;color:var(--verde);letter-spacing:0.08em;text-transform:uppercase;margin-bottom:12px;">
          ASISTENTE DE VOZ INTELIGENTE
        </div>

        <!-- ORBE DE AUDIO & ONDAS REACTIVAS -->
        <div style="position:relative;width:100px;height:100px;margin:10px auto 20px;display:flex;align-items:center;justify-content:center;">
          <div id="voicePulseRing" style="position:absolute;inset:0;border-radius:50%;background:rgba(34,197,94,0.2);animation:pulseVoiceRing 1.6s infinite ease-in-out;"></div>
          <div style="width:76px;height:76px;border-radius:50%;background:linear-gradient(135deg,#22c55e,#06b6d4);display:flex;align-items:center;justify-content:center;font-size:34px;box-shadow:0 0 30px rgba(34,197,94,0.5);z-index:2;">
            
          </div>
        </div>

        <!-- ECUALIZADOR VISUAL DE AUDIO -->
        <div id="voiceSoundWaves" style="display:flex;align-items:center;justify-content:center;gap:5px;height:24px;margin-bottom:14px;">
          <span style="width:4px;height:12px;background:var(--verde);border-radius:2px;animation:waveBar 0.8s infinite ease-in-out 0.1s;"></span>
          <span style="width:4px;height:20px;background:var(--verde);border-radius:2px;animation:waveBar 0.8s infinite ease-in-out 0.3s;"></span>
          <span style="width:4px;height:24px;background:#06b6d4;border-radius:2px;animation:waveBar 0.8s infinite ease-in-out 0.5s;"></span>
          <span style="width:4px;height:18px;background:var(--verde);border-radius:2px;animation:waveBar 0.8s infinite ease-in-out 0.2s;"></span>
          <span style="width:4px;height:10px;background:var(--verde);border-radius:2px;animation:waveBar 0.8s infinite ease-in-out 0.4s;"></span>
        </div>

        <h3 id="voiceStatusTitle" style="margin:0 0 6px;font-size:17px;font-weight:900;color:#fff;">
          Te estoy escuchando...
        </h3>
        
        <p id="voiceLiveTranscript" style="color:var(--text2);font-size:13.5px;min-height:40px;line-height:1.5;margin:0 auto 16px;max-width:320px;font-style:italic;">
          "Di algo como: 'Almuerzo 25 mil restaurante con tarjeta'..."
        </p>

        <!-- CONTENEDOR DE TARJETA DE AUTO-CONFIRMACIÓN (3S) -->
        <div id="voiceAutoConfirmCard" style="display:none;margin-top:12px;"></div>
      </div>
    `;

    modal.style.display = "flex";
    inyectarAnimacionesVoz();
  }

  function inyectarAnimacionesVoz() {
    if (document.getElementById("voiceAnimationStyles")) return;
    const style = document.createElement("style");
    style.id = "voiceAnimationStyles";
    style.innerHTML = `
      @keyframes pulseVoiceRing {
        0% { transform: scale(0.9); opacity: 0.8; }
        50% { transform: scale(1.35); opacity: 0.2; }
        100% { transform: scale(0.9); opacity: 0.8; }
      }
      @keyframes waveBar {
        0%, 100% { transform: scaleY(0.4); }
        50% { transform: scaleY(1.3); }
      }
    `;
    document.head.appendChild(style);
  }

  function mostrarTranscripcionEnVivo(texto) {
    const el = document.getElementById("voiceLiveTranscript");
    if (el && texto) {
      el.innerText = `"${texto}"`;
      el.style.color = "#38bdf8";
    }
  }

  function actualizarEstadoUI(estado) {
    const title = document.getElementById("voiceStatusTitle");
    const waves = document.getElementById("voiceSoundWaves");
    if (!title) return;

    if (estado === "escuchando") {
      title.innerText = "Te estoy escuchando...";
      if (waves) waves.style.display = "flex";
    } else if (estado === "procesando") {
      title.innerText = "Interpretando tu gasto con IA...";
      if (waves) waves.style.display = "none";
    } else if (estado === "error") {
      title.innerText = "No logré escucharte bien";
      if (waves) waves.style.display = "none";
    }
  }

  function procesarTextoVoz(texto) {
    detenerEscuchaVoz();
    actualizarEstadoUI("procesando");

    const parsed = parsearTextoHablado(texto);
    if (!parsed) {
      actualizarEstadoUI("error");
      const el = document.getElementById("voiceLiveTranscript");
      if (el) el.innerText = "No detecté un monto válido. Intenta decir: 'Taxi 12 mil en efectivo'.";
      return;
    }

    lastParsedExpense = parsed;
    mostrarTarjetaConfirmacion(parsed);
  }

  function mostrarTarjetaConfirmacion(parsed) {
    const card = document.getElementById("voiceAutoConfirmCard");
    const waves = document.getElementById("voiceSoundWaves");
    const title = document.getElementById("voiceStatusTitle");
    if (!card) return;

    if (waves) waves.style.display = "none";
    if (title) title.innerText = "¡Gasto Interpretado con Éxito!";

    const fmt = typeof fmtMoneda === "function" ? fmtMoneda : (v) => `$${v.toLocaleString()}`;

    card.innerHTML = `
      <div style="background:linear-gradient(135deg,rgba(34,197,94,0.12),rgba(6,182,212,0.06));border:1px solid rgba(34,197,94,0.35);border-radius:20px;padding:16px;text-align:left;margin-bottom:14px;box-shadow:0 8px 24px rgba(0,0,0,0.3);">
        
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span style="font-size:11px;font-weight:800;color:var(--verde);text-transform:uppercase;">AUTOCONFIRMACIÓN</span>
          <span style="font-size:11px;color:#94a3b8;">Guardando en <strong id="voiceCountdownLabel" style="color:var(--verde);font-size:13px;">3s</strong></span>
        </div>

        <div style="font-size:18px;font-weight:900;color:#fff;margin-bottom:4px;">${parsed.concepto}</div>
        
        <div style="font-size:24px;font-weight:900;color:var(--verde);margin-bottom:10px;">${fmt(parsed.monto)}</div>

        <div style="display:flex;gap:6px;flex-wrap:wrap;font-size:11px;">
          <span style="background:rgba(255,255,255,0.06);padding:3px 8px;border-radius:8px;font-weight:700;">🏷️ ${parsed.categoria}</span>
          <span style="background:rgba(255,255,255,0.06);padding:3px 8px;border-radius:8px;font-weight:700;">💳 ${parsed.medioPago}</span>
        </div>

        <!-- BARRA REGRESIVA ANIMADA -->
        <div style="width:100%;height:4px;background:rgba(255,255,255,0.1);border-radius:2px;overflow:hidden;margin-top:12px;">
          <div id="voiceProgressBar" style="width:100%;height:100%;background:linear-gradient(90deg,#22c55e,#06b6d4);transition:width 3s linear;"></div>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1.5fr 1fr;gap:8px;">
        <button onclick="VoiceExpenseLogger.confirmarGastoInmediato()" class="btn-primary" style="margin:0;padding:12px;border-radius:14px;font-weight:800;font-size:13px;background:linear-gradient(135deg,#22c55e,#16a34a);color:#022c16;cursor:pointer;">
           Guardar Ahora
        </button>
        <button onclick="VoiceExpenseLogger.cancelarAutoGuardado()" class="btn-gris" style="margin:0;padding:12px;border-radius:14px;font-weight:700;font-size:12px;cursor:pointer;">
          ✕ Cancelar
        </button>
      </div>
    `;

    card.style.display = "block";

    // Iniciar cuenta regresiva de 3 segundos
    countdownSeconds = 3;
    const bar = document.getElementById("voiceProgressBar");
    if (bar) {
      setTimeout(() => { bar.style.width = "0%"; }, 50);
    }

    clearInterval(timerAutoConfirm);
    timerAutoConfirm = setInterval(() => {
      countdownSeconds--;
      const label = document.getElementById("voiceCountdownLabel");
      if (label) label.innerText = `${countdownSeconds}s`;

      if (countdownSeconds <= 0) {
        clearInterval(timerAutoConfirm);
        timerAutoConfirm = null;
        confirmarGastoInmediato();
      }
    }, 1000);
  }

  function confirmarGastoInmediato() {
    clearInterval(timerAutoConfirm);
    timerAutoConfirm = null;

    if (!lastParsedExpense) {
      cerrarModalVoz();
      return;
    }

    const exp = lastParsedExpense;

    // Crear gasto con la estructura oficial de NOVYRA
    const nuevoGasto = {
      id: Date.now() + Math.random(),
      fecha: exp.fecha || new Date().toISOString(),
      monto: Number(exp.monto) || 0,
      categoria: exp.categoria || "Otros",
      nota: exp.concepto + (exp.medioPago ? ` (${exp.medioPago})` : ""),
      etiqueta: "necesario",
      esRecurrente: false,
      origen: "voice_logger"
    };

    // Vincular con la cuenta espejo si se detectó medio de pago por voz
    if (typeof cargarCuentas === "function") {
      try {
        const cuentas = cargarCuentas();
        const met = (exp.medioPago || "Efectivo").toLowerCase();
        const cMatch = cuentas.find(c => {
          const nom = (c.nombre || "").toLowerCase();
          return (met.includes("nequi") && nom.includes("nequi")) ||
                 (met.includes("bancolombia") && nom.includes("bancolombia")) ||
                 (met.includes("daviplata") && nom.includes("daviplata")) ||
                 (met.includes("nu") && (nom === "nu" || nom.includes("nu ") || nom.includes("nubank"))) ||
                 (met.includes("crédito") && c.tipo === "credito") ||
                 (met.includes("efectivo") && c.tipo === "efectivo");
        }) || cuentas.find(c => c.id === "efectivo");

        if (cMatch) {
          nuevoGasto.cuentaId = cMatch.id;
          if (cMatch.tipo === "credito") {
            cMatch.deudaActual = (Number(cMatch.deudaActual) || 0) + Number(nuevoGasto.monto || 0);
          } else {
            cMatch.saldo = Math.max(0, (Number(cMatch.saldo) || 0) - Number(nuevoGasto.monto || 0));
          }
          if (typeof guardarCuentas === "function") guardarCuentas(cuentas);
          if (typeof renderCuentas === "function") renderCuentas();
        }
      } catch (eCta) {}
    }

    // Insertar en la lista global de gastos
    if (typeof gastos !== "undefined" && Array.isArray(gastos)) {
      gastos.unshift(nuevoGasto);
    } else if (typeof window.gastos !== "undefined" && Array.isArray(window.gastos)) {
      window.gastos.unshift(nuevoGasto);
    } else {
      window.gastos = [nuevoGasto];
    }

    // Persistir estado completo
    if (typeof guardar === "function") {
      guardar();
    }
    if (typeof guardarDatosPerfil === "function") {
      guardarDatosPerfil();
    }
    if (typeof guardarTodoElEstado === "function") {
      guardarTodoElEstado();
    }

    // Actualizar Vistas y Componentes
    if (typeof mostrar === "function") {
      mostrar();
    }
    if (typeof renderHistorial === "function") {
      renderHistorial();
    }
    if (typeof sincronizarWidget === "function") {
      sincronizarWidget();
    }
    if (typeof verificarPresupuesto === "function") {
      verificarPresupuesto(nuevoGasto.categoria);
    }
    if (typeof verificarLimiteDiario === "function") {
      verificarLimiteDiario(nuevoGasto.monto);
    }
    if (typeof notificarCambioYBackupDrive === "function") {
      notificarCambioYBackupDrive();
    }

    // Gamificación XP y Medallas
    if (navigator.vibrate) {
      try { navigator.vibrate([40, 60, 40]); } catch (e) {}
    }
    if (typeof ganarXP === "function") ganarXP(20, "Registro por Voz");
    if (typeof desbloquearMedalla === "function") desbloquearMedalla("voz_financiera");

    const fmt = typeof fmtMoneda === "function" ? fmtMoneda(nuevoGasto.monto) : `$${nuevoGasto.monto.toLocaleString()}`;
    if (typeof toast === "function") {
      toast(` ${fmt} en ${nuevoGasto.nota} registrado con éxito`, "success");
    }

    lastParsedExpense = null;
    cerrarModalVoz();
  }

  function cancelarAutoGuardado() {
    clearInterval(timerAutoConfirm);
    timerAutoConfirm = null;
    lastParsedExpense = null;
    if (typeof toast === "function") toast("Registro por voz cancelado", "info");
    cerrarModalVoz();
  }

  function cerrarModalVoz() {
    detenerEscuchaVoz();
    clearInterval(timerAutoConfirm);
    timerAutoConfirm = null;
    const modal = document.getElementById("modalVoiceExpenseOverlay");
    if (modal) modal.style.display = "none";
  }

  function iniciarDictadoConCallback(onSuccessCallback, onInterimCallback, onErrorCallback) {
    window._activeVoiceCallback = onSuccessCallback;
    window._activeVoiceFeedback = onInterimCallback;
    window._activeVoiceError = onErrorCallback;

    // 1. Intentar primero con el motor nativo de Android
    if (window.Android && typeof window.Android.iniciarReconocimientoVozNativo === "function") {
      try {
        window.Android.iniciarReconocimientoVozNativo();
        return;
      } catch (e) {
        console.warn("Fallo al invocar motor nativo para dictado con callback, usando Web Speech API:", e);
      }
    }

    // 2. Web Speech API
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      window._activeVoiceCallback = null;
      window._activeVoiceFeedback = null;
      if (typeof onErrorCallback === "function") onErrorCallback("not_supported");
      return;
    }

    const rec = new SpeechRecognition();
    rec.lang = typeof T === "function" && T("locale") ? T("locale") : "es-CO";
    rec.continuous = false;
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    rec.onresult = function (event) {
      let interim = "";
      let finalStr = "";
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) finalStr += event.results[i][0].transcript;
        else interim += event.results[i][0].transcript;
      }
      if (interim && typeof onInterimCallback === "function") {
        onInterimCallback(interim, false);
      }
      if (finalStr) {
        window._activeVoiceCallback = null;
        window._activeVoiceFeedback = null;
        if (typeof onSuccessCallback === "function") onSuccessCallback(finalStr);
      }
    };

    rec.onerror = function (err) {
      window._activeVoiceCallback = null;
      window._activeVoiceFeedback = null;
      if (typeof onErrorCallback === "function") onErrorCallback(err);
    };

    try {
      rec.start();
    } catch (errStart) {
      console.warn("Error al iniciar Web Speech:", errStart);
    }
  }

  return {
    iniciarEscuchaVoz,
    iniciarDictadoConCallback,
    detenerEscuchaVoz,
    parsearTextoHablado,
    confirmarGastoInmediato,
    cancelarAutoGuardado,
    cerrarModalVoz
  };
})();

// Exportar helper global reutilizable para cualquier formulario (Tarjetas, Metas, Deudas, etc.)
window.iniciarReconocimientoVoz = function(callback, onInterim, onError) {
  if (window.VoiceExpenseLogger && typeof window.VoiceExpenseLogger.iniciarDictadoConCallback === "function") {
    window.VoiceExpenseLogger.iniciarDictadoConCallback(callback, onInterim, onError);
  }
};
