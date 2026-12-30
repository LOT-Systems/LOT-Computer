// Service Worker for LOT Systems PWA
// Version: 2026-12-30-001

const CACHE_VERSION = 'v2026-12-30-001';
const CACHE_NAME = `lot-cache-${CACHE_VERSION}`;

// Files to cache initially (only static assets)
const STATIC_CACHE = [
  '/icon/icon-192.png',
  '/icon/icon-512.png',
  '/icon/apple-touch-icon.png',
  '/manifest.webmanifest',
  '/og.jpg'
];

// Install event - cache static assets and immediately activate the new version.
// skipWaiting() ensures that when a new SW is deployed, it takes over right
// away rather than waiting for all tabs to close. The client reloads on
// controllerchange (see app.tsx) so users always run the latest code.
self.addEventListener('install', (event) => {
  console.log('[SW] Installing service worker version:', CACHE_VERSION);

  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('[SW] Caching static assets');
        return cache.addAll(STATIC_CACHE);
      })
  );
  self.skipWaiting();
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('[SW] Activating service worker version:', CACHE_VERSION);

  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames
            .filter((cacheName) => cacheName !== CACHE_NAME)
            .map((cacheName) => {
              // Only delete old version caches, keep current
              console.log('[SW] Deleting old cache:', cacheName);
              return caches.delete(cacheName);
            })
        );
      })
      .then(() => {
        // Take control of all pages immediately
        console.log('[SW] Taking control of all pages');
        return self.clients.claim();
      })
  );
});

// Fetch event - network-first strategy for JavaScript, cache-first for static assets
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Skip external CDN requests - let them through without service worker interference
  if (url.origin !== self.location.origin) {
    console.log('[SW] Bypassing external request:', url.href);
    return; // Pass through to network, don't intercept
  }

  // Network-first for JS and CSS. Both are served at fixed, unhashed URLs
  // (/js/... and /css/index.css) that change contents on each deploy, so
  // cache-first would serve stale code/styles until the cache is manually
  // busted. Network-first keeps them fresh, with cache as an offline fallback.
  if (url.pathname.endsWith('.js') || url.pathname.includes('/js/') || url.pathname.endsWith('.css')) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          // Clone the response before returning it
          const responseToCache = response.clone();

          // Update cache with fresh response
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });

          return response;
        })
        .catch(() => {
          // If network fails, try cache as fallback
          return caches.match(event.request)
            .then((cachedResponse) => {
              if (cachedResponse) {
                console.log('[SW] Serving cached JS (offline):', url.pathname);
                return cachedResponse;
              }
              // If not in cache, return error response
              return new Response('Offline - file not cached', {
                status: 503,
                statusText: 'Service Unavailable'
              });
            });
        })
    );
    return;
  }

  // Network-first for HTML pages and API calls
  if (url.pathname.endsWith('.html') || url.pathname.startsWith('/api/') ||
      url.pathname.startsWith('/u/') || url.pathname.startsWith('/us/')) {
    event.respondWith(
      fetch(event.request)
        .catch(() => {
          // For HTML pages, try cache as fallback
          if (!url.pathname.startsWith('/api/')) {
            return caches.match(event.request);
          }
          throw new Error('API not available offline');
        })
    );
    return;
  }

  // Cache-first for immutable static assets (icons, images) only
  if (url.pathname.includes('/icon/') ||
      url.pathname.endsWith('.png') || url.pathname.endsWith('.jpg')) {
    event.respondWith(
      caches.match(event.request)
        .then((cachedResponse) => {
          if (cachedResponse) {
            return cachedResponse;
          }

          return fetch(event.request).then((response) => {
            const responseToCache = response.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseToCache);
            });
            return response;
          });
        })
    );
    return;
  }

  // Default: network-first for everything else
  event.respondWith(
    fetch(event.request)
      .catch(() => caches.match(event.request))
  );
});

// Calendar alerts (raised in src/client/stores/calendar.ts): a click brings LOT to the front,
// or opens it if every tab is closed.
self.addEventListener('notificationclick', (event) => {
  if (!event.notification.tag.startsWith('lot-cal-')) return;
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window' }).then((windows) => {
      const open = windows.find((w) => w.visibilityState === 'visible') || windows[0];
      return open ? open.focus() : self.clients.openWindow('/');
    })
  );
});

// Listen for messages from clients
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }

  if (event.data && event.data.type === 'CLEAR_CACHE') {
    event.waitUntil(
      caches.keys().then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => caches.delete(cacheName))
        );
      })
    );
  }
});

console.log('[SW] Service worker loaded, version:', CACHE_VERSION);
