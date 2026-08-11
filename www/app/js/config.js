// ══════════════════════════════════════════
// NOVYRA CONFIG, ICON MAPS & TRANSLATIONS
// ══════════════════════════════════════════

const HEROICONS_PATHS = {
  "banknote": `<path stroke-linecap="round" stroke-linejoin="round" d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />`,
  "bar-chart-2": `<path stroke-linecap="round" stroke-linejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />`,
  "target": `<path stroke-linecap="round" stroke-linejoin="round" d="M12 21a9 9 0 100-18 9 9 0 000 18zM12 15a3 3 0 100-6 3 3 0 000 6z" />`,
  "clipboard-list": `<path stroke-linecap="round" stroke-linejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 01-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 011.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-.446-.26-.846-.667-1.024l-3.375-1.5a1.125 1.125 0 00-1.058.076l-1.058.706M10.5 3.75a1.5 1.5 0 00-3 0v.75h3v-.75zm0 0a1.5 1.5 0 013 0v.75h-3v-.75z" />`,
  "calendar": `<path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />`,
  "settings": `<path stroke-linecap="round" stroke-linejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 010 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 010-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28zM12 15a3 3 0 100-6 3 3 0 000 6z" />`,
  "trending-up": `<path stroke-linecap="round" stroke-linejoin="round" d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 005.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941" />`,
  "trending-down": `<path stroke-linecap="round" stroke-linejoin="round" d="M2.25 6L9 12.75l4.286-4.286a11.948 11.948 0 014.306 6.43l.776 2.898m0 0l3.182-5.511m-3.182 5.511l-5.511-3.181" />`,
  "users": `<path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />`,
  "bot": `<path stroke-linecap="round" stroke-linejoin="round" d="M8.25 3v1.5M15.75 3v1.5M3 9.75A2.25 2.25 0 015.25 7.5h13.5A2.25 2.25 0 0121 9.75v7.5a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 17.25v-7.5zM9 12h.008v.008H9V12zm6 0h.008v.008H15V12z" />`,
  "shopping-bag": `<path stroke-linecap="round" stroke-linejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />`,
  "lock": `<path stroke-linecap="round" stroke-linejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />`,
  "unlock-keyhole": `<path stroke-linecap="round" stroke-linejoin="round" d="M13.5 10.5V6.75a4.5 4.5 0 119 0v3.75M3.75 21.75h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H3.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />`,
  "key": `<path stroke-linecap="round" stroke-linejoin="round" d="M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1121.75 8.25z" />`,
  "eye": `<path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" /><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />`,
  "eye-off": `<path stroke-linecap="round" stroke-linejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />`,
  "cloud": `<path stroke-linecap="round" stroke-linejoin="round" d="M2.25 15a4.5 4.5 0 004.5 4.5h11.25a4.5 4.5 0 003.09-7.772 4.5 4.5 0 00-7.393-4.206 4.5 4.5 0 00-6.19 2.508C4.55 10.603 2.25 12.533 2.25 15z" />`,
  "flame": `<path stroke-linecap="round" stroke-linejoin="round" d="M15.362 5.214A8.252 8.252 0 0112 21 8.25 8.25 0 016.038 7.048 8.287 8.287 0 009 9.6a8.983 8.983 0 013.361-6.867 8.21 8.21 0 003 2.48z" />`,
  "tag": `<path stroke-linecap="round" stroke-linejoin="round" d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z" /><path stroke-linecap="round" stroke-linejoin="round" d="M6 6h.008v.008H6V6z" />`,
  "sparkles": `<path stroke-linecap="round" stroke-linejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456z" />`,
  "calculator": `<path stroke-linecap="round" stroke-linejoin="round" d="M15.75 15.75h.007v.008h-.007v-.008zm0 1.5h.007v.008h-.007v-.008zm0 1.5h.007v.008h-.007v-.008zm-3-3h.007v.008h-.007v-.008zm0 1.5h.007v.008h-.007v-.008zm0 1.5h.007v.008h-.007v-.008zm-3-3h.007v.008h-.007v-.008zm0 1.5h.007v.008h-.007v-.008zm0 1.5h.007v.008h-.007v-.008zm-3-3h.007v.008h-.007v-.008zm0 1.5h.007v.008h-.007v-.008zm0 1.5h.007v.008h-.007v-.008zM6.75 6.75h10.5a.75.75 0 01.75.75v2.25a.75.75 0 01-.75.75H6.75a.75.75 0 01-.75-.75V7.5a.75.75 0 01.75-.75zM4.5 3h15A2.25 2.25 0 0121 5.25v13.5A2.25 2.25 0 0118.75 21h-13.5A2.25 2.25 0 013 18.75V5.25A2.25 2.25 0 014.5 3z" />`,
  "plus": `<path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />`,
  "trash": `<path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />`,
  "pencil": `<path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" />`,
  "check": `<path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" />`,
  "warning": `<path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />`,
  "bell": `<path stroke-linecap="round" stroke-linejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />`,
  "download": `<path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />`,
  "plug": `<path stroke-linecap="round" stroke-linejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />`
};

const EMOJI_ICON_MAP = {
  "💸": { icon: "banknote", color: "var(--verde)" },
  "📊": { icon: "bar-chart-2", color: "#3b82f6" },
  "🎯": { icon: "target", color: "#f59e0b" },
  "📋": { icon: "clipboard-list", color: "var(--verde)" },
  "📅": { icon: "calendar", color: "#a855f7" },
  "⚙️": { icon: "settings", color: "var(--hint)" },
  "📈": { icon: "trending-up", color: "var(--verde)" },
  "📉": { icon: "trending-down", color: "#ef4444" },
  "👥": { icon: "users", color: "#06b6d4" },
  "🤖": { icon: "bot", color: "var(--verde)" },
  "🛍️": { icon: "shopping-bag", color: "#ec4899" },
  "🔒": { icon: "lock", color: "#f59e0b" },
  "🔓": { icon: "unlock-keyhole", color: "var(--verde)" },
  "🔑": { icon: "key", color: "#f59e0b" },
  "👁️": { icon: "eye", color: "var(--verde)" },
  "🙈": { icon: "eye-off", color: "#ef4444" },
  "☁️": { icon: "cloud", color: "#3b82f6" },
  "🔵": { icon: "cloud", color: "#3b82f6" },
  "💰": { icon: "banknote", color: "#f59e0b" },
  "💳": { icon: "banknote", color: "#a855f7" },
  "🤝": { icon: "users", color: "var(--verde)" },
  "😬": { icon: "target", color: "#ef4444" },
  "🔥": { icon: "flame", color: "#f97316" },
  "🧮": { icon: "calculator", color: "var(--verde)" },
  "🏷️": { icon: "tag", color: "#06b6d4" },
  "📷": { icon: "target", color: "var(--verde)" },
  "🖼️": { icon: "target", color: "var(--text2)" },
  "📖": { icon: "clipboard-list", color: "var(--verde)" },
  "💚": { icon: "target", color: "var(--verde)" },
  "🏠": { icon: "banknote", color: "var(--verde)" },
  "👤": { icon: "users", color: "var(--text2)" },
  "👩": { icon: "users", color: "#ec4899" },
  "👨": { icon: "users", color: "#3b82f6" },
  "👫": { icon: "users", color: "#a855f7" },
  "💼": { icon: "banknote", color: "#f59e0b" },
  "🎓": { icon: "target", color: "#3b82f6" },
  "✈️": { icon: "target", color: "#06b6d4" }
};

