# 050. 세 문제를 풀어야 가입 신청서가 나와요

**동아리 신입 모집 설명회** · E. 대학·대학원 · 3장 · [전체 목록으로](../../README.md)

![동아리 신입 모집 설명회 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [050-club-escape-room.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/050-club-escape-room.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [050-club-escape-room_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/050-club-escape-room_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [050-club-escape-room.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/050-club-escape-room.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=050-club-escape-room) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 방탈출 제작 동아리의 회장과 부원 2명
- **청중**: 개강 첫 주 동아리 설명회에 온 신입생 50명
- **목표**: 설명회가 끝나기 전에 가입 신청 30명. 활동을 말로 소개하지 않고 한 판 시켜 본다
- **주제**: 지어낸 동아리 '자물쇠'(방탈출 테마를 직접 만드는 동아리)의 3월 모집 설명회. 문제 셋을 풀어야 가입 방법이 나온다

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 신입생들이 외친 답을 발표자가 화면의 번호 자물쇠에 돌려 넣으면, 맞는 순간 잠겨 있던 칸이 열리며 동아리 소개 한 토막이 나오고, 세 번째 자물쇠가 열리면 가입 신청 방법과 그날 걸린 시간이 기록으로 뜬다.

**정지 슬라이드였다면** 활동 사진과 연혁을 늘어놓는 설명회는 어느 동아리나 같다. 이 동아리가 무엇을 하는지 겪게 할 수 없고, 답을 맞히는 순간의 환호가 없다.

**왜 발표 자리여야 하나** 한 방의 신입생들이 같이 푼다. 답이 그 자리에서 나온다. 그 회차의 탈출 시간이 파일에 남아 다음 날 2회차 설명회와 겨룬다.

## 구성

1. 규칙과 연습 자물쇠
2. 자물쇠 셋
3. 탈출과 가입 신청

## 쓰인 기능

`PH.timer` · `PH.keep` · `누르는 번호 다이얼` · `pptHtml.next` · `pptHtml.keepKeys`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 청중이 함께 푸는 판이 벌어진다. 보조 H03 은 회차별 탈출 시간이 파일에 남기 때문이다.
- **순서**: 규칙 → 판 → 점수(걸린 시간) → 결승(탈출과 가입). 설명회 전체가 한 판이다.
- **말투**: 한두 살 위 선배가 신입생 또래에게 하는 해요체다. '이 문제, 저희가 지난 학기에 만든 거예요'처럼 만든 사람의 1인칭으로 규칙을 알리고 힌트를 준다. 진행자 흉내보다 동아리 사람의 말이 가입으로 이어진다.
- **디자인**: 퍼즐과 자물쇠는 픽셀 그림의 옛 모험 게임이 가장 잘 어울린다. 신입생이 보자마자 '게임이구나' 하고 안다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/050-club-escape-room 의 구성과 결정적 장면을 참고해서,
내 주제로 동아리 신입 모집 설명회 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
