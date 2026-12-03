/**
 * MarginLedger — Consent Mode v2, Analytics, AdSense & Affiliate Telemetry
 * Zero dependencies. Strictly respects user consent and avoids broken ad boxes.
 */
(function () {
  const CONSENT_KEY = 'ml_consent_v1';
  const EVENT_LOG_KEY = 'ml_event_log_v1';
  const MAX_LOG_ENTRIES = 100;

  const cfg = window.__ML_CONFIG__ || {};
  const loadedScripts = {
    ga4: false,
    clarity: false,
    goatcounter: false,
    adsense: false,
  };

  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = window.gtag || gtag;

  function readConsent() {
    try {
      const raw = localStorage.getItem(CONSENT_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (typeof parsed === 'object' && parsed !== null) {
        return {
          analytics: Boolean(parsed.analytics),
          ads: Boolean(parsed.ads),
          updatedAt: parsed.updatedAt || null,
        };
      }
    } catch (_) {
      // Ignore storage access errors
    }
    return null;
  }

  function writeConsent(consent) {
    const record = {
      analytics: Boolean(consent.analytics),
      ads: Boolean(consent.ads),
      updatedAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(CONSENT_KEY, JSON.stringify(record));
    } catch (_) {
      // Ignore quota/private mode errors
    }
    applyConsent(record);
    return record;
  }

  function applyConsent(record) {
    const analyticsState = record && record.analytics ? 'granted' : 'denied';
    const adsState = record && record.ads ? 'granted' : 'denied';

    window.gtag('consent', 'update', {
      analytics_storage: analyticsState,
      ad_storage: adsState,
      ad_user_data: adsState,
      ad_personalization: adsState,
    });

    if (record && record.analytics) {
      loadGa4();
      loadClarity();
    }
    if (record && record.ads) {
      loadAdsense();
    }

    // GoatCounter is cookieless & privacy-friendly
    loadGoatCounter();

    window.dispatchEvent(new CustomEvent('ml:consent-updated', { detail: record }));
  }

  function injectScript(src, attrs = {}) {
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    for (const [k, v] of Object.entries(attrs)) {
      if (v === true) s.setAttribute(k, '');
      else if (v !== false && v != null) s.setAttribute(k, String(v));
    }
    document.head.appendChild(s);
    return s;
  }

  function loadGa4() {
    if (loadedScripts.ga4 || !cfg.ga4MeasurementId) return;
    loadedScripts.ga4 = true;
    injectScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(cfg.ga4MeasurementId)}`);
    window.gtag('js', new Date());
    window.gtag('config', cfg.ga4MeasurementId, {
      anonymize_ip: true,
      send_page_view: true,
    });
  }

  function loadClarity() {
    if (loadedScripts.clarity || !cfg.clarityProjectId) return;
    loadedScripts.clarity = true;
    (function (c, l, a, r, i, t, y) {
      c[a] =
        c[a] ||
        function () {
          (c[a].q = c[a].q || []).push(arguments);
        };
      t = l.createElement(r);
      t.async = 1;
      t.src = 'https://www.clarity.ms/tag/' + encodeURIComponent(i);
      y = l.getElementsByTagName(r)[0];
      y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', cfg.clarityProjectId);
  }

  function loadGoatCounter() {
    if (loadedScripts.goatcounter || !cfg.goatcounterSite) return;
    loadedScripts.goatcounter = true;
    const endpoint = cfg.goatcounterSite.startsWith('http')
      ? cfg.goatcounterSite
      : `https://${cfg.goatcounterSite}.goatcounter.com/count`;
    injectScript('https://gc.zgo.at/count.js', { 'data-goatcounter': endpoint });
  }

  function normalizePubId(raw) {
    if (!raw) return '';
    const trimmed = String(raw).trim();
    return trimmed.startsWith('ca-pub-') ? trimmed : `ca-pub-${trimmed.replace(/^pub-/, '')}`;
  }

  function loadAdsense() {
    const pubId = normalizePubId(cfg.adsensePublisherId);
    if (!pubId) return;

    const slots = document.querySelectorAll('.ml-ad-slot');
    slots.forEach((slot) => {
      slot.hidden = false;
      if (!slot.querySelector('ins.adsbygoogle')) {
        const format = slot.getAttribute('data-ad-format') || 'auto';
        const ins = document.createElement('ins');
        ins.className = 'adsbygoogle';
        ins.style.display = 'block';
        ins.setAttribute('data-ad-client', pubId);
        ins.setAttribute('data-ad-format', format);
        ins.setAttribute('data-full-width-responsive', 'true');
        slot.appendChild(ins);
      }
    });

    if (!loadedScripts.adsense) {
      loadedScripts.adsense = true;
      injectScript(
        `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(pubId)}`,
        { crossorigin: 'anonymous' },
      );
    }

    try {
      slots.forEach(() => {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      });
    } catch (_) {
      // AdSense script will pick up queued pushes when ready
    }
  }

  function getEventLog() {
    try {
      const raw = localStorage.getItem(EVENT_LOG_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  function appendEventLog(entry) {
    try {
      const log = getEventLog();
      log.unshift(entry);
      if (log.length > MAX_LOG_ENTRIES) log.length = MAX_LOG_ENTRIES;
      localStorage.setItem(EVENT_LOG_KEY, JSON.stringify(log));
    } catch (_) {
      // Ignore storage errors
    }
  }

  function clearEventLog() {
    try {
      localStorage.removeItem(EVENT_LOG_KEY);
    } catch (_) {
      // Ignore
    }
    window.dispatchEvent(new CustomEvent('ml:event-logged'));
  }

  function track(eventName, params = {}) {
    const consent = readConsent();
    const payload = {
      ...params,
      page_path: window.location.pathname,
    };

    const entry = {
      timestamp: new Date().toISOString(),
      event: eventName,
      params: payload,
      ga4Dispatched: Boolean(cfg.ga4MeasurementId && consent && consent.analytics),
    };
    appendEventLog(entry);

    if (cfg.ga4MeasurementId && consent && consent.analytics) {
      window.gtag('event', eventName, payload);
    }

    window.dispatchEvent(new CustomEvent('ml:event-logged', { detail: entry }));
    return entry;
  }

  function bindOutboundTracking() {
    document.addEventListener('click', (ev) => {
      const link = ev.target.closest('a[data-affiliate], a[data-pro-cta]');
      if (!link) return;
      if (link.hasAttribute('data-affiliate')) {
        track('affiliate_click', {
          partner: link.getAttribute('data-affiliate'),
          placement: link.getAttribute('data-placement') || 'contextual',
          destination: link.href,
        });
      } else if (link.hasAttribute('data-pro-cta')) {
        track('pro_cta_click', {
          placement: link.getAttribute('data-placement') || 'banner',
          destination: link.href,
        });
      }
    });
  }

  function initConsentUi() {
    const banner = document.getElementById('ml-consent-banner');
    const dialog = document.getElementById('ml-consent-dialog');
    const cbAnalytics = document.getElementById('ml-pref-analytics');
    const cbAds = document.getElementById('ml-pref-ads');

    const hideBanner = () => {
      if (banner) banner.hidden = true;
    };

    const openPreferences = () => {
      const current = readConsent() || { analytics: false, ads: false };
      if (cbAnalytics) cbAnalytics.checked = current.analytics;
      if (cbAds) cbAds.checked = current.ads;
      if (dialog && typeof dialog.showModal === 'function') {
        dialog.showModal();
      }
    };

    const isEmbed = new URLSearchParams(window.location.search).get('embed') === '1';
    const existing = readConsent();
    if (existing) {
      applyConsent(existing);
      hideBanner();
    } else {
      loadGoatCounter();
      if (banner && !isEmbed) banner.hidden = false;
    }

    document.getElementById('ml-consent-accept')?.addEventListener('click', () => {
      writeConsent({ analytics: true, ads: true });
      hideBanner();
    });

    document.getElementById('ml-consent-essential')?.addEventListener('click', () => {
      writeConsent({ analytics: false, ads: false });
      hideBanner();
    });

    document.getElementById('ml-consent-manage')?.addEventListener('click', () => {
      openPreferences();
    });

    document.getElementById('ml-pref-save')?.addEventListener('click', () => {
      writeConsent({
        analytics: Boolean(cbAnalytics?.checked),
        ads: Boolean(cbAds?.checked),
      });
      if (dialog?.open) dialog.close();
      hideBanner();
    });

    document.getElementById('ml-pref-cancel')?.addEventListener('click', () => {
      if (dialog?.open) dialog.close();
    });

    document.querySelectorAll('[data-open-consent]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        openPreferences();
      });
    });

    window.MarginLedgerAnalytics.openPreferences = openPreferences;
  }

  function getStatus() {
    const consent = readConsent();
    const affiliates = [
      cfg.affiliateShopifyUrl,
      cfg.affiliatePrintifyUrl,
      cfg.affiliateQuickbooksUrl,
      cfg.affiliateShipstationUrl,
      cfg.amazonAffiliateTag,
    ].filter(Boolean);

    return {
      config: cfg,
      consent,
      loadedScripts: { ...loadedScripts },
      configuredAffiliates: affiliates.length,
      eventCount: getEventLog().length,
    };
  }

  window.MarginLedgerAnalytics = {
    track,
    getEventLog,
    clearEventLog,
    getConsent: readConsent,
    setConsent: writeConsent,
    openPreferences: () => {},
    getStatus,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      initConsentUi();
      bindOutboundTracking();
    });
  } else {
    initConsentUi();
    bindOutboundTracking();
  }
})();
