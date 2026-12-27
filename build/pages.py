"""페이지 내용. build.py가 읽어서 같은 이름공간에서 실행한다."""
catalog()
GLIST = articles()

# ---------- 편집기 ----------
STUDIO = lambda k: f'''<section class="studio-wrap" aria-label="편집기"><div class="wrap">
<ol class="steps mini-steps"><li><b>1</b>글자 바꾸기</li><li><b>2</b>색·사진 고르기</li><li><b>3</b>저장하기</li></ol>
<div id="studio" class="studio" data-tpl="{k}" data-size="{'story' if META[k]['story'] else 'card'}">
<div class="studio-preview">
  <div class="preview-frame"><canvas width="1080" height="{1920 if META[k]['story'] else 1350}" role="img" aria-label="카드 미리보기"></canvas></div>
  <p class="ghost-note" id="ghostNote" hidden></p>
  <p class="tap-note">카드의 글자를 누르면 바로 고칠 수 있어요.</p>
</div>
<div class="studio-panel">
  <div class="now">지금 카드 <b id="nowTpl">{e(META[k]['name'])}</b></div>
  <div class="panel-tabs" role="tablist"><button type="button" role="tab" class="panel-tab on" data-tab="content" aria-selected="true">내용</button><button type="button" role="tab" class="panel-tab" data-tab="style" aria-selected="false">꾸미기</button><button type="button" role="tab" class="panel-tab" data-tab="photo" aria-selected="false">사진</button><button type="button" role="tab" class="panel-tab" data-tab="set" aria-selected="false">여러 장</button></div>
  <div class="panel" data-panel="content"><div id="fieldsBox"></div>
    <div class="note-in" id="tightBox" hidden><span>글이 길어 글자가 작아졌어요.</span><button type="button" class="mini-btn" id="btnSplit">다음 장으로 나누기</button></div></div>
  <div class="panel" data-panel="style" hidden>
    <button type="button" class="btn outline wide" id="btnShuffle">색과 글꼴 알아서 바꾸기</button>
    <div class="fld"><span class="lab">색 <b id="paletteName"></b></span><div class="swatches" id="paletteBox"></div></div>
    <details class="more"><summary>내 색 만들기</summary><div class="color-row"><label>배경 <input type="color" id="cBg"></label><label>포인트 <input type="color" id="cAc"></label><button type="button" class="mini-btn" id="cKeep">이 색 저장</button></div><div class="hint">글자색은 배경에 맞춰 읽기 좋게 정해져요.</div></details>
    <div class="fld"><label for="fontSel">글꼴</label><select id="fontSel"></select></div>
    <div class="fld"><span class="lab">크기</span><div class="seg"><button type="button" data-sz="card">피드 4:5</button><button type="button" data-sz="story">스토리 9:16</button><button type="button" data-sz="square">정사각형 1:1</button></div></div>
    <div class="fld check"><label><input type="checkbox" id="pageNum"> 장 번호 넣기</label></div>
    <div class="fld check"><label><input type="checkbox" id="wmOn"> 맨 아래 서명 넣기</label><input type="text" id="wmText" maxlength="40" aria-label="서명 글자"></div>
  </div>
  <div class="panel" data-panel="photo" hidden>
    <p class="hint" id="photoNone">이 디자인은 그림으로 꾸며져 있어 사진 자리가 없어요. 사진을 넣고 싶다면 ‘여러 장’ 탭에서 디자인을 ‘사진 위 한 문장’으로 바꿔 보세요.</p>
    <div id="photoAdd"><label class="btn outline wide" for="photoInput">사진 고르기</label><input type="file" id="photoInput" class="sr-only" accept="image/*"><p class="hint">사진은 이 기기에만 저장되고 서버로 보내지 않아요.</p></div>
    <div id="photoCtl" hidden><p class="hint">카드 위에서 사진을 끌어 위치를 맞춰 보세요.</p>
      <div class="fld"><label for="photoZoom">확대</label><input type="range" id="photoZoom" min="1" max="3" step="0.02"></div>
      <div class="fld"><label for="photoX">좌우 위치</label><input type="range" id="photoX" min="-1" max="1" step="0.02"></div>
      <div class="fld"><label for="photoY">위아래 위치</label><input type="range" id="photoY" min="-1" max="1" step="0.02"></div>
      <div class="btn-row"><button type="button" class="mini-btn" id="photoAll">모든 장에 넣기</button><button type="button" class="mini-btn" id="photoRemove">사진 빼기</button></div></div>
  </div>
  <div class="panel" data-panel="set" hidden>
    <p class="hint" id="setInfo"></p>
    <div class="btn-row"><button type="button" class="mini-btn" id="btnDup">이 장 복제</button><button type="button" class="mini-btn" id="btnUp">앞으로</button><button type="button" class="mini-btn" id="btnDown">뒤로</button><button type="button" class="mini-btn" id="btnDel">이 장 지우기</button></div>
    <div class="fld"><label for="tplSel">이 장의 디자인</label><select id="tplSel"></select><div class="hint">글은 그대로 두고 디자인만 바뀌어요. 표지와 본문을 다르게 꾸밀 수 있어요.</div></div>
  </div>
  <div class="slide-bar"><span class="slide-label">장</span><div class="slide-tabs" id="slideTabs"></div></div>
  <div class="ask" id="askBox" hidden><p>아직 내 글이 없어요. 어떻게 할까요?</p><div class="btn-row"><button type="button" class="mini-btn strong" id="askWrite">글 적기</button><button type="button" class="mini-btn" id="askGo">예시 글로 저장</button></div></div>
  <p class="studio-msg" id="studioMsg" role="status" aria-live="polite"></p>
  <div class="save-bar"><button type="button" class="icon-btn" id="btnUndo" aria-label="되돌리기" title="되돌리기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6 4 11l5 5M4 11h10a6 6 0 0 1 0 12"/></svg></button><button type="button" class="icon-btn" id="btnRedo" aria-label="다시 하기" title="다시 하기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 6 5 5-5 5M20 11H10a6 6 0 0 0 0 12"/></svg></button><button type="button" class="btn" id="btnSave">카드 저장하기</button></div>
  <div class="panel-foot"><button type="button" class="link-btn" id="btnReset">처음으로 되돌리기</button><a class="link-btn" href="%A%box.html">내 카드함</a></div>
</div>
</div>
</div></section>
<dialog id="saveSheet" aria-labelledby="sheetTitle"><div class="sheet">
  <button type="button" class="sheet-x" id="sheetClose" aria-label="닫기">✕</button>
  <h2 class="serif" id="sheetTitle">카드를 저장했어요</h2>
  <div class="sheet-top"><img id="sheetImg" alt="완성된 카드"><div class="sheet-btns"><button type="button" class="btn" id="dlShare">공유·사진첩에 넣기</button><button type="button" class="btn outline" id="dlZip">압축 파일로 모두 저장</button><button type="button" class="btn outline" id="dlOne">한 번 더 저장</button><p class="hint" id="sheetBox"></p></div></div>
  <p class="studio-msg" id="sheetNote" role="status"></p>
  <h3>올리는 방법</h3><ol id="howTo"></ol>
  <h3><label for="postText">게시글 초안</label></h3><textarea id="postText" rows="5"></textarea><button type="button" class="mini-btn" id="copyPost">글 복사하기</button>
</div></dialog>'''
EDJS = ['engine', 'designs', 'designs-basic', 'designs-more', 'zip', 'catalog', 'store', 'editor']

