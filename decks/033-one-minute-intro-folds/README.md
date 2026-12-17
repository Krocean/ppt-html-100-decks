# 033. 1분 자기소개인데, 30초만 달라고 하시면

**1분 자기소개** · D. 취업·커리어 · 1장 · [전체 목록으로](../../README.md)

![1분 자기소개 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [033-one-minute-intro-folds.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/033-one-minute-intro-folds.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [033-one-minute-intro-folds_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/033-one-minute-intro-folds_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [033-one-minute-intro-folds.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/033-one-minute-intro-folds.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=033-one-minute-intro-folds) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 이번 주에 입사한 운영 매니저(경력 4년). 전사 주간 회의의 '새로 온 사람 1분 소개' 차례
- **청중**: 직원 60명과 시간을 재는 사회자
- **목표**: 60명이 이름과 '무엇을 물어보면 되는 사람인지' 하나를 기억하게 한다. 시간을 넘기지 않는다
- **주제**: 사회자가 시간을 줄여도 그 길이에 맞춰 다시 접히는, 새 직원의 한 장짜리 1분 자기소개

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 사회자가 '시간이 밀렸으니 30초씩만요' 하면 발표자가 30을 누르고, 아홉 줄이던 이야기가 네 줄로 접히면서 시간 고리가 다시 돌기 시작하고, 발표자가 한 줄 말할 때마다 스페이스를 눌러 화면이 한 줄씩 내려가 마지막 한 줄에서 시간과 함께 끝난다.

**정지 슬라이드였다면** 60초에 맞춘 슬라이드는 30초에 쓸 수 없다. 말로 건너뛰며 허둥대고, 남은 시간이 보이지 않아 마지막 문장을 못 하고 내려온다.

**왜 발표 자리여야 하나** 주어진 시간은 그 자리에서 정해진다. 화면은 말하는 사람의 속도에 맞춰 넘어가는 큰 글자 한 줄이고, 시간 고리는 말하는 사람과 듣는 사람이 같이 본다. 혼자 읽는 웹 페이지라면 뜻이 없는 장치다.

## 구성

1. 길이에 맞춰 접히는 1분 자기소개

## 쓰인 기능

`PH.timer` · `PH.onShow` · `PH.keep` · `scroll-snap 과 Space 스크롤` · `animation-timeline`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 시간을 재고 길이를 맞추는 진행 도구가 중심이다(H14). 내용은 한 장 안에서 아래로 풀리는 이야기다(H06).
- **순서**: 한 호흡으로 끝나는 이야기 한 편이다. 장을 넘길 틈이 없다.
- **말투**: 한 줄씩, 짧은 문장과 여백. 말하는 사람이 주인이고 화면은 한 줄만 받친다.
- **디자인**: 어두운 바탕 한가운데에 큰 글자 한 줄. 제품 발표에서 제품이 서는 자리에 사람의 이름과 숫자 하나가 선다. 길이 단추와 시간 고리는 구석에 작게 둔다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/033-one-minute-intro-folds 의 구성과 결정적 장면을 참고해서,
내 주제로 1분 자기소개 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
