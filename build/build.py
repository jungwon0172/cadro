#!/usr/bin/env python3
"""카드로 페이지 생성기: python3 build/build.py  (HTML·catalog.js·sitemap·rss·llms.txt·sw.js를 다시 만든다)"""
import hashlib, html, json, math, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'build', 'content'))
import templates as TP
import site_data as ST

HOST = 'https://cadro-self.vercel.app'
NAVER = '142438a037f4c0785fc2566a6c79eb51b4c4f6fc'
ADS = 'ca-pub-2557338953436433'
MAIL = 'yjw2172@naver.com'
TODAY, FIRST = '2026-12-27', '2026-11-02'
AUTHOR = '카드로 운영자'
C = lambda *p: os.path.join(ROOT, 'build', 'content', *p)
e = lambda s: html.escape(str(s), quote=True)
J = lambda o: json.dumps(o, ensure_ascii=False).replace('</', '<\\/')
def read(p): return open(p, encoding='utf-8').read()
def write(p, s):
    p = os.path.join(ROOT, p); os.makedirs(os.path.dirname(p), exist_ok=True); open(p, 'w', encoding='utf-8').write(s)
def load(n): return json.loads(read(C(n)))

# ---------- 자료 ----------
OT, OA, OC = load('orig_templates.json'), load('orig_articles.json'), load('orig_collections.json')
ORDER = OT['order'] + TP.ORDER_NEW
STAGE, KIND, MOOD = dict(ST.STAGES), dict(ST.KINDS), dict(ST.MOODS)
GUIDE = {}
for b in re.split(r'^@', read(C('template_guides.txt')), flags=re.M)[1:]:
    ls = b.strip().split('\n'); GUIDE[ls[0].strip()] = {l[0]: l[2:].strip() for l in ls[1:] if l[:2] in ('W ', 'X ', 'B ', 'T ')}
META = {}
for k in ORDER:
    o = OT['t'].get(k) or TP.NEW[k]; g = GUIDE[k]
    META[k] = dict(name=o['name'], no=o['no'], mood=o['mood'], sum=o['summary'], sit=o['sit'], guides=o['guides'], use=o.get('use', ''),
                   title=o.get('title') or f"{o['name']} — 독서 카드뉴스 템플릿 | 카드로", desc=f"{o['summary']}. {re.split(r'(?<=요[.])', g['W'])[0]}", story=k in TP.STORY, g=g)

def fill_of(k):
    xs = [x.strip() for x in GUIDE[k]['X'].split('|')]; F = {f['key']: f for f in TP.T[k][6]}
    if F.get('title', {}).get('main'): return [dict(t=x, set=dict(title=x)) for x in xs]
    if k in ('recommend-reason', 'one-line-review'): return [dict(t=x, set={f'i{i}d': x}) for i, x in enumerate(xs, 1)]
    if k == 'club-question': return [dict(t=x, set={f'q{i}': x}) for i, x in enumerate(xs, 1)]
    if k == 'today-pages': return [dict(t=x, set={f'i{i}d': v.strip() for i, v in enumerate(x.split('/'), 1)}) for x in xs]
    if k == 'book-keywords': return [dict(t=x, set={f'k{i}': x.split('·')[0].strip(), f'd{i}': x.split('·')[1].strip()}) for i, x in enumerate(xs, 1)]
    if k == 'infographic-story': return [dict(t=x, set={f'i{i}l': x.split('·')[0].strip(), f'i{i}d': x.split('·')[1].strip()} if '·' in x else {f'i{i}d': x}) for i, x in enumerate(xs, 1)]
    if k == 'reading-time': return [dict(t=x, set=dict(days=x)) for x in xs if re.fullmatch(r'[\d, ]+', x)]
    if k == 'reading-goal': return [dict(t=x, set={f'goal{i}': x}) for i, x in enumerate(xs, 1)]
    if k == 'reading-progress': return [dict(t=x, set=dict(caption=x)) for x in xs]
    return []

