(function () {
  'use strict';

  const WA_BASE = atob('aHR0cHM6Ly93YS5tZS81MjIyMTIxMjA2MjE/dGV4dD0=');
  const MAX_TOASTS = 3;

  function waUrl(msg) {
    return WA_BASE + encodeURIComponent(msg || '');
  }

  function hydrateWhatsApp(root) {
    (root || document).querySelectorAll('[data-wa-link]').forEach((el) => {
      const msg = el.getAttribute('data-wa-msg') || '';
      el.setAttribute('href', waUrl(msg));
    });
  }

  function initHeaderScroll(el) {
    const header = typeof el === 'string' ? document.querySelector(el) : el;
    if (!header) return;
    const sync = () => header.classList.toggle('is-scrolled', window.scrollY > 12);
    sync();
    window.addEventListener('scroll', sync, { passive: true });
  }

  function createToastIcon(paths, extraCircle) {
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
  }

  function showToast({ title, description = '', variant = 'info', duration = 3000 }) {
    const toasterEl = document.getElementById('antoToaster');
    if (!toasterEl) return;

    while (toasterEl.children.length >= MAX_TOASTS) {
      toasterEl.firstElementChild?.remove();
    }

    const toast = document.createElement('div');
    toast.className = 'anto-toast';
    toast.dataset.variant = variant;
    toast.setAttribute('role', 'status');
    toast.style.setProperty('--toast-duration', `${duration}ms`);

    const iconWrap = document.createElement('span');
    iconWrap.className = 'anto-toast-icon';
    iconWrap.appendChild(
      variant === 'success'
        ? createToastIcon(['M5 13l4 4L19 7'], false)
        : createToastIcon(['M12 8v4', 'M12 16h.01'], true)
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
    closeBtn.appendChild(createToastIcon(['M18 6L6 18', 'M6 6l12 12'], false));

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
      window.setTimeout(() => toast.remove(), 170);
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

  // Fallback minimalista y accesible cuando falla una foto WebP (conserva proporciones, cero innerHTML)
  function initImageFallbacks(selector) {
    const query = selector || 'figure img, .case-media img, .gallery-open img, .demo-media img, .lightbox-image-wrap img';
    document.querySelectorAll(query).forEach((img) => {
      if (img.id === 'uxBrandImg') return;
      if (img.getAttribute('alt') === '' && img.id !== 'lightboxImage') return;
      const host = img.closest('figure, .case-media, .gallery-open, .demo-media, .lightbox-image-wrap');
      if (!host) return;
      const markBroken = () => {
        const fallbackText = img.getAttribute('alt') || 'Vista previa no disponible';
        host.classList.add('is-img-broken');
        if (!host.getAttribute('data-img-fallback')) {
          host.setAttribute('data-img-fallback', 'Imagen no disponible');
        }
        host.setAttribute('aria-label', `${fallbackText} (no disponible por el momento)`);
      };
      const clearBroken = () => {
        host.classList.remove('is-img-broken');
      };
      img.addEventListener('error', markBroken);
      img.addEventListener('load', clearBroken);
      if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) {
        markBroken();
      }
    });
  }

  // Aviso discreto de conexión (offline / online) reutilizando el toast existente
  window.addEventListener('offline', () => {
    showToast({
      title: 'Sin conexión',
      description: 'Puede seguir viendo el contenido cargado.',
      variant: 'info',
      duration: 4200
    });
  });

  window.addEventListener('online', () => {
    showToast({
      title: 'Conexión restablecida',
      variant: 'success',
      duration: 2400
    });
  });

  initImageFallbacks();

  window.antoUI = { showToast, hydrateWhatsApp, waUrl, initHeaderScroll, initImageFallbacks };
  window.antoToast = showToast;
})();
