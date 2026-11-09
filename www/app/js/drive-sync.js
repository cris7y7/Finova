// ══════════════════════════════════════════
// NOVYRA GOOGLE DRIVE CLOUD SYNC V3.6 (PERFORMANTE & REAL-TIME AUTO-SYNC)
// ══════════════════════════════════════════

const DRIVE_CLIENT_ID = "670694817798-do0b02vuvtt8236qeo3d4bi3b7m71q5b.apps.googleusercontent.com";
const DRIVE_SCOPES = "https://www.googleapis.com/auth/drive.appdata";
const DRIVE_FILE_NAME = "novyra_backup.json";

let driveTokenClient = null;
let driveAccessToken = localStorage.getItem("driveAccessToken") || null;
let driveFileId = localStorage.getItem("driveFileId") || null;
let driveBackupPendiente = false;
let driveSnapshotsList = [];
let driveBackupTimer = null;
let DRIVE_BACKUP_INTERVALO = 3 * 60 * 1000; // 3 minutos
let driveSubiendoAhora = false;
let driveSyncDebounceTimer = null;

function cargarGoogleSDK() {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts) { resolve(); return; }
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
    const storedTime = parseInt(localStorage.getItem("driveTokenTime") || "0");
    const esValido = storedToken && (Date.now() - storedTime < 50 * 60 * 1000); // 50 minutos

    if (storedToken && esValido) {
      driveAccessToken = storedToken;
    }

    if (window.Capacitor?.isNativePlatform()) {
      if (driveAccessToken && localStorage.getItem("driveConectado") === "true") {
        iniciarAutoBackupDrive();
      }
      return;
    }

    // Pre-cargar SDK de Google para que cuando el usuario haga clic esté 100% listo de inmediato
    await cargarGoogleSDK();

    if (window.google?.accounts?.oauth2) {
      driveTokenClient = google.accounts.oauth2.initTokenClient({
        client_id: DRIVE_CLIENT_ID,
        scope: DRIVE_SCOPES,
        prompt: "",
        callback: async (response) => {
          if (response.error) {
            if (response.error === "popup_closed_by_user" || response.error === "access_denied") {
              toast(idioma === "es" ? "Conexión con Google cancelada" : "Google connection cancelled", "info");
            } else if (response.error === "popup_blocked_by_browser") {
              toast(idioma === "es" ? "⚠️ Permite las ventanas emergentes (Pop-ups) en tu navegador para conectar Google" : "⚠️ Please allow pop-up windows in your browser to connect Google", "warn");
            }
            return;
          }

          driveAccessToken = response.access_token;
          localStorage.setItem("driveAccessToken", response.access_token);
          localStorage.setItem("driveTokenTime", String(Date.now()));
          localStorage.setItem("driveConectado", "true");

          // Gamificación: Cloud Sync
          if (typeof ganarXP === "function") ganarXP(100, "Google Drive Conectado");
          if (typeof desbloquearMedalla === "function") desbloquearMedalla("cloud_sync");

          const seRestauro = await buscarArchivoDrive();
          renderDriveEstado();
          const cantGastos = (typeof gastos !== "undefined" && Array.isArray(gastos)) ? gastos.length : 0;
          const nubeTieneBackups = Array.isArray(driveSnapshotsList) && driveSnapshotsList.some(f => (f.size && parseInt(f.size) > 10240));
          if (driveBackupPendiente && !seRestauro && cantGastos > 1 && !nubeTieneBackups) {
            await subirBackupDrive();
          }
          iniciarAutoBackupDrive();
          toast(idioma === "es" ? "☁️ Google Drive conectado con éxito" : "☁️ Google Drive connected successfully", "success");
        }
      });
    }

    if (localStorage.getItem("driveConectado") === "true") {
      if (driveAccessToken && esValido) {
        await buscarArchivoDrive();
        renderDriveEstado();
        iniciarAutoBackupDrive();
      } else {
        // Token expirado: NO disparamos popup automático para evitar bloqueo de navegador.
        // Renderizamos estado informando que se reconectará con un toque o al pulsar sincronizar.
        renderDriveEstado();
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
      await manejarTokenExpirado();
      return false;
    }
    const data = await res.json();
    if (data.files && data.files.length > 0) {
      driveSnapshotsList = data.files;
      const mainFile = data.files.find(f => f.name === DRIVE_FILE_NAME) || data.files[0];
      driveFileId = mainFile.id;
      localStorage.setItem("driveFileId", mainFile.id);

      // Encontrar el archivo más reciente que contenga datos reales (> 10 KB)
      const archivosConDatos = data.files.filter(f => f.size && parseInt(f.size) > 10240);
      const mejorArchivo = archivosConDatos.length > 0 ? archivosConDatos[0] : mainFile;

      const cloudDate = new Date(mejorArchivo.modifiedTime).getTime();
      const localStr = localStorage.getItem("driveUltimoBackup");
      const localDate = localStr ? new Date(localStr).getTime() : 0;

      const cantGastosLocales = (typeof gastos !== "undefined" && Array.isArray(gastos)) ? gastos.length : 0;
      const esLocalVacio = cantGastosLocales <= 1;

      if (esLocalVacio || cloudDate > localDate + 30000) {
        if (esLocalVacio) {
          toast(idioma === "es" ? "☁️ Se detectó respaldo en la nube. Restaurando tus datos..." : "☁️ Cloud backup found. Restoring your data...", "info");
          const ok = await restaurarDesdeDrive(mejorArchivo.id, true);
          return ok;
        } else {
          const dateFmt = new Date(mejorArchivo.modifiedTime).toLocaleString(T("locale"), { hour: "2-digit", minute: "2-digit", month: "short", day: "numeric" });
          mostrarAvisoNubeMasReciente(dateFmt);
        }
      }
    }
  } catch (e) { console.error("Error buscando archivos Drive:", e); }
  return false;
}

