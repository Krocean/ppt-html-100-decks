# 031. 3년 차 마케터의 감은 다섯 번 중 두 번 맞았습니다

**자기 포트폴리오** · D. 취업·커리어 · 6장 · [전체 목록으로](../../README.md)

![자기 포트폴리오 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [031-ab-test-portfolio.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/031-ab-test-portfolio.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [031-ab-test-portfolio_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/031-ab-test-portfolio_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [031-ab-test-portfolio.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/031-ab-test-portfolio.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=031-ab-test-portfolio) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 반려동물 간식 정기배송 회사에서 3년 일한 CRM 마케터. 이직 면접의 포트폴리오 발표 15분
- **청중**: 지원한 생활용품 커머스의 마케팅 팀장과 실무자 둘. 회의실 TV 앞
- **목표**: 감이 아니라 실험으로 일하는 사람이라는 것을, 면접관이 직접 맞혀 보면서 믿게 한다
- **주제**: 3년 동안 돌린 A/B 실험 가운데 다섯 개를 골라, 면접관이 이긴 쪽을 맞혀 보는 마케터 포트폴리오

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 발표자가 실제로 눌리는 두 시안을 나란히 띄우고 '어느 쪽이 이겼을까요' 하고 물으면, 면접관이 한쪽에 먼저 걸고, 그 위에 가려 둔 실험 결과가 열리면서 점수판에 면접관의 감과 데이터의 전적이 한 판씩 쌓여, 면접관이 자기 감을 실제 결과에 직접 대 본다.

**정지 슬라이드였다면** 결과가 처음부터 보이면 '전환율이 올랐다'는 한 줄로 지나간다. 먼저 걸고 맞혀 보는 순서, 판마다 쌓이는 점수가 사라진다. 시안도 캡처 그림이 되어 눌러 볼 수 없다.

**왜 발표 자리여야 하나** 면접관이 그 자리에서 고른 답이 판에 들어가고, 누가 어느 쪽을 골랐느냐에 따라 발표자의 다음 말이 달라진다. 그날 면접관이 고른 답과 점수가 파일에 남아, 면접 뒤 평가 자리에서 다시 열린다.

## 구성

1. 표지
2. 다섯 판 대결
3. 점수 정리
4. 가장 크게 틀린 판
5. 실험 말고 한 일
6. 첫 달 실험 제안

## 쓰인 기능

`PH.keep` · `PH.kept` · `data-zoom` · `PH.onShow`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 면접관이 이긴 쪽을 먼저 걸고, 가려 둔 실제 실험 결과를 그 위에 연다(H23). 다섯 판 모두 이 순서다. 두 시안을 같은 크기로 나란히 놓고 눌러 보는 것이 보조(H22).
- **순서**: 규칙 → 다섯 판 → 점수 → 가장 크게 틀린 판의 해설. 게임의 순서 그대로다.
- **말투**: 마케터의 작업물이 문구다. 장마다 한 줄, 리듬 있는 짧은 문장으로 써야 그 사람의 솜씨가 덱 자체에서 보인다.
- **디자인**: 요즘 마케터와 기획자의 포트폴리오가 가장 많이 쓰는 모습이 칸으로 나눈 격자다. 실험 하나가 칸 하나가 된다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/031-ab-test-portfolio 의 구성과 결정적 장면을 참고해서,
내 주제로 자기 포트폴리오 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
