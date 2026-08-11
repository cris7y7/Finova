/**
 * NOVYRA Reactive State Engine (Store)
 * Manages reactive data state, zero-based budgeting, debt payoff calculators, pub/sub listeners.
 */

import { StorageService } from './storage.js';

class Store {
  constructor() {
    this.listeners = new Set();

    this.state = {
      gastos: [],
      categorias: ["Comida", "Transporte", "Ocio", "Servicios", "Otros"],
      presupuesto: {},
      recurrentes: [],
      meta: { ahorro: 0, ingreso: 0 },
      deudas: [],
      metas: [],
      ingresosFijos: [],
      recordatoriosCal: {},
      moneda: "USD",
      simboloMoneda: "$",
      metodoDeuda: "avalancha" // 'avalancha' (interés alto) o 'nieve' (monto bajo)
    };
  }

  init() {
    StorageService.initAndMigrate();
    this.loadState();
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify() {
    this.listeners.forEach(fn => fn(this.state));
  }

  loadState() {
    this.state.gastos = StorageService.getItem("gastos", []);
    this.state.categorias = StorageService.getItem("categorias", ["Comida", "Transporte", "Ocio", "Servicios", "Otros"]);
    this.state.presupuesto = StorageService.getItem("presupuesto", {});
    this.state.recurrentes = StorageService.getItem("recurrentes", []);
    this.state.meta = StorageService.getItem("meta", { ahorro: 0, ingreso: 0 });
    this.state.deudas = StorageService.getItem("deudas", []);
    this.state.metas = StorageService.getItem("metas", []);
    this.state.ingresosFijos = StorageService.getItem("ingresosFijos", []);
    this.state.recordatoriosCal = StorageService.getItem("recordatoriosCal", {});
    this.state.moneda = StorageService.getGlobalItem("moneda", "USD");
    this.state.simboloMoneda = StorageService.getGlobalItem("simboloMoneda", "$");
    this.state.metodoDeuda = StorageService.getItem("metodoDeuda", "avalancha");
    this.notify();
  }

  saveState() {
    StorageService.setItem("gastos", this.state.gastos);
    StorageService.setItem("categorias", this.state.categorias);
    StorageService.setItem("presupuesto", this.state.presupuesto);
    StorageService.setItem("recurrentes", this.state.recurrentes);
    StorageService.setItem("meta", this.state.meta);
    StorageService.setItem("deudas", this.state.deudas);
    StorageService.setItem("metas", this.state.metas);
    StorageService.setItem("ingresosFijos", this.state.ingresosFijos);
    StorageService.setItem("recordatoriosCal", this.state.recordatoriosCal);
    StorageService.setItem("metodoDeuda", this.state.metodoDeuda);
    StorageService.setGlobalItem("moneda", this.state.moneda);
    StorageService.setGlobalItem("simboloMoneda", this.state.simboloMoneda);
    this.notify();
  }

  // ══════════════════════════════════════════
  // EXPENSES (GASTOS)
  // ══════════════════════════════════════════
  addGasto({ monto, categoria, descripcion = "", fecha = new Date().toISOString().split("T")[0], metodoPago = "Efectivo" }) {
    const numMonto = parseFloat(monto);
    if (isNaN(numMonto) || numMonto <= 0) throw new Error("Monto de gasto inválido");

    const nuevoGasto = {
      id: Date.now().toString(),
      monto: numMonto,
      categoria: categoria || "Otros",
      descripcion: descripcion.trim(),
      fecha,
      metodoPago,
      creado: Date.now()
    };

    this.state.gastos.unshift(nuevoGasto);
    this.saveState();
    return nuevoGasto;
  }

  updateGasto(id, updatedFields) {
    const idx = this.state.gastos.findIndex(g => g.id === id);
    if (idx !== -1) {
      this.state.gastos[idx] = { ...this.state.gastos[idx], ...updatedFields };
      this.saveState();
      return true;
    }
    return false;
  }

  deleteGasto(id) {
    this.state.gastos = this.state.gastos.filter(g => g.id !== id);
    this.saveState();
  }

  // ══════════════════════════════════════════
  // CATEGORIES & BUDGET (PRESUPUESTO ZERO-BASED)
  // ══════════════════════════════════════════
  addCategory(nombre) {
    const clean = nombre.trim();
    if (!clean) return false;
    if (this.state.categorias.includes(clean)) return false;
    this.state.categorias.push(clean);
    this.saveState();
    return true;
  }

  setBudgetLimit(categoria, limite) {
    const num = parseFloat(limite);
    if (isNaN(num) || num < 0) {
      delete this.state.presupuesto[categoria];
    } else {
      this.state.presupuesto[categoria] = num;
    }
    this.saveState();
  }

  getZeroBasedSummary() {
    const totalIngresos = (this.state.ingresosFijos || []).reduce((acc, i) => acc + (parseFloat(i.monto) || 0), 0) + (parseFloat(this.state.meta.ingreso) || 0);
    const totalPresupuestado = Object.values(this.state.presupuesto).reduce((acc, v) => acc + (parseFloat(v) || 0), 0) + (parseFloat(this.state.meta.ahorro) || 0);
    const porAsignar = totalIngresos - totalPresupuestado;
    return { totalIngresos, totalPresupuestado, porAsignar };
  }

  // ══════════════════════════════════════════
  // DEBTS ENGINE (AVALANCHA VS BOLA DE NIEVE)
  // ══════════════════════════════════════════
  addDebt({ nombre, montoTotal, pagoMinimo = 0, tasaInteres = 0, esPropia = true, fechaVencimiento = "" }) {
    const nuevaDeuda = {
      id: Date.now().toString(),
      nombre: nombre.trim(),
      montoTotal: parseFloat(montoTotal) || 0,
      saldoPendiente: parseFloat(montoTotal) || 0,
      pagoMinimo: parseFloat(pagoMinimo) || 0,
      tasaInteres: parseFloat(tasaInteres) || 0,
      esPropia: Boolean(esPropia),
      fechaVencimiento,
      creada: Date.now()
    };
    this.state.deudas.push(nuevaDeuda);
    this.saveState();
    return nuevaDeuda;
  }

  abonarDeuda(id, montoAbono) {
    const deuda = this.state.deudas.find(d => d.id === id);
    if (deuda) {
      deuda.saldoPendiente = Math.max(0, deuda.saldoPendiente - parseFloat(montoAbono));
      this.saveState();
    }
  }

  calculateDebtPayoffPlan(extraMensual = 0) {
    let list = JSON.parse(JSON.stringify(this.state.deudas.filter(d => d.saldoPendiente > 0 && d.esPropia)));
    if (list.length === 0) return { meses: 0, orden: [], interesTotal: 0 };

    if (this.state.metodoDeuda === 'avalancha') {
      list.sort((a, b) => b.tasaInteres - a.tasaInteres); // Mayor tasa de interés primero
    } else {
      list.sort((a, b) => a.saldoPendiente - b.saldoPendiente); // Menor saldo primero (Bola de nieve)
    }

    let meses = 0;
    let interesTotal = 0;
    let maxIter = 360; // 30 años límite

    while (list.some(d => d.saldoPendiente > 0) && meses < maxIter) {
      meses++;
      let bolaExtra = parseFloat(extraMensual) || 0;

      for (let d of list) {
        if (d.saldoPendiente <= 0) continue;
        const interesMes = (d.saldoPendiente * (d.tasaInteres / 100)) / 12;
        interesTotal += interesMes;
        d.saldoPendiente += interesMes;

        const pago = Math.min(d.saldoPendiente, d.pagoMinimo + bolaExtra);
        d.saldoPendiente -= pago;

        if (d.saldoPendiente <= 0 && bolaExtra > 0) {
          bolaExtra += d.pagoMinimo; // Bola de nieve pasa al siguiente
        }
      }
    }

    return { meses, orden: list.map(l => l.nombre), interesTotal: Math.round(interesTotal) };
  }

  // ══════════════════════════════════════════
  // SAVINGS GOALS (METAS)
  // ══════════════════════════════════════════
  addGoal({ nombre, objetivo, actual = 0, emoji = "🎯", fechaObjetivo = "" }) {
    const nuevaMeta = {
      id: Date.now().toString(),
      nombre: nombre.trim(),
      objetivo: parseFloat(objetivo) || 0,
      actual: parseFloat(actual) || 0,
      emoji,
      fechaObjetivo,
      creada: Date.now()
    };
    this.state.metas.push(nuevaMeta);
    this.saveState();
    return nuevaMeta;
  }

  abonarMeta(id, monto) {
    const meta = this.state.metas.find(m => m.id === id);
    if (meta) {
      meta.actual += parseFloat(monto) || 0;
      this.saveState();
    }
  }

  deleteGoal(id) {
    this.state.metas = this.state.metas.filter(m => m.id !== id);
    this.saveState();
  }
}

export const store = new Store();
