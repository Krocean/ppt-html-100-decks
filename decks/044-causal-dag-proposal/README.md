# 044. '집안 형편 때문 아닌가요?' 그 변수, 올려 보겠습니다

**연구 계획서 발표** · E. 대학·대학원 · 5장 · [전체 목록으로](../../README.md)

![연구 계획서 발표 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [044-causal-dag-proposal.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/044-causal-dag-proposal.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [044-causal-dag-proposal_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/044-causal-dag-proposal_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [044-causal-dag-proposal.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/044-causal-dag-proposal.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=044-causal-dag-proposal) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 보건사회학 박사과정 1년차
- **청중**: 학과 연구 계획 심사위원 3인과 동료 대학원생
- **목표**: 연구 설계 승인. 무엇을 통제할지 심사 자리에서 합의한다
- **주제**: '야간 아르바이트는 대학생의 학점을 낮추는가: 수면을 거치는 경로'. 두 학기 패널 설문으로 하는 관찰 연구의 계획(지어낸 사례)

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 심사위원이 '그건 집안 형편 때문 아닌가요?'라고 물으면 발표자가 '가계 소득' 쪽지를 화이트보드의 관계도 위로 끌어다 놓고, 원인과 결과를 뒤로 잇는 샛길이 빨갛게 켜졌다가 '통제'를 누르자 끊기며 그 변수를 잴 설문 문항이 옆에 붙는다.

**정지 슬라이드였다면** 관계도 한 장은 발표자가 고른 변수만 보여 준다. 심사위원이 든 변수가 어디에 붙고 무엇을 흐리는지 말로 설명해야 하고, 변수의 조합이 수십 가지라 미리 그려 둘 수 없다.

**왜 발표 자리여야 하나** 변수는 심사위원의 입에서 나온다. 발표자가 그 앞에서 올려놓는다. 심사에서 통제하기로 한 변수들이 그 관계도째 파일에 남아 수정 계획서의 근거가 된다.

## 구성

1. 왜 이 문제인가
2. 무엇이 원인이고 무엇이 결과인가
3. 다른 설명은 없는가
4. 어떻게 잴 것인가
5. 기간 안에 되는가, 오늘 정할 것

## 쓰인 기능

`끌기(pointer events)` · `PH.keep` · `SVG 경로 강조` · `popover` · `연필`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 쪽지를 끌어다 놓으면 딸린 화살표와 길이 따라 다시 짜인다. v2 사전이 관계도에 쪽지를 놓아 길을 켜고 끄는 것을 H16 의 뜻에 넣었다. 보조 H03 은 합의한 모형이 파일에 남기 때문이다.
- **순서**: 계획서 심사에서 나오는 질문이 정해져 있다(왜 이 문제인가, 다른 설명은, 어떻게 잴 것인가, 기간 안에 되는가). 그 질문을 차례로 쓴다.
- **말투**: 아직 결과가 없는 발표라 한정어와 한계를 먼저 말하는 말투가 믿음을 준다.
- **디자인**: 계획 단계의 모형은 쪽지를 붙였다 떼는 화이트보드가 맞다. 아직 굳지 않았고 오늘 고칠 수 있다는 것을 모습이 말한다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/044-causal-dag-proposal 의 구성과 결정적 장면을 참고해서,
내 주제로 연구 계획서 발표 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

법·제도·교과 내용처럼 사실에 기대는 주제를 다루는 발표 예시입니다. 전문 자문이 아니며, 등장하는 인물·단체·사례는 지어낸 것입니다. 실제로 쓰기 전에 최신 기준을 확인하세요. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
