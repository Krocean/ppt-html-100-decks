# NOTICE (덱 037 참고 자료 및 라이선스)

이 덱의 모든 HTML·CSS·JavaScript 코드와 문구, 공문서·전산 원장 데이터는 새로 작성했으며, 외부 코드·그림·글꼴 파일을 복사해 넣지 않았습니다. 도서관에서 규칙과 구조만 참고한 항목은 아래와 같습니다.

- **`govuk-frontend-table`** (`D04`, MIT, `https://github.com/alphagov/govuk-frontend`)
  - 가져온 것: `border-collapse: collapse`, 세로 괘선 없는 1px 가로 괘선, 숫자 열 우측 정렬 및 `font-variant-numeric: tabular-nums`, 합계 바닥행 상·하단 3px 굵은 괘선 규칙.
  - 가져오지 않은 것: 원본 SCSS 파일 및 GOV.UK 색상·문구·로고.
- **`dart-fss-financial-statement`** (`D04`, 모든 권리 보유)
  - 가져온 것: 상단 테두리 없는 메타 줄(기준일·단위 표기), `table-layout: fixed`, 항목 옆 주석 번호 연결 조판 구조.
  - 가져오지 않은 것: 공시 원문, CSS, 실존 법인 정보.
- **`dcjs-nasdaq-dashboard`** (`H09`, Apache-2.0)
  - 가져온 것: 단일 필터 상태 변경 시 표·목표별 합계·기준표가 즉시 연동 갱신되는 단방향 상태 구조.
  - 가져오지 않은 것: dc.js / d3 / crossfilter 라이브러리 코드.
- **`timmywil-panzoom`** (`H17`, MIT) & **`law-admin-doc-rules`** (`D09`, 모든 권리 보유)
  - 가져온 것: HTML 서류 원문을 가볍게 확대 확인하는 구조와 한국 공문서의 두문·본문·결문·`끝.`·붉은 직인·용지 규격 조판 규칙.
  - 가져오지 않은 것: panzoom 라이브러리 코드 및 실존 기관 명칭·서식 파일.
