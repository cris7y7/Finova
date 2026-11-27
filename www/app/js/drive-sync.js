// ══════════════════════════════════════════════════════════════════════════
// NOVYRA GOOGLE DRIVE CLOUD SYNC V4.2 (ZERO-LOSS, E2E PORTABLE & AUTO-HEAL)
// ══════════════════════════════════════════════════════════════════════════

const DRIVE_CLIENT_ID = "670694817798-do0b02vuvtt8236qeo3d4bi3b7m71q5b.apps.googleusercontent.com";
const DRIVE_SCOPES = "https://www.googleapis.com/auth/drive.appdata email profile";
const DRIVE_FILE_NAME = "novyra_backup.json";

let driveTokenClient = null;
let driveAccessToken = localStorage.getItem("driveAccessToken") || null;

// Saneamiento defensivo: evita que un ID corrupto ("undefined" / "null") bloquee futuras subidas
let _rawStoredFileId = localStorage.getItem("driveFileId");
if (!_rawStoredFileId || _rawStoredFileId === "undefined" || _rawStoredFileId === "null") {
  _rawStoredFileId = null;
  try { localStorage.removeItem("driveFileId"); } catch (e) {}
}
let driveFileId = _rawStoredFileId;

let driveBackupPendiente = localStorage.getItem("driveBackupPendiente") === "true";
try {
  Object.defineProperty(window, "driveBackupPendiente", {
    get: () => driveBackupPendiente,
    set: (v) => {
      driveBackupPendiente = !!v;
      try {
        if (driveBackupPendiente) localStorage.setItem("driveBackupPendiente", "true");
        else localStorage.removeItem("driveBackupPendiente");
      } catch (e) {}
    },
    configurable: true,
    enumerable: true
  });
} catch (e) {
  window.driveBackupPendiente = driveBackupPendiente;
}

let driveSnapshotsList = [];
let driveBackupTimer = null;
let DRIVE_BACKUP_INTERVALO = 3 * 60 * 1000; // 3 minutos (solo sube si el hash de datos cambió o hay pendiente)
let driveSubiendoAhora = false;
let driveSyncEnCola = false;
let driveSyncManualEnCola = false;
let driveSyncUsuarioEnCola = false;
let driveCambioUsuarioPendiente = false;
let driveSyncDebounceTimer = null;
let driveConflictoPendienteFecha = null;
let _ultimoIntentoAutoOAuth = 0;
let _autoRenovacionSilenciosaActiva = false;
let _ultimoToastAutoSyncTs = 0;

// Claves estrictamente locales que NUNCA deben viajar en perfilesFull ni en backups JSON
const DRIVE_EXCLUDED_LOCAL_KEYS = new Set([
  "driveRefreshToken",
  "bioCachedPin",
  "driveBackupPendiente",
  "driveUserEmail",
  "driveUserName",
  "driveUserPicture",
  "driveUserSub"
]);

// Claves volátiles de telemetría excluidas únicamente del cálculo de huella de cambios (para evitar subidas redundantes)
const DRIVE_VOLATILE_HASH_KEYS = new Set([
  "driveUltimoBackup",
  "driveUltimoChecksum",
  "driveUltimoDataHash",
  "driveUltimoSize",
  "driveEsCifrado",
  "driveFileId",
  "driveTokenExpiresIn",
  "driveUserEmail",
  "driveUserName",
  "driveUserPicture",
  "driveUserSub",
  "pinLastHide",
  "pinIntentos",
  "pinRecupIntentos"
]);

let _anclandoIdentidadEnCurso = false;

function obtenerEmailCuentaAnclada() {
  const em = (localStorage.getItem("driveUserEmail") || "").trim();
  return (em && em !== "undefined" && em !== "null" && em.includes("@")) ? em : "";
}
window.obtenerEmailCuentaAnclada = obtenerEmailCuentaAnclada;

async function anclarIdentidadGoogleDrive(token) {
  const tok = token || driveAccessToken || localStorage.getItem("driveAccessToken");
  if (!tok || _anclandoIdentidadEnCurso) return obtenerEmailCuentaAnclada();
  _anclandoIdentidadEnCurso = true;
  try {
    // 1. Endpoint estándar OpenID UserInfo
    const ctrl1 = typeof AbortController !== "undefined" ? new AbortController() : null;
    const t1 = ctrl1 ? setTimeout(() => ctrl1.abort(), 3500) : null;
    try {
      const r1 = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
        headers: { Authorization: `Bearer ${tok}` },
        signal: ctrl1 ? ctrl1.signal : undefined
      });
      if (t1) clearTimeout(t1);
      if (r1 && r1.ok) {
        const u = await r1.json();
        if (u && u.email) {
          localStorage.setItem("driveUserEmail", String(u.email).trim());
          if (u.name) localStorage.setItem("driveUserName", String(u.name).trim());
          if (u.picture) localStorage.setItem("driveUserPicture", String(u.picture).trim());
          if (u.sub) localStorage.setItem("driveUserSub", String(u.sub).trim());
          renderDriveEstado(false);
          return String(u.email).trim();
        }
      }
    } catch (e1) {
      if (t1) clearTimeout(t1);
    }

    // 2. Fallback vía tokeninfo (compatible incluso con tokens emitidos antes de añadir scope email)
    const ctrl2 = typeof AbortController !== "undefined" ? new AbortController() : null;
    const t2 = ctrl2 ? setTimeout(() => ctrl2.abort(), 3500) : null;
    try {
      const r2 = await fetch(`https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(tok)}`, {
        signal: ctrl2 ? ctrl2.signal : undefined
      });
      if (t2) clearTimeout(t2);
      if (r2 && r2.ok) {
        const ti = await r2.json();
        if (ti && ti.email) {
          localStorage.setItem("driveUserEmail", String(ti.email).trim());
          if (ti.sub) localStorage.setItem("driveUserSub", String(ti.sub).trim());
          renderDriveEstado(false);
          return String(ti.email).trim();
        }
      }
    } catch (e2) {
      if (t2) clearTimeout(t2);
    }
  } finally {
    _anclandoIdentidadEnCurso = false;
  }
  return obtenerEmailCuentaAnclada();
}
window.anclarIdentidadGoogleDrive = anclarIdentidadGoogleDrive;

// Renovación 100% invisible mediante iframe oculto en Web usando login_hint (0 popups, 0 selector de cuentas)
function renovarTokenSilenciosoWebIframe(emailHint) {
  return new Promise((resolve) => {
    if (!emailHint || typeof document === "undefined" || !document.body || window.Capacitor?.isNativePlatform()) {
      resolve(null);
      return;
    }
    let resuelto = false;
    const stateId = "novyra_silent_" + Date.now();
    const redirectUri = window.location.origin + window.location.pathname;
    const params = new URLSearchParams({
      client_id: DRIVE_CLIENT_ID,
      redirect_uri: redirectUri,
      response_type: "token",
      scope: DRIVE_SCOPES,
      include_granted_scopes: "true",
      prompt: "none",
      login_hint: emailHint,
      state: stateId
    });

    const iframe = document.createElement("iframe");
    iframe.style.cssText = "display:none;width:0;height:0;border:0;position:absolute;left:-9999px;";
    const finalizar = (tok, exp) => {
      if (resuelto) return;
      resuelto = true;
      clearTimeout(timer);
      try { iframe.remove(); } catch (e) {}
      resolve(tok ? { access_token: tok, expires_in: exp } : null);
    };

    const timer = setTimeout(() => finalizar(null), 5000);
    iframe.onload = () => {
      try {
        const href = iframe.contentWindow?.location?.href || "";
        if (!href || href === "about:blank") return;
        const hashIdx = href.indexOf("#");
        if (hashIdx >= 0) {
          const hp = new URLSearchParams(href.slice(hashIdx + 1));
          const tok = hp.get("access_token");
          const exp = hp.get("expires_in");
          if (tok) {
            finalizar(tok, exp);
            return;
          }
          if (hp.get("error")) {
            finalizar(null);
            return;
          }
        }
      } catch (eCrossOrigin) {
        // Mientras redirige por accounts.google.com es cross-origin; al volver a redirectUri es same-origin
      }
    };

    iframe.src = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
    document.body.appendChild(iframe);
  });
}

function esClaveSensibleExcluida(k) {
  if (!k) return true;
  if (k.startsWith("driveAccessToken") || k.startsWith("driveTokenTime") || k === "driveTokenExpiresIn") return true;
  return DRIVE_EXCLUDED_LOCAL_KEYS.has(k);
}

function esTokenDriveVigente() {
  const tok = driveAccessToken || localStorage.getItem("driveAccessToken");
  if (!tok || tok === "undefined" || tok === "null") return false;
  if (!driveAccessToken) driveAccessToken = tok;
  const storedTime = parseInt(localStorage.getItem("driveTokenTime") || "0", 10);
  const expiresInSec = parseInt(localStorage.getItem("driveTokenExpiresIn") || "3599", 10);
  const vigenciaSeguraMs = Math.max(45 * 60 * 1000, ((isNaN(expiresInSec) ? 3599 : expiresInSec) - 90) * 1000);
  return storedTime > 0 && (Date.now() - storedTime < vigenciaSeguraMs);
}

function tieneDatosLocalesReales() {
  const cantGastos = (typeof gastos !== "undefined" && Array.isArray(gastos)) ? gastos.length : 0;
  if (cantGastos >= 1) return true;
  try {
    const ctas = typeof cargarCuentas === "function" ? cargarCuentas() : [];
    if (Array.isArray(ctas) && ctas.some(c => (Number(c.saldo) || 0) > 0 || (Number(c.deudaActual) || 0) > 0)) return true;
    const metasAct = typeof cargarMetas === "function" ? cargarMetas() : [];
    if (Array.isArray(metasAct) && metasAct.length > 0) return true;
    const deudasAct = typeof cargarDeudas === "function" ? cargarDeudas() : [];
    if (Array.isArray(deudasAct) && deudasAct.length > 0) return true;
  } catch (e) {}
  return false;
}

