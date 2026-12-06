# NOTICE — 참고 문헌, 레퍼런스, 라이선스 및 글꼴 (덱 046)

이 덱(`046`: 학회 구두 발표 "출구 앞에 기둥을 세웠더니 더 빨리 빠져나갔다")은 아래 공개 학술 문헌, 법령, 발표·디자인 레퍼런스, 오픈소스 글꼴을 참조해 작성했습니다.

- **코드 미복사 명시**: 참고한 오픈소스 저장소·기사·문헌의 **코드를 한 줄도 복사하지 않았습니다.** 설계 원칙, 도면 관례, 시뮬레이션 표현 규칙, 말투 규칙만 추출해 이 덱의 요구사항과 수치(`sim/engine.js`, `sim/batch.js`, `sim/stage.js`, `sim/plot.js`, `sim/bp.css`, `pages/01-blank.html`–`09-blank.html`)에 맞추어 전부 새로 작성했습니다.
- **외부 자원·라이브러리 미포함**: 페이지 실행 시 인터넷 요청, CDN, 외부 이미지, 서드파티 JS 라이브러리를 사용하지 않습니다(스킬 기본 키트 `kit/` 제외).
- **지어낸 것과 실제의 구분**: 발표자·소속·학회 및 1/20 축소 원반 실험 수치는 지어낸 예시이며(1·4·7·8·9장에 명시), 시뮬레이션 수치(`sim/data.js` 및 6·9장 실시간 계산)는 `sim/engine.js`가 실제로 계산한 값입니다. 인용한 앞선 연구와 법령은 아래 공개 출처에서 확인한 실제 문헌입니다.

---

## 1. 학술 문헌 및 법령 (2장·4장·8장 인용)

2장 화면에는 본문 또는 초록을 직접 확인한 6편(F1, F3, F4, F5, F6, F7)만 수록했습니다. 8장에는 대한민국 현행 법령 원문(F10)을 인용했습니다.

| 표기 | 서지 및 DOI / 출처 URL | 읽은 범위 | 라이선스 / 공개 형태 | 화면 반영 원칙 |
|---|---|---|---|---|
| F1 | Helbing, D., Farkas, I., & Vicsek, T. (2000). Simulating dynamical features of escape panic. *Nature*, 407(6803), 487–490. DOI: `10.1038/35035023` · `https://arxiv.org/pdf/cond-mat/0009448.pdf` | 본문 (arXiv 공개 원고, 2026-12-05) | 저작권 논문 / arXiv 공개 원고 | 사회적 힘 모형 힘의 꼴, '빠를수록 느리다' 현상, 출구 앞 비대칭 기둥의 유출 개선 및 압력 완화 범위만 요약 |
| F3 | Yanagisawa, D., Kimura, A., Tomoeda, A., Nishi, R., Suma, Y., Ohtsuka, K., & Nishinari, K. (2009). Introduction of frictional and turning function for pedestrian outflow with an obstacle. *Physical Review E*, 80(3), 036110. DOI: `10.1103/PhysRevE.80.036110` · `https://arxiv.org/pdf/0906.0224.pdf` | 본문 (arXiv 공개 원고, 2026-12-05) | 저작권 논문 / arXiv 공개 원고 | 50명·50 cm 문·치우친 Ø20 cm 기둥 실험(유량 +4.3%)과 가운데 배치 시 감소 분석 요약 |
| F4 | Zuriguel, I., Janda, A., Garcimartín, A., Lozano, C., Arévalo, R., & Maza, D. (2011). Silo Clogging Reduction by the Presence of an Obstacle. *Physical Review Letters*, 107(27), 278001. DOI: `10.1103/PhysRevLett.107.278001` · `https://api.openalex.org/works/https://doi.org/10.1103/PhysRevLett.107.278001` | 초록만 (2026-12-05) | 저작권 논문 (공개 초록 메타데이터) | 사일로 알갱이 흐름에서 장애물 위치에 따른 막힘 확률 1/100 감소와 아치 압력 완화 요약 |
| F5 | Zuriguel, I., Olivares, J., Pastor, J. M., Martín-Gómez, C., Ferrer, L. M., Ramos, J. J., & Garcimartín, A. (2016). Effect of obstacle position in the flow of sheep through a narrow door. *Physical Review E*, 94(3), 032302. DOI: `10.1103/PhysRevE.94.032302` · `https://api.openalex.org/works/https://doi.org/10.1103/PhysRevE.94.032302` | 초록만 (2026-12-05) | 저작권 논문 (공개 초록 메타데이터) | 좁은 문 양 무리 실험에서 세 위치 중 둘 개선·너무 가까운 하나 악화(위치 민감성) 요약 |
| F6 | Garcimartín, A., Maza, D., Pastor, J. M., Parisi, D. R., Martín-Gómez, C., & Zuriguel, I. (2018). Redefining the role of obstacles in pedestrian evacuation. *New Journal of Physics*, 20(12), 123025. DOI: `10.1088/1367-2630/aaf4ca` · `https://iopscience.iop.org/article/10.1088/1367-2630/aaf4ca/pdf` | 본문 (오픈액세스, 2026-12-05) | CC BY 3.0 | 72–179명·69–75 cm 문·가운데 Ø100 cm 기둥 실험에서 대피 시간 개선 미확인 및 횡방향 쏠림 완화 요약 |
| F7 | Shiwakoti, N., Shi, X., & Ye, Z. (2019). A review on the performance of an obstacle near an exit on pedestrian crowd evacuation. *Safety Science*, 113, 54–67. DOI: `10.1016/j.ssci.2018.11.016` · `https://api.semanticscholar.org/graph/v1/paper/DOI:10.1016/j.ssci.2018.11.016` | 초록만 (2026-12-05) | 저작권 논문 (공개 초록 메타데이터) | 긍정 효과 조건의 불확실성, 사람 실증 부족, 현장 적용 의문 요약 |
| F10 | 대한민국 「소방시설 설치 및 관리에 관한 법률」 제16조(피난시설, 방화구획 및 방화시설의 관리), 법률 제18522호, 시행 2024. 12. 1. · `https://www.law.go.kr/LSW/lsInfoR.do?lsiSeq=236977&efYd=20241201&chrClsCd=010202` | 본문 (국가법령정보센터, 2026-12-05) | 대한민국 법령 (저작권법 제7조 보호제외 저작물) | 제16조 제1항 제2호(피난시설 주위 장애물 설치 금지)를 8장 `#notadvice` 아래 1줄 참고로 인용 |

