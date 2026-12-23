/* =========================================================
   Service Worker — Offline Shell & Fast Cached Assets
   - Never caches or intercepts api.github.com requests
   - Network-first for HTML, CSS, JS, and data/profile.json so updates appear promptly
   ========================================================= */
const CACHE = "proflies-v13";
const SHELL = [
  "./",
  "./index.html",
  "./assets/css/style.css",
  "./assets/css/admin.css",
  "./assets/js/boot.js",
  "./assets/js/data.js",
  "./assets/js/security.js",
  "./assets/js/github.js",
  "./assets/js/main.js",
  "./assets/js/extras.js",
  "./assets/js/admin.js",
  "./assets/favicon.svg",
  "./assets/img/avatar.webp",
  "./assets/img/avatar-cutout.webp",
  "./assets/img/sticker-tech.webp",
  "./assets/img/sticker-repair.webp",
  "./assets/img/sticker-laptop.webp",
  "./assets/img/sticker-tea.webp",
  "./assets/img/sticker-thumbsup.webp",
  "./assets/img/sticker-think.webp",
  "./assets/img/sticker-happy.webp",
  "./assets/img/showcase-it.svg",
  "./assets/img/showcase-camera.svg",
  "./assets/img/showcase-vet.svg",
  "./assets/img/showcase-field.svg",
  "./data/profile.json"
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isFreshTarget = url.pathname.endsWith("/profile.json") || url.pathname.endsWith("/") || /\.(html|css|js|webmanifest)$/i.test(url.pathname);
  if (isFreshTarget) {
    const netReq = req.mode === "navigate" ? req : new Request(req, { cache: "no-cache" });
    e.respondWith(
      fetch(netReq).then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      }).catch(() => caches.match(req))
    );
    return;
  }

  e.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req).then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
