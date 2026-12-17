# 067. 말하다 생각이 바뀌면 이름표를 옮깁니다

**독서 모임 발제** · G. 강의·교육·연수 · 6장 · [전체 목록으로](../../README.md)

![독서 모임 발제 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [067-bookclub-position-shift.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/067-bookclub-position-shift.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [067-bookclub-position-shift_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/067-bookclub-position-shift_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [067-bookclub-position-shift.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/067-bookclub-position-shift.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=067-bookclub-position-shift) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 지어낸 동네 책방 독서 모임의 이번 달 발제자, 회원인 간호사
- **청중**: 모임 회원 여덟 명, 책방 안쪽 방의 TV 앞, 월 1회 두 시간
- **목표**: 줄거리 확인으로 새지 않고 여덟 명 모두가 한 번은 자기 자리를 말하게 한다
- **주제**: 지어낸 장편소설 『겨울 정류장』(치매 어머니를 요양원에 모시고 다른 도시로 떠난 딸의 이야기)을 읽고 '떠난 것은 버린 것인가'를 두고 벌이는 토론. 토론 전과 후의 자리를 이름표로 남긴다

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 토론 도중 누가 '저 좀 옮겨 주세요' 하면 발제자가 그 사람의 이름표를 찬반 줄 위에서 끌어 옮기고, 처음 자리에서 지금 자리까지 자취가 남아 '누구의 어떤 말이 나를 옮겼나'가 다음 발언이 된다.

**정지 슬라이드였다면** 찬반은 처음에 한 번 손 들고 끝난다. 토론하며 생각이 움직인 것, 독서 모임에서 가장 값진 순간이 기록되지 않고 '좋은 얘기 많이 나눴다'로 흩어진다.

**왜 발표 자리여야 하나** 여덟 명이 한 화면을 보며 자기 자리를 말로 정하고, 발제자가 대신 옮긴다. 옮겨 달라는 말이 곧 발언 신청이다. 그달의 전후 자리가 파일에 남아 다음 달 발제자가 이어 쓰는 모임의 기록이 된다.

## 구성

1. 말하다 생각이 바뀌면 이름표를 옮깁니다
2. 새벽 다섯 시 사십 분, 딸이 시외버스 계단을 올랐습니다
3. 회원 일곱이 보낸 문장 여섯, 그중 하나는 두 사람이 같이 골랐습니다
4. 접힌 선에는 설 수 없습니다 — 토론 전 여덟 명의 자리
5. 옮겨 달라는 말이 곧 다음 발언입니다
6. 처음과 지금을 겹쳐 이달 호 기록으로 남깁니다

## 쓰인 기능

`PH.keep` · `끌기(pointer events)` · `ph-frag` · `펜`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 토론 전 자리와 지금 자리를 한 화면에 겹쳐 본다(H11). 그 자리가 파일에 남아 달마다 쌓인다(H03).
- **순서**: 논제 하나를 두고 두 편이 맞서고, 기준(인용문)을 놓고, 끝에 방이 판정한다.
- **말투**: 좋은 발제문은 요약이 아니라 장면으로 시작한다. 안 읽은 사람도 그 장면 안에 들어오게.
- **디자인**: 문예지와 서평지의 지면이다. 세리프 제목, 단 나눔, 지면 한가운데 크게 뽑아 올린 인용문. 회원들이 보낸 문장이 잡지의 뽑은 글처럼 한 쪽씩 놓이고, 찬반 줄은 펼친 두 쪽의 가운데 접힌 선을 사이에 둔다. 장면으로 시작하는 말투(V10)와 한 벌이다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/067-bookclub-position-shift 의 구성과 결정적 장면을 참고해서,
내 주제로 독서 모임 발제 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
