# 04 메타 뮤즈: 초지능을, 한 사람에게 하나씩

메타가 2026년 9월에 내놓은 개인 AI 에이전트 뮤즈의 약속과, 그 뒤에 남은 물음을 다루는 9장 발표 자료다. 오프닝에서 거대한 진주 한 알이 둘, 넷, 여덟을 거쳐 수만 알로 터지고, 알마다 다른 풍경이 거꾸로 맺힌다. 글자가 다 서면 큰 진주 속에도 “하나씩”과 해가 거꾸로 맺히고, 이 그림은 9장의 거꾸로 맺힌 물음과 짝을 이룬다. 모든 장은 진주라는 한 가지 물질로 이어진다.

- `Meta_Muse.pptm`(Windows와 Mac 공용), `index.html`(브라우저에서 바로 보기), `cover.jpg`

## 장별로 만질 것

| 장 | 큰 말 | 만질 것 |
|---|---|---|
| 1 | 초지능을, 한 사람에게 하나씩 | 진주 바다 위에서 포인터를 움직이면 물결이 인다 |
| 2 | 풍요보다 뜻깊은 것은 저마다의 목표라고 | 끌면 편지를 새긴 방이 돌아간다. 다음 장으로 넘기면 글자가 벽에서 떨어져 진주에 감긴다 |
| 3 | 모을 것인가, 나눌 것인가 | 실에 꿴 진주를 끌면 큰 알 하나와 천 알 사이에서 부피가 옮겨 간다 |
| 4 | 열세 달 뒤, 편지가 앱이 됐다 | 목걸이를 따라 끌면 달마다 한 알씩 켜진다. 열세 번째 알은 2026년 8월 말이고, 공개는 그 아흐레 뒤다 |
| 5 | 앱을 닫아도 일은 굴러간다 | 앱을 다시 열거나 닫는다. 어느 쪽이든 알은 계속 구르고, 알이 지나간 글자가 켜졌다가 천천히 식는다 |
| 6 | 묻기 전에는 지나가지 못한다 | 메일 보내기, 구매하기를 허락하면 센티널이 비켜서고 요청이 나간다 |
| 7 | 알 하나에, 만 명 | 하루에 쓰는 사람만 남기거나 모두 되돌린다. 남는 알은 250개다 |
| 8 | 열이틀 만에 문이 닫혔다 | 포인터를 화면 왼쪽 4분의 1 지점까지 옮기면 줄이 팽팽하게 이어지고, 가운데로 돌아오면 다시 끊어진다 |
| 9 | 나를 가장 잘 아는 것은 누구의 것인가 | 진주를 좌우로 240px쯤 끌면 속에 거꾸로 맺힌 물음이 바로 서서 멈춘다 |

## 레퍼런스

움직임과 원리만 가져와 새로 만들었고, 코드는 옮겨 쓰지 않았다. 오른쪽 칸은 자료 조사 단계에서 그 레퍼런스를 어디까지 확인했는지다. 이 덱을 만들면서는 조사 기록만 읽었고, 원래 사이트나 코드를 다시 열지는 않았다.

| 번호 | 이름 | 날짜 | 주소 | 쓴 곳 | 확인 |
|---|---|---|---|---|---|
| gh30 | liquid-glass (millkivey) | 2026-12-15 | https://github.com/millkivey/liquid-glass | 1장: 작은 방울들이 모여 글자가 되는 흑진주 제목 | 설명만 봄 |
| ul33 | Liquid Glass, duskyr (millkivey) | 2026-12-15 | https://duskyr.com/glass/ | 1장: 이어진 목이 가늘어지다 끊기는 진주의 분열 | 설명만 봄 |
| np22 | liquid-glass-renderer (CleverEAde Tangarife Zäch, MIT) | 2026-12-14 | https://eluan-ezg.github.io/liquid-glass-renderer/ | 1, 3, 4, 7, 8장: 알마다 거꾸로 맺힌 풍경 | 코드를 읽음 |
| ui6 | Iridesce UI, Tags (Brajesh Kumar) | 2026-12-17 | https://brajesh31-dev.github.io/Iridesce-UI/ | 1장: 부피를 지키며 갈라지는 반지름. 3장: 나누고 합치는 손잡이 | 코드를 읽음 |
| mo5 | GL Transitions Unstir (gre, MIT) | 2026-11-24 | https://gl-transitions.com/editor/Unstir | 1장 자개 하늘과 1→2 넘김: 휘저은 무늬 | 코드를 읽음 |
| lp4 | Grainmap (rico-vz) | 2026-12-14 | https://github.com/rico-vz/grainmap | 전체: 색표 하나로 만든 자개색, 글 자리를 가라앉힌 벽(2, 6장), 필름 알갱이 | 코드를 읽음 |
| im3 | Machine Dreams: Rainforest, Infinity Room (Refik Anadol Studio) | 2026-06-20 | https://refikanadol.com/?p=55 | 2장: 사방이 서로 비치는 방 | 설명만 봄 |
| fw11 | GSAP 4 ScrollEffect lag (GreenSock) | 2026-12-11 | https://www.npmjs.com/package/gsap/v/4.0.0-beta.6 | 2~9장: 글자마다 조금씩 늦게 굴러 들어오는 제목 | 코드를 읽음 |
| st11 | swirlseed (Peter Alexeev Dauwalter) | 2026-11-23 | https://www.npmjs.com/package/swirlseed | 전체: 마블링처럼 밀리는 자개결 | 코드를 읽음 |
| lp11 | AI Wrapped 표지 (technonium) | 2026-12-04 | https://github.com/technonium/ai-wrapped | 1장: 오프닝의 박자와 글자가 맨 나중에 서는 순서 | 코드를 읽음 |
| ex3 | @lumaform/orb 0.4.0, nacre (Ahmet Bektes) | 2026-12-13 | https://orb.lumaform.xyz | 2장 방의 벽, 6장 문의 벽, 5장 상감, 넘김 1→2: 층마다 색이 다르고 경계가 갈라지는 자개 | 코드를 읽음 |
| ex4 | @orb3d/core 0.6.0 (Amir Abushanab) | 2026-12-07 | https://www.npmjs.com/package/@orb3d/core | 1, 4, 6, 8, 9장: 두 번 꺾인 빛으로 구슬 속에 거꾸로 맺히는 그림 | 코드를 읽음 |

