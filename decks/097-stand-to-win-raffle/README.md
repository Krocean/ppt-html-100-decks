# 097. 전원 기립. 끝까지 서 있는 한 분이 1등입니다

**송년회·시상식** · J. 생활·행사·취미 · 12장 · [전체 목록으로](../../README.md)

![송년회·시상식 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [097-stand-to-win-raffle.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/097-stand-to-win-raffle.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [097-stand-to-win-raffle_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/097-stand-to-win-raffle_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [097-stand-to-win-raffle.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/097-stand-to-win-raffle.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=097-stand-to-win-raffle) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 송년회 사회를 맡은 2년 차 막내 사원
- **청중**: 식당을 빌려 모인 직원 48명
- **목표**: 시상 다섯 개와 경품 추첨을 40분 안에 끝내고, 마지막 추첨까지 아무도 먼저 가지 않게 한다
- **주제**: 직원 48명인 지어낸 회사의 송년회. 뽑는 추첨이 아니라 끝까지 서 있는 사람이 받는 추첨

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 사회자가 '전원 기립'을 외치고 단추를 누를 때마다 전광판 가득한 48개의 이름 가운데 절반의 불이 꺼지고 그 사람들이 자리에 앉는다. 셋이 남으면 한 번에 한 명씩 꺼지고, 끝까지 서 있는 한 사람이 1등 경품을 받는다.

**정지 슬라이드였다면** 정지 슬라이드는 뽑지 못하니 화면에는 경품 사진만 떠 있고 추첨은 종이 상자에서 한다. 그러면 뽑힌 한 사람만 긴장하고 나머지는 구경한다. 먼저 집에 간 사람이 뽑히면 흐름이 끊기고, 같은 사람이 두 번 뽑힌다.

**왜 발표 자리여야 하나** 방 전체가 몸으로 참여한다. 사회자가 박자를 쥔다: 언제 누를지, 마지막 셋에서 얼마나 끌지. 그날 온 사람만 판에 올리고 앞에서 당첨된 사람은 다음 판에서 빠지며, 당첨 대장이 파일에 남아 다음 날 총무가 그대로 쓴다.

## 구성

1. 개회: 오늘의 순서와 40분 타이머
2. 출석: 온 사람의 이름만 불을 켠다
3. 올해의 숫자 셋: 솔바람공방의 2026년
4. 시상 하나: 올해의 해결사
5. 시상 둘: 올해의 첫 출근
6. 시상 셋: 올해의 답장
7. 시상 넷: 동료가 뽑은 상
8. 시상 다섯: 2026 솔바람공방 대상
9. 추첨 규칙: 일어서고, 꺼지면 앉는다
10. 3등 추첨: 다섯이 남을 때까지
11. 2등과 1등 결승: 셋이 남으면 한 명씩
12. 폐회: 수상자와 당첨 대장

## 쓰인 기능

`PH.keep(출석, 당첨 대장, 수상자)` · `PH.kept` · `PH.timer(남은 시간)` · `pptshow(돌아왔을 때 남은 사람 다시 켜기)` · `localStorage(출석과 앞 판의 당첨자를 다음 판으로)`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 청중 48명이 모두 선수인 판이다. 출석, 순서, 남은 시간을 한 파일로 굴리는 것이 H14 다.
- **순서**: 규칙을 말하고, 판을 돌리고, 등수가 쌓이고, 1등 결승으로 끝난다.
- **말투**: 사회자의 진행 멘트다. 호명하고, 뜸을 들이고, 박수를 청하는 문장이 화면에도 그대로 선다.
- **디자인**: 어두운 바탕에 켜지고 꺼지는 이름 간판. 불이 꺼진다는 규칙이 네온이어야 한눈에 읽힌다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/097-stand-to-win-raffle 의 구성과 결정적 장면을 참고해서,
내 주제로 송년회·시상식 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
