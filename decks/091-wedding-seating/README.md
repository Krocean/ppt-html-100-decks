# 091. 이름을 누르면 당신에게만 쓴 한 줄이 나옵니다

**결혼식 식순·하객 안내** · J. 생활·행사·취미 · 4장 · [전체 목록으로](../../README.md)

![결혼식 식순·하객 안내 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [091-wedding-seating.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/091-wedding-seating.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [091-wedding-seating_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/091-wedding-seating_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [091-wedding-seating.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/091-wedding-seating.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=091-wedding-seating) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 신랑·신부와 접수대를 맡은 신부의 사촌 동생, 식이 시작되면 사회자
- **청중**: 레스토랑을 빌린 작은 결혼식의 하객 64명(여덟 테이블)
- **목표**: 하객이 좌석표 앞에 줄 서지 않고 자리를 찾고, 처음 보는 옆자리 사람이 누구인지 알고 앉게 한다
- **주제**: 10월의 토요일, 하객 64명을 여덟 테이블에 앉히는 작은 결혼식의 로비 화면이자 식순 화면

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 하객이 접수대 화면에서 성의 첫 자음을 누르고 제 이름을 고르면 좌석표에서 한 테이블이 밝아지고, 같은 테이블 사람들이 '신부 대학 동기', '신랑 외삼촌'처럼 관계와 함께 뜨며, 신랑·신부가 그 사람에게만 쓴 한 줄이 나온다. 하객은 줄 서지 않고, 누구 옆에 앉는지 알고 들어간다.

**정지 슬라이드였다면** 64명의 이름을 한 장에 깨알같이 적은 좌석표 앞에 사람이 몰린다. 한 사람에게만 쓴 인사는 넣을 자리가 없고, 같은 테이블 사람이 누구인지는 앉아서 어색하게 물어야 한다. 전날 바뀐 자리는 인쇄물에 반영하지 못한다.

**왜 발표 자리여야 하나** 같은 파일이 로비에서는 자리 찾기, 식장에서는 사회자가 넘기는 식순, 피로연에서는 신랑·신부가 테이블을 돌며 누르는 소개 화면이 된다. 이름을 고를 때마다 '도착'이 파일에 남아 사회자가 누가 아직 안 왔는지 보고 시작을 정하고, 식이 끝나면 온 사람 이름만으로 짜인 감사 인사가 방명록으로 남는다.

## 구성

1. 로비 이름 찾기
2. 식순
3. 테이블 인사
4. 감사 인사

## 쓰인 기능

`PH.keep(도착 기록)` · `PH.kept` · `pptshow(식순 장으로 돌아올 때 지금 순서 표시)` · `localStorage(같은 쇼 안에서 장 사이에 도착 명단 넘기기)`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 하객이 자음 판에서 제 이름을 찾는 한 동작이 덱의 중심이다. 좌석표(H15)는 찾은 결과가 나타나는 판이다.
- **순서**: 하객이 따라 하는 순서가 곧 차례다: 이름 찾기, 자리로 가기, 식순 따라가기, 온 사람 확인.
- **말투**: 잘 쓴 청첩장과 자리 카드는 받는 사람의 이름을 부르고 그 한 사람에게 말한다. 64명에게 한 줄씩 쓴다.
- **디자인**: 청첩장과 같은 종이 색, 같은 글꼴, 같은 꽃 그림이 로비 화면까지 이어져야 결혼식의 한 벌로 보인다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/091-wedding-seating 의 구성과 결정적 장면을 참고해서,
내 주제로 결혼식 식순·하객 안내 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
