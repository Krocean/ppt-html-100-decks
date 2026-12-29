# 국가대표 AI — 독자 AI 파운데이션 모델('독파모')
slug: sovereign-ai
한 줄: 정부가 GPU를 대고, 국내 팀들이 가중치를 처음부터 직접 학습한 AI를 만들어 겨루게 한 뒤 두 팀만 남기는 선발전.
왜 지금: 5팀으로 시작해 LG AI연구원·SK텔레콤·업스테이지 3팀만 남았다(2026-08-18). 세 팀은 2027년 1월 말까지 모델을 고도화하고 정부는 2월 중순께 3차 평가를 마칠 계획이다. **2026-12-27 현재 최종 2팀은 아직 정해지지 않았다.** 그 사이 2026-12-15 국산 모델 기반 무료 서비스 '모두의 AI'가 출시됐다.
듣는 사람이 얻는 것: '왜 굳이 우리 AI인가'라는 물음에 찬반 양쪽 근거를 갖고 스스로 답할 수 있게 된다.

## 철학 (원문 인용)
- ★ "Every country needs to own the production of their own intelligence." — 젠슨 황(엔비디아 CEO), World Governments Summit 두바이, 2024-02, https://blogs.nvidia.com/blog/world-governments-summit/
  (번역) 모든 나라는 자기 지능의 생산을 스스로 소유해야 한다. (주의: GPU를 파는 쪽의 말이라는 지적이 함께 있다)
- ★ "AI is no longer just a service or a tool we use; it has become a strategic national asset." — 김성훈(업스테이지 대표), 미디어데이, 2026-06-16, Bloomberg 보도를 옮긴 https://letsdatascience.com/news/upstage-ceo-argues-need-for-south-korea-sovereign-ai-5604f0d3
  (번역) AI는 더 이상 우리가 쓰는 서비스나 도구가 아니다. 국가의 전략 자산이 되었다. (한국어 발언의 영어 보도문)
- "고래 싸움에 새우 등이 터지지 않으려면 큰 새우가 돼야 한다." — 김성훈, 같은 자리, 2026-06-16, https://view.nate.com/tech/view/388742/ (매체마다 문구가 조금씩 다름)
- "독파모는 계속된다" — 배경훈 부총리 겸 과기정통부 장관, 본인 SNS, 2026-09-29~30(매체별 날짜 차이), https://biz.sbs.co.kr/amp/article/20000337452
- "Sovereign AI clouds coming up from all over the world as people realize that they can't afford to export their country's knowledge, their country's culture for somebody else to then resell AI back to them." — 젠슨 황, 실적 발표 통화(날짜 확인 안 됨), https://venturebeat.com/ai/why-countries-are-in-a-race-to-build-ai-factories-in-the-name-of-sovereign-ai
  (번역) 자기 나라의 지식과 문화를 내보내고, 남이 그걸로 만든 AI를 되사 올 수는 없다는 걸 깨달으면서 소버린 AI 클라우드가 세계 곳곳에서 생기고 있다.
- (인용 아님·취지) 배경훈: 우리 역량이 없으면 외산 AI가 갑자기 끊기거나 가격이 100배 뛰어도 대응할 수 없다. — 취임 1주년 간담회, 2026-07-20, https://m.seoul.co.kr/news/2026/07/20/20260720500210

