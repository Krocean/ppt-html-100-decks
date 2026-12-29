# 네이버 버드(Bird) — 마지막 한 번은 사람이 누른다
slug: naver-bird
한 줄: 네이버가 2026-12-16 출시한 개인형 AI 에이전트 앱. 검색부터 예약·구매·길찾기까지 한 대화창에서 이어서 처리한다.
왜 지금: 메타 뮤즈 한국 출시(12-10) 엿새 뒤, 피클 로그인을 막은(12-02) 지 2주 뒤에 나왔다. 12월 24일 국내 구글 플레이 무료 앱 1~3위가 버드·뮤즈·피클이었다.
듣는 사람이 얻는 것: AI에게 일을 맡길 때 '어디까지 맡기고 어디서 멈추게 할 것인가'의 기준.

※ 표시 = 검색 결과 묶음에서 본 사실이며, 적은 URL은 제목이 가장 맞는 기사다.

## 철학 (원문 인용)
- ★ "쓸모는 넓게, 신뢰는 깊게" — 네이버 공식 보도자료 부제, 2026-12-16, https://navercorp.com/media/pressReleasesDetail?seq=10035002
- "단순한 답변이나 작업 수행을 넘어 빠르고 안전하게 실제 거래까지 완결하는 것이 네이버 AI 에이전트의 핵심 경쟁력" — 최수연 대표, 3분기 콘퍼런스콜 관련 보도, 2026-11, https://www.huffingtonpost.kr/article/263024 ※
- "이용자를 대신해 실제 작업을 수행하는 새로운 개인형 AI 에이전트 앱을 연내 출시 목표로 준비하고 있다" — 최수연 대표, 3분기 콘퍼런스콜, 2026-11-12, https://www.businesspost.co.kr/BP?command=article_view&num=454418 ※
- "Designed for a wide range of everyday needs, Bird seamlessly handles tasks from information search to bookings, purchases, and navigation." — 네이버 영문 보도자료, 2026-12, https://www.navercorp.com/en/media/pressReleasesDetail?seq=10035011
  (번역) 일상의 넓은 필요를 위해 설계된 버드는 정보 탐색부터 예약, 구매, 길찾기까지 매끄럽게 처리한다.
- "출시 초기라 가입 신청이 몰리고 서비스 이용량도 급증한 상황" — 네이버 관계자(응답 지연을 묻자), 2026-12, https://www.koreancenter.or.kr/news/articleView.html?idxno=1454951 ※

## 숫자 (화면에 크게 쓸 것)
- 최대 약 8배 | 쿠폰 적용 최저가 비교·예약 가능 객실 조회에서 다른 에이전트보다 빠름 | 출시 시점 자체 측정 | https://www.ajupress.com/view/20261216084012983 | 회사 주장
- 30초~1분 | 출시 직후 기자가 답을 기다린 시간(위 8배와 짝) | 2026-12-16 무렵 | https://www.koreancenter.or.kr/news/articleView.html?idxno=1454951 | 독립 체험
- 341,610명 | 출시 첫 주 이용자(12-16~20) | https://www.ddaily.co.kr/page/view/2026122116120570373 | 와이즈앱·리테일 추정
- 61,047 → 70,362명 (+15.3%) | 하루 이용자, 출시일 → 12-19 | https://www.thepublic.kr/news/articleView.html?idxno=332675 | 보도된 추정
- 34만 : 114만 : 141만 : 268만 | 버드 : 에이닷올 : 뮤즈 : 피클, 12-14~20 주간 이용자(버드는 며칠치) | https://zdnet.co.kr/view/?no=20261223104426 | 와이즈앱·리테일 추정
- 4곳 | 반드시 사람이 승인하는 단계: 결제 · 예약 확정 · 로그인 · 본인인증 | 2026-12-16 | https://platum.kr/archives/301281 | 회사 발표
- 0원 | 별도 유료 요금제 없음. 매일 일정량 무료 | 2026-12-16 | https://byline.network/2026/12/15_naver-3/ | 회사 발표
- 만 19세 | 이용할 수 있는 최소 나이(실명·휴대전화 본인인증) | 2026-12-16 | https://zdnet.co.kr/view?no=20261216092911 | 회사 발표
- 2,000포인트 × 최대 10명 = 2만 원 | 친구 초대 행사(12-21~24, 초대한 사람과 받은 사람 모두) | https://www.fnnews.com/news/202612211415576938 | 회사 발표

