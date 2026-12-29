# OpenAI Voyager 와 GPT-Ada
slug: openai-voyager
한 줄: OpenAI 가 사내에서만 쓰던 미공개 모델을 고른 기업과 연구기관에만 먼저 열어 주는 초대제 프로그램이고, 그 첫 모델이 GPT-Ada 다.
왜 지금: 2026-12-21(월)에 발표됐다. "가장 강한 모델은 모두에게 나오지 않는다"는 배포 방식이 처음으로 이름을 얻었고, 발표 당일부터 기술에 대한 놀라움과 접근 방식에 대한 비판이 같이 터졌다. 가격, 선정 기준, 일반 공개일은 모두 미정이다(2026-12-27 현재 확인된 범위).
듣는 사람이 얻는 것: GPT-Ada 가 실제로 무엇을 했다고 하는지, 그 숫자가 누구 말인지, 문이 닫혀 있다는 사실이 왜 뉴스인지 구분할 수 있게 된다.

## 철학 (원문 인용)
- ★ "We're extending the frontier of AI beyond our lab" — OpenAI 개발자 커뮤니티 공지, 2026-12-21, https://community.openai.com/t/introducing-openai-voyager-and-gpt-ada/1444596
  (번역) 우리는 AI 의 최전선을 우리 연구실 밖으로 넓히고 있다.
  주의: 한 검색에서 이 문장이 커뮤니티 공지의 첫머리로 나왔고, 다른 검색에서는 "OpenAI 자신의 표현에 가깝다"고 재확인됐다. 본 페이지(openai.com/index/voyager)의 첫 문장과는 다르다.
- "already been transformative" — OpenAI 발표, GPT-Ada 의 사내 효과를 두고. CNBC 인용, 2026-12-21, https://www.cnbc.com/2026/12/21/openai-launches-voyager-program-select-companies-researchers.html
  (번역) (사내에서) 이미 변화를 일으켰다.
- "commitment to broadly accessible AI hasn't changed" — OpenAI 가 Axios 에 한 답으로 보도됨, 2026-12-21, 2차 인용: https://venturebeat.com/technology/openai-unveils-powerful-new-model-gpt-ada-for-math-chip-and-game-design-but-only-available-to-selected-enterprises-in-new-voyager-program 및 관련 보도
  (번역) 널리 쓸 수 있는 AI 에 대한 약속은 바뀌지 않았다.
  주의: 어느 기사에서 나온 문장인지 검색 결과가 뒤섞여 있다. "OpenAI 가 언론에 한 답"까지만 적는다.
- "It certainly is not our cheapest model to serve" — Greg Brockman(OpenAI 사장), 2026-12-21 보도, https://betanews.com/article/gpt-ada-model-openai-voyager/ 등
  (번역) 돌리는 데 가장 싼 모델은 분명히 아니다.
- "GPT-Ada through Voyager has demonstrated abilities on complex silicon design tasks that, for us, have not been possible with previous models" — Alex Starr(AMD), OpenAI 발표에 실린 파트너 말, 2026-12-21, https://openai.com/index/voyager/
  (번역) Voyager 로 쓴 GPT-Ada 는 복잡한 반도체 설계 과제에서, 우리에게는 이전 모델로 불가능했던 능력을 보여 줬다.
- "The most exciting thing might be how many ideas we can now just try" — Daniel Vogel(Epic Games COO), 2026-12-21, https://wccftech.com/epic-games-coo-says-game-development-will-never-be-the-same-as-openai-gpt-ada-builds-a-3d-platformer-in-2-weeks/
  (번역) 가장 신나는 건, 이제 그냥 해 볼 수 있는 아이디어가 얼마나 많아졌느냐일지 모른다.
- 비판: "OpenAI's Voyager Is a Velvet Rope, Not a Product" — StartupHub.ai 기사 제목, 2026-12, https://www.startuphub.ai/ai-news/artificial-intelligence/2026/openai-s-voyager-is-a-velvet-rope-not-a-product
  (번역) OpenAI 의 Voyager 는 제품이 아니라 벨벳 로프다. (벨벳 로프 = 클럽 입구의 출입 통제선)
- 비판: "OpenAI's Gated Program "Voyager" is the Exact Opposite of Open" — Business Insider 계열 기사 제목(Yahoo Finance 게재), 2026-12, https://finance.yahoo.com/technology/ai/articles/openai-gated-program-voyager-exact-193131799.html
  (번역) OpenAI 의 출입 통제 프로그램 Voyager 는 '오픈'의 정반대다.

