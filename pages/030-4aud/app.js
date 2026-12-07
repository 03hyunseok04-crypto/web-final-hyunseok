/* 페이지: 플러스원(pages/030-4aud/index.html)   만든 사람: 허은서(030-4aud)
   맡은 기능: 그날의 영화표(쓰는 API: TMDB 영화 검색, TMDB_KEY)
   수업 밖 문법: Canvas API, Date, Blob URL (사용하는 부분 위에 출처 주석)
   생성형 AI 사용 기록: 있음 / 내 사이트 README.md의 생성형 AI 사용 내역에 */

// app.js : 키가 필요한 API를 불러와 결과 칸에 넣기(4단계).
const result = document.getElementById("result");
const search = document.getElementById("movie-search");
const watchedDate = document.getElementById("watched-date");
const review = document.getElementById("short-review");
const ticket = document.getElementById("ticket");
const saveButton = document.getElementById("save-ticket");
const status = document.getElementById("ticket-status");
const posterBase = "https://image.tmdb.org/t/p/";
const serif = '"Noto Serif KR", "Noto Serif CJK KR", "Batang", Georgia, serif';
const sans = '"Malgun Gothic", "Noto Sans CJK KR", system-ui, sans-serif';

// 출처: MDN CanvasRenderingContext2D, MDN Date
const ctx = ticket.getContext("2d");
const today = new Date();
const month = ("0" + (today.getMonth() + 1)).slice(-2);
const day = ("0" + today.getDate()).slice(-2);
watchedDate.value = today.getFullYear() + "-" + month + "-" + day;

let selectedMovie = null;
let poster = null;
let posterLoading = false;
let exporting = false;

async function loadPlusOne(event) {
  event.preventDefault();
  const query = document.getElementById("q").value.trim();
  if (query === "") {
    setState(result, "empty", "영화 제목을 입력해 주세요.");
    return;
  }

  const key = getKey("TMDB_KEY");   // 내 폴더 keys.js의 키
  result.replaceChildren();
  result.hidden = true;
  if (key === "") {
    setState(result, "error", "이 폴더의 keys.js에 TMDB_KEY를 넣어 주세요.");
    return;
  }

  const submit = search.querySelector("button");
  submit.disabled = true;
  setState(result, "loading", "불러오는 중입니다.");
  try {
    // 1. 주소 조립: 공용 tmdbUrl이 검색어와 키를 인코딩합니다.
    const url = tmdbUrl("search/movie", { query: query, include_adult: "false" });
    // 2. 불러오기
    const data = await fetchJSON(url);
    // 3. 응답 경로 찾기
    const movies = data.results;
    if (movies.length === 0) {
      setState(result, "empty", "찾은 영화가 없습니다.");
      return;
    }

    // 4. 화면에 넣기: textContent로 제목을 넣습니다.
    setState(result, "done", "");
    movies.slice(0, 8).forEach(addMovieButton);
    result.hidden = false;
  } catch (err) {
    setState(result, "error", "불러오지 못했습니다(" + err.message + ")");
  } finally {
    submit.disabled = false;
  }
}

function addMovieButton(movie) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "ticket-movie";
  button.setAttribute("aria-pressed", String(selectedMovie !== null && movie.id === selectedMovie.id));
  if (movie.poster_path) {
    const thumb = document.createElement("img");
    thumb.src = posterBase + "w92" + movie.poster_path;
    thumb.alt = "";
    thumb.addEventListener("error", function () { thumb.remove(); });
    button.append(thumb);
  }

  const title = document.createElement("span");
  const year = (movie.release_date || "").slice(0, 4);
  title.textContent = movie.title + (year ? " (" + year + ")" : "");
  button.append(title);
  button.addEventListener("click", function () {
    result.querySelectorAll("button").forEach(function (item) {
      item.setAttribute("aria-pressed", String(item === button));
    });
    selectMovie(movie);
  });
  result.append(button);
}

function selectMovie(movie) {
  selectedMovie = movie;
  poster = null;
  posterLoading = Boolean(movie.poster_path);
  status.textContent = posterLoading ? "포스터 불러오는 중…" : "";
  drawTicket();

  if (!posterLoading) {
    return;
  }

  // 출처: MDN Use cross-origin images in a canvas
  const image = new Image();
  image.crossOrigin = "anonymous";
  image.onload = function () {
    if (selectedMovie !== movie) return;
    poster = image;
    posterLoading = false;
    status.textContent = "";
    drawTicket();
  };
  image.onerror = function () {
    if (selectedMovie !== movie) return;
    posterLoading = false;
    status.textContent = "포스터를 불러오지 못해 기본 표지를 사용합니다.";
    drawTicket();
  };
  image.src = posterBase + "w500" + movie.poster_path;
}