## 숫자 (화면에 크게 쓸 것)
- 5 → 3 → 4 → 3 → 2(예정) | 팀 수의 흐름 | 2025-08 → 2026-01-15 → 02-20 → 08-18 → 2027-02 | https://www.koreatimes.co.kr/amp/business/tech-science/20250804/5-consortia-selected-to-carry-out-koreas-national-ai-foundation-model-project , https://www.newsis.com/view/NISX20260115_0003478404 , https://www.newsis.com/view/NISX20260220_0003520469 , https://www.etnews.com/20260818000173 | 정부 발표
- 7,500억 / 6,880억 / 2,500억 개 | K-엑사원 2.0 / A.X K2 / 솔라 오픈2 총 파라미터 | 2026-08 | https://m.ekn.kr/view.php?key=20260814022592827 , https://www.etnews.com/20260817000055 | 회사 발표를 언론 보도
- 약 370억 / 330억 / 150억 개 | 같은 세 모델이 한 번에 실제로 켜는 파라미터(MoE) → 전체의 약 4.9% / 4.8% / 6.0%(비율은 우리 계산) | 2026-08 | 위와 같음 | 회사 발표
- 31 / 35 / 37 / (탈락한 모티프3) 47점 | AAII(글로벌 지능 지수) 점수: K-엑사원 2.0 / A.X K2 / 솔라 오픈2 / 모티프3. **크기 순서와 정반대, 1등이 탈락** | 2026-08 | https://m.news.nate.com/view/20260813n28881 , https://byline.network/2026/08/0818-7/ | 외부 지수
- 90.2점 vs 평균 79.7점 | 1차 평가 1위 LG AI연구원 vs 5팀 평균 | 2026-01-15 | https://www.newsis.com/view/NISX20260115_0003478404 | 정부 발표
- 40 : 35 : 25 | 벤치마크 : 전문가 : 사용자 배점 | 1·2차 | https://news.mtn.co.kr/news-detail/2026081811065764367 | 정부 발표
- 768장 → 1,000장 | 팀당 엔비디아 B200 지원(상반기 → 하반기) | 2026-08 | https://news.bizwatch.co.kr/article/mobile/2026/08/18/0011 | 정부 발표. 6개월 임차로 치면 팀당 약 400억 원이라는 언론 추산: https://www.fnnews.com/news/202608181821411187
- 236B → 750B, 519B → 688B, 100B → 250B | LG, SKT, 업스테이지 모델이 7~8개월 만에 커진 폭 | 2025-12-30 → 2026-08 | https://news.sktelecom.com/217916 , https://www.newsis.com/view/NISX20260731_0003731002 , https://www.ceoscoredaily.com/page/view/2025123013584774116 | 회사 발표
- 49명 + 185명 | 2차 평가에서 모델을 직접 써 본 전문 사용자 + 일반 국민 | 2026-08 | https://www.aitimes.kr/news/articleView.html?idxno=41486 | 정부 발표
- 4조 6,250억 원 | 별도 '프론티어 AI' 사업 예산안(확정액은 확인 안 됨. 보도에 따라 4.7조, 5.2조) | 2026-11 | https://www.newscj.com/news/articleView.html?idxno=3437925 | 정부안

## 어떻게 작동하나 / 무슨 일이 있었나
- 2025-08: 네이버클라우드·업스테이지·SKT·NC AI·LG AI연구원 5개 컨소시엄 선정. 목표는 세계 최상위 모델 성능의 95% 이상. https://www.koreaherald.com/article/10546363
- '독자'의 핵심은 가중치. 남이 학습한 가중치를 가져오지 않고 초기화된 상태에서 직접 학습해야 한다는 것이 업계의 암묵적 합의로 소개된다. https://www.mt.co.kr/tech/2026/01/08/2026010817001147971
- 공모 안내서는 해외 모델을 파인튜닝한 파생형은 독자 모델로 보지 않는다고 적었다. 다만 구조 차용의 범위는 모호하다는 지적이 있었다. https://www.ddaily.co.kr/page/view/2026011519085493864
- 2026-01-15 1차: NC AI는 상위 4팀에 들지 못했고, 네이버클라우드는 점수로는 4위 안이었지만 외부 비전 인코더의 '얼린(frozen)' 가중치 때문에 독자성 기준에서 탈락. https://mobile.newsis.com/view/NISX20260115_0003478743
- 네이버는 기술 부족이 아니라 표준화된 고성능 모듈을 쓴 전략적 선택이라고 설명했다. 두 팀 모두 재도전하지 않았다. https://www.heraldk.com/article/2026010618061102449
- 2026-02-20: 추가 공모에서 모티프테크놀로지스가 트릴리온랩스를 근소하게 앞서 합류. 블룸버그는 이 경쟁을 'AI 오징어 게임'에 빗댔다. https://www.bloomberg.com/news/articles/2026-02-20/korea-s-ai-squid-game-gets-suprise-entrant-motif-technologies
- 2026-06: 미국이 최상위 미국산 모델의 외국인 접근을 제한하는 조치를 내렸다는 보도 이후 소버린 AI 필요론이 커졌다. https://thenextweb.com/news/anthropic-curbs-make-the-case-for-sovereign-ai-upstage-chief-says
- 2026-08-18 2차: 벤치마크 최고점이던 모티프가 전문가·사용자 평가에서 밀려 탈락. 모티프는 세부 점수 공개를 요구하며 이의를 제기했다. https://news.mtn.co.kr/news-detail/2026082708384979814
- 정부가 꼽은 장점: 업스테이지=긴 글 처리와 국산 NPU 협업, SKT=수학과 산업 에이전트 실증, LG=국제기구 협업과 에이전틱 AI. https://www.aitimes.kr/news/articleView.html?idxno=41486
- 2026-09~11: 폐지설을 정부가 부인하고, 독파모와 '프론티어 AI'를 두 축으로 함께 간다고 정리. https://www.ajunews.com/view/20261109142854617
- 2026-12-15: 전 국민 무료 '모두의 AI' 출시(SKT·KT·카카오 컨소시엄). 국산 모델 50% 이상 사용이 조건. 유료 모델 대비 90% 이상 성능은 정부 주장. https://www.ebn.co.kr/news/articleView.html?idxno=1733596 , https://zdnet.co.kr/view/?no=20260604170500
- 2026-12-22: 세 팀이 2월 최종평가를 앞두고 인재 확보 총력전이라는 보도. https://biz.newdaily.co.kr/site/data/html/2026/12/22/2026122250105.html
- 3차 사용자 평가에 회사·모델 이름을 가리는 '더블 블라인드' 도입을 협의 중(확정 아님, 11월 보도). https://zdnet.co.kr/view/?no=20261103163035

