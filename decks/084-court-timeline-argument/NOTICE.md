# 참고한 도서관 항목과 출처 고지 (덱 084)

외부 코드나 그림·로고·글꼴 파일은 한 줄도 옮기지 않았으며, 모든 HTML·CSS·JS·SVG는 덱 084의 설계서에 따라 새로 작성하였다.

| 도서관 id | 출처 및 라이선스 | 가져온 것 (원리·수치·규칙) | 가져오지 않은 것 |
|---|---|---|---|
| `cornell-frap-rule-32` | Cornell LII / FRAP Rule 32 (원문 퍼블릭 도메인, 해설 CC BY-NC-SA 2.5) | 당사자별 색 구분(원고 청람·충돌 인주), 표지의 사건번호→법원명→사건명→당사자→청구취지 기재 순서, 세리프 본문 체계 | 미국 연방 항소법원 용지 규격, 원문 문구·마크업 |
| `uk-nationalarchives-caselaw` | The National Archives UK (`ds-caselaw-public-ui`, MIT) | 판결문·조문 본문의 명조(Noto Serif KR) 조판, 1.65~1.7 행간, 글자 하강선과 떨어진 밑줄(`text-underline-offset: 0.35em`) | 실제 판결문 데이터, 영국 정부 로고·코드 파일 |
| `archives-doc-registration` | 국가기록원 공문서 편철 안내 (모든 권리 보유 — 구조 규칙만 참고) | 한국 공공 문서철 표지·색인목록·발생순 편철 구조 및 철별 쪽 번호 배치 | 행정기관 서식 파일·로고·원문 문구 |
| `govuk-frontend-table` | GOV.UK Design System Table (MIT — 조판 원리만 참고) | 8장 정산표·12장 계산표의 고정폭 숫자(`tabular-nums`), 숫자 열 우측 정렬, 1px 가로 괘선 + 3px 합계 바닥선 | SCSS 소스 파일 |
| `chrome-view-transitions` | Chrome DevRel View Transitions Demos (Apache-2.0 — API 패턴만 참고) | 5장 줄거리 전환 시 `document.startViewTransition()` 래핑과 `transform`/`opacity` 전용 전환(정지·검사 환경은 동기 분기) | 데모 코드·이미지 |
| `codrops-line-maker` (깊은 카드) / `codrops-line-hover-styles` | Codrops (`LineMaker` 고유 문구 / `LineHoverStyles` MIT — 원리만 참고) | 5장 연표 연결선의 SVG `pathLength="1"` + `stroke-dashoffset` 1회성 그리기(460ms, `cubic-bezier(.2,.7,.2,1)`) | 원본 JS·CSS·폰트 |
| `timmywil-panzoom` | `@panzoom/panzoom` (MIT — 원리만 참고) | 서증 확대 시 `transform` 전용 확대·복귀 원칙(구현은 스킬 내장 `data-zoom` / `PH.zoom` 및 10장 돋보기 패널로 대체) | 라이브러리 번들 |
