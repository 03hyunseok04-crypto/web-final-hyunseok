# 내 영화 보드
- 한 줄 소개 : 주말에 볼 영화를 고르고 가까운 영화관까지 찾고 싶은 친구들에게, 상영 중 영화 검색, 정렬, 찜과 어제 박스오피스, 영화관 찾기를 한 곳에서 보여 주는 사이트
- 만든 사람 : 이현석 2651055 (03hyunseok04-crypto)
- 사이트 주소 : https://03hyunseok04-crypto.github.io/web-final/
- 저장소 주소 : https://github.com/03hyunseok04-crypto/web-final
- Velog 글 : 작성 예정
- 키 관리 : 키는 keys.js에 적어 저장소에 함께 올립니다(공개). 브라우저가 부르는 키는 어떻게 해도 배포 사이트에서 보이므로 무료 교육용 키만 씁니다.

## 페이지
| 페이지 | 파일 | 보여 주는 것 |
|---|---|---|
| 보드 | index.html, board.js, board.css | TMDB 상영 중 영화 카드(포스터, 평점 배지, 개봉일), 제목 검색, 정렬, 찜 |
| 박스오피스 | boxoffice.html, boxoffice.js, boxoffice.css | KOBIS 어제 박스오피스 10편(순위, 관객 수, 순위 변동)과 포스터 |
| 상세 | detail.html, detail.js, detail.css | 영화의 개봉일, 평점, 줄거리와 목록에 없던 장르, 상영 시간 |
| 플러스원 | pages/03hyunseok04-crypto/ | 지역 이름을 입력하면 영화관 목록(이름, 주소, 전화번호, 카카오맵 링크)과 지도 위치(14주차 전까지 추가 예정) |

## 사용 API
| API | 제공기관 | 대표 요청 주소(키 자리는 KEY) | 키 이름 | 쓰는 페이지 |
|---|---|---|---|---|
| TMDB | The Movie Database(TMDB) | https://api.themoviedb.org/3/movie/now_playing?api_key=KEY&language=ko-KR&region=KR | TMDB_KEY | 보드, 상세, 박스오피스(포스터) |
| KOBIS | 영화진흥위원회 | https://www.kobis.or.kr/kobisopenapi/webservice/rest/boxoffice/searchDailyBoxOfficeList.json?key=KEY&targetDt=20261205 | KOBIS_KEY | 박스오피스 |
| 카카오 로컬(키워드로 장소 검색) | 카카오 | https://dapi.kakao.com/v2/local/search/keyword.json?query= (키는 요청 헤더 Authorization: KakaoAK KEY) | KAKAO_KEY | 플러스원(예정) |
| OpenStreetMap 지도 퍼가기 | OpenStreetMap contributors | https://www.openstreetmap.org/export/embed.html?bbox=127.37,36.34,127.38,36.35&layer=mapnik&marker=36.345,127.375 (키 없음, 좌표는 카카오가 준 위도와 경도) | 없음 | 플러스원 지도(예정) |

## 기능 확인표
| 기능 | 상태(완성, 일부, 없음) | 시연 방법 |
|---|---|---|
| 1 TMDB 실시간 목록 | 완성 | 보드를 열면 상영 중 영화 20편이 포스터와 평점과 함께 보임 |
| 2 요청을 바꾸는 검색 | 완성 | 검색창에 제목을 치고 Enter를 누르면 결과가 바뀜(F12 Network에서 요청 주소 확인) |
| 3 정렬 2가지 | 완성 | 정렬 상자에서 평점순, 최신 개봉순, 제목 가나다순을 고르면 카드 순서가 바뀜 |
| 4 상세 두 번째 호출(목록에 없던 정보 2개) | 완성 | 카드를 누르면 장르와 상영 시간이 나옴 |
| 5 찜과 찜 모두 지우기 | 완성 | ♥를 누르면 찜 개수가 늘고 새로 고침해도 남음. 찜 모두 지우기를 누르면 모두 해제됨 |
| 6 KOBIS 박스오피스 + TMDB 영화 포스터 매칭 | 완성 | 박스오피스 메뉴에서 10편의 순위가 먼저 보이고 포스터가 위에서부터 채워짐 |
| 플러스원 페이지(키가 필요한 API) | 없음 | 14주차 전까지 추가 예정(지역을 입력하면 카카오 로컬 API로 영화관을 찾아 지도에 표시) |
| 도전 과제(했다면 이름) | 없음 | |

## 주고받은 페이지
보낸 PR(아웃바운드: 내 플러스원을 받아 간 사람)

| 받아 간 사람 아이디 | PR 링크 |
|---|---|
| | |

받은 PR(인바운드: 내 사이트 메뉴에 단 동료 페이지)

| 보낸 사람 아이디 | 페이지 이름 | PR 링크 |
|---|---|---|
| | | |

## 첫 사용자 의견과 고친 것
- 받은 의견 3줄 : 아직 받지 않음(15주차 발표 전까지 채움)
- 고친 것 1개 : 아직 없음

## 생성형 AI 사용 내역 (없으면 "없음")
- 2026-12-04 / 기획서와 README 양식에 대한 물음 질문 요청 / 양식의 빈칸에 들어갈 내용을 받음 / 채택(내용을 확인하고 일부 참고) / plan/index.html, README.md
- 2026-12-05 / 박스오피스 7위 영화(임영웅ㅣ아임 히어로 더 스타디움 2)의 포스터가 안 뜨는 이유를 질문/ 코비스 영화명의 대한 표기 방법의 오류를 지적 받음 / 참고 / boxoffice.js
- 2026-12-05 / 영화관을 지도에 어떻게 표시하고 어떻게 찾을지에 관한 아이디어를 질문 / 카카오 로컬 API와 OpenStreetMap 방식을 합치는 방식으로 설명받음 / 참고 / 해당 파일 없음
- 2026-12-05 / 플러스원 아이디어(주변 영화관 찾기)에 쓸 API 발급 방법/ 카카오 로컬 API / 참고 / 해당 파일 없음
- 2026-12-05 / 올리는 과정중(GitHub, 터미널 커밋) 오류 문구 해결 방법을 질문 / 사용 순서와 해결 방법을 설명받음 / 참고 / 해당 파일 없음
- 2026-12-07 / 지도를 키 없이 페이지에 붙이는 방법 질문 / OpenStreetMap 퍼가기(iframe) 주소 형식을 사용해보라는 답변을 받음 / 채택(주소를 열어 확인하고 반영) / pages-app.js, index.html
- 2026-12-07 / 카카오 로컬 API는 키를 헤더로 받는다는데 fetch에서 어떻게 보내는지 질문 / fetch를 Authorization을 보내는 방법을 받음 / 채택 / app.js
- 2026-12-07 / keys.js 오류 문구가 나오는 이유 질문 / 파일 이름이 key.js라 keys.js를 못 찾은 것이라는 원인을 받음 / 채택(파일 이름을 직접 고침) / keys.js