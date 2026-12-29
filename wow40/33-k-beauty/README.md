# 피부는 유행이 아니다 (K_Beauty)

크림 한 숟갈이 산맥만큼 큰 세계에서 K-뷰티 2026을 읽는 9장짜리 발표 덱이다. 한국 화장품이 2025년 세계 수출 2위가 된 이야기와, 세계가 따라 하는 것이 제품인지 피부를 대하는 태도인지를 묻는다. 크림, 세럼, 방울, 쌀알, 튜브는 모두 실시간으로 그린다.

## 장별로 만질 것

| 장 | 제목 | 만질 것 |
|---|---|---|
| 1 | 피부는 유행이 아니다 | 크림을 끌면 자국이 나고, 약 5초 뒤 아문다 |
| 2 | 피부는 유행이 되어서는 안 된다 | 마른 견본을 누르면 젖었다가 다시 마른다 |
| 3 | 덮는 화장, 스미는 돌봄 | 방울을 좌우로 끌면 덮는 층과 스미는 층의 경계가 옮겨 간다 |
| 4 | 200년 전, 한 여자가 쓴 책 | 마우스로 저으면 쌀알과 팥이 돈다 |
| 5 | 순위가 바뀐 해 | 한국 방울(또는 글자 단추)을 누르면 2026년 1~11월 값으로 자란다 |
| 6 | 중국에서 미국으로 | 연도를 누르거나 접시를 좌우로 끌면 웅덩이 넓이가 그 해 수출액으로 바뀐다 |
| 7 | 작은 이름이 큰 진열대로 | 연도를 누르면 앞 튜브의 창이 55·80·94%로 찬다. 뒤 튜브 위로 마우스를 옮기면 튀어 오른다 |
| 8 | 그래도 아직 2% | 아무 데나 누르면 한 겹씩 덧발린다. 열 겹 다음에는 처음으로 돌아간다 |
| 9 | 오늘 밤, 덜 바를 것은? | 오른쪽 줄을 문질러 덜어 내면 셋만 남는다 |

장 넘김은 방향키, 스페이스, Enter, PageUp/PageDown.

## 그림이 숫자를 나타내는 방법

- 5장: 위에서 본 방울의 넓이가 수출액에 비례한다. 프랑스와 미국의 2026년 값은 자료에 없어 2025년 크기로 둔다.
- 6장: 웅덩이의 원 넓이가 수출액에 비례한다. 화면에서 잰 넓이의 비는 2025년 약 1.10, 2026년 1~9월 약 1.49로 값의 비와 같다. 2021년 중국 값은 자료에 없어 채우지 않고 점선만 그렸고, 그 크기는 값이 아니다(화면에도 적었다).
- 7장: 뒤에 선 튜브는 29×20 = 580개이고, 580개의 머리가 모두 화면 안에 있다. 몸통은 앞줄에 가려진다.
- 2장: 갈라지는 여섯 견본은 화장품 색이다. "피부" 견본만 모든 피부색이 이어지는 한 덩어리다.
- 8장: 방울은 화면 넓이의 약 2.2%(24억 ÷ 1,100억 달러, 우리 계산).
- 3장은 비유다. 실제 피부 단면이나 제품 효능이 아니다.

## 레퍼런스

움직임과 원리만 참고했고 코드는 옮기지 않았다. "확인" 칸은 자료 조사 단계의 표시다. 이 덱을 만들 때는 조사 카드의 설명만 읽었고, 아래 주소의 화면이나 코드를 다시 열어 보지 않았다.

| 번호 | 이름 | 날짜 | 주소 | 어디에 무엇으로 | 확인 |
|---|---|---|---|---|---|
| ui9 | Moonkiln UI, Glaze Pull (Brajesh Kumar) | 2026-12-19 | https://brajesh31-dev.github.io/moonkiln-ui/ | 6장, 그릇을 기울여 액체를 옮기는 조작 | 코드를 읽음 |
| np32 | paintscript (Casey Hand) | 2026-12-25 | https://github.com/cyanheads/paintscript | 1·2·9장, 붓털처럼 갈라지는 자국의 결 | 코드를 읽음 |
| tj17 | Kokedama (dotty little studio) | 2026-12-03 | https://dotty-little-studio.github.io/kokedama/ | 1장, 길을 따라 구르며 지나간 자리를 적시는 방울. 배경을 뒤집어 비추는 굴절 | 설명만 봄 |
| np18 | iridesce-ui (Brajesh Kumar) | 2026-12-17 | https://brajesh31-dev.github.io/Iridesce-UI/ | 6장, 가까운 두 웅덩이의 가장자리 | 코드를 읽음 |
| ul15 | Liquid Glass 5 (Zaki Sheriff) | 2026-12-27 | https://www.npmjs.com/package/@zakisheriff/liquid-glass | 5장과 6→7 넘김, 뒤 그림을 키우고 뒤집는 렌즈 | 코드를 읽음 |
| ex41 | navier-stokes 0.2.0, ink (Tommy Zhao) | 2026-12-27 | https://github.com/tommyyzhao/navier-stokes | 8장, 겹칠수록 밑색을 품고 탁해지는 덧칠. 세럼의 깊이에 따른 색 | 코드를 읽음 |
| ex42 | game-fluids-three 0.7.3 (adatechnology) | 2026-12-27 | https://www.npmjs.com/package/@adatechnology/game-fluids-three | 5→6, 8→9 넘김, 방울이 납작해지며 스밈 | 코드를 읽음 |

