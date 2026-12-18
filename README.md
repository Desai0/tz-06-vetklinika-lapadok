# ТЗ-06 · Ветеринарная клиника «ЛапаДок»

## Ссылки проекта

| Объект | Ссылка / статус |
|---|---|
| Сайт на Vercel | https://tz-06-vetklinika-lapadok-taupe.vercel.app (GitHub: https://github.com/Desai0/tz-06-vetklinika-lapadok) |
| Описание работы `docs/opisanie.md` | https://github.com/Desai0/tz-06-vetklinika-lapadok/blob/main/docs/opisanie.md |
| Схема работы `docs/scheme.png` | https://github.com/Desai0/tz-06-vetklinika-lapadok/blob/main/docs/scheme.png |
| Презентация `presentation/zashchita.pdf` | https://github.com/Desai0/tz-06-vetklinika-lapadok/blob/main/presentation/zashchita.pdf |
| Google Таблица (`LapaDok — Leads`) | https://docs.google.com/spreadsheets/d/1eaA2wDtDWzxWTKe-eKjxnElTi3tMo-c5TNq_ToiFp0w/edit?usp=sharing (доступ по ссылке: Читатель / Viewer; `kolobokevgenij83@gmail.com` добавлен в редакторы) |
| Дашборд Yandex DataLens | https://datalens.yandex/1j8nb0b83m1ij?_share_link=public (публичная ссылка без логина; воркбук: https://datalens.ru/workbooks/3l9k3qxrvhsml) |
| Публикации в соцсетях (Instagram, ВКонтакте, Telegram, YouTube) | Instagram Reel (`@_desay__`): https://www.instagram.com/_desay__/reel/DhCiJPWIq1C/ (`U-02`, `U-03`); короткие ссылки `clck.ru` для `U-05`–`U-08` готовы в `docs/utm.csv`; ВК и Telegram не публиковались (не авторизованы), YouTube пропущен по решению исполнителя. |
| Reel с автоответами ManyChat | Опубликован https://www.instagram.com/_desay__/reel/DhCiJPWIq1C/, подключены **LIVE** две автоматизации: `IG · Vaccine Nov 2026 · Kit Reel` (`АПТЕЧКА` → `U-02`) и `IG · Vaccine Nov 2026 · Puppy Reel` (`ЩЕНОК` → `U-03`). |

- **Идентификатор ресурса GA4:** `G-WYDV4E24R9` (ресурс «ЛАПАДОК — сайт», Property ID `570330660`, поток `LapaDok Web` `16561089104`)
- **Доступ Viewer к ресурсу GA4 выдан:** *не требуется / невозможен без e-mail (GA4 не поддерживает публичные ссылки без Google-аккаунта; при наличии e-mail преподавателя добавить в `Admin → Property access management`)*

---

## Бизнес-разбор задачи (1-я пара)

- **Кто придёт на сайт:** владельцы кошек, собак и кроликов 20–45 лет, недавно взявшие котёнка или щенка, а также волонтёры приютов, перешедшие по публикациям в Instagram/ManyChat, ВКонтакте, Telegram, YouTube, от партнёров-блогеров и по QR-наклейке у кассы зоомагазинов.
- **Что сделает посетитель:** выберет вид питомца, изучит услуги и врачей, рассчитает ориентировочные даты прививок по возрасту в онлайн-календаре (`vaccines.html`), скачает прайс-лист или памятку «Аптечка кошки и собаки» (`pet-kit.html`) с промокодом `VAKCINA` и отправит заявку на приём (`contacts.html`).
- **Целевой статус в таблице `leads`:** `visited` (приём состоялся — после цепочки `new → contacted → appointment → visited`).
- **Контроль испытания И-13 («Календарь прививок»):**
  - **Входные данные:** вид животного `собака` (`dog`), возраст `8` недель.
  - **Ожидаемый результат:** показаны прививки в 8 недель (`сегодня`), 12 недель (`через 4 недели`), 16 недель с бешенством (`через 8 недель`) и ежегодная ревакцинация (`через 1 год`), а в GA4 отправлено событие `vaccine_calc` с `pet_type = "dog"` и `age_weeks = 8`.

---

## Текущий статус выполнения

- Реализован и развёрнут на Vercel статический сайт из 8 страниц (`index.html`, `services.html`, `doctors.html`, `vaccines.html`, `pet-kit.html`, `contacts.html`, `thanks.html`, `privacy.html`) и `404.html` без сборщиков и фреймворков (автодеплой из ветки `main`).
- В GA4 создан ресурс `ЛАПАДОК — сайт` (`G-WYDV4E24R9`, поток `https://tz-06-vetklinika-lapadok-taupe.vercel.app`), включена расширенная статистика (включая взаимодействия с формами), зарегистрированы 7 пользовательских параметров уровня события, отмечены 3 ключевых события (`generate_lead`, `contact_click`, `messenger_click`), создана коллекция `ЛАПАДОК` с отчётом `Кампания vaccine_nov_2026`, правило Custom Insight и все 5 исследований (Explore) с сегментами `Instagram Sessions` и `Direct Sessions`.
- Настроена Google Таблица `LapaDok — Leads` (`leads`, `utm`, `ga4_traffic`, `ga4_leads`) и развёрнуто веб-приложение Apps Script (`Anyone`). Пройдены боевые проверки `И-01`–`И-05`, `И-08`, `И-09`, `И-10`, `И-13`: все 7/7 тестовых заявок (`Приёмка ТЗ-06/2026` и `Тест U-05..U-12`) записались в лист `leads` с UTM-метками, `Тест U-05` переведён в `visited` (`Приём состоялся = 1` в DataLens), дубль `request_id` отклонён (`И-05`), в GA4 Realtime зафиксированы все 7 живых `generate_lead` по `lead_source`. Отчёт Mobile Lighthouse на боевом URL: `Performance: 96`, `Accessibility: 100`, `Best Practices: 100`, `SEO: 100` (снимки в `screens/`).
- Построен 3-вкладочный дашборд Yandex DataLens `ЛАПАДОК — vaccine_nov_2026` (`Трафик`, `Заявки`, `Кампании`; поля ПДн `name`, `phone`, `email` скрыты в датасете `lapadok_leads`, открыта публичная ссылка https://datalens.yandex/1j8nb0b83m1ij?_share_link=public), а для Google Таблицы настроен доступ `Viewer` по ссылке с явным редактором `kolobokevgenij83@gmail.com`.
- Опубликован Reel в Instagram (`@_desay__`, https://www.instagram.com/_desay__/reel/DhCiJPWIq1C/) и переведены в статус **LIVE** обе ветки автоответов ManyChat (`АПТЕЧКА` → `U-02` `pet-kit.html`, `ЩЕНОК` → `U-03` `vaccines.html#dog`, снимки в `screens/instagram/`).
- Не получилось: опубликовать посты во ВКонтакте и Telegram (в браузере не выполнен вход), загрузить видео на YouTube (отменено пользователем) и привлечь двух одногруппников для `U-10`/`U-11`, а также проверить живой входящий DM по комментарию со второго аккаунта Instagram (`И-07`) или выдать доступ Viewer в GA4 без e-mail преподавателя (GA4 требует адрес Google-аккаунта); стандартные отчёты GA4 `Traffic acquisition` обрабатывают новые сеансы с задержкой 24–48 ч.
- Нейросеть использовалась для: проектирования структуры, вёрстки статических страниц HTML/CSS, написания модульного vanilla JS (аналитика, калькулятор прививок, копирование промокода, доступная валидация формы), кода приёмника Apps Script, документации и автоматизированной проверки.
