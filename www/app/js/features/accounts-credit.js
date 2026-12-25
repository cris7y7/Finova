// ══════════════════════════════════════════════════════════════════════════
// NOVYRA ADVANCED MULTI-CURRENCY ACCOUNTS, CREDIT CARDS & AMORTIZATION V4.3
// Soporte Multi-Moneda (COP, USD, EUR, MXN, CLP, ARS, PEN, BRL, GBP),
// Ciclo de Facturación con Días al Corte y Tabla de Amortización Francesa
// ══════════════════════════════════════════════════════════════════════════

const MONEDAS_DISPONIBLES = {
  COP: { nombre: "Peso Colombiano", sym: "$", loc: "es-CO", dec: 0, tasaVsCOP: 1 },
  USD: { nombre: "Dólar Estadounidense", sym: "US$", loc: "en-US", dec: 2, tasaVsCOP: 0.00025 },
  EUR: { nombre: "Euro", sym: "€", loc: "de-DE", dec: 2, tasaVsCOP: 0.00023 },
  MXN: { nombre: "Peso Mexicano", sym: "MX$", loc: "es-MX", dec: 2, tasaVsCOP: 0.0043 },
  CLP: { nombre: "Peso Chileno", sym: "CLP$", loc: "es-CL", dec: 0, tasaVsCOP: 0.24 },
  ARS: { nombre: "Peso Argentino", sym: "ARS$", loc: "es-AR", dec: 2, tasaVsCOP: 0.26 },
  PEN: { nombre: "Sol Peruano", sym: "S/", loc: "es-PE", dec: 2, tasaVsCOP: 0.00094 },
  BRL: { nombre: "Real Brasileño", sym: "R$", loc: "pt-BR", dec: 2, tasaVsCOP: 0.0014 },
  GBP: { nombre: "Libra Esterlina", sym: "£", loc: "en-GB", dec: 2, tasaVsCOP: 0.00020 }
};

function fmtMonedaCuenta(valor, codMoneda = "COP") {
  const m = MONEDAS_DISPONIBLES[codMoneda] || MONEDAS_DISPONIBLES.COP;
  const v = Math.round(valor * Math.pow(10, m.dec)) / Math.pow(10, m.dec);
  return `${m.sym} ${v.toLocaleString(m.loc, { minimumFractionDigits: m.dec, maximumFractionDigits: m.dec })}`;
}

function convertirACOP(monto, codMoneda = "COP") {
  if (codMoneda === "COP") return monto;
  const tasa = (typeof tasas !== "undefined" && tasas[codMoneda]) ? tasas[codMoneda] : MONEDAS_DISPONIBLES[codMoneda]?.tasaVsCOP || 0.00025;
  return tasa > 0 ? Math.round(monto / tasa) : monto;
}

function CuentasDefault() {
  return [
    { id: "efectivo", nombre: "Efectivo", tipo: "efectivo", icono: "💵", color: "#22c55e", moneda: "COP", saldo: 0 },
    { id: "nequi", nombre: "Nequi", tipo: "billetera", icono: "📱", color: "#ec4899", moneda: "COP", saldo: 0 },
    { id: "banco", nombre: "Bancolombia", tipo: "banco", icono: "🏦", color: "#facc15", moneda: "COP", saldo: 0 },
    {
      id: "tc_visa",
      nombre: "Tarjeta Crédito Visa",
      tipo: "credito",
      icono: "💳",
      color: "#a855f7",
      moneda: "COP",
      limiteCredito: 3000000,
      diaCorte: 15,
      diaPago: 30,
      tasaInteres: 2.2
    }
  ];
}

function cargarCuentas() {
  const key = typeof claveP === "function" ? claveP("cuentas") : "novyra_cuentas";
  const raw = localStorage.getItem(key);
  if (!raw) {
    const def = CuentasDefault();
    localStorage.setItem(key, JSON.stringify(def));
    return def;
  }
  try {
    return JSON.parse(raw);
  } catch (e) {
    return CuentasDefault();
  }
}

function guardarCuentas(cuentas) {
  const key = typeof claveP === "function" ? claveP("cuentas") : "novyra_cuentas";
  localStorage.setItem(key, JSON.stringify(cuentas));
  if (typeof window.notificarCambioYBackupDrive === "function") {
    window.notificarCambioYBackupDrive();
  }
}

// ── Sistema de Amortización Francés Bancario ───────────────────────────
function calcularCuotaMensual(monto, cuotas, tasaInteres = 0) {
  if (!cuotas || cuotas <= 1) return { cuotaMensual: monto, totalIntereses: 0, totalPagar: monto };
  const i = (tasaInteres || 0) / 100;
  if (i === 0) {
    const c = monto / cuotas;
    return { cuotaMensual: c, totalIntereses: 0, totalPagar: monto };
  }
  const cuota = (monto * i) / (1 - Math.pow(1 + i, -cuotas));
  const totalPagar = cuota * cuotas;
  const totalIntereses = totalPagar - monto;
  return { cuotaMensual: cuota, totalIntereses, totalPagar };
}

function generarTablaAmortizacion(monto, cuotas, tasaInteres = 0) {
  const tabla = [];
  const i = (tasaInteres || 0) / 100;
  let saldo = monto;
  const { cuotaMensual } = calcularCuotaMensual(monto, cuotas, tasaInteres);

  for (let k = 1; k <= cuotas; k++) {
    const interes = i > 0 ? saldo * i : 0;
    const capital = cuotaMensual - interes;
    saldo = Math.max(0, saldo - capital);

    tabla.push({
      nCuota: k,
      cuota: cuotaMensual,
      capital,
      interes,
      saldoRestante: saldo
    });
  }
  return tabla;
}

// ── Cálculo del Ciclo de Facturación (Días al Corte) ───────────────────
function calcularDiasAlCorte(diaCorte, diaPago) {
  const hoy = new Date();
  const diaHoy = hoy.getDate();

  let fechaCorte = new Date(hoy.getFullYear(), hoy.getMonth(), diaCorte);
  if (diaHoy > diaCorte) {
    fechaCorte = new Date(hoy.getFullYear(), hoy.getMonth() + 1, diaCorte);
  }

  const msPorDia = 86400000;
  const diasAlCorte = Math.ceil((fechaCorte - hoy) / msPorDia);

  let fechaPago = new Date(hoy.getFullYear(), hoy.getMonth(), diaPago);
  if (diaHoy > diaPago) {
    fechaPago = new Date(hoy.getFullYear(), hoy.getMonth() + 1, diaPago);
  }
  const diasAlPago = Math.ceil((fechaPago - hoy) / msPorDia);

  return { diasAlCorte, diasAlPago, fechaCorte, fechaPago };
}

