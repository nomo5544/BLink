/* Bible Text Viewer — логіка застосунку.
   Сторінки зберігаються в localStorage, біблійний текст береться з bibleTextUK.json / bibleTextEN.json / bibleTextRU.json / bibleTextES.json / bibleTextPL.json. */

const STORAGE_KEY = 'bible_pages';
const STORAGE_REV_KEY = 'bible_pages_rev';
const STORAGE_OVERFLOW_KEY = 'bible_pages_overflow';
const PAGES_DB_NAME = 'BibleLinkPagesDB';
const PAGES_DB_VERSION = 1;
const PAGES_DB_STORE = 'state';
const PAGES_DB_RECORD_KEY = 'pages_snapshot';
const PAGES_BACKUP_CACHE = 'bible-user-data-v1';
const PAGES_BACKUP_URL = './__bible_pages_snapshot__.json';
const SCROLLS_STORAGE_KEY = 'bible_page_scrolls';
const LAST_PAGE_STORAGE_KEY = 'bible_last_page_index';
const LANG_STORAGE_KEY = 'bible_ui_lang';
const BIBLE_LANG_STORAGE_KEY = 'bible_text_lang';
const FONT_SCALE_STORAGE_KEY = 'bible_font_scale';
const LINK_FONT_SCALE_STORAGE_KEY = 'bible_link_font_scale';
const TIMER_PIN_STORAGE_KEY = 'bible_timer_pinned';
const FONT_SCALE_MIN = 60;
const FONT_SCALE_MAX = 180;
const FONT_SCALE_STEP = 10;
const FONT_SCALE_DEFAULT = 100;
const SUPPORTED_LANGS = ['uk', 'en', 'ru', 'es', 'pl'];
const DEFAULT_LANG = 'uk';
const MAX_VERSES = 40;        // максимум віршів у підказці для діапазону
const CHAPTER_PREVIEW = 10;   // скільки віршів показувати, якщо вказано лише розділ

const I18N = {
    uk: {
        langLabel: 'Вибір мови',
        welcomeHtml: '<p>«Коли хто говорить, говори, як Божі слова. Коли хто служить, то служи, як від сили, яку дає Бог, щоб Бог прославлявся в усьому Ісусом Христом, що Йому слава та влада на віки вічні, амінь.» (1 Петра 4:11)</p>',
        versionLabel: 'Версія:',
        addBtn: 'додати',
        addBtnTop: 'додати',
        addBtnBottom: 'текст',
        addBtnAria: 'Додати сторінку',
        pageTitlePlaceholder: 'Назва вкладки',
        inputPlaceholder: 'Вставте або напишіть текст тут...',
        saveBtn: 'Зберегти',
        cancelBtn: 'Скасувати',
        uploadBtn: 'Завантажити',
        fileHint: 'Word, PDF, TXT',
        fileLoading: 'Завантаження…',
        pdfProgress: (n, total) => `Читання PDF: сторінка ${n} з ${total}…`,
        fileEmptyError: 'У файлі не знайдено тексту.',
        fileReady: (name) => `Готово: ${name}. Перегляньте текст і натисніть «Зберегти» (або Enter).`,
        fileGenericError: 'Не вдалося прочитати файл.',
        fileOfflineUnavailable: 'Немає підключення до інтернету, а модуль імпорту ще не кешовано. Відкрийте програму один раз онлайн.',
        untitled: 'Без назви',
        defaultLesson: (n) => `Вкладка ${n}`,
        deleteTabAria: 'видалити документ',
        deleteConfirm: (title) => `Видалити «${title}»?`,
        deleteBtn: 'Видалити',
        okBtn: 'OK',
        updateBtn: 'Оновити',
        deleteSaveFail: 'Не вдалося оновити збережені дані. Зміни можуть зникнути після перезапуску.',
        saveQuotaFail: 'Не вдалося зберегти: сховище браузера заповнене. Видаліть непотрібні сторінки.',
        minUnit: 'хв',
        sessionPrefix: 'сесія: ',
        progressAria: 'Прогрес за часом',
        limitBtnTitle: 'Натисніть — старт/пауза, двічі — скинути',
        limitPopAria: 'Тривалість смуги прогресу',
        limitSaveBtn: 'так',
        opMenuBtn: 'Операційне меню',
        timerPinText: 'відображати',
        timerPinTop: 'відображати',
        timerPinBottom: '',
        timerPinAria: 'Відображати',
        timerStart: 'Старт',
        timerStop: 'Стоп',
        cacheResetConfirm: 'Оновити застосунок до найновішої версії?',
        installBtn: 'Встановити додаток',
        iosInstallTitle: 'Встановлення на iPhone / iPad',
        iosInstallSteps: '1. Натисніть кнопку «Поділитися» у панелі Safari.\n2. Прокрутіть вниз і виберіть «На початковий екран».',
        iosInstallClose: 'Закрити',
        emptyAddBtn: 'Додати текст',
        toNotesBtn: 'До конспекту',
        menuBtn: 'Меню',
        menuLangLabel: 'Мова інтерфейсу',
        menuLangBtn: 'Мова інтерфейсу',
        menuFontBtn: 'Розмір шрифту',
        fontMainLabel: 'Основний текст',
        fontLinkLabel: 'Посилання',
        fontDecTitle: 'Зменшити шрифт',
        fontIncTitle: 'Збільшити шрифт',
        fontResetTitle: 'Скинути розмір шрифту',
        menuInstallBtn: 'Встановити програму',
        langBtnTitle: 'Змінити мову посилань',
        addBtnTitle: 'Додати текст або завантажити файл',
        menuBtnTitle: 'Меню',
        resetTimerTitle: 'Скинути таймер',
        timerStartTitle: 'Почати зворотний відлік часу',
        timerStopTitle: 'Зупинити відлік часу',
        aboutBtn: 'Про програму',
        aboutTitle: 'Про програму',
        aboutHelpBtn: 'Довідка',
        helpTitle: 'Довідка',
        helpBackBtn: 'Назад',
        aboutUpdateBtn: 'Оновити',
        abbrBtn: 'Скорочення',
        abbrBtnTitle: 'Скорочення книг Біблії',
        abbrDialogTitle: (langName) => `Скорочення (${langName})`,
        offlineUpdateError: 'Немає підключення до інтернету. Оновлення можливе лише онлайн; поточна версія збережена для роботи офлайн.',
        helpFeaturesTitle: 'Можливості',
        helpFeaturesHint: 'Вставляйте текст вручну або імпортуйте файли Word (.docx), PDF та TXT зі збереженням базового форматування (у тому числі з Google Docs). Програма автоматично знаходить біблійні посилання п’ятьма мовами (66 книг) і показує текст віршів при наведенні чи натисканні, зберігає документи у вкладках, пам’ятає місце прокрутки для кожної вкладки та працює офлайн.',
        aboutLangTitle: 'Мова, шрифт і скорочення',
        aboutLangHint: 'У меню «☰» угорі праворуч доступні перелік скорочень книг Біблії («Скорочення»), «Мова інтерфейсу» та «Розмір шрифту» окремо для основного тексту й посилань. Поруч розташована кнопка вибору мови біблійних підказок. Якщо посилання в тексті не активне, можливо, воно не збігається зі скороченнями, заданими програмою, — варто звіритися зі списком у «Скорочення».',
        aboutAddTitle: 'Тексти, вкладки та таймер',
        aboutAddHint: 'Натисніть кнопку з повзунками ліворуч біля «сесія», щоб відкрити бокову панель: там кнопка «додати текст» дозволяє вставити текст або завантажити файл Word (.docx), PDF чи TXT у нову вкладку. У цій самій панелі задається тривалість таймера (готові пресети або власне значення), прапорець «відображати» та перемикання або видалення вкладок («✕»); кнопка «сесія» запускає чи ставить таймер на паузу (подвійний клік — скидання). Угорі відображається смуга прогресу з позначенням перевищення часу.',
        aboutInstallTitle: 'Як встановити програму',
        aboutInstallHint: 'На комп’ютері або Android натисніть «Встановити додаток» у вікні «Про програму», угорі сторінки чи в меню «☰» (або значок встановлення в адресному рядку браузера), щоб користуватися програмою офлайн. На iPhone / iPad відкрийте «Поділитися» в Safari та виберіть «На початковий екран».',
        helpLimitsTitle: 'Особливості та обмеження',
        helpLimitsHint: 'Старий формат Word (.doc) та ярлики Google Docs (.gdoc) не підтримуються — збережіть документ як .docx. Відскановані PDF без текстового шару не розпізнаються. Локальні зображення, колонтитули, коментарі й виправлення з Word пропускаються. Максимальний розмір файлу — 40 МБ. Для першого кешування бази Біблії й імпорту файлів потрібно один раз відкрити програму онлайн; оновлення версії теж виконується лише онлайн (вкладки при цьому зберігаються). Дані зберігаються локально на пристрої без хмарної синхронізації.',
        aboutDescription: 'Bible Text Viewer задуманий для використання під час проповіді чи лекції: він допомагає залишатися зосередженим на думці й Слові, тримаючи текст і біблійні посилання поруч, без зайвого перемикання. Водночас програмою зручно користуватися і як звичайною читалкою для конспектів, статей чи роздумів — навіть без інтернету.',
        aboutAuthor: 'Творча ідея: Олег Лозінський'
    },
    en: {
        langLabel: 'Language',
        welcomeHtml: '<p>“If anyone speaks, let him speak as the oracles of God. If anyone ministers, let him do it as with the ability which God supplies, that in all things God may be glorified through Jesus Christ, to whom belong the glory and the dominion forever and ever. Amen.” (1 Peter 4:11)</p>',
        versionLabel: 'Version:',
        addBtn: 'add',
        addBtnTop: 'add',
        addBtnBottom: 'text',
        addBtnAria: 'Add page',
        pageTitlePlaceholder: 'Tab title',
        inputPlaceholder: 'Paste or write text here...',
        saveBtn: 'Save',
        cancelBtn: 'Cancel',
        uploadBtn: 'Upload',
        fileHint: 'Word (.docx), PDF (.pdf), TXT (.txt)',
        fileLoading: 'Loading…',
        pdfProgress: (n, total) => `Reading PDF: page ${n} of ${total}…`,
        fileEmptyError: 'No text found in the file.',
        fileReady: (name) => `Ready: ${name}. Review the text and click “Save” (or press Enter).`,
        fileGenericError: 'Failed to read the file.',
        fileOfflineUnavailable: 'No internet connection and the file importer is not cached yet. Open the app once while online.',
        untitled: 'Untitled',
        defaultLesson: (n) => `Tab ${n}`,
        deleteTabAria: 'delete document',
        deleteConfirm: (title) => `Delete “${title}”?`,
        deleteBtn: 'Delete',
        okBtn: 'OK',
        updateBtn: 'Update',
        deleteSaveFail: 'Failed to update saved data. Changes may be lost after restart.',
        saveQuotaFail: 'Could not save: browser storage is full. Delete unused pages.',
        minUnit: 'min',
        sessionPrefix: 'session: ',
        progressAria: 'Time progress',
        limitBtnTitle: 'Click to start/pause, double-click to reset',
        limitPopAria: 'Progress bar duration',
        limitSaveBtn: 'ok',
        opMenuBtn: 'Operational menu',
        timerPinText: 'display',
        timerPinTop: 'display',
        timerPinBottom: '',
        timerPinAria: 'Display',
        timerStart: 'Start',
        timerStop: 'Stop',
        cacheResetConfirm: 'Update the app to the latest version?',
        installBtn: 'Install app',
        iosInstallTitle: 'Install on iPhone / iPad',
        iosInstallSteps: '1. Tap the Share button in Safari.\n2. Scroll down and tap "Add to Home Screen".',
        iosInstallClose: 'Close',
        emptyAddBtn: 'Add text',
        toNotesBtn: 'To notes',
        menuBtn: 'Menu',
        menuLangLabel: 'Interface language',
        menuLangBtn: 'Interface language',
        menuFontBtn: 'Font size',
        fontMainLabel: 'Main text',
        fontLinkLabel: 'References',
        fontDecTitle: 'Decrease font size',
        fontIncTitle: 'Increase font size',
        fontResetTitle: 'Reset font size',
        menuInstallBtn: 'Install app',
        langBtnTitle: 'Change reference language',
        addBtnTitle: 'Add text or upload a file',
        menuBtnTitle: 'Menu',
        resetTimerTitle: 'Reset timer',
        timerStartTitle: 'Start countdown timer',
        timerStopTitle: 'Stop countdown timer',
        aboutBtn: 'About',
        aboutTitle: 'About',
        aboutHelpBtn: 'Help',
        helpTitle: 'Help',
        helpBackBtn: 'Back',
        aboutUpdateBtn: 'Update',
        abbrBtn: 'Abbreviations',
        abbrBtnTitle: 'Bible book abbreviations',
        abbrDialogTitle: (langName) => `Abbreviations (${langName})`,
        offlineUpdateError: 'No internet connection. Updates require internet access; the current version remains saved for offline use.',
        helpFeaturesTitle: 'Features',
        helpFeaturesHint: 'Paste text manually or import Word (.docx), PDF, and TXT files while preserving basic formatting (including from Google Docs). The app automatically detects Bible references in 5 languages (66 books), shows verse text on hover or tap, saves documents in tabs, remembers the scroll position for each tab, and works offline.',
        aboutLangTitle: 'Language, font, and abbreviations',
        aboutLangHint: 'The “☰” menu in the top-right corner provides Bible book abbreviations (“Abbreviations”), “Interface language”, and “Font size” separately for main text and references. Next to it is the button to switch the Bible tooltip language. If a reference in the text is not active, it may not match the abbreviations configured in the app — check the list under “Abbreviations”.',
        aboutAddTitle: 'Texts, tabs, and timer',
        aboutAddHint: 'Click the sliders button at the top left next to “session” to open the side panel: the “add text” button lets you paste text or upload a Word (.docx), PDF, or TXT file as a tab. The same panel holds timer duration presets or a custom value, the “display” checkbox, and tab switching or deletion (“✕”); the “session” button starts or pauses the timer (double-click to reset). A progress bar at the top shows elapsed time and overtime.',
        aboutInstallTitle: 'How to install the app',
        aboutInstallHint: 'On desktop or Android, click “Install app” in the About dialog, at the top of the page, or in the “☰” menu (or the install icon in your browser address bar) to use the app offline. On iPhone / iPad, tap Share in Safari and choose “Add to Home Screen”.',
        helpLimitsTitle: 'Notes and limitations',
        helpLimitsHint: 'Legacy Word (.doc) files and Google Docs shortcuts (.gdoc) are not supported — export as .docx first. Scanned PDFs without a text layer cannot be read. Local Word images, headers/footers, comments, and tracked changes are skipped. Maximum file size is 40 MB. Open the app once while online to cache the Bible database and file importer; version updates also require an internet connection (your saved tabs remain intact). All data is stored locally on your device with no cloud sync.',
        aboutDescription: 'Bible Text Viewer is designed for use during a sermon or lecture: it helps you stay focused on your message and Scripture, keeping your notes and Bible references right at hand without switching apps. It also works comfortably as an everyday reader for study notes, articles, or personal reflection — even offline.',
        aboutAuthor: 'Creative idea: Oleh Lozinskyi'
    },
    ru: {
        langLabel: 'Выбор языка',
        welcomeHtml: '<p>«Говорит ли кто, говори как слова Божии; служит ли кто, служи по силе, какую дает Бог, дабы во всем прославлялся Бог через Иисуса Христа, Которому слава и держава во веки веков. Аминь.» (1 Петра 4:11)</p>',
        versionLabel: 'Версия:',
        addBtn: 'добавить',
        addBtnTop: 'добавить',
        addBtnBottom: 'текст',
        addBtnAria: 'Добавить страницу',
        pageTitlePlaceholder: 'Название вкладки',
        inputPlaceholder: 'Вставьте или напишите текст здесь...',
        saveBtn: 'Сохранить',
        cancelBtn: 'Отменить',
        uploadBtn: 'Загрузить',
        fileHint: 'Word (.docx), PDF (.pdf), TXT (.txt)',
        fileLoading: 'Загрузка…',
        pdfProgress: (n, total) => `Чтение PDF: страница ${n} из ${total}…`,
        fileEmptyError: 'В файле не найдено текста.',
        fileReady: (name) => `Готово: ${name}. Проверьте текст и нажмите «Сохранить» (или Enter).`,
        fileGenericError: 'Не удалось прочитать файл.',
        fileOfflineUnavailable: 'Нет подключения к интернету, а модуль импорта ещё не кэширован. Откройте приложение один раз с интернетом.',
        untitled: 'Без названия',
        defaultLesson: (n) => `Вкладка ${n}`,
        deleteTabAria: 'удалить документ',
        deleteConfirm: (title) => `Удалить «${title}»?`,
        deleteBtn: 'Удалить',
        okBtn: 'ОК',
        updateBtn: 'Обновить',
        deleteSaveFail: 'Не удалось обновить сохраненные данные. Изменения могут исчезнуть после перезапуска.',
        saveQuotaFail: 'Не удалось сохранить: хранилище браузера заполнено. Удалите ненужные страницы.',
        minUnit: 'мин',
        sessionPrefix: 'сессия: ',
        progressAria: 'Прогресс по времени',
        limitBtnTitle: 'Нажмите — старт/пауза, дважды — сбросить',
        limitPopAria: 'Длительность полосы прогресса',
        limitSaveBtn: 'да',
        opMenuBtn: 'Операционное меню',
        timerPinText: 'показывать',
        timerPinTop: 'показывать',
        timerPinBottom: '',
        timerPinAria: 'Показывать',
        timerStart: 'Старт',
        timerStop: 'Стоп',
        cacheResetConfirm: 'Обновить приложение до последней версии?',
        installBtn: 'Установить приложение',
        iosInstallTitle: 'Установка на iPhone / iPad',
        iosInstallSteps: '1. Нажмите кнопку «Поделиться» в панели Safari.\n2. Прокрутите вниз и выберите «На экран „Домой“».',
        iosInstallClose: 'Закрыть',
        emptyAddBtn: 'Добавить текст',
        toNotesBtn: 'К конспекту',
        menuBtn: 'Меню',
        menuLangLabel: 'Язык интерфейса',
        menuLangBtn: 'Язык интерфейса',
        menuFontBtn: 'Размер шрифта',
        fontMainLabel: 'Основной текст',
        fontLinkLabel: 'Ссылки',
        fontDecTitle: 'Уменьшить шрифт',
        fontIncTitle: 'Увеличить шрифт',
        fontResetTitle: 'Сбросить размер шрифта',
        menuInstallBtn: 'Установить приложение',
        langBtnTitle: 'Изменить язык ссылок',
        addBtnTitle: 'Добавить текст или загрузить файл',
        menuBtnTitle: 'Меню',
        resetTimerTitle: 'Сбросить таймер',
        timerStartTitle: 'Начать обратный отсчёт времени',
        timerStopTitle: 'Остановить отсчёт времени',
        aboutBtn: 'О программе',
        aboutTitle: 'О программе',
        aboutHelpBtn: 'Справка',
        helpTitle: 'Справка',
        helpBackBtn: 'Назад',
        aboutUpdateBtn: 'Обновить',
        abbrBtn: 'Сокращения',
        abbrBtnTitle: 'Сокращения книг Библии',
        abbrDialogTitle: (langName) => `Сокращения (${langName})`,
        offlineUpdateError: 'Нет подключения к интернету. Обновление возможно только онлайн; текущая версия сохранена для работы офлайн.',
        helpFeaturesTitle: 'Возможности',
        helpFeaturesHint: 'Вставляйте текст вручную или импортируйте файлы Word (.docx), PDF и TXT с сохранением базового форматирования (в том числе из Google Docs). Программа автоматически находит библейские ссылки на пяти языках (66 книг) и показывает текст стихов при наведении или нажатии, сохраняет документы во вкладках, запоминает место прокрутки каждой вкладки и работает офлайн.',
        aboutLangTitle: 'Язык, шрифт и сокращения',
        aboutLangHint: 'В меню «☰» в правом верхнем углу доступны список сокращений книг Библии («Сокращения»), «Язык интерфейса» и «Размер шрифта» отдельно для основного текста и ссылок. Рядом находится кнопка выбора языка библейских подсказок. Если какая-то ссылка в тексте неактивна, возможно, она не совпадает с сокращениями, заданными программой, — сверьтесь со списком в разделе «Сокращения».',
        aboutAddTitle: 'Тексты, вкладки и таймер',
        aboutAddHint: 'Нажмите кнопку с ползунками слева возле «сессия», чтобы открыть боковую панель: кнопка «добавить текст» позволяет вставить текст или загрузить файл Word (.docx), PDF или TXT в новую вкладку. В этой же панели настраивается длительность таймера (готовые пресеты или своё значение), флажок «показывать», переключение и удаление вкладок («✕»); кнопка «сессия» запускает или ставит таймер на паузу (двойной клик — сброс). Вверху отображается полоса прогресса с индикатором превышения времени.',
        aboutInstallTitle: 'Как установить приложение',
        aboutInstallHint: 'На компьютере или Android нажмите «Установить приложение» в окне «О программе», вверху страницы или в меню «☰» (либо значок установки в адресной строке браузера) для работы офлайн. На iPhone / iPad нажмите «Поделиться» в Safari и выберите «На экран „Домой“».',
        helpLimitsTitle: 'Особенности и ограничения',
        helpLimitsHint: 'Старый формат Word (.doc) и ярлыки Google Docs (.gdoc) не поддерживаются — сохраните документ как .docx. Отсканированные PDF без текстового слоя не распознаются. Локальные изображения, колонтитулы, комментарии и правки из Word пропускаются. Максимальный размер файла — 40 МБ. Для первичного кэширования базы Библии и импорта файлов откройте приложение один раз онлайн; обновление версии также выполняется только онлайн (вкладки сохраняются). Данные хранятся локально на устройстве без облачной синхронизации.',
        aboutDescription: 'Bible Text Viewer задуман для использования во время проповеди или лекции: он помогает оставаться сосредоточенным на мысли и Слове, держа текст и библейские ссылки рядом, без лишних переключений. В то же время программой удобно пользоваться и как обычной читалкой для конспектов, статей или размышлений — даже без интернета.',
        aboutAuthor: 'Творческая идея: Олег Лозинский'
    },
    es: {
        langLabel: 'Idioma',
        welcomeHtml: '<p>«Si alguno habla, hable conforme a la palabra de Dios; si alguno ministra, ministre conforme al poder que Dios da; para que en todo sea Dios glorificado por Jesucristo, al cual sea gloria e imperio para siempre jamás. Amén.» (1 Pedro 4:11)</p>',
        versionLabel: 'Versión:',
        addBtn: 'añadir',
        addBtnTop: 'añadir',
        addBtnBottom: 'texto',
        addBtnAria: 'Añadir página',
        pageTitlePlaceholder: 'Título de la pestaña',
        inputPlaceholder: 'Pegue o escriba el texto aquí...',
        saveBtn: 'Guardar',
        cancelBtn: 'Cancelar',
        uploadBtn: 'Subir',
        fileHint: 'Word (.docx), PDF (.pdf), TXT (.txt)',
        fileLoading: 'Cargando…',
        pdfProgress: (n, total) => `Leyendo PDF: página ${n} de ${total}…`,
        fileEmptyError: 'No se encontró texto en el archivo.',
        fileReady: (name) => `Listo: ${name}. Revise el texto y pulse «Guardar» (o Enter).`,
        fileGenericError: 'No se pudo leer el archivo.',
        fileOfflineUnavailable: 'Sin conexión a internet y el importador de archivos aún no está en caché. Abra la aplicación una vez con conexión.',
        untitled: 'Sin título',
        defaultLesson: (n) => `Pestaña ${n}`,
        deleteTabAria: 'eliminar documento',
        deleteConfirm: (title) => `¿Eliminar «${title}»?`,
        deleteBtn: 'Eliminar',
        okBtn: 'OK',
        updateBtn: 'Actualizar',
        deleteSaveFail: 'No se pudieron actualizar los datos guardados. Los cambios podrían perderse al reiniciar.',
        saveQuotaFail: 'No se pudo guardar: el almacenamiento del navegador está lleno. Elimine páginas innecesarias.',
        minUnit: 'min',
        sessionPrefix: 'sesión: ',
        progressAria: 'Progreso de tiempo',
        limitBtnTitle: 'Clic para iniciar/pausar, doble clic para reiniciar',
        limitPopAria: 'Duración de la barra de progreso',
        limitSaveBtn: 'ok',
        opMenuBtn: 'Menú operativo',
        timerPinText: 'mostrar',
        timerPinTop: 'mostrar',
        timerPinBottom: '',
        timerPinAria: 'Mostrar',
        timerStart: 'Iniciar',
        timerStop: 'Detener',
        cacheResetConfirm: '¿Actualizar la aplicación a la última versión?',
        installBtn: 'Instalar aplicación',
        iosInstallTitle: 'Instalar en iPhone / iPad',
        iosInstallSteps: '1. Pulse el botón Compartir en la barra de Safari.\n2. Deslice hacia abajo y seleccione «Añadir a pantalla de inicio».',
        iosInstallClose: 'Cerrar',
        emptyAddBtn: 'Añadir texto',
        toNotesBtn: 'Al resumen',
        menuBtn: 'Menú',
        menuLangLabel: 'Idioma de la interfaz',
        menuLangBtn: 'Idioma de la interfaz',
        menuFontBtn: 'Tamaño de fuente',
        fontMainLabel: 'Texto principal',
        fontLinkLabel: 'Referencias',
        fontDecTitle: 'Reducir fuente',
        fontIncTitle: 'Aumentar fuente',
        fontResetTitle: 'Restablecer tamaño',
        menuInstallBtn: 'Instalar aplicación',
        langBtnTitle: 'Cambiar idioma de referencias',
        addBtnTitle: 'Añadir texto o subir un archivo',
        menuBtnTitle: 'Menú',
        resetTimerTitle: 'Reiniciar temporizador',
        timerStartTitle: 'Iniciar cuenta regresiva',
        timerStopTitle: 'Detener cuenta regresiva',
        aboutBtn: 'Acerca de',
        aboutTitle: 'Acerca de',
        aboutHelpBtn: 'Ayuda',
        helpTitle: 'Ayuda',
        helpBackBtn: 'Volver',
        aboutUpdateBtn: 'Actualizar',
        abbrBtn: 'Abreviaturas',
        abbrBtnTitle: 'Abreviaturas bíblicas',
        abbrDialogTitle: (langName) => `Abreviaturas (${langName})`,
        offlineUpdateError: 'Sin conexión a internet. La actualización requiere conexión; la versión actual sigue guardada para uso sin conexión.',
        helpFeaturesTitle: 'Funciones',
        helpFeaturesHint: 'Pega texto manualmente o importa archivos Word (.docx), PDF y TXT conservando el formato básico (incluido desde Google Docs). La aplicación detecta automáticamente referencias bíblicas en 5 idiomas (66 libros), muestra el texto de los versículos al pasar el cursor o tocar, guarda documentos en pestañas, recuerda la posición de lectura de cada pestaña y funciona sin conexión.',
        aboutLangTitle: 'Idioma, fuente y abreviaturas',
        aboutLangHint: 'En el menú «☰» arriba a la derecha encontrarás las abreviaturas bíblicas («Abreviaturas»), el «Idioma de la interfaz» y el «Tamaño de fuente» por separado para el texto principal y las referencias. Al lado está el selector del idioma de las citas. Si una referencia del texto no está activa, es posible que no coincida con las abreviaturas configuradas en la aplicación: consulta la lista en «Abreviaturas».',
        aboutAddTitle: 'Textos, pestañas y temporizador',
        aboutAddHint: 'Pulsa el botón con deslizadores arriba a la izquierda junto a «sesión» para abrir el panel lateral: el botón «añadir texto» permite pegar texto o subir un archivo Word (.docx), PDF o TXT como pestaña. En el mismo panel puedes ajustar la duración (valores predefinidos o personalizados), marcar «mostrar», cambiar o eliminar pestañas («✕»); el botón «sesión» inicia o pausa el temporizador (doble clic para reiniciar). Arriba se muestra una barra de progreso con aviso de tiempo excedido.',
        aboutInstallTitle: 'Cómo instalar la aplicación',
        aboutInstallHint: 'En ordenador o Android, pulsa «Instalar aplicación» en el diálogo «Acerca de», arriba en la página o en el menú «☰» (o el icono de instalar en la barra del navegador) para usarla sin conexión. En iPhone / iPad, toca Compartir en Safari y elige «Añadir a pantalla de inicio».',
        helpLimitsTitle: 'Detalles y limitaciones',
        helpLimitsHint: 'No se admiten archivos antiguos de Word (.doc) ni accesos directos de Google Docs (.gdoc): expórtalos como .docx. Los PDF escaneados sin capa de texto no se pueden leer. Se omiten imágenes locales, encabezados/pies, comentarios y control de cambios de Word. El tamaño máximo de archivo es de 40 MB. Abre la aplicación una vez con conexión para almacenar en caché la base bíblica y el importador; las actualizaciones también requieren conexión (tus pestañas se conservan). Los datos se guardan localmente sin sincronización en la nube.',
        aboutDescription: 'Bible Text Viewer está pensado para usarse durante un sermón o una conferencia: ayuda a mantener la atención en el mensaje y en las Escrituras, con el texto y las citas bíblicas siempre a mano y sin distracciones. Al mismo tiempo, resulta muy cómodo como lector habitual para apuntes, artículos o reflexiones personales, incluso sin conexión.',
        aboutAuthor: 'Idea creativa: Oleh Lozinskyi'
    },
    pl: {
        langLabel: 'Język',
        welcomeHtml: '<p>«Jeśli ktoś mówi, niech mówi jak słowa Boże; jeśli ktoś służy, niech służy jak z mocy, której Bóg udziela, aby we wszystkim Bóg był uwielbiony przez Jezusa Chrystusa, któremu chwała i panowanie na wieki wieków. Amen.» (1. Piotra 4:11)</p>',
        versionLabel: 'Wersja:',
        addBtn: 'dodaj',
        addBtnTop: 'dodaj',
        addBtnBottom: 'tekst',
        addBtnAria: 'Dodaj stronę',
        pageTitlePlaceholder: 'Nazwa karty',
        inputPlaceholder: 'Wklej lub napisz tekst tutaj...',
        saveBtn: 'Zapisz',
        cancelBtn: 'Anuluj',
        uploadBtn: 'Prześlij',
        fileHint: 'Word (.docx), PDF (.pdf), TXT (.txt)',
        fileLoading: 'Ładowanie…',
        pdfProgress: (n, total) => `Odczyt PDF: strona ${n} z ${total}…`,
        fileEmptyError: 'Nie znaleziono tekstu w pliku.',
        fileReady: (name) => `Gotowe: ${name}. Sprawdź tekst i kliknij «Zapisz» (lub naciśnij Enter).`,
        fileGenericError: 'Nie udało się odczytać pliku.',
        fileOfflineUnavailable: 'Brak połączenia z internetem, a moduł importu nie został jeszcze zapisany w pamięci podręcznej. Otwórz aplikację raz online.',
        untitled: 'Bez tytułu',
        defaultLesson: (n) => `Karta ${n}`,
        deleteTabAria: 'usuń dokument',
        deleteConfirm: (title) => `Usunąć «${title}»?`,
        deleteBtn: 'Usuń',
        okBtn: 'OK',
        updateBtn: 'Aktualizuj',
        deleteSaveFail: 'Nie udało się zaktualizować zapisanych danych. Zmiany mogą zniknąć po ponownym uruchomieniu.',
        saveQuotaFail: 'Nie można zapisać: pamięć przeglądarki jest pełna. Usuń niepotrzebne strony.',
        minUnit: 'min',
        sessionPrefix: 'sesja: ',
        progressAria: 'Postęp czasu',
        limitBtnTitle: 'Kliknij — start/pauza, kliknij dwukrotnie — resetuj',
        limitPopAria: 'Czas trwania paska postępu',
        limitSaveBtn: 'ok',
        opMenuBtn: 'Menu operacyjne',
        timerPinText: 'pokazuj',
        timerPinTop: 'pokazuj',
        timerPinBottom: '',
        timerPinAria: 'Pokazuj',
        timerStart: 'Start',
        timerStop: 'Stop',
        cacheResetConfirm: 'Zaktualizować aplikację do najnowszej wersji?',
        installBtn: 'Zainstaluj aplikację',
        iosInstallTitle: 'Instalacja na iPhone / iPad',
        iosInstallSteps: '1. Stuknij przycisk Udostępnij na pasku Safari.\n2. Przewiń w dół i wybierz «Do ekranu początkowego».',
        iosInstallClose: 'Zamknij',
        emptyAddBtn: 'Dodaj tekst',
        toNotesBtn: 'Do notatek',
        menuBtn: 'Menu',
        menuLangLabel: 'Język interfejsu',
        menuLangBtn: 'Język interfejsu',
        menuFontBtn: 'Rozmiar czcionki',
        fontMainLabel: 'Tekst główny',
        fontLinkLabel: 'Odnośniki',
        fontDecTitle: 'Zmniejsz czcionkę',
        fontIncTitle: 'Zwiększ czcionkę',
        fontResetTitle: 'Przywróć rozmiar',
        menuInstallBtn: 'Zainstaluj aplikację',
        langBtnTitle: 'Zmień język odsyłaczy',
        addBtnTitle: 'Dodaj tekst lub prześlij plik',
        menuBtnTitle: 'Menu',
        resetTimerTitle: 'Resetuj minutnik',
        timerStartTitle: 'Rozpocznij odliczanie czasu',
        timerStopTitle: 'Zatrzymaj odliczanie czasu',
        aboutBtn: 'O programie',
        aboutTitle: 'O programie',
        aboutHelpBtn: 'Pomoc',
        helpTitle: 'Pomoc',
        helpBackBtn: 'Wstecz',
        aboutUpdateBtn: 'Aktualizuj',
        abbrBtn: 'Skróty',
        abbrBtnTitle: 'Skróty ksiąg biblijnych',
        abbrDialogTitle: (langName) => `Skróty (${langName})`,
        offlineUpdateError: 'Brak połączenia z internetem. Aktualizacja wymaga połączenia; bieżąca wersja pozostaje zapisana do pracy offline.',
        helpFeaturesTitle: 'Możliwości',
        helpFeaturesHint: 'Wklejaj tekst ręcznie lub importuj pliki Word (.docx), PDF i TXT z zachowaniem podstawowego formatowania (także z Google Docs). Program automatycznie wykrywa odnośniki biblijne w 5 językach (66 ksiąg), wyświetla treść wersetów po najechaniu lub stuknięciu, zapisuje dokumenty w kartach, pamięta pozycję przewijania każdej karty i działa offline.',
        aboutLangTitle: 'Język, czcionka i skróty',
        aboutLangHint: 'W menu «☰» w prawym górnym rogu dostępne są skróty ksiąg biblijnych („Skróty”), „Język interfejsu” oraz „Rozmiar czcionki” osobno dla tekstu głównego i odnośników. Obok znajduje się przycisk wyboru języka podpowiedzi biblijnych. Jeśli któryś odnośnik w tekście jest nieaktywny, możliwe, że nie pasuje do skrótów obsługiwanych przez program — warto sprawdzić listę w „Skróty”.',
        aboutAddTitle: 'Teksty, karty i minutnik',
        aboutAddHint: 'Kliknij przycisk z suwakami w lewym górnym rogu obok „sesja”, aby otworzyć panel boczny: przycisk „dodaj tekst” pozwala wkleić tekst lub wgrać plik Word (.docx), PDF albo TXT jako kartę. W tym samym panelu ustawisz czas minutnika (gotowe wartości lub własny czas), pole „pokazuj” oraz przełączysz lub usuniesz karty («✕»); przycisk „sesja” uruchamia lub wstrzymuje minutnik (podwójne kliknięcie resetuje). U góry widoczny jest pasek postępu z oznaczeniem przekroczenia czasu.',
        aboutInstallTitle: 'Jak zainstalować aplikację',
        aboutInstallHint: 'Na komputerze lub Androidzie kliknij „Zainstaluj aplikację” w oknie „O programie”, u góry strony albo w menu «☰» (lub ikonę instalacji na pasku adresu przeglądarki), aby korzystać z aplikacji offline. Na iPhone / iPad stuknij Udostępnij w Safari i wybierz „Do ekranu początkowego”.',
        helpLimitsTitle: 'Szczegóły i ograniczenia',
        helpLimitsHint: 'Starszy format Word (.doc) i skróty Google Docs (.gdoc) nie są obsługiwane — zapisz plik jako .docx. Zeskanowane pliki PDF bez warstwy tekstowej nie są rozpoznawane. Lokalne obrazy, nagłówki/stopki, komentarze i śledzone zmiany z Worda są pomijane. Maksymalny rozmiar pliku to 40 MB. Aby zapisać bazę Biblii i moduł importu w pamięci podręcznej, otwórz aplikację raz online; aktualizacja wersji również wymaga internetu (zapisane karty pozostają nienaruszone). Dane są przechowywane lokalnie bez synchronizacji w chmurze.',
        aboutDescription: 'Bible Text Viewer został zaprojektowany z myślą o użyciu podczas kazania lub wykładu: pomaga skupić się na myśli i Słowie, mając tekst i odnośniki biblijne zawsze pod ręką, bez zbędnego przełączania się. Jednocześnie świetnie sprawdza się jako wygodny czytnik do notatek, artykułów i osobistych rozważań — nawet offline.',
        aboutAuthor: 'Pomysł twórczy: Oleh Lozinskyi'
    }
};

