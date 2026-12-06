# 참고한 도서관 항목 및 라이선스 고지 (덱 051)

이 덱의 모든 HTML·CSS·JavaScript 코드와 인라인 SVG, 문구는 새로 작성했다. 외부 라이브러리 파일이나 남의 코드·그림·글꼴을 옮겨 넣지 않았으며, 아래 도서관 항목에서 원리와 수치만 참고했다.

| 도서관 id | 출처 / 라이선스 | 가져온 것 (원리·수치) | 가져오지 않은 것 |
|---|---|---|---|
| `wiki-blackboard` | Wikipedia "Blackboard" / CC BY-SA 4.0 | 무광 암색 칠판 바탕, 하단 나무 분필 받침대(chalk tray), 탄산칼슘 흰 분필과 색분필의 역할 구분 | 원문 문구·사진 |
| `roughjs` | Preet Shihn, Rough.js (`library\deep\roughjs.md`) / MIT | 직선·타원의 이중 덧긋기(1획 ±2px·2획 ±1px 어긋남)와 긴 선 거칠기 감쇠 원리 | 라이브러리 파일 및 런타임 난수 코드 |
| `rough-notation` | Preet Shihn, Rough Notation (`library\deep\rough-notation.md`) / MIT | 요소에 붙이는 소형 SVG 밑줄·동그라미와 `stroke-dashoffset` 1회 그리기(`520ms ease-out`) 원리 | 라이브러리 파일 및 형광펜 구현 코드 |
| `aerotwist-flip-animations` | Paul Lewis, "FLIP Your Animations" (`library\deep\flip.md`) / CC BY 3.0·Apache-2.0 | 배치 속성(`height`·`top`) 대신 미리 계산한 좌표로 `transform: translateY()` 만 전환하는 기법(`360ms cubic-bezier(.2,.8,.2,1)`) | 원문 예제 코드 |
| `desandro-3dtransforms` | David DeSandro, "Intro to CSS 3D transforms" / MIT | `perspective: 1000px`, `transform-style: preserve-3d`, `backface-visibility: hidden`, `rotateY(180deg)` CSS 3D 카드 뒤집기 패턴 | 원문 스타일시트·예제 파일 |
