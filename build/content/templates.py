"""템플릿 40종 자료. 이름·번호·요약·제목은 orig_templates.json(예전 33종) 또는 NEW(새 7종)에 있다."""
# 입력 칸: (key, 이름, 종류, 예시(저장하면 비워짐), 처음부터 들어 있는 글, 옵션)
def F(key, label, type='text', ex='', default='', **o):
    d = dict(key=key, label=label, type=type, ex=ex, default=default); d.update(o); return d
BOOK = [F('book', '책 제목', ex='책 제목'), F('author', '저자', ex='저자 이름')]
THINK = [F('page', '쪽수', ex='', hint='문장이 있는 쪽을 적으면 출처 줄에 붙어요', inputmode='numeric'), F('thought', '내 생각 한 줄', ex='', hint='왜 이 문장에 멈췄는지 한 줄이면 충분해요')]
def sent(label, ex, cap='', capd='', main='문장', rows=4, think=True):
    return [F('title', main, 'textarea', ex, rows=rows, main=1)] + BOOK + (THINK if think else [F('thought', '내 생각 한 줄')]) + [F('label', '위쪽 작은 글', default=label, adv=1), F('caption', '아래쪽 작은 글', default=capd, ex='', adv=1)]
def items(label, title, rows, extra=(), names=True):
    out = [F('title', '카드 제목', default=title)] + BOOK
    for i, (l, d) in enumerate(rows, 1):
        out.append(F(f'i{i}d', f'{l}', ex=d, main=1 if i == 1 else 0, g='i'))
    out += list(extra)
    out += [F(f'i{i}l', f'{i}번 칸 이름', default=l, adv=1) for i, (l, d) in enumerate(rows, 1)]
    return out + [F('label', '위쪽 작은 글', default=label, adv=1)]

