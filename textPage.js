/* Bible Text Viewer — інтерфейс, вкладки, таймер, налаштування та ініціалізація. */

window.BibleI18n = {
    getLang: () => currentLang,
    setLang: (lang) => applyLanguage(lang),
    getBibleLang: () => bibleLang,
    setBibleLang: (lang) => applyBibleLanguage(lang),
    t
};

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
const APP_VERSION = '1.12.289';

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
        const shellUrls = ['./', 'index.html', 'style.css', 'bibleI18nData.js', 'bibleRefs.js', 'pageStorage.js', 'textPage.js', 'importFile.js', 'manifest.webmanifest', 'sw.js'];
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
        window.removeEventListener('pointermove', onTabPointerMove);
        window.removeEventListener('pointerup', onTabPointerUp);
        window.removeEventListener('pointercancel', onTabPointerCancel);
        window.removeEventListener('blur', onTabPointerCancel);
        window.removeEventListener('touchmove', onTabTouchMove);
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
    function onTabTouchMove(e) {
        if (pointerDrag && pointerDrag.active && e.cancelable) {
            e.preventDefault();
        }
    }
    function onTabPointerMove(e) {
        if (!pointerDrag) return;
        if (pointerDrag.pointerId !== undefined && e.pointerId !== undefined && e.pointerId !== pointerDrag.pointerId) return;
        const clientX = Number.isFinite(e.clientX) ? e.clientX : pointerDrag.startX;
        const clientY = Number.isFinite(e.clientY) ? e.clientY : pointerDrag.startY;
        if (!pointerDrag.active) {
            const dist = Math.hypot(clientX - pointerDrag.startX, clientY - pointerDrag.startY);
            const threshold = pointerDrag.isTouch ? 8 : 5;
            if (dist < threshold) return;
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
    tabs.addEventListener('contextmenu', (e) => {
        if (pointerDrag && (pointerDrag.active || pointerDrag.isTouch)) {
            e.preventDefault();
        }
    });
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
        pointerDrag = {
            pointerId: e.pointerId,
            fromIdx,
            startX,
            startY,
            isTouch,
            active: false
        };
        window.addEventListener('pointermove', onTabPointerMove);
        window.addEventListener('pointerup', onTabPointerUp);
        window.addEventListener('pointercancel', onTabPointerCancel);
        window.addEventListener('blur', onTabPointerCancel);
        window.addEventListener('touchmove', onTabTouchMove, { passive: false });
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
