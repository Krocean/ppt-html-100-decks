# Cursor — 코드를 자동화하겠다던 회사, 이름까지 사라지다
slug: cursor
한 줄: 코딩을 자동화하겠다는 사명으로 가장 빨리 큰 AI 코딩 도구. 2026년 SpaceX 에 600억 달러에 팔렸고 앱 이름은 Grok Build 가 됐다.
왜 지금: 2026-08-14 SpaceX 인수 완료, 2026-11-30 Cursor 앱이 "Grok Build"로 바뀌었다. 같은 해 카파시는 '바이브 코딩' 다음 이름으로 '에이전틱 엔지니어링'을 골랐다. 개발자의 일이 '쓰기'에서 '맡기고 살피기'로 옮겨 갔다.
듣는 사람이 얻는 것: AI 가 손을 대신할 때 사람에게 남는 일(방향·판단·책임)을 또렷이 보는 눈.

## 철학 (원문 인용)
- ★ "Our mission is to automate coding." — Cursor 채용 공고(Product Manager, Cloud Agents), 확인 시점 2026-12, https://cursor.com/careers/product-manager-cloud-agents
  (번역) "우리의 사명은 코딩을 자동화하는 것이다."
- ★ "There's a new kind of coding I call 'vibe coding', where you fully give in to the vibes, embrace exponentials, and forget that the code even exists." — Andrej Karpathy, X, 2025-02-02, https://thenewstack.io/vibe-coding-is-passe/ (재인용. 원문은 X)
  (번역) "내가 '바이브 코딩'이라 부르는 새로운 코딩이 있다. 느낌에 완전히 몸을 맡기고, 기하급수를 끌어안고, 코드가 있다는 사실조차 잊는 것이다."
- ★ "you are not writing the code directly 99% of the time, you are orchestrating agents who do and acting as oversight" — Andrej Karpathy, X 1주년 회고, 2026-02-04, https://x.com/karpathy/status/2019137879310836075
  (번역) "99%의 시간 동안 당신은 코드를 직접 쓰지 않는다. 코드를 쓰는 에이전트들을 지휘하고 감독한다."
- "I've never felt this much behind as a programmer" — Andrej Karpathy, X, 2025-12 말, https://www.businesstoday.in/technology/news/story/never-felt-this-behind-openai-co-founder-admits-ai-is-evolving-so-fast-its-refactoring-how-developers-work-508391-2025-12-28
  (번역) "프로그래머로서 이렇게 뒤처졌다고 느낀 적이 없다."
- "Thirty-five percent of the PRs we merge internally at Cursor are now created by agents operating autonomously" — Michael Truell(공동창업자), "The third era of AI software development", 2026-02-26, https://cursor.com/blog/third-era (문장 뒤에 'in cloud VMs'가 이어짐. 첫머리 표기 Thirty-five/35 는 원문 대조)
  (번역) "우리가 사내에서 합치는 코드 변경의 35%는 이제 스스로 움직이는 에이전트가 만든다."
- "shaky foundations" — Michael Truell, 코드를 보지 않는 바이브 코딩에 대한 경고, Fortune Brainstorm AI, 2025-12, https://fortune.com/2025/12/25/cursor-ceo-michael-truell-vibe-coding-warning-generative-ai-assistant/
  (번역) "흔들리는 기초" (취지: 그 위에 층을 계속 올리면 무너지기 시작한다)

