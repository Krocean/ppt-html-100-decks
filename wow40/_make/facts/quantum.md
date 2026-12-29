# 양자컴퓨터 2026 — 틀리면서 맞아 가는 기계
slug: quantum
한 줄: 자연이 계산하는 방식(중첩과 얽힘)을 그대로 빌려 쓰되, 쉴 새 없이 생기는 오류를 스스로 고치는 기계를 만드는 일.
왜 지금: 2024년 말 구글이 "키울수록 오류가 줄어드는" 문턱을 넘었고, 2025년 노벨물리학상이 이 회로의 뿌리에 돌아갔다. 2026년 10월 19일 퀀티넘은 논리 충실도 99.9995%를, 12월 2일에는 실시간 해독을 붙인 내결함성 계산을 발표했다. IBM·퀀티넘·마이크로소프트가 모두 2029년을 목표로 적었다.
듣는 사람이 얻는 것: "큐비트가 몇 개인가"보다 "키울수록 오류가 줄어드는가"를 묻는 법.

(인용은 검색 결과에 보인 문장이다. 원문 페이지를 직접 열어 대조하지는 못했다.)

## 철학 (원문 인용)
- ★ "Nature isn't classical, dammit, and if you want to make a simulation of Nature, you'd better make it quantum mechanical, and by golly it's a wonderful problem because it doesn't look so easy." — 리처드 파인먼, "Simulating Physics with Computers", MIT 엔디콧 하우스 강연 1981-05, 학술지 게재 1982. 이 문장을 옮긴 논문 https://arxiv.org/pdf/2106.10522 , 원 논문 사본 https://cqi.inf.usi.ch/qic/Feynman1982.pdf (구두점은 판본마다 조금 다를 수 있음)
  (번역) "자연은 고전적이지 않다고, 젠장. 자연을 흉내 내고 싶다면 양자역학적으로 만드는 게 좋을 것이다. 그리고 이건 정말 멋진 문제다. 그리 쉬워 보이지 않으니까."
- "for the discovery of macroscopic quantum mechanical tunnelling and energy quantisation in an electric circuit" — 노벨물리학상 선정 이유, 2025-10-07, https://www.nobelprize.org/prizes/physics/2025/press-release/
  (번역) "전기 회로에서 거시적 양자 터널링과 에너지 양자화를 발견한 공로"
- "the 100-qubit quantum computer will not change the world right away" — 존 프레스킬, "Quantum Computing in the NISQ era and beyond", 2018, https://arxiv.org/abs/1801.00862
  (번역) "100큐비트 양자컴퓨터가 당장 세상을 바꾸지는 않을 것이다"
- "we don't know how to simulate a quantum computer using a digital computer" — 프레스킬, 같은 논문, 2018, https://arxiv.org/abs/1801.00862 (문장 일부. 양자컴퓨터가 강력하다고 보는 가장 설득력 있는 근거로 든 말)
  (번역) "우리는 디지털 컴퓨터로 양자컴퓨터를 흉내 내는 법을 모른다"
- "This is an exciting moment for neutral-atom quantum computing" — 마누엘 엔드레스(칼텍), 2025-09-24, https://www.pma.caltech.edu/news/caltech-team-sets-record-with-6100-qubit-array
  (번역) "중성원자 양자컴퓨팅에 설레는 순간이다"

