/**
 * NOVYRA Dashboard & Financial Summary Feature
 */

import { store } from '../core/store.js';
import { t } from '../core/i18n.js';
import { ChartEngine } from '../ui/charts.js';

export function renderDashboard(container) {
  const state = store.state;
  const totalSpent = state.gastos.reduce((acc, g) => acc + g.monto, 0);
  const now = new Date();
  const currentMonthGastos = state.gastos.filter(g => {
    const d = new Date(g.fecha);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const monthSpent = currentMonthGastos.reduce((acc, g) => acc + g.monto, 0);
  const daysInMonth = now.getDate() || 1;
  const avgDaily = (monthSpent / daysInMonth).toFixed(2);

  const zeroBased = store.getZeroBasedSummary();

  container.innerHTML = `
    <div class="view-header">
      <h2>${t("resumenTitle")}</h2>
      <span class="currency-badge">${state.simboloMoneda} ${state.moneda}</span>
    </div>

    <!-- MAIN CARDS -->
    <div class="cards-grid">
      <div class="stat-card card-primary">
        <span class="stat-label">${t("totalGastado")} (${t("filtroMes")})</span>
        <h1 class="stat-value">${state.simboloMoneda}${monthSpent.toLocaleString()}</h1>
        <div class="stat-sub">${t("promedioDiario")}: ${state.simboloMoneda}${avgDaily}/día</div>
      </div>

      <div class="stat-card card-secondary">
        <span class="stat-label">${t("zeroBasedTitle")}</span>
        <h3 class="stat-value ${zeroBased.porAsignar < 0 ? 'text-warn' : ''}">
          ${state.simboloMoneda}${zeroBased.porAsignar.toLocaleString()}
        </h3>
        <div class="stat-sub">${zeroBased.porAsignar === 0 ? t("zeroBasedOk") : t("sinAsignar")}</div>
      </div>
    </div>

    <!-- QUICK CHART -->
    <div class="card-box" style="margin-top:20px;">
      <h3>📈 Tendencia Reciente</h3>
      <canvas id="dashboardChart" style="width:100%;height:180px;"></canvas>
    </div>

    <!-- RECENT EXPENSES -->
    <div class="card-box" style="margin-top:20px;">
      <div class="flex-between">
        <h3>⚡ Gastos Recientes</h3>
        <span class="link-btn" onclick="window.router.navigate('historial')">Ver Todos →</span>
      </div>
      <div class="recent-list" id="recentExpensesList">
        ${state.gastos.length === 0 ? `<p class="empty-hint">${t("sinGastos")}</p>` : ''}
      </div>
    </div>
  `;

  // Render recent expenses
  const listEl = container.querySelector("#recentExpensesList");
  if (listEl && state.gastos.length > 0) {
    state.gastos.slice(0, 5).forEach(g => {
      const item = document.createElement("div");
      item.className = "expense-item";
      item.innerHTML = `
        <div class="expense-icon">💸</div>
        <div class="expense-info">
          <div class="expense-cat">${g.categoria}</div>
          <div class="expense-desc">${g.descripcion || g.fecha}</div>
        </div>
        <div class="expense-amount">-${state.simboloMoneda}${g.monto.toLocaleString()}</div>
      `;
      listEl.appendChild(item);
    });
  }

  // Render chart
  const canvas = container.querySelector("#dashboardChart");
  if (canvas) {
    const dataPoints = state.gastos.slice(0, 10).reverse().map(g => ({ val: g.monto }));
    ChartEngine.renderTrendChart(canvas, dataPoints.length > 0 ? dataPoints : [{val:0}, {val:10}]);
  }
}
