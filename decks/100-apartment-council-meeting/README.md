# 100. 폐회를 누르면 내일 붙일 공고문이 나옵니다

**아파트 입주자 대표회의** · J. 생활·행사·취미 · 10장 · [전체 목록으로](../../README.md)

![아파트 입주자 대표회의 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [100-apartment-council-meeting.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/100-apartment-council-meeting.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [100-apartment-council-meeting_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/100-apartment-council-meeting_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [100-apartment-council-meeting.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/100-apartment-council-meeting.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=100-apartment-council-meeting) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 입주자대표회의 회장(진행)과 관리사무소장(안건 설명)
- **청중**: 동별 대표 아홉 명과 방청하러 온 입주민 십여 명(관리동 회의실)
- **목표**: 안건 넷을 의결하고, 다음 날 승강기에 붙일 결과 공고까지 회의 안에서 끝낸다
- **주제**: 지어낸 612세대 아파트의 11월 정기회의. 승강기 교체, 주차 차단기, 경비 근무 조정, 놀이터 바닥의 네 안건

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 회장이 안건마다 동대표 아홉 명의 이름 옆 찬성·반대·기권을 눌러 가면 과반인 다섯의 선을 넘는 순간 가결 도장이 찍히고, 폐회를 누르면 네 안건의 결과가 게시판에 붙일 공고문 PowerPoint 슬라이드로 생긴다. 방청하던 주민은 회의실을 나가기 전에 무엇이 어떻게 정해졌는지 종이로 본다.

**정지 슬라이드였다면** 손 든 수를 세어 수첩에 적고 며칠 뒤 회의록을 다시 치면 '나는 반대했다'와 '기권 아니었느냐'가 다툼이 된다. 정지 슬라이드는 안건 설명에서 끝나고, 결과 공고는 다른 문서로 처음부터 다시 만든다.

**왜 발표 자리여야 하나** 표결이 모두가 보는 화면에서 이름별로 찍힌다. 수정하자는 말이 나오면 안건 문구를 그 자리에서 고쳐 표결한다. 끝나면 결과가 같은 파일 안의 고칠 수 있는 슬라이드로 남아 바로 인쇄해 붙인다.

## 구성

1. 성원 보고
2. 전회 이행 확인
3. 오늘의 안건과 일정
4. 제1호 승강기 교체 설명
5. 제1호 승강기 교체 표결
6. 제2호 주차 차단기 교체
7. 제3호 경비 근무 조정
8. 제4호 놀이터 바닥 수정·표결
9. 방청 입주민 발언
10. 폐회 및 공고문 생성

## 쓰인 기능

`pptHtml.addShapes("new")` · `pptshapes 이벤트(만들어졌는지 확인)` · `PH.keep(출석, 이름별 표결, 고친 안건 문구)` · `PH.kept` · `연필(수정안 문구)` · `PH.timer(방청 주민 발언 시간)` · `localStorage(안건 장의 표결을 폐회 장으로)`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 회의에서 정한 것이 PowerPoint 도형으로 된 새 슬라이드(공고문)가 된다. 이름별 표결이 파일에 남는 것이 H03 이다.
- **순서**: 회의의 차례가 곧 덱의 차례다: 성원 확인, 안건 넷마다 같은 틀(설명, 질의, 표결)의 되풀이, 의결 정리. 안건 수만큼 같은 장이 반복되는 것이 워크숍과 다르다.
- **말투**: '제3호 안건을 상정합니다', '재적 9명 중 찬성 6명으로 가결'처럼 회의와 공고의 문장이다.
- **디자인**: 승강기 안 게시판에 붙는 관리사무소 공고문의 모습. 큰 제목, 번호 붙은 항목, 그림 기호. 생기는 슬라이드도 같은 모습이어야 한다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/100-apartment-council-meeting 의 구성과 결정적 장면을 참고해서,
내 주제로 아파트 입주자 대표회의 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

법·제도·교과 내용처럼 사실에 기대는 주제를 다루는 발표 예시입니다. 전문 자문이 아니며, 등장하는 인물·단체·사례는 지어낸 것입니다. 실제로 쓰기 전에 최신 기준을 확인하세요. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
