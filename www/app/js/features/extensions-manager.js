/**
 * ══════════════════════════════════════════════════════════════════════════
 * NOVYRA EXTENSION HUB — MODULAR ARCHITECTURE ENGINE (VS Code / Obsidian Style)
 * Zero-Logic-Touch & Zero-Data-Loss Extension Manager
 * ══════════════════════════════════════════════════════════════════════════
 */
(function (window) {
  'use strict';

  const STORAGE_KEY = 'novyra_active_extensions';

  const NOVYRA_EXTENSIONS_CATALOG = [
    {
      id: 'ext_debts',
      nombre: 'Control de Deudas y Préstamos',
      nombreEn: 'Debts & Loans Control',
      descripcion: 'Gestiona préstamos, abonos y saldos pendientes con terceros.',
      descripcionEn: 'Manage loans, partial payments, and pending balances with third parties.',
      categoria: 'Finanzas Avanzadas',
      categoriaEn: 'Advanced Finance',
      icono: 'hand-coins',
      peso: 'Nativo · 0 KB',
      badgeTecnico: 'Nativo · Instantáneo',
      defaultActive: true,
      vistas: ['deudas'],
      selectors: ['[data-extension="ext_debts"]', '#drawer-item-deudas', '#sec-deudas']
    },
    {
      id: 'ext_subscriptions',
      nombre: 'Radar de Suscripciones y Hormiga',
      nombreEn: 'Subscriptions & Micro-Spend Radar',
      descripcion: 'Detecta cobros recurrentes mensuales, calendario de pagos y fugas de gastos hormiga.',
      descripcionEn: 'Detects monthly recurring charges, payment calendar, and micro-spending leaks.',
      categoria: 'Inteligencia',
      categoriaEn: 'Intelligence',
      icono: 'repeat',
      peso: 'Nativo · 0 KB',
      badgeTecnico: 'Nativo · Instantáneo',
      defaultActive: true,
      vistas: ['suscripciones'],
      selectors: ['[data-extension="ext_subscriptions"]', '#drawer-item-suscripciones', '#sec-suscripciones']
    },
    {
      id: 'ext_goals',
      nombre: 'Metas y Fondos de Ahorro',
      nombreEn: 'Savings Goals & Funds',
      descripcion: 'Crea alcancías virtuales y mide el progreso hacia tus objetivos financieros.',
      descripcionEn: 'Create virtual vaults and measure progress toward your financial goals.',
      categoria: 'Productividad',
      categoriaEn: 'Productivity',
      icono: 'target',
      peso: 'Nativo · 0 KB',
      badgeTecnico: 'Nativo · Instantáneo',
      defaultActive: true,
      vistas: ['metas'],
      selectors: ['[data-extension="ext_goals"]', '#drawer-item-metas', '#sec-metas']
    },
    {
      id: 'ext_investments',
      nombre: 'Patrimonio Neto e Inversiones',
      nombreEn: 'Net Worth & Investments',
      descripcion: 'Consolida activos, pasivos y evolución patrimonial.',
      descripcionEn: 'Consolidate assets, liabilities, and net worth evolution.',
      categoria: 'Finanzas Avanzadas',
      categoriaEn: 'Advanced Finance',
      icono: 'trending-up',
      peso: 'Nativo · 0 KB',
      badgeTecnico: 'Nativo · Instantáneo',
      defaultActive: true,
      vistas: ['patrimonio'],
      selectors: ['[data-extension="ext_investments"]', '#sec-patrimonio']
    },
    {
      id: 'ext_shared',
      nombre: 'Gastos Compartidos (Split)',
      nombreEn: 'Shared Expenses (Split)',
      descripcion: 'Divide cuentas, salidas y facturas grupales sin enredos.',
      descripcionEn: 'Split bills, outings, and group expenses effortlessly.',
      categoria: 'Productividad',
      categoriaEn: 'Productivity',
      icono: 'users',
      peso: 'Nativo · 0 KB',
      badgeTecnico: 'Nativo · Instantáneo',
      defaultActive: false,
      vistas: ['compartido'],
      selectors: ['[data-extension="ext_shared"]', '#drawer-item-compartido', '#sec-compartido']
    },
    {
      id: 'ext_gamification',
      nombre: 'Gamificación y Nivel XP',
      nombreEn: 'Gamification & XP Level',
      descripcion: 'Rachas, niveles de experiencia financiera, desafíos semanales y galería de medallas.',
      descripcionEn: 'Streaks, financial experience levels, weekly challenges, and medals gallery.',
      categoria: 'Productividad',
      categoriaEn: 'Productivity',
      icono: 'trophy',
      peso: 'Nativo · 0 KB',
      badgeTecnico: 'Nativo · Instantáneo',
      defaultActive: false,
      vistas: [],
      selectors: ['[data-extension="ext_gamification"]', '#widgetNivelFinanciero']
    },
    {
      id: 'ext_simulator',
      nombre: 'Simulador de Compras What-If',
      nombreEn: 'What-If Purchase Simulator',
      descripcion: 'Evalúa si te conviene endeudarte o comprar a cuotas antes de gastar.',
      descripcionEn: 'Evaluate whether taking on debt or installments makes sense before spending.',
      categoria: 'Inteligencia',
      categoriaEn: 'Intelligence',
      icono: 'sliders',
      peso: 'Nativo · 0 KB',
      badgeTecnico: 'Nativo · Instantáneo',
      defaultActive: true,
      vistas: [],
      selectors: ['[data-extension="ext_simulator"]']
    }
  ];

  const PRESETS = {
    minimalista: {
      ext_debts: false,
      ext_subscriptions: false,
      ext_goals: false,
      ext_investments: false,
      ext_shared: false,
      ext_gamification: false,
      ext_simulator: false
    },
    estandar: {
      ext_debts: true,
      ext_subscriptions: true,
      ext_goals: true,
      ext_investments: false,
      ext_shared: false,
      ext_gamification: false,
      ext_simulator: true
    },
    pro: {
      ext_debts: true,
      ext_subscriptions: true,
      ext_goals: true,
      ext_investments: true,
      ext_shared: true,
      ext_gamification: true,
      ext_simulator: true
    }
  };

  function obtenerDefaults() {
    const def = {};
    NOVYRA_EXTENSIONS_CATALOG.forEach(function (ext) {
      def[ext.id] = !!ext.defaultActive;
    });
    return def;
  }

  function cargarEstadoExtensiones() {
    const defaults = obtenerDefaults();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(defaults));
        return defaults;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(defaults));
        return defaults;
      }
      let modificado = false;
      NOVYRA_EXTENSIONS_CATALOG.forEach(function (ext) {
        if (typeof parsed[ext.id] !== 'boolean') {
          parsed[ext.id] = !!ext.defaultActive;
          modificado = true;
        }
      });
      if (modificado) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      }
      return parsed;
    } catch (e) {
      return defaults;
    }
  }

  function guardarEstadoExtensiones(estado) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(estado));
      if (typeof window.notificarCambioYBackupDrive === 'function') {
        window.notificarCambioYBackupDrive();
      }
    } catch (e) {
      console.warn('Error guardando novyra_active_extensions:', e);
    }
  }

  function esExtensionActiva(extId) {
    const estado = cargarEstadoExtensiones();
    return estado[extId] !== false;
  }

  function contarActivas(estadoObj) {
    const est = estadoObj || cargarEstadoExtensiones();
    let count = 0;
    NOVYRA_EXTENSIONS_CATALOG.forEach(function (ext) {
      if (est[ext.id]) count++;
    });
    return count;
  }

  function detectarPresetActual(estadoObj) {
    const est = estadoObj || cargarEstadoExtensiones();
    const keys = Object.keys(PRESETS);
    for (let i = 0; i < keys.length; i++) {
      const pKey = keys[i];
      const map = PRESETS[pKey];
      const coincide = NOVYRA_EXTENSIONS_CATALOG.every(function (ext) {
        return !!est[ext.id] === !!map[ext.id];
      });
      if (coincide) return pKey;
    }
    return null;
  }

  function actualizarBadgesExtensiones(estadoObj) {
    const est = estadoObj || cargarEstadoExtensiones();
    const activas = contarActivas(est);
    const total = NOVYRA_EXTENSIONS_CATALOG.length;
    const isEn = (typeof idioma !== 'undefined' ? idioma : 'es') === 'en';
    const textoBadge = activas + '/' + total + (isEn ? ' active' : ' activas');

    const ids = ['drawerExtBadge', 'hubActiveCountBadge', 'configExtBadge'];
    ids.forEach(function (id) {
      const el = document.getElementById(id);
      if (el) el.textContent = textoBadge;
    });
  }

  function aplicarVisibilidadDOMExtensiones(extRecienActivadaId) {
    const estado = cargarEstadoExtensiones();
    let seccionActivaActual = null;
    try {
      const secEl = document.querySelector('.seccion.activa');
      if (secEl && secEl.id) {
        seccionActivaActual = secEl.id.replace(/^sec-/, '');
      }
    } catch (e) {}

    let redirigirAInicio = false;

    NOVYRA_EXTENSIONS_CATALOG.forEach(function (ext) {
      const activa = !!estado[ext.id];
      const selectorUnido = ext.selectors.join(', ');
      if (!selectorUnido) return;

      let nodos = [];
      try {
        nodos = document.querySelectorAll(selectorUnido);
      } catch (e) {}

      nodos.forEach(function (nodo) {
        if (!activa) {
          nodo.classList.add('ext-hidden');
          nodo.classList.remove('ext-reveal-anim');
        } else {
          nodo.classList.remove('ext-hidden');
          if (extRecienActivadaId === ext.id) {
            nodo.classList.remove('ext-reveal-anim');
            void nodo.offsetWidth;
            nodo.classList.add('ext-reveal-anim');
          }
        }
      });

      if (!activa && Array.isArray(ext.vistas) && seccionActivaActual) {
        if (ext.vistas.indexOf(seccionActivaActual) !== -1) {
          redirigirAInicio = true;
        }
      }
    });

    actualizarBadgesExtensiones(estado);

    if (redirigirAInicio && typeof window.irA === 'function') {
      window.irA('inicio');
    }
  }

  function toggleExtension(extId) {
    const ext = NOVYRA_EXTENSIONS_CATALOG.find(function (item) {
      return item.id === extId;
    });
    if (!ext) return;

    const estado = cargarEstadoExtensiones();
    const nuevoValor = !estado[extId];
    estado[extId] = nuevoValor;
    guardarEstadoExtensiones(estado);

    aplicarVisibilidadDOMExtensiones(nuevoValor ? extId : null);
    renderExtensionesHub();

    const isEn = (typeof idioma !== 'undefined' ? idioma : 'es') === 'en';
    const nombreMostrar = isEn ? (ext.nombreEn || ext.nombre) : ext.nombre;

    if (typeof window.toast === 'function') {
      if (nuevoValor) {
        window.toast(
          isEn
            ? 'Extension ' + nombreMostrar + ' installed in your workspace'
            : 'Extensión ' + nombreMostrar + ' instalada en tu espacio'
        );
      } else {
        window.toast(
          isEn
            ? 'Extension ' + nombreMostrar + ' disabled (data safely preserved)'
            : 'Extensión ' + nombreMostrar + ' ocultada (tus datos siguen intactos)'
        );
      }
    }
  }

  function aplicarPresetExtensiones(presetKey, silent) {
    const presetMap = PRESETS[presetKey];
    if (!presetMap) return;

    const nuevoEstado = {};
    NOVYRA_EXTENSIONS_CATALOG.forEach(function (ext) {
      nuevoEstado[ext.id] = !!presetMap[ext.id];
    });

    guardarEstadoExtensiones(nuevoEstado);
    aplicarVisibilidadDOMExtensiones();
    renderExtensionesHub();

    if (silent) return;

    const isEn = (typeof idioma !== 'undefined' ? idioma : 'es') === 'en';
    const nombresPreset = {
      minimalista: isEn ? 'Minimalist Mode' : 'Modo Minimalista',
      estandar: isEn ? 'Standard Mode' : 'Modo Estándar',
      pro: isEn ? 'Full Suite (Pro)' : 'Modo Suite Completa (Pro)'
    };

    if (typeof window.toast === 'function') {
      window.toast(
        isEn
          ? nombresPreset[presetKey] + ' applied to your workspace'
          : nombresPreset[presetKey] + ' aplicado en tu espacio'
      );
    }
  }

  function activarExtensionAutomaticamente(extId) {
    const ext = NOVYRA_EXTENSIONS_CATALOG.find(function (item) {
      return item.id === extId;
    });
    if (!ext) return false;

    const estado = cargarEstadoExtensiones();
    if (!estado[extId]) {
      estado[extId] = true;
      guardarEstadoExtensiones(estado);
      aplicarVisibilidadDOMExtensiones(extId);
      renderExtensionesHub();

      const isEn = (typeof idioma !== 'undefined' ? idioma : 'es') === 'en';
      const nombreMostrar = isEn ? (ext.nombreEn || ext.nombre) : ext.nombre;
      if (typeof window.toast === 'function') {
        window.toast(
          isEn
            ? 'Extension ' + nombreMostrar + ' installed in your workspace'
            : 'Extensión ' + nombreMostrar + ' instalada en tu espacio'
        );
      }
    }
    return true;
  }

  function renderExtensionesHub(filtroOpcional) {
    const listCont = document.getElementById('extMarketplaceList');
    if (!listCont) return;

    const searchInput = document.getElementById('extSearchInput');
    const queryRaw = typeof filtroOpcional === 'string'
      ? filtroOpcional
      : (searchInput ? searchInput.value : '');
    const query = (queryRaw || '').trim().toLowerCase();

    const estado = cargarEstadoExtensiones();
    const isEn = (typeof idioma !== 'undefined' ? idioma : 'es') === 'en';
    const presetActivo = detectarPresetActual(estado);

    // Actualizar estado activo de los chips de presets
    ['minimalista', 'estandar', 'pro'].forEach(function (pKey) {
      const chip = document.getElementById('ext-preset-' + pKey);
      if (chip) {
        chip.classList.toggle('activo', presetActivo === pKey);
      }
    });

    actualizarBadgesExtensiones(estado);

    const filtradas = NOVYRA_EXTENSIONS_CATALOG.filter(function (ext) {
      if (!query) return true;
      const nom = (isEn ? (ext.nombreEn || ext.nombre) : ext.nombre).toLowerCase();
      const desc = (isEn ? (ext.descripcionEn || ext.descripcion) : ext.descripcion).toLowerCase();
      const cat = (isEn ? (ext.categoriaEn || ext.categoria) : ext.categoria).toLowerCase();
      return nom.indexOf(query) !== -1 || desc.indexOf(query) !== -1 || cat.indexOf(query) !== -1;
    });

    if (filtradas.length === 0) {
      listCont.innerHTML =
        '<div class="ext-empty-state">' +
        (isEn
          ? 'No extensions match "' + queryRaw + '".'
          : 'No se encontraron extensiones para "' + queryRaw + '".') +
        '</div>';
      return;
    }

    const renderSvg = typeof window.svgIcon === 'function'
      ? window.svgIcon
      : function () { return ''; };

    listCont.innerHTML = filtradas.map(function (ext) {
      const isInstalled = !!estado[ext.id];
      const titulo = isEn ? (ext.nombreEn || ext.nombre) : ext.nombre;
      const desc = isEn ? (ext.descripcionEn || ext.descripcion) : ext.descripcion;
      const categoria = isEn ? (ext.categoriaEn || ext.categoria) : ext.categoria;
      const badgeTec = isEn ? 'Native · Instant' : (ext.badgeTecnico || 'Nativo · Instantáneo');
      const btnLabel = isInstalled
        ? (isEn ? 'Installed ✓' : 'Instalado ✓')
        : (isEn ? 'Enable' : 'Activar');

      let catColorClass = 'cat-finanzas';
      if (ext.categoria === 'Productividad') catColorClass = 'cat-productividad';
      else if (ext.categoria === 'Inteligencia') catColorClass = 'cat-inteligencia';

      return (
        '<div class="ext-card ' + (isInstalled ? 'instalada' : 'inactiva') + '" data-ext-card="' + ext.id + '">' +
          '<div class="ext-card-icon-box">' +
            renderSvg(ext.icono, 20) +
          '</div>' +
          '<div class="ext-card-body">' +
            '<div class="ext-card-title-row">' +
              '<span class="ext-card-title">' + titulo + '</span>' +
            '</div>' +
            '<div class="ext-card-meta-row">' +
              '<span class="ext-tech-badge">' + badgeTec + '</span>' +
              '<span class="ext-cat-badge ' + catColorClass + '">' + categoria + '</span>' +
            '</div>' +
            '<p class="ext-card-desc">' + desc + '</p>' +
          '</div>' +
          '<div class="ext-card-action">' +
            '<button type="button" class="ext-toggle-btn ' + (isInstalled ? 'instalado' : 'activar') + '" onclick="NovyraExtensions.toggle(\'' + ext.id + '\')">' +
              btnLabel +
            '</button>' +
          '</div>' +
        '</div>'
      );
    }).join('');
  }

  // Inicializar inmediatamente cuando el DOM esté listo
  function initExtensionsManager() {
    aplicarVisibilidadDOMExtensiones();
    renderExtensionesHub();
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initExtensionsManager);
    } else {
      initExtensionsManager();
    }
  }

  // Exposición pública y global
  window.NOVYRA_EXTENSIONS_CATALOG = NOVYRA_EXTENSIONS_CATALOG;
  window.activarExtensionAutomaticamente = activarExtensionAutomaticamente;
  window.renderExtensionesHub = renderExtensionesHub;
  window.NovyraExtensions = {
    catalog: NOVYRA_EXTENSIONS_CATALOG,
    getState: cargarEstadoExtensiones,
    isActive: esExtensionActiva,
    toggle: toggleExtension,
    applyPreset: aplicarPresetExtensiones,
    applyDOMVisibility: aplicarVisibilidadDOMExtensiones,
    renderHub: renderExtensionesHub,
    autoEnable: activarExtensionAutomaticamente
  };
})(window);

