# 48초

핵융합을 "몇 도인가"가 아니라 "몇 초인가, 넣은 것보다 더 나왔는가"로 읽게 하는 9장짜리 발표.
도넛 모양 장치 안을 날다가 벽을 뚫고 나오면, 한국의 KSTAR가 1억 도 플라즈마를 붙든 48초가 초시계로 떠 있다.
같은 고리와 바늘과 자석이 장마다 모습을 바꿔 가며 끊기지 않고 이어진다.

- `Fusion_48s.pptm`: PowerPoint 발표 파일 (Windows와 Mac이 같은 파일)
- `index.html` : 브라우저용
- `src/` : 원본

## 조작

넘김은 방향키, 스페이스, 클릭 도구 그대로다. 만지지 않아도 발표는 완성되어 있다.

| 장 | 제목 | 만질 것 |
|---|---|---|
| 1 | 핵융합, 1억 도를 붙든 시간 | 고리를 누르면 진짜 48초가 흐른다. 다음 장으로 넘겨도 오른쪽 위에서 계속 센다. 48초가 되면 불이 꺼진다. 다시 누르면 멈춘다 |
| 2 | 1920년, 한 사람이 별의 연료를 짐작했다 | 별 가까이로 마우스를 옮기면 별이 밝아지고 바늘이 끌려간다 |
| 3 | 태양은 무게로, 우리는 자석으로 붙든다 | 자석을 끌어 돌리면 바늘 5,200개가 자기장을 따라 돌아선다 |
| 4 | 끝이 없는 그릇을 만들었다 | 옆으로 끌면 고리가 열려 점이 새고, 다시 끌면 닫힌다. 샌 점의 수를 센다 |
| 5 | 기록은 온도가 아니라 초로 적힌다 | 옆으로 끌면 터널을 20초부터 300초 목표까지 오간다. 1초가 벽의 1도 |
| 6 | 아직, 넣은 것보다 덜 나왔다 | 위아래로 끌면 나온 열이 0.67에서 10까지 자란다. 고리 하나가 넣은 열의 10분의 1 |
| 7 | 네 곳이 같은 선을 향한다 | 옆으로 끌면 해가 2026에서 2035로 넘어가며 약속이 청록으로 켜진다 |
| 8 | 한국은 약속한 해를 당겼다 | 위아래로 끌면 출구가 멀어지고 가까워진다. 고리 하나가 1년. 9년(2035년)과 24년(2050년대) 사이에서는 발표된 해가 없으므로 연도를 쓰지 않는다 |
| 9 | 우리는 그것을 정말 필요로 하는가 | 누르고 있는 동안만 고리가 켜진다 |

## 레퍼런스

배정된 10개 가운데 8개를 썼다. 구현 방법만 참고해 새로 짰다. 코드나 그림을 옮겨 오지 않았다.

| 번호 | 이름 | 날짜 | 주소 | 어디에 무엇으로 | 확인한 정도 |
|---|---|---|---|---|---|
| tj9 | @aeronautic/afterburner 0.6 | 2026-12-22 | https://romainlg29.github.io/aeronautic/docs/afterburner/start/introduction/ | 1·5장 플라스마의 흰 심지와 바깥으로 식는 색 | 코드를 읽음 |
| ul34 | FireyJS | 2026-12-21 | https://github.com/maxliebscher/FireyJS | 1·5장 플라스마의 밝은 심지와 흐르는 결 | 설명만 봄 |
| mo4 | GL Transitions FieldReversal | 2026-11-24 | https://gl-transitions.com/editor/FieldReversal | 3장 두 극 사이 바늘 밭, 2>3 넘김에서 일제히 돌아서기 | 코드를 읽음 |
| tj2 | Shaders MagneticFilings | 2026-10-06 | https://www.npmjs.com/package/shaders | 3장 끌어서 돌리는 자석과 쌍극자 방향 | 코드를 읽음 |
| gh9 | tornado-3js | 2026-12-09 | https://github.com/crossps/tornado-3js | 2장 별로 길어 올려지는 휘어진 기둥 | 설명만 봄 |
| im2 | teamLab: Pillars of Constant Flux | 2026-11-25 | https://www.teamlab.art/press/hamarikyu261023-2/ | 6장 값이 키를 정하는 기둥 | 설명만 봄 |
| ex33 | @lumaform/orb 0.4.0 hopf 엔진 | 2026-12-13 | https://orb.lumaform.xyz | 5>6 넘김에서 도넛을 두른 고리들 | 코드를 읽음 |
| ex34 | shaderous 0.6.0 | 2026-12-24 | https://guillochon.github.io/shaderous/ | 3>4 넘김에서 끝과 끝이 이어지는 순간 | 코드를 읽음 |
| co14 | Vulcan Volcano Simulator | 2026-12-10 | https://github.com/macuseri686/Vulcan-Volcano-Simulator | 쓰지 않음 | 설명만 봄 |
| im24 | 3D CERN & FCC 시뮬레이터 | 2026-12-02 | https://github.com/kenzohikari/3d-cern-accelerator-simulator | 쓰지 않음 | 설명만 봄 |

## 사실의 출처

사실은 2026-12-27 기준이다. 조사 묶음에 정리된 출처를 따랐다. 인용문은 검색 결과에 보인 문장이고 원문 쪽을 직접 열어 대조하지는 못했다.