V2 = json.loads(read(C('v2_defaults.json')))
GLOBAL = load('palettes_fonts.json')
def catalog():
    tpls = {}
    for k in ORDER:
        stage, kind, design, variant, pal, font, fields = TP.T[k]; m = META[k]
        tpls[k] = dict(name=m['name'], no=m['no'], mood=m['mood'], stage=stage, kind=kind, design=design, variant=variant, h=1920 if m['story'] else 1350, photo=k not in TP.NOPHOTO,
                       palette=pal, font=font, fields=fields, sum=m['sum'], fill=fill_of(k), v2=V2.get(k, {}))
    keys = {k: {f['key'] for f in TP.T[k][6]} for k in ORDER}
    for k, t in tpls.items():
        for x in t['fill']: assert set(x['set']) <= keys[k], (k, x)
    for s in ST.SETS:
        for k, t in s['slides']: assert set(t) <= keys[k], (s['id'], k, t)
    G = dict(tpls=tpls, order=ORDER, max=8, palettes=GLOBAL['palettes'], paletteOrder=GLOBAL['paletteOrder'], fonts=GLOBAL['fonts'], fontOrder=GLOBAL['fontOrder'],
             combos=ST.COMBOS, questions=ST.QUESTIONS, tags=ST.TAGS, groups=ST.STAGES, sets=ST.SETS)
    write('assets/js/catalog.js', '/* build/build.py가 만드는 파일 */\nwindow.CARDRO=' + J(G) + ';\n')

# ---------- 글 ----------
def inline(s):
    s = e(s); return re.sub(r'\[([^\]]+)\]\(([^)]+)\)', r'<a href="\2">\1</a>', s)
def md(lines):
    out, i = [], 0
    while i < len(lines):
        l = lines[i].rstrip()
        if not l: i += 1; continue
        if l.startswith('## '): out.append(f'<h2>{inline(l[3:])}</h2>'); i += 1
        elif l.startswith('|'):
            rows = []
            while i < len(lines) and lines[i].startswith('|'): rows.append([c.strip() for c in lines[i].strip().strip('|').split('|')]); i += 1
            h = ''.join(f'<th scope="col">{inline(c)}</th>' for c in rows[0]); b = ''.join('<tr>' + ''.join(f'<td>{inline(c)}</td>' for c in r) + '</tr>' for r in rows[1:])
            assert all(len(r) == len(rows[0]) for r in rows), rows
            out.append(f'<div class="table-wrap"><table><thead><tr>{h}</tr></thead><tbody>{b}</tbody></table></div>')
        elif l.startswith('- ') or re.match(r'\d+\. ', l):
            tag = 'ul' if l.startswith('- ') else 'ol'; pat = r'- ' if tag == 'ul' else r'\d+\. '; it = []
            while i < len(lines) and re.match(pat, lines[i]): it.append(re.sub('^' + pat, '', lines[i].rstrip())); i += 1
            out.append(f'<{tag}>' + ''.join(f'<li>{inline(x)}</li>' for x in it) + f'</{tag}>')
        else: out.append(f'<p>{inline(l)}</p>'); i += 1
    return '\n'.join(out)
ART = {}
def articles():
    for n in ('new1.txt', 'new2.txt', 'new3.txt'):
        for b in re.split(r'^@', read(C('articles', n)), flags=re.M)[1:]:
            ls = b.rstrip().split('\n'); slug, title, tpl, rel, ref = [x.strip() for x in ls[0].split('|')]
            tl = [l[2:] for l in ls if l.startswith('> ')]; rest = [l for l in ls[2:] if not l.startswith('> ')]
            assert ls[1].startswith('D ') and len(tl) == 3, slug
            ART[slug] = dict(title=title, desc=ls[1][2:], tldr=tl, body=f'<p class="lead">{inline(rest[0])}</p>\n' + md(rest[1:]), tpl=tpl.split(','), rel=rel.split(','), ref=ref, pub=TODAY)
    add = {}
    for b in re.split(r'^@', read(C('articles', 'add.txt')), flags=re.M)[1:]:
        ls = b.rstrip().split('\n'); slug, tpl, rel, ref = [x.strip() for x in ls[0].split('|')]; add[slug] = (tpl.split(','), rel.split(','), ref, md(ls[1:]))
    for slug, o in OA.items():
        tpl, rel, ref, more = add[slug]; body = o['body'].replace('스타일 탭', '꾸미기 탭')
        ART[slug] = dict(title=o['title'], desc=o['desc'], tldr=[html.unescape(x) for x in o['tldr']], body=body + '\n' + more, tpl=tpl, rel=rel, ref=ref, pub=FIRST)
    listed = [s for g in ST.ARTICLE_GROUPS for s in g[2]]; assert sorted(listed) == sorted(ART), set(listed) ^ set(ART)
    for s, a in ART.items():
        assert all(t in META for t in a['tpl']) and all(r in ART and r != s for r in a['rel']), s
        a['len'] = len(re.sub(r'\s+', ' ', re.sub('<[^>]+>', ' ', a['body']))); a['min'] = max(3, math.ceil(a['len'] / 450)); a['slug'] = s
        assert a['len'] > 1200, (s, a['len'])
    return listed

# ---------- 틀 ----------
VER = {}
def v(path):
    if path not in VER:
        f = os.path.join(ROOT, path); VER[path] = hashlib.md5(open(f, 'rb').read()).hexdigest()[:8] if os.path.exists(f) else '0'
    return f'{path}?v={VER[path]}'
