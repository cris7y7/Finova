/**
 * NOVYRA Debts Engine Feature (Avalanche vs Snowball)
 */

import { store } from '../core/store.js';
import { t } from '../core/i18n.js';
import { showToast } from '../ui/toast.js';

export function renderDebts(container) {
  const state = store.state;
  const payoffPlan = store.calculateDebtPayoffPlan();

  function renderDebtCards() {
    const listEl = container.querySelector("#debtsList");
    if (!listEl) return;

    if (state.deudas.length === 0) {
      listEl.innerHTML = `<p class="empty-hint">No tienes deudas registradas. ¡Excelente!</p>`;
      return;
    }

    listEl.innerHTML = "";
    state.deudas.forEach(d => {
      const card = document.createElement("div");
      card.className = "debt-card";
      card.innerHTML = `
        <div class="flex-between">
          <div>
            <h4>${d.nombre}</h4>
            <span class="badge">${d.esPropia ? 'Yo debo' : 'Me deben'}</span>
          </div>
          <h3 class="debt-amount">${state.simboloMoneda}${d.saldoPendiente.toLocaleString()}</h3>
        </div>
        <div class="debt-details">
          <span>Pago Mínimo: ${state.simboloMoneda}${d.pagoMinimo}</span>
          <span>Interés: ${d.tasaInteres}% Anual</span>
        </div>
        <div style="margin-top:12px; display:flex; gap:8px;">
          <button class="btn-sm btn-primary btn-abono" data-id="${d.id}">+ Abonar</button>
        </div>
      `;

      card.querySelector(".btn-abono").addEventListener("click", () => {
        const monto = prompt(`Monto a abonar a "${d.nombre}":`);
        if (monto) {
          store.abonarDeuda(d.id, monto);
          showToast("Abono registrado ✅");
          renderDebts(container);
        }
      });

      listEl.appendChild(card);
    });
  }

  container.innerHTML = `
    <div class="view-header">
      <h2>${t("deudasTitle")}</h2>
    </div>

    <!-- STRATEGY SELECTOR -->
    <div class="card-box" style="margin-bottom:20px;">
      <label class="form-label">${t("metodoDeudaLabel")}</label>
      <select id="debtStrategySelect" class="form-select">
        <option value="avalancha" ${state.metodoDeuda === 'avalancha' ? 'selected' : ''}>${t("metodoAvalancha")}</option>
        <option value="nieve" ${state.metodoDeuda === 'nieve' ? 'selected' : ''}>${t("metodoNieve")}</option>
      </select>

      <div class="payoff-summary" style="margin-top:12px; padding:12px; background:var(--input); border-radius:12px;">
        <div>🗓️ <strong>${t("mesesLibre", payoffPlan.meses)}</strong></div>
        <div style="font-size:12px; color:var(--text2);">Intereses estimados acumulados: ${state.simboloMoneda}${payoffPlan.interesTotal.toLocaleString()}</div>
      </div>
    </div>

    <div class="flex-between" style="margin-bottom:12px;">
      <h3>📋 Deudas Activas</h3>
      <button id="btnAddDebt" class="btn-sm btn-outline">+ Nueva Deuda</button>
    </div>

    <div id="debtsList" class="debts-list"></div>
  `;

  container.querySelector("#debtStrategySelect").addEventListener("change", (e) => {
    state.metodoDeuda = e.target.value;
    store.saveState();
    renderDebts(container);
  });

  container.querySelector("#btnAddDebt").addEventListener("click", () => {
    const nombre = prompt("Nombre de la deuda / préstamo:");
    if (!nombre) return;
    const montoTotal = prompt("Monto total de la deuda:");
    if (!montoTotal) return;
    const tasaInteres = prompt("Tasa de interés anual (%):", "0");
    const pagoMinimo = prompt("Pago mínimo mensual:", "0");

    store.addDebt({ nombre, montoTotal, tasaInteres, pagoMinimo, esPropia: true });
    showToast("Deuda agregada ✅");
    renderDebts(container);
  });

  renderDebtCards();
}
