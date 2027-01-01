export function initIdentities({ isEn }) {
      // Modal nativo de Ficha de Identidades Visuales (#identidades -> #identityDialog)
      (function () {
        const dialog = document.getElementById('identityDialog');
        const triggers = document.querySelectorAll('.bento-brand-trigger[data-identity-id]');
        if (!dialog || !triggers.length) return;

        const isEn = document.documentElement.lang === 'en';
        const prefix = isEn ? '/assets/identidades/' : 'assets/identidades/';
        const closeBtn = document.getElementById('closeIdentityBtn');
        const sectorEl = document.getElementById('identityDialogSector');
        const titleEl = document.getElementById('identityDialogTitle');
        const mediaWrap = document.getElementById('identityDialogMedia');
        const imgEl = document.getElementById('identityDialogImg');
        const summaryEl = document.getElementById('identityDialogSummary');
        const roleEl = document.getElementById('identityDialogRole');
        const toolsEl = document.getElementById('identityDialogTools');
        const listEl = document.getElementById('identityDialogList');
        const availabilityEl = document.getElementById('identityDialogAvailability');
        const extBtn = document.getElementById('identityDialogExtBtn');
        const extLabel = document.getElementById('identityDialogExtLabel');

        const IDENTITIES = {
          'raiz-ambar': {
            monogram: 'RA',
            file: 'raiz-ambar.webp',
            behance: 'https://www.behance.net/gallery/235693465/RAIZ-AMBAR',
            title: 'Raíz Ámbar',
            sector: isEn ? 'Natural honey' : 'Miel natural',
            alt: isEn
              ? 'Raíz Ámbar visual identity: natural honey mark and packaging system'
              : 'Identidad visual de Raíz Ámbar: marca de miel natural y aplicación en empaque',
            summary: isEn
              ? 'Brand identity system created as part of the UVM Puebla Business Incubator brand-systems project, translating artisanal honey positioning into clean packaging and digital assets.'
              : 'Sistema de identidad desarrollado dentro del proyecto de sistemas de marca de la Incubadora de Negocios UVM Puebla, estructurado para etiquetado comercial y presencia digital.',
            role: isEn
              ? 'Visual identity, Illustrator brand guide & label system'
              : 'Identidad visual, manual normativo en Illustrator y sistema de etiqueta',
            tools: isEn
              ? 'Adobe Illustrator · UVM Puebla Incubator'
              : 'Adobe Illustrator · Incubadora UVM Puebla',
            items: isEn
              ? [
                  'Primary symbol, wordmark, and positive/negative monochrome lockups.',
                  'Normative brand manual in Adobe Illustrator with clear space and minimum sizes.',
                  'Vector production files structured for jar labels and social media.'
                ]
              : [
                  'Versión principal, variantes en alto contraste positivo y negativo.',
                  'Manual normativo en Adobe Illustrator con retícula, márgenes de respeto y usos incorrectos.',
                  'Archivos vectoriales ordenados para etiqueta de envase y formatos digitales.'
                ]
          },
          'zona-negocios': {
            monogram: 'ZN',
            file: 'zona-negocios.webp',
            title: 'Zona Negocios',
            sector: isEn ? 'University vodcast' : 'Vodcast universitario',
            alt: isEn
              ? 'Zona Negocios visual identity: modular monogram and digital brand applications'
              : 'Identidad visual de Zona Negocios: monograma modular y aplicaciones digitales',
            summary: isEn
              ? 'Bold modular monogram designed for a university business vodcast within the UVM Puebla Business Incubator brand-systems project, built for instant legibility on small thumbnails and avatars.'
              : 'Monograma modular diseñado para un vodcast universitario dentro del proyecto de sistemas de marca en la Incubadora UVM Puebla, pensado para lectura inmediata en miniaturas y avatares pequeños.',
            role: isEn
              ? 'Modular monogram, Illustrator brand guide & digital templates'
              : 'Monograma modular, manual normativo en Illustrator y aplicaciones digitales',
            tools: isEn
              ? 'Adobe Illustrator · UVM Puebla Incubator'
              : 'Adobe Illustrator · Incubadora UVM Puebla',
            items: isEn
              ? [
                  'Compact square monogram built on a strict geometric grid.',
                  'Normative brand guide in Adobe Illustrator covering color codes and typography.',
                  'Ready-to-use vector masters for thumbnails, lower thirds, and social profiles.'
                ]
              : [
                  'Monograma compacto trazado sobre retícula geométrica para escalar sin perder legibilidad.',
                  'Manual normativo en Adobe Illustrator con paleta exacta, tipografía y reglas de aplicación.',
                  'Maestros vectoriales listos para portadas de episodio, avatares y redes.'
                ]
          },
          keoh: {
            monogram: 'KH',
            file: 'keoh.webp',
            title: 'KEOH',
            sector: isEn ? 'Dental clinic' : 'Consultorio dental',
            alt: isEn
              ? 'KEOH visual identity: clinical hexagon mark and product packaging'
              : 'Identidad visual de KEOH: símbolo clínico hexagonal y aplicación en envase',
            summary: isEn
              ? 'Clean clinical mark and packaging identity built within the UVM Puebla Business Incubator brand-systems project, prioritizing optical clarity on small hygiene containers and clinical signage.'
              : 'Identidad clínica limpia construida dentro del proyecto de sistemas de marca en la Incubadora UVM Puebla, priorizando claridad óptica en envases pequeños y señalética de consultorio.',
            role: isEn
              ? 'Clinical mark, Illustrator brand guide & product application'
              : 'Símbolo clínico, manual normativo en Illustrator y aplicación en producto',
            tools: isEn
              ? 'Adobe Illustrator · UVM Puebla Incubator'
              : 'Adobe Illustrator · Incubadora UVM Puebla',
            items: isEn
              ? [
                  'Hexagonal clinical symbol paired with clean geometric typography.',
                  'Normative brand manual in Adobe Illustrator with monochrome safety variants.',
                  'Clean vector deliverables prepared for product bottles and clinical touchpoints.'
                ]
              : [
                  'Símbolo clínico hexagonal con tipografía geométrica de alta legibilidad.',
                  'Manual normativo en Adobe Illustrator con versiones monocromáticas de alto contraste.',
                  'Archivos vectoriales limpios listos para envases de producto y comunicación clínica.'
                ]
          },
          edenza: {
            monogram: 'ED',
            file: 'edenza.webp',
            behance: 'https://www.behance.net/gallery/233901949/EDENZA',
            title: 'Edenza',
            sector: isEn ? 'Natural cosmetics' : 'Cosmética natural',
            alt: isEn
              ? 'Edenza visual identity: botanical mark and natural cosmetics box packaging'
              : 'Identidad visual de Edenza: marca botánica y línea de empaque cosmético',
            summary: isEn
              ? 'Botanical visual identity standardized within the UVM Puebla Business Incubator brand-systems project, balancing editorial warmth with strict packaging hierarchy for natural skincare boxes.'
              : 'Identidad botánica estandarizada dentro del proyecto de sistemas de marca de la Incubadora UVM Puebla, equilibrando sobriedad editorial y jerarquía clara para empaque de cosmética natural.',
            role: isEn
              ? 'Botanical identity, Illustrator brand guide & packaging line'
              : 'Identidad botánica, manual normativo en Illustrator y línea de empaque',
            tools: isEn
              ? 'Adobe Illustrator · UVM Puebla Incubator'
              : 'Adobe Illustrator · Incubadora UVM Puebla',
            items: isEn
              ? [
                  'Botanical emblem and editorial wordmark with controlled proportions.',
                  'Normative brand manual in Adobe Illustrator documenting color, spacing, and misuse rules.',
                  'Print- and digital-ready vector system for botanical oil packaging.'
                ]
              : [
                  'Emblema botánico y logotipo editorial con proporciones controladas.',
                  'Manual normativo en Adobe Illustrator con códigos de color, área de respeto y usos incorrectos.',
                  'Sistema vectorial ordenado para cajas de producto y piezas digitales.'
                ]
          },
          belliora: {
            monogram: 'BL',
            file: 'belliora.webp',
            behance: 'https://www.behance.net/gallery/224766141/BELLIORA',
            title: 'Belliora',
            sector: isEn ? 'Handmade candles' : 'Velas artesanales',
            alt: isEn
              ? 'Belliora visual identity: editorial wordmark with integrated droplet inside the letter O'
              : 'Identidad visual de Belliora: logotipo editorial con gota integrada en la letra O',
            summary: isEn
              ? 'Brand for a handmade candle business run by an entrepreneur, built as an editorial serif wordmark with a droplet integrated inside the letter O, part of the UVM Puebla Incubator work.'
              : 'Marca de velas hechas a mano por una emprendedora: logotipo editorial con una gota integrada en la letra O, desarrollado dentro del trabajo con la Incubadora UVM Puebla.',
            role: isEn
              ? 'Editorial wordmark & Illustrator brand guidelines'
              : 'Logotipo editorial y manual normativo en Illustrator',
            tools: isEn
              ? 'Adobe Illustrator · UVM Puebla Incubator'
              : 'Adobe Illustrator · Incubadora UVM Puebla',
            items: isEn
              ? [
                  'Refined serif wordmark with custom geometric droplet integration.',
                  'Monochrome high-contrast lockups for dark and light backgrounds.',
                  'Normative guide in Adobe Illustrator with clear space and sizing rules.'
                ]
              : [
                  'Logotipo serif personalizado con integración geométrica de la gota.',
                  'Versiones monocromáticas en alto contraste para fondos claros y oscuros.',
                  'Manual normativo en Adobe Illustrator con área de respeto y tamaños mínimos.'
                ]
          },
          'casa-de-todos': {
            monogram: 'CT',
            file: 'casa-de-todos.webp',
            behance: 'https://www.behance.net/gallery/228680197/La-Casa-de-Todos',
            title: 'Casa de Todos',
            sector: isEn ? 'Geriatric care home' : 'Hogar geriátrico',
            alt: isEn
              ? 'Casa de Todos visual identity: geometric symbol combining people, home, and heart'
              : 'Identidad visual de Casa de Todos: símbolo geométrico que une figuras humanas, hogar y corazón',
            summary: isEn
              ? 'Identity for a geriatric home offering physiotherapy for older adults: two human figures, a home form, and a heart in one compact mark, part of the UVM Puebla Incubator work.'
              : 'Identidad de un hogar geriátrico con fisioterapia para adultos mayores: dos figuras humanas, la forma de un hogar y un corazón en un símbolo compacto, desarrollado dentro del trabajo con la Incubadora UVM Puebla.',
            role: isEn
              ? 'Geometric symbol & Illustrator brand guidelines'
              : 'Símbolo geométrico y manual normativo en Illustrator',
            tools: isEn
              ? 'Adobe Illustrator · UVM Puebla Incubator'
              : 'Adobe Illustrator · Incubadora UVM Puebla',
            items: isEn
              ? [
                  'Modular geometric symbol constructed for clean scaling from favicons to signage.',
                  'Color palette and monochrome positive/negative safety variants.',
                  'Vector production files organized in Adobe Illustrator.'
                ]
              : [
                  'Símbolo geométrico modular escalable desde avatar digital hasta señalética.',
                  'Paleta de color y variantes monocromáticas en positivo y negativo.',
                  'Archivos vectoriales listos para uso digital e impreso.'
                ]
          }
        };

        // Respaldo limpio para la portada manual 2:1 de Caso 01 (anto-sistema-portada.webp)
        const coverFrame = document.getElementById('antoCoverFrame');
        const coverImg = coverFrame?.querySelector('.bento-hero-cover');
        if (coverFrame && coverImg) {
          const markCoverBroken = () => coverFrame.classList.add('is-img-broken');
          const clearCoverBroken = () => coverFrame.classList.remove('is-img-broken');
          coverImg.addEventListener('error', markCoverBroken);
          coverImg.addEventListener('load', clearCoverBroken);
          if (coverImg.complete && coverImg.naturalWidth === 0) markCoverBroken();
        }

        // Fallback elegante si alguna imagen en assets/identidades/ todavía no ha sido subida
        document.querySelectorAll('.bento-media img').forEach((cardImg) => {
          const box = cardImg.closest('.bento-media');
          if (!box) return;
          const markBroken = () => box.classList.add('is-img-broken');
          const clearBroken = () => box.classList.remove('is-img-broken');
          cardImg.addEventListener('error', markBroken);
          cardImg.addEventListener('load', clearBroken);
          if (cardImg.complete && cardImg.naturalWidth === 0) markBroken();
        });

        let lastTrigger = null;

        if (imgEl && mediaWrap) {
          imgEl.addEventListener('error', () => mediaWrap.classList.add('is-img-broken'));
          imgEl.addEventListener('load', () => mediaWrap.classList.remove('is-img-broken'));
        }

        function openIdentity(id, triggerEl) {
          const data = IDENTITIES[id];
          if (!data) return;
          lastTrigger = triggerEl || null;

          if (sectorEl) sectorEl.textContent = data.sector;
          if (titleEl) titleEl.textContent = data.title;
          if (summaryEl) summaryEl.textContent = data.summary;
          if (roleEl) roleEl.textContent = data.role;
          if (toolsEl) toolsEl.textContent = data.tools;

          if (mediaWrap) {
            mediaWrap.classList.remove('is-img-broken');
            mediaWrap.setAttribute('data-monogram', data.monogram);
            mediaWrap.setAttribute('data-ratio', (id === 'keoh' || id === 'edenza') ? 'wide' : 'square');
          }
          if (imgEl) {
            imgEl.setAttribute('alt', data.alt);
            imgEl.setAttribute('src', `${prefix}${data.file}`);
          }

          if (listEl) {
            listEl.replaceChildren();
            data.items.forEach((text) => {
              const li = document.createElement('li');
              li.textContent = text;
              listEl.appendChild(li);
            });
          }

          if (extBtn && extLabel) {
            if (data.behance) {
              extBtn.setAttribute('href', data.behance);
              extBtn.setAttribute('target', '_blank');
              extBtn.setAttribute('rel', 'noopener noreferrer');
              extBtn.setAttribute('aria-label', isEn
                ? `View ${data.title} on Behance (opens in a new tab)`
                : `Ver ${data.title} en Behance (abre en una pestaña nueva)`);
              extLabel.textContent = isEn ? 'View on Behance ↗' : 'Ver en Behance ↗';
              if (availabilityEl) availabilityEl.hidden = true;
            } else {
              const subject = encodeURIComponent(isEn
                ? `Brand sample request — ${data.title}`
                : `Solicitud de muestra — ${data.title}`);
              extBtn.setAttribute('href', `mailto:hola@antoniotoxqui.com?subject=${subject}`);
              extBtn.removeAttribute('target');
              extBtn.removeAttribute('rel');
              extBtn.setAttribute('aria-label', isEn
                ? `Request ${data.title} brand sample by email`
                : `Pedir muestra de ${data.title} por correo`);
              extLabel.textContent = isEn ? 'Request PDF by email' : 'Pedir muestra por correo';
              if (availabilityEl) {
                availabilityEl.textContent = isEn
                  ? 'No public Behance board yet — PDF sample available upon request.'
                  : 'Sin lámina pública en Behance — muestra PDF disponible por correo.';
                availabilityEl.hidden = false;
              }
            }
          }

          dialog.showModal();
          closeBtn?.focus();
        }

        const preloaded = new Set();
        function preloadIdentity(id) {
          const data = IDENTITIES[id];
          if (!data || preloaded.has(id)) return;
          preloaded.add(id);
          const pre = new Image();
          pre.src = `${prefix}${data.file}`;
        }

        triggers.forEach((btn) => {
          btn.addEventListener('pointerenter', () => preloadIdentity(btn.dataset.identityId), { passive: true });
          btn.addEventListener('focus', () => preloadIdentity(btn.dataset.identityId));
          btn.addEventListener('click', () => {
            openIdentity(btn.dataset.identityId, btn);
          });
        });

        closeBtn?.addEventListener('click', () => dialog.close());
        dialog.addEventListener('click', (e) => {
          if (e.target === dialog) dialog.close();
        });
        dialog.addEventListener('close', () => {
          if (lastTrigger && typeof lastTrigger.focus === 'function') {
            lastTrigger.focus();
          }
        });
      })();

}
