# 한국의 AI 칩 — 리벨리온과 퓨리오사AI
slug: korean-ai-chips
한 줄: '반항'과 '배신자'라는 이름을 단 한국의 두 회사가, 학습이 아니라 추론에서 전기를 덜 먹는 칩으로 엔비디아에 맞선다.
왜 지금: 2026년 두 회사 모두 양산에 들어갔다(퓨리오사AI 1월, 리벨리온 하반기). 퓨리오사AI는 10월 말 6.2억 달러를 유치했고(기업가치 약 29억 달러), 12월 13일에는 삼성전자가 리벨리온에 약 3,000억 원 투자를 검토한다는 보도가 나왔다. 11월에는 리벨리온이 맞서던 엔비디아와 손을 잡았다.
듣는 사람이 얻는 것: 칩 경쟁을 '더 빠르게'가 아니라 '같은 전기로 더 많이'라는 눈으로 보게 된다.

## 철학 (원문 인용)
- ★ "Even if we step into the same ring as NVIDIA and get beaten to death, I want to throw a punch." — 박성현(리벨리온 대표), Dealroom 인용(발언일 확인 안 됨, 2025-12-16 간담회 보도 '맞아 죽더라도 같은 링'과 같은 취지), https://dealroom.co/news/144444-koreas-rebellions-raises-435m-at-2-5b-valuation-to-take-on-nvidia/
  (번역) 엔비디아와 같은 링에 올라 맞아 죽더라도, 주먹 한 번은 뻗어 보고 싶다.
- ★ "죽어도 글로벌에서 엔비디아와 경쟁하다 죽겠다" — 박성현, 창업 5주년 기자간담회, 2025-12-16, 바이라인네트워크 기사 제목, https://byline.network/2025/12/16-574-2/
- "We respect the versatility and flexibility of Nvidia's ecosystem, but Rebellions has focused exclusively on inference efficiency." — 박성현, 서울포럼 2026, 2026-05-28 보도, https://en.sedaily.com/news/2026/05/28/rebellions-ceo-park-npu-era-will-break-nvidias-monopoly
  (번역) 엔비디아 생태계의 범용성과 유연성을 존중한다. 그러나 리벨리온은 오직 추론 효율에만 집중했다.
- ★ "The essence of AI computing is energy efficiency" — 백준호(퓨리오사AI 대표), 한경협 제주포럼, 2026-07, https://en.fnnews.com/news/202607161504003484 또는 https://koreatimes.co.kr/business/companies/20260716/ais-future-hinges-on-smarter-users-better-chips-new-business-models (두 매체 묶음 결과에서 확인)
  (번역) AI 컴퓨팅의 본질은 에너지 효율이다.
- "The AI data centers of 2036 won't be filled with GPUs" — 백준호, TechRadar 인터뷰 제목(날짜 확인 안 됨), https://www.techradar.com/pro/the-ai-data-centers-of-2036-wont-be-filled-with-gpus-furiosaais-ceo-on-the-future-of-silicon
  (번역) 2036년의 AI 데이터센터는 GPU로 채워져 있지 않을 것이다.
- "Now with this investment, we will ramp up RNGD production and build our third-generation chip for frontier agentic models." — 백준호, 시리즈D 발표, 2026-10-28~29, https://convergedigest.com/furiosaai-raises-620m-ai-inference-silicon/
  (번역) 이번 투자로 레니게이드 생산을 늘리고, 최첨단 에이전트 모델을 위한 3세대 칩을 만들겠다.
- "Today's announcement marks a turning point, opening a new chapter for sovereign AI by connecting Korea's AI silicon and models with global systems technology." — 박성현, 엔비디아 뉴스룸, 2026-11-08, https://nvidianews.nvidia.com/news/nvidia-rebellions-and-sk-telecom-announce-collaboration-to-advance-sovereign-ai-infrastructure-with-nvidia-nvlink-fusion
  (번역) 오늘 발표는 전환점이다. 한국의 AI 반도체와 모델을 세계의 시스템 기술과 이어 소버린 AI의 새 장을 연다.

