# 바깥 별이 느려지지 않았다 (Vera Rubin)

은하의 바깥 별이 느려지지 않는다는 것을 재어 보이지 않는 물질의 증거를 내민 천문학자 베라 루빈과, 그의 이름을 딴 2026년 AI 컴퓨터와 천문대의 이야기다. 덱 전체가 1960년대 천문대의 유리 사진판 한 장이다. 하늘은 희고 별은 검으며, 보이지 않는 질량이 지나가면 별도 글자도 휜다. 그림은 모두 코드로 그렸고 관측 사진은 쓰지 않았다.

- 웹판: `index.html` / 파워포인트: `Vera_Rubin.pptm`(Windows와 Mac 공용)
- 넘기기: 방향키, 스페이스, PageUp/Down(웹판은 휠과 밀기도 된다). `R` 다시 보기, `F` 전체 화면(웹판).

## 만질 것
| 장 | 조작 |
|---|---|
| 1 바깥 별이 느려지지 않았다 | 포인터가 보이지 않는 질량이다. 별과 글자가 휜다 |
| 2 첫날 밤부터 어리둥절했다 | 좌우로 끌면 중심에서의 거리(3~24kpc)가 바뀌고, 예상과 잰 속도의 틈이 붉은 빗금으로 벌어진다 |
| 3 문에 붙인 치마 | 문을 좌우로 끌어 연다. 문 안의 밤하늘이 바닥에 비친다 |
| 4 하나가 이상하면, 스물한 개를 잰다 | 누르면 스물한 줄이 한자리에 겹친다 |
| 5 85% | 도착하면 저절로 한 번 꺼졌다 켜진다. 누르면 푸른 헤일로가 꺼지고 바깥 별이 흩어진다. 다시 누르면 돌아온다 |
| 6 내 이름보다 내 숫자 | 좌우로 끌면 별로 쓴 숫자 67, 21이 이름 RUBIN이 된다 |
| 7 전자가 들어가고, 토큰이 나온다 | 좌우로 끌면 같은 비용의 토큰 줄이 1줄에서 10줄까지 바뀐다 |
| 8 같은 해, 하늘에도 그의 이름이 켜졌다 | 좌우로 끌면 하룻밤 알림이 80만 건에서 700만 건으로 바뀐다(점 하나가 약 200건) |
| 9 그의 이름을 단 기계도 우리의 선입견을 바꿀까 | 선을 위아래로 끈다. 놓으면 다시 평평해진다 |

## 그림을 읽을 때
- 1장의 붉은 두 자취는 화면에서 재어도 길이가 같다. 속도가 같다는 뜻을 옮긴 개념도다.
- 2장의 예상 곡선은 질량이 중심에 다 몰려 있을 때의 속도, √(3/거리)이다(3kpc를 1로 놓은 우리 계산). 붉은 동그라미 67개의 자리와 평평한 선은 논문의 측정값이 아니라 모양만 옮긴 개념도다. kpc와 광년의 환산은 단위의 정의에서 왔다.
- 4장의 은하 크기와 곡선은 개념도다. 은하는 21개, 곡선도 21개다.
- 5장의 큰 원과 붉은 원의 넓이 비는 100:15다(붉은 원 안 15, 그 바깥의 푸른 부분 85). 가장자리에서 별이 휘는 것은 렌즈 효과를 과장한 그림이다. 실제 헤일로의 크기가 아니다.
- 7장의 바깥 고리는 72칸(GPU), 안쪽 고리는 36칸(CPU)이다. "같은 비용으로 10줄"은 회사가 말한 "최대 10분의 1"을 뒤집은 우리 계산이다.
- 8장의 화면 안 점은 약 4,000개(80만 건)에서 약 35,000개(700만 건)다. 검은 원 셋은 하늘을 훑는 창의 상징이고 실제 망원경의 거울이 아니다.

