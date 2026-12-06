# 참고 자료 및 라이선스 고지 (덱 073)

**옮긴 코드 없음.** 아래 도서관 항목에서 구조·시각 배치·상호작용 규칙만 참고해 처음부터 작성했다.

| 도서관 id | 출처 및 권리 | 가져온 것 | 가져오지 않은 것 |
|---|---|---|---|
| `grafana-dashboards` (D06) | Grafana Dashboard Best Practices — All rights reserved (Copyright 2026 Grafana Labs). `library/catalog.md` 요약 참고 | 지표 배치 순서(사용자 영향 지표인 로그인 성공률을 왼쪽 첫 타일에 두고 원인 후보 지표를 그 옆에 배치), 색을 임계치 상태(`good`/`warn`/`bad`)에만 사용, 타일 구성(이름 + 현재 값 + 기준선 + 단일 스파크라인), 비율 `%` 표기 | 기간 선택기, 범례, 호버 툴팁, 다중 시계열, 탐색용 필터 및 드릴다운 |
| `carbon-dashboards` (D06) | Dashboards \| Carbon Design System — All rights reserved (Copyright 2026 IBM). `library/catalog.md` 요약 참고 | 발표용 대시보드가 정해진 물음 하나에 답하도록 영역을 고정, F자 읽기 흐름(왼쪽 위 핵심 지표 → 왼쪽 열 증거 띠 → 오른쪽 열 물음·선택 → 아래 시간 줄), 상태 색의 일관성 | 탄소 디자인 시스템의 CSS·컴포넌트·아이콘 세트, 다중 카드 탐색 위젯 |
| `gapminder-vizabi-timeslider` (H07) | Gapminder Vizabi v0.44.2 — BSD-3-Clause (`https://github.com/Gapminder/vizabi`). `library/deep/gapminder-vizabi-timeslider.md` 참고 | 단일 시간 상태(`S.t`)에 모든 뷰(타일·로그·채널·오른쪽 판)를 동기화하는 구조, 포인터 좌표를 축 범위와 앞선(`IR.frontier`)으로 자르기, 분이 바뀔 때만 화면 갱신, 놓을 때(`pointerup`/`pointercancel`) 확정 및 보관 | D3 의존성, 자동 재생·일시정지 단추, 속도 조절 UI, 호버 미리보기 |
| `redblob-astar` (H12) | Red Blob Games — Apache-2.0 (`brief.md` 5절 참고) | 화면 전체를 단계 인덱스(`t`) 하나의 순수 함수로 표현하고 앞뒤 단추(`−1분`, `+1분`)로 자유롭게 되감는 구조 | 알고리즘 탐색 코드, 격자 시각화 |
