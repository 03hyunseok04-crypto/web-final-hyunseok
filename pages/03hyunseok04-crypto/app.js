/* 페이지: 플러스원(pages/03hyunseok04-crypto/index.html)   만든 사람: 이현석 2651055
   맡은 기능: 플러스원 페이지(쓰는 API: 카카오 로컬 키워드 장소 검색, KAKAO_KEY)
   수업 밖 문법: fetch의 headers 옵션, 지도 iframe 주소
   생성형 AI 사용 기록: 있음(내 사이트 README.md의 생성형 AI 사용 내역 참고) */

let places = [];

// showMap : 영화관 한 곳 ⇒ 그 위치를 지도(iframe)에 보여 줌(반환값 없음). 카카오의 x는 경도, y는 위도(글자라 숫자로 바꿈)
function showMap(place) {
  const lat = Number(place.y);
  const lng = Number(place.x);
  const gap = 0.005;
  // 출처: OpenStreetMap 지도 퍼가기(ai를 참고해서 만듬)ㄷ
  document.getElementById("map").src = "https://www.openstreetmap.org/export/embed.html?bbox=" +
    (lng - gap) + "," + (lat - gap) + "," + (lng + gap) + "," + (lat + gap) +
    "&layer=mapnik&marker=" + lat + "%2C" + lng;
  document.getElementById("mapName").textContent = "지도: " + place.place_name;
  document.getElementById("mapBox").hidden = false;
}

// app.js : 키가 필요한 API를 불러와 결과 칸에 넣기(4단계). 주석을 따라 여러분이 채웁니다
async function loadPlusOne(region) {
  const result = document.getElementById("result");
  const key = getKey("KAKAO_KEY");   // 내 폴더 keys.js의 키(내 API의 키 이름으로 바꿈. 대문자와 밑줄, _KEY로 끝냄)
  if (key === "") {
    setState(result, "error", "이 폴더의 keys.js에 KAKAO_KEY가 없습니다");
    return;
  }
  document.getElementById("mapBox").hidden = true;
  result.innerHTML = "";
  setState(result, "loading", "불러오는 중입니다.");
  try {
    // 1. 주소 조립: 키는 위의 key를 넣고(공공데이터포털은 Encoding 키 그대로), 입력값은 encodeURIComponent로 감쌉니다.
    const url = "https://dapi.kakao.com/v2/local/search/keyword.json?query=" +
      encodeURIComponent(region + " 영화관") + "&size=15";
    // 2. 불러오기: const data = await fetchJSON(url);  (XML만 주는 API는 fetchXML(url, "item"))
    //fetch() 함수의 headers 옵션(수업 밖 내용, ai를 참고 해서 만듬)
    const res = await fetch(url, { headers: { Authorization: "KakaoAK " + key } });
    const data = await res.json();
    if (!res.ok) {
      setState(result, "error", "불러오지 못했습니다(" + (data.message || "응답 오류 " + res.status) + ")");
      return;
    }
    // 3. 응답 경로 찾기: console.log(data)로 펼쳐 보며 화면에 쓸 값의 경로를 찾습니다(예: data.response.body.items.item).
    places = data.documents;
    // 4. 화면에 넣기: setState(result, "done", "") 뒤 값을 result에 넣습니다(HTML로 넣을 때는 escapeHTML).
    //    0건이면 setState(result, "empty", "찾은 결과가 없습니다.")
    setState(result, "done", "");
    let html = "";
    let index = 0;
    for (const p of places) {
      const address = p.road_address_name || p.address_name;
      const phone = p.phone || "전화번호 정보 없음";
      html += `
        <article class="theater">
          <h2>${escapeHTML(p.place_name)}</h2>
          <p>${escapeHTML(address)}</p>
          <p>${escapeHTML(phone)}</p>
          <p><button type="button" class="map-btn" data-index="${index}">지도에서 보기</button> <a href="${escapeHTML(p.place_url)}" target="_blank" rel="noopener">카카오맵에서 보기</a></p>
        </article>`;
      index++;
    }
    result.innerHTML = html;
    if (places.length === 0) {
      setState(result, "empty", "찾은 결과가 없습니다.");
    } else {
      showMap(places[0]);
    }
  } catch (err) {
    setState(result, "error", "불러오지 못했습니다(" + err.message + ")");
  }
}

function startSearch() {
  const region = document.getElementById("region").value.trim();
  if (region === "") {
    setState(document.getElementById("result"), "empty", "지역 이름을 입력하세요(예: 대전 유성구).");
    return;
  }
  loadPlusOne(region);
}

document.getElementById("searchBtn").addEventListener("click", startSearch);

document.getElementById("region").addEventListener("keydown", function (e) {
  if (e.key === "Enter") {
    startSearch();
  }
});

document.getElementById("result").addEventListener("click", (e) => {
  const btn = e.target.closest(".map-btn");
  if (!btn) {
    return;
  }
  showMap(places[Number(btn.getAttribute("data-index"))]);
});

setState(document.getElementById("result"), "empty", "지역 이름을 입력하고 찾기를 누르세요(예: 대전 유성구).");