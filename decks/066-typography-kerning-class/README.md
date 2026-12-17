# 066. 당신의 PPT가 촌스러운 건 글꼴 탓이 아닙니다

**온라인 클래스 강의안** · G. 강의·교육·연수 · 9장 · [전체 목록으로](../../README.md)

![온라인 클래스 강의안 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [066-typography-kerning-class.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/066-typography-kerning-class.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [066-typography-kerning-class_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/066-typography-kerning-class_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [066-typography-kerning-class.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/066-typography-kerning-class.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=066-typography-kerning-class) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 지어낸 프리랜서 편집 디자이너, 4주 온라인 클래스 '발표 자료의 글자'의 강사
- **청중**: 화상으로 모인 직장인 수강생 스무 명, 2주 차 실시간 수업
- **목표**: 수강생이 자기 제목 한 줄의 글자 사이와 줄바꿈을 스스로 고칠 수 있게 하고, 숙제를 실제로 해 오게 한다
- **주제**: 같은 글꼴인데 어색해 보이는 제목을 글자 사이, 줄 사이, 줄바꿈 세 군데로 좁혀 들어가 직접 끌어 맞추는 강의. 강의안 파일이 수강생의 숙제장이 되어 강사에게 돌아온다

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 수강생이 강의안 안에서 제목의 글자를 끌어 사이를 맞추고 저장해 보내면, 강사가 실시간 수업에서 그 파일을 열어 그 사람이 놓은 자리 그대로 위에 자기 답을 반투명하게 겹치고, 반 전체가 한 글자씩의 차이를 본다.

**정지 슬라이드였다면** 글자 사이는 '좁히세요'라는 말로 배워지지 않는다. 직접 끌어 봐야 눈이 생긴다. 숙제는 캡처 그림으로 돌아와 강사가 어디를 얼마나 옮겼는지 알 수 없다.

**왜 발표 자리여야 하나** 강의안 한 파일이 강사에게서 수강생에게 갔다가 답이 든 채 돌아온다. 로그인도 서버도 없이 진도와 답이 그 파일에 남는다. 실시간 수업에서는 강사가 한 사람의 답을 띄워 모두 앞에서 첨삭한다.

## 구성

1. 당신의 PPT가 촌스러운 건 글꼴 탓이 아닙니다
2. 어색한 제목은 글자 사이, 줄바꿈, 숫자 둘레 세 곳에서 생깁니다
3. 같은 글꼴이라도 글자 사이를 직접 끌어 맞추면 인상이 달라집니다
4. 수강생이 놓은 자리 위에 강사의 답을 겹쳐 한 글자씩 견줍니다
5. 낱말을 가르는 줄바꿈과 넓은 행간을 고치면 제목이 한 덩어리로 읽힙니다
6. 숫자와 단위, 괄호 둘레의 숨 쉴 틈이 핵심 숫자를 돋보이게 합니다
7. 처음 제목과 내가 고친 제목을 막대로 갈라 한눈에 비교합니다
8. 내 제목 한 줄을 직접 맞춰 이 파일에 담아 강사에게 보냅니다
9. 저장한 파일이 숙제장이 되어 다음 수업에서 이어서 열립니다

## 쓰인 기능

`PH.keep` · `끌기(pointer events)` · `펜` · `data-zoom`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 수강생이 맞춘 자리와 진도가 .pptm 안에 남아 다음에 열어도, 강사가 열어도 있다(H03). 수강생의 답과 강사의 답을 겹쳐 본다(H11).
- **순서**: 제목 한 줄 전체 → 글자 사이 한 칸 → 다시 전체. 확대했다가 물러나는 순서가 곧 눈을 기르는 순서다.
- **말투**: 좋은 디자인 강사는 고쳐 주지 않고 권한다. '여기를 조금만 좁혀 보시면 어떨까요.'
- **디자인**: 글자 자체가 주제이므로 글자와 격자, 여백만 남긴다. 색은 검정과 한 가지 강조색.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/066-typography-kerning-class 의 구성과 결정적 장면을 참고해서,
내 주제로 온라인 클래스 강의안 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

법·제도·교과 내용처럼 사실에 기대는 주제를 다루는 발표 예시입니다. 전문 자문이 아니며, 등장하는 인물·단체·사례는 지어낸 것입니다. 실제로 쓰기 전에 최신 기준을 확인하세요. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