def related(k):
    a = TP.T[k]; r = [(3 * (TP.T[x][0] == a[0]) + 3 * (TP.T[x][1] == a[1]) + (META[x]['mood'] == META[k]['mood']) - ((ORDER.index(x) - ORDER.index(k)) % len(ORDER)) / 50, x) for x in ORDER if x != k]
    return [x for _, x in sorted(r, reverse=True)[:4]]
STAGE_PAGE = {'before': 'before-reading', 'during': 'during-reading', 'after': 'after-reading', 'recap': 'infographic'}
for k in ORDER:
    m = META[k]; g = m['g']; st, kd = TP.T[k][0], TP.T[k][1]; mc = 'collections/' + m['mood'] + '.html'
    bad, good = [x.strip() for x in g['B'].split('|')]; xs = [x.strip() for x in g['X'].split('|')]
    body = f'''<section class="detail-head"><div class="wrap">
<div class="breadcrumb"><a href="%A%">갤러리</a> / <a href="%A%{mc}">{MOOD[m['mood']]}</a> / {e(m['name'])}</div>
<h1 class="serif">{e(m['name'])}</h1><p class="summary">{e(m['sum'])}</p>
</div></section>
{STUDIO(k)}
<section class="detail-body"><div class="wrap narrow prose">
<h2>이렇게 써 보세요</h2><p>{e(g['W'])}</p>
<h2>바로 가져다 쓸 예시</h2>{ul([e(x) for x in xs], 'quote-list')}
<h2>조금만 바꾸면 달라져요</h2><div class="ba"><div><span>아쉬운 예</span><p>{e(bad)}</p></div><div class="good"><span>나은 예</span><p>{e(good)}</p></div></div>
<h2>색과 글꼴</h2><p>{e(g['T'])}</p>
<h2>이런 날 어울려요</h2>{f"<p>{e(m['use'])}</p>" if m['use'] else ''}{ul([e(x) for x in m['sit']], 'chips')}
<h2>함께 읽으면 좋은 글</h2>{ul([f'<a href="%A%articles/{s}.html">{e(ART[s]["title"])}</a>' for s in m['guides']])}
</div></section>
<section class="related"><div class="wrap"><h2 class="serif">이어서 만들기 좋은 카드</h2><div class="related-grid">{''.join(tcard(x, small=True) for x in related(k))}</div></div></section>'''
    u = f'/templates/{k}.html'
    page(f'templates/{k}.html', m['title'], m['desc'], body, og=f't-{k}', card=True, js=EDJS, cls='is-editor', bottom=False, prio='0.7', nav='tpl', ogalt=m['name'] + ' 카드 예시',
         ld=[{'@type': 'WebPage', '@id': HOST + u + '#webpage', 'url': HOST + u, 'name': m['title'], 'description': m['desc'], 'inLanguage': 'ko-KR', 'isPartOf': {'@id': HOST + '/#site'}, 'primaryImageOfPage': {'@type': 'ImageObject', 'url': f'{HOST}/assets/images/og/t-{k}.jpg', 'width': 1200, 'height': 630}, 'dateModified': TODAY},
             crumbs(HOST + u, ('갤러리', '/'), (MOOD[m['mood']] + ' 템플릿', '/' + mc), (m['name'], u))])

# ---------- 글 ----------
for s in GLIST:
    a = ART[s]; u = f'/articles/{s}.html'
    if a['ref'] == 'none': src = '<p>이 글은 외부 자료를 인용하지 않은 방법 안내예요. 예시 문장과 숫자는 이해를 돕기 위해 만든 것이에요.</p>'
    else: src = ul([(f'<a href="{e(ST.REFS[r][1])}" target="_blank" rel="noopener">{e(ST.REFS[r][0])}</a>' if ST.REFS[r][1] else e(ST.REFS[r][0])) for r in a['ref'].split(',')])
    body = f'''<article class="article"><div class="wrap narrow">
<div class="breadcrumb"><a href="%A%">갤러리</a> / <a href="./">가이드</a></div>
<h1 class="serif">{e(a['title'])}</h1>
<div class="guide-meta">글 <a href="%A%about.html#writer">{AUTHOR}</a> · <time datetime="{a['pub']}">{a['pub'].replace('-', '. ')}.</time> 게시{f' · <time datetime="{TODAY}">{TODAY.replace("-", ". ")}.</time> 수정' if a['pub'] != TODAY else ''} · 읽는 시간 {a['min']}분</div>
<div class="tldr"><strong>한눈에 보기</strong>{ul([e(x) for x in a['tldr']])}</div>
{a['body']}
<aside class="sources"><h2>참고한 자료</h2>{src}<p>틀린 내용을 발견하셨다면 <a href="%A%contact.html">알려 주세요</a>. 확인하고 고친 날짜를 남길게요.</p></aside>
</div>
<div class="wrap"><div class="article-templates"><h2 class="serif">이 글과 어울리는 카드</h2><div class="related-grid">{''.join(tcard(x, small=True) for x in a['tpl'][:4])}</div></div>
<div class="article-more"><h2 class="serif">이어서 읽기</h2><div class="guide-grid">{''.join(gcard(x) for x in a['rel'][:3])}</div></div></div></article>'''
    page(f'articles/{s}.html', OA[s]['ptitle'] if s in OA else a['title'] + ' | 카드로 독서 가이드', a['desc'], body, og=f'a-{s}', ads=True, nav='guide', prio='0.7', ogalt=a['title'],
         ld=[{'@type': 'Article', '@id': HOST + u + '#article', 'headline': a['title'], 'description': a['desc'], 'url': HOST + u, 'mainEntityOfPage': HOST + u, 'image': f'{HOST}/assets/images/og/a-{s}.jpg', 'inLanguage': 'ko-KR', 'datePublished': a['pub'], 'dateModified': TODAY, 'author': {'@type': 'Person', 'name': AUTHOR, 'url': HOST + '/about.html'}, 'publisher': ORG},
             crumbs(HOST + u, ('갤러리', '/'), ('독서 가이드', '/articles/'), (a['title'], u))])
