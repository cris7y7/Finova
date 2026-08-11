// ══════════════════════════════════════════
// NOVYRA SECURITY, PIN & AES-256-GCM ENCRYPTION
// ══════════════════════════════════════════

let pinBuffer = "", pinModo = "unlock", pinAutoLockTimer = null;
let _aesKey = null; // clave AES activa en memoria (nunca toca disco)
const PIN_TIMEOUT = 5 * 60 * 1000;

// ── Utilidades crypto ──────────────────────
async function sha256(str) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
}

async function derivarClave(pin, saltHex) {
  if (!saltHex) {
    const hash = await sha256(pin);
    saltHex = hash.slice(0, 32);
  }
  const enc = new TextEncoder();
  const keyMat = await crypto.subtle.importKey("raw", enc.encode(pin), "PBKDF2", false, ["deriveKey"]);
  const salt = hexToBytes(saltHex);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" },
    keyMat,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

function bytesToHex(buf) { return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join(""); }
function hexToBytes(hex) { const a = new Uint8Array(hex.length / 2); for (let i = 0; i < a.length; i++) a[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16); return a; }
function randomHex(n) { return bytesToHex(crypto.getRandomValues(new Uint8Array(n))); }

async function cifrar(texto, clave) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const enc = new TextEncoder();
  const buf = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, clave, enc.encode(texto));
  return bytesToHex(iv) + ":" + bytesToHex(buf);
}

async function descifrar(dato, clave) {
  const [ivHex, dataHex] = dato.split(":");
  const iv = hexToBytes(ivHex);
  const data = hexToBytes(dataHex);
  const buf = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, clave, data);
  return new TextDecoder().decode(buf);
}

function generarCodigoRespaldo() {
  return Array.from(crypto.getRandomValues(new Uint8Array(8)))
    .map(b => b % 10).join("");
}

async function guardarCodigoRespaldo(codigo, clave) {
  const cifrado = await cifrar(codigo, clave);
  localStorage.setItem("pinBackupCode", cifrado);
}

async function guardarDatosEncriptados(clave) {
  if (!clave) return;
  const datos = { gastos, categorias, presupuesto, recurrentes, meta, recordatoriosCal };
  const json = JSON.stringify(datos);
  try {
    const cifrado = await cifrar(json, clave);
    localStorage.setItem(claveP("datos_enc"), cifrado);
  } catch (e) { console.error("Error cifrando:", e); }
}

async function cargarDatosEncriptados(clave) {
  const cifrado = localStorage.getItem(claveP("datos_enc"));
  if (!cifrado) return false;
  try {
    const json = await descifrar(cifrado, clave);
    const datos = JSON.parse(json);
    gastos = datos.gastos || [];
    categorias = datos.categorias || ["Comida", "Transporte", "Ocio", "Servicios", "Otros"];
    presupuesto = datos.presupuesto || {};
    recurrentes = datos.recurrentes || [];
    meta = datos.meta || { ahorro: 0, ingreso: 0 };
    recordatoriosCal = datos.recordatoriosCal || {};
    return true;
  } catch (e) {
    console.error("Error descifrando:", e);
    return false;
  }
}

function pinActivo() { return !!localStorage.getItem("pinHash"); }

