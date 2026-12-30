/* Offline cache for GitHub Pages under /laobacha-hecheng/.
   Bump CACHE_VERSION when a published build must drop old files immediately. */
const CACHE_VERSION = 'laobacha-pwa-v2';
const CACHE_NAME = CACHE_VERSION;

const PRECACHE = [
  './',
  './index.html',
  './boot-loader.js',
  './boot-loader.js?v=boot-preload-3',
  './pwa.js',
  './manifest.webmanifest',
  './loading-cover.webp',
  './loading-logo.webp',
  './playtest.js',
  './playtest-local.js',
  './icons/favicon-32.png',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png'
];

function scopeUrl() {
  return self.registration.scope;
}

function inScope(url) {
  return url.origin === self.location.origin && url.href.startsWith(scopeUrl());
}

function cacheKey(request) {
  const url = new URL(typeof request === 'string' ? request : request.url, scopeUrl());
  url.hash = '';
  url.searchParams.delete('retry');
  return url.href;
}

function isCodeAsset(url) {
  const path = url.pathname;
  return path.endsWith('/') || /\.(?:html|js|css|json|webmanifest)$/i.test(path);
}

function isRangeRequest(request) {
  return request.headers.has('range');
}

async function putCache(request, response) {
  if (!response || !response.ok || response.status !== 200) return;
  const cache = await caches.open(CACHE_NAME);
  await cache.put(cacheKey(request), response.clone());
}

async function matchCache(request) {
  const cache = await caches.open(CACHE_NAME);
  const keyed = await cache.match(cacheKey(request));
  if (keyed) return keyed;
  return cache.match(request, { ignoreSearch: false });
}

async function precacheAll() {
  const cache = await caches.open(CACHE_NAME);
  await Promise.all(PRECACHE.map(async (path) => {
    const url = new URL(path, scopeUrl()).href;
    try {
      const response = await fetch(url, { cache: 'reload', credentials: 'same-origin' });
      if (response.ok) await cache.put(url, response);
    } catch (error) {
      console.warn('Precache skipped', path, error);
    }
  }));
}

async function cacheUrls(urls) {
  const unique = [...new Set((urls || []).filter(Boolean))];
  await Promise.all(unique.map(async (href) => {
    try {
      const url = new URL(href, scopeUrl());
      if (!inScope(url) || url.protocol === 'blob:') return;
      const cached = await matchCache(url.href);
      if (cached) return;
      const response = await fetch(url.href, { credentials: 'same-origin', cache: 'reload' });
      await putCache(url.href, response);
    } catch (error) {
      // Keep going so one missing optional file cannot block offline storage.
    }
  }));
}

function parseRange(rangeHeader, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader || '');
  if (!match) return null;
  let start = match[1] === '' ? null : Number(match[1]);
  let end = match[2] === '' ? null : Number(match[2]);
  if (start === null && end === null) return null;
  if (start === null) {
    start = Math.max(0, size - end);
    end = size - 1;
  } else if (end === null || end >= size) {
    end = size - 1;
  }
  if (!Number.isFinite(start) || !Number.isFinite(end) || start > end || start >= size) return null;
  return { start, end };
}

async function sliceCached(cached, rangeHeader) {
  const buffer = await cached.arrayBuffer();
  const range = parseRange(rangeHeader, buffer.byteLength);
  if (!range) {
    return new Response(null, { status: 416, statusText: 'Range Not Satisfiable' });
  }
  const sliced = buffer.slice(range.start, range.end + 1);
  const headers = new Headers(cached.headers);
  headers.set('Content-Range', `bytes ${range.start}-${range.end}/${buffer.byteLength}`);
  headers.set('Content-Length', String(sliced.byteLength));
  headers.set('Accept-Ranges', 'bytes');
  return new Response(sliced, { status: 206, statusText: 'Partial Content', headers });
}

async function networkFirst(request) {
  try {
    const fresh = await fetch(request);
    if (!isRangeRequest(request)) await putCache(request, fresh);
    return fresh;
  } catch (error) {
    const cached = await matchCache(request);
    if (cached) {
      if (isRangeRequest(request)) return sliceCached(cached, request.headers.get('range'));
      return cached;
    }
    if (request.mode === 'navigate') {
      const fallback = await matchCache(new URL('./index.html', scopeUrl()).href)
        || await matchCache(scopeUrl());
      if (fallback) return fallback;
    }
    throw error;
  }
}

async function cacheFirst(request) {
  const cached = await matchCache(request);
  if (cached) {
    if (isRangeRequest(request)) return sliceCached(cached.clone(), request.headers.get('range'));
    fetch(request).then((fresh) => putCache(request, fresh)).catch(() => {});
    return cached;
  }
  const fresh = await fetch(request);
  if (!isRangeRequest(request)) await putCache(request, fresh);
  return fresh;
}

self.addEventListener('install', (event) => {
  event.waitUntil(precacheAll().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  const data = event.data || {};
  if (data.type === 'CACHE_URLS') {
    event.waitUntil(cacheUrls(data.urls));
  }
  if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  let url;
  try {
    url = new URL(request.url);
  } catch (error) {
    return;
  }
  if (!inScope(url)) return;
  if (url.pathname.endsWith('/sw.js')) return;

  if (request.mode === 'navigate' || isCodeAsset(url)) {
    event.respondWith(networkFirst(request));
    return;
  }
  event.respondWith(cacheFirst(request));
});
