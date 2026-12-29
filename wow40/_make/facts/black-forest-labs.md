# Black Forest Labs — 노이즈에서 그림으로, 그림에서 손으로 (FLUX)
slug: black-forest-labs
한 줄: 스테이블 디퓨전을 만든 연구자들이 독일 프라이부르크에 세운 "시각 지능" 연구소. 이미지 모델 FLUX에서 영상·소리·로봇 행동까지 넓혔다.
왜 지금: 2026년 12월 한 주 남짓에 셋이 몰렸다. 12-03 FLUX 3.1 Image, 12-09 FLUX 3.1 Video, 12-10 취리히 로봇 회사 mimic robotics 인수(회사 설명 "아홉 자리" 달러, 즉 1억 달러 이상).
듣는 사람이 얻는 것: AI가 그림을 "그리는" 원리(플로 매칭)와, 그 원리가 왜 로봇의 손으로 이어지는지.

## 철학 (원문 인용)
- ★ "True intelligence means perceiving the world: predicting how it will change, taking action, and learning from the results." — 로빈 롬바흐(공동창업자·CEO), FLUX 3 보도자료, 2026-07-23, https://via.ritzau.dk/pressemeddelelse/15059866/black-forest-labs
  (번역) 진정한 지능은 세계를 지각하는 것이다. 어떻게 변할지 예측하고, 행동하고, 그 결과에서 배우는 것이다.
- "We want to make robotics scale like digital AI." — 롬바흐, mimic 인수 발표, 2026-12-10, https://siliconangle.com/2026/12/10/black-forest-acquires-frontier-robotics-lab-mimic-to-build-next-gen-learning-systems/
  (번역) 우리는 로봇공학이 디지털 AI처럼 확장되게 만들고 싶다.
- "FLUX 3 Action showed that the foundation we build can transfer seamlessly to robot control." — 롬바흐, 같은 발표, 2026-12-10, 같은 URL
  (번역) FLUX 3 Action은 우리가 쌓는 토대가 로봇 제어로 매끄럽게 옮겨 갈 수 있음을 보여 주었다.
- "the global frontier AI research lab building the foundation layer for visual intelligence" — 회사 소개 문구, FLUX 3 보도자료, 2026-07-23, https://www.globenewswire.com/news-release/2026/07/23/3332364/0/en/black-forest-labs-unveils-flux-3-a-new-multimodal-frontier-model-for-visual-intelligence.html
  (번역) 시각 지능의 토대 층을 짓는 세계적 프런티어 AI 연구소
- "It is the largest acquisition of a robotics startup in Europe so far." — 롬바흐, 한델스블라트 인터뷰(영문 전재), 2026-12
  (번역) 지금까지 유럽에서 가장 큰 로봇 스타트업 인수다.
- [대조 필요, 따옴표 없이] 2024-08-01 창업 글: 생성형 AI가 앞으로 모든 기술의 기본 구성 요소가 되리라는 믿음. https://bfl.ai/announcing-black-forest-labs/

## 숫자 (화면에 크게 쓸 것)
- 32.5억 달러 | 시리즈 B(3억 달러) 투자 후 가치 | 2025-12-01 | https://bfl.ai/blog/our-300m-series-b , TechCrunch | 회사 발표
- 3,100만 → 누적 4.5억 달러 이상 | 2024-08 시드 → 2025-12 | https://lw.com/en/news/2024/08/latham-watkins-advises-black-forest-labs-in-us31-million-seed-funding , globenewswire 2025-12-01 | 회사 발표
- 60명+ 합류, 총 175명+ | mimic 인수 뒤 인원 | 2026-12-10 | https://www.therobotreport.com/black-forest-labs-acquires-mimic-robotics/ | 회사 발표
- 약 3초 | FLUX 3.1 Image 1MP 한 장 | 2026-12-03 | https://superpowerdaily.com/posts/black-forest-labs-releases-flux-3-1-image-claiming-three-second-image-generation | 회사 주장
- 최대 4K(16MP) | FLUX 3.1 Image 생성·편집 | 2026-12-03 | https://www.unite.ai/black-forest-labs-releases-flux-3-1-image-with-4k-editing/ | 회사 발표
- 5~20초 · 24fps · 참고물 최대 8개 | FLUX 3.1 Video(소리 포함) | 2026-12-09 | https://llm-stats.com/blog/research/flux-3-1-video-launch 외, 초당 $0.12부터(제목 기준) | 회사 발표를 옮긴 자료
- 1~4단계 | FLUX.1 schnell이 노이즈에서 그림까지 가는 걸음 수. 120억 매개변수 | 2024-08 | https://huggingface.co/black-forest-labs/FLUX.1-schnell | 모델 카드
- 1초 미만 | FLUX.2 klein 전체 생성(4단계로 증류) | 2026-01-15 | https://bfl.ai/blog/flux2-klein-towards-interactive-visual-intelligence | 회사 주장
- 42.92% | FLUX 3 Action(70억 매개변수) RoboLab-120 전체 성공률 | 2026-09-23 | https://venturebeat.com/2026/09/23/black-forest-labs-debuts-flux-3-action-an-open-weights-ai-robotics-model-that-tops-the-leaderboard-at-half-the-size-of-its-competition | 회사 보고 — 1위여도 절반은 실패
- 77% / 93% | FLUX 3가 Runway Gen-4.5 / Luma Ray 3.2보다 선호된 비율 | 2026-07 | https://decrypt.co/374189 | 회사 보고, 독립 검증 안 됨

