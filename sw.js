const CACHE_NAME = "ALFAJR-V4-CACHE";
const urlsToCache = [
  "index.html",
  "style.css",
  "app.js",
  "manifest.json"
];

// نصب سرویس ورکر و ذخیره فایل‌ها در حافظه کش
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(urlsToCache);
    })
  );
});

// پاسخ‌دهی به درخواست‌ها حتی در حالت آفلاین
self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request);
    })
  );
});
