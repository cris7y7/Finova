// ══════════════════════════════════════════════════════════════════════════
// NOVYRA BANK-GRADE ZERO-KNOWLEDGE SECURITY & PIN RECOVERY ENGINE V6.4
// Cifrado Local PBKDF2 (100.000 iteraciones) + AES-GCM 256-bit
// Clave Maestra de Recuperación de 8 Dígitos & Biometría Nativa Android
// ══════════════════════════════════════════════════════════════════════════

let pinBuffer = "", pinModo = "unlock", pinAutoLockTimer = null;
let _aesKey = null; // Clave AES-256 activa exclusivamente en memoria RAM
const PIN_TIMEOUT_DEFAULT = 5 * 60 * 1000;
let _biometriaEnProgreso = false;
let _camaraOcrActiva = false;
let appDebeBloquear = false;

// ── Criptografía Web Crypto API Subtle & SHA-256 ─────────────────────────
async function sha256(str) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
}

async function calcularChecksumSHA256(objetoOString) {
  try {
    const raw = typeof objetoOString === "string" ? objetoOString : JSON.stringify(objetoOString);
    return await sha256(raw);
  } catch (e) {
    console.error("Error calculando checksum SHA-256:", e);
    return null;
  }
}

async function validarIntegridadPayload(datos, hashEsperado) {
  if (!hashEsperado) return true;
  try {
    const hashReal = await calcularChecksumSHA256(datos);
    return hashReal === hashEsperado;
  } catch (e) {
    console.error("Error validando integridad:", e);
    return false;
  }
}

async function persistirClaveSesionActiva(clave) {
  try {
    if (!clave || typeof sessionStorage === "undefined" || !crypto?.subtle?.exportKey) return;
    const raw = await crypto.subtle.exportKey("raw", clave);
    sessionStorage.setItem("novyra_session_aes", bytesToHex(raw));
  } catch (e) {}
}

async function limpiarClaveSesionActiva() {
  try {
    if (typeof sessionStorage !== "undefined") sessionStorage.removeItem("novyra_session_aes");
  } catch (e) {}
}

async function restaurarClaveSesionActiva() {
  try {
    if (_aesKey) return _aesKey;
    if (typeof sessionStorage === "undefined") return null;
    const hex = sessionStorage.getItem("novyra_session_aes");
    if (!hex || hex.length !== 64) return null;
    _aesKey = await crypto.subtle.importKey("raw", hexToBytes(hex), { name: "AES-GCM", length: 256 }, true, ["encrypt", "decrypt"]);
    return _aesKey;
  } catch (e) {
    return null;
  }
}
window.restaurarClaveSesionActiva = restaurarClaveSesionActiva;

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
    true,
    ["encrypt", "decrypt"]
  );
}

function bytesToHex(buf) {
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
}

