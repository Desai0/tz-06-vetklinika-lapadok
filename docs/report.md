# ТЗ-06 · Ветклиника «ЛапаДок»

Период: 2026-12-16 — 2026-12-17 (боевые проверки на Vercel + выгрузка `ga4_traffic` / `ga4_leads` для DataLens; стандартные отчёты GA4 за 17.12 догружаются 24–48 ч)  
1. Traffic acquisition: по данным стандартного отчёта GA4 за 16.12 — 2 сеанса (`Direct`, `1` engaged, `50%` engagement rate, `53` события, `3.00` key events); с учётом живых проверок 17.12 (лист `ga4_traffic` / DataLens) — 11 сеансов (`9` активных пользователей, `10` `generate_lead`), из них 3 из Instagram и 9 по кампании `vaccine_nov_2026`.  
Чем User acquisition отличается от Traffic acquisition на моих данных: User acquisition атрибутирует пользователя к первому источнику (First user source / medium), а Traffic acquisition — к источнику каждого конкретного сеанса (Session source / medium); это проявилось при многократных переходах с одного браузера по разным UTM-ссылкам (`vk`, `telegram`, `youtube`, `petshop_qr`), где `lead_source` в событии `generate_lead` фиксировал источник конкретной заявки, а `First user source` сохранял первый заход.  
2. Landing page: запланированные точки входа из Instagram — `index.html` (`U-01`) и `pet-kit.html` (`U-02`, кнопка `Открыть список` в автоответе ManyChat).  
3. Events: в GA4 Realtime подтверждены `page_view` (34), `scroll` (10), `form_start` (8), `generate_lead` (7 — по 1 от `instagram`, `vk`, `telegram`, `youtube`, `blogger_petcare`, `blogger_dogclub`, `petshop_qr`), `form_error` (3), `vaccine_calc` (2), `cta_click` (1).  
4. Свободная форма: исследование `ЛАПАДОК · Свободная форма` настроено (строки `Session source / medium`, `Session campaign`, `Session manual ad content`, сегменты `Instagram Sessions` и `Direct Sessions`); на 16.12–17.12 наибольшая доля заявок в CRM приходится на акцию `vaccine_nov_2026` (7 лидов).  
5. Воронка (открытая): 5-шаговая воронка `page_view → pet_type_select → cta_click → form_start → generate_lead` настроена в двух вариантах (Open и Closed) и с ограничением 10 минут на шаге `form_start` (`ЛАПАДОК · Воронка со временем`).  
Причина разницы между открытой и закрытой воронкой: в закрытой воронке учитываются только пользователи, прошедшие каждый предыдущий шаг от `page_view`, а в открытой допускается вход с любого промежуточного шага (например, переход по UTM-ссылке прямо на `vaccines.html` или `contacts.html`).  
6. Разбивка: в `ЛАПАДОК · Воронка` добавлена разбивка по `Device category`; заполнение долей по живой аудитории произойдёт через 24–48 ч после накопления трафика.  
7. Путь: в `ЛАПАДОК · Путь` (от `Аптечка питомца и промокод VAKCINA`) зафиксирован переход `pet-kit.html` → `Запись на приём и контакты` (`contacts.html`) → `Заявка принята` (`thanks.html`).  
8. Обратный путь: перед `generate_lead` в `ЛАПАДОК · Обратный путь` зафиксирована цепочка `generate_lead` ← `page_view` ← `form_start` / `cta_click`.  
Атрибуция: в новом ресурсе без привязки Google Ads экран `Admin → Attribution settings` не отображается в интерфейсе GA4 (раздел «Реклама» в РФ также не используется без Google Рекламы); цепочку действий до заявки показывает «Обратный путь» (Explore).  
Заявок в таблице `leads` — 7 (`Приёмка ТЗ-06/2026` и `Тест U-05..U-12`), `generate_lead` в GA4 Realtime за боевой прогон — 7 (совпадение 100 %). Причина защиты от расхождений: дедупликация по `request_id` в `apps-script/Code.gs` и отправка `generate_lead` строго после ответа `{"ok": true}` от приёмника.  
Вывод: полный контур «Vercel → GA4 → Google Apps Script → Google Таблица → Yandex DataLens» развёрнут и проверен живыми запросами; опубликован Reel в Instagram (`@_desay__`, `DhCiJPWIq1C`) с двумя LIVE-сценариями ManyChat, открыта публичная ссылка на DataLens (ПДн `name`, `phone`, `email` скрыты) и режим `Viewer` по ссылке в Google Таблице.  
Гипотеза и как её проверить: при вводе телефона посетители часто путают префикс (`8` вместо `+7`), что вызывает `form_error` (подтверждено при тесте `И-04`); подсказка формата уже размещена над полем `#phone`, а после запуска трафика следует сравнить долю `form_error` (`field_name = phone`) относительно `form_start` до и после добавления автоформатирования ввода.

