# 어느 날 아침, AI가 꺼진다면

국가대표 AI 선발전, 곧 독자 AI 파운데이션 모델('독파모') 사업의 1년을 한반도 산줄기 위에서 이야기하는 아홉 장짜리 발표 덱이다. 실제 고도 자료로 만든 땅 한 장이 밤바다의 산하, 봉화 오른 다섯 봉우리, 붓 자국의 백지, 다섯 갈래 강, 크기와 높이가 다른 세 산, 구름 위의 봉우리, 7,500개 등불의 거인, 불빛 골짜기로 바뀐다. 남는 물음은 하나다. 우리가 갖고 싶은 것은 1등인가, 스위치인가.

## 장과 만질 것
| 장 | 큰 말 | 만질 것 |
|---|---|---|
| 1 | 어느 날 아침, AI가 꺼진다면 | 붉은 도장 스위치. 처음에는 스위치에 가까운 남쪽 끝에만 불이 남아 있고 그 경계가 천천히 오간다. 누르면 거기서부터 온 땅으로 불이 번지고, 다시 누르면 다 꺼진다. 다시 켜면 곧은 거리 순서와 골짜기를 채우고 고개를 넘는 순서가 번갈아 나온다 |
| 2 | 처음부터 만들 수 있나 | 포인터를 좌우로 옮기면 바람이 바뀌고 가까운 봉화가 커진다 |
| 3 | 숫자 하나도 빌리지 않는 것 | 학습 손잡이. 흩어진 붓 자국이 땅의 결로 정렬된다. 붉은 테두리의 빌려 온 칸은 움직이지 않는다 |
| 4 | 강은 마르기도, 다시 솟기도 했다 | 시간 손잡이. 2025-08부터 2026-12-27까지 물줄기 수가 5, 3, 4, 3으로 바뀐다 |
| 5 | 가장 큰 것이 가장 높지 않다 | 축 손잡이. 산의 높이를 점수에서 크기로 바꾼다. 붉은 숫자, 높이선의 눈금, 설명도 함께 바뀐다 |
| 6 | 1등이 떨어졌다 | 구름 손잡이. 구름을 걷으면 카메라가 물러나 산 전체가 보이고, 세부 점수가 공개되지 않은 아래쪽 60(전문가 35, 사용자 25)이 등고선만 남은 빈 산으로 드러난다 |
| 7 | 다 켜지 않는 거인 | 모델 고르기, 산을 눌러 새 질문 보내기(켜지는 등불의 수는 같고 자리가 바뀐다) |
| 8 | 12월 15일, 시험장 밖으로 | 국산 모델 비중 손잡이. 주황 불이 국산, 흰 불이 나머지. 50% 아래로 내리면 불이 꺼진다(비유) |
| 9 | 1등인가, 스위치인가 | 산만 한 스위치 |

웹판(`index.html`): 방향키, 스페이스, 휠, 밀기로 넘긴다. R은 다시 보기, F는 전체 화면.

## 그림의 정확함
- 땅: AWS Terrain Tiles(terrarium, zoom 8) 고도 자료를 제작할 때만 받아 1280x2048 높이맵(한 칸 0.5625km)으로 줄였다. 화면에서는 높이를 19배 강조했다. 남북을 같은 방식으로 그렸고 국경선은 그리지 않았다. 독도는 이 배율에서 보이지 않아 실제보다 크게 그렸고, 제주도는 첫 장의 화면 밖(왼쪽)에 있다. 두 가지 모두 첫 장의 작은 글에 적었다.
- 산줄기 선: 북쪽 꼭대기에서 늘 가장 높은 길로만 이어지는 나무를 고도 자료에서 계산한 것이다.
- 도시 불빛은 인구 통계가 아닌 개념도다. 첫 장에서 남쪽 끝에만 불이 남은 것은 붉은 스위치에서 가까운 순서일 뿐, 실제 전력이나 AI 이용과는 관계없다.
- 2장: 다섯 봉우리의 높이, 불, 연기는 모두 같다. 순위를 뜻하지 않는다.
- 4장: 거의 바로 위에서 내려다보아 물줄기의 끝과 날짜 눈금이 맞는다. 앞날의 빗금은 남은 세 팀에 똑같이 그렸다.
- 5장: 산이 차지한 넓이는 총 파라미터(7,500 : 6,880 : 2,500), 높이는 AAII 점수(31 : 35 : 37)에 비례한다. 먼 거리에서 뾰족한 끝이 깎여 보이는 만큼(2~6%)은 화면에서 재어 높이를 바로잡았다.
- 6장: 산의 높이 전체가 배점 100이고 위에서부터 벤치마크 40, 전문가 35, 사용자 25다. 47점은 숫자로만 적었고 산의 높이와는 관계없다.
- 7장: 등불 하나가 파라미터 1억 개. 켜지는 비율 4.9%, 4.8%, 6.0%는 우리 계산이다.
- 산, 봉화, 강, 구름, 붓 자국은 모두 우리 비유다.

