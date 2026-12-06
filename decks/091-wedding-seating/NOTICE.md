# 출처 및 라이선스 고지 (`NOTICE.md`)

덱 091(「이름을 누르면 당신에게만 쓴 한 줄이 나옵니다」)은 **외부 라이브러리·코드·이미지·웹폰트를 일절 복사하거나 포함하지 않고** 순수 HTML·CSS·자바스크립트와 직접 그린 인라인 SVG만으로 제작했다. 슬라이드 실행 중 외부 네트워크 요청이 없다.

---

## 1. 디자인·인터랙션 참고 자료 (구조·원리만 참고, 코드·자산 미복사)

| 자료 | 주소 / 로컬 경로 | 확인한 라이선스 | 참고한 내용과 비고 |
|---|---|---|---|
| Codrops — Interactive 3D Mall Map | `https://github.com/codrops/Interactive3DMallMap` (`library/_src/h1/Interactive3DMallMap`) | `README.md` 11행 Codrops 고유 문구("Integrate or build upon it for free… Don't republish, redistribute or sell 'as-is'.") / `js/main.js` 5행 MIT | `data-*` 공통 키로 목록·지도·상세 3영역을 동기화하고 비선택 요소를 흐리는 CSS 상태 구조만 학습(`library/deep/codrops-interactive-3d-mall-map.md`). 3D·외부 라이브러리·코드 미복사 |
| Codrops — LineMaker | `https://github.com/codrops/LineMaker` (`library/_src/d091/LineMaker`) | `README.md` 15행 Codrops 고유 문구 / `js/main.js` 5행 MIT | `transform-origin` + `scaleY`로 직선을 1회 그리는 원리만 참고(`library/deep/codrops-line-maker.md`). anime.js·코드 미복사 |
| Codrops — Line Hover Styles for Links | `https://github.com/codrops/LineHoverStyles` (`library/catalog.md` M06) | MIT License (`LICENSE` 1행) | SVG `pathLength="1"` + `stroke-dashoffset` 1회 그리기 기법만 참고. 코드 미복사 |
| Codrops — Typography Motion Effect | `https://github.com/codrops/TypographyMotion` (`library/_src/d091/TypographyMotion`) | MIT License (`LICENSE` 1행) | 아래에서 올라오는 순차 등장 타이밍만 참고(`library/deep/codrops-typography-motion.md`). GSAP·Splitting.js·Typekit·코드 미복사 |
| Fonts In Use / 타이포그래피 서울 | 공개 웹 검색 요약 (`fontsinuse.com`, `typographyseoul.com`) | 참고 원칙만 정리 (사진·원문·폰트 미수집) | 청첩장·자리 카드의 중앙 축 정렬, 명조 위계, 여백, 1px 괘선 규칙 참고 |

---

## 2. 말투·호칭·혼례 관습 참고 자료 (형식·규칙만 참고, 문구 전부 새로 작성)

| 자료 | 출처·확인 주소 | 참고한 내용과 비고 |
|---|---|---|
| 국립국어원 「표준 언어 예절」(2011) · 온라인가나다 | `https://www.korean.go.kr/front/onlineQna/onlineQnaView.do?mn_id=216&qna_seq=337729&pageIndex=1&searchCondition=&searchKeyword=` | 친족·사회 호칭, 인명 뒤 `님`·`씨`·`선배님` 띄어쓰기, 편지 서명(`올림`·`드림`), 청첩장 기본 구성 참고 (`refs/voice.md`) |
| 「건전가정의례준칙」(대통령령, 국가법령정보센터) | `https://www.law.go.kr/%EB%B2%95%EB%A0%B9/%EA%B1%B4%EC%A0%84%EA%B0%80%EC%A0%95%EC%9D%98%EB%A1%80%EC%A4%80%EC%B9%99` (제8조 및 [별표 3]) | 혼례 식순의 관습적 명칭과 흐름만 확인 (`refs/facts.md`). 화면에 법령 문구 미표기 |
| 한국민족문화대백과사전 `혼례` | `https://encykorea.aks.ac.kr/Article/E0063893` | 근현대 혼례와 청첩장 구성 관습 확인 (`refs/facts.md`) |
| 초등·중등 국어과 편지 쓰기 구성 틀 | 공공 원문 단독 URL 직접 열람 막힘 (교육과정 일반 기준 요약 확인) | 4장 감사 편지의 6요소 차례 참고 (`refs/voice.md`, `refs/facts.md`) |

---

## 3. 서체 및 창작물 안내

- **서체**: ppt-html 스킬 내장·로컬 서체인 `Noto Serif KR`(400, 600, SIL Open Font License 1.1) 및 `Noto Sans KR`(400, 500, SIL Open Font License 1.1)을 빌드/검증 시 내장하며, 폴백으로 `Batang`, `Malgun Gothic`을 지정한다.
- **일러스트**: 상단 오른쪽 가지 SVG는 덱 091을 위해 직접 작성한 인라인 SVG이며, 외부 아이콘·사진·로고를 사용하지 않았다.
- **인물·장소·문구**: 신랑·신부, 양가 부모, 하객 64명, 식당(「모과나무 식탁」), 64개의 `how`·`line` 및 모든 화면 문구는 지어낸 예시이며 1장과 4장 하단에 이를 명시했다.
