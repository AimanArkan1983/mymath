const CACHE_NAME = 'math-challenge-v1';
const urlsToCache = [
    '/',
    '/index.html',
    '/style.css',
    '/app.js',
    '/manifest.json',
    // أضف أسماء ملفات الأيقونات هنا
    '/icon-192x192.png', 
    '/icon-512x512.png'
];

// تثبيت Service Worker وتخزين الملفات
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log('Opened cache');
                return cache.addAll(urlsToCache);
            })
    );
    self.skipWaiting(); // تفعيل Service Worker فوراً
});

// اعتراض طلبات الشبكة (Fetch) لخدمة المحتوى المخزن
self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request)
            .then(response => {
                // إذا كان الملف مخزناً، يتم عرضه
                if (response) {
                    return response;
                }
                // وإلا، يتم جلب الملف من الشبكة
                return fetch(event.request);
            })
    );
});

// تحديث Service Worker (حذف الكاش القديم)
self.addEventListener('activate', event => {
    const cacheWhitelist = [CACHE_NAME];
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    if (cacheWhitelist.indexOf(cacheName) === -1) {
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
});