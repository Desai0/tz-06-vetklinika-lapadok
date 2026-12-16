const SPREADSHEET_ID = 'REPLACE_WITH_YOUR_SPREADSHEET_ID';
const LEADS_SHEET_NAME = 'leads';
const UTM_SHEET_NAME = 'utm';

const ALLOWED_PET_TYPES = ['cat', 'dog', 'rabbit', 'other'];
const ALLOWED_SERVICES = ['consult', 'vaccine', 'chip', 'sterilization', 'analysis', 'home_visit'];
const ALLOWED_STATUSES = ['new', 'contacted', 'appointment', 'visited', 'lost'];
const PHONE_REGEX = /^\+7\d{10}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_FIELD_LEN = 200;

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function normalizeText(value) {
  return String(value === undefined || value === null ? '' : value).trim();
}

function normalizePhoneServer(raw) {
  return normalizeText(raw).replace(/[\s()-]/g, '');
}

function validateLeadPayload(raw) {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Некорректное тело запроса.' };
  }

  const fields = {
    request_id: normalizeText(raw.request_id),
    name: normalizeText(raw.name),
    phone: normalizePhoneServer(raw.phone),
    email: normalizeText(raw.email),
    pet_type: normalizeText(raw.pet_type),
    service: normalizeText(raw.service),
    utm_source: normalizeText(raw.utm_source) || 'direct',
    utm_medium: normalizeText(raw.utm_medium) || 'none',
    utm_campaign: normalizeText(raw.utm_campaign) || 'not_set',
    utm_content: normalizeText(raw.utm_content) || 'not_set',
  };

  for (const key in fields) {
    if (fields[key].length > MAX_FIELD_LEN) {
      return { ok: false, error: 'Превышена максимальная длина поля: ' + key };
    }
  }

  if (!fields.request_id || fields.request_id.indexOf('REQ-') !== 0) {
    return { ok: false, error: 'Некорректный request_id.' };
  }
  if (fields.name.length < 2 || fields.name.length > 60) {
    return { ok: false, error: 'Поле name должно содержать от 2 до 60 символов.' };
  }
  if (!PHONE_REGEX.test(fields.phone)) {
    return { ok: false, error: 'Поле phone должно быть в формате +7 и 10 цифр.' };
  }
  if (fields.email && !EMAIL_REGEX.test(fields.email)) {
    return { ok: false, error: 'Некорректный формат e-mail.' };
  }
  if (ALLOWED_PET_TYPES.indexOf(fields.pet_type) === -1) {
    return { ok: false, error: 'Недопустимое значение pet_type.' };
  }
  if (ALLOWED_SERVICES.indexOf(fields.service) === -1) {
    return { ok: false, error: 'Недопустимое значение service.' };
  }

  return { ok: true, fields: fields };
}

function hasDuplicateRequestId(sheet, requestId) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return false;
  const values = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (let i = 0; i < values.length; i++) {
    if (String(values[i][0]).trim() === requestId) {
      return true;
    }
  }
  return false;
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const bodyText = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    const raw = JSON.parse(bodyText);
    const validation = validateLeadPayload(raw);
    if (!validation.ok) {
      return jsonResponse({ ok: false, error: validation.error });
    }

    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName(LEADS_SHEET_NAME);
    if (!sheet) {
      return jsonResponse({ ok: false, error: 'Лист leads не найден.' });
    }

    const f = validation.fields;
    if (hasDuplicateRequestId(sheet, f.request_id)) {
      return jsonResponse({ ok: false, error: 'Заявка с таким request_id уже зарегистрирована.' });
    }

    sheet.appendRow([
      f.request_id,
      new Date(),
      f.name,
      f.phone,
      f.email,
      f.pet_type,
      f.service,
      f.utm_source,
      f.utm_medium,
      f.utm_campaign,
      f.utm_content,
      'new',
    ]);

    return jsonResponse({ ok: true, request_id: f.request_id });
  } catch (err) {
    return jsonResponse({ ok: false, error: err && err.message ? err.message : 'Ошибка сервера.' });
  } finally {
    lock.releaseLock();
  }
}

function setupSpreadsheet() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const leadsHeaders = [
    'request_id', 'created_at', 'name', 'phone', 'email',
    'pet_type', 'service', 'utm_source', 'utm_medium',
    'utm_campaign', 'utm_content', 'status',
  ];

  let leads = ss.getSheetByName(LEADS_SHEET_NAME);
  if (!leads) {
    leads = ss.insertSheet(LEADS_SHEET_NAME);
  }
  leads.getRange(1, 1, 1, leadsHeaders.length).setValues([leadsHeaders]);
  leads.setFrozenRows(1);
  leads.getRange('B2:B').setNumberFormat('dd.mm.yyyy hh:mm:ss');

  const statusRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(ALLOWED_STATUSES, true)
    .setAllowInvalid(false)
    .build();
  leads.getRange('L2:L').setDataValidation(statusRule);

  const dupRule = SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied('=AND(A2<>"";COUNTIF($A$2:$A;A2)>1)')
    .setBackground('#FFE0B2')
    .setRanges([leads.getRange('A2:A')])
    .build();

  const missingRule = SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied('=AND($A2<>"";OR($C2="";$D2="";$F2="";$G2=""))')
    .setBackground('#FAD2CF')
    .setRanges([leads.getRange('A2:L')])
    .build();

  leads.setConditionalFormatRules([dupRule, missingRule]);

  let utm = ss.getSheetByName(UTM_SHEET_NAME);
  if (!utm) {
    utm = ss.insertSheet(UTM_SHEET_NAME);
  }
  utm.getRange(1, 1, 1, 12).setValues([[
    'number', 'channel', 'placement', 'utm_source', 'utm_medium',
    'utm_campaign', 'utm_content', 'page', 'full_url',
    'short_url', 'post_url', 'published_at',
  ]]);
  utm.setFrozenRows(1);
}
