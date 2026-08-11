/**
 * NOVYRA Settings & Security Feature
 */

import { store } from '../core/store.js';
import { SecurityService } from '../core/security.js';
import { StorageService } from '../core/storage.js';
import { BackupService } from '../services/backupService.js';
import { showToast } from '../ui/toast.js';
import { t } from '../core/i18n.js';

export function renderSettings(container) {
  const state = store.state;
  const hasPin = SecurityService.hasPinConfigured();

  container.innerHTML = `
    <div class="view-header">
      <h2>${t("configTitle")}</h2>
    </div>

    <!-- PROFILES -->
    <div class="card-box" style="margin-bottom:16px;">
      <h3>👤 Perfiles de Cuenta</h3>
      <div id="profilesList" style="margin-top:10px;"></div>
      <button id="btnNewProfile" class="btn-sm btn-outline" style="margin-top:10px;">+ Crear Nuevo Perfil</button>
    </div>

    <!-- SECURITY -->
    <div class="card-box" style="margin-bottom:16px;">
      <h3>${t("seguridadTitle")}</h3>
      <div class="setting-row">
        <span>${t("pinConfigLabel")}</span>
        <button id="btnConfigPin" class="btn-sm ${hasPin ? 'btn-danger' : 'btn-primary'}">
          ${hasPin ? 'Desactivar PIN' : 'Activar PIN (4 dígitos)'}
        </button>
      </div>
    </div>

    <!-- BACKUP -->
    <div class="card-box" style="margin-bottom:16px;">
      <h3>📦 Copias de Seguridad</h3>
      <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:10px;">
        <button id="btnExportJSON" class="btn-sm btn-outline">${t("exportarJSON")}</button>
        <button id="btnExportCSV" class="btn-sm btn-outline">${t("exportarCSV")}</button>
        <button id="btnImportJSON" class="btn-sm btn-outline">${t("importarJSON")}</button>
      </div>
      <input type="file" id="importFileInput" accept=".json" style="display:none;">
    </div>
  `;

  // Profiles List
  const profilesEl = container.querySelector("#profilesList");
  const profiles = StorageService.getProfiles();
  const activeId = StorageService.getActiveProfileId();

  profiles.forEach(p => {
    const item = document.createElement("div");
    item.className = `profile-row ${p.id === activeId ? 'profile-active' : ''}`;
    item.innerHTML = `
      <span>${p.emoji} ${p.nombre} ${p.id === activeId ? '(Activo)' : ''}</span>
      ${p.id !== 'default' && p.id !== activeId ? `<button class="btn-sm btn-del-p" data-id="${p.id}">✕</button>` : ''}
    `;

    item.addEventListener("click", (e) => {
      if (e.target.classList.contains("btn-del-p")) return;
      StorageService.setActiveProfile(p.id);
      store.loadState();
      showToast(t("tPerfilCreadoOk"));
      renderSettings(container);
    });

    const delBtn = item.querySelector(".btn-del-p");
    if (delBtn) {
      delBtn.addEventListener("click", () => {
        if (confirm(t("eliminarPerfilConfirm"))) {
          StorageService.deleteProfile(p.id);
          store.loadState();
          renderSettings(container);
        }
      });
    }

    profilesEl.appendChild(item);
  });

  // Security handlers
  container.querySelector("#btnConfigPin").addEventListener("click", async () => {
    if (hasPin) {
      SecurityService.removePin();
      showToast("PIN desactivado");
      renderSettings(container);
    } else {
      const pin = prompt("Ingresa tu nuevo PIN de 4 dígitos:");
      if (pin) {
        try {
          await SecurityService.setPin(pin);
          showToast(t("pinCambiadoOk"));
          renderSettings(container);
        } catch (e) {
          alert(e.message);
        }
      }
    }
  });

  // Backup handlers
  container.querySelector("#btnExportJSON").addEventListener("click", () => {
    BackupService.exportJSON();
    showToast(t("tExportOk"));
  });

  container.querySelector("#btnExportCSV").addEventListener("click", () => {
    BackupService.exportCSV();
    showToast("CSV exportado 📊");
  });

  const fileInput = container.querySelector("#importFileInput");
  container.querySelector("#btnImportJSON").addEventListener("click", () => fileInput.click());
  fileInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        try {
          BackupService.importJSON(evt.target.result);
          showToast(t("tImportOk"));
          store.loadState();
        } catch (err) {
          alert(err.message);
        }
      };
      reader.readAsText(file);
    }
  });
}
