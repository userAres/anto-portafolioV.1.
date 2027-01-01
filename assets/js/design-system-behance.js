(function () {
  'use strict';

  const htmlEl = document.documentElement;
  const themeBtn = document.getElementById('dsThemeToggle');
  const exportBtn = document.getElementById('dsExportToggle');
  const exitExportBtn = document.getElementById('dsExitExport');
  const toaster = document.getElementById('dsToaster');

  function showToast(title, description) {
    if (!toaster) return;
    const item = document.createElement('div');
    item.className = 'ds-toast';
    const strong = document.createElement('strong');
    strong.textContent = title;
    const span = document.createElement('span');
    span.textContent = description;
    item.append(strong, span);
    toaster.replaceChildren(item);

    window.setTimeout(() => {
      if (item.parentNode === toaster) item.remove();
    }, 2400);
  }

  // 1. Conmutador global OLED (#151515) <-> Mineral (#F5F5F5)
  function applyTheme(mode, persist) {
    const normalized = mode === 'mineral' ? 'mineral' : 'dark';
    htmlEl.setAttribute('data-theme', normalized);
    if (persist) {
      try {
        localStorage.setItem('anto-theme', normalized);
      } catch {
        // Silencioso si localStorage está restringido
      }
    }
    const isDark = normalized === 'dark';
    if (themeBtn) {
      themeBtn.setAttribute('aria-pressed', String(isDark));
      themeBtn.setAttribute(
        'aria-label',
        isDark ? 'Cambiar a Modo Día Mineral (#F5F5F5)' : 'Cambiar a Modo Oscuro OLED (#151515)'
      );
      themeBtn.setAttribute('title', isDark ? 'Modo Día Mineral' : 'Modo Oscuro OLED');
    }
    const hex = isDark ? '#151515' : '#F5F5F5';
    document.querySelector('meta[name="theme-color"][media*="light"]')?.setAttribute('content', hex);
    document.querySelector('meta[name="theme-color"][media*="dark"]')?.setAttribute('content', hex);
  }

  applyTheme(htmlEl.dataset.theme || 'dark', false);

  themeBtn?.addEventListener('click', () => {
    const next = htmlEl.dataset.theme === 'dark' ? 'mineral' : 'dark';
    applyTheme(next, true);
    showToast(
      next === 'dark' ? 'Modo Oscuro OLED (#151515)' : 'Modo Día Mineral (#F5F5F5)',
      'Toda la presentación actualizó sus tokens y contraste.'
    );
  });

  const colorSchemeQuery = window.matchMedia?.('(prefers-color-scheme: light)');
  colorSchemeQuery?.addEventListener?.('change', (e) => {
    try {
      if (localStorage.getItem('anto-theme')) return;
    } catch {}
    applyTheme(e.matches ? 'mineral' : 'dark', false);
  });

  // 2. Modo Exportación Behance (oculta barra flotante para capturar láminas limpias)
  function setExportMode(active) {
    if (active) {
      htmlEl.setAttribute('data-export', 'behance');
      exportBtn?.setAttribute('aria-pressed', 'true');
      showToast('Modo Exportación Behance', 'Controles ocultos para captura limpia. Pulse Esc para volver.');
    } else {
      htmlEl.removeAttribute('data-export');
      exportBtn?.setAttribute('aria-pressed', 'false');
    }
  }

  exportBtn?.addEventListener('click', () => {
    const isActive = htmlEl.getAttribute('data-export') === 'behance';
    setExportMode(!isActive);
  });

  exitExportBtn?.addEventListener('click', () => setExportMode(false));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && htmlEl.getAttribute('data-export') === 'behance') {
      setExportMode(false);
    }
  });

  // 3. Copiado de tokens hex y correo en 1 clic (sin .innerHTML)
  document.querySelectorAll('[data-copy-value]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy-value') || '';
      const label = btn.getAttribute('data-copy-label') || value;
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        showToast('Copiado al portapapeles', `${label} (${value})`);
      } catch {
        showToast('Valor disponible', `${label}: ${value}`);
      }
    });
  });

  // 4. Filter pills interactivos en Lámina 08
  const demoFilters = document.querySelectorAll('[data-demo-filter]');
  demoFilters.forEach((pill) => {
    pill.addEventListener('click', () => {
      demoFilters.forEach((p) => p.setAttribute('aria-pressed', 'false'));
      pill.setAttribute('aria-pressed', 'true');
    });
  });

  // 5. Nav en píldora interactivo con indicador deslizante en Lámina 08
  const demoNav = document.getElementById('demoPillNav');
  const demoTabs = [...document.querySelectorAll('.demo-pill-tab')];
  let indicator = null;

  if (demoNav && demoTabs.length) {
    indicator = document.createElement('span');
    indicator.className = 'demo-pill-indicator';
    indicator.setAttribute('aria-hidden', 'true');
    demoNav.prepend(indicator);

    const moveIndicator = (target) => {
      if (!indicator || !target) return;
      const navRect = demoNav.getBoundingClientRect();
      const tabRect = target.getBoundingClientRect();
      if (!navRect.width || !tabRect.width) return;
      indicator.style.width = `${tabRect.width}px`;
      indicator.style.transform = `translate3d(${tabRect.left - navRect.left}px, 0, 0)`;
      indicator.classList.add('is-ready');
    };

    demoTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        demoTabs.forEach((t) => t.setAttribute('aria-pressed', 'false'));
        tab.setAttribute('aria-pressed', 'true');
        moveIndicator(tab);
      });
    });

    const syncInitial = () => {
      const active = demoTabs.find((t) => t.getAttribute('aria-pressed') === 'true') || demoTabs[0];
      if (active) moveIndicator(active);
    };

    window.addEventListener('resize', syncInitial, { passive: true });
    document.fonts?.ready?.then(syncInitial);
    window.requestAnimationFrame(syncInitial);
  }

  // 6. Disparo de Toast de prueba en Lámina 08
  document.getElementById('demoToastBtn')?.addEventListener('click', () => {
    showToast('Toast accesible AA/AAA', 'Notificación en región aria-live sin .innerHTML.');
  });
})();
