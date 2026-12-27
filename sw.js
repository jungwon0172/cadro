/* 카드로 오프라인: 화면은 새것 먼저, 파일과 글꼴은 저장본 먼저 */
var V = "cardro-22ce3f6e01", FONT = "cardro-fonts", CORE = ["/", "/make.html", "/box.html", "/challenge.html", "/assets/css/style.css?v=eff780f6", "/assets/js/engine.js?v=fa25eb34", "/assets/js/designs.js?v=ec417d59", "/assets/js/designs-basic.js?v=7c833434", "/assets/js/designs-more.js?v=faab204d", "/assets/js/zip.js?v=f6863c91", "/assets/js/catalog.js?v=e3ba615f", "/assets/js/store.js?v=3e1b209e", "/assets/js/editor.js?v=d7822358", "/assets/js/app.js?v=888d49c2", "/assets/js/home.js?v=6c776d43", "/assets/js/make.js?v=e59a7e02", "/assets/js/box.js?v=1bd7e428", "/assets/js/challenge.js?v=5ddd1007", "/templates/today-sentence.html", "/templates/reading-goal.html", "/templates/finish-date.html", "/templates/impressive-phrase.html", "/templates/rainy-day-sentence.html", "/templates/midnight-page.html", "/templates/book-keywords.html", "/templates/monthly-books.html", "/templates/reading-progress.html", "/templates/reading-reason.html", "/templates/author-intro.html", "/templates/star-rating.html", "/templates/book-title.html", "/templates/next-read.html", "/templates/reading-place.html", "/templates/book-definition.html", "/templates/minimal-story.html", "/templates/underlined-sentence.html", "/templates/after-reading.html", "/templates/before-reading.html", "/templates/book-quote.html", "/templates/character-line.html", "/templates/reread-sentence.html", "/templates/farewell-book.html", "/templates/sentimental-story.html", "/templates/one-line-review.html", "/templates/today-pages.html", "/templates/recommend-reason.html", "/templates/book-info.html", "/templates/genre-breakdown.html", "/templates/book-vs-book.html", "/templates/reading-time.html", "/templates/infographic-story.html", "/templates/photo-sentence.html", "/templates/year-end.html", "/templates/new-year.html", "/templates/club-question.html", "/templates/photo-diary.html", "/templates/spring-sentence.html", "/templates/summer-sentence.html"];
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