let currentLang = DEFAULT_LANG;
let bibleLang = DEFAULT_LANG;
let currentFontScale = FONT_SCALE_DEFAULT;
let currentLinkFontScale = FONT_SCALE_DEFAULT;

function detectDeviceLang() {
    try {
        const candidates = [];
        if (typeof navigator !== 'undefined') {
            if (Array.isArray(navigator.languages)) candidates.push(...navigator.languages);
            if (navigator.language) candidates.push(navigator.language);
            if (navigator.userLanguage) candidates.push(navigator.userLanguage);
        }
        for (const raw of candidates) {
            const base = String(raw || '').trim().toLowerCase().split(/[-_]/)[0];
            const normalized = base === 'ua' ? 'uk' : base;
            if (SUPPORTED_LANGS.includes(normalized)) return normalized;
        }
    } catch (e) { /* ignore */ }
    return DEFAULT_LANG;
}

function loadLang() {
    try {
        const saved = localStorage.getItem(LANG_STORAGE_KEY);
        if (SUPPORTED_LANGS.includes(saved)) return saved;
    } catch (e) { /* ignore */ }
    return detectDeviceLang();
}

function hasCustomBibleLang() {
    try {
        return SUPPORTED_LANGS.includes(localStorage.getItem(BIBLE_LANG_STORAGE_KEY));
    } catch (e) { return false; }
}

function loadBibleLang() {
    try {
        const saved = localStorage.getItem(BIBLE_LANG_STORAGE_KEY);
        if (SUPPORTED_LANGS.includes(saved)) return saved;
    } catch (e) { /* ignore */ }
    return currentLang;
}

function t(key, ...args) {
    const dict = I18N[currentLang] || I18N[DEFAULT_LANG];
    const val = dict[key] !== undefined ? dict[key] : I18N[DEFAULT_LANG][key];
    return typeof val === 'function' ? val(...args) : val;
}

window.BibleI18n = {
    getLang: () => currentLang,
    setLang: (lang) => applyLanguage(lang),
    getBibleLang: () => bibleLang,
    setBibleLang: (lang) => applyBibleLanguage(lang),
    t
};

const BIBLE_FILES = {
    uk: 'bibleTextUK.json',
    en: 'bibleTextEN.json',
    ru: 'bibleTextRU.json',
    es: 'bibleTextES.json',
    pl: 'bibleTextPL.json'
};

let bibleData = {};
const bibleCache = {};
const biblePromises = {};
let pages = [];
let pageScrolls = [];
let currentPageIndex = null;  // null = жодна сторінка не відкрита
let lastPageIndex = 0;        // остання відкрита вкладка для повернення з меню
let scrollSaveTimer = null;
let defaultContentHtml = '';
let tooltip = null;
let tooltipLink = null;

const canHover = window.matchMedia ? window.matchMedia('(hover: hover)').matches : true;
const $ = (id) => document.getElementById(id);
// Прив'язує обробник, якщо елемент існує (відсутній елемент не повинен зупиняти запуск усього застосунку)
function on(id, eventName, handler) {
    const el = $(id);
    if (el) el.addEventListener(eventName, handler);
}

/* ---------- Канонічний перелік 66 книг (ключі у відповідних .json файлах) ---------- */
const BIBLE_BOOKS = [
    { uk: "Буття", en: "Genesis", ru: "Бытие", es: "Génesis", pl: "1 Mojżeszowa – Rodzaju" },
    { uk: "Вихід", en: "Exodus", ru: "Исход", es: "Éxodo", pl: "2 Mojżeszowa - Wyjścia" },
    { uk: "Левит", en: "Leviticus", ru: "Левит", es: "Levítico", pl: "3 Mojżeszowa - Kapłańska" },
    { uk: "Числа", en: "Numbers", ru: "Числа", es: "Números", pl: "4 Mojżeszowa - Liczb" },
    { uk: "Повторення Закону", en: "Deuteronomy", ru: "Второзаконие", es: "Deuteronomio", pl: "5 Mojżeszowa - Powtórzonego Prawa" },
    { uk: "Ісус Навин", en: "Joshua", ru: "Иисус Навин", es: "Josué", pl: "Jozuego" },
    { uk: "Судді", en: "Judges", ru: "Судьи", es: "Jueces", pl: "Sędziów" },
    { uk: "Рут", en: "Ruth", ru: "Руфь", es: "Rut", pl: "Ruty" },
    { uk: "1 Самуїлова", en: "1 Samuel", ru: "1 Царств", es: "1 Samuel", pl: "1. Samuelowa" },
    { uk: "2 Самуїлова", en: "2 Samuel", ru: "2 Царств", es: "2 Samuel", pl: "2. Samuelowa" },
    { uk: "1 Царів", en: "1 Kings", ru: "3 Царств", es: "1 Reyes", pl: "1. Królewska" },
    { uk: "2 Царів", en: "2 Kings", ru: "4 Царств", es: "2 Reyes", pl: "2. Królewska" },
    { uk: "1 Хронік", en: "1 Chronicles", ru: "1 Паралипоменон", es: "1 Crónicas", pl: "1. Kronik" },
    { uk: "2 Хронік", en: "2 Chronicles", ru: "2 Паралипоменон", es: "2 Crónicas", pl: "2. Kronik" },
    { uk: "Ездра", en: "Ezra", ru: "Ездра", es: "Esdras", pl: "Ezdraszowa" },
    { uk: "Неемія", en: "Nehemiah", ru: "Неемия", es: "Nehemías", pl: "Nehemijaszowa" },
    { uk: "Естер", en: "Esther", ru: "Есфирь", es: "Esther", pl: "Estery" },
    { uk: "Йов", en: "Job", ru: "Иов", es: "Job", pl: "Ijobowa" },
    { uk: "Псалми", en: "Psalms", ru: "Псалтирь", es: "Salmos", pl: "Psalmów" },
    { uk: "Приповісті", en: "Proverbs", ru: "Притчи", es: "Proverbios", pl: "Przypowieści Salomonowych" },
    { uk: "Екклезіяст", en: "Ecclesiastes", ru: "Екклезиаст", es: "Ecclesiastés", pl: "Kaznodziei Salomona" },
    { uk: "Пісня Над Піснями", en: "Song of Solomon", ru: "Песнь Песней", es: "Canción de canciones", pl: "Pieśń Salomona" },
    { uk: "Ісая", en: "Isaiah", ru: "Исаия", es: "Isaías", pl: "Izajasz" },
    { uk: "Єремія", en: "Jeremiah", ru: "Иеремия", es: "Jeremías", pl: "Jeremijasz" },
    { uk: "Плач Єремії", en: "Lamentations", ru: "Плач Иеремии", es: "Lamentaciones", pl: "Treny Jeremijaszowe" },
    { uk: "Єзекіїль", en: "Ezekiel", ru: "Иезекииль", es: "Ezequiel", pl: "Ezechyjel" },
    { uk: "Даниїл", en: "Daniel", ru: "Даниил", es: "Daniel", pl: "Danijel" },
    { uk: "Осія", en: "Hosea", ru: "Осия", es: "Oseas", pl: "Ozeasza" },
    { uk: "Йоїл", en: "Joel", ru: "Иоиль", es: "Joel", pl: "Joel" },
    { uk: "Амос", en: "Amos", ru: "Амос", es: "Amós", pl: "Amos" },
    { uk: "Овадія", en: "Obadiah", ru: "Авдий", es: "Abdías", pl: "Abdyjasz" },
    { uk: "Йона", en: "Jonah", ru: "Иона", es: "Jonás", pl: "Jonasz" },
    { uk: "Михей", en: "Micah", ru: "Михей", es: "Miqueas", pl: "Micheasz" },
    { uk: "Наум", en: "Nahum", ru: "Наум", es: "Nahum", pl: "Nahum" },
    { uk: "Авакум", en: "Habakkuk", ru: "Аввакум", es: "Habacuc", pl: "Abakuk" },
    { uk: "Софонія", en: "Zephaniah", ru: "Софония", es: "Sofonías", pl: "Sofonijasz" },
    { uk: "Огій", en: "Haggai", ru: "Аггей", es: "Haggeo", pl: "Aggieusz" },
    { uk: "Захарія", en: "Zechariah", ru: "Захария", es: "Zacarías", pl: "Zacharyjasz" },
    { uk: "Малахія", en: "Malachi", ru: "Малахия", es: "Malaquías", pl: "Malachyjasz" },
    { uk: "Від Матвія", en: "Matthew", ru: "Матфея", es: "Mateo", pl: "Mateusza" },
    { uk: "Від Марка", en: "Mark", ru: "Марка", es: "Marcos", pl: "Marka" },
    { uk: "Від Луки", en: "Luke", ru: "Луки", es: "Lucas", pl: "Łukasza" },
    { uk: "Від Івана", en: "John", ru: "Иоанна", es: "Juan", pl: "Jana" },
    { uk: "Дії Апостолів", en: "Acts", ru: "Деяния", es: "Hechos", pl: "Dzieje Apostolskie" },
    { uk: "До Римлян", en: "Romans", ru: "Римлянам", es: "Romanos", pl: "Rzymian" },
    { uk: "1 до Коринтян", en: "1 Corinthians", ru: "1 Коринфянам", es: "1 Corintios", pl: "1. Koryntów" },
    { uk: "2 до Коринтян", en: "2 Corinthians", ru: "2 Коринфянам", es: "2 Corintios", pl: "2. Koryntów" },
    { uk: "До Галатів", en: "Galatians", ru: "Галатам", es: "Gálatas", pl: "Galatów" },
    { uk: "До Ефесян", en: "Ephesians", ru: "Ефесянам", es: "Efesios", pl: "Efezów" },
    { uk: "До Филип'ян", en: "Philippians", ru: "Филиппийцам", es: "Filipenses", pl: "Filipensów" },
    { uk: "До Колосян", en: "Colossians", ru: "Колоссянам", es: "Colosenses", pl: "Kolosensów" },
    { uk: "1 до Солунян", en: "1 Thessalonians", ru: "1 Фессалоникийцам", es: "1 Tesalonicenses", pl: "1. Tesalonicensów" },
    { uk: "2 до Солунян", en: "2 Thessalonians", ru: "2 Фессалоникийцам", es: "2 Tesalonicenses", pl: "2. Tesalonicensów" },
    { uk: "1 до Тимофія", en: "1 Timothy", ru: "1 Тимофею", es: "1 Timoteo", pl: "1. Tymoteusza" },
    { uk: "2 до Тимофія", en: "2 Timothy", ru: "2 Тимофею", es: "2 Timoteo", pl: "2. Tymoteusza" },
    { uk: "До Тита", en: "Titus", ru: "Титу", es: "Tito", pl: "Tytusa" },
    { uk: "До Филимона", en: "Philemon", ru: "Филимону", es: "Filemón", pl: "Filemona" },
    { uk: "До Євреїв", en: "Hebrews", ru: "Евреям", es: "Hebreos", pl: "Żydów" },
    { uk: "Якова", en: "James", ru: "Иакова", es: "Santiago", pl: "Jakóba" },
    { uk: "1 Петра", en: "1 Peter", ru: "1 Петра", es: "1 Pedro", pl: "1. Piotra" },
    { uk: "2 Петра", en: "2 Peter", ru: "2 Петра", es: "2 Pedro", pl: "2. Piotra" },
    { uk: "1 Івана", en: "1 John", ru: "1 Иоанна", es: "1 Juan", pl: "1. Jana" },
    { uk: "2 Івана", en: "2 John", ru: "2 Иоанна", es: "2 Juan", pl: "2. Jana" },
    { uk: "3 Івана", en: "3 John", ru: "3 Иоанна", es: "3 Juan", pl: "3. Jana" },
    { uk: "Юди", en: "Jude", ru: "Иуды", es: "Judas", pl: "Judasa" },
    { uk: "Об'явлення", en: "Revelation", ru: "Откровение", es: "Revelación", pl: "Objawienie Jana" }
];

const BOOK_TRANSLATIONS = {};
BIBLE_BOOKS.forEach((entry, idx) => {
    entry.index = idx;
    BOOK_TRANSLATIONS[entry.uk] = entry;
    BOOK_TRANSLATIONS[entry.en] = entry;
    BOOK_TRANSLATIONS[entry.ru] = entry;
    BOOK_TRANSLATIONS[entry.es] = entry;
    BOOK_TRANSLATIONS[entry.pl] = entry;
});

function getBookName(idx, lang = currentLang) {
    const entry = BIBLE_BOOKS[idx];
    return entry ? (entry[lang] || entry[DEFAULT_LANG]) : '';
}

function translateBookName(book, lang = currentLang) {
    const entry = BOOK_TRANSLATIONS[book];
    if (entry) return entry[lang] || entry[DEFAULT_LANG];
    return book;
}

/* ---------- Словники скорочень для кожної мови ---------- */
const UK_BOOK_ALIASES = {
    "бут": "Буття", "буття": "Буття",
    "вих": "Вихід", "вихід": "Вихід",
    "лев": "Левит", "левит": "Левит",
    "чис": "Числа", "числа": "Числа",
    "повт": "Повторення Закону", "повторення": "Повторення Закону", "втор": "Повторення Закону", "повторення закону": "Повторення Закону",
    "існ": "Ісус Навин", "нав": "Ісус Навин", "ісус навин": "Ісус Навин",
    "суд": "Судді", "суддів": "Судді", "судді": "Судді",
    "рут": "Рут", "Рути": "Рут",
    "1сам": "1 Самуїлова", "1самуїлова": "1 Самуїлова", "1 сам": "1 Самуїлова", "1 самуїлова": "1 Самуїлова",
    "2сам": "2 Самуїлова", "2самуїлова": "2 Самуїлова", "2 сам": "2 Самуїлова", "2 самуїлова": "2 Самуїлова",
    "1цар": "1 Царів", "1царів": "1 Царів", "1 цар": "1 Царів", "1 царів": "1 Царів",
    "2цар": "2 Царів", "2царів": "2 Царів", "2 цар": "2 Царів", "2 царів": "2 Царів",
    "1хр": "1 Хронік", "1хронік": "1 Хронік", "1 хр": "1 Хронік", "1 хронік": "1 Хронік",
    "2хр": "2 Хронік", "2Хр": "2 Хронік", "2Хронік": "2 Хронік", "2 хр": "2 Хронік", "2 хронік": "2 Хронік",
    "езд": "Ездра", "ездри": "Ездра", "ездра": "Ездра",
    "неем": "Неемія", "неемії": "Неемія", "неемія": "Неемія", "неєм": "Неемія",
    "ест": "Естер", "Естер": "Естер",
    "йов": "Йов", "йова": "Йов",
    "пс": "Псалми", "псалом": "Псалми", "псалми": "Псалми", "псалтир": "Псалми", "псалм": "Псалми",
    "прип": "Приповісті", "приповістей": "Приповісті", "приповісті": "Приповісті",
    "еккл": "Екклезіяст", "екклезіяст": "Екклезіяст", "екклезіаст": "Екклезіяст", "ек": "Екклезіяст", "екл": "Екклезіяст",
    "пісн": "Пісня Над Піснями", "пісня": "Пісня Над Піснями", "Пісня Над Піснями": "Пісня Над Піснями",
    "іс": "Ісая", "ісаї": "Ісая", "ісая": "Ісая",
    "єр": "Єремія", "єремії": "Єремія", "єремія": "Єремія", "єрем": "Єремія",
    "плач": "Плач Єремії", "плач єремії": "Плач Єремії",
    "єзк": "Єзекіїль", "єзекіїля": "Єзекіїль", "єзекіїль": "Єзекіїль", "єзек": "Єзекіїль", "єз": "Єзекіїль",
    "дан": "Даниїл", "даниїла": "Даниїл", "даниїл": "Даниїл",
    "ос": "Осія", "осії": "Осія", "осія": "Осія",
    "йоіл": "Йоїл", "йоіла": "Йоїл", "йол": "Йоїл",
    "ам": "Амос", "амоса": "Амос", "амос": "Амос",
    "ов": "Овадія", "овд": "Овадія", "овдій": "Овадія", "овадія": "Овадія",
    "йона": "Йона", "йони": "Йона", "іона": "Йона",
    "мих": "Михей", "михея": "Михей", "михей": "Михей",
    "наум": "Наум", "наума": "Наум",
    "авк": "Авакум", "авакума": "Авакум", "авакум": "Авакум", "авак": "Авакум", "аввакум": "Авакум", "ав": "Авакум",
    "соф": "Софонія", "софонії": "Софонія", "софонія": "Софонія",
    "ог": "Огій", "огія": "Огій", "огій": "Огій", "Аггей": "Огій", "Аг": "Огій", "Агг": "Огій",
    "зах": "Захарія", "захарії": "Захарія", "захарія": "Захарія",
    "мал": "Малахія", "малахії": "Малахія", "малахія": "Малахія",
    "мат": "Від Матвія", "матвія": "Від Матвія", "мт": "Від Матвія", "мф": "Від Матвія", "від матвія": "Від Матвія",
    "мар": "Від Марка", "марка": "Від Марка", "мр": "Від Марка", "марк": "Від Марка", "від марка": "Від Марка", "мк": "Від Марка",
    "лук": "Від Луки", "луки": "Від Луки", "лк": "Від Луки", "від луки": "Від Луки",
    "ів": "Від Івана", "івана": "Від Івана", "від івана": "Від Івана", "іван": "Від Івана",
    "дії": "Дії Апостолів", "Дії": "Дії Апостолів", "Дії апостолів": "Дії Апостолів",
    "рим": "До Римлян", "римлянам": "До Римлян", "римлян": "До Римлян", "До римлян": "До Римлян",
    "1кор": "1 до Коринтян", "1коринтянам": "1 до Коринтян", "1 коринтянам": "1 до Коринтян", "1 кор": "1 до Коринтян", "1 до коринтян": "1 до Коринтян", "1 коринтян": "1 до Коринтян",
    "2кор": "2 до Коринтян", "2коринтянам": "2 до Коринтян", "2 коринтянам": "2 до Коринтян", "2 кор": "2 до Коринтян", "2 до коринтян": "2 до Коринтян", "2 коринтян": "2 до Коринтян",
    "гал": "До Галатів", "галатів": "До Галатів", "до галатів": "До Галатів", "галатам": "До Галатів", "галат": "До Галатів",
    "еф": "До Ефесян", "ефесянам": "До Ефесян", "до ефесян": "До Ефесян", "ефесян": "До Ефесян", "ефес": "До Ефесян",
    "фил": "До Филип'ян", "филип'янам": "До Филип'ян", "до филип'ян": "До Филип'ян", "флп": "До Филип'ян", "филип’ян": "До Филип'ян",
    "кол": "До Колосян", "колосянам": "До Колосян", "колосян": "До Колосян", "до колосян": "До Колосян",
    "1сол": "1 до Солунян", "1Фес": "1 до Солунян", "1 солунянам": "1 до Солунян", "1 сол": "1 до Солунян", "1 до солунян": "1 до Солунян",
    "2сол": "2 до Солунян", "2Фес": "2 до Солунян", "2 сол": "2 до Солунян", "2 до солунян": "2 до Солунян", "2 солунянам": "2 до Солунян",
    "1тим": "1 до Тимофія", "1тимофію": "1 до Тимофія", "1 тимофію": "1 до Тимофія", "1 тим": "1 до Тимофія", "1 Тим": "1 до Тимофія", "1 до Тимофія": "1 до Тимофія", "1 тимофія": "1 до Тимофія",
    "2тим": "2 до Тимофія", "2тимофію": "2 до Тимофія", "2 тим": "2 до Тимофія", "2 до Тимофія": "2 до Тимофія", "2 Тимофія": "2 до Тимофія",
    "тит": "До Тита", "титу": "До Тита", "тита": "До Тита", "до тита": "До Тита",
    "флм": "До Филимона", "филимону": "До Филимона", "до филимона": "До Филимона",
    "євр": "До Євреїв", "євреям": "До Євреїв", "євреїв": "До Євреїв", "до євреїв": "До Євреїв",
    "як": "Якова", "якова": "Якова", "яків": "Якова",
    "1пет": "1 Петра", "1петра": "1 Петра", "1 петра": "1 Петра", "1 пет": "1 Петра", "1Пет": "1 Петра", "1петр": "1 Петра", "1 петр": "1 Петра",
    "2пет": "2 Петра", "2петра": "2 Петра", "2 пет": "2 Петра", "2 петра": "2 Петра", "2Пет": "2 Петра", "2петр": "2 Петра", "2 петр": "2 Петра",
    "1ів": "1 Івана", "1івана": "1 Івана", "1 івана": "1 Івана", "1 ів": "1 Івана", "1 Івана": "1 Івана",
    "2ів": "2 Івана", "2івана": "2 Івана", "2 івана": "2 Івана", "2 ів": "2 Івана",
    "3ів": "3 Івана", "3івана": "3 Івана", "3 івана": "3 Івана", "3 ів": "3 Івана",
    "юди": "Юди", "юд": "Юди",
    "об": "Об'явлення", "об'яв": "Об'явлення", "об'явл": "Об'явлення", "одкр": "Об'явлення", "Об’явлення": "Об'явлення"
};