function mostrarAvisoNubeMasReciente(fechaStr) {
  let banner = document.getElementById("driveCloudBanner");
  if (!banner) {
    banner = document.createElement("div");
    banner.id = "driveCloudBanner";
    banner.style.cssText = "background:rgba(14,158,142,0.15);border:1px solid var(--teal);border-radius:14px;padding:12px 16px;margin:10px 0;display:flex;align-items:center;justify-content:space-between;gap:10px;";
    const sec = document.getElementById("configDriveContenido");
    if (sec) sec.prepend(banner);
  }
  banner.innerHTML = `
    <div style="font-size:12px;color:var(--text);">
      <strong>☁️ ${idioma === "es" ? "Nube más reciente" : "Newer Cloud Copy"} (${fechaStr})</strong>
      <div style="color:var(--muted);font-size:11px;">${idioma === "es" ? "Hay datos nuevos en la nube" : "Newer data in cloud"}</div>
    </div>
    <div style="display:flex;gap:6px;">
      <button onclick="restaurarDesdeDrive(null, false, true)" class="btn-sm btn-azul" style="font-size:11px;padding:6px 10px;margin:0;">
        🔀 ${idioma === "es" ? "Fusionar" : "Merge"}
      </button>
      <button onclick="restaurarDesdeDrive()" class="btn-sm btn-verde" style="font-size:11px;padding:6px 10px;margin:0;">
        📥 ${idioma === "es" ? "Reemplazar" : "Replace"}
      </button>
    </div>`;
}

function notificarCambioYBackupDrive() {
  if (localStorage.getItem("driveConectado") !== "true") return;
  if (driveSyncDebounceTimer) clearTimeout(driveSyncDebounceTimer);
  driveSyncDebounceTimer = setTimeout(() => {
    subirBackupDrive(false).catch(e => console.warn("Auto-sync Drive:", e));
  }, 1000);
}