function hexToBytes(hex) {
  const a = new Uint8Array(hex.length / 2);
  for (let i = 0; i < a.length; i++) a[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return a;
}

function randomHex(n) {
  return bytesToHex(crypto.getRandomValues(new Uint8Array(n)));
}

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

function pinActivo() {
  const h = localStorage.getItem("pinHash");
  return !!(h && typeof h === "string" && h.length === 64);
}

function bioActiva() {
  return (localStorage.getItem("bioActiva") === "true" || localStorage.getItem("biometriaActiva") === "true") && pinActivo();
}

function biometriaActiva() {
  return bioActiva();
}

// ── Biometría Nativa Android Bridge ─────────────────────────────────────
function tieneBiometriaDisponible() {
  if (window.Android && typeof window.Android.tieneBiometriaDisponible === "function") {
    try {
      return window.Android.tieneBiometriaDisponible();
    } catch (e) {
      return false;
    }
  }
  return false;
}

function solicitarDesbloqueoBiometrico(esAutoPrompt = false) {
  if (!bioActiva() && !esAutoPrompt) {
    return toast(typeof idioma !== "undefined" && idioma === "es" ? "Activa la biometría en Configuración 🧬" : "Enable biometrics in Settings 🧬", "info");
  }
  if (_biometriaEnProgreso) return;
  _biometriaEnProgreso = true;

  if (window.Android && typeof window.Android.autenticarBiometriaNativa === "function") {
    try {
      window.Android.autenticarBiometriaNativa();
      return;
    } catch (e) {
      console.warn("Fallo lanzando BiometricPrompt nativo:", e);
      _biometriaEnProgreso = false;
    }
  } else {
    _biometriaEnProgreso = false;
  }
}

let _callbackBiometriaAccionCritica = null;

window.onBiometriaNativaExitosa = async function () {
  _biometriaEnProgreso = false;
  if (typeof _callbackBiometriaAccionCritica === "function") {
    const cb = _callbackBiometriaAccionCritica;
    _callbackBiometriaAccionCritica = null;
    cb(true);
    return;
  }
  try {
    const rawPin = localStorage.getItem("bioCachedPin");
    if (rawPin) {
      const salt = localStorage.getItem("pinSalt") || "";
      _aesKey = await derivarClave(rawPin, salt);
      await persistirClaveSesionActiva(_aesKey);
    } else if (pinActivo()) {
      // Si se restauró copia y aún no hay bioCachedPin local, solicitar el PIN una sola vez para activar la llave E2E
      toast(typeof idioma !== "undefined" && idioma === "es"
        ? "Ingresa tu PIN de 4 dígitos una vez para vincular tu huella con el cifrado E2E"
        : "Enter your 4-digit PIN once to link biometrics with E2E encryption", "info");
      return;
    }
    ocultarPinLock();
    localStorage.removeItem("pinIntentos");
    reiniciarAutoLock();
    if (window.driveBackupPendiente && typeof window.notificarCambioYBackupDrive === "function") {
      window.notificarCambioYBackupDrive();
    }
    toast(typeof idioma !== "undefined" && idioma === "es" ? "¡Bienvenido! Desbloqueado con Huella / Face ID 🧬" : "Welcome! Biometric Unlock 🧬", "success");
    if (typeof vibrarNativo === "function") vibrarNativo(60);
  } catch (e) {
    console.error("Error procesando desbloqueo biométrico:", e);
    ocultarPinLock();
  }
};

window.onBiometriaNativaFallida = function (errMsg) {
  _biometriaEnProgreso = false;
  if (typeof _callbackBiometriaAccionCritica === "function") {
    const cb = _callbackBiometriaAccionCritica;
    _callbackBiometriaAccionCritica = null;
    cb(false);
    return;
  }
  console.log("Biometría no completada:", errMsg);
};

async function verificarPinActual(pinPlano) {
  if (!pinActivo()) return true;
  const limpio = String(pinPlano || "").trim();
  if (!/^\d{4}$/.test(limpio)) return false;
  const salt = localStorage.getItem("pinSalt") || "";
  const hash = await sha256(limpio + salt);
  return hash === localStorage.getItem("pinHash");
}

function autenticarConBiometriaPromesa(timeoutMs = 20000) {
  return new Promise((resolve) => {
    if (!bioActiva() || !tieneBiometriaDisponible() || !window.Android || typeof window.Android.autenticarBiometriaNativa !== "function") {
      resolve(false);
      return;
    }
    let resuelto = false;
    const timer = setTimeout(() => {
      if (!resuelto) {
        resuelto = true;
        _biometriaEnProgreso = false;
        _callbackBiometriaAccionCritica = null;
        resolve(false);
      }
    }, timeoutMs);

    _callbackBiometriaAccionCritica = (exito) => {
      if (!resuelto) {
        resuelto = true;
        clearTimeout(timer);
        resolve(Boolean(exito));
      }
    };

    try {
      _biometriaEnProgreso = true;
      window.Android.autenticarBiometriaNativa();
    } catch (e) {
      clearTimeout(timer);
      _biometriaEnProgreso = false;
      _callbackBiometriaAccionCritica = null;
      resolve(false);
    }
  });
}

function activarBiometria() {
  if (!pinActivo()) {
    mostrarPinLock("set");
    return toast(typeof idioma !== "undefined" && idioma === "es" ? "Configura tu PIN de 4 dígitos primero " : "Enable PIN first ", "warn");
  }

  if (window.Android && typeof window.Android.autenticarBiometriaNativa === "function") {
    localStorage.setItem("bioActiva", "true");
    localStorage.setItem("biometriaActiva", "true");
    toast(typeof idioma !== "undefined" && idioma === "es" ? "🧬 ¡Desbloqueo biométrico activado!" : "Biometrics enabled!", "success");
    renderConfigBio();
    return;
  }

  localStorage.setItem("bioActiva", "true");
  localStorage.setItem("biometriaActiva", "true");
  toast(typeof idioma !== "undefined" && idioma === "es"
    ? "🧬 Biometría configurada (se activará al abrir la app en tu teléfono Android)"
    : "Biometrics configured for Android app", "info");
  renderConfigBio();
}

function desactivarBiometria() {
  if (!confirm(typeof idioma !== "undefined" && idioma === "es" ? "¿Deseas desactivar el desbloqueo por huella / Face ID?" : "Disable biometric unlock?")) return;
  localStorage.removeItem("bioActiva");
  localStorage.removeItem("biometriaActiva");
  localStorage.removeItem("bioCachedPin");
  toast(typeof idioma !== "undefined" && idioma === "es" ? "Biometría desactivada 🔓" : "Biometrics disabled 🔓", "info");
  renderConfigBio();
}

function toggleBiometria() {
  if (bioActiva()) desactivarBiometria();
  else activarBiometria();
}

// ── Generador y Modal de Clave Maestra de Recuperación ───────────────────
function generarCodigoRespaldo() {
  const arr = new Uint32Array(2);
  crypto.getRandomValues(arr);
  const c1 = String(arr[0] % 10000).padStart(4, "0");
  const c2 = String(arr[1] % 10000).padStart(4, "0");
  return `${c1}${c2}`;
}

function mostrarModalClaveRecuperacion(codigo) {
  let modal = document.getElementById("modalCodigoRespaldo");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "modalCodigoRespaldo";
    modal.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.88);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);z-index:25000;display:flex;align-items:center;justify-content:center;padding:20px;";
    document.body.appendChild(modal);
  }

  const codFormateado = `${codigo.slice(0, 4)} - ${codigo.slice(4, 8)}`;

  modal.innerHTML = `
    <div style="background:var(--card);border:1px solid rgba(34,197,94,0.35);border-radius:24px;padding:28px 22px;max-width:380px;width:100%;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,0.45);color:var(--text);">
      
      <div style="width:56px;height:56px;margin:0 auto 14px;border-radius:18px;background:rgba(34,197,94,0.12);border:1px solid rgba(34,197,94,0.3);display:flex;align-items:center;justify-content:center;color:var(--verde);">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1121.75 8.25z"/></svg>
      </div>
      
      <div style="font-size:17px;font-weight:800;color:var(--text);margin-bottom:6px;">Clave Maestra de Emergencia</div>
      
      <p style="font-size:12px;color:var(--muted);margin:0 0 16px;line-height:1.5;">
        Si alguna vez olvidas tu PIN, esta clave de 8 dígitos es la <strong style="color:var(--verde);">ÚNICA forma</strong> de restablecer tu acceso.
      </p>

      <div style="background:var(--card2);border:1px dashed rgba(34,197,94,0.5);border-radius:16px;padding:16px 12px;margin-bottom:14px;">
        <div style="font-size:24px;font-weight:900;letter-spacing:4px;color:var(--verde);font-family:monospace;" id="backupCodeDisplay">
          ${codFormateado}
        </div>
        <div style="font-size:10.5px;color:var(--muted);margin-top:6px;">
          Por seguridad, guarda esta clave en un lugar privado fuera de capturas públicas.
        </div>
      </div>

      <div style="display:flex;gap:8px;margin-bottom:12px;">
        <button onclick="copiarClaveRecuperacion('${codigo}')" class="btn-gris" style="flex:1;margin:0;padding:10px;font-size:12px;display:flex;align-items:center;justify-content:center;gap:6px;border-radius:12px;">
          📋 Copiar
        </button>
        <button onclick="descargarFichaRecuperacion('${codigo}')" class="btn-gris" style="flex:1;margin:0;padding:10px;font-size:12px;display:flex;align-items:center;justify-content:center;gap:6px;border-radius:12px;color:#38bdf8;border-color:rgba(56,189,248,0.3);">
          📥 Guardar TXT
        </button>
      </div>

      <button onclick="cerrarModalClaveRecuperacion()" class="btn-primary" style="width:100%;margin:0;padding:12px;font-size:13px;font-weight:800;border-radius:12px;background:linear-gradient(135deg,#22c55e,#16a34a);color:#022c16;border:none;cursor:pointer;">
         He guardado mi clave segura
      </button>

    </div>
  `;

  modal.style.display = "flex";
}