function renderCuentas() {
  const cont = document.getElementById("cuentasGrid");
  const resCont = document.getElementById("resumenCuentasBox");
  if (!cont) return;

  const cuentas = cargarCuentas();
  let saldoDebitoCOP = 0;
  let saldoCreditoPendienteCOP = 0;

  cuentas.forEach(c => {
    const mon = c.moneda || "COP";
    if (c.tipo === "credito") {
      const deudasTC = typeof gastos !== "undefined" ? gastos.filter(g => g.cuentaId === c.id) : [];
      let deudaTotal = 0;
      deudasTC.forEach(g => {
        const nCuotas = g.cuotas || 1;
        const cActual = g.cuotaActual || 1;
        const faltantes = Math.max(0, nCuotas - cActual + 1);
        const calc = calcularCuotaMensual(g.monto, nCuotas, c.tasaInteres);
        deudaTotal += (calc.cuotaMensual * faltantes);
      });
      c.deudaActual = deudaTotal;
      saldoCreditoPendienteCOP += convertirACOP(deudaTotal, mon);
    } else {
      saldoDebitoCOP += convertirACOP(c.saldo || 0, mon);
    }
  });

  const isEn = (typeof idioma !== "undefined" ? idioma : "es") === "en";

  if (resCont) {
    resCont.innerHTML = `
      <div class="stat-box" style="background:linear-gradient(135deg,rgba(34,197,94,0.12),rgba(16,185,129,0.06));border:1px solid rgba(34,197,94,0.3);">
        <div class="stat-label">${isEn ? "💵 Consolidated Available (Debit & Cash)" : "💵 Disponible Consolidado (Débito & Efectivo)"}</div>
        <div class="stat-value" style="color:var(--verde);font-size:20px;font-weight:900;">${typeof fmtMoneda === "function" ? fmtMoneda(saldoDebitoCOP) : `$${saldoDebitoCOP}`}</div>
      </div>
      <div class="stat-box" style="background:linear-gradient(135deg,rgba(239,68,68,0.12),rgba(225,29,72,0.06));border:1px solid rgba(239,68,68,0.3);">
        <div class="stat-label">${isEn ? "💳 Credit Card Debt (Installments)" : "💳 Deuda Tarjetas a Cuotas"}</div>
        <div class="stat-value" style="color:#ef4444;font-size:20px;font-weight:900;">-${typeof fmtMoneda === "function" ? fmtMoneda(saldoCreditoPendienteCOP) : `$${saldoCreditoPendienteCOP}`}</div>
      </div>
    `;
  }

  let html = cuentas.map(c => {
    const esTC = c.tipo === "credito";
    const mon = c.moneda || "COP";
    const badgeMoneda = `<span style="font-size:9px;padding:2px 5px;border-radius:6px;background:rgba(255,255,255,0.08);color:var(--text);font-weight:700;">${mon}</span>`;
    const badgeU4 = c.ultimos4 ? `<span style="font-size:9px;padding:2px 6px;border-radius:6px;background:rgba(255,255,255,0.06);color:var(--hint);font-family:monospace;font-weight:700;">*${c.ultimos4}</span>` : "";

    let subTxt = "";
    if (esTC) {
      const { diasAlCorte, diasAlPago } = calcularDiasAlCorte(c.diaCorte || 15, c.diaPago || 30);
      const colorCorte = diasAlCorte <= 3 ? "#ef4444" : diasAlCorte <= 7 ? "#eab308" : "var(--muted)";
      subTxt = isEn
        ? `<span style="color:${colorCorte};font-weight:700;">📅 Statement in ${diasAlCorte} days</span> · Due in ${diasAlPago}d`
        : `<span style="color:${colorCorte};font-weight:700;">📅 Corte en ${diasAlCorte} días</span> · Paga en ${diasAlPago}d`;
    } else {
      subTxt = isEn ? `Available balance in ${mon}` : `Saldo disponible en ${mon}`;
    }

    const cupoMaxTC = Number(c.limiteCredito || c.cupoTotal || c.cupo || 0);
    const usoPctTC = (esTC && cupoMaxTC > 0)
      ? Math.min(100, Math.round(((Number(c.deudaActual) || 0) / cupoMaxTC) * 100))
      : 0;
    const colUsoTC = usoPctTC <= 30 ? "var(--verde)" : usoPctTC <= 60 ? "#f59e0b" : "#ef4444";
    const badgeUsoTC = (esTC && cupoMaxTC > 0)
      ? `<span style="font-size:10px;padding:2px 6px;border-radius:6px;background:rgba(255,255,255,0.05);border:1px solid ${colUsoTC};color:${colUsoTC};font-weight:700;white-space:nowrap;">${isEn ? `Use: ${usoPctTC}%` : `Uso: ${usoPctTC}%`}</span>`
      : "";

    const valTxt = esTC
      ? `<div style="font-weight:900;color:#ef4444;font-size:15px;">-${fmtMonedaCuenta(c.deudaActual || 0, mon)}</div>
         <div style="font-size:10px;color:var(--hint);">${isEn ? "Available credit: " : "Cupo libre: "}${fmtMonedaCuenta(Math.max(0, (c.limiteCredito || 0) - (c.deudaActual || 0)), mon)}</div>`
      : `<div style="font-weight:900;color:var(--verde);font-size:16px;">${fmtMonedaCuenta(c.saldo || 0, mon)}</div>`;

    return `
      <div class="cuenta-card" style="border-left: 5px solid ${c.color || '#3b82f6'};">
        <div class="cuenta-header" style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
          <div style="display:flex;align-items:flex-start;gap:12px;flex:1;min-width:0;">
            <div class="cuenta-icono" style="flex-shrink:0;">${c.icono || '💳'}</div>
            <div style="flex:1;min-width:0;">
              <div class="cuenta-nombre" style="display:flex;align-items:center;flex-wrap:wrap;gap:6px;word-break:break-word;">
                <span>${c.nombre}</span>
                ${badgeU4}
                ${badgeMoneda}
                ${esTC ? `<span style="font-size:10px;padding:2px 6px;border-radius:6px;background:rgba(168,85,247,0.2);color:#c084fc;font-weight:700;white-space:nowrap;">${isEn ? "CREDIT CARD" : "TARJETA CRÉDITO"}</span>` : ''}
                ${badgeUsoTC}
              </div>
              <div class="cuenta-sub">
                ${subTxt}
                ${c.ultimaReconciliacion ? ` • <span style="color:var(--verde);font-weight:700;">${isEn ? "Balanced ✓" : "Cuadrada ✓"}</span>` : ''}
              </div>
            </div>
          </div>
          <div style="text-align:right;flex-shrink:0;white-space:nowrap;">
            ${valTxt}
          </div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;align-items:center;">
          <button class="btn-extracto-tc" onclick="verExtractoTC('${c.id}')" style="flex:1 1 115px;width:auto;min-height:38px;font-size:11px;padding:8px 10px;margin:0;display:flex;align-items:center;justify-content:center;gap:4px;">
            <span>📋</span> <span>${isEn ? "Transactions" : "Ver Movimientos"}</span>
          </button>
          <button class="btn-primary" onclick="abrirModalReconciliarCuenta('${c.id}')" style="flex:1 1 110px;width:auto;min-height:38px;font-size:11px;padding:8px 10px;margin:0;background:linear-gradient(135deg,#22c55e,#16a34a);color:#022c16;font-weight:800;border:none;border-radius:10px;display:flex;align-items:center;justify-content:center;gap:4px;">
            <span>⚖️</span> <span>${isEn ? "Match Balance" : "Cuadrar Saldo"}</span>
          </button>
          ${!esTC ? `<button class="btn-gris card-icon-btn" onclick="abrirModalAjustarSaldo('${c.id}')" title="${isEn ? 'Edit balance' : 'Editar saldo'}">✏️</button>` : ''}
          <button class="btn-gris card-icon-btn" onclick="eliminarCuenta('${c.id}')" style="color:#ef4444;" title="${isEn ? 'Delete account' : 'Eliminar cuenta'}">🗑️</button>
        </div>
      </div>
    `;
  }).join("");

  cont.innerHTML = html;

  // Manejo de Estado Vacío de Tarjetas de Crédito
  const creditCards = cuentas.filter(c => c.tipo === "credito");
  const emptyStateTC = document.getElementById("emptyStateCreditCards");
  if (emptyStateTC) {
    emptyStateTC.style.display = creditCards.length === 0 ? "flex" : "none";
  }
}

