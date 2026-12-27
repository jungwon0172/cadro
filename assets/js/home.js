/* 갤러리 검색·고르기 */
(function () {
  var q = document.getElementById("q"), cards = [].slice.call(document.querySelectorAll("#galleryGrid .card")), count = document.getElementById("resultCount"), none = document.getElementById("noResult"), f = { stage: "all", mood: "all" };
  if (!q) return;
  function run() {
    var words = q.value.toLowerCase().split(/\s+/).filter(Boolean), n = 0;
    cards.forEach(function (c) {
      var d = c.dataset, ok = (f.stage === "all" || d.stage === f.stage) && (f.mood === "all" || d.mood === f.mood || d.format === f.mood) && words.every(function (w) { return d.s.indexOf(w) >= 0; });
      c.hidden = !ok; if (ok) n++;
    });
    count.textContent = n + "개"; none.hidden = n > 0;
  }
  q.addEventListener("input", run); q.form.addEventListener("submit", function (e) { e.preventDefault(); });
  document.querySelectorAll("[data-f]").forEach(function (b) {
    b.addEventListener("click", function () { f[b.dataset.f] = b.dataset.v; document.querySelectorAll('[data-f="' + b.dataset.f + '"]').forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); run(); });
  });
  var p = new URLSearchParams(location.search).get("q"); if (p) { q.value = p.slice(0, 40); } run();
})();
