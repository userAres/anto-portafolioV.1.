export function initContact({ isEn, showToast }) {
      // 4. Copiado de Correo con Morphing CopyIcon + Toast compartido (Hero y Footer)
      const bindEmailCopy = (btnId, statusId) => {
        const copyBtn = document.getElementById(btnId);
        const copyStatus = document.getElementById(statusId);
        if (!copyBtn || !copyStatus) return;
        let resetTimer;

        copyBtn.addEventListener('click', async () => {
          const email = copyBtn.getAttribute('data-email') || 'hola@antoniotoxqui.com';
          window.clearTimeout(resetTimer);

          try {
            if (navigator.clipboard?.writeText) {
              await navigator.clipboard.writeText(email);
            } else {
              const temp = document.createElement('textarea');
              temp.value = email;
              temp.setAttribute('readonly', '');
              temp.style.position = 'fixed';
              temp.style.opacity = '0';
              document.body.appendChild(temp);
              temp.select();
              document.execCommand('copy');
              document.body.removeChild(temp);
            }
            copyBtn.classList.add('is-copied');
            copyStatus.textContent = isEn ? '✓ Email copied!' : '✓ ¡Correo copiado!';
            showToast({
              title: isEn ? 'Email copied' : 'Correo copiado',
              description: isEn ? `${email} is ready to paste.` : `${email} listo en tu portapapeles.`,
              variant: 'success',
              duration: 3200
            });
          } catch {
            copyStatus.textContent = email;
            showToast({
              title: isEn ? 'Direct contact' : 'Contacto directo',
              description: isEn ? `Write to ${email}` : `Escribe a ${email}`,
              variant: 'info',
              duration: 3800
            });
          }

          resetTimer = window.setTimeout(() => {
            copyBtn.classList.remove('is-copied');
            copyStatus.textContent = email;
          }, 2600);
        });
      };

      bindEmailCopy('copyEmailBtn', 'copyStatus');
      bindEmailCopy('copyEmailHeroBtn', 'copyHeroStatus');


      // Modal nativo de Aviso de Privacidad
      (function () {
        const openBtn = document.getElementById('openPrivacyBtn');
        const closeBtn = document.getElementById('closePrivacyBtn');
        const dialog = document.getElementById('privacyDialog');
        if (!openBtn || !dialog) return;

        openBtn.addEventListener('click', () => {
          dialog.showModal();
          closeBtn?.focus();
        });
        closeBtn?.addEventListener('click', () => dialog.close());
        dialog.addEventListener('click', (e) => {
          if (e.target === dialog) dialog.close();
        });
        dialog.addEventListener('close', () => openBtn.focus());
      })();

      window.antoUI?.hydrateWhatsApp();
}
