/* BibleLink — логіка застосунку.
   Сторінки зберігаються в localStorage, біблійний текст береться з bibleText.json / bibleTextEN.json / bibleTextRU.json. */

const STORAGE_KEY = 'bible_pages';
const SCROLLS_STORAGE_KEY = 'bible_page_scrolls';
const LANG_STORAGE_KEY = 'bible_ui_lang';
const BIBLE_LANG_STORAGE_KEY = 'bible_text_lang';
const WELCOME_SEEN_KEY = 'bible_welcome_seen';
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
        pageTitlePlaceholder: 'Назва вкладки (напр. Частина 1)',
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
        defaultLesson: (n) => `Урок ${n}`,
        deleteTabAria: 'Видалити сторінку',
        deleteConfirm: (title) => `Видалити «${title}»?`,
        deleteBtn: 'Видалити',
        okBtn: 'OK',
        updateBtn: 'Оновити',
        deleteSaveFail: 'Не вдалося оновити збережені дані. Зміни можуть зникнути після перезапуску.',
        saveQuotaFail: 'Не вдалося зберегти: сховище браузера заповнене. Видаліть непотрібні сторінки.',
        minUnit: 'хв',
        sessionPrefix: 'сесія: ',
        progressAria: 'Прогрес за часом',
        limitBtnTitle: 'Змінити тривалість смуги прогресу',
        limitPopAria: 'Тривалість смуги прогресу',
        limitSaveBtn: 'так',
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
        menuLangBtn: 'Вибір мови',
        menuInstallBtn: 'Встановити програму',
        langBtnTitle: 'Змінити мову',
        addBtnTitle: 'Додати текст або завантажити файл',
        menuBtnTitle: 'Меню',
        resetTimerTitle: 'Скинути таймер',
        timerStartTitle: 'Почати зворотний відлік часу',
        timerStopTitle: 'Зупинити відлік часу',
        aboutBtn: 'Про програму',
        aboutTitle: 'Про програму',
        aboutUpdateBtn: 'Оновити версію',
        abbrBtn: 'Скорочення',
        abbrBtnTitle: 'Скорочення книг Біблії',
        abbrDialogTitle: (langName) => `Скорочення (${langName})`,
        offlineUpdateError: 'Немає підключення до інтернету. Оновлення можливе лише онлайн; поточна версія збережена для роботи офлайн.',
        welcomeDialogTitle: 'Вітаємо у BibleLink',
        welcomeDialogDesc: 'BibleLink допомагає читати конспекти й проповіді з біблійними посиланнями: програма автоматично розпізнає посилання, показує текст віршів однією з обраних мов при наведенні або натисканні та містить таймер виступу.',
        welcomeLangHint: 'Оберіть мову інтерфейсу й біблійних підказок (пізніше її можна змінити через кнопку «☰» або у верхньому правому куті):',
        welcomeAddTitle: 'Як додати перший текст',
        welcomeAddHint: 'Натисніть кнопку «додати текст» ліворуч, вставте текст або завантажте файл Word (.docx), PDF чи TXT — і збережіть вкладку.',
        welcomeInstallTitle: 'Як встановити програму',
        welcomeInstallHint: 'На комп’ютері або Android натисніть «Встановити додаток» угорі сторінки (або значок встановлення в адресному рядку браузера), щоб користуватися програмою офлайн. На iPhone / iPad відкрийте «Поділитися» в Safari та виберіть «На початковий екран».',
        welcomeStartBtn: 'Почати',
        aboutDescription: 'BibleLink — це зручний інструмент для читання текстів і проповідей із біблійними посиланнями. Програма автоматично розпізнає посилання на Біблію, показує текст віршів однією з обраних мов при наведенні курсора, дозволяє завантажувати файли (Word, PDF, TXT) та відстежувати час виступу за допомогою зворотного таймера.\nАвтор: Олег Лозінський'
    },
    en: {
        langLabel: 'Language',
        welcomeHtml: '<p>“If anyone speaks, let him speak as the oracles of God. If anyone ministers, let him do it as with the ability which God supplies, that in all things God may be glorified through Jesus Christ, to whom belong the glory and the dominion forever and ever. Amen.” (1 Peter 4:11)</p>',
        versionLabel: 'Version:',
        addBtn: 'add',
        addBtnTop: 'add',
        addBtnBottom: 'text',
        addBtnAria: 'Add page',
        pageTitlePlaceholder: 'Tab title (e.g. Part 1)',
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
        defaultLesson: (n) => `Lesson ${n}`,
        deleteTabAria: 'Delete page',
        deleteConfirm: (title) => `Delete “${title}”?`,
        deleteBtn: 'Delete',
        okBtn: 'OK',
        updateBtn: 'Update',
        deleteSaveFail: 'Failed to update saved data. Changes may be lost after restart.',
        saveQuotaFail: 'Could not save: browser storage is full. Delete unused pages.',
        minUnit: 'min',
        sessionPrefix: 'session: ',
        progressAria: 'Time progress',
        limitBtnTitle: 'Change progress bar duration',
        limitPopAria: 'Progress bar duration',
        limitSaveBtn: 'ok',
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
        menuLangBtn: 'Language',
        menuInstallBtn: 'Install app',
        langBtnTitle: 'Change language',
        addBtnTitle: 'Add text or upload a file',
        menuBtnTitle: 'Menu',
        resetTimerTitle: 'Reset timer',
        timerStartTitle: 'Start countdown timer',
        timerStopTitle: 'Stop countdown timer',
        aboutBtn: 'About',
        aboutTitle: 'About',
        aboutUpdateBtn: 'Update version',
        abbrBtn: 'Abbreviations',
        abbrBtnTitle: 'Bible book abbreviations',
        abbrDialogTitle: (langName) => `Abbreviations (${langName})`,
        offlineUpdateError: 'No internet connection. Updates require internet access; the current version remains saved for offline use.',
        welcomeDialogTitle: 'Welcome to BibleLink',
        welcomeDialogDesc: 'BibleLink helps you read notes and sermons with Bible references: the app automatically detects scripture links, shows verse text in one of the selected languages on hover or tap, and includes a speaking timer.',
        welcomeLangHint: 'Choose your interface and Bible tooltip language (you can change it later via «☰» or in the top-right corner):',
        welcomeAddTitle: 'How to add your first text',
        welcomeAddHint: 'Click the “add text” button on the left, paste your text or upload a Word (.docx), PDF, or TXT file, and save the tab.',
        welcomeInstallTitle: 'How to install the app',
        welcomeInstallHint: 'On desktop or Android, click “Install app” at the top of the page (or the install icon in your browser address bar) to use the app offline. On iPhone / iPad, tap Share in Safari and choose “Add to Home Screen”.',
        welcomeStartBtn: 'Get started',
        aboutDescription: 'BibleLink is a convenient tool for reading texts and sermons with Bible references. The app automatically detects scripture references, displays verse text in one of the selected languages on hover, supports importing files (Word, PDF, TXT), and tracks speaking time with a countdown timer.\nAuthor: Oleh Lozinskyi.'
    },
    ru: {
        langLabel: 'Выбор языка',
        welcomeHtml: '<p>«Говорит ли кто, говори как слова Божии; служит ли кто, служи по силе, какую дает Бог, дабы во всем прославлялся Бог через Иисуса Христа, Которому слава и держава во веки веков. Аминь.» (1 Петра 4:11)</p>',
        versionLabel: 'Версия:',
        addBtn: 'добавить',
        addBtnTop: 'добавить',
        addBtnBottom: 'текст',
        addBtnAria: 'Добавить страницу',
        pageTitlePlaceholder: 'Название вкладки (напр. Часть 1)',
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
        defaultLesson: (n) => `Урок ${n}`,
        deleteTabAria: 'Удалить страницу',
        deleteConfirm: (title) => `Удалить «${title}»?`,
        deleteBtn: 'Удалить',
        okBtn: 'ОК',
        updateBtn: 'Обновить',
        deleteSaveFail: 'Не удалось обновить сохраненные данные. Изменения могут исчезнуть после перезапуска.',
        saveQuotaFail: 'Не удалось сохранить: хранилище браузера заполнено. Удалите ненужные страницы.',
        minUnit: 'мин',
        sessionPrefix: 'сессия: ',
        progressAria: 'Прогресс по времени',
        limitBtnTitle: 'Изменить длительность полосы прогресса',
        limitPopAria: 'Длительность полосы прогресса',
        limitSaveBtn: 'да',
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
        menuLangBtn: 'Выбор языка',
        menuInstallBtn: 'Установить приложение',
        langBtnTitle: 'Изменить язык',
        addBtnTitle: 'Добавить текст или загрузить файл',
        menuBtnTitle: 'Меню',
        resetTimerTitle: 'Сбросить таймер',
        timerStartTitle: 'Начать обратный отсчёт времени',
        timerStopTitle: 'Остановить отсчёт времени',
        aboutBtn: 'О программе',
        aboutTitle: 'О программе',
        aboutUpdateBtn: 'Обновить версию',
        abbrBtn: 'Сокращения',
        abbrBtnTitle: 'Сокращения книг Библии',
        abbrDialogTitle: (langName) => `Сокращения (${langName})`,
        offlineUpdateError: 'Нет подключения к интернету. Обновление возможно только онлайн; текущая версия сохранена для работы офлайн.',
        welcomeDialogTitle: 'Добро пожаловать в BibleLink',
        welcomeDialogDesc: 'BibleLink помогает читать конспекты и проповеди с библейскими ссылками: программа автоматически распознаёт ссылки, показывает текст стихов на одном из выбранных языков при наведении или нажатии и содержит таймер выступления.',
        welcomeLangHint: 'Выберите язык интерфейса и библейских подсказок (позже его можно изменить через кнопку «☰» или в правом верхнем углу):',
        welcomeAddTitle: 'Как добавить первый текст',
        welcomeAddHint: 'Нажмите кнопку «добавить текст» слева, вставьте текст или загрузите файл Word (.docx), PDF или TXT и сохраните вкладку.',
        welcomeInstallTitle: 'Как установить приложение',
        welcomeInstallHint: 'На компьютере или Android нажмите «Установить приложение» вверху страницы (или значок установки в адресной строке браузера) для работы офлайн. На iPhone / iPad нажмите «Поделиться» в Safari и выберите «На экран „Домой“».',
        welcomeStartBtn: 'Начать',
        aboutDescription: 'BibleLink — это удобный инструмент для чтения текстов и проповедей с библейскими ссылками. Программа автоматически распознаёт ссылки на Библию, показывает текст стихов на одном из выбранных языков при наведении курсора, позволяет загружать файлы (Word, PDF, TXT) и отслеживать время выступления с помощью обратного таймера.\nАвтор: Олег Лозинский'
    },
    es: {
        langLabel: 'Idioma',
        welcomeHtml: '<p>«Si alguno habla, hable conforme a la palabra de Dios; si alguno ministra, ministre conforme al poder que Dios da; para que en todo sea Dios glorificado por Jesucristo, al cual sea gloria e imperio para siempre jamás. Amén.» (1 Pedro 4:11)</p>',
        versionLabel: 'Versión:',
        addBtn: 'añadir',
        addBtnTop: 'añadir',
        addBtnBottom: 'texto',
        addBtnAria: 'Añadir página',
        pageTitlePlaceholder: 'Título de la pestaña (ej. Parte 1)',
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
        defaultLesson: (n) => `Lección ${n}`,
        deleteTabAria: 'Eliminar página',
        deleteConfirm: (title) => `¿Eliminar «${title}»?`,
        deleteBtn: 'Eliminar',
        okBtn: 'OK',
        updateBtn: 'Actualizar',
        deleteSaveFail: 'No se pudieron actualizar los datos guardados. Los cambios podrían perderse al reiniciar.',
        saveQuotaFail: 'No se pudo guardar: el almacenamiento del navegador está lleno. Elimine páginas innecesarias.',
        minUnit: 'min',
        sessionPrefix: 'sesión: ',
        progressAria: 'Progreso de tiempo',
        limitBtnTitle: 'Cambiar la duración de la barra de progreso',
        limitPopAria: 'Duración de la barra de progreso',
        limitSaveBtn: 'ok',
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
        menuLangBtn: 'Idioma',
        menuInstallBtn: 'Instalar aplicación',
        langBtnTitle: 'Cambiar idioma',
        addBtnTitle: 'Añadir texto o subir un archivo',
        menuBtnTitle: 'Menú',
        resetTimerTitle: 'Reiniciar temporizador',
        timerStartTitle: 'Iniciar cuenta regresiva',
        timerStopTitle: 'Detener cuenta regresiva',
        aboutBtn: 'Acerca de',
        aboutTitle: 'Acerca de',
        aboutUpdateBtn: 'Actualizar versión',
        abbrBtn: 'Abreviaturas',
        abbrBtnTitle: 'Abreviaturas bíblicas',
        abbrDialogTitle: (langName) => `Abreviaturas (${langName})`,
        offlineUpdateError: 'Sin conexión a internet. La actualización requiere conexión; la versión actual sigue guardada para uso sin conexión.',
        welcomeDialogTitle: 'Bienvenido a BibleLink',
        welcomeDialogDesc: 'BibleLink te ayuda a leer notas y sermones con citas bíblicas: detecta automáticamente las referencias, muestra los versículos en uno de los idiomas elegidos al pasar el cursor o tocarlos e incluye un temporizador.',
        welcomeLangHint: 'Elige el idioma de la interfaz y de las citas bíblicas (puedes cambiarlo después con «☰» o en la esquina superior derecha):',
        welcomeAddTitle: 'Cómo añadir tu primer texto',
        welcomeAddHint: 'Pulsa el botón «añadir texto» a la izquierda, pega tu texto o sube un archivo Word (.docx), PDF o TXT y guarda la pestaña.',
        welcomeInstallTitle: 'Cómo instalar la aplicación',
        welcomeInstallHint: 'En ordenador o Android, pulsa «Instalar aplicación» arriba en la página (o el icono de instalar en la barra del navegador) para usarla sin conexión. En iPhone / iPad, toca Compartir en Safari y elige «Añadir a pantalla de inicio».',
        welcomeStartBtn: 'Empezar',
        aboutDescription: 'BibleLink es una herramienta práctica para leer textos y sermones con referencias bíblicas. La aplicación detecta automáticamente las citas bíblicas, muestra el texto de los versículos en uno de los idiomas elegidos al pasar el cursor, permite cargar archivos (Word, PDF, TXT) y controlar el tiempo con un temporizador regresivo.\nAutor: Oleh Lozinskyi.'
    },
    pl: {
        langLabel: 'Język',
        welcomeHtml: '<p>«Jeśli ktoś mówi, niech mówi jak słowa Boże; jeśli ktoś służy, niech służy jak z mocy, której Bóg udziela, aby we wszystkim Bóg był uwielbiony przez Jezusa Chrystusa, któremu chwała i panowanie na wieki wieków. Amen.» (1. Piotra 4:11)</p>',
        versionLabel: 'Wersja:',
        addBtn: 'dodaj',
        addBtnTop: 'dodaj',
        addBtnBottom: 'tekst',
        addBtnAria: 'Dodaj stronę',
        pageTitlePlaceholder: 'Nazwa karty (np. Część 1)',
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
        defaultLesson: (n) => `Lekcja ${n}`,
        deleteTabAria: 'Usuń stronę',
        deleteConfirm: (title) => `Usunąć «${title}»?`,
        deleteBtn: 'Usuń',
        okBtn: 'OK',
        updateBtn: 'Aktualizuj',
        deleteSaveFail: 'Nie udało się zaktualizować zapisanych danych. Zmiany mogą zniknąć po ponownym uruchomieniu.',
        saveQuotaFail: 'Nie można zapisać: pamięć przeglądarki jest pełna. Usuń niepotrzebne strony.',
        minUnit: 'min',
        sessionPrefix: 'sesja: ',
        progressAria: 'Postęp czasu',
        limitBtnTitle: 'Zmień czas trwania paska postępu',
        limitPopAria: 'Czas trwania paska postępu',
        limitSaveBtn: 'ok',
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
        menuLangBtn: 'Wybór języka',
        menuInstallBtn: 'Zainstaluj aplikację',
        langBtnTitle: 'Zmień język',
        addBtnTitle: 'Dodaj tekst lub prześlij plik',
        menuBtnTitle: 'Menu',
        resetTimerTitle: 'Resetuj minutnik',
        timerStartTitle: 'Rozpocznij odliczanie czasu',
        timerStopTitle: 'Zatrzymaj odliczanie czasu',
        aboutBtn: 'O programie',
        aboutTitle: 'O programie',
        aboutUpdateBtn: 'Aktualizuj wersję',
        abbrBtn: 'Skróty',
        abbrBtnTitle: 'Skróty ksiąg biblijnych',
        abbrDialogTitle: (langName) => `Skróty (${langName})`,
        offlineUpdateError: 'Brak połączenia z internetem. Aktualizacja wymaga połączenia; bieżąca wersja pozostaje zapisana do pracy offline.',
        welcomeDialogTitle: 'Witamy w BibleLink',
        welcomeDialogDesc: 'BibleLink pomaga czytać notatki i kazania z odniesieniami biblijnymi: aplikacja automatycznie rozpoznaje odsyłacze, wyświetla treść wersetów w jednym z wybranych języków po najechaniu lub dotknięciu oraz zawiera minutnik.',
        welcomeLangHint: 'Wybierz język interfejsu i podpowiedzi biblijnych (później możesz go zmienić przez «☰» lub w prawym górnym rogu):',
        welcomeAddTitle: 'Jak dodać pierwszy tekst',
        welcomeAddHint: 'Kliknij przycisk „dodaj tekst” po lewej, wklej tekst lub prześlij plik Word (.docx), PDF albo TXT i zapisz kartę.',
        welcomeInstallTitle: 'Jak zainstalować aplikację',
        welcomeInstallHint: 'Na komputerze lub Androidzie kliknij „Zainstaluj aplikację” u góry strony (lub ikonę instalacji na pasku adresu przeglądarki), aby korzystać z aplikacji offline. Na iPhone / iPad stuknij Udostępnij w Safari i wybierz „Do ekranu początkowego”.',
        welcomeStartBtn: 'Rozpocznij',
        aboutDescription: 'BibleLink to wygodne narzędzie do czytania tekstów i kazań z odnośnikami biblijnymi. Aplikacja automatycznie rozpoznaje odsyłacze biblijne, wyświetla treść wersetów w jednym z wybranych języków po najechaniu kursorem, obsługuje import plików (Word, PDF, TXT) oraz odlicza czas wystąpienia za pomocą minutnika.\nAutor: Oleh Lozinskyi.'
    }
};