## 사실의 출처

기준일은 2026-12-27이다. 이 덱의 사실은 미리 조사한 자료 묶음에서 가져왔고, 아래 주소를 이 작업에서 다시 열어 대조하지는 못했다(about.fb.com은 작업 환경의 네트워크 규칙에 막혀 있었다).

| 장 | 사실 | 출처 | 날짜 |
|---|---|---|---|
| 1, 4 | 뮤즈 공개, 발표 제목 | https://about.fb.com/news/2026/09/introducing-muse-personal-ai-agent/ | 2026-09-08 |
| 2 | 저커버그 공개 편지의 한 문장(앞부분, 뒤는 …로 줄임). 같은 문장을 글자 그대로 인용한 PC Gamer 기사로 확인(자료 조사 단계) | https://about.fb.com/news/2025/07/personal-superintelligence-for-everyone/ , https://www.pcgamer.com/software/ai/artificial-superintelligence-is-now-in-sight-according-to-mark-zuckerberg-and-its-going-to-be-really-great-but-only-if-it-comes-from-meta/ | 2025-07-30 |
| 3 | 다른 회사는 자동화, 메타는 개인의 손이라는 저커버그의 주장 | https://techcrunch.com/?p=3032401 | 2025-07-30 |
| 5, 6 | 긴 목표와 계획, 앱을 닫아도 이어지는 일, 가상머신, 센티널(모두 메타 설명) | https://about.fb.com/news/2026/09/introducing-muse-personal-ai-agent/ | 2026-09-08 |
| 6 | 메일 발송과 구매 전에 묻는다 | https://abcnews.com/Technology/wireStory/meta-launches-personal-ai-agent-muse-emphasizes-safety-136284133 | 2026-09-08 |
| 7 | 약 6주 동안 1,000만 명 이상이 설정, 하루에 쓰는 비율 약 25%(회사 발표) | https://qz.com/meta-revenue-beat-muse-10-million-users-102226 | 2026-10-21 |
| 7 | 한국 하루 이용자 57만 6,829명(와이즈앱·리테일 추정, 화면에는 약 58만) | https://www.news1.kr/it-science/internet-platform/6388803 | 2026-12-15 |
| 7 | 한국 주간 이용자 뮤즈 141만, 피클 268만(와이즈앱·리테일 추정) | https://zdnet.co.kr/view/?no=20261223104426 | 2026-12-14~20 |
| 8 | 아마존이 뮤즈를 막음, 공개 뒤 12일 | https://www.technology.org/2026/09/22/amazon-blocks-meta-muse-ai-agent-shopping/ | 2026-09-20 |
| 8 | 아마존이 든 이유와 메타의 부인 | https://ppc.land/amazon-blocks-metas-muse-ai-agent-from-shopping-on-its-site/ | 2026-09 |
| 8 | 지인 프로필에 관한 분석(2차 보도) | https://sanbi.ai/blog/meta-muse-controversy-privacy-security | 2026 |

우리가 계산한 것: 3장의 지름 10분의 1(부피 1,000분의 1의 세제곱근), 7장의 약 250만(1,000만의 약 25%).

## 글꼴과 라이브러리

- 빛의계승자체 Bold(제목, https://noonnu.cc/font_page/442), 순바탕 Light(본문, https://noonnu.cc/font_page/289): 쓰는 글자만 남겨 넣었다. Instrument Serif(숫자와 영어): Google Fonts, OFL
- three.js(MIT). 그림은 모두 코드로 그렸고 이미지 파일은 쓰지 않았다

## 알림

비공식 발표 자료다. 메타를 비롯한 각 회사·기관과 관계없다. 로고와 제품 화면은 쓰지 않았고, 진주와 문은 우리가 만든 비유다.
