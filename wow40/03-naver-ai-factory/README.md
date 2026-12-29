# 지키던 집이, 만드는 집이 됐다

팔만대장경을 지킨 장경각에서 이름을 딴 데이터센터 ‘각 세종’이 200MW AI 공장을 짓는 이야기를, 끝없는 목판 서고 한 곳을 걸으며 보는 아홉 장짜리 발표다. 목판의 앞면은 새긴 글, 뒷면은 불빛 박힌 쇳판이다. 첫 장의 큰 글자 閣은 화면에 얹은 그림이 아니라, 깊이가 저마다 다른 벽·바닥의 판 수천 장이 한 자리에서 볼 때만 맞춰지는 글자다.

## 파일
- `Naver_AI_Factory.pptm`(Windows와 Mac 공용), `index.html` (브라우저). 방향키·스페이스로 넘긴다. 브라우저에서는 `R` 다시 재생, `F` 전체 화면.

## 만질 것
| 장 | 조작 |
|---|---|
| 1 | 포인터를 움직이면 閣이 판으로 흩어지고, 두세 초 멈추면 다시 맞춰진다 |
| 2 | 종이를 왼쪽으로 끌어 판에 덮고, 오른쪽으로 끌어 뗀다 |
| 3 | 봄·여름·가을·겨울을 눌러 바람길(바로 / 간접)을 바꾼다 |
| 4 | 바닥을 누르면 세로와 가로가 그 자리로 온다 |
| 5 | 아무 판이나 누르면 거기서부터 전체가 뒤집힌다 (집 ↔ 공장) |
| 6 | 불씨를 끌면 등불이 55 → 200 → 1,000개로 실제 개수만큼 켜진다 |
| 7 | 나이테 위로 포인터를 옮기면 가운데부터 그 줄까지의 돈을 센다 |
| 8 | 서가를 좌우로 끌면 칸이 20에서 200까지 흰빛으로 채워지고 제목의 칸 수와 5년치 금액(우리 계산)이 함께 바뀐다 |
| 9 | 포인터로 불빛을 옮겨 새김을 비춘다 |

오른쪽 아래 초는 장을 넘길수록 짧아지고, 마지막 장에서 남은 토막이 무대에 놓인다.

## 레퍼런스 (움직임과 원리만 가져와 새로 만들었다)
| 번호 | 이름 · 만든 이 · 날짜 | 주소 | 쓴 곳 | 확인 |
|---|---|---|---|---|
| im17 | @micropasts/glb-model-viewer · MicroPasts · 2026-12-10 | https://www.npmjs.com/package/@micropasts/glb-model-viewer | 1장 오프닝: 눕힌 불빛으로 깊은 새김 꺼내기 | 코드를 읽음 |
| fw6 | GSAP 4 ThreePlugin getInstances · GreenSock · 2026-12-11 | https://www.npmjs.com/package/gsap/v/4.0.0-beta.6 | 1장·5장: 판마다 제 시간표로 뒤집히는 벽 | 코드를 읽음 |
| lp22 | AWS 새 브랜드 아이덴티티 · Koto · 2026-12-11 | https://designcompass.org/en/2026/12/11/aws-rebrand-koto-building-blocks/ | 5장: 칸은 그대로 두고 면만 바꿔 글자를 갈아 끼우기 | 설명만 봄 |
| ui26 | gpucanvas · Berkant Ay · 2026-12-12 | https://berkantay.github.io/gpucanvas/ | 1장 오프닝: 획 속에서 한 장, 한 장에서 전체 벽으로 물러나기 | 코드를 읽음 |
| mo20 | GL Transitions Multitude · gre · 2026-11-25 | https://gl-transitions.com/editor/Multitude | 4→5: 작은 판 수천 장이 모여 다음 그림이 되기 | 코드를 읽음 |
| tj22 | Chain Reaction · Andre Frelicot · 2026-12-17 | https://chainreaction.andrefrelicot.dev | 1장 파도, 5장: 하나를 누르면 전체로 번지는 연쇄 | 설명만 봄 |
| co3 | The Spark · Ethan Chiu · 2026-12-22 | https://tympanus.net/codrops/2026/12/22/the-spark/ | 6→7: 같은 불빛 1,000개를 등·빛무리·반사로 다시 그리고 나이테로 모으기 | 설명만 봄 |
| tj5 | PlayCanvas Splat Grid Eruption · PlayCanvas · 2026-06-23 | https://www.npmjs.com/package/playcanvas | 4→5: 한 점에서 솟아 제자리에 꽂히는 판 | 코드를 읽음 |
| lp32 | Danish calendar candle · ronnikn · 2026-11-28 | https://github.com/ronnikn/danish-christmas-calendar-candle | 모든 장: 발표가 나아간 만큼 타는 초 | 설명만 봄 |
| ex1 | @kestack/dune 0.0.2 · pkishorez · 2026-12-19 | https://www.npmjs.com/package/@kestack/dune | 2장·9장: 글자를 높이로 읽어 등불 쪽 모서리만 밝히기 | 코드를 읽음 |
| ex2 | @drawcall/glow 0.1.1 · drawcall · 2026-12-12 | https://www.npmjs.com/package/@drawcall/glow | 3장: 창살 자국을 끌고 가는 빛줄기(여덟 걸음) | 코드를 읽음 |

