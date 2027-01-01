(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 0. Retorno contextual hacia el portafolio o servicios (inmune a redirects clean-URL)
  const backLinks = [
    document.getElementById('demoBackLink'),
    document.getElementById('footerBackLink')
  ].filter(Boolean);
  const backLabel = document.getElementById('demoBackLabel');

  let demoOrigin = new URLSearchParams(window.location.search).get('from') || '';
  if (!demoOrigin) {
    try {
      demoOrigin = sessionStorage.getItem('anto-demo-origin') || '';
    } catch {
      demoOrigin = '';
    }
  }
  if (!demoOrigin && document.referrer) {
    try {
      const refPath = new URL(document.referrer).pathname.toLowerCase();
      if (refPath.endsWith('/servicios.html') || refPath.endsWith('/servicios')) {
        demoOrigin = 'servicios';
      } else if (refPath === '/' || refPath.endsWith('/index.html')) {
        demoOrigin = 'portafolio';
      }
    } catch {
      // Ignorar referrer inválido
    }
  }

  let backHref = '/servicios#demos';
  let backText = 'Volver a demos';
  if (demoOrigin === 'portafolio') {
    backHref = '/#caso-ux';
    backText = 'Volver al portafolio';
  } else if (demoOrigin === 'servicios') {
    backHref = '/servicios#demos';
    backText = 'Volver a servicios';
  }

  const footerBackLink = document.getElementById('footerBackLink');
  backLinks.forEach((link) => {
    link.setAttribute('href', backHref);
  });
  if (backLabel) {
    backLabel.textContent = backText;
  }
  if (footerBackLink) {
    footerBackLink.textContent = backText;
  }

  // 0.1 Header superpuesto: transición a sólido al hacer scroll y menú móvil accesible
  const siteHeader = document.getElementById('siteHeader');
  const mobileToggle = document.getElementById('mobileToggle');
  const mobileMenu = document.getElementById('mobileMenu');

  function syncHeaderScroll() {
    if (!siteHeader) return;
    siteHeader.classList.toggle('is-scrolled', window.scrollY > 24);
  }
  syncHeaderScroll();
  window.addEventListener('scroll', syncHeaderScroll, { passive: true });

  function closeMobileMenu(restoreFocus) {
    if (!mobileToggle || !mobileMenu) return;
    mobileMenu.hidden = true;
    mobileToggle.setAttribute('aria-expanded', 'false');
    mobileToggle.setAttribute('aria-label', 'Abrir menú de navegación');
    siteHeader?.classList.remove('is-menu-open');
    if (restoreFocus) mobileToggle.focus();
  }

  mobileToggle?.addEventListener('click', () => {
    if (!mobileMenu) return;
    const willOpen = mobileMenu.hidden;
    mobileMenu.hidden = !willOpen;
    mobileToggle.setAttribute('aria-expanded', String(willOpen));
    mobileToggle.setAttribute('aria-label', willOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación');
    siteHeader?.classList.toggle('is-menu-open', willOpen);
    if (willOpen) {
      const firstLink = mobileMenu.querySelector('a');
      if (firstLink) firstLink.focus();
    }
  });

  mobileMenu?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => closeMobileMenu(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenu && !mobileMenu.hidden) {
      closeMobileMenu(true);
    }
  });

  document.addEventListener('click', (e) => {
    if (
      mobileMenu &&
      !mobileMenu.hidden &&
      !mobileMenu.contains(e.target) &&
      mobileToggle &&
      !mobileToggle.contains(e.target)
    ) {
      closeMobileMenu(false);
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth >= 900 && mobileMenu && !mobileMenu.hidden) {
      closeMobileMenu(false);
    }
  });

  // 1. Fallback defensivo de imágenes rotas (sin dependencias externas)
  document.querySelectorAll('figure[data-img-fallback] img').forEach((img) => {
    const figure = img.closest('figure');
    if (!figure) return;
    const markBroken = () => figure.classList.add('is-img-broken');
    img.addEventListener('error', markBroken, { once: true });
    if (img.complete && img.naturalWidth === 0) {
      markBroken();
    }
  });

  // 2. Sincronización entre tarjetas de servicios (Bloque 4) y agenda (Bloque 8)
  const serviceCards = Array.from(document.querySelectorAll('.service-card[data-service-reason]'));
  const agendaSection = document.getElementById('agenda');
  const bookingForm = document.getElementById('bookingForm');
  const agendaFeedback = document.getElementById('agendaFeedback');

  function setFeedback(message, state) {
    if (!agendaFeedback) return;
    agendaFeedback.textContent = message;
    agendaFeedback.classList.toggle('is-error', state === 'error');
    agendaFeedback.classList.toggle('is-ready', state === 'ready');
    agendaFeedback.setAttribute('role', state === 'error' ? 'alert' : 'status');
  }

  function syncServiceCards(selectedReason) {
    serviceCards.forEach((card) => {
      const isMatch = card.getAttribute('data-service-reason') === selectedReason;
      card.setAttribute('aria-pressed', String(isMatch));
      const statusEl = card.querySelector('.service-card-status');
      if (statusEl) {
        statusEl.textContent = isMatch ? 'Motivo seleccionado' : 'Seleccionar este motivo';
      }
    });
  }

  serviceCards.forEach((card) => {
    card.addEventListener('click', () => {
      const reason = card.getAttribute('data-service-reason') || '';
      if (!reason) return;

      syncServiceCards(reason);

      const radio = bookingForm?.querySelector(`input[name="motivo"][value="${reason}"]`);
      if (radio) {
        radio.checked = true;
      }

      setFeedback(`Motivo preseleccionado en la agenda: ${reason}.`, 'info');

      if (agendaSection) {
        agendaSection.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'start'
        });
      }
    });
  });

  bookingForm?.addEventListener('change', (e) => {
    const target = e.target;
    if (!(target instanceof HTMLInputElement)) return;
    if (target.name === 'motivo') {
      syncServiceCards(target.value);
    }

    const modalidad = bookingForm.querySelector('input[name="modalidad"]:checked');
    const motivo = bookingForm.querySelector('input[name="motivo"]:checked');
    const horario = bookingForm.querySelector('input[name="horario"]:checked');
    if (modalidad && motivo && horario) {
      setFeedback('Selección completa. Listo para simular su solicitud.', 'ready');
    } else if (agendaFeedback && agendaFeedback.classList.contains('is-error')) {
      const remaining = [];
      if (!modalidad) remaining.push('modalidad');
      if (!motivo) remaining.push('motivo');
      if (!horario) remaining.push('horario preferido');
      setFeedback(`Falta seleccionar: ${remaining.join(', ')}.`, 'error');
    }
  });

  // 3. Utilidad accesible para modales nativos <dialog>
  function wireDialog(dialogId, closeBtnIds, restoreFocusEl) {
    const dialog = document.getElementById(dialogId);
    if (!dialog) return null;

    closeBtnIds.forEach((btnId) => {
      const btn = document.getElementById(btnId);
      btn?.addEventListener('click', () => dialog.close());
    });

    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) {
        dialog.close();
      }
    });

    dialog.addEventListener('close', () => {
      if (restoreFocusEl && typeof restoreFocusEl.focus === 'function') {
        restoreFocusEl.focus();
      }
    });

    return dialog;
  }

  const simulateBookingBtn = document.getElementById('simulateBookingBtn');
  const openPrivacyBtn = document.getElementById('openPrivacyBtn');

  const bookingDialog = wireDialog(
    'bookingDialog',
    ['closeBookingBtn', 'confirmCloseBookingBtn'],
    simulateBookingBtn
  );

  const privacyDialog = wireDialog(
    'privacyDialog',
    ['closePrivacyBtn', 'confirmClosePrivacyBtn'],
    openPrivacyBtn
  );

  openPrivacyBtn?.addEventListener('click', () => {
    if (privacyDialog && typeof privacyDialog.showModal === 'function') {
      privacyDialog.showModal();
    }
  });

  // 4. Validación inline, estado loading breve, folio MOVA-2026-XXX y copiado
  const summaryFolio = document.getElementById('summaryFolio');
  const summaryModalidad = document.getElementById('summaryModalidad');
  const summaryMotivo = document.getElementById('summaryMotivo');
  const summaryHorario = document.getElementById('summaryHorario');
  const copyFolioBtn = document.getElementById('copyFolioBtn');
  const copyFolioStatus = document.getElementById('copyFolioStatus');
  const DEFAULT_SUBMIT_LABEL = 'Simular solicitud de valoración';
  const DEFAULT_COPY_LABEL = 'Copiar folio';
  let isSubmitting = false;
  let currentFolio = 'MOVA-2026-084';

  function generateSimulatedFolio() {
    const num = Math.floor(100 + Math.random() * 900);
    return `MOVA-2026-${num}`;
  }

  copyFolioBtn?.addEventListener('click', async () => {
    let copied = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(currentFolio);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied) {
      const temp = document.createElement('textarea');
      temp.value = currentFolio;
      temp.setAttribute('readonly', '');
      temp.style.position = 'fixed';
      temp.style.opacity = '0';
      document.body.appendChild(temp);
      temp.select();
      try {
        copied = document.execCommand('copy');
      } catch {
        copied = false;
      }
      temp.remove();
    }

    if (copied) {
      copyFolioBtn.textContent = 'Folio copiado';
      if (copyFolioStatus) {
        copyFolioStatus.textContent = `Folio ${currentFolio} copiado al portapapeles.`;
      }
    } else if (copyFolioStatus) {
      copyFolioStatus.textContent = `Copie manualmente el folio: ${currentFolio}`;
    }

    window.setTimeout(() => {
      if (copyFolioBtn) copyFolioBtn.textContent = DEFAULT_COPY_LABEL;
    }, 2200);
  });

  bookingDialog?.addEventListener('close', () => {
    if (copyFolioBtn) copyFolioBtn.textContent = DEFAULT_COPY_LABEL;
    if (copyFolioStatus) copyFolioStatus.textContent = '';
  });

  bookingForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const modalidad = bookingForm.querySelector('input[name="modalidad"]:checked');
    const motivo = bookingForm.querySelector('input[name="motivo"]:checked');
    const horario = bookingForm.querySelector('input[name="horario"]:checked');

    const missing = [];
    if (!modalidad) missing.push('modalidad');
    if (!motivo) missing.push('motivo');
    if (!horario) missing.push('horario preferido');

    if (missing.length > 0) {
      setFeedback(`Por favor seleccione: ${missing.join(', ')} para simular su solicitud.`, 'error');
      const firstMissingGroup = !modalidad ? 'modalidad' : !motivo ? 'motivo' : 'horario';
      const firstInput = bookingForm.querySelector(`input[name="${firstMissingGroup}"]`);
      firstInput?.focus();
      return;
    }

    const openConfirmation = () => {
      isSubmitting = false;
      if (simulateBookingBtn) {
        simulateBookingBtn.disabled = false;
        simulateBookingBtn.removeAttribute('aria-busy');
        simulateBookingBtn.textContent = DEFAULT_SUBMIT_LABEL;
      }

      setFeedback('Solicitud simulada lista. Puede revisarla en la ventana de confirmación.', 'ready');

      currentFolio = generateSimulatedFolio();
      if (summaryFolio) summaryFolio.textContent = currentFolio;
      if (summaryModalidad) summaryModalidad.textContent = modalidad.value;
      if (summaryMotivo) summaryMotivo.textContent = motivo.value;
      if (summaryHorario) summaryHorario.textContent = horario.value;
      if (copyFolioStatus) copyFolioStatus.textContent = '';
      if (copyFolioBtn) copyFolioBtn.textContent = DEFAULT_COPY_LABEL;

      if (bookingDialog && typeof bookingDialog.showModal === 'function') {
        bookingDialog.showModal();
      }
    };

    if (prefersReducedMotion) {
      openConfirmation();
      return;
    }

    isSubmitting = true;
    if (simulateBookingBtn) {
      simulateBookingBtn.disabled = true;
      simulateBookingBtn.setAttribute('aria-busy', 'true');
      simulateBookingBtn.textContent = 'Preparando confirmación…';
    }
    setFeedback('Preparando resumen simulado…', 'info');
    window.setTimeout(openConfirmation, 200);
  });
})();
