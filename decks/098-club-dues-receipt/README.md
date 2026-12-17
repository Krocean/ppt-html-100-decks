# 098. 똑같이 낸 회비, 똑같이 쓰지는 않았습니다

**동창회·동호회 결산** · J. 생활·행사·취미 · 5장 · [전체 목록으로](../../README.md)

![동창회·동호회 결산 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [098-club-dues-receipt.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/098-club-dues-receipt.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [098-club-dues-receipt_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/098-club-dues-receipt_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [098-club-dues-receipt.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/098-club-dues-receipt.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=098-club-dues-receipt) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 주말 배드민턴 동호회의 3년 차 총무
- **청중**: 연말 총회에 나온 회원 17명(전체 22명, 체육관 옆 식당)
- **목표**: 올해 결산을 승인받고, 내년 회비를 어떤 방식으로 걷을지 확정한다
- **주제**: 회원 22명인 배드민턴 동호회의 연말 총회. 월 2만 원을 똑같이 걷던 회비를 내년에도 그렇게 할 것인가

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 총무가 회원 한 사람의 이름을 누르면 그 사람의 올해 영수증(낸 돈, 나온 날에 쓰인 돈)이 찍히고, 회비 방식을 '똑같이'에서 '나온 만큼'으로 바꾸면 스물두 장이 내년 영수증으로 다시 찍히며 누구는 줄고 누구는 는다. 회원들은 저마다 자기 이름이 적힌 영수증을 보고, 가운데 안(기본 회비에 참가비)의 기본 회비를 움직여 다들 받아들일 만한 지점을 찾아, 그 자리의 표결로 내년 방식이 파일에 남는다.

**정지 슬라이드였다면** 결산표는 합계만 맞으면 끝이라 '세 번 나온 사람과 마흔 번 나온 사람이 같은 돈을 냈다'가 보이지 않는다. 세 가지 방식을 표 세 장으로 보여 주면 그 사이의 값을 찾을 수 없고, 각자는 자기 숫자를 암산하다 논의를 놓친다.

**왜 발표 자리여야 하나** 숫자의 주인이 그 방에 앉아 있다. 누가 더 내고 덜 내게 되는지를 모두가 같이 보면서 한 값을 정한다. 정한 방식과 표결 결과가 총회 기록으로 파일에 남는다.

## 구성

1. 그때, 올해 한 줄
2. 그때, 어디에 썼나
3. 지금, 한 사람의 영수증
4. 다음, 내년 회비 방식
5. 다음, 표결과 총회 기록

## 쓰인 기능

`PH.keep(고른 방식, 기본 회비 값, 표결)` · `PH.kept` · `data-zoom(영수증 줄 크게)` · `연필(총회 기록 문구 고치기)`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 결과가 합계가 아니라 그 방에 앉은 회원 한 사람의 이름이 적힌 영수증으로 나온다. 이름을 누르면 그 사람의 한 해가 찍힌다. 회비 방식이라는 가정을 바꾸면 그 영수증들이 다시 찍히는 것이 H01 이다.
- **순서**: 그때(올해 똑같이 걷은 돈이 어디에 쓰였나), 지금(그 결과 한 사람 한 사람은 얼마를 내고 얼마를 썼나), 다음(내년에는 어떻게 걷을 것인가)의 순서다.
- **말투**: 좋은 총무는 담담하게 결론과 숫자부터 말한다. 변명도 농담도 없이 합니다체로.
- **디자인**: 회비의 한 해가 긴 영수증 한 장이고, 회원마다 자기 영수증을 받는다. 고정폭 숫자와 점선, 합계 줄.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/098-club-dues-receipt 의 구성과 결정적 장면을 참고해서,
내 주제로 동창회·동호회 결산 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