const EN_BOOK_ALIASES = {
    "genesis": "Буття", "gen": "Буття", "ge": "Буття", "gn": "Буття",
    "exodus": "Вихід", "exod": "Вихід", "exo": "Вихід", "ex": "Вихід",
    "leviticus": "Левит", "lev": "Левит", "lv": "Левит",
    "numbers": "Числа", "num": "Числа", "nu": "Числа", "nm": "Числа",
    "deuteronomy": "Повторення Закону", "deut": "Повторення Закону", "deu": "Повторення Закону", "dt": "Повторення Закону",
    "joshua": "Ісус Навин", "josh": "Ісус Навин", "jos": "Ісус Навин",
    "judges": "Судді", "judg": "Судді", "jdg": "Судді",
    "ruth": "Рут", "rth": "Рут",
    "1 samuel": "1 Самуїлова", "1 sam": "1 Самуїлова", "1 sa": "1 Самуїлова", "1 sm": "1 Самуїлова", "1sam": "1 Самуїлова",
    "2 samuel": "2 Самуїлова", "2 sam": "2 Самуїлова", "2 sa": "2 Самуїлова", "2 sm": "2 Самуїлова", "2sam": "2 Самуїлова",
    "1 kings": "1 Царів", "1 kgs": "1 Царів", "1 ki": "1 Царів", "1 kg": "1 Царів", "1kings": "1 Царів", "1kgs": "1 Царів",
    "2 kings": "2 Царів", "2 kgs": "2 Царів", "2 ki": "2 Царів", "2 kg": "2 Царів", "2kings": "2 Царів", "2kgs": "2 Царів",
    "1 chronicles": "1 Хронік", "1 chron": "1 Хронік", "1 chr": "1 Хронік", "1 ch": "1 Хронік", "1chr": "1 Хронік",
    "2 chronicles": "2 Хронік", "2 chron": "2 Хронік", "2 chr": "2 Хронік", "2 ch": "2 Хронік", "2chr": "2 Хронік",
    "ezra": "Ездра", "ezr": "Ездра",
    "nehemiah": "Неемія", "neh": "Неемія",
    "esther": "Естер", "esth": "Естер", "est": "Естер",
    "job": "Йов", "jb": "Йов",
    "psalms": "Псалми", "psalm": "Псалми", "pslm": "Псалми", "psa": "Псалми", "psm": "Псалми", "pss": "Псалми", "ps": "Псалми",
    "proverbs": "Приповісті", "prov": "Приповісті", "pro": "Приповісті", "prv": "Приповісті",
    "ecclesiastes": "Екклезіяст", "eccles": "Екклезіяст", "eccl": "Екклезіяст", "ecc": "Екклезіяст", "qoh": "Екклезіяст",
    "song of solomon": "Пісня Над Піснями", "song of songs": "Пісня Над Піснями", "song of sol": "Пісня Над Піснями", "song": "Пісня Над Піснями", "sos": "Пісня Над Піснями", "cant": "Пісня Над Піснями", "canticles": "Пісня Над Піснями",
    "isaiah": "Ісая", "isa": "Ісая",
    "jeremiah": "Єремія", "jer": "Єремія",
    "lamentations": "Плач Єремії", "lam": "Плач Єремії",
    "ezekiel": "Єзекіїль", "ezek": "Єзекіїль", "eze": "Єзекіїль", "ezk": "Єзекіїль",
    "daniel": "Даниїл", "dan": "Даниїл", "dn": "Даниїл",
    "hosea": "Осія", "hos": "Осія",
    "joel": "Йоїл", "joe": "Йоїл",
    "amos": "Амос", "amo": "Амос",
    "obadiah": "Овадія", "obad": "Овадія", "oba": "Овадія", "ob": "Овадія",
    "jonah": "Йона", "jon": "Йона", "jnh": "Йона",
    "micah": "Михей", "mic": "Михей",
    "nahum": "Наум", "nah": "Наум",
    "habakkuk": "Авакум", "hab": "Авакум", "hb": "Авакум",
    "zephaniah": "Софонія", "zeph": "Софонія", "zep": "Софонія", "zp": "Софонія",
    "haggai": "Огій", "hag": "Огій", "hg": "Огій",
    "zechariah": "Захарія", "zech": "Захарія", "zec": "Захарія", "zc": "Захарія",
    "malachi": "Малахія", "mal": "Малахія",
    "matthew": "Від Матвія", "matt": "Від Матвія", "mat": "Від Матвія", "mt": "Від Матвія",
    "mark": "Від Марка", "mrk": "Від Марка", "mar": "Від Марка", "mk": "Від Марка",
    "luke": "Від Луки", "luk": "Від Луки", "lk": "Від Луки",
    "john": "Від Івана", "joh": "Від Івана", "jhn": "Від Івана", "jn": "Від Івана",
    "acts": "Дії Апостолів", "act": "Дії Апостолів",
    "romans": "До Римлян", "rom": "До Римлян",
    "1 corinthians": "1 до Коринтян", "1 cor": "1 до Коринтян", "1 co": "1 до Коринтян", "1cor": "1 до Коринтян",
    "2 corinthians": "2 до Коринтян", "2 cor": "2 до Коринтян", "2 co": "2 до Коринтян", "2cor": "2 до Коринтян",
    "galatians": "До Галатів", "gal": "До Галатів",
    "ephesians": "До Ефесян", "eph": "До Ефесян", "ephes": "До Ефесян",
    "philippians": "До Филип'ян", "phil": "До Филип'ян", "php": "До Филип'ян",
    "colossians": "До Колосян", "col": "До Колосян",
    "1 thessalonians": "1 до Солунян", "1 thess": "1 до Солунян", "1 thes": "1 до Солунян", "1 th": "1 до Солунян", "1thess": "1 до Солунян",
    "2 thessalonians": "2 до Солунян", "2 thess": "2 до Солунян", "2 thes": "2 до Солунян", "2 th": "2 до Солунян", "2thess": "2 до Солунян",
    "1 timothy": "1 до Тимофія", "1 tim": "1 до Тимофія", "1 ti": "1 до Тимофія", "1 tm": "1 до Тимофія", "1tim": "1 до Тимофія",
    "2 timothy": "2 до Тимофія", "2 tim": "2 до Тимофія", "2 ti": "2 до Тимофія", "2 tm": "2 до Тимофія", "2tim": "2 до Тимофія",
    "titus": "До Тита", "tit": "До Тита",
    "philemon": "До Филимона", "philem": "До Филимона", "phlm": "До Филимона", "phm": "До Филимона",
    "hebrews": "До Євреїв", "heb": "До Євреїв",
    "james": "Якова", "jas": "Якова", "jm": "Якова",
    "1 peter": "1 Петра", "1 pet": "1 Петра", "1 pe": "1 Петра", "1 pt": "1 Петра", "1pet": "1 Петра",
    "2 peter": "2 Петра", "2 pet": "2 Петра", "2 pe": "2 Петра", "2 pt": "2 Петра", "2pet": "2 Петра",
    "1 john": "1 Івана", "1 jn": "1 Івана", "1 jhn": "1 Івана", "1 jo": "1 Івана", "1john": "1 Івана", "1jn": "1 Івана",
    "2 john": "2 Івана", "2 jn": "2 Івана", "2 jhn": "2 Івана", "2 jo": "2 Івана", "2john": "2 Івана", "2jn": "2 Івана",
    "3 john": "3 Івана", "3 jn": "3 Івана", "3 jhn": "3 Івана", "3 jo": "3 Івана", "3john": "3 Івана", "3jn": "3 Івана",
    "jude": "Юди", "jud": "Юди",
    "revelation": "Об'явлення", "revelations": "Об'явлення", "rev": "Об'явлення", "apoc": "Об'явлення"
};

const RU_BOOK_ALIASES = {
    "бытие": "Буття", "бытия": "Буття", "быт": "Буття",
    "исход": "Вихід", "исхода": "Вихід", "исх": "Вихід",
    "левит": "Левит", "левита": "Левит", "лев": "Левит",
    "числа": "Числа", "чисел": "Числа", "чис": "Числа",
    "второзаконие": "Повторення Закону", "второзакония": "Повторення Закону", "втор": "Повторення Закону",
    "иисус навин": "Ісус Навин", "иисуса навина": "Ісус Навин", "иис нав": "Ісус Навин", "нав": "Ісус Навин",
    "судьи": "Судді", "судей": "Судді", "суд": "Судді",
    "руфь": "Рут", "руфи": "Рут", "руф": "Рут",
    "1 царств": "1 Самуїлова", "1 царст": "1 Самуїлова", "1 цар": "1 Самуїлова", "1 сам": "1 Самуїлова", "1 самуила": "1 Самуїлова",
    "2 царств": "2 Самуїлова", "2 царст": "2 Самуїлова", "2 цар": "2 Самуїлова", "2 сам": "2 Самуїлова", "2 самуила": "2 Самуїлова",
    "3 царств": "1 Царів", "3 царст": "1 Царів", "3 цар": "1 Царів",
    "4 царств": "2 Царів", "4 царст": "2 Царів", "4 цар": "2 Царів",
    "1 паралипоменон": "1 Хронік", "1 пар": "1 Хронік",
    "2 паралипоменон": "2 Хронік", "2 пар": "2 Хронік",
    "ездра": "Ездра", "ездры": "Ездра", "езд": "Ездра",
    "неемия": "Неемія", "неемии": "Неемія", "неем": "Неемія",
    "есфирь": "Естер", "есфири": "Естер", "есф": "Естер",
    "иов": "Йов", "иова": "Йов",
    "псалтирь": "Псалми", "псалтири": "Псалми", "псалт": "Псалми", "псалмы": "Псалми", "псалом": "Псалми", "пс": "Псалми",
    "притчи": "Приповісті", "притч": "Приповісті", "притча": "Приповісті", "прит": "Приповісті",
    "екклесиаст": "Екклезіяст", "екклесиаста": "Екклезіяст", "еккл": "Екклезіяст", "екк": "Екклезіяст", "экклесиаст": "Екклезіяст", "эккл": "Екклезіяст",
    "песнь песней": "Пісня Над Піснями", "песни песней": "Пісня Над Піснями", "песнь": "Пісня Над Піснями", "песн": "Пісня Над Піснями",
    "исаия": "Ісая", "исаии": "Ісая", "ис": "Ісая",
    "иеремия": "Єремія", "иеремии": "Єремія", "иер": "Єремія",
    "плач иеремии": "Плач Єремії", "плач": "Плач Єремії",
    "иезекииль": "Єзекіїль", "иезекииля": "Єзекіїль", "иезек": "Єзекіїль", "иез": "Єзекіїль",
    "даниил": "Даниїл", "даниила": "Даниїл", "дан": "Даниїл",
    "осия": "Осія", "осии": "Осія", "ос": "Осія",
    "иоиль": "Йоїл", "иоиля": "Йоїл", "иоил": "Йоїл",
    "амос": "Амос", "амоса": "Амос", "ам": "Амос",
    "авдий": "Овадія", "авдия": "Овадія", "авд": "Овадія",
    "иона": "Йона", "ионы": "Йона", "ион": "Йона",
    "михей": "Михей", "михея": "Михей", "мих": "Михей",
    "наум": "Наум", "наума": "Наум",
    "аввакум": "Авакум", "аввакума": "Авакум", "аввак": "Авакум", "авв": "Авакум",
    "софония": "Софонія", "софонии": "Софонія", "соф": "Софонія",
    "аггей": "Огій", "аггея": "Огій", "агг": "Огій", "аг": "Огій",
    "захария": "Захарія", "захарии": "Захарія", "зах": "Захарія",
    "малахия": "Малахія", "малахии": "Малахія", "мал": "Малахія",
    "от матфея": "Від Матвія", "матфея": "Від Матвія", "матфей": "Від Матвія", "матф": "Від Матвія", "мф": "Від Матвія", "мат": "Від Матвія", "мт": "Від Матвія",
    "от марка": "Від Марка", "марка": "Від Марка", "марк": "Від Марка", "мк": "Від Марка", "мар": "Від Марка", "мр": "Від Марка",
    "от луки": "Від Луки", "луки": "Від Луки", "лука": "Від Луки", "лук": "Від Луки", "лк": "Від Луки",
    "от иоанна": "Від Івана", "иоанна": "Від Івана", "иоанн": "Від Івана", "иоан": "Від Івана", "ин": "Від Івана",
    "деяния апостолов": "Дії Апостолів", "деяния": "Дії Апостолів", "деян": "Дії Апостолів",
    "к римлянам": "До Римлян", "римлянам": "До Римлян", "римл": "До Римлян", "рим": "До Римлян",
    "1 к коринфянам": "1 до Коринтян", "1 коринфянам": "1 до Коринтян", "1 коринф": "1 до Коринтян", "1 кор": "1 до Коринтян",
    "2 к коринфянам": "2 до Коринтян", "2 коринфянам": "2 до Коринтян", "2 коринф": "2 до Коринтян", "2 кор": "2 до Коринтян",
    "к галатам": "До Галатів", "галатам": "До Галатів", "галат": "До Галатів", "гал": "До Галатів",
    "к ефесянам": "До Ефесян", "ефесянам": "До Ефесян", "ефес": "До Ефесян", "еф": "До Ефесян",
    "к филиппийцам": "До Филип'ян", "филиппийцам": "До Филип'ян", "филип": "До Филип'ян", "флп": "До Филип'ян", "фил": "До Филип'ян",
    "к колоссянам": "До Колосян", "колоссянам": "До Колосян", "колос": "До Колосян", "кол": "До Колосян",
    "1 к фессалоникийцам": "1 до Солунян", "1 фессалоникийцам": "1 до Солунян", "1 фессал": "1 до Солунян", "1 фес": "1 до Солунян", "1 сол": "1 до Солунян",
    "2 к фессалоникийцам": "2 до Солунян", "2 фессалоникийцам": "2 до Солунян", "2 фессал": "2 до Солунян", "2 фес": "2 до Солунян", "2 сол": "2 до Солунян",
    "1 к тимофею": "1 до Тимофія", "1 тимофею": "1 до Тимофія", "1 тимофея": "1 до Тимофія", "1 тим": "1 до Тимофія",
    "2 к тимофею": "2 до Тимофія", "2 тимофею": "2 до Тимофія", "2 тимофея": "2 до Тимофія", "2 тим": "2 до Тимофія",
    "к титу": "До Тита", "титу": "До Тита", "тит": "До Тита",
    "к филимону": "До Филимона", "филимону": "До Филимона", "филимон": "До Филимона", "флм": "До Филимона",
    "к евреям": "До Євреїв", "евреям": "До Євреїв", "евр": "До Євреїв",
    "иакова": "Якова", "иаков": "Якова", "иак": "Якова",
    "1 петра": "1 Петра", "1 петр": "1 Петра", "1 пет": "1 Петра",
    "2 петра": "2 Петра", "2 петр": "2 Петра", "2 пет": "2 Петра",
    "1 иоанна": "1 Івана", "1 иоанн": "1 Івана", "1 иоан": "1 Івана", "1 ин": "1 Івана",
    "2 иоанна": "2 Івана", "2 иоанн": "2 Івана", "2 иоан": "2 Івана", "2 ин": "2 Івана",
    "3 иоанна": "3 Івана", "3 иоанн": "3 Івана", "3 иоан": "3 Івана", "3 ин": "3 Івана",
    "иуды": "Юди", "иуда": "Юди", "иуд": "Юди",
    "откровение": "Об'явлення", "откровения": "Об'явлення", "откр": "Об'явлення"
};

const ES_BOOK_ALIASES = {
    "génesis": "Буття", "genesis": "Буття", "gén": "Буття", "gen": "Буття", "gn": "Буття",
    "éxodo": "Вихід", "exodo": "Вихід", "éx": "Вихід", "exod": "Вихід", "exo": "Вихід", "ex": "Вихід",
    "levítico": "Левит", "levitico": "Левит", "lev": "Левит", "lv": "Левит",
    "números": "Числа", "numeros": "Числа", "núm": "Числа", "num": "Числа", "nm": "Числа",
    "deuteronomio": "Повторення Закону", "deut": "Повторення Закону", "dt": "Повторення Закону",
    "josué": "Ісус Навин", "josue": "Ісус Навин", "jos": "Ісус Навин",
    "jueces": "Судді", "juec": "Судді", "jue": "Судді", "jdc": "Судді",
    "rut": "Рут", "rt": "Рут",
    "1 samuel": "1 Самуїлова", "1 sam": "1 Самуїлова", "1 sm": "1 Самуїлова", "1 s": "1 Самуїлова", "1samuel": "1 Самуїлова", "1sam": "1 Самуїлова",
    "2 samuel": "2 Самуїлова", "2 sam": "2 Самуїлова", "2 sm": "2 Самуїлова", "2 s": "2 Самуїлова", "2samuel": "2 Самуїлова", "2sam": "2 Самуїлова",
    "1 reyes": "1 Царів", "1 rey": "1 Царів", "1 re": "1 Царів", "1 r": "1 Царів", "1reyes": "1 Царів", "1rey": "1 Царів",
    "2 reyes": "2 Царів", "2 rey": "2 Царів", "2 re": "2 Царів", "2 r": "2 Царів", "2reyes": "2 Царів", "2rey": "2 Царів",
    "1 crónicas": "1 Хронік", "1 cronicas": "1 Хронік", "1 crón": "1 Хронік", "1 cron": "1 Хронік", "1 cr": "1 Хронік", "1crónicas": "1 Хронік", "1cronicas": "1 Хронік", "1cr": "1 Хронік",
    "2 crónicas": "2 Хронік", "2 cronicas": "2 Хронік", "2 crón": "2 Хронік", "2 cron": "2 Хронік", "2 cr": "2 Хронік", "2crónicas": "2 Хронік", "2cronicas": "2 Хронік", "2cr": "2 Хронік",
    "esdras": "Ездра", "esd": "Ездра",
    "nehemías": "Неемія", "nehemias": "Неемія", "neh": "Неемія", "ne": "Неемія",
    "esther": "Естер", "ester": "Естер", "est": "Естер",
    "job": "Йов", "jb": "Йов",
    "salmos": "Псалми", "salmo": "Псалми", "sal": "Псалми", "sl": "Псалми",
    "proverbios": "Приповісті", "prov": "Приповісті", "prv": "Приповісті", "pr": "Приповісті",
    "ecclesiastés": "Екклезіяст", "ecclesiastes": "Екклезіяст", "eclesiastés": "Екклезіяст", "eclesiastes": "Екклезіяст", "eccl": "Екклезіяст", "ecl": "Екклезіяст", "ec": "Екклезіяст",
    "canción de canciones": "Пісня Над Піснями", "cancion de canciones": "Пісня Над Піснями", "cantar de los cantares": "Пісня Над Піснями", "cantares": "Пісня Над Піснями", "cantar": "Пісня Над Піснями", "cant": "Пісня Над Піснями", "cnt": "Пісня Над Піснями", "cc": "Пісня Над Піснями",
    "isaías": "Ісая", "isaias": "Ісая", "isa": "Ісая", "is": "Ісая",
    "jeremías": "Єремія", "jeremias": "Єремія", "jer": "Єремія", "jr": "Єремія",
    "lamentaciones": "Плач Єремії", "lam": "Плач Єремії", "lm": "Плач Єремії",
    "ezequiel": "Єзекіїль", "ezeq": "Єзекіїль", "eze": "Єзекіїль", "ez": "Єзекіїль",
    "daniel": "Даниїл", "dan": "Даниїл", "dn": "Даниїл",
    "oseas": "Осія", "ose": "Осія", "os": "Осія",
    "joel": "Йоїл", "jl": "Йоїл",
    "amós": "Амос", "amos": "Амос", "am": "Амос",
    "abdías": "Овадія", "abdias": "Овадія", "abd": "Овадія", "ab": "Овадія",
    "jonás": "Йона", "jonas": "Йона", "jon": "Йона",
    "miqueas": "Михей", "miq": "Михей", "mic": "Михей",
    "nahum": "Наум", "nahúm": "Наум", "nah": "Наум", "na": "Наум",
    "habacuc": "Авакум", "hab": "Авакум",
    "sofonías": "Софонія", "sofonias": "Софонія", "sof": "Софонія",
    "haggeo": "Огій", "hageo": "Огій", "ageo": "Огій", "hag": "Огій", "ag": "Огій",
    "zacarías": "Захарія", "zacarias": "Захарія", "zac": "Захарія", "zc": "Захарія",
    "malaquías": "Малахія", "malaquias": "Малахія", "mal": "Малахія", "ml": "Малахія",
    "mateo": "Від Матвія", "mat": "Від Матвія", "mt": "Від Матвія",
    "marcos": "Від Марка", "mar": "Від Марка", "mc": "Від Марка", "mr": "Від Марка",
    "lucas": "Від Луки", "luc": "Від Луки", "lc": "Від Луки",
    "juan": "Від Івана", "jn": "Від Івана",
    "hechos de los apóstoles": "Дії Апостолів", "hechos de los apostoles": "Дії Апостолів", "hechos": "Дії Апостолів", "hch": "Дії Апостолів", "hec": "Дії Апостолів",
    "romanos": "До Римлян", "rom": "До Римлян", "rm": "До Римлян",
    "1 corintios": "1 до Коринтян", "1 cor": "1 до Коринтян", "1 co": "1 до Коринтян", "1corintios": "1 до Коринтян", "1cor": "1 до Коринтян",
    "2 corintios": "2 до Коринтян", "2 cor": "2 до Коринтян", "2 co": "2 до Коринтян", "2corintios": "2 до Коринтян", "2cor": "2 до Коринтян",
    "gálatas": "До Галатів", "galatas": "До Галатів", "gál": "До Галатів", "gal": "До Галатів", "gl": "До Галатів",
    "efesios": "До Ефесян", "efe": "До Ефесян", "ef": "До Ефесян",
    "filipenses": "До Филип'ян", "filip": "До Филип'ян", "fil": "До Филип'ян", "flp": "До Филип'ян",
    "colosenses": "До Колосян", "col": "До Колосян",
    "1 tesalonicenses": "1 до Солунян", "1 tes": "1 до Солунян", "1 ts": "1 до Солунян", "1tesalonicenses": "1 до Солунян", "1tes": "1 до Солунян",
    "2 tesalonicenses": "2 до Солунян", "2 tes": "2 до Солунян", "2 ts": "2 до Солунян", "2tesalonicenses": "2 до Солунян", "2tes": "2 до Солунян",
    "1 timoteo": "1 до Тимофія", "1 tim": "1 до Тимофія", "1 tm": "1 до Тимофія", "1 ti": "1 до Тимофія", "1timoteo": "1 до Тимофія", "1tim": "1 до Тимофія",
    "2 timoteo": "2 до Тимофія", "2 tim": "2 до Тимофія", "2 tm": "2 до Тимофія", "2 ti": "2 до Тимофія", "2timoteo": "2 до Тимофія", "2tim": "2 до Тимофія",
    "tito": "До Тита", "tit": "До Тита",
    "filemón": "До Филимона", "filemon": "До Филимона", "filem": "До Филимона", "flm": "До Филимона", "film": "До Филимона",
    "hebreos": "До Євреїв", "heb": "До Євреїв",
    "santiago": "Якова", "sant": "Якова", "stgo": "Якова", "stg": "Якова",
    "1 pedro": "1 Петра", "1 ped": "1 Петра", "1 pe": "1 Петра", "1 p": "1 Петра", "1pedro": "1 Петра", "1ped": "1 Петра",
    "2 pedro": "2 Петра", "2 ped": "2 Петра", "2 pe": "2 Петра", "2 p": "2 Петра", "2pedro": "2 Петра", "2ped": "2 Петра",
    "1 juan": "1 Івана", "1 jn": "1 Івана", "1juan": "1 Івана", "1jn": "1 Івана",
    "2 juan": "2 Івана", "2 jn": "2 Івана", "2juan": "2 Івана", "2jn": "2 Івана",
    "3 juan": "3 Івана", "3 jn": "3 Івана", "3juan": "3 Івана", "3jn": "3 Івана",
    "judas": "Юди", "jud": "Юди",
    "revelación": "Об'явлення", "revelacion": "Об'явлення", "apocalipsis": "Об'явлення", "apoc": "Об'явлення", "ap": "Об'явлення", "rev": "Об'явлення"
};