function nubeTieneRespaldoReal() {
  return Array.isArray(driveSnapshotsList) && driveSnapshotsList.some(f => (f.size && parseInt(f.size, 10) > 2048));
}

function cargarGoogleSDK() {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts) { resolve(); return; }
    const existing = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", (err) => reject(err), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.onload = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

async function inicializarDrive() {
  try {
    const storedToken = localStorage.getItem("driveAccessToken");
    const esValido = esTokenDriveVigente();

    if (storedToken && esValido) {
      driveAccessToken = storedToken;
    } else {
      driveAccessToken = null;
    }

    if (window.Capacitor?.isNativePlatform()) {
      if (localStorage.getItem("driveConectado") === "true") {
        if (driveAccessToken && esValido) {
          if (!obtenerEmailCuentaAnclada()) {
            anclarIdentidadGoogleDrive(driveAccessToken).catch(() => {});
          }
          await buscarArchivoDrive();
          renderDriveEstado();
          iniciarAutoBackupDrive();
          if (window.driveBackupPendiente && tieneDatosLocalesReales()) {
            subirBackupDrive(false).catch(e => console.warn("Pending native sync:", e));
          }
        } else {
          // Intenta refresco silencioso; si ya hay cuenta anclada y cambios pendientes, renueva con login_hint sin selector
          await manejarTokenExpirado(false, Boolean(window.driveBackupPendiente && obtenerEmailCuentaAnclada()));
        }
      } else {
        renderDriveEstado();
      }
      return;
    }

    // Pre-cargar SDK de Google en Web
    await cargarGoogleSDK();

    if (window.google?.accounts?.oauth2) {
      const hintInicial = obtenerEmailCuentaAnclada();
      const tokenClientCfg = {
        client_id: DRIVE_CLIENT_ID,
        scope: DRIVE_SCOPES,
        prompt: "",
        callback: async (response) => {
          if (response.error) {
            _autoRenovacionSilenciosaActiva = false;
            if (response.error === "popup_closed_by_user" || response.error === "access_denied") {
              toast(idioma === "es" ? "Conexión con Google cancelada" : "Google connection cancelled", "info");
            } else if (response.error === "popup_blocked_by_browser") {
              toast(idioma === "es" ? "⚠️ Permite las ventanas emergentes (Pop-ups) en tu navegador para conectar Google" : "⚠️ Please allow pop-up windows in your browser to connect Google", "warn");
            } else {
              renderDriveEstado();
            }
            return;
          }

          driveAccessToken = response.access_token;
          localStorage.setItem("driveAccessToken", response.access_token);
          localStorage.setItem("driveTokenTime", String(Date.now()));
          if (response.expires_in) {
            localStorage.setItem("driveTokenExpiresIn", String(response.expires_in));
          }
          localStorage.setItem("driveConectado", "true");
          anclarIdentidadGoogleDrive(response.access_token).catch(() => {});
          const eraAutoRenovacion = _autoRenovacionSilenciosaActiva;
          _autoRenovacionSilenciosaActiva = false;

          if (!eraAutoRenovacion) {
            if (typeof ganarXP === "function") ganarXP(100, "Google Drive Conectado");
            if (typeof desbloquearMedalla === "function") desbloquearMedalla("cloud_sync");
          }

          const seRestauro = eraAutoRenovacion ? false : await buscarArchivoDrive();
          renderDriveEstado();
          iniciarAutoBackupDrive();

          if (!seRestauro && tieneDatosLocalesReales() && (window.driveBackupPendiente || driveCambioUsuarioPendiente || !nubeTieneRespaldoReal())) {
            await subirBackupDrive(!eraAutoRenovacion, true);
          } else if (!eraAutoRenovacion) {
            toast(idioma === "es" ? "☁️ Google Drive conectado y cuenta anclada" : "☁️ Google Drive connected & account anchored", "success");
          }
        }
      };
      if (hintInicial) tokenClientCfg.hint = hintInicial;
      driveTokenClient = google.accounts.oauth2.initTokenClient(tokenClientCfg);
    }

    if (localStorage.getItem("driveConectado") === "true") {
      if (driveAccessToken && esValido) {
        if (!obtenerEmailCuentaAnclada()) {
          anclarIdentidadGoogleDrive(driveAccessToken).catch(() => {});
        }
        await buscarArchivoDrive();
        renderDriveEstado();
        iniciarAutoBackupDrive();
        if (window.driveBackupPendiente && tieneDatosLocalesReales()) {
          subirBackupDrive(false).catch(e => console.warn("Pending web sync:", e));
        }
      } else {
        await manejarTokenExpirado(false, Boolean(window.driveBackupPendiente && obtenerEmailCuentaAnclada()));
      }
    }
  } catch (e) {
    console.warn("Inicialización pasiva de Drive lista:", e);
  }
}

async function buscarArchivoDrive() {
  if (!driveAccessToken) return false;
  try {
    const res = await fetch(
      `https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=name contains 'novyra_'&fields=files(id,name,modifiedTime,size)&orderBy=modifiedTime desc`,
      { headers: { Authorization: `Bearer ${driveAccessToken}` } }
    );
    if (res.status === 401) {
      await manejarTokenExpirado(false);
      return false;
    }
    if (!res.ok) {
      console.warn("Error consultando lista de archivos en Drive: HTTP", res.status);
      return false;
    }

    const data = await res.json();
    if (data.files && data.files.length > 0) {
      driveSnapshotsList = data.files;
      const mainFile = data.files.find(f => f.name === DRIVE_FILE_NAME) || data.files[0];
      if (mainFile && mainFile.id) {
        driveFileId = mainFile.id;
        localStorage.setItem("driveFileId", mainFile.id);
      }

      const archivosConDatos = data.files.filter(f => f.size && parseInt(f.size, 10) > 2048);
      const mejorArchivo = archivosConDatos.length > 0 ? archivosConDatos[0] : mainFile;
      if (!mejorArchivo || !mejorArchivo.id) return false;

      const cloudDate = new Date(mejorArchivo.modifiedTime).getTime();
      const localStr = localStorage.getItem("driveUltimoBackup");
      const localDate = localStr ? new Date(localStr).getTime() : 0;

      const sinDatosLocales = !tieneDatosLocalesReales();

      if (sinDatosLocales || cloudDate > localDate + 30000) {
        if (sinDatosLocales && !localStr) {
          toast(idioma === "es" ? "☁️ Se detectó respaldo en la nube. Restaurando tus datos..." : "☁️ Cloud backup found. Restoring your data...", "info");
          const ok = await restaurarDesdeDrive(mejorArchivo.id, true);
          return ok;
        } else if (cloudDate > localDate + 30000) {
          const dateFmt = new Date(mejorArchivo.modifiedTime).toLocaleString(typeof T === "function" ? T("locale") : "es-CO", {
            hour: "2-digit", minute: "2-digit", month: "short", day: "numeric"
          });
          mostrarAvisoNubeMasReciente(dateFmt);
        }
      }
    } else {
      driveSnapshotsList = [];
      driveFileId = null;
      localStorage.removeItem("driveFileId");
    }
  } catch (e) {
    console.error("Error buscando archivos Drive:", e);
  }
  return false;
}

function construirHTMLBannerConflicto(fechaStr) {
  const es = typeof idioma === "undefined" || idioma === "es";
  return `
    <div id="driveCloudBanner" style="background:rgba(14,158,142,0.12);border:1px solid rgba(20,184,166,0.38);border-radius:14px;padding:12px 14px;margin:0 0 10px;display:flex;flex-direction:column;gap:8px;">
      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;">
        <div style="font-size:12px;color:var(--text);">
          <strong style="display:block;">☁️ ${es ? "Copia más reciente en la nube" : "Newer Cloud Backup"} (${fechaStr})</strong>
          <span style="color:var(--muted);font-size:11px;">${es ? "Se detectaron cambios guardados desde otro dispositivo o sesión." : "Newer data found in Google Drive."}</span>
        </div>
        <button type="button" onclick="descartarAvisoNubeMasReciente()" class="tut-close" style="width:24px !important;height:24px !important;min-height:24px !important;font-size:11px;">✕</button>
      </div>
      <div style="display:flex;gap:8px;">
        <button type="button" onclick="restaurarDesdeDrive(null, false, true)" class="btn-sm btn-azul" style="flex:1;font-size:11.5px;padding:7px 10px;margin:0;">
          ${es ? "Fusionar datos" : "Merge data"}
        </button>
        <button type="button" onclick="restaurarDesdeDrive()" class="btn-sm" style="flex:1;font-size:11.5px;padding:7px 10px;margin:0;">
          ${es ? "Reemplazar local" : "Replace local"}
        </button>
      </div>
    </div>`;
}

function mostrarAvisoNubeMasReciente(fechaStr) {
  driveConflictoPendienteFecha = fechaStr;
  const cont = document.getElementById("driveEstadoContenido") || document.getElementById("configDriveContenido");
  if (!cont) return;
  const existente = document.getElementById("driveCloudBanner");
  if (existente) existente.remove();
  cont.insertAdjacentHTML("afterbegin", construirHTMLBannerConflicto(fechaStr));
}

function descartarAvisoNubeMasReciente() {
  driveConflictoPendienteFecha = null;
  const existente = document.getElementById("driveCloudBanner");
  if (existente) existente.remove();
}
window.descartarAvisoNubeMasReciente = descartarAvisoNubeMasReciente;

function notificarCambioYBackupDrive() {
  if (localStorage.getItem("driveConectado") !== "true") return;
  window.driveBackupPendiente = true;
  driveCambioUsuarioPendiente = true;
  if (driveSyncDebounceTimer) clearTimeout(driveSyncDebounceTimer);
  driveSyncDebounceTimer = setTimeout(() => {
    driveSyncDebounceTimer = null;
    subirBackupDrive(false, true).catch(e => console.warn("Auto-sync Drive:", e));
  }, 1100);
}
window.notificarCambioYBackupDrive = notificarCambioYBackupDrive;