groups = ''.join(f'<section class="guide-group"><h2 class="serif">{e(t)}</h2><p class="hint">{e(d)}</p><div class="guide-grid">{"".join(gcard(s) for s in l)}</div></section>' for t, d, l in ST.ARTICLE_GROUPS)
page('articles/index.html', '독서 가이드 — 독서 기록·북스타그램·카드뉴스 만드는 법 | 카드로', '북스타그램 시작, 독서 기록 습관, 독서모임 발제문, 카드뉴스 구성, 독서 결산까지 독서를 기록하는 방법을 정리한 가이드 모음.',
     f'<section class="static-page"><div class="wrap"><h1 class="serif">독서 가이드</h1><p class="lead">북스타그램, 독서 기록, 독서모임, 카드뉴스 만들기까지 — 책을 더 오래 기억하고 더 꾸준히 기록하는 방법을 정리했어요.</p>{groups}</div></section>', nav='guide', prio='0.8',
     ld=[{'@type': 'CollectionPage', 'url': HOST + '/articles/', 'name': '독서 가이드', 'inLanguage': 'ko-KR', 'mainEntity': {'@type': 'ItemList', 'itemListElement': [{'@type': 'ListItem', 'position': i, 'url': f'{HOST}/articles/{s}.html', 'name': ART[s]['title']} for i, s in enumerate(GLIST, 1)]}}])

# ---------- 모아보기 ----------
def fix_col(s): return s.replace('스타일 탭', '꾸미기 탭').replace('세트 탭의 &#x27;현재 장 복제해 추가&#x27;를', '여러 장 탭의 &#x27;이 장 복제&#x27;를').replace('세트 탭', '여러 장 탭').replace('하단 서명', '맨 아래 서명').replace('이모아', '이 모아')
def bump(s, n): return re.sub(r'11종|3종', f'{n}종', s)
CN = {}
for c, o in OC.items():
    ks = [k for k in ORDER if (META[k]['story'] if c == 'story' else META[k]['mood'] == c)]; n = len(ks); CN[c] = n; intro = fix_col(o['intro']).replace('../templates/', '%A%templates/')
    if c == 'story': intro += '<p>아래 세 가지 말고도 모든 카드를 편집기의 꾸미기 탭에서 스토리 9:16 크기로 바꿀 수 있어요.</p>'
    b = fix_col(o['body']); b = re.sub(r"<div class='faq-item'><h3>(.*?)</h3><p>(.*?)</p></div>", r'<details class="faq-item"><summary>\1</summary><p>\2</p></details>', b)
    body = f'''<section class="static-page"><div class="wrap"><div class="breadcrumb"><a href="%A%">갤러리</a> / 모아보기</div><h1 class="serif">{o['h1']}</h1><div class="collection-intro">{intro}</div>
<h2 class="sr-only">템플릿 {n}종</h2><div class="gallery-grid">{''.join(tcard(k, i > 3, small=False) for i, k in enumerate(ks))}</div><div class="collection-body">{b}</div>
<div class="article-more"><h2 class="serif">함께 읽으면 좋은 글</h2><div class="guide-grid">{''.join(gcard(s) for s in o['guides'])}</div></div></div></section>'''
    u = f'/collections/{c}.html'
    page(f'collections/{c}.html', bump(o['title'], n), bump(o['desc'], n), body, og=f'collection-{c}', prio='0.8', nav='col', ld=[{'@type': 'CollectionPage', 'url': HOST + u, 'name': o['h1'], 'inLanguage': 'ko-KR'}, crumbs(HOST + u, ('갤러리', '/'), (o['h1'], u))])
for c, o in ST.COLLECTIONS.items():
    ks = o.get('slugs') or [k for k in ORDER if TP.T[k][0] == o['stage']]; CN[c] = len(ks); u = f'/collections/{c}.html'
    body = f'''<section class="static-page"><div class="wrap"><div class="breadcrumb"><a href="%A%">갤러리</a> / 모아보기</div><h1 class="serif">{o['h1']}</h1><div class="collection-intro">{''.join(f'<p>{e(p)}</p>' for p in o['intro'])}</div>
<h2 class="sr-only">카드 {len(ks)}종</h2><div class="gallery-grid">{''.join(tcard(k, i > 3) for i, k in enumerate(ks))}</div><div class="collection-body prose"><h2>잘 쓰는 방법</h2>{ul([e(t) for t in o['tips']])}</div>
<div class="article-more"><h2 class="serif">함께 읽으면 좋은 글</h2><div class="guide-grid">{''.join(gcard(s) for s in o['guides'])}</div></div></div></section>'''
    page(f'collections/{c}.html', o['title'], o['desc'], body, og=f'collection-{c}', prio='0.8', nav='col', ld=[{'@type': 'CollectionPage', 'url': HOST + u, 'name': o['h1'], 'inLanguage': 'ko-KR'}, crumbs(HOST + u, ('갤러리', '/'), (o['h1'], u))])

# ---------- 만들기 ----------
def ask(q, items): return ''.join(f'<button type="button" class="chip-btn" data-q="{q}" data-v="{a}" aria-pressed="false">{b}</button>' for a, b in items)
sets = ''.join(f'''<button type="button" class="set-card" data-set="{s['id']}"><span class="fan">{''.join(f'<img src="%A%{v(f"assets/images/templates/{x[0]}.jpg")}" alt="" loading="lazy" width="540" height="675">' for x in s['slides'][:3])}</span><b>{s['name']}</b><span>{s['desc']}</span><em>{len(s['slides'])}장</em></button>''' for s in ST.SETS)
page('make.html', '독서 카드 만들기: 두 번 고르면 추천 카드 3개 | 카드로', '언제, 무엇을 남길지 두 번만 고르면 어울리는 독서 카드 3개를 추천해요. 소설, 에세이, 독서모임 세트로 여러 장을 한 번에 시작할 수도 있어요.', f'''
<section class="static-page"><div class="wrap"><h1 class="serif">카드 만들기</h1><p class="lead">두 번만 고르면 어울리는 카드 세 개를 찾아 드려요.</p>
<div class="make-box"><h2>1. 지금 어떤 때인가요?</h2><div class="chip-row">{ask('stage', ST.STAGES)}</div><h2>2. 무엇을 남기고 싶나요?</h2><div class="chip-row">{ask('kind', ST.KINDS)}</div>
<div id="recOut" aria-live="polite"></div></div>
<div class="make-box"><h2>책 정보 (안 적어도 돼요)</h2><p class="hint">적어 두면 어떤 카드를 골라도 제목과 저자가 들어가 있어요.</p>
<div class="two"><div class="fld"><label for="mkTitle">책 제목</label><input type="text" id="mkTitle" autocomplete="off" maxlength="100"></div><div class="fld"><label for="mkAuthor">저자</label><input type="text" id="mkAuthor" autocomplete="off" maxlength="100"></div></div><div id="mkSearch"></div>
<div class="fld"><label for="mkText">카드에 넣을 글</label><textarea id="mkText" rows="3" placeholder="예: 오늘 멈춘 문장이나 한 줄 느낌"></textarea></div>
<button type="button" class="btn" id="cmpGo">{len(ORDER)}종 카드에 한 번에 넣어 보기</button><p class="hint" id="cmpMsg" role="status"></p><div class="cmp-grid" id="cmpGrid"></div></div>
<h2 class="serif collection-h2">여러 장 세트로 시작하기</h2><p class="hint">책 종류와 상황에 맞춰 순서를 짜 두었어요. 누르면 편집기에서 바로 이어져요.</p><div class="set-grid">{sets}</div>
</div></section>''', nav='make', card=True, js=['engine', 'designs', 'designs-basic', 'designs-more', 'catalog', 'store', 'make'], prio='0.9')

