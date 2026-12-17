# 094. 15분만 줘. 네 최애가 될 사람을 찾아 줄게

**최애 영업 PPT** · J. 생활·행사·취미 · 7장 · [전체 목록으로](../../README.md)

![최애 영업 PPT 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [094-band-bias-pitch.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/094-band-bias-pitch.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [094-band-bias-pitch_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/094-band-bias-pitch_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [094-band-bias-pitch.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/094-band-bias-pitch.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=094-band-bias-pitch) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 지어낸 5인조 밴드의 팬 3년 차 직장인
- **청중**: 덕질에 관심이 없는 친구 넷(생일 모임 뒤 집에서)
- **목표**: 넷 가운데 한 명이라도 입덕시켜 다음 달 공연에 같이 갈 사람을 만든다
- **주제**: 지어낸 5인조 밴드 '오후 네 시'를 친구 넷에게 영업하는 15분. 친구마다 다른 입구를 찾아 준다

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 발표자가 친구 한 명을 지목해 '너는 뭐에 약해?'라고 묻고 그 친구가 고른 약점 둘을 누르면, 다섯 장의 포토카드가 뒤집히며 그 친구의 최애가 될 멤버와 '이 순서로 세 개만 봐'가 나오고, 카드에 친구 이름이 적혀 바인더에 꽂힌다. 넷을 다 돌면 오늘의 영업 실적이 집계된다.

**정지 슬라이드였다면** 준비한 순서대로 다 보여 주는 영업은 취향이 다른 친구에게 먹히지 않는다. 끝나고 '그래서 뭐부터 봐?'라는 물음에 사람마다 다른 답을 줄 수 없고, 다섯 멤버를 다 설명하다 15분이 지난다.

**왜 발표 자리여야 하나** 대답하는 사람이 방에 있는 친구다. 넷의 결과가 한 바인더에 쌓여 서로 견주며 놀린다. 다음 모임에서 파일을 열면 누가 누구에게 넘어갔는지, 숙제 세 개를 봤는지가 남아 있다.

## 구성

1. 표지: 오늘 밤 영업 목표
2. 30초 소개: 밴드 오후 네 시
3. 약점 고르기: 여섯 중 둘
4. 다섯 멤버: 포토카드 뒤집기
5. 맞춤 처방: 이 순서로 세 개만
6. 예상 거절 셋과 준비한 답
7. 포토카드 바인더와 영업 실적

## 쓰인 기능

`PH.keep(친구별 결과, 영업 실적)` · `PH.kept` · `pptHtml.gotoSlide(예상 거절 장으로 건너뛰기)` · `CSS 3D(포토카드 뒤집기)`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 친구 한 사람의 약점을 넣으면 그 사람의 최애와 볼 순서가 나온다. 결과가 이름과 함께 남는 것이 H03 이다.
- **순서**: 약점을 고르고, 멤버 카드를 자세히 보고, 바인더에 담는다. 카탈로그의 순서다.
- **말투**: 영업은 광고다. 멤버 한 사람이 한 줄 카피의 주어가 된다: '이 사람은 2절에서 웃는다.'
- **디자인**: 팬이 직접 만든 소책자와 포토카드 바인더의 모습. 지어낸 밴드라 사진 대신 그림 포토카드가 자연스럽다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/094-band-bias-pitch 의 구성과 결정적 장면을 참고해서,
내 주제로 최애 영업 PPT 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