// ── Presets Rápidos a 1 Toque ──────────────────────────────────────────
window.aplicarPresetCuenta = function(presetKey, targetModal) {
  const presets = {
    nequi: { nombre: "Nequi", tipo: "billetera", icono: "💜", color: "#a855f7", tcColor: "#a855f7" },
    bancolombia: { nombre: "Bancolombia", tipo: "banco", icono: "🟡", color: "#eab308", tcColor: "#eab308" },
    daviplata: { nombre: "DaviPlata", tipo: "billetera", icono: "❤️", color: "#ef4444", tcColor: "#ef4444" },
    nubank: { nombre: "NuBank", tipo: "credito", icono: "🟣", color: "#9333ea", tcColor: "#a855f7" },
    bbva: { nombre: "BBVA", tipo: "banco", icono: "🔵", color: "#2563eb", tcColor: "#2563eb" },
    efectivo: { nombre: "Efectivo", tipo: "efectivo", icono: "💵", color: "#22c55e", tcColor: "#0f172a" }
  };

  const p = presets[presetKey];
  if (!p) return;

  if (targetModal === "modalOnboardingTC") {
    const inputNom = document.getElementById("tcNombre");
    if (inputNom) inputNom.value = p.nombre;
    const radioColor = document.querySelector(`input[name="tcColor"][value="${p.tcColor}"]`);
    if (radioColor) radioColor.checked = true;
    const inputCupo = document.getElementById("tcCupoVisual");
    if (inputCupo) inputCupo.focus();
  } else {
    const inputNom = document.getElementById("cuentaNombre");
    if (inputNom) inputNom.value = p.nombre;
    const selectTipo = document.getElementById("cuentaTipo");
    if (selectTipo) {
      selectTipo.value = p.tipo;
      toggleCamposTC();
    }
    const inputSaldo = document.getElementById("cuentaSaldo");
    if (inputSaldo) inputSaldo.focus();
  }

  if (typeof toast === "function") {
    toast(`Preset ${p.nombre} aplicado ✨`, "info");
  }
};

function abrirModalNuevaCuenta() {
  const modal = document.getElementById("modalNuevaCuenta");
  if (!modal) return;
  modal.style.display = "flex";
  document.getElementById("cuentaNombre").value = "";
  document.getElementById("cuentaSaldo").value = "";
  document.getElementById("cuentaTipo").value = "banco";
  const elU4 = document.getElementById("cuentaUltimos4");
  if (elU4) elU4.value = "";
  const selMon = document.getElementById("cuentaMoneda");
  if (selMon) selMon.value = typeof moneda !== "undefined" ? moneda : "COP";
  toggleCamposTC();
}

function cerrarModalNuevaCuenta() {
  const modal = document.getElementById("modalNuevaCuenta");
  if (modal) modal.style.display = "none";
}

function toggleCamposTC() {
  const tipo = document.getElementById("cuentaTipo")?.value;
  const camposTC = document.getElementById("camposTCGroup");
  if (camposTC) {
    camposTC.style.display = tipo === "credito" ? "block" : "none";
  }
}

function agregarCuenta() {
  const nombre = document.getElementById("cuentaNombre").value.trim();
  const tipo = document.getElementById("cuentaTipo").value;
  const monedaSel = document.getElementById("cuentaMoneda")?.value || (typeof moneda !== "undefined" ? moneda : "COP");
  const saldo = parseFloat(document.getElementById("cuentaSaldo").value || "0");
  const ultimos4 = (document.getElementById("cuentaUltimos4")?.value || "").replace(/\D/g, "").slice(0, 4);
  const iconoMap = { banco: "🏦", billetera: "📱", efectivo: "💵", credito: "💳" };
  const colorMap = { banco: "#3b82f6", billetera: "#ec4899", efectivo: "#22c55e", credito: "#a855f7" };

  if (!nombre) return toast(idioma === "es" ? "Escribe un nombre para la cuenta" : "Enter an account name", "warn");

  const cuentas = cargarCuentas();
  const nueva = {
    id: "cnt_" + Date.now(),
    nombre,
    tipo,
    moneda: monedaSel,
    icono: iconoMap[tipo] || "💳",
    color: colorMap[tipo] || "#3b82f6",
    saldo: saldo,
    ultimos4: ultimos4
  };

  if (tipo === "credito") {
    nueva.limiteCredito = parseFloat(document.getElementById("tcLimite")?.value || "0");
    nueva.diaCorte = parseInt(document.getElementById("tcDiaCorte")?.value || "15", 10);
    nueva.diaPago = parseInt(document.getElementById("tcDiaPago")?.value || "30", 10);
    nueva.tasaInteres = parseFloat(document.getElementById("tcTasa")?.value || "0");
  }

  cuentas.push(nueva);
  guardarCuentas(cuentas);
  cerrarModalNuevaCuenta();
  renderCuentas();
  cargarCuentasEnSelects();
  toast(idioma === "es" ? "Cuenta creada con éxito ✅" : "Account created ✅");
}

function eliminarCuenta(id) {
  if (!confirm(idioma === "es" ? "¿Deseas eliminar esta cuenta?" : "Delete account?")) return;
  let cuentas = cargarCuentas();
  cuentas = cuentas.filter(c => c.id !== id);
  guardarCuentas(cuentas);
  renderCuentas();
  cargarCuentasEnSelects();
  toast(idioma === "es" ? "Cuenta eliminada" : "Account deleted");
}

function abrirModalAjustarSaldo(id) {
  const cuentas = cargarCuentas();
  const c = cuentas.find(x => x.id === id);
  if (!c) return;

  const mon = c.moneda || "COP";
  const nuevoSaldoStr = prompt(idioma === "es" ? `Ingresa el nuevo saldo disponible para ${c.nombre} (${mon}):` : `Enter new balance for ${c.nombre} (${mon}):`, c.saldo || 0);
  if (nuevoSaldoStr === null) return;
  const nVal = parseFloat(nuevoSaldoStr);
  if (isNaN(nVal)) return toast("Monto inválido", "warn");

  c.saldo = nVal;
  guardarCuentas(cuentas);
  renderCuentas();
  toast(idioma === "es" ? "Saldo actualizado ✅" : "Balance updated ✅");
}

