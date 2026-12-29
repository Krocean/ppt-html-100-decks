# 36분마다 지구 한 바퀴, 운전석은 비어 있다

사람이 운전하지 않는 택시가 2026년에 어디까지 왔는지를, 그 차가 세상을 보는 방식으로 그린 9장짜리 발표 덱이다. 화면에는 레이저 점만 있고, 점의 색은 물건의 색이 아니라 차에서 잰 거리다(붉으면 가깝고 푸르면 멀다). 본그림의 점은 늘 153,000개, 로보택시용 라이다 한 개가 0.1초에 찍는 양이며, 장이 바뀔 때마다 같은 점이 다음 물건이 된다(바닥의 고리가 고리 도로로, 고리 도로가 곧은 길로, 비탈길이 벽으로, 벽이 지도로).

비공식 발표 자료. 각 회사·기관과 관계없음. 사실은 2026-12-27 기준, 표기된 출처를 따름.

## 여는 법과 넘기는 법

- `Robotaxi_Empty_Seat.pptm`(Windows와 Mac 공용)을 슬라이드 쇼로 연다. `index.html`은 브라우저에서 바로 열린다.
- 넘기기: 오른쪽·왼쪽 화살표, 스페이스, PageUp·PageDown. 첫 장의 오프닝은 6.6초.

| 장 | 큰 말 | 만질 것 |
|---|---|---|
| 1 | 36분마다 지구 한 바퀴 | 포인터를 움직이면 그쪽이 더 또렷이 스캔된다 |
| 2 | 0.1초에 15만 3천 점 | 카메라·라이다·레이더를 끄고, 안개와 밤을 켠다. 있다고 아는 수와 무엇인지 아는 수가 따로 바뀐다(개념도) |
| 3 | 한 주에 1만 번에서 92만 5천 번으로 | 손잡이로 시간을 되감는다. 고리의 둘레는 실제 비율 |
| 4 | 사람이라면 78번, 이 차는 9번 | 거리 손잡이, 대물 청구와 대인 청구 |
| 5 | 그래도 아이가 뛰어나왔다 | 고요한 장. 포인터로 시점만 조금 움직인다 |
| 6 | 9 하나를 더 얻으려면 열 배 | 감각의 세기를 끌면 아래쪽 길이 평평해진다(개념도) |
| 7 | 11월 11일, 고속도로의 문이 닫혔다 | 벽을 누르면 그 자리에서 빛이 되돌아온다 |
| 8 | 상암의 빈 운전석, 광주의 목표 200대 | 달력을 끌면 1대, 105대, 120대, 200대 |
| 9 | 얼마나 안전해야 충분히 안전한가 | 받아들일 청구 건수를 정하면 길가에 기둥이 선다 |

## 레퍼런스

아래의 어느 것도 코드나 그림을 옮겨 오지 않았다. 조사 메모에 적힌 모습과 방법을 보고 이 덱에 맞게 새로 만들었다. "본 정도"는 조사 메모에 기록된 확인 정도다.

| 번호 | 이름 | 날짜 | 주소 | 쓴 곳 | 본 정도 |
|---|---|---|---|---|---|
| tj26 | Dashsplat (R44VC0RP) | 2026-11-22 | https://github.com/R44VC0RP/dashsplat | 1장 오프닝: 스캔 고리가 닿은 시각에 점이 켜지고 식는다. 못 본 자리는 구멍으로 둔다 | 설명만 봄 |
| aw7 | Autopilot (Awwwards SOTD) | 2026-12-21 | https://www.awwwards.com/websites/sites_of_the_day/ | 2장: 41개의 갈 길이 부챗살로 펴졌다 하나만 남는다(방법은 우리 생각) | 이름만 확인 |
| ul27 | Living Boston (RealMithrandir) | 2026-12-01 | https://boston.pja.fyi | 8장: 위에서 본 살아 있는 두 동네와 달리는 차 | 설명만 봄 |
| np19 | three-cinematic-dof (kajukabla) | 2026-12-19 | https://github.com/kajukabla/three-cinematic-dof | 4장에서 5장으로: 통계의 기둥이 빛망울로 흐려지고 초점이 하루로 옮겨 간다 | 코드를 읽음 |
| lp20 | Tempest Globe (RezAIT00) | 2026-11-25 | https://github.com/RezAIT00/tempest-globe | 1장 오프닝: 도시가 작은 지구를 감싸고, 붉은 점 하나가 그 길을 한 바퀴 돌아 닫는다 | 설명만 봄 |
| mo23 | GL Transitions Runway (gre) | 2026-11-21 | https://gl-transitions.com/editor/Runway | 7장에서 8장으로: 벽이 뒤로 넘어가 바닥(지도)이 된다 | 코드를 읽음 |
| im34 | osint-visuals (Ghongha007) | 2026-11-25 | https://github.com/Ghongha007/osint-visuals | 2장: 물건 뒤에 생기는 라이다 그림자가 물건의 자리를 말해 준다 | 설명만 봄 |
| ex31 | @lumaform/orb 0.4.0, echo-rings (Ahmet Bektes) | 2026-12-13 | https://orb.lumaform.xyz | 7장의 중심: 벽에 부딪힌 빛이 고리로 퍼지고, 넓어진 고리 하나가 기억처럼 남는다 | 코드를 읽음 |
| ex32 | @ridewolf/city-flythrough 0.3.0 | 2026-12-09 | https://github.com/Ridewolf/city-flythrough | 8장: 차마다 씨앗 하나로 자리와 길이 정해져, 언제 돌아와도 같은 차가 같은 길을 달린다 | 코드를 읽음(압축된 부분은 일부만) |

