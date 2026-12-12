// SV PDF dashboard service worker.
// Caches only the dashboard's own shell. Anything cross-origin (Supabase, Google sign-in) is left
// entirely to the network, so the admin sign-in behaves exactly as it does in a normal tab.
// A navigation that carries an OAuth answer (?code=... or ?error=...) is never touched either:
// the page itself has to read that URL.
//
// v3: scripts and styles are fetched network-first, and the install step revalidates every shell
// file, so a fixed deploy is never pinned behind an old copy in the HTTP cache.
const CACHE = 'svpdf-dashboard-v3';
const SHELL = ['./', './index.html', './style.css', './config.js', './live.js', './app.js',
  './manifest.webmanifest', './icon.svg'];
const NETWORK_FIRST = /\.(?:js|css)$/i;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;
  if (url.search && (url.searchParams.has('code') || url.searchParams.has('error'))) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((r) => {
          const copy = r.clone();
          caches.open(CACHE).then((c) => c.put('./index.html', copy)).catch(() => {});
          return r;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  if (NETWORK_FIRST.test(url.pathname)) {
    event.respondWith(
      fetch(req)
        .then((r) => {
          if (r && r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {}); }
          return r;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((r) => {
      if (r && r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {}); }
      return r;
    }))
  );
});
