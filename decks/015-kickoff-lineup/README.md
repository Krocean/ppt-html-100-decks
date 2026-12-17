# 015. 이 킥오프는 주인 없는 일이 0개가 되어야 끝납니다

**프로젝트 킥오프** · B. 회사 보고·기획 · 6장 · [전체 목록으로](../../README.md)

![프로젝트 킥오프 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [015-kickoff-lineup.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/015-kickoff-lineup.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [015-kickoff-lineup_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/015-kickoff-lineup_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [015-kickoff-lineup.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/015-kickoff-lineup.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=015-kickoff-lineup) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 온라인 서점 '책갈피'의 ‘정기 구독 상자’ 출시 프로젝트 PM
- **청중**: 기획, 개발, 디자인, 물류, 고객센터에서 온 아홉 명
- **목표**: 12주 프로젝트의 일 열네 개마다 정하는 사람과 하는 사람을 그 자리에서 정하고 끝내려고
- **주제**: 온라인 서점의 12주짜리 ‘정기 구독 상자’ 출시 프로젝트 킥오프. 일 열네 개의 주인을 회의 안에서 다 정한다

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 진행자가 일 하나를 부르고 ‘이건 누가 정합니까?’ 하면 손 든 사람의 이름 자석을 그 칸에 끌어다 붙이고, 전광판의 ‘주인 없는 일 14’가 하나씩 줄다가 한 사람에게 여섯 개가 몰리자 그 이름이 붉게 기울어 그 자리에서 나눠 갖고, 0이 되는 순간 선발 명단이 파일에 남는다.

**정지 슬라이드였다면** 채워 온 역할표는 PM 혼자 정한 것이라 당사자가 ‘제가요?’ 한다. 빈 표를 띄우면 회의 뒤 누군가 다시 옮겨 적어야 한다. 한 사람에게 일이 몰린 것은 표를 다 채우고도 아무도 보지 못한다.

**왜 발표 자리여야 하나** 이름이 붙는 순간 당사자가 그 방에 있고 모두가 본다(여럿 앞에서 한 약속). 몰림이 화면에 드러나 그 자리에서 나눈다. 다음 주 회의는 같은 파일을 열어 명단에서 시작한다.

## 구성

1. 킥오프 목표와 제외 범위
2. 관문 넷의 날짜 정하기
3. 선수 아홉 명과 투입 시간
4. 선발 명단: 일 열네 개 배정
5. 팀 약속 셋 정하기
6. 확정 명단과 첫 주에 할 일

## 쓰인 기능

`PH.keep` · `PH.kept` · `끌기(pointer events)` · `PH.timer` · `연필(편집)`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 빈 역할표를 회의 안에서 채워 계획을 완성하고 그대로 남긴다. 투표나 선택(H03)이 아니라 문서를 그 자리에서 고쳐 쓰는 일이다.
- **순서**: 목표를 열고, 일을 펼치고, 사람을 모으고, 명단을 확정한다.
- **말투**: 킥오프를 잘 여는 PM 은 보고하지 않고 진행한다: 호명하고, 묻고, 확정을 외친다.
- **디자인**: 킥오프는 경기 시작이다. 선발 명단판과 전광판의 숫자 하나(주인 없는 일)가 회의의 목표를 계속 보여 준다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/015-kickoff-lineup 의 구성과 결정적 장면을 참고해서,
내 주제로 프로젝트 킥오프 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
