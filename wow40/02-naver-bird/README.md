# 쓸모는 넓게, 신뢰는 깊게

네이버가 2026년 12월 16일 내놓은 개인형 AI 에이전트 앱 ‘버드’를, 새벽에서 다시 새벽까지 하루 동안의 하늘과 새 65,536마리로 읽는 발표 덱이다. 첫 장의 새 떼는 옆에서 보면 ‘넓게’, 앞에서 보면 ‘깊게’로 읽히는 한 덩어리이고, 넘길 때마다 같은 떼가 풀려 다음 그림으로 다시 앉는다. 남는 물음은 하나, 어디까지 맡기고 어디서 멈추게 할까.

‘새’는 우리 비유다. 서비스 이름의 뜻은 확인되지 않았다.

## 파일

- `Naver_Bird.pptm`: PowerPoint 발표 파일 (Windows와 Mac이 같은 파일)
- `index.html` : 브라우저용(방향키로 넘기고, F 전체 화면, R 다시 재생)

## 만질 것

| 장 | 해 볼 것 |
|---|---|
| 1 | 새 떼를 옆으로 끌면 떼가 돌아 ‘넓게’와 ‘깊게’를 오간다 |
| 2 | 낱말(탐색, 예약, 구매, 길찾기)을 누르면 떼가 거기까지 차례로 몸을 뒤집는다 |
| 3 | 손잡이를 끌어 두 떼의 속도 차이를 1배에서 8배까지 바꾼다 |
| 4 | 하늘이나 ‘눌러서 보내 주기’를 누르면 떼가 다음 선까지만 간다. 네 번 누르면 마지막 선을 지나 날아오르고, ‘처음부터 다시’로 되돌린다 |
| 5 | 벌집 칸을 누르면 그 칸만 풀리고 옆 칸은 그대로다 |
| 6 | 포인터가 또 한 마리의 매가 되어 떼를 가른다 |
| 7 | 큰 글자 ‘30초’나 ‘1분’을 누르면 그 시간을 실제로 기다린다 |
| 8 | 기둥에 포인터를 올리면 그 떼가 산호색으로 몸을 뒤집는다 |
| 9 | 도착하고 2초 뒤 첫 선이 저절로 내려온다. 하늘을 눌러 네 개까지 긋고, 끌면 가까운 두 일 사이에 선다 |

포인터가 지나가면 그 자리의 새가 비켰다가 돌아온다(8장의 기둥은 셈이라서 그대로 있다). 새 떼는 어느 장에서나 글자 둘레를 스스로 비켜 난다. 만지지 않아도 발표는 그대로 이어진다.

## 레퍼런스

움직임과 원리만 가져왔고 코드는 모두 새로 썼다.

| 번호 | 이름 | 날짜 | 주소 | 쓴 곳 | 확인 정도 |
|---|---|---|---|---|---|
| ul5 | prismdeck, particles 장 넘김 (seijikohara) | 2026-12-15 | https://www.npmjs.com/package/prismdeck | 모든 넘김: 앞 장의 새가 날아가 다음 장의 새가 된다 | 코드를 읽음 |
| co16 | pixelweb (Henner4746) | 2026-12-10 | https://henrik.click/pixelweb/ | 1장: 새마다 출발을 늦춰 글자를 짓는 방식 | 설명만 봄 |
| np20 | webgpu-grass (jakobholmelund, MIT) | 2026-12-07 | https://github.com/jakobholmelund/webgpu-biome | 넘김과 6장: 이웃한 새가 같은 바람을 타는 결 | 코드를 읽음 |
| im18 | maplibre-gl-wind 0.2.4 (Vinayak Kulkarni) | 2026-12-13 | https://www.npmjs.com/package/maplibre-gl-wind | 7장: 화면 잔상 없이 지나온 시간을 새로 남기는 원 | 코드를 읽음 |
| fw4 | Vizzuality 제왕나비 이주 지도 | 날짜 미확인 | https://thefwa.com/judging | 2장: 네 구간이 이어 달리는 띠 | 설명만 봄 |
| fw7 | GSAP 4 RedirectPlugin (GreenSock) | 2026-12-11 | https://www.npmjs.com/package/gsap/v/4.0.0-beta.6 | 넘김: 멈춤 없이 휘어 도착하는 길 | 코드를 읽음 |
| mo16 | GL Transitions Shoal (gre, MIT) | 2026-11-25 | https://gl-transitions.com/editor/Shoal | 1, 2, 6장: 몸을 뒤집으면 산호색 배가 보여 그림이 바뀐다 | 코드를 읽음 |
| im1 | teamLab, 공명하는 오보이드와 나무 | 2026-11-25 | https://www.teamlab.art/press/hamarikyu261023/ | 2장: 한 번 누르면 거리 순으로 옮아가는 뒤집힘 | 설명만 봄 |

## 사실과 출처 (2026-12-27 기준)

- 제목 “쓸모는 넓게, 신뢰는 깊게”: 네이버 보도자료 부제, 2026-12-16, https://navercorp.com/media/pressReleasesDetail?seq=10035002
- 2장 영어 원문: NAVER 영문 보도자료, 2026-12, https://www.navercorp.com/en/media/pressReleasesDetail?seq=10035011 (번역은 우리가)
- 최대 약 8배: 쿠폰 적용 최저가 비교와 예약 가능 객실 조회 기준, 출시 시점 **네이버 자체 측정**. 비교 대상 이름은 공개 확인되지 않음. https://www.ajupress.com/view/20261216084012983
- 자체 API 연결, 사람이 승인하는 네 단계, 이용자별 암호화 키: 플래텀, 2026-12-16, https://platum.kr/archives/301281 (장면의 순서는 설명을 위해 우리가 놓음)
- 혼자서 할 수 없는 일, 레드티밍, AI 세이프티 센터: 디지털투데이 영문판, https://www.digitaltoday.co.kr/en/view/139809/naver-launches-bird-ai-agent-from-search-to-bookings-and-shopping
- 341,610명(12월 16~20일): 와이즈앱·리테일 **추정**, 디지털데일리, 2026-12-21, https://www.ddaily.co.kr/page/view/2026122116120570373
- 30초~1분: 출시 직후 기자의 체험, 연합뉴스 계열, 2026-12, https://www.koreancenter.or.kr/news/articleView.html?idxno=1454951
- 34만, 114만, 141만, 268만(12월 14~20일, 버드는 닷새치): 와이즈앱·리테일 **추정**, 지디넷코리아, 2026-12-23, https://zdnet.co.kr/view/?no=20261223104426
- 외부 에이전트 로그인을 막았다는 지적: https://www.koreancenter.or.kr/news/articleView.html?idxno=1450035 , http://www.metanews.co.kr/news/articleView.html?idxno=29188

## 글꼴과 라이브러리

- Grandiflora One, Gowun Batang (둘 다 Google Fonts, SIL OFL). 쓰인 글자만 파일 안에 넣었다.
- three.js 0.188 (MIT). 그림, 소리, 사진 파일은 쓰지 않았다. 새와 하늘은 모두 코드로 그린다.

## 고지

비공식 발표 자료. 각 회사·기관과 관계없음. 사실은 2026-12-27 기준, 표기된 출처를 따름.
