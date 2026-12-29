# 09 SSI · 하나.

안전한 초지능 하나만 만들겠다고 선언하고 아직 아무것도 내놓지 않은 연구소, Safe Superintelligence Inc.를 흰 바닥과 검은 구슬 하나로 이야기하는 9장짜리 덱이다.
모든 글자와 그래프는 우유 같은 바닥의 높낮이이고, 보이는 것은 그 그림자뿐이다. 주홍 점은 덱 전체에서 한 번, 8장의 목표점으로만 나온다. 마지막 장의 그림자는 첫 장 0초의 그림자와 같은 자리로 모인다.

- 파일: `SSI_One.pptm`(Windows와 Mac 공용), `index.html`(웹판)
- 넘김: 방향키나 클릭기. 웹판은 `f` 전체 화면, `r` 다시 보기.

## 장별로 만질 것

| 장 | 큰 말 | 만질 것 |
|---|---|---|
| 1 | 하나. 목표도 하나, 제품도 하나 | 바닥을 누르면 물결이 인다. 글자는 버티고, 잉크 글씨도 물결을 탄다. 포인터를 따라 해가 조금 돈다 |
| 2 | 이름이 곧 사업 계획서 전부다 | 포인터를 옆으로 옮기면 빛 셋이 돌고 그림자 셋이 따라 돈다 |
| 3 | 하지 않기로 한 것들 | 구덩이를 누르면 길이 그리로 휘고, 그려진 길의 길이가 실제로 계산되어 그때 나타난다 |
| 4 | 100배 키워도, 모든 게 달라지지는 않는다 | 구슬을 끌면 그 해까지 계단이 지어진다(한 칸 = 한 해). 아직 오지 않은 시대의 이름은 흐려진다 |
| 5 | 사람은 적게 보고도 안다 | 검은 점 셋을 끌면 세 점을 지나는 땅이 다시 이어진다. 점선 고리는 본 점 둘레만 맞히는 기계의 땅(우리 비유) |
| 6 | 믿음의 가격 | 시간 손잡이(2024-06~2025-04). 눈금 셋이 2024-09, 2025-03, 2025-04이고 기둥은 그 날짜에 완성된다 |
| 7 | 침묵을 깬 것은 제품이 아니었다 | 1배에서 10배 손잡이. 뿌리의 전체 길이가 실제로 그 배수만큼 자란다. 흰 부분이 처음 1 |
| 8 | 곧은 길이 휘는가 | 길은 곧게 시작한다. 손잡이로 관객이 휘면 길이 목표점을 비켜 간다 |
| 9 | 그 하나가 나오기 전에 어떻게 검증할까 | 바닥을 누르면 물결이 인다. 그림자는 20초쯤 모였다가 닿지 않고 물러난다 |

## 만든 법

지형 높이(1056×660, 값이 바뀔 때만 다시 구움) + 물결 → 기울기와 밉맵 → 그늘 지도(880×550) → 빛. 멈춘 장의 잔물결과 해는 1초에 15번만 다시 계산하고, 바닥 격자는 장면에 맞춰 여섯 가지 중 가장 가벼운 것을 쓴다. 첫 장만 더 고운 지도(높이 1440×900, 그늘 960×600)를 쓰고, 그늘 속은 흉내 내지 않고 계산한다: 자리마다 여덟 방향으로 하늘이 얼마나 보이는지와 해 받은 흰 벽이 되비추는 빛을 모아(400×250) 벽 밑은 어둡고 그림자 끝은 밝아진다. 표면의 고운 결도 첫 장에만 있다. 옆빛, 높이를 따라 걷는 부드러운 그림자(16~24걸음), 밉 단계 차이로 얻은 그늘, 얇은 마루로 새는 빛, 바닥과 글자가 비치는 검은 공, 6장의 기둥을 모두 셰이더로 직접 썼다. 글자는 거리장에서, 뿌리는 씨앗이 고정된 가지치기에서 나온다. 이미지 파일은 쓰지 않았다. 남의 코드는 옮기지 않았다.

## 레퍼런스 (움직임과 원리만 참고)