### 더 읽을 것 (확인했으나 화면 미수록)

- **F2**: Helbing, D., Buzna, L., Johansson, A., & Werner, T. (2005). Self-Organized Pedestrian Crowd Dynamics: Experiments, Simulations, and Design Solutions. *Transportation Science*, 39(1), 1–24. DOI: `10.1287/trsc.1040.0108` (초록만 확인, 본문 유료)
- **F8**: Frank, G. A., & Dorso, C. O. (2011). Room evacuation in the presence of an obstacle. *Physica A: Statistical Mechanics and its Applications*, 390(11), 2135–2145. DOI: `10.1016/j.physa.2011.01.015` (초록만 확인)
- **F9**: Shiwakoti, N., Sarvi, M., Rose, G., & Burd, M. (2011). Animal dynamics based approach for modeling pedestrian crowd egress under panic conditions. *Transportation Research Part B: Methodological*, 45(9), 1433–1449. DOI: `10.1016/j.trb.2011.05.016` (초록만 확인, 초록에 기둥 조건 미기재)

---

## 2. 말투 및 구두 발표 구성 레퍼런스 (`refs/voice.md`)

문장을 옮기지 않고 구두 발표·슬라이드 작성 규칙만 추출했습니다.

| 출처 | URL / DOI | 라이선스 | 추출한 규칙 |
|---|---|---|---|
| Bourne, P. E. (2007). "Ten Simple Rules for Making Good Oral Presentations." *PLoS Computational Biology*, 3(4): e77 | `https://doi.org/10.1371/journal.pcbi.0030077` | CC BY | 청중 중심 절제, 배경→가설→실험→해석→질의 서사, 핵심 메시지 고정, 근거 중심 질의 응답 |
| Naegle, K. M. (2021). "Ten simple rules for effective presentation slides." *PLOS Computational Biology*, 17(12): e1009554 | `https://doi.org/10.1371/journal.pcbi.1009554` | CC BY 4.0 | 한 장에 생각 하나, 결론 문장 제목, 인지 부하 절감(큰 글자·고대비·덩어리 제한), 일관된 출처 표기 |
| Garner, J. K., & Alley, M. P. (2013). "How the Design of Presentation Slides Affects Audience Comprehension: A Case for the Assertion–Evidence Approach." *Int. J. Eng. Educ.*, 29(6), 1564–1579 | `https://writing.engr.psu.edu/ae_comprehension.pdf` | 공개 학술 PDF (원칙만 추출) | 주장–근거(Assertion–Evidence) 구조: 완전한 주장 제목 + 글머리표 없는 시각 증거(도면·곡선·시뮬레이션) |

