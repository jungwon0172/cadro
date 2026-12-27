#!/usr/bin/env python3
"""만든 페이지 검사: python3 build/check.py"""
import glob, html, json, os, re, subprocess, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(R); bad = []
P = [p for p in glob.glob('**/*.html', recursive=True) if not p.startswith(('build/', 'google'))]; ids = {}; T = {}; D = {}; txt = {}
for p in P: ids[p] = set(re.findall(r'id="([^"]+)"', open(p, encoding='utf-8').read()))
for p in P:
    s = open(p, encoding='utf-8').read(); g = lambda r: re.findall(r, s)
    if g(r'naver-site-verification" content="([^"]+)"') != ['142438a037f4c0785fc2566a6c79eb51b4c4f6fc']: bad.append((p, '네이버 태그'))
    if len(g('<h1')) != 1: bad.append((p, 'h1'))
    t = html.unescape(g('<title>(.*?)</title>')[0]); d = g('name="description" content="(.*?)"')[0]
    if t in T: bad.append((p, '제목 중복', T[t]))
    if d in D: bad.append((p, '설명 중복', D[d]))
    T[t] = D[d] = p
    ad = 'adsbygoogle' in s
    if ad != (p == 'index.html' or (p.startswith('articles/') and p != 'articles/index.html')): bad.append((p, '광고 위치'))
    for j in g(r'(?s)<script type="application/ld\+json">(.*?)</script>'): json.loads(j)
    dup = [x for x in set(g(r' id="([^"]+)"')) if g(r' id="([^"]+)"').count(x) > 1]
    if dup: bad.append((p, 'id 중복', dup))
    for u in g(r'(?:href|src)="([^"]+)"'):
        if re.match(r'https?:|mailto:|data:', u): continue
        u, _, h = html.unescape(u).partition('#'); q = u.split('?')[0]; f = p if not q else os.path.normpath(os.path.join('.' if q.startswith('/') else os.path.dirname(p), q.lstrip('/')))
        if os.path.isdir(f): f = os.path.normpath(os.path.join(f, 'index.html'))
        if not os.path.exists(f): bad.append((p, '없는 링크', u))
        elif h and f in ids and h not in ids[f]: bad.append((p, '없는 위치', h))
for u in re.findall('<loc>https://cadro-self.vercel.app/(.*?)</loc>', open('sitemap.xml').read()):
    if not os.path.exists(u if u and not u.endswith('/') else u + 'index.html'): bad.append(('sitemap', u))
old = subprocess.run(['git', 'ls-tree', '-r', '--name-only', 'a09f96f'], capture_output=True, text=True).stdout.split()
for p in [x for x in old if x.endswith('.html') and not x.startswith('google')]:
    o = subprocess.run(['git', 'show', 'a09f96f:' + p], capture_output=True, text=True).stdout
    if not os.path.exists(p): bad.append((p, '사라진 주소')); continue
    n = open(p, encoding='utf-8').read()
    for r in (r'(?s)<title>(.*?)</title>', r'(?s)<h1[^>]*>(.*?)</h1>'):
        a, b = re.search(r, o)[1], re.search(r, n)[1]
        if html.unescape(a) != html.unescape(b): print('제목 바뀜', p, a, '→', b)
print(len(P), '쪽 검사,', '문제 없음' if not bad else bad); sys.exit(bool(bad))