## 이야기 뼈대 (8~9장)
1. 어느 날 아침, AI가 꺼진다면 — 우리가 켤 스위치가 없는 장면으로 시작.
2. 그래서 나라가 물었다: 처음부터 만들 수 있나 — 2025-08, 다섯 팀.
3. '처음부터'란 숫자 하나도 빌리지 않는 것 — 가중치와 from scratch, 네이버 탈락의 이유.
4. 5, 3, 4, 3 — 탈락과 패자부활의 1년.
5. 가장 큰 모델이 가장 높은 점수를 받지 않았다 — 750B·688B·250B vs 31·35·37.
6. 1등이 떨어졌다 — 모티프 47점. 좋은 AI를 누가 정하는가.
7. 다 켜지 않는 거인 — MoE, 전체의 약 5%만 켠다.
8. 12월 15일, 시험장 밖으로 — '모두의 AI'.
9. 2월, 두 팀이 남는다 — 남는 물음: 우리가 갖고 싶은 것은 1등인가, 스위치인가.

## 눈으로 보여 줄 것
- 시각 은유: ① 한반도 모양 없이, 불 꺼진 도시에서 스위치 하나가 켜지며 번지는 빛 ② 백지(무작위 점 7,500억 개를 상징하는 노이즈)가 학습되며 결이 생기는 장면 ③ 다섯 갈래 물줄기가 줄었다 늘며 두 갈래로 모이는 강
- 만져 볼 것: ① 배점 슬라이더(벤치마크/전문가/사용자 비중을 바꾸는 체험. 단 팀별 세부 점수는 비공개이므로 실제 순위 계산은 불가, AAII 점수와 크기만 사용) ② 파라미터 다이얼: 총량 막대에서 실제 켜지는 양만 불이 들어오는 3팀 비교

## 조심할 것
- "2026년 12월 최종 선정"은 틀린 말이 된다. 초기 계획은 12월이었으나 현재 계획은 2027년 2월 중순.
- 2·3차 세부 점수는 비공개. AAII는 2차 평가 점수가 아니다.
- 파라미터 수는 언론 보도 기준 회사 발표. 크기 = 성능 아님.
- 네이버 탈락은 '표절'이 아니라 독자성 기준 해석 문제로 적는다. 업스테이지·SKT에도 유사성 의혹이 제기됐으나, 업스테이지 건은 공개 검증 후 제기자가 사과했다. https://www.fnnews.com/news/202601101406584546
- 평가단 중복 논란(67%)이 보도됨: https://www.dataeconomy.co.kr/news/articleView.html?idxno=43155
- 프론티어 AI 예산의 국회 확정 여부는 확인 안 됨.
- 모든 자료는 검색 결과에 보인 발췌를 근거로 함(원문 페이지 직접 열람 안 함).

## 출처
- 국가대표 AI 1차 평가 — 뉴시스, 2026-01-15, https://www.newsis.com/view/NISX20260115_0003478404
- 패자부활전 끝에 모티프 합류 — 뉴시스, 2026-02-20, https://www.newsis.com/view/NISX20260220_0003520469
- 독파모 2차 평가 통과 — 전자신문, 2026-08-18, https://www.etnews.com/20260818000173
- 4강 승부처는 '효율' — 전자신문, 2026-08-17, https://www.etnews.com/20260817000055
- 독파모 끝까지 간다 일문일답 — ZDNet Korea, 2026-10-02, https://zdnet.co.kr/view/?no=20261002194119
- 최종팀에 프론티어 AI 우선 제안 — 아주경제, 2026-11-09, https://www.ajunews.com/view/20261109142854617
- 막판 총력전 — 뉴데일리, 2026-12-22, https://biz.newdaily.co.kr/site/data/html/2026/12/22/2026122250105.html
