# 008. 지난 분기 약속 다섯 가운데 둘을 못 지켰습니다

**주주·투자자 정기 보고** · A. 창업·투자 · 1장 · [전체 목록으로](../../README.md)

![주주·투자자 정기 보고 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [008-promises-kept-and-missed.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/008-promises-kept-and-missed.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [008-promises-kept-and-missed_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/008-promises-kept-and-missed_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [008-promises-kept-and-missed.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/008-promises-kept-and-missed.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=008-promises-kept-and-missed) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 채소 꾸러미 정기배송 회사 '밭두렁'의 대표
- **청중**: 분기 주주 간담회에 온 엔젤 투자자와 기관 투자자 열두 명
- **목표**: 지난 분기 약속의 결과를 숨김없이 보고하고, 다음 분기 약속을 주주 앞에서 정해 신뢰를 지키기
- **주제**: 채소 정기배송 회사 대표가 분기 주주 간담회에서, 석 달 전 같은 파일에 잠가 둔 약속 다섯 줄 위에 실적을 겹치고 다음 분기 약속을 그 자리에서 적어 잠그는 스크롤 한 장짜리 주주 서한

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 발표자가 서한의 첫머리에서 석 달 전 주주들 앞에서 잠가 둔 약속 다섯 줄(날짜 도장이 찍힌 채 파일에 남아 있던 것)을 한 줄씩 누르면 약속의 숫자 위에 실적이 겹쳐지며 지킨 줄과 못 지킨 줄이 갈리고, 서한의 끝에서 다음 분기의 숫자 셋을 주주들이 보는 앞에서 적고 잠그면 오늘 날짜의 도장이 찍혀, 주주들은 이 약속이 석 달 뒤 첫머리에 다시 뜰 것을 안다.

**정지 슬라이드였다면** 분기마다 새 파일을 만들면서 불리한 약속은 조용히 빠진다. '지난번에 말씀하신 재구독률은 어떻게 됐습니까'라는 질문에 답할 장이 없다.

**왜 발표 자리여야 하나** 약속을 주주들이 보는 앞에서 적고, 같은 파일을 분기마다 다시 연다. 파일이 곧 장부가 되어 분기가 쌓일수록 '약속 대 실적'의 줄이 길어진다.

## 구성

1. 지난 분기 약속 다섯 가운데 둘을 못 지켰습니다

## 쓰인 기능

`PH.keep` · `PH.kept` · `animation-timeline` · `position: sticky` · `연필(편집)` · `data-zoom`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 같은 파일을 분기마다 다시 연다. 석 달 전에 잠가 둔 약속에서 시작하고, 끝에서 다음 약속을 적어 잠가 다음 분기로 넘긴다. 약속의 숫자 위에 실적을 겹쳐 지킨 줄과 못 지킨 줄을 한 화면에서 가르는 것이 보조(H11).
- **순서**: 그때(석 달 전 약속) → 지금(실적과 못 지킨 이유) → 다음(새 약속). 이 순서가 스크롤 한 장으로 이어진다.
- **말투**: 가장 좋은 주주 보고는 대표가 직접 쓴 서한이다. '주주 여러분께'로 시작해 서명으로 끝난다.
- **디자인**: 오래 읽히는 주주 서한은 꾸밈이 없다. 명조 본문, 넓은 여백, 가는 선의 표, 잡지의 긴 글처럼.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/008-promises-kept-and-missed 의 구성과 결정적 장면을 참고해서,
내 주제로 주주·투자자 정기 보고 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
