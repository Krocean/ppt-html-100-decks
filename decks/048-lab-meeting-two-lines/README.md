# 048. 3주 전에는 됐습니다. 그 사이 바꾼 것은 두 줄입니다

**랩 미팅 진행 보고** · E. 대학·대학원 · 4장 · [전체 목록으로](../../README.md)

![랩 미팅 진행 보고 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [048-lab-meeting-two-lines.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/048-lab-meeting-two-lines.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [048-lab-meeting-two-lines_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/048-lab-meeting-two-lines_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [048-lab-meeting-two-lines.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/048-lab-meeting-two-lines.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=048-lab-meeting-two-lines) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 기계학습 연구실 석사 2년차
- **청중**: 지도교수와 연구실 동료 7명(주마다 10분)
- **목표**: '3주 전에는 됐는데 왜 지금은 안 되나'를 같이 찾고 다음 주까지 할 일을 정한다
- **주제**: 9주차 보고: 음성 인식 모델의 검증 손실이 6주차부터 내려가지 않는다(지어낸 실험 기록 9주치가 한 파일에 있다)

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 교수가 '3주 전에는 수렴했잖아'라고 하면 발표자가 주차 손잡이를 6주차로 끌고, 손실 곡선과 설정표와 그 주에 받은 지시가 그 주의 것으로 돌아가며, 지금과 다른 설정 두 줄에만 색이 남는다.

**정지 슬라이드였다면** 매주 새 파일을 만들면 지난 결과는 지난 파일에 있다. '그때 그 그래프'를 찾으려 폴더를 뒤지는 동안 회의가 멈추고, 그 사이 무엇을 바꿨는지는 기억에 기댄다.

**왜 발표 자리여야 하나** 어느 주로 돌아갈지는 교수의 기억과 질문이 정한다. 여럿이 같은 화면에서 원인을 좁힌다. 그날 정한 '다음 주까지'가 그 주 칸에 적혀, 같은 파일이 다음 주의 첫 장이 된다.

## 구성

1. 이번 주 한 줄
2. 주차 손잡이
3. 원인 좁히기
4. 다음 주까지

## 쓰인 기능

`범위 입력(주차 손잡이)` · `PH.keep` · `연필` · `SVG 곡선 겹치기` · `pptHtml.keepKeys([ ] 로 주차 넘기기)`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 주차를 끌면 곡선, 설정, 지시가 모두 그 주의 모습으로 바뀐다. 보조 H03 은 그날 정한 할 일이 파일에 남기 때문이다.
- **순서**: 지난주 → 이번 주 → 다음 주. 랩 미팅이 원래 그 순서다. 사고 보고(S06)로도 쓸 수 있지만 73번과 꼬리표가 통째로 겹칠 것이라 피했다.
- **말투**: 교수 앞의 주간 보고다. 합니다체로 결론과 숫자를 먼저 말한다.
- **디자인**: 설정의 차이는 코드 편집기의 비교 화면(더한 줄, 뺀 줄)으로 보는 것이 가장 익숙하다. 기계학습 연구실의 화면 그대로다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/048-lab-meeting-two-lines 의 구성과 결정적 장면을 참고해서,
내 주제로 랩 미팅 진행 보고 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
