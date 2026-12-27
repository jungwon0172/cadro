/* 카드로 저장소 — 모든 기록은 이 브라우저 안에만 남는다.
   localStorage: 작업 중인 카드·책 정보·독서 기록 / IndexedDB: 사진·내 카드함 */
(function () {
  var C = window.CARDRO, E = window.CardroEngine, dbp = null;
  function db() {
    if (dbp) return dbp;
    dbp = new Promise(function (ok, no) {
      var r = indexedDB.open("cardro", 1);
      r.onupgradeneeded = function () { r.result.createObjectStore("photos"); r.result.createObjectStore("cards", { keyPath: "id" }); };
      r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); };
    });
    return dbp;
  }
  function tx(store, mode, fn) {
    return db().then(function (d) {
      return new Promise(function (ok, no) {
        var t = d.transaction(store, mode), rq = fn(t.objectStore(store));
        t.oncomplete = function () { ok(rq && rq.result); }; t.onerror = t.onabort = function () { no(t.error); };
      });
    });
  }
  function get(k, d) { try { var v = JSON.parse(localStorage.getItem("cardro:" + k)); return v == null ? d : v; } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem("cardro:" + k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function del(k) { try { localStorage.removeItem("cardro:" + k); } catch (e) {} }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function day(d) { d = d || new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }

  var SIZES = { card: [1080, 1350], story: [1080, 1920], square: [1080, 1080] };
  function str(v, n) { return typeof v === "string" ? v.slice(0, n || 2000) : typeof v === "number" ? String(v) : ""; }
  function numIn(v, a, b, d) { v = +v; return isFinite(v) ? Math.min(b, Math.max(a, v)) : d; }
  var HEX = /^#[0-9a-f]{6}$/i, ID = /^[\w-]{1,40}$/;
  function watermark() { var h = location.hostname; return "카드로" + (h && h !== "localhost" && !/^[\d.]+$/.test(h) ? " · " + h.replace(/^www\./, "") : ""); }
  function newSlide(tpl, text) { return { tpl: tpl, text: text || {}, photo: null, z: 1, x: 0, y: 0 }; }
  function newProject(tpl, text) {
    var T = C.tpls[tpl];
    return { v: 3, slides: [newSlide(tpl, text)], active: 0, palette: T.palette, font: T.font, custom: null, wmOn: true, wmText: watermark(), pageNum: false, size: T.h > 1500 ? "story" : "card" };
  }
  // 밖에서 온 값(저장 파일, 예전 기록)은 모두 여기서 모양을 맞춘 뒤 쓴다
  function norm(p) {
    if (!p || !Array.isArray(p.slides)) return null;
    var sl = p.slides.slice(0, C.max).filter(function (s) { return s && Object.prototype.hasOwnProperty.call(C.tpls, s.tpl); }).map(function (s) {
      var o = newSlide(s.tpl), k; if (s.text && typeof s.text === "object") for (k in s.text) if (/^\w{1,20}$/.test(k)) o.text[k] = str(s.text[k]);
      o.photo = ID.test(s.photo || "") ? s.photo : null; o.z = numIn(s.z, 1, 3, 1); o.x = numIn(s.x, -1, 1, 0); o.y = numIn(s.y, -1, 1, 0); return o;
    });
    if (!sl.length) return null;
    var b = newProject(sl[0].tpl); b.slides = sl; b.active = numIn(p.active, 0, sl.length - 1, 0) | 0;
    if (Array.isArray(p.custom) && HEX.test(p.custom[0]) && HEX.test(p.custom[1])) b.custom = [p.custom[0], p.custom[1]];
    if (Object.prototype.hasOwnProperty.call(C.palettes, p.palette) || (p.palette === "custom" && b.custom)) b.palette = p.palette;
    if (Object.prototype.hasOwnProperty.call(C.fonts, p.font)) b.font = p.font;
    b.wmOn = p.wmOn !== false; if (typeof p.wmText === "string") b.wmText = p.wmText.slice(0, 40);
    b.pageNum = !!p.pageNum; if (SIZES[p.size]) b.size = p.size; if (ID.test(p.cardId || "")) b.cardId = p.cardId;
    return b;
  }
  // 예전 편집기(v2)에서 쓰던 내용 옮기기
  function fromV2(slug) {
    var o = get("v2:" + slug, null), T = C.tpls[slug]; if (!o || !Array.isArray(o.slides)) return null;
    var p = newProject(slug);
    p.slides = o.slides.slice(0, C.max).map(function (old) {
      var s = newSlide(slug); old = old || {};
      T.fields.forEach(function (f) {
        var v = str(old[f.key]); if (old[f.key] == null) return;
        if (v === f.ex || v === "책 제목" || v === "저자 이름" || (f.key === "label" && /^[A-Z' ]+$/.test(v)) || (T.v2 && T.v2[f.key] === v)) return;
        s.text[f.key] = v;
      });
      if (slug === "star-rating" && /★/.test(old.caption || "")) { s.text.rating = String((old.caption.match(/★/g) || []).length); delete s.text.caption; }
      return s;
    });
    ["active", "palette", "font", "wmOn", "wmText", "pageNum"].forEach(function (k) { if (o[k] != null) p[k] = o[k]; });
    return norm(p);
  }
  function draft(slug) { var p = norm(get("v3:" + slug, null)) || fromV2(slug); if (p) delete p.cardId; return p; }

  /* 칸 채우기: 비어 있는 칸은 미리보기에서만 예시를 보여 주고, 저장할 때는 비운다 */
  function resolve(slide, mode) {
    var T = C.tpls[slide.tpl], out = {}, ghosts = [], used = {};
    T.fields.forEach(function (f) { var v = slide.text[f.key]; if (f.g && v != null && v.trim() && v !== f.default) used[f.g] = true; });
    T.fields.forEach(function (f) {
      var v = slide.text[f.key]; if (v == null) v = f.default || "";
      if (!v.trim() && f.ex && !(f.g && used[f.g])) {
        if (mode === "preview") { v = f.ex; ghosts.push(f); }
        else if (mode === "sample" && f.key !== "book" && f.key !== "author") v = f.ex;
      }
      out[f.key] = v;
    });
    return { text: out, ghosts: ghosts };
  }
  function empty(slide) {
    var T = C.tpls[slide.tpl];
    return !T.fields.some(function (f) { return f.ex && f.key !== "book" && f.key !== "author" && (slide.text[f.key] || "").trim(); });
  }
  function palette(p) { return p.palette === "custom" && p.custom ? E.makePalette(p.custom[0], p.custom[1]) : C.palettes[p.palette]; }
  function spec(p, i, mode, photos) {
    var s = p.slides[i], T = C.tpls[s.tpl], z = SIZES[p.size];
    return { design: T.design, variant: T.variant, w: z[0], h: z[1], palette: palette(p), font: C.fonts[p.font], text: resolve(s, mode).text,
      photo: T.photo && s.photo && photos ? photos[s.photo] : null, photoZoom: { z: s.z, x: s.x, y: s.y }, watermark: p.wmOn ? p.wmText : "",
      page: { index: i, total: p.slides.length, show: p.pageNum }, seed: s.tpl };
  }
  function fonts(p) {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var f = C.fonts[p.font], txt = "가나다0123456789월화수목금토일완독쪽" + p.wmText;
    p.slides.forEach(function (s) { var t = resolve(s, "preview").text; for (var k in t) txt += t[k]; });
    var set = [f.weight + " 40px " + f.family, f.boldWeight + " 40px " + f.family, '400 30px "Noto Sans KR"', '500 30px "Noto Sans KR"', '700 30px "Noto Sans KR"', '700 60px "Noto Serif KR"'];
    return Promise.all(set.map(function (s) { return document.fonts.load(s, txt).catch(function () {}); }));
  }

  /* 사진 */
  function toCanvas(blob) {
    return new Promise(function (ok, no) {
      var u = URL.createObjectURL(blob), im = new Image();
      im.onload = function () {
        var s = Math.min(1, 1800 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(im.naturalWidth * s)); c.height = Math.max(1, Math.round(im.naturalHeight * s));
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c);
      };
      im.onerror = function () { URL.revokeObjectURL(u); no(new Error("image")); }; im.src = u;
    });
  }
  function blobOf(c, type, q) { return new Promise(function (ok, no) { c.toBlob(function (b) { b ? ok(b) : no(new Error("blob")); }, type || "image/png", q); }); }
  function addPhoto(file) {
    return toCanvas(file).then(function (c) {
      var id = uid();
      return blobOf(c, "image/jpeg", 0.9).then(function (b) { return tx("photos", "readwrite", function (s) { return s.put(b, id); }).then(function () { return true; }, function () { return false; }); }).then(function (kept) { return { id: id, canvas: c, kept: kept }; });
    });
  }
  function loadPhotos(p, into) {
    var ids = p.slides.map(function (s) { return s.photo; }).filter(function (x, i, a) { return x && a.indexOf(x) === i && !into[x]; });
    return Promise.all(ids.map(function (id) { return tx("photos", "readonly", function (s) { return s.get(id); }).then(function (b) { return b ? toCanvas(b).then(function (c) { into[id] = c; }) : null; }).catch(function () {}); }));
  }

  /* 내 카드함 */
  function thumb(p, photos) {
    var i = 0, z = SIZES[p.size], c = document.createElement("canvas"), t = document.createElement("canvas"); c.width = z[0]; c.height = z[1];
    E.render(c.getContext("2d"), spec(p, i, "sample", photos)); t.width = 320; t.height = Math.round(320 * z[1] / z[0]); t.getContext("2d").drawImage(c, 0, 0, t.width, t.height);
    return t.toDataURL("image/jpeg", 0.8);
  }
  function first(p, key) { for (var i = 0; i < p.slides.length; i++) { var v = (p.slides[i].text[key] || "").trim(); if (v) return v; } return ""; }
  // 같은 카드를 고치면 덮어쓰고, 책과 글이 모두 바뀌었으면 새 카드로 담는다
  function saveCard(p, photos) {
    return cards().then(function (all) {
      var j = JSON.stringify(p.slides), old = all.filter(function (c) { return p.cardId ? c.id === p.cardId : JSON.stringify(c.proj && c.proj.slides) === j; })[0];
      if (old && p.cardId && old.book !== first(p, "book") && first(old.proj, "title") !== first(p, "title")) old = null;
      var id = old ? old.id : uid(); p.cardId = id;
      var c = { id: id, made: old ? old.made : Date.now(), t: Date.now(), proj: JSON.parse(JSON.stringify(p)), thumb: thumb(p, photos), tpl: p.slides[0].tpl, n: p.slides.length, book: first(p, "book"), author: first(p, "author"), rating: first(p, "rating"), end: first(p, "endDate") };
      return putCard(c).then(function () { return c; });
    });
  }
  function cards() { return tx("cards", "readonly", function (s) { return s.getAll(); }).then(function (a) { return (a || []).sort(function (x, y) { return y.t - x.t; }); }); }
  function removeCard(id) { return tx("cards", "readwrite", function (s) { return s.delete(id); }); }
  function putCard(c) { return tx("cards", "readwrite", function (s) { return s.put(c); }); }

  /* 다른 화면에서 편집기로 넘기기 */
  function open(p, base) { try { sessionStorage.setItem("cardro:open", JSON.stringify(p)); } catch (e) {} location.href = (base || "") + "templates/" + p.slides[0].tpl + ".html?open=1"; }
  function opened() { try { var v = JSON.parse(sessionStorage.getItem("cardro:open")); sessionStorage.removeItem("cardro:open"); return norm(v); } catch (e) { return null; } }

  /* 책 검색 (사이트에 검색 키가 있을 때만 켜진다) */
  function searchOn() {
    var k = "cardro:search", v; try { v = sessionStorage.getItem(k); } catch (e) {}
    if (v) return Promise.resolve(v === "1");
    return fetch("/api/book").then(function (r) { return r.ok ? r.json() : { on: false }; }).then(function (d) { try { sessionStorage.setItem(k, d.on ? "1" : "0"); } catch (e) {} return !!d.on; }).catch(function () { return false; });
  }
  // 책 찾기 창을 box 안에 만든다. pick({title, author, publisher, pages})
  function bookSearch(box, input, pick) {
    searchOn().then(function (on) {
      if (!on) return;
      var b = document.createElement("button"), out = document.createElement("div"); b.type = "button"; b.className = "mini-btn"; b.textContent = "책 찾기"; out.className = "search-out"; out.setAttribute("aria-live", "polite");
      box.appendChild(b); box.appendChild(out);
      b.addEventListener("click", function () {
        var q = input.value.trim(); if (!q) { out.textContent = "책 제목을 먼저 적어 주세요."; return; }
        out.textContent = "찾는 중…";
        fetch("/api/book?q=" + encodeURIComponent(q)).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
          out.textContent = (d.items || []).length ? "" : "찾지 못했어요. 직접 적어 주세요.";
          (d.items || []).forEach(function (it) {
            var x = document.createElement("button"); x.type = "button"; x.className = "pick"; x.textContent = it.title + " · " + it.author + (it.publisher ? " · " + it.publisher : "");
            x.addEventListener("click", function () {
              out.textContent = ""; pick(it);
              if (it.isbn) fetch("/api/book?isbn=" + encodeURIComponent(it.isbn)).then(function (r) { return r.json(); }).then(function (e) { if (e.pages) { it.pages = String(e.pages); pick(it); } }).catch(function () {});
            });
            out.appendChild(x);
          });
        }).catch(function () { out.textContent = "지금은 검색이 안 돼요. 직접 적어 주세요."; });
      });
    });
  }

  function saveBlob(blob, name) {
    var u = URL.createObjectURL(blob), a = document.createElement("a"); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 8000);
  }
  window.CardroStore = { get: get, set: set, del: del, uid: uid, day: day, tx: tx, SIZES: SIZES, newSlide: newSlide, newProject: newProject, norm: norm, draft: draft, resolve: resolve, empty: empty, spec: spec, fonts: fonts, palette: palette,
    addPhoto: addPhoto, loadPhotos: loadPhotos, blobOf: blobOf, saveCard: saveCard, cards: cards, removeCard: removeCard, putCard: putCard, first: first, open: open, opened: opened, bookSearch: bookSearch, saveBlob: saveBlob };
})();