Заявок на 100 сеансов по тестовым данным (DataLens `Кампании`): `7 / 11 * 100 ≈ 63.6` (синтетические приёмочные прогоны; реальная конверсия измеряется после публикации всех соцсетей)  
Заявок в статусе `visited`: 1 (`Тест U-05`, подтверждено на вкладке «Заявки» дашборда DataLens)

---

## Скриншоты отчётов и проверок

### Стандартные отчёты GA4 и Realtime (`G-WYDV4E24R9`)

![Traffic acquisition](../screens/reports/traffic-acquisition.png)  
*Рис. 1. Стандартный отчёт `Traffic acquisition` в GA4.*

![Library — коллекция ЛАПАДОК](../screens/reports/library.png)  
*Рис. 2. Раздел `Library`: опубликованная коллекция «ЛАПАДОК» с отчётом «Кампания vaccine_nov_2026».*

![Custom Insight — падение трафика Instagram](../screens/reports/custom-insight.png)  
*Рис. 3. Настроенное правило `Custom Insight` для ежедневного контроля трафика из Instagram.*

![GA4 Realtime — события и конверсии](../screens/ga4/realtime-live.png)  
*Рис. 4. Отчёт `Realtime overview`: живые события сайта и ключевое событие `generate_lead`.*

![GA4 Realtime — источники generate_lead по lead_source](../screens/ga4/realtime-lead-sources.png)  
*Рис. 5. Детализация `generate_lead` по параметру `lead_source` — все 7 тестовых каналов.*

### Исследования GA4 (Explore)

![Свободная форма](../screens/explore/free-form.png)  
*Рис. 6. Исследование `ЛАПАДОК · Свободная форма` со сравнением сегментов `Instagram Sessions` и `Direct Sessions`.*

![Воронка (открытая и закрытая)](../screens/explore/funnel.png)  
*Рис. 7. Исследование `ЛАПАДОК · Воронка`: 5 шагов от `page_view` до `generate_lead` (Open и Closed).*

![Воронка со временем (10 минут)](../screens/explore/funnel-time.png)  
*Рис. 8. Исследование `ЛАПАДОК · Воронка со временем` с ограничением 10 минут перед `form_start` и разбивкой `Device category`.*

![Путь от pet-kit.html](../screens/explore/path.png)  
*Рис. 9. Исследование `ЛАПАДОК · Путь` от страницы аптечки `pet-kit.html` до подтверждения заявки.*

![Обратный путь к generate_lead](../screens/explore/reverse-path.png)  
*Рис. 10. Исследование `ЛАПАДОК · Обратный путь` от целевого события `generate_lead`.*

### DataLens, Google Таблица, ManyChat и UTM

![DataLens — публичный доступ и вкладка Трафик](../screens/datalens/public-link.png)  
*Рис. 11. Публичный дашборд Yandex DataLens `ЛАПАДОК — vaccine_nov_2026`, вкладка «Трафик».*

![DataLens — вкладка Заявки (И-10)](../screens/datalens/leads.png)  
*Рис. 12. Вкладка «Заявки» в DataLens (испытание `И-10`: `Приём состоялся = 1`, ПДн скрыты).*

![DataLens — вкладка Кампании (И-09)](../screens/datalens/campaigns.png)  
*Рис. 13. Вкладка «Кампании» в DataLens (испытание `И-09`: сквозной фильтр периода по 3 датасетам).*

![Google Таблица leads (7 заявок и статусы)](../screens/sheets/leads.png)  
*Рис. 14. Лист `leads` в Google Таблице `LapaDok — Leads` с 7 тестовыми заявками, UTM-метками и статусами.*

![Instagram Reel @_desay__](../screens/instagram/reel-post.png)  
*Рис. 15. Опубликованный Reel в Instagram (`@_desay__`, `DhCiJPWIq1C`) для запуска автоответов.*

![ManyChat LIVE автоматизации](../screens/instagram/manychat-live.png)  
*Рис. 16. Активные `LIVE`-автоматизации в ManyChat (`АПТЕЧКА` → `U-02`, `ЩЕНОК` → `U-03`).*

![Короткая ссылка clck.ru U-05 (И-08)](../screens/utm/short-link-u05.png)  
*Рис. 17. Переход по короткой ссылке `clck.ru` (`U-05`, `И-08`) на `vaccines.html` с сохранением всех UTM-меток.*
