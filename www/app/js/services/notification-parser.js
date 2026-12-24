// ══════════════════════════════════════════════════════════════════════════
// NOVYRA BANK NOTIFICATION, SMS & B2B REVERSAL PARSER V6.0 (ENTERPRISE FINTECH)
// Soporte Completo: 25+ Bancos + B2B Datáfonos (Bold, Wompi, Treinta, Redeban, SumUp)
// Detección Criptográfica de Reversos, Declinadas, Transfiya SMS 12h y Handshake
// ══════════════════════════════════════════════════════════════════════════

const BANCOS_SUPPORTED = {
  nequi: { nombre: "Nequi", icono: "📱", color: "#ec4899", pkg: "com.nequi.MobileApp" },
  bancolombia: { nombre: "Bancolombia", icono: "🏦", color: "#facc15", pkg: "com.bancolombia.personas" },
  daviplata: { nombre: "DaviPlata", icono: "📲", color: "#ef4444", pkg: "com.davivienda.daviplataapp" },
  davivienda: { nombre: "Davivienda", icono: "🔴", color: "#dc2626", pkg: "com.davivienda.daviviendamovil" },
  nu: { nombre: "Nu Bank", icono: "💜", color: "#a855f7", pkg: "nu.production" },
  bbva: { nombre: "BBVA", icono: "🟦", color: "#2563eb", pkg: "com.bbva.movil" },
  mercadopago: { nombre: "Mercado Pago", icono: "🩵", color: "#06b6d4", pkg: "com.mercadopago.wallet" },
  lulo: { nombre: "Lulo Bank", icono: "🟢", color: "#22c55e", pkg: "com.lulobank.mobile" },
  rappipay: { nombre: "RappiPay", icono: "🧡", color: "#f97316", pkg: "com.rappipay.app" },
  falabella: { nombre: "Banco Falabella", icono: "💚", color: "#16a34a", pkg: "cl.falabella.bancofalabella" },
  bogota: { nombre: "Banco de Bogotá", icono: "🔵", color: "#0284c7", pkg: "com.bancodebogota.bancamovil" },
  scotiabank: { nombre: "Scotiabank Colpatria", icono: "🔴", color: "#b91c1c", pkg: "com.scotiabank.colpatria" },
  popular: { nombre: "Banco Popular", icono: "🟢", color: "#15803d", pkg: "com.bancopopular.bancamovil" },
  avvillas: { nombre: "Banco AV Villas", icono: "🔴", color: "#dc2626", pkg: "com.avvillas.bancamovil" },
  occidente: { nombre: "Banco de Occidente", icono: "🔵", color: "#1d4ed8", pkg: "com.bancodeoccidente.bancamovil" },
  cajasocial: { nombre: "Banco Caja Social", icono: "🟦", color: "#0369a1", pkg: "com.bancocajasocial.bancamovil" },
  dale: { nombre: "dale!", icono: "❤️", color: "#e11d48", pkg: "co.com.dale" },
  movii: { nombre: "MOVii", icono: "🩷", color: "#db2777", pkg: "com.movii.app" },
  uala: { nombre: "Ualá", icono: "🔵", color: "#3b82f6", pkg: "ar.com.uala" },
  pibank: { nombre: "Pibank", icono: "🩵", color: "#0891b2", pkg: "co.pibank.app" },
  littio: { nombre: "Littio", icono: "🟣", color: "#7c3aed", pkg: "com.littio" },
  global66: { nombre: "Global66", icono: "🟢", color: "#10b981", pkg: "com.global66" },
  dolarapp: { nombre: "DolarApp", icono: "💵", color: "#22c55e", pkg: "com.dolarapp" },
  breb: { nombre: "Bre-B", icono: "⚡", color: "#06b6d4", pkg: "bre-b" },
  gwallet: { nombre: "Google Wallet", icono: "💳", color: "#38bdf8", pkg: "com.google.android.apps.walletnfcrel" },
  santander: { nombre: "Santander", icono: "🔴", color: "#e11d48", pkg: "com.santander.app" },
  banorte: { nombre: "Banorte", icono: "🔴", color: "#eb0029", pkg: "com.banorte.movil" },
  banamex: { nombre: "Citibanamex", icono: "🔵", color: "#002d72", pkg: "com.banamex.movil" },
  chase: { nombre: "Chase Bank", icono: "🔷", color: "#117aca", pkg: "com.chase.sig.android" },
  wellsfargo: { nombre: "Wells Fargo", icono: "🔴", color: "#d71e28", pkg: "com.wf.wellsfargomobile" },
  revolut: { nombre: "Revolut", icono: "🖤", color: "#0f172a", pkg: "com.revolut.revolut" },
  n26: { nombre: "N26", icono: "🟢", color: "#36a18b", pkg: "de.number26.android" },
  wise: { nombre: "Wise", icono: "🚀", color: "#2570eb", pkg: "com.transferwise.android" },
  itau: { nombre: "Itaú", icono: "🟧", color: "#ec7000", pkg: "com.itau.mobile" },
  bcp: { nombre: "BCP Perú", icono: "🔵", color: "#002a61", pkg: "com.bcp.bank.bcp" },
  bold: { nombre: "Bold Datáfono", icono: "💳", color: "#e11d48", pkg: "co.bold.app" },
  wompi: { nombre: "Wompi / Link", icono: "🟣", color: "#6366f1", pkg: "co.wompi" },
  treinta: { nombre: "Treinta Negocios", icono: "🛍️", color: "#10b981", pkg: "com.treinta.app" },
  sumup: { nombre: "SumUp Datáfono", icono: "🟦", color: "#0284c7", pkg: "com.sumup" },
  transfiya: { nombre: "Transfiya", icono: "⚡", color: "#f59e0b", pkg: "transfiya" },
  redeban: { nombre: "Redeban RBM", icono: "🔴", color: "#dc2626", pkg: "redeban" },
  credibanco: { nombre: "Credibanco", icono: "🟢", color: "#16a34a", pkg: "credibanco" }
};

/**
 * Sanitizador Anti-XSS Estricto para Textos Externos (OWASP MASVS Nivel 2):
 * Elimina bloques <script>/<style>, cualquier etiqueta HTML (<[^>]*>), URI javascript:,
 * manejadores inline on*= y caracteres de control ASCII antes de guardar o pintar en el DOM.
 */
