// ══════════════════════════════════════════
// NOVYRA AI ASSISTANT, PREDICTIVE ANALYSIS & CHAT
// ══════════════════════════════════════════

function obtenerIaProxyUrl() {
  const h = window.location.hostname;
  const p = window.location.protocol;
  if (p.startsWith("http") && (h.endsWith("vercel.app") || h.endsWith("netlify.app"))) {
    return "/api/ia";
  }
  return "https://novyranet.vercel.app/api/ia";
}

async function fetchIaProxy(payload) {
  let url = obtenerIaProxyUrl();
  try {
    let res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!res.ok && url !== "https://novyranet.vercel.app/api/ia") {
      url = "https://novyranet.vercel.app/api/ia";
      res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
    }
    return res;
  } catch (e) {
    if (url !== "https://novyranet.vercel.app/api/ia") {
      return await fetch("https://novyranet.vercel.app/api/ia", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
    }
    throw e;
  }
}

const IA_PROXY_URL = obtenerIaProxyUrl();
let iaChatHistorial = [];

function construirContextoFinanciero() {
  const ahora = new Date();

  const porMes = {};
  gastos.forEach(g => {
    const f = new Date(g.fecha);
    const k = `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, "0")}`;
    if (!porMes[k]) porMes[k] = { total: 0, porCat: {}, gastos: [] };
    porMes[k].total += g.monto;
    porMes[k].porCat[g.categoria] = (porMes[k].porCat[g.categoria] || 0) + g.monto;
    porMes[k].gastos.push(g);
  });

  const totalPorCat = {};
  gastos.forEach(g => { totalPorCat[g.categoria] = (totalPorCat[g.categoria] || 0) + g.monto; });
  const topCats = Object.entries(totalPorCat)
    .sort((a, b) => b[1] - a[1]).slice(0, 5)
    .map(([cat, total]) => `${cat}: ${fmtMoneda(total)}`);

  const mesActualKey = `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, "0")}`;
  const gastoMesActual = porMes[mesActualKey]?.total || 0;

  const deudas = typeof cargarDeudas === "function" ? cargarDeudas() : [];
  const totalDebo = deudas.filter(d => d.tipo === "debo" && !d.pagada).reduce((s, d) => s + d.monto, 0);
  const totalMeDeban = deudas.filter(d => d.tipo === "medeban" && !d.pagada).reduce((s, d) => s + d.monto, 0);

  return `
Eres un asesor financiero personal experto llamado NOVYRA AI. Analiza los datos financieros del usuario y da consejos prácticos, concretos y personalizados. Responde siempre en ${idioma === "es" ? "español" : "inglés"}.

DATOS FINANCIEROS DEL USUARIO:
- Moneda: ${moneda}
- Ingreso mensual: ${meta.ingreso ? fmtMoneda(meta.ingreso) : "No definido"}
- Meta de ahorro mensual: ${meta.ahorro ? fmtMoneda(meta.ahorro) : "No definida"}
- Gasto mes actual: ${fmtMoneda(gastoMesActual)}
- Total gastos históricos: ${fmtMoneda(gastos.reduce((s, g) => s + g.monto, 0))}
- Número total de gastos registrados: ${gastos.length}
- Racha de registro: ${typeof calcularRacha === "function" ? calcularRacha() : 0} días

TOP CATEGORÍAS HISTÓRICAS:
${topCats.join("\n")}

PRESUPUESTOS CONFIGURADOS:
${Object.entries(presupuesto).map(([cat, lim]) => `${cat}: límite ${fmtMoneda(lim)}`).join("\n") || "Ninguno"}

DEUDAS:
- Lo que debo: ${fmtMoneda(totalDebo)}
- Lo que me deben: ${fmtMoneda(totalMeDeban)}

GASTOS POR MES (últimos 6 meses):
${Object.keys(porMes).sort().slice(-6).map(k => `${k}: ${fmtMoneda(porMes[k].total)}`).join("\n")}

RECURRENTES MENSUALES:
${recurrentes.map(r => `${r.nombre}: ${fmtMoneda(r.monto)}`).join("\n") || "Ninguno"}
`.trim();
}

