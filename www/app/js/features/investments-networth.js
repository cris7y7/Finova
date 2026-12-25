// ══════════════════════════════════════════════════════════════════════════
// NOVYRA WEALTH, INVESTMENTS & NET WORTH ENGINE V5.2 (PRO FINTECH MASTERCLASS)
// Monitor de Patrimonio Neto, Inversiones, CDTs, Asset Allocation y Libertad Financiera
// Inspirado en Monarch Money, Kubera & Copilot Money
// ══════════════════════════════════════════════════════════════════════════

window.InvestmentsNetWorth = (function () {
  const STORAGE_KEY_INVERSIONES = "novyra_inversiones";
  const STORAGE_KEY_HISTORIAL_PATRIMONIO = "novyra_historial_patrimonio";

  // ── Carga y Almacenamiento ─────────────────────────────────────────────
  function cargarInversiones() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_INVERSIONES);
      if (!raw) {
        // Portafolio de ejemplo interactivo
        const demo = [
          {
            id: "inv_demo_1",
            nombre: "CDT Nu Bank (Cajita 13%)",
            tipo: "cdt",
            emoji: "",
            esEjemplo: true,
            capitalInvertido: 3000000,
            valorActual: 3195000,
            tasaAnual: 13.0,
            fechaInicio: new Date(Date.now() - 86400000 * 180).toISOString(),
            fechaVencimiento: new Date(Date.now() + 86400000 * 185).toISOString(),
            institucion: "Nu Colombia",
            nota: "Tasa fija anual E.A."
          },
          {
            id: "inv_demo_2",
            nombre: "ETF Vanguard S&P 500 (VOO)",
            tipo: "acciones",
            emoji: "📈",
            esEjemplo: true,
            capitalInvertido: 2500000,
            valorActual: 2840000,
            tasaAnual: 10.5,
            fechaInicio: new Date(Date.now() - 86400000 * 365).toISOString(),
            fechaVencimiento: null,
            institucion: "Trii / Hapi",
            nota: "Indexado a las 500 mayores empresas de EE.UU."
          },
          {
            id: "inv_demo_3",
            nombre: "Bitcoin (BTC)",
            tipo: "cripto",
            emoji: "🪙",
            esEjemplo: true,
            capitalInvertido: 1200000,
            valorActual: 1450000,
            tasaAnual: 0,
            fechaInicio: new Date(Date.now() - 86400000 * 120).toISOString(),
            fechaVencimiento: null,
            institucion: "Binance / Cold Wallet",
            nota: "Reserva de valor descentralizada"
          }
        ];
        localStorage.setItem(STORAGE_KEY_INVERSIONES, JSON.stringify(demo));
        return demo;
      }
      return JSON.parse(raw);
    } catch (e) {
      console.error("Error cargando inversiones:", e);
      return [];
    }
  }

  function guardarInversiones(invs) {
    try {
      localStorage.setItem(STORAGE_KEY_INVERSIONES, JSON.stringify(invs));
      registrarSnapshotPatrimonio();
      if (typeof notificarCambioYBackupDrive === "function") {
        notificarCambioYBackupDrive();
      }
    } catch (e) {
      console.error("Error guardando inversiones:", e);
    }
  }

  function limpiarEjemplosYCrear() {
    guardarInversiones([]);
    abrirModalNuevaInversion();
  }

  function restaurarInversionesEjemplo() {
    localStorage.removeItem(STORAGE_KEY_INVERSIONES);
    renderVistaPatrimonio();
    if (typeof toast === "function") toast(" Portafolio de ejemplo restaurado", "info");
  }

  function crearInversionPlantilla(tipo, nombre, capital, tasa, institucion, emoji, diasVenc) {
    const invs = cargarInversiones().filter(i => !i.esEjemplo);
    const nueva = {
      id: "inv_" + Date.now(),
      nombre,
      tipo,
      emoji,
      esEjemplo: false,
      capitalInvertido: capital,
      valorActual: capital,
      tasaAnual: tasa,
      fechaInicio: new Date().toISOString(),
      fechaVencimiento: diasVenc ? new Date(Date.now() + 86400000 * diasVenc).toISOString() : null,
      institucion,
      nota: ""
    };

    invs.push(nueva);
    guardarInversiones(invs);
    renderVistaPatrimonio();

    if (typeof ganarXP === "function") ganarXP(25, "Inversión Registrada");
    if (typeof desbloquearMedalla === "function") desbloquearMedalla("inversor_visionario");
    if (typeof toast === "function") toast(` Activo "${nombre}" añadido con éxito`, "success");
  }

  // ── Cálculo Integral de Patrimonio Neto ────────────────────────────────
  function calcularPatrimonioNeto() {
    let totalCuentas = 0;
    let totalTarjetasUsado = 0;
    try {
      const cuentas = typeof cargarCuentas === "function"
        ? cargarCuentas()
        : JSON.parse(localStorage.getItem("novyra_cuentas") || localStorage.getItem("cuentas") || "[]");
      if (Array.isArray(cuentas)) {
        cuentas.forEach(c => {
          if (c.tipo !== "credito") {
            totalCuentas += Number(c.saldo || 0);
          } else {
            const usado = c.deudaActual !== undefined
              ? Math.max(0, Number(c.deudaActual) || 0)
              : (c.saldo < 0 ? Math.abs(c.saldo) : 0);
            totalTarjetasUsado += usado;
          }
        });
      }
    } catch (e) {}

    let totalMetas = 0;
    try {
      const metas = typeof cargarMetas === "function"
        ? cargarMetas()
        : JSON.parse(localStorage.getItem("metasAhorro") || "[]");
      if (Array.isArray(metas)) {
        metas.forEach(m => {
          totalMetas += Number(m.actual || 0);
        });
      }
    } catch (e) {}

    const inversiones = cargarInversiones();
    let totalInversiones = 0;
    let totalInvertido = 0;
    let totalRentaFija = 0;
    let totalRentaVariable = 0;
    let totalCripto = 0;
    let totalBienes = 0;

    inversiones.forEach(inv => {
      const val = inv.valorActual || inv.capitalInvertido || 0;
      totalInversiones += val;
      totalInvertido += (inv.capitalInvertido || 0);

      if (inv.tipo === "cdt") totalRentaFija += val;
      else if (inv.tipo === "acciones" || inv.tipo === "fondo") totalRentaVariable += val;
      else if (inv.tipo === "cripto") totalCripto += val;
      else if (inv.tipo === "finca_raiz") totalBienes += val;
    });

    const rendimientoTotal = totalInversiones - totalInvertido;
    const roiTotal = totalInvertido > 0 ? ((rendimientoTotal / totalInvertido) * 100).toFixed(1) : 0;

    let totalActivosVarios = 0;
    try {
      const act = typeof cargarActivos === "function"
        ? cargarActivos()
        : JSON.parse(localStorage.getItem("activosFinanzas") || localStorage.getItem("activos") || "[]");
      if (Array.isArray(act)) {
        act.forEach(a => { totalActivosVarios += Number(a.monto || 0); });
      }
    } catch (e) {}

    const totalActivos = totalCuentas + totalMetas + totalInversiones + totalActivosVarios;

    let totalDeudas = 0;
    try {
      const deudas = typeof cargarDeudas === "function"
        ? cargarDeudas()
        : JSON.parse(localStorage.getItem("deudas") || "[]");
      if (Array.isArray(deudas)) {
        deudas.forEach(d => {
          if (!d.pagada && (d.tipo === "debo" || d.tipo === "yo_debo" || !d.tipo)) {
            totalDeudas += Number(d.saldoPendiente !== undefined ? d.saldoPendiente : (d.monto || 0));
          }
        });
      }
    } catch (e) {}

    const totalPasivos = totalDeudas + totalTarjetasUsado;
    const patrimonioNeto = totalActivos - totalPasivos;
    const patrimonioLiquido = (totalCuentas + totalMetas + totalCripto) - totalTarjetasUsado;

    return {
      patrimonioNeto,
      patrimonioLiquido,
      totalActivos,
      totalPasivos,
      totalCuentas,
      totalMetas,
      totalInversiones,
      totalInvertido,
      totalRentaFija,
      totalRentaVariable,
      totalCripto,
      totalBienes,
      rendimientoTotal,
      roiTotal,
      totalDeudas,
      totalTarjetasUsado
    };
  }

  function registrarSnapshotPatrimonio() {
    try {
      const { patrimonioNeto, totalActivos, totalPasivos } = calcularPatrimonioNeto();
      const raw = localStorage.getItem(STORAGE_KEY_HISTORIAL_PATRIMONIO);
      let historial = raw ? JSON.parse(raw) : [];

      const hoyStr = new Date().toISOString().slice(0, 10);
      const existeHoy = historial.findIndex(h => h.fecha === hoyStr);

      const nuevoSnapshot = {
        fecha: hoyStr,
        patrimonioNeto,
        activos: totalActivos,
        pasivos: totalPasivos
      };

      if (existeHoy >= 0) {
        historial[existeHoy] = nuevoSnapshot;
      } else {
        historial.push(nuevoSnapshot);
      }

      if (historial.length > 365) historial = historial.slice(-365);
      localStorage.setItem(STORAGE_KEY_HISTORIAL_PATRIMONIO, JSON.stringify(historial));
    } catch (e) {
      console.warn("Error guardando snapshot de patrimonio:", e);
    }
  }

  // ── Renderizado Principal de la Sección Patrimonio ─────────────────────
  function renderVistaPatrimonio() {
    const cont = document.getElementById("sec-patrimonio");
    if (!cont) return;

    const isEn = (typeof idioma !== "undefined" ? idioma : "es") === "en";
    registrarSnapshotPatrimonio();
    const stats = calcularPatrimonioNeto();
    const inversiones = cargarInversiones();
    const hayEjemplos = inversiones.some(i => i.esEjemplo);
    const fmt = typeof fmtMoneda === "function" ? fmtMoneda : (v) => `$${v.toLocaleString()}`;

    // Diversificación porcentual
    const totalAct = Math.max(1, stats.totalActivos);
    const pctLiquidez = Math.round(((stats.totalCuentas + stats.totalMetas) / totalAct) * 100);
    const pctRentaFija = Math.round((stats.totalRentaFija / totalAct) * 100);
    const pctRentaVar = Math.round(((stats.totalRentaVariable + stats.totalCripto) / totalAct) * 100);
    const pctBienes = Math.max(0, 100 - pctLiquidez - pctRentaFija - pctRentaVar);

    // Si no tiene inversiones creadas, mostrar Onboarding Pro centrado
    if (!inversiones.length && stats.totalActivos === 0) {
      cont.innerHTML = `
        <div class="card" style="display:flex;flex-direction:column;align-items:center;text-align:center;padding:36px 20px;border-radius:26px;background:linear-gradient(135deg,rgba(255,255,255,0.03),rgba(255,255,255,0.01));border:1px solid rgba(255,255,255,0.08);box-shadow:0 15px 35px rgba(0,0,0,0.5);">
          
          <div style="width:64px;height:64px;border-radius:20px;background:linear-gradient(135deg,rgba(34,197,94,0.15),rgba(6,182,212,0.15));border:1px solid rgba(34,197,94,0.3);display:flex;align-items:center;justify-content:center;font-size:32px;margin-bottom:16px;box-shadow:0 0 25px rgba(34,197,94,0.2);">
            
          </div>

          <h2 style="margin:0 0 8px;font-size:20px;font-weight:900;color:#fff;text-align:center;width:100%;letter-spacing:-0.01em;">
            ${isEn ? 'Net Worth & Investments' : 'Patrimonio Neto & Inversiones'}
          </h2>

          <p style="color:var(--muted);font-size:13px;max-width:340px;margin:0 auto 24px;line-height:1.6;text-align:center;">
            ${isEn ? 'Monitor your real wealth growth: CDs, stocks, funds, crypto, and savings minus debts in real time.' : 'Monitorea el crecimiento de tu riqueza real: CDTs, acciones, fondos, cripto y ahorros menos tus deudas en tiempo real.'}
          </p>

          <button onclick="InvestmentsNetWorth.abrirModalNuevaInversion()" class="btn-primary" style="margin:0 0 24px;width:100%;max-width:300px;padding:14px 20px;border-radius:16px;font-size:14px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:8px;background:linear-gradient(135deg,#22c55e,#16a34a);color:#022c16;box-shadow:0 8px 24px rgba(34,197,94,0.3);">
            <i data-lucide="plus-circle" style="width:18px;height:18px;"></i>
            <span>${isEn ? '+ Register First Asset' : '+ Registrar Primer Activo'}</span>
          </button>

          <!-- PLANTILLAS RÁPIDAS DE ACTIVOS -->
          <div style="width:100%;border-top:1px solid rgba(255,255,255,0.06);padding-top:20px;">
            <div style="font-size:11px;font-weight:800;color:var(--muted);letter-spacing:0.06em;text-transform:uppercase;margin-bottom:12px;text-align:center;">
              ${isEn ? 'QUICK INVESTMENT TEMPLATES' : 'PLANTILLAS RÁPIDAS DE INVERSIÓN'}
            </div>

            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <div onclick="InvestmentsNetWorth.crearInversionPlantilla('cdt','CDT Nu Bank 13%',2000000,13.0,'Nu Colombia','',180)" style="cursor:pointer;background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);border-radius:16px;padding:12px 10px;text-align:center;transition:0.2s;" onmouseover="this.style.borderColor='rgba(34,197,94,0.4)'" onmouseout="this.style.borderColor='rgba(255,255,255,0.06)'">
                <div style="font-size:24px;margin-bottom:4px;"></div>
                <div style="font-size:12px;font-weight:800;color:#fff;">CDT Nu 13%</div>
                <div style="font-size:10px;color:var(--verde);margin-top:2px;">${isEn ? 'Safe Fixed Income' : 'Renta Fija Segura'}</div>
              </div>

              <div onclick="InvestmentsNetWorth.crearInversionPlantilla('acciones','ETF S&P 500 (VOO)',1500000,11.0,'Trii / Hapi','📈',null)" style="cursor:pointer;background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);border-radius:16px;padding:12px 10px;text-align:center;transition:0.2s;" onmouseover="this.style.borderColor='rgba(34,197,94,0.4)'" onmouseout="this.style.borderColor='rgba(255,255,255,0.06)'">
                <div style="font-size:24px;margin-bottom:4px;">📈</div>
                <div style="font-size:12px;font-weight:800;color:#fff;">S&P 500 ETF</div>
                <div style="font-size:10px;color:#06b6d4;margin-top:2px;">${isEn ? 'Global Stocks' : 'Acciones Globales'}</div>
              </div>

              <div onclick="InvestmentsNetWorth.crearInversionPlantilla('cripto','Bitcoin (BTC)',1000000,0,'Binance','🪙',null)" style="cursor:pointer;background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);border-radius:16px;padding:12px 10px;text-align:center;transition:0.2s;" onmouseover="this.style.borderColor='rgba(34,197,94,0.4)'" onmouseout="this.style.borderColor='rgba(255,255,255,0.06)'">
                <div style="font-size:24px;margin-bottom:4px;">🪙</div>
                <div style="font-size:12px;font-weight:800;color:#fff;">Bitcoin (BTC)</div>
                <div style="font-size:10px;color:#f59e0b;margin-top:2px;">${isEn ? 'Crypto Asset' : 'Criptoactivo'}</div>
              </div>

              <div onclick="InvestmentsNetWorth.abrirModalSimulador()" style="cursor:pointer;background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);border-radius:16px;padding:12px 10px;text-align:center;transition:0.2s;" onmouseover="this.style.borderColor='rgba(6,182,212,0.4)'" onmouseout="this.style.borderColor='rgba(255,255,255,0.06)'">
                <div style="margin-bottom:4px;color:#38bdf8;display:flex;justify-content:center;">${typeof window.svgIcon === "function" ? window.svgIcon("sparkles", 22) : ""}</div>
                <div style="font-size:12px;font-weight:800;color:#fff;">${isEn ? 'Simulator' : 'Simulador'}</div>
                <div style="font-size:10px;color:#38bdf8;margin-top:2px;">${isEn ? 'Compound Interest' : 'Interés Compuesto'}</div>
              </div>
            </div>

            <button onclick="InvestmentsNetWorth.restaurarInversionesEjemplo()" class="btn-gris btn-sm" style="margin:16px auto 0;font-size:11px;color:var(--muted);border:none;background:transparent;text-decoration:underline;">
              ${isEn ? 'Reload interactive demo portfolio' : 'Recargar portafolio de ejemplo interactivo'}
            </button>
          </div>
        </div>
      `;
      if (typeof lucide !== "undefined") lucide.createIcons();
      return;
    }

    cont.innerHTML = `
      <!-- BANNER DE MODO EJEMPLO SI APLICA -->
      ${hayEjemplos ? `
        <div style="background:linear-gradient(135deg,rgba(59,130,246,0.12),rgba(147,51,234,0.08));border:1px solid rgba(59,130,246,0.3);padding:10px 14px;border-radius:16px;margin-bottom:14px;display:flex;align-items:center;justify-content:space-between;gap:10px;">
          <div style="font-size:11.5px;color:#93c5fd;display:flex;align-items:center;gap:6px;">
            <span>💡</span>
            <span>${isEn ? 'Showing an <strong>interactive demo portfolio</strong> (CD, S&P 500, Bitcoin).' : 'Mostrando un <strong>portafolio de ejemplo interactivo</strong> (CDT, S&P 500, Bitcoin).'}</span>
          </div>
          <button onclick="InvestmentsNetWorth.limpiarEjemplosYCrear()" class="btn-sm btn-gris" style="margin:0;padding:5px 10px;font-size:10.5px;white-space:nowrap;border-radius:10px;color:#fca5a5;border-color:rgba(239,68,68,0.3);background:rgba(239,68,68,0.1);display:inline-flex;align-items:center;gap:4px;">
            ${typeof window.svgIcon === "function" ? window.svgIcon("trash", 12) : ""}
            <span>${isEn ? 'Clear & Create Mine' : 'Limpiar & Crear Mío'}</span>
          </button>
        </div>
      ` : ''}

      <!-- HERO CARD: PATRIMONIO NETO TOTAL (ESTILO MONARCH / KUBERA) -->
      <div class="card" style="background:linear-gradient(135deg,rgba(34,197,94,0.15),rgba(6,182,212,0.08));border:1px solid rgba(34,197,94,0.35);border-radius:24px;padding:22px;margin-bottom:16px;box-shadow:0 10px 30px rgba(0,0,0,0.4);">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;">
          <div>
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">
              <span style="font-size:10.5px;font-weight:800;color:var(--verde);letter-spacing:0.06em;text-transform:uppercase;">${isEn ? 'MY TOTAL NET WORTH' : 'MI PATRIMONIO NETO TOTAL'}</span>
              <span style="font-size:10px;padding:2px 6px;border-radius:6px;background:rgba(34,197,94,0.2);color:var(--verde);font-weight:800;">${isEn ? 'ACTIVE' : 'ACTIVO'}</span>
            </div>
            <div style="font-size:34px;font-weight:900;color:var(--text);margin:2px 0 2px;letter-spacing:-0.02em;">
              ${fmt(stats.patrimonioNeto)}
            </div>
            <div style="font-size:11px;color:var(--text2);display:flex;align-items:center;gap:6px;">
              <span>${isEn ? 'Assets minus Debts' : 'Activos menos Deudas'}</span>
              <span>•</span>
              <span style="color:${stats.rendimientoTotal >= 0 ? 'var(--verde)' : '#ef4444'};font-weight:700;">
                ${stats.rendimientoTotal >= 0 ? '▲ +' : '▼ -'}${fmt(Math.abs(stats.rendimientoTotal))} (${stats.roiTotal}%)
              </span>
            </div>
          </div>
          <div style="width:44px;height:44px;border-radius:14px;background:rgba(34,197,94,0.15);border:1px solid rgba(34,197,94,0.35);display:flex;align-items:center;justify-content:center;font-size:22px;box-shadow:0 0 15px rgba(34,197,94,0.2);">
            
          </div>
        </div>

        <!-- BADGES ACTIVOS VS PASIVOS -->
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:16px;background:rgba(0,0,0,0.3);padding:12px 14px;border-radius:16px;border:1px solid rgba(255,255,255,0.05);">
          <div>
            <div style="font-size:10px;font-weight:800;color:var(--muted);text-transform:uppercase;">${isEn ? 'TOTAL ASSETS' : 'TOTAL ACTIVOS'}</div>
            <div style="font-size:17px;font-weight:900;color:var(--verde);margin-top:2px;">${fmt(stats.totalActivos)}</div>
          </div>
          <div>
            <div style="font-size:10px;font-weight:800;color:var(--muted);text-transform:uppercase;">${isEn ? 'TOTAL LIABILITIES' : 'TOTAL PASIVOS'}</div>
            <div style="font-size:17px;font-weight:900;color:#ef4444;margin-top:2px;">${fmt(stats.totalPasivos)}</div>
          </div>
        </div>

        <!-- ACCIONES RÁPIDAS -->
        <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:14px;">
          <button onclick="InvestmentsNetWorth.abrirModalNuevaInversion()" class="btn-primary" style="flex:1 1 142px;min-width:0;box-sizing:border-box;margin:0;padding:11px 10px;border-radius:14px;font-size:12px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:6px;background:linear-gradient(135deg,#22c55e,#16a34a);color:#022c16;box-shadow:0 4px 15px rgba(34,197,94,0.25);white-space:nowrap;">
            <i data-lucide="plus-circle" style="width:15px;height:15px;flex-shrink:0;"></i>
            <span>${isEn ? '+ New Investment' : '+ Nueva Inversión'}</span>
          </button>
          <button onclick="InvestmentsNetWorth.abrirModalSimulador()" class="btn-azul" style="flex:1 1 142px;min-width:0;box-sizing:border-box;margin:0;padding:11px 10px;border-radius:14px;font-size:12px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:6px;background:linear-gradient(135deg,#0284c7,#0369a1);box-shadow:0 4px 15px rgba(2,132,199,0.2);white-space:nowrap;">
            <i data-lucide="calculator" style="width:15px;height:15px;flex-shrink:0;"></i>
            <span>${isEn ? 'Compound Interest' : 'Interés Compuesto'}</span>
          </button>
        </div>
      </div>

      <!-- ASSET ALLOCATION / DIVERSIFICACIÓN (ESTILO RAY DALIO) -->
      <div class="card" style="margin-bottom:16px;padding:16px;border-radius:20px;">
        <h3 style="margin:0 0 12px;font-size:13.5px;font-weight:800;display:flex;align-items:center;justify-content:space-between;">
          <div style="display:flex;align-items:center;gap:6px;">
            <i data-lucide="pie-chart" style="width:15px;height:15px;color:var(--verde);"></i>
            <span>${isEn ? 'Wealth Distribution' : 'Distribución de tu Patrimonio'}</span>
          </div>
          <span style="font-size:10.5px;color:var(--muted);font-weight:600;">${isEn ? 'Wealth Health' : 'Salud Patrimonial'}</span>
        </h3>

        <!-- BARRA MULTICOLOR DE ASIGNACIÓN -->
        <div style="width:100%;height:10px;background:rgba(255,255,255,0.06);border-radius:6px;overflow:hidden;display:flex;margin-bottom:12px;">
          <div style="width:${Math.max(4, pctLiquidez)}%;background:#22c55e;" title="Liquidez & Metas: ${pctLiquidez}%"></div>
          <div style="width:${Math.max(4, pctRentaFija)}%;background:#38bdf8;" title="Renta Fija / CDTs: ${pctRentaFija}%"></div>
          <div style="width:${Math.max(4, pctRentaVar)}%;background:#818cf8;" title="Renta Variable & Cripto: ${pctRentaVar}%"></div>
          <div style="width:${Math.max(0, pctBienes)}%;background:#a855f7;" title="Otros Activos: ${pctBienes}%"></div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(4, 1fr);gap:6px;font-size:10px;text-align:center;">
          <div style="background:rgba(34,197,94,0.08);padding:8px 2px;border-radius:10px;border:1px solid rgba(34,197,94,0.2);">
            <div style="font-weight:800;color:var(--verde);font-size:12px;">${pctLiquidez}%</div>
            <div style="color:var(--muted);margin-top:2px;">${isEn ? 'Liquidity' : 'Liquidez'}</div>
          </div>
          <div style="background:rgba(56,189,248,0.08);padding:8px 2px;border-radius:10px;border:1px solid rgba(56,189,248,0.2);">
            <div style="font-weight:800;color:#38bdf8;font-size:12px;">${pctRentaFija}%</div>
            <div style="color:var(--muted);margin-top:2px;">${isEn ? ' Fixed Inc.' : ' CDTs'}</div>
          </div>
          <div style="background:rgba(129,140,248,0.08);padding:8px 2px;border-radius:10px;border:1px solid rgba(129,140,248,0.2);">
            <div style="font-weight:800;color:#818cf8;font-size:12px;">${pctRentaVar}%</div>
            <div style="color:var(--muted);margin-top:2px;">${isEn ? '📈 Equities' : '📈 Acciones'}</div>
          </div>
          <div style="background:rgba(168,85,247,0.08);padding:8px 2px;border-radius:10px;border:1px solid rgba(168,85,247,0.2);">
            <div style="font-weight:800;color:#c084fc;font-size:12px;">${pctBienes}%</div>
            <div style="color:var(--muted);margin-top:2px;">${isEn ? '🏛️ Assets' : '🏛️ Bienes'}</div>
          </div>
        </div>
      </div>

      <!-- PORTAFOLIO DE INVERSIONES & CDTS -->
      <div class="card" style="padding:16px;margin-bottom:16px;border-radius:20px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
          <h3 style="margin:0;font-size:14px;font-weight:800;display:flex;align-items:center;gap:6px;">
            <i data-lucide="trending-up" style="width:16px;height:16px;color:var(--verde);"></i>
            <span>${isEn ? 'My Investments & CDs' : 'Mis Inversiones & CDTs'}</span>
          </h3>
          <span style="font-size:11px;color:var(--muted);font-weight:700;">${inversiones.length} ${isEn ? 'assets' : 'activos'}</span>
        </div>

        <div style="display:flex;flex-direction:column;gap:10px;">
          ${inversiones.map(inv => {
            const ganancia = (inv.valorActual || inv.capitalInvertido) - inv.capitalInvertido;
            const ganPct = inv.capitalInvertido > 0 ? ((ganancia / inv.capitalInvertido) * 100).toFixed(1) : 0;
            
            let badgeVence = "";
            if (inv.fechaVencimiento) {
              const diffDias = Math.ceil((new Date(inv.fechaVencimiento) - new Date()) / (1000 * 60 * 60 * 24));
              if (diffDias > 0) {
                badgeVence = `<span style="font-size:10px;padding:3px 8px;border-radius:8px;background:rgba(234,179,8,0.15);border:1px solid rgba(234,179,8,0.35);color:#fef08a;font-weight:800;">${isEn ? `⏳ Matures in ${diffDias}d` : `⏳ Vence en ${diffDias}d`}</span>`;
              } else {
                badgeVence = `<span style="font-size:10px;padding:3px 8px;border-radius:8px;background:rgba(34,197,94,0.2);border:1px solid rgba(34,197,94,0.4);color:var(--verde);font-weight:800;">${isEn ? ' Matured (Ready to claim)' : ' Vencido (Listo para cobrar)'}</span>`;
              }
            }

            return `
              <div style="background:linear-gradient(135deg,rgba(255,255,255,0.03),rgba(255,255,255,0.01));border:1px solid rgba(255,255,255,0.08);border-radius:18px;padding:14px 16px;box-sizing:border-box;max-width:100%;">
                <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin-bottom:8px;">
                  <div style="display:flex;align-items:center;gap:10px;flex:1;min-width:0;">
                    <div style="width:38px;height:38px;flex-shrink:0;border-radius:12px;background:rgba(255,255,255,0.05);display:flex;align-items:center;justify-content:center;font-size:20px;">
                      ${inv.emoji || '📈'}
                    </div>
                    <div style="flex:1;min-width:0;">
                      <div style="font-size:13.5px;font-weight:800;color:var(--text);word-break:break-word;">${inv.nombre}</div>
                      <div style="font-size:11px;color:var(--muted);margin-top:1px;">${inv.institucion || (isEn ? 'Investment' : 'Inversión')} ${inv.tasaAnual ? `• ${inv.tasaAnual}% E.A.` : ''}</div>
                    </div>
                  </div>
                  <div style="text-align:right;flex-shrink:0;white-space:nowrap;">
                    <div style="font-size:15px;font-weight:900;color:var(--text);">${fmt(inv.valorActual || inv.capitalInvertido)}</div>
                    <div style="font-size:11px;color:${ganancia >= 0 ? 'var(--verde)' : '#ef4444'};font-weight:800;margin-top:1px;">
                      ${ganancia >= 0 ? '+' : ''}${fmt(ganancia)} (${ganPct}%)
                    </div>
                  </div>
                </div>

                <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;border-top:1px solid rgba(255,255,255,0.05);padding-top:10px;margin-top:8px;font-size:11.5px;">
                  <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
                    <span style="color:var(--muted);">${isEn ? 'Invested' : 'Invertido'}: <strong>${fmt(inv.capitalInvertido)}</strong></span>
                    ${badgeVence}
                  </div>
                  <div style="display:flex;gap:6px;align-items:center;margin-left:auto;">
                    <button onclick="InvestmentsNetWorth.abrirModalActualizarValor('${inv.id}')" class="btn-sm btn-gris" style="padding:5px 10px;font-size:11px;margin:0;border-radius:8px;">${isEn ? '✏️ Update' : '✏️ Actualizar'}</button>
                    <button onclick="InvestmentsNetWorth.eliminarInversion('${inv.id}')" class="btn-sm btn-gris" style="padding:5px 8px;font-size:11px;margin:0;color:var(--hint);border-radius:8px;">✕</button>
                  </div>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </div>

      <!-- CARD SIMULADOR DE INTERÉS COMPUESTO & LIBERTAD FINANCIERA -->
      <div class="card" style="background:linear-gradient(135deg,#0c1926,#07101a);border:1px solid rgba(6,182,212,0.35);padding:20px;border-radius:24px;box-shadow:0 10px 30px rgba(0,0,0,0.4);">
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;">
          <div style="width:42px;height:42px;border-radius:14px;background:rgba(6,182,212,0.15);border:1px solid rgba(6,182,212,0.3);display:flex;align-items:center;justify-content:center;font-size:22px;">
            🔮
          </div>
          <div>
            <h3 style="margin:0;font-size:15.5px;font-weight:900;color:#e0f2fe;">${isEn ? 'Compound Interest Simulator' : 'Simulador de Interés Compuesto'}</h3>
            <p style="margin:2px 0 0 0;font-size:11px;color:#94a3b8;">${isEn ? 'Project financial freedom at 5, 10, 20 or 30 years' : 'Proyecta tu libertad financiera a 5, 10, 20 o 30 años'}</p>
          </div>
        </div>
        <p style="font-size:12px;color:#cbd5e1;line-height:1.5;margin-bottom:14px;">
          ${isEn ? 'Discover how consistent contributions combined with compound interest multiply your capital exponentially over time.' : 'Descubre cómo aportes constantes combinados con el interés compuesto multiplican tu capital de forma exponencial a lo largo del tiempo.'}
        </p>
        <button onclick="InvestmentsNetWorth.abrirModalSimulador()" class="btn-azul" style="width:100%;padding:13px;font-weight:800;font-size:13px;border-radius:14px;background:linear-gradient(135deg,#06b6d4,#0284c7);box-shadow:0 4px 15px rgba(6,182,212,0.3);">
          ${isEn ? '🚀 Open Interactive Simulator' : '🚀 Abrir Simulador Interactivo'}
        </button>
      </div>
    `;

    if (typeof lucide !== "undefined") lucide.createIcons();
  }

  // ── Modales de Acción ──────────────────────────────────────────────────

  function abrirModalNuevaInversion() {
    let modal = document.getElementById("modalNuevaInversion");
    if (!modal) {
      const div = document.createElement("div");
      div.id = "modalNuevaInversion";
      div.className = "modal-overlay oculto";
      div.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.85);backdrop-filter:blur(10px);z-index:99999;display:none;align-items:center;justify-content:center;padding:16px;";
      document.body.appendChild(div);
      modal = div;
    }

    const isEn = (typeof idioma !== "undefined" ? idioma : "es") === "en";

    modal.innerHTML = `
      <div class="modal-card card" style="max-width:440px;width:100%;background:var(--card);border-radius:24px;padding:24px;border:1px solid rgba(255,255,255,0.12);max-height:90vh;overflow-y:auto;">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">
          <div style="display:flex;align-items:center;gap:8px;">
            <span style="font-size:22px;">📈</span>
            <h3 style="margin:0;font-size:16px;font-weight:800;">${isEn ? 'Register Investment or CD' : 'Registrar Inversión o CDT'}</h3>
          </div>
          <button onclick="document.getElementById('modalNuevaInversion').style.display='none'" class="btn-sm btn-gris" style="border-radius:50%;width:30px;height:30px;padding:0;margin:0;">✕</button>
        </div>

        <div class="form-sublabel">${isEn ? 'Asset name' : 'Nombre del activo'}</div>
        <input type="text" id="invNombre" placeholder="${isEn ? 'E.g. Nu Bank CD, Apple Stocks, S&P 500, Bitcoin...' : 'Ej. CDT Nu Bank, Acciones Apple, S&P 500, Bitcoin...'}" style="margin-top:2px;">

        <div class="input-row" style="margin-top:10px;">
          <div>
            <div class="form-sublabel">${isEn ? 'Asset type' : 'Tipo de activo'}</div>
            <select id="invTipo" style="margin-top:2px;">
              <option value="cdt">${isEn ? ' CD / Fixed Income' : ' CDT / Renta Fija'}</option>
              <option value="acciones">${isEn ? '📈 Stocks / ETFs' : '📈 Acciones / ETFs'}</option>
              <option value="cripto">${isEn ? '🪙 Cryptocurrency' : '🪙 Criptomoneda'}</option>
              <option value="finca_raiz">${isEn ? '🏠 Real Estate' : '🏠 Bienes Raíces'}</option>
              <option value="fondo">${isEn ? '💼 Mutual / Investment Fund' : '💼 Fondo de Inversión / FIC'}</option>
            </select>
          </div>
          <div>
            <div class="form-sublabel">${isEn ? 'Institution / Broker' : 'Institución / Broker'}</div>
            <input type="text" id="invInstitucion" placeholder="${isEn ? 'E.g. Nu, Vanguard, Binance...' : 'Ej. Nu, Trii, Binance...'}" style="margin-top:2px;">
          </div>
        </div>

        <div class="input-row" style="margin-top:10px;">
          <div>
            <div class="form-sublabel">${isEn ? 'Invested Capital ($)' : 'Capital Invertido ($)'}</div>
            <input type="number" id="invCapital" placeholder="0" min="0" style="margin-top:2px;font-size:15px;font-weight:800;color:var(--verde);">
          </div>
          <div>
            <div class="form-sublabel">${isEn ? 'Estimated Annual Rate (% A.E.)' : 'Tasa Anual Estimada (% E.A.)'}</div>
            <input type="number" id="invTasa" placeholder="${isEn ? 'E.g. 13.0' : 'Ej. 13.0'}" step="0.1" min="0" style="margin-top:2px;">
          </div>
        </div>

        <div class="input-row" style="margin-top:10px;">
          <div>
            <div class="form-sublabel">${isEn ? 'Start Date' : 'Fecha de Inicio'}</div>
            <input type="date" id="invFechaInicio" value="${new Date().toISOString().slice(0, 10)}" style="margin-top:2px;">
          </div>
          <div>
            <div class="form-sublabel">${isEn ? 'Maturity Date (CDs)' : 'Fecha Vencimiento (CDTs)'}</div>
            <input type="date" id="invFechaVenc" style="margin-top:2px;">
          </div>
        </div>

        <button onclick="InvestmentsNetWorth.guardarInversion()" class="btn-primary" style="margin-top:16px;padding:12px;font-weight:800;width:100%;border-radius:14px;background:linear-gradient(135deg,#22c55e,#16a34a);color:#022c16;">
          ${isEn ? ' Save Investment' : ' Guardar Inversión'}
        </button>
      </div>
    `;

    modal.style.display = "flex";
  }

  function guardarInversion() {
    const nombre = document.getElementById("invNombre")?.value.trim();
    const tipo = document.getElementById("invTipo")?.value || "acciones";
    const institucion = document.getElementById("invInstitucion")?.value.trim() || "Broker";
    const capital = parseFloat(document.getElementById("invCapital")?.value || "0");
    const tasa = parseFloat(document.getElementById("invTasa")?.value || "0");
    const fechaInicio = document.getElementById("invFechaInicio")?.value || new Date().toISOString();
    const fechaVenc = document.getElementById("invFechaVenc")?.value || null;

    if (!nombre || !capital || capital <= 0) {
      if (typeof toast === "function") toast("Por favor ingresa nombre y capital invertido", "warn");
      return;
    }

    const emojisMap = {
      cdt: "",
      acciones: "📈",
      cripto: "🪙",
      finca_raiz: "🏠",
      fondo: "💼"
    };

    const invs = cargarInversiones().filter(i => !i.esEjemplo);
    const nueva = {
      id: "inv_" + Date.now(),
      nombre,
      tipo,
      emoji: emojisMap[tipo] || "📈",
      esEjemplo: false,
      capitalInvertido: capital,
      valorActual: capital,
      tasaAnual: tasa,
      fechaInicio,
      fechaVencimiento: fechaVenc ? new Date(fechaVenc).toISOString() : null,
      institucion,
      nota: ""
    };

    invs.push(nueva);
    guardarInversiones(invs);

    document.getElementById("modalNuevaInversion").style.display = "none";
    renderVistaPatrimonio();

    if (typeof ganarXP === "function") ganarXP(25, "Inversión Registrada");
    if (typeof desbloquearMedalla === "function") desbloquearMedalla("inversor_visionario");
    if (typeof toast === "function") toast(` Inversión "${nombre}" registrada con éxito`, "success");
  }

  function abrirModalActualizarValor(id) {
    const invs = cargarInversiones();
    const inv = invs.find(i => i.id === id);
    if (!inv) return;

    const nuevoVal = prompt(`Actualizar valoración de "${inv.nombre}":\n(Valor actual: $${(inv.valorActual || inv.capitalInvertido).toLocaleString()})`, inv.valorActual || inv.capitalInvertido);
    if (nuevoVal !== null && !isNaN(parseFloat(nuevoVal)) && parseFloat(nuevoVal) >= 0) {
      inv.valorActual = parseFloat(nuevoVal);
      guardarInversiones(invs);
      renderVistaPatrimonio();
      if (typeof toast === "function") toast("Valoración actualizada ", "success");
    }
  }

  function eliminarInversion(id) {
    const invs = cargarInversiones();
    const inv = invs.find(i => i.id === id);
    if (!inv) return;

    if (!confirm(`¿Deseas eliminar la inversión "${inv.nombre}"?`)) return;

    const filtrados = invs.filter(i => i.id !== id);
    guardarInversiones(filtrados);
    renderVistaPatrimonio();
    if (typeof toast === "function") toast("Inversión eliminada", "info");
  }

  function abrirModalSimulador() {
    let modal = document.getElementById("modalSimuladorInteresCompuesto");
    if (!modal) {
      const div = document.createElement("div");
      div.id = "modalSimuladorInteresCompuesto";
      div.className = "modal-overlay oculto";
      div.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.88);backdrop-filter:blur(12px);z-index:999999;display:none;align-items:center;justify-content:center;padding:16px;";
      document.body.appendChild(div);
      modal = div;
    }

    const isEn = (typeof idioma !== "undefined" ? idioma : "es") === "en";

    modal.innerHTML = `
      <div class="modal-card card" style="max-width:560px;width:100%;background:#0a121e;border:1px solid rgba(6,182,212,0.3);border-radius:26px;padding:24px;max-height:92vh;overflow-y:auto;box-shadow:0 20px 50px rgba(0,0,0,0.7);">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;border-bottom:1px solid rgba(255,255,255,0.08);padding-bottom:12px;">
          <div style="display:flex;align-items:center;gap:10px;">
            <span style="font-size:26px;">🔮</span>
            <div>
              <h3 style="margin:0;font-size:17px;font-weight:900;color:#e0f2fe;">${isEn ? 'Compound Interest Simulator' : 'Simulador de Interés Compuesto'}</h3>
              <div style="font-size:11px;color:#94a3b8;">${isEn ? 'Long-term exponential projection' : 'Proyección exponencial a largo plazo'}</div>
            </div>
          </div>
          <button onclick="document.getElementById('modalSimuladorInteresCompuesto').style.display='none'" class="btn-sm btn-gris" style="border-radius:50%;width:32px;height:32px;padding:0;margin:0;">✕</button>
        </div>

        <!-- CONTROLES DINÁMICOS -->
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px;">
          <div>
            <label style="font-size:11px;color:#94a3b8;font-weight:700;display:block;margin-bottom:4px;">${isEn ? 'Initial Capital ($)' : 'Capital Inicial ($)'}</label>
            <input type="number" id="simCapInicial" value="1000000" min="0" step="50000" style="margin:0;padding:10px;font-size:13px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.1);color:#fff;border-radius:12px;" oninput="InvestmentsNetWorth.calcularProyeccion()">
          </div>
          <div>
            <label style="font-size:11px;color:#94a3b8;font-weight:700;display:block;margin-bottom:4px;">${isEn ? 'Monthly Contribution ($)' : 'Aporte Mensual ($)'}</label>
            <input type="number" id="simAporteMensual" value="300000" min="0" step="10000" style="margin:0;padding:10px;font-size:13px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.1);color:#fff;border-radius:12px;" oninput="InvestmentsNetWorth.calcularProyeccion()">
          </div>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:16px;">
          <div>
            <label style="font-size:11px;color:#94a3b8;font-weight:700;display:block;margin-bottom:4px;">${isEn ? 'Annual Return (% A.E.)' : 'Rendimiento Anual (% E.A.)'}</label>
            <input type="number" id="simTasaAnual" value="12" min="1" max="50" step="0.5" style="margin:0;padding:10px;font-size:13px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.1);color:#fff;border-radius:12px;" oninput="InvestmentsNetWorth.calcularProyeccion()">
          </div>
          <div>
            <label style="font-size:11px;color:#94a3b8;font-weight:700;display:block;margin-bottom:4px;">${isEn ? 'Investment Years' : 'Años de Inversión'}</label>
            <input type="number" id="simAnios" value="10" min="1" max="40" style="margin:0;padding:10px;font-size:13px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.1);color:#fff;border-radius:12px;" oninput="InvestmentsNetWorth.calcularProyeccion()">
          </div>
        </div>

        <!-- CANVAS GRÁFICO 60FPS -->
        <div style="background:#050a12;border:1px solid rgba(255,255,255,0.06);border-radius:18px;padding:14px;margin-bottom:16px;">
          <div style="font-size:11px;font-weight:700;color:#94a3b8;margin-bottom:8px;display:flex;justify-content:space-between;">
            <span>${isEn ? 'Exponential Growth Curve' : 'Curva de Crecimiento Exponencial'}</span>
            <div style="display:flex;gap:8px;">
              <span style="color:#22c55e;">● Total</span>
              <span style="color:#06b6d4;">● ${isEn ? 'Deposits' : 'Aportes'}</span>
              <span style="color:#a855f7;">● ${isEn ? 'Interest' : 'Intereses'}</span>
            </div>
          </div>
          <canvas id="simCanvasCompuesto" height="180" style="width:100%;height:180px;"></canvas>
        </div>

        <!-- TARJETA RESULTADOS FINALES -->
        <div id="simResultadosBox" style="background:rgba(34,197,94,0.08);border:1px solid rgba(34,197,94,0.25);border-radius:18px;padding:16px;margin-bottom:14px;"></div>

        <!-- TABLA DESGLOSE AÑO POR AÑO -->
        <div style="font-size:12px;font-weight:800;margin-bottom:8px;color:#e2e8f0;">📊 ${isEn ? 'Year-by-Year Wealth Breakdown' : 'Desglose de Riqueza Año por Año'}</div>
        <div id="simTablaDesglose" style="max-height:160px;overflow-y:auto;background:rgba(0,0,0,0.3);border-radius:12px;border:1px solid rgba(255,255,255,0.05);font-size:11px;"></div>
      </div>
    `;

    modal.style.display = "flex";
    setTimeout(() => {
      calcularProyeccion();
    }, 50);

    if (typeof ganarXP === "function") ganarXP(10, isEn ? "Compound Interest Simulation" : "Simulación de Interés Compuesto");
  }

  function calcularProyeccion() {
    const isEn = (typeof idioma !== "undefined" ? idioma : "es") === "en";
    const cIni = parseFloat(document.getElementById("simCapInicial")?.value || "0");
    const aMen = parseFloat(document.getElementById("simAporteMensual")?.value || "0");
    const rAnual = parseFloat(document.getElementById("simTasaAnual")?.value || "0") / 100;
    const anios = parseInt(document.getElementById("simAnios")?.value || "10", 10);

    const fmt = typeof fmtMoneda === "function" ? fmtMoneda : (v) => `$${v.toLocaleString()}`;
    const tasaMensual = Math.pow(1 + rAnual, 1 / 12) - 1;

    let saldoTotal = cIni;
    let totalDepositado = cIni;
    const datosAnuales = [];

    for (let anio = 1; anio <= anios; anio++) {
      for (let m = 1; m <= 12; m++) {
        saldoTotal = saldoTotal * (1 + tasaMensual) + aMen;
        totalDepositado += aMen;
      }
      const interesesAcumulados = saldoTotal - totalDepositado;
      datosAnuales.push({
        anio,
        total: Math.round(saldoTotal),
        depositado: Math.round(totalDepositado),
        intereses: Math.round(interesesAcumulados)
      });
    }

    const final = datosAnuales[datosAnuales.length - 1] || { total: 0, depositado: 0, intereses: 0 };
    const pctIntereses = final.total > 0 ? Math.round((final.intereses / final.total) * 100) : 0;

    const resBox = document.getElementById("simResultadosBox");
    if (resBox) {
      resBox.innerHTML = `
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;text-align:center;">
          <div>
            <div style="font-size:10px;color:var(--muted);font-weight:700;">${isEn ? 'ACCUMULATED TOTAL' : 'TOTAL ACUMULADO'}</div>
            <div style="font-size:16px;font-weight:900;color:var(--verde);margin-top:2px;">${fmt(final.total)}</div>
          </div>
          <div>
            <div style="font-size:10px;color:var(--muted);font-weight:700;">${isEn ? 'YOUR DEPOSITS' : 'TUS APORTES'}</div>
            <div style="font-size:14px;font-weight:800;color:#06b6d4;margin-top:2px;">${fmt(final.depositado)}</div>
          </div>
          <div>
            <div style="font-size:10px;color:var(--muted);font-weight:700;">${isEn ? 'INTEREST EARNED' : 'INTERESES GANADOS'}</div>
            <div style="font-size:14px;font-weight:800;color:#c084fc;margin-top:2px;">+${fmt(final.intereses)}</div>
          </div>
        </div>
        <div style="margin-top:10px;font-size:11px;color:#cbd5e1;text-align:center;border-top:1px solid rgba(255,255,255,0.06);padding-top:8px;">
          ${isEn ? `🚀 <strong>${pctIntereses}%</strong> of your final wealth will be money generated automatically by interest!` : `🚀 ¡El <strong>${pctIntereses}%</strong> de tu patrimonio final será dinero generado automáticamente por tus intereses!`}
        </div>
      `;
    }

    const tabla = document.getElementById("simTablaDesglose");
    if (tabla) {
      tabla.innerHTML = `
        <table style="width:100%;border-collapse:collapse;text-align:left;">
          <thead>
            <tr style="border-bottom:1px solid rgba(255,255,255,0.08);color:var(--muted);">
              <th style="padding:6px 8px;">${isEn ? 'Year' : 'Año'}</th>
              <th style="padding:6px 8px;">${isEn ? 'Deposits' : 'Aportes'}</th>
              <th style="padding:6px 8px;">${isEn ? 'Interest' : 'Intereses'}</th>
              <th style="padding:6px 8px;text-align:right;">${isEn ? 'Total' : 'Total'}</th>
            </tr>
          </thead>
          <tbody>
            ${datosAnuales.map(d => `
              <tr style="border-bottom:1px solid rgba(255,255,255,0.03);">
                <td style="padding:6px 8px;font-weight:700;">${isEn ? `Year ${d.anio}` : `Año ${d.anio}`}</td>
                <td style="padding:6px 8px;color:#06b6d4;">${fmt(d.depositado)}</td>
                <td style="padding:6px 8px;color:#c084fc;">+${fmt(d.intereses)}</td>
                <td style="padding:6px 8px;text-align:right;font-weight:800;color:var(--verde);">${fmt(d.total)}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      `;
    }

    dibujarCanvasSimulador(datosAnuales);
  }

  function dibujarCanvasSimulador(datos) {
    const canvas = document.getElementById("simCanvasCompuesto");
    if (!canvas || !datos || datos.length === 0) return;

    const ctx = canvas.getContext("2d");
    const width = (canvas.width = canvas.parentElement.clientWidth - 28);
    const height = (canvas.height = 180);

    ctx.clearRect(0, 0, width, height);

    const padding = 20;
    const maxVal = Math.max(...datos.map(d => d.total), 100);
    const stepX = (width - padding * 2) / Math.max(datos.length - 1, 1);

    ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
    ctx.lineWidth = 1;
    for (let i = 1; i <= 3; i++) {
      const y = height - padding - (i * (height - padding * 2)) / 3;
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(width - padding, y);
      ctx.stroke();
    }

    ctx.beginPath();
    datos.forEach((pt, i) => {
      const x = padding + i * stepX;
      const y = height - padding - (pt.depositado / maxVal) * (height - padding * 2);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = "#06b6d4";
    ctx.lineWidth = 2;
    ctx.stroke();

    const grad = ctx.createLinearGradient(0, padding, 0, height - padding);
    grad.addColorStop(0, "rgba(34, 197, 94, 0.35)");
    grad.addColorStop(1, "rgba(34, 197, 94, 0.0)");

    ctx.beginPath();
    datos.forEach((pt, i) => {
      const x = padding + i * stepX;
      const y = height - padding - (pt.total / maxVal) * (height - padding * 2);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.lineTo(padding + (datos.length - 1) * stepX, height - padding);
    ctx.lineTo(padding, height - padding);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.beginPath();
    datos.forEach((pt, i) => {
      const x = padding + i * stepX;
      const y = height - padding - (pt.total / maxVal) * (height - padding * 2);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = "#22c55e";
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  return {
    cargarInversiones,
    guardarInversiones,
    limpiarEjemplosYCrear,
    restaurarInversionesEjemplo,
    crearInversionPlantilla,
    calcularPatrimonioNeto,
    renderVistaPatrimonio,
    abrirModalNuevaInversion,
    guardarInversion,
    abrirModalActualizarValor,
    eliminarInversion,
    abrirModalSimulador,
    calcularProyeccion
  };
})();

window.renderPatrimonioNeto = function() {
  if (window.InvestmentsNetWorth) {
    InvestmentsNetWorth.renderVistaPatrimonio();
  }
};
