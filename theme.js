(() => {
  const root = document.documentElement;
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  const storageKey = 'kseniatri-theme';
  const browserColor = document.querySelector('meta[name="theme-color"]');
  let preference;
  let button;

  function readPreference() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (saved?.systemDark === system.matches && ['light', 'dark'].includes(saved.theme)) {
        return saved.theme;
      }
    } catch {}
  }

  function applyTheme() {
    const theme = preference ?? (system.matches ? 'dark' : 'light');
    root.dataset.theme = theme;
    if (browserColor) {
      const tennis = root.dataset.palette === 'tennis';
      browserColor.content = tennis
        ? (theme === 'dark' ? '#10120f' : '#1c2019')
        : (theme === 'dark' ? '#21182d' : '#f3edff');
    }
    if (button) {
      const label = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
      button.setAttribute('aria-label', label);
      button.title = label;
    }
  }

  preference = readPreference();
  applyTheme();

  function updateCopyrightYear() {
    const year = String(new Date().getFullYear());
    document.querySelectorAll('[data-current-year]').forEach((element) => {
      element.textContent = year;
    });
  }

  document.addEventListener('visibilitychange', updateCopyrightYear);
  window.addEventListener('pageshow', updateCopyrightYear);
  window.setInterval(updateCopyrightYear, 60 * 60 * 1000);

  document.addEventListener('DOMContentLoaded', () => {
    updateCopyrightYear();
    button = document.querySelector('.theme-toggle');
    applyTheme();
    if (!button) return;
    button.hidden = false;
    button.addEventListener('click', () => {
      preference = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem(storageKey, JSON.stringify({ theme: preference, systemDark: system.matches }));
      } catch {}
      applyTheme();
    });
  });

  system.addEventListener('change', () => {
    preference = undefined;
    try {
      localStorage.removeItem(storageKey);
    } catch {}
    applyTheme();
  });

  function syncPreference() {
    preference = readPreference();
    applyTheme();
  }

  window.addEventListener('storage', (event) => {
    if (event.key === storageKey || event.key === null) syncPreference();
  });
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) syncPreference();
  });
})();
