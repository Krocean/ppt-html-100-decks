# 참고 자료 및 라이선스 고지 (`NOTICE.md`)

이 덱(`092`)에는 외부 라이브러리나 참고 저장소의 코드를 복사·포함하지 않았습니다(**코드는 옮기지 않음**). 모든 HTML·CSS·JS·SVG는 설계서에 따라 새로 작성했고, 아래 자료는 기법·수치·구조·문장 규칙 확인 용도로만 읽었습니다.

## 1. 디자인·기법 참고 (도서관 저장소·문서)

| 항목 | 출처 / 저장소 | 라이선스 | 사용 방식 |
|---|---|---|---|
| Scattered Polaroids Gallery (`codrops-scattered-polaroids-gallery`) | https://github.com/codrops/ScatteredPolaroidsGallery (`library/_src/d3/ScatteredPolaroidsGallery`, 심화 카드 `library/deep/codrops-scattered-polaroids-gallery.md`) | 저장소 고유 문구 (README: `© Codrops 2013`, 개인·상업 프로젝트 활용 허용, 원형 그대로 재배포·판매 금지; `js/photostack.js` 주석 MIT `Copyright 2014, Codrops`; 데모 사진 Riza Nugraha CC BY 2.0 미사용) | 인화지 테두리·기울기 비례와 수치만 참고. **코드는 옮기지 않음** |
| Line Hover Styles for Links (`codrops-line-hover-styles`) | https://github.com/codrops/LineHoverStyles | MIT License (`LICENSE`) | `pathLength="1"` + `stroke-dashoffset` 선 그리기 원리만 참고. **코드는 옮기지 않음** |
| LineMaker (심화 카드 `new-svg-line-draw.md`) | https://github.com/codrops/LineMaker (`_src/d091/LineMaker`) · CSS-Tricks *How SVG Line Animation Works* | MIT / Codrops 라이선스 | 정지 캡처(`ph-lite`) 안전한 `stroke-dashoffset: 0` 기본값과 `from` 키프레임 원리만 참고. **코드는 옮기지 않음** |
| Rough Notation (심화 카드 `rough-notation.md`) | https://github.com/rough-stuff/rough-notation (`library/_src/rough-notation`, v0.5.1) | MIT License (`LICENSE`, Copyright (c) 2020 Preet Shihn) | 손글씨 선 그리기 시간·가감속 참고. **코드는 옮기지 않음** |
| FLIP Your Animations (심화 카드 `flip.md`) | https://aerotwist.com/blog/flip-your-animations/ | 본문 CC BY 3.0 / 코드 샘플 Apache License 2.0 | 합성기 전용 `transform`·`opacity` 이동 및 감속 곡선(`cubic-bezier(0, 0, .32, 1)`) 참고. **코드는 옮기지 않음** |
| Library of Congress Free to Use and Reuse: Families (`loc-free-to-use-photo-sets`) | https://www.loc.gov/free-to-use/families/ | 미국 의회도서관 안내(Reference use / 항목별 자유 이용 표기) | 사진 설명 차례(무엇·어디·언제) 구조만 참고. 사진·코드는 옮기지 않음 |
| TimelineJS3 (`knightlab-timelinejs3`) | https://github.com/NUKnightLab/TimelineJS3 | Mozilla Public License 2.0 (`MPL-2.0`) | 하단 시간축으로 상단 화면을 전환하는 구조만 참고. **코드는 옮기지 않음** |
| Check your State Pension age (`govuk-state-pension-age`) | https://www.gov.uk/state-pension-age | Open Government Licence v3.0 (`OGL v3.0`) | 질문 하나와 계산 근거를 나란히 보이는 구성만 참고. **코드는 옮기지 않음** |

## 2. 말투·내용 참고

| 항목 | 출처 | 사용 방식 |
|---|---|---|
| 국립국어원 「표준 언어 예절」(2011) | 국립국어원 안내(웹 검색 요약) | 가족·친척 호칭 및 수연(칠순) 말투 규칙 참고. 원문 문장은 옮기지 않음 |
| 한국민족문화대백과사전·국립민속박물관 `수연`, `고희` | 한국학중앙연구원·국립민속박물관 관련 자료(웹 검색 요약) | 칠순 잔치의 뜻과 우리말 표현 정리 참고. 원문 문장은 옮기지 않음 |
| 국사편찬위원회·국가기록원 구술 기록 안내 | 국사편찬위원회·국가기록원 관련 자료(웹 검색 요약) | 구술자 표기 및 기억의 주관성 처리 원칙 참고. 원문 문장은 옮기지 않음 |
| 피처·내러티브 기사 사진 설명 작법 | 공개 웹 자료(웹 검색 요약) | 한 장면·구체적 물건 중심 캡션 규칙 참고. 원문 문장은 옮기지 않음 |

## 3. 글꼴 및 스킬 키트

- 이 덱은 `ppt-html` 스킬 키트(`../kit/theme-paper.css`, `../kit/kit.css`, `../kit/kit.js`, `../kit/kit-deck.js`)와 스킬 내장 글꼴(`Noto Sans KR`, `Noto Serif KR`)만 사용하며 외부 CDN 자원을 불러오지 않습니다.
- 덱 속 인물·가족·가게·일화는 모두 지어낸 예시(`content_source: fiction`)입니다.
