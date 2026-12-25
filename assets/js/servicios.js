(function () {
  'use strict';

  const toasterEl = document.getElementById('antoToaster');

  function showToast({ title, description = '', variant = 'info', duration = 2400 }) {
    if (!toasterEl) return;
    while (toasterEl.children.length >= 3) toasterEl.firstElementChild?.remove();

    const ns = 'http://www.w3.org/2000/svg';
    const makeSvg = (paths, hasCircle) => {
      const svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('class', 'icon icon-xs');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('aria-hidden', 'true');
      if (hasCircle) {
        const c = document.createElementNS(ns, 'circle');
        c.setAttribute('cx', '12');
        c.setAttribute('cy', '12');
        c.setAttribute('r', '9');
        svg.appendChild(c);
      }
      paths.forEach((d) => {
        const p = document.createElementNS(ns, 'path');
        p.setAttribute('d', d);
        svg.appendChild(p);
      });
      return svg;
    };

    const toast = document.createElement('div');
    toast.className = 'anto-toast';
    toast.dataset.variant = variant;
    toast.setAttribute('role', 'status');

    const iconWrap = document.createElement('span');
    iconWrap.className = 'anto-toast-icon';
    iconWrap.appendChild(variant === 'success' ? makeSvg(['M5 13l4 4L19 7'], false) : makeSvg(['M12 8v4', 'M12 16h.01'], true));

    const body = document.createElement('div');
    body.className = 'anto-toast-body';
    const titleEl = document.createElement('span');
    titleEl.className = 'anto-toast-title';
    titleEl.textContent = title;
    body.appendChild(titleEl);
    if (description) {
      const descEl = document.createElement('span');
      descEl.className = 'anto-toast-desc';
      descEl.textContent = description;
      body.appendChild(descEl);
    }

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'anto-toast-close';
    closeBtn.setAttribute('aria-label', 'Cerrar notificación');
    closeBtn.appendChild(makeSvg(['M18 6L6 18', 'M6 6l12 12'], false));

    toast.append(iconWrap, body, closeBtn);
    toasterEl.appendChild(toast);
    window.requestAnimationFrame(() => toast.classList.add('is-open'));

    let closed = false;
    const dismiss = () => {
      if (closed) return;
      closed = true;
      toast.classList.remove('is-open');
      toast.classList.add('is-closing');
      window.setTimeout(() => toast.remove(), 220);
    };
    const tid = window.setTimeout(dismiss, duration);
    closeBtn.addEventListener('click', () => {
      window.clearTimeout(tid);
      dismiss();
    });
  }

  // 1. Sincronización de tema OLED / Mineral con localStorage ('anto-theme')
  const htmlEl = document.documentElement;
  const siteHeader = document.getElementById('siteHeader');
  const themeRadios = document.querySelectorAll('input[name="theme"]');

  function applyTheme(theme, persist) {
    const mode = (theme === 'dark' || theme === 'mineral') ? theme : 'dark';
    htmlEl.setAttribute('data-theme', mode);
    themeRadios.forEach((r) => { r.checked = r.value === mode; });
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

  themeRadios.forEach((radio) => {
    radio.addEventListener('change', (e) => {
      if (!e.target.checked) return;
      const mode = e.target.value;
      applyTheme(mode, true);
      showToast({
        title: mode === 'dark' ? 'Modo Oscuro OLED' : 'Modo Día Mineral',
        description: 'Preferencia visual guardada en este navegador.',
        variant: 'info',
        duration: 2000
      });
    });
  });

  if (siteHeader) {
    const syncHeaderScroll = () => {
      siteHeader.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    syncHeaderScroll();
    window.addEventListener('scroll', syncHeaderScroll, { passive: true });
  }

  // 2. Nav Bar deslizante + ScrollSpy
  const desktopNavList = document.getElementById('desktopNavLinks');
  const sectionLinks = [...document.querySelectorAll('#desktopNavLinks a[href^="#"]')];
  const allNavLinks = document.querySelectorAll('#desktopNavLinks a');
  let navIndicator = null;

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
    navIndicator.style.transform = `translate3d(${linkRect.left - listRect.left}px, -50%, 0)`;
    navIndicator.classList.add('is-ready');
  }

  function syncActiveNavIndicator() {
    const active = desktopNavList?.querySelector('a[aria-current="page"]') || sectionLinks[0];
    if (active) moveNavIndicator(active);
  }

  function setActiveNavById(id) {
    let matched = null;
    sectionLinks.forEach((link) => {
      if (link.getAttribute('href') === `#${id}`) {
        link.setAttribute('aria-current', 'page');
        matched = link;
      } else {
        link.removeAttribute('aria-current');
      }
    });
    if (matched) moveNavIndicator(matched);
  }

  if (allNavLinks.length) {
    allNavLinks.forEach((link) => {
      link.addEventListener('pointerenter', () => moveNavIndicator(link));
      link.addEventListener('focus', () => moveNavIndicator(link));
      link.addEventListener('click', () => {
        const href = link.getAttribute('href') || '';
        if (href.startsWith('#')) setActiveNavById(href.slice(1));
      });
    });
    desktopNavList?.addEventListener('pointerleave', syncActiveNavIndicator);
    window.addEventListener('resize', syncActiveNavIndicator, { passive: true });
    document.fonts?.ready?.then(syncActiveNavIndicator);
    window.requestAnimationFrame(syncActiveNavIndicator);
  }

  const trackedSections = sectionLinks
    .map((link) => document.getElementById((link.getAttribute('href') || '').slice(1)))
    .filter(Boolean);

  function updateActiveSectionFromScroll() {
    if (!trackedSections.length) return;
    const scrollPos = window.scrollY + 180;
    let currentId = trackedSections[0].id;
    trackedSections.forEach((sec) => {
      if (sec.offsetTop <= scrollPos) currentId = sec.id;
    });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
      currentId = trackedSections[trackedSections.length - 1].id;
    }
    setActiveNavById(currentId);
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
  const waBase = atob('aHR0cHM6Ly93YS5tZS81MjIyMTIxMjA2MjE/dGV4dD0=');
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

  function bumpTotal(text) {
    if (!summaryTotal || summaryTotal.textContent === text) return;
    summaryTotal.textContent = text;
    summaryTotal.classList.remove('is-updated');
    void summaryTotal.offsetWidth;
    summaryTotal.classList.add('is-updated');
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
        `- Total estimado: ${totalText}`,
        `- Anticipo estimado (50%-60%): ${depositText}`,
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
    if (whatsappBtn) whatsappBtn.href = waBase + encodeURIComponent(bodyText);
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

  // Hidratación anti-scraping de enlaces WhatsApp restantes
  document.querySelectorAll('[data-wa-link]').forEach((el) => {
    const msg = el.getAttribute('data-wa-msg') || '';
    el.setAttribute('href', waBase + encodeURIComponent(msg));
  });

  renderQuote();
})();