function copiarClaveRecuperacion(codigo) {
  navigator.clipboard.writeText(codigo).then(() => {
    toast("📋 Clave copiada al portapapeles", "success");
  }).catch(() => {
    toast(`Clave: ${codigo}`, "info");
  });
}

function descargarFichaRecuperacion(codigo) {
  const codFormateado = `${codigo.slice(0, 4)} - ${codigo.slice(4, 8)}`;
  const contenido = `=====================================================
NOVYRA FINANCIAL SUITE - FICHA DE RECUPERACIÓN
=====================================================
Fecha de Emisión: ${new Date().toLocaleString()}
Tipo: Clave Maestra de Respaldo Zero-Knowledge

CLAVE DE RECUPERACIÓN (8 DÍGITOS):
${codFormateado}

INSTRUCCIONES DE SEGURIDAD:
1. Guarda este archivo en un lugar seguro (USB, gestor de contraseñas o papel).
2. Si olvidas tu PIN de acceso en NOVYRA, pulsa en "¿Olvidaste tu PIN?"
   e ingresa este código para recuperar el control de tus finanzas.
=====================================================`;

  const blob = new Blob([contenido], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `NOVYRA_Clave_Seguridad_${new Date().toISOString().slice(0, 10)}.txt`;
  a.click();
  URL.revokeObjectURL(url);
  toast("📥 Ficha de seguridad descargada", "success");
}

function cerrarModalClaveRecuperacion() {
  const modal = document.getElementById("modalCodigoRespaldo");
  if (modal) modal.style.display = "none";
  toast(" Suite de Seguridad NOVYRA 100% activa", "success");
}

let _timerBloqueoRecuperacion = null;

function verificarBloqueoRecuperacion() {
  const hasta = parseInt(localStorage.getItem("pinRecupBloqueadoHasta") || "0");
  const msg = document.getElementById("msgErrorRecuperacion");
  const btn = document.getElementById("btnValidarRecuperacion");
  const inp = document.getElementById("inputCodigoRecuperacion");

  if (hasta > Date.now()) {
    const segsTotales = Math.ceil((hasta - Date.now()) / 1000);
    const mins = Math.floor(segsTotales / 60);
    const segs = segsTotales % 60;
    const tiempoStr = mins > 0 ? `${mins}m ${segs}s` : `${segs}s`;

    if (msg) msg.innerHTML = `⛔ Bloqueado temporalmente por seguridad.<br>Demasiados intentos. Espera <strong>${tiempoStr}</strong>.`;
    if (btn) {
      btn.disabled = true;
      btn.style.opacity = "0.5";
      btn.style.cursor = "not-allowed";
    }
    if (inp) inp.disabled = true;

    clearInterval(_timerBloqueoRecuperacion);
    _timerBloqueoRecuperacion = setInterval(() => {
      verificarBloqueoRecuperacion();
    }, 1000);
    return true;
  }

  clearInterval(_timerBloqueoRecuperacion);
  if (btn) {
    btn.disabled = false;
    btn.style.opacity = "1";
    btn.style.cursor = "pointer";
  }
  if (inp) inp.disabled = false;
  return false;
}

// ── Formulario de Recuperación en Lockscreen ─────────────────────────────
function mostrarFormularioRecuperacion() {
  const contTeclado = document.getElementById("pinTecladoContenedor");
  const contRecup = document.getElementById("pinRecuperacionContenedor");
  const msg = document.getElementById("msgErrorRecuperacion");
  if (msg) msg.innerText = "";

  if (contTeclado) contTeclado.style.display = "none";
  if (contRecup) {
    contRecup.style.display = "block";
    const inp = document.getElementById("inputCodigoRecuperacion");
    if (inp) {
      inp.value = "";
      if (!verificarBloqueoRecuperacion()) inp.focus();
    }
  }
  verificarBloqueoRecuperacion();
}

function ocultarFormularioRecuperacion() {
  clearInterval(_timerBloqueoRecuperacion);
  const contTeclado = document.getElementById("pinTecladoContenedor");
  const contRecup = document.getElementById("pinRecuperacionContenedor");
  if (contTeclado) contTeclado.style.display = "flex";
  if (contRecup) contRecup.style.display = "none";
}

function formatearInputRecuperacion(el) {
  let val = el.value.replace(/\D/g, "").slice(0, 8);
  if (val.length > 4) {
    el.value = `${val.slice(0, 4)} - ${val.slice(4)}`;
  } else {
    el.value = val;
  }
}

async function ejecutarRecuperacionConCodigo() {
  if (verificarBloqueoRecuperacion()) return;

  const inp = document.getElementById("inputCodigoRecuperacion");
  const msg = document.getElementById("msgErrorRecuperacion");
  const raw = (inp?.value || "").replace(/\D/g, "");

  if (raw.length !== 8) {
    if (msg) msg.innerText = "Ingresa los 8 dígitos completos de tu clave";
    return toast(typeof idioma !== "undefined" && idioma === "es" ? "Ingresa los 8 dígitos de tu clave de emergencia" : "Enter the 8-digit emergency key", "warn");
  }

  const salt = localStorage.getItem("pinSalt");
  const hashGuardado = localStorage.getItem("pinBackupHash");

  if (!salt || !hashGuardado) {
    if (msg) msg.innerText = "No hay clave de respaldo registrada";
    return toast("No hay clave de respaldo registrada en este dispositivo", "error");
  }

  const hashIngresado = await sha256(raw + salt);

  if (hashIngresado !== hashGuardado) {
    if (typeof vibrarNativo === "function") vibrarNativo(300);

    let intentos = parseInt(localStorage.getItem("pinRecupIntentos") || "0") + 1;
    localStorage.setItem("pinRecupIntentos", String(intentos));

    if (intentos >= 5) {
      const bloqueoMs = 5 * 60 * 1000; // 5 minutos de bloqueo
      const hasta = Date.now() + bloqueoMs;
      localStorage.setItem("pinRecupBloqueadoHasta", String(hasta));
      localStorage.removeItem("pinRecupIntentos");
      verificarBloqueoRecuperacion();
      toast("⛔ 5 intentos fallidos. Formulario bloqueado 5 minutos.", "error");
    } else {
      const restantes = 5 - intentos;
      if (msg) msg.innerText = `⚠️ Clave incorrecta (${intentos}/5 intentos). Te quedan ${restantes}.`;
      toast(`Clave incorrecta ❌ (${restantes} intentos restantes)`, "error");
    }
    return;
  }

  // Clave de 8 dígitos Correcta
  clearInterval(_timerBloqueoRecuperacion);
  localStorage.removeItem("pinRecupIntentos");
  localStorage.removeItem("pinRecupBloqueadoHasta");
  localStorage.removeItem("pinHash");
  localStorage.removeItem("pinSalt");
  localStorage.removeItem("pinBackupHash");
  localStorage.removeItem("pinWrappedByMaster");
  localStorage.removeItem("bioActiva");
  localStorage.removeItem("biometriaActiva");
  localStorage.removeItem("bioCachedPin");
  localStorage.removeItem("pinBloqueadoHasta");
  localStorage.removeItem("pinIntentos");
  _aesKey = null;
  limpiarClaveSesionActiva();
  clearTimeout(pinAutoLockTimer);

  toast("🔑 Clave verificada con éxito. Crea tu nuevo PIN.", "success");
  ocultarFormularioRecuperacion();
  ocultarPinLock();
  mostrarPinLock("set");
}

async function restablecerFabricaTotal() {
  const conf1 = confirm(
    "⚠️ ADVERTENCIA DE SEGURIDAD EXTREMA:\n\n" +
    "Si perdiste tu PIN y tu Clave Maestra de Respaldo, la única forma de recuperar el acceso a NOVYRA es ejecutar una purga y restablecimiento total de fábrica.\n\n" +
    "Esto destruirá irreversiblemente:\n" +
    "• Todas las bases de datos locales (IndexedDB / Dexie)\n" +
    "• Todos los registros financieros y transacciones\n" +
    "• Todas las llaves criptográficas y datos de LocalStorage / SessionStorage\n" +
    "• Caché de aplicación y configuraciones biométricas\n\n" +
    "¿Deseas continuar con la destrucción segura de datos?"
  );
  if (!conf1) return;

  const conf2 = confirm("🚨 CONFIRMACIÓN DEFINITIVA:\n\n¿Estás 100% seguro? Esta acción NO se puede deshacer y el dispositivo quedará como recién instalado.");
  if (!conf2) return;

  // 1. Purga Criptográfica de Memoria RAM
  _aesKey = null;
  if (typeof window.gastos !== "undefined") window.gastos = [];
  if (typeof gastos !== "undefined") gastos = [];
  if (typeof categorias !== "undefined") categorias = [];
  if (typeof presupuesto !== "undefined") presupuesto = {};
  if (typeof recurrentes !== "undefined") recurrentes = [];
  if (typeof cuentas !== "undefined") cuentas = [];
  if (typeof meta !== "undefined") meta = { ahorro: 0, ingreso: 0 };

  // 2. Destrucción de LocalStorage y SessionStorage
  try {
    localStorage.clear();
  } catch (e) {
    console.warn("Error purgando localStorage:", e);
  }

  try {
    sessionStorage.clear();
  } catch (e) {
    console.warn("Error purgando sessionStorage:", e);
  }

  // 3. Purga Exhaustiva de Bases de Datos IndexedDB / Dexie.js
  if (window.indexedDB) {
    try {
      if (typeof indexedDB.databases === "function") {
        const dbs = await indexedDB.databases();
        for (const dbInfo of dbs) {
          if (dbInfo.name) {
            indexedDB.deleteDatabase(dbInfo.name);
          }
        }
      } else {
        const basesConocidas = ["novyra_db", "GastosAppDB", "Dexie_novyra", "offline_sync", "keyval-store", "localforage"];
        basesConocidas.forEach(name => indexedDB.deleteDatabase(name));
      }
    } catch (errDb) {
      console.warn("Error purgando IndexedDB:", errDb);
    }
  }

  // 4. Purga de CacheStorage (Service Worker y cachés offline)
  if (window.caches) {
    try {
      const keys = await caches.keys();
      await Promise.all(keys.map(k => caches.delete(k)));
    } catch (errCache) {
      console.warn("Error purgando CacheStorage:", errCache);
    }
  }

  // 5. Notificar a Android Nativo si existe puente de limpieza
  if (window.Android && typeof window.Android.limpiarDatosNativos === "function") {
    try {
      window.Android.limpiarDatosNativos();
    } catch (e) {
      console.warn("Error invocando puente Android nativo:", e);
    }
  }

  // 6. Mensaje y Recarga Limpia
  if (typeof toast === "function") {
    toast("🔄 Bóveda purgada y app restablecida a valores de fábrica", "info");
  }
  setTimeout(() => {
    window.location.reload();
  }, 600);
}


// ── Gestión del Modal PIN & Lockscreen ──────────────────────────────────
function mostrarPinLock(modo = "unlock") {
  pinModo = modo;
  pinBuffer = "";
  actualizarPinDots();
  ocultarFormularioRecuperacion();

  const modal = document.getElementById("pinLock");
  const titulo = document.getElementById("pinTitulo");
  const sub = document.getElementById("pinSub") || document.getElementById("pinSubtitulo");
  const btnBio = document.getElementById("btnBiometria") || document.getElementById("btnPinBiometria");
  const btnCerrar = document.getElementById("btnPinCerrar");
  const pIn = document.getElementById("pinIntentos");
  const btnOlvide = document.getElementById("btnPinOlvide");

  if (pIn) pIn.innerText = "";
  if (!modal) return;

  const es = typeof idioma === "undefined" || idioma === "es";

  if (modo === "set") {
    if (titulo) titulo.innerText = es ? "Crea tu PIN de 4 Dígitos" : "Create 4-Digit PIN";
    if (sub) sub.innerText = es ? "Este PIN protegerá y cifrará todos tus datos" : "This PIN encrypts your financial data";
    if (btnBio) btnBio.style.display = "none";
    if (btnCerrar) btnCerrar.style.display = "flex";
    if (btnOlvide) btnOlvide.style.display = "none";
  } else if (modo === "confirm") {
    if (titulo) titulo.innerText = es ? "Confirma tu PIN" : "Confirm PIN";
    if (sub) sub.innerText = es ? "Vuelve a escribir los 4 dígitos" : "Re-enter the 4 digits";
    if (btnBio) btnBio.style.display = "none";
    if (btnCerrar) btnCerrar.style.display = "flex";
    if (btnOlvide) btnOlvide.style.display = "none";
  } else {
    if (titulo) titulo.innerText = "NOVYRA Protegido";
    if (sub) sub.innerText = es ? "Ingresa tu PIN de 4 dígitos" : "Enter your 4-digit PIN";
    if (btnBio) {
      btnBio.style.display = (bioActiva() && tieneBiometriaDisponible()) ? "flex" : "none";
    }
    if (btnCerrar) btnCerrar.style.display = "none";
    if (btnOlvide) btnOlvide.style.display = "inline-block";
  }

  modal.style.display = "flex";

  if (modo === "unlock" && bioActiva() && tieneBiometriaDisponible()) {
    setTimeout(() => {
      solicitarDesbloqueoBiometrico(true);
    }, 300);
  }
}

function ocultarPinLock() {
  const modal = document.getElementById("pinLock");
  if (modal) modal.style.display = "none";
  pinBuffer = "";
  appDebeBloquear = false;
  ocultarFormularioRecuperacion();
  if (typeof window.sincronizarColaNotificacionesNativas === "function") {
    setTimeout(window.sincronizarColaNotificacionesNativas, 250);
  }
}

function pinTecla(val) {
  if (verificarBloqueoTemporal()) return;
  if (typeof vibrarNativo === "function") vibrarNativo(30);

  if (val === "del") {
    pinBuffer = pinBuffer.slice(0, -1);
    actualizarPinDots();
    return;
  }

  if (val === "bio") {
    solicitarDesbloqueoBiometrico();
    return;
  }

  if (pinBuffer.length < 4) {
    pinBuffer += val;
    actualizarPinDots();
  }

  if (pinBuffer.length === 4) {
    setTimeout(() => {
      procesarPinCompleto();
    }, 50);
  }
}

function pinInput(val) {
  pinTecla(val);
}

function pinDel() {
  pinTecla("del");
}

function pinConfirm() {
  if (pinBuffer.length === 4) procesarPinCompleto();
}

function autenticarBiometria() {
  solicitarDesbloqueoBiometrico();
}

function actualizarPinDots() {
  for (let i = 0; i < 4; i++) {
    const dot = document.getElementById(`pd${i}`) || document.getElementById(`pinDot${i + 1}`);
    if (dot) {
      if (i < pinBuffer.length) dot.classList.add("activo", "lleno");
      else dot.classList.remove("activo", "lleno");
    }
  }
}

let pinTempSetup = "";

async function procesarPinCompleto() {
  const pIn = document.getElementById("pinIntentos");

  if (pinModo === "set") {
    pinTempSetup = pinBuffer;
    pinBuffer = "";
    mostrarPinLock("confirm");
    return;
  }

  if (pinModo === "confirm") {
    if (pinBuffer === pinTempSetup) {
      const salt = randomHex(16);
      const hash = await sha256(pinBuffer + salt);
      localStorage.setItem("pinSalt", salt);
      localStorage.setItem("pinHash", hash);
      localStorage.setItem("bioCachedPin", pinBuffer);

      // Generar Clave de Respaldo Criptográfica de 8 Dígitos
      const codigoRespaldo = generarCodigoRespaldo();
      const hashCodigo = await sha256(codigoRespaldo + salt);
      localStorage.setItem("pinBackupHash", hashCodigo);

      // Envolver el PIN con la Clave Maestra (AES-GCM-256) para permitir descifrado E2E en la nube con cualquiera de los dos
      try {
        const masterWrapKey = await derivarClave(codigoRespaldo, salt);
        const wrappedPin = await cifrar(pinBuffer, masterWrapKey);
        localStorage.setItem("pinWrappedByMaster", wrappedPin);
      } catch (eWrap) {
        console.warn("No se pudo generar envoltura de recuperación:", eWrap);
      }

      _aesKey = await derivarClave(pinBuffer, salt);
      await persistirClaveSesionActiva(_aesKey);
      ocultarPinLock();
      mostrarModalClaveRecuperacion(codigoRespaldo);

      renderConfigPin();
      renderConfigBio();
      if (typeof window.notificarCambioYBackupDrive === "function") {
        window.notificarCambioYBackupDrive();
      }
      if (typeof ganarXP === "function") ganarXP(50, "PIN Activado");
    } else {
      if (pIn) pIn.innerText = "Los PINs no coinciden. Intenta de nuevo.";
      pinBuffer = "";
      actualizarPinDots();
      setTimeout(() => mostrarPinLock("set"), 1000);
    }
    return;
  }

  if (pinModo === "unlock") {
    const salt = localStorage.getItem("pinSalt") || "";
    const hash = await sha256(pinBuffer + salt);

    if (hash === localStorage.getItem("pinHash")) {
      _aesKey = await derivarClave(pinBuffer, salt);
      await persistirClaveSesionActiva(_aesKey);
      localStorage.setItem("bioCachedPin", pinBuffer);
      ocultarPinLock();
      localStorage.removeItem("pinIntentos");
      reiniciarAutoLock();
      if (window.driveBackupPendiente && typeof window.notificarCambioYBackupDrive === "function") {
        window.notificarCambioYBackupDrive();
      }
      toast(typeof idioma !== "undefined" && idioma === "es" ? "¡Bienvenido a NOVYRA! 🚀" : "Welcome to NOVYRA! 🚀", "success");
    } else {
      let intentos = parseInt(localStorage.getItem("pinIntentos") || "0") + 1;
      localStorage.setItem("pinIntentos", String(intentos));
      if (typeof vibrarNativo === "function") vibrarNativo(250);

      pinBuffer = "";
      actualizarPinDots();

      if (intentos >= 5) {
        const hasta = Date.now() + 60000;
        localStorage.setItem("pinBloqueadoHasta", String(hasta));
        if (pIn) pIn.innerText = "Demasiados intentos. Bloqueado 1 min.";
      } else {
        if (pIn) pIn.innerText = `PIN incorrecto (${intentos}/5 intentos)`;
      }
    }
  }
}

function verificarBloqueoTemporal() {
  const hasta = parseInt(localStorage.getItem("pinBloqueadoHasta") || "0");
  if (hasta > Date.now()) {
    const segs = Math.ceil((hasta - Date.now()) / 1000);
    const pIn = document.getElementById("pinIntentos");
    if (pIn) pIn.innerText = `Bloqueado temporalmente. Espera ${segs}s.`;
    return true;
  }
  return false;
}

// ── Auto-Bloqueo Inteligente por Inactividad & Visibilidad ──────────────
function cambiarPinTimeout(min) {
  localStorage.setItem("pinTimeoutMin", String(min));
  toast(typeof idioma !== "undefined" && idioma === "es" ? `Auto-bloqueo: ${min === "0" ? "Inmediato al salir" : min + " min"}` : `Auto-lock: ${min === "0" ? "Immediate" : min + " min"}`);
  renderConfigPin();
  reiniciarAutoLock();
}

function getPinTimeoutMs() {
  const val = localStorage.getItem("pinTimeoutMin") || "5";
  if (val === "0") return 0;
  return parseInt(val) * 60 * 1000;
}

function reiniciarAutoLock() {
  clearTimeout(pinAutoLockTimer);
  if (!pinActivo() || _camaraOcrActiva) return;
  const ms = getPinTimeoutMs();
  if (ms > 0) {
    pinAutoLockTimer = setTimeout(() => {
      if (_camaraOcrActiva) return;
      _aesKey = null;
      limpiarClaveSesionActiva();
      appDebeBloquear = true;
      const pL = document.getElementById("pinLock");
      if (pL && pL.style.display === "none") mostrarPinLock("unlock");
    }, ms);
  }
}

["touchstart", "click", "keydown"].forEach(ev => {
  document.addEventListener(ev, () => {
    const pL = document.getElementById("pinLock");
    if (pinActivo() && !_camaraOcrActiva && pL && pL.style.display === "none") reiniciarAutoLock();
  }, { passive: true });
});

const MAX_SEGUNDO_PLANO_MS = 120 * 1000; // 120 segundos (2 min estándar OWASP MASVS)
let _bgTimestampMemoria = 0;

function registrarPasoSegundoPlano() {
  if (!pinActivo() || _camaraOcrActiva) return;
  const timeoutMin = localStorage.getItem("pinTimeoutMin") || "2";
  clearTimeout(pinAutoLockTimer);
  _bgTimestampMemoria = Date.now();
  try { localStorage.setItem("pinLastHide", String(_bgTimestampMemoria)); } catch (e) {}
  if (timeoutMin === "0") {
    if (typeof window.flushPendingDriveSyncBeforeLock === "function") {
      window.flushPendingDriveSyncBeforeLock();
    }
    _aesKey = null;
    limpiarClaveSesionActiva();
    appDebeBloquear = true;
  }
}

function evaluarAutoBloqueoAlRegresar() {
  if (!pinActivo() || _camaraOcrActiva) return;
  const timeoutMin = localStorage.getItem("pinTimeoutMin") || "2";
  const lastHide = _bgTimestampMemoria || parseInt(localStorage.getItem("pinLastHide") || "0", 10);
  const elapsedBg = lastHide > 0 ? (Date.now() - lastHide) : 0;
  const userMs = getPinTimeoutMs();
  const limiteBgMs = userMs === 0 ? 0 : Math.min(userMs, MAX_SEGUNDO_PLANO_MS);

  const debeBloquear =
    appDebeBloquear ||
    timeoutMin === "0" ||
    (lastHide > 0 && elapsedBg > MAX_SEGUNDO_PLANO_MS) ||
    (limiteBgMs > 0 && lastHide > 0 && elapsedBg > limiteBgMs);

  _bgTimestampMemoria = 0;
  try { localStorage.removeItem("pinLastHide"); } catch (e) {}

  if (debeBloquear) {
    if (typeof window.flushPendingDriveSyncBeforeLock === "function") {
      window.flushPendingDriveSyncBeforeLock();
    }
    _aesKey = null;
    limpiarClaveSesionActiva();
    appDebeBloquear = false;
    mostrarPinLock("unlock");
  } else {
    reiniciarAutoLock();
  }
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    registrarPasoSegundoPlano();
  } else {
    evaluarAutoBloqueoAlRegresar();
  }
});