// ── Reconciliación Inteligente / One-Tap Balance Matcher ───────────────
function abrirModalReconciliarCuenta(id) {
  const cuentas = cargarCuentas();
  const c = cuentas.find(x => x.id === id);
  if (!c) return;

  const mon = c.moneda || "COP";
  const esTC = c.tipo === "credito";
  let modal = document.getElementById("modalReconciliarCuenta");
  if (!modal) {
    const div = document.createElement("div");
    div.id = "modalReconciliarCuenta";
    div.className = "modal-overlay";
    div.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.85);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);z-index:999999;display:none;align-items:center;justify-content:center;padding:16px;";
    document.body.appendChild(div);
    modal = div;
  }

  const saldoActual = esTC ? (c.deudaActual || 0) : (c.saldo || 0);
  const labelSaldo = esTC ? `¿Cuál es tu deuda o saldo pendiente actual en ${c.nombre}?` : `¿Cuánto saldo real tienes HOY en ${c.nombre}?`;
  const labelRegistrado = esTC ? "Deuda registrada en NOVYRA:" : "Saldo registrado en NOVYRA:";

  modal.innerHTML = `
    <div class="modal-card card" style="max-width:420px;width:100%;background:#0d1322;border:1px solid rgba(34,197,94,0.3);border-radius:24px;padding:24px;box-shadow:0 20px 50px rgba(0,0,0,0.8);color:#fff;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
        <div style="display:flex;align-items:center;gap:10px;">
          <div style="width:36px;height:36px;border-radius:10px;background:rgba(34,197,94,0.15);display:flex;align-items:center;justify-content:center;font-size:18px;">
            ⚖️
          </div>
          <div>
            <h3 style="margin:0;font-size:15px;font-weight:900;">${esTC ? 'Cuadrar Deuda Tarjeta' : 'Cuadrar Saldo Real'}</h3>
            <div style="font-size:11px;color:var(--muted);">${c.icono || '🏦'} ${c.nombre} (${mon})</div>
          </div>
        </div>
        <button onclick="document.getElementById('modalReconciliarCuenta').style.display='none'" class="btn-gris btn-sm" style="margin:0;width:30px;height:30px;padding:0;border-radius:50%;">✕</button>
      </div>

      <div style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:12px;margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--muted);margin-bottom:4px;">
          <span>${labelRegistrado}</span>
          <strong style="color:#fff;font-size:13px;">${fmtMonedaCuenta(saldoActual, mon)}</strong>
        </div>
        ${c.ultimaReconciliacion ? `
          <div style="font-size:10.5px;color:var(--verde);margin-top:4px;">
            ✓ Último cuadre: ${new Date(c.ultimaReconciliacion).toLocaleDateString('es-CO', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
          </div>
        ` : ''}
      </div>

      <div style="margin-bottom:14px;">
        <label style="font-size:11.5px;color:var(--muted);display:block;margin-bottom:6px;font-weight:700;">
          ${labelSaldo}
        </label>
        <input type="number" id="inputSaldoRealReconciliar" value="${saldoActual}" step="any"
          style="width:100%;font-size:18px;font-weight:900;padding:12px;background:#131a2b;color:var(--verde);border:1px solid rgba(34,197,94,0.4);border-radius:12px;margin:0;"
          oninput="actualizarPreviewReconciliacion(${saldoActual}, '${mon}', ${esTC})"
        >
      </div>

      <!-- Live Diff Preview -->
      <div id="previewReconciliacionBox" style="background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);border-radius:14px;padding:12px;margin-bottom:16px;font-size:11.5px;line-height:1.4;">
        <div style="color:var(--muted);">Sin diferencia. Tu cuenta está perfectamente cuadrada.</div>
      </div>

      <div style="display:flex;gap:8px;">
        <button onclick="ejecutarReconciliacionCuenta('${c.id}')" style="flex:1;margin:0;padding:12px;font-size:13px;font-weight:800;border-radius:12px;background:linear-gradient(135deg,#22c55e,#16a34a);color:#022c16;border:none;cursor:pointer;">
          ⚖️ Cuadrar Cuenta
        </button>
        <button onclick="document.getElementById('modalReconciliarCuenta').style.display='none'" class="btn-gris" style="flex:1;margin:0;padding:12px;font-size:12px;">
          Cancelar
        </button>
      </div>
    </div>
  `;

  modal.style.display = "flex";
  actualizarPreviewReconciliacion(saldoActual, mon, esTC);
}

function actualizarPreviewReconciliacion(saldoActual, mon, esTC = false) {
  const box = document.getElementById("previewReconciliacionBox");
  const input = document.getElementById("inputSaldoRealReconciliar");
  if (!box || !input) return;

  const saldoReal = parseFloat(input.value || "0");
  const dif = saldoReal - saldoActual;

  if (Math.abs(dif) < 0.01) {
    box.innerHTML = `<span style="color:var(--verde);font-weight:800;">✓ Saldo idéntico.</span> No hay descuadre en tu cuenta.`;
  } else if (dif < 0) {
    box.innerHTML = `
      <div style="color:#ef4444;font-weight:800;margin-bottom:2px;">Diferencia: ${fmtMonedaCuenta(dif, mon)}</div>
      <div style="color:var(--muted);">Se creará un registro de <strong>Ajuste de Reconciliación ⚖️</strong> por <span style="color:#ef4444;">${fmtMonedaCuenta(Math.abs(dif), mon)}</span> para nivelar el saldo exacto sin tener que buscar qué gasto faltó.</div>
    `;
  } else {
    box.innerHTML = `
      <div style="color:#38bdf8;font-weight:800;margin-bottom:2px;">Diferencia: +${fmtMonedaCuenta(dif, mon)}</div>
      <div style="color:var(--muted);">Se agregará un <strong>Ajuste Positivo de Reconciliación ⚖️</strong> por <span style="color:#38bdf8;">+${fmtMonedaCuenta(dif, mon)}</span> para que tu cuenta quede exactamente en ${fmtMonedaCuenta(saldoReal, mon)}.</div>
    `;
  }
}

function ejecutarReconciliacionCuenta(id) {
  const cuentas = cargarCuentas();
  const c = cuentas.find(x => x.id === id);
  if (!c) return;

  const input = document.getElementById("inputSaldoRealReconciliar");
  if (!input) return;

  const saldoReal = parseFloat(input.value);
  if (isNaN(saldoReal)) return toast("Ingresa un monto válido", "warn");

  const esTC = c.tipo === "credito";
  const saldoAnterior = esTC ? (c.deudaActual || 0) : (c.saldo || 0);
  const dif = saldoReal - saldoAnterior;
  const mon = c.moneda || "COP";

  if (Math.abs(dif) >= 0.01) {
    const copVal = convertirACOP(Math.abs(dif), mon);
    const nuevoRegistro = {
      id: Date.now() + Math.random(),
      fecha: new Date().toISOString(),
      monto: copVal,
      categoria: "Ajustes",
      nota: dif < 0 ? `Ajuste de Reconciliación ⚖️ (${c.nombre}) #Reconciliacion` : `Ajuste Positivo Reconciliación ⚖️ (${c.nombre}) #Reconciliacion`,
      cuentaId: c.id,
      esReconciliacion: true
    };

    if (typeof gastos === "undefined" || !Array.isArray(gastos)) window.gastos = [];
    gastos.unshift(nuevoRegistro);
  }

  if (esTC) {
    c.deudaActual = saldoReal;
  } else {
    c.saldo = saldoReal;
  }
  c.ultimaReconciliacion = new Date().toISOString();

  guardarCuentas(cuentas);
  if (typeof guardarDatosPerfil === "function") guardarDatosPerfil();
  else if (typeof guardar === "function") guardar();
  if (typeof mostrar === "function") mostrar();
  if (typeof renderCuentas === "function") renderCuentas();
  if (typeof sincronizarWidget === "function") sincronizarWidget();

  document.getElementById("modalReconciliarCuenta").style.display = "none";
  toast(`⚖️ Cuenta ${c.nombre} cuadrada con éxito en ${fmtMonedaCuenta(saldoReal, mon)}`, "success");
}

// ── Transferencias Entre Cuentas con Conversión ─────────────────────────
function abrirModalTransferencia() {
  const cuentas = cargarCuentas().filter(c => c.tipo !== "credito");
  if (cuentas.length < 2) {
    return toast(idioma === "es" ? "Necesitas al menos 2 cuentas de débito o efectivo para transferir 🏦" : "Need at least 2 accounts 🏦", "warn");
  }

  const modal = document.getElementById("modalTransferirCuentas");
  const selOrig = document.getElementById("transfOrigen");
  const selDest = document.getElementById("transfDestino");
  if (!modal || !selOrig || !selDest) return;

  selOrig.innerHTML = cuentas.map(c => `<option value="${c.id}">${c.icono} ${c.nombre} (${fmtMonedaCuenta(c.saldo || 0, c.moneda || 'COP')})</option>`).join("");
  selDest.innerHTML = cuentas.map(c => `<option value="${c.id}">${c.icono} ${c.nombre} (${fmtMonedaCuenta(c.saldo || 0, c.moneda || 'COP')})</option>`).join("");

  if (cuentas.length > 1) selDest.selectedIndex = 1;

  document.getElementById("transfMonto").value = "";
  modal.style.display = "flex";
}

function cerrarModalTransferencia() {
  const modal = document.getElementById("modalTransferirCuentas");
  if (modal) modal.style.display = "none";
}

function realizarTransferenciaCuentas() {
  const origId = document.getElementById("transfOrigen").value;
  const destId = document.getElementById("transfDestino").value;
  const montoInput = parseFloat(document.getElementById("transfMonto").value || "0");

  if (origId === destId) {
    return toast(idioma === "es" ? "La cuenta de origen y destino deben ser distintas" : "Choose different accounts", "warn");
  }
  if (!montoInput || montoInput <= 0) {
    return toast(idioma === "es" ? "Ingresa un monto válido" : "Enter valid amount", "warn");
  }

  const cuentas = cargarCuentas();
  const cOrig = cuentas.find(c => c.id === origId);
  const cDest = cuentas.find(c => c.id === destId);

  if (!cOrig || !cDest) return;

  if (cOrig.saldo < montoInput) {
    return toast(idioma === "es" ? `Saldo insuficiente en ${cOrig.nombre}` : "Insufficient funds", "warn");
  }

  // Conversión entre divisas si difieren
  const monOrig = cOrig.moneda || "COP";
  const monDest = cDest.moneda || "COP";
  let montoDestino = montoInput;

  if (monOrig !== monDest) {
    const copEquiv = convertirACOP(montoInput, monOrig);
    const tasaDest = (typeof tasas !== "undefined" && tasas[monDest]) ? tasas[monDest] : MONEDAS_DISPONIBLES[monDest]?.tasaVsCOP || 1;
    montoDestino = monDest === "COP" ? copEquiv : copEquiv * tasaDest;
  }

  cOrig.saldo -= montoInput;
  cDest.saldo += montoDestino;

  guardarCuentas(cuentas);
  cerrarModalTransferencia();
  renderCuentas();
  toast(idioma === "es" ? `Transferidos ${fmtMonedaCuenta(montoInput, monOrig)} a ${cDest.nombre} 💸` : "Transfer completed 💸");
}

// ── Extracto de Cuenta / Tarjeta Espejo & Historial de Movimientos ─────
function verExtractoTC(cuentaId) {
  const cuentas = cargarCuentas();
  const c = cuentas.find(x => x.id === cuentaId);
  if (!c) return;

  const modal = document.getElementById("modalExtractoTC");
  if (!modal) return;

  const mon = c.moneda || "COP";
  const esTC = c.tipo === "credito";
  const u4Badge = c.ultimos4 ? ` (*${c.ultimos4})` : "";

  document.getElementById("extractoTitulo").innerText = `${c.icono || '💳'} ${c.nombre}${u4Badge}`;

  const isEn = (typeof idioma !== "undefined" ? idioma : "es") === "en";

  if (esTC) {
    const { diasAlCorte, diasAlPago } = calcularDiasAlCorte(c.diaCorte || 15, c.diaPago || 30);
    document.getElementById("extractoSub").innerHTML = `
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px;font-size:11px;">
        <span style="background:rgba(255,255,255,0.06);padding:2px 8px;border-radius:6px;">${isEn ? 'Closing Date:' : 'Día Corte:'} <strong>${c.diaCorte}</strong> (${isEn ? `in ${diasAlCorte}d` : `en ${diasAlCorte}d`})</span>
        <span style="background:rgba(255,255,255,0.06);padding:2px 8px;border-radius:6px;">${isEn ? 'Due Date:' : 'Límite Pago:'} <strong>${c.diaPago}</strong> (${isEn ? `in ${diasAlPago}d` : `en ${diasAlPago}d`})</span>
        <span style="background:rgba(168,85,247,0.15);color:#c084fc;padding:2px 8px;border-radius:6px;">${isEn ? 'Rate:' : 'Tasa:'} <strong>${c.tasaInteres || 0}% E.M.</strong></span>
        <span style="background:rgba(34,197,94,0.12);color:var(--verde);padding:2px 8px;border-radius:6px;">${isEn ? 'Available Limit:' : 'Cupo Libre:'} <strong>${fmtMonedaCuenta(Math.max(0, (c.limiteCredito || 0) - (c.deudaActual || 0)), mon)}</strong></span>
      </div>
    `;
  } else {
    document.getElementById("extractoSub").innerHTML = `
      <div style="display:flex;gap:8px;align-items:center;margin-top:4px;flex-wrap:wrap;">
        <span style="background:rgba(34,197,94,0.12);color:var(--verde);padding:3px 10px;border-radius:8px;font-weight:800;font-size:12px;">${isEn ? 'Available Balance:' : 'Saldo Disponible:'} ${fmtMonedaCuenta(c.saldo || 0, mon)}</span>
        <button onclick="cerrarExtractoTC(); abrirModalReconciliarCuenta('${c.id}');" class="btn-primary" style="padding:4px 8px;font-size:11px;border-radius:8px;background:linear-gradient(135deg,#22c55e,#16a34a);color:#022c16;font-weight:800;margin:0;border:none;cursor:pointer;">⚖️ ${isEn ? 'Match Balance' : 'Cuadrar Saldo'}</button>
      </div>
    `;
  }

  const cont = document.getElementById("listaCuotasTC");
  let html = "";

  // 1. Cuotas activas si es TC
  if (esTC) {
    const deudasTC = typeof gastos !== "undefined" ? gastos.filter(g => g.cuentaId === cuentaId && (g.cuotas || 1) > 1) : [];
    if (deudasTC.length > 0) {
      let totalPagoEsteMes = 0;
      html += `<div style="font-size:12px;font-weight:800;color:var(--text);margin-bottom:8px;">${isEn ? 'Pending Installment Purchases:' : 'Compras a Cuotas Pendientes:'}</div>`;
      html += deudasTC.map((g) => {
        const nCuotas = g.cuotas || 1;
        const cActual = g.cuotaActual || 1;
        const calc = calcularCuotaMensual(g.monto, nCuotas, c.tasaInteres);
        totalPagoEsteMes += calc.cuotaMensual;
        const porc = Math.min(100, Math.round((cActual / nCuotas) * 100));

        return `
          <div class="cuota-item" style="flex-direction:column;align-items:stretch;gap:8px;margin-bottom:8px;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <div>
                <div style="font-weight:800;font-size:13px;color:var(--text);">${g.categoria} — ${g.nota || (isEn ? 'No description' : 'Sin nota')}</div>
                <div style="font-size:11px;color:var(--hint);">${isEn ? 'Initial amount:' : 'Valor inicial:'} ${fmtMonedaCuenta(g.monto, mon)}</div>
              </div>
              <div style="text-align:right;">
                <div style="font-weight:900;color:var(--verde);font-size:14px;">${fmtMonedaCuenta(calc.cuotaMensual, mon)}/${isEn ? 'mo' : 'mes'}</div>
                <div style="font-size:10px;color:var(--hint);">${isEn ? 'Total w/interest:' : 'Total c/interés:'} ${fmtMonedaCuenta(calc.totalPagar, mon)}</div>
              </div>
            </div>
            <div>
              <div style="display:flex;justify-content:space-between;font-size:10px;color:var(--muted);font-weight:700;margin-bottom:3px;">
                <span>${isEn ? `Progress: Installment ${cActual} of ${nCuotas}` : `Progreso: Cuota ${cActual} de ${nCuotas}`}</span>
                <span>${porc}% ${isEn ? 'completed' : 'completado'}</span>
              </div>
              <div style="width:100%;height:6px;background:rgba(255,255,255,0.06);border-radius:4px;overflow:hidden;">
                <div style="width:${porc}%;height:100%;background:linear-gradient(90deg,#a855f7,#3b82f6);border-radius:4px;"></div>
              </div>
            </div>
            <div style="display:flex;justify-content:flex-end;margin-top:2px;">
              <button onclick="verTablaAmortizacionPopup(${g.monto}, ${nCuotas}, ${c.tasaInteres || 0}, '${mon}', '${g.nota || g.categoria}')" class="btn-sm btn-gris" style="font-size:10px;padding:3px 8px;margin:0;">
                📊 ${isEn ? 'View Amortization Schedule' : 'Ver Amortización Cuota a Cuota'}
              </button>
            </div>
          </div>
        `;
      }).join("");

      html += `
        <div style="background:rgba(239,68,68,0.1);border:1px solid rgba(239,68,68,0.3);border-radius:14px;padding:12px;margin:10px 0 14px;display:flex;justify-content:space-between;align-items:center;">
          <div>
            <div style="font-size:10.5px;color:var(--hint);font-weight:700;text-transform:uppercase;">${isEn ? 'Total Statement Payment This Month' : 'Pago Total Extracto Este Mes'}</div>
            <div style="color:#ef4444;font-weight:900;font-size:17px;">${fmtMonedaCuenta(totalPagoEsteMes, mon)}</div>
          </div>
          <button onclick="pagarExtractoTC('${c.id}', ${totalPagoEsteMes})" style="background:linear-gradient(135deg,#ef4444,#dc2626);color:white;border:none;padding:8px 12px;border-radius:10px;font-weight:800;font-size:11.5px;cursor:pointer;margin:0;">
            💳 ${isEn ? 'Pay Statement' : 'Pagar Extracto'}
          </button>
        </div>
      `;
    }
  }

  // 2. Historial de movimientos asociados a esta cuenta
  const movsCuenta = typeof gastos !== "undefined" ? gastos.filter(g => g.cuentaId === cuentaId) : [];
  html += `
    <div style="font-size:12px;font-weight:800;color:var(--text);margin:14px 0 8px;display:flex;justify-content:space-between;align-items:center;">
      <span>${isEn ? 'Transaction History' : 'Historial de Movimientos'} (${movsCuenta.length})</span>
      <span style="font-size:10px;color:var(--muted);font-weight:normal;">${isEn ? 'Auto-synced with Radar' : 'Auto-sincronizado con Radar'}</span>
    </div>
  `;

  if (!movsCuenta.length) {
    html += `
      <div style="text-align:center;padding:24px 12px;background:rgba(255,255,255,0.02);border:1px dashed rgba(255,255,255,0.1);border-radius:14px;">
        <div style="font-size:24px;margin-bottom:6px;">📋</div>
        <div style="font-size:12.5px;font-weight:700;color:var(--text);margin-bottom:4px;">${isEn ? 'No transactions recorded yet' : 'Aún no hay movimientos registrados'}</div>
        <div style="font-size:11px;color:var(--muted);line-height:1.4;">${isEn ? 'Expenses registered manually or captured by Bank Radar will appear here.' : 'Tus gastos registrados manualmente o capturados automáticamente por el Radar Bancario se listarán aquí.'}</div>
      </div>
    `;
  } else {
    html += `
      <div style="display:flex;flex-direction:column;gap:6px;max-height:280px;overflow-y:auto;padding-right:2px;">
        ${movsCuenta.slice(0, 50).map(g => {
          const f = new Date(g.fecha);
          const fStr = isNaN(f.getTime()) ? "" : f.toLocaleDateString(isEn ? "en-US" : "es-CO", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
          const esAjuste = g.esReconciliacion;
          return `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);border-radius:12px;">
              <div style="flex:1;min-width:0;margin-right:10px;">
                <div style="font-size:12px;font-weight:700;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                  ${esAjuste ? (isEn ? '⚖️ Balance Adjustment' : '⚖️ Ajuste Saldo') : (g.categoria || (isEn ? 'Expense' : 'Gasto'))} — ${g.nota || g.comercio || (isEn ? 'No description' : 'Sin nota')}
                </div>
                <div style="font-size:10px;color:var(--muted);">${fStr}</div>
              </div>
              <div style="font-weight:800;font-size:13px;color:${esAjuste ? '#38bdf8' : (esTC ? '#ef4444' : 'var(--text)')};">
                ${fmtMonedaCuenta(g.monto, mon)}
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;
  }

  cont.innerHTML = html;
  modal.style.display = "flex";
}

