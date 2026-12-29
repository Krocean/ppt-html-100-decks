# 오늘도 700만 곡이 태어났다

AI 음악 서비스 Suno(수노)를 아홉 장으로 이야기하는 PowerPoint 슬라이드쇼용 HTML 덱이다. 다섯 줄이 처음부터 끝까지 나온다. 줄은 리본, 레일, 사람을 꿴 끈, 차단기, 건반으로 이어지는 줄기가 되었다가 마지막에 한 줄로 꼬인다. 만든 결과를 가질 것인지, 만드는 시간을 가질 것인지를 묻고 끝난다.

- `Suno_7M_Songs.pptm`: PowerPoint 발표 파일 (Windows와 Mac이 같은 파일)
- `index.html`: 웹 미리보기

## 조작

앞뒤 넘김은 PowerPoint와 같다. 넘기는 동안에도 그림이 끊기지 않는다.

| 장 | 큰 말 | 만질 것 |
|---|---|---|
| 1 | 오늘도 700만 곡이 태어났다 | 포인터로 리본을 스치면 그 자리부터 떨림이 퍼진다 |
| 2 | 모두가 음악을 만든다 | 사람 말 위로 포인터를 옮기면 떠오른다 |
| 3 | 18개월 만에 열 배 | 손잡이를 끌면 레일 옆모습에서 맨 앞자리로 옮겨 앉는다 |
| 4 | 그 한 문장 | 줄을 스치면 글자가 앉은 줄이 떨리고, 가까운 글자가 비킨다 |
| 5 | 결과를 가질까, 과정을 가질까 | 빨간 공을 끌면 두 띠의 폭과 글자 크기가 바뀐다 |
| 6 | 셋은 문을 열었고, 둘은 법정에 있다 | 날짜 손잡이(2025-10, 2025-11, 2026-08, 2026-09)를 끌면 막대가 계약한 순서대로 열린다. 그 날짜에 아직 없던 계약, 판결, 두 번째 소송은 보이지 않는다 |
| 7 | 도구가 악기를 닮아 간다 | 건반을 누르면 이어진 줄기가 떨린다. 소리는 꺼진 채 시작하고 `소리 켜기`로 켠다 |
| 8 | 올라온 곡은 절반이 AI, 재생은 많아야 백에 셋 | 1월, 4월, 7월 단추로 비 속 분홍 글자의 수가 바뀐다 |
| 9 | 당신에게 노래란 무엇인가 | 글자를 누르면 다시 떨어져 줄을 울린다 |

그림의 수는 실제 비율이다. 1장 구슬 7만 알은 하나가 100곡, 3장 공 하나는 1,000만 명, 6장 구슬 602개는 하나가 100곡, 8장 글자는 100개 중 39, 44, 50개, 줄에 꿴 구슬은 200알 중 진한 분홍 2알이 1%, 옅은 분홍 4알까지 더하면 3%다. 5장의 글자 크기는 측정값이 아니고, 3장에서 레일을 오르는 사람 말은 수를 뜻하지 않는다.

## 레퍼런스

그림과 코드는 모두 새로 만들었다. 아래에서는 생각과 움직임의 원리만 가져왔다.

| 번호 | 이름 | 날짜 | 주소 | 어디에 무엇으로 | 확인 |
|---|---|---|---|---|---|
| tj29 | Tumbletone (clayhill) | 2026-12-05 | https://clayhill.github.io/tumbletone/ | 1장 오프닝과 3장: 레일을 타고 가는 시점, 레일의 앞쪽을 보는 카메라 | 설명만 봄 |
| fw18 | scroll-shape shapes.band (omisilli, 원안 Codrops) | 2026-12-13 | https://www.npmjs.com/package/@plusguard/scroll-shape | 1장과 5장: 맞물려 함께 출렁이는 띠 더미 | 코드를 읽음 |
| fw16 | scroll-shape revealEdge (omisilli) | 2026-12-13 | https://www.npmjs.com/package/@plusguard/scroll-shape | 모든 넘김: 가운데가 휘었다가 펴지며 지나가는 새 바탕색 | 코드를 읽음 |
| gh17 | openpiano (qiao) | 2026-12-15 | https://github.com/qiao/openpiano | 7장: 스스로 눌리는 건반 | 설명만 봄 |
| ex21 | jinglescript 1.9.0 (receptron) | 2026-12-16 | https://receptron.github.io/jinglescript/ | 1장 오프닝과 9장: 닿는 시각을 먼저 정하고 거꾸로 떨어뜨리는 글자 | 코드를 읽음 |
| ex22 | @audio/synth-modal 0.2.3 (Dmitry Iv.) | 2026-11-23 | https://www.npmjs.com/package/@audio/synth-modal | 1장, 7장, 9장: 맞은 자리가 정하는 줄의 떨림, 7장 건반 소리 | 코드를 읽음 |

