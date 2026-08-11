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

    await cargarGoogleSDK();
    driveTokenClient = google.accounts.oauth2.initTokenClient({
      client_id: DRIVE_CLIENT_ID,
      scope: DRIVE_SCOPES,
      prompt: "",
      callback: async (response) => {
        if (response.error) return;
        driveAccessToken = response.access_token;
        localStorage.setItem("driveAccessToken", response.access_token);
        localStorage.setItem("driveTokenTime", String(Date.now()));
        localStorage.setItem("driveConectado", "true");
        await buscarArchivoDrive();
        renderDriveEstado();
        if (driveBackupPendiente) await subirBackupDrive();
        iniciarAutoBackupDrive();
      }
    });

    if (localStorage.getItem("driveConectado") === "true") {
      if (!driveAccessToken || !esValido) {
        driveTokenClient.requestAccessToken({ prompt: "" });
      } else {
        await buscarArchivoDrive();
        renderDriveEstado();
        iniciarAutoBackupDrive();
      }
    }
  } catch (e) {
    console.error("Error inicializando Drive:", e);
  }
}

async function buscarArchivoDrive() {
  if (!driveAccessToken) return;
  try {
    const res = await fetch(
      `https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=name contains 'novyra_'&fields=files(id,name,modifiedTime,size)&orderBy=modifiedTime desc`,
      { headers: { Authorization: `Bearer ${driveAccessToken}` } }
    );
    if (res.status === 401) {
      await manejarTokenExpirado();
      return;
    }
    const data = await res.json();
    if (data.files && data.files.length > 0) {
      driveSnapshotsList = data.files;
      const mainFile = data.files.find(f => f.name === DRIVE_FILE_NAME) || data.files[0];
      driveFileId = mainFile.id;
      localStorage.setItem("driveFileId", mainFile.id);

      const cloudDate = new Date(mainFile.modifiedTime).getTime();
      const localStr = localStorage.getItem("driveUltimoBackup");
      const localDate = localStr ? new Date(localStr).getTime() : 0;

      if (cloudDate > localDate + 60000) {
        const dateFmt = new Date(mainFile.modifiedTime).toLocaleString(T("locale"), { hour: "2-digit", minute: "2-digit", month: "short", day: "numeric" });
        toast(idioma === "es"
          ? `☁️ Copia más reciente en Drive (${dateFmt})`
          : `☁️ Newer cloud backup found (${dateFmt})`, "info");
        mostrarAvisoNubeMasReciente(dateFmt);
      }
    }
  } catch (e) { console.error("Error buscando archivos Drive:", e); }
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
      <div style="color:var(--muted);font-size:11px;">${idioma === "es" ? "Hay datos nuevos de otro dispositivo" : "Newer data from another device"}</div>
    </div>
    <button onclick="restaurarDesdeDrive()" class="btn-sm btn-verde" style="font-size:11px;padding:6px 12px;margin:0;">
      📥 ${idioma === "es" ? "Descargar" : "Download"}
    </button>`;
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
      if (k && (k.includes("gastos") || k.includes("categorias") || k.includes("presupuesto") || k.includes("recurrentes") || k.includes("meta") || k.includes("recordatoriosCal") || k.startsWith("p_"))) {
        todosLosDatos[k] = localStorage.getItem(k);
      }
    }

    let datosConsolidados = {
      gastos, categorias, presupuesto, recurrentes, meta, recordatoriosCal,
      perfilesFull: todosLosDatos,
      version: "3.6",
      exportFecha: new Date().toISOString(),
      cifradoE2E: false
    };

    let esCifrado = false;
    if (pinActivo() && typeof _aesKey !== "undefined" && _aesKey) {
      try {
        const rawJson = JSON.stringify(datosConsolidados);
        const encJson = await cifrar(rawJson, _aesKey);
        datosConsolidados = {
          cifradoE2E: true,
          contenido: encJson,
          exportFecha: new Date().toISOString(),
          version: "3.6"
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
      driveBackupPendiente = false;
      renderDriveEstado();
      driveSubiendoAhora = false;
      subirSnapshotDiarioDrive(json);
      toast(idioma === "es" ? "Sincronizado en Google Drive ☁️" : "Synced to Google Drive ☁️");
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
    driveBackupPendiente = false;
    renderDriveEstado();
    subirSnapshotDiarioDrive(json);
    toast(idioma === "es" ? "Sincronizado en Google Drive ☁️" : "Synced to Google Drive ☁️");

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
    buscarArchivoDrive();
  } catch (e) { console.warn("Snapshot diario omitido:", e); }
}

async function restaurarDesdeDrive(specificFileId = null) {
  if (!driveAccessToken) {
    toast(idioma === "es" ? "Conecta Drive primero" : "Connect Drive first", "warn");
    return;
  }
  const fileIdToUse = specificFileId || driveFileId;
  if (!fileIdToUse) {
    toast(idioma === "es" ? "No hay backup en Drive" : "No backup found in Drive", "warn");
    return;
  }
  if (!confirm(idioma === "es"
    ? "¿Restaurar desde Google Drive? Se reemplazarán los datos actuales."
    : "Restore from Google Drive? Current data will be replaced.")) return;

  try {
    const res = await fetch(
      `https://www.googleapis.com/drive/v3/files/${fileIdToUse}?alt=media`,
      { headers: { Authorization: `Bearer ${driveAccessToken}` } }
    );
    if (res.status === 401) {
      await manejarTokenExpirado();
      return;
    }

    let datos = await res.json();

    if (datos.cifradoE2E && datos.contenido) {
      if (typeof _aesKey === "undefined" || !_aesKey) {
        toast(idioma === "es" ? "Ingresa tu PIN primero para descifrar la copia de la nube 🔒" : "Enter PIN first to decrypt cloud backup 🔒", "warn");
        mostrarPinLock("unlock");
        return;
      }
      try {
        const jsonDecrypted = await descifrar(datos.contenido, _aesKey);
        datos = JSON.parse(jsonDecrypted);
      } catch (errDec) {
        toast(idioma === "es" ? "PIN incorrecto para descifrar la nube ❌" : "Incorrect PIN for cloud decryption ❌", "error");
        return;
      }
    }

    if (datos.perfilesFull && typeof datos.perfilesFull === "object") {
      Object.keys(datos.perfilesFull).forEach(k => {
        localStorage.setItem(k, datos.perfilesFull[k]);
      });
    }

    const { ok, errores } = typeof validarBackup === "function" ? validarBackup(datos) : { ok: true, errores: [] };
    if (!ok && typeof mostrarErroresImport === "function") { mostrarErroresImport(errores); return; }
    const d = typeof sanitizarDatos === "function" ? sanitizarDatos(datos) : datos;

    gastos = d.gastos || [];
    categorias = d.categorias || ["Comida", "Transporte", "Ocio", "Servicios", "Otros"];
    presupuesto = d.presupuesto || {};
    recurrentes = d.recurrentes || [];
    meta = d.meta || { ahorro: 0, ingreso: 0 };
    recordatoriosCal = d.recordatoriosCal || {};

    guardarDatosPerfil();
    cargarCategorias();
    renderRec();
    rellenarFiltros();
    mostrar();
    toast(idioma === "es" ? "Restaurado desde Drive ✅" : "Restored from Drive ✅");

  } catch (e) {
    console.error("Error restaurando desde Drive:", e);
    toast(idioma === "es" ? "Error al restaurar ❌" : "Restore error ❌", "error");
  }
}

