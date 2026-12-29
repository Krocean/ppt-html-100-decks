# 두 사람의 손이 모두 핸들 위에 있다 (Thinking Machines Lab)

회로판 16장에 불빛이 64×64개씩, 모두 65,536개. 이 불빛의 켜짐과 꺼짐만으로 아홉 장을 끝까지 그린 덱이다. 판이 두 무더기로 겹치면 두 사람이 탄 2인용 자전거가 되고, 한 무더기로 겹치면 정육면체가 되고, 늘어서면 시간의 벽, 누우면 바다, 서면 탑이 된다. 붉은 불은 기계, 호박색 불은 사람이다.

- `Thinking_Machines.pptm`: PowerPoint 발표 파일 (Windows와 Mac이 같은 파일)
- `index.html` : 브라우저에서 보는 웹판 (화살표로 넘김, F 전체 화면, R 다시 보기)

## 만질 것
| 장 | 조작 | 변하는 것 |
|---|---|---|
| 1 | 자전거 바퀴를 끌어 돌린다 | 체인으로 이어진 다른 바퀴와 페달, 두 사람의 다리도 함께 움직이고 자전거가 언덕에서 조금 움직인다. 놓으면 관성으로 돌다가 제 빠르기로 돌아온다 |
| 2 | 호박색 불을 오른쪽으로 끈다 | 사람이 기계 안에 들어가면 회전이 느려지고 불빛이 안쪽부터 호박색으로 물들며, 설명 글도 바뀐다 (우리 비유) |
| 3 | 벽을 끌어 끼어드는 때를 옮긴다 | 번갈아 말하기의 기다림은 늘고 줄지만 겹쳐 말하기는 0.4초 그대로다 |
| 4 | 화면을 꾹 누른다 | 움직임이 멈추면 붉은 글자가 잡음 속으로 사라지고 호박색 한 줄만 남는다 |
| 5 | 누른다 | Inkling(975개 가운데 41개)과 Inkling 2 Small(594개 가운데 17개)이 바뀐다 |
| 6 | 위아래로 끈다, 바다를 누른다 | 손자국의 깊이와 비용 숫자(100~15)가 함께 변한다. 누른 곳에 물결이 인다 |
| 7 | 좌우로 끈다 | 왼쪽은 모두 같은 붉은 무늬, 오른쪽은 저마다 다른 규칙으로 자란 호박색 무늬 16가지 |
| 8 | 떠난 네 사람의 줄에 손을 댄다 | 멀어지던 불빛이 잠깐 제자리로 가까이 왔다가 다시 멀어진다 |
| 9 | 원하는 박자로 누른다 | 호박색 불이 그 박자로 뛰고, 붉은 불이 어긋났다가 따라온다 |

## 레퍼런스 (움직임과 원리만 참고, 코드는 새로 씀)
| 번호 | 이름 | 날짜 | 주소 | 어디에 | 확인 |
|---|---|---|---|---|---|
| lp16 | Partenza 플립닷 보드 | 2026-12-13 | https://github.com/AkshitTiwarii/partenza | 모든 넘김: 열마다 차례로 뒤집히는 불빛과 글자 | 코드를 읽음 |
| im27 | LUMORA 64³ 입체 디스플레이 | 2026-11-30 | https://github.com/Jake-Ranch/LUMORA | 1·2·9장: 겹친 판 속에 떠 있는 입체 자전거와 정육면체 | 설명만 봄 |
| ul6 | Flair, Hidden in motion | 2026-12-27 | https://www.npmjs.com/package/@pixerate/flair | 4장: 움직일 때만 보이는 글자 | 코드를 읽음 |
| aw3 | Oui Will | 2026-12-25 | https://www.awwwards.com/websites/sites_of_the_day/ | 넘김: 가운데서부터 늦어지는 순서 | 이름만 확인 |
| co15 | Stardust Page Transitions | 2026-12-02 | https://github.com/Eng-Muhamad-Hasan/stardust-page-transitions | 넘김: 칸마다 다른 순서값 | 설명만 봄 |
| np16 | liquid-metal-kit | 2026-12-24 | https://quantumkuba.github.io/liquid-metal-kit/ | 6장: 줄무늬로 비치는 액체 금속의 빛 | 코드를 읽음 |
| tj19 | ThreeJS Ferrofluid | 2026-12-03 | https://ferrofluid-three.sudarshantechlabs.com | 6장: 판에서 솟고 꺼지는 불빛의 높이 | 설명만 봄 |
| gh10 | gallium | 2026-11-29 | https://github.com/Sheikh566/gallium | 6장: 누르면 출렁이는 표면 | 설명만 봄 |
| st3 | Gyroid (Shader Core) | 2026-12-01 | https://www.npmjs.com/package/@shader-core/layers | 7장: 미로처럼 자라는 무늬 | 코드를 읽음 |
| ex9 | @lumaform/orb led-box | 2026-12-13 | https://orb.lumaform.xyz | 1장 오프닝: 덩어리 물결이 지나가면 켜지는 칸 | 코드를 읽음 |
| ex10 | Sync (Ruxton & Turner) | 날짜 미확인 | https://www.camilleturner.com/sync | 1장 오프닝, 9장: 제각각이던 박자가 맞는 순간 | 설명만 봄 |

## 사실 출처
- 2인용 자전거 비유: TechCrunch, 2026-06-04, https://techcrunch.com/2026/06/04/mira-murati-steps-back-into-the-spotlight-carefully/ (보도로 옮겨진 말)
- 구경꾼, 생태계, “shaped by human knowledge…”: The Future Worth Building Is Human, 2026-07-10, https://thinkingmachines.ai/blog/the-future-worth-building-is-human/
- 0.40초: The AI Insider, 2026-05-12, https://theaiinsider.tech/2026/05/12/mira-muratis-thinking-machines-lab-unveils-full-duplex-ai-that-responds-in-0-4-seconds/ (회사 발표)
- 200밀리초 마이크로 턴: https://arxiv.org/pdf/2606.14777
- Inkling 발표문: 2026-07-15, https://thinkingmachines.ai/news/introducing-inkling/
- 9,750억 중 410억: Artificial Analysis, 2026-07, https://artificialanalysis.ai/articles/thinking-machines-has-released-inkling-the-new-leading-u-s-open-weights-model (회사 발표)
- 5,940억 중 170억: 2026-11-05, https://thinkingmachines.ai/tinker/ (회사 발표)
- Bridgewater 15%: One Year of Tinker, 2026-10, https://thinkingmachines.ai/news/one-year-of-tinker/ (회사·고객 발표)
- 떠난 사람들과 새 CTO(2025-10, 2026-01): Storyboard18, 2026-01, https://www.storyboard18.com/brand-makers/mira-muratis-thinking-machines-loses-co-founders-as-senior-leaders-return-to-openai-87666.htm
- 120억 달러: TechCrunch, 2025-07-15, https://techcrunch.com/2025/07/15/mira-muratis-thinking-machines-lab-is-worth-12b-in-seed-round/
- 500억·400억 달러 협상: The Next Web, 2026, https://thenextweb.com/news/thinking-machines-lab-6bn-round-nvidia-accel (보도, 확정 아님)

3장의 대화, 2장의 회전, 6장의 손바닥 높이(중간값)는 우리가 만든 비유와 예시다.

## 글꼴과 라이브러리
Galmuri9(OFL), IBM Plex Sans KR(OFL), Doto(OFL), three.js 0.188(MIT).

비공식 발표 자료. 각 회사·기관과 관계없음. 사실은 2026-12-27 기준, 표기된 출처를 따름.