## 숫자 (화면에 크게 쓸 것)
### 전환점 — 키웠는데 오류가 줄었다
- 3×3 → 5×5 → 7×7, 단계마다 오류 약 절반(2.14배 억제) | 구글 윌로의 논리 큐비트 크기와 오류 | 2024-12 | https://blog.google/innovation-and-ai/technology/research/google-willow-quantum-chip/ , https://arxiv.org/pdf/2412.14703 | 네이처 게재
- 0.143% | 거리 7(물리 큐비트 101개) 논리 큐비트의 한 주기 오류율 | 2024 | https://arxiv.org/html/2408.13687v1 | 논문
- 2.4배 | 논리 큐비트 수명 ÷ 가장 좋은 물리 큐비트 수명 | 2024 | https://arxiv.org/pdf/2412.14703 | 논문
- 0.0772% (7.72×10⁻⁴) | 강화학습으로 계산 중 스스로 조율한 윌로의 주기당 논리 오류율 | 2026-07 보도 | https://quantum-brief.com/blog/news-2026-07-17-google-rl-error-correction/ | 2차 보도(네이처 논문을 전함)
- 99.9995% (100만 번에 약 5번 오류) | 퀀티넘 헬리오스 논리 충실도. 부호를 한 단계 키울 때마다 오류 12분의 1 | 2026-10-19 | https://thequantuminsider.com/2026/10/19/quantinuum-reports-a-10x-reduction-in-logical-error-rate-on-helios/ | 회사 발표
### 큐비트 수의 역사 (물리 큐비트, 방식이 달라 성능 순위 아님)
- 53 (구글 시커모어, 2019) → 65 (IBM 허밍버드, 2020) → 127 (이글, 2021) → 433 (오스프리, 2022) → 6,100 원자 배열(칼텍, 2025-09) | https://en.wikipedia.org/wiki/List_of_quantum_processors 계열 목록, https://spectrum.ieee.org/ibm-quantum-computer-osprey , https://www.pma.caltech.edu/news/caltech-team-sets-record-with-6100-qubit-array | 기관 발표. 6,100은 범용 계산기가 아니라 원자 배열 시연
- 98 대 105 | 퀀티넘 헬리오스(이온) 대 구글 윌로(초전도) 물리 큐비트. 수가 적어도 오류율은 다르다 | 2025~2026 | https://arxiv.org/abs/2511.05465v1 , https://blog.google/technology/research/quantum-echoes-willow-verifiable-quantum-advantage/ | 회사·논문
- 약 1,457개 → 1개 | 구글이 말한 "100만 분의 1 오류" 논리 큐비트 하나에 필요한 물리 큐비트 | 2024 보도 | https://www.livescience.com/technology/computing/google-willow-quantum-computing-chip-solved-a-problem-the-best-supercomputer-taken-a-quadrillion-times-age-of-the-universe-to-crack | 추정
### 암호
- 2,000만 → 100만 미만 | RSA-2048 을 깨는 데 필요한 잡음 있는 큐비트 추정(2019 → 2025-05). 100만 개로 일주일 | https://blog.google/security/tracking-cost-of-quantum-factori/ | 이론 추정
- 50만 미만, 몇 분 | 256비트 타원곡선 암호에 대한 추정 | 2026-03-31 | https://research.google/blog/safeguarding-cryptocurrency-by-disclosing-quantum-vulnerabilities-responsibly/ | 이론 추정. 윌로는 105개
### 약속
- 논리 큐비트 200개, 연산 1억 번, 2029년 | IBM 스타링 목표 | 2025-06-10 | https://www.ibm.com/quantum/blog/large-scale-ftqc | 회사 목표

