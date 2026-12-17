# 055. 주어만 두고 거꾸로 읽으면 영어가 되는 문장, 안 되는 문장

**영어 수업** · F. 초중고 수업 · 6장 · [전체 목록으로](../../README.md)

![영어 수업 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [055-english-word-order-mirror.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/055-english-word-order-mirror.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [055-english-word-order-mirror_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/055-english-word-order-mirror_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [055-english-word-order-mirror.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/055-english-word-order-mirror.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=055-english-word-order-mirror) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 물빛중학교 1학년 영어 교사
- **청중**: 1학년 2반 27명
- **목표**: 낱말은 아는데 순서에서 틀리는 학생에게 영어 문장의 순서 감각을 준다
- **주제**: 중1 영어 어순. 반이 칸마다 골라 만든 우리말 문장(누가, 언제, 어디서, 무엇을, 했다)의 조각이 영어 순서로 자리를 바꾸는 것을 보고, 다음 문장은 반이 세운다

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 반이 칸마다 골라 만든 우리말 문장(담임 선생님은 / 어제 / 급식실에서 / 떡볶이를 / 먹었다)에서 선생님이 '영어 순서로'를 누르면 주어는 제자리에 있고 나머지 네 조각이 서로 엇갈려 지나가 순서가 통째로 뒤집히며, 조각이 지나간 길이 X 자 선으로 남아 학생들이 '거울이네' 하고 말한다.

**정지 슬라이드였다면** 두 문장을 위아래로 적어 두면 '다르다'만 보인다. 조각이 엇갈려 지나가는 움직임이 곧 규칙인데 그것이 없다. 반이 방금 만든 문장으로 한다는 점도 없다.

**왜 발표 자리여야 하나** 문장은 그 자리에서 반이 골라 만든다(웃음이 난다). 다음 문장은 반이 부르는 순서대로 한 화면에서 세운다. 반이 만든 문장이 파일에 남아 다음 시간의 복습 문제가 된다.

## 구성

1. 틀린 문장 하나
2. 우리 반 문장 뽑기
3. 거울: 영어 순서로 뒤집기
4. 우리가 세우는 영어 문장
5. 거울이 깨지는 세 자리
6. 우리 반 문장 모음

## 쓰인 기능

`document.startViewTransition 또는 transform 이동` · `누르기와 끌기` · `PH.keep(반이 만든 문장)` · `pptshow(돌아오면 우리말 순서로)`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 우리말 순서(앞)와 영어 순서(뒤)를 한 화면에서 전환으로 오간다. 조각이 엇갈려 지나간 X 자 선이 곧 앞과 뒤의 차이다. 반이 조각을 눌러 문장을 다시 짜는 것이 보조(H16).
- **순서**: 규칙을 찾고, 따라 세우고, 확인하는 연습 수업의 순서.
- **말투**: '다음에 뭐가 올까?' 하고 묻고 기다리는 교사의 말. 예문은 학생의 생활에서.
- **디자인**: 가위로 오린 낱말 카드. 종이 조각의 그림자와 삐뚤게 붙은 느낌이 '옮길 수 있다'를 말해 준다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/055-english-word-order-mirror 의 구성과 결정적 장면을 참고해서,
내 주제로 영어 수업 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

법·제도·교과 내용처럼 사실에 기대는 주제를 다루는 발표 예시입니다. 전문 자문이 아니며, 등장하는 인물·단체·사례는 지어낸 것입니다. 실제로 쓰기 전에 최신 기준을 확인하세요. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