let currentLang = DEFAULT_LANG;
let bibleLang = DEFAULT_LANG;

function loadLang() {
    try {
        const saved = localStorage.getItem(LANG_STORAGE_KEY);
        if (SUPPORTED_LANGS.includes(saved)) return saved;
    } catch (e) { /* ignore */ }
    return DEFAULT_LANG;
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
    uk: 'bibleText.json',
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
let syncScrollHiding = null;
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

// Зберігаємо bookLookup для сумісності (усі значення — канонічні ключі bibleText.json)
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
        const value = decl.slice(i + 1).trim();
        if (ALLOWED_STYLE_PROPS.has(prop) && value && SAFE_STYLE_VALUE.test(value) && !UNSAFE_STYLE_VALUE.test(value)) {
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
    requestAnimationFrame(() => { if (tooltip) tooltip.classList.add('show'); });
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

/* ---------- Збереження (localStorage + резервне сховище IndexedDB) ---------- */
const IDB_NAME = 'biblelink_storage';
const IDB_VERSION = 1;
const IDB_STORE = 'app_state';
const IDB_PAGES_KEY = 'pages_state';
const IDB_PREFS_KEY = 'prefs_state';
const PAGES_UPDATED_AT_KEY = 'bible_pages_updated_at';
const PAGES_IDB_ONLY_KEY = 'bible_pages_idb_only';
let idbPromise = null;
let idbSyncDone = false;
let pagesDirtySinceInit = false;

function hasIndexedDB() {
    return typeof indexedDB !== 'undefined' && indexedDB !== null;
}

function requestPersistentStorage() {
    if (typeof navigator !== 'undefined' && navigator.storage && typeof navigator.storage.persist === 'function') {
        navigator.storage.persist().catch(() => {});
    }
}

function openAppDB() {
    if (!hasIndexedDB()) return Promise.resolve(null);
    if (!idbPromise) {
        idbPromise = new Promise((resolve) => {
            try {
                const req = indexedDB.open(IDB_NAME, IDB_VERSION);
                req.onupgradeneeded = () => {
                    const db = req.result;
                    if (db && db.objectStoreNames && !db.objectStoreNames.contains(IDB_STORE)) {
                        db.createObjectStore(IDB_STORE);
                    }
                };
                req.onsuccess = () => resolve(req.result);
                req.onerror = () => { idbPromise = null; resolve(null); };
                req.onblocked = () => { idbPromise = null; resolve(null); };
            } catch (_) {
                idbPromise = null;
                resolve(null);
            }
        });
    }
    return idbPromise;
}

async function idbGet(key) {
    const db = await openAppDB();
    if (!db) return null;
    return new Promise((resolve) => {
        try {
            const tx = db.transaction(IDB_STORE, 'readonly');
            const req = tx.objectStore(IDB_STORE).get(key);
            req.onsuccess = () => resolve(req.result === undefined ? null : req.result);
            req.onerror = () => resolve(null);
        } catch (_) {
            resolve(null);
        }
    });
}

async function idbSet(key, value) {
    const db = await openAppDB();
    if (!db) return false;
    return new Promise((resolve) => {
        try {
            const tx = db.transaction(IDB_STORE, 'readwrite');
            tx.oncomplete = () => resolve(true);
            tx.onerror = () => resolve(false);
            tx.onabort = () => resolve(false);
            tx.objectStore(IDB_STORE).put(value, key);
        } catch (_) {
            resolve(false);
        }
    });
}

function normalizePagesList(list) {
    if (!Array.isArray(list)) return [];
    return list
        .filter(p => p && typeof p.content === 'string')
        .map(p => ({ title: String(p.title || t('untitled')).slice(0, 100), content: p.content }));
}

function idbSavePagesState(pagesList, scrollsList, updatedAt) {
    if (!hasIndexedDB()) return Promise.resolve(false);
    const snapshot = {
        pages: pagesList.map(p => ({ title: p.title, content: p.content })),
        pageScrolls: Array.isArray(scrollsList) ? scrollsList.slice(0, pagesList.length) : [],
        updatedAt: updatedAt || Date.now()
    };
    return idbSet(IDB_PAGES_KEY, snapshot);
}

function hasSeenWelcome() {
    try { return localStorage.getItem(WELCOME_SEEN_KEY) === '1'; } catch (_) { return false; }
}

function markWelcomeSeen(opts) {
    try { localStorage.setItem(WELCOME_SEEN_KEY, '1'); } catch (_) { /* ignore */ }
    if (!opts || !opts.skipIdbSync) idbSavePrefs();
}

function idbSavePrefs() {
    if (!hasIndexedDB()) return Promise.resolve(false);
    let hasCustomBible = false;
    try { hasCustomBible = hasCustomBibleLang(); } catch (_) { /* ignore */ }
    return idbSet(IDB_PREFS_KEY, {
        uiLang: currentLang,
        bibleLang: hasCustomBible ? bibleLang : null,
        plannedMinutes: plannedMinutes(),
        welcomeSeen: hasSeenWelcome()
    });
}

function loadPages() {
    let raw = null;
    try { raw = localStorage.getItem(STORAGE_KEY); } catch (e) { return []; }
    if (!raw) return [];
    try {
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) throw new Error('очікувався масив');
        return normalizePagesList(parsed);
    } catch (e) {
        console.error('Пошкоджені дані, зроблено резервну копію:', e);
        try { localStorage.setItem(STORAGE_KEY + '_corrupt_backup', raw); } catch (_) { /* немає місця */ }
        return [];
    }
}

function savePages(updatedAt) {
    const now = updatedAt || Date.now();
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(pages));
        try {
            localStorage.removeItem(PAGES_IDB_ONLY_KEY);
            localStorage.setItem(PAGES_UPDATED_AT_KEY, String(now));
        } catch (_) { /* ignore */ }
        requestPersistentStorage();
        idbSavePagesState(pages, pageScrolls, now);
        return true;
    } catch (e) {
        console.error('Не вдалося зберегти:', e);
        return false;
    }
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

