# NOTICE — 덱 068 (40분 뒤, 이 칠판에는 한 글자도 안 남습니다)

외부 라이브러리 코드나 타인의 이미지·글꼴·문구를 옮겨 넣지 않고, 아래 도서관 항목에서 디자인 원리·수치·구조만 참고해 전부 새로 작성했다.

| 도서관 id | 출처 / 라이선스 | 가져온 것 (원리·수치) | 가져오지 않은 것 |
|---|---|---|---|
| `wiki-blackboard` | Wikipedia Blackboard / CC BY-SA 4.0 | 무광 암녹색 법랑 칠판 바탕, 세로 분할 격자, 하단 분필 받침대(chalk tray), 탄산칼슘 흰 분필과 석고 색분필(노랑·분홍·하늘) 대비 구조 | 위키 본문·사진 |
| `roughjs` (`library\deep\roughjs.md`) | Rough.js (Preet Shihn) / MIT | 직선·타원의 이중 획(`±1~2px` 어긋남)과 미세 `bowing` 휨 기하 원리 | 라이브러리 코드 전체(런타임 캔버스 대신 고정 인라인 소형 SVG 경로로 직접 작성) |
| `rough-notation` (`library\deep\rough-notation.md`) | Rough Notation (Preet Shihn) / MIT | 대상 요소 옆 소형 SVG 배치, 2획 왕복 `stroke-dashoffset` 1회 그리기(`360ms ease-out`), 선 굵기 `2.4px` | 라이브러리 코드 전체 |
| `codrops-block-revealers` | Codrops BlockRevealers / 저장소 고유 문구 | `transform-origin` 좌→우 전환 + `scaleX(0→1→0)` 단색 가림막 스와이프 기법(`W0`, `260ms`) | 원본 JS/CSS 코드, 데모 이미지·아이콘 |
