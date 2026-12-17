# 099. 우리는 왜 7주째 4분 12초에 죽는가

**게임 공략·길드 전략** · J. 생활·행사·취미 · 9장 · [전체 목록으로](../../README.md)

![게임 공략·길드 전략 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [099-raid-phase3-wipe.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/099-raid-phase3-wipe.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [099-raid-phase3-wipe_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/099-raid-phase3-wipe_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [099-raid-phase3-wipe.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/099-raid-phase3-wipe.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=099-raid-phase3-wipe) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 8인 레이드의 공대장
- **청중**: 길드원 일곱(수요일 밤 음성 채팅, 화면 공유)
- **목표**: 7주째 막힌 3페이즈를 이번 주에 넘길 배치를 확정한다
- **주제**: 지어낸 온라인 게임의 8인 레이드 보스 '종지기'. 7주째 같은 시각에 전멸하는 이유를 되감아 찾고 배치를 다시 짠다

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 공대장이 지난주의 전멸을 다시 돌리면 픽셀 맵 위에서 여덟 명이 움직이다 4분 12초에 쓰러지고, 길드원이 '그때 내 보호막은 아직 못 써'라고 하면 그 기술 블록을 시간 줄에서 옮겨 다시 돌린다. 전멸 지점이 사라질 때까지 고친 배치가 이번 주 작전으로 파일에 남는다.

**정지 슬라이드였다면** 그림판 화살표와 '3페이즈에 2시 방향으로 흩어져'라는 말로는 여덟 명의 12초가 한꺼번에 보이지 않는다. 누가 '나 그때 안 돼'라고 하는 순간 정지 그림은 틀린 그림이 되고, 고친 안이 통하는지는 다음 레이드에서 죽어 봐야 안다.

**왜 발표 자리여야 하나** 작전은 공대장 혼자 정하지 못한다. 각자의 재사용 시간과 손버릇이 그 자리에서 나와 배치가 바뀌고, 다시 돌린 결과를 여덟 명이 같이 본다. 확정한 배치가 파일에 남아 레이드 직전에 다시 연다.

## 구성

1. 전적: 7주 21회
2. 보스의 90초
3. 지난주 되감기
4. 원인 1: 보호막 겹침
5. 원인 2: 장판 겹침
6. 조합: 공격 대 지원
7. 새 배치 돌려 보기
8. 역할 카드
9. 이번 주 작전 확정

## 쓰인 기능

`PH.keep(확정 배치, 역할 확인)` · `PH.kept` · `PH.loop(재생, 화면에서 나가면 멈춤)` · `끌기(기술 블록, 자리)` · `pptHtml.keepKeys(재생·멈춤 단축키)`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 보스의 규칙과 여덟 명의 배치를 넣고 돌리면 전멸하는지가 매번 계산된다. 기술 블록을 끌어 옮기는 것이 H16 이다.
- **순서**: 전멸 회고다: 무슨 일이 있었나, 시간순으로, 원인 둘, 다시 안 죽으려면.
- **말투**: 공략 글의 문장이다. '4:12 종소리. 보호막 둘이 겹침. 다음 종에 빈다.' 명사로 끊고 시각을 적는다.
- **디자인**: 지어낸 게임이라 화면을 새로 그려야 하는데, 픽셀 맵과 도트 글자가 그리기 쉽고 가볍고 게임답다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/099-raid-phase3-wipe 의 구성과 결정적 장면을 참고해서,
내 주제로 게임 공략·길드 전략 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
