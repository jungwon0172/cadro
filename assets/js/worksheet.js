/* 활동지 고르기와 인쇄 */
(function () {
  var b = document.querySelectorAll("[data-pick]");
  b.forEach(function (x) { x.addEventListener("click", function () { b.forEach(function (y) { y.setAttribute("aria-pressed", x === y); }); document.querySelectorAll("[data-ws]").forEach(function (s) { s.hidden = s.dataset.ws !== x.dataset.pick; }); }); });
  document.getElementById("wsPrint").addEventListener("click", function () { window.print(); });
})();