| 번호 | 이름 | 날짜 | 주소 | 쓴 곳 | 본 정도 |
|---|---|---|---|---|---|
| aw1 | Adam Perlis | 2026-12-27 | https://www.awwwards.com/websites/sites_of_the_day/ | 한 획이 끊기지 않고 다음 윤곽이 됨: 뿌리의 원뿌리가 8장의 길이 된다 | 이름만 확인 |
| aw10 | booleanSequence | 2026-12-18 | https://www.awwwards.com/websites/sites_of_the_day/ | 더하고 빼는 형태: 솟은 언덕이 기둥이 되고, 그림자 자리가 구덩이로 꺼진다(3, 5→6장) | 이름만 확인 |
| im26 | Scale of Everything | 2026-12-05 | https://github.com/CustomGPTer/scaleofeverything | 끊기지 않는 크기 변화: 화면을 삼킨 구슬이 마침표만 해지는 오프닝, 8→9장 | 설명만 봄 |
| ui15 | LightRipple | 2026-12-27 | https://eijil.github.io/theme-switch-light-ripple/ | 한 점에서 퍼지는 물결이 다음 지형을 남김(오프닝, 4→5장), 누르면 이는 물결 | 코드를 읽음 |
| lp33 | Brand.ai 생성형 심볼 | 2026-11-13 | https://designcompass.org/en/2026/11/13/brand-ai-generative-visual-identity-mouthwash-studio/ | 주변 값에 반응해 모양이 바뀌는 형태: 세 점에 반응하는 땅(5장) | 설명만 봄 |
| lp34 | Microsoft Copilot 새 아이콘 움직임 | 2026-10-06 | https://designcompass.org/en/2026/10/06/microsoft-copilot-brand-identity-collins/ | 끊기지 않는 한 줄: 구덩이로 휘는 길(3장) | 설명만 봄 |
| st23 | Korab Blur | 2026-12-05 | https://korab.design/ | 거리장에서 나온 무른 윤곽의 글자: 부풀어 오른 "하나"(1장) | 설명만 봄 |
| co22 | @alpacka/sticky 0.2.1 | 2026-11-16 | https://www.npmjs.com/package/@alpacka/sticky | 부딪히지 않고 자리에 앉는 카메라(모든 넘김) | 코드를 읽음 |
| tj8 | three.js r188 RayTracedRadiosity | 2026-12-21 | https://www.npmjs.com/package/three | 흰 방의 간접광: 그늘을 채우는 하늘빛과 구석의 그늘(모든 장) | 코드를 읽음 |
| ui10 | Marrowtide UI, Lantern Shutter | 2026-12-19 | https://brajesh31-dev.github.io/marrowtide-ui/ | 빛이 먼저 가려지고 다음 장면이 열림: 구슬이 렌즈를 덮는 순간(오프닝, 8→9장) | 코드를 읽음 |

"본 정도"는 레퍼런스 카드를 만든 조사 단계의 표시다. 이 덱을 만들면서 원본 주소를 다시 열지는 않았다.

## 사실 출처

- 창립 선언문: SSI, 2024-06-19, https://www.ssi.inc
- 창립 보도와 선언문 인용: TechCrunch, 2024-06-19, https://techcrunch.com/2024/06/19/ilya-sutskever-openais-former-chief-scientist-launches-new-ai-company
- 연구의 시대, 100배, 일반화, 계획이 바뀔 수 있는 이유: Dwarkesh Podcast, 2025-11, https://www.dwarkesh.com/p/ilya-sutskever-2
- 기업가치 320억 달러(보도): TechCrunch, 2025-04-12, https://techcrunch.com/2025/04/12/openai-co-founder-ilya-sutskevers-safe-superintelligence-reportedly-valued-at-32b
- 기업가치 50억, 300억 달러와 공동 창업자의 이동: Wikipedia, 2026-12 열람, https://en.wikipedia.org/wiki/Safe_Superintelligence_Inc.
- Nvidia 제휴, 약 10배 컴퓨팅(회사 발표): NVIDIA Newsroom, 2026-07-27, https://nvidianews.nvidia.com/news/ilya-sutskevers-safe-superintelligence-inc-and-nvidia-announce-long-term-strategic-partnership
- 공개한 모델·논문·API·데모 0: AIToolsReview, 2026-11, https://aitoolsreview.co.uk/insights/ilya-sutskever-superintelligence-model 와 Startup Fortune, https://startupfortune.com/ilya-sutskevers-ssi-has-raised-8-billion-and-shipped-nothing-at-all/
- 투자자 개빈 베이커가 말한 8월 첫 모델(회사는 확인하지 않음): AIToolsReview, 같은 글
- 상표 출원: Calcalist, 2026, https://www.calcalistech.com/ctechnews/article/j6x196lwk

계단의 높이, 구덩이와 그 이름, 세 점의 땅, 기계의 땅, 길의 휨은 우리가 만든 비유이며 측정값이 아니다. 기둥 높이(50:300:320)와 뿌리 길이(1:10)만 실제 비율이다. 원문의 우리말은 우리 번역이다.

## 글꼴과 라이브러리

Gothic A1 Thin, Regular, SemiBold (Google Fonts, SIL OFL) · three.js 0.188 (MIT)

비공식 발표 자료. 각 회사·기관과 관계없음. 사실은 2026-12-27 기준, 표기된 출처를 따름.
