# 숨기던 것이 무대가 됐다 (KPop_Tiger)

케이팝 데몬 헌터스, 일 년 반의 기록. 금박을 입힌 여덟 폭 병풍 뒤로 큰 짐승이 지나가고, 발톱이 병풍을 찢으면 그 뒤는 공연장이다. 먹으로 친 호랑이 줄무늬가 객석의 불빛, 비단, 옛 종이, 등, 계단으로 옮겨 다니다가 마지막에 닫힌 병풍 한 폭으로 돌아온다. 호랑이의 얼굴은 끝까지 나오지 않는다.

- `KPop_Tiger.pptm`: PowerPoint 발표 파일 (Windows와 Mac이 같은 파일)
- `index.html` : 웹판(인터넷 연결 없이 열린다)

## 조작

넘김은 방향키, 스페이스, 휠(웹판). 웹판에서 R은 장면 다시 보기, F는 전체 화면. 만지지 않아도 발표는 완성되어 있다.

| 장 | 큰 말 | 만질 것 |
|---|---|---|
| 1 | 숨기던 것이 무대가 됐다 | 손을 움직이면 그 자리에서 객석의 물결이 시작된다 |
| 2 | 선생님은 지도에서 한국을 찾지 못했다 | 등불이 손을 따라 지도를 비춘다 |
| 3 | 숨기지 않기로 했다 | 비단을 문지르면 아래의 줄무늬가 드러나고, 드러난 넓이가 숫자로 나온다 |
| 4 | 430여 년 전 그림이 편지를 나른다 | 꼬리가 손 쪽으로 기운다 |
| 5 | 거절은 방향을 바꿔 주는 일이다 (“rejection is redirection”) | 문을 끌어 여닫는다. 방으로 드는 빛이 함께 변한다 |
| 6 | 91일, 3억 2,510만 | 막대를 끌면 불빛이 아래부터 켜지고 큰 숫자가 켜진 만큼을 말한다. 끝까지 켜면 금빛 3억 2,510만이 나타난다 |
| 7 | 이 상은 한국의 것, 그리고 세상 모든 곳에 있는 한국인의 것입니다 (“This is for Korea and for Koreans everywhere.”) | 시간 손잡이를 끌면 등이 날짜 순서대로 떠오른다 |
| 8 | 호랑이가 화면 밖으로 나왔다 | 연도를 끌면 계단과 붉은 길이 자란다 |
| 9 | 당신이 숨기고 있는 가장 나다운 것은 무엇입니까 | 병풍 가까이 손을 가져가면 안쪽의 빛이 샌다 |

## 그림이 뜻하는 것

- 6장: 빛 하나 = 시청 1만 회. 점의 수는 정확히 32,510개. 26,521번째부터 초록이다(종전 1위 2억 6,520만 회를 넘은 몫). 금빛 숫자는 불을 모두 켰을 때만 나온다.
- 7장: 등의 가로 자리는 달 수에 비례한다(2025년 6월 ~ 2026년 12월).
- 8장: 계단 한 칸 = 10만 명(38칸, 65칸, 70칸, 반올림), 사람 하나 = 1천 명(3,789명, 6,507명, 7,000명). 붉은 길의 길이는 뮷즈 매출에 비례한다. 원근이 없는 평행 투영으로 그려서 폭이 같고 높이가 실제 비율이다. 1280×720 화면에서 잰 높이는 231, 394, 424px로 1 : 1.70 : 1.83이고, 자료는 1 : 1.72 : 1.85다. 1%쯤의 차이는 맨 위 칸에 선 사람들의 키로 본다.
- 5장과 7장의 큰 우리말은 영어 소감을 우리가 옮긴 것이다. 원문은 바로 아래에 작게 두었다.
- 2장의 지도에는 한반도가 없다. 이야기를 보이려고 우리가 일부러 비웠다. 지도의 나머지는 실제 지형 자료(Natural Earth 1:110m)다.

## 레퍼런스

움직임과 원리만 참고했고 코드는 새로 썼다. ‘확인 정도’는 레퍼런스를 조사한 단계의 기록이다. 덱을 만들 때는 그 조사 노트만 보았고, 원본 코드나 화면을 다시 열지 않았다.

| 번호 | 이름 | 날짜 | 주소 | 쓴 곳 | 확인 정도 |
|---|---|---|---|---|---|
| ui22 | Flair · Claw slash (Pixerate) | 2026-12-27(읽은 날) | https://pixerate.github.io/flair/ | 1장 오프닝의 발톱 자국. 가운데가 넓고 끝이 뾰족한 틈, 자국마다 어긋난 출발, 아무는 가장자리 | 코드를 읽음 |
| mo13 | GL Transitions CardStunt (gre) | 2026-11-26 | https://gl-transitions.com/editor/CardStunt | 1장 객석 파도, 6장 숫자가 켜지는 물결. 자리마다 조금 다른 박자 | 코드를 읽음 |
| mo21 | GL Transitions SkyLanterns (gre) | 2026-11-24 | https://gl-transitions.com/editor/SkyLanterns | 7장 종이 등의 윤곽과 원통 그림, 6→7장의 떠오르는 불빛 | 코드를 읽음 |
| np27 | fairy-lights (marchantweb) | 2026-12-14 | https://fairylights.shaders.com/ | 7장 등이 저마다 흔들리는 느낌 | 코드를 읽음 |
| st2 | Flip Discs (Ahmed Raza, Shader Core) | 2026-12-02 | https://www.npmjs.com/package/@shader-core/layers | 금박 조각마다 다른 기울기로 빛을 받는 방식 | 코드를 읽음 |
| fw25 | hibiki (Samuelpedroso-dev) | 2026-12-14 | https://github.com/Samuelpedroso-dev/hibiki | 6장 불빛이 글자 대형을 이루는 발상 | 설명만 봄 |
| co30 | Cinema Seat Preview (Codrops) | 2026-10-15 | https://tympanus.net/Demos/CinemaSeatPreview/ | 1장 무대의 빛이 객석을 물들이는 방식 | 설명만 봄 |
| aw32 | Huxley Saga (Studio Freight) | 2026-11-26 | https://www.awwwards.com/websites/sites_of_the_day/ | 8장 그림이 틀 밖으로 나오는 발상(이름만 보고 떠올린 우리 생각) | 이름만 확인 |

