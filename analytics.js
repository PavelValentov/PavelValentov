// Both public domains serve these same files. Bind the GA4 stream to the page
// hostname and load Google only after a visitor explicitly allows analytics.
(() => {
  const host = window.location.hostname.toLowerCase();
  const measurementId = host === 'valentov.ru' || host === 'www.valentov.ru'
    ? 'G-WY05MYWFZF'
    : host === 'valentov.com' || host === 'www.valentov.com'
      ? 'G-0L0T6BWSEK'
      : null;
  if (!measurementId) return;

  const choiceKey = 'valentov-analytics-consent-v1';
  const sessionDenialKey = 'valentov-analytics-denied-this-tab-v1';
  const isRussian = document.documentElement.lang.toLowerCase().startsWith('ru');
  const isChinese = document.documentElement.lang.toLowerCase().startsWith('zh');
  const copy = isChinese ? {
    prompt: '只有在您同意后，Google Analytics 4 才会统计访问。在您选择之前，不会向 Google 发送数据。您的选择保存在此浏览器中，可以随时更改。',
    allow: '允许', decline: '拒绝', settings: '分析设置',
    storageErrorDenied: '浏览器未能保存选择。此标签页的访问统计已关闭；下次访问时请检查设置。',
    storageErrorGranted: '浏览器未能保存选择。访问统计仅在此页面启用；下次访问时会再次询问。',
  } : isRussian ? {
    prompt: 'Google Analytics 4 измеряет посещения только с вашего согласия. До выбора данные в Google не отправляются. Выбор сохраняется в этом браузере, его можно изменить.',
    allow: 'Разрешить', decline: 'Отклонить', settings: 'Настройки аналитики',
    storageErrorDenied: 'Не удалось сохранить выбор в браузере. Аналитика выключена для этой вкладки; проверьте настройки при следующем посещении.',
    storageErrorGranted: 'Не удалось сохранить выбор в браузере. Аналитика включена только на этой странице; при следующем посещении выбор потребуется снова.',
  } : {
    prompt: 'Google Analytics 4 measures visits only if you allow it. Nothing is sent to Google before your choice. Your choice stays in this browser and can be changed later.',
    allow: 'Allow', decline: 'Decline', settings: 'Analytics settings',
    storageErrorDenied: 'This browser could not save your choice. Analytics is off in this tab; check settings on your next visit.',
    storageErrorGranted: 'This browser could not save your choice. Analytics is on for this page only; you will be asked again next time.',
  };
  function savedChoice() {
    // A stale grant must not auto-start the tag when storage has become unwritable.
    try {
      if (window.sessionStorage.getItem(sessionDenialKey) === 'denied') return 'denied';
    } catch { /* The storage probe below still fails closed for a stale grant. */ }
    try {
      const saved = window.localStorage.getItem(choiceKey);
      if (saved !== 'granted') return saved;
      // Probe the actual consent key: another key may be writable while a
      // stale grant on this key is locked against refusal.
      window.localStorage.setItem(choiceKey, 'granted');
      return window.localStorage.getItem(choiceKey) === 'granted' ? 'granted' : null;
    } catch { return null; }
  }
  let choice = savedChoice();
  let loaded = false;

  function loadTag() {
    if (loaded) return;
    loaded = true;
    window[`ga-disable-${measurementId}`] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
    window.gtag('consent', 'update', { analytics_storage: 'granted' });
    window.gtag('js', new Date());
    window.gtag('config', measurementId, { ads_data_redaction: true, allow_google_signals: false });

    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
    document.head.appendChild(script);
  }

  function setChoice(next) {
    choice = next;
    if (next === 'denied') {
      // Consent Mode updates the choice; ga-disable stops further hits from the
      // already loaded tag, including its cookieless denied-state pings.
      window[`ga-disable-${measurementId}`] = true;
      if (loaded) window.gtag('consent', 'update', { analytics_storage: 'denied' });
    }
    let saved = false;
    try {
      window.localStorage.setItem(choiceKey, next);
      saved = window.localStorage.getItem(choiceKey) === next;
    } catch { /* Surface the failure and keep this page safe. */ }
    if (next === 'denied') {
      try {
        if (saved) window.sessionStorage.removeItem(sessionDenialKey);
        else window.sessionStorage.setItem(sessionDenialKey, 'denied');
      } catch { /* An unwritable grant is ignored by savedChoice on reload. */ }
    } else {
      try { window.sessionStorage.removeItem(sessionDenialKey); } catch { /* No auto-grant if storage fails later. */ }
      loadTag();
    }
    if (!saved) {
      storageError.textContent = next === 'denied' ? copy.storageErrorDenied : copy.storageErrorGranted;
      storageError.hidden = false;
      banner.hidden = false;
      settings.hidden = true;
      return;
    }
    storageError.hidden = true;
    banner.hidden = true;
    settings.hidden = false;
    if (next === 'denied' && loaded) window.location.reload();
  }

  const banner = document.createElement('div');
  banner.className = 'analytics-consent';
  banner.setAttribute('role', 'region');
  banner.setAttribute('aria-label', copy.settings);
  const prompt = document.createElement('p');
  prompt.textContent = copy.prompt;
  banner.appendChild(prompt);
  const storageError = document.createElement('p');
  storageError.className = 'analytics-consent__storage-error';
  storageError.setAttribute('role', 'status');
  storageError.textContent = copy.storageErrorDenied;
  storageError.hidden = true;
  banner.appendChild(storageError);
  const allow = document.createElement('button');
  allow.type = 'button';
  allow.textContent = copy.allow;
  allow.addEventListener('click', () => setChoice('granted'));
  banner.appendChild(allow);
  const decline = document.createElement('button');
  decline.type = 'button';
  decline.textContent = copy.decline;
  decline.addEventListener('click', () => setChoice('denied'));
  banner.appendChild(decline);

  const settings = document.createElement('button');
  settings.type = 'button';
  settings.className = 'analytics-settings';
  settings.textContent = copy.settings;
  settings.addEventListener('click', () => { banner.hidden = false; settings.hidden = true; allow.focus(); });

  function mount() {
    document.body.appendChild(banner);
    document.body.appendChild(settings);
    banner.hidden = choice === 'granted' || choice === 'denied';
    settings.hidden = !banner.hidden;
    if (choice === 'granted') loadTag();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true });
  else mount();
})();
