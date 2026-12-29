# Thinking Machines Lab
slug: thinking-machines
한 줄: 전 OpenAI CTO 미라 무라티가 세운, 사람이 직접 빚고 함께 쓰는 AI 를 만들겠다는 연구·제품 회사.
왜 지금: 2026년에 처음으로 자기 모델을 냈다. 5월 상호작용 모델 미리보기, 7-15 첫 공개 가중치 모델 Inkling, 11-05 Inkling 2 Small, 11-20 Inkling 2 Mini, 12-11 Inkling 2 Mini Base. 12-16 에는 무라티의 WIRED 인터뷰가 나왔고, 가치 400억 달러 투자 협상이 보도됐지만 마무리 발표는 확인되지 않았다(2026-12-27 현재).
듣는 사람이 얻는 것: '사람을 빼는 AI'와 '사람을 넓히는 AI'가 제품 설계에서 어떻게 갈라지는지 본다.

## 철학 (원문 인용)
- ★ "shaped by human knowledge, guided by human will, and decided by human judgment" — 글 'The Future Worth Building Is Human', Thinking Machines Lab, 2026-07-10, https://thinkingmachines.ai/blog/the-future-worth-building-is-human/
  (번역) 사람의 지식으로 빚고, 사람의 의지로 이끌고, 사람의 판단으로 정하는 (미래).
- ★ "The Future Worth Building Is Human" — 같은 글의 제목, 2026-07-10
  (번역) 만들 가치가 있는 미래는 사람의 것이다.
- "Both people are pedaling, but when you're going up a hill, whoever is stronger is pedaling harder — but both hands are on the wheel" — 미라 무라티, Bloomberg Tech 무대, 2026-06-04, 보도: https://www.benzinga.com/markets/tech/26/06/53046360/former-openai-cto-mira-murati-shares-stark-warning-about-ais-future-says-its-more-like-a-tandem-bike , https://techcrunch.com/2026/06/04/mira-murati-steps-back-into-the-spotlight-carefully/
  (번역) 둘 다 페달을 밟는다. 언덕을 오를 때는 더 힘센 쪽이 더 세게 밟지만, 두 사람의 손은 모두 핸들 위에 있다. (2인용 자전거 비유)
- "Today we are advancing our mission by releasing a model we trained from scratch with the full weights available, so that people can make it their own." — Inkling 발표문, 2026-07-15, https://thinkingmachines.ai/news/introducing-inkling/
  (번역) 오늘 우리는 처음부터 직접 학습한 모델을 가중치 전체와 함께 공개하며 사명을 한 걸음 나아가게 한다. 사람들이 이것을 자기 것으로 만들 수 있도록.
- "Inkling is not the strongest overall model available today, open or closed." — 같은 발표문, 2026-07-15
  (번역) Inkling 은 공개든 비공개든 오늘 쓸 수 있는 가장 강한 모델은 아니다. ← 회사가 자기 약점을 먼저 적은 드문 문장
- "Science is better when shared" — 회사 홈페이지의 소제목, 열람 2026-12, https://thinkingmachines.ai/
  (번역) 과학은 나눌 때 더 나아진다.
- "This partnership accelerates our capacity to build AI that people can shape and make their own" — 미라 무라티, Nvidia 제휴 발표, 2026-03-10, https://blogs.nvidia.com/blog/nvidia-thinking-machines-lab/
  (번역) 이 제휴로 사람들이 빚고 자기 것으로 만들 수 있는 AI 를 더 빨리 만들게 된다. (뒤에 이어지는 말이 더 있음)
- "We previewed interaction models that collaborate the way people do. Tinker lets anyone train their own open weights models." — 미라 무라티, X, 2026-07(정확한 날짜 확인 안 됨), https://x.com/miramurati/status/2075621070133223455
  (번역) 우리는 사람처럼 협업하는 상호작용 모델을 미리 선보였다. Tinker 로는 누구나 자기만의 공개 가중치 모델을 학습시킬 수 있다.