function savePageScrolls(opts) {
    if (scrollSaveTimer) {
        clearTimeout(scrollSaveTimer);
        scrollSaveTimer = null;
    }
    try {
        localStorage.setItem(SCROLLS_STORAGE_KEY, JSON.stringify(pageScrolls));
    } catch (_) { /* немає місця */ }
    if ((!opts || !opts.skipIdb) && idbSyncDone && hasIndexedDB() && pages.length > 0) {
        let ts = 0;
        try { ts = Number(localStorage.getItem(PAGES_UPDATED_AT_KEY) || 0); } catch (_) { /* ignore */ }
        if (!ts) {
            ts = Date.now();
            try { localStorage.setItem(PAGES_UPDATED_AT_KEY, String(ts)); } catch (_) { /* ignore */ }
        }
        idbSavePagesState(pages, pageScrolls, ts);
    }
}

function scheduleSavePageScrolls() {
    if (scrollSaveTimer) clearTimeout(scrollSaveTimer);
    scrollSaveTimer = setTimeout(savePageScrolls, 120);
}

function saveCurrentPageScroll() {
    if (currentPageIndex !== null && pages[currentPageIndex]) {
        pageScrolls[currentPageIndex] = getScrollY();
        savePageScrolls();
    }
}

async function syncWithIDB() {
    if (!hasIndexedDB()) { idbSyncDone = true; return; }
    try {
        const [idbPagesState, idbPrefs] = await Promise.all([
            idbGet(IDB_PAGES_KEY),
            idbGet(IDB_PREFS_KEY)
        ]);
        if (idbPrefs && typeof idbPrefs === 'object') {
            let prefsChanged = false;
            try {
                if (!localStorage.getItem(LANG_STORAGE_KEY) && SUPPORTED_LANGS.includes(idbPrefs.uiLang)) {
                    currentLang = idbPrefs.uiLang;
                    localStorage.setItem(LANG_STORAGE_KEY, currentLang);
                    prefsChanged = true;
                }
                if (!localStorage.getItem(BIBLE_LANG_STORAGE_KEY) && SUPPORTED_LANGS.includes(idbPrefs.bibleLang)) {
                    bibleLang = idbPrefs.bibleLang;
                    localStorage.setItem(BIBLE_LANG_STORAGE_KEY, bibleLang);
                    prefsChanged = true;
                }
                if (!localStorage.getItem(PLANNED_MINUTES_KEY) && idbPrefs.plannedMinutes >= PLANNED_MIN && idbPrefs.plannedMinutes <= PLANNED_MAX) {
                    localStorage.setItem(PLANNED_MINUTES_KEY, String(idbPrefs.plannedMinutes));
                    prefsChanged = true;
                }
                if (idbPrefs.welcomeSeen && !hasSeenWelcome()) {
                    markWelcomeSeen({ skipIdbSync: true });
                    closeWelcomeDialog({ markSeen: false });
                }
            } catch (_) { /* ignore */ }
            if (prefsChanged) {
                applyLanguage(currentLang, { skipPageReload: true, skipIdbSync: true });
                loadBibleForLang(bibleLang);
            }
        } else {
            idbSavePrefs();
        }

        if (pagesDirtySinceInit) { idbSyncDone = true; return; }

        let lsRaw = null;
        let lsIdbOnly = false;
        let lsTs = 0;
        try {
            lsRaw = localStorage.getItem(STORAGE_KEY);
            lsIdbOnly = localStorage.getItem(PAGES_IDB_ONLY_KEY) === '1';
            lsTs = Number(localStorage.getItem(PAGES_UPDATED_AT_KEY) || 0);
        } catch (_) { /* ignore */ }

        const idbPages = idbPagesState && Array.isArray(idbPagesState.pages)
            ? normalizePagesList(idbPagesState.pages)
            : null;
        const idbTs = idbPagesState && Number.isFinite(Number(idbPagesState.updatedAt))
            ? Number(idbPagesState.updatedAt)
            : 0;

        const shouldRestore = !!idbPages && (
            (lsRaw === null && idbPages.length > 0) ||
            (lsIdbOnly && (idbPages.length > 0 || idbTs >= lsTs))
        );

        if (shouldRestore) {
            pages = idbPages;
            const rawScrolls = Array.isArray(idbPagesState.pageScrolls) ? idbPagesState.pageScrolls : [];
            pageScrolls = pages.map((_, i) => {
                const v = Number(rawScrolls[i]);
                return Number.isFinite(v) && v > 0 ? Math.round(v) : 0;
            });
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(pages));
                localStorage.removeItem(PAGES_IDB_ONLY_KEY);
                localStorage.setItem(PAGES_UPDATED_AT_KEY, String(idbTs || Date.now()));
            } catch (_) {
                try {
                    localStorage.setItem(PAGES_IDB_ONLY_KEY, '1');
                    localStorage.setItem(PAGES_UPDATED_AT_KEY, String(idbTs || Date.now()));
                } catch (__) { /* ignore */ }
            }
            idbSyncDone = true;
            savePageScrolls({ skipIdb: true });
            if (pages.length) {
                closeWelcomeDialog({ markSeen: false });
                if (currentPageIndex === null) loadPage(0);
                else loadPage(Math.min(currentPageIndex, pages.length - 1));
            } else {
                showEmptyState();
            }
            return;
        }

        if (pages.length > 0 && (!idbPages || lsTs > idbTs || idbPages.length !== pages.length)) {
            const syncTs = lsTs || Date.now();
            if (!lsTs) {
                try { localStorage.setItem(PAGES_UPDATED_AT_KEY, String(syncTs)); } catch (_) { /* ignore */ }
            }
            await idbSavePagesState(pages, pageScrolls, syncTs);
        }
    } catch (e) {
        console.warn('Не вдалося синхронізувати IndexedDB:', e);
    }
    idbSyncDone = true;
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
    let maxW = 128;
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
        const prevHidden = addBtn.hidden;
        const prevVis = addBtn.style.visibility;
        const prevWidth = addBtn.style.width;
        const prevDir = addBtn.style.flexDirection;
        const prevWrap = addBtn.style.flexWrap;
        const topEl = addBtn.querySelector('.add-btn-top');
        const bottomEl = addBtn.querySelector('.add-btn-bottom');
        const prevTop = topEl ? topEl.textContent : addBtn.textContent;
        const prevBottom = bottomEl ? bottomEl.textContent : '';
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
        tab.setAttribute('role', 'button');
        const del = document.createElement('span');
        del.className = 'delete-tab';
        del.textContent = '✕';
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