“확인”은 레퍼런스를 모은 사람의 기록을 그대로 옮긴 것이다.

## 사실 출처
- 이름의 유래, 각 춘천 2013년 6월, “현재 기록을 보존하고 전하는 일은 역사적 소명”: 전자신문 2019-04-18 https://www.etnews.com/20190418000211
- 부지 29만 4,000㎡ = 축구장 41개: 머니투데이 2023-11 https://news.mt.co.kr/mtview.php?no=2023110711020025037
- 나무(NAMU) 3세대와 계절별 바깥 공기: The Korea Times 2025-10-28 https://www.koreatimes.co.kr/business/tech-science/20251028/operation-efficiency-at-core-of-ai-infrastructure-capability
- 바닥 난방과 도로 눈 녹이기: ZDNet Korea 2025-10-28 https://zdnet.co.kr/view/?no=20251028053951
- 로봇 세로·가로: https://www.navercorp.com/service/datacenterGak
- DSX, 베라 루빈, 블랙웰, 젠슨 황 인용: NVIDIA Newsroom 2026-07-24 https://nvidianews.nvidia.com/news/naver-nvidia-and-brookfield-to-expand-koreas-national-ai-factory-infrastructure-buildout
- 55MW → 200MW → 1GW(장기 구상): 한국경제 2026-07-26 https://www.hankyung.com/article/202607266169i · GPU 약 10만 개: 2026-07-27 https://www.hankyung.com/article/202607277196g
- 100억 달러, 90 : 10: PR Newswire 2026-07 https://www.prnewswire.com/news-releases/naver-partners-with-brookfield-and-nvidia-to-expand-koreas-national-ai-factory-infrastructure-buildout-302834577.html · 네이트 뉴스 2026-07-25 https://m.news.nate.com/view/20260725n06867
- 에셋코 구조: AI타임스 https://www.aitimes.com/news/articleView.html?idxno=213463 · 지분 4.54%: 2026-10-30 https://www.aitimes.com/news/articleView.html?idxno=216835 · 11-12 완료 발표: 디지털투데이 https://www.digitaltoday.co.kr/news/articleView.html?idxno=714808
- 20MW, 5년, 약 2조 원: 서울경제TV 2026-11-12 https://www.sentv.co.kr/article/view/sentv202611120038 · 180MW 논의 중: 비즈워치 2026-11-12 https://news.bizwatch.co.kr/article/mobile/2026/11/12/0010
- 2027년 상반기 첫 매출 전망: ZDNet Korea 2026-11-12 https://zdnet.co.kr/view/?no=20261112095600 · 브룩필드 인프라 6-K https://www.sec.gov/Archives/edgar/data/0001406234/000140623426000008/bipq32026ex991.htm

우리가 정한 것: 3장의 창살(장경각에 빗댄 연출), 41개 축구장의 배치와 로봇의 길, 나이테와 등불에 돈·전기를 맞춘 비유, 8장의 “같은 값이라면” 금액. 100억 달러를 나이테로 옮길 때는 한 줄이 2억 달러다.

## 글꼴과 라이브러리
- 큰 글자 EBS 훈민정음 글꼴(눈누 `ebs-hunminjeongeum-sba`), 본문 KoPub 바탕(`ko-pub-batang`), 閣 한 글자의 외곽선 Noto Serif KR 900
- three.js 0.188. 그림 파일 없이 전부 코드로 그렸다

비공식 발표 자료. 각 회사·기관과 관계없음. 사실은 2026-12-27 기준, 표기된 출처를 따름.
