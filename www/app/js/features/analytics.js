/**
 * NOVYRA Analytics & Trends Feature
 */

import { store } from '../core/store.js';
import { ChartEngine } from '../ui/charts.js';

export function renderAnalytics(container) {
  const state = store.state;

  // Group by category
  const catTotals = {};
  state.gastos.forEach(g => {
    catTotals[g.categoria] = (catTotals[g.categoria] || 0) + g.monto;
  });

  const sortedCats = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);
  const total = Object.values(catTotals).reduce((a, b) => a + b, 0);

  container.innerHTML = `
    <div class="view-header">
      <h2>📈 Tendencias e Informes</h2>
    </div>

    <!-- MAIN CHART -->
    <div class="card-box">
      <h3>📊 Distribución de Gastos por Categoría</h3>
      <div id="categoryBars" style="margin-top:16px;">
        ${sortedCats.length === 0 ? '<p class="empty-hint">No hay datos suficientes para generar gráficos.</p>' : ''}
      </div>
    </div>
  `;

  const barsContainer = container.querySelector("#categoryBars");
  if (barsContainer && sortedCats.length > 0) {
    sortedCats.forEach(([cat, monto]) => {
      const p = total > 0 ? Math.round((monto / total) * 100) : 0;
      const bar = document.createElement("div");
      bar.style.marginBottom = "12px";
      bar.innerHTML = `
        <div class="flex-between" style="font-size:13px; font-weight:600; margin-bottom:4px;">
          <span>${cat}</span>
          <span>${state.simboloMoneda}${monto.toLocaleString()} (${p}%)</span>
        </div>
        <div class="progress-bar-bg">
          <div class="progress-bar-fill" style="width:${p}%;"></div>
        </div>
      `;
      barsContainer.appendChild(bar);
    });
  }
}