## 어떻게 작동하나 / 무슨 일이 있었나
플로 매칭
- 순수한 노이즈 한 점과 진짜 그림 한 점을 곧은 선으로 잇고, 그 사이 아무 지점에서나 "어느 쪽으로 얼마나 가야 하는가"(속도)를 맞히도록 가르친다. https://www.cs.cornell.edu/courses/cs5788/2026sp/slides/lec16-flowmatching.pdf
- 곧은 길에서 정답 속도는 그림 빼기 노이즈로 일정하다. 만들 때는 노이즈에서 출발해 배운 화살표를 따라 흘러간다. 같은 자료, https://arxiv.org/pdf/2412.08175
- 길이 곧을수록 적은 걸음으로도 정확히 닿는다. 그래서 빨라진다. 같은 자료
- 스테이블 디퓨전 3 논문(제1저자가 공동창업자 패트릭 에서)이 이 "직선" 방식을 대규모로 다듬었다. https://arxiv.org/abs/2403.03206 
- FLUX.2 klein 4B는 공식 설명에 40억 매개변수 "rectified flow transformer"로 적혀 있다. https://huggingface.co/black-forest-labs/FLUX.2-klein-4B
창업과 그 뒤
- 롬바흐·블라트만·에서의 연구는 하이델베르크대와 뮌헨대 그룹에서 시작해 잠재 확산(latent diffusion)과 스테이블 디퓨전으로 이어졌다. https://www.gtai.de/en/invest/services/from-the-forest-to-the-stratosphere-2011208
- 2024년 봄 Stability AI를 떠나 8월 1일 FLUX.1과 함께 회사를 공개했다. 시드 3,100만 달러는 a16z가 주도. https://bfl.ai/blog/24-08-01-bfl , https://the-decoder.com/?p=16326
- 2025-12-01 시리즈 B 때 목표를 지각·생성·기억·추론을 하나로 잇는 모델이라고 밝혔다. https://bfl.ai/blog/our-300m-series-b
- 2026-07-23 FLUX 3: 이미지·영상·소리·행동 예측을 한 구조에서 함께 배운 모델. 같은 날 mimic과 만든 로봇용 FLUX-mimic 공개, 아우디에서 시험. globenewswire 2026-07-23
- 2026-09-23 FLUX 3 Action 오픈 가중치, 10-15 FLUX 3 Image Klein 오픈 가중치. VentureBeat, https://finance.yahoo.com/technology/ai/articles/black-forest-labs-expands-access-150500027.html
- 2026-12-03 FLUX 3.1 Image, 12-09 FLUX 3.1 Video. 비디오는 디자인 아레나 일부 순위 1위로 보도. https://dataconomy.com/2026/12/11/black-forest-labs-launches-flux-31-video-tops-design-arena/
- 2026-12-10 mimic robotics(취리히, ETH 스핀아웃) 인수 → "Black Forest Labs Robotics" 부문. 취리히는 프라이부르크·샌프란시스코에 이은 세 번째 거점. https://sifted.eu/articles/black-forest-labs-acquires-eth-spinout-mimic-robotics-to-bolster-its-physical-ai-bet/
- 새 부문은 제조사에 완성 로봇 시스템을 팔고, 다른 로봇 회사에도 모델을 계속 제공한다. https://www.therobotreport.com/black-forest-labs-acquires-mimic-robotics/
- 이어지는 논리: 다음 장면을 그릴 줄 알면, 그 장면에 이르는 손의 움직임도 예측할 수 있다(FLUX-mimic은 영상-행동 모델). 우리 해석.

