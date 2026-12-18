# Описание работы по ТЗ-06/2026 · Ветеринарная клиника «ЛапаДок»

## 1. Бизнес-задача и сквозная схема работы
Круглосуточная ветеринарная клиника «ЛапаДок» (г. Новоозёрск, ул. Луговая, д. 40) принимает около 1 500 животных в месяц (260 — впервые), получает 410 обращений в соцсетях и запускает ноябрьскую акцию «Комплексная вакцинация −20 %». Ранее записи велись вручную в личных сообщениях без привязки к каналам привлечения, а администраторы 30–40 раз в день отвечали на однотипные вопросы о возрасте и графике прививок.

В рамках работы построен единый сквозной контур привлечения, аналитики и учёта заявок:
`Соцсети / UTM / QR / ManyChat` → `Статический сайт на Vercel (9 страниц)` → `Google Analytics 4` + `Google Таблица (Apps Script)` → `Yandex DataLens`

![Схема сквозного пути посетителя, событий и заявок](scheme.png)

---

## 2. Статический сайт и ключевые сценарии
- **Технологии:** чистые HTML5, CSS3, модульный vanilla JavaScript без фреймворков и сборщиков (ветка `main`, автодеплой на [Vercel](https://tz-06-vetklinika-lapadok-taupe.vercel.app)).
- **Состав (8 основных страниц + `404.html`):** `index.html`, `services.html`, `doctors.html`, `vaccines.html`, `pet-kit.html`, `contacts.html`, `thanks.html`, `privacy.html`, `404.html`.
- **Ключевые функции:**
  - Онлайн-календарь прививок (`vaccines.html`, `js/vaccines.js`): расчёт ориентировочных дат вакцинации от текущей даты (`dog` 8 недель → 8 / 12 / 16 недель + ежегодно; `cat`; `rabbit`; `other`).
  - Доступная форма записи (`contacts.html`, `js/form.js`): клиентская и серверная валидация `+7` + 10 цифр, перехват и проброс UTM-меток через `sessionStorage`, генерация `REQ-<UUID>` и предотвращение дублей, перевод на `thanks.html` строго после ответа `{"ok": true}` от Apps Script.
  - Интерактивная аптечка питомца (`pet-kit.html`) с промокодом `VAKCINA` (кнопка копирования) и скачиванием PDF-памятки и прайс-листа.
- **Mobile Lighthouse (боевой URL Vercel):** Performance `96`, Accessibility `100`, Best Practices `100`, SEO `100`.

![Главная страница сайта (1280 px)](../screens/site-desktop-1280.png)

![Мобильная версия главной страницы (375 px)](../screens/site-mobile-375.png)

![Онлайн-календарь прививок (И-13: собака, 8 недель)](../screens/vaccines-i13.png)

![Mobile Lighthouse отчёт (96 / 100 / 100 / 100)](../screens/lighthouse/mobile-home.png)

---

## 3. Веб-аналитика Google Analytics 4 (`G-WYDV4E24R9`)
- **Ресурс:** `ЛАПАДОК — сайт` (Property ID `570330660`, часовой пояс `(GMT+03:00)` Москва, валюта `RUB`, поток `LapaDok Web` `16561089104`).
- **События (20 шт., `js/analytics.js`):** 6 событий Enhanced Measurement + 14 кастомных/рекомендуемых (`generate_lead`, `cta_click`, `pet_type_select`, `service_view`, `select_service`, `doctor_view`, `vaccine_calc`, `promo_copy`, `contact_click`, `messenger_click`, `social_click`, `form_error`, `faq_open`, `map_open`). Персональные данные (`name`, `phone`, `email`) в GA4 не передаются.
- **Настройки и отчёты:**
  - 7 Event-scoped Custom Definitions (`button_name`, `page_section`, `pet_type`, `service_name`, `age_weeks`, `lead_service`, `messenger`).
  - 3 Key Events (`generate_lead`, `contact_click`, `messenger_click`).
  - Опубликована коллекция Library `ЛАПАДОК` с отчётом `Кампания vaccine_nov_2026`, настроено правило Custom Insight (`Падение трафика Instagram > 50%`) и 5 исследований Explore с сегментами `Instagram Sessions` и `Direct Sessions`.

![Настройка веб-потока GA4 LapaDok Web](../screens/ga4/stream-setup.png)

![GA4 Realtime: 7 событий generate_lead по источникам lead_source](../screens/ga4/realtime-lead-sources.png)

![GA4 Explore: Воронка со временем](../screens/explore/funnel-time.png)

---

## 4. UTM-разметка, автоответы ManyChat и приём заявок
- **UTM-реестр (`docs/utm.csv`, лист `utm`):** 12 размещений (`U-01`–`U-12`) со сборкой `full_url` формулой, 4 проверенными короткими ссылками `clck.ru` (`U-05`–`U-08`), QR-кодом (`docs/qr-u-12.png`) и афишей A4 (`docs/afisha.pdf`).
- **Instagram и ManyChat (`@_desay__`):** опубликован [Reel](https://www.instagram.com/_desay__/reel/DhCiJPWIq1C/), в статусе **LIVE** работают два сценария: `АПТЕЧКА` → `U-02` (`pet-kit.html`) и `ЩЕНОК` → `U-03` (`vaccines.html#dog`).
- **Google Таблица (`LapaDok — Leads`) и Apps Script (`apps-script/Code.gs`):** `setupSpreadsheet()` создаёт и оформляет листы `leads`, `utm`, `ga4_traffic`, `ga4_leads`, проверку статусов (`new`, `contacted`, `appointment`, `visited`, `lost`) и условное форматирование; `doPost(e)` под `LockService` валидирует поля и отклоняет повторный `request_id`. Общий доступ к таблице открыт в режиме Читатель (`Viewer`) при явном редакторе для скрипта.

![Опубликованный Reel в Instagram @_desay__](../screens/instagram/reel-post.png)

![ManyChat LIVE: АПТЕЧКА и ЩЕНОК](../screens/instagram/manychat-live.png)

![Google Таблица leads с 7 тестовыми заявками и статусами](../screens/sheets/leads.png)

![Права доступа к Google Таблице (Viewer по ссылке)](../screens/sheets/share-viewer.png)

---

## 5. Дашборд Yandex DataLens (`ЛАПАДОК — vaccine_nov_2026`)
- Подключён воркбук `ЛАПАДОК` с 3 датасетами (`lapadok_leads`, `lapadok_ga4_traffic`, `lapadok_ga4_leads`) и открыта публичная ссылка без авторизации: https://datalens.yandex/1j8nb0b83m1ij?_share_link=public.
- Поля ПДн (`name`, `phone`, `email`) предварительно скрыты в датасете `lapadok_leads` и не попадают в публичный вид.
- **3 вкладки с закреплённым селектором периода:** `Трафик` (`Сеансы = 11`, `Активные пользователи = 9`, `generate_lead = 10`), `Заявки` (`Всего заявок = 7`, `Новые = 5`, `Приём состоялся = 1` — `Тест U-05`), `Кампании` (связь по дате, источнику и кампании; фильтр периода пересчитывает все виджеты).

![Yandex DataLens: публичный доступ и вкладка Трафик](../screens/datalens/public-link.png)

![Yandex DataLens: вкладка Заявки (И-10)](../screens/datalens/leads.png)

![Yandex DataLens: вкладка Кампании (И-09)](../screens/datalens/campaigns.png)

---

## 6. Проверка приёмки (`И-01`–`И-13`)
- Пройдены на боевом контуре: `И-01`, `И-02`, `И-03` (`Приёмка ТЗ-06/2026`, `REQ-6DD1EAD1-77F8-4C2C-8DDE-2A34F64AD771`), `И-04`, `И-05` (дубль `request_id` отклонён веб-приложением), `И-08` (`clck.ru` сохраняет все 4 UTM-метки), `И-09`, `И-10`, `И-12`, `И-13` (`dog`, `8` нед + `vaccine_calc`).
- В GA4 Realtime подтверждены все 7 живых событий `generate_lead` по `lead_source` (`instagram`, `vk`, `telegram`, `youtube`, `blogger_petcare`, `blogger_dogclub`, `petshop_qr`). На очной защите для мгновенного отображения событий в DebugView (`И-06`) используется расширение Google Analytics Debugger; для живой проверки DM по комментарию со стороннего аккаунта (`И-07`) требуется комментарий не от владельца Reel.
