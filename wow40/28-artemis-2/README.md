# 252,756마일 (Artemis_II)

네 사람이 2026년 4월 달을 돌아오며 사람이 지구에서 가장 멀리 나간 기록을 새로 쓴 비행을, 자막이 달린 영화 한 편처럼 본다. 달 표면은 충돌구 크기 분포를 따르는 높이장이고, 그림자는 해의 높이에 맞춰 실제로 계산된다. 사진, 로고, 얼굴은 쓰지 않았다. 모두 코드로 그린 그림이다.

## 장별 조작
| 장 | 큰 말 | 만질 것 |
|---|---|---|
| 1 | 여기서 집까지, 약 40만 6,800킬로미터(땅의 숫자는 252,756마일) | 포인터를 올리면 해가 높아지며 그림자가 짧아지고, 내리면 길어진다. 좌우로 고개를 돌린다 |
| 2 | 56년 동안 아무도 넘지 못한 선 | 줄 위를 위아래로 훑으면 그해의 기록이 켜진다 |
| 3 | 네 사람, 작은 방 하나, 열흘 | 좌우로 끌면 우주선이 돌고 창빛이 자리를 훑는다 |
| 4 | 해가 아니라, 지구가 졌다 | 손잡이를 끌면 그 거리에서 보이는 지구의 크기가 된다 |
| 5 | 가장 멀리 간 순간, 지구는 보이지 않았다 | 단추를 누르면 40분이 40초로 흐른다. 다시 누르면 진짜 속도 |
| 6 | 침묵 뒤의 첫마디 | 초승달 모양의 지구를 끌면 낮이 온다 |
| 7 | 캐럴 | 위아래로 끌면 해가 뜨고 진다. 그림자가 함께 움직인다 |
| 8 | 마하 33 | 아래로 끌면 불길이 걷히고 바다까지 내려간다. 다음 임무가 나온다 |
| 9 | 지금 내 옆자리는 누구인가 | 지구를 끌어 돌린다 |

넘김은 방향키, 스페이스, PageUp/PageDown.

## 우리 계산
- 킬로미터는 우리가 환산했다(1마일 = 1.609344km). 252,756마일은 약 406,771km, 4,101마일은 약 6,600km.
- 2장의 선: 1,096픽셀이 252,756마일. 아폴로 13호의 끝은 248,655마일로 1,078.2픽셀, 차이 4,101마일은 17.8픽셀이다. 지구 지름(약 7,918마일)은 같은 비율로 34픽셀. 줄은 1970~2025년 56개와 2026년 금빛 1개, 모두 57개이고 열 해마다 틈을 두었다. 그래서 "지구 반 개".
- 4장의 겉보기 지름: 2 × asin(지구 반지름 3,959마일 ÷ 거리). 252,756마일에서 약 1.8도. 거리는 지구 중심에서 잰 것으로 보고 계산했다. "엄지손톱"은 우리 비유다.
- 1, 4, 6장은 같은 날 저녁이라 해가 왼쪽 뒤, 지구는 초승달 모양이 되게 했다. 땅에 드는 빛과 지구에 드는 빛을 장마다 해의 방향 하나에서 계산했다. 해의 정확한 방위는 자료가 없어 우리가 정했다. 1, 4장의 지구는 달 풍경에 견주어 약 2배 크게, 6장은 더 크게 그렸다(화면에 적음).
- 5장의 7:02쯤: 오후 7:00 최근접과 "약 2분 뒤 가장 먼 점"이라는 보도에서 더한 값이다.
- 화면의 달 지형, 선실, 5장의 은하수, 재돌입 불길, 낙하산은 상상해 그린 것이며 실제 모습의 재현이 아니다. 7장의 충돌구도 실제 캐럴 충돌구의 모양이 아니다.

