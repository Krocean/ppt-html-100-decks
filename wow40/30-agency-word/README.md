# 올해의 단어는, 당신이다 (agency-word)

메리엄웹스터가 2026년 올해의 단어로 고른 agency를, 분홍 무대 위의 거대한 검은 글자 인형극으로 보여 주는 9장짜리 발표 자료다.
첫 장에서 글자들은 붉은 실에 매달려 춤추다가 실이 끊기자 쓰러지고, 제 발로 다시 일어선다.
그 뒤로 이 단어가 뽑힌 까닭, 뿌리가 같은 agent, 스물네 해의 단어들, AI에게 일을 맡기는 것과 넘기는 것의 차이를 다룬다.

- `Agency_Word.pptm`: PowerPoint 슬라이드 쇼 안에서 도는 파일
- `index.html`: 같은 내용을 브라우저에서 여는 파일
- `src/`: 만든 코드, `deck.json`: 덱 정보

## 장별로 만질 것

| 장 | 큰 말 | 조작 |
|---|---|---|
| 1 | 올해의 단어는, 당신이다. | 글자를 누르면 밀린 쪽으로 휘청였다가 버티고 선다 |
| 2 | 사전이, 일부러 골랐다. | 누른 채 끌면 조명이 따라온다. 조명이 글 위를 지날 때 해설은 물러나고, 놓으면 agency로 돌아간다 |
| 3 | 하루도 치솟은 날이 없다. | 비탈 뒤에 2021년 vaccine(1,048%)과 2019년 they(313%)의 봉우리가 실제 비율로 서 있다. 화면을 누르면 두 봉우리가 번갈아 꺼졌다가 다시 치솟는다. agency의 a는 그 앞을 한결같이 걷는다 |
| 4 | 한 뿌리, 두 가지. | 손을 움직이면 막대에 매달린 agent만 따라온다. agency는 제 갈 길을 걷는다 |
| 5 | 스물네 해의 단어들 | 아래 띠나 행렬을 끌면 2003년부터 2026년까지 해마다 멈춘다 |
| 6 | 여섯 사전 | 칸에 손을 올리면 그 무대가 밝아지고 글자의 몸짓이 커진다 |
| 7 | 더 쥐고 싶다. | 2024년 55%와 2026년 60%를 누르면 팽팽한 실의 수가 55가닥과 60가닥으로 바뀐다. 팽팽한 쪽의 사람들은 몸을 뒤로 젖혀 실을 당긴다 |
| 8 | 맡기는 것과 넘기는 것 | '통제력 없음'과 '많음' 사이의 손잡이를 끌면 도르래가 돌고 i와 agent가 오르내린다. 청중에게 어디쯤인지 손을 들게 한다 |
| 9 | 오늘 당신이 직접 고른 것은 무엇인가. | 화면을 누르면 쥐고 있던 실을 놓는다. 다시 누르면 쥔다 |

## 레퍼런스

코드와 그림은 모두 새로 만들었다. 아래는 조사 단계의 기록이며, '확인' 칸은 그 조사에서 어디까지 보았는지다. 이 덱을 만들 때는 원본 코드가 아니라 조사 기록의 설명만 보고 다시 설계했다.

| 번호 | 이름 | 날짜 | 주소 | 어디에 무엇으로 | 확인 |
|---|---|---|---|---|---|
| mo28 | untell rope + pulley (devsrijit) | 2026-11-25 | https://github.com/devsrijit/untell | 8장: 실 이동량만큼 도는 도르래와 공통접선으로 감기는 실. 1장: 끊긴 실 | 코드를 읽음 |
| st16 | Fluid Text: Balloon (Full Iron) | 2026-12-14 | https://full-iron.com/fluid-text | 전체: 부풀어 보이는 굵은 입체 글자. 1장: 밀면 눌리는 몸 | 설명만 봄 |
| aw19 | Griflan Labs | 2026-12-09 | https://www.awwwards.com/websites/sites_of_the_day/ | 1장: 글자가 중력으로 무너져 쌓이는 장면(원 사이트의 움직임은 보지 못함) | 이름만 확인 |
| fw9 | GSAP 4 Spring feel 프리셋 | 2026-12-11 | https://www.npmjs.com/package/gsap/v/4.0.0-beta.6 | 1·4장: 휘청임과 되돌아옴의 주기·튕김 값. 라이브러리는 쓰지 않음 | 코드를 읽음 |
| ui27 | Night Arc · Twine Gallery (Brajesh Kumar) | 2026-12-19 | https://github.com/brajesh31-dev/night-arc-carousel | 2장: 줄에 매달린 낱말이 서로 다른 박자로 흔들림 | 코드를 읽음 |
| lp28 | Santa's Sleigh (Fluri) | 2026-12-07 | https://fluri.xyz/santa-sleigh/ | 넘김: 큰 말이 줄에서 내려와 자리에 걸리고, 떠날 때 떨어짐 | 코드를 읽음 |
| ui24 | Flair · Mirror mismatch (Pixerate) | 2026-12-27(판 날짜) | https://pixerate.github.io/flair/ | 4장: 손보다 한 박자 늦게 따라오는 agent | 코드를 읽음 |
| mo34 | 머리카락 타이틀 카드 (Creative Bloq 소개) | 2026(날짜 미확인) | https://www.creativebloq.com/features/2026-is-the-year-of-the-majestic-movie-title-card | 쓰지 않음 | 이름만 확인 |
| ul17 | ThreeUI · Outline Typeflow | 2026-09-01 | https://www.npmjs.com/package/@designcodeio/threeui | 쓰지 않음 | 코드를 읽음 |
| ul19 | LangCore Live2D Studio | 2026-12-09 | https://github.com/Misakago/langcore-live2d-studio | 쓰지 않음 | 설명만 봄 |

