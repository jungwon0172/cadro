/* 모든 화면 공통 — 쿠키 선택, 앱 설치, 오프라인 */
(function () {
  var KEY = "cardro_cookie_consent", bar = document.getElementById("cookieBar");
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function put(v) { try { localStorage.setItem(KEY, v); } catch (e) {} if (bar) bar.hidden = true; var s = document.getElementById("cookieState"); if (s) s.textContent = v === "no" ? "지금은 거부 상태예요." : "지금은 동의 상태예요."; }
  if (bar) {
    if (!get()) bar.hidden = false;
    document.getElementById("cookieYes").addEventListener("click", function () { put("1"); });
    document.getElementById("cookieNo").addEventListener("click", function () { put("no"); });
  }
  var st = document.getElementById("cookieState");
  if (st) {
    st.textContent = get() === "1" ? "지금은 동의 상태예요." : get() === "no" ? "지금은 거부 상태예요." : "아직 고르지 않았어요.";
    document.getElementById("cookieYes2").addEventListener("click", function () { put("1"); }); document.getElementById("cookieNo2").addEventListener("click", function () { put("no"); });
  }
  if ("serviceWorker" in navigator && location.protocol === "https:") window.addEventListener("load", function () { navigator.serviceWorker.register("/sw.js").catch(function () {}); });
  var ask = null, box = document.getElementById("installBox");
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); ask = e; if (box) { box.hidden = false; document.getElementById("installBtn").hidden = false; } });
  if (box) {
    var ios = /iP(hone|ad|od)/.test(navigator.userAgent), alone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
    if (ios && !alone) { box.hidden = false; document.getElementById("installHow").textContent = "사파리 아래쪽 공유 단추를 누르고 ‘홈 화면에 추가’를 고르세요."; }
    document.getElementById("installBtn").addEventListener("click", function () { if (ask) { ask.prompt(); ask = null; box.hidden = true; } });
  }
  // 이어서 만들기
  var go = document.getElementById("resume");
  if (go) try {
    var l = JSON.parse(localStorage.getItem("cardro:last"));
    if (l && /^[a-z-]{2,40}$/.test(l.slug)) { go.href = "templates/" + l.slug + ".html"; go.querySelector("b").textContent = String(l.name).slice(0, 30) + (l.book ? " · " + String(l.book).slice(0, 30) : ""); go.hidden = false; }
  } catch (e) {}
})();
