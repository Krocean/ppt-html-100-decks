# 참고한 도서관 항목 및 라이선스 고지 (덱 024)

외부 라이브러리나 남의 코드를 그대로 복사해 넣지 않고, 도서관 항목에서 **배치 구조·시각 기법·상호작용 원리**만 참고해 바닐라 HTML/CSS/SVG/JS로 새로 구현했습니다.

| 도서관 항목 id | 라이선스 | 가져온 것 (원리·기법) | 가져오지 않은 것 |
|---|---|---|---|
| `d3-tube-map` | BSD-3-Clause | 격자 기반 SVG 노선도, 굵은 노선 경로(8~10px), 환승역·종점 이중 링, 법선 방향 라벨 오프셋으로 겹침 회피 | D3 라이브러리, 런던 지하철 데이터 및 코드 |
| `sbb-digital-design-system` | 저장소 고유 문구 | 철도 역 사인의 명확한 정보 구획(노선 띠·역 번호 배지·고정폭 시간표), 무장애 고대비 원칙, 5장 역 시계 모티프 | SBB 공식 픽토그램, SBB 시계 그래픽, 로고 및 상표 |
| `socialsecurity-benefits` | MIT | 서버 없이 브라우저 안에서 입력 숫자를 공식에 대입해 그래프 위 개인 위치를 즉시 찍고 계산 과정을 공개하는 구조 | React·D3 코드, 미국 연금 데이터·문구 |
| `gapminder-vizabi-timeslider` | BSD-3-Clause | 시간 막대를 끌거나 클릭하면 화면 전체 지표가 해당 시점으로 동기화되는 탐색 구조(2장) | Vizabi·D3 코드 및 데이터 |
| `codrops-line-hover-styles` | MIT | SVG `pathLength="1"` + `stroke-dasharray: 1` + `stroke-dashoffset: 1 → 0` 1회 선 그리기 기법(7장 앞길 강조선) | 원본 CSS·HTML 파일 및 외부 웹폰트 |
