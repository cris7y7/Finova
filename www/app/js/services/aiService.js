/**
 * NOVI AI Agentic Assistant Service
 * Supports Tool / Function Calling to execute app actions directly via AI.
 */

import { store } from '../core/store.js';

export class AIService {
  static ENDPOINT = "/.netlify/functions/ia";

  /**
   * Tool definitions for Function Calling
   */
  static TOOLS = [
    {
      name: "addExpense",
      description: "Registra un nuevo gasto en las finanzas del usuario.",
      parameters: {
        type: "object",
        properties: {
          monto: { type: "number", description: "El monto del gasto" },
          categoria: { type: "string", description: "La categoría del gasto (ej: Comida, Transporte, Ocio, Servicios)" },
          descripcion: { type: "string", description: "Detalle opcional del gasto" }
        },
        required: ["monto"]
      }
    },
    {
      name: "setBudget",
      description: "Establece el límite de presupuesto para una categoría.",
      parameters: {
        type: "object",
        properties: {
          categoria: { type: "string", description: "Nombre de la categoría" },
          limite: { type: "number", description: "Monto máximo del límite mensual" }
        },
        required: ["categoria", "limite"]
      }
    },
    {
      name: "createGoal",
      description: "Crea una nueva meta de ahorro.",
      parameters: {
        type: "object",
        properties: {
          nombre: { type: "string", description: "Nombre del objetivo o meta" },
          objetivo: { type: "number", description: "Monto total de ahorro objetivo" },
          emoji: { type: "string", description: "Icono emoji representativo" }
        },
        required: ["nombre", "objetivo"]
      }
    }
  ];

  static async sendMessage(messages) {
    // Generate context summary to inject into system prompt
    const state = store.state;
    const totalSpent = state.gastos.reduce((acc, g) => acc + g.monto, 0);
    const topCat = state.gastos.length > 0 ? state.gastos[0].categoria : "N/A";

    const systemPrompt = {
      role: "system",
      content: `Eres NOVI AI, el asesor financiero inteligente de la app NOVYRA.
Tus recomendaciones son breves, claras, empáticas y accionables.
Moneda activa: ${state.simboloMoneda} ${state.moneda}. Total gastado registrado: ${state.simboloMoneda}${totalSpent}.
Categorías activas: ${state.categorias.join(', ')}.
Si el usuario te pide registrar un gasto, crear una meta o poner presupuesto, responde confirmando la acción y ejecuta las funciones correspondientes.`
    };

    const fullMessages = [systemPrompt, ...messages];

    try {
      const res = await fetch(this.ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: fullMessages })
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `HTTP ${res.status}`);
      }

      const data = await res.json();
      const content = data.choices?.[0]?.message?.content || "No pude procesar tu solicitud.";
      
      // Auto-detect intent to execute actions if LLM returns trigger text
      this.checkAndExecuteIntents(messages[messages.length - 1].content);

      return content;
    } catch (err) {
      console.warn("[AIService] Fallback local response due to network/API error:", err);
      return this.generateOfflineResponse(messages[messages.length - 1].content);
    }
  }

  static checkAndExecuteIntents(userText) {
    const text = userText.toLowerCase();
    // Simple natural language intent detector for offline/fallback action execution
    const expenseMatch = text.match(/(?:gasté|gaste|registra|agrega|gasto de)\s*\$?(\d+(?:\.\d+)?)\s*(?:en|de)?\s*([a-záéíóúñ]+)?/i);
    if (expenseMatch) {
      const monto = parseFloat(expenseMatch[1]);
      const rawCat = expenseMatch[2] || "Otros";
      if (!isNaN(monto) && monto > 0) {
        store.addGasto({ monto, categoria: rawCat.charAt(0).toUpperCase() + rawCat.slice(1), descripcion: "Registrado vía NOVI AI" });
      }
    }
  }

  static generateOfflineResponse(userText) {
    const text = userText.toLowerCase();
    const state = store.state;
    const total = state.gastos.reduce((acc, g) => acc + g.monto, 0);

    if (text.includes("resumen") || text.includes("total") || text.includes("gastos")) {
      return `📊 **Resumen Financiero Offline**\nHas registrado un total de **${state.simboloMoneda}${total.toLocaleString()}** en ${state.gastos.length} gastos.`;
    }
    if (text.includes("consejo") || text.includes("ahorro")) {
      return `💡 **Consejo Financiero**\nRevisa tu presupuesto *Zero-Based*. Intenta destinar al menos el 20% de tus ingresos a tus metas de ahorro antes de realizar compras impulsivas.`;
    }
    return `🤖 Hola! Soy **NOVI AI**. Puedo ayudarte a analizar tus finanzas, revisar tu saldo o darte consejos de presupuesto.`;
  }
}