## 어떻게 작동하나 / 무슨 일이 있었나
- 1980년대: 1984~85년 버클리에서 클라크·드보레·마르티니스가 손에 들 수 있는 크기의 초전도 회로에서 양자 터널링과 띄엄띄엄한 에너지를 보였다. https://www.cam.ac.uk/research/news/cambridge-alumnus-awarded-2025-nobel-prize-in-physics
- 그 조지프슨 접합 회로가 오늘날 초전도 큐비트의 선조가 됐다. https://newscenter.lbl.gov/2026/01/08/how-john-clarkes-nobel-prize-winning-research-paved-the-way-for-quantum-computing/
- 1995년 중반만 해도 양자 오류 정정이 되는지 분명하지 않았다. 그해 가을 쇼어와 스틴이 부호가 존재함을 보였다. https://arxiv.org/pdf/quant-ph/9712048 , https://www.preskill.caltech.edu/pubs/preskill-1998-reliable.pdf
- 쇼어의 첫 부호는 큐비트 아홉 개로 하나를 지킨다. https://en.wikipedia.org/wiki/Shor_code
- 문턱 정리: 부품 오류율이 어떤 값보다 낮으면, 부호를 키울수록 전체 오류를 얼마든지 줄일 수 있다. 문턱 위에서는 키울수록 나빠진다. https://en.wikipedia.com/wiki/Threshold_theorem
- 그래서 윌로가 전환점이다. 큐비트를 더 넣었더니 오류가 늘지 않고 줄었다. https://research.google/blog/making-quantum-error-correction-work/
- 2025-10-22 구글 "퀀텀 에코스": 최고 고전 알고리즘보다 1만3천 배 빨랐고 다른 양자컴퓨터로 검증할 수 있다고 주장했다(네이처 게재, 비교는 구글의 추정). https://blog.google/technology/research/quantum-echoes-willow-verifiable-quantum-advantage/
- IBM 은 2026-11 개발자 행사에서 연구계가 올해 양자 이점에 도달했다고 썼다. 한 보도는 520큐비트 나이트호크 r3 도 발표됐다고 전한다. https://ibm.com/quantum/blog/qdc-2026 , https://quantumcomputingreport.com/ibm-unveils-520-qubit-nighthawk-r3-processor-1040-qubit-linked-roadmap-and-managed-hybrid-workflows-at-qdc-2026/amp/
- IBM 쿠카부라(오류 정정 정보를 저장하고 처리하는 첫 모듈)는 2026년 예정이었으나 11월 발표에서 보이지 않았다는 분석이 있다. https://postquantum.com/engineering-news/ibm-quantum-roadmap-kookaburra/
- 퀀티넘: 98큐비트에서 논리 큐비트 48개(2025-11). 2026-06-04 나스닥 상장, 공모가 60달러, 16억8천만 달러 조달. https://www.constellationr.com/blog-news/insights/quantinuum-launches-helios-quantum-computer-touts-fidelity-enterprise-customers , https://thenextweb.com/news/quantinuum-prices-its-ipo-at-1-68bn-setting-a-new-bar-for-quantum
- 퀀티넘 2026-12-02: GPU 로 오류를 실시간 해독하며 범용 내결함성 논리 계산을 했다고 발표("업계 최초"는 회사 주장). https://www.prnewswire.com/news-releases/quantinuum-demonstrates-first-fault-tolerant-quantum-computation-enabled-by-real-time-gpu-decoding-302955100.html
- 마이크로소프트 2026-06-02: 마요라나 2, 평균 수명 20초 주장(마요라나 1은 1~12밀리초), 목표 2029년. https://thequantuminsider.com/2026/06/02/microsoft-reports-advances-in-majorana-2-following-debate-over-last-years-topological-claims/
- 한국: KRISS 는 20큐비트 클라우드 시연(2025-03)에 이어 50큐비트급을 2026년 연말께 시연하겠다고 했다(완성 기한 2027-03). KISTI 는 아이온큐 100큐비트급을 슈퍼컴 "한강"에 이어 2027년 상반기 서비스할 계획. https://zdnet.co.kr/view/?no=20250312153113 , https://zdnet.co.kr/view/?no=20260904121201
- 방어도 시작됐다. NIST 초안은 취약한 암호를 2030년 뒤 폐기 권고, 2035년 뒤 금지로 잡았고, 구글은 자체 전환 시한을 2029년으로 당겼다. https://blog.google/security/tracking-cost-of-quantum-factori/ , https://securityweek.com/google-slashes-quantum-resource-requirements-for-breaking-cryptocurrency-encryption/

## 이야기 뼈대 (9장)
1. "자연은 고전적이지 않다고, 젠장." — 1981년 파인먼의 문장 하나로 시작한다.
2. 손에 쥐는 회로가 벽을 통과했다 — 1985년 버클리, 40년 뒤 노벨상.
3. 이 기계는 태어날 때부터 틀린다 — 큐비트는 건드리기만 해도 무너진다.
4. 더 많이 넣으면 더 많이 틀리는 것이 상식이었다 — 1995년까지 고칠 수 있는지조차 몰랐다.
5. 문턱을 넘자 상식이 뒤집혔다 — 3×3, 5×5, 7×7. 커질수록 오류가 절반씩.
6. 그래서 숫자를 읽는 법이 바뀌었다 — 53·127·433보다 중요한 것은 100만 번에 다섯 번.
7. 2029년에 여러 깃발이 꽂혀 있다 — IBM·퀀티넘·마이크로소프트의 약속, 아직 빈칸인 것들, 한국의 자리.
8. 자물쇠는 기계보다 먼저 바꿔야 한다 — 2,000만 → 100만 → 50만. 날짜는 모르지만 방향은 안다.
9. 쉬워 보이지 않아서 멋진 문제다 — 파인먼 문장의 뒷부분으로 돌아온다.

