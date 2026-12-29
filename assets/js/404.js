(function () {
  'use strict';

  // 1. Sincronización de tema Mineral / OLED con localStorage ('anto-theme')
  const htmlEl = document.documentElement;
  const themeBtn = document.getElementById('themeSwitchBtn');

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
    if (themeBtn) {
      themeBtn.setAttribute('aria-pressed', String(isDark));
      themeBtn.setAttribute('aria-label', isDark ? 'Cambiar a modo día mineral' : 'Cambiar a modo oscuro OLED');
      themeBtn.setAttribute('title', isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
    }
    const bgHex = isDark ? '#151515' : '#F5F5F5';
    document.querySelector('meta[name="theme-color"][media*="light"]')?.setAttribute('content', bgHex);
    document.querySelector('meta[name="theme-color"][media*="dark"]')?.setAttribute('content', bgHex);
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

  // 2. Mecánica click-anywhere en lienzo libre -> transición CSS limpia a inicio
  const shell = document.getElementById('canvasShell');
  const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let downX = 0;
  let downY = 0;
  let isExiting = false;

  function exitToHome(clientX, clientY) {
    if (isExiting) return;
    isExiting = true;

    if (reduceMotionQuery.matches || !shell) {
      window.location.href = '/';
      return;
    }

    const ripple = document.createElement('span');
    ripple.className = 'canvas-ripple';
    ripple.style.left = `${clientX}px`;
    ripple.style.top = `${clientY}px`;
    document.body.appendChild(ripple);
    shell.classList.add('is-exiting');

    window.setTimeout(() => {
      ripple.remove();
      window.location.href = '/';
    }, 280);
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

  // 3. Inclinación 3D y paralaje estelar en JS Vanilla puro (cero GSAP, 60 fps GPU)
  if (reduceMotionQuery.matches) return;

  const lockup = document.getElementById('lockup3d');
  const blobPointer = document.getElementById('blobPointer');
  const starsFar = document.getElementById('voidStarsFar');
  const starsNear = document.getElementById('voidStarsNear');
  if (!lockup || !blobPointer) return;

  const isDesktopFine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const maxTilt = isDesktopFine ? 11 : 7;
  const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

  let tx = 0, ty = 0;
  let cx = 0, cy = 0;
  let rafId = 0;

  function tick() {
    cx += (tx - cx) * 0.14;
    cy += (ty - cy) * 0.14;

    const w = window.innerWidth || 1;
    const h = window.innerHeight || 1;
    const rotY = clamp((cx / (w * 0.5)) * maxTilt, -maxTilt, maxTilt);
    const rotX = clamp(-(cy / (h * 0.5)) * maxTilt, -maxTilt, maxTilt);

    lockup.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
    blobPointer.style.transform = `translate3d(${(cx * 0.46).toFixed(1)}px, ${(cy * 0.46).toFixed(1)}px, 0)`;
    if (starsFar) {
      starsFar.style.transform = `translate3d(${(-cx * 0.022).toFixed(1)}px, ${(-cy * 0.022).toFixed(1)}px, 0)`;
    }
    if (starsNear) {
      starsNear.style.transform = `translate3d(${(-cx * 0.052).toFixed(1)}px, ${(-cy * 0.052).toFixed(1)}px, 0)`;
    }

    if (Math.abs(tx - cx) > 0.25 || Math.abs(ty - cy) > 0.25) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      rafId = 0;
    }
  }

  function schedule() {
    if (!rafId) rafId = window.requestAnimationFrame(tick);
  }

  function updatePoint(clientX, clientY) {
    tx = clientX - (window.innerWidth || 1) * 0.5;
    ty = clientY - (window.innerHeight || 1) * 0.5;
    schedule();
  }

  function resetPoint() {
    tx = 0;
    ty = 0;
    schedule();
  }

  window.addEventListener('pointermove', (e) => {
    if (isDesktopFine && e.pointerType !== 'mouse') return;
    updatePoint(e.clientX, e.clientY);
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    if (!e.touches.length) return;
    if (document.documentElement.scrollHeight > window.innerHeight + 2) return;
    updatePoint(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });

  document.addEventListener('mouseleave', resetPoint, { passive: true });
  window.addEventListener('touchend', resetPoint, { passive: true });
})();
