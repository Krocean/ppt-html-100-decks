# 참고 자료와 라이선스 (`NOTICE.md`)

이 덱(`029-feed-17s-pitch`)의 모든 HTML, CSS, JavaScript, 인라인 SVG 그림, 브랜드·시안·게시물 문구는 새로 작성했다. 외부 코드나 자산(로고, 사진, 글꼴, 문구)을 복사하지 않았다.

## 참고한 도서관 항목 (`<root>\library\catalog.md`)

1. **`neobrutalism-components`** (D15 · MIT · Copyright (c) 2023 Samuel Breznjak · https://github.com/ekmas/neobrutalism-components)
   - 가져온 것: 순검정(`#0B0B0B`) 굵은 테두리(`3px`), 블러 0 직각 그림자(`4px 4px 0`, `8px 8px 0`), 고채도 원색 강조 대비, 굵은 산세리프 위계(`700`/`900` 대 `500`)라는 시각 체계 원칙.
   - 가져오지 않은 것: Tailwind CSS 코드, 원본 컴포넌트 파일, 파스텔 배경 색. 순수 CSS 변수(`--b-*`)로 새로 작성.
2. **`brutalist-web-design`** (D15 · CC BY-NC-SA 4.0 · David Copeland · https://brutalist-web.design/)
   - 가져온 것: 불필요한 장식 배제, 누를 수 있는 요소는 분명한 `<button>` 으로만 구성, 왼쪽 정렬 중심의 직선적 읽기 흐름 원칙.
   - 가져오지 않은 것: 원문 문구·자산·코드 일체.
3. **`diff2html-side-by-side`** (H22 · MIT · Copyright 2014-2016 Rodrigo Fernandes · https://github.com/rtfpessoa/diff2html)
   - 가져온 것: 두 대상을 좌우 동일 축·동일 높이로 나란히 놓고 변화량(`Δ`)만 색 블록으로 강조하는 병렬 비교 배치 원리.
   - 가져오지 않은 것: diff 파서·렌더러 코드와 템플릿.
4. **`codrops-scroll-loop-menu`** (M08 · MIT · https://github.com/codrops/ScrollLoopMenu)
   - 가져온 것: 외부 라이브러리 없이 세로 목록을 창 안에서 연속 이동시키는 구조 아이디어.
   - 가져오지 않은 것: 원본 코드 및 `scrollTop` 무한 루프 방식(4K 매끄러움과 1.7초 제어를 위해 화면 안 1~2개 요소만 `transform: translate3d` + `PH.loop` 로 새로 작성).
5. **`geon-dsxyliea`** (H26 · 라이선스 없음 · https://geon.github.io/programming/2016/03/03/dsxyliea)
   - 참고한 점: 최종 사용자의 조건을 말로 설명하지 않고 청중이 제한 시간 안에서 직접 겪게 하는 체험 구조 원리만 참고. 코드와 자산은 일체 가져오지 않음.
