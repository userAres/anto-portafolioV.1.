(function () {
  'use strict';

  // 0. Tema persistente (mineral / dark) mediante intercambio puro de tokens CSS
  const THEME_KEY = 'veralba-theme';
  const themeToggle = document.getElementById('themeToggle');
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme, persist) {
    const next = theme === 'dark' ? 'dark' : 'mineral';
    document.documentElement.dataset.theme = next;
    if (themeToggle) {
      const isDark = next === 'dark';
      themeToggle.setAttribute('aria-pressed', String(isDark));
      themeToggle.setAttribute(
        'aria-label',
        isDark ? 'Cambiar a tema claro mineral' : 'Cambiar a tema oscuro'
      );
    }
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', next === 'dark' ? '#111716' : '#142220');
    }
    if (persist) {
      try { localStorage.setItem(THEME_KEY, next); } catch {}
    }
  }

  let savedTheme = '';
  try { savedTheme = localStorage.getItem(THEME_KEY) || ''; } catch {}
  if (savedTheme === 'dark' || savedTheme === 'mineral') {
    applyTheme(savedTheme, false);
  }

  themeToggle?.addEventListener('click', () => {
    const current = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'mineral';
    applyTheme(current === 'dark' ? 'mineral' : 'dark', true);
  });

  // 0b. Hidratación anti-scraping base + retorno contextual (sessionStorage / query / referrer)
  window.antoUI?.hydrateWhatsApp();
  const backLink = document.getElementById('demoBackLink');
  const backLabel = document.getElementById('demoBackLabel');
  let demoOrigin = new URLSearchParams(window.location.search).get('from') || '';
  if (!demoOrigin) {
    try { demoOrigin = sessionStorage.getItem('anto-demo-origin') || ''; } catch {}
  }
  if (!demoOrigin && document.referrer) {
    try {
      const refPath = new URL(document.referrer).pathname.toLowerCase();
      if (refPath === '/casos/veralba-dental' || refPath === '/casos/veralba-dental.html') {
        demoOrigin = 'caso-es';
      } else if (refPath === '/en/cases/veralba-dental' || refPath === '/en/cases/veralba-dental.html') {
        demoOrigin = 'caso-en';
      } else if (refPath === '/en' || refPath === '/en/' || refPath === '/en/index.html') {
        demoOrigin = 'portafolio-en';
      } else if (refPath === '/' || refPath.endsWith('/index.html')) {
        demoOrigin = 'portafolio';
      }
    } catch {}
  }

  const BACK_TARGETS = {
    portafolio: { href: '/#caso-ux', label: 'Volver al Portafolio' },
    'portafolio-en': { href: '/en/#caso-ux', label: 'Back to Portfolio' },
    'caso-es': { href: '/casos/veralba-dental', label: 'Volver al caso' },
    'caso-en': { href: '/en/cases/veralba-dental', label: 'Back to Case Study' }
  };

  if (backLink && BACK_TARGETS[demoOrigin]) {
    backLink.href = BACK_TARGETS[demoOrigin].href;
    if (backLabel) backLabel.textContent = BACK_TARGETS[demoOrigin].label;
  }

  // 1. Menú móvil accesible con retorno de foco en Escape
  const mobileToggle = document.getElementById('mobileToggle');
  const mobileMenu = document.getElementById('mobileMenu');

  function closeMobileMenu(restoreFocus) {
    if (!mobileToggle || !mobileMenu) return;
    mobileMenu.hidden = true;
    mobileToggle.setAttribute('aria-expanded', 'false');
    mobileToggle.setAttribute('aria-label', 'Abrir menú de navegación');
    if (restoreFocus) mobileToggle.focus();
  }

  mobileToggle?.addEventListener('click', () => {
    const willOpen = mobileMenu.hidden;
    mobileMenu.hidden = !willOpen;
    mobileToggle.setAttribute('aria-expanded', String(willOpen));
    mobileToggle.setAttribute('aria-label', willOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación');
    if (willOpen) {
      const firstLink = mobileMenu.querySelector('a');
      if (firstLink) firstLink.focus();
    }
  });

  mobileMenu?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => closeMobileMenu(false));
  });

  const desktopMq = window.matchMedia ? window.matchMedia('(min-width: 980px)') : null;
  if (desktopMq) {
    const syncDesktopMenu = (e) => {
      if (e.matches && mobileMenu && !mobileMenu.hidden) {
        closeMobileMenu(false);
      }
    };
    if (desktopMq.addEventListener) desktopMq.addEventListener('change', syncDesktopMenu);
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenu && !mobileMenu.hidden) {
      closeMobileMenu(true);
    }
  });

  document.addEventListener('click', (e) => {
    if (
      mobileMenu &&
      !mobileMenu.hidden &&
      !mobileMenu.contains(e.target) &&
      !mobileToggle.contains(e.target)
    ) {
      closeMobileMenu(false);
    }
  });

  // 2. ScrollSpy ligero en navegación de escritorio (aria-current="location")
  const navLinks = Array.from(document.querySelectorAll('.desktop-nav a[href^="#"]'));
  const observedSections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  function setActiveNav(sectionId) {
    navLinks.forEach((link) => {
      if (link.getAttribute('href') === `#${sectionId}`) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  if (observedSections.length > 0 && 'IntersectionObserver' in window) {
    const spy = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveNav(visible[0].target.id);
        }
      },
      { rootMargin: '-28% 0px -55% 0px', threshold: [0.1, 0.4] }
    );
    observedSections.forEach((section) => spy.observe(section));
  }

  // 3. Selector ligero de servicio (data-service) -> actualiza enlaces WhatsApp
  const serviceButtons = document.querySelectorAll('.service-select-btn[data-service]');
  const waLinks = document.querySelectorAll('[data-wa-cta]');
  const selectedReasonText = document.getElementById('selectedReasonText');
  let currentService = 'Valoración y diagnóstico integral';

  function updateWhatsAppLinks(service) {
    const message = [
      'Hola, estoy probando la Demo 01 (Clínica Dental Veralba · ANTO Studio).',
      `Motivo seleccionado: ${service}.`,
      'Me gustaría consultar disponibilidad de valoración o cotizar una página similar para mi consultorio.'
    ].join('\n');
    const url = window.antoUI ? window.antoUI.waUrl(message) : '#contacto';
    const isExternal = /^https:\/\//i.test(url);
    waLinks.forEach((link) => {
      link.href = url;
      if (isExternal) {
        link.target = '_blank';
      } else {
        link.removeAttribute('target');
      }
    });
    if (selectedReasonText) {
      selectedReasonText.textContent = `Motivo preparado: ${service}`;
    }
  }

  serviceButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const service = btn.dataset.service || 'Valoración y diagnóstico integral';
      currentService = service;
      serviceButtons.forEach((item) => {
        const active = item === btn;
        item.setAttribute('aria-pressed', String(active));
        const label = item.querySelector('span');
        if (label) {
          label.textContent = active ? 'Seleccionado para cita' : 'Consultar por este servicio';
        }
      });
      updateWhatsAppLinks(currentService);
    });
  });

  updateWhatsAppLinks(currentService);

  // 4. Dialog nativo de Aviso de Privacidad (light-dismiss + retorno de foco)
  const privacyDialog = document.getElementById('privacyDialog');
  const openPrivacyBtn = document.getElementById('openPrivacyBtn');
  const closePrivacyBtn = document.getElementById('closePrivacyBtn');

  openPrivacyBtn?.addEventListener('click', () => {
    if (privacyDialog && typeof privacyDialog.showModal === 'function') {
      privacyDialog.showModal();
    }
  });

  closePrivacyBtn?.addEventListener('click', () => {
    privacyDialog?.close();
  });

  privacyDialog?.addEventListener('click', (e) => {
    if (e.target !== privacyDialog) return;
    const r = privacyDialog.getBoundingClientRect();
    const clickedOutside =
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom;
    if (clickedOutside) {
      privacyDialog.close();
    }
  });

  privacyDialog?.addEventListener('close', () => {
    openPrivacyBtn?.focus();
  });
})();
