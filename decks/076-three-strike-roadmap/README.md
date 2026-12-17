# 076. 세 번 밀린 기능, 오늘 죽이거나 살립니다

**제품 로드맵** · H. 개발·데이터·디자인 · 4장 · [전체 목록으로](../../README.md)

![제품 로드맵 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [076-three-strike-roadmap.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/076-three-strike-roadmap.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [076-three-strike-roadmap_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/076-three-strike-roadmap_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [076-three-strike-roadmap.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/076-three-strike-roadmap.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=076-three-strike-roadmap) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 매장 예약 관리 서비스(B2B)의 PM
- **청중**: 분기 로드맵 조정 회의의 대표, 영업 이사, 개발 리드, 고객 지원 리드
- **목표**: 3분기를 닫고 4분기 로드맵을 확정한다. 세 분기째 밀려 온 기능 두 건은 오늘 '한다'나 '안 한다'로 끝을 낸다
- **주제**: 1분기부터 분기마다 같은 파일로 열어 온 로드맵 회의의 네 번째 회차. 밀릴 때마다 카드에 테두리가 한 겹씩 쌓였고, 팀이 정한 규칙대로 세 겹이 된 카드는 다음 분기로 그냥 넘어가지 못한다

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> PM 이 '3분기 마감'을 누르면 끝낸 카드는 '했다' 서랍으로 떨어지고 못 끝낸 카드는 4분기 칸으로 미끄러지며 테두리가 한 겹씩 느는데, 이미 세 겹인 카드 두 장은 넘어가지 못하고 경계에 걸려 지난 세 번의 미룬 이유와 그때 말한 날짜를 펼치고, 방이 '이번에는 한다(담당과 달)'나 '안 한다(이유)'를 정해야 풀리며 그 결정이 같은 파일에 한 줄 더 쌓인다.

**정지 슬라이드였다면** 로드맵 슬라이드는 분기마다 새로 그려진다. 밀린 것은 다음 칸에 조용히 다시 적히고, 빠진 것은 흔적 없이 사라진다. 몇 번째 밀리는 것인지, 그때 누가 뭐라고 하며 미뤘는지는 아무도 기억하지 못한 채 같은 기능이 네 번째로 '다음 분기'가 된다.

**왜 발표 자리여야 하나** 미룬 이유를 말했던 사람들이 같은 방에 앉아 자기 말을 다시 읽는다. 걸린 카드는 PM 혼자 풀 수 없고 방이 정해야 풀린다. 그 결정은 지난 세 번의 기록 아래에 쌓여 다음 분기 회의가 거기서 시작한다. 혼자 고치는 웹 문서였다면 조용히 다음 칸으로 옮기면 그만이다.

## 구성

1. 네 번째로 여는 파일
2. 3분기 닫기와 3겹 결정
3. 4분기 도시락
4. 안 하기로 한 서랍

## 쓰인 기능

`PH.keep` · `PH.kept` · `pptshow` · `연필(편집)`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 같은 파일을 분기마다 연다. 지난 세 번의 회의가 남긴 것(밀린 횟수, 미룬 이유, 말한 날짜) 위에서 네 번째 회의가 시작하고, 오늘의 결정이 그 위에 쌓인다. 보조 H03: '한다'의 담당과 달, '안 한다'의 이유가 파일에 남는다.
- **순서**: 분기 회의는 워크숍이다. 지난 분기를 닫으며 열고, 걸린 카드를 펼치고, 한다와 안 한다로 모으고, 새 분기를 확정한다.
- **말투**: 대표와 임원 앞의 보고체. 미뤘다는 말을 돌려 하지 않고 횟수와 날짜로 말한다.
- **디자인**: 분기는 도시락의 한 칸, 기능은 그 안의 타일이다. 벤토 격자라서 칸과 칸 사이의 경계가 또렷하고, 타일이 그 경계를 넘어 미끄러지거나 걸리는 것이 설명 없이 보인다. 겹겹이 쌓인 테두리가 타일의 나이테가 된다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/076-three-strike-roadmap 의 구성과 결정적 장면을 참고해서,
내 주제로 제품 로드맵 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