function cerrarExtractoTC() {
  const modal = document.getElementById("modalExtractoTC");
  if (modal) modal.style.display = "none";
}

function verTablaAmortizacionPopup(monto, cuotas, tasaInteres, mon, nombreCompra) {
  let modal = document.getElementById("modalAmortizacionTC");
  if (!modal) {
    const div = document.createElement("div");
    div.id = "modalAmortizacionTC";
    div.className = "modal-overlay oculto";
    div.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.8);backdrop-filter:blur(10px);z-index:999999;display:none;align-items:center;justify-content:center;padding:16px;";
    document.body.appendChild(div);
    modal = div;
  }

  const isEn = (typeof idioma !== "undefined" ? idioma : "es") === "en";
  const tabla = generarTablaAmortizacion(monto, cuotas, tasaInteres);
  const { totalIntereses, totalPagar } = calcularCuotaMensual(monto, cuotas, tasaInteres);

  modal.innerHTML = `
    <div class="modal-card card" style="max-width:520px;width:100%;max-height:85vh;overflow-y:auto;background:var(--card);border-radius:24px;padding:24px;border:1px solid rgba(255,255,255,0.12);">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">
        <div>
          <h3 style="margin:0;font-size:16px;font-weight:800;">${isEn ? 'French Amortization Schedule' : 'Tabla de Amortización Francesa'}</h3>
          <div style="font-size:12px;color:var(--muted);">${nombreCompra} — ${fmtMonedaCuenta(monto, mon)} (${cuotas} ${isEn ? 'installments' : 'cuotas'} @ ${tasaInteres}% E.M.)</div>
        </div>
        <button onclick="document.getElementById('modalAmortizacionTC').style.display='none'" class="btn-sm btn-gris" style="border-radius:50%;width:30px;height:30px;padding:0;margin:0;">✕</button>
      </div>

      <!-- Resumen Interés -->
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:14px;text-align:center;">
        <div style="background:rgba(255,255,255,0.03);padding:8px;border-radius:10px;">
          <div style="font-size:10px;color:var(--muted);">${isEn ? 'Total Interest' : 'Total Intereses'}</div>
          <div style="font-size:14px;font-weight:800;color:#eab308;">${fmtMonedaCuenta(totalIntereses, mon)}</div>
        </div>
        <div style="background:rgba(255,255,255,0.03);padding:8px;border-radius:10px;">
          <div style="font-size:10px;color:var(--muted);">${isEn ? 'Total Final Payment' : 'Total Final a Pagar'}</div>
          <div style="font-size:14px;font-weight:800;color:var(--verde);">${fmtMonedaCuenta(totalPagar, mon)}</div>
        </div>
      </div>

      <!-- Tabla Cuotas -->
      <div style="overflow-x:auto;">
        <table style="width:100%;border-collapse:collapse;font-size:11px;text-align:right;">
          <thead>
            <tr style="border-bottom:1px solid rgba(255,255,255,0.1);color:var(--muted);">
              <th style="text-align:left;padding:6px;">${isEn ? 'Inst.' : 'Cuota'}</th>
              <th style="padding:6px;">${isEn ? 'Total Payment' : 'Cuota Total'}</th>
              <th style="padding:6px;">${isEn ? 'Principal' : 'Capital'}</th>
              <th style="padding:6px;">${isEn ? 'Interest' : 'Interés'}</th>
              <th style="padding:6px;">${isEn ? 'Remaining Balance' : 'Saldo Rest.'}</th>
            </tr>
          </thead>
          <tbody>
            ${tabla.map(row => `
              <tr style="border-bottom:1px solid rgba(255,255,255,0.03);">
                <td style="text-align:left;padding:6px;font-weight:700;color:var(--text);">#${row.nCuota}</td>
                <td style="padding:6px;font-weight:700;color:var(--verde);">${fmtMonedaCuenta(row.cuota, mon)}</td>
                <td style="padding:6px;color:var(--text);">${fmtMonedaCuenta(row.capital, mon)}</td>
                <td style="padding:6px;color:#eab308;">${fmtMonedaCuenta(row.interes, mon)}</td>
                <td style="padding:6px;color:var(--muted);">${fmtMonedaCuenta(row.saldoRestante, mon)}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;

  modal.style.display = "flex";
  requestAnimationFrame(() => modal.classList.remove("oculto"));
}

