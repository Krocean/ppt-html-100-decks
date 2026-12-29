# 1조 2천억 원에, 아니오

거울 같은 실리콘 원판 하나로 만든 발표 덱이다. 4,537칸의 원판이 기울면 무지개가 쓸고 지나가고, 갈라지고 솟아 도시가 되고, 다시 누워 다음 장의 그림이 된다. 반항이라는 이름을 단 한국의 두 AI 칩 회사, 리벨리온과 퓨리오사AI가 무엇을 거절했고 무엇을 아직 증명하지 못했는지 이야기한다. 오프닝에서는 원판 가득 켜진 "1조 2천억"이 절단선에 갈라져 빌딩으로 부서지고, 골목 안의 한 자리에서만 벽의 빛이 "아니오"로 맞는다.

- `Korean_AI_Chips.pptm`(Windows와 Mac 공용), `index.html`(웹판)
- 넘기기: 방향키, 스페이스, Enter, PageUp/Down. 웹판은 휠과 밀기도 된다. 소리는 없다.

## 장별로 만질 것

| 장 | 큰 말 | 만질 것 |
|---|---|---|
| 1 | 1조 2천억 원에, 아니오 | 포인터를 움직이면 골목 안의 눈이 옮겨져, 벽마다 나뉘어 비친 글자가 어긋난다 |
| 2 | 이름부터 반항이다 | 화면을 누르고 있으면 모든 칸이 같은 쪽을 보고 세 이름이 사라진다. 포인터는 빛의 방향이다 |
| 3 | AI의 진짜 약점은 전기다 | 질문을 1개에서 4개까지 늘리면 양쪽에 같은 답이 켜지고 불의 크기는 다르게 자란다(비유) |
| 4 | 180와트로 하는 일 | 전력 예산을 3~40kW로 끌면 들어가는 서버의 수가 바뀐다 |
| 5 | 넷이 하나처럼 | 조각을 끌어 떼면 빛이 꺼지고 메모리 용량이 36GB씩 준다. 가까이 놓으면 다시 맞물린다 |
| 6 | 증명은 고객이 한다 | 세 숫자는 처음부터 보인다. 이름을 누르면 카메라가 그곳으로 가고 자세한 사실이 나온다. 다시 누르면 돌아온다 |
| 7 | 적의 손을 잡다 | 가운데를 잡고 옆으로 끌면 배선이 벌어져 오가던 빛이 끊긴다. 거꾸로 끌면 이어진다 |
| 8 | 아직 증명하지 못한 것 | 2024년과 2025년 매출을 누르면 서 있는 칸이 103개와 320개로 바뀐다. 2024년에는 2025년의 손실 구덩이가 메워진다 |
| 9 | 이기는 것인가, 남는 것인가 | 포인터로 조명을 옮기면 두 칩의 그림자가 돌고 길어진다. 칩은 작아도 그림자는 링을 채운다는 뜻이다 |

## 그림에 대한 고지

- 색: 4, 5, 7, 8, 9장에서 퓨리오사AI는 청록, 리벨리온은 보라, 엔비디아는 호박색이다. 9장의 호박색 줄은 엔비디아의 링, 위에 선 두 칩은 두 회사다. 6장의 금빛은 회사 색이 아니라 켜진 창문이다.
- 4장: 서버 한 대의 길이는 전력에 비례한다(3kW와 10kW, 폭과 높이는 같다). 10kW는 "10kW 이상"의 최솟값으로 셌다. 3kW는 카드 4장 측정값을 8장으로 환산한 회사 비교값이다. 대수 비교일 뿐 일의 양은 같지 않다.
- 6장: 회색 탑과 금빛 탑은 밑면이 같고 높이가 1 대 2.25다. 불 켜진 낮은 칸은 40개다("40여 대").
- 8장: 칸 하나가 1억 원이다. 2025년에 비어 있는 칸은 2,069개, 서 있는 칸은 320개(2024년은 103개)로 실제로 세어 그렸다. 회색 바닥의 나머지 칸은 자료가 아니라 원판이다.
- 3장의 불, 5장의 칩 평면도, 6장의 도시, 7장의 배선 수, 9장의 링은 우리 비유이며 실제 제품의 모습이 아니다.
- 인용문의 우리말은 원문을 옮긴 번역이다.

## 레퍼런스 (움직임과 원리만 가져와 새로 만들었다)

