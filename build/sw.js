/* 카드로 오프라인: 화면은 새것 먼저, 파일과 글꼴은 저장본 먼저 */
var V = "cardro-__VER__", FONT = "cardro-fonts", CORE = __CORE__;
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(V).then(function (c) { return Promise.all(CORE.map(function (u) { return fetch(u, { cache: "no-cache" }).then(function (r) { if (r.ok && !r.redirected) return c.put(u, r); }).catch(function () {}); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (n) { return n !== V && n !== FONT; }).map(function (n) { return caches.delete(n); })); }).then(function () { return self.clients.claim(); }));
});
function keep(name, req, res) { if (res && (res.ok || res.type === "opaque")) { var c = res.clone(); caches.open(name).then(function (x) { x.put(req, c); }); } return res; }
self.addEventListener("fetch", function (e) {
  var r = e.request, u = new URL(r.url); if (r.method !== "GET") return;
  if (/^(fonts\.(googleapis|gstatic)\.com|cdn\.jsdelivr\.net)$/.test(u.hostname)) { e.respondWith(caches.match(r).then(function (h) { return h || fetch(r).then(function (x) { return keep(FONT, r, x); }); })); return; }
  if (u.origin !== location.origin || u.pathname.indexOf("/api/") === 0) return;
  if (r.mode === "navigate") {
    var key = u.pathname;
    e.respondWith(fetch(r).then(function (x) { return keep(V, key, x); }).catch(function () { return caches.match(key).then(function (h) { return h || caches.match("/"); }); })); return;
  }
  if (u.pathname.indexOf("/assets/") === 0) e.respondWith(caches.match(r).then(function (h) { return h || fetch(r).then(function (x) { return keep(V, r, x); }); }));
});
