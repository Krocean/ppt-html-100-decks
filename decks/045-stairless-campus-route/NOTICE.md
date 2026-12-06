# 참고한 도서관 항목과 라이선스 (`NOTICE.md`)

이 덱의 모든 HTML·CSS·JavaScript·SVG 코드는 새로 작성했다. 외부 라이브러리나 타인의 코드·아이콘·그림·문구를 복사해 넣지 않았다.

| 도서관 id | 분류 | 라이선스 | 가져온 것 (원리·수치) | 가져오지 않은 것 |
|---|---|---|---|---|
| `d3-tube-map` | D11 | BSD-3-Clause | 굵은 색 노선(6~8px), 흰 바탕·짙은 테두리 환승역 고리, 8방위 라벨 배치로 겹침 회피, 중단 역 취소선(`line-through`) | D3 라이브러리, 런던 지하철 데이터, 원본 소스 코드 |
| `sbb-digital-design-system` | D11 | 저장소 고유 문구 | 물리·디지털 역 안내판의 무장애 고대비 색상 체계, 비례 유지 기호 규칙, 층·지형 구분 | SBB 공식 픽토그램·로고·시간표 아이콘·시계 일체 |
| `codrops-line-hover-styles` | M06 | MIT | 인라인 SVG `pathLength="1"` + `stroke-dasharray: 1` + `stroke-dashoffset: 1 → 0` 1회 선 그리기 원리(550ms) | 외부 웹폰트, 호버 데모 코드 및 문구 |
| `redblob-astar` | H12 | Apache-2.0 | 출발·도착·장애물(승강기 중단) 변경 시 그래프 탐색을 즉시 재계산해 지도와 비용을 동시 갱신하는 상호작용 구조 | 2D 캔버스 렌더러, 원본 스크립트 및 설명 문구 |
| `codrops-interactive-3d-mall-map` (깊은 카드) | H15 | 저장소 고유 문구 / MIT | 지도 노드·통로·우측 패널이 같은 `data-*` 키로 동기화되고 사전 렌더된 DOM을 클래스로 전환하는 구조 | CSS 3D 원근 층, List.js·Modernizr, 원본 소스 코드 |
