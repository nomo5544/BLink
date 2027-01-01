const CACHE_NAME = 'bible-app-1.12.289';
const DATA_CACHE = 'bible-data-v1';

// Оболонка застосунку — невеликі файли, необхідні для миттєвого запуску офлайн
const CORE_ASSETS = [
  './',
  './index.html',
  './style.css',
  './bibleI18nData.js',
  './bibleRefs.js',
  './pageStorage.js',
  './textPage.js',
  './importFile.js',
  './manifest.webmanifest',
  './sw.js'
];

// Другорядні файли оболонки (помилка завантаження не блокує установку офлайн)
const OPTIONAL_ASSETS = [
  './icon192.png',
  './icon512.png'
];

// Бібліотеки імпорту файлів (обов'язкові для офлайн-роботи Word і PDF)
const VENDOR_ASSETS = [
  './vendor/fflate.min.js',
  './vendor/pdf.min.js',
  './vendor/pdf.worker.min.js'
];

// Великі тексти Біблії (зберігаються між оновленнями; не блокують активацію оболонки)
const DATA_ASSETS = [
  './bibleTextUK.json'
];

const DATA_PATH_RE = /\/(?:bibleText(?:UK|EN|RU|ES|PL)\.json|vendor\/(?:fflate\.min|pdf\.min|pdf\.worker\.min)\.js)$/;
const MATCH_OPTS = { ignoreSearch: true, ignoreVary: true };

// cache: 'reload' — під час установки йдемо в обхід HTTP-кешу браузера/CDN, щоб у кеш застосунку
// гарантовано потрапили файли однієї, свіжої версії (а не суміш старих і нових)
const fresh = (url) => new Request(url, { cache: 'reload' });

function isValidResponseForUrl(urlOrPath, response) {
  if (!response || !response.ok) return false;
  const ct = (response.headers && response.headers.get('content-type') || '').toLowerCase();
  if (/\.(?:js|json)(?:$|\?)/i.test(String(urlOrPath)) && ct.includes('text/html')) return false;
  return true;
}

// Прибираємо прапор redirected, щоб браузер не блокував кешовані навігаційні відповіді офлайн
async function cleanResponse(response) {
  if (!response || !response.redirected) return response;
  const body = await response.arrayBuffer();
  const headers = new Headers(response.headers);
  headers.delete('content-encoding');
  headers.delete('content-length');
  return new Response(body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}

async function cacheInto(cache, reqOrUrl, forceReload) {
  const req = forceReload && typeof reqOrUrl === 'string' ? fresh(reqOrUrl) : reqOrUrl;
  const response = await fetch(req);
  const urlStr = typeof reqOrUrl === 'string' ? reqOrUrl : req.url;
  if (!isValidResponseForUrl(urlStr, response)) {
    throw new Error('HTTP ' + (response && response.status));
  }
  const clean = await cleanResponse(response);
  await cache.put(typeof reqOrUrl === 'string' ? reqOrUrl : req, clean);
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const appCache = await caches.open(CACHE_NAME);
    await Promise.all(CORE_ASSETS.map(url => cacheInto(appCache, url, true)));
    await Promise.allSettled(OPTIONAL_ASSETS.map(url => cacheInto(appCache, url, true)));

    const dataCache = await caches.open(DATA_CACHE);
    await Promise.all(VENDOR_ASSETS.map(async (url) => {
      const existing = await dataCache.match(url, MATCH_OPTS);
      if (!isValidResponseForUrl(url, existing)) await cacheInto(dataCache, url, false);
    }));

    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter(name => name.startsWith('bible-app-') && name !== CACHE_NAME)
      .map(name => caches.delete(name)));
    await self.clients.claim();
    const dataCache = await caches.open(DATA_CACHE);
    Promise.allSettled(DATA_ASSETS.map(async (url) => {
      const existing = await dataCache.match(url, MATCH_OPTS);
      if (!isValidResponseForUrl(url, existing)) await cacheInto(dataCache, url, false);
    }));
  })());
});

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// Усе віддається з локального кешу: застосунок відкривається миттєво й працює без інтернету.
// Нова версія підхоплюється, коли змінюється CACHE_NAME вище.
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  if (request.cache === 'only-if-cached' && request.mode !== 'same-origin') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.searchParams.has('_')) return;

  const isDataAsset = DATA_PATH_RE.test(url.pathname);
  const bypassCacheRead = request.cache === 'no-store' || (request.cache === 'reload' && request.mode !== 'navigate');
  if (request.mode === 'navigate' && request.cache === 'reload' && self.registration && typeof self.registration.update === 'function') {
    self.registration.update().catch(() => {});
  }

  event.respondWith((async () => {
    const targetCacheName = isDataAsset ? DATA_CACHE : CACHE_NAME;
    const targetCache = await caches.open(targetCacheName);

    const matchExactFromCache = async () => {
      let cached = await targetCache.match(request, MATCH_OPTS);
      if (!cached) {
        cached = await caches.match(request, MATCH_OPTS);
      }
      if (cached && isValidResponseForUrl(url.pathname, cached)) {
        return cached.redirected ? cleanResponse(cached) : cached;
      }
      return null;
    };

    const matchNavigationFallback = async () => {
      if (request.mode === 'navigate' || request.destination === 'document') {
        const appCache = await caches.open(CACHE_NAME);
        const fallback =
          await appCache.match('./index.html', MATCH_OPTS) ||
          await appCache.match('./', MATCH_OPTS) ||
          await caches.match('./index.html', MATCH_OPTS) ||
          await caches.match('./', MATCH_OPTS);
        if (fallback) {
          return fallback.redirected ? cleanResponse(fallback) : fallback;
        }
      }
      return null;
    };

    if (!bypassCacheRead) {
      const cached = await matchExactFromCache();
      if (cached) return cached;
    }

    try {
      const response = await fetch(request);
      if (isValidResponseForUrl(url.pathname, response) && (response.type === 'basic' || response.type === 'cors')) {
        const clean = await cleanResponse(response.clone());
        targetCache.put(request, clean).catch(() => {});
      }
      if (!isValidResponseForUrl(url.pathname, response)) {
        const fallback = (await matchExactFromCache()) || (await matchNavigationFallback());
        if (fallback) return fallback;
      }
      return response;
    } catch (err) {
      const fallback = (await matchExactFromCache()) || (await matchNavigationFallback());
      if (fallback) return fallback;
      return new Response('Ресурс недоступний офлайн', {
        status: 503,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      });
    }
  })());
});