const IA_COOLDOWN = 10000;
let iaUltimaLlamada = 0;

async function llamarGemini(mensajes) {
  const ahora = Date.now();
  const espera = IA_COOLDOWN - (ahora - iaUltimaLlamada);
  if (espera > 0) {
    const segs = Math.ceil(espera / 1000);
    toast(idioma === "es"
      ? `⏳ Espera ${segs}s antes de la próxima consulta`
      : `⏳ Wait ${segs}s before next query`, "warn");
    return null;
  }

  iaUltimaLlamada = ahora;

  try {
    const res = await fetchIaProxy({ messages: mensajes });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || res.statusText);
    }

    const data = await res.json();
    return data.choices?.[0]?.message?.content || null;

  } catch (e) {
    console.error("IA error:", e);
    toast(`Error IA: ${e.message}`, "error");
    return null;
  }
}

async function generarAnalisisPredictivo() {
  const btn = document.getElementById("btnPredictivo");
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = `<span class="spinner"></span>${idioma === "es" ? "Analizando..." : "Analyzing..."}`;
  }

  const cont = document.getElementById("iaPredictivoContenido");
  if (cont) cont.innerHTML = `<div style="color:#7a8a99;font-style:italic;">🤖 ${idioma === "es" ? "Calculando predicciones..." : "Calculating predictions..."}</div>`;

  const ahora = new Date();
  let datosHistoricos = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(ahora.getFullYear(), ahora.getMonth() - i, 1);
    const mes = d.getMonth();
    const anio = d.getFullYear();
    const total = typeof getTotalMes === "function" ? getTotalMes(mes, anio) : 0;
    const porCat = {};
    gastos.forEach(g => {
      const f = new Date(g.fecha);
      if (f.getMonth() === mes && f.getFullYear() === anio) {
        porCat[g.categoria] = (porCat[g.categoria] || 0) + g.monto;
      }
    });
    datosHistoricos.push({
      mes: d.toLocaleDateString(T("locale"), { month: "long", year: "numeric" }),
      total,
      categorias: porCat
    });
  }

  const prompt = idioma === "es"
    ? `Eres un analista financiero experto. Analiza estos datos de gastos de los últimos 6 meses y genera un análisis predictivo:

${JSON.stringify(datosHistoricos, null, 2)}

Moneda: ${moneda}
Ingreso mensual: ${meta.ingreso ? fmtMoneda(meta.ingreso) : "No definido"}

Responde con este formato exacto usando markdown:

## 📈 Predicción próximo mes
[Monto estimado y razonamiento breve]

## 🏷️ Categorías en riesgo
[Categorías que podrían dispararse y por qué]

## 💡 Recomendaciones
[3 acciones concretas basadas en los patrones]

## 🎯 Meta alcanzable
[Si puede ahorrar algo el próximo mes y cuánto]

Sé específico con los números y muy conciso.`
    : `You are an expert financial analyst. Analyze these 6-month spending data and generate a predictive analysis:

${JSON.stringify(datosHistoricos, null, 2)}

Currency: ${moneda}
Monthly income: ${meta.ingreso ? fmtMoneda(meta.ingreso) : "Not defined"}

Respond with this exact format using markdown:

## 📈 Next month prediction
[Estimated amount and brief reasoning]

## 🏷️ Categories at risk
[Categories that might spike and why]

## 💡 Recommendations
[3 concrete actions based on patterns]

## 🎯 Achievable goal
[If they can save something next month and how much]

Be specific with numbers and very concise.`;

  const respuesta = await llamarGemini([{ role: "user", content: prompt }]);

  if (btn) {
    btn.disabled = false;
    btn.innerHTML = `<i data-lucide="brain" style="width:14px;height:14px;"></i> ${idioma === "es" ? "Actualizar predicción" : "Refresh prediction"}`;
    if (typeof lucide !== "undefined") lucide.createIcons();
  }

  if (!respuesta || !cont) return;

  cont.innerHTML = renderPrediccionIA(respuesta);
  if (typeof lucide !== "undefined") lucide.createIcons();
}

