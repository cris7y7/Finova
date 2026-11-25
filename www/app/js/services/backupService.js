/**
 * NOVYRA Backup & Restore Engine
 * Handles JSON Backup Exports, Import Sanitization, and CSV Exports.
 */

import { StorageService } from '../core/storage.js';
import { store } from '../core/store.js';

export class BackupService {
  static async exportJSON() {
    const profileId = StorageService.getActiveProfileId();
    const todosLosDatos = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && !k.startsWith("driveAccessToken") && !k.startsWith("driveTokenTime") && k !== "driveRefreshToken" && k !== "bioCachedPin") {
        todosLosDatos[k] = localStorage.getItem(k);
      }
    }

    const data = {
      app: "NOVYRA",
      version: "4.1.0",
      timestamp: new Date().toISOString(),
      profileId,
      gastos: store.state.gastos,
      categorias: store.state.categorias,
      presupuesto: store.state.presupuesto,
      recurrentes: store.state.recurrentes,
      meta: store.state.meta,
      deudas: store.state.deudas,
      metas: store.state.metas,
      ingresosFijos: store.state.ingresosFijos,
      localStorageBackup: todosLosDatos
    };

    if (typeof calcularChecksumSHA256 === "function") {
      data.checksum = await calcularChecksumSHA256(data);
    }

    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `NOVYRA_Backup_${profileId}_${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  static exportCSV() {
    const gastos = store.state.gastos;
    if (!gastos || gastos.length === 0) throw new Error("No hay gastos para exportar.");

    let csv = "\uFEFFID,Fecha,Monto,Categoria,Descripcion,MetodoPago\n";
    gastos.forEach(g => {
      const desc = `"${(g.descripcion || "").replace(/"/g, '""')}"`;
      csv += `${g.id},${g.fecha},${g.monto},"${g.categoria}",${desc},"${g.metodoPago || 'Efectivo'}"\n`;
    });

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `NOVYRA_Gastos_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  static async importJSON(fileText) {
    const rollbackState = JSON.parse(JSON.stringify(store.state));
    try {
      const data = JSON.parse(fileText);
      if (!data || (!data.gastos && !Array.isArray(data))) {
        throw new Error("Formato de copia inválido");
      }

      if (data.checksum && typeof validarIntegridadPayload === "function") {
        const payloadAValidar = { ...data };
        delete payloadAValidar.checksum;
        const valido = await validarIntegridadPayload(payloadAValidar, data.checksum);
        if (!valido) {
          throw new Error("Integridad de archivo comprometida (Fallo de Checksum SHA-256)");
        }
      }

      if (data.localStorageBackup && typeof data.localStorageBackup === "object") {
        Object.keys(data.localStorageBackup).forEach(k => {
          localStorage.setItem(k, data.localStorageBackup[k]);
        });
      }

      if (Array.isArray(data)) {
        store.state.gastos = data;
      } else {
        if (data.gastos) store.state.gastos = data.gastos;
        if (data.categorias) store.state.categorias = data.categorias;
        if (data.presupuesto) store.state.presupuesto = data.presupuesto;
        if (data.recurrentes) store.state.recurrentes = data.recurrentes;
        if (data.deudas) store.state.deudas = data.deudas;
        if (data.metas) store.state.metas = data.metas;
        if (data.ingresosFijos) store.state.ingresosFijos = data.ingresosFijos;
        if (data.meta) store.state.meta = data.meta;
      }
      store.saveState();
      return true;
    } catch (err) {
      console.error("[BackupService] Import error, restoring state:", err);
      store.state = rollbackState;
      throw err;
    }
  }
}
