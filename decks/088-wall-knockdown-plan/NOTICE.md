# NOTICE — 덱 088 (이 벽을 트면 얼마입니까: 눌러서 묻는 34평)

외부 코드를 복사·재배포하지 않았으며, 모든 HTML·CSS·SVG·JavaScript는 이 덱을 위해 새로 작성했다. 아래 도서관 항목에서 배치 구조·도면 관례·전환 원리만 참고했다.

1. **`wiki-engineering-drawing`** (Wikipedia *Engineering drawing*, CC BY-SA 4.0)
   - 가져온 것: 도면 테두리의 영숫자 구역 격자(`A~D`, `1~6`), 선 굵기 계층(외곽·내력벽 굵은 해치 실선, 비내력벽 이중선, 철거 흔적 점선, 치수 보조선과 치수선), ISO 7200 표제란(도면번호·축척 1:50·장 번호 01/07·작성자).
   - 가져오지 않은 것: 원문 글·삽화·백지 흑백 배색(어두운 청사진 팔레트로 재구성).
2. **`national-cad-standard`** (US National CAD Standard v7, All Rights Reserved)
   - 가져온 것: 시트 3영역 분할(도면 영역 · 명세 영역 · 표제란)과 건축 도면 번호 형식(`A-101`~`A-107`).
   - 가져오지 않은 것: 표준 원문·유료 기호집·상표.
3. **`codrops-interactive-3d-mall-map`** (`library/deep/codrops-interactive-3d-mall-map.md`, Codrops 고유 문구 — 구조만 참고)
   - 가져온 것: 평면도 SVG 요소와 측면 목록·패널이 공통 식별자(`data-w`)로 동기화되는 구조, 사전 렌더된 도면 위 상태 클래스 전환.
   - 가져오지 않은 것: 소스 코드 일체, 3D 원근 회전, 외부 라이브러리(List.js 등).
4. **`chrome-view-transitions`** (Chrome DevRel View Transitions Demos, Apache-2.0)
   - 가져온 것: `document.startViewTransition()` 으로 DOM 갱신을 감싸는 패턴과 경량 루트 크로스페이드(`240ms`, `PH.still()` 일 때는 동기 실행).
   - 가져오지 않은 것: 저장소 코드, 원형 `clip-path`·비디오 데모.
5. **`codrops-line-hover-styles`** (Codrops Line Hover Styles, MIT)
   - 가져온 것: 유한 시간 전환 원칙과 경량 SVG 선 계층.
   - 가져오지 않은 것: 호버 전용 장식, 외부 웹폰트.
