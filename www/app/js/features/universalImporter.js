// ══════════════════════════════════════════════════════════════════════════
// NOVYRA UNIVERSAL IMPORTER & MIGRATION WIZARD V4.1
// Soporte para Monefy, Wallet (BudgetBakers), 1Money, Bluecoins, Spendee,
// Extractos Bancarios Genéricos y Excel con Deduplicación y Rollback Seguro
// ══════════════════════════════════════════════════════════════════════════

window.UniversalImporter = (function () {
  // Estado interno del Wizard
  let archivoActual = null;
  let lineasParseadas = [];
  let cabecerasDetectadas = [];
  let presetDetectado = "generic";
  let presetNombre = "CSV Genérico / Extracto Bancario";
  let mapeoColumnas = { fecha: -1, monto: -1, categoria: -1, desc: -1, tipo: -1 };
  let transaccionesProcesadas = [];
  let transaccionesDuplicadas = [];
  let transaccionesNuevas = [];
  let categoriasNuevasDetectadas = new Set();
  let backupPrevioImportacion = null;

  // Diccionario Semántico de Categorías
  const DICCIONARIO_CATEGORIAS = {
    comida: ["comida", "alimentos", "alimentacion", "supermercado", "mercado", "restaurante", "restaurantes", "comidas", "almuerzo", "cena", "desayuno", "groceries", "food", "dining", "eating out", "snacks", "cafe", "cafeteria"],
    transporte: ["transporte", "gasolina", "combustible", "nafta", "uber", "taxi", "didi", "cabify", "peaje", "peajes", "metro", "bus", "parqueadero", "estacionamiento", "fuel", "transport", "transportation", "gas", "parking"],
    servicios: ["servicios", "luz", "agua", "gas natural", "internet", "celular", "telefono", "streaming", "netflix", "spotify", "hbo", "disney", "prime", "utilities", "bills", "phone", "electricity"],
    ocio: ["ocio", "entretenimiento", "cine", "fiesta", "bar", "discoteca", "juegos", "videojuegos", "viajes", "viaje", "vacaciones", "hobbies", "salidas", "entertainment", "leisure", "trips", "travel"],
    salud: ["salud", "farmacia", "medico", "medicina", "medicamentos", "droguera", "consulta", "dentista", "odontologia", "gym", "gimnasio", "deporte", "fitness", "health", "medical", "pharmacy", "fitness"],
    educacion: ["educacion", "universidad", "colegio", "escuela", "cursos", "curso", "libros", "capacitacion", "education", "books", "tuition", "courses"],
    hogar: ["hogar", "casa", "arriendo", "alquiler", "renta", "mantenimiento", "reparaciones", "muebles", "decoracion", "home", "rent", "housing", "repairs"],
    ropa: ["ropa", "vestimenta", "calzado", "zapatos", "accesorios", "moda", "clothes", "clothing", "shoes", "fashion"],
    otros: ["otros", "varios", "general", "miscelaneo", "miscellaneous", "other", "general"]
  };

  // ── Parser RFC 4180 Robusto ───────────────────────────────────────────
  function parsearCSV(texto) {
    const filas = [];
    let filaActual = [];
    let campoActual = "";
    let dentroDeComillas = false;

    // Detectar delimitador analizando las primeras líneas
    const primerasLineas = texto.split(/\r?\n/).slice(0, 5).filter(l => l.trim());
    let delimitador = ",";
    if (primerasLineas.length > 0) {
      const comas = (primerasLineas[0].match(/,/g) || []).length;
      const puntosYComas = (primerasLineas[0].match(/;/g) || []).length;
      const tabs = (primerasLineas[0].match(/\t/g) || []).length;
      const pipes = (primerasLineas[0].match(/\|/g) || []).length;

      if (puntosYComas > comas && puntosYComas > tabs) delimitador = ";";
      else if (tabs > comas && tabs > puntosYComas) delimitador = "\t";
      else if (pipes > comas && pipes > puntosYComas) delimitador = "|";
    }

    for (let i = 0; i < texto.length; i++) {
      const char = texto[i];
      const nextChar = texto[i + 1];

      if (char === '"') {
        if (dentroDeComillas && nextChar === '"') {
          campoActual += '"';
          i++; // saltar comilla escapada
        } else {
          dentroDeComillas = !dentroDeComillas;
        }
      } else if (char === delimitador && !dentroDeComillas) {
        filaActual.push(campoActual.trim());
        campoActual = "";
      } else if ((char === "\r" || char === "\n") && !dentroDeComillas) {
        if (char === "\r" && nextChar === "\n") i++;
        filaActual.push(campoActual.trim());
        if (filaActual.some(c => c.length > 0)) {
          filas.push(filaActual);
        }
        filaActual = [];
        campoActual = "";
      } else {
        campoActual += char;
      }
    }
    if (campoActual.length > 0 || filaActual.length > 0) {
      filaActual.push(campoActual.trim());
      if (filaActual.some(c => c.length > 0)) {
        filas.push(filaActual);
      }
    }
    return { filas, delimitador };
  }

  // ── Normalizador Inteligente de Montos ────────────────────────────────
  function parsearMonto(valorStr) {
    if (!valorStr) return null;
    let s = String(valorStr).trim();
    // Limpiar símbolos de moneda y espacios
    s = s.replace(/[$€£COPUSDMXNCLPARSPENR$CHF¥\s]/gi, "");

    // Manejar formato contable de negativos entre paréntesis: (120.50) -> -120.50
    let esNegativo = false;
    if (s.startsWith("(") && s.endsWith(")")) {
      esNegativo = true;
      s = s.slice(1, -1).trim();
    } else if (s.startsWith("-") || s.endsWith("-")) {
      esNegativo = true;
      s = s.replace(/-/g, "").trim();
    } else if (s.startsWith("+")) {
      s = s.replace(/\+/g, "").trim();
    }

    // Detectar si usa coma como decimal o punto
    if (s.includes(",") && s.includes(".")) {
      if (s.lastIndexOf(",") > s.lastIndexOf(".")) {
        s = s.replace(/\./g, "").replace(",", ".");
      } else {
        s = s.replace(/,/g, "");
      }
    } else if (s.includes(",")) {
      const partes = s.split(",");
      if (partes.length === 2 && partes[1].length <= 2) {
        s = s.replace(",", ".");
      } else {
        s = s.replace(/,/g, "");
      }
    }

    let num = parseFloat(s);
    if (isNaN(num)) return null;
    return esNegativo ? -Math.abs(num) : Math.abs(num);
  }

  // ── Parser Multiformato de Fechas ─────────────────────────────────────
  function parsearFecha(fechaStr) {
    if (!fechaStr) return new Date().toISOString();
    const s = String(fechaStr).trim();

    // 1. ISO format: 2024-08-15 o 2024-08-15T14:30:00
    if (/^\d{4}[\-\/\.]\d{1,2}[\-\/\.]\d{1,2}/.test(s)) {
      const d = new Date(s);
      if (!isNaN(d.getTime())) return d.toISOString();
    }

    // 2. Formato DD/MM/YYYY o DD-MM-YYYY o DD.MM.YYYY
    const matchDDMM = s.match(/^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{2,4})/);
    if (matchDDMM) {
      let dia = parseInt(matchDDMM[1], 10);
      let mes = parseInt(matchDDMM[2], 10) - 1;
      let anio = parseInt(matchDDMM[3], 10);
      if (anio < 100) anio += 2000;

      const d = new Date(anio, mes, dia, 12, 0, 0);
      if (!isNaN(d.getTime())) return d.toISOString();
    }

    const fallback = new Date(s);
    return !isNaN(fallback.getTime()) ? fallback.toISOString() : new Date().toISOString();
  }

  // ── Detector Automático de Presets ────────────────────────────────────
  function detectarPreset(headers) {
    const h = headers.map(x => String(x).toLowerCase().replace(/["_\s\(\)\d]/g, ""));

    // 1. Monefy
    if (h.some(x => x.includes("convertedamount")) || (h.includes("category") && h.includes("account") && h.includes("description") && h.includes("amount"))) {
      return {
        id: "monefy",
        nombre: "Monefy CSV Export",
        badge: "🟢 Monefy Detectado",
        icono: "👛"
      };
    }

    // 2. Wallet (BudgetBakers)
    if (h.includes("refcurrencyamount") || (h.includes("paymenttype") && h.includes("paymentstate")) || (h.includes("account") && h.includes("category") && h.includes("type") && h.includes("note"))) {
      return {
        id: "wallet",
        nombre: "Wallet by BudgetBakers",
        badge: "🟢 Wallet (BudgetBakers) Detectado",
        icono: "💳"
      };
    }

    // 3. 1Money
    if (h.some(x => x.includes("tocategory") || x.includes("fromaccount")) || (h.includes("date") && h.includes("amount") && h.includes("notes") && h.includes("type"))) {
      return {
        id: "1money",
        nombre: "1Money CSV Export",
        badge: "🟢 1Money Detectado",
        icono: "📊"
      };
    }

    // 4. Bluecoins
    if (h.some(x => x.includes("item") && x.includes("category") && x.includes("amount")) || h.some(x => x.includes("type") && x.includes("item"))) {
      return {
        id: "bluecoins",
        nombre: "Bluecoins Excel/CSV Export",
        badge: "🟢 Bluecoins Detectado",
        icono: "🪙"
      };
    }

    // 5. Spendee
    if (h.includes("wallet") && h.includes("category") && h.includes("note")) {
      return {
        id: "spendee",
        nombre: "Spendee CSV Export",
        badge: "🟢 Spendee Detectado",
        icono: "💸"
      };
    }

    // 6. Novyra CSV Export
    if (h.includes("etiqueta") || h.includes("recurrente") || (h.includes("fecha") && h.includes("monto") && h.includes("categoría"))) {
      return {
        id: "novyra",
        nombre: "Novyra Formato Estándar",
        badge: "⚡ Novyra CSV Detectado",
        icono: ""
      };
    }

    // 7. Genérico / Extracto Bancario
    return {
      id: "generic",
      nombre: "CSV Genérico / Extracto Bancario",
      badge: "📄 Formato CSV Genérico",
      icono: "📋"
    };
  }

  // ── Auto-Mapeo de Columnas ────────────────────────────────────────────
  function autoMapearColumnas(headers, presetId) {
    const rawH = headers.map(x => String(x).toLowerCase().trim());
    let iDate = -1, iMonto = -1, iCat = -1, iDesc = -1, iTipo = -1;

    if (presetId === "monefy") {
      rawH.forEach((h, i) => {
        if (h.includes("date") || h.includes("fecha")) iDate = i;
        if (h.includes("converted") || (iMonto < 0 && h.includes("amount"))) iMonto = i;
        if (h.includes("category") || h.includes("categoría")) iCat = i;
        if (h.includes("description") || h.includes("descripción")) iDesc = i;
      });
    } else if (presetId === "wallet") {
      rawH.forEach((h, i) => {
        if (h === "date" || h.includes("fecha")) iDate = i;
        if (h === "amount" || h.includes("monto")) iMonto = i;
        if (h === "category" || h.includes("categoría")) iCat = i;
        if (h === "note" || h === "payee" || h.includes("nota")) iDesc = i;
        if (h === "type" || h.includes("tipo")) iTipo = i;
      });
    } else if (presetId === "1money") {
      rawH.forEach((h, i) => {
        if (h.includes("date") || h.includes("fecha")) iDate = i;
        if (h.includes("amount") || h.includes("monto")) iMonto = i;
        if (h.includes("category") || h.includes("to")) iCat = i;
        if (h.includes("notes") || h.includes("nota") || h.includes("desc")) iDesc = i;
        if (h.includes("type")) iTipo = i;
      });
    } else if (presetId === "bluecoins") {
      rawH.forEach((h, i) => {
        if (h.includes("date")) iDate = i;
        if (h.includes("amount")) iMonto = i;
        if (h.includes("category")) iCat = i;
        if (h.includes("item") || h.includes("notes")) iDesc = i;
        if (h.includes("type")) iTipo = i;
      });
    } else {
      const hFecha = ["fecha", "date", "fec", "trans_date", "posting_date", "dia", "time", "timestamp"];
      const hMonto = ["monto", "valor", "amount", "debito", "debito_cop", "cargo", "débito", "value", "importe", "total", "precio"];
      const hCat = ["categoria", "categoría", "category", "rubro", "grupo", "clasificacion", "tag"];
      const hDesc = ["descripcion", "descripción", "description", "concepto", "comercio", "desc", "detalle", "nombre", "beneficiario", "payee", "memo", "nota", "note", "notas"];
      const hTipo = ["tipo", "type", "trans_type", "movimiento", "operacion", "cr_db"];

      rawH.forEach((h, i) => {
        if (iDate < 0 && hFecha.some(f => h.includes(f))) iDate = i;
        if (iMonto < 0 && hMonto.some(f => h.includes(f))) iMonto = i;
        if (iCat < 0 && hCat.some(f => h.includes(f))) iCat = i;
        if (iDesc < 0 && hDesc.some(f => h.includes(f))) iDesc = i;
        if (iTipo < 0 && hTipo.some(f => h.includes(f))) iTipo = i;
      });
    }

    if (iDate < 0) iDate = 0;
    if (iMonto < 0) iMonto = headers.length > 2 ? 1 : headers.length - 1;
    if (iDesc < 0) iDesc = headers.length > 1 ? 1 : 0;

    return { fecha: iDate, monto: iMonto, categoria: iCat, desc: iDesc, tipo: iTipo };
  }

  // ── Mapeador Semántico de Categorías ──────────────────────────────────
  function normalizarCategoria(catOriginal) {
    if (!catOriginal || !String(catOriginal).trim()) return "Otros";
    const limpia = String(catOriginal).toLowerCase().trim();

    const catActuales = typeof categorias !== "undefined" && Array.isArray(categorias) ? categorias : [];
    const matchExacto = catActuales.find(c => c.toLowerCase() === limpia);
    if (matchExacto) return matchExacto;

    for (const [catDestino, sinonimos] of Object.entries(DICCIONARIO_CATEGORIAS)) {
      if (sinonimos.some(s => limpia.includes(s) || s.includes(limpia))) {
        const catCapital = catDestino.charAt(0).toUpperCase() + catDestino.slice(1);
        const existeEnApp = catActuales.find(c => c.toLowerCase() === catDestino);
        return existeEnApp || catCapital;
      }
    }

    return catOriginal.charAt(0).toUpperCase() + catOriginal.slice(1).trim();
  }

  // ── Generador de Hash para Deduplicación ──────────────────────────────
  function generarFirmaGasto(fechaIso, monto, desc, cat) {
    const fechaCorta = fechaIso ? fechaIso.split("T")[0] : "";
    const montoNormal = Math.round(parseFloat(monto) * 100);
    const descLimpia = String(desc || "").toLowerCase().trim().replace(/[^a-z0-9]/g, "");
    return `${fechaCorta}|${montoNormal}|${descLimpia.slice(0, 30)}`;
  }

  // ── Procesamiento de Filas a Objetos Gasto ────────────────────────────
  function procesarFilas() {
    if (!lineasParseadas || lineasParseadas.length < 2) return;

    transaccionesProcesadas = [];
    transaccionesDuplicadas = [];
    transaccionesNuevas = [];
    categoriasNuevasDetectadas.clear();

    const filasDatos = lineasParseadas.slice(1);
    const gastosExistentes = typeof gastos !== "undefined" && Array.isArray(gastos) ? gastos : [];
    const categoriasActuales = typeof categorias !== "undefined" && Array.isArray(categorias) ? categorias : [];

    const firmasExistentes = new Set(
      gastosExistentes.map(g => generarFirmaGasto(g.fecha, g.monto, g.nota || g.descripcion, g.categoria))
    );

    filasDatos.forEach((cols, idx) => {
      if (cols.length < 2) return;

      const rawFecha = cols[mapeoColumnas.fecha] || "";
      const rawMonto = cols[mapeoColumnas.monto] || "";
      const rawDesc = mapeoColumnas.desc >= 0 ? cols[mapeoColumnas.desc] : "";
      const rawCat = mapeoColumnas.categoria >= 0 ? cols[mapeoColumnas.categoria] : "";
      const rawTipo = mapeoColumnas.tipo >= 0 ? cols[mapeoColumnas.tipo] : "";

      const monto = parsearMonto(rawMonto);
      if (monto === null || monto === 0) return;

      if (rawTipo && (rawTipo.toLowerCase().includes("income") || rawTipo.toLowerCase().includes("ingreso") || rawTipo.toLowerCase() === "i")) {
        return;
      }

      const fechaIso = parsearFecha(rawFecha);
      const categoriaNormal = normalizarCategoria(rawCat);
      const descLimpia = (rawDesc || "Importado").trim();

      if (!categoriasActuales.includes(categoriaNormal) && !categoriasActuales.some(c => c.toLowerCase() === categoriaNormal.toLowerCase())) {
        categoriasNuevasDetectadas.add(categoriaNormal);
      }

      const gastoItem = {
        id: Date.now() + Math.random() + idx,
        fecha: fechaIso,
        monto: Math.abs(monto),
        categoria: categoriaNormal,
        nota: descLimpia,
        esRecurrente: false,
        importadoDesde: presetNombre
      };

      const firma = generarFirmaGasto(fechaIso, gastoItem.monto, descLimpia, categoriaNormal);

      if (firmasExistentes.has(firma)) {
        gastoItem.esDuplicado = true;
        transaccionesDuplicadas.push(gastoItem);
      } else {
        gastoItem.esDuplicado = false;
        transaccionesNuevas.push(gastoItem);
      }

      transaccionesProcesadas.push(gastoItem);
    });
  }

  // ── Renderizado del Wizard Modal UI ───────────────────────────────────
  function abrirModal() {
    let modal = document.getElementById("universalImportModal");
    if (!modal) {
      crearModalHTML();
      modal = document.getElementById("universalImportModal");
    } else {
      modal.remove();
      crearModalHTML();
      modal = document.getElementById("universalImportModal");
    }
    resetearWizard();
    modal.style.display = "flex";
    requestAnimationFrame(() => modal.classList.remove("oculto"));
  }

  function cerrarModal() {
    const modal = document.getElementById("universalImportModal");
    if (!modal) return;
    modal.classList.add("oculto");
    setTimeout(() => { modal.style.display = "none"; }, 300);
  }

  function resetearWizard() {
    archivoActual = null;
    lineasParseadas = [];
    cabecerasDetectadas = [];
    transaccionesProcesadas = [];
    transaccionesDuplicadas = [];
    transaccionesNuevas = [];
    categoriasNuevasDetectadas.clear();

    const dropZone = document.getElementById("uimpDropZone");
    if (dropZone) dropZone.style.display = "block";
    const fileInp = document.getElementById("uimpFileInput");
    if (fileInp) fileInp.value = "";

    const preview = document.getElementById("uimpPasoPreview");
    if (preview) preview.style.display = "none";
  }

  function crearModalHTML() {
    const isEn = (typeof idioma !== "undefined" ? idioma : "es") === "en";
    const div = document.createElement("div");
    div.id = "universalImportModal";
    div.className = "modal-overlay oculto";
    div.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.75);backdrop-filter:blur(10px);z-index:99999;display:none;align-items:center;justify-content:center;padding:16px;";

    div.innerHTML = `
      <div class="modal-card card" style="max-width:540px;width:100%;max-height:90vh;overflow-y:auto;position:relative;padding:24px;border-radius:24px;border:1px solid rgba(255,255,255,0.12);box-shadow:0 25px 50px -12px rgba(0,0,0,0.5);">
        <!-- Header -->
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;">
          <div style="display:flex;align-items:center;gap:10px;">
            <div style="font-size:24px;">🚀</div>
            <div>
              <h3 style="margin:0;font-size:18px;font-weight:700;">${isEn ? 'Universal Migration Wizard' : 'Asistente de Migración Universal'}</h3>
              <p style="margin:0;font-size:12px;color:var(--muted);">${isEn ? 'Import from Monefy, Wallet, 1Money, Bluecoins, Spendee, or Excel' : 'Importa desde Monefy, Wallet, 1Money, Bluecoins, Spendee o Excel'}</p>
            </div>
          </div>
          <button onclick="UniversalImporter.cerrarModal()" class="btn-sm btn-gris" style="border-radius:50%;width:32px;height:32px;padding:0;margin:0;display:flex;align-items:center;justify-content:center;">✕</button>
        </div>

        <!-- Paso 1: Dropzone -->
        <div id="uimpDropZone" style="border:2px dashed rgba(255,255,255,0.2);border-radius:18px;padding:32px 16px;text-align:center;background:rgba(255,255,255,0.02);cursor:pointer;transition:all 0.2s;" onclick="document.getElementById('uimpFileInput').click()">
          <div style="font-size:36px;margin-bottom:10px;">📁</div>
          <div style="font-size:14px;font-weight:700;color:var(--text);margin-bottom:4px;">${isEn ? 'Select or drop your CSV / Excel file' : 'Selecciona o arrastra tu archivo CSV / Excel'}</div>
          <div style="font-size:12px;color:var(--muted);">${isEn ? 'Compatible with exports from Monefy, Wallet, 1Money, Bluecoins, Spendee, and Banks' : 'Compatible con exports de Monefy, Wallet, 1Money, Bluecoins, Spendee y Bancos'}</div>
          <input type="file" id="uimpFileInput" accept=".csv,.txt,.tsv" style="display:none;" onchange="UniversalImporter.cargarArchivo(event)">
        </div>

        <!-- Paso 2 & 3: Preview y Mapeo -->
        <div id="uimpPasoPreview" style="display:none;flex-direction:column;gap:16px;">
          <!-- Badge de Detección -->
          <div id="uimpBadgeDetectado" style="display:flex;align-items:center;justify-content:space-between;background:rgba(14,158,142,0.15);border:1px solid var(--teal);padding:10px 14px;border-radius:14px;">
            <div style="display:flex;align-items:center;gap:8px;">
              <span id="uimpPresetIcono" style="font-size:18px;"></span>
              <div>
                <strong id="uimpPresetNombre" style="font-size:13px;color:var(--text);">${isEn ? 'Format Detected' : 'Formato Detectado'}</strong>
                <div style="font-size:11px;color:var(--muted);" id="uimpPresetSub">${isEn ? 'Automatic column mapping applied' : 'Mapeo de columnas automático aplicado'}</div>
              </div>
            </div>
            <button onclick="UniversalImporter.toggleMapeoManual()" class="btn-sm btn-gris" style="font-size:11px;padding:4px 8px;margin:0;">${isEn ? 'Customize Columns' : 'Personalizar Columnas'}</button>
          </div>

          <!-- Mapeo Manual Desplegable -->
          <div id="uimpMapeoManualCont" style="display:none;background:rgba(255,255,255,0.04);border-radius:14px;padding:12px;font-size:12px;">
            <div style="font-weight:700;margin-bottom:8px;color:var(--text);">${isEn ? 'Column Mapping:' : 'Ajuste de Columnas:'}</div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;" id="uimpSelectoresColumnas"></div>
          </div>

          <!-- Estadísticas Staged -->
          <div style="display:grid;grid-template-columns:repeat(3, 1fr);gap:8px;text-align:center;">
            <div style="background:rgba(255,255,255,0.04);padding:10px 6px;border-radius:12px;">
              <div style="font-size:18px;font-weight:800;color:var(--text);" id="uimpStatTotal">0</div>
              <div style="font-size:10px;color:var(--muted);">${isEn ? 'Total Rows' : 'Total Filas'}</div>
            </div>
            <div style="background:rgba(34,197,94,0.1);padding:10px 6px;border-radius:12px;">
              <div style="font-size:18px;font-weight:800;color:var(--verde);" id="uimpStatNuevos">0</div>
              <div style="font-size:10px;color:var(--muted);">${isEn ? 'New Expenses' : 'Nuevos Gastos'}</div>
            </div>
            <div style="background:rgba(234,179,8,0.1);padding:10px 6px;border-radius:12px;">
              <div style="font-size:18px;font-weight:800;color:#eab308;" id="uimpStatDuplicados">0</div>
              <div style="font-size:10px;color:var(--muted);">${isEn ? 'Duplicates' : 'Duplicados'}</div>
            </div>
          </div>

          <!-- Selector de Modo de Resolución -->
          <div style="background:rgba(255,255,255,0.03);border-radius:14px;padding:12px;">
            <div style="font-size:12px;font-weight:700;margin-bottom:8px;">${isEn ? 'Import Mode:' : 'Modo de Importación:'}</div>
            <label style="display:flex;align-items:center;gap:8px;font-size:12px;margin-bottom:6px;cursor:pointer;">
              <input type="radio" name="uimpModo" value="skip" checked>
              <span>${isEn ? '<strong>Skip Duplicates (Recommended)</strong> — Only adds new transactions' : '<strong>Omitir Duplicados (Recomendado)</strong> — Solo añade transacciones nuevas'}</span>
            </label>
            <label style="display:flex;align-items:center;gap:8px;font-size:12px;margin-bottom:6px;cursor:pointer;">
              <input type="radio" name="uimpModo" value="all">
              <span>${isEn ? '<strong>Import All</strong> — Add all rows without filtering' : '<strong>Importar Todo</strong> — Añade todas las filas sin filtrar'}</span>
            </label>
            <label style="display:flex;align-items:center;gap:8px;font-size:12px;cursor:pointer;">
              <input type="radio" name="uimpModo" value="replace">
              <span style="color:#ef4444;">${isEn ? '<strong>Replace All</strong> — Deletes current expenses and replaces with this file' : '<strong>Reemplazar Todo</strong> — Borra los gastos actuales e instala este archivo'}</span>
            </label>
          </div>

          <!-- Muestra de filas procesadas -->
          <div>
            <div style="font-size:12px;font-weight:700;color:var(--muted);margin-bottom:6px;">${isEn ? 'Records Preview:' : 'Vista Previa de Registros:'}</div>
            <div id="uimpListaPreview" style="display:flex;flex-direction:column;gap:6px;max-height:160px;overflow-y:auto;"></div>
          </div>

          <!-- Botones de Acción -->
          <div style="display:flex;gap:8px;margin-top:6px;">
            <button onclick="UniversalImporter.resetearWizard()" class="btn-gris" style="flex:1;margin:0;">${isEn ? 'Change File' : 'Cambiar Archivo'}</button>
            <button onclick="UniversalImporter.ejecutarImportacion()" class="btn-azul" style="flex:2;margin:0;" id="uimpBtnConfirmar">📥 ${isEn ? 'Confirm Import' : 'Confirmar Importación'}</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(div);
  }

  function cargarArchivo(e) {
    const isEn = (typeof idioma !== "undefined" ? idioma : "es") === "en";
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 15 * 1024 * 1024) {
      toast(isEn ? "File is too large (max 15MB) ❌" : "El archivo es muy pesado (máximo 15MB) ❌", "error");
      return;
    }

    archivoActual = file;
    const reader = new FileReader();
    reader.onload = evt => {
      try {
        const texto = evt.target.result;
        const { filas } = parsearCSV(texto);
        if (filas.length < 2) {
          toast(isEn ? "File is empty or contains no valid rows ❌" : "El archivo está vacío o no contiene datos válidos ❌", "error");
          return;
        }

        lineasParseadas = filas;
        cabecerasDetectadas = filas[0];

        const preset = detectarPreset(cabecerasDetectadas);
        presetDetectado = preset.id;
        presetNombre = preset.nombre;

        mapeoColumnas = autoMapearColumnas(cabecerasDetectadas, presetDetectado);
        procesarFilas();
        actualizarUIPasoPreview(preset);

      } catch (err) {
        console.error("Error leyendo archivo CSV:", err);
        toast(isEn ? "Error processing CSV file ❌" : "Error al procesar el archivo CSV ❌", "error");
      }
    };
    reader.readAsText(file, "UTF-8");
  }

  function actualizarUIPasoPreview(preset) {
    const isEn = (typeof idioma !== "undefined" ? idioma : "es") === "en";
    document.getElementById("uimpDropZone").style.display = "none";
    const previewCont = document.getElementById("uimpPasoPreview");
    previewCont.style.display = "flex";

    document.getElementById("uimpPresetIcono").innerText = preset.icono;
    document.getElementById("uimpPresetNombre").innerText = preset.nombre;
    document.getElementById("uimpPresetSub").innerText = isEn ? `${transaccionesProcesadas.length} transactions found` : `${transaccionesProcesadas.length} transacciones encontradas`;

    document.getElementById("uimpStatTotal").innerText = transaccionesProcesadas.length;
    document.getElementById("uimpStatNuevos").innerText = transaccionesNuevas.length;
    document.getElementById("uimpStatDuplicados").innerText = transaccionesDuplicadas.length;

    renderSelectoresColumnas();
    renderListaPreview();
  }

  function renderSelectoresColumnas() {
    const isEn = (typeof idioma !== "undefined" ? idioma : "es") === "en";
    const cont = document.getElementById("uimpSelectoresColumnas");
    if (!cont) return;

    const campos = [
      { id: "fecha", label: isEn ? "📅 Date Column" : "📅 Columna Fecha" },
      { id: "monto", label: isEn ? "💰 Amount Column" : "💰 Columna Monto" },
      { id: "desc", label: isEn ? "📝 Description / Note" : "📝 Descripción / Nota" },
      { id: "categoria", label: isEn ? "🏷️ Category" : "🏷️ Categoría" }
    ];

    let html = "";
    campos.forEach(campo => {
      const idxSeleccionado = mapeoColumnas[campo.id];
      html += `
        <div>
          <label style="color:var(--muted);font-size:11px;display:block;margin-bottom:2px;">${campo.label}</label>
          <select onchange="UniversalImporter.cambiarColumna('${campo.id}', this.value)" style="width:100%;font-size:11px;padding:4px 6px;margin:0;border-radius:8px;">
            <option value="-1">${isEn ? '-- None / Skip --' : '-- Ninguna / Omitir --'}</option>
            ${cabecerasDetectadas.map((h, i) => `
              <option value="${i}" ${i === idxSeleccionado ? "selected" : ""}>Col ${i + 1}: ${h}</option>
            `).join("")}
          </select>
        </div>`;
    });
    cont.innerHTML = html;
  }

  function cambiarColumna(campo, nuevoIdx) {
    mapeoColumnas[campo] = parseInt(nuevoIdx, 10);
    procesarFilas();
    document.getElementById("uimpStatTotal").innerText = transaccionesProcesadas.length;
    document.getElementById("uimpStatNuevos").innerText = transaccionesNuevas.length;
    document.getElementById("uimpStatDuplicados").innerText = transaccionesDuplicadas.length;
    renderListaPreview();
  }

  function toggleMapeoManual() {
    const c = document.getElementById("uimpMapeoManualCont");
    if (c) c.style.display = c.style.display === "none" ? "block" : "none";
  }

  function renderListaPreview() {
    const isEn = (typeof idioma !== "undefined" ? idioma : "es") === "en";
    const cont = document.getElementById("uimpListaPreview");
    if (!cont) return;

    const muestra = transaccionesProcesadas.slice(0, 5);
    if (!muestra.length) {
      cont.innerHTML = `<div style="font-size:11px;color:var(--muted);padding:8px 0;text-align:center;">${isEn ? 'Could not extract transactions with current mapping' : 'No se pudieron extraer transacciones con el mapeo actual'}</div>`;
      return;
    }

    cont.innerHTML = muestra.map(g => {
      const dFmt = new Date(g.fecha).toLocaleDateString(isEn ? "en-US" : "es-CO", { day: "2-digit", month: "short" });
      const montoFmt = typeof fmtMoneda === "function" ? fmtMoneda(g.monto) : `$${g.monto}`;
      const badgeDup = g.esDuplicado
        ? `<span style="font-size:9px;color:#eab308;background:rgba(234,179,8,0.15);padding:1px 5px;border-radius:6px;margin-left:4px;">${isEn ? 'Duplicate' : 'Duplicado'}</span>`
        : `<span style="font-size:9px;color:var(--verde);background:rgba(34,197,94,0.15);padding:1px 5px;border-radius:6px;margin-left:4px;">${isEn ? 'New' : 'Nuevo'}</span>`;

      return `
        <div style="display:flex;align-items:center;justify-content:space-between;background:rgba(255,255,255,0.03);padding:6px 10px;border-radius:8px;font-size:11px;">
          <div style="display:flex;align-items:center;gap:6px;overflow:hidden;flex:1;">
            <span style="color:var(--muted);font-weight:600;">${dFmt}</span>
            <span style="font-weight:700;color:var(--text);background:rgba(255,255,255,0.06);padding:1px 6px;border-radius:6px;">${g.categoria}</span>
            <span style="color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:140px;">${g.nota}</span>
            ${badgeDup}
          </div>
          <span style="font-weight:700;color:var(--verde);margin-left:8px;">${montoFmt}</span>
        </div>`;
    }).join("") + (transaccionesProcesadas.length > 5 ? `<div style="font-size:10px;color:var(--muted);text-align:center;padding:4px 0;">+${transaccionesProcesadas.length - 5} ${isEn ? 'more transactions' : 'transacciones más'}</div>` : "");
  }

  // ── Ejecución de la Importación con Rollback ──────────────────────────
  function ejecutarImportacion() {
    if (!transaccionesProcesadas.length) {
      toast("No hay transacciones válidas para importar", "warn");
      return;
    }

    const modoSeleccionado = document.querySelector('input[name="uimpModo"]:checked')?.value || "skip";

    backupPrevioImportacion = {
      gastos: typeof gastos !== "undefined" ? JSON.parse(JSON.stringify(gastos)) : [],
      categorias: typeof categorias !== "undefined" ? JSON.parse(JSON.stringify(categorias)) : [],
      presupuesto: typeof presupuesto !== "undefined" ? JSON.parse(JSON.stringify(presupuesto)) : {}
    };

    let aInsertar = [];
    if (modoSeleccionado === "skip") {
      aInsertar = transaccionesNuevas;
    } else if (modoSeleccionado === "all") {
      aInsertar = transaccionesProcesadas;
    } else if (modoSeleccionado === "replace") {
      if (!confirm("⚠️ ¿Estás seguro de reemplazar todos tus gastos actuales por los de este archivo?")) {
        return;
      }
      gastos = [];
      aInsertar = transaccionesProcesadas;
    }

    if (aInsertar.length === 0 && modoSeleccionado === "skip") {
      toast("No hay transacciones nuevas para añadir (todas son duplicados) ℹ️", "info");
      cerrarModal();
      return;
    }

    if (typeof categorias !== "undefined" && Array.isArray(categorias)) {
      categoriasNuevasDetectadas.forEach(cat => {
        if (!categorias.includes(cat)) {
          categorias.push(cat);
        }
      });
    }

    if (typeof gastos === "undefined" || !Array.isArray(gastos)) gastos = [];
    aInsertar.forEach(g => gastos.push(g));
    gastos.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

    if (typeof guardarDatosPerfil === "function") guardarDatosPerfil();
    if (typeof cargarCategorias === "function") cargarCategorias();
    if (typeof renderRec === "function") renderRec();
    if (typeof rellenarFiltros === "function") rellenarFiltros();
    if (typeof mostrar === "function") mostrar();
    if (typeof sincronizarWidget === "function") sincronizarWidget();
    if (typeof notificarCambioYBackupDrive === "function") notificarCambioYBackupDrive();

    cerrarModal();
    mostrarToastConDeshacer(aInsertar.length);
  }

  function mostrarToastConDeshacer(cantidad) {
    const cont = document.createElement("div");
    cont.id = "uimpUndoBanner";
    cont.style.cssText = "position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:rgba(15,23,42,0.95);border:1px solid var(--teal);color:var(--text);padding:12px 20px;border-radius:16px;box-shadow:0 10px 25px rgba(0,0,0,0.5);display:flex;align-items:center;gap:12px;z-index:999999;backdrop-filter:blur(8px);font-size:13px;";

    cont.innerHTML = `
      <span>⚡ <strong>${cantidad} transacciones</strong> importadas con éxito</span>
      <button onclick="UniversalImporter.deshacerUltimaImportacion()" class="btn-sm btn-peligro" style="font-size:11px;padding:4px 10px;margin:0;">Deshacer ↩️</button>
    `;
    document.body.appendChild(cont);

    setTimeout(() => {
      if (cont.parentNode) {
        cont.style.opacity = "0";
        setTimeout(() => cont.remove(), 300);
      }
    }, 7000);
  }

  function deshacerUltimaImportacion() {
    if (!backupPrevioImportacion) return;

    if (typeof gastos !== "undefined") gastos = backupPrevioImportacion.gastos;
    if (typeof categorias !== "undefined") categorias = backupPrevioImportacion.categorias;
    if (typeof presupuesto !== "undefined") presupuesto = backupPrevioImportacion.presupuesto;

    if (typeof guardarDatosPerfil === "function") guardarDatosPerfil();
    if (typeof cargarCategorias === "function") cargarCategorias();
    if (typeof rellenarFiltros === "function") rellenarFiltros();
    if (typeof mostrar === "function") mostrar();

    const banner = document.getElementById("uimpUndoBanner");
    if (banner) banner.remove();

    backupPrevioImportacion = null;
    toast("Importación revertida exitosamente ↩️", "info");
  }

  return {
    abrirModal,
    cerrarModal,
    cargarArchivo,
    resetearWizard,
    toggleMapeoManual,
    cambiarColumna,
    ejecutarImportacion,
    deshacerUltimaImportacion
  };
})();
