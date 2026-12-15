// Romanian-only website with a fixed light appearance.
(() => {
  document.documentElement.lang = 'ro';
  document.documentElement.dataset.theme = 'light';
  document.documentElement.dataset.themeMode = 'light';
  window.neverTypePreferences = {
    text: source => source,
    translate: () => {},
    language: 'ro'
  };
})();
