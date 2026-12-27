"""사이트 공통 자료: 단계·종류 이름, 세트, 질문, 글 묶음, 참고 출처"""
STAGES = [('before', '읽기 전'), ('during', '읽는 중'), ('after', '읽고 나서'), ('recap', '돌아보기')]
KINDS = [('sentence', '문장'), ('record', '숫자·기록'), ('review', '느낌·평가'), ('photo', '사진'), ('info', '책 소개·정리')]
MOODS = [('minimal', '미니멀'), ('sentimental', '감성'), ('infographic', '인포그래픽')]

COMBOS = [['cream', 'gowun-batang'], ['cream', 'gaegu'], ['cream', 'pen'], ['blush', 'gowun-batang'], ['blush', 'gamja'], ['blush', 'pen'], ['sage', 'gowun-batang'], ['sage', 'gowun-dodum'],
          ['sage', 'gaegu'], ['lavender', 'noto-serif'], ['lavender', 'gowun-dodum'], ['sky', 'gowun-dodum'], ['sky', 'gowun-batang'], ['midnight', 'gowun-batang'], ['midnight', 'noto-serif'], ['mono', 'noto-serif'], ['mono', 'gowun-dodum']]

QUESTIONS = {
    'before': [['이 책을 어디서 처음 알게 됐나요?', '친구가 책장에서 꺼내 준 책'], ['지금 이 책을 펴는 이유는요?', '요즘 자꾸 마음이 급해져서'], ['다 읽고 나면 어떻게 되고 싶나요?', '조금 천천히 말하는 사람']],
    'during': [['오늘 어디에서 읽었나요?', '비 오는 버스 안'], ['가장 천천히 읽은 부분은요?', '두 사람이 말없이 걷는 장면'], ['그때 무엇이 떠올랐나요?', '작년 여름 바닷가 산책']],
    'after': [['책을 덮고 처음 든 생각은요?', '조금 더 함께 있고 싶었다'], ['읽기 전과 달라진 것이 있나요?', '침묵이 덜 어색해졌다'], ['누구에게 건네고 싶나요?', '새 일을 시작한 친구']],
    'recap': [['가장 오래 생각한 책은요?', '봄에 읽은 얇은 단편집'], ['책을 가장 많이 편 자리는요?', '퇴근길 지하철'], ['다음에는 어떻게 읽고 싶나요?', '한 권을 두 번씩']],
}
TAGS = {'sentence': ['#책속문장', '#필사'], 'record': ['#독서습관', '#독서인증'], 'review': ['#책리뷰', '#한줄평'], 'photo': ['#책사진', '#책읽는시간'], 'info': ['#책추천', '#책소개'],
        'before': ['#읽을책'], 'during': ['#읽는중'], 'after': ['#완독'], 'recap': ['#독서결산']}

# 장르·상황별 여러 장 세트: [템플릿, 미리 넣어 둘 글]
SETS = [
    dict(id='novel', name='소설 세트', desc='책 소개, 인물의 대사, 읽고 난 마음, 별점', palette='blush', font='gowun-batang', slides=[['book-title', {}], ['character-line', {}], ['after-reading', {'label': '인물에게 하고 싶은 말'}], ['star-rating', {}]]),
    dict(id='essay', name='에세이 세트', desc='밑줄 친 문장, 떠오른 내 이야기, 한 줄 정의', palette='cream', font='gowun-batang', slides=[['underlined-sentence', {}], ['after-reading', {'label': '떠오른 내 이야기'}], ['book-definition', {}]]),
    dict(id='growth', name='자기계발서 세트', desc='기억할 낱말 셋, 이번 주 행동, 권하는 이유', palette='sage', font='gowun-dodum', slides=[['book-keywords', {}], ['reading-goal', {}], ['recommend-reason', {}]]),
    dict(id='poetry', name='시집 세트', desc='세로로 쓴 한 행, 밤에 읽은 시, 시집 소개', palette='lavender', font='gowun-batang', slides=[['next-read', {'label': '오늘의 시'}], ['midnight-page', {}], ['book-title', {}]]),
    dict(id='nonfiction', name='인문·과학책 세트', desc='책의 질문, 핵심 개념 셋, 새로 안 것과 모르는 것', palette='mono', font='gowun-dodum', slides=[['book-definition', {'label': '이 책의 질문'}], ['book-keywords', {}], ['one-line-review', {'title': '읽고 정리하기', 'i1l': '새로 안 것', 'i2l': '아직 모르는 것', 'i3l': '권하고 싶은 사람'}]]),
    dict(id='club', name='독서모임 세트', desc='책 정보, 이야기할 질문 셋, 모임 뒤 한줄평', palette='lavender', font='gowun-dodum', slides=[['book-info', {}], ['club-question', {}], ['one-line-review', {'title': '우리의 한줄평', 'i1l': '첫 번째 사람', 'i2l': '두 번째 사람', 'i3l': '세 번째 사람'}]]),
    dict(id='month', name='한 달 결산 세트', desc='읽은 책 책장, 장르 비율, 가장 좋았던 책, 다음 책', palette='cream', font='gowun-batang', slides=[['monthly-books', {}], ['genre-breakdown', {}], ['star-rating', {}], ['next-read', {}]]),
    dict(id='school', name='학교 발표 세트', desc='책 정보, 기억에 남는 말, 친구에게 묻는 질문', palette='sky', font='gowun-dodum', slides=[['book-info', {}], ['character-line', {'label': '기억에 남는 말'}], ['club-question', {}]]),
]

