# 참고한 도서관 항목과 라이선스 (`NOTICE.md`)

이 덱의 코드는 외부 저장소에서 복사하지 않고 직접 작성했다. 아래 도서관 항목의 기법과 수치만 참고했다.

1. **`codrops-scattered-polaroids-gallery`** (`library\deep\codrops-scattered-polaroids-gallery.md`)
   - 라이선스: 저장소 고유 문구(Codrops README), `js/photostack.js` MIT, 데모 사진 CC BY 2.0
   - 가져온 것: 종이 조각의 고정 미세 기울기(−2° ~ +1.5°), 번짐 없는 얇은 그림자(`3px 4px 0 #1F4238`), 3D 뒤집기 수치(`perspective: 1600px`, `preserve-3d`, `backface-visibility: hidden`, 600ms `ease-in-out`).
   - 가져오지 않은 것: 원본 코드, 데모 사진, 문구, 무작위 ±35° 산개 배치.

2. **`codrops-little-fragments`** (`library\catalog.md` D34)
   - 라이선스: 저장소 고유 문구(Codrops README), `js/main.js` MIT, 사진 Unsplash(CC0)
   - 가져온 것: 종이 조각을 어긋나게 겹치는 콜라주 배치 감각(카드 묶음·종이 조각 층).
   - 가져오지 않은 것: 원본 코드, 사진, 마우스 시차, 다수 `clip-path` 애니메이션.

3. **`tate-collage`** (`library\catalog.md` D34)
   - 라이선스: 모든 권리 보유(© The Board of Trustees of the Tate Gallery, 2026)
   - 가져온 것: 콜라주 원리만(오린 가장자리, 층이 쌓이는 차례, 붙인 자국인 노란 테이프 표현).
   - 가져오지 않은 것: 글, 작품 이미지 일체.

4. **`redprinting-print-guide`** (`library\catalog.md` D25)
   - 라이선스: 별도 표기 없음(공개 인쇄 제작 가이드)
   - 가져온 것: 인쇄물 표시 감각(5장 큰 카드 앞면 네 모서리의 재단선 표시).
   - 가져오지 않은 것: 문서 문구, 가이드 그림.

5. **`desandro-3dtransforms`** (`library\catalog.md` M09, https://github.com/desandro/3dtransforms)
   - 라이선스: 예제 코드 MIT / 설명 글 CC BY 4.0
   - 가져온 것: 순수 CSS 카드 뒤집기 3단 구조(원근 장면 `#big` > `preserve-3d` `.flipper` > `backface-visibility: hidden` `.front`/`.back`과 `rotateY(180deg)`). 코드는 직접 작성했다.
   - 가져오지 않은 것: 6면 큐브·캐러셀·원본 스타일시트.

6. **`chrome-view-transitions`** (`library\catalog.md` M10, https://github.com/bramus/view-transitions-demos)
   - 라이선스: Apache-2.0
   - 가져온 것: `document.startViewTransition`과 단일 `view-transition-name: piece`로 칩 그림을 큰 카드 층으로 잇는 구조, `::view-transition-old/new(root)` 정지 기법. 코드는 직접 작성했다.
   - 가져오지 않은 것: 원형 클립·비디오 줌·원본 데모 파일.
