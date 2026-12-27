// 책 제목 검색 (Vercel 서버 기능). 키가 없으면 꺼진 상태로 응답하고, 편집기는 직접 입력으로 동작한다.
// ALADIN_TTB_KEY: 알라딘 (쪽수까지) / KAKAO_REST_KEY: 카카오 (쪽수 없음)
const strip = s => String(s || '').replace(/<[^>]+>/g, '');
module.exports = async (req, res) => {
  const ala = process.env.ALADIN_TTB_KEY, kakao = process.env.KAKAO_REST_KEY, query = req.query || {};
  res.setHeader('Cache-Control', 'no-store');
  if (!ala && !kakao) return res.status(200).json({ on: false });
  const q = String(query.q || '').trim().slice(0, 80), isbn = String(query.isbn || '').replace(/\D/g, '').slice(0, 13);
  const get = async (url, headers) => { const r = await fetch(url, { headers }); if (!r.ok) throw new Error('status'); return r.json(); };
  const aladin = (page, params) => get('https://www.aladin.co.kr/ttb/api/' + page + '.aspx?' + new URLSearchParams({ ttbkey: ala, output: 'js', Version: '20131101', ...params }));
  try {
    if (isbn) {
      if (!ala) return res.status(200).json({ on: true, pages: '' });
      const d = await aladin('ItemLookUp', { itemIdType: 'ISBN13', ItemId: isbn });
      const it = (d.item || [])[0] || {};
      return res.status(200).json({ on: true, pages: (it.subInfo && it.subInfo.itemPage) || '' });
    }
    if (!q) return res.status(200).json({ on: true });
    if (ala) {
      const d = await aladin('ItemSearch', { Query: q, QueryType: 'Title', MaxResults: '6', start: '1', SearchTarget: 'Book' });
      return res.status(200).json({ on: true, items: (d.item || []).map(b => ({ title: strip(b.title).split(' - ')[0], author: strip(b.author), publisher: strip(b.publisher), isbn: b.isbn13 || '' })) });
    }
    const d = await get('https://dapi.kakao.com/v3/search/book?size=6&target=title&query=' + encodeURIComponent(q), { Authorization: 'KakaoAK ' + kakao });
    res.status(200).json({ on: true, items: (d.documents || []).map(b => ({ title: strip(b.title), author: (b.authors || []).join(', '), publisher: b.publisher, isbn: '' })) });
  } catch (e) { res.status(502).json({ on: true, error: 'search' }); }
};
