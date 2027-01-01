# Конфігурація та налаштування — Bible Text Viewer

Довідник усіх параметрів, ключів сховища, констант, ресурсів маніфесту й технічних застережень конфігурації. Архітектуру та запуск див. у [`README.md`](./README.md), користувацькі сценарії — у [`FEATURES.md`](./FEATURES.md).

---

## 1. Сервер і змінні середовища

| Параметр | Файл | Значення за замовчуванням | Опис |
| --- | --- | --- | --- |
| `PORT` | `server.js` | `3000` | Порт HTTP-сервера Express (слухає `0.0.0.0`) |
| `Cache-Control` | `server.js` | `no-cache` | Застосовується для `.html`, `.js`, `.css`, `.webmanifest` |

---

## 2. Версіонування та Service Worker

| Константа | Файл | Значення | Призначення |
| --- | --- | --- | --- |
| `CACHE_NAME` | `sw.js` | `'bible-app-1.12.289'` | Кеш оболонки; при зміні попередні `bible-app-*` видаляються на етапі `activate` |
| `DATA_CACHE` | `sw.js` | `'bible-data-v1'` | Постійний кеш для `bibleText*.json` і `vendor/*.js` |
| `APP_VERSION` | `textPage.js` | `'1.12.289'` | Версія застосунку (мусить збігатися з `CACHE_NAME` без префікса `bible-app-`) |
| `CORE_ASSETS` | `sw.js` | `./`, `index.html`, `style.css`, `bibleI18nData.js`, `bibleRefs.js`, `pageStorage.js`, `textPage.js`, `importFile.js`, `manifest.webmanifest`, `sw.js` | Обов'язкові файли оболонки (кешуються під час `install` з `cache: 'reload'`) |
| `OPTIONAL_ASSETS` | `sw.js` | `icon192.png`, `icon512.png` | Другорядні файли (помилка не блокує установку) |
| `VENDOR_ASSETS` | `sw.js` | `vendor/fflate.min.js`, `vendor/pdf.min.js`, `vendor/pdf.worker.min.js` | Обов'язкові бібліотеки для офлайн-імпорту |
| `DATA_ASSETS` | `sw.js` | `bibleTextUK.json` | Фонове докешування після `activate` (не блокує старт) |

### Процедура оновлення версії
1. Одночасно змініть `CACHE_NAME` у `sw.js` та `APP_VERSION` у `textPage.js` (формат SemVer без `v`, напр. `1.12.277`).
2. `displayVersion()` спершу читає версію з кешованого `sw.js`, потім із назви кешу `bible-app-*`, і завжди відсікає префікс `v`. Офлайн мережевих запитів не виконує.
3. Примусове оновлення (`resetAppCache()`) видаляє лише кеші `bible-app-*` — дані користувача та `bible-data-v1` не зачіпаються.

---

## 3. Ключі `localStorage` (`textPage.js`)

| Ключ | Константа | Формат / значення | Призначення |
| --- | --- | --- | --- |
| `bible_pages` | `STORAGE_KEY` | JSON `{ title, content }[]` | Синхронна копія вкладок |
| `bible_pages_rev` | `STORAGE_REV_KEY` | ціле число | Ревізія знімка для синхронізації рівнів збереження |
| `bible_pages_overflow` | `STORAGE_OVERFLOW_KEY` | `'1'` або відсутній | Прапорець переповнення квоти `localStorage` |
| `bible_pages_corrupt_backup` | — | рядок | Резервна копія пошкодженого `bible_pages` при помилці парсингу JSON |
| `bible_page_scrolls` | `SCROLLS_STORAGE_KEY` | JSON `number[]` | Позиція прокрутки для кожної вкладки |
| `bible_ui_lang` | `LANG_STORAGE_KEY` | `'uk' \| 'en' \| 'ru' \| 'es' \| 'pl'` | Збережена мова інтерфейсу (до вибору вручну визначається за мовою пристрою, інакше `DEFAULT_LANG`) |
| `bible_text_lang` | `BIBLE_LANG_STORAGE_KEY` | `'uk' \| 'en' \| 'ru' \| 'es' \| 'pl'` | Мова біблійних підказок |
| `bible_font_scale` | `FONT_SCALE_STORAGE_KEY` | `60–180` | Масштаб основного тексту, `%` (типово `100`) |
| `bible_link_font_scale` | `LINK_FONT_SCALE_STORAGE_KEY` | `60–180` | Масштаб тексту посилань/підказок, `%` (типово `100`) |
| `bible_timer_pinned` | `TIMER_PIN_STORAGE_KEY` | `'1'` / `'0'` | Закріплення цифр таймера («відображати») |
| `bible_timer_minutes` | `PLANNED_MINUTES_KEY` | `0.5–1440` | Тривалість сесії, хв (типово `30`) |

---

## 4. Сховища `IndexedDB` і `CacheStorage` (`textPage.js`)

