# 019. ‘이거 두 달만 당겨 봐’ 를 그 자리에서 해 보는 연간 계획

**연간 사업 계획** · B. 회사 보고·기획 · 13장 · [전체 목록으로](../../README.md)

![연간 사업 계획 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [019-live-annual-roadmap.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/019-live-annual-roadmap.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [019-live-annual-roadmap_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/019-live-annual-roadmap_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [019-live-annual-roadmap.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/019-live-annual-roadmap.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=019-live-annual-roadmap) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 반려동물 용품 회사 '포근' 전략기획팀장
- **청중**: 12월 연간 계획 확정 회의의 대표와 본부장 다섯 명
- **목표**: 내년 과제 열한 개의 순서와 사람 배분을 그 자리에서 확정하려고
- **주제**: 반려동물 용품 회사의 내년 사업 계획. 과제 열한 개를 팀 넷이 나눠 맡는데, 하나를 당기면 다른 하나가 밀린다

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 대표가 ‘해외 진출을 두 달 당겨’ 하자 발표자가 그 막대를 3월로 끌어 놓고, 딸린 일정이 줄줄이 따라오다 개발팀 한 줄이 4~5월에 두 과제로 겹쳐 붉게 터지며 맨 위 경고 타일에 ‘당기려면 자사몰 개편이 7주 밀립니다’가 뜨고, 회의는 무엇을 미룰지를 그 자리에서 정한다.

**정지 슬라이드였다면** 정지 로드맵에서 ‘당겨’는 공짜처럼 보인다. 무엇이 밀리는지는 기획팀이 일주일 걸려 다시 그려 와야 알고, 그때는 이미 ‘당기기로 한 것’이 되어 있다.

**왜 발표 자리여야 하나** 당기라는 말은 그 자리에서 나온다. 대가가 같은 화면에 바로 떠서, 결정과 대가를 같은 사람들이 같은 순간에 본다. 확정한 배치가 파일에 남아 분기마다 다시 열어 계획과 실제를 맞대어 본다.

## 구성

1. 내년 한 줄: 세 가지를 하고 두 가지를 하지 않는다
2. 올해 돌아보기: 약속 여덟 가운데 지킨 다섯
3. 내년 목표 셋과 그것을 재는 숫자
4. 한눈에: 과제 열한 개와 팀 넷, 열두 달
5. 1분기: 시작하는 과제 넷
6. 2분기: 팀이 일을 넘겨받는 지점 셋
7. 3분기: 성수기 전에 끝나야 하는 관문
8. 4분기: 끝나는 것과 내후년으로 넘기는 것
9. 살아 있는 일정판: 당기면 무엇이 겹치고 몇 주 밀리는지 본다
10. 사람: 팀마다 달마다 쓰는 사람 수
11. 돈: 분기별 예산과 관문
12. 하지 않기로 한 것 둘과 이유
13. 오늘 확정할 것: 배치, 미룰 것, 다음 점검일

## 쓰인 기능

`끌기(pointer events)` · `PH.keep` · `PH.kept` · `data-tip` · `쪽 번호 길게 눌러 건너뛰기` · `ph-frag`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 일정을 끌어 옮기면 딸린 일정과 사람 배분이 따라 움직인다. 따라 움직인 끝에 겹침이 드러나는 것이 중심이다.
- **순서**: 1분기에서 4분기까지 시간 순서로 걷는다. 연간 계획은 한 해를 따라가는 여정이다.
- **말투**: 보고체. 목표, 숫자, 날짜.
- **디자인**: 계획을 숫자가 붙은 판으로 본다: 열두 달의 일정 막대, 그 밑에 팀별로 달마다 쓰는 사람 수의 줄, 맨 위에 경고 타일 하나. 연간 계획을 잘 굴리는 회사는 계획서를 한 번 쓰고 덮지 않고 분기마다 다시 여는 계기판으로 쓴다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/019-live-annual-roadmap 의 구성과 결정적 장면을 참고해서,
내 주제로 연간 사업 계획 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