function pagarExtractoTC(cuentaId, montoTotal) {
  const cuentas = cargarCuentas();
  const c = cuentas.find(x => x.id === cuentaId);
  if (!c) return;

  const fuente = prompt(idioma === "es" ? `¿De qué cuenta deseas descontar el pago de ${fmtMonedaCuenta(montoTotal, c.moneda || 'COP')}? (Escribe 'efectivo', 'nequi' o 'banco')` : "Select source account (efectivo, nequi, banco):", "nequi");
  if (!fuente) return;

  const cOrigen = cuentas.find(x => x.id === fuente.toLowerCase() || x.nombre.toLowerCase().includes(fuente.toLowerCase()));
  if (cOrigen && cOrigen.tipo !== "credito") {
    cOrigen.saldo = Math.max(0, (cOrigen.saldo || 0) - montoTotal);
    guardarCuentas(cuentas);
  }

  if (typeof gastos !== "undefined") {
    gastos.forEach(g => {
      if (g.cuentaId === cuentaId && (g.cuotas || 1) > 1) {
        g.cuotaActual = (g.cuotaActual || 1) + 1;
      }
    });
  }

  if (typeof guardar === "function") guardar();
  cerrarExtractoTC();
  renderCuentas();
  toast(idioma === "es" ? "Extracto pagado y cuotas actualizadas 💳✅" : "Statement paid & installments updated 💳✅");
}

