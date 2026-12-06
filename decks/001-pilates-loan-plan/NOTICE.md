# 참고한 도서관 항목과 라이선스 (`NOTICE.md`)

이 덱(001: 필라테스 스튜디오 '숨결' 2호점 여신 심사 사업계획서)은 외부 라이브러리 코드를 복사하거나 포함하지 않고, 순수 HTML·CSS·바닐라 JS와 스킬 키트(`kit/`)만으로 직접 작성했다. 아래 도서관 항목에서는 **조판 규칙과 상호작용 구조만** 참고했다.

| 도서관 id | 출처·라이선스 | 가져온 것 (규칙·구조) | 가져오지 않은 것 |
|---|---|---|---|
| `govuk-frontend-table` | GOV.UK Frontend (`alphagov/govuk-frontend`, MIT) | 세로 괘선 없는 `border-collapse: collapse`, `1px` 가로 괘선, 합계 바닥행 `3px` 굵은 선, 숫자 열 우측 정렬 및 `font-variant-numeric: tabular-nums` 조판 규칙 | SCSS 원본 코드, GOV.UK 글꼴·색상·기관 표장 |
| `dart-fss-financial-statement` | 금융감독원 전자공시시스템 (`dart.fss.or.kr`, 모든 권리 보유) | 표 우상단 `(단위 : 만 원)` 표기, 손실·음수의 괄호 표기 `(276)` 관례 | HTML/CSS 코드, 공시 서식 문구, 실존 기업 수치 |
| `ft-chart-doctor` | Financial Times Visual Vocabulary (`Financial-Times/chart-doctor`, 소프트웨어 MIT / 본문 All Rights Reserved) | 0 기준선 중심 `surplus/deficit filled line`(0 아래 적자 영역 채움), 막대 0 기준선 시작 원칙, 금액 막대 + 비율 선 이중 차트 분류 원칙 | 포스터 그림, FT 브랜딩·색상·문구 |
| `idyll-reactive-document` | Idyll (`idyll-lang/idyll`, MIT) | 입력 변수 변경 시 단일 모델 계산 함수가 의존하는 KPI·표·SVG 차트를 한꺼번에 갱신하는 반응형 문서 구조 | React·Victory·런타임 코드 전체 |

## 지어낸 사례 고지

이 덱의 상호('숨결' 청솔점·다온역점), 인물(서지윤·박소연), 금융기관(마루은행·다온지역 신용보증재단), 상권 단지·경쟁 스튜디오, 모든 금액·실적 수치는 여신 심사 시연용으로 지어낸 예시이며 1장과 9장 바닥에 이를 밝혔다.
