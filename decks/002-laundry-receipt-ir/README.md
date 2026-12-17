# 002. 저희 숫자를 제일 박하게 다시 계산해 보시죠

**투자 유치 IR 피칭** · A. 창업·투자 · 10장 · [전체 목록으로](../../README.md)

![투자 유치 IR 피칭 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [002-laundry-receipt-ir.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/002-laundry-receipt-ir.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [002-laundry-receipt-ir_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/002-laundry-receipt-ir_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [002-laundry-receipt-ir.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/002-laundry-receipt-ir.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=002-laundry-receipt-ir) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 세탁물 수거·배달 서비스 '문앞세탁'의 대표
- **청중**: 벤처캐피털 파트너 둘과 담당 심사역, 회의실의 세 사람
- **목표**: 시리즈 A 30억 원 투자, 그 전에 단위 경제성 숫자에 대한 합의
- **주제**: 세탁 수거·배달 스타트업이 주문 한 건의 영수증을 화면에 놓고, 투자자가 의심하는 줄을 가장 박한 정의로 바꿔 가며 단위 경제성을 같이 다시 계산하는 IR

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 투자자가 '그 고객 획득 비용, 유료 광고로 온 고객만 보면요?' 하고 물으면 발표자가 주문 한 건의 영수증에서 그 줄을 눌러 박한 정의로 뒤집고, 원래 숫자에 줄이 그어지며 밑줄의 '고객 한 명이 남기는 돈'과 회수 기간이 다시 찍혀 나오고, 미팅 끝에 둘이 합의한 영수증이 고칠 수 있는 PowerPoint 표로 새 슬라이드에 남아 심사역이 투자 심사 보고서에 그대로 붙인다.

**정지 슬라이드였다면** 'LTV÷CAC 4.2배'라는 한 줄만 남고, 어떤 정의로 센 숫자인지는 말로 다툰다. 심사역은 미팅 뒤에 엑셀을 받아 같은 계산을 처음부터 다시 한다.

**왜 발표 자리여야 하나** 어느 줄을 의심하는지는 그 투자자가 정한다. 그 자리에서 합의한 숫자가 PowerPoint 도형으로 파일에 남아, 미팅 뒤에 서로 다른 숫자를 기억하는 일이 없어진다.

## 구성

1. 표지: 30억 원 시리즈 A
2. 문제: 평일 세탁소 접점 0분
3. 해법: 이틀 뒤 새벽 6시 도착
4. 왜 지금: 공장 원가 40% 하락
5. 영수증: 단위 경제성 현장 검증
6. 재주문: 12개월 코호트 39%
7. 성장: 서림구 9개월 흑자와 세 구
8. 경쟁: 반값 물류비 구조
9. 팀: 공장 7년과 배송 5년
10. 요청: 30억 쓰임과 18개월 뒤

## 쓰인 기능

`pptHtml.addShapes` · `pptshapes 이벤트` · `PH.keep` · `ph-frag` · `pptHtml.engine`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 값이 아니라 지표의 정의(전체 평균이냐 유료 채널만이냐, 매출총이익이냐 공헌이익이냐)를 뒤집어 결과를 다시 계산한다. 합의본이 쇼 중에 새 슬라이드가 되는 것이 보조(H04).
- **순서**: IR 의 표준 순서. 문제 → 해법 → 증거(영수증) → 요청.
- **말투**: 투자자 앞의 말투. 단정하고 짧게, 불리한 숫자를 먼저 말한다.
- **디자인**: 단위 경제성은 결국 주문 한 건의 영수증이다. 감열지 영수증의 고정폭 숫자, 점선, 합계 줄이 이 덱의 얼굴이 되고 나머지 장도 같은 종이 위에 놓인다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/002-laundry-receipt-ir 의 구성과 결정적 장면을 참고해서,
내 주제로 투자 유치 IR 피칭 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
