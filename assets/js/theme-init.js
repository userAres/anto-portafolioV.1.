(() => {
  const getSystemTheme = () => (
    window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches
      ? 'mineral'
      : 'dark'
  );
  try {
    const saved = localStorage.getItem('anto-theme');
    document.documentElement.dataset.theme = (saved === 'dark' || saved === 'mineral')
      ? saved
      : getSystemTheme();
  } catch {
    document.documentElement.dataset.theme = getSystemTheme();
  }
})();
