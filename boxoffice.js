/* 페이지: 박스오피스(boxoffice.html)   만든 사람: 김성수(kimss07)
   맡은 기능: 필수 6 KOBIS 박스오피스 + TMDB 영화 포스터 매칭
   수업 밖 문법: 없음(있으면 그 줄 위에 // 출처: 주석)
   생성형 AI 사용 기록: 없음 / 있으면 README.md의 생성형 AI 사용 내역에 */

// boxoffice.js : KOBIS 어제 박스오피스 불러오기(board.js의 기본형과 같은 짜임)
async function loadBoxOffice() {
  const list = document.getElementById("boxoffice");
  setState(list, "loading", "어제 박스오피스를 불러오는 중입니다.");
  try {
    const data = await fetchJSON(kobisUrl("boxoffice/searchDailyBoxOfficeList", { targetDt: yesterday() }));
    setState(list, "done", "");
    renderBoxOffice(data.boxOfficeResult.dailyBoxOfficeList);   // KOBIS 응답 경로
  } catch (err) {
    setState(list, "error", "박스오피스를 불러오지 못했습니다(" + err.message + ")");
  }
}
loadBoxOffice();

// renderBoxOffice : KOBIS 박스오피스 배열 ⇒ 순위 목록을 그림(반환값 없음)
// KOBIS는 숫자도 글자로 줍니다("152340"). 계산하거나 쉼표를 넣을 때는 Number()로 바꿉니다.
function renderBoxOffice(movies) {
  const list = document.getElementById("boxoffice");
  let html = "";
  for (const m of movies) {
    html += `
      <li class="bo-item">
        <span class="bo-rank">${escapeHTML(m.rank)}</span>
        <div class="bo-poster"><div class="poster-fallback">${escapeHTML(m.movieNm[0])}</div></div>
        <div class="bo-info">
          <h2>${escapeHTML(m.movieNm)}</h2>
          <p>개봉 ${escapeHTML(m.openDt.trim() || "정보 없음")}</p>
          <p>누적 관객 ${formatNumber(m.audiAcc)}명(어제 ${formatNumber(m.audiCnt)}명)</p>
          <p class="bo-change">순위 변동 ${changeText(m)}</p>
        </div>
      </li>`;
  }
  list.innerHTML = html;
  if (movies.length === 0) {
    setState(list, "empty", "어제 박스오피스 자료가 없습니다.");
    return;
  }
  matchPosters(movies);
}

// matchPosters : 영화 목록 ⇒ TMDB에서 포스터를 찾아 .bo-poster에 넣기(반환값 없음)
async function matchPosters(movies) {
  const items = document.querySelectorAll("#boxoffice .bo-item");
  const tmdbKey = getKey("TMDB_KEY");
  if (!tmdbKey) {
    return;
  }

  for (let i = 0; i < movies.length; i++) {
    const m = movies[i];
    const posterBox = items[i]?.querySelector(".bo-poster");
    if (!posterBox) {
      continue;
    }

    try {
      // 1. 찾기: 영화명으로 TMDB 검색
      const data = await fetchJSON(tmdbUrl("search/movie", { query: m.movieNm }));
      const results = data && Array.isArray(data.results) ? data.results : [];
      const targetYear = (m.openDt || "").trim().slice(0, 4);

      // 2~3. 고르기 및 확인: 개봉 연도가 같은 결과를 우선 확인
      let chosen = null;
      for (const candidate of results) {
        if (!candidate || !candidate.poster_path) {
          continue;
        }
        const releaseYear = (candidate.release_date || "").slice(0, 4);
        if (!targetYear || !releaseYear || targetYear === releaseYear) {
          chosen = candidate;
          break;
        }
      }
      if (!chosen && results.length > 0 && results[0].poster_path) {
        chosen = results[0];
      }

      // 4. 넣기: 찾으면 포스터 이미지로 교체, 못 찾으면 대체 표지 유지
      if (chosen && chosen.poster_path) {
        posterBox.innerHTML = `<img class="poster" src="${escapeHTML(posterUrl(chosen.poster_path, "w342"))}" alt="${escapeHTML(m.movieNm)} 포스터">`;
      }
    } catch (_) {
      // 오류 시 기존 대체 표지 유지
    }
  }
}

// formatNumber : 숫자(글자도 됨) ⇒ 천 단위 쉼표 글자(#2, #3과 같음)
function formatNumber(n) {
  return Number(n).toLocaleString("ko-KR");
}

// changeText : 박스오피스 영화 한 편 ⇒ 순위 변동 글자(새로 들어옴 NEW, 올라감 ▲, 내려감 ▼, 그대로 -)
function changeText(m) {
  if (m.rankOldAndNew === "NEW") {
    return "NEW";
  }
  const n = Number(m.rankInten);     // 어제보다 몇 계단 올랐나("2" 올라감, "-1" 내려감, "0" 그대로)
  if (n > 0) {
    return "▲ " + n;
  }
  if (n < 0) {
    return "▼ " + (-n);
  }
  return "-";
}