function showEmptyState() {
    hideTooltip();
    currentPageIndex = null;
    $('textcontent').innerHTML = '';
    resetTimer();
    renderTabs();
    updateTimerVisibility();
    scrollToY(0);
    if (syncScrollHiding) syncScrollHiding();
}

function loadPage(index) {
    const page = pages[index];
    if (!page) { showEmptyState(); return; }
    saveCurrentPageScroll();
    hideTooltip();
    currentPageIndex = index;
    lastPageIndex = index;
    const root = linkifyReferences(scaleDocUnits(sanitizeHtml(page.content)), bibleLang);
    $('textcontent').replaceChildren(...root.childNodes);
    renderTabs();
    updateTimerVisibility();
    scrollToY(pageScrolls[index] || 0);
    if (syncScrollHiding) syncScrollHiding();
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
    const now = Date.now();
    pages.splice(index, 1);
    pageScrolls.splice(index, 1);
    pagesDirtySinceInit = true;
    const savedLs = savePages(now);
    if (!savedLs) {
        if (hasIndexedDB()) {
            idbSavePagesState(pages, pageScrolls, now).then((ok) => {
                if (ok) {
                    try {
                        localStorage.setItem(PAGES_IDB_ONLY_KEY, '1');
                        localStorage.setItem(PAGES_UPDATED_AT_KEY, String(now));
                    } catch (_) {
                        try {
                            localStorage.removeItem(STORAGE_KEY);
                            localStorage.setItem(PAGES_IDB_ONLY_KEY, '1');
                            localStorage.setItem(PAGES_UPDATED_AT_KEY, String(now));
                        } catch (__) { /* ignore */ }
                    }
                } else {
                    showNoticeDialog(t('deleteSaveFail'));
                }
            });
        } else {
            showNoticeDialog(t('deleteSaveFail'));
        }
    }
    savePageScrolls({ skipIdb: true });
    if (pages.length === 0) showEmptyState();
    else if (index === currentPageIndex) {
        currentPageIndex = null;
        loadPage(Math.min(index, pages.length - 1));
    } else {
        if (index < currentPageIndex) currentPageIndex--;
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
function openAddDialog() {
    closeWelcomeDialog();
    setFileStatus('');
    $('addDialog').style.display = 'flex';
    $('pageTitle').value = '';
    $('inputArea').innerHTML = '';
    $('pageTitle').focus();
    preloadOfflineFileSupport();
}

function closeAddDialog() { $('addDialog').style.display = 'none'; }

async function saveNewPage() {
    const clean = sanitizeHtml($('inputArea').innerHTML);
    if (!hasVisibleText(clean)) return; // порожній текст не зберігаємо
    const title = $('pageTitle').value.trim().slice(0, 60) || t('defaultLesson', pages.length + 1);
    if (!idbSyncDone && window.__idbSyncPromise) {
        try { await window.__idbSyncPromise; } catch (_) { /* ignore */ }
    }
    saveCurrentPageScroll();
    const now = Date.now();
    pages.push({ title, content: clean.innerHTML });
    pageScrolls.push(0);
    pagesDirtySinceInit = true;
    if (savePages(now)) {
        savePageScrolls({ skipIdb: true });
        closeAddDialog();
        loadPage(pages.length - 1);
        return;
    }
    if (hasIndexedDB()) {
        const ok = await idbSavePagesState(pages, pageScrolls, now);
        if (ok) {
            try {
                localStorage.setItem(PAGES_IDB_ONLY_KEY, '1');
                localStorage.setItem(PAGES_UPDATED_AT_KEY, String(now));
            } catch (_) {
                try {
                    localStorage.removeItem(STORAGE_KEY);
                    localStorage.setItem(PAGES_IDB_ONLY_KEY, '1');
                    localStorage.setItem(PAGES_UPDATED_AT_KEY, String(now));
                } catch (__) { /* ignore */ }
            }
            requestPersistentStorage();
            savePageScrolls({ skipIdb: true });
            closeAddDialog();
            loadPage(pages.length - 1);
            return;
        }
    }
    pages.pop();
    pageScrolls.pop();
    showNoticeDialog(t('saveQuotaFail'));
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

// Зберігає тривалість смуги (у хвилинах). Повертає false, якщо значення некоректне.
function setPlannedMinutes(n) {
    if (!(n >= PLANNED_MIN && n <= PLANNED_MAX)) return false;
    try { localStorage.setItem(PLANNED_MINUTES_KEY, String(n)); } catch (e) { /* ignore */ }
    idbSavePrefs();
    refreshLimitLabel();
    updateTimerDisplay();
    return true;
}

function closeLimitEditor() {
    const pop = $('timer-limit-pop');
    if (pop) pop.hidden = true;
}

function openLimitEditor() {
    const pop = $('timer-limit-pop');
    const input = $('timer-limit-input');
    if (!pop || !input) return;
    closeLangMenu();
    pop.hidden = false;
    input.classList.remove('invalid');
    input.value = String(+plannedMinutes().toFixed(1));
    input.focus();
    input.select();
}

function saveLimitFromInput() {
    const input = $('timer-limit-input');
    const n = parseFloat(String(input.value).replace(',', '.'));
    if (!setPlannedMinutes(n)) {
        input.classList.add('invalid');
        input.focus();
        return false;
    }
    closeLimitEditor();
    return true;
}

function setupTimerProgress() {
    if ($('timer-progress')) return;
    // смуга
    const bar = document.createElement('div');
    bar.id = 'timer-progress';
    bar.className = 'timer-progress';
    bar.hidden = true;
    bar.setAttribute('role', 'progressbar');
    bar.setAttribute('aria-label', t('progressAria'));
    bar.setAttribute('aria-valuemin', '0');
    const fill = document.createElement('div');
    fill.className = 'timer-progress-fill';
    bar.appendChild(fill);
    document.body.appendChild(bar);

    // кнопка з поточною тривалістю поруч із таймером
    const limitBtn = document.createElement('button');
    limitBtn.type = 'button';
    limitBtn.id = 'timer-limit-btn';
    limitBtn.className = 'timer-limit-btn';
    limitBtn.hidden = true;
    limitBtn.title = t('limitBtnTitle');
    document.body.appendChild(limitBtn);

    // панель налаштування
    const pop = document.createElement('div');
    pop.id = 'timer-limit-pop';
    pop.className = 'timer-limit-pop';
    pop.hidden = true;
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', t('limitPopAria'));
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
    const save = document.createElement('button');
    save.type = 'button';
    save.id = 'timer-limit-save';
    save.className = 'timer-limit-save';
    save.textContent = t('limitSaveBtn');
    row.append(input, save);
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
    pop.append(presets, row);
    document.body.appendChild(pop);
    refreshLimitLabel();

    const toggle = () => (pop.hidden ? openLimitEditor() : closeLimitEditor());
    limitBtn.addEventListener('click', toggle);
    save.addEventListener('click', saveLimitFromInput);
    input.addEventListener('input', () => input.classList.remove('invalid'));
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); saveLimitFromInput(); }
        else if (e.key === 'Escape') { e.preventDefault(); closeLimitEditor(); }
    });
    presets.addEventListener('click', (e) => {
        const b = e.target.closest('.timer-limit-preset');
        if (b && setPlannedMinutes(+b.dataset.minutes)) closeLimitEditor();
    });
    // клік поза панеллю закриває її
    document.addEventListener('click', (e) => {
        if (pop.hidden) return;
        if (!e.target.closest('#timer-limit-pop, #timer-limit-btn')) closeLimitEditor();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !pop.hidden) closeLimitEditor();
    });
}