| Параметр | Значення | Призначення |
| --- | --- | --- |
| `PAGES_DB_NAME` | `'BibleLinkPagesDB'` | База IndexedDB |
| `PAGES_DB_VERSION` | `1` | Версія схеми |
| `PAGES_DB_STORE` | `'state'` | Object store для знімка сторінок |
| `PAGES_DB_RECORD_KEY` | `'pages_snapshot'` | Ключ об'єкта `{ pages, rev }` |
| `PAGES_BACKUP_CACHE` | `'bible-user-data-v1'` | Резервний кеш користувацьких документів |
| `PAGES_BACKUP_URL` | `'./__bible_pages_snapshot__.json'` | Адреса JSON-знімка в резервному кеші |

---

## 5. Константи поведінки (`textPage.js`, `importFile.js`)

| Константа | Значення | Опис |
| --- | --- | --- |
| `SUPPORTED_LANGS` | `['uk', 'en', 'ru', 'es', 'pl']` | Підтримувані коди мов |
| `DEFAULT_LANG` | `'uk'` | Базова мова за замовчуванням (якщо мова пристрою не входить до `SUPPORTED_LANGS`) |
| `BIBLE_FILES` | `uk`: `bibleTextUK.json` (`6.8 МБ`), `en`: `bibleTextEN.json` (`4.6 МБ`), `ru`: `bibleTextRU.json` (`6.7 МБ`), `es`: `bibleTextES.json` (`4.5 МБ`), `pl`: `bibleTextPL.json` (`4.8 МБ`) | Файли біблійних баз |
| `MAX_VERSES` | `40` | Максимум віршів у підказці для діапазону |
| `CHAPTER_PREVIEW` | `10` | Максимум віршів для посилання лише на розділ |
| `FONT_SCALE_MIN` / `MAX` / `STEP` / `DEFAULT` | `60` / `180` / `10` / `100` | Межі й крок для кнопок `A−`/`A+` (повзунок `<input type="range">` має `step="5"`) |
| `PLANNED_MIN` / `MAX` / `DEFAULT` | `0.5` / `1440` / `30` | Межі й типове значення таймера (хв) |
| `PLANNED_PRESETS` | `[30, 40, 50, 60]` | Швидкі кнопки вибору часу |
| `MAX_FILE_BYTES` (`importFile.js`) | `40 * 1024 * 1024` (`40 МБ`) | Граничний розмір файлу імпорту |
| Ліміт назви вкладки | `60` символів | Обрізається в `saveNewPage()` |

---

## 6. Параметри маніфесту (`manifest.webmanifest`)

| Поле | Значення |
| --- | --- |
| `id` | `"bible-text-preview"` |
| `name` / `short_name` | `"Bible Text Viewer"` |
| `start_url` / `scope` | `"./"` |
| `display` | `"standalone"` |
| `lang` | `"uk"` |
| `theme_color` / `background_color` | `"#ffffff"` |
| `icons` | `./icon192.png` (`192×192`), `./icon512.png` (`512×512`) |

---

## 7. Технічні застереження («граблі»)

- **Розсинхрон версій:** `CACHE_NAME` і `APP_VERSION` мають змінюватися разом (перевіряється автотестом).
- **Старі ідентифікатори:** `id` (`"bible-text-preview"`) і `PAGES_DB_NAME` (`"BibleLinkPagesDB"`) навмисно не перейменовані — їх зміна без міграції змусить браузер сприймати застосунок як новий або втратити доступ до збережених вкладок.
- **Квота `localStorage`:** при перевищенні (~5 МБ) великі документи переходять у режим `bible_pages_overflow = '1'` і зберігаються тільки в `IndexedDB` + `CacheStorage`. Не використовуйте «Clear site data» у DevTools — це видалить усі рівні збереження.
- **Кілька PWA на одному домені:** спільний origin ділить `localStorage`, `IndexedDB`, `CacheStorage` і реєстрації Service Worker (`resetAppCache()` знімає реєстрації через `getRegistrations()`, тому при співіснуванні з іншими PWA на одному домені слід фільтрувати за `scope`).
- **Оновлення під час редагування:** подія `controllerchange` у Service Worker відкладає перезавантаження сторінки (`safeReloadWhenIdle()`), доки відкритий діалог додавання тексту або триває асинхронний запис.
- **Навігація при перезавантаженні:** у `sw.js` запити `navigate` із `cache: 'reload'` обслуговуються з активного кешу (з паралельним викликом `registration.update()`), щоб новий HTML не змішувався зі старим закешованим JS.
- **Крок масштабування шрифту:** кнопки `A−`/`A+` змінюють розмір на `10%`, тоді як повзунок у розмітці — на `5%`.
- **Зайвий ресурс:** `fone.jpg` лежить у корені проєкту, але не використовується стилями (тести забороняють його підключення в `style.css`).