function mostrarPinLock(modo = "unlock") {
  pinModo = modo; pinBuffer = "";
  const el = document.getElementById("pinLock");
  if (!el) return;
  el.style.display = "flex";
  requestAnimationFrame(() => el.classList.remove("oculto"));
  actualizarPinDots();
  let inp = document.getElementById("pinIntentos");
  if (inp) inp.innerText = "";

  ["pinBackupForm", "pinCodigoRespaldoBox"].forEach(id => {
    const e = document.getElementById(id); if (e) e.style.display = "none";
  });

  const textos = {
    set: { t: idioma === "es" ? "Crear PIN" : "Create PIN", s: idioma === "es" ? "Elige 4 dígitos para proteger NOVYRA" : "Choose 4 digits to protect NOVYRA" },
    confirm: { t: idioma === "es" ? "Confirmar PIN" : "Confirm PIN", s: idioma === "es" ? "Ingresa el PIN de nuevo" : "Enter PIN again" },
    unlock: { t: idioma === "es" ? "Ingresa tu PIN" : "Enter your PIN", s: idioma === "es" ? "Accede a tus finanzas de forma segura" : "Access your finances securely" },
    reencrypt: { t: idioma === "es" ? "PIN actual" : "Current PIN", s: idioma === "es" ? "Ingresa tu PIN actual para continuar" : "Enter your current PIN to continue" }
  };
  const txt = textos[modo] || textos.unlock;
  let pTit = document.getElementById("pinTitulo"), pSub = document.getElementById("pinSub");
  if (pTit) pTit.innerText = txt.t;
  if (pSub) pSub.innerText = txt.s;

  const btnBio = document.getElementById("btnBiometria");
  if (btnBio) {
    const esBioActiva = typeof bioActiva === "function" && bioActiva();
    if (modo === "unlock" && esBioActiva && window.Capacitor?.isNativePlatform()) {
      btnBio.style.display = "flex";
      setTimeout(() => {
        if (typeof autenticarBiometria === "function") autenticarBiometria();
      }, 350);
    } else {
      btnBio.style.display = "none";
    }
  }
}

function ocultarPinLock() {
  const el = document.getElementById("pinLock");
  if (!el) return;
  el.classList.add("oculto");
  setTimeout(() => { el.style.display = "none"; }, 350);
  reiniciarAutoLock();
}

function ejecutarVibracionHaptica() {
  try {
    if (window.navigator?.vibrate) window.navigator.vibrate(15);
    if (window.Capacitor?.Plugins?.Haptics) {
      window.Capacitor.Plugins.Haptics.impact({ style: "LIGHT" });
    }
  } catch (e) { }
}

function pinInput(d) {
  ejecutarVibracionHaptica();
  if (verificarBloqueoTemporal()) return;
  if (pinBuffer.length >= 4) return;
  pinBuffer += d;
  actualizarPinDots();
  if (pinBuffer.length === 4) setTimeout(pinConfirm, 120);
}

function pinDel() {
  ejecutarVibracionHaptica();
  if (!pinBuffer.length) return;
  pinBuffer = pinBuffer.slice(0, -1);
  actualizarPinDots();
}

function actualizarPinDots() {
  for (let i = 0; i < 4; i++) {
    const dot = document.getElementById("pd" + i);
    if (dot) { dot.classList.toggle("lleno", i < pinBuffer.length); dot.classList.remove("error"); }
  }
}

function pinErrorAnim() {
  for (let i = 0; i < 4; i++) { const d = document.getElementById("pd" + i); if (d) { d.classList.remove("lleno"); d.classList.add("error"); } }
  setTimeout(() => { for (let i = 0; i < 4; i++) { const d = document.getElementById("pd" + i); if (d) d.classList.remove("error"); } }, 450);
  pinBuffer = "";
}

let pinTemp = "", _pinNuevoTemp = "";

