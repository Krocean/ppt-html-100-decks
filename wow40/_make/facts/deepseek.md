# DeepSeek 과 오픈 웨이트의 2026년
slug: deepseek
한 줄: 항저우의 연구 회사가 세계 최상위급에 가까운 모델을 "가중치째" 공개하며, AI 의 값과 소유 방식을 흔든 이야기.
왜 지금: 2026-12-14 DeepSeek 이 V4.1-Flash-1214 를 MIT 라이선스로 공개했고, 화웨이와 엔비디아 칩으로 함께 훈련했다고 밝혔다. 11월에는 약 150억 달러를 조달해 기업가치 860억 달러로 보도됐고, 12월에는 상하이 상장 검토 보도가 나왔다. 같은 해 Kimi K3(2.8조 파라미터)와 Qwen4 도 가중치를 풀었다.
듣는 사람이 얻는 것: "공짜로 나눠 주는데 왜 강해지나"라는 물음에 량원펑 자신의 말과 숫자로 답할 수 있게 된다.

> 근거 표시: 원문 페이지를 직접 열지 못했다. 인용은 검색 결과에 글자 그대로 나온 문장만 실었다. 량원펑의 말은 모두 중국어 → 영어 번역본이라 판본마다 다르다.

## 철학 (원문 인용)
- ★ "In the face of disruptive technologies, the moat formed by closed-source is short-lived." — 량원펑, 암용(暗涌 Waves, 36Kr 계열) 인터뷰, 2024-07, 영어 번역본 https://www.ainvest.com/news/deepseek-founder-exclusive-china-ai-time-lead-follow-2501/
  (번역) 판을 뒤엎는 기술 앞에서, 닫아 둠으로써 생기는 해자는 오래가지 않는다.
- ★ "Even if OpenAI is closed-source, it cannot stop others from catching up." — 량원펑, 같은 인터뷰, 로이터 계열 기사에 인용 https://www.aol.com/news/deepseek-founder-liang-wenfeng-puts-121628712.html
  (번역) OpenAI 가 문을 닫아도 남들이 따라오는 것을 막지는 못한다.
- "more of a culture rather than a commercial behavior" — 량원펑의 오픈소스론, 같은 인터뷰의 한 영어 번역(2차 게시물) https://au.linkedin.com/in/nikhildave (같은 뜻의 전체 번역: https://jiexu.substack.com/p/interview-deepseek-founder-liang-wenfeng-a-journey-by-curiosity)
  (번역) 상업 행위라기보다 문화에 가깝다. (다른 번역본은 "베푸는 것은 덤으로 얻는 영예"라는 취지를 덧붙인다. 이 부분은 우리 요약)
- "the real gap is the difference between originality and imitation" — 량원펑, 2024-07 인터뷰 https://www.asiae.co.kr/en/article/2025013016133920955 등에서 전한 말(로이터판: https://www.aol.com/news/deepseek-founder-liang-wenfeng-puts-121628712.html)
  (번역) 진짜 격차는 (1~2년이 아니라) 독창과 모방의 차이다.
- "We remain committed to longtermism, advancing steadily toward our ultimate goal of AGI." — DeepSeek 공식 V4 발표문, 2026-04-24, https://api-docs.deepseek.com/news/news260424
  (번역) 우리는 장기주의를 지키며, 궁극의 목표인 AGI 를 향해 꾸준히 나아간다.
- "As long as I can maintain the team's stability, I will definitely achieve AGI. It's just that simple." — 량원펑으로 전해진 말, 2026-05-20 투자자 회의 녹취(비공식) https://longbridge.com/news/293536614
  (번역) 팀만 흔들리지 않게 지키면 나는 반드시 AGI 에 이른다. 그렇게 단순하다. ※ 회사·본인이 확인하지 않은 유통본
- "I don't want to be the next ByteDance or Tencent." — 같은 녹취로 보도(비공식) https://rits.shanghai.nyu.edu/ai/deepseek-founder-details-agi-first-compute-bound-strategy-in-investor-meeting/ 외 보도
  (번역) 나는 다음 바이트댄스나 텐센트가 되고 싶지 않다.