## 숫자 (화면에 크게 쓸 것)
- 0.40초 | 상호작용 모델 TML-Interaction-Small 의 응답 시간(FD-bench 지연 항목) | 2026-05 | https://theaiinsider.tech/2026/05/12/mira-muratis-thinking-machines-lab-unveils-full-duplex-ai-that-responds-in-0-4-seconds/ | 회사 발표
- 200밀리초 | 듣기와 말하기를 잘게 엮는 '마이크로 턴' 한 칸의 길이 | 2026-05 | https://pasqualepillitteri.it/en/news/2374/thinking-machines-interaction-models-mira-murati , https://arxiv.org/pdf/2606.14777 | 회사 설계, 외부 논문에서도 언급
- 9,750억 중 410억 | Inkling 의 전체 파라미터와 한 번에 켜지는 파라미터(약 4%) | 2026-07-15 | https://artificialanalysis.ai/articles/thinking-machines-has-released-inkling-the-new-leading-u-s-open-weights-model | 회사 발표
- 5,940억 중 170억 | Inkling 2 Small 의 같은 값(약 3%) | 2026-11-05 | https://thinkingmachines.ai/tinker/ | 회사 발표
- 41점 | Inkling 의 Artificial Analysis Intelligence Index. 미국 연구소의 공개 가중치 모델 중 출시 때 1위 | 2026-07 | https://artificialanalysis.ai/articles/thinking-machines-has-released-inkling-the-new-leading-u-s-open-weights-model | 독립 확인
- 14개 → 20개 이상 추가 | Tinker 에서 학습시킬 수 있는 모델 수: 출시 때(글자 전용) → 1년 뒤 더해진 수. 크기는 40억~1조 파라미터 | 2026-10 | https://thinkingmachines.ai/news/one-year-of-tinker/ | 회사 발표
- 15% | Bridgewater 가 Tinker 로 맞춤 학습한 text-to-SQL 모델의 비용(Fable 5, GPT-5.6 Sol 대비). 정확도는 더 높았다고 함 | 2026-10 | https://thinkingmachines.ai/news/one-year-of-tinker/ | 회사·고객 발표
- 1억 달러 이상 | 연 환산 매출(run rate) | 2026-09 | https://aimagazine.com/news/thinking-machines-lab-hits-a-us-100m-run-rate-on-tinker , https://techcrunch.com/2026/09/03/accel-reportedly-in-talks-to-lead-1b-round-for-thinking-machines-at-40b-valuation/ | 언론 보도
- 120억 → (500억 협상 무산) → 400억 달러(협상 중) | 기업가치: 2025-07 확정 → 2025-11 시도 → 2026-09~11 보도 | 2026-11 | https://techcrunch.com/2025/07/15/mira-muratis-thinking-machines-lab-is-worth-12b-in-seed-round/ , https://thenextweb.com/news/thinking-machines-lab-6bn-round-nvidia-accel | 120억만 확정, 나머지는 보도
- 1기가와트 이상 | Nvidia Vera Rubin 배치 규모, 2027년 초 목표 | 2026-03-10 | https://blogs.nvidia.com/blog/nvidia-thinking-machines-lab/ | 회사 발표

