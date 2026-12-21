# Конфігурація та налаштування — Bible Text Viewer

## Огляд і архітектура верхнього рівня

Цей документ описує всі параметри, ключі локального сховища, імена баз/кешів та константи, які керують поведінкою **Bible Text Viewer** (`1.12.276`).

Конфігурація розподілена між чотирма точками:
- **Сервер (`server.js`):** порт і заголовки `Cache-Control: no-cache` для `html`, `js`, `css`, `webmanifest`.
- **Service Worker (`sw.js`):** версія кешу оболонки, роздільний кеш даних і переліки ресурсів для офлайн-роботи.
- **Ядро застосунку (`textPage.js`):** константи інтерфейсу, мов, таймера, шрифтів, розпізнавання й багаторівневого збереження документів.
- **Маніфест (`manifest.webmanifest`):** PWA-ідентифікатор, назва, режим відображення та іконки.

---

## Конфігурація та налаштування

### 1. Змінні середовища та запуск
| Параметр | Файл | Значення за замовчуванням | Опис |
| --- | --- | --- | --- |
| `PORT` | `server.js` | `3000` | Порт HTTP-сервера Express (слухає `0.0.0.0`) |

### 2. Версіонування та Service Worker (`sw.js`, `textPage.js`)
| Константа | Файл | Значення | Призначення |
| --- | --- | --- | --- |
| `CACHE_NAME` | `sw.js` | `'bible-app-1.12.276'` | Назва кешу оболонки; при зміні старі `bible-app-*` видаляються на етапі `activate` |
| `DATA_CACHE` | `sw.js` | `'bible-data-v1'` | Постійний кеш для баз Біблії (`bibleText*.json`) і бібліотек `vendor/` |
| `APP_VERSION` | `textPage.js` | `'1.12.276'` | Версія застосунку (мусить збігатися з `CACHE_NAME` без префікса `bible-app-`) |
| `CORE_ASSETS` | `sw.js` | `./`, `index.html`, `style.css`, `textPage.js`, `importFile.js`, `manifest.webmanifest`, `sw.js` | Обов'язкові файли оболонки (кешуються під час `install` з `cache: 'reload'`) |
| `OPTIONAL_ASSETS` | `sw.js` | `icon192.png`, `icon512.png` | Другорядні файли оболонки (помилка не блокує установку) |
| `VENDOR_ASSETS` | `sw.js` | `vendor/fflate.min.js`, `vendor/pdf.min.js`, `vendor/pdf.worker.min.js` | Обов'язкові бібліотеки імпорту Word/PDF |
| `DATA_ASSETS` | `sw.js` | `bibleTextUK.json` | Фонове докешування після `activate` (не блокує старт) |

### 3. Ключі `localStorage` (`textPage.js`)
| Ключ | Константа | Значення / формат | Призначення |
| --- | --- | --- | --- |
| `bible_pages` | `STORAGE_KEY` | JSON-масив `{ title, content }[]` | Синхронна копія збережених документів/вкладок |
| `bible_pages_rev` | `STORAGE_REV_KEY` | ціле число | Ревізія знімка сторінок для узгодження з IndexedDB / CacheStorage |
| `bible_pages_overflow` | `STORAGE_OVERFLOW_KEY` | `'1'` або відсутній | Прапорець переповнення квоти `localStorage` (повні дані лежать у IndexedDB / CacheStorage) |
| `bible_pages_corrupt_backup` | — | рядок | Резервна копія пошкодженого значення `bible_pages`, якщо JSON не вдалося розібрати |
| `bible_page_scrolls` | `SCROLLS_STORAGE_KEY` | JSON-масив чисел | Позиція прокрутки окремо для кожної вкладки |
| `bible_ui_lang` | `LANG_STORAGE_KEY` | `'uk' \| 'en' \| 'ru' \| 'es' \| 'pl'` | Обрана мова інтерфейсу (за замовчуванням `'uk'`) |
| `bible_text_lang` | `BIBLE_LANG_STORAGE_KEY` | `'uk' \| 'en' \| 'ru' \| 'es' \| 'pl'` | Обрана мова біблійних підказок |
| `bible_font_scale` | `FONT_SCALE_STORAGE_KEY` | число `60–180` | Масштаб основного тексту (`%`, типово `100`) |
| `bible_link_font_scale` | `LINK_FONT_SCALE_STORAGE_KEY` | число `60–180` | Масштаб шрифту в біблійних підказках (`%`, типово `100`) |
| `bible_timer_pinned` | `TIMER_PIN_STORAGE_KEY` | `'1'` / `'0'` | Закріплення цифр таймера на сторінці («відображати») |
| `bible_timer_minutes` | `PLANNED_MINUTES_KEY` | число `0.5–1440` | Запланована тривалість сесії у хвилинах (типово `30`) |

### 4. Сховища IndexedDB та CacheStorage (`textPage.js`)
| Параметр | Значення | Призначення |
| --- | --- | --- |
| `PAGES_DB_NAME` | `'BibleLinkPagesDB'` | Назва бази IndexedDB |
| `PAGES_DB_VERSION` | `1` | Версія схеми IndexedDB |
| `PAGES_DB_STORE` | `'state'` | Object store для знімка сторінок |
| `PAGES_DB_RECORD_KEY` | `'pages_snapshot'` | Ключ запису з `{ pages, rev }` |
| `PAGES_BACKUP_CACHE` | `'bible-user-data-v1'` | Резервний кеш CacheStorage для документів користувача |
| `PAGES_BACKUP_URL` | `'./__bible_pages_snapshot__.json'` | Внутрішня адреса JSON-знімка у `PAGES_BACKUP_CACHE` |

