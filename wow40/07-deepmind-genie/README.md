# 글 한 줄을 쓰면, 그 안으로 걸어 들어간다

구글 딥마인드의 세계 생성 AI ‘Genie’를, 글자가 떨어져 땅이 되는 장난감 세계로 읽는 발표 덱이다. 하늘에 걸린 “언덕 너머 등대”가 떨어지면 그 자리에서 육각 땅이 솟고, 카메라는 글자 사이를 달려 바다에 닿는다. 제목이 섬으로 솟고, 등대 불빛이 “글”에서 “다”까지 한 번 훑으면 지나간 글자에서만 나무가 돋는다. 아홉 장은 한 줄기로 이어진 땅이고, 오른쪽 위 시계는 장마다 15초씩 줄어 마지막 장에서 0이 된다. 그 순간 떠 있던 섬들이 차례로 떨어지고 사람이 선 기둥 하나만 남는다.

섬, 나무, 구멍의 그림은 우리가 만든 비유이며 Genie가 만든 화면이 아니다.

## 파일

- `Genie_Worlds.pptm`: PowerPoint 발표 파일 (Windows와 Mac이 같은 파일)
- `index.html` : 브라우저용(방향키로 넘긴다)

## 만질 것

| 장 | 해 볼 것 |
|---|---|
| 1 | 바다를 누르면 가까운 빈자리에 섬과 나무, 집이 태어난다(열두 개까지, 제목과 글은 가리지 않는다) |
| 2 | 포인터를 좌우로 움직이면 오른쪽 땅이 그 방향으로 새로 난다. 왼쪽 산호색 길은 움직이지 않는다 |
| 3 | 이름 없는 단추 네 개를 누르면 사람이 움직이고, 무슨 단추였는지 그때 알려 준다 |
| 4 | 손잡이를 끌면 0초에서 120초까지 시간이 흐르고, Genie 2와 4의 섬이 저마다의 시간에 무너진다. Genie 1은 시간이 확인되지 않아 물음표만 서 있고, Genie 3은 땅은 남되 60초 뒤 나무와 집의 색이 바랜다. 만지지 않으면 장에 들어온 때가 0초다 |
| 5 | 화면을 누르면 그림자만 있던 나무가 돌아왔다가 6초 뒤 잎으로 흩어진다 |
| 6 | 누르면 책상 위의 작은 세계로 한 겹 더 들어간다 |
| 7 | 낱말(토네이도, 코끼리, 침수)을 누르면 그 일이 다시 일어난다 |
| 8 | 손잡이를 끌어 1월 29일과 30일 사이를 오간다. 땅이 빠진 칸의 비율이 주가 하락률이다 |
| 9 | 포인터가 가는 자리에만 잠깐 땅과 나무가 생긴다 |

만지지 않아도 발표는 그대로 이어진다.

## 레퍼런스

움직임과 원리만 가져왔고 코드는 모두 새로 썼다.

| 번호 | 이름 | 날짜 | 주소 | 쓴 곳 | 확인 정도 |
|---|---|---|---|---|---|
| tj16 | Mote (3merillon) | 2026-12-19 | https://mote.gs | 모든 장: 함수 하나로 정해진 땅이 카메라 앞에서만 생긴다 | 설명만 봄 |
| st20 | Paper World (souranyp-stack) | 2026-12-10 | https://souranyp-stack.github.io/paper-world/ | 1장: 평평한 바다에서 마을이 일어선다 | 설명만 봄 |
| im20 | papercraft-scrollytelling (Raymondbuilt) | 2026-11-25 | https://github.com/Raymondbuilt/papercraft-scrollytelling | 넘김: 다음 장의 땅이 앞에서 일어선다 | 설명만 봄 |
| ul23 | Pixel Art Lightning Farm (iamtechartist) | 2026-12-08 | https://github.com/iamtechartist/pixel-art-lightning-farm | 3장: 입체 모형을 정해진 색의 도트로 그린다 | 설명만 봄 |
| gh16 | pixel-biosphere (monancho) | 2026-11-29 | https://github.com/monancho/pixel-biosphere | 6장: 끊김 없이 안으로 들어가는 줌 | 설명만 봄 |
| fw5 | Incredible Space (FWA 검색 발췌) | 날짜 미확인 | https://thefwa.com/ | 6장: 규칙 하나로 끝없이 되풀이되는 공간 | 설명만 봄 |
| lp10 | yourclaude2026 (npm 개인 제작자) | 2026-12-04 | https://www.npmjs.com/package/yourclaude2026 | 3장: 디더 문턱값으로 색을 고른다 | 코드를 읽음 |
| mo8 | GL Transitions MotionDrift (gre, MIT) | 2026-11-25 | https://gl-transitions.com/editor/MotionDrift | 2에서 3장: 입체가 큰 칸으로 뭉쳐 도트가 된다 | 코드를 읽음 |
| mo30 | mosh (awesamarth) | 2026-12-13 | https://github.com/awesamarth/mosh | 5장: 기억이 흘러가는 모습의 발상. 화면 효과는 쓰지 않았다 | 코드를 읽음 |
| fw1 | Georgi Valkov 포트폴리오 (CSS Design Awards) | 2026-12-26 | https://www.cssdesignawards.com/ | 6장: 장면 안에서 진짜로 돌아가는 또 하나의 장면 | 설명만 봄 |
| ex5 | pixel-diorama 0.1.0 (Aditya Ray) | 2026-12-10 | https://github.com/adi-ray/pixel-diorama-studio | 오프닝과 1장: 문장이 땅과 소품이 된다 | 코드를 읽음 |
| ex6 | @casmo/tree.js 1.1.0 (Casmo) | 2026-12-11 | https://casmo.github.io/tree.js/ | 모든 장: 성장값 하나로 나무와 집이 자라고 거꾸로도 돌아간다 | 코드를 읽음 |