function renderSvgIcon(name, size = 18, color = "currentColor", extraClass = "") {
  const path = HEROICONS_PATHS[name] || HEROICONS_PATHS["target"];
  return `<svg class="heroicon ${extraClass}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.8" style="vertical-align:middle;display:inline-block;">${path}</svg>`;
}

function render3DEmoji(char, size = 18) {
  const item = EMOJI_ICON_MAP[char];
  if (!item) return char;
  return renderSvgIcon(item.icon, size, item.color);
}

function reemplazarEmojisA3D(texto) {
  if (!texto) return "";
  let res = String(texto);
  for (const [emoji, cfg] of Object.entries(EMOJI_ICON_MAP)) {
    if (res.includes(emoji)) {
      const svg = renderSvgIcon(cfg.icon, 16, cfg.color);
      res = res.replaceAll(emoji, svg);
    }
  }
  return res;
}

const TR = {
  es: {
    sub: "Mejora tu vida",
    hRegistro: "💸 Registrar Gasto", hResumen: "📊 Resumen del mes", hMeta: "🎯 Meta de ahorro",
    hHistorial: "📋 Historial de gastos", hPres: "📋 Presupuesto por categoría",
    hRec: "🔁 Gastos recurrentes", hGrafica: "📊 Distribución mensual",
    hGrafica6: "📉 Tendencia de 6 meses",
    hCal: "📅 Calendario", hConfig: "⚙️ Configuración",
    hTrends: "📈 Tendencias mensuales", hCatTrend: "🏷️ Por categoría",
    hPerfiles: "👥 Perfiles y cuentas", hDeudas: "💸 Deudas y préstamos", hIA: "🤖 Asistente NOVI AI",
    hRacha: "🔥 Racha de registro", hSemana: "📅 Gastos esta semana",
    hLimiteDiario: "🎯 Límite de gasto diario", hRecMes: "🔔 Recordatorios del mes",
    addcat: "+ Agregar", btnGasto: "Guardar gasto", guardarCambios: "Guardar cambios ✏️",
    guardmeta: "Guardar meta", guardlim: "Guardar límite", guardLimDiario: "Guardar",
    addrec: "+ Agregar recurrente", aplicarrec: "↩ Aplicar al mes actual",
    exportar: "📦 Copia de seguridad (JSON)", exportarCSV: "📊 Exportar a CSV / Excel",
    importar: "📥 Restaurar copia", exportTitle: "💾 Copia de seguridad",
    hoy: "Hoy", mes: "Este mes", prom: "Promedio diario", mayor: "Día de mayor gasto",
    disponible: "Disponible para ahorro", metaDefine: "Define tu meta abajo",
    recDesc: "Gastos fijos que se repiten cada mes (ej: arriendo, suscripciones, servicios).",
    temaTitle: "Apariencia", temaOscuro: "Modo oscuro", temaClaro: "Modo claro",
    idiomaTitle: "Idioma / Language", monedaTitle: "Moneda principal",
    cargando: "Cargando tasas...", tasasTitle: "Tasas de cambio (Base COP)",
    tasaFallback: "Tasas offline activas", monedaActual: "Moneda activa",
    navInicio: "Inicio", navHistorial: "Historial", navPres: "Presupuesto",
    navTrends: "Tendencias", navCal: "Calendario", navConfig: "Ajustes",
    navMenu: "Más", navMetas: "Metas", navDeudas: "Deudas", navPerfiles: "Perfiles", navFinanzas: "Finanzas", navIA: "IA",
    drawerPrincipal: "Principal", drawerAnalisis: "Análisis y Gestión", drawerSistema: "Sistema",
    todosMeses: "Todos los meses", todasCats: "Todas las categorías",
    grafVacio: "Sin gastos registrados en este período.", grafica6vacio: "Datos insuficientes para gráfica histórica.",
    sinGastos: "Sin gastos registrados aún.", sinGastosDia: "Sin gastos en este día",
    sinLimites: "Sin límites de presupuesto configurados.", sinRec: "Sin gastos recurrentes configurados.",
    totalDia: "Total del día", total: "Total", totalFijo: "Total fijo mensual",
    mensual: "mensual", gastoRec: "Gasto recurrente",
    pMonto: "Monto", pNuevaCat: "Nueva categoría...", pNota: "Nota (opcional)...",
    pIngreso: "Ingreso mensual", pMeta: "Meta de ahorro mensual",
    pLim: "Límite mensual para esta categoría", pLimiteDiario: "Límite de gasto por día",
    pRecNom: "Nombre (ej: Netflix, Arriendo)", pRecMonto: "Monto mensual",
    pBuscar: "Buscar por nota, categoría o monto...",
    dias: ["Lu", "Ma", "Mi", "Ju", "Vi", "Sa", "Do"],
    diasCortos: ["L", "M", "M", "J", "V", "S", "D"],
    trendMesAct: "Este mes", trendMesAnt: "Mes anterior", trendProy: "Proyección fin de mes",
    trendProyLabel: "Proyección", trendPresupLabel: "Meta de gasto", trendSinDatos: "Registra gastos para visualizar tendencias.",
    perfilesDesc: "Cambia entre perfiles para gestionar finanzas independientes.",
    crearPerfil: "+ Crear perfil", pNuevoNombrePH: "Nombre del perfil",
    perfilActivo: "Activo", perfilGastos: (n) => `${n} gasto${n !== 1 ? 's' : ''}`,
    eliminarPerfil: "¿Eliminar este perfil? Todos sus datos serán eliminados.",
    deudaNombrePH: "Nombre (persona o entidad)", deudaMontoPH: "Monto", deudaDescPH: "Descripción (opcional)",
    opDebo: "😬 Yo debo", opMeDeben: "🤝 Me deben",
    nuevaDeudaTitle: "+ Nueva deuda / préstamo", addDeuda: "+ Agregar",
    deudaPagada: "Pagada", deudaVence: "Vence:", sinDeudas: "Sin deudas o préstamos registrados.",
    deudaVenceHoy: "🔔 Vence hoy", deudaVenceMañana: "⚠️ Vence mañana",
    tDeudaOk: "Deuda registrada 💸", tDeudaElim: "Deuda eliminada 🗑️", tDeudaVenceMal: "Por favor completa nombre y monto",
    limiteDiarioBien: "✅ Dentro del límite diario",
    limiteDiarioAlerta: (p) => `⚠️ ${p}% del límite diario`,
    limiteDiarioSuperado: "🚨 Límite diario superado",
    limiteDiarioOk: (v) => `Límite diario: ${v} ✅`,
    limiteDiarioNoConf: "Sin límite diario configurado.",
    ordFecha: "Fecha", ordMonto: "Monto", ordCat: "Categoría",
    etiquetaLabel: "Etiqueta (opcional)",
    lblFecha: "Fecha", lblCategoria: "Categoría", lblCatRapidas: "Categorías rápidas",
    tagNinguna: "— Ninguna", tagNecesario: "✅ Necesario", tagLujo: "💜 Lujo", tagUrgente: "🔴 Urgente", tagAhorro: "💙 Ahorro",
    footerDescargar: "Descargar para Android", footerTerminos: "Términos y condiciones", footerPrivacidad: "Política de privacidad",
    fotoLabel: "📷 Foto del recibo (opcional)", fotoCamara: "Cámara", fotoGaleria: "Galería",
    ob0Titulo: "Bienvenido a NOVYRA", ob0Desc: "Tu asistente de finanzas personales. Controla tu presupuesto, programa recordatorios y cumple tus metas.", ob0Btn: "Empezar",
    ob1Titulo: "¿Cuál es tu ingreso mensual?", ob1Desc: "Te ayudaremos a calcular cuánto puedes gastar y ahorrar cada mes. Puedes cambiarlo luego.", ob1Btn: "Continuar", ob1Skip: "Saltar",
    ob2Titulo: "Elige tu moneda principal", ob2Desc: "Todos tus gastos y resúmenes se visualizarán en esta moneda.", ob2Btn: "Continuar",
    ob3Titulo: "Recordatorios de pagos 🔔", ob3Desc: "Toca cualquier día en el calendario para programar alertas de pagos pendientes.", ob3Btn: "¡Entendido!", ob3Skip: "Siguiente",
    ob4Titulo: "¡Todo listo! 🎉", ob4Desc: "¿Te gustaría ver un tutorial rápido sobre cómo funciona NOVYRA?", ob4Btn: "Ver tutorial 📖", ob4Skip: "Comenzar →",
    tutTitle: "📖 Tutorial", tutBtn: "📖 Ver tutorial", verTutorial: "Ver tutorial",
    tut: [
      { icon: "💸", titulo: "1. Registro Rápido & Teclado Calculadora", desc: "Ingresa gastos en segundos. Escribe expresiones matemáticas directas (ej: 15000 + 5000), asigna categorías, etiquetas (✅ Necesario, 💜 Lujo) y adjunta fotos de tus recibos." },
      { icon: "🤖", titulo: "2. NOVI AI Asesor & Escáner OCR", desc: "Tu coach financiero con Inteligencia Artificial. Obtén diagnósticos semanales de hábitos, recomendaciones de ahorro, simulador de compras y escaneo inteligente de facturas." },
      { icon: "📊", titulo: "3. Presupuestos por Categoría & Alertas", desc: "Establece topes mensuales para comida, ocio y servicios. Recibe notificaciones y resplandor de advertencia cuando estés cerca de alcanzarlos o superarlos." },
      { icon: "🎯", titulo: "4. Metas de Ahorro, Límite Diario & Racha", desc: "Monitorea tu tope de gasto diario, ahorra para tus metas con barras de progreso interactivas y mantén tu racha diaria de registro activa para crear hábitos sólidos." },
      { icon: "🔒", titulo: "5. Suite de Seguridad & Modo Incógnito", desc: "Protege NOVYRA con PIN de 4 dígitos, Desbloqueo Biométrico (Huella/FaceID), Cifrado AES-256 local y el botón Modo Incógnito (👁️/🙈) para ocultar saldos en lugares públicos." },
      { icon: "☁️", titulo: "6. Copia en la Nube con Google Drive v3.5", desc: "Respaldo automático con sincronización de 2s, detección bidireccional de copias más recientes de otros dispositivos, historial de snapshots por fecha y cifrado E2E." },
      { icon: "💼", titulo: "7. Valor Neto, Flujo de Caja & Multi-Perfil", desc: "Administra tu dinero en cuentas bancarias, efectivo e inversiones en Valor Neto, controla deudas pendientes y gestiona múltiples perfiles (Personal/Trabajo)." }
    ],
    csvTitle: "🏦 Importar extracto bancario",
    csvDesc: "Sube un archivo CSV de tu banco. NOVYRA detectará automáticamente fechas, montos y descripciones.",
    csvImportar: "✅ Importar gastos detectados", csvPreviewTit: "Vista previa:",
    csvOk: (n) => `${n} gasto${n !== 1 ? 's' : ''} importado${n !== 1 ? 's' : ''} ✅`, csvVacio: "No se detectaron gastos válidos", csvError: "Error al leer el archivo CSV",
    notifTitle: "🔔 Notificaciones", btnActivarNotif: "🔔 Activar notificaciones", btnProbarNotif: "🧪 Alerta de prueba",
    notifActivas: "Notificaciones activadas ✅", notifInactivas: "No activadas",
    notifBloqueadas: "Bloqueadas — actívalas en los Ajustes de tu dispositivo", notifNoSop: "No disponibles en este navegador",
    notifBienvenidaTitulo: "NOVYRA Activado 🎉", notifBienvenidaCuerpo: "Recibirás alertas oportunas de presupuesto y ahorro.",
    notifPruebaTitulo: "NOVYRA — Prueba 🧪", notifPruebaCuerpo: "Las notificaciones están funcionando correctamente.",
    recuerdoTitle: "⏰ Recordatorios", recuerdoHoraLabel: "Recordatorio diario a hora fija", recuerdoHoraBtn: "Guardar",
    recuerdo24hLabel: "Alerta tras 24h sin registros", recuerdo24hOn: "Activado", recuerdo24hOff: "Desactivado",
    recuerdoHoraActivo: (h) => `Activo · Todos los días a las ${h}`, recuerdoHoraInactivo: "No configurado",
    recuerdo24hActivoEstado: "Activo · Alerta tras 24h de inactividad", recuerdo24hInactivo: "Desactivado",
    recuerdoTituloSinGastos: "📝 ¿Registraste tus gastos hoy?", recuerdoCuerpoSinGastos: "Aún no has ingresado gastos hoy. ¡Abre NOVYRA y mantén tus datos al día!",
    recuerdoTituloConGastos: "📊 Resumen diario", recuerdoCuerpoConGastos: (t) => `Hoy gastaste ${t}. ¡Excelente control!`,
    recuerdo24hTitulo: "⏰ 24h sin registros", recuerdo24hCuerpo: "No has registrado ningún gasto en las últimas 24 horas.",
    peligroTitle: "⚠️ Zona de peligro", resetBtn: "🗑️ Eliminar todos los datos del perfil",
    resetConfirm: "¿Estás seguro? Se borrarán PERMANENTEMENTE todos los datos del perfil activo.",
    calTip: "💡 Toca cualquier fecha para revisar gastos o agregar recordatorios de pago.",
    sinRecMes: "Sin recordatorios programados para este mes.",
    recNotifTitulo: "🔔 Recordatorio NOVYRA", recNotifCuerpo: (t) => `Hoy: ${t}`,
    recGuardadoOk: "Recordatorio guardado 🔔", recGuardadoFail: "Por favor escribe un título", recElimOk: "Recordatorio eliminado",
    recFormLabel: "+ Nuevo recordatorio", recGuardarBtn: "🔔 Guardar recordatorio",
    recTipoPago: "💳 Pago", recTipoNota: "📝 Nota", recTipoMeta: "🎯 Meta",
    recInfoBox: "📣 Te notified at the selected time.",
    calcUsar: "✅ Utilizar este valor",
    tCatVacia: "Por favor escribe el nombre de la categoría", tCatExiste: "Esa categoría ya existe", tCatOk: "Categoría agregada ✅",
    tMontoMal: "Ingresa un monto válido", tGastoOk: "Gasto registrado 💸",
    tGastoEditOk: "Gasto actualizado ✅", tGastoElim: "Gasto eliminado 🗑️", tEditando: "Editando gasto ✏️",
    tLimMal: "Ingresa un límite válido", tLimOk: (c) => `Límite para ${c} guardado ✅`,
    tMetaMal: "Por favor ingresa ingreso y meta de ahorro", tMetaOk: "Meta guardada 🎯",
    tRecMal: "Completa nombre y monto", tRecOk: "Elemento recurrente agregado 🔁", tRecElim: "Elemento recurrente eliminado",
    tRecVacio: "No tienes elementos recurrentes", tRecYa: "Ya fueron aplicados este mes ✅", tRecN: (n) => `${n} recurrente${n !== 1 ? 's' : ''} aplicado${n !== 1 ? 's' : ''} ✅`,
    tExportOk: "Copia de seguridad exportada 📦", tExportCSVOk: "Archivo CSV exportado 📊",
    tSinArchivo: "Por favor selecciona un archivo", tImportOk: "Copia de seguridad restaurada ✅", tImportMal: "Formato de archivo inválido ❌", tImportErr: "Error al leer el archivo ❌",
    tPerfilCreadoOk: "Perfil creado ✅", tPerfilNomVacio: "Ingresa un nombre para el perfil",
    tPerfilActivo: (n) => `Perfil activo: ${n}`, tPerfilElim: "Perfil eliminado", tResetOk: "Datos eliminados 🗑️",
    hPerfilesSec: "Perfiles y Cuentas", perfilesDescSec: "Cambia entre perfiles para gestionar finanzas completamente separadas (ej: Personal, Trabajo, Hogar).",
    crearPerfilTitleSec: "+ Crear nuevo perfil", crearPerfilBtnSec: "+ Crear perfil",
    tSupera: (c) => `⚠️ ¡Superaste el límite para ${c}!`, tCerca: (c, p) => `⚡ Cerca del límite en ${c} (${p}%)`,
    tMonedaOk: (c) => `Moneda cambiada a ${c} 💱`, tIdiomaOk: "Idioma actualizado ✅", tTemaOk: "Tema actualizado ✅",
    metaAlcanza: (m) => `✅ Meta de ahorro de ${m} alcanzable`, metaSuperada: "❌ Tus gastos superan el ingreso total", metaFaltan: (f) => `⚡ Faltan ${f} para alcanzar la meta`,
    diaLabel: (d) => `Gastos del ${d}`, limiteSup: "⚠️ Límite superado", limiteCerca: "⚡ Cerca del límite",
    leyendaSin: "Registra gastos para visualizar umbrales",
    tNotifOk: "Notificaciones activadas 🔔", tNotifDenegada: "Permiso de notificaciones denegado ❌",
    tNotifNoSop: "Notificaciones no disponibles", tNotifError: "Error al activar notificaciones",
    tNotifPrimero: "Por favor activa las notificaciones primero", tNotifPruebaOk: "Notificación de prueba enviada ✅",
    recuerdoHoraOk: (h) => `Recordatorio diario a las ${h} ✅`, recuerdoHoraSinNotif: "Activa las notificaciones primero",
    recuerdo24hOkOn: "Alerta de 24h activada ✅", recuerdo24hOkOff: "Alerta de 24h desactivada",
    cntGastos: (n) => `${n} gasto${n !== 1 ? 's' : ''}`, locale: "es-CO",
    hIA: "Asistente Financiero IA", navIA: "IA", btnReporteIA: "🤖 Generar reporte mensual",
    iaKeyDesc: "NOVYRA AI utiliza el servicio seguro configurado para la aplicación.",
    hMetas: "Metas de ahorro", navMetas: "Metas", nuevaMetaTitle: "+ Nueva meta",
    metaEmojiLabel: "Selecciona un ícono", btnAgregarMeta: "🎯 Crear meta", btnAbonar: "💰 Abonar fondos", btnCancelar: "Cancelar",
    resumenSemanalTitle: "📊 Resumen semanal", resumenSemanalDesc: "Recibe cada domingo un resumen detallado de tus gastos semanales.",
    resumenSemanalOn: "Activado", resumenSemanalOff: "Desactivado",
    driveTitle: "☁️ Copia de seguridad en Google Drive",
    navFinanzas: "Finanzas", hFinanzas: "💰 Resumen Financiero",
    fnValorNeto: "Patrimonio neto", fnActivos: "🏦 Activos y Cuentas", fnNuevoActivo: "+ Nuevo activo",
    fnTipoBanco: "🏦 Cuenta Bancaria", fnTipoEfectivo: "💵 Efectivo", fnTipoInversion: "📈 Inversiones",
    fnBtnAgregarActivo: "+ Agregar activo", fnFlujoCaja: "📊 Flujo de Caja", fnIngresos: "💰 Fuentes de Ingreso Fijo",
    fnIngresosDesc: "Registra tus ingresos fijos para calcular tu flujo de caja neto.",
    fnFrecMensual: "Mensual", fnFrecQuincenal: "Quincenal", fnFrecSemanal: "Semanal", fnBtnAgregarIngreso: "+ Agregar ingreso",
    ob_titulo_0: "Bienvenido a NOVYRA", ob_desc_0: "Tu asistente personal de finanzas con Inteligencia Artificial.",
    ob_feat1_title: "Asistente NOVI AI", ob_feat1_desc: "Chatea y recibe asesoría financiera personalizada",
    ob_feat2_title: "Privacidad y Seguridad Total", ob_feat2_desc: "Cifrado local AES-256 y autenticación biométrica",
    ob_feat3_title: "Escáner OCR de Recibos", ob_feat3_desc: "Fotografía tus facturas y regístralas al instante",
    ob_btn_0: "Empezar →", ob_titulo_1: "Elige tu moneda", ob_desc_1: "Puedes modificarla en cualquier momento desde ajustes.",
    ob_btn_1: "Entrar a NOVYRA →", ob_skip_1: "Saltar por ahora"
  },
  en: {
    sub: "Improve your life",
    hRegistro: "💸 Log Expense", hResumen: "📊 Summary", hMeta: "🎯 Savings Goal",
    hHistorial: "📋 History", hPres: "📋 Category Budget",
    hRec: "🔁 Recurring Expenses", hGrafica: "📊 Monthly Chart",
    hGrafica6: "📉 6-Month Trend",
    hCal: "📅 Calendar", hConfig: "⚙️ Settings",
    hTrends: "📈 Monthly Trends", hCatTrend: "🏷️ By Category",
    hPerfiles: "👥 Profiles", hDeudas: "💸 Debts & Loans", hIA: "🤖 NOVI AI Advisor",
    hRacha: "🔥 Logging Streak", hSemana: "📅 This Week",
    hLimiteDiario: "🎯 Daily Spending Limit", hRecMes: "🔔 Monthly Reminders",
    addcat: "+ Add Category", btnGasto: "Save Expense", guardarCambios: "Save changes ✏️",
    guardmeta: "Save goal", guardlim: "Save limit", guardLimDiario: "Save",
    addrec: "+ Add recurring", aplicarrec: "↩ Apply to current month",
    exportar: "📦 Backup (JSON)", exportarCSV: "📊 Export CSV / Excel",
    importar: "📥 Restore Backup", exportTitle: "💾 Data Backup",
    hoy: "Today", mes: "This month", prom: "Daily avg.", mayor: "Highest spending day",
    disponible: "Available for savings", metaDefine: "Set your goal below",
    recDesc: "Rent, subscriptions, public utilities.",
    temaTitle: "Appearance", temaOscuro: "Dark mode", temaClaro: "Light mode",
    idiomaTitle: "Language / Idioma", monedaTitle: "Primary currency",
    cargando: "Loading exchange rates...", tasasTitle: "Live Exchange Rates (COP Base)",
    tasaFallback: "Offline rates active", monedaActual: "Active Currency",
    navInicio: "Home", navHistorial: "History", navPres: "Budget",
    navTrends: "Trends", navCal: "Calendar", navConfig: "Settings",
    navMenu: "More", navMetas: "Goals", navDeudas: "Debts", navPerfiles: "Profiles", navFinanzas: "Finance", navIA: "AI",
    drawerPrincipal: "Main", drawerAnalisis: "Analysis & Tools", drawerSistema: "System",
    todosMeses: "All months", todasCats: "All categories",
    grafVacio: "No expenses recorded in this period.", grafica6vacio: "Not enough historical data.",
    sinGastos: "No expenses recorded yet.", sinGastosDia: "No expenses on this day",
    sinLimites: "No category budget limits configured.", sinRec: "No recurring expenses configured.",
    totalDia: "Day total", total: "Total", totalFijo: "Fixed monthly total",
    mensual: "monthly", gastoRec: "Recurring expense",
    pMonto: "Amount", pNuevaCat: "New category...", pNota: "Note (optional)...",
    pIngreso: "Monthly income", pMeta: "Monthly savings goal",
    pLim: "Monthly limit for this category", pLimiteDiario: "Daily spending limit",
    pRecNom: "Name (e.g. Netflix, Rent)", pRecMonto: "Monthly amount",
    pBuscar: "Search by note, category or amount...",
    dias: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    diasCortos: ["M", "T", "W", "T", "F", "S", "S"],
    trendMesAct: "This month", trendMesAnt: "Last month", trendProy: "Month-end projection",
    trendProyLabel: "Projection", trendPresupLabel: "Spending goal", trendSinDatos: "Log expenses to view trends.",
    perfilesDesc: "Switch profiles to manage separate accounts & finances.",
    crearPerfil: "+ Create profile", pNuevoNombrePH: "Profile name",
    perfilActivo: "Active", perfilGastos: (n) => `${n} expense${n !== 1 ? 's' : ''}`,
    eliminarPerfil: "Delete this profile? All its data will be lost.",
    deudaNombrePH: "Name (person or entity)", deudaMontoPH: "Amount", deudaDescPH: "Description (optional)",
    opDebo: "😬 I owe", opMeDeben: "🤝 Owed to me",
    nuevaDeudaTitle: "+ New debt / loan", addDeuda: "+ Add",
    deudaPagada: "Paid", deudaVence: "Due:", sinDeudas: "No debts or loans registered.",
    deudaVenceHoy: "🔔 Due today", deudaVenceMañana: "⚠️ Due tomorrow",
    tDeudaOk: "Debt logged 💸", tDeudaElim: "Debt deleted 🗑️", tDeudaVenceMal: "Please enter name and amount",
    limiteDiarioBien: "✅ Within daily limit",
    limiteDiarioAlerta: (p) => `⚠️ ${p}% of daily limit`,
    limiteDiarioSuperado: "🚨 Daily limit exceeded",
    limiteDiarioOk: (v) => `Daily limit: ${v} ✅`,
    limiteDiarioNoConf: "No daily limit configured.",
    ordFecha: "Date", ordMonto: "Amount", ordCat: "Category",
    etiquetaLabel: "Tag (optional)",
    lblFecha: "Date", lblCategoria: "Category", lblCatRapidas: "Quick Categories",
    tagNinguna: "— None", tagNecesario: "✅ Necessary", tagLujo: "💜 Luxury", tagUrgente: "🔴 Urgent", tagAhorro: "💙 Savings",
    footerDescargar: "Download for Android", footerTerminos: "Terms & Conditions", footerPrivacidad: "Privacy Policy",
    fotoLabel: "📷 Receipt photo (optional)", fotoCamara: "Camera", fotoGaleria: "Gallery",
    ob0Titulo: "Welcome to NOVYRA", ob0Desc: "Your personal finance manager. Track expenses, control your budget, and achieve your savings goals.", ob0Btn: "Get Started",
    ob1Titulo: "What is your monthly income?", ob1Desc: "We'll help you calculate how much you can spend and save. You can change this anytime.", ob1Btn: "Continue", ob1Skip: "Skip",
    ob2Titulo: "Choose your primary currency", ob2Desc: "All your expenses and summaries will be displayed in this currency.", ob2Btn: "Continue",
    ob3Titulo: "Payment Reminders 🔔", ob3Desc: "Tap any day on the calendar to set up payment reminders.", ob3Btn: "Got it!", ob3Skip: "Next",
    ob4Titulo: "You're all set! 🎉", ob4Desc: "Would you like a quick walkthrough of NOVYRA's features?", ob4Btn: "View Tutorial 📖", ob4Skip: "Start →",
    tutTitle: "📖 Tutorial", tutBtn: "📖 View Tutorial", verTutorial: "View Tutorial",
    tut: [
      { icon: "💸", titulo: "1. Quick Logging & Calculator Keyboard", desc: "Log expenses in seconds. Write direct math expressions (e.g. 15000 + 5000), assign categories, tags (✅ Necessary, 💜 Luxury), and attach receipt photos." },
      { icon: "🤖", titulo: "2. NOVI AI Advisor & OCR Receipt Scanner", desc: "Your AI financial coach. Get weekly habit diagnostics, savings recommendations, purchase simulator, and smart invoice scanning." },
      { icon: "📊", titulo: "3. Category Budgets & Alerts", desc: "Set monthly caps for food, leisure, and utilities. Receive notifications and glow warnings when approaching or exceeding limits." },
      { icon: "🎯", titulo: "4. Savings Goals, Daily Limit & Streak", desc: "Monitor your daily spending cap, save for goals with interactive progress bars, and maintain your active daily streak." },
      { icon: "🔒", titulo: "5. Security Suite & Privacy Mode", desc: "Protect NOVYRA with 4-digit PIN, Biometric Unlock (Fingerprint/FaceID), local AES-256 Encryption, and Privacy Mode (👁️/🙈) to hide balances in public." },
      { icon: "☁️", titulo: "6. Cloud Sync with Google Drive v3.5", desc: "Automatic background backup with 2s sync, bi-directional cloud copy detection from other devices, date snapshot history, and E2E encryption." },
      { icon: "💼", titulo: "7. Net Worth, Cash Flow & Multi-Profile", desc: "Track bank accounts, cash, and investments in Net Worth, control pending debts, and manage multiple profiles (Personal/Work)." }
    ],
    csvTitle: "🏦 Import Bank Statement",
    csvDesc: "Upload a CSV file from your bank. NOVYRA automatically detects dates, amounts, and descriptions.",
    csvImportar: "✅ Import Detected Expenses", csvPreviewTit: "Preview:",
    csvOk: (n) => `${n} expense${n !== 1 ? 's' : ''} imported ✅`, csvVacio: "No valid expenses detected", csvError: "Error reading CSV file",
    notifTitle: "🔔 Notifications", btnActivarNotif: "🔔 Enable Notifications", btnProbarNotif: "🧪 Test Alert",
    notifActivas: "Notifications enabled ✅", notifInactivas: "Not enabled",
    notifBloqueadas: "Blocked — enable in System Settings", notifNoSop: "Not supported in this browser",
    notifBienvenidaTitulo: "NOVYRA Enabled 🎉", notifBienvenidaCuerpo: "You will receive budget and savings alerts.",
    notifPruebaTitulo: "NOVYRA — Test Alert 🧪", notifPruebaCuerpo: "Notifications are working correctly.",
    recuerdoTitle: "⏰ Reminders", recuerdoHoraLabel: "Daily fixed-time reminder", recuerdoHoraBtn: "Save",
    recuerdo24hLabel: "Alert if no expenses logged in 24h", recuerdo24hOn: "Enabled", recuerdo24hOff: "Disabled",
    recuerdoHoraActivo: (h) => `Active · Every day at ${h}`, recuerdoHoraInactivo: "Not configured",
    recuerdo24hActivoEstado: "Active · Alert after 24h of inactivity", recuerdo24hInactivo: "Disabled",
    recuerdoTituloSinGastos: "📝 Have you logged your expenses today?", recuerdoCuerpoSinGastos: "No expenses recorded today. Open NOVYRA to log them!",
    recuerdoTituloConGastos: "📊 Daily Summary", recuerdoCuerpoConGastos: (t) => `You spent ${t} today. Keep it up!`,
    recuerdo24hTitulo: "⏰ 24h Inactivity Warning", recuerdo24hCuerpo: "You haven't logged any expense in the last 24 hours.",
    peligroTitle: "⚠️ Danger Zone", resetBtn: "🗑️ Delete All Profile Data",
    resetConfirm: "Are you sure? ALL data for the active profile will be permanently deleted.",
    calTip: "💡 Tap any date to view expenses or add a payment reminder.",
    sinRecMes: "No reminders scheduled for this month.",
    recNotifTitulo: "🔔 NOVYRA Reminder", recNotifCuerpo: (t) => `Today: ${t}`,
    recGuardadoOk: "Reminder saved 🔔", recGuardadoFail: "Please enter a title", recElimOk: "Reminder deleted",
    recFormLabel: "+ New Reminder", recGuardarBtn: "🔔 Save Reminder",
    recTipoPago: "💳 Payment", recTipoNota: "📝 Note", recTipoMeta: "🎯 Goal",
    recInfoBox: "📣 We'll notify you at the selected time.",
    calcUsar: "✅ Use Value",
    tCatVacia: "Please enter a category name", tCatExiste: "Category already exists", tCatOk: "Category added ✅",
    tMontoMal: "Please enter a valid amount", tGastoOk: "Expense logged 💸",
    tGastoEditOk: "Expense updated ✅", tGastoElim: "Expense deleted 🗑️", tEditando: "Editing expense ✏️",
    tLimMal: "Please enter a valid budget limit", tLimOk: (c) => `Limit for ${c} saved ✅`,
    tMetaMal: "Please enter income and savings goal", tMetaOk: "Savings goal saved 🎯",
    tRecMal: "Please fill in name and amount", tRecOk: "Recurring item added 🔁", tRecElim: "Recurring item deleted",
    tRecVacio: "No recurring expenses configured", tRecYa: "Already applied for this month ✅", tRecN: (n) => `${n} recurring item${n !== 1 ? 's' : ''} applied ✅`,
    tExportOk: "Backup exported 📦", tExportCSVOk: "CSV exported 📊",
    tSinArchivo: "Please select a file first", tImportOk: "Backup restored ✅", tImportMal: "Invalid backup file ❌", tImportErr: "Error reading file ❌",
    tPerfilCreadoOk: "Profile created ✅", tPerfilNomVacio: "Please enter a profile name",
    tPerfilActivo: (n) => `Active Profile: ${n}`, tPerfilElim: "Profile deleted", tResetOk: "Profile data deleted 🗑️",
    hPerfilesSec: "Profiles & Accounts", perfilesDescSec: "Switch between profiles to manage completely separate finances (e.g. Personal, Work, Family).",
    crearPerfilTitleSec: "+ Create New Profile", crearPerfilBtnSec: "+ Create Profile",
    tSupera: (c) => `⚠️ Exceeded budget limit for ${c}!`, tCerca: (c, p) => `⚡ Near budget limit for ${c} (${p}%)`,
    tMonedaOk: (c) => `Currency changed to ${c} 💱`, tIdiomaOk: "Language updated ✅", tTemaOk: "Theme updated ✅",
    metaAlcanza: (m) => `✅ Goal of ${m} is achievable`, metaSuperada: "❌ Expenses exceed total income", metaFaltan: (f) => `⚡ ${f} needed to reach savings goal`,
    diaLabel: (d) => `Expenses for ${d}`, limiteSup: "⚠️ Limit Exceeded", limiteCerca: "⚡ Near Limit",
    leyendaSin: "Log expenses to view thresholds",
    tNotifOk: "Notifications enabled 🔔", tNotifDenegada: "Notification permission denied ❌",
    tNotifNoSop: "Notifications not supported", tNotifError: "Error enabling notifications",
    tNotifPrimero: "Please enable notifications first", tNotifPruebaOk: "Test notification sent ✅",
    recuerdoHoraOk: (h) => `Daily reminder set for ${h} ✅`, recuerdoHoraSinNotif: "Please enable notifications first",
    recuerdo24hOkOn: "24h inactivity alert enabled ✅", recuerdo24hOkOff: "24h inactivity alert disabled",
    cntGastos: (n) => `${n} expense${n !== 1 ? 's' : ''}`, locale: "en-US",
    hIA: "AI Financial Assistant", navIA: "AI", btnReporteIA: "🤖 Generate Monthly Report",
    iaKeyDesc: "NOVYRA AI uses the secure service configured for the app.",
    hMetas: "Savings Goals", navMetas: "Goals", nuevaMetaTitle: "+ New Goal",
    metaEmojiLabel: "Choose an icon", btnAgregarMeta: "🎯 Create Goal", btnAbonar: "💰 Add Funds", btnCancelar: "Cancel",
    resumenSemanalTitle: "📊 Weekly Summary", resumenSemanalDesc: "Receive a summary of your weekly expenses every Sunday.",
    resumenSemanalOn: "Enabled", resumenSemanalOff: "Disabled",
    driveTitle: "☁️ Google Drive Backup",
    navFinanzas: "Finance", hFinanzas: "💰 Finance Overview",
    fnValorNeto: "Net Worth", fnActivos: "🏦 Assets & Accounts", fnNuevoActivo: "+ New Asset",
    fnTipoBanco: "🏦 Bank Account", fnTipoEfectivo: "💵 Cash", fnTipoInversion: "📈 Investment",
    fnBtnAgregarActivo: "+ Add Asset", fnFlujoCaja: "📊 Cash Flow", fnIngresos: "💰 Fixed Income Sources",
    fnIngresosDesc: "Register fixed income sources to calculate your net cash flow.",
    fnFrecMensual: "Monthly", fnFrecQuincenal: "Bi-weekly", fnFrecSemanal: "Weekly", fnBtnAgregarIngreso: "+ Add Income Source",
    ob_titulo_0: "Welcome to NOVYRA", ob_desc_0: "Your AI-powered personal financial assistant.",
    ob_feat1_title: "NOVI AI Assistant", ob_feat1_desc: "Chat and receive personalized financial advice",
    ob_feat2_title: "Total Privacy & Security", ob_feat2_desc: "AES-256 local encryption & biometrics",
    ob_feat3_title: "Receipt Scanner", ob_feat3_desc: "Photograph receipts & log expenses instantly",
    ob_btn_0: "Get Started →", ob_titulo_1: "Choose Your Currency", ob_desc_1: "You can change this anytime in settings.",
    ob_btn_1: "Enter NOVYRA →", ob_skip_1: "Skip for now"
  }
};

