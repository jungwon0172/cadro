/* =========================================================
   개성 디자인 — 별점 · 사전 · 세로쓰기 · 책 표지 · 도표 · 사진 · 계절
   모두 높이(H)에 맞춰 스스로 배치되므로 4:5, 9:16, 1:1에서 그대로 쓸 수 있다.
   ========================================================= */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory;
  else factory(root.CardroEngine);
})(typeof self !== "undefined" ? self : this, function (E) {
  "use strict";
  var h = E.h, D = E.designs, PI = Math.PI;
  function add(name, fn) { D[name] = fn; E.flex[name] = true; }
  function onColor(c) { return h.isDark(c) ? "#FFFFFF" : "#2B2723"; }
  function fitOne(ctx, fontFn, text, maxW, size, min) {
    var s = size; ctx.font = fontFn(s);
    while (ctx.measureText(text).width > maxW && s > min) { s -= 2; ctx.font = fontFn(s); }
    return s;
  }
  // 한 줄 글자. 칸보다 길면 작아진다
  function line(ctx, spec, text, x, y, size, o) {
    if (!text) return 0; o = o || {};
    var f = o.sans ? function (s) { return h.sans(s, o.w || 400); } : function (s) { return h.disp(spec, s, !!o.bold); };
    var s = fitOne(ctx, f, text, o.max || spec.w - 200, size, o.min || 20);
    ctx.font = f(s); ctx.fillStyle = o.color || spec.palette.ink; ctx.textAlign = o.align || "center"; ctx.textBaseline = "middle";
    ctx.fillText(text, x, y); return ctx.measureText(text).width;
  }
  function base(ctx, spec, strength) {
    var P = spec.palette, dark = h.isDark(P.bg);
    ctx.fillStyle = P.bg; ctx.fillRect(0, 0, spec.w, spec.h); h.paper(ctx, spec.w, spec.h, dark, strength == null ? 0.9 : strength);
    return dark;
  }
  function label(ctx, spec, x, y, align, color) {
    var t = h.tget(spec)("label"); if (!t) return;
    ctx.fillStyle = color || spec.palette.soft; ctx.font = h.sans(27, 500); h.spaced(ctx, t, x, y, 4, align || "center");
  }
  function star(ctx, x, y, R, color, frac, empty) {
    function path() {
      ctx.beginPath();
      for (var i = 0; i < 10; i++) { var a = -PI / 2 + i * PI / 5, q = i % 2 ? R * 0.45 : R; ctx[i ? "lineTo" : "moveTo"](x + Math.cos(a) * q, y + Math.sin(a) * q); }
      ctx.closePath();
    }
    ctx.lineJoin = "round"; path(); ctx.fillStyle = empty; ctx.fill();
    if (frac > 0) { ctx.save(); ctx.beginPath(); ctx.rect(x - R, y - R, R * 2 * frac, R * 2); ctx.clip(); path(); ctx.fillStyle = color; ctx.fill(); ctx.restore(); }
  }
  function num(s) { var m = /-?\d+(?:\.\d+)?/.exec(String(s || "").replace(/,/g, "")); return m ? parseFloat(m[0]) : 0; }
  function sign(ctx, spec, x, y, align, color, max) { line(ctx, spec, h.signature(h.tget(spec)), x, y, 33, { align: align, color: color || spec.palette.soft, max: max }); }
  function card(ctx, x, y, w, hh, r, fill, sh) {
    ctx.save(); h.shadowOn(ctx, 20, 8, sh == null ? 0.13 : sh); h.roundRectPath(ctx, x, y, w, hh, r); ctx.fillStyle = fill; ctx.fill(); h.shadowOff(ctx); ctx.restore();
  }
  function lift(P) { return h.isDark(P.bg) ? h.mix(P.bg, "#FFFFFF", 0.1) : h.mix(P.bg, "#FFFFFF", 0.78); }
  function block(ctx, spec, text, x, top, bottom, w, size, align, color, bold, vpos) {
    var f = h.fitMain(ctx, spec, text, w, Math.max(60, bottom - top), size, 30, !!bold), y = top + Math.max(0, (bottom - top - f.h) * (vpos == null ? 0.5 : vpos));
    ctx.fillStyle = color || spec.palette.ink; ctx.font = h.fontStr(spec.font, f.px, !!bold); h.drawBlock(ctx, f, x, y, align || "center");
    f.y = y; f.end = y + f.h; return f;
  }

  /* 나만의 별점 — 별이 주인공 */
  add("starRating", function (ctx, spec) {
    var W = spec.w, H = spec.h, P = spec.palette, t = h.tget(spec), cx = W / 2, i, dark = base(ctx, spec);
    var v = h.clamp(num(t("rating")), 0, 5), ph = !!spec.photo, sy = H * (ph ? 0.5 : 0.37);
    h.blob(ctx, cx, sy, 560, P.accent, 0.16);
    label(ctx, spec, cx, H * 0.085);
    if (ph) h.coverFrame(ctx, spec, cx - 135, H * 0.13, 270, H * 0.27, -0.02);
    else {
      var big = t("rating") ? (v % 1 ? v.toFixed(1) : String(v)) : "";
      if (big) { ctx.fillStyle = P.ink; ctx.font = h.serif(190, 700); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(big, cx, H * 0.205); }
    }
    for (i = 0; i < 5; i++) star(ctx, cx + (i - 2) * 172, sy + (Math.abs(i - 2) === 2 ? 14 : i === 2 ? -10 : 0), i === 2 ? 92 : 80, P.accent, h.clamp(v - i, 0, 1), h.rgba(P.ink, 0.13));
    var tht = t("thought"), bot = H - (tht ? 330 : 270);
    var f = block(ctx, spec, t("title"), cx, sy + 130, bot, W - 220, 72);
    if (tht) h.thought(ctx, spec, tht, cx, H - 250, W - 220, h.rgba(P.ink, 0.88), "center");
    sign(ctx, spec, cx, H - 180);
    line(ctx, spec, t("caption"), cx, H - 116, 28, { sans: 1, color: P.soft });
    return { dark: dark };
  });

  /* 이 책을 한 줄로 정의하면 — 사전 항목 */
  add("dictEntry", function (ctx, spec) {
    var W = spec.w, H = spec.h, P = spec.palette, t = h.tget(spec), dark = base(ctx, spec), x = 110;
    ctx.fillStyle = P.accent; ctx.fillRect(x, H * 0.1, 90, 12);
    label(ctx, spec, x, H * 0.1 + 60, "left");
    var b = t("book") || "이 책", y = H * 0.27;
    var w = line(ctx, spec, b, x, y, 104, { align: "left", bold: 1, max: spec.photo ? W - 500 : W - 220, min: 44 });
    line(ctx, spec, "[명사] " + (t("author") ? t("author") + "의 책" : "책"), x, y + 92, 32, { sans: 1, align: "left", color: P.soft, max: spec.photo ? W - 500 : W - 220 });
    if (spec.photo) h.coverFrame(ctx, spec, W - 340, H * 0.1, 230, 320, 0.03);
    ctx.fillStyle = h.rgba(P.ink, 0.25); ctx.fillRect(x, y + 146, W - x * 2, 2);
    ctx.fillStyle = P.accentText; ctx.font = h.serif(70, 700); ctx.textAlign = "left"; ctx.fillText("1.", x, y + 246);
    var tht = t("thought"), f = block(ctx, spec, t("title"), x + 100, y + 200, H - (tht ? 400 : 260), W - x * 2 - 100, 78, "left", P.ink, false, 0);
    if (tht) {
      ctx.fillStyle = P.accentText; ctx.font = h.sans(27, 700); ctx.textAlign = "left"; ctx.fillText("예문", x, H - 296);
      h.thought(ctx, spec, tht, x + 100, H - 296, W - x * 2 - 100, h.rgba(P.ink, 0.88), "left");
    }
    ctx.fillStyle = h.rgba(P.ink, 0.25); ctx.fillRect(x, H - 196, W - x * 2, 2);
    line(ctx, spec, t("caption"), x, H - 148, 29, { sans: 1, align: "left", color: P.soft });
    return { dark: dark };
  });

  /* 다음에 읽을 책 — 세로쓰기 */
  add("verticalText", function (ctx, spec) {
    var W = spec.w, H = spec.h, P = spec.palette, t = h.tget(spec), dark = base(ctx, spec), txt = t("title"), i;
    ctx.fillStyle = h.rgba(P.accent, dark ? 0.2 : 0.14); ctx.beginPath(); ctx.arc(W * 0.3, H * 0.66, 270, 0, PI * 2); ctx.fill();
    var top = H * 0.11, room = H * 0.66, right = W - 130, px = 84, cols, step, colW;
    var vf = function (s) { return h.fontStr(spec.font, s * Math.min(1.1, spec.font.scale), false); };
    for (; ; px -= 4) {
      step = px * 1.13; colW = px * 1.62; var per = Math.max(4, Math.floor(room / step)); cols = [];
      txt.split("\n").forEach(function (par) {
        var cur = "";
        par.split(" ").forEach(function (word) {
          while (word.length > per) { if (cur) { cols.push(cur); cur = ""; } cols.push(word.slice(0, per)); word = word.slice(per); }
          if (cur && (cur + " " + word).length > per) { cols.push(cur); cur = word; } else cur = cur ? cur + " " + word : word;
        });
        cols.push(cur);
      });
      if (cols.length * colW <= (spec.photo ? W * 0.5 : W * 0.62) || px <= 36) break;
    }
    if (ctx.__log && px < 52) ctx.__log.tight = true;
    ctx.font = vf(px); ctx.textBaseline = "middle"; ctx.textAlign = "center";
    var log = ctx.__log; ctx.__log = null; ctx.fillStyle = P.ink;
    cols.forEach(function (c, ci) {
      var x = right - colW * ci - colW / 2, y = top + px / 2;
      Array.from(c).forEach(function (ch) {
        if (ch === " ") { y += step * 0.5; return; }
        ctx.save(); ctx.translate(x, y);
        if (/[.,]/.test(ch)) ctx.translate(px * 0.42, -px * 0.5);
        else if (/[~…—\-()“”‘’"'『』「」<>]/.test(ch)) ctx.rotate(PI / 2);
        ctx.fillText(ch, 0, 0); ctx.restore(); y += /[.,]/.test(ch) ? step * 0.55 : step;
      });
    });
    ctx.__log = log;
    if (log) log.push({ t: txt, x: right - colW * cols.length, y: top, w: colW * cols.length, h: room });
    ctx.fillStyle = P.accent; ctx.fillRect(right + 18, top, 5, room);
    if (spec.photo) h.coverFrame(ctx, spec, 110, H * 0.42, 290, 410, -0.03);
    label(ctx, spec, 110, H * 0.13, "left");
    line(ctx, spec, t("book"), 110, H - 268, 56, { align: "left", bold: 1, max: W - 230 });
    line(ctx, spec, t("author"), 110, H - 206, 32, { align: "left", color: P.soft, max: W - 230 });
    line(ctx, spec, t("thought") || t("caption"), 110, H - 142, 30, { sans: 1, align: "left", color: P.accentText, max: W - 230 });
    return { dark: dark };
  });

  /* 이 책을 읽는 이유 — 큰 글자와 여백 */
  add("bigLeft", function (ctx, spec) {
    var W = spec.w, H = spec.h, P = spec.palette, t = h.tget(spec), dark = base(ctx, spec), x = 100;
    ctx.fillStyle = h.rgba(P.accent, 0.13); ctx.font = h.serif(820, 700); ctx.textAlign = "right"; ctx.textBaseline = "middle"; 
    var log = ctx.__log; ctx.__log = null; ctx.fillText("?", W + 40, H * 0.5); ctx.__log = log;
    label(ctx, spec, x, H * 0.1, "left", P.accentText);
    if (spec.photo) h.coverFrame(ctx, spec, W - 330, H * 0.075, 220, 306, 0.04);
    var tht = t("thought");
    block(ctx, spec, t("title"), x, H * (spec.photo ? 0.33 : 0.18), H - (tht ? 350 : 290), W - 220, 104, "left", P.ink, true, 0.35);
    if (tht) h.thought(ctx, spec, tht, x, H - 270, W - 200, h.rgba(P.ink, 0.88), "left");
    ctx.fillStyle = P.accent; ctx.fillRect(x, H - 216, 70, 8);
    sign(ctx, spec, x, H - 164, "left", null, W - 200);
    line(ctx, spec, t("caption"), x, H - 108, 27, { sans: 1, align: "left", color: P.soft });
    return { dark: dark };
  });

  /* 책 제목 소개 — 표지 한 권 */
  add("bookJacket", function (ctx, spec) {
    var W = spec.w, H = spec.h, P = spec.palette, t = h.tget(spec), dark = base(ctx, spec), cx = W / 2;
    h.blob(ctx, cx, H * 0.46, 640, P.accent, 0.16);
    label(ctx, spec, cx, H * 0.075);
    var bh = Math.min(H * 0.6, 880), bw = bh * 0.7, by = H * 0.115, x = cx - bw / 2, ac = P.accent, on = onColor(ac);
    ctx.fillStyle = "rgba(255,255,255,0.92)"; ctx.fillRect(x + 12, by + 10, bw + 8, bh); ctx.fillStyle = "rgba(0,0,0,0.12)"; ctx.fillRect(x + bw + 14, by + 10, 3, bh);
    if (spec.photo) h.coverFrame(ctx, spec, x, by, bw, bh, 0);
    else {
      ctx.save(); h.shadowOn(ctx, 34, 18, 0.34); ctx.fillStyle = ac; ctx.fillRect(x, by, bw, bh); h.shadowOff(ctx);
      ctx.fillStyle = "rgba(0,0,0,0.14)"; ctx.fillRect(x, by, 26, bh);
      ctx.strokeStyle = h.rgba(on, 0.55); ctx.lineWidth = 3; ctx.strokeRect(x + 58, by + 40, bw - 92, bh - 80);
      ctx.restore();
      block(ctx, spec, t("book"), x + 26 + (bw - 26) / 2, by + bh * 0.16, by + bh * 0.56, bw - 170, 82, "center", on, true);
      h.sparkle(ctx, x + 26 + (bw - 26) / 2, by + bh * 0.68, 26, on, 0.85);
      line(ctx, spec, t("author"), x + 26 + (bw - 26) / 2, by + bh * 0.8, 36, { color: on, max: bw - 170 });
    }
    var y = by + bh + 40;
    if (spec.photo) { line(ctx, spec, [t("book"), t("author")].filter(Boolean).join(" · "), cx, y + 24, 36, { color: P.soft }); y += 50; }
    block(ctx, spec, t("title"), cx, y, H - 150, W - 200, 60);
    line(ctx, spec, t("thought") || t("caption"), cx, H - 112, 29, { sans: 1, color: P.soft });
    return { dark: dark };
  });

  /* 도표형 공통 머리 */
  function head(ctx, spec, y) {
    var W = spec.w, P = spec.palette, t = h.tget(spec), x = 90;
    if (spec.photo) h.coverFrame(ctx, spec, W - 240, y - 46, 150, 206, 0.04);
    label(ctx, spec, x, y, "left", P.accentText);
    line(ctx, spec, t("title"), x, y + 74, 72, { align: "left", bold: 1, max: spec.photo ? W - 380 : W - 180, min: 34 });
    sign(ctx, spec, x, y + 142, "left", null, spec.photo ? W - 380 : W - 180);
  }

  /* 이달의 장르 분포 — 도넛 그래프 */
  add("donut", function (ctx, spec) {
    var W = spec.w, H = spec.h, P = spec.palette, t = h.tget(spec), dark = base(ctx, spec), cx = W / 2, i, rows = [], tot = 0;
    head(ctx, spec, H * 0.075);
    for (i = 1; i <= 5; i++) { var n = t("i" + i + "l"), d = t("i" + i + "d"); if (n) { var v = Math.max(0, num(d)); rows.push([n, d, v]); tot += v; } }
    var R = Math.min(220, H * 0.17), cy = H * 0.42, a = -PI / 2;
    var cols = [P.accent, h.mix(P.accent, P.ink, 0.45), h.mix(P.accent, P.bg, 0.42), h.mix(P.ink, P.bg, 0.35), h.mix(P.accent, P.bg, 0.68)];
    ctx.lineCap = "butt"; ctx.lineWidth = R * 0.46;
    ctx.strokeStyle = h.rgba(P.ink, 0.1); ctx.beginPath(); ctx.arc(cx, cy, R, 0, PI * 2); ctx.stroke();
    rows.forEach(function (r, k) {
      if (!tot || !r[2]) return; var e = a + r[2] / tot * PI * 2, gap = rows.length > 1 ? 0.012 : 0;
      ctx.strokeStyle = cols[k]; ctx.beginPath(); ctx.arc(cx, cy, R, a + gap, e - gap); ctx.stroke(); a = e;
    });
    ctx.lineCap = "round";
    line(ctx, spec, t("center"), cx, cy, 58, { bold: 1, max: R * 1.3 });
    var y0 = cy + R * 1.23 + 50, rh = Math.min(92, (H - 90 - y0) / Math.max(1, rows.length));
    rows.forEach(function (r, k) {
      var y = y0 + rh * (k + 0.5);
      ctx.fillStyle = cols[k]; h.roundRectPath(ctx, 120, y - 17, 34, 34, 8); ctx.fill();
      line(ctx, spec, r[0], 184, y, 42, { align: "left", bold: 1, max: 380 });
      line(ctx, spec, r[1] + (tot && !/%/.test(r[1]) ? "  " + Math.round(r[2] / tot * 100) + "%" : ""), W - 120, y, 34, { sans: 1, align: "right", color: P.soft, max: 360 });
    });
    return { dark: dark };
  });

  /* 독서 시간 기록 — 요일 막대 */
  add("weekBars", function (ctx, spec) {
    var W = spec.w, H = spec.h, P = spec.palette, t = h.tget(spec), dark = base(ctx, spec), i, days = ["월", "화", "수", "목", "금", "토", "일"];
    head(ctx, spec, H * 0.075);
    var v = t("days").split(/[,\/\s]+/).map(num).slice(0, 7), mx = Math.max.apply(0, v.concat([30])), sum = v.reduce(function (a, b) { return a + b; }, 0);
    var top = H * 0.34, bot = H * 0.67, bw = 88, gap = (W - 180 - bw * 7) / 6;
    for (i = 0; i < 7; i++) {
      var x = 90 + i * (bw + gap), val = v[i] || 0, bh = (bot - top) * val / mx;
      h.roundRectPath(ctx, x, top, bw, bot - top, 16); ctx.fillStyle = h.rgba(P.ink, 0.07); ctx.fill();
      if (val) { h.roundRectPath(ctx, x, bot - Math.max(18, bh), bw, Math.max(18, bh), 16); ctx.fillStyle = val === mx ? P.accent : h.mix(P.accent, P.bg, 0.35); ctx.fill(); }
      line(ctx, spec, val ? String(val) : "", x + bw / 2, bot - Math.max(18, bh) - 26, 28, { sans: 1, w: 700, max: bw + 10 });
      line(ctx, spec, days[i], x + bw / 2, bot + 40, 30, { sans: 1, color: P.soft });
    }
    var hr = Math.floor(sum / 60), tt = sum ? "일주일 " + (hr ? hr + "시간 " : "") + (sum % 60 ? sum % 60 + "분" : "") : "";
    line(ctx, spec, tt.trim(), W / 2, bot + 114, 54, { bold: 1, color: P.accentText });
    var cy = bot + 170, ch = Math.min(150, H - 90 - cy);
    for (i = 1; i <= 3; i++) {
      var cw = (W - 180 - 40) / 3, xx = 90 + (i - 1) * (cw + 20); if (!t("i" + i + "d")) continue;
      card(ctx, xx, cy, cw, ch, 20, lift(P), 0.09);
      line(ctx, spec, t("i" + i + "l"), xx + cw / 2, cy + ch * 0.3, 27, { sans: 1, color: P.soft, max: cw - 30 });
      line(ctx, spec, t("i" + i + "d"), xx + cw / 2, cy + ch * 0.68, 40, { bold: 1, max: cw - 30 });
    }
    return { dark: dark };
  });

  /* 두 책 비교 — 저울 */
  add("scale", function (ctx, spec) {
    var W = spec.w, H = spec.h, P = spec.palette, t = h.tget(spec), dark = base(ctx, spec), cx = W / 2;
    head(ctx, spec, H * 0.075);
    var lean = t("lean") === "왼쪽 책" ? -1 : t("lean") === "오른쪽 책" ? 1 : 0, py = H * 0.34, arm = 290, a = lean * 0.13;
    ctx.strokeStyle = P.ink; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(cx, py); ctx.lineTo(cx, H * 0.7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 130, H * 0.7); ctx.lineTo(cx + 130, H * 0.7); ctx.stroke();
    var L = [cx - Math.cos(a) * arm, py - Math.sin(a) * arm], R = [cx + Math.cos(a) * arm, py + Math.sin(a) * arm];
    ctx.beginPath(); ctx.moveTo(L[0], L[1]); ctx.lineTo(R[0], R[1]); ctx.stroke();
    ctx.fillStyle = P.accent; ctx.beginPath(); ctx.arc(cx, py, 26, 0, PI * 2); ctx.fill();
    [[L, "1", P.accent], [R, "2", h.mix(P.accent, P.ink, 0.5)]].forEach(function (o) {
      var x = o[0][0], y = o[0][1], pl = y + H * 0.2, c = o[2];
      ctx.strokeStyle = h.rgba(P.ink, 0.6); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x - 150, pl); ctx.lineTo(x, y); ctx.lineTo(x + 150, pl); ctx.stroke();
      ctx.fillStyle = c; h.roundRectPath(ctx, x - 122, pl - 86, 244, 78, 8); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,0.9)"; ctx.fillRect(x - 122, pl - 22, 236, 10);
      line(ctx, spec, t("i" + o[1] + "l"), x, pl - 54, 38, { bold: 1, color: onColor(c), max: 215 });
      ctx.fillStyle = P.ink; h.roundRectPath(ctx, x - 172, pl - 2, 344, 16, 8); ctx.fill();
      var f = h.fitFixed(ctx, function (s) { return h.sans(s, 500); }, t("i" + o[1] + "d"), 330, 100, 33, 22, 1.4);
      ctx.fillStyle = P.ink; ctx.font = h.sans(f.px, 500); h.drawBlock(ctx, f, x, pl + 34, "center");
    });
    var y0 = H * 0.76, ch = Math.min(200, H - 90 - y0);
    card(ctx, 90, y0, W - 180, ch, 24, lift(P));
    line(ctx, spec, t("i3l"), cx, y0 + ch * 0.28, 29, { sans: 1, w: 700, color: P.accentText });
    line(ctx, spec, t("i3d"), cx, y0 + ch * 0.64, 48, { bold: 1, max: W - 260 });
    return { dark: dark };
  });

  /* 오늘 읽은 페이지 — 큰 숫자와 쌓인 책장 */
  add("bigPages", function (ctx, spec) {
    var W = spec.w, H = spec.h, P = spec.palette, t = h.tget(spec), dark = base(ctx, spec), cx = W / 2, i;
    head(ctx, spec, H * 0.075);
    var n = num(t("i1d")), left = num(t("i3d")), pages = h.clamp(Math.round(n / 4), n ? 3 : 0, 26), y = H * 0.69, step = Math.min(9, H * 0.0062);
    line(ctx, spec, t("i1d"), cx, H * 0.36, 210, { bold: 1, color: P.accentText, max: W - 200, min: 60 });
    line(ctx, spec, t("i1l"), cx, H * 0.36 + 134, 32, { sans: 1, color: P.soft });
    var r = h.rng(spec.seed + "pg");
    h.shadowOn(ctx, 16, 8, 0.2); ctx.fillStyle = P.accent; h.roundRectPath(ctx, cx - 300, y, 600, 22, 8); ctx.fill(); h.shadowOff(ctx);
    for (i = 0; i < pages; i++) { var o = (r() - 0.5) * 16; ctx.fillStyle = i % 2 ? "#FFFDF7" : "#EFE6D4"; ctx.fillRect(cx - 284 + o, y - (i + 1) * step, 568, step - 1.5); ctx.strokeStyle = "rgba(60,40,20,0.18)"; ctx.lineWidth = 1; ctx.strokeRect(cx - 284 + o, y - (i + 1) * step, 568, step - 1.5); }
    if (n && left) {
      var p = n / (n + left), by = y + 58; h.roundRectPath(ctx, 90, by, W - 180, 20, 10); ctx.fillStyle = h.rgba(P.ink, 0.1); ctx.fill();
      h.roundRectPath(ctx, 90, by, Math.max(20, (W - 180) * p), 20, 10); ctx.fillStyle = P.accent; ctx.fill();
    }
    var cy = y + 110, ch = Math.min(170, H - 90 - cy), cw = (W - 200) / 2;
    [2, 3].forEach(function (k, j) {
      var x = 90 + j * (cw + 20); if (!t("i" + k + "d")) return; card(ctx, x, cy, cw, ch, 22, lift(P), 0.09);
      line(ctx, spec, t("i" + k + "l"), x + cw / 2, cy + ch * 0.3, 29, { sans: 1, color: P.soft, max: cw - 40 });
      line(ctx, spec, t("i" + k + "d"), x + cw / 2, cy + ch * 0.68, 50, { bold: 1, max: cw - 40 });
    });
    return { dark: dark };
  });

  /* 한줄평 — 말풍선 */
  add("bubbles", function (ctx, spec) {
    var W = spec.w, H = spec.h, P = spec.palette, t = h.tget(spec), dark = base(ctx, spec), i;
    head(ctx, spec, H * 0.075);
    var y0 = H * 0.25, room = H - 100 - y0, bh = room / 3 - 44, cols = [P.accent, lift(P), h.mix(P.accent, P.ink, 0.55)];
    for (i = 0; i < 3; i++) {
      var right = i === 1, w = W - 260, x = right ? 170 : 90, y = y0 + i * (bh + 44), c = cols[i], on = i === 1 ? P.ink : onColor(c);
      h.shadowOn(ctx, 18, 8, 0.14); ctx.fillStyle = c; h.roundRectPath(ctx, x, y, w, bh, 40); ctx.fill();
      ctx.beginPath(); if (right) { ctx.moveTo(x + w - 120, y + bh - 4); ctx.lineTo(x + w - 40, y + bh + 40); ctx.lineTo(x + w - 60, y + bh - 20); } else { ctx.moveTo(x + 120, y + bh - 4); ctx.lineTo(x + 40, y + bh + 40); ctx.lineTo(x + 60, y + bh - 20); }
      ctx.closePath(); ctx.fill(); h.shadowOff(ctx);
      line(ctx, spec, t("i" + (i + 1) + "l"), x + 56, y + 62, 32, { sans: 1, w: 700, align: "left", color: i === 1 ? P.accentText : on, max: w - 110 });
      var f = h.fitMain(ctx, spec, t("i" + (i + 1) + "d"), w - 112, bh - 130, 52, 26, true);
      ctx.fillStyle = on; ctx.font = h.fontStr(spec.font, f.px, true); h.drawBlock(ctx, f, x + 56, y + 96 + Math.max(0, (bh - 130 - f.h) / 2), "left");
    }
    return { dark: dark };
  });

  /* 이 책을 추천하는 이유 — 큰 번호 */
  add("bigNumbers", function (ctx, spec) {
    var W = spec.w, H = spec.h, P = spec.palette, t = h.tget(spec), dark = base(ctx, spec), i;
    head(ctx, spec, H * 0.075);
    var y0 = H * 0.25, rh = (H - 110 - y0) / 3;
    for (i = 0; i < 3; i++) {
      var y = y0 + rh * i;
      ctx.fillStyle = h.rgba(P.ink, 0.22); ctx.fillRect(90, y, W - 180, 2);
      ctx.fillStyle = h.mix(P.accent, P.bg, i * 0.18); ctx.font = h.serif(Math.min(230, rh * 0.8), 700); ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(String(i + 1), 90, y + rh * 0.5);
      line(ctx, spec, t("i" + (i + 1) + "l"), 290, y + rh * 0.24, 30, { sans: 1, w: 700, align: "left", color: P.accentText, max: W - 390 });
      var f = h.fitMain(ctx, spec, t("i" + (i + 1) + "d"), W - 390, rh * 0.52, 56, 28, true);
      ctx.fillStyle = P.ink; ctx.font = h.fontStr(spec.font, f.px, true); h.drawBlock(ctx, f, 290, y + rh * 0.37 + Math.max(0, (rh * 0.52 - f.h) / 2), "left");
    }
    return { dark: dark };
  });

  /* 책 기본 정보 — 도서 정보표 */
  add("infoTable", function (ctx, spec) {
    var W = spec.w, H = spec.h, P = spec.palette, t = h.tget(spec), dark = base(ctx, spec), i, rows = [];
    label(ctx, spec, 90, H * 0.075, "left", P.accentText);
    var bw = 330, bh = 460, x = 90, y = H * 0.115;
    if (spec.photo) h.coverFrame(ctx, spec, x, y, bw, bh, -0.015);
    else {
      h.shadowOn(ctx, 24, 12, 0.3); ctx.fillStyle = P.accent; ctx.fillRect(x, y, bw, bh); h.shadowOff(ctx); ctx.fillStyle = "rgba(0,0,0,0.16)"; ctx.fillRect(x, y, 18, bh);
      block(ctx, spec, t("book"), x + 18 + (bw - 18) / 2, y + 50, y + bh - 60, bw - 80, 48, "center", onColor(P.accent), true);
    }
    var tx = x + bw + 56, tw = W - tx - 80;
    var f = block(ctx, spec, t("book"), tx, y + 10, y + 300, tw, 74, "left", P.ink, true, 0);
    line(ctx, spec, t("title"), tx, Math.max(f.end + 50, y + bh - 40), 32, { sans: 1, align: "left", color: P.soft, max: tw });
    for (i = 1; i <= 5; i++) if (t("i" + i + "d")) rows.push([t("i" + i + "l"), t("i" + i + "d")]);
    var y0 = y + bh + 60, rh = Math.min(118, (H - 95 - y0) / Math.max(1, rows.length));
    rows.forEach(function (r, k) {
      var yy = y0 + rh * k; ctx.fillStyle = h.rgba(P.ink, k ? 0.18 : 0.8); ctx.fillRect(90, yy, W - 180, k ? 2 : 4);
      line(ctx, spec, r[0], 100, yy + rh / 2, 32, { sans: 1, w: 700, align: "left", color: P.soft, max: 210 });
      line(ctx, spec, r[1], 330, yy + rh / 2, 42, { align: "left", bold: 1, max: W - 430 });
    });
    return { dark: dark };
  });

  /* 전면 사진 문장 */
  function photoBg(ctx, spec, x, y, w, hh) {
    var P = spec.palette;
    if (spec.photo) { h.drawCover(ctx, spec.photo, x, y, w, hh, spec.photoZoom); return; }
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, hh); ctx.clip();
    var g = ctx.createLinearGradient(x, y, x + w * 0.4, y + hh); g.addColorStop(0, h.mix(P.accent, "#FFE9C8", 0.65)); g.addColorStop(0.55, h.mix(P.accent, "#FFFFFF", 0.25)); g.addColorStop(1, h.mix(P.accent, "#1B1714", 0.6));
    ctx.fillStyle = g; ctx.fillRect(x, y, w, hh);
    h.blob(ctx, x + w * 0.72, y + hh * 0.26, w * 0.5, "#FFF6DF", 0.75);
    [0.62, 0.72, 0.84].forEach(function (k, i) {
      ctx.fillStyle = h.rgba(h.mix(P.accent, "#17120F", 0.35 + i * 0.22), 0.75); ctx.beginPath(); ctx.moveTo(x, y + hh);
      ctx.lineTo(x, y + hh * k); ctx.bezierCurveTo(x + w * 0.3, y + hh * (k - 0.12 + i * 0.05), x + w * 0.55, y + hh * (k + 0.1), x + w, y + hh * (k - 0.06)); ctx.lineTo(x + w, y + hh); ctx.fill();
    });
    ctx.restore();
  }
  add("photoFull", function (ctx, spec) {
    var W = spec.w, H = spec.h, t = h.tget(spec), x = 90, white = "#FFFDF8";
    photoBg(ctx, spec, 0, 0, W, H);
    var g = ctx.createLinearGradient(0, H * 0.3, 0, H); g.addColorStop(0, "rgba(10,8,6,0)"); g.addColorStop(0.45, "rgba(10,8,6,0.55)"); g.addColorStop(1, "rgba(10,8,6,0.85)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); g = ctx.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, "rgba(10,8,6,0.5)"); g.addColorStop(1, "rgba(10,8,6,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 300);
    h.shadowOn(ctx, 14, 2, 0.5); label(ctx, spec, x, 96, "left", white);
    var tht = t("thought"), end = H - (tht ? 262 : 210);
    var f = block(ctx, spec, t("title"), x, H * 0.45, end, W - 180, 76, "left", white, false, 1);
    ctx.fillStyle = spec.palette.accent; ctx.fillRect(x, f.y - 44, 70, 8);
    if (tht) h.thought(ctx, spec, tht, x, H - 214, W - 180, "rgba(255,253,248,0.95)", "left");
    sign(ctx, spec, x, H - 144, "left", "rgba(255,253,248,0.88)", W - 180); h.shadowOff(ctx);
    return { dark: true };
  });

  /* 사진 독서 일기 */
  add("photoDiary", function (ctx, spec) {
    var W = spec.w, H = spec.h, P = spec.palette, t = h.tget(spec), dark = base(ctx, spec), cx = W / 2, ph = H * 0.5;
    ctx.save(); h.shadowOn(ctx, 26, 10, 0.28); ctx.fillStyle = "#FFFEFA"; ctx.fillRect(70, 70, W - 140, ph + 40); h.shadowOff(ctx); ctx.restore();
    photoBg(ctx, spec, 95, 95, W - 190, ph - 40); h.tape(ctx, cx, 74, 230, 58, -0.03, P.accent, 0.6);
    line(ctx, spec, t("date") || h.todayStr(), cx, ph + 86, 28, { sans: 1, color: "#5F564B" });
    label(ctx, spec, cx, ph + 166, "center", P.accentText);
    var tht = t("thought");
    block(ctx, spec, t("title"), cx, ph + 200, H - (tht ? 240 : 190), W - 200, 58);
    if (tht) h.thought(ctx, spec, tht, cx, H - 196, W - 200, h.rgba(P.ink, 0.88), "center");
    sign(ctx, spec, cx, H - 128);
    return { dark: dark };
  });

  /* 계절 문장 공통 글자 */
  function seasonText(ctx, spec, top, bottom, ink, soft) {
    var W = spec.w, t = h.tget(spec), cx = W / 2, tht = t("thought");
    label(ctx, spec, cx, top, "center", soft);
    var f = block(ctx, spec, t("title"), cx, top + 60, bottom - (tht ? 150 : 90), W - 240, 72, "center", ink);
    sign(ctx, spec, cx, f.end + 52, "center", soft);
    if (tht) h.thought(ctx, spec, tht, cx, f.end + 112, W - 240, ink, "center");
  }
  /* 봄 — 벚꽃 */
  add("spring", function (ctx, spec) {
    var W = spec.w, H = spec.h, P = spec.palette, dark = base(ctx, spec, 0.6), r = h.rng(spec.seed + "sp"), i, pk = h.mix("#F2A7B8", P.accent, 0.2);
    h.blob(ctx, W * 0.9, H * 0.08, 520, pk, 0.4); h.blob(ctx, 60, H * 0.95, 460, pk, 0.32);
    ctx.strokeStyle = h.mix("#7A5A4A", P.ink, 0.2); ctx.lineCap = "round"; ctx.lineWidth = 15;
    ctx.beginPath(); ctx.moveTo(W + 20, 40); ctx.quadraticCurveTo(W * 0.72, 60, W * 0.3, 175); ctx.stroke();
    ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(W * 0.72, 86); ctx.quadraticCurveTo(W * 0.62, 180, W * 0.5, 210); ctx.moveTo(W * 0.86, 56); ctx.quadraticCurveTo(W * 0.9, 190, W * 0.83, 270); ctx.stroke();
    for (i = 0; i < 24; i++) { var k = r(), x = W * 0.28 + k * W * 0.72, y = 178 - k * 140 + (r() - 0.35) * 130; h.flower(ctx, x, y, 24 + r() * 20, h.mix(pk, "#FFFFFF", 0.25 + r() * 0.5), "#F4D98A"); }
    for (i = 0; i < 22; i++) { ctx.save(); ctx.translate(r() * W, H * 0.25 + r() * H * 0.7); ctx.rotate(r() * 6); ctx.fillStyle = h.rgba(pk, 0.35 + r() * 0.4); ctx.beginPath(); ctx.ellipse(0, 0, 13, 7, 0, 0, PI * 2); ctx.fill(); ctx.restore(); }
    seasonText(ctx, spec, H * 0.29, H - 140, P.ink, P.soft); return { dark: dark };
  });
  /* 여름 — 바다 */
  add("summer", function (ctx, spec) {
    var W = spec.w, H = spec.h, P = spec.palette, dark = h.isDark(P.bg), i, sea = h.mix(P.accent, "#2E93B8", 0.45), sky = dark ? P.bg : h.mix(P.bg, "#FFFFFF", 0.3);
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H); h.blob(ctx, W * 0.76, H * 0.14, 420, "#FFD27A", 0.5);
    ctx.fillStyle = "#FFC24D"; ctx.beginPath(); ctx.arc(W * 0.78, H * 0.13, 82, 0, PI * 2); ctx.fill();
    ctx.fillStyle = dark ? "rgba(255,255,255,0.16)" : "rgba(255,255,255,0.9)"; [[170, 0.11, 1], [420, 0.17, 0.7]].forEach(function (c) { [[-70, 8, 44], [0, -14, 62], [74, 8, 46]].forEach(function (b) { ctx.beginPath(); ctx.arc(c[0] + b[0] * c[2], H * c[1] + b[1] * c[2], b[2] * c[2], 0, PI * 2); ctx.fill(); }); });
    for (i = 0; i < 4; i++) { ctx.fillStyle = h.mix(sea, "#FFFFFF", 0.55 - i * 0.18); ctx.beginPath(); var y = H * (0.76 + i * 0.055), x; ctx.moveTo(0, H); ctx.lineTo(0, y); for (x = 0; x <= W; x += 12) ctx.lineTo(x, y + Math.sin(x / 95 + i * 1.7) * 13); ctx.lineTo(W, H); ctx.fill(); }
    ctx.fillStyle = "#FFFDF6"; ctx.beginPath(); ctx.moveTo(W * 0.2, H * 0.775); ctx.lineTo(W * 0.2, H * 0.695); ctx.lineTo(W * 0.27, H * 0.765); ctx.fill(); ctx.fillStyle = "#C96A4A"; ctx.beginPath(); ctx.moveTo(W * 0.14, H * 0.772); ctx.lineTo(W * 0.28, H * 0.772); ctx.lineTo(W * 0.25, H * 0.795); ctx.lineTo(W * 0.165, H * 0.795); ctx.fill();
    h.paper(ctx, W, H, dark, 0.5);
    seasonText(ctx, spec, H * 0.26, H * 0.735, P.ink, h.readable(P.soft, sky, 5)); return { dark: true };
  });
  /* 연말 결산 */
  add("yearEnd", function (ctx, spec) {
    var W = spec.w, H = spec.h, P = spec.palette, t = h.tget(spec), r = h.rng(spec.seed + "ye"), cx = W / 2, i;
    var deep = h.isDark(P.bg) ? P.bg : h.mix(P.ink, "#000000", 0.15), light = "#FFF6E0", gold = h.mix("#EBC15E", P.accent, 0.15);
    ctx.fillStyle = deep; ctx.fillRect(0, 0, W, H); h.blob(ctx, cx, H * 0.3, 700, gold, 0.2); h.paper(ctx, W, H, true, 0.6);
    [[180, 0.1, 100], [W - 170, 0.14, 120], [W * 0.62, 0.05, 66]].forEach(function (f) { for (i = 0; i < 18; i++) { var a = i / 18 * PI * 2; ctx.strokeStyle = h.rgba(i % 2 ? gold : light, 0.7); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(f[0] + Math.cos(a) * f[2] * 0.35, H * f[1] + Math.sin(a) * f[2] * 0.35); ctx.lineTo(f[0] + Math.cos(a) * f[2], H * f[1] + Math.sin(a) * f[2]); ctx.stroke(); } });
    for (i = 0; i < 60; i++) { ctx.fillStyle = h.rgba(i % 2 ? gold : light, 0.3 + r() * 0.5); ctx.beginPath(); ctx.arc(r() * W, r() * H, 1 + r() * 3, 0, PI * 2); ctx.fill(); }
    label(ctx, spec, cx, H * 0.1, "center", light);
    line(ctx, spec, t("title"), cx, H * 0.17, 80, { bold: 1, color: light, max: W - 240 });
    line(ctx, spec, t("total"), cx, H * 0.33, 250, { sans: 1, w: 700, color: gold, max: W - 260 });
    line(ctx, spec, t("totalLabel"), cx, H * 0.33 + 150, 36, { color: light });
    var rows = [1, 2, 3, 4].map(function (k) { return [t("i" + k + "l"), t("i" + k + "d")]; }).filter(function (x) { return x[1]; });
    var y0 = H * 0.5, rh = Math.min(124, (H - 240 - y0) / Math.max(1, rows.length));
    rows.forEach(function (q, k) {
      var y = y0 + rh * k; ctx.fillStyle = h.rgba(light, 0.25); ctx.fillRect(110, y, W - 220, 2);
      line(ctx, spec, q[0], 120, y + rh / 2, 31, { sans: 1, align: "left", color: gold, max: 290 });
      line(ctx, spec, q[1], W - 120, y + rh / 2, 42, { bold: 1, align: "right", color: light, max: W - 570 });
    });
    line(ctx, spec, t("caption"), cx, H - 158, 42, { color: light });
    return { dark: true };
  });
  /* 새해 첫 책 — 해돋이 */
  add("newYear", function (ctx, spec) {
    var W = spec.w, H = spec.h, P = spec.palette, dark = h.isDark(P.bg), i, cx = W / 2, sun = h.mix("#E4583A", P.accent, 0.25), hy = H * 0.8;
    var g = ctx.createLinearGradient(0, 0, 0, hy); g.addColorStop(0, P.bg); g.addColorStop(1, h.mix(P.bg, "#FFB37A", 0.45)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, hy); ctx.clip();
    ctx.strokeStyle = h.rgba(sun, 0.2); ctx.lineWidth = 6; for (i = 0; i < 25; i++) { var a = PI + i / 24 * PI; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * 190, hy + Math.sin(a) * 190); ctx.lineTo(cx + Math.cos(a) * 260, hy + Math.sin(a) * 260); ctx.stroke(); }
    ctx.fillStyle = sun; ctx.beginPath(); ctx.arc(cx, hy, 160, 0, PI * 2); ctx.fill(); ctx.restore();
    ctx.fillStyle = h.mix(sun, "#3B2A2A", 0.62); ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, hy - 24); ctx.quadraticCurveTo(W * 0.25, hy - 74, W * 0.46, hy); ctx.quadraticCurveTo(W * 0.75, hy - 60, W, hy - 4); ctx.lineTo(W, H); ctx.fill();
    h.paper(ctx, W, H, dark, 0.7);
    seasonText(ctx, spec, H * 0.1, hy - 280, P.ink, P.soft);
    line(ctx, spec, h.tget(spec)("caption"), cx, H - 132, 36, { color: "#FFF3E2" });
    return { dark: true };
  });

  /* 독서모임 질문 */
  add("clubQuestion", function (ctx, spec) {
    var W = spec.w, H = spec.h, P = spec.palette, t = h.tget(spec), dark = base(ctx, spec), i, qs = [1, 2, 3].map(function (k) { return t("q" + k); }).filter(Boolean);
    head(ctx, spec, H * 0.075);
    var y0 = H * 0.25, rh = (H - 170 - y0) / Math.max(1, qs.length);
    qs.forEach(function (q, k) {
      var y = y0 + rh * k, hh = rh - 30; card(ctx, 90, y, W - 180, hh, 26, lift(P));
      ctx.fillStyle = P.accent; ctx.beginPath(); ctx.arc(160, y + hh / 2, 44, 0, PI * 2); ctx.fill();
      ctx.fillStyle = onColor(P.accent); ctx.font = h.sans(38, 700); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("Q" + (k + 1), 160, y + hh / 2 + 2);
      var f = h.fitMain(ctx, spec, q, W - 180 - 190, hh - 50, 50, 26, true); ctx.fillStyle = P.ink; ctx.font = h.fontStr(spec.font, f.px, true); h.drawBlock(ctx, f, 236, y + (hh - f.h) / 2, "left");
    });
    line(ctx, spec, t("caption"), W / 2, H - 124, 31, { sans: 1, color: P.soft });
    return { dark: dark };
  });
});
