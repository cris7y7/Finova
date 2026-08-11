/**
 * NOVYRA Savings Goals Feature
 */

import { store } from '../core/store.js';
import { t } from '../core/i18n.js';
import { showToast } from '../ui/toast.js';

export function renderGoals(container) {
  const state = store.state;

  function renderGoalsList() {
    const listEl = container.querySelector("#goalsList");
    if (!listEl) return;

    if (state.metas.length === 0) {
      listEl.innerHTML = `<p class="empty-hint">No tienes metas de ahorro configuradas.</p>`;
      return;
    }

    listEl.innerHTML = "";
    state.metas.forEach(g => {
      const porcentaje = Math.min(100, Math.round((g.actual / g.objetivo) * 100));
      const card = document.createElement("div");
      card.className = "goal-card";
      card.innerHTML = `
        <div class="flex-between">
          <div style="display:flex; align-items:center; gap:10px;">
            <span style="font-size:24px;">${g.emoji || '🎯'}</span>
            <div>
              <h4>${g.nombre}</h4>
              <span class="budget-sub-text">${porcentaje}% completado</span>
            </div>
          </div>
          <h3>${state.simboloMoneda}${g.actual.toLocaleString()} / ${state.simboloMoneda}${g.objetivo.toLocaleString()}</h3>
        </div>

        <div class="progress-bar-bg" style="margin-top:10px;">
          <div class="progress-bar-fill" style="width:${porcentaje}%;"></div>
        </div>

        <div style="margin-top:12px; display:flex; gap:8px;">
          <button class="btn-sm btn-primary btn-abonar-meta" data-id="${g.id}">💰 Abonar</button>
          <button class="btn-sm btn-outline btn-del-meta" data-id="${g.id}">🗑️ Borrar</button>
        </div>
      `;

      card.querySelector(".btn-abonar-meta").addEventListener("click", () => {
        const monto = prompt(`Monto a abonar a la meta "${g.nombre}":`);
        if (monto) {
          store.abonarMeta(g.id, monto);
          showToast("Ahorro agregado 🎯");
          renderGoals(container);
        }
      });

      card.querySelector(".btn-del-meta").addEventListener("click", () => {
        store.deleteGoal(g.id);
        showToast("Meta eliminada");
        renderGoals(container);
      });

      listEl.appendChild(card);
    });
  }

  container.innerHTML = `
    <div class="view-header">
      <h2>🎯 Metas de Ahorro</h2>
    </div>

    <div class="flex-between" style="margin-bottom:16px;">
      <h3>Tus Objetivos</h3>
      <button id="btnAddGoal" class="btn-sm btn-primary">+ Nueva Meta</button>
    </div>

    <div id="goalsList" class="goals-list"></div>
  `;

  container.querySelector("#btnAddGoal").addEventListener("click", () => {
    const nombre = prompt("Nombre de tu meta (ej: Viaje, Auto, Fondo de Emergencia):");
    if (!nombre) return;
    const objetivo = prompt("Monto total que deseas ahorrar:");
    if (!objetivo) return;
    const emoji = prompt("Emoji para tu meta:", "🎯") || "🎯";

    store.addGoal({ nombre, objetivo, emoji });
    showToast("Meta creada 🎯");
    renderGoals(container);
  });

  renderGoalsList();
}
