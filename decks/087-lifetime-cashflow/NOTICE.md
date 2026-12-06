# NOTICE — 덱 087 (「두 분의 통장은 몇 살에 바닥납니까」)

이 덱의 모든 HTML·CSS·JavaScript 코드는 새로 작성하였다. 아래에 나열한 디자인·기법 레퍼런스에서는 **설계 원리·배치 방식·시간 수치만 참고했으며, 어느 항목의 코드도 복사하거나 포함하지 않았다(참고함, 코드 사용 없음).**

---

## 1. 디자인·기법 레퍼런스 (도서관 `library/catalog.md` 및 `library/deep/`)

모든 항목 공통: **참고함, 코드 사용 없음**

| id / 문서 | 이름 | 주소 / 저장소 | 라이선스 (`catalog.md` 확인) | 이 덱에서 참고한 방식 |
|---|---|---|---|---|
| `pudding-birthday-effect` | The Pudding — Are you more likely to die on your birthday? | https://pudding.cool/2025/04/birthday-effect | 별도 라이선스 표기 없음 (편집 형식 참고용) | 지면 중앙의 단일 초대형 핵심 숫자 연출, 말미 방법론 각주(`#method`) 분리 |
| `codrops-page-flip-layout` | Page Flip Layout | https://tympanus.net/Development/PageFlipLayout/ · https://github.com/codrops/PageFlipLayout | 저장소 고유 문구 (README: 개인·상업 프로젝트 통합·파생 무료 사용, 원본 그대로 재배포·판매 금지 / `js/demo.js` 주석 MIT) | 비대칭 칼럼 구성, 발문·약속 문구 위 짧은 붉은 대시, 쪽머리 쪽 번호 |
| `guardian-source-csnx` | The Guardian Source Design System (`@guardian/source`) | https://github.com/guardian/csnx/tree/main/libs/%40guardian/source · https://github.com/guardian/csnx | Apache-2.0 (전용 서체는 별도 권리 대상; 서체 미사용) | 세리프 제목 위계 단계와 조밀한 제목 줄 높이(`1.15`) |
| `ft-chart-doctor` | Financial Times Visual Vocabulary (Chart Doctor) | https://github.com/Financial-Times/chart-doctor/tree/main/visual-vocabulary · https://github.com/Financial-Times/chart-doctor | MIT (소프트웨어) / 콘텐츠 본문 Copyright © The Financial Times Limited | 옅은 가로 눈금선 3개, 범례 없는 선 옆 직접 주석, 0 기준선 명확화 |
| `worrydream-tangle` | Tangle: Reactive Documents | https://worrydream.com/Tangle/ · https://github.com/worrydream/Tangle | MIT (`Tangle.js` 코어) | 본문 속 숫자를 고치면 문장과 계산 결과·그래프가 즉시 반응하는 문서 원형(끌기 대신 선택+`−`/`+` 조절로 변용) |
| `idyll-reactive-document` | Idyll | https://idyll-lang.org/ · https://github.com/idyll-lang/idyll | MIT | 상태 입력 변경 시 연결된 문구·수치·SVG 차트를 단일 상태에서 일괄 재계산·재렌더링하는 구조 |
| `frappe-gantt` | Frappe Gantt | https://github.com/frappe/gantt | MIT | 시간(나이) 축 위 막대를 끌어 일정(나이)을 격자 단위로 옮기는 상호작용 방식 |
| `codrops-drag-drop-interactions` | Drag and Drop Interaction Ideas (Codrops) | https://tympanus.net/Development/DragDropInteractions/ · https://github.com/codrops/DragDropInteractions | 저장소 고유 문구 (README: 개인·상업 프로젝트 통합·파생 무료 사용, 원본 그대로 재배포·판매 금지 / `js/dragdrop.js` 주석 MIT) | 항목을 끌 때 놓을 영역·안내선을 드러내는 피드백 구조(`left`/`top` 대신 포인터 이벤트 + `translate3d`로 구현) |
| `library/deep/new-svg-line-draw.md` | SVG Line Drawing Animation Safe for Static Snapshots (M06) | CSS-Tricks (https://css-tricks.com/svg-line-animation-works/) · Codrops LineMaker (https://github.com/codrops/LineMaker) | 원리만 참조 (LineMaker: MIT / Codrops 라이선스) | `pathLength="1"` 및 기본 상태 `stroke-dashoffset: 0` 구성으로 정지 캡처(`ph-lite`) 안전성 확보 |
| `library/deep/flip.md` (`aerotwist-flip-animations`) | FLIP Your Animations (Paul Lewis) | https://aerotwist.com/blog/flip-your-animations/ | 본문 CC BY 3.0 / 코드 샘플 Apache-2.0 | 감속 곡선(`cubic-bezier(0, 0, .32, 1)`) 수치와 합성기 전용 `transform`·`opacity` 전환 원칙 |

---

## 2. 서체 및 실행 키트

- **서체**: `Noto Sans KR` (400 · 500 · 700), `Noto Serif KR` (700 · 900) — SIL Open Font License 1.1(OFL-1.1). `ppt-html` 스킬 키트(`kit/`)의 오프라인 임베딩으로 포함됨.
- **실행 키트**: `kit/theme-cobalt.css`, `kit/kit.css`, `kit/kit.js`, `kit/kit-deck.js` — `ppt-html 3.5.0` 스킬 제공 파일(원본 그대로 사용, 수정 없음).

---

## 3. 공개 통계·법령 및 말투 참고 자료

- **공개 통계·법령 (참고 각주·고지 및 금기 근거, 모형 입력값에는 미사용)**: `refs/facts.md` 참조
  - 국가데이터처 「2024년 생명표 작성 결과 — 3. 완전 생명표, 2024년」 (https://mods.go.kr/boardDownload.es?bid=208&list_no=439533&seq=2)
  - 한국은행 「물가안정목표제」 (https://www.bok.or.kr/portal/main/contents.do?menuNo=200291)
  - 지표누리 국가발전지표 「소비자물가상승률」 (https://www.index.go.kr/unify/idx-info.do?idxCd=4226)
  - 국민연금공단 「노령연금 — 지급연령 상향조정」 (https://www.nps.or.kr/pnsinfo/ntpsklg/getOHAF0056M0.do)
  - 한국보건사회연구원 「2021년도 가족과 출산 조사」 (https://www.kihasa.re.kr/api/kihasa/file/download?seq=23578)
  - 한국은행 「BOK 이슈노트 제2024-6호: 돌봄서비스 인력난 및 비용 부담 완화 방안」 (https://www.bok.or.kr/portal/bbs/P0002353/view.do?nttId=10082777&menuNo=200433&pageIndex=1)
  - 한국주택금융공사 「주택연금 안내」 (https://bank.hf.go.kr/)
  - 국가법령정보센터 「금융소비자 보호에 관한 법률」 제19조·제21조 (https://www.law.go.kr/lsLinkCommonInfo.do?lsJoLnkSeq=1031737879)
- **말투·구성 레퍼런스 (규칙 추출만, 원문 문장 미복사)**: `refs/voice.md` 참조
  - 대한민국 정책브리핑 × e-금융교육센터(자료협조: 금융감독원) 「[슬기로운 금융생활] 5화. 사회초년기 재무설계」 (https://www.korea.kr/news/policyNewsView.do?newsId=148921050)
  - 국민연금공단 「주요사업 — 노후준비서비스」 (https://www.nps.or.kr/pbcpgdnc/mainbiz/getOHAG0059M0.do)
  - 한국FPSB 「업무수행기준규정」 (https://www.ifpk.org/file_upload/%EC%97%85%EB%AC%B4%EC%88%98%ED%96%89%EA%B8%B0%EC%A4%80%EA%B7%9C%EC%A0%95.pdf)
  - 국가법령정보센터 「금융소비자 보호에 관한 법률」 제19조·제21조 (위 F7 동일)
