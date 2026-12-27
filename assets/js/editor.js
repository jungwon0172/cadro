/* 카드로 편집기 — 모든 처리는 브라우저 안에서만 이루어진다 (글·사진은 서버로 보내지 않는다) */
(function () {
  var C = window.CARDRO, E = window.CardroEngine, S = window.CardroStore, Z = window.CardroZip, root = document.getElementById("studio");
  if (!C || !E || !S || !root) return;
  var SLUG = root.dataset.tpl, canvas = root.querySelector("canvas"), ctx = canvas.getContext("2d"), photos = {}, P, hist = [], hi = -1, histT = 0, raf = 0, fontT = 0, pre = null;
  function $(s) { return root.querySelector(s); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function btn(cls, txt, fn, label) { var b = el("button", cls, txt); b.type = "button"; if (label) b.setAttribute("aria-label", label); b.addEventListener("click", fn); return b; }
  function cur() { return P.slides[P.active]; }
  function tpl() { return C.tpls[cur().tpl]; }
  function say(m) { $("#studioMsg").textContent = m || ""; }
  function val(f) { var v = cur().text[f.key]; return v == null ? f.default || "" : v; }

  /* ---------- 저장 / 되돌리기 ---------- */
  function persist() { S.set("v3:" + SLUG, P); S.set("last", { slug: SLUG, name: C.tpls[P.slides[0].tpl].name, book: S.first(P, "book"), t: Date.now() }); }
  function mark(now) {
    clearTimeout(histT);
    var go = function () { var j = JSON.stringify(P); if (hist[hi] === j) return; hist = hist.slice(0, hi + 1); hist.push(j); if (hist.length > 60) hist.shift(); hi = hist.length - 1; histBtns(); };
    if (now) go(); else histT = setTimeout(go, 400);
  }
  function histBtns() { $("#btnUndo").disabled = hi <= 0; $("#btnRedo").disabled = hi >= hist.length - 1; }
  function step(d) {
    mark(true); if (!hist[hi + d]) return; hi += d; P = S.norm(JSON.parse(hist[hi])); persist(); histBtns();
    S.loadPhotos(P, photos).then(function () { all(); });
  }
  function changed(o) { o = o || {}; persist(); mark(o.now); draw(); if (o.fonts !== false) { clearTimeout(fontT); fontT = setTimeout(function () { S.fonts(P).then(draw); }, 180); } }

  /* ---------- 그리기 ---------- */
  function draw() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; paint(); }); }
  function paint() {
    var z = S.SIZES[P.size]; if (canvas.width !== z[0] || canvas.height !== z[1]) { canvas.width = z[0]; canvas.height = z[1]; }
    root.dataset.size = P.size;
    E.render(ctx, S.spec(P, P.active, "preview", photos), true);
    canvas.style.touchAction = cur().photo && tpl().photo ? "none" : "pan-y";
    var g = S.resolve(cur(), "preview").ghosts, n = $("#ghostNote");
    n.hidden = !g.length; n.textContent = g.length ? "지금 보이는 예시: " + g.slice(0, 4).map(function (f) { return f.label.replace(/ \(.*/, ""); }).join(", ") + (g.length > 4 ? " 등" : "") + ". 안 적은 칸은 저장할 때 비워져요." : "";
    $("#tightBox").hidden = !(E.log && E.log.tight && splitPoint() > 0);
    canvas.setAttribute("aria-label", tpl().name + " 카드 미리보기, " + (P.active + 1) + "번째 장");
  }

  /* ---------- 내용 칸 ---------- */
  function setText(key, v) { cur().text[key] = v; }
  function starInput(f, box) {
    var wrap = el("div", "stars-in"), v = parseFloat(val(f)) || 0; wrap.setAttribute("role", "radiogroup"); wrap.setAttribute("aria-label", "별점");
    for (var i = 1; i <= 5; i++) {
      var s = el("span", "star" + (v >= i ? " full" : v >= i - 0.5 ? " half" : ""));
      [i - 0.5, i].forEach(function (n) { var b = btn("", "", function () { setText(f.key, String(v === n ? 0 : n)); changed(); fields(); var a = $('[data-star="' + n + '"]'); if (a) a.focus(); }, n + "점"); b.dataset.star = n; b.setAttribute("role", "radio"); b.setAttribute("aria-checked", v === n); s.appendChild(b); });
      wrap.appendChild(s);
    }
    wrap.appendChild(el("b", "", v ? v + "점" : "별을 눌러 주세요")); box.appendChild(wrap);
  }
  function field(f) {
    var w = el("div", "fld"), id = "f-" + f.key, lab = el("label", null, f.label), inp; lab.htmlFor = id; w.appendChild(lab); w.dataset.key = f.key;
    if (f.type === "stars") { starInput(f, w); return w; }
    if (f.type === "textarea") { inp = el("textarea"); inp.rows = f.rows || 3; }
    else if (f.type === "select") { inp = el("select"); f.options.forEach(function (o) { var x = el("option", null, o); x.value = o; inp.appendChild(x); }); }
    else { inp = el("input"); inp.type = f.type === "number" ? "number" : "text"; if (f.type === "number") inp.inputMode = "numeric"; if (f.inputmode) inp.inputMode = f.inputmode; if (f.min != null) inp.min = f.min; if (f.max != null) inp.max = f.max; if (f.maxlength) inp.maxLength = f.maxlength; inp.autocomplete = "off"; }
    inp.id = id; inp.value = val(f); if (f.ex && f.type !== "select") inp.placeholder = "예: " + f.ex.split("\n").join(", ");
    inp.addEventListener("input", function () { setText(f.key, inp.value); changed(); if (f.key === "book") progressHint(); });
    w.appendChild(inp); if (f.hint) w.appendChild(el("div", "hint", f.hint));
    if (f.key === "book") S.bookSearch(w, inp, function (b) {
      setText("book", b.title); setText("author", b.author);
      T_each(function (g) { if (g.key === "i2d" && cur().tpl === "book-info") setText("i2d", b.publisher || ""); if (g.key === "i1d" && cur().tpl === "book-info") setText("i1d", b.author); });
      if (b.pages) { if (cur().tpl === "book-info") setText("i3d", b.pages + "쪽"); if (cur().tpl === "reading-progress") setText("pagesTotal", b.pages); }
      rememberBook(b); changed({ now: 1 }); fields();
    });
    return w;
  }
  function T_each(fn) { tpl().fields.forEach(fn); }
  function has(k) { return tpl().fields.some(function (f) { return f.key === k; }); }
  function rememberBook(b) { var o = { title: b.title || S.first(P, "book"), author: b.author || S.first(P, "author") }; if (o.title) S.set("book", o); }
  function fields() {
    var box = $("#fieldsBox"), adv = el("details", "more"), T = tpl(); box.innerHTML = ""; $("#nowTpl").textContent = T.name;
    adv.open = !!fields.open; adv.appendChild(el("summary", null, "더 꾸미기 (작은 글자, 날짜)")); adv.addEventListener("toggle", function () { fields.open = adv.open; });
    var last = S.get("book", null);
    if (has("book") && last && last.title && !val({ key: "book" })) box.appendChild(btn("chip", "지난번 책 『" + last.title + "』 넣기", function () { setText("book", last.title); setText("author", last.author || ""); changed({ now: 1 }); fields(); }));
    box.appendChild(el("div", "note-in")).id = "progBox";
    var n = 0; T.fields.forEach(function (f) { var w = field(f); if (f.adv) { adv.appendChild(w); n++; } else box.appendChild(w); if (f.main) helpers(f, w); });
    if (n) box.appendChild(adv);
    progressHint();
  }

  /* 예시 문구 / 질문 3개로 쓰기 */
  function helpers(f, w) {
    var T = tpl(), row = el("div", "help-row"), out = el("div", "help-out"); if (!(T.fill && T.fill.length) && f.key !== "title") return;
    function toggle(kind, build) { var on = out.dataset.k !== kind; out.innerHTML = ""; out.dataset.k = on ? kind : ""; if (on) build(); }
    if (T.fill && T.fill.length) row.appendChild(btn("mini-btn", "예시 문구 고르기", function () { toggle("ex", function () {
      T.fill.forEach(function (x) { out.appendChild(btn("pick", x.t, function () { for (var k in x.set) setText(k, x.set[k]); changed({ now: 1 }); fields(); say("예시를 넣었어요. 내 말로 조금만 바꿔 보세요."); })); });
      out.appendChild(el("div", "hint", "예시는 출발점이에요. 한 낱말이라도 바꾸면 내 기록이 돼요."));
    }); }));
    if (f.key === "title" && f.type === "textarea") row.appendChild(btn("mini-btn", "질문 3개로 쓰기", function () { toggle("q", function () {
      var qs = C.questions[T.stage] || C.questions.after, ins = qs.map(function (q, i) { var l = el("label", "qlab", q[0]), a = el("input"); a.type = "text"; a.placeholder = "예: " + q[1]; a.id = "q" + i; l.htmlFor = a.id; out.appendChild(l); out.appendChild(a); return a; });
      out.appendChild(btn("btn small", "답을 이어 카드에 넣기", function () {
        var t = ins.map(function (i) { return i.value.trim(); }).filter(Boolean).map(function (s) { return /[.!?…”"']$/.test(s) ? s : s + "."; }).join("\n");
        if (!t) { say("답을 하나만 적어도 괜찮아요."); ins[0].focus(); return; }
        setText("title", t); changed({ now: 1 }); fields(); say("답을 이어서 넣었어요. 순서를 바꾸거나 다듬어 보세요.");
      })); ins[0].focus();
    }); }));
    if (row.children.length) { w.appendChild(row); w.appendChild(out); }
  }

  /* 진행률 이어 쓰기 */
  function progressHint() {
    var box = $("#progBox"); if (!box) return; box.innerHTML = ""; if (cur().tpl !== "reading-progress") return;
    var b = (cur().text.book || "").trim(), log = S.get("log", {}), r = Object.prototype.hasOwnProperty.call(log, b) ? log[b] : null; if (!b || !r || !r.d || !r.d.length) return;
    var last = r.d[r.d.length - 1]; box.appendChild(el("span", null, "지난 기록: " + last[0].slice(5).replace("-", "월 ") + "일, " + last[1] + "쪽까지"));
    box.appendChild(btn("mini-btn", "이어서 적기", function () { setText("pagesRead", String(last[1])); if (r.total) setText("pagesTotal", String(r.total)); setText("streak", String(streak(r.d))); changed({ now: 1 }); fields(); var i = document.getElementById("f-pagesRead"); if (i) { i.focus(); i.select(); } }));
  }
  function streak(d) {
    var days = {}; d.forEach(function (x) { days[x[0]] = 1; }); days[S.day()] = 1;
    var n = 0, t = new Date(); while (days[S.day(t)]) { n++; t.setDate(t.getDate() - 1); } return n;
  }
  function logProgress() {
    P.slides.forEach(function (s) {
      if (s.tpl !== "reading-progress") return; var b = (s.text.book || "").trim(), p = parseInt(s.text.pagesRead, 10); if (!b || !(p >= 0) || b === "__proto__") return;
      var log = S.get("log", {}), r = Object.prototype.hasOwnProperty.call(log, b) ? log[b] : { d: [] }, today = S.day();
      r.d = r.d.filter(function (x) { return x[0] !== today; }).concat([[today, p]]).slice(-400); r.total = parseInt(s.text.pagesTotal, 10) || r.total || 0; log[b] = r; S.set("log", log);
    });
  }

  /* ---------- 꾸미기 ---------- */
  function style() {
    var pb = $("#paletteBox"); pb.innerHTML = "";
    function sw(id, bg, ac, name, on, fn) { var b = btn("swatch" + (on ? " on" : ""), "", fn, name + " 색"); b.title = name; b.setAttribute("aria-pressed", on); b.style.background = "linear-gradient(135deg," + bg + " 50%," + ac + " 50%)"; pb.appendChild(b); }
    C.paletteOrder.forEach(function (id) { var p = C.palettes[id]; sw(id, p.bg, p.accent, p.label, P.palette === id, function () { P.palette = id; changed({ now: 1, fonts: false }); style(); }); });
    (S.get("colors", []) || []).filter(function (c) { return Array.isArray(c) && /^#[0-9a-f]{6}$/i.test(c[0]) && /^#[0-9a-f]{6}$/i.test(c[1]); }).slice(0, 6).forEach(function (c, i) { sw("c" + i, c[0], c[1], "내 색 " + (i + 1), P.palette === "custom" && P.custom && P.custom.join() === c.join(), function () { P.palette = "custom"; P.custom = c.slice(); changed({ now: 1, fonts: false }); style(); }); });
    $("#paletteName").textContent = P.palette === "custom" ? "내 색" : C.palettes[P.palette].label;
    var q = P.custom || [S.palette(P).bg, S.palette(P).accent]; $("#cBg").value = q[0]; $("#cAc").value = q[1];
    var fs = $("#fontSel"); if (!fs.options.length) C.fontOrder.forEach(function (id) { var o = el("option", null, C.fonts[id].label); o.value = id; fs.appendChild(o); }); fs.value = P.font;
    $("#wmOn").checked = P.wmOn; $("#wmText").value = P.wmText; $("#pageNum").checked = P.pageNum;
    root.querySelectorAll("[data-sz]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.sz === P.size); });
  }
  function custom() { P.custom = [$("#cBg").value, $("#cAc").value]; P.palette = "custom"; $("#paletteName").textContent = "내 색"; changed({ fonts: false }); }
  function shuffle() {
    var now = P.palette + "/" + P.font, list = C.combos.filter(function (c) { return c.join("/") !== now; }), c = list[Math.floor(Math.random() * list.length)];
    P.palette = c[0]; P.font = c[1]; changed({ now: 1 }); style(); say(C.palettes[c[0]].label + " 색과 " + C.fonts[c[1]].label + " 글꼴로 바꿨어요. 마음에 안 들면 한 번 더 눌러 보세요.");
  }

  /* ---------- 사진 ---------- */
  function photoUI() {
    var T = tpl(), s = cur(); $("#photoNone").hidden = T.photo; $("#photoAdd").hidden = !T.photo; $("#photoCtl").hidden = !(T.photo && s.photo);
    if (s.photo && !photos[s.photo]) { $("#photoCtl").hidden = true; }
    $("#photoZoom").value = s.z; $("#photoX").value = s.x; $("#photoY").value = s.y; $("#photoAll").hidden = P.slides.length < 2;
  }
  function addPhoto(file) {
    if (!file) return; if (!/^image\//.test(file.type)) { say("사진 파일만 올릴 수 있어요."); return; }
    say("사진을 넣는 중…");
    S.addPhoto(file).then(function (r) { photos[r.id] = r.canvas; var s = cur(); s.photo = r.id; s.z = 1; s.x = s.y = 0; changed({ now: 1, fonts: false }); photoUI(); say(r.kept ? "사진을 넣었어요. 카드 위에서 끌면 위치가 바뀌어요." : "사진을 넣었어요. 이 브라우저에는 저장되지 않으니 새로고침 전에 카드를 저장해 주세요."); })
      .catch(function () { say("이 사진은 열 수 없어요. 다른 사진이나 화면 캡처로 해 보세요."); });
  }

  /* ---------- 카드 누르기·끌기 ---------- */
  var drag = null;
  function pos(e) { var r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) * canvas.width / r.width, y: (e.clientY - r.top) * canvas.height / r.height }; }
  function photoAt(p) { var L = E.log || [], i; for (i = L.length - 1; i >= 0; i--) { var b = L[i]; if (b.photo && p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) return b; } return null; }
  canvas.addEventListener("pointerdown", function (e) { var p = pos(e), b = cur().photo ? photoAt(p) : null; drag = { p: p, b: b, x: cur().x, y: cur().y, moved: false }; if (b) try { canvas.setPointerCapture(e.pointerId); } catch (x) {} });
  canvas.addEventListener("pointermove", function (e) {
    if (!drag) return; var p = pos(e), dx = p.x - drag.p.x, dy = p.y - drag.p.y; if (Math.abs(dx) + Math.abs(dy) > 14) drag.moved = true;
    if (!drag.b || !drag.moved) return; var s = cur(), c = function (v) { return Math.min(1, Math.max(-1, v)); };
    if (drag.b.rx > 1) s.x = c(drag.x + dx / (drag.b.rx / 2)); if (drag.b.ry > 1) s.y = c(drag.y + dy / (drag.b.ry / 2)); draw();
  });
  canvas.addEventListener("pointercancel", function () { drag = null; });
  canvas.addEventListener("pointerup", function (e) {
    var d = drag; drag = null; if (!d) return; if (d.moved) { if (d.b) { if (d.b.rx <= 1 && d.b.ry <= 1) say("사진을 조금 확대하면 끌어서 옮길 수 있어요."); changed({ now: 1, fonts: false }); photoUI(); } return; }
    var p = pos(e), k = hit(p); if (k) focusField(k); else if (tpl().photo && (d.b || photoAt(p))) tab("photo");
  });
  function flat(s) { return String(s).replace(/[\s『』—“”"✓✔…]/g, ""); }
  function hit(p) {
    var L = E.log || [], best = null, i, t = S.resolve(cur(), "preview").text;
    for (i = 0; i < L.length; i++) { var b = L[i]; if (b.photo || p.x < b.x - 24 || p.x > b.x + b.w + 24 || p.y < b.y - 16 || p.y > b.y + b.h + 16) continue; var a = b.w * b.h; if (!best || a < best.a) best = { a: a, t: flat(b.t), b: b }; }
    if (!best || !best.t) return null;
    if (cur().tpl === "star-rating" && best.b.y < canvas.height * 0.3) return "rating";
    var found = null; tpl().fields.forEach(function (f) { var v = flat(t[f.key]); if (!v) return; if (v === best.t) found = { k: f.key, n: 1e4 }; else if (v.indexOf(best.t) >= 0 || (best.t.indexOf(v) >= 0 && v.length > 1)) { var n = Math.min(v.length, best.t.length); if (!found || n > found.n) found = { k: f.key, n: n }; } });
    return found && found.k;
  }
  function focusField(k) {
    tab("content"); var w = root.querySelector('.fld[data-key="' + k + '"]'); if (!w) return; var d = w.closest("details"); if (d) d.open = true;
    var i = w.querySelector("input,textarea,select,button"); i.focus({ preventScroll: true }); w.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); w.classList.add("flash"); setTimeout(function () { w.classList.remove("flash"); }, 900);
  }

  /* ---------- 여러 장 ---------- */
  function go(i) { P.active = i; all(); persist(); }
  function tabs() {
    var box = $("#slideTabs"); box.innerHTML = "";
    P.slides.forEach(function (s, i) { var b = btn("slide-tab" + (i === P.active ? " on" : ""), String(i + 1), function () { go(i); }, (i + 1) + "번째 장, " + C.tpls[s.tpl].name); if (i === P.active) b.setAttribute("aria-current", "true"); box.appendChild(b); });
    if (P.slides.length < C.max) box.appendChild(btn("slide-tab add", "+", function () { dup(); }, "장 추가"));
    $("#setInfo").textContent = P.slides.length + "장 / 최대 " + C.max + "장"; $("#btnDel").disabled = P.slides.length < 2; $("#btnUp").disabled = P.active === 0; $("#btnDown").disabled = P.active === P.slides.length - 1; $("#btnDup").disabled = P.slides.length >= C.max;
    var sel = $("#tplSel"); if (!sel.options.length) C.groups.forEach(function (g) { var o = el("optgroup"); o.label = g[1]; C.order.forEach(function (k) { if (C.tpls[k].stage === g[0]) { var x = el("option", null, C.tpls[k].name); x.value = k; o.appendChild(x); } }); sel.appendChild(o); }); sel.value = cur().tpl;
  }
  function dup(text) {
    if (P.slides.length >= C.max) { say("한 묶음은 " + C.max + "장까지예요."); return; }
    var c = JSON.parse(JSON.stringify(cur())); if (text != null) c.text.title = text; P.slides.splice(P.active + 1, 0, c); P.active++; all(); changed({ now: 1 }); say((P.active + 1) + "번째 장을 만들었어요.");
  }
  function move(d) { var j = P.active + d; if (j < 0 || j >= P.slides.length) return; var s = P.slides.splice(P.active, 1)[0]; P.slides.splice(j, 0, s); P.active = j; tabs(); changed({ now: 1 }); }
  function splitPoint() {
    var t = cur().text.title || ""; if (!has("title") || t.length < 50 || P.slides.length >= C.max) return 0;
    var mid = t.length / 2, best = 0, m, re = /[.!?…]["”']?\s+|\n+/g; while ((m = re.exec(t))) { var e = m.index + m[0].length; if (e < t.length && Math.abs(e - mid) < Math.abs(best - mid)) best = e; }
    if (!best) { re = /\s+/g; while ((m = re.exec(t))) { if (Math.abs(m.index - mid) < Math.abs(best - mid)) best = m.index + 1; } } return best;
  }
  function split() { var n = splitPoint(), t = cur().text.title; if (!n) return; setText("title", t.slice(0, n).trim()); dup(t.slice(n).trim()); P.active--; go(P.active); say("글을 두 장으로 나눴어요. 아래 숫자를 눌러 다음 장을 확인해 보세요."); }

  /* ---------- 저장하기 ---------- */
  var dlg = document.getElementById("saveSheet");
  function D(s) { return dlg.querySelector(s); }
  function clean(s) { return s.replace(/[\\/:*?"<>|\n\r\t]+/g, " ").trim().slice(0, 40).trim(); }
  function fname(i) { return [clean(S.first(P, "book")) || "독서카드", clean(C.tpls[P.slides[i].tpl].name), S.day()].join("-") + (P.slides.length > 1 ? "-" + (i + 1) : ""); }
  function render(i, mode) { var c = document.createElement("canvas"), z = S.SIZES[P.size]; c.width = z[0]; c.height = z[1]; E.render(c.getContext("2d"), S.spec(P, i, mode, photos)); return S.blobOf(c).then(function (b) { c.width = c.height = 1; return new File([b], fname(i) + ".png", { type: "image/png" }); }); }
  function make(mode) {
    return S.fonts(P).then(function () { var out = [], ch = Promise.resolve(); P.slides.forEach(function (s, i) { ch = ch.then(function () { return render(i, mode); }).then(function (f) { out.push(f); }); }); return ch.then(function () { return out; }); });
  }
  function save(mode) {
    var bad = -1; if (!mode) P.slides.some(function (s, i) { if (S.empty(s)) { bad = i; return true; } return false; });
    $("#askBox").hidden = bad < 0; if (bad >= 0) { if (bad !== P.active) go(bad); $("#askBox").scrollIntoView({ block: "center" }); $("#askWrite").focus(); return; }
    var many = P.slides.length > 1; say("카드를 만드는 중…");
    make(mode || "final").then(function (files) {
      pre = files; say(""); logProgress(); rememberBook({});
      D("#sheetTitle").textContent = many ? files.length + "장을 만들었어요" : "카드를 저장했어요"; D("#sheetNote").textContent = "";
      D("#dlOne").textContent = many ? "보고 있는 장만 저장" : "한 번 더 저장"; D("#dlZip").hidden = !many;
      var can = navigator.canShare && navigator.canShare({ files: files }); D("#dlShare").hidden = !can; D("#dlShare").textContent = many ? "모두 공유·사진첩에 넣기" : "공유·사진첩에 넣기";
      if (D("#sheetImg").src) URL.revokeObjectURL(D("#sheetImg").src); D("#sheetImg").src = URL.createObjectURL(files[Math.min(P.active, files.length - 1)]);
      D("#postText").value = caption(); guide(can); if (!dlg.open) dlg.showModal();
      if (!many && !(can && ios())) S.saveBlob(files[0], files[0].name); else if (!many) D("#sheetTitle").textContent = "카드가 완성됐어요";
      S.saveCard(P, photos).then(function () { persist(); D("#sheetBox").textContent = "내 카드함에도 담았어요."; }).catch(function () { D("#sheetBox").textContent = "이 브라우저에서는 카드함에 담지 못했어요. 이미지는 그대로 저장할 수 있어요."; });
    }).catch(function () { say("카드를 만들지 못했어요. 사진을 지우거나 장 수를 줄여 다시 해 보세요."); });
  }
  function ios() { return /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1); }
  function guide(can) {
    var L = ios() ? [can ? "‘공유·사진첩에 넣기’를 누르고 ‘이미지 저장’을 고르면 사진 앱에 들어가요." : "저장한 파일은 ‘파일’ 앱의 다운로드 폴더에 있어요. 길게 눌러 공유한 뒤 ‘이미지 저장’을 고르세요.", "인스타그램에서 + 를 누르고 방금 저장한 사진을 고르세요."]
      : /Android/.test(navigator.userAgent) ? ["저장한 카드는 갤러리(또는 내 파일)의 ‘Download’ 앨범에 있어요.", "인스타그램에서 + 를 누르고 앨범을 ‘Download’로 바꿔 카드를 고르세요."]
      : ["저장한 카드는 컴퓨터의 ‘다운로드’ 폴더에 있어요.", "instagram.com에 들어가 ‘만들기’를 누르고 카드를 끌어다 놓으면 올릴 수 있어요."];
    L.push(P.size === "story" ? "세로로 긴 카드는 게시물이 아니라 ‘스토리’로 올리세요." : "올리기 화면에서 비율 단추를 눌러 카드가 잘리지 않았는지 확인하세요.");
    var o = D("#howTo"); o.innerHTML = ""; L.forEach(function (t) { o.appendChild(el("li", null, t)); });
  }
  function caption() {
    var b = S.first(P, "book"), a = S.first(P, "author"), s = P.slides[0], T = C.tpls[s.tpl], title = (s.text.title || "").trim(), th = S.first(P, "thought"), pg = S.first(P, "page"), L = [];
    if (T.kind === "sentence" && title) L.push("“" + title.replace(/^[“"]|[”"]$/g, "") + "”"); else if (title && T.fields.some(function (f) { return f.key === "title" && f.main; })) L.push(title);
    if (th) L.push(th); if (b) L.push("출처: " + (a ? a + ", " : "") + "『" + b + "』" + (pg ? ", " + pg.replace(/쪽$/, "") + "쪽" : ""));
    var tags = ["#북스타그램", "#독서기록"].concat(C.tags[T.kind] || [], C.tags[T.stage] || []); [b, a].forEach(function (x) { x = x.replace(/[^0-9A-Za-z가-힣_]/g, ""); if (x && x.length <= 20) tags.push("#" + x); });
    return L.join("\n\n") + (L.length ? "\n\n" : "") + tags.filter(function (x, i, r) { return r.indexOf(x) === i; }).join(" ");
  }
  D("#dlOne").addEventListener("click", function () { var f = pre[Math.min(P.active, pre.length - 1)]; S.saveBlob(f, f.name); D("#sheetNote").textContent = "저장했어요."; });
  D("#dlZip").addEventListener("click", function () { Promise.all(pre.map(function (f) { return f.arrayBuffer().then(function (b) { return { name: f.name, data: new Uint8Array(b) }; }); })).then(function (a) { S.saveBlob(Z.make(a), fname(0).replace(/-1$/, "") + ".zip"); D("#sheetNote").textContent = "압축 파일로 저장했어요. 파일을 두 번 누르면 풀려요."; }); });
  D("#dlShare").addEventListener("click", function () { navigator.share({ files: pre }).then(function () { D("#sheetNote").textContent = "공유 창으로 보냈어요."; }).catch(function (e) { if (e && e.name !== "AbortError") D("#sheetNote").textContent = "공유 창을 열지 못했어요. 저장 단추를 눌러 주세요."; }); });
  D("#copyPost").addEventListener("click", function () { var t = D("#postText"); (navigator.clipboard ? navigator.clipboard.writeText(t.value) : Promise.reject()).catch(function () { t.select(); document.execCommand("copy"); }).then(function () { D("#sheetNote").textContent = "글을 복사했어요."; }); });
  D("#sheetClose").addEventListener("click", function () { dlg.close(); });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });

  /* ---------- 화면 ---------- */
  function tab(n) { root.querySelectorAll(".panel-tab").forEach(function (t) { var on = t.dataset.tab === n; t.classList.toggle("on", on); t.setAttribute("aria-selected", on); }); root.querySelectorAll(".panel").forEach(function (p) { p.hidden = p.dataset.panel !== n; }); }
  function all() { $("#askBox").hidden = true; fields(); style(); tabs(); photoUI(); draw(); S.fonts(P).then(draw); }
  root.querySelectorAll(".panel-tab").forEach(function (t) { t.addEventListener("click", function () { tab(t.dataset.tab); }); });
  root.querySelectorAll("[data-sz]").forEach(function (b) { b.addEventListener("click", function () { P.size = b.dataset.sz; style(); changed({ now: 1, fonts: false }); }); });
  $("#fontSel").addEventListener("change", function () { P.font = this.value; changed({ now: 1 }); });
  $("#cBg").addEventListener("input", custom); $("#cAc").addEventListener("input", custom);
  $("#cKeep").addEventListener("click", function () { custom(); var l = (S.get("colors", []) || []).filter(function (c) { return Array.isArray(c) && c.join() !== P.custom.join(); }); l.unshift(P.custom.slice()); S.set("colors", l.slice(0, 6)); style(); say("내 색을 저장했어요. 다른 카드에서도 쓸 수 있어요."); });
  $("#btnShuffle").addEventListener("click", shuffle);
  $("#wmOn").addEventListener("change", function () { P.wmOn = this.checked; changed({ fonts: false }); });
  $("#wmText").addEventListener("input", function () { P.wmText = this.value; changed(); });
  $("#pageNum").addEventListener("change", function () { P.pageNum = this.checked; changed({ fonts: false }); });
  $("#photoInput").addEventListener("change", function () { addPhoto(this.files && this.files[0]); this.value = ""; });
  [["#photoZoom", "z"], ["#photoX", "x"], ["#photoY", "y"]].forEach(function (a) { $(a[0]).addEventListener("input", function () { cur()[a[1]] = +this.value; changed({ fonts: false }); }); });
  $("#photoRemove").addEventListener("click", function () { cur().photo = null; changed({ now: 1, fonts: false }); photoUI(); say("사진을 뺐어요."); });
  $("#photoAll").addEventListener("click", function () { var s = cur(); P.slides.forEach(function (o) { o.photo = s.photo; o.z = s.z; o.x = s.x; o.y = s.y; }); changed({ now: 1, fonts: false }); say("모든 장에 같은 사진을 넣었어요."); });
  $("#btnDup").addEventListener("click", function () { dup(); }); $("#btnUp").addEventListener("click", function () { move(-1); }); $("#btnDown").addEventListener("click", function () { move(1); });
  $("#btnDel").addEventListener("click", function () { if (P.slides.length < 2) return; P.slides.splice(P.active, 1); P.active = Math.min(P.active, P.slides.length - 1); all(); changed({ now: 1 }); say("장을 지웠어요. 되돌리기로 살릴 수 있어요."); });
  $("#tplSel").addEventListener("change", function () { cur().tpl = this.value; all(); changed({ now: 1 }); });
  $("#btnSplit").addEventListener("click", split);
  $("#btnUndo").addEventListener("click", function () { step(-1); }); $("#btnRedo").addEventListener("click", function () { step(1); });
  document.addEventListener("keydown", function (e) { if ((e.ctrlKey || e.metaKey) && !dlg.open && !/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) { var k = e.key.toLowerCase(); if (k === "z") { e.preventDefault(); step(e.shiftKey ? 1 : -1); } else if (k === "y") { e.preventDefault(); step(1); } } });
  $("#btnSave").addEventListener("click", function () { save(); });
  $("#askWrite").addEventListener("click", function () { $("#askBox").hidden = true; var f = tpl().fields.filter(function (x) { return x.main; })[0]; if (f) focusField(f.key); });
  $("#askGo").addEventListener("click", function () { $("#askBox").hidden = true; save("sample"); });
  $("#btnReset").addEventListener("click", function () { mark(true); P = S.newProject(SLUG); all(); changed({ now: 1 }); say("처음 상태로 돌렸어요. 되돌리기를 누르면 방금 전 내용이 다시 나와요."); });

  function start(p) { P = p; hist = []; hi = -1; persist(); mark(true); S.loadPhotos(P, photos).then(all); all(); }
  var q = new URLSearchParams(location.search), id = q.get("card"), o = q.get("open") ? S.opened() : null;
  if (o) start(o);
  else if (id) S.cards().then(function (l) { var c = l.filter(function (x) { return x.id === id; })[0], p = c && S.norm(c.proj); if (p) p.cardId = c.id; start(p || S.draft(SLUG) || S.newProject(SLUG)); }).catch(function () { start(S.draft(SLUG) || S.newProject(SLUG)); });
  else start(S.draft(SLUG) || S.newProject(SLUG));
  if (o || id) history.replaceState(null, "", location.pathname);
  tab(q.get("tab") || "content");
})();
