# 0.775밀리미터

주사전자현미경 속으로 들어가 HBM4를 보는 발표 덱이다. 색이 없는 은회색 세계에서 모서리만 타오르고, 색을 가진 것은 구리뿐이다. 동전의 톱니에서 시작해 ×20에서 ×2,000까지 떨어지고, 0.775밀리미터 높이의 절벽 아래에서 올려다본다. 아홉 장이 모두 한 탑의 서로 다른 거리다.

- `HBM4_775um.pptm`(Windows와 Mac 공용), `index.html`(웹판)
- 넘기기: 방향키, 스페이스, Enter, PageUp/Down. 웹판은 휠과 밀기도 된다. 소리는 없다.

## 장별로 만질 것

| 장 | 큰 말 | 만질 것 |
|---|---|---|
| 1 | 0.775mm | 포인터를 움직이면 텅스텐 탐침이 따라가고 닿은 곳의 모서리가 더 탄다 |
| 2 | 계산하느라 느린 게 아니다 | 문을 1줄에서 16줄까지 넓히면 일하는 칸의 수가 함께 는다(비유 그림) |
| 3 | 넓힐 수 없으면 쌓는다 | 끌면 D램 열여섯 장이 쌓이거나 풀리고, 다 풀면 눈높이가 올라가 넓은 땅을 내려다본다. 차지한 칸 수가 함께 바뀐다 |
| 4 | 30마이크로미터 | 8·12·16단. 전체 높이 775는 그대로, 큰 숫자(약 74, 약 45, 30)와 한 장의 두께, 맨 위 한 장이 말리는 정도, 용량이 바뀐다 |
| 5 | 뚫고, 굽고, 채운다 | 공정을 앞뒤로 끈다. 포인터 자리에서 액체가 출렁인다 |
| 6 | 길을 두 배로 | 통로 수와 핀 속도를 끌면 켜진 기둥 수, 맥박 속도, TB/s가 함께 바뀐다 |
| 7 | 쌓은 만큼 돌아왔다 | 포인터가 높이를 재는 자가 된다(층 하나 = 1조 원) |
| 8 | 가장 높은 곳이 가장 흔들린다 | 분기를 끌면 SK하이닉스 탑의 층이 붙었다 떨어진다(층 하나 = 1%). 지난 분기로 가면 2026년 3분기 값인 두 회사 탑은 어두워진다 |
| 9 | 오늘, 다시 한 층 | 새 층을 들었다 놓으면 내려앉고, 구리빛이 아래 일곱 층으로 번졌다 가라앉는다 |

## 그림에 대한 고지

- 현미경 사진이 아니라 모두 코드로 그린 그림이다. 층의 두께 30μm, 전체 높이 775μm, 통로 2,048개, 매출과 점유율의 층 수는 실제 비율과 개수대로 그렸다. 탑의 가로 폭, 틈, 기둥의 지름, 바닥판의 두께는 우리가 정했다.
- 4장의 층 수는 단수와 같다(말린 맨 위 한 장까지 8·12·16장). 맨 아래 넓은 판은 층이 아니라 받침 칩이다.
- 7장의 두 덩어리는 폭과 깊이가 같아서 높이와 앞면 넓이가 모두 매출의 비율이다. 매출과 영업이익은 HBM만이 아니라 회사 전체 값이다.
- 8장의 세 탑은 밑면이 같고 층 수가 점유율이다. 원근 때문에 앞의 탑이 조금 커 보인다. 떠 있는 판은 58%에서 줄어든 층이다.
- 3장의 도시 비유와 2장의 칸 그림은 우리 비유다.
- 8단과 12단의 한 장 두께(약 74μm, 약 45μm)는 틈과 바닥판을 16단 그림과 같게 두고 계산한 우리 값이다. 회사 발표가 아니다.
- 배율은 화면 폭을 127mm로 보고 계산했다(현미경 사진의 관례를 따른 우리 계산).
- 스택당 TB/s는 통로 수 × 핀 속도 ÷ 8로 낸 우리 계산이다.

## 레퍼런스 (움직임과 원리만 가져와 새로 만들었다)

