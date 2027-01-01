/* Bible Text Viewer — трирівневе локальне збереження документів і позицій прокрутки. */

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
