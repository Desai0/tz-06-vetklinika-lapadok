# Таблица событий Google Analytics 4 (`docs/events.md`)

- **Ресурс GA4:** `ЛАПАДОК — сайт` (Property ID: `570330660`, часовой пояс `Europe/Moscow (GMT+03:00)`, валюта `RUB`)
- **Веб-поток:** `LapaDok Web` (Stream ID: `16561089104`, Measurement ID: `G-WYDV4E24R9`)
- **Единый модуль отправки `gtag('event', ...)`:** `js/analytics.js` (строки `71–79`)

## Все 20 событий ресурса

| № | Событие | Тип | Где отправляется | Параметры и примеры значений |
|---|---|---|---|---|
| 1 | `page_view` | авто | `gtag('config', 'G-WYDV4E24R9')` в `<head>` всех 9 страниц (включая `404.html`) | `page_location`, `page_title` |
| 2 | `scroll` | авто | Enhanced measurement GA4 | `percent_scrolled = 90` |
| 3 | `click` | авто | Enhanced measurement GA4 (внешние ссылки, соцсети, мессенджеры, карта) | `link_url`, `outbound = true` |
| 4 | `file_download` | авто | Enhanced measurement (`services.html` → `files/price-2026.pdf`, `pet-kit.html` → `files/pet-kit.pdf`) | `file_name = "price-2026.pdf"`, `file_extension = "pdf"` |
| 5 | `form_start` | авто | Enhanced measurement (`contacts.html` → `#booking-form`) | `form_id = "booking-form"` |
| 6 | `form_submit` | авто | Enhanced measurement (`contacts.html` → `#booking-form`) | `form_id = "booking-form"` |
| 7 | `generate_lead` **ключевое** | рекоменд. | `js/form.js:220–228` через `js/analytics.js:71–79` после ответа приёмника `{"ok": true}` | `lead_pet_type = "dog"`, `lead_service = "vaccine"`, `lead_source = "instagram"` |
| 8 | `cta_click` | своё | `index.html`, `doctors.html`, `vaccines.html`, `pet-kit.html` (`data-event="cta_click"` → `js/analytics.js:92–100`) | `button_name = "hero_vaccine"`, `page_section = "hero"` |
| 9 | `pet_type_select` | своё | `index.html` (`#pet-choice`, кнопки `data-event="pet_type_select"` → `js/analytics.js:92–100`) | `pet_type = "dog"` |
| 10 | `service_view` | своё | `index.html`, `services.html` (`data-event="service_view"` → `js/analytics.js:92–100`) | `service_name = "vaccine"` |
| 11 | `select_service` | своё | `services.html` (`data-event="select_service"` → `js/analytics.js:92–100`) | `service_name = "consult"`, `price_from = "1200"` |
| 12 | `doctor_view` | своё | `index.html`, `doctors.html` (`data-event="doctor_view"` → `js/analytics.js:92–100`) | `doctor_id = "ostapenko"`, `specialty = "therapy"` |
| 13 | `vaccine_calc` | своё | `js/vaccines.js:197–200` через `js/analytics.js:71–79` | `pet_type = "dog"`, `age_weeks = 8` |
| 14 | `promo_copy` | своё | `js/promo.js:56–58` через `js/analytics.js:71–79` | `promo_code = "VAKCINA"` |
| 15 | `contact_click` **ключевое** | своё | Шапка/подвал всех страниц, `pet-kit.html`, `contacts.html`, `thanks.html`, `privacy.html` (`js/analytics.js:92–100`) | `contact_type = "phone"` / `"email"` |
| 16 | `messenger_click` **ключевое** | своё | `contacts.html` (`data-event="messenger_click"` → `js/analytics.js:92–100`) | `messenger = "telegram"` / `"whatsapp"` |
| 17 | `social_click` | своё | Подвал всех страниц и `thanks.html` (`data-event="social_click"` → `js/analytics.js:92–100`) | `network = "instagram"`, `page_section = "footer"` |
| 18 | `form_error` | своё | `js/form.js:170–173` (ошибка поля), `js/form.js:235–238` (`error_type = "server"`) | `field_name = "phone"`, `error_type = "format"` |
| 19 | `faq_open` *(по выбору)* | своё | `index.html` (`details[data-faq-id]` → `js/analytics.js:102–111`) | `question_id = "faq_1"` |
| 20 | `map_open` *(по выбору)* | своё | `contacts.html` (`data-event="map_open"` → `js/analytics.js:92–100`) | `map_service = "yandex_maps"` |

## Пользовательские параметры (Event scope, 7/7 зарегистрированы в GA4 Admin)

- `button_name` (`cta_click`)
- `page_section` (`cta_click`, `social_click`)
- `pet_type` (`pet_type_select`, `vaccine_calc`)
- `service_name` (`service_view`, `select_service`)
- `age_weeks` (`vaccine_calc`)
- `lead_service` (`generate_lead`)
- `messenger` (`messenger_click`)

## Ключевые события (Key events)

- `generate_lead`, `contact_click`, `messenger_click`
- Примечание: встроенное событие `purchase` в интерфейсе GA4 является системно закреплённым и не подлежит отключению кнопкой администратора; все настраиваемые ключевые события строго ограничены указанной тройкой.
