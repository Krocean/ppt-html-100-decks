# 079. 이 화면을 깨뜨려 보세요: 빵집 주문 앱 시안

**디자인 시안 발표** · H. 개발·데이터·디자인 · 10장 · [전체 목록으로](../../README.md)

![디자인 시안 발표 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [079-bakery-app-prototype.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/079-bakery-app-prototype.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [079-bakery-app-prototype_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/079-bakery-app-prototype_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [079-bakery-app-prototype.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/079-bakery-app-prototype.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=079-bakery-app-prototype) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 디자인 스튜디오의 프로덕트 디자이너
- **청중**: 동네 빵집 서른 곳이 함께 쓰는 예약 주문 앱의 운영 담당자, 점주 대표 둘, 개발 리드
- **목표**: 홈과 상품 상세 화면의 새 시안을 승인받고, 문구 수정은 그 자리에서 끝낸다
- **주제**: 빵집 예약 주문 앱의 홈·상세 화면 리디자인 시안. 예쁜 견본 데이터가 아니라 가장 긴 가게 이름, 사진 없는 상품, 가장 큰 글씨, 빈 목록을 넣어도 버티는지를 보여 주는 발표

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 점주가 '저희 가게 이름은 스물두 자인데요' 하자 디자이너가 '최악의 경우' 손잡이를 끝까지 올리고, 시안 속 가게 이름이 길어지고 사진이 빠지고 글씨가 가장 커지고 목록이 비는데도 화면이 깨지지 않고 다시 짜이는 것을 같은 휴대폰 틀 안에서 본다.

**정지 슬라이드였다면** 그림 시안과 화면을 이어 붙인 프로토타입은 디자이너가 고른 데이터로만 존재한다. '이름이 길면요?', '사진이 없으면요?'에는 '고려하겠습니다'로 답하게 되고, 개발이 끝난 뒤에야 깨진 화면을 본다.

**왜 발표 자리여야 하나** 최악의 경우가 무엇인지는 그 자리의 점주가 가장 잘 안다. 그들이 부른 경우를 넣어 보고, 고쳐 달라는 문구는 그 자리에서 고쳐 파일에 남긴다. 승인이 '믿고 맡긴다'가 아니라 '봤다'가 된다.

## 구성

1. 한 줄 약속: 어떤 가게, 어떤 빵이 들어와도 같은 화면
2. 지금의 화면: 점주와 손님이 불편해하는 세 군데
3. 새 홈: 눌리는 화면으로 처음 보기
4. 상태 넷: 불러오는 중, 비었음, 오류, 품절
5. 깨뜨려 보기: 최악의 경우 손잡이와 청중이 부른 경우
6. 지금의 화면에 같은 최악을 넣으면
7. 상세에서 주문까지: 눌러서 끝까지 가기
8. 큰 글씨, 어두운 화면, 한 손으로 닿는 범위
9. 오늘 정한 것과 남은 것: 그 자리에서 고친 문구가 남는다
10. 다음: 개발 넘김과 일정

## 쓰인 기능

`PH.keep` · `PH.kept` · `연필(편집)` · `pptshow` · `data-zoom`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 여기서 바꾸는 가정은 숫자가 아니라 데이터다(이름 길이, 사진 유무, 글씨 크기, 개수). 가정을 바꾸면 화면 배치가 그 자리에서 다시 계산된다. 보조 H10: 시안이 그림이 아니라 진짜 배치 엔진으로 도는 화면이다.
- **순서**: 지금의 화면(무엇이 불편한가), 새 시안, 그리고 다음(일정과 남은 결정).
- **말투**: 시안 발표를 잘하는 디자이너는 화면이 말하게 한다. 한 장에 한 줄, 화면이 주어인 짧은 문장.
- **디자인**: 어두운 바탕 한가운데 휴대폰 하나. 청중의 눈이 시안에만 가야 하고, 깨지는지 안 깨지는지는 큰 제품 화면으로 봐야 보인다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/079-bakery-app-prototype 의 구성과 결정적 장면을 참고해서,
내 주제로 디자인 시안 발표 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
