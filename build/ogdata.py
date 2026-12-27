"""공유 이미지에 들어갈 글: build/images.js가 불러 쓴다."""
import json, os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(H, 'content'))
import templates as T, site_data as S
rd = lambda n: open(os.path.join(H, 'content', n), encoding='utf-8').read()
OT, OA = json.loads(rd('orig_templates.json'))['t'], json.loads(rd('orig_articles.json'))
M, CL = dict(S.MOODS), dict(minimal='#2B2B2B', sentimental='#A34B38', infographic='#1F5C6E'); order = json.loads(rd('orig_templates.json'))['order'] + T.ORDER_NEW; out = []
for k in order:
    m = OT.get(k) or T.NEW[k]; out.append(dict(f='t-' + k, k=[k], c=CL[m['mood']], e=M[m['mood']] + ' · ' + ('스토리 9:16' if k in T.STORY else '카드 4:5'), t=m['name'], s=m['summary']))
arts = {k: (v['title'], None) for k, v in OA.items()}; tp = {}
for n in ('new1.txt', 'new2.txt', 'new3.txt', 'add.txt'):
    for b in re.split(r'^@', rd('articles/' + n), flags=re.M)[1:]:
        c = [x.strip() for x in b.split('\n')[0].split('|')]; tp[c[0]] = c[1 if n == 'add.txt' else 2].split(',')
        if n != 'add.txt': arts[c[0]] = (c[1], None)
for k, (t, _) in arts.items(): out.append(dict(f='a-' + k, k=tp[k][:1], c='#A8452F', e='독서 가이드', t=t, s='카드로 독서 가이드'))
for c, t, s, ks in [('minimal', '미니멀 독서 카드', '여백이 많은 담백한 카드', ['today-sentence', 'star-rating', 'book-definition']), ('sentimental', '감성 독서 카드', '종이 질감과 손글씨', ['impressive-phrase', 'rainy-day-sentence', 'midnight-page']), ('infographic', '인포그래픽 독서 카드', '숫자와 항목을 한눈에', ['reading-progress', 'genre-breakdown', 'book-keywords']), ('story', '인스타 스토리 독서 카드', '세로로 가득 찬 9:16', ['sentimental-story', 'minimal-story', 'infographic-story']),
                    ('before-reading', '읽기 전 독서 카드', '고른 이유, 기대, 목표', ['book-title', 'reading-goal', 'new-year']), ('during-reading', '읽는 중 독서 카드', '문장, 쪽수, 읽은 자리', ['photo-sentence', 'reading-progress', 'today-sentence']), ('after-reading', '읽고 나서 쓰는 독서 카드', '별점, 한줄평, 추천 이유', ['star-rating', 'one-line-review', 'finish-date']), ('season-photo', '계절과 사진 독서 카드', '봄, 여름, 연말, 내 사진', ['photo-diary', 'spring-sentence', 'year-end'])]:
    out.append(dict(f='collection-' + c, k=ks, c='#A8452F', e='모아보기', t=t, s=s))
out.append(dict(f='default', k=['today-sentence', 'star-rating', 'photo-sentence'], c='#A8452F', e='고르고 고치고 바로 저장', t='독서 카드뉴스 템플릿 서랍', s=f'{len(order)}종 · 직접 편집하고 PNG로 저장 · 무료'))
print(json.dumps(out, ensure_ascii=False))