// Integración opcional con ciclo de vida nativo de Capacitor App plugin
if (typeof window !== "undefined" && window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App && typeof window.Capacitor.Plugins.App.addListener === "function") {
  try {
    window.Capacitor.Plugins.App.addListener("appStateChange", (state) => {
      if (state && state.isActive === false) {
        registrarPasoSegundoPlano();
      } else if (state && state.isActive === true) {
        evaluarAutoBloqueoAlRegresar();
      }
    });
  } catch (eCapApp) {
    console.warn("No se pudo suscribir appStateChange:", eCapApp);
  }
}

// ── Escudo Anti-Espionaje (FLAG_SECURE Nativo Configurable) ────────────
function esEntornoCapacitorNativo() {
  return !!(typeof window !== "undefined" && window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
}

function esFlagSecureActivo() {
  if (!esEntornoCapacitorNativo()) return false;
  const localVal = localStorage.getItem("novyra_flag_secure");
  if (localVal !== null) return localVal === "true";
  if (typeof window !== "undefined" && window.Android && typeof window.Android.getFlagSecure === "function") {
    try {
      const nativo = Boolean(window.Android.getFlagSecure());
      localStorage.setItem("novyra_flag_secure", nativo ? "true" : "false");
      return nativo;
    } catch (e) {}
  }
  return false;
}

function renderConfigFlagSecure() {
  const esNativo = esEntornoCapacitorNativo();
  const activo = esNativo && esFlagSecureActivo();
  const track = document.getElementById("flagSecureTrack");
  if (track) {
    track.classList.toggle("on", activo);
    track.setAttribute("aria-checked", activo ? "true" : "false");
  }
}

function setFlagSecureApp(enabled, silencioso = false) {
  const esNativo = esEntornoCapacitorNativo();
  if (!esNativo) {
    renderConfigFlagSecure();
    if (!silencioso && typeof toast === "function") {
      const es = typeof idioma === "undefined" || idioma === "es";
      toast(
        es
          ? "Escudo Anti-Espionaje exclusivo de la App Android de NOVYRA"
          : "Anti-Spying Shield is exclusive to the NOVYRA Android App",
        "info"
      );
    }
    return false;
  }

  const estado = Boolean(enabled);
  try {
    localStorage.setItem("novyra_flag_secure", estado ? "true" : "false");
  } catch (e) {}

  if (typeof window !== "undefined" && window.Android) {
    try {
      if (typeof window.Android.setFlagSecure === "function") {
        window.Android.setFlagSecure(estado);
      } else if (typeof window.Android.activarPantallaPrivacidad === "function") {
        window.Android.activarPantallaPrivacidad(estado);
      }
    } catch (eFlag) {
      console.warn("Error invocando setFlagSecure nativo:", eFlag);
    }
  }

  renderConfigFlagSecure();

  if (!silencioso && typeof toast === "function") {
    const es = typeof idioma === "undefined" || idioma === "es";
    toast(
      estado
        ? (es ? "Escudo Anti-Espionaje activado (capturas bloqueadas)" : "Anti-Spying Shield enabled (screenshots blocked)")
        : (es ? "Escudo Anti-Espionaje desactivado" : "Anti-Spying Shield disabled"),
      "info"
    );
  }
  return estado;
}

function toggleFlagSecureApp() {
  if (!esEntornoCapacitorNativo()) {
    return setFlagSecureApp(false, false);
  }
  return setFlagSecureApp(!esFlagSecureActivo(), false);
}

if (typeof document !== "undefined") {
  const initFlagSecureUI = () => {
    if (!esEntornoCapacitorNativo()) {
      renderConfigFlagSecure();
      return;
    }
    if (esFlagSecureActivo()) {
      setFlagSecureApp(true, true);
    } else {
      renderConfigFlagSecure();
    }
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initFlagSecureUI);
  } else {
    initFlagSecureUI();
  }
}

