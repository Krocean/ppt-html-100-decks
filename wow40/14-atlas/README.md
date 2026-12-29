# 14 atlas · 98퍼센트, 그리고 20분에 한 번

공중제비로 알려진 로봇 아틀라스가 공장 일을 시험받은 이야기. 움직임이 사라지지 않고 1/64초마다 몸 하나씩을 남기는 연속사진의 세계에서, "98% 완료"와 "20분에 한 번 사람 도움" 사이의 거리를 본다. 아홉 장은 긴 필름 하나이고, 거꾸로 넘기면 필름이 되감긴다.

화면 속 로봇과 사람은 모두 이 덱을 위해 코드로 만든 것이다. 실제 제품의 생김새나 로고가 아니다.

## 조작
넘김: 방향키, 스페이스, 클릭 리모컨(PowerPoint 기본). 웹판에서 R은 다시 보기, F는 전체 화면.

| 장 | 만질 것 |
|---|---|
| 1 | 왼쪽으로 끌면 도약의 시간이 되감기고 98%도 함께 뒤로 돈다 |
| 2 | 경계를 끌면 연필 세계와 콘크리트 세계의 몫이 바뀐다 |
| 3 | 원판을 돌린다. 내가 돌린 각도가 0도부터 세어지고, 360도를 넘기면 비어 있던 자리에 분필색 팔이 들어차 고리가 닫힌다 |
| 4 | 위아래로 끌면 원판 추가 1~5장(10~50kg)으로 바뀌고, 계속/순간 표시가 따라 바뀐다 |
| 5 | 좌우로 끌면 연습이 흩어지거나 한 줄로 모인다. 주황색 한 대가 다음 장 "지금 속도" 줄의 맨 앞이 된다 |
| 6 | 눈금을 끌면 근무 시간이 바뀌고 두 줄의 거리와 도움 횟수가 함께 변한다 |
| 7 | 포인터를 옮기면 빛의 방향이 바뀐다 |
| 8 | 좌우로 끌면 로봇이 2026에서 2030까지 걷는다. 가리키는 해에는 분필 밑줄이 생긴다. 주황은 이미 있었던 2026에만 쓴다 |
| 9 | 좌우로 끌면 로봇과 사람 가운데 손을 뻗는 쪽이 바뀐다 |

## 그림의 비율
- 6장: 두 줄은 같은 시각에 찍은 같은 수의 겹이고, 겹 사이의 거리가 2 대 1이다(필요한 속도 대 지금 속도). 24번은 8시간에 "20분에 1번"을 곱한 우리 계산이다.
- 4장: 원판 한 장이 10kg이다. 벽의 키 눈금은 로봇 그림과 같은 축척이다.
- 8장: 발자국 사이의 거리는 해의 간격(1, 1, 2년)과 같다. 2026년 자국만 이미 있었던 일이고 나머지는 계획이다. 로봇의 그림자가 2030 앞에서 멈추는 것은 그림일 뿐 값이 아니다.
- 5장: 로봇 수는 실제 대수가 아니다. 한 대(주황)의 연습을 늘어놓은 그림이다.
- 3장: 팔의 겹 수는 자유도와 같은 56이다. 각도는 보는 사람이 돌린 값이지 제품 시험값이 아니다. 고리가 닫힐 때 채우는 분필색 팔은 이 56에 넣지 않는다.

## 레퍼런스
움직임과 원리만 참고했고 코드는 옮기지 않았다. "확인 정도"는 자료 조사 단계에서 어디까지 보았는지를 적은 것이다.

