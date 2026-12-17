# 020. 가장 위험해 보이는 곳을 짚어 보십시오. 며칠을 버티는지 나옵니다

**위기 대응·리스크 보고** · B. 회사 보고·기획 · 7장 · [전체 목록으로](../../README.md)

![위기 대응·리스크 보고 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [020-supply-chain-risk-map.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/020-supply-chain-risk-map.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [020-supply-chain-risk-map_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/020-supply-chain-risk-map_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [020-supply-chain-risk-map.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/020-supply-chain-risk-map.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=020-supply-chain-risk-map) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 냉동 간편식 회사 '한끼연구소' 구매·공급망 팀장
- **청중**: 분기 리스크 위원회(대표와 생산, 영업, 재무 임원)
- **목표**: 공급망의 위험 스물세 곳 가운데 내년에 먼저 돈을 쓸 세 곳을 정하려고
- **주제**: 냉동 간편식 회사의 공급망 위험 보고. 위험 격자에서는 구석에 있던 작은 포장재 협력사 한 곳이 제품 14종을 나흘 만에 멈춘다

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 임원이 약도에서 가장 위험해 보이는 곳을 짚어 ‘여기가 멈추면?’ 하면 발표자가 그곳을 꺼서, 거기 매달린 납품 길이 차례로 끊기며 ‘9일 뒤 제품 3종 품절’이 뜨고, 이어 발표자가 위험 격자에서는 구석에 있던 작은 포장재 협력사를 끄자 14종이 나흘 만에 멈추는 것을 보고 회의의 우선순위가 뒤집힌다.

**정지 슬라이드였다면** 확률과 피해의 격자는 위험을 따로 놓인 점으로만 보여 준다. 한 곳이 멈추면 어디까지 번지고 며칠을 버티는지는 점마다 다른 그림이다. 정지 장으로는 한두 개만 보여 줄 수 있고, 그러면 발표자가 고른 답으로 보인다.

**왜 발표 자리여야 하나** 어디를 끌지는 임원이 고른다. 자기 손으로 꺼 본 곳들과 격자의 구석에 있던 곳을 같은 잣대(품절까지 남은 날)로 견줘 봐야 예산의 순서가 바뀐다. 대책(재고 2주분, 둘째 협력사)을 켜고 다시 꺼 보며 고른 세 곳이 파일에 남는다.

## 구성

1. 질문: 스물세 거점 중 어디가 멈추면 가장 아픈가
2. 기존 위험 격자: 확률과 피해로 놓은 스물세 점
3. 공급망 약도: 원료에서 매장까지 서른다섯 길
4. 짚어서 꺼 보기: 끊기는 길과 품절까지 남은 날
5. 뒤집기: 격자 23위 구석의 포장재 협력사
6. 대책 시험: 재고·둘째 협력사·대체 포장
7. 위원회 의결: 내년 먼저 막을 세 곳과 예산

## 쓰인 기능

`SVG 지도 + stroke-dashoffset 전환` · `PH.keep` · `PH.kept` · `data-zoom` · `data-tip` · `ph-frag`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 약도 위에서 짚고 끄고 비교한다. 꺼진 뒤 번지는 것은 규칙으로 계산되는 시뮬레이션(H08)이다.
- **순서**: 질문(어디가 가장 아픈가) → 단서(짚어서 꺼 본 것들) → 뒤집기(구석의 협력사) → 답(먼저 막을 세 곳).
- **말투**: 위험 보고는 형용사가 없어야 한다. 사실, 날짜, 수량. 명사로 끝나는 문장.
- **디자인**: 위험 ‘지도’를 비유가 아니라 진짜 지도로 그린다. 등고선과 범례, 길과 거점.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/020-supply-chain-risk-map 의 구성과 결정적 장면을 참고해서,
내 주제로 위기 대응·리스크 보고 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
