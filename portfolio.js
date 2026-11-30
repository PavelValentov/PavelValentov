(() => {
  const key = 'pv-theme';
  const root = document.documentElement;
  const languages = ['en', 'ru', 'zh'];
  const languageKey = 'pv-lang';
  const remembered = () => {
    let value = null;
    try { value = localStorage.getItem(languageKey); } catch (_) {}
    if (languages.includes(value)) return value;
    const match = document.cookie.match(/(?:^|;\s*)pv_lang=(en|ru|zh)(?:;|$)/);
    return match ? match[1] : null;
  };
  const go = lang => { if (lang !== 'en') location.replace('/' + lang + '/' + location.search + location.hash); };
  // Only the neutral homepage is eligible for automatic selection. A link
  // copied from any localized URL must never be redirected by country.
  if (location.pathname === '/') {
    const chosen = remembered();
    if (chosen) go(chosen);
    else {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 1200);
      fetch('/__visitor-country', { method: 'HEAD', cache: 'no-store', credentials: 'same-origin', signal: controller.signal })
        .then(response => {
          if (!response.ok || remembered()) return;
          const country = response.headers.get('X-Visitor-Country')?.trim().toUpperCase();
          go(country === 'RU' ? 'ru' : country === 'CN' ? 'zh' : 'en');
        })
        .catch(() => {})
        .finally(() => clearTimeout(timeout));
    }
  }
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[data-language]');
    const language = link?.dataset.language;
    if (!languages.includes(language)) return;
    try { localStorage.setItem(languageKey, language); } catch (_) {}
    document.cookie = 'pv_lang=' + language + '; Max-Age=31536000; Path=/; SameSite=Lax; Secure';
  });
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