## 어떻게 작동하나 / 무슨 일이 있었나
- 사명은 사람의 의지와 판단을 넓히는 AI 를 만드는 것이다. 자율성만 노린 AI 는 사람을 구경꾼으로 만든다고 본다. https://thinkingmachines.ai/blog/the-future-worth-building-is-human/
- 기술 방향은 셋이다. 강한 모델을 직접 학습하기, 사람들이 자기 가중치로 고칠 도구 만들기, 사람의 판단이 일하는 중간에 계속 들어가는 인터페이스 만들기. https://thinkingmachines.ai/blog/the-future-worth-building-is-human/
- 정렬(alignment)도 한 곳에서 정하지 말자고 한다. 한곳에서 빚은 모델은 쓰는 사람보다 만든 쪽의 가치를 담기 쉬우니, 서로 다르게 자란 AI 들의 생태계가 낫다는 주장이다. https://thinkingmachines.ai/blog/the-future-worth-building-is-human/
- Tinker 는 공개 가중치 모델을 자기 데이터로 맞춤 학습시키는 유료 서비스다. 2025-10-01 발표, 2025-12-12 일반 공개. 회사의 주된 수입원이다. https://thinkingmachines.ai/news/announcing-tinker/ , https://thinkingmachines.ai/news/tinker-general-availability/
- 2026-05 상호작용 모델 연구 미리보기를 냈다. 소리·영상·글을 끊김 없이 받으며 동시에 말한다. 앞에서 대화하는 모델과 뒤에서 생각하는 모델이 맥락을 나눠 갖는다. https://thinkingmachines.ai/blog/interaction-models/ , https://arxiv.org/pdf/2606.14777
- 무라티는 6월 무대에서 '사람을 루프 안에 둔다'는 말이 결재 도장처럼 들린다며 2인용 자전거 비유를 썼다. https://techcrunch.com/2026/06/04/mira-murati-steps-back-into-the-spotlight-carefully/
- 2026-07-15 Inkling 공개. 100만 토큰 맥락, 글·이미지·소리·영상 입력. 가중치를 Hugging Face 에서 받을 수 있다. 중국의 앞선 공개 모델보다 글과 코드에서 뒤진다고 인정했다. https://thinkingmachines.ai/news/introducing-inkling/ , https://artificialanalysis.ai/articles/thinking-machines-has-released-inkling-the-new-leading-u-s-open-weights-model
- 2026-11-05 Inkling 2 Small, 11-12 에 가중치 공개(Apache 2.0), 11-20 Mini. https://thinkingmachines.ai/news/inkling-2-small/ , https://thinkingmachines.ai/news/inkling-2-mini/ , https://freakyjolly.com/inkling-2-small-thinking-machines/
- 2026-12-11 Inkling 2 Mini Base 공개. 다듬기 전의 모델이라, 만든 회사의 말투와 성격을 물려받지 않고 성격을 처음부터 빚는 연구를 할 수 있다. https://thinkingmachines.ai/news/inkling-2-mini-base/
- 2026-01 CTO Barret Zoph 와 결별했다. 그와 Luke Metz, Sam Schoenholz 가 OpenAI 로 갔고 Soumith Chintala 가 새 CTO 가 됐다. 앞서 2025-10 에는 Andrew Tulloch 가 Meta 로 갔다. https://www.storyboard18.com/brand-makers/mira-muratis-thinking-machines-loses-co-founders-as-senior-leaders-return-to-openai-87666.htm , https://en.wikipedia.org/wiki/Thinking_Machines_Lab
- 2026-03-10 Nvidia 와 여러 해 제휴, Nvidia 가 '의미 있는 투자'를 했다(금액 비공개). https://blogs.nvidia.com/blog/nvidia-thinking-machines-lab/
- 2026-09~11 Accel 이 이끌고 Nvidia 가 약 절반을 대는 50억~60억 달러 투자가 협상 중이라고 보도됐다. https://thenextweb.com/news/thinking-machines-lab-6bn-round-nvidia-accel
- 2026-10-29 다트머스 행사에서 무라티는 가장 중요한 사람의 능력으로 판단력을 먼저 꼽았고, 판단력은 일을 직접 하면서 길러진다고 말했다(요약). https://isoclive.substack.com/p/dartmouth-ai70

## 이야기 뼈대 (8~9장)
1. 두 사람의 손이 모두 핸들 위에 있다 — 2인용 자전거. 이 회사의 AI 를 한 장면으로.
2. 자율성을 좇으면 사람은 구경꾼이 된다 — 2026-07-10 글이 거부한 미래.
3. 0.4초: 끼어들 수 있는 AI — 200밀리초씩 엮은 대화. 말이 끝나기를 기다리지 않는다.
4. 우리 모델이 가장 강하지는 않다, 그래도 당신 것이 될 수 있다 — Inkling, 가중치 전체 공개.
5. 9,750억 가운데 410억만 깨어난다 — 큰 모델을 가볍게 쓰는 법.
6. 전문가의 판단을 가중치에 새기다 — Tinker 와 Bridgewater, 15% 비용.
7. 정렬을 한 회사가 정해도 되는가 — 서로 다르게 자란 AI 들의 생태계.
8. 사람을 믿는 회사가 사람을 잃었다 — 떠난 창업자들, 무산된 500억, 다시 400억 협상.
9. 오늘 당신이 직접 하는 일 가운데, 무엇이 판단력을 기르고 있나 — 남는 물음.

## 눈으로 보여 줄 것
- 시각 은유 1: 한 축에 맞물린 두 바퀴. 언덕이 가팔라지면 한쪽이 더 세게 돌지만 둘 다 멈추지 않는다.
- 시각 은유 2: 어두운 점들의 밭에서 일부만 깜박이며 켜진다(975 대 41의 실제 비율).
- 시각 은유 3: 젖은 점토 같은 글자. 손이 지나간 자리마다 모양이 달라진다('자기 것으로').
- 눌러 볼 것 1: 200밀리초 칸으로 나눈 시간띠에 말풍선을 끌어 넣어, 번갈아 말하기와 겹쳐 말하기를 비교. 0.4초 지점 표시.
- 눌러 볼 것 2: 975개 점 중 41개가 켜지는 Inkling, 594개 중 17개가 켜지는 Inkling 2 Small 전환 스위치.