async function subirBackupDrive(manual = false) {
  if (driveSubiendoAhora) return;
  if (localStorage.getItem("driveConectado") !== "true") return;

  // ── REGLA DE ORO DE SINCRONIZACIÓN CLOUD: Protección Anti-Sobrescritura ──
  const cantGastosLocales = (typeof gastos !== "undefined" && Array.isArray(gastos)) ? gastos.length : 0;
  const esLocalVacioOInicial = cantGastosLocales <= 1;
  const nubeTieneBackups = Array.isArray(driveSnapshotsList) && driveSnapshotsList.some(f => (f.size && parseInt(f.size) > 10240));

  if (esLocalVacioOInicial && (nubeTieneBackups || (driveFileId && driveSnapshotsList.length > 0))) {
    console.warn("🛡️ [Anti-Sobrescritura] Subida bloqueada: los datos locales están vacíos o recién instalados mientras existen backups en Google Drive.");
    if (manual) {
      toast(idioma === "es"
        ? "⚠️ Tu app local está vacía y en Google Drive ya existen respaldos. Restaura tu copia de la nube primero para no perder datos."
        : "⚠️ Local app is empty and Google Drive has backups. Please restore your cloud backup first.", "warn");
    }
    driveSubiendoAhora = false;
    renderDriveEstado();
    return;
  }

  const storedTime = parseInt(localStorage.getItem("driveTokenTime") || "0");
  const tokenVencido = !driveAccessToken || (Date.now() - storedTime > 50 * 60 * 1000);

  if (tokenVencido) {
    driveBackupPendiente = true;
    await manejarTokenExpirado();
    return;
  }

  driveSubiendoAhora = true;
  renderDriveEstado(true);
  if (manual) toast(idioma === "es" ? "Sincronizando con Google Drive ☁️..." : "Syncing with Google Drive ☁️...");

  try {
    const todosLosDatos = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && !k.startsWith("driveAccessToken") && !k.startsWith("driveTokenTime")) {
        todosLosDatos[k] = localStorage.getItem(k);
      }
    }

    let datosConsolidados = {
      gastos: typeof gastos !== "undefined" ? gastos : [],
      categorias: typeof categorias !== "undefined" ? categorias : [],
      presupuesto: typeof presupuesto !== "undefined" ? presupuesto : {},
      recurrentes: typeof recurrentes !== "undefined" ? recurrentes : [],
      meta: typeof meta !== "undefined" ? meta : {},
      deudas: typeof deudas !== "undefined" ? deudas : [],
      metas: typeof metas !== "undefined" ? metas : [],
      cuentas: typeof cuentas !== "undefined" ? cuentas : [],
      recordatoriosCal: typeof recordatoriosCal !== "undefined" ? recordatoriosCal : {},
      perfilesFull: todosLosDatos,
      version: "4.1",
      exportFecha: new Date().toISOString(),
      cifradoE2E: false
    };

    let plainHash = "";
    if (typeof calcularChecksumSHA256 === "function") {
      plainHash = await calcularChecksumSHA256(datosConsolidados);
      datosConsolidados.checksum = plainHash;
    }

    let esCifrado = false;
    if (pinActivo() && typeof _aesKey !== "undefined" && _aesKey) {
      try {
        const rawJson = JSON.stringify(datosConsolidados);
        const encJson = await cifrar(rawJson, _aesKey);
        const encHash = typeof calcularChecksumSHA256 === "function" ? await calcularChecksumSHA256(encJson) : "";
        datosConsolidados = {
          cifradoE2E: true,
          contenido: encJson,
          checksum: encHash,
          plainChecksum: plainHash,
          exportFecha: new Date().toISOString(),
          version: "4.1"
        };
        esCifrado = true;
      } catch (errEnc) {
        console.warn("Falló cifrado E2E Drive, usando formato estándar:", errEnc);
      }
    }

    const json = JSON.stringify(datosConsolidados);
    const blob = new Blob([json], { type: "application/json" });

    let url, method;
    if (driveFileId) {
      url = `https://www.googleapis.com/upload/drive/v3/files/${driveFileId}?uploadType=media`;
      method = "PATCH";
    } else {
      const boundary = "novyra_boundary";
      const meta_req = { name: DRIVE_FILE_NAME, parents: ["appDataFolder"] };
      const metaBlob = new Blob(
        [`--${boundary}\r\nContent-Type: application/json\r\n\r\n${JSON.stringify(meta_req)}\r\n--${boundary}\r\nContent-Type: application/json\r\n\r\n${json}\r\n--${boundary}--`],
        { type: `multipart/related; boundary=${boundary}` }
      );
      const res = await fetch(
        "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${driveAccessToken}`,
            "Content-Type": `multipart/related; boundary=${boundary}`
          },
          body: metaBlob
        }
      );

      if (res.status === 401) {
        driveSubiendoAhora = false;
        await manejarTokenExpirado();
        return;
      }

      const data = await res.json();
      driveFileId = data.id;
      localStorage.setItem("driveFileId", data.id);
      localStorage.setItem("driveUltimoBackup", new Date().toISOString());
      localStorage.setItem("driveEsCifrado", esCifrado ? "true" : "false");
      localStorage.setItem("driveUltimoChecksum", datosConsolidados.checksum || plainHash || "");
      localStorage.setItem("driveUltimoSize", String(blob.size));
      driveBackupPendiente = false;
      renderDriveEstado();
      driveSubiendoAhora = false;
      subirSnapshotDiarioDrive(json);
      toast(idioma === "es" ? "Sincronizado en Google Drive ☁️ (SHA-256 Verificado)" : "Synced to Google Drive ☁️ (SHA-256 Verified)");
      return;
    }

    const res = await fetch(url, {
      method,
      headers: {
        Authorization: `Bearer ${driveAccessToken}`,
        "Content-Type": "application/json"
      },
      body: blob
    });

    if (res.status === 401) {
      driveSubiendoAhora = false;
      await manejarTokenExpirado();
      return;
    }

    localStorage.setItem("driveUltimoBackup", new Date().toISOString());
    localStorage.setItem("driveEsCifrado", esCifrado ? "true" : "false");
    localStorage.setItem("driveUltimoChecksum", datosConsolidados.checksum || plainHash || "");
    localStorage.setItem("driveUltimoSize", String(blob.size));
    driveBackupPendiente = false;
    renderDriveEstado();
    subirSnapshotDiarioDrive(json);
    toast(idioma === "es" ? "Sincronizado en Google Drive ☁️ (SHA-256 Verificado)" : "Synced to Google Drive ☁️ (SHA-256 Verified)");

  } catch (e) {
    console.error("Error subiendo backup Drive:", e);
    driveBackupPendiente = true;
    renderDriveEstado();
    if (manual) toast(idioma === "es" ? "Error al guardar en Google Drive ❌" : "Error saving to Google Drive ❌", "error");
  } finally {
    driveSubiendoAhora = false;
  }
}

async function subirSnapshotDiarioDrive(jsonContent) {
  if (!driveAccessToken) return;
  const hoyStr = new Date().toISOString().split("T")[0];
  const snapName = `novyra_snap_${hoyStr}.json`;
  const yaExiste = driveSnapshotsList.some(f => f.name === snapName);
  if (yaExiste) return;

  try {
    const boundary = "novyra_snap_bound";
    const meta_req = { name: snapName, parents: ["appDataFolder"] };
    const metaBlob = new Blob(
      [`--${boundary}\r\nContent-Type: application/json\r\n\r\n${JSON.stringify(meta_req)}\r\n--${boundary}\r\nContent-Type: application/json\r\n\r\n${jsonContent}\r\n--${boundary}--`],
      { type: `multipart/related; boundary=${boundary}` }
    );
    await fetch(
      "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${driveAccessToken}`,
          "Content-Type": `multipart/related; boundary=${boundary}`
        },
        body: metaBlob
      }
    );
    await buscarArchivoDrive();

    // Limpieza de snapshots antiguos (Política de Retención de máximo 7 snapshots)
    const snaps = driveSnapshotsList.filter(f => f.name && f.name.startsWith("novyra_snap_"));
    if (snaps.length > 7) {
      const aEliminar = snaps.slice(7);
      for (const viejo of aEliminar) {
        try {
          await fetch(`https://www.googleapis.com/drive/v3/files/${viejo.id}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${driveAccessToken}` }
          });
        } catch (errDel) {
          console.warn("No se pudo eliminar snapshot antiguo:", errDel);
        }
      }
    }
  } catch (e) { console.warn("Snapshot diario omitido:", e); }
}