function flushPendingDriveSyncBeforeLock() {
  if (driveSyncDebounceTimer && localStorage.getItem("driveConectado") === "true") {
    clearTimeout(driveSyncDebounceTimer);
    driveSyncDebounceTimer = null;
    subirBackupDrive(false, false).catch(e => console.warn("Flush before lock Drive:", e));
  }
}
window.flushPendingDriveSyncBeforeLock = flushPendingDriveSyncBeforeLock;

// Si el usuario minimiza o cierra la app mientras hay un debounce en espera, disparar subida inmediata si hay token vigente
if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      flushPendingDriveSyncBeforeLock();
    }
  });
}

// Reanudar respaldo pendiente apenas regrese la conexión a Internet
if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
  window.addEventListener("online", () => {
    if (localStorage.getItem("driveConectado") === "true" && window.driveBackupPendiente) {
      subirBackupDrive(false, driveCambioUsuarioPendiente).catch(e => console.warn("Online resume Drive:", e));
    }
  });
}

async function ejecutarSubidaMultipartPOST(jsonStr, nombreArchivo = DRIVE_FILE_NAME) {
  const boundary = "novyra_mp_" + Date.now();
  const metaReq = { name: nombreArchivo, parents: ["appDataFolder"] };
  const bodyMultipart =
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metaReq)}\r\n` +
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${jsonStr}\r\n` +
    `--${boundary}--`;

  const metaBlob = new Blob([bodyMultipart], { type: `multipart/related; boundary=${boundary}` });
  const res = await fetch(
    "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,modifiedTime,size",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${driveAccessToken}`,
        "Content-Type": `multipart/related; boundary=${boundary}`
      },
      body: metaBlob
    }
  );
  return res;
}

async function subirBackupDrive(manual = false, porCambioUsuario = false) {
  if (localStorage.getItem("driveConectado") !== "true") return false;

  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    window.driveBackupPendiente = true;
    if (porCambioUsuario) driveCambioUsuarioPendiente = true;
    renderDriveEstado(false);
    return false;
  }

  // ── COLA ATÓMICA: Si ya hay una subida en vuelo, encolar la siguiente para no perder el último cambio ──
  if (driveSubiendoAhora) {
    driveSyncEnCola = true;
    if (manual) driveSyncManualEnCola = true;
    if (porCambioUsuario) driveSyncUsuarioEnCola = true;
    return false;
  }

  // ── ESCUDO ANTI-SOBRESCRITURA EN INSTALACIÓN VACÍA ──
  const hayDatosLocales = tieneDatosLocalesReales();
  if (!hayDatosLocales && (nubeTieneRespaldoReal() || (driveFileId && driveSnapshotsList.length > 0))) {
    if (manual) {
      const confirmarVacio = confirm(
        idioma === "es"
          ? "⚠️ Tu app local está sin registros y en Google Drive existen copias previas.\n\n¿Deseas cancelar para restaurar primero (Recomendado) o sobrescribir la nube con la app vacía?"
          : "⚠️ Your local app is empty while Google Drive has backups.\n\nOverwrite cloud with empty state?"
      );
      if (!confirmarVacio) {
        renderDriveEstado();
        return false;
      }
    } else {
      console.warn("🛡️ [Anti-Sobrescritura] Auto-subida bloqueada: app local vacía y existen copias en Google Drive.");
      renderDriveEstado();
      return false;
    }
  }

  // ── ESCUDO ANTI-DOWNGRADE DE CIFRADO E2E ──
  // Si _aesKey no está en variable pero existe llave de sesión activa en sessionStorage, restaurarla antes de cifrar
  if (typeof pinActivo === "function" && pinActivo() && (typeof _aesKey === "undefined" || !_aesKey) && typeof window.restaurarClaveSesionActiva === "function") {
    await window.restaurarClaveSesionActiva();
  }
  const requiereCifradoPin = typeof pinActivo === "function" && pinActivo();
  const claveRamSnapshot = (typeof _aesKey !== "undefined" && _aesKey) ? _aesKey : null;
  const tieneClaveRam = !!claveRamSnapshot;
  if (requiereCifradoPin && !tieneClaveRam) {
    window.driveBackupPendiente = true;
    if (porCambioUsuario) driveCambioUsuarioPendiente = true;
    renderDriveEstado();
    if (manual) {
      toast(
        idioma === "es"
          ? "🔒 Desbloquea tu PIN primero para cifrar y subir tu respaldo E2E"
          : "🔒 Unlock your PIN first to encrypt and upload your E2E backup",
        "warn"
      );
      if (typeof mostrarPinLock === "function") mostrarPinLock("unlock");
    }
    return false;
  }

  // ── VALIDACIÓN DE VIGENCIA DE TOKEN OAUTH (Renovación automática si fue cambio real del usuario) ──
  if (!esTokenDriveVigente()) {
    window.driveBackupPendiente = true;
    if (porCambioUsuario) driveCambioUsuarioPendiente = true;
    await manejarTokenExpirado(manual, porCambioUsuario);
    return false;
  }

  driveSubiendoAhora = true;
  renderDriveEstado(true);
  if (manual) toast(idioma === "es" ? "Sincronizando con Google Drive ☁️..." : "Syncing with Google Drive ☁️...");

  try {
    const todosLosDatos = {};
    const datosParaHuella = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!esClaveSensibleExcluida(k)) {
        const val = localStorage.getItem(k);
        todosLosDatos[k] = val;
        if (!DRIVE_VOLATILE_HASH_KEYS.has(k)) {
          datosParaHuella[k] = val;
        }
      }
    }

    const cuentasActivas = typeof cargarCuentas === "function"
      ? cargarCuentas()
      : (typeof cuentas !== "undefined" ? cuentas : []);
    const deudasActivas = typeof cargarDeudas === "function"
      ? cargarDeudas()
      : (typeof deudas !== "undefined" ? deudas : []);
    const metasActivas = typeof cargarMetas === "function"
      ? cargarMetas()
      : (typeof metas !== "undefined" ? metas : []);

    let datosConsolidados = {
      gastos: typeof gastos !== "undefined" ? gastos : [],
      categorias: typeof categorias !== "undefined" ? categorias : [],
      presupuesto: typeof presupuesto !== "undefined" ? presupuesto : {},
      recurrentes: typeof recurrentes !== "undefined" ? recurrentes : [],
      meta: typeof meta !== "undefined" ? meta : {},
      deudas: deudasActivas,
      metas: metasActivas,
      cuentas: cuentasActivas,
      recordatoriosCal: typeof recordatoriosCal !== "undefined" ? recordatoriosCal : {},
      perfilesFull: todosLosDatos,
      version: "4.2",
      exportFecha: new Date().toISOString(),
      cifradoE2E: false
    };

    // ── DETECCIÓN INTELIGENTE DE CAMBIOS (EVITA SUBIDAS REDUNDANTES CADA 3 MIN) ──
    let dataFingerprint = "";
    if (typeof calcularChecksumSHA256 === "function") {
      const keysSorted = Object.keys(datosParaHuella).sort();
      const canonicalMap = {};
      keysSorted.forEach(k => { canonicalMap[k] = datosParaHuella[k]; });
      dataFingerprint = await calcularChecksumSHA256({
        gastos: datosConsolidados.gastos,
        cuentas: cuentasActivas,
        deudas: deudasActivas,
        metas: metasActivas,
        storage: canonicalMap
      }) || "";

      const prevDataHash = localStorage.getItem("driveUltimoDataHash") || "";
      if (!manual && driveFileId && !window.driveBackupPendiente && dataFingerprint && dataFingerprint === prevDataHash) {
        renderDriveEstado(false);
        return true;
      }
    }

    let plainHash = "";
    if (typeof calcularChecksumSHA256 === "function") {
      plainHash = (await calcularChecksumSHA256(datosConsolidados)) || "";
      datosConsolidados.checksum = plainHash;
    }

    let esCifrado = false;
    if (requiereCifradoPin && claveRamSnapshot) {
      const rawJson = JSON.stringify(datosConsolidados);
      const encJson = await cifrar(rawJson, claveRamSnapshot);
      const encHash = typeof calcularChecksumSHA256 === "function" ? ((await calcularChecksumSHA256(encJson)) || "") : "";
      datosConsolidados = {
        cifradoE2E: true,
        contenido: encJson,
        pinSalt: localStorage.getItem("pinSalt") || "",
        wrappedPin: localStorage.getItem("pinWrappedByMaster") || "",
        checksum: encHash,
        plainChecksum: plainHash,
        exportFecha: new Date().toISOString(),
        version: "4.2"
      };
      esCifrado = true;
    }

    const json = JSON.stringify(datosConsolidados);
    const blob = new Blob([json], { type: "application/json" });

    let res = null;
    let creadoPorPost = false;

    if (driveFileId) {
      const patchUrl = `https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(driveFileId)}?uploadType=media&fields=id,name,modifiedTime,size`;
      res = await fetch(patchUrl, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${driveAccessToken}`,
          "Content-Type": "application/json"
        },
        body: blob
      });

      if (res.status === 401) {
        window.driveBackupPendiente = true;
        if (porCambioUsuario) driveCambioUsuarioPendiente = true;
        driveSubiendoAhora = false;
        await manejarTokenExpirado(manual, porCambioUsuario);
        return false;
      }

      // Auto-curación: si el archivo fue eliminado externamente en Drive (404), limpiar ID y recrear vía POST
      if (res.status === 404) {
        console.warn("Archivo Drive previo no encontrado (404). Recreando novyra_backup.json...");
        driveFileId = null;
        localStorage.removeItem("driveFileId");
        res = null;
      } else if (!res.ok) {
        throw new Error(`Drive PATCH falló con HTTP ${res.status}`);
      }
    }

    if (!driveFileId) {
      res = await ejecutarSubidaMultipartPOST(json, DRIVE_FILE_NAME);
      creadoPorPost = true;

      if (res.status === 401) {
        window.driveBackupPendiente = true;
        if (porCambioUsuario) driveCambioUsuarioPendiente = true;
        driveSubiendoAhora = false;
        await manejarTokenExpirado(manual, porCambioUsuario);
        return false;
      }

      if (!res.ok) {
        throw new Error(`Drive POST falló con HTTP ${res.status}`);
      }
    }

    const resData = await res.json().catch(() => null);
    if (creadoPorPost) {
      if (!resData || !resData.id) {
        throw new Error("Respuesta de Google Drive sin ID de archivo válido");
      }
      driveFileId = resData.id;
      localStorage.setItem("driveFileId", resData.id);
    } else if (resData && resData.id) {
      driveFileId = resData.id;
      localStorage.setItem("driveFileId", resData.id);
    }

    const nowIso = new Date().toISOString();
    localStorage.setItem("driveUltimoBackup", nowIso);
    localStorage.setItem("driveEsCifrado", esCifrado ? "true" : "false");
    localStorage.setItem("driveUltimoChecksum", datosConsolidados.checksum || plainHash || "");
    if (dataFingerprint) localStorage.setItem("driveUltimoDataHash", dataFingerprint);
    localStorage.setItem("driveUltimoSize", String(blob.size));

    window.driveBackupPendiente = false;
    driveCambioUsuarioPendiente = false;
    driveConflictoPendienteFecha = null;
    renderDriveEstado(false);

    subirSnapshotDiarioDrive(json).catch(e => console.warn("Snapshot bg:", e));

    if (manual) {
      toast(
        idioma === "es"
          ? "☁️ Sincronizado en Google Drive (SHA-256 Verificado)"
          : "☁️ Synced to Google Drive (SHA-256 Verified)",
        "success"
      );
    } else if (porCambioUsuario && Date.now() - _ultimoToastAutoSyncTs > 15000) {
      _ultimoToastAutoSyncTs = Date.now();
      toast(
        idioma === "es"
          ? "☁️ Respaldo automático guardado en Google Drive"
          : "☁️ Auto-backup saved to Google Drive",
        "success"
      );
    }
    return true;

  } catch (e) {
    console.error("Error subiendo backup Drive:", e);
    window.driveBackupPendiente = true;
    renderDriveEstado(false);
    if (manual) {
      toast(
        idioma === "es"
          ? "Error al guardar en Google Drive. Se reintentará automáticamente."
          : "Error saving to Google Drive. Will retry automatically.",
        "error"
      );
    }
    return false;
  } finally {
    driveSubiendoAhora = false;
    if (driveSyncEnCola) {
      const eraManual = driveSyncManualEnCola;
      const eraUsuario = driveSyncUsuarioEnCola;
      driveSyncEnCola = false;
      driveSyncManualEnCola = false;
      driveSyncUsuarioEnCola = false;
      if (driveSyncDebounceTimer) clearTimeout(driveSyncDebounceTimer);
      driveSyncDebounceTimer = setTimeout(() => {
        driveSyncDebounceTimer = null;
        subirBackupDrive(eraManual, eraUsuario).catch(err => console.warn("Queued sync Drive:", err));
      }, 850);
    }
  }
}

