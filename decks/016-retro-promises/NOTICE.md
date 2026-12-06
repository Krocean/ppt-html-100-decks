# 참고 자료 및 라이선스 고지 (`NOTICE.md`)

이 덱(덱 016: 프로젝트 회고)에는 **외부 라이브러리, 외부 코드, 외부 글꼴, 외부 이미지, 상표를 직접 넣지 않았다.** 아래 공개 자료는 디자인·움직임·진행 말투의 원리와 수치를 **읽고 배우기만** 했으며, 모든 HTML·CSS·JS·SVG 경로·문구는 이 덱을 위해 새로 작성했다.

---

## 1. 디자인·기법 참고 자료 (읽고 배우기만 함)

| 이름 | 주소 | 확인한 라이선스 | 참고한 내용 | 코드 차용 |
|---|---|---|---|---|
| Rough Notation (v0.5.1) | `https://github.com/rough-stuff/rough-notation` | MIT License (`Copyright (c) 2020 Preet Shihn`, `LICENSE` 1~3행 확인) | 주석 7종, 기본 그리기 시간(800ms), 2회 덧긋기, `stroke-dashoffset` 1회 `forwards` 방식 | 없음 (읽고 배우기만 함) |
| Rough.js (v4.6.6) | `https://github.com/rough-stuff/rough` | MIT License (`Copyright (c) 2019 Preet Shihn`, `LICENSE` 1~3행 확인) | 직선·타원 이중 획(1획 ±2px / 2획 ±1px), 길이별 거칠기 감쇠, 휨(`bowing`), 타원 `overlap` 원리 | 없음 (읽고 배우기만 함) |
| Excalidraw | `https://github.com/excalidraw/excalidraw` | MIT License (`Copyright (c) 2020 Excalidraw`, 도서관 `LICENSE` 확인) | README 및 도서관 캐시 `stickyNote.ts`에서 화이트보드 쪽지 모서리·그림자·잉크 통일 규칙 확인(저장소 미클론) | 없음 (읽고 배우기만 함) |
| tldraw | `https://github.com/tldraw/tldraw` | tldraw 자체 라이선스(개발 무료, 상용 배포 시 라이선스 키 필요; README `License` 절 확인) | README에서 DOM 캔버스 기반 화이트보드 구조만 읽음(저장소 미클론) | 없음 (읽고 배우기만 함) |
| Paul Lewis — FLIP Your Animations | `https://aerotwist.com/blog/flip-your-animations/` | 본문 CC BY 3.0 / 코드 샘플 Apache License 2.0 (페이지 바닥글 확인) | First-Last-Invert-Play 원리, 100ms 응답 창, `transform` 전용 이동 원칙 | 없음 (읽고 배우기만 함) |
| Codrops — Line Hover Styles for Links | `https://github.com/codrops/LineHoverStyles` (`catalog.md` id: `codrops-line-hover-styles`) | MIT License (`catalog.md` 확인) | 인라인 SVG `pathLength="1"` + `stroke-dashoffset` 순수 CSS 선 그리기 원리 | 없음 (읽고 배우기만 함) |

---

## 2. 말투·진행 참고 자료 (원칙만 정리, 문장 복사·번역 없음)

| 이름 | 주소 | 접근 | 참고한 내용 |
|---|---|---|---|
| The 2020 Scrum Guide | `https://scrumguides.org/scrum-guide.html` | 읽음 | `Sprint Retrospective` 절 — 회고의 점검 범위와 실행 반영 원칙 |
| Atlassian Team Playbook — Sprint Retrospective | `https://www.atlassian.com/team-playbook/plays/retrospective` | 읽음 | 5단계 진행·시간 배분, 비난 없는 분위기, 담당자·기한 명시 |
| Agile Retrospective Resource Wiki — The Prime Directive | `https://retrospectivewiki.org/index.php?title=The_Prime_Directive` | 읽음 (CC BY 표기) | 사람을 탓하지 않고 상황·조건을 묻는 회고 전제 |
| Retromat Blog — What is a retrospective? | `https://retromat.org/blog/what-is-a-retrospective/` | 읽음 | 회고 5단계 목적과 실행 중심 마무리 원칙 |
| Gamestorming — Dot Voting | `https://gamestorming.com/dot-voting/` | 읽음 | 점 투표 표 수 제한, 몰아 주기 허용, 순위 수렴 |
| Gamestorming — Affinity Map | `https://gamestorming.com/affinity-map/` | 읽음 | 침묵 작성·읽기, 중복 쪽지 보존, 묶은 뒤 이름표 붙이기 |
| Gamestorming — Start/Stop/Continue | `https://gamestorming.com/start-stop-continue/` | **막힘** (HTTP 403 Forbidden) | 미열람 |
| 한국어 공개 회의 진행(퍼실리테이션) 길잡이 | 공공기관·단체 HTML 문서 | **막힘** (`curl`로 읽히는 공개 HTML 본문 미확보) | 위 6개 공개 자료와 설계서 4절 기준을 결합해 정리 |

---

## 3. 내장·실행 환경 참고

- 글꼴: 스킬에 포함된 공개 글꼴 `Noto Sans KR` 및 PowerPoint 도형용 시스템 글꼴 `Malgun Gothic`만 사용한다.
- 키트 및 도구: `ppt-html` 스킬의 `kit\` 파일과 문서(`shapes.md`, `kit.md`, `poll.html`, `closing.html`)를 따른다.
- 이 덱에 등장하는 브랜드('소소한집'), 팝업 행사명, 인물 9명, 수치, 쪽지는 모두 가상의 예시이며 실존 상표(쪽지 상표명 포함)를 사용하지 않는다.