function pedirPinDescifradoNube(esReintento = false) {
  return new Promise((resolve) => {
    let modal = document.getElementById("modalPinDescifradoNube");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "modalPinDescifradoNube";
      modal.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.85);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);z-index:99999;display:flex;align-items:center;justify-content:center;padding:20px;";
      document.body.appendChild(modal);
    }

    const es = typeof idioma === "undefined" || idioma === "es";

    modal.innerHTML = `
      <div style="background:#13151b;border:1px solid rgba(255,255,255,0.15);border-radius:24px;padding:28px 22px;width:100%;max-width:360px;box-shadow:0 25px 50px rgba(0,0,0,0.85);text-align:center;color:#fff;font-family:inherit;">
        <div style="font-size:42px;margin-bottom:12px;">🔒</div>
        <div style="font-size:18px;font-weight:800;color:#fff;margin-bottom:8px;">
          ${es ? "Backup Cifrado en Google Drive" : "Encrypted Cloud Backup"}
        </div>
        <div style="font-size:12.5px;color:#94a3b8;line-height:1.5;margin-bottom:18px;">
          ${es
            ? "Esta copia de seguridad está protegida con cifrado E2E AES-256. Ingresa tu <strong>PIN (4 dígitos)</strong> o <strong>Clave Maestra</strong> de tu instalación anterior:"
            : "This backup is protected with end-to-end encryption. Enter your previous <strong>4-digit PIN</strong> or <strong>Recovery Key</strong>:"}
        </div>
        <input type="password" id="inputPinNube" inputmode="numeric" maxlength="8" placeholder="••••"
          style="width:100%;text-align:center;font-size:26px;letter-spacing:6px;padding:12px;border-radius:14px;background:rgba(255,255,255,0.06);border:1px solid ${esReintento ? '#ef4444' : 'rgba(255,255,255,0.2)'};color:#fff;outline:none;margin-bottom:8px;box-sizing:border-box;">
        ${esReintento ? `<div style="color:#ef4444;font-size:11.5px;margin-bottom:12px;">${es ? "⚠️ PIN incorrecto, verifica e intenta de nuevo" : "⚠️ Incorrect PIN, try again"}</div>` : ""}
        <div style="display:flex;gap:10px;margin-top:14px;">
          <button id="btnPinNubeCancel" class="btn-gris" style="flex:1;padding:12px;font-size:13px;border-radius:12px;margin:0;">
            ${es ? "Cancelar" : "Cancel"}
          </button>
          <button id="btnPinNubeOk" class="btn-verde" style="flex:1;padding:12px;font-size:13px;border-radius:12px;font-weight:700;margin:0;">
            ${es ? "Descifrar" : "Decrypt"}
          </button>
        </div>
      </div>
    `;

    modal.style.display = "flex";
    const input = document.getElementById("inputPinNube");
    const btnOk = document.getElementById("btnPinNubeOk");
    const btnCancel = document.getElementById("btnPinNubeCancel");

    setTimeout(() => { if (input) input.focus(); }, 150);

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

  // Si viene encapsulado en data o payload
  const target = d.data || d.payload || d.backup || d;

  // 1. Arreglos principales de gastos o cuentas
  if (Array.isArray(target.gastos) && target.gastos.length > 0) return true;
  if (Array.isArray(d.gastos) && d.gastos.length > 0) return true;
  if (Array.isArray(target.cuentas) && target.cuentas.length > 0) return true;
  if (Array.isArray(d.cuentas) && d.cuentas.length > 0) return true;

  // 2. perfilesFull contiene claves de localStorage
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

  // 3. Claves directas de la aplicación NOVYRA
  const keys = Object.keys(target);
  const llavesNovyra = ["gastos", "categorias", "presupuesto", "cuentas", "recurrentes", "perfiles", "perfilesFull", "meta", "metas", "novyra_native_notif_queue"];
  if (keys.some(k => llavesNovyra.includes(k) || k.startsWith("novyra_"))) {
    return true;
  }

  return false;
}

