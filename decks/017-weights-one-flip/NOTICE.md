# NOTICE — 덱 017 참고 자료 및 라이선스

이 덱의 모든 HTML, CSS, JavaScript 코드는 직접 작성했으며, 외부 코드나 라이브러리를 복사하거나 포함하지 않았습니다(키트 `kit\` 는 `ppt-html` 스킬의 내장 파일).

## 참고한 도서관 항목 (기법과 원칙만 참고)

1. **`flip`** (`aerotwist-flip-animations`, Paul Lewis, CC BY 3.0 / 코드 Apache-2.0, `library\deep\flip.md`)
   - **가져온 것**: 레이아웃 속성(`top` · `left` · `width`) 대신 합성기 전용 속성(`transform: translateY`, `transform: scaleX`, `transform: translateX`)만 움직이는 원리, `300ms cubic-bezier(0, 0, .32, 1)` 감속 곡선, `html.ph-lite` 정지 상태 안전성.
   - **가져오지 않은 것**: `getBoundingClientRect` 실시간 역보정 루프(1280 × 720 고정 창이므로 순위 좌표와 눈금 좌표를 바로 계산) 및 원문 코드.

2. **`diff2html-side-by-side`** (`rtfpessoa/diff2html`, MIT, `library\deep\diff2html-side-by-side.md`)
   - **가져온 것**: 3장 세 안 비교표와 8장 임원 기록표에서 기준/항목 열을 한 번만 두고 값 열을 같은 행에 나란히 배치하는 구조, DOM 재생성 대신 기존 행에 상태 클래스만 토글하는 패턴, 핵심 차이(가장 나음 / 뒤집힘)에만 색·밑줄 강조를 집중하는 원칙.
   - **가져오지 않은 것**: Hogan.js 템플릿, 좌우 분리 스크롤 패널, 원문 코드.

3. **`swiss-designsystem`** (MIT) · **`smashing-swiss-style`** (라이선스 없음 → 원리만 참고)
   - **가져온 것**: 12열 격자와 왼쪽 정렬, 무채색(`#FFFFFF` / `#111111` / `#555555` / `#767676`)에 단일 강조색(`#C81E0F`, 뒤집히는 곳 전용), 모서리 0 · 그림자 없음, 제목 위 작은 머리글(`.over`), 큰 숫자(40px/64px)와 작은 이름표(18px)의 대비, 굵기 400·700 두 단계.
   - **가져오지 않은 것**: 외부 코드·스타일시트 및 장식 요소.

4. **`worrydream-tangle`** · **`idyll-reactive-document`** (MIT)
   - **가져온 것**: 가중치 하나를 바꾸면 종합 점수 막대, 격차 문장, 뒤집힘 문턱, 보장 구역 핀, 꼬리표가 같은 프레임에서 모두 재계산되는 반응형 문서 구조.
   - **가져오지 않은 것**: 외부 라이브러리 및 원문 코드.
