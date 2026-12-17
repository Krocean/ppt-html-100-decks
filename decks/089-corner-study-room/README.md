# 089. 지금 약정으로는 8월 31일에 문을 닫습니다

**비영리 후원 제안** · I. 공공·전문직 · 5장 · [전체 목록으로](../../README.md)

![비영리 후원 제안 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [089-corner-study-room.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/089-corner-study-room.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [089-corner-study-room_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/089-corner-study-room_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [089-corner-study-room.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/089-corner-study-room.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=089-corner-study-room) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 동네 방과후 공부방 '모퉁이 공부방'의 운영 간사(후원의 밤 사회를 겸한다)
- **청중**: 후원의 밤에 온 지역 상인, 졸업생, 이웃 60여 명(열두 테이블)
- **목표**: 보조금이 끊겨 9월부터 비는 넉 달의 운영비를 그날 밤 약정으로 채운다
- **주제**: 지금 들어온 돈으로는 8월 31일까지만 문을 열 수 있는 방과후 공부방이, 후원의 밤에 테이블마다 약정을 받아 한 해 달력의 남은 넉 달을 채우는 자리

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 테이블에서 약정 카드가 올라올 때마다 사회자가 테이블 번호와 금액을 넣으면, 8월에서 멈춰 있던 열두 달 달력의 9월 칸이 색종이로 조금씩 채워지다 한 달이 다 차는 순간 그 달의 공부방 창에 불이 켜지고, 청중이 박수를 치며 다음 달 칸을 바라본다.

**정지 슬라이드였다면** '목표액 2,560만 원'이라는 숫자와 계좌 번호가 남는다. 내 약정이 들어가는 순간 달력이 움직이는 것, 옆 테이블의 약정으로 10월이 채워지는 것, 12월까지 두 칸 남았을 때의 공기가 없다.

**왜 발표 자리여야 하나** 한 방에 모인 사람들이 같은 달력을 같이 채운다. 금액은 그 자리에서 나오고, 사회자가 테이블을 불러 박수를 받게 하며, 테이블별 약정이 파일에 남아 다음 날 감사 편지와 내년 후원의 밤의 첫 장이 된다. 혼자 보는 후원 페이지의 금액 단추로는 생기지 않는 일이다.

## 구성

1. 오후 4시의 공부방
2. 한 달 운영비 640만 원
3. 올해의 달력 — 약정 채우기
4. 달이 채워지면 돌아오는 것
5. 오늘 밤의 약정 기록

## 쓰인 기능

`PH.keep` · `PH.kept` · `ph-frag` · `pptshow`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 테이블별 약정이 파일에 남아 다음에 열어도 달력이 채워져 있다(H03). 달을 채워 가는 판이 방 전체에서 벌어진다(H13).
- **순서**: 문제(8월에 닫는다), 해법(한 달 640만 원), 증거(지난 한 해), 요청(넉 달)의 순서다.
- **말투**: 후원의 밤 사회자의 말이다. 테이블을 부르고, 박수를 청하고, 다음 달로 넘긴다.
- **디자인**: 아이들이 색종이로 오려 붙인 달력처럼 만든다. 실제 아이 사진을 쓸 수 없는 지어낸 사례에서 사진 없이 따뜻함을 내는 길이다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/089-corner-study-room 의 구성과 결정적 장면을 참고해서,
내 주제로 비영리 후원 제안 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