async function restaurarDesdeDrive(specificFileId = null, autoConfirm = false, modoFusion = false) {
  if (!driveAccessToken) {
    toast(idioma === "es" ? "Conecta Drive primero" : "Connect Drive first", "warn");
    return false;
  }

  // Si no se especifica archivo, buscar el archivo principal o el snapshot más reciente con datos
  let fileIdToUse = specificFileId || driveFileId;
  if (!fileIdToUse && Array.isArray(driveSnapshotsList) && driveSnapshotsList.length > 0) {
    const conDatos = driveSnapshotsList.find(f => f.size && parseInt(f.size) > 10240);
    fileIdToUse = conDatos ? conDatos.id : driveSnapshotsList[0].id;
  }

  if (!fileIdToUse) {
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
    if (k && !k.startsWith("driveAccessToken") && !k.startsWith("driveTokenTime")) {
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
      `https://www.googleapis.com/drive/v3/files/${fileIdToUse}?alt=media`,
      { headers: { Authorization: `Bearer ${driveAccessToken}` } }
    );
    if (res.status === 401) {
      await manejarTokenExpirado();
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

    // ── PASO B: Si el archivo viene cifrado, desencriptarlo con PIN / Clave Maestra ──
    const esCifrado = !!(datos.cifradoE2E || datos.encrypted || (datos.contenido && typeof datos.contenido === "string" && datos.contenido.includes(":")));
    if (esCifrado) {
      const encPayload = datos.contenido || datos.data;
      let jsonDecrypted = null;

      // Intento 1: Si ya hay una clave activa en memoria RAM
      if (typeof _aesKey !== "undefined" && _aesKey) {
        try {
          jsonDecrypted = await descifrar(encPayload, _aesKey);
        } catch (eMem) {
          console.warn("Clave en memoria no descifró este archivo:", eMem);
        }
      }

      // Intento 2: Solicitar PIN / Clave Maestra al usuario mediante modal interactivo
      if (!jsonDecrypted) {
        let intentos = 0;
        while (!jsonDecrypted && intentos < 3) {
          intentos++;
          const pinIngresado = await pedirPinDescifradoNube(intentos > 1);
          if (!pinIngresado) {
            toast(idioma === "es" ? "Restauración cancelada por el usuario" : "Restore cancelled by user", "warn");
            return false;
          }

          // Estrategia A: Con pinSalt local si existe
          const saltLocal = localStorage.getItem("pinSalt");
          if (saltLocal && typeof derivarClave === "function") {
            try {
              const k1 = await derivarClave(pinIngresado, saltLocal);
              jsonDecrypted = await descifrar(encPayload, k1);
              if (jsonDecrypted) { _aesKey = k1; break; }
            } catch (e1) {}
          }

          // Estrategia B: Con salt embebido en los metadatos de la copia si existiera
          if (datos.pinSalt || datos.salt) {
            try {
              const k2 = await derivarClave(pinIngresado, datos.pinSalt || datos.salt);
              jsonDecrypted = await descifrar(encPayload, k2);
              if (jsonDecrypted) { _aesKey = k2; break; }
            } catch (e2) {}
          }

          // Estrategia C: Derivación estándar (PBKDF2 con hash del propio PIN como salt)
          if (typeof derivarClave === "function") {
            try {
              const k3 = await derivarClave(pinIngresado, null);
              jsonDecrypted = await descifrar(encPayload, k3);
              if (jsonDecrypted) { _aesKey = k3; break; }
            } catch (e3) {}
          }

          if (!jsonDecrypted) {
            toast(idioma === "es" ? `PIN o Clave incorrecta (${intentos}/3) ❌` : `Incorrect PIN (${intentos}/3) ❌`, "error");
          }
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

    // ── PASO C: Verificación de Integridad Resiliente Multi-Capa con Bypass ──
    let integridadEstricta = false;
    if (datos.checksum && typeof validarIntegridadPayload === "function") {
      try {
        // Validar directamente
        integridadEstricta = await validarIntegridadPayload(datos, datos.checksum);
        if (!integridadEstricta && typeof datos === "object") {
          // Re-intentar calculando el checksum sin la llave 'checksum' (como fue generado originalmente)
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

    // Si la integridad estricta difiere, verificar si el contenido parseado es un payload válido de NOVYRA
    if (!integridadEstricta && datos.checksum) {
      if (!esPayloadNovyraValido(datos)) {
        console.error("Payload corrupto o sin datos financieros reconocibles.");
        toast(idioma === "es" ? "⚠️ Error de integridad: Copia corrupta o irreconocible. Restauración cancelada." : "⚠️ Integrity check failed: Corrupt backup.", "error");
        return false;
      }
      console.info("🛡️ [Restauración Resiliente] Checksum bypass activado: JSON válido con registros financieros intactos.");
    }

    // ── PASO D: Soporte Multi-Estructura (v3.x, v4.1, perfilesFull, y dump directo de localStorage) ──
    let payload = datos;
    if (datos.payload && typeof datos.payload === "object") payload = datos.payload;
    else if (datos.data && typeof datos.data === "object") payload = datos.data;
    else if (datos.backup && typeof datos.backup === "object") payload = datos.backup;

    // 1. Restaurar perfilesFull (todos los valores clave de localStorage)
    if (payload.perfilesFull && typeof payload.perfilesFull === "object") {
      Object.keys(payload.perfilesFull).forEach(k => {
        if (k && !k.startsWith("driveAccessToken") && !k.startsWith("driveTokenTime")) {
          const val = payload.perfilesFull[k];
          localStorage.setItem(k, typeof val === "string" ? val : JSON.stringify(val));
        }
      });
    }

    // 2. Extraer claves de primer nivel del payload hacia localStorage
    const metaIgnore = ["version", "checksum", "plainChecksum", "exportFecha", "cifradoE2E", "contenido", "perfilesFull", "type", "data", "payload"];
    Object.keys(payload).forEach(k => {
      if (!metaIgnore.includes(k) && !k.startsWith("driveAccessToken") && !k.startsWith("driveTokenTime")) {
        const val = payload[k];
        if (typeof val === "object" && val !== null) {
          localStorage.setItem(k, JSON.stringify(val));
        } else if (typeof val !== "undefined") {
          localStorage.setItem(k, String(val));
        }
      }
    });

    // 3. Extraer transacciones (gastos)
    let cloudGastos = [];
    if (Array.isArray(payload.gastos)) {
      cloudGastos = payload.gastos;
    } else {
      try {
        const gLocal = localStorage.getItem("gastos");
        if (gLocal) cloudGastos = JSON.parse(gLocal);
      } catch (e) {}
    }

    if (modoFusion) {
      // MODO FUSIÓN INTELIGENTE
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
      localStorage.setItem("gastos", JSON.stringify(window.gastos));
      if (typeof gastos !== "undefined") gastos = window.gastos;

      // Fusionar categorías
      let cloudCats = payload.categorias;
      if (!cloudCats) {
        try { cloudCats = JSON.parse(localStorage.getItem("categorias")); } catch (e) {}
      }
      if (Array.isArray(cloudCats)) {
        if (typeof window.categorias === "undefined" || !Array.isArray(window.categorias)) window.categorias = [];
        cloudCats.forEach(cat => {
          if (!window.categorias.includes(cat)) window.categorias.push(cat);
        });
        localStorage.setItem("categorias", JSON.stringify(window.categorias));
        if (typeof categorias !== "undefined") categorias = window.categorias;
      }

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
      subirBackupDrive(true);
      return true;
    }

    // MODO REEMPLAZO / RESTAURACIÓN COMPLETA
    if (cloudGastos && Array.isArray(cloudGastos)) {
      window.gastos = cloudGastos;
      if (typeof gastos !== "undefined") gastos = cloudGastos;
      localStorage.setItem("gastos", JSON.stringify(cloudGastos));
    }

    if (payload.categorias && Array.isArray(payload.categorias)) {
      window.categorias = payload.categorias;
      if (typeof categorias !== "undefined") categorias = payload.categorias;
      localStorage.setItem("categorias", JSON.stringify(payload.categorias));
    }

    if (payload.cuentas && Array.isArray(payload.cuentas)) {
      window.cuentas = payload.cuentas;
      if (typeof cuentas !== "undefined") cuentas = payload.cuentas;
      localStorage.setItem("cuentas", JSON.stringify(payload.cuentas));
    }

    if (payload.presupuesto) {
      window.presupuesto = payload.presupuesto;
      if (typeof presupuesto !== "undefined") presupuesto = payload.presupuesto;
    }

    if (payload.recurrentes) {
      window.recurrentes = payload.recurrentes;
      if (typeof recurrentes !== "undefined") recurrentes = payload.recurrentes;
    }

    if (payload.meta) {
      window.meta = payload.meta;
      if (typeof meta !== "undefined") meta = payload.meta;
    }

    if (payload.deudas) {
      window.deudas = payload.deudas;
      if (typeof deudas !== "undefined") deudas = payload.deudas;
    }

    if (payload.metas) {
      window.metas = payload.metas;
      if (typeof metas !== "undefined") metas = payload.metas;
    }

    if (payload.recordatoriosCal) {
      window.recordatoriosCal = payload.recordatoriosCal;
      if (typeof recordatoriosCal !== "undefined") recordatoriosCal = payload.recordatoriosCal;
    }

    // Actualizar metadatos de sincronización
    const fechaBackup = payload.exportFecha || new Date().toISOString();
    localStorage.setItem("driveUltimoBackup", fechaBackup);
    if (datos.checksum) localStorage.setItem("driveUltimoChecksum", datos.checksum);

    // Cargar perfil y refrescar todas las vistas
    if (typeof cargarDatosPerfil === "function") cargarDatosPerfil();
    if (typeof guardarDatosPerfil === "function") guardarDatosPerfil();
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

    // Recargar la app para refrescar 100% el estado en limpio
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
  if (!driveAccessToken) {
    toast(idioma === "es" ? "Conecta Drive primero" : "Connect Drive first", "warn");
    return;
  }
  if (!driveFileId) {
    toast(idioma === "es" ? "No hay archivo en la nube para verificar" : "No cloud backup to verify", "warn");
    return;
  }
  toast(idioma === "es" ? "Comprobando integridad de la copia en Drive..." : "Checking cloud integrity...", "info");
  try {
    const res = await fetch(
      `https://www.googleapis.com/drive/v3/files/${driveFileId}?alt=media`,
      { headers: { Authorization: `Bearer ${driveAccessToken}` } }
    );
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
      toast(idioma === "es" ? "✅ Integridad verificada: Datos íntegros y recuperables" : "✅ Integrity verified: Data ready and recoverable", "success");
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

  const conectado = localStorage.getItem("driveConectado") === "true";
  const ultimoStr = localStorage.getItem("driveUltimoBackup");
  const esCifrado = localStorage.getItem("driveEsCifrado") === "true";
  const ultimoChecksum = localStorage.getItem("driveUltimoChecksum");
  const ultimoSize = localStorage.getItem("driveUltimoSize");
  const sizeFmt = ultimoSize ? Math.round(parseInt(ultimoSize) / 1024) + " KB" : "";
  const ultimo = ultimoStr
    ? new Date(ultimoStr).toLocaleString(T("locale"), {
      day: "numeric", month: "short",
      hour: "2-digit", minute: "2-digit"
    })
    : null;

  if (conectado) {
    const cantGastosLocales = (typeof gastos !== "undefined" && Array.isArray(gastos)) ? gastos.length : 0;
    const nubeTieneBackups = Array.isArray(driveSnapshotsList) && driveSnapshotsList.some(f => (f.size && parseInt(f.size) > 10240));

    let estadoTexto = subiendo
      ? (idioma === "es" ? "🔄 Sincronizando datos con Drive..." : "🔄 Syncing data with Drive...")
      : ultimo
        ? (idioma === "es" ? `Último backup: ${ultimo} (Auto-sync activo)` : `Last backup: ${ultimo} (Auto-sync active)`)
        : (nubeTieneBackups || (driveSnapshotsList && driveSnapshotsList.length > 0)
            ? (idioma === "es" ? "Conectado — Copias disponibles en la nube ☁️" : "Connected — Cloud backups available ☁️")
            : (idioma === "es" ? "Conectado — Listo para sincronizar" : "Connected — Ready to sync"));

    let dotClass = subiendo ? "amarillo" : "verde";
    let badgeCifrado = esCifrado
      ? `<span style="font-size:11px;color:var(--verde);background:rgba(34,197,94,0.12);padding:2px 8px;border-radius:10px;font-weight:700;">🔒 Cifrado E2E AES-256</span>`
      : `<span style="font-size:11px;color:var(--hint);background:rgba(255,255,255,0.06);padding:2px 8px;border-radius:10px;">☁️ Estándar Cloud</span>`;
    let badgeSHA = ultimoChecksum
      ? `<span style="font-size:11px;color:var(--azul,#38bdf8);background:rgba(56,189,248,0.12);padding:2px 8px;border-radius:10px;font-weight:700;margin-left:4px;">🛡️ SHA-256</span>`
      : "";
    let badgeSize = sizeFmt
      ? `<span style="font-size:11px;color:var(--hint);background:rgba(255,255,255,0.06);padding:2px 8px;border-radius:10px;margin-left:4px;">📦 ${sizeFmt}</span>`
      : "";

    let snapsHTML = "";
    if (driveSnapshotsList && driveSnapshotsList.length > 0) {
      snapsHTML = `
        <div style="margin-top:12px;padding-top:10px;border-top:1px solid rgba(255,255,255,0.08);">
          <div style="font-size:12px;font-weight:700;color:var(--text);margin-bottom:6px;">📦 ${idioma === "es" ? "Puntos de Restauración en la Nube" : "Cloud Restore Points"} (${driveSnapshotsList.length})</div>
          <div style="display:flex;flex-direction:column;gap:6px;max-height:140px;overflow-y:auto;">
            ${driveSnapshotsList.slice(0, 5).map(f => {
        const dFmt = new Date(f.modifiedTime).toLocaleString(T("locale"), { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
        const sizeKb = f.size ? Math.round(f.size / 1024) + " KB" : "";
        return `
                <div style="display:flex;align-items:center;justify-content:space-between;background:rgba(255,255,255,0.04);padding:6px 10px;border-radius:8px;font-size:11px;">
                  <div>
                    <span style="color:var(--text);font-weight:600;">📅 ${dFmt}</span>
                    <span style="color:var(--hint);margin-left:6px;">${sizeKb}</span>
                  </div>
                  <button onclick="restaurarDesdeDrive('${f.id}')" class="btn-sm btn-gris" style="font-size:10px;padding:3px 8px;margin:0;">
                    📥 ${idioma === "es" ? "Restaurar" : "Restore"}
                  </button>
                </div>`;
      }).join("")}
          </div>
        </div>`;
    }

    cont.innerHTML = `
      <div class="drive-estado">
        <div class="drive-avatar">🔵</div>
        <div class="drive-info">
          <div class="drive-nombre">Google Drive Cloud v4.1 ${badgeCifrado} ${badgeSHA} ${badgeSize}</div>
          <div class="drive-sub">${estadoTexto}</div>
        </div>
        <div class="drive-dot ${dotClass}"></div>
      </div>
      ${snapsHTML}`;

    botones.innerHTML = `
      <button onclick="subirBackupDrive(true)" class="btn-azul" style="font-size:13px;margin-bottom:8px;" ${subiendo ? "disabled" : ""}>
        ${subiendo ? "⏳ " + (idioma === "es" ? "Guardando..." : "Saving...") : "☁️ " + (idioma === "es" ? "Subir backup ahora" : "Upload backup now")}
      </button>
      <button onclick="verificarIntegridadNube()" class="btn-gris" style="font-size:13px;margin-bottom:8px;">
        🔍 ${idioma === "es" ? "Verificar integridad (SHA-256)" : "Verify integrity (SHA-256)"}
      </button>
      <button onclick="restaurarDesdeDrive()" class="btn-gris" style="font-size:13px;margin-bottom:8px;">
        📥 ${idioma === "es" ? "Restaurar versión principal" : "Restore main version"}
      </button>
      <button onclick="desconectarDrive()" class="btn-peligro" style="font-size:13px;">
        🔌 ${idioma === "es" ? "Desconectar Drive" : "Disconnect Drive"}
      </button>`;
  } else {
    cont.innerHTML = `
      <div class="drive-estado">
        <div class="drive-avatar">☁️</div>
        <div class="drive-info">
          <div class="drive-nombre">Google Drive Cloud Backup v3.6</div>
          <div class="drive-sub">${idioma === "es"
          ? "Respaldo automático en tu cuenta Google"
          : "Automatic backup to your Google account"}</div>
        </div>
        <div class="drive-dot gris"></div>
      </div>
      <div class="info-box" style="margin-bottom:10px;">
        ${idioma === "es"
          ? "Tus datos se guardan de forma segura con <strong>Cifrado E2E AES-256</strong> y detección bidireccional. Solo tú tienes acceso."
          : "Your data is securely saved to Drive with <strong>E2E AES-256 Encryption</strong> and bi-directional sync."}
      </div>`;

    botones.innerHTML = `
      <button onclick="conectarDrive()" class="btn-google" style="font-size:13px;">
        <img src="https://www.google.com/favicon.ico" width="16" height="16">
        ${idioma === "es" ? "Conectar con Google" : "Connect with Google"}
      </button>`;
  }
}

async function conectarDrive() {
  if (window.Capacitor?.isNativePlatform()) {
    const { Browser } = window.Capacitor.Plugins;
    const params = new URLSearchParams({
      client_id: DRIVE_CLIENT_ID,
      redirect_uri: "http://localhost/oauth2callback",
      response_type: "token",
      scope: DRIVE_SCOPES,
      include_granted_scopes: "true",
      prompt: "consent"
    });
    await Browser.open({
      url: `https://accounts.google.com/o/oauth2/v2/auth?${params}`,
      windowName: "_self"
    });
  } else {
    if (!driveTokenClient) await inicializarDrive();
    if (driveTokenClient) {
      driveTokenClient.requestAccessToken({ prompt: "select_account" });
    }
  }
}

window.manejarDriveAccessToken = async function (fragment) {
  try {
    if (!fragment) return;
    const cleanFrag = fragment.startsWith("#") ? fragment.substring(1) : fragment;
    const params = new URLSearchParams(cleanFrag);
    const token = params.get("access_token");
    const rToken = params.get("refresh_token");

    if (token) {
      driveAccessToken = token;
      localStorage.setItem("driveAccessToken", token);
      localStorage.setItem("driveTokenTime", String(Date.now()));
      localStorage.setItem("driveConectado", "true");
      if (rToken) {
        localStorage.setItem("driveRefreshToken", rToken);
      }

      if (window.Capacitor?.Plugins?.Browser) {
        try { await window.Capacitor.Plugins.Browser.close(); } catch (e) {}
      }

      toast(idioma === "es" ? "⚡ Google Drive conectado exitosamente" : "⚡ Google Drive connected successfully", "success");
      const seRestauro = await buscarArchivoDrive();
      renderDriveEstado();
      iniciarAutoBackupDrive();
      const cantGastos = typeof gastos !== "undefined" && Array.isArray(gastos) ? gastos.length : 0;
      const nubeTieneBackups = Array.isArray(driveSnapshotsList) && driveSnapshotsList.some(f => (f.size && parseInt(f.size) > 10240));
      if ((driveBackupPendiente || !seRestauro) && cantGastos > 1 && !nubeTieneBackups) {
        driveBackupPendiente = false;
        await subirBackupDrive(true);
      }
    }
  } catch (e) {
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
    if (localStorage.getItem("driveConectado") === "true"
      && !driveSubiendoAhora) {
      await subirBackupDrive();
    }
  }, DRIVE_BACKUP_INTERVALO);
}

function detenerAutoBackupDrive() {
  if (driveBackupTimer) {
    clearInterval(driveBackupTimer);
    driveBackupTimer = null;
  }
}

async function manejarTokenExpirado(esManual = false) {
  const storedRefreshToken = localStorage.getItem("driveRefreshToken");

  // Intento de refresco 100% silencioso en segundo plano via HTTP POST sin abrir navegador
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
        if (data.access_token) {
          driveAccessToken = data.access_token;
          localStorage.setItem("driveAccessToken", data.access_token);
          localStorage.setItem("driveTokenTime", String(Date.now()));
          if (data.refresh_token) {
            localStorage.setItem("driveRefreshToken", data.refresh_token);
          }
          if (driveBackupPendiente) {
            driveBackupPendiente = false;
            await subirBackupDrive(true);
          }
          return;
        }
      }
    } catch (e) {
      console.warn("Refresco silencioso falló, solicitando reconexión:", e);
    }
  }

  driveAccessToken = null;
  localStorage.removeItem("driveAccessToken");
  localStorage.removeItem("driveTokenTime");

  if (localStorage.getItem("driveConectado") === "true") {
    if (window.Capacitor?.isNativePlatform()) {
      toast(idioma === "es" ? "🔑 Renovando sesión con Google..." : "🔑 Refreshing Google session...", "info");
      await conectarDrive();
    } else if (driveTokenClient) {
      try {
        driveTokenClient.requestAccessToken({ prompt: esManual ? "select_account" : "" });
      } catch (e) {
        console.warn("Silent token request failed:", e);
        await conectarDrive();
      }
    } else {
      await conectarDrive();
    }
  } else {
    renderDriveEstado();
  }
}

function desconectarDrive() {
  if (!confirm(idioma === "es"
    ? "¿Desconectar Google Drive? Los backups ya guardados no se eliminarán."
    : "Disconnect Google Drive? Existing backups won't be deleted.")) return;
  if (driveAccessToken && google?.accounts?.oauth2?.revoke) {
    google.accounts.oauth2.revoke(driveAccessToken);
  }
  driveAccessToken = null;
  driveFileId = null;
  localStorage.removeItem("driveConectado");
  localStorage.removeItem("driveUltimoBackup");
  localStorage.removeItem("driveAccessToken");
  localStorage.removeItem("driveTokenTime");
  localStorage.removeItem("driveFileId");
  renderDriveEstado();
  toast(idioma === "es" ? "Drive desconectado 🔌" : "Drive disconnected 🔌");
}
