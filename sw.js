const C = 'anatomie-v3';
self.addEventListener('install', e => e.waitUntil(caches.open(C)
  .then(c => c.addAll(['./', './index.html', './icon.png', './ai.js', './install.js', './manifest.webmanifest', './icon-512.png'].map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(n => n.startsWith('anatomie-') && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const cached = () => caches.match(e.request, { ignoreSearch: true });
  // ai.js nejdřív ze sítě, aby se projevila změna adresy
  if (e.request.url.endsWith('/ai.js'))
    e.respondWith(fetch(e.request, { cache: 'no-store' }).then(r => { if (!r.ok) throw 0; const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)); return r; }).catch(cached));
  else e.respondWith(cached().then(r => r || fetch(e.request)));
});