async function pinConfirm() {
  if (pinBuffer.length < 4) return;

  if (pinModo === "set") {
    pinTemp = pinBuffer; pinBuffer = "";
    mostrarPinLock("confirm"); return;
  }

  if (pinModo === "confirm") {
    if (pinBuffer !== pinTemp) {
      document.getElementById("pinIntentos").innerText = "Los PINs no coinciden. Intenta de nuevo.";
      pinErrorAnim(); pinTemp = "";
      setTimeout(() => mostrarPinLock("set"), 600); return;
    }
    await activarNuevoPin(pinBuffer);
    return;
  }

  if (pinModo === "reencrypt") {
    const hashActual = await sha256(pinBuffer);
    if (hashActual !== localStorage.getItem("pinHash")) {
      pinErrorAnim();
      document.getElementById("pinIntentos").innerText = "PIN incorrecto."; return;
    }
    _pinNuevoTemp = pinBuffer;
    const saltHex = localStorage.getItem("pinSalt");
    _aesKey = await derivarClave(pinBuffer, saltHex);
    pinBuffer = "";
    mostrarPinLock("set"); return;
  }

  const hashIngresado = await sha256(pinBuffer);
  if (hashIngresado === localStorage.getItem("pinHash")) {
    localStorage.setItem("pinIntentos", "0");
    localStorage.removeItem("pinBloqueadoHasta");
    localStorage.setItem("temp_last_pin", pinBuffer);
    if (typeof guardarPinParaBiometria === "function") {
      await guardarPinParaBiometria(pinBuffer);
    }

    const saltHex = localStorage.getItem("pinSalt");
    const datosCifrados = localStorage.getItem(claveP("datos_enc"));

    if (saltHex && datosCifrados) {
      _aesKey = await derivarClave(pinBuffer, saltHex);
      const ok = await cargarDatosEncriptados(_aesKey);
      if (ok) {
        cargarCategorias(); renderRec(); rellenarFiltros(); mostrar();
        renderPerfiles(); renderDeudas(); renderRacha(); renderSemana(); renderLimiteDiario();
      }
    }
    ocultarPinLock();
    return;
  }

  pinErrorAnim();
  let intentos = parseInt(localStorage.getItem("pinIntentos") || "0") + 1;
  localStorage.setItem("pinIntentos", String(intentos));
  if (intentos >= 5) {
    localStorage.setItem("pinBloqueadoHasta", String(Date.now() + 60000));
    localStorage.setItem("pinIntentos", "0");
    document.getElementById("pinIntentos").innerText = "Bloqueado 1 min por intentos fallidos.";
    mostrarEnlaceRespaldo();
    setTimeout(() => { document.getElementById("pinIntentos").innerText = ""; }, 60000);
  } else {
    document.getElementById("pinIntentos").innerText =
      `PIN incorrecto. ${5 - intentos} intento(s) restante(s).`;
  }
}

async function activarNuevoPin(pinNuevo) {
  const saltHex = randomHex(16);
  localStorage.setItem("pinSalt", saltHex);
  const hash = await sha256(pinNuevo);
  localStorage.setItem("pinHash", hash);
  localStorage.removeItem("pinIntentos");
  localStorage.setItem("temp_last_pin", pinNuevo);

  if (typeof guardarPinParaBiometria === "function") {
    await guardarPinParaBiometria(pinNuevo);
  }

  const nuevaClave = await derivarClave(pinNuevo, saltHex);
  _aesKey = nuevaClave;
  await guardarDatosEncriptados(nuevaClave);

  const codigo = generarCodigoRespaldo();
  const hashCodigo = await sha256(codigo + saltHex);
  localStorage.setItem("pinBackupHash", hashCodigo);

  pinBuffer = ""; pinTemp = ""; _pinNuevoTemp = "";
  ocultarPinLock();
  mostrarCodigoRespaldo(codigo);
  renderConfigPin();
}

function mostrarCodigoRespaldo(codigo) {
  let modal = document.getElementById("modalCodigoRespaldo");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "modalCodigoRespaldo";
    modal.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.85);z-index:25000;display:flex;align-items:center;justify-content:center;padding:24px;";
    document.body.appendChild(modal);
  }
  modal.innerHTML = `
<div style="background:var(--card);border:1px solid var(--border2);border-radius:22px;padding:28px 24px;max-width:360px;width:100%;text-align:center;">
<div style="font-size:40px;margin-bottom:12px;">🔑</div>
<div style="font-size:17px;font-weight:800;color:var(--text);margin-bottom:6px;">Guarda tu código de respaldo</div>
<div style="font-size:13px;color:var(--muted);margin-bottom:20px;line-height:1.5;">Si olvidas tu PIN, este código te permitirá recuperar el acceso. <strong style="color:var(--verde);">Guárdalo en un lugar seguro.</strong></div>
<div class="backup-code-box">
  <div class="backup-code" id="backupCodeDisplay">${codigo.replace(/(.{4})/g, "$1 ").trim()}</div>
  <div class="backup-aviso">⚠️ Este código solo se muestra una vez y no se puede recuperar.</div>
</div>
<button onclick="copiarCodigoRespaldo('${codigo}')" class="btn-gris" style="margin-top:4px;font-size:13px;">📋 Copiar código</button>
<button onclick="cerrarModalRespaldo()" style="margin-top:8px;font-size:13px;">✅ Ya lo guardé</button>
</div>`;
  modal.style.display = "flex";
}

