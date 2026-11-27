// ══════════════════════════════════════════════════════════════════════════
// NOVYRA FINANCIAL GAMIFICATION & XP SYSTEM V4.3
// 10 Niveles Financieros, Medallas Coleccionables, Desafíos y Racha Activa
// ══════════════════════════════════════════════════════════════════════════

const NIVELES_FINANCIEROS = [
  { nivel: 1, nombre: "Aprendiz Financiero", nombreEn: "Financial Apprentice", icon: "sparkles", xpMin: 0, xpMax: 249 },
  { nivel: 2, nombre: "Ahorrador Consciente", nombreEn: "Mindful Saver", icon: "credit-card", xpMin: 250, xpMax: 599 },
  { nivel: 3, nombre: "Estratega del Presupuesto", nombreEn: "Budget Strategist", icon: "trending-up", xpMin: 600, xpMax: 1199 },
  { nivel: 4, nombre: "Guardián del Patrimonio", nombreEn: "Wealth Guardian", icon: "shield", xpMin: 1200, xpMax: 1999 },
  { nivel: 5, nombre: "Dominador de Deudas", nombreEn: "Debt Master", icon: "zap", xpMin: 2000, xpMax: 3499 },
  { nivel: 6, nombre: "Inversor Estratégico", nombreEn: "Strategic Investor", icon: "award", xpMin: 3500, xpMax: 5499 },
  { nivel: 7, nombre: "Acelerador de Metas", nombreEn: "Goal Accelerator", icon: "rocket", xpMin: 5500, xpMax: 7999 },
  { nivel: 8, nombre: "Arquitecto Financiero", nombreEn: "Financial Architect", icon: "sliders", xpMin: 8000, xpMax: 10999 },
  { nivel: 9, nombre: "Titán de la Riqueza", nombreEn: "Wealth Titan", icon: "sparkles", xpMin: 11000, xpMax: 14999 },
  { nivel: 10, nombre: "Maestro de la Libertad", nombreEn: "Master of Freedom", icon: "award", xpMin: 15000, xpMax: 999999 }
];

const MEDALLAS_DISPONIBLES = [
  { id: "primer_registro", titulo: "Primer Paso", tituloEn: "First Step", desc: "Registra tu primer gasto en la app", descEn: "Log your first expense in the app", icon: "rocket", xp: 50 },
  { id: "nlp_master", titulo: "Cero Fricción", tituloEn: "Zero Friction", desc: "Usa el registro rápido inteligente por texto", descEn: "Use smart quick text entry", icon: "zap", xp: 100 },
  { id: "racha_7", titulo: "Hábito de Hierro", tituloEn: "Iron Habit", desc: "Mantén una racha de 7 días seguidos", descEn: "Maintain a 7-day streak", icon: "flame", xp: 150 },
  { id: "meta_cumplida", titulo: "Tirador Preciso", tituloEn: "Sharpshooter", desc: "Alcanza al 100% una meta de ahorro", descEn: "Reach 100% of a savings goal", icon: "target", xp: 200 },
  { id: "presupuesto_respetado", titulo: "Estratega Implacable", tituloEn: "Flawless Strategist", desc: "No exceder ningún presupuesto del mes", descEn: "Stay within all monthly category limits", icon: "shield", xp: 250 },
  { id: "cloud_sync", titulo: "Nube Blindada", tituloEn: "Shielded Cloud", desc: "Activa el respaldo automático en Google Drive", descEn: "Enable automated Google Drive backup", icon: "cloud", xp: 100 },
  { id: "reporte_pdf", titulo: "Director Financiero", tituloEn: "Chief Financial Officer", desc: "Genera tu primer reporte mensual ejecutivo", descEn: "Generate your first executive monthly report", icon: "file-text", xp: 100 },
  { id: "equipo_financiero", titulo: "Finanzas en Equipo", tituloEn: "Team Finances", desc: "Crea o gestiona un grupo de gastos compartidos", descEn: "Create or manage a shared expenses group", icon: "users", xp: 150 },
  { id: "inversor_visionario", titulo: "Inversor Visionario", tituloEn: "Visionary Investor", desc: "Registra tu primer activo o simula tu libertad financiera", descEn: "Log your first asset or project your financial freedom", icon: "award", xp: 200 },
  { id: "voz_financiera", titulo: "Voz Financiera", tituloEn: "Financial Voice", desc: "Registra tu primer gasto usando comandos de voz con IA", descEn: "Log an expense using voice commands with AI", icon: "mic", xp: 100 },
  { id: "cazador_vampiros", titulo: "Cazador de Vampiros", tituloEn: "Vampire Hunter", desc: "Audita tus suscripciones activas y frena gastos hormiga", descEn: "Audit active subscriptions & stop hidden expenses", icon: "radar", xp: 150 },
  { id: "oraculo_financiero", titulo: "Oráculo Financiero", tituloEn: "Financial Oracle", desc: "Consulta tu Health Score y proyecta tu cierre de mes con IA", descEn: "Check your Health Score and project month-end with AI", icon: "predict", xp: 200 }
];

