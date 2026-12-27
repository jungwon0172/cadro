카드로 만드는 방법
- 글·템플릿 자료: build/content/ (articles/*.txt 가이드 글, template_guides.txt 템플릿 설명, templates.py 입력 칸과 예시, site_data.py 세트·챌린지·모아보기)
- 화면 틀: build/build.py(머리글·바닥글·광고), build/pages.py(각 페이지), build/sw.js(오프라인)
- 다시 만들기: python3 build/build.py → 검사: python3 build/check.py
- 갤러리·공유 이미지: 저장소 폴더에서 python3 -m http.server 8123 을 켜고 node build/images.js (Playwright 필요), 그다음 build.py를 한 번 더
- HTML, assets/js/catalog.js, sitemap.xml, rss.xml, llms.txt, sw.js는 build.py가 만들므로 직접 고치면 다음에 사라진다.
- 책 찾기: Vercel 환경 변수 ALADIN_TTB_KEY(쪽수까지) 또는 KAKAO_REST_KEY를 넣으면 켜진다.
- build/ 폴더는 .vercelignore로 배포에서 빠진다.