function copiarCodigoRespaldo(codigo) {
  navigator.clipboard?.writeText(codigo).then(() => toast("Código copiado 📋")).catch(() => { });
}

function cerrarModalRespaldo() {
  const m = document.getElementById("modalCodigoRespaldo");
  if (m) m.style.display = "none";
  toast("PIN activado 🔒");
}

function mostrarEnlaceRespaldo() {
  let el = document.getElementById("pinRecoveryLink");
  if (!el) {
    el = document.createElement("div");
    el.id = "pinRecoveryLink";
    el.innerHTML = `<span class="pin-recovery-link" onclick="mostrarFormRespaldo()">¿Olvidaste tu PIN? Usar código de respaldo</span>`;
    document.getElementById("pinIntentos").after(el);
  }
  el.style.display = "block";
}

function mostrarFormRespaldo() {
  const contenedor = document.getElementById("pinLock");
  let form = document.getElementById("pinBackupForm");
  if (!form) {
    form = document.createElement("div");
    form.id = "pinBackupForm";
    form.style.cssText = "width:100%;max-width:280px;margin-top:16px;";
    form.innerHTML = `
<div style="font-size:13px;color:var(--muted);margin-bottom:10px;text-align:center;">Ingresa tu código de respaldo de 8 dígitos</div>
<input id="inputCodigoRespaldo" type="text" inputmode="numeric" maxlength="8" placeholder="00000000"
  style="text-align:center;font-size:22px;font-weight:700;letter-spacing:6px;margin-top:0;background:var(--input);border:1px solid var(--border);color:var(--text);border-radius:12px;padding:14px;">
<button onclick="verificarYRecuperar()" style="margin-top:10px;font-size:13px;">🔓 Recuperar acceso</button>
<button onclick="ocultarFormRespaldo()" class="btn-gris" style="margin-top:8px;font-size:13px;">← Volver</button>`;
    contenedor.appendChild(form);
  }
  form.style.display = "block";
  let grid = document.querySelector(".pin-grid"), dots = document.getElementById("pinDots");
  if (grid) grid.style.display = "none";
  if (dots) dots.style.display = "none";
}

function ocultarFormRespaldo() {
  const form = document.getElementById("pinBackupForm");
  if (form) form.style.display = "none";
  let grid = document.querySelector(".pin-grid"), dots = document.getElementById("pinDots");
  if (grid) grid.style.display = "grid";
  if (dots) dots.style.display = "flex";
}

async function verificarYRecuperar() {
  const codigo = (document.getElementById("inputCodigoRespaldo")?.value || "").trim();
  if (codigo.length !== 8) { toast("Ingresa los 8 dígitos", "warn"); return; }
  const saltHex = localStorage.getItem("pinSalt");
  const hashGuardado = localStorage.getItem("pinBackupHash");
  if (!saltHex || !hashGuardado) { toast("Sin código registrado", "error"); return; }
  const hashIngresado = await sha256(codigo + saltHex);
  if (hashIngresado !== hashGuardado) {
    toast("Código incorrecto ❌", "error"); return;
  }
  if (!_aesKey) {
    if (confirm("Tu código es correcto. Para mayor seguridad, los datos cifrados requieren el PIN original.\n\n¿Deseas borrar los datos cifrados y crear un nuevo PIN?")) {
      localStorage.removeItem(claveP("datos_enc"));
      localStorage.removeItem("pinHash");
      localStorage.removeItem("pinSalt");
      localStorage.removeItem("pinBackupHash");
      _aesKey = null;
      cargarDatosPerfil();
      ocultarFormRespaldo();
      mostrarPinLock("set");
      toast("Crea tu nuevo PIN");
    }
    return;
  }
  localStorage.removeItem("pinHash");
  localStorage.removeItem("pinSalt");
  localStorage.removeItem("pinBackupHash");
  ocultarFormRespaldo();
  ocultarPinLock();
  mostrarPinLock("set");
  toast("Crea tu nuevo PIN 🔑");
}

