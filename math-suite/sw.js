/**
 * Service Worker for Offline Support
 * Caches all assets for offline usage
 */

const CACHE_VERSION = 'v1';
const CACHE_NAME = `math-suite-${CACHE_VERSION}`;

// Files to cache on installation
const CACHE_FILES = [
    '/',
    '/index.html',
    '/assets/css/rtl.css',
    '/assets/libs/katex.min.js',
    '/assets/libs/katex.min.css',
    '/assets/libs/marked.min.js',
    '/js/utils.js',
    '/js/calc.js',
    '/js/matrix.js',
    '/js/graph.js',
    '/js/lessons.js',
    '/js/exercises.js',
    '/js/app.js',
    '/exercises.json',
    '/lessons/derivatives.ar.md',
    '/lessons/integrals.ar.md',
    '/lessons/limits.ar.md',
    '/lessons/linear-algebra.ar.md'
];

/**
 * Install event - cache all files
 */
self.addEventListener('install', (event) => {
    console.log('[SW] Installing Service Worker...');

    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            console.log('[SW] Caching assets...');
            return cache.addAll(CACHE_FILES).catch(err => {
                console.warn('[SW] Some files failed to cache:', err);
                // Continue even if some files fail to cache
                return Promise.resolve();
            });
        }).then(() => self.skipWaiting())
    );
});

/**
 * Activate event - clean up old caches
 */
self.addEventListener('activate', (event) => {
    console.log('[SW] Activating Service Worker...');

    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== CACHE_NAME) {
                        console.log('[SW] Deleting old cache:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        }).then(() => self.clients.claim())
    );
});

/**
 * Fetch event - serve from cache, fallback to network
 */
self.addEventListener('fetch', (event) => {
    const { request } = event;

    // Skip non-GET requests
    if (request.method !== 'GET') {
        return;
    }

    event.respondWith(
        caches.match(request).then((response) => {
            if (response) {
                console.log('[SW] Serving from cache:', request.url);
                return response;
            }

            // Not in cache, try network
            return fetch(request).then((response) => {
                // Don't cache non-successful responses
                if (!response || response.status !== 200 || response.type === 'error') {
                    return response;
                }

                // Clone the response
                const responseToCache = response.clone();

                // Cache successful responses
                caches.open(CACHE_NAME).then((cache) => {
                    cache.put(request, responseToCache);
                }).catch(err => {
                    console.warn('[SW] Cache put error:', err);
                });

                return response;
            }).catch(err => {
                console.warn('[SW] Network request failed:', err);

                // Return offline page or cached response
                return caches.match('/index.html').then((response) => {
                    return response || new Response('Offline - Please try again later', {
                        status: 503,
                        statusText: 'Service Unavailable',
                        headers: new Headers({
                            'Content-Type': 'text/plain'
                        })
                    });
                });
            });
        })
    );
});

/**
 * Handle messages from clients
 */
self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
});