FONT_UI = 'https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@400;500;700&amp;family=Noto+Sans+KR:wght@400;500;700&amp;display=swap'
FONT_CARD = 'https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@400;700&amp;family=Gowun+Dodum&amp;family=Nanum+Pen+Script&amp;family=Gaegu:wght@400;700&amp;family=Gamja+Flower&amp;display=swap'
PRET = 'https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css'
ADJS = f'''<meta name="google-adsense-account" content="{ADS}">
<script>
/* 구글 광고: 거부하면 부르지 않고, 고르기 전에는 맞춤이 아닌 광고만 요청한다 */
(function(){{var c=null;try{{c=localStorage.getItem("cardro_cookie_consent")}}catch(e){{}}if(c==="no")return;
if(c!=="1")(window.adsbygoogle=window.adsbygoogle||[]).requestNonPersonalizedAds=1;
var s=document.createElement("script");s.async=true;s.crossOrigin="anonymous";s.src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client={ADS}";document.head.appendChild(s)}})();
</script>
'''
PAGES = []
def page(path, title, desc, body, og='default', ld=None, ads=False, robots='', card=False, js=(), nav='', cls='', prio=None, ogalt=None, bottom=True, extra_ld=()):
    """path: 저장 위치. 주소는 index.html을 뺀 것."""
    depth = path.count('/'); up = '../' * depth; R = '/' if path == '404.html' else (up or './'); A = '/' if path == '404.html' else up
    url = f'{HOST}/' + re.sub(r'(^|/)index\.html$', r'\1', path); ogu = f'{HOST}/assets/images/og/{og}.jpg'
    robots = robots or 'index,follow,max-snippet:-1,max-image-preview:large,max-video-preview:-1'
    graph = [g for g in (ld or [])]
    scripts = ''.join(f'<script src="{A}{v("assets/js/" + j + ".js")}" defer></script>\n' for j in js)
    head = f'''<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<meta name="robots" content="{robots}">
<link rel="canonical" href="{url}">
<meta name="theme-color" content="#FAF7F1">
<meta property="og:type" content="{'article' if nav == 'guide' and 'index' not in path else 'website'}">
<meta property="og:site_name" content="카드로">
<meta property="og:locale" content="ko_KR">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{ogu}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{e(ogalt or title)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="{A}favicon.svg" type="image/svg+xml">
<link rel="icon" href="{A}favicon.ico" sizes="48x48">
<link rel="apple-touch-icon" href="{A}apple-touch-icon.png">
<link rel="manifest" href="{A}manifest.webmanifest">
<link rel="alternate" type="application/rss+xml" title="카드로 새 글·템플릿" href="{A}rss.xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="{A}{v('assets/css/style.css')}">
<link rel="stylesheet" href="{FONT_UI}" media="print" onload="this.media='all'">
<link rel="stylesheet" href="{PRET}" media="print" onload="this.media='all'">
{f'<link rel="stylesheet" href="{FONT_CARD}">' if card else ''}
{f'<script type="application/ld+json">{J({"@context": "https://schema.org", "@graph": graph})}</script>' if graph else ''}
{ADJS if ads else ''}<meta name="naver-site-verification" content="{NAVER}" />
</head>
'''
    def navi(items, c): return ''.join(f'<a href="{h}"{" aria-current=page" if n == nav else ""}{" class=" + c if c else ""}>{t}</a>' for n, h, t in items)
    top = navi([('home', R, '갤러리'), ('make', A + 'make.html', '만들기'), ('box', A + 'box.html', '내 카드'), ('guide', A + 'articles/', '가이드'), ('about', A + 'about.html', '소개')], '')
    ic = dict(home='M4 11 12 4l8 7v9H4z', make='M4 20h4L19 9l-4-4L4 16z', box='M4 7h16v13H4zM7 4h10', guide='M5 4h9l5 5v11H5zM8 12h8M8 16h8')
    bot = ''.join(f'<a href="{h}"{" aria-current=page" if n == nav else ""}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="{ic[n]}"/></svg>{t}</a>' for n, h, t in [('home', R, '홈'), ('make', A + 'make.html', '만들기'), ('box', A + 'box.html', '내 카드'), ('guide', A + 'articles/', '가이드')])
    cols = ''.join(f'<a href="{A}collections/{s}.html">{t}</a>' for s, t in [('before-reading', '읽기 전'), ('during-reading', '읽는 중'), ('after-reading', '읽고 나서'), ('season-photo', '계절·사진'), ('minimal', '미니멀'), ('sentimental', '감성'), ('infographic', '인포그래픽'), ('story', '스토리 9:16')])
    bar = f'''<div class="cookie-bar" id="cookieBar" role="region" aria-label="쿠키 선택" hidden>
  <p>광고에 쿠키를 써도 될까요? <a href="{A}privacy.html#cookies">자세히</a></p>
  <div><button type="button" id="cookieNo">거부</button><button type="button" id="cookieYes">동의</button></div>
</div>'''
    s = head + f'''<body class="{(cls + (' has-bottom' if bottom else '')).strip()}">
<a class="skip" href="#main">본문으로 바로가기</a>
<header class="site-header">
  <div class="wrap">
    <a href="{R}" class="brand">카드로 <span class="stamp">CARD·RO</span></a>
    <nav class="main-nav" aria-label="주요 메뉴">{top}</nav>
  </div>
</header>
<main id="main">
{body.replace('%A%', A).replace('%R%', R)}
</main>
<footer class="site-footer">
  <div class="wrap">
    <nav class="foot-collections" aria-label="템플릿 모아보기"><span>템플릿 모아보기</span>{cols}</nav>
    <div class="foot-links"><a href="{A}articles/">독서 가이드</a><a href="{A}challenge.html">7일 챌린지</a><a href="{A}worksheet.html">인쇄용 활동지</a><a href="{A}about.html">사이트 소개</a><a href="{A}contact.html">문의하기</a><a href="{A}privacy.html">개인정보처리방침</a><a href="{A}terms.html">이용약관</a></div>
    <div class="foot-meta">© 2026 카드로(cardro). 독서 카드뉴스 템플릿 아카이브.</div>
  </div>
</footer>
{f'<nav class="bottom-nav" aria-label="빠른 메뉴">{bot}</nav>' if bottom else ''}
{bar if ads else ""}
{scripts}<script src="{A}{v('assets/js/app.js')}" defer></script>
</body>
</html>
'''
    s = re.sub(r'\n{2,}', '\n', s); write(path, s)
    if prio and 'noindex' not in robots: PAGES.append((url, prio, og))

