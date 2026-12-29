# HBM4 — SK하이닉스, 쌓아 올리는 기술
slug: hbm4
한 줄: 30마이크로미터까지 얇게 간 D램을 열두 장, 열여섯 장 쌓고 수직으로 꿰어 AI에게 데이터를 먹이는 메모리.
왜 지금: **바로 오늘(2026-12-27) SK하이닉스가 다음 세대 HBM4E 8단 32GB의 양산 시작을 발표했다**(회사 주장 업계 최초). 3분기에는 분기 매출 100조 원을 처음 넘겼지만, HBM 점유율은 44%로 내려오고 삼성전자가 35%까지 따라왔으며 주가는 고점에서 약 60% 빠졌다.
듣는 사람이 얻는 것: AI의 속도는 계산이 아니라 '얼마나 넓은 길로 얼마나 가까이 쌓았나'에서 갈린다는 것을 몸으로 안다.

## 철학 (원문 인용)
- ★ "1위 포지션을 지키기 위해 가장 중요한 건 기술이다." — 곽노정(SK하이닉스 대표), 사내 소통행사, 2025-03-10 보도, https://www.ajunews.com/view/20250310181939009
- ★ "우리는 길목에 서 있었다" — 최태원(SK그룹 회장), 책 『슈퍼 모멘텀』의 '최태원 노트', 2026-01, https://news.skhynix.co.kr/super-momentum-review-1/ (같은 서평 묶음에서 확인)
- "HBM 스토리의 핵심은 AI" — 최태원, 같은 책, 2026-01, 위와 같음
- "HBM4 marks a symbolic turning point beyond AI infrastructure limits." — 김주선(SK하이닉스 AI Infra 총괄), HBM4 개발 완료 발표, 2025-09-12, https://rcrwireless.com/20250914/ai-infrastructure/sk-hynix-chip (매체별 영어 문구가 조금씩 다름)
  (번역) HBM4는 AI 인프라의 한계를 넘어서는 상징적 전환점이다.
- "Completion of HBM4 development will be a new milestone for the industry" — 조주환(HBM 개발 담당), 2025-09-12, https://wccftech.com/sk-hynix-completes-development-next-gen-hbm4-memory-full-production-10-gbps/
  (번역) HBM4 개발 완료는 업계의 새 이정표가 될 것이다.
- "각 고객사의 제품 출시 일정에 맞춰 적기에 대규모 공급이 이뤄지도록 협력하겠다" — 김주선, HBM4E 양산 발표, 2026-12-27, https://www.ziksir.com/news/articleView.html?idxno=158522 (매체별 문구 차이)
- "These days, it is this monster chip that is really bringing in big money for our company." — 최태원, 워싱턴 TPD 2026, 2026-02-20, https://en.fnnews.com/news/202602220956372388
  (번역) 요즘 우리 회사에 정말 큰돈을 벌어다 주는 것은 바로 이 괴물 칩이다. (한국어 발언의 영어 보도문)