ARTICLE_GROUPS = [
    ('처음 시작하기', '기록이 낯선 분은 여기서부터 읽어 보세요.', ['seven-day-notes', 'bookstagram-start', 'reading-log-habit', 'set-reading-goals', 'reading-slump']),
    ('무엇을 쓸까', '문장을 고르고 내 생각을 붙이는 방법이에요.', ['choosing-sentences', 'after-reading-questions', 'one-line-review-tips', 'star-rating-standard', 'quote-copyright']),
    ('책 종류별 기록법', '소설과 시집은 남기는 방법이 달라요.', ['novel-cards', 'essay-cards', 'poetry-cards', 'self-help-cards', 'nonfiction-cards', 'ebook-audiobook-log']),
    ('카드 예쁘게 만들기', '장 구성, 글자 수, 색과 사진 이야기예요.', ['cardnews-structure', 'readable-text', 'color-font-guide', 'book-photo-tips', 'instagram-story-tips']),
    ('함께 읽기', '모임과 교실에서 바로 쓸 수 있어요.', ['first-book-club', 'book-club-discussion', 'school-reading-log']),
    ('돌아보기', '한 달, 한 계절, 한 해를 정리해요.', ['monthly-reading-review', 'year-end-review', 'seasonal-reading']),
]

REFS = {
    'copyright': ('문화체육관광부, 인터넷 이용자를 위한 저작권 안내', 'https://www.mcst.go.kr/kor/s_policy/copyright/netizen/netizen02.jsp'),
    'law': ('저작권법 제28조(공표된 저작물의 인용), 제37조(출처의 명시), 국가법령정보센터', 'https://www.law.go.kr/법령/저작권법'),
    'mcst': ('한국저작권위원회 (저작권 상담)', 'https://www.copyright.or.kr/'),
    'mcst2025': ('문화체육관광부, 2025년 국민 독서실태 조사 결과 보도자료', 'https://www.mcst.go.kr/kor/s_notice/press/pressView.jsp?pSeq=22278'),
    'testing': ('Roediger, H. L., & Karpicke, J. D. (2006). Test-Enhanced Learning. Psychological Science', 'https://pubmed.ncbi.nlm.nih.gov/16507066/'),
    'wcag': ('W3C, 웹 콘텐츠 접근성 지침(WCAG) 2.2, 명도 대비 기준', 'https://www.w3.org/TR/WCAG22/#contrast-minimum'),
    'igsize': ('인스타그램 화면 비율과 잘림 범위는 공개된 규격 안내 글을 참고해 정리했어요. 앱이 바뀌면 달라질 수 있어요.', ''),
}

CHALLENGE = [
    ('읽는 책과 고른 까닭', '제목과 저자만 적어도 충분해요. 고른 까닭은 "표지가 마음에 들어서"도 좋아요.', 'book-title'),
    ('오늘 읽은 쪽수', '감상은 쓰지 않아요. 다섯 쪽이면 다섯 쪽이라고 적으세요.', 'today-pages'),
    ('문장 하나 옮기기', '가장 천천히 읽은 줄을 골라 보세요. 쪽수도 함께 적어 두면 다시 찾기 쉬워요.', 'today-sentence'),
    ('읽은 자리 남기기', '의자, 소리, 마신 것 가운데 하나만 적어도 그날이 떠올라요.', 'reading-place'),
    ('키워드 세 개', '책에 자주 나온 낱말보다 내가 설명하고 싶은 낱말을 골라요.', 'book-keywords'),
    ('좋은 점과 아쉬운 점', '아쉬운 점이 있어야 나중에 다시 봐도 솔직해요.', 'one-line-review'),
    ('지금까지의 별점', '다 읽지 않았어도 괜찮아요. 오늘까지의 느낌으로 별을 눌러 보세요.', 'star-rating'),
]