## 숫자 (화면에 크게 쓸 것)
- 5.0배 | GPT-Ada 가 설계한 64비트 RISC-V CPU 코어의 추정 처리량(기준 코어 대비, 평균, 최대 추론 설정). 같은 과제에서 GPT-6.3 Astra 2.1배, GPT-6.2 Astra 1.6배 | 2026-12-21 | https://alphasignal.ai/news/openai-s-gpt-ada-designs-cpus-5x-faster-behind-exclusive-voyager-program , https://www.makeuseof.com/openai-new-model-designed-cpu-core-thats-5x-faster/ | 회사 발표, 시뮬레이션 추정치. ← 가장 좋은 비교 쌍: 1.6 → 2.1 → 5.0
- 90% | 위 과제에서 모든 기준을 통과한 GPT-Ada 설계의 비율 | 2026-12-21 | 같은 출처 | 회사 발표
- 30% 이상 | GPT-Ada 에이전트 팀이 GPU 커널을 고쳐 Codex 안 GPT-6.3 Astra 의 처리량을 올린 폭(지연 시간은 비슷) | 2026-12-21 | https://openai.com/index/voyager/ | 회사 발표
- 1억 달러 → 최소 2,800만 달러 | 같은 트래픽을 처리하는 하드웨어 비용. SemiAnalysis 추정, 특정 토큰 속도에서의 최선값 | 2026-12 | https://tech-insider.org/gpt-ada-voyager-invite-only-no-price-100-million-to-28-million-claim/ | 파트너이기도 한 외부 분석사 추정
- 47/59 → 59/59 | 피아노 치는 로봇이 맞게 친 음. 12개를 놓치던 것이 20분 안에 전부 맞음 | 2026-12-21 | https://note.com/npaka/n/naa92379059ed?hl=en , https://munderdiffl.in/blog/what-can-gpt-ada-do/ | 회사 발표(2차 보도)
- 이틀, 동시에 약 70개 에이전트 | JavaScript 엔진(jillclimb) 제작. 적합성 시험 98% 이상 통과 | 2026-12-21 | https://munderdiffl.in/blog/what-can-gpt-ada-do/ | 회사 발표(2차 보도). 코드 37만 5천 줄 이상, 약 3,000 에이전트-시간이라는 숫자는 각각 한 곳에서만 나옴
- 37.1 대 15.6 | SemiAnalysis GDPx 벤치마크(반도체): GPT-Ada 대 Claude Fable 5.2. 설정이 서로 다름(GPT-Ada 는 persistent 모드) | 2026-12 | https://munderdiffl.in/blog/what-can-gpt-ada-do/ | 외부 벤치마크, 조건 불일치
- 62.6 | Diode 의 PCB Gym 최고난도 점수. 다른 최전선 모델의 두 배 이상이라고 함 | 2026-12 | https://www.iweaver.ai/blog/openai-gpt-ada-voyager/ 등 | 파트너 발표
- 0 | 공개된 가격표, 자격 규칙, 일반 공개 날짜 | 2026-12-27 | https://www.startuphub.ai/ai-news/artificial-intelligence/2026/openai-s-voyager-is-a-velvet-rope-not-a-product | 독립 확인
- 9.3% | Mazda CX-5 의 시뮬레이션 공기 저항 감소. GPT-Ada 가 아니라 'Voyager 후보 모델'의 결과 | 2026-12 | https://theoptimist.news/openai-voyager-gpt-ada-benchmarks/ | 회사 발표, 시뮬레이션

