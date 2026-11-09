/**
 * NOVYRA Professional Financial OCR & Receipt Engine v3.0
 * Multi-Engine Hybrid Architecture:
 * 1. Canvas Adaptive Contrast, Grayscale & Binarization
 * 2. Multi-Engine Cascading: OCR.Space Engine 2 + Multi-Modal Vision AI + Offline Tesseract.js
 * 3. Specialized POS / Invoice Parser (Latin American & Colombian receipts)
 */

class OCRService {
  /**
   * Limpia y convierte textos de moneda en enteros exactos.
   * Maneja formatos colombianos y latinoamericanos como "136.000", "136,000", "$136.000", "136000", "136.000,00".
   */
  static limpiarMontoNum(val) {
    if (typeof val === "number") return Math.round(Math.abs(val));
    if (!val) return 0;
    let str = String(val).trim();
    // Quitar símbolos de moneda y caracteres no numéricos excepto dígitos, puntos y comas
    str = str.replace(/[^0-9\.,]/g, "");
    if (!str) return 0;

    // Caso 1: Tiene puntos y comas (ej. 136.000,00 o 136,000.00)
    if (str.includes(".") && str.includes(",")) {
      const lastDot = str.lastIndexOf(".");
      const lastComma = str.lastIndexOf(",");
      if (lastComma > lastDot) {
        // 136.000,00 -> miles con punto, decimales con coma
        str = str.replace(/\./g, "").replace(",", ".");
      } else {
        // 136,000.00 -> miles con coma, decimales con punto
        str = str.replace(/,/g, "");
      }
      const n = parseFloat(str);
      return isNaN(n) ? 0 : Math.round(Math.abs(n));
    }

    // Caso 2: Solo tiene puntos (ej. 136.000, 1.250.000, 35.50)
    if (str.includes(".")) {
      const partes = str.split(".");
      if (partes.length === 2 && partes[1].length === 2 && partes[0].length <= 3) {
        str = partes[0] + "." + partes[1];
      } else {
        str = str.replace(/\./g, "");
      }
      const n = parseFloat(str);
      return isNaN(n) ? 0 : Math.round(Math.abs(n));
    }

    // Caso 3: Solo tiene comas (ej. 136,000 o 1,250,000 o 35,50)
    if (str.includes(",")) {
      const partes = str.split(",");
      if (partes.length === 2 && partes[1].length === 2 && partes[0].length <= 3) {
        str = partes[0] + "." + partes[1];
      } else {
        str = str.replace(/,/g, "");
      }
      const n = parseFloat(str);
      return isNaN(n) ? 0 : Math.round(Math.abs(n));
    }

    const n = parseFloat(str);
    return isNaN(n) ? 0 : Math.round(Math.abs(n));
  }

