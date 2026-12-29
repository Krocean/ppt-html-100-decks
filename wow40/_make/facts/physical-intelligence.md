# Physical Intelligence (π) — 어떤 로봇이든, 어떤 일이든
slug: physical-intelligence
한 줄: 로봇 몸을 팔지 않고 "로봇의 두뇌" 하나를 만들어 모든 로봇에 넣으려는 샌프란시스코 회사.
왜 지금: 2026-12-16 새 모델 π1 을 공개했다. 회사 자체 지표로 로봇이 버티는 일의 길이가 8개월 만에 39초에서 6분 53초가 됐다. 같은 12월 중순, 기업가치 206억 달러에 15억 달러를 모았다는 보도(로이터가 소식통 인용, 포브스 첫 보도)가 나왔다.
듣는 사람이 얻는 것: 로봇의 진짜 어려움은 체스가 아니라 셔츠라는 것, 그리고 그 어려움을 "몇 분 버티나"로 재는 법.

## 철학 (원문 인용)
- ★ "The real world basically never has clean abstractions." — Sergey Levine(공동창업자), Dwarkesh Patel 인터뷰, 2026-12-22, https://digg.com/ai/fjerjpbg (2차 요약에 실린 인용. 원문: https://www.dwarkesh.com/p/sergey-levine-2)
  (번역) "현실 세계에는 깔끔한 추상화라는 것이 사실상 없다."
- "Physical Intelligence is bringing general-purpose AI into the physical world" — 회사 홈페이지, 2026-12 확인, https://www.pi.website/
  (번역) "피지컬 인텔리전스는 범용 AI를 물리 세계로 가져온다."
- "We aim to bring AI to the physical world with a universal model that can power any robot or any physical device basically for any application." — Karol Hausman(공동창업자·CEO), Bloomberg, 2024-03-12, https://www.bloomberg.com/news/articles/2024-03-12/physical-intelligence-is-building-ai-for-robots-backed-by-openai
  (번역) "어떤 로봇이든 어떤 물리 장치든, 사실상 어떤 용도로든 움직이게 하는 보편 모델로 AI를 물리 세계에 가져오려 한다."
- "Think of it like ChatGPT, but for robots." — Sergey Levine, TechCrunch(2026-01-30 기사), AI Magazine 재인용, https://aimagazine.com/news/physical-intelligence-what-are-robot-foundation-models
  (번역) "챗GPT 같은 건데, 로봇용이라고 생각하면 된다."
- "There's always more compute you can throw at the problem." — Lachy Groom(공동창업자), TechCrunch, 2026-01-30, https://techcrunch.com/2026/01/30/physical-intelligence-stripe-veteran-lachy-grooms-latest-bet-is-building-silicon-valleys-buzziest-robot-brains
  (번역) "이 문제에는 언제나 더 많은 컴퓨팅을 쏟아부을 수 있다."
- "I don't give investors answers on commercialization" — Lachy Groom, 같은 기사(2차 보도에서 확인), 2026-01-30
  (번역) "나는 투자자에게 상업화에 대한 답을 주지 않는다."
- 인용 아님, 생각의 요지: 첫 모델 글(π0, 2024-10-31)은 모라벡의 역설로 시작한다. AI에게 체스와 신약 찾기는 "쉬운" 편이고 셔츠 개기와 식탁 치우기가 가장 어려운 공학 문제에 든다는 것. https://www.pi.website/blog/pi0
- 인용 아님: π1 글은 스스로를 아직 앞으로 가능할 일의 "이른 시연"이라고 낮춰 적는다. https://www.pi.website/blog/pi1