function renderPrediccionIA(texto) {
  const secciones = [];
  const bloques = texto.split(/^## /m).filter(b => b.trim());

  const iconos = {
    "📈": { icon: "trending-up", bg: "var(--verde-xs)", color: "var(--verde)" },
    "🏷️": { icon: "alert-triangle", bg: "rgba(232,155,58,.1)", color: "#e89b3a" },
    "💡": { icon: "lightbulb", bg: "var(--verde-xs)", color: "var(--verde)" },
    "🎯": { icon: "target", bg: "var(--verde-xs)", color: "var(--verde)" },
  };

  bloques.forEach(bloque => {
    const lineas = bloque.trim().split("\n");
    const titulo = lineas[0].trim();
    const cuerpo = lineas.slice(1).join("\n").trim();

    const emoji = Object.keys(iconos).find(e => titulo.includes(e));
    const cfg = iconos[emoji] || { icon: "sparkles", bg: "var(--verde-xs)", color: "var(--verde)" };
    const tituloLimpio = titulo.replace(/[📈🏷️💡🎯]/gu, "").trim();

    let htmlCuerpo = "";

    if (titulo.includes("💡") || titulo.includes("Rec") || titulo.includes("Recommendation")) {
      const items = cuerpo.split("\n").filter(l => l.trim());
      htmlCuerpo = items.map((item, i) => {
        const t = item.replace(/^\d+\.\s*/, "").replace(/\*\*(.*?)\*\*/g, "<strong style='color:var(--text);'>$1</strong>");
        return `<div style="display:flex;gap:10px;padding:6px 0;">
    <div style="width:20px;height:20px;border-radius:50%;background:var(--verde-xs);color:var(--verde);font-size:11px;font-weight:600;display:flex;align-items:center;justify-content:center;flex-shrink:0;margin-top:1px;">${i + 1}</div>
    <div style="font-size:13px;color:var(--text2);line-height:1.5;">${t}</div>
  </div>`;
      }).join("");

    } else if (titulo.includes("📈") || titulo.includes("Prediction") || titulo.includes("Predicción")) {
      const numMatch = cuerpo.match(/[\$\d][,.\d]*/);
      const num = numMatch ? numMatch[0] : null;
      const desc = cuerpo.replace(/\*\*(.*?)\*\*/g, "<strong style='color:var(--text);'>$1</strong>");
      htmlCuerpo = num
        ? `<div style="font-size:26px;font-weight:700;color:var(--verde);margin:4px 0;">${num}</div>
     <div style="font-size:13px;color:var(--text2);line-height:1.5;">${desc}</div>`
        : `<div style="font-size:13px;color:var(--text2);line-height:1.5;">${desc}</div>`;

    } else if (titulo.includes("🎯") || titulo.includes("Meta") || titulo.includes("Goal")) {
      const items = cuerpo.split("\n").filter(l => l.trim());
      htmlCuerpo = items.map(item => {
        const partes = item.replace(/^[-•]\s*/, "").split(":");
        const label = partes[0]?.trim() || "";
        const val = partes.slice(1).join(":").trim().replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
        return `<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-bottom:0.5px solid var(--border);">
    <span style="font-size:12px;color:var(--text2);">${label}</span>
    <span style="font-size:13px;font-weight:500;color:var(--text);">${val}</span>
  </div>`;
      }).join("");

    } else {
      const items = cuerpo.split("\n").filter(l => l.trim());
      htmlCuerpo = items.map(item => {
        const t = item.replace(/^[-•]\s*/, "").replace(/\*\*(.*?)\*\*/g, "<strong style='color:var(--text);'>$1</strong>");
        return `<div style="padding:6px 0;border-bottom:0.5px solid var(--border);font-size:13px;color:var(--text2);line-height:1.5;">${t}</div>`;
      }).join("");
    }

    secciones.push(`
<div style="background:var(--card);border:0.5px solid var(--border2);border-radius:var(--radius-sm);padding:14px 16px;margin-bottom:10px;">
  <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px;">
    <div style="width:28px;height:28px;border-radius:var(--radius-xs);background:${cfg.bg};display:flex;align-items:center;justify-content:center;flex-shrink:0;">
      <i data-lucide="${cfg.icon}" style="width:14px;height:14px;color:${cfg.color};"></i>
    </div>
    <span style="font-size:11px;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:0.06em;">${tituloLimpio}</span>
  </div>
  ${htmlCuerpo}
</div>
`);
  });

  return secciones.length > 0
    ? secciones.join("")
    : `<div style="font-size:13px;color:var(--text2);">${texto}</div>`;
}

async function generarReporteIA() {
  if (!gastos.length) {
    toast(idioma === "es" ? "No hay gastos para analizar" : "No expenses to analyze", "warn");
    return;
  }

  const btn = document.getElementById("btnReporteIA");
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = `<span class="spinner"></span>${idioma === "es" ? "Analizando..." : "Analyzing..."}`;
  }

  const cont = document.getElementById("iaReporteContenido");
  if (cont) cont.innerHTML = `<div class="ia-msg cargando">🤖 ${idioma === "es" ? "Analizando tus finanzas..." : "Analyzing your finances..."}</div>`;

  const contexto = construirContextoFinanciero();
  const prompt = idioma === "es"
    ? `${contexto}\n\nGenera un reporte financiero con EXACTAMENTE estas secciones, usando este formato sin variaciones:\n\n## 📊 Resumen general\n[contenido]\n\n## ✅ Lo que estás haciendo bien\n[contenido]\n\n## ⚠️ Áreas de mejora\n[contenido]\n\n## 💡 Recomendaciones\n[contenido]\n\n## 🎯 Meta para el próximo mes\n[contenido]\n\nSé específico con los números reales. No agregues texto antes del primer ##.`
    : `${contexto}\n\nGenerate a financial report with EXACTLY these sections, using this format without variations:\n\n## 📊 General summary\n[content]\n\n## ✅ What you're doing well\n[content]\n\n## ⚠️ Areas for improvement\n[content]\n\n## 💡 Recommendations\n[content]\n\n## 🎯 Goal for next month\n[content]\n\nBe specific with real numbers. Do not add text before the first ##.`;
  const respuesta = await llamarGemini([{ role: "user", content: prompt }]);

  if (btn) {
    btn.disabled = false;
    btn.innerHTML = `<span id="L-btnReporteIA">${idioma === "es" ? "🔄 Actualizar reporte" : "🔄 Refresh report"}</span>`;
  }

  if (!respuesta || !cont) return;

  cont.innerHTML = renderReporteIA(respuesta);
  if (typeof lucide !== "undefined") lucide.createIcons();
}