COLLECTIONS = {
    'before-reading': dict(title='읽기 전 독서 카드 모음: 고른 이유와 다짐 남기기 | 카드로', h1='읽기 전 독서 카드', stage='before',
        desc='책을 고른 이유, 기대, 목표처럼 읽기 전에 남기면 좋은 독서 카드를 모았어요. 다 읽고 나서 다시 보면 처음 마음과 달라진 점이 보여요.',
        intro=['책을 펴기 전의 마음은 금방 잊혀요. 왜 이 책을 골랐는지, 무엇을 기대했는지 한 줄만 남겨 두면 다 읽은 뒤에 비교할 기준이 생겨요.', '처음이라면 책 제목 소개 카드로 시작해 보세요. 제목과 저자만 적어도 한 장이 완성돼요. 목표를 세우고 싶다면 권수보다 언제 읽을지를 먼저 정하는 편이 지키기 쉬워요.'],
        tips=['고른 이유는 멋지지 않아도 돼요. "제목이 웃겨서"도 좋은 기록이에요.', '읽기 전 카드와 읽은 뒤 카드를 같은 색으로 만들면 한 쌍이 돼요.', '기대한 점을 한 가지만 적어 두고, 다 읽은 뒤 맞았는지 확인해 보세요.'], guides=['set-reading-goals', 'seven-day-notes']),
    'during-reading': dict(title='읽는 중 독서 카드 모음: 문장, 쪽수, 읽은 자리 | 카드로', h1='읽는 중 독서 카드', stage='during',
        desc='오늘의 문장, 진행률, 읽은 시간과 장소처럼 책을 읽는 동안 가볍게 남길 수 있는 독서 카드를 모았어요.',
        intro=['책을 다 읽어야 기록할 수 있는 것은 아니에요. 오늘 읽은 쪽수, 멈춘 문장, 앉아 있던 자리만 남겨도 책과 함께 보낸 시간이 쌓여요.', '바쁜 날에는 오늘 읽은 페이지처럼 숫자만 적는 카드를, 마음이 움직인 날에는 문장 카드를 골라 보세요. 진행률 카드는 지난번에 적은 쪽수를 기억해 두었다가 이어서 적게 도와줘요.'],
        tips=['문장 카드에는 쪽수와 내 생각 한 줄을 함께 적어 두세요.', '읽은 시간은 월요일부터 차례로 적으면 막대그래프가 그려져요.', '사진 카드에는 책 표지보다 읽던 자리의 풍경이 잘 어울려요.'], guides=['choosing-sentences', 'reading-log-habit']),
    'after-reading': dict(title='읽고 나서 독서 카드 모음: 별점, 한줄평, 추천 이유 | 카드로', h1='읽고 나서 쓰는 독서 카드', stage='after',
        desc='별점, 한줄평, 키워드, 추천하는 이유처럼 책을 덮은 뒤 감상을 정리하는 독서 카드를 모았어요.',
        intro=['책을 막 덮었을 때가 가장 쓰기 쉬운 순간이에요. 긴 서평이 부담스럽다면 별점이나 한 줄 정의부터 골라 보세요.', '할 말이 많은 책은 키워드 셋이나 추천하는 이유로 나누면 정리가 쉬워요. 독서모임이 있다면 질문 카드로 이야깃거리를 미리 나눠 보세요.'],
        tips=['별의 왼쪽을 누르면 반 개, 오른쪽을 누르면 한 개가 채워져요.', '아쉬운 점은 사람을 평가하기보다 내가 읽은 경험을 적어 보세요.', '결말이 드러나는 내용은 첫 장에 미리 알려 주세요.'], guides=['one-line-review-tips', 'after-reading-questions']),
    'season-photo': dict(title='계절과 사진 독서 카드 모음: 봄, 여름, 연말, 새해 | 카드로', h1='계절과 사진 독서 카드', slugs=['photo-sentence', 'photo-diary', 'spring-sentence', 'summer-sentence', 'year-end', 'new-year', 'rainy-day-sentence', 'midnight-page', 'reading-place', 'impressive-phrase'],
        desc='내 사진을 가득 채우는 카드와 봄, 여름, 비 오는 날, 연말, 새해에 어울리는 독서 카드를 모았어요.',
        intro=['같은 책도 언제, 어디서 읽었는지에 따라 다르게 기억돼요. 계절 그림이 들어간 카드와 내 사진이 주인공인 카드를 한곳에 모았어요.', '사진 카드는 화면을 끌어 위치를 맞출 수 있어요. 사진 아래쪽이 단순할수록 글자가 잘 읽히니, 책을 위쪽에 두고 찍어 보세요.'],
        tips=['계절마다 세 장씩만 만들어도 일 년이면 열두 장이 쌓여요.', '사진 속 사람의 얼굴이나 집 주소가 보이지 않는지 확인해 주세요.', '연말 결산은 내 카드함에 모아 둔 카드로 자동으로 채울 수 있어요.'], guides=['seasonal-reading', 'book-photo-tips']),
}