## 레퍼런스 (움직임과 원리만 참고, 코드는 새로 씀)
| 번호 | 이름 · 날짜 | 주소 | 쓴 곳 | 확인 정도 |
|---|---|---|---|---|
| gh22 | dustline · 2026-12-18 | https://github.com/will-decker/dustline | 1, 4, 7장: 낮은 해 하나와 완전한 그늘, 아주 약한 지구 반사광 | 설명만 봄 |
| aw5 | The Aviator · 2026-12-23 | https://www.awwwards.com/websites/sites_of_the_day/ | 8→9: 구름이 차올랐다가 하늘로 열리는 노출(하얗게 번쩍이지 않음) | 이름만 확인 |
| mo15 | GL Transitions Reentry · 2026-12-22 | https://gl-transitions.com/editor/Reentry | 8장: 뒤로 넓어지며 식는 재돌입 꼬리, 찢어지는 가장자리 | 코드를 읽음 |
| np29 | dither-moon · 2026-12-22 | https://moon.erickdonado.com | 달 지형: 공처럼 둥글지 않고 납작하게 빛나는 반사(Lommel-Seeliger) | 코드를 읽음 |
| np17 | @takustaqu/atmosphere · 2026-12-27 | https://github.com/takustaqu/atmosphere | 1장: 해 둘레의 빛 얼룩을 해의 위치에서 계산하는 생각 | 코드를 읽음 |
| im19 | Soundings · 2026-12-13 | https://github.com/muratcankoylan/soundings | 3장: 이름과 자리를 벽 하나에 나란히 두는 배치 | 설명만 봄 |
| ui32 | Sky-Tear · 2026-12-22 | https://1227akash.github.io/Sky-Tear/ | 7→8: 불길이 검은 띠를 찢는 순간 | 설명만 봄 |
| ex37 | earthlight 0.2.1, 지평선과 렌즈 · 2026-11-23 | https://earthlight.maxvyshniakov.com | 1, 6장: 지평선에서 마지막 빛이 반짝이고 꺼짐 | 코드를 읽음 |
| ex38 | earthlight 0.2.1, 고도 레버 · 2026-11-23 | https://earthlight.maxvyshniakov.com | 4장: 같은 손길에 같은 배수로 멀어지는 손잡이 | 코드를 읽음 |

## 사실 출처
- 거리 기록 252,756마일과 248,655마일, 차이 4,101마일: NASA, 2026-04-10(05-07 갱신), https://www.nasa.gov/news-release/nasa-welcomes-record-setting-artemis-ii-moonfarers-back-to-earth/
- 통신 두절 40분(계획값): NASA, 2026-04-06, https://www.nasa.gov/blogs/missions/2026/04/06/artemis-ii-flight-day-6-crew-wraps-historic-lunar-flyby/
- 지구가 지는 장면, 오후 6:41(미국 동부): PBS, https://www.pbs.org/newshour/science/photos-boundary-breaking-artemis-ii-captures-view-of-earthset-from-moons-far-side
- 오후 7:00 최근접, 약 2분 뒤 지구에서 가장 먼 점: Space.com, https://www.space.com/space-exploration/artemis/artemis-2-astronauts-head-toward-earth-record-breaking-moon-flyby
- 승무원: Scientific American, https://www.scientificamerican.com/article/nasas-artemis-ii-crew-experience-total-solar-eclipse-from-space/
- 우주선 이름과 출발일: https://en.wikipedia.org/wiki/Artemis_II
- "we will always choose Earth" / "We will always choose each other.": CBC, 2026-04-06, https://www.cbc.ca/news/science/artemis-lunar-flyby-apollo-13-record-9.7153912
- 캐럴 충돌구 제안: NPR, 2026-04-07, https://www.npr.org/2026/04/07/nx-s1-5776440/artemis-moon-crater-carroll-wiseman (국제천문연맹의 승인 여부는 확인하지 못함)
- 마하 33: OPB, 2026-04-10, https://www.opb.org/article/2026/04/10/artemis-ii-astronauts-return-from-moon-with-a-splashdown-to-close-out-a-record-breaking-lunar-voyage
- 돌아오는 경로 변경: Space.com, https://www.space.com/space-exploration/artemis/all-eyes-on-orions-heat-shield-artemis-2-astronauts-will-hit-earths-atmosphere-at-a-record-breaking-25-000-mph-on-april-10
- "planet Earth, you are a crew.": 2026-04-11 귀환 행사, https://www.organism.earth/library/document/artemis-ii-post-mission-presentation , https://www.pbs.org/newshour/science/cheers-welcome-artemis-ii-astronauts-home-after-record-breaking-trip
- 3호와 4호 계획(목표일 뿐이며 바뀔 수 있음): CBS News, 2026-02, https://www.cbsnews.com/news/nasa-artemis-moon-program-overhaul/ , Space Coast Daily, 2026-12, https://spacecoastdaily.com/2026/12/nasa-targets-monday-morning-rollout-of-artemis-iii-rocket-to-launch-pad-39b-at-kennedy-space-center/

위 주소는 조사 자료에 적힌 것을 옮겼다. 덱을 만들면서 다시 열어 보지는 않았다. 영어 인용의 우리말은 이 덱의 번역이다.

## 글꼴과 라이브러리
- 서울남산체 M, 서울한강체 M (@noonnu 배포본), Michroma (Google Fonts). 덱에 쓴 글자만 담았다.
- three.js, d3-geo, topojson-client, world-atlas(Natural Earth 육지 윤곽, 공개 자료).

비공식 발표 자료. 각 회사·기관과 관계없음. 사실은 2026-12-27 기준, 표기된 출처를 따름.
