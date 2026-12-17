# 052. 쏜 공과 놓은 공, 먼저 떨어지는 쪽에 손 드세요

**과학 실험 수업** · F. 초중고 수업 · 7장 · [전체 목록으로](../../README.md)

![과학 실험 수업 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [052-gravity-drop-lab.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/052-gravity-drop-lab.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [052-gravity-drop-lab_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/052-gravity-drop-lab_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [052-gravity-drop-lab.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/052-gravity-drop-lab.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=052-gravity-drop-lab) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 은하수고등학교 1학년 통합과학 교사(여섯 반)
- **청중**: 1학년 3반 26명
- **목표**: 떨어지는 운동과 나아가는 운동이 따로라는 것을 예측이 틀리는 경험으로 알게 하고, 뉴턴의 대포(궤도)까지 잇는다
- **주제**: 고1 통합과학 중력 단원. 수평으로 쏜 공과 그냥 놓은 공 가운데 무엇이 먼저 떨어지는지 반이 예측을 걸고 돌려 본 뒤, 속력을 올려 땅에 닿지 않는 공까지 간다

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 선생님이 손 든 수를 세 칸(쏜 공 먼저, 놓은 공 먼저, 동시에)에 넣어 예측을 잠근 뒤에야 풀리는 발사 단추를 누르면, 두 공이 같은 높이 눈금을 나란히 지나 동시에 바닥에 닿고, 다수가 틀린 반에서 '더 세게 쏘면요?'가 나오면 학생이 부른 속력으로 다시 쏜다.

**정지 슬라이드였다면** 결과 그림 한 장은 답을 알려 주고 끝난다. 예측을 걸어 놓고 틀리는 경험, 반이 부른 조건으로 다시 돌려 보는 일, 속력을 조금씩 올리다가 궤도가 되는 연속을 잃는다.

**왜 발표 자리여야 하나** 예측은 그 반의 손 든 수로 잠기고, 잠겨야 발사할 수 있다. 다시 쏠 조건은 학생이 부른다. 반별 예측이 파일에 남아서 다음 반에 '3반은 스물두 명이 틀렸다'를 보여 준다.

## 구성

1. 탐구 질문: 같은 높이에서 쏜 공과 놓은 공
2. 예측 걸기: 손 든 수를 잠그면 발사가 풀린다
3. 발사 실험: 0.1초마다 두 공의 높이는 같다
4. 더 세게 쏘기: 속력을 올려도 시간은 0.50초
5. 변인 통제: 높이와 중력만 시간을 바꾼다
6. 뉴턴의 대포: 초속 7.9 km면 땅에 닿지 않는다
7. 해석과 기록: 반별 예측 표와 한 줄 정리

## 쓰인 기능

`PH.keep(반별 예측 수)` · `숫자 입력` · `작은 캔버스 또는 SVG` · `PH.loop` · `ppthide(화면 밖에서 멈춤)`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 규칙(중력, 처음 속력, 높이)을 정하고 돌리면 결과가 매번 계산된다. 반별 예측이 남는 것이 보조(H03).
- **순서**: 가설, 예측, 실험, 해석의 순서가 수업의 순서와 같다(예측-관찰-설명 수업).
- **말투**: '왜 그렇게 생각했어?'를 묻고 기다리는 교사의 말. 답을 먼저 말하지 않는다.
- **디자인**: 교과서의 탐구 활동 쪽. 교과서에 실리는 모눈 위의 다중 섬광 사진 그림이 그대로 움직인다. 단원 띠, 탐구 번호, '생각해 보기' 상자, 여백의 주. 밝은 바탕에 점과 선만 움직여서 4K 에서 가볍다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/052-gravity-drop-lab 의 구성과 결정적 장면을 참고해서,
내 주제로 과학 실험 수업 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

법·제도·교과 내용처럼 사실에 기대는 주제를 다루는 발표 예시입니다. 전문 자문이 아니며, 등장하는 인물·단체·사례는 지어낸 것입니다. 실제로 쓰기 전에 최신 기준을 확인하세요. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
