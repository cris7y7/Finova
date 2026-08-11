/**
 * NOVYRA NOVI AI Agentic Chat Interface
 */

import { AIService } from '../services/aiService.js';
import { t } from '../core/i18n.js';

export function renderAIChat(container) {
  const history = [
    { role: "assistant", content: "👋 ¡Hola! Soy **NOVI AI**, tu asesor financiero inteligente. ¿En qué te puedo ayudar hoy? Puedes pedirme analizar tus gastos o agregar una transacción." }
  ];

  function renderMessages() {
    const listEl = container.querySelector("#aiMessagesList");
    if (!listEl) return;

    listEl.innerHTML = "";
    history.forEach(m => {
      const msgDiv = document.createElement("div");
      msgDiv.className = `ai-msg ai-msg-${m.role}`;
      msgDiv.innerHTML = `
        <div class="msg-bubble">
          ${m.content.replace(/\n/g, '<br>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')}
        </div>
      `;
      listEl.appendChild(msgDiv);
    });

    listEl.scrollTop = listEl.scrollHeight;
  }

  container.innerHTML = `
    <div class="view-header">
      <h2>🤖 NOVI AI Asesor</h2>
    </div>

    <div class="ai-chat-container">
      <div id="aiMessagesList" class="ai-messages-list"></div>

      <div class="ai-input-box">
        <input type="text" id="aiInputText" class="form-input" placeholder="${t("iaPlaceholder")}">
        <button id="btnSendAI" class="btn-primary">Enviar</button>
      </div>
    </div>
  `;

  const inputEl = container.querySelector("#aiInputText");
  const sendBtn = container.querySelector("#btnSendAI");

  async function handleSend() {
    const text = inputEl.value.trim();
    if (!text) return;

    inputEl.value = "";
    history.push({ role: "user", content: text });
    renderMessages();

    // Show loading
    history.push({ role: "assistant", content: "⏳ *NOVI AI está pensando...*" });
    renderMessages();

    const responseText = await AIService.sendMessage(history.slice(0, -1));
    history.pop(); // Remove loading
    history.push({ role: "assistant", content: responseText });
    renderMessages();
  }

  sendBtn.addEventListener("click", handleSend);
  inputEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter") handleSend();
  });

  renderMessages();
}
