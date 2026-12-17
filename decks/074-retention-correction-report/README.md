# 074. 정정합니다: 재구매율은 오르지 않았습니다

**데이터 분석 보고** · H. 개발·데이터·디자인 · 7장 · [전체 목록으로](../../README.md)

![데이터 분석 보고 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [074-retention-correction-report.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/074-retention-correction-report.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [074-retention-correction-report_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/074-retention-correction-report_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [074-retention-correction-report.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/074-retention-correction-report.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=074-retention-correction-report) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 반찬 정기배송 서비스의 데이터 분석가
- **청중**: 월간 경영 회의의 대표, 마케팅 리드, 운영 리드
- **목표**: 지난달 '재구매율 상승' 보고를 정정하고, 신규 가입 채널 예산을 다시 나누는 결정을 받는다
- **주제**: 전체 재구매율은 올랐는데 가입 시기별로 쪼개면 모든 줄이 내렸다. 오른 것은 재구매율이 아니라 오래된 고객의 비중이었고, 진짜 문제는 신규 가입 감소였다는 정정 보고

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 대표가 '신규만 따로 보면요?' 하고 묻자 분석가가 그 자리에서 표를 가입 시기로 쪼개고, 전체에서는 위를 가리키던 화살표가 쪼갠 줄마다 전부 아래로 뒤집히며, 이어서 청중이 부르는 다른 기준으로도 쪼개 본다.

**정지 슬라이드였다면** 뒤집히는 순간 한 번은 슬라이드 두 장으로 보여 줄 수 있다. 그러나 '지역으로 보면요?', '채널로 보면요?' 같은 다음 질문에는 '확인해서 다시 보고드리겠습니다'로 돌아가고, 정정 보고를 듣는 사람의 의심이 그 자리에서 풀리지 않는다.

**왜 발표 자리여야 하나** 어떤 기준으로 쪼갤지는 회의실에서 나온 질문이 정한다. 답을 본 조건 조합이 '회의에서 확인한 것' 목록으로 파일에 남아, 결정의 근거가 회의록 대신 덱에 붙어 다닌다.

## 구성

1. 1면 정정: 재구매율은 오르지 않았습니다
2. 지난 보고와 그 한계
3. 쪼개 보기: 살아 있는 표
4. 왜 전체만 올랐나: 구성비 착시
5. 진짜 문제: 두 채널 신규 급감
6. 정할 것: 11월 채널 예산 재배분
7. 회의 확인 기록과 분석의 한계

## 쓰인 기능

`PH.keep` · `PH.kept` · `data-zoom` · `data-tip` · `pptHtml.gotoSlide`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 표를 기준별로 쪼개고, 정렬하고, 줄을 눌러 한 단계 내려가는 것이 보고의 몸통이다. 보조 H03: 회의에서 확인한 조건 조합이 파일에 남는다.
- **순서**: 정정 보고는 답부터 말해야 한다. 틀렸다는 결론, 이유 셋, 자료, 그리고 정할 것.
- **말투**: 정정 보고는 분석가가 학술 발표처럼 말할 때 믿긴다. 이 숫자가 말해 주는 것과 말해 주지 않는 것을 가르고, 지난 보고의 한계를 먼저 말하고, '올랐다' 대신 '이 기준으로 보면 올랐다'고 한정해서 말한다. 결론을 먼저 두는 순서(S01)는 그대로다.
- **디자인**: 덱 전체가 정정 보도다. 1면 머리기사 '재구매율 상승은 착시였다', 단 나눔, 얇은 괘선의 표. 신문의 정정란이 주는 무게를 빌린다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/074-retention-correction-report 의 구성과 결정적 장면을 참고해서,
내 주제로 데이터 분석 보고 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
