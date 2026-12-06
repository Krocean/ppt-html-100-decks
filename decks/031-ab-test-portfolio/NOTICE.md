# NOTICE — 덱 031 참고 자료와 라이선스

이 덱의 모든 HTML·CSS·JavaScript 코드와 문구, SVG 차트는 직접 새로 작성했습니다. 외부 라이브러리 코드나 이미지, 상표, 글꼴 파일은 복사하지 않았습니다.

## 도서관 레퍼런스 (`<root>\library\catalog.md`)

1. **`magicui-bento-grid`** (D27 벤토 격자 · MIT License)
   - 가져온 것: 다단 비대칭 벤토 격자, 16px 균일 간격, 18~20px 둥근 모서리, 1px hairline 경계, 카드당 단일 기능 배치 원칙.
   - 가져오지 않은 것: 원본 TSX/Tailwind 코드, 80px inset 그림자, `transition: all`(4K 성능 기준에 맞춰 평면 면 + `transform`/`opacity` 전환으로 대체).

2. **`you-draw-it`** (H23 먼저 걸고 같이 연다 · BSD-3-Clause)
   - 가져온 것: 예측을 먼저 잠근 뒤 가려 둔 실제 데이터를 그 위에 열고 점수를 즉시 산출하는 상호작용 순서.
   - 가져오지 않은 것: D3 코드, SVG `clip-path` 폭 애니메이션 및 4초 무한 파동(4K 성능을 위해 `scaleX` 1회 전환으로 대체).

3. **`codrops-block-revealers`** (M04 가림막 드러내기 · 저장소 고유 문구)
   - 가져온 것: 단색 막대가 결과 영역을 한 번 스쳐 지나가며 드러내는 연출 원리와 420ms 리듬(기법만 참고해 CSS `@keyframes` 로 새로 구현).
   - 가져오지 않은 것: 원본 JS/CSS 코드, anime.js, 사진·아이콘.

4. **`diff2html-side-by-side`** (H22 나란히 놓기 · MIT License)
   - 가져온 것: 동일 폭 좌우 2열 정렬과 변경된 핵심 구절만 색 띠로 짚어 주는 비교 구조.
   - 가져오지 않은 것: 원본 TS/Hogan 코드 및 diff 파서.

## 글꼴 및 예시 고지

- 글꼴: PC 내장 `"Noto Sans KR"`, `"Malgun Gothic", sans-serif` (인터넷 주소·CDN 없음).
- 내용: 회사('꼬리별 간식', '담아살림'), 인물('한도윤'), 연락처(`doyun.han@example.kr`), 모든 실험 수치는 지어낸 예시이며 1장과 6장 하단에 밝혔습니다.
