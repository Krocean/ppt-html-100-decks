# 006. 오른쪽 위에 우리가 없는 경쟁사 지도

**경쟁사 분석** · A. 창업·투자 · 6장 · [전체 목록으로](../../README.md)

![경쟁사 분석 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [006-competitor-topo-map.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/006-competitor-topo-map.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [006-competitor-topo-map_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/006-competitor-topo-map_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [006-competitor-topo-map.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/006-competitor-topo-map.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=006-competitor-topo-map) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 소규모 카페용 주문·결제 앱 '카운터'의 제품 책임자
- **청중**: 분기 전략 회의에 모인 대표, 영업 리더, 고객 지원 리더 등 여덟 명
- **목표**: 다음 분기에 어떤 카페를 겨냥할지 한 유형으로 정하기
- **주제**: 카페용 주문·결제 앱 회사의 제품 책임자가 분기 전략 회의에서, 청중이 고른 두 기준을 축으로 삼아 경쟁사 여섯 곳과 자기 회사의 자리를 다시 놓으며 이기는 고객과 지는 고객을 가르는 경쟁사 분석

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 발표자가 '축은 여러분이 고르세요' 하고 청중이 부른 기준 둘(월 요금, 고장 났을 때 응대 시간 같은 것)의 칩을 가로축과 세로축에 끌어다 놓으면, 일곱 회사의 점이 미끄러져 자리를 바꾸고 우리 점이 왼쪽 아래로 내려가는 조합도 그대로 드러나, 청중은 발표자가 유리한 축을 골라 온 것이 아님을 확인한다.

**정지 슬라이드였다면** 발표자가 고른 두 축 위에서 우리만 오른쪽 위에 있는 그림 한 장이 된다. 기준이 여덟이면 조합이 스물여덟인데, 그 가운데 유리한 하나만 보여 준다는 의심을 풀 길이 없다.

**왜 발표 자리여야 하나** 축을 청중이 고르기 때문에 믿게 된다. 영업 리더와 고객 지원 리더가 서로 다른 축을 부르면서 '누구에게 팔 것인가'가 회의의 진짜 쟁점으로 떠오르고, 마지막 장의 표결이 파일에 남는다.

## 구성

1. 경고 — 오른쪽 위에 우리가 있는 지도는 믿지 마십시오
2. 경쟁사 지형도 — 축은 여러분이 고르세요
3. 봉우리 하나씩 — 경쟁사별 가격표와 이탈 이유
4. 세 고객의 눈 — 카페 유형별 두 축과 지도
5. 지는 곳과 이기는 곳 — 여덟 기준 승패표
6. 정할 것 — 다음 분기 겨냥 고객 유형 표결

## 쓰인 기능

`끌기(pointer events)` · `PH.keep` · `poll` · `data-tip` · `document.startViewTransition`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 기준 칩을 축에 끌어다 놓으면 일곱 점이 따라 움직인다. 점을 누르면 그 회사의 가격표와 고객이 떠난 이유로 내려가는 것이 보조(H09).
- **순서**: 우리 대 여섯 회사 → 고객이 고르는 기준 → 어느 고객에게서 이기는가의 판정.
- **말투**: 사내 전략 회의의 보고체. 지는 곳을 먼저 말하고 숫자로 끝낸다.
- **디자인**: 경쟁 '지도'를 진짜 지형도로 그린다. 등고선, 좌표 눈금, 범례, 봉우리 이름처럼 적힌 회사 이름. 축이 바뀌면 좌표 눈금의 이름이 바뀐다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/006-competitor-topo-map 의 구성과 결정적 장면을 참고해서,
내 주제로 경쟁사 분석 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
