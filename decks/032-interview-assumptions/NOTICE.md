# 참고한 도서관 항목과 라이선스 (`NOTICE.md`)

이 덱(032)은 외부 라이브러리 코드를 복사해 넣지 않고, 도서관 항목의 배치 원칙과 애니메이션 수치만 참고해 순수 HTML · CSS · ES5 JavaScript 로 새로 작성했다.

| 도서관 id | 라이선스 | 가져온 것 | 가져오지 않은 것 |
|---|---|---|---|
| `cornell-note-taking-system` | CC BY-SA 4.0 | 왼쪽 단서·목록 칸 + 오른쪽 풀이 칸 + 하단 요약 띠의 3구역 분할 구조 | 원문 문구·이미지 |
| `rough-notation` (`library\deep\rough-notation.md`) | MIT | 2획 왕복 취소선(`stroke-width: 2.5px`, `stroke-linecap: round`, `stroke-dashoffset` 1회 실행), 형광펜 띠, 1위 동그라미 수치 | 라이브러리 코드·런타임 난수 생성 |
| `roughjs` (`library\deep\roughjs.md`) | MIT | 시작·끝점이 살짝 겹치는 2바퀴 손그림 타원 및 살짝 휘는 직선 베지어 원리 | 라이브러리 코드·캔버스 출력 |
| `codrops-line-hover-styles` | MIT | 인라인 SVG `pathLength="1"` 과 `stroke-dasharray: 1; stroke-dashoffset: 1 -> 0` 기법 | 데모 코드·외부 Typekit 글꼴 |
| `worrydream-tangle` | MIT | 입력 숫자를 바꾸면 연결된 수치·조건부 판정 문장이 동기 재계산되는 반응형 문서 구조 | Tangle.js/MooTools 코드 |
| `idyll-reactive-document` | MIT | 변수 변경 시 표·막대·수식을 한꺼번에 갱신하는 상태 흐름 | React/Victory 번들 코드 |

- 글꼴: 스킬에 내장되는 `Noto Serif KR` (600, 700), `Noto Sans KR` (400, 500, 700), 폴백 `Malgun Gothic` 만 사용. 인터넷 주소 자원 없음.
- 회사(식탁이웃), 인물(박서윤), 리뷰 120건과 모든 수치는 면접 과제 예시로 지어낸 값이다.