async function subirSnapshotDiarioDrive(jsonContent) {
  if (!driveAccessToken || !esTokenDriveVigente()) return;
  const hoyStr = new Date().toISOString().split("T")[0];
  const snapName = `novyra_snap_${hoyStr}.json`;
  const yaExiste = Array.isArray(driveSnapshotsList) && driveSnapshotsList.some(f => f.name === snapName);
  if (yaExiste) return;

  try {
    const resSnap = await ejecutarSubidaMultipartPOST(jsonContent, snapName);
    if (!resSnap.ok) return;

    const listRes = await fetch(
      `https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=name contains 'novyra_'&fields=files(id,name,modifiedTime,size)&orderBy=modifiedTime desc`,
      { headers: { Authorization: `Bearer ${driveAccessToken}` } }
    );
    if (listRes.ok) {
      const listData = await listRes.json();
      if (listData && Array.isArray(listData.files)) {
        driveSnapshotsList = listData.files;
        renderDriveEstado(false);
      }
    }

    // Política de retención de máximo 7 snapshots diarios
    const snaps = driveSnapshotsList.filter(f => f.name && f.name.startsWith("novyra_snap_"));
    if (snaps.length > 7) {
      const aEliminar = snaps.slice(7);
      for (const viejo of aEliminar) {
        try {
          await fetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(viejo.id)}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${driveAccessToken}` }
          });
        } catch (errDel) {
          console.warn("No se pudo eliminar snapshot antiguo:", errDel);
        }
      }
    }
  } catch (e) {
    console.warn("Snapshot diario omitido:", e);
  }
}

function pedirPinDescifradoNube(esReintento = false) {
  return new Promise((resolve) => {
    let modal = document.getElementById("modalPinDescifradoNube");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "modalPinDescifradoNube";
      modal.style.cssText = "position:fixed;inset:0;background:rgba(5,7,11,0.85);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);z-index:99999;display:flex;align-items:center;justify-content:center;padding:20px;";
      document.body.appendChild(modal);
    }

    const es = typeof idioma === "undefined" || idioma === "es";

    modal.innerHTML = `
      <div style="background:var(--card);border:1px solid var(--border2);border-radius:24px;padding:26px 22px;width:100%;max-width:368px;box-shadow:0 24px 56px rgba(0,0,0,0.6);text-align:center;color:var(--text);font-family:inherit;">
        <div style="width:52px;height:52px;margin:0 auto 14px;border-radius:16px;background:rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.32);color:var(--verde);display:flex;align-items:center;justify-content:center;">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
        </div>
        <div style="font-size:17px;font-weight:800;color:var(--text);margin-bottom:6px;">
          ${es ? "Respaldo Cifrado E2E" : "E2E Encrypted Cloud Backup"}
        </div>
        <div style="font-size:12.5px;color:var(--muted);line-height:1.5;margin-bottom:16px;">
          ${es
            ? "Esta copia está protegida con AES-256. Ingresa tu <strong>PIN de 4 dígitos</strong> o tu <strong>Clave Maestra de 8 dígitos</strong>:"
            : "Protected with AES-256. Enter your <strong>4-digit PIN</strong> or <strong>8-digit Master Key</strong>:"}
        </div>
        <input type="password" id="inputPinNube" inputmode="numeric" maxlength="11" placeholder="••••"
          style="width:100%;text-align:center;font-size:24px;font-weight:800;letter-spacing:5px;padding:12px;border-radius:14px;background:var(--input);border:1px solid ${esReintento ? '#ef4444' : 'var(--border2)'};color:var(--verde);outline:none;margin:0 0 8px;box-sizing:border-box;">
        ${esReintento ? `<div style="color:#ef4444;font-size:11.5px;font-weight:700;margin-bottom:10px;">${es ? "PIN o Clave incorrecta, verifica e intenta de nuevo" : "Incorrect PIN or Key, try again"}</div>` : ""}
        <div style="display:flex;gap:10px;margin-top:12px;">
          <button type="button" id="btnPinNubeCancel" class="btn-gris" style="flex:1;padding:12px;font-size:13px;border-radius:12px;margin:0;">
            ${es ? "Cancelar" : "Cancel"}
          </button>
          <button type="button" id="btnPinNubeOk" style="flex:1;padding:12px;font-size:13px;border-radius:12px;font-weight:800;margin:0;background:linear-gradient(135deg,#22c55e,#16a34a);color:#022c16;border:none;">
            ${es ? "Descifrar" : "Decrypt"}
          </button>
        </div>
      </div>
    `;

    modal.style.display = "flex";
    const input = document.getElementById("inputPinNube");
    const btnOk = document.getElementById("btnPinNubeOk");
    const btnCancel = document.getElementById("btnPinNubeCancel");

    setTimeout(() => { if (input) input.focus(); }, 120);

    const cerrarYResolver = (valor) => {
      modal.style.display = "none";
      resolve(valor);
    };

    if (btnOk && input) {
      btnOk.onclick = () => {
        const v = input.value.trim();
        if (v) cerrarYResolver(v);
        else input.focus();
      };
      input.onkeydown = (e) => {
        if (e.key === "Enter") {
          const v = input.value.trim();
          if (v) cerrarYResolver(v);
        }
      };
    }
    if (btnCancel) {
      btnCancel.onclick = () => cerrarYResolver(null);
    }
  });
}

function esPayloadNovyraValido(d) {
  if (!d || typeof d !== "object") return false;
  const target = d.data || d.payload || d.backup || d;

  if (Array.isArray(target.gastos) && target.gastos.length > 0) return true;
  if (Array.isArray(d.gastos) && d.gastos.length > 0) return true;
  if (Array.isArray(target.cuentas) && target.cuentas.length > 0) return true;
  if (Array.isArray(d.cuentas) && d.cuentas.length > 0) return true;

  if (target.perfilesFull && typeof target.perfilesFull === "object") {
    const pfKeys = Object.keys(target.perfilesFull);
    if (pfKeys.some(k => k === "gastos" || k === "cuentas" || k.startsWith("novyra_") || k === "categorias" || k.includes("gastos"))) {
      return true;
    }
  }
  if (d.perfilesFull && typeof d.perfilesFull === "object") {
    const pfKeys = Object.keys(d.perfilesFull);
    if (pfKeys.some(k => k === "gastos" || k === "cuentas" || k.startsWith("novyra_") || k === "categorias" || k.includes("gastos"))) {
      return true;
    }
  }

  const keys = Object.keys(target);
  const llavesNovyra = ["gastos", "categorias", "presupuesto", "cuentas", "recurrentes", "perfiles", "perfilesFull", "meta", "metas", "novyra_native_notif_queue"];
  if (keys.some(k => llavesNovyra.includes(k) || k.startsWith("novyra_"))) {
    return true;
  }

  return false;
}

async function intentarDescifrarConCredencial(credencialRaw, encPayload, datosEnvelope) {
  if (!credencialRaw || typeof derivarClave !== "function" || typeof descifrar !== "function") return null;
  const limpiaDigitos = credencialRaw.replace(/[\s\-]/g, "");
  const candidatosSalt = [];

  const saltEnvelope = datosEnvelope && (datosEnvelope.pinSalt || datosEnvelope.salt);
  const saltLocal = localStorage.getItem("pinSalt");
  if (saltEnvelope) candidatosSalt.push(saltEnvelope);
  if (saltLocal && saltLocal !== saltEnvelope) candidatosSalt.push(saltLocal);

  // 1. Si el usuario ingresó su Clave Maestra de 8 dígitos y existe pinWrappedByMaster en el sobre o localStorage
  const wrappedPin = (datosEnvelope && datosEnvelope.wrappedPin) || localStorage.getItem("pinWrappedByMaster");
  if (limpiaDigitos.length === 8 && wrappedPin) {
    for (const s of candidatosSalt) {
      try {
        const mkKey = await derivarClave(limpiaDigitos, s);
        const pinRecuperado = await descifrar(wrappedPin, mkKey);
        if (pinRecuperado) {
          const kReal = await derivarClave(pinRecuperado, s);
          const jsonDec = await descifrar(encPayload, kReal);
          if (jsonDec) return { json: jsonDec, key: kReal };
        }
      } catch (eMk) {}
    }
  }

  // 2. Intentar directamente con cada salt disponible (soporta PIN de 4 dígitos en cualquier dispositivo nuevo o actual)
  for (const s of candidatosSalt) {
    for (const intentoPin of [credencialRaw, limpiaDigitos]) {
      try {
        const k = await derivarClave(intentoPin, s);
        const jsonDec = await descifrar(encPayload, k);
        if (jsonDec) return { json: jsonDec, key: k };
      } catch (eSalt) {}
    }
  }

  // 3. Fallback legacy (derivación con hash del propio PIN cuando salt era nulo)
  try {
    const kLegacy = await derivarClave(limpiaDigitos || credencialRaw, null);
    const jsonDec = await descifrar(encPayload, kLegacy);
    if (jsonDec) return { json: jsonDec, key: kLegacy };
  } catch (eLeg) {}

  return null;
}

async function restaurarDesdeDrive(specificFileId = null, autoConfirm = false, modoFusion = false) {
  if (!esTokenDriveVigente()) {
    await manejarTokenExpirado(true);
    return false;
  }

  let fileIdToUse = specificFileId || driveFileId;
  if (!fileIdToUse && Array.isArray(driveSnapshotsList) && driveSnapshotsList.length > 0) {
    const conDatos = driveSnapshotsList.find(f => f.size && parseInt(f.size, 10) > 2048);
    fileIdToUse = conDatos ? conDatos.id : driveSnapshotsList[0].id;
  }

  if (!fileIdToUse || fileIdToUse === "undefined") {
    toast(idioma === "es" ? "No hay backup disponible en Google Drive" : "No backup found in Drive", "warn");
    return false;
  }

  if (!autoConfirm && !modoFusion) {
    if (!confirm(idioma === "es"
      ? "¿Restaurar desde Google Drive? Se reemplazarán los datos actuales con la copia de la nube."
      : "Restore from Google Drive? Current data will be replaced.")) return false;
  }

  // ── Instantánea de seguridad en memoria (Rollback Atómico) ──
  const rollbackMemoria = {
    gastos: typeof gastos !== "undefined" ? JSON.parse(JSON.stringify(gastos)) : [],
    categorias: typeof categorias !== "undefined" ? JSON.parse(JSON.stringify(categorias)) : [],
    presupuesto: typeof presupuesto !== "undefined" ? JSON.parse(JSON.stringify(presupuesto)) : {},
    recurrentes: typeof recurrentes !== "undefined" ? JSON.parse(JSON.stringify(recurrentes)) : [],
    meta: typeof meta !== "undefined" ? JSON.parse(JSON.stringify(meta)) : {},
    deudas: typeof deudas !== "undefined" ? JSON.parse(JSON.stringify(deudas)) : [],
    metas: typeof metas !== "undefined" ? JSON.parse(JSON.stringify(metas)) : [],
    cuentas: typeof cuentas !== "undefined" ? JSON.parse(JSON.stringify(cuentas)) : [],
    recordatoriosCal: typeof recordatoriosCal !== "undefined" ? JSON.parse(JSON.stringify(recordatoriosCal)) : {}
  };
  const rollbackStorage = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (!esClaveSensibleExcluida(k)) {
      rollbackStorage[k] = localStorage.getItem(k);
    }
  }

  const ejecutarRollback = () => {
    try {
      if (typeof gastos !== "undefined") gastos = rollbackMemoria.gastos;
      if (typeof categorias !== "undefined") categorias = rollbackMemoria.categorias;
      if (typeof presupuesto !== "undefined") presupuesto = rollbackMemoria.presupuesto;
      if (typeof recurrentes !== "undefined") recurrentes = rollbackMemoria.recurrentes;
      if (typeof meta !== "undefined") meta = rollbackMemoria.meta;
      if (typeof deudas !== "undefined") deudas = rollbackMemoria.deudas;
      if (typeof metas !== "undefined") metas = rollbackMemoria.metas;
      if (typeof cuentas !== "undefined") cuentas = rollbackMemoria.cuentas;
      if (typeof recordatoriosCal !== "undefined") recordatoriosCal = rollbackMemoria.recordatoriosCal;
      Object.keys(rollbackStorage).forEach(k => localStorage.setItem(k, rollbackStorage[k]));
      if (typeof guardarDatosPerfil === "function") guardarDatosPerfil();
      if (typeof mostrar === "function") mostrar();
    } catch (eRoll) { console.error("Error ejecutando rollback:", eRoll); }
  };

  try {
    toast(idioma === "es" ? "Descargando copia desde Google Drive..." : "Downloading backup from Drive...", "info");
    const res = await fetch(
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileIdToUse)}?alt=media`,
      { headers: { Authorization: `Bearer ${driveAccessToken}` } }
    );
    if (res.status === 401) {
      await manejarTokenExpirado(true);
      return false;
    }
    if (!res.ok) {
      throw new Error(`HTTP Error descargando de Drive: ${res.status}`);
    }

    const rawText = await res.text();
    let datos = null;
    try {
      datos = JSON.parse(rawText);
    } catch (eParse) {
      if (rawText.includes(":") && rawText.length > 30) {
        datos = { cifradoE2E: true, contenido: rawText.trim() };
      } else {
        throw new Error("El archivo descargado no tiene formato JSON válido.");
      }
    }

    // ── PASO B: Descifrado E2E Multi-Dispositivo (PIN 4 dígitos o Clave Maestra 8 dígitos) ──
    const esCifrado = !!(datos.cifradoE2E || datos.encrypted || (datos.contenido && typeof datos.contenido === "string" && datos.contenido.includes(":")));
    if (esCifrado) {
      const encPayload = datos.contenido || datos.data;
      let jsonDecrypted = null;

      if (typeof _aesKey !== "undefined" && _aesKey) {
        try {
          jsonDecrypted = await descifrar(encPayload, _aesKey);
        } catch (eMem) {
          console.warn("Clave actual en RAM difiere del backup en nube; solicitando credencial...");
        }
      }

      if (!jsonDecrypted) {
        let intentos = 0;
        while (!jsonDecrypted && intentos < 3) {
          intentos++;
          const pinIngresado = await pedirPinDescifradoNube(intentos > 1);
          if (!pinIngresado) {
            toast(idioma === "es" ? "Restauración cancelada" : "Restore cancelled", "warn");
            return false;
          }

          const resultadoDec = await intentarDescifrarConCredencial(pinIngresado, encPayload, datos);
          if (resultadoDec && resultadoDec.json) {
            jsonDecrypted = resultadoDec.json;
            _aesKey = resultadoDec.key;
            break;
          }

          toast(idioma === "es" ? `Credencial incorrecta (${intentos}/3)` : `Incorrect PIN/Key (${intentos}/3)`, "error");
        }

        if (!jsonDecrypted) {
          toast(idioma === "es" ? "No se pudo descifrar la copia de seguridad 🔒" : "Unable to decrypt cloud backup 🔒", "error");
          return false;
        }
      }

      try {
        datos = JSON.parse(jsonDecrypted);
      } catch (errJson) {
        console.error("Error parseando contenido descifrado:", errJson);
        toast(idioma === "es" ? "⚠️ Error procesando el contenido descifrado" : "⚠️ Error processing decrypted data", "error");
        return false;
      }
    }

    // ── PASO C: Verificación de Integridad SHA-256 Resiliente ──
    let integridadEstricta = false;
    if (datos.checksum && typeof validarIntegridadPayload === "function") {
      try {
        integridadEstricta = await validarIntegridadPayload(datos, datos.checksum);
        if (!integridadEstricta && typeof datos === "object") {
          const clon = { ...datos };
          delete clon.checksum;
          const hashSinChecksum = await calcularChecksumSHA256(clon);
          if (hashSinChecksum === datos.checksum) {
            integridadEstricta = true;
          }
        }
      } catch (eChk) {
        console.warn("Validación estricta de checksum:", eChk);
      }
    }

    if (!integridadEstricta && datos.checksum) {
      if (!esPayloadNovyraValido(datos)) {
        toast(idioma === "es" ? "⚠️ Error de integridad: Copia corrupta o irreconocible." : "⚠️ Integrity check failed: Corrupt backup.", "error");
        return false;
      }
    }

    // ── PASO D: Restauración Multi-Perfil Segura (Respeta claveP y perfilesFull) ──
    let payload = datos;
    if (datos.payload && typeof datos.payload === "object") payload = datos.payload;
    else if (datos.data && typeof datos.data === "object") payload = datos.data;
    else if (datos.backup && typeof datos.backup === "object") payload = datos.backup;

    if (!modoFusion && payload.perfilesFull && typeof payload.perfilesFull === "object") {
      Object.keys(payload.perfilesFull).forEach(k => {
        if (!esClaveSensibleExcluida(k)) {
          const val = payload.perfilesFull[k];
          localStorage.setItem(k, typeof val === "string" ? val : JSON.stringify(val));
        }
      });
    }

    const metaIgnore = ["version", "checksum", "plainChecksum", "exportFecha", "cifradoE2E", "contenido", "pinSalt", "wrappedPin", "perfilesFull", "type", "data", "payload", "gastos", "categorias", "cuentas", "presupuesto", "recurrentes", "meta", "deudas", "metas", "recordatoriosCal"];
    if (!modoFusion) {
      Object.keys(payload).forEach(k => {
        if (!metaIgnore.includes(k) && !esClaveSensibleExcluida(k)) {
          const val = payload[k];
          if (typeof val === "object" && val !== null) {
            localStorage.setItem(k, JSON.stringify(val));
          } else if (typeof val !== "undefined") {
            localStorage.setItem(k, String(val));
          }
        }
      });
    }

    const kGastos = typeof claveP === "function" ? claveP("gastos") : "gastos";
    const kCats = typeof claveP === "function" ? claveP("categorias") : "categorias";
    const kCuentas = typeof claveP === "function" ? claveP("cuentas") : "novyra_cuentas";

    let cloudGastos = [];
    if (Array.isArray(payload.gastos)) {
      cloudGastos = payload.gastos;
    } else {
      try {
        const gLocal = localStorage.getItem(kGastos) || localStorage.getItem("gastos");
        if (gLocal) cloudGastos = JSON.parse(gLocal);
      } catch (e) {}
    }

    if (modoFusion) {
      const idMap = new Set((typeof gastos !== "undefined" && Array.isArray(gastos) ? gastos : []).map(g => String(g.id)));
      let agregados = 0;
      if (typeof window.gastos === "undefined" || !Array.isArray(window.gastos)) window.gastos = [];
      cloudGastos.forEach(cg => {
        if (!idMap.has(String(cg.id))) {
          window.gastos.push(cg);
          idMap.add(String(cg.id));
          agregados++;
        }
      });

      window.gastos.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
      localStorage.setItem(kGastos, JSON.stringify(window.gastos));
      if (typeof gastos !== "undefined") gastos = window.gastos;

      let cloudCats = payload.categorias;
      if (Array.isArray(cloudCats)) {
        if (typeof window.categorias === "undefined" || !Array.isArray(window.categorias)) window.categorias = [];
        cloudCats.forEach(cat => {
          if (!window.categorias.includes(cat)) window.categorias.push(cat);
        });
        localStorage.setItem(kCats, JSON.stringify(window.categorias));
        if (typeof categorias !== "undefined") categorias = window.categorias;
      }

      driveConflictoPendienteFecha = null;
      if (typeof guardarDatosPerfil === "function") guardarDatosPerfil();
      if (typeof cargarCategorias === "function") cargarCategorias();
      if (typeof renderRec === "function") renderRec();
      if (typeof rellenarFiltros === "function") rellenarFiltros();
      if (typeof mostrar === "function") mostrar();
      if (typeof renderDeudas === "function") renderDeudas();
      if (typeof renderMetas === "function") renderMetas();
      if (typeof renderCuentas === "function") renderCuentas();
      if (typeof sincronizarWidget === "function") sincronizarWidget();

      toast(idioma === "es" ? `🔀 Datos fusionados exitosamente (+${agregados} nuevos)` : `🔀 Merged successfully (+${agregados} new)`, "success");
      await subirBackupDrive(true);
      return true;
    }

    // MODO REEMPLAZO COMPLETO
    const tienePerfilesFull = !!(payload.perfilesFull && typeof payload.perfilesFull === "object");

    if (!tienePerfilesFull) {
      if (Array.isArray(cloudGastos)) {
        localStorage.setItem(kGastos, JSON.stringify(cloudGastos));
      }
      if (Array.isArray(payload.categorias)) {
        localStorage.setItem(kCats, JSON.stringify(payload.categorias));
      }
      if (Array.isArray(payload.cuentas)) {
        localStorage.setItem(kCuentas, JSON.stringify(payload.cuentas));
      }
    }

    const fechaBackup = payload.exportFecha || datos.exportFecha || new Date().toISOString();
    localStorage.setItem("driveUltimoBackup", fechaBackup);
    if (datos.checksum) localStorage.setItem("driveUltimoChecksum", datos.checksum);
    window.driveBackupPendiente = false;
    driveConflictoPendienteFecha = null;

    if (typeof cargarDatosPerfil === "function") cargarDatosPerfil();
    if (!tienePerfilesFull) {
      if (payload.presupuesto && typeof presupuesto !== "undefined") presupuesto = payload.presupuesto;
      if (payload.recurrentes && typeof recurrentes !== "undefined") recurrentes = payload.recurrentes;
      if (payload.meta && typeof meta !== "undefined") meta = payload.meta;
      if (payload.recordatoriosCal && typeof recordatoriosCal !== "undefined") recordatoriosCal = payload.recordatoriosCal;
      if (typeof guardarDatosPerfil === "function") guardarDatosPerfil();
    }

    if (typeof cargarCategorias === "function") cargarCategorias();
    if (typeof renderRec === "function") renderRec();
    if (typeof rellenarFiltros === "function") rellenarFiltros();
    if (typeof mostrar === "function") mostrar();
    if (typeof renderDeudas === "function") renderDeudas();
    if (typeof renderMetas === "function") renderMetas();
    if (typeof renderCuentas === "function") renderCuentas();
    if (typeof sincronizarWidget === "function") sincronizarWidget();
    renderDriveEstado();

    const cantFinal = (typeof gastos !== "undefined" && Array.isArray(gastos)) ? gastos.length : (Array.isArray(cloudGastos) ? cloudGastos.length : 0);
    toast(idioma === "es"
      ? `✅ Restaurado con éxito: ${cantFinal} gastos recuperados`
      : `✅ Restored successfully: ${cantFinal} expenses recovered`, "success");

    setTimeout(() => {
      window.location.reload();
    }, 700);

    return true;

  } catch (e) {
    console.error("Error restaurando desde Drive:", e);
    ejecutarRollback();
    toast(idioma === "es" ? "Error al restaurar: Estado protegido con Rollback seguro 🛡️" : "Restore failed: Safe rollback executed 🛡️", "error");
    return false;
  }
}

async function verificarIntegridadNube() {
  if (!esTokenDriveVigente()) {
    await manejarTokenExpirado(true);
    return;
  }
  if (!driveFileId || driveFileId === "undefined") {
    toast(idioma === "es" ? "No hay archivo en la nube para verificar" : "No cloud backup to verify", "warn");
    return;
  }
  toast(idioma === "es" ? "Comprobando integridad SHA-256 en Google Drive..." : "Checking SHA-256 cloud integrity...", "info");
  try {
    const res = await fetch(
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(driveFileId)}?alt=media`,
      { headers: { Authorization: `Bearer ${driveAccessToken}` } }
    );
    if (res.status === 401) {
      await manejarTokenExpirado(true);
      return;
    }
    if (!res.ok) throw new Error("Fetch error: " + res.status);
    const datos = await res.json();
    let esValido = false;
    if (datos.checksum && typeof validarIntegridadPayload === "function") {
      const payload = datos.cifradoE2E ? datos.contenido : datos;
      esValido = await validarIntegridadPayload(payload, datos.checksum);
      if (!esValido && !datos.cifradoE2E && typeof datos === "object") {
        const clon = { ...datos };
        delete clon.checksum;
        const h = await calcularChecksumSHA256(clon);
        if (h === datos.checksum) esValido = true;
      }
    }
    if (esValido || esPayloadNovyraValido(datos)) {
      toast(idioma === "es" ? "✅ Integridad SHA-256 verificada: Respaldo íntegro y recuperable" : "✅ SHA-256 verified: Cloud backup healthy and recoverable", "success");
    } else {
      toast(idioma === "es" ? "⚠️ Alerta: Discrepancia de Checksum en la nube" : "⚠️ Warning: Cloud Checksum Mismatch", "error");
    }
  } catch (e) {
    console.error("Error verificando integridad:", e);
    toast(idioma === "es" ? "Error al verificar la nube ❌" : "Error verifying cloud ❌", "error");
  }
}

function renderDriveEstado(subiendo = false) {
  const cont = document.getElementById("driveEstadoContenido");
  const botones = document.getElementById("driveBotonesContenido");
  if (!cont || !botones) return;

  const es = typeof idioma === "undefined" || idioma === "es";
  const conectado = localStorage.getItem("driveConectado") === "true";
  const tokenOk = esTokenDriveVigente();
  const ultimoStr = localStorage.getItem("driveUltimoBackup");
  const esCifrado = localStorage.getItem("driveEsCifrado") === "true" || (typeof pinActivo === "function" && pinActivo());
  const ultimoChecksum = localStorage.getItem("driveUltimoChecksum");
  const ultimoSize = localStorage.getItem("driveUltimoSize");
  const sizeFmt = ultimoSize ? Math.max(1, Math.round(parseInt(ultimoSize, 10) / 1024)) + " KB" : "";
  const ultimo = ultimoStr
    ? new Date(ultimoStr).toLocaleString(typeof T === "function" ? T("locale") : "es-CO", {
      day: "numeric", month: "short",
      hour: "2-digit", minute: "2-digit"
    })
    : null;

  if (conectado) {
    let estadoTexto = "";
    let dotClass = "verde";

    if (subiendo) {
      estadoTexto = es ? "Sincronizando cambios con Google Drive..." : "Syncing changes with Google Drive...";
      dotClass = "azul";
    } else if (!tokenOk) {
      estadoTexto = window.driveBackupPendiente
        ? (es ? "Cambio pendiente · Toca Sincronizar para renovar sesión" : "Pending sync · Tap Sync to refresh session")
        : (es ? "Sesión en reposo · Se renovará al sincronizar" : "Session idle · Tap Sync to refresh");
      dotClass = "gris";
    } else if (window.driveBackupPendiente) {
      estadoTexto = (typeof pinActivo === "function" && pinActivo() && (typeof _aesKey === "undefined" || !_aesKey))
        ? (es ? "En espera de desbloqueo PIN para cifrar E2E" : "Waiting for PIN unlock to encrypt E2E")
        : (es ? "Cambios pendientes en cola de subida..." : "Pending changes queued...");
      dotClass = "azul";
    } else if (ultimo) {
      estadoTexto = es ? `Último respaldo: ${ultimo} · Auto-sync activo` : `Last backup: ${ultimo} · Auto-sync active`;
      dotClass = "verde";
    } else if (nubeTieneRespaldoReal() || (driveSnapshotsList && driveSnapshotsList.length > 0)) {
      estadoTexto = es ? "Conectado · Copias disponibles en tu bóveda Drive" : "Connected · Cloud backups available";
      dotClass = "verde";
    } else {
      estadoTexto = es ? "Conectado · Listo para primer respaldo" : "Connected · Ready for first backup";
      dotClass = "verde";
    }

    let badgeCifrado = esCifrado
      ? `<span style="font-size:10.5px;color:var(--verde);background:rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.28);padding:2px 7px;border-radius:8px;font-weight:700;">AES-256 E2E</span>`
      : `<span style="font-size:10.5px;color:var(--muted);background:var(--card2);border:1px solid var(--border);padding:2px 7px;border-radius:8px;font-weight:600;">Cloud TLS</span>`;
    let badgeSHA = ultimoChecksum
      ? `<span style="font-size:10.5px;color:#38bdf8;background:rgba(56,189,248,0.12);border:1px solid rgba(56,189,248,0.28);padding:2px 7px;border-radius:8px;font-weight:700;">SHA-256</span>`
      : "";
    let badgeSize = sizeFmt
      ? `<span style="font-size:10.5px;color:var(--muted);background:var(--card2);border:1px solid var(--border);padding:2px 7px;border-radius:8px;font-weight:600;">${sizeFmt}</span>`
      : "";

    let bannerConflictoHTML = driveConflictoPendienteFecha
      ? construirHTMLBannerConflicto(driveConflictoPendienteFecha)
      : "";

    let snapsHTML = "";
    if (driveSnapshotsList && driveSnapshotsList.length > 0) {
      snapsHTML = `
        <div style="margin-top:10px;padding-top:10px;border-top:1px solid var(--border);">
          <div style="font-size:11.5px;font-weight:700;color:var(--text);margin-bottom:6px;">${es ? "Puntos de Restauración" : "Cloud Restore Points"} (${driveSnapshotsList.length})</div>
          <div style="display:flex;flex-direction:column;gap:6px;max-height:140px;overflow-y:auto;">
            ${driveSnapshotsList.slice(0, 5).map(f => {
              const dFmt = new Date(f.modifiedTime).toLocaleString(typeof T === "function" ? T("locale") : "es-CO", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
              const sizeKb = f.size ? Math.max(1, Math.round(f.size / 1024)) + " KB" : "";
              const esPrincipal = f.name === DRIVE_FILE_NAME;
              return `
                <div style="display:flex;align-items:center;justify-content:space-between;background:var(--card2);border:1px solid var(--border);padding:7px 10px;border-radius:10px;font-size:11px;">
                  <div style="min-width:0;">
                    <span style="color:var(--text);font-weight:700;">${esPrincipal ? (es ? "Principal" : "Main") : (es ? "Snapshot" : "Snap")} · ${dFmt}</span>
                    <span style="color:var(--hint);margin-left:6px;">${sizeKb}</span>
                  </div>
                  <button type="button" onclick="restaurarDesdeDrive('${f.id}')" class="btn-sm btn-gris" style="width:auto !important;font-size:10.5px;padding:4px 9px;margin:0;">
                    ${es ? "Restaurar" : "Restore"}
                  </button>
                </div>`;
            }).join("")}
          </div>
        </div>`;
    }

    const emailAnclado = obtenerEmailCuentaAnclada();
    const avatarUrl = (localStorage.getItem("driveUserPicture") || "").trim();
    const pillCuentaAnclada = emailAnclado
      ? `<div style="margin-top:5px;display:inline-flex;align-items:center;gap:5px;font-size:11px;color:#38bdf8;background:rgba(56,189,248,0.1);border:1px solid rgba(56,189,248,0.24);padding:2px 8px;border-radius:999px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
           <span>📌</span>
           <span style="overflow:hidden;text-overflow:ellipsis;">${es ? "Anclada:" : "Anchored:"} <strong>${emailAnclado}</strong></span>
         </div>`
      : `<div style="margin-top:5px;font-size:10.5px;color:#f59e0b;">
           ${es ? "💡 Toca sincronizar 1 vez para dejar tu correo Google anclado permanentemente" : "💡 Tap sync once to permanently anchor your Google account"}
         </div>`;

    cont.innerHTML = `
      ${bannerConflictoHTML}
      <div class="drive-estado">
        <div class="drive-avatar" style="color:#38bdf8;overflow:hidden;">
          ${avatarUrl
            ? `<img src="${avatarUrl}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:inherit;" onerror="this.style.display='none'">`
            : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>`}
        </div>
        <div class="drive-info" style="min-width:0;flex:1;">
          <div class="drive-nombre" style="display:flex;align-items:center;flex-wrap:wrap;gap:5px;">
            <span>Google Drive Vault</span> ${badgeCifrado} ${badgeSHA} ${badgeSize}
          </div>
          <div class="drive-sub">${estadoTexto}</div>
          ${pillCuentaAnclada}
        </div>
        <div class="drive-dot ${dotClass}"></div>
      </div>
      ${snapsHTML}`;

    const labelSubir = subiendo
      ? (es ? "Sincronizando..." : "Syncing...")
      : (!tokenOk && !emailAnclado)
        ? (es ? "Anclar cuenta y sincronizar ahora" : "Anchor account & sync now")
        : (es ? "Sincronizar respaldo ahora" : "Sync backup now");

    botones.innerHTML = `
      <button type="button" onclick="subirBackupDrive(true)" class="btn-azul" style="font-size:12.5px;margin-bottom:8px;" ${subiendo ? "disabled" : ""}>
        ${labelSubir}
      </button>
      <div class="settings-grid-2" style="margin-bottom:8px;">
        <button type="button" onclick="verificarIntegridadNube()" class="btn-gris settings-action-btn" style="font-size:12px;">
          ${es ? "Verificar SHA-256" : "Verify SHA-256"}
        </button>
        <button type="button" onclick="restaurarDesdeDrive()" class="btn-gris settings-action-btn" style="font-size:12px;">
          ${es ? "Restaurar copia" : "Restore backup"}
        </button>
      </div>
      <div class="settings-grid-2">
        <button type="button" onclick="cambiarCuentaDrive()" class="btn-gris settings-action-btn" style="font-size:11.5px;">
          ${es ? "Cambiar cuenta" : "Switch account"}
        </button>
        <button type="button" onclick="desconectarDrive()" class="btn-peligro settings-action-btn" style="font-size:11.5px;margin-top:0;">
          ${es ? "Desconectar" : "Disconnect"}
        </button>
      </div>`;
  } else {
    cont.innerHTML = `
      <div class="drive-estado">
        <div class="drive-avatar" style="color:var(--muted);">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>
        </div>
        <div class="drive-info">
          <div class="drive-nombre">Google Drive Cloud Vault</div>
          <div class="drive-sub">${es
            ? "Sincronización automática privada en segundo plano"
            : "Private automated background cloud backup"}</div>
        </div>
        <div class="drive-dot gris"></div>
      </div>
      <div class="info-box" style="margin-bottom:10px;">
        ${es
          ? "Tus finanzas se respaldan en tu carpeta privada oculta de Google Drive (<code>appDataFolder</code>) con <strong>Cifrado E2E AES-256</strong> y 7 puntos de restauración diarios."
          : "Your finances are backed up to your private hidden Google Drive folder with <strong>AES-256 E2E Encryption</strong> and 7 daily restore points."}
      </div>`;

    botones.innerHTML = `
      <button type="button" onclick="conectarDrive()" class="btn-google" style="font-size:13px;margin-top:0;">
        <img src="https://www.google.com/favicon.ico" width="16" height="16" alt="">
        <span>${es ? "Conectar con Google Drive" : "Connect with Google Drive"}</span>
      </button>`;
  }
}

async function conectarDrive(promptOverride = null, forzarSelectorCuenta = false) {
  const yaEstabaConectado = localStorage.getItem("driveConectado") === "true";
  const emailAnclado = forzarSelectorCuenta ? "" : obtenerEmailCuentaAnclada();

  // REGLA DE ORO: Si ya existe cuenta anclada y NO se pidió explícitamente "Cambiar cuenta",
  // JAMÁS enviar prompt="select_account". Se usa login_hint + prompt="none" (o sin prompt en fallback manual).
  let promptMode = "";
  if (forzarSelectorCuenta) {
    promptMode = "select_account";
  } else if (promptOverride !== null) {
    promptMode = (promptOverride === "select_account" && emailAnclado) ? "" : promptOverride;
  } else if (emailAnclado) {
    promptMode = "none";
  } else {
    promptMode = yaEstabaConectado ? "" : "consent";
  }

  if (window.Capacitor?.isNativePlatform()) {
    const { Browser } = window.Capacitor.Plugins;
    const params = new URLSearchParams({
      client_id: DRIVE_CLIENT_ID,
      redirect_uri: "http://localhost/oauth2callback",
      response_type: "token",
      scope: DRIVE_SCOPES,
      include_granted_scopes: "true"
    });
    if (promptMode) {
      params.set("prompt", promptMode);
    }
    if (emailAnclado) {
      params.set("login_hint", emailAnclado);
    }
    await Browser.open({
      url: `https://accounts.google.com/o/oauth2/v2/auth?${params}`,
      windowName: "_self"
    });
  } else {
    if (!driveTokenClient) await inicializarDrive();
    if (driveTokenClient) {
      const reqOpts = { prompt: promptMode === "none" ? "" : promptMode };
      if (emailAnclado) reqOpts.hint = emailAnclado;
      driveTokenClient.requestAccessToken(reqOpts);
    }
  }
}

async function cambiarCuentaDrive() {
  const es = typeof idioma === "undefined" || idioma === "es";
  if (!confirm(es
    ? "¿Deseas cambiar la cuenta de Google vinculada a tus respaldos?"
    : "Do you want to switch the Google account linked to your backups?")) return;
  localStorage.removeItem("driveUserEmail");
  localStorage.removeItem("driveUserName");
  localStorage.removeItem("driveUserPicture");
  localStorage.removeItem("driveUserSub");
  driveAccessToken = null;
  localStorage.removeItem("driveAccessToken");
  localStorage.removeItem("driveTokenTime");
  await conectarDrive("select_account", true);
}
window.cambiarCuentaDrive = cambiarCuentaDrive;

let _reintentoManualConHintRealizado = false;

window.manejarDriveAccessToken = async function (fragment) {
  try {
    if (!fragment) return;
    const cleanFrag = fragment.startsWith("#") || fragment.startsWith("?") ? fragment.substring(1) : fragment;
    const params = new URLSearchParams(cleanFrag);
    const oauthErr = params.get("error");
    const token = params.get("access_token");
    const rToken = params.get("refresh_token");
    const expiresIn = params.get("expires_in");

    if (window.Capacitor?.Plugins?.Browser) {
      try { await window.Capacitor.Plugins.Browser.close(); } catch (e) {}
    }

    if (oauthErr) {
      const eraSilencioso = _autoRenovacionSilenciosaActiva;
      _autoRenovacionSilenciosaActiva = false;
      const emailAnclado = obtenerEmailCuentaAnclada();

      // NUNCA abrir "select_account" automáticamente durante auto-sync.
      // Solo si el usuario pulsó manualmente y prompt=none pidió confirmar cookie, reintentamos 1 vez con login_hint y SIN select_account.
      if (!eraSilencioso && !_reintentoManualConHintRealizado && emailAnclado &&
          (oauthErr === "interaction_required" || oauthErr === "login_required" || oauthErr === "consent_required")) {
        _reintentoManualConHintRealizado = true;
        await conectarDrive("", false);
        return;
      }
      _reintentoManualConHintRealizado = false;
      renderDriveEstado(false);
      return;
    }

    if (token) {
      _reintentoManualConHintRealizado = false;
      const eraAutoRenovacion = _autoRenovacionSilenciosaActiva;
      _autoRenovacionSilenciosaActiva = false;

      driveAccessToken = token;
      localStorage.setItem("driveAccessToken", token);
      localStorage.setItem("driveTokenTime", String(Date.now()));
      if (expiresIn) {
        localStorage.setItem("driveTokenExpiresIn", String(expiresIn));
      }
      localStorage.setItem("driveConectado", "true");
      if (rToken) {
        localStorage.setItem("driveRefreshToken", rToken);
      }

      // Anclar permanentemente el correo Google para futuras renovaciones 100% sin selector
      anclarIdentidadGoogleDrive(token).catch(() => {});

      if (!eraAutoRenovacion) {
        toast(idioma === "es" ? "☁️ Google Drive conectado y cuenta anclada" : "☁️ Google Drive connected & account anchored", "success");
      }

      const seRestauro = eraAutoRenovacion ? false : await buscarArchivoDrive();
      renderDriveEstado();
      iniciarAutoBackupDrive();

      if (!seRestauro && tieneDatosLocalesReales() && (window.driveBackupPendiente || driveCambioUsuarioPendiente || !nubeTieneRespaldoReal())) {
        await subirBackupDrive(!eraAutoRenovacion, true);
      }
    }
  } catch (e) {
    _autoRenovacionSilenciosaActiva = false;
    _reintentoManualConHintRealizado = false;
    console.error("Error procesando token de Drive:", e);
    toast(idioma === "es" ? "Error al procesar conexión con Drive" : "Error processing Drive connection", "error");
  }
};

function iniciarAutoBackupDrive() {
  if (driveBackupTimer) {
    clearInterval(driveBackupTimer);
    driveBackupTimer = null;
  }
  driveBackupTimer = setInterval(async () => {
    if (localStorage.getItem("driveConectado") === "true" && !driveSubiendoAhora) {
      await subirBackupDrive(false, false);
    }
  }, DRIVE_BACKUP_INTERVALO);
}

function detenerAutoBackupDrive() {
  if (driveBackupTimer) {
    clearInterval(driveBackupTimer);
    driveBackupTimer = null;
  }
  if (driveSyncDebounceTimer) {
    clearTimeout(driveSyncDebounceTimer);
    driveSyncDebounceTimer = null;
  }
}

async function manejarTokenExpirado(esManual = false, porCambioUsuario = false) {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    renderDriveEstado(false);
    return false;
  }

  const storedRefreshToken = localStorage.getItem("driveRefreshToken");

  // 1. Intento de refresco 100% silencioso en segundo plano vía HTTP POST si existe refresh_token
  if (storedRefreshToken) {
    try {
      const bodyParams = new URLSearchParams({
        client_id: DRIVE_CLIENT_ID,
        grant_type: "refresh_token",
        refresh_token: storedRefreshToken
      });

      const res = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: bodyParams
      });

      if (res.ok) {
        const data = await res.json();
        if (data && data.access_token) {
          driveAccessToken = data.access_token;
          localStorage.setItem("driveAccessToken", data.access_token);
          localStorage.setItem("driveTokenTime", String(Date.now()));
          if (data.expires_in) {
            localStorage.setItem("driveTokenExpiresIn", String(data.expires_in));
          }
          if (data.refresh_token) {
            localStorage.setItem("driveRefreshToken", data.refresh_token);
          }
          renderDriveEstado(false);
          if (window.driveBackupPendiente) {
            await subirBackupDrive(esManual, porCambioUsuario);
          }
          return true;
        }
      }
    } catch (e) {
      console.warn("Refresco silencioso OAuth no disponible:", e);
    }
  }

  // 2. Limpiar token caducado sin borrar driveConectado
  driveAccessToken = null;
  localStorage.removeItem("driveAccessToken");
  localStorage.removeItem("driveTokenTime");
  renderDriveEstado(false);

  // 3. Si es un timer pasivo en reposo (!esManual && !porCambioUsuario), NO interrumpir al usuario mientras navega
  if (!esManual && !porCambioUsuario) {
    return false;
  }

  // 4. Renovación con Cuenta Anclada (Cero menú "Elegir una cuenta")
  if (localStorage.getItem("driveConectado") === "true") {
    const emailAnclado = obtenerEmailCuentaAnclada();

    if (window.Capacitor?.isNativePlatform()) {
      if (esManual) {
        if (emailAnclado) {
          // Cuenta ya anclada: usar prompt=none + login_hint (jamás select_account)
          _reintentoManualConHintRealizado = false;
          await conectarDrive("none", false);
        } else {
          // Primera vez vinculando el correo anclado
          await conectarDrive("", false);
        }
      } else if (porCambioUsuario && emailAnclado && (Date.now() - _ultimoIntentoAutoOAuth > 90000)) {
        // Solo auto-renueva en segundo plano si ya existe correo anclado (garantiza 0 pantalla de elegir cuenta)
        _ultimoIntentoAutoOAuth = Date.now();
        _autoRenovacionSilenciosaActiva = true;
        await conectarDrive("none", false);
      } else if (porCambioUsuario && !emailAnclado) {
        // Si aún no ha anclado correo desde una versión previa, encolar sin interrumpir con el selector de cuentas
        window.driveBackupPendiente = true;
        driveCambioUsuarioPendiente = true;
      }
    } else {
      // Web / PWA: 1° Intentar renovación 100% invisible por iframe oculto si hay emailAnclado
      if (emailAnclado) {
        const iframeTok = await renovarTokenSilenciosoWebIframe(emailAnclado);
        if (iframeTok && iframeTok.access_token) {
          driveAccessToken = iframeTok.access_token;
          localStorage.setItem("driveAccessToken", iframeTok.access_token);
          localStorage.setItem("driveTokenTime", String(Date.now()));
          if (iframeTok.expires_in) {
            localStorage.setItem("driveTokenExpiresIn", String(iframeTok.expires_in));
          }
          renderDriveEstado(false);
          if (window.driveBackupPendiente) {
            await subirBackupDrive(esManual, porCambioUsuario);
          }
          return true;
        }
      }

      if (!driveTokenClient) await inicializarDrive();
      if (driveTokenClient) {
        const reqOpts = { prompt: "" };
        if (emailAnclado) reqOpts.hint = emailAnclado;
        if (!esManual && porCambioUsuario && emailAnclado) {
          _autoRenovacionSilenciosaActiva = true;
          try {
            driveTokenClient.requestAccessToken(reqOpts);
          } catch (e) {
            _autoRenovacionSilenciosaActiva = false;
          }
        } else if (esManual) {
          try {
            driveTokenClient.requestAccessToken(reqOpts);
          } catch (e) {
            await conectarDrive(emailAnclado ? "none" : "", false);
          }
        }
      } else if (esManual) {
        await conectarDrive(emailAnclado ? "none" : "", false);
      }
    }
  }
  return false;
}

