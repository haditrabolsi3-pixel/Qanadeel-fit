const C = "qanadeelfit-v1";
self.addEventListener("install", e => { self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(clients.claim()); });
self.addEventListener("fetch", e => {
  e.respondWith(
    caches.match(e.request).then(r => r || fetch(e.request).then(res => {
      const cl = res.clone();
      caches.open(C).then(c => c.put(e.request, cl));
      return res;
    }).catch(() => caches.match("./")))
  );
});
