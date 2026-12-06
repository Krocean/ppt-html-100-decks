# 참고한 레퍼런스와 라이선스 고지 (`NOTICE.md`)

이 덱(012: 분기 사업 리뷰)의 HTML·CSS·JavaScript 코드는 외부 라이브러리를 복사하지 않고 전부 새로 작성했다. 아래 도서관 항목에서 조판 규칙·배치 방식·움직임 원리만 참고했다.

| 도서관 id | 출처·저장소 | 라이선스 | 참고한 것 | 가져오지 않은 것 |
|---|---|---|---|---|
| `govuk-frontend-table` | `github.com/alphagov/govuk-frontend` | MIT (문서 OGL v3.0) | 세로 괘선 없는 1px 가로 괘선, 3px 합계 바닥선, 숫자 열 우측 정렬 및 `tabular-nums` 규칙 | SCSS 원본 코드, GOV.UK 전용 글꼴·색상 |
| `dart-fss-financial-statement` | `dart.fss.or.kr` | 모든 권리 보유 | 상단 테두리 없는 문서 메타 띠, 우상단 `(단위: 억 원, %)` 표기, 하단 주석 위치 규칙 | 실제 상장사 공시 데이터·문구·HTML/CSS |
| `ft-chart-doctor` | `github.com/Financial-Times/chart-doctor` | MIT (콘텐츠 권리 보유) | 양·음수 누적의 Waterfall 차트, 크기 비교 막대의 0-기준선, 경계 임계 점선 원칙 | FT 포스터 이미지·문구·서체 |
| `dcjs-nasdaq-dashboard` | `github.com/dc-js/dc.js` | Apache-2.0 | 한 차트 조각 클릭 시 연결 KPI·차트·순위표가 동시에 재계산되는 크로스필터 구조 | dc.js·d3·crossfilter 라이브러리 코드 |
| `aerotwist-flip-animations` (`library\deep\flip.md`) | `aerotwist.com/blog/flip-your-animations/` | 본문 CC BY 3.0 / 코드 Apache-2.0 | 고정 높이 행의 `transform: translateY`만으로 레이아웃 재계산 없이 순위를 교체하는 FLIP 원리 | 원문 코드 샘플 |
| `idyll-reactive-document` | `github.com/idyll-lang/idyll` | MIT | 슬라이더·단추 입력에 표와 합계·차트가 즉시 반응해 재계산되는 구조 | React·Idyll 런타임 코드 |

- 글꼴: `Noto Sans KR`(스킬 내장 글꼴), 폴백 `Malgun Gothic`. 외부 CDN·인터넷 자원 없음.
- 모든 회사명(주식회사 맑은기술, 한빛의료원), 인물명, 수치는 지어낸 예시이다.
