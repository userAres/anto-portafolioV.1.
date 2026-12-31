(function () {
      'use strict';

      const isEn = (document.documentElement.lang || '').toLowerCase().startsWith('en');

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
      const showToast = (opts) => window.antoUI?.showToast(opts);

      function applyTheme(theme, persist = true) {
        const normalized = (theme === 'dark' || theme === 'mineral') ? theme : 'dark';
        htmlEl.setAttribute('data-theme', normalized);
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

      // 1B. ANTO Orb — física de resortes, seguimiento ocular, parpadeo y guiño al clic
      (function () {
        const el = document.getElementById('antoOrb');
        if (!el) return;

        const floatRef = document.getElementById('antoOrbFloat');
        const turnRef = document.getElementById('antoOrbTurn');
        const eyesRef = document.getElementById('antoOrbEyes');
        const leftEye = document.getElementById('antoOrbLeftEye');
        const rightEye = document.getElementById('antoOrbRightEye');
        const shineRef = document.getElementById('antoOrbShine');
        const shadowRef = document.getElementById('antoOrbShadow');
        const ringBackRef = document.getElementById('antoOrbRingBack');
        const ringFrontRef = document.getElementById('antoOrbRingFront');
        const satBackRef = document.getElementById('antoOrbSatBack');
        const satFrontRef = document.getElementById('antoOrbSatFront');

        const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const CX = 120;
        const CY = 120;
        const BOTTOM = 184;
        const EYE_Y = 120;
        const GLANCES = [
          { x: 0, y: 0 },
          { x: -0.9, y: 0.05 },
          { x: 0.9, y: -0.05 },
          { x: 0, y: 0 },
          { x: 0.6, y: -0.5 },
          { x: -0.65, y: 0.35 }
        ];

        const about = (x, y, t) => `translate(${x} ${y}) ${t} translate(${-x} ${-y})`;
        const blinkScale = (since, length = 0.16) =>
          (since < 0 || since > length ? 1 : 1 - 0.9 * Math.sin((since / length) * Math.PI));

        const look = { x: 0, y: 0, vx: 0, vy: 0 };
        const target = { x: 0, y: 0 };
        const squish = { p: 0, v: 0 };
        let pointer = false;
        let nextGlance = 1.2;
        let nextBlink = 1.8;
        let blinkAt = -1;
        let blinkTwice = false;
        let winkAt = -1;
        let frame = 0;
        let last = 0;
        let time = 0;
        let pulseTimer = null;

        const draw = () => {
          const float = still ? 0 : Math.sin(time * 1.15) * 5;
          const breathe = still ? 0 : Math.sin(time * 1.15 + Math.PI / 2) * 0.012;
          const sy = 1 + breathe - squish.p * 0.12;
          const sx = 1 - breathe + squish.p * 0.1;

          floatRef?.setAttribute(
            'transform',
            `translate(0 ${float.toFixed(2)}) ${about(CX, BOTTOM, `scale(${sx.toFixed(4)} ${sy.toFixed(4)})`)}`
          );

          turnRef?.setAttribute(
            'transform',
            `translate(${(look.x * 4).toFixed(2)} ${(look.y * 2.5).toFixed(2)}) ${about(CX, CY, `rotate(${(look.x * 3).toFixed(2)}) scale(${(1 - Math.abs(look.x) * 0.025).toFixed(4)} 1)`)}`
          );

          eyesRef?.setAttribute(
            'transform',
            `translate(${(look.x * 11).toFixed(2)} ${(look.y * 6.5).toFixed(2)})`
          );

          shineRef?.setAttribute(
            'transform',
            `translate(${(-look.x * 7).toFixed(2)} ${(-look.y * 3).toFixed(2)})`
          );

          const ringTilt = (-18 + look.x * 5.5 + look.y * 2).toFixed(2);
          ringBackRef?.setAttribute('transform', `rotate(${ringTilt} ${CX} ${CY})`);
          ringFrontRef?.setAttribute('transform', `rotate(${ringTilt} ${CX} ${CY})`);

          if ((satBackRef || satFrontRef) && !still) {
            // Órbita planetaria 3D continua (360° sin reinicio ni teletransporte)
            const angle = time * 0.85;
            const sinA = Math.sin(angle);
            const satX = (CX + Math.cos(angle) * 92).toFixed(2);
            const satY = (CY + sinA * 26).toFixed(2);
            const depth = (sinA + 1) * 0.5;
            const satR = (3.1 + depth * 2.3).toFixed(2);
            const satOpacity = (0.52 + depth * 0.48).toFixed(3);
            const isFront = sinA >= 0;

            if (satFrontRef) {
              satFrontRef.setAttribute('cx', satX);
              satFrontRef.setAttribute('cy', satY);
              satFrontRef.setAttribute('r', satR);
              satFrontRef.setAttribute('opacity', isFront ? satOpacity : '0');
            }
            if (satBackRef) {
              satBackRef.setAttribute('cx', satX);
              satBackRef.setAttribute('cy', satY);
              satBackRef.setAttribute('r', satR);
              satBackRef.setAttribute('opacity', isFront ? '0' : satOpacity);
            }
          }

          const both = blinkAt < 0
            ? 1
            : Math.min(blinkScale(time - blinkAt), blinkTwice ? blinkScale(time - blinkAt - 0.26) : 1);
          const wink = blinkScale(time - winkAt, 0.34);

          leftEye?.setAttribute('transform', about(106, EYE_Y, `scale(1 ${both.toFixed(3)})`));
          rightEye?.setAttribute('transform', about(134, EYE_Y, `scale(1 ${Math.min(both, wink).toFixed(3)})`));

          const lift = (float + 5) / 10;
          shadowRef?.setAttribute('transform', about(CX, 212, `scale(${(1 - lift * 0.14).toFixed(3)} 1)`));
          shadowRef?.setAttribute('opacity', (0.36 - lift * 0.1).toFixed(3));
        };

        const tick = (now) => {
          const dt = Math.min(0.05, (now - (last || now)) / 1000);
          last = now;
          time += dt;

          if (!pointer && time > nextGlance) {
            const g = GLANCES[Math.floor(Math.random() * GLANCES.length)];
            target.x = g.x;
            target.y = g.y;
            nextGlance = time + 1.5 + Math.random() * 2.2;
          }
          if (time > nextBlink) {
            blinkAt = time;
            blinkTwice = Math.random() < 0.25;
            nextBlink = time + 2.4 + Math.random() * 3;
          }

          look.vx += ((target.x - look.x) * 70 - look.vx * 13) * dt;
          look.vy += ((target.y - look.y) * 70 - look.vy * 13) * dt;
          look.x += look.vx * dt;
          look.y += look.vy * dt;
          squish.v += (-squish.p * 220 - squish.v * 9) * dt;
          squish.p += squish.v * dt;

          draw();
          frame = window.requestAnimationFrame(tick);
        };

        const start = () => {
          if (frame || still) return;
          last = 0;
          frame = window.requestAnimationFrame(tick);
        };
        const stop = () => {
          if (!frame) return;
          window.cancelAnimationFrame(frame);
          frame = 0;
        };

        if ('IntersectionObserver' in window) {
          const io = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) start();
            else stop();
          });
          io.observe(el);
        } else {
          start();
        }

        const heroSection = document.getElementById('metodo') || el;
        heroSection.addEventListener('pointermove', (e) => {
          if (e.pointerType !== 'mouse') return;
          const r = el.getBoundingClientRect();
          if (!r.width || !r.height) return;
          pointer = true;
          target.x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 1.4));
          target.y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 1.4));
        }, { passive: true });

        heroSection.addEventListener('pointerleave', () => {
          pointer = false;
          target.x = 0;
          target.y = 0;
          nextGlance = time + 1.2;
        }, { passive: true });

        const triggerBoop = () => {
          squish.p = 0.9;
          squish.v = 0;
          winkAt = time + 0.1;
          el.classList.add('is-pulsing');
          window.clearTimeout(pulseTimer);
          pulseTimer = window.setTimeout(() => el.classList.remove('is-pulsing'), 340);
          if (still) {
            start();
            window.setTimeout(stop, 1200);
          }
        };

        el.addEventListener('pointerdown', triggerBoop);
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            triggerBoop();
          }
        });

        draw();
      })();

      // 1C. Oversized Typography & Lettering in Motion (solo Hero de index.html · cero innerHTML)
      (function () {
        const titleEl = document.getElementById('heroKineticTitle');
        if (!titleEl) return;
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
        if (reduced) return;

        const lines = [...titleEl.querySelectorAll('[data-kinetic-line]')];
        if (!lines.length) return;

        // 1) Desplazamiento cinético horizontal sutil ligado al scroll (en el wrapper .hero-line sin chocar con animation fill-mode)
        const lineWrappers = [...titleEl.querySelectorAll('.hero-line')];
        const lineSpeeds = [-16, 14];
        let scrollRaf = 0;
        const updateScrollDrift = () => {
          scrollRaf = 0;
          const progress = Math.max(0, Math.min(1, window.scrollY / 420));
          lineWrappers.forEach((wrapper, idx) => {
            const dx = (lineSpeeds[idx] || 0) * progress;
            wrapper.style.transform = progress > 0.002 ? `translate3d(${dx.toFixed(2)}px, 0, 0)` : '';
          });
        };
        window.addEventListener('scroll', () => {
          if (!scrollRaf) scrollRaf = window.requestAnimationFrame(updateScrollDrift);
        }, { passive: true });

        // 2) Onda cinética por proximidad de cursor en escritorio (solo transform + color)
        if (!finePointer) return;

        const chars = [];
        lines.forEach((line) => {
          const nodes = [...line.childNodes];
          line.textContent = '';

          nodes.forEach((node) => {
            if (node.nodeType === Node.TEXT_NODE) {
              const parts = (node.textContent || '').split(/(\s+)/);
              parts.forEach((part) => {
                if (!part) return;
                if (/^\s+$/.test(part)) {
                  line.appendChild(document.createTextNode(part));
                  return;
                }
                const wordSpan = document.createElement('span');
                wordSpan.className = 'hero-word';
                for (const ch of part) {
                  const charSpan = document.createElement('span');
                  charSpan.className = 'hero-char';
                  charSpan.textContent = ch;
                  wordSpan.appendChild(charSpan);
                  chars.push({ el: charSpan, lift: 0, targetLift: 0, cx: 0, cy: 0 });
                }
                line.appendChild(wordSpan);
              });
            } else if (node.nodeType === Node.ELEMENT_NODE) {
              line.appendChild(node);
            }
          });
        });

        let pointerActive = false;
        let px = 0;
        let py = 0;
        let waveRaf = 0;
        const radius = 115;

        const measureChars = () => {
          chars.forEach((c) => {
            const r = c.el.getBoundingClientRect();
            c.cx = r.left + r.width / 2;
            c.cy = r.top + r.height / 2;
          });
        };

        const stepWave = () => {
          let moving = false;
          for (let i = 0; i < chars.length; i += 1) {
            const c = chars[i];
            if (pointerActive) {
              const dist = Math.hypot(px - c.cx, py - c.cy);
              const influence = Math.max(0, 1 - dist / radius);
              const eased = influence * influence;
              c.targetLift = eased;
            } else {
              c.targetLift = 0;
            }

            c.lift += (c.targetLift - c.lift) * 0.22;
            if (Math.abs(c.targetLift - c.lift) > 0.004 || c.lift > 0.004) {
              moving = true;
              const y = (-4.5 * c.lift).toFixed(2);
              const s = (1 + 0.055 * c.lift).toFixed(4);
              c.el.style.transform = `translate3d(0, ${y}px, 0) scale(${s})`;
              c.el.classList.toggle('is-lit', c.lift > 0.42);
            } else {
              c.lift = 0;
              c.el.style.transform = '';
              c.el.classList.remove('is-lit');
            }
          }

          if (moving || pointerActive) {
            waveRaf = window.requestAnimationFrame(stepWave);
          } else {
            waveRaf = 0;
          }
        };

        const kickWave = () => {
          if (!waveRaf) waveRaf = window.requestAnimationFrame(stepWave);
        };

        titleEl.addEventListener('pointerenter', () => {
          measureChars();
          pointerActive = true;
          kickWave();
        }, { passive: true });

        titleEl.addEventListener('pointermove', (e) => {
          if (e.pointerType !== 'mouse') return;
          px = e.clientX;
          py = e.clientY;
          if (!pointerActive) {
            measureChars();
            pointerActive = true;
          }
          kickWave();
        }, { passive: true });

        titleEl.addEventListener('pointerleave', () => {
          pointerActive = false;
          kickWave();
        }, { passive: true });

        window.addEventListener('resize', () => {
          if (pointerActive) measureChars();
        }, { passive: true });
      })();

      // 1D. Parallax galáctico en JS Vanilla puro (0 KB de GSAP, 0 warnings, 60fps GPU)
      (function () {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const hero = document.getElementById('metodo');
        if (!hero) return;

        const get = (key) => hero.querySelector(`[data-hc-px="${key}"]`);
        const field = get('field');
        const nebulaA = get('nebulaA');
        const nebulaB = get('nebulaB');
        const orbGlow = get('orbGlow');
        const starsFar = get('starsFar');
        const starsMid = get('starsMid');
        const starsNear = get('starsNear');
        if (!field && !nebulaA && !starsFar) return;

        let target = 0;
        let current = 0;
        let rafId = 0;

        const measure = () => {
          const heroHeight = Math.max(hero.offsetHeight, 560);
          target = Math.max(0, Math.min(1, window.scrollY / heroHeight));
        };

        const tick = () => {
          rafId = 0;
          if (document.documentElement.dataset.motion === 'paused') return;
          current += (target - current) * 0.14;
          if (Math.abs(target - current) < 0.0008) current = target;

          if (field) field.style.transform = `translate3d(0, ${(34 * current).toFixed(2)}px, 0) scale(${(1 + 0.045 * current).toFixed(4)})`;
          if (nebulaA) nebulaA.style.transform = `translate3d(${(-18 * current).toFixed(2)}px, ${(68 * current).toFixed(2)}px, 0)`;
          if (nebulaB) nebulaB.style.transform = `translate3d(${(20 * current).toFixed(2)}px, ${(94 * current).toFixed(2)}px, 0)`;
          if (orbGlow) {
            orbGlow.style.transform = `translate3d(0, ${(82 * current).toFixed(2)}px, 0) scale(${(1 + 0.12 * current).toFixed(4)})`;
            orbGlow.style.opacity = (1 - 0.42 * current).toFixed(3);
          }
          if (starsFar) starsFar.setAttribute('transform', `translate(0 ${(24 * current).toFixed(2)})`);
          if (starsMid) starsMid.setAttribute('transform', `translate(0 ${(58 * current).toFixed(2)})`);
          if (starsNear) starsNear.setAttribute('transform', `translate(0 ${(108 * current).toFixed(2)})`);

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

      // 1E. Parallax galáctico del Footer en JS Vanilla puro (aterrizaje cinematográfico 60fps)
      (function () {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const footerGalaxy = document.getElementById('footerGalaxy');
        const footer = document.getElementById('contacto');
        if (!footerGalaxy || !footer) return;

        const get = (key) => footerGalaxy.querySelector(`[data-bc-px="${key}"]`);
        const sky = get('sky');
        const nebulaA = get('nebulaA');
        const nebulaB = get('nebulaB');
        const core = get('core');
        const starsFar = get('starsFar');
        const starsMid = get('starsMid');
        const starsNear = get('starsNear');
        if (!sky && !nebulaA && !starsFar) return;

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
          if (document.documentElement.dataset.motion === 'paused') return;
          current += (target - current) * 0.14;
          if (Math.abs(target - current) < 0.0008) current = target;
          const inv = 1 - current;

          if (sky) sky.style.transform = `translate3d(0, ${(48 * inv).toFixed(2)}px, 0) scale(${(1 + 0.06 * inv).toFixed(4)})`;
          if (nebulaA) nebulaA.style.transform = `translate3d(${(-24 * inv).toFixed(2)}px, ${(62 * inv).toFixed(2)}px, 0)`;
          if (nebulaB) nebulaB.style.transform = `translate3d(${(24 * inv).toFixed(2)}px, ${(74 * inv).toFixed(2)}px, 0)`;
          if (core) {
            core.style.transform = `translate3d(0, ${(36 * inv).toFixed(2)}px, 0) scale(${(0.92 + 0.12 * current).toFixed(4)})`;
            core.style.opacity = (0.52 + 0.48 * current).toFixed(3);
          }
          if (starsFar) starsFar.setAttribute('transform', `translate(0 ${(22 * inv).toFixed(2)})`);
          if (starsMid) starsMid.setAttribute('transform', `translate(0 ${(46 * inv).toFixed(2)})`);
          if (starsNear) starsNear.setAttribute('transform', `translate(0 ${(76 * inv).toFixed(2)})`);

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

      // 1F. Control accesible Pause/Play para animaciones ambientales (WCAG 2.2.2)
      (function () {
        const btn = document.getElementById('heroMotionToggle');
        if (!btn) return;
        const setPaused = (paused) => {
          if (paused) {
            document.documentElement.dataset.motion = 'paused';
            btn.setAttribute('aria-pressed', 'true');
            btn.setAttribute('aria-label', isEn ? 'Resume background animations' : 'Reanudar animaciones de fondo');
          } else {
            delete document.documentElement.dataset.motion;
            btn.setAttribute('aria-pressed', 'false');
            btn.setAttribute('aria-label', isEn ? 'Pause background animations' : 'Pausar animaciones de fondo');
          }
        };
        try {
          if (sessionStorage.getItem('anto-motion') === 'paused') setPaused(true);
        } catch {}
        btn.addEventListener('click', () => {
          const next = document.documentElement.dataset.motion !== 'paused';
          setPaused(next);
          try { sessionStorage.setItem('anto-motion', next ? 'paused' : 'running'); } catch {}
        });
      })();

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

      // 4. Copiado de Correo con Morphing CopyIcon + Toast compartido (Hero y Footer)
      const bindEmailCopy = (btnId, statusId) => {
        const copyBtn = document.getElementById(btnId);
        const copyStatus = document.getElementById(statusId);
        if (!copyBtn || !copyStatus) return;
        let resetTimer;

        copyBtn.addEventListener('click', async () => {
          const email = copyBtn.getAttribute('data-email') || 'hola@antoniotoxqui.com';
          window.clearTimeout(resetTimer);

          try {
            if (navigator.clipboard?.writeText) {
              await navigator.clipboard.writeText(email);
            } else {
              const temp = document.createElement('textarea');
              temp.value = email;
              temp.setAttribute('readonly', '');
              temp.style.position = 'fixed';
              temp.style.opacity = '0';
              document.body.appendChild(temp);
              temp.select();
              document.execCommand('copy');
              document.body.removeChild(temp);
            }
            copyBtn.classList.add('is-copied');
            copyStatus.textContent = isEn ? '✓ Email copied!' : '✓ ¡Correo copiado!';
            showToast({
              title: isEn ? 'Email copied' : 'Correo copiado',
              description: isEn ? `${email} is ready to paste.` : `${email} listo en tu portapapeles.`,
              variant: 'success',
              duration: 3200
            });
          } catch {
            copyStatus.textContent = email;
            showToast({
              title: isEn ? 'Direct contact' : 'Contacto directo',
              description: isEn ? `Write to ${email}` : `Escribe a ${email}`,
              variant: 'info',
              duration: 3800
            });
          }

          resetTimer = window.setTimeout(() => {
            copyBtn.classList.remove('is-copied');
            copyStatus.textContent = email;
          }, 2600);
        });
      };

      bindEmailCopy('copyEmailBtn', 'copyStatus');
      bindEmailCopy('copyEmailHeroBtn', 'copyHeroStatus');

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

      // 10. Mini-Prototipo Interactivo del Caso 2 (Opción A + B, cero innerHTML)
      (function () {
        const sandbox = document.getElementById('uxSandbox');
        if (!sandbox) return;

        const BRANDS = {
          veralba: {
            name: isEn ? 'Veralba Dental Clinic' : 'Clínica Dental Veralba',
            shortName: 'Veralba',
            sub: isEn ? 'Mineral-sage · Angelópolis, Puebla' : 'Mineral-salvia · Angelópolis, Puebla',
            img: '/demos/assets/veralba-thumb.webp',
            alt: isEn ? 'Veralba Dental Clinic preview' : 'Vista previa de Clínica Dental Veralba',
            href: '/demos/dental-veralba?from=portafolio',
            services: isEn ? ['Check-up', 'Endodontics', 'Cleaning'] : ['Valoración', 'Endodoncia', 'Limpieza']
          },
          mova: {
            name: isEn ? 'Mova · Clinical Physiotherapy' : 'Mova · Fisioterapia Clínica',
            shortName: 'Mova',
            sub: isEn ? 'Warm light #F9F8F6 · Teal #0E5A5E · Puebla' : 'Claro cálido #F9F8F6 · Petróleo #0E5A5E · Puebla',
            img: '/demos/assets/mova-thumb.webp',
            alt: isEn ? 'Mova Clinical Physiotherapy preview' : 'Vista previa de Mova Fisioterapia Clínica',
            href: '/demos/mova-fisioterapia?from=portafolio',
            services: isEn ? ['Back / sciatica', 'Post-op', 'Sports injury'] : ['Espalda / ciática', 'Postoperatorio', 'Lesión deportiva']
          }
        };

        const SLOTS = isEn ? ['Tue · 10:00 AM', 'Thu · 4:00 PM', 'Sat · 11:00 AM'] : ['Mar · 10:00 h', 'Jue · 16:00 h', 'Sáb · 11:00 h'];

        const brandTabs = sandbox.querySelectorAll('[data-sandbox-brand]');
        const stepText = document.getElementById('uxStepText');
        const segs = sandbox.querySelectorAll('[data-seg]');
        const brandImg = document.getElementById('uxBrandImg');
        const previewBanner = brandImg?.closest('.ux-preview-banner') || null;
        const brandName = document.getElementById('uxBrandName');
        const brandSub = document.getElementById('uxBrandSub');
        const stagePrompt = document.getElementById('uxStagePrompt');
        const optionsGrid = document.getElementById('uxOptionsGrid');
        const optBtns = sandbox.querySelectorAll('.ux-opt-btn');
        const confirmBox = document.getElementById('uxConfirmBox');
        const confirmTitle = document.getElementById('uxConfirmTitle');
        const confirmMeta = document.getElementById('uxConfirmMeta');
        const backBtn = document.getElementById('uxBackBtn');
        const hintText = document.getElementById('uxHintText');
        const openDemoLink = document.getElementById('uxOpenDemoLink');
        const openDemoLabel = document.getElementById('uxOpenDemoLabel');

        const state = {
          brand: 'veralba',
          step: 1,
          service: isEn ? 'Check-up' : 'Valoración',
          slot: isEn ? 'Tue · 10:00 AM' : 'Mar · 10:00 h'
        };

        function renderSandbox() {
          const b = BRANDS[state.brand] || BRANDS.veralba;
          sandbox.dataset.brand = state.brand;

          brandTabs.forEach((tab) => {
            tab.setAttribute('aria-pressed', String(tab.dataset.sandboxBrand === state.brand));
          });

          if (brandImg) {
            if (brandImg.getAttribute('src') !== b.img) {
              previewBanner?.classList.remove('is-img-error');
              brandImg.src = b.img;
            }
            brandImg.alt = b.alt;
            if (previewBanner) {
              previewBanner.setAttribute('data-fallback-monogram', (b.shortName || b.name || 'A').charAt(0).toUpperCase());
            }
          }
          if (brandName) brandName.textContent = b.name;
          if (brandSub) brandSub.textContent = b.sub;
          if (openDemoLink) {
            openDemoLink.href = b.href;
            openDemoLink.setAttribute('aria-label', isEn ? `Open live demo: ${b.name}` : `Abrir demo en vivo: ${b.name}`);
          }
          const caseStudyLink = document.getElementById('uxCaseStudyLink');
          if (caseStudyLink) {
            const caseBase = isEn ? '/en/cases' : '/casos';
            caseStudyLink.href = state.brand === 'mova' ? `${caseBase}/mova-fisioterapia` : `${caseBase}/veralba-dental`;
            caseStudyLink.setAttribute('aria-label', isEn ? `Read Case Study: ${b.name}` : `Leer caso de estudio: ${b.name}`);
          }

          if (stepText) stepText.textContent = isEn ? `Step ${state.step} / 3` : `Paso ${state.step} / 3`;
          segs.forEach((seg) => {
            seg.classList.toggle('is-filled', Number(seg.dataset.seg) <= state.step);
          });

          if (state.step === 1) {
            if (stagePrompt) stagePrompt.textContent = isEn ? '1. Pick a reason to test the booking flow:' : '1. Toque un motivo de consulta para probar el flujo:';
            if (optionsGrid) optionsGrid.hidden = false;
            if (confirmBox) confirmBox.hidden = true;
            if (backBtn) backBtn.hidden = true;
            if (hintText) {
              hintText.hidden = false;
              hintText.textContent = isEn ? 'Interactive sandbox · 0 long forms' : 'Sandbox interactivo · 0 formularios largos';
            }
            optBtns.forEach((btn, i) => {
              btn.textContent = b.services[i] || '';
            });
          } else if (state.step === 2) {
            if (stagePrompt) stagePrompt.textContent = isEn ? `2. Choose a slot for ${state.service}:` : `2. Elija horario para ${state.service}:`;
            if (optionsGrid) optionsGrid.hidden = false;
            if (confirmBox) confirmBox.hidden = true;
            if (backBtn) {
              backBtn.hidden = false;
              backBtn.textContent = isEn ? '← Change service' : '← Cambiar motivo';
            }
            if (hintText) hintText.hidden = true;
            optBtns.forEach((btn, i) => {
              btn.textContent = SLOTS[i] || '';
            });
          } else {
            if (stagePrompt) stagePrompt.textContent = isEn ? '3. Appointment ready to send via WhatsApp:' : '3. Cita lista para enviar directo a WhatsApp:';
            if (optionsGrid) optionsGrid.hidden = true;
            if (confirmBox) confirmBox.hidden = false;
            if (confirmTitle) confirmTitle.textContent = isEn ? '✓ Flow completed in 3 taps' : '✓ Flujo completado en 3 toques';
            if (confirmMeta) confirmMeta.textContent = `${b.name} · ${state.service} · ${state.slot}`;
            if (backBtn) {
              backBtn.hidden = false;
              backBtn.textContent = isEn ? '↻ Try again' : '↻ Probar de nuevo';
            }
            if (hintText) hintText.hidden = true;
          }
        }

        brandTabs.forEach((tab) => {
          tab.addEventListener('click', () => {
            const nextBrand = tab.dataset.sandboxBrand;
            if (!nextBrand || !BRANDS[nextBrand]) return;
            state.brand = nextBrand;
            state.step = 1;
            state.service = BRANDS[nextBrand].services[0];
            renderSandbox();
          });
        });

        optBtns.forEach((btn) => {
          btn.addEventListener('click', () => {
            const idx = Number(btn.dataset.optIdx);
            const b = BRANDS[state.brand] || BRANDS.veralba;
            if (state.step === 1) {
              state.service = b.services[idx] || b.services[0];
              state.step = 2;
            } else if (state.step === 2) {
              state.slot = SLOTS[idx] || SLOTS[0];
              state.step = 3;
            }
            renderSandbox();
          });
        });

        backBtn?.addEventListener('click', () => {
          state.step = 1;
          renderSandbox();
        });

        openDemoLink?.addEventListener('click', () => {
          try { sessionStorage.setItem('anto-demo-origin', 'portafolio'); } catch {}
        });

        brandImg?.addEventListener('error', () => {
          previewBanner?.classList.add('is-img-error');
        });

        brandImg?.addEventListener('load', () => {
          previewBanner?.classList.remove('is-img-error');
        });

        renderSandbox();
      })();

      // Modal nativo de Ficha de Identidades Visuales (#identidades -> #identityDialog)
      (function () {
        const dialog = document.getElementById('identityDialog');
        const triggers = document.querySelectorAll('.bento-brand-trigger[data-identity-id]');
        if (!dialog || !triggers.length) return;

        const isEn = document.documentElement.lang === 'en';
        const prefix = isEn ? '/assets/identidades/' : 'assets/identidades/';
        const closeBtn = document.getElementById('closeIdentityBtn');
        const sectorEl = document.getElementById('identityDialogSector');
        const titleEl = document.getElementById('identityDialogTitle');
        const mediaWrap = document.getElementById('identityDialogMedia');
        const imgEl = document.getElementById('identityDialogImg');
        const summaryEl = document.getElementById('identityDialogSummary');
        const roleEl = document.getElementById('identityDialogRole');
        const toolsEl = document.getElementById('identityDialogTools');
        const listEl = document.getElementById('identityDialogList');
        const availabilityEl = document.getElementById('identityDialogAvailability');
        const extBtn = document.getElementById('identityDialogExtBtn');
        const extLabel = document.getElementById('identityDialogExtLabel');

        const IDENTITIES = {
          'raiz-ambar': {
            monogram: 'RA',
            file: 'raiz-ambar.webp',
            behance: 'https://www.behance.net/gallery/235693465/RAIZ-AMBAR',
            title: 'Raíz Ámbar',
            sector: isEn ? 'Natural honey' : 'Miel natural',
            alt: isEn
              ? 'Raíz Ámbar visual identity: natural honey mark and packaging system'
              : 'Identidad visual de Raíz Ámbar: marca de miel natural y aplicación en empaque',
            summary: isEn
              ? 'Brand identity system created as part of the UVM Puebla Business Incubator brand-systems project, translating artisanal honey positioning into clean packaging and digital assets.'
              : 'Sistema de identidad desarrollado dentro de el proyecto de sistemas de marca de la Incubadora de Negocios UVM Puebla, estructurado para etiquetado comercial y presencia digital.',
            role: isEn
              ? 'Visual identity, Illustrator brand guide & label system'
              : 'Identidad visual, manual normativo en Illustrator y sistema de etiqueta',
            tools: isEn
              ? 'Adobe Illustrator · UVM Incubator (-30% revision rounds)'
              : 'Adobe Illustrator · Incubadora UVM (-30 % rondas de corrección)',
            items: isEn
              ? [
                  'Primary symbol, wordmark, and positive/negative monochrome lockups.',
                  'Normative brand manual in Adobe Illustrator with clear space and minimum sizes.',
                  'Vector production files structured for jar labels and social media.'
                ]
              : [
                  'Versión principal, variantes en alto contraste positivo y negativo.',
                  'Manual normativo en Adobe Illustrator con retícula, márgenes de respeto y usos incorrectos.',
                  'Archivos vectoriales ordenados para etiqueta de envase y formatos digitales.'
                ]
          },
          'zona-negocios': {
            monogram: 'ZN',
            file: 'zona-negocios.webp',
            title: 'Zona Negocios',
            sector: isEn ? 'University vodcast' : 'Vodcast universitario',
            alt: isEn
              ? 'Zona Negocios visual identity: modular monogram and digital brand applications'
              : 'Identidad visual de Zona Negocios: monograma modular y aplicaciones digitales',
            summary: isEn
              ? 'Bold modular monogram designed for a university business vodcast within the UVM Puebla Business Incubator brand-systems project, built for instant legibility on small thumbnails and avatars.'
              : 'Monograma modular diseñado para un vodcast universitario dentro de el proyecto de sistemas de marca en la Incubadora UVM Puebla, pensado para lectura inmediata en miniaturas y avatares pequeños.',
            role: isEn
              ? 'Modular monogram, Illustrator brand guide & digital templates'
              : 'Monograma modular, manual normativo en Illustrator y aplicaciones digitales',
            tools: isEn
              ? 'Adobe Illustrator · UVM Incubator (-30% revision rounds)'
              : 'Adobe Illustrator · Incubadora UVM (-30 % rondas de corrección)',
            items: isEn
              ? [
                  'Compact square monogram built on a strict geometric grid.',
                  'Normative brand guide in Adobe Illustrator covering color codes and typography.',
                  'Ready-to-use vector masters for thumbnails, lower thirds, and social profiles.'
                ]
              : [
                  'Monograma compacto trazado sobre retícula geométrica para escalar sin perder legibilidad.',
                  'Manual normativo en Adobe Illustrator con paleta exacta, tipografía y reglas de aplicación.',
                  'Maestros vectoriales listos para portadas de episodio, avatares y redes.'
                ]
          },
          keoh: {
            monogram: 'KH',
            file: 'keoh.webp',
            title: 'KEOH',
            sector: isEn ? 'Dental clinic' : 'Consultorio dental',
            alt: isEn
              ? 'KEOH visual identity: clinical hexagon mark and product packaging'
              : 'Identidad visual de KEOH: símbolo clínico hexagonal y aplicación en envase',
            summary: isEn
              ? 'Clean clinical mark and packaging identity built within the UVM Puebla Business Incubator brand-systems project, prioritizing optical clarity on small hygiene containers and clinical signage.'
              : 'Identidad clínica limpia construida dentro de el proyecto de sistemas de marca en la Incubadora UVM Puebla, priorizando claridad óptica en envases pequeños y señalética de consultorio.',
            role: isEn
              ? 'Clinical mark, Illustrator brand guide & product application'
              : 'Símbolo clínico, manual normativo en Illustrator y aplicación en producto',
            tools: isEn
              ? 'Adobe Illustrator · UVM Incubator (-30% revision rounds)'
              : 'Adobe Illustrator · Incubadora UVM (-30 % rondas de corrección)',
            items: isEn
              ? [
                  'Hexagonal clinical symbol paired with clean geometric typography.',
                  'Normative brand manual in Adobe Illustrator with monochrome safety variants.',
                  'Clean vector deliverables prepared for product bottles and clinical touchpoints.'
                ]
              : [
                  'Símbolo clínico hexagonal con tipografía geométrica de alta legibilidad.',
                  'Manual normativo en Adobe Illustrator con versiones monocromáticas de alto contraste.',
                  'Archivos vectoriales limpios listos para envases de producto y comunicación clínica.'
                ]
          },
          edenza: {
            monogram: 'ED',
            file: 'edenza.webp',
            behance: 'https://www.behance.net/gallery/233901949/EDENZA',
            title: 'Edenza',
            sector: isEn ? 'Natural cosmetics' : 'Cosmética natural',
            alt: isEn
              ? 'Edenza visual identity: botanical mark and natural cosmetics box packaging'
              : 'Identidad visual de Edenza: marca botánica y línea de empaque cosmético',
            summary: isEn
              ? 'Botanical visual identity standardized within the UVM Puebla Business Incubator brand-systems project, balancing editorial warmth with strict packaging hierarchy for natural skincare boxes.'
              : 'Identidad botánica estandarizada dentro del proyecto de sistemas de marca de la Incubadora UVM Puebla, equilibrando sobriedad editorial y jerarquía clara para empaque de cosmética natural.',
            role: isEn
              ? 'Botanical identity, Illustrator brand guide & packaging line'
              : 'Identidad botánica, manual normativo en Illustrator y línea de empaque',
            tools: isEn
              ? 'Adobe Illustrator · UVM Incubator (-30% revision rounds)'
              : 'Adobe Illustrator · Incubadora UVM (-30 % rondas de corrección)',
            items: isEn
              ? [
                  'Botanical emblem and editorial wordmark with controlled proportions.',
                  'Normative brand manual in Adobe Illustrator documenting color, spacing, and misuse rules.',
                  'Print- and digital-ready vector system for botanical oil packaging.'
                ]
              : [
                  'Emblema botánico y logotipo editorial con proporciones controladas.',
                  'Manual normativo en Adobe Illustrator con códigos de color, área de respeto y usos incorrectos.',
                  'Sistema vectorial ordenado para cajas de producto y piezas digitales.'
                ]
          },
          belliora: {
            monogram: 'BL',
            file: 'belliora.webp',
            behance: 'https://www.behance.net/gallery/224766141/BELLIORA',
            title: 'Belliora',
            sector: isEn ? 'Handmade candles' : 'Velas artesanales',
            alt: isEn
              ? 'Belliora visual identity: editorial wordmark with integrated droplet inside the letter O'
              : 'Identidad visual de Belliora: logotipo editorial con gota integrada en la letra O',
            summary: isEn
              ? 'Brand for a handmade candle business run by an entrepreneur, built as an editorial serif wordmark with a droplet integrated inside the letter O, part of the UVM Puebla Incubator work.'
              : 'Marca de velas hechas a mano por una emprendedora: logotipo editorial con una gota integrada en la letra O, desarrollado dentro del trabajo con la Incubadora UVM Puebla.',
            role: isEn
              ? 'Editorial wordmark & Illustrator brand guidelines'
              : 'Logotipo editorial y manual normativo en Illustrator',
            tools: isEn
              ? 'Adobe Illustrator · UVM Puebla Incubator'
              : 'Adobe Illustrator · Incubadora UVM Puebla',
            items: isEn
              ? [
                  'Refined serif wordmark with custom geometric droplet integration.',
                  'Monochrome high-contrast lockups for dark and light backgrounds.',
                  'Normative guide in Adobe Illustrator with clear space and sizing rules.'
                ]
              : [
                  'Logotipo serif personalizado con integración geométrica de la gota.',
                  'Versiones monocromáticas en alto contraste para fondos claros y oscuros.',
                  'Manual normativo en Adobe Illustrator con área de respeto y tamaños mínimos.'
                ]
          },
          'casa-de-todos': {
            monogram: 'CT',
            file: 'casa-de-todos.webp',
            behance: 'https://www.behance.net/gallery/228680197/La-Casa-de-Todos',
            title: 'Casa de Todos',
            sector: isEn ? 'Geriatric care home' : 'Hogar geriátrico',
            alt: isEn
              ? 'Casa de Todos visual identity: geometric symbol combining people, home, and heart'
              : 'Identidad visual de Casa de Todos: símbolo geométrico que une figuras humanas, hogar y corazón',
            summary: isEn
              ? 'Identity for a geriatric home offering physiotherapy for older adults: two human figures, a home form, and a heart in one compact mark, part of the UVM Puebla Incubator work.'
              : 'Identidad de un hogar geriátrico con fisioterapia para adultos mayores: dos figuras humanas, la forma de un hogar y un corazón en un símbolo compacto, desarrollado dentro del trabajo con la Incubadora UVM Puebla.',
            role: isEn
              ? 'Geometric symbol & Illustrator brand guidelines'
              : 'Símbolo geométrico y manual normativo en Illustrator',
            tools: isEn
              ? 'Adobe Illustrator · UVM Puebla Incubator'
              : 'Adobe Illustrator · Incubadora UVM Puebla',
            items: isEn
              ? [
                  'Modular geometric symbol constructed for clean scaling from favicons to signage.',
                  'Color palette and monochrome positive/negative safety variants.',
                  'Vector production files organized in Adobe Illustrator.'
                ]
              : [
                  'Símbolo geométrico modular escalable desde avatar digital hasta señalética.',
                  'Paleta de color y variantes monocromáticas en positivo y negativo.',
                  'Archivos vectoriales listos para uso digital e impreso.'
                ]
          }
        };

        // Respaldo limpio para la portada manual 2:1 de Caso 01 (anto-sistema-portada.webp)
        const coverFrame = document.getElementById('antoCoverFrame');
        const coverImg = coverFrame?.querySelector('.bento-hero-cover');
        if (coverFrame && coverImg) {
          const markCoverBroken = () => coverFrame.classList.add('is-img-broken');
          const clearCoverBroken = () => coverFrame.classList.remove('is-img-broken');
          coverImg.addEventListener('error', markCoverBroken);
          coverImg.addEventListener('load', clearCoverBroken);
          if (coverImg.complete && coverImg.naturalWidth === 0) markCoverBroken();
        }

        // Fallback elegante si alguna imagen en assets/identidades/ todavía no ha sido subida
        document.querySelectorAll('.bento-media img').forEach((cardImg) => {
          const box = cardImg.closest('.bento-media');
          if (!box) return;
          const markBroken = () => box.classList.add('is-img-broken');
          const clearBroken = () => box.classList.remove('is-img-broken');
          cardImg.addEventListener('error', markBroken);
          cardImg.addEventListener('load', clearBroken);
          if (cardImg.complete && cardImg.naturalWidth === 0) markBroken();
        });

        let lastTrigger = null;

        if (imgEl && mediaWrap) {
          imgEl.addEventListener('error', () => mediaWrap.classList.add('is-img-broken'));
          imgEl.addEventListener('load', () => mediaWrap.classList.remove('is-img-broken'));
        }

        function openIdentity(id, triggerEl) {
          const data = IDENTITIES[id];
          if (!data) return;
          lastTrigger = triggerEl || null;

          if (sectorEl) sectorEl.textContent = data.sector;
          if (titleEl) titleEl.textContent = data.title;
          if (summaryEl) summaryEl.textContent = data.summary;
          if (roleEl) roleEl.textContent = data.role;
          if (toolsEl) toolsEl.textContent = data.tools;

          if (mediaWrap) {
            mediaWrap.classList.remove('is-img-broken');
            mediaWrap.setAttribute('data-monogram', data.monogram);
            mediaWrap.setAttribute('data-ratio', (id === 'keoh' || id === 'edenza') ? 'wide' : 'square');
          }
          if (imgEl) {
            imgEl.setAttribute('alt', data.alt);
            imgEl.setAttribute('src', `${prefix}${data.file}`);
          }

          if (listEl) {
            listEl.replaceChildren();
            data.items.forEach((text) => {
              const li = document.createElement('li');
              li.textContent = text;
              listEl.appendChild(li);
            });
          }

          if (extBtn && extLabel) {
            if (data.behance) {
              extBtn.setAttribute('href', data.behance);
              extBtn.setAttribute('target', '_blank');
              extBtn.setAttribute('rel', 'noopener noreferrer');
              extBtn.setAttribute('aria-label', isEn
                ? `View ${data.title} on Behance (opens in a new tab)`
                : `Ver ${data.title} en Behance (abre en una pestaña nueva)`);
              extLabel.textContent = isEn ? 'View on Behance ↗' : 'Ver en Behance ↗';
              if (availabilityEl) availabilityEl.hidden = true;
            } else {
              const subject = encodeURIComponent(isEn
                ? `Brand sample request — ${data.title}`
                : `Solicitud de muestra — ${data.title}`);
              extBtn.setAttribute('href', `mailto:hola@antoniotoxqui.com?subject=${subject}`);
              extBtn.removeAttribute('target');
              extBtn.removeAttribute('rel');
              extBtn.setAttribute('aria-label', isEn
                ? `Request ${data.title} brand sample by email`
                : `Pedir muestra de ${data.title} por correo`);
              extLabel.textContent = isEn ? 'Request PDF by email' : 'Pedir muestra por correo';
              if (availabilityEl) {
                availabilityEl.textContent = isEn
                  ? 'No public Behance board yet — PDF sample available upon request.'
                  : 'Sin lámina pública en Behance — muestra PDF disponible por correo.';
                availabilityEl.hidden = false;
              }
            }
          }

          dialog.showModal();
          closeBtn?.focus();
        }

        const preloaded = new Set();
        function preloadIdentity(id) {
          const data = IDENTITIES[id];
          if (!data || preloaded.has(id)) return;
          preloaded.add(id);
          const pre = new Image();
          pre.src = `${prefix}${data.file}`;
        }

        triggers.forEach((btn) => {
          btn.addEventListener('pointerenter', () => preloadIdentity(btn.dataset.identityId), { passive: true });
          btn.addEventListener('focus', () => preloadIdentity(btn.dataset.identityId));
          btn.addEventListener('click', () => {
            openIdentity(btn.dataset.identityId, btn);
          });
        });

        closeBtn?.addEventListener('click', () => dialog.close());
        dialog.addEventListener('click', (e) => {
          if (e.target === dialog) dialog.close();
        });
        dialog.addEventListener('close', () => {
          if (lastTrigger && typeof lastTrigger.focus === 'function') {
            lastTrigger.focus();
          }
        });
      })();

      // Modal nativo de Aviso de Privacidad
      (function () {
        const openBtn = document.getElementById('openPrivacyBtn');
        const closeBtn = document.getElementById('closePrivacyBtn');
        const dialog = document.getElementById('privacyDialog');
        if (!openBtn || !dialog) return;

        openBtn.addEventListener('click', () => {
          dialog.showModal();
          closeBtn?.focus();
        });
        closeBtn?.addEventListener('click', () => dialog.close());
        dialog.addEventListener('click', (e) => {
          if (e.target === dialog) dialog.close();
        });
        dialog.addEventListener('close', () => openBtn.focus());
      })();

      window.antoUI?.hydrateWhatsApp();
    })();

