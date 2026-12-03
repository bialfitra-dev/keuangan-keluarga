// Service worker: tampilan bisa dibuka tanpa internet; data tetap butuh internet.
const V = 'keuangan-v6';
const SHELL = ['./', './index.html', './config.js', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (u.hostname.endsWith('google.com') || u.hostname.endsWith('googleusercontent.com')) return; // API: selalu ke jaringan
  if (u.origin === location.origin) { // jaringan dulu supaya pembaruan cepat tampil; cadangan dari cache
    e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); return res; })
      .catch(() => caches.match(r).then(m => m || caches.match('./index.html'))));
    return;
  }
  if (u.hostname === 'cdnjs.cloudflare.com') { // pustaka grafik/ekspor: cache lalu perbarui
    e.respondWith(caches.open(V).then(c => c.match(r).then(m => {
      const f = fetch(r).then(res => { c.put(r, res.clone()); return res; }).catch(() => m);
      return m || f;
    })));
  }
});
