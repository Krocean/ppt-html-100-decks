# 참고한 도서관 항목과 라이선스 (`NOTICE.md`)

이 덱의 모든 HTML·CSS·JavaScript 코드는 새로 작성했다. 외부 라이브러리나 코드를 그대로 복사하지 않았으며, 아래 도서관 항목에서 배치 규칙과 상호작용 구조만 참고했다.

| 도서관 id | 저장소 / 출처 | 라이선스 | 가져온 것 | 가져오지 않은 것 |
|---|---|---|---|---|
| `receiptline` | https://github.com/receiptline/receiptline | Apache-2.0 | 감열지 영수증의 좌(품목)·우(금액) 정렬, 점선·2px 실선·절취선 구분, 합계 줄 강조, 하단 장식 바코드 블록 구조 | SVG `feFlood`/`feComposite` 필터(W3), ESC/POS 프린터 변환 코드 |
| `govuk-frontend-table` | https://github.com/alphagov/govuk-frontend | MIT | `font-variant-numeric: tabular-nums` 고정폭 숫자, 숫자 열 우측 정렬, 1px 가로선 및 3px 합계 바닥선 조판 규칙 | GOV.UK 고유 브랜드 색·글꼴·SCSS 코드 |
| `idyll-reactive-document` | https://github.com/idyll-lang/idyll | MIT | 단일 변수(`baseMonth`) 변경 시 의존하는 모든 수치·카드·요약이 반응형으로 한꺼번에 재계산되는 단방향 데이터 흐름 | React/Victory 번들 및 런타임 코드 |
| `socialsecurity-benefits` | https://github.com/lewis500/socialsecurity | MIT | 서버 없이 브라우저 안에서 개인 조건(출석·회식·대회)으로 개인별 산출 내역을 단계별로 펼쳐 보여 주는 구조 | D3 번들 및 생애 소득 드래그 차트 코드 |

- 글꼴: Windows 내장 / 스킬 내장 `Noto Sans KR` (400, 500, 700) 및 대체 글꼴 `Malgun Gothic`. 인터넷 주소·CDN 자원을 쓰지 않았다.
- 모든 동호회 이름, 회원 22명 이름, 금액·출석 수치는 지어낸 예시다.
