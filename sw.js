const V = 'sanad-v19';
const SHELL = ['./', 'index.html', 'security.js', 'config.js', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  // Cache each file on its own so one missing optional file cannot break the install.
  e.waitUntil(
    caches.open(V)
      .then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', e => { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });

const FONT_OR_SDK = /fonts\.(googleapis|gstatic)\.com|gstatic\.com\/firebasejs/;

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.protocol !== 'https:' && u.hostname !== 'localhost' && u.hostname !== '127.0.0.1') return;
  // Never touch Google APIs / Firebase / auth traffic (fonts are the only googleapis host we cache).
  if (u.hostname.endsWith('googleapis.com') && u.hostname !== 'fonts.googleapis.com') return;
  if (u.hostname.endsWith('firebaseio.com') || u.hostname.endsWith('firebaseapp.com')) return;

  const same = u.origin === location.origin;
  // Navigations are cached under a query-less key, so numbers in ?tel=... never end up in the cache.
  const key = same && r.mode === 'navigate' ? new Request(u.origin + u.pathname) : r;

  e.respondWith(
    fetch(r).then(res => {
      const cc = res.headers.get('cache-control') || '';
      if (res.ok && res.type !== 'opaque' && !/no-store/i.test(cc) && (same || FONT_OR_SDK.test(u.hostname + u.pathname))) {
        const cp = res.clone();
        caches.open(V).then(c => c.put(key, cp));
      }
      return res;
    }).catch(() =>
      caches.match(key).then(m => m || (r.mode === 'navigate' ? caches.match('index.html') : Response.error()))
    )
  );
});