// Коротке затемнення кнопки під час натискання (повертається до свого кольору)
function flashButton(el) {
    if (!el) return;
    el.classList.add('pressed');
    setTimeout(() => el.classList.remove('pressed'), 220);
}

function updateTimerDisplay() {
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
    const limitBtn = $('timer-limit-btn');
    if (limitBtn) limitBtn.classList.toggle('active', timer.running || timer.base > 0);
    updateProgress(ms);
}

function toggleTimer() {
    const btn = $('timer-toggle');
    if (timer.running) {
        timer.base = timerElapsedMs();
        timer.running = false;
        clearInterval(timer.interval);
        btn.textContent = t('timerStart');
        btn.title = t('timerStartTitle');
        btn.className = 'timer-btn start';
    } else {
        timer.startedAt = Date.now();
        timer.running = true;
        timer.interval = setInterval(updateTimerDisplay, 250);
        btn.textContent = t('timerStop');
        btn.title = t('timerStopTitle');
        btn.className = 'timer-btn stop';
    }
    updateTimerDisplay();
}

function resetTimer() {
    timer.running = false;
    timer.base = 0;
    clearInterval(timer.interval);
    const btn = $('timer-toggle');
    if (btn) { btn.textContent = t('timerStart'); btn.title = t('timerStartTitle'); btn.className = 'timer-btn start'; }
    updateTimerDisplay();
}

