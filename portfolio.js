(() => {
  const key = 'pv-theme';
  const root = document.documentElement;
  const media = matchMedia('(prefers-color-scheme: dark)');
  let saved = null;
  try { saved = localStorage.getItem(key); } catch (_) {}
  if (saved !== 'dark' && saved !== 'light') saved = null;
  const paint = () => {
    const chosen = saved || (media.matches ? 'dark' : 'light');
    root.dataset.theme = chosen;
    document.querySelector('[data-theme-toggle]')?.setAttribute('aria-pressed', String(chosen === 'dark'));
  };
  paint();
  document.addEventListener('DOMContentLoaded', () => {
    const button = document.querySelector('[data-theme-toggle]');
    button.hidden = false;
    paint();
    button.addEventListener('click', () => {
      saved = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(key, saved); } catch (_) {}
      paint();
    });
    media.addEventListener('change', paint);
  });
})();
