# 011. ‘확인해서 다시 보고드리겠습니다’ 대신 그 숫자를 누릅니다

**주간·월간 실적 보고** · B. 회사 보고·기획 · 3장 · [전체 목록으로](../../README.md)

![주간·월간 실적 보고 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [011-weekly-report-drilldown.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/011-weekly-report-drilldown.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [011-weekly-report-drilldown_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/011-weekly-report-drilldown_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [011-weekly-report-drilldown.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/011-weekly-report-drilldown.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=011-weekly-report-drilldown) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 원두 구독 서비스 '아침볶음' 그로스팀 대리
- **청중**: 월요일 9시 주간 회의의 본부장과 팀장 여섯 명
- **목표**: 지난주 신규 구독이 18% 빠진 이유를 회의 안에서 끝내고, 못 끝낸 숫자는 다음 주 숙제로 남기려고
- **주제**: 원두 구독 서비스의 49주차 주간 실적 보고. 신규 구독이 18% 빠진 이유는 광고가 아니라 수·목 이틀의 간편결제 오류였다

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 본부장이 회사 양식 그대로인 주간 보고 장의 빨간 숫자를 가리키며 ‘왜 빠졌어?’ 하고 묻자 발표자가 그 칸을 누르고, 표가 같은 자리에서 유입 경로 → 결제 단계 → 요일로 세 번 내려가 ‘수·목 간편결제 오류’ 한 줄에 닿아, 청중은 ‘확인해서 다시 보고드리겠습니다’를 듣지 않고 다음 숫자로 넘어간다.

**정지 슬라이드였다면** 질문이 어느 숫자에 떨어질지 모르니 원인 장을 숫자마다 미리 만들 수 없다. 부록 수십 장을 뒤지거나 다음 주로 미루게 되고, 미룬 것은 대개 잊힌다.

**왜 발표 자리여야 하나** 어느 숫자를 파고들지는 그 자리의 윗사람이 정한다. 끝까지 내려가도 답이 안 나온 숫자에는 ‘숙제’ 표시를 찍어 파일에 남기고, 다음 주 보고는 그 숙제의 답으로 시작한다. 회사 양식(로고, 결재란, 쪽 번호)은 보통 PowerPoint 도형 그대로이고 표가 놓인 자리만 살아 있어서, 양식을 바꿀 수 없는 회사에서도 쓸 수 있다.

## 구성

1. 이번 주 한 줄
2. 지표 표
3. 다음 주

## 쓰인 기능

`job 파일 pages[].slide / area (기존 덱의 본문 자리에 넣기)` · `HTML 위에 올린 PowerPoint 도형` · `PH.keep` · `data-tip` · `data-zoom`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 주간 보고는 회사 양식이 정해져 있는 장르다. 양식은 두고 본문 자리 하나만 살리는 것이 이 장르에서 가장 현실적인 쓰임이고, 그 안에서 하는 일이 눌러 내려가기(H09)다.
- **순서**: 전체 숫자 → 원인 한 점 → 다시 전체와 다음 주. 주간 보고의 호흡이 줌 인이다.
- **말투**: 합니다체, 숫자와 결론 먼저. 주간 보고를 가장 잘하는 사람은 첫 문장에 원인을 말한다.
- **디자인**: 일부러 평범한 회사 PPT 양식(로고, 제목 줄, 결재란, 쪽 번호)이 바탕이다. 양식이 평범할수록 살아 있는 표 한 칸이 돋보인다. 살아 있는 자리의 표도 양식의 선과 글꼴을 따라 원래 그 장에 있던 표처럼 보이게 한다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/011-weekly-report-drilldown 의 구성과 결정적 장면을 참고해서,
내 주제로 주간·월간 실적 보고 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
