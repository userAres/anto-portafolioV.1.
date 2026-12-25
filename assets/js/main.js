(function () {
      'use strict';

      // 1. Selector Modo Oscuro OLED / Modo Día Mineral integrado en Nav Bar + scroll chrome
      const htmlEl = document.documentElement;
      const themeCheckbox = document.getElementById('themeCheckbox');
      const themeToggleBtn = document.getElementById('themeToggleBtn');
      const siteHeader = document.querySelector('.site-header');
      const mobileMenuToggle = document.getElementById('mobileMenuToggle');
      const mobileNavMenu = document.getElementById('mobileNavMenu');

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
          title: nextTheme === 'dark' ? 'Modo Oscuro OLED' : 'Modo Día Mineral',
          description: 'Preferencia visual guardada en este navegador.',
          variant: 'info',
          duration: 2400
        });
      }

      themeCheckbox?.addEventListener('change', toggleThemeWithToast);
      themeToggleBtn?.addEventListener('click', toggleThemeWithToast);

      // Material translúcido con elevación sutil solo al hacer scroll (sin borde duro en reposo)
      if (siteHeader) {
        const syncHeaderScroll = () => {
          siteHeader.classList.toggle('is-scrolled', window.scrollY > 12);
        };
        syncHeaderScroll();
        window.addEventListener('scroll', syncHeaderScroll, { passive: true });
      }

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
        const satRef = document.getElementById('antoOrbSat');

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

          if (satRef && !still) {
            const angle = (time * 0.55) % Math.PI;
            const satX = CX + Math.cos(angle) * 92;
            const satY = CY + Math.sin(angle) * 26;
            satRef.setAttribute('cx', satX.toFixed(2));
            satRef.setAttribute('cy', satY.toFixed(2));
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
        const lineSpeeds = [-18, 14, -12];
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

      // 2. Menú de Navegación Móvil y Accesibilidad ARIA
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

      // 3. Navegación activa estilo @kobra/tabs (píldora deslizante + IntersectionObserver)
      const desktopNavList = document.getElementById('desktopNavLinks');
      const navLinks = document.querySelectorAll('#desktopNavLinks a');
      const observedSections = document.querySelectorAll('section[id], footer[id]');
      let navIndicator = null;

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
        const activeLink = desktopNavList?.querySelector('a[aria-current="page"]') || navLinks[0];
        if (activeLink) moveNavIndicator(activeLink);
      }

      function setActiveNavById(id) {
        let matched = null;
        navLinks.forEach((link) => {
          if (link.getAttribute('href') === `#${id}`) {
            link.setAttribute('aria-current', 'page');
            matched = link;
          } else {
            link.removeAttribute('aria-current');
          }
        });
        if (matched) moveNavIndicator(matched);
      }

      if (navLinks.length) {
        navLinks[0].setAttribute('aria-current', 'page');
        navLinks.forEach((link) => {
          link.addEventListener('pointerenter', () => moveNavIndicator(link));
          link.addEventListener('focus', () => moveNavIndicator(link));
          link.addEventListener('click', () => {
            const hashId = link.getAttribute('href')?.replace('#', '');
            if (hashId) setActiveNavById(hashId);
          });
        });

        desktopNavList?.addEventListener('pointerleave', syncActiveNavIndicator);
        window.addEventListener('resize', syncActiveNavIndicator, { passive: true });
        if (document.fonts?.ready) {
          document.fonts.ready.then(syncActiveNavIndicator);
        }
        window.requestAnimationFrame(syncActiveNavIndicator);
      }

      if ('IntersectionObserver' in window && navLinks.length && observedSections.length) {
        const sectionObserver = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const id = entry.target.getAttribute('id');
            if (id) setActiveNavById(id);
          });
        }, { threshold: 0, rootMargin: '-20% 0px -60% 0px' });

        observedSections.forEach((section) => sectionObserver.observe(section));
      }

      // 4. Galería Interactiva y Filtros con conteo real y dots de paginación en móvil
      const filterButtons = document.querySelectorAll('.filter-pill');
      const galleryItems = document.querySelectorAll('.gallery-item');
      const galleryFilterStatus = document.getElementById('galleryFilterStatus');
      const editorialGallery = document.getElementById('editorialGallery');
      const galleryPagination = document.getElementById('galleryPagination');
      const totalFeatured = galleryItems.length;
      let dotObserver = null;

      const getVisibleGalleryItems = () => [...galleryItems].filter((item) => !item.classList.contains('is-hidden'));

      function renderGalleryDots() {
        if (!galleryPagination || !editorialGallery) return;
        dotObserver?.disconnect();
        dotObserver = null;

        const visibleItems = getVisibleGalleryItems();
        galleryPagination.replaceChildren();

        visibleItems.forEach((item, index) => {
          const dot = document.createElement('button');
          dot.type = 'button';
          dot.className = 'gallery-dot';
          dot.setAttribute('aria-label', `Ir a fotografía ${index + 1}`);
          dot.setAttribute('aria-current', index === 0 ? 'true' : 'false');
          dot.addEventListener('click', () => {
            item.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
          });
          galleryPagination.append(dot);
        });

        if ('IntersectionObserver' in window && window.matchMedia('(max-width: 767px)').matches) {
          dotObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                const activeIndex = visibleItems.indexOf(entry.target);
                galleryPagination.querySelectorAll('.gallery-dot').forEach((dot, idx) => {
                  dot.setAttribute('aria-current', idx === activeIndex ? 'true' : 'false');
                });
              }
            });
          }, { root: editorialGallery, threshold: 0.6 });

          visibleItems.forEach((item) => dotObserver.observe(item));
        }
      }

      filterButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
          const selected = btn.getAttribute('data-filter') || 'all';

          filterButtons.forEach((b) => b.setAttribute('aria-pressed', 'false'));
          btn.setAttribute('aria-pressed', 'true');

          galleryItems.forEach((item) => {
            const category = item.getAttribute('data-category');
            const shouldShow = (selected === 'all' || category === selected);
            item.classList.toggle('is-hidden', !shouldShow);
          });

          const visibleCount = getVisibleGalleryItems().length;
          if (editorialGallery) {
            editorialGallery.setAttribute('data-filter', selected);
            editorialGallery.dataset.count = String(visibleCount);
            editorialGallery.scrollTo({ left: 0, behavior: 'smooth' });
          }
          if (galleryFilterStatus) {
            galleryFilterStatus.textContent = selected === 'all'
              ? `Mostrando: ${visibleCount} de ${totalFeatured} destacadas (+150 en archivo)`
              : `Mostrando: ${visibleCount} de ${totalFeatured} destacadas`;
          }

          renderGalleryDots();
        });
      });

      renderGalleryDots();

      // 5. Visor Lightbox (<dialog>) con navegación por teclado y swipe táctil
      const lightbox = document.getElementById('galleryLightbox');
      const lightboxImage = document.getElementById('lightboxImage');
      const lightboxMeta = document.getElementById('lightboxMeta');
      const lightboxClose = document.getElementById('lightboxClose');
      const lightboxPrev = document.getElementById('lightboxPrev');
      const lightboxNext = document.getElementById('lightboxNext');
      let lightboxIndex = 0;
      let touchStartX = 0;
      let lastFocusedElement = null;

      function showLightboxImage(index) {
        if (!lightboxImage || !lightboxMeta) return;
        const visibleItems = getVisibleGalleryItems();
        if (!visibleItems.length) return;
        lightboxIndex = (index + visibleItems.length) % visibleItems.length;

        const button = visibleItems[lightboxIndex].querySelector('.gallery-open');
        const img = button?.querySelector('img');
        if (!button || !img) return;

        lightboxImage.src = img.currentSrc || img.src;
        lightboxImage.alt = img.alt || 'Fotografía comercial';

        const title = button.dataset.title || '';
        const exif = button.dataset.exif || '';
        const currentNum = lightboxIndex + 1;
        const totalNum = visibleItems.length;

        const strong = document.createElement('strong');
        strong.textContent = `${title} (${currentNum}/${totalNum})`;
        const span = document.createElement('span');
        span.textContent = exif;
        lightboxMeta.replaceChildren(strong, span);

        const counter = document.getElementById('lightboxCounter');
        if (counter) counter.textContent = `${currentNum} / ${totalNum}`;
      }

      if (lightbox && lightboxClose && lightboxPrev && lightboxNext) {
        document.querySelectorAll('.gallery-open').forEach((button) => {
          button.addEventListener('click', () => {
            const visibleItems = getVisibleGalleryItems();
            lightboxIndex = visibleItems.indexOf(button.closest('.gallery-item'));
            lastFocusedElement = button;
            showLightboxImage(lightboxIndex);
            lightbox.showModal();
            const activeCursor = document.getElementById('antoCursor');
            if (activeCursor) {
              lightbox.appendChild(activeCursor);
              activeCursor.classList.remove('is-gallery', 'is-hovering', 'is-lightbox-pill', 'is-lightbox-arrow');
              activeCursor.classList.add('is-lightbox', 'is-visible');
            }
            lightboxClose.focus();
          });
        });

        function closeLightbox() {
          if (lightbox.open) lightbox.close();
        }

        lightbox.addEventListener('close', () => {
          const activeCursor = document.getElementById('antoCursor');
          if (activeCursor) {
            document.body.appendChild(activeCursor);
            activeCursor.classList.remove('is-lightbox', 'is-lightbox-pill', 'is-lightbox-arrow', 'is-gallery', 'is-hovering');
            const cursorLbl = activeCursor.querySelector('.anto-cursor-label');
            if (cursorLbl) cursorLbl.textContent = 'Ver';
          }
          lastFocusedElement?.focus();
        });

        lightboxClose.addEventListener('click', closeLightbox);
        lightboxPrev.addEventListener('click', () => showLightboxImage(lightboxIndex - 1));
        lightboxNext.addEventListener('click', () => showLightboxImage(lightboxIndex + 1));
        document.getElementById('lightboxPrevMobile')?.addEventListener('click', () => showLightboxImage(lightboxIndex - 1));
        document.getElementById('lightboxNextMobile')?.addEventListener('click', () => showLightboxImage(lightboxIndex + 1));

        lightbox.addEventListener('click', (event) => {
          if (event.target === lightbox) closeLightbox();
        });

        lightbox.addEventListener('touchstart', (event) => {
          touchStartX = event.changedTouches[0].clientX;
        }, { passive: true });

        lightbox.addEventListener('touchend', (event) => {
          const deltaX = event.changedTouches[0].clientX - touchStartX;
          if (Math.abs(deltaX) > 44) {
            showLightboxImage(lightboxIndex + (deltaX < 0 ? 1 : -1));
          }
        }, { passive: true });

        document.addEventListener('keydown', (event) => {
          if (!lightbox.open) return;
          if (event.key === 'ArrowLeft') showLightboxImage(lightboxIndex - 1);
          if (event.key === 'ArrowRight') showLightboxImage(lightboxIndex + 1);
        });
      }

      // 6. Sistema de Notificaciones Toast Premium (estilo @kobra/toast: apilable, pausa en hover, swipe)
      const toasterEl = document.getElementById('antoToaster');
      const MAX_TOASTS = 3;

      function showToast({ title, description = '', variant = 'info', duration = 3500 }) {
        if (!toasterEl) return;

        while (toasterEl.children.length >= MAX_TOASTS) {
          toasterEl.firstElementChild?.remove();
        }

        const toast = document.createElement('div');
        toast.className = 'anto-toast';
        toast.dataset.variant = variant;
        toast.setAttribute('role', 'status');
        toast.style.setProperty('--toast-duration', `${duration}ms`);

        const createSvg = (paths, extraCircle) => {
          const ns = 'http://www.w3.org/2000/svg';
          const svg = document.createElementNS(ns, 'svg');
          svg.setAttribute('class', 'icon icon-xs');
          svg.setAttribute('viewBox', '0 0 24 24');
          svg.setAttribute('aria-hidden', 'true');
          if (extraCircle) {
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

        const iconWrap = document.createElement('span');
        iconWrap.className = 'anto-toast-icon';
        iconWrap.appendChild(
          variant === 'success'
            ? createSvg(['M5 13l4 4L19 7'], false)
            : createSvg(['M12 8v4', 'M12 16h.01'], true)
        );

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
        closeBtn.appendChild(createSvg(['M18 6L6 18', 'M6 6l12 12'], false));

        const progress = document.createElement('span');
        progress.className = 'anto-toast-progress';
        progress.setAttribute('aria-hidden', 'true');

        toast.append(iconWrap, body, closeBtn, progress);
        toasterEl.appendChild(toast);

        window.requestAnimationFrame(() => toast.classList.add('is-open'));

        let remaining = duration;
        let startedAt = Date.now();
        let timerId = null;
        let dismissed = false;

        const dismiss = () => {
          if (dismissed) return;
          dismissed = true;
          window.clearTimeout(timerId);
          toast.classList.remove('is-open');
          toast.classList.add('is-closing');
          window.setTimeout(() => toast.remove(), 240);
        };

        const startTimer = () => {
          startedAt = Date.now();
          timerId = window.setTimeout(dismiss, remaining);
        };

        const pauseTimer = () => {
          window.clearTimeout(timerId);
          remaining = Math.max(400, remaining - (Date.now() - startedAt));
        };

        startTimer();

        closeBtn.addEventListener('click', dismiss);
        toast.addEventListener('mouseenter', pauseTimer);
        toast.addEventListener('mouseleave', startTimer);
        toast.addEventListener('focusin', pauseTimer);
        toast.addEventListener('focusout', startTimer);

        // Swipe horizontal para descartar en táctil
        let swipeStartX = 0;
        toast.addEventListener('touchstart', (e) => {
          swipeStartX = e.changedTouches[0].clientX;
          pauseTimer();
        }, { passive: true });

        toast.addEventListener('touchend', (e) => {
          const dx = e.changedTouches[0].clientX - swipeStartX;
          if (Math.abs(dx) > 56) {
            toast.style.transform = `translate3d(${dx > 0 ? 120 : -120}px, 0, 0)`;
            dismiss();
          } else {
            startTimer();
          }
        }, { passive: true });
      }

      window.antoToast = showToast;

      // Copiado de Correo con Morphing CopyIcon + Toast
      const copyBtn = document.getElementById('copyEmailBtn');
      const copyStatus = document.getElementById('copyStatus');
      let resetTimer;

      if (copyBtn && copyStatus) {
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
            copyStatus.textContent = '✓ ¡Correo copiado!';
            showToast({
              title: 'Correo copiado',
              description: `${email} listo en tu portapapeles.`,
              variant: 'success',
              duration: 3500
            });
          } catch {
            copyStatus.textContent = email;
            showToast({
              title: 'Contacto directo',
              description: `Escribe a ${email}`,
              variant: 'info',
              duration: 4000
            });
          }

          resetTimer = window.setTimeout(() => {
            copyBtn.classList.remove('is-copied');
            copyStatus.textContent = email;
          }, 3000);
        });
      }

      // 7. Capa de Luz Spotlight Interactivo (Entrada/Salida y 60 FPS)
      (function () {
        const heroSection = document.getElementById('metodo');
        const spotlight = document.getElementById('heroSpotlight');
        if (!heroSection || !spotlight) return;

        const isTouchOrReduced = window.matchMedia('(max-width: 767px), (prefers-reduced-motion: reduce)').matches;
        if (isTouchOrReduced) return;

        let ticking = false;

        heroSection.addEventListener('mousemove', (e) => {
          if (!ticking) {
            window.requestAnimationFrame(() => {
              const rect = heroSection.getBoundingClientRect();
              spotlight.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
              spotlight.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
              ticking = false;
            });
            ticking = true;
          }
        }, { passive: true });

        heroSection.addEventListener('mouseenter', () => {
          spotlight.style.opacity = '1';
        });

        heroSection.addEventListener('mouseleave', () => {
          spotlight.style.opacity = '0';
        });
      })();

      // 8. Cursor Editorial ANTO estilo Apple (Solo escritorio con mouse, puntero único 60fps)
      (function () {
        const finePointerMQ = window.matchMedia('(hover: hover) and (pointer: fine)');
        const reducedMotionMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
        if (!finePointerMQ.matches || reducedMotionMQ.matches || !document.body) return;

        document.getElementById('antoCursor')?.remove();

        const cursor = document.createElement('div');
        cursor.id = 'antoCursor';
        cursor.className = 'anto-cursor';
        cursor.setAttribute('aria-hidden', 'true');

        const label = document.createElement('span');
        label.className = 'anto-cursor-label';
        label.textContent = 'Ver';
        cursor.appendChild(label);

        document.body.appendChild(cursor);

        let targetX = -100, targetY = -100;
        let currentX = -100, currentY = -100;
        let isPressed = false;
        let rafId = null;

        function render() {
          if (currentX === -100) {
            currentX = targetX;
            currentY = targetY;
          } else {
            currentX += (targetX - currentX) * 0.34;
            currentY += (targetY - currentY) * 0.34;
          }

          const pressScale = isPressed ? 0.84 : 1;
          cursor.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%) scale(${pressScale})`;

          if (Math.abs(targetX - currentX) > 0.1 || Math.abs(targetY - currentY) > 0.1) {
            rafId = window.requestAnimationFrame(render);
          } else {
            rafId = null;
          }
        }

        function scheduleRender() {
          if (!rafId) rafId = window.requestAnimationFrame(render);
        }

        function handleMove(e) {
          if (e.type === 'pointermove' && e.pointerType !== 'mouse') return;
          if (reducedMotionMQ.matches) return;
          targetX = e.clientX;
          targetY = e.clientY;
          document.documentElement.classList.add('has-anto-cursor');
          cursor.classList.add('is-visible');
          scheduleRender();
        }

        document.addEventListener('pointermove', handleMove, { passive: true });
        document.addEventListener('mousemove', handleMove, { passive: true });

        document.addEventListener('pointerdown', (e) => {
          if (e.pointerType !== 'mouse') return;
          isPressed = true;
          scheduleRender();
        }, { passive: true });

        document.addEventListener('pointerup', (e) => {
          if (e.pointerType !== 'mouse') return;
          isPressed = false;
          scheduleRender();
        }, { passive: true });

        document.addEventListener('mouseleave', () => {
          isPressed = false;
          cursor.classList.remove('is-visible', 'is-hovering', 'is-gallery');
          document.documentElement.classList.remove('has-anto-cursor');
        });

        reducedMotionMQ.addEventListener?.('change', (e) => {
          if (e.matches) {
            document.documentElement.classList.remove('has-anto-cursor');
            cursor.classList.remove('is-visible');
          }
        });

        const gallerySelector = '.gallery-open';
        const interactiveSelector = 'a, button, summary, .anto-switch-label';

        document.addEventListener('pointerover', (e) => {
          if (e.pointerType !== 'mouse') return;
          const target = e.target instanceof Element ? e.target : null;
          if (!target) return;

          if (cursor.classList.contains('is-lightbox')) {
            if (target.closest('#lightboxClose') || target === document.getElementById('galleryLightbox')) {
              cursor.classList.remove('is-lightbox-arrow', 'is-hovering');
              cursor.classList.add('is-lightbox-pill');
              label.textContent = 'Cerrar';
            } else if (target.closest('#lightboxPrev, #lightboxPrevMobile')) {
              cursor.classList.remove('is-lightbox-pill', 'is-hovering');
              cursor.classList.add('is-lightbox-arrow');
              label.textContent = '←';
            } else if (target.closest('#lightboxNext, #lightboxNextMobile')) {
              cursor.classList.remove('is-lightbox-pill', 'is-hovering');
              cursor.classList.add('is-lightbox-arrow');
              label.textContent = '→';
            } else {
              cursor.classList.remove('is-lightbox-pill', 'is-lightbox-arrow', 'is-hovering');
              label.textContent = 'Ver';
            }
            return;
          }

          if (target.closest(gallerySelector)) {
            cursor.classList.remove('is-hovering');
            cursor.classList.add('is-gallery');
            label.textContent = 'Ver';
          } else if (target.closest(interactiveSelector)) {
            cursor.classList.remove('is-gallery');
            cursor.classList.add('is-hovering');
          } else {
            cursor.classList.remove('is-gallery', 'is-hovering');
          }
        });

        document.addEventListener('pointerout', (e) => {
          if (e.pointerType !== 'mouse') return;
          const nextTarget = e.relatedTarget instanceof Element ? e.relatedTarget : null;

          if (!nextTarget || !nextTarget.closest(gallerySelector)) {
            cursor.classList.remove('is-gallery');
          }
          if (!nextTarget || !nextTarget.closest(interactiveSelector)) {
            cursor.classList.remove('is-hovering');
          }
        });
      })();

      // 9. Micro-interacción GSAP ligera en Hero (render inmediato sin ocultar contenido al cargar)
      if (typeof gsap !== 'undefined') {
        const mm = gsap.matchMedia();

        mm.add({
          reduceMotion: '(prefers-reduced-motion: reduce)',
          isDesktopFine: '(hover: hover) and (pointer: fine)'
        }, (context) => {
          const { reduceMotion, isDesktopFine } = context.conditions;
          if (reduceMotion || !isDesktopFine) return;

          // Seguimiento sutil de .hero-aura dentro de .hero (máx. ±24px)
          const heroSection = document.getElementById('metodo');
          const heroAura = document.querySelector('.hero-aura');
          if (heroSection && heroAura) {
            heroAura.style.animation = 'none';
            gsap.set(heroAura, { xPercent: -50, yPercent: -50 });

            const auraX = gsap.quickTo(heroAura, 'x', { duration: 0.9, ease: 'power3.out' });
            const auraY = gsap.quickTo(heroAura, 'y', { duration: 0.9, ease: 'power3.out' });
            const maxShift = 24;

            const onHeroMove = (e) => {
              const rect = heroSection.getBoundingClientRect();
              if (!rect.width || !rect.height) return;
              const normX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
              const normY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
              auraX(gsap.utils.clamp(-maxShift, maxShift, normX * maxShift));
              auraY(gsap.utils.clamp(-maxShift, maxShift, normY * maxShift));
            };

            const onHeroLeave = () => {
              auraX(0);
              auraY(0);
            };

            heroSection.addEventListener('pointermove', onHeroMove, { passive: true });
            heroSection.addEventListener('pointerleave', onHeroLeave, { passive: true });

            return () => {
              heroSection.removeEventListener('pointermove', onHeroMove);
              heroSection.removeEventListener('pointerleave', onHeroLeave);
            };
          }
        });

        // D. Efecto magnético táctil en enlaces y botón del Nav Bar (solo escritorio)
        mm.add('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
          const cleanups = [];
          const magneticTargets = document.querySelectorAll('#desktopNavLinks a, .site-header .header-cta');

          magneticTargets.forEach((el) => {
            const isCta = el.classList.contains('header-cta');
            const maxOffset = isCta ? 6 : 4;
            el.style.transitionProperty = 'background-color, color, border-color, box-shadow';

            const moveX = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3.out' });
            const moveY = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3.out' });
            const scaleTo = isCta ? gsap.quickTo(el, 'scale', { duration: 0.25, ease: 'power3.out' }) : null;

            const onMove = (e) => {
              const rect = el.getBoundingClientRect();
              if (!rect.width || !rect.height) return;
              const relX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
              const relY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
              moveX(gsap.utils.clamp(-maxOffset, maxOffset, relX * maxOffset));
              moveY(gsap.utils.clamp(-maxOffset, maxOffset, relY * maxOffset));
            };

            const onEnter = () => {
              if (scaleTo) scaleTo(1.03);
            };

            const onLeave = () => {
              moveX(0);
              moveY(0);
              if (scaleTo) scaleTo(1);
            };

            const onDown = () => {
              if (scaleTo) scaleTo(0.97);
            };

            const onUp = () => {
              if (scaleTo) scaleTo(1.03);
            };

            el.addEventListener('pointermove', onMove, { passive: true });
            el.addEventListener('pointerenter', onEnter);
            el.addEventListener('pointerleave', onLeave);
            if (isCta) {
              el.addEventListener('pointerdown', onDown);
              el.addEventListener('pointerup', onUp);
            }

            cleanups.push(() => {
              el.removeEventListener('pointermove', onMove);
              el.removeEventListener('pointerenter', onEnter);
              el.removeEventListener('pointerleave', onLeave);
              if (isCta) {
                el.removeEventListener('pointerdown', onDown);
                el.removeEventListener('pointerup', onUp);
              }
            });
          });

          return () => {
            cleanups.forEach((fn) => fn());
          };
        });
      }

      // 10. Mini-Prototipo Interactivo del Caso 2 (Opción A + B, cero innerHTML)
      (function () {
        const sandbox = document.getElementById('uxSandbox');
        if (!sandbox) return;

        const BRANDS = {
          veralba: {
            name: 'Clínica Dental Veralba',
            shortName: 'Veralba',
            sub: 'Mineral-salvia · Angelópolis, Puebla',
            img: 'demos/assets/veralba-hero.jpg',
            alt: 'Vista previa de Clínica Dental Veralba',
            href: 'demos/dental-veralba.html?from=portafolio',
            services: ['Valoración', 'Endodoncia', 'Limpieza']
          },
          mova: {
            name: 'Mova · Fisioterapia Clínica',
            shortName: 'Mova',
            sub: 'Arquitectónico oscuro · Col. La Paz, Puebla',
            img: 'demos/assets/mova-hero.jpg',
            alt: 'Vista previa de Mova Fisioterapia Clínica',
            href: 'demos/mova-fisioterapia.html?from=portafolio',
            services: ['Espalda / ciática', 'Postoperatorio', 'Lesión deportiva']
          }
        };

        const SLOTS = ['Mar · 10:00 h', 'Jue · 16:00 h', 'Sáb · 11:00 h'];

        const brandTabs = sandbox.querySelectorAll('[data-sandbox-brand]');
        const stepText = document.getElementById('uxStepText');
        const segs = sandbox.querySelectorAll('[data-seg]');
        const brandImg = document.getElementById('uxBrandImg');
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
          service: 'Valoración',
          slot: 'Mar · 10:00 h'
        };

        function renderSandbox() {
          const b = BRANDS[state.brand] || BRANDS.veralba;
          sandbox.dataset.brand = state.brand;

          brandTabs.forEach((tab) => {
            tab.setAttribute('aria-pressed', String(tab.dataset.sandboxBrand === state.brand));
          });

          if (brandImg) {
            brandImg.src = b.img;
            brandImg.alt = b.alt;
          }
          if (brandName) brandName.textContent = b.name;
          if (brandSub) brandSub.textContent = b.sub;
          if (openDemoLink) {
            openDemoLink.href = b.href;
            openDemoLink.setAttribute('aria-label', `Abrir demo en vivo: ${b.name}`);
          }

          if (stepText) stepText.textContent = `Paso ${state.step} / 3`;
          segs.forEach((seg) => {
            seg.classList.toggle('is-filled', Number(seg.dataset.seg) <= state.step);
          });

          if (state.step === 1) {
            if (stagePrompt) stagePrompt.textContent = '1. Toca un motivo de consulta para probar el flujo:';
            if (optionsGrid) optionsGrid.hidden = false;
            if (confirmBox) confirmBox.hidden = true;
            if (backBtn) backBtn.hidden = true;
            if (hintText) {
              hintText.hidden = false;
              hintText.textContent = 'Prueba real en vivo · 0 formularios largos';
            }
            optBtns.forEach((btn, i) => {
              btn.textContent = b.services[i] || '';
            });
          } else if (state.step === 2) {
            if (stagePrompt) stagePrompt.textContent = `2. Elige horario para ${state.service}:`;
            if (optionsGrid) optionsGrid.hidden = false;
            if (confirmBox) confirmBox.hidden = true;
            if (backBtn) {
              backBtn.hidden = false;
              backBtn.textContent = '← Cambiar motivo';
            }
            if (hintText) hintText.hidden = true;
            optBtns.forEach((btn, i) => {
              btn.textContent = SLOTS[i] || '';
            });
          } else {
            if (stagePrompt) stagePrompt.textContent = '3. Cita lista para enviar directo a WhatsApp:';
            if (optionsGrid) optionsGrid.hidden = true;
            if (confirmBox) confirmBox.hidden = false;
            if (confirmTitle) confirmTitle.textContent = '✓ Flujo completado en 3 toques';
            if (confirmMeta) confirmMeta.textContent = `${b.name} · ${state.service} · ${state.slot}`;
            if (backBtn) {
              backBtn.hidden = false;
              backBtn.textContent = '↻ Probar de nuevo';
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

        renderSandbox();
      })();
    })();

  // Hidratacion anti-scraping de enlaces WhatsApp (sin numero en texto plano en HTML)
  (function () {
    const waBase = atob('aHR0cHM6Ly93YS5tZS81MjIyMTIxMjA2MjE/dGV4dD0=');
    document.querySelectorAll('[data-wa-link]').forEach((el) => {
      const msg = el.getAttribute('data-wa-msg') || '';
      el.setAttribute('href', waBase + encodeURIComponent(msg));
    });
  })();