function iniciarCambioPin() {
  mostrarPinLock("reencrypt");
}

async function desactivarPin() {
  if (!confirm(idioma === "es"
    ? "¿Desactivar el PIN? Los datos quedarán sin cifrado en el dispositivo."
    : "Disable PIN? Data will be stored unencrypted on the device.")) return;

  if (_aesKey) {
    const cifrado = localStorage.getItem(claveP("datos_enc"));
    if (cifrado) {
      try {
        const json = await descifrar(cifrado, _aesKey);
        const datos = JSON.parse(json);
        gastos = datos.gastos || [];
        categorias = datos.categorias || [];
        presupuesto = datos.presupuesto || {};
        recurrentes = datos.recurrentes || [];
        meta = datos.meta || { ahorro: 0, ingreso: 0 };
        recordatoriosCal = datos.recordatoriosCal || {};
      } catch (err) { }
    }
    localStorage.removeItem(claveP("datos_enc"));
    localStorage.setItem(claveP("gastos"), JSON.stringify(gastos));
    localStorage.setItem(claveP("categorias"), JSON.stringify(categorias));
    localStorage.setItem(claveP("presupuesto"), JSON.stringify(presupuesto));
    localStorage.setItem(claveP("recurrentes"), JSON.stringify(recurrentes));
    localStorage.setItem(claveP("meta"), JSON.stringify(meta));
    localStorage.setItem(claveP("recordatoriosCal"), JSON.stringify(recordatoriosCal));
  }

  localStorage.removeItem("pinHash");
  localStorage.removeItem("pinSalt");
  localStorage.removeItem("pinBackupHash");
  localStorage.removeItem("pinBloqueadoHasta");
  localStorage.removeItem("pinIntentos");
  _aesKey = null;
  clearTimeout(pinAutoLockTimer);
  toast(idioma === "es" ? "PIN desactivado 🔓" : "PIN disabled 🔓");
  renderConfigPin();
}

function cambiarPinTimeout(min) {
  localStorage.setItem("pinTimeoutMin", String(min));
  toast(idioma === "es" ? `Auto-bloqueo: ${min === "0" ? "Inmediato" : min + " min"}` : `Auto-lock: ${min === "0" ? "Immediate" : min + " min"}`);
  renderConfigPin();
  reiniciarAutoLock();
}

function getPinTimeoutMs() {
  const val = localStorage.getItem("pinTimeoutMin") || "5";
  if (val === "0") return 0;
  return parseInt(val) * 60 * 1000;
}

