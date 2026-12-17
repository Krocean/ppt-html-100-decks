# 016. 지난 회고의 약속, 몇 개 지켰는지부터 엽니다

**프로젝트 회고** · B. 회사 보고·기획 · 4장 · [전체 목록으로](../../README.md)

![프로젝트 회고 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [016-retro-promises.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/016-retro-promises.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [016-retro-promises_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/016-retro-promises_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [016-retro-promises.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/016-retro-promises.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=016-retro-promises) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 생활 소품 브랜드 '소소한집' 마케팅팀 대리(진행자)
- **청중**: 3주짜리 팝업 매장을 함께 운영한 팀원 여덟 명
- **목표**: 다음 팝업에서 바꿀 것 셋을 담당자와 기한까지 정하고, 지난 회고의 약속을 지켰는지 확인하려고
- **주제**: 생활 소품 브랜드의 3주 팝업 매장 프로젝트 회고. 지난 회고의 약속을 채점하고, 이번 약속 셋을 슬라이드로 남긴다

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 진행자가 석 달 전 회고 때 이 파일에 남긴 약속 셋을 열어 팀원들과 하나씩 지켰음·못 지켰음을 매기는 것으로 회의를 시작하고(지킨 것은 하나다), 끝에 ‘확정’을 누르면 오늘 표를 가장 많이 받은 쪽지 셋이 담당자와 기한이 붙은 보통 PowerPoint 슬라이드로 생겨, 팀원들은 다음 회고가 채점할 장을 회의실을 나가기 전에 눈으로 확인한다.

**정지 슬라이드였다면** 보통의 회고는 쪽지 사진과, 누군가 나중에 쓰기로 한(대개 안 쓰는) 회의록으로 끝난다. 지난 약속을 지켰는지는 아무도 다시 열어 보지 않는다. 정지 슬라이드는 회의 전에 만든 것이라 지난번 회의에서 나온 것도, 이번 회의에서 나온 것도 담지 못한다.

**왜 발표 자리여야 하나** 같은 파일을 회고마다 다시 연다. 지난번에 그 방에서 한 약속이 첫 장에 있어서, 약속한 사람들이 직접 채점하며 시작한다. 이번 약속은 매크로 없이도 열리고 고칠 수 있는 PowerPoint 도형으로 남아 메일에 붙일 수 있고, 석 달 뒤 채점할 장이 된다. 파일이 회고를 거듭하며 약속의 기록이 된다.

## 구성

1. 지난 약속과 새 약속
2. 이번 팝업의 숫자 넷
3. 쪽지 벽
4. 표 주기

## 쓰인 기능

`pptHtml.addShapes(spec, "new")` · `pptshapes 이벤트` · `PH.keep` · `PH.kept` · `PH.timer` · `poll`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 같은 파일을 회고마다 다시 연다. 지난번에 남긴 약속을 채점하며 시작하고, 이번 약속을 채워 다음 회고에 넘긴다. 회고의 가장 큰 불만(흐지부지)을 푸는 것은 이 이어짐이다. 약속이 쇼 중에 PowerPoint 슬라이드로 생기는 것(H04)은 그 약속이 다음 번까지 살아남게 하는 수단이다.
- **순서**: 지난 회고의 약속(그때) → 이번 프로젝트(지금) → 새 약속(다음).
- **말투**: 회고 진행자는 평가하지 않고 되묻는다. ‘그때 어떠셨어요’, ‘하나만 고른다면요’.
- **디자인**: 쪽지 벽과 점 스티커. 회고가 원래 쓰는 도구의 모습 그대로다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/016-retro-promises 의 구성과 결정적 장면을 참고해서,
내 주제로 프로젝트 회고 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
