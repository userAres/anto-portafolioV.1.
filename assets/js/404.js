(function () {
      'use strict';

      // 1. Sincronización de tema Mineral / OLED con localStorage ('anto-theme')
      const htmlEl = document.documentElement;
      const themeBtn = document.getElementById('themeSwitchBtn');
      const themeBtnLabel = document.getElementById('themeBtnLabel');

      function applyTheme(theme, persist = true) {
        const normalized = theme === 'mineral' ? 'mineral' : 'dark';
        htmlEl.setAttribute('data-theme', normalized);
        if (persist) {
          try {
            localStorage.setItem('anto-theme', normalized);
          } catch {
            // Fallback silencioso
          }
        }
        const isDark = normalized === 'dark';
        if (themeBtnLabel) themeBtnLabel.textContent = isDark ? 'Mineral' : 'OLED';
        if (themeBtn) {
          themeBtn.setAttribute('aria-pressed', String(isDark));
          themeBtn.setAttribute('aria-label', isDark ? 'Cambiar a modo día mineral' : 'Cambiar a modo oscuro OLED');
        }
        document.querySelector('meta[name="theme-color"][media*="light"]')?.setAttribute('content', isDark ? '#151515' : '#F5F5F5');
        document.querySelector('meta[name="theme-color"][media*="dark"]')?.setAttribute('content', isDark ? '#151515' : '#F5F5F5');
      }

      applyTheme(htmlEl.dataset.theme, false);

      themeBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        applyTheme(htmlEl.dataset.theme === 'dark' ? 'mineral' : 'dark', true);
      });

      const colorSchemeQuery = window.matchMedia?.('(prefers-color-scheme: light)');
      colorSchemeQuery?.addEventListener?.('change', (e) => {
        try {
          if (localStorage.getItem('anto-theme')) return;
        } catch {}
        applyTheme(e.matches ? 'mineral' : 'dark', false);
      });

      // 2. Mecánica click-anywhere en lienzo libre -> transición limpia a index.html
      const shell = document.getElementById('canvasShell');
      const hasGSAP = typeof gsap !== 'undefined';
      const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      let downX = 0;
      let downY = 0;
      let isExiting = false;

      function exitToHome(clientX, clientY) {
        if (isExiting) return;
        isExiting = true;

        if (!hasGSAP || reduceMotionQuery.matches) {
          window.location.href = '/';
          return;
        }

        const ripple = document.createElement('span');
        ripple.className = 'canvas-ripple';
        document.body.appendChild(ripple);
        gsap.set(ripple, { x: clientX, y: clientY, scale: 0.4, opacity: 0.85 });
        gsap.to(ripple, {
          scale: 3.2,
          opacity: 0,
          duration: 0.4,
          ease: 'power2.out',
          onComplete: () => ripple.remove()
        });

        gsap.to(shell, {
          opacity: 0,
          scale: 0.985,
          duration: 0.36,
          ease: 'power2.inOut',
          onComplete: () => {
            window.location.href = '/';
          }
        });
      }

      shell?.addEventListener('pointerdown', (e) => {
        downX = e.clientX;
        downY = e.clientY;
      }, { passive: true });

      shell?.addEventListener('click', (e) => {
        if (e.target instanceof Element && e.target.closest('[data-no-exit], a, button')) return;
        if (Math.hypot(e.clientX - downX, e.clientY - downY) > 10) return;
        exitToHome(e.clientX, e.clientY);
      });

      // 3. Animaciones GSAP 3 (GPU-only: transform & opacity, con matchMedia)
      if (hasGSAP) {
        const mm = gsap.matchMedia();

        mm.add({
          reduceMotion: '(prefers-reduced-motion: reduce)',
          isDesktopFine: '(hover: hover) and (pointer: fine)'
        }, (context) => {
          const { reduceMotion, isDesktopFine } = context.conditions;
          if (reduceMotion) return;

          // Entrada coreografiada
          gsap.from('[data-reveal]', {
            y: 20,
            opacity: 0,
            duration: 0.78,
            ease: 'expo.out',
            stagger: 0.08,
            clearProps: 'transform,opacity'
          });

          // Deriva suave de la luz cobalto
          gsap.to('#blobTL', {
            x: 64,
            y: 42,
            scale: 1.08,
            duration: 14,
            ease: 'sine.inOut',
            repeat: -1,
            yoyo: true
          });

          gsap.to('#blobBR', {
            x: -60,
            y: -44,
            scale: 1.1,
            duration: 16,
            ease: 'sine.inOut',
            repeat: -1,
            yoyo: true
          });

          // Inclinación 3D sedosa pero ágil + luz y paralaje estelar en 2 planos (estilo Apple Systems)
          const lockup = document.getElementById('lockup3d');
          const blobPointer = document.getElementById('blobPointer');
          const starsFar = document.getElementById('voidStarsFar');
          const starsNear = document.getElementById('voidStarsNear');
          if (!lockup || !blobPointer) return;

          const rotX = gsap.quickTo(lockup, 'rotationX', { duration: 0.34, ease: 'power2.out' });
          const rotY = gsap.quickTo(lockup, 'rotationY', { duration: 0.34, ease: 'power2.out' });
          const lightX = gsap.quickTo(blobPointer, 'x', { duration: 0.52, ease: 'power2.out' });
          const lightY = gsap.quickTo(blobPointer, 'y', { duration: 0.52, ease: 'power2.out' });
          const farX = starsFar ? gsap.quickTo(starsFar, 'x', { duration: 0.68, ease: 'power2.out' }) : null;
          const farY = starsFar ? gsap.quickTo(starsFar, 'y', { duration: 0.68, ease: 'power2.out' }) : null;
          const nearX = starsNear ? gsap.quickTo(starsNear, 'x', { duration: 0.56, ease: 'power2.out' }) : null;
          const nearY = starsNear ? gsap.quickTo(starsNear, 'y', { duration: 0.56, ease: 'power2.out' }) : null;
          const maxTilt = isDesktopFine ? 11 : 7;

          const updatePoint = (clientX, clientY) => {
            const w = window.innerWidth || 1;
            const h = window.innerHeight || 1;
            const dx = clientX - w * 0.5;
            const dy = clientY - h * 0.5;
            lightX(dx * 0.46);
            lightY(dy * 0.46);
            if (farX && farY) {
              farX(-dx * 0.022);
              farY(-dy * 0.022);
            }
            if (nearX && nearY) {
              nearX(-dx * 0.052);
              nearY(-dy * 0.052);
            }
            rotY(gsap.utils.clamp(-maxTilt, maxTilt, (dx / (w * 0.5)) * maxTilt));
            rotX(gsap.utils.clamp(-maxTilt, maxTilt, -(dy / (h * 0.5)) * maxTilt));
          };

          const resetPoint = () => {
            rotX(0);
            rotY(0);
            lightX(0);
            lightY(0);
            if (farX && farY) {
              farX(0);
              farY(0);
            }
            if (nearX && nearY) {
              nearX(0);
              nearY(0);
            }
          };

          const onPointerMove = (e) => {
            if (isDesktopFine && e.pointerType !== 'mouse') return;
            updatePoint(e.clientX, e.clientY);
          };

          const onTouchMove = (e) => {
            if (!e.touches.length) return;
            // Si la página necesita scroll vertical (pantallas bajas / landscape), no seguir el dedo para evitar tirones
            if (document.documentElement.scrollHeight > window.innerHeight + 2) return;
            updatePoint(e.touches[0].clientX, e.touches[0].clientY);
          };

          window.addEventListener('pointermove', onPointerMove, { passive: true });
          window.addEventListener('touchmove', onTouchMove, { passive: true });
          document.addEventListener('mouseleave', resetPoint, { passive: true });
          window.addEventListener('touchend', resetPoint, { passive: true });

          return () => {
            window.removeEventListener('pointermove', onPointerMove);
            window.removeEventListener('touchmove', onTouchMove);
            document.removeEventListener('mouseleave', resetPoint);
            window.removeEventListener('touchend', resetPoint);
          };
        });
      }
    })();