# slug: (단계, 종류, 디자인, variant, 색, 글꼴, 칸)
T = {
'today-sentence': ('during', 'sentence', 'paperNote', 0, 'cream', 'gowun-batang', [F('title', '오늘의 문장', 'textarea', '오늘 읽은 한 문장이, 내일의 나를 조금 바꿔놓는다.', rows=4, main=1)] + BOOK + THINK + [F('date', '날짜', hint='비워 두면 오늘 날짜가 들어가요', adv=1)]),
'reading-goal': ('before', 'record', 'checklist', 0, 'cream', 'pen', [F('goalCount', '목표 권수', ex='12', main=1, g='goal', inputmode='numeric'), F('goal1', '목표 1', ex='✓ 한 달에 한 권은 소설 읽기', g='goal', hint='글 앞에 ✓ 를 붙이면 체크 표시가 돼요'), F('goal2', '목표 2', ex='✓ 자기 전 10분 독서', g='goal'), F('goal3', '목표 3', ex='매일 한 문장 기록하기', g='goal'), F('goal4', '목표 4', ex='독서모임 한 번 참여하기', g='goal'), F('goal5', '목표 5', ex='읽은 책 서평 남기기', g='goal'), F('title', '제목', default='나의 독서 목표', adv=1), F('period', '기간', default='2027', adv=1), F('unit', '단위', default='권', adv=1), F('caption', '응원 문구', default='올해도 천천히, 꾸준히', adv=1)]),
'finish-date': ('after', 'record', 'libraryCard', 0, 'cream', 'gaegu', BOOK + [F('startDate', '읽기 시작한 날', 'text', '2026. 11. 28.', g='d'), F('endDate', '완독한 날', 'text', '2026. 12. 20.', g='d'), F('title', '한 줄 소감', 'textarea', '천천히 읽었고, 오래 남을 책이었다.', rows=3, main=1), F('stamp', '도장 글자', default='완독', adv=1, maxlength=6)]),
'impressive-phrase': ('during', 'sentence', 'polaroidQuote', 0, 'blush', 'pen', [F('title', '인용 문장', 'textarea', '마음에 오래 남는 문장은, 조용히 곁에 머문다.', rows=4, main=1)] + BOOK + THINK + [F('label', '위쪽 작은 글', default='마음에 남은 문장', adv=1)]),
'rainy-day-sentence': ('during', 'sentence', 'rainWindow', 0, 'sky', 'gowun-batang', [F('title', '문장', 'textarea', '비가 오는 날엔, 천천히 읽는 문장이 어울린다.', rows=4, main=1)] + BOOK + THINK + [F('weather', '날씨 문구', default='종일 비', adv=1), F('label', '위쪽 작은 글', default='비 오는 날의 독서', adv=1)]),
'midnight-page': ('during', 'sentence', 'nightSky', 0, 'midnight', 'gowun-batang', [F('title', '문장', 'textarea', '모두가 잠든 밤, 한 페이지만 더.', rows=4, main=1)] + BOOK + THINK + [F('time', '시간 문구', default='오늘 밤, 한 페이지', adv=1), F('label', '위쪽 작은 글', default='밤의 독서', adv=1)]),
'book-keywords': ('after', 'info', 'keywordCards', 0, 'sky', 'gowun-dodum', BOOK + [F('k1', '키워드 1', ex='위로', main=1, g='k'), F('d1', '설명 1', ex='조용히 건네는 다정함', g='k'), F('k2', '키워드 2', ex='기록', g='k'), F('d2', '설명 2', ex='남겨야 오래 남는 마음', g='k'), F('k3', '키워드 3', ex='용기', g='k'), F('d3', '설명 3', ex='한 걸음만 더 가보는 힘', g='k'), F('summary', '한 줄 요약', ex='읽고 나면 하루가 조금 부드러워지는 책')]),
'monthly-books': ('recap', 'record', 'bookshelf', 0, 'cream', 'gowun-batang', [F('month', '월', default='이번 달'), F('books', '읽은 책 (한 줄에 한 권, 최대 10권)', 'textarea', '첫 번째 책\n두 번째 책\n세 번째 책\n네 번째 책\n다섯 번째 책', rows=6, main=1), F('caption', '아래쪽 한마디', default='다음 달에도 한 권씩, 천천히', adv=1), F('pill', '권수 앞 글자', default='이번 달', adv=1)]),
'reading-progress': ('during', 'record', 'progressRing', 0, 'sage', 'gowun-dodum', BOOK + [F('pagesRead', '지금까지 읽은 쪽수', 'number', '186', main=1, min=0, g='p'), F('pagesTotal', '전체 쪽수', 'number', '300', min=1, g='p', hint='두 칸을 채우면 몇 %인지 저절로 계산돼요'), F('streak', '연속 독서(일)', 'number', '5', min=0, g='p'), F('caption', '아래쪽 작은 글', ex='하루 30쪽씩, 4일이면 완독이에요'), F('percent', '진행률(%) 직접 적기', 'number', '62', min=0, max=100, g='p', adv=1, hint='쪽수를 모르는 전자책일 때만 적으세요')]),
'reading-reason': ('before', 'review', 'bigLeft', 0, 'cream', 'gowun-batang', sent('이 책을 고른 이유', '삶이 조금 어지러워서, 천천히 읽을 책이 필요했다.', main='읽는 이유', think=False)),
'author-intro': ('before', 'info', 'basicMinimal', 1, 'mono', 'gowun-batang', sent('저자 소개', '평범한 일상을 섬세하게 기록하는 사람.', main='저자 한 줄 소개', think=False)),
'star-rating': ('after', 'review', 'starRating', 0, 'sage', 'gowun-batang', [F('rating', '별점 (별을 눌러 고르세요)', 'stars', '4'), F('title', '한 줄 소감', 'textarea', '천천히, 오래 남는 책.', rows=3, main=1)] + BOOK + [F('thought', '덧붙이는 말'), F('label', '위쪽 작은 글', default='나의 별점', adv=1), F('caption', '아래쪽 작은 글', adv=1)]),
'book-title': ('before', 'info', 'bookJacket', 0, 'blush', 'gowun-batang', BOOK + [F('title', '소개 한 줄', 'textarea', '이번 주에 읽기 시작한 책.', rows=2, main=1), F('thought', '덧붙이는 말'), F('label', '위쪽 작은 글', default='지금 읽는 책', adv=1), F('caption', '아래쪽 작은 글', adv=1)]),
'next-read': ('before', 'info', 'verticalText', 0, 'lavender', 'gowun-batang', [F('title', '문장', 'textarea', '다음 책은 아껴서, 천천히 읽어야지.', rows=3, main=1)] + BOOK + [F('thought', '덧붙이는 말'), F('label', '위쪽 작은 글', default='다음에 읽을 책', adv=1), F('caption', '아래쪽 작은 글', adv=1)]),
'reading-place': ('during', 'photo', 'basicMinimal', 2, 'sky', 'gowun-batang', sent('오늘의 자리', '창가 자리, 따뜻한 커피, 한 챕터.', main='장소와 분위기', think=False)),
'book-definition': ('after', 'review', 'dictEntry', 0, 'mono', 'gowun-batang', [F('title', '이 책의 뜻', 'textarea', '한 줄로 말하면, 조용한 위로.', rows=3, main=1)] + BOOK + [F('thought', '예문 (이럴 때 떠오르는 책)'), F('label', '위쪽 작은 글', default='한 줄 사전', adv=1), F('caption', '아래쪽 작은 글', adv=1)]),
'minimal-story': ('during', 'sentence', 'basicMinimal', 1, 'cream', 'gowun-batang', sent('오늘의 문장', '오늘의 문장 하나가, 하루를 조금 다르게 만든다.')),
'underlined-sentence': ('during', 'sentence', 'basicSentimental', 0, 'blush', 'gowun-batang', sent('밑줄 친 문장', '밑줄을 긋고 나서야, 내 마음을 알았다.')),
'after-reading': ('after', 'review', 'basicSentimental', 1, 'lavender', 'gowun-batang', sent('책을 덮고', '책을 덮고도 한참 동안 창밖을 바라봤다.', main='소감', rows=6, think=False)),
'before-reading': ('before', 'review', 'basicSentimental', 2, 'sage', 'gowun-batang', sent('책을 펴기 전', '이번 책은 어떤 마음으로 만나게 될까.', capd='첫 페이지를 펼치기 전에', main='기대와 다짐', think=False)),
'book-quote': ('during', 'sentence', 'basicSentimental', 0, 'cream', 'gowun-batang', sent('책 속 명언', '좋은 문장은 오래 걸어서 우리에게 도착한다.', main='명언')),
'character-line': ('during', 'sentence', 'basicSentimental', 1, 'blush', 'gowun-batang', sent('인물의 한마디', '“괜찮아, 천천히 가도 돼.”', main='대사')),
'reread-sentence': ('during', 'sentence', 'basicSentimental', 2, 'lavender', 'gowun-batang', sent('다시 읽고 싶은 문장', '몇 번을 읽어도 같은 자리에서 멈추게 되는 문장.')),
'farewell-book': ('after', 'review', 'basicSentimental', 0, 'sky', 'gowun-batang', sent('책과의 작별', '마지막 페이지를 덮는 일은 늘 작은 이별 같다.', main='작별 인사', think=False)),
'sentimental-story': ('during', 'sentence', 'basicSentimental', 1, 'blush', 'gowun-batang', sent('오늘의 구절', '마음에 남은 구절을, 오늘의 이야기로.', main='구절')),
'one-line-review': ('after', 'review', 'bubbles', 0, 'sky', 'gowun-dodum', items('한줄평', '한 줄로 남기는 평', [('좋았던 점', '몰입감 있는 전개'), ('아쉬운 점', '중반부가 조금 느림'), ('추천 대상', '차분히 읽고 싶은 분')])),
'today-pages': ('during', 'record', 'bigPages', 0, 'sage', 'gowun-dodum', items('독서 기록', '오늘의 독서 기록', [('읽은 쪽수', '42쪽'), ('읽은 시간', '1시간 10분'), ('남은 쪽수', '138쪽')])),
'recommend-reason': ('after', 'review', 'bigNumbers', 0, 'lavender', 'gowun-dodum', items('추천합니다', '이 책을 추천하는 이유', [('첫 번째 이유', '문장이 쉽고 담백해요'), ('두 번째 이유', '읽고 나면 오래 남아요'), ('세 번째 이유', '선물하기에도 좋아요')])),
'book-info': ('before', 'info', 'infoTable', 0, 'mono', 'gowun-dodum', BOOK + [F('i1d', '저자 표기', ex='저자 이름', g='i'), F('i2d', '출판사', ex='출판사 이름', main=1, g='i'), F('i3d', '분량', ex='300쪽', g='i'), F('i4d', '읽는 데 걸린 시간', ex='약 6시간', g='i'), F('title', '짧은 설명', default='책 기본 정보')] + [F(f'i{i}l', f'{i}번 칸 이름', default=n, adv=1) for i, n in enumerate(['저자', '출판사', '분량', '읽은 시간'], 1)] + [F('label', '위쪽 작은 글', default='도서 정보', adv=1)]),
'genre-breakdown': ('recap', 'record', 'donut', 0, 'cream', 'gowun-dodum', [F('title', '카드 제목', default='이달의 장르 분포'), F('center', '가운데 글자', ex='9권')] + sum([[F(f'i{i}l', f'장르 {i}', ex=l, g='i', main=1 if i == 1 else 0), F(f'i{i}d', f'권수 {i}', ex=d, g='i', hint='숫자만 적으면 비율은 저절로 계산돼요' if i == 1 else '')] for i, (l, d) in enumerate([('소설', '4권'), ('에세이', '3권'), ('인문', '2권')], 1)], []) + [F('i4l', '장르 4', g='i', adv=1), F('i4d', '권수 4', g='i', adv=1), F('i5l', '장르 5', g='i', adv=1), F('i5d', '권수 5', g='i', adv=1), F('label', '위쪽 작은 글', default='독서 결산', adv=1)]),
'book-vs-book': ('after', 'review', 'scale', 0, 'sky', 'gowun-dodum', [F('i1l', '왼쪽 책', ex='A 책', main=1, g='i'), F('i1d', '왼쪽 책의 매력', ex='문장이 아름다워요', g='i'), F('i2l', '오른쪽 책', ex='B 책', g='i'), F('i2d', '오른쪽 책의 매력', ex='구성이 탄탄해요', g='i'), F('lean', '마음이 기운 쪽', 'select', options=['비슷해요', '왼쪽 책', '오른쪽 책'], default='비슷해요'), F('i3d', '내 선택', ex='지금은 A, 다음엔 B', g='i'), F('title', '카드 제목', default='두 책을 비교하면', adv=1), F('i3l', '내 선택 칸 이름', default='내 선택', adv=1), F('label', '위쪽 작은 글', default='두 책 비교', adv=1)]),
'reading-time': ('during', 'record', 'weekBars', 0, 'sage', 'gowun-dodum', [F('days', '월~일 읽은 시간(분)', ex='30, 45, 0, 60, 20, 90, 50', main=1, g='i', hint='월요일부터 쉼표로 나눠 적으세요. 안 읽은 날은 0'), F('i1d', '오늘', ex='45분', g='i'), F('i2d', '이번 주', ex='4시간 55분', g='i'), F('i3d', '이번 달', ex='18시간', g='i'), F('title', '카드 제목', default='독서 시간 기록')] + BOOK + [F('i1l', '1번 칸 이름', default='오늘', adv=1), F('i2l', '2번 칸 이름', default='이번 주', adv=1), F('i3l', '3번 칸 이름', default='이번 달', adv=1), F('label', '위쪽 작은 글', default='일주일 독서', adv=1)]),
'infographic-story': ('after', 'info', 'basicInfographic', 1, 'lavender', 'gowun-dodum', [F('title', '카드 제목', default='이 책의 키워드 3')] + BOOK + sum([[F(f'i{i}l', f'키워드 {i}', ex=l, g='i', main=1 if i == 1 else 0), F(f'i{i}d', f'설명 {i}', ex=d, g='i')] for i, (l, d) in enumerate([('위로', '조용히 건네는 다정함'), ('기록', '남겨야 오래 남는 마음'), ('용기', '한 걸음 더 가보는 힘')], 1)], []) + [F('label', '위쪽 작은 글', default='책 키워드', adv=1)]),
# ---- 새 템플릿 ----
'photo-sentence': ('during', 'photo', 'photoFull', 0, 'cream', 'gowun-batang', [F('title', '문장', 'textarea', '창밖보다 책 속이 더 멀리 보이던 오후.', rows=4, main=1)] + BOOK + THINK + [F('label', '위쪽 작은 글', default='오늘의 문장', adv=1)]),
'photo-diary': ('during', 'photo', 'photoDiary', 0, 'cream', 'gaegu', [F('title', '오늘의 이야기', 'textarea', '비를 피해 들어간 카페에서 두 챕터를 읽었다.', rows=3, main=1)] + BOOK + [F('thought', '덧붙이는 말'), F('date', '날짜', hint='비워 두면 오늘 날짜가 들어가요', adv=1), F('label', '위쪽 작은 글', default='사진 독서 일기', adv=1)]),
'spring-sentence': ('during', 'sentence', 'spring', 0, 'blush', 'gowun-batang', [F('title', '봄에 읽은 문장', 'textarea', '꽃이 피는 속도로 책장을 넘겼다.', rows=4, main=1)] + BOOK + THINK + [F('label', '위쪽 작은 글', default='봄날의 문장', adv=1)]),
'summer-sentence': ('during', 'sentence', 'summer', 0, 'sky', 'gowun-dodum', [F('title', '여름에 읽은 문장', 'textarea', '파도 소리가 책갈피가 되어준 오후.', rows=4, main=1)] + BOOK + THINK + [F('label', '위쪽 작은 글', default='여름의 문장', adv=1)]),
'year-end': ('recap', 'record', 'yearEnd', 0, 'midnight', 'gowun-batang', [F('total', '올해 읽은 책', ex='24', main=1, g='i'), F('i1d', '올해의 책', ex='책 제목', g='i'), F('i2d', '가장 많이 읽은 장르', ex='소설', g='i'), F('i3d', '가장 많이 읽은 달', ex='8월', g='i'), F('i4d', '올해의 문장', ex='천천히 가도 도착한다', g='i'), F('title', '카드 제목', default='2026 독서 결산'), F('totalLabel', '숫자 아래 글자', default='권을 읽었어요', adv=1), F('caption', '아래쪽 한마디', default='내년에도 한 장씩', adv=1), F('label', '위쪽 작은 글', default='한 해의 책장', adv=1)] + [F(f'i{i}l', f'{i}번 칸 이름', default=n, adv=1) for i, n in enumerate(['올해의 책', '많이 읽은 장르', '많이 읽은 달', '올해의 문장'], 1)]),
'new-year': ('before', 'record', 'newYear', 0, 'cream', 'gowun-batang', [F('title', '새해 독서 다짐', 'textarea', '올해는 빨리 읽기보다 오래 기억하기로.', rows=3, main=1)] + BOOK + [F('thought', '첫 책을 고른 이유'), F('label', '위쪽 작은 글', default='새해 첫 책', adv=1), F('caption', '아래쪽 한마디', default='2027년, 첫 장을 폅니다', adv=1)]),
'club-question': ('after', 'info', 'clubQuestion', 0, 'lavender', 'gowun-dodum', BOOK + [F('q1', '질문 1 (가볍게)', 'textarea', '가장 먼저 떠오르는 장면은 무엇인가요?', rows=2, main=1, g='q'), F('q2', '질문 2 (깊게)', 'textarea', '주인공의 선택에 동의하시나요? 나라면 어떻게 했을까요?', rows=2, g='q'), F('q3', '질문 3 (내 이야기로)', 'textarea', '읽고 나서 일상에서 달라진 것이 있나요?', rows=2, g='q'), F('title', '카드 제목', default='함께 나눌 질문', adv=1), F('caption', '아래쪽 작은 글', default='하나만 골라 답해도 좋아요', adv=1), F('label', '위쪽 작은 글', default='독서모임', adv=1)]),
}
STORY = {'minimal-story', 'sentimental-story', 'infographic-story'}
NOPHOTO = {'reading-goal', 'monthly-books', 'rainy-day-sentence', 'midnight-page', 'spring-sentence', 'summer-sentence', 'year-end', 'new-year', 'club-question'}

