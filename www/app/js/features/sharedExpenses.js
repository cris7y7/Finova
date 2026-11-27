// ══════════════════════════════════════════════════════════════════════════
// NOVYRA SHARED EXPENSES & COUPLE FINANCES ENGINE V5.2 (PRO FINTECH MASTERCLASS)
// Finanzas en Pareja, Roommates, Viajes y Grupos con Liquidación Inteligente
// Inspirado en Monarch Money, Splitwise Pro & Honeydue
// ══════════════════════════════════════════════════════════════════════════

window.SharedExpenses = (function () {
  const STORAGE_KEY = "novyra_grupos_compartidos";
  let grupoActivoId = null;

  // ── Almacenamiento y Carga ─────────────────────────────────────────────
  function cargarGrupos() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        // Inicialmente se crea con el grupo de ejemplo
        const defaultGroup = [
          {
            id: "grp_pareja_default",
            nombre: "Casa & Pareja",
            emoji: "👩‍❤️‍👨",
            tipo: "pareja",
            esEjemplo: true,
            fechaCreacion: new Date().toISOString(),
            participantes: [
              { id: "user_yo", nombre: "Yo", avatar: "👤", esUsuarioActual: true },
              { id: "user_pareja", nombre: "Mi Pareja", avatar: "👩", esUsuarioActual: false }
            ],
            gastos: [
              {
                id: "g_demo_1",
                concepto: "Mercado quincenal",
                monto: 160000,
                fecha: new Date(Date.now() - 86400000 * 2).toISOString(),
                pagadoPor: "user_yo",
                categoria: "Comida",
                division: {
                  tipo: "iguales",
                  partes: { user_yo: 80000, user_pareja: 80000 }
                }
              },
              {
                id: "g_demo_2",
                concepto: "Servicio de Internet & TV",
                monto: 90000,
                fecha: new Date(Date.now() - 86400000).toISOString(),
                pagadoPor: "user_pareja",
                categoria: "Servicios",
                division: {
                  tipo: "iguales",
                  partes: { user_yo: 45000, user_pareja: 45000 }
                }
              }
            ],
            liquidaciones: [
              {
                id: "liq_demo_1",
                deQuien: "user_pareja",
                aQuien: "user_yo",
                monto: 35000,
                fecha: new Date(Date.now() - 86400000 * 1).toISOString(),
                nota: "Nequi / DaviPlata"
              }
            ]
          }
        ];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultGroup));
        return defaultGroup;
      }
      return JSON.parse(raw);
    } catch (e) {
      console.error("Error cargando grupos compartidos:", e);
      return [];
    }
  }

  function guardarGrupos(grupos) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(grupos));
      if (typeof notificarCambioYBackupDrive === "function") {
        notificarCambioYBackupDrive();
      }
    } catch (e) {
      console.error("Error guardando grupos compartidos:", e);
    }
  }

  function obtenerGrupoActivo() {
    const grupos = cargarGrupos();
    if (!grupos.length) return null;
    if (!grupoActivoId) {
      grupoActivoId = grupos[0].id;
    }
    return grupos.find(g => g.id === grupoActivoId) || grupos[0];
  }

  function setGrupoActivoId(id) {
    grupoActivoId = id;
    renderVistaCompartido();
  }

  function limpiarEjemplosYCrear() {
    guardarGrupos([]);
    grupoActivoId = null;
    abrirModalNuevoGrupo();
  }

  function restaurarGrupoEjemplo() {
    localStorage.removeItem(STORAGE_KEY);
    grupoActivoId = null;
    renderVistaCompartido();
    if (typeof toast === "function") toast(" Grupo de ejemplo restaurado", "info");
  }

  function crearGrupoPlantilla(tipo, nombreDefecto, emojiDefecto, partnerDefecto) {
    const grupos = cargarGrupos().filter(g => !g.esEjemplo);
    const nuevo = {
      id: "grp_" + Date.now(),
      nombre: nombreDefecto,
      emoji: emojiDefecto,
      tipo: tipo,
      esEjemplo: false,
      fechaCreacion: new Date().toISOString(),
      participantes: [
        { id: "user_yo", nombre: "Yo", avatar: "👤", esUsuarioActual: true },
        { id: "user_" + Date.now(), nombre: partnerDefecto, avatar: emojiDefecto === "👩‍❤️‍👨" ? "👩" : "👤", esUsuarioActual: false }
      ],
      gastos: [],
      liquidaciones: []
    };

    grupos.push(nuevo);
    guardarGrupos(grupos);
    grupoActivoId = nuevo.id;
    renderVistaCompartido();

    if (typeof ganarXP === "function") ganarXP(25, "Nuevo Grupo Creado");
    if (typeof desbloquearMedalla === "function") desbloquearMedalla("equipo_financiero");
    if (typeof toast === "function") toast(` Espacio "${nombreDefecto}" creado con éxito`, "success");
  }

  // ── Motor Matemático de Balances y Liquidación ──────────────────────────
  function calcularBalancesGrupo(grupo) {
    if (!grupo || !grupo.participantes) return { balances: {}, totalGastado: 0, balanceUsuario: 0, deudasDirectas: [] };

    const balances = {};
    let totalGastado = 0;

    grupo.participantes.forEach(p => {
      balances[p.id] = 0;
    });

    (grupo.gastos || []).forEach(g => {
      totalGastado += g.monto;
      const pagador = g.pagadoPor;
      if (balances[pagador] !== undefined) {
        balances[pagador] += g.monto;
      }

      if (g.division && g.division.partes) {
        Object.entries(g.division.partes).forEach(([pId, montoParte]) => {
          if (balances[pId] !== undefined) {
            balances[pId] -= montoParte;
          }
        });
      }
    });

    (grupo.liquidaciones || []).forEach(liq => {
      if (balances[liq.deQuien] !== undefined) {
        balances[liq.deQuien] += liq.monto;
      }
      if (balances[liq.aQuien] !== undefined) {
        balances[liq.aQuien] -= liq.monto;
      }
    });

    const yo = grupo.participantes.find(p => p.esUsuarioActual) || grupo.participantes[0];
    const balanceUsuario = yo ? (balances[yo.id] || 0) : 0;

    const deudores = [];
    const acreedores = [];

    Object.entries(balances).forEach(([pId, val]) => {
      const pObj = grupo.participantes.find(p => p.id === pId);
      if (val < -1) {
        deudores.push({ id: pId, nombre: pObj ? pObj.nombre : pId, avatar: pObj ? pObj.avatar : "👤", monto: Math.abs(val) });
      } else if (val > 1) {
        acreedores.push({ id: pId, nombre: pObj ? pObj.nombre : pId, avatar: pObj ? pObj.avatar : "👤", monto: val });
      }
    });

    const deudasDirectas = [];
    let dIdx = 0;
    let aIdx = 0;

    while (dIdx < deudores.length && aIdx < acreedores.length) {
      const deudor = deudores[dIdx];
      const acreedor = acreedores[aIdx];
      const pago = Math.min(deudor.monto, acreedor.monto);

      if (pago > 0) {
        deudasDirectas.push({
          deudorId: deudor.id,
          deudorNombre: deudor.nombre,
          deudorAvatar: deudor.avatar,
          acreedorId: acreedor.id,
          acreedorNombre: acreedor.nombre,
          acreedorAvatar: acreedor.avatar,
          monto: Math.round(pago)
        });
      }

      deudor.monto -= pago;
      acreedor.monto -= pago;

      if (deudor.monto < 1) dIdx++;
      if (acreedor.monto < 1) aIdx++;
    }

    return { balances, totalGastado, balanceUsuario, deudasDirectas };
  }

  // ── Renderizado Principal de la Sección ────────────────────────────────
  function renderVistaCompartido() {
    const cont = document.getElementById("sec-compartido");
    if (!cont) return;

    const grupos = cargarGrupos();
    const isEn = (typeof idioma !== "undefined" ? idioma : "es") === "en";
    
    // ONBOARDING & EMPTY STATE PRO (100% Centrado, Alineado y con Plantillas)
    if (!grupos.length) {
      cont.innerHTML = `
        <div class="card" style="display:flex;flex-direction:column;align-items:center;text-align:center;padding:36px 20px;border-radius:26px;background:linear-gradient(135deg,rgba(255,255,255,0.03),rgba(255,255,255,0.01));border:1px solid rgba(255,255,255,0.08);box-shadow:0 15px 35px rgba(0,0,0,0.5);">
          
          <div style="width:64px;height:64px;border-radius:20px;background:linear-gradient(135deg,rgba(34,197,94,0.15),rgba(6,182,212,0.15));border:1px solid rgba(34,197,94,0.3);display:flex;align-items:center;justify-content:center;font-size:32px;margin-bottom:16px;box-shadow:0 0 25px rgba(34,197,94,0.2);">
            👥
          </div>

          <h2 style="margin:0 0 8px;font-size:20px;font-weight:900;color:var(--text);text-align:center;width:100%;letter-spacing:-0.01em;">
            ${isEn ? "Couple & Group Finances" : "Finanzas en Pareja & Grupos"}
          </h2>

          <p style="color:var(--muted);font-size:13px;max-width:340px;margin:0 auto 24px;line-height:1.6;text-align:center;">
            ${isEn ? "Manage shared household, rent, outings, and travel expenses with instant 50/50 splits and net balances." : "Gestiona gastos compartidos de casa, arriendo, salidas y viajes con división 50/50 automática y saldos netos al instante."}
          </p>

          <button onclick="SharedExpenses.abrirModalNuevoGrupo()" class="btn-primary" style="margin:0 0 24px;width:100%;max-width:300px;padding:14px 20px;border-radius:16px;font-size:14px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:8px;background:linear-gradient(135deg,#22c55e,#16a34a);color:#022c16;box-shadow:0 8px 24px rgba(34,197,94,0.3);">
            <i data-lucide="plus-circle" style="width:18px;height:18px;"></i>
            <span>${isEn ? "+ Create First Space" : "+ Crear Primer Espacio"}</span>
          </button>

          <!-- PLANTILLAS RÁPIDAS A 1-TAP -->
          <div style="width:100%;border-top:1px solid rgba(255,255,255,0.06);padding-top:20px;">
            <div style="font-size:11px;font-weight:800;color:var(--muted);letter-spacing:0.06em;text-transform:uppercase;margin-bottom:12px;text-align:center;">
              ${isEn ? "OR CHOOSE A QUICK TEMPLATE" : "O ELIGE UNA PLANTILLA RÁPIDA"}
            </div>

            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <div onclick="SharedExpenses.crearGrupoPlantilla('pareja','Casa & Pareja','👩‍❤️‍👨','Mi Pareja')" style="cursor:pointer;background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);border-radius:16px;padding:12px 10px;text-align:center;transition:0.2s;" onmouseover="this.style.borderColor='rgba(34,197,94,0.4)'" onmouseout="this.style.borderColor='rgba(255,255,255,0.06)'">
                <div style="font-size:24px;margin-bottom:4px;">👩‍❤️‍👨</div>
                <div style="font-size:12px;font-weight:800;color:#fff;">${isEn ? "Home & Couple" : "Casa & Pareja"}</div>
                <div style="font-size:10px;color:var(--muted);margin-top:2px;">${isEn ? "50/50 & Groceries" : "50/50 y Mercado"}</div>
              </div>

              <div onclick="SharedExpenses.crearGrupoPlantilla('hogar','Hogar & Roommates','🏠','Roommate')" style="cursor:pointer;background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);border-radius:16px;padding:12px 10px;text-align:center;transition:0.2s;" onmouseover="this.style.borderColor='rgba(34,197,94,0.4)'" onmouseout="this.style.borderColor='rgba(255,255,255,0.06)'">
                <div style="font-size:24px;margin-bottom:4px;">🏠</div>
                <div style="font-size:12px;font-weight:800;color:#fff;">Roommates</div>
                <div style="font-size:10px;color:var(--muted);margin-top:2px;">${isEn ? "Rent & Utilities" : "Arriendo & Servicios"}</div>
              </div>

              <div onclick="SharedExpenses.crearGrupoPlantilla('viaje','Viaje / Vacaciones','🏖️','Amigo de Viaje')" style="cursor:pointer;background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);border-radius:16px;padding:12px 10px;text-align:center;transition:0.2s;" onmouseover="this.style.borderColor='rgba(34,197,94,0.4)'" onmouseout="this.style.borderColor='rgba(255,255,255,0.06)'">
                <div style="font-size:24px;margin-bottom:4px;">🏖️</div>
                <div style="font-size:12px;font-weight:800;color:#fff;">${isEn ? "Trip / Vacation" : "Viaje / Vacaciones"}</div>
                <div style="font-size:10px;color:var(--muted);margin-top:2px;">${isEn ? "Hotels & Flights" : "Hoteles & Vuelos"}</div>
              </div>

              <div onclick="SharedExpenses.crearGrupoPlantilla('amigos','Salidas & Amigos','🍕','Amigo')" style="cursor:pointer;background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);border-radius:16px;padding:12px 10px;text-align:center;transition:0.2s;" onmouseover="this.style.borderColor='rgba(34,197,94,0.4)'" onmouseout="this.style.borderColor='rgba(255,255,255,0.06)'">
                <div style="font-size:24px;margin-bottom:4px;">🍕</div>
                <div style="font-size:12px;font-weight:800;color:#fff;">${isEn ? "Outings & Friends" : "Salidas & Amigos"}</div>
                <div style="font-size:10px;color:var(--muted);margin-top:2px;">${isEn ? "Dinners & Bills" : "Cenas & Cuentas"}</div>
              </div>
            </div>

            <button onclick="SharedExpenses.restaurarGrupoEjemplo()" class="btn-gris btn-sm" style="margin:16px auto 0;font-size:11px;color:var(--muted);border:none;background:transparent;text-decoration:underline;">
              ${isEn ? "Reload interactive demo data" : "Recargar datos de ejemplo interactivos"}
            </button>
          </div>
        </div>
      `;
      if (typeof lucide !== "undefined") lucide.createIcons();
      return;
    }

    const grupoActual = obtenerGrupoActivo();
    const { balances, totalGastado, balanceUsuario, deudasDirectas } = calcularBalancesGrupo(grupoActual);
    const yo = grupoActual.participantes.find(p => p.esUsuarioActual) || grupoActual.participantes[0];
    const fmt = typeof fmtMoneda === "function" ? fmtMoneda : (v) => `$${v.toLocaleString()}`;

    // Estado del balance para el Hero Card
    let heroBg = "linear-gradient(135deg, rgba(34, 197, 94, 0.15), rgba(6, 182, 212, 0.05))";
    let heroBorder = "rgba(34, 197, 94, 0.35)";
    let heroColor = "var(--verde)";
    let heroTexto = isEn ? "You are owed in total" : "Te deben en total";
    let heroSub = isEn ? "You are in credit in this group" : "Estás a favor en este grupo";
    let heroBadge = `<span style="font-size:10px;padding:3px 8px;border-radius:8px;background:rgba(34,197,94,0.2);color:var(--verde);font-weight:800;">${isEn ? 'IN CREDIT' : 'A FAVOR'}</span>`;

    if (balanceUsuario < -10) {
      heroBg = "linear-gradient(135deg, rgba(239, 68, 68, 0.15), rgba(220, 38, 38, 0.05))";
      heroBorder = "rgba(239, 68, 68, 0.35)";
      heroColor = "#ef4444";
      heroTexto = isEn ? "You owe in total" : "Debes en total";
      heroSub = isEn ? "You have a pending balance to settle" : "Tienes un saldo pendiente por transferir";
      heroBadge = `<span style="font-size:10px;padding:3px 8px;border-radius:8px;background:rgba(239,68,68,0.2);color:#ef4444;font-weight:800;">${isEn ? 'PENDING SETTLEMENT' : 'PENDIENTE DE PAGO'}</span>`;
    } else if (Math.abs(balanceUsuario) <= 10) {
      heroBg = "linear-gradient(135deg, rgba(255, 255, 255, 0.04), rgba(255, 255, 255, 0.01))";
      heroBorder = "rgba(255, 255, 255, 0.1)";
      heroColor = "#fff";
      heroTexto = isEn ? "All settled up" : "Están a mano";
      heroSub = isEn ? "No pending balances in this group" : "No hay deudas pendientes en este grupo";
      heroBadge = `<span style="font-size:10px;padding:3px 8px;border-radius:8px;background:rgba(34,197,94,0.15);color:var(--verde);font-weight:800;">${isEn ? 'ALL SETTLED ' : 'AL DÍA '}</span>`;
    }

    cont.innerHTML = `
      <!-- BANNER DE MODO EJEMPLO SI APLICA -->
      ${grupoActual.esEjemplo ? `
        <div style="background:linear-gradient(135deg,rgba(59,130,246,0.12),rgba(147,51,234,0.08));border:1px solid rgba(59,130,246,0.3);padding:10px 14px;border-radius:16px;margin-bottom:14px;display:flex;align-items:center;justify-content:space-between;gap:10px;">
          <div style="font-size:11.5px;color:#93c5fd;display:flex;align-items:center;gap:6px;">
            <span>💡</span>
            <span>${isEn ? "You are viewing an <strong>interactive demo space</strong> to test shared expenses." : "Estás viendo un <strong>grupo de ejemplo interactivo</strong> para aprender a usar el módulo."}</span>
          </div>
          <button onclick="SharedExpenses.limpiarEjemplosYCrear()" class="btn-sm btn-gris" style="margin:0;padding:5px 10px;font-size:10.5px;white-space:nowrap;border-radius:10px;color:#fca5a5;border-color:rgba(239,68,68,0.3);background:rgba(239,68,68,0.1);">
            🗑️ ${isEn ? "Reset & Create Mine" : "Limpiar & Crear Mío"}
          </button>
        </div>
      ` : ''}

      <!-- SELECTOR DE GRUPOS / TABS -->
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;overflow-x:auto;padding-bottom:4px;gap:8px;">
        <div style="display:flex;gap:8px;align-items:center;flex:1;overflow-x:auto;">
          ${grupos.map(g => `
            <button onclick="SharedExpenses.setGrupoActivoId('${g.id}')" 
              style="margin:0;padding:8px 14px;border-radius:14px;font-size:12px;font-weight:700;white-space:nowrap;display:flex;align-items:center;gap:6px;background:${g.id === grupoActual.id ? 'rgba(34,197,94,0.12)' : 'rgba(255,255,255,0.03)'};border:1px solid ${g.id === grupoActual.id ? 'rgba(34,197,94,0.4)' : 'rgba(255,255,255,0.08)'};color:${g.id === grupoActual.id ? 'var(--verde)' : 'var(--text)'};">
              <span>${g.emoji || '👥'}</span> <span>${g.nombre}</span>
            </button>
          `).join("")}
        </div>
        <div style="display:flex;gap:6px;">
          <button onclick="SharedExpenses.abrirModalNuevoGrupo()" class="btn-gris btn-sm" style="margin:0;padding:8px 10px;border-radius:12px;font-size:11px;white-space:nowrap;display:flex;align-items:center;gap:4px;" title="${isEn ? 'Create new group' : 'Crear nuevo grupo'}">
            <i data-lucide="plus" style="width:14px;height:14px;"></i> <span>${isEn ? 'New' : 'Nuevo'}</span>
          </button>
          <button onclick="SharedExpenses.abrirModalAjustesGrupo()" class="btn-gris btn-sm" style="margin:0;padding:8px 10px;border-radius:12px;font-size:11px;white-space:nowrap;display:flex;align-items:center;gap:4px;" title="${isEn ? 'Settings and delete group' : 'Ajustes y eliminar grupo'}">
            <i data-lucide="settings" style="width:14px;height:14px;"></i> <span>${isEn ? 'Settings' : 'Ajustes'}</span>
          </button>
        </div>
      </div>

      <!-- HERO CARD: BALANCE PERSONAL EN ESTE GRUPO -->
      <div class="card" style="background:${heroBg};border:1px solid ${heroBorder};border-radius:24px;padding:20px;margin-bottom:16px;box-shadow:0 10px 30px rgba(0,0,0,0.4);">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;">
          <div>
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">
              <span style="font-size:10.5px;font-weight:800;color:var(--muted);letter-spacing:0.06em;text-transform:uppercase;">${heroTexto}</span>
              ${heroBadge}
            </div>
            <div style="font-size:32px;font-weight:900;color:${heroColor};letter-spacing:-0.02em;">${fmt(Math.abs(balanceUsuario))}</div>
            <div style="font-size:11px;color:var(--text2);margin-top:2px;">${heroSub}</div>
          </div>
          <div style="text-align:right;background:rgba(0,0,0,0.25);padding:10px 14px;border-radius:14px;border:1px solid rgba(255,255,255,0.05);">
            <div style="font-size:9.5px;color:var(--muted);font-weight:700;text-transform:uppercase;">${isEn ? 'TOTAL SPENT' : 'TOTAL GASTADO'}</div>
            <div style="font-size:15px;font-weight:800;color:var(--text);margin-top:2px;">${fmt(totalGastado)}</div>
            <div style="font-size:9.5px;color:var(--muted);">${(grupoActual.gastos || []).length} ${isEn ? 'expenses' : 'gastos'}</div>
          </div>
        </div>

        <!-- BOTONES DE ACCIÓN RÁPIDA -->
        <div style="display:grid;grid-template-columns:1.4fr 1fr;gap:10px;margin-top:16px;">
          <button onclick="SharedExpenses.abrirModalGastoCompartido()" class="btn-primary" style="margin:0;padding:12px;border-radius:14px;font-size:12.5px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:6px;background:linear-gradient(135deg,#22c55e,#16a34a);color:#022c16;box-shadow:0 4px 15px rgba(34,197,94,0.25);">
            <i data-lucide="plus-circle" style="width:16px;height:16px;"></i>
            <span>${isEn ? "+ Shared Expense" : "+ Gasto Compartido"}</span>
          </button>
          <button onclick="SharedExpenses.abrirModalLiquidar()" class="btn-azul" style="margin:0;padding:12px;border-radius:14px;font-size:12px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:6px;background:linear-gradient(135deg,#0284c7,#0369a1);box-shadow:0 4px 15px rgba(2,132,199,0.2);">
            <i data-lucide="arrow-left-right" style="width:14px;height:14px;"></i>
            <span>${isEn ? "💸 Settle Balance" : "💸 Saldar Cuenta"}</span>
          </button>
        </div>
      </div>

      <!-- DESGLOSE DEUDAS DIRECTAS & PARTICIPANTES -->
      <div class="card" style="margin-bottom:16px;padding:16px;border-radius:20px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:6px;">
          <h3 style="margin:0;font-size:13.5px;font-weight:800;display:flex;align-items:center;gap:6px;">
            <i data-lucide="users" style="width:15px;height:15px;color:var(--verde);"></i>
            <span>${isEn ? "Account Balances" : "Estado de Cuentas"}</span>
          </h3>
          <div style="display:flex;gap:6px;align-items:center;">
            <button onclick="SharedExpenses.compartirCuentaEnImagen()" class="btn-sm btn-gris" style="margin:0;padding:6px 10px;border-radius:10px;font-size:11px;font-weight:700;display:flex;align-items:center;gap:5px;background:rgba(56,189,248,0.12);border-color:rgba(56,189,248,0.35);color:#38bdf8;" title="${isEn ? 'Share Ticket' : 'Compartir Ticket'}">
              <span>📸 ${isEn ? "Image" : "Imagen"}</span>
            </button>
            <button onclick="SharedExpenses.compartirResumenWhatsApp()" class="btn-sm btn-gris" style="margin:0;padding:6px 10px;border-radius:10px;font-size:11px;font-weight:700;display:flex;align-items:center;gap:5px;background:rgba(37,211,102,0.12);border-color:rgba(37,211,102,0.35);color:#25D366;">
              <span>📲 WhatsApp</span>
            </button>
          </div>
        </div>

        ${deudasDirectas.length > 0 ? `
          <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px;">
            ${deudasDirectas.map(d => {
              const esYoDeudor = d.deudorId === yo.id;
              const esYoAcreedor = d.acreedorId === yo.id;
              return `
                <div style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.07);padding:12px 14px;border-radius:14px;display:flex;align-items:center;justify-content:space-between;">
                  <div style="display:flex;align-items:center;gap:10px;">
                    <span style="font-size:20px;">${d.deudorAvatar}</span>
                    <div>
                      <div style="font-size:12.5px;font-weight:800;">
                        ${d.deudorNombre} <span style="color:var(--muted);font-weight:400;">${isEn ? 'owes' : 'le debe a'}</span> ${d.acreedorNombre}
                      </div>
                      <div style="font-size:10.5px;color:${esYoDeudor ? '#ef4444' : esYoAcreedor ? 'var(--verde)' : 'var(--muted)'};font-weight:700;margin-top:2px;">
                        ${esYoDeudor ? (isEn ? '👉 You need to transfer' : '👉 Te toca transferir') : esYoAcreedor ? (isEn ? ' You will receive' : ' Te van a transferir') : (isEn ? 'Pending settlement' : 'Liquidación pendiente')}
                      </div>
                    </div>
                  </div>
                  <strong style="font-size:14px;font-weight:900;color:${esYoDeudor ? '#ef4444' : esYoAcreedor ? 'var(--verde)' : 'var(--text)'};">
                    ${fmt(d.monto)}
                  </strong>
                </div>
              `;
            }).join("")}
          </div>
        ` : `
          <div style="background:rgba(34,197,94,0.06);border:1px dashed rgba(34,197,94,0.25);padding:14px;border-radius:14px;text-align:center;font-size:12px;color:var(--verde);font-weight:600;margin-bottom:12px;">
            ${isEn ? "🎉 Everyone in the group is completely settled up!" : "🎉 ¡Todo el grupo está completamente al día y a mano!"}
          </div>
        `}

        <!-- AVATARES DE MIEMBROS -->
        <div style="display:flex;gap:8px;flex-wrap:wrap;border-top:1px solid rgba(255,255,255,0.06);padding-top:12px;">
          ${grupoActual.participantes.map(p => {
            const b = balances[p.id] || 0;
            return `
              <div style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);padding:6px 12px;border-radius:12px;display:flex;align-items:center;gap:6px;font-size:11px;">
                <span>${p.avatar}</span>
                <span style="font-weight:700;">${p.nombre}</span>
                <span style="color:${b > 0 ? 'var(--verde)' : b < 0 ? '#ef4444' : 'var(--muted)'};font-weight:800;">
                  ${b > 0 ? `+${fmt(b)}` : b < 0 ? `-${fmt(Math.abs(b))}` : `$0`}
                </span>
              </div>
            `;
          }).join("")}
        </div>
      </div>

      <!-- HISTORIAL DE GASTOS COMPARTIDOS -->
      <div class="card" style="padding:16px;border-radius:20px;">
        <h3 style="margin:0 0 12px;font-size:13.5px;font-weight:800;display:flex;align-items:center;justify-content:space-between;">
          <div style="display:flex;align-items:center;gap:6px;">
            <i data-lucide="receipt" style="width:15px;height:15px;color:var(--verde);"></i>
            <span>Historial de Gastos del Grupo</span>
          </div>
          <span style="font-size:10.5px;color:var(--muted);font-weight:700;">${(grupoActual.gastos || []).length}</span>
        </h3>

        ${(!grupoActual.gastos || !grupoActual.gastos.length) ? `
          <div class="empty" style="padding:24px;text-align:center;color:var(--muted);font-size:12px;">
            No hay gastos registrados en este grupo aún.
          </div>
        ` : `
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${[...grupoActual.gastos].reverse().map(g => {
              const pagadorObj = grupoActual.participantes.find(p => p.id === g.pagadoPor);
              const pagadorNombre = pagadorObj ? pagadorObj.nombre : "Alguien";
              const pagadorAvatar = pagadorObj ? pagadorObj.avatar : "👤";
              const fechaFmt = new Date(g.fecha).toLocaleDateString(typeof T === "function" ? T("locale") : "es-CO", { day: "2-digit", month: "short" });
              const miParte = (g.division && g.division.partes && g.division.partes[yo.id]) || (g.monto / grupoActual.participantes.length);

              return `
                <div style="background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);padding:10px 12px;border-radius:14px;display:flex;align-items:center;justify-content:space-between;gap:10px;">
                  <div style="display:flex;align-items:center;gap:10px;flex:1;min-width:0;">
                    <div style="width:34px;height:34px;border-radius:10px;background:rgba(255,255,255,0.05);display:flex;align-items:center;justify-content:center;font-size:16px;flex-shrink:0;">
                      ${pagadorAvatar}
                    </div>
                    <div style="min-width:0;flex:1;">
                      <div style="font-size:12.5px;font-weight:700;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                        ${g.concepto}
                      </div>
                      <div style="font-size:10.5px;color:var(--muted);display:flex;gap:6px;align-items:center;margin-top:1px;">
                        <span>Pagó <strong>${pagadorNombre}</strong></span>
                        <span>•</span>
                        <span>${fechaFmt}</span>
                        <span>•</span>
                        <span style="color:#60a5fa;">${g.categoria || 'Varios'}</span>
                      </div>
                    </div>
                  </div>
                  <div style="text-align:right;flex-shrink:0;">
                    <div style="font-size:13px;font-weight:800;color:var(--text);">${fmt(g.monto)}</div>
                    <div style="font-size:10px;color:var(--muted);">Tu parte: ${fmt(miParte)}</div>
                  </div>
                  <button onclick="SharedExpenses.eliminarGasto('${g.id}')" class="btn-gris btn-sm" style="border-radius:8px;padding:4px 6px;margin:0;color:var(--hint);" title="Eliminar gasto">
                    ✕
                  </button>
                </div>
              `;
            }).join("")}
          </div>
        `}
      </div>

      <!-- HISTORIAL DE LIQUIDACIONES -->
      ${(grupoActual.liquidaciones && grupoActual.liquidaciones.length > 0) ? `
        <div class="card" style="margin-top:16px;padding:16px;border-radius:20px;">
          <h3 style="margin:0 0 10px;font-size:12.5px;font-weight:700;color:var(--muted);display:flex;align-items:center;gap:6px;">
            <i data-lucide="check-circle-2" style="width:14px;height:14px;color:var(--verde);"></i>
            <span>Historial de Pagos y Liquidaciones</span>
          </h3>
          <div style="display:flex;flex-direction:column;gap:6px;">
            ${[...grupoActual.liquidaciones].reverse().map(l => {
              const deObj = grupoActual.participantes.find(p => p.id === l.deQuien);
              const aObj = grupoActual.participantes.find(p => p.id === l.aQuien);
              const dFmt = new Date(l.fecha).toLocaleDateString(typeof T === "function" ? T("locale") : "es-CO", { day: "2-digit", month: "short" });
              return `
                <div style="font-size:11px;color:var(--muted);display:flex;align-items:center;justify-content:space-between;background:rgba(255,255,255,0.015);padding:8px 12px;border-radius:10px;border:1px solid rgba(255,255,255,0.04);">
                  <span>💸 <strong>${deObj ? deObj.nombre : 'Alguien'}</strong> pagó a <strong>${aObj ? aObj.nombre : 'Alguien'}</strong> (${l.nota || 'Liquidación'})</span>
                  <div style="display:flex;gap:6px;align-items:center;">
                    <strong style="color:var(--verde);">${fmt(l.monto)}</strong>
                    <span style="font-size:9.5px;color:var(--hint);">${dFmt}</span>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      ` : ''}
    `;

    if (typeof lucide !== "undefined") lucide.createIcons();
  }

  // ── Modales y Flujos de Acción ─────────────────────────────────────────

  function abrirModalNuevoGrupo() {
    let modal = document.getElementById("modalNuevoGrupoCompartido");
    if (!modal) {
      const div = document.createElement("div");
      div.id = "modalNuevoGrupoCompartido";
      div.className = "modal-overlay oculto";
      div.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.85);backdrop-filter:blur(10px);z-index:99999;display:none;align-items:center;justify-content:center;padding:16px;";
      document.body.appendChild(div);
      modal = div;
    }

    modal.innerHTML = `
      <div class="modal-card card" style="max-width:420px;width:100%;background:var(--card);border-radius:24px;padding:24px;border:1px solid rgba(255,255,255,0.12);">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;">
          <div style="display:flex;align-items:center;gap:8px;">
            <span style="font-size:22px;">👥</span>
            <h3 style="margin:0;font-size:16px;font-weight:800;">Nuevo Espacio Compartido</h3>
          </div>
          <button onclick="document.getElementById('modalNuevoGrupoCompartido').style.display='none'" class="btn-sm btn-gris" style="border-radius:50%;width:30px;height:30px;padding:0;margin:0;">✕</button>
        </div>

        <div class="form-sublabel">Nombre del grupo o espacio</div>
        <input type="text" id="ngNombre" placeholder="Ej. Casa & Pareja, Viaje a Cartagena, Roommates..." style="margin-top:2px;">

        <div class="input-row" style="margin-top:10px;">
          <div>
            <div class="form-sublabel">Emoji representativo</div>
            <select id="ngEmoji" style="margin-top:2px;">
              <option value="👩‍❤️‍👨">👩‍❤️‍👨 Pareja</option>
              <option value="🏠">🏠 Hogar / Casa</option>
              <option value="🏖️">🏖️ Viaje / Vacaciones</option>
              <option value="🍕">🍕 Amigos / Salidas</option>
              <option value="💼">💼 Proyecto / Negocio</option>
              <option value="🚗">🚗 Transporte Compartido</option>
            </select>
          </div>
          <div>
            <div class="form-sublabel">Nombre de tu acompañante / partner</div>
            <input type="text" id="ngPartner" placeholder="Ej. Valentina, Carlos..." style="margin-top:2px;">
          </div>
        </div>

        <button onclick="SharedExpenses.guardarNuevoGrupo()" class="btn-primary" style="margin-top:16px;padding:12px;font-weight:800;width:100%;border-radius:14px;background:linear-gradient(135deg,#22c55e,#16a34a);color:#022c16;">
           Crear Espacio Compartido
        </button>
      </div>
    `;

    modal.style.display = "flex";
  }

  function guardarNuevoGrupo() {
    const elNombre = document.getElementById("ngNombre");
    const elEmoji = document.getElementById("ngEmoji");
    const elPartner = document.getElementById("ngPartner");
    const nombre = elNombre ? elNombre.value.trim() : "";
    const emoji = elEmoji ? elEmoji.value : "👥";
    const partner = elPartner ? elPartner.value.trim() : "Pareja";

    if (!nombre) {
      if (typeof toast === "function") toast("Por favor ingresa un nombre para el grupo", "warn");
      return;
    }

    const grupos = cargarGrupos().filter(g => !g.esEjemplo);
    const nuevo = {
      id: "grp_" + Date.now(),
      nombre,
      emoji,
      tipo: "pareja",
      esEjemplo: false,
      fechaCreacion: new Date().toISOString(),
      participantes: [
        { id: "user_yo", nombre: "Yo", avatar: "👤", esUsuarioActual: true },
        { id: "user_" + Date.now(), nombre: partner, avatar: emoji === "👩‍❤️‍👨" ? "👩" : "👤", esUsuarioActual: false }
      ],
      gastos: [],
      liquidaciones: []
    };

    grupos.push(nuevo);
    guardarGrupos(grupos);
    grupoActivoId = nuevo.id;

    document.getElementById("modalNuevoGrupoCompartido").style.display = "none";
    renderVistaCompartido();

    if (typeof ganarXP === "function") ganarXP(25, "Nuevo Grupo Creado");
    if (typeof desbloquearMedalla === "function") desbloquearMedalla("equipo_financiero");
    if (typeof toast === "function") toast(` Grupo "${nombre}" creado con éxito`, "success");
  }

  function abrirModalGastoCompartido() {
    const grupo = obtenerGrupoActivo();
    if (!grupo) return;

    let modal = document.getElementById("modalGastoCompartido");
    if (!modal) {
      const div = document.createElement("div");
      div.id = "modalGastoCompartido";
      div.className = "modal-overlay oculto";
      div.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.85);backdrop-filter:blur(10px);z-index:99999;display:none;align-items:center;justify-content:center;padding:16px;";
      document.body.appendChild(div);
      modal = div;
    }

    modal.innerHTML = `
      <div class="modal-card card" style="max-width:440px;width:100%;background:var(--card);border-radius:24px;padding:24px;border:1px solid rgba(255,255,255,0.12);">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">
          <div style="display:flex;align-items:center;gap:8px;">
            <span style="font-size:22px;">🧾</span>
            <div>
              <h3 style="margin:0;font-size:16px;font-weight:800;">Registrar Gasto en ${grupo.nombre}</h3>
              <div style="font-size:11px;color:var(--muted);">El gasto se dividirá automáticamente</div>
            </div>
          </div>
          <button onclick="document.getElementById('modalGastoCompartido').style.display='none'" class="btn-sm btn-gris" style="border-radius:50%;width:30px;height:30px;padding:0;margin:0;">✕</button>
        </div>

        <div class="form-sublabel">Concepto o Descripción</div>
        <input type="text" id="gcConcepto" placeholder="Ej. Mercado, Cine, Arriendo, Gasolina..." style="margin-top:2px;">

        <div class="input-row" style="margin-top:10px;">
          <div>
            <div class="form-sublabel">Monto Total ($)</div>
            <input type="number" id="gcMonto" placeholder="0" min="0" style="margin-top:2px;font-size:16px;font-weight:900;color:var(--verde);">
          </div>
          <div>
            <div class="form-sublabel">Categoría</div>
            <select id="gcCategoria" style="margin-top:2px;">
              <option value="Comida">🍔 Comida</option>
              <option value="Servicios">💡 Servicios</option>
              <option value="Hogar">🏠 Hogar</option>
              <option value="Transporte">🚗 Transporte</option>
              <option value="Ocio">🎉 Ocio</option>
              <option value="Viajes">✈️ Viajes</option>
              <option value="Otros">📦 Otros</option>
            </select>
          </div>
        </div>

        <div class="input-row" style="margin-top:10px;">
          <div>
            <div class="form-sublabel">¿Quién pagó el gasto?</div>
            <select id="gcPagadoPor" style="margin-top:2px;">
              ${grupo.participantes.map(p => `
                <option value="${p.id}">${p.avatar} ${p.nombre}</option>
              `).join("")}
            </select>
          </div>
          <div>
            <div class="form-sublabel">Forma de división</div>
            <select id="gcDivision" style="margin-top:2px;" onchange="const w=document.getElementById('gcPorcentajeWrap');if(w)w.style.display=(this.value==='porcentaje'?'block':'none');">
              <option value="50_50">⚖️ Partes Iguales (50/50)</option>
              <option value="porcentaje">📊 Porcentaje Personalizado (%)</option>
              <option value="total_otro">👉 Paga todo la otra persona</option>
              <option value="total_yo">👈 Pagado 100% por mí</option>
            </select>
          </div>
        </div>

        <div id="gcPorcentajeWrap" style="display:none;margin-top:10px;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);">
          <div style="display:flex;justify-content:space-between;font-size:11.5px;margin-bottom:4px;">
            <span>Mi parte (%): <strong id="gcPctYoLabel" style="color:var(--verde);">60%</strong></span>
            <span>Otra parte: <strong id="gcPctOtroLabel" style="color:#38bdf8;">40%</strong></span>
          </div>
          <input type="range" id="gcPctYoInput" min="5" max="95" step="5" value="60" style="width:100%;margin:0;accent-color:var(--verde);" oninput="document.getElementById('gcPctYoLabel').innerText=this.value+'%';document.getElementById('gcPctOtroLabel').innerText=(100-this.value)+'%';">
        </div>

        <button onclick="SharedExpenses.guardarGastoCompartido()" class="btn-primary" style="margin-top:16px;padding:12px;font-weight:800;width:100%;border-radius:14px;background:linear-gradient(135deg,#22c55e,#16a34a);color:#022c16;">
           Guardar Gasto Compartido
        </button>
      </div>
    `;

    modal.style.display = "flex";
  }

  function guardarGastoCompartido() {
    const grupo = obtenerGrupoActivo();
    if (!grupo) return;

    const elCon = document.getElementById("gcConcepto");
    const elMon = document.getElementById("gcMonto");
    const elCat = document.getElementById("gcCategoria");
    const elPag = document.getElementById("gcPagadoPor");
    const elDiv = document.getElementById("gcDivision");
    const concepto = elCon ? elCon.value.trim() : "Gasto compartido";
    const monto = parseFloat((elMon ? elMon.value : "") || "0");
    const categoria = elCat ? elCat.value : "Otros";
    const pagadoPor = elPag ? elPag.value : grupo.participantes[0].id;
    const divTipo = elDiv ? elDiv.value : "50_50";

    if (!monto || monto <= 0) {
      if (typeof toast === "function") toast("Por favor ingresa un monto válido", "warn");
      return;
    }

    const n = grupo.participantes.length;
    const partes = {};
    let pctYoGuardado = null;

    if (divTipo === "50_50") {
      const cuota = Math.round(monto / n);
      grupo.participantes.forEach(p => {
        partes[p.id] = cuota;
      });
    } else if (divTipo === "porcentaje") {
      const pctYo = Math.min(95, Math.max(5, parseInt(document.getElementById("gcPctYoInput")?.value || "60", 10)));
      pctYoGuardado = pctYo;
      const yo = grupo.participantes.find(p => p.esUsuarioActual) || grupo.participantes[0];
      const montoYo = Math.round(monto * (pctYo / 100));
      const resto = Math.max(0, monto - montoYo);
      const otros = grupo.participantes.filter(p => p.id !== yo.id);
      partes[yo.id] = montoYo;
      otros.forEach(p => {
        partes[p.id] = otros.length > 0 ? Math.round(resto / otros.length) : 0;
      });
    } else if (divTipo === "total_otro") {
      const otro = grupo.participantes.find(p => !p.esUsuarioActual) || grupo.participantes[1];
      grupo.participantes.forEach(p => {
        partes[p.id] = (p.id === otro.id) ? monto : 0;
      });
    } else if (divTipo === "total_yo") {
      const yo = grupo.participantes.find(p => p.esUsuarioActual) || grupo.participantes[0];
      grupo.participantes.forEach(p => {
        partes[p.id] = (p.id === yo.id) ? monto : 0;
      });
    }

    const nuevoGasto = {
      id: "g_" + Date.now(),
      concepto,
      monto,
      fecha: new Date().toISOString(),
      pagadoPor,
      categoria,
      division: {
        tipo: divTipo,
        pctYo: pctYoGuardado,
        partes
      }
    };

    if (!grupo.gastos) grupo.gastos = [];
    grupo.gastos.push(nuevoGasto);

    const grupos = cargarGrupos();
    const gIdx = grupos.findIndex(g => g.id === grupo.id);
    if (gIdx >= 0) grupos[gIdx] = grupo;
    guardarGrupos(grupos);

    document.getElementById("modalGastoCompartido").style.display = "none";
    renderVistaCompartido();

    if (typeof ganarXP === "function") ganarXP(15, "Gasto Compartido Registrado");
    if (typeof toast === "function") toast(` Gasto de $${monto.toLocaleString()} registrado en ${grupo.nombre}`, "success");
  }

  function eliminarGasto(gastoId) {
    const grupo = obtenerGrupoActivo();
    if (!grupo || !grupo.gastos) return;

    if (!confirm("¿Deseas eliminar este gasto compartido?")) return;

    grupo.gastos = grupo.gastos.filter(g => g.id !== gastoId);
    const grupos = cargarGrupos();
    const gIdx = grupos.findIndex(g => g.id === grupo.id);
    if (gIdx >= 0) grupos[gIdx] = grupo;
    guardarGrupos(grupos);

    renderVistaCompartido();
    if (typeof toast === "function") toast("Gasto eliminado del grupo", "info");
  }

  function abrirModalLiquidar() {
    const grupo = obtenerGrupoActivo();
    if (!grupo) return;

    const { deudasDirectas } = calcularBalancesGrupo(grupo);

    let modal = document.getElementById("modalLiquidarCompartido");
    if (!modal) {
      const div = document.createElement("div");
      div.id = "modalLiquidarCompartido";
      div.className = "modal-overlay oculto";
      div.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.85);backdrop-filter:blur(10px);z-index:99999;display:none;align-items:center;justify-content:center;padding:16px;";
      document.body.appendChild(div);
      modal = div;
    }

    const yo = grupo.participantes.find(p => p.esUsuarioActual) || grupo.participantes[0];
    const primerDeuda = deudasDirectas[0] || { deudorId: (grupo.participantes[1] && grupo.participantes[1].id) || "p2", acreedorId: yo.id, monto: 50000 };

    modal.innerHTML = `
      <div class="modal-card card" style="max-width:420px;width:100%;background:var(--card);border-radius:24px;padding:24px;border:1px solid rgba(255,255,255,0.12);">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">
          <div style="display:flex;align-items:center;gap:8px;">
            <span style="font-size:22px;">💸</span>
            <h3 style="margin:0;font-size:16px;font-weight:800;">Saldar Cuenta / Liquidar</h3>
          </div>
          <button onclick="document.getElementById('modalLiquidarCompartido').style.display='none'" class="btn-sm btn-gris" style="border-radius:50%;width:30px;height:30px;padding:0;margin:0;">✕</button>
        </div>

        <div class="input-row">
          <div>
            <div class="form-sublabel">Quién paga (Deudor)</div>
            <select id="liqDeQuien" style="margin-top:2px;">
              ${grupo.participantes.map(p => `
                <option value="${p.id}" ${p.id === primerDeuda.deudorId ? 'selected' : ''}>${p.avatar} ${p.nombre}</option>
              `).join("")}
            </select>
          </div>
          <div>
            <div class="form-sublabel">Quién recibe (Acreedor)</div>
            <select id="liqAQuien" style="margin-top:2px;">
              ${grupo.participantes.map(p => `
                <option value="${p.id}" ${p.id === primerDeuda.acreedorId ? 'selected' : ''}>${p.avatar} ${p.nombre}</option>
              `).join("")}
            </select>
          </div>
        </div>

        <div style="margin-top:10px;">
          <div class="form-sublabel">Monto a Liquidar ($)</div>
          <input type="number" id="liqMonto" value="${primerDeuda.monto || ''}" placeholder="0" min="0" style="margin-top:2px;font-size:16px;font-weight:900;color:var(--verde);">
        </div>

        <div style="margin-top:10px;">
          <div class="form-sublabel">Medio de Pago / Nota</div>
          <select id="liqMedio" style="margin-top:2px;">
            <option value="Nequi / DaviPlata">📱 Transferencia Nequi / DaviPlata</option>
            <option value="Bancolombia">🏦 Transferencia Bancaria</option>
            <option value="Efectivo">💵 Efectivo</option>
            <option value="Ajuste Manual">⚖️ Ajuste acordado</option>
          </select>
        </div>

        <button onclick="SharedExpenses.guardarLiquidacion()" class="btn-azul" style="margin-top:16px;padding:12px;font-weight:800;width:100%;border-radius:14px;">
          💸 Registrar Pago de Saldo
        </button>
      </div>
    `;

    modal.style.display = "flex";
  }

  function guardarLiquidacion() {
    const grupo = obtenerGrupoActivo();
    if (!grupo) return;

    const elDe = document.getElementById("liqDeQuien");
    const elA = document.getElementById("liqAQuien");
    const elMonLiq = document.getElementById("liqMonto");
    const elMed = document.getElementById("liqMedio");
    const deQuien = elDe ? elDe.value : "";
    const aQuien = elA ? elA.value : "";
    const monto = parseFloat((elMonLiq ? elMonLiq.value : "") || "0");
    const medio = elMed ? elMed.value : "Transferencia";

    if (!monto || monto <= 0 || deQuien === aQuien) {
      if (typeof toast === "function") toast("Ingresa un monto y participantes válidos", "warn");
      return;
    }

    const nuevaLiq = {
      id: "liq_" + Date.now(),
      deQuien,
      aQuien,
      monto,
      fecha: new Date().toISOString(),
      nota: medio
    };

    if (!grupo.liquidaciones) grupo.liquidaciones = [];
    grupo.liquidaciones.push(nuevaLiq);

    const grupos = cargarGrupos();
    const gIdx = grupos.findIndex(g => g.id === grupo.id);
    if (gIdx >= 0) grupos[gIdx] = grupo;
    guardarGrupos(grupos);

    document.getElementById("modalLiquidarCompartido").style.display = "none";
    renderVistaCompartido();

    if (typeof ganarXP === "function") ganarXP(20, "Liquidación de Cuenta");
    if (typeof toast === "function") toast("💸 Liquidación registrada correctamente", "success");
  }

  // ── Generador y Compartidor de Ticket de Cobro en Imagen (Canvas 2D) ──
  function compartirCuentaEnImagen() {
    const grupo = obtenerGrupoActivo();
    if (!grupo) return;
    const isEn = (typeof idioma !== "undefined" ? idioma : "es") === "en";
    if (typeof toast === "function") {
      toast(isEn ? "📸 Creating shared receipt image..." : "📸 Generando ticket para WhatsApp...", "info");
    }

    const { totalGastado, deudasDirectas, balances } = calcularBalancesGrupo(grupo);
    const fmt = typeof fmtMoneda === "function" ? fmtMoneda : (v) => `$${Number(v).toLocaleString()}`;

    const partCount = (grupo.participantes || []).length;
    const debtCount = (deudasDirectas || []).length;
    const canvasHeight = Math.max(760, 480 + (partCount * 45) + (debtCount * 50));

    const canvas = document.createElement("canvas");
    canvas.width = 720;
    canvas.height = canvasHeight;
    const ctx = canvas.getContext("2d");

    // Fondo oscuro fintech
    const grad = ctx.createLinearGradient(0, 0, 720, canvasHeight);
    grad.addColorStop(0, "#0d1322");
    grad.addColorStop(0.5, "#10192e");
    grad.addColorStop(1, "#071e16");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 720, canvasHeight);

    // Borde elegante
    ctx.strokeStyle = "rgba(34, 197, 94, 0.35)";
    ctx.lineWidth = 2;
    ctx.strokeRect(16, 16, 688, canvasHeight - 32);

    // Header
    ctx.font = "bold 26px sans-serif";
    ctx.fillStyle = "#22c55e";
    ctx.fillText("NOVYRA", 40, 65);

    ctx.font = "bold 12px sans-serif";
    ctx.fillStyle = "#94a3b8";
    ctx.fillText(isEn ? "SHARED EXPENSE SETTLEMENT" : "LIQUIDACIÓN DE CUENTAS COMPARTIDAS", 40, 88);

    ctx.textAlign = "right";
    ctx.font = "12px sans-serif";
    ctx.fillStyle = "#38bdf8";
    const fechaStr = new Date().toLocaleDateString(isEn ? "en-US" : "es-CO", { day: "2-digit", month: "short", year: "numeric" });
    ctx.fillText(`📅 ${fechaStr}`, 680, 65);
    ctx.textAlign = "left";

    // Línea divisoria
    ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
    ctx.beginPath();
    ctx.moveTo(40, 110);
    ctx.lineTo(680, 110);
    ctx.stroke();

    // Título del Grupo & Total Gastado
    ctx.fillStyle = "rgba(34, 197, 94, 0.08)";
    ctx.fillRect(40, 130, 640, 100);
    ctx.strokeStyle = "rgba(34, 197, 94, 0.3)";
    ctx.strokeRect(40, 130, 640, 100);

    ctx.font = "bold 20px sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(`${grupo.emoji || '👥'} ${grupo.nombre}`, 60, 168);

    ctx.font = "12px sans-serif";
    ctx.fillStyle = "#94a3b8";
    ctx.fillText(isEn ? "TOTAL GROUP SPENT" : "TOTAL GASTADO EN EL GRUPO", 60, 195);

    ctx.textAlign = "right";
    ctx.font = "bold 28px sans-serif";
    ctx.fillStyle = "#22c55e";
    ctx.fillText(fmt(totalGastado), 660, 185);
    ctx.textAlign = "left";

    // Sección 1: Balances por persona
    let y = 265;
    ctx.font = "bold 14px sans-serif";
    ctx.fillStyle = "#38bdf8";
    ctx.fillText(`👥 ${isEn ? "Individual Balances" : "Aportes y Balances Individuales"}`, 40, y);

    y += 25;
    (grupo.participantes || []).forEach(p => {
      const b = balances[p.id] || 0;
      ctx.fillStyle = "rgba(255, 255, 255, 0.03)";
      ctx.fillRect(40, y, 640, 36);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
      ctx.strokeRect(40, y, 640, 36);

      ctx.font = "bold 13px sans-serif";
      ctx.fillStyle = "#ffffff";
      ctx.fillText(`${p.avatar || '👤'} ${p.nombre}`, 55, y + 23);

      ctx.textAlign = "right";
      ctx.font = "bold 13px sans-serif";
      ctx.fillStyle = b > 0 ? "#22c55e" : b < 0 ? "#ef4444" : "#94a3b8";
      const txt = b > 0 ? `+${fmt(b)}` : b < 0 ? `-${fmt(Math.abs(b))}` : `$ 0`;
      ctx.fillText(txt, 665, y + 23);
      ctx.textAlign = "left";

      y += 42;
    });

    // Sección 2: Transferencias para quedar a mano ($0)
    y += 15;
    ctx.font = "bold 14px sans-serif";
    ctx.fillStyle = "#facc15";
    ctx.fillText(`⚖️ ${isEn ? "Settlement Transfers (To clear all debts)" : "Transferencias Para Quedar a Mano ($0)"}`, 40, y);

    y += 25;
    if (deudasDirectas && deudasDirectas.length > 0) {
      deudasDirectas.forEach(d => {
        ctx.fillStyle = "rgba(234, 179, 8, 0.08)";
        ctx.fillRect(40, y, 640, 42);
        ctx.strokeStyle = "rgba(234, 179, 8, 0.25)";
        ctx.strokeRect(40, y, 640, 42);

        ctx.font = "bold 13px sans-serif";
        ctx.fillStyle = "#fde047";
        ctx.fillText(`👉 ${d.deudorNombre}`, 55, y + 26);

        ctx.font = "12px sans-serif";
        ctx.fillStyle = "#cbd5e1";
        ctx.fillText(`${isEn ? 'transfers to' : 'le transfiere a'} ${d.acreedorNombre}`, 220, y + 26);

        ctx.textAlign = "right";
        ctx.font = "bold 15px sans-serif";
        ctx.fillStyle = "#ffffff";
        ctx.fillText(fmt(d.monto), 665, y + 26);
        ctx.textAlign = "left";

        y += 48;
      });
    } else {
      ctx.fillStyle = "rgba(34, 197, 94, 0.08)";
      ctx.fillRect(40, y, 640, 42);
      ctx.font = "bold 13px sans-serif";
      ctx.fillStyle = "#22c55e";
      ctx.fillText(`🎉 ${isEn ? "Everyone in the group is completely settled up!" : "¡Todo el grupo está completamente a mano y al día!"}`, 55, y + 26);
      y += 48;
    }

    // Pie de página
    y = canvasHeight - 35;
    ctx.textAlign = "center";
    ctx.font = "11px sans-serif";
    ctx.fillStyle = "#64748b";
    ctx.fillText("Generado automáticamente por NOVYRA · Cuentas claras en 1 toque 💚", 360, y);

    // Compartir nativo o fallback descarga
    const base64Data = canvas.toDataURL("image/png").split(",")[1];
    if (window.Android && typeof window.Android.compartirImagenBase64 === "function") {
      try {
        window.Android.compartirImagenBase64(base64Data, `Cuenta ${grupo.nombre}`);
        if (typeof toast === "function") toast(isEn ? "📸 Ticket shared to WhatsApp!" : "📸 Ticket compartido para WhatsApp", "success");
        return;
      } catch (e) {
        console.warn("Fallo compartiendo ticket nativo:", e);
      }
    }

    const link = document.createElement("a");
    link.download = `NOVYRA_Cuenta_${grupo.nombre.replace(/\s+/g, '_')}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    if (typeof toast === "function") toast(isEn ? "📸 Ticket image downloaded" : "📸 Ticket descargado", "success");
  }

  function compartirResumenWhatsApp() {
    const grupo = obtenerGrupoActivo();
    if (!grupo) return;

    const { totalGastado, deudasDirectas, balances } = calcularBalancesGrupo(grupo);
    const fmt = typeof fmtMoneda === "function" ? fmtMoneda : (v) => `$${v.toLocaleString()}`;

    let msg = ` *Resumen de Cuentas: ${grupo.emoji} ${grupo.nombre}*\n\n`;
    msg += `💰 *Total Gastado:* ${fmt(totalGastado)}\n`;
    msg += `📅 *Fecha:* ${new Date().toLocaleDateString()}\n\n`;

    msg += `👥 *Aportes por Persona:*\n`;
    grupo.participantes.forEach(p => {
      const b = balances[p.id] || 0;
      msg += `• ${p.avatar} *${p.nombre}:* Balance ${b >= 0 ? `+${fmt(b)}` : `-${fmt(Math.abs(b))}`}\n`;
    });

    msg += `\n🧾 *Últimos Gastos Registrados:*\n`;
    const ultimosGastos = (grupo.gastos || []).slice(-5);
    if (ultimosGastos.length > 0) {
      ultimosGastos.forEach(gx => {
        const pId = gx.pagadoPor || gx.pagadoPorId;
        const pagador = (grupo.participantes || []).find(p => p.id === pId);
        const esPct = (gx.division && gx.division.tipo === "porcentaje") || gx.modoDivision === "porcentaje";
        const pctVal = (gx.division && gx.division.pctYo) || gx.porcentajeUsuario;
        const tagPct = esPct && pctVal ? ` (${pctVal}%/${100 - pctVal}%)` : "";
        const nomGasto = gx.concepto || gx.descripcion || "Gasto compartido";
        msg += `• ${nomGasto}: *${fmt(gx.monto)}* — pagó ${pagador ? pagador.nombre : "Participante"}${tagPct}\n`;
      });
    } else {
      msg += `• Sin gastos detallados aún\n`;
    }

    msg += `\n⚖️ *Para quedar a mano ($0):*\n`;
    if (deudasDirectas.length > 0) {
      deudasDirectas.forEach(d => {
        msg += `👉 *${d.deudorNombre}* le transfiere *${fmt(d.monto)}* a *${d.acreedorNombre}*\n`;
      });
    } else {
      msg += ` ¡Todos están a mano y sin deudas!\n`;
    }

    msg += `\n_Generado automáticamente con NOVYRA_ 🟢`;

    if (typeof navigator !== "undefined" && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(msg).catch(() => {});
    }
    if (typeof toast === "function") {
      toast("📋 Resumen copiado y listo para enviar por WhatsApp", "success");
    }

    const encoded = encodeURIComponent(msg);
    if (typeof window.open === "function") {
      window.open(`https://api.whatsapp.com/send?text=${encoded}`, "_blank");
    }
    return msg;
  }

  // 5. Ajustes y Eliminación de Grupo
  function abrirModalAjustesGrupo() {
    const grupo = obtenerGrupoActivo();
    if (!grupo) return;

    let modal = document.getElementById("modalAjustesGrupoCompartido");
    if (!modal) {
      const div = document.createElement("div");
      div.id = "modalAjustesGrupoCompartido";
      div.className = "modal-overlay oculto";
      div.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.85);backdrop-filter:blur(10px);z-index:99999;display:none;align-items:center;justify-content:center;padding:16px;";
      document.body.appendChild(div);
      modal = div;
    }

    modal.innerHTML = `
      <div class="modal-card card" style="max-width:440px;width:100%;background:var(--card);border-radius:24px;padding:24px;border:1px solid rgba(255,255,255,0.12);">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;">
          <div style="display:flex;align-items:center;gap:8px;">
            <span style="font-size:22px;">⚙️</span>
            <h3 style="margin:0;font-size:16px;font-weight:800;">Ajustes de "${grupo.nombre}"</h3>
          </div>
          <button onclick="document.getElementById('modalAjustesGrupoCompartido').style.display='none'" class="btn-sm btn-gris" style="border-radius:50%;width:30px;height:30px;padding:0;margin:0;">✕</button>
        </div>

        <div style="background:rgba(255,255,255,0.03);padding:12px;border-radius:14px;border:1px solid rgba(255,255,255,0.06);margin-bottom:16px;">
          <div style="font-size:11px;color:var(--muted);font-weight:700;">PARTICIPANTES ACTUALES</div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;">
            ${grupo.participantes.map(p => `
              <span style="background:rgba(255,255,255,0.05);padding:4px 8px;border-radius:8px;font-size:11.5px;font-weight:700;">
                ${p.avatar} ${p.nombre} ${p.esUsuarioActual ? '(Tú)' : ''}
              </span>
            `).join("")}
          </div>
          <div style="font-size:10.5px;color:var(--muted);margin-top:8px;">
            Total gastos registrados: <strong>${(grupo.gastos || []).length}</strong>
          </div>
        </div>

        <!-- OPCIONES DE GESTIÓN -->
        <div style="display:flex;flex-direction:column;gap:10px;">
          <button onclick="SharedExpenses.vaciarGastosGrupo('${grupo.id}')" class="btn-gris" style="width:100%;padding:11px;border-radius:12px;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center;gap:6px;color:#fde047;border-color:rgba(253,224,71,0.3);background:rgba(253,224,71,0.05);">
            <span>🧹 Reiniciar Historial y Deudas a $0</span>
          </button>

          <button onclick="SharedExpenses.eliminarGrupo('${grupo.id}')" class="btn-gris" style="width:100%;padding:11px;border-radius:12px;font-size:12px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:6px;color:#fca5a5;border-color:rgba(239,68,68,0.4);background:rgba(239,68,68,0.12);">
            <i data-lucide="trash-2" style="width:15px;height:15px;"></i>
            <span>🗑️ Eliminar este Grupo por Completo</span>
          </button>
        </div>
      </div>
    `;

    modal.style.display = "flex";
    if (typeof lucide !== "undefined") lucide.createIcons();
  }

  function vaciarGastosGrupo(id) {
    const grupos = cargarGrupos();
    const grp = grupos.find(g => g.id === id);
    if (!grp) return;

    if (!confirm(`¿Deseas reiniciar los balances y borrar todos los gastos del grupo "${grp.nombre}"?`)) return;

    grp.gastos = [];
    grp.liquidaciones = [];
    grp.esEjemplo = false;
    guardarGrupos(grupos);

    const modal = document.getElementById("modalAjustesGrupoCompartido");
    if (modal) modal.style.display = "none";

    renderVistaCompartido();
    if (typeof toast === "function") toast(" Gastos del grupo reiniciados a $0", "success");
  }

  function eliminarGrupo(id) {
    const grupos = cargarGrupos();
    const grp = grupos.find(g => g.id === id);
    if (!grp) return;

    if (!confirm(`¿Estás seguro de que deseas eliminar permanentemente el grupo "${grp.nombre}" y todos sus registros?`)) return;

    const restantes = grupos.filter(g => g.id !== id);
    guardarGrupos(restantes);
    grupoActivoId = restantes.length > 0 ? restantes[0].id : null;

    const modal = document.getElementById("modalAjustesGrupoCompartido");
    if (modal) modal.style.display = "none";

    renderVistaCompartido();
    if (typeof toast === "function") toast(`🗑️ Grupo "${grp.nombre}" eliminado`, "info");
  }

  return {
    cargarGrupos,
    guardarGrupos,
    obtenerGrupoActivo,
    setGrupoActivoId,
    limpiarEjemplosYCrear,
    restaurarGrupoEjemplo,
    crearGrupoPlantilla,
    calcularBalancesGrupo,
    renderVistaCompartido,
    abrirModalNuevoGrupo,
    guardarNuevoGrupo,
    abrirModalGastoCompartido,
    guardarGastoCompartido,
    eliminarGasto,
    abrirModalLiquidar,
    guardarLiquidacion,
    compartirCuentaEnImagen,
    compartirResumenWhatsApp,
    abrirModalAjustesGrupo,
    vaciarGastosGrupo,
    eliminarGrupo
  };
})();

window.renderGastosCompartidos = function() {
  if (window.SharedExpenses) {
    SharedExpenses.renderVistaCompartido();
  }
};
