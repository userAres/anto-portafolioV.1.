/* ==========================================================================
   ANTO PET — IMAX CINEMA SIGNATURE COMPANION (100% Vanilla JS · 0 innerHTML)
   Versión única MINERAL (blanco porcelana + azules ANTO) en OLED y Mineral.
   ========================================================================== */
(function () {
  const pets = Array.from(document.querySelectorAll('[data-anto-pet]'));
  if (!pets.length) return;

  const NS = 'http://www.w3.org/2000/svg';
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;

  function el(tag, attrs, parent) {
    const node = document.createElementNS(NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach((k) => node.setAttribute(k, String(attrs[k])));
    }
    if (parent) parent.appendChild(node);
    return node;
  }

  function buildPetSvg(uid, isCompact, isLinks) {
    const viewBox = isLinks ? '18 18 184 184' : '0 0 220 220';
    const svg = el('svg', { viewBox, 'aria-hidden': 'true', focusable: 'false' });
    const defs = el('defs', null, svg);

    // Aura cobalto sutil de separación
    const auraGrad = el('radialGradient', { id: `apAura-${uid}`, cx: '50%', cy: '50%', r: '50%' }, defs);
    el('stop', { offset: '0%', 'stop-color': 'var(--pet-aura)', 'stop-opacity': '0.52' }, auraGrad);
    el('stop', { offset: '62%', 'stop-color': 'var(--pet-aura)', 'stop-opacity': '0.18' }, auraGrad);
    el('stop', { offset: '100%', 'stop-color': 'var(--pet-aura)', 'stop-opacity': '0' }, auraGrad);

    // Cuerpo cerámico único MINERAL blanco porcelana (prohibido negro/azul oscuro)
    const bodyGrad = el('radialGradient', { id: `apBody-${uid}`, cx: '34%', cy: '28%', r: '74%' }, defs);
    el('stop', { offset: '0%', 'stop-color': 'var(--pet-body-top)' }, bodyGrad);
    el('stop', { offset: '62%', 'stop-color': 'var(--pet-body-mid)' }, bodyGrad);
    el('stop', { offset: '100%', 'stop-color': 'var(--pet-body-bot)' }, bodyGrad);

    // Ojos ópticos azul marca ANTO (#2563EB -> #1D4ED8) de alto contraste sobre blanco
    const eyeGrad = el('linearGradient', { id: `apEye-${uid}`, x1: '0', y1: '0', x2: '0', y2: '1' }, defs);
    el('stop', { offset: '0%', 'stop-color': 'var(--pet-eye-hi)' }, eyeGrad);
    el('stop', { offset: '100%', 'stop-color': 'var(--pet-eye-lo)' }, eyeGrad);

    // Flare anamórfico horizontal IMAX 70mm (blanco -> azul cobalto)
    const flareGrad = el('linearGradient', { id: `apFlare-${uid}`, x1: '0%', y1: '50%', x2: '100%', y2: '50%' }, defs);
    el('stop', { offset: '0%', 'stop-color': 'var(--pet-flare-mid)', 'stop-opacity': '0' }, flareGrad);
    el('stop', { offset: '30%', 'stop-color': 'var(--pet-flare-mid)', 'stop-opacity': '0.52' }, flareGrad);
    el('stop', { offset: '50%', 'stop-color': 'var(--pet-flare-core)', 'stop-opacity': '0.96' }, flareGrad);
    el('stop', { offset: '70%', 'stop-color': 'var(--pet-flare-mid)', 'stop-opacity': '0.52' }, flareGrad);
    el('stop', { offset: '100%', 'stop-color': 'var(--pet-flare-mid)', 'stop-opacity': '0' }, flareGrad);

    // Sombra base limpia
    if (!isCompact) {
      el('ellipse', {
        class: 'ap-shadow',
        cx: '110',
        cy: '192',
        rx: '40',
        ry: '7',
        fill: 'var(--pet-shadow)'
      }, svg);
    }

    const floatG = el('g', { class: 'ap-float' }, svg);

    // Aura cobalto trasera
    el('circle', {
      class: 'ap-aura',
      cx: '110',
      cy: '110',
      r: '86',
      fill: `url(#apAura-${uid})`
    }, floatG);

    // Elipse trasera B (inclinación opuesta)
    const ringB = el('g', { class: 'ap-ring-b' }, floatG);
    el('ellipse', {
      cx: '110',
      cy: '110',
      rx: '86',
      ry: '26',
      fill: 'none',
      stroke: 'var(--pet-ring-b)',
      'stroke-width': isCompact ? '4.2' : '3.6',
      'stroke-opacity': '0.78'
    }, ringB);

    // Elipse trasera A (órbita principal)
    const ringBack = el('g', { class: 'ap-ring-a' }, floatG);
    el('path', {
      d: 'M 20 110 A 90 28 0 0 1 200 110',
      fill: 'none',
      stroke: 'var(--pet-ring-b)',
      'stroke-width': isCompact ? '4.4' : '3.8',
      'stroke-linecap': 'round',
      'stroke-opacity': '0.72'
    }, ringBack);

    // Cuerpo esférico MINERAL blanco porcelana con contorno cobalto nítido
    el('circle', {
      cx: '110',
      cy: '110',
      r: '58',
      fill: `url(#apBody-${uid})`,
      stroke: 'var(--pet-rim)',
      'stroke-width': isCompact ? '3.4' : '2.8',
      'stroke-opacity': '0.76'
    }, floatG);

    // Reflejo especular suave de estudio
    el('ellipse', {
      cx: '94',
      cy: '77',
      rx: '22',
      ry: '8.5',
      fill: '#FFFFFF',
      opacity: '0.88',
      transform: 'rotate(-16 94 77)'
    }, floatG);

    // Flare anamórfico horizontal estilo IMAX
    el('ellipse', {
      class: 'ap-flare',
      cx: '110',
      cy: '110',
      rx: '98',
      ry: isCompact ? '4.6' : '3.6',
      fill: `url(#apFlare-${uid})`
    }, floatG);

    // Grupo de ojos + "Third Eye" en Azul Cobalto ANTO
    const eyesG = el('g', { class: 'ap-eyes' }, floatG);
    el('circle', {
      class: 'ap-third-eye',
      cx: '110',
      cy: '83',
      r: isCompact ? '4.2' : '3.6',
      fill: 'var(--pet-ring-a)'
    }, eyesG);

    el('rect', {
      class: 'ap-eye-l',
      x: '85',
      y: '96',
      width: '17',
      height: '29',
      rx: '8.5',
      fill: `url(#apEye-${uid})`
    }, eyesG);

    el('rect', {
      class: 'ap-eye-r',
      x: '118',
      y: '96',
      width: '17',
      height: '29',
      rx: '8.5',
      fill: `url(#apEye-${uid})`
    }, eyesG);

    // Arco frontal A + satélite orbital C
    const ringFront = el('g', { class: 'ap-ring-a' }, floatG);
    el('path', {
      d: 'M 200 110 A 90 28 0 0 1 20 110',
      fill: 'none',
      stroke: 'var(--pet-ring-a)',
      'stroke-width': isCompact ? '5.2' : '4.4',
      'stroke-linecap': 'round'
    }, ringFront);

    const ringC = el('g', { class: 'ap-ring-c' }, floatG);
    el('circle', {
      cx: '192',
      cy: '116',
      r: isCompact ? '7' : '5.8',
      fill: 'var(--pet-ring-c)',
      stroke: 'var(--pet-sat-stroke)',
      'stroke-width': '2'
    }, ringC);

    return { svg, eyesG };
  }

  const instances = pets.map((btn, idx) => {
    const variant = btn.getAttribute('data-pet-variant') || 'footer';
    const isLinks = variant === 'links';
    const isCompact = isLinks || variant === 'footer';
    const { svg, eyesG } = buildPetSvg(idx + 1, isCompact, isLinks);
    btn.replaceChildren(svg);

    let jumpTimer = 0;

    function triggerJump() {
      if (reduced) return;
      btn.classList.remove('is-jumping');
      void btn.offsetWidth;
      btn.classList.add('is-jumping');
      window.clearTimeout(jumpTimer);
      jumpTimer = window.setTimeout(() => btn.classList.remove('is-jumping'), 600);
    }

    function scheduleBlink() {
      if (reduced) return;
      const wait = 3200 + Math.random() * 4200;
      window.setTimeout(() => {
        if (!document.hidden && !btn.classList.contains('is-offscreen') && document.documentElement.dataset.motion !== 'paused') {
          btn.classList.add('is-blinking');
          window.setTimeout(() => btn.classList.remove('is-blinking'), 140);
        }
        scheduleBlink();
      }, wait);
    }

    btn.addEventListener('click', (e) => {
      if (variant === '404') e.stopPropagation();
      triggerJump();
    });

    scheduleBlink();
    return { btn, eyesG, variant };
  });

  // Pausar fuera de pantalla (0% CPU cuando no es visible)
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle('is-offscreen', !entry.isIntersecting);
      });
    }, { rootMargin: '60px' });
    pets.forEach((p) => io.observe(p));
  }

  // Seguimiento suave de ojos en escritorio (hover: hover y pointer: fine)
  if (!reduced && finePointer) {
    let rafId = 0;
    let px = 0;
    let py = 0;

    const updateEyes = () => {
      rafId = 0;
      if (document.documentElement.dataset.motion === 'paused') return;
      instances.forEach(({ btn, eyesG, variant }) => {
        if (variant === '404' || btn.classList.contains('is-offscreen')) return;
        const rect = btn.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = Math.max(-1, Math.min(1, (px - cx) / 260));
        const dy = Math.max(-1, Math.min(1, (py - cy) / 260));
        const maxShift = 5.5;
        eyesG.style.transform = `translate3d(${(dx * maxShift).toFixed(2)}px, ${(dy * (maxShift * 0.75)).toFixed(2)}px, 0)`;
      });
    };

    window.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      px = e.clientX;
      py = e.clientY;
      if (!rafId) rafId = window.requestAnimationFrame(updateEyes);
    }, { passive: true });
  }
})();