const PL_BOOK_ALIASES = {
    "1 mojżeszowa - rodzaju": "Буття", "1 mojżeszowa – rodzaju": "Буття", "1 mojżeszowa": "Буття", "1 mojż": "Буття", "1 moj": "Буття", "1mojż": "Буття", "rodzaju": "Буття", "księga rodzaju": "Буття", "rdz": "Буття", "1 m": "Буття",
    "2 mojżeszowa - wyjścia": "Вихід", "2 mojżeszowa – wyjścia": "Вихід", "2 mojżeszowa": "Вихід", "2 mojż": "Вихід", "2 moj": "Вихід", "2mojż": "Вихід", "wyjścia": "Вихід", "księga wyjścia": "Вихід", "wj": "Вихід", "wyj": "Вихід", "2 m": "Вихід",
    "3 mojżeszowa - kapłańska": "Левит", "3 mojżeszowa – kapłańska": "Левит", "3 mojżeszowa": "Левит", "3 mojż": "Левит", "3 moj": "Левит", "3mojż": "Левит", "kapłańska": "Левит", "księga kapłańska": "Левит", "kpł": "Левит", "kpl": "Левит", "kapł": "Левит", "3 m": "Левит",
    "4 mojżeszowa - liczb": "Числа", "4 mojżeszowa – liczb": "Числа", "4 mojżeszowa": "Числа", "4 mojż": "Числа", "4 moj": "Числа", "4mojż": "Числа", "liczb": "Числа", "księga liczb": "Числа", "lb": "Числа", "4 m": "Числа",
    "5 mojżeszowa - powtórzonego prawa": "Повторення Закону", "5 mojżeszowa – powtórzonego prawa": "Повторення Закону", "5 mojżeszowa": "Повторення Закону", "5 mojż": "Повторення Закону", "5 moj": "Повторення Закону", "5mojż": "Повторення Закону", "powtórzonego prawa": "Повторення Закону", "pwt": "Повторення Закону", "powt": "Повторення Закону", "5 m": "Повторення Закону",
    "jozuego": "Ісус Навин", "jozue": "Ісус Навин", "joz": "Ісус Навин",
    "sędziów": "Судді", "sedziow": "Судді", "sdz": "Судді", "sędz": "Судді",
    "ruty": "Рут", "rut": "Рут", "rt": "Рут",
    "1 samuelowa": "1 Самуїлова", "1 samuela": "1 Самуїлова", "1 sam": "1 Самуїлова", "1 sm": "1 Самуїлова", "1sm": "1 Самуїлова", "1sam": "1 Самуїлова",
    "2 samuelowa": "2 Самуїлова", "2 samuela": "2 Самуїлова", "2 sam": "2 Самуїлова", "2 sm": "2 Самуїлова", "2sm": "2 Самуїлова", "2sam": "2 Самуїлова",
    "1 królewska": "1 Царів", "1 krolewska": "1 Царів", "1 król": "1 Царів", "1 krl": "1 Царів", "1krl": "1 Царів", "1król": "1 Царів",
    "2 królewska": "2 Царів", "2 krolewska": "2 Царів", "2 król": "2 Царів", "2 krl": "2 Царів", "2krl": "2 Царів", "2król": "2 Царів",
    "1 kronik": "1 Хронік", "1 krn": "1 Хронік", "1 kr": "1 Хронік", "1krn": "1 Хронік", "1kron": "1 Хронік",
    "2 kronik": "2 Хронік", "2 krn": "2 Хронік", "2 kr": "2 Хронік", "2krn": "2 Хронік", "2kron": "2 Хронік",
    "ezdraszowa": "Ездра", "ezdrasza": "Ездра", "ezdrasz": "Ездра", "ezd": "Ездра",
    "nehemijaszowa": "Неемія", "nehemiasza": "Неемія", "nehemiasz": "Неемія", "neh": "Неемія", "ne": "Неемія",
    "estery": "Естер", "estera": "Естер", "est": "Естер",
    "ijobowa": "Йов", "ijoba": "Йов", "ijob": "Йов", "hioba": "Йов", "hiob": "Йов",
    "psalmów": "Псалми", "psalmy": "Псалми", "psalm": "Псалми", "ps": "Псалми",
    "przypowieści salomonowych": "Приповісті", "przypowieści": "Приповісті", "przyp": "Приповісті", "prz": "Приповісті", "księga przysłów": "Приповісті", "przysłów": "Приповісті",
    "kaznodziei salomona": "Екклезіяст", "kaznodziei": "Екклезіяст", "kazn": "Екклезіяст", "koheleta": "Екклезіяст", "koh": "Екклезіяст", "ekl": "Екклезіяст",
    "pieśń salomona": "Пісня Над Піснями", "pieśń nad pieśniami": "Пісня Над Піснями", "pieśń": "Пісня Над Піснями", "pnp": "Пісня Над Піснями", "pieśn": "Пісня Над Піснями",
    "izajasz": "Ісая", "izajasza": "Ісая", "iz": "Ісая",
    "jeremijasz": "Єремія", "jeremiasz": "Єремія", "jeremiasza": "Єремія", "jer": "Єремія", "jr": "Єремія",
    "treny jeremijaszowe": "Плач Єремії", "treny": "Плач Єремії", "lamentacje": "Плач Єремії", "lam": "Плач Єремії", "lm": "Плач Єремії", "tr": "Плач Єремії",
    "ezechyjel": "Єзекіїль", "ezechiel": "Єзекіїль", "ezechiela": "Єзекіїль", "ezech": "Єзекіїль", "ez": "Єзекіїль",
    "danijel": "Даниїл", "daniel": "Даниїл", "daniela": "Даниїл", "dan": "Даниїл", "dn": "Даниїл",
    "ozeasza": "Осія", "ozeasz": "Осія", "oz": "Осія",
    "joel": "Йоїл", "joela": "Йоїл", "jl": "Йоїл",
    "amos": "Амос", "amosa": "Амос", "am": "Амос",
    "abdyjasz": "Овадія", "abdiasz": "Овадія", "abdiasza": "Овадія", "ab": "Овадія", "abd": "Овадія",
    "jonasz": "Йона", "jonasza": "Йона", "jon": "Йона",
    "micheasz": "Михей", "micheasza": "Михей", "mich": "Михей", "mi": "Михей",
    "nahum": "Наум", "nahuma": "Наум", "nah": "Наум",
    "abakuk": "Авакум", "habakuk": "Авакум", "habakuka": "Авакум", "ha": "Авакум", "hab": "Авакум",
    "sofonijasz": "Софонія", "sofoniasz": "Софонія", "sofoniasza": "Софонія", "sof": "Софонія", "so": "Софонія",
    "aggieusz": "Огій", "aggeusz": "Огій", "aggeusza": "Огій", "ag": "Огій", "agg": "Огій",
    "zacharyjasz": "Захарія", "zachariasz": "Захарія", "zachariasza": "Захарія", "zach": "Захарія",
    "malachyjasz": "Малахія", "malachiasz": "Малахія", "malachiasza": "Малахія", "mal": "Малахія", "ml": "Малахія",
    "mateusza": "Від Матвія", "mateusz": "Від Матвія", "mat": "Від Матвія", "mt": "Від Матвія",
    "marka": "Від Марка", "marek": "Від Марка", "mar": "Від Марка", "mk": "Від Марка",
    "łukasza": "Від Луки", "lukasza": "Від Луки", "łukasz": "Від Луки", "łuk": "Від Луки", "łk": "Від Луки", "lk": "Від Луки",
    "jana": "Від Івана", "jan": "Від Івана", "jn": "Від Івана", "j": "Від Івана",
    "dzieje apostolskie": "Дії Апостолів", "dzieje": "Дії Апостолів", "dz": "Дії Апостолів",
    "rzymian": "До Римлян", "rzym": "До Римлян", "rz": "До Римлян",
    "1 koryntów": "1 до Коринтян", "1 koryntian": "1 до Коринтян", "1 kor": "1 до Коринтян", "1kor": "1 до Коринтян",
    "2 koryntów": "2 до Коринтян", "2 koryntian": "2 до Коринтян", "2 kor": "2 до Коринтян", "2kor": "2 до Коринтян",
    "galatów": "До Галатів", "galatow": "До Галатів", "gal": "До Галатів", "ga": "До Галатів",
    "efezów": "До Ефесян", "efezjan": "До Ефесян", "efez": "До Ефесян", "ef": "До Ефесян",
    "filipensów": "До Филип'ян", "filipian": "До Филип'ян", "filip": "До Филип'ян", "flp": "До Филип'ян",
    "kolosensów": "До Колосян", "kolosan": "До Колосян", "kol": "До Колосян",
    "1 tesalonicensów": "1 до Солунян", "1 tesaloniczan": "1 до Солунян", "1 tes": "1 до Солунян", "1tes": "1 до Солунян",
    "2 tesalonicensów": "2 до Солунян", "2 tesaloniczan": "2 до Солунян", "2 tes": "2 до Солунян", "2tes": "2 до Солунян",
    "1 tymoteusza": "1 до Тимофія", "1 tym": "1 до Тимофія", "1 tm": "1 до Тимофія", "1tm": "1 до Тимофія", "1tym": "1 до Тимофія",
    "2 tymoteusza": "2 до Тимофія", "2 tym": "2 до Тимофія", "2 tm": "2 до Тимофія", "2tm": "2 до Тимофія", "2tym": "2 до Тимофія",
    "tytusa": "До Тита", "tytus": "До Тита", "tyt": "До Тита", "tt": "До Тита",
    "filemona": "До Филимона", "filemon": "До Филимона", "flm": "До Филимона",
    "żydów": "До Євреїв", "zydow": "До Євреїв", "żyd": "До Євреїв", "hebrajczyków": "До Євреїв", "hbr": "До Євреїв",
    "jakóba": "Якова", "jakuba": "Якова", "jakub": "Якова", "jak": "Якова", "jk": "Якова",
    "1 piotra": "1 Петра", "1 piotr": "1 Петра", "1 p": "1 Петра", "1p": "1 Петра", "1 pt": "1 Петра", "1piotr": "1 Петра",
    "2 piotra": "2 Петра", "2 piotr": "2 Петра", "2 p": "2 Петра", "2p": "2 Петра", "2 pt": "2 Петра", "2piotr": "2 Петра",
    "1 jana": "1 Івана", "1 jan": "1 Івана", "1 jn": "1 Івана", "1 j": "1 Івана", "1j": "1 Івана", "1jn": "1 Івана",
    "2 jana": "2 Івана", "2 jan": "2 Івана", "2 jn": "2 Івана", "2 j": "2 Івана", "2j": "2 Івана", "2jn": "2 Івана",
    "3 jana": "3 Івана", "3 jan": "3 Івана", "3 jn": "3 Івана", "3 j": "3 Івана", "3j": "3 Івана", "3jn": "3 Івана",
    "judasa": "Юди", "judy": "Юди", "judas": "Юди", "jud": "Юди",
    "objawienie jana": "Об'явлення", "objawienie": "Об'явлення", "obj": "Об'явлення", "apokalipsa": "Об'явлення", "ap": "Об'явлення"
};

const BOOK_ALIASES_BY_LANG = {
    uk: UK_BOOK_ALIASES,
    en: EN_BOOK_ALIASES,
    ru: RU_BOOK_ALIASES,
    es: ES_BOOK_ALIASES,
    pl: PL_BOOK_ALIASES
};

const LANG_DISPLAY_NAMES = {
    uk: 'Українська',
    en: 'English',
    ru: 'Русский',
    es: 'Español',
    pl: 'Polski'
};

function getBookAbbreviations(lang = currentLang) {
    const targetLang = SUPPORTED_LANGS.includes(lang) ? lang : DEFAULT_LANG;
    const aliasesMap = BOOK_ALIASES_BY_LANG[targetLang] || UK_BOOK_ALIASES;
    const byUkBook = new Map();
    for (const [alias, ukBook] of Object.entries(aliasesMap)) {
        if (!byUkBook.has(ukBook)) byUkBook.set(ukBook, []);
        byUkBook.get(ukBook).push(alias);
    }
    return BIBLE_BOOKS.map((entry) => {
        const bookName = entry[targetLang] || entry[DEFAULT_LANG];
        const rawList = byUkBook.get(entry.uk) || [];
        const seen = new Set();
        const unique = [];
        for (const a of rawList) {
            const lower = a.toLowerCase();
            if (seen.has(lower)) continue;
            seen.add(lower);
            unique.push(a);
        }
        return {
            book: bookName,
            aliases: unique
        };
    });
}

/* ---------- Розпізнавання посилань ---------- */
function normKey(s) {
    return s.toLowerCase().replace(/[’ʼ`´]/g, "'").replace(/\./g, '').replace(/\s+/g, '');
}

function escapeRegex(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

function keyToPattern(key) {
    const k = key.replace(/^(\d)\s*/, '$1 ').trim(); // «1кор» = «1 кор» = «1Кор»
    let out = '';
    for (let i = 0; i < k.length; i++) {
        const ch = k[i];
        if (/\s/.test(ch)) {
            out += '\\.?\\s*';
        } else if (/['’ʼ`´]/.test(ch)) {
            out += "['’ʼ`´]";
        } else {
            out += escapeRegex(ch);
        }
    }
    return out;
}

const RANGE = '\\d{1,3}(?:\\s*[-–—]\\s*\\d{1,3})?';

function buildRecognizer(primaryAliases, fallbackSources) {
    const map = {};
    const addSource = (src, excludeKeys) => {
        for (const key in src) {
            const n = normKey(key);
            if (excludeKeys && excludeKeys.has(n)) continue;
            if (!(n in map)) map[n] = { key, bookUk: src[key] };
        }
    };
    addSource(primaryAliases);
    for (const [src, exclude] of fallbackSources) addSource(src, exclude);

    const lookup = {};
    const patternKeys = [];
    for (const n in map) {
        const entry = BOOK_TRANSLATIONS[map[n].bookUk];
        if (!entry) continue;
        lookup[n] = entry.index;
        patternKeys.push({ key: map[n].key, len: n.length });
    }
    patternKeys.sort((a, b) => b.len - a.len);
    const bookPattern = patternKeys.map(k => keyToPattern(k.key)).join('|');
    const regexSrc =
        `(?<![\\p{L}\\p{N}'’ʼ])(${bookPattern})(?:\\.\\s*|\\s+)(\\d{1,3})` +
        `(?:\\s*([:.])\\s*(${RANGE}(?:,\\s?${RANGE})*))?(?![\\p{L}\\p{N}])`;
    return { lookup, regexSrc };
}

const RU_CONFLICT_IN_UK = new Set(['1цар', '2цар', '1царст', '2царст']);
const UK_FALSE_POS_IN_RU = new Set(['об', '1цар', '2цар']);
const ES_CONFLICT_IN_EN = new Set(['am', 'is']);
const ES_CONFLICT_IN_PL = new Set(['am', 'is', 'na', 'os', 'ab']);
const PL_CONFLICT_IN_OTHER = new Set(['am', 'j', 'mi', 'ha', 'so', 'ab', 'ne']);

const RECOGNIZERS = {
    uk: buildRecognizer(UK_BOOK_ALIASES, [[EN_BOOK_ALIASES], [RU_BOOK_ALIASES, RU_CONFLICT_IN_UK], [ES_BOOK_ALIASES, ES_CONFLICT_IN_EN], [PL_BOOK_ALIASES, PL_CONFLICT_IN_OTHER]]),
    en: buildRecognizer(EN_BOOK_ALIASES, [[UK_BOOK_ALIASES], [RU_BOOK_ALIASES, RU_CONFLICT_IN_UK], [ES_BOOK_ALIASES, ES_CONFLICT_IN_EN], [PL_BOOK_ALIASES, PL_CONFLICT_IN_OTHER]]),
    ru: buildRecognizer(RU_BOOK_ALIASES, [[UK_BOOK_ALIASES, UK_FALSE_POS_IN_RU], [EN_BOOK_ALIASES], [ES_BOOK_ALIASES, ES_CONFLICT_IN_EN], [PL_BOOK_ALIASES, PL_CONFLICT_IN_OTHER]]),
    es: buildRecognizer(ES_BOOK_ALIASES, [[EN_BOOK_ALIASES], [UK_BOOK_ALIASES], [RU_BOOK_ALIASES, RU_CONFLICT_IN_UK], [PL_BOOK_ALIASES, PL_CONFLICT_IN_OTHER]]),
    pl: buildRecognizer(PL_BOOK_ALIASES, [[EN_BOOK_ALIASES, ES_CONFLICT_IN_EN], [UK_BOOK_ALIASES], [RU_BOOK_ALIASES, RU_CONFLICT_IN_UK], [ES_BOOK_ALIASES, ES_CONFLICT_IN_PL]])
};

// Зберігаємо bookLookup для сумісності (усі значення — канонічні ключі bibleTextUK.json)
const bookLookup = {};
for (const n in RECOGNIZERS.uk.lookup) {
    bookLookup[n] = BIBLE_BOOKS[RECOGNIZERS.uk.lookup[n]].uk;
}

function findReferences(text, lang = currentLang) {
    const rec = RECOGNIZERS[lang] || RECOGNIZERS[DEFAULT_LANG];
    const re = new RegExp(rec.regexSrc, 'giu');
    const found = [];
    let m;
    while ((m = re.exec(text)) !== null) {
        const norm = normKey(m[1]);
        const idx = rec.lookup[norm];
        const verses = m[4] ? m[4].replace(/\s+/g, '').replace(/[–—]/g, '-') : '';
        if (idx === undefined) {
            re.lastIndex = m.index + m[1].length;
            continue;
        }
        found.push({ start: m.index, end: m.index + m[0].length, book: getBookName(idx, lang), chapter: m[2], verses });
    }
    return found;
}

const BLOCK_TAGS = new Set(['P', 'DIV', 'LI', 'UL', 'OL', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6',
    'BLOCKQUOTE', 'TABLE', 'TR', 'TD', 'TH', 'BR', 'PRE', 'HR']);

function wrapTextPart(node, from, to, ref) {
    let target = node;
    if (from > 0) target = node.splitText(from);
    if (to - from < target.nodeValue.length) target.splitText(to - from);
    const span = document.createElement('span');
    span.className = 'bible-link';
    span.dataset.book = ref.book;
    span.dataset.chapter = ref.chapter;
    span.dataset.verses = ref.verses;
    target.parentNode.replaceChild(span, target);
    span.appendChild(target);
}

// Шукає посилання в тексті всередині DOM (а не в сирому HTML), тож атрибути не ламаються,
// а посилання, розділене тегами (<b>Мт</b> 5:3), теж знаходиться.
function linkifyReferences(root, lang = currentLang) {
    const segs = [];
    let text = '';
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let n;
    while ((n = walker.nextNode())) {
        if (n.nodeType === 1) {
            if (BLOCK_TAGS.has(n.tagName)) text += '\n';
            continue;
        }
        segs.push({ node: n, start: text.length, len: n.nodeValue.length });
        text += n.nodeValue;
    }
    const refs = findReferences(text, lang);
    for (let i = refs.length - 1; i >= 0; i--) {
        const ref = refs[i];
        for (let j = segs.length - 1; j >= 0; j--) {
            const s = segs[j];
            if (s.start >= ref.end) continue;
            if (s.start + s.len <= ref.start) break;
            wrapTextPart(s.node, Math.max(ref.start, s.start) - s.start,
                Math.min(ref.end, s.start + s.len) - s.start, ref);
        }
    }
    return root;
}

/* ---------- Санітизація вставленого HTML ----------
   Зберігаємо все форматування (жирний, курсив, кольори, шрифти, розміри, відступи,
   списки, таблиці, вирівнювання), але прибираємо виконуваний код і картинки. */
const ALLOWED_TAGS = new Set(['P', 'DIV', 'SPAN', 'BR', 'B', 'STRONG', 'I', 'EM', 'U', 'S', 'STRIKE', 'DEL', 'INS',
    'SUB', 'SUP', 'SMALL', 'BIG', 'FONT', 'CENTER', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'UL', 'OL', 'LI', 'DL', 'DT', 'DD',
    'BLOCKQUOTE', 'A', 'HR', 'PRE', 'CODE', 'MARK', 'CITE', 'Q',
    'TABLE', 'CAPTION', 'COLGROUP', 'COL', 'THEAD', 'TBODY', 'TFOOT', 'TR', 'TD', 'TH', 'IMG']);
const DROP_TAGS = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'SVG', 'MATH', 'VIDEO', 'AUDIO',
    'CANVAS', 'FORM', 'INPUT', 'BUTTON', 'TEXTAREA', 'SELECT', 'LINK', 'META', 'TITLE', 'HEAD', 'NOSCRIPT',
    'TEMPLATE', 'SOURCE', 'PICTURE']);
const ALLOWED_STYLE_PROPS = new Set([
    'color', 'background', 'background-color',
    'font', 'font-family', 'font-size', 'font-weight', 'font-style', 'font-variant',
    'text-decoration', 'text-decoration-line', 'text-decoration-color', 'text-decoration-style',
    'text-align', 'text-indent', 'text-transform', 'line-height', 'letter-spacing', 'word-spacing',
    'vertical-align', 'white-space',
    'margin', 'margin-top', 'margin-right', 'margin-bottom', 'margin-left',
    'padding', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
    'border', 'border-top', 'border-right', 'border-bottom', 'border-left',
    'border-width', 'border-style', 'border-color', 'border-collapse', 'border-spacing',
    'padding-inline-start', 'margin-inline-start', 'table-layout',
    'list-style', 'list-style-type', 'width', 'height']);
