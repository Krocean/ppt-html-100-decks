# 참고한 자료와 라이선스 (`NOTICE.md`)

이 덱(041)의 모든 HTML·CSS·JavaScript 코드는 외부 라이브러리를 옮겨 쓰지 않고 새로 작성했다. 아래 도서관 항목에서 배치 원칙과 상호작용 구조, 움직임 수치만 참고했다.

| 도서관 id | 출처 · 라이선스 | 가져온 것 | 가져오지 않은 것 |
|---|---|---|---|
| `wiki-broadsheet-frontpage` | Wikipedia (Broadsheet / Nameplate / Above the fold) · CC BY-SA 4.0 | 최상단 제호 띠(nameplate), 상단 머리기사, 얇은 세로 단 구분선과 굵은 가로 괘선으로 짠 신문 1면 구조 | 세로 대판 인쇄 규격, 실제 신문사 제호 삽화와 원문 |
| `guardian-source-csnx` | The Guardian `@guardian/source` · Apache-2.0 | 헤드라인의 조밀한 행간(`1.15~1.2`)과 본문 행간(`1.45~1.55`) 대비, `2px`/`3px` 굵은 괘선 위계 | Guardian 전용 서체, TypeScript/React 컴포넌트 코드 |
| `you-draw-it` | EE2dev/you-draw-it · BSD-3-Clause | 청중이 예측 선을 먼저 그린 뒤 '공개'로 실제 선을 겹쳐 열고 두 선 사이의 빈틈과 평균 오차를 계산해 보여 주는 구조 | `d3.v5` 라이브러리, W4 `clip-path` 폭 전환 애니메이션, 4초 무한 파동(`moveWave`), 원본 코드 |
| `codrops-line-hover-styles` | Codrops LineHoverStyles · MIT | 인라인 SVG `pathLength="1"` + `stroke-dasharray: 1; stroke-dashoffset: 1 → 0` 의 1회 선 그리기 기법 | 호버 전용 CSS, Typekit 외부 웹폰트, 원본 코드 |

- 글꼴: 스킬에 내장된 `Noto Serif KR`(600·700)과 `Noto Sans KR`(400·700), 폴백 `Malgun Gothic` 만 사용했다.
- 내용: 한빛대학교, 3조 조원·교수 이름, 212명 설문 수치는 모두 수업 발표 예시를 위해 지어낸 자료이며 1장과 6장에 이를 밝혔다.