## 어떻게 작동하나 / 무슨 일이 있었나
- 쇼핑·예약·지도·캘린더·메일 등 네이버 서비스를 자체 API로 연결해 한 대화창에서 처리한다. https://platum.kr/archives/301281
- 연결되지 않은 외부 서비스는 AI가 별도 브라우저 환경에서 대신 처리하는 방식이다. https://byline.network/2026/12/15_naver-3/ ※
- 취향과 생활 패턴을 기억해 예약 등을 먼저 제안한다. 예컨대 미용실 예약을 제안하면 이용자가 수락하고 최종 승인해야 확정된다. https://futurechosun.com/archives/169802 ※
- 버드는 혼자서 예약 확정, 결제, 로그인, 본인확인을 할 수 없다. https://www.digitaltoday.co.kr/en/view/139809/naver-launches-bird-ai-agent-from-search-to-bookings-and-shopping
- 대화·기억·연결 정보의 저장소와 암호화 키 관리 시스템을 자체 구축했다. https://www.ftoday.co.kr/news/articleView.html?idxno=372214 ※
- 암호화 키를 이용자별로 나눠, 한 사람의 보안 문제가 다른 사람에게 번지지 않게 했다. https://platum.kr/archives/301281 ※
- 출시 전 공격자 시각에서 약점을 찾는 레드티밍을 하고, 사내 AI 세이프티 센터가 잠재 위험을 평가했다. https://www.digitaltoday.co.kr/en/view/139809/naver-launches-bird-ai-agent-from-search-to-bookings-and-shopping
- 만 19세 이상 네이버 회원이 본인인증 뒤 쓰며, 친구 초대로 차례차례 넓힌다. https://zdnet.co.kr/view?no=20261216092911
- 체험기에서는 네이버 지도와 연결돼 KTX 승차권을 바로 예약했다. https://khan.co.kr/article/202612162037005
- 전화로 대신 예약하는 일은 하지 못했다. https://www.koreancenter.or.kr/news/articleView.html?idxno=1454951
- 응답이 느리고 외부 제휴가 부족하다는 평이 있다. https://www.newspim.com/news/view/20261218000923
- 최수연 대표는 네이버 아이디의 신뢰와 자체 데이터센터 기반 데이터 관리가 강점이라고 봤다. https://www.businesspost.co.kr/BP?command=article_view&num=454418 ※
- 네이버는 외부 AI 에이전트의 로그인은 막고 자기 에이전트를 냈다는 지적을 받는다. https://www.koreancenter.or.kr/news/articleView.html?idxno=1450035 , http://www.metanews.co.kr/news/articleView.html?idxno=29188

## 이야기 뼈대 (8~9장)
1. 쓸모는 넓게, 신뢰는 깊게 — 가로로 한 줄, 세로로 한 줄. 두 축이 화면을 가른다.
2. 넓게: 한 대화창에서 탐색, 예약, 구매, 길찾기 — 가로축이 펼쳐진다.
3. 빠른 이유는 문을 안에서 열기 때문이다 — 자체 API, 최대 8배(자체 측정).
4. 하지만 멈추는 곳이 네 군데 있다 — 결제, 예약 확정, 로그인, 본인인증.
5. 깊게: 키는 사람마다 하나씩 — 이용자별 암호화 키, 자체 저장소.
6. 내보내기 전에 먼저 공격했다 — 레드티밍과 AI 세이프티 센터.
7. 첫 주의 진짜 모습 — 34만 명, 그리고 30초~1분의 기다림.
8. 문을 닫은 회사가 연 문 — 외부 에이전트 제한 논란과 넷의 경쟁.
9. 어디까지 맡기고, 어디서 멈추게 할까 — 청중이 스스로 네 개의 선을 그어 본다.

## 눈으로 보여 줄 것
- 은유: ① 넓게 퍼지는 수평선과 깊이 내려가는 수직선(제목 자체가 좌표축) ② 바람을 타다 가지 앞에서 멈추는 깃털 하나(승인을 기다리는 순간) ③ 벌집처럼 칸마다 따로 잠긴 방(이용자별 키)
- 눌러 볼 것: ① 여행 예약 흐름을 진행시키면 네 승인 지점에서 멈추고 발표자가 눌러야 넘어가는 길 ② 같은 주 네 앱의 이용자 수 막대를 눌러 비교

## 조심할 것
- 8배는 네이버 자체 측정이고 '일부 작업'에 한한다. 비교 대상 이름은 공개 확인 안 됨.
- 버드 34만은 닷새(12-16~20), 다른 앱은 7일치다. 같은 조건이 아님을 화면에 적을 것. 매체에 따라 '나흘'이라고도 쓴다.
- 이름 '버드'의 뜻은 확인 안 됨. 지어내지 말 것.
- 초대 포인트 행사는 12-24 종료. 지금 진행 중이라 쓰지 말 것.
- 무료 정책의 '매일 일정량'이 얼마인지는 확인 안 됨.
- 보도자료 본문 전체는 열어 보지 못했다. 한국어 인용은 부제만 확실하다.

## 출처
- 네이버, AI 일상 에이전트 '버드(Bird)' 출시 — NAVER 보도자료, 2026-12-16, https://navercorp.com/media/pressReleasesDetail?seq=10035002
- NAVER Launches Everyday AI Agent "Bird" — NAVER, 2026-12, https://www.navercorp.com/en/media/pressReleasesDetail?seq=10035011
- 네이버, 일상 AI 에이전트 '버드' 출시 — 플래텀, 2026-12-16, https://platum.kr/archives/301281
- 쇼핑·페이·지도 등 자체서비스 연동돼 편리…답변에 30초∼1분 기다려야 — 연합뉴스 계열, 2026-12, https://www.koreancenter.or.kr/news/articleView.html?idxno=1454951
- "AI 에이전트 경쟁 본격화"…네이버 버드, 나흘 만에 34만 이용자 돌파 — 디지털데일리, 2026-12-21, https://www.ddaily.co.kr/page/view/2026122116120570373
- '최대 8배' 버드, 열쇠는 남에게 없었다 — 메타뉴스, 2026-12, http://www.metanews.co.kr/news/articleView.html?idxno=29188
- 네이버, '버드' 이용자 확보 속도 — 파이낸셜뉴스, 2026-12-21, https://www.fnnews.com/news/202612211415576938
- 피클·뮤즈·버드 무료 앱 1~3위 — 파이낸스투데이, 2026-12, https://www.fntoday.co.kr/news/articleView.html?idxno=411733
