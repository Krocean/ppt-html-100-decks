# 096. 셋을 못 넘기면 붕어빵은 내가 산다

**친구 모임 PPT 나이트** · J. 생활·행사·취미 · 14장 · [전체 목록으로](../../README.md)

![친구 모임 PPT 나이트 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [096-bungeoppang-tail-bet.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/096-bungeoppang-tail-bet.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [096-bungeoppang-tail-bet_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/096-bungeoppang-tail-bet_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [096-bungeoppang-tail-bet.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/096-bungeoppang-tail-bet.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=096-bungeoppang-tail-bet) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: PPT 나이트 세 번째 순서로 나선, 붕어빵을 꼬리부터 먹는 친구
- **청중**: 자취방에 모인 친구 일곱(빔프로젝터)
- **목표**: 발표 뒤 다시 물었을 때 셋 이상을 꼬리 편으로 넘겨 내기에서 이긴다(지면 붕어빵을 산다)
- **주제**: '붕어빵은 꼬리부터 먹는 것이 옳다'를 10분 안에 증명해 친구 일곱 가운데 셋의 마음을 바꾸는 내기

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 발표 전에 친구 일곱의 이름표가 머리 편과 꼬리 편에 놓이고, 발표가 끝나 다시 물으면 마음을 바꾼 이름표만 줄을 넘어가면서 줄다리기 줄이 그쪽으로 끌려간다. 넘어간 사람이 셋이 되면 전광판에 넘어간 이름이 뜨며 발표자가 이기고, 셋이 안 되면 '붕어빵은 발표자가 산다'가 뜬다. 어느 쪽이든 내기의 승패가 화면에서 난다.

**정지 슬라이드였다면** 손을 들어 세는 투표는 '몇 대 몇'만 남고 누가 넘어갔는지가 보이지 않는다. 발표 전의 입장을 기억하는 사람이 없어 '나는 원래 꼬리였어'가 통하고, 내기는 흐지부지된다.

**왜 발표 자리여야 하나** 투표하는 사람이 방 안의 친구들이고, 발표 전 입장이 화면에 박혀 있어 발뺌할 수 없다. 중간에 나온 반론을 눌러 답을 열고, 전적이 파일에 남아 다음 PPT 나이트의 첫 장이 된다.

## 구성

1. 셋을 못 넘기면 붕어빵은 내가 산다
2. 사전 투표: 발표 전 입장 박제
3. 논제 정의: 어디까지가 머리인가
4. 근거 1: 팥은 끝까지 남아야 한다
5. 근거 2: 꼬리는 2분 만에 식는다
6. 근거 3: 3분 끌면 꼬리가 눅눅해진다
7. 근거 4: 마지막 한 입이 명작을 가른다
8. 상대 인정: 첫 입 쾌감은 머리파가 이긴다
9. 현장 반론: 나올 말은 이미 다 써 왔다
10. 증인 신문: 머리파 대표 세 질문
11. 중간 점검: 지금 흔들리는 사람
12. 최종 변론: 꼬리부터 먹는 게 예의다
13. 최종 재투표: 줄다리기 승부
14. 공식 전적표: 넘어간 이름과 벌칙

## 쓰인 기능

`PH.keep(사전·사후 이름표 위치, 전적)` · `PH.kept` · `PH.timer(10분)` · `끌기(이름표)` · `localStorage(2장의 사전 투표를 13장으로)`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 청중 일곱이 선수이자 심판인 판이다. 넘어간 사람 수로 승부가 나고 전적이 파일에 남는다(H03).
- **순서**: 머리 대 꼬리, 판정 기준(셋이 넘어오면 승), 판정의 순서다.
- **말투**: 친구끼리 놀리는 말이다. 쓸데없는 주제를 지나치게 진지한 자료로 다루되 문장은 반말과 과장으로 쓴다. 화면은 중계처럼 생겼어도 말은 해설자의 외침이 아니라 내기를 건 친구의 반말이다(중계 해설 V19 는 56번의 것이다).
- **디자인**: 경기 중계 화면: 선수 소개, 점수판, 자막 띠. 쓸데없는 토론을 결승전처럼 다루는 것이 웃음이고, 그 화면에 반말 자막이 얹히는 어긋남이 56번과 갈리는 점이다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/096-bungeoppang-tail-bet 의 구성과 결정적 장면을 참고해서,
내 주제로 친구 모임 PPT 나이트 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
