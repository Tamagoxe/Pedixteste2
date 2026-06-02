const CACHE = 'app-v3';
const SKIP = [
  'firestore.googleapis.com',
  'firebase',
  'googleapis.com',
  'fonts.gstatic.com',
  'fonts.googleapis.com'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(['./']))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (SKIP.some(s => e.request.url.includes(s))) return;

  e.respondWith(
    caches.match(e.request).then(cached => {
      // Sempre busca versão nova da rede primeiro, cache como fallback
      return fetch(e.request).then(res => {
        if (!res || res.status !== 200 || res.type !== 'basic') return res;
        const clone = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, clone));
        return res;
      }).catch(() => cached);
    })
  );
});
