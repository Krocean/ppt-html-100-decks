# 092. 지금 당신 나이에, 엄마는 무엇을 하고 있었을까

**돌잔치·환갑 이야기** · J. 생활·행사·취미 · 3장 · [전체 목록으로](../../README.md)

![돌잔치·환갑 이야기 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [092-mother-at-your-age.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/092-mother-at-your-age.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [092-mother-at-your-age_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/092-mother-at-your-age_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [092-mother-at-your-age.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/092-mother-at-your-age.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=092-mother-at-your-age) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 칠순 잔치의 사회를 맡은 맏딸
- **청중**: 아홉 살 손주부터 여든의 이모까지, 식당 별실에 모인 가족과 친지 40명
- **목표**: 밥 먹느라 아무도 안 보는 사진 영상 대신, 모인 사람이 저마다 어머니의 일흔 해에 한마디씩 얹게 한다
- **주제**: 1956년생 어머니의 칠순 잔치. 하객의 나이를 물어 '그 나이의 어머니'를 찾아가는 일흔 해

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 사회를 보는 딸이 하객 한 사람에게 나이를 묻고 그 숫자를 일흔 칸의 연표에 놓으면, 화면이 어머니가 꼭 그 나이였던 해로 가서 그해의 사진과 그때 어머니가 하던 일이 뜬다. 아홉 살 손주는 아홉 살의 할머니를, 마흔넷의 사위는 마흔넷의 장모를 마주 보고, 그 시절을 아는 친척이 말을 보탠다.

**정지 슬라이드였다면** 사진을 시간순으로 넘기는 영상은 누구의 것도 아니어서 다들 밥을 먹는다. 물어본 사람의 나이로 건너뛸 수 없고, 일흔 장을 차례로 다 넘겨야 한다.

**왜 발표 자리여야 하나** 숫자가 그 자리에 앉은 사람에게서 나온다. 누가 손을 드느냐에 따라 순서가 매번 다른 잔치가 된다. 물은 사람의 이름표가 그 해에 꽂히고 친척이 보탠 한마디가 적혀, 잔치가 끝나면 파일이 가족의 기록으로 남는다.

## 구성

1. 초대
2. 일흔 해
3. 일흔

## 쓰인 기능

`PH.keep(이름표가 꽂힌 해, 보탠 말)` · `PH.kept` · `연필(보탠 말 적기)` · `data-zoom(사진 크게)`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 일흔 칸의 연표에서 한 해를 고르면 화면 전체가 그해의 모습이 된다. 고르는 값이 하객 한 사람의 나이라는 점이 H02 다.
- **순서**: 처음부터 끝까지 어머니 한 사람에게 하는 말이다. 마지막 장은 일흔의 어머니에게 직접 묻는다.
- **말투**: 해마다 붙는 글은 인물 기사처럼 장면으로 쓴다: '서른둘. 둘째를 업고 새벽 시장에 나갔다.' 축사의 인사말보다 그해의 한 장면이 사람을 멈추게 한다.
- **디자인**: 사진 모서리 꽂이, 손으로 쓴 연도, 빛바랜 종이. 집마다 있는 그 앨범의 모습이어야 한다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/092-mother-at-your-age 의 구성과 결정적 장면을 참고해서,
내 주제로 돌잔치·환갑 이야기 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
