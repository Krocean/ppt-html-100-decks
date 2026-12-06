# NOTICE — 덱 013 (사무실 가구 구독 6개월 실험 제안)

이 덱의 모든 HTML·CSS·JavaScript 코드와 문구, 수치는 새로 작성했으며 외부 라이브러리를 포함하지 않았다.
디자인·상호작용 구조의 참고로 도서관(`library\catalog.md`)의 아래 항목에서 기법과 배치 원칙만 가져왔다.

| 도서관 id | 출처·라이선스 | 가져온 것 | 가져오지 않은 것 |
|---|---|---|---|
| `latex-css` | vincentdoerig/latex-css (MIT) | 번호 붙은 가설·도판 제목(`가설 1.`, `그림 1.`, `표 1.`), Booktabs 표 괘선(상·하 2px, 중간 1px, 세로선 없음), 명조 제목 위계 | 원본 CSS 파일, Latin Modern 웹폰트, 세로 스크롤 논문 폭 |
| `distill-article-guide` | distillpub/template (Apache-2.0) | 주 도판 열 + 여백 주석 열 비대칭 2단, 번호 주석(`[1]`, `[2]`), 상단 문서 메타 띠 | 원본 JS/템플릿 코드, BibTeX 연동 |
| `ncase-polygons` | ncase/polygons (Public Domain playable) | 작은 영역에 한정된 2D 캔버스 시뮬레이션과 옆 요약 지표 연동 구조 | 원본 코드·그래픽·문구 (`PH.dpr(2)`·스프라이트 블릿·정지 시 재칠 중단으로 새로 구현) |
| `worrydream-tangle` | worrydream/Tangle (MIT) | 입력 숫자를 바꾸면 연결된 표·문장·분포 지표가 즉시 동기 재계산되는 반응형 문서 구조 | 원본 JS 코드·드래그 컨트롤 (`<input inputmode="decimal">` + `−`/`+` 단추로 새로 구현) |

- 글꼴: 이 PC에 내장된 `Noto Sans KR`, `Noto Serif KR` (끝 폴백 `Malgun Gothic`)만 사용. 인터넷 자원 없음.
- 내용: 회사(주식회사 나무결), 인물, 수치, 일정은 모두 지어낸 예시이며 1장·7장 하단에 명시했다.