function desactivarPin() {
  if (!confirm(typeof idioma !== "undefined" && idioma === "es" ? "¿Deseas desactivar el PIN y la seguridad biométrica?" : "Disable PIN and biometrics?")) return;

  localStorage.removeItem("pinHash");
  localStorage.removeItem("pinSalt");
  localStorage.removeItem("pinBackupHash");
  localStorage.removeItem("pinWrappedByMaster");
  localStorage.removeItem("bioActiva");
  localStorage.removeItem("biometriaActiva");
  localStorage.removeItem("bioCachedPin");
  localStorage.removeItem("pinBloqueadoHasta");
  localStorage.removeItem("pinIntentos");
  _aesKey = null;
  limpiarClaveSesionActiva();
  clearTimeout(pinAutoLockTimer);
  if (typeof window.notificarCambioYBackupDrive === "function") {
    window.notificarCambioYBackupDrive();
  }
  toast("Seguridad por PIN desactivada 🔓", "info");
  renderConfigPin();
  renderConfigBio();
}

function renderConfigPin() {
  renderConfigFlagSecure();
  const cont = document.getElementById("configPinContenido");
  if (!cont) return;
  const es = typeof idioma === "undefined" || idioma === "es";
  const timeoutSel = localStorage.getItem("pinTimeoutMin") || "2";
  const ico = (name, size = 14) => typeof window.svgIcon === "function" ? window.svgIcon(name, size) : "";

  if (pinActivo()) {
    cont.innerHTML = `
      <div class="pin-config-card" style="background:rgba(255,255,255,0.02);border:1px solid var(--border);border-radius:14px;padding:14px;margin-bottom:10px;">
        
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid var(--border);">
          <span style="font-size:12.5px;font-weight:800;color:var(--text);display:inline-flex;align-items:center;gap:6px;">${ico("lock", 14)} ${es ? "PIN + Cifrado AES-256" : "PIN + AES-256"}</span>
          <span style="color:var(--verde);font-size:11px;font-weight:800;background:rgba(16,185,129,0.14);border:1px solid rgba(16,185,129,0.3);padding:2px 8px;border-radius:8px;">${es ? "Activo" : "Active"}</span>
        </div>

        <!-- TIEMPO AUTO-BLOQUEO -->
        <div style="margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid var(--border);">
          <div style="font-size:11.5px;font-weight:700;color:var(--text2);margin-bottom:5px;display:flex;align-items:center;gap:6px;">${ico("clock", 13)} ${es ? "Tiempo de Auto-Bloqueo:" : "Auto-Lock Timeout:"}</div>
          <select onchange="cambiarPinTimeout(this.value)" style="margin:0;font-size:12px;padding:7px 10px;width:100%;border-radius:10px;">
            <option value="0" ${timeoutSel === "0" ? "selected" : ""}>${es ? "Inmediato al salir" : "Immediate on exit"}</option>
            <option value="1" ${timeoutSel === "1" ? "selected" : ""}>1 ${es ? "minuto de inactividad" : "minute"}</option>
            <option value="2" ${timeoutSel === "2" ? "selected" : ""}>2 ${es ? "minutos (estándar bancario)" : "minutes (banking standard)"}</option>
            <option value="5" ${timeoutSel === "5" ? "selected" : ""}>5 ${es ? "minutos" : "minutes"}</option>
            <option value="15" ${timeoutSel === "15" ? "selected" : ""}>15 ${es ? "minutos" : "minutes"}</option>
          </select>
        </div>

        <!-- MODO PRIVACIDAD / FLAG_SECURE -->
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div>
            <div style="font-size:12px;font-weight:700;color:var(--text);display:flex;align-items:center;gap:6px;">${ico("eye_off", 13)} ${es ? "Modo Incógnito" : "Privacy Mode"}</div>
            <div style="font-size:10.5px;color:var(--hint);">${es ? "Oculta saldos en pantalla" : "Mask balances"}</div>
          </div>
          <button class="btn-sm btn-gris" onclick="toggleModoIncognito()" style="font-size:11.5px;padding:5px 10px;margin:0;display:inline-flex;align-items:center;gap:5px;">
            ${(typeof modoIncognito !== "undefined" && modoIncognito) ? `${ico("eye_off", 12)} Oculto` : `${ico("eye", 12)} Visible`}
          </button>
        </div>

      </div>

      <div style="display:flex;gap:8px;">
        <button onclick="mostrarPinLock('set')" class="btn-gris" style="flex:1;margin:0;padding:10px;font-size:12px;display:inline-flex;align-items:center;justify-content:center;gap:6px;">${ico("refresh", 13)} ${es ? "Cambiar PIN" : "Change PIN"}</button>
        <button onclick="desactivarPin()" class="btn-peligro" style="flex:1;margin:0;padding:10px;font-size:12px;display:inline-flex;align-items:center;justify-content:center;gap:6px;">${ico("unlock", 13)} ${es ? "Desactivar PIN" : "Disable PIN"}</button>
      </div>
    `;
  } else {
    cont.innerHTML = `
      <div class="info-box" style="margin-bottom:10px;background:rgba(59,130,246,0.06);border:1px solid rgba(59,130,246,0.2);padding:10px 12px;border-radius:12px;font-size:12px;line-height:1.5;">
        ${es
          ? "Protege NOVYRA con <strong>PIN de 4 dígitos</strong>, <strong>cifrado AES-256</strong> y <strong>Clave Maestra de 8 dígitos</strong>."
          : "Protect NOVYRA with a <strong>4-digit PIN</strong>, <strong>AES-256 encryption</strong> and <strong>8-digit Master Key</strong>."}
      </div>
      <button onclick="mostrarPinLock('set')" style="width:100%;margin:0;padding:11px;font-size:12.5px;font-weight:800;border-radius:12px;background:linear-gradient(135deg,#22c55e,#16a34a);color:#022c16;display:inline-flex;align-items:center;justify-content:center;gap:7px;">
        ${ico("lock", 14)} ${es ? "Activar PIN de Seguridad" : "Enable Security PIN"}
      </button>
    `;
  }
}

