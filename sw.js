// Menyimpan tampilan aplikasi supaya tetap terbuka saat internet putus. Data transaksi tidak pernah disimpan di sini.
const CACHE = 'pos-v4';
const ISI = ['./', 'pwa.js', 'manifest.webmanifest', 'logo.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png', 'favicon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ISI.map(u => new Request(u, { cache: 'reload' })))).then(() => caches.open(CACHE)).then(c => c.add(new Request('alamat.js', { cache: 'reload' })).catch(() => {})).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('pos-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});

// Versi terbaru dari internet lebih dulu. Bila gagal atau lebih dari 4 detik, pakai yang tersimpan.
async function ambil(e) {
  const c = await caches.open(CACHE), kunci = e.request.mode === 'navigate' ? './' : e.request;
  const jaringan = fetch(e.request, { cache: 'no-cache' }).then(async r => { if (r.ok) await c.put(kunci, r.clone()); return r; });
  e.waitUntil(jaringan.catch(() => {}));
  const simpanan = await c.match(kunci);
  if (!simpanan) return jaringan;
  return Promise.race([jaringan.catch(() => simpanan), new Promise(r => setTimeout(() => r(simpanan), 4000))]);
}
async function huruf(req) {
  const c = await caches.open(CACHE), ada = await c.match(req);
  if (ada) return ada;
  const r = await fetch(req);
  if (r.ok || r.type === 'opaque') c.put(req, r.clone());
  return r;
}
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return; // perintah ke Google Sheets tidak disentuh
  const u = new URL(e.request.url);
  if (u.origin === location.origin) e.respondWith(ambil(e));
  else if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) e.respondWith(huruf(e.request));
});