## 어떻게 작동하나 / 무슨 일이 있었나
- 초대제다. 선정된 조직은 Codex, OpenAI API, 파트너 플랫폼에서 GPT-Ada 를 쓴다. 일반 ChatGPT 구독으로는 못 쓴다. https://openai.com/index/voyager/ , https://www.androidheadlines.com/2026/12/openai-launches-voyager-program-with-gpt-ada-ai-model-but-regular-chatgpt-users-cannot-touch-it.html
- OpenAI 는 이것을 단계적 배포(iterative deployment) 원칙의 연장으로 설명한다. https://openai.com/index/voyager/
- 접근 여부는 파트너가 풀려는 문제를 보고 정한다고 했다. https://www.cnbc.com/2026/12/21/openai-launches-voyager-program-select-companies-researchers.html
- 여러 매체에 반복해서 나온 초기 파트너: AMD, Epic Games, Shopify, Mazda, Datadog, Diode Computers, Higgsfield, SemiAnalysis. Unity, Native Foreign, Amersia 도 거론된다. 매체마다 목록이 다르다. https://techcrunch.com/2026/12/21/openai-wants-partners-for-gpt-ada-a-powerful-unreleased-ai-model/ , https://venturebeat.com/technology/openai-unveils-powerful-new-model-gpt-ada-for-math-chip-and-game-design-but-only-available-to-selected-enterprises-in-new-voyager-program
- 칩: 글로 쓴 사양과 면적 제한만 받아 비순차 실행 RV64GC 코어의 RTL 을 만들었고, 시뮬레이션에서 Linux 가 부팅됐다. 실제 실리콘은 만들지 않았다. https://alphasignal.ai/news/openai-s-gpt-ada-designs-cpus-5x-faster-behind-exclusive-voyager-program
- 로봇: 같은 50개 과제에서 실제와 시뮬레이션 모두 이전 OpenAI 모델보다 나았다고 한다. 성공률 숫자는 찾지 못했다. https://openai.com/index/voyager/
- 피아노: 연구자가 연주를 듣고 조언하면 모델이 시뮬레이션에서 손동작을 여러 가지 시험하고 다시 실제 피아노를 쳤다. https://note.com/npaka/n/naa92379059ed?hl=en
- 게임: Unreal Engine 으로 "Bite Size Town"을 처음부터 만들었다. 스테이플러가 물건을 한 입씩 베어 먹으며 커지는 게임이다. 보도는 2주 걸렸다고 적었다. https://openai.com/index/next-generation-game-development/ , https://wccftech.com/epic-games-coo-says-game-development-will-never-be-the-same-as-openai-gpt-ada-builds-a-3d-platformer-in-2-weeks/
- 노트북: 메인보드, 배터리, 냉각, 케이스를 하나의 3D 설계로 묶은 노트북을 설계했다. https://mediasat.info/en/2026/12/21/openai-unveils-gpt-ada-for-complex-engineering-work/
- 안전 등급(Preparedness): 사이버보안 Critical, 생물·화학 High, AI 자기 개선 High. GPT-6.3 Astra 와 같은 등급이라고 한다. https://deploymentsafety.openai.com/gpt-ada
- 외부 평가: 시스템 카드 부록에 SecureBio(생물), Irregular(사이버), Vals AI(AI 연구 자동화) 절이 있다. METR 가 평가했다는 근거는 못 찾았다. https://deploymentsafety.openai.com/gpt-ada
- 돈: Brockman 은 유료로 할 계획이고 수익 배분이 들어갈 수 있다고 말했다. https://www.techtimes.com/articles/332845/20261222/openai-voyager-opens-gpt-ada-model-select-firms-may-take-share-their-revenue.htm
- OpenAI 는 당분간 Voyager 모델을 널리 공개할 계획이 없고, 일부 능력을 다른 모델로 옮기겠다고 했다. https://betanews.com/article/gpt-ada-model-openai-voyager/
- 비판: Axios(12-21)는 OpenAI 와 Anthropic 이 미공개 모델 접근을 유료로 제안했고, 일부 잠재 고객이 이를 강압적이라고 느꼈다고 보도했다(2차 요약으로 확인). https://venturebeat.com/technology/openai-unveils-powerful-new-model-gpt-ada-for-math-chip-and-game-design-but-only-available-to-selected-enterprises-in-new-voyager-program , https://dev.to/max_quimby/the-frontier-goes-private-2ab2
- 이름 Ada: 19세기 수학자 에이다 러브레이스에서 왔다고 여러 2차 매체가 적는다. OpenAI 원문으로는 확인하지 못했다. https://braindetox.kr/posts/openai_voyager_program_gpt_ada.html , https://aibuzz.blog/openai-voyager-explained/
- 이름 Voyager: 탐사선과의 연결을 말한 출처는 **없다**. 다만 사실로서, NASA 보이저 1호는 발표 33일 전인 2026-11-18 에 지구에서 1광일(약 259억 km) 거리에 닿았다. https://www.skyatnightmagazine.com/news/nasa-voyager-1-light-day , https://djmag.com/news/nasa-spacecraft-carrying-music-earth-will-soon-be-one-light-day-away-our-planet

## 이야기 뼈대 (8~9장)
1. 가장 강한 모델이 나왔다. 당신은 쓸 수 없다. — 2026-12-21, 초대장이 있어야 열리는 문.
2. 한 달 전, 진짜 보이저는 빛으로 하루 걸리는 곳에 닿았다 — 11-18, 259억 km. 이름의 연결은 우리 비유라고 밝힌다.
3. 종이 한 장의 사양이 CPU 가 됐다 — 1.6 → 2.1 → 5.0배, 시뮬레이션 속에서 Linux 부팅.
4. 틀린 음 열두 개가 20분 만에 사라졌다 — 피아노 로봇: 듣고, 상상 속에서 연습하고, 다시 친다.
5. 모델이 자기 형제를 더 빠르게 만들었다 — GPU 커널, 처리량 30% 이상.
6. 파트너들이 가져간 것은 답이 아니라 시도 횟수다 — AMD, Epic 의 말.
7. 문을 닫은 이유, 두 가지 설명 — OpenAI: 사이버 Critical 등급과 단계적 배포 / 비판: 벨벳 로프.
8. 아직 비어 있는 세 칸: 가격, 자격, 날짜 — 그리고 모든 숫자에 붙는 '회사 발표' 꼬리표.
9. 최전선이 초대장으로 열린다면, 우리는 어느 쪽에서 배울 것인가 — 남는 물음.

