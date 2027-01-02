(() => {
  'use strict';
  const site = 'https://heartandheat-interiors.com';
  if (location.origin !== site || !['/', '/index.html', '/en/', '/en/index.html'].includes(location.pathname)) return;
  const panel = document.getElementById('optional-views');
  const settings = document.getElementById('view-settings');
  if (!panel || !settings) return;
  const key = 'hh-views-v1';
  let sent = false;
  function channel() {
    const source = new URLSearchParams(location.search).get('utm_source')?.toLowerCase();
    if (['instagram', 'facebook', 'pinterest', 'linkedin', 'tiktok', 'google', 'bing', 'newsletter', 'qr'].includes(source)) return source;
    if (!document.referrer) return 'direct';
    try {
      const url = new URL(document.referrer);
      if (url.origin === site) return 'direct';
      const host = url.hostname;
      if (/(^|\.)google\.(at|de|ch|com|co\.uk)$/.test(host)) return 'google';
      for (const name of ['instagram', 'facebook', 'pinterest', 'linkedin', 'tiktok', 'bing']) {
        if (host === name + '.com' || host.endsWith('.' + name + '.com')) return name;
      }
    } catch { return 'direct'; }
    return 'external';
  }
  function record() {
    if (sent) return;
    sent = true;
    fetch('https://hh-website-statistik.mario-wintersteller.chatgpt.site/page-view', {
      method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer',
      redirect: 'error', keepalive: true, mode: 'cors', body: channel()
    }).catch(() => {});
  }
  function choose(value) {
    try { sessionStorage.setItem(key, value); } catch { /* No persistent fallback. */ }
    panel.hidden = true;
    if (value === 'yes') record();
    settings.focus({preventScroll:true});
  }
  panel.querySelector('[data-accept]').addEventListener('click', () => choose('yes'));
  panel.querySelector('[data-decline]').addEventListener('click', () => choose('no'));
  settings.hidden = false;
  settings.addEventListener('click', () => {
    panel.hidden = false;
    panel.querySelector('[data-decline]').focus({preventScroll:true});
  });
  let value;
  try { value = sessionStorage.getItem(key); } catch { /* Prompt without storing. */ }
  if (value === 'yes') record();
  else if (value !== 'no') panel.hidden = false;
})();
