(function () {
      'use strict';

      // 0. Toast accesible (sin innerHTML, usando createElementNS)
      const toasterEl = document.getElementById('antoToaster');

      function showToast({ title, description = '', variant = 'info', duration = 2600 }) {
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
        const t = document.createElement('span');
        t.className = 'anto-toast-title';
        t.textContent = title;
        body.appendChild(t);
        if (description) {
          const d = document.createElement('span');
          d.className = 'anto-toast-desc';
          d.textContent = description;
          body.appendChild(d);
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

      // 1. Sincronización de tema Mineral / OLED integrado en Nav Bar + scroll chrome
      const htmlEl = document.documentElement;
      const themeCheckbox = document.getElementById('themeCheckbox');
      const themeToggleBtn = document.getElementById('themeToggleBtn');
      const siteHeader = document.querySelector('.site-header');

      function applyTheme(theme, persist = true) {
        const normalized = (theme === 'dark' || theme === 'mineral') ? theme : 'mineral';
        htmlEl.setAttribute('data-theme', normalized);
        if (persist) {
          try {
            localStorage.setItem('anto-theme', normalized);
          } catch {
            // Fallback silencioso
          }
        }
        const isDark = normalized === 'dark';
        if (themeCheckbox) {
          themeCheckbox.checked = isDark;
          themeCheckbox.setAttribute('aria-label', isDark ? 'Cambiar a modo día mineral' : 'Cambiar a modo oscuro OLED');
        }
        if (themeToggleBtn) {
          themeToggleBtn.setAttribute('aria-pressed', String(isDark));
          themeToggleBtn.setAttribute('aria-label', isDark ? 'Cambiar a modo día mineral' : 'Cambiar a modo oscuro OLED');
          themeToggleBtn.setAttribute('title', isDark ? 'Cambiar a Modo Día Mineral' : 'Cambiar a Modo Oscuro OLED');
        }
        document.querySelector('meta[name="theme-color"][media*="light"]')?.setAttribute('content', isDark ? '#151515' : '#F5F5F5');
        document.querySelector('meta[name="theme-color"][media*="dark"]')?.setAttribute('content', isDark ? '#151515' : '#F5F5F5');
      }

      applyTheme(htmlEl.dataset.theme, false);

      function toggleThemeWithToast() {
        const nextTheme = htmlEl.getAttribute('data-theme') === 'dark' ? 'mineral' : 'dark';
        applyTheme(nextTheme, true);
        showToast({
          title: nextTheme === 'dark' ? 'Modo Oscuro OLED' : 'Modo Día Mineral',
          description: 'Preferencia guardada en este navegador.',
          variant: 'info',
          duration: 2200
        });
      }

      themeCheckbox?.addEventListener('change', toggleThemeWithToast);
      themeToggleBtn?.addEventListener('click', toggleThemeWithToast);

      if (siteHeader) {
        const syncHeaderScroll = () => {
          siteHeader.classList.toggle('is-scrolled', window.scrollY > 12);
        };
        syncHeaderScroll();
        window.addEventListener('scroll', syncHeaderScroll, { passive: true });
      }

      // 1B. Nav Bar con píldora deslizante (@kobra/tabs) + seguimiento de scroll (ScrollSpy)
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
        navIndicator.style.transform = `translate3d(${linkRect.left - listRect.left}px, 0, 0)`;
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
          if (sec.offsetTop <= scrollPos) {
            currentId = sec.id;
          }
        });

        // Si el usuario llegó al final de la página, resalta la última sección (#faq)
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

      // 2. Menú móvil accesible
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

      // 3. Cotizador Interactivo en 3 pasos (JS Vanilla, cero innerHTML dinámico)
      const giroBtns = document.querySelectorAll('[data-group="giro"]');
      const alcanceBtns = document.querySelectorAll('[data-group="alcance"]');
      const extraBtns = document.querySelectorAll('[data-group="extra"]');
      const extraLogoBtn = document.getElementById('extraLogoBtn');
      const extraLogoPrice = document.getElementById('extraLogoPrice');
      const extraLogoDesc = document.getElementById('extraLogoDesc');

      const summaryTotal = document.getElementById('summaryTotal');
      const summaryGiro = document.getElementById('summaryGiro');
      const summaryPlan = document.getElementById('summaryPlan');
      const summaryExtras = document.getElementById('summaryExtras');
      const summaryDeposit = document.getElementById('summaryDeposit');
      const summaryDays = document.getElementById('summaryDays');
      const whatsappBtn = document.getElementById('quoteWhatsappBtn');

      const state = {
        giro: 'Clínica Dental',
        alcanceKey: 'esencial',
        alcanceLabel: 'Landing Esencial',
        basePrice: 5500,
        baseDays: '7 a 10 días hábiles',
        extras: new Map()
      };

      const formatMXN = (amount) => `$${amount.toLocaleString('es-MX')}`;

      function syncLogoExtraState() {
        if (!extraLogoBtn || !extraLogoPrice || !extraLogoDesc) return;
        const isCompleta = state.alcanceKey === 'completa';
        if (isCompleta) {
          state.extras.delete('logo');
          extraLogoBtn.setAttribute('aria-pressed', 'false');
          extraLogoBtn.disabled = true;
          extraLogoPrice.textContent = 'Incluido';
          extraLogoDesc.textContent = 'Ya está incluido sin costo adicional en Landing Completa.';
        } else {
          extraLogoBtn.disabled = false;
          extraLogoPrice.textContent = '+$1,800';
          extraLogoDesc.textContent = 'Limpieza y versión lista para web y papelería.';
        }
      }

      function renderQuote() {
        syncLogoExtraState();

        let extrasSum = 0;
        const extraNames = [];
        state.extras.forEach((item) => {
          extrasSum += item.price;
          extraNames.push(item.label);
        });

        const total = state.basePrice + extrasSum;
        const deposit50 = Math.round(total * 0.5);
        const deposit60 = Math.round(total * 0.6);
        const finalDays = state.extras.has('urgencia') ? '7 días hábiles (prioritaria)' : state.baseDays;
        const extrasText = extraNames.length ? extraNames.join(', ') : 'Ninguno';

        if (summaryTotal) {
          const nextText = `${formatMXN(total)} MXN`;
          if (summaryTotal.textContent !== nextText) {
            summaryTotal.textContent = nextText;
            summaryTotal.classList.remove('is-updated');
            void summaryTotal.offsetWidth;
            summaryTotal.classList.add('is-updated');
          }
        }
        if (summaryGiro) summaryGiro.textContent = state.giro;
        if (summaryPlan) summaryPlan.textContent = state.alcanceLabel;
        if (summaryExtras) summaryExtras.textContent = extrasText;
        if (summaryDeposit) summaryDeposit.textContent = `${formatMXN(deposit50)} – ${formatMXN(deposit60)} MXN`;
        if (summaryDays) summaryDays.textContent = finalDays;

        const message = [
          'Hola Antonio, acabo de usar el cotizador de ANTO Studio:',
          `- Giro: ${state.giro}`,
          `- Paquete: ${state.alcanceLabel} (${formatMXN(state.basePrice)} MXN)`,
          `- Extras: ${extrasText}`,
          `- Total estimado: ${formatMXN(total)} MXN`,
          `- Anticipo estimado (50%-60%): ${formatMXN(deposit50)} a ${formatMXN(deposit60)} MXN`,
          `- Plazo estimado: ${finalDays}`,
          '¿Podríamos revisar disponibilidad para mi proyecto?'
        ].join('\n');

        if (whatsappBtn) {
          whatsappBtn.href = `${atob('aHR0cHM6Ly93YS5tZS81MjIyMTIxMjA2MjE/dGV4dD0=')}${encodeURIComponent(message)}`;
        }
      }

      giroBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          giroBtns.forEach((b) => b.setAttribute('aria-pressed', 'false'));
          btn.setAttribute('aria-pressed', 'true');
          state.giro = btn.dataset.value || 'Clínica o Consultorio';
          renderQuote();
        });
      });

      alcanceBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          alcanceBtns.forEach((b) => b.setAttribute('aria-pressed', 'false'));
          btn.setAttribute('aria-pressed', 'true');
          state.alcanceKey = btn.dataset.key || 'esencial';
          state.alcanceLabel = btn.dataset.value || 'Landing Esencial';
          state.basePrice = Number(btn.dataset.price || 5500);
          state.baseDays = btn.dataset.days || '7 a 10 días hábiles';
          renderQuote();
        });
      });

      extraBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          if (btn.disabled) return;
          const key = btn.dataset.key;
          if (!key) return;
          const isActive = btn.getAttribute('aria-pressed') === 'true';
          if (isActive) {
            btn.setAttribute('aria-pressed', 'false');
            state.extras.delete(key);
          } else {
            btn.setAttribute('aria-pressed', 'true');
            state.extras.set(key, {
              label: btn.dataset.value || key,
              price: Number(btn.dataset.price || 0)
            });
          }
          renderQuote();
        });
      });

      document.querySelectorAll('[data-select-plan]').forEach((cardBtn) => {
        cardBtn.addEventListener('click', () => {
          const targetKey = cardBtn.dataset.selectPlan;
          const matchingAlcance = [...alcanceBtns].find((b) => b.dataset.key === targetKey);
          if (matchingAlcance) matchingAlcance.click();
          showToast({
            title: state.alcanceLabel,
            description: `Preseleccionado en el cotizador (${formatMXN(state.basePrice)} MXN).`,
            variant: 'success',
            duration: 2400
          });
          document.getElementById('cotizador')?.scrollIntoView({ behavior: 'smooth' });
        });
      });

      // Guardar origen 'servicios' al abrir una demo para retorno contextual exacto
      document.querySelectorAll('#demos a[href^="demos/"]').forEach((demoLink) => {
        demoLink.addEventListener('click', () => {
          try { sessionStorage.setItem('anto-demo-origin', 'servicios'); } catch {}
        });
      });

      renderQuote();
    })();

  // Hidratacion anti-scraping de enlaces WhatsApp (sin numero en texto plano en HTML)
  (function () {
    const waBase = atob('aHR0cHM6Ly93YS5tZS81MjIyMTIxMjA2MjE/dGV4dD0=');
    document.querySelectorAll('[data-wa-link]').forEach((el) => {
      const msg = el.getAttribute('data-wa-msg') || '';
      el.setAttribute('href', waBase + encodeURIComponent(msg));
    });
  })();

