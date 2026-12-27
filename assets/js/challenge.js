/* 7일 독서 기록 챌린지 */
(function () {
  var S = window.CardroStore, st = S.get("challenge", {}) || {}, done = document.getElementById("chDone"), boxes = [].slice.call(document.querySelectorAll("[data-day]"));
  function draw() { var n = 0; boxes.forEach(function (b) { b.checked = !!st[b.dataset.day]; b.closest(".day").classList.toggle("on", b.checked); if (b.checked) n++; }); done.textContent = n === 7 ? "7일을 모두 채웠어요! 이제 한 주를 책장 카드로 정리해 보세요." : n ? "7일 가운데 " + n + "일을 마쳤어요." : "첫날부터 천천히 시작해 보세요."; document.getElementById("chBar").style.width = n / 7 * 100 + "%"; }
  boxes.forEach(function (b) { b.addEventListener("change", function () { if (b.checked) st[b.dataset.day] = S.day(); else delete st[b.dataset.day]; S.set("challenge", st); draw(); }); });
  document.getElementById("chReset").addEventListener("click", function () { st = {}; S.del("challenge"); draw(); }); draw();
})();