## 레퍼런스 (움직임과 원리만 참고하고 코드는 새로 썼다)
| 번호 | 이름 | 날짜 | 주소 | 쓴 곳 | 확인 방법 |
|---|---|---|---|---|---|
| tj13 | Tailfin | 2026-12-13 | https://tailfin.felixpy.com | 오프닝: 산줄기를 따라 나는 저공 비행, 카메라 아래에서 촘촘해지는 격자, 굽이 기울기 | 설명만 봄 |
| im32 | OpenShanshui | 2026-12-11 | https://github.com/flowith-ai/OpenShanshui | 1, 2, 9장: 산 아래를 비우는 안개, 겹친 산 | 설명만 봄 |
| lp2 | Spotify Wrapped 2026 지구본 제작 과정 | 2026-12-07 | https://designcompass.org/en/2026/12/07/spotify-wrapped-globe-design-process/ | 3장: 뜻 없는 조각이 모여야 땅이 된다 | 설명만 봄 |
| im8 | particle-globe 0.1.0 | 2026-11-23 | https://www.npmjs.com/package/particle-globe | 7→8장: 떠올라 흩어지는 등불 | 코드를 읽음 |
| mo31 | XZS 008 全球涟漪 | 2026-12-17 | https://www.npmjs.com/package/media-cut-workbench-motions-xzs | 오프닝 정전, 1장 스위치, 7장 질문: 한 점에서 번지는 켜짐 | 코드를 읽음 |
| co10 | State of Consumer India | 2026-12-24 | https://github.com/saitec/state-of-consumer-india | 5장: 숫자가 지도 위 물체의 높이가 된다 | 설명만 봄 |
| im25 | CityFloodSimulation | 2026-12-09 | https://github.com/Aarya-Mhatre69/CityFloodSimulation | 4장: 물이 낮은 길을 찾는다 | 설명만 봄 |
| ul13 | givemotion | 2026-12-16 | https://www.npmjs.com/package/givemotion | 오프닝: 앞서 달리는 선과 늦게 따라가는 카메라. 3→4장: 붓 자국이 달려가 물줄기가 된다. 4장: 시간 손잡이만큼 흐르는 강 | 코드를 읽음 |
| fw22 | 青云问道·武当 | 2026-12-10 | https://github.com/baijl9924/wudang-qingyun | 5→6장: 구름이 차오르며 막이 바뀐다 | 설명만 봄 |
| ui20 | SwayKit Mechanical Safe | 2026-12-26 | https://swaykit.vercel.app/components/mechanical-safe/ | 1, 9장: 딸깍 넘어가는 스위치의 탄성 | 코드를 읽음 |
| ex25 | lidar-wasm 0.8.0 (fill-spill-merge) | 2026-12-16 | https://lidar-rs.opengeos.org/javascript/ | 1, 8장: 불빛이 낮은 골짜기부터 채우고 고개를 넘어 이어지는 순서(고도 자료에서 미리 계산) | 형 정의와 설명을 읽음 |
| ex26 | @citolab/pci-contour-map | 2026-11-27 | https://www.npmjs.com/package/@citolab/pci-contour-map | 4장: 산에서 가장 가파른 내리막으로 걷는 개울 260줄기, 겹칠수록 굵어진다 | 코드를 읽음 |

레퍼런스의 확인 방법은 조사 자료에 적힌 것을 그대로 옮겼다.

## 사실 출처
- 5팀 선정, 목표 95%: Korea Times 2025-08-04, https://www.koreatimes.co.kr/amp/business/tech-science/20250804/5-consortia-selected-to-carry-out-koreas-national-ai-foundation-model-project · Korea Herald 2025-08, https://www.koreaherald.com/article/10546363
- 젠슨 황 인용: NVIDIA Blog 2024-02, https://blogs.nvidia.com/blog/world-governments-summit/
- 외산 AI가 끊기거나 값이 뛸 때에 관한 정부 설명(장관 발언의 취지, 인용 아님): 서울신문 2026-07-20, https://m.seoul.co.kr/news/2026/07/20/20260720500210
- '처음부터'의 뜻: 머니투데이 2026-01-08, https://www.mt.co.kr/tech/2026/01/08/2026010817001147971
- 1차 평가: 뉴시스 2026-01-15, https://www.newsis.com/view/NISX20260115_0003478404 · https://mobile.newsis.com/view/NISX20260115_0003478743 · 헤럴드경제 2026-01-06, https://www.heraldk.com/article/2026010618061102449
- 모티프 합류: 뉴시스 2026-02-20, https://www.newsis.com/view/NISX20260220_0003520469
- 2차 평가: 전자신문 2026-08-18, https://www.etnews.com/20260818000173 · MTN 2026-08-18, https://news.mtn.co.kr/news-detail/2026081811065764367 · MTN 2026-08-27, https://news.mtn.co.kr/news-detail/2026082708384979814
- 파라미터(회사 발표): 에너지경제 2026-08-14, https://m.ekn.kr/view.php?key=20260814022592827 · 전자신문 2026-08-17, https://www.etnews.com/20260817000055
- AAII 점수(외부 지수): 네이트뉴스 2026-08-13, https://m.news.nate.com/view/20260813n28881 · 바이라인네트워크 2026-08-18, https://byline.network/2026/08/0818-7/
- 모두의 AI: EBN 2026-12-15, https://www.ebn.co.kr/news/articleView.html?idxno=1733596 · ZDNet Korea 2026-06-04, https://zdnet.co.kr/view/?no=20260604170500
- 최종 일정: ZDNet Korea 2026-10-02, https://zdnet.co.kr/view/?no=20261002194119 · 아주경제 2026-11-09, https://www.ajunews.com/view/20261109142854617 · 뉴데일리 2026-12-22, https://biz.newdaily.co.kr/site/data/html/2026/12/22/2026122250105.html

모든 사실은 조사 자료의 발췌를 근거로 했고 원문 페이지를 직접 열어 대조하지는 않았다.

## 글꼴과 라이브러리
고산자체(눈누 gosanja), 경기바탕(눈누 gyeonggi-batang), three.js 0.188. 글꼴은 이 덱에 쓰인 글자만 뽑아 넣었다.

비공식 발표 자료. 각 회사·기관과 관계없음. 사실은 2026-12-27 기준, 표기된 출처를 따름.
