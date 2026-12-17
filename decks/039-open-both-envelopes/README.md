# 039. 누가 먼저 숫자를 말할까요? 동시에 엽시다

**연봉 협상 자료** · D. 취업·커리어 · 4장 · [전체 목록으로](../../README.md)

![연봉 협상 자료 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [039-open-both-envelopes.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/039-open-both-envelopes.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [039-open-both-envelopes_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/039-open-both-envelopes_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [039-open-both-envelopes.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/039-open-both-envelopes.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=039-open-both-envelopes) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 기업용 소프트웨어 스타트업의 고객 성공 매니저 4년 차. 연봉 면담 30분
- **청중**: 대표와 인사 담당. 회의실, 화면 하나
- **목표**: 누가 먼저 숫자를 말하느냐의 눈치 싸움을 없애고, 근거 위에서 두 숫자의 간격을 한 번에 확인한다
- **주제**: 희망 금액과 회사 제시액을 봉투 둘에 따로 넣고 동시에 열어, 시장 범위 위에서 간격을 확인하는 4장짜리 연봉 면담 자료

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 발표자가 시장 범위와 올해 성과를 보여 준 뒤 자기 희망 금액을 화면의 봉투에 넣어 봉하고, 대표에게도 다른 봉투에 숫자를 넣게 한 다음 '같이 열기'를 누르면, 봉투 둘이 한꺼번에 열리며 두 숫자가 시장 범위 띠 위에 동시에 찍히고 그 사이 간격이 금액으로 뜬다.

**정지 슬라이드였다면** 범위 위에 내 점 하나를 찍은 그림이 된다. 먼저 숫자를 말한 쪽이 기준점이 되는 문제는 그대로 남고, 회사의 숫자는 화면에 들어올 자리가 없다.

**왜 발표 자리여야 하나** 두 사람이 한 화면 앞에 있어야 성립한다. 대표의 숫자는 그 자리에서만 나온다. 열린 두 숫자와 그날 정한 다음 단계가 파일에 남아 6개월 뒤 다시 만날 때 그대로 열린다.

## 구성

1. 초대장
2. 근거
3. 같이 열기
4. 간격 다루기

## 쓰인 기능

`PH.keep` · `PH.kept` · `가린 숫자 입력칸(input type=password, 숫자 전용)` · `연필(편집)`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 두 사람이 서로 가린 채 숫자를 넣고 한꺼번에 연다(H23). 맞히는 내기가 아니라 먼저 말한 쪽이 기준점이 되는 일을 막는 장치다. 열린 두 숫자와 그날 정한 다음 단계가 파일에 남는다(H03).
- **순서**: 질문('내 숫자는 얼마인가') → 단서(시장 범위, 성과) → 뒤집기(동시에 열기) → 답(간격과 다음 단계). 숫자를 끝까지 감추는 구성이다.
- **말투**: 단정하고 짧게, 최상급 없이. 요구가 아니라 근거로 들리게 하려면 이 말투여야 한다.
- **디자인**: 두꺼운 종이, 가는 테두리, 봉투 둘. 면담을 통보가 아니라 초대로 만든다. 숫자를 가리는 일이 '봉한 봉투'라는 누구나 아는 물건이 되어 설명이 필요 없다. 꽃무늬나 장식은 쓰지 않고 종이와 글자만 쓴다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/039-open-both-envelopes 의 구성과 결정적 장면을 참고해서,
내 주제로 연봉 협상 자료 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