NEW = {
'photo-sentence': dict(name='사진 위 한 문장', no='418.S12', mood='sentimental', summary='내 사진을 화면 가득 채우고 문장 하나를 얹는 카드', sit=['책 읽던 풍경 사진', '여행지에서 읽은 책', '문장 중심 게시물'], guides=['book-photo-tips', 'quote-copyright']),
'photo-diary': dict(name='사진 독서 일기', no='418.S13', mood='sentimental', summary='사진 한 장과 짧은 글, 날짜를 함께 붙이는 일기 카드', sit=['카페 독서 기록', '도서관 나들이', '아이와 함께 읽은 날'], guides=['book-photo-tips', 'reading-log-habit']),
'spring-sentence': dict(name='봄날의 문장', no='418.S14', mood='sentimental', summary='벚꽃 가지 아래 봄에 읽은 문장을 담는 계절 카드', sit=['봄 책 추천', '벚꽃 시즌 게시물', '새 학기 독서 기록'], guides=['seasonal-reading', 'choosing-sentences']),
'summer-sentence': dict(name='여름 바다의 문장', no='418.S15', mood='sentimental', summary='해와 파도 위에 여름휴가의 독서를 남기는 계절 카드', sit=['여름휴가 책 기록', '방학 독서', '여행 가방 속 책 소개'], guides=['seasonal-reading', 'instagram-story-tips']),
'year-end': dict(name='연말 독서 결산', no='418.I12', mood='infographic', summary='한 해 동안 읽은 권수와 올해의 책을 큰 숫자로 보여주는 카드', sit=['연말 결산 게시물', '올해의 책 발표', '독서모임 송년회'], guides=['monthly-reading-review', 'year-end-review']),
'new-year': dict(name='새해 첫 책', no='418.M12', mood='minimal', summary='떠오르는 해와 함께 새해 다짐과 첫 책을 적는 카드', sit=['새해 첫 게시물', '연초 독서 다짐', '독서모임 새해 인사'], guides=['set-reading-goals', 'seasonal-reading']),
'club-question': dict(name='독서모임 질문 3', no='418.I13', mood='infographic', summary='모임에서 나눌 질문 세 개를 한 장에 정리하는 카드', sit=['독서모임 발제', '학급 독서 토론', '온라인 북클럽 공지'], guides=['book-club-discussion', 'first-book-club']),
}
ORDER_NEW = ['photo-sentence', 'year-end', 'new-year', 'club-question', 'photo-diary', 'spring-sentence', 'summer-sentence']