## 숫자 (화면에 크게 쓸 것)
- 8억 달러(약 1조 2천억 원) | 메타의 퓨리오사AI 인수 제안, 거절 | 2025-03-24 | https://techcrunch.com/2025/03/24/ai-chip-startup-furiosaai-reportedly-turns-down-800m-acquisition-offer-from-meta/ | 언론 보도(양사 공식 확인 안 함)
- 8억 달러 → 약 29억 달러(3.8조 원) | 거절한 값 → 19개월 뒤 기업가치 | 2025-03 → 2026-10 | https://www.digitaltoday.co.kr/en/view/121000/furiosaai-raises-820-billion-won-series-d-valued-at-3-8-trillion-won | 회사 발표
- 180W | 레니게이드(RNGD) 카드 한 장의 전력. FP8 512 TFLOPS, HBM3 48GB, 약 1.5TB/s | 2026 | https://furiosa.ai/renegade-spec | 회사 사양
- 3kW vs 10kW 이상 | 레니게이드 8장 서버 vs 엔비디아 DGX H100 | 2025 | https://furiosa.ai/nxt-rndg-server , https://benzinga.com/z/47886378 | 회사 비교. 3kW는 4장 측정값을 8장으로 환산한 것(https://furiosa.ai/rngd)
- 2.25배 | LG AI연구원이 엑사원으로 잰 GPU 대비 와트당 추론 성능 | 2025-07 | https://www.theregister.com/2025/07/22/sk_furiosa_ai_lg/ | 고객사 측정(비교 GPU 조건 불분명)
- 4,000장 → 20,000장 → 40,000장 이상 | 1월 첫 인도 → 2026 생산 목표 → 2027 확보 목표 | 2026 | https://zdnet.co.kr/view/?no=20260402154318 , https://convergedigest.com/furiosaai-raises-620m-ai-inference-silicon/ | 회사 목표(연말 달성 여부 확인 안 됨)
- 4개 × 320mm² | 리벨100: NPU 칩렛 4개를 UCIe로 연결, 각각 12단 HBM3E 36GB → 합 144GB, FP8 2 PFLOPS | 2026-02 ISSCC | https://www.tomshardware.com/tech-industry/semiconductors/isscc-2026-rebellions-ucie-rebel-100 | 회사·학회 논문
- 103억 → 320억 원 | 리벨리온 매출 2024 → 2025. 같은 해 순손실 2,069억 원 | https://zdnet.co.kr/view/?no=20260415160608 , https://www.dhilbo.co.kr/news/articleView.html?idxno=2718 | 감사보고서 기준 보도
- 3.4조 → 약 5조 원 | 리벨리온 기업가치 2026-03 → 2026-12(삼성 투자 '검토' 기준 추정) | https://www.hankyung.com/article/2026121367991 | 언론 보도, 미확정
- 40여 대, 200억 원 이상 | 리벨100 서버 SKT 공급 계약 | 2026-11 | https://www.hankyung.com/article/2026112349541 | 언론 보도

## 어떻게 작동하나 / 무슨 일이 있었나
- 리벨리온(Rebellions)은 '반항·저항'. 모범생 같지는 않지만 혁신적이라는 뜻을 담았다는 설명. https://byline.network/2021/12/17-168/
- 퓨리오사AI는 영화 〈매드맥스: 분노의 도로〉의 주인공에서 이름을 땄고, 칩 이름 RNGD는 '레니게이드(renegade)'를 줄인 것. https://www.techspot.com/news/110791-startup-furiosaai-moves-toward-mass-production-ai-chip.html
- 두 회사 모두 '추론'에 집중한다. 학습은 GPU가, 매일 답하는 일은 전용 칩이 더 적은 전기로 한다는 전략. https://en.sedaily.com/news/2026/05/28/rebellions-ceo-park-npu-era-will-break-nvidias-monopoly
- 백준호는 삼성전자·AMD 출신으로 2017년 창업. https://demoday.co.kr/funding/insights/118
- 박성현은 MIT 박사로 인텔·스페이스X·모건스탠리를 거쳤다. https://magazine.hankyung.com/job-joy/article/202312213891d
- 2025-03-24 백준호는 사내 공지로 메타와 협상하지 않겠다고 알렸다. 현지 보도는 가격보다 인수 뒤 사업 방향과 조직을 둘러싼 이견을 이유로 전한다. https://www.mt.co.kr/future/2025/03/24/2025032416054252400 , https://techcrunch.com/2025/07/21/instead-of-selling-to-meta-ai-chip-startup-furiosaai-signed-a-huge-customer
- 2025-07 LG AI연구원이 엑사원용으로 레니게이드를 채택. 같은 TechCrunch 기사.
- 2026-01 TSMC에서 첫 4,000장을 받아 양산 시작. 이후 삼성SDS 클라우드에 탑재. https://www.thelec.kr/news/articleView.html?idxno=54520
- 2026-07-07 포르투갈 리스본의 에퀴닉스 데이터센터에 설치 시작, 유럽 첫 거점. https://theregister.com/ai-and-ml/2026/07/07/south-korean-chip-startup-furiosaai-invades-european-datacenters/5267884
- 리벨100은 삼성전자 4나노로 만들며 2026년 하반기 양산에 들어갔다. https://www.hankyung.com/article/2026112349541
- 2026-11-08 엔비디아·리벨리온·SKT 협력: 차세대 R200을 NVLink Fusion으로 엔비디아 시스템에 연결, 2028년 배치 목표. https://nvidianews.nvidia.com/news/nvidia-rebellions-and-sk-telecom-announce-collaboration-to-advance-sovereign-ai-infrastructure-with-nvidia-nvlink-fusion
- 상장: 두 회사 모두 아직 비상장. 리벨리온은 2027년 상장 목표로 연말 예비심사 청구가 해를 넘기게 됐다는 보도, 시장(코스피/코스닥)도 미정. https://v.daum.net/v/4m8ehShDwy , https://www.mt.co.kr/en/future/2026/10/27/2026101117254365514
- 퓨리오사AI는 실적을 억지로 맞추기보다 기술로 매출을 낸 뒤 상장에 도전하겠다는 입장. 디일렉은 2027~2028년 검토로 보도. https://www.ebn.co.kr/news/articleView.html?idxno=1697476 , https://www.thelec.kr/news/articleView.html?idxno=57115
- 퓨리오사AI 3세대 칩은 TSMC 2나노·HBM4, 브로드컴 공동 개발. 양산 목표 2028년. https://www.jonpeddie.com/news/furiosaai-raises-620-million-for-rngd/

