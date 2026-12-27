// 갤러리·공유 이미지 만들기: 사이트를 로컬 서버로 연 뒤  node build/images.js http://127.0.0.1:8123 [slug,slug]
const { execSync } = require('child_process'), fs = require('fs'), path = require('path');
const { chromium } = require(path.join(execSync('npm root -g').toString().trim(), 'playwright'));
const ROOT = path.dirname(__dirname), BASE = process.argv[2] || 'http://127.0.0.1:8123', ONLY = (process.argv[3] || '').split(',').filter(Boolean);
const demo = JSON.parse(execSync('python3 -c "import sys,json;sys.path.insert(0,\'build/content\');import templates as t;print(json.dumps(t.DEMO))"', { cwd: ROOT }).toString());
const meta = JSON.parse(execSync('python3 build/ogdata.py', { cwd: ROOT }).toString());
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  await p.goto(BASE + '/make.html', { waitUntil: 'load' });
  await p.evaluate(d => { window.DEMO = d; window.out = {}; }, demo);
  await p.evaluate(async () => {   // 예시 풍경 사진 (직접 그린 그림)
    const C = CARDRO, S = CardroStore;
    window.scene = function (n) {
      const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const x = c.getContext('2d');
      const g = x.createLinearGradient(0, 0, 0, 1350); (n ? ['#F3C99B', '#E79A73', '#6B4A55'] : ['#CFE3EA', '#F2E4CB', '#C9A57C']).forEach((k, i) => g.addColorStop(i / 2, k)); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
      x.fillStyle = n ? '#FFF1D0' : '#FFF9E8'; x.beginPath(); x.arc(n ? 760 : 300, 330, 95, 0, 7); x.fill();
      [['#8FA9A0', 620, 90], ['#6F8D7F', 720, 70], ['#4F6B5E', 820, 50]].forEach((h, i) => { x.fillStyle = n ? ['#A8636A', '#7F4A5A', '#573647'][i] : h[0]; x.beginPath(); x.moveTo(0, 1350); for (let a = 0; a <= 1080; a += 12) x.lineTo(a, h[1] + Math.sin(a / (150 + i * 40) + i * 2) * h[2]); x.lineTo(1080, 1350); x.fill(); });
      x.fillStyle = n ? '#3B2630' : '#7B5A3C'; x.fillRect(0, 1010, 1080, 340); x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(0, 1010, 1080, 8);
      const page = (s) => { x.beginPath(); x.moveTo(540, 1000); x.quadraticCurveTo(540 + s * 150, 930, 540 + s * 330, 985); x.lineTo(540 + s * 380, 1090); x.quadraticCurveTo(540 + s * 170, 1040, 540, 1110); x.fill(); };
      x.fillStyle = '#FBF4E4'; page(-1); x.fillStyle = '#F1E7D2'; page(1); x.strokeStyle = 'rgba(90,70,50,.35)'; x.lineWidth = 4;
      for (let i = 0; i < 4; i++) [-1, 1].forEach(s => { x.beginPath(); x.moveTo(540 + s * 50, 1005 + i * 22 - 12); x.quadraticCurveTo(540 + s * 180, 965 + i * 24, 540 + s * 310, 1005 + i * 20); x.stroke(); });
      return c;
    };
    window.mk = async function (k, w) {
      const p = S.newProject(k, DEMO[k]); p.wmText = '카드로'; await S.fonts(p); await S.fonts(p);
      const ph = {}; if (C.tpls[k].kind === 'photo' || k === 'impressive-phrase') { p.slides[0].photo = 'd'; ph.d = scene(k === 'photo-diary' || k === 'reading-place' ? 1 : 0); }
      const z = S.SIZES[p.size], c = document.createElement('canvas'); c.width = z[0]; c.height = z[1]; CardroEngine.render(c.getContext('2d'), S.spec(p, 0, 'final', ph)); out[k] = c;
      const t = document.createElement('canvas'); t.width = w; t.height = Math.round(w * z[1] / z[0]); const y = t.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(c, 0, 0, t.width, t.height); return t.toDataURL('image/jpeg', 0.86);
    };
  });
  const save = (f, d) => fs.writeFileSync(path.join(ROOT, f), Buffer.from(d.split(',')[1], 'base64'));
  for (const k in demo) if (!ONLY.length || ONLY.includes(k)) save(`assets/images/templates/${k}.jpg`, await p.evaluate(k => mk(k, 540), k));
  if (!ONLY.length) {
    await p.addStyleTag({ url: 'https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@700&family=Noto+Sans+KR:wght@400;500&display=block' });
    await p.evaluate(async t => { await Promise.all(['700 60px "Noto Serif KR"', '400 26px "Noto Sans KR"', '500 24px "Noto Sans KR"'].map(f => document.fonts.load(f, t))); }, JSON.stringify(meta));
    for (const m of meta) save(`assets/images/og/${m.f}.jpg`, await p.evaluate(m => {
      const c = document.createElement('canvas'); c.width = 1200; c.height = 630; const x = c.getContext('2d'); x.fillStyle = '#FAF7F1'; x.fillRect(0, 0, 1200, 630);
      const put = (k, cx, cy, h, r) => { const s = out[k], w = h * s.width / s.height; x.save(); x.translate(cx, cy); x.rotate(r); x.shadowColor = 'rgba(33,31,28,.3)'; x.shadowBlur = 26; x.shadowOffsetY = 10; x.fillStyle = '#fff'; x.fillRect(-w / 2 - 10, -h / 2 - 10, w + 20, h + 20); x.shadowColor = 'transparent'; x.imageSmoothingQuality = 'high'; x.drawImage(s, -w / 2, -h / 2, w, h); x.restore(); };
      if (m.k.length > 1) { put(m.k[1], 750, 325, 430, -0.12); put(m.k[2], 1060, 325, 430, 0.12); put(m.k[0], 900, 315, 500, 0); } else put(m.k[0], 930, 315, 520, 0);
      x.fillStyle = m.c; x.fillRect(72, 84, 37, 4); x.font = '500 24px "Noto Sans KR"'; x.fillText(m.e, 124, 95); x.fillStyle = '#211F1C';
      const wrap = (t, f, w) => { x.font = f; const L = []; let l = ''; t.split(' ').forEach(a => { if (l && x.measureText(l + ' ' + a).width > w) { L.push(l); l = a; } else l = l ? l + ' ' + a : a; }); L.push(l); return L; };
      const W = m.k.length > 1 ? 480 : 560; let s = 64, L; do { L = wrap(m.t, '700 ' + s + 'px "Noto Serif KR"', W); s -= 4; } while ((L.length > 3 || L.some(l => x.measureText(l).width > W)) && s > 34); s += 4;
      let y = 160 + s * .8; L.forEach(l => { x.fillText(l, 72, y); y += s * 1.32; }); x.fillStyle = '#5B564C'; wrap(m.s, '400 26px "Noto Sans KR"', W).slice(0, 2).forEach(l => { x.fillText(l, 72, y); y += 40; });
      x.fillStyle = '#211F1C'; x.font = '700 42px "Noto Serif KR"'; x.fillText('카드로', 72, 580); x.fillStyle = '#5B564C'; x.font = '400 22px "Noto Sans KR"'; x.fillText('cadro-self.vercel.app', 72, 610); return c.toDataURL('image/jpeg', 0.86);
    }, m));
  }
  await b.close();
})();