## 사실과 출처

2026-12-27 기준이다.

| 내용 | 날짜 | 출처 |
|---|---|---|
| 하루 약 700만 곡. Billboard가 입수한 투자 자료의 숫자를 옮긴 2차 자료 | 2025-11 | https://www.rareconnections.io/ai-music-statistics |
| “We imagine a future where music is a bigger, more valuable, and more meaningful part of people's lives than it even is today.” Mikey Shulman, Suno CEO | 2024-08-01 | https://suno.com/blog/future-of-music |
| 써 본 사람 1,000만 명(회사 발표) | 2024-05 | https://about.suno.com/blog/fundraising-announcement-may-2024 |
| 써 본 사람 약 1억 명(2차 출처) | 2025-11 | https://aiwiki.ai/wiki/ai_music_generation |
| “I think the majority of people don't enjoy the majority of time they spend making music.” Mikey Shulman, 20VC 팟캐스트 | 2025-01 | https://mixmag.net/read/ceo-suno-ai-app-music-critisced-interview-tech |
| “I really wish I had chosen different words.” Mikey Shulman | 2026-03-13 | https://www.digitalmusicnews.com/2026/03/13/suno-ceo-backtracks-making-music-remarks/ |
| “Creating music is hard because it takes skill. It's also really fun.” 널리 공유된 반박. 말한 이의 이름은 확인하지 못했다 | 2025-01 | https://dailydot.com/news/mikey-shulman-suno/ |
| 워너뮤직이 소송을 끝내고 라이선스 계약 | 2025-11 | https://www.musicbusinessworldwide.com/suno-v6-ai-music-models-launch-in-partnership-with-wmg-bmg-and-believe/ |
| BMG 계약, Believe 계약 | 2026-08-12, 2026-09-08 | https://aimusicdaily.com/suno-v6 |
| 유니버설뮤직과 소니뮤직이 함께 보스턴 연방법원에 낸 두 번째 소송. 60,202곡은 원고 주장. 2024년에 낸 첫 소송도 진행 중 | 2026-09-18 | https://www.digitalmusicnews.com/2026/09/18/universal-music-suno-lawsuit-second/ , https://thenextweb.com/news/universal-sony-second-lawsuit-suno-60202-recordings |
| “These claims remain fundamentally flawed on both the facts and the law” Suno 대변인의 반박 | 2026-09 | https://www.hollywoodreporter.com/music/music-industry-news/umg-sony-music-file-second-lawsuit-against-suno-1236705369/ |
| 뮌헨 법원이 GEMA 사건에서 침해 인정. 항소 중 | 2026-07-31 (기사 2026-11-03) | https://www.lawtimes.co.kr/news/articleViewAmp.html?idxno=228821 |
| Suno Studio 공개 | 2025-09-25 | https://suno.com/blog/suno-studio |
| Studio 2.0. MIDI와 내장 신시사이저 | 2026-08-13 | https://suno.com/release-notes/studio-2 |
| Deezer 하루 업로드 중 완전 AI 곡 39%, 44%, 50% 이상. Suno만의 숫자가 아니다 | 2026-01, 04, 07 | https://techcrunch.com/2026/07/21/music-streamer-deezer-says-more-than-50-of-daily-uploads-are-ai-generated/ |
| 완전 AI 곡이 하루 업로드의 절반을 넘은 것은 6월 최고치. 재생은 전체의 1~3%, AI 곡 재생의 최대 70%는 조작된 재생(Deezer 발표) | 2026-07 | https://thenextweb.com/news/deezer-half-uploads-ai-generated-streaming-fraud , https://www.digitalmusicnews.com/2026/07/21/deezer-ai-detection-new-uploads/ |

한국어 인용문은 우리가 옮긴 것이다. 3장의 두 점 사이에는 공개된 기록이 없어 곧은 선으로 이었다. 1장 첫머리와 7장의 “비 오는 밤의 느린 노래”는 우리가 지은 예문이다.

## 글꼴과 라이브러리

- 글꼴: Bagel Fat One, 카페24 써라운드 에어, Boldonse. 쓰는 글자만 담았다.
- three.js 0.188. 띠, 부푼 글자, 구슬, 빛은 직접 쓴 셰이더로 그린다.

## 고지

비공식 발표 자료. 각 회사·기관과 관계없음. 사실은 2026-12-27 기준, 표기된 출처를 따름.
