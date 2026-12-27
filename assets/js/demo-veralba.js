(function () {
      'use strict';

      // 0. Retorno contextual (inmune a redirects clean-URL de serve/Cloudflare)
      const backLink = document.getElementById('demoBackLink');
      const backLabel = document.getElementById('demoBackLabel');
      let demoOrigin = new URLSearchParams(window.location.search).get('from') || '';
      if (!demoOrigin) {
        try { demoOrigin = sessionStorage.getItem('anto-demo-origin') || ''; } catch {}
      }
      if (!demoOrigin && document.referrer) {
        try {
          const refPath = new URL(document.referrer).pathname.toLowerCase();
          if (refPath === '/' || refPath.endsWith('/index.html')) demoOrigin = 'portafolio';
        } catch {}
      }
      if (backLink && demoOrigin === 'portafolio') {
        backLink.href = '../index.html#caso-ux';
        if (backLabel) backLabel.textContent = 'Volver al Portafolio';
      }

      // 1. Menú móvil accesible con retorno de foco en Escape
      const mobileToggle = document.getElementById('mobileToggle');
      const mobileMenu = document.getElementById('mobileMenu');

      function closeMobileMenu(restoreFocus) {
        if (!mobileToggle || !mobileMenu) return;
        mobileMenu.hidden = true;
        mobileToggle.setAttribute('aria-expanded', 'false');
        mobileToggle.setAttribute('aria-label', 'Abrir menú de navegación');
        if (restoreFocus) mobileToggle.focus();
      }

      mobileToggle?.addEventListener('click', () => {
        const willOpen = mobileMenu.hidden;
        mobileMenu.hidden = !willOpen;
        mobileToggle.setAttribute('aria-expanded', String(willOpen));
        mobileToggle.setAttribute('aria-label', willOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación');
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
          !mobileToggle.contains(e.target)
        ) {
          closeMobileMenu(false);
        }
      });

      // 2. Selector ligero de motivo de consulta -> actualiza enlaces WhatsApp
      const reasonButtons = document.querySelectorAll('.service-select-btn');
      const waLinks = document.querySelectorAll('[data-wa-cta]');
      const selectedReasonText = document.getElementById('selectedReasonText');
      let currentReason = 'Valoración y diagnóstico integral';

      function updateWhatsAppLinks(reason) {
        const message = [
          'Hola, estoy probando la Demo 01 (Clínica Dental Veralba · ANTO Studio).',
          `Motivo seleccionado: ${reason}.`,
          'Me gustaría consultar disponibilidad de valoración o cotizar una página similar para mi consultorio.'
        ].join('\n');
        const url = window.antoUI ? window.antoUI.waUrl(message) : '#contacto';
        const isExternal = /^https:\/\//i.test(url);
        waLinks.forEach((link) => {
          link.href = url;
          if (isExternal) {
            link.target = '_blank';
          } else {
            link.removeAttribute('target');
          }
        });
        if (selectedReasonText) {
          selectedReasonText.textContent = `Motivo preparado: ${reason}`;
        }
      }

      reasonButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
          const reason = btn.dataset.reason || 'Valoración y diagnóstico integral';
          currentReason = reason;
          reasonButtons.forEach((item) => {
            const active = item === btn;
            item.setAttribute('aria-pressed', String(active));
            const label = item.querySelector('span');
            if (label) {
              label.textContent = active ? 'Seleccionado para cita' : 'Consultar por este servicio';
            }
          });
          updateWhatsAppLinks(currentReason);
        });
      });

      updateWhatsAppLinks(currentReason);

      // 3. Dialog nativo de Aviso de Privacidad (light-dismiss + retorno de foco)
      const privacyDialog = document.getElementById('privacyDialog');
      const openPrivacyBtn = document.getElementById('openPrivacyBtn');
      const closePrivacyBtn = document.getElementById('closePrivacyBtn');

      openPrivacyBtn?.addEventListener('click', () => {
        if (privacyDialog && typeof privacyDialog.showModal === 'function') {
          privacyDialog.showModal();
        }
      });

      closePrivacyBtn?.addEventListener('click', () => {
        privacyDialog?.close();
      });

      privacyDialog?.addEventListener('click', (e) => {
        if (e.target === privacyDialog) {
          privacyDialog.close();
        }
      });

      privacyDialog?.addEventListener('close', () => {
        openPrivacyBtn?.focus();
      });
    })();