| 번호 | 이름 | 날짜 | 주소 | 쓴 곳 | 확인 정도 |
|---|---|---|---|---|---|
| aw20 | Continuance | 2026-12-08 | https://www.awwwards.com/websites/sites_of_the_day/ | 1장: 시간축으로 이어진 몸 | 이름만 확인 |
| fw19 | scroll-canvas | 2026-12-13 | https://www.npmjs.com/package/@plusguard/scroll-canvas | 1~2장: 성긴 달리기에서 촘촘한 도약으로 | 코드를 읽음 |
| mo32 | seek2mp4 | 2026-12-25 | https://github.com/TongDucThanhNam/seek2mp4 | 전체: 모든 장면이 시각만의 함수 | 코드를 읽음 |
| ui16 | SwayKit · Zoetrope | 2026-12-26 | https://swaykit.vercel.app/components/zoetrope/ | 1장, 3장: 손으로 돌리는 시간 | 코드를 읽음 |
| aw21 | premotio | 2026-12-07 | https://www.awwwards.com/websites/sites_of_the_day/ | 착지와 추 들기의 웅크림 | 이름만 확인 |
| gh31 | sprite-stack-animation | 2026-11-21 | https://github.com/loktar00/sprite-stack-animation | 2, 6, 8장: 이동 거리에 맞물린 걸음과 두 뼈 다리 | 설명만 봄 |
| np13 | dogpack | 2026-12-11 | https://github.com/dpfens/dogpack | 2장: 연필 윤곽 | 코드를 읽음 |
| st18 | 80s hits: Take On Me | 날짜 미확인 | https://www.shadertoy.com/view/fXc3RB | 2장: 연필 세계와 색 세계의 흔들리는 경계 | 코드를 읽음 |
| aw24 | Garcy Studio | 2026-12-04 | https://www.awwwards.com/websites/sites_of_the_day/ | 전체: 한 롤의 필름이라는 생각 | 이름만 확인 |
| tj6 | three.js r188 LOD 크로스페이드 | 2026-12-21 | https://www.npmjs.com/package/three | 겹을 반투명 없이 나누는 디더 | 코드를 읽음 |
| co6 | 3D Chess Game with Animated Characters | 2026-12-16 | https://tympanus.net/codrops/2026/12/16/3d-chess-game-threejs-webgpu/ | 5~6장: 줄에서 걸어 나오는 몸 | 설명만 봄 |
| ex15 | @driftengine/animator | 2026-12-25 | https://github.com/drftrun/driftengine | 자세 키와 발 고정 점검 | 코드를 읽음 |
| ex16 | @hackbuild/gait | 2026-12-06 | https://hackbuild.github.io/hackbuild-motion/gait/ | 6장: 걸음 위상, 발의 5차 곡선 | 코드를 읽음 |

## 사실 출처
- 98%, 20분에 1번, 2027년 준비: Boston Dynamics, Actions and Agents for Long-Horizon Work, 2026-12 https://bostondynamics.com/blog/actions-and-agents-for-long-horizon-work/
- 절반의 속도, 부품 하나 약 1~2분: The Robot Report, 2026-12 무렵 https://www.therobotreport.com/boston-dynamics-targets-2x-speed-improvement-after-atlas-pilot/
- 56 자유도, 90kg, 1.9m, 50kg/30kg, 약 4시간, -20~40°C: Boston Dynamics 제품 페이지, 2026-01 https://bostondynamics.com/products/atlas/
- 전선을 없앤 관절: Boston Dynamics https://bostondynamics.com/blog/training-a-humanoid-robot-for-hard-work/
- 유압에서 전기로: Boston Dynamics https://bostondynamics.com/blog/atlas-evolution-from-research-robot-to-industrial-humanoid/
- 양산형 공개: Boston Dynamics, 2026-01-05 https://bostondynamics.com/blog/boston-dynamics-unveils-new-atlas-robot-to-revolutionize-industry/
- 훈련소(RMAC) 개소: Boston Dynamics, 2026-09-21 https://bostondynamics.com/news/boston-dynamics-opens-robotics-metaplant-application-center-to-train-humanoid-robots-for-manufacturing-tasks/
- 공장 데이터가 돌아가 훈련에 쓰임: 현대차그룹 https://www.hyundaimotorgroup.com/en/story/CONT0000000000196736
- 2028, 2030 계획: 현대차그룹, 2026-01-05 https://www.hyundaimotorgroup.com/en/news/hyundai-motor-group-announces-ai-robotics-strategy--to-lead-human-centered-robotics-era-at-ces-2026
- 연 3만 대 생산 능력 목표: 현대차, 2026-01-05 https://www.hyundai.com/worldwide/en/newsroom/detail/0000001109
- 노조의 말: 아시아경제, 2026-01-22 https://view.asiae.co.kr/article/2026012217493050816
- 회사의 말(장재훈 현대차그룹 부회장, CES 2026 기자간담회, 2026-01-05): 따옴표가 달린 보도 문장으로 2026-12-27에 다시 확인했다. 한국경제, 2026-01-22 https://www.hankyung.com/article/202601226925i , 이투데이 https://www.etoday.co.kr/news/view/2548808
- 회사가 새 기술의 진행 상황을 투명하게 나누기로 함: Korea Times, 2026-08-25(아래 주소), goodcarbadcar(아래 주소)
- 파업과 잠정합의: Korea Times, 2026-08-25 https://www.koreatimes.co.kr/business/20260825/hyundai-motor-labor-union-tentatively-reach-wage-deal , 전면파업 https://www.goodcarbadcar.net/hyundai-union-strike-automation-bargaining-object/

## 글꼴과 라이브러리
기계체(kimm-bold), 스포카 한 산스 네오, Special Gothic Expanded One. three.js 0.188.

비공식 발표 자료. 각 회사·기관과 관계없음. 사실은 2026-12-27 기준, 표기된 출처를 따름.