| 번호 | 이름 | 날짜 | 주소 | 어디에 무엇으로 | 본 정도 |
|---|---|---|---|---|---|
| np7 | schiller | 2026-11-22 | https://useschiller.com | 모든 장: 칸마다 결의 방향과 간격이 다른 회절 격자 | 코드를 읽음 |
| mo7 | GL Transitions SoapFilm | 2026-11-22 | https://gl-transitions.com/editor/SoapFilm | 1장: 벽의 높이와 깊이를 따라 흐르는 간섭색 띠 | 코드를 읽음 |
| tj25 | WebGPU Virtual Mesh | 2026-12-03 | https://webgpu-virtual-mesh.neuralcolumn.com/ | 5장과 5→6장: 큰 판이 작은 칸으로 갈라짐 | 설명만 봄 |
| ul16 | ThreeUI Japanese Tower | 2026-09-01 | https://www.npmjs.com/package/@designcodeio/threeui | 오프닝: 솟는 빌딩의 갓 잘린 면이 밝게 빛남 | 코드를 읽음 |
| aw23 | PDA Architecture | 2026-12-05 | https://www.awwwards.com/websites/sites_of_the_day/ | 오프닝: 절단선이 그어진 평면도가 일어서 벽이 됨 | 이름만 확인(요소는 우리 생각) |
| gh23 | glass-gpu | 2026-12-09 | https://github.com/wixette/glass-gpu | 5장: 한 칩을 칸 단위로 들여다봄 | 설명만 봄 |
| co31 | Infinite Liquid Glass Grid | 2026-09-08 | https://tympanus.net/codrops/2026/09/08/building-an-infinite-liquid-glass-grid-with-three-js-webgpu-and-tsl/ | 5장: 떨어지면 꺼지고 가까우면 들러붙는 조각 | 설명만 봄 |
| ex27 | tmmcore | 2026-12-18 | https://aai2k.github.io/tmmcore/ | 1장: 자란 높이에 따라 색이 순서대로 바뀜 | 코드를 읽음 |
| ex28 | GDS-Lens | 2026-12-17 | https://lowenth.al/GDS-Lens/ | 모든 장: 블록마다 무늬가 다른 칩 평면도 | 코드를 읽음 |

배정된 st29(Rule 90 Automaton)와 co33(Dual-Scene Fluid X-Ray Reveal)은 쓰지 않았다. "본 정도"는 레퍼런스 카드를 만든 조사 단계의 기록이다.

## 사실 출처

- 메타의 8억 달러 제안과 거절: TechCrunch, 2025-03-24, https://techcrunch.com/2025/03/24/ai-chip-startup-furiosaai-reportedly-turns-down-800m-acquisition-offer-from-meta/ (언론 보도, 양사 공식 확인 안 함) , 머니투데이, https://www.mt.co.kr/future/2025/03/24/2025032416054252400
- 이름의 뜻: 바이라인네트워크, 2021-12-17, https://byline.network/2021/12/17-168/ , TechSpot, https://www.techspot.com/news/110791-startup-furiosaai-moves-toward-mass-production-ai-chip.html
- 추론 집중 전략, 박성현 대표 발언: 서울경제 영문판, 2026-05-28, https://en.sedaily.com/news/2026/05/28/rebellions-ceo-park-npu-era-will-break-nvidias-monopoly
- 백준호 대표 발언: 파이낸셜뉴스 영문판, 2026-07-16, https://en.fnnews.com/news/202607161504003484
- 카드 180W: https://furiosa.ai/renegade-spec , 서버 3kW와 DGX H100 10kW 이상: https://furiosa.ai/nxt-rndg-server , https://furiosa.ai/rngd
- 리벨100: Tom's Hardware, ISSCC 2026, https://www.tomshardware.com/tech-industry/semiconductors/isscc-2026-rebellions-ucie-rebel-100
- LG AI연구원 2.25배: The Register, 2025-07-22, https://www.theregister.com/2025/07/22/sk_furiosa_ai_lg/
- SK텔레콤 40여 대, 200억 원 이상: 한국경제, 2026-11-23, https://www.hankyung.com/article/2026112349541
- 리스본: The Register, 2026-07-07, https://theregister.com/ai-and-ml/2026/07/07/south-korean-chip-startup-furiosaai-invades-european-datacenters/5267884
- 엔비디아, 리벨리온, SK텔레콤 협력: NVIDIA Newsroom, 2026-11-08, https://nvidianews.nvidia.com/news/nvidia-rebellions-and-sk-telecom-announce-collaboration-to-advance-sovereign-ai-infrastructure-with-nvidia-nvlink-fusion
- 리벨리온 매출과 순손실: 지디넷코리아, 2026-04-15, https://zdnet.co.kr/view/?no=20260415160608 , https://www.dhilbo.co.kr/news/articleView.html?idxno=2718 (감사보고서 기준 보도)
- 상장: https://www.mt.co.kr/en/future/2026/10/27/2026101117254365514 , https://www.ebn.co.kr/news/articleView.html?idxno=1697476
- 기업가치 약 29억 달러: 디지털투데이, 2026-10, https://www.digitaltoday.co.kr/en/view/121000/furiosaai-raises-820-billion-won-series-d-valued-at-3-8-trillion-won (회사 발표)
- 링 발언: Dealroom, https://dealroom.co/news/144444-koreas-rebellions-raises-435m-at-2-5b-valuation-to-take-on-nvidia/ (발언일 미확인)

자료는 검색 결과 발췌를 기준으로 했다.

## 글꼴과 라이브러리

- Y 스포트라이트체, G마켓 산스(눈누 배포본), Noto Sans KR(Google Fonts, OFL). 쓰인 글자만 넣었다.
- three.js 0.188(MIT). 바깥 주소에서 불러오는 것은 없다. 그림 파일은 없고 모두 코드로 그린다.

비공식 발표 자료. 각 회사·기관과 관계없음. 사실은 2026-12-27 기준, 표기된 출처를 따름. 투자 권유가 아니다.