function renderDriveEstado(subiendo = false) {
  const cont = document.getElementById("driveEstadoContenido");
  const botones = document.getElementById("driveBotonesContenido");
  if (!cont || !botones) return;

  const conectado = localStorage.getItem("driveConectado") === "true";
  const ultimoStr = localStorage.getItem("driveUltimoBackup");
  const esCifrado = localStorage.getItem("driveEsCifrado") === "true";
  const ultimo = ultimoStr
    ? new Date(ultimoStr).toLocaleString(T("locale"), {
      day: "numeric", month: "short",
      hour: "2-digit", minute: "2-digit"
    })
    : null;

  if (conectado) {
    let estadoTexto = subiendo
      ? (idioma === "es" ? "🔄 Sincronizando datos con Drive..." : "🔄 Syncing data with Drive...")
      : ultimo
        ? (idioma === "es" ? `Último backup: ${ultimo} (Auto-sync activo)` : `Last backup: ${ultimo} (Auto-sync active)`)
        : (idioma === "es" ? "Conectado — primer backup en curso" : "Connected — first backup in progress");

    let dotClass = subiendo ? "amarillo" : "verde";
    let badgeCifrado = esCifrado
      ? `<span style="font-size:11px;color:var(--verde);background:rgba(34,197,94,0.12);padding:2px 8px;border-radius:10px;font-weight:700;">🔒 Cifrado E2E AES-256</span>`
      : `<span style="font-size:11px;color:var(--hint);background:rgba(255,255,255,0.06);padding:2px 8px;border-radius:10px;">☁️ Estándar Cloud</span>`;

    let snapsHTML = "";
    if (driveSnapshotsList && driveSnapshotsList.length > 0) {
      snapsHTML = `
        <div style="margin-top:12px;padding-top:10px;border-top:1px solid rgba(255,255,255,0.08);">
          <div style="font-size:12px;font-weight:700;color:var(--text);margin-bottom:6px;">📦 ${idioma === "es" ? "Puntos de Restauración en la Nube" : "Cloud Restore Points"}</div>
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
          <div class="drive-nombre">Google Drive Cloud v3.6 ${badgeCifrado}</div>
          <div class="drive-sub">${estadoTexto}</div>
        </div>
        <div class="drive-dot ${dotClass}"></div>
      </div>
      ${snapsHTML}`;

    botones.innerHTML = `
      <button onclick="subirBackupDrive(true)" class="btn-azul" style="font-size:13px;margin-bottom:8px;" ${subiendo ? "disabled" : ""}>
        ${subiendo ? "⏳ " + (idioma === "es" ? "Guardando..." : "Saving...") : "☁️ " + (idioma === "es" ? "Subir backup ahora" : "Upload backup now")}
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
    });
    await Browser.open({
      url: `https://accounts.google.com/o/oauth2/v2/auth?${params}`,
      windowName: "_self"
    });
  } else {
    if (!driveTokenClient) await inicializarDrive();
    driveTokenClient.requestAccessToken();
  }
}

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

async function manejarTokenExpirado() {
  driveAccessToken = null;
  localStorage.removeItem("driveAccessToken");
  localStorage.removeItem("driveTokenTime");

  if (localStorage.getItem("driveConectado") === "true") {
    if (driveTokenClient) {
      try {
        driveTokenClient.requestAccessToken({ prompt: "" });
      } catch (e) {
        console.warn("Silent token request failed:", e);
      }
    } else {
      renderDriveEstado();
    }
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