## 숫자 (화면에 크게 쓸 것)
- 8초 → 39초 → 6분 53초 | "물리 작업 지평"(작업 진척이 50%로 떨어지는 일의 길이): π0.5 → π0.7 → π1 | 2026-12-16 | https://www.pi.website/blog/pi1 | 회사 발표
- 6분 53초 vs 39초 vs 32초 vs 20초 | 같은 잣대: π1 / π0.7 / GPT-6.2 Astra / Fable 5.2 | 2026-12-16 | https://www.pi.website/download/pi1.pdf | 회사 발표(회사가 만든 시험)
- 시간당 30.6 / 9.9 / 4.6 / 2.3 번 성공 | π1 / π0.7 / GPT-6.2 Astra / Fable 5.2 의 처리량 | 2026-12-16 | https://www.pi.website/download/pi1.pdf | 회사 발표
- 300개 넘는 지시문 · 1만 번 넘는 시도 · 600시간 시험 | π1 평가 규모 | 2026-12-16 | https://www.pi.website/blog/pi1 | 회사 발표
- 13시간 연속 | π*0.6 이 에스프레소를 만든 시간 | 2025-11 | https://arxiv.org/abs/2511.14759 | 회사 논문
- 50종, 2시간 넘게 | 처음 간 집에서 처음 보는 빨래를 갬(π*0.6) | 2025-11 | https://pi.website/blog/pistar06 , https://arxiv.org/abs/2511.14759 | 회사 발표
- 2배 넘게 | 스스로 해 본 경험으로 배운 뒤 빨래·에스프레소 처리량 증가(π*0.6, RECAP). 실패율은 약 절반 | 2025-11 | https://arxiv.org/abs/2511.14759 | 회사 논문
- 90%+ | π*0.6 최종 모델의 성공률(여러 종류 빨래 개기는 제외) | 2025-11 | https://arxiv.org/html/2511.14759v2 | 회사 논문
- 96.4% | 물류사 Ultra 현장에서 한 근무 내내 포장하며 스스로 해낸 비율(π0.6) | 2026-02 | https://www.pi.website/blog/partner | 회사 발표
- 56억 → 약 110억 → 206억 달러 | 기업가치 2025-11 → 2026 중반 → 2026-12 | https://www.bloomberg.com/news/articles/2025-11-20/robotics-startup-physical-intelligence-valued-at-5-6-billion-in-new-funding , https://www.unite.ai/physical-intelligence-raises-more-than-1-5b-at-20-6b-valuation/ | 언론 보도(소식통). 가운데 값은 110억·115억으로 갈림
- 8.6배 | 2024년 기업가치 대비 2026-12 | https://fourweekmba.com/ai-physical-intelligence-hits-20-6b-8-6x-its-2024-valuation/ | 언론 계산

## 어떻게 작동하나 / 무슨 일이 있었나
- 2024-10-31 첫 범용 정책 π0 공개. 여러 로봇·여러 일의 데이터를 한 모델에 모았다. https://www.pi.website/blog/pi0
- π0.5 는 학습 데이터에 없던 새 집의 부엌과 침실을 치웠고, 10~15분짜리 여러 단계 행동을 보였다. https://www.pi.website/blog/pi05
- 2025-11 π*0.6 은 시범 → 사람의 교정 → 스스로 해 본 경험의 세 단계로 배운다(RECAP). https://www.pi.website/blog/pistar06
- 2025-12-22 "로봇 올림픽": Benjie Holson 이 제안한 집안일 종목에 도전, 5개 부문 중 3개에서 금메달 과제, 2개에서 은메달 과제를 풀었다고 발표. 기름 묻은 팬 닦기, 땅콩버터 바르기 같은 일이다. https://www.pi.website/blog/olympics
- 2026-03-19 단기·장기 기억(MEM)을 붙여 10분 넘는 복잡한 일을 가능하게 했다고 발표. https://pi.website
- 2026-04-16 π0.7: 따로 배운 기술을 섞어 처음 하는 일을 푸는 능력을 내세움. 학습 데이터에 없던 종류의 로봇으로 티셔츠를 갰다. https://arxiv.org/abs/2604.15483
- 2026-12-16 π1: 이전에는 이미 만들어진 시각-언어 모델에 로봇 행동을 덧붙였지만, 이번에는 행동·영상·언어를 처음부터 한 번에 같이 배운다. 언어 모델 뼈대는 80억 매개변수(보도에 따르면 Qwen3), 눈(시각 인코더)은 처음부터 새로 학습. https://www.pi.website/download/pi1.pdf , https://www.securities.io/physical-intelligence-introduces-pi-1-for-longer-autonomous-robot-tasks/
- π1 은 두 겹으로 생각한다. 위층은 계획과 기억을 들고 다음 할 일을 고르고, 아래층은 그것을 짧은 움직임 설명으로 바꾼다. https://www.pi.website/blog/pi1
- π1 의 커피 시연은 "한 잔 내리기"가 아니라 조정이다. 샷을 뽑고, 걸린 시간을 보고, 분쇄도를 바꾸고, 포터필터를 닦고 다시 뽑는다. 약 9분짜리 일. https://www.pi.website/blog/pi1 , https://www.pi.website/download/pi1.pdf
- π1 이 도전한 긴 일(대략 길이): 장보기 정리 약 20분, 요리 준비 약 22분, 빨래 치우기 약 26분, 전선 묶음 조립 약 23분. 요리 준비에서 진척이 π0.7 의 3배 넘게 나왔다고 한다. https://www.pi.website/download/pi1.pdf
- 가중치는 공개하지 않았고, 파트너는 API 베타로 먼저 쓸 수 있다. https://mlq.ai/news/physical-intelligences-1-robot-model-handles-tasks-10x-longer-than-07/
- 2026-07 Anthropic 인수 소문이 돌았고 CEO 가 부인했다. https://techcrunch.com/2026/07/21/the-anthropic-physical-intelligence-rumor-roiling-ai-twitter/
- Levine 의 과거 인터뷰에서 "집안일을 완전히 혼자 하는 로봇"의 중간 추정 시점은 2030년이다(인터뷰 소개문 기준). https://www.dwarkesh.com/p/sergey-levine

