# 087. 두 분의 통장은 몇 살에 바닥납니까

**보험·재무 설계 상담** · I. 공공·전문직 · 3장 · [전체 목록으로](../../README.md)

![보험·재무 설계 상담 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [087-lifetime-cashflow.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/087-lifetime-cashflow.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [087-lifetime-cashflow_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/087-lifetime-cashflow_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [087-lifetime-cashflow.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/087-lifetime-cashflow.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=087-lifetime-cashflow) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 독립 재무설계사
- **청중**: 서른여섯, 서른넷의 맞벌이 부부(아이 하나, 주택 담보 대출이 있다)
- **목표**: 상품 이야기 전에 부부의 평생 돈 흐름을 같이 그려 '돈이 떨어지는 나이'를 확인하고, 그 나이를 뒤로 미는 방법을 부부가 고르게 한다
- **주제**: 맞벌이 부부가 말하는 인생 계획(둘째, 이사, 퇴직, 부모 간병)을 나이 축에 올려 100세까지의 잔고 곡선을 그리는 첫 상담

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 부부가 '마흔에 둘째를 낳으면요', '쉰다섯에 한 사람이 그만두면요' 하고 말할 때마다 설계사가 그 사건 카드를 나이 축 위 그 나이에 끌어다 놓으면, 100세까지 이어진 잔고 곡선이 그 자리부터 꺾여 다시 그려지고 지면 가운데에 기사 제목처럼 놓인 큰 숫자 '돈이 떨어지는 나이'가 87에서 79로 당겨지는 것을 부부가 말없이 본다.

**정지 슬라이드였다면** 상품 설계서의 해지환급금 표가 된다. 부부의 인생 사건은 상담 중에 나오므로 미리 그려 둘 수 없고, 사건을 놓는 나이를 한 해 옮겼을 때 곡선이 어떻게 달라지는지는 표로 보여 줄 수 없다.

**왜 발표 자리여야 하나** 사건은 부부의 입에서 나오고, 설계사가 두 사람 앞에서 놓는다. 부부가 서로의 계획을 처음 듣는 자리이기도 하다. 놓은 카드와 고른 대책이 파일에 남아 1년 뒤 점검 상담에서 그대로 열어 달라진 것만 고친다.

## 구성

1. 지금
2. 100세까지
3. 뒤로 미는 것

## 쓰인 기능

`PH.keep` · `PH.kept` · `연필(편집)` · `data-zoom`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 사건 카드를 나이 축에 끌어 놓으면 딸린 곡선과 숫자가 따라 움직인다(H16). 카드 하나하나가 가정이다(H01).
- **순서**: 지금에서 마흔, 쉰다섯, 예순다섯, 아흔으로 나이 순서를 따라가는 여정이다.
- **말투**: 권유하고 되묻는 상담가의 말이다. '그만두시면 어떻게 될지 한번 놓아 볼까요.'
- **디자인**: 경제 잡지의 특집 펼침면처럼 짠다. 세리프 제목, 지면 가운데의 큰 숫자 하나(나이), 주석이 달린 선 그래프 하나, 사건 카드는 본문 옆의 짧은 발문처럼 놓인다. 금융 상품 안내서의 빽빽한 표와 반대로 가서, 부부가 자기 삶을 다룬 기사 한 편을 읽는 느낌을 준다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/087-lifetime-cashflow 의 구성과 결정적 장면을 참고해서,
내 주제로 보험·재무 설계 상담 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

공개된 사실과 자료에 기대어 만든 발표 예시입니다. 등장하는 인물·단체·사례는 지어낸 것이고, 수치와 날짜는 실제로 쓰기 전에 원자료로 다시 확인하세요. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