const SAFE_STYLE_VALUE = /^[#\p{L}\p{N}\s(),.%"'\-+!\/]+$/u;
const UNSAFE_STYLE_VALUE = /url\s*\(|expression|javascript|@import|behavior|binding/i;

function cleanStyle(style) {
    const out = [];
    for (const decl of style.split(';')) {
        const i = decl.indexOf(':');
        if (i < 0) continue;
        const prop = decl.slice(0, i).trim().toLowerCase();
        let value = decl.slice(i + 1).trim();
        if (ALLOWED_STYLE_PROPS.has(prop) && value && SAFE_STYLE_VALUE.test(value) && !UNSAFE_STYLE_VALUE.test(value)) {
            if (prop === 'white-space' && /^(?:nowrap|pre)$/i.test(value)) value = 'pre-wrap';
            out.push(`${prop}: ${value}`);
        }
    }
    return out.join('; ');
}

// Дозволені прості атрибути (старий HTML: <font color>, align, ширина таблиць тощо)
const SIMPLE_ATTRS = {
    FONT: { color: /^[#\w(),.\s%-]{1,40}$/, size: /^[+-]?\d$/, face: /^[\p{L}\p{N}\s,'"-]{1,80}$/u },
    P: { align: /^(left|right|center|justify)$/i },
    DIV: { align: /^(left|right|center|justify)$/i },
    H1: { align: /^(left|right|center|justify)$/i }, H2: { align: /^(left|right|center|justify)$/i },
    H3: { align: /^(left|right|center|justify)$/i }, H4: { align: /^(left|right|center|justify)$/i },
    TABLE: { align: /^(left|right|center)$/i, border: /^\d{1,2}$/, cellpadding: /^\d{1,2}$/, cellspacing: /^\d{1,2}$/, width: /^\d{1,4}%?$/ },
    TD: { align: /^(left|right|center|justify)$/i, valign: /^(top|middle|bottom)$/i, colspan: /^\d{1,2}$/, rowspan: /^\d{1,2}$/, width: /^\d{1,4}%?$/ },
    TH: { align: /^(left|right|center|justify)$/i, valign: /^(top|middle|bottom)$/i, colspan: /^\d{1,2}$/, rowspan: /^\d{1,2}$/, width: /^\d{1,4}%?$/ },
    OL: { type: /^[1aAiI]$/, start: /^\d{1,4}$/ },
    COL: { width: /^\d{1,4}$/, span: /^\d{1,2}$/ },
    COLGROUP: { span: /^\d{1,2}$/ },
    IMG: { alt: /^[^<>]{0,300}$/, width: /^\d{1,4}$/, height: /^\d{1,4}$/ }
};

const BLOCKISH = new Set(['P', 'DIV', 'LI', 'UL', 'OL', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'BLOCKQUOTE', 'TABLE',
    'THEAD', 'TBODY', 'TFOOT', 'TR', 'TD', 'TH', 'PRE', 'HR', 'BR', 'DL', 'DT', 'DD', 'CAPTION', 'COLGROUP', 'COL']);
function isBetweenBlocks(node) {
    const prev = node.previousElementSibling, next = node.nextElementSibling;
    const parent = node.parentElement;
    const inContainer = parent && /^(UL|OL|TABLE|THEAD|TBODY|TFOOT|TR|DL|BODY)$/i.test(parent.tagName);
    return inContainer || (prev && BLOCKISH.has(prev.tagName)) || (next && BLOCKISH.has(next.tagName));
}

function sanitizeInto(src, dest) {
    for (const child of Array.from(src.childNodes)) {
        if (child.nodeType === 3) {
            // переноси рядків між блоками (з вихідного HTML) не повинні давати порожні рядки
            if (/^\s*$/.test(child.nodeValue) && child.nodeValue.includes('\n') && isBetweenBlocks(child)) continue;
            dest.appendChild(document.createTextNode(child.nodeValue));
        } else if (child.nodeType === 1) {
            const tag = child.tagName.toUpperCase();
            if (DROP_TAGS.has(tag)) continue;
            if (!ALLOWED_TAGS.has(tag)) { sanitizeInto(child, dest); continue; } // прибираємо тег, лишаємо текст
            if (tag === 'IMG' && !/^https:\/\//i.test((child.getAttribute('src') || '').trim())) continue; // data: та інше не зберігаємо
            const el = document.createElement(tag.toLowerCase());
            if (tag === 'IMG') {
                el.setAttribute('src', child.getAttribute('src').trim());
                el.setAttribute('referrerpolicy', 'no-referrer');
                el.setAttribute('loading', 'lazy');
            }
            const style = child.getAttribute('style');
            if (style) { const cs = cleanStyle(style); if (cs) el.setAttribute('style', cs); }
            const rules = SIMPLE_ATTRS[tag];
            if (rules) {
                for (const name in rules) {
                    const v = child.getAttribute(name);
                    if (v && rules[name].test(v)) el.setAttribute(name, v);
                }
            }
            if (tag === 'A') {
                const href = (child.getAttribute('href') || '').trim();
                if (/^(https?:|mailto:)/i.test(href)) {
                    el.setAttribute('href', href);
                    el.setAttribute('target', '_blank');
                    el.setAttribute('rel', 'noopener noreferrer');
                }
            }
            sanitizeInto(child, el);
            dest.appendChild(el);
        }
    }
}


/* ---------- Списки з Microsoft Word ----------
   Word не створює <ul>/<ol>: кожен пункт — абзац (class="MsoListParagraph") із маркером-текстом
   («·», «o», «1.» та купою нерозривних пробілів). Перетворюємо їх на справжні вкладені списки,
   як це робить Google Docs. */
const WORD_BULLET_RE = /^[\s\u00a0]*([·•○◦▪■□●o§\-–—\uF0B7\uF0A7\uF0D8\uF076\uF0FC\uF0A8])[\s\u00a0]{2,}/;
const WORD_ORDERED_RE = /^[\s\u00a0]*((?:\d{1,3}|[a-zA-Zа-яіїєґА-ЯІЇЄҐ]|[ivxlcdmIVXLCDM]{1,6})[.)])[\s\u00a0]{2,}/;

function cssLengthToPt(value) {
    const m = /^(-?[\d.]+)(pt|px|cm|mm|in|pc)?$/i.exec((value || '').trim());
    if (!m) return 0;
    const unit = (m[2] || '').toLowerCase();
    return unit === 'px' ? parseFloat(m[1]) * 0.75 : parseFloat(m[1]) * (TO_PT[unit] || 0);
}

function stripLeadingChars(root, count) {
    const walker = root.ownerDocument.createTreeWalker(root, 4 /* SHOW_TEXT */);
    const nodes = [];
    let t;
    while ((t = walker.nextNode())) nodes.push(t);
    for (const node of nodes) {
        if (count <= 0) break;
        const len = node.nodeValue.length;
        if (len <= count) { count -= len; node.nodeValue = ''; }
        else { node.nodeValue = node.nodeValue.slice(count); count = 0; }
    }
    root.querySelectorAll('*').forEach((el) => {
        if (!el.textContent && !el.querySelector('img, br, hr')) el.remove();
    });
}

function isWordListPara(el) {
    return el.tagName === 'P' && (/MsoList/i.test(el.className || '') || /mso-list/i.test(el.getAttribute('style') || ''));
}

// Розпізнає маркер, видаляє його з абзацу й повертає опис пункту (або null, якщо це не список)
function parseWordListPara(p) {
    const text = p.textContent;
    let m = WORD_BULLET_RE.exec(text);
    let ordered = false;
    if (!m) { m = WORD_ORDERED_RE.exec(text); ordered = !!m; }
    if (!m) return null;
    const marker = m[1];
    stripLeadingChars(p, m[0].length);
    let level = 1;
    const lv = /level(\d)/i.exec(p.getAttribute('style') || '');
    if (lv) level = Math.min(6, +lv[1]);
    else {
        const pt = cssLengthToPt(p.style.marginLeft);
        if (pt > 0) level = Math.min(6, Math.max(1, Math.round(pt / 36)));
    }
    let type = 'disc';
    let start = null;
    if (!ordered) {
        if (/^[o○◦]$/.test(marker)) type = 'circle';
        else if (/^[▪■□§\uF0A7]$/.test(marker)) type = 'square';
    } else {
        const core = marker.replace(/[.)]$/, '');
        if (/^\d+$/.test(core)) { type = 'decimal'; start = +core; }
        else if (/^(i|ii|iii|iv|v|vi|vii|viii|ix|x|xi|xii)$/.test(core)) type = 'lower-roman';
        else if (/^(I|II|III|IV|V|VI|VII|VIII|IX|X|XI|XII)$/.test(core)) type = 'upper-roman';
        else type = core === core.toUpperCase() ? 'upper-alpha' : 'lower-alpha';
    }
    return { ordered, type, start, level };
}

function convertWordLists(root) {
    const doc = root.ownerDocument;
    function walk(parent) {
        let stack = [];
        for (const node of Array.from(parent.childNodes)) {
            if (node.nodeType === 3 && !node.nodeValue.trim()) continue; // пробіли між пунктами не рвуть список
            const info = node.nodeType === 1 && isWordListPara(node) ? parseWordListPara(node) : null;
            if (!info) {
                stack = [];
                if (node.nodeType === 1) walk(node);
                continue;
            }
            while (stack.length && stack[stack.length - 1].level > info.level) stack.pop();
            let top = stack[stack.length - 1];
            if (top && top.level === info.level && top.ordered !== info.ordered) { stack.pop(); top = stack[stack.length - 1]; }
            if (!top || top.level < info.level) {
                const list = doc.createElement(info.ordered ? 'ol' : 'ul');
                list.style.listStyleType = info.type;
                if (info.ordered && info.start > 1) list.setAttribute('start', info.start);
                if (top && top.lastLi) top.lastLi.appendChild(list);
                else if (top) top.list.appendChild(list);
                else parent.insertBefore(list, node);
                top = { list, level: info.level, ordered: info.ordered, lastLi: null };
                stack.push(top);
            }
            const li = doc.createElement('li');
            for (const prop of ['line-height', 'margin-top', 'margin-bottom', 'text-align']) {
                const v = node.style.getPropertyValue(prop);
                if (v) li.style.setProperty(prop, v);
            }
            while (node.firstChild) li.appendChild(node.firstChild);
            top.list.appendChild(li);
            top.lastLi = li;
            parent.removeChild(node);
        }
    }
    walk(root);
}

// Повертає <div> із безпечною копією переданого HTML.
function sanitizeHtml(html) {
    const body = new DOMParser().parseFromString(String(html), 'text/html').body;
    convertWordLists(body);
    const out = document.createElement('div');
    sanitizeInto(body, out);
    return out;
}

/* ---------- Відображення як у Google Docs ----------
   Docs задає розміри в pt (11pt — звичайний текст) і px. Щоб зберегти пропорції
   (заголовки, відступи, інтервали), але зробити текст зручним для читання,
   значення множаться на коефіцієнт --k-pt / --k-px зі style.css.
   У збереженому тексті лишаються вихідні значення. */
const UNIT_RE = /(-?\d*\.?\d+)(pt|px|cm|mm|in|pc)\b/gi;
const TO_PT = { pt: 1, cm: 28.3465, mm: 2.83465, in: 72, pc: 12 }; // Word користується см та дюймами
const FONT_SIZE_EM = { 1: 0.63, 2: 0.82, 3: 1, 4: 1.13, 5: 1.5, 6: 2, 7: 3 };

function scaleDocUnits(root) {
    root.querySelectorAll('[style]').forEach((el) => {
        const st = el.getAttribute('style');
        const scaled = st.replace(UNIT_RE, (m, n, u) => {
            u = u.toLowerCase();
            if (u === 'px') return `calc(${n}px * var(--k-px))`;
            return `calc(${+(parseFloat(n) * TO_PT[u]).toFixed(2)}pt * var(--k-pt))`;
        });
        if (scaled !== st) el.setAttribute('style', scaled);
    });
    root.querySelectorAll('font[size]').forEach((el) => {
        const em = FONT_SIZE_EM[el.getAttribute('size').replace('+', '')];
        if (em && !/font-size/.test(el.getAttribute('style') || '')) el.style.fontSize = em + 'em';
    });
    // Ширини стовпців таблиці в px → відсотки: пропорції зберігаються, таблиця вміщується в екран
    root.querySelectorAll('table').forEach((table) => {
        const cols = Array.from(table.querySelectorAll('col'));
        const widths = cols.map(c => Number(c.getAttribute('width')) || 0);
        const total = widths.reduce((a, b) => a + b, 0);
        if (!total) return;
        cols.forEach((c, i) => {
            c.removeAttribute('width');
            if (widths[i]) c.style.width = (widths[i] / total * 100).toFixed(2) + '%';
        });
    });
    // Заголовки без власного розміру (вставлені не з Docs) отримують стандартний вигляд
    root.querySelectorAll('h1, h2, h3, h4, h5, h6').forEach((h) => {
        if (!/font-size/.test(h.getAttribute('style') || '') && !h.querySelector('[style*="font-size"]')) {
            h.classList.add('plain-h');
        }
    });
    return root;
}

function hasVisibleText(container) { return container.textContent.trim().length > 0; }

/* ---------- Вірші та підказка ---------- */
function setBibleData(data, lang = bibleLang) {
    const d = data || {};
    bibleCache[lang] = d;
    if (lang === bibleLang) bibleData = d;
}

function loadBibleForLang(lang) {
    if (!SUPPORTED_LANGS.includes(lang)) lang = DEFAULT_LANG;
    if (bibleCache[lang]) {
        if (lang === bibleLang) bibleData = bibleCache[lang];
        return Promise.resolve(bibleCache[lang]);
    }
    if (lang === bibleLang) bibleData = {};
    if (typeof fetch !== 'function') return Promise.resolve(null);
    if (!biblePromises[lang]) {
        const file = BIBLE_FILES[lang] || BIBLE_FILES[DEFAULT_LANG];
        const opts = { ignoreSearch: true, ignoreVary: true };
        const saveToDataCache = async (resp) => {
            if (typeof window.caches === 'undefined' || !window.caches.open || !resp || typeof resp.clone !== 'function') return;
            try {
                const ct = (resp.headers && resp.headers.get('content-type') || '').toLowerCase();
                if (ct.includes('text/html')) return;
                const dataCache = await window.caches.open('bible-data-v1');
                await dataCache.put('./' + file, resp.clone());
            } catch (_) { /* ignore */ }
        };
        const readFromCache = async () => {
            if (typeof window.caches === 'undefined' || typeof window.caches.match !== 'function') return null;
            const hit = (await window.caches.match(file, opts)) || (await window.caches.match('./' + file, opts));
            if (!hit || !hit.ok) return null;
            const ct = (hit.headers && typeof hit.headers.get === 'function' ? hit.headers.get('content-type') : '') || '';
            if (ct.toLowerCase().includes('text/html')) return null;
            return hit.json();
        };
        biblePromises[lang] = (async () => {
            try {
                if (typeof navigator !== 'undefined' && navigator.onLine === false) {
                    const cachedData = await readFromCache();
                    if (cachedData) {
                        bibleCache[lang] = cachedData;
                        if (lang === bibleLang) bibleData = cachedData;
                        return cachedData;
                    }
                    delete biblePromises[lang];
                    return null;
                }
                const r = await fetch(file);
                if (!r || !r.ok) throw new Error('HTTP ' + (r && r.status));
                saveToDataCache(r);
                const data = await r.json();
                bibleCache[lang] = data;
                if (lang === bibleLang) bibleData = data;
                return data;
            } catch (err) {
                try {
                    const cachedData = await readFromCache();
                    if (cachedData) {
                        bibleCache[lang] = cachedData;
                        if (lang === bibleLang) bibleData = cachedData;
                        return cachedData;
                    }
                } catch (_) { /* ignore cache fallback error */ }
                delete biblePromises[lang];
                console.error(`Не вдалося завантажити ${file}:`, err);
                return null;
            }
        })();
    }
    return biblePromises[lang];
}

function getVerses(book, chapter, spec, lang = bibleLang) {
    const dict = bibleCache[lang] || (lang === bibleLang ? bibleData : {});
    const resolvedBook = translateBookName(book, lang);
    const verses = [];
    let more = false;
    if (!spec) {
        for (let i = 1; ; i++) {
            const t = dict[`${resolvedBook} ${chapter}:${i}`];
            if (t === undefined) break;
            if (verses.length >= CHAPTER_PREVIEW) { more = true; break; }
            verses.push({ num: i, text: t });
        }
        return { verses, more };
    }
    const nums = [];
    for (const part of spec.split(',')) {
        const m = part.match(/^(\d+)(?:-(\d+))?$/);
        if (!m) continue;
        const a = +m[1];
        const b = m[2] ? +m[2] : a;
        for (let i = a; i <= Math.max(a, b); i++) {
            if (nums.length >= MAX_VERSES) { more = true; break; }
            nums.push(i);
        }
    }
    for (const i of nums) {
        const t = dict[`${resolvedBook} ${chapter}:${i}`];
        if (t !== undefined) verses.push({ num: i, text: t });
    }
    return { verses, more };
}

function showTooltip(event, result, link) {
    hideTooltip();
    tooltip = document.createElement('div');
    tooltip.id = 'bible-tooltip';
    tooltip.className = 'bible-tooltip';
    result.verses.forEach((v, i) => {
        if (i) tooltip.appendChild(document.createElement('br'));
        const num = document.createElement('span');
        num.className = 'verse-num';
        num.textContent = v.num;
        tooltip.appendChild(num);
        tooltip.appendChild(document.createTextNode(' ' + v.text));
    });
    if (result.more) {
        tooltip.appendChild(document.createElement('br'));
        tooltip.appendChild(document.createTextNode('…'));
    }
    document.body.appendChild(tooltip);
    tooltipLink = link;
    updateTooltipPosition(event);
    const raf = typeof requestAnimationFrame === 'function' ? requestAnimationFrame : (fn) => setTimeout(fn, 0);
    raf(() => { if (tooltip) tooltip.classList.add('show'); });
}

function hideTooltip() {
    if (tooltip) { tooltip.remove(); tooltip = null; tooltipLink = null; }
}

function updateTooltipPosition(event) {
    if (!tooltip) return;
    const gap = 15;
    const w = tooltip.offsetWidth;
    const h = tooltip.offsetHeight;
    const scrollX = window.scrollX, scrollY = window.scrollY;
    let left = event.pageX + gap;
    let top = event.pageY + gap;
    if (left + w > scrollX + window.innerWidth - 10) left = event.pageX - w - gap;
    if (left < scrollX + 5) left = scrollX + 5;
    if (top + h > scrollY + window.innerHeight - 10) top = event.pageY - h - gap;
    if (top < scrollY + 5) top = scrollY + 5;
    tooltip.style.left = left + 'px';
    tooltip.style.top = top + 'px';
}

function showForLink(link, event) {
    const { book, chapter, verses } = link.dataset;
    const langAtHover = bibleLang;
    const result = getVerses(book, chapter, verses, langAtHover);
    if (result.verses.length) {
        showTooltip(event, result, link);
        return;
    }
    if (!bibleCache[langAtHover] && biblePromises[langAtHover]) {
        biblePromises[langAtHover].then(() => {
            if (bibleLang !== langAtHover || !link.isConnected) return;
            const delayed = getVerses(book, chapter, verses, langAtHover);
            if (delayed.verses.length) showTooltip(event, delayed, link);
        });
    }
}

// Слухачі додаються ОДИН раз (контейнер #textcontent не перестворюється).
function setupEventListeners(container) {
    container.addEventListener('mouseover', (e) => {
        if (!canHover) return;
        const link = e.target.closest('.bible-link');
        if (link) showForLink(link, e);
    });
    container.addEventListener('mousemove', (e) => { if (canHover && tooltip) updateTooltipPosition(e); });
    container.addEventListener('mouseout', (e) => {
        if (canHover && e.target.closest('.bible-link')) hideTooltip();
    });
    // Сенсорні екрани: тап показує підказку, тап деінде ховає її
    container.addEventListener('click', (e) => {
        if (canHover) return;
        const link = e.target.closest('.bible-link');
        if (!link) return;
        if (tooltipLink === link) { hideTooltip(); return; }
        const r = link.getBoundingClientRect();
        showForLink(link, { pageX: r.left + window.scrollX, pageY: r.bottom + window.scrollY });
    });
    document.addEventListener('click', (e) => {
        if (!canHover && !e.target.closest('.bible-link')) hideTooltip();
    });
}

/* ---------- Збереження (localStorage + IndexedDB + CacheStorage) ---------- */
let pagesRevision = 0;
let pagesMutatedAction = null; // null | 'add' | 'delete'
let pagesHydrated = false;
let pagesHydratePromise = null;
let pagesInitialReadPromise = null;
let pagesPersistPromise = Promise.resolve(true);
let pagesWriteQueue = Promise.resolve();
let persistRequested = false;
let pendingSwReload = false;
let localPagesUnavailable = false;

function requestPersistentStorage() {
    if (persistRequested) return;
    persistRequested = true;
    try {
        if (typeof navigator !== 'undefined' && navigator.storage && typeof navigator.storage.persist === 'function') {
            navigator.storage.persist().catch(() => {});
        }
    } catch (_) { /* ignore */ }
}

function hasIdbSupport() {
    return typeof indexedDB !== 'undefined' && !!indexedDB && typeof indexedDB.open === 'function';
}

function hasCacheBackupSupport() {
    return typeof window !== 'undefined' && !!window.caches && typeof window.caches.open === 'function' && typeof Response !== 'undefined';
}

function hasDurableStore() {
    return hasIdbSupport() || hasCacheBackupSupport();
}

function normalizePagesList(list) {
    if (!Array.isArray(list)) return [];
    return list
        .filter(p => p && typeof p.content === 'string')
        .map(p => ({ title: String(p.title || t('untitled')).slice(0, 100), content: p.content }));
}

function normalizeScrollsList(list, count) {
    const result = new Array(count).fill(0);
    if (!Array.isArray(list)) return result;
    for (let i = 0; i < count; i++) {
        const v = Number(list[i]);
        result[i] = Number.isFinite(v) && v > 0 ? Math.round(v) : 0;
    }
    return result;
}

function normalizeSnapshot(raw) {
    if (!raw || typeof raw !== 'object' || !Array.isArray(raw.pages)) return null;
    const normPages = normalizePagesList(raw.pages);
    const revNum = Number(raw.rev);
    const rev = Number.isFinite(revNum) && revNum >= 0 ? revNum : 0;
    const updatedAtNum = Number(raw.updatedAt);
    const updatedAt = Number.isFinite(updatedAtNum) && updatedAtNum > 0 ? updatedAtNum : 0;
    const activeRaw = Number(raw.activeIndex);
    const activeIndex = Number.isInteger(activeRaw) && activeRaw >= 0 && activeRaw < normPages.length ? activeRaw : 0;
    return {
        rev,
        updatedAt,
        pages: normPages,
        scrolls: normalizeScrollsList(raw.scrolls, normPages.length),
        activeIndex
    };
}

function readLocalRev() {
    try {
        const v = Number(localStorage.getItem(STORAGE_REV_KEY));
        return Number.isFinite(v) && v > 0 ? v : 0;
    } catch (_) {
        return 0;
    }
}

function buildSnapshot(rev) {
    const normPages = normalizePagesList(pages);
    const activeIndex = currentPageIndex !== null && currentPageIndex >= 0 && currentPageIndex < normPages.length
        ? currentPageIndex
        : loadLastPageIndex(normPages.length);
    return {
        rev,
        updatedAt: Date.now(),
        pages: normPages,
        scrolls: normalizeScrollsList(pageScrolls, normPages.length),
        activeIndex
    };
}

function openPagesDb() {
    if (!hasIdbSupport()) return Promise.resolve(null);
    return new Promise((resolve) => {
        try {
            const req = indexedDB.open(PAGES_DB_NAME, PAGES_DB_VERSION);
            req.onupgradeneeded = () => {
                const db = req.result;
                if (db && !db.objectStoreNames.contains(PAGES_DB_STORE)) {
                    db.createObjectStore(PAGES_DB_STORE);
                }
            };
            req.onsuccess = () => resolve(req.result || null);
            req.onerror = () => resolve(null);
            req.onblocked = () => resolve(null);
        } catch (_) {
            resolve(null);
        }
    });
}

async function readSnapshotFromIdb() {
    const db = await openPagesDb();
    if (!db) return null;
    try {
        return await new Promise((resolve) => {
            try {
                const tx = db.transaction(PAGES_DB_STORE, 'readonly');
                const store = tx.objectStore(PAGES_DB_STORE);
                const req = store.get(PAGES_DB_RECORD_KEY);
                req.onsuccess = () => resolve(normalizeSnapshot(req.result));
                req.onerror = () => resolve(null);
            } catch (_) {
                resolve(null);
            }
        });
    } finally {
        try { db.close(); } catch (_) { /* ignore */ }
    }
}

async function writeSnapshotToIdb(snapshot) {
    const db = await openPagesDb();
    if (!db) return false;
    try {
        return await new Promise((resolve) => {
            try {
                const tx = db.transaction(PAGES_DB_STORE, 'readwrite');
                const store = tx.objectStore(PAGES_DB_STORE);
                const req = store.put(snapshot, PAGES_DB_RECORD_KEY);
                let settled = false;
                const finish = (ok) => {
                    if (!settled) { settled = true; resolve(ok); }
                };
                tx.oncomplete = () => finish(true);
                tx.onerror = () => finish(false);
                tx.onabort = () => finish(false);
                req.onerror = () => finish(false);
            } catch (_) {
                resolve(false);
            }
        });
    } finally {
        try { db.close(); } catch (_) { /* ignore */ }
    }
}

async function readSnapshotFromCache() {
    if (!hasCacheBackupSupport()) return null;
    try {
        const cache = await window.caches.open(PAGES_BACKUP_CACHE);
        const resp = await cache.match(PAGES_BACKUP_URL, { ignoreSearch: true, ignoreVary: true });
        if (!resp || !resp.ok) return null;
        return normalizeSnapshot(await resp.json());
    } catch (_) {
        return null;
    }
}

async function writeSnapshotToCache(snapshot) {
    if (!hasCacheBackupSupport()) return false;
    try {
        const cache = await window.caches.open(PAGES_BACKUP_CACHE);
        await cache.put(PAGES_BACKUP_URL, new Response(JSON.stringify(snapshot), {
            status: 200,
            headers: { 'Content-Type': 'application/json; charset=utf-8' }
        }));
        return true;
    } catch (_) {
        return false;
    }
}

function writePagesToLocalStorage(snapshot) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot.pages));
        try {
            localStorage.setItem(STORAGE_REV_KEY, String(snapshot.rev));
            localStorage.removeItem(STORAGE_OVERFLOW_KEY);
        } catch (_) { /* non-fatal */ }
        return true;
    } catch (e) {
        console.error('Не вдалося зберегти:', e);
        return false;
    }
}

function persistPagesDurable(snapshot, lsSaved) {
    const run = pagesWriteQueue.then(async () => {
        if (pagesInitialReadPromise) {
            try { await pagesInitialReadPromise; } catch (_) { /* ignore */ }
        }
        const targetSnap = snapshot.rev < pagesRevision ? buildSnapshot(pagesRevision) : snapshot;
        const [idbOk, cacheOk] = await Promise.all([
            writeSnapshotToIdb(targetSnap),
            writeSnapshotToCache(targetSnap)
        ]);
        const durableOk = idbOk || cacheOk;
        if (!lsSaved && durableOk) {
            try {
                localStorage.removeItem(STORAGE_KEY);
                localStorage.setItem(STORAGE_OVERFLOW_KEY, '1');
                localStorage.setItem(STORAGE_REV_KEY, String(targetSnap.rev));
            } catch (_) { /* ignore */ }
        }
        if (durableOk && targetSnap.pages.length > 0) requestPersistentStorage();
        return lsSaved || durableOk;
    });
    pagesWriteQueue = run.catch(() => false);
    return run;
}

function loadPages() {
    pagesRevision = readLocalRev();
    localPagesUnavailable = false;
    let raw = null;
    try { raw = localStorage.getItem(STORAGE_KEY); } catch (e) { localPagesUnavailable = true; return []; }
    if (!raw) {
        localPagesUnavailable = true;
        return [];
    }
    try {
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) throw new Error('очікувався масив');
        const list = normalizePagesList(parsed);
        if (list.length > 0 && pagesRevision === 0) pagesRevision = 1;
        return list;
    } catch (e) {
        localPagesUnavailable = true;
        console.error('Пошкоджені дані, зроблено резервну копію:', e);
        try { localStorage.setItem(STORAGE_KEY + '_corrupt_backup', raw); } catch (_) { /* немає місця */ }
        return [];
    }
}

function savePages(opts) {
    const bumpRev = !opts || opts.bumpRev !== false;
    if (bumpRev) {
        pagesRevision = Math.max(pagesRevision, readLocalRev()) + 1;
    }
    const snapshot = buildSnapshot(pagesRevision);
    const lsOk = writePagesToLocalStorage(snapshot);
    if (hasDurableStore()) {
        pagesPersistPromise = persistPagesDurable(snapshot, lsOk);
    } else {
        pagesPersistPromise = Promise.resolve(lsOk);
    }
    if (lsOk) {
        if (snapshot.pages.length > 0) requestPersistentStorage();
        return true;
    }
    return hasDurableStore() ? 'pending' : false;
}

function isBetterSnapshot(candidate, current) {
    if (!candidate) return false;
    if (!current) return true;
    if (candidate.rev !== current.rev) return candidate.rev > current.rev;
    if (candidate.pages.length !== current.pages.length) return candidate.pages.length > current.pages.length;
    return candidate.updatedAt > current.updatedAt;
}

function hydrateDurablePages() {
    if (!hasDurableStore()) {
        pagesHydrated = true;
        return Promise.resolve(false);
    }
    const bootPagesCount = pages.length;
    const bootRev = pagesRevision;
    const lsSnapshot = normalizeSnapshot({
        rev: bootRev,
        updatedAt: 0,
        pages,
        scrolls: pageScrolls
    });
    pagesInitialReadPromise = Promise.all([
        readSnapshotFromIdb(),
        readSnapshotFromCache()
    ]);
    pagesHydratePromise = (async () => {
        try {
            const [idbSnap, cacheSnap] = await pagesInitialReadPromise;
            let bestDurable = null;
            if (isBetterSnapshot(idbSnap, bestDurable)) bestDurable = idbSnap;
            if (isBetterSnapshot(cacheSnap, bestDurable)) bestDurable = cacheSnap;
            pagesHydrated = true;

            if (pagesMutatedAction === 'add' && bootPagesCount === 0 && bestDurable && bestDurable.pages.length > 0) {
                const merged = bestDurable.pages.concat(pages);
                const mergedScrolls = bestDurable.scrolls.concat(pageScrolls);
                pages = merged;
                pageScrolls = mergedScrolls;
                savePages();
                savePageScrolls();
                loadPage(pages.length - 1);
                return true;
            }
            if (pagesMutatedAction) {
                return false;
            }

            const shouldRestoreFromDurable = !!(bestDurable && (
                bestDurable.rev > lsSnapshot.rev ||
                (localPagesUnavailable && bestDurable.pages.length > 0 && bestDurable.rev >= lsSnapshot.rev)
            ));

            if (shouldRestoreFromDurable) {
                pagesRevision = Math.max(bestDurable.rev, 1);
                pages = bestDurable.pages.slice();
                pageScrolls = bestDurable.scrolls.slice();
                const snap = buildSnapshot(pagesRevision);
                const lsOk = writePagesToLocalStorage(snap);
                if (!lsOk) {
                    try {
                        localStorage.setItem(STORAGE_OVERFLOW_KEY, '1');
                        localStorage.setItem(STORAGE_REV_KEY, String(pagesRevision));
                    } catch (_) { /* ignore */ }
                }
                if (!idbSnap || idbSnap.rev < pagesRevision) writeSnapshotToIdb(snap);
                if (!cacheSnap || cacheSnap.rev < pagesRevision) writeSnapshotToCache(snap);
                if (pages.length > 0) {
                    const restoredIdx = (Number.isInteger(bestDurable.activeIndex) && bestDurable.activeIndex >= 0 && bestDurable.activeIndex < pages.length)
                        ? bestDurable.activeIndex
                        : loadLastPageIndex(pages.length);
                    requestPersistentStorage();
                    loadPage(restoredIdx);
                } else {
                    showEmptyState();
                }
                return true;
            }

            if (lsSnapshot.pages.length > 0 && (!idbSnap || !cacheSnap || idbSnap.rev < lsSnapshot.rev || cacheSnap.rev < lsSnapshot.rev)) {
                const snap = buildSnapshot(Math.max(pagesRevision, 1));
                pagesRevision = snap.rev;
                if (!idbSnap || idbSnap.rev < snap.rev) await writeSnapshotToIdb(snap);
                if (!cacheSnap || cacheSnap.rev < snap.rev) await writeSnapshotToCache(snap);
                requestPersistentStorage();
            }
            return false;
        } catch (_) {
            pagesHydrated = true;
            return false;
        }
    })();
    return pagesHydratePromise;
}

