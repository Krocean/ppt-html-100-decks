# Google DeepMind Genie — 글 한 줄로 걸어 들어가는 세계
slug: deepmind-genie
한 줄: 글이나 그림 한 장에서, 사용자의 움직임에 맞춰 실시간으로 다음 장면을 만들어 내는 "걸어 다닐 수 있는 세계" 생성 모델.
왜 지금: 2026-10-27 Genie 4가 나왔다. 처음으로 소리(환경음·음악·대화)를 화면과 함께 만들고, 진행 중인 세계를 글로 바꿀 수 있다. 2026-11-19에는 Gemini API로도 열려 개발자가 분 단위로 "세계"를 살 수 있게 됐다(API 세부는 2차 보도 기준).
듣는 사람이 얻는 것: 영상을 "보는" AI와 세계를 "겪는" AI의 차이, 그리고 그것이 왜 로봇과 AGI 이야기로 이어지는지.

## 철학 (원문 인용)
- ★ "You've got basically one AI playing in the mind of another AI" — 데미스 하사비스, 2025-08 팟캐스트(PC Gamer 보도), https://www.pcgamer.com/software/ai/youve-got-basically-one-ai-playing-in-the-mind-of-another-ai-google-deepmind-ceo-demis-hassabis-explains-how-ai-is-coming-full-circle-back-to-gaming/
  (번역) 말하자면 한 AI가 다른 AI의 마음속에서 놀고 있는 셈입니다. — SIMA 에이전트를 Genie 3 안에 넣은 실험 이야기
- "Like any other environment, Genie 3 is not aware of the agent's goal, instead it simulates the future based on the agent's actions." — DeepMind Genie 3 블로그, 2025-08-05, https://deepmind.google/blog/genie-3-a-new-frontier-for-world-models/
  (번역) 여느 환경처럼 Genie 3는 에이전트의 목표를 모른다. 대신 에이전트의 행동에 따라 미래를 시뮬레이션한다.
- "We think world models are key on the path to AGI, specifically for embodied agents, where simulating real world scenarios is particularly challenging," — 잭 파커홀더(DeepMind), 2025-08-05, https://techcrunch.com/2025/08/05/deepmind-reveals-genie-3-a-world-model-that-could-be-the-key-to-reaching-agi
  (번역) 우리는 세계 모델이 AGI로 가는 길의 열쇠라고 생각한다. 특히 현실 상황을 시뮬레이션하기 어려운, 몸을 가진 에이전트에게 그렇다.
- "Whatever the SIMA agent is trying to learn, Genie can basically create on the fly," — 하사비스, Humanoids Daily 보도(날짜 확인 안 됨), https://www.humanoidsdaily.com/news/deepmind-ceo-demis-hassabis-world-models-and-infinite-training-loops-are-the-keys-to-agi
  (번역) SIMA가 무엇을 배우려 하든 Genie가 그 자리에서 만들어 줄 수 있다.
- "We'd love to put Genie in the hands of more people, but it's expensive" — 하사비스, 2025-11 인터뷰(2차 보도; 야후 테크 게재 기사로 추정되나 원 매체 확인 안 됨)
  (번역) 더 많은 사람 손에 쥐여 주고 싶지만, 비싸다.
- "generated worlds might not look completely true-to-life, always adhere closely to prompts or images, or follow real-world physics." — 구글 Project Genie 발표문의 한계 고지, 2026-01-29, https://blog.google/innovation-and-ai/models-and-research/google-deepmind/project-genie/
  (번역) 생성된 세계는 완전히 진짜처럼 보이지 않거나, 지시를 정확히 따르지 않거나, 실제 물리를 따르지 않을 수 있다.

