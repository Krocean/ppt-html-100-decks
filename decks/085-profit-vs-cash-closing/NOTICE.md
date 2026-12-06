# 참고 자료 및 라이선스 고지 (덱 085)

이 덱의 모든 HTML·CSS·JavaScript 코드는 외부 코드를 복사하지 않고 새로 작성했다. 아래 도서관 항목에서 조판·시각화·상호작용의 **규칙과 구조만** 참고했다.

| 도서관 id | 출처·라이선스 | 가져온 것 | 가져오지 않은 것 |
|---|---|---|---|
| `dart-fss-financial-statement` | 금융감독원 전자공시시스템(모든 권리 보유) | 상단 `(단위: 천 원)` 표기, 고정 폭 열, 숫자 우측 정렬, 천 단위 쉼표, 음수 괄호 표기 `(50,000)`, 청회색 머리글 띠 | 실제 상장법인 공시 수치·문구·원본 HTML/CSS |
| `govuk-frontend-table` | GOV.UK Frontend (MIT) | `font-variant-numeric: tabular-nums`, 세로 괘선 없는 1px 가로 행 구분선, 합계 줄의 굵은 상·하단 괘선 규칙 | 원본 SCSS 코드·GOV.UK 상표·영문 문구 |
| `ft-chart-doctor` | Financial Times Visual Vocabulary (코드 MIT / 콘텐츠 권리보유) | 음수 구성요소가 섞인 부분-전체 누적에 Waterfall(계단) 차트 채택, 0 기준선 시작, 양수/음수 색상 분리 | FT 포스터 이미지·문구 |
| `dcjs-nasdaq-dashboard` | dc.js (Apache-2.0) | 필터·항목 클릭 시 연관 표·합계·상세 판이 즉시 함께 갱신되는 연동 탐색 구조 | d3·crossfilter·dc.js 라이브러리 및 주식 데모 코드 |

- 글꼴: PC 내장 `"Noto Sans KR"`, `"Malgun Gothic"` (인터넷 글꼴·CDN 미사용).
- 회사·인물·거래처·금액·세율 가정은 결산 설명을 위해 지어낸 예시이며, 실존 회사·인물·상표를 사용하지 않았다.