function getScrollY() {
    const y = window.scrollY || (document.documentElement && document.documentElement.scrollTop) || 0;
    return Number.isFinite(y) && y > 0 ? Math.round(y) : 0;
}

function scrollToY(y) {
    const target = Number.isFinite(y) && y > 0 ? y : 0;
    if (typeof window.scrollTo === 'function') {
        try { window.scrollTo(0, target); } catch (_) { /* ignore */ }
    }
    if (document.documentElement) {
        document.documentElement.scrollTop = target;
    }
}

function loadPageScrolls(count) {
    const result = new Array(count).fill(0);
    try {
        const raw = localStorage.getItem(SCROLLS_STORAGE_KEY);
        if (!raw) return result;
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return result;
        for (let i = 0; i < count; i++) {
            const v = Number(parsed[i]);
            result[i] = Number.isFinite(v) && v > 0 ? Math.round(v) : 0;
        }
    } catch (_) { /* ignore */ }
    return result;
}

function savePageScrolls() {
    if (scrollSaveTimer) {
        clearTimeout(scrollSaveTimer);
        scrollSaveTimer = null;
    }
    try {
        localStorage.setItem(SCROLLS_STORAGE_KEY, JSON.stringify(pageScrolls));
    } catch (_) { /* немає місця */ }
}

function scheduleSavePageScrolls() {
    if (scrollSaveTimer) clearTimeout(scrollSaveTimer);
    scrollSaveTimer = setTimeout(savePageScrolls, 120);
}

function loadLastPageIndex(count) {
    if (!Number.isFinite(count) || count <= 0) return 0;
    try {
        const raw = localStorage.getItem(LAST_PAGE_STORAGE_KEY);
        if (raw === null || raw === '') return 0;
        const idx = Number(raw);
        if (Number.isInteger(idx) && idx >= 0 && idx < count) return idx;
    } catch (_) { /* ignore */ }
    return 0;
}

function saveLastPageIndex(index) {
    try {
        if (index === null || !Number.isInteger(index) || index < 0) {
            localStorage.removeItem(LAST_PAGE_STORAGE_KEY);
        } else {
            localStorage.setItem(LAST_PAGE_STORAGE_KEY, String(index));
        }
    } catch (_) { /* немає місця */ }
}

function saveCurrentPageScroll() {
    if (currentPageIndex !== null && pages[currentPageIndex]) {
        if (!pendingRestoreScroll) {
            pageScrolls[currentPageIndex] = getScrollY();
            savePageScrolls();
        }
        saveLastPageIndex(currentPageIndex);
    }
}

let scrollRestoreToken = 0;
let pendingRestoreScroll = null;

function cancelPendingScrollRestore() {
    scrollRestoreToken++;
    pendingRestoreScroll = null;
}

function applyScrollRestore(index, targetY) {
    const y = Number.isFinite(targetY) && targetY > 0 ? Math.round(targetY) : 0;
    const token = ++scrollRestoreToken;
    if (y > 0 && typeof requestAnimationFrame === 'function') {
        pendingRestoreScroll = { token, index, target: y };
        scrollToY(y);
        requestAnimationFrame(() => {
            if (!pendingRestoreScroll || pendingRestoreScroll.token !== token || currentPageIndex !== index) return;
            scrollToY(y);
            requestAnimationFrame(() => {
                if (!pendingRestoreScroll || pendingRestoreScroll.token !== token || currentPageIndex !== index) return;
                scrollToY(y);
                pendingRestoreScroll = null;
            });
        });
    } else {
        pendingRestoreScroll = null;
        scrollToY(y);
    }
}

/* ---------- Вкладки та сторінки ---------- */
function syncTabMarquees() {
    const container = $('side-tabs');
    if (!container) return;
    container.querySelectorAll('.side-tab').forEach((tab) => {
        const viewport = tab.querySelector('.tab-title-viewport');
        const primary = tab.querySelector('.tab-title-primary');
        if (!viewport || !primary) return;
        const vw = viewport.clientWidth;
        const pw = primary.scrollWidth;
        const overflowing = vw > 0 && pw > vw;
        tab.classList.toggle('is-overflowing', overflowing);
        if (overflowing) {
            const loop = Math.ceil(pw + 24);
            tab.style.setProperty('--marquee-loop', loop + 'px');
            tab.style.setProperty('--marquee-duration', Math.max(2.5, loop / 45).toFixed(2) + 's');
        } else {
            tab.style.removeProperty('--marquee-loop');
            tab.style.removeProperty('--marquee-duration');
        }
    });
}

function setAddButtonLabel(btn, topText, bottomText) {
    if (!btn) return;
    const topEl = btn.querySelector('.add-btn-top');
    const bottomEl = btn.querySelector('.add-btn-bottom');
    if (topEl && bottomEl) {
        topEl.textContent = topText || '';
        bottomEl.textContent = bottomText || '';
    } else {
        btn.textContent = bottomText ? (topText + '\n' + bottomText) : topText;
    }
}

function syncSidebarWidth() {
    const limitBtn = $('timer-limit-btn');
    const addBtn = $('add-tab-btn');
    const opPanel = $('op-menu-panel');
    let maxW = 148;
    if (limitBtn && typeof limitBtn.getBoundingClientRect === 'function') {
        const prevWidth = limitBtn.style.width;
        const prevHidden = limitBtn.hidden;
        const prevVis = limitBtn.style.visibility;
        const prevText = limitBtn.textContent;
        const formatted = formatMinutes(plannedMinutes());
        limitBtn.style.visibility = 'hidden';
        limitBtn.hidden = false;
        limitBtn.style.width = 'max-content';
        for (const lang of SUPPORTED_LANGS) {
            const dict = I18N[lang];
            if (!dict) continue;
            limitBtn.textContent = dict.sessionPrefix + formatted;
            const w = Math.ceil(limitBtn.getBoundingClientRect().width);
            if (w > maxW) maxW = w;
        }
        limitBtn.textContent = prevText;
        limitBtn.hidden = prevHidden;
        limitBtn.style.visibility = prevVis;
        limitBtn.style.width = prevWidth;
    }
    if (addBtn && typeof addBtn.getBoundingClientRect === 'function') {
        const prevPanelDisplay = opPanel ? opPanel.style.display : '';
        const prevPanelVis = opPanel ? opPanel.style.visibility : '';
        const prevHidden = addBtn.hidden;
        const prevVis = addBtn.style.visibility;
        const prevWidth = addBtn.style.width;
        const prevDir = addBtn.style.flexDirection;
        const prevWrap = addBtn.style.flexWrap;
        const topEl = addBtn.querySelector('.add-btn-top');
        const bottomEl = addBtn.querySelector('.add-btn-bottom');
        const prevTop = topEl ? topEl.textContent : addBtn.textContent;
        const prevBottom = bottomEl ? bottomEl.textContent : '';
        if (opPanel) {
            opPanel.style.visibility = 'hidden';
            opPanel.style.display = 'flex';
        }
        addBtn.style.visibility = 'hidden';
        addBtn.hidden = false;
        addBtn.style.width = 'max-content';
        addBtn.style.flexDirection = 'column';
        addBtn.style.flexWrap = 'nowrap';
        for (const lang of SUPPORTED_LANGS) {
            const dict = I18N[lang];
            if (!dict) continue;
            setAddButtonLabel(addBtn, dict.addBtnTop || dict.addBtn, dict.addBtnBottom || '');
            const w = Math.ceil(addBtn.getBoundingClientRect().width);
            if (w > maxW) maxW = w;
        }
        setAddButtonLabel(addBtn, prevTop, prevBottom);
        addBtn.hidden = prevHidden;
        addBtn.style.visibility = prevVis;
        addBtn.style.width = prevWidth;
        addBtn.style.flexDirection = prevDir;
        addBtn.style.flexWrap = prevWrap;
        if (opPanel) {
            opPanel.style.display = prevPanelDisplay;
            opPanel.style.visibility = prevPanelVis;
        }
    }
    if (document.documentElement) {
        document.documentElement.style.setProperty('--sidebar-width', maxW + 'px');
    }
    syncTabMarquees();
}

function renderTabs() {
    const container = $('side-tabs');
    container.replaceChildren();
    pages.forEach((page, index) => {
        const tab = document.createElement('div');
        tab.className = 'side-tab' + (index === currentPageIndex ? ' active' : '');
        tab.dataset.index = index;
        tab.tabIndex = 0;
        tab.draggable = pages.length > 1;
        tab.setAttribute('role', 'button');
        const del = document.createElement('span');
        del.className = 'delete-tab';
        del.textContent = '✕';
        del.draggable = false;
        del.title = t('deleteTabAria');
        del.setAttribute('aria-label', t('deleteTabAria'));
        const viewport = document.createElement('span');
        viewport.className = 'tab-title-viewport';
        const track = document.createElement('span');
        track.className = 'tab-title-track';
        const primary = document.createElement('span');
        primary.className = 'tab-title-primary';
        primary.textContent = page.title;
        const dup = document.createElement('span');
        dup.className = 'tab-title-dup';
        dup.setAttribute('aria-hidden', 'true');
        dup.textContent = page.title;
        track.append(primary, dup);
        viewport.appendChild(track);
        tab.append(del, viewport);
        container.appendChild(tab);
    });
    if (document.body) {
        document.body.classList.toggle('no-pages', pages.length === 0 || currentPageIndex === null);
    }
    container.hidden = currentPageIndex === null || pages.length === 0;
    updateLangSwitcher();
    syncSidebarWidth();
}

function reorderPages(fromIndex, toIndex) {
    if (!Number.isInteger(fromIndex) || !Number.isInteger(toIndex)) return false;
    if (fromIndex < 0 || fromIndex >= pages.length || toIndex < 0 || toIndex >= pages.length) return false;
    if (fromIndex === toIndex) return false;
    saveCurrentPageScroll();
    pagesMutatedAction = 'reorder';
    const [movedPage] = pages.splice(fromIndex, 1);
    pages.splice(toIndex, 0, movedPage);
    const [movedScroll] = pageScrolls.splice(fromIndex, 1);
    pageScrolls.splice(toIndex, 0, Number.isFinite(movedScroll) && movedScroll > 0 ? Math.round(movedScroll) : 0);
    if (currentPageIndex === fromIndex) {
        currentPageIndex = toIndex;
    } else if (currentPageIndex !== null) {
        if (fromIndex < currentPageIndex && toIndex >= currentPageIndex) currentPageIndex--;
        else if (fromIndex > currentPageIndex && toIndex <= currentPageIndex) currentPageIndex++;
    }
    if (currentPageIndex !== null) {
        lastPageIndex = currentPageIndex;
        saveLastPageIndex(currentPageIndex);
    }
    savePageScrolls();
    savePages();
    renderTabs();
    return true;
}

function showEmptyState() {
    cancelPendingScrollRestore();
    hideTooltip();
    currentPageIndex = null;
    saveLastPageIndex(null);
    $('textcontent').innerHTML = '';
    resetTimer();
    renderTabs();
    updateTimerVisibility();
    scrollToY(0);
}

function loadPage(index) {
    const page = pages[index];
    if (!page) { showEmptyState(); return; }
    saveCurrentPageScroll();
    cancelPendingScrollRestore();
    hideTooltip();
    currentPageIndex = index;
    lastPageIndex = index;
    saveLastPageIndex(index);
    const root = linkifyReferences(scaleDocUnits(sanitizeHtml(page.content)), bibleLang);
    $('textcontent').replaceChildren(...root.childNodes);
    renderTabs();
    updateTimerVisibility();
    applyScrollRestore(index, pageScrolls[index] || 0);
}

let pendingConfirmAction = null;

function closeConfirmDialog() {
    const dialog = $('confirmDialog');
    if (dialog) dialog.style.display = 'none';
    pendingConfirmAction = null;
}

function openConfirmDialog(message, onConfirm, opts) {
    const dialog = $('confirmDialog');
    const msgEl = $('confirm-message');
    const okBtn = $('confirmOkBtn');
    const cancelBtn = $('confirmCancelBtn');
    if (!dialog || !msgEl || !okBtn || !cancelBtn) return;
    msgEl.textContent = message;
    okBtn.textContent = (opts && opts.okText) || t('deleteBtn');
    okBtn.className = 'save-btn' + (opts && opts.danger ? ' danger-btn' : '');
    cancelBtn.textContent = t('cancelBtn');
    cancelBtn.hidden = !!(opts && opts.alertOnly);
    pendingConfirmAction = onConfirm || null;
    dialog.style.display = 'flex';
    if (opts && opts.alertOnly) okBtn.focus();
    else cancelBtn.focus();
}

function showNoticeDialog(message) {
    openConfirmDialog(message, null, { okText: t('okBtn'), alertOnly: true });
}

function performDeletePage(index) {
    if (!pages[index]) return;
    pagesMutatedAction = 'delete';
    pages.splice(index, 1);
    pageScrolls.splice(index, 1);
    const saveRes = savePages();
    if (!saveRes) {
        showNoticeDialog(t('deleteSaveFail'));
    } else if (saveRes === 'pending') {
        pagesPersistPromise.then((ok) => {
            if (!ok) showNoticeDialog(t('deleteSaveFail'));
        });
    }
    savePageScrolls();
    if (pages.length === 0) showEmptyState();
    else if (index === currentPageIndex) {
        currentPageIndex = null;
        loadPage(Math.min(index, pages.length - 1));
    } else {
        if (index < currentPageIndex) {
            currentPageIndex--;
            lastPageIndex = currentPageIndex;
            saveLastPageIndex(currentPageIndex);
        }
        renderTabs();
    }
}

function deletePage(index) {
    const page = pages[index];
    if (!page) return;
    openConfirmDialog(
        t('deleteConfirm', page.title),
        () => performDeletePage(index),
        { okText: t('deleteBtn'), danger: true }
    );
}

/* ---------- Діалог додавання ---------- */
function updateAddSaveState() {
    const area = $('inputArea');
    const save = $('saveBtn');
    if (!save) return;
    save.disabled = !(area && hasVisibleText(area));
}

function openAddDialog() {
    setFileStatus('');
    $('addDialog').style.display = 'flex';
    $('pageTitle').value = '';
    $('inputArea').innerHTML = '';
    updateAddSaveState();
    $('pageTitle').focus();
    preloadOfflineFileSupport();
}

function safeReloadWhenIdle() {
    if (!pendingSwReload) return;
    const addDlg = $('addDialog');
    if (addDlg && addDlg.style.display === 'flex') return;
    pendingSwReload = false;
    Promise.resolve(pagesPersistPromise).finally(() => {
        window.location.reload();
    });
}

function closeAddDialog() {
    $('addDialog').style.display = 'none';
    safeReloadWhenIdle();
}

function saveNewPage() {
    const clean = sanitizeHtml($('inputArea').innerHTML);
    if (!hasVisibleText(clean)) return; // порожній текст не зберігаємо
    const title = $('pageTitle').value.trim().slice(0, 60) || t('defaultLesson', pages.length + 1);
    saveCurrentPageScroll();
    pagesMutatedAction = 'add';
    const newEntry = { title, content: clean.innerHTML };
    pages.push(newEntry);
    pageScrolls.push(0);
    const saveRes = savePages();
    if (!saveRes) {
        pages.pop();
        pageScrolls.pop();
        showNoticeDialog(t('saveQuotaFail'));
        return;
    }
    if (saveRes === 'pending') {
        const saveBtn = $('saveBtn');
        if (saveBtn) saveBtn.disabled = true;
        pagesPersistPromise.then((ok) => {
            if (!ok) {
                const idx = pages.lastIndexOf(newEntry);
                if (idx !== -1) {
                    pages.splice(idx, 1);
                    pageScrolls.splice(idx, 1);
                    if (pages.length === 0) showEmptyState();
                    else loadPage(Math.min(idx, pages.length - 1));
                }
                if (saveBtn) updateAddSaveState();
                showNoticeDialog(t('saveQuotaFail'));
                return;
            }
            savePageScrolls();
            closeAddDialog();
            const idx = pages.lastIndexOf(newEntry);
            loadPage(idx !== -1 ? idx : pages.length - 1);
        });
        return;
    }
    savePageScrolls();
    closeAddDialog();
    loadPage(pages.length - 1);
}

/* ---------- Завантаження файлу в діалозі (Word .docx, PDF, TXT) ---------- */
const OFFLINE_VENDOR_SCRIPTS = [
    'vendor/fflate.min.js',
    'vendor/pdf.min.js',
    'vendor/pdf.worker.min.js'
];
let offlinePreloadPromise = null;

function preloadOfflineFileSupport() {
    if (offlinePreloadPromise) return offlinePreloadPromise;
    if (typeof window.caches === 'undefined' || typeof caches.open !== 'function' || typeof fetch !== 'function') return Promise.resolve();
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return Promise.resolve();
    offlinePreloadPromise = (async () => {
        try {
            const dataCache = await caches.open('bible-data-v1');
            const opts = { ignoreSearch: true, ignoreVary: true };
            await Promise.all(OFFLINE_VENDOR_SCRIPTS.map(async (asset) => {
                const normalized = './' + asset.replace(/^\.?\//, '');
                const hit = (await caches.match(asset, opts)) ||
                    (await caches.match(normalized, opts));
                const hitCt = (hit && hit.headers && typeof hit.headers.get === 'function' ? hit.headers.get('content-type') : '') || '';
                if (hit && hit.ok && !hit.redirected && !hitCt.toLowerCase().includes('text/html')) return;
                const resp = await fetch(normalized);
                const ct = (resp && resp.headers && typeof resp.headers.get === 'function' ? resp.headers.get('content-type') : '') || '';
                if (resp && resp.ok && !ct.toLowerCase().includes('text/html')) {
                    await dataCache.put(normalized, typeof resp.clone === 'function' ? resp.clone() : resp);
                }
            }));
        } catch (_) {
            offlinePreloadPromise = null;
        }
    })();
    return offlinePreloadPromise;
}

const scriptLoads = {};
async function loadScriptFromCache(src) {
    if (typeof window.caches === 'undefined' || typeof caches.match !== 'function') return false;
    const normalized = src.replace(/^\.?\//, '');
    const opts = { ignoreSearch: true, ignoreVary: true };
    const cached = (await caches.match(src, opts)) ||
        (await caches.match('./' + normalized, opts));
    if (!cached) return false;
    const ct = (cached.headers && typeof cached.headers.get === 'function' ? cached.headers.get('content-type') : '') || '';
    if (ct.toLowerCase().includes('text/html')) return false;
    const code = await cached.text();
    if (!code) return false;
    if (window.URL && typeof window.URL.createObjectURL === 'function' && typeof Blob !== 'undefined') {
        const blobUrl = window.URL.createObjectURL(new Blob([code], { type: 'application/javascript' }));
        try {
            await new Promise((resolve, reject) => {
                const el = document.createElement('script');
                el.src = blobUrl;
                el.onload = resolve;
                el.onerror = () => reject(new Error('Не вдалося завантажити ' + src));
                document.head.appendChild(el);
            });
            return true;
        } finally {
            if (typeof window.URL.revokeObjectURL === 'function') window.URL.revokeObjectURL(blobUrl);
        }
    }
    return false;
}

function loadScriptOnce(src) {
    if (src === 'importFile.js' && window.BibleImport) return Promise.resolve();
    if (!scriptLoads[src]) {
        scriptLoads[src] = new Promise((resolve, reject) => {
            const el = document.createElement('script');
            el.src = src;
            el.onload = resolve;
            el.onerror = async () => {
                try {
                    if (await loadScriptFromCache(src)) { resolve(); return; }
                } catch (_) { /* ignore cache fallback error */ }
                delete scriptLoads[src];
                const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
                reject(new Error(offline ? t('fileOfflineUnavailable') : ('Не вдалося завантажити ' + src)));
            };
            document.head.appendChild(el);
        });
    }
    return scriptLoads[src];
}

function setFileStatus(text, kind) {
    const el = $('fileStatus');
    if (!el) return;
    el.textContent = text || '';
    el.hidden = !text;
    el.className = 'file-import-hint' + (kind ? ' ' + kind : '');
}

function setupFileImport() {
    const area = $('inputArea');
    const header = area && area.parentNode ? area.parentNode.querySelector('.modal-header-container') : null;
    if (!area || !header || $('importFileBtn')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'importFileBtn';
    btn.className = 'file-import-btn';
    btn.textContent = t('uploadBtn');
    btn.title = t('fileHint');
    const status = document.createElement('div');
    status.id = 'fileStatus';
    status.className = 'file-import-hint';
    status.hidden = true;
    const input = document.createElement('input');
    input.type = 'file';
    input.id = 'fileInput';
    input.hidden = true;
    input.accept = '.docx,.pdf,.txt,.doc,.gdoc,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/pdf,text/plain';
    header.insertBefore(btn, header.firstChild);
    header.appendChild(input);
    area.parentNode.insertBefore(status, area);

    btn.addEventListener('click', () => input.click());
    input.addEventListener('change', async () => {
        const file = input.files && input.files[0];
        input.value = '';
        if (!file) return;
        btn.disabled = true;
        setFileStatus(t('fileLoading'));
        try {
            await loadScriptOnce('importFile.js');
            const result = await window.BibleImport.fileToHtml(file, (n, total) => setFileStatus(t('pdfProgress', n, total)));
            const clean = sanitizeHtml(result.html);
            if (!hasVisibleText(clean)) throw new Error(t('fileEmptyError'));
            area.replaceChildren(...clean.childNodes);
            area.scrollTop = 0;
            updateAddSaveState();
            const title = $('pageTitle');
            if (title && !title.value.trim()) title.value = result.title.slice(0, 60);
            setFileStatus(t('fileReady', file.name), 'ok');
        } catch (e) {
            setFileStatus(e && e.message ? e.message : t('fileGenericError'), 'error');
        } finally {
            btn.disabled = false;
        }
    });
}

/* ---------- Таймер (рахує за реальним часом, а не за кількістю тиків) ---------- */
const timer = { running: false, base: 0, startedAt: 0, interval: null };

function timerElapsedMs() {
    return timer.base + (timer.running ? Date.now() - timer.startedAt : 0);
}

/* Смуга прогресу вгорі екрана: заповнюється разом із таймером за запланований час.
   Запускається, зупиняється й скидається разом із таймером. Тривалість змінюється кліком по смузі
   або по цифрах таймера (зберігається в пам'яті пристрою). */
const PLANNED_MINUTES_KEY = 'bible_timer_minutes';
const DEFAULT_PLANNED_MINUTES = 30;

function plannedMinutes() {
    try {
        const v = parseFloat(localStorage.getItem(PLANNED_MINUTES_KEY));
        if (v >= PLANNED_MIN && v <= PLANNED_MAX) return v;
    } catch (e) { /* ignore */ }
    return DEFAULT_PLANNED_MINUTES;
}

function updateProgress(elapsedMs) {
    const bar = $('timer-progress');
    if (!bar) return;
    const totalMs = plannedMinutes() * 60000;
    bar.firstChild.style.width = Math.min(100, elapsedMs / totalMs * 100) + '%';
    bar.classList.toggle('overtime', elapsedMs > totalMs);
    bar.setAttribute('aria-valuemax', Math.round(totalMs / 1000));
    bar.setAttribute('aria-valuenow', Math.min(Math.round(elapsedMs / 1000), Math.round(totalMs / 1000)));
}

const PLANNED_MIN = 0.5;   // найменша тривалість, хв
const PLANNED_MAX = 1440;  // найбільша тривалість, хв (доба)
const PLANNED_PRESETS = [30, 40, 50, 60];

function formatMinutes(m) {
    return (Number.isInteger(m) ? String(m) : String(+m.toFixed(1))) + ' ' + t('minUnit');
}

function refreshLimitLabel() {
    const btn = $('timer-limit-btn');
    if (btn) btn.textContent = t('sessionPrefix') + formatMinutes(plannedMinutes());
    syncSidebarWidth();
}

function isTimerLimitInputReady(val) {
    return /^\s*\d+(?:[.,]\d+)?\s*$/.test(String(val || ''));
}

function updateLimitSaveState() {
    const input = $('timer-limit-input');
    const save = $('timer-limit-save');
    if (!save) return;
    save.disabled = !(input && isTimerLimitInputReady(input.value));
}

// Зберігає тривалість смуги (у хвилинах). Повертає false, якщо значення некоректне.
function setPlannedMinutes(n) {
    if (!(n >= PLANNED_MIN && n <= PLANNED_MAX)) return false;
    try { localStorage.setItem(PLANNED_MINUTES_KEY, String(n)); } catch (e) { /* ignore */ }
    const input = $('timer-limit-input');
    if (input) {
        input.classList.remove('invalid');
        input.value = '';
    }
    updateLimitSaveState();
    refreshLimitLabel();
    updateTimerDisplay();
    return true;
}

function saveLimitFromInput() {
    const input = $('timer-limit-input');
    if (!input || !isTimerLimitInputReady(input.value)) {
        updateLimitSaveState();
        return false;
    }
    const n = parseFloat(String(input.value).replace(',', '.'));
    if (!setPlannedMinutes(n)) {
        input.classList.add('invalid');
        input.focus();
        return false;
    }
    input.blur();
    return true;
}

function isOpMenuOpen() {
    return !!(document.body && document.body.classList.contains('op-menu-open'));
}

function openOpMenu() {
    closeLangMenu();
    if (document.body) document.body.classList.add('op-menu-open');
    const btn = $('op-menu-btn');
    if (btn) btn.setAttribute('aria-expanded', 'true');
    syncSidebarWidth();
}

function closeOpMenu() {
    if (document.body) document.body.classList.remove('op-menu-open');
    const btn = $('op-menu-btn');
    if (btn) btn.setAttribute('aria-expanded', 'false');
}

function toggleOpMenu() {
    if (isOpMenuOpen()) closeOpMenu();
    else openOpMenu();
}

function loadTimerPinned() {
    try {
        return localStorage.getItem(TIMER_PIN_STORAGE_KEY) === '1';
    } catch (e) {
        return false;
    }
}

function applyTimerPinned(pinned, opts) {
    const next = !!pinned;
    if (!opts || !opts.skipSave) {
        try { localStorage.setItem(TIMER_PIN_STORAGE_KEY, next ? '1' : '0'); } catch (e) { /* ignore */ }
    }
    if (document.body) document.body.classList.toggle('timer-pinned', next);
    const cb = $('timer-pin-checkbox');
    if (cb) cb.checked = next;
}

function setupTimerProgress() {
    if ($('timer-progress')) return;
    // смуга
    const bar = document.createElement('div');
    bar.id = 'timer-progress';
    bar.className = 'timer-progress';
    bar.hidden = false;
    bar.setAttribute('role', 'progressbar');
    bar.setAttribute('aria-label', t('progressAria'));
    bar.setAttribute('aria-valuemin', '0');
    const fill = document.createElement('div');
    fill.className = 'timer-progress-fill';
    bar.appendChild(fill);
    document.body.appendChild(bar);

    // кнопка «сесія» у верхній панелі керує стартом/паузою (клік) і скиданням (подвійний клік)
    let limitBtn = $('timer-limit-btn');
    if (!limitBtn) {
        limitBtn = document.createElement('button');
        limitBtn.type = 'button';
        limitBtn.id = 'timer-limit-btn';
        limitBtn.className = 'timer-limit-btn';
        limitBtn.hidden = false;
        limitBtn.title = t('limitBtnTitle');
        document.body.appendChild(limitBtn);
    }

    // панель вибору ліміту часу всередині операційного меню під кнопкою «сесія»
    let pop = $('timer-limit-pop');
    if (!pop) {
        pop = document.createElement('div');
        pop.id = 'timer-limit-pop';
        pop.className = 'timer-limit-pop';
        pop.setAttribute('role', 'group');
        pop.setAttribute('aria-label', t('limitPopAria'));
        document.body.appendChild(pop);
    }
    pop.hidden = false;

    const presets = document.createElement('div');
    presets.className = 'timer-limit-presets';
    for (const m of PLANNED_PRESETS) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'timer-limit-preset';
        b.dataset.minutes = String(m);
        b.textContent = String(m);
        presets.appendChild(b);
    }
    const row = document.createElement('div');
    row.className = 'timer-limit-row';
    const input = document.createElement('input');
    input.id = 'timer-limit-input';
    input.setAttribute('aria-label', t('limitPopAria'));
    // текстове поле з числовою клавіатурою: приймає і «7,5», і «7.5» (type=number у деяких браузерах не приймає кому)
    input.type = 'text';
    input.inputMode = 'decimal';
    input.autocomplete = 'off';
    input.maxLength = 7;
    input.value = '';
    input.placeholder = '25';
    const save = document.createElement('button');
    save.type = 'button';
    save.id = 'timer-limit-save';
    save.className = 'timer-limit-save';
    save.textContent = t('limitSaveBtn');
    save.disabled = true;
    row.append(input, save);
    pop.replaceChildren(presets, row);
    refreshLimitLabel();

    limitBtn.addEventListener('click', (e) => {
        if (e && e.detail >= 2) return;
        toggleTimer();
    });
    limitBtn.addEventListener('dblclick', (e) => {
        if (e) e.preventDefault();
        flashButton(limitBtn);
        resetTimer();
    });
    save.addEventListener('click', saveLimitFromInput);
    input.addEventListener('input', () => {
        input.classList.remove('invalid');
        updateLimitSaveState();
    });
    input.addEventListener('touchend', () => {
        if (document.activeElement !== input) input.focus();
    });
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); saveLimitFromInput(); }
    });
    presets.addEventListener('click', (e) => {
        const b = e.target.closest('.timer-limit-preset');
        if (b) setPlannedMinutes(+b.dataset.minutes);
    });
}

