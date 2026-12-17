# 051. 환율이 '올랐다'는데 왜 원화 값은 '내렸다'고 하죠?

**개념 설명 수업(선생님)** · F. 초중고 수업 · 6장 · [전체 목록으로](../../README.md)

![개념 설명 수업(선생님) 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [051-exchange-rate-chalkboard.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/051-exchange-rate-chalkboard.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [051-exchange-rate-chalkboard_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/051-exchange-rate-chalkboard_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [051-exchange-rate-chalkboard.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/051-exchange-rate-chalkboard.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=051-exchange-rate-chalkboard) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 바람골중학교 3학년 사회 교사(같은 수업을 다섯 반에 한다)
- **청중**: 3학년 4반 26명, 교실의 큰 화면 앞
- **목표**: '환율이 오른다 = 원화 값이 내린다'를 외우지 않고 제 말로 설명하게 한다
- **주제**: 중3 사회 환율 첫 시간. 다섯 줄짜리 설명 '환율이 오르면 누가 웃고 누가 우나'를, 질문이 나온 줄 사이만 벌려 가며 가르친다

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 학생이 '둘째 줄에서 셋째 줄이 왜 돼요?' 하고 물으면 선생님이 그 줄 사이의 틈을 누르고, 두 줄이 위아래로 벌어지며 건너뛴 작은 단계(1달러짜리 과자가 1,000원에서 1,400원이 되는 셈)가 끼어 펴지고, 반이 고개를 끄덕이면 다시 접혀 다섯 줄로 돌아가면서 틈 옆에 '4반이 연 곳' 표시가 남는다.

**정지 슬라이드였다면** 중간 단계를 미리 다 넣으면 서른 장이 되어 이미 아는 학생이 지루하고, 다섯 줄만 넣으면 질문이 나올 때마다 칠판으로 가야 한다. 질문이 나온 틈만 그 깊이만큼 열고, 본 뒤에 다시 다섯 줄로 되감아 전체 흐름을 되찾는 일을 잃는다.

**왜 발표 자리여야 하나** 어느 틈을 열지는 그 반에서 나온 질문이 정한다. 반마다 연 틈이 파일에 쌓여서 다음 반 수업과 다음 시간 복습이 '지난 반이 막힌 곳'에서 시작한다.

## 구성

1. 질문 한 줄: 환율이 오르면 원화 값은?
2. 다섯 줄과 네 개의 틈
3. 거꾸로: 환율이 내리면?
4. 누가 웃고 누가 우나
5. 오늘 우리 반이 연 틈
6. 한 줄 정리와 확인 문제

## 쓰인 기능

`PH.keep(반별로 연 틈)` · `단계 상태(다음·되감기)` · `pptshow(돌아오면 접힌 다섯 줄로)` · `펜(예상 못 한 질문)`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 설명을 한 줄씩 열고, 틈을 벌려 더 작은 단계로 내려갔다가 다시 접어 되돌리는 것이 덱의 전부다. 반별로 연 틈이 남는 것이 보조(H03).
- **순서**: 다섯 줄(큰 그림)에서 한 틈(한 점)으로 들어갔다가 다시 다섯 줄로 나온다.
- **말투**: '여기서 왜 그럴까?' 하고 묻고 기다리는 교사의 말. 화면의 줄도 설명문이 아니라 말로 읽히는 짧은 문장.
- **디자인**: 한 줄씩 쓰이는 판서의 속도를 닮아야 한다. 칠판에 분필 다섯 줄, 틈에 끼어드는 단계는 다른 색 분필.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/051-exchange-rate-chalkboard 의 구성과 결정적 장면을 참고해서,
내 주제로 개념 설명 수업(선생님) 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

법·제도·교과 내용처럼 사실에 기대는 주제를 다루는 발표 예시입니다. 전문 자문이 아니며, 등장하는 인물·단체·사례는 지어낸 것입니다. 실제로 쓰기 전에 최신 기준을 확인하세요. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
