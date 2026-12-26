/* Offline support. Pages: network first, falling back to the last copy. Build assets: cache first. */
const VERSION = 'v2';
const PAGES = `pages-${VERSION}`;
const ASSETS = `assets-${VERSION}`;

// Screens that should work offline even if they were never opened, including the crisis-related ones.
const PRECACHE = [
  '/',
  '/tests',
  '/check-in',
  '/dashboard',
  '/safety-plan',
  '/reflection-tools',
  '/reflection-tools/breathing-pacer',
  '/reflection-tools/grounding',
  '/tests/phq-9',
  '/tests/who-5-well-being-index',
  '/results',
  '/saved-thoughts',
  '/profile',
];

async function cachePageWithAssets(path) {
  const response = await fetch(path);
  if (!response.ok) return;
  const pages = await caches.open(PAGES);
  await pages.put(path, response.clone());

  const assets = await caches.open(ASSETS);
  const html = await response.text();
  const urls = [...new Set(html.match(/\/_next\/static\/[^"'\\\s)]+/g) ?? [])];
  await Promise.all(urls.map(async (url) => (await assets.match(url)) || assets.add(url).catch(() => {})));
}

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(Promise.all(PRECACHE.map((path) => cachePageWithAssets(path).catch(() => {}))));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== PAGES && key !== ASSETS).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;

  if (url.pathname.startsWith('/_next/static/') || url.pathname.startsWith('/_next/image') || /\.(png|jpe?g|webp|avif|svg|woff2?|ico)$/.test(url.pathname)) {
    event.respondWith(
      caches.match(request).then(
        (hit) =>
          hit ||
          fetch(request).then((response) => {
            if (response.ok) {
              const copy = response.clone();
              caches.open(ASSETS).then((cache) => cache.put(request, copy));
            }
            return response;
          }),
      ),
    );
    return;
  }

  // Client-side navigations fetch RSC payloads for the same path; only full documents are cached.
  if (request.mode !== 'navigate') return;

  // A French or Arabic address can fall back to the English copy: the app translates it on screen.
  const plain = url.pathname.replace(/^\/(?:fr|ar)(?=\/|$)/, '') || '/';

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(PAGES).then((cache) => cache.put(url.pathname, copy));
        }
        return response;
      })
      .catch(async () => (await caches.match(url.pathname)) || (await caches.match(plain)) || (await caches.match('/')) || Response.error()),
  );
});