function renderConfigPin() {
  const cont = document.getElementById("configPinContenido");
  if (!cont) return;
  const es = idioma === "es";
  const timeoutSel = localStorage.getItem("pinTimeoutMin") || "5";
  if (pinActivo()) {
    cont.innerHTML = `
<div class="pin-config-card">
  <div class="pin-config-row">
    <span class="pin-config-label">🔒 ${es ? "PIN + Cifrado AES" : "PIN + AES Encryption"}</span>
    <span style="color:var(--verde);font-size:12px;font-weight:700;">${es ? "Activo" : "Active"}</span>
  </div>
  <div class="pin-config-row" style="flex-direction:column;align-items:flex-start;gap:6px;padding:8px 0;border-bottom:1px solid var(--border);">
    <span class="pin-config-label">⏱️ ${es ? "Tiempo de Auto-Bloqueo" : "Auto-Lock Timeout"}</span>
    <select onchange="cambiarPinTimeout(this.value)" style="margin-top:2px;font-size:12px;padding:6px 10px;width:100%;">
      <option value="0" ${timeoutSel === "0" ? "selected" : ""}>⚡ ${es ? "Inmediato al salir" : "Immediate on exit"}</option>
      <option value="1" ${timeoutSel === "1" ? "selected" : ""}>⏱️ 1 ${es ? "minuto" : "minute"}</option>
      <option value="5" ${timeoutSel === "5" ? "selected" : ""}>⏱️ 5 ${es ? "minutos (por defecto)" : "minutes (default)"}</option>
      <option value="15" ${timeoutSel === "15" ? "selected" : ""}>⏱️ 15 ${es ? "minutos" : "minutes"}</option>
    </select>
  </div>
  <div class="pin-config-row">
    <span class="pin-config-label">${es ? "Cifrado de datos" : "Data encryption"}</span>
    <span class="pin-config-val">AES-256-GCM</span>
  </div>
  <div class="pin-config-row">
    <span class="pin-config-label">🙈 ${es ? "Modo Incógnito" : "Privacy Mode"}</span>
    <button class="btn-sm btn-gris" onclick="toggleModoIncognito()" style="font-size:12px;padding:4px 10px;margin:0;">
      ${modoIncognito ? (es ? "Oculto 🙈" : "Masked 🙈") : (es ? "Visible 👁️" : "Visible 👁️")}
    </button>
  </div>
</div>
<button onclick="iniciarCambioPin()" class="btn-gris" style="margin-top:10px;font-size:13px;">🔄 ${es ? "Cambiar PIN" : "Change PIN"}</button>
<button onclick="desactivarPin()" class="btn-peligro" style="margin-top:8px;font-size:13px;">🔓 ${es ? "Desactivar PIN" : "Disable PIN"}</button>`;
  } else {
    cont.innerHTML = `
<div class="info-box" style="margin-bottom:10px;">
  ${es
        ? "Protege NOVYRA con PIN de 4 dígitos y <strong>cifrado AES-256</strong>. Nadie podrá leer tus datos aunque acceda al dispositivo."
        : "Protect NOVYRA with a 4-digit PIN and <strong>AES-256 encryption</strong>. Nobody can read your data even with device access."}
</div>
<button onclick="mostrarPinLock('set')" style="font-size:13px;">🔒 ${es ? "Activar PIN + Cifrado" : "Enable PIN + Encryption"}</button>`;
  }
}

function verificarBloqueoTemporal() {
  const hasta = parseInt(localStorage.getItem("pinBloqueadoHasta") || "0");
  if (hasta > Date.now()) {
    const segs = Math.ceil((hasta - Date.now()) / 1000);
    let pIn = document.getElementById("pinIntentos");
    if (pIn) pIn.innerText = `Bloqueado. Espera ${segs}s.`;
    return true;
  }
  return false;
}

let appDebeBloquear = false;
let _camaraOcrActiva = false;

function reiniciarAutoLock() {
  clearTimeout(pinAutoLockTimer);
  if (!pinActivo() || _camaraOcrActiva) return;
  const ms = getPinTimeoutMs();
  if (ms > 0) {
    pinAutoLockTimer = setTimeout(() => {
      if (_camaraOcrActiva) return;
      _aesKey = null;
      appDebeBloquear = true;
      let pL = document.getElementById("pinLock");
      if (pL && pL.style.display === "none") mostrarPinLock("unlock");
    }, ms);
  }
}

["touchstart", "click", "keydown"].forEach(ev => {
  document.addEventListener(ev, () => {
    let pL = document.getElementById("pinLock");
    if (pinActivo() && !_camaraOcrActiva && pL && pL.style.display === "none") reiniciarAutoLock();
  }, { passive: true });
});

document.addEventListener("visibilitychange", () => {
  if (!pinActivo() || _camaraOcrActiva) return;
  const timeoutMin = localStorage.getItem("pinTimeoutMin") || "5";
  if (document.hidden) {
    clearTimeout(pinAutoLockTimer);
    localStorage.setItem("pinLastHide", String(Date.now()));
    if (timeoutMin === "0") {
      _aesKey = null;
      appDebeBloquear = true;
    }
  } else {
    const lastHide = parseInt(localStorage.getItem("pinLastHide") || "0");
    const ms = getPinTimeoutMs();
    const debeBloquear = appDebeBloquear || (timeoutMin === "0") || (ms > 0 && Date.now() - lastHide > ms);
    if (debeBloquear) {
      _aesKey = null;
      appDebeBloquear = false;
      mostrarPinLock("unlock");
    } else {
      reiniciarAutoLock();
    }
  }
});

window.addEventListener("focus", () => {
  setTimeout(() => { _camaraOcrActiva = false; }, 1500);
});
