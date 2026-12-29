# AI는 어둠 속의 글쟁이다 (World Labs)

언어만 배운 AI를 "어둠 속의 글쟁이"라 부른 페이페이 리와 World Labs의 열 달 반을 아홉 장으로 따라간다. 손전등을 들고 글자가 쌓인 창고를 빠져나와, 붓질 66,000개로 된 세계를 걷는다. 붓질은 한 벌뿐이라 노을 항구, 옛 바다, 컵 속, 구름, 마을, 해의 길이 모두 같은 붓질의 다른 자리다.

## 조작법

넘기기는 화살표, 스페이스, Enter, PageUp/PageDown.

| 장 | 만질 것 |
|---|---|
| 1 | 마우스를 움직이면 조각배에 선 사람의 손전등이 창고 안의 글자를 비춘다 |
| 2 | 오른쪽 아래 손잡이: 눈을 뜬 정도. 붓질 수가 함께 바뀐다 |
| 3 | 손잡이로 두 컵 바닥 사이의 거리를 눈대중해 본다. 손을 떼면 주황 자가 자라며 실제 거리가 나온다 |
| 4 | 그림을 좌우로 끌면 구름을 돌아본다. 손을 놓으면 가까운 그림에 붙고(30도를 넘기면 다음 그림), 4초 뒤 다시 스스로 돈다 |
| 5 | 손잡이는 격자 띠의 한가운데다. 왼쪽 끝은 전부 점, 오른쪽 끝은 전부 면 |
| 6 | 아래 자: 지난 시간(초). 들어오면 20초째에서 시작해 1분에 10 m의 속도로 칠하고, 10 m에서 멈춘다 |
| 7 | 손잡이: 날짜를 2025-11-10(0일째)까지 되감으면 그날까지의 해만 남는다 |
| 8 | 손잡이: 결제가 멈춘 2026-12-08까지 되돌리면 떨어진 붓질이 액자로 돌아온다. 대부분 마지막 며칠에 떨어진다 |
| 9 | 마우스가 손전등이 된다 |

## 레퍼런스

움직임과 원리만 참고했고 코드와 그림은 모두 새로 만들었다.

| 번호 | 이름 | 날짜 | 주소 | 어디에 무엇으로 | 확인 |
|---|---|---|---|---|---|
| aw22 | Monet 100 | 2026-12-06 | https://100yearsmonet.com | 전체: 세계를 입체 붓질로 | 이름만 확인 |
| tj31 | Pigment Orbits | 2026-12-22 | https://lyazs.github.io/pigment-orbits/ | 장 넘김: 붓질이 물감처럼 다음 그림으로 흐름 | 설명만 봄 |
| im15 | @a2f0/skyline | 2026-12-27 | https://www.npmjs.com/package/@a2f0/skyline | 1, 7→8, 8: 한 카메라에서만 평면인 그림이 입체로 벌어짐 | 코드를 읽음 |
| ex8 | @flatsolid/photo-relief | 2026-12-08 | https://svgtostl.org/image-to-stl | 1: 액자 속 돛이 먼저 부풀어 나옴 | 코드를 읽음 |
| ex7 | @hoard-engine/lighting | 2026-12-04 | https://www.npmjs.com/package/@hoard-engine/lighting | 1, 9: 손전등이 닿는 곳만 보임 | 코드를 읽음 |
| mo17 | GL Transitions Pupil | 2026-11-24 | https://gl-transitions.com/editor/Pupil | 1→2, 2→3: 조였다 열리는 눈 | 코드를 읽음 |
| im29 | Anamorphic-Cloud | 2026-12-06 | https://github.com/DevBineet/Anamorphic-Cloud | 4: 서는 자리마다 다른 그림이 되는 구름 | 설명만 봄 |
| co5 | Emotion Agency | 2026-12-18 | https://tympanus.net/codrops/2026/12/18/emotion-agency/ | 전체: 한 세계 안의 카메라 이동 | 설명만 봄 |
| lp9 | Gather | 2026-11-30 | https://designcompass.org/en/2026/11/30/gather-dao-photo-particle-animation/ | 8: 붓질이 떨어져 바닥에 쌓임 | 설명만 봄 |

배정된 fw3, tj20, gh14는 쓰지 않았다.

## 사실 출처

- 페이페이 리, 「From Words to Worlds: Spatial Intelligence is AI's Next Frontier」, 2025-11-10: https://drfeifei.substack.com/p/from-words-to-worlds-spatial-intelligence (1장과 3장의 인용)
- 페이페이 리, TED 2024 전사본: https://singjupost.com/with-spatial-intelligence-ai-will-understand-the-real-world-fei-fei-li-transcript/ (2장. 시각과 캄브리아기 폭발을 잇는 설명은 가설)
- TIME, 페이페이 리: https://time.com/7339693/fei-fei-li-ai/ (4장. 공간 지능은 상상, 지각, 행동을 잇는 능력)
- 페이페이 리의 X 글(세 능력): https://x.com/drfeifei/status/1987891813387292725 (4장. 우리말로 옮긴 요약)
- TechCrunch, 2025-11-12: https://techcrunch.com/2025/11/12/fei-fei-lis-world-labs-speeds-up-the-world-model-race-with-marble-its-first-commercial-product/ (5장, 8장)
- World Labs, Martel, 2026-12-21: https://www.worldlabs.ai/blog/martel (5장)
- Futurum, Martel: https://futurumgroup.com/insights/world-labs-martel-turns-a-single-image-into-an-editable-3d-world/ (6장. 회사 발표를 옮긴 보도)
- TechCrunch, 2026-02-18: https://techcrunch.com/2026/02/18/world-labs-lands-200m-from-autodesk-to-bring-world-models-into-3d-workflows (7장)
- World Labs, Atlas, 2026-09-01: https://worldlabs.ai/blog/atlas (7장, 8장)
- AMD IR, 2026-09-28: https://ir.amd.com/news-events/press-releases/detail/1299/amd-to-acquire-world-labs-to-advance-the-future-of-ai-compute (7장)
- AMD IR, 2026-11-16: https://ir.amd.com/news-events/press-releases/detail/1306/amd-completes-acquisition-of-world-labs (7장)
- World Labs Docs, Marble 종료 안내: https://docs.worldlabs.ai/discontinuation (8장. 12-08 요금제 변경과 크레딧 구매 중단, 2027-01-08 종료. 계정·만든 세계·크레딧은 Atlas로 옮겨지지 않음)
- Radiance Fields, Marble 종료 보도: https://radiancefields.com/world-labs-will-discontinue-marble-on-january-8-2027 (8장)

우리 계산: 3장의 컵 거리 14 cm(바닥 벽에서 바닥 벽까지, 컵 높이를 9 cm로 잡음), 6장의 집(벽 높이 2.4 m, 폭 4.5 m)과 사람 키(1.6 m), 7장의 322일(2025-11-10부터 2026-09-28까지)과 해의 길(폭과 기울기는 보기 좋게 바꿈). 5장과 6장의 마을과 땅은 직접 만든 그림이며 World Labs 모델의 출력이 아니다.

## 글꼴과 라이브러리

- 세방고딕 Bold, 민산스 Regular (눈누), Science Gothic (Google Fonts)
- three.js (MIT)

## 고지

비공식 발표 자료. 각 회사·기관과 관계없음. 사실은 2026-12-27 기준, 표기된 출처를 따름.
