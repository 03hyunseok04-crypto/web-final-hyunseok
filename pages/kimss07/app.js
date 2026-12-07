/* 페이지: 플러스원(pages/kimss07/index.html)   만든 사람: 김성수(kimss07)
   맡은 기능: 플러스원 페이지(실시간 공공데이터 조회 및 검색 필터)
   수업 밖 문법: 없음(있으면 그 줄 위에 // 출처: 주석)
   생성형 AI 사용 기록: 있음 / 내 사이트 README.md의 생성형 AI 사용 내역에 기록 */

let allStations = [];

// 쓸 API에 맞게 아래 3가지만 맞춰 주세요.
// 예: const API_BASE_URL = "https://apis.data.go.kr/B551011/KorService2/areaBasedList2";
const API_BASE_URL = "https://apis.data.go.kr/B551982/pbdo_v2/inf_101_00010001_v2";
const API_PARAMS = {
  // 필요 시 공공데이터포털 명세의 필수 파라미터 추가
  pageNo: "1", 
  numOfRows: "100",
  //_type: "json",
  lcgvmnInstCd : "3000000000"
};
const RESPONSE_FORMAT = "json"; // "json" 또는 "xml"

function buildApiUrl(key) {
  const parts = ["serviceKey=" + key];
  for (const [k, v] of Object.entries(API_PARAMS)) {
    parts.push(encodeURIComponent(k) + "=" + encodeURIComponent(String(v)));
  }
  const sep = API_BASE_URL.includes("?") ? "&" : "?";
  return API_BASE_URL + sep + parts.join("&");
}

function extractRows(res) {
  const list =
    res?.response?.body?.items?.item ??
    res?.body?.items?.item ??
    res?.items ??
    res?.data ??
    [];

  if (Array.isArray(list)) {
    return list;
  }
  return list ? [list] : [];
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
    const stationName =
      row.stationName || row.rentNm || row.title || row.name || "대여소 정보 없음";
    const stationAddr =
      row.stationAddr1 || row.addr || row.addr1 || row.roadAddr || "주소 정보 없음";
    const bikeCount =
      row.parkingBikeTotCnt ?? row.rackTotCnt ?? row.bikeCnt ?? "-";

    return (
      '<article class="bike-card">' +
      "<h2>" + escapeHTML(String(stationName)) + "</h2>" +
      "<p>위치: " + escapeHTML(String(stationAddr)) + "</p>" +
      "<p>현황: " + escapeHTML(String(bikeCount)) + "</p>" +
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
    const data =
      RESPONSE_FORMAT === "xml"
        ? await fetchXML(url, "item")
        : await fetchJSON(url);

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