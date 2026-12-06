# NOTICE — 덱 080 참고 도서관 항목 및 라이선스

이 덱의 모든 HTML, CSS, JavaScript, SVG 도표, 문구는 새로 작성했으며, 외부 코드·그림·글꼴·로고·문구를 복사해 넣지 않았습니다. 아래 도서관 항목에서 배치 구조와 시각·움직임 기법 규칙만 참고했습니다.

| 도서관 id | 라이선스 | 가져온 기법·규칙 | 가져오지 않은 것 |
|---|---|---|---|
| `getty-quire` | BSD-3-Clause | 작품 매트 영역과 하단 제원 캡션(tombstone) 분리 배치, 웹 확대 보기 개념(`data-zoom` 으로 구현) | Eleventy 코드·템플릿·이미지·글꼴 |
| `vam-explore-collections` | 모든 권리 보유 | 캡션 머리 정보 순서(작가·재료/제원)와 수장고 상세 기록표 구조 | V&A 로고·사진·문구·CSS |
| `diff2html-side-by-side` | MIT | 동일 입력에 대한 후보 응답을 같은 높이 열에 병렬 배치하는 비교 구조 | 코드 diff 색상 체계, hogan.js, 저장소 코드 |
| `codrops-block-revealers` | 저장소 고유 문구 | 단색 사각 가림막(`.cover-bar`)이 `transform-origin` 과 `scaleX(1 → 0)` 전환만으로 걷히며 아래 이름표를 드러내는 기법(W0) | anime.js, 저장소 코드(순수 CSS 전환으로 새로 작성) |
| `uk-nationalarchives-caselaw` | MIT | 12장 판정문의 세리프(`Noto Serif KR`)·넓은 행간·`text-underline-offset` 조판 규칙 | 12px 소형 크기(발표용 18px 이상으로 재설계), 저장소 코드 |

글꼴은 로컬 내장 보장 서체인 `Noto Sans KR`, `Noto Serif KR` 과 폴백 `"Malgun Gothic"` 만 사용했습니다.
