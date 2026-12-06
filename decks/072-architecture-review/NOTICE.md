# 참고한 레퍼런스와 라이선스 고지 (`NOTICE.md`)

이 덱(`072-architecture-review`)은 외부 코드를 복사·포함하지 않고 모든 HTML·CSS·JavaScript를 새로 작성했다. 도서관(`library\catalog.md`)에서 구조와 상호작용 원리만 참고한 항목은 아래와 같다.

| 도서관 id | 출처 / 라이선스 | 가져온 것 (구조·기법·수치) | 가져오지 않은 것 |
|---|---|---|---|
| `rust-lang-rfcs` | Rust RFCs Template & Process (`Apache-2.0` / `MIT`) | 최상단 4칸 메타데이터 띠(`문서·작성·날짜·상태`), 동기→제안→단점(Drawbacks)→대안(Alternatives)→미해결 조건의 5장 문서 흐름 | 원문 텍스트, GitHub UI 마크업 |
| `adr-github-io` | Architectural Decision Records (`CC BY 4.0`) | 상태 배지(`검토 중`→`조건부 승인`), 선택 근거·트레이드오프·결과의 분리 기록 형식 | 원문 기사, Jekyll Chirpy 테마 코드·스타일 |
| `ncase-polygons` | Parable of the Polygons (`저장소 고유 문구` — 퍼블릭 도메인) | 규칙 변수(타임아웃·재시도·워커)를 바꿀 때마다 결과가 실시간 수치·시각으로 즉각 갱신되는 시뮬레이션 감각 | 2D 캔버스 매 프레임 재그리기 코드(`W1,W5`), 도형·문구 |
| `mdn-css-offset-path` | MDN CSS Examples (`CC0-1.0`) | 라이브러리 없이 작은 요소의 경로 이동을 `W0` 경량 기법으로 구현하는 원리 | 코드 스니펫 자체 (이 덱에서는 `PH.loop` 안 SVG `<circle>` `transform` 선분 보간으로 새로 작성) |

- PowerPoint 쇼 중 도형 생성(`pptHtml.addShapes` / `pptshapes`)은 `skill-docs\references\shapes.md` 5·7장을 따랐다.
- 글꼴은 PC 내장 기본 글꼴 `"Noto Sans KR", "Malgun Gothic", sans-serif` 만 사용했고 인터넷 자원(CDN·외부 이미지·웹폰트)은 일절 사용하지 않았다.