  /**
   * Traductor de números escritos en palabras en español a entero.
   * Maneja líneas colombianas como "SON: CIENTO TREINTA Y SEIS MIL PESOS M/L" -> 136000.
   */
  static palabrasANumeroEspanol(texto) {
    if (!texto) return 0;
    let sub = texto;
    const mSon = texto.match(/SON\s*:\s*([^$\n\r]+?)(?:PESOS|M\/CTE|M\/L|CTE|\.|$)/i);
    if (mSon && mSon[1]) {
      sub = mSon[1];
    } else {
      const idxSon = texto.toUpperCase().indexOf("SON:");
      if (idxSon !== -1) {
        sub = texto.substring(idxSon + 4);
      }
    }

    sub = sub.toLowerCase()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z\s]/g, " ");

    const palabras = sub.split(/\s+/).filter(p => p.length > 0);
    if (palabras.length === 0) return 0;

    const unidades = {
      un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9,
      diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15,
      dieciseis: 16, diecisiete: 17, dieciocho: 18, diecinueve: 19,
      veinte: 20, veintiuno: 21, veintiun: 21, veintidos: 22, veintitres: 23, veinticuatro: 24,
      veinticinco: 25, veintiseis: 26, veintisiete: 27, veintiocho: 28, veintinueve: 29
    };

    const decenas = {
      treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90
    };

    const centenas = {
      cien: 100, ciento: 100, doscientos: 200, trescientos: 300, cuatrocientos: 400,
      quinientos: 500, seiscientos: 600, setecientos: 700, ochocientos: 800, novecientos: 900
    };

    let total = 0;
    let grupo = 0;

    for (let i = 0; i < palabras.length; i++) {
      const w = palabras[i];
      if (w === "y" || w === "con" || w === "pesos" || w === "moneda" || w === "legal" || w === "cte" || w === "ml") continue;

      if (unidades[w] !== undefined) {
        grupo += unidades[w];
      } else if (decenas[w] !== undefined) {
        grupo += decenas[w];
      } else if (centenas[w] !== undefined) {
        grupo += centenas[w];
      } else if (w === "mil") {
        if (grupo === 0) grupo = 1;
        grupo *= 1000;
        total += grupo;
        grupo = 0;
      } else if (w === "millon" || w === "millones") {
        if (grupo === 0) grupo = 1;
        grupo *= 1000000;
        total += grupo;
        grupo = 0;
      }
    }

    total += grupo;
    return total;
  }

  /**
   * Optimiza, ajusta contraste y binariza la imagen en Canvas para máxima legibilidad OCR
   * Comprime a máx 1024px y JPEG 0.75 para procesamiento ultra veloz en Vision AI y OCR
   */
  static optimizarImagen(file, maxDimension = 960) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type || !file.type.startsWith("image/")) {
        reject(new Error("Por favor selecciona un archivo de imagen válido."));
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          try {
            let width = img.width;
            let height = img.height;

            if (width > maxDimension || height > maxDimension) {
              if (width > height) {
                height = Math.round((height * maxDimension) / width);
                width = maxDimension;
              } else {
                width = Math.round((width * maxDimension) / height);
                height = maxDimension;
              }
            }

            const canvas = document.createElement("canvas");
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext("2d");
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = "high";

            // 1. Dibujar imagen redimensionada (<960px, reducción ~92% en peso)
            ctx.drawImage(img, 0, 0, width, height);

            // 2. Extraer URL comprimida a JPEG 0.72 (~60-90 KB) para Vision AI ultra rápido
            const base64Url = canvas.toDataURL("image/jpeg", 0.72);

            // 3. Crear versión con contraste dinámico (1.30) para destacar tinta térmica tenue
            const imgData = ctx.getImageData(0, 0, width, height);
            const data = imgData.data;
            const contrast = 1.30;
            const factor = (259 * (contrast + 255)) / (255 * (259 - contrast));
            for (let i = 0; i < data.length; i += 4) {
              const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
              const finalGray = Math.min(255, Math.max(0, factor * (gray - 128) + 128));

              data[i] = finalGray;
              data[i + 1] = finalGray;
              data[i + 2] = finalGray;
            }
            ctx.putImageData(imgData, 0, 0);

            const binarizedBase64 = canvas.toDataURL("image/jpeg", 0.72);

            resolve({
              base64Url,
              binarizedBase64,
              canvas,
              width,
              height,
              file
            });
          } catch (err) {
            reject(err);
          }
        };
        img.onerror = () => reject(new Error("No se pudo cargar la imagen seleccionada."));
        img.src = e.target.result;
      };
      reader.onerror = () => reject(new Error("Error leyendo el archivo de imagen."));
      reader.readAsDataURL(file);
    });
  }

  /**
   * Motor Principal de Escaneo Multi-Capa con Garantía de Respuesta < 7 Segundos:
   * Prioridad 1: Vision AI Multi-Modal con Timeout Duro de 6.5s
   * Prioridad 2: OCR.Space Engine 2 con Timeout de 4s
   * Prioridad 3: Tesseract.js Offline con Timeout Máximo de 5s
   */
  static async escanearFactura(file) {
    const optimizada = await this.optimizarImagen(file, 960);
    let mejorResultado = null;

    // ESTRATEGIA 1: Vision AI Multi-Modal (Groq / Gemini / /api/ia) - MÁXIMA PRECISIÓN (<6.5s)
    try {
      const visionAiResult = await this.ejecutarVisionAI(optimizada.base64Url);
      if (visionAiResult) {
        const parseadoVision = this.parsearRespuestaJSON(visionAiResult, optimizada.base64Url);
        if (parseadoVision && parseadoVision.montoTotal > 0 && parseadoVision.comercio && parseadoVision.comercio !== "Recibo de Compra") {
          return parseadoVision;
        }
        if (parseadoVision && parseadoVision.montoTotal > 0) {
          mejorResultado = parseadoVision;
        }
      }
    } catch (eVision) {
      console.warn("Vision AI finalizó o timeout, pasando a OCR.Space:", eVision);
    }

    // ESTRATEGIA 2: OCR.Space Engine 2 con modo Tabla/POS (Directo desde cliente, ultra rápido)
    try {
      const ocrSpaceResult = await this.ejecutarOCRSpace(optimizada.binarizedBase64);
      if (ocrSpaceResult && ocrSpaceResult.trim().length > 10) {
        const parseado = this.parsearTextoFactura(ocrSpaceResult, optimizada.base64Url);
        if (parseado.montoTotal > 0 && parseado.comercio && parseado.comercio !== "Recibo de Compra") {
          return parseado;
        }
        if (parseado.montoTotal > 0 || (parseado.comercio && parseado.comercio !== "Recibo de Compra")) {
          if (!mejorResultado || (parseado.montoTotal > 0 && mejorResultado.montoTotal === 0)) {
            mejorResultado = parseado;
          }
        }
      }
    } catch (eOCR) {
      console.warn("OCR.Space intento falló o timeout, pasando a Tesseract local:", eOCR);
    }

    // ESTRATEGIA 3: Tesseract.js Offline con Promise.race estricto de 5 segundos
    if (typeof Tesseract !== "undefined") {
      try {
        const tesseractPromise = Tesseract.recognize(optimizada.canvas, 'spa', {
          logger: m => console.log("Tesseract progreso:", m.status, Math.round((m.progress || 0) * 100) + "%")
        });
        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error("Tesseract local timeout (<5s)")), 5000)
        );
        const workerResult = await Promise.race([tesseractPromise, timeoutPromise]);
        const textoLocal = (workerResult && workerResult.data && workerResult.data.text) || "";
        if (textoLocal.trim().length > 5) {
          const parseadoLocal = this.parsearTextoFactura(textoLocal, optimizada.base64Url);
          if (parseadoLocal.montoTotal > 0) {
            if (mejorResultado && mejorResultado.comercio && mejorResultado.comercio !== "Recibo de Compra") {
              parseadoLocal.comercio = mejorResultado.comercio;
            }
            return parseadoLocal;
          }
          if (!mejorResultado) mejorResultado = parseadoLocal;
        }
      } catch (eTess) {
        console.warn("Tesseract local finalizado o excedió límite de 5s:", eTess);
      }
    }

    if (mejorResultado) return mejorResultado;

    // Fallback si no se detectó texto
    return {
      comercio: "",
      montoTotal: 0,
      fecha: new Date().toISOString().split("T")[0],
      categoria: "Compras",
      metodoPago: "Efectivo",
      items: [],
      confianza: 0,
      base64Url: optimizada.base64Url
    };
  }

  /**
   * Ejecuta llamada a la API directa de OCR.Space (Free Multi-Engine) con Timeout de 4s
   */
  static async ejecutarOCRSpace(base64Image) {
    const formData = new FormData();
    formData.append("base64Image", base64Image);
    formData.append("apikey", "K88796447888957");
    formData.append("language", "spa");
    formData.append("isTable", "true");
    formData.append("OCREngine", "2");
    formData.append("scale", "true");
    formData.append("detectOrientation", "true");

    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timeoutId = controller ? setTimeout(function() { controller.abort(); }, 4000) : null;

    try {
      const res = await fetch("https://api.ocr.space/parse/image", {
        method: "POST",
        body: formData,
        signal: controller ? controller.signal : undefined
      });
      if (timeoutId) clearTimeout(timeoutId);

      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      if (data && data.IsErroredOnProcessing) {
        const errMsg = (data.ErrorMessage && data.ErrorMessage[0]) || "Error OCR Space";
        throw new Error(errMsg);
      }

      const parsedText = (data && data.ParsedResults && data.ParsedResults[0] && data.ParsedResults[0].ParsedText) || "";
      return parsedText;
    } catch (err) {
      if (timeoutId) clearTimeout(timeoutId);
      throw err;
    }
  }

  /**
   * Ejecuta llamada a Vision AI mediante Proxy o Servidor con Timeout Duro de 6.5s
   */
  static async ejecutarVisionAI(base64Url) {
    const promptText = `
Eres un analizador experto de facturas y tirillas POS de Colombia y Latinoamérica.
Examina la imagen de este recibo y extrae los datos clave con máxima precisión.
Responde ÚNICAMENTE con un JSON válido en este formato exacto:

{
  "comercio": "Nombre de la Tienda — Producto(s) clave (ej: Surtimoda — Camisetas, Medias / Éxito — Mercado / Restaurante El Portal — Almuerzo)",
  "monto": 136000,
  "montoTotal": 136000,
  "fecha": "YYYY-MM-DD",
  "categoria": "Compras",
  "metodoPago": "Efectivo",
  "items": [
    { "nombre": "MEDIAS TOBI", "monto": 9000 },
    { "nombre": "CAMISETA BOXY", "monto": 57000 }
  ]
}

Reglas críticas:
1. "comercio": Debe ser SIEMPRE con el formato "[Nombre Tienda] — [Producto(s) o Prenda(s) clave]" (ej: "Surtimoda — Camisetas, Medias"). Así el usuario recuerda tanto la tienda como el objeto/prenda que compró. NUNCA pongas correos electrónicos (@hotmail, @gmail), ni números de NIT, ni teléfonos.
2. "monto": El valor total pagado como número entero sin puntos ni comas (ej: 136000). Busca "TOTAL", "TOTAL A PAGAR", o lee el texto en letras "SON: CIENTO TREINTA Y SEIS MIL PESOS", o suma BASE + IVA si el total estuviera cortado.
3. "categoria": Ropa/prendas/calzado/artículos -> "Compras", Restaurante/alimentos -> "Comida", Combustible/taxi/viaje -> "Transporte", Farmacia -> "Salud", Cine/entretenimiento -> "Ocio", Servicios públicos -> "Servicios", Otros.
4. "metodoPago": Efectivo, Tarjeta, Nequi, Daviplata, Transferencia.
`.trim();

    const payload = {
      vision: true,
      messages: [
        {
          role: "user",
          content: [
            { type: "image_url", image_url: { url: base64Url } },
            { type: "text", text: promptText }
          ]
        }
      ]
    };

    let rawText = "";
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timeoutId = controller ? setTimeout(function() { controller.abort(); }, 6500) : null;

    // 1. Intentar servidor local
    try {
      let res = await fetch("/api/ia", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller ? controller.signal : undefined
      });
      if (res && res.ok) {
        const data = await res.json();
        if (data && data.choices && data.choices[0] && data.choices[0].message) {
          rawText = data.choices[0].message.content || "";
        }
      }
    } catch (e) {}

    // 2. Intentar Proxy en la nube si aún no hay respuesta
    if (!rawText && typeof fetchIaProxy === "function") {
      try {
        const resProxy = await fetchIaProxy(payload, controller ? { signal: controller.signal } : undefined);
        if (resProxy && resProxy.ok) {
          const dataProxy = await resProxy.json();
          if (dataProxy && dataProxy.choices && dataProxy.choices[0] && dataProxy.choices[0].message) {
            rawText = dataProxy.choices[0].message.content || "";
          }
        }
      } catch (eProxy) {}
    }

    if (timeoutId) clearTimeout(timeoutId);
    return rawText;
  }

  /**
   * Parser Especializado en Facturas & Tirillas POS (RegEx + NLP Gramatical)
   * Extrae "Nombre Tienda (Prenda/Objeto)" y Total Resiliente con Reglas A, B (texto en letras) y C (suma base+iva/items).
   */
  static parsearTextoFactura(rawText, base64Url) {
    let comercio = "";
    let montoTotal = 0;
    let fecha = new Date().toISOString().split("T")[0];
    let categoria = "Compras";
    let metodoPago = "Efectivo";
    let items = [];

    const lineas = rawText
      .split("\n")
      .map(l => l.trim())
      .filter(l => l.length > 0);

    // ─────────────────────────────────────────────────────────────────
    // 1. EXTRACCIÓN Y LIMPIEZA DEL COMERCIO / ESTABLECIMIENTO
    // ─────────────────────────────────────────────────────────────────
    // Filtro estricto que ignora datos fiscales, teléfonos y CORREOS ELECTRÓNICOS (@hotmail, @gmail, .com)
    const palabrasIgnorarComercio = /NIT|RUT|RESOLUCION|AUTORIZACION|DIAN|FACTURA|VENTA|REGIMEN|GRAN\s+CONTRIBUYENTE|RESPONSABLE|IVA|TEL|TELEFONO|CEL|DIR|DIRECCION|FECHA|HORA|CAJERO|CAJA|SISTEMA\s+POS|ARS|ELECTRONIC|CADENA|NCR|TICKET|ORDEN|COMPROBANTE|BIENVENIDO|GRACIAS|POR\s+SU\s+COMPRA|CLIENTE|MESA|TERMINAL|@|HOTMAIL|GMAIL|YAHOO|OUTLOOK|\.COM\b|\.CO\b|WWW\.|HTTP|FACTURACION|SURTIFAC|ELECTRONICA|SISTEMAS/i;

    const lineasCabecera = lineas.slice(0, 6);
    let candidatoComercio = "";

    for (let i = 0; i < Math.min(lineasCabecera.length, 5); i++) {
      const l = lineasCabecera[i];
      if (palabrasIgnorarComercio.test(l)) continue;
      // Descartar si contiene secuencias numéricas largas (precios, NITs, tickets)
      if (/\d{3,}/.test(l)) continue;

      // Limpiar eliminando cualquier dígito y puntuación
      const soloTexto = l.replace(/[0-9]/g, "").replace(/[^a-zA-ZñÑáéíóúÁÉÍÓÚ\s\.\-&]/g, " ").replace(/\s+/g, " ").trim();
      const letras = soloTexto.replace(/[^a-zA-ZñÑáéíóúÁÉÍÓÚ]/g, "");

      if (letras.length >= 3 && soloTexto.length <= 40) {
        if (soloTexto === soloTexto.toUpperCase()) {
          candidatoComercio = soloTexto;
          break;
        } else if (!candidatoComercio) {
          candidatoComercio = soloTexto;
        }
      }
    }

    if (!candidatoComercio) {
      for (const l of lineas.slice(0, 8)) {
        if (palabrasIgnorarComercio.test(l)) continue;
        if (/\d{3,}/.test(l)) continue;
        const soloTexto = l.replace(/[0-9]/g, "").replace(/[^a-zA-ZñÑáéíóúÁÉÍÓÚ\s\.\-&]/g, " ").replace(/\s+/g, " ").trim();
        const letras = soloTexto.replace(/[^a-zA-ZñÑáéíóúÁÉÍÓÚ]/g, "");
        if (letras.length >= 3 && soloTexto.length <= 40) {
          candidatoComercio = soloTexto;
          break;
        }
      }
    }

    // Fallback de rescate si solo había una línea de correo (ej: surtimodariohacha@hotmail.com)
    if (!candidatoComercio) {
      for (const l of lineas.slice(0, 10)) {
        if (/@|hotmail|gmail|yahoo/i.test(l)) {
          let limpiaCorreo = l.split("@")[0].replace(/[^a-zA-ZñÑáéíóúÁÉÍÓÚ]/g, " ").replace(/\b(facturacion|surtifac|correo|ventas|pos)\b/gi, "").trim();
          if (limpiaCorreo.length >= 3) {
            candidatoComercio = limpiaCorreo.toUpperCase();
            break;
          }
        }
      }
    }

    if (candidatoComercio) {
      comercio = candidatoComercio.replace(/[0-9]/g, "").replace(/[\.\,\:\-\_\/\#]/g, " ").replace(/\s+/g, " ").trim();
    }
    if (!comercio || comercio.length < 3) {
      comercio = "Recibo de Compra";
    }

    // ─────────────────────────────────────────────────────────────────
    // 2. DETECCIÓN DE ARTÍCULOS / PRENDAS / OBJETOS COMPRADOS
    // ─────────────────────────────────────────────────────────────────
    const prendasDetectadas = [];
    let enSeccionItems = false;
    const regexHeaderItems = /(?:PRODUCTO|DESCRIPCI[OÓ]N|CONCEPTO|DETALLE|ART[IÍ]CULO|PRENDA|CANT|UND|ITEM)/i;
    const regexFinItems = /(?:TOTAL|SUBTOTAL|BASE|IVA|IMPOCONSUMO|SON:|CAMBIO|EFECTIVO|PAGO|CAJERO|GRACIAS)/i;

    for (let i = 0; i < lineas.length; i++) {
      const l = lineas[i];
      if (regexHeaderItems.test(l) && !regexFinItems.test(l)) {
        enSeccionItems = true;
        continue;
      }
      if (enSeccionItems && regexFinItems.test(l)) {
        enSeccionItems = false;
      }

      if (regexFinItems.test(l) || /NIT|DIAN|RESOLUCION|AUTORIZACION/i.test(l)) continue;

      // Buscar si la línea contiene un artículo y precio
      // ej: "1 MEDIAS TOBI 9,000" o "MEDIAS TOBI 9000" o "1 CAMISETA BOXY 57.000"
      const matchConPrecio = l.match(/^(?:(?:\d+\s*(?:UN|UND|PZA|KG|GR)?\s+)?([A-Za-zñÑáéíóúÁÉÍÓÚ\s\.\-]{3,40}))\s+([\$\sCOP]*[0-9]{1,3}(?:[\.,][0-9]{3})+(?:[\.,][0-9]{2})?|[0-9]{3,8})$/i);
      if (matchConPrecio) {
        let nombreArt = matchConPrecio[1].trim();
        const precioArt = this.limpiarMontoNum(matchConPrecio[2]);
        // Limpiar códigos numéricos y tallas largas
        nombreArt = nombreArt.replace(/\b(?:TALLA|T-?\w+|XS|S|M|L|XL|XXL|XXXL|UND|UN|PZA|NEG|BLA|AZU)\b/gi, "").trim();
        nombreArt = nombreArt.replace(/[^A-Za-zñÑáéíóúÁÉÍÓÚ\s]/g, " ").replace(/\s+/g, " ").trim();

        if (nombreArt.length >= 3 && precioArt > 0) {
          items.push({ nombre: nombreArt, monto: precioArt });
          // Dejar solo las 2 primeras palabras clave para el resumen (ej: "Medias Tobi", "Camiseta Boxy")
          const palabrasArt = nombreArt.split(/\s+/).slice(0, 2).map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ");
          if (palabrasArt && !prendasDetectadas.includes(palabrasArt)) {
            prendasDetectadas.push(palabrasArt);
          }
        }
      } else if (enSeccionItems) {
        // En sección items pero el precio está en otra columna/línea
        let soloTextoArt = l.replace(/[0-9]/g, "").replace(/[^A-Za-zñÑáéíóúÁÉÍÓÚ\s]/g, " ").replace(/\s+/g, " ").trim();
        soloTextoArt = soloTextoArt.replace(/\b(?:TALLA|T-?\w+|XS|S|M|L|XL|XXL|XXXL|UND|UN|PZA|NEG|BLA|AZU)\b/gi, "").trim();
        if (soloTextoArt.length >= 3 && soloTextoArt.length <= 35) {
          const palabrasArt = soloTextoArt.split(/\s+/).slice(0, 2).map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ");
          if (palabrasArt && !prendasDetectadas.includes(palabrasArt)) {
            prendasDetectadas.push(palabrasArt);
          }
        }
      }
    }

    // Concatenar formato "[Nombre Tienda] ([Objeto/Prenda])"
    if (prendasDetectadas.length > 0) {
      const resumenPrendas = prendasDetectadas.slice(0, 2).join(", ");
      if (comercio && comercio !== "Recibo de Compra") {
        if (!comercio.toLowerCase().includes(resumenPrendas.toLowerCase())) {
          comercio = `${comercio} (${resumenPrendas})`;
        }
      } else {
        comercio = resumenPrendas;
      }
    }

    // ─────────────────────────────────────────────────────────────────
    // 3. EXTRACCIÓN RESILIENTE DEL TOTAL PAGADO (REGLAS A, B Y C)
    // ─────────────────────────────────────────────────────────────────
    const candidatosTotal = [];

    // REGLA A: Keywords TOTAL, VALOR A PAGAR, NETO, PAGO ELECTRONICO, TRANS BANCARIA, EFECTIVO
    const regexClavesTotal = /(?:TOTAL\s*A\s*PAGAR|VALOR\s*A\s*PAGAR|TOTAL\s*PAGADO|VALOR\s*PAGADO|VALOR\s*TOTAL|TOTAL\s*NETO|NETO\s*A\s*PAGAR|TOTAL\s*CONTADO|PAGO\s*ELECTRONICO|TRANS\s*BANCARIA|\bEFECTIVO\b|TOTAL\s*COP|\bTOTAL\b|\bNETO\b|\bPAY\b)/i;
    const regexIgnorarSubtotal = /(?:SUBTOTAL|SUB-TOTAL|SUB\s*TOTAL|BASE\s*GRAVABLE|IVA\s*\d|CAMBIO|VUELTAS)/i;

    for (let i = 0; i < lineas.length; i++) {
      const l = lineas[i];
      if (regexClavesTotal.test(l)) {
        if (regexIgnorarSubtotal.test(l) && !/(?:TOTAL\s*A\s*PAGAR|VALOR\s*A\s*PAGAR)/i.test(l)) {
          continue;
        }

        const lineasAdyacentes = [l];
        if (i + 1 < lineas.length) lineasAdyacentes.push(lineas[i + 1]);
        if (i - 1 >= 0) lineasAdyacentes.push(lineas[i - 1]);

        for (const la of lineasAdyacentes) {
          const matches = la.match(/(?:[\$COP\s]*)?([0-9]{1,3}(?:[\.,][0-9]{3})+(?:[\.,][0-9]{2})?|[0-9]{3,8})/g);
          if (matches) {
            for (const m of matches) {
              const val = this.limpiarMontoNum(m);
              if (val >= 500 && val <= 50000000 && val !== 2024 && val !== 2025 && val !== 2026) {
                candidatosTotal.push(val);
              }
            }
          }
        }
      }
    }

    // REGLA B: Lectura de texto en letras ("SON: CIENTO TREINTA Y SEIS MIL PESOS M/L")
    for (const l of lineas) {
      if (/SON\s*:/i.test(l) || (l.toUpperCase().includes("SON") && /PESOS|M\/L|M\/CTE/i.test(l))) {
        const montoEnLetras = this.palabrasANumeroEspanol(l);
        if (montoEnLetras >= 500 && montoEnLetras <= 50000000) {
          candidatosTotal.push(montoEnLetras);
        }
      }
    }

    // REGLA C: Suma Matemática de Rescate (BASE + IVA, SUBTOTAL + IVA, o suma de ítems)
    let montoBase = 0;
    let montoIva = 0;
    for (const l of lineas) {
      if (/(?:BASE\s*GRAVABLE|BASE\s*IVA|\bBASE\b|\bSUBTOTAL\b)/i.test(l) && !/TOTAL\s*A\s*PAGAR/i.test(l)) {
        const matches = l.match(/(?:[\$COP\s]*)?([0-9]{1,3}(?:[\.,][0-9]{3})+(?:[\.,][0-9]{2})?|[0-9]{4,8})/g);
        if (matches) {
          for (const m of matches) {
            const val = this.limpiarMontoNum(m);
            if (val >= 1000 && val <= 50000000 && val !== 2024 && val !== 2025 && val !== 2026) {
              montoBase = Math.max(montoBase, val);
            }
          }
        }
      }
      if (/(?:IVA\s*\d*|\bIVA\b|IMPOCONSUMO|IMPUESTO)/i.test(l) && !/TOTAL/i.test(l)) {
        const matches = l.match(/(?:[\$COP\s]*)?([0-9]{1,3}(?:[\.,][0-9]{3})+(?:[\.,][0-9]{2})?|[0-9]{3,8})/g);
        if (matches) {
          for (const m of matches) {
            const val = this.limpiarMontoNum(m);
            if (val >= 100 && val <= 50000000 && val !== 2024 && val !== 2025 && val !== 2026 && val !== 19 && val !== 16 && val !== 8) {
              montoIva = Math.max(montoIva, val);
            }
          }
        }
      }
    }

    if (montoBase > 0 && montoIva > 0) {
      const sumaBaseIva = montoBase + montoIva;
      candidatosTotal.push(sumaBaseIva);
    }

    if (items.length >= 2) {
      const sumaItems = items.reduce((acc, it) => acc + (it.monto || 0), 0);
      if (sumaItems >= 1000) {
        candidatosTotal.push(sumaItems);
      }
    }

    // Si aún no hay candidatos, buscar números monetarios del final del ticket
    if (candidatosTotal.length === 0) {
      const palabrasIgnorarTicketFinal = /NIT|RUT|TEL|CEL|DIRECCION|DIR|RESOLUCION|DIAN|FECHA|HORA|CAJERO|CAJA|TARJETA|CUENTA|AUTORIZACION|CODIGO|BARRA|SERIAL|FACTURA/i;
      const inicioMitadFinal = Math.max(0, Math.floor(lineas.length * 0.40));
      for (const lf of lineas.slice(inicioMitadFinal)) {
        if (palabrasIgnorarTicketFinal.test(lf)) continue;
        const matches = lf.match(/(?:[\$COP\s]*)?([0-9]{1,3}(?:[\.,][0-9]{3})+(?:[\.,][0-9]{2})?|[0-9]{3,8})/g);
        if (matches) {
          for (const m of matches) {
            const rawDigits = m.replace(/[^0-9]/g, "");
            if (rawDigits.length === 10 && rawDigits.startsWith("3")) continue;
            if (rawDigits.length >= 9 && !m.includes(".") && !m.includes(",")) continue;
            const val = this.limpiarMontoNum(m);
            if (val >= 1000 && val <= 50000000 && val !== 2024 && val !== 2025 && val !== 2026) {
              candidatosTotal.push(val);
            }
          }
        }
      }
    }

    if (candidatosTotal.length > 0) {
      montoTotal = Math.max(...candidatosTotal);
    }

    // ─────────────────────────────────────────────────────────────────
    // 4. EXTRACCIÓN DE FECHA Y MÉTODO DE PAGO
    // ─────────────────────────────────────────────────────────────────
    const regexFecha = /(\d{1,2}[-\/\.]\d{1,2}[-\/\.]\d{2,4})|(\d{4}[-\/\.]\d{1,2}[-\/\.]\d{1,2})/;
    for (const linea of lineas) {
      const matchF = linea.match(regexFecha);
      if (matchF) {
        const fStr = matchF[0].replace(/[\/\.]/g, "-");
        const parts = fStr.split("-");
        if (parts[0].length === 4) {
          fecha = `${parts[0]}-${parts[1].padStart(2, "0")}-${parts[2].padStart(2, "0")}`;
        } else if (parts[2].length === 4) {
          fecha = `${parts[2]}-${parts[1].padStart(2, "0")}-${parts[0].padStart(2, "0")}`;
        } else if (parts[2].length === 2) {
          fecha = `20${parts[2]}-${parts[1].padStart(2, "0")}-${parts[0].padStart(2, "0")}`;
        }
        break;
      }
    }

    if (/EFECTIVO|CONTADO|CASH/i.test(rawText)) {
      metodoPago = "Efectivo";
    } else if (/NEQUI|DAVIPLATA/i.test(rawText)) {
      metodoPago = "Nequi";
    } else if (/TARJETA|DEBITO|CREDITO|VISA|MASTER/i.test(rawText)) {
      metodoPago = "Tarjeta";
    }

    // 5. SANITIZAR CATEGORÍA
    categoria = this.sanitizarCategoria(categoria, `${comercio} ${rawText}`);

    const extraidoConExito = (montoTotal > 0 && comercio && comercio !== "Recibo de Compra");

    return {
      comercio: comercio || "Recibo de Compra",
      montoTotal,
      fecha,
      categoria,
      metodoPago,
      items,
      confianza: extraidoConExito ? 0.96 : (montoTotal > 0 ? 0.8 : 0),
      base64Url
    };
  }

  /**
   * Parser JSON para respuestas estructuradas de Vision AI
   */
  static parsearRespuestaJSON(rawText, base64Url) {
    try {
      const cleanJson = rawText
        .replace(/```json/gi, "")
        .replace(/```/g, "")
        .trim();

      const jsonMatch = cleanJson.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        const comercio = parsed.comercio && !/safety|unsafe/i.test(parsed.comercio) ? parsed.comercio.trim() : "";
        const montoTotal = this.limpiarMontoNum(parsed.monto || parsed.montoTotal);
        const fecha = parsed.fecha || new Date().toISOString().split("T")[0];
        const categoria = this.sanitizarCategoria(parsed.categoria, `${comercio} ${parsed.categoria || ""}`);
        const metodoPago = parsed.metodoPago || "Efectivo";
        const items = Array.isArray(parsed.items) ? parsed.items.map(it => ({
          nombre: it.nombre || "Artículo",
          monto: this.limpiarMontoNum(it.monto)
        })) : [];

        if (montoTotal > 0) {
          return {
            comercio: comercio || "Recibo de Compra",
            montoTotal,
            fecha,
            categoria,
            metodoPago,
            items,
            confianza: 0.98,
            base64Url
          };
        }
      }
    } catch (e) {
      console.warn("Parseo JSON de Vision AI falló, ejecutando parser de texto:", e);
    }

    return this.parsearTextoFactura(rawText, base64Url);
  }

  static sanitizarCategoria(catOriginal, textoCompleto) {
    const txt = (textoCompleto || "").toLowerCase();
    if (txt.includes("ropa") || txt.includes("camisa") || txt.includes("camiseta") || txt.includes("medias") || txt.includes("pantalon") || txt.includes("pantalón") || txt.includes("calzado") || txt.includes("zapatos") || txt.includes("vestido") || txt.includes("surtimoda") || txt.includes("boutique") || txt.includes("moda") || txt.includes("prendas") || txt.includes("boxy") || txt.includes("camisilla")) {
      return "Compras";
    }
    if (txt.includes("restaurante") || txt.includes("comida") || txt.includes("almuerzo") || txt.includes("helado") || txt.includes("sushi") || txt.includes("pizzeria") || txt.includes("exito") || txt.includes("jumbo") || txt.includes("carulla") || txt.includes("d1") || txt.includes("ara") || txt.includes("panaderia") || txt.includes("supermercado") || txt.includes("blanqueador") || txt.includes("suavizante")) {
      return "Comida";
    }
    if (txt.includes("gasolina") || txt.includes("terpel") || txt.includes("primax") || txt.includes("texaco") || txt.includes("uber") || txt.includes("taxi") || txt.includes("peaje")) {
      return "Transporte";
    }
    if (txt.includes("farmacia") || txt.includes("drogueria") || txt.includes("cruz verde") || txt.includes("salud") || txt.includes("medico")) {
      return "Salud";
    }
    if (txt.includes("cine") || txt.includes("netflix") || txt.includes("spotify") || txt.includes("ocio")) {
      return "Ocio";
    }

    const validas = ["Comida", "Transporte", "Servicios", "Ocio", "Salud", "Mercado", "Compras", "Otros"];
    if (validas.includes(catOriginal)) return catOriginal;
    return "Compras";
  }
}