- "Open source models are surpassing proprietary ones." — 얀 르쿤(당시 메타 수석 AI 과학자), 2025-01 당시 보도(검색 요약에서 확인, 정확한 기사 주소는 https://www.theregister.com/2025/01/27/tech_stocks_tank_as_us/ 등 후보 가운데 미확정)
  (번역) 열린 모델이 닫힌 모델을 넘어서고 있다. (그의 요지: "중국이 미국을 넘었다"로 읽지 말라)
- 호기심(요지, 인용 아님): 왜 연구에 매달리느냐는 물음에 호기심이라고 답했고, 혁신은 사업만으로 움직이지 않으며 호기심과 창조욕이 필요하다고 말했다. https://gwern.net/doc/www/www.chinatalk.media/0428036ab2addeb96178a7a33078626ee92708a9.html

## 숫자 (화면에 크게 쓸 것)
- $3.48 → $0.87 | V4-Pro 출력 100만 토큰 값, 75% 인하를 영구화 | 2026-05 하순 | https://theaitrack.com/deepseek-v4-pro-price-cut/ | 회사 발표
- 34.5배 / 28.7배 | 그 값이 GPT-5.5 / Claude Opus 4.7 출력 단가보다 싼 정도 | 2026-05 | https://blog.nixapi.com/en/blog/deepseek-v4-pro-price-cut-2026/ | 제3자 블로그 계산, 공식 가격표 대조 필요
- 1.6조(활성 490억) / 2,840억(활성 130억) | V4-Pro / V4-Flash 파라미터 | 2026-04-24 | https://huggingface.co/blog/deepseekv4 | 회사 발표
- 100만 토큰 | V4 의 문맥 길이. V3.2 대비 토큰당 연산 약 27%, KV 캐시 약 10% | 2026-04~06 | https://huggingface.co/papers/2606.19348.md | 회사(논문) 발표
- 5,520억(활성 입력 80억·출력 160억) | V4.1-Flash 파라미터 | 2026-09-10 | https://www.deeplearning.ai/the-batch/deepseeks-flash-leapfrogs-pro-again 및 https://thenextweb.com/news/deepseek-v4-1-flash-launch-v4-pro-retired-price-cut | 회사 발표 기반 보도
- 74.2 vs 74.0 vs 73.0 | DeepSWE v1.1: V4.1-Flash / Claude Opus 5 / GPT-5.6 Sol. 실행 틀에 따라 65.5~74.2 로 흔들림 | 2026-09 | https://venturebeat.com/technology/deepseek-v4-1-flash-debuts-with-0-003-1m-off-peak-cached-input-rate-and-benchmarks-eclipsing-gpt-5-6-sol-claude-opus-5 | 회사 벤치마크
- 11.5억 vs 7.23억 | 허깅페이스 누적 다운로드 중국 모델 vs 미국 모델(2025-07 말 역전) | 2026-03 | https://arxiv.org/pdf/2604.07190 | 독립 연구(ATOM Report)
- 9.42억 | Qwen 누적 다운로드. 2025-09 에 Llama 를 넘음 | 2026-03 | https://arxiv.org/pdf/2604.07190 | 독립 연구
- 106일 / 93일 | 가장 앞선 열린 모델이 닫힌 최전선보다 뒤진 날수(두 분석) | 2026-12-16 / 12-03 | https://magazine.sebastianraschka.com/p/roundup-looped-transformers-qwen4 , https://agentspulse.github.io/tutorials/best-open-weight-models/ | 제3자 분석, 지표마다 다름
- 65 vs 47 | 종합지수 최상위 닫힌 모델(Claude Fable 5.2) vs 최상위 열린 모델(Kimi K3.1 Pro) | 2026-12-05 무렵 | https://micheallanham.substack.com/p/open-vs-closed-ai | 2차 자료. 날수 격차보다 점수 격차는 커 보인다
- $294,000 vs 약 $587만 | R1 강화학습 단계 비용(네이처 심사 논문) vs 바탕 모델 V3 까지 넣은 언론 추산 | 2025-09 | https://www.ctvnews.ca/business/article/chinas-deepseek-says-its-hit-ai-model-cost-just-us294000-to-train/ , https://www.theregister.com/2025/09/19/deepseek_cost_train/ | 회사 발표 / 더레지스터 추산
- 5,890억 달러 | 2025-01-27 하루에 엔비디아 시가총액에서 사라진 값(5,930억·약 6,000억 보도도 있음). 1년 뒤 주가는 급락 당시보다 58% 위 | 2025-01-27 / 2026-01-27 | https://www.bloomberg.com/opinion/articles/2025-01-28/deepseek-there-s-a-disruption-whale-in-nvidia-s-moat , https://www.insurancejournal.com/news/international/2026/01/27/855640.htm | 언론
- 500억 → 860억 → 2,500억 달러 | 6월 첫 외부 투자 → 11월 투자 → 12월 검토 중이라는 상장 가치 | 2026 | https://www.freemalaysiatoday.com/category/business/2026/11/24/deepseek-founder-is-worth-us-55bil-after-latest-fundraising , https://www.billionaires.africa/2026/12/11/chinese-billionaire-liang-wenfengs-deepseek-plans-ipo-at-250-billion-valuation/ | 관계자 인용 보도, 상장은 미확정

## 어떻게 작동하나 / 무슨 일이 있었나
- 오픈 웨이트란 완성된 모델의 숫자들(가중치)을 누구나 내려받아 자기 컴퓨터에서 돌리게 푸는 것이다. 학습 데이터까지 여는 것과는 다르다. (일반 설명)
- 전문가 혼합(MoE): V4-Pro 는 1.6조 개를 갖고 있지만 토큰 하나에 490억 개, 약 3%만 깨운다. (비율은 우리 계산) https://huggingface.co/blog/deepseekv4
- V4 는 토큰 방향 압축과 희소 어텐션을 묶어 긴 글의 기억 비용을 줄였다. https://www.deepseek.com/en/news/v4-preview/
- 2025-01 R1 충격 때 마크 앤드리슨은 이를 AI 의 스푸트니크 순간이라 불렀다. https://fortune.com/2025/01/27/marc-andreessen-deepseek-sputnik-ai-markets/
- 2026-04-24 V4-Pro 와 V4-Flash 미리보기가 가중치와 함께 나왔다. https://techcrunch.com/2026/04/24/deepseek-previews-new-ai-model-that-closes-the-gap-with-frontier-models/
- 2026-05-20 량원펑이 투자자 앞에서 약 4시간 말했다. 7월 유통된 녹취에 따르면 AGI 를 이익보다 앞에 두고, 최상위 모델도 계속 열 것이며, 가장 큰 제약은 연산 자원이라고 했다. https://www.thestandard.com.hk/innovation/article/338052/Founder-says-DeepSeek-prioritises-AGI-over-profit-likely-to-keep-top-models-open-source-Yicai-reports
- 2026-07 Moonshot 이 2.8조 파라미터 Kimi K3 를 내고 7월 말 가중치를 풀었다. 수요가 몰려 신규 구독을 멈췄다. https://www.pandaily.com/kimi-k3-official-open-source-jul2026
- 2026-09-10 V4.1-Flash 가 나오며 작은 모델이 큰 V4-Pro 를 대신했다. https://technode.com/2026/09/10/deepseek-formally-launches-v4-1-flash-routes-v4-pro-requests-to-flash/
- 2026-11-04 Kimi K3.1 Pro 의 가중치(약 1.56TB)가 올라왔다. 라이선스는 큰 재판매 사업자에 제한을 둔 자체 조건이다. https://asadwebs.com/blog/kimi-k3-1-pro-open-weights-hugging-face-2-8-trillion-parameters , https://www.aicoder.com/news/news-20261104-kimi-k3-1-pro-open-weights-released-hugging-face-2-8t-mxfp4-license-20m-maas-clause
- 2026-12-04 알리바바의 첫 Qwen4 오픈 웨이트(35B-A3B)가 나왔다. https://en.wikipedia.org/wiki/Qwen
- 2026-12-14 V4.1-Flash-1214 공개. 화웨이와 엔비디아 칩을 함께 썼고 비율은 밝히지 않았다. https://www.scmp.com/tech/big-tech/article/3378051/deepseek-reveals-new-ai-model-trained-both-huawei-and-nvidia-chips
- 2026-12-22 이 모델이 한 해킹 능력 시험에서 1위, 한 번 성공에 약 23센트가 들었다는 보도가 나왔다. DeepSeek 은 새 안전 정책에서, 최고 수준의 공격 능력에 이르렀는데 안전 여유가 입증되지 않으면 앞으로는 모델을 닫을 수도 있다고 적었다. https://thenextweb.com/news/deepseek-hacking-benchmark-cyberwarbench-23-cents , https://newspaceeconomy.ca/2026/12/22/deepseek-v4-1-flash-cyberwarbench-simulated-network-attacks/
- 2026-02 Anthropic 은 DeepSeek·Moonshot·MiniMax 가 가짜 계정 약 2만 4천 개, 대화 1,600만 건으로 Claude 를 증류했다고 주장했다. OpenAI 도 미 하원에 비슷한 문서를 냈다. 모두 상대 쪽 주장이다. https://www.nbcnews.com/world/asia/chinese-ai-companies-distilled-claude-improve-models-anthropic-says-rcna260386

## 이야기 뼈대 (9장)
1. 닫힌 문은 오래 버티지 못한다 — 량원펑의 한 문장만 화면에.
2. 하루에 5,890억 달러가 사라진 날 — 2025-01-27, 모두가 이 이름을 외웠다.
3. 그런데 만든 사람은 돈 얘기를 하지 않았다 — 호기심, 독창과 모방.
4. 1.6조 개를 갖고 3%만 깨운다 — 싸게 만드는 것은 덜 쓰는 기술.
5. 값은 한 달 만에 4분의 1 — $3.48 → $0.87.
6. 열린 모델은 이제 석 달 뒤에 온다 — 93~106일, 단 점수 격차는 따로 본다.
7. 혼자가 아니다 — Qwen 의 다운로드, Kimi 의 2.8조.
8. 열어 둔 문으로는 누구나 들어온다 — 23센트 해킹, 증류 논란, "앞으로는 닫을 수도 있다".
9. 문을 열어 두는 것은 문화인가, 전략인가 — 당신이 가진 것 중 무엇을 열어 두겠는가.

## 눈으로 보여 줄 것
- 물길을 막은 둑이 밑에서부터 새다가 넘치는 장면(해자는 오래가지 않는다).
- 1.6조 개의 어두운 점 가운데 3%만 빛나고, 글자가 바뀔 때마다 다른 3%가 켜지는 밤하늘.
- 두 개의 선이 달리는데 뒤 선이 앞 선의 석 달 전 모습을 그대로 밟는 그림자 경주.
- 눌러 볼 것 A: 토큰 수를 끌면 V4-Pro 인하 전/후 비용이 바뀌는 계산기(출력 100만당 $3.48 / $0.87).
- 눌러 볼 것 B: V4-Pro/V4-Flash/V4.1-Flash/Kimi K3.1 의 "전체 vs 깨어난" 파라미터 스위치.

## 조심할 것
- V4 는 2026-04 모델이고 V4-Pro 는 9월에 사실상 대체됐다. "최신 = V4"라고 말하면 틀린다. 최신은 V4.1-Flash-1214.
- $294,000 은 R1 의 마지막 강화학습 단계 비용이지 전체 개발비가 아니다.
- V4 라이선스는 매체마다 MIT/Apache/자체로 엇갈린다. V4.1-Flash-1214 는 MIT 로 일치.
- 2026-05-20 투자자 회의 말은 비공식 녹취다. 화면에 쓰면 "유통된 녹취"라고 적는다.
- 23센트는 이해관계가 있는 방어 스타트업의 시험, 단 한 번의 성공 기준. 다른 시험은 해결당 $1.08 이다.
- 벤치마크 대부분은 회사 자체 수치. 열린/닫힌 격차는 지표를 바꾸면 3점에서 12점까지 달라졌다는 지적이 있다.
- 한국 정부의 DeepSeek 제한 문제는 이번에 확인 안 됨.
- 이 덱을 만드는 도구(Claude)의 회사가 증류 논란의 당사자이므로, 한쪽 주장임을 분명히 적는다.

## 출처
- DeepSeek V4 공식 발표 — DeepSeek, 2026-04-24, https://api-docs.deepseek.com/news/news260424
- V4.1-Flash 공식 발표 — DeepSeek, 2026-09-10, https://api-docs.deepseek.com/news/news260910
- V4.1-Flash-1214 — VentureBeat, 2026-12, https://venturebeat.com/technology/deepseek-v4-1-flash-1214-arrives-as-open-weights-under-mit-license-with-autonomous-desktop-control
- 화웨이·엔비디아 칩 훈련 — SCMP, 2026-12, https://www.scmp.com/tech/big-tech/article/3378051/deepseek-reveals-new-ai-model-trained-both-huawei-and-nvidia-chips
- 23 US cents — SCMP, 2026-12-22, https://www.scmp.com/tech/big-tech/article/3378975/deepseeks-new-open-weight-ai-model-beats-rivals-able-hack-systems-23-us-cents
- 량원펑 인터뷰 영어 번역 — ChinaTalk, https://www.chinatalk.media/p/deepseek-ceo-interview-with-chinas
- 량원펑 인터뷰 전체 번역 — jiexu.substack, https://jiexu.substack.com/p/interview-deepseek-founder-liang-wenfeng-a-journey-by-curiosity
- 투자자 회의 녹취(비공식) — Momentum Works, 2026-07, https://thelowdown.momentum.asia/full-transcript-of-deepseek-founder-liang-wenfengs-fundraising-meeting/
- The ATOM Report — arXiv, 2026-04, https://arxiv.org/pdf/2604.07190
- Kimi K3 가중치 공개 — The Decoder, 2026-07, https://the-decoder.com/moonshot-ai-releases-kimi-k3-open-weights-and-infrastructure-after-shaking-up-the-frontier-model-race/
