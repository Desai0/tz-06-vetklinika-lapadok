(() => {
  const UTM_STORAGE_KEY = 'lapadok_utm';
  const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];
  const UTM_DEFAULTS = {
    utm_source: 'direct',
    utm_medium: 'none',
    utm_campaign: 'not_set',
    utm_content: 'not_set',
  };
  const FORBIDDEN_KEYS = new Set(['name', 'phone', 'email', 'user_name', 'user_phone', 'user_email', 'comment']);

  const toSnakeCase = (str) =>
    String(str)
      .replace(/[A-Z]/g, (ch) => `_${ch.toLowerCase()}`)
      .replace(/[^a-z0-9_]/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 40);

  const sanitizeParamValue = (value) => {
    if (typeof value === 'number' && Number.isFinite(value)) return value;
    if (typeof value === 'boolean') return value;
    return String(value ?? '').trim().slice(0, 100);
  };

  const sanitizeParams = (rawParams = {}) => {
    const clean = {};
    for (const [key, val] of Object.entries(rawParams)) {
      const snakeKey = toSnakeCase(key);
      if (!snakeKey || FORBIDDEN_KEYS.has(snakeKey)) continue;
      if (val === undefined || val === null || val === '') continue;
      clean[snakeKey] = sanitizeParamValue(val);
    }
    return clean;
  };

  const persistUtmFromUrl = () => {
    const query = new URLSearchParams(window.location.search);
    const hasUtm = UTM_KEYS.some((k) => Boolean(query.get(k)?.trim()));
    if (!hasUtm) return;
    const captured = {};
    for (const key of UTM_KEYS) {
      const v = query.get(key)?.trim();
      captured[key] = v || UTM_DEFAULTS[key];
    }
    try {
      sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(captured));
    } catch {
      /* sessionStorage unavailable */
    }
  };

  const getUtmParams = () => {
    try {
      const raw = sessionStorage.getItem(UTM_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return { ...UTM_DEFAULTS, ...parsed };
      }
    } catch {
      /* fallback to URL / defaults */
    }
    const query = new URLSearchParams(window.location.search);
    const result = { ...UTM_DEFAULTS };
    for (const key of UTM_KEYS) {
      const v = query.get(key)?.trim();
      if (v) result[key] = v;
    }
    return result;
  };

  const trackEvent = (eventName, rawParams = {}, options = {}) => {
    const cleanName = toSnakeCase(eventName);
    if (!cleanName) return;
    const cleanParams = sanitizeParams(rawParams);
    if (options.beacon) cleanParams.transport_type = 'beacon';
    if (typeof window.gtag === 'function') {
      window.gtag('event', cleanName, cleanParams);
    }
  };

  const extractDatasetParams = (el) => {
    const params = {};
    for (const [key, val] of Object.entries(el.dataset)) {
      if (key === 'event') continue;
      params[key] = val;
    }
    return params;
  };

  persistUtmFromUrl();

  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target.closest('[data-event]') : null;
    if (!target) return;
    const eventName = target.dataset.event;
    if (!eventName || eventName === 'promo_copy' || eventName === 'faq_open') return;
    const params = extractDatasetParams(target);
    const isLink = target.tagName === 'A';
    trackEvent(eventName, params, { beacon: isLink });
  });

  document.addEventListener(
    'toggle',
    (event) => {
      const details = event.target;
      if (!(details instanceof HTMLDetailsElement)) return;
      if (!details.open || !details.dataset.faqId) return;
      trackEvent('faq_open', { question_id: details.dataset.faqId });
    },
    { capture: true },
  );

  window.LapaDokAnalytics = Object.freeze({
    trackEvent,
    getUtmParams,
    sanitizeParams,
  });
})();
