// Offline-Cache für Pip V3. Beim nächsten Update den Namen hochzählen (v6, v7 ...).
const CACHE_NAME = 'pip-pocket-home-v14';
const FILES = ['./', './index.html', './species.js','./room.js','./progress.js','./xmas.js','./xmasdeco.js','./fun.js','./shopitems.js','./shop.js','./roomedit.js', './manifest.json', './icon.svg', './icon-192.png', './icon-512.png'];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      // cache:'reload' umgeht den HTTP-Cache von GitHub Pages, damit wirklich die neuen Dateien landen
      .then(cache => Promise.all(FILES.map(f => cache.add(new Request(f, { cache: 'reload' })).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.indexOf('pip-pocket-home-') === 0 && k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Sofort aus dem Cache antworten (schnell, auch offline) und im Hintergrund aktualisieren.
// Eine neue Version erscheint dadurch beim zweiten Öffnen.
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.match(event.request).then(cached => {
      const refresh = fetch(event.request).then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
        }
        return response;
      }).catch(() => null);
      return cached || refresh.then(r => r || caches.match('./index.html'));
    })
  );
});
