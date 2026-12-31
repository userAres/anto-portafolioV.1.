(function () {
  'use strict';

  const htmlEl = document.documentElement;
  const themeBtn = document.getElementById('linksThemeToggle');
  const controller = new AbortController();
  const { signal } = controller;

  function syncThemeUI(theme, persist) {
    const normalized = theme === 'mineral' ? 'mineral' : 'dark';
    htmlEl.dataset.theme = normalized;
    if (persist) {
      try { localStorage.setItem('anto-theme', normalized); } catch {}
    }
    const isDark = normalized === 'dark';
    if (themeBtn) {
      themeBtn.setAttribute('aria-pressed', String(isDark));
      themeBtn.setAttribute('aria-label', isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro');
    }
    const color = isDark ? '#151515' : '#F5F5F5';
    document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
      meta.setAttribute('content', color);
    });
  }

  function propagateUtm() {
    const raw = new URLSearchParams(window.location.search).get('utm_source');
    const source = (raw || '').trim().replace(/[^a-zA-Z0-9_-]/g, '') || 'links';
    document.querySelectorAll('a[data-utm-internal]').forEach((link) => {
      const href = link.getAttribute('href');
      if (!href) return;
      try {
        const url = new URL(href, window.location.origin);
        url.searchParams.set('utm_source', source);
        url.searchParams.set('utm_medium', 'link_in_bio');
        link.setAttribute('href', `${url.pathname}${url.search}${url.hash}`);
      } catch {}
    });
  }

  async function copyEmail(email) {
    if (!email) return;
    try {
      if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
        throw new Error('Clipboard API unavailable');
      }
      await navigator.clipboard.writeText(email);
      window.antoUI?.showToast({
        title: 'Correo copiado',
        description: email,
        variant: 'success',
        duration: 2600
      });
    } catch {
      window.location.href = `mailto:${email}`;
    }
  }

  const yearEl = document.getElementById('linksYear');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  syncThemeUI(htmlEl.dataset.theme, false);
  propagateUtm();

  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    if (target.closest('#linksThemeToggle')) {
      const next = htmlEl.dataset.theme === 'dark' ? 'mineral' : 'dark';
      syncThemeUI(next, true);
      return;
    }

    const copyBtn = target.closest('[data-copy-email]');
    if (copyBtn) {
      copyEmail(copyBtn.getAttribute('data-copy-email'));
    }
  }, { signal });

  const mediaQuery = window.matchMedia?.('(prefers-color-scheme: light)');
  mediaQuery?.addEventListener?.('change', (e) => {
    try {
      if (localStorage.getItem('anto-theme')) return;
    } catch {}
    syncThemeUI(e.matches ? 'mineral' : 'dark', false);
  }, { signal });

  window.addEventListener('pageshow', (e) => {
    if (e.persisted) syncThemeUI(htmlEl.dataset.theme, false);
  }, { signal });
})();