// Коротке затемнення кнопки під час натискання (повертається до свого кольору)
function flashButton(el) {
    if (!el) return;
    el.classList.add('pressed');
    setTimeout(() => el.classList.remove('pressed'), 220);
}

function syncTimerUi() {
    const ms = timerElapsedMs();
    const totalMs = plannedMinutes() * 60000;
    const remainingMs = totalMs - ms;
    const overtime = remainingMs < 0;
    const total = overtime
        ? Math.floor(Math.abs(remainingMs) / 1000)
        : Math.ceil(remainingMs / 1000);
    const mm = String(Math.floor(total / 60)).padStart(2, '0');
    const ss = String(total % 60).padStart(2, '0');
    const prefix = overtime && total > 0 ? '-' : '';
    const el = $('timer-display');
    if (el) {
        el.textContent = `${prefix}${mm}:${ss}`;
        el.classList.toggle('overtime', overtime);
    }
    const toggleBtn = $('timer-toggle');
    if (toggleBtn) {
        toggleBtn.textContent = timer.running ? t('timerStop') : t('timerStart');
        toggleBtn.title = timer.running ? t('timerStopTitle') : t('timerStartTitle');
        toggleBtn.className = timer.running ? 'timer-btn stop' : 'timer-btn start';
    }
    const resetBtn = $('resetTimerBtn');
    if (resetBtn) {
        const title = t('resetTimerTitle');
        resetBtn.title = title;
        resetBtn.setAttribute('aria-label', title);
    }
    const limitBtn = $('timer-limit-btn');
    if (limitBtn) limitBtn.classList.toggle('active', timer.running || timer.base > 0);
    refreshLimitLabel();
    updateProgress(ms);
}

function updateTimerDisplay() {
    syncTimerUi();
}

function toggleTimer() {
    if (timer.running) {
        timer.base = timerElapsedMs();
        timer.running = false;
        clearInterval(timer.interval);
        timer.interval = null;
    } else {
        timer.startedAt = Date.now();
        timer.running = true;
        if (timer.interval) clearInterval(timer.interval);
        timer.interval = setInterval(syncTimerUi, 250);
    }
    syncTimerUi();
}

function resetTimer() {
    timer.running = false;
    timer.base = 0;
    clearInterval(timer.interval);
    timer.interval = null;
    syncTimerUi();
}

// Панель кнопок і таймер видно згідно зі станом операційного меню, а «Сесія», операційне меню, смуга прогресу й «Меню» видно завжди
function updateTimerVisibility() {
    const box = $('pwa-timer');
    if (box) box.hidden = false;
    const bar = $('timer-progress');
    if (bar) bar.hidden = false;
    const limitBtn = $('timer-limit-btn');
    if (limitBtn) limitBtn.hidden = false;
    const opMenuBtn = $('op-menu-btn');
    if (opMenuBtn) opMenuBtn.hidden = false;
    const addBtn = $('add-tab-btn');
    if (addBtn) addBtn.hidden = false;
    const menuBtn = $('menu-btn');
    if (menuBtn) menuBtn.hidden = false;
}

/* ---------- Збереження позиції прокрутки (кнопки не ховаються при гортанні) ---------- */
function setupScrollSaving() {
    let waiting = false;
    const cancelOnUserInput = () => {
        if (pendingRestoreScroll) cancelPendingScrollRestore();
    };
    ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach((evt) => {
        window.addEventListener(evt, cancelOnUserInput, { passive: true });
    });
    const update = () => {
        waiting = false;
        if (pendingRestoreScroll) return;
        const y = getScrollY();
        if (currentPageIndex !== null && pages[currentPageIndex]) {
            pageScrolls[currentPageIndex] = y;
            scheduleSavePageScrolls();
        }
    };
    window.addEventListener('scroll', () => {
        if (!waiting) {
            waiting = true;
            if (typeof requestAnimationFrame === 'function') requestAnimationFrame(update);
            else update();
        }
    }, { passive: true });
    window.addEventListener('resize', () => {
        syncSidebarWidth();
    });
}

/* ---------- Версія, service worker ---------- */
const APP_VERSION = '1.12.287';

function parseVersionText(str) {
    if (!str) return '';
    const s = String(str);
    const cacheMatch = s.match(/bible-app-v?(\d+\.\d+(?:\.\d+)?)/);
    if (cacheMatch) return cacheMatch[1];
    const verMatch = s.match(/\bv?(\d+\.\d+(?:\.\d+)?)\b/);
    return verMatch ? verMatch[1] : '';
}

async function displayVersion() {
    const el = $('app-version');
    if (!el) return;
    try {
        let text = '';
        let appKeys = [];
        if (window.caches && typeof caches.open === 'function' && typeof caches.keys === 'function') {
            const keys = await caches.keys();
            appKeys = keys.filter(k => k.startsWith('bible-app-')).reverse();
            for (const appKey of appKeys) {
                const c = await caches.open(appKey);
                const cached = (await c.match('./sw.js', { ignoreSearch: true, ignoreVary: true })) ||
                    (await c.match('sw.js', { ignoreSearch: true, ignoreVary: true }));
                if (cached) {
                    text = await cached.text();
                    if (text) break;
                }
            }
        }
        if (!text && window.caches && typeof caches.match === 'function') {
            const cached = (await caches.match('./sw.js', { ignoreSearch: true, ignoreVary: true })) ||
                (await caches.match('sw.js', { ignoreSearch: true, ignoreVary: true }));
            if (cached) text = await cached.text();
        }
        if (!text && appKeys.length) {
            const keyVer = parseVersionText(appKeys[0]);
            if (keyVer) {
                el.textContent = keyVer;
                return;
            }
        }
        if (!text && typeof fetch === 'function' && (typeof navigator === 'undefined' || navigator.onLine !== false)) {
            const response = await fetch('sw.js', { cache: 'no-cache' });
            if (response && response.ok) text = await response.text();
        }
        el.textContent = parseVersionText(text) || APP_VERSION;
    } catch (e) {
        el.textContent = APP_VERSION;
    }
}

async function resetAppCache() {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        showNoticeDialog(t('offlineUpdateError'));
        return;
    }
    try {
        const probe = await fetch('sw.js?_=' + Date.now(), { cache: 'no-store' });
        if (!probe || !probe.ok) throw new Error('HTTP ' + (probe && probe.status));
    } catch (_) {
        showNoticeDialog(t('offlineUpdateError'));
        return;
    }
    const tasks = [];
    if (navigator.serviceWorker && typeof navigator.serviceWorker.getRegistrations === 'function') {
        tasks.push(navigator.serviceWorker.getRegistrations()
            .then(regs => Promise.all(regs.map(r => r.unregister())))
            .catch(() => {}));
    }
    if (window.caches && typeof caches.keys === 'function') {
        tasks.push(caches.keys().then(keys => Promise.all(keys
            .filter(k => k.startsWith('bible-app-'))
            .map(k => caches.delete(k))))
            .catch(() => {}));
    }
    await Promise.all(tasks);
    if (typeof fetch === 'function') {
        const shellUrls = ['./', 'index.html', 'style.css', 'textPage.js', 'importFile.js', 'manifest.webmanifest', 'sw.js'];
        await Promise.allSettled(shellUrls.map(u => fetch(u, { cache: 'reload' })));
    }
    window.location.reload();
}

/* ---------- Встановлення PWA ---------- */
let deferredInstallPrompt = null;
let appInstalledSession = false;

function isStandaloneMode() {
    return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
        window.navigator.standalone === true;
}

function isIOSDevice() {
    const ua = window.navigator.userAgent || '';
    const isAppleMobile = /iPad|iPhone|iPod/.test(ua);
    const isIpadOS = window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1;
    return isAppleMobile || isIpadOS;
}

function updateInstallButton() {
    const installed = isStandaloneMode() || appInstalledSession;
    const isSafari = /^((?!chrome|android).)*safari/i.test(window.navigator.userAgent || '');
    const promptVisible = !installed && !!(deferredInstallPrompt || (isIOSDevice() && isSafari));
    const btn = $('install-app-btn');
    if (btn) btn.hidden = !promptVisible;
    const aboutBtn = $('about-install-btn');
    if (aboutBtn) {
        aboutBtn.hidden = installed;
        if (aboutBtn.parentElement && aboutBtn.parentElement.classList.contains('about-install-buttons')) {
            aboutBtn.parentElement.hidden = installed;
        }
    }
    const menuInstallBtn = $('menu-install-btn');
    if (menuInstallBtn) menuInstallBtn.hidden = installed;
}

function openIosInstallDialog() {
    const dialog = $('iosInstallDialog');
    if (dialog) dialog.style.display = 'flex';
}

function closeIosInstallDialog() {
    const dialog = $('iosInstallDialog');
    if (dialog) dialog.style.display = 'none';
}

function openMenuDialog() {
    closeLangMenu();
    closeOpMenu();
    closeAbbrMenu();
    closeMenuLangList();
    closeFontMenu();
    const btn = $('menu-btn');
    if (btn) btn.setAttribute('aria-expanded', 'true');
    const dialog = $('menuDialog');
    if (dialog) dialog.style.display = 'flex';
}

function closeMenuDialog() {
    closeAbbrMenu();
    closeMenuLangList();
    closeFontMenu();
    const btn = $('menu-btn');
    if (btn) btn.setAttribute('aria-expanded', 'false');
    const dialog = $('menuDialog');
    if (dialog) dialog.style.display = 'none';
}

function openAboutDialog() {
    closeMenuDialog();
    closeLangMenu();
    const dialog = $('aboutDialog');
    if (dialog) dialog.style.display = 'flex';
}

function closeAboutDialog() {
    const dialog = $('aboutDialog');
    if (dialog) dialog.style.display = 'none';
}

function openHelpDialog() {
    closeMenuDialog();
    closeLangMenu();
    closeAboutDialog();
    const dialog = $('helpDialog');
    if (dialog) {
        const body = dialog.querySelector('.help-body');
        if (body) body.scrollTop = 0;
        dialog.style.display = 'flex';
    }
}

function closeHelpDialog() {
    const dialog = $('helpDialog');
    if (dialog) dialog.style.display = 'none';
}

let abbrDialogLang = DEFAULT_LANG;

function closeAbbrMenu() {
    const menu = $('abbr-menu');
    const toggleBtn = $('menu-abbr-toggle');
    if (menu) menu.hidden = true;
    if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'false');
}

function closeMenuLangList() {
    const list = $('menu-lang-list');
    const toggleBtn = $('menu-lang-toggle');
    if (list) list.hidden = true;
    if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'false');
}

function closeFontMenu() {
    const panel = $('menu-font-panel');
    const toggleBtn = $('menu-font-toggle');
    if (panel) panel.hidden = true;
    if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'false');
}

function toggleAbbrMenu() {
    const menu = $('abbr-menu');
    const toggleBtn = $('menu-abbr-toggle');
    if (!menu || !toggleBtn) return;
    const opening = menu.hidden;
    if (opening) {
        closeMenuLangList();
        closeFontMenu();
    }
    menu.hidden = !opening;
    toggleBtn.setAttribute('aria-expanded', opening ? 'true' : 'false');
}

function toggleMenuLangList() {
    const list = $('menu-lang-list');
    const toggleBtn = $('menu-lang-toggle');
    if (!list || !toggleBtn) return;
    const opening = list.hidden;
    if (opening) {
        closeAbbrMenu();
        closeFontMenu();
    }
    list.hidden = !opening;
    toggleBtn.setAttribute('aria-expanded', opening ? 'true' : 'false');
}

function toggleFontMenu() {
    const panel = $('menu-font-panel');
    const toggleBtn = $('menu-font-toggle');
    if (!panel || !toggleBtn) return;
    const opening = panel.hidden;
    if (opening) {
        closeAbbrMenu();
        closeMenuLangList();
    }
    panel.hidden = !opening;
    toggleBtn.setAttribute('aria-expanded', opening ? 'true' : 'false');
}

function loadScaleByKey(key) {
    try {
        const raw = Number(localStorage.getItem(key));
        if (Number.isFinite(raw) && raw >= FONT_SCALE_MIN && raw <= FONT_SCALE_MAX) {
            return Math.round(raw);
        }
    } catch (e) { /* ignore */ }
    return FONT_SCALE_DEFAULT;
}

function clampFontPercent(pct) {
    let val = Math.round(Number(pct));
    if (!Number.isFinite(val)) val = FONT_SCALE_DEFAULT;
    return Math.min(FONT_SCALE_MAX, Math.max(FONT_SCALE_MIN, val));
}

function formatScaleRatio(val) {
    return (val / 100).toFixed(2).replace(/\.?0+$/, '');
}

function loadFontScale() {
    return loadScaleByKey(FONT_SCALE_STORAGE_KEY);
}

function loadLinkFontScale() {
    return loadScaleByKey(LINK_FONT_SCALE_STORAGE_KEY);
}

function applyFontScale(pct, opts) {
    const val = clampFontPercent(pct);
    currentFontScale = val;
    if (!opts || !opts.skipSave) {
        try { localStorage.setItem(FONT_SCALE_STORAGE_KEY, String(val)); } catch (e) { /* ignore */ }
    }
    const tc = $('textcontent');
    if (tc && tc.style) tc.style.setProperty('--font-scale', formatScaleRatio(val));
    const resetBtn = $('font-reset-btn');
    if (resetBtn) resetBtn.textContent = val + '%';
    const range = $('font-size-range');
    if (range) range.value = String(val);
    const decBtn = $('font-dec-btn');
    if (decBtn) decBtn.disabled = val <= FONT_SCALE_MIN;
    const incBtn = $('font-inc-btn');
    if (incBtn) incBtn.disabled = val >= FONT_SCALE_MAX;
}

function applyLinkFontScale(pct, opts) {
    const val = clampFontPercent(pct);
    currentLinkFontScale = val;
    if (!opts || !opts.skipSave) {
        try { localStorage.setItem(LINK_FONT_SCALE_STORAGE_KEY, String(val)); } catch (e) { /* ignore */ }
    }
    if (document.documentElement && document.documentElement.style) {
        document.documentElement.style.setProperty('--link-font-scale', formatScaleRatio(val));
    }
    const resetBtn = $('link-font-reset-btn');
    if (resetBtn) resetBtn.textContent = val + '%';
    const range = $('link-font-size-range');
    if (range) range.value = String(val);
    const decBtn = $('link-font-dec-btn');
    if (decBtn) decBtn.disabled = val <= FONT_SCALE_MIN;
    const incBtn = $('link-font-inc-btn');
    if (incBtn) incBtn.disabled = val >= FONT_SCALE_MAX;
}

function openAbbrDialog(lang) {
    abbrDialogLang = SUPPORTED_LANGS.includes(lang) ? lang : DEFAULT_LANG;
    closeLangMenu();
    closeMenuDialog();
    const dialog = $('abbrDialog');
    const titleEl = $('abbr-dialog-title');
    const listEl = $('abbr-list');
    const closeBtn = $('abbr-close');
    if (titleEl) titleEl.textContent = t('abbrDialogTitle', LANG_DISPLAY_NAMES[abbrDialogLang] || abbrDialogLang);
    if (closeBtn) closeBtn.textContent = t('iosInstallClose');
    if (listEl) {
        const frag = document.createDocumentFragment();
        for (const item of getBookAbbreviations(abbrDialogLang)) {
            const row = document.createElement('div');
            row.className = 'abbr-row';
            const bookEl = document.createElement('div');
            bookEl.className = 'abbr-book';
            bookEl.textContent = item.book;
            const aliasesEl = document.createElement('div');
            aliasesEl.className = 'abbr-aliases';
            aliasesEl.textContent = item.aliases.join(', ');
            row.append(bookEl, aliasesEl);
            frag.appendChild(row);
        }
        listEl.replaceChildren(frag);
        listEl.scrollTop = 0;
    }
    if (dialog) dialog.style.display = 'flex';
}

function closeAbbrDialog() {
    const dialog = $('abbrDialog');
    if (dialog) dialog.style.display = 'none';
}

async function handleInstallClick() {
    if (deferredInstallPrompt) {
        const promptEvent = deferredInstallPrompt;
        deferredInstallPrompt = null;
        try {
            await promptEvent.prompt();
            const choice = await promptEvent.userChoice;
            if (choice && choice.outcome === 'accepted') appInstalledSession = true;
        } catch (e) { /* ignore */ }
        updateInstallButton();
    } else if (isIOSDevice()) {
        openIosInstallDialog();
    } else {
        showNoticeDialog(t('aboutInstallHint'));
    }
}

function setupPwaInstall() {
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredInstallPrompt = e;
        updateInstallButton();
    });

    window.addEventListener('appinstalled', () => {
        appInstalledSession = true;
        deferredInstallPrompt = null;
        closeIosInstallDialog();
        updateInstallButton();
    });

    on('install-app-btn', 'click', handleInstallClick);
    on('ios-install-close', 'click', closeIosInstallDialog);
    const iosDialog = $('iosInstallDialog');
    if (iosDialog) {
        iosDialog.addEventListener('click', (e) => {
            if (e.target === iosDialog) closeIosInstallDialog();
        });
    }

    if (window.matchMedia) {
        const mql = window.matchMedia('(display-mode: standalone)');
        const onChange = () => updateInstallButton();
        if (mql.addEventListener) mql.addEventListener('change', onChange);
        else if (mql.addListener) mql.addListener(onChange);
    }

    updateInstallButton();
}

/* ---------- Локалізація інтерфейсу та біблійного тексту ---------- */
function closeLangMenu() {
    const menu = $('lang-menu');
    const curBtn = $('lang-current-btn');
    if (menu) menu.hidden = true;
    if (curBtn) curBtn.setAttribute('aria-expanded', 'false');
}

function toggleLangMenu() {
    const menu = $('lang-menu');
    const curBtn = $('lang-current-btn');
    if (!menu || !curBtn) return;
    const opening = menu.hidden;
    if (opening) {
        closeAbbrMenu();
    }
    menu.hidden = !opening;
    curBtn.setAttribute('aria-expanded', opening ? 'true' : 'false');
}

