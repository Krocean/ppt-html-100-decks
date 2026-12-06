# NOTICE (Deck 006: 오른쪽 위에 우리가 없는 경쟁사 지도)

이 덱의 모든 코드·SVG·자료는 새로 작성했으며, 외부 코드나 그림·글꼴 파일을 복사·재배포하지 않았다. 아래 도서관 항목에서 시각 규칙·상호작용 구조·움직임 수치만 참고했다.

| 도서관 항목 id | 라이선스 | 가져온 것 | 가져오지 않은 것 |
|---|---|---|---|
| `openstreetmap-carto` | CC0-1.0 | Lch 지각 균일 토지피복 색채 대비 감각(연녹색 우세 구역 `#E4EFE1`, 연적토 열세 구역 `#F5E5DF`), 가는 경계선 규칙 | 타일 서버, CartoCSS 코드, 줌 단계 패턴, 지도 데이터 |
| `swisstopo-national-maps` | 저장소 고유 문구(OGD) | 국가 지형도의 도엽 머리 표기(`SHEET 0N/06`), 방위표, 등고선 층위와 봉우리 이름표 질서 | 스위스 지형도 원본 그림, 암벽 해칭, 축척 기호집 |
| `codrops-drag-drop-interactions` | 저장소 고유 문구 | 항목을 집어 들 때 드롭 영역(`.is-drop`)이 밝아지고 놓을 때 상태를 갱신하는 조작 감각 | 원본 JS/CSS 코드, Draggabilly, `left/top` 갱신과 `transition: all` (바닐라 Pointer Events + `transform: translate3d` + 클릭 대체로 새로 작성) |
| `aerotwist-flip-animations` (`deep/flip.md`) | Apache-2.0 (코드) / CC BY 3.0 (글) | 레이아웃 재계산 없이 고정 기준점에서 `transform: translate3d(x, y, 0)` 만 교체하는 이동 원리 | 원본 코드 |
| `chrome-view-transitions` | Apache-2.0 | `document.startViewTransition` 과 `view-transition-name` (`240ms ease-out`)을 이용한 카드 전환 패턴 | 원본 데모 코드 |