| 번호 | 이름 | 날짜 | 주소 | 어디에 무엇으로 | 본 정도 |
|---|---|---|---|---|---|
| tj32 | Silicon Voyage | 2026-11-16 | https://beniabot.github.io/silicon-voyage/ | 오프닝과 모든 넘김: 크기의 이동, 배율 눈금 | 설명만 봄 |
| aw9 | Dwell, A new way home | 2026-12-19 | https://www.awwwards.com/websites/sites_of_the_day/ | 4→5장: 틈이 벌어지며 속이 드러남 | 이름만 확인 |
| co18 | three-isometric-cutaway | 2026-11-28 | https://patch.gg/johnpolacek/three-isometric-cutaway | 1장 깎인 숫자, 5장 단면 | 설명만 봄 |
| fw8 | GSAP 4 Layout | 2026-12-11 | https://www.npmjs.com/package/gsap/v/4.0.0-beta.6 | 1→2, 2→3장: 판이 저마다 휘어 자리를 옮김 | 코드를 읽음 |
| gh32 | wobble-fx | 2026-12-23 | https://github.com/dxu/wobble-fx | 3장: 겹겹이 떼어 보기 | 설명만 봄 |
| ui34 | Chrome 150 border-area | 2026-06-30 | https://developer.chrome.com/release-notes/150 | 글자와 판: 테두리에만 남는 빛(셰이더로) | 설명만 봄 |
| ul3 | DomLoom PourSim | 2026-12-27 | https://www.npmjs.com/package/dom-loom | 5장: 틈을 채우며 출렁이는 액체 | 코드를 읽음 |
| lp24 | YouTube Recap 2026 | 2026-12-01 | https://blog.youtube/news-and-events/youtube-recap-2026/ | 7장: 쌓인 두께가 곧 기록 | 설명만 봄 |
| ui13 | vue-peel-card | 2026-12-14 | https://github.com/Alick09/vue-peel-card | 4장: 원통에 감기듯 말리는 한 장 | 코드를 읽음 |

"본 정도"는 레퍼런스 카드를 만든 조사 단계의 기록이다.

## 사실 출처

- HBM4E 8단 32GB 양산 발표: SK하이닉스 뉴스룸, 2026-12-27, https://news.skhynix.co.kr/mass-production-hbm4e/
- HBM4E 핀 속도 16Gbps 이상: 지디넷코리아, 2026-12-27, https://zdnet.co.kr/view/?no=20261227085913
- HBM4 통로 1,024 → 2,048개: SK하이닉스 뉴스룸, 2025-09-12, https://news.skhynix.com/sk-hynix-completes-worlds-first-hbm4-development-and-readies-mass-production/
- 16단 48GB, 12단 36GB: 한국경제, 2026-01-06, https://www.hankyung.com/article/202601063564i , https://www.hankyung.com/article/2026010652011
- 775μm 높이 제한과 30μm: EE Times Japan, 2026-01, https://eetimes.itmedia.co.jp/ee/spv/2601/13/news098.html
- TSV와 MR-MUF: ServeTheHome, https://www.servethehome.com/sk-hynix-introduces-new-12-layer-hbm3-memory/ , TrendForce, https://www.trendforce.com/news/?p=15358
- 2026년 3분기 실적: SK하이닉스 뉴스룸, 2026-10-28, https://news.skhynix.co.kr/q3-2026-business-results/
- HBM 매출 점유율: 카운터포인트리서치, 2026-12-13, https://counterpointresearch.com/ko/insights/hbm-share-q3-2026 , https://korea.counterpointresearch.com/global-hbm-market-share-q2-2026/
- 주가 1,175,000원, 52주 최고가 2,987,000원: 중앙이코노미뉴스, 2026-12-24, https://www.joongangenews.com/news/articleView.html?idxno=573533
- 곽노정 대표 발언: 아주경제, 2025-03-10, https://www.ajunews.com/view/20250310181939009

자료는 검색 결과 발췌를 기준으로 했다.

## 글꼴과 라이브러리

- Gasoek One(Google Fonts, OFL), Monoplex KR(눈누 배포본). 쓰인 글자만 넣었다.
- three.js 0.188(MIT). 바깥 주소에서 불러오는 것은 없다.

비공식 발표 자료. 각 회사·기관과 관계없음. 사실은 2026-12-27 기준, 표기된 출처를 따름. 투자 권유가 아니다.
