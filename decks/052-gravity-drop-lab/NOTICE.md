# 참고한 도서관 항목과 출처 (`NOTICE.md`)

이 덱의 모든 HTML, CSS, JavaScript, SVG 도해, 문구는 새로 작성했다. 외부 라이브러리나 남의 코드를 그대로 복사해 넣은 부분은 없다.

| 도서관 id | 분류 · 라이선스 | 가져온 것(기법·규칙) | 가져오지 않은 것 |
|---|---|---|---|
| `khan-wonder-blocks` | D30 · MIT (`Khan/wonder-blocks`) | 의미 상태별 연한 바탕 + 왼쪽 굵은 강조 띠(`border-left: 5px`), 상단 정렬 배지, 산세리프 위계 구조 | React 컴포넌트, `@phosphor-icons`, CSS 모듈 파일 일체 |
| `openstax-calculus-textbook` | D30 · CC BY-NC-SA 4.0 (Rice University) | 맨 위 단원 띠, 탐구 번호 머리말, 본문과 분리된 조건·정리 상자, 쪽 번호 표기 방식 | 본문 텍스트, 영문 수식 도판, 상표 및 인용 문구 |
| `you-draw-it` | H23 · BSD-3-Clause (`EE2dev/you-draw-it`) | 청중이 예측을 먼저 잠근 뒤 실제 결과를 여는 참여 리듬 | D3 라이브러리, SVG `clip-path` 전환 및 무한 파동 애니메이션(W4) |
| `codrops-line-hover-styles` | M06 · MIT (`codrops/LineHoverStyles`) | 인라인 SVG `pathLength="1"` 과 `stroke-dashoffset` 1회 재생 선 그리기 기법 | 데모 CSS/HTML, Typekit 웹폰트 |
| `matter-js` | H08 · MIT (`liabru/matter-js`) | 2D 물리 시뮬레이션 루프 구조 및 캔버스 `devicePixelRatio` 무제한 곱셈(W1) 회피 교훈(`PH.dpr(2)` 적용) | Matter.js 물리 엔진 코드 |

- 글꼴: 스킬에 내장되는 `Noto Sans KR` 과 Windows 기본 `Malgun Gothic` 만 사용. 인터넷 주소(CDN) 미사용.
- 내용: 은하수고등학교, 이서윤 교사, 1~6반 학생 수와 1·2반 기록은 지어낸 예시이며, 물리 계산은 공기 저항을 무시한 고전 역학 교과서 모형이다.
