(() => {
  try {
    const saved = localStorage.getItem('anto-theme');
    document.documentElement.dataset.theme = (saved === 'dark' || saved === 'mineral')
      ? saved
      : (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'mineral');
  } catch {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.dataset.theme = prefersDark ? 'dark' : 'mineral';
  }
})();
