(function () {
  'use strict';

  const ui = window.antoUI;
  const showToast = (opts) => ui?.showToast(opts);

  // 1. Sincronización de tema (botón compacto sol/luna unificado con index.html)
  const htmlEl = document.documentElement;
  const themeBtn = document.getElementById('themeToggleBtn');

  function applyTheme(theme, persist) {
    const mode = (theme === 'dark' || theme === 'mineral') ? theme : 'dark';
    htmlEl.setAttribute('data-theme', mode);
    if (themeBtn) {
      const isDark = mode === 'dark';
      themeBtn.setAttribute('aria-pressed', String(isDark));
      themeBtn.setAttribute('aria-label', isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
    }
    if (persist) {
      try {
        localStorage.setItem('anto-theme', mode);
      } catch {
        // Fallback silencioso si localStorage está restringido
      }
    }
    const bgHex = mode === 'dark' ? '#151515' : '#F5F5F5';
    document.querySelector('meta[name="theme-color"][media*="light"]')?.setAttribute('content', bgHex);
    document.querySelector('meta[name="theme-color"][media*="dark"]')?.setAttribute('content', bgHex);
  }

  applyTheme(htmlEl.dataset.theme || 'dark', false);

  themeBtn?.addEventListener('click', () => {
    const mode = htmlEl.dataset.theme === 'dark' ? 'mineral' : 'dark';
    applyTheme(mode, true);
    showToast({
      title: mode === 'dark' ? 'Modo oscuro' : 'Modo claro',
      description: 'Preferencia visual guardada.',
      variant: 'info',
      duration: 2000
    });
  });

  const colorSchemeQuery = window.matchMedia?.('(prefers-color-scheme: light)');
  colorSchemeQuery?.addEventListener?.('change', (e) => {
    try {
      if (localStorage.getItem('anto-theme')) return;
    } catch {}
    applyTheme(e.matches ? 'mineral' : 'dark', false);
  });

  ui?.initHeaderScroll('#siteHeader');

  // 2. Nav Bar deslizante + ScrollSpy determinista (alineado con main.js)
  const desktopNavList = document.getElementById('desktopNavLinks');
  const sectionLinks = [...document.querySelectorAll('#desktopNavLinks a[href^="#"]')];
  const allNavLinks = document.querySelectorAll('#desktopNavLinks a');
  let navIndicator = null;
  let isHoveringNav = false;

  if (desktopNavList && allNavLinks.length) {
    navIndicator = document.createElement('li');
    navIndicator.className = 'nav-tab-indicator';
    navIndicator.setAttribute('aria-hidden', 'true');
    desktopNavList.prepend(navIndicator);
  }

  function moveNavIndicator(targetLink) {
    if (!navIndicator || !desktopNavList || !targetLink) return;
    const listRect = desktopNavList.getBoundingClientRect();
    const linkRect = targetLink.getBoundingClientRect();
    if (!listRect.width || !linkRect.width) return;
    navIndicator.style.width = `${linkRect.width}px`;
    navIndicator.style.transform = `translate3d(${linkRect.left - listRect.left}px, 0, 0)`;
    navIndicator.classList.add('is-ready');
  }

  function syncActiveNavIndicator() {
    if (isHoveringNav) return;
    const active = desktopNavList?.querySelector('a[aria-current="location"]');
    if (active) {
      moveNavIndicator(active);
    } else if (navIndicator) {
      navIndicator.classList.remove('is-ready');
    }
  }

  function setActiveNavById(id) {
    let matched = null;
    sectionLinks.forEach((link) => {
      if (id && link.getAttribute('href') === `#${id}`) {
        link.setAttribute('aria-current', 'location');
        matched = link;
      } else {
        link.removeAttribute('aria-current');
      }
    });
    if (!isHoveringNav) {
      if (matched) {
        moveNavIndicator(matched);
      } else if (navIndicator) {
        navIndicator.classList.remove('is-ready');
      }
    }
  }

  const trackedSections = sectionLinks
    .map((link) => document.getElementById((link.getAttribute('href') || '').slice(1)))
    .filter(Boolean);

  function updateActiveSectionFromScroll() {
    if (!trackedSections.length) return;
    const scrollY = window.scrollY;
    const firstTop = trackedSections[0].getBoundingClientRect().top + scrollY;
    if (scrollY + 180 < firstTop) {
      setActiveNavById('');
      return;
    }
    if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 40) {
      setActiveNavById(trackedSections[trackedSections.length - 1].id);
      return;
    }
    let currentId = trackedSections[0].id;
    for (const sec of trackedSections) {
      const top = sec.getBoundingClientRect().top + scrollY;
      if (scrollY + 180 >= top) currentId = sec.id;
    }
    setActiveNavById(currentId);
  }

  if (allNavLinks.length) {
    allNavLinks.forEach((link) => {
      link.addEventListener('pointerenter', () => {
        isHoveringNav = true;
        moveNavIndicator(link);
      });
      link.addEventListener('focus', () => {
        isHoveringNav = true;
        moveNavIndicator(link);
      });
      link.addEventListener('click', () => {
        const href = link.getAttribute('href') || '';
        if (href.startsWith('#')) {
          isHoveringNav = false;
          setActiveNavById(href.slice(1));
        }
      });
    });
    desktopNavList?.addEventListener('pointerleave', () => {
      isHoveringNav = false;
      syncActiveNavIndicator();
    });
    desktopNavList?.addEventListener('focusout', (e) => {
      if (!desktopNavList.contains(e.relatedTarget)) {
        isHoveringNav = false;
        syncActiveNavIndicator();
      }
    });
    window.addEventListener('resize', () => {
      updateActiveSectionFromScroll();
      syncActiveNavIndicator();
    }, { passive: true });
    document.fonts?.ready?.then(updateActiveSectionFromScroll);
    window.requestAnimationFrame(updateActiveSectionFromScroll);
  }

  let scrollTicking = false;
  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      window.requestAnimationFrame(() => {
        updateActiveSectionFromScroll();
        scrollTicking = false;
      });
      scrollTicking = true;
    }
  }, { passive: true });
  updateActiveSectionFromScroll();

  // 3. Menú móvil accesible
  const mobileMenuToggle = document.getElementById('mobileMenuToggle');
  const mobileNavMenu = document.getElementById('mobileNavMenu');

  function closeMobileMenu() {
    if (mobileNavMenu && mobileMenuToggle && !mobileNavMenu.hidden) {
      mobileNavMenu.hidden = true;
      mobileMenuToggle.setAttribute('aria-expanded', 'false');
      mobileMenuToggle.setAttribute('aria-label', 'Abrir menú de navegación');
    }
  }

  if (mobileMenuToggle && mobileNavMenu) {
    mobileMenuToggle.addEventListener('click', () => {
      const isOpen = mobileMenuToggle.getAttribute('aria-expanded') === 'true';
      if (isOpen) {
        closeMobileMenu();
      } else {
        mobileNavMenu.hidden = false;
        mobileMenuToggle.setAttribute('aria-expanded', 'true');
        mobileMenuToggle.setAttribute('aria-label', 'Cerrar menú de navegación');
        mobileNavMenu.querySelector('a')?.focus();
      }
    });
    mobileNavMenu.addEventListener('click', (e) => {
      if (e.target instanceof Element && e.target.closest('a')) closeMobileMenu();
    });
    document.addEventListener('click', (e) => {
      if (!mobileNavMenu.hidden && e.target instanceof Element && !e.target.closest('.nav-actions')) {
        closeMobileMenu();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !mobileNavMenu.hidden) {
        closeMobileMenu();
        mobileMenuToggle.focus();
      }
    });
  }

  // 4. Cotizador oficial (radios de paquete + select de giro + checkboxes de extras)
  const buildWaUrl = (msg) => (ui ? ui.waUrl(msg) : '#contacto');
  const PACKAGES = {
    esencial: {
      label: 'Landing Esencial',
      currency: 'MXN',
      basePrice: 5500,
      days: 'Entrega en 7 a 10 días hábiles',
      shortDays: '7 a 10 días hábiles',
      items: [
        'Una página responsiva lista para celular y escritorio.',
        'Hasta 5 servicios, mapa, horarios, cédula y aviso de privacidad.',
        'Botón directo a su WhatsApp y publicación sin costo mensual de alojamiento.'
      ]
    },
    completa: {
      label: 'Landing Completa + Identidad Visual',
      currency: 'MXN',
      basePrice: 8900,
      days: 'Entrega en 10 a 14 días hábiles (máximo 2 semanas)',
      shortDays: '10 a 14 días hábiles',
      items: [
        'Todo lo incluido en Landing Esencial.',
        'Diseño a medida, preguntas frecuentes y ajuste de logotipo sin costo extra.',
        'Sección de reseñas o casos y galería fotográfica curada.'
      ]
    },
    remoto: {
      label: 'Remoto / Internacional',
      currency: 'USD',
      basePrice: null,
      days: 'Entrega en 10 a 14 días hábiles',
      shortDays: '10 a 14 días hábiles',
      items: [
        'Diseño en Figma y maquetación limpia en HTML5, CSS3 y JS Vanilla.',
        'Versión bilingüe en español e inglés con accesibilidad WCAG.',
        'Sin dependencias pesadas y lista para publicar en Cloudflare Pages.'
      ]
    }
  };

  const pkgRadios = document.querySelectorAll('input[name="package"]');
  const pkgItemsEl = document.getElementById('packageItems');
  const giroSelect = document.getElementById('giroSelect');
  const extrasSection = document.getElementById('extrasSection');
  const extraCheckboxes = [...document.querySelectorAll('input[data-extra-key]')];
  const extraLogo = document.getElementById('extraLogo');
  const extraLogoRow = document.getElementById('extraLogoRow');
  const extraLogoPrice = document.getElementById('extraLogoPrice');
  const extraLogoDesc = document.getElementById('extraLogoDesc');

  const summaryTotal = document.getElementById('summaryTotal');
  const summaryDays = document.getElementById('summaryDays');
  const summaryGiro = document.getElementById('summaryGiro');
  const summaryPlan = document.getElementById('summaryPlan');
  const summaryExtras = document.getElementById('summaryExtras');
  const summaryDeposit = document.getElementById('summaryDeposit');
  const whatsappBtn = document.getElementById('quoteWhatsappBtn');
  const emailBtn = document.getElementById('quoteEmailBtn');

  let currentPkgKey = 'esencial';
  const formatMXN = (amount) => `$${amount.toLocaleString('es-MX')}`;

  const mobileBar = document.getElementById('mobileQuoteBar');
  const mobileBarTotal = document.getElementById('mobileBarTotal');

  function bumpTotal(text) {
    if (mobileBarTotal && mobileBarTotal.textContent !== text) {
      mobileBarTotal.textContent = text;
    }
    if (!summaryTotal || summaryTotal.textContent === text) return;
    summaryTotal.textContent = text;
    summaryTotal.classList.remove('is-updated');
    void summaryTotal.offsetWidth;
    summaryTotal.classList.add('is-updated');
  }

  if (mobileBar) {
    const quoteSection = document.getElementById('cotizador');
    let quoteInView = false;
    const syncMobileBar = () => {
      const show = window.scrollY > 360 && !quoteInView;
      mobileBar.classList.toggle('is-visible', show);
    };
    if (quoteSection && 'IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        quoteInView = entries.some((entry) => entry.isIntersecting);
        syncMobileBar();
      }, { threshold: 0.15 }).observe(quoteSection);
    }
    window.addEventListener('scroll', syncMobileBar, { passive: true });
    syncMobileBar();
  }

  function renderQuote() {
    const pkg = PACKAGES[currentPkgKey] || PACKAGES.esencial;
    const giro = giroSelect ? giroSelect.value : 'Clínica Dental';

    if (pkgItemsEl) {
      const lis = pkg.items.map((txt) => {
        const li = document.createElement('li');
        li.textContent = txt;
        return li;
      });
      pkgItemsEl.replaceChildren(...lis);
    }

    const isRemote = currentPkgKey === 'remoto';
    const isCompleta = currentPkgKey === 'completa';

    if (extrasSection) extrasSection.hidden = isRemote;

    if (extraLogo && extraLogoRow && extraLogoPrice && extraLogoDesc) {
      if (isCompleta) {
        extraLogo.checked = false;
        extraLogo.disabled = true;
        extraLogoRow.classList.add('is-disabled');
        extraLogoPrice.textContent = 'Incluido';
        extraLogoDesc.textContent = 'Ya está incluido sin costo adicional en Landing Completa.';
      } else {
        extraLogo.disabled = false;
        extraLogoRow.classList.remove('is-disabled');
        extraLogoPrice.textContent = '+$1,800 MXN';
        extraLogoDesc.textContent = 'Versión optimizada para web y uso digital.';
      }
    }

    let totalText = '';
    let depositText = '';
    let daysText = pkg.days;
    let extrasText = 'Ninguno';
    let messageLines = [];
    let subject = `Cotización ${pkg.label}`;

    if (isRemote) {
      totalText = '$550 – $850 USD';
      depositText = '$275 – $510 USD';
      extrasText = 'Alcance bilingüe a definir';
      subject = 'Remote Bilingual Project Inquiry — ANTO Studio';
      messageLines = [
        'Hola Antonio, acabo de revisar el paquete Remoto / Internacional en ANTO Studio:',
        `- Giro / Equipo: ${giro}`,
        `- Paquete: ${pkg.label} (${totalText})`,
        `- Plazo estimado: ${pkg.shortDays}`,
        '¿Podríamos revisar disponibilidad y alcance?'
      ];
    } else {
      let extrasSum = 0;
      const activeExtras = [];
      let hasUrgencia = false;
      extraCheckboxes.forEach((cb) => {
        if (cb.checked && !cb.disabled) {
          const key = cb.dataset.extraKey || '';
          if (key === 'urgencia') hasUrgencia = true;
          extrasSum += Number(cb.dataset.price || 0);
          activeExtras.push(cb.dataset.label || key);
        }
      });

      const total = pkg.basePrice + extrasSum;
      const dep50 = Math.round(total * 0.5);
      const dep60 = Math.round(total * 0.6);

      totalText = `${formatMXN(total)} MXN`;
      depositText = `${formatMXN(dep50)} – ${formatMXN(dep60)} MXN`;
      daysText = hasUrgencia ? 'Entrega prioritaria: 7 días hábiles' : pkg.days;
      extrasText = activeExtras.length ? activeExtras.join(', ') : 'Ninguno';

      messageLines = [
        'Hola Antonio, acabo de usar el cotizador de ANTO Studio:',
        `- Giro: ${giro}`,
        `- Paquete: ${pkg.label} (${formatMXN(pkg.basePrice)} MXN)`,
        `- Extras: ${extrasText}`,
        `- Precio del alcance seleccionado: ${totalText}`,
        `- Anticipo (50%-60%): ${depositText}`,
        `- Plazo estimado: ${hasUrgencia ? '7 días hábiles (prioritaria)' : pkg.shortDays}`,
        '¿Podríamos revisar disponibilidad para mi proyecto?'
      ];
    }

    bumpTotal(totalText);
    if (summaryDays) summaryDays.textContent = daysText;
    if (summaryGiro) summaryGiro.textContent = giro;
    if (summaryPlan) summaryPlan.textContent = pkg.label;
    if (summaryExtras) summaryExtras.textContent = extrasText;
    if (summaryDeposit) summaryDeposit.textContent = depositText;

    const bodyText = messageLines.join('\n');
    if (whatsappBtn) whatsappBtn.href = buildWaUrl(bodyText);
    if (emailBtn) {
      emailBtn.href = `mailto:hola@antoniotoxqui.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
    }
  }

  pkgRadios.forEach((radio) => {
    radio.addEventListener('change', (e) => {
      if (!e.target.checked) return;
      currentPkgKey = e.target.value;
      renderQuote();
    });
  });

  giroSelect?.addEventListener('change', renderQuote);
  extraCheckboxes.forEach((cb) => cb.addEventListener('change', renderQuote));

  // Retorno contextual exacto al abrir cualquiera de las demos
  document.querySelectorAll('[data-demo-origin="servicios"]').forEach((link) => {
    link.addEventListener('click', () => {
      try { sessionStorage.setItem('anto-demo-origin', 'servicios'); } catch {}
    });
  });

  // Dialog nativo de Aviso de Privacidad (cierre por Esc, clic en backdrop y retorno de foco)
  const privacyDialog = document.getElementById('privacyDialog');
  const openPrivacyBtn = document.getElementById('openPrivacyBtn');
  const closePrivacyBtn = document.getElementById('closePrivacyBtn');

  openPrivacyBtn?.addEventListener('click', () => {
    if (privacyDialog && typeof privacyDialog.showModal === 'function') {
      privacyDialog.showModal();
      closePrivacyBtn?.focus();
    }
  });

  closePrivacyBtn?.addEventListener('click', () => {
    privacyDialog?.close();
  });

  privacyDialog?.addEventListener('click', (e) => {
    if (e.target === privacyDialog) {
      privacyDialog.close();
    }
  });

  privacyDialog?.addEventListener('close', () => {
    openPrivacyBtn?.focus();
  });

  // Hidratación anti-scraping de enlaces WhatsApp restantes (módulo compartido anto-ui.js)
  ui?.hydrateWhatsApp();

  // Parallax arquitectónico en JS Vanilla puro (0 KB de GSAP en /servicios · 60fps GPU)
  (function initFooterParallax() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const horizon = document.getElementById('servicesFooterHorizon');
    const footer = document.getElementById('contacto');
    if (!horizon || !footer) return;

    const cobalt = horizon.querySelector('[data-st-px="cobalt"]');
    const grid = horizon.querySelector('[data-st-px="grid"]');
    const glow = horizon.querySelector('[data-st-px="glow"]');
    if (!cobalt && !grid && !glow) return;

    let target = 0;
    let current = 0;
    let rafId = 0;

    const measure = () => {
      const rect = footer.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const raw = (vh - rect.top) / Math.max(rect.height + vh * 0.25, 480);
      target = Math.max(0, Math.min(1, raw));
    };

    const tick = () => {
      rafId = 0;
      current += (target - current) * 0.14;
      if (Math.abs(target - current) < 0.0008) current = target;

      if (cobalt) {
        cobalt.style.transform = `translate3d(0, ${(56 * (1 - current)).toFixed(2)}px, 0)`;
        cobalt.style.opacity = (0.55 + 0.45 * current).toFixed(3);
      }
      if (grid) {
        grid.style.transform = `translate3d(0, ${(38 * (1 - current)).toFixed(2)}px, 0) scale(${(1.05 - 0.05 * current).toFixed(4)})`;
      }
      if (glow) {
        glow.style.transform = `translate3d(0, ${(28 * (1 - current)).toFixed(2)}px, 0) scale(${(0.94 + 0.10 * current).toFixed(4)})`;
      }

      if (Math.abs(target - current) > 0.0008) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const schedule = () => {
      measure();
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    schedule();
  })();

  renderQuote();
})();