## 눈으로 보여 줄 것
- 시각 은유 1: 물결 두 개가 겹쳐 어떤 곳은 커지고 어떤 곳은 사라지는 간섭 무늬.
- 시각 은유 2: 떨리는 점들의 격자. 점 하나하나는 흔들리는데 격자 전체의 그림은 또렷하게 남는다.
- 시각 은유 3: 벽을 넘지 않고 스며 나오는 공(터널링).
- 눌러 볼 것 1: 격자 3×3 → 5×5 → 7×7 단추. 누를 때마다 논리 오류 막대가 2.14분의 1로 줄어 거리 7에서 0.143%(역산한 앞 단계 값은 "계산값"이라고 표시).
- 끌어 볼 것 2: 물리 큐비트 막대(105 → 50만 → 100만 → 2,000만). 오늘의 기계와 암호 해독 추정 사이의 거리를 눈으로 본다.

## 조심할 것
- 암호가 깨지는 해를 단정하지 말 것. 필요한 큐비트 추정은 이론이고, 현재 기계는 100개 안팎이다. "지금 비트코인이 뚫린다"는 틀린 말.
- 2026년 구글의 새 칩 발표는 찾지 못했다. 2026년 소식은 윌로를 더 잘 쓰는 연구들이다.
- 양자 이점 주장(구글·IBM)은 회사가 낸 비교다. 상업적으로 쓸모 있는 문제에서의 이점과 구분할 것.
- 마요라나 2는 논쟁 중이다. 긴 패리티 수명은 보였지만 큐비트 자체를 증명하지 못했다는 비판이 있다. https://postquantum.com/industry-news/microsoft-majorana-2-analysis/
- 논리 큐비트 수는 세는 방법(오류 난 실행을 버리는지)에 따라 8, 48, 96으로 갈린다. 순위로 쓰지 말 것. https://entangledfuture.com/stack/logical-qubit-record/
- 마이크로소프트와 IBM·퀀티넘의 2029는 같은 뜻의 기계가 아니다.
- "양자컴퓨터는 모든 답을 한꺼번에 계산한다"는 틀린 설명. 프레스킬도 능력에 한계가 있다고 적었다.
- KRISS 50큐비트 연말 시연이 실제로 이뤄졌는지 확인 안 됨. IBM 콘도르(1,121)는 여기서 계획 보도만 보았으므로 수의 역사에서 뺐다.

## 출처
- Quantum computing 40 years later — 프레스킬, arXiv, 2021, https://arxiv.org/pdf/2106.10522
- 노벨물리학상 2025 보도자료 — 노벨재단, 2025-10-07, https://www.nobelprize.org/prizes/physics/2025/press-release/
- Quantum error correction below the surface code threshold — 구글, arXiv 2024-08, https://arxiv.org/html/2408.13687v1
- Meet Willow — 구글, 2024-12, https://blog.google/innovation-and-ai/technology/research/google-willow-quantum-chip/
- Quantum Echoes — 구글, 2025-10-22, https://blog.google/technology/research/quantum-echoes-willow-verifiable-quantum-advantage/
- QDC 2026 — IBM, 2026-11, https://ibm.com/quantum/blog/qdc-2026
- Large-scale FTQC — IBM, 2025-06-10, https://www.ibm.com/quantum/blog/large-scale-ftqc
- Quantinuum 10x — The Quantum Insider, 2026-10-19, https://thequantuminsider.com/2026/10/19/quantinuum-reports-a-10x-reduction-in-logical-error-rate-on-helios/
- Real-time GPU decoding — Quantinuum(PR Newswire), 2026-12-02, https://www.prnewswire.com/news-releases/quantinuum-demonstrates-first-fault-tolerant-quantum-computation-enabled-by-real-time-gpu-decoding-302955100.html
- Majorana 2 — The Quantum Insider, 2026-06-02, https://thequantuminsider.com/2026/06/02/microsoft-reports-advances-in-majorana-2-following-debate-over-last-years-topological-claims/
- Tracking the cost of quantum factoring — 구글, 2025-05, https://blog.google/security/tracking-cost-of-quantum-factori/
- Safeguarding cryptocurrency — 구글, 2026-03-31, https://research.google/blog/safeguarding-cryptocurrency-by-disclosing-quantum-vulnerabilities-responsibly/
- 슈퍼컴 6호기+아이온큐 — ZDNet Korea, 2026-09-04, https://zdnet.co.kr/view/?no=20260904121201
