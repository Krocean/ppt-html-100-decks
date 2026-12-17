# 065. 포스트잇 사진 찍지 마세요. 벽째로 가져갑니다

**워크숍 진행** · G. 강의·교육·연수 · 5장 · [전체 목록으로](../../README.md)

![워크숍 진행 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [065-workshop-wall-to-shapes.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/065-workshop-wall-to-shapes.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [065-workshop-wall-to-shapes_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/065-workshop-wall-to-shapes_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [065-workshop-wall-to-shapes.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/065-workshop-wall-to-shapes.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=065-workshop-wall-to-shapes) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 지어낸 시립 도서관의 3년 차 사서, 연말 워크숍의 진행을 맡았다
- **청중**: 같은 도서관 사서 열네 명, 반나절 워크숍 가운데 90분
- **목표**: 내년에 그만둘 프로그램 세 개를 정하고, 그 결과를 관장에게 바로 올릴 수 있는 장표로 들고 나간다
- **주제**: 늘 '더 할 일'만 정하던 연말 워크숍에서 '그만둘 일 셋'을 정하는 90분. 조 편성, 혼자 쓰기, 묶기, 점 투표를 한 화면에서 하고 그 벽을 PowerPoint 도형으로 떼어 간다

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 진행자가 '벽 떼기'를 누르면 쪽지 마흔 장과 묶음 이름, 점 투표 수가 놓인 벽 전체가 쪽지 하나하나를 옮기고 고칠 수 있는 PowerPoint 도형으로 덱 뒤 새 슬라이드에 나오고, 쇼를 끝낸 진행자가 그 슬라이드에서 쪽지 하나를 집어 옮겨 보인 뒤 참가자들은 방을 나가기 전에 그 파일을 받는다.

**정지 슬라이드였다면** 벽의 포스트잇은 사진으로만 남고, 누군가 그날 밤 사진을 보며 다시 타이핑한다. 정리본이 도는 며칠 사이에 워크숍의 열기와 합의가 식는다.

**왜 발표 자리여야 하나** 방에서 나온 말이 그 방에서 묶이고 이름 붙고 표를 받는다. 끝나는 순간 벽 전체가 매크로 없는 보통 PowerPoint 도형이 되어, 스킬이 없는 관장도 열어서 쪽지를 옮기고 글자를 고친다. 결과 요약 한 줄이 아니라 벽이 통째로 나온다는 점이 이 덱의 중심이다. 웹 화이트보드에는 '보고용 슬라이드로 남는다'가 없다.

## 구성

1. 열기: 그만둘 일 셋과 규칙
2. 조 편성: 열네 명을 네 조로
3. 혼자 쓰기: 5분 침묵 타이머
4. 벽: 받아 적기·묶기·점 투표·벽 떼기
5. 확정: 그만둘 셋과 관장 보고

## 쓰인 기능

`pptHtml.addShapes` · `PH.toShapes` · `PH.timer` · `PH.keep` · `끌어 놓기`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 쇼 중에 만든 벽 전체가 쪽지마다 따로 옮기고 고칠 수 있는 PowerPoint 도형으로 새 슬라이드에 나온다(H04). 타이머와 조 편성으로 모임 자체를 운영한다(H14).
- **순서**: 열기, 펼치기, 모으기, 확정. 워크숍의 순서 그대로다.
- **말투**: 잘하는 진행자는 설명하지 않고 지시한다. '지금부터 5분, 말하지 않고 씁니다. 한 장에 하나.'
- **디자인**: 쪽지와 보드. 색은 조마다 하나, 손으로 쓴 듯한 굵은 글씨. 도형으로 옮겨도 모양이 거의 같은 단순한 상자여야 한다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/065-workshop-wall-to-shapes 의 구성과 결정적 장면을 참고해서,
내 주제로 워크숍 진행 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
