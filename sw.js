const CACHE = 'camera-v2';
const FILES = ['./', 'index.html', 'manifest.json', 'icon.png'];
self.addEventListener('install', e => { self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks =>
  Promise.all(ks.filter(k => k.startsWith('camera-') && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
// 저장본을 바로 보여주고, 인터넷이 되면 뒤에서 새 버전을 받아 둠
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const cache = caches.open(CACHE);
  const fresh = cache.then(c => fetch(e.request, { cache: 'no-cache' }).then(async r => {
    if (r.ok) await c.put(e.request, r.clone()); return r; }));
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(cache.then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fresh));
});