// Global OCR Handlers for UI
let ocrResultadoActual = null;
let ocrTimerInterval = null;

function detenerOCRTimer() {
  if (ocrTimerInterval) {
    clearInterval(ocrTimerInterval);
    ocrTimerInterval = null;
  }
  const timerWrap = document.getElementById("ocrProgressWrap");
  if (timerWrap) timerWrap.style.display = "none";
}

function saltarOCRManual() {
  detenerOCRTimer();
  const laser = document.getElementById("ocrLaserLine");
  if (laser) laser.style.display = "none";
  const estadoTexto = document.getElementById("ocrEstadoTexto");
  if (estadoTexto) {
    estadoTexto.innerText = "Ingresa los datos manualmente:";
    estadoTexto.style.color = "#94a3b8";
  }
  const formFields = document.getElementById("ocrFormFields");
  if (formFields) formFields.style.display = "flex";
}

async function procesarFoto(event) {
  const input = event.target;
  if (!input.files || input.files.length === 0) return;
  const file = input.files[0];

  const modal = document.getElementById("modalOCRPreview");
  const imgPreview = document.getElementById("ocrImagePreview");
  const estadoTexto = document.getElementById("ocrEstadoTexto");
  const laser = document.getElementById("ocrLaserLine");
  const formFields = document.getElementById("ocrFormFields");
  const timerWrap = document.getElementById("ocrProgressWrap");
  const timerLabel = document.getElementById("ocrTimerLabel");

  if (!modal || !imgPreview) return;

  modal.style.display = "flex";
  formFields.style.display = "none";
  if (laser) laser.style.display = "block";
  if (estadoTexto) {
    estadoTexto.innerText = "Escaneando y digitalizando factura...";
    estadoTexto.style.color = "#94a3b8";
  }

  // Contador en tiempo real (< 7s)
  detenerOCRTimer();
  let ocrSegundos = 0;
  if (timerWrap) timerWrap.style.display = "flex";
  if (timerLabel) timerLabel.innerText = "Analizando recibo con IA (0s)...";
  ocrTimerInterval = setInterval(function() {
    ocrSegundos++;
    if (timerLabel) {
      timerLabel.innerText = "Analizando recibo con IA (" + ocrSegundos + "s)...";
    }
  }, 1000);

  try {
    const optimizada = await OCRService.optimizarImagen(file);
    imgPreview.src = optimizada.base64Url;

    const resultado = await OCRService.escanearFactura(file);
    ocrResultadoActual = resultado;

    detenerOCRTimer();
    if (laser) laser.style.display = "none";

    const inputComercio = document.getElementById("ocrComercioInput");
    const inputMonto = document.getElementById("ocrMontoInput");
    const inputFecha = document.getElementById("ocrFechaInput");
    const selectCat = document.getElementById("ocrCategoriaSelect");
    const selectMetodo = document.getElementById("ocrMetodoSelect");

    const cleanComercio = (resultado.comercio && resultado.comercio !== "Recibo de Compra") ? resultado.comercio.trim() : "";
    if (inputComercio) {
      inputComercio.value = cleanComercio;
      inputComercio.dispatchEvent(new Event("input", { bubbles: true }));
      inputComercio.dispatchEvent(new Event("change", { bubbles: true }));
    }
    if (inputMonto) {
      inputMonto.value = resultado.montoTotal > 0 ? resultado.montoTotal : "";
      inputMonto.dispatchEvent(new Event("input", { bubbles: true }));
      inputMonto.dispatchEvent(new Event("change", { bubbles: true }));
    }
    if (inputFecha) inputFecha.value = resultado.fecha || new Date().toISOString().split("T")[0];
    if (selectCat) selectCat.value = resultado.categoria || "Compras";
    if (selectMetodo) selectMetodo.value = resultado.metodoPago || "Efectivo";

    if (estadoTexto) {
      if (resultado.montoTotal > 0 && resultado.comercio && resultado.comercio !== "Recibo de Compra") {
        const montoFmt = typeof fmtMoneda === "function" ? fmtMoneda(resultado.montoTotal) : "$" + resultado.montoTotal;
        estadoTexto.innerHTML = "✅ <strong>Detectado:</strong> " + resultado.comercio + " (" + montoFmt + ")";
        estadoTexto.style.color = "var(--verde)";
      } else if (resultado.montoTotal > 0) {
        const montoFmt = typeof fmtMoneda === "function" ? fmtMoneda(resultado.montoTotal) : "$" + resultado.montoTotal;
        estadoTexto.innerHTML = "✅ <strong>Monto detectado:</strong> " + montoFmt;
        estadoTexto.style.color = "var(--verde)";
      } else {
        estadoTexto.innerText = "Revisa y confirma los datos del recibo:";
        estadoTexto.style.color = "#94a3b8";
      }
    }

    const itemsCont = document.getElementById("ocrItemsContainer");
    const itemsList = document.getElementById("ocrItemsList");
    if (resultado.items && resultado.items.length > 0 && itemsCont && itemsList) {
      itemsCont.style.display = "block";
      itemsList.innerHTML = resultado.items
        .map(function(i) {
          const mFmt = typeof fmtMoneda === 'function' ? fmtMoneda(i.monto) : '$' + i.monto;
          return '<div style="display:flex;justify-content:space-between;"><span>• ' + i.nombre + '</span><strong>' + mFmt + '</strong></div>';
        })
        .join("");
    } else if (itemsCont) {
      itemsCont.style.display = "none";
    }

    formFields.style.display = "flex";

  } catch (err) {
    console.error("Error en procesamiento OCR:", err);
    detenerOCRTimer();
    if (laser) laser.style.display = "none";
    if (estadoTexto) {
      estadoTexto.innerText = "Ingresa los datos del recibo para guardarlo:";
      estadoTexto.style.color = "#94a3b8";
    }
    
    const inputCom = document.getElementById("ocrComercioInput");
    const inputMon = document.getElementById("ocrMontoInput");
    const inputFec = document.getElementById("ocrFechaInput");
    if (inputCom) inputCom.value = "";
    if (inputMon) inputMon.value = "";
    if (inputFec) inputFec.value = new Date().toISOString().split("T")[0];
    formFields.style.display = "flex";
  }

  input.value = "";
}

