/* Keeps the ShopPro website opening when there is no internet.
   Newest files from the internet first, saved copy when offline. Shop data is handled by Firebase. */
var CACHE = "shoppro-v1", V = new URL(self.location.href).searchParams.get("v");
/* The whole app is saved on the first visit: the page and every file it starts with. */
self.addEventListener("install", function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return fetch("index.html", { cache: "no-cache" }).then(function (r) {
      if (!r.ok) return;
      return r.clone().text().then(function (html) {
        var files = (html.match(/<script[^>]* src="[^":]+"/g) || []).map(function (m) { return m.match(/ src="([^"]+)"/)[1]; }).concat("logo.svg", "manifest.webmanifest", "icon-192.png");
        return Promise.all([c.put("index.html", r.clone()), c.put("./", r)].concat(files.map(function (f) { return c.add(f).catch(function () {}); })));
      });
    }).catch(function () {});
  }));
});
/* Files of older versions are removed, so an old file never runs with a new page. */
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return c.keys().then(function (ks) { return Promise.all(ks.map(function (k) { var v = new URL(k.url).searchParams.get("v"); return V && v && v !== V ? c.delete(k) : null; })); });
  }).catch(function () {}).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || /\.mp4$/.test(u.pathname)) return; /* videos are not saved on the phone */
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then(function (r) {
    if (r && r.ok) { var copy = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }).catch(function () {}); }
    return r;
  }).catch(function () {
    return caches.match(e.request).then(function (m) { return m || caches.match(e.request, { ignoreSearch: true }); }).then(function (m) {
      /* only a page may fall back to the app's page: a script that gets a page instead stops the app */
      return m || (e.request.mode === "navigate" ? caches.match("index.html") : null) || Response.error();
    });
  }));
});
