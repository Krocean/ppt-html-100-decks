# NOTICE — 덱 008 (밭두렁 주주 서한)

이 덱(`pages/01-blank.html` 과 보기용 사본 15개)은 외부 저장소에서 코드를 복사하지 않고, `brief.md` 와 `../kit/` 규격에 맞춰 모든 HTML · CSS · JavaScript 를 새로 작성했습니다.

## 참고한 도서관 항목 (`library/`)

| 항목 ID | 라이선스 | 가져온 것 (기법 · 수치 · 관례) | 가져오지 않은 것 |
|---|---|---|---|
| `pudding-birthday-effect` (`library/catalog.md`) | 라이선스 표기 없음 (편집 참고 전용) | 1열 세로 읽기 호흡, 핵심 사실을 먼저 드러내고 문단과 숫자로 이어 가는 편집 리듬 | 코드 일체, 영문 조판, 외부 스크립트 |
| `govuk-frontend-table` (`library/catalog.md`) | MIT | 표의 왼쪽 정렬(글)·오른쪽 정렬(숫자), `font-variant-numeric: tabular-nums`, 세로선 없는 가로 괘선, 합계 줄의 굵은 선(`3px solid`) 규범 | GOV.UK CSS/SCSS 코드 일체, 디자인 토큰과 글꼴 |
| `dart-fss-financial-statement` (`library/catalog.md`) | All Rights Reserved (관례 참고 전용) | 한국어 재무·공시 표의 단위 표기, 괄호 표기, 합계 줄의 굵은 위·아래 선, 간결한 항목명 관례 | 코드·HTML·CSS 및 실제 기업의 공시 수치 일체 |
| `codrops-sticky-sections` (`library/deep/codrops-sticky-sections.md`) | MIT | 순수 CSS `position: sticky` 로 왼쪽 안내 기둥(`.side`)을 고정하고 오른쪽 본문(`.main`)을 흘리는 구조, 조상에 `overflow: hidden`·`transform` 을 두지 않는 원칙 | 코드 일체, GSAP·ScrollTrigger·Lenis, 화면 전체 필터·흐림·3D 변형·`100vh` 겹침 효과 |
| `scrollama-sticky-side` (`library/deep/scrollama.md`) | MIT | 스크롤 위치에 따라 왼쪽 고정 기둥과 상단 차례 줄(`#rail`)이 현재 구간(`그때—지금—다음`)을 가리키는 구도와 고정 높이 `.side` | `scrollama` 라이브러리 코드 일체, `IntersectionObserver` 의존 |

## 말투와 데이터 출처

- **말투 레퍼런스 (`brief.md` 4.1)**: 이 실행은 인터넷에 접근하지 않으므로(`neon-build.md` 1절) 원문 3건을 열람하지 않았습니다. `brief.md` 4.2(말투 규칙)와 4.3(10개 자리의 뜻과 분량)을 기준으로 모든 문장을 새로 썼습니다.
- **자료와 인물**: 회사명(`밭두렁`), 대표 이름(`봉서진`), 날짜와 모든 숫자는 `brief.md` 2절에 정해진 지어낸 예시입니다. 실제 회사·인물·상표를 쓰지 않았습니다.