# 갤러리 예시. 인용은 저작권 보호 기간이 끝난 작품만, 나머지 소감은 운영자가 쓴 예시 글이다.
DY = dict(book='하늘과 바람과 별과 시', author='윤동주'); NG = dict(book='날개', author='이상'); MM = dict(book='메밀꽃 필 무렵', author='이효석'); SW = dict(book='진달래꽃', author='김소월'); HY = dict(book='님의 침묵', author='한용운'); UN = dict(book='운수 좋은 날', author='현진건'); YS = dict(book='육사시집', author='이육사'); DB = dict(book='동백꽃', author='김유정')
DEMO = {
'today-sentence': dict(DY, title='죽는 날까지 하늘을 우러러 한 점 부끄럼이 없기를', thought='부끄러움을 아는 하루였는지 묻게 된다', date='2026. 12. 27. (일)'),
'reading-goal': dict(goalCount='12', goal1='✓ 근대 단편 세 편 읽기', goal2='✓ 자기 전 10분 독서', goal3='시집 한 권 필사하기', goal4='독서모임 한 번 나가기', goal5='달마다 책장 카드 만들기'),
'finish-date': dict(MM, startDate='2026. 12. 14.', endDate='2026. 12. 20.', title='달빛 아래 걷는 길이 눈앞에 그려졌다. 짧은데 오래 남는다.'),
'impressive-phrase': dict(SW, title='산에는 꽃 피네 꽃이 피네 갈 봄 여름 없이 꽃이 피네', thought='소리 내어 읽으면 노래가 된다'),
'rainy-day-sentence': dict(UN, title='비 오는 날 읽으면, 인력거 바퀴 소리까지 들리는 이야기.', weather='12월의 겨울비'),
'midnight-page': dict(DY, title='계절이 지나가는 하늘에는 가을로 가득 차 있습니다.', thought='별 하나마다 이름을 붙여 본 밤'),
'book-keywords': dict(NG, k1='방', d1='볕이 들지 않는 나의 자리', k2='돈', d2='쓰는 법을 잊은 사람', k3='날개', d3='다시 돋기를 바라는 마음', summary='갇힌 사람이 날고 싶어지는 이야기'),
'monthly-books': dict(month='12월', books='메밀꽃 필 무렵\n날개\n동백꽃\n운수 좋은 날\n님의 침묵\n진달래꽃'),
'reading-progress': dict(MM, pagesRead='168', pagesTotal='240', streak='5', caption='이 속도면 이번 주말에 완독'),
'reading-reason': dict(DY, title='마음이 시끄러운 겨울, 맑은 문장이 필요했다.'),
'author-intro': dict(DB, title='웃기는데 돌아서면 마음이 아픈 이야기를 쓴 사람.', caption='대표작 「봄·봄」 「동백꽃」 「만무방」'),
'star-rating': dict(MM, rating='4.5', title='짧은 이야기에 달빛이 가득하다.', thought='밤 산책이 하고 싶어지는 책'),
'book-title': dict(HY, title='하루 한 편씩, 겨울 내내 읽을 시집.'),
'next-read': dict(YS, title='광야를 달리는 문장을 새해 첫날에 읽어야지.', thought='1월 1일에 시작'),
'reading-place': dict(MM, title='도서관 3층 창가, 오후 네 시의 볕, 단편 두 편.'),
'book-definition': dict(NG, title='방 안에 갇힌 사람이 날개를 떠올리는 순간.', thought='아무 데도 가기 싫은 날 펼치는 책'),
'minimal-story': dict(HY, title='우리는 만날 때에 떠날 것을 염려하는 것과 같이, 떠날 때에 다시 만날 것을 믿습니다.'),
'underlined-sentence': dict(NG, title='날자. 날자. 날자. 한 번만 더 날자꾸나.', thought='소리 내어 세 번 읽었다'),
'after-reading': dict(UN, title='제목을 다시 보고 한참 앉아 있었다. 운수 좋은 날이라는 말이 이렇게 아플 수 있을까.'),
'before-reading': dict(HY, title='시집은 처음이라 천천히. 하루에 한 편만 읽기로 한다.'),
'book-quote': dict(YS, title='내 고장 칠월은 청포도가 익어 가는 시절', thought='여름마다 꺼내 읽는 첫 줄'),
'character-line': dict(UN, title='“설렁탕을 사다 놓았는데 왜 먹지를 못하니.”', thought='이 한마디에 책을 덮었다'),
'reread-sentence': dict(DY, title='별 하나에 추억과 별 하나에 사랑과', thought='해마다 다른 별이 떠오른다'),
'farewell-book': dict(MM, title='봉평의 밤길에서 돌아오기가 아쉬워 첫 장을 다시 폈다.'),
'sentimental-story': dict(SW, title='나 보기가 역겨워 가실 때에는 말없이 고이 보내 드리오리다'),
'one-line-review': dict(DB, i1d='사투리로 읽는 첫사랑이 웃기고 귀엽다', i2d='옛말이 많아 몇 번 멈췄다', i3d='고전이 지루했던 사람'),
'today-pages': dict(MM, i1d='42쪽', i2d='1시간 10분', i3d='72쪽'),
'recommend-reason': dict(DY, i1d='한 편이 짧아서 출근길에 좋아요', i2d='어려운 말이 거의 없어요', i3d='선물하기에 부담 없는 두께예요'),
'book-info': dict(DY, i1d='윤동주', i2d='정음사 (1948년 초판)', i3d='시 31편', i4d='하루 한 편, 한 달', title='유고 시집'),
'genre-breakdown': dict(center='9권', i1l='단편소설', i1d='4권', i2l='시집', i2d='3권', i3l='에세이', i3d='2권'),
'book-vs-book': dict(i1l='메밀꽃 필 무렵', i1d='달빛 아래 천천히 걷는 이야기', i2l='날개', i2d='머릿속을 헤매는 낯선 이야기', lean='오른쪽 책', i3d='오늘은 「날개」'),
'reading-time': dict(days='30, 45, 0, 60, 20, 90, 50', i1d='50분', i2d='4시간 55분', i3d='18시간'),
'infographic-story': dict(MM, i1l='달빛', i1d='길을 밝히는 조용한 주인공', i2l='길', i2d='장에서 장으로 이어진 삶', i3l='인연', i3d='말하지 않아도 닮은 두 사람'),
'photo-sentence': dict(SW, title='산에서 우는 작은 새여, 꽃이 좋아 산에서 사노라네.'),
'photo-diary': dict(MM, title='해 질 무렵 언덕에 앉아 마지막 장을 읽었다.', date='2026. 12. 20. (일)', thought='바람이 책장을 먼저 넘겼다'),
'spring-sentence': dict(DB, title='알싸한 그리고 향긋한 그 냄새에', thought='봄이면 제일 먼저 생각나는 단편'),
'summer-sentence': dict(YS, title='하늘 밑 푸른 바다가 가슴을 열고', thought='청포도 한 접시와 함께 읽은 날'),
'year-end': dict(total='24', i1d='메밀꽃 필 무렵', i2d='단편소설', i3d='8월', i4d='한 번만 더 날자꾸나'),
'new-year': dict(YS, title='올해는 빨리 읽기보다 오래 기억하기로.'),
'club-question': dict(UN, q1='가장 오래 남은 장면은 어디였나요?', q2='김 첨지는 왜 집에 바로 가지 않았을까요?', q3='좋은 일이 겹칠 때 불안했던 적이 있나요?'),
}