| 장 | 내용 | 날짜 | 주소 |
|---|---|---|---|
| 1, 5 | KSTAR 이온온도 1억 도 48초, H-모드 102초, 300초 목표 | 2024-03-20 | https://www.fnnews.com/news/202403200917292331 |
| 5 | 20초 | 2020-11-24 | https://www.mt.co.kr/tech/2020/11/24/2020112312334057653 |
| 5 | 30초 | 2023-02-23 | https://www.newsis.com/view/NISX20230223_0002203502 |
| 5 | 300초 목표 시점이 2030년대 중반쯤으로 | 2025-12 | https://www.inews24.com/view/wrlted/1966273 |
| 5 | EAST 1,066초 | 2025-01-20 | https://www.physicsworld.com/a/chinas-experimental-advanced-superconducting-tokamak-smashes-fusion-confinement-record/ |
| 5 | WEST 1,337초 | 2025-02-12 | https://irfm.cea.fr/en/2025/02/west-sets-a-new-plasma-duration-record/ |
| 2 | 에딩턴 인용 | 1920-08-24 | https://todayinsci.com/E/Eddington_Arthur/EddingtonArthur-Atom-Quotations.htm |
| 3 | 태양 중심 약 1,500만 도, 지상 1억~1억 5천만 도 | 날짜 확인 안 됨 | https://fusionforenergy.europa.eu/what-is-fusion , https://www.iaea.org/bulletin/what-is-fusion-and-why-is-it-so-difficult-to-achieve |
| 3, 4 | 자기력선과 토카막 | 날짜 확인 안 됨 | https://www.energy.gov/node/4444676 |
| 4 | 곧은 원통은 양 끝으로 샌다 | 날짜 확인 안 됨 | https://en.wikipedia.org/wiki/Tokamak |
| 6 | JET 0.67, ITER 설계 목표 10 (50 MW, 500 MW) | 날짜 확인 안 됨 | https://www.iter.org/faq , https://www.iter.org/sci/goals |
| 6 | NIF 이득 4.13. 레이저가 표적에 준 에너지만 센 값 | 2025-04-07 | https://annual.llnl.gov/sites/annual/files/2026-02/llnlannual25-3-national-ignition-facility.pdf |
| 7 | SPARC 자석 18개 중 8개. 회사 SNS를 2차 출처가 전함 | 2026-09-22 | https://www.ventureatlas.org/product/commonwealth-fusion-systems-sparc |
| 7 | SPARC 2027년 첫 플라즈마 목표 | 2026-01-07 | https://fortune.com/2026/01/07/fusion-power-commonwealth-sparc-nuclear-fusion-pilot-ai-siemens-nvidia/ |
| 7 | BEST 582톤 자석, 2027년 말 완공, 2030년 무렵 시연 목표 | 2026-08-18 | https://www.businesstoday.in/science/story/china-completes-giant-582-tonne-magnet-for-artificial-sun-targets-fusion-energy-by-2030-549600-2026-08-18 , https://www.neimagazine.com/news/best-tokamak-moves-toward-2030-goal |
| 7 | 헬리온 1억 5천만 도 (회사 발표) | 2026-02-13 | https://helionenergy.com/newsroom/helion-achieves-new-fusion-energy-milestones |
| 7 | 헬리온 2028년 초기 운전 목표 | 2026-09-08 | https://www.axios.com/pro/climate-deals/2026/09/08/helion-energy-fusion-net-electricity-date-year |
| 7 | ITER 중심부 모듈 9개 중 6개 (7월 28일 기준) | 2026-07-29 | https://www.iter.org/sites/default/files/media/2026-07/2026-07_pr_two-thirds-of-tokamak-core-in-place_0.pdf |
| 7 | ITER 2034년 연구 운전 시작 목표 | 2026-09-09 | https://ans.org/news/2026-09-09/article-8375/iter-reports-substantial-progress-in-assembly-and-installation-work |
| 8 | 한국 로드맵 2050년대에서 2035년 실증으로, 8대 핵심기술 | 2025-12-19 | https://www.segye.com/newsView/20251219510644 |
| 8 | 한국형 혁신 핵융합로 설계 과제 시작, 발전 100 MWe급은 장기 목표 | 2026-06-17 | https://v.daum.net/v/20260617163943842 |
| 9 | 아르치모비치 인용. 크리스 르웰린 스미스의 글에 실린 영어 번역, 발언일 확인 안 됨 | 날짜 확인 안 됨 | https://elementy.ru/lib/430851 |

그림에서 실제 비율인 것: 5장 벽의 각도(1초가 1도), 6장 두 기둥의 높이(고리 수), 7장 자석과 모듈의 개수, 8장 남은 해의 수.
1장의 사람은 자석 높이에 맞춘 키다. 실제 KSTAR 자석 높이 4.2 m(심사에서 확인한 값, arXiv 1501.07169, 출처 하나)와 사람 1.7 m의 비율이다. 고리의 반지름은 실제보다 작게 그려서, 반지름을 기준으로 하면 사람이 더 커야 한다.
장치의 모양과 색은 이해를 돕는 그림이고 실제 도면이 아니다. 같은 말을 1장 화면에도 적었다.
5장의 "2026-12-27까지 더 긴 1억 도 기록은 찾지 못했다"는 검색해서 못 찾았다는 뜻이다. 없다는 증명은 아니다.

## 글꼴과 라이브러리

- 제목과 숫자: ef-macho (눈누), 본문: Pretendard. 쓰인 글자만 파일 안에 넣었다.
- three.js 0.188 (MIT). 나머지는 이 폴더의 코드다. 외부 주소를 부르지 않는다.

## 고지

비공식 발표 자료. 각 회사·기관과 관계없음. 사실은 2026-12-27 기준, 표기된 출처를 따름.
