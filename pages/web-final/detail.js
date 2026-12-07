/* 페이지: 상세(detail.html)   만든 사람: 이현석 2651055
   맡은 기능: 필수 4 상세(두 번째 호출, 목록에 없던 정보 2개)
   수업 밖 문법: 없음(있으면 그 줄 위에 // 출처: 주석)
   생성형 AI 사용 기록: 있음(README.md의 생성형 AI 사용 내역 참고) */

async function loadDetail() {
  const detail = document.getElementById("detail");
  const id = getParam("id");
  if (!id) {
    setState(detail, "error", "영화 번호가 없습니다(보드에서 카드를 눌러 들어오세요)");
    return;
  }
  setState(detail, "loading", "영화 정보를 불러오는 중입니다.");
  try {
    const data = await fetchJSON(tmdbUrl("movie/" + id));
    setState(detail, "done", "");
    const movie = toMovie(data);
    document.title = movie.title;
    let poster = `<div class="poster-fallback">${escapeHTML(movie.title[0])}</div>`;
    if (movie.poster !== null) {
      poster = `<img class="poster" src="${posterUrl(movie.poster, "w342")}" alt="${escapeHTML(movie.title)} 포스터">`;
    }
    let genres = "장르 정보 없음";
    if (data.genres && data.genres.length > 0) {
      genres = data.genres.map(g => g.name).join(", ");
    }
    let runtime = "상영 시간 정보 없음";
    if (data.runtime > 0) {
      runtime = data.runtime + "분";
    }
    let rating = "평점 없음";
    if (movie.rating > 0) {
      rating = movie.rating.toFixed(1) + " / 10";
    }
    detail.innerHTML = `
      ${poster}
      <div class="info">
        <h1>${escapeHTML(movie.title)}</h1>
        <dl>
          <dt>개봉일</dt>
          <dd>${escapeHTML(movie.date || "개봉일 미정")}</dd>
          <dt>평점</dt>
          <dd>${rating}</dd>
          <dt>장르</dt>
          <dd>${escapeHTML(genres)}</dd>
          <dt>상영 시간</dt>
          <dd>${escapeHTML(runtime)}</dd>
          <dt>줄거리</dt>
          <dd>${escapeHTML(movie.overview)}</dd>
        </dl>
      </div>`;
  } catch (err) {
    setState(detail, "error", "영화 정보를 불러오지 못했습니다(" + err.message + ")");
  }
}
loadDetail();
