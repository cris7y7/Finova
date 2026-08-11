/**
 * NOVYRA i18n (Internationalization) Service
 */

export const DICTIONARY = {
  es: {
    appTitle: "NOVYRA",
    slogan: "Mejora tu vida",
    resumenTitle: "📊 Resumen Financiero",
    totalGastado: "Total Gastado",
    promedioDiario: "Promedio Diario",
    sinGastos: "Sin gastos en este período.",
    limite: "Límite",
    meta: "Meta de Ahorro",
    presupuestoTitle: "Presupuesto",
    catLabel: "Categoría",
    montoLabel: "Monto",
    descLabel: "Descripción (opcional)",
    fechaLabel: "Fecha",
    btnAgregar: "+ Agregar Gasto",
    btnGuardar: "Guardar",
    btnCancelar: "Cancelar",
    btnBorrar: "Borrar",
    btnEditar: "Editar",
    historialTitle: "📜 Historial de Gastos",
    filtroCat: "Todas las categorías",
    filtroMes: "Mes actual",
    sinGastosHistorial: "No hay gastos registrados.",
    exportarJSON: "📦 Exportar Copia",
    importarJSON: "📥 Importar Copia",
    exportarCSV: "📊 Exportar CSV",
    configTitle: "⚙️ Configuración",
    monedaLabel: "Moneda principal",
    idiomaLabel: "Idioma",
    temaLabel: "Tema visual",
    perfilLabel: "Perfil Activo",
    perfilGastos: (n) => `${n} gasto${n !== 1 ? 's' : ''}`,
    eliminarPerfilConfirm: "Eliminar perfil y todos sus datos asociados?",
    seguridadTitle: "🔒 Seguridad y Bloqueo",
    pinConfigLabel: "Bloqueo por PIN de 4 dígitos",
    bioConfigLabel: "Autenticación Biométrica (Huella / Rostro)",
    pinCambiadoOk: "PIN configurado correctamente 🔒",
    pinIncorrecto: "PIN incorrecto ❌",
    bioNoDisponible: "Biometría no disponible en este dispositivo",
    
    // Presupuesto Zero-Based & Rollover
    zeroBasedTitle: "⚖️ Presupuesto Zero-Based",
    zeroBasedDesc: "Asigna cada peso de tus ingresos a un presupuesto o meta hasta tener $0 sin asignar.",
    ingresosTotales: "Ingresos Totales",
    presupuestadoTotal: "Total Presupuestado",
    sinAsignar: "Por Asignar",
    zeroBasedOk: "🎯 ¡Presupuesto perfecto! Todo tu dinero tiene un propósito.",
    zeroBasedExceso: "⚠️ Has presupuestado más de lo que ingresas.",
    
    // Deudas (Bola de Nieve vs Avalancha)
    deudasTitle: "🤝 Deudas y Préstamos",
    metodoDeudaLabel: "Estrategia de Pago",
    metodoAvalancha: "🏔️ Avalancha (Ahorra intereses)",
    metodoNieve: "❄️ Bola de Nieve (Gana victorias rápidas)",
    quienDebe: "Me deben",
    yoDebo: "Yo debo",
    tasaInteres: "Tasa de Interés Anual (%)",
    pagoMinimo: "Pago Mínimo Mensual",
    mesesLibre: (m) => `Libre de deuda en ${m} meses`,
    
    // IA Agentic
    hIA: "NOVI AI Asesor Financiero",
    navIA: "NOVI AI",
    iaKeyDesc: "NOVI AI analiza tus datos y ejecuta acciones financieras por ti de forma segura.",
    iaPlaceholder: "Escribe o pide a NOVI AI que agregue un gasto, meta o presupuesto...",
    
    // Notificaciones & Toasts
    tGastoOk: "Gasto registrado 💸",
    tGastoEditOk: "Gasto actualizado ✅",
    tGastoElim: "Gasto eliminado 🗑️",
    tMetaOk: "Meta guardada 🎯",
    tPerfilCreadoOk: "Perfil creado ✅",
    tExportOk: "Copia exportada 📦",
    tImportOk: "Copia restaurada ✅",
    tImportMal: "Archivo no válido ❌",
    locale: "es-ES"
  },
  en: {
    appTitle: "NOVYRA",
    slogan: "Enhance your life",
    resumenTitle: "📊 Financial Summary",
    totalGastado: "Total Spent",
    promedioDiario: "Daily Average",
    sinGastos: "No expenses in this period.",
    limite: "Limit",
    meta: "Savings Goal",
    presupuestoTitle: "Budget",
    catLabel: "Category",
    montoLabel: "Amount",
    descLabel: "Description (optional)",
    fechaLabel: "Date",
    btnAgregar: "+ Log Expense",
    btnGuardar: "Save",
    btnCancelar: "Cancel",
    btnBorrar: "Delete",
    btnEditar: "Edit",
    historialTitle: "📜 Expense History",
    filtroCat: "All Categories",
    filtroMes: "Current Month",
    sinGastosHistorial: "No expenses logged.",
    exportarJSON: "📦 Export Backup",
    importarJSON: "📥 Import Backup",
    exportarCSV: "📊 Export CSV",
    configTitle: "⚙️ Settings",
    monedaLabel: "Primary Currency",
    idiomaLabel: "Language",
    temaLabel: "Visual Theme",
    perfilLabel: "Active Profile",
    perfilGastos: (n) => `${n} expense${n !== 1 ? 's' : ''}`,
    eliminarPerfilConfirm: "Delete profile and all its associated data?",
    seguridadTitle: "🔒 Security & Lock",
    pinConfigLabel: "4-Digit PIN Lock",
    bioConfigLabel: "Biometric Authentication (Fingerprint / Face ID)",
    pinCambiadoOk: "PIN configured successfully 🔒",
    pinIncorrecto: "Incorrect PIN ❌",
    bioNoDisponible: "Biometrics not available on this device",
    
    // Zero-Based & Rollover
    zeroBasedTitle: "⚖️ Zero-Based Budget",
    zeroBasedDesc: "Assign every dollar of income to a budget or savings goal until unassigned is $0.",
    ingresosTotales: "Total Income",
    presupuestadoTotal: "Total Budgeted",
    sinAsignar: "Unassigned",
    zeroBasedOk: "🎯 Perfect budget! Every dollar has a job.",
    zeroBasedExceso: "⚠️ You budgeted more than your income.",
    
    // Debts
    deudasTitle: "🤝 Debts & Loans",
    metodoDeudaLabel: "Payoff Strategy",
    metodoAvalancha: "🏔️ Avalanche (Save interest)",
    metodoNieve: "❄️ Snowball (Quick wins)",
    quienDebe: "Owed to me",
    yoDebo: "I owe",
    tasaInteres: "Annual Interest Rate (%)",
    pagoMinimo: "Minimum Monthly Payment",
    mesesLibre: (m) => `Debt-free in ${m} months`,
    
    // AI
    hIA: "NOVI AI Financial Assistant",
    navIA: "NOVI AI",
    iaKeyDesc: "NOVI AI analyzes your data and executes financial actions for you securely.",
    iaPlaceholder: "Type or ask NOVI AI to log an expense, set budget, or goal...",
    
    // Notifications & Toasts
    tGastoOk: "Expense logged 💸",
    tGastoEditOk: "Expense updated ✅",
    tGastoElim: "Expense deleted 🗑️",
    tMetaOk: "Goal saved 🎯",
    tPerfilCreadoOk: "Profile created ✅",
    tExportOk: "Backup exported 📦",
    tImportOk: "Backup restored ✅",
    tImportMal: "Invalid file ❌",
    locale: "en-US"
  }
};

let currentLanguage = localStorage.getItem("idioma") || "es";

export function setLanguage(lang) {
  if (DICTIONARY[lang]) {
    currentLanguage = lang;
    localStorage.setItem("idioma", lang);
  }
}

export function getLanguage() {
  return currentLanguage;
}

export function t(key, ...args) {
  const dict = DICTIONARY[currentLanguage] || DICTIONARY.es;
  const val = dict[key] || DICTIONARY.es[key] || key;
  if (typeof val === "function") {
    return val(...args);
  }
  return val;
}