## 조심할 것
- 400억 달러는 협상 보도다. '기업가치 400억'이라고 확정해서 쓰지 않는다. 투자금도 10억, 50억, 50억~60억으로 보도가 바뀌었다.
- Zoph 의 퇴사 이유는 양쪽 말이 다르고 다툼이 있다. 이유를 적지 않는다.
- Inkling(41점)과 Inkling 2 Small(출처에 따라 28 또는 31점)의 점수를 '퇴보'로 비교하지 않는다. 크기가 다른 모델이고 지수 판본이 같은지도 확인 안 됨.
- Inkling 2 Small 가격은 Tinker 와 OpenRouter 가 다르다($0.30/$1.00 대 $0.15/$0.50, 백만 토큰당 입력/출력).
- 0.40초와 FD-bench 결과는 회사 숫자다. FD-bench 를 이 회사가 만들었다는 보도가 있으나 따로 확인하지 못했다.
- Inkling Interaction(미리보기)은 외부 목록 한 곳에서만 봤다. 확정으로 쓰지 않는다.
- WIRED 12-16 인터뷰는 원문을 못 봤다. "From my perspective, I didn't betray anyone" 은 OpenAI 이사회 사태에 대한 말이므로 회사 철학 장에 쓰지 않는다.
- 자전거 인용은 보도로 옮겨진 말이다. 날짜도 6-04(목)와 금요일로 엇갈리며 TechCrunch 를 따랐다.
- 1980년대의 컴퓨터 회사 Thinking Machines Corporation 과 다른 회사다(일반 상식이며 이번 검색 출처는 없음).

## 출처
- Thinking Machines Lab 홈페이지 — 2026-12 열람, https://thinkingmachines.ai/
- The Future Worth Building Is Human — Thinking Machines Lab, 2026-07-10, https://thinkingmachines.ai/blog/the-future-worth-building-is-human/
- Inkling: Our Open-Weights Model — Thinking Machines Lab, 2026-07-15, https://thinkingmachines.ai/news/introducing-inkling/
- A Safe Path to Open Weights — Thinking Machines Lab, 2026, https://thinkingmachines.ai/blog/a-safe-path-to-open-weights/
- One Year of Tinker — Thinking Machines Lab, 2026-10, https://thinkingmachines.ai/news/one-year-of-tinker/
- Introducing Inkling 2 Small — Thinking Machines Lab, 2026-11-05, https://thinkingmachines.ai/news/inkling-2-small/
- Inkling 2 Mini Base — Thinking Machines Lab, 2026-12-11, https://thinkingmachines.ai/news/inkling-2-mini-base/
- Inkling 평가 — Artificial Analysis, 2026-07, https://artificialanalysis.ai/articles/thinking-machines-has-released-inkling-the-new-leading-u-s-open-weights-model
- NVIDIA and Thinking Machines Lab 제휴 — NVIDIA, 2026-03-10, https://blogs.nvidia.com/blog/nvidia-thinking-machines-lab/
- Murati steps back into the spotlight — TechCrunch, 2026-06-04, https://techcrunch.com/2026/06/04/mira-murati-steps-back-into-the-spotlight-carefully/
- Full-Duplex AI 0.4초 — The AI Insider, 2026-05-12, https://theaiinsider.tech/2026/05/12/mira-muratis-thinking-machines-lab-unveils-full-duplex-ai-that-responds-in-0-4-seconds/
- $6bn 투자 협상 — The Next Web, 2026, https://thenextweb.com/news/thinking-machines-lab-6bn-round-nvidia-accel
- WIRED 인터뷰 보도 — The Next Web, 2026-12, https://thenextweb.com/news/mira-murati-wired-interview-artificial-altman-thinking-machines
- 공동 창업자 이탈 — Storyboard18, 2026-01, https://www.storyboard18.com/brand-makers/mira-muratis-thinking-machines-loses-co-founders-as-senior-leaders-return-to-openai-87666.htm