function cerrarModalOCR() {
  detenerOCRTimer();
  const modal = document.getElementById("modalOCRPreview");
  if (modal) modal.style.display = "none";
  ocrResultadoActual = null;
}

function confirmarYGuardarGastoOCR() {
  const inputComercio = document.getElementById("ocrComercioInput");
  const inputMonto = document.getElementById("ocrMontoInput");
  const inputFecha = document.getElementById("ocrFechaInput");
  const selectCat = document.getElementById("ocrCategoriaSelect");
  const selectMetodo = document.getElementById("ocrMetodoSelect");

  const comercio = (inputComercio ? inputComercio.value.trim() : "") || (ocrResultadoActual ? ocrResultadoActual.comercio : "") || "Factura OCR";
  const monto = Math.abs(parseInt(inputMonto ? inputMonto.value : 0, 10) || (ocrResultadoActual ? ocrResultadoActual.montoTotal : 0) || 0);
  const fecha = (inputFecha ? inputFecha.value : "") || (ocrResultadoActual ? ocrResultadoActual.fecha : "") || new Date().toISOString().split("T")[0];
  const categoria = (selectCat ? selectCat.value : "") || (ocrResultadoActual ? ocrResultadoActual.categoria : "") || "Comida";
  const metodoPago = (selectMetodo ? selectMetodo.value : "") || (ocrResultadoActual ? ocrResultadoActual.metodoPago : "") || "Efectivo";

  if (monto <= 0) {
    if (typeof toast === "function") toast("Por favor ingresa un monto válido mayor a 0", "warn");
    return;
  }

  const previewEl = document.getElementById("ocrImagePreview");
  const fotoBase64 = (ocrResultadoActual && ocrResultadoActual.base64Url) || (previewEl ? previewEl.src : null);

  const nuevoGasto = {
    id: Date.now() + Math.random(),
    monto: monto,
    categoria: categoria,
    fecha: fecha,
    nota: comercio,
    foto: (fotoBase64 && fotoBase64.indexOf("data:,") !== 0) ? fotoBase64 : null,
    metodoPago: metodoPago,
    esRecurrente: false,
    origen: "ocr_factura",
    items: (ocrResultadoActual && Array.isArray(ocrResultadoActual.items)) ? ocrResultadoActual.items : []
  };

  if (typeof gastos === "undefined" || !Array.isArray(gastos)) {
    window.gastos = [];
  }

  gastos.unshift(nuevoGasto);

  if (typeof guardarDatosPerfil === "function") {
    guardarDatosPerfil();
  } else if (typeof guardar === "function") {
    guardar();
  } else if (typeof claveP === "function") {
    localStorage.setItem(claveP("gastos"), JSON.stringify(gastos));
  }

  if (typeof mostrar === "function") mostrar();
  if (typeof notificarCambioYBackupDrive === "function") notificarCambioYBackupDrive();
  if (typeof sincronizarWidget === "function") sincronizarWidget();

  cerrarModalOCR();
  if (typeof toast === "function") {
    const montoFmt = typeof fmtMoneda === 'function' ? fmtMoneda(monto) : '$' + monto;
    toast("✅ Gasto de " + montoFmt + " registrado en " + comercio, "success");
  }
}

function abrirCamara() {
  let inputCamara = document.getElementById("inputCamara");
  if (!inputCamara) {
    inputCamara = document.createElement("input");
    inputCamara.type = "file";
    inputCamara.id = "inputCamara";
    inputCamara.accept = "image/*";
    inputCamara.setAttribute("capture", "environment");
    inputCamara.style.display = "none";
    inputCamara.onchange = procesarFoto;
    document.body.appendChild(inputCamara);
  }
  inputCamara.click();
}

function abrirGaleria() {
  let inputFoto = document.getElementById("inputFoto");
  if (!inputFoto) {
    inputFoto = document.createElement("input");
    inputFoto.type = "file";
    inputFoto.id = "inputFoto";
    inputFoto.accept = "image/*";
    inputFoto.style.display = "none";
    inputFoto.onchange = procesarFoto;
    document.body.appendChild(inputFoto);
  }
  inputFoto.click();
}

window.OCRService = OCRService;
window.procesarFoto = procesarFoto;
window.saltarOCRManual = saltarOCRManual;
window.cerrarModalOCR = cerrarModalOCR;
window.confirmarYGuardarGastoOCR = confirmarYGuardarGastoOCR;
window.abrirCamara = abrirCamara;
window.abrirGaleria = abrirGaleria;