// Таймер видно лише тоді, коли відкрито сторінку з текстом; кнопка «додати текст» і «Меню» видно завжди
function updateTimerVisibility() {
    const hide = currentPageIndex === null;
    const box = $('pwa-timer');
    if (box) box.hidden = hide;
    const bar = $('timer-progress');
    if (bar) bar.hidden = hide;
    const limitBtn = $('timer-limit-btn');
    if (limitBtn) limitBtn.hidden = hide;
    const addBtn = $('add-tab-btn');
    if (addBtn) addBtn.hidden = false;
    const menuBtn = $('menu-btn');
    if (menuBtn) menuBtn.hidden = false;
    if (hide) closeLimitEditor();
}

/* ---------- Закладки й кнопка «+» ховаються під час прокрутки вниз і з'являються при підведенні курсора до лівого краю ---------- */
function setupScrollHiding() {
    const HIDE_AFTER = 12; // px: скільки прокрутити, щоб сховати
    const SHOW_BELOW = 4;  // px: показуємо лише коли сторінка майже на самому початку
    const EDGE_REVEAL_X = 22; // px від лівого краю (від 5px до краю з запасом для зручності)
    let hidden = false;
    let revealed = false;
    let waiting = false;

    const setRevealed = (next) => {
        if (revealed === next) return;
        revealed = next;
        document.body.classList.toggle('edge-reveal', next);
        if (next) syncTabMarquees();
    };

    const getTimerZoneRange = () => {
        let top = 0;
        let bottom = 130;
        const limitBtn = $('timer-limit-btn');
        const timerBox = $('pwa-timer');
        if (limitBtn && !limitBtn.hidden && typeof limitBtn.getBoundingClientRect === 'function') {
            const r = limitBtn.getBoundingClientRect();
            if (r.height > 0) top = Math.min(top, Math.max(0, r.top - 10));
        }
        if (timerBox && !timerBox.hidden && typeof timerBox.getBoundingClientRect === 'function') {
            const r = timerBox.getBoundingClientRect();
            if (r.height > 0) bottom = Math.max(bottom, r.bottom + 8);
        }
        return { top, bottom };
    };

    const isInsideSidebarControls = (x, y, target) => {
        if (target && target.closest && target.closest('#pwa-timer, #add-tab-btn, #side-tabs, #timer-limit-btn, #timer-limit-pop, #menu-btn')) {
            return true;
        }
        for (const id of ['timer-limit-btn', 'pwa-timer', 'add-tab-btn', 'side-tabs', 'timer-limit-pop']) {
            const el = $(id);
            if (!el || el.hidden || typeof el.getBoundingClientRect !== 'function') continue;
            const r = el.getBoundingClientRect();
            if (r.width > 0 && r.height > 0 && x >= 0 && x <= r.right + 12 && y >= r.top - 6 && y <= r.bottom + 6) {
                return true;
            }
        }
        return false;
    };

    const applyScrollHiding = (y) => {
        if (!hidden && y > HIDE_AFTER) { hidden = true; document.body.classList.add('scrolled-down'); }
        else if (hidden && y <= SHOW_BELOW) {
            hidden = false;
            document.body.classList.remove('scrolled-down');
            setRevealed(false);
        }
    };

    syncScrollHiding = () => applyScrollHiding(getScrollY());

    const update = () => {
        waiting = false;
        const y = getScrollY();
        if (currentPageIndex !== null && pages[currentPageIndex]) {
            pageScrolls[currentPageIndex] = y;
            scheduleSavePageScrolls();
        }
        applyScrollHiding(y);
    };
    window.addEventListener('scroll', () => {
        if (!waiting) {
            waiting = true;
            if (typeof requestAnimationFrame === 'function') requestAnimationFrame(update);
            else update();
        }
    }, { passive: true });
    document.addEventListener('mousemove', (e) => {
        if (!hidden) return;
        const x = e.clientX;
        const y = e.clientY;
        const zone = getTimerZoneRange();
        const inEdgeTimerZone = x >= 0 && x <= EDGE_REVEAL_X && y >= zone.top && y <= zone.bottom;
        const pop = $('timer-limit-pop');
        const popOpen = pop && !pop.hidden;
        if (revealed) {
            if (!inEdgeTimerZone && !popOpen && !isInsideSidebarControls(x, y, e.target)) {
                setRevealed(false);
            }
        } else if (inEdgeTimerZone) {
            setRevealed(true);
        }
    }, { passive: true });
    document.addEventListener('mouseleave', () => {
        const pop = $('timer-limit-pop');
        if (revealed && (!pop || pop.hidden)) setRevealed(false);
    });
    window.addEventListener('resize', () => {
        syncSidebarWidth();
    });
    update();
}

