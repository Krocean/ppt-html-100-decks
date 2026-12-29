# 모든 그림은 소음에서 시작한다 (Black Forest Labs)

독일의 AI 연구소 Black Forest Labs를 검은 숲의 목판 그림 아홉 장으로 풀었다. 소음이 숲이 되고, 숲의 곧은 길이 창문이 되고, 창살이 잎맥이 되고, 잎맥이 손이 된다. 불빛 알갱이 하나가 첫 장부터 마지막 장까지 이어지고, 끝나면 처음 자리로 돌아온다.

`Black_Forest_Labs.pptm`(Windows와 Mac 공용), `index.html`(브라우저)로 연다.

## 장별 조작

| 장 | 제목 | 만질 것 |
|---|---|---|
| 1 | 모든 그림은 소음에서 시작한다 | 포인터를 옮기면 서 있는 자리가 바뀌어 글자가 나무줄기 사이로 흩어지고, 가운데로 오면 다시 읽힌다 |
| 2 | 소음과 그림 사이에 곧은 길이 있다 | 아래 불빛을 좌우로 끌면 t가 0과 1 사이에서 바뀐다. 실제 계산은 화소 값에 (1−t)×소음 + t×그림을 하는 것이고, 알갱이가 자리를 옮기는 모습은 그 값의 변화를 빗댄 그림이다 |
| 3 | 길이 곧으면 네 걸음이면 닿는다 | 1, 2, 4, 50을 누르면 그 걸음 수로 굽은 길과 곧은 길을 다시 걷는다 |
| 4 | 숲에서 온 사람들 | 포인터가 다가간 집의 불이 밝아진다 |
| 5 | 그리는 것은 이해하는 한 방식이다 | 불빛이 포인터를 따라가고, 비친 자리의 붓질이 고와진다 |
| 6 | 그림이 손을 뻗었다 | 손끝이 포인터를 따라온다 |
| 7 | 12월의 8일 | 눈밭을 위아래로 끌면 날짜가 바뀌고, 놓으면 가까운 날짜에 맞춰 선다 |
| 8 | 백 번 가운데 마흔세 번 | ‘다시 백 번 해 보기’를 누르면 같은 확률로 백 그루를 다시 세운다 |
| 9 | 상상할 수 있는 기계는, 만질 수도 있을까 | 소음 위로 포인터를 옮기면 그 자리에 첫 장의 숲이 보인다 |

## 직접 계산한 것

- 3장의 빗나간 거리(1걸음 63%, 2걸음 47%, 4걸음 24%, 50걸음 2%)는 이 자료가 그린 굽은 길을 오일러 방법으로 따라가 잰 값이다. 두 점 사이 직선 거리에 견준 비율이며, FLUX의 측정값이 아니다.
- 3장의 곧은 길이 0%인 것은 길이 완전히 곧은 이상적인 경우다. 실제 모델은 길을 곧게 편 뒤 증류로 걸음을 더 줄였다.
- 8장의 첫 화면은 42.92%를 반올림한 43그루다. ‘다시’부터는 한 그루마다 42.92% 확률로 따로 뽑는 우리 모의다.
- 5장의 제목은 회사가 말하는 ‘시각 지능’을 우리가 풀어 쓴 해석이다.

## 사실의 출처