## 숫자 (화면에 크게 쓸 것)
- 1,024 → 2,048개 | 데이터 통로(I/O) HBM3E → HBM4 | 2025-09-12 | https://news.skhynix.com/sk-hynix-completes-worlds-first-hbm4-development-and-readies-mass-production/ | 회사 발표
- 8 → 10 이상 → 11.7 → 16Gbps 이상 | 핀 하나의 속도: JEDEC 표준 → HBM4 발표 → HBM4 16단 전시품(CES) → HBM4E 양산품 | 2025-09 → 2026-01 → 2026-12-27 | 위 URL, https://www.hankyung.com/article/2026010652011 , https://zdnet.co.kr/view/?no=20261227085913 | 회사 발표
- 약 1.2 → 2.56 → 4.1TB/s | 한 스택 대역폭(우리 계산: 통로 수 × 핀 속도 ÷ 8. HBM3E 9.6Gbps, HBM4 10Gbps, HBM4E 16Gbps) | — | 계산식 근거 https://maily.so/semiinsight/posts/3jrkl673z51 | 계산값임을 화면에 표기
- 775μm 안에 16장 | JEDEC 높이 제한. 16단용 D램 한 장은 30μm까지 얇게 → D램만 합치면 480μm(우리 계산) | 2026-01 | https://eetimes.itmedia.co.jp/ee/spv/2601/13/news098.html | 언론 보도
- 720 → 775μm | 16단을 위해 늘어난 전체 높이(회사 발표 자료) | 2026-08 Hot Chips | https://www.servethehome.com/sk-hynix-hbm-packaging-at-hot-chips-2026/ | 회사 발표
- 36GB → 48GB | 12단 → 16단 HBM4 용량 | 2026-01-06 | https://www.hankyung.com/article/202601063564i | 회사 발표
- 40% 이상 / 20% 이상 | 전력 효율 개선: HBM3E→HBM4 / HBM4→HBM4E | 2025-09 / 2026-12 | 위 회사 발표, https://zdnet.co.kr/view/?no=20261227085913 | 회사 발표
- 104조 6,155억 원 / 83조 3,338억 원 / 79.7% | 2026년 3분기 매출 / 영업이익 / 영업이익률. 2분기는 79.3조 / 60.5조 | 2026-10-28 | https://news.skhynix.co.kr/q3-2026-business-results/ | 회사 공시
- 44 : 35 : 21% | 2026년 3분기 HBM 매출 점유율 SK하이닉스 : 삼성전자 : 마이크론 | 2026-12-13 | https://counterpointresearch.com/ko/insights/hbm-share-q3-2026 | 독립 조사
- 56 → 57 → 58 → 50 → 44% | SK하이닉스 점유율 2025 3분기 → 2026 3분기 | 위와 https://korea.counterpointresearch.com/global-hbm-market-share-q2-2026/ | 독립 조사
- 1,175,000원 | 주가 종가, 52주 최고가 2,987,000원 대비 약 -60% | 2026-12-24 | https://www.joongangenews.com/news/articleView.html?idxno=573533 , https://kr.investing.com/news/stock-market-news/article-93CH-2216608 | 시장 자료(집계 사이트별 117.4~117.8만 원)

## 어떻게 작동하나 / 무슨 일이 있었나
- HBM은 D램을 수직으로 쌓고 실리콘에 수천 개의 구멍(TSV)을 뚫어 위아래를 잇는다. https://www.servethehome.com/sk-hynix-introduces-new-12-layer-hbm3-memory/
- 12단 HBM3에서 TSV 구멍이 6만 개가 넘는다는 보도가 있다(HBM4의 정확한 수는 확인 안 됨). https://www.tomshardware.com/news/sk-hynix-samples-24-gb-hbm3-modules
- MR-MUF: 칩을 쌓아 열로 한 번에 붙이고, 칩 사이 틈을 액체 보호재로 채워 굳힌다. 휨을 잡고 열을 뺀다. 같은 ServeTheHome 기사, https://www.trendforce.com/news/?p=15358
- 세계 첫 HBM은 2013년 SK하이닉스가 만들었다. https://en.wikipedia.org/wiki/High_Bandwidth_Memory
- 2025-09-12 HBM4 개발 완료와 양산 체제 구축 발표. 회사는 AI 서비스 성능을 최대 69% 높일 수 있다고 예상. https://www.trendforce.com/news/2025/09/12/news-sk-hynix-finalizes-worlds-first-hbm4-mass-production-ready-eyes-nvidia-approval/
- 2026-01 CES에서 16단 48GB 첫 공개. https://www.hankyung.com/article/2026010652011
- 2026-06-18 HBM4E 12단 48GB 샘플 공급. https://www.koreatimes.co.kr/business/tech-science/20260618/sk-hynix-ships-12-high-hbm4e-samples-to-customers
- 2026-07-10 나스닥에 ADR 상장, 약 265억 달러 조달. https://www.cnbc.com/2026/07/10/sk-hynix-skhy-stock-nasdaq.html
- 2026-08-23 Hot Chips: HBM4 12단은 양산 중, 16단은 인증 단계. 20단 이상은 하이브리드 본딩으로 간다. https://en.sedaily.com/international/2026/08/24/samsung-touts-custom-hbm-as-sk-hynix-bets-on-hybrid-bonding
- 엔비디아 루빈 GPU 한 개에 HBM4 8스택, 288GB, 22TB/s. https://developer.nvidia.com/blog/inside-the-NVIDIA-rubin-platform-six-new-chips-one-ai-supercomputer
- 베라 루빈용 HBM4는 3사 모두 인증 통과(2026-06). SK하이닉스 몫 60~70%는 공급망 추정치. https://allchip-electronic.com/news/hbm4-suppliers-qualified-vera-rubin-june-2026/
- 2026-12-27 HBM4E 8단 32GB 양산 발표. 32Gb D램 8장, 1c 공정 D램과 12나노 베이스 다이, 어드밴스드 MR-MUF. 고객 주문이 8단에 몰려 일정을 앞당겼다. https://news.skhynix.co.kr/mass-production-hbm4e/ , https://m.sedaily.com/article/20131326
- 삼성전자가 2027년 HBM 출하량 1위(삼성 40 : SK 37)가 된다는 카운터포인트 전망. https://www.etoday.co.kr/news/view/2663425