function renderReporteIA(texto) {
  const secciones = [];

  const config = {
    "📊": { icon: "bar-chart-2", bg: "rgba(99,179,237,.1)", color: "#63b3ed" },
    "✅": { icon: "check-circle", bg: "rgba(72,187,120,.1)", color: "#48bb78" },
    "⚠️": { icon: "alert-circle", bg: "rgba(237,137,54,.1)", color: "#ed8936" },
    "💡": { icon: "lightbulb", bg: "var(--verde-xs)", color: "var(--verde)" },
    "🎯": { icon: "target", bg: "rgba(159,122,234,.1)", color: "#9f7aea" },
  };

  const bloques = texto
    .split(/\n(?=#{1,3}\s|(?:#{1,3}\s*)?\d+\.\s*[📊✅⚠️💡🎯])/u)
    .filter(b => b.trim());

  bloques.forEach(bloque => {
    const lineas = bloque.trim().split("\n");
    const titulo = lineas[0].replace(/^#{1,3}\s*/, "").replace(/^\d+\.\s*/, "").trim();
    const cuerpo = lineas.slice(1).join("\n").trim();
    if (!cuerpo) return;

    const emoji = Object.keys(config).find(e => titulo.includes(e));
    if (!emoji) return;

    const cfg = config[emoji];
    const tituloLimpio = titulo.replace(/[📊✅⚠️💡🎯]/gu, "").trim();
    const items = cuerpo.split("\n").filter(l => l.trim());
    let htmlCuerpo = "";

    if (emoji === "📊") {
      htmlCuerpo = items.map(item => {
        const t = item.replace(/^[-•]\s*/, "").replace(/\*\*(.*?)\*\*/g, `<strong style="color:#63b3ed;">$1</strong>`);
        return `<div style="padding:7px 0;border-bottom:0.5px solid var(--border);font-size:13px;color:var(--text2);line-height:1.5;">${t}</div>`;
      }).join("");

    } else if (emoji === "✅") {
      htmlCuerpo = items.map(item => {
        const t = item.replace(/^[-•✅]\s*/, "").replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
        return `<div style="display:flex;gap:10px;padding:6px 0;align-items:flex-start;">
    <i data-lucide="check" style="width:14px;height:14px;color:#48bb78;flex-shrink:0;margin-top:2px;"></i>
    <span style="font-size:13px;color:var(--text2);line-height:1.5;">${t}</span>
  </div>`;
      }).join("");

    } else if (emoji === "⚠️") {
      htmlCuerpo = items.map(item => {
        const t = item.replace(/^[-•⚠️]\s*/, "").replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
        return `<div style="display:flex;gap:10px;padding:6px 0;align-items:flex-start;">
    <i data-lucide="arrow-right" style="width:14px;height:14px;color:#ed8936;flex-shrink:0;margin-top:2px;"></i>
    <span style="font-size:13px;color:var(--text2);line-height:1.5;">${t}</span>
  </div>`;
      }).join("");

    } else if (emoji === "💡") {
      let num = 0;
      htmlCuerpo = items.map(item => {
        const t = item.replace(/^\d+\.\s*/, "").replace(/^[-•]\s*/, "").replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
        if (!t.trim()) return "";
        num++;
        return `<div style="display:flex;gap:10px;padding:6px 0;align-items:flex-start;">
    <div style="width:20px;height:20px;border-radius:50%;background:var(--verde-xs);color:var(--verde);font-size:11px;font-weight:600;display:flex;align-items:center;justify-content:center;flex-shrink:0;margin-top:1px;">${num}</div>
    <span style="font-size:13px;color:var(--text2);line-height:1.5;">${t}</span>
  </div>`;
      }).join("");

    } else if (emoji === "🎯") {
      const textoMeta = cuerpo.replace(/\*\*(.*?)\*\*/g, `<strong style="color:#9f7aea;">$1</strong>`).replace(/\n/g, "<br>");
      htmlCuerpo = `<div style="border-left:3px solid #9f7aea;padding:10px 14px;background:rgba(159,122,234,.06);border-radius:0 8px 8px 0;font-size:13px;color:var(--text2);line-height:1.6;">${textoMeta}</div>`;
    }

    secciones.push(`
<div style="background:var(--card);border:0.5px solid var(--border2);border-radius:var(--radius-sm);padding:14px 16px;margin-bottom:10px;">
  <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px;">
    <div style="width:28px;height:28px;border-radius:var(--radius-xs);background:${cfg.bg};display:flex;align-items:center;justify-content:center;flex-shrink:0;">
      <i data-lucide="${cfg.icon}" style="width:14px;height:14px;color:${cfg.color};"></i>
    </div>
    <span style="font-size:12px;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:0.06em;">${tituloLimpio}</span>
  </div>
  ${htmlCuerpo}
</div>
`);
  });

  if (secciones.length === 0) {
    const html = texto
      .replace(/\*\*(.*?)\*\*/g, "<strong style='color:var(--text);'>$1</strong>")
      .replace(/^#{1,3}\s*(.+)$/gm, `<div style="font-size:13px;font-weight:600;color:var(--text);margin:14px 0 6px;">$1</div>`)
      .replace(/^[-•]\s*(.+)$/gm, `<div style="padding:4px 0 4px 10px;font-size:13px;color:var(--text2);">• $1</div>`)
      .replace(/\n\n/g, "<br>")
      .replace(/\n/g, "<br>");
    return `<div style="font-size:13px;color:var(--text2);line-height:1.6;">${html}</div>`;
  }

  return secciones.join("");
}

async function enviarMensajeIA() {
  const input = document.getElementById("iaChatInput");
  if (!input) return;
  const texto = input.value.trim();
  if (!texto) return;

  input.value = "";
  input.style.height = "44px";

  agregarMensajeChat("usuario", texto);

  const loadingId = "loading_" + Date.now();
  agregarMensajeChat("cargando", `🤖 ${idioma === "es" ? "Pensando..." : "Thinking..."}`, loadingId);

  if (iaChatHistorial.length === 0) {
    iaChatHistorial.push({
      role: "user",
      content: construirContextoFinanciero() + `\n\n${idioma === "es" ? "Entendido. Estoy listo para ayudarte con tus finanzas. ¿Qué quieres saber?" : "Got it. I'm ready to help with your finances. What would you like to know?"}`
    });
    iaChatHistorial.push({
      role: "assistant",
      content: idioma === "es"
        ? "¡Hola! Soy NOVYRA AI. He analizado tus datos financieros y estoy listo para ayudarte. ¿Qué quieres saber?"
        : "Hi! I'm NOVYRA AI. I've analyzed your financial data and I'm ready to help. What would you like to know?"
    });
  }

  iaChatHistorial.push({ role: "user", content: texto });

  const respuesta = await llamarGemini(iaChatHistorial);

  document.getElementById(loadingId)?.remove();

  if (respuesta) {
    iaChatHistorial.push({ role: "assistant", content: respuesta });
    agregarMensajeChat("asistente", respuesta);
  }

  const chat = document.getElementById("iaChat");
  if (chat) chat.scrollTop = chat.scrollHeight;
}

function agregarMensajeChat(tipo, texto, id) {
  const chat = document.getElementById("iaChat");
  if (!chat) return;
  const div = document.createElement("div");
  div.className = `ia-msg ${tipo}`;
  if (id) div.id = id;

  const html = texto
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\n/g, "<br>");

  div.innerHTML = html;
  chat.appendChild(div);
  chat.scrollTop = chat.scrollHeight;
}

async function enviarPromptIA(tipo = null) {
  if (tipo === "reporte") {
    await generarReporteIA();
    return;
  }
  const input = document.getElementById("iaPrompt");
  if (!input) return;
  const texto = input.value.trim();
  if (!texto) return;
  input.value = "";
  agregarMensajeChat("asistente", `<strong>${idioma === "es" ? "Consulta:" : "Query:"}</strong> ${texto}`);
  const loadingId = "loading_" + Date.now();
  agregarMensajeChat("cargando", `🤖 ${idioma === "es" ? "Pensando..." : "Thinking..."}`, loadingId);

  if (iaChatHistorial.length === 0) {
    iaChatHistorial.push({
      role: "user",
      content: construirContextoFinanciero() + `\n\n${idioma === "es" ? "Entendido. Estoy listo para ayudarte con tus finanzas. ¿Qué quieres saber?" : "Got it. I'm ready to help with your finances. What would you like to know?"}`
    });
  }
  iaChatHistorial.push({ role: "user", content: texto });
  const respuesta = await llamarGemini(iaChatHistorial);
  document.getElementById(loadingId)?.remove();
  if (respuesta) {
    iaChatHistorial.push({ role: "assistant", content: respuesta });
    agregarMensajeChat("asistente", respuesta);
  }
}

function toggleIAModal() {
  const modal = document.getElementById("modalIAFlotante");
  if (!modal) return;
  const vis = modal.style.display !== "none";
  modal.style.display = vis ? "none" : "block";
  if (!vis && typeof lucide !== "undefined") lucide.createIcons();
}

function iaTab2(tab) {
  ["reporte", "chat", "predictivo"].forEach(t => {
    const btn = document.getElementById("ia-tab-" + t + "2");
    const panel = document.getElementById("ia-panel-" + t + "2");
    if (btn) {
      const isSel = t === tab;
      btn.style.background = isSel ? "rgba(34,197,94,0.12)" : "transparent";
      btn.style.color = isSel ? "#22c55e" : "#7a8a99";
      btn.style.borderBottom = isSel ? "2px solid #22c55e" : "2px solid transparent";
    }
    if (panel) panel.style.display = t === tab ? "block" : "none";
  });
}

async function generarReporteIA2() {
  const cont = document.getElementById("iaReporteContenido2");
  if (cont) cont.innerHTML = `<div class="ia-msg cargando">🤖 ${idioma === "es" ? "Analizando tus finanzas..." : "Analyzing your finances..."}</div>`;
  const contexto = construirContextoFinanciero();
  const prompt = `${contexto}\n\nResumen breve de la situación financiera del usuario en 3 puntos clave con emojis.`;
  const respuesta = await llamarGemini([{ role: "user", content: prompt }]);
  if (cont && respuesta) {
    cont.innerHTML = respuesta.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>").replace(/\n/g, "<br>");
  }
}

function iaChatKeydown2(e) {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    enviarMensajeIA2();
  }
}

async function enviarMensajeIA2() {
  const input = document.getElementById("iaChatInput2");
  if (!input) return;
  const texto = input.value.trim();
  if (!texto) return;
  input.value = "";

  const chat = document.getElementById("iaChat2");
  if (chat) {
    const uDiv = document.createElement("div");
    uDiv.style.cssText = "padding:8px 12px;border-radius:10px;font-size:12px;background:rgba(34,197,94,0.15);color:#22c55e;align-self:flex-end;max-width:85%;";
    uDiv.innerText = texto;
    chat.appendChild(uDiv);
    chat.scrollTop = chat.scrollHeight;
  }

  const res = await llamarGemini([{ role: "user", content: construirContextoFinanciero() + "\n\nUsuario: " + texto }]);
  if (chat && res) {
    const aDiv = document.createElement("div");
    aDiv.style.cssText = "padding:8px 12px;border-radius:10px;font-size:12px;background:#161616;border:1px solid rgba(255,255,255,0.07);color:#a0adb8;align-self:flex-start;max-width:85%;";
    aDiv.innerHTML = res.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>").replace(/\n/g, "<br>");
    chat.appendChild(aDiv);
    chat.scrollTop = chat.scrollHeight;
  }
}

function limpiarHistorialChat() {
  iaChatHistorial = [];
  const chat1 = document.getElementById("iaChat");
  const chat2 = document.getElementById("iaChat2");
  if (chat1) chat1.innerHTML = "";
  if (chat2) chat2.innerHTML = `<div style="padding:8px 12px;border-radius:10px;font-size:12px;background:#161616;border:1px solid rgba(255,255,255,0.07);color:#a0adb8;align-self:flex-start;">🤖 ¡Hola! Soy FINO tu Asistente Virtual. ¿En qué te puedo ayudar con tus finanzas?</div>`;
  toast(idioma === "es" ? "Chat limpiado 🧹" : "Chat cleared 🧹");
}
