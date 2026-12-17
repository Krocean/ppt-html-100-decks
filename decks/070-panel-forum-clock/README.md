# 070. 패널 넷, 60분. 누가 오래 말했는지 다 보입니다

**패널 토론 진행** · G. 강의·교육·연수 · 3장 · [전체 목록으로](../../README.md)

![패널 토론 진행 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [070-panel-forum-clock.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/070-panel-forum-clock.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [070-panel-forum-clock_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/070-panel-forum-clock_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [070-panel-forum-clock.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/070-panel-forum-clock.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=070-panel-forum-clock) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 지어낸 군 단위 문화재단 공개 포럼의 사회자, 지역 방송 진행자 출신
- **청중**: 주민 120명과 패널 넷(상인회장, 청년 창업자, 건물주, 군청 담당 과장), 60분
- **목표**: 네 사람이 고르게 말하게 하고, 청중 질문 여섯 개 이상에 답을 듣는다
- **주제**: 공개 포럼 '빈 상가를 무엇으로 채울까'의 무대 화면. 질문 차례, 패널 넷의 발언 시계, 청중 질문 대기열이 한 장에 있다

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 사회자가 말하는 패널의 이름을 누르면 그 사람의 시계만 흐르고, 네 사람의 누적 발언 시간이 무대 화면에 막대로 나란히 서서, 가장 길게 말한 패널도 청중도 그 막대를 같이 본다.

**정지 슬라이드였다면** 패널 이름과 논제만 적힌 배경 화면이 된다. 사회자는 손목시계와 눈치로 말을 끊어야 하고, 한 사람이 20분을 쓰고 청중 질문은 둘만 받고 끝난다.

**왜 발표 자리여야 하나** 이 화면은 읽는 자료가 아니라 무대 장치다. 패널과 청중이 같은 숫자를 보기 때문에 사회자가 끊지 않아도 방이 눈치를 준다. 끝나면 네 사람의 발언 시간과 답하지 못한 질문이 결산 장에 적힌 채 파일에 남아 주최 측이 그것을 보고 서면으로 답한다.

## 구성

1. 패널 넷과 오늘의 규칙
2. 진행판
3. 결산

## 쓰인 기능

`PH.timer` · `PH.keep`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 발언 시계와 질문 대기열로 모임 자체를 운영한다(H14). 발언 시간과 못 다룬 질문이 PH.keep 으로 파일에 남아 다음에 열어도 있다(H03).
- **순서**: 토론의 차례가 곧 질문 넷이다. 질문을 누르면 그 질문의 판이 선다.
- **말투**: 화면의 글은 사회자의 진행 멘트다. 호명, 남은 시간, 다음 질문.
- **디자인**: 경기 중계의 점수판과 아래쪽 이름 자막. 발언 시간을 '점수'처럼 보이게 하되 순위가 아니라 균형을 보여 주는 가로 막대로.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/070-panel-forum-clock 의 구성과 결정적 장면을 참고해서,
내 주제로 패널 토론 진행 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
