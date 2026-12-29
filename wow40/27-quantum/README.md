# 자연은 고전적이지 않다고, 젠장

양자컴퓨터가 "키울수록 덜 틀리는" 문턱을 넘은 이야기를 아홉 장으로 보여 주는 발표 자료다. 모든 장이 검은 줄과 흰 줄이 찍힌 종이 한 장 위에서 벌어진다. 두 물결이 만나면 어떤 곳은 솟고 어떤 곳은 사라지는데, 그렇게 고요해진 자리에만 글자가 있다. 보라색 공 하나가 아홉 장을 모두 지나간다.

## 조작

넘기기는 화살표, 스페이스, Enter, PageUp/PageDown. 소리는 없다.

| 장 | 만질 것 |
|---|---|
| 1 | 과녁(물결의 출발점) 둘을 끌면 무늬 전체가 다시 짜인다. 포인터를 움직이면 시점이 기운다 |
| 2 | 검은 벽을 좌우로 끌면 두께가 바뀐다. 공은 대개 튕기고 벽 너머로 옅은 공만 스민다. 확률만큼 가끔 통과하며, 벽이 얇으면 잦아진다 |
| 3 | 점 위를 지나가면 줄무늬가 검정이나 흰색 하나로 무너진다. 10초쯤 뒤 되돌아온다 |
| 4 | 옆으로 끌면 부품이 두 배씩 늘어 무늬가 겹치고, 하나라도 틀릴 확률이 오른다(우리 계산) |
| 5 | 3×3, 5×5, 7×7을 누르면 그릇이 깊어지고 공이 작아진다. 화면에서 공의 넓이가 한 단계에 2.14배씩 다르다 |
| 6 | 옆으로 끌면 만화경이 돌며 53, 127, 433이 안에서 바깥으로 흘러 나간다 |
| 7 | 깃대를 누르면 그 자리의 이야기가 나온다. 천이 없는 점선 막대도 누를 수 있다 |
| 8 | 옆으로 끌면 2,000만의 원에서 오늘의 105까지 230배 다가간다. 원의 넓이는 실제 비율 |
| 9 | 줄을 건드리면 물결 둘이 양쪽에서 와 만나고, 그 자리에 첫 장의 무늬가 잠깐 피었다 사라진다 |

움직임 줄이기(`prefers-reduced-motion`)를 켠 컴퓨터에서는 오프닝의 비행과 넘김을 건너뛰고 멈춘 장면으로 바로 간다. 오프닝과 넘김은 0.05초 간격 그림으로 번쩍임을 재며 만들었다. 한 자리의 명암이 1초에 세 번 넘게 번쩍이는 넓이가 어느 1초에도 화면의 25%를 넘지 않게 했다(우리 측정이며 의학 판정이 아니다).

## 레퍼런스

확인 정도는 레퍼런스를 조사한 단계의 기록이다. 코드를 옮겨 쓰지 않고 생각만 가져왔다.

| 번호 | 이름 | 날짜 | 주소 | 쓴 곳 | 확인 |
|---|---|---|---|---|---|
| st6 | Ripple Tank (Shader Core), Ahmed Raza | 2026-12-02 | https://www.npmjs.com/package/@shader-core/layers | 1: 두 파원의 고리, 부채용 배수를 따로 두기. 2: 세기가 줄 굵기가 되는 표현 | 코드를 읽음 |
| np26 | krestianstvo-wavefront-evaluator, Nikolay Suslov | 2026-12-27 | https://wavefront.krestianstvo.org | 1: 간섭무늬에서 글자가 나타난다는 발상 | 코드를 읽음 |
| mo3 | GL Transitions HyperbolicMosaic, gre | 2026-11-20 | https://gl-transitions.com/editor/HyperbolicMosaic | 6: 거울로 접힌 칸이 가장자리로 이어지는 짜임 | 코드를 읽음 |
| ui17 | SwayKit Kaleidoscope, hafzism | 2026-12-26 | https://swaykit.vercel.app/components/kaleidoscope/ | 6: 끌어서 돌리는 만화경 | 코드를 읽음 |
| ex35 | @lumaform/orb superposition, Ahmet Bektes | 2026-12-13 | https://orb.lumaform.xyz | 3: 재는 순간 무너졌다가 되돌아오는 점 | 코드를 읽음 |
| ex36 | @flare-engine/simulation, Grzegorz Otto | 2026-12-22 | https://github.com/grzott/flare-engine | 9: 너비가 있는 물결 꾸러미 | 코드를 읽음 |
| tj11, ui18, tj1, im10, mo9 | Holotope, Prism Optics, PrismaticGlass, hadronz, GoldenAngle | 2026-11~12 | 배정된 참고 | 살펴보았으나 쓰지 않음 | 코드를 읽음 |

