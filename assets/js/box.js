/* 내 카드함 — 이어 만들기, 결산, 백업 */
(function () {
  var C = window.CARDRO, S = window.CardroStore, list = [], grid = document.getElementById("boxGrid"), msg = document.getElementById("boxMsg"), q = document.getElementById("boxQ"), sel = document.getElementById("recapMonth"), gone = null;
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function when(c) { var m = /(\d{4})\D+(\d{1,2})/.exec(c.end || ""); return m && +m[2] >= 1 && +m[2] <= 12 ? m[1] + "-" + ("0" + m[2]).slice(-2) : S.day(new Date(c.made)).slice(0, 7); }
  function draw() {
    var w = q.value.trim().toLowerCase(), show = list.filter(function (c) { return !w || (c.book + " " + c.author + " " + (C.tpls[c.tpl] || {}).name + " " + S.first(c.proj, "title")).toLowerCase().indexOf(w) >= 0; }); grid.innerHTML = "";
    document.getElementById("boxEmpty").hidden = list.length > 0; document.getElementById("boxTools").hidden = !list.length; document.getElementById("boxCount").textContent = list.length ? "카드 " + list.length + "개" : "";
    show.forEach(function (c) {
      var a = el("article", "boxcard"), l = el("a"), im = el("img"), T = C.tpls[c.tpl]; l.href = "templates/" + c.tpl + ".html?card=" + encodeURIComponent(c.id); im.src = /^data:image\/jpeg;base64,/.test(c.thumb) ? c.thumb : "assets/images/templates/" + c.tpl + ".jpg"; im.alt = (c.book ? c.book + " " : "") + T.name + " 카드 열기"; l.appendChild(im); a.appendChild(l);
      a.appendChild(el("b", null, c.book || T.name)); a.appendChild(el("span", null, (c.book ? T.name + " · " : "") + S.day(new Date(c.t)).slice(5).replace("-", "월 ") + "일" + (c.n > 1 ? " · " + c.n + "장" : "")));
      var r = el("div", "row"), d = el("button", "link-btn", "복제"), x = el("button", "link-btn", "지우기"); d.type = x.type = "button";
      d.addEventListener("click", function () { var n = JSON.parse(JSON.stringify(c)); n.id = S.uid(); n.proj.cardId = n.id; n.made = n.t = Date.now(); S.putCard(n).then(load); });
      x.addEventListener("click", function () { S.removeCard(c.id).then(function () { gone = c; msg.textContent = "카드를 지웠어요. "; var u = el("button", "link-btn", "되살리기"); u.type = "button"; u.addEventListener("click", function () { S.putCard(gone).then(function () { msg.textContent = "되살렸어요."; load(); }); }); msg.appendChild(u); load(); }); });
      r.appendChild(d); r.appendChild(x); a.appendChild(r); grid.appendChild(a);
    });
    if (list.length && !show.length) grid.appendChild(el("p", "hint", "찾는 카드가 없어요."));
    var ms = {}; list.forEach(function (c) { if (c.book) ms[when(c)] = 1; }); var keep = sel.value; sel.innerHTML = "";
    Object.keys(ms).sort().reverse().forEach(function (m) { var o = el("option", null, m.replace("-", "년 ").replace(" 0", " ") + "월"); o.value = m; sel.appendChild(o); }); if (ms[keep]) sel.value = keep; document.getElementById("recap").hidden = !sel.options.length;
  }
  function books(pre) {
    var seen = {}, out = []; list.slice().sort(function (a, b) { return a.made - b.made; }).forEach(function (c) { if (!c.book || when(c).indexOf(pre) !== 0) return; var k = "b:" + c.book.replace(/\s/g, ""); if (!seen[k]) { seen[k] = { t: c.book, m: when(c), r: 0 }; out.push(seen[k]); } seen[k].r = Math.max(seen[k].r, parseFloat(c.rating) || 0); }); return out;
  }
  document.getElementById("recapGo").addEventListener("click", function () { var m = sel.value, b = books(m), o = +m.slice(5) + "월"; S.open(S.newProject("monthly-books", { month: o, pill: o, books: b.slice(0, 10).map(function (x) { return x.t; }).join("\n") }), ""); });
  document.getElementById("yearGo").addEventListener("click", function () {
    var y = sel.value.slice(0, 4), b = books(y), by = {}, top = b.slice().sort(function (a, c) { return c.r - a.r; })[0], best = ""; b.forEach(function (x) { by[x.m] = (by[x.m] || 0) + 1; if (!best || by[x.m] > by[best]) best = x.m; });
    var t = { title: y + " 독서 결산", total: String(b.length), i3d: +best.slice(5) + "월 (" + by[best] + "권)" }; if (top && top.r) t.i1d = top.t; S.open(S.newProject("year-end", t), "");
  });
  function b64(blob) { return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.onerror = no; r.readAsDataURL(blob); }); }
  document.getElementById("backup").addEventListener("click", function () {
    msg.textContent = "저장 파일을 만드는 중…"; var ls = {}, i, k; for (i = 0; i < localStorage.length; i++) { k = localStorage.key(i); if (/^cardro:(v3:[a-z-]+|book|log|colors|challenge)$/.test(k)) ls[k.slice(7)] = S.get(k.slice(7), null); }
    var keys; S.tx("photos", "readonly", function (s) { return s.getAllKeys(); }).then(function (a) { keys = a; return S.tx("photos", "readonly", function (s) { return s.getAll(); }); }).then(function (bl) { return Promise.all(bl.map(b64)); })
      .then(function (d) { var ph = {}; keys.forEach(function (k, i) { ph[k] = d[i]; }); S.saveBlob(new Blob([JSON.stringify({ app: "cardro", v: 1, made: S.day(), cards: list, photos: ph, local: ls })], { type: "application/json" }), "카드로-저장-" + S.day() + ".json"); msg.textContent = "저장 파일을 내려받았어요. 다른 기기의 카드함에서 ‘저장 파일 불러오기’로 여세요."; })
      .catch(function () { msg.textContent = "저장 파일을 만들지 못했어요."; });
  });
  document.getElementById("restore").addEventListener("change", function () {
    var f = this.files[0], me = this; if (!f) return; msg.textContent = "불러오는 중…";
    f.text().then(function (t) {
      var d = JSON.parse(t); if (!d || d.app !== "cardro" || !Array.isArray(d.cards)) throw 0; var jobs = [], n = 0, k;
      d.cards.forEach(function (c) {
        var p = c && S.norm(c.proj); if (!p || !/^[\w-]{1,40}$/.test(c.id)) return; var s = function (v) { return typeof v === "string" ? v.slice(0, 200) : ""; }; n++;
        var cur = list.filter(function (x) { return x.id === c.id; })[0]; if (cur && cur.t >= c.t) return;
        jobs.push(S.putCard({ id: c.id, made: +c.made || Date.now(), t: +c.t || Date.now(), proj: p, thumb: /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(c.thumb) ? c.thumb : "", tpl: p.slides[0].tpl, n: p.slides.length, book: s(c.book), author: s(c.author), rating: s(c.rating), end: s(c.end) }));
      });
      Object.keys(d.photos || {}).forEach(function (id) { if (!/^[\w-]{1,40}$/.test(id) || !/^data:image\/(jpeg|png|webp);base64,/.test(d.photos[id])) return; jobs.push(fetch(d.photos[id]).then(function (r) { return r.blob(); }).then(function (b) { return S.tx("photos", "readwrite", function (s) { return s.put(b, id); }); })); });
      var L = d.local || {}; for (k in L) { if (/^v3:[a-z-]+$/.test(k) && C.tpls[k.slice(3)] && !S.get(k, null)) { var p = S.norm(L[k]); if (p) S.set(k, p); } }
      if (L.log && typeof L.log === "object") { var log = S.get("log", {}); Object.keys(L.log).forEach(function (b) { var r = L.log[b]; if (b === "__proto__" || Object.prototype.hasOwnProperty.call(log, b) || !r || !Array.isArray(r.d)) return; log[b] = { total: +r.total || 0, d: r.d.filter(function (x) { return Array.isArray(x) && /^\d{4}-\d\d-\d\d$/.test(x[0]) && isFinite(x[1]); }) }; }); S.set("log", log); }
      if (Array.isArray(L.colors) && !S.get("colors", null)) S.set("colors", L.colors.slice(0, 6)); if (L.challenge && !S.get("challenge", null)) S.set("challenge", L.challenge);
      return Promise.all(jobs).then(function () { msg.textContent = "카드 " + n + "개를 불러왔어요."; load(); });
    }).catch(function () { msg.textContent = "카드로에서 만든 저장 파일이 아니거나 손상된 파일이에요. 지금 있는 카드는 그대로예요."; }).then(function () { me.value = ""; });
  });
  q.addEventListener("input", draw);
  // 아무 카드도 쓰지 않는 사진 정리
  function sweep() { var use = {}, i, k; list.forEach(function (c) { c.proj.slides.forEach(function (s) { use[s.photo] = 1; }); }); for (i = 0; i < localStorage.length; i++) { k = localStorage.key(i); if (/^cardro:v3:/.test(k)) ((S.get(k.slice(7), {}) || {}).slides || []).forEach(function (s) { use[s.photo] = 1; }); } S.tx("photos", "readonly", function (s) { return s.getAllKeys(); }).then(function (a) { a.filter(function (x) { return !use[x]; }).forEach(function (x) { S.tx("photos", "readwrite", function (s) { return s.delete(x); }); }); }).catch(function () {}); }
  function load() { return S.cards().then(function (a) { list = a.filter(function (c) { return C.tpls[c.tpl] && S.norm(c.proj); }); draw(); }).catch(function () { msg.textContent = "이 브라우저에서는 카드함을 쓸 수 없어요. 비공개 창이라면 일반 창에서 열어 주세요."; }); }
  load().then(sweep);
})();
