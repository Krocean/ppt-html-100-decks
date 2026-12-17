# 062. 첫 주에 낼 사고 세 건, 여기서 미리 내고 가세요

**직무 교육** · G. 강의·교육·연수 · 11장 · [전체 목록으로](../../README.md)

![직무 교육 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [062-cs-order-sandbox.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/062-cs-order-sandbox.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [062-cs-order-sandbox_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/062-cs-order-sandbox_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [062-cs-order-sandbox.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/062-cs-order-sandbox.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=062-cs-order-sandbox) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 지어낸 생활용품 온라인 쇼핑몰 고객센터의 교육 담당 선임 상담원
- **청중**: 입사 이틀째인 신입 상담원 여덟 명, 교육실
- **목표**: 주문 관리 화면에서 조회, 배송지 변경, 부분 환불을 혼자 처리하게 하고, 첫 주에 가장 흔한 사고(환불이 두 번 나가는 것)를 미리 겪게 한다
- **주제**: 운영 중인 시스템에서는 연습할 주문이 없어 캡처로만 배우던 환불 처리를, 슬라이드 안에서 진짜처럼 눌리는 주문 관리 화면으로 틀려 가며 배우는 교육

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 교육 담당자가 '다음은 어디를 누를까요?' 하고 묻고 신입이 부른 단추를 그대로 누르면, 슬라이드 안의 주문 관리 화면이 진짜처럼 넘어가다 환불이 두 번 나간 사흘 뒤의 정산 화면에 닿고, '되감기'를 누르면 그 클릭 바로 앞으로 돌아간다.

**정지 슬라이드였다면** 빨간 네모를 친 캡처는 맞는 길 하나만 보여 준다. 틀린 단추를 눌렀을 때 무슨 일이 생기는지, 어디서 되돌릴 수 있는지는 진짜 고객 주문으로 처음 배우게 된다.

**왜 발표 자리여야 하나** 누를 곳을 방이 정하고, 틀린 클릭의 결과를 여덟 명이 같이 본다. 운영 시스템과 달리 여기서는 틀려도 된다. 이 반이 틀린 자리가 파일에 남아 다음 반의 교육 순서와 화면 개선 요청의 근거가 된다.

## 구성

1. 오늘은 틀리러 왔습니다
2. 오늘 배울 업무 셋과 연습 약속
3. 화면 둘러보기: 주문 목록
4. 실습 1: 주문 조회와 본인 확인
5. 실습 2: 배송지 변경과 출고 분기
6. 실습 3: 부분 환불과 귀책 계산
7. 사고 셋 재현: 이중 환불과 사흘 뒤 정산
8. 되감기: 그 클릭 앞에서 바른 순서로
9. 혼자 해 보기: 3분 실전 미션
10. 이 반이 틀린 자리와 지난 반 비교
11. 책상 순서표와 막히면 부를 사람

## 쓰인 기능

`PH.keep` · `PH.ring` · `PH.timer` · `pptHtml.gotoSlide`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 업무 화면의 복제물이 슬라이드 안에서 실제로 눌리고 상태가 바뀐다(H10). 사고 직전으로 되감는다(H12).
- **순서**: 업무를 찾고, 따라 누르고, 혼자 해서 확인하는 순서가 그대로 차례다.
- **말투**: 좋은 업무 교본은 순서와 금지를 짧게 적는다. '출고 뒤에는 누르지 않는다'처럼 누구나 따라 하게.
- **디자인**: 관리 화면의 표, 상태 표지, 숫자 칸이 곧 교재다. 덱의 나머지 장도 같은 화면의 말씨로 맞춘다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/062-cs-order-sandbox 의 구성과 결정적 장면을 참고해서,
내 주제로 직무 교육 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