page('box.html', '내 카드함 | 카드로', '이 브라우저에서 만든 독서 카드를 모아 보고, 이어서 고치고, 한 달과 한 해 결산 카드로 묶는 화면이에요.', '''
<section class="static-page"><div class="wrap"><h1 class="serif">내 카드함</h1><p class="lead">저장한 카드가 여기에 모여요. 카드는 이 기기의 이 브라우저에만 남아요.</p>
<p class="hint" id="boxMsg" role="status"></p>
<div class="empty" id="boxEmpty"><p>아직 저장한 카드가 없어요.<br>첫 카드를 만들면 여기에 담겨요.</p><a class="btn" href="%A%make.html">첫 카드 만들기</a></div>
<div id="boxTools" hidden><div class="box-head"><b id="boxCount"></b><input type="search" id="boxQ" placeholder="책 제목이나 글로 찾기" aria-label="카드 찾기"></div>
<div class="recap" id="recap"><div><b>결산 카드 자동으로 만들기</b><p class="hint">카드에 적은 책 제목을 모아 책장과 결산 카드를 채워요.</p></div><select id="recapMonth" aria-label="결산할 달"></select><button type="button" class="mini-btn strong" id="recapGo">이달 결산</button><button type="button" class="mini-btn" id="yearGo">그해 결산</button></div></div>
<div class="box-grid" id="boxGrid"></div>
<div class="backup"><h2 class="serif">다른 기기로 옮기기</h2><p class="hint">브라우저 기록을 지우면 카드함도 함께 사라져요. 가끔 저장 파일을 받아 두면 안전해요.</p><div class="btn-row"><button type="button" class="mini-btn" id="backup">저장 파일 받기</button><label class="mini-btn" for="restore">저장 파일 불러오기</label><input type="file" id="restore" class="sr-only" accept="application/json,.json"></div></div>
</div></section>''', nav='box', js=['engine', 'designs', 'designs-basic', 'designs-more', 'catalog', 'store', 'box'], robots='noindex,follow')

days = ''.join(f'''<li class="day"><label><input type="checkbox" data-day="{i}"><span><em>{i}일째</em><b>{e(t)}</b></span></label><p>{e(d)}</p><a class="mini-btn" href="%A%templates/{k}.html">‘{e(META[k]['name'])}’ 카드 만들기</a></li>''' for i, (t, d, k) in enumerate(ST.CHALLENGE, 1))
page('challenge.html', '7일 독서 기록 챌린지: 하루 5분씩 카드 한 장 | 카드로', '하루에 한 가지씩, 7일 동안 독서 카드를 만들어 보는 챌린지예요. 책을 다 읽지 않아도 시작할 수 있고, 표시는 이 브라우저에만 남아요.', f'''
<section class="static-page"><div class="wrap narrow"><h1 class="serif">7일 독서 기록 챌린지</h1><p class="lead">하루에 한 가지만, 5분이면 돼요. 빠진 날은 건너뛰고 다음 날 것부터 하세요.</p>
<div class="ch-bar"><span id="chBar"></span></div><p class="hint" id="chDone" role="status"></p><ol class="days">{days}</ol>
<button type="button" class="link-btn" id="chReset">처음부터 다시 하기</button>
<div class="prose"><h2>왜 7일인가요?</h2><p>기록 습관이 며칠 만에 만들어진다고 말하려는 것은 아니에요. 문장, 숫자, 장소, 별점처럼 서로 다른 기록을 한 번씩 해 보고 나에게 맞는 한 가지를 찾기에 알맞은 길이라서 7일로 정했어요. 일주일이 지나면 가장 즐거웠던 카드 하나만 이어 가세요.</p><h2>더 자세히 알고 싶다면</h2>{ul([f'<a href="%A%articles/{s}.html">{e(ART[s]["title"])}</a>' for s in ['seven-day-notes', 'reading-log-habit']])}</div></div></section>''',
     js=['engine', 'catalog', 'store', 'challenge'], prio='0.7', nav='challenge')

# ---------- 활동지 ----------
WS = [('low', '초등 저학년', [('가장 좋아하는 장면을 그려 보세요', 'draw'), ('그 장면을 한 낱말로 말하면?', 1), ('주인공에게 해 주고 싶은 말', 2)]),
      ('high', '초등 고학년', [('기억에 남는 장면이나 문장', 3), ('그렇게 느낀 까닭', 3), ('나라면 어떻게 했을까요?', 4), ('친구에게 묻고 싶은 질문', 2)]),
      ('teen', '중·고등학생', [('인상 깊은 문장과 쪽수', 3), ('글쓴이의 생각에 동의하나요? 근거는요?', 5), ('읽기 전과 달라진 생각', 3), ('더 알아보고 싶은 것', 2)]),
      ('club', '어른·독서모임', [('나의 별점과 한줄평   ☆ ☆ ☆ ☆ ☆', 2), ('함께 읽고 싶은 문장', 3), ('이야기 나누고 싶은 질문', 3), ('모임에서 새로 들은 생각', 4)])]
def sheet(i, n, qs): return f'''<section class="a4" data-ws="{i}"{'' if i == 'low' else ' hidden'}><header><h2 class="serif">나의 독서 활동지</h2><span>{n}</span></header><div class="a4-info"><span>책 제목</span><i></i><span>지은이</span><i></i><span>읽은 날</span><i></i><span>이름</span><i></i></div>{''.join(f'<div class="q{" grow" if r == "draw" else ""}"><b>{j}. {e(q)}</b>' + ('<div class="draw"></div>' if r == 'draw' else '<div class="ln"></div>' * r) + '</div>' for j, (q, r) in enumerate(qs, 1))}<footer>카드로 · cadro-self.vercel.app</footer></section>'''
page('worksheet.html', '독서 활동지 A4 무료 인쇄: 초등, 중고등, 독서모임 | 카드로', '초등 저학년, 고학년, 중고등학생, 독서모임용 A4 독서 활동지를 바로 인쇄하세요. 학년에 맞는 질문과 쓸 칸이 들어 있어요.', f'''
<section class="static-page"><div class="wrap"><div class="no-print"><h1 class="serif">독서 활동지 인쇄하기</h1><p class="lead">누가 쓸지 고르고 인쇄 단추를 누르면 A4 한 장으로 나와요.</p>
<div class="chip-row">{''.join(f'<button type="button" class="chip-btn" data-pick="{i}" aria-pressed="{"true" if i == "low" else "false"}">{n}</button>' for i, n, q in WS)}</div><button type="button" class="btn" id="wsPrint">A4로 인쇄하기</button></div>
<div class="a4-wrap">{''.join(sheet(*w) for w in WS)}</div>
<div class="no-print prose narrow-left"><h2>활동지를 쉽게 채우는 순서</h2><p>1번부터 차례로 쓰지 않아도 돼요. 가장 하고 싶은 말이 있는 칸부터 채우면 나머지 칸이 자연스럽게 이어져요. 글쓰기가 어려운 아이에게는 말로 답하게 하고 어른이 받아 적어 주세요.</p>
<h2>수업과 모임에서 쓰는 방법</h2>{ul(['수업 전에 질문을 먼저 읽어 주면 책을 읽을 때 무엇을 볼지 알 수 있어요.', '다 쓴 활동지에서 한 줄만 골라 카드로 옮기면 발표 자료가 돼요.', '활동지를 사진으로 올릴 때는 이름 칸이 보이지 않게 가려 주세요.', '인쇄 창에서 크기를 "A4", 배율을 "100%"로 두면 칸이 잘리지 않아요. PDF로 저장할 수도 있어요.'])}
<p>학년별 질문을 더 보고 싶다면 <a href="%A%articles/school-reading-log.html">{e(ART['school-reading-log']['title'])}</a>을 읽어 보세요.</p></div></div></section>''', js=['worksheet'], prio='0.7', nav='ws')

