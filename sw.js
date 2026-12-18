// ============================================================
//  Service worker: permite jugar SIN INTERNET.
//  Guarda el juego y los textos en el dispositivo la primera vez.
//  Si cambias archivos del juego, sube el número de VERSION.
// ============================================================
const VERSION = 'hl-v1.3.0';
const CORE = [
  './', './index.html', './manifest.webmanifest', './styles.css',
  './app.js', './config.js', './backend.js', './store.js', './avatar.js', './audio.js',
  './progression.js', './ui.js', './reader.js', './dashboard.js',
  './games.js', './trials.js', './group.js', './wordgym.js', './evaluaciones.js', './viewer.js', './saber.js', './pauta.js', './ranking.js', './contenidos.js', './palabras.js', './diccionario.json',
  './icon.svg', './icon-192.png', './icon-512.png',
  './ona.jpg', './mafalda.jpg', './vader.jpg', './haruko.jpg', './rize.jpg', './isolina.jpg',
  './index.json',
  ...Array.from({ length: 14 }, (_, i) => `./level-${String(i + 1).padStart(2, '0')}.json`),
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => Promise.all(CORE.map((u) => c.add(u).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // Datos en línea de Supabase: siempre a la red (el juego guarda una copia local por su cuenta)
  if (url.hostname.endsWith('supabase.co') || url.hostname.endsWith('supabase.in')) return;
  // Contenido y archivos del juego: red primero, copia guardada si no hay internet
  e.respondWith(
    // cache: 'no-cache' obliga a preguntar a GitHub si hay una versión nueva (evita archivos viejos)
    fetch(e.request, url.origin === location.origin ? { cache: 'no-cache' } : undefined).then((res) => {
      if (res && res.ok && (url.origin === location.origin || /jsdelivr|googleapis|gstatic/.test(url.hostname))) {
        const copy = res.clone(); caches.open(VERSION).then((c) => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('./index.html')))
  );
});