// 출처: MDN CanvasRenderingContext2D.measureText
function wrapText(text, width) {
  const lines = [];
  let line = "";
  for (const character of text) {
    if (line && ctx.measureText(line + character).width > width) {
      lines.push(line.trimEnd());
      line = "";
    }
    if (line || character !== " ") {
      line += character;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawTitle(title) {
  let size = 63;
  ctx.font = "bold " + size + "px " + serif;
  let lines = wrapText(title, 440);
  while (lines.length > 4 && size > 35) {
    size -= 4;
    ctx.font = "bold " + size + "px " + serif;
    lines = wrapText(title, 440);
  }
  if (lines.length > 4) {
    lines = lines.slice(0, 4);
    lines[3] = lines[3].slice(0, -1) + "…";
  }
  lines.forEach(function (line, index) {
    ctx.fillText(line, 512, 834 + index * (size + 10));
  });
}

function drawPoster() {
  const x = 136;
  const y = 658;
  const width = 316;
  const height = 474;
  if (poster) {
    const scale = Math.min(width / poster.width, height / poster.height);
    const fittedWidth = poster.width * scale;
    const fittedHeight = poster.height * scale;
    ctx.fillStyle = "#533635";
    ctx.fillRect(x, y, width, height);
    ctx.drawImage(poster, x + (width - fittedWidth) / 2, y + (height - fittedHeight) / 2,
      fittedWidth, fittedHeight);
    return;
  }

  const cover = ctx.createLinearGradient(x, y, x + width, y + height);
  cover.addColorStop(0, "#b76e76");
  cover.addColorStop(0.55, "#d8a297");
  cover.addColorStop(1, "#563c49");
  ctx.fillStyle = cover;
  ctx.fillRect(x, y, width, height);
  ctx.strokeStyle = "#f7e3c6";
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 16, y + 16, width - 32, height - 32);
  ctx.fillStyle = "#fff1db";
  ctx.textAlign = "center";
  ctx.font = "34px " + serif;
  ctx.fillText("CINEMA", x + width / 2, y + height / 2);
  ctx.textAlign = "left";
}

function dashedRule(x1, y1, x2, y2) {
  ctx.save();
  ctx.strokeStyle = "#ac7b76";
  ctx.lineWidth = 2;
  ctx.setLineDash([9, 10]);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

// 출처: MDN CanvasRenderingContext2D
function drawTicket() {
  const validDate = watchedDate.value !== "" && watchedDate.validity.valid;
  const date = validDate ? watchedDate.value.replaceAll("-", ".") : "0000.00.00";
  const title = selectedMovie ? selectedMovie.title : "내가 본 영화";
  const note = review.value.trim();
  const background = ctx.createLinearGradient(0, 0, 1080, 1920);
  background.addColorStop(0, "#ebcec4");
  background.addColorStop(0.64, "#e4c0b8");
  background.addColorStop(1, "#c28d91");
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, 1080, 1920);
  ctx.strokeStyle = "#b0827e";
  ctx.lineWidth = 2;
  ctx.strokeRect(55, 65, 970, 1790);
  ctx.strokeRect(64, 74, 952, 1772);

  ctx.textAlign = "center";
  ctx.fillStyle = "#482c29";
  ctx.font = "bold 88px " + serif;
  ctx.fillText("그날의 영화표", 540, 352);
  ctx.fillStyle = "#6d4746";
  ctx.font = "32px " + sans;
  ctx.fillText("영화는 끝났지만, 오늘의 장면은 남으니까.", 540, 425);

  ctx.save();
  ctx.fillStyle = "#fff1d8";
  ctx.shadowColor = "#62404455";
  ctx.shadowBlur = 36;
  ctx.shadowOffsetY = 12;
  ctx.fillRect(97, 591, 886, 686);
  ctx.restore();
  ctx.strokeStyle = "#d4ae96";
  ctx.strokeRect(110, 604, 860, 660);
  dashedRule(480, 605, 480, 1168);
  dashedRule(113, 1168, 966, 1168);

  ctx.fillStyle = "#e8c5bd";
  [97, 983].forEach(function (x) {
    ctx.beginPath();
    ctx.arc(x, 1168, 20, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.textAlign = "left";
  drawPoster();
  ctx.fillStyle = "#803d49";
  ctx.font = "bold 32px " + sans;
  ctx.fillText("관람 기록", 512, 727);
  ctx.fillStyle = "#482c29";
  drawTitle(title);
  ctx.fillStyle = "#803d49";
  ctx.font = "bold 39px " + serif;
  ctx.fillText(date, 512, 1228);

  if (note) {
    ctx.fillStyle = "#482c29";
    ctx.font = "42px " + serif;
    ctx.textAlign = "center";
    const lines = wrapText(note, 854);
    lines.forEach(function (line, index) {
      ctx.fillText(line, 540, 1440 + index * 60);
    });
  }

  ticket.setAttribute("aria-label", title + ", " + date + (note ? ", " + note : ""));
  saveButton.disabled = !selectedMovie || !validDate || posterLoading || exporting;
}

// 출처: MDN HTMLCanvasElement.toBlob, URL.createObjectURL
function saveTicket() {
  if (saveButton.disabled) return;
  exporting = true;
  saveButton.disabled = true;
  const filename = "그날의-영화표-" + watchedDate.value + ".png";
  ticket.toBlob(function (blob) {
    exporting = false;
    drawTicket();
    if (!blob) {
      status.textContent = "이미지를 저장하지 못했습니다. 다시 시도해 주세요.";
      return;
    }
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    status.textContent = "PNG 이미지를 저장했습니다.";
  }, "image/png");
}

search.addEventListener("submit", loadPlusOne);
watchedDate.addEventListener("input", drawTicket);
review.addEventListener("input", drawTicket);
saveButton.addEventListener("click", saveTicket);
drawTicket();
