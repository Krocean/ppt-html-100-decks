# AI는 당신 대신 생각해서는 안 된다

회의 메모장 Granola가 왜 화려한 기능을 버리고 AI를 난간처럼 뒤에 세웠는지, 그리고 그 조용함에 어떤 그늘이 있는지를 9장으로 읽는 발표 덱이다. 책상 위에서 한 칸씩 찍은 스톱모션 종이 극장이고, 투명한 주황 셀로판을 대면 주황 낙서만 사라지고 밑에 숨은 글이 드러난다. 마지막에 남는 물음은 “기록해도 될까요?”다.

## 파일

- `Granola_Think.pptm`: PowerPoint 발표 파일 (Windows와 Mac이 같은 파일)
- `index.html` : 브라우저용

## 만질 것

| 장 | 해 볼 것 | 끝까지 가면 |
|---|---|---|
| 1 | 셀로판을 끌고 다닌다. 댄 자리에서만 낙서가 걷힌다. 두어도 8초마다 낙서 사람이 줄을 당겨 셀로판이 밀렸다 돌아온다 | 왼쪽 끝에서 숨은 말 “AI가 아니라”가 읽힌다 |
| 2 | 빛이 새는 틈을 좌우로 끈다. 지금 틈이 화면의 몇 %인지 바로 바뀐다 | 100%가 되면 한 줄이 나온다 |
| 3 | 시안 두 장을 잡아서 던진다. 구겨져 휴지통으로 간다 | 둘 다 버리면 빈 종이 한 장이 남는다 |
| 4 | ‘회의 끝’을 누르면 굵은 글씨 옆으로 가는 글이 자란다. 누르지 않아도 2.7초 뒤 단추가 혼자 눌린다 | 다시 누르면 지워지고 굵은 글씨는 그대로다 |
| 5 | 낙서 사람을 누르면 헛디딘다. 그 순간에만 난간에 불이 들어온다 | 그냥 두어도 이따금 스스로 헛디딘다 |
| 6 | 손잡이를 ‘매끈하게’ 쪽으로 끈다 | 얼굴이 자로 잰 듯 반듯해지고 “누구의 얼굴도 아니게 됐습니다”가 나온다 |
| 7 | ‘받은 투자금만큼 칠해 보기’를 누른다 | 투자금이 기업가치에서 차지하는 넓이가 실제 비율로 칠해진다 |
| 8 | 셀로판을 상대 쪽으로 넘긴다 | 상대 머릿속의 숨은 말이 읽힌다 |
| 9 | 빈 자리에 직접 선을 긋는다 | 낙서 사람이 그 선으로 옮겨 걷는다 |

만지지 않아도 발표는 그대로 이어진다.

## 레퍼런스

움직임과 원리만 가져왔고 코드는 모두 새로 썼다.

| 번호 | 이름 | 날짜 | 주소 | 쓴 곳 | 확인 정도 |
|---|---|---|---|---|---|
| ul12 | givemotion, 압력 있는 잉크 붓 | 2026-12-16 | https://www.npmjs.com/package/givemotion | 모든 장의 낙서: 양끝이 가는 붓선, 세 벌의 선을 번갈아 그리기 | 설명만 봄 |
| mo33 | Doodle Icons 보일링 필터 (Oreo Design) | 2026-11-28 | https://doodle.oreoui.com | 모든 장: 부드럽게 잇지 않고 초당 8번 뚝뚝 끊어 끓는 선 | 설명만 봄 |
| st25 | Little Guy (mapuchuu) | 2026-12-17 | https://mapuchuu.github.io/little-guy/demo/ | 1, 5, 9장: 선과 계단을 땅 삼아 걷는 낙서 사람 | 설명만 봄 |
| fw34 | documentary-collage-motion (99phx) | 2026-12-07 | https://github.com/99phx/documentary-collage-motion | 1, 2, 3, 6, 7장: 초당 12칸으로 날아와 조금 더 돌았다 붙는 종이와 줄어드는 그림자 | 설명만 봄 |
| aw15 | Fine Acts (HOLOGRAPHIK) | 2026-12-13 | https://www.awwwards.com/websites/sites_of_the_day/ | 1, 2장: 높이에 비례하는 그림자. 움직임은 사이트에서 본 것이 아니라 우리 제안 | 이름만 확인 |
| ul29 | Granola 새 얼굴 (Ragged Edge) | 2026-02-02 | https://raggededge.com/partnerships/granola | 6장의 이야기, 8에서 9로: 엉킨 낙서가 한 줄로 풀려 다음 장의 땅이 된다. 회사 표식은 그리지 않았다 | 설명만 봄 |
| ex24 | biome-illustrator 0.3.0 (Felipe Diaz) | 2026-11-25 | https://github.com/Fdiazg/biome-illustrator | 6, 9장: 누름에 따라 굵기가 변하고 끝이 삐치는 펜선 | 설명만 봄 |
| st14 | fluoro-riso (Yafira Martinez) | 2026-12-17 | https://www.fluoro.ink | 형광 잉크 한 색을 주인공으로 두는 생각과 시간을 칸으로 끊는 원리만. 망점과 어긋난 판은 쓰지 않았다 | 설명만 봄 |