## 이야기 뼈대 (8~9장)
1. 0.775밀리미터 — 이 높이 안에 AI 시대의 병목과 100조 원이 들어 있다.
2. AI는 계산하느라 느린 게 아니라 기다리느라 느리다 — 메모리 병목.
3. 넓힐 수 없으면 쌓는다 — 땅값 비싼 도시의 고층 건물.
4. 30마이크로미터까지 간다 — 열여섯 장을 775 안에.
5. 구멍을 뚫고, 한 번에 굽고, 틈을 채운다 — TSV와 MR-MUF.
6. 길을 두 배로 — 1,024에서 2,048, 핀 하나 16Gbps.
7. 쌓은 만큼 돌아왔다 — 분기 매출 104.6조, 영업이익률 80%.
8. 그런데 가장 높은 곳이 가장 흔들린다 — 점유율 44%, 주가 -60%, 추격하는 35%.
9. 오늘, 다시 한 층 — 12-27 HBM4E. 남는 말: 1위를 지키는 건 기술이다.

## 눈으로 보여 줄 것
- 시각 은유: ① 얇은 운모판·지층처럼 한 장씩 내려앉는 층, 빛 기둥이 수직으로 관통 ② 비 오는 밤 2,048개의 빗줄기(통로)가 1,024에서 두 배로 촘촘해지는 화면 ③ 0.775mm를 화면 전체 높이로 확대하는 극단적 줌(동전 두께에서 층 사이까지)
- 만져 볼 것: ① 층수 슬라이더 8/12/16: 높이 한도 775μm는 그대로인데 한 장의 두께가 얇아지고 용량이 32(HBM4E)·36·48GB로 바뀜 ② 대역폭 계산기: 통로 수와 핀 속도를 끌면 TB/s가 변함(실제 세대별 눈금 표시)

## 조심할 것
- HBM4E '업계 최초 양산'은 8단 기준의 회사 주장. 삼성은 최대 16Gbps를 제시했고, 디일렉은 SK의 표현이 '최대'에서 '이상'으로 바뀐 점을 짚었다. https://www.thelec.kr/news/articleView.html?idxno=67410
- HBM4 핀 속도는 10 이상/11.7Gbps로 자료마다 다름(발표 시점 차이).
- Hot Chips 16단 자료를 HBM3E로 적은 매체와 HBM4로 적은 매체가 있음. 두께 축소 비율도 매체끼리 충돌.
- 2027년 점유율 전망은 기준이 다름: 출하량 40:37(카운터포인트), 매출 40:32(트렌드포스).
- '기술 기업'이라는 말 자체의 공식 슬로건은 확인 안 됨. 위 곽노정 문장으로 대신한다.
- 순이익 39.8조 원은 영업이익보다 크게 낮음. 이유를 추측하지 않는다.
- 투자 권유로 들리지 않게. 주가는 날짜를 꼭 붙인다.
- 스택당 TB/s는 회사 발표가 아니라 우리 계산.
- 자료는 검색 결과 발췌 기준.

## 출처
- HBM4E 개발 완료하고 양산 개시 — SK하이닉스 뉴스룸, 2026-12-27, https://news.skhynix.co.kr/mass-production-hbm4e/
- 2026년 3분기 경영실적 — SK하이닉스 뉴스룸, 2026-10-28, https://news.skhynix.co.kr/q3-2026-business-results/
- HBM 점유율 44%로 하락 — 카운터포인트리서치, 2026-12, https://counterpointresearch.com/ko/insights/hbm-share-q3-2026
- 775-micron ceiling — Tom's Hardware, 2026-08, https://www.tomshardware.com/tech-industry/semiconductors/sk-hynix-says-hybrid-bonding-wont-be-ready-for-hbm4e-as-ai-memory-runs-into-a-775-micron-ceiling
- HBM4 16단 첫 공개 — 한국경제, 2026-01-06, https://www.hankyung.com/article/2026010652011
