# 출처와 저작권 고지 (`NOTICE.md`)

덱 047("포스터의 점 하나를 가리키세요. 그 속으로 들어갑니다")을 만들면서 참고한 자료와 라이선스, 그리고 외부 자산을 가져오지 않았음을 적는다.

---

## 1. 외부 자산 미반입 확인

이 덱의 결과물(`pages/01-blank.html`, `pages/deck.js`)에는 외부에서 복사하거나 내려받은 자산이 **하나도 들어 있지 않다.**
- **외부 코드·라이브러리**: 없음. 모든 로직과 스타일은 설계서에 따라 새로 작성했으며, 스킬이 제공하는 로컬 키트(`kit/`)만 사용한다.
- **외부 글꼴**: 없음. 스킬이 내장하는 `Noto Sans KR`(400·500·700)과 `Noto Serif KR`(400·700), 시스템 폴백(`Malgun Gothic`)만 사용한다.
- **외부 그림·사진·아이콘**: 없음. 산점도, 방법 지도, 하루치 곡선, 현장 약도와 기호는 모두 인라인 SVG와 CSS로 그렸다.
- **실명·저자 분리**: 아래 참고 자료의 저자·기관 이름은 `refs/`와 이 `NOTICE.md`에만 출처로 적으며, 포스터 화면에는 설계서 2절의 지어낸 이름만 나온다.

---

## 2. 말투·구성 레퍼런스 (설계서 4.1, 원리와 규칙만 참고)

| 항목 | 출처 | 라이선스 / 비고 | 접근 결과 |
|---|---|---|---|
| Mike Morrison, Better Poster 제안 | YouTube "How to create a better research poster in less time" · `https://osf.io/ef53g/` | 공개 템플릿·발표 자료(원문 문구·표어·템플릿 미복제) | `osf.io/ef53g/`는 JS 렌더링 껍데기만 반환되어 정적 HTML 읽지 못함(검색 요약 확인 후 설계서 4.2 우선 적용) |
| Colin Purrington, "Designing conference posters" | `https://colinpurrington.com/tips/poster-design/` | 저작권 보호 블로그 문서(규칙만 자기 말로 요약, 문구·예시 미복제) | HTTP 200 직접 읽음 |
| 국립국어원, 《쉬운 공문서 쓰기 길잡이》 | `https://www.korean.go.kr/front/etcData/etcDataView.do?mn_id=208&etc_seq=700&pageIndex=1` | 공공누리 제3유형(출처표시 + 변경금지; 규칙 원칙만 참고, 원문 미복제) | 자료실 페이지 HTTP 200 직접 읽음(첨부 PDF 본문은 읽지 못함, 검색 요약·설계서 4.2 보완) |
| 국내 학회 포스터 발표 안내문 | 국내 학회 학술대회 포스터·논문 작성 관례 | 개별 학회 공개 지침(규칙 관례만 참고) | 단위·소수 자리를 명시한 단일 공개 HTML 안내문은 읽지 못함(설계서 4.2 기본 규칙 적용) |

---

## 3. 디자인·기법 레퍼런스 (설계서 5.1, 도서관 목록과 깊은 카드에서 원리만 참고)

| 도서관 ID | 이름·출처 | 라이선스 | 참고 범위 |
|---|---|---|---|
| `latex-css` | LaTeX.css — `https://github.com/vincentdoerig/latex-css` | MIT License (동봉 웹폰트는 별도 라이선스, 미사용) | 캡션 표기 관례, 괘선 2단계 굵기 원리만 참고(코드·글꼴 미반입) |
| `distill-article-guide` | Distill Article Guide — `https://distill.pub/guide/` · `https://github.com/distillpub/template` | Apache License 2.0 | 도판 중심 폭 계층과 옆 단 배치 원리만 참고(코드 미반입) |
| `timmywil-panzoom` | Panzoom (Timmy Willison) — `https://github.com/timmywil/panzoom` | MIT License | `transform` + `transform-origin` 중심 확대 감각만 참고(라이브러리 미반입) |
| `aerotwist-flip-animations` | Paul Lewis, "FLIP Your Animations" — `https://aerotwist.com/blog/flip-your-animations/` (`library/deep/flip.md`) | 본문 CC BY 3.0 / 코드 샘플 Apache License 2.0 | 100ms 응답, 합성기 속성 전용 이동, 비율 왜곡 방지 원리만 참고(코드 미반입) |
| `chrome-view-transitions` | Chrome DevRel, View Transitions Demos — `https://view-transitions.chrome.dev` · `https://github.com/bramus/view-transitions-demos` | Apache License 2.0 (`package.json`은 MIT 병기) | 목록→상세 이어짐 개념만 참고(API·코드 미반입) |
