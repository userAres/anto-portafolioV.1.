export function initSandbox({ isEn }) {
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
            sub: isEn ? 'Clinical light #F7FAFC · Blue #034D8C · Puebla' : 'Claro clínico #F7FAFC · Azul #034D8C · Puebla',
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

}
