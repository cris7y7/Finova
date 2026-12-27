let workingModelCache = null;

function corsHeaders(event) {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS"
  };
}

function json(statusCode, event, body) {
  return {
    statusCode,
    headers: {
      ...corsHeaders(event),
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  };
}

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

exports.handler = async function(event, context) {
  const headers = corsHeaders(event);

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 200, headers, body: "" };
  }

  if (event.httpMethod !== "POST") {
    return json(405, event, { error: "Method Not Allowed" });
  }

  const GROQ_API_KEY = process.env.GROQ_API_KEY;
  const OPENROUTER_API_KEY = (process.env.OPENROUTER_API_KEY || "").trim().replace(/^["']|["']$/g, "");
  const geminiKeys = obtenerGeminiKeys();

  if (!GROQ_API_KEY && !OPENROUTER_API_KEY && geminiKeys.length === 0) {
    return json(500, event, { error: "Faltan las API Keys de IA. Por favor agrega OPENROUTER_API_KEY, GROQ_API_KEY o GEMINI_API_KEY." });
  }

  try {
    const body = JSON.parse(event.body || "{}");
    const esVision = body.vision === true;

    if (!validarMessages(body.messages)) {
      return json(400, event, { error: "Payload de mensajes inválido" });
    }

    if (esVision) {
      if (OPENROUTER_API_KEY) {
        try {
          const openRouterModels = [
            "openrouter/free",
            "google/gemini-2.0-flash-exp:free",
            "meta-llama/llama-3.2-11b-vision-instruct:free",
            "qwen/qwen-2-vl-7b-instruct:free"
          ];

          let lastOrErr = "";

          for (const orModel of openRouterModels) {
            const orRes = await fetch("https://openrouter.ai/api/v1/chat/completions", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
                "HTTP-Referer": (event.headers && (event.headers.referer || event.headers.Referer)) || "https://novyra.vercel.app",
                "X-Title": "NOVYRA App"
              },
              body: JSON.stringify({
                model: orModel,
                messages: body.messages,
                max_tokens: 1500,
                temperature: 0.2
              })
            });

            const orData = await orRes.json();
            if (orRes.ok) {
              return json(200, event, orData);
            } else {
              lastOrErr = orData.error?.message || `HTTP ${orRes.status}`;
              console.warn(`OpenRouter ${orModel} error (${orRes.status}):`, lastOrErr);
            }
          }

          if (lastOrErr) {
            return json(400, event, { error: `OpenRouter Error: ${lastOrErr}` });
          }
        } catch(errOR) {
          return json(500, event, { error: `Error en OpenRouter: ${errOR.message}` });
        }
      }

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
            const base64Data = base64Url.split(",")[1];

            let lastErrText = "";
            let isQuotaErr = false;

            const modelsToTry = workingModelCache
              ? [workingModelCache]
              : ["gemini-2.0-flash", "gemini-1.5-flash", "gemini-1.5-flash-8b"];

            for (const key of geminiKeys) {
              for (const model of modelsToTry) {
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

                const geminiData = await geminiRes.json();

                if (geminiRes.ok) {
                  const textOut = geminiData.candidates?.[0]?.content?.parts?.[0]?.text || "";
                  if (textOut) {
                    workingModelCache = model;
                    return json(200, event, {
                      choices: [{ message: { content: textOut } }]
                    });
                  }
                } else {
                  lastErrText = geminiData.error?.message || `HTTP ${geminiRes.status}`;
                  if (geminiRes.status === 429 || lastErrText.toLowerCase().includes("quota") || lastErrText.toLowerCase().includes("exceeded")) {
                    isQuotaErr = true;
                    break;
                  }
                }
              }
            }

            if (isQuotaErr) {
              return json(429, event, {
                error: "⏳ Límite de cuota alcanzado en Gemini. Agrega OPENROUTER_API_KEY o una 2da Gemini Key en Vercel."
              });
            }

            return json(400, event, { error: `Gemini Error: ${lastErrText}` });
          }
        } catch(errGemini) {
          return json(500, event, { error: `Error conectando con Gemini: ${errGemini.message}` });
        }
      }

      return json(400, event, { error: "El servicio de OCR requiere configurar la variable OPENROUTER_API_KEY o GEMINI_API_KEY." });
    }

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
            "HTTP-Referer": "https://novyra-eight.vercel.app",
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
        if (orRes.ok && textOut.trim()) return { ok: true, data };
        return { ok: false, status: orRes.status || 500, error: data.error?.message || "Respuesta vacía o lenta en OpenRouter" };
      } catch (eOr) {
        return { ok: false, status: 504, error: eOr.message || "Timeout en OpenRouter" };
      }
    };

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
          if (groqRes.ok && textOut.trim()) return { ok: true, data };
          lastStatus = groqRes.status || 500;
          lastErr = data.error?.message || `HTTP ${lastStatus}`;
          if (groqRes.status === 401 || groqRes.status === 429) break;
        } catch (eGroq) {
          lastErr = eGroq.message || String(eGroq);
        }
      }
      return { ok: false, status: lastStatus, error: lastErr };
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
      if (outcome.ok) return json(200, event, outcome.data);
      lastFailure = outcome;
    }

    if (lastFailure) {
      return json(lastFailure.status || 500, event, { error: lastFailure.error });
    }

    return json(500, event, { error: "No hay proveedor de IA disponible." });

  } catch(e) {
    return json(500, event, { error: e.message });
  }
};
