# 035. 이 한 줄을 지우면 같은 좌석이 두 번 팔립니다

**개발자 포트폴리오** · D. 취업·커리어 · 5장 · [전체 목록으로](../../README.md)

![개발자 포트폴리오 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [035-seat-sold-twice.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/035-seat-sold-twice.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [035-seat-sold-twice_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/035-seat-sold-twice_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [035-seat-sold-twice.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/035-seat-sold-twice.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=035-seat-sold-twice) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 백엔드 개발자 2년 차. 혼자 만들어 운영하는 동네 소극장 예매 서비스를 들고 기술 면접 발표 15분
- **청중**: 백엔드 책임자와 선임 개발자 둘
- **목표**: 만들 줄 안다는 것을 넘어, 왜 깨졌고 어떻게 고쳤는지 아는 사람이라는 것을 보인다
- **주제**: 오픈 첫날 같은 좌석이 두 번 팔린 소극장 예매 서비스. 그 버그를 슬라이드 안에서 다시 일으키고 고치는 개발자 포트폴리오

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 발표자가 화면 왼쪽 코드에서 잠금 한 줄을 눌러 끄고 '200명 동시 예매'를 돌리면, 오른쪽 좌석표에서 같은 좌석이 두 사람에게 팔려 빨갛게 겹치고, 그 줄을 다시 켜고 돌리면 겹친 좌석이 0이 된다.

**정지 슬라이드였다면** 코드 캡처와 '동시성 문제를 해결했습니다' 한 줄이 된다. 버그가 눈앞에서 다시 나지 않으면 면접관은 지원자가 이해하고 짠 것인지 알 수 없다.

**왜 발표 자리여야 하나** 면접관이 '그럼 이 줄을 끄면요?' 하고 다른 줄을 지목하면 그 줄을 꺼서 돌려 본다. 면접장의 인터넷이나 서버 없이 파일 하나로 데모가 돈다.

## 구성

1. 표지
2. 시간순 기록
3. 재현
4. 고친 것 셋
5. 아직 모르는 것

## 쓰인 기능

`PH.onShow` · `PH.onHide` · `PH.loop` · `data-zoom`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 만든 서비스의 핵심 코드와 좌석표가 슬라이드 안에서 실제로 돈다(H10). 동시에 누르는 200명은 매번 계산되는 시뮬레이션이다(H08).
- **순서**: 무슨 일이 있었나 → 시간순 기록 → 원인 → 다시 안 생기게. 포트폴리오를 사고 보고로 쓴다.
- **말투**: 명사로 끝나는 짧은 문장, 시각과 사실. 잘 쓴 장애 기록의 말투다.
- **디자인**: 꾸밈없는 테두리, 고정폭 글자, 흰 바탕에 검은 선. 실력 있는 개발자의 개인 사이트에서 흔한 모습이고 터미널 모양(D05)이 붐빌 것을 피한다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/035-seat-sold-twice 의 구성과 결정적 장면을 참고해서,
내 주제로 개발자 포트폴리오 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
