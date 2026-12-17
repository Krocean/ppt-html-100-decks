# 090. 공약 아홉 개를 다 지킬 돈은 없습니다

**선거·학생회 공약 발표** · I. 공공·전문직 · 6장 · [전체 목록으로](../../README.md)

![선거·학생회 공약 발표 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [090-student-pledge-budget.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/090-student-pledge-budget.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [090-student-pledge-budget_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/090-student-pledge-budget_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [090-student-pledge-budget.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/090-student-pledge-budget.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=090-student-pledge-budget) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 총학생회 선거에 나온 기호 2번 정후보와 부후보
- **청중**: 합동 연설회가 열린 대강당의 재학생 300여 명과 선거관리위원회
- **목표**: 공약을 다 지킬 돈이 없다는 것을 먼저 밝히고, 무엇부터 할지 청중이 정한 순서를 공개 약속으로 남겨 표를 얻는다
- **주제**: 공약 아홉 개에 2억 1천만 원이 드는데 학생회비는 1억 2천만 원인 총학생회 후보가, 연설회장에서 학생들이 정한 순서대로 예산선을 긋고 약속문을 만드는 연설

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 정후보가 공약 아홉 개를 하나씩 부르고 부후보가 손 든 수를 넣으면 공약 카드가 표 많은 순서로 다시 줄을 서고, 위에서부터 쌓인 예산이 1억 2천만 원을 넘는 자리에 붉은 선이 그어져 그 아래 카드에 '이번 임기에는 하지 않습니다'가 찍히며, 마지막에 그 순서와 날짜가 적힌 약속문 한 장이 슬라이드로 생겨나는 것을 강당이 본다.

**정지 슬라이드였다면** 공약 아홉 개가 같은 크기로 나열되고 '다 하겠습니다'가 된다. 예산선이 어디에 그어지는지는 청중이 정한 순서에 달려 있어 미리 그릴 수 없고, 연설이 끝나면 약속은 말로만 남는다.

**왜 발표 자리여야 하나** 순서는 강당에 모인 학생들이 손을 들어 정한다. 후보가 선 아래의 공약을 그 자리에서 포기한다고 말하고, 생겨난 약속문은 PowerPoint 도형이라 그대로 인쇄해 게시판에 붙이며 100일 뒤 같은 파일을 열어 지킨 것에 표시한다.

## 구성

1. 공약 아홉 개를 다 지킬 돈은 없습니다
2. 공약 아홉 개, 예산과 맡을 사람을 모두 적었습니다
3. 순서는 여러분이 정합니다 — 1억 2천에서 선을 긋습니다
4. 선 위의 공약은 두 학기 달력에 곧바로 올립니다
5. 선 아래 공약은 포기하고, 돈 없이 대신할 일을 남깁니다
6. 오늘의 순서를 공개 약속문으로 남깁니다

## 쓰인 기능

`pptHtml.addShapes` · `PH.toShapes` · `PH.keep` · `PH.kept` · `ph-frag` · `poll`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 강당에서 손 든 수가 곧 자료다. 그 숫자가 공약의 순서를 정하고 예산선이 그어질 자리를 정한다(H24). 그렇게 정해진 순서가 쇼 중에 PowerPoint 도형으로 된 약속문 슬라이드가 된다(H04).
- **순서**: 열기(돈이 모자란다), 펼치기(공약 아홉), 모으기(손 들기), 확정(약속문)의 순서다.
- **말투**: 연설이다. 짧은 문장을 한 줄씩, 여백을 두고 말한다. 숫자는 한 번에 하나만.
- **디자인**: 선거 벽보와 공보물의 모양이다(D36). 큰 기호 숫자 2, 굵은 고딕, 두 가지 색 인쇄, 어깨띠. 공약 카드는 공보물의 공약 칸처럼, 약속문은 게시판에 붙이는 벽보 한 장처럼 생겨 누구나 한눈에 선거로 읽는다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/090-student-pledge-budget 의 구성과 결정적 장면을 참고해서,
내 주제로 선거·학생회 공약 발표 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
