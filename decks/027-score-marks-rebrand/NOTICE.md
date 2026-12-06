# 참고 자료 및 라이선스 고지 (`NOTICE.md`)

**코드를 옮기지 않음.** 아래 도서관 자료의 구조·원리·규칙만 읽고 참고했으며, 이 덱의 모든 HTML·CSS·JS·SVG·문구는 새로 작성했다.

## 디자인·기법 레퍼런스 (`brief.md` 5.1절)

| id | 출처 | 라이선스 | 가져올 것 → 이 덱에서 |
|---|---|---|---|
| `wikimedia-visual-identity` | https://foundation.wikimedia.org/wiki/Legal:Visual_identity_guidelines | CC BY-SA 4.0 (본문; 상표·로고 별도) | 번호 붙은 절, px · mm 최소 크기 표, 여백 그림, 하지 않는 것 다섯, 색 표 → 5b 의 두 쪽. 규칙은 새로 쓴다 |
| `swiss-designsystem` | https://github.com/swiss/designsystem | MIT (브랜드 요소 제외) | 글자 크기의 단계, 제목 위의 작은 윗줄 → 5.2절 |
| `desandro-3dtransforms` | https://github.com/desandro/3dtransforms | MIT (예제 코드) / CC BY 4.0 (설명 글) | `perspective` + `rotateY` + `backface-visibility` 카드 뒤집기 → 판의 큰 명찰 **한 장에만** |
| `nasa-brand-guidelines` | https://www.nasa.gov/nasa-brand-center/brand-guidelines/ | 모든 권리 보유 | **읽고 배우기만**: 여백을 로고의 한 부분으로 재는 법 → "긴 줄 하나만큼" |
| `codrops-cubes-advent-calendar` | https://github.com/codrops/CubesAdventCalendar | 조건 확인 못 함 (저장소 고유 문구 / 주석 MIT 혼재) | **읽고 배우기만**: 3D 면 150개는 무겁다 → 벽은 2D 로 접는다 |
| `aerotwist-flip-animations` (깊은 카드 `deep\flip.md`) | https://aerotwist.com/blog/flip-your-animations/ | Apache-2.0 (코드 샘플) / CC BY 3.0 (본문) | `transform` 만 움직이기, `cubic-bezier(.2, .8, .2, 1)` → 5.3절 |
| `scrollama-sticky-side` (깊은 카드 `deep\scrollama.md`, `deep\codrops-sticky-sections.md`) | https://github.com/russellsamora/scrollama · https://github.com/codrops/StickySections | MIT | 붙는 무대 + 스크롤 자리로 단계 바꾸기 → 라이브러리 없이 3.2절의 지도와 `apply(y)` |
| `codrops-line-hover-styles` | https://github.com/codrops/LineHoverStyles | MIT | `pathLength="1"` + `stroke-dashoffset` 선 긋기 → 판의 칼금이 그어질 때 |

## 말투·구성 레퍼런스 (`brief.md` 4.1절)

아래 공개 글과 자료는 구성 차례와 말투 규칙만 참고했다. 문장, 표어, 사례는 옮기지 않았다.

- Slack 공식 블로그, *Say hello, new logo.* (2019-01-16), `https://slack.com/blog/news/say-hello-new-logo`
- Mozilla Open Design 블로그, *Arrival* (2017-01-18), `https://blog.mozilla.org/opendesign/arrival/`
- 그래픽 디자이너 TED 강연 요약 (Michael Bierut *How to design a library that makes kids want to read* / Paula Scher *Great design is serious, not solemn*)
- Wikimedia Foundation, *Visual identity guidelines* (`library\_src\d1\pages\wikimedia-brand--1.html`, CC BY-SA 4.0)
