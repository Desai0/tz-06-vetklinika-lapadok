((globalScope) => {
  const ALLOWED_PETS = new Set(['cat', 'dog', 'rabbit', 'other']);
  const ALLOWED_SERVICES = new Set(['consult', 'vaccine', 'chip', 'sterilization', 'analysis', 'home_visit']);
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const normalizePhone = (raw) => String(raw || '').replace(/[\s()-]/g, '');

  const validateLeadFields = (fields) => {
    const errors = [];
    const name = String(fields.name || '').trim();
    const phoneNormalized = normalizePhone(fields.phone);
    const email = String(fields.email || '').trim();

    if (!name) {
      errors.push({ field: 'name', type: 'required', message: 'Введите имя от 2 до 60 символов.' });
    } else if (name.length < 2 || name.length > 60) {
      errors.push({ field: 'name', type: 'length', message: 'Имя должно содержать от 2 до 60 символов.' });
    }

    if (!phoneNormalized) {
      errors.push({ field: 'phone', type: 'required', message: 'Введите номер телефона в формате +7 и 10 цифр.' });
    } else if (!/^\+7\d{10}$/.test(phoneNormalized)) {
      errors.push({ field: 'phone', type: 'format', message: 'Укажите телефон в формате +7 и 10 цифр, например +7 900 606-24-24.' });
    }

    if (email && (email.length > 120 || !EMAIL_RE.test(email))) {
      errors.push({ field: 'email', type: 'format', message: 'Проверьте формат e-mail, например name@example.com.' });
    }

    if (!ALLOWED_PETS.has(fields.pet_type)) {
      errors.push({ field: 'pet_type', type: 'required', message: 'Выберите вид животного.' });
    }

    if (!ALLOWED_SERVICES.has(fields.service)) {
      errors.push({ field: 'service', type: 'required', message: 'Выберите услугу клиники.' });
    }

    if (!fields.consent) {
      errors.push({ field: 'consent', type: 'required', message: 'Подтвердите согласие на обработку персональных данных.' });
    }

    return { ok: errors.length === 0, errors, phoneNormalized };
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { normalizePhone, validateLeadFields };
    return;
  }

  const form = document.getElementById('booking-form');
  const submitBtn = document.getElementById('submit-btn');
  const statusBox = document.getElementById('form-status');
  if (!form || !submitBtn || !statusBox) return;

  const generateRequestId = () => {
    if (globalScope.crypto?.randomUUID) {
      return `REQ-${globalScope.crypto.randomUUID().toUpperCase()}`;
    }
    return `REQ-${Date.now()}-${Math.random().toString(16).slice(2, 10).toUpperCase()}`;
  };

  const prefillFromQuery = () => {
    const query = new URLSearchParams(globalScope.location.search);
    const service = query.get('service');
    const pet = query.get('pet_type');
    if (service && ALLOWED_SERVICES.has(service)) {
      const sel = form.elements.namedItem('service');
      if (sel) sel.value = service;
    }
    if (pet && ALLOWED_PETS.has(pet)) {
      const radio = form.querySelector(`input[name="pet_type"][value="${CSS.escape(pet)}"]`);
      if (radio) radio.checked = true;
    }
  };

  const syncHiddenUtm = () => {
    const utm = globalScope.LapaDokAnalytics?.getUtmParams() || {
      utm_source: 'direct',
      utm_medium: 'none',
      utm_campaign: 'not_set',
      utm_content: 'not_set',
    };
    const reqInput = form.elements.namedItem('request_id');
    if (reqInput && !reqInput.value) reqInput.value = generateRequestId();
    for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content']) {
      const el = form.elements.namedItem(key);
      if (el) el.value = utm[key];
    }
  };

  const getFieldControl = (fieldName) => {
    if (fieldName === 'pet_type') return document.getElementById('pet-type-fieldset');
    return document.getElementById(fieldName) || form.elements.namedItem(fieldName);
  };

  const setFieldError = (fieldName, message) => {
    const control = getFieldControl(fieldName);
    const errorEl = document.getElementById(`${fieldName}-error`);
    const wrapper = control?.closest('.field, fieldset');
    if (message) {
      control?.setAttribute('aria-invalid', 'true');
      if (wrapper) wrapper.dataset.hasError = 'true';
      if (errorEl) errorEl.textContent = message;
      if (control && errorEl) {
        const ids = (control.getAttribute('aria-describedby') || '').split(/\s+/).filter((id) => id && id !== errorEl.id);
        ids.push(errorEl.id);
        control.setAttribute('aria-describedby', ids.join(' '));
      }
    } else {
      control?.setAttribute('aria-invalid', 'false');
      if (wrapper) delete wrapper.dataset.hasError;
      if (control && errorEl) {
        const ids = (control.getAttribute('aria-describedby') || '').split(/\s+/).filter((id) => id && id !== errorEl.id);
        if (ids.length) control.setAttribute('aria-describedby', ids.join(' '));
        else control.removeAttribute('aria-describedby');
      }
    }
  };

  const clearAllErrors = () => {
    for (const name of ['name', 'phone', 'email', 'pet_type', 'service', 'consent']) {
      setFieldError(name, '');
    }
    statusBox.hidden = true;
    statusBox.textContent = '';
    statusBox.removeAttribute('data-state');
  };

  const readFormState = () => ({
    name: form.elements.namedItem('name')?.value || '',
    phone: form.elements.namedItem('phone')?.value || '',
    email: form.elements.namedItem('email')?.value || '',
    pet_type: form.elements.namedItem('pet_type')?.value || '',
    service: form.elements.namedItem('service')?.value || '',
    consent: Boolean(document.getElementById('consent')?.checked),
  });

  for (const fieldName of ['name', 'phone', 'email', 'service', 'consent']) {
    const ctrl = getFieldControl(fieldName);
    ctrl?.setAttribute('aria-invalid', 'false');
    ctrl?.addEventListener('input', () => setFieldError(fieldName, ''));
    ctrl?.addEventListener('blur', () => {
      if (!ctrl.value && ctrl.type !== 'checkbox') return;
      const check = validateLeadFields(readFormState());
      const match = check.errors.find((e) => e.field === fieldName);
      setFieldError(fieldName, match ? match.message : '');
    });
  }

  form.addEventListener('change', (event) => {
    if (event.target?.name === 'pet_type') setFieldError('pet_type', '');
    if (event.target?.id === 'consent') setFieldError('consent', '');
  });

  prefillFromQuery();
  syncHiddenUtm();

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearAllErrors();
    syncHiddenUtm();

    const state = readFormState();
    const validation = validateLeadFields(state);
    if (!validation.ok) {
      for (const err of validation.errors) {
        setFieldError(err.field, err.message);
      }
      const first = validation.errors[0];
      globalScope.LapaDokAnalytics?.trackEvent('form_error', {
        field_name: first.field,
        error_type: first.type,
      });
      const focusTarget = first.field === 'pet_type'
        ? form.querySelector('input[name="pet_type"]')
        : getFieldControl(first.field);
      focusTarget?.focus();
      return;
    }

    const receiverUrl = form.dataset.endpoint || 'https://script.google.com/macros/s/AKfycbwaNb74tFcoZEJfSAIkpU6QqNn-pbpQ7jQbchI2Uln6OjxltzVFRzKPhBIGRZL1wxY/exec';
    const requestId = form.elements.namedItem('request_id')?.value || generateRequestId();
    const payload = {
      request_id: requestId,
      name: state.name.trim(),
      phone: validation.phoneNormalized,
      email: state.email.trim(),
      pet_type: state.pet_type,
      service: state.service,
      utm_source: form.elements.namedItem('utm_source')?.value || 'direct',
      utm_medium: form.elements.namedItem('utm_medium')?.value || 'none',
      utm_campaign: form.elements.namedItem('utm_campaign')?.value || 'not_set',
      utm_content: form.elements.namedItem('utm_content')?.value || 'not_set',
    };

    submitBtn.disabled = true;
    submitBtn.textContent = 'Отправляем заявку…';

    try {
      const response = await fetch(receiverUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(12000),
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const result = await response.json();
      if (!result?.ok) {
        throw new Error(result?.error || 'Server rejected request');
      }

      try {
        sessionStorage.setItem('lapadok_last_request_id', requestId);
      } catch {
        /* ignore */
      }

      globalScope.LapaDokAnalytics?.trackEvent(
        'generate_lead',
        {
          lead_pet_type: payload.pet_type,
          lead_service: payload.service,
          lead_source: payload.utm_source,
        },
        { beacon: true },
      );

      globalScope.location.href = 'thanks.html';
    } catch {
      statusBox.hidden = false;
      statusBox.dataset.state = 'error';
      statusBox.textContent = 'Не удалось отправить заявку. Проверьте интернет-соединение или позвоните нам круглосуточно: +7 (900) 606-24-24.';
      globalScope.LapaDokAnalytics?.trackEvent('form_error', {
        field_name: 'server',
        error_type: 'server',
      });
      submitBtn.disabled = false;
      submitBtn.textContent = 'Отправить заявку';
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