function desconectarDrive() {
  if (!confirm(idioma === "es"
    ? "¿Desconectar Google Drive? Tus copias guardadas en la nube se conservarán intactas."
    : "Disconnect Google Drive? Existing cloud backups will remain safe.")) return;

  detenerAutoBackupDrive();

  if (driveAccessToken && typeof google !== "undefined" && google?.accounts?.oauth2?.revoke) {
    try { google.accounts.oauth2.revoke(driveAccessToken); } catch (e) {}
  }

  driveAccessToken = null;
  driveFileId = null;
  driveSnapshotsList = [];
  driveConflictoPendienteFecha = null;
  window.driveBackupPendiente = false;

  localStorage.removeItem("driveConectado");
  localStorage.removeItem("driveUltimoBackup");
  localStorage.removeItem("driveAccessToken");
  localStorage.removeItem("driveTokenTime");
  localStorage.removeItem("driveRefreshToken");
  localStorage.removeItem("driveFileId");
  localStorage.removeItem("driveUltimoDataHash");
  localStorage.removeItem("driveUltimoChecksum");
  localStorage.removeItem("driveUltimoSize");
  localStorage.removeItem("driveEsCifrado");
  localStorage.removeItem("driveUserEmail");
  localStorage.removeItem("driveUserName");
  localStorage.removeItem("driveUserPicture");
  localStorage.removeItem("driveUserSub");

  renderDriveEstado(false);
  toast(idioma === "es" ? "Google Drive desconectado" : "Google Drive disconnected", "info");
}
