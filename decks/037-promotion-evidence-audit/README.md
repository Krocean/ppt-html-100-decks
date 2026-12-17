# 037. 제 말은 전부 빼고, 기록만 남겨 보겠습니다

**승진·성과 심사 발표** · D. 취업·커리어 · 10장 · [전체 목록으로](../../README.md)

![승진·성과 심사 발표 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [037-promotion-evidence-audit.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/037-promotion-evidence-audit.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [037-promotion-evidence-audit_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/037-promotion-evidence-audit_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [037-promotion-evidence-audit.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/037-promotion-evidence-audit.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=037-promotion-evidence-audit) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 가전 렌탈 회사 고객지원팀 과장. 차장 승진 심사 발표 7분, 질의 5분
- **청중**: 승진 심사위원 다섯. 다른 본부 임원이 섞여 있어 이 사람의 일을 모른다
- **목표**: 자기 평가가 아니라 남이 남긴 기록으로 승진 요건을 채웠음을 보인다
- **주제**: 숫자로 증명하기 어려운 지원 부서 과장이, 성과 열두 건을 증거의 종류(내 말, 동료의 말, 고객 문서, 시스템 기록)로 걸러 보이는 승진 심사 발표

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 심사위원이 '그건 본인 평가 아닙니까' 하면 발표자가 증거의 엄격도를 한 칸 올리고, 내 말뿐인 성과와 동료의 말뿐인 성과가 차례로 화면에서 빠져도 시스템 기록과 고객이 쓴 문서로 확인되는 성과가 목표 다섯 중 넷에 남는 것을 심사위원이 본다.

**정지 슬라이드였다면** 달성률 표 한 장과 '근거 자료는 별첨'이 된다. 어느 숫자가 누구의 말에 기대는지 구분되지 않고, 의심하는 정도가 서로 다른 심사위원에게 맞출 수 없다.

**왜 발표 자리여야 하나** 엄격도를 어디까지 올릴지는 심사위원의 의심이 정한다. 남은 성과를 누르면 원본 문서의 그 줄이 확대되어, 별첨을 뒤지지 않고 그 자리에서 확인이 끝난다.

## 구성

1. 제 말은 전부 빼고, 기록만 남겨 보겠습니다
2. 심사 쟁점은 목표 달성, 본인 기여, 차장 직무 수행 셋입니다
3. 작년에 확정된 목표 다섯 중 넷을 달성했고 하나는 미달했습니다
4. 내 말과 동료의 말을 빼도 목표 넷의 외부·시스템 기록이 남습니다
5. 증거 1: 7일 재문의 비율이 8개 분기 연속 내려 11.8%가 됐습니다
6. 증거 2: 대형 거래처가 야간 대응과 186대 연장을 공문으로 남겼습니다
7. 증거 3: 지도한 후임 셋이 독립 QA 89.3점을 달성하고 1년 뒤도 유지했습니다
8. 미달한 목표 5: 외부 결함으로 1.6%p 못 미쳤으나 재발 방지 규칙을 남겼습니다
9. 예상 반론 셋: 운·팀 실적·지속성 모두 대조 기록으로 답합니다
10. 차장 직급 기준표의 핵심 요건 셋이 시스템 기록만으로 충족됩니다

## 쓰인 기능

`data-zoom` · `펜` · `pptHtml.gotoSlide` · `PH.keep`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 성과 목록을 증거의 종류로 걸러 보는 것이 중심이다(H09). 남은 것은 원본 서류를 확대해 해당 줄을 짚는다(H17).
- **순서**: 주장('차장의 일을 이미 하고 있다') → 증거 → 예상 반론 → 판단을 구함. 심사는 재판의 순서와 같다.
- **말투**: 쟁점, 판단, 이유로 쓴다. 자랑처럼 들리지 않고 심사위원이 채점표에 옮겨 적기 쉽다.
- **디자인**: 감사 보고서의 모습이다. 얇은 선의 표, 고정폭 숫자, 주석 번호. 성과 열두 건이 표의 줄이고 '증거의 종류'가 열 하나다. 엄격도를 올리면 줄에 가는 취소선이 그어지고 아래 합계가 다시 적힌다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/037-promotion-evidence-audit 의 구성과 결정적 장면을 참고해서,
내 주제로 승진·성과 심사 발표 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
