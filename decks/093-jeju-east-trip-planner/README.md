# 093. 가고 싶은 데 22곳, 날짜는 나흘: 오늘 밤에 정한다

**여행 계획 발표** · J. 생활·행사·취미 · 6장 · [전체 목록으로](../../README.md)

![여행 계획 발표 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [093-jeju-east-trip-planner.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/093-jeju-east-trip-planner.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [093-jeju-east-trip-planner_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/093-jeju-east-trip-planner_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [093-jeju-east-trip-planner.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/093-jeju-east-trip-planner.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=093-jeju-east-trip-planner) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 여행 총무를 자처한, 계획 짜기를 좋아하는 친구
- **청중**: 같이 갈 대학 동기 넷(한 집 거실, TV 에 연결)
- **목표**: 3박 4일 일정과 1인 경비를 오늘 밤 안에 확정한다
- **주제**: 대학 동기 다섯의 10월 제주 동쪽 3박 4일. 각자 추천한 스물두 곳을 나흘에 넣는 밤

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 친구가 '거긴 꼭 가야 해'라고 하면 발표자가 그 장소 카드를 둘째 날 칸에 끌어 넣고, 지도의 동선이 다시 그려지면서 그날 이동 시간이 넘쳐 칸이 빨개진다. 다섯이 무엇을 뺄지 그 자리에서 다투고, 정해진 나흘이 파일에 남는다.

**정지 슬라이드였다면** 완성된 일정표는 통보가 된다. '거기도 넣자'가 나오면 지도 앱과 표를 오가며 다시 셈해야 해서 회의가 끊기고, 하나를 넣으면 무엇이 밀리는지 아무도 보지 못한 채 '일단 넣자'로 끝난다.

**왜 발표 자리여야 하나** 다섯이 한 화면 앞에서 넣고 빼며 정한다. 넣자고 한 사람이 그 값(늘어난 운전 시간, 밀려난 곳)을 모두와 같이 본다. 끝나면 확정 일정과 1인 경비가 파일에 남아 단체방에 그대로 올린다.

## 구성

1. 가고 싶은 데 22곳, 날짜는 나흘: 오늘 밤에 정한다
2. 다섯이 던진 후보 22곳, 지도 위에 다 펼쳐 놓았다
3. 넣고 싶으면 넣어 봐, 운전 넘치면 그날이 빨개진다
4. 늦게 오고, 술 안 마시고, 운전하면 1인 경비가 달라진다
5. 끝까지 갈린 두 곳: 이름표 붙여서 다수결로 끝낸다
6. 오늘 밤 확정: 나흘 일정, 1인 경비, 예약 담당자

## 쓰인 기능

`PH.keep(확정 일정, 사람별 조건)` · `PH.kept` · `끌기(pointer events)` · `연필(장소 이름 고치기)`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 장소 카드를 날짜 칸으로 끌면 동선, 이동 시간, 남는 시간이 따라 움직인다. 지도(H15)는 그 결과가 그려지는 곳이다.
- **순서**: 발표가 아니라 정하는 모임이다: 후보를 펼치고, 넣고 빼며 모으고, 확정표로 끝난다.
- **말투**: 친구끼리의 말이다. '야 이거 넣으면 운전 네 시간이야' 같은 말투가 화면 문구에도 그대로 간다.
- **디자인**: 손에 드는 여행 지도의 모습: 등고선, 길, 번호 붙은 핀, 범례. 일정이 지도 위에서 정해지는 덱이다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/093-jeju-east-trip-planner 의 구성과 결정적 장면을 참고해서,
내 주제로 여행 계획 발표 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
