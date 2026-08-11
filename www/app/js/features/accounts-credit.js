// ══════════════════════════════════════════
// NOVYRA ACCOUNTS, POCKETS & CREDIT CARD INSTALLMENTS ENGINE (HYPER-REALISTIC)
// ══════════════════════════════════════════

function CuentasDefault() {
  return [
    { id: "efectivo", nombre: "Efectivo", tipo: "efectivo", icono: "💵", color: "#22c55e", saldo: 0 },
    { id: "nequi", nombre: "Nequi", tipo: "billetera", icono: "📱", color: "#ec4899", saldo: 0 },
    { id: "banco", nombre: "Bancolombia", tipo: "banco", icono: "🏦", color: "#facc15", saldo: 0 },
    {
      id: "tc_visa",
      nombre: "Tarjeta Crédito Visa",
      tipo: "credito",
      icono: "💳",
      color: "#a855f7",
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
}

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

function renderCuentas() {
  const cont = document.getElementById("cuentasGrid");
  const resCont = document.getElementById("resumenCuentasBox");
  if (!cont) return;

  const cuentas = cargarCuentas();
  let saldoDebito = 0;
  let saldoCreditoPendiente = 0;

  cuentas.forEach(c => {
    if (c.tipo === "credito") {
      const deudasTC = gastos.filter(g => g.cuentaId === c.id);
      let deudaTotal = 0;
      deudasTC.forEach(g => {
        const nCuotas = g.cuotas || 1;
        const cActual = g.cuotaActual || 1;
        const faltantes = Math.max(0, nCuotas - cActual + 1);
        const calc = calcularCuotaMensual(g.monto, nCuotas, c.tasaInteres);
        deudaTotal += (calc.cuotaMensual * faltantes);
      });
      c.deudaActual = deudaTotal;
      saldoCreditoPendiente += deudaTotal;
    } else {
      saldoDebito += c.saldo || 0;
    }
  });

  if (resCont) {
    resCont.innerHTML = `
      <div class="stat-box" style="background:linear-gradient(135deg,rgba(34,197,94,0.12),rgba(16,185,129,0.06));border:1px solid rgba(34,197,94,0.3);">
        <div class="stat-label">💵 Disponible Total (Efectivo/Débito)</div>
        <div class="stat-value" style="color:var(--verde);font-size:20px;font-weight:900;">${fmtMoneda(saldoDebito)}</div>
      </div>
      <div class="stat-box" style="background:linear-gradient(135deg,rgba(239,68,68,0.12),rgba(225,29,72,0.06));border:1px solid rgba(239,68,68,0.3);">
        <div class="stat-label">💳 Deuda Tarjetas a Cuotas</div>
        <div class="stat-value" style="color:#ef4444;font-size:20px;font-weight:900;">-${fmtMoneda(saldoCreditoPendiente)}</div>
      </div>
    `;
  }

  let html = cuentas.map(c => {
    const esTC = c.tipo === "credito";
    const subTxt = esTC
      ? `Día Corte: ${c.diaCorte} · Día Pago: ${c.diaPago}`
      : `Saldo actual disponible`;

    const valTxt = esTC
      ? `<div style="font-weight:900;color:#ef4444;font-size:15px;">-${fmtMoneda(c.deudaActual || 0)}</div>
         <div style="font-size:10px;color:var(--hint);">Cupo libre: ${fmtMoneda(Math.max(0, (c.limiteCredito || 0) - (c.deudaActual || 0)))}</div>`
      : `<div style="font-weight:900;color:var(--verde);font-size:16px;">${fmtMoneda(c.saldo || 0)}</div>`;

    return `
      <div class="cuenta-card" style="border-left: 5px solid ${c.color || '#3b82f6'};">
        <div class="cuenta-header">
          <div style="display:flex;align-items:center;gap:12px;">
            <div class="cuenta-icono">${c.icono || '💳'}</div>
            <div>
              <div class="cuenta-nombre" style="display:flex;align-items:center;gap:6px;">
                ${c.nombre}
                ${esTC ? `<span style="font-size:10px;padding:2px 6px;border-radius:6px;background:rgba(168,85,247,0.2);color:#c084fc;font-weight:700;">TARJETA CRÉDITO</span>` : ''}
              </div>
              <div class="cuenta-sub">${subTxt}</div>
            </div>
          </div>
          <div style="text-align:right;">
            ${valTxt}
          </div>
        </div>
        ${esTC ? `
          <div style="display:flex;gap:8px;margin-top:10px;">
            <button class="btn-extracto-tc" onclick="verExtractoTC('${c.id}')" style="flex:1;">📄 Ver Extracto & Cuotas</button>
            <button class="btn-gris" onclick="eliminarCuenta('${c.id}')" style="width:36px;height:36px;padding:0;margin-top:10px;display:flex;align-items:center;justify-content:center;border-radius:10px;" title="Eliminar cuenta">🗑️</button>
          </div>
        ` : `
          <div style="display:flex;gap:8px;margin-top:10px;">
            <button class="btn-gris" onclick="abrirModalAjustarSaldo('${c.id}')" style="flex:1;font-size:11px;padding:8px;margin:0;">✏️ Ajustar saldo</button>
            <button class="btn-gris" onclick="eliminarCuenta('${c.id}')" style="width:36px;height:36px;padding:0;margin:0;display:flex;align-items:center;justify-content:center;border-radius:10px;" title="Eliminar cuenta">🗑️</button>
          </div>
        `}
      </div>
    `;
  }).join("");

  cont.innerHTML = html;
}

function abrirModalNuevaCuenta() {
  const modal = document.getElementById("modalNuevaCuenta");
  if (!modal) return;
  modal.style.display = "flex";
  document.getElementById("cuentaNombre").value = "";
  document.getElementById("cuentaSaldo").value = "";
  document.getElementById("cuentaTipo").value = "banco";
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
  const saldo = parseFloat(document.getElementById("cuentaSaldo").value || "0");
  const iconoMap = { banco: "🏦", billetera: "📱", efectivo: "💵", credito: "💳" };
  const colorMap = { banco: "#3b82f6", billetera: "#ec4899", efectivo: "#22c55e", credito: "#a855f7" };

  if (!nombre) return toast(idioma === "es" ? "Escribe un nombre para la cuenta" : "Enter an account name", "warn");

  const cuentas = cargarCuentas();
  const nueva = {
    id: "cnt_" + Date.now(),
    nombre,
    tipo,
    icono: iconoMap[tipo] || "💳",
    color: colorMap[tipo] || "#3b82f6",
    saldo: toCOP(saldo)
  };

  if (tipo === "credito") {
    nueva.limiteCredito = toCOP(parseFloat(document.getElementById("tcLimite")?.value || "0"));
    nueva.diaCorte = parseInt(document.getElementById("tcDiaCorte")?.value || "15");
    nueva.diaPago = parseInt(document.getElementById("tcDiaPago")?.value || "30");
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

  const nuevoSaldoStr = prompt(idioma === "es" ? `Ingresa el nuevo saldo disponible para ${c.nombre}:` : `Enter new balance for ${c.nombre}:`, c.saldo || 0);
  if (nuevoSaldoStr === null) return;
  const nVal = parseFloat(nuevoSaldoStr);
  if (isNaN(nVal)) return toast("Monto inválido", "warn");

  c.saldo = toCOP(nVal);
  guardarCuentas(cuentas);
  renderCuentas();
  toast(idioma === "es" ? "Saldo actualizado ✅" : "Balance updated ✅");
}

// ── TRANSFERENCIA ENTRE CUENTAS ─────────────
function abrirModalTransferencia() {
  const cuentas = cargarCuentas().filter(c => c.tipo !== "credito");
  if (cuentas.length < 2) {
    return toast(idioma === "es" ? "Necesitas al menos 2 cuentas de débito o efectivo para transferir 🏦" : "Need at least 2 accounts 🏦", "warn");
  }

  const modal = document.getElementById("modalTransferirCuentas");
  const selOrig = document.getElementById("transfOrigen");
  const selDest = document.getElementById("transfDestino");
  if (!modal || !selOrig || !selDest) return;

  selOrig.innerHTML = cuentas.map(c => `<option value="${c.id}">${c.icono} ${c.nombre} (${fmtMoneda(c.saldo || 0)})</option>`).join("");
  selDest.innerHTML = cuentas.map(c => `<option value="${c.id}">${c.icono} ${c.nombre} (${fmtMoneda(c.saldo || 0)})</option>`).join("");

  // Seleccionar por defecto distintas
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

  const cop = toCOP(montoInput);
  const cuentas = cargarCuentas();
  const cOrig = cuentas.find(c => c.id === origId);
  const cDest = cuentas.find(c => c.id === destId);

  if (!cOrig || !cDest) return;

  if (cOrig.saldo < cop) {
    return toast(idioma === "es" ? `Saldo insuficiente en ${cOrig.nombre}` : "Insufficient funds", "warn");
  }

  cOrig.saldo -= cop;
  cDest.saldo += cop;

  guardarCuentas(cuentas);
  cerrarModalTransferencia();
  renderCuentas();
  toast(idioma === "es" ? `Transferidos ${fmtMoneda(montoInput)} de ${cOrig.nombre} a ${cDest.nombre} 💸` : "Transfer completed 💸");
}

function verExtractoTC(cuentaId) {
  const cuentas = cargarCuentas();
  const c = cuentas.find(x => x.id === cuentaId);
  if (!c) return;

  const modal = document.getElementById("modalExtractoTC");
  if (!modal) return;

  document.getElementById("extractoTitulo").innerText = `Extracto ${c.nombre}`;
  document.getElementById("extractoSub").innerText = `Día de Corte: ${c.diaCorte} de cada mes · Día límite de Pago: ${c.diaPago}`;

  const deudasTC = gastos.filter(g => g.cuentaId === cuentaId && (g.cuotas || 1) > 1);
  const cont = document.getElementById("listaCuotasTC");

  if (!deudasTC.length) {
    cont.innerHTML = `<div class="empty">${idioma === "es" ? "No tienes compras a cuotas pendientes en esta tarjeta 🎉" : "No active installments on this card 🎉"}</div>`;
  } else {
    let totalPagoEsteMes = 0;
    let html = deudasTC.map(g => {
      const nCuotas = g.cuotas || 1;
      const cActual = g.cuotaActual || 1;
      const calc = calcularCuotaMensual(g.monto, nCuotas, c.tasaInteres);
      totalPagoEsteMes += calc.cuotaMensual;
      const porc = Math.min(100, Math.round((cActual / nCuotas) * 100));

      return `
        <div class="cuota-item" style="flex-direction:column;align-items:stretch;gap:8px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div>
              <div style="font-weight:800;font-size:13px;color:var(--text);">${g.categoria} — ${g.nota || 'Sin nota'}</div>
              <div style="font-size:11px;color:var(--hint);">Valor compra inicial: ${fmtMoneda(g.monto)}</div>
            </div>
            <div style="text-align:right;">
              <div style="font-weight:900;color:var(--verde);font-size:14px;">${fmtMoneda(calc.cuotaMensual)}/mes</div>
              <div style="font-size:10px;color:var(--hint);">Total c/interés: ${fmtMoneda(calc.totalPagar)}</div>
            </div>
          </div>
          <div>
            <div style="display:flex;justify-content:space-between;font-size:10px;color:var(--muted);font-weight:700;margin-bottom:3px;">
              <span>Progreso: Cuota ${cActual} de ${nCuotas}</span>
              <span>${porc}% completado</span>
            </div>
            <div style="width:100%;height:6px;background:rgba(255,255,255,0.06);border-radius:4px;overflow:hidden;">
              <div style="width:${porc}%;height:100%;background:linear-gradient(90deg,#a855f7,#3b82f6);border-radius:4px;"></div>
            </div>
          </div>
        </div>
      `;
    }).join("");

    html += `
      <div style="background:rgba(239,68,68,0.1);border:1px solid rgba(239,68,68,0.3);border-radius:14px;padding:14px;margin-top:14px;display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div style="font-size:11px;color:var(--hint);font-weight:700;text-transform:uppercase;">Pago Total Extracto Este Mes</div>
          <div style="color:#ef4444;font-weight:900;font-size:18px;">${fmtMoneda(totalPagoEsteMes)}</div>
        </div>
        <div style="display:flex;flex-direction:column;gap:6px;align-items:flex-end;">
          <button onclick="pagarExtractoTC('${c.id}', ${totalPagoEsteMes})" style="background:linear-gradient(135deg,#ef4444,#dc2626);color:white;border:none;padding:10px 14px;border-radius:10px;font-weight:800;font-size:12px;cursor:pointer;margin:0;">
            💳 Registrar Pago
          </button>
          <button onclick="abrirAppBanco('${c.nombre}')" style="background:rgba(59,130,246,0.15);color:#60a5fa;border:1px solid rgba(59,130,246,0.3);padding:6px 10px;border-radius:8px;font-weight:700;font-size:11px;cursor:pointer;margin:0;">
            📱 Abrir App del Banco
          </button>
        </div>
      </div>
    `;

    cont.innerHTML = html;
  }

  modal.style.display = "flex";
}

function cerrarExtractoTC() {
  const modal = document.getElementById("modalExtractoTC");
  if (modal) modal.style.display = "none";
}

function vibrarNativo(ms = 150) {
  try {
    if (window.Android && typeof window.Android.vibrar === "function") {
      window.Android.vibrar(ms);
    } else if (navigator.vibrate) {
      navigator.vibrate([ms]);
    }
  } catch (e) {}
}

function abrirAppBanco(nombreCuenta) {
  vibrarNativo(100);
  const norm = (nombreCuenta || "").toLowerCase();
  let pkg = "com.nequi.MobileApp";

  if (norm.includes("bancolombia")) pkg = "com.bancolombia.persona";
  else if (norm.includes("daviplata")) pkg = "com.daviplata";
  else if (norm.includes("nu")) pkg = "com.nu.production";
  else if (norm.includes("bbva")) pkg = "com.bbva.bbvacontigo";
  else if (norm.includes("mercado")) pkg = "com.mercadopago.wallet";
  else if (norm.includes("rappi")) pkg = "com.rappi.store";
  else if (norm.includes("falabella")) pkg = "com.bancofalabella.co";
  else if (norm.includes("lulo")) pkg = "com.lulobank";
  else if (norm.includes("banorte")) pkg = "com.banorte.miconexion";
  else if (norm.includes("banamex") || norm.includes("citibanamex")) pkg = "com.citibanamex.mobile";
  else if (norm.includes("chase")) pkg = "com.chase.sig.android";
  else if (norm.includes("wells")) pkg = "com.wf.wellsfargo.mobile";
  else if (norm.includes("revolut")) pkg = "com.revolut.revolut";

  if (window.Android && typeof window.Android.abrirAppBanco === "function") {
    window.Android.abrirAppBanco(pkg);
    toast(idioma === "es" ? `Abriendo aplicación bancaria (${nombreCuenta || 'Banco'}) 📲` : "Opening bank app 📲");
  } else {
    window.open("https://play.google.com/store/apps/details?id=" + pkg, "_blank");
    toast(idioma === "es" ? `Abriendo tienda para ${nombreCuenta || 'Banco'} 📱` : "Opening app store 📱", "warn");
  }
}

function pagarExtractoTC(cuentaId, montoTotal) {
  const cuentas = cargarCuentas();
  const c = cuentas.find(x => x.id === cuentaId);
  if (!c) return;

  const fuente = prompt(idioma === "es" ? `¿De qué cuenta deseas descontar el pago de ${fmtMoneda(montoTotal)}? (Escribe 'efectivo', 'nequi' o 'banco')` : "Select source account (efectivo, nequi, banco):", "nequi");
  if (!fuente) return;

  const cOrigen = cuentas.find(x => x.id === fuente.toLowerCase() || x.nombre.toLowerCase().includes(fuente.toLowerCase()));
  if (cOrigen && cOrigen.tipo !== "credito") {
    cOrigen.saldo = Math.max(0, (cOrigen.saldo || 0) - montoTotal);
    guardarCuentas(cuentas);
  }

  gastos.forEach(g => {
    if (g.cuentaId === cuentaId && (g.cuotas || 1) > 1) {
      g.cuotaActual = (g.cuotaActual || 1) + 1;
    }
  });

  guardar();
  cerrarExtractoTC();
  renderCuentas();
  toast(idioma === "es" ? "Extracto pagado y cuotas actualizadas 💳✅" : "Statement paid & installments updated 💳✅");

  if (confirm(idioma === "es" ? "¿Deseas abrir la app de tu banco ahora para realizar la transferencia real?" : "Open bank app now to transfer real money?")) {
    abrirAppBanco(c.nombre);
  }
}

function cargarCuentasEnSelects() {
  const cuentas = cargarCuentas();
  const selectGasto = document.getElementById("gastoCuenta");
  if (!selectGasto) return;

  selectGasto.innerHTML = cuentas.map(c =>
    `<option value="${c.id}">${c.icono} ${c.nombre} ${c.tipo === 'credito' ? '(Crédito)' : ''}</option>`
  ).join("");
}

document.addEventListener("DOMContentLoaded", () => {
  cargarCuentasEnSelects();
});