## 이야기 뼈대 (8~9장)
1. 모든 그림은 지지직거리는 소음에서 시작한다 — 화면 전체가 노이즈, 한 획씩 숲.
2. 노이즈와 그림 사이에 곧은 길이 있다 — 플로 매칭.
3. 길이 곧으면 네 걸음이면 닿는다 — 1~4단계.
4. 숲에서 온 사람들 — 하이델베르크, 스테이블 디퓨전, 그리고 프라이부르크.
5. 그리는 것은 이해의 한 방식이다 — '시각 지능'(우리 해석임을 표시).
6. 멈춘 그림이 움직이고, 소리를 내고, 손을 뻗었다 — FLUX 3.
7. 12월의 8일 — 3.1 Image, 3.1 Video, mimic.
8. 1위의 성공률이 43% — 화면 밖 세계는 더 단단하다.
9. 상상할 수 있는 기계는, 만질 수도 있을까.

## 눈으로 보여 줄 것
- 흩어진 모래알이 저마다 곧은 선을 따라 날아가 나무 한 그루가 된다(각 알의 출발점·도착점을 잇는 가는 선).
- 구불구불한 강줄기가 점점 곧은 운하로 펴진다: 확산의 굽은 길 → 곧은 흐름.
- 같은 화살표 장(場)이 처음엔 그림의 획, 다음엔 손끝의 궤적이 된다.
- 끌어 볼 것 ①: t=0→1 슬라이더로 노이즈와 그림을 선형으로 섞는다(실제 식 그대로: (1−t)·노이즈 + t·그림).
- 눌러 볼 것 ②: 걸음 수 1/2/4/50. 굽은 길에서는 적은 걸음이 빗나가고 곧은 길에서는 네 걸음에 닿는 것을 본다.

## 조심할 것
- 인수가는 "nine-figure"뿐, 정확한 금액은 비공개. "수억 달러"로 단정하지 말고 "1억 달러 이상(아홉 자리)"으로 쓴다.
- "유럽 최대 로봇 스타트업 인수"는 회사 주장.
- 벤치마크(77%·93%, RoboLab 1위, 디자인 아레나)는 대부분 회사 보고이거나 특정 시점 순위다. mimic의 FLUX-mimic-x 1위는 "실시간 모델 중"이라는 조건이 붙는다.
- FLUX-mimic의 아우디 상태가 7월 "시험·배치 중", 12월 "시험하고 배치한"으로 달라진다. 규모는 확인 안 됨.
- FLUX 3와 3.1, FLUX 3 Action(9월)과 FLUX-mimic(7월)을 섞지 않는다. FLUX 3 Video 일반 공개일은 자료가 엇갈린다(8-04설).
- FLUX 3 자체의 학습 방식 세부는 확인 못 했다. 플로 매칭 설명은 원리와 SD3·FLUX.2 근거로만 쓴다.
- 사진 같은 장면을 만드는 도구인 만큼 악용 우려가 따른다. 2024년 Grok 이미지 생성에 쓰이며 주목받았다(TechCrunch 2024-09-20). 회사는 책임 개발 정책을 둔다. https://bfl.ai/legal/responsible-ai-development-policy
- 기업 가치 32.5억은 2025-12 기준. 2026년 새 평가액은 찾지 못했다.

## 출처
- Black Forest Labs acquires mimic robotics — BFL, 2026-12-10, https://bfl.ai/blog/black-forest-labs-acquires-mimic-robotics
- 같은 소식 — SiliconANGLE, 2026-12-10 / The Robot Report, 2026-12 / TNW, https://thenextweb.com/news/black-forest-labs-mimic-robotics-acquisition-nine-figure
- Black Forest Labs Unveils FLUX 3 — GlobeNewswire, 2026-07-23, 본문 URL
- FLUX 3.1 Image — Unite.AI, 2026-12 / FLUX 3.1 Video — Dataconomy, 2026-12-11
- FLUX 3 Action — VentureBeat, 2026-09-23
- Our $300M Series B — BFL, 2025-12-01, https://bfl.ai/blog/our-300m-series-b
- Scaling Rectified Flow Transformers — arXiv 2403.03206, 2024-03
