(() => {
  try {
    const saved = localStorage.getItem('anto-theme');
    document.documentElement.dataset.theme = (saved === 'dark' || saved === 'mineral')
      ? saved
      : 'dark';
  } catch {
    document.documentElement.dataset.theme = 'dark';
  }
})();
