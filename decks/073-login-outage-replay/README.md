# 073. 02:14, 당신이 당직이라면 무엇을 눌렀겠습니까

**장애 회고** · H. 개발·데이터·디자인 · 3장 · [전체 목록으로](../../README.md)

![장애 회고 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [073-login-outage-replay.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/073-login-outage-replay.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [073-login-outage-replay_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/073-login-outage-replay_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [073-login-outage-replay.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/073-login-outage-replay.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=073-login-outage-replay) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 그날 밤 당직이었던 SRE 와 회고 진행자
- **청중**: 개발 조직 전체 회고에 모인 60명
- **목표**: 누구도 탓하지 않고 47분이 걸린 이유를 함께 이해하고, 다시 안 생기게 할 조치 세 건의 담당과 기한을 정한다
- **주제**: 토요일 새벽 02:07 부터 47분 동안 로그인이 되지 않은 장애. 경보는 2분 만에 울렸지만 문구가 엉뚱한 곳을 가리켜 당직자가 30분을 다른 곳에서 보냈다

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 발표자가 시각 손잡이를 02:14 에 놓으면 지표·로그·당직 채널이 그 시각까지만 보이고 그 뒤는 가려진 채, 청중이 '나라면 지금 무엇을 하겠나'를 고른 다음 손잡이를 1분 더 밀어 실제로 일어난 일을 본다.

**정지 슬라이드였다면** 연표 표와 그래프 캡처는 결말을 처음부터 보여 준다. 다 알고 보는 사람은 '왜 그때 되돌리지 않았나'만 묻게 되고, 그 시각에 당직자가 볼 수 있었던 것이 무엇이었는지는 전해지지 않는다.

**왜 발표 자리여야 하나** 60명이 같은 시각에 멈춰 같은 정보만 보고 각자 답을 고른다. 고른 답의 분포가 화면에 쌓여 '나도 같은 선택을 했겠다'가 방 안에서 확인된다. 마지막 장의 담당과 기한은 그 자리에서 정해 파일에 남는다.

## 구성

1. 47분 요약
2. 그날 밤
3. 다시 안 생기게

## 쓰인 기능

`PH.keep` · `PH.kept` · `pptshow` · `data-zoom` · `펜`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 시각 손잡이 하나가 지표, 로그, 채널 대화를 전부 그 시점의 모습으로 바꾼다. 보조 H12: 결정 지점마다 멈추고 1분씩 열며, 질문이 나오면 되감는다.
- **순서**: 무슨 일이 있었나, 시간순, 원인, 다시 안 생기게. 장애 회고의 표준 순서 그대로다.
- **말투**: 탓하지 않는 회고를 잘 쓰는 조직의 문장: 시각과 사실, 주어는 사람이 아니라 시스템과 경보.
- **디자인**: 당직자가 새벽에 보던 것이 관제 화면이다. 어두운 바탕의 지표 그래프와 로그 줄을 그대로 써야 '그 시각의 화면'이 된다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/073-login-outage-replay 의 구성과 결정적 장면을 참고해서,
내 주제로 장애 회고 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