## 숫자 (화면에 크게 쓸 것)
버전별 변화(핵심 표):
| | Genie 1 (2024-02) | Genie 2 (2024-12-04) | Genie 3 (2025-08-05) | Genie 4 (2026-10-27) |
|---|---|---|---|---|
| 세계 | 2D 플랫폼 게임풍 | 이미지 한 장에서 3D | 글에서 실시간 3D | 실시간 3D + 소리 |
| 프레임/초 | 확인 안 됨 | 확인 안 됨 | 24 | 24 (API 문서를 옮긴 2차 보도) |
| 해상도 | 확인 안 됨 | 확인 안 됨 | 720p | 720p (같음) |
| 일관성 지속 | 확인 안 됨 | 최대 1분, 예시 대부분 10~20초 | "몇 분", 시각 기억 약 1분 | 최대 2분 (TechCrunch) |
| 소리 | 없음(언급 없음) | 언급 없음 | 없음 | 48 kHz 스테레오(2차 보도) |
- 24프레임/초 · 720p | Genie 3 실시간 생성 | 2025-08-05 | deepmind.google/blog/genie-3-a-new-frontier-for-world-models/ | 회사 발표
- 10~20초 → 최대 2분 | Genie 2 예시 길이 → Genie 4 일관성 | 2024-12 → 2026-10 | deepmind.google/blog/genie-2-a-large-scale-foundation-world-model/ , https://techcrunch.com/2026/10/27/googles-genie-4-world-model-adds-audio-more-realistic-worlds-and-real-time-steering/ | 회사 발표·보도
- 11B(110억) 매개변수 | Genie 1 크기 | 2024-02 | https://arxiv.org/abs/2402.15391 | 논문
- 20만 시간 → 3만 시간 | Genie 1 학습용 공개 게임 영상 수집량 → 2D 플랫폼 게임만 거른 양 | 2024-02 | arxiv 2402.15391, https://the-decoder.com/?p=12259 | 논문·보도
- 약 $6.05/분 (약 $0.10/초, 시간당 약 $363는 매체 계산) | Genie 4 API 값 | 2026-11 | https://fourweekmba.com/ai-genie-4-hits-the-gemini-api-at-6-05-a-minute-363-an-hour/ | 2차 보도
- 120초 | API 한 세션 상한 | 2026-11 | 같은 묶음의 2차 자료(https://omidsaffari.com/blog/genie-4-api 등) | 2차, 공식 문서 확인 안 됨
- −24% / −13% / −7.9% | Project Genie 공개 다음 날 유니티 / 로블록스 / 테이크투 주가 | 2026-01-30 종가 | https://www.bloomberg.com/news/articles/2026-01-30/unity-video-game-stocks-fall-as-google-s-ai-tool-genie-sparks-fears | 독립 보도

## 어떻게 작동하나 / 무슨 일이 있었나
- Genie 1은 행동 라벨이 없는 인터넷 게임 영상만으로 "어떤 조작이 어떤 변화를 만드는가"를 스스로 익혔다. 구성은 시공간 토크나이저 + 자기회귀 동역학 모델 + 잠재 행동 모델. https://arxiv.org/abs/2402.15391
- Genie 2는 그림 한 장에서 조작 가능한 3D 세계를 만든 자기회귀 잠재 확산 모델이다. https://deepmind.google/blog/genie-2-a-large-scale-foundation-world-model/
- Genie 3는 DeepMind의 첫 실시간 상호작용 세계 모델이다. https://deepmind.google/blog/genie-3-a-new-frontier-for-world-models/
- Genie 3부터 "promptable world events": 걷는 도중 글로 날씨를 바꾸거나 물체·인물을 넣는다. 같은 URL
- DeepMind는 SIMA 에이전트를 Genie 3 세계에 넣어 목표를 이루는지 시험했다. 세계는 그 목표를 모른다. 같은 URL
- 2026-01-29 Project Genie(구글 랩스 실험 시제품)가 미국 18세 이상 AI Ultra 구독자에게 열렸다. 당시 Genie 3 기반. https://blog.google/innovation-and-ai/models-and-research/google-deepmind/project-genie/
- 2026-02 웨이모가 Genie 3 위에 Waymo World Model을 만들었다. 실제로 겪기 힘든 토네이도·침수·도로 위 코끼리 같은 상황을 모의한다. https://waymo.com/blog/2026/02/the-waymo-world-model-a-new-frontier-for-autonomous-driving-simulation , https://www.axios.com/2026/02/25/ai-waymo-robotaxis-av
- 2026-05-19 Project Genie가 스트리트뷰로 실제 장소 기반 세계를 만든다고 보도됐다. https://9to5google.com/2026/05/19/google-project-genie-to-generate-real-places-with-street-view/
- 2026-10-27 Genie 4: 네이티브 오디오, 실시간 글·이미지 조종. 연구 프리뷰로 신뢰 테스터부터. https://deepmind.google/blog/genie-4-a-new-generation-of-world-simulation/
- Gemini 계열 모델이 시뮬레이션 안에서 장면을 살피고 이끈다(어느 Gemini인지는 보도가 엇갈림). https://www.marktechpost.com/2026/10/28/google-deepmind-genie-4-world-model/
- 로봇 실험: Gemini 모델이 과제를 단계로 쪼개면 Genie 4가 그것을 실시간으로 모의했다. TechCrunch 2026-10-27
- 11-18경 Project Genie에 Genie 4가 들어가고 Genie 3도 선택지에 남았다는 2차 자료가 있다. https://techjacksolutions.com/ai-tools/google-gemini/genie-4/
- 남은 틈: 길어질수록 사물과 세부가 흘러가고(drift), 소리 정확도와 화면 속 글자는 아직 풀리지 않았다. TechCrunch 2026-10-27
- 하사비스는 세계 모델을 AGI의 핵심 요소로 보며, 규모 확장만으로 충분할지 돌파구가 더 필요할지는 "반반"이라는 취지로 말했다(2026-01 다보스, 요약). https://pub.towardsai.net/in-davos-demis-hassabis-says-agi-arrives-in-five-years-255458898ea1

## 이야기 뼈대 (8~9장)
1. 글 한 줄을 쓰면, 그 안으로 걸어 들어간다 — 문장이 땅이 되는 순간.
2. 영화는 정해져 있고, 세계는 내 발걸음을 기다린다 — 영상 생성과 세계 생성의 차이.
3. 처음엔 아무도 버튼을 가르쳐 주지 않았다 — Genie 1, 라벨 없는 게임 영상.
4. 10초의 세계가 2분의 세계가 되기까지 — 네 버전 시계.
5. 뒤돌아봐도 그 나무가 거기 있는가 — 기억과 일관성이 진짜 난관.
6. 한 AI가 다른 AI의 마음속에서 논다 — 하사비스, SIMA.
7. 일어나지 않은 일을 연습한다 — 웨이모의 토네이도와 코끼리.
8. 시장은 하루 만에 겁을 먹었다 — 유니티 −24%, 그리고 한계 고지문.
9. 2분 뒤 세계가 우리를 잊는다면, 우리는 무엇을 세계라 부를까.

## 눈으로 보여 줄 것
- 문장의 글자들이 떨어져 쌓이며 지평선·언덕이 되고, 시점이 그 사이로 전진한다.
- 발밑만 존재하는 땅: 걷는 방향으로만 타일이 생기고 뒤쪽은 안개로 풀린다(기억 1분).
- 유리구슬 속의 유리구슬: 세계 안의 에이전트가 다시 세계를 상상한다.
- 눌러 볼 것 ①: 버전 슬라이더(2024-02→2026-10). 같은 풍경이 10초/수분/2분 타이머에 따라 흐려진다.
- 눌러 볼 것 ②: "요금 미터" — 머문 초 × 약 $0.10(2차 보도), 120초에서 세계가 닫힌다.

## 조심할 것
- Genie 3 "몇 분"과 Genie 4 "2분, Genie 3의 두 배"는 서로 다른 잣대다(DeepMind 문구 대 TechCrunch 브리핑). 한 그래프 막대로 단정하지 말고 주석을 단다.
- Genie 4의 해상도·fps는 출시 때 공개되지 않았고 이후 API 문서를 인용한 2차 자료만 확인했다. 1080p라는 근거는 없었다.
- Genie 1·2의 fps·해상도 숫자(1fps, 360p 등)는 검색으로 확인 못 했다. 쓰지 않는다.
- 2026-01 주가 하락은 매체·시각마다 숫자가 다르다(유니티 20~24%). 우려가 과장이라는 업계 의견도 있었다.
- Genie 4에 대한 하사비스의 직접 인용은 찾지 못했다. 위 인용은 Genie 3 시기 발언이다.
- 정량 평가가 공개되지 않았다는 보도가 있다.

## 출처
- Genie 4: A new generation of world simulation — Google DeepMind, 2026-10-27, https://deepmind.google/blog/genie-4-a-new-generation-of-world-simulation/ (한국어: https://blog.google/intl/ko-kr/company-news/technology/genie-4-a-new-generation-of-world-simulation-kr/)
- Google's Genie 4 world model adds audio… — TechCrunch, 2026-10-27, https://techcrunch.com/2026/10/27/googles-genie-4-world-model-adds-audio-more-realistic-worlds-and-real-time-steering/
- Genie 3: A new frontier for world models — DeepMind, 2025-08-05, https://deepmind.google/blog/genie-3-a-new-frontier-for-world-models/
- Genie 2 — DeepMind, 2024-12-04, https://deepmind.google/blog/genie-2-a-large-scale-foundation-world-model/
- Genie: Generative Interactive Environments — arXiv, 2024-02-23, https://arxiv.org/abs/2402.15391
- Project Genie — Google, 2026-01-29, https://blog.google/innovation-and-ai/models-and-research/google-deepmind/project-genie/
- 그 밖의 URL은 본문 각 줄에 있음. 모두 검색 결과 발췌로 확인했고 원문 전체를 열어 보지는 못했다.