function cargarEstadoGamification() {
  const raw = localStorage.getItem("novyra_gamification");
  if (!raw) {
    const init = {
      xp: 120,
      escudosRacha: 1,
      diasEscudoUsados: [],
      medallas: ["primer_registro"],
      desafiosSemana: [
        { id: "desafio_hormiga", titulo: "Semana sin Gastos Hormiga", desc: "Evita compras menores a $10.000 durante 5 días", completado: false, xp: 120 },
        { id: "desafio_abono", titulo: "Aporte a tus Sueños", desc: "Realiza un abono a cualquier meta activa", completado: false, xp: 150 },
        { id: "desafio_racha", titulo: "Constancia Total", desc: "Registra gastos durante 4 días de esta semana", completado: false, xp: 100 }
      ]
    };
    localStorage.setItem("novyra_gamification", JSON.stringify(init));
    return init;
  }
  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed.escudosRacha !== "number") parsed.escudosRacha = 1;
    if (!Array.isArray(parsed.diasEscudoUsados)) parsed.diasEscudoUsados = [];
    return parsed;
  } catch (e) {
    return { xp: 0, escudosRacha: 1, diasEscudoUsados: [], medallas: [], desafiosSemana: [] };
  }
}

function guardarEstadoGamification(state) {
  localStorage.setItem("novyra_gamification", JSON.stringify(state));
  if (typeof window.notificarCambioYBackupDrive === "function") {
    window.notificarCambioYBackupDrive();
  }
}

// ── Escudo Protector de Racha ("Streak Freeze" estilo Duolingo Fintech) ──
window.obtenerEscudosRachaDisponibles = function () {
  return cargarEstadoGamification().escudosRacha || 0;
};

window.obtenerDiasEscudoRacha = function () {
  return cargarEstadoGamification().diasEscudoUsados || [];
};

window.consumirEscudoRachaParaFecha = function (timestampDia) {
  const st = cargarEstadoGamification();
  if ((st.diasEscudoUsados || []).includes(timestampDia)) return true;
  if ((st.escudosRacha || 0) <= 0) return false;
  st.escudosRacha -= 1;
  st.diasEscudoUsados.push(timestampDia);
  guardarEstadoGamification(st);
  if (typeof toast === "function") {
    const isEn = (typeof idioma !== "undefined" ? idioma : "es") === "en";
    toast(isEn ? "🛡️ Streak Freeze activated! Your daily streak is safe." : "🛡️ ¡Escudo de Racha activado! Tu racha diaria quedó protegida.", "info");
  }
  return true;
};

window.canjearEscudoRachaConXP = function () {
  const st = cargarEstadoGamification();
  const isEn = (typeof idioma !== "undefined" ? idioma : "es") === "en";
  if ((st.escudosRacha || 0) >= 2) {
    if (typeof toast === "function") toast(isEn ? "You already have the maximum of 2 Streak Freezes" : "Ya tienes el máximo de 2 Escudos Protectores activos", "info");
    return;
  }
  if ((st.xp || 0) < 150) {
    if (typeof toast === "function") toast(isEn ? "You need 150 XP to equip a Streak Freeze" : "Necesitas al menos 150 XP para recargar un Escudo Protector", "warn");
    return;
  }
  st.xp -= 150;
  st.escudosRacha = (st.escudosRacha || 0) + 1;
  guardarEstadoGamification(st);
  renderWidgetNivel();
  if (typeof renderRacha === "function") renderRacha();
  abrirModalMedallas();
  if (typeof toast === "function") toast(isEn ? "🛡️ +1 Streak Freeze equipped!" : "🛡️ ¡+1 Escudo Protector de Racha equipado!", "success");
};

