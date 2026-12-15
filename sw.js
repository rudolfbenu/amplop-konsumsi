// Service worker: menyimpan halaman aplikasi agar bisa dibuka cepat dan tetap terbuka saat sinyal lemah.
// Data dari Supabase TIDAK disimpan di sini; data selalu diambil langsung dari server.

const VERSI = 'amplop-v1';
const ASET = ['/', '/index.html', '/manifest.json', '/icon.svg'];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(VERSI)
      .then((cache) => cache.addAll(ASET))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((kunci) => Promise.all(kunci.filter((k) => k !== VERSI).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  // Hanya file dari situs ini yang disimpan. Supabase dan CDN dilewati.
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;

  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const salinan = res.clone();
        caches.open(VERSI).then((cache) => cache.put(e.request, salinan));
        return res;
      })
      .catch(() => caches.match(e.request).then((r) => r || caches.match('/index.html')))
  );
});