배정됐지만 쓰지 않은 것: co34 Rain Window, fw33 AUREL. 비와 공기 흐름은 거리만 보는 이 세계에 맞지 않아 뺐다.

## 사실의 출처

- 주 700만 마일, 한 주 92만 5천 회, 15개 도시(회사 발표, 2026-12-22): https://waymo.com/blog/2026/12/2026-year-in-review/ , https://thenextweb.com/news/waymo-7000-robotaxis-15-us-cities-2026-review
- 약 281바퀴, 약 36분: 우리 계산. 1,127만 km를 지구 둘레 4만 75 km로 나누고, 한 주 10,080분을 그 수로 나눴다.
- 주당 탑승 횟수의 흐름(회사 발표): https://techcrunch.com/2025/02/27/waymo-has-doubled-its-weekly-robotaxi-rides-in-less-than-a-year/ (2025-02-27), https://insideevs.com/news/791245/waymo-rides-per-week-2026-doubled/ (2026)
- 초당 153만 점, Hesai AT128(제조사 발표): https://www.hesaitech.com/hesais-at128-powers-didi-and-gac-aions-first-mass-produced-l4-robotaxi/ . 0.1초에 153,000점은 우리 계산이다.
- 대물 청구 9건 대 78건, 대인 청구 2건 대 26건, 2,530만 마일(스위스리와 웨이모의 공동 연구, 2024-12): https://www.nbcbayarea.com/investigations/waymo-driverless-cars-safety-study/3740522/
- 갱신판, 대물 93.7%, 대인 95.2% 적음, 2억 2천만 마일 이상(2026-12): https://waymo.com/blog/2026/12/swissre220milestudy/
- 산타모니카, 2026-01-23: https://www.kqed.org/news/12071764/waymo-under-federal-investigation-after-robotaxi-strikes-child-outside-elementary-school , https://www.axios.com/2026/01/29/waymo-accident-santa-monica-nhtsa (2026-01-29). 시속 약 17마일에서 6마일 미만은 회사가 밝힌 값이다. 바닥의 줄은 그 두 값 사이를 고르게 줄였다고 보고 그린 우리 그림이다.
- 돌고프 인용(2026-08-04 보도): https://electrek.co/2026/08/04/waymo-co-ceo-camera-only-self-driving-tesla/ . 9 하나마다 약 열 배: https://www.carscoops.com/2026/08/waymo-camera-only-self-driving/
- 머스크 인용(2019-04-22): https://techcrunch.com/?p=1815481
- 고속도로 운행 정지와 "an imminent hazard to public safety"(2026-11-11 발효): https://www.claimsjournal.com/news/national/2026/11/18/341384.htm (2026-11-18), https://www.foxbusiness.com/technology/waymo-issues-double-safety-recall-days-after-california-bans-robotaxis-from-freeways (2026-11)
- 상암, 2026-12-15 시작: 서울시 미디어허브(2026-12) https://mediahub.seoul.go.kr/archives/2020354 , 보조 출처 정보통신신문 https://www.koit.co.kr/news/articleView.html?idxno=210428 . 차 대수는 확인하지 못해 한 대만 그렸다.
- 광주 첫 차, 2026-11-30: https://view.asiae.co.kr/article/2026113011282561998 . 초기에는 시험운전자가 함께 탄다: https://news.jkn.co.kr/post/1173519 . 11월 말까지 넘겨받은 차는 105대이고, 연말 120대와 2027년 1월 200대는 목표다: https://www.fnnews.com/news/202611271504097566 (2026-11-27)
- 9장의 달린 거리: 주 700만 마일을 초로 나눈 약 18.63 km에 발표 시간을 곱한 우리 어림이다.

2장의 센서 비교와 6장의 두 길은 개념도이며 실제 성능 수치가 아니다. 8장의 동네 모양은 실제 지도가 아니다. 영어 인용의 우리말은 우리가 옮겼다.

## 글꼴과 라이브러리

- 글꼴: 코레일체 Condensed(제목, `korail-condensed-regular`), 나눔스퀘어 네오 Variable(본문, `nanum-square-neo-variable`), 티머니 둥근바람 ExtraBold(보조, `tmoney-round-wind-extra-bold`). 눈누(noonnu)에 실린 무료 글꼴이며 파일 안에 필요한 글자만 넣었다.
- three.js 0.188, d3-geo, topojson-client, world-atlas(Natural Earth 땅 모양). 번들은 esbuild.