## 숫자 (화면에 크게 쓸 것)
- 99억 → 293억 → 600억 달러 | 기업가치(투자 → 투자 → 인수) | 2025-06 → 2025-11 → 2026-08 | https://siliconangle.com/2025/06/05/anysphere-raises-900m-ai-powered-cursor-code-editor , https://thenextweb.com/news/cursor-anysphere-2-billion-funding-50-billion-valuation-ai-coding , https://www.investing.com/news/sec-filings/spacex-completes-acquisition-of-anysphere-in-60-billion-allstock-deal-93CH-4860682 | 회사 발표·공시 보도
- 5억 → 20억 → 40억 달러 | 연 환산 매출 | 2025-06 → 2026-02 → 2026-06 초 | https://techcrunch.com/?p=3015707 , https://letsdatascience.com/blog/cursor-hit-2-billion-in-revenue-then-it-told-developers-to-stop-coding , https://blog.mean.ceo/cursor-usage-and-revenue-statistics/ | 회사 발표, Bloomberg, Forbes 를 인용한 2차 출처
- 6억 800만 달러 | SpaceX 공시에 잡힌 Cursor 매출(인수일부터 48일) | 2026-08-14~09-30 | https://theinference.org/article/spacex-s-10-q-books-cursor-at-42-5-billion-with-36-6-billion-of-it-goodwill | 분기보고서의 2차 보도
- 389,289,254주 | 대금으로 넘긴 SpaceX 주식 | 2026-08-14 | https://www.investing.com/news/sec-filings/spacex-completes-acquisition-of-anysphere-in-60-billion-allstock-deal-93CH-4860682 | 공시 보도
- 35% | Cursor 사내에서 자율 에이전트가 만든 코드 변경(PR) 비율 | 2026-02-26 | https://cursor.com/blog/third-era | 회사 발표
- 18% → 12% | 직장에서 Cursor 를 쓰는 개발자 비율. 같은 기간 Claude Code 18% → 39%, Codex 3% → 16% | 2026-01 → 2026-05~07(JetBrains 조사, 1만 5천 명+) | https://www.hedwigai.com/blog/ai-coding-agents | 독립 조사의 2차 인용
- 예상 24% 빨라짐 / 느낌 20% 빨라짐 / 실제 19% 느려짐 | 숙련 개발자 무작위 실험 | 2025-07 METR | https://scienceblog.com/randomized-trial-metr-found-experienced-developers-completed-real/ | 독립 연구(옛 모델, 아래 주의)
- 약 7% | 중요한 업무 결정에 AI 답을 믿는 개발자. 쉽게 확인할 수 있을 때는 48% | 2026 Stack Overflow 조사 | https://www.theregister.com/software/2026/10/10/stack-overflow-survey-finds-devs-hooked-on-ai-but-not-totally-sold-on-its-judgment/5301662 | 독립 조사
- 46.3% → 41.4% → 38.4% | AI 정확성을 신뢰한다는 비율의 하락 | 2023~2026 조사 분석(세 시점의 정확한 연도는 원문 확인) | https://sociotechnicalinquiry.org/articles/spfahpxm/used-more-trusted-less-ai-coding-assistants-and-developer-trust-in-stack-overflow-surveys-from-2023-to-2026 | 독립 분석

## 어떻게 작동하나 / 무슨 일이 있었나
- Truell 이 말한 세 시대: ① Tab(다음 줄 자동완성) ② 사람이 묻고 답하며 이끄는 에이전트 ③ 클라우드에서 오래, 스스로 일하는 에이전트. https://cursor.com/blog/third-era
- 그 글의 핵심 생각은 개발자가 소프트웨어를 만드는 '공장'을 짓도록 돕는다는 것(의역). 사람은 방향을 주고, 도구를 갖춰 주고, 결과를 살핀다. https://x.com/mntruell/article/2026736314272591924
- 2025-06: Truell 은 코드를 보지 않고 이해하지 않는 코딩은 통하지 않는다는 취지로 말했다. https://singjupost.com/cursor-ceo-going-beyond-code-superintelligent-ai-agents-transcript/
- 2025-11: 23억 달러 투자, 기업가치 293억 달러. https://thenextweb.com/news/cursor-anysphere-2-billion-funding-50-billion-valuation-ai-coding
- 2026-04: 에이전트 중심의 Cursor 3 공개. https://infoq.com/news/2026/04/cursor-3-agent-first-interface/
- 2026-04-21: SpaceX 쪽 컴퓨팅(Colossus)으로 모델을 학습하는 제휴. 600억 달러 인수 선택권이 붙었다. https://cursor.com/blog/spacex-model-training
- 2026-06-16: 선택권 행사, 2026-08-14 완료. 현금이 아니라 전량 주식. https://cursor.com/blog/joining-spacex , https://aiweekly.co/alerts/spacex-closes-60b-cursor-deal-folds-it-into-spacexai-unit
- 2026-11-30: 데스크톱 앱 이름이 Grok Build 로 바뀌었다. 외부 회사 모델 지원은 유지한다고 안내. https://forum.cursor.com/t/cursor-is-now-grok-build/179623 , https://www.engadget.com/2331630/cursor-has-been-officially-grok-ified/
- 2026-12-07부터 협업 도구에서 @Cursor 대신 @Build 로 부른다. https://www.nacionale.com/en/articles/what-is-grok-build-cursor-renamed-spacex-what-changes-for-users
- OpenAI 는 한때의 공급 중단 방침을 뒤집고 새 합의로 모델을 계속 제공하기로 했다고 보도됐다. https://qz.com/how-cursor-became-grok-build-at-spacex-and-openai-reversed-its-cutoff-in-a-timeline
- 카파시는 '바이브 코딩'이 별생각 없이 던진 글이었다고 회고하고, 새 이름으로 "agentic engineering"을 골랐다. https://x.com/karpathy/status/2019137879310836075
- Stack Overflow 2026: AI 를 안 쓴다는 개발자는 17.2%. 76.5%는 AI 답을 쓰기 전에 직접 돌려 본다. https://survey.stackoverflow.co/2026/ai
- METR 의 2026-02 후속은 빨라지는 쪽(재참여 개발자 -18% 시간, 구간 -38%~+9%)을 가리키지만 METR 스스로 약한 증거라고 했다. https://andrewwegner.com/metr-ai-productivity-study-update.html

