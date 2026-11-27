// ══════════════════════════════════════════════════════════════════════════
// NOVYRA INDUSTRIAL ULTRA-NLP PIPELINE ENGINE V6.0
// Arquitectura de 3 Capas: Sanitización, Traducción Semántica y NER Multidimensional
// Diseñado para Voz y Entrada Rápida con Jerga Colombiana/LATAM y Confidence Threshold
// ══════════════════════════════════════════════════════════════════════════

window.QuickInputNLP = (function () {

  // ── Diccionario Inverso de Categorías y Entidades ──────────────────────
  const DICT_CATEGORIAS = {
    Comida: [
      "almuerzo", "cena", "desayuno", "comida", "hamburguesa", "pizza", "mercado", "super", "supermercado",
      "d1", "ara", "exito", "carulla", "olimpica", "jumbo", "zapatoca", "restaurante", "cafe", "cafeteria",
      "starbucks", "juan valdez", "tostao", "empanada", "empanadas", "pollo", "frisby", "kfc", "mcdonalds",
      "sushi", "snack", "domicilio", "rappi", "ifood", "didi food", "panaderia", "pan", "onces", "corrientazo",
      "helado", "popsy", "crepes", "fruta", "verduras", "carniceria", "lunch", "dinner", "breakfast", "groceries"
    ],
    Transporte: [
      "uber", "didi", "cabify", "indrive", "taxi", "gasolina", "combustible", "tanquear", "peaje", "metro",
      "bus", "transmilenio", "sitp", "mio", "metrolinea", "megabus", "parqueadero", "estacionamiento", "pasaje",
      "moto", "carro", "terpel", "primax", "biomax", "esso", "mobil", "taller", "mecanico", "lavada", "soat",
      "tecnomecanica", "llanta", "pinchada", "transport", "gas", "fuel", "parking"
    ],
    Servicios: [
      "luz", "agua", "gas", "internet", "claro", "tigo", "movistar", "wom", "etb", "enel", "epm", "acueducto",
      "celular", "recarga", "streaming", "netflix", "spotify", "hbo", "max", "disney", "prime", "youtube", "apple",
      "google", "icloud", "arriendo", "alquiler", "administracion", "condominio", "bills", "utilities", "electricidad"
    ],
    Ocio: [
      "cine", "cinemark", "cine colombia", "procinal", "pelicula", "fiesta", "bar", "cerveza", "pola", "polas",
      "trago", "licor", "discoteca", "rumba", "juegos", "playstation", "ps5", "xbox", "steam", "nintendo", "viaje",
      "hotel", "airbnb", "vuelo", "avianca", "latam", "wingo", "vacaciones", "salida", "bolera", "concierto",
      "boleta", "festival", "club", "drinks", "entertainment"
    ],
    Salud: [
      "farmacia", "drogueria", "cruz verde", "farmatodo", "pasteur", "la rebaja", "medicina", "medicamentos",
      "pastillas", "jarabe", "medico", "doctor", "cita", "consulta", "odontologia", "dentista", "ortodoncia",
      "gym", "gimnasio", "smart fit", "bodytech", "action fitness", "proteina", "creatina", "vitaminas", "hospital",
      "clinica", "eps", "sura", "sanitas", "colsanitas", "health", "pharmacy", "fitness"
    ],
    Educacion: [
      "curso", "platzi", "udemy", "coursera", "universidad", "colegio", "semestre", "matricula", "pension",
      "libro", "libros", "cuaderno", "papeleria", "utiles", "fotocopias", "impresiones", "clase", "tutor",
      "diplomado", "master", "education", "books"
    ],
    Hogar: [
      "hogar", "casa", "apartamento", "mueble", "reparacion", "ferreteria", "homecenter", "easy", "sodimac",
      "ikea", "decoracion", "bombillo", "pintura", "herramienta", "tornillo", "tubo", "plomero", "electricista",
      "aseo", "jabon", "detergente", "limpieza", "repairs", "home"
    ],
    Ropa: [
      "ropa", "camisa", "camiseta", "pantalon", "jeans", "zapatos", "tenis", "zapatillas", "chaqueta", "buzo",
      "zara", "stradivarius", "bershka", "pull&bear", "h&m", "arturo calle", "mattelsa", "koaj", "falabella",
      "clothes", "shoes", "vestido", "reloj", "bolso"
    ]
  };

  const METODOS_PAGO = [
    { key: "nequi", label: "Nequi" },
    { key: "daviplata", label: "DaviPlata" },
    { key: "bancolombia", label: "Bancolombia" },
    { key: "bre-b", label: "Bre-B" },
    { key: "breb", label: "Bre-B" },
    { key: "transfiya", label: "Transfiya" },
    { key: "pse", label: "PSE" },
    { key: "tarjeta de credito", label: "Tarjeta de Crédito" },
    { key: "tarjeta de debito", label: "Tarjeta Débito" },
    { key: "tarjeta", label: "Tarjeta" },
    { key: "efectivo", label: "Efectivo" },
    { key: "debito", label: "Débito" },
    { key: "credito", label: "Crédito" },
    { key: "transferencia", label: "Transferencia" },
    { key: "nu", label: "NuBank" },
    { key: "bbva", label: "BBVA" },
    { key: "davivienda", label: "Davivienda" }
  ];

  // ════════════════════════════════════════════════════════════════════════
  // 🧹 CAPA 1: SANITIZACIÓN EXTREMA Y TOKENIZACIÓN ACÚSTICA
  // ════════════════════════════════════════════════════════════════════════
  function capa1Sanitizar(raw) {
    if (!raw || typeof raw !== "string") return "";
    let s = raw.trim();

    // A. Normalización Unicode (eliminar tildes diacríticas sin romper 'ñ')
    s = s.replace(/á/gi, "a")
         .replace(/é/gi, "e")
         .replace(/í/gi, "i")
         .replace(/ó/gi, "o")
         .replace(/ú/gi, "u")
         .replace(/ü/gi, "u");

    // B. Limpieza de muletillas y frases de comando de voz
    const fillers = [
      /^(por\s+favor\s+)?(anota|registra|pon|agrega|anotame|apunta|guarda|guardame)\s+/i,
      /^(me\s+gaste|acabo\s+de\s+gastar|pague|pagué|compre|compré)\s+/i,
      /^(un\s+gasto\s+de|un\s+pago\s+de|una\s+compra\s+de|un\s+valor\s+de|por\s+valor\s+de)\s+/i,
      /\b(eh|bueno|a\s+ver|favor\s+anotar)\b/gi
    ];
    for (const f of fillers) {
      s = s.replace(f, " ");
    }

    // C. Fusionar números espaciados por motores de dictado ("50 000" -> "50000", "1 . 5" -> "1.5")
    s = s.replace(/(\d+)\s+(\d{3})\b/g, "$1$2");
    s = s.replace(/(\d+)\s*[\.,]\s*(\d+)/g, "$1.$2");

    // D. Limpiar puntuación redundante
    s = s.replace(/[¿\?¡\!;:"]/g, " ");

    return s.replace(/\s+/g, " ").trim();
  }

  // ════════════════════════════════════════════════════════════════════════
  // 🧮 CAPA 2: TRADUCTOR SEMÁNTICO & JERGA COLOMBIANA/LATINA (TEXT2NUM)
  // ════════════════════════════════════════════════════════════════════════
  function capa2TraducirSemantica(texto) {
    let t = texto.toLowerCase();

    // 1. Jerga Colombiana: Palos (Millones)
    t = t.replace(/\b([0-9]+)\s*(?:palos?)\s*y\s*medio\b/gi, (m, n) => `${(parseFloat(n) * 1000000) + 500000}`);
    t = t.replace(/\bun\s*palo\s*y\s*medio\b|\bpalo\s*y\s*medio\b/gi, "1500000");
    t = t.replace(/\b([0-9]+)\s*(?:palos?)\b/gi, (m, n) => `${parseFloat(n) * 1000000}`);
    t = t.replace(/\bun\s*palo\b|\bpalo\b/gi, "1000000");

    // 2. Jerga Colombiana & LATAM: Lucas, Barras (Miles) y Varos/Bucks
    t = t.replace(/\b([0-9]+)\s*(?:lucas?|barras?)\s*y\s*media\b/gi, (m, n) => `${(parseFloat(n) * 1000) + 500}`);
    t = t.replace(/\bmedia\s*(?:luca|barra)\b/gi, "500");
    t = t.replace(/\buna\s*luca\s*y\s*media\b|\bluca\s*y\s*media\b/gi, "1500");
    t = t.replace(/\b([0-9]+)\s*(?:lucas?|barras?)\b/gi, (m, n) => `${parseFloat(n) * 1000}`);
    t = t.replace(/\buna\s*luca\b|\bluca\b|\buna\s*barra\b|\bbarra\b/gi, "1000");
    t = t.replace(/\b([0-9]+)\s*(?:varos?|pesos\s+mexicanos|mxn|bucks?|dolares?|usd)\b/gi, "$1");

    // 3. Millones en lenguaje natural
    t = t.replace(/\b([0-9]+)\s*(?:millones|millon)\s*y\s*medio\b/gi, (m, n) => `${(parseFloat(n) * 1000000) + 500000}`);
    t = t.replace(/\bmedio\s*millon\b/gi, "500000");
    t = t.replace(/\bun\s*millon\s*y\s*medio\b/gi, "1500000");
    t = t.replace(/\bun\s*millon\b/gi, "1000000");
    t = t.replace(/\bdos\s*millones\b/gi, "2000000");
    t = t.replace(/\btres\s*millones\b/gi, "3000000");
    t = t.replace(/\bcuatro\s*millones\b/gi, "4000000");
    t = t.replace(/\bcinco\s*millones\b/gi, "5000000");
    t = t.replace(/\bseis\s*millones\b/gi, "6000000");
    t = t.replace(/\bsiete\s*millones\b/gi, "7000000");
    t = t.replace(/\bocho\s*millones\b/gi, "8000000");
    t = t.replace(/\bnueve\s*millones\b/gi, "9000000");
    t = t.replace(/\bdiez\s*millones\b/gi, "10000000");

    // 4. Centenas y Decenas de Miles
    t = t.replace(/\bciento\s*cincuenta\s*mil\b/gi, "150000");
    t = t.replace(/\bcien\s*mil\b/gi, "100000");
    t = t.replace(/\bdoscientos\s*cincuenta\s*mil\b/gi, "250000");
    t = t.replace(/\bdoscientos\s*mil\b/gi, "200000");
    t = t.replace(/\btrescientos\s*cincuenta\s*mil\b/gi, "350000");
    t = t.replace(/\btrescientos\s*mil\b/gi, "300000");
    t = t.replace(/\bcuatrocientos\s*mil\b/gi, "400000");
    t = t.replace(/\bquinientos\s*mil\b/gi, "500000");
    t = t.replace(/\bseiscientos\s*mil\b/gi, "600000");
    t = t.replace(/\bsetecientos\s*mil\b/gi, "700000");
    t = t.replace(/\bochocientos\s*mil\b/gi, "800000");
    t = t.replace(/\bnovecientos\s*mil\b/gi, "900000");

    // 5. Decenas simples con mil
    t = t.replace(/\bveinticinco\s*mil\b/gi, "25000");
    t = t.replace(/\bveinte\s*mil\b/gi, "20000");
    t = t.replace(/\btreinta\s*y\s*cinco\s*mil\b/gi, "35000");
    t = t.replace(/\btreinta\s*mil\b/gi, "30000");
    t = t.replace(/\bcuarenta\s*y\s*cinco\s*mil\b/gi, "45000");
    t = t.replace(/\bcuarenta\s*mil\b/gi, "40000");
    t = t.replace(/\bcincuenta\s*y\s*cinco\s*mil\b/gi, "55000");
    t = t.replace(/\bcincuenta\s*mil\b/gi, "50000");
    t = t.replace(/\bsesenta\s*mil\b/gi, "60000");
    t = t.replace(/\bsetenta\s*mil\b/gi, "70000");
    t = t.replace(/\bochenta\s*mil\b/gi, "80000");
    t = t.replace(/\bnoventa\s*mil\b/gi, "90000");
    t = t.replace(/\bquince\s*mil\b/gi, "15000");
    t = t.replace(/\bdiez\s*mil\b/gi, "10000");
    t = t.replace(/\bcinco\s*mil\b/gi, "5000");
    t = t.replace(/\bcuatro\s*mil\b/gi, "4000");
    t = t.replace(/\btres\s*mil\b/gi, "3000");
    t = t.replace(/\bdos\s*mil\b/gi, "2000");
    t = t.replace(/\bmil\s*quinientos\b/gi, "1500");
    t = t.replace(/\bmil\s*doscientos\b/gi, "1200");
    t = t.replace(/\bmil\b/gi, "1000");

    return t;
  }

  // ════════════════════════════════════════════════════════════════════════
  // 🎯 CAPA 3: EXTRACCIÓN DE ENTIDADES MULTIDIMENSIONAL (NER)
  // ════════════════════════════════════════════════════════════════════════
  function parsearTexto(textoRaw) {
    if (!textoRaw || typeof textoRaw !== "string") return null;

    // Ejecutar Capa 1 y Capa 2
    const sanitizado = capa1Sanitizar(textoRaw);
    let texto = capa2TraducirSemantica(sanitizado);
    if (!texto) return null;

    let monto = null;
    let fecha = new Date();
    let metodoPago = null;
    let categoria = "Otros";
    let categoriaSugerida = null;
    let confianzaCategoria = 0;

    // ── 1. Extraer Hashtags (#Vacaciones, #Trabajo, etc.) ─────────────────
    const hashtags = (texto.match(/#[A-Za-z0-9_]+/g) || []).map(h => h.toLowerCase());

    // ── 2. Extraer Monto Numérico y Multiplicadores (k, mil, m, etc.) ────
    const matchMultiplicador = texto.match(/(?:^|\s)\$?([0-9]+(?:[\.,][0-9]+)?)\s*(k|mil|m|millon(?:es)?)\b/i);
    if (matchMultiplicador) {
      let num = parseFloat(matchMultiplicador[1].replace(",", "."));
      const unidad = matchMultiplicador[2].toLowerCase();
      if (!isNaN(num)) {
        if (unidad === "k" || unidad === "mil") monto = Math.round(num * 1000);
        else if (unidad.startsWith("m")) monto = Math.round(num * 1000000);
        texto = texto.replace(matchMultiplicador[0], " ");
      }
    }

    // Formato numérico directo ($45.000, 15000, 45,50, etc.)
    if (monto === null) {
      const matchNum = texto.match(/(?:^|\s)\$?\s*([0-9]{1,3}(?:[\.\,][0-9]{3})+|[0-9]{3,}|[0-9]+(?:[\.\,][0-9]{2})?)(?:\s|$)/);
      if (matchNum) {
        let s = matchNum[1].trim();
        if (s.includes(".") && s.includes(",")) {
          s = s.replace(/\./g, "").replace(",", ".");
        } else if (s.includes(".")) {
          const partes = s.split(".");
          if (partes.length === 2 && partes[1].length === 2) {
            s = parseFloat(s);
          } else {
            s = s.replace(/\./g, "");
          }
        } else if (s.includes(",")) {
          const partes = s.split(",");
          if (partes.length === 2 && partes[1].length === 2) {
            s = s.replace(",", ".");
          } else {
            s = s.replace(/,/g, "");
          }
        }
        let num = parseFloat(s);
        if (!isNaN(num) && num > 0) {
          monto = num;
          texto = texto.replace(matchNum[0], " ");
        }
      }
    }

    if (monto === null || monto <= 0) return null;

    // ── 3. Extraer Fecha Relativa ─────────────────────────────────────────
    if (/\bayer\b/i.test(texto)) {
      fecha.setDate(fecha.getDate() - 1);
      texto = texto.replace(/\bayer\b/gi, " ");
    } else if (/\banteayer\b|\bantier\b/i.test(texto)) {
      fecha.setDate(fecha.getDate() - 2);
      texto = texto.replace(/\banteayer\b|\bantier\b/gi, " ");
    } else if (/\bhoy\b/i.test(texto)) {
      texto = texto.replace(/\bhoy\b/gi, " ");
    } else {
      const matchDias = texto.match(/\bhace\s*([0-9]+)\s*dias\b/i);
      if (matchDias) {
        const diasAtras = parseInt(matchDias[1], 10);
        fecha.setDate(fecha.getDate() - diasAtras);
        texto = texto.replace(matchDias[0], " ");
      }
    }

    // ── 4. Extraer Método de Pago / Cuenta ────────────────────────────────
    for (const met of METODOS_PAGO) {
      const reg = new RegExp(`(?:con|en|por|de|mediante)?\\s*\\b${met.key}\\b`, "i");
      if (reg.test(texto)) {
        metodoPago = met.label;
        texto = texto.replace(reg, " ");
        break;
      }
    }

    // ── 5. Clasificador Semántico con Confidence Scoring (Threshold >= 0.70) ──
    let mejorScore = 0;
    let mejorCategoria = "Otros";

    for (const [catName, keywords] of Object.entries(DICT_CATEGORIAS)) {
      let matches = 0;
      for (const kw of keywords) {
        if (texto.includes(kw)) {
          matches += (kw.length > 5 ? 1.5 : 1);
        }
      }
      if (matches > 0) {
        const score = Math.min(1, matches / 1.5);
        if (score > mejorScore) {
          mejorScore = score;
          mejorCategoria = catName;
        }
      }
    }

    if (mejorScore >= 0.70) {
      categoria = mejorCategoria;
      confianzaCategoria = mejorScore;
    } else if (mejorScore > 0) {
      // Confianza media/baja: Dejar "Otros" para no corromper reportes y sugerir categoría
      categoria = "Otros";
      categoriaSugerida = mejorCategoria;
      confianzaCategoria = mejorScore;
    } else {
      categoria = "Otros";
    }

    // ── 6. Limpieza de Concepto / Nota Restante ───────────────────────────
    let conceptoLimpio = texto
      .replace(/\b(de|en|por|con|para|el|la|los|las|un|una|unos|unas|pesos|cop)\b/gi, " ")
      .replace(/\s+/g, " ")
      .trim();

    if (!conceptoLimpio || conceptoLimpio.length < 2) {
      conceptoLimpio = categoria !== "Otros" ? categoria : (categoriaSugerida || "Gasto rápido");
    } else {
      conceptoLimpio = conceptoLimpio.charAt(0).toUpperCase() + conceptoLimpio.slice(1);
    }

    return {
      monto,
      categoria,
      categoriaSugerida,
      confianzaCategoria,
      fecha: fecha.toISOString(),
      nota: conceptoLimpio + (metodoPago ? ` (${metodoPago})` : ""),
      metodoPago,
      hashtags
    };
  }

  // ════════════════════════════════════════════════════════════════════════
  // ⚡ SOPORTE MULTI-GASTO EN UNA SOLA LÍNEA ("Café 6k + Pan 4k por Nequi")
  // ════════════════════════════════════════════════════════════════════════
  function parsearMultiplesTextos(textoRaw) {
    if (!textoRaw || typeof textoRaw !== "string") return [];
    // Proteger expresiones numéricas "y medio / y media / treinta y cinco" antes de dividir por "+" o ";" o " y "
    const protegido = textoRaw
      .replace(/\by\s+(medio|media|cinco|uno|una|dos|tres|cuatro|seis|siete|ocho|nueve)\b/gi, "__Y_$1__");

    const segmentos = protegido
      .split(/\s*(?:\+|;|(?:\s+y\s+(?=[a-zA-ZáéíóúñÑ$0-9]+\s*\$?[0-9])))\s*/i)
      .map(s => s.replace(/__Y_([a-zA-Z]+)__/g, "y $1").trim())
      .filter(Boolean);

    if (segmentos.length <= 1) {
      const uno = parsearTexto(textoRaw);
      return uno ? [uno] : [];
    }

    const resultados = segmentos.map(seg => parsearTexto(seg)).filter(Boolean);
    if (resultados.length <= 1) {
      const uno = parsearTexto(textoRaw);
      return uno ? [uno] : [];
    }

    // Si el último segmento especificó método de pago (ej. "... + Pan 4k por Nequi"), propagarlo a los anteriores sin método
    const metodoCompartido = resultados[resultados.length - 1].metodoPago;
    if (metodoCompartido) {
      resultados.forEach(r => {
        if (!r.metodoPago) {
          r.metodoPago = metodoCompartido;
          if (!r.nota.includes(`(${metodoCompartido})`)) {
            r.nota = `${r.nota} (${metodoCompartido})`;
          }
        }
      });
    }
    return resultados;
  }

  // ════════════════════════════════════════════════════════════════════════
  // ⚡ PROCESAMIENTO Y REGISTRO EN VIVO (INDIVIDUAL O LOTE MULTI-GASTO)
  // ════════════════════════════════════════════════════════════════════════
  function procesarEntradaRapida(texto) {
    const lote = parsearMultiplesTextos(texto);
    if (!lote.length) {
      if (typeof toast === "function") {
        toast("Escribe monto y concepto (ej: 'Almuerzo 25k' o 'Café 6k + Pan 4k nequi')", "warn");
      }
      return false;
    }

    if (typeof gastos === "undefined" || !Array.isArray(gastos)) gastos = [];
    let cuentasCache = null;
    let cuentasModificadas = false;
    if (typeof cargarCuentas === "function") {
      try { cuentasCache = cargarCuentas(); } catch (e) {}
    }

    let totalLote = 0;
    lote.forEach((res, idx) => {
      const montoCOP = typeof toCOP === "function" ? toCOP(res.monto) : res.monto;
      totalLote += montoCOP;
      const nuevoGasto = {
        id: Date.now() + idx + Math.random(),
        fecha: res.fecha,
        monto: montoCOP,
        categoria: res.categoria,
        nota: res.nota,
        esRecurrente: false,
        origen: "quick_input_nlp"
      };

      if (Array.isArray(cuentasCache)) {
        const met = (res.metodoPago || "Efectivo").toLowerCase();
        const cMatch = cuentasCache.find(c => {
          const nom = (c.nombre || "").toLowerCase();
          return (met.includes("nequi") && nom.includes("nequi")) ||
                 (met.includes("bancolombia") && nom.includes("bancolombia")) ||
                 (met.includes("daviplata") && nom.includes("daviplata")) ||
                 (met.includes("nu") && (nom === "nu" || nom.includes("nu ") || nom.includes("nubank"))) ||
                 (met.includes("crédito") && c.tipo === "credito") ||
                 (met.includes("efectivo") && c.tipo === "efectivo");
        }) || cuentasCache.find(c => c.id === "efectivo");

        if (cMatch) {
          nuevoGasto.cuentaId = cMatch.id;
          if (cMatch.tipo === "credito") {
            cMatch.deudaActual = (Number(cMatch.deudaActual) || 0) + Number(montoCOP || 0);
          } else {
            cMatch.saldo = Math.max(0, (Number(cMatch.saldo) || 0) - Number(montoCOP || 0));
          }
          cuentasModificadas = true;
        }
      }

      gastos.unshift(nuevoGasto);
    });

    if (cuentasModificadas && Array.isArray(cuentasCache)) {
      try {
        if (typeof guardarCuentas === "function") guardarCuentas(cuentasCache);
        if (typeof renderCuentas === "function") renderCuentas();
      } catch (e) {}
    }

    if (typeof guardarDatosPerfil === "function") guardarDatosPerfil();
    if (typeof mostrar === "function") mostrar();
    if (typeof sincronizarWidget === "function") sincronizarWidget();
    if (typeof notificarCambioYBackupDrive === "function") notificarCambioYBackupDrive();

    if (typeof ganarXP === "function") ganarXP(15 * lote.length, "Entrada rápida Ultra-NLP");
    if (typeof desbloquearMedalla === "function") {
      desbloquearMedalla("nlp_master");
      if (gastos.length >= 1) desbloquearMedalla("primer_registro");
    }

    const montoFmt = typeof fmtMoneda === "function" ? fmtMoneda(totalLote) : `$${totalLote}`;
    if (typeof toast === "function") {
      if (lote.length > 1) {
        toast(`⚡ ${lote.length} gastos registrados (${montoFmt} en total)`, "success");
      } else {
        toast(`⚡ ${montoFmt} en ${lote[0].nota} registrado`, "success");
      }
    }

    return true;
  }

  return {
    parsearTexto,
    parsearMultiplesTextos,
    procesarEntradaRapida
  };
})();

// ── Helpers Globales de UI y Preview ───────────────────────────────────────
window.ejecutarEntradaRapidaNLP = function () {
  const inp = document.getElementById("inputQuickNLP");
  if (!inp) return;
  const val = inp.value.trim();
  if (!val) {
    inp.focus();
    if (typeof toast === "function") {
      toast("⚡ Escribe o dicta un gasto (ej: '50 lucas almuerzo nequi') y pulsa Registrar", "warn");
    }
    return;
  }
  const ok = QuickInputNLP.procesarEntradaRapida(val);
  if (ok) {
    inp.value = "";
    const preview = document.getElementById("quickNlpPillPreview");
    if (preview) preview.style.display = "none";
  }
};

window.insertarHashtagQuickNLP = function (tag) {
  const inp = document.getElementById("inputQuickNLP");
  if (!inp) return;
  if (!inp.value.includes(tag)) {
    inp.value = (inp.value.trim() + " " + tag).trim();
    if (typeof actualizarPreviewNLP === "function") actualizarPreviewNLP(inp.value);
  }
  inp.focus();
};

window.actualizarPreviewNLP = function (texto) {
  const preview = document.getElementById("quickNlpPillPreview");
  if (!preview) return;
  if (!texto || texto.trim().length < 2) {
    preview.style.display = "none";
    preview.innerHTML = "";
    return;
  }
  const lote = typeof QuickInputNLP.parsearMultiplesTextos === "function"
    ? QuickInputNLP.parsearMultiplesTextos(texto)
    : [];
  if (!lote.length) {
    preview.style.display = "none";
    preview.innerHTML = "";
    return;
  }

  if (lote.length > 1) {
    const suma = lote.reduce((s, i) => s + (typeof toCOP === "function" ? toCOP(i.monto) : i.monto), 0);
    const sumaFmt = typeof fmtMoneda === "function" ? fmtMoneda(suma) : `$${suma}`;
    preview.style.display = "flex";
    preview.innerHTML = `
      <span style="background:rgba(16,185,129,0.18);color:var(--verde);padding:2px 8px;border-radius:6px;font-weight:800;">⚡ Lote: ${lote.length} gastos (${sumaFmt})</span>
      ${lote.map(it => `<span style="background:rgba(255,255,255,0.06);color:var(--text);padding:2px 8px;border-radius:6px;font-size:10.5px;">${it.categoria}: ${it.nota}</span>`).join(" ")}
    `;
    return;
  }

  const parsed = lote[0];

  const montoFmt = typeof fmtMoneda === "function" ? fmtMoneda(parsed.monto) : `$${parsed.monto}`;
  const dFmt = new Date(parsed.fecha).toLocaleDateString(typeof T === "function" ? T("locale") : "es-CO", { day: "2-digit", month: "short" });
  const tagsEncontrados = (parsed.nota.match(/#[A-Za-z0-9_áéíóúÁÉÍÓÚñÑ]+/g) || []);

  let badgeSugerencia = "";
  if (parsed.categoria === "Otros" && parsed.categoriaSugerida) {
    badgeSugerencia = `<span style="background:rgba(234,179,8,0.15);color:#facc15;padding:2px 8px;border-radius:6px;font-size:10px;cursor:pointer;" title="Sugerencia de IA (baja confianza)">💡 ¿Es ${parsed.categoriaSugerida}?</span>`;
  }

  preview.style.display = "flex";
  preview.innerHTML = `
    <span style="background:rgba(34,197,94,0.15);color:var(--verde);padding:2px 8px;border-radius:6px;font-weight:700;">💰 ${montoFmt}</span>
    <span style="background:rgba(255,255,255,0.06);color:var(--text);padding:2px 8px;border-radius:6px;font-weight:600;">🏷️ ${parsed.categoria}</span>
    ${badgeSugerencia}
    ${tagsEncontrados.length > 0 ? tagsEncontrados.map(t => `<span style="background:rgba(168,85,247,0.2);color:#c084fc;padding:2px 8px;border-radius:6px;font-weight:700;">${t}</span>`).join(" ") : ''}
    <span style="background:rgba(255,255,255,0.04);color:var(--muted);padding:2px 8px;border-radius:6px;">📝 ${parsed.nota}</span>
    <span style="background:rgba(255,255,255,0.04);color:var(--muted);padding:2px 8px;border-radius:6px;">📅 ${dFmt}</span>
  `;
};