/* ---------- Версія, service worker ---------- */
async function displayVersion() {
    const el = $('app-version');
    if (!el) return;
    try {
        let text = '';
        if (window.caches && typeof caches.open === 'function' && typeof caches.keys === 'function') {
            const keys = await caches.keys();
            const appKey = keys.find(k => k.startsWith('bible-app-'));
            if (appKey) {
                const c = await caches.open(appKey);
                const cached = await c.match('sw.js', { ignoreSearch: true, ignoreVary: true });
                if (cached) text = await cached.text();
            }
        }
        if (!text && window.caches && typeof caches.match === 'function') {
            const cached = await caches.match('sw.js', { ignoreSearch: true, ignoreVary: true });
            if (cached) text = await cached.text();
        }
        if (!text && typeof fetch === 'function') {
            const response = await fetch('sw.js', { cache: 'no-store' });
            if (response && response.ok) text = await response.text();
        }
        const m = text.match(/v\d+\.\d+/);
        if (m) el.textContent = m[0];
    } catch (e) {
        console.warn('Не вдалося зчитати версію з sw.js');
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
    const welcomeBtn = $('welcome-install-btn');
    if (welcomeBtn) welcomeBtn.hidden = installed;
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

function openWelcomeDialog() {
    closeLangMenu();
    closeLimitEditor();
    const dialog = $('welcomeDialog');
    if (dialog) dialog.style.display = 'flex';
}

function closeWelcomeDialog(opts) {
    const dialog = $('welcomeDialog');
    if (dialog) dialog.style.display = 'none';
    if (!opts || opts.markSeen !== false) {
        markWelcomeSeen(opts);
    }
}

function openMenuDialog() {
    closeWelcomeDialog();
    closeLangMenu();
    closeLimitEditor();
    closeAbbrMenu();
    closeMenuLangList();
    const dialog = $('menuDialog');
    if (dialog) dialog.style.display = 'flex';
}

function closeMenuDialog() {
    closeAbbrMenu();
    closeMenuLangList();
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

function toggleAbbrMenu() {
    const menu = $('abbr-menu');
    const toggleBtn = $('menu-abbr-toggle');
    if (!menu || !toggleBtn) return;
    const opening = menu.hidden;
    if (opening) closeMenuLangList();
    menu.hidden = !opening;
    toggleBtn.setAttribute('aria-expanded', opening ? 'true' : 'false');
}

function toggleMenuLangList() {
    const list = $('menu-lang-list');
    const toggleBtn = $('menu-lang-toggle');
    if (!list || !toggleBtn) return;
    const opening = list.hidden;
    if (opening) closeAbbrMenu();
    list.hidden = !opening;
    toggleBtn.setAttribute('aria-expanded', opening ? 'true' : 'false');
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
        showNoticeDialog(t('welcomeInstallHint'));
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
        closeLimitEditor();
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
    const welcomeLangList = $('welcome-lang-list');
    if (welcomeLangList) {
        welcomeLangList.querySelectorAll('.welcome-lang-btn').forEach((btn) => {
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
    if (!opts || !opts.skipIdbSync) idbSavePrefs();
    loadBibleForLang(lang);
    updateLangSwitcher();
    if (currentPageIndex !== null && (!opts || !opts.skipPageReload)) {
        loadPage(currentPageIndex);
    }
}

function applyLanguage(lang, opts) {
    if (!SUPPORTED_LANGS.includes(lang)) lang = DEFAULT_LANG;
    currentLang = lang;
    try { localStorage.setItem(LANG_STORAGE_KEY, lang); } catch (e) { /* ignore */ }
    if (document.documentElement) document.documentElement.lang = lang;

    if (!hasCustomBibleLang()) {
        bibleLang = lang;
        loadBibleForLang(lang);
    }
    if (!opts || !opts.skipIdbSync) idbSavePrefs();
    updateLangSwitcher();

    const verLabel = $('app-version-label');
    if (verLabel) verLabel.textContent = t('versionLabel');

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
    const saveBtn = $('saveBtn');
    if (saveBtn) saveBtn.textContent = t('saveBtn');
    const cancelBtn = $('cancelBtn');
    if (cancelBtn) cancelBtn.textContent = t('cancelBtn');
    const importBtn = $('importFileBtn');
    if (importBtn) {
        importBtn.textContent = t('uploadBtn');
        importBtn.title = t('fileHint');
    }

    const bar = $('timer-progress');
    if (bar) bar.setAttribute('aria-label', t('progressAria'));
    const limitBtn = $('timer-limit-btn');
    if (limitBtn) limitBtn.title = t('limitBtnTitle');
    const pop = $('timer-limit-pop');
    if (pop) pop.setAttribute('aria-label', t('limitPopAria'));
    const limitSave = $('timer-limit-save');
    if (limitSave) limitSave.textContent = t('limitSaveBtn');
    refreshLimitLabel();

    const resetTimerBtn = $('resetTimerBtn');
    if (resetTimerBtn) {
        resetTimerBtn.title = t('resetTimerTitle');
        resetTimerBtn.setAttribute('aria-label', t('resetTimerTitle'));
    }
    const timerToggle = $('timer-toggle');
    if (timerToggle) {
        timerToggle.textContent = timer.running ? t('timerStop') : t('timerStart');
        timerToggle.title = timer.running ? t('timerStopTitle') : t('timerStartTitle');
    }

    const installBtn = $('install-app-btn');
    if (installBtn) installBtn.textContent = t('installBtn');
    const welcomeInstallBtn = $('welcome-install-btn');
    if (welcomeInstallBtn) welcomeInstallBtn.textContent = t('installBtn');
    const welcomeTitle = $('welcome-title');
    if (welcomeTitle) welcomeTitle.textContent = t('welcomeDialogTitle');
    const welcomeDesc = $('welcome-desc');
    if (welcomeDesc) welcomeDesc.textContent = t('welcomeDialogDesc');
    const welcomeLangTitle = $('welcome-lang-title');
    if (welcomeLangTitle) welcomeLangTitle.textContent = t('menuLangBtn');
    const welcomeLangHint = $('welcome-lang-hint');
    if (welcomeLangHint) welcomeLangHint.textContent = t('welcomeLangHint');
    const welcomeAddTitle = $('welcome-add-title');
    if (welcomeAddTitle) welcomeAddTitle.textContent = t('welcomeAddTitle');
    const welcomeAddHint = $('welcome-add-hint');
    if (welcomeAddHint) welcomeAddHint.textContent = t('welcomeAddHint');
    const welcomeInstallTitle = $('welcome-install-title');
    if (welcomeInstallTitle) welcomeInstallTitle.textContent = t('welcomeInstallTitle');
    const welcomeInstallHint = $('welcome-install-hint');
    if (welcomeInstallHint) welcomeInstallHint.textContent = t('welcomeInstallHint');
    const welcomeAddBtn = $('welcome-add-btn');
    if (welcomeAddBtn) welcomeAddBtn.textContent = t('emptyAddBtn');
    const welcomeXBtn = $('welcome-x-btn');
    if (welcomeXBtn) welcomeXBtn.setAttribute('aria-label', t('iosInstallClose'));
    const iosTitle = $('ios-install-title');
    if (iosTitle) iosTitle.textContent = t('iosInstallTitle');
    const iosSteps = $('ios-install-steps');
    if (iosSteps) iosSteps.textContent = t('iosInstallSteps');
    const iosClose = $('ios-install-close');
    if (iosClose) iosClose.textContent = t('iosInstallClose');

    const menuBtn = $('menu-btn');
    if (menuBtn) {
        menuBtn.textContent = '☰';
        menuBtn.setAttribute('aria-label', t('menuBtn'));
        menuBtn.title = t('menuBtnTitle');
    }
    const menuTitle = $('menu-dialog-title');
    if (menuTitle) menuTitle.textContent = t('menuBtn');
    const menuLangToggle = $('menu-lang-toggle');
    if (menuLangToggle) menuLangToggle.textContent = t('menuLangBtn');
    const menuInstallBtn = $('menu-install-btn');
    if (menuInstallBtn) menuInstallBtn.textContent = t('menuInstallBtn');
    const menuClose = $('menu-close');
    if (menuClose) menuClose.textContent = t('iosInstallClose');
    const menuAbbrToggle = $('menu-abbr-toggle');
    if (menuAbbrToggle) {
        menuAbbrToggle.textContent = t('abbrBtn');
        menuAbbrToggle.title = t('abbrBtnTitle');
    }
    const aboutBtn = $('about-btn');
    if (aboutBtn) aboutBtn.textContent = t('aboutBtn');
    const aboutTitle = $('about-title');
    if (aboutTitle) aboutTitle.textContent = t('aboutTitle');
    const aboutDesc = $('about-description');
    if (aboutDesc) aboutDesc.textContent = t('aboutDescription');
    const aboutUpdateBtn = $('about-update-btn');
    if (aboutUpdateBtn) aboutUpdateBtn.textContent = t('aboutUpdateBtn');
    const aboutClose = $('about-close');
    if (aboutClose) aboutClose.textContent = t('iosInstallClose');

    const abbrClose = $('abbr-close');
    if (abbrClose) abbrClose.textContent = t('iosInstallClose');
    const abbrDialog = $('abbrDialog');
    if (abbrDialog && abbrDialog.style.display === 'flex') {
        const abbrTitle = $('abbr-dialog-title');
        if (abbrTitle) abbrTitle.textContent = t('abbrDialogTitle', LANG_DISPLAY_NAMES[abbrDialogLang] || abbrDialogLang);
    }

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

    on('add-tab-btn', 'click', openAddDialog);
    on('menu-btn', 'click', openMenuDialog);
    on('menu-close', 'click', closeMenuDialog);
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
    on('menu-install-btn', 'click', () => { closeMenuDialog(); openWelcomeDialog(); });
    on('about-btn', 'click', openAboutDialog);
    on('about-update-btn', 'click', () => { closeAboutDialog(); resetAppCache(); });
    on('about-close', 'click', closeAboutDialog);
    const aboutDialog = $('aboutDialog');
    if (aboutDialog) {
        aboutDialog.addEventListener('click', (e) => {
            if (e.target === aboutDialog) closeAboutDialog();
        });
    }
    on('abbr-close', 'click', closeAbbrDialog);
    const abbrDialogEl = $('abbrDialog');
    if (abbrDialogEl) {
        abbrDialogEl.addEventListener('click', (e) => {
            if (e.target === abbrDialogEl) closeAbbrDialog();
        });
    }

    on('welcome-install-btn', 'click', handleInstallClick);
    on('welcome-add-btn', 'click', () => { closeWelcomeDialog(); openAddDialog(); });
    on('welcome-x-btn', 'click', () => closeWelcomeDialog());
    const welcomeDialog = $('welcomeDialog');
    if (welcomeDialog) {
        welcomeDialog.addEventListener('click', (e) => {
            if (e.target === welcomeDialog) closeWelcomeDialog();
        });
    }
    const welcomeLangList = $('welcome-lang-list');
    if (welcomeLangList) {
        welcomeLangList.addEventListener('click', (e) => {
            const btn = e.target.closest('.welcome-lang-btn');
            if (btn && btn.dataset.lang) {
                applyLanguage(btn.dataset.lang);
            }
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
    $('inputArea').addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); saveNewPage(); }
    });
    $('pageTitle').addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); $('inputArea').focus(); }
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && $('addDialog').style.display === 'flex') closeAddDialog();
        if (e.key === 'Escape' && $('welcomeDialog') && $('welcomeDialog').style.display === 'flex') closeWelcomeDialog();
        if (e.key === 'Escape' && $('menuDialog') && $('menuDialog').style.display === 'flex') closeMenuDialog();
        if (e.key === 'Escape' && $('iosInstallDialog') && $('iosInstallDialog').style.display === 'flex') closeIosInstallDialog();
        if (e.key === 'Escape' && $('aboutDialog') && $('aboutDialog').style.display === 'flex') closeAboutDialog();
        if (e.key === 'Escape' && $('abbrDialog') && $('abbrDialog').style.display === 'flex') closeAbbrDialog();
        if (e.key === 'Escape' && $('confirmDialog') && $('confirmDialog').style.display === 'flex') closeConfirmDialog();
        if (e.key === 'Escape' && $('lang-menu') && !$('lang-menu').hidden) closeLangMenu();
    });

    const tabs = $('side-tabs');
    tabs.addEventListener('click', (e) => {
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
        updateTimerDisplay();
        if (document.visibilityState === 'hidden') {
            saveCurrentPageScroll();
        } else if (document.visibilityState === 'visible' && 'serviceWorker' in navigator && typeof navigator.serviceWorker.getRegistration === 'function') {
            navigator.serviceWorker.getRegistration()
                .then(reg => reg && typeof reg.update === 'function' && reg.update())
                .catch(() => {});
        }
    });
    window.addEventListener('pagehide', saveCurrentPageScroll);
    setupScrollHiding();
    setupFileImport();
    setupTimerProgress();
    setupPwaInstall();

    resetTimer();
    applyLanguage(currentLang, { skipPageReload: true, skipIdbSync: true });
    loadBibleForLang(bibleLang);
    if (pages.length) loadPage(0); else showEmptyState();
    if (pages.length === 0 && !hasSeenWelcome()) openWelcomeDialog();
    window.__idbSyncPromise = syncWithIDB();

    if ('serviceWorker' in navigator) {
        const hadController = !!navigator.serviceWorker.controller;
        let refreshing = false;
        navigator.serviceWorker.addEventListener('controllerchange', () => {
            if (hadController && !refreshing) {
                refreshing = true;
                window.location.reload();
            } else if (!hadController) {
                displayVersion();
            }
        });
        navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((reg) => {
            if (!reg) return;
            if (reg.waiting && hadController && typeof reg.waiting.postMessage === 'function') {
                reg.waiting.postMessage({ type: 'SKIP_WAITING' });
            }
            if (typeof reg.addEventListener === 'function') {
                reg.addEventListener('updatefound', () => {
                    const nw = reg.installing;
                    if (!nw || typeof nw.addEventListener !== 'function') return;
                    nw.addEventListener('statechange', () => {
                        if (nw.state === 'installed' && reg.waiting && hadController && typeof reg.waiting.postMessage === 'function') {
                            reg.waiting.postMessage({ type: 'SKIP_WAITING' });
                        }
                    });
                });
            }
            if (typeof reg.update === 'function') reg.update().catch(() => {});
        }).catch(err => console.error('SW:', err));
    }
    window.addEventListener('online', () => {
        if (!bibleCache[bibleLang]) loadBibleForLang(bibleLang);
        preloadOfflineFileSupport();
    });
    if (typeof window.caches !== 'undefined') {
        setTimeout(preloadOfflineFileSupport, 800);
    }
    requestPersistentStorage();
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(syncSidebarWidth).catch(() => {});
    }
    window.addEventListener('load', syncSidebarWidth);
    displayVersion();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