## 이야기 뼈대 (9장)
1. 코딩을 없애겠다던 회사가, 먼저 이름을 잃었다 — 2026-11-30, Cursor → Grok Build.
2. 사명은 짧았다 — "Our mission is to automate coding." 문장만 크게.
3. 한 줄의 글이 시대의 이름이 됐다 — 카파시 2025-02-02.
4. 자동완성에서 공장까지, 세 시대 — Tab, 대화, 자율.
5. 돈이 먼저 뛰었다 — 5억 → 20억 → 40억, 99억 → 600억.
6. 그런데 만든 사람이 경고했다 — "shaky foundations".
7. 빨라졌다고 느꼈지만 느려졌다 — 24 / 20 / 19 실험.
8. 많이 쓰고, 덜 믿는다 — 7% 와 48%, 확인할 수 있을 때만 믿는다.
9. 쓰지 않는 99%의 시간에 당신은 무엇을 하나 — 방향, 확인, 책임.

## 눈으로 보여 줄 것
- 깜박이는 세로 막대(커서) 하나가 수백 개로 갈라져 제각기 글을 쓰다가, 마지막에 꺼지는 장면
- 젖은 모래 위에 층층이 올라가는 탑. 층은 빨라지고 바닥은 기운다
- 손글씨 획이 점점 짧아져 지휘봉의 궤적으로 바뀌는 장면(쓰기 → 지휘)
- 눌러 보기: METR 세 막대(예상·느낌·실제)를 가리고 청중이 먼저 맞힌다
- 끌어 보기: 2025-06 → 2026-08 시간 손잡이에 매출·가치·이름이 함께 바뀐다

## 조심할 것
- "Cursor"는 과거 이름이 됐다. 2026-12 현재 앱은 Grok Build. 다만 cursor.com 과 문서는 남아 있다.
- 600억 달러는 주식으로 준 명목 가치다. SpaceX 장부에는 425억 달러로 잡혔다는 보도(2차)가 있다.
- 2026-04 의 '500억 달러 투자' 는 협의 보도였고 인수로 끝났다. 투자 완료로 말하지 말 것.
- 매출 40억 달러는 Forbes 를 인용한 2차 출처, 연 60억 달러는 사내 전망이었다.
- 35%는 Cursor 자기 회사 안의 비율이다. 업계 평균이 아니다.
- METR 19%는 2025년 초 모델·소규모 실험이다. '지금도 느리다'고 말하지 말 것.
- 시장 점유율은 조사마다 크게 다르다(12~26%).
- 카파시 원문의 뒷부분은 검색으로 확인하지 못했다. 첫 문장만 쓴다. 인수 과정에서 특정 경영자 평가는 하지 않는다.

## 출처
- The third era of AI software development — Cursor, 2026-02-26, https://cursor.com/blog/third-era
- Cursor is now a part of SpaceX — Cursor, 2026-08-14, https://cursor.com/blog/joining-spacex
- Cursor is now Grok Build — Cursor 포럼, 2026-11-30, https://forum.cursor.com/t/cursor-is-now-grok-build/179623
- SpaceX gives Cursor a new name and faster interface — 9to5Mac, 2026-11-30, https://9to5mac.com/2026/11/30/spacex-gives-cursor-a-new-name-and-faster-interface/
- Andrej Karpathy 1주년 회고 — X, 2026-02-04, https://x.com/karpathy/status/2019137879310836075
- Vibe coding is passé — The New Stack, 2026-02, https://thenewstack.io/vibe-coding-is-passe/
- Stack Overflow 2026 Developer Survey — 2026, https://survey.stackoverflow.co/2026/ai
- 스페이스X, AI 코딩 도구 커서 600억 달러에 인수 — 와우테일, 2026-06-17, https://wowtale.net/2026/06/17/260268/
- 그 밖은 본문 URL
