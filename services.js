(() => {
  'use strict';
  const production = location.origin === 'https://wishaigame.com';
  const measurementId = 'G-WZCK5GYWYN';
  const baiduSiteId = '0ee1ec1c5c7438b2e3e50558090385ff';
  const storageKey = 'mai:privacy:v1';
  const footer = document.querySelector('.site-privacy');
  const ad = document.querySelector('.lobby-ad');
  let analyticsLoaded = false;
  let adsLoaded = false;

  function readChoice() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (typeof saved?.analytics === 'boolean' && typeof saved?.ads === 'boolean') return saved;
    } catch {
      // Storage may be disabled. In that case the choice lasts for this page.
    }
    return null;
  }

  function loadScript(url, onError) {
    const existing = Array.from(document.scripts || []).find(script => script.src === url);
    if (existing) return existing;
    const script = document.createElement('script');
    script.async = true;
    script.src = url;
    script.referrerPolicy = 'strict-origin';
    if (onError) {
      script.crossOrigin = 'anonymous';
      script.onerror = onError;
    }
    document.head.append(script);
  }

  function startAnalytics() {
    analyticsLoaded = true;
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    let referrer = '';
    if (document.referrer) {
      const from = new URL(document.referrer);
      referrer = from.origin === location.origin ? from.origin + from.pathname : from.origin;
    }
    // Don't include invitation codes, query parameters or fragments in page views.
    gtag('js', new Date());
    gtag('config', measurementId, {
      page_location: location.origin + location.pathname,
      page_referrer: referrer,
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    loadScript('https://www.googletagmanager.com/gtag/js?id=' + measurementId);

    // Keep the same consent gate as GA4 and do not send query strings or fragments.
    // The global guard also prevents duplicate loads if this shared file is included twice.
    if (window.__maiBaiduAnalyticsLoaded) return;
    window.__maiBaiduAnalyticsLoaded = true;
    const baiduScript = document.querySelector('script[src*="hm.baidu.com/hm.js"]');
    if (baiduScript) return;
    window._hmt = window._hmt || [];
    window._hmt.push(['_setAutoPageview', false]);
    window._hmt.push(['_trackPageview', location.pathname || '/']);
    const hm = document.createElement('script');
    hm.async = true;
    hm.src = 'https://hm.baidu.com/hm.js?' + baiduSiteId;
    hm.referrerPolicy = 'strict-origin';
    hm.dataset.maiBaiduStat = 'true';
    document.head.append(hm);
  }

  function startAds() {
    adsLoaded = true;
    const slot = ad.querySelector('ins.adsbygoogle');
    ad.hidden = false;
    loadScript('https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' +
      slot.dataset.adClient, () => { ad.hidden = true; });
    (window.adsbygoogle = window.adsbygoogle || []).push({});
  }

  function apply(choice) {
    if (!production) return;
    // Reload only the non-game pages when an already running service is revoked.
    // In another tab with an active game, stop future analytics without interrupting the game.
    if (analyticsLoaded && !choice?.analytics) window['ga-disable-' + measurementId] = true;
    if (footer && ((analyticsLoaded && !choice?.analytics) || (adsLoaded && !choice?.ads))) {
      location.reload();
      return;
    }
    if (choice?.analytics) {
      window['ga-disable-' + measurementId] = false;
      if (!analyticsLoaded) startAnalytics();
    }
    if (choice?.ads && ad && !adsLoaded) startAds();
  }

  let choice = readChoice();
  let panel;
  function showOptions(expanded) {
    panel.hidden = false;
    panel.querySelector('.privacy-options').hidden = !expanded;
    panel.querySelector('[data-action=customize]').hidden = expanded;
    panel.querySelector('[data-action=save]').hidden = !expanded;
    panel.querySelector('[name=analytics]').checked = !!choice?.analytics;
    panel.querySelector('[name=ads]').checked = !!choice?.ads;
    if (expanded) panel.querySelector('[name=analytics]').focus();
  }

  // Keep prompts and ads out of the play area, including direct game links.
  if (footer) {
    const settings = document.createElement('button');
    settings.type = 'button';
    settings.textContent = '隐私设置';
    settings.addEventListener('click', () => showOptions(true));
    footer.append(settings);
    panel = document.createElement('aside');
    panel.className = 'privacy-panel';
    panel.setAttribute('aria-label', '隐私选择');
    panel.hidden = true;
    panel.innerHTML = `
      <div class="privacy-copy">
        <strong>由你选择</strong>
        <div>Google 和百度可使用 Cookie 统计访问量，Google 也可在大厅展示广告。拒绝也能玩。
          <a href="/privacy.html">隐私说明</a>
        </div>
        <div class="privacy-options" hidden>
          <label><input type="checkbox" name="analytics">访问统计</label>
          <label><input type="checkbox" name="ads">展示广告</label>
        </div>
      </div>
      <div class="privacy-actions">
        <button type="button" data-action="customize">自定义</button>
        <button type="button" data-action="save" hidden>保存选择</button>
        <button type="button" data-action="reject">全部拒绝</button>
        <button type="button" data-action="accept">全部同意</button>
      </div>`;
    document.body.append(panel);
    panel.addEventListener('click', event => {
      const action = event.target.dataset.action;
      if (!action) return;
      if (action === 'customize') return showOptions(true);
      const selected = name => action === 'accept' ||
        (action === 'save' && panel.querySelector('[name=' + name + ']').checked);
      choice = { analytics: selected('analytics'), ads: selected('ads') };
      try {
        localStorage.setItem(storageKey, JSON.stringify(choice));
      } catch {
        // A full store can reject a write but still return an old opt-in on reload.
        const saved = readChoice();
        if ((saved?.analytics && !choice.analytics) || (saved?.ads && !choice.ads)) {
          try { localStorage.removeItem(storageKey); } catch { /* storage disabled */ }
        }
      }
      panel.hidden = true;
      apply(choice);
    });
    if (!choice) showOptions(false);
  }

  function refreshChoice() {
    choice = readChoice();
    if (panel) {
      if (choice) panel.hidden = true;
      else showOptions(false);
    }
    apply(choice);
  }
  window.addEventListener('storage', event => {
    if (event.key === storageKey || event.key === null) refreshChoice();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) refreshChoice();
  });
  apply(choice);
})();