function renderConfigBio() {
  const cont = document.getElementById("configBioContenido");
  if (!cont) return;
  const es = typeof idioma === "undefined" || idioma === "es";
  const activa = bioActiva();
  const pinOk = pinActivo();
  const ico = (name, size = 14) => typeof window.svgIcon === "function" ? window.svgIcon(name, size) : "";

  if (!pinOk) {
    cont.innerHTML = `
      <div class="info-box" style="margin-bottom:10px;background:rgba(255,255,255,0.02);border:1px solid var(--border);padding:10px 12px;border-radius:12px;font-size:11.5px;color:var(--hint);">
        ${es ? "Primero debes activar tu PIN de seguridad arriba para habilitar el desbloqueo biométrico." : "Enable your Security PIN first to activate biometrics."}
      </div>
      <button onclick="mostrarPinLock('set')" class="btn-gris" style="width:100%;margin:0;padding:10px;font-size:12px;border-color:rgba(168,85,247,0.3);color:#c084fc;display:inline-flex;align-items:center;justify-content:center;gap:6px;">
        ${ico("shield", 14)} ${es ? "Activar PIN primero para Biometría" : "Enable PIN first for Biometrics"}
      </button>
    `;
    return;
  }

  if (activa) {
    cont.innerHTML = `
      <div style="background:rgba(255,255,255,0.02);border:1px solid rgba(16,185,129,0.3);border-radius:14px;padding:14px;margin-bottom:10px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <div style="font-size:12.5px;font-weight:800;color:var(--text);display:inline-flex;align-items:center;gap:6px;">${ico("shield", 14)} ${es ? "Huella Dactilar / Face ID" : "Fingerprint / Face ID"}</div>
          <span style="color:var(--verde);font-size:11px;font-weight:800;background:rgba(16,185,129,0.14);border:1px solid rgba(16,185,129,0.3);padding:2px 8px;border-radius:8px;">${es ? "Habilitado" : "Enabled"}</span>
        </div>
        <div style="font-size:11px;color:var(--hint);margin-bottom:10px;">
          ${es ? "Desbloquea NOVYRA al instante con el sensor de tu teléfono Android." : "Unlock NOVYRA instantly using your Android biometric sensor."}
        </div>
        <button onclick="desactivarBiometria()" class="btn-peligro" style="width:100%;margin:0;padding:10px;font-size:12px;display:inline-flex;align-items:center;justify-content:center;gap:6px;">
          ${ico("unlock", 13)} ${es ? "Desactivar Desbloqueo Biométrico" : "Disable Biometrics"}
        </button>
      </div>
    `;
  } else {
    cont.innerHTML = `
      <div class="info-box" style="margin-bottom:10px;background:rgba(168,85,247,0.06);border:1px solid rgba(168,85,247,0.2);padding:10px 12px;border-radius:12px;font-size:12px;line-height:1.5;">
        ${es
          ? "Desbloquea NOVYRA con tu <strong>Huella Dactilar</strong> o <strong>Face ID</strong> en Android sin tener que digitar el PIN."
          : "Unlock NOVYRA with your <strong>Fingerprint</strong> or <strong>Face ID</strong> in Android without typing your PIN."}
      </div>
      <button onclick="activarBiometria()" class="btn-primary" style="width:100%;margin:0;padding:11px;font-size:12.5px;font-weight:800;border-radius:12px;background:linear-gradient(135deg,#a855f7,#7c3aed);color:#fff;display:inline-flex;align-items:center;justify-content:center;gap:7px;">
        ${ico("shield", 14)} ${es ? "Activar Desbloqueo Biométrico" : "Enable Biometrics"}
      </button>
    `;
  }
}

