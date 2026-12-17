# 069. 오늘은 일부러 오류를 열 번 냅니다

**코딩 강의** · G. 강의·교육·연수 · 10장 · [전체 목록으로](../../README.md)

![코딩 강의 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [069-turtle-loop-errors.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/069-turtle-loop-errors.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [069-turtle-loop-errors_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/069-turtle-loop-errors_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [069-turtle-loop-errors.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/069-turtle-loop-errors.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=069-turtle-loop-errors) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 지어낸 구립 평생학습관 '퇴근 후 코딩 첫걸음' 6주 과정의 강사, 현직 개발자
- **청중**: 비전공 직장인 수강생 열여섯 명, 2주 차 저녁 수업
- **목표**: 반복문을 읽고 몇 번 도는지 말할 수 있게 하고, 오류 문구를 무서워하지 않고 읽게 한다
- **주제**: 거북이가 선을 긋는 작은 실행 창으로 반복문을 배우는 첫 수업. 예측하고, 돌리고, 일부러 틀려서 오류 열 가지를 도감처럼 모은다

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 강사가 '몇 번 돌까요, 손가락으로' 하고 물은 뒤 수강생이 부른 숫자와 고침을 그대로 쳐 넣으면, 옆 칸의 거북이가 그 자리에서 다시 그리고, 틀린 제안은 진짜 오류 문구로 돌아와 반이 같이 소리 내어 읽는다.

**정지 슬라이드였다면** 코드 그림과 결과 그림을 나란히 붙인 장은 '부른 대로 고치면 어떻게 되나'에 답하지 못한다. 강사는 편집기 창으로 나갔다 들어오고, 그 사이 글자는 작아지고 흐름은 끊긴다.

**왜 발표 자리여야 하나** 무엇을 고칠지는 방이 부른다. 틀린 제안도 그대로 쳐서 돌리므로 오류가 강사의 실수가 아니라 반의 수확이 된다. 창을 바꾸지 않아 설명과 실행이 한 화면에 있고, 모은 오류 도감이 파일에 남아 다음 주 복습의 첫 장이 된다.

## 구성

1. 오늘은 일부러 오류를 열 번 냅니다
2. 예측은 손가락으로, 틀린 제안을 환영합니다
3. 거북이는 시킨 한 줄만 그대로 움직입니다
4. 같은 두 줄을 네 번 쓰면 반복문 한 줄이 됩니다
5. 4를 5로 바꾸면 각도도 360을 5로 나눕니다
6. 1부터 4 미만이면 네 번이 아니라 세 번 돕니다
7. 멈추지 않는 반복은 200걸음 한도가 세웁니다
8. 오류 문구는 첫 줄의 줄 번호부터 읽습니다
9. 반이 부른 각도로 다섯 꼭짓점 별을 그립니다
10. 오늘 모은 오류 열 가지와 숙제 코드 한 줄

## 쓰인 기능

`PH.keep` · `textarea 입력` · `캔버스` · `pptHtml.keepKeys`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 코드가 슬라이드 안에서 실제로 실행된다(H10). 오류 열 가지를 모으는 판이 수업 내내 이어진다(H13).
- **순서**: 스테이지마다 예측(손가락) → 실행 → 해석. 가설과 실험의 순서다.
- **말투**: 초보 앞의 좋은 강사는 답을 말하지 않고 묻고 기다린다. '몇 번일까요? ... 돌려 볼까요.'
- **디자인**: 초보 코딩 교육에서 가장 잘하는 곳들은 게임의 모습을 빌린다. 스테이지, 픽셀 거북이, 오류 도감. 코드 칸만은 읽기 쉬운 고정폭 글자로 크게 둔다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/069-turtle-loop-errors 의 구성과 결정적 장면을 참고해서,
내 주제로 코딩 강의 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

법·제도·교과 내용처럼 사실에 기대는 주제를 다루는 발표 예시입니다. 전문 자문이 아니며, 등장하는 인물·단체·사례는 지어낸 것입니다. 실제로 쓰기 전에 최신 기준을 확인하세요. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
