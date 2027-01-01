export function initMotion({ isEn } = {}) {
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

}
