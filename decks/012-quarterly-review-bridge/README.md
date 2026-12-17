# 012. 달성률 104%, 계약 하나를 끄면 91%입니다

**분기 사업 리뷰** · B. 회사 보고·기획 · 9장 · [전체 목록으로](../../README.md)

![분기 사업 리뷰 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [012-quarterly-review-bridge.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/012-quarterly-review-bridge.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [012-quarterly-review-bridge_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/012-quarterly-review-bridge_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [012-quarterly-review-bridge.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/012-quarterly-review-bridge.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=012-quarterly-review-bridge) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 산업용 공조 설비 렌털 회사 '맑은기술' 경영기획팀장
- **청중**: 대표와 사업부장 네 명이 모인 3분기 사업 리뷰
- **목표**: 달성률 104%라는 숫자 뒤의 진짜 상태를 같은 기준으로 합의하고, 4분기 목표를 그 기준에서 다시 정하려고
- **주제**: 공조 설비 렌털 회사의 3분기 사업 리뷰. 전사 달성률 104%는 병원 한 곳의 일회성 대형 계약 덕이고, 그것을 빼면 91%다

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 대표가 ‘그 병원 계약 한 건 빼고 보면?’ 하고 묻자 발표자가 목표에서 실적까지 놓인 다리의 그 조각을 꺼서, 달성률 104%가 91%로 내려앉고 사업부 넷의 순위가 뒤바뀌는 것을 사업부장들이 한 화면에서 함께 본다.

**정지 슬라이드였다면** ‘빼고 보면’의 조합은 조각이 일곱이면 128가지다. 정지 슬라이드는 발표자가 고른 자르기 하나만 보여 주고, 나머지는 ‘다음에 정리해 오겠습니다’가 된다. 순위가 뒤바뀌는 순간도 볼 수 없다.

**왜 발표 자리여야 하나** 무엇을 뺄지는 그 자리의 임원이 부른다. 사업부장들이 같은 화면에서 자기 숫자가 바뀌는 것을 같이 보니 ‘기준이 다르다’는 다툼이 그 자리에서 끝난다. 합의한 기준(끈 조각들)이 파일에 남아 4분기 목표 장의 출발점이 된다.

## 구성

1. 결론: 104%와 91%
2. 사업부 넷의 목표와 실적
3. 목표에서 실적까지의 다리
4. 사업부별 다리
5. 일회성과 반복 매출
6. 먼저 움직이는 숫자 셋
7. 지난 분기 약속 다섯과 결과
8. 4분기 목표 다시 놓기
9. 오늘 정할 것 셋

## 쓰인 기능

`PH.keep` · `data-tip` · `data-zoom` · `쪽 번호 길게 눌러 건너뛰기` · `ph-frag`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 지난 분기의 실적을 조각으로 켜고 끄고, 사업부로 거르고, 눌러 내려가는 일이다. 미래의 가정이 아니라 이미 나온 자료를 다르게 자르는 것이라 H09.
- **순서**: 임원 리뷰는 답(104%가 아니라 91%)이 첫 장에 있어야 한다.
- **말투**: 보고체. 변명 없이 숫자와 원인만.
- **디자인**: 얇은 선, 표, 고정폭 숫자. 분기 리뷰를 가장 잘하는 곳은 재무 보고서처럼 보인다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/012-quarterly-review-bridge 의 구성과 결정적 장면을 참고해서,
내 주제로 분기 사업 리뷰 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
