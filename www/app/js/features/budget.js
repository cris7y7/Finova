/**
 * NOVYRA Zero-Based Budgeting & Envelope Limits Feature
 */

import { store } from '../core/store.js';
import { t } from '../core/i18n.js';
import { showToast } from '../ui/toast.js';

export function renderBudget(container) {
  const state = store.state;
  const zeroBased = store.getZeroBasedSummary();

  function renderCategoriesBudget() {
    const listEl = container.querySelector("#budgetCategoryList");
    if (!listEl) return;

    listEl.innerHTML = "";
    state.categorias.forEach(cat => {
      const limite = state.presupuesto[cat] || 0;
      const gastosCat = state.gastos.filter(g => g.categoria === cat).reduce((acc, g) => acc + g.monto, 0);
      const porcentaje = limite > 0 ? Math.min(100, Math.round((gastosCat / limite) * 100)) : 0;
      const esExcedido = limite > 0 && gastosCat > limite;

      const item = document.createElement("div");
      item.className = "budget-item-card";
      item.innerHTML = `
        <div class="flex-between" style="margin-bottom:8px;">
          <div>
            <strong>${cat}</strong>
            <span class="budget-sub-text">${state.simboloMoneda}${gastosCat.toLocaleString()} de ${limite > 0 ? state.simboloMoneda + limite.toLocaleString() : 'Sin límite'}</span>
          </div>
          <button class="btn-sm btn-outline btn-set-limit" data-cat="${cat}">Editar Límite</button>
        </div>

        <div class="progress-bar-bg">
          <div class="progress-bar-fill ${esExcedido ? 'fill-danger' : ''}" style="width: ${porcentaje}%;"></div>
        </div>
      `;

      item.querySelector(".btn-set-limit").addEventListener("click", () => {
        const inputVal = prompt(`Ingresa el límite mensual para ${cat}:`, limite || "");
        if (inputVal !== null) {
          store.setBudgetLimit(cat, inputVal);
          showToast(`Límite de ${cat} actualizado ✅`);
          renderBudget(container);
        }
      });

      listEl.appendChild(item);
    });
  }

  container.innerHTML = `
    <div class="view-header">
      <h2>${t("zeroBasedTitle")}</h2>
    </div>

    <!-- ZERO-BASED METRICS -->
    <div class="card-box" style="margin-bottom:20px; background: linear-gradient(135deg, rgba(30,168,78,0.1), rgba(14,158,142,0.1)); border: 1px solid rgba(30,168,78,0.3);">
      <p style="font-size:13px; color:var(--text2); margin-bottom:12px;">${t("zeroBasedDesc")}</p>

      <div class="cards-grid">
        <div>
          <span class="stat-label">${t("ingresosTotales")}</span>
          <h4>${state.simboloMoneda}${zeroBased.totalIngresos.toLocaleString()}</h4>
        </div>
        <div>
          <span class="stat-label">${t("presupuestadoTotal")}</span>
          <h4>${state.simboloMoneda}${zeroBased.totalPresupuestado.toLocaleString()}</h4>
        </div>
      </div>
    </div>

    <!-- CATEGORY LIMITS -->
    <h3>📂 Límites por Categoría</h3>
    <div id="budgetCategoryList" class="budget-list" style="margin-top:12px;"></div>
  `;

  renderCategoriesBudget();
}
