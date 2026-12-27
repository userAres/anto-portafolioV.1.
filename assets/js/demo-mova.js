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

      // 2. Selector clínico interactivo en panel dividido (cero innerHTML)
      const PROTOCOLS = {
        espalda: {
          tabId: 'tab-espalda',
          badge: 'Protocolo 01 · Columna y nervio ciático',
          title: 'Dolor de espalda, cuello y ciática',
          desc: 'Evaluamos rango articular, control motor y postura laboral para identificar el origen mecánico del dolor antes de prescribir ejercicios terapéuticos progresivos.',
          evalText: 'Pruebas ortopédicas de columna, movilidad y descarga dirigida.',
          bringText: 'Ropa cómoda y radiografía o resonancia previa (si dispone de ellas).',
          ctaLabel: 'Consultar horario para columna y espalda'
        },
        postop: {
          tabId: 'tab-postop',
          badge: 'Protocolo 02 · Recuperación quirúrgica',
          title: 'Rehabilitación postoperatoria (rodilla / hombro)',
          desc: 'Seguimos los tiempos biológicos de cicatrización indicados por su cirujano para recuperar movilidad articular, control de inflamación y fuerza funcional de forma segura.',
          evalText: 'Medición de rango articular, edema y revisión de protocolo quirúrgico.',
          bringText: 'Nota médica o indicaciones de su traumatólogo y calzado estable.',
          ctaLabel: 'Consultar horario postoperatorio'
        },
        deportiva: {
          tabId: 'tab-deportiva',
          badge: 'Protocolo 03 · Esguinces y tendones',
          title: 'Lesiones deportivas y tendinopatías',
          desc: 'Tratamiento enfocado en esguinces, desgarros musculares, fascitis plantar y sobrecarga por carrera o gimnasio, con plan gradual de retorno a su deporte.',
          evalText: 'Evaluación de carga tendinosa, estabilidad y gesto deportivo.',
          bringText: 'Short o prenda deportiva y el calzado que usa al entrenar.',
          ctaLabel: 'Consultar horario por lesión deportiva'
        },
        manual: {
          tabId: 'tab-manual',
          badge: 'Protocolo 04 · Movilidad articular',
          title: 'Terapia manual ortopédica y punción seca',
          desc: 'Técnicas manuales específicas para liberar restricciones articulares y puntos gatillo miofasciales, siempre integradas a ejercicio activo para sostener el avance.',
          evalText: 'Palpación clínica, pruebas de movilidad segmentaria y plan activo.',
          bringText: 'Prenda holgada que permita acceder cómodamente a la zona a tratar.',
          ctaLabel: 'Consultar horario de terapia manual'
        },
        biomecanica: {
          tabId: 'tab-biomecanica',
          badge: 'Protocolo 05 · Prevención y retorno',
          title: 'Valoración biomecánica y readaptación',
          desc: 'Análisis práctico de fuerza asimétrica, control de pisada y estabilidad lumbar/cadera para prevenir recaídas antes de incrementar cargas de trabajo o entrenamiento.',
          evalText: 'Pruebas funcionales de equilibrio, simetría de fuerza y movilidad.',
          bringText: 'Ropa deportiva cómoda y objetivos concretos de actividad.',
          ctaLabel: 'Agendar valoración biomecánica'
        }
      };

      const tabs = [...document.querySelectorAll('.protocol-tab')];
      const panel = document.getElementById('protocolPanel');
      const protoBadge = document.getElementById('protoBadge');
      const protoTitle = document.getElementById('protoTitle');
      const protoDesc = document.getElementById('protoDesc');
      const protoEval = document.getElementById('protoEval');
      const protoBring = document.getElementById('protoBring');
      const protoCtaLabel = document.getElementById('protoCtaLabel');
      const selectedAreaText = document.getElementById('selectedAreaText');
      const waLinks = document.querySelectorAll('[data-wa-cta]');

      function selectProtocol(key, moveFocus) {
        const data = PROTOCOLS[key] || PROTOCOLS.espalda;

        tabs.forEach((t) => {
          const active = t.dataset.protocol === key;
          t.setAttribute('aria-selected', String(active));
          t.setAttribute('tabindex', active ? '0' : '-1');
          if (active && moveFocus) t.focus();
        });

        if (panel) panel.setAttribute('aria-labelledby', data.tabId);
        if (protoBadge) protoBadge.textContent = data.badge;
        if (protoTitle) protoTitle.textContent = data.title;
        if (protoDesc) protoDesc.textContent = data.desc;
        if (protoEval) protoEval.textContent = data.evalText;
        if (protoBring) protoBring.textContent = data.bringText;
        if (protoCtaLabel) protoCtaLabel.textContent = data.ctaLabel;
        if (selectedAreaText) selectedAreaText.textContent = `Área preparada: ${data.title}`;

        const message = [
          'Hola, estoy probando la Demo 02 (Mova Fisioterapia · ANTO Studio).',
          `Área seleccionada: ${data.title}.`,
          'Me gustaría consultar disponibilidad esta semana o cotizar una página similar para mi consultorio.'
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
      }

      tabs.forEach((tab, index) => {
        tab.addEventListener('click', () => {
          selectProtocol(tab.dataset.protocol || 'espalda', false);
        });

        tab.addEventListener('keydown', (e) => {
          if (!tabs.length) return;
          let nextIndex = null;
          if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
            nextIndex = (index + 1) % tabs.length;
          } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
            nextIndex = (index - 1 + tabs.length) % tabs.length;
          } else if (e.key === 'Home') {
            nextIndex = 0;
          } else if (e.key === 'End') {
            nextIndex = tabs.length - 1;
          }
          if (nextIndex !== null) {
            e.preventDefault();
            const targetTab = tabs[nextIndex];
            selectProtocol(targetTab.dataset.protocol || 'espalda', true);
          }
        });
      });

      selectProtocol('espalda', false);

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
