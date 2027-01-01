export function initThemeAndNav({ isEn, showToast }) {
      // 0. Restaurar posición de scroll tras cambiar idioma ES <-> EN (transición instantánea)
      try {
        const savedScroll = sessionStorage.getItem('anto-lang-scroll');
        if (savedScroll !== null) {
          sessionStorage.removeItem('anto-lang-scroll');
          const y = Number(savedScroll);
          if (Number.isFinite(y) && y > 0) {
            window.requestAnimationFrame(() => window.scrollTo(0, y));
          }
        }
      } catch {}

      document.querySelectorAll('[data-lang-switch]').forEach((link) => {
        link.addEventListener('click', () => {
          try { sessionStorage.setItem('anto-lang-scroll', String(Math.round(window.scrollY))); } catch {}
        });
      });

      // 1. Selector Modo Oscuro OLED / Modo Día Mineral integrado en Nav Bar + scroll chrome
      const htmlEl = document.documentElement;
      const themeToggleBtn = document.getElementById('themeToggleBtn');
      const mobileMenuToggle = document.getElementById('mobileMenuToggle');
      const mobileNavMenu = document.getElementById('mobileNavMenu');

      function applyTheme(theme, persist = true) {
        const normalized = (theme === 'dark' || theme === 'mineral') ? theme : 'dark';
        htmlEl.classList.add('is-theming');
        htmlEl.setAttribute('data-theme', normalized);
        void htmlEl.offsetHeight;
        window.requestAnimationFrame(() => htmlEl.classList.remove('is-theming'));
        if (persist) {
          try {
            localStorage.setItem('anto-theme', normalized);
          } catch {
            // Fallback silencioso si localStorage está restringido
          }
        }
        const isDark = normalized === 'dark';
        if (themeToggleBtn) {
          themeToggleBtn.setAttribute('aria-pressed', String(isDark));
          themeToggleBtn.setAttribute('aria-label', isEn
            ? (isDark ? 'Switch to light mineral mode' : 'Switch to dark OLED mode')
            : (isDark ? 'Cambiar a modo día mineral' : 'Cambiar a modo oscuro OLED'));
          themeToggleBtn.setAttribute('title', isEn
            ? (isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode')
            : (isDark ? 'Cambiar a Modo Día Mineral' : 'Cambiar a Modo Oscuro OLED'));
        }

        document.querySelector('meta[name="theme-color"][media*="light"]')?.setAttribute('content', isDark ? '#151515' : '#F5F5F5');
        document.querySelector('meta[name="theme-color"][media*="dark"]')?.setAttribute('content', isDark ? '#151515' : '#F5F5F5');
      }

      let initialTheme = htmlEl.dataset.theme;
      try {
        const savedTheme = localStorage.getItem('anto-theme');
        if (savedTheme === 'dark' || savedTheme === 'mineral') {
          initialTheme = savedTheme;
        }
      } catch {
        // Mantiene el tema resuelto en <head>
      }
      applyTheme(initialTheme, false);

      function toggleThemeWithToast() {
        const nextTheme = htmlEl.getAttribute('data-theme') === 'dark' ? 'mineral' : 'dark';
        applyTheme(nextTheme, true);
        showToast({
          title: isEn
            ? (nextTheme === 'dark' ? 'Dark OLED Mode' : 'Light Mineral Mode')
            : (nextTheme === 'dark' ? 'Modo Oscuro OLED' : 'Modo Día Mineral'),
          description: isEn ? 'Theme preference saved in this browser.' : 'Preferencia visual guardada en este navegador.',
          variant: 'info',
          duration: 2400
        });
      }

      themeToggleBtn?.addEventListener('click', toggleThemeWithToast);

      const colorSchemeQuery = window.matchMedia?.('(prefers-color-scheme: light)');
      colorSchemeQuery?.addEventListener?.('change', (e) => {
        try {
          if (localStorage.getItem('anto-theme')) return;
        } catch {}
        applyTheme(e.matches ? 'mineral' : 'dark', false);
      });

      window.antoUI?.initHeaderScroll('.site-header');


      // 2. Menú de Navegación Móvil y Accesibilidad ARIA
      function closeMobileMenu() {
        if (mobileNavMenu && mobileMenuToggle && !mobileNavMenu.hidden) {
          mobileNavMenu.hidden = true;
          mobileMenuToggle.setAttribute('aria-expanded', 'false');
          mobileMenuToggle.setAttribute('aria-label', isEn ? 'Open navigation menu' : 'Abrir menú de navegación');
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
            mobileMenuToggle.setAttribute('aria-label', isEn ? 'Close navigation menu' : 'Cerrar menú de navegación');
            mobileNavMenu.querySelector('a')?.focus();
          }
        });

        mobileNavMenu.addEventListener('click', (event) => {
          if (event.target instanceof Element && event.target.closest('a')) closeMobileMenu();
        });

        document.addEventListener('click', (event) => {
          if (!mobileNavMenu.hidden && event.target instanceof Element && !event.target.closest('.nav-actions')) {
            closeMobileMenu();
          }
        });

        document.addEventListener('keydown', (event) => {
          if (event.key === 'Escape' && !mobileNavMenu.hidden) {
            closeMobileMenu();
            mobileMenuToggle.focus();
          }
        });
      }

      // 3. Navegación activa estilo @kobra/tabs (ScrollSpy determinista, sin saltos ni desapariciones)
      const desktopNavList = document.getElementById('desktopNavLinks');
      const navLinks = [...document.querySelectorAll('#desktopNavLinks a')];
      const sectionLinks = navLinks.filter((link) => (link.getAttribute('href') || '').startsWith('#'));
      const trackedSections = sectionLinks
        .map((link) => ({
          id: (link.getAttribute('href') || '').slice(1),
          el: document.getElementById((link.getAttribute('href') || '').slice(1))
        }))
        .filter((item) => item.el);
      let navIndicator = null;
      let isHoveringNav = false;

      if (desktopNavList && navLinks.length) {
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

        const x = linkRect.left - listRect.left;
        const w = linkRect.width;
        navIndicator.style.width = `${w}px`;
        navIndicator.style.transform = `translate3d(${x}px, 0, 0)`;
        navIndicator.classList.add('is-ready');
      }

      function syncActiveNavIndicator() {
        if (isHoveringNav) return;
        const activeLink = desktopNavList?.querySelector('a[aria-current="location"]');
        if (activeLink) {
          moveNavIndicator(activeLink);
        } else if (navIndicator) {
          navIndicator.classList.remove('is-ready');
        }
      }

      function setActiveNavById(id) {
        let matched = null;
        sectionLinks.forEach((link) => {
          if (link.getAttribute('href') === `#${id}`) {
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

      function updateNavFromScroll() {
        if (!trackedSections.length) return;
        const scrollY = window.scrollY;
        const firstTop = trackedSections[0].el.getBoundingClientRect().top + scrollY;
        if (scrollY + 180 < firstTop) {
          setActiveNavById('');
          return;
        }
        const nearBottom = window.innerHeight + scrollY >= document.documentElement.scrollHeight - 40;
        if (nearBottom) {
          setActiveNavById(trackedSections[trackedSections.length - 1].id);
          return;
        }
        let activeId = trackedSections[0].id;
        for (const item of trackedSections) {
          const top = item.el.getBoundingClientRect().top + scrollY;
          if (scrollY + 180 >= top) activeId = item.id;
        }
        setActiveNavById(activeId);
      }

      if (navLinks.length) {
        navLinks.forEach((link) => {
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

        let navRaf = 0;
        const scheduleNavSync = () => {
          if (!navRaf) {
            navRaf = window.requestAnimationFrame(() => {
              navRaf = 0;
              updateNavFromScroll();
            });
          }
        };

        window.addEventListener('scroll', scheduleNavSync, { passive: true });
        window.addEventListener('resize', () => {
          updateNavFromScroll();
          syncActiveNavIndicator();
        }, { passive: true });
        if (document.fonts?.ready) {
          document.fonts.ready.then(updateNavFromScroll);
        }
        window.requestAnimationFrame(updateNavFromScroll);
      }


      // 7. Micro-interacción magnética ligera en Nav Bar en JS Vanilla puro (solo escritorio)
      if (window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) {
        const magneticTargets = document.querySelectorAll('#desktopNavLinks a, .site-header .header-cta');
        magneticTargets.forEach((el) => {
          const isCta = el.classList.contains('header-cta');
          const maxOffset = isCta ? 5 : 3;
          el.addEventListener('pointermove', (e) => {
            const rect = el.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            const dx = Math.max(-maxOffset, Math.min(maxOffset, ((e.clientX - rect.left) / rect.width - 0.5) * 2 * maxOffset));
            const dy = Math.max(-maxOffset, Math.min(maxOffset, ((e.clientY - rect.top) / rect.height - 0.5) * 2 * maxOffset));
            el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
          }, { passive: true });
          el.addEventListener('pointerleave', () => {
            el.style.transform = '';
          }, { passive: true });
        });
      }

}