function obtenerNivelActual(xp) {
  let actual = NIVELES_FINANCIEROS[0];
  let siguiente = NIVELES_FINANCIEROS[1];

  for (let i = 0; i < NIVELES_FINANCIEROS.length; i++) {
    if (xp >= NIVELES_FINANCIEROS[i].xpMin) {
      actual = NIVELES_FINANCIEROS[i];
      siguiente = NIVELES_FINANCIEROS[i + 1] || NIVELES_FINANCIEROS[i];
    }
  }

  const rangoNivel = Math.max(1, actual.xpMax - actual.xpMin);
  const progresoEnNivel = Math.min(100, Math.max(0, Math.round(((xp - actual.xpMin) / rangoNivel) * 100)));

  return { actual, siguiente, progresoEnNivel };
}

function ganarXP(puntos, motivo = "") {
  const state = cargarEstadoGamification();
  const nivelAntes = obtenerNivelActual(state.xp);
  state.xp += puntos;
  const nivelDespues = obtenerNivelActual(state.xp);
  const isEn = (typeof idioma !== "undefined" ? idioma : "es") === "en";

  guardarEstadoGamification(state);
  renderWidgetNivel();

  if (nivelDespues.actual.nivel > nivelAntes.actual.nivel) {
    const nom = isEn ? (nivelDespues.actual.nombreEn || nivelDespues.actual.nombre) : nivelDespues.actual.nombre;
    toast(`${isEn ? `LEVELED UP! You are now Level ${nivelDespues.actual.nivel}:` : `¡SUBISTE AL NIVEL ${nivelDespues.actual.nivel}:`} ${nom}!`);
  } else {
    toast(`+${puntos} XP ${motivo ? `(${motivo})` : ''}`);
  }
}

function desbloquearMedalla(idMedalla) {
  const state = cargarEstadoGamification();
  if (state.medallas.includes(idMedalla)) return;

  const med = MEDALLAS_DISPONIBLES.find(m => m.id === idMedalla);
  if (!med) return;

  state.medallas.push(idMedalla);
  state.xp += med.xp;
  guardarEstadoGamification(state);

  const isEn = (typeof idioma !== "undefined" ? idioma : "es") === "en";
  renderWidgetNivel();
  const tit = isEn ? (med.tituloEn || med.titulo) : med.titulo;
  toast(`${isEn ? 'Medal Unlocked:' : '¡Medalla Desbloqueada:'} ${tit}! +${med.xp} XP`);
}

function renderWidgetNivel() {
  const cont = document.getElementById("widgetNivelFinanciero");
  if (!cont) return;

  const isEn = (typeof idioma !== "undefined" ? idioma : "es") === "en";
  const totalGastos = (typeof gastos !== "undefined" && Array.isArray(gastos)) ? gastos.length : 0;
  if (totalGastos === 0) {
    cont.innerHTML = `
      <div class="card" style="margin-bottom:12px;padding:9px 14px;background:linear-gradient(135deg,rgba(34,197,94,0.08),rgba(16,185,129,0.03));border:1px solid rgba(34,197,94,0.2);border-radius:24px;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:8px;" onclick="abrirModalMedallas()" title="${isEn ? 'Open achievements and financial level' : 'Abrir logros y nivel financiero'}">
        <div style="display:flex;align-items:center;gap:8px;font-size:12px;color:var(--text);font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
          <span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="color:var(--verde);"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg></span>
          <span>${isEn ? 'Level 1: Apprentice · Log your first expense to earn +15 XP' : 'Nivel 1: Aprendiz · Registra tu primer gasto para ganar +15 XP'}</span>
        </div>
        <span style="font-size:11px;color:var(--verde);font-weight:800;flex-shrink:0;">${isEn ? 'Achievements →' : 'Logros →'}</span>
      </div>
    `;
    return;
  }

  const state = cargarEstadoGamification();
  const { actual, siguiente, progresoEnNivel } = obtenerNivelActual(state.xp);
  const racha = typeof calcularRacha === "function" ? calcularRacha() : 0;
  const nombreActual = isEn ? (actual.nombreEn || actual.nombre) : actual.nombre;
  const nombreSiguiente = isEn ? (siguiente.nombreEn || siguiente.nombre) : siguiente.nombre;

  cont.innerHTML = `
    <div class="card" style="margin-bottom:12px;padding:12px 14px;background:linear-gradient(135deg,rgba(34,197,94,0.08),rgba(16,185,129,0.03));border:1px solid rgba(34,197,94,0.2);border-radius:18px;cursor:pointer;" onclick="abrirModalMedallas()">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
        <div style="display:flex;align-items:center;gap:10px;">
          <div style="width:36px;height:36px;border-radius:12px;background:rgba(34,197,94,0.15);display:flex;align-items:center;justify-content:center;font-size:18px;border:1px solid rgba(34,197,94,0.3);">
            ${typeof svgIcon === "function" ? svgIcon(actual.icon || "sparkles", 20, "", "color:var(--verde);") : "✦"}
          </div>
          <div>
            <div style="font-size:10px;color:var(--verde);font-weight:800;letter-spacing:0.04em;text-transform:uppercase;">${isEn ? 'LEVEL' : 'NIVEL'} ${actual.nivel}</div>
            <div style="font-size:13px;font-weight:900;color:var(--text);">${nombreActual}</div>
          </div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:12px;font-weight:900;color:var(--text);">${state.xp} <span style="font-size:10px;color:var(--muted);">XP</span></div>
          <div style="font-size:10px;color:var(--hint);">${isEn ? 'Streak:' : 'Racha:'} ${racha}d</div>
        </div>
      </div>

      <div style="width:100%;height:6px;background:rgba(255,255,255,0.06);border-radius:4px;overflow:hidden;margin-bottom:4px;">
        <div style="width:${progresoEnNivel}%;height:100%;background:linear-gradient(90deg,#22c55e,#10b981);border-radius:4px;"></div>
      </div>
      <div style="display:flex;justify-content:space-between;font-size:10px;color:var(--muted);">
        <span>${progresoEnNivel}% ${isEn ? 'completed' : 'completado'}</span>
        <span>${isEn ? 'Next:' : 'Siguiente:'} ${nombreSiguiente} (${actual.xpMax + 1} XP)</span>
      </div>
    </div>
  `;
}

