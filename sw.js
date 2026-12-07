/* Mekor Chaim Shiurim — service worker v4.1.2
   Loaded on its own or via OneSignalSDKWorker.js (importScripts), so keep it self-contained. */
const VERSION = '4.1.2';
const SHELL = 'mc-shell-' + VERSION;
const THUMBS = 'mc-thumbs-v1';
const THUMB_LIMIT = 160;
const PRECACHE = [
  './', './index.html', './manifest.json',
  './assets/app.css?v=' + VERSION, './assets/app.js?v=' + VERSION, './assets/i18n.js?v=' + VERSION,
  './icon-192.png', './icon-512.png', './icon-maskable-512.png'
];
// live content: always try the network first so edits show up right away
const LIVE = /\/(site|audio)\.json$/;

self.addEventListener('install', e => {
  self.skipWaiting();
  // one missing file must not cost the whole offline copy, so each is cached on its own
  e.waitUntil(caches.open(SHELL).then(c => Promise.allSettled(PRECACHE.map(u => c.add(new Request(u, { cache: 'reload' }))))));
});

// the page asks which version this worker serves, so it offers a refresh only for real updates
self.addEventListener('message', e => { if (e.data === 'mc-version' && e.ports && e.ports[0]) e.ports[0].postMessage(VERSION); });

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith('mc-') && k !== SHELL && k !== THUMBS).map(k => caches.delete(k)));
    if (self.registration.navigationPreload) { try { await self.registration.navigationPreload.enable(); } catch (err) {} }
    await self.clients.claim();
  })());
});

async function trim(cacheName, max) {
  const c = await caches.open(cacheName), keys = await c.keys();
  for (let i = 0; i < keys.length - max; i++) await c.delete(keys[i]);
}

async function networkFirst(e, cacheName, fallbackUrl) {
  const c = await caches.open(cacheName);
  try {
    const pre = e.preloadResponse ? await e.preloadResponse : null;
    const res = pre || await fetch(e.request);
    if (res && res.ok) c.put(fallbackUrl || e.request, res.clone());
    return res;
  } catch (err) {
    return (await c.match(fallbackUrl || e.request, { ignoreSearch: !!fallbackUrl })) || (await caches.match('./index.html')) || Response.error();
  }
}

async function staleWhileRevalidate(e) {
  const c = await caches.open(SHELL), hit = await c.match(e.request);
  const net = fetch(e.request).then(res => { if (res && res.ok) c.put(e.request, res.clone()); return res; }).catch(() => null);
  if (hit) { e.waitUntil(net); return hit; }
  return (await net) || Response.error();
}

async function thumb(e) {
  const c = await caches.open(THUMBS), hit = await c.match(e.request);
  if (hit) return hit;
  try {
    const res = await fetch(e.request);
    if (res && (res.ok || res.type === 'opaque')) { c.put(e.request, res.clone()); e.waitUntil(trim(THUMBS, THUMB_LIMIT)); }
    return res;
  } catch (err) { return Response.error(); }
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith('http')) return;
  const url = new URL(req.url);

  if (url.hostname.endsWith('ytimg.com')) { e.respondWith(thumb(e)); return; }
  if (url.origin !== self.location.origin) return;   // YouTube API, OneSignal, fonts: let the browser handle them
  if (req.headers.has('range')) return;              // audio streaming

  if (req.mode === 'navigate') { e.respondWith(networkFirst(e, SHELL, './index.html')); return; }
  if (LIVE.test(url.pathname)) { e.respondWith(networkFirst(e, SHELL)); return; }
  e.respondWith(staleWhileRevalidate(e));
});
