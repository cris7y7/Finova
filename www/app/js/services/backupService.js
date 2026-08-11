/**
 * NOVYRA Backup & Restore Engine
 * Handles JSON Backup Exports, Import Sanitization, and CSV Exports.
 */

import { StorageService } from '../core/storage.js';
import { store } from '../core/store.js';

export class BackupService {
  static exportJSON() {
    const profileId = StorageService.getActiveProfileId();
    const data = {
      app: "NOVYRA",
      version: "3.0.0",
      timestamp: new Date().toISOString(),
      profileId,
      gastos: store.state.gastos,
      categorias: store.state.categorias,
      presupuesto: store.state.presupuesto,
      recurrentes: store.state.recurrentes,
      meta: store.state.meta,
      deudas: store.state.deudas,
      metas: store.state.metas,
      ingresosFijos: store.state.ingresosFijos
    };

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

    let csv = "ID,Fecha,Monto,Categoria,Descripcion,MetodoPago\n";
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

  static importJSON(fileText) {
    try {
      const data = JSON.parse(fileText);
      if (!data || (!data.gastos && !Array.isArray(data))) {
        throw new Error("Formato de copia inválido");
      }

      if (Array.isArray(data)) {
        // Direct gastos array import
        store.state.gastos = data;
      } else {
        if (data.gastos) store.state.gastos = data.gastos;
        if (data.categorias) store.state.categorias = data.categorias;
        if (data.presupuesto) store.state.presupuesto = data.presupuesto;
        if (data.deudas) store.state.deudas = data.deudas;
        if (data.metas) store.state.metas = data.metas;
      }
      store.saveState();
      return true;
    } catch (err) {
      console.error("[BackupService] Import error:", err);
      throw new Error("El archivo seleccionado no tiene el formato correcto.");
    }
  }
}
