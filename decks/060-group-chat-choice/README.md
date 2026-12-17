# 060. 망설이는 10초마다 본 사람이 늘어납니다

**생활 안전·예방 교육** · F. 초중고 수업 · 5장 · [전체 목록으로](../../README.md)

![생활 안전·예방 교육 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [060-group-chat-choice.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/060-group-chat-choice.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [060-group-chat-choice_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/060-group-chat-choice_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [060-group-chat-choice.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/060-group-chat-choice.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=060-group-chat-choice) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 한울림중학교 1학년 6반 담임(창의적 체험활동 시간의 사이버 폭력 예방 교육)
- **청중**: 1학년 6반 27명
- **목표**: 영상을 틀어 두는 의무 교육 대신, 지켜보는 사람이 할 수 있는 행동을 반이 직접 골라 보게 한다
- **주제**: 반 단톡방에 친구를 놀리는 합성 사진이 올라온 이야기. 반 전체가 한 사람이 되어 다수결로 답을 고르고, 망설이는 동안 사진을 본 사람 수가 올라간다

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 단톡방에 합성 사진이 올라오고 답장 넷이 뜨면, 반이 손을 들어 정하는 동안 화면의 '본 사람 12명'이 초마다 올라가고, 선생님이 다수가 고른 답을 누르는 순간 숫자가 멈추며 그때의 숫자와 앞에서 고른 답들이 다음 장면과 결말을 가른다.

**정지 슬라이드였다면** 선택지에 따라 다른 장으로 가는 것은 하이퍼링크로도 된다. 그러나 고민하는 시간이 결과가 되지는 않고, 반이 그 시간을 몸으로 겪지도 못한다. 숫자가 올라가는 압박, 앞의 선택이 쌓여 결말이 달라지는 것, 대화가 실제 속도로 올라오는 것을 잃는다.

**왜 발표 자리여야 하나** 답은 반이 손을 들어 다수결로 정한다. 토론이 길어질수록 숫자가 오른다(그 자리에서 흐른 시간이 입력이다). 반이 지나온 길과 걸린 시간이 파일에 남아 다른 반과 견주고 학급 약속으로 이어진다.

## 구성

1. 규칙: 이 방에서는 우리 반이 한 사람입니다
2. 단톡방: 망설이는 10초마다 본 사람이 늘어납니다
3. 되감기: 다른 길을 골랐다면 결말은 달라집니다
4. 실제로는: 증거를 남기고 어른에게 알리는 순서
5. 우리 반의 한 줄: 오늘 정한 약속을 공지로 남깁니다

## 쓰인 기능

`PH.keep(반의 선택과 걸린 시간)` · `PH.loop(본 사람 수)` · `pptHtml.gotoSlide(결말에서 되감기 장으로)` · `pptshow(돌아오면 시간 다시 맞춤)` · `페이지 안 스크롤(대화)` · `연필(학급 약속 문구)`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 반이 지켜보는 사람의 조건(답을 정할 시간이 없다, 그동안에도 퍼진다)을 그대로 겪는다. 망설인 시간이 '본 사람' 수가 되어 결말을 바꾼다. 흐르는 시간 자체가 결과다. 다수결로 고른 답에 따라 이야기가 갈라지는 것이 보조(H05).
- **순서**: 선택에 따라 다른 결말. 끝난 뒤 갈림길로 되돌아가 안 간 길을 본다.
- **말투**: 화면의 글은 거의 다 중학생의 단톡방 말투다. 설명하는 글이 끼면 가짜가 된다.
- **디자인**: 메신저 대화방. 말풍선, 읽음 숫자, 입력 중 표시. 학생이 날마다 보는 화면이라 설명이 필요 없다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/060-group-chat-choice 의 구성과 결정적 장면을 참고해서,
내 주제로 생활 안전·예방 교육 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

법·제도·교과 내용처럼 사실에 기대는 주제를 다루는 발표 예시입니다. 전문 자문이 아니며, 등장하는 인물·단체·사례는 지어낸 것입니다. 실제로 쓰기 전에 최신 기준을 확인하세요. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
