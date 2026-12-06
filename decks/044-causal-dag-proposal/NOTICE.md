# 참고 자료 및 라이선스 고지 (`NOTICE.md`)

이 덱의 모든 HTML·CSS·JavaScript 코드는 새로 작성했으며, 외부 라이브러리 파일·이미지·글꼴·문구를 복사해 넣지 않았다. 아래 도서관 항목에서는 시각·상호작용 설계 원리와 수치만 참고했다.

1. **`excalidraw`** (D20, MIT License, `https://github.com/excalidraw/excalidraw`)
   - 가져온 것: 불투명 단색 채움 포스트잇, 폭의 약 4% 수준 미세 둥근 모서리(6px), 본체·테두리 색 동기화, 구역 틀과 결합 화살표 개념.
   - 가져오지 않은 것: React·HTML5 Canvas 렌더링 코드와 라이브러리 파일 일체.
2. **`nngroup-affinity-diagramming`** (D20, 모든 권리 보유, Nielsen Norman Group)
   - 가져온 것: 포스트잇 1장 = 변수 1개 원칙, 성격별 색상 코드화(교란=노랑, 매개=하늘, 충돌=분홍, 추가=보라), 구역 분리와 합의 표시 구조.
   - 가져오지 않은 것: 본문 문구 및 예시 이미지.
3. **`codrops-drag-drop-interactions`** (H16, 저장소 고유 문구, Codrops)
   - 가져온 것: 항목을 집어 들 때 드롭 구역 강조 테두리를 켜고 놓을 때 교차 판정으로 배치를 갱신하는 상호작용 흐름.
   - 가져오지 않은 것: Draggabilly 코드 및 `left/top`·`transition: all` 스타일(4K 성능을 위해 `pointer events` + `transform: translate3d()`로 새로 구현).
4. **`roughjs` · `rough-notation`** (깊은 카드 `library\deep\roughjs.md`, `library\deep\rough-notation.md`, MIT License)
   - 가져온 것: 1장 보드마커 손그림 2획 밑줄의 1~2px 어긋남 원리와 `stroke-linecap: round`, 1회 그리기 뒤 정지 방식.
   - 가져오지 않은 것: 라이브러리 파일 및 런타임 난수 생성 코드.
5. **`codrops-line-hover-styles`** (M06, MIT License)
   - 가져온 것: 인라인 SVG `<path pathLength="1">`의 `stroke-dasharray: 1`과 1회 `stroke-dashoffset` 그리기 기법(420ms `cubic-bezier(.2,.7,.2,1)`).
   - 가져오지 않은 것: 데모 코드 및 외부 웹폰트.
