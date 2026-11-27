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
  "plug": `<path stroke-linecap="round" stroke-linejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />`,
  "zap": `<path stroke-linecap="round" stroke-linejoin="round" d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />`,
  "credit-card": `<rect x="2" y="5" width="20" height="14" rx="2" stroke-linecap="round" stroke-linejoin="round" /><line x1="2" y1="10" x2="22" y2="10" stroke-linecap="round" stroke-linejoin="round" />`,
  "camera": `<path stroke-linecap="round" stroke-linejoin="round" d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" /><circle cx="12" cy="13" r="4" stroke-linecap="round" stroke-linejoin="round" />`,
  "image": `<rect x="3" y="3" width="18" height="18" rx="2" ry="2" stroke-linecap="round" stroke-linejoin="round" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" stroke-linecap="round" stroke-linejoin="round" />`,
  "home": `<path stroke-linecap="round" stroke-linejoin="round" d="M3 9.75L12 3l9 6.75V20a1 1 0 01-1 1h-5.25v-6.25h-5.5V21H4a1 1 0 01-1-1V9.75z" />`,
  "briefcase": `<rect x="2" y="7" width="20" height="14" rx="2" ry="2" stroke-linecap="round" stroke-linejoin="round" /><path stroke-linecap="round" stroke-linejoin="round" d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16" />`,
  "shield": `<path stroke-linecap="round" stroke-linejoin="round" d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />`,
  "rocket": `<path stroke-linecap="round" stroke-linejoin="round" d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 00-2.91-.09zM12 15l-3-3a22 22 0 012-3.95A12.88 12.88 0 0122 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 01-4 2z" />`,
  "award": `<circle cx="12" cy="8" r="6" stroke-linecap="round" stroke-linejoin="round" /><path stroke-linecap="round" stroke-linejoin="round" d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11" />`,
  "moon": `<path stroke-linecap="round" stroke-linejoin="round" d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />`,
  "repeat": `<polyline points="17 1 21 5 17 9" stroke-linecap="round" stroke-linejoin="round" /><path stroke-linecap="round" stroke-linejoin="round" d="M3 11V9a4 4 0 014-4h14" /><polyline points="7 23 3 19 7 15" stroke-linecap="round" stroke-linejoin="round" /><path stroke-linecap="round" stroke-linejoin="round" d="M21 13v2a4 4 0 01-4 4H3" />`
};

