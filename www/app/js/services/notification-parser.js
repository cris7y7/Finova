// ══════════════════════════════════════════
// NOVYRA BANK NOTIFICATION PARSER & ENGINE (PRODUCTION GRADE UNIVERSAL)
// ══════════════════════════════════════════

const BANCOS_SUPPORTED = {
  nequi: { nombre: "Nequi", icono: "📱", color: "#ec4899" },
  bancolombia: { nombre: "Bancolombia", icono: "🏦", color: "#facc15" },
  daviplata: { nombre: "DaviPlata", icono: "📲", color: "#ef4444" },
  davivienda: { nombre: "Davivienda", icono: "🔴", color: "#dc2626" },
  nu: { nombre: "Nu Bank", icono: "💜", color: "#a855f7" },
  bbva: { nombre: "BBVA", icono: "🟦", color: "#2563eb" },
  mercadopago: { nombre: "Mercado Pago", icono: "🩵", color: "#06b6d4" },
  lulo: { nombre: "Lulo Bank", icono: "🟢", color: "#22c55e" },
  rappipay: { nombre: "RappiPay", icono: "🧡", color: "#f97316" },
  falabella: { nombre: "Banco Falabella", icono: "💚", color: "#16a34a" },
  santander: { nombre: "Santander", icono: "🔴", color: "#e11d48" },
  scotiabank: { nombre: "Scotiabank", icono: "🔴", color: "#b91c1c" },
  banorte: { nombre: "Banorte", icono: "🔴", color: "#eb0029" },
  banamex: { nombre: "Citibanamex", icono: "🔵", color: "#002d72" },
  chase: { nombre: "Chase Bank", icono: "🔷", color: "#117aca" },
  wellsfargo: { nombre: "Wells Fargo", icono: "🔴", color: "#d71e28" },
  revolut: { nombre: "Revolut", icono: "🖤", color: "#000000" },
  n26: { nombre: "N26", icono: "🟢", color: "#36a18b" },
  wise: { nombre: "Wise", icono: "🚀", color: "#2570eb" },
  itau: { nombre: "Itaú", icono: "🟧", color: "#ec7000" },
  bcp: { nombre: "BCP Perú", icono: "🔵", color: "#002a61" }
};