## 사실과 출처 (2026-12-27 기준)

자료는 검색 결과 발췌로 확인했고 원문 전체를 열어 보지는 못했다.

- 2장, 1초 24장과 720p: 구글 딥마인드 **회사 발표**, 2025-08-05, https://deepmind.google/blog/genie-3-a-new-frontier-for-world-models/
- 3장, 조작 설명 없는 영상, 20만 시간에서 3만 시간: Genie 1 논문, 2024-02, https://arxiv.org/abs/2402.15391
- 4장, Genie 2 “예시 대부분 10~20초”·최대 1분: 딥마인드, 2024-12-04, https://deepmind.google/blog/genie-2-a-large-scale-foundation-world-model/
- 4장, Genie 3 “몇 분”과 시각 기억 약 1분: 위 Genie 3 발표
- 4장, Genie 4 최대 2분과 소리: TechCrunch, 2026-10-27, https://techcrunch.com/2026/10/27/googles-genie-4-world-model-adds-audio-more-realistic-worlds-and-real-time-steering/ . Genie 2, 3과 잣대가 다르다
- 4장, 머문 값: Genie 4 API 분당 약 6.05달러(**2차 보도**, 2026-11)에 초를 곱한 우리 계산, https://fourweekmba.com/ai-genie-4-hits-the-gemini-api-at-6-05-a-minute-363-an-hour/
- 5장, 길어질수록 사물과 세부가 흘러간다: 위 TechCrunch 기사
- 6장, 데미스 하사비스의 말: 2025-08 팟캐스트, PC Gamer 보도, https://www.pcgamer.com/software/ai/youve-got-basically-one-ai-playing-in-the-mind-of-another-ai-google-deepmind-ceo-demis-hassabis-explains-how-ai-is-coming-full-circle-back-to-gaming/ (번역은 우리가)
- 6장, SIMA와 목표를 모르는 세계: 위 Genie 3 발표
- 7장, 웨이모의 토네이도, 침수, 코끼리: Waymo, 2026-02, https://waymo.com/blog/2026/02/the-waymo-world-model-a-new-frontier-for-autonomous-driving-simulation , Axios, 2026-02-25, https://www.axios.com/2026/02/25/ai-waymo-robotaxis-av
- 8장, 유니티 −24%, 로블록스 −13%, 테이크투 −7.9%(2026-01-30 종가): Bloomberg, https://www.bloomberg.com/news/articles/2026-01-30/unity-video-game-stocks-fall-as-google-s-ai-tool-genie-sparks-fears . 매체와 시각에 따라 유니티는 20~24%로 다르다
- 8장, Project Genie 공개와 한계 고지: 구글, 2026-01-29, https://blog.google/innovation-and-ai/models-and-research/google-deepmind/project-genie/ (고지문은 우리말로 요약)
- 이 덱의 120초 시계는 “최대 2분”에서 따온 연출이다.

## 글꼴과 라이브러리

- 쿠키런 Regular, 넥슨 Lv.1 고딕 OTF (눈누 배포 안내를 따름). 쓰인 글자만 파일 안에 넣었다.
- three.js 0.188 (MIT). 그림, 소리, 사진 파일은 쓰지 않았다. 모든 모형은 코드로 만든다.

## 고지

비공식 발표 자료. 각 회사·기관과 관계없음. 사실은 2026-12-27 기준, 표기된 출처를 따름.