# ---------- 홈 ----------
n = len(ORDER)
HFAQ = [('카드로는 어떤 사이트인가요?', f'카드로는 독서 카드뉴스 템플릿 {n}종을 브라우저에서 직접 편집해 PNG나 ZIP으로 내려받는 무료 사이트예요. 글, 책 제목, 사진, 색상, 글꼴을 바꿀 수 있고 인스타그램 피드용(4:5), 스토리용(9:16), 정사각형(1:1) 크기를 모두 지원해요.'),
        ('가입이나 비용이 필요한가요?', '회원가입 없이 무료로 사용할 수 있어요. 사이트 운영을 위해 홈과 가이드 글에 광고가 표시될 수 있어요.'),
        ('입력한 글과 사진이 서버로 전송되나요?', '아니요. 카드 만들기는 모두 이용자의 브라우저 안에서 이루어져요. 작성 중인 글, 사진, 저장한 카드는 이 브라우저에만 남아요. 책 찾기 단추가 보일 때 누르면 입력한 책 제목만 검색을 위해 전송돼요.'),
        ('이미지는 어떤 크기로 저장되나요?', '피드용은 1080×1350px, 스토리용은 1080×1920px, 정사각형은 1080×1080px PNG로 저장돼요. 여러 장을 만든 경우 압축 파일 하나로 받을 수 있어요.'),
        ('만든 이미지를 SNS나 블로그에 써도 되나요?', '개인 SNS, 블로그, 독서모임 자료 같은 개인적·비상업적 용도로 자유롭게 쓸 수 있어요. 템플릿 원본 디자인의 재배포나 판매는 금지돼요. 책의 문장이나 사진을 넣을 때는 출처를 밝히고 권리를 침해하지 않도록 주의해 주세요.'),
        ('만든 카드를 나중에 다시 고칠 수 있나요?', '저장한 카드는 내 카드함에 담겨요. 누르면 글과 사진이 그대로 열려서 이어서 고칠 수 있어요. 다른 기기로 옮기려면 카드함에서 저장 파일을 받아 새 기기에서 불러오세요.')]
def ff(f, items, first): return f'<button type="button" class="chip-btn" data-f="{f}" data-v="all" aria-pressed="true">{first}</button>' + ''.join(f'<button type="button" class="chip-btn" data-f="{f}" data-v="{a}" aria-pressed="false">{b}</button>' for a, b in items)
colcards = ''.join(f'<a class="collection-card" href="%A%collections/{s}.html"><b>{t}</b><span>{CN[s]}종 · {d}</span></a>' for s, t, d in [
    ('before-reading', '읽기 전', '고른 이유, 기대, 목표'), ('during-reading', '읽는 중', '문장, 쪽수, 읽은 자리'), ('after-reading', '읽고 나서', '별점, 한줄평, 추천 이유'), ('season-photo', '계절과 사진', '봄, 여름, 연말, 내 사진'),
    ('minimal', '미니멀', '여백이 많은 담백한 카드'), ('sentimental', '감성', '종이 질감과 손글씨'), ('infographic', '인포그래픽', '숫자와 항목 정리'), ('story', '인스타 스토리', '세로로 가득 찬 9:16')])