## 이야기 뼈대 (8~9장)
1. 1조 2천억 원에, 아니오 — 2025-03-24, 메타의 제안을 거절한 날.
2. 이름부터 반항이다 — Rebellions, Furiosa, Renegade.
3. AI의 진짜 병은 전기다 — 답 하나마다 전기를 쓴다.
4. 180와트로 하는 일 — 카드 한 장, 서버 3kW vs 10kW 이상.
5. 넷이 하나처럼 — 리벨100의 칩렛 네 조각.
6. 증명은 고객이 한다 — LG 2.25배, SKT 40여 대, 리스본.
7. 적의 손을 잡다 — 2026-11 엔비디아와 NVLink Fusion.
8. 아직 증명하지 못한 것 — 매출 320억, 순손실 2,069억, 미뤄진 상장.
9. 주먹은 뻗었다 — 남는 물음: 이기는 것과 링에 남는 것 중 무엇이 승리인가.

## 눈으로 보여 줄 것
- 시각 은유: ① 거대한 불길 옆에서 같은 밝기를 내는 작은 푸른 불꽃(열 vs 빛) ② 한 방향으로 흐르는 입자 떼를 거슬러 가는 두 개의 점 ③ 네 조각 타일이 맞물리며 한 장의 빛나는 판이 되는 장면
- 만져 볼 것: ① 전력 예산 슬라이더: kW를 정하면 레니게이드 서버(3kW)와 DGX H100(10kW 이상)이 몇 대 들어가는지(회사 비교값임을 표기) ② '팔까, 말까' 버튼: 8억 달러를 받는 선택과 거절 뒤 가치 변화 시계열

## 조심할 것
- 성능 비교는 대부분 회사 주장. 독립 벤치마크는 확인 안 됨. 'H100 대비 와트당 3배'(회사)와 '2.25배'(LG)는 비교 조건이 다르다.
- 리벨100 전력: 600W로 보도되지만 무엇의 전력인지 매체가 엇갈린다(칩 vs 보드). Tom's Hardware는 H200과 비슷한 성능을 더 낮은 전력으로 내되 실리콘은 훨씬 많이 쓴다고 적었다.
- 삼성의 리벨리온 투자는 '검토 중'. 5조 원은 확정된 가치가 아니다.
- "두 회사 2026년 말 상장"은 사실이 아니다.
- '아톰' 이름의 유래, 스타워즈 연관설은 확인 안 됨. 쓰지 않는다.
- 매드맥스 이미지·로고를 베끼지 않는다.
- 백준호 이름의 영어 표기는 June Paik.
- 자료는 검색 결과 발췌 기준.

## 출처
- FuriosaAI rejects Meta — Bloomberg, 2025-03-24, https://www.bloomberg.com/news/articles/2025-03-24/ai-chip-startup-furiosaai-rejects-meta-s-800-million-offer
- LG and FuriosaAI — The Register, 2025-07-22, https://www.theregister.com/2025/07/22/sk_furiosa_ai_lg/
- ISSCC 2026 Rebel 100 — Tom's Hardware, 2026, https://www.tomshardware.com/tech-industry/semiconductors/isscc-2026-rebellions-ucie-rebel-100
- 신제품 앞세운 국산 AI칩 — 한국경제, 2026-11-23, https://www.hankyung.com/article/2026112349541
- 삼성전자, 리벨리온 3000억 투자 검토 — 한국경제, 2026-12-13, https://www.hankyung.com/article/2026121367991
- 몸값 5조 리벨리온 — 비즈워치, 2026-12-17, https://news.bizwatch.co.kr/article/mobile/2026/12/17/0017
- FuriosaAI Closes $620M Series D — StorageNewsletter, 2026-12-16, https://www.storagenewsletter.com/2026/12/16/furiosaai-closes-620m-series-d-to-scale-efficient-production-ready-ai-inference/