‘설명만 봄’은 조사 자료에 정리된 설명을 읽었다는 뜻이다. 이 덱을 만들면서 원래 코드를 직접 열어 보지는 않았다. 카드에 함께 적힌 st13, np14, ex23(망점과 어긋난 판), co28, co20, np9는 쓰지 않았다.

## 사실과 출처 (2026-12-27 기준)

- 1장 원문 “AI should help you think better. It should not be thinking for you.”: Granola 시리즈 A 글, 2024-10-23, https://www.granola.ai/blog/series-a (검색 발췌로 확인, 번역은 우리가)
- 2장 1~2%: 회의 중 도구에 줄 수 있는 주의력. 측정값이 아니라 창업자가 잡은 기준. First of Kind 팟캐스트, https://podcasts.apple.com/cl/podcast/first-of-kind/id1818890725 . 시간표는 예시로 지어낸 것
- 3장 버린 시안 ① 실시간 메모: 위 팟캐스트. ② Tab 완성: The Cognitive Revolution, 2026-04-08, https://www.cognitiverevolution.ai/calm-ai-for-crazy-days-inside-granola-s-design-philosophy-with-co-founder-sam-stephenson/ . 시안 그림은 우리가 상상한 것
- 4장 사람은 거칠게 쓰고 끝난 뒤 AI가 채운다: Granola 안내 글, 2026, https://www.granola.ai/blog/how-to-use-ai-to-take-meeting-notes-a-step-by-step-guide-for-2026 . 메모와 채운 글은 예시로 지어낸 것
- 5장 난간 비유: 크리스 페드리걸, Every, 2026-07. 2차 요약본을 풀어 옮겼으므로 인용이 아니다. https://finance.biggo.com/podcast/7f59ac86c84b60fd
- 6장 손글씨 글꼴과 삐뚤한 로고: https://www.designweek.co.uk/ragged-edge-rejects-tech-slop-with-human-centric-granola-rebrand/ . 제시카 봉운의 말: Creative Boom, 2026-07-14, https://www.creativeboom.com/news/ragged-edge-rebrands-ai-notepad-granola-with-a-co-founders-handwriting-and-a-deliberately-imperfect-logo/
- 7장 2.5억 달러와 4,300만 달러: TechCrunch, 2025-05-14, https://techcrunch.com/2025/05/14/ai-note-taking-app-granola-raises-43m-at-250m-valuation-launches-collaborative-features . 15억 달러와 1억 2,500만 달러: TechCrunch, 2026-03-25, https://techcrunch.com/2026/03/25/granola-raises-125m-hits-1-5b-valuation-as-it-expands-from-meeting-notetaker-to-enterprise-ai-app/ . 모두 회사 발표. 17%와 8%는 우리 계산(43/250, 125/1500). “surprisingly unambitious”는 3장 ②와 같은 방송
- 8장 봇이 들어오지 않는 회의: https://www.granola.ai/ . 집단소송 Chamberlain v. Granola, 3:26-cv-07926, 2026-07-30: Barnes & Thornburg, 2026, https://btlaw.com/en/insights/alerts/2026/what-the-granola-class-action-means-for-companies-building-and-deploying-conversation-capture-tools . 대화를 기본 설정으로 AI 학습에 쓴다는 것도 같은 소송의 주장이다. 모두 원고의 주장이며, 2026-12-27까지 확인한 본안 판단은 없다. 회사의 답변은 확인하지 못해 싣지 않았다. 두 사람과 머릿속 말은 그 주장을 그림으로 옮긴 것
- 9장 물음과 다짐은 이 덱의 것이다.

## 글꼴과 라이브러리

- KOTRA 희망체(제목), 이롭게 바탕체(본문). 눈누에 실린 글꼴이며 쓰인 글자만 파일 안에 넣었다.
- 외부 라이브러리 없음. 종이, 셀로판, 낙서는 직접 쓴 WebGL2 코드로 그린다. 그림, 소리, 사진 파일은 쓰지 않았다.

## 고지

비공식 발표 자료. 각 회사·기관과 관계없음. 사실은 2026-12-27 기준, 표기된 출처를 따름.
