# 054. 식 하나로 별 다섯 개를 꿰어 보세요

**수학 수업** · F. 초중고 수업 · 3장 · [전체 목록으로](../../README.md)

![수학 수업 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [054-thread-five-stars.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/054-thread-five-stars.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [054-thread-five-stars_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/054-thread-five-stars_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [054-thread-five-stars.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/054-thread-five-stars.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=054-thread-five-stars) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 돌담중학교 3학년 수학 교사
- **청중**: 3학년 5반 여섯 모둠
- **목표**: 이차함수 단원 마무리. y=a(x-p)²+q 의 세 숫자가 하는 일을 외우지 않고 쓰게 한다
- **주제**: 중3 이차함수 마무리 시간의 모둠 대항. 좌표평면의 별 다섯 개를 포물선 하나로 꿰는 식을 모둠이 부른다

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 모둠이 a, p, q 세 숫자를 부르면 선생님이 그대로 넣고, 그 모둠 색의 포물선이 그려지며 지나간 별이 꺼지고, 빗나간 곡선은 흐린 자국으로 남아서 다음 모둠이 그 자국을 보고 '폭을 좁혀야 해, a 를 2 로'라고 고쳐 부른다.

**정지 슬라이드였다면** 미리 그려 둔 그래프에는 정답 곡선만 있다. 반이 부른 틀린 곡선과 그것을 보고 숫자 하나를 고쳐 가는 과정이 없다.

**왜 발표 자리여야 하나** 식은 모둠이 그 자리에서 부른다. 앞 모둠의 빗나간 자국이 다음 모둠의 단서가 되어 반 전체가 같이 푼다. 반별 최소 시도 횟수가 파일에 남아 반끼리 겨룬다.

## 구성

1. 몸풀기 세 숫자
2. 별 꿰기 판
3. 오늘의 기록

## 쓰인 기능

`숫자 단추와 입력` · `SVG 그래프` · `PH.keep(판의 기록, 반별 최소 시도)` · `PH.timer(모둠당 30초)`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 세 숫자를 바꾸면 곡선이 그 자리에서 다시 그려진다. 모둠 대항의 판이라는 점이 보조(H13).
- **순서**: 규칙(세 숫자가 하는 일), 판, 점수, 마지막 판의 순서.
- **말투**: '3모둠 차례입니다', '별 넷!'처럼 화면의 글은 진행 멘트다. 설명은 교사가 말로 한다.
- **디자인**: 모눈 공책 위에 색연필로 그은 포물선, 형광펜으로 칠한 별. 자국이 연필 선처럼 흐리게 남는다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/054-thread-five-stars 의 구성과 결정적 장면을 참고해서,
내 주제로 수학 수업 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

법·제도·교과 내용처럼 사실에 기대는 주제를 다루는 발표 예시입니다. 전문 자문이 아니며, 등장하는 인물·단체·사례는 지어낸 것입니다. 실제로 쓰기 전에 최신 기준을 확인하세요. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