function parsearNotificacionBancaria(data) {
  let title = "";
  let text = "";
  let packageName = "";

  if (typeof data === "string") {
    try {
      const parsed = JSON.parse(data);
      title = parsed.title || "";
      text = parsed.text || "";
      packageName = parsed.packageName || "";
    } catch (e) {
      text = data;
    }
  } else if (typeof data === "object" && data !== null) {
    title = data.title || "";
    text = data.text || "";
    packageName = data.packageName || "";
  }

  const fullText = (title + " " + text).trim();
  if (!fullText) return null;

  const ftLower = fullText.toLowerCase();
  const pkgLower = packageName.toLowerCase();

  // 1. Identificar Entidad Bancaria
  let entidadKey = "banco";
  if (ftLower.includes("nequi") || pkgLower.includes("nequi")) entidadKey = "nequi";
  else if (ftLower.includes("bancolombia") || pkgLower.includes("bancolombia")) entidadKey = "bancolombia";
  else if (ftLower.includes("daviplata") || pkgLower.includes("daviplata")) entidadKey = "daviplata";
  else if (ftLower.includes("nu ") || ftLower.includes("nubank") || pkgLower.includes("nu.")) entidadKey = "nu";
  else if (ftLower.includes("bbva") || pkgLower.includes("bbva")) entidadKey = "bbva";
  else if (ftLower.includes("mercadopago") || ftLower.includes("mercado pago") || pkgLower.includes("mercadopago")) entidadKey = "mercadopago";
  else if (ftLower.includes("lulo") || pkgLower.includes("lulo")) entidadKey = "lulo";
  else if (ftLower.includes("rappipay") || ftLower.includes("rappi pay") || pkgLower.includes("rappi")) entidadKey = "rappipay";
  else if (ftLower.includes("falabella") || pkgLower.includes("falabella")) entidadKey = "falabella";
  else if (ftLower.includes("santander") || pkgLower.includes("santander")) entidadKey = "santander";
  else if (ftLower.includes("scotiabank") || pkgLower.includes("scotiabank")) entidadKey = "scotiabank";
  else if (ftLower.includes("davivienda") || pkgLower.includes("davivienda")) entidadKey = "davivienda";
  else if (ftLower.includes("banorte") || pkgLower.includes("banorte")) entidadKey = "banorte";
  else if (ftLower.includes("banamex") || ftLower.includes("citibanamex") || pkgLower.includes("banamex")) entidadKey = "banamex";
  else if (ftLower.includes("chase") || pkgLower.includes("chase")) entidadKey = "chase";
  else if (ftLower.includes("wells") || pkgLower.includes("wellsfargo")) entidadKey = "wellsfargo";
  else if (ftLower.includes("revolut") || pkgLower.includes("revolut")) entidadKey = "revolut";
  else if (ftLower.includes("n26") || pkgLower.includes("n26")) entidadKey = "n26";
  else if (ftLower.includes("wise") || pkgLower.includes("wise")) entidadKey = "wise";
  else if (ftLower.includes("itau") || ftLower.includes("itaú") || pkgLower.includes("itau")) entidadKey = "itau";
  else if (ftLower.includes("bcp") || pkgLower.includes("bcp")) entidadKey = "bcp";

  const infoBanco = BANCOS_SUPPORTED[entidadKey] || { nombre: "Banco", icono: "🏦", color: "#3b82f6" };

  // 2. Extraer Monto con patrones hiper-precisos (Internacional: $, USD, EUR, MXN, COP, CLP, ARS, PEN)
  let monto = null;

  const patronesMonto = [
    /(?:\$|usd|eur|mxn|cop|clp|ars|pen|\bpor\b|\bde\b|\bpaid\b|\bspent\b)\s*([0-9]{1,3}(?:[\.\,][0-9]{3})+(?:[\.\,][0-9]{2})?|[0-9]{4,})/i,
    /([0-9]{1,3}(?:[\.\,][0-9]{3})+)\s*(?:usd|eur|mxn|cop|clp|ars|pen|\$)/i,
    /\$?\s*([0-9]+(?:[\.\,][0-9]{2})?)/
  ];

  for (let pat of patronesMonto) {
    const match = fullText.match(pat);
    if (match && match[1]) {
      let raw = match[1].trim();
      if (raw.includes(".") && raw.includes(",")) {
        raw = raw.replace(/\./g, "").replace(",", ".");
      } else if (raw.includes(".")) {
        const partes = raw.split(".");
        if (partes.length === 2 && partes[1].length === 2) {
          raw = parseFloat(raw);
        } else {
          raw = raw.replace(/\./g, "");
        }
      } else if (raw.includes(",")) {
        const partes = raw.split(",");
        if (partes.length === 2 && partes[1].length === 2) {
          raw = raw.replace(",", ".");
        } else {
          raw = raw.replace(/,/g, "");
        }
      }
      const parsedVal = parseFloat(raw);
      if (!isNaN(parsedVal) && parsedVal > 0) {
        monto = parsedVal;
        break;
      }
    }
  }

  if (!monto || monto <= 0) return null;

  // 3. Extraer Comercio / Establecimiento / Destinatario (Español + Inglés)
  let comercio = "Compra en comercio";

  const patronesComercio = [
    /(?:en|de|a|hacia|para|at|to|for|from)\s+([A-Z0-9\s\.\&\-\*]{3,35})(?:\s+con|\s+el|\s+por|\s+la|\s+with|\s+on|\s+\d|\.|\,|$)/i,
    /(?:compra|pago|transferencia|retiro|purchase|payment|spent)\s+(?:en|a|at|to)\s+([A-Z0-9\s\.\&\-\*]{3,35})/i,
    /([A-Z0-9\s\.\&\-\*]{3,25})\s+(?:aprobad[ao]|approved)/i
  ];

  for (let pat of patronesComercio) {
    const match = fullText.match(pat);
    if (match && match[1]) {
      let rawC = match[1].trim();
      rawC = rawC.replace(/tarjeta|cuenta|ahorros|corriente|fecha|hora|exitosa|exitoso|aprobado|aprobada|card|account|approved|successful/gi, "").trim();
      if (rawC.length >= 2 && !rawC.toLowerCase().startsWith("banco") && !rawC.toLowerCase().startsWith("bank")) {
        comercio = rawC.toUpperCase();
        break;
      }
    }
  }

  // 4. Determinar Categoría Sugerida
  let categoriaSugerida = "Otros";
  if (typeof KEYWORDS_CAT !== "undefined") {
    const norm = (comercio + " " + fullText).toLowerCase();
    for (const [catName, keywords] of Object.entries(KEYWORDS_CAT)) {
      if (keywords.some(kw => norm.includes(kw.toLowerCase()))) {
        categoriaSugerida = catName;
        break;
      }
    }
  }

  const result = {
    id: "notif_" + Date.now() + "_" + Math.floor(Math.random()*1000),
    monto,
    entidad: infoBanco.nombre,
    iconoBanco: infoBanco.icono,
    colorBanco: infoBanco.color,
    comercio,
    categoria: categoriaSugerida,
    fecha: new Date().toISOString(),
    rawTitle: title,
    rawText: text
  };

  guardarNotificacionHistorial(result);

  return result;
}

function guardarNotificacionHistorial(item) {
  try {
    const key = typeof claveP === "function" ? claveP("notif_historial") : "novyra_notif_historial";
    const raw = localStorage.getItem(key) || "[]";
    const list = JSON.parse(raw);
    list.unshift(item);
    if (list.length > 50) list.pop();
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
