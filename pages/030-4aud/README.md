# 그날의 영화표
- 한 줄 소개 : 영화를 본 사람이 포스터, 관람 날짜, 한 줄 감상을 담은 SNS 인증용 영화표를 만드는 페이지
- 만든 사람 : 030-4aud

## 쓰는 API
| API 이름 | 제공기관 | 대표 요청 주소(키 자리는 KEY) | 키 이름 | 발급처와 승인 시간 |
|---|---|---|---|---|
| 영화 검색 | The Movie Database (TMDB) | `https://api.themoviedb.org/3/search/movie?api_key=KEY&language=ko-KR&query=%EA%B8%B0%EC%83%9D%EC%B6%A9` | `TMDB_KEY` | TMDB 계정 설정의 API 메뉴 |

## 가져가는 법(받는 사람이 할 일)
1. 이 PR의 Files changed를 확인하고 리뷰 코멘트를 남긴 뒤 Merge합니다.
2. 내 config.js의 PAGES에 한 줄을 더합니다:<br>{ id: "030-4aud", name: "그날의 영화표" },
3. 배포 전 만드는 사람이 이 폴더의 keys.js에 TMDB API Key (v3 auth)를 넣습니다. 기존 영화 사이트에 쓰는 TMDB v3 키가 있으면 그 키를 사용할 수 있습니다.

## 출처
- 영화 정보와 포스터: [The Movie Database (TMDB) API](https://developer.themoviedb.org/).
- 이용 조건: [TMDB API 안내](https://developer.themoviedb.org/docs/faq).
- 사용법: 영화 검색 → 영화 선택 → 관람 날짜와 한 줄 감상 입력 → 영화표 이미지 저장(1080×1920 PNG).