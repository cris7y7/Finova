/**
 * NOVYRA Expense Transactions & History Feature
 */

import { store } from '../core/store.js';
import { t } from '../core/i18n.js';
import { showToast } from '../ui/toast.js';

export function renderTransactions(container) {
  const state = store.state;
  let activeCategoryFilter = "all";

  function renderList() {
    const filtered = state.gastos.filter(g => {
      if (activeCategoryFilter !== "all" && g.categoria !== activeCategoryFilter) return false;
      return true;
    });

    const listEl = container.querySelector("#transactionsList");
    if (!listEl) return;

    if (filtered.length === 0) {
      listEl.innerHTML = `<p class="empty-hint">${t("sinGastosHistorial")}</p>`;
      return;
    }

    listEl.innerHTML = "";
    filtered.forEach(g => {
      const card = document.createElement("div");
      card.className = "transaction-card";
      card.innerHTML = `
        <div class="tx-left">
          <div class="tx-cat">${g.categoria}</div>
          <div class="tx-desc">${g.descripcion || 'Sin descripción'}</div>
          <div class="tx-date">${g.fecha} • ${g.metodoPago || 'Efectivo'}</div>
        </div>
        <div class="tx-right">
          <div class="tx-amount">-${state.simboloMoneda}${g.monto.toLocaleString()}</div>
          <button class="icon-btn btn-delete-tx" data-id="${g.id}">🗑️</button>
        </div>
      `;

      card.querySelector(".btn-delete-tx").addEventListener("click", (e) => {
        e.stopPropagation();
        store.deleteGasto(g.id);
        showToast(t("tGastoElim"), "warn");
        renderList();
      });

      listEl.appendChild(card);
    });
  }

  container.innerHTML = `
    <div class="view-header">
      <h2>${t("historialTitle")}</h2>
    </div>

    <!-- FILTER BAR -->
    <div class="filter-bar" style="margin-bottom:16px;">
      <select id="catFilterSelect" class="form-select">
        <option value="all">${t("filtroCat")}</option>
        ${state.categorias.map(c => `<option value="${c}">${c}</option>`).join("")}
      </select>
    </div>

    <!-- EXPENSE LIST -->
    <div id="transactionsList" class="transactions-list"></div>
  `;

  const filterSelect = container.querySelector("#catFilterSelect");
  if (filterSelect) {
    filterSelect.addEventListener("change", (e) => {
      activeCategoryFilter = e.target.value;
      renderList();
    });
  }

  renderList();
}
