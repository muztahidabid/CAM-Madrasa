/**
 * চান্দেরচর দারুল ইসলাম আলিম মাদ্রাসা
 * সার্ভিস ওয়ার্কার (assets/js/sw.js) - অফলাইন ক্যাশিং ও ইনস্ট্যান্ট লোডিং
 */

const CACHE_NAME = 'cam-madrasah-v1';
const STATIC_ASSETS = [
  '../../',
  '../../index.html',
  '../css/style.css',
  '../css/pages.css',
  './main.js',
  '../images/logo.jpeg'
];

// ইনস্টল ইভেন্ট: কোর অ্যাসেট প্রি-ক্যাশ করা
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    })
  );
  self.skipWaiting();
});

// এক্টিভেট ইভেন্ট: পুরনো ক্যাশ মুছে ফেলা
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// ফেচ ইভেন্ট: Stale-while-revalidate / Network-first কৌশল
self.addEventListener('fetch', (event) => {
  const request = event.request;

  // শুধু GET রিকোয়েস্ট ক্যাশ করা হবে
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // গুগল ফন্ট ও লোকাল স্ট্যাটিক অ্যাসেট ক্যাশ ফার্স্ট
  if (
    url.origin === location.origin &&
    (request.destination === 'style' ||
      request.destination === 'script' ||
      request.destination === 'image' ||
      request.destination === 'font')
  ) {
    event.respondWith(
      caches.match(request).then((cachedResponse) => {
        if (cachedResponse) {
          // ব্যাকগ্রাউন্ডে আপডেট নেওয়া (Stale-While-Revalidate)
          fetch(request).then((networkResponse) => {
            if (networkResponse && networkResponse.status === 200) {
              caches.open(CACHE_NAME).then((cache) => cache.put(request, networkResponse));
            }
          }).catch(() => {});
          return cachedResponse;
        }
        return fetch(request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const responseClone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, responseClone));
          }
          return networkResponse;
        });
      })
    );
    return;
  }

  // এইচটিএমএল পেজ: নেটওয়ার্ক ফার্স্ট, ক্যাশ ফলব্যাক
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((networkResponse) => {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, responseClone));
          return networkResponse;
        })
        .catch(() => {
          return caches.match(request).then((cached) => {
            return cached || caches.match('../../index.html') || caches.match('./index.html');
          });
        })
    );
  }
});