function cargarCuentasEnSelects() {
  const cuentas = cargarCuentas();
  const selectGasto = document.getElementById("gastoCuenta");
  if (!selectGasto) return;

  selectGasto.innerHTML = cuentas.map(c =>
    `<option value="${c.id}">${c.icono} ${c.nombre} (${c.moneda || 'COP'})${c.tipo === 'credito' ? (idioma === 'en' ? ' - Credit Card' : ' - Tarjeta Crédito') : ''}</option>`
  ).join("");
}

// ══════════════════════════════════════════════════════════════════════════
// ONBOARDING TARJETAS DE CRÉDITO CON NLP VOICE LOGGER & DEXIE.JS
// ══════════════════════════════════════════════════════════════════════════

// 1. Inicializar Selector de Días de Corte (1 al 31)
function inicializarSelectCorteTC() {
  const sel = document.getElementById("tcOnboardingDiaCorte");
  const isEn = (typeof idioma !== "undefined" ? idioma : "es") === "en";
  if (sel) {
    sel.innerHTML = Array.from({ length: 31 }, (_, i) => i + 1)
      .map(dia => `<option value="${dia}" ${dia === 15 ? 'selected' : ''}>${isEn ? `Day ${dia} of each month` : `Día ${dia} de cada mes`}</option>`)
      .join("");
  }
}

// 2. Control de Apertura y Cierre del Modal
window.abrirModalTarjeta = function() {
  const modal = document.getElementById("modalOnboardingTC");
  if (!modal) return;
  
  inicializarSelectCorteTC();

  // Limpiar campos
  const elNombre = document.getElementById("tcNombre");
  const elCupoVis = document.getElementById("tcCupoVisual");
  const elCupoReal = document.getElementById("tcCupoReal");
  const elDiaCorte = document.getElementById("tcOnboardingDiaCorte");

  if (elNombre) elNombre.value = "";
  if (elCupoVis) elCupoVis.value = "";
  if (elCupoReal) elCupoReal.value = "0";
  if (elDiaCorte) elDiaCorte.value = "15";
  
  const radioDefault = document.querySelector('input[name="tcColor"][value="#0f172a"]');
  if (radioDefault) radioDefault.checked = true;

  modal.style.display = "flex";
};

window.cerrarModalTarjeta = function() {
  const modal = document.getElementById("modalOnboardingTC");
  if (modal) modal.style.display = "none";
};

// 3. Máscara de Moneda en Tiempo Real
window.aplicarMascaraMoneda = function(input) {
  if (!input) return;
  let raw = input.value.replace(/[^0-9]/g, "");
  if (!raw) {
    input.value = "";
    const elCupo = document.getElementById("tcCupoReal");
    if (elCupo) elCupo.value = "0";
    return;
  }

  const num = parseInt(raw, 10);
  const elCupo = document.getElementById("tcCupoReal");
  if (elCupo) elCupo.value = String(num);
  input.value = `$ ${num.toLocaleString("es-CO")}`;
};

// 4. Parser NLP Local con Regex para Comandos de Voz de Tarjetas
window.parsearTextoTarjetaVoz = function(transcripcion) {
  if (!transcripcion || typeof transcripcion !== "string") return null;
  let t = transcripcion.toLowerCase().trim();

  // A. Normalización de palabras numéricas a dígitos para días de corte
  const palabrasDias = {
    "treinta y uno": 31, "treinta": 30, "veintinueve": 29, "veintiocho": 28, "veintisiete": 27,
    "veintiseis": 26, "veinticinco": 25, "veinticuatro": 24, "veintitres": 23, "veintidos": 22,
    "veintiuno": 21, "veinte": 20, "diecinueve": 19, "dieciocho": 18, "diecisiete": 17,
    "dieciseis": 16, "quince": 15, "catorce": 14, "trece": 13, "doce": 12, "once": 11,
    "diez": 10, "nueve": 9, "ocho": 8, "siete": 7, "seis": 6, "cinco": 5, "cuatro": 4,
    "tres": 3, "dos": 2, "uno": 1, "primero": 1
  };

  for (const [palabra, num] of Object.entries(palabrasDias)) {
    const r = new RegExp(`\\b(corta|corte|corta los|corta el|dia|día|fecha de corte|el día|el dia|los|el)\\s+${palabra}\\b`, "i");
    if (r.test(t)) {
      t = t.replace(r, `corta el ${num}`);
      break;
    }
  }

  // B. BANCOS Y FRANQUICIAS
  const mapaBancos = [
    { regex: /\b(nubank|nu)\b/i, nombre: "NuBank", color: "#a855f7" },
    { regex: /\b(bancolombia)\b/i, nombre: "Bancolombia", color: "#eab308" },
    { regex: /\b(davivienda|daviplata)\b/i, nombre: "Davivienda", color: "#ef4444" },
    { regex: /\b(bbva)\b/i, nombre: "BBVA", color: "#2563eb" },
    { regex: /\b(banco de bogota|bogot[aá])\b/i, nombre: "Banco de Bogotá", color: "#2563eb" },
    { regex: /\b(falabella)\b/i, nombre: "Banco Falabella", color: "#22c55e" },
    { regex: /\b(scotiabank|colpatria)\b/i, nombre: "Scotiabank Colpatria", color: "#ef4444" },
    { regex: /\b(lulo bank|lulo)\b/i, nombre: "Lulo Bank", color: "#22c55e" },
    { regex: /\b(rappipay|rappi)\b/i, nombre: "RappiPay", color: "#ea580c" }
  ];

  let nombreTarjeta = "Tarjeta de Crédito";
  let colorSugerido = "#0f172a";

  for (const banco of mapaBancos) {
    if (banco.regex.test(t)) {
      nombreTarjeta = banco.nombre;
      colorSugerido = banco.color;
      break;
    }
  }

  // Franquicias (Visa, Mastercard, Amex, Black, Gold)
  if (/\bmastercard\b/i.test(t)) nombreTarjeta += " Mastercard";
  else if (/\bvisa\b/i.test(t)) nombreTarjeta += " Visa";
  else if (/\b(amex|american express)\b/i.test(t)) nombreTarjeta += " Amex";

  if (/\bblack\b/i.test(t)) { nombreTarjeta += " Black"; colorSugerido = "#0f172a"; }
  else if (/\b(gold|dorada|oro)\b/i.test(t)) { nombreTarjeta += " Gold"; colorSugerido = "#eab308"; }

  // C. MONTO HABLADO (Cupo)
  let cupoCalculado = null;

  const matchMillonesYMedio = t.match(/([0-9]+)\s*(?:millones|millon|millón)\s*y\s*medio/i);
  if (matchMillonesYMedio) {
    cupoCalculado = (parseInt(matchMillonesYMedio[1], 10) * 1000000) + 500000;
  } else if (/un\s*mill[oó]n\s*y\s*medio/i.test(t)) {
    cupoCalculado = 1500000;
  } else {
    const matchMillones = t.match(/([0-9]+(?:\.[0-9]+)?)\s*(?:millones|millon|millón|m)\b/i);
    if (matchMillones) {
      cupoCalculado = parseFloat(matchMillones[1]) * 1000000;
    } else {
      const matchMil = t.match(/([0-9]+)\s*(?:mil|k)\b/i);
      if (matchMil) {
        cupoCalculado = parseInt(matchMil[1], 10) * 1000;
      } else {
        const matchCifras = t.match(/(?:cupo|de|limite|límite)\s*\$?\s*([0-9]{1,3}(?:\.[0-9]{3})+|[0-9]{5,})/i);
        if (matchCifras) {
          cupoCalculado = parseInt(matchCifras[1].replace(/\./g, ""), 10);
        }
      }
    }
  }

  // D. DÍA DE CORTE
  let diaCorte = 15;
  const matchCorte = t.match(/(?:corta|corte|corta los|corta el|dia|día|fecha de corte|el día|el dia|los|el)\s*([0-9]{1,2})\b/i);
  if (matchCorte) {
    const d = parseInt(matchCorte[1], 10);
    if (d >= 1 && d <= 31) diaCorte = d;
  }

  return {
    nombre: nombreTarjeta,
    cupoTotal: cupoCalculado || 2000000,
    diaCorte,
    color: colorSugerido
  };
};

