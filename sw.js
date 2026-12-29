// Opens the app without internet. Online, it always tries the newest copy first.
const C = 'tox-cards';
const FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith((async () => {
    const cache = await caches.open(C), old = await cache.match(key);
    const net = fetch(e.request).then(r => { if (r.ok) cache.put(key, r.clone()); return r.ok || !old ? r : old; });
    if (!old) return net;
    e.waitUntil(net.catch(() => { }));
    return Promise.race([net.catch(() => old), new Promise(r => setTimeout(() => r(old), 4000))]);
  })());
});