---

## 3. 디자인 및 인터랙션 레퍼런스 (`refs/design.md`)

모든 출처는 읽기 전용으로 참조했으며, **어떠한 코드도 복사하지 않고** 규칙과 구조만 추출해 새로 구현했습니다.

| 축 | 출처 | URL | 라이선스 | 추출한 원칙 |
|---|---|---|---|---|
| D17 청사진·도면 | Wikipedia — Blueprint | `https://en.wikipedia.org/wiki/Blueprint` | CC BY-SA 4.0 | 파란 바탕 위의 흰 선 고대비 음화 표현, 선 굵기·선종 중심 위계 |
| D17 청사진·도면 | Wikipedia — Architectural drawing | `https://en.wikipedia.org/wiki/Architectural_drawing` | CC BY-SA 4.0 | 실측 치수·축척과 직결된 건축 평면도 표현 |
| D17 청사진·도면 | Wikipedia — Engineering drawing | `https://en.wikipedia.org/wiki/Engineering_drawing` | CC BY-SA 4.0 | 선 굵기 위계(외형선 3 px / 기둥 2 px / 치수·보조선 1 px), 일점쇄선 중심선, 45° 단면 해칭, mm 천 단위 쉼표 치수, 우하단 3칸 표제란(ISO 7200 관례) |
| D17 청사진·도면 | US National CAD Standard (NCS) v7 (공개 요약) | `https://www.nationalcadstandard.org/ncs7/content.php` | All rights reserved (공개 구성 요약만 열람) | 도면 테두리(20 px 여백 + 네 귀 정합 눈금), 도면 영역, 우하단 표제란의 시트 구획 |
| M06 SVG 선 그리기 | CSS-Tricks — How SVG Line Animation Works (Chris Coyier) | `https://css-tricks.com/svg-line-animation-works/` | 저작권 기사 (원리만 참조, 코드 미복사) | `stroke-dasharray` / `stroke-dashoffset` 기반 SVG 선 그리기 원리 (`ph-lite` 안전을 위해 기본 상태를 다 그려진 상태로 재설계) |
| M06 SVG 선 그리기 | Codrops — LineMaker | `https://github.com/codrops/LineMaker` | MIT / Codrops License (읽기만, 코드 미복사) | 1회 재생 및 짧은 묶음별 시간차(stagger) 구성 |
| M14·H08 시뮬레이션 | JuPedSim (Jülich Pedestrian Simulator) | `https://github.com/PedestrianDynamics/jupedsim` | GNU LGPLv3 (README·개요만 열람, 코드 미복사) | 2D 건축 평면(굵은 벽·개구부·원형 장애물) 위 개별 반지름 원형 보행자 표현 |
| M14·H08 시뮬레이션 | Daniel Shiffman — The Nature of Code | `https://github.com/nature-of-code/noc-book-2` · `https://natureofcode.com/` | CC BY-NC / CC BY-SA 4.0 (README만 열람, 코드 미복사) | 고정 크기 시뮬레이션 캔버스와 판독·제어 영역 분리, 잔상 없는 직접 렌더링 |
| H01 직접 조작 | Nicky Case — Parable of the Polygons | `https://ncase.me/polygons/` · `https://github.com/ncase/polygons` | Public Domain (CC0) (읽기만, 코드 미복사) | 초기 화면 완성(실행 전 개체 배치), 조작→결과→기록의 한 화면 결합, 드래그와 버튼 대안 조작 병행 |

---

## 4. 글꼴

- **IBM Plex Sans KR** (주 글꼴, `sim/bp.css` 지정 굵기 400 · 500 · 700; 스킬 내장 폰트 팩에서 400 · 600 서브셋 내장) — SIL Open Font License 1.1 (IBM Corp.)
- **Noto Sans KR** (대비 글꼴 목록) — SIL Open Font License 1.1 (Google)
- **Malgun Gothic** (시스템 대비 글꼴, Windows 기본 글꼴) — Microsoft
