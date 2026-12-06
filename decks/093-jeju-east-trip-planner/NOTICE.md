# 참고한 도서관 항목과 저작권 고지 (덱 093)

이 덱의 코드는 전부 새로 작성했으며 외부 라이브러리나 타인의 코드를 복사해 넣지 않았다.

| 도서관 id | 분류 · 라이선스 | 가져온 것 (기법·규칙·수치) | 가져오지 않은 것 |
|---|---|---|---|
| `openstreetmap-carto` | D19 · CC0-1.0 | 수계·육지·중산간 고지대의 저채도 명도 분리 색 체계, 가는 경계선(0.5~1.5px)으로 위쪽 핀·경로의 대비를 확보하는 밀도 규칙 | 타일 서버, CartoCSS 스타일시트 원본, 지도 타일 그림 |
| `swisstopo-national-maps` | D19 · 저장소 고유 문구(OGD) | 등고선 층위 표현, 도엽 코드(`SHEET NN/06`), 나침반 `N`·축척 막대·범례 정렬 규칙 | 실측 지형 데이터, 산악 암벽 해칭, 공식 지도 이미지 |
| `codrops-drag-drop-interactions` | H16 · 저장소 고유 문구 | 드래그 시작 시 드롭 가능 구역을 테두리로 강조하고 놓는 순간 상태를 즉시 갱신하는 조작 구조 | 원본 JS/CSS 코드, Draggabilly 라이브러리, 무거운 `left/top` 갱신과 `transition: all` (대신 포인터 이벤트 + `transform: translate3d` 와 클릭 배정으로 새로 구현) |
| `codrops-line-hover-styles` | M06 · MIT | 인라인 SVG `<path pathLength="1">` 의 `stroke-dashoffset: 1 → 0` 1회 그리기 기법(420ms, `cubic-bezier(.2,.7,.2,1)`) | 원본 코드 및 외부 웹폰트 |
| `codrops-interactive-3d-mall-map` | H15 · 저장소 고유 문구 (`library\deep\`) | 공통 식별자(`data-spot`)로 목록·지도 핀·상세 패널을 한 경로로 동기화하고, 사전 렌더된 DOM의 클래스만 전환하는 구조 | 원본 코드, 3D 원근(`perspective`, `rotateX/Z`), List.js |
