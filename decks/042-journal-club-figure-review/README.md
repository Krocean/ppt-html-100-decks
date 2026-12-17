# 042. 초록의 주장 다섯 가운데 하나는 받치는 그림이 없다

**논문 리뷰 세미나** · E. 대학·대학원 · 7장 · [전체 목록으로](../../README.md)

![논문 리뷰 세미나 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [042-journal-club-figure-review.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/042-journal-club-figure-review.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [042-journal-club-figure-review_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/042-journal-club-figure-review_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [042-journal-club-figure-review.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/042-journal-club-figure-review.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=042-journal-club-figure-review) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 이번 주 저널 클럽을 맡은 석사 2학기 대학원생
- **청중**: 지도교수와 연구실 구성원 12명
- **목표**: 이 논문의 결론을 우리 연구에 인용해도 되는지 세미나에서 정한다
- **주제**: 지어낸 논문 '야간 조명이 도시 박새의 산란 시기를 앞당긴다'를 읽는 저널 클럽. 초록의 주장 다섯 가운데 그림이 실제로 받치는 것이 몇 개인지 따진다

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 발표자가 초록의 주장 한 줄을 누르면 그 주장을 받친다는 그림 패널만 종이에서 떠올라 화면 가득 커지고, 참석자들이 축과 오차 막대를 따진 끝에 정한 '받친다·약하다·없다' 도장이 그 주장 옆에 찍혀 파일에 남는다.

**정지 슬라이드였다면** 여덟 패널짜리 그림을 한 장에 붙이면 축 글자가 읽히지 않아 PDF 를 따로 연다. 어느 주장이 어느 패널에 기대는지 말로 따라가야 하고, 세미나의 결론은 누군가의 기억에만 남는다.

**왜 발표 자리여야 하나** 판정을 여럿이 같이 내린다. 발표자가 펜으로 오차 막대와 표본 수를 짚는다. 도장과 표시가 파일에 남아, 나중에 그 논문을 인용하려는 사람이 여는 세미나 기록이 된다.

## 구성

1. 1 사건 개요
2. 2 초록 주장 다섯
3. 3 그림 2 검증
4. 4 그림 3 검증
5. 5 그림 없는 주장 5
6. 6 방법의 구멍
7. 7 최종 판정

## 쓰인 기능

`PH.keep` · `눌러서 확대(transform)` · `펜` · `PH.ring` · `pptHtml.gotoSlide`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 작아서 안 읽히던 그림을 키우고 짚으며 읽는 것이 이 장르의 핵심이다. 보조 H03 은 세미나의 판정이 파일에 남기 때문이다.
- **순서**: 저자의 주장 → 그림이라는 증거 → 참석자의 반박 → 판정. 논문 비평의 순서가 재판과 같다.
- **말투**: 심사 의견서의 말투다. 쟁점, 판단, 이유를 가르면 '재미있었다'로 끝나는 리뷰가 되지 않는다.
- **디자인**: 논문은 인쇄해서 형광펜을 긋고 여백에 적으며 읽는다. 그 종이의 모습이 '읽는 세미나'라는 것을 바로 알린다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/042-journal-club-figure-review 의 구성과 결정적 장면을 참고해서,
내 주제로 논문 리뷰 세미나 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

법·제도·교과 내용처럼 사실에 기대는 주제를 다루는 발표 예시입니다. 전문 자문이 아니며, 등장하는 인물·단체·사례는 지어낸 것입니다. 실제로 쓰기 전에 최신 기준을 확인하세요. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