| 장 | 내용 | 출처 |
|---|---|---|
| 2 | 플로 매칭: 소음과 그림을 곧은 선으로 잇는다 | 코넬대 CS5788 강의 자료, 2026 봄, https://www.cs.cornell.edu/courses/cs5788/2026sp/slides/lec16-flowmatching.pdf |
| 2 | 직선 방식을 대규모로 다듬은 논문 | arXiv 2403.03206, 2024-03, https://arxiv.org/abs/2403.03206 |
| 3 | FLUX.1 schnell은 증류로 줄인 1~4걸음 | 모델 카드, 2024-08, https://huggingface.co/black-forest-labs/FLUX.1-schnell |
| 4 | 하이델베르크대·뮌헨대 연구에서 스테이블 디퓨전으로 | GTAI, https://www.gtai.de/en/invest/services/from-the-forest-to-the-stratosphere-2011208 |
| 4 | 2024-08-01 회사 공개, 시드 3,100만 달러 | https://bfl.ai/blog/24-08-01-bfl |
| 4 | 기업 가치 32억 5천만 달러(회사 발표, 2025-12-01) | https://bfl.ai/blog/our-300m-series-b |
| 5 | 로빈 롬바흐의 말(2026-07-23, 우리말은 우리 번역) | https://via.ritzau.dk/pressemeddelelse/15059866/black-forest-labs |
| 6 | FLUX 3와 FLUX-mimic 공개(2026-07-23) | https://www.globenewswire.com/news-release/2026/07/23/3332364/0/en/black-forest-labs-unveils-flux-3-a-new-multimodal-frontier-model-for-visual-intelligence.html |
| 7 | FLUX 3.1 Image, 1메가픽셀 한 장에 약 3초(2026-12-03, 회사 주장) | https://superpowerdaily.com/posts/black-forest-labs-releases-flux-3-1-image-claiming-three-second-image-generation |
| 7 | FLUX 3.1 Video, 소리 포함 5~20초(2026-12-09) | https://llm-stats.com/blog/research/flux-3-1-video-launch |
| 7 | mimic robotics 인수, ‘아홉 자리’ 달러(2026-12-10, 회사 설명) | https://siliconangle.com/2026/12/10/black-forest-acquires-frontier-robotics-lab-mimic-to-build-next-gen-learning-systems/ |
| 8 | FLUX 3 Action, 모의 시험 RoboLab-120 종합 성공률 42.92%, 공개 당시 1위(2026-09-23, 회사 보고) | https://venturebeat.com/2026/09/23/black-forest-labs-debuts-flux-3-action-an-open-weights-ai-robotics-model-that-tops-the-leaderboard-at-half-the-size-of-its-competition |
| 8 | RoboLab은 시뮬레이션에서 재는 로봇 시험이다 | NVIDIA, https://research.nvidia.com/labs/srl/projects/robolab |
| 8 | 그 뒤 다른 모델이 46.25%로 앞섰다(2026-11) | Praxis-1 논문, https://arxiv.org/pdf/2612.04352 |

## 참고한 작업

코드를 옮겨 오지 않았고, 움직임과 짜임의 생각만 빌려 새로 썼다. ‘확인’은 레퍼런스를 모은 조사 기록의 구분이다.

| 번호 | 이름 | 날짜 | 주소 | 쓴 곳 | 확인 |
|---|---|---|---|---|---|
| st4 | Mezzotint (Shader Core) | 2026-12-02 | https://www.npmjs.com/package/@shader-core/layers | 전체: 종이에 붙박인 점의 밀도로만 명암을 찍는 인쇄 | 코드를 읽음 |
| lp15 | Stardust Christmas Tree 14초 도입부 | 2026-12-16 | https://github.com/Prism-Shadow/penguin-harness-apps | 1장: 카메라와 빛을 한 진행값으로 묶은 도입부 | 코드를 읽음 |
| ex11 | moteflux 0.1.0 | 2026-12-19 | https://github.com/chielorenz/moteflux | 1, 2장: 알갱이마다 다른 때에 떠나 곧은 선으로 옮겨 앉기 | 코드를 읽음 |
| tj7 | three.js r188 ImpostorAtlas | 2026-12-21 | https://www.npmjs.com/package/three | 3장: 카메라를 향해 서는 나무 카드로 채운 넓은 숲(아틀라스 굽기는 쓰지 않음) | 코드를 읽음 |
| np30 | painterly-pass | 2026-11-05 | https://github.com/minchenlee/three-painterly | 5장: 면에 붙어 있는 붓질 | 코드를 읽음 |
| lp6 | Seasonal Touches for DeepSeek Harness | 2026-12-14 | https://github.com/YttriumWillow/dsh-seasonal-animation | 5, 6장: 씨앗을 고정하고 값 하나로 자라는 가지 | 코드를 읽음 |
| np23 | @xprite/phase | 2026-11-29 | https://github.com/rhinoc/xprite-phase | 6→7장: 위를 향한 면부터 눈이 앉기 | 코드를 읽음 |
| ex12 | sefirah-fog 1.0.0 | 2026-11-25 | https://vishwakarmaaahan954-dot.github.io/npm_sefirah_fog/ | 9장: 포인터 자리만 걷혀 숲이 보이기 | 코드를 읽음 |

카드에 있던 fw26, lp13, np3, lp31은 살펴보았으나 쓰지 않았다.

## 글꼴과 라이브러리

- 제목: 비트로 인스파이어(눈누), 본문: 나눔명조 400, 숫자와 영어: Manufacturing Consent 400(구글 폰트). 쓴 글자만 담았다.
- three.js 0.188(MIT). 나무, 껍질, 집, 손, 눈, 소음의 그림은 모두 코드로 그렸다. 사진과 로고는 쓰지 않았다.

비공식 발표 자료. 각 회사·기관과 관계없음. 사실은 2026-12-27 기준, 표기된 출처를 따름.
