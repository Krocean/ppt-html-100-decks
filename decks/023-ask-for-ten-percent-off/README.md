# 023. 10% 깎아 달라고 해 보세요

**견적 설명** · C. 영업·마케팅 · 3장 · [전체 목록으로](../../README.md)

![견적 설명 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [023-ask-for-ten-percent-off.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/023-ask-for-ten-percent-off.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [023-ask-for-ten-percent-off_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/023-ask-for-ten-percent-off_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [023-ask-for-ten-percent-off.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/023-ask-for-ten-percent-off.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=023-ask-for-ten-percent-off) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 포장재 제조사의 영업 과장
- **청중**: 매장 60곳을 둔 카페 프랜차이즈 본사의 구매팀장과 담당자
- **목표**: 테이크아웃 컵 연간 공급의 단가와 조건을 이 회의에서 확정한다
- **주제**: 카페 프랜차이즈에 내는 테이크아웃 컵 연간 공급 견적. 깎자는 말이 나오면 그 값에 닿는 길을 견적서가 그 자리에서 보여 주는 견적 설명

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 구매팀장이 '10%만 깎아 주시죠'라고 하면 발표자가 합계 칸의 숫자를 10% 낮춰 적고, 견적서가 그 값에 닿는 세 길(월 수량 올리기, 인쇄를 2도로 줄이기, 납기를 3주로 늦추기)을 줄마다 다시 찍어 보여 주어 구매팀장이 그 가운데 하나를 고른다.

**정지 슬라이드였다면** '돌아가서 다시 뽑아 드리겠습니다'와 그 뒤의 일주일이 남는다. 깎는 대가가 줄로 보이지 않으면 할인 요구는 서로 버티기가 되고, 영업은 이유 없이 깎아 주거나 이유 없이 거절하는 사람이 된다.

**왜 발표 자리여야 하나** 깎자는 숫자와 수량은 그 자리에서 고객 입으로 나온다. 양쪽이 같은 화면을 보며 고른 조건이 합의본으로 파일에 남아, 구매 담당자는 그 장을 그대로 품의에 붙인다.

## 구성

1. 한 줄 결론
2. 견적서
3. 합의본

## 쓰인 기능

`PH.keep` · `PH.kept` · `연필(편집)`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: H01: 가정을 바꾸면 다시 계산된다. 다만 방향이 거꾸로다(조건을 넣어 합계를 보는 것이 아니라 합계를 넣어 조건을 본다). 보조 H03: 고른 길과 합의본이 남는다.
- **순서**: S01 결론 먼저: 총액과 컵 한 개 값부터 말하고, 줄을 보고, 정할 것으로 끝난다. 견적 회의는 짧다.
- **말투**: V01 보고체: 합니다체로 숫자를 먼저 말한다. 견적서 줄은 명사로 끊고 설명은 발표자가 말로 한다.
- **디자인**: D12 영수증·티켓: 조건이 바뀔 때마다 줄이 새로 찍혀 나오는 긴 종이. 고정폭 숫자와 점선이 '계산이 숨지 않는다'는 인상을 준다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/023-ask-for-ten-percent-off 의 구성과 결정적 장면을 참고해서,
내 주제로 견적 설명 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
