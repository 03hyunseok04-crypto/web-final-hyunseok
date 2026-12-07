/* 페이지: 플러스원(pages/kimss07/index.html)   만든 사람: 김성수(kimss07)
   맡은 기능: 플러스원 페이지(실시간 공공데이터 조회 및 검색 필터)
   수업 밖 문법: 없음(있으면 그 줄 위에 // 출처: 주석)
   생성형 AI 사용 기록: 있음 / 내 사이트 README.md의 생성형 AI 사용 내역에 기록 */

let allStations = [];

const API_BASE_URL = "https://apis.data.go.kr/B551982/pbdo_v2/inf_101_00010002_v2";
const API_PARAMS = {
  pageNo: "1",
  numOfRows: "100",
  type: "JSON",
  lcgvmnInstCd: "3000000000"
};

const FIELD_MAP = {
  nameKeys: ["rntstnNm", "stationName", "rentNm", "fcltyNm", "title", "name"],
  addrKeys: ["lcgvmnInstNm", "stationAddr1", "addr", "roadAddr", "lnmAddr"],
  countKeys: [
    "bcyclTpkctNocs",
    "cnt",
    "bcyclCnt",
    "availCnt",
    "prkCnt",
    "rntPosblCo",
    "bcyclCo",
    "parkingBikeTotCnt",
    "rackTotCnt",
    "bikeCnt",
    "totCnt"
  ]
};

function buildApiUrl(key) {
  const parts = ["serviceKey=" + key];
  for (const [k, v] of Object.entries(API_PARAMS)) {
    parts.push(encodeURIComponent(k) + "=" + encodeURIComponent(String(v)));
  }
  const sep = API_BASE_URL.includes("?") ? "&" : "?";
  return API_BASE_URL + sep + parts.join("&");
}

function toArrayRows(candidate) {
  if (!candidate) {
    return [];
  }
  if (Array.isArray(candidate)) {
    return candidate;
  }
  if (typeof candidate === "object") {
    if (Array.isArray(candidate.item)) {
      return candidate.item;
    }
    if (candidate.item && typeof candidate.item === "object") {
      return [candidate.item];
    }
    if (Array.isArray(candidate.items)) {
      return candidate.items;
    }
    if (Array.isArray(candidate.list)) {
      return candidate.list;
    }
    if (Array.isArray(candidate.rows)) {
      return candidate.rows;
    }
    const values = Object.values(candidate);
    const firstArray = values.find((v) => Array.isArray(v));
    if (firstArray) {
      return firstArray;
    }
    if (Object.keys(candidate).length > 0 && !("resultCode" in candidate) && !("totalCount" in candidate)) {
      return [candidate];
    }
  }
  return [];
}

function extractRows(res) {
  if (!res || typeof res !== "object") {
    return [];
  }

  const candidates = [
    res.response?.body?.items?.item,
    res.response?.body?.items,
    res.response?.body,
    res.body?.items?.item,
    res.body?.items,
    res.body?.list,
    res.body?.data,
    res.body,
    res.items?.item,
    res.items,
    res.data?.items,
    res.data,
    res
  ];

  for (const c of candidates) {
    const rows = toArrayRows(c);
    if (rows.length > 0) {
      return rows;
    }
  }
  return [];
}

function pickFirstValue(row, keys, fallback) {
  if (!row || typeof row !== "object") {
    return fallback;
  }
  for (const k of keys) {
    if (row[k] !== undefined && row[k] !== null && String(row[k]).trim() !== "") {
      return String(row[k]).trim();
    }
  }
  return fallback;
}

function getSearchInput() {
  return (
    document.getElementById("bike-filter") ||
    document.querySelector('input[type="search"], input[type="text"]')
  );
}

function renderStations(rows) {
  const result = document.getElementById("result");
  if (!result) {
    return;
  }

  const filterInput = getSearchInput();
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

const bikeFilterInput = getSearchInput();
if (bikeFilterInput) {
  bikeFilterInput.addEventListener("input", () => {
    renderStations(allStations);
  });
  bikeFilterInput.addEventListener("change", () => {
    renderStations(allStations);
  });
}

loadPlusOne();