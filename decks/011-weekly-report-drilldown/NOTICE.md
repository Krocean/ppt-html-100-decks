# 출처 및 라이선스 고지 (`NOTICE.md`)

- **덱**: 011 「‘확인해서 다시 보고드리겠습니다’ 대신 그 숫자를 누릅니다」 (주간 실적 보고)
- **코드·자산 비복사 원칙**: 이 덱은 아래 문헌·오픈소스 프로젝트에서 **디자인 규칙, 정보 구조, 배치·동작 원리만 참고**했습니다. 어느 저장소의 코드, 스타일시트, 이미지, 아이콘, 글꼴 파일, PowerPoint 양식 파일도 가져오지 않았으며, 모든 HTML·CSS·JavaScript와 화면 문구는 새로 작성했습니다.
- **가공 자료 고지**: 이 덱의 회사(‘아침볶음’), 팀 구성, 주간 실적 수치와 사내 양식은 모두 지어낸 예시이며, 실제 회사·상표·개인 정보를 포함하지 않습니다.

---

## 1. 디자인·동작 레퍼런스 (`library\catalog.md` 7건 + `library\deep\flip.md`)

| 항목 ID | 이름 · 출처 | 라이선스 | 사용 범위 |
|---|---|---|---|
| `mit-brand-presentation-templates` | MIT Brand Guide — Official Presentation & Document Templates (`https://brand.mit.edu/applying-brand/templates`) | 확인 못 함 (기관 브랜드 안내; 로고·서식은 기관 상표 규정) | 시스템 기본 글꼴 고정·바닥글 표기 규칙만 참고 (**코드는 가져오지 않음**) |
| `pptxgenjs` | PptxGenJS — Brent Ely (`https://github.com/gitbrent/PptxGenJS`) | MIT License (Copyright (c) 2015-2022 Brent Ely) | 슬라이드 마스터 좌표 고정 구조만 참고 (**코드는 가져오지 않음**) |
| `carbon-dashboards` | Dashboards \| Carbon Design System (`https://carbondesignsystem.com/data-visualization/dashboards/`) | 모든 권리 보유 (Copyright © 2026 IBM) | 발표용/탐색용 구분·색 의미 일관성 규칙만 참고 (**코드는 가져오지 않음**) |
| `dcjs-nasdaq-dashboard` | dc.js: Nasdaq 100 Dimensional Charting (`https://github.com/dc-js/dc.js`) | Apache License 2.0 (Copyright 2012-2016 Nick Zhu & the dc.js Developers) | 단일 상태 → 전체 재렌더링 구조만 참고 (**코드는 가져오지 않음**) |
| `aerotwist-flip-animations` + `library\deep\flip.md` | FLIP Your Animations — Paul Lewis (`https://aerotwist.com/blog/flip-your-animations/`) | 본문 CC BY 3.0 / 코드 샘플 Apache License 2.0 | FLIP 4단계 원리와 합성기 속성 성능 주의사항만 참고 (**코드는 가져오지 않음**) |
| `nprapps-pym` | Pym.js — NPR Visuals (`https://github.com/nprapps/pym.js`) | MIT License (Copyright (c) 2014 NPR) | 정지 문서 안 삽입 영역의 바탕·글꼴 통일 원칙만 참고 (**코드는 가져오지 않음**) |
| `ft-chart-doctor` | Financial Times Visual Vocabulary / Chart Doctor (`https://github.com/Financial-Times/chart-doctor`) | 코드 MIT License / 본문·포스터 모든 권리 보유 (Copyright © The Financial Times Limited) | 막대 차트 0 기준축 원칙만 참고 (**코드는 가져오지 않음**) |

---

## 2. 말투·구성 레퍼런스 (`refs\voice.md`)

| 이름 | 확인 주소 | 상태 | 사용 범위 |
|---|---|---|---|
| 국립국어원·국어문화원연합회 공공언어 바로 쓰기 안내 (「쉬운 우리말을 쓰자」) | `https://www.plainkorean.kr/ko/public/what.do`, `https://www.plainkorean.kr/ko/public/basics-korean.do` | 열람 완료 | 쉬운 우리말 순화, 번역투·개조식 지양, 어문 규범 원칙만 참고 (원문 문구 복사 없음) |
| 바버라 민토 「논리의 기술」 (The Minto Pyramid Principle) 공식 설명 | `https://www.barbaraminto.com/`, `https://www.barbaraminto.com/concept` | 열람 완료 | 단일 결론 선행(Top-down)과 근거 비겹침 구조 원칙만 참고 (원문 문구 복사 없음) |
| 주간 사업 점검 회의(WBR) — 「순서 파괴」(Working Backwards) 저자 공식 글 | `https://workingbackwards.com/concepts/input-metrics/`, `https://workingbackwards.com/wbr-app/` | 열람 완료 | 결과 지표 → 원인 지표 단계 분해(Metrics Mapping), 비교 기준 병기, 후속 조치 관습 참고 (원문 문구 복사 없음) |
| 행정안전부 「행정업무운영 편람」 문서 작성 부분 | `https://www.mois.go.kr/frt/bbs/type001/commonSelectBoardList.do?bbsId=BBSMSTR_000000000015` | **막힘** (PDF/HWPX 첨부 전용 배포) | 웹 본문 열람 불가로 설계서(`brief.md`) 4절 기본 규칙 적용 |

---

## 3. 덱 내 포함 키트

- `kit\kit.css`, `kit\kit.js`, `kit\kit-deck.js`, `kit\theme-cobalt.css`: `ppt-html` 스킬이 빈 덱 생성 시 제공하는 기본 발표 도구 키트(원본 그대로 유지).