## 사실의 출처

| 장 | 내용 | 출처 |
|---|---|---|
| 1, 9 | 파인먼의 문장(1981년 5월 MIT 엔디콧 하우스 강연, 1982년 게재). 이 문장을 옮긴 논문으로 확인했고 구두점은 판본마다 다를 수 있다. 번역은 우리가 했다 | 프레스킬, 2021, https://arxiv.org/abs/2106.10522 |
| 2 | 거시적 양자 터널링, 노벨물리학상 | 노벨재단, 2025-10-07, https://www.nobelprize.org/prizes/physics/2025/press-release/ ; 케임브리지대, 2025, https://www.cam.ac.uk/research/news/cambridge-alumnus-awarded-2025-nobel-prize-in-physics |
| 3, 8 | 윌로의 물리 큐비트 105개 | 구글, https://blog.google/technology/research/quantum-echoes-willow-verifiable-quantum-advantage/ |
| 4 | 1995년의 오류 정정 | https://arxiv.org/pdf/quant-ph/9712048 , https://www.preskill.caltech.edu/pubs/preskill-1998-reliable.pdf |
| 5 | 0.143%(거리 7, 물리 큐비트 101개), 단계마다 2.14배 억제 | 구글, 2024-08, https://arxiv.org/abs/2408.13687 |
| 6 | 99.9995%, 100만 번에 약 5번(회사 발표) | The Quantum Insider, 2026-10-19, https://thequantuminsider.com/2026/10/19/quantinuum-reports-a-10x-reduction-in-logical-error-rate-on-helios/ |
| 6 | 53, 127, 433 큐비트 | https://en.wikipedia.org/wiki/List_of_quantum_processors , https://spectrum.ieee.org/ibm-quantum-computer-osprey |
| 7 | IBM 스타링(회사 목표) | IBM, 2025-06-10, https://www.ibm.com/quantum/blog/large-scale-ftqc |
| 7 | 퀀티넘 실시간 해독, 첫 오류 내성 기계 아폴로의 2029년 목표(회사 발표) | 2026-12-02, https://www.prnewswire.com/news-releases/quantinuum-demonstrates-first-fault-tolerant-quantum-computation-enabled-by-real-time-gpu-decoding-302955100.html |
| 7 | 마요라나 2와 비판 | 2026-06-02, https://thequantuminsider.com/2026/06/02/microsoft-reports-advances-in-majorana-2-following-debate-over-last-years-topological-claims/ , https://postquantum.com/industry-news/microsoft-majorana-2-analysis/ |
| 7 | IBM 쿠카부라가 11월의 새 로드맵에서 빠졌다는 분석. IBM의 설명은 찾지 못했다 | https://postquantum.com/engineering-news/ibm-quantum-roadmap-kookaburra/ |
| 7 | KISTI, KRISS 계획 | ZDNet Korea, 2025-03-12, https://zdnet.co.kr/view/?no=20250312153113 ; 2026-09-04, https://zdnet.co.kr/view/?no=20260904121201 |
| 8 | RSA-2048 추정 2,000만(2019)에서 100만 미만(2025) | 구글, 2025-05, https://blog.google/security/tracking-cost-of-quantum-factori/ |
| 8 | 256비트 타원곡선 추정 50만 미만 | 구글, 2026-03-31, https://research.google/blog/safeguarding-cryptocurrency-by-disclosing-quantum-vulnerabilities-responsibly/ |

우리 계산: 2장의 확률은 두께에 따라 지수로 줄어드는 모양만 옮긴 것으로, 노벨상 실험의 값이 아니다. 4장은 부품 하나가 100번에 한 번 틀린다고 놓고 1 − 0.99ⁿ으로 셈했다. 5장의 3×3(0.655%)과 5×5(0.306%)는 0.143%에 2.14를 곱해 거꾸로 셈한 값이다. 8장의 배율은 원의 넓이를 큐비트 수에 맞춘 결과다. 3장의 점 배치와 떨림은 도식이다.

## 글꼴과 라이브러리

Orbit(Google Fonts, 제목), KBIZ 한마음고딕(눈누, 본문), three.js 0.188. 모두 파일 안에 들어 있어 인터넷 없이 열린다.

비공식 발표 자료. 각 회사·기관과 관계없음. 사실은 2026-12-27 기준, 표기된 출처를 따름.