function updateLangSwitcher() {
    const switcher = $('lang-switcher');
    if (switcher) {
        switcher.setAttribute('aria-label', t('langLabel'));
        const curBtn = $('lang-current-btn');
        let activeShort = '';
        let activeFull = '';
        switcher.querySelectorAll('.lang-btn').forEach((btn) => {
            const active = btn.dataset.lang === bibleLang;
            btn.classList.toggle('active', active);
            btn.setAttribute('aria-pressed', active ? 'true' : 'false');
            btn.hidden = active;
            const full = btn.dataset.full || btn.textContent;
            btn.textContent = full;
            if (active) {
                activeFull = full;
                activeShort = btn.dataset.short || full;
            }
        });
        if (curBtn) {
            curBtn.dataset.lang = bibleLang;
            if (activeShort) curBtn.textContent = activeShort;
            if (activeFull) curBtn.setAttribute('aria-label', activeFull);
        }
    }
    const menuLangList = $('menu-lang-list');
    if (menuLangList) {
        menuLangList.querySelectorAll('.menu-lang-btn').forEach((btn) => {
            const active = btn.dataset.lang === currentLang;
            btn.classList.toggle('active', active);
            btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
    }
}

function applyBibleLanguage(lang, opts) {
    if (!SUPPORTED_LANGS.includes(lang)) lang = DEFAULT_LANG;
    bibleLang = lang;
    try { localStorage.setItem(BIBLE_LANG_STORAGE_KEY, lang); } catch (e) { /* ignore */ }
    loadBibleForLang(lang);
    updateLangSwitcher();
    if (currentPageIndex !== null && (!opts || !opts.skipPageReload)) {
        loadPage(currentPageIndex);
    }
}

const UI_TEXT_MAP = [
    ['app-version-label', 'versionLabel'],
    ['saveBtn', 'saveBtn'],
    ['cancelBtn', 'cancelBtn'],
    ['importFileBtn', 'uploadBtn'],
    ['timer-limit-save', 'limitSaveBtn'],
    ['install-app-btn', 'installBtn'],
    ['ios-install-title', 'iosInstallTitle'],
    ['ios-install-steps', 'iosInstallSteps'],
    ['ios-install-close', 'iosInstallClose'],
    ['menu-dialog-title', 'menuBtn'],
    ['menu-lang-toggle', 'menuLangBtn'],
    ['menu-font-toggle', 'menuFontBtn'],
    ['font-main-label', 'fontMainLabel'],
    ['font-link-label', 'fontLinkLabel'],
    ['menu-install-btn', 'menuInstallBtn'],
    ['about-btn', 'aboutBtn'],
    ['about-title', 'aboutTitle'],
    ['about-description', 'aboutDescription'],
    ['about-lang-title', 'aboutLangTitle'],
    ['about-lang-hint', 'aboutLangHint'],
    ['about-add-title', 'aboutAddTitle'],
    ['about-add-hint', 'aboutAddHint'],
    ['about-install-title', 'aboutInstallTitle'],
    ['about-install-hint', 'aboutInstallHint'],
    ['about-author', 'aboutAuthor'],
    ['about-install-btn', 'installBtn'],
    ['help-title', 'helpTitle'],
    ['help-back-btn', 'helpBackBtn'],
    ['help-features-title', 'helpFeaturesTitle'],
    ['help-features-hint', 'helpFeaturesHint'],
    ['help-limits-title', 'helpLimitsTitle'],
    ['help-limits-hint', 'helpLimitsHint'],
    ['abbr-close', 'iosInstallClose']
];

function syncUiText() {
    UI_TEXT_MAP.forEach(([id, key]) => {
        const el = $(id);
        if (el) el.textContent = t(key);
    });

    const curLangBtn = $('lang-current-btn');
    if (curLangBtn) curLangBtn.title = t('langBtnTitle');

    const addBtn = $('add-tab-btn');
    if (addBtn) {
        setAddButtonLabel(addBtn, t('addBtnTop'), t('addBtnBottom'));
        addBtn.setAttribute('aria-label', t('addBtnAria'));
        addBtn.title = t('addBtnTitle');
    }

    const pageTitle = $('pageTitle');
    if (pageTitle) pageTitle.placeholder = t('pageTitlePlaceholder');
    const inputArea = $('inputArea');
    if (inputArea) inputArea.setAttribute('placeholder', t('inputPlaceholder'));
    const importBtn = $('importFileBtn');
    if (importBtn) importBtn.title = t('fileHint');

    const bar = $('timer-progress');
    if (bar) bar.setAttribute('aria-label', t('progressAria'));
    const limitBtn = $('timer-limit-btn');
    if (limitBtn) limitBtn.title = t('limitBtnTitle');
    const pop = $('timer-limit-pop');
    if (pop) pop.setAttribute('aria-label', t('limitPopAria'));
    const opMenuBtn = $('op-menu-btn');
    if (opMenuBtn) {
        opMenuBtn.title = t('opMenuBtn');
        opMenuBtn.setAttribute('aria-label', t('opMenuBtn'));
    }

    const pinLabel = $('timer-pin-label');
    if (pinLabel) {
        const pinTop = pinLabel.querySelector('.timer-pin-top');
        const pinBottom = pinLabel.querySelector('.timer-pin-bottom');
        if (pinTop) {
            pinTop.textContent = t('timerPinTop') || t('timerPinText');
            if (pinBottom) pinBottom.textContent = t('timerPinBottom') || '';
        } else {
            pinLabel.textContent = t('timerPinText') || t('timerPinTop');
        }
    }
    const pinCheckbox = $('timer-pin-checkbox');
    if (pinCheckbox) pinCheckbox.setAttribute('aria-label', t('timerPinAria') || t('timerPinText') || t('timerPinTop'));

    const menuBtn = $('menu-btn');
    if (menuBtn) {
        menuBtn.textContent = '☰';
        menuBtn.setAttribute('aria-label', t('menuBtn'));
        menuBtn.title = t('menuBtnTitle');
    }
    const menuAbbrToggle = $('menu-abbr-toggle');
    if (menuAbbrToggle) {
        menuAbbrToggle.textContent = t('abbrBtn');
        menuAbbrToggle.title = t('abbrBtnTitle');
    }

    const fontPairs = [
        ['font-dec-btn', 'fontMainLabel', 'fontDecTitle'],
        ['font-inc-btn', 'fontMainLabel', 'fontIncTitle'],
        ['link-font-dec-btn', 'fontLinkLabel', 'fontDecTitle'],
        ['link-font-inc-btn', 'fontLinkLabel', 'fontIncTitle']
    ];
    fontPairs.forEach(([id, labelKey, titleKey]) => {
        const el = $(id);
        if (el) {
            el.title = t(titleKey);
            el.setAttribute('aria-label', `${t(labelKey)}: ${t(titleKey)}`);
        }
    });
    const fontResetBtn = $('font-reset-btn');
    if (fontResetBtn) fontResetBtn.title = t('fontResetTitle');
    const fontSizeRange = $('font-size-range');
    if (fontSizeRange) fontSizeRange.setAttribute('aria-label', t('fontMainLabel'));
    const linkFontResetBtn = $('link-font-reset-btn');
    if (linkFontResetBtn) linkFontResetBtn.title = t('fontResetTitle');
    const linkFontSizeRange = $('link-font-size-range');
    if (linkFontSizeRange) linkFontSizeRange.setAttribute('aria-label', t('fontLinkLabel'));

    const aboutUpdateText = $('about-update-text');
    if (aboutUpdateText) aboutUpdateText.textContent = t('aboutUpdateBtn');
    else if ($('about-update-btn')) $('about-update-btn').textContent = t('aboutUpdateBtn');

    const aboutHelpText = $('about-help-text');
    if (aboutHelpText) aboutHelpText.textContent = t('aboutHelpBtn');
    else if ($('about-help-btn')) $('about-help-btn').textContent = t('aboutHelpBtn');

    if ($('about-x-btn')) $('about-x-btn').setAttribute('aria-label', t('iosInstallClose'));
    if ($('help-x-btn')) $('help-x-btn').setAttribute('aria-label', t('iosInstallClose'));

    const abbrDialog = $('abbrDialog');
    if (abbrDialog && abbrDialog.style.display === 'flex') {
        const abbrTitle = $('abbr-dialog-title');
        if (abbrTitle) abbrTitle.textContent = t('abbrDialogTitle', LANG_DISPLAY_NAMES[abbrDialogLang] || abbrDialogLang);
    }
}

function syncUiState(opts) {
    updateLangSwitcher();
    syncUiText();
    syncTimerUi();
    updateTimerVisibility();

    if (currentPageIndex === null && $('textcontent')) {
        $('textcontent').innerHTML = '';
    } else if (currentPageIndex !== null && (!opts || !opts.skipPageReload)) {
        loadPage(currentPageIndex);
    }
    if ($('side-tabs') && pages.length) {
        renderTabs();
    } else {
        syncSidebarWidth();
    }
}

function applyLanguage(lang, opts) {
    if (!SUPPORTED_LANGS.includes(lang)) lang = DEFAULT_LANG;
    currentLang = lang;
    if (!opts || !opts.skipSave) {
        try { localStorage.setItem(LANG_STORAGE_KEY, lang); } catch (e) { /* ignore */ }
    }
    if (document.documentElement) document.documentElement.lang = lang;

    if (!hasCustomBibleLang()) {
        bibleLang = lang;
        loadBibleForLang(lang);
    }
    syncUiState(opts);
}

/* ---------- Ініціалізація ---------- */
function init() {
    defaultContentHtml = '';
    currentLang = loadLang();
    bibleLang = loadBibleLang();
    pages = loadPages();
    pageScrolls = loadPageScrolls(pages.length);

    setupEventListeners($('textcontent'));

    const langSwitcher = $('lang-switcher');
    if (langSwitcher) {
        langSwitcher.addEventListener('click', (e) => {
            if (e.target.closest('#lang-current-btn')) {
                toggleLangMenu();
                return;
            }
            const btn = e.target.closest('.lang-btn');
            if (btn && btn.dataset.lang) {
                applyBibleLanguage(btn.dataset.lang);
                closeLangMenu();
            }
        });
        document.addEventListener('click', (e) => {
            const menu = $('lang-menu');
            if (menu && !menu.hidden && !e.target.closest('#lang-switcher')) closeLangMenu();
        });
    }

    on('op-menu-btn', 'click', toggleOpMenu);
    document.addEventListener('click', (e) => {
        if (isOpMenuOpen() && !e.target.closest('#op-menu-panel, #op-top-bar')) closeOpMenu();
    });
    on('timer-pin-checkbox', 'change', (e) => applyTimerPinned(e.target.checked));
    on('add-tab-btn', 'click', openAddDialog);
    on('menu-btn', 'click', openMenuDialog);
    const menuDialog = $('menuDialog');
    if (menuDialog) {
        menuDialog.addEventListener('click', (e) => {
            if (e.target === menuDialog) closeMenuDialog();
        });
    }
    on('menu-lang-toggle', 'click', toggleMenuLangList);
    const menuLangList = $('menu-lang-list');
    if (menuLangList) {
        menuLangList.addEventListener('click', (e) => {
            const btn = e.target.closest('.menu-lang-btn');
            if (btn && btn.dataset.lang) {
                applyLanguage(btn.dataset.lang);
                closeMenuLangList();
            }
        });
    }
    on('menu-font-toggle', 'click', toggleFontMenu);
    on('font-dec-btn', 'click', () => applyFontScale(currentFontScale - FONT_SCALE_STEP));
    on('font-inc-btn', 'click', () => applyFontScale(currentFontScale + FONT_SCALE_STEP));
    on('font-reset-btn', 'click', () => applyFontScale(FONT_SCALE_DEFAULT));
    const fontRange = $('font-size-range');
    if (fontRange) {
        fontRange.addEventListener('input', () => applyFontScale(fontRange.value));
        fontRange.addEventListener('change', () => applyFontScale(fontRange.value));
    }
    on('link-font-dec-btn', 'click', () => applyLinkFontScale(currentLinkFontScale - FONT_SCALE_STEP));
    on('link-font-inc-btn', 'click', () => applyLinkFontScale(currentLinkFontScale + FONT_SCALE_STEP));
    on('link-font-reset-btn', 'click', () => applyLinkFontScale(FONT_SCALE_DEFAULT));
    const linkFontRange = $('link-font-size-range');
    if (linkFontRange) {
        linkFontRange.addEventListener('input', () => applyLinkFontScale(linkFontRange.value));
        linkFontRange.addEventListener('change', () => applyLinkFontScale(linkFontRange.value));
    }
    on('menu-abbr-toggle', 'click', toggleAbbrMenu);
    const abbrMenu = $('abbr-menu');
    if (abbrMenu) {
        abbrMenu.addEventListener('click', (e) => {
            const btn = e.target.closest('.abbr-lang-btn');
            if (btn && btn.dataset.lang) {
                openAbbrDialog(btn.dataset.lang);
            }
        });
    }
    on('menu-install-btn', 'click', () => { closeMenuDialog(); openAboutDialog(); });
    on('about-btn', 'click', openAboutDialog);
    on('about-help-btn', 'click', openHelpDialog);
    on('about-install-btn', 'click', handleInstallClick);
    on('about-update-btn', 'click', () => { closeAboutDialog(); resetAppCache(); });
    on('about-x-btn', 'click', closeAboutDialog);
    const aboutDialog = $('aboutDialog');
    if (aboutDialog) {
        aboutDialog.addEventListener('click', (e) => {
            if (e.target === aboutDialog) closeAboutDialog();
        });
    }
    on('help-x-btn', 'click', closeHelpDialog);
    on('help-back-btn', 'click', () => { closeHelpDialog(); openAboutDialog(); });
    const helpDialog = $('helpDialog');
    if (helpDialog) {
        helpDialog.addEventListener('click', (e) => {
            if (e.target === helpDialog) closeHelpDialog();
        });
    }
    on('abbr-close', 'click', closeAbbrDialog);
    const abbrDialogEl = $('abbrDialog');
    if (abbrDialogEl) {
        abbrDialogEl.addEventListener('click', (e) => {
            if (e.target === abbrDialogEl) closeAbbrDialog();
        });
    }

    on('saveBtn', 'click', saveNewPage);
    on('cancelBtn', 'click', closeAddDialog);
    on('confirmOkBtn', 'click', () => {
        const action = pendingConfirmAction;
        closeConfirmDialog();
        if (action) action();
    });
    on('confirmCancelBtn', 'click', closeConfirmDialog);
    const confirmDialog = $('confirmDialog');
    if (confirmDialog) {
        confirmDialog.addEventListener('click', (e) => {
            if (e.target === confirmDialog) closeConfirmDialog();
        });
    }
    on('timer-toggle', 'click', toggleTimer);
    on('resetTimerBtn', 'click', () => { flashButton($('resetTimerBtn')); resetTimer(); });
    on('app-version', 'click', () => { closeAboutDialog(); resetAppCache(); });

    // Enter у полі вводу зберігає сторінку (Shift+Enter — новий рядок)
    $('inputArea').addEventListener('input', updateAddSaveState);
    $('inputArea').addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); saveNewPage(); }
    });
    $('pageTitle').addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); $('inputArea').focus(); }
    });
    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        if (pointerDrag && pointerDrag.active) { onTabPointerCancel(); return; }
        let closedModal = false;
        if ($('addDialog').style.display === 'flex') { closeAddDialog(); closedModal = true; }
        if ($('menuDialog') && $('menuDialog').style.display === 'flex') { closeMenuDialog(); closedModal = true; }
        if ($('iosInstallDialog') && $('iosInstallDialog').style.display === 'flex') { closeIosInstallDialog(); closedModal = true; }
        if ($('aboutDialog') && $('aboutDialog').style.display === 'flex') { closeAboutDialog(); closedModal = true; }
        if ($('helpDialog') && $('helpDialog').style.display === 'flex') { closeHelpDialog(); closedModal = true; }
        if ($('abbrDialog') && $('abbrDialog').style.display === 'flex') { closeAbbrDialog(); closedModal = true; }
        if ($('confirmDialog') && $('confirmDialog').style.display === 'flex') { closeConfirmDialog(); closedModal = true; }
        if ($('lang-menu') && !$('lang-menu').hidden) { closeLangMenu(); closedModal = true; }
        if (!closedModal && isOpMenuOpen()) closeOpMenu();
    });

    const tabs = $('side-tabs');
    let draggingTabIndex = null;
    let suppressTabClick = false;
    let pointerDrag = null;

    const clearTabDragIndicators = () => {
        tabs.querySelectorAll('.side-tab').forEach((el) => {
            el.classList.remove('drag-over-before', 'drag-over-after');
        });
    };
    const updateLiveTabSort = (clientX, clientY) => {
        if (!pointerDrag || !pointerDrag.active) return;
        const pd = pointerDrag;
        if (pd.panel && pd.panelRect && pd.panel.scrollHeight > pd.panel.clientHeight) {
            if (clientY < pd.panelRect.top + 36) pd.panel.scrollTop = Math.max(0, pd.panel.scrollTop - 8);
            else if (clientY > pd.panelRect.bottom - 36) pd.panel.scrollTop += 8;
        }
        const dx = clientX - pd.startX;
        const dy = clientY - pd.startY;
        if (pd.ghost) {
            pd.ghost.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
        }
        const scrollDelta = pd.panel ? (pd.panel.scrollTop - pd.startScrollTop) : 0;
        let inDropZone = true;
        if (pd.hasBounds) {
            const leftEdge = Math.min(pd.tabsRect.left, pd.panelRect ? pd.panelRect.left : pd.tabsRect.left) - 44;
            const rightEdge = Math.max(pd.tabsRect.right, pd.panelRect ? pd.panelRect.right : pd.tabsRect.right) + 56;
            const topEdge = pd.tabsRect.top - scrollDelta - 48;
            const bottomEdge = pd.tabsRect.bottom - scrollDelta + 48;
            inDropZone = clientX >= leftEdge && clientX <= rightEdge && clientY >= topEdge && clientY <= bottomEdge;
        }
        const draggedCenterY = pd.slotCenters[pd.fromIdx] + dy + scrollDelta;
        let targetIdx = pd.fromIdx;
        if (draggedCenterY < pd.slotCenters[pd.fromIdx]) {
            for (let i = pd.fromIdx - 1; i >= 0; i--) {
                if (draggedCenterY < pd.slotCenters[i]) targetIdx = i;
            }
        } else {
            for (let i = pd.fromIdx + 1; i < pd.tabEls.length; i++) {
                if (draggedCenterY > pd.slotCenters[i]) targetIdx = i;
            }
        }
        pd.inDropZone = inDropZone;
        pd.targetIdx = targetIdx;
        if (pd.ghost) pd.ghost.classList.toggle('outside-drop-zone', !inDropZone);
        tabs.classList.toggle('is-outside-drop-zone', !inDropZone);
        pd.tabEls.forEach((el, i) => {
            if (!inDropZone) {
                el.style.transform = 'translate3d(0, 0, 0)';
                return;
            }
            if (i === pd.fromIdx) {
                const shift = pd.slotTops[targetIdx] - pd.slotTops[pd.fromIdx];
                el.style.transform = `translate3d(0, ${shift}px, 0)`;
            } else if (targetIdx < pd.fromIdx && i >= targetIdx && i < pd.fromIdx) {
                const shift = pd.slotTops[i + 1] - pd.slotTops[i];
                el.style.transform = `translate3d(0, ${shift}px, 0)`;
            } else if (targetIdx > pd.fromIdx && i > pd.fromIdx && i <= targetIdx) {
                const shift = pd.slotTops[i - 1] - pd.slotTops[i];
                el.style.transform = `translate3d(0, ${shift}px, 0)`;
            } else {
                el.style.transform = 'translate3d(0, 0, 0)';
            }
        });
    };
    const activatePointerDrag = (pd, clientX, clientY) => {
        if (pd.active) return;
        const tabEls = [...tabs.querySelectorAll('.side-tab')];
        if (tabEls.length <= 1 || !tabEls[pd.fromIdx]) return;
        const rects = tabEls.map((el) => (typeof el.getBoundingClientRect === 'function' ? el.getBoundingClientRect() : { top: 0, left: 0, right: 0, bottom: 0, width: 0, height: 0 }));
        const tabsRect = typeof tabs.getBoundingClientRect === 'function' ? tabs.getBoundingClientRect() : { top: 0, left: 0, right: 0, bottom: 0, width: 0, height: 0 };
        const panel = typeof tabs.closest === 'function' ? tabs.closest('.op-menu-panel') : null;
        const panelRect = panel && typeof panel.getBoundingClientRect === 'function' ? panel.getBoundingClientRect() : null;
        const fromTab = tabEls[pd.fromIdx];
        const fromRect = rects[pd.fromIdx];

        const ghost = document.createElement('div');
        ghost.className = fromTab.className + ' side-tab-drag-ghost';
        const viewportClone = fromTab.querySelector('.tab-title-viewport');
        if (viewportClone) ghost.appendChild(viewportClone.cloneNode(true));
        if (fromRect.width > 0) ghost.style.width = `${fromRect.width}px`;
        if (fromRect.height > 0) ghost.style.height = `${fromRect.height}px`;
        ghost.style.position = 'fixed';
        ghost.style.zIndex = '3500';
        ghost.style.left = `${fromRect.left}px`;
        ghost.style.top = `${fromRect.top}px`;
        ghost.style.transform = 'translate3d(0, 0, 0)';
        if (document.body) document.body.appendChild(ghost);

        pd.active = true;
        pd.tabEls = tabEls;
        pd.slotTops = rects.map((r) => r.top);
        pd.slotCenters = rects.map((r) => r.top + r.height / 2);
        pd.tabsRect = tabsRect;
        pd.panel = panel;
        pd.panelRect = panelRect;
        pd.startScrollTop = panel ? panel.scrollTop : 0;
        pd.hasBounds = tabsRect.width > 0 && tabsRect.height > 0;
        pd.ghost = ghost;
        pd.inDropZone = true;
        pd.targetIdx = pd.fromIdx;

        tabs.classList.add('is-sorting');
        fromTab.classList.add('is-dragging');
        if (document.body) document.body.classList.add('is-tab-dragging');
        if (pd.pointerId !== undefined && typeof tabs.setPointerCapture === 'function') {
            try { tabs.setPointerCapture(pd.pointerId); } catch (_) { /* ignore */ }
        }
        updateLiveTabSort(clientX, clientY);
    };
    const clearPointerDrag = () => {
        if (!pointerDrag) return;
        const pd = pointerDrag;
        pointerDrag = null;
        if (pd.touchTimer) clearTimeout(pd.touchTimer);
        window.removeEventListener('pointermove', onTabPointerMove);
        window.removeEventListener('pointerup', onTabPointerUp);
        window.removeEventListener('pointercancel', onTabPointerCancel);
        window.removeEventListener('blur', onTabPointerCancel);
        if (pd.ghost && pd.ghost.parentNode) pd.ghost.parentNode.removeChild(pd.ghost);
        tabs.classList.remove('is-sorting', 'is-outside-drop-zone');
        if (document.body) document.body.classList.remove('is-tab-dragging');
        if (pd.tabEls) {
            pd.tabEls.forEach((el) => {
                el.style.transform = '';
                el.classList.remove('is-dragging');
            });
        }
        if (pd.pointerId !== undefined && typeof tabs.releasePointerCapture === 'function') {
            try { tabs.releasePointerCapture(pd.pointerId); } catch (_) { /* ignore */ }
        }
    };
    function onTabPointerMove(e) {
        if (!pointerDrag) return;
        if (pointerDrag.pointerId !== undefined && e.pointerId !== undefined && e.pointerId !== pointerDrag.pointerId) return;
        const clientX = Number.isFinite(e.clientX) ? e.clientX : pointerDrag.startX;
        const clientY = Number.isFinite(e.clientY) ? e.clientY : pointerDrag.startY;
        if (!pointerDrag.active) {
            const dist = Math.hypot(clientX - pointerDrag.startX, clientY - pointerDrag.startY);
            if (pointerDrag.isTouch) {
                if (dist > 7) clearPointerDrag();
                return;
            }
            if (dist < 5) return;
            activatePointerDrag(pointerDrag, clientX, clientY);
            return;
        }
        updateLiveTabSort(clientX, clientY);
    }
    function onTabPointerUp(e) {
        if (!pointerDrag) return;
        if (pointerDrag.pointerId !== undefined && e.pointerId !== undefined && e.pointerId !== pointerDrag.pointerId) return;
        const wasActive = pointerDrag.active;
        const fromIdx = pointerDrag.fromIdx;
        const toIdx = pointerDrag.targetIdx;
        const inDropZone = pointerDrag.inDropZone;
        clearPointerDrag();
        if (wasActive) {
            suppressTabClick = true;
            setTimeout(() => { suppressTabClick = false; }, 0);
            if (inDropZone && Number.isInteger(toIdx) && fromIdx !== toIdx) {
                reorderPages(fromIdx, toIdx);
            }
        }
    }
    function onTabPointerCancel() {
        const wasActive = !!(pointerDrag && pointerDrag.active);
        clearPointerDrag();
        if (wasActive) {
            suppressTabClick = true;
            setTimeout(() => { suppressTabClick = false; }, 0);
        }
    }

    const clearAllTabDragState = () => {
        draggingTabIndex = null;
        clearPointerDrag();
        tabs.querySelectorAll('.side-tab').forEach((el) => {
            el.classList.remove('is-dragging', 'drag-over-before', 'drag-over-after');
            el.style.transform = '';
        });
    };
    const getDropInsertAfter = (tabEl, clientY, fromIdx, targetIdx) => {
        const rect = typeof tabEl.getBoundingClientRect === 'function' ? tabEl.getBoundingClientRect() : null;
        if (rect && rect.height > 0 && Number.isFinite(clientY)) {
            return clientY > rect.top + rect.height / 2;
        }
        return fromIdx < targetIdx;
    };
    tabs.addEventListener('mousedown', (e) => {
        if (e.button !== 0 || pages.length <= 1) return;
        const tab = e.target.closest('.side-tab');
        if (!tab || e.target.closest('.delete-tab')) return;
        // Запобігаємо нативному HTML5 dragstart, щоб працювало живе перетягування
        e.preventDefault();
    });
    tabs.addEventListener('pointerdown', (e) => {
        if (pages.length <= 1) return;
        if (e.pointerType !== 'touch' && e.button !== 0) return;
        const tab = e.target.closest('.side-tab');
        if (!tab || e.target.closest('.delete-tab')) return;
        clearPointerDrag();
        const fromIdx = Number(tab.dataset.index);
        if (!Number.isInteger(fromIdx)) return;
        const startX = Number.isFinite(e.clientX) ? e.clientX : 0;
        const startY = Number.isFinite(e.clientY) ? e.clientY : 0;
        const isTouch = e.pointerType === 'touch';
        const pd = {
            pointerId: e.pointerId,
            fromIdx,
            startX,
            startY,
            isTouch,
            active: false,
            touchTimer: null
        };
        if (isTouch) {
            pd.touchTimer = setTimeout(() => {
                if (pointerDrag === pd) activatePointerDrag(pd, pd.startX, pd.startY);
            }, 220);
        }
        pointerDrag = pd;
        window.addEventListener('pointermove', onTabPointerMove);
        window.addEventListener('pointerup', onTabPointerUp);
        window.addEventListener('pointercancel', onTabPointerCancel);
        window.addEventListener('blur', onTabPointerCancel);
    });
    tabs.addEventListener('dragstart', (e) => {
        if (e.isTrusted) {
            e.preventDefault();
            return;
        }
        const tab = e.target.closest('.side-tab');
        if (!tab || e.target.closest('.delete-tab') || pages.length <= 1) {
            e.preventDefault();
            return;
        }
        draggingTabIndex = Number(tab.dataset.index);
        tab.classList.add('is-dragging');
        if (e.dataTransfer) {
            e.dataTransfer.effectAllowed = 'move';
            try { e.dataTransfer.setData('text/plain', String(draggingTabIndex)); } catch (_) { /* ignore */ }
        }
    });
    tabs.addEventListener('dragover', (e) => {
        if (draggingTabIndex === null) return;
        const tab = e.target.closest('.side-tab');
        if (!tab) return;
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
        const targetIdx = Number(tab.dataset.index);
        clearTabDragIndicators();
        if (targetIdx === draggingTabIndex) return;
        const insertAfter = getDropInsertAfter(tab, e.clientY, draggingTabIndex, targetIdx);
        tab.classList.add(insertAfter ? 'drag-over-after' : 'drag-over-before');
    });
    tabs.addEventListener('dragleave', (e) => {
        const tab = e.target.closest('.side-tab');
        if (!tab) return;
        if (!e.relatedTarget || !tab.contains(e.relatedTarget)) {
            tab.classList.remove('drag-over-before', 'drag-over-after');
        }
    });
    tabs.addEventListener('drop', (e) => {
        if (draggingTabIndex === null) return;
        const tab = e.target.closest('.side-tab');
        if (!tab) {
            clearAllTabDragState();
            return;
        }
        e.preventDefault();
        const fromIdx = draggingTabIndex;
        const targetIdx = Number(tab.dataset.index);
        const insertAfter = getDropInsertAfter(tab, e.clientY, fromIdx, targetIdx);
        let toIdx = targetIdx + (insertAfter ? 1 : 0);
        if (fromIdx < toIdx) toIdx--;
        clearAllTabDragState();
        if (fromIdx !== toIdx) {
            reorderPages(fromIdx, toIdx);
        }
        suppressTabClick = true;
        setTimeout(() => { suppressTabClick = false; }, 0);
    });
    tabs.addEventListener('dragend', clearAllTabDragState);
    tabs.addEventListener('click', (e) => {
        if (suppressTabClick) {
            suppressTabClick = false;
            return;
        }
        const tab = e.target.closest('.side-tab');
        if (!tab) return;
        const index = Number(tab.dataset.index);
        if (e.target.closest('.delete-tab')) deletePage(index);
        else loadPage(index);
    });
    tabs.addEventListener('keydown', (e) => {
        const tab = e.target.closest('.side-tab');
        if (tab && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); loadPage(Number(tab.dataset.index)); }
    });

    document.addEventListener('visibilitychange', () => {
        syncTimerUi();
        if (document.visibilityState === 'hidden') {
            saveCurrentPageScroll();
        } else if (document.visibilityState === 'visible') {
            syncSidebarWidth();
            if ((typeof navigator === 'undefined' || navigator.onLine !== false) && 'serviceWorker' in navigator && typeof navigator.serviceWorker.getRegistration === 'function') {
                navigator.serviceWorker.getRegistration()
                    .then(reg => reg && typeof reg.update === 'function' && reg.update())
                    .catch(() => {});
            }
        }
    });
    window.addEventListener('pageshow', () => {
        syncTimerUi();
        syncSidebarWidth();
    });
    window.addEventListener('pagehide', saveCurrentPageScroll);
    window.addEventListener('beforeunload', saveCurrentPageScroll);
    if (typeof history !== 'undefined' && 'scrollRestoration' in history) {
        try { history.scrollRestoration = 'manual'; } catch (_) { /* ignore */ }
    }
    setupScrollSaving();
    setupFileImport();
    setupTimerProgress();
    setupPwaInstall();

    resetTimer();
    applyTimerPinned(loadTimerPinned(), { skipSave: true });
    applyFontScale(loadFontScale(), { skipSave: true });
    applyLinkFontScale(loadLinkFontScale(), { skipSave: true });
    applyLanguage(currentLang, { skipPageReload: true, skipSave: true });
    loadBibleForLang(bibleLang);
    if (pages.length) loadPage(loadLastPageIndex(pages.length)); else showEmptyState();
    hydrateDurablePages();

    const registerServiceWorker = () => {
        if (!('serviceWorker' in navigator)) return;
        if (navigator.onLine === false && navigator.serviceWorker.controller) return;
        navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((reg) => {
            if (!reg) return;
            const hadCtrl = !!navigator.serviceWorker.controller;
            if (reg.waiting && hadCtrl && typeof reg.waiting.postMessage === 'function') {
                reg.waiting.postMessage({ type: 'SKIP_WAITING' });
            }
            if (typeof reg.addEventListener === 'function') {
                reg.addEventListener('updatefound', () => {
                    const nw = reg.installing;
                    if (!nw || typeof nw.addEventListener !== 'function') return;
                    nw.addEventListener('statechange', () => {
                        if (nw.state === 'installed' && reg.waiting && hadCtrl && typeof reg.waiting.postMessage === 'function') {
                            reg.waiting.postMessage({ type: 'SKIP_WAITING' });
                        }
                    });
                });
            }
            if (typeof reg.update === 'function' && navigator.onLine !== false) reg.update().catch(() => {});
        }).catch(err => {
            if (navigator.onLine !== false) console.error('SW:', err);
        });
    };

    if ('serviceWorker' in navigator) {
        const hadController = !!navigator.serviceWorker.controller;
        let refreshing = false;
        navigator.serviceWorker.addEventListener('controllerchange', () => {
            if (hadController && !refreshing) {
                refreshing = true;
                pendingSwReload = true;
                safeReloadWhenIdle();
            } else if (!hadController) {
                displayVersion();
            }
        });
        registerServiceWorker();
    }
    window.addEventListener('online', () => {
        registerServiceWorker();
        if (!bibleCache[bibleLang]) loadBibleForLang(bibleLang);
        preloadOfflineFileSupport();
    });
    if (typeof window.caches !== 'undefined') {
        setTimeout(preloadOfflineFileSupport, 800);
    }
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(syncSidebarWidth).catch(() => {});
    }
    window.addEventListener('load', syncSidebarWidth);
    displayVersion();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
