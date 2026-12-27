/* 만들기 — 추천 3개, 세트, 한 번에 비교 */
(function () {
  var C = window.CARDRO, S = window.CardroStore, E = window.CardroEngine, el = function (t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  var ans = {}, out = document.getElementById("recOut"), title = document.getElementById("mkTitle"), author = document.getElementById("mkAuthor"), text = document.getElementById("mkText");
  var last = S.get("book", null); if (last && last.title) { title.value = last.title; author.value = last.author || ""; }
  function book() { var o = {}; if (title.value.trim()) o.book = title.value.trim(); if (author.value.trim()) o.author = author.value.trim(); if (o.book) S.set("book", { title: o.book, author: o.author || "" }); return o; }
  function textFor(k, t) { var T = C.tpls[k], o = {}, b = book(), i; for (i in b) if (T.fields.some(function (f) { return f.key === i; })) o[i] = b[i]; if (t && T.fields.some(function (f) { return f.key === "title" && f.main; })) o.title = t; return o; }
  document.querySelectorAll("[data-q]").forEach(function (b) {
    b.addEventListener("click", function () {
      ans[b.dataset.q] = b.dataset.v; document.querySelectorAll('[data-q="' + b.dataset.q + '"]').forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
      if (!ans.stage || !ans.kind) { out.textContent = "하나만 더 골라 주세요."; return; }
      var list = C.order.map(function (k, i) { var T = C.tpls[k]; return { k: k, n: (T.stage === ans.stage ? 5 : 0) + (T.kind === ans.kind ? 4 : 0) + (ans.kind === "photo" && T.photo ? 1 : 0) - i / 100 }; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 3);
      out.innerHTML = ""; var g = el("div", "rec-grid");
      list.forEach(function (x) { var T = C.tpls[x.k], a = el("a", "rec"), im = el("img"); a.href = "templates/" + x.k + ".html"; im.src = "assets/images/templates/" + x.k + ".jpg"; im.alt = ""; im.width = 270; im.height = T.h > 1500 ? 480 : 338; a.appendChild(im); a.appendChild(el("b", null, T.name)); a.appendChild(el("span", null, T.sum)); a.addEventListener("click", function (e) { if (!title.value.trim()) return; e.preventDefault(); S.open(S.newProject(x.k, textFor(x.k)), ""); }); g.appendChild(a); });
      out.appendChild(el("p", "hint", "이 세 가지가 잘 맞아요. 누르면 바로 쓸 수 있어요.")); out.appendChild(g);
    });
  });
  S.bookSearch(document.getElementById("mkSearch"), title, function (b) { title.value = b.title; author.value = b.author; book(); });
  document.querySelectorAll("[data-set]").forEach(function (b) {
    b.addEventListener("click", function () {
      var s = C.sets.filter(function (x) { return x.id === b.dataset.set; })[0], p = S.newProject(s.slides[0][0]); if (!s) return;
      p.slides = s.slides.map(function (x) { var t = textFor(x[0]), k; for (k in x[1]) t[k] = x[1][k]; return S.newSlide(x[0], t); }); p.palette = s.palette; p.font = s.font; p.pageNum = true; S.open(p, "");
    });
  });
  // 한 번에 비교
  var grid = document.getElementById("cmpGrid"), run = 0, btn = document.getElementById("cmpGo");
  btn.addEventListener("click", function () {
    var me = ++run, keys = C.order.slice(), big = document.createElement("canvas"), t = text.value.trim(); grid.innerHTML = ""; document.getElementById("cmpMsg").textContent = "카드 " + keys.length + "종에 넣어 보는 중…";
    var probe = S.newProject(keys[0], { title: t + title.value + author.value });
    Promise.all(C.fontOrder.map(function (f) { probe.font = f; return S.fonts(probe); })).then(function next() {
      if (me !== run) return; var k = keys.shift(); if (!k) { document.getElementById("cmpMsg").textContent = "마음에 드는 카드를 누르면 이 내용 그대로 이어서 꾸밀 수 있어요."; return; }
      var p = S.newProject(k, textFor(k, t)), z = S.SIZES[p.size], a = el("button", "cmp"), c = document.createElement("canvas"); a.type = "button"; big.width = z[0]; big.height = z[1];
      E.render(big.getContext("2d"), S.spec(p, 0, "preview", {})); c.width = 360; c.height = Math.round(360 * z[1] / z[0]); c.getContext("2d").drawImage(big, 0, 0, c.width, c.height); c.setAttribute("aria-hidden", "true");
      a.appendChild(c); a.appendChild(el("span", null, C.tpls[k].name)); a.addEventListener("click", function () { S.open(p, ""); }); grid.appendChild(a); setTimeout(next, 0);
    });
  });
})();
