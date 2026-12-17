# 014. 깎으셔도 됩니다. 무엇이 빠지는지만 보고 깎아 주세요

**예산 품의** · B. 회사 보고·기획 · 5장 · [전체 목록으로](../../README.md)

![예산 품의 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [014-budget-approval-cart.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/014-budget-approval-cart.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [014-budget-approval-cart_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/014-budget-approval-cart_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [014-budget-approval-cart.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/014-budget-approval-cart.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=014-budget-approval-cart) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 식품 제조사 '한솥식품' 품질관리팀장
- **청중**: 결재선인 공장장과 재무팀장
- **목표**: 내년도 이물 관리 예산 1억 2천만 원을 품의하고, 깎이더라도 무엇을 지킬지 결재권자와 같이 정하려고
- **주제**: 식품 공장의 내년도 이물 관리 예산 품의. 아홉 항목 1억 2천만 원, 목적은 연 7건인 이물 클레임을 2건으로 줄이는 것

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 공장장이 ‘9천으로 맞춰 와’ 하자 발표자가 한도선을 9천만 원에 놓고 장바구니에서 항목을 빼 보이면, 빠진 항목마다 ‘이것을 빼면 작년 클레임 7건 중 4건의 원인이 남는다’ 같은 잃는 것이 품의서에 붉은 줄로 적히고, 공장장이 직접 고른 조합에 결재 도장을 눌러 찍어 그 품의서가 파일에 남는다.

**정지 슬라이드였다면** 정지 품의서는 원안 하나뿐이다. ‘깎아 와’가 나오면 회의가 끝나고 한 주 뒤 수정안으로 다시 모인다. 깎을 때 무엇을 잃는지는 말로만 전해지고 기록에 남지 않는다.

**왜 발표 자리여야 하나** 한도는 결재권자가 그 자리에서 부르는 숫자다. 결재권자가 직접 넣고 빼서 만든 조합이라 뒷말이 없다. 도장, 날짜, 빠진 항목과 그 대가가 한 장에 남아 나중에 ‘왜 그것을 뺐나’에 답한다.

## 구성

1. 품의 요지
2. 항목 진열대
3. 장바구니와 한도선
4. 결재
5. 붙임

## 쓰인 기능

`PH.keep` · `PH.kept` · `data-tip` · `<dialog>` · `PH.keep 으로 결재 남기기(고른 조합, 도장, 날짜, 빠진 항목의 대가)`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 이 덱의 끝은 계산이 아니라 결재다. 고른 조합과 도장이 파일에 남는 것이 중심이고, 넣고 빼면 총액이 바뀌는 것(H01)은 거기까지 가는 길이다.
- **순서**: 장바구니가 곧 차례다: 항목을 고르고, 자세히 보고, 담아서 결재.
- **말투**: 품의서의 문장. ‘아래와 같이 품의하오니 재가하여 주시기 바랍니다’, 항목과 근거.
- **디자인**: 결재란과 도장이 있는 품의서 양식. 도장이 찍히는 순간이 화면의 사건이 된다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/014-budget-approval-cart 의 구성과 결정적 장면을 참고해서,
내 주제로 예산 품의 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