// ══════════════════════════════════════════
// PERFILES
// ══════════════════════════════════════════
function initPerfiles() {
  if (!localStorage.getItem("perfiles")) {
    localStorage.setItem("perfiles", JSON.stringify([{ id: "default", nombre: "Personal", emoji: "👤", creado: Date.now() }]));
    localStorage.setItem("perfilActual", "default");
  }
  // Migración de seguridad: si había datos en default__gastos pero no en gastos, recuperarlos
  if (localStorage.getItem("default__gastos")) {
    try {
      let defG = JSON.parse(localStorage.getItem("default__gastos") || "[]");
      let curG = JSON.parse(localStorage.getItem("gastos") || "[]");
      if (defG.length > curG.length) {
        localStorage.setItem("gastos", JSON.stringify(defG));
      }
    } catch(e) {}
    localStorage.removeItem("default__gastos");
  }
}
function getPerfiles() { return JSON.parse(localStorage.getItem("perfiles") || "[]"); }
function getPerfilActual() { return localStorage.getItem("perfilActual") || "default"; }
function claveP(k) {
  const p = getPerfilActual();
  if (p === "default") return k;
  return `${p}__${k}`;
}

function cargarDatosPerfil() {
  try {
    let gData = localStorage.getItem(claveP("gastos"));
    gastos = gData ? JSON.parse(gData) : [];

    let cData = localStorage.getItem(claveP("categorias"));
    categorias = cData ? JSON.parse(cData) : ["Comida", "Transporte", "Ocio", "Servicios", "Otros"];

    let pData = localStorage.getItem(claveP("presupuesto"));
    presupuesto = pData ? JSON.parse(pData) : {};

    let rData = localStorage.getItem(claveP("recurrentes"));
    recurrentes = rData ? JSON.parse(rData) : [];

    let mData = localStorage.getItem(claveP("meta"));
    meta = mData ? JSON.parse(mData) : { ahorro: 0, ingreso: 0 };

    let rcData = localStorage.getItem(claveP("recordatoriosCal"));
    recordatoriosCal = rcData ? JSON.parse(rcData) : {};
  } catch (e) {
    console.error("Error cargando perfil:", e);
  }
}
function guardarDatosPerfil() {
  try {
    localStorage.setItem(claveP("gastos"), JSON.stringify(gastos));
    localStorage.setItem(claveP("categorias"), JSON.stringify(categorias));
    localStorage.setItem(claveP("presupuesto"), JSON.stringify(presupuesto));
    localStorage.setItem(claveP("recurrentes"), JSON.stringify(recurrentes));
    localStorage.setItem(claveP("meta"), JSON.stringify(meta));
    localStorage.setItem(claveP("recordatoriosCal"), JSON.stringify(recordatoriosCal));
  } catch (e) {
    console.error("Error guardando perfil:", e);
  }
}

