# 058. 진로를 못 정했다면 두 노선이 겹치는 역부터

**진로·진학 설명회** · F. 초중고 수업 · 9장 · [전체 목록으로](../../README.md)

![진로·진학 설명회 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [058-subject-transit-map.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/058-subject-transit-map.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [058-subject-transit-map_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/058-subject-transit-map_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [058-subject-transit-map.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/058-subject-transit-map.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=058-subject-transit-map) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 가온들고등학교 1학년 부장 교사(과목 선택 담당)
- **청중**: 1학년 학생과 학부모 120명, 강당
- **목표**: 2학년 선택 과목 수요 조사 전에, 희망 진로에서 과목으로 가는 길을 이해시키고 진로를 못 정한 학생도 고를 수 있게 한다
- **주제**: 고1 대상 선택 과목 설명회. 객석에서 부른 희망 계열을 누르면 3년 과목 노선도에 길이 켜지고, 둘을 누르면 겹치는 과목이 남는다

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 객석의 학부모가 '간호학과요', 옆의 학생이 '컴퓨터공학이요' 하고 부르면 선생님이 두 계열을 누르고, 과목 노선도에 두 색의 노선이 2학년 1학기부터 3학년 2학기까지 켜지며 두 노선이 겹치는 역(과목)만 굵게 남아서, 아직 못 정한 학생이 먼저 고를 과목이 보인다.

**정지 슬라이드였다면** 계열별 권장 과목 표를 열두 장 넘기거나 여든 쪽 안내 책자를 나눠 준다. 객석에서 나온 조합에 답하는 일, 두 희망이 겹치는 곳을 보여 주는 일이 없다.

**왜 발표 자리여야 하나** 어떤 계열을 누를지는 객석이 부른다. 강당 전체가 '내 경우'의 답을 같이 듣는다. 설명회에서 많이 불린 조합이 파일에 남아 학급 상담의 자료가 된다.

## 구성

1. 갈림길: 지금 어디에 서 계신가요
2. 3년 과목 노선도 전체
3. 첫째 길: 진로를 정한 학생의 노선
4. 둘째 길: 두 노선이 겹치는 환승역
5. 셋째 길: 가장 많은 노선이 지나는 역
6. 세 길이 만나는 학기 시간표와 일정
7. 듣는 사람이 적으면 불리한가요
8. 우리 학교에 없는 과목 환승하기
9. 오늘 객석 집계와 상담 신청 안내

## 쓰인 기능

`SVG 노선도` · `선택 상태(:has(:checked))` · `PH.keep(불린 조합의 횟수)` · `pptHtml.gotoSlide(갈림길에서 고른 길의 장으로, 길 끝에서 갈림길로)` · `data-zoom`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 한 학생의 희망을 넣으면 그 학생의 3년 길이 나온다. 두 희망을 같은 노선도에 나란히 올리는 것이 보조(H22).
- **순서**: '정했다, 둘 사이에서 못 정했다, 전혀 모르겠다'의 세 갈래에서 시작한다. 객석이 선 자리에 따라 다른 길로 가고 길마다 끝이 다르다(노선 하나, 겹치는 역, 가장 많은 노선이 지나는 역). 남은 질문은 세 길이 다시 만난 뒤에 답한다.
- **말투**: '아직 못 정하셨으면 이 과목부터 보시면 됩니다'처럼 권하고 되묻는 상담의 말.
- **디자인**: 지하철 노선도. 학기가 역이고 계열이 노선 색이다. 겹치는 역은 환승역으로 그린다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/058-subject-transit-map 의 구성과 결정적 장면을 참고해서,
내 주제로 진로·진학 설명회 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

법·제도·교과 내용처럼 사실에 기대는 주제를 다루는 발표 예시입니다. 전문 자문이 아니며, 등장하는 인물·단체·사례는 지어낸 것입니다. 실제로 쓰기 전에 최신 기준을 확인하세요. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