### 5. Біхевіоральні константи (`textPage.js`, `importFile.js`)
| Константа | Значення | Опис |
| --- | --- | --- |
| `SUPPORTED_LANGS` | `['uk', 'en', 'ru', 'es', 'pl']` | Підтримувані мови інтерфейсу та біблійних баз |
| `DEFAULT_LANG` | `'uk'` | Мова за замовчуванням |
| `BIBLE_FILES` | `uk: bibleTextUK.json` (`6.8 МБ`), `en: bibleTextEN.json` (`4.6 МБ`), `ru: bibleTextRU.json` (`6.7 МБ`), `es: bibleTextES.json` (`4.5 МБ`), `pl: bibleTextPL.json` (`4.8 МБ`) | Відповідність мов до JSON-баз |
| `MAX_VERSES` | `40` | Максимум віршів у підказці для діапазону |
| `CHAPTER_PREVIEW` | `10` | Скільки віршів показувати, якщо вказано лише розділ |
| `FONT_SCALE_MIN` / `MAX` / `STEP` / `DEFAULT` | `60` / `180` / `10` / `100` | Межі й крок масштабування кнопками `A−`/`A+` (повзунок має `step="5"`) |
| `PLANNED_MIN` / `MAX` / `DEFAULT` | `0.5` / `1440` / `30` | Межі й типове значення тривалості таймера (хв) |
| `PLANNED_PRESETS` | `[30, 40, 50, 60]` | Швидкі кнопки вибору тривалості в боковій панелі |
| `MAX_FILE_BYTES` (`importFile.js`) | `40 * 1024 * 1024` (40 МБ) | Максимальний розмір файлу для імпорту |
| Обмеження назви вкладки | `60` символів | Обрізається в `saveNewPage()` |

### 6. Маніфест PWA (`manifest.webmanifest`)
- `id`: `"bible-text-preview"`
- `name` / `short_name`: `"Bible Text Viewer"`
- `start_url` / `scope`: `"./"`
- `display`: `"standalone"`
- `lang`: `"uk"`
- `theme_color` / `background_color`: `"#ffffff"`
- Іконки: `./icon192.png` (`192×192`), `./icon512.png` (`512×512`)

---

## Сценарії та можливості

- **Оновлення версії програми:** одночасно збільшити `CACHE_NAME` у `sw.js` і `APP_VERSION` у `textPage.js` (у форматі SemVer без `v`, напр. `1.12.276`). Натискання «Оновити версію» або номера версії у вікні «Про програму» скидає лише кеш оболонки `bible-app-*` і перезавантажує застосунок; `bible-data-v1` і дані користувача не зачіпаються.
- **Офлайн-відображення версії:** `displayVersion()` читає версію з кешованого `sw.js`, потім із назви кешу `bible-app-*`, при відсутності інтернету не робить мережевих запитів і завжди прибирає префікс `v`.
- **Початкове завантаження та скидання шрифтів:** користувач може змінювати масштаб основного тексту й посилань окремо або натиснути кнопку відсотка (`100%`) для швидкого скидання.

---

## Відомі обмеження та «граблі»

- **Невідповідність `CACHE_NAME` і `APP_VERSION`:** перевіряється автотестом; якщо змінити лише одне значення, номер версії в офлайн-режимі розходитиметься.
- **Квота `localStorage`:** браузер зазвичай обмежує `localStorage` до ~5 МБ, тому великі Word/PDF-документи автоматично переходять у режим `overflow` (`bible_pages_overflow = '1'`) і зберігаються лише в `IndexedDB` + `CacheStorage`. Очищення сховища сайту в браузері видалить усі ці рівні одночасно.
- **Перезавантаження під час відкритого діалогу:** `controllerchange` у Service Worker відкладає `location.reload()` через `safeReloadWhenIdle()`, поки відкритий діалог додавання тексту (`#addDialog`) або триває асинхронний запис документів.
- **Кешування на одному домені:** `resetAppCache()` викликає `navigator.serviceWorker.getRegistrations()` і знімає реєстрацію Service Worker для поточного origin. Якщо на одному домені працюють інші PWA, варто обмежити це перевіркою `scope`.
- **Збереження сумісності імені бази та `id`:** `PAGES_DB_NAME` досі має назву `BibleLinkPagesDB`, а `manifest.webmanifest` — `id: "bible-text-preview"`. Не змінюйте ці значення без міграції даних, інакше вже встановлені екземпляри втратять доступ до збережених документів або встановляться як новий застосунок.
- **Регулювання кроку шрифту:** кнопки `A−`/`A+` змінюють масштаб із кроком `10%`, тоді як `<input type="range">` у розмітці використовує крок `5%`.
- **Невикористаний ресурс:** файл `fone.jpg` присутній у корені репозиторію, але не використовується стилями (тести перевіряють його відсутність у `style.css`).
