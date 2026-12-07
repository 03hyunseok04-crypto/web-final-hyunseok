/* 페이지: 보드(index.html)   만든 사람: 이현석 2651055
   맡은 기능: 필수 1 실시간 목록, 2 요청을 바꾸는 검색, 3 정렬 2가지, 5 찜과 찜 모두 지우기
   수업 밖 문법: 없음(있으면 그 줄 위에 // 출처: 주석)
   생성형 AI 사용 기록: 있음(README.md의 생성형 AI 사용 내역 참고) */

let movies = [];
const liked = loadLiked();

// board.js : 상영 중 목록 불러오기(기본형)
async function loadNowPlaying() {
  const board = document.getElementById("board");
  setState(board, "loading", "영화 목록을 불러오는 중입니다.");
  try {
    const data = await fetchJSON(tmdbUrl("movie/now_playing", { region: "KR" }));
    setState(board, "done", "");
    movies = data.results.map(toMovie);
    refresh();   // 0건이면 #3의 빈 결과 문구
  } catch (err) {
    setState(board, "error", "목록을 불러오지 못했습니다(" + err.message + ")");
  }
}
loadNowPlaying();

async function loadSearch(keyword) {
  const board = document.getElementById("board");
  setState(board, "loading", "'" + keyword + "' 검색 중입니다.");
  try {
    const data = await fetchJSON(tmdbUrl("search/movie", { query: keyword }));
    setState(board, "done", "");
    movies = data.results.map(toMovie);
    refresh();
  } catch (err) {
    setState(board, "error", "검색하지 못했습니다(" + err.message + ")");
  }
}

function sortBy(list, key, desc) {
  const copy = [...list];
  copy.sort((a, b) => {
    if (typeof a[key] === "string") {
      return a[key].localeCompare(b[key], "ko");
    }
    return a[key] - b[key];
  });
  if (desc) {
    copy.reverse();
  }
  return copy;
}

function getView() {
  const key = document.getElementById("sort").value;
  return sortBy(movies, key, key !== "title");
}

function refresh() {
  renderCards(getView());
}

// renderCards : 영화 배열 ⇒ 보드에 간단한 카드를 그림(반환값 없음). #3의 renderCards로 바꿀 자리입니다
function renderCards(list) {
  const board = document.getElementById("board");
  let html = "";
  for (const m of list) {
    // 포스터가 없으면 대체 표지(제목 첫 글자)
    let poster = `<div class="poster-fallback">${escapeHTML(m.title[0])}</div>`;
    if (m.poster !== null) {
      poster = `<img class="poster" src="${posterUrl(m.poster, "w342")}" alt="${escapeHTML(m.title)} 포스터">`;
    }
    // 평가가 하나도 없는 영화(평점 0)는 숫자 대신 "평점 없음"
    let rating = "평점 없음";
    if (m.rating > 0) {
      rating = m.rating.toFixed(1);
    }
    const hot = m.rating >= 8 ? " hot" : "";
    const likeClass = liked.includes(m.id) ? "like liked" : "like";
    html += `
      <article class="card${hot}" data-id="${m.id}">
        ${poster}
        <span class="badge">${rating}</span>
        <div class="info">
          <h3>${escapeHTML(m.title)}</h3>
          <p class="year">${m.date || "개봉일 미정"}</p>
          <button class="${likeClass}" type="button" aria-label="${escapeHTML(m.title)} 찜하기">♥</button>
        </div>
      </article>`;
  }
  board.innerHTML = html;
  document.getElementById("count").textContent = list.length + "편";
  document.getElementById("likeCount").textContent = liked.length;
  if (list.length === 0) {
    setState(board, "empty", "조건에 맞는 영화가 없습니다.");
  }
}

document.getElementById("sort").addEventListener("change", refresh);

document.getElementById("q").addEventListener("keydown", function (e) {
  if (e.key !== "Enter") {
    return;
  }
  const keyword = e.target.value.trim();
  if (keyword === "") {
    loadNowPlaying();
  } else {
    loadSearch(keyword);
  }
});

document.getElementById("board").addEventListener("click", (e) => {
  const card = e.target.closest(".card");
  if (!card) {
    return;
  }
  const id = Number(card.getAttribute("data-id"));
  if (e.target.closest(".like")) {
    const index = liked.indexOf(id);
    if (index === -1) {
      liked.push(id);
    } else {
      liked.splice(index, 1);
    }
    saveLiked(liked);
    refresh();
    return;
  }
  location.href = "detail.html?id=" + id;
});

document.getElementById("clearLiked").addEventListener("click", () => {
  liked.splice(0, liked.length);
  saveLiked(liked);
  refresh();
});

/* 과제 #3 코드를 재사용할 때, 바꿔야 하는 4 곳(STARTER.md 7절과 같음)
   1. 데이터: movies 대신 data.results.map(toMovie)로 만든 배열
   2. 찜 키: "liked" 대신 loadLiked, saveLiked(키 final-liked, web-hw3의 찜과 섞이지 않게)
   3. 찜 기준: 제목 대신 id(data-title ⇒ data-id). 속성값은 문자열이라 Number()로 바꿔 m.id와 비교합니다.
   4. 상세: <dialog> 대신 detail.html?id=영화번호로 이동(카드 안의 링크나 location.href).
      openDetail의 그리기 코드는 detail.js로 가져와 movie/{id} 응답으로 채웁니다.
   #3 renderCards의 평점 배지를 그대로 쓰면 평점 0이 "0"으로 보이니 위 카드처럼 "평점 없음"으로 바꿉니다. */