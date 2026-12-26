// Cambia el número de versión cada vez que se publique una actualización.
const CACHE = 'olimpian-3';
const FILES = ['./', 'index.html', 'styles.css', 'manifest.webmanifest', 'icons/180.png', 'icons/192.png', 'icons/512.png', ...['app', 'catalog', 'engine', 'store', 'timer', 'charts', 'figures'].map(f => `js/${f}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('olimpian-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