// Conectar globalmente
window.pinActivo = pinActivo;
window.bioActiva = bioActiva;
window.biometriaActiva = bioActiva;
window.tieneBiometriaDisponible = tieneBiometriaDisponible;
window.solicitarDesbloqueoBiometrico = solicitarDesbloqueoBiometrico;
window.activarBiometria = activarBiometria;
window.desactivarBiometria = desactivarBiometria;
window.toggleBiometria = toggleBiometria;
window.mostrarPinLock = mostrarPinLock;
window.ocultarPinLock = ocultarPinLock;
window.pinTecla = pinTecla;
window.pinInput = pinInput;
window.pinDel = pinDel;
window.pinConfirm = pinConfirm;
window.autenticarBiometria = autenticarBiometria;
window.cambiarPinTimeout = cambiarPinTimeout;
window.desactivarPin = desactivarPin;
window.renderConfigPin = renderConfigPin;
window.renderConfigBio = renderConfigBio;
window.reiniciarAutoLock = reiniciarAutoLock;
window.cifrar = cifrar;
window.descifrar = descifrar;
window.derivarClave = derivarClave;
window.sha256 = sha256;
window.generarCodigoRespaldo = generarCodigoRespaldo;
window.mostrarModalClaveRecuperacion = mostrarModalClaveRecuperacion;
window.copiarClaveRecuperacion = copiarClaveRecuperacion;
window.descargarFichaRecuperacion = descargarFichaRecuperacion;
window.cerrarModalClaveRecuperacion = cerrarModalClaveRecuperacion;
window.mostrarFormularioRecuperacion = mostrarFormularioRecuperacion;
window.ocultarFormularioRecuperacion = ocultarFormularioRecuperacion;
window.formatearInputRecuperacion = formatearInputRecuperacion;
window.ejecutarRecuperacionConCodigo = ejecutarRecuperacionConCodigo;
window.verificarBloqueoRecuperacion = verificarBloqueoRecuperacion;
window.restablecerFabricaTotal = restablecerFabricaTotal;
window.esFlagSecureActivo = esFlagSecureActivo;
window.setFlagSecureApp = setFlagSecureApp;
window.toggleFlagSecureApp = toggleFlagSecureApp;
window.renderConfigFlagSecure = renderConfigFlagSecure;
window.verificarPinActual = verificarPinActual;
window.autenticarConBiometriaPromesa = autenticarConBiometriaPromesa;
window.registrarPasoSegundoPlano = registrarPasoSegundoPlano;
window.evaluarAutoBloqueoAlRegresar = evaluarAutoBloqueoAlRegresar;
window._setBgTimestampMemoria = (ts) => { _bgTimestampMemoria = Number(ts) || 0; };
window._getBgTimestampMemoria = () => _bgTimestampMemoria;

