# 041. 통학 2시간, 학점은 얼마나 떨어질까요? 먼저 그려 보세요

**전공 수업 조별 발표(교수 앞)** · E. 대학·대학원 · 6장 · [전체 목록으로](../../README.md)

![전공 수업 조별 발표(교수 앞) 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [041-commute-gpa-draw.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/041-commute-gpa-draw.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [041-commute-gpa-draw_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/041-commute-gpa-draw_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [041-commute-gpa-draw.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/041-commute-gpa-draw.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=041-commute-gpa-draw) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 사회조사방법론 수업의 3조(학부 3학년 4명)
- **청중**: 담당 교수와 같은 수업을 듣는 다른 조 40명
- **목표**: 기말 조별 과제 발표 점수. 그리고 다른 조가 실제로 듣게 만드는 것
- **주제**: '통학 시간이 길면 학점이 낮을까': 재학생 212명 설문(지어낸 조사). 학점은 거의 그대로였고, 줄어든 것은 학교에 머무는 시간과 이름을 아는 동기 수였다

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 발표자가 강의실에 '통학 30분·60분·90분·120분인 학생의 평균 학점'을 손을 들어 정하게 하고 네 점을 끌어 선을 그리면, '공개'와 함께 212명 설문의 실제 선이 그 위에 그려지고, 청중은 자기들이 그린 내리막과 평평한 실제 선 사이의 빈틈을 본다.

**정지 슬라이드였다면** 예측을 말로만 묻고 답 그래프를 넘기면 강의실의 예측은 흩어져 남지 않는다. 예측과 실제의 틈이 그림으로 보이지 않고, 조별 발표가 늘 그렇듯 다른 조는 자기 발표 준비를 한다.

**왜 발표 자리여야 하나** 그 강의실의 예측이 들어간다(반마다 선이 다르다). 발표자가 청중 앞에서 점을 끈다. 그 반이 그린 선이 파일에 남아, 과제로 제출한 파일을 교수가 열어도 보인다.

## 구성

1. 통학 2시간, 학점은 얼마나 떨어질까요? 먼저 그려 보세요
2. 먼저 그려 보세요: 212명 설문의 실제 학점선은 어디일까요
3. 학점이 그대로라면, 통학이 바꾼 것은 무엇일까요
4. 통학이 빼앗은 것은 학점이 아니라 머무는 시간과 동기였습니다
5. 212명 조사는 어떻게 했고, 어디까지 말할 수 있을까요
6. 통학 시간은 점수가 아니라 캠퍼스의 관계를 줄였습니다

## 쓰인 기능

`PH.keep` · `PH.kept` · `끌기(pointer events)` · `SVG 선 그리기` · `ph-frag` · `pptshow 에서 예측선 되살리기`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 강의실이 예측을 먼저 걸고(네 점으로 그은 선), 실제 선을 그 위에 겹쳐 같이 연다. 계산을 다시 하는 것도 승부도 아니고, 믿던 것과 실제의 틈이 내용이다. 보조 H03 은 그 반의 예측선이 파일에 남기 때문이다.
- **순서**: 질문(얼마나 떨어질까) → 단서(학점이 아니면 무엇이) → 뒤집기(사람이었다) → 답의 순서가 조사 결과와 그대로 맞는다.
- **말투**: 설문 결과를 가장 잘 전하는 쪽은 데이터 기사다. 통학 버스의 한 장면으로 시작해 숫자로 넘어가는 서술이 교수 앞에서도 가볍지 않다.
- **디자인**: '먼저 그려 보세요'는 신문의 데이터 기사에서 온 형식이다. 학보 1면처럼 머리기사와 단으로 짜면 조사 발표가 기사로 읽힌다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/041-commute-gpa-draw 의 구성과 결정적 장면을 참고해서,
내 주제로 전공 수업 조별 발표(교수 앞) 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