HT = f'카드로 — 독서 카드뉴스 템플릿 {n}종, 직접 편집하고 바로 다운로드'
HD = f'북스타그램·독서모임·독서 기록용 카드뉴스 템플릿 {n}종. 글, 사진, 색, 글꼴을 바꿔 여러 장 세트로 만들고 PNG·ZIP으로 내려받으세요. 인스타 스토리(9:16)용 템플릿도 있어요.'
hero = ''.join(f'<img src="{v(f"assets/images/templates/{k}.jpg")}" alt="" width="540" height="675" class="h{i}"{" fetchpriority=high" if i == 2 else ""}>' for i, k in enumerate(['star-rating', 'photo-sentence', 'today-sentence'], 1))
page('index.html', HT, HD, f'''<section class="hero"><div class="wrap hero-in"><div>
<h1 class="serif">독서 카드뉴스 템플릿,<br>고르고 고치고 바로 저장</h1>
<p>문장 하나, 완독 기록 하나도 예쁘게 남겨 보세요. 가입 없이 바로 만들고, 글과 사진은 내 기기에만 남아요.</p>
<div class="btn-row"><a class="btn" href="make.html">나에게 맞는 카드 찾기</a><a class="btn outline" href="#gallery">{n}종 모두 보기</a></div>
<a class="resume" id="resume" href="#" hidden>이어서 만들기 <b></b></a></div>
<div class="hero-cards" aria-hidden="true">{hero}</div></div></section>
<section class="how"><div class="wrap"><ol class="steps"><li><b>1</b><span><strong>고르기</strong>마음에 드는 카드를 눌러요</span></li><li><b>2</b><span><strong>고치기</strong>글자를 누르고 내 말로 바꿔요</span></li><li><b>3</b><span><strong>저장하기</strong>사진첩에 넣거나 바로 공유해요</span></li></ol></div></section>
<section class="gallery" id="gallery"><div class="wrap"><h2 class="serif collection-h2">어떤 카드를 만들까요?</h2>
<form class="search" role="search"><label class="sr-only" for="q">카드 검색</label><input type="search" id="q" placeholder="별점, 소설, 비 오는 날처럼 찾아보세요" autocomplete="off"></form>
<div class="chip-row scroll" role="group" aria-label="읽는 때">{ff('stage', ST.STAGES, '전체')}</div>
<div class="chip-row scroll soft" role="group" aria-label="분위기">{ff('mood', ST.MOODS + [('story', '스토리 9:16')], '모든 분위기')}</div><p class="result-count" id="resultCount" role="status">{n}개</p>
<div class="gallery-grid" id="galleryGrid">{''.join(tcard(k, i > 1) for i, k in enumerate(ORDER))}</div>
<p class="empty" id="noResult" hidden>맞는 카드가 없어요. 낱말을 줄이거나 <a href="make.html">추천받기</a>를 눌러 보세요.</p>
<div class="collection-links"><div class="section-head"><h2 class="serif">때와 분위기로 모아보기</h2></div><div class="collection-grid">{colcards}</div></div>
<div class="promo-row"><a class="promo" href="challenge.html"><b>7일 독서 기록 챌린지</b><span>하루 5분, 카드 한 장씩 만들어 봐요</span></a><a class="promo" href="worksheet.html"><b>독서 활동지 인쇄</b><span>학년별 질문이 담긴 A4 한 장</span></a></div>
<div class="install" id="installBox" hidden><div><b>휴대폰에 앱처럼 두기</b><p id="installHow">홈 화면에 두면 인터넷이 끊겨도 카드를 만들 수 있어요.</p></div><button type="button" class="mini-btn strong" id="installBtn" hidden>설치하기</button></div>
<div class="guide-teaser"><div class="section-head"><h2 class="serif">독서 가이드</h2><a href="articles/">{len(GLIST)}편 모두 보기</a></div><div class="guide-grid">{''.join(gcard(s) for s in ['seven-day-notes', 'bookstagram-start', 'one-line-review-tips', 'choosing-sentences', 'year-end-review', 'first-book-club'])}</div></div>
<div class="faq"><h2 class="serif">자주 묻는 질문</h2>{faq(HFAQ)}</div></div></section>''', ads=True, js=['home'], nav='home', prio='1.0', ogalt='카드로 독서 카드뉴스 템플릿 갤러리',
     ld=[ORG, {'@type': 'WebSite', '@id': HOST + '/#site', 'url': HOST + '/', 'name': '카드로', 'inLanguage': 'ko-KR', 'publisher': {'@id': HOST + '/#org'}},
         {'@type': 'WebApplication', 'name': '카드로 독서 카드뉴스 스튜디오', 'url': HOST + '/', 'applicationCategory': 'DesignApplication', 'operatingSystem': '웹 브라우저', 'inLanguage': 'ko-KR', 'isAccessibleForFree': True, 'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'KRW'}, 'publisher': {'@id': HOST + '/#org'}},
         {'@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in HFAQ]}])

# ---------- 안내 ----------
def static(path, title, desc, body, **k): page(path, title, desc, f'<section class="static-page"><div class="wrap narrow prose">{body}</div></section>', **k)
static('about.html', '사이트 소개 | 카드로', '카드로는 독서 카드뉴스 템플릿을 브라우저에서 직접 편집해 PNG로 내려받는 무료 사이트예요. 운영 취지와 이용 안내를 소개합니다.', f'''
<h1 class="serif">카드로 소개</h1><p class="guide-meta">최종 수정: {TODAY} · 운영 문의: {MAIL}</p>
<p>카드로(cardro)는 독서 기록을 조금 더 예쁘고 편하게 남기고 싶은 분들을 위한 카드뉴스 스튜디오예요. 오늘 읽은 문장 하나, 완독 후의 소감 한 줄도 정성껏 담을 수 있도록 템플릿 {n}종과 가이드 글 {len(GLIST)}편을 정리했습니다.</p>
<h2>왜 만들었나요?</h2><p>책을 읽고 나면 무언가 남기고 싶지만, 디자인 프로그램을 열면 글꼴과 배치부터 고민하게 돼요. 카드로는 그 시간을 줄여 책과 내 생각에 집중하도록 돕기 위해 만들었어요. 그래서 가입을 요구하지 않고, 처음 화면에서 바로 카드를 고르고 고칠 수 있게 했어요.</p>
<h2 id="writer">누가 운영하나요?</h2><p>카드로는 개인이 운영하는 사이트예요. 템플릿을 만들고, 가이드 글을 쓰고, 문의에 답하는 일을 ‘{AUTHOR}’ 이름으로 하고 있어요. 출판사나 서점과 관계가 없고, 특정 책을 추천하는 대가를 받지 않아요.</p>
<h2>글은 이런 기준으로 써요</h2>{ul(['바로 해 볼 수 있는 방법과 예시를 먼저 적어요.', '통계나 연구를 말할 때는 원문을 확인하고 글 아래에 출처를 남겨요.', '직접 겪지 않은 일을 겪은 것처럼 쓰지 않아요. 이해를 돕는 예시는 예시라고 알려요.', '책의 문장은 저작권 보호 기간이 지난 작품에서 짧게 인용해요.', '틀린 내용을 알게 되면 고치고 수정한 날짜를 남겨요.'])}
<p>글의 초안을 만들고 다듬는 과정에서 AI 도구의 도움을 받으며, 공개하는 내용의 책임은 운영자에게 있어요.</p>
<h2>이런 걸 할 수 있어요</h2>{ul(['카드의 글자를 눌러 바로 고치고, 색 7가지와 글꼴 6가지 또는 내가 만든 색으로 꾸미기', '피드 4:5, 스토리 9:16, 정사각형 1:1 크기로 바꾸기', '여러 장을 세트로 만들고 압축 파일로 한 번에 받기', '<a href="%A%box.html">내 카드함</a>에서 이어서 고치고 한 달 결산 만들기', '<a href="%A%worksheet.html">A4 독서 활동지</a> 인쇄하기'])}
<h2>운영 비용과 광고</h2><p>사이트는 무료이고, 운영을 위해 홈과 가이드 글에 Google 광고가 표시될 수 있어요. 카드를 만드는 화면에는 광고를 넣지 않아요. 광고 쿠키를 거부해도 모든 기능을 똑같이 쓸 수 있어요.</p>
<h2>이용 안내</h2><p>만든 이미지는 개인적·비상업적 용도로 자유롭게 사용할 수 있어요. 입력한 글과 사진은 이용자의 브라우저 안에만 남아요. 자세한 내용은 <a href="%A%terms.html">이용약관</a>과 <a href="%A%privacy.html">개인정보처리방침</a>에 있어요.</p>''', nav='about', prio='0.5')
static('contact.html', '문의하기 | 카드로', '카드로 운영자에게 템플릿 제안, 오류 신고, 제휴, 저작권 관련 문의를 남기는 방법을 안내합니다.', f'''
<h1 class="serif">문의하기</h1><p>템플릿 제안, 오류 신고, 제휴 문의 등 무엇이든 아래 이메일로 편하게 연락해 주세요.</p>
<h2>이메일</h2><p><a href="mailto:{MAIL}">{MAIL}</a></p>
<h2>오류 신고</h2><p>편집기에서 글자가 깨지거나 저장이 되지 않는다면 사용 중인 기기와 브라우저(예: 아이폰 Safari, 갤럭시 Chrome), 카드 이름을 함께 알려 주세요. 화면을 찍은 사진이 있으면 더 빨리 확인할 수 있어요.</p>
<h2>글의 내용이 틀렸다면</h2><p>가이드 글의 제목과 고칠 부분을 알려 주세요. 확인한 뒤 고치고 수정한 날짜를 남길게요.</p>
<h2>저작권 관련 문의</h2><p>저작권 관련 문의사항이 있으시면 위 이메일로 해당 주소와 내용을 보내 주세요. 신속히 확인 후 조치하겠습니다.</p>''', nav='contact', prio='0.3')
static('terms.html', '이용약관 | 카드로', '카드로가 제공하는 독서 카드뉴스 템플릿과 편집 서비스의 이용 범위, 저작권, 면책 사항을 정리한 이용약관입니다.', f'''
<h1 class="serif">이용약관</h1><h2>1. 목적</h2><p>본 약관은 카드로(이하 '사이트')가 제공하는 독서 카드뉴스 템플릿 및 편집 서비스 이용과 관련하여 사이트와 이용자 간의 권리, 의무 및 책임사항을 규정함을 목적으로 합니다.</p>
<h2>2. 콘텐츠 이용</h2><p>사이트에서 제공하는 템플릿으로 만든 이미지와 인쇄한 활동지는 개인적·비상업적 용도(학교 수업과 독서모임 포함)로 자유롭게 사용할 수 있습니다. 템플릿 원본 디자인의 재배포 또는 상업적 판매는 금지됩니다.</p>
<h2>3. 이용자가 입력한 내용</h2><p>이용자가 편집기에 입력하거나 업로드한 글과 사진에 대한 권리와 책임은 이용자에게 있습니다. 타인의 저작물(책의 문장, 사진 등)을 사용할 때는 출처를 밝히고 저작권 및 초상권을 침해하지 않도록 주의해 주세요.</p>
<h2>4. 면책조항</h2><p>사이트는 이용자의 기기·브라우저 환경에 따라 편집기가 정상 동작하지 않는 경우나, 브라우저 저장소 삭제로 인한 작업 내용과 내 카드함의 손실에 대해 책임을 지지 않습니다. 중요한 작업은 이미지나 저장 파일로 내려받아 보관해 주세요.</p>
<h2>5. 약관의 변경</h2><p>본 약관은 필요 시 사전 고지 없이 변경될 수 있으며, 변경된 약관은 사이트에 게시함으로써 효력을 발생합니다.</p><p class="guide-meta">시행일: 2026년 8월 17일 · 개정일: 2026년 12월 27일</p>''', prio='0.3', nav='terms')
def table(h, rows): return '<div class="table-wrap"><table><thead><tr>' + ''.join(f'<th scope="col">{x}</th>' for x in h) + '</tr></thead><tbody>' + ''.join('<tr>' + ''.join(f'<td>{x}</td>' for x in r) + '</tr>' for r in rows) + '</tbody></table></div>'
static('privacy.html', '개인정보처리방침 | 카드로', '카드로가 수집하는 정보, 편집기 입력 내용의 처리 방식, 쿠키·광고(Google AdSense) 이용에 관한 개인정보처리방침입니다.', f'''
<h1 class="serif">개인정보처리방침</h1><p>카드로(이하 '사이트')는 이용자의 개인정보를 중요하게 생각하며, 관련 법령을 준수합니다.</p>
<h2>1. 수집하는 정보</h2><p>사이트는 별도의 회원가입 없이 이용 가능합니다. 이메일로 문의하신 경우 이메일 주소와 문의 내용을 받으며, 답변하는 데에만 쓰고 삭제를 요청하시면 지웁니다. 그 밖의 개인정보를 직접 수집하지 않습니다.</p>
<h2>2. 편집기에서 입력한 글과 사진</h2><p>편집기에 입력한 글과 올린 사진은 이용자의 브라우저 안에서만 처리되며 사이트 서버로 전송되지 않습니다. 아래 정보는 이어서 작업할 수 있도록 이용자의 기기에만 저장됩니다.</p>
{table(['저장하는 것', '저장 위치', '보관 기간'], [['작업 중인 글과 설정, 책 제목과 저자, 읽은 쪽수 기록, 내 색, 챌린지 표시', '브라우저 저장소(localStorage)', '이용자가 지울 때까지'], ['내 카드함의 카드, 올린 사진', '브라우저 저장소(IndexedDB)', '이용자가 지울 때까지'], ['쿠키 선택 결과', '브라우저 저장소(localStorage)', '이용자가 바꾸거나 지울 때까지'], ['화면과 글꼴 파일(오프라인용)', '브라우저 캐시', '새 버전이 나오거나 이용자가 지울 때까지']])}
<p>내 카드함에서 카드를 하나씩 지울 수 있고, 브라우저 설정에서 이 사이트의 데이터를 지우면 모두 삭제됩니다.</p>
<h2>3. 책 찾기</h2><p>편집기에 ‘책 찾기’ 단추가 보일 때 누르면 입력한 책 제목이 사이트 서버를 거쳐 도서 검색 서비스(알라딘 또는 카카오)로 전달됩니다. 이름이나 이메일은 보내지 않으며 검색어를 따로 저장하지 않습니다.</p>
<h2 id="cookies">4. 쿠키와 광고</h2><p>사이트는 홈과 가이드 글에서 Google AdSense 광고를 이용합니다. Google을 포함한 제3자 광고 사업자는 쿠키를 사용해 이용자가 이 사이트나 다른 사이트를 방문한 기록을 바탕으로 광고를 보여 줄 수 있습니다. 사이트가 직접 만드는 쿠키는 없습니다.</p>
{table(['쿠키', '쓰임', '보관 기간'], [['IDE', 'Google이 아닌 사이트에서 광고를 보여 주고, 허용한 경우 맞춤 광고에 사용', '최대 24개월(유럽경제지역·스위스·영국은 13개월)'], ['__gads', '사이트에 Google 광고를 표시하고 측정', '13개월'], ['NID', '로그인하지 않은 이용자에게 Google 서비스 광고를 표시', '마지막 사용 후 6개월']])}
<p>위 내용은 <a href="https://policies.google.com/technologies/cookies" target="_blank" rel="noopener">Google의 쿠키 안내</a>를 기준으로 정리했으며, Google의 정책에 따라 달라질 수 있습니다.</p>
<h3>거부하는 방법</h3>{ul(['화면 아래의 쿠키 선택 창에서 ‘거부’를 누르면 광고 프로그램을 불러오지 않습니다.', '고르지 않은 동안에는 맞춤이 아닌 광고만 요청합니다. 이 경우에도 광고 횟수 제한 등을 위해 쿠키가 쓰일 수 있습니다.', '<a href="https://adssettings.google.com" target="_blank" rel="noopener">Google 광고 설정</a>에서 맞춤 광고를 끄거나, 브라우저 설정에서 쿠키를 막고 지울 수 있습니다.', '거부해도 사이트의 모든 기능을 그대로 쓸 수 있습니다.'])}
<div class="note-in"><span id="cookieState"></span><button type="button" class="mini-btn" id="cookieNo2">거부로 바꾸기</button><button type="button" class="mini-btn" id="cookieYes2">동의로 바꾸기</button></div><p class="hint">이미 불러온 광고 쿠키는 브라우저 설정에서 지울 수 있고, 바꾼 선택은 다음 화면부터 적용됩니다.</p>
<h2>5. 외부 글꼴과 접속 기록</h2><p>사이트는 화면 표시를 위해 Google Fonts 및 jsDelivr에서 글꼴 파일을 불러옵니다. 이 과정에서 해당 서비스에 접속 정보(IP 주소 등)가 전달될 수 있습니다. 사이트를 제공하는 Vercel에도 접속 과정에서 IP 주소와 브라우저 정보 같은 기술 기록이 남을 수 있습니다.</p>
<h2>6. 제3자 제공</h2><p>사이트는 이용자의 개인정보를 제3자에게 제공하지 않습니다. 단, 법령에 의거하거나 이용자가 사전에 동의한 경우는 예외로 합니다. 광고 쿠키를 통한 정보 처리는 위 4번을 확인해 주세요.</p>
<h2>7. 이용자의 권리와 문의</h2><p>이용자는 문의 과정에서 전달한 정보의 열람, 수정, 삭제를 요청할 수 있습니다. 개인정보 관련 문의는 카드로 운영자(<a href="mailto:{MAIL}">{MAIL}</a>)에게 연락 주세요.</p>
<p class="guide-meta">시행일: 2026년 8월 17일 · 개정일: 2026년 12월 27일</p>''', prio='0.3', nav='privacy')
page('404.html', '페이지를 찾을 수 없어요 | 카드로', '요청하신 페이지를 찾을 수 없어요. 카드로 갤러리에서 독서 카드뉴스 템플릿을 찾아보세요.', f'''<section class="static-page"><div class="wrap"><h1 class="serif">찾으시는 페이지가 없어요</h1><p class="lead">주소가 바뀌었거나 삭제된 페이지일 수 있어요. 아래에서 원하는 카드를 찾아보세요.</p><div class="btn-row"><a class="btn" href="/">갤러리로 가기</a><a class="btn outline" href="/articles/">독서 가이드 보기</a></div><div class="collection-grid" style="margin-top:28px">{colcards}</div></div></section>''', robots='noindex,follow', nav='404')

# ---------- 기계가 읽는 파일 ----------
def img(og): return f'<image:image><image:loc>{HOST}/assets/images/og/{og}.jpg</image:loc></image:image>' if og != 'default' else ''
PAGES.sort(key=lambda p: -float(p[1]))
write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' + ''.join(f'  <url><loc>{u}</loc><lastmod>{TODAY}</lastmod><priority>{p}</priority>{img(o)}</url>\n' for u, p, o in PAGES) + '</urlset>\n')
rd = lambda d: {'2026-12-27': 'Sun, 27 Dec 2026 09:00:00 +0900', '2026-11-02': 'Mon, 02 Nov 2026 09:00:00 +0900'}[d]
items = [(ART[s]['title'], f'{HOST}/articles/{s}.html', ART[s]['desc'], ART[s]['pub']) for s in sorted(GLIST, key=lambda s: ART[s]['pub'], reverse=True)] + [('새 템플릿: ' + META[k]['name'], f'{HOST}/templates/{k}.html', META[k]['desc'], TODAY) for k in TP.ORDER_NEW]
write('rss.xml', f'<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0">\n  <channel>\n    <title>카드로 — 독서 카드뉴스 템플릿</title>\n    <link>{HOST}/</link>\n    <description>독서 카드뉴스 템플릿과 독서 기록 가이드의 새 글 목록</description>\n    <language>ko</language>\n    <lastBuildDate>{rd(TODAY)}</lastBuildDate>\n' + ''.join(f'    <item><title>{e(t)}</title><link>{u}</link><guid isPermaLink="true">{u}</guid><description>{e(d)}</description><pubDate>{rd(p)}</pubDate></item>\n' for t, u, d, p in items) + '  </channel>\n</rss>\n')
write('llms.txt', f'''# 카드로 (cardro)

> 독서 카드뉴스 템플릿 {n}종을 브라우저에서 직접 편집(글·책 정보·사진·색상·글꼴)하고 PNG·ZIP으로 내려받는 무료 한국어 사이트. 피드용(1080×1350), 스토리용(1080×1920), 정사각형(1080×1080)을 지원하며 가입이 필요 없고, 입력한 글과 사진은 서버로 전송되지 않는다.

## 핵심 페이지

- [갤러리]({HOST}/): 전체 템플릿 목록과 검색
- [만들기]({HOST}/make.html): 두 번 고르면 카드 3개 추천, 장르·상황별 여러 장 세트
- [독서 가이드]({HOST}/articles/): 독서 기록, 북스타그램, 독서모임, 카드 만들기 글 {len(GLIST)}편
- [7일 챌린지]({HOST}/challenge.html): 하루 한 가지 독서 기록
- [A4 독서 활동지]({HOST}/worksheet.html): 학년별 인쇄용 활동지
- [사이트 소개]({HOST}/about.html): 운영 취지와 글 기준
- [이용약관]({HOST}/terms.html): 만든 이미지의 사용 범위(개인·비상업적 자유 이용, 원본 재배포·판매 금지)
- [개인정보처리방침]({HOST}/privacy.html)

## 독서 가이드

''' + ''.join(f'- [{ART[s]["title"]}]({HOST}/articles/{s}.html): {ART[s]["desc"]}\n' for s in GLIST) + '\n## 템플릿\n\n' + ''.join(f'- [{META[k]["name"]}]({HOST}/templates/{k}.html): {META[k]["sum"]}\n' for k in ORDER))
write('manifest.webmanifest', json.dumps(dict(name='카드로 독서 카드', short_name='카드로', description='독서 카드를 고르고 고치고 바로 저장', lang='ko', start_url='/?from=app', scope='/', display='standalone', background_color='#FAF7F1', theme_color='#FAF7F1',
    icons=[dict(src='/icon-192.png', sizes='192x192', type='image/png'), dict(src='/icon-512.png', sizes='512x512', type='image/png'), dict(src='/icon-maskable.png', sizes='512x512', type='image/png', purpose='maskable')],
    shortcuts=[dict(name='카드 만들기', url='/make.html'), dict(name='내 카드함', url='/box.html')]), ensure_ascii=False, indent=1))
core = ['/', '/make.html', '/box.html', '/challenge.html'] + ['/' + VER_K for VER_K in (v(p) for p in ['assets/css/style.css'] + [f'assets/js/{j}.js' for j in EDJS + ['app', 'home', 'make', 'box', 'challenge']])] + [f'/templates/{k}.html' for k in ORDER]
sw = read(os.path.join(ROOT, 'build', 'sw.js')).replace('__CORE__', J(core)); write('sw.js', sw.replace('__VER__', hashlib.md5((sw + ''.join(read(os.path.join(ROOT, p.strip('/').split('?')[0] or 'index.html')) for p in core)).encode()).hexdigest()[:10]))
print(sorted((a["len"], s) for s, a in ART.items())[:16])
print(f'템플릿 {n} · 글 {len(GLIST)} (글자 수 {min(a["len"] for a in ART.values())}~{max(a["len"] for a in ART.values())}) · sitemap {len(PAGES)}')
