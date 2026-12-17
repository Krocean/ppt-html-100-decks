# 034. 이 화면에서 아무 데나 짚어 보세요. 이유를 댑니다

**디자이너 포트폴리오** · D. 취업·커리어 · 7장 · [전체 목록으로](../../README.md)

![디자이너 포트폴리오 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [034-clinic-booking-portfolio.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/034-clinic-booking-portfolio.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [034-clinic-booking-portfolio_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/034-clinic-booking-portfolio_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [034-clinic-booking-portfolio.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/034-clinic-booking-portfolio.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=034-clinic-booking-portfolio) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 프로덕트 디자이너 5년 차. 포트폴리오 면접 발표 20분
- **청중**: 디자인 책임자, 프로덕트 디자이너 둘, 기획자 하나
- **목표**: 결과물이 아니라 판단을 보여 준다. 화면의 모든 요소에 이유가 있다는 것
- **주제**: 동네 의원 예약 앱의 예약 화면 하나를 6주 동안 열네 번 고친 기록. 면접관이 짚는 곳마다 그 부분의 시안 이력을 되감아 보여 주는 포트폴리오

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 면접관이 완성 화면에서 아무 곳이나 가리키면 발표자가 그곳을 누르고, 화면에서 그 부분만 첫 시안까지 한 단계씩 되감기면서 단계마다 그 안을 버린 이유(테스트에서 나온 한마디)가 전시 캡션처럼 붙는다.

**정지 슬라이드였다면** 요소마다 시안 이력을 다 넣으면 수십 장이 되고, 면접관이 어디를 물을지 몰라 순서를 정할 수 없다. 결국 최종 화면과 '과정' 요약 한 장만 남고 '왜'가 빠진다.

**왜 발표 자리여야 하나** 어디를 짚을지는 면접관이 정한다. '저는 그 전 안이 더 좋은데요'라는 말이 나오면 그 안으로 되감아 그 안이 떨어진 테스트 장면을 그 자리에서 보여 준다.

## 구성

1. 표지: 이 화면에서 아무 데나 짚어 보세요
2. 문제: 예순 넘은 환자 열 가운데 넷이 예약을 끝내지 못했다
3. 완성 화면: 일곱 군데 시안 이력 되감기
4. 전체 되감기: 1안에서 14안까지 6주의 흐름
5. 버린 안의 전시: 가장 예쁜 시안은 3주 차에 버렸습니다
6. 결과: 예약 완료 60%에서 88%, 아직 못 푼 셋
7. 일하는 방식과 질의응답

## 쓰인 기능

`document.startViewTransition` · `data-zoom` · `펜` · `PH.ring`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 한 부분의 시안을 한 단계씩 되감고 다시 앞으로 돌리는 것이 중심이다(H12). 어느 부분을 열지는 면접관의 질문이 정한다(H05).
- **순서**: 완성 화면 전체 → 짚은 한 점의 이력 → 다시 전체. 줌 인의 순서다.
- **말투**: 작업기는 '첫 테스트 날, 일흔 살 참가자가 단추를 찾지 못했다'처럼 장면으로 시작하는 서술이 가장 잘 읽힌다.
- **디자인**: 완성 화면을 작품처럼 걸고 요소마다 캡션(이름, 몇 번째 안, 버린 이유)을 붙인다. 포트폴리오를 전시 도록으로 본다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/034-clinic-booking-portfolio 의 구성과 결정적 장면을 참고해서,
내 주제로 디자이너 포트폴리오 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
