# 027. 21년 쓴 로고를 바꿉니다. 21년은 남깁니다

**브랜드 리뉴얼 발표** · C. 영업·마케팅 · 1장 · [전체 목록으로](../../README.md)

![브랜드 리뉴얼 발표 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [027-score-marks-rebrand.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/027-score-marks-rebrand.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [027-score-marks-rebrand_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/027-score-marks-rebrand_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [027-score-marks-rebrand.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/027-score-marks-rebrand.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=027-score-marks-rebrand) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 21년 된 지역 빵집 체인(매장 14곳)의 브랜드 디자이너
- **청중**: 전 직원 모임에 온 제빵사, 매장 직원, 배송 기사, 대표(백사십 명. 문을 연 해부터 일한 사람도 앉아 있다)
- **목표**: '21년을 버리느냐'는 서운함에 답하고 다음 달 간판과 명찰 교체에 마음을 얻는다
- **주제**: 21년 쓴 로고와 색을 바꾸는 지역 빵집 체인이 전 직원 앞에서 여는 리뉴얼 발표. 새 로고는 그림 하나가 아니라 '빵 위의 칼금'이라는 규칙이고, 명찰의 칼금은 그 사람이 일한 햇수만큼 그어진다. 한 장을 스크롤해 내려가 전 직원의 명찰 벽에서 끝난다

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 발표자가 '가장 오래 계신 분부터 뵙겠습니다'라며 옛 명찰 백사십 장이 걸린 벽에서 2005년에 들어온 제빵사의 이름을 누르면 그 명찰이 뒤집히며 칼금 스물한 줄이 그어진 새 명찰이 되고, 객석에서 부르는 이름마다 그 사람의 햇수만큼 다른 명찰이 나온 뒤, 스크롤을 내리면 나머지 명찰이 입사 순서대로 차례차례 뒤집힌다.

**정지 슬라이드였다면** 새 로고 그림 한 장과 견본 명찰 한 장만 남는다. '사람마다 다르게 그려지는 규칙'이라는 새 브랜드의 핵심은 보기 하나로 전해지지 않고, 오래 일한 사람은 자기 21년이 새 디자인의 어디에 있는지 끝내 보지 못한다.

**왜 발표 자리여야 하나** 명찰의 주인이 그 방에 앉아 있다. 누구의 명찰을 먼저 뒤집을지는 객석이 부르고, 동료들이 보는 앞에서 한 사람의 햇수가 새 브랜드의 무늬가 된다. 리뉴얼이 디자이너의 취향이 아니라 내 이름표의 일이 되고, 뒤집은 명찰은 파일에 남아 그대로 제작 목록이 된다.

## 구성

1. 21년은 남깁니다

## 쓰인 기능

`animation-timeline: scroll()` · `position: sticky` · `PH.keep` · `PH.kept` · `pptshow/ppthide`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: H11: 옛 명찰이 뒤집혀 새 명찰이 되는 전환으로 전후를 한 자리에서 본다. 가르는 선은 쓰지 않는다. 뒤가 하나가 아니라 사람마다 다르다는 것이 이 덱의 앞과 뒤다(한 사람용 결과 H02 의 성격도 있다). 보조 H06: 한 장 안에서 스크롤로 이야기가 풀리고, 봉투와 간판도 스크롤을 따라 갈아입는다.
- **순서**: S12 한 장 스크롤: 옛 간판에서 명찰 벽까지 한 호흡으로 내려간다. 장을 넘기면 끊기는 '갈아입는' 느낌을 한 장이 지킨다.
- **말투**: V04 강연 내레이션: 브랜드 선언은 짧은 문장과 여백으로 말한다. 한 줄씩, 설명보다 선언에 가깝게.
- **디자인**: D22 브랜드 가이드북: 발표 자체가 새 브랜드의 첫 쓰임이다. 색 견본, 여백 규칙, 글꼴 표본이 화면의 생김새가 되고, '칼금을 긋는 법'이 가이드북의 한 쪽으로 들어간다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/027-score-marks-rebrand 의 구성과 결정적 장면을 참고해서,
내 주제로 브랜드 리뉴얼 발표 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
