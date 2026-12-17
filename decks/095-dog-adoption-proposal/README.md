# 095. 반대하실 때마다 각서가 한 줄씩 길어집니다

**부모님·배우자 설득 PPT** · J. 생활·행사·취미 · 8장 · [전체 목록으로](../../README.md)

![부모님·배우자 설득 PPT 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [095-dog-adoption-proposal.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/095-dog-adoption-proposal.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [095-dog-adoption-proposal_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/095-dog-adoption-proposal_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [095-dog-adoption-proposal.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/095-dog-adoption-proposal.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=095-dog-adoption-proposal) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 중학교 2학년 딸
- **청중**: 엄마와 아빠(일요일 저녁, 거실 TV)
- **목표**: 유기견 보호소에서 만난 세 살 믹스견 '보리'의 입양 허락을 받는다
- **주제**: 중학교 2학년이 부모에게 올리는 강아지 입양 품의서. 반대가 나올 때마다 약속이 한 줄씩 늘어난다

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 아빠가 '산책은 결국 내가 시키게 된다'고 하면 딸이 아홉 장의 반대 카드 가운데 그 카드를 뒤집고, 준비한 답(요일별 산책 당번표)이 나오면서 같은 내용이 각서의 조항 한 줄로 내려앉는다. 부모가 조건을 고치자고 하면 그 자리에서 조항의 숫자를 고치고, 마지막에 세 사람이 서명한 각서가 파일에 남는다.

**정지 슬라이드였다면** 반박을 순서대로 다 읽는 PPT 는 부모가 묻지 않은 것까지 변명하는 연설이 된다. 부모가 붙인 조건은 말로 흩어지고, 석 달 뒤에는 '그런 말 한 적 없다'가 된다. 카드에 없는 반대가 나오면 그대로 막힌다.

**왜 발표 자리여야 하나** 반대는 부모의 입에서 나온 순서대로 다뤄진다. 조건을 고치는 사람은 듣는 쪽이다. 카드에 없던 반대는 빈 카드에 받아 적어 숙제로 남기고, 합의한 문장은 서명과 함께 그 파일에 남아 냉장고에 붙일 수 있다.

## 구성

1. 품의서 표지
2. 입양 대상 보리
3. 반대 카드와 실시간 각서
4. 첫해 비용과 용돈 분담
5. 요일별 산책 당번표
6. 최악의 경우 대응안
7. 이행 각서와 세 사람 서명
8. 최종 결재와 다음 할 일

## 쓰인 기능

`PH.keep(뒤집은 카드, 조항, 서명 그림, 판결)` · `PH.kept` · `연필(조항 고치기)` · `pptHtml.gotoSlide(반대 카드에서 근거 장으로)` · `localStorage(장 사이에 조항 넘기기)`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 각서의 조항을 발표 중에 고쳐 합의문을 완성하고 파일에 남긴다. 어느 반대가 나오느냐에 따라 열리는 카드가 달라지는 것이 H05 다.
- **순서**: 주장(입양), 증거(비용과 당번), 반박(반대 카드), 판결(승인, 조건부 승인, 보류)의 순서다. 부모가 재판부다.
- **말투**: 중학생이 '제3조(산책)'처럼 공문의 문장으로 쓰는 것이 웃음이고, 동시에 진지함의 증거다.
- **디자인**: 결재란, 도장, 양식 번호가 있는 품의서. 가족 일을 회사 서류로 만든 어긋남이 이 장르의 맛이다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/095-dog-adoption-proposal 의 구성과 결정적 장면을 참고해서,
내 주제로 부모님·배우자 설득 PPT 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