function renderPerfiles() {
  let cont1 = document.getElementById("listaPerfiles");
  let cont2 = document.getElementById("listaPerfilesSec");
  if (!cont1 && !cont2) return;
  let perfiles = getPerfiles(), actual = getPerfilActual();
  let html = "";
  perfiles.forEach(p => {
    let keyG = p.id === "default" ? "gastos" : `${p.id}__gastos`;
    let rawG = localStorage.getItem(keyG);
    let gs = (JSON.parse(rawG || "[]")).length;
    let esA = p.id === actual;
    html += `<div class="perfil-item ${esA ? "activo-perfil" : ""}" onclick="activarPerfil('${p.id}')">
<div class="perfil-avatar">${p.emoji}</div>
<div class="perfil-info">
  <div class="perfil-nombre">${p.nombre}${esA ? ` <span style="color:var(--verde);font-size:11px;">(${T("perfilActivo")})</span>` : ""}</div>
  <div class="perfil-sub">${T("perfilGastos", gs)}</div>
</div>
${perfiles.length > 1 && !esA ? `<div class="perfil-acciones"><span class="eliminar" onclick="event.stopPropagation();eliminarPerfil('${p.id}')">✕</span></div>` : ""}
</div>`;
  });
  if (cont1) cont1.innerHTML = html;
  if (cont2) cont2.innerHTML = html;
  let pA = perfiles.find(p => p.id === actual);
  let badge = document.getElementById("perfilActualBadge");
  if (badge) { badge.innerText = pA ? `${pA.emoji} ${pA.nombre}` : ""; badge.style.display = perfiles.length > 1 ? "inline-block" : "none"; }
}
function crearPerfil() {
  let nomInput = document.getElementById("nuevoPerfilNombreSec") || document.getElementById("nuevoPerfilNombre");
  let emojiInput = document.getElementById("nuevoPerfilEmojiSec") || document.getElementById("nuevoPerfilEmoji");
  let nom = nomInput ? nomInput.value.trim() : "";
  let emoji = emojiInput ? emojiInput.value : "👤";
  if (!nom) return toast(T("tPerfilNomVacio"), "warn");

  guardarDatosPerfil();

  let id = "p_" + Date.now(), perfiles = getPerfiles();
  perfiles.push({ id, nombre: nom, emoji, creado: Date.now() });
  localStorage.setItem("perfiles", JSON.stringify(perfiles));

  // Inicializar datos independientes para el perfil nuevo
  localStorage.setItem(`${id}__gastos`, JSON.stringify([]));
  localStorage.setItem(`${id}__categorias`, JSON.stringify(["Comida", "Transporte", "Ocio", "Servicios", "Otros"]));
  localStorage.setItem(`${id}__presupuesto`, JSON.stringify({}));
  localStorage.setItem(`${id}__recurrentes`, JSON.stringify([]));
  localStorage.setItem(`${id}__meta`, JSON.stringify({ ahorro: 0, ingreso: 0 }));
  localStorage.setItem(`${id}__recordatoriosCal`, JSON.stringify({}));

  if (document.getElementById("nuevoPerfilNombre")) document.getElementById("nuevoPerfilNombre").value = "";
  if (document.getElementById("nuevoPerfilNombreSec")) document.getElementById("nuevoPerfilNombreSec").value = "";

  activarPerfil(id);
  toast(T("tPerfilCreadoOk"));
}
function activarPerfil(id) {
  if (!id) return;
  // Guardar datos del perfil actual ANTES de cambiar
  guardarDatosPerfil();

  // Cambiar al perfil destino y cargar sus datos aislados
  localStorage.setItem("perfilActual", id);
  cargarDatosPerfil();
  cargarCategorias();
  renderRec();
  rellenarFiltros();
  mostrar();
  renderPerfiles();
  renderRacha();
  renderSemana();
  renderLimiteDiario();

  let p = getPerfiles().find(x => x.id === id);
  toast(T("tPerfilActivo", p?.nombre || id));
}
function eliminarPerfil(id) {
  if (!confirm(T("eliminarPerfil"))) return;
  let perfiles = getPerfiles().filter(p => p.id !== id);
  localStorage.setItem("perfiles", JSON.stringify(perfiles));
  let prefix = id === "default" ? "" : `${id}__`;
  ["gastos", "categorias", "presupuesto", "recurrentes", "meta", "recordatoriosCal"].forEach(k => localStorage.removeItem(id === "default" ? k : `${id}__${k}`));
  if (getPerfilActual() === id) activarPerfil(perfiles[0]?.id || "default");
  renderPerfiles(); toast(T("tPerfilElim"));
}