## 사실 출처

메리엄웹스터 원문 페이지는 직접 보지 못했다. 발표문과 뜻풀이는 이를 전한 언론에서 옮겼다.

| 장 | 내용 | 출처 |
|---|---|---|
| 1 | 뜻풀이 "the ability and freedom to exert one's own will", 2026-12-14 발표 | WOWT, 2026-12-14, https://www.wowt.com/2026/12/14/agency-is-merriam-websters-2026-word-year-ai-played-role/ |
| 2 | "Merriam-Webster's human editors have deliberately chosen 'agency' as the 2026 Word of the Year" | 메리엄웹스터 발표문, 폭스뉴스, 2026-12-14, https://www.foxnews.com/us/merriam-webster-crowns-agency-word-year-ai-stirs-fears-over-whos-control.amp |
| 2 | 매달린 여덟 낱말(함께 오른 단어) | FOX 13, 2026-12, https://www.fox13news.com/news/merriam-webster-top-10-words-2026 |
| 3 | 하루에 치솟은 날 없이 한 해 내내 꾸준히 올랐다. 증가율은 공개된 숫자를 찾지 못했다 | AP/OPB, 2026-12-14, https://opb.org/article/2026/12/14/merriam-webster-declares-agency-its-word-of-the-year |
| 3 | 2021년 vaccine 1,048%, 2019년 they 313% | PBS, 2021, https://www.pbs.org/newshour/arts/vaccine-tops-dictionary-searches-as-merriam-webster-chooses-2021-word-of-the-year |
| 4 | agency, agent, act는 같은 라틴어 뿌리 | 시애틀타임스(AP), 2026-12, https://www.seattletimes.com/entertainment/merriam-webster-declares-agency-its-word-of-the-year/ |
| 5 | 역대 올해의 단어(2023년 authentic은 원문을 직접 확인하지 못함) | https://www.merriam-webster.com/wordplay/word-of-the-year , https://en.wikipedia.org/wiki/Lists_of_Merriam-Webster's_Words_of_the_Year |
| 6 | Dictionary.com maxxing, 콜린스 mogging, 매쿼리 pervert glasses | RUSSH, 2026-12, https://www.russh.com/2026-dictionary-words-of-the-year/ |
| 6 | 케임브리지 human | Cambridge Dictionary, 2026-11-18, https://dictionaryblog.cambridge.org/2026/11/18/word-of-the-year-2026/ |
| 6 | 옥스퍼드 slopaganda | TechSpot, 2026-12-01, https://www.techspot.com/news/114794-slopaganda-named-oxford-word-year-ai-generated-propaganda.html |
| 7 | AI를 더 통제하고 싶다는 미국 성인 55%(2024) → 60%(2026-10-12~18) | 퓨리서치센터, https://www.pewresearch.org/chart/6-in-10-americans-want-greater-control-over-ai-in-their-lives/ |
| 8 | 통제력이 거의·전혀 없다 51%, 어느 정도 31%, 많다 18% | 퓨리서치센터, 2026-12-09, https://www.pewresearch.org/internet/2026/12/09/americans-views-of-ai-turned-more-negative-in-2026/ |
| 8 | 목표를 정하고, 반대하고, 바로잡을 수 있어야 한다는 조건(요지를 우리말로 줄임) | arXiv 2607.28041, https://arxiv.org/pdf/2607.28041 |

3장의 비탈 기울기와 눈금은 자료가 아니라 그림이고, 뒤에 선 두 봉우리의 높이만 1,048 대 313의 실제 비율이다. 6장의 짧은 우리말 뜻은 이 덱의 풀이다. 8장의 '실이 나를 든다' 같은 문장은 조사 문항이 아니라 이 덱의 해설이다. 2장의 우리말 인용은 이 덱의 번역이다. 8장의 '맡긴 것'과 '넘긴 것'의 구분은 위 연구의 조건을 바탕으로 이 덱이 붙인 말이다.

## 글꼴과 라이브러리

- twaysky(큰 말), 바른바탕(본문): 눈누에 실린 글꼴. Savate(영문, 배우 글자의 윤곽): Google Fonts, SIL Open Font License
- three.js 0.188 (MIT)
- 글자 몸체, 재질, 그림자, 실은 이 덱의 코드로 만들었다. 쓰러지는 장면은 제작 때 계산한 강체 물리를 키프레임으로 줄여 담았다.

## 고지

비공식 발표 자료. 각 회사·기관과 관계없음. 사실은 2026-12-27 기준, 표기된 출처를 따름.