카드에 배정됐지만 쓰지 않은 것:

| 번호 | 이름 | 날짜 | 주소 | 확인 정도 |
|---|---|---|---|---|
| st12 | Enamel Orbit UI: Enamel Pour (Brajesh Kumar) | 2026-12-17 | https://brajesh31-dev.github.io/enamel-orbit-ui/ | 코드를 읽음 |
| tj28 | Stained-Glass Game VFX (iamtechartist) | 2026-12-07 | https://iamtechartist.com/stained-glass-game-vfx/ | 설명만 봄 |
| im30 | Stained Glass Animals (iamtechartist) | 2026-12-22 | https://github.com/iamtechartist/threejs-stained-glass-animals | 설명만 봄 |
| aw12 | No Mercy Michel (Merci Michel) | 2026-12-16 | https://www.awwwards.com/websites/sites_of_the_day/ | 이름만 확인 |

## 사실 출처

기사는 검색 결과의 발췌와 요약으로 확인했고, 원문 전체를 열지는 못했다.

- 지도 이야기, 매기 강 간담회: 서울신문, 2025-08-22, https://www.seoul.co.kr/news/life/pop-culture/2025/08/22/20250822500227
- 핵심 주제는 ‘수치심’(풀어 씀): 해외문화홍보원 웹진 2025-09 또는 코리아헤럴드, https://www.koreaherald.com/article/10559957 (두 곳 가운데 어느 쪽이 원출처인지 확정하지 못해 따옴표를 달지 않았다)
- 핫100 1위와 골든글로브 주제가상, 그래미는 모두 노래 ‘Golden’의 기록이다. 오스카는 장편 애니메이션상과 주제가상이다.
- 4장의 호작도는 영화의 직접 밑그림이라는 뜻이 아니다.
- 호작도의 뜻: 뉴시스, 2026-01-30, https://www.newsis.com/view/NISX20260130_0003496557
- 1592년 작 호작도 전시(리움): 디자인, 2025, https://design.co.kr/article/133221/
- 호랑이가 편지를 나르는 까닭: kbizoom, https://kbizoom.com/kpop-demon-hunters-maggie-kang-interview/
- “rejection is redirection”: IBTimes UK, 2026-01, https://www.ibtimes.co.uk/who-ejae-rejected-k-pop-trainee-who-won-golden-globe-k-pop-demon-hunters-1770303
- EJAE의 연습생 시절: CNN(KVIA 재게재), 2026-02-01, https://kvia.com/news/business-technology/cnn-business-consumer/2026/02/01/her-agency-crushed-her-k-pop-idol-dreams-her-reinvention-brought-them-back-to-life-and-won-her-a-grammy/
- 91일 3억 2,510만 회(회사 집계): GamesRadar, 2025-09, https://www.gamesradar.com/entertainment/animation-movies/kpop-demon-hunters-has-ended-its-91-day-netflix-run-with-a-massive-325-1-million-views
- “This is for Korea and for Koreans everywhere.”: LatestLY, 2026-03, https://www.latestly.com/agency-news/oscars-2026-kpop-demon-hunters-wins-best-animated-feature-director-maggie-kang-apologises-to-koreans-as-it-took-so-long-watch-video-7355490.html/amp
- 오스카 두 개: NBC, 2026-03, https://www.nbcnewyork.com/entertainment/entertainment-news/kpop-demon-hunters-makes-oscars-history/
- 그래미(영상 매체 부문 노래상): Tudum, 2026-02, https://www.netflix.com/tudum/articles/kpop-demon-hunters-grammys-2026
- 핫100 1위: 빌보드, https://www.billboard.com/artist/Huntr-x/chart-history/HSI
- 박물관 관람객: 뉴스핌, 2026-12-16, https://www.newspim.com/news/view/20261216000802
- 까치호랑이 배지(뮷즈): 파이낸셜뉴스, 2025-08-25, https://www.fnnews.com/news/202508251254594927
- 뮷즈 매출: 파이낸셜뉴스, 2026-12-16, https://www.fnnews.com/news/202612161019191188 / 뉴시스, 2026-01-13, https://www.newsis.com/view/NISX20260113_0003474422
- “창작할 때 겁이 난다는 것은 좋은 신호예요”: 보그 코리아, 2026-02-19, https://www.vogue.co.kr/?p=758349

우리 계산: 공개(2025년 6월)에서 오스카(2026년 3월)까지 아홉 달. 1592년에서 2026년까지 434년이라 “430여 년 전”.

## 글꼴과 라이브러리

평창 평화체 Bold(눈누), Sunflower(Google Fonts). three.js, d3-geo, topojson-client, world-atlas. 이미지 파일은 쓰지 않고 모두 코드로 그렸다.

## 고지

비공식 발표 자료다. 각 회사·기관과 관계없다. 영화의 캐릭터, 화면, 로고, 가사를 쓰지 않았고 그림은 모두 새로 그린 것이다. 사실은 2026-12-27 기준이며 표기된 출처를 따른다.