function sanitizarTextoExterno(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/javascript\s*:/gi, "")
    .replace(/\bon[a-z]{2,20}\s*=/gi, "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}
window.sanitizarTextoExterno = sanitizarTextoExterno;

/**
 * Escudo Anti-Smishing Bancario & Bre-B (Banco de la República / Superfinanciera):
 * Detecta mensajes falsos que intentan engañar al usuario con enlaces externos para
 * "aprobar/aceptar/liberar una transferencia Bre-B" o "evitar bloqueo de cuenta".
 */
function detectarIntentoSmishingBancario(textoCompleto, packageName = "") {
  if (!textoCompleto) return false;
  const norm = String(textoCompleto).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const tieneUrlSospechosa = /(https?:\/\/|www\.|bit\.ly|tinyurl|cutt\.ly|t\.co|rb\.gy|\.[a-z]{2,4}\/[a-z0-9])/i.test(norm);
  if (!tieneUrlSospechosa) return false;

  const patronesTrampa = [
    /transferencia\s+pendiente\s+por\s+(?:recibir|aprobar|aceptar|liberar)/i,
    /(?:aprobar|aceptar|liberar|reclamar)\s+(?:el\s+)?(?:dinero|pago|transferencia|giro|abono)/i,
    /bre-?b.*(?:enlace|link|aprobar|aceptar|24\s*horas)/i,
    /(?:cuenta|tarjeta|clave|nequi|bancolombia|daviplata)\s+(?:sera\s+|fue\s+|ha\s+sido\s+)?(?:bloqueada|suspendida|restringida)/i,
    /evite\s+(?:el\s+)?bloqueo.*(?:ingrese|link|enlace)/i
  ];
  return patronesTrampa.some(rx => rx.test(norm));
}
window.detectarIntentoSmishingBancario = detectarIntentoSmishingBancario;

// Cache en memoria para deduplicación instantánea
const _cacheNotificacionesProcesadas = new Map();

// ── Deduplicación Temporal de 15 Minutos (900.000 ms) y Fusión Cruzada 90 Segundos ──
const _txRecientes15Min = []; // { monto: number, cus: string, timestamp: number, comercio: string }

/**
 * Determina si el nombre de un comercio capturado es genérico (ej: "PSE", "Pago", "Compra Nequi")
 * y por tanto puede ser enriquecido por un correo de confirmación que llega segundos después.
 */
function esComercioGenericoBancario(comercio) {
  if (!comercio) return true;
  const c = String(comercio).trim().toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  if (c.length <= 3 && c !== "d1" && c !== "ara" && c !== "kfc" && c !== "wom" && c !== "epm" && c !== "etb") {
    return true;
  }
  const genericos = [
    "pse", "pago", "pago pse", "pago exitoso", "pago por pse", "compra",
    "compra nequi", "compra bancolombia", "compra daviplata", "compra davivienda",
    "compra nu bank", "compra nu", "compra bbva", "compra banco",
    "compra google wallet", "google wallet", "billetera de google", "google pay",
    "compra dale!", "compra movii", "compra uala", "compra lulo bank", "compra rappipay",
    "transferencia", "transferencia enviada", "transferencia bre-b", "bre-b", "envio nequi",
    "transaccion", "transaccion aprobada", "comercio", "pago aprobado"
  ];
  return genericos.includes(c) || /^compra\s+(?:en\s+)?(?:nequi|bancolombia|daviplata|davivienda|nu|bbva|banco|lulo|dale|movii|uala|google)/i.test(c);
}
window.esComercioGenericoBancario = esComercioGenericoBancario;

/**
 * Reglas personalizadas de comercio definidas por el usuario (estilo Cashew / Wallet by BudgetBakers).
 * Permite mapear cualquier cadena de datáfono a un nombre limpio y categoría.
 */
function obtenerReglasComercioPersonalizadas() {
  try {
    return JSON.parse(localStorage.getItem("novyra_custom_merchant_rules") || "[]");
  } catch (e) {
    return [];
  }
}
window.obtenerReglasComercioPersonalizadas = obtenerReglasComercioPersonalizadas;

function guardarReglaComercioPersonalizada(patron, comercioLimpio, categoria) {
  if (!patron || !comercioLimpio) return false;
  try {
    const reglas = obtenerReglasComercioPersonalizadas();
    const patNorm = String(patron).trim().toUpperCase();
    const idx = reglas.findIndex(r => r.patron === patNorm);
    const nueva = { patron: patNorm, comercio: String(comercioLimpio).trim(), categoria: categoria || "Otros" };
    if (idx >= 0) reglas[idx] = nueva;
    else reglas.unshift(nueva);
    localStorage.setItem("novyra_custom_merchant_rules", JSON.stringify(reglas.slice(0, 100)));
    return true;
  } catch (e) {
    return false;
  }
}
window.guardarReglaComercioPersonalizada = guardarReglaComercioPersonalizada;

/**
 * Normalizador de Comercios Bancarios (`normalizarComercioBancario`):
 * Limpia códigos basura de datáfonos (ej. "COMPRA EN *DLOCAL*SPOTIFY BOGOTA CO" -> "Spotify",
 * "KOBA COLOMBIA S A S" -> "Tiendas D1", "JERONIMO MARTINS" -> "Tiendas Ara",
 * "UBER *TRIP HELP.UBER" -> "Uber", "DL *RAPPI" -> "Rappi",
 * "COMCEL / CLARO" -> "Claro", "COLOMBIA TELECOM / MOVISTAR" -> "Movistar")
 * y asigna automáticamente la categoría correcta (Suscripciones, Mercado, Transporte, Comida, Servicios).
 */
function normalizarComercioBancario(comercioRaw, textoCompleto = "", infoBancoNombre = "") {
  let raw = String(comercioRaw || "").trim();
  const combinado = `${raw} ${textoCompleto || ""}`.toUpperCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  // 1. Limpiar prefijos y sufijos basura de datáfonos / pasarelas POS
  let limpio = raw
    .replace(/^(?:COMPRA\s+EN|PAGO\s+EN|PAGASTE\s+EN|COMPRASTE\s+EN|CARGO\s+EN)\s+/i, "")
    .replace(/\*?DLOCAL\*?/gi, " ")
    .replace(/\bDL\s*\*\s*/gi, " ")
    .replace(/\b(?:PAYU|WOMPI|BOLD|REDEBAN|CREDIBANCO|MERCADOPAGO|MP|STRIPE|EBANX|PPRO)\s*\*\s*/gi, " ")
    .replace(/\b(?:BOGOTA|MEDELLIN|CALI|BARRANQUILLA|CARTAGENA|BUCARAMANGA|PEREIRA|MANIZALES|SANTA\s+MARTA|IBAGUE|CUCUTA|VILLAVICENCIO|PASTO|MONTERIA|ARMENIA|NEIVA|POPAYAN|SINCELEJO|VALLEDUPAR|TUNJA|RIOHACHA)(?:\s+D\.?C\.?)?(?:\s+CO(?:L)?)?\s*$/gi, "")
    .replace(/\b(?:S\s*A\s*S|S\.A\.S\.?|S\.A\.?|LTDA\.?|BIC)\b/gi, "")
    .replace(/\bCO\s*$/i, "")
    .replace(/[\*\_\#]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  // 0. Evaluar primero reglas personalizadas del usuario
  const reglasUsuario = obtenerReglasComercioPersonalizadas();
  for (const rU of reglasUsuario) {
    if (rU && rU.patron && combinado.includes(rU.patron.toUpperCase())) {
      return {
        comercio: rU.comercio,
        categoria: rU.categoria || null,
        toString() { return this.comercio; }
      };
    }
  }

  // 2. Diccionario de Reglas de Normalización de Marcas y Categorías (90+ comercios POS Colombia & LatAm)
  const REGLAS_NORMALIZACION = [
    // Suscripciones
    { regex: /SPOTIFY/, comercio: "Spotify", categoria: "Suscripciones" },
    { regex: /NETFLIX/, comercio: "Netflix", categoria: "Suscripciones" },
    { regex: /YOUTUBE|GOOGLE\s*\*?\s*YOUTUBE/, comercio: "YouTube Premium", categoria: "Suscripciones" },
    { regex: /GOOGLE\s*\*?\s*ONE|GOOGLE\s*STORAGE/, comercio: "Google One", categoria: "Suscripciones" },
    { regex: /OPENAI|CHATGPT/, comercio: "ChatGPT", categoria: "Suscripciones" },
    { regex: /ANTHROPIC|CLAUDE\.AI/, comercio: "Claude AI", categoria: "Suscripciones" },
    { regex: /DISNEY\s*PLUS|DISNEY\+|\bDISNEY\b/, comercio: "Disney+", categoria: "Suscripciones" },
    { regex: /HBO\s*MAX|\bHBO\b|\bMAX\.COM\b|\bWBD\b/, comercio: "Max (HBO)", categoria: "Suscripciones" },
    { regex: /AMAZON\s*PRIME|PRIME\s*VIDEO/, comercio: "Amazon Prime", categoria: "Suscripciones" },
    { regex: /APPLE\.COM\/BILL|ICLOUD|APPLE\s*SERVICES/, comercio: "Apple / iCloud", categoria: "Suscripciones" },
    { regex: /CANVA/, comercio: "Canva", categoria: "Suscripciones" },
    { regex: /CRUNCHYROLL/, comercio: "Crunchyroll", categoria: "Suscripciones" },
    { regex: /PARAMOUNT/, comercio: "Paramount+", categoria: "Suscripciones" },
    { regex: /MICROSOFT\s*\*?\s*365|XBOX\s*GAME\s*PASS|MSFT/, comercio: "Microsoft / Xbox", categoria: "Suscripciones" },
    { regex: /PLAYSTATION\s*NETWORK|SONY\s*PLAYSTATION|\bPSN\b/, comercio: "PlayStation", categoria: "Suscripciones" },
    { regex: /STEAMPOWERED|STEAM\s*GAMES/, comercio: "Steam", categoria: "Suscripciones" },

    // Mercado y Supermercados
    { regex: /KOBA\s*COLOMBIA|TIENDAS\s*D1|\bKOBA\b|\bD1\b/, comercio: "Tiendas D1", categoria: "Mercado" },
    { regex: /JERONIMO\s*MARTINS|TIENDAS\s*ARA|\bARA\b/, comercio: "Tiendas Ara", categoria: "Mercado" },
    { regex: /ALMACENES\s*EXITO|GRUPO\s*EXITO|\bEXITO\b/, comercio: "Éxito", categoria: "Mercado" },
    { regex: /SUPERTIENDAS.*OLIMPICA|\bOLIMPICA\b|\bSAO\b/, comercio: "Olímpica", categoria: "Mercado" },
    { regex: /\bCARULLA\b/, comercio: "Carulla", categoria: "Mercado" },
    { regex: /CENCOSUD|\bJUMBO\b|\bMETRO\s*SUPERMERCADO/, comercio: "Jumbo", categoria: "Mercado" },
    { regex: /ALKOSTO|ALKOMPRAR|CORBETA/, comercio: "Alkosto", categoria: "Mercado" },
    { regex: /MAKRO\b/, comercio: "Makro", categoria: "Mercado" },
    { regex: /PRICESMART/, comercio: "PriceSmart", categoria: "Mercado" },
    { regex: /\bOXXO\b/, comercio: "Oxxo", categoria: "Mercado" },
    { regex: /\bISIMO\b|TIENDAS\s*ISIMO/, comercio: "Tiendas Ísimo", categoria: "Mercado" },
    { regex: /\bSURTIMAX\b|\bSURTIMAYORISTA\b/, comercio: "Surtimax", categoria: "Mercado" },
    { regex: /COLSUBSIDIO\s*SUPERMERCADO|MERCADO\s*COLSUBSIDIO/, comercio: "Colsubsidio", categoria: "Mercado" },

    // Comida / Delivery / Restaurantes
    { regex: /UBER\s*\*?\s*EATS|HELP\.UBER.*EATS/, comercio: "Uber Eats", categoria: "Comida" },
    { regex: /\bRAPPI\b|DL\s*\*?\s*RAPPI/, comercio: "Rappi", categoria: "Comida" },
    { regex: /DIDI\s*FOOD/, comercio: "DiDi Food", categoria: "Comida" },
    { regex: /CREPES\s*(?:&|Y|AND)\s*WAFFLES/, comercio: "Crepes & Waffles", categoria: "Comida" },
    { regex: /JUAN\s*VALDEZ|PROCACOL/, comercio: "Juan Valdez", categoria: "Comida" },
    { regex: /EL\s*CORRAL|\bIRCC\b/, comercio: "El Corral", categoria: "Comida" },
    { regex: /ARCOS\s*DORADOS|MCDONALD/, comercio: "McDonald's", categoria: "Comida" },
    { regex: /BURGER\s*KING/, comercio: "Burger King", categoria: "Comida" },
    { regex: /\bKFC\b|KENTUCKY\s*FRIED/, comercio: "KFC", categoria: "Comida" },
    { regex: /STARBUCKS/, comercio: "Starbucks", categoria: "Comida" },
    { regex: /FRISBY/, comercio: "Frisby", categoria: "Comida" },
    { regex: /DOMINO'?S|DOMINOS/, comercio: "Domino's Pizza", categoria: "Comida" },
    { regex: /PAPA\s*JOHN/, comercio: "Papa John's", categoria: "Comida" },
    { regex: /TOSTAO|BBI\s*COLOMBIA/, comercio: "Tostao'", categoria: "Comida" },
    { regex: /\bOMA\b\s*CAFE|RESTCAFE\s*OMA/, comercio: "Café Oma", categoria: "Comida" },
    { regex: /\bPRESTO\b|FRAYCO/, comercio: "Presto", categoria: "Comida" },
    { regex: /\bSUBWAY\b/, comercio: "Subway", categoria: "Comida" },
    { regex: /\bWOK\b/, comercio: "Wok", categoria: "Comida" },
    { regex: /ARCHIE'?S|ARCHIES/, comercio: "Archie's", categoria: "Comida" },
    { regex: /KOKORIKO/, comercio: "Kokoriko", categoria: "Comida" },
    { regex: / POPS\b|HELADOS\s*POPS| POPSY\b/, comercio: "Popsy", categoria: "Comida" },
    { regex: /DUNKIN/, comercio: "Dunkin'", categoria: "Comida" },

    // Transporte y Combustible
    { regex: /UBER\s*\*?\s*TRIP|HELP\.UBER|\bUBER\b/, comercio: "Uber", categoria: "Transporte" },
    { regex: /\bDIDI\b/, comercio: "DiDi", categoria: "Transporte" },
    { regex: /\bCABIFY\b/, comercio: "Cabify", categoria: "Transporte" },
    { regex: /\bINDRIVE\b|\bINDRIVER\b/, comercio: "inDrive", categoria: "Transporte" },
    { regex: /ORGANIZACION\s*TERPEL|\bTERPEL\b|EDS\s*TERPEL/, comercio: "Terpel", categoria: "Transporte" },
    { regex: /\bPRIMAX\b|EDS\s*PRIMAX/, comercio: "Primax", categoria: "Transporte" },
    { regex: /\bTEXACO\b|EDS\s*TEXACO/, comercio: "Texaco", categoria: "Transporte" },
    { regex: /\bBIOMAX\b|EDS\s*BIOMAX/, comercio: "Biomax", categoria: "Transporte" },
    { regex: /\bPETROMIL\b|EDS\s*PETROMIL/, comercio: "Petromil", categoria: "Transporte" },
    { regex: /FLYPASS|GOPASS|PEAJE/, comercio: "Peaje / Flypass", categoria: "Transporte" },
    { regex: /TRANSMILENIO|TULLAVE|RECAUDO\s*BOGOTA/, comercio: "TransMilenio", categoria: "Transporte" },
    { regex: /METRO\s*DE\s*MEDELLIN|CIVICA/, comercio: "Metro / Cívica", categoria: "Transporte" },

    // Salud, Droguerías y Fitness
    { regex: /CRUZ\s*VERDE/, comercio: "Cruz Verde", categoria: "Salud" },
    { regex: /FARMATODO/, comercio: "Farmatodo", categoria: "Salud" },
    { regex: /LA\s*REBAJA|COPSERVIR/, comercio: "La Rebaja", categoria: "Salud" },
    { regex: /FARMACIA\s*PASTEUR|\bPASTEUR\b/, comercio: "Farmacia Pasteur", categoria: "Salud" },
    { regex: /SMART\s*FIT|SMARTFIT/, comercio: "Smart Fit", categoria: "Salud" },
    { regex: /BODYTECH/, comercio: "Bodytech", categoria: "Salud" },

    // Compras, Hogar y Retail
    { regex: /DOLLAR\s*CITY|DOLLARCITY/, comercio: "Dollarcity", categoria: "Compras" },
    { regex: /HOMECENTER|SODIMAC/, comercio: "Homecenter", categoria: "Hogar" },
    { regex: /MERCADO\s*LIBRE|MERCADOLIBRE|MELI\b/, comercio: "Mercado Libre", categoria: "Compras" },
    { regex: /AMAZON\.COM|AMZN\s*MKTP/, comercio: "Amazon", categoria: "Compras" },
    { regex: /FALABELLA/, comercio: "Falabella", categoria: "Ropa" },
    { regex: /PANAMERICANA/, comercio: "Panamericana", categoria: "Educacion" },
    { regex: /DECATHLON/, comercio: "Decathlon", categoria: "Compras" },
    { regex: /ARTURO\s*CALLE/, comercio: "Arturo Calle", categoria: "Ropa" },
    { regex: /\bKOAJ\b|PERMODA/, comercio: "Koaj", categoria: "Ropa" },
    { regex: /MATTELSA/, comercio: "Mattelsa", categoria: "Ropa" },
    { regex: /CINE\s*COLOMBIA|CINECOLOMBIA/, comercio: "Cine Colombia", categoria: "Ocio" },
    { regex: /CINEMARK/, comercio: "Cinemark", categoria: "Ocio" },

    // Servicios Públicos y Telecomunicaciones
    { regex: /COMCEL|\bCLARO\b|MI\s*CLARO/, comercio: "Claro", categoria: "Servicios" },
    { regex: /COLOMBIA\s*TELECOM|TELEFONICA|\bMOVISTAR\b/, comercio: "Movistar", categoria: "Servicios" },
    { regex: /\bTIGO\b|UNE\s*EPM/, comercio: "Tigo", categoria: "Servicios" },
    { regex: /\bWOM\b/, comercio: "WOM", categoria: "Servicios" },
    { regex: /\bETB\b/, comercio: "ETB", categoria: "Servicios" },
    { regex: /ENEL|CODENSA/, comercio: "Enel Codensa", categoria: "Servicios" },
    { regex: /\bEPM\b|EMPRESAS\s*PUBLICAS/, comercio: "EPM", categoria: "Servicios" },
    { regex: /\bVANTI\b|GAS\s*NATURAL/, comercio: "Vanti", categoria: "Servicios" },
    { regex: /AIR-?E\b|AFINIA\b|CELSIA\b|TRIPLE\s*A\b|ACUEDUCTO|GASES\s*DE\s*OCCIDENTE|SURTIGAS/, comercio: null, categoria: "Servicios" }
  ];

  const fuenteRegla = `${limpio} ${raw}`.toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  for (const regla of REGLAS_NORMALIZACION) {
    if (regla.regex.test(fuenteRegla) || (esComercioGenericoBancario(limpio) && regla.regex.test(combinado))) {
      const esRecarga = /RECARGA/i.test(combinado) && regla.categoria === "Servicios";
      const esPagoServicio = /(?:COMPROBANTE\s+DE\s+PAGO|FACTURA|PAGASTE|LISTO\s+TU\s+PAGO)/i.test(combinado) &&
        (regla.comercio === "Movistar" || regla.comercio === "Claro" || regla.comercio === "Tigo" || regla.comercio === "WOM" || regla.comercio === "ETB");
      let nombreFinal = regla.comercio || limpio || raw;
      if (esRecarga && regla.comercio) {
        nombreFinal = `Recarga ${regla.comercio}`;
      } else if (esPagoServicio && regla.comercio && !/^Pago\s+/i.test(nombreFinal)) {
        nombreFinal = `Pago ${regla.comercio}`;
      }
      return {
        comercio: nombreFinal,
        categoria: regla.categoria,
        toString() { return this.comercio; }
      };
    }
  }

  // Formatear limpio si quedó en mayúsculas puras largas
  if (limpio && limpio.length > 3 && limpio === limpio.toUpperCase() && !/^(?:PSE|D1|KFC|WOM|EPM|ETB|BBVA)$/.test(limpio)) {
    limpio = limpio.split(/\s+/).map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ");
  }

  return {
    comercio: limpio || raw || (infoBancoNombre ? `Compra ${infoBancoNombre}` : "Compra"),
    categoria: null,
    toString() { return this.comercio; }
  };
}
window.normalizarComercioBancario = normalizarComercioBancario;

/**
 * Deduplicación Inteligente Cruzada (App Bancaria + Correo de Confirmación):
 * Ventana temporal de 90 segundos por mismo monto exacto:
 * Si la app bancaria (ej. Nequi) reporta un pago de $10.000 (con comercio genérico "PSE" o "Pago")
 * y segundos después entra el correo de Gmail ("Comprobante de Pago Movistar ... Pagaste con Nequi $10.000"),
 * en lugar de crear un segundo gasto duplicado, fusiona/actualiza la descripción del gasto recién creado
 * con el comercio más específico ("Pago Movistar") o ignora el duplicado.
 */
function fusionarOIgnorarDuplicado90Segundos(parsedItem, timestamp = Date.now()) {
  if (!parsedItem || !parsedItem.monto || parsedItem.monto <= 0) return null;
  const now = timestamp || Date.now();
  const ventana90s = 90 * 1000; // 90 segundos exactos
  const monto = Number(parsedItem.monto);
  const nuevoComercio = (parsedItem.comercio || "").trim();
  const nuevoEsEspecifico = !esComercioGenericoBancario(nuevoComercio);

  if (typeof gastos !== "undefined" && Array.isArray(gastos)) {
    for (let i = 0; i < gastos.length; i++) {
      const g = gastos[i];
      if (!g || !g.fecha) continue;
      const gTime = new Date(g.fecha).getTime();
      if (isNaN(gTime)) continue;
      const diff = Math.abs(now - gTime);
      if (diff <= ventana90s && Math.abs(Number(g.monto) - monto) < 1) {
        // Encontrado gasto con mismo monto exacto dentro de la ventana de 90 segundos
        const notaActual = String(g.nota || "").replace(/\s*\(\*\d{4}\).*$/, "").trim();
        const actualEsGenerico = esComercioGenericoBancario(notaActual);

        // Si ambos comercios son específicos pero claramente distintos (ej. Uber vs Juan Valdez), NO son duplicados
        if (!actualEsGenerico && nuevoEsEspecifico &&
            notaActual.toLowerCase() !== nuevoComercio.toLowerCase() &&
            !notaActual.toLowerCase().includes(nuevoComercio.toLowerCase()) &&
            !nuevoComercio.toLowerCase().includes(notaActual.toLowerCase())) {
          continue;
        }

        let huboEnriquecimiento = false;

        // A. Enriquecer comercio y categoría si el actual era genérico ("PSE", "Pago", "Google Wallet") y el nuevo es específico ("Pago Movistar", "Tiendas D1")
        if (actualEsGenerico && nuevoEsEspecifico) {
          g.nota = `${nuevoComercio}${parsedItem.tarjeta ? " (" + parsedItem.tarjeta + ")" : ""}${parsedItem.notaExtra ? " " + parsedItem.notaExtra : ""}`;
          if (parsedItem.categoria && parsedItem.categoria !== "Otros") {
            g.categoria = parsedItem.categoria;
          }
          huboEnriquecimiento = true;
        }

        // B. Fusión Bidireccional: Si el gasto existente se creó desde Google Wallet/Email sin cuenta bancaria asociada (!g.cuentaId)
        // y la segunda notificación trae el banco real (Nequi, Bancolombia, Nu, *1234), vincular cuenta y descontar saldo
        if (!g.cuentaId && typeof cargarCuentas === "function") {
          try {
            const cuentas = cargarCuentas();
            const rawTexto = `${parsedItem.rawText || ""} ${parsedItem.tarjeta || ""} ${parsedItem.entidad || ""}`.toLowerCase();
            let cMatch = cuentas.find(c => c.ultimos4 && String(c.ultimos4).length >= 2 && (rawTexto.includes(String(c.ultimos4)) || (parsedItem.tarjeta && parsedItem.tarjeta.includes(String(c.ultimos4)))));
            if (!cMatch && parsedItem.entidad && parsedItem.entidad !== "Google Wallet") {
              const entNorm = parsedItem.entidad.toLowerCase();
              cMatch = cuentas.find(c => c.nombre.toLowerCase().includes(entNorm) || entNorm.includes(c.nombre.toLowerCase()));
            }
            if (cMatch) {
              g.cuentaId = cMatch.id;
              const copVal = typeof toCOP === "function" ? toCOP(g.monto) : g.monto;
              if (cMatch.tipo === "credito") {
                cMatch.deudaActual = (Number(cMatch.deudaActual) || 0) + copVal;
              } else {
                cMatch.saldo = Math.max(0, (Number(cMatch.saldo) || 0) - copVal);
              }
              if (typeof guardarCuentas === "function") guardarCuentas(cuentas);
              if (typeof renderCuentas === "function") renderCuentas();
              huboEnriquecimiento = true;
            }
          } catch (eCta) {}
        }

        if (huboEnriquecimiento) {
          // Actualizar también en el historial del radar
          try {
            const keyHist = typeof claveP === "function" ? claveP("notif_historial") : "novyra_notif_historial";
            const hist = JSON.parse(localStorage.getItem(keyHist) || "[]");
            const hMatch = hist.find(h => Math.abs((Number(h.monto) || 0) - monto) < 1 && Math.abs(new Date(h.fecha || 0).getTime() - gTime) <= ventana90s);
            if (hMatch) {
              if (actualEsGenerico && nuevoEsEspecifico) {
                hMatch.comercio = nuevoComercio;
                if (parsedItem.categoria && parsedItem.categoria !== "Otros") {
                  hMatch.categoria = parsedItem.categoria;
                }
              }
              localStorage.setItem(keyHist, JSON.stringify(hist));
            }
          } catch (eH) {}

          if (typeof guardarDatosPerfil === "function") guardarDatosPerfil();
          else if (typeof guardar === "function") guardar();
          if (typeof mostrar === "function") mostrar();
          if (typeof actualizarResumen === "function") actualizarResumen();
          if (typeof renderGastos === "function") renderGastos();
          if (typeof actualizarListaModalBandeja === "function") actualizarListaModalBandeja();

          if (typeof toast === "function" && actualEsGenerico && nuevoEsEspecifico) {
            toast(`Comercio detallado actualizado: ${nuevoComercio}`, "info");
          }
          console.log(`🔄 [Deduplicación Cruzada 90s] Gasto enriquecido bidireccionalmente: "${notaActual}" -> "${g.nota}"`);
          return { accion: "fusionado", gasto: g };
        }

        console.log(`🛡️ [Deduplicación Cruzada 90s] Duplicado de mismo monto ($${monto}) en <90s ignorado.`);
        return { accion: "ignorado", gasto: g };
      }
    }
  }
  return null;
}
window.fusionarOIgnorarDuplicado90Segundos = fusionarOIgnorarDuplicado90Segundos;

function sonComerciosCompatiblesParaDedup(com1, com2) {
  if (!com1 || !com2) return true;
  if (esComercioGenericoBancario(com1) || esComercioGenericoBancario(com2)) return true;
  const a = String(com1).replace(/\s*\(\*\d{4}\).*$/, "").trim().toLowerCase();
  const b = String(com2).replace(/\s*\(\*\d{4}\).*$/, "").trim().toLowerCase();
  return a === b || a.includes(b) || b.includes(a);
}

function esDuplicadoReciente15Min(monto, cus, timestamp = Date.now(), comercio = "") {
  if (!monto && !cus) return false;
  const now = timestamp || Date.now();
  const ventana15Min = 15 * 60 * 1000; // 900.000 ms

  // Limpiar transacciones más viejas de 15 min
  for (let i = _txRecientes15Min.length - 1; i >= 0; i--) {
    if ((now - _txRecientes15Min[i].timestamp) > ventana15Min) {
      _txRecientes15Min.splice(i, 1);
    }
  }

  // 1. Verificar contra buffer en memoria (mismo CUS o mismo monto + comercio compatible)
  const dupMemoria = _txRecientes15Min.some(tx => {
    const mismoCus = cus && tx.cus && tx.cus.toLowerCase() === cus.toLowerCase();
    if (mismoCus) return true;
    const mismoMonto = monto > 0 && Math.abs(tx.monto - monto) < 1;
    return mismoMonto && sonComerciosCompatiblesParaDedup(tx.comercio, comercio);
  });
  if (dupMemoria) return true;

  // 2. Verificar contra array de gastos registrados en los últimos 15 min
  if (typeof gastos !== "undefined" && Array.isArray(gastos)) {
    const enGastos = gastos.some(g => {
      if (!g || !g.fecha) return false;
      const gTime = new Date(g.fecha).getTime();
      if (isNaN(gTime)) return false;
      const diff = Math.abs(now - gTime);
      if (diff <= ventana15Min) {
        if (monto > 0 && Math.abs(g.monto - monto) < 1 && sonComerciosCompatiblesParaDedup(g.nota, comercio)) {
          return true;
        }
      }
      return false;
    });
    if (enGastos) return true;
  }

  return false;
}

function registrarTransaccionReciente15Min(monto, cus, timestamp = Date.now(), comercio = "") {
  _txRecientes15Min.push({
    monto: Number(monto) || 0,
    cus: (cus || "").trim().toLowerCase(),
    timestamp: timestamp || Date.now(),
    comercio: comercio || ""
  });
}

// Deduplicación persistente en disco (localStorage) para evitar dobles procesamientos
function esIdNotificacionYaProcesado(id) {
  if (!id) return false;
  try {
    const raw = localStorage.getItem("novyra_js_processed_ids") || "[]";
    const ids = JSON.parse(raw);
    return ids.includes(id);
  } catch (e) {
    return false;
  }
}

function marcarIdNotificacionProcesado(id) {
  if (!id) return;
  try {
    const raw = localStorage.getItem("novyra_js_processed_ids") || "[]";
    const ids = JSON.parse(raw);
    if (!ids.includes(id)) {
      ids.push(id);
      while (ids.length > 200) ids.shift();
      localStorage.setItem("novyra_js_processed_ids", JSON.stringify(ids));
    }
  } catch (e) {}
}

// ── BLINDAJE ANTI-SPAM: PAQUETES BLOQUEADOS DE OPERADORES MÓVILES ──
const BLOCKED_PACKAGES = [
  "com.movistar.colombia",
  "co.com.movistar.mimovistar",
  "com.telefonica.movistar",
  "com.clarocolombia.miclaro",
  "com.claro.miclaro",
  "com.tigo.tigosports",
  "com.millicom.tigo",
  "com.tigo.mitigo",
  "co.wom.app",
  "com.virginmobile"
];
window.BLOCKED_PACKAGES = BLOCKED_PACKAGES;

/**
 * Valida si una notificación de correo o texto contiene una prueba irrefutable
 * de comprobante de pago transaccional ejecutado (ej: Nequi / PSE / Movistar / Claro).
 */
function esComprobantePagoEmail(fullText) {
  if (!fullText) return false;
  const norm = (fullText || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  // 1. Debe contener un monto válido ($X o COP X)
  const tieneMonto = /(?:\$|cop|usd|por|valor|de)\s*[:\$]?\s*([0-9]{1,3}(?:[.,][0-9]{3})+|[0-9]{3,})/i.test(fullText) ||
                     /\$\s*[0-9]+/i.test(fullText);
  if (!tieneMonto) return false;

  // 2. Filtro estricto anti-spam de correos publicitarios / ofertas / seguridad
  const spamCorreo = [
    "newsletter", "seguridad de google", "codigo de verificacion",
    "alerta de seguridad", "iniciar sesion", "intento de acceso",
    "pasate a", "pásate a", "cambiate a", "cámbiate a", "arma tu plan", "gigas", "plan pospago"
  ];
  if (spamCorreo.some(sc => norm.includes(sc))) {
    return false;
  }

  // 3. Frases de confirmación transaccional estricta requeridas
  const frasesConfirmacion = [
    "comprobante de pago",
    "pagaste con nequi",
    "pagaste con bancolombia",
    "pagaste con daviplata",
    "pagaste con",
    "listo tu pago en",
    "listo tu pago",
    "estado: exitoso",
    "estado exitoso",
    "pago exitoso",
    "transaccion exitosa",
    "transaccion aprobada",
    "transacción aprobada",
    "recarga exitosa",
    "pse"
  ];
  return frasesConfirmacion.some(fc => norm.includes(fc));
}
window.esComprobantePagoEmail = esComprobantePagoEmail;

/**
 * Filtro Semántico de Telefonía, Ofertas Promocionales y Paquetes de Operadores Móviles
 */
function esNotificacionSpam(fullText, packageName = "", esSimulado = false) {
  if (esSimulado) return false;
  const pkgLower = (packageName || "").toLowerCase();
  const ftLower = (fullText || "").toLowerCase();
  const norm = ftLower.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  const esComprobanteVIP = esComprobantePagoEmail(fullText);

  // 1. Bloqueo de paquetes de operadores móviles (salvo si trae comprobante de pago transaccional)
  if (BLOCKED_PACKAGES.some(bp => pkgLower.includes(bp))) {
    if (esComprobanteVIP) {
      console.log("⭐ [JS Anti-Spam] Comprobante de pago en app de operador admitido:", packageName);
    } else {
      console.log("🚫 [JS Anti-Spam] Bloqueo incondicional de app de operador móvil:", packageName);
      return true;
    }
  }

  // 2. Palabras clave de ofertas de telefonía y ventas
  const telecomPromoKeywords = [
    "pospago", "prepago", "pasate a", "cambiate a", "portabilidad",
    "gigas", "gb libres", "redes libres", "navega con", "todo incluido",
    "arma tu plan", "mejora tu plan", "plan movil", "plan hogar",
    "fibra optica", "doble de datos", "vigencia", "paquete de datos",
    "recarga desde", "contrata ya", "adquiere tu plan", "oferta exclusiva",
    "aprovecha", "descuento en tu factura", "compra tu paquete"
  ];
  if (!esComprobanteVIP && telecomPromoKeywords.some(kw => norm.includes(kw))) {
    console.log("🚫 [JS Anti-Spam] Descartada por término/oferta móvil publicitaria:", fullText);
    return true;
  }

  // 3. Marcas de telefonía combinadas con ofertas
  const telecomBrands = [
    "movistar", "mi movistar", "claro", "mi claro", "tigo", "wom", "virgin mobile", "etb", "une"
  ];
  const tieneMarca = telecomBrands.some(tb => norm.includes(tb));
  if (tieneMarca) {
    const tieneOfertaComercial = norm.includes("pasate") || norm.includes("pásate") ||
                                 norm.includes("cambiate") || norm.includes("cámbiate") ||
                                 norm.includes("gigas") || norm.includes("arma tu plan") ||
                                 norm.includes("mejora tu plan") || norm.includes("doble de datos");

    const tieneConfirmacionPagoOperador = norm.includes("comprobante de pago") ||
                                          norm.includes("pagaste con") ||
                                          norm.includes("listo tu pago") ||
                                          norm.includes("estado: exitoso") ||
                                          norm.includes("estado exitoso") ||
                                          norm.includes("recarga exitosa") ||
                                          norm.includes("pago exitoso");

    if (tieneConfirmacionPagoOperador && !tieneOfertaComercial) {
      // Pase VIP concedido para pago o recarga de operador
    } else {
      const bancos = [
        "nequi", "bancolombia", "daviplata", "davivienda", "nu", "nubank",
        "bbva", "bold", "wompi", "transfiya", "lulo", "rappipay", "scotiabank",
        "colpatria", "falabella", "banco de bogota", "bancodebogota", "itau", "santander"
      ];
      const tieneBanco = bancos.some(b => {
        if (b === "nu") return /\bnu\b/.test(norm) || norm.includes("nu bank") || norm.includes("nubank");
        return norm.includes(b);
      });

      const tieneVerboPago = norm.includes("pago exitoso") ||
                             norm.includes("compraste") ||
                             norm.includes("compra aprobada") ||
                             norm.includes("pago aprobado") ||
                             norm.includes("pago de factura") ||
                             norm.includes("factura pagada") ||
                             norm.includes("pago a ") ||
                             norm.includes("pagaste");

      const tienePromoPlan = norm.includes("plan pospago") ||
                             norm.includes("plan prepago") ||
                             norm.includes("plan movil") ||
                             norm.includes("plan hogar") ||
                             norm.includes("arma tu plan") ||
                             norm.includes("mejora tu plan") ||
                             norm.includes("oferta") ||
                             norm.includes("promo") ||
                             norm.includes("giga") ||
                             norm.includes("paquete") ||
                             norm.includes("adquiere") ||
                             norm.includes("tarifa");

      if (!tieneBanco || !tieneVerboPago || tienePromoPlan) {
        console.log("🚫 [JS Anti-Spam] Descartada por mención de operador telefónico sin pago bancario confirmado:", fullText);
        return true;
      }
    }
  }

  return false;
}
window.esNotificacionSpam = esNotificacionSpam;

function parsearNotificacionBancaria(data, esSimulado = false) {
  let title = "";
  let text = "";
  let packageName = "";
  let timestamp = Date.now();
  let explicitId = null;

  if (typeof data === "string") {
    try {
      const parsed = JSON.parse(data);
      title = parsed.title || "";
      text = parsed.text || "";
      packageName = parsed.packageName || "";
      timestamp = parsed.timestamp || Date.now();
      explicitId = parsed.id || null;
    } catch (e) {
      text = data;
    }
  } else if (typeof data === "object" && data !== null) {
    title = data.title || "";
    text = data.text || "";
    packageName = data.packageName || "";
    timestamp = data.timestamp || Date.now();
    explicitId = data.id || null;
  }

  title = sanitizarTextoExterno(title);
  text = sanitizarTextoExterno(text);
  packageName = sanitizarTextoExterno(packageName);

  const fullText = (title + " " + text).trim();
  if (!fullText) return null;

  const ftLower = fullText.toLowerCase();
  const pkgLower = packageName.toLowerCase();

  // ── ESCUDO ANTI-SMISHING / ANTI-ESTAFA BRE-B, PSE Y BANCOS (LINEAMIENTOS BANREP) ──
  if (detectarIntentoSmishingBancario(fullText, packageName)) {
    console.warn("🛡️ [Escudo Anti-Smishing NOVYRA] Mensaje fraudulento bloqueado:", fullText);
    if (typeof toast === "function") {
      toast("🛡️ Alerta Anti-Fraude: Bloqueamos un mensaje sospechoso con enlace. Bre-B y tu banco nunca piden abrir links para aprobar pagos.", "warn");
    }
    return null;
  }

  // ── FILTRO ANTI-SPAM DE OPERADORES Y TELEFONÍA MÓVIL ──
  if (esNotificacionSpam(fullText, packageName, esSimulado)) {
    return null;
  }

  // ── FILTRO ANTI-SPAM ESTRICTO (CORREO, REDES SOCIALES Y APUESTAS) ──
  // A. Bloqueo de aplicaciones de correo (con Pase VIP para comprobantes de pago transaccionales)
  const emailPackages = [
    "com.google.android.gm",
    "android.gm",
    "com.microsoft.office.outlook",
    "outlook",
    "com.yahoo.mobile.client.android.mail",
    "com.samsung.android.email",
    "email.provider",
    "protonmail"
  ];
  if (emailPackages.some(ep => pkgLower.includes(ep)) && !esSimulado) {
    if (esComprobantePagoEmail(fullText)) {
      console.log("⭐ [JS Pase VIP] Correo transaccional de comprobante admitido:", packageName);
    } else {
      console.log("🚫 [JS Anti-Spam] Bloqueo de correo publicitario/no-transaccional:", packageName);
      return null;
    }
  }

  // B. Bloqueo 100% INCONDICIONAL de apps de apuestas, casinos y tiendas spam (Temu, Betplay, etc.)
  const bettingPackages = [
    "betplay",
    "wplay",
    "rushbet",
    "bplay",
    "codere",
    "casino",
    "poker",
    "slots",
    "apuesta",
    "lottery",
    "temu",
    "aliexpress"
  ];
  if (bettingPackages.some(bp => pkgLower.includes(bp)) && !esSimulado) {
    console.log("🚫 [JS Anti-Spam] Bloqueo incondicional de app de apuestas/spam:", packageName);
    return null;
  }

  // C. Redes sociales y mensajería (WhatsApp, Telegram) solo pasan si mencionan explícitamente un banco autorizado
  const redesSociales = [
    "whatsapp",
    "telegram",
    "com.facebook.katana",
    "com.facebook.orca",
    "instagram",
    "twitter",
    "tiktok"
  ];

  const bancosAutorizados = [
    "nequi",
    "bancolombia",
    "daviplata",
    "davivienda",
    "nu",
    "nubank",
    "bbva",
    "bold",
    "wompi",
    "transfiya",
    "bre-b",
    "bre b",
    "lulo",
    "rappipay",
    "banco de bogota",
    "bancodebogota",
    "banco popular",
    "av villas",
    "avvillas",
    "banco de occidente",
    "caja social",
    "dale!",
    "movii",
    "uala",
    "ualá",
    "pibank",
    "littio",
    "global66",
    "dolarapp",
    "google wallet",
    "billetera de google",
    "google pay",
    "falabella",
    "scotiabank",
    "colpatria",
    "itau",
    "santander",
    "mercadopago",
    "mercado pago",
    "ach colombia"
  ];

  const esRedSocial = redesSociales.some(rs => pkgLower.includes(rs));
  const mencionaBancoAutorizado = bancosAutorizados.some(b => {
    if (b === "nu") return /\bnu\b/.test(ftLower) || ftLower.includes("nu bank") || ftLower.includes("nubank") || ftLower.includes("nu.");
    return ftLower.includes(b);
  });

  if (esRedSocial && !mencionaBancoAutorizado && !esSimulado) {
    console.log("🚫 [JS Anti-Spam] Notificación descartada por red social sin banco autorizado:", packageName);
    return null;
  }

  // ── ESCUDO ANTI-SMISHING / ANTI-PHISHING (Bre-B / Bancos con links falsos) ──
  const normTexto = ftLower.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const tieneLinkExterno = /(?:https?:\/\/|bit\.ly\/|tinyurl\.com\/|t\.co\/|\.xyz\/|\.top\/)/i.test(normTexto);
  const tieneTrampaSmishing = /(?:aprobar el dinero|aceptar la transferencia|reclamar el dinero|ingrese al siguiente enlace|entra a este link|cancele aqui|anular la compra|evitar el cobro|bloqueo preventivo|seran devueltos)/i.test(normTexto);
  if (tieneLinkExterno && tieneTrampaSmishing && !esSimulado) {
    console.warn("🛡️ [JS Anti-Smishing] Bloqueado mensaje fraudulento con enlace externo:", fullText);
    return null;
  }

  // ── FILTRO DE PALABRAS BASURA / SPAM PUBLICITARIO (Sin falsos positivos en comercios como "Planeta" o "Plantas") ──
  const spamKeywords = [
    "premio",
    "premios",
    "predicciones",
    "sorteo",
    "sorteos",
    "impulsa tu",
    "mensaje nuevo",
    "mensajes nuevos",
    "cupon",
    "cupón",
    "oferta exclusiva",
    "ofertas",
    "promocion",
    "promoción",
    "promociones",
    "pasate a",
    "pásate a",
    "plan pospago",
    "plan prepago",
    "arma tu plan",
    "mejora tu plan",
    "deposito betplay",
    "depósito betplay",
    "publicidad",
    "jackpot",
    "casino",
    "apuesta"
  ];

  const esNequi = ftLower.includes("nequi") || pkgLower.includes("com.nequi.mobileapp");
  const esComprobanteValido = esComprobantePagoEmail(fullText);
  const tienePalabraSpam = !esComprobanteValido && (spamKeywords.some(kw => ftLower.includes(kw)) || /\b(gana|ganas|ganador|ganadores|ganaste|ganar)\b/i.test(ftLower));
  if (tienePalabraSpam && !esSimulado) {
    console.log("🚫 [JS Anti-Spam] Notificación descartada por palabra publicitaria/spam:", fullText);
    return null;
  }

  // 1. Identificar Entidad Bancaria, Billetera Digital, Bre-B o Google Wallet NFC
  const esGoogleWalletPkg = pkgLower.includes("walletnfcrel") || ftLower.includes("google wallet") || ftLower.includes("billetera de google") || ftLower.includes("google pay");
  let entidadKey = "banco";
  if (ftLower.includes("pagaste con nequi") || ftLower.includes("con nequi") || (emailPackages.some(ep => pkgLower.includes(ep)) && ftLower.includes("nequi"))) entidadKey = "nequi";
  else if (ftLower.includes("pagaste con bancolombia") || ftLower.includes("con bancolombia") || (emailPackages.some(ep => pkgLower.includes(ep)) && ftLower.includes("bancolombia"))) entidadKey = "bancolombia";
  else if (ftLower.includes("pagaste con daviplata") || (emailPackages.some(ep => pkgLower.includes(ep)) && ftLower.includes("daviplata"))) entidadKey = "daviplata";
  else if (ftLower.includes("bold") || pkgLower.includes("bold")) entidadKey = "bold";
  else if (ftLower.includes("wompi") || pkgLower.includes("wompi")) entidadKey = "wompi";
  else if (ftLower.includes("treinta") || pkgLower.includes("treinta")) entidadKey = "treinta";
  else if (ftLower.includes("sumup") || pkgLower.includes("sumup")) entidadKey = "sumup";
  else if (ftLower.includes("transfiya") || ftLower.includes("ach colombia")) entidadKey = "transfiya";
  else if (ftLower.includes("redeban") || pkgLower.includes("redeban")) entidadKey = "redeban";
  else if (ftLower.includes("credibanco") || pkgLower.includes("credibanco")) entidadKey = "credibanco";
  else if (ftLower.includes("nequi") || pkgLower.includes("nequi")) entidadKey = "nequi";
  else if (ftLower.includes("bancolombia") || pkgLower.includes("bancolombia")) entidadKey = "bancolombia";
  else if (ftLower.includes("daviplata") || pkgLower.includes("daviplata")) entidadKey = "daviplata";
  else if (ftLower.includes("nu ") || ftLower.includes("nubank") || /\bnu\b/.test(ftLower) || pkgLower.includes("nu.") || pkgLower.includes("com.nu")) entidadKey = "nu";
  else if (ftLower.includes("bbva") || pkgLower.includes("bbva")) entidadKey = "bbva";
  else if (ftLower.includes("mercadopago") || ftLower.includes("mercado pago") || pkgLower.includes("mercadopago")) entidadKey = "mercadopago";
  else if (ftLower.includes("lulo") || pkgLower.includes("lulo")) entidadKey = "lulo";
  else if (ftLower.includes("rappipay") || ftLower.includes("rappi pay") || pkgLower.includes("rappi")) entidadKey = "rappipay";
  else if (ftLower.includes("dale!") || pkgLower.includes("co.com.dale")) entidadKey = "dale";
  else if (ftLower.includes("movii") || pkgLower.includes("movii")) entidadKey = "movii";
  else if (ftLower.includes("uala") || ftLower.includes("ualá") || pkgLower.includes("uala")) entidadKey = "uala";
  else if (ftLower.includes("pibank") || pkgLower.includes("pibank")) entidadKey = "pibank";
  else if (ftLower.includes("littio") || pkgLower.includes("littio")) entidadKey = "littio";
  else if (ftLower.includes("global66") || pkgLower.includes("global66")) entidadKey = "global66";
  else if (ftLower.includes("dolarapp") || pkgLower.includes("dolarapp")) entidadKey = "dolarapp";
  else if (ftLower.includes("falabella") || pkgLower.includes("falabella")) entidadKey = "falabella";
  else if (ftLower.includes("banco de bogota") || ftLower.includes("banco de bogotá") || ftLower.includes("bancodebogota") || pkgLower.includes("bancodebogota")) entidadKey = "bogota";
  else if (ftLower.includes("banco popular") || pkgLower.includes("bancopopular")) entidadKey = "popular";
  else if (ftLower.includes("av villas") || ftLower.includes("avvillas") || pkgLower.includes("avvillas")) entidadKey = "avvillas";
  else if (ftLower.includes("banco de occidente") || pkgLower.includes("bancodeoccidente")) entidadKey = "occidente";
  else if (ftLower.includes("caja social") || pkgLower.includes("bancocajasocial")) entidadKey = "cajasocial";
  else if (ftLower.includes("scotiabank") || ftLower.includes("colpatria") || pkgLower.includes("scotiabank")) entidadKey = "scotiabank";
  else if (ftLower.includes("santander") || pkgLower.includes("santander")) entidadKey = "santander";
  else if (ftLower.includes("davivienda") || pkgLower.includes("davivienda")) entidadKey = "davivienda";
  else if (ftLower.includes("bre-b") || ftLower.includes("bre b")) entidadKey = "breb";
  else if (esGoogleWalletPkg) entidadKey = "gwallet";
  else if (ftLower.includes("banorte") || pkgLower.includes("banorte")) entidadKey = "banorte";
  else if (ftLower.includes("banamex") || ftLower.includes("citibanamex") || pkgLower.includes("banamex")) entidadKey = "banamex";
  else if (ftLower.includes("chase") || pkgLower.includes("chase")) entidadKey = "chase";
  else if (ftLower.includes("wells") || pkgLower.includes("wellsfargo")) entidadKey = "wellsfargo";
  else if (ftLower.includes("revolut") || pkgLower.includes("revolut")) entidadKey = "revolut";
  else if (ftLower.includes("n26") || pkgLower.includes("n26")) entidadKey = "n26";
  else if (ftLower.includes("wise") || pkgLower.includes("wise")) entidadKey = "wise";
  else if (ftLower.includes("itau") || ftLower.includes("itaú") || pkgLower.includes("itau")) entidadKey = "itau";
  else if (ftLower.includes("bcp") || pkgLower.includes("bcp")) entidadKey = "bcp";

  const infoBanco = BANCOS_SUPPORTED[entidadKey] || { nombre: title || "Banco", icono: "🏦", color: "#3b82f6", pkg: "" };

  // 2. Clasificación Avanzada de Tipo de Transacción (Reversos, Declinadas, Ventas B2B, Transfiya 12h)
  let tipoTransaccion = "compra";
  let mensajeEspecial = null;

  // A. TRANSACCIONES DECLINADAS / RECHAZADAS (No debitan saldo)
  const esDeclinada = ftLower.includes("declinad") || ftLower.includes("rechazad") || ftLower.includes("sin fondos") || ftLower.includes("fondos insuficientes") || ftLower.includes("no procesada") || ftLower.includes("fallida") || ftLower.includes("fallido") || ftLower.includes("cancelada por el banco");

  // B. REVERSOS / DEVOLUCIONES / REEMBOLSOS (Deben devolver dinero a la cuenta y anular el gasto)
  const esReverso = (ftLower.includes("reverso") || ftLower.includes("reversad") || ftLower.includes("devolucion") || ftLower.includes("devolución") || ftLower.includes("reembolso") || ftLower.includes("refund") || ftLower.includes("anulacion") || ftLower.includes("anulación") || ftLower.includes("ajuste a tu favor")) && !esDeclinada;

  // C. TRANSFIYA SMS (Alerta de 12 horas para aceptar transferencia)
  const esTransfiya12H = (entidadKey === "transfiya" || ftLower.includes("transfiya") || ftLower.includes("ach colombia")) && (ftLower.includes("12 horas") || ftLower.includes("pendiente") || ftLower.includes("te enviaron") || ftLower.includes("recibiste una transferencia"));

  // D. VENTAS B2B / DATÁFONOS / LINKS DE COBRO
  // Reservado ÚNICAMENTE cuando el texto provenga de un datáfono cobrando a un cliente o link de cobro vendedor
  const esGastoExplicito = ftLower.includes("hiciste un pago") ||
                           ftLower.includes("pago exitoso por pse") ||
                           ftLower.includes("pago exitoso") ||
                           ftLower.includes("pago por pse") ||
                           ftLower.includes("transaccion aprobada cus") ||
                           ftLower.includes("transacción aprobada cus") ||
                           ftLower.includes("pse -") ||
                           ftLower.includes("pse:") ||
                           /\bpse\b/.test(ftLower) ||
                           ftLower.includes("pagaste") ||
                           ftLower.includes("compra") ||
                           ftLower.includes("compraste") ||
                           ftLower.includes("enviaste");

  const esVentaB2B = !esGastoExplicito && !esReverso && !esDeclinada && (
    ftLower.includes("venta exitosa") ||
    ftLower.includes("venta aprobada") ||
    ftLower.includes("cobro exitoso") ||
    ftLower.includes("pago recibido en tu link") ||
    ftLower.includes("recibiste un pago en tu datafono") ||
    ftLower.includes("recibiste un cobro") ||
    ((entidadKey === "bold" || entidadKey === "treinta" || entidadKey === "sumup" || entidadKey === "redeban" || entidadKey === "credibanco") &&
     (ftLower.includes("venta") || ftLower.includes("cobro")) &&
     !ftLower.includes("pago") && !ftLower.includes("hiciste"))
  );

  // E. INGRESOS ESTÁNDAR (Incluye "¡Te cayó plata!" de Nequi y Cashback de Lulo Bank)
  const esIngreso = (ftLower.includes("recibiste") || ftLower.includes("te transfirieron") || ftLower.includes("te enviaron") || ftLower.includes("te cayo plata") || ftLower.includes("te cayó plata") || ftLower.includes("te caia una transferencia") || ftLower.includes("cashback") || ftLower.includes("te consignaron") || ftLower.includes("consignacion recibida") || ftLower.includes("consignación recibida") || ftLower.includes("abono a tu favor") || ftLower.includes("dinero disponible")) && !ftLower.includes("enviaste") && !ftLower.includes("pagaste") && !esGastoExplicito && !esReverso && !esDeclinada;

  // F. TRANSFERENCIAS ENVIADAS & RETIROS (Incluye "Pasaste plata" de DaviPlata, "Sacaste" de Nequi y Bre-B)
  const esTransferenciaEnviada = ftLower.includes("enviaste") || ftLower.includes("pasaste plata") || ftLower.includes("paso plata") || ftLower.includes("transferencia por") || ftLower.includes("transferencia exitosa") || ftLower.includes("transferencia bre-b") || ftLower.includes("transferiste") || ftLower.includes("enviado a") || ftLower.includes("le enviaste plata a");
  const esRetiro = ftLower.includes("retiro") || ftLower.includes("retiraste") || ftLower.includes("sacaste") || ftLower.includes("cajero") || ftLower.includes("withdrawal") || ftLower.includes("atm");

  if (esDeclinada) {
    tipoTransaccion = "declinada";
    mensajeEspecial = "⚠️ Transacción rechazada o sin fondos por el banco. No afectó tu saldo.";
  } else if (esReverso) {
    tipoTransaccion = "reverso";
    mensajeEspecial = "🔄 Reverso o devolución bancaria detectada. El saldo se restaurará a tu cuenta.";
  } else if (esTransfiya12H) {
    tipoTransaccion = "transfiya_pendiente";
    mensajeEspecial = "⚡ Transfiya pendiente: Tienes 12 horas para aceptar el dinero en tu app bancaria.";
  } else if (esVentaB2B) {
    tipoTransaccion = "venta";
    mensajeEspecial = "🏪 ¡Venta en datáfono/link aprobada! Ingreso operativo registrado.";
  } else if (esIngreso) {
    tipoTransaccion = "ingreso";
  } else if (esRetiro) {
    tipoTransaccion = "retiro";
  } else if (esTransferenciaEnviada) {
    tipoTransaccion = "transferencia";
  }

  // 3. Extraer Monto con detección y conversión de divisa extranjera (USD / EUR) a COP
  let monto = null;
  let monedaDetectada = null;
  let valExtranjero = null;
  let notaExtra = "";

  // Detección de moneda extranjera explícita (Netflix, Spotify, ChatGPT, Amazon, etc.)
  if (/(?:(?:\busd\b|\bus\$\b|\bd[oó]lares\b|\$\s*usd))/i.test(fullText)) {
    monedaDetectada = "USD";
    const patronesUSD = [
      /(?:usd|us\$|\$\s*usd)\s*[:]?\s*([0-9]{1,4}(?:[\,\.][0-9]{3})*(?:[\.\,][0-9]{1,2})?|[0-9]+(?:[\.\,][0-9]{1,2})?)/i,
      /([0-9]{1,4}(?:[\,\.][0-9]{3})*(?:[\.\,][0-9]{1,2})?|[0-9]+(?:[\.\,][0-9]{1,2})?)\s*(?:usd|us\$|\$\s*usd|d[oó]lares)/i,
      /(?:por(?:\s*valor(?:\s*de)?)?|de|valor|paid|spent|compraste|compra|pagaste|pago)\s*[:]?\s*(?:us\$|\$)?\s*([0-9]+(?:[\.\,][0-9]{1,2})?)\s*(?:usd|us\$|d[oó]lares)/i,
      /\$\s*([0-9]+(?:\.[0-9]{2}))\s*(?:usd|us\$)/i
    ];
    for (const pat of patronesUSD) {
      const match = fullText.match(pat);
      if (match && match[1]) {
        let r = match[1].trim();
        if (r.includes(",") && !r.includes(".")) r = r.replace(",", ".");
        else if (r.includes(",") && r.includes(".")) r = r.replace(/,/g, "");
        const num = parseFloat(r);
        if (!isNaN(num) && num > 0) {
          valExtranjero = num;
          break;
        }
      }
    }
  } else if (/(?:(?:\beur\b|\beuros\b|€|\$\s*eur))/i.test(fullText)) {
    monedaDetectada = "EUR";
    const patronesEUR = [
      /(?:eur|€|\$\s*eur)\s*[:]?\s*([0-9]{1,4}(?:[\,\.][0-9]{3})*(?:[\,\.][0-9]{1,2})?|[0-9]+(?:[\,\.][0-9]{1,2})?)/i,
      /([0-9]{1,4}(?:[\,\.][0-9]{3})*(?:[\,\.][0-9]{1,2})?|[0-9]+(?:[\,\.][0-9]{1,2})?)\s*(?:eur|€|euros)/i,
      /(?:por(?:\s*valor(?:\s*de)?)?|de|valor|paid|spent|compraste|compra|pagaste|pago)\s*[:]?\s*(?:€)?\s*([0-9]+(?:[\,\.][0-9]{1,2})?)\s*(?:eur|€|euros)/i
    ];
    for (const pat of patronesEUR) {
      const match = fullText.match(pat);
      if (match && match[1]) {
        let r = match[1].trim();
        if (r.includes(",") && !r.includes(".")) r = r.replace(",", ".");
        else if (r.includes(",") && r.includes(".")) r = r.replace(/,/g, "");
        const num = parseFloat(r);
        if (!isNaN(num) && num > 0) {
          valExtranjero = num;
          break;
        }
      }
    }
  }

  // Conversión automática si se detectó monto en moneda extranjera
  const monedaActiva = (typeof moneda !== "undefined" && moneda) ? moneda : (localStorage.getItem("moneda") || "COP");
  let montoOriginal = valExtranjero;
  let monedaOriginal = monedaDetectada;

  if (valExtranjero && valExtranjero > 0) {
    if (monedaActiva === "COP") {
      let tasaConv = 4200;
      if (monedaDetectada === "USD") {
        if (typeof tasas !== "undefined" && tasas && tasas.USD > 0 && (1 / tasas.USD) > 2000 && (1 / tasas.USD) < 7000) {
          tasaConv = Math.round(1 / tasas.USD);
        } else {
          tasaConv = 4200;
        }
        notaExtra = `(Orig: USD $${valExtranjero.toFixed(2)})`;
      } else if (monedaDetectada === "EUR") {
        if (typeof tasas !== "undefined" && tasas && tasas.EUR > 0 && (1 / tasas.EUR) > 2000 && (1 / tasas.EUR) < 8000) {
          tasaConv = Math.round(1 / tasas.EUR);
        } else {
          tasaConv = 4550;
        }
        notaExtra = `(Orig: EUR €${valExtranjero.toFixed(2)})`;
      }
      monto = Math.round(valExtranjero * tasaConv);
    } else if (monedaActiva === monedaDetectada) {
      monto = Math.round(valExtranjero * 100) / 100;
      notaExtra = `(${monedaDetectada} ${valExtranjero.toFixed(2)})`;
    } else {
      let copEq = valExtranjero * (monedaDetectada === "USD" ? 4200 : 4550);
      if (typeof tasas !== "undefined" && tasas && tasas[monedaActiva]) {
        monto = Math.round(copEq * tasas[monedaActiva]);
      } else {
        monto = Math.round(copEq);
      }
      notaExtra = `(Orig: ${monedaDetectada} ${valExtranjero.toFixed(2)})`;
    }
  }

  // Si no se extrajo por divisas extranjeras específicas, usar algoritmos tolerantes colombianos
  if (!monto) {
    const patronesMonto = [
      // Verbos colombianos o prefijos de moneda seguidos de monto (ej: "Compra por $20.000", "Pagaste $20.000,00", "Enviaste $20.000", "COP 20.000", "Retiro por $50.000", "Compra aprobada por $120.000")
      /(?:(?:\$|cop|usd|eur|mxn|clp|ars|pen)\s*[:]?\s*|(?:\bpor(?:\s*valor(?:\s*de)?)?\b|\bde\b|\bvalor(?:\s*de)?\b|\bpaid\b|\bspent\b|\bcompraste\b|\bcompra\b|\bpagaste\b|\bpago\b|\benviaste\b|\bretiraste\b|\bretiro\b|\brecibiste\b|\baprobada(?:\s*por)?\b|\baprobado(?:\s*por)?\b|\bexitosa(?:\s*por)?\b|\bexitoso(?:\s*por)?\b)\s*[:\$]?\s*)([0-9]{1,3}(?:[\.\,][0-9]{3})+(?:[\.\,][0-9]{2})?|[0-9]{4,})/i,
      // Sufijo de moneda (ej: "20.000 COP", "20.000,00 $")
      /([0-9]{1,3}(?:[\.\,][0-9]{3})+(?:[\.\,][0-9]{2})?)\s*(?:usd|eur|mxn|cop|clp|ars|pen|\$)/i,
      // Formato estándar con $ explícito (ej: "$ 20.000", "$20,000", "$20000")
      /\$\s*([0-9]{1,3}(?:[\.\,][0-9]{3})+(?:[\.\,][0-9]{2})?|[0-9]{4,})/i,
      // Formato con decimales cortos (ej: "$ 20.50", "$ 20,50")
      /\$\s*([0-9]+(?:[\.\,][0-9]{2})?)/
    ];

    for (let pat of patronesMonto) {
      const match = fullText.match(pat);
      if (match && match[1]) {
        let raw = match[1].trim();
        if (raw.includes(".") && raw.includes(",")) {
          const lastDot = raw.lastIndexOf(".");
          const lastComma = raw.lastIndexOf(",");
          if (lastComma > lastDot) {
            // 20.000,00 -> formato colombiano/hispano (punto miles, coma decimales)
            raw = raw.replace(/\./g, "").replace(",", ".");
          } else {
            // 20,000.00 -> formato US (coma miles, punto decimales)
            raw = raw.replace(/,/g, "");
          }
        } else if (raw.includes(".")) {
          const partes = raw.split(".");
          if (partes.length === 2 && partes[1].length === 2) {
            raw = parseFloat(raw);
          } else {
            // 20.000 o 1.500.000
            raw = raw.replace(/\./g, "");
          }
        } else if (raw.includes(",")) {
          const partes = raw.split(",");
          if (partes.length === 2 && partes[1].length === 2) {
            raw = raw.replace(",", ".");
          } else {
            // 20,000 o 1,500,000
            raw = raw.replace(/,/g, "");
          }
        }
        const parsedVal = parseFloat(raw);
        if (!isNaN(parsedVal) && parsedVal > 0) {
          monto = Math.round(parsedVal);
          break;
        }
      }
    }

    // Si monto es pequeño (< 500) y se detectó indicador de divisa extranjera, convertir a COP
    if (monto && monto > 0 && monedaDetectada && monedaActiva === "COP" && monto < 500) {
      valExtranjero = monto;
      montoOriginal = valExtranjero;
      monedaOriginal = monedaDetectada;
      const tasaConv = monedaDetectada === "USD" ? 4200 : 4550;
      notaExtra = `(Orig: ${monedaDetectada} $${valExtranjero.toFixed(2)})`;
      monto = Math.round(valExtranjero * tasaConv);
    }
  }

  const esEnvioNequiSinMonto = (data && typeof data === "object" && (data.sinMonto === true || (data.monto === 0 && (data.banco === "Nequi" || String(data.comercio).includes("Nequi"))))) ||
    (esNequi && (
      ftLower.includes("tu plata llegó con éxito") ||
      ftLower.includes("tu plata llego con exito") ||
      ftLower.includes("envio exitoso") ||
      ftLower.includes("envío exitoso") ||
      ftLower.includes("nequi destino")
    ));

  if (!monto || monto <= 0) {
    if (esEnvioNequiSinMonto) {
      monto = 0;
    } else {
      return null;
    }
  }

  // 4. Extraer Comercio, Remitente o Cliente con soporte colombiano
  let comercio = esEnvioNequiSinMonto ? "Envío Nequi" : (tipoTransaccion === "venta" ? `Venta en ${infoBanco.nombre}` : (tipoTransaccion === "transferencia" ? "Transferencia enviada" : (tipoTransaccion === "retiro" ? "Retiro en Cajero" : `Compra ${infoBanco.nombre}`)));
  if (tipoTransaccion === "reverso") comercio = `Reverso en ${infoBanco.nombre}`;

  const patronesComercio = [
    // 0. Nu Colombia / Bancolombia / Lulo cuando el comercio va ANTES de "por $monto": "Compra aprobada en MERCADOLIBRE por $129.900"
    /\b(?:compra|pago|transacci[oó]n|cargo)\s+(?:(?:aprobada|aprobado|exitosa|exitoso|procesando)\s+)?\b(?:en|a)\s+([A-Za-z0-9\s\.\&\-\*]{2,35}?)(?:\s+por\s+(?:valor\s+de\s+)?[\$cop0-9]|\s+con\s+tu|\s+con\s+tarj|\.|$)/i,
    // 1. Nequi / DaviPlata / Bre-B: "Enviaste $20.000 a Juan Perez" o "Pasaste plata por $40.000 a Carlos" o "pago exitoso por PSE a MOVISTAR"
    /\b(?:le enviaste plata a|enviaste plata a|pasaste plata(?:\s+por\s+[\$cop\s0-9\.\,]+)?\s+a|paso plata(?:\s+por\s+[\$cop\s0-9\.\,]+)?\s+a|enviaste(?:\s+[\$cop\s0-9\.\,]+)?\s+a|transferiste(?:\s+[\$cop\s0-9\.\,]+)?\s+a|te envio|te envió|recibiste de|pago exitoso(?:\s+por\s+pse)?\s+a|pago(?:\s+de\s+factura)?\s+(?:exitoso\s+)?(?:de|a))\s+([A-Za-z0-9\s\.\&\-\@]{2,32}?)(?:\s+por\s+|\s+desde|\s+con\s+|\s+el\s+\d|\.|\,|$)/i,
    // 2. Bancolombia / Davivienda / BBVA: "compra por $20.000 en D1" o "procesando compra por $78.500 con TARJ *9012 a las 13:20 en CREPES Y WAFFLES"
    /\b(?:compra|pago|transferencia|retiro|reverso|devolucion|venta|cobro)\s+(?:(?:aprobada|aprobado|exitosa|exitoso)?\s+)?(?:por\s+(?:valor\s+de\s+)?[\$cop\s0-9\.\,]+?\s+)?(?:con\s+tarj[^\s]*\s+(?:a\s+las\s+[0-9:]+\s+)?)?\b(?:en|a|at|to)\s+([A-Za-z0-9\s\.\&\-\*]{2,35}?)(?:\s+con\s+|\s+el\s+\d|\s+hora\s+|\s+a\s+las\s+|\s+tarj|\s+cta|\.|\,|$)/i,
    // 3. Nubank / Nequi / dale!: "Compraste $20.000 en OXXO" o "Pagaste $15.000 en Juan Valdez"
    /\b(?:compraste|pagaste|sacaste)\s+(?:[\$cop\s0-9\.\,]+?\s+)?\b(?:en|a)\s+([A-Za-z0-9\s\.\&\-\*]{2,35}?)(?:\s+con\s+|\s+el\s+\d|\.|\,|$)/i,
    // 4. Genéricos con límite de palabra estricto \b: "en D1 con tarjeta", "at Starbucks on"
    /\b(?:en|hacia|para|at|to|for|from)\s+([A-Za-z0-9\s\.\&\-\*]{2,35}?)(?:\s+con\b|\s+el\s+\d|\s+por\b|\s+la\b|\s+tarjeta\b|\s+cta\b|\s+cuenta\b|\s+with\b|\s+on\b|\.|\,|$)/i,
    // 5. Comercio con sufijo de estado: "EXITO aprobado", "D1 exitosa"
    /\b([A-Za-z0-9\s\.\&\-\*]{3,25})\s+(?:aprobad[ao]|approved|exitosa|reversad[ao])\b/i
  ];

  // Soporte nativo Google Wallet / Billetera de Google: cuando el título de la notificación ES el nombre del comercio (ej. Title: "Tiendas D1", Text: "$25.900 con Visa •••• 1234")
  if (esGoogleWalletPkg && title && !/google\s*(?:wallet|pay)|billetera\s*de\s*google/i.test(title.trim())) {
    const cleanTitle = title.replace(/[\$0-9\.,]+/g, "").trim();
    if (cleanTitle.length >= 2) {
      comercio = cleanTitle.toUpperCase();
    }
  }

  for (let pat of patronesComercio) {
    if (esGoogleWalletPkg && comercio && !esComercioGenericoBancario(comercio)) break;
    const match = fullText.match(pat);
    if (match && match[1]) {
      let rawC = match[1].trim();
      rawC = rawC.replace(/\b(?:tarjeta|tarj|cuenta|cta|ahorros|corriente|fecha|hora|exitosa|exitoso|aprobado|aprobada|card|account|approved|successful|debit|debito|credito|credit|transfiya|12 horas|reverso|le informa|te informa|notifica)\b/gi, "").trim();
      rawC = rawC.replace(/^[\$0-9\.\,\s]+/, "").trim();
      if (rawC.length >= 2 && !rawC.toLowerCase().startsWith("banco") && !rawC.toLowerCase().startsWith("bank")) {
        comercio = rawC.toUpperCase();
        break;
      }
    }
  }

  // Detección exacta de comercio para comprobantes de operadores móviles (Movistar, Claro, Tigo, WOM)
  const esComprobanteOperador = (ftLower.includes("movistar") || ftLower.includes("claro") || ftLower.includes("tigo") || ftLower.includes("wom") || ftLower.includes("etb")) &&
    (ftLower.includes("comprobante") || ftLower.includes("listo tu pago") || ftLower.includes("pagaste") || ftLower.includes("pago") || ftLower.includes("factura") || ftLower.includes("recarga"));
  if (esComprobanteOperador) {
    const operador = ftLower.includes("movistar") ? "Movistar" :
                     ftLower.includes("claro") ? "Claro" :
                     ftLower.includes("tigo") ? "Tigo" :
                     ftLower.includes("wom") ? "WOM" : "ETB";
    const esRecarga = ftLower.includes("recarga");
    comercio = esRecarga ? `Recarga ${operador}` : `Pago ${operador}`;
  }

  // 5. Extraer Últimos 4 Dígitos de Tarjeta / Cuenta (Soporta *1234, **1234, •••• 1234 de Google Wallet, terminada en 1234)
  let tarjetaSufijo = null;
  const matchTarjeta = fullText.match(/(?:tarjeta|tarj|cta|cuenta|card|account|visa|mastercard|amex|\*|•)\s*(?:terminada\s*en\s*|[\*•]{1,4}\s*|nro\s*)?([0-9]{4})\b/i);
  if (matchTarjeta && matchTarjeta[1] && !/^(?:2024|2025|2026|2027|2028)$/.test(matchTarjeta[1])) {
    tarjetaSufijo = `*${matchTarjeta[1]}`;
  }

  // 5b. Extraer CUS / Referencia de Pago (ej: CUS 760355313 o Ref 12345)
  let cus = "";
  const matchCus = fullText.match(/(?:cus|ref|referencia|aprobaci[oó]n)\s*[:#]?\s*([0-9a-zA-Z]{5,20})/i);
  if (matchCus && matchCus[1]) {
    cus = matchCus[1].trim().toLowerCase();
  }

  // 5c. Normalizador Inteligente de Comercios Bancarios y Datáfonos
  let categoriaNormalizada = null;
  if (!esEnvioNequiSinMonto && tipoTransaccion !== "reverso") {
    const normRes = normalizarComercioBancario(comercio, fullText, infoBanco.nombre);
    if (normRes && normRes.comercio) {
      comercio = normRes.comercio;
    }
    if (normRes && normRes.categoria) {
      categoriaNormalizada = normRes.categoria;
    }
  }

  // 6. Categoría Semántica y B2B
  let categoriaSugerida = categoriaNormalizada || ((tipoTransaccion === "venta") ? "Ventas" : "Otros");
  const textoParaCat = (comercio + " " + fullText).toLowerCase();

  const DICCIONARIO_CATEGORIAS_NOTIF = {
    Ventas: ["bold", "wompi", "datafono", "datáfono", "venta", "cliente", "factura", "point", "pos", "treinta", "sumup", "cobro"],
    Suscripciones: ["spotify", "netflix", "youtube", "chatgpt", "openai", "disney", "hbo", "max.com", "amazon prime", "prime video", "apple.com/bill", "icloud", "canva", "crunchyroll", "xbox", "playstation"],
    Mercado: ["tiendas d1", "koba", "tiendas ara", "jeronimo martins", "almacenes exito", "éxito", "exito", "olimpica", "olímpica", "carulla", "jumbo", "cencosud", "alkosto", "makro", "pricesmart", "supermercado", "mercado", "oxxo"],
    Comida: ["comida", "alimentos", "alimentacion", "restaurante", "almuerzo", "cena", "mcdonalds", "kfc", "dominos", "rappi", "ifood", "uber eats", "didi food", "starbucks", "juan valdez", "burger", "pizzeria", "crepes", "el corral", "frisby", "helado", "panaderia", "tostao"],
    Transporte: ["transporte", "gasolina", "combustible", "terpel", "primax", "texaco", "biomax", "esso", "uber", "didi", "cabify", "indrive", "taxi", "peaje", "flypass", "metro", "bus", "parqueadero", "estacionamiento", "fuel", "gas"],
    Servicios: ["servicios", "luz", "agua", "gas", "enel", "codensa", "epm", "vanti", "claro", "comcel", "tigo", "movistar", "colombia telecom", "wom", "etb", "internet", "celular", "streaming", "utilities", "bills"],
    Ocio: ["ocio", "entretenimiento", "cine", "cinecolombia", "cinemark", "procinal", "bar", "discoteca", "licores", "juegos", "steam", "viajes", "avianca", "latam", "despegar", "booking", "airbnb", "mercado libre"],
    Salud: ["salud", "farmacia", "drogueria", "cruz verde", "farmatodo", "pasteur", "medico", "droguera", "san vicente", "colsanitas", "sura", "gym", "smart fit", "bodytech", "fitness"],
    Educacion: ["educacion", "universidad", "colegio", "cursos", "platzi", "udemy", "coursera", "libros", "panamericana", "libreria"],
    Hogar: ["hogar", "homecenter", "easy", "arriendo", "alquiler", "renta", "ikea", "sodimac", "mantenimiento", "reparaciones"],
    Ropa: ["ropa", "zara", "stradivarius", "bershka", "h&m", "arturo calle", "tennis", "falabella", "mattelsa", "koaj", "calzado", "zapatos"]
  };

  if (!categoriaNormalizada) {
    for (const [catName, keywords] of Object.entries(DICCIONARIO_CATEGORIAS_NOTIF)) {
      if (keywords.some(kw => textoParaCat.includes(kw))) {
        categoriaSugerida = catName;
        break;
      }
    }
  }

  return {
    id: explicitId || ("notif_" + Date.now() + "_" + Math.floor(Math.random() * 1000)),
    monto,
    montoOriginal,
    monedaOriginal,
    notaExtra,
    cus,
    tipo: esEnvioNequiSinMonto ? "envio_nequi_sin_monto" : tipoTransaccion,
    sinMonto: esEnvioNequiSinMonto || (monto === 0),
    entidad: esEnvioNequiSinMonto ? "Nequi" : infoBanco.nombre,
    iconoBanco: esEnvioNequiSinMonto ? "📱" : infoBanco.icono,
    colorBanco: esEnvioNequiSinMonto ? "#ec4899" : infoBanco.color,
    comercio,
    tarjeta: tarjetaSufijo,
    categoria: esEnvioNequiSinMonto ? "Transferencias" : categoriaSugerida,
    fecha: new Date(timestamp).toISOString(),
    mensajeEspecial: esEnvioNequiSinMonto ? "💜 Envío Nequi detectado: Pendiente de ingresar monto" : mensajeEspecial,
    rawTitle: title,
    rawText: text
  };
}

// ── Handler Invocado desde Android Nativo en Tiempo Real ───────────────
window.recibirNotificacionBancariaNativa = function (payload, esPrueba = false) {
  try {
    const rawId = (typeof payload === "object" && payload !== null) ? payload.id : null;
    if (rawId && esIdNotificacionYaProcesado(rawId) && !esPrueba) {
      console.log("Notificación con ID ya procesado omitida:", rawId);
      confirmarHandshakeAndroid(rawId);
      return;
    }

    const parsedItem = parsearNotificacionBancaria(payload, esPrueba);
    if (!parsedItem) {
      if (rawId) confirmarHandshakeAndroid(rawId);
      return;
    }

    if (rawId) {
      parsedItem.id = rawId;
    }

    if (!esPrueba) {
      const itemTimestamp = parsedItem.fecha ? new Date(parsedItem.fecha).getTime() : Date.now();

      // 0. Deduplicación Inteligente Cruzada en ventana temporal de 90 segundos (App Bancaria + Correo de Confirmación)
      const resultadoFusion90s = fusionarOIgnorarDuplicado90Segundos(parsedItem, itemTimestamp);
      if (resultadoFusion90s) {
        if (rawId) {
          marcarIdNotificacionProcesado(rawId);
          confirmarHandshakeAndroid(rawId);
        }
        return;
      }

      // 1. Escudo de Deduplicación Temporal (15 minutos = 900.000 ms) por Monto, CUS y Comercio Compatible
      if (esDuplicadoReciente15Min(parsedItem.monto, parsedItem.cus, itemTimestamp, parsedItem.comercio)) {
        console.log("🛡️ [Deduplicación 15 Min] Notificación duplicada por monto/CUS/comercio omitida:", parsedItem.monto, parsedItem.cus, parsedItem.comercio);
        if (rawId) {
          marcarIdNotificacionProcesado(rawId);
          confirmarHandshakeAndroid(rawId);
        }
        return;
      }
      registrarTransaccionReciente15Min(parsedItem.monto, parsedItem.cus, itemTimestamp, parsedItem.comercio);

      // 2. Deduplicación en ventana de tiempo de 10 min por firma
      const fMin = Math.floor(Date.now() / (10 * 60 * 1000));
      const firma = `${parsedItem.entidad}_${parsedItem.tipo}_${parsedItem.monto}_${parsedItem.comercio.slice(0, 15)}_${fMin}`;

      if (_cacheNotificacionesProcesadas.has(firma)) {
        console.log("Notificación bancaria duplicada omitida:", firma);
        if (rawId) confirmarHandshakeAndroid(rawId);
        return;
      }
      _cacheNotificacionesProcesadas.set(firma, Date.now());
      if (rawId) marcarIdNotificacionProcesado(rawId);
    }

    // Guárdala SIEMPRE en el array persistente de Historial Capturado en localStorage
    guardarNotificacionHistorial(parsedItem);

    // 0. Manejo Especial: Notificación sin monto (ej. envíos Nequi) - SOLO en este caso alerta interactiva
    if (parsedItem.sinMonto || parsedItem.tipo === "envio_nequi_sin_monto" || parsedItem.monto <= 0) {
      parsedItem.sinMonto = true;
      parsedItem.estado = "pendiente";
      guardarNotificacionHistorial(parsedItem);
      actualizarListaModalBandeja();
      if (typeof abrirModalCompletarMontoNequi === "function") {
        abrirModalCompletarMontoNequi(parsedItem);
      }
      confirmarHandshakeAndroid(parsedItem.id || rawId);
      return;
    }

    // 1. Manejo de Transacciones Declinadas
    if (parsedItem.tipo === "declinada") {
      if (typeof toast === "function") {
        toast(`⚠️ [${parsedItem.entidad}] Transacción de ${typeof fmtMoneda === "function" ? fmtMoneda(parsedItem.monto) : '$' + parsedItem.monto} declinada/rechazada`, "warn");
      }
      actualizarListaModalBandeja();
      confirmarHandshakeAndroid(parsedItem.id || rawId);
      return;
    }

    // 2. Manejo de Transfiya Pendiente (Aviso de 12 horas sin alterar balance)
    if (parsedItem.tipo === "transfiya_pendiente") {
      if (typeof toast === "function") {
        toast(`⚡ Transfiya: Tienes 12 horas para aceptar ${typeof fmtMoneda === "function" ? fmtMoneda(parsedItem.monto) : '$' + parsedItem.monto} de ${parsedItem.comercio}`, "info");
      }
      actualizarListaModalBandeja();
      confirmarHandshakeAndroid(parsedItem.id || rawId);
      return;
    }

    // 3. Manejo de Reversos Bancarios
    if (parsedItem.tipo === "reverso") {
      ejecutarProcesamientoReverso(parsedItem);
      actualizarListaModalBandeja();
      confirmarHandshakeAndroid(parsedItem.id || rawId);
      return;
    }

    // 4. Manejo de Ventas B2B / Datáfonos
    if (parsedItem.tipo === "venta") {
      ejecutarRegistroVentaB2B(parsedItem);
      actualizarListaModalBandeja();
      confirmarHandshakeAndroid(parsedItem.id || rawId);
      return;
    }

    // 5. Flujo Diferenciado: Auto-Registro Silencioso (monto > 0 y !sinMonto)
    // PROHIBIDO abrir cualquier modal o menú de confirmación (abrirModalConfirmarNotif, abrirModalBandeja, etc.)
    if (parsedItem.monto > 0 && !parsedItem.sinMonto && parsedItem.tipo !== "ingreso") {
      ejecutarRegistroAutomatico(parsedItem, false);
      actualizarListaModalBandeja();
      confirmarHandshakeAndroid(parsedItem.id || rawId);
      return;
    }

    actualizarListaModalBandeja();
    // Two-Phase Commit: Confirmación explícita con ID a disco nativo
    confirmarHandshakeAndroid(parsedItem.id || rawId);
  } catch (err) {
    console.error("Error en recibirNotificacionBancariaNativa:", err);
  }
};

function confirmarHandshakeAndroid(ids) {
  if (!window.Android || !ids) return;
  try {
    const arr = Array.isArray(ids) ? ids : [ids];
    if (arr.length === 0) return;
    if (typeof window.Android.confirmarNotificacionesProcesadas === "function") {
      window.Android.confirmarNotificacionesProcesadas(JSON.stringify(arr));
      console.log("✅ [2PC ACK] Confirmado(s) ID(s) a disco nativo:", arr);
    }
  } catch (e) {
    console.warn("Error en confirmarHandshakeAndroid:", e);
  }
}

// ── Sincronizador Automático de Cola Persistente en Disco Nativo (Drain Queue) ──
function esNativoCapacitorRadar() {
  return !!(typeof window !== "undefined" && window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
}

window.sincronizarColaNotificacionesNativas = function () {
  try {
    if (!esNativoCapacitorRadar() || !window.Android) return;

    // 1. Verificar primero que el almacenamiento y estado de la app estén listos
    if (typeof localStorage === "undefined") {
      return;
    }

    const appLista = (typeof guardar === "function" || typeof guardarDatosPerfil === "function") &&
                     typeof gastos !== "undefined" && Array.isArray(gastos);
    if (!appLista) {
      setTimeout(() => {
        if (typeof window.sincronizarColaNotificacionesNativas === "function") {
          window.sincronizarColaNotificacionesNativas();
        }
      }, 500);
      return;
    }

    // 2. Leer cola nativa (SOLO LECTURA, nunca borra en Java)
    let pendientesRaw = null;
    if (typeof window.Android.obtenerNotificacionesPendientesNativas === "function") {
      pendientesRaw = window.Android.obtenerNotificacionesPendientesNativas();
    } else if (typeof window.Android.obtenerNotificacionesPendientes === "function") {
      pendientesRaw = window.Android.obtenerNotificacionesPendientes();
    }

    if (!pendientesRaw || pendientesRaw === "[]" || pendientesRaw === "") {
      return;
    }

    let pendientes = [];
    try {
      pendientes = JSON.parse(pendientesRaw);
    } catch (e) {
      console.warn("Error parseando pendientesRaw nativo:", e);
      return;
    }

    if (Array.isArray(pendientes) && pendientes.length > 0) {
      console.log(`📥 [2PC] Drenando ${pendientes.length} notificaciones bancarias acumuladas en disco nativo...`);
      window.recibirLoteNotificacionesBancariasNativas(pendientes);
    }
  } catch (err) {
    console.error("Error sincronizando cola de notificaciones nativas:", err);
  }
};

// ── Handler de Lote de Notificaciones Acumuladas en Segundo Plano ──────
window.recibirLoteNotificacionesBancariasNativas = function (lote) {
  try {
    if (!lote) return;
    const lista = Array.isArray(lote) ? lote : (typeof lote === "string" ? JSON.parse(lote) : [lote]);
    if (!lista || !lista.length) return;

    let procesadas = 0;
    const autoRegistrar = localStorage.getItem("autoNotifBancariasActivo") !== "false";
    let ultimoItemNoAuto = null;
    let ultimoItemSinMonto = null;
    const idsConfirmados = [];

    lista.forEach(payload => {
      const rawId = (typeof payload === "object" && payload !== null) ? payload.id : null;

      const parsedItem = parsearNotificacionBancaria(payload);
      if (!parsedItem) {
        if (rawId && !idsConfirmados.includes(rawId)) {
          idsConfirmados.push(rawId);
        }
        return;
      }

      if (rawId) {
        parsedItem.id = rawId;
      }

      const yaProcesado = rawId && esIdNotificacionYaProcesado(rawId);
      const fStr = parsedItem.fecha ? new Date(parsedItem.fecha).toDateString() : new Date().toDateString();
      const firma = `${parsedItem.entidad}_${parsedItem.tipo}_${parsedItem.monto}_${parsedItem.comercio.slice(0, 15)}_${fStr}`;
      const itemTimestamp = parsedItem.fecha ? new Date(parsedItem.fecha).getTime() : Date.now();

      // 0. Deduplicación Inteligente Cruzada en ventana temporal de 90 segundos
      const resultadoFusion90s = fusionarOIgnorarDuplicado90Segundos(parsedItem, itemTimestamp);
      if (resultadoFusion90s) {
        if (rawId) marcarIdNotificacionProcesado(rawId);
        const idFinal = parsedItem.id || rawId;
        if (idFinal && !idsConfirmados.includes(idFinal)) idsConfirmados.push(idFinal);
        return;
      }

      // Guárdala en el array persistente de Historial Capturado en localStorage
      guardarNotificacionHistorial(parsedItem);

      // Escudo de Deduplicación Temporal (15 minutos = 900.000 ms) por Monto, CUS y Comercio Compatible
      const esDuplicado15 = esDuplicadoReciente15Min(parsedItem.monto, parsedItem.cus, itemTimestamp, parsedItem.comercio);
      if (esDuplicado15) {
        console.log("🛡️ [Deduplicación 15 Min] Lote omitió transacción duplicada por monto/CUS/comercio:", parsedItem.monto, parsedItem.cus, parsedItem.comercio);
        if (rawId) marcarIdNotificacionProcesado(rawId);
        const idFinal = parsedItem.id || rawId;
        if (idFinal && !idsConfirmados.includes(idFinal)) idsConfirmados.push(idFinal);
        return;
      }
      registrarTransaccionReciente15Min(parsedItem.monto, parsedItem.cus, itemTimestamp, parsedItem.comercio);

      if (parsedItem.sinMonto || parsedItem.tipo === "envio_nequi_sin_monto" || parsedItem.monto <= 0) {
        if (!yaProcesado) {
          parsedItem.sinMonto = true;
          parsedItem.estado = "pendiente";
          ultimoItemSinMonto = parsedItem;
          if (rawId) marcarIdNotificacionProcesado(rawId);
        }
      } else if (parsedItem.tipo === "reverso") {
        if (!yaProcesado) {
          ejecutarProcesamientoReverso(parsedItem);
          procesadas++;
          if (rawId) marcarIdNotificacionProcesado(rawId);
        }
      } else if (parsedItem.tipo === "venta") {
        if (!yaProcesado) {
          ejecutarRegistroVentaB2B(parsedItem);
          procesadas++;
          if (rawId) marcarIdNotificacionProcesado(rawId);
        }
      } else if (parsedItem.tipo === "declinada" || parsedItem.tipo === "transfiya_pendiente") {
        if (rawId) marcarIdNotificacionProcesado(rawId);
      } else if (parsedItem.tipo === "compra" || parsedItem.tipo === "transferencia" || parsedItem.tipo === "retiro" || parsedItem.tipo === "gasto") {
        const yaExisteEnGastos = typeof gastos !== "undefined" && Array.isArray(gastos) && gastos.some(g => {
          const mismoMonto = Math.abs(g.monto - parsedItem.monto) < 1;
          const mismaFecha = g.fecha && new Date(g.fecha).toDateString() === fStr;
          const mismoComercio = sonComerciosCompatiblesParaDedup(g.nota, parsedItem.comercio);
          return mismoMonto && mismaFecha && mismoComercio;
        });

        if (!yaProcesado && !yaExisteEnGastos && !_cacheNotificacionesProcesadas.has(firma)) {
          _cacheNotificacionesProcesadas.set(firma, Date.now());
          if (parsedItem.monto > 0 && !parsedItem.sinMonto && parsedItem.tipo !== "ingreso") {
            ejecutarRegistroAutomatico(parsedItem, true);
            procesadas++;
          }
          if (rawId) marcarIdNotificacionProcesado(rawId);
        }
      }

      const idFinal = parsedItem.id || rawId;
      if (idFinal && !idsConfirmados.includes(idFinal)) {
        idsConfirmados.push(idFinal);
      }
    });

    // 1. Guardar estado y actualizar UI antes de confirmar a disco nativo
    if (procesadas > 0) {
      if (typeof guardarDatosPerfil === "function") guardarDatosPerfil();
      else if (typeof guardar === "function") guardar();
      if (typeof mostrar === "function") mostrar();
      if (typeof actualizarResumen === "function") actualizarResumen();
      if (typeof renderGastos === "function") renderGastos();
      if (typeof sincronizarWidget === "function") sincronizarWidget();
      if (typeof notificarCambioYBackupDrive === "function") notificarCambioYBackupDrive();
      if (typeof actualizarStatsGamificacion === "function") actualizarStatsGamificacion();

      if (typeof toast === "function") {
        toast(`⚡ Se sincronizaron automáticamente ${procesadas} gastos del radar`, "success");
      }
    }

    if (ultimoItemSinMonto && typeof abrirModalCompletarMontoNequi === "function") {
      abrirModalCompletarMontoNequi(ultimoItemSinMonto);
    }

    actualizarListaModalBandeja();
    if (typeof mostrar === "function") mostrar();

    // 2. PROTOCOLO TWO-PHASE COMMIT (ACK):
    // SOLO DESPUÉS de haber guardado en localStorage y actualizado UI, confirmamos a Java
    if (idsConfirmados.length > 0 && window.Android && typeof window.Android.confirmarNotificacionesProcesadas === "function") {
      window.Android.confirmarNotificacionesProcesadas(JSON.stringify(idsConfirmados));
      console.log(`✅ [2PC ACK Lote] Confirmados a disco nativo ${idsConfirmados.length} IDs procesados:`, idsConfirmados);
    }
  } catch (err) {
    console.error("Error en recibirLoteNotificacionesBancariasNativas:", err);
  }
};

function ejecutarRegistroAutomatico(item, silent = false) {
  const nuevoGasto = {
    id: Date.now() + Math.random(),
    fecha: item.fecha || new Date().toISOString(),
    monto: Math.abs(item.monto),
    categoria: item.categoria || "Otros",
    nota: `${item.comercio}${item.tarjeta ? ' (' + item.tarjeta + ')' : ''}${item.notaExtra ? ' ' + item.notaExtra : ''}`,
    esRecurrente: false,
    origen: "notificacion_" + item.entidad
  };

  // Vincular con cuenta bancaria o tarjeta espejo si existe
  if (typeof cargarCuentas === "function") {
    try {
      const cuentas = cargarCuentas();
      const rawTexto = ((item.texto || "") + " " + (item.rawText || "") + " " + (item.tarjeta || "") + " " + (item.comercio || "")).toLowerCase();
      
      // 1. Prioridad: Buscar coincidencia por últimos 4 dígitos
      let cMatch = cuentas.find(c => {
        if (c.ultimos4 && String(c.ultimos4).length >= 2) {
          const u4 = String(c.ultimos4).trim();
          return rawTexto.includes(u4) || (item.tarjeta && item.tarjeta.includes(u4));
        }
        return false;
      });

      // 2. Fallback: Buscar por nombre de la entidad bancaria / billetera
      if (!cMatch) {
        const entidadNorm = (item.entidad || "").toLowerCase();
        cMatch = cuentas.find(c => {
          const cNom = c.nombre.toLowerCase();
          return (entidadNorm && (cNom.includes(entidadNorm) || entidadNorm.includes(cNom))) ||
                 (cNom.includes("nequi") && rawTexto.includes("nequi")) ||
                 (cNom.includes("bancolombia") && rawTexto.includes("bancolombia")) ||
                 (cNom.includes("daviplata") && rawTexto.includes("daviplata")) ||
                 (cNom.includes("nu") && (rawTexto.includes("nu ") || rawTexto.includes("nubank"))) ||
                 (cNom.includes("bbva") && rawTexto.includes("bbva")) ||
                 (cNom.includes("davivienda") && rawTexto.includes("davivienda"));
        });
      }

      if (cMatch) {
        nuevoGasto.cuentaId = cMatch.id;
        const copVal = typeof toCOP === "function" ? toCOP(nuevoGasto.monto) : nuevoGasto.monto;
        if (cMatch.tipo === "credito") {
          cMatch.deudaActual = (cMatch.deudaActual || 0) + copVal;
        } else {
          cMatch.saldo = Math.max(0, (cMatch.saldo || 0) - copVal);
        }
        if (typeof guardarCuentas === "function") guardarCuentas(cuentas);
        if (typeof renderCuentas === "function") renderCuentas();
      }
    } catch (e) {
      console.warn("Error vinculando cuenta espejo:", e);
    }
  }

  if (typeof gastos === "undefined" || !Array.isArray(gastos)) window.gastos = [];
  gastos.unshift(nuevoGasto);

  // Marcar directamente como "estado": "registrado" en el historial del radar
  item.estado = "registrado";
  guardarNotificacionHistorial(item);

  if (typeof guardarDatosPerfil === "function") guardarDatosPerfil();
  else if (typeof guardar === "function") guardar();
  if (typeof mostrar === "function") mostrar();
  if (typeof actualizarResumen === "function") actualizarResumen();
  if (typeof renderGastos === "function") renderGastos();
  if (typeof sincronizarWidget === "function") sincronizarWidget();
  if (typeof notificarCambioYBackupDrive === "function") notificarCambioYBackupDrive();
  if (typeof actualizarStatsGamificacion === "function") actualizarStatsGamificacion();

  // Auto-Detección y Registro en el Radar de Suscripciones
  if (window.SubscriptionsRadar && typeof window.SubscriptionsRadar.detectarYRegistrarSuscripcionAutomatica === "function") {
    try {
      window.SubscriptionsRadar.detectarYRegistrarSuscripcionAutomatica(item);
    } catch (e) {}
  }

  if (!silent) {
    const montoFmt = typeof fmtMoneda === "function" ? fmtMoneda(nuevoGasto.monto) : `$${nuevoGasto.monto}`;
    if (typeof toast === "function") {
      toast(`⚡ Gasto registrado automáticamente: -${montoFmt} (${item.comercio})`, "success");
    }
  }
}

function ejecutarProcesamientoReverso(item) {
  if (!item || !item.monto) return;
  try {
    if (typeof gastos !== "undefined" && Array.isArray(gastos)) {
      const idx = gastos.findIndex(g => {
        const mismoMonto = Math.abs(g.monto - item.monto) < 1;
        const mismaEntidad = !item.entidad || (g.nota && g.nota.toLowerCase().includes(item.entidad.toLowerCase()));
        return mismoMonto && mismaEntidad;
      });

      if (idx !== -1) {
        const gastoAnulado = gastos[idx];
        if (gastoAnulado.cuentaId && typeof cargarCuentas === "function") {
          try {
            const cuentas = cargarCuentas();
            const cMatch = cuentas.find(c => c.id === gastoAnulado.cuentaId);
            if (cMatch) {
              const copVal = typeof toCOP === "function" ? toCOP(gastoAnulado.monto) : gastoAnulado.monto;
              if (cMatch.tipo === "credito") {
                cMatch.deudaActual = Math.max(0, (cMatch.deudaActual || 0) - copVal);
              } else {
                cMatch.saldo = (cMatch.saldo || 0) + copVal;
              }
              if (typeof guardarCuentas === "function") guardarCuentas(cuentas);
              if (typeof renderCuentas === "function") renderCuentas();
            }
          } catch (eCta) {
            console.warn("Error restaurando saldo en reverso:", eCta);
          }
        }
        gastos.splice(idx, 1);
        if (typeof guardarDatosPerfil === "function") guardarDatosPerfil();
        else if (typeof guardar === "function") guardar();
        if (typeof mostrar === "function") mostrar();
        if (typeof sincronizarWidget === "function") sincronizarWidget();
      }
    }

    if (typeof toast === "function") {
      const montoFmt = typeof fmtMoneda === "function" ? fmtMoneda(item.monto) : `$${item.monto}`;
      toast(`🔄 Reverso bancario: Se anuló el gasto de ${montoFmt} en ${item.entidad}`, "info");
    }
  } catch (err) {
    console.error("Error ejecutando reverso:", err);
  }
}

function ejecutarRegistroVentaB2B(item) {
  if (!item || !item.monto) return;
  try {
    if (typeof cargarCuentas === "function") {
      try {
        const cuentas = cargarCuentas();
        const rawTexto = ((item.texto || "") + " " + (item.rawText || "") + " " + (item.tarjeta || "")).toLowerCase();
        let cMatch = cuentas.find(c => c.ultimos4 && rawTexto.includes(String(c.ultimos4)));
        if (!cMatch) {
          cMatch = cuentas.find(c => c.nombre.toLowerCase().includes(item.entidad.toLowerCase()) || item.entidad.toLowerCase().includes(c.nombre.toLowerCase()));
        }
        if (cMatch) {
          const copVal = typeof toCOP === "function" ? toCOP(item.monto) : item.monto;
          cMatch.saldo = (cMatch.saldo || 0) + copVal;
          if (typeof guardarCuentas === "function") guardarCuentas(cuentas);
          if (typeof renderCuentas === "function") renderCuentas();
        }
      } catch (eCta) {
        console.warn("Error acreditando venta B2B:", eCta);
      }
    }

    if (typeof toast === "function") {
      const montoFmt = typeof fmtMoneda === "function" ? fmtMoneda(item.monto) : `$${item.monto}`;
      toast(`🏪 ¡Venta en datáfono/link aprobada! Ingreso de ${montoFmt} registrado en ${item.entidad}`, "success");
    }
  } catch (err) {
    console.error("Error registrando venta B2B:", err);
  }
}

// ── Historial y Persistencia de Notificaciones ─────────────────────────
function guardarNotificacionHistorial(item) {
  try {
    if (!item) return;
    if (item.comercio) item.comercio = sanitizarTextoExterno(item.comercio);
    if (item.entidad) item.entidad = sanitizarTextoExterno(item.entidad);
    if (item.rawTitle) item.rawTitle = sanitizarTextoExterno(item.rawTitle);
    if (item.rawText) item.rawText = sanitizarTextoExterno(item.rawText);
    if (item.texto) item.texto = sanitizarTextoExterno(item.texto);
    if (item.notaExtra) item.notaExtra = sanitizarTextoExterno(item.notaExtra);
    if (!item.estado) {
      item.estado = (item.sinMonto || item.monto <= 0) ? "pendiente" : "registrado";
    }
    const key = typeof claveP === "function" ? claveP("notif_historial") : "novyra_notif_historial";
    const raw = localStorage.getItem(key) || "[]";
    const list = JSON.parse(raw);
    const idx = list.findIndex(x => {
      if (x.id && item.id && String(x.id) === String(item.id)) return true;
      const fMismoMonto = Math.abs((x.monto || 0) - (item.monto || 0)) < 1;
      const fMismoComercio = x.comercio === item.comercio;
      const fMismaFecha = x.fecha && item.fecha && Math.abs(new Date(x.fecha).getTime() - new Date(item.fecha).getTime()) < 60000;
      return fMismoMonto && fMismoComercio && fMismaFecha;
    });
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...item };
    } else {
      list.unshift(item);
      if (list.length > 100) list.pop();
    }
    localStorage.setItem(key, JSON.stringify(list));
  } catch (e) {
    console.error("Error guardando historial notif:", e);
  }
}

function obtenerHistorialNotificaciones() {
  try {
    const key = typeof claveP === "function" ? claveP("notif_historial") : "novyra_notif_historial";
    return JSON.parse(localStorage.getItem(key) || "[]");
  } catch (e) {
    return [];
  }
}

// ── Re-renderizar lista dentro del modal si está abierto ────────────────
function actualizarListaModalBandeja() {
  const cont = document.getElementById("bandejaNotifItemsList");
  const countEl = document.getElementById("bandejaNotifContador");
  const statCountEl = document.getElementById("radarStatGastosCount");
  const statMontoEl = document.getElementById("radarStatGastosMonto");
  if (!cont) return;

  const historial = obtenerHistorialNotificaciones();
  const fmt = typeof fmtMoneda === "function" ? fmtMoneda : (v) => `$${Number(v || 0).toLocaleString()}`;
  const esEn = (typeof idioma !== "undefined" && idioma === "en");
  const iconFn = typeof window.svgIcon === "function"
    ? window.svgIcon
    : () => '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>';

  if (countEl) countEl.innerText = `(${historial.length})`;

  const totalAtrapados = historial.filter(h => (Number(h.monto) || 0) > 0 && h.tipo !== "declinada").length;
  const sumaAtrapados = historial.reduce((acc, h) => {
    if (h && h.tipo !== "declinada" && h.tipo !== "reverso" && (Number(h.monto) || 0) > 0) {
      return acc + (Number(h.monto) || 0);
    }
    return acc;
  }, 0);
  if (statCountEl) statCountEl.innerText = String(totalAtrapados);
  if (statMontoEl) statMontoEl.innerText = fmt(sumaAtrapados);

  if (!historial.length) {
    cont.innerHTML = `
      <div style="padding:24px 18px;text-align:center;color:#94a3b8;font-size:12px;background:#111722;border-radius:14px;border:1px dashed #1e293b;">
        <div style="color:#64748b;margin-bottom:8px;display:flex;justify-content:center;">${iconFn("radar", 24)}</div>
        ${esEn ? 'No bank notifications captured yet. When you make purchases, sales, or transfers, they will appear here instantly.' : 'Aún no hay notificaciones bancarias registradas. Cuando realices compras, pagos por PSE o transferencias, aparecerán aquí al instante.'}
      </div>
    `;
    return;
  }

  cont.innerHTML = historial.map((n) => {
    const fFmt = new Date(n.fecha || Date.now()).toLocaleDateString(esEn ? "en-US" : "es-CO", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
    let badgeColor = "rgba(16,185,129,0.14)";
    let badgeTxt = esEn ? "Auto-logged" : "Auto-registrado";
    let badgeTxtColor = "#10b981";
    const esSinMonto = (n.sinMonto === true || n.tipo === "envio_nequi_sin_monto" || (n.monto === 0 && (n.entidad === "Nequi" || (n.comercio && n.comercio.toLowerCase().includes("nequi")))));

    if (esSinMonto || n.estado === "pendiente") {
      badgeColor = "rgba(236,72,153,0.16)";
      badgeTxt = esEn ? "Pending amount" : "Pendiente monto";
      badgeTxtColor = "#ec4899";
    } else if (n.tipo === "declinada") {
      badgeColor = "rgba(239,68,68,0.15)";
      badgeTxt = esEn ? "Declined" : "Declinada";
      badgeTxtColor = "#ef4444";
    } else if (n.tipo === "reverso") {
      badgeColor = "rgba(56,189,248,0.15)";
      badgeTxt = esEn ? "Reversed" : "Reversado";
      badgeTxtColor = "#38bdf8";
    } else if (n.tipo === "transfiya_pendiente") {
      badgeColor = "rgba(245,158,11,0.15)";
      badgeTxt = esEn ? "Pending 12h" : "Pendiente 12h";
      badgeTxtColor = "#f59e0b";
    } else if (n.tipo === "venta") {
      badgeColor = "rgba(168,85,247,0.15)";
      badgeTxt = esEn ? "B2B Sale" : "Venta B2B";
      badgeTxtColor = "#c084fc";
    }

    const colorEntidad = n.colorBanco || "#10b981";

    return `
      <div class="radar-notif-item" style="background:#111722;border:1px solid #1e293b;border-radius:14px;padding:12px 14px;display:flex;align-items:center;justify-content:space-between;gap:10px;animation:slideUp 0.2s ease;">
        <div style="display:flex;align-items:center;gap:11px;flex:1;min-width:0;">
          <div style="width:36px;height:36px;border-radius:10px;background:#0b0f17;border:1px solid #1e293b;color:${colorEntidad};display:flex;align-items:center;justify-content:center;flex-shrink:0;">
            ${iconFn("bank", 17)}
          </div>
          <div style="min-width:0;flex:1;">
            <div style="font-size:13px;font-weight:700;color:#f8fafc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
              ${escapeHtml(n.comercio)}
            </div>
            <div style="font-size:11px;color:#94a3b8;margin-top:2px;">
              ${escapeHtml(n.entidad)} · ${fFmt} · <span style="color:#10b981;font-weight:600;">${escapeHtml(n.categoria)}</span>${n.notaExtra ? ` · <span style="color:#38bdf8;font-weight:600;">${escapeHtml(n.notaExtra)}</span>` : ""}
            </div>
            ${n.mensajeEspecial ? `<div style="font-size:10px;color:${badgeTxtColor};margin-top:3px;font-weight:600;">${escapeHtml(n.mensajeEspecial.replace(/^[^\wÁÉÍÓÚáéíóú¡¿]+/, ""))}</div>` : ""}
          </div>
        </div>

        <div style="text-align:right;flex-shrink:0;display:flex;flex-direction:column;align-items:flex-end;gap:5px;">
          ${esSinMonto ? `
            <span style="font-size:10px;padding:2px 7px;border-radius:6px;background:${badgeColor};color:${badgeTxtColor};font-weight:700;">${badgeTxt}</span>
            <button onclick="abrirModalCompletarMontoNequi('${escapeHtml(n.id)}')" style="margin:0;padding:5px 10px;font-size:11px;font-weight:700;border-radius:8px;background:rgba(236,72,153,0.16);border:1px solid rgba(236,72,153,0.4);color:#f472b6;cursor:pointer;display:inline-flex;align-items:center;gap:4px;">
              ${esEn ? "Enter amount" : "Ingresar monto"}
            </button>
          ` : `
            <div style="font-size:14px;font-weight:800;color:#f8fafc;font-variant-numeric:tabular-nums;">${fmt(n.monto)}</div>
            <span style="font-size:10px;padding:2px 7px;border-radius:6px;background:${badgeColor};color:${badgeTxtColor};font-weight:700;">${badgeTxt}</span>
          `}
        </div>
      </div>
    `;
  }).join("");
}

function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

window.ejecutarEscaneoManualNotificaciones = function () {
  try {
    if (window.Android && typeof window.Android.escanearNotificacionesActivas === "function") {
      window.Android.escanearNotificacionesActivas();
    }
    if (typeof window.sincronizarColaNotificacionesNativas === "function") {
      window.sincronizarColaNotificacionesNativas();
    }
    if (typeof toast === "function") {
      toast("Barra de estado escaneada", "info");
    }
    setTimeout(() => {
      if (typeof abrirBandejaNotificacionesBancarias === "function") {
        abrirBandejaNotificacionesBancarias();
      }
    }, 400);
  } catch (e) {
    console.warn("Error escaneando notificaciones:", e);
  }
};

window.cerrarModalNotifHistorial = function () {
  const m1 = document.getElementById("modalNotifHistorial");
  if (m1) m1.style.display = "none";
  const m2 = document.getElementById("modalBandejaNotificaciones");
  if (m2) m2.style.display = "none";
};

// ── Bandeja de Entrada & Diagnóstico de Notificaciones en Vivo (Stealth Obsidian) ─────────
function abrirBandejaNotificacionesBancarias() {
  try {
    if (typeof window.sincronizarColaNotificacionesNativas === "function") {
      window.sincronizarColaNotificacionesNativas();
    }
  } catch (e) {
    console.warn("Error sincronizando cola al abrir bandeja:", e);
  }

  let modal = document.getElementById("modalNotifHistorial") || document.getElementById("modalBandejaNotificaciones");
  if (!modal) {
    const div = document.createElement("div");
    div.id = "modalNotifHistorial";
    div.className = "modal-overlay";
    div.style.cssText = "position:fixed;inset:0;background:rgba(4,7,13,0.86);backdrop-filter:blur(12px);z-index:999999;display:none;align-items:center;justify-content:center;padding:16px;";
    document.body.appendChild(div);
    modal = div;
  }

  let diag = {
    permisoConcedido: false,
    servicioConectado: false,
    pendientesEnCola: 0,
    ultimaNotifCruda: "",
    bateriaExcluida: true
  };

  if (window.Android && typeof window.Android.obtenerEstadoDiagnosticoNotificaciones === "function") {
    try {
      const raw = window.Android.obtenerEstadoDiagnosticoNotificaciones();
      if (raw) diag = JSON.parse(raw);
    } catch (e) {
      console.warn("Error parseando diagnóstico nativo:", e);
    }
  } else if (window.Android && typeof window.Android.tienePermisoNotificaciones === "function") {
    diag.permisoConcedido = window.Android.tienePermisoNotificaciones();
  }

  if (window.Android && typeof window.Android.tieneExclusionBateriaActiva === "function") {
    try {
      diag.bateriaExcluida = window.Android.tieneExclusionBateriaActiva();
    } catch (e) {}
  }

  const autoRegistrarActivo = localStorage.getItem("autoNotifBancariasActivo") !== "false";
  const esEn = (typeof idioma !== "undefined" && idioma === "en");
  const iconFn = typeof window.svgIcon === "function"
    ? window.svgIcon
    : () => '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/></svg>';

  const historial = obtenerHistorialNotificaciones();
  const totalAtrapados = historial.filter(h => (Number(h.monto) || 0) > 0 && h.tipo !== "declinada").length;
  const fmt = typeof fmtMoneda === "function" ? fmtMoneda : (v) => `$${Number(v || 0).toLocaleString()}`;
  const sumaAtrapados = historial.reduce((acc, h) => {
    if (h && h.tipo !== "declinada" && h.tipo !== "reverso" && (Number(h.monto) || 0) > 0) {
      return acc + (Number(h.monto) || 0);
    }
    return acc;
  }, 0);

  modal.innerHTML = `
    <div class="modal-card card radar-obsidian-modal" style="max-width:480px;width:100%;background:#0b0f17;border:1px solid #1e293b;border-radius:22px;padding:20px;max-height:88vh;overflow-y:auto;box-shadow:0 24px 60px rgba(0,0,0,0.85);">
      
      <!-- CABECERA STEALTH OBSIDIAN -->
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
        <div style="display:flex;align-items:center;gap:11px;">
          <div style="width:38px;height:38px;border-radius:11px;background:#111722;border:1px solid rgba(16,185,129,0.3);color:#10b981;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
            ${iconFn("radar", 19)}
          </div>
          <div>
            <h3 style="margin:0;font-size:15.5px;font-weight:800;color:#f8fafc;letter-spacing:-0.01em;">${esEn ? "Bank Notification Catcher" : "Atrapador Bancario Automático"}</h3>
            <div style="font-size:11px;color:#94a3b8;">${esEn ? "Zero-Knowledge local capture · Banks, POS & Gmail" : "Captura local Zero-Knowledge · Bancos, PSE y Correo"}</div>
          </div>
        </div>
        <button onclick="cerrarModalNotifHistorial()" class="btn-sm btn-gris" style="margin:0;width:32px;height:32px;min-height:32px;padding:0;border-radius:50%;cursor:pointer;background:#111722;border:1px solid #1e293b;color:#94a3b8;">✕</button>
      </div>

      <!-- TARJETA PRINCIPAL DE ESTADO: RADAR ACTIVO EN 2° PLANO + CONTADOR -->
      <div style="background:#111722;border:1px solid #1e293b;border-radius:16px;padding:14px;margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <div style="display:inline-flex;align-items:center;gap:7px;padding:4px 10px;border-radius:999px;background:rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.3);color:#10b981;font-size:11px;font-weight:700;">
            <span style="width:7px;height:7px;border-radius:50%;background:#10b981;box-shadow:0 0 8px #10b981;display:inline-block;"></span>
            <span>${esEn ? "Radar Active in Background" : "Radar Activo en 2° Plano"}</span>
          </div>
          <span style="font-size:11px;color:#64748b;font-weight:700;">
            ${esEn ? "Queue:" : "En cola:"} <strong style="color:${diag.pendientesEnCola > 0 ? "#10b981" : "#94a3b8"};">${diag.pendientesEnCola}</strong>
          </span>
        </div>

        <!-- MÉTRICAS DE GASTOS ATRAPADOS AUTOMÁTICAMENTE -->
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px;">
          <div style="background:#0b0f17;border:1px solid #1e293b;border-radius:12px;padding:10px 12px;">
            <div style="font-size:10px;text-transform:uppercase;letter-spacing:0.06em;color:#64748b;font-weight:700;">${esEn ? "Auto-Caught Expenses" : "Gastos Atrapados"}</div>
            <div id="radarStatGastosCount" style="font-size:18px;font-weight:800;color:#f8fafc;margin-top:2px;font-variant-numeric:tabular-nums;">${totalAtrapados}</div>
          </div>
          <div style="background:#0b0f17;border:1px solid #1e293b;border-radius:12px;padding:10px 12px;">
            <div style="font-size:10px;text-transform:uppercase;letter-spacing:0.06em;color:#64748b;font-weight:700;">${esEn ? "Total Volume" : "Volumen Detectado"}</div>
            <div id="radarStatGastosMonto" style="font-size:16px;font-weight:800;color:#10b981;margin-top:3px;font-variant-numeric:tabular-nums;">${fmt(sumaAtrapados)}</div>
          </div>
        </div>

        <!-- BANCOS COMPATIBLES -->
        <div style="margin-bottom:12px;">
          <div style="font-size:10px;text-transform:uppercase;letter-spacing:0.06em;color:#64748b;font-weight:700;margin-bottom:6px;">${esEn ? "Compatible Banks & Wallets" : "Bancos y Comprobantes Compatibles"}</div>
          <div style="display:flex;flex-wrap:wrap;gap:5px;">
            <span style="font-size:10.5px;padding:3px 8px;border-radius:6px;background:#0b0f17;border:1px solid #1e293b;color:#cbd5e1;font-weight:600;">Nequi</span>
            <span style="font-size:10.5px;padding:3px 8px;border-radius:6px;background:#0b0f17;border:1px solid #1e293b;color:#cbd5e1;font-weight:600;">Bancolombia</span>
            <span style="font-size:10.5px;padding:3px 8px;border-radius:6px;background:#0b0f17;border:1px solid #1e293b;color:#cbd5e1;font-weight:600;">DaviPlata</span>
            <span style="font-size:10.5px;padding:3px 8px;border-radius:6px;background:#0b0f17;border:1px solid #1e293b;color:#cbd5e1;font-weight:600;">Nu Colombia</span>
            <span style="font-size:10.5px;padding:3px 8px;border-radius:6px;background:#0b0f17;border:1px solid #1e293b;color:#cbd5e1;font-weight:600;">Lulo · dale! · MOVii</span>
            <span style="font-size:10.5px;padding:3px 8px;border-radius:6px;background:#0b0f17;border:1px solid #1e293b;color:#cbd5e1;font-weight:600;">Bre-B · Google Wallet</span>
            <span style="font-size:10.5px;padding:3px 8px;border-radius:6px;background:#0b0f17;border:1px solid #1e293b;color:#cbd5e1;font-weight:600;">PSE · Gmail/Outlook</span>
            <span style="font-size:10.5px;padding:3px 8px;border-radius:6px;background:rgba(16,185,129,0.1);border:1px solid rgba(16,185,129,0.25);color:#10b981;font-weight:700;">+35</span>
          </div>
        </div>

        ${!diag.permisoConcedido && window.Android ? `
          <button onclick="if(typeof solicitarPermisoLectorNotificaciones === 'function') solicitarPermisoLectorNotificaciones(); else if(window.Android && window.Android.abrirConfiguracionPermisoNotificaciones) window.Android.abrirConfiguracionPermisoNotificaciones();"
            class="btn-primary"
            style="width:100%;background:rgba(239,68,68,0.15);border:1px solid rgba(239,68,68,0.4);color:#fca5a5;font-weight:700;padding:10px 12px;border-radius:11px;font-size:12px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;margin:0 0 10px 0;">
            ${iconFn("shield", 15)}
            <span>${esEn ? "Android Permission Needed: Tap to Enable" : "Permiso Android requerido: Toca para activar"}</span>
          </button>
        ` : (!diag.servicioConectado && window.Android ? `
          <button onclick="if(window.Android && window.Android.forzarReconexionListener){ window.Android.forzarReconexionListener(); if(typeof toast==='function') toast(esEn ? 'Reconnecting listener...' : 'Reconectando listener nativo...','info'); setTimeout(abrirBandejaNotificacionesBancarias, 600); }"
            class="btn-gris"
            style="width:100%;background:rgba(245,158,11,0.14);border:1px solid rgba(245,158,11,0.4);color:#fcd34d;font-weight:700;padding:10px 12px;border-radius:11px;font-size:12px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;margin:0 0 10px 0;">
            ${iconFn("refresh", 15)}
            <span>${esEn ? "Service Standby: Tap to Reconnect" : "Servicio en espera: Toca para Reconectar"}</span>
          </button>
        ` : "")}

        ${diag.permisoConcedido && !diag.bateriaExcluida ? `
          <button onclick="solicitarExclusionBateriaApp()"
            class="btn-primary"
            style="width:100%;background:rgba(16,185,129,0.14);border:1px solid rgba(16,185,129,0.35);color:#6ee7b7;font-weight:700;padding:10px 12px;border-radius:11px;font-size:12px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;margin:0 0 10px 0;">
            ${iconFn("zap", 15)}
            <span>${esEn ? "Optimize Background in 1 Tap" : "Optimizar 2° Plano sin restricción de batería"}</span>
          </button>
        ` : ""}

        <div style="background:#0b0f17;border:1px solid #1e293b;border-radius:10px;padding:8px 10px;margin-bottom:10px;font-size:11px;color:#94a3b8;word-break:break-word;">
          <span style="color:#64748b;font-size:10px;display:block;margin-bottom:2px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;">${esEn ? "Last signal captured:" : "Última señal procesada:"}</span>
          <span style="font-family:monospace;font-size:10.5px;color:#cbd5e1;line-height:1.4;">${escapeHtml(sanitizarTextoExterno(diag.ultimaNotifCruda) || (esEn ? "Listening in real time..." : "Escuchando notificaciones bancarias en tiempo real..."))}</span>
        </div>

        <!-- BOTÓN LIMPIO DE ESCANEO INMEDIATO CON ICONO VECTORIAL SVG -->
        <button onclick="ejecutarEscaneoManualNotificaciones()"
          class="btn-gris"
          style="width:100%;margin:0;font-size:12px;font-weight:700;padding:10px 14px;border-radius:11px;background:#0b0f17;border:1px solid #1e293b;color:#f8fafc;display:flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;">
          <span style="color:#10b981;display:inline-flex;">${iconFn("refresh", 15)}</span>
          <span>${esEn ? "Scan status bar now" : "Escanear barra de estado ahora"}</span>
        </button>

        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;padding-top:10px;border-top:1px solid #1e293b;">
          <div>
            <div style="font-size:12px;font-weight:700;color:#f8fafc;">${esEn ? "Instant Expense Auto-Logging" : "Auto-Registro Instantáneo"}</div>
            <div style="font-size:10.5px;color:#64748b;">${esEn ? "90s smart cross-deduplication active" : "Deduplicación cruzada 90s activa"}</div>
          </div>
          <button onclick="toggleAutoRegistroNotif()" class="btn-sm ${autoRegistrarActivo ? "btn-verde" : "btn-gris"}" style="margin:0;font-size:11px;padding:5px 12px;min-height:30px;cursor:pointer;">
            ${autoRegistrarActivo ? (esEn ? "Active" : "Activo") : (esEn ? "Manual" : "Manual")}
          </button>
        </div>
      </div>

      <!-- LISTA DE NOTIFICACIONES CAPTURADAS -->
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <strong style="font-size:12.5px;color:#f8fafc;text-transform:uppercase;letter-spacing:0.05em;">${esEn ? "Captured History" : "Historial Capturado"} <span id="bandejaNotifContador" style="color:#10b981;"></span></strong>
        <button onclick="limpiarHistorialNotificaciones()" class="btn-sm btn-gris" style="margin:0;font-size:10.5px;padding:4px 10px;min-height:28px;cursor:pointer;background:#111722;border:1px solid #1e293b;">${esEn ? "Clear" : "Vaciar"}</button>
      </div>

      <div id="bandejaNotifItemsList" style="display:flex;flex-direction:column;gap:8px;"></div>
      <div id="listaNotifHistorial" style="display:none;"></div>

    </div>
  `;

  modal.style.display = "flex";
  actualizarListaModalBandeja();
}

function toggleAutoRegistroNotif() {
  const actual = localStorage.getItem("autoNotifBancariasActivo") !== "false";
  localStorage.setItem("autoNotifBancariasActivo", String(!actual));
  const esEn = (typeof idioma !== "undefined" && idioma === "en");
  toast(!actual ? (esEn ? "⚡ Automatic logging enabled" : "⚡ Registro automático activado") : (esEn ? "✋ Manual mode enabled" : "✋ Modo manual activado"), "info");
  abrirBandejaNotificacionesBancarias();
}

function limpiarHistorialNotificaciones() {
  const esEn = (typeof idioma !== "undefined" && idioma === "en");
  if (!confirm(esEn ? "Clear captured bank notifications history?" : "¿Deseas vaciar el historial de notificaciones capturadas?")) return;
  const key = typeof claveP === "function" ? claveP("notif_historial") : "novyra_notif_historial";
  localStorage.setItem(key, "[]");
  actualizarListaModalBandeja();
  toast(esEn ? "History cleared" : "Historial vaciado", "info");
}

function mostrarModalConfirmacionNotif(item) {
  const modal = document.getElementById("modalConfirmarNotifGasto") || crearModalConfirmacionNotif();
  const fmt = typeof fmtMoneda === "function" ? fmtMoneda : (v) => `$${v.toLocaleString()}`;

  document.getElementById("mcnBancoIcono").innerText = item.iconoBanco || "🏦";
  document.getElementById("mcnBancoNombre").innerText = item.entidad || "Banco";
  document.getElementById("mcnComercio").value = item.comercio;
  document.getElementById("mcnMonto").value = item.monto;
  document.getElementById("mcnCategoria").value = item.categoria || "Otros";

  modal.style.display = "flex";

  window._notifItemPendiente = item;
}

function crearModalConfirmacionNotif() {
  const div = document.createElement("div");
  div.id = "modalConfirmarNotifGasto";
  div.className = "modal-overlay";
  div.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.85);backdrop-filter:blur(12px);z-index:999999;display:none;align-items:center;justify-content:center;padding:16px;";

  const esEn = (typeof idioma !== "undefined" && idioma === "en");

  div.innerHTML = `
    <div class="modal-card card" style="max-width:380px;width:100%;background:#0d1322;border:1px solid rgba(34,197,94,0.3);border-radius:24px;padding:24px;text-align:center;">
      <div id="mcnBancoIcono" style="font-size:36px;margin-bottom:8px;">🏦</div>
      <div id="mcnBancoNombre" style="font-size:15px;font-weight:900;color:var(--verde);margin-bottom:12px;">Bancolombia</div>
      
      <div style="font-size:12px;color:var(--muted);margin-bottom:14px;">${esEn ? 'Real-time transaction detected:' : 'Se detectó una compra en tiempo real:'}</div>

      <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:16px;text-align:left;">
        <div>
          <label style="font-size:11px;color:var(--muted);">${esEn ? 'Merchant / Description' : 'Concepto / Comercio'}</label>
          <input type="text" id="mcnComercio" style="margin:0;width:100%;font-size:13px;padding:8px 10px;background:#131a2b;color:#fff;border:1px solid rgba(255,255,255,0.1);border-radius:10px;">
        </div>
        <div>
          <label style="font-size:11px;color:var(--muted);">${esEn ? 'Amount' : 'Monto'}</label>
          <input type="number" id="mcnMonto" style="margin:0;width:100%;font-size:15px;font-weight:900;padding:8px 10px;background:#131a2b;color:var(--verde);border:1px solid rgba(34,197,94,0.4);border-radius:10px;">
        </div>
        <div>
          <label style="font-size:11px;color:var(--muted);">${esEn ? 'Category' : 'Categoría'}</label>
          <select id="mcnCategoria" style="margin:0;width:100%;font-size:13px;padding:8px 10px;background:#131a2b;color:#fff;border:1px solid rgba(255,255,255,0.1);border-radius:10px;">
            <option value="Comida">${esEn ? 'Food' : 'Comida'}</option>
            <option value="Transporte">${esEn ? 'Transport' : 'Transporte'}</option>
            <option value="Servicios">${esEn ? 'Utilities / Bills' : 'Servicios'}</option>
            <option value="Ocio">${esEn ? 'Leisure' : 'Ocio'}</option>
            <option value="Salud">${esEn ? 'Health' : 'Salud'}</option>
            <option value="Educacion">${esEn ? 'Education' : 'Educación'}</option>
            <option value="Hogar">${esEn ? 'Home' : 'Hogar'}</option>
            <option value="Ropa">${esEn ? 'Clothing' : 'Ropa'}</option>
            <option value="Ventas">${esEn ? 'Sales' : 'Ventas'}</option>
            <option value="Otros">${esEn ? 'Other' : 'Otros'}</option>
          </select>
        </div>
      </div>

      <div style="display:flex;gap:8px;">
        <button onclick="confirmarRegistroNotifManual()" style="flex:1;margin:0;padding:10px;font-size:13px;font-weight:800;border-radius:12px;background:linear-gradient(135deg,#22c55e,#16a34a);color:#022c16;">
          ${esEn ? '✓ Log Expense' : '✓ Registrar'}
        </button>
        <button onclick="document.getElementById('modalConfirmarNotifGasto').style.display='none'" class="btn-gris" style="flex:1;margin:0;padding:10px;font-size:12px;">
          ${esEn ? 'Dismiss' : 'Descartar'}
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(div);
  return div;
}

function confirmarRegistroNotifManual() {
  if (!window._notifItemPendiente) return;
  const item = window._notifItemPendiente;
  item.comercio = sanitizarTextoExterno(document.getElementById("mcnComercio").value) || item.comercio;
  item.monto = parseFloat(document.getElementById("mcnMonto").value) || item.monto;
  item.categoria = sanitizarTextoExterno(document.getElementById("mcnCategoria").value) || item.categoria;

  ejecutarRegistroAutomatico(item);
  document.getElementById("modalConfirmarNotifGasto").style.display = "none";
  window._notifItemPendiente = null;
}

// ── Mini-Modal Rápido: Completar Monto Envío Nequi ─────────────────────
function crearModalCompletarMontoNequi() {
  const div = document.createElement("div");
  div.id = "modalCompletarMontoNequi";
  div.className = "modal-overlay";
  div.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.85);backdrop-filter:blur(12px);z-index:999999;display:none;align-items:center;justify-content:center;padding:16px;";

  const esEn = (typeof idioma !== "undefined" && idioma === "en");

  div.innerHTML = `
    <div class="modal-card card" style="max-width:380px;width:100%;background:#0f111a;border:1px solid rgba(236,72,153,0.35);border-radius:24px;padding:22px;text-align:center;box-shadow:0 12px 40px rgba(236,72,153,0.18);">
      <div style="width:52px;height:52px;border-radius:16px;background:rgba(236,72,153,0.12);border:1px solid rgba(236,72,153,0.25);display:flex;align-items:center;justify-content:center;font-size:26px;margin:0 auto 10px auto;">
        💜
      </div>
      <div style="font-size:16px;font-weight:900;color:#fff;margin-bottom:4px;">
        ${esEn ? 'Nequi Transfer Detected' : 'Envío Nequi detectado'}
      </div>
      <div style="font-size:11.5px;color:var(--muted);margin-bottom:14px;line-height:1.4;">
        ${esEn ? 'Your money arrived safely. How much did you send?' : 'Tu plata llegó con éxito 💜. Indica cuánto enviaste:'}
      </div>

      <!-- Chips Rápidos -->
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:14px;">
        <button type="button" onclick="seleccionarChipMontoNequi(5000)" style="padding:9px 4px;font-size:12px;font-weight:800;border-radius:10px;background:rgba(236,72,153,0.1);border:1px solid rgba(236,72,153,0.3);color:#f472b6;cursor:pointer;transition:all 0.15s;">
          $5.000
        </button>
        <button type="button" onclick="seleccionarChipMontoNequi(10000)" style="padding:9px 4px;font-size:12px;font-weight:800;border-radius:10px;background:rgba(236,72,153,0.1);border:1px solid rgba(236,72,153,0.3);color:#f472b6;cursor:pointer;transition:all 0.15s;">
          $10.000
        </button>
        <button type="button" onclick="seleccionarChipMontoNequi(20000)" style="padding:9px 4px;font-size:12px;font-weight:800;border-radius:10px;background:rgba(236,72,153,0.1);border:1px solid rgba(236,72,153,0.3);color:#f472b6;cursor:pointer;transition:all 0.15s;">
          $20.000
        </button>
        <button type="button" onclick="seleccionarChipMontoNequi(50000)" style="padding:9px 4px;font-size:12px;font-weight:800;border-radius:10px;background:rgba(236,72,153,0.1);border:1px solid rgba(236,72,153,0.3);color:#f472b6;cursor:pointer;transition:all 0.15s;">
          $50.000
        </button>
      </div>

      <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:18px;text-align:left;">
        <div>
          <label style="font-size:11px;color:var(--muted);">${esEn ? 'Amount sent ($ COP)' : 'Monto enviado ($ COP)'}</label>
          <input type="number" id="nequiMontoInput" placeholder="0" inputmode="numeric" style="margin:4px 0 0 0;width:100%;font-size:19px;font-weight:900;padding:10px 12px;background:#141724;color:#ec4899;border:1.5px solid rgba(236,72,153,0.5);border-radius:12px;text-align:center;outline:none;">
        </div>
        <div>
          <label style="font-size:11px;color:var(--muted);">${esEn ? 'Recipient / Concept' : 'Destinatario / Concepto'}</label>
          <input type="text" id="nequiComercioInput" value="Envío Nequi" style="margin:4px 0 0 0;width:100%;font-size:13px;padding:8px 10px;background:#141724;color:#fff;border:1px solid rgba(255,255,255,0.1);border-radius:10px;">
        </div>
        <div>
          <label style="font-size:11px;color:var(--muted);">${esEn ? 'Category' : 'Categoría'}</label>
          <select id="nequiCategoriaInput" style="margin:4px 0 0 0;width:100%;font-size:13px;padding:8px 10px;background:#141724;color:#fff;border:1px solid rgba(255,255,255,0.1);border-radius:10px;">
            <option value="Otros">${esEn ? 'Other' : 'Otros'}</option>
            <option value="Comida">${esEn ? 'Food' : 'Comida'}</option>
            <option value="Transporte">${esEn ? 'Transport' : 'Transporte'}</option>
            <option value="Servicios">${esEn ? 'Utilities / Bills' : 'Servicios'}</option>
            <option value="Ocio">${esEn ? 'Leisure' : 'Ocio'}</option>
            <option value="Salud">${esEn ? 'Health' : 'Salud'}</option>
            <option value="Hogar">${esEn ? 'Home' : 'Hogar'}</option>
            <option value="Educacion">${esEn ? 'Education' : 'Educación'}</option>
            <option value="Ropa">${esEn ? 'Clothing' : 'Ropa'}</option>
          </select>
        </div>
      </div>

      <div style="display:flex;gap:8px;">
        <button onclick="confirmarRegistroMontoNequi()" style="flex:1;margin:0;padding:12px;font-size:13px;font-weight:800;border-radius:12px;background:linear-gradient(135deg,#ec4899,#8b5cf6);color:#fff;border:none;cursor:pointer;box-shadow:0 4px 14px rgba(236,72,153,0.35);">
          ${esEn ? '✓ Confirm & Deduct' : '✓ Registrar Gasto'}
        </button>
        <button onclick="cerrarModalCompletarMontoNequi()" class="btn-gris" style="flex:0 0 85px;margin:0;padding:12px;font-size:12px;border-radius:12px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);color:var(--muted);cursor:pointer;">
          ${esEn ? 'Later' : 'Descartar'}
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(div);
  return div;
}

function abrirModalCompletarMontoNequi(itemOrId) {
  try {
    let item = null;
    if (typeof itemOrId === "object" && itemOrId !== null) {
      item = itemOrId;
    } else if (typeof itemOrId === "string" || typeof itemOrId === "number") {
      const hist = obtenerHistorialNotificaciones();
      item = hist.find(n => String(n.id) === String(itemOrId));
    }
    if (!item) {
      item = {
        id: "nequi_" + Date.now(),
        banco: "Nequi",
        entidad: "Nequi",
        comercio: "Envío Nequi",
        monto: 0,
        sinMonto: true,
        tipo: "envio_nequi_sin_monto",
        categoria: "Otros",
        fecha: new Date().toISOString()
      };
    }
    window._nequiItemPendiente = item;

    const modal = document.getElementById("modalCompletarMontoNequi") || crearModalCompletarMontoNequi();
    const montoIn = document.getElementById("nequiMontoInput");
    const comercioIn = document.getElementById("nequiComercioInput");
    const catIn = document.getElementById("nequiCategoriaInput");

    if (montoIn) {
      montoIn.value = item.monto && item.monto > 0 ? item.monto : "";
      setTimeout(() => montoIn.focus(), 250);
    }
    if (comercioIn) comercioIn.value = item.comercio || "Envío Nequi";
    if (catIn) catIn.value = item.categoria || "Otros";

    modal.style.display = "flex";
  } catch (e) {
    console.error("Error abriendo modal completar monto nequi:", e);
  }
}

function cerrarModalCompletarMontoNequi() {
  const modal = document.getElementById("modalCompletarMontoNequi");
  if (modal) modal.style.display = "none";
  window._nequiItemPendiente = null;
}

function seleccionarChipMontoNequi(val) {
  const input = document.getElementById("nequiMontoInput");
  if (input) {
    input.value = val;
    input.focus();
  }
}

function confirmarRegistroMontoNequi() {
  if (!window._nequiItemPendiente) return;
  const item = window._nequiItemPendiente;
  const montoIn = document.getElementById("nequiMontoInput");
  const val = parseFloat(montoIn ? montoIn.value : 0);

  if (!val || isNaN(val) || val <= 0) {
    if (typeof toast === "function") {
      toast("Por favor ingresa un monto válido mayor a 0", "warn");
    }
    if (montoIn) montoIn.focus();
    return;
  }

  const comercioIn = document.getElementById("nequiComercioInput");
  const catIn = document.getElementById("nequiCategoriaInput");
  const comercio = (comercioIn && comercioIn.value.trim()) ? comercioIn.value.trim() : (item.comercio || "Envío Nequi");
  const categoria = (catIn && catIn.value) ? catIn.value : (item.categoria || "Otros");

  item.monto = val;
  item.comercio = comercio;
  item.categoria = categoria;
  item.sinMonto = false;
  item.tipo = "transferencia";
  item.entidad = "Nequi";

  const nuevoGasto = {
    id: Date.now() + Math.random(),
    fecha: item.fecha || new Date().toISOString(),
    monto: Math.abs(val),
    categoria: categoria,
    nota: `${comercio} (Nequi)`,
    esRecurrente: false,
    origen: "notificacion_Nequi"
  };

  // Descontar saldo de la cuenta Nequi si existe
  if (typeof cargarCuentas === "function") {
    try {
      const cuentas = cargarCuentas();
      let cMatch = cuentas.find(c => {
        const cNom = (c.nombre || "").toLowerCase();
        return cNom.includes("nequi");
      });
      if (cMatch) {
        nuevoGasto.cuentaId = cMatch.id;
        const copVal = typeof toCOP === "function" ? toCOP(val) : val;
        cMatch.saldo = Math.max(0, (cMatch.saldo || 0) - copVal);
        if (typeof guardarCuentas === "function") guardarCuentas(cuentas);
        if (typeof renderCuentas === "function") renderCuentas();
      }
    } catch (eCta) {
      console.warn("Error descontando de cuenta Nequi:", eCta);
    }
  }

  if (typeof gastos === "undefined" || !Array.isArray(gastos)) window.gastos = [];
  gastos.unshift(nuevoGasto);

  if (typeof guardarDatosPerfil === "function") guardarDatosPerfil();
  else if (typeof guardar === "function") guardar();
  if (typeof mostrar === "function") mostrar();
  if (typeof sincronizarWidget === "function") sincronizarWidget();
  if (typeof notificarCambioYBackupDrive === "function") notificarCambioYBackupDrive();
  if (typeof actualizarStatsGamificacion === "function") actualizarStatsGamificacion();

  // Actualizar el registro en novyra_notif_historial para que ya no figure pendiente
  try {
    const key = typeof claveP === "function" ? claveP("notif_historial") : "novyra_notif_historial";
    const rawHist = localStorage.getItem(key);
    if (rawHist) {
      const hist = JSON.parse(rawHist);
      const hIdx = hist.findIndex(h => String(h.id) === String(item.id));
      if (hIdx !== -1) {
        hist[hIdx].monto = val;
        hist[hIdx].sinMonto = false;
        hist[hIdx].tipo = "transferencia";
        hist[hIdx].comercio = comercio;
        hist[hIdx].categoria = categoria;
        localStorage.setItem(key, JSON.stringify(hist));
      }
    }
  } catch (eH) {
    console.warn("Error actualizando item en historial:", eH);
  }

  cerrarModalCompletarMontoNequi();
  actualizarListaModalBandeja();

  const montoFmt = typeof fmtMoneda === "function" ? fmtMoneda(val) : `$${val}`;
  if (typeof toast === "function") {
    toast(`💜 Envío Nequi de ${montoFmt} registrado exitosamente`, "success");
  }
}

window.solicitarExclusionBateriaApp = function () {
  try {
    if (window.Android && typeof window.Android.solicitarExclusionBateria === "function") {
      window.Android.solicitarExclusionBateria();
      setTimeout(() => {
        if (typeof abrirBandejaNotificacionesBancarias === "function") {
          abrirBandejaNotificacionesBancarias();
        }
      }, 1500);
    } else if (typeof toast === "function") {
      toast("Solo disponible en la app Android", "info");
    }
  } catch (e) {
    console.warn("Error solicitando exclusión de batería:", e);
  }
};

/**
 * TAREA 2.3: Limpieza Automática de Basura Previa de Operadores Móviles
 * Revisa si en gastos o en novyra_notif_historial quedó algún registro automático
 * cuyo concepto/comercio contenga "movistar", "pospago", "gigas" o "plan" originado
 * por notificación promo y lo limpia.
 */
function limpiarSpamOperadoresPrevio() {
  try {
    const promoOnlyTerms = [
      "pasate a", "cambiate a", "gigas", "gb libres", "arma tu plan",
      "mejora tu plan", "doble de datos", "portabilidad", "redes libres",
      "todo incluido", "navega con", "oferta exclusiva"
    ];
    let huboCambiosGastos = false;

    // 1. Limpieza exclusiva de notificaciones promocionales basura (Jamas borra gastos manuales ni pagos legítimos a Movistar/Claro/Tigo)
    if (typeof gastos !== "undefined" && Array.isArray(gastos)) {
      const gastosFiltrados = gastos.filter(g => {
        if (!g) return false;
        const nota = (g.nota || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        const concepto = (g.concepto || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        const origen = (g.origen || "").toLowerCase();

        const esDeNotif = origen.includes("notificacion") || origen.includes("notif") || origen.includes("radar");
        if (!esDeNotif) return true; // Jamás borrar gastos creados manualmente, por voz, OCR o NLP

        const textoEval = `${nota} ${concepto}`;
        const tieneFrasePromoExplicita = promoOnlyTerms.some(term => textoEval.includes(term));

        if (tieneFrasePromoExplicita) {
          console.warn("🧹 [Anti-Spam Auto-Cleanup] Purgando notificación promocional de operador:", g.nota || g.concepto);
          huboCambiosGastos = true;
          return false;
        }
        return true;
      });

      if (huboCambiosGastos) {
        window.gastos = gastosFiltrados;
        if (typeof guardarDatosPerfil === "function") guardarDatosPerfil();
        else if (typeof guardar === "function") guardar();
        if (typeof mostrar === "function") mostrar();
        if (typeof actualizarResumen === "function") actualizarResumen();
        if (typeof renderGastos === "function") renderGastos();
        if (typeof sincronizarWidget === "function") sincronizarWidget();
      }
    }

    // 2. Limpieza de novyra_notif_historial (solo ofertas promocionales explícitas)
    const keyHist = typeof claveP === "function" ? claveP("notif_historial") : "novyra_notif_historial";
    const rawHist = localStorage.getItem(keyHist);
    if (rawHist) {
      try {
        const hist = JSON.parse(rawHist);
        if (Array.isArray(hist)) {
          const histFiltrado = hist.filter(h => {
            if (!h) return false;
            const com = (h.comercio || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
            const raw = ((h.rawText || "") + " " + (h.rawTitle || "")).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
            const tienePromoExplicita = promoOnlyTerms.some(term => com.includes(term) || raw.includes(term));
            if (tienePromoExplicita) {
              console.warn("🧹 [Anti-Spam Auto-Cleanup] Purgando notificación promocional de historial:", h.comercio || h.rawTitle);
              return false;
            }
            return true;
          });
          if (histFiltrado.length !== hist.length) {
            localStorage.setItem(keyHist, JSON.stringify(histFiltrado));
            if (typeof actualizarListaModalBandeja === "function") {
              actualizarListaModalBandeja();
            }
          }
        }
      } catch (eH) {}
    }
  } catch (err) {
    console.error("Error en limpiarSpamOperadoresPrevio:", err);
  }
}
window.limpiarSpamOperadoresPrevio = limpiarSpamOperadoresPrevio;

// Helpers y Aliases requeridos
if (typeof window.actualizarResumen !== "function") {
  window.actualizarResumen = function () {
    if (typeof mostrar === "function") mostrar();
    if (typeof analizar === "function") analizar();
    if (typeof renderPresupuesto === "function") renderPresupuesto();
  };
}
if (typeof window.renderGastos !== "function") {
  window.renderGastos = function () {
    if (typeof mostrar === "function") mostrar();
  };
}

// Globales y Aliases
window.parsearNotificacionBancaria = parsearNotificacionBancaria;
window.abrirBandejaNotificacionesBancarias = abrirBandejaNotificacionesBancarias;
window.verHistorialNotificacionesCapturadas = abrirBandejaNotificacionesBancarias;
window.toggleAutoRegistroNotif = toggleAutoRegistroNotif;
window.limpiarHistorialNotificaciones = limpiarHistorialNotificaciones;
window.confirmarRegistroNotifManual = confirmarRegistroNotifManual;
window.ejecutarProcesamientoReverso = ejecutarProcesamientoReverso;
window.ejecutarRegistroVentaB2B = ejecutarRegistroVentaB2B;
window.sincronizarColaNotificacionesNativas = window.sincronizarColaNotificacionesNativas;
window.sincronizarColaNativaAndroid = window.sincronizarColaNotificacionesNativas;
window.procesarNotificacionBancaria = window.recibirNotificacionBancariaNativa;
window.abrirModalConfirmarNotif = function (item) {
  if (item && item.monto > 0 && !item.sinMonto) {
    ejecutarRegistroAutomatico(item, false);
    return;
  }
  if (item && (item.sinMonto || item.monto <= 0)) {
    abrirModalCompletarMontoNequi(item);
    return;
  }
};
window.abrirModalBandeja = abrirBandejaNotificacionesBancarias;
window.abrirModalCompletarMontoNequi = abrirModalCompletarMontoNequi;
window.cerrarModalCompletarMontoNequi = cerrarModalCompletarMontoNequi;
window.seleccionarChipMontoNequi = seleccionarChipMontoNequi;
window.confirmarRegistroMontoNequi = confirmarRegistroMontoNequi;

// ── Eventos de Ciclo de Vida para Sincronización Automática ────────────
function programarSincronizacionInicial() {
  try {
    limpiarSpamOperadoresPrevio();
  } catch (e) {}

  if (!esNativoCapacitorRadar()) return;

  setTimeout(() => {
    try {
      limpiarSpamOperadoresPrevio();
    } catch (e) {}
    if (esNativoCapacitorRadar() && typeof window.sincronizarColaNotificacionesNativas === "function") {
      window.sincronizarColaNotificacionesNativas();
    }
  }, 800);

  setTimeout(() => {
    if (esNativoCapacitorRadar() && typeof window.sincronizarColaNotificacionesNativas === "function") {
      window.sincronizarColaNotificacionesNativas();
    }
  }, 2500);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", programarSincronizacionInicial);
} else {
  programarSincronizacionInicial();
}

// Sincronización al regresar a la app (cuando vuelve de Doze / segundo plano)
document.addEventListener("visibilitychange", () => {
  if (!esNativoCapacitorRadar()) return;
  if (document.visibilityState === "visible") {
    if (typeof window.sincronizarColaNotificacionesNativas === "function") {
      window.sincronizarColaNotificacionesNativas();
    }
  }
});

window.addEventListener("focus", () => {
  if (!esNativoCapacitorRadar()) return;
  if (typeof window.sincronizarColaNotificacionesNativas === "function") {
    window.sincronizarColaNotificacionesNativas();
  }
});

// ── Polling Ligero Cada 3500ms en Primer Plano (Solo en Android Nativo) ──
if (esNativoCapacitorRadar()) {
  setInterval(() => {
    try {
      if (document.visibilityState === "visible" &&
          esNativoCapacitorRadar() &&
          window.Android &&
          typeof window.Android.obtenerNotificacionesPendientesNativas === "function") {
        window.sincronizarColaNotificacionesNativas();
      }
    } catch (e) { }
  }, 3500);
}


