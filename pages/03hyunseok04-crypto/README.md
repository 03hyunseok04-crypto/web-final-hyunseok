# 주변 영화관 찾기
- 한 줄 소개 : 지역 이름(예: 대전 유성구)을 입력하면 그 지역 영화관의 이름, 주소, 전화번호와 카카오맵 링크를 보여 주고 고른 영화관의 위치를 지도에 표시합니다.
- 만든 사람 : 03hyunseok04-crypto

## 쓰는 API
| API 이름 | 제공기관 | 대표 요청 주소(키 자리는 KEY) | 키 이름 | 발급처와 승인 시간 |
|---|---|---|---|---|
| 카카오 로컬 API | 카카오 | https://dapi.kakao.com/v2/local/search/keyword.json?query= KEY | KAKAO_KEY | 카카오디벨로퍼스, 앱을 만들고 카카오맵 사용 설정을 켠 뒤 바로 사용 |
| OpenStreetMap 지도 퍼가기| OpenStreetMap contributors | https://www.openstreetmap.org/export/embed.html?bbox=124.5,33.0,131.9,38.7&layer=mapnik&marker=36.5,127.8 | 없음 | 발급 없음 |
## 가져가는 법(받는 사람이 할 일)
1. 이 PR의 Files changed를 확인하고 리뷰 코멘트를 남긴 뒤 Merge합니다.
2. 내 config.js의 PAGES에 한 줄을 더합니다:<br>{ id: "만든사람아이디", na "페이지 이름" },
3. 키는 이 폴더의 keys.js(만든 사람의 키)에 있어 따로 할 일이 없습니다.

## 출처
- (API 제공기관, 이용 조건, 이미지 출처)