// 5. Invocación de la API de Voz y Autocompletado Visual de Tarjetas
window.activarVoiceLoggerTC = function() {
  const feedback = document.getElementById("voiceStatusFeedback");
  if (feedback) {
    feedback.style.display = "block";
    feedback.innerHTML = "🎙️ <em>Escuchando... Di: 'Tarjeta Mastercard Bancolombia de 2 millones corta los 15'</em>";
  }

  const procesarResultadoVoz = (textoHablado) => {
    if (feedback) feedback.style.display = "none";
    if (!textoHablado) return;

    const data = parsearTextoTarjetaVoz(textoHablado);
    if (!data) return;

    // Autocompletar inputs del formulario de tarjeta
    const inputNombre = document.getElementById("tcNombre");
    const inputCupoVisual = document.getElementById("tcCupoVisual");
    const inputCupoReal = document.getElementById("tcCupoReal");
    const selectCorte = document.getElementById("tcOnboardingDiaCorte");

    if (inputNombre) {
      inputNombre.value = data.nombre;
      inputNombre.classList.add("ai-filled-highlight");
    }
    if (inputCupoReal && inputCupoVisual) {
      inputCupoReal.value = String(data.cupoTotal);
      inputCupoVisual.value = `$ ${data.cupoTotal.toLocaleString("es-CO")}`;
      inputCupoVisual.classList.add("ai-filled-highlight");
    }
    if (selectCorte) {
      selectCorte.value = String(data.diaCorte);
      selectCorte.classList.add("ai-filled-highlight");
    }

    // Seleccionar color sugerido
    const radioColor = document.querySelector(`input[name="tcColor"][value="${data.color}"]`);
    if (radioColor) radioColor.checked = true;

    // Limpiar animación de resplandor
    setTimeout(() => {
      document.querySelectorAll(".ai-filled-highlight").forEach(el => el.classList.remove("ai-filled-highlight"));
    }, 1600);

    if (typeof toast === "function") {
      toast("✨ Datos de la tarjeta extraídos con éxito", "success");
    }
  };

  const onInterimVoz = (textoInterim) => {
    if (feedback) {
      feedback.innerHTML = `🎙️ <em>"${textoInterim}..."</em>`;
    }
  };

  const onErrorVoz = () => {
    if (feedback) feedback.style.display = "none";
    if (typeof toast === "function") toast("No se detectó audio", "warn");
  };

  if (typeof window.iniciarReconocimientoVoz === "function") {
    window.iniciarReconocimientoVoz(procesarResultadoVoz, onInterimVoz, onErrorVoz);
  } else if (window.VoiceExpenseLogger && typeof window.VoiceExpenseLogger.iniciarDictadoConCallback === "function") {
    window.VoiceExpenseLogger.iniciarDictadoConCallback(procesarResultadoVoz, onInterimVoz, onErrorVoz);
  }
};

// 6. Guardado Asíncrono en Dexie.js (`db.cuentas`) y LocalStorage
window.guardarTarjetaCredito = async function(event) {
  if (event) event.preventDefault();

  const nombre = document.getElementById("tcNombre")?.value.trim();
  const cupoTotal = parseFloat(document.getElementById("tcCupoReal")?.value || "0");
  const fechaCorte = parseInt(document.getElementById("tcOnboardingDiaCorte")?.value || "15", 10);
  const colorSeleccionado = document.querySelector('input[name="tcColor"]:checked')?.value || "#0f172a";
  const ultimos4 = (document.getElementById("tcUltimos4")?.value || "").replace(/\D/g, "").slice(0, 4);

  if (!nombre) return;
  if (!cupoTotal || cupoTotal <= 0) {
    if (typeof toast === "function") toast("Por favor ingresa un cupo válido", "warn");
    return;
  }

  const uuid = (typeof crypto !== "undefined" && crypto.randomUUID) 
    ? crypto.randomUUID() 
    : "tc_" + Date.now() + "_" + Math.random().toString(36).substring(2, 9);

  const nuevaTarjeta = {
    id: uuid,
    tipo: "credito",
    icono: "💳",
    nombre: nombre,
    cupoTotal: cupoTotal,
    limiteCredito: cupoTotal,
    saldo: 0, // Saldo de deuda inicial en 0
    deudaActual: 0,
    diaCorte: fechaCorte,
    fechaCorte: fechaCorte,
    diaPago: fechaCorte <= 15 ? fechaCorte + 15 : (fechaCorte + 15) % 30,
    tasaInteres: 2.2,
    color: colorSeleccionado,
    moneda: typeof moneda !== "undefined" ? moneda : "COP",
    ultimos4: ultimos4,
    fechaCreacion: new Date().toISOString()
  };

  try {
    // 1. Inserción en Dexie.js (si la tabla db.cuentas está disponible)
    if (window.db && window.db.cuentas) {
      await window.db.cuentas.add(nuevaTarjeta);
    }

    // 2. Persistencia en el storage de cuentas de NOVYRA
    if (typeof cargarCuentas === "function" && typeof guardarCuentas === "function") {
      const cuentas = cargarCuentas();
      cuentas.push(nuevaTarjeta);
      guardarCuentas(cuentas);
    }

    cerrarModalTarjeta();

    // 3. Actualizar vistas reactivas
    if (typeof renderCuentas === "function") renderCuentas();
    if (typeof cargarCuentasEnSelects === "function") cargarCuentasEnSelects();
    if (typeof sincronizarWidget === "function") sincronizarWidget();

    // Ocultar estado vacío
    const emptyState = document.getElementById("emptyStateCreditCards");
    if (emptyState) emptyState.style.display = "none";

    if (typeof toast === "function") {
      toast(`💳 ¡Tarjeta ${nombre} creada exitosamente!`, "success");
    }
  } catch (err) {
    console.error("Error al persistir tarjeta en Dexie.js:", err);
    if (typeof toast === "function") toast("Error al guardar la tarjeta", "error");
  }
};

document.addEventListener("DOMContentLoaded", () => {
  cargarCuentasEnSelects();
  inicializarSelectCorteTC();
});