const EMOJI_ICON_MAP = {
  "💸": { icon: "banknote", color: "var(--verde)" },
  "⚡": { icon: "zap", color: "#10b981" },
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
  "💳": { icon: "credit-card", color: "#a855f7" },
  "🤝": { icon: "users", color: "var(--verde)" },
  "😬": { icon: "warning", color: "#ef4444" },
  "🔥": { icon: "flame", color: "#f97316" },
  "🧮": { icon: "calculator", color: "var(--verde)" },
  "🏷️": { icon: "tag", color: "#06b6d4" },
  "📷": { icon: "camera", color: "var(--verde)" },
  "🖼️": { icon: "image", color: "var(--text2)" },
  "📖": { icon: "clipboard-list", color: "var(--verde)" },
  "💚": { icon: "shield", color: "var(--verde)" },
  "🏠": { icon: "home", color: "var(--verde)" },
  "👤": { icon: "users", color: "var(--text2)" },
  "👩": { icon: "users", color: "#ec4899" },
  "👨": { icon: "users", color: "#3b82f6" },
  "👫": { icon: "users", color: "#a855f7" },
  "💼": { icon: "briefcase", color: "#f59e0b" },
  "🎓": { icon: "award", color: "#3b82f6" },
  "✈️": { icon: "rocket", color: "#06b6d4" },
  "🚀": { icon: "rocket", color: "#38bdf8" },
  "👑": { icon: "award", color: "#eab308" },
  "🏆": { icon: "award", color: "#eab308" },
  "🌱": { icon: "sparkles", color: "#10b981" },
  "💤": { icon: "moon", color: "#64748b" },
  "🔁": { icon: "repeat", color: "#10b981" },
  "🔔": { icon: "bell", color: "#f59e0b" }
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
    exportar: "Copia de seguridad (JSON)", exportarCSV: "Exportar a CSV / Excel",
    importar: "Restaurar copia", exportTitle: "Copia de seguridad",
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
    tutTitle: "Recorrido Interactivo", tutBtn: "Ver tutorial", verTutorial: "Recorrido interactivo de NOVYRA (30s)",
    tut: [
      { icon: "💸", titulo: "1. Pulso Diario y Entrada Rápida", desc: "Registra gastos en segundos escribiendo rápido ('Café 5k'), dictando con tu voz ('Almuerzo 20k') o tomando foto con el Escáner OCR inteligente, que detecta la tienda, la prenda u objeto y el total exacto." },
      { icon: "⚡", titulo: "2. Radar Bancario 24/7", desc: "Activa con 1 toque el detector de notificaciones bancarias. NOVYRA registrará automáticamente tus compras de Nequi, Bancolombia, DaviPlata o Nu incluso con la app cerrada, bloqueando correos y spam al 100%." },
      { icon: "💳", titulo: "3. Billeteras y Tarjetas Espejo Inteligentes", desc: "Crea tus cuentas en 3 segundos con Presets rápidos SIN datos sensibles (cero 16 dígitos ni CVV). Vincula los últimos 4 dígitos para que tu saldo disponible o cupo se descuente automáticamente con cada compra." },
      { icon: "🎯", titulo: "4. Metas, Presupuesto 50/30/20 y Deudas", desc: "Organiza tu dinero con la regla 50/30/20, fija límites mensuales por categoría con alertas visuales, monitorea tus metas con barras de progreso y simula abonos a deudas sin estrés." },
      { icon: "🤖", titulo: "5. NOVI AI y Reportes Contables PDF", desc: "Conversa con tu coach financiero de IA para diagnosticar fugas de dinero, simular compras y exportar reportes ejecutivos en PDF o tarjetas de resumen para compartir por WhatsApp en 1 toque." }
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
    peligroTitle: "Vaciar datos del perfil activo",
    peligroSub: "Borra los gastos, metas y presupuestos de este perfil sin afectar otros perfiles ni tus copias en Google Drive.",
    resetBtn: "Eliminar datos del perfil actual",
    fabricaTitle: "Restablecer App de Fábrica",
    fabricaSub: "Destruye todos los perfiles, cuentas, PIN y datos locales de este dispositivo (requiere doble confirmación).",
    fabricaBtn: "Restablecer aplicación de fábrica",
    resetConfirm: "¿Estás seguro? Se borrarán PERMANENTEMENTE todos los datos del perfil activo.",
    calTip: "💡 Toca cualquier fecha para revisar gastos o agregar recordatorios de pago.",
    sinRecMes: "Sin recordatorios programados para este mes.",
    recNotifTitulo: "🔔 Recordatorio NOVYRA", recNotifCuerpo: (t) => `Hoy: ${t}`,
    recGuardadoOk: "Recordatorio guardado 🔔", recGuardadoFail: "Por favor escribe un título", recElimOk: "Recordatorio eliminado",
    recFormLabel: "+ Nuevo recordatorio", recGuardarBtn: "🔔 Guardar recordatorio",
    recTipoPago: "💳 Pago", recTipoNota: "📝 Nota", recTipoMeta: "🎯 Meta",
    recInfoBox: "🔔 Te notificaremos a la hora seleccionada.",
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
    ob_titulo_0: "Bienvenido a NOVYRA", ob_desc_0: "Arquitectura financiera inteligente con IA, automatización bancaria y privacidad total.",
    ob_feat1_title: "Radar Bancario & Billeteras Espejo", ob_feat1_desc: "Detecta tus compras al instante en Nequi, Bancolombia, Nu y más, sin pedirte claves ni números de tarjeta.",
    ob_feat2_title: "Vision-OCR 2.0, Voz y NOVI AI", ob_feat2_desc: "Escanea tirillas y comprobantes en 1 toque, dicta gastos ('Almuerzo 20k') o conversa con tu copiloto IA.",
    ob_feat3_title: "Bóveda Cero-Conocimiento AES-256", ob_feat3_desc: "Tus datos viven cifrados en tu dispositivo con respaldo privado opcional en tu propio Google Drive.",
    ob_btn_0: "Configurar mi espacio →", ob_titulo_1: "Personaliza tu experiencia", ob_desc_1: "Elige tu divisa base y el nivel de herramientas con el que deseas iniciar.",
    ob_btn_1: "Entrar a NOVYRA →", ob_skip_1: "Hacer recorrido interactivo (30s)",
    selloPrivacidadTitulo: "100% Privado y Seguro (Zero-Knowledge)",
    selloPrivacidadDesc: "NOVYRA NUNCA te pedirá los 16 dígitos de tu tarjeta, CVV ni claves bancarias. Tus cuentas funcionan como un espejo inteligente que se actualiza con tus registros o con las notificaciones de tu banco.",
    verMovimientosBtn: "📋 Ver Movimientos",
    cuadrarSaldoBtn: "⚖️ Cuadrar Saldo",
    ultimos4Label: "Últimos 4 dígitos (Opcional)",
    ultimos4PH: "Ej: 4821 (Para auto-detectar notificaciones)",
    presetsRapidosLabel: "Presets Rápidos a 1 Toque:",
    btnCompartir: "Compartir",
    btnQuickNLP: "Registrar",
    tagsLabel: "#Tags:",
    tagVacaciones: "#Vacaciones",
    tagTrabajo: "#Trabajo",
    tagHogar: "#Hogar",
    tagPareja: "#Pareja",
    tagSalud: "#Salud",
    tagProyecto: "#Proyecto",
    tabSemana: "Semana",
    tabLimite: "Límite",
    tabRacha: "Racha",
    tabMeta: "Meta",
    hRegistroBtn: "Registrar Nuevo Gasto",
    simTitulo: "Simulador de Compra",
    simSub: "Evaluación NOVI AI",
    simDesc: "Ingresa el gasto que deseas realizar para que la IA evalúe si se ajusta a tu presupuesto y meta de ahorro:",
    simMontoLabel: "Monto proyectado",
    simConceptoLabel: "Concepto o producto",
    simBtnEvaluar: "Evaluar con NOVI AI",
    btnTogglePres: "+ Configurar límite de categoría",
    btnToggleRec: "+ Nuevo gasto recurrente",
    btnToggleDeuda: "+ Registrar deuda o préstamo",
    btnTogglePerfil: "+ Crear nuevo perfil",
    btnToggleMeta: "🎯 + Crear nueva meta",
    btnToggleActivo: "+ Agregar activo",
    btnToggleIngreso: "+ Agregar ingreso",
    reportesCardTitulo: "Centro de Reportes & Contabilidad",
    reportesCardSub: "Informes ejecutivos PDF a 300 DPI y exportación Excel multi-campo",
    btnVerInformePDF: "Ver Informe PDF",
    btnExcelCSV: "Excel / CSV",
    btnAbrirPortafolio: "Abrir Portafolio de Inversiones & Interés Compuesto",
    fnTipoInmueble: "🏠 Inmueble / Propiedad",
    fnTipoVehiculo: "🚗 Vehículo",
    cuentasHeaderTitulo: "Billeteras & Tarjetas Espejo Inteligentes",
    cuentasSelloTitulo: "100% Privado y Seguro (Zero-Knowledge)",
    cuentasSelloDesc: "NOVYRA NUNCA te pedirá los 16 dígitos de tu tarjeta, CVV ni claves bancarias. Tus cuentas funcionan como un espejo inteligente que se actualiza con tus registros o con las notificaciones de tu banco.",
    tcVacioTitulo: "Aún no tienes Tarjetas de Crédito",
    tcVacioDesc: "Controla tus cupos disponibles, fechas de corte y simula cuotas sin sorpresas.",
    tcVacioBtn: "Agregar Nueva Tarjeta",
    btnNuevaCuenta: "+ Nueva Cuenta",
    btnNuevaTC: "+ Tarjeta Crédito",
    btnTransferirCuentas: "Transferir Entre Cuentas",
    mncTitulo: "Nueva Cuenta o Tarjeta Espejo",
    mncSelloTitulo: "100% Privado (Zero-Knowledge)",
    mncSelloDesc: "NOVYRA nunca te pedirá claves, CVV ni los 16 dígitos de tu tarjeta. Funciona como un espejo inteligente.",
    mncPresetsLabel: "Presets Rápidos a 1 Toque:",
    mncNombreLabel: "Nombre de la cuenta",
    mncTipoLabel: "Tipo",
    mncMonedaLabel: "Moneda",
    mncSaldoLabel: "Saldo Inicial / Disponible",
    mncUltimos4Label: "Últimos 4 dígitos (Opcional, para auto-detectar notificaciones)",
    btnGuardarCuenta: "Guardar Cuenta",
    transfTitulo: "💸 Transferir entre Cuentas",
    transfOrigenLabel: "Cuenta Origen (Sale dinero)",
    transfDestinoLabel: "Cuenta Destino (Entra dinero)",
    transfMontoLabel: "Monto a Transferir",
    btnRealizarTransf: "Realizar Transferencia",
    notifHistorialTitulo: "Notificaciones Bancarias Capturadas",
    notifHistorialSub: "Historial de alertas detectadas en segundo plano",
    notifHistorialBtnPrueba: "🛠️ Modo Prueba / Diagnóstico",
    ocrTitulo: "Escáner OCR de Recibo",
    ocrComercioLabel: "Establecimiento / Comercio",
    ocrMontoLabel: "Monto Total Pagado",
    ocrFechaLabel: "Fecha de Compra",
    ocrCatLabel: "Categoría Sugerida",
    ocrMetodoLabel: "Método de Pago",
    ocrItemsTitulo: "🛍️ Detalle de artículos detectados:",
    ocrBtnCancelar: "Cancelar",
    ocrBtnConfirmar: "✅ Confirmar y Registrar",
    abonarMontoLabel: "Monto a Abonar ($)",
    abonarCuentaLabel: "Descontar de Cuenta (Opcional)",
    abonarMetaBtnCancelar: "Cancelar",
    abonarMetaBtnConfirmar: "💰 Confirmar",
    abonarDeudaMontoLabel: "Monto del Abono ($)",
    abonarDeudaCuentaLabel: "Descontar de Cuenta",
    abonarDeudaCheckLabel: "Registrar abono como gasto en el historial",
    abonarDeudaBtnCancelar: "Cancelar",
    abonarDeudaBtnConfirmar: "✅ Registrar Abono",
    tcOnboardingTitulo: "Nueva Tarjeta de Crédito Espejo",
    tcOnboardingSub: "Configuración rápida o asistida por IA",
    tcOnboardingSelloTitulo: "100% Privado (Zero-Knowledge)",
    tcOnboardingSelloDesc: "Sin claves, CVV ni los 16 dígitos. NOVYRA solo refleja tu cupo y se sincroniza con alertas de compra.",
    tcPresetsLabel: "Presets Rápidos a 1 Toque:",
    btnMagicVoiceTCTxt: "Llenar con voz (IA)",
    tcNombreLabel: "Nombre de la Tarjeta",
    tcUltimos4Label: "Últimos 4 dígitos (Opcional, para auto-detectar notificaciones)",
    tcCupoLabel: "Cupo Total Aprobado",
    tcCorteLabel: "Día de Corte Mensual",
    tcColorLabel: "Color del Plástico",
    tcBtnCancelar: "Cancelar",
    tcBtnGuardar: "Guardar Tarjeta",
    gastoCuentaLabel: "Cuenta / Medio de Pago",
    gastoCuotasLabel: "Cuotas",
    grpApariencia: "Apariencia",
    grpColorAcento: "Color de acento",
    grpCuentaPerfiles: "Cuenta y perfiles",
    grpIdiomaMoneda: "Idioma y moneda",
    grpNotificaciones: "Notificaciones",
    grpAutomatizacion: "Automatización & Notificaciones Bancarias",
    cfgDetectorTitulo: "Detector de Pagos en Tiempo Real",
    cfgDetectorDesc: "Captura pagos de Bancolombia, Nequi, DaviPlata, Nu, BBVA, Mercado Pago y más de 20 bancos en segundo plano con procesamiento 100% privado y local.",
    cfgAutoRegTitulo: "Auto-Registro Instantáneo",
    cfgAutoRegSub: "Guarda automáticamente los pagos detectados sin preguntar",
    btnPermisosAndroid: "Permisos Android",
    btnBandejaNotifs: "Bandeja & Historial",
    btnBateriaExclusion: "Mantener activo en 2º plano (Sin límite de batería)",
    grpSeguridad: "Seguridad y Privacidad",
    cfgPinTitulo: "Seguridad (PIN)",
    grpDatos: "Datos & Migración Universal",
    cfgMigrarTitulo: "Migrar o Importar Datos",
    cfgMigrarDesc: "Importa tu historial completo desde Monefy, Wallet, 1Money, Bluecoins, Spendee, Excel o extractos bancarios en CSV con detección automática y prevención de duplicados.",
    btnMigracionUniversal: "Abrir Asistente de Migración Universal",
    restaurarJsonLabel: "Restaurar Copia JSON (.json)",
    grpAyuda: "Ayuda",
    grpPeligro: "Zona de peligro",
    dlCuentas: "Cuentas & TC",
    dlCompartido: "Pareja / Grupo",
    dlSuscripciones: "Suscripciones",
    dlNotifs: "Atrapador Bancario",
    dlPatrimonio: "Patrimonio & Inversiones",
    footerDescargarApk: "Descargar para Android",
    footerTerminos: "Términos y condiciones",
    footerPrivacidad: "Política de privacidad",
    pinTitulo: "Ingresa tu PIN",
    pinSub: "Accede a tus finanzas de forma segura",
    btnBioLabel: "Usar huella / Face ID",
    btnPinOlvide: "¿Olvidaste tu PIN? Recuperar con Clave Maestra",
    pinRecupTitulo: "Recuperación de Emergencia",
    pinRecupDesc: "Ingresa la Clave de Respaldo de 8 dígitos que guardaste al configurar tu PIN.",
    btnValidarRecuperacion: "🔓 Validar y Restablecer PIN",
    btnVolverTecladoPin: "Volver al Teclado PIN",
    btnRestablecerFabricaPin: "¿Perdiste tu clave? Restablecer app de fábrica",
    pQuickNLP: "Registro rápido: 'Almuerzo 25k', 'Uber 18500 tarjeta ayer'...",
    pPresVal: "Límite mensual ($)...",
    pRecNom: "Nombre (ej. Netflix, Gimnasio, Arriendo)...",
    pRecMonto: "Monto ($)",
    pActivoNom: "Nombre (ej. CDT Nu, Ahorros, Inmueble)...",
    pActivoMonto: "Monto ($)",
    pIngresoNom: "Nombre (ej. Salario, Arriendo, Freelance)...",
    pIngresoMonto: "Monto ($)",
    pCuentaNom: "Ej. Bancolombia Ahorros, Tarjeta Nu...",
    pCuentaSaldo: "0",
    pCuentaU4: "Ej: 4821",
    pTcNom: "Ej. NuBank, BBVA Visa, Bancolombia Black",
    pTransfMonto: "Ej. 50000",
    pSimMonto: "Ej: 150000",
    pSimConc: "Ej: Zapatillas deportivas, Reloj...",
    pAbonarMonto: "0",
    pAbonarDeudaMonto: "0",
    pDeudaTasa: "Tasa Interés % E.M. (opcional)",
    pNota: "Nota o concepto (ej. Almuerzo con amigos)...",
    pNuevaCat: "Nueva categoría custom..."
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
    exportar: "Backup (JSON)", exportarCSV: "Export CSV / Excel",
    importar: "Restore Backup", exportTitle: "Data Backup",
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
    tutTitle: "Interactive Tour", tutBtn: "View Tutorial", verTutorial: "NOVYRA Interactive Tour (30s)",
    tut: [
      { icon: "💸", titulo: "1. Daily Pulse & Quick Entry", desc: "Log expenses in seconds by typing quickly ('Coffee 5k'), using your voice ('Lunch 20k'), or snapping a receipt photo with the Smart OCR Scanner that extracts store, items, and exact total." },
      { icon: "⚡", titulo: "2. 24/7 Bank Radar", desc: "Enable background bank notification detection with 1 tap. NOVYRA automatically captures payments and transfers from your bank apps even when closed, blocking emails and spam." },
      { icon: "💳", titulo: "3. Smart Mirror Wallets & Cards", desc: "Create mirror accounts in 3 seconds with 1-Tap Presets WITHOUT entering sensitive data (zero 16 digits or CVV). Link last 4 digits to auto-sync available balances and credit limits." },
      { icon: "🎯", titulo: "4. Goals, 50/30/20 Budget & Debts", desc: "Organize your money with 50/30/20 budgets, set category limits with visual alerts, track savings goals with interactive progress bars, and simulate debt payoffs." },
      { icon: "🤖", titulo: "5. NOVI AI & Executive PDF Reports", desc: "Chat with your AI financial coach to diagnose spending leaks, simulate purchases, and export executive PDF reports or summary cards to share via WhatsApp in 1 tap." }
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
    peligroTitle: "Clear Active Profile Data",
    peligroSub: "Deletes expenses, goals, and budgets for this profile without affecting other profiles or your Google Drive backups.",
    resetBtn: "Delete current profile data",
    fabricaTitle: "Factory Reset App",
    fabricaSub: "Permanently wipes all profiles, accounts, PIN, and local data on this device (requires double confirmation).",
    fabricaBtn: "Factory reset application",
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
    ob_titulo_0: "Welcome to NOVYRA", ob_desc_0: "Intelligent financial architecture powered by AI, bank automation, and total privacy.",
    ob_feat1_title: "Bank Radar & Smart Mirror Wallets", ob_feat1_desc: "Automatically logs expenses from bank notifications without asking for passwords or card numbers.",
    ob_feat2_title: "Vision-OCR 2.0, Voice & NOVI AI", ob_feat2_desc: "Scan receipts in 1 tap, dictate expenses ('Lunch 20k'), or consult your AI financial copilot.",
    ob_feat3_title: "Zero-Knowledge AES-256 Vault", ob_feat3_desc: "Encrypted locally on your device with optional private backups to your own Google Drive.",
    ob_btn_0: "Configure my workspace →", ob_titulo_1: "Customize Your Workspace", ob_desc_1: "Select your primary currency and initial workspace profile.",
    ob_btn_1: "Enter NOVYRA →", ob_skip_1: "Take interactive tour (30s)",
    selloPrivacidadTitulo: "100% Private & Secure (Zero-Knowledge)",
    selloPrivacidadDesc: "NOVYRA NEVER asks for your 16 card digits, CVV, or banking passwords. Your accounts function as a smart mirror updated by your entries or bank notifications.",
    verMovimientosBtn: "📋 View Transactions",
    cuadrarSaldoBtn: "⚖️ Reconcile Balance",
    ultimos4Label: "Last 4 digits (Optional)",
    ultimos4PH: "E.g. 4821 (To auto-detect notifications)",
    presetsRapidosLabel: "1-Tap Quick Presets:",
    btnCompartir: "Share",
    btnQuickNLP: "Quick Log",
    tagsLabel: "#Tags:",
    tagVacaciones: "#Vacation",
    tagTrabajo: "#Work",
    tagHogar: "#Home",
    tagPareja: "#Couple",
    tagSalud: "#Health",
    tagProyecto: "#Project",
    tabSemana: "Week",
    tabLimite: "Limit",
    tabRacha: "Streak",
    tabMeta: "Goal",
    hRegistroBtn: "Log New Expense",
    simTitulo: "Purchase Simulator",
    simSub: "NOVI AI Evaluation",
    simDesc: "Enter the expense you plan to make to let AI evaluate if it fits your budget and savings goal:",
    simMontoLabel: "Projected Amount",
    simConceptoLabel: "Item or Description",
    simBtnEvaluar: "Evaluate with NOVI AI",
    btnTogglePres: "+ Set category limit",
    btnToggleRec: "+ New recurring expense",
    btnToggleDeuda: "+ Add debt or loan",
    btnTogglePerfil: "+ Create new profile",
    btnToggleMeta: "🎯 + Create new goal",
    btnToggleActivo: "+ Add asset",
    btnToggleIngreso: "+ Add income source",
    reportesCardTitulo: "Reports & Accounting Center",
    reportesCardSub: "Executive 300 DPI PDF reports & multi-field Excel export",
    btnVerInformePDF: "View PDF Report",
    btnExcelCSV: "Excel / CSV",
    btnAbrirPortafolio: "Open Investment Portfolio & Compound Interest",
    fnTipoInmueble: "🏠 Real Estate / Property",
    fnTipoVehiculo: "🚗 Vehicle",
    cuentasHeaderTitulo: "Smart Mirror Wallets & Cards",
    cuentasSelloTitulo: "100% Private & Secure (Zero-Knowledge)",
    cuentasSelloDesc: "NOVYRA NEVER asks for your 16 card digits, CVV, or banking passwords. Your accounts function as a smart mirror updated by your entries or bank notifications.",
    tcVacioTitulo: "No Credit Cards Added Yet",
    tcVacioDesc: "Track credit limits, closing dates, and simulate installments without surprises.",
    tcVacioBtn: "Add New Card",
    btnNuevaCuenta: "+ New Account",
    btnNuevaTC: "+ Credit Card",
    btnTransferirCuentas: "Transfer Between Accounts",
    mncTitulo: "New Account or Mirror Card",
    mncSelloTitulo: "100% Private (Zero-Knowledge)",
    mncSelloDesc: "NOVYRA never asks for passwords, CVV or 16 card digits. Functions as a smart mirror.",
    mncPresetsLabel: "1-Tap Quick Presets:",
    mncNombreLabel: "Account Name",
    mncTipoLabel: "Type",
    mncMonedaLabel: "Currency",
    mncSaldoLabel: "Initial / Available Balance",
    mncUltimos4Label: "Last 4 digits (Optional, for bank notifications)",
    btnGuardarCuenta: "Save Account",
    transfTitulo: "💸 Transfer Between Accounts",
    transfOrigenLabel: "Source Account (Outgoing)",
    transfDestinoLabel: "Destination Account (Incoming)",
    transfMontoLabel: "Amount to Transfer",
    btnRealizarTransf: "Execute Transfer",
    notifHistorialTitulo: "Captured Bank Notifications",
    notifHistorialSub: "History of alerts captured in background",
    notifHistorialBtnPrueba: "🛠️ Diagnostic / Test Mode",
    ocrTitulo: "Receipt OCR Scanner",
    ocrComercioLabel: "Store / Merchant",
    ocrMontoLabel: "Total Amount Paid",
    ocrFechaLabel: "Purchase Date",
    ocrCatLabel: "Suggested Category",
    ocrMetodoLabel: "Payment Method",
    ocrItemsTitulo: "🛍️ Detected Item Details:",
    ocrBtnCancelar: "Cancel",
    ocrBtnConfirmar: "✅ Confirm & Save",
    abonarMontoLabel: "Contribution Amount ($)",
    abonarCuentaLabel: "Deduct from Account (Optional)",
    abonarMetaBtnCancelar: "Cancel",
    abonarMetaBtnConfirmar: "💰 Confirm",
    abonarDeudaMontoLabel: "Payment Amount ($)",
    abonarDeudaCuentaLabel: "Deduct from Account",
    abonarDeudaCheckLabel: "Log payment as expense in history",
    abonarDeudaBtnCancelar: "Cancel",
    abonarDeudaBtnConfirmar: "✅ Register Payment",
    tcOnboardingTitulo: "New Mirror Credit Card",
    tcOnboardingSub: "Fast or AI-assisted setup",
    tcOnboardingSelloTitulo: "100% Private (Zero-Knowledge)",
    tcOnboardingSelloDesc: "No passwords, CVV or 16 digits. NOVYRA only mirrors your limit and syncs with purchase alerts.",
    tcPresetsLabel: "1-Tap Quick Presets:",
    btnMagicVoiceTCTxt: "Fill with Voice (AI)",
    tcNombreLabel: "Card Name",
    tcUltimos4Label: "Last 4 digits (Optional, for bank notifications)",
    tcCupoLabel: "Approved Credit Limit",
    tcCorteLabel: "Monthly Statement Closing Day",
    tcColorLabel: "Card Color",
    tcBtnCancelar: "Cancel",
    tcBtnGuardar: "Save Card",
    gastoCuentaLabel: "Account / Payment Method",
    gastoCuotasLabel: "Installments",
    grpApariencia: "Appearance",
    grpColorAcento: "Accent Color",
    grpCuentaPerfiles: "Account & Profiles",
    grpIdiomaMoneda: "Language & Currency",
    grpNotificaciones: "Notifications",
    grpAutomatizacion: "Automation & Bank Notifications",
    cfgDetectorTitulo: "Real-Time Payment Detector",
    cfgDetectorDesc: "Captures payments from Bancolombia, Nequi, DaviPlata, Nu, BBVA, Mercado Pago and 20+ banks in background with 100% private local processing.",
    cfgAutoRegTitulo: "Instant Auto-Logging",
    cfgAutoRegSub: "Automatically logs detected payments without prompting",
    btnPermisosAndroid: "Android Permissions",
    btnBandejaNotifs: "Inbox & History",
    btnBateriaExclusion: "Keep active in background (No battery restriction)",
    grpSeguridad: "Security & Privacy",
    cfgPinTitulo: "PIN Security",
    grpDatos: "Data & Universal Migration",
    cfgMigrarTitulo: "Migrate or Import Data",
    cfgMigrarDesc: "Import full history from Monefy, Wallet, 1Money, Bluecoins, Spendee, Excel or CSV bank statements with auto-detection and duplicate prevention.",
    btnMigracionUniversal: "Open Universal Migration Assistant",
    restaurarJsonLabel: "Restore JSON Backup (.json)",
    grpAyuda: "Help",
    grpPeligro: "Danger Zone",
    dlCuentas: "Accounts & Cards",
    dlCompartido: "Couple / Group",
    dlSuscripciones: "Subscriptions",
    dlNotifs: "Bank Radar",
    dlPatrimonio: "Net Worth & Investments",
    footerDescargarApk: "Download for Android",
    footerTerminos: "Terms & Conditions",
    footerPrivacidad: "Privacy Policy",
    pinTitulo: "Enter your PIN",
    pinSub: "Access your finances securely",
    btnBioLabel: "Use fingerprint / Face ID",
    btnPinOlvide: "Forgot PIN? Recover with Master Key",
    pinRecupTitulo: "Emergency Recovery",
    pinRecupDesc: "Enter the 8-digit Backup Key saved when setting up your PIN.",
    btnValidarRecuperacion: "🔓 Validate & Reset PIN",
    btnVolverTecladoPin: "Return to PIN Keypad",
    btnRestablecerFabricaPin: "Lost your key? Factory reset app",
    pQuickNLP: "Quick entry: 'Lunch 25k', 'Uber 18.50 card yesterday'...",
    pPresVal: "Monthly limit ($)...",
    pRecNom: "Name (e.g. Netflix, Gym, Rent)...",
    pRecMonto: "Amount ($)",
    pActivoNom: "Name (e.g. Nu CD, Savings, Property)...",
    pActivoMonto: "Amount ($)",
    pIngresoNom: "Name (e.g. Salary, Rent, Freelance)...",
    pIngresoMonto: "Amount ($)",
    pCuentaNom: "E.g. Chase Checking, Nu Card...",
    pCuentaSaldo: "0",
    pCuentaU4: "E.g. 4821",
    pTcNom: "E.g. NuBank, Chase Sapphire, Apple Card",
    pTransfMonto: "E.g. 50000",
    pSimMonto: "E.g. 150000",
    pSimConc: "E.g. Running shoes, Watch...",
    pAbonarMonto: "0",
    pAbonarDeudaMonto: "0",
    pDeudaTasa: "Monthly Interest % (optional)",
    pNota: "Note or description (e.g. Lunch with friends)...",
    pNuevaCat: "New custom category..."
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

    // Normalizar compatibilidad OCR y propiedades (desc -> nota, fotoRecibo -> foto)
    if (Array.isArray(gastos)) {
      gastos.forEach(g => {
        if (!g.nota && g.desc) g.nota = g.desc;
        if (!g.foto && g.fotoRecibo) g.foto = g.fotoRecibo;
      });
    }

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
    let avatarContent = (typeof reemplazarEmojisA3D === "function" && p.emoji)
      ? reemplazarEmojisA3D(String(p.emoji))
      : (typeof window.svgIcon === "function" ? window.svgIcon("user", 16) : (p.emoji || "Yo"));
    html += `<div class="perfil-item ${esA ? "activo-perfil" : ""}" onclick="activarPerfil('${p.id}')">
<div class="perfil-avatar">${avatarContent}</div>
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
  if (badge) { badge.innerText = pA ? `${pA.nombre}` : ""; badge.style.display = perfiles.length > 1 ? "inline-block" : "none"; }
}
function crearPerfil() {
  let nomInput = document.getElementById("nuevoPerfilNombreSec") || document.getElementById("nuevoPerfilNombre");
  let emojiInput = document.getElementById("nuevoPerfilEmojiSec") || document.getElementById("nuevoPerfilEmoji");
  let nom = nomInput ? nomInput.value.trim() : "";
  let emoji = emojiInput ? emojiInput.value : "Yo";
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
  if (typeof window.notificarCambioYBackupDrive === "function") window.notificarCambioYBackupDrive();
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
  if (typeof window.notificarCambioYBackupDrive === "function") window.notificarCambioYBackupDrive();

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
  if (typeof window.notificarCambioYBackupDrive === "function") window.notificarCambioYBackupDrive();
  renderPerfiles(); toast(T("tPerfilElim"));
}

// ══════════════════════════════════════════════════════════════════════════
// DICCIONARIO JURÍDICO Y COMPLIANCE FINTECH (LEY 1581 DE 2012 / GOOGLE PLAY)
// ══════════════════════════════════════════════════════════════════════════
const TEXTOS_LEGALES = {
  es: {
    privacidad: {
      titulo: "🛡️ Política de Privacidad & Habeas Data",
      html: `
        <div style="background:rgba(34,197,94,0.08);border:1px solid rgba(34,197,94,0.25);border-radius:14px;padding:12px;margin-bottom:14px;display:flex;align-items:flex-start;gap:10px;">
          <span style="font-size:20px;line-height:1;">🔒</span>
          <div style="font-size:12px;line-height:1.45;color:var(--text);">
            <strong style="color:var(--verde);display:block;margin-bottom:2px;">Arquitectura Zero-Knowledge & Local-First</strong>
            Tus datos financieros residen exclusivamente en tu teléfono. NOVYRA no vende, no transfiere ni almacena tus finanzas en servidores externos.
          </div>
        </div>

        <div style="background:rgba(255,255,255,0.03);border:1px solid var(--border);padding:10px 12px;border-radius:12px;margin-bottom:14px;font-size:11px;color:var(--hint);line-height:1.6;">
          <div><strong>Última actualización:</strong> 22 de Octubre de 2026</div>
          <div><strong>Responsable:</strong> NOVYRA Financial Suite / Cristian David Gil Martínez</div>
          <div><strong>Domicilio:</strong> Riohacha, La Guajira, República de Colombia</div>
          <div><strong>Contacto Oficial:</strong> <a href="mailto:novyra.app@gmail.com" style="color:var(--verde);text-decoration:none;">novyra.app@gmail.com</a></div>
        </div>

        <h4 style="color:var(--text);font-size:13px;font-weight:700;margin:14px 0 6px;">1. MARCO LEGAL Y COMPROMISO ZERO-KNOWLEDGE</h4>
        <p style="margin-bottom:8px;line-height:1.6;font-size:12.5px;color:var(--muted);">
          La presente Política de Privacidad se rige bajo la Constitución Política de Colombia (Artículos 15 y 20), la Ley Estatutaria 1581 de 2012, el Decreto Reglamentario 1377 de 2013 (compilado en el Decreto Único 1074 de 2015) y los estándares internacionales de protección al consumidor digital y Google Play Developer Policy.
        </p>
        <p style="margin-bottom:10px;line-height:1.6;font-size:12.5px;color:var(--muted);">
          NOVYRA opera bajo el principio arquitectónico de <strong>"Zero-Knowledge" (Conocimiento Cero) y "Local-First"</strong>. Esto significa que la información financiera, gastos, deudas, presupuestos y saldos pertenecen única y exclusivamente al Usuario Titular. NOVYRA NO comercializa, NO arrienda, NO monetiza ni transmite sus datos financieros o personales a centrales de riesgo, bancos, anunciantes ni servidores de terceros.
        </p>

        <h4 style="color:var(--text);font-size:13px;font-weight:700;margin:14px 0 6px;">2. DIVULGACIÓN DESTACADA SOBRE EL SERVICIO DE ACCESO A NOTIFICACIONES (NOTIFICATIONLISTENER SERVICE)</h4>
        <p style="margin-bottom:8px;line-height:1.6;font-size:12.5px;color:var(--muted);">
          En cumplimiento estricto con las políticas de Privacidad y Abuso de Dispositivos de Google Play:
        </p>
        <ul style="padding-left:18px;margin-bottom:10px;line-height:1.6;font-size:12px;color:var(--muted);">
          <li style="margin-bottom:4px;"><strong>a) Finalidad Única y Específica:</strong> NOVYRA solicita de forma opcional y consentida el permiso de escucha de notificaciones de Android (<code>NotificationListenerService</code>) con el único propósito de automatizar el registro contable de egresos, ingresos y compras realizados por el Usuario Titular en aplicaciones bancarias y pasarelas de pago colombianas e internacionales autorizadas (Nequi, Bancolombia, DaviPlata, NuBank, BBVA, Bold, Wompi, etc.).</li>
          <li style="margin-bottom:4px;"><strong>b) Procesamiento 100% Local (En el Dispositivo):</strong> El análisis, extracción de montos y detección de comercios se realiza íntegra y exclusivamente en la memoria RAM y almacenamiento local del teléfono del Usuario. Los textos de las notificaciones NUNCA se envían a internet, servidores en la nube ni bases de datos externas de NOVYRA.</li>
          <li style="margin-bottom:4px;"><strong>c) Filtrado y Exclusión Estricta de Contenido Privado:</strong> El software aplica un filtro algorítmico que descarta inmediatamente notificaciones de mensajería personal (WhatsApp, Telegram, SMS personales), redes sociales y correos electrónicos (Gmail, Outlook).</li>
          <li style="margin-bottom:4px;"><strong>d) Carácter Opcional y Revocabilidad:</strong> El Usuario puede activar o desactivar este servicio en cualquier momento desde los ajustes internos de NOVYRA o desde los Ajustes de Accesibilidad de Android, sin que ello impida el uso manual del resto de la aplicación.</li>
        </ul>

        <h4 style="color:var(--text);font-size:13px;font-weight:700;margin:14px 0 6px;">3. DATOS BANCARIOS SENSIBLES: GARANTÍA DE NO RECOLECCIÓN</h4>
        <p style="margin-bottom:6px;line-height:1.6;font-size:12.5px;color:var(--muted);">NOVYRA garantiza de forma taxativa que:</p>
        <ul style="padding-left:18px;margin-bottom:10px;line-height:1.6;font-size:12px;color:var(--muted);">
          <li style="margin-bottom:3px;"><strong>NUNCA</strong> solicita, recolecta ni almacena números completos de tarjetas de crédito o débito (PAN de 16 dígitos).</li>
          <li style="margin-bottom:3px;"><strong>NUNCA</strong> solicita códigos de seguridad (CVV / CVC) ni fechas de expiración.</li>
          <li style="margin-bottom:3px;"><strong>NUNCA</strong> solicita claves bancarias, contraseñas de cajero, tokens ni claves dinámicas.</li>
        </ul>
        <p style="margin-bottom:10px;line-height:1.6;font-size:12.5px;color:var(--muted);">
          El módulo de "Cuentas y Tarjetas" opera exclusivamente como un libro auxiliar contable donde el Usuario asigna un alias voluntario y, de manera opcional, los últimos 4 dígitos para auto-vincular sus comprobantes.
        </p>

        <h4 style="color:var(--text);font-size:13px;font-weight:700;margin:14px 0 6px;">4. TRATAMIENTO DE IMÁGENES Y ESCÁNER OCR (FACTURAS FÍSICAS)</h4>
        <p style="margin-bottom:6px;line-height:1.6;font-size:12.5px;color:var(--muted);">Cuando el Usuario utiliza el escáner de facturas mediante cámara o galería:</p>
        <ul style="padding-left:18px;margin-bottom:10px;line-height:1.6;font-size:12px;color:var(--muted);">
          <li style="margin-bottom:3px;">El procesamiento se ejecuta localmente o mediante llamada a endpoints seguros con cifrado TLS/HTTPS exclusivamente para extracción óptica de texto (OCR) del monto total y nombre comercial del recibo.</li>
          <li style="margin-bottom:3px;">Las imágenes comprimidas se almacenan localmente en el dispositivo y pueden ser eliminadas en cualquier momento por el Usuario.</li>
        </ul>

        <h4 style="color:var(--text);font-size:13px;font-weight:700;margin:14px 0 6px;">5. REGISTRO POR VOZ (VOICE EXPENSE LOGGER)</h4>
        <p style="margin-bottom:10px;line-height:1.6;font-size:12.5px;color:var(--muted);">
          Los comandos acústicos utilizados para registrar gastos mediante el micrófono se procesan en tiempo real a través de las APIs acústicas locales de Android / Web Speech API. Los audios no son grabados ni almacenados en servidores externos permanentes; el sistema solo convierte la señal hablada a texto numérico y desecha el audio inmediatamente.
        </p>

        <h4 style="color:var(--text);font-size:13px;font-weight:700;margin:14px 0 6px;">6. SEGURIDAD DE LA INFORMACIÓN Y CIFRADO CRIPTOGRÁFICO</h4>
        <p style="margin-bottom:6px;line-height:1.6;font-size:12.5px;color:var(--muted);">En cumplimiento del principio de seguridad (Art. 4, Ley 1581 de 2012):</p>
        <ul style="padding-left:18px;margin-bottom:10px;line-height:1.6;font-size:12px;color:var(--muted);">
          <li style="margin-bottom:3px;">Todos los datos persistidos en el almacenamiento local del dispositivo están protegidos mediante cifrado estándar militar <strong>AES-256-GCM</strong> derivado de la clave maestra o PIN del usuario con <strong>PBKDF2 (100.000 iteraciones)</strong>.</li>
          <li style="margin-bottom:3px;">Las copias de respaldo en la nube se gestionan directamente entre el dispositivo y la carpeta privada segura del Usuario en Google Drive (<code>appDataFolder</code>) mediante protocolo <strong>OAuth 2.0 PKCE</strong>, cifradas de extremo a extremo antes de salir del dispositivo.</li>
        </ul>

        <h4 style="color:var(--text);font-size:13px;font-weight:700;margin:14px 0 6px;">7. DERECHOS DEL TITULAR (HABEAS DATA)</h4>
        <p style="margin-bottom:6px;line-height:1.6;font-size:12.5px;color:var(--muted);">De conformidad con el Artículo 8 de la Ley 1581 de 2012, el Usuario tiene derecho a:</p>
        <ul style="padding-left:18px;margin-bottom:10px;line-height:1.6;font-size:12px;color:var(--muted);">
          <li>a) Conocer, actualizar y rectificar sus datos en cualquier momento.</li>
          <li>b) Solicitar prueba de la autorización otorgada.</li>
          <li>c) Ser informado sobre el uso de sus datos.</li>
          <li>d) Revocar la autorización y/o solicitar la supresión total de sus datos.</li>
          <li>e) Acceder de forma gratuita a sus datos.</li>
        </ul>
        <p style="margin-bottom:10px;line-height:1.6;font-size:12.5px;color:var(--muted);">
          Dado que NOVYRA almacena la información de manera local, el Usuario ejerce sus derechos de supresión y actualización de forma autónoma e instantánea mediante las funciones integradas de <em>"Exportar Copia"</em>, <em>"Eliminar Perfil"</em> y <em>"Restablecer App de Fábrica (Kill Switch Multi-Capa)"</em>. Para cualquier consulta o soporte legal, puede contactar a <a href="mailto:novyra.app@gmail.com" style="color:var(--verde);">novyra.app@gmail.com</a>.
        </p>

        <h4 style="color:var(--text);font-size:13px;font-weight:700;margin:14px 0 6px;">8. VIGENCIA Y MODIFICACIONES</h4>
        <p style="margin-bottom:10px;line-height:1.6;font-size:12.5px;color:var(--muted);">
          La presente política rige a partir de su publicación y se mantendrá vigente durante el funcionamiento de la plataforma. Cualquier modificación sustancial será informada al Usuario a través de la aplicación.
        </p>

        <div style="margin-top:16px;padding-top:12px;border-top:1px solid var(--border);text-align:center;">
          <a href="legal.html" target="_blank" style="color:var(--verde);font-size:12px;text-decoration:underline;font-weight:600;">🌐 Ver portal web legal público (Google Play Console URL)</a>
        </div>
      `
    },
    terminos: {
      titulo: "📜 Términos y Condiciones de Uso",
      html: `
        <div style="background:rgba(255,255,255,0.03);border:1px solid var(--border);padding:10px 12px;border-radius:12px;margin-bottom:14px;font-size:11px;color:var(--hint);line-height:1.6;">
          <div><strong>Última actualización:</strong> 22 de Octubre de 2026</div>
          <div><strong>Plataforma:</strong> NOVYRA Financial Suite (Web PWA & Android APK)</div>
          <div><strong>Titular / Desarrollador:</strong> Cristian David Gil Martínez</div>
          <div><strong>Jurisdicción:</strong> República de Colombia</div>
        </div>

        <h4 style="color:var(--text);font-size:13px;font-weight:700;margin:14px 0 6px;">1. ACEPTACIÓN DE LOS TÉRMINOS</h4>
        <p style="margin-bottom:10px;line-height:1.6;font-size:12.5px;color:var(--muted);">
          Al descargar, instalar, registrarse o utilizar la aplicación NOVYRA (en adelante, "la Aplicación"), el Usuario declara ser mayor de 18 años (o contar con autorización de sus tutores legales) y manifiesta su consentimiento pleno y sin reservas con los presentes Términos y Condiciones. Si no está de acuerdo, deberá abstenerse de utilizar la Aplicación.
        </p>

        <h4 style="color:var(--text);font-size:13px;font-weight:700;margin:14px 0 6px;">2. NATURALEZA DEL SERVICIO: SOFTWARE CONTABLE Y DE GESTIÓN PERSONAL</h4>
        <p style="margin-bottom:6px;line-height:1.6;font-size:12.5px;color:var(--muted);">El Usuario reconoce y acepta de manera expresa que:</p>
        <ul style="padding-left:18px;margin-bottom:10px;line-height:1.6;font-size:12px;color:var(--muted);">
          <li style="margin-bottom:4px;"><strong>a)</strong> NOVYRA es una herramienta tecnológica de software contable, organización presupuestaria y productividad financiera personal.</li>
          <li style="margin-bottom:4px;"><strong>b)</strong> NOVYRA <strong>NO</strong> es una entidad bancaria, <strong>NO</strong> es una fintech de captación de recursos, <strong>NO</strong> es una billetera electrónica de fondos de pago, <strong>NO</strong> realiza intermediación cambiaria ni presta servicios de custodia o administración de dinero de terceros.</li>
          <li style="margin-bottom:4px;"><strong>c)</strong> En ningún momento NOVYRA recibe, transfiere, custodia ni administra fondos o dinero real del Usuario. La plataforma solo refleja de forma contable los movimientos que el Usuario registra manualmente o que son capturados localmente mediante notificaciones.</li>
        </ul>

        <h4 style="color:var(--text);font-size:13px;font-weight:700;margin:14px 0 6px;">3. DESCARGO DE RESPONSABILIDAD FINANCIERA, FISCAL Y LEGAL (DISCLAIMER)</h4>
        <ul style="padding-left:18px;margin-bottom:10px;line-height:1.6;font-size:12px;color:var(--muted);">
          <li style="margin-bottom:4px;"><strong>a) Ausencia de Asesoría Financiera Certificada:</strong> Los diagnósticos, sugerencias de ahorro, proyecciones presupuestarias (Regla 50/30/20), simuladores de deuda (Bola de Nieve / Avalancha) y los análisis generados por NOVI AI tienen carácter exclusivamente informativo, educativo y de referencia estadística. <strong>NO constituyen asesoría de inversión, bursátil, tributaria ni legal formal.</strong></li>
          <li style="margin-bottom:4px;"><strong>b) Exactitud de Cálculos e Inteligencia Artificial:</strong> Si bien NOVYRA aplica modelos matemáticos rigurosos y modelos avanzados de lenguaje (LLMs), el Usuario es el único responsable de verificar la exactitud de sus declaraciones fiscales, pagos y balances contables antes de tomar decisiones económicas. NOVYRA no asume responsabilidad por multas, sobrecostos o decisiones tomadas con base en la información mostrada.</li>
          <li style="margin-bottom:4px;"><strong>c) Conciliación de Saldos:</strong> Las funciones de "Cuadrar Saldo" y "Billeteras Espejo" son herramientas de apoyo contable. Es responsabilidad exclusiva del Usuario corroborar periódicamente sus saldos oficiales con los extractos expedidos por sus entidades financieras.</li>
        </ul>

        <h4 style="color:var(--text);font-size:13px;font-weight:700;margin:14px 0 6px;">4. PROPIEDAD INTELECTUAL</h4>
        <p style="margin-bottom:10px;line-height:1.6;font-size:12.5px;color:var(--muted);">
          El nombre "NOVYRA", logotipos, código fuente, interfaces de usuario, iconografía artesanal, componentes y arquitectura de software son propiedad exclusiva de <strong>Cristian David Gil Martínez</strong> y están protegidos por las leyes de propiedad intelectual de Colombia (Decisión 351 de la CAN, Ley 23 de 1982 y Ley 1915 de 2018) y tratados internacionales. Se otorga al Usuario una licencia personal, no exclusiva, revocable e intransferible para el uso de la Aplicación en sus dispositivos personales.
        </p>

        <h4 style="color:var(--text);font-size:13px;font-weight:700;margin:14px 0 6px;">5. SEGURIDAD Y RESPONSABILIDAD DEL USUARIO SOBRE CLAVES</h4>
        <p style="margin-bottom:10px;line-height:1.6;font-size:12.5px;color:var(--muted);">
          El acceso a la Aplicación puede asegurarse mediante PIN de 4 dígitos, Clave Maestra de 8 dígitos y Biometría nativa. El Usuario es el único custodio y responsable de la confidencialidad de su PIN y su Clave Maestra de Respaldo. En virtud de la arquitectura Zero-Knowledge y cifrado AES-256 en reposo, NOVYRA no tiene acceso a las claves del usuario; la pérdida definitiva de la clave de recuperación sin copias de respaldo en Google Drive imposibilitará el descifrado de los datos almacenados localmente.
        </p>

        <h4 style="color:var(--text);font-size:13px;font-weight:700;margin:14px 0 6px;">6. USO DE SERVICIOS EN SEGUNDO PLANO Y COMPATIBILIDAD</h4>
        <p style="margin-bottom:10px;line-height:1.6;font-size:12.5px;color:var(--muted);">
          El correcto funcionamiento del Radar Bancario depende de los permisos otorgados en el sistema operativo Android del Usuario y de las directivas del fabricante del hardware (gestión de batería). NOVYRA no se responsabiliza por notificaciones no detectadas debido a fallas de conectividad, suspensión forzada por el sistema operativo o cambios de formato imprevistos por parte de las entidades bancarias emisoras.
        </p>

        <h4 style="color:var(--text);font-size:13px;font-weight:700;margin:14px 0 6px;">7. MODIFICACIONES Y SUSPENSIÓN DEL SERVICIO</h4>
        <p style="margin-bottom:10px;line-height:1.6;font-size:12.5px;color:var(--muted);">
          NOVYRA se reserva el derecho de actualizar, modificar, suspender o discontinuar características técnicas de la Aplicación para optimizar su seguridad, rendimiento o cumplimiento normativo.
        </p>

        <h4 style="color:var(--text);font-size:13px;font-weight:700;margin:14px 0 6px;">8. LEY APLICABLE Y RESOLUCIÓN DE CONFLICTOS</h4>
        <p style="margin-bottom:10px;line-height:1.6;font-size:12.5px;color:var(--muted);">
          Los presentes Términos se rigen por las leyes de la República de Colombia. Cualquier controversia derivada del uso de la Aplicación se resolverá prioritariamente por mecanismos de arreglo directo o ante los Centros de Conciliación y autoridades competentes de la República de Colombia.
        </p>

        <div style="margin-top:16px;padding-top:12px;border-top:1px solid var(--border);text-align:center;">
          <a href="legal.html" target="_blank" style="color:var(--verde);font-size:12px;text-decoration:underline;font-weight:600;">🌐 Ver portal web legal público (Google Play Console URL)</a>
        </div>
      `
    }
  },
  en: {
    privacidad: {
      titulo: "🛡️ Privacy Policy & Habeas Data",
      html: `
        <div style="background:rgba(34,197,94,0.08);border:1px solid rgba(34,197,94,0.25);border-radius:14px;padding:12px;margin-bottom:14px;display:flex;align-items:flex-start;gap:10px;">
          <span style="font-size:20px;line-height:1;">🔒</span>
          <div style="font-size:12px;line-height:1.45;color:var(--text);">
            <strong style="color:var(--verde);display:block;margin-bottom:2px;">Zero-Knowledge & Local-First Architecture</strong>
            Your financial data resides exclusively on your device. NOVYRA never sells, monetizes, or transmits your records to external servers.
          </div>
        </div>

        <div style="background:rgba(255,255,255,0.03);border:1px solid var(--border);padding:10px 12px;border-radius:12px;margin-bottom:14px;font-size:11px;color:var(--hint);line-height:1.6;">
          <div><strong>Last Updated:</strong> October 22, 2026</div>
          <div><strong>Data Controller:</strong> NOVYRA Financial Suite / Cristian David Gil Martínez</div>
          <div><strong>Location:</strong> Riohacha, La Guajira, Republic of Colombia</div>
          <div><strong>Official Inquiries:</strong> <a href="mailto:novyra.app@gmail.com" style="color:var(--verde);text-decoration:none;">novyra.app@gmail.com</a></div>
        </div>

        <h4 style="color:var(--text);font-size:13px;font-weight:700;margin:14px 0 6px;">1. LEGAL FRAMEWORK & ZERO-KNOWLEDGE COMMITMENT</h4>
        <p style="margin-bottom:8px;line-height:1.6;font-size:12.5px;color:var(--muted);">
          This Privacy Policy complies with the Political Constitution of Colombia (Articles 15 and 20), Statutory Law 1581 of 2012, Regulatory Decree 1377 of 2013, international digital consumer protection standards, and the Google Play Developer Policy.
        </p>
        <p style="margin-bottom:10px;line-height:1.6;font-size:12.5px;color:var(--muted);">
          NOVYRA operates strictly under the <strong>"Zero-Knowledge" and "Local-First"</strong> paradigm. All transactions, goals, debts, budgets, and mirror balances belong exclusively to the User. NOVYRA DOES NOT monetize, rent, share, or transmit your financial information to credit bureaus, banks, third-party trackers, or ad networks.
        </p>

        <h4 style="color:var(--text);font-size:13px;font-weight:700;margin:14px 0 6px;">2. PROMINENT DISCLOSURE: NOTIFICATION ACCESS (NOTIFICATIONLISTENER SERVICE)</h4>
        <p style="margin-bottom:8px;line-height:1.6;font-size:12.5px;color:var(--muted);">
          In strict compliance with Google Play Device and Network Abuse & User Data Policies:
        </p>
        <ul style="padding-left:18px;margin-bottom:10px;line-height:1.6;font-size:12px;color:var(--muted);">
          <li style="margin-bottom:4px;"><strong>a) Specific & Sole Purpose:</strong> NOVYRA requests optional, user-consented access to Android's <code>NotificationListenerService</code> strictly to automate the personal accounting of financial purchases, payments, and transfers issued by authorized banking and digital wallet apps (e.g., Nequi, Bancolombia, NuBank, DaviPlata, BBVA, Chase, etc.).</li>
          <li style="margin-bottom:4px;"><strong>b) 100% Local On-Device Processing:</strong> Text analysis, merchant extraction, and amount parsing execute entirely in your device's memory. Notification texts are NEVER transmitted over the internet or sent to cloud databases.</li>
          <li style="margin-bottom:4px;"><strong>c) Strict Private Content Exclusion:</strong> The engine automatically ignores and discards personal chats (WhatsApp, Telegram, SMS), social media, and personal emails (Gmail, Outlook).</li>
          <li style="margin-bottom:4px;"><strong>d) Full Revocability:</strong> You can disable this feature at any moment in NOVYRA Settings or Android Accessibility Settings without affecting manual expense tracking.</li>
        </ul>

        <h4 style="color:var(--text);font-size:13px;font-weight:700;margin:14px 0 6px;">3. ZERO SENSITIVE BANKING DATA GUARANTEE</h4>
        <p style="margin-bottom:6px;line-height:1.6;font-size:12.5px;color:var(--muted);">NOVYRA explicitly guarantees that it:</p>
        <ul style="padding-left:18px;margin-bottom:10px;line-height:1.6;font-size:12px;color:var(--muted);">
          <li style="margin-bottom:3px;"><strong>NEVER</strong> requests, collects, or stores 16-digit card numbers (PAN).</li>
          <li style="margin-bottom:3px;"><strong>NEVER</strong> requests security codes (CVV / CVC) or expiration dates.</li>
          <li style="margin-bottom:3px;"><strong>NEVER</strong> requests banking passwords, ATM PINs, or dynamic security tokens.</li>
        </ul>
        <p style="margin-bottom:10px;line-height:1.6;font-size:12.5px;color:var(--muted);">
          The "Wallets & Cards" module functions solely as an auxiliary mirror ledger where you assign a custom alias and optional last 4 digits for notification auto-matching.
        </p>

        <h4 style="color:var(--text);font-size:13px;font-weight:700;margin:14px 0 6px;">4. RECEIPT OCR SCANNER & IMAGE PROCESSING</h4>
        <p style="margin-bottom:6px;line-height:1.6;font-size:12.5px;color:var(--muted);">When using the camera or gallery to scan paper receipts:</p>
        <ul style="padding-left:18px;margin-bottom:10px;line-height:1.6;font-size:12px;color:var(--muted);">
          <li style="margin-bottom:3px;">Processing occurs on-device or via secure TLS/HTTPS encrypted endpoints solely for optical character recognition of the merchant and total amount.</li>
          <li style="margin-bottom:3px;">Receipt images are stored locally and can be deleted at any time by the user.</li>
        </ul>

        <h4 style="color:var(--text);font-size:13px;font-weight:700;margin:14px 0 6px;">5. VOICE EXPENSE LOGGER</h4>
        <p style="margin-bottom:10px;line-height:1.6;font-size:12.5px;color:var(--muted);">
          Microphone input is processed in real time using local Android / Web Speech APIs. Audio is never stored or recorded on external servers; it is converted to text and numerical data and discarded immediately.
        </p>

        <h4 style="color:var(--text);font-size:13px;font-weight:700;margin:14px 0 6px;">6. MILITARY-GRADE CRYPTOGRAPHY & CLOUD BACKUP</h4>
        <ul style="padding-left:18px;margin-bottom:10px;line-height:1.6;font-size:12px;color:var(--muted);">
          <li style="margin-bottom:3px;">On-device local storage is safeguarded with <strong>AES-256-GCM encryption</strong> and <strong>PBKDF2 (100,000 iterations)</strong> key derivation when your PIN or Biometrics are enabled.</li>
          <li style="margin-bottom:3px;">Cloud backups connect directly between your device and your personal Google Drive hidden folder (<code>appDataFolder</code>) using <strong>OAuth 2.0 PKCE</strong>, encrypted end-to-end before leaving the phone.</li>
        </ul>

        <h4 style="color:var(--text);font-size:13px;font-weight:700;margin:14px 0 6px;">7. USER RIGHTS (HABEAS DATA)</h4>
        <p style="margin-bottom:6px;line-height:1.6;font-size:12.5px;color:var(--muted);">Under Colombian Law 1581/2012 and international standards, users hold the right to:</p>
        <ul style="padding-left:18px;margin-bottom:10px;line-height:1.6;font-size:12px;color:var(--muted);">
          <li>a) Access, rectify, and update their personal records at any time.</li>
          <li>b) Revoke authorization and request full data deletion.</li>
          <li>c) Export complete portable copies of their records.</li>
        </ul>
        <p style="margin-bottom:10px;line-height:1.6;font-size:12.5px;color:var(--muted);">
          You can exercise these rights directly and instantly using the in-app features <em>"Export Backup"</em>, <em>"Delete Profile"</em>, and <em>"Multi-Layer Factory Reset (Kill Switch)"</em>. For legal inquiries, contact <a href="mailto:novyra.app@gmail.com" style="color:var(--verde);">novyra.app@gmail.com</a>.
        </p>

        <h4 style="color:var(--text);font-size:13px;font-weight:700;margin:14px 0 6px;">8. TERM & AMENDMENTS</h4>
        <p style="margin-bottom:10px;line-height:1.6;font-size:12.5px;color:var(--muted);">
          This policy is effective upon publication. Any substantial update will be communicated directly within the application.
        </p>

        <div style="margin-top:16px;padding-top:12px;border-top:1px solid var(--border);text-align:center;">
          <a href="legal.html" target="_blank" style="color:var(--verde);font-size:12px;text-decoration:underline;font-weight:600;">🌐 View Public Legal Web Portal (Google Play Console URL)</a>
        </div>
      `
    },
    terminos: {
      titulo: "📜 Terms & Conditions of Use",
      html: `
        <div style="background:rgba(255,255,255,0.03);border:1px solid var(--border);padding:10px 12px;border-radius:12px;margin-bottom:14px;font-size:11px;color:var(--hint);line-height:1.6;">
          <div><strong>Last Updated:</strong> October 22, 2026</div>
          <div><strong>Platform:</strong> NOVYRA Financial Suite (Web PWA & Android APK)</div>
          <div><strong>Owner / Developer:</strong> Cristian David Gil Martínez</div>
          <div><strong>Jurisdiction:</strong> Republic of Colombia</div>
        </div>

        <h4 style="color:var(--text);font-size:13px;font-weight:700;margin:14px 0 6px;">1. ACCEPTANCE OF TERMS</h4>
        <p style="margin-bottom:10px;line-height:1.6;font-size:12.5px;color:var(--muted);">
          By downloading, installing, registering, or using NOVYRA ("the Application"), you certify that you are at least 18 years of age (or possess parental consent) and agree without reservation to these Terms and Conditions.
        </p>

        <h4 style="color:var(--text);font-size:13px;font-weight:700;margin:14px 0 6px;">2. NATURE OF THE SERVICE: PERSONAL ACCOUNTING & PRODUCTIVITY SOFTWARE</h4>
        <ul style="padding-left:18px;margin-bottom:10px;line-height:1.6;font-size:12px;color:var(--muted);">
          <li style="margin-bottom:4px;"><strong>a)</strong> NOVYRA is a personal accounting, budgeting, and productivity software tool.</li>
          <li style="margin-bottom:4px;"><strong>b)</strong> NOVYRA is <strong>NOT</strong> a bank, <strong>NOT</strong> a deposit-taking entity, <strong>NOT</strong> an electronic payment wallet, and does NOT hold, intermediate, or custody public funds.</li>
          <li style="margin-bottom:4px;"><strong>c)</strong> At no time does NOVYRA receive, transfer, or manage real fiat currency. The application solely mirrors financial movements logged manually or captured locally via notifications.</li>
        </ul>

        <h4 style="color:var(--text);font-size:13px;font-weight:700;margin:14px 0 6px;">3. FINANCIAL, TAX & LEGAL DISCLAIMER</h4>
        <ul style="padding-left:18px;margin-bottom:10px;line-height:1.6;font-size:12px;color:var(--muted);">
          <li style="margin-bottom:4px;"><strong>a) No Certified Financial Advice:</strong> Financial diagnoses, 50/30/20 budget allocations, debt snowball/avalanche calculators, and NOVI AI insights are strictly informational, educational, and statistical. <strong>They do NOT constitute certified investment, tax, or legal advisory.</strong></li>
          <li style="margin-bottom:4px;"><strong>b) Calculation Accuracy & AI:</strong> While NOVYRA uses rigorous arithmetic and state-of-the-art language models, the User remains solely responsible for verifying tax filings, payment schedules, and account balances before making monetary decisions.</li>
          <li style="margin-bottom:4px;"><strong>c) Balance Reconciliation:</strong> "Reconcile Balance" and "Mirror Wallets" are auxiliary tracking tools. Users must periodically compare their records with official bank statements.</li>
        </ul>

        <h4 style="color:var(--text);font-size:13px;font-weight:700;margin:14px 0 6px;">4. INTELLECTUAL PROPERTY</h4>
        <p style="margin-bottom:10px;line-height:1.6;font-size:12.5px;color:var(--muted);">
          The name "NOVYRA", trademarks, source code, visual interfaces, bespoke iconography, and software architecture are the exclusive intellectual property of <strong>Cristian David Gil Martínez</strong> under Colombian and international copyright treaties. Users are granted a personal, non-exclusive, revocable, and non-transferable license for personal use.
        </p>

        <h4 style="color:var(--text);font-size:13px;font-weight:700;margin:14px 0 6px;">5. SECURITY & USER RESPONSIBILITY OVER PASSWORDS</h4>
        <p style="margin-bottom:10px;line-height:1.6;font-size:12.5px;color:var(--muted);">
          Access can be protected with a 4-digit PIN, 8-digit Master Key, and native Biometrics. Under Zero-Knowledge architecture, NOVYRA has zero access to user credentials; permanent loss of your recovery key without Google Drive backup will render local data irretrievable.
        </p>

        <h4 style="color:var(--text);font-size:13px;font-weight:700;margin:14px 0 6px;">6. BACKGROUND SERVICES & OS COMPATIBILITY</h4>
        <p style="margin-bottom:10px;line-height:1.6;font-size:12.5px;color:var(--muted);">
          Bank Radar operation depends on Android system permissions and OEM battery optimization policies. NOVYRA is not liable for unrecorded notifications resulting from OS task killing or bank notification format changes.
        </p>

        <h4 style="color:var(--text);font-size:13px;font-weight:700;margin:14px 0 6px;">7. MODIFICATIONS & SERVICE CONTINUITY</h4>
        <p style="margin-bottom:10px;line-height:1.6;font-size:12.5px;color:var(--muted);">
          NOVYRA reserves the right to modify, optimize, or adjust features to enhance performance, security, or regulatory compliance.
        </p>

        <h4 style="color:var(--text);font-size:13px;font-weight:700;margin:14px 0 6px;">8. APPLICABLE LAW & DISPUTE RESOLUTION</h4>
        <p style="margin-bottom:10px;line-height:1.6;font-size:12.5px;color:var(--muted);">
          These Terms are governed by the laws of the Republic of Colombia. Any controversy shall be resolved preferentially through direct settlement or certified Conciliation Centers in Colombia.
        </p>

        <div style="margin-top:16px;padding-top:12px;border-top:1px solid var(--border);text-align:center;">
          <a href="legal.html" target="_blank" style="color:var(--verde);font-size:12px;text-decoration:underline;font-weight:600;">🌐 View Public Legal Web Portal (Google Play Console URL)</a>
        </div>
      `
    }
  }
};

window.TEXTOS_LEGALES = TEXTOS_LEGALES;

