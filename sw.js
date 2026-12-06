const CACHE_NAME = 'bible-app-v1.0226';
const DATA_CACHE = 'bible-data-v1';

// Оболонка застосунку — невеликі файли, необхідні для миттєвого запуску офлайн
const CORE_ASSETS = [
  './',
  './index.html',
  './style.css',
  './textPage.js',
  './importFile.js',
  './manifest.webmanifest',
  './sw.js'
];

// Другорядні файли оболонки (помилка завантаження не блокує установку офлайн)
const OPTIONAL_ASSETS = [
  './fone.jpg',
  './icon192.png',
  './icon512.png'
];

// Великі дані та офлайн-бібліотеки (зберігаються між оновленнями версії)
const DATA_ASSETS = [
  './bibleText.json',
  './vendor/fflate.min.js',
  './vendor/pdf.min.js',
  './vendor/pdf.worker.min.js'
];

const DATA_PATH_RE = /\/(?:bibleText(?:EN|RU|ES)?\.json|vendor\/(?:fflate\.min|pdf\.min|pdf\.worker\.min)\.js)$/;

// cache: 'reload' — під час установки йдемо в обхід HTTP-кешу браузера/CDN, щоб у кеш застосунку
// гарантовано потрапили файли однієї, свіжої версії (а не суміш старих і нових)
const fresh = (url) => new Request(url, { cache: 'reload' });

// Прибираємо прапор redirected, щоб браузер не блокував кешовані навігаційні відповіді офлайн
async function cleanResponse(response) {
  if (!response || !response.redirected) return response;
  const body = await response.arrayBuffer();
  return new Response(body, {
    status: response.status,
    statusText: response.statusText,
    headers: new Headers(response.headers)
  });
}

async function cacheInto(cache, reqOrUrl, forceReload) {
  const req = forceReload && typeof reqOrUrl === 'string' ? fresh(reqOrUrl) : reqOrUrl;
  const response = await fetch(req);
  if (!response || !response.ok) throw new Error('HTTP ' + (response && response.status));
  const clean = await cleanResponse(response);
  await cache.put(typeof reqOrUrl === 'string' ? reqOrUrl : req, clean);
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const appCache = await caches.open(CACHE_NAME);
    await Promise.all(CORE_ASSETS.map(url => cacheInto(appCache, url, true)));
    await Promise.allSettled(OPTIONAL_ASSETS.map(url => cacheInto(appCache, url, true)));

    const dataCache = await caches.open(DATA_CACHE);
    await Promise.allSettled(DATA_ASSETS.map(async (url) => {
      const existing = await dataCache.match(url, { ignoreSearch: true });
      if (!existing) await cacheInto(dataCache, url, false);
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
  })());
});

// Усе віддається з локального кешу: застосунок відкривається миттєво й працює без інтернету.
// Нова версія підхоплюється, коли змінюється CACHE_NAME вище.
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const isDataAsset = DATA_PATH_RE.test(url.pathname);

  event.respondWith((async () => {
    const targetCacheName = isDataAsset ? DATA_CACHE : CACHE_NAME;
    const targetCache = await caches.open(targetCacheName);
    let cached = await targetCache.match(request, { ignoreSearch: true });
    if (!cached) {
      cached = await caches.match(request, { ignoreSearch: true });
    }
    if (cached) {
      return cached.redirected ? cleanResponse(cached) : cached;
    }

    try {
      const response = await fetch(request);
      if (response && response.ok && (response.type === 'basic' || response.type === 'cors')) {
        const clean = await cleanResponse(response.clone());
        targetCache.put(request, clean).catch(() => {});
      }
      return response;
    } catch (err) {
      if (request.mode === 'navigate' || request.destination === 'document') {
        const fallback =
          await targetCache.match('./index.html', { ignoreSearch: true }) ||
          await targetCache.match('./', { ignoreSearch: true }) ||
          await caches.match('./index.html', { ignoreSearch: true }) ||
          await caches.match('./', { ignoreSearch: true });
        if (fallback) {
          return fallback.redirected ? cleanResponse(fallback) : fallback;
        }
      }
      return new Response('Ресурс недоступний офлайн', {
        status: 503,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      });
    }
  })());
});