## 레퍼런스(움직임과 원리만 가져와 새로 만들었다)
| 번호 | 이름 | 날짜 | 주소 | 쓴 곳 | 확인 |
|---|---|---|---|---|---|
| tj24 | Linux Galaxy | 2026-12-22 | https://linux-galaxy.tsortanidis.app | 1~5장, 반지름마다 도는 속도가 다른 별 은하 | 설명만 봄 |
| mo11 | GL Transitions StarTrails | 2026-11-25 | https://gl-transitions.com/editor/StarTrails | 1장과 8→9, 머리와 꼬리를 따로 두는 별의 자취 | 코드 설명을 읽음 |
| fw13 | HyperFrames gravitational-lens | 2026-04-14 | https://www.npmjs.com/package/@hyperframes/shader-transitions | 1→2, 글까지 삼키는 중력 렌즈 | 코드 설명을 읽음 |
| ex29 | @theprototype.io/blackhole | 2026-12-16 | https://www.npmjs.com/package/@theprototype.io/blackhole | 오프닝과 1장, 덩어리는 끝까지 그리지 않는 휨 | 코드 설명을 읽음 |
| ul9 | Flair, Black hole silhouette | 2026-12-27 | https://www.npmjs.com/package/@pixerate/flair | 오프닝, 하늘이 끌려가는 세기 조절 | 코드 설명을 읽음 |
| st7 | Curved Grid (Shader Core) | 2026-12-02 | https://www.npmjs.com/package/@shader-core/layers | 1장, 포인터가 또 하나의 질량 | 코드 설명을 읽음 |
| mo1 | GL Transitions AccretionDisk | 2026-11-25 | https://gl-transitions.com/editor/AccretionDisk | 6→7, 앞 장의 빛이 원반으로 감김 | 코드 설명을 읽음 |
| mo2 | GL Transitions Merger | 2026-11-25 | https://gl-transitions.com/editor/Merger | 4→5, 은하들이 서로 감기며 합쳐짐 | 코드 설명을 읽음 |
| im23 | rubinobs-animations | 2026-11-01 | https://github.com/aboucaud/rubinobs-animations | 8장, 하늘을 훑는 둥근 창 | 설명만 봄 |
| gh25 | starlight-gestures | 2026-11-27 | https://github.com/oyoungsoo97-hub/starlight-gestures | 5→6, 두 자리를 가진 별이 휘돌며 옮겨 앉음 | 설명만 봄 |
| gh15 | Black-hole-simulation | 2026-12-17 | https://github.com/KennyT87/Black-hole-simulation-GPT-6.3-Astra | 오프닝, 배경 별이 고리로 눌림 | 설명만 봄 |
| ex30 | @risan/filmlab | 2026-12-26 | https://filmlab.risanb.com | 전체, 밝은 별 둘레에만 생기는 번짐과 현상 | 코드 설명을 읽음 |

"코드 설명을 읽음"은 조사 단계에서 코드를 읽고 정리한 카드를 보았다는 뜻이다. 원래 코드는 옮기지 않았다.

## 사실 출처
- 67곳, 3~24kpc: Rubin & Ford, ApJ 159, 1970, https://ui.adsabs.harvard.edu/abs/1970ApJ...159..379R/abstract
- 은하 21개, 4~122kpc: Rubin 외, ApJ 238, 1980-06, https://ui.adsabs.harvard.edu/abs/10.1086/158003/abstract
- "첫날 밤이 끝날 무렵…": https://www.space.com/vera-rubin.html
- 1965년 팔로마: https://gruber.yale.edu/recipient/vera-c-rubin / 문에 붙인 치마(전하는 이마다 세부가 다름): https://www.womenshistory.org/education-resources/biographies/vera-rubin
- 물질의 약 85%(매체에 따라 80~90%): https://www.nature.com/articles/542032a , https://www.mpg.de/24915532/vera-rubin-pioneer-of-dark-matter
- 발견이 아니라 증거: https://www.scientificamerican.com/blog/guest-blog/vera-rubin-didnt-discover-dark-matter/
- "명성은 덧없다…": Discover 1990-10 재인용, https://blogs.scientificamerican.com/sa-visual/vera-rubins-numbers/
- "과학은 관측이…": In Quest of the Universe(2007) 등 재인용, https://todayinsci.com/R/Rubin_Vera/RubinVera-Quotations.htm
- 엔비디아는 "루빈"이라는 이름을 2024년 6월에 이미 예고했다: https://www.tomshardware.com/pc-components/gpus/nvidia-rubin-revealed-as-blackwell-successor-powerful-vera-cpu-coming-too
- 베라 루빈 플랫폼 정식 공개, 2026-01-05: https://nvidianews.nvidia.com/news/rubin-platform-ai-supercomputer / 72 GPU, 36 CPU: https://www.nvidia.com/en-us/data-center/vera-rubin-nvl72
- 토큰 비용 최대 1/10(회사 주장, MoE 모델 조건), 2026-01: https://www.techrepublic.com/article/news-nvidia-introduces-vera-rubin-ces-2026/
- 알림 80만 건(2026-02-24)과 예상 700만 건: SLAC, 2026-02-25, https://www6.slac.stanford.edu/news/2026-02-25-nsf-doe-vera-c-rubin-observatory-launches-real-time-discovery-machine-monitoring
- 2026-06-29 관측 시작: Rubin Community, 2026-07-10, https://community.lsst.org/t/2026-07-10-early-operations-update-start-of-lsst/12280

## 글꼴과 도구
조선일보명조, 마루부리, Special Elite. 그림은 WebGL2로 직접 짰고 그림 라이브러리는 쓰지 않았다. 글자는 캔버스에 그려 판과 함께 휘며, 같은 글이 화면 낭독기용으로 문서에 들어 있다.

비공식 발표 자료. 각 회사·기관과 관계없음. 사실은 2026-12-27 기준, 표기된 출처를 따름.
