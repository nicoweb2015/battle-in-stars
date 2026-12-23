// Guarda el juego para usarlo sin conexión.
// Con internet siempre busca primero la última versión publicada.
const PREFIX = 'battle-in-stars-';
const CACHE = PREFIX + 'v2';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const red = fetch(e.request, { cache: 'no-cache' }).then(async res => {
    if (res.ok) (await caches.open(CACHE)).put(e.request, res.clone());
    return res;
  });
  e.waitUntil(red.catch(() => {}));
  // Si la red falla o tarda más de 4 segundos, usa la copia guardada
  const espera = new Promise((_, no) => setTimeout(no, 4000));
  e.respondWith(
    Promise.race([red, espera]).catch(() =>
      caches.match(e.request, { ignoreSearch: true }).then(hit => hit || red))
  );
});
