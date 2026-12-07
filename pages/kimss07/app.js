/* 페이지: 플러스원(pages/kimss07/index.html)   만든 사람: 김성수(kimss07)
   맡은 기능: 플러스원 페이지(실시간 공공데이터 조회 및 검색 필터)
   수업 밖 문법: 없음(있으면 그 줄 위에 // 출처: 주석)
   생성형 AI 사용 기록: 있음 / 내 사이트 README.md의 생성형 AI 사용 내역에 기록 */

let allStations = [];

const API_BASE_URL = "https://apis.data.go.kr/B551982/pbdo_v2/inf_101_00010001_v2";
const API_PARAMS = {
  pageNo: "1",
  numOfRows: "100",
  lcgvmnInstCd: "3000000000"
};

// 실제 응답 항목의 키 이름으로 맞춰 주세요.
const FIELD_MAP = {
  nameKeys: ["stationName", "rentNm", "fcltyNm", "title", "name"],
  addrKeys: ["stationAddr1", "addr", "addr1", "roadAddr", "lnmAddr"],
  countKeys: ["parkingBikeTotCnt", "rackTotCnt", "bikeCnt", "totCnt"]
};

function buildApiUrl(key) {
  const parts = ["serviceKey=" + key];
  for (const [k, v] of Object.entries(API_PARAMS)) {
    parts.push(encodeURIComponent(k) + "=" + encodeURIComponent(String(v)));
  }
  const sep = API_BASE_URL.includes("?") ? "&" : "?";
  return API_BASE_URL + sep + parts.join("&");
}

function extractRows(res) {
  // console.log(data)로 확인한 배열 경로가 있다면 여기에 추가하세요.
  const list =
    res?.response?.body?.items?.item ??
    res?.body?.items?.item ??
    res?.items?.item ??
    res?.items ??
    res?.data?.items ??
    res?.data ??
    [];

  if (Array.isArray(list)) {
    return list;
  }
  return list ? [list] : [];
}

function pickFirstValue(row, keys, fallback) {
  for (const k of keys) {
    if (row && row[k] !== undefined && row[k] !== null && String(row[k]).trim() !== "") {
      return String(row[k]).trim();
    }
  }
  return fallback;
}

function renderStations(rows) {
  const result = document.getElementById("result");
  const filterInput = document.getElementById("bike-filter");
  const keyword = filterInput ? filterInput.value.trim().toLowerCase() : "";

  const targets = keyword
    ? rows.filter((item) => JSON.stringify(item).toLowerCase().includes(keyword))
    : rows;

  if (targets.length === 0) {
    setState(result, "empty", "찾은 결과가 없습니다.");
    return;
  }

  setState(result, "done", "");

  const cards = targets.slice(0, 30).map((row) => {
    const stationName = pickFirstValue(row, FIELD_MAP.nameKeys, "대여소 정보 없음");
    const stationAddr = pickFirstValue(row, FIELD_MAP.addrKeys, "주소 정보 없음");
    const bikeCount = pickFirstValue(row, FIELD_MAP.countKeys, "-");

    return (
      '<article class="bike-card">' +
      "<h2>" + escapeHTML(stationName) + "</h2>" +
      "<p>위치: " + escapeHTML(stationAddr) + "</p>" +
      "<p>현황: " + escapeHTML(bikeCount) + "</p>" +
      "</article>"
    );
  });

  result.innerHTML = '<div class="bike-grid">' + cards.join("") + "</div>";
}

async function loadPlusOne() {
  const result = document.getElementById("result");
  const key = getKey("BIKE_KEY");
  if (key === "") {
    setState(result, "error", "이 폴더의 keys.js에 BIKE_KEY가 없습니다");
    return;
  }
  setState(result, "loading", "불러오는 중입니다.");
  try {
    const url = buildApiUrl(key);
    const data = await fetchJSON(url);
    console.log(data);
    allStations = extractRows(data);
    renderStations(allStations);
  } catch (err) {
    setState(result, "error", "불러오지 못했습니다(" + err.message + ")");
  }
}

const bikeFilterInput = document.getElementById("bike-filter");
if (bikeFilterInput) {
  bikeFilterInput.addEventListener("input", () => {
    renderStations(allStations);
  });
}

loadPlusOne();