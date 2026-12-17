# 010. 오늘 이 방에서 열두 번째 고양이 카드를 만듭니다

**크라우드펀딩 소개** · A. 창업·투자 · 5장 · [전체 목록으로](../../README.md)

![크라우드펀딩 소개 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [010-twelfth-cat-card.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/010-twelfth-cat-card.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [010-twelfth-cat-card_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/010-twelfth-cat-card_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [010-twelfth-cat-card.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/010-twelfth-cat-card.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=010-twelfth-cat-card) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 협력 보드게임 '골목 고양이 지도'를 만든 두 사람(기획자와 그림 작가)
- **청중**: 펀딩을 열기 전날 보드게임 카페 체험회에 온 마흔 명
- **목표**: 구경하러 온 마흔 명을 같이 만든 사람으로 바꿔, 내일 아침 펀딩이 열릴 때 후원하게 하기
- **주제**: 보드게임을 만든 두 사람이 펀딩 전날 체험회에서, 일부러 비워 둔 열두 번째 고양이 카드를 객석이 손을 들어 고른 조각으로 그 자리에서 완성하고 덱에 섞어 한 차례를 두어 보이는 크라우드펀딩 소개

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 발표자가 '무늬는 무엇으로 할까요' 하고 객석의 손을 세어 가장 많이 든 조각을 누르기를 무늬, 버릇, 재주 세 번 되풀이하면, 오려 낸 종이 조각이 한 겹씩 붙어 열두 번째 고양이 카드가 완성되고 고른 조각에서 이름('담 넘는 고등어')이 지어지며, 그 카드를 뒤집어 덱에 섞고 한 차례를 두면 방금 고른 재주대로 골목 지도의 막힌 길이 열려, 청중은 자기들이 만든 한 장이 진짜 게임 안에서 움직이는 것을 본다.

**정지 슬라이드였다면** 완성된 카드 열두 장의 그림과 리워드 표가 남는다. 청중은 구경꾼으로 남아 '나중에 후원할게요' 하고 흩어지고, 아직 세상에 없는 물건을 사진만으로 믿어야 한다.

**왜 발표 자리여야 하나** 카드 한 장을 마흔 명이 손을 들어 같이 정한다. 완성된 카드는 만든 날짜와 함께 파일에 남아, 제작자가 그 파일을 열어 인쇄소에 보낼 그림으로 옮긴다. 혼자 보는 웹 페이지에서는 '우리 방이 만든 카드'가 생기지 않는다.

## 구성

1. 빈 칸
2. 어떤 게임인가
3. 상자에 든 것
4. 돈과 날짜
5. 열두 번째 카드

## 쓰인 기능

`PH.keep` · `PH.kept` · `CSS 3D 변환(카드 뒤집기)` · `document.startViewTransition` · `ph-frag`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 물건(카드 한 장)의 조각을 골라 바꾸고, 앞뒤로 뒤집어 본다. 무늬 넷, 버릇 넷, 재주 넷이라 예순네 가지 카드가 나온다. 만든 카드가 슬라이드 안의 게임에서 실제로 규칙을 바꾸며 도는 것이 보조(H10).
- **순서**: 열기(빈 칸 하나와 게임 한 차례) → 펼치기(상자에 든 것, 돈과 날짜) → 모으기(손을 들어 조각 고르기) → 확정(카드를 완성해 파일에 남기기).
- **말투**: 체험회의 사회자. '무늬부터 갑니다, 치즈에 손!' 하고 손을 세고, 고른 사람들에게 박수를 청하고, 완성된 카드의 이름을 부른다.
- **디자인**: 보드게임은 종이와 나무로 만든 물건이다. 카드의 조각이 가위로 오린 종이처럼 한 겹씩 붙고, 지도 조각과 나무 말이 탁자 위에 놓인 모습이다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/010-twelfth-cat-card 의 구성과 결정적 장면을 참고해서,
내 주제로 크라우드펀딩 소개 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
