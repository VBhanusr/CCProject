self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open("expense-tracker-cache").then((cache) => {
      return cache.addAll(["/", "/index.html", "/style.css", "/script.js"]);
    })
  );
  console.log("Service Worker installed");
});

self.addEventListener("fetch", (e) => {
  e.respondWith(
    caches.match(e.request).then((response) => {
      return response || fetch(e.request);
    })
  );
});
