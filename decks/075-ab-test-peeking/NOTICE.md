# NOTICE — 덱 075 (A/B 테스트 결과)

외부 라이브러리·코드·글꼴·그림을 옮겨 쓰지 않고, 모든 HTML·CSS·JavaScript를 새로 작성했다. 참고한 도서관 항목과 가져온 기법·가져오지 않은 것은 아래와 같다.

| 도서관 id | 출처 · 라이선스 | 가져온 것 (기법·수치) | 가져오지 않은 것 |
|---|---|---|---|
| `brutalist-web-design` | Guidelines for Brutalist Web Design · CC BY-NC-SA 4.0 | 순백 바탕·왼쪽 정렬 검정 글자·불필요한 장식 배제·분명한 버튼 구분 원칙 | 원문 문구·코드·레이아웃 |
| `neobrutalism-components` | Neobrutalism Components · MIT | 순수 검정(`#000000`) 굵은 테두리(3px), 블러 없는 직각 하드 그림자(`4px 4px 0 #000`, W0), 고채도 강조 색 체계 | Tailwind 설정·컴포넌트 코드·픽셀 유틸리티 |
| `ncase-polygons` | Parable of the Polygons · 퍼블릭 도메인 | 규칙 스위치 하나만 바꾸어 같은 시뮬레이션 집계가 크게 바뀌는 플레이어블 구조 | 원작 코드·그래픽·도형 애니메이션(W1/W5 → `PH.dpr(2)`·`PH.loop` 단일 캔버스로 재구현) |
| `idyll-reactive-document` | Idyll · MIT | 슬라이더·버튼 입력이 연결된 수치·SVG 차트·설명을 동시에 재계산하는 반응형 구조 | React·Victory·런타임 번들 코드 |

- 글꼴: Windows / 스킬 내장 `Noto Sans KR` (500, 700, 900) + `Malgun Gothic` 폴백. 인터넷 자원 없음.
- 수치·회사명(`소담마켓`, `EXP-2026-114`): 전부 지어낸 예시이며 1장과 8장 하단에 밝혔다.
