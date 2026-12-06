# 참고한 도서관 항목과 라이선스

## 참고한 항목(기법·수치 참고, 코드 미복사)

1. **`swiss-designsystem`** (Design System for the Swiss Confederation, `https://github.com/swiss/designsystem`, MIT)
   - 가져온 것: 단계가 정해진 글자 크기 체계, 무채색 본문 색 + 단일 강조색(`--m-red`) 절제, 4의 배수 간격, 모서리 반경 0의 직각 구성, 큰 숫자의 좁은 행간(1.0)과 본문 행간(1.4).
   - 가져오지 않은 것: 반응형 중단점 단계(1280×720 고정 창에 맞춰 6단계 크기로 단순화), Tailwind/PostCSS 빌드, 스위스 연방정부 로고·브랜드 문구.

2. **`smashing-swiss-style`** (Lessons From Swiss Style Graphic Design, Smashing Magazine, 라이선스 없음 — 원칙 참고만)
   - 가져온 것: 10열 세로 격자(x = 40 + 120n) 기준 왼쪽 정렬, 아주 큰 숫자(152px/56px)와 작은 이름표(18px)의 극단적 크기 대비, 그림자·장식 배제.
   - 가져오지 않은 것: 원문 글, 그림, 코드.

3. **`govuk-frontend-table`** (GOV.UK Frontend Table Component, `https://github.com/alphagov/govuk-frontend`, MIT)
   - 가져온 것: 고정폭 숫자(`font-variant-numeric: tabular-nums`), 숫자 열 오른쪽 맞춤, 세로 괘선 없는 1px 가로줄과 2~3px 굵은 머리·요약선(3장 예측 장부, 6장 표결 표, 2장 세부 내역 판).
   - 가져오지 않은 것: 반응형 표 변형, SCSS/Nunjucks 코드.

4. **`new-pedestrian-sim-ui`** (`library/deep/new-pedestrian-sim-ui.md` — JuPedSim LGPLv3 / The Nature of Code CC BY-NC·SA / Parable of the Polygons Public Domain 요약 카드, 코드 미복사)
   - 가져온 것: 정적 HTML·SVG 틀과 동적 2D Canvas(점 300개)의 층 분리, `PH.dpr(2)` 상한, 색·모양별 단일 경로 일괄 그리기(`beginPath` 한 번에 모아 `fill`/`stroke`), 그림자·블러·잔상 배제, 초기 로드 시 `PH.loop`를 기다리지 않고 직접 `drawCanvas()`를 불러 정지 그림을 보장하는 방식.
   - 가져오지 않은 것: 물리 충돌·보행자 역학 계산(좌표는 설계서 2.3·3.3의 결정적 식으로 계산).

## 옮겨 쓴 외부 코드

없음. 모든 HTML·CSS·JavaScript는 이 덱의 설계서(`brief.md`)와 `plan/deck-rules.md`에 따라 새로 작성했습니다.
