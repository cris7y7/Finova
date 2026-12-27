let workingModelCache = null;

function validarMessages(messages) {
  if (!Array.isArray(messages) || messages.length < 1 || messages.length > 30) return false;

  return messages.every(message => {
    if (!message || typeof message !== "object") return false;
    if (!["system", "user", "assistant"].includes(message.role)) return false;
    if (typeof message.content === "string") {
      return message.content.length <= 8000;
    } else if (Array.isArray(message.content)) {
      return message.content.length > 0;
    }
    return false;
  });
}

function obtenerGeminiKeys() {
  const keysSet = new Set();
  for (const envKey of Object.keys(process.env)) {
    if (/gemini|google_api|google_key/i.test(envKey)) {
      const val = process.env[envKey];
      if (val && typeof val === "string") {
        val.split(",").map(k => k.trim().replace(/^["']|["']$/g, "")).filter(Boolean).forEach(k => keysSet.add(k));
      }
    }
  }
  return Array.from(keysSet);
}

function construirPayloadGeminiChat(messages, temperature) {
  const systemParts = [];
  const contents = [];

  for (const m of messages) {
    const text = typeof m.content === "string"
      ? m.content.trim()
      : Array.isArray(m.content)
        ? m.content.map(p => (p && typeof p.text === "string" ? p.text : "")).join("\n").trim()
        : "";
    if (!text) continue;

    if (m.role === "system") {
      systemParts.push(text);
      continue;
    }

    const geminiRole = m.role === "assistant" ? "model" : "user";
    const prev = contents[contents.length - 1];
    if (prev && prev.role === geminiRole) {
      prev.parts[0].text += "\n\n" + text;
    } else {
      contents.push({ role: geminiRole, parts: [{ text }] });
    }
  }

  if (contents.length === 0) {
    contents.push({ role: "user", parts: [{ text: "Hola" }] });
  } else if (contents[0].role !== "user") {
    contents.unshift({ role: "user", parts: [{ text: "Contexto de conversación previa." }] });
  }

  const payload = {
    contents,
    generationConfig: {
      temperature,
      maxOutputTokens: 1200
    }
  };
  if (systemParts.length > 0) {
    payload.system_instruction = {
      parts: [{ text: systemParts.join("\n\n") }]
    };
  }
  return payload;
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  const GROQ_API_KEY = process.env.GROQ_API_KEY;
  const OPENROUTER_API_KEY = (process.env.OPENROUTER_API_KEY || "").trim().replace(/^["']|["']$/g, "");
  const geminiKeys = obtenerGeminiKeys();

  if (!GROQ_API_KEY && !OPENROUTER_API_KEY && geminiKeys.length === 0) {
    return res.status(500).json({ error: "Faltan las API Keys de IA. Por favor agrega OPENROUTER_API_KEY, GROQ_API_KEY o GEMINI_API_KEY en las variables de entorno." });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    const esVision = body.vision === true;

    if (!validarMessages(body.messages)) {
      return res.status(400).json({ error: "Payload de mensajes inválido" });
    }

    // 1. Si es Visión / OCR (foto de factura)
    if (esVision) {
      // 1.A. Probar con Gemini API directo si hay Gemini Keys (Más preciso y rápido)
      if (geminiKeys.length > 0) {
        try {
          const userMsg = body.messages.find(m => m.role === "user");
          let base64Url = "";
          let promptText = "";

          if (Array.isArray(userMsg?.content)) {
            const imgPart = userMsg.content.find(c => c.type === "image_url");
            const textPart = userMsg.content.find(c => c.type === "text");
            base64Url = imgPart?.image_url?.url || "";
            promptText = textPart?.text || "";
          }

          if (base64Url && promptText) {
            const mimeType = base64Url.split(";")[0].split(":")[1] || "image/jpeg";
            const base64Data = base64Url.includes(",") ? base64Url.split(",")[1] : base64Url;

            const modelsToTry = ["gemini-2.0-flash", "gemini-2.0-flash-lite-preview-02-05", "gemini-1.5-flash", "gemini-1.5-flash-8b"];

            for (const key of geminiKeys) {
              for (const model of modelsToTry) {
                try {
                  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;
                  const geminiRes = await fetch(url, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      contents: [{
                        parts: [
                          { inline_data: { mime_type: mimeType, data: base64Data } },
                          { text: promptText }
                        ]
                      }]
                    })
                  });

                  if (geminiRes.ok) {
                    const geminiData = await geminiRes.json();
                    const textOut = geminiData.candidates?.[0]?.content?.parts?.[0]?.text || "";
                    if (textOut && !textOut.toLowerCase().includes("safety") && !textOut.toLowerCase().includes("unsafe")) {
                      return res.status(200).json({
                        choices: [{ message: { content: textOut } }]
                      });
                    }
                  }
                } catch (eMod) {
                  console.warn(`Error probando ${model}:`, eMod.message);
                }
              }
            }
          }
        } catch (errGemini) {
          console.warn("Gemini Direct API error:", errGemini.message);
        }
      }

      // 1.B. Groq Vision
      if (GROQ_API_KEY) {
        const groqModels = ["llama-3.2-90b-vision-preview", "llama-3.2-11b-vision-preview"];
        for (const gMod of groqModels) {
          try {
            const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${GROQ_API_KEY}`
              },
              body: JSON.stringify({
                model: gMod,
                messages: body.messages,
                max_tokens: 1500,
                temperature: 0.1
              })
            });

            if (groqRes.ok) {
              const groqData = await groqRes.json();
              const textOut = groqData.choices?.[0]?.message?.content || "";
              if (textOut && !textOut.toLowerCase().includes("safety") && !textOut.toLowerCase().includes("unsafe")) {
                return res.status(200).json(groqData);
              }
            }
          } catch (errGroq) {
            console.warn(`Groq Vision ${gMod} error:`, errGroq.message);
          }
        }
      }

      // 1.C. OpenRouter fallback con modelos de Vision reales
      if (OPENROUTER_API_KEY) {
        try {
          const openRouterModels = [
            "google/gemini-2.0-flash-exp:free",
            "google/gemini-2.0-flash-001",
            "google/gemini-2.0-flash-lite-preview-02-05:free",
            "google/gemini-flash-1.5-exp:free",
            "qwen/qwen-2.5-vl-72b-instruct:free",
            "mistralai/pixtral-12b:free",
            "meta-llama/llama-3.2-11b-vision-instruct:free",
            "openrouter/auto"
          ];

          let lastOrErr = "";

          for (const orModel of openRouterModels) {
            try {
              const orRes = await fetch("https://openrouter.ai/api/v1/chat/completions", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
                  "HTTP-Referer": req.headers.referer || "https://novyra.vercel.app",
                  "X-Title": "NOVYRA App"
                },
                body: JSON.stringify({
                  model: orModel,
                  messages: body.messages,
                  max_tokens: 1500,
                  temperature: 0.1
                })
              });

              const orData = await orRes.json();
              if (orRes.ok) {
                const textContent = orData.choices?.[0]?.message?.content || "";
                if (textContent && !textContent.toLowerCase().includes("safety unsafe") && !textContent.toLowerCase().includes("user safety")) {
                  return res.status(200).json(orData);
                }
              } else {
                lastOrErr = orData.error?.message || `HTTP ${orRes.status}`;
              }
            } catch (eOrSingle) {
              console.warn(`Error probando modelo OR ${orModel}:`, eOrSingle.message);
            }
          }

          if (lastOrErr) {
            return res.status(400).json({ error: `OpenRouter Error: ${lastOrErr}` });
          }
        } catch(errOR) {
          return res.status(500).json({ error: `Error en OpenRouter: ${errOR.message}` });
        }
      }

      return res.status(500).json({ error: "No hay proveedor de visión disponible." });
    }

    // 2. Si es Chat o Reporte de Texto (Respetar proveedor configurado; prioridad rápida sin bloqueos >14s)
    const fetchUpstreamWithTimeout = async (url, options, ms) => {
      const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
      const timer = ctrl ? setTimeout(() => ctrl.abort(), ms) : null;
      try {
        return await fetch(url, Object.assign({}, options, { signal: ctrl ? ctrl.signal : undefined }));
      } finally {
        if (timer) clearTimeout(timer);
      }
    };

    const chatTemp = (typeof body.temperature === "number" && body.temperature >= 0 && body.temperature <= 1.5)
      ? body.temperature
      : 0.55;
    const preferredProvider = typeof body.provider === "string" ? body.provider.toLowerCase().trim() : "";
    const preferredGeminiModel = (typeof body.model === "string" && /^gemini-[a-z0-9.-]+$/i.test(body.model))
      ? body.model
      : "gemini-2.5-flash";

    const tryGroqChat = async () => {
      if (!GROQ_API_KEY) return null;
      const trimmedKey = GROQ_API_KEY.trim();
      const isOpenAiKey = trimmedKey.startsWith("sk-") && !trimmedKey.startsWith("gsk_");
      const endpoint = isOpenAiKey
        ? "https://api.openai.com/v1/chat/completions"
        : "https://api.groq.com/openai/v1/chat/completions";
      const modelsToTry = (preferredProvider === "groq" && typeof body.model === "string" && body.model.trim())
        ? [body.model.trim()]
        : isOpenAiKey
          ? ["gpt-4o-mini"]
          : ["meta-llama/llama-4-scout-17b-16e-instruct", "llama-3.3-70b-versatile", "llama-3.1-8b-instant"];

      let lastStatus = 500;
      let lastErr = "Error en Groq API";
      for (const gModel of modelsToTry) {
        try {
          const groqRes = await fetchUpstreamWithTimeout(endpoint, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${trimmedKey}`
            },
            body: JSON.stringify({
              model: gModel,
              messages: body.messages,
              max_tokens: 1200,
              temperature: chatTemp
            })
          }, 9000);
          const data = await groqRes.json().catch(() => ({}));
          const textOut = data?.choices?.[0]?.message?.content || "";
          if (groqRes.ok && textOut.trim()) {
            return { ok: true, data };
          }
          lastStatus = groqRes.status || 500;
          lastErr = data.error?.message || `HTTP ${lastStatus}`;
          if (groqRes.status === 401 || groqRes.status === 429) break;
        } catch (eGroq) {
          lastErr = eGroq.message || String(eGroq);
        }
      }
      return { ok: false, status: lastStatus, error: lastErr };
    };

    const tryOpenRouterChat = async () => {
      if (!OPENROUTER_API_KEY) return null;
      const orModel = (preferredProvider === "openrouter" && typeof body.model === "string" && body.model.trim())
        ? body.model.trim()
        : "openrouter/free";
      try {
        const orRes = await fetchUpstreamWithTimeout("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
            "HTTP-Referer": req.headers?.referer || "https://novyra-eight.vercel.app",
            "X-Title": "NOVYRA App"
          },
          body: JSON.stringify({
            model: orModel,
            messages: body.messages,
            max_tokens: 1600,
            temperature: chatTemp,
            reasoning: { effort: "low", exclude: true }
          })
        }, 12500);
        const data = await orRes.json().catch(() => ({}));
        const textOut = data?.choices?.[0]?.message?.content || "";
        if (orRes.ok && textOut.trim()) {
          return { ok: true, data };
        }
        return { ok: false, status: orRes.status || 500, error: data.error?.message || "Respuesta vacía o lenta en OpenRouter" };
      } catch (eOr) {
        return { ok: false, status: 504, error: eOr.message || "Timeout en OpenRouter" };
      }
    };

    const tryGeminiChat = async () => {
      if (geminiKeys.length === 0) return null;
      const geminiPayload = construirPayloadGeminiChat(body.messages, chatTemp);
      const modelsOrder = Array.from(new Set([
        ...(workingModelCache ? [workingModelCache] : []),
        preferredGeminiModel,
        "gemini-2.5-flash",
        "gemini-3.8-flash"
      ]));
      let lastStatus = 500;
      let lastMsg = "Error en Gemini API";

      for (const key of geminiKeys) {
        for (const model of modelsOrder) {
          try {
            const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;
            const reqPayload = model.startsWith("gemini-3")
              ? Object.assign({}, geminiPayload, {
                  generationConfig: Object.assign({}, geminiPayload.generationConfig, {
                    thinkingConfig: { thinkingBudget: 0 }
                  })
                })
              : geminiPayload;
            let geminiRes = await fetchUpstreamWithTimeout(url, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(reqPayload)
            }, 14000);
            // Si un modelo 3.x rechaza thinkingConfig con 400, reintentar limpio
            if (geminiRes.status === 400 && model.startsWith("gemini-3")) {
              geminiRes = await fetchUpstreamWithTimeout(url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(geminiPayload)
              }, 14000);
            }
            const geminiData = await geminiRes.json().catch(() => ({}));
            if (geminiRes.ok) {
              const parts = geminiData.candidates?.[0]?.content?.parts || [];
              const textOut = parts.filter(p => !p?.thought).map(p => p?.text || "").join("").trim()
                || parts.map(p => p?.text || "").join("").trim();
              if (textOut) {
                workingModelCache = model;
                return { ok: true, data: { choices: [{ message: { content: textOut } }] } };
              }
            } else {
              lastStatus = geminiRes.status;
              lastMsg = geminiData.error?.message || `HTTP ${geminiRes.status}`;
              if (geminiRes.status === 429 || geminiRes.status === 401 || geminiRes.status === 403) break;
            }
          } catch (errGem) {
            lastMsg = errGem.message || String(errGem);
          }
        }
      }
      return { ok: false, status: lastStatus, error: lastMsg };
    };

    const runnerMap = {
      gemini: tryGeminiChat,
      groq: tryGroqChat,
      openrouter: tryOpenRouterChat
    };
    const defaultOrder = ["gemini", "groq", "openrouter"];
    const providerOrder = runnerMap[preferredProvider]
      ? [preferredProvider, ...defaultOrder.filter(p => p !== preferredProvider)]
      : defaultOrder;

    let lastFailure = null;
    for (const prov of providerOrder) {
      const outcome = await runnerMap[prov]();
      if (!outcome) continue;
      if (outcome.ok) {
        return res.status(200).json(outcome.data);
      }
      lastFailure = outcome;
    }

    if (lastFailure) {
      return res.status(lastFailure.status || 500).json({ error: lastFailure.error });
    }

    return res.status(500).json({ error: "No hay proveedor de IA disponible." });

  } catch(e) {
    return res.status(500).json({ error: e.message });
  }
}