배정됐지만 쓰지 않은 것: gh3, ui5, im6, aw25.

## 사실 출처

자료 조사는 검색 결과의 발췌와 요약으로 했고 기사 원문은 열지 못했다. 발표 전에 원문 확인을 권한다.

| 장 | 내용 | 출처 | 날짜 |
|---|---|---|---|
| 1, 5 | 2025년 수출 프랑스 243억, 한국 114억, 미국 108억 달러(식약처 집계 보도) | 서울경제 https://en.sedaily.com/news/2026/05/25/k-beauty-overtakes-us-to-become-worlds-no-2-cosmetics | 2026-05-25 |
| 2 | "Skin should never be trendy" 리아 유 | 태틀러 아시아 https://www.tatlerasia.com/power-purpose/leadership/kravebeauty-liah-yoo-slow-beauty-founder-story | 2025년 3월경 |
| 3 | 예방, 수분, 장벽 | Resident https://resident.com/style-and-personal-care-resources/2026/05/27/how-korean-skincare-is-shaping-modern-beauty | 2026-05-27 |
| 4 | 이수민 인용 | 컬트뷰티 https://www.cultbeauty.com/blog/guide-to-beauty-of-joseon/ | 미확인 |
| 4 | 『규합총서』와 쌀·인삼·팥 | 조선미녀 https://beautyofjoseon.com/blogs/news/beauty-of-joseon-story | 미확인 |
| 5 | 2026년 1~11월 138.95억 달러, 2025년 연간보다 21.7% 많음(산업통상부 통계) | CNC뉴스 https://www.cncnews.co.kr/news/article.html?no=11469 | 2026-12 |
| 6 | 대미 수출 2021년 8.41억, 2025년 22억 달러. 중국 2025년 약 20억 | 글로벌코스메틱스뉴스 https://www.globalcosmeticsnews.com/us-overtakes-china-as-top-market-for-south-korean-cosmetics/ | 미확인 |
| 6 | 2026년 1~9월 미국 23.5억(21.1%), 중국 15.8억(14.2%)(식약처) | 뉴에라코리아 https://newerakorea.com/news/2026/10/mfds-72ea056bf37bbe1a | 2026-10 |
| 7 | 세포라 약 580곳, 19개 브랜드, 150개 제품 | 코리아중앙데일리 https://www.koreajoongangdaily.com/business/olive-young-products-to-be-sold-at-580-us-sephora-stores/12809027 | 매대 시작 2026-08-20 |
| 7 | 세포라 발표는 "500곳 이상" | 세포라 https://newsroom.sephora.com/sephora-introduces-olive-young-curated-k-beauty-to-u-s-consumers-beginning-august-20/ | 2026-08 |
| 7 | 에이피알 해외 비중 55%(2024), 80%(2025), 94%(2026년 3분기, 감사 전 잠정치) | SBS Biz https://biz.sbs.co.kr/amp/article/20000343233 , CEO스코어데일리 https://ceoscoredaily.com/page/view/2026110316085143426 , https://www.ceoscoredaily.com/page/view/2026020915563755631 | 2026-10-30 외 |
| 8 | 미국 K-뷰티 매출 24억, 전체 1,100억 달러(NIQ 인용 칼럼) | 블룸버그 https://www.bloomberg.com/opinion/articles/2026-03-01/salmon-sperm-snail-mucin-fuel-k-beauty-s-us-push | 2026-03-01 |
| 8 | 과한 사용에 대한 미국피부과학회 쪽 경고 | 아시아경제 https://view.asiae.co.kr/en/article/2026100911482729874 | 2026-10-09 |
| 9 | 10단계가 아니라 자외선 차단, 보습, 꾸준함 | GQ 코리아 https://www.gqkorea.co.kr/?p=387320 | 2026-07 |

2026년 누적 수출은 다른 보도에 131.6억 달러(기준 기간 불명)도 있다. 여기서는 기간이 분명한 138.95억을 썼다. 인용문의 우리말은 옮긴 글이다.

## 글꼴과 라이브러리

- 글꼴(눈누): 카페24 클래식타입, 아리따 돋움, 아리따 부리
- three.js 0.188 (MIT). 셰이더와 장면 코드는 직접 썼다.

## 고지

비공식 발표 자료. 각 회사·기관과 관계없음. 사실은 2026-12-27 기준, 표기된 출처를 따름.