window.abrirModalLogros = abrirModalMedallas;

function abrirModalMedallas() {
  let modal = document.getElementById("modalMedallas");
  if (!modal) {
    const div = document.createElement("div");
    div.id = "modalMedallas";
    div.className = "modal-overlay oculto";
    div.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.85);backdrop-filter:blur(10px);z-index:999999;display:none;align-items:center;justify-content:center;padding:16px;";
    document.body.appendChild(div);
    modal = div;
  }

  const state = cargarEstadoGamification();
  const { actual, progresoEnNivel } = obtenerNivelActual(state.xp);
  const isEn = (typeof idioma !== "undefined" ? idioma : "es") === "en";
  const nombreActual = isEn ? (actual.nombreEn || actual.nombre) : actual.nombre;

  modal.innerHTML = `
    <div class="modal-card card" style="max-width:440px;width:100%;max-height:85vh;overflow-y:auto;background:var(--card);border-radius:24px;padding:24px;border:1px solid rgba(255,255,255,0.12);">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;">
        <div style="display:flex;align-items:center;gap:8px;">
          <span style="color:var(--verde);display:flex;align-items:center;"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg></span>
          <div>
            <h3 style="margin:0;font-size:16px;font-weight:800;">${isEn ? 'Financial Level & Achievements' : 'Logros y Nivel Financiero'}</h3>
            <div style="font-size:11px;color:var(--muted);">${isEn ? 'Earn XP by logging expenses and reaching goals' : 'Gana XP registrando gastos y cumpliendo metas'}</div>
          </div>
        </div>
        <button onclick="document.getElementById('modalMedallas').style.display='none'" class="btn-sm btn-gris" style="border-radius:50%;width:30px;height:30px;padding:0;margin:0;">✕</button>
      </div>

      <!-- Card Nivel -->
      <div style="background:rgba(34,197,94,0.08);border:1px solid rgba(34,197,94,0.25);border-radius:16px;padding:14px;text-align:center;margin-bottom:16px;">
        <div style="margin-bottom:6px;display:flex;justify-content:center;color:var(--verde);">${typeof svgIcon === "function" ? svgIcon(actual.icon || "sparkles", 32) : "✦"}</div>
        <div style="font-size:11px;font-weight:800;color:var(--verde);text-transform:uppercase;">${isEn ? 'LEVEL' : 'NIVEL'} ${actual.nivel}</div>
        <div style="font-size:16px;font-weight:900;margin-bottom:4px;">${nombreActual}</div>
        <div style="font-size:12px;color:var(--muted);margin-bottom:8px;">${state.xp} ${isEn ? 'Total Accumulated XP' : 'XP Totales Acumulados'}</div>
        <div style="width:100%;height:6px;background:rgba(255,255,255,0.08);border-radius:4px;overflow:hidden;">
          <div style="width:${progresoEnNivel}%;height:100%;background:var(--verde);border-radius:4px;"></div>
        </div>
      </div>

      <!-- Escudo Protector de Racha (Streak Freeze) -->
      <div style="background:rgba(56,189,248,0.08);border:1px solid rgba(56,189,248,0.28);border-radius:14px;padding:12px 14px;margin-bottom:16px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
        <div style="flex:1;min-width:170px;">
          <div style="font-size:12px;font-weight:800;color:#38bdf8;">🛡️ ${isEn ? "Streak Freeze Shield" : "Escudo Protector de Racha"} (${state.escudosRacha || 0}/2)</div>
          <div style="font-size:10.5px;color:var(--muted);margin-top:2px;">${isEn ? "Automatically protects your streak if you miss 1 day." : "Protege tu racha automáticamente si un día olvidas registrar."}</div>
        </div>
        <button type="button" onclick="canjearEscudoRachaConXP()" class="btn-sm btn-gris" style="margin:0;padding:6px 11px;font-size:11px;border-radius:9px;color:#38bdf8;border-color:rgba(56,189,248,0.35);" ${(state.escudosRacha || 0) >= 2 ? "disabled" : ""}>
          ${(state.escudosRacha || 0) >= 2 ? (isEn ? "Max Equipped" : "Al Máximo") : (isEn ? "Equip (150 XP)" : "Recargar (150 XP)")}
        </button>
      </div>

      <!-- Desafíos Semanales -->
      <div style="font-size:12px;font-weight:800;color:var(--text);margin-bottom:8px;">${isEn ? "This Week's Challenges" : "Desafíos de Esta Semana"}</div>
      <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:16px;">
        ${(state.desafiosSemana || []).map(d => `
          <div style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);padding:10px 12px;border-radius:12px;display:flex;align-items:center;justify-content:space-between;">
            <div>
              <div style="font-size:12px;font-weight:700;">${isEn ? (d.tituloEn || d.titulo) : d.titulo}</div>
              <div style="font-size:10px;color:var(--muted);">${isEn ? (d.descEn || d.desc) : d.desc}</div>
            </div>
            <span style="font-size:11px;font-weight:800;color:#eab308;background:rgba(234,179,8,0.1);padding:3px 8px;border-radius:8px;">+${d.xp} XP</span>
          </div>
        `).join("")}
      </div>

      <!-- Medallas Desbloqueadas -->
      <div style="font-size:12px;font-weight:800;color:var(--text);margin-bottom:8px;">${isEn ? "Medals Gallery" : "Galería de Medallas"}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        ${MEDALLAS_DISPONIBLES.map(m => {
          const desbloqueada = state.medallas.includes(m.id);
          const titM = isEn ? (m.tituloEn || m.titulo) : m.titulo;
          const descM = isEn ? (m.descEn || m.desc) : m.desc;
          return `
            <div style="background:rgba(255,255,255,${desbloqueada ? '0.04' : '0.01'});border:1px solid rgba(255,255,255,${desbloqueada ? '0.12' : '0.04'});border-radius:12px;padding:10px;text-align:center;opacity:${desbloqueada ? '1' : '0.4'};">
              <div style="margin-bottom:4px;display:flex;justify-content:center;color:${desbloqueada ? 'var(--verde)' : 'var(--muted)'};">${typeof svgIcon === "function" ? svgIcon(m.icon || "award", 22) : "✦"}</div>
              <div style="font-size:11px;font-weight:800;margin-top:4px;">${titM}</div>
              <div style="font-size:9px;color:var(--muted);">${descM}</div>
              <div style="font-size:9px;font-weight:700;color:${desbloqueada ? 'var(--verde)' : 'var(--hint)'};margin-top:4px;">
                ${desbloqueada ? (isEn ? 'Obtained' : 'Obtenida') : `+${m.xp} XP`}
              </div>
            </div>
          `;
        }).join("")}
      </div>
    </div>
  `;

  modal.style.display = "flex";
}

document.addEventListener("DOMContentLoaded", () => {
  renderWidgetNivel();
});