## 눈으로 보여 줄 것
- 시각 은유 1: 점점 멀어지는 빛점과 하루 걸려 돌아오는 신호(거리와 지연).
- 시각 은유 2: 글줄이 배선으로 굳어 회로가 되는 장면(사양 → 코어).
- 시각 은유 3: 화면을 가로지르는 늘어진 붉은 줄 하나. 줄 뒤의 글자는 읽히지만 만질 수 없다.
- 눌러 볼 것 1: 59개 음표. 처음엔 12개가 틀리고, 연습 버튼을 끌면 0이 된다. (어느 음이 틀렸는지는 자료에 없으므로 위치는 도식이라고 표시. 중간 단계 숫자도 만들지 않는다.)
- 눌러 볼 것 2: 1.6 / 2.1 / 5.0배 막대를 끌어 같은 시간에 처리하는 일의 양 비교.

## 조심할 것
- 성능 숫자는 거의 전부 OpenAI 나 파트너 발표다. 독립 재현 보고는 못 찾았다. CPU 는 시뮬레이션이고 5배는 추정치다.
- Mazda 9.3% 등 일부 사례는 GPT-Ada 가 아니라 '후보 모델' 결과로 적혀 있다.
- Voyager 라는 이름을 보이저 탐사선에서 땄다고 말하면 안 된다. 확인 안 됨. 에이다 러브레이스 설명도 2차 출처다.
- 파트너 목록은 매체마다 다르다. 전체 목록이라고 쓰지 않는다.
- Elon Musk 와 Tim Sweeney 가 비판했다는 문장은 Anthropic 쪽 제한을 두고 한 말일 가능성이 있다. 쓰지 않는다. (Epic 은 파트너이기도 하다.)
- 여론 비율(68% 회의적 등)은 출처가 약하다. 쓰지 않는다.
- 한 보도 제목에 "rogue agent incident"가 언급되나 내용을 확인하지 못했다.
- openai.com 원문은 직접 열지 못했고 검색에 나온 발췌로만 확인했다.

## 출처
- Introducing OpenAI Voyager — OpenAI, 2026-12-21, https://openai.com/index/voyager/
- Introducing OpenAI Voyager and GPT-Ada — OpenAI Developer Community, 2026-12-21, https://community.openai.com/t/introducing-openai-voyager-and-gpt-ada/1444596
- Addendum to GPT-6.3 Astra System Card: GPT-Ada — OpenAI Deployment Safety Hub, 2026-12, https://deploymentsafety.openai.com/gpt-ada
- The next generation of game development — OpenAI, 2026-12, https://openai.com/index/next-generation-game-development/
- OpenAI launches Voyager… — CNBC, 2026-12-21, https://www.cnbc.com/2026/12/21/openai-launches-voyager-program-select-companies-researchers.html
- OpenAI wants partners for GPT-Ada — TechCrunch, 2026-12-21, https://techcrunch.com/2026/12/21/openai-wants-partners-for-gpt-ada-a-powerful-unreleased-ai-model/
- OpenAI unveils powerful new model GPT-Ada… — VentureBeat, 2026-12, https://venturebeat.com/technology/openai-unveils-powerful-new-model-gpt-ada-for-math-chip-and-game-design-but-only-available-to-selected-enterprises-in-new-voyager-program
- OpenAI Voyager debuts… — Tom's Hardware, 2026-12, https://www.tomshardware.com/tech-industry/artificial-intelligence/openai-voyager-debuts-for-ai-assisted-chip-design-and-the-next-generation-of-game-development-amd-and-epic-games-among-first-customers-using-new-gpt-ada-model
- GPT-Ada Designs a RISC-V CPU 5x Faster — AlphaSignal, 2026-12, https://alphasignal.ai/news/openai-s-gpt-ada-designs-cpus-5x-faster-behind-exclusive-voyager-program
- What Can GPT-Ada Do? — munderdiffl(블로그), 2026-12, https://munderdiffl.in/blog/what-can-gpt-ada-do/
- Velvet Rope 기사 — StartupHub.ai, 2026-12, https://www.startuphub.ai/ai-news/artificial-intelligence/2026/openai-s-voyager-is-a-velvet-rope-not-a-product
- OpenAI Voyager 프로그램과 GPT-Ada — braindetox.kr(한국어), 2026-12, https://braindetox.kr/posts/openai_voyager_program_gpt_ada.html
- Voyager 1 one light-day — Sky at Night Magazine, 2026, https://www.skyatnightmagazine.com/news/nasa-voyager-1-light-day