## 이야기 뼈대 (8~9장)
1. 6분 53초 — 206억 달러로 평가받는 로봇 두뇌가 절반까지 해내는 일의 길이. 큰 시계 하나.
2. 체스는 쉽고 셔츠는 어렵다 — 모라벡의 역설, 우리가 어렵다고 믿은 순서가 뒤집힌다.
3. 현실에는 깔끔한 추상화가 없다 — Levine 의 문장 한 줄.
4. 몸은 여럿, 두뇌는 하나 — "any robot, any application".
5. 커피는 결과가 아니라 되풀이다 — 뽑고, 재고, 바꾸고, 닦고, 다시.
6. 넘어져 본 로봇이 두 배 빨라졌다 — 시범·교정·경험, 13시간.
7. 8초, 39초, 413초 — 같은 잣대로 늘어난 시간.
8. 56억에서 206억 달러로 — 돈은 7분을 어떻게 읽었나. 상업화 답은 주지 않는다.
9. 7분 다음은 무엇인가 — 한 시간을 버티는 날, 우리는 무엇을 맡길까.

## 눈으로 보여 줄 것
- 시각 은유: ① 구겨지며 매번 다른 모양이 되는 천 한 장(물리 시뮬레이션), 옆에는 움직임이 정해진 체스판 격자 ② 8초·39초·413초가 길이로 바뀌는 모래시계 또는 빛줄기 ③ 서로 다른 뼈대들이 한 점(π)에 실로 이어진 별자리
- 눌러 볼 것: ① 작업 길이 막대를 끌면 π0.5/π0.7/π1 의 50% 지점(8초/39초/413초)을 지나갈 때 불이 꺼진다(곡선 전체 모양은 공개값을 못 봤으므로 50% 점만 표시) ② 네 모델 시간당 성공 횟수(30.6/9.9/4.6/2.3)를 실제 속도 비율로 점이 떨어지게

## 조심할 것
- "7분 동안 혼자 일한다"가 아니다. 사람이 원격 조종으로 그 일을 할 때 걸리는 시간을 기준으로, 진척이 50% 되는 지점이다.
- 모든 성능 숫자는 회사가 스스로 만든 시험. 외부 재현은 아직 못 찾았다. 긴 시연은 과제마다 따로 더 학습한 것이다(https://www.unite.ai/pi-1-puts-robot-actions-at-the-center-of-foundation-model-training/).
- 빨래를 지시대로 개어 넣기 61%(π1) / 39%(π0.7) / 20%(Astra)라는 표는 BestHub 한 곳에서만 봤다. 쓰지 않는 편이 낫다.
- Weave 세탁소 92% 자율은 2차 기사 숫자다.
- 15억 달러 투자(Avenir·Lux 주도)는 회사가 공식 발표한 글을 못 찾았다. "보도에 따르면"을 붙인다.
- CEO 는 Karol Hausman 이다(일부 기사가 Groom 을 CEO 로 잘못 적음).

## 출처
- π1: Expanding the Horizon of Physical Autonomy — Physical Intelligence, 2026-12-16, https://www.pi.website/blog/pi1
- Action-native pre-training for long-horizon reasoning and dexterous control — Physical Intelligence, 2026-12, https://www.pi.website/download/pi1.pdf
- Our First Generalist Policy — 2024-10-31, https://www.pi.website/blog/pi0
- π*0.6: a VLA That Learns From Experience — arXiv, 2025-11, https://arxiv.org/abs/2511.14759
- Moravec's Paradox and the Robot Olympics — 2025-12-22, https://www.pi.website/blog/olympics
- The Physical Intelligence Layer — 2026-02, https://www.pi.website/blog/partner
- Physical Intelligence unveils π1 as OpenAI's Skydive sparks robotics debate — Fortune, 2026-12-16, https://fortune.com/2026/12/16/physical-intelligence-unveils-a-new-robot-brain-as-openais-skydive-fuels-talk-of-a-chatgpt-moment-for-robotics/
- π1 Stretches Robot Task Horizon to Nearly 7 Minutes — Humanoids Daily, 2026-12, https://www.humanoidsdaily.com/news/physical-intelligence-pi1-physical-task-horizon
- Raises $1.5 Billion at $20.6 Billion, Reports Say — Humanoids Daily, 2026-12, https://www.humanoidsdaily.com/news/physical-intelligence-1-5-billion-20-6-billion-valuation