def crumbs(url, *items):
    return dict([('@type', 'BreadcrumbList'), ('itemListElement', [{'@type': 'ListItem', 'position': i, 'name': n, 'item': HOST + p} for i, (n, p) in enumerate(items, 1)])])
def tcard(k, lazy=True, h='h3', small=False):
    m = META[k]; st, kd = TP.T[k][0], TP.T[k][1]; H = 960 if m['story'] else 675
    s = ' '.join([m['name'], m['sum'], ' '.join(m['sit']), STAGE[st], KIND[kd], MOOD[m['mood']], '스토리 세로 9:16' if m['story'] else '카드 피드', '사진' if k not in TP.NOPHOTO else '']).lower()
    d = '' if small else f' data-stage="{st}" data-mood="{m["mood"]}" data-format="{"story" if m["story"] else "card"}" data-s="{e(s)}"'
    return f'''<a href="%A%templates/{k}.html" class="card"{d}><div class="thumb{' format-story' if m['story'] else ''}"><img src="%A%{v(f'assets/images/templates/{k}.jpg')}" alt="{e(m['name'])} 카드 완성 예시" width="540" height="{H}" decoding="async"{' loading="lazy"' if lazy else ''}></div><div class="card-body"><{h}>{e(m['name'])}</{h}>{'' if small else f'<p class="summary">{e(m["sum"])}</p>'}<span class="tag mood-{m['mood']}">{MOOD[m['mood']]}{' · 스토리' if m['story'] else ''}</span></div></a>'''
def gcard(s, h='h3'):
    a = ART[s]; return f'<a class="guide-card" href="%A%articles/{s}.html"><div class="guide-meta">읽는 시간 {a["min"]}분</div><{h}>{e(a["title"])}</{h}><p>{e(a["desc"])}</p></a>'
def ul(xs, c=''): return f'<ul{f" class={c}" if c else ""}>' + ''.join(f'<li>{x}</li>' for x in xs) + '</ul>'
def faq(qs): return ''.join(f'<details class="faq-item"><summary>{e(q)}</summary><p>{e(a)}</p></details>' for q, a in qs)
ORG = {'@type': 'Organization', '@id': HOST + '/#org', 'name': '카드로', 'url': HOST + '/', 'logo': {'@type': 'ImageObject', 'url': HOST + '/icon-512.png', 'width': 512, 'height': 512}, 'contactPoint': {'@type': 'ContactPoint', 'contactType': 'customer support', 'email': MAIL, 'availableLanguage': 'ko'}}

exec(compile(read(os.path.join(ROOT, 'build', 'pages.py')), 'build/pages.py', 'exec'))
