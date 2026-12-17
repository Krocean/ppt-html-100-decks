# 032. 제 가정은 틀렸을 겁니다. 진짜 숫자를 불러 주세요

**면접 과제 발표** · D. 취업·커리어 · 9장 · [전체 목록으로](../../README.md)

![면접 과제 발표 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [032-interview-assumptions.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/032-interview-assumptions.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [032-interview-assumptions_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/032-interview-assumptions_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [032-interview-assumptions.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/032-interview-assumptions.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=032-interview-assumptions) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 서비스 기획 경력 지원자. 사흘짜리 과제 '동네 반찬 정기배송 앱의 석 달 안 해지를 줄일 방안'을 발표 15분, 질의 15분
- **청중**: 그 회사의 대표, 프로덕트 책임자, 데이터 분석가. 실제 숫자를 아는 사람들
- **목표**: 밖에서 세운 가정이 틀려도 결론이 어디까지 버티는지 보여 주고, 같이 일하면 이렇게 생각하는 사람이라는 것을 증명한다
- **주제**: 외부인이 추정한 가정 다섯 개 위에 세운 해지 방지안을, 면접관이 불러 주는 실제 숫자로 그 자리에서 다시 계산하는 과제 발표

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 면접관이 '실제 2주 차 재주문율은 그 절반이에요' 하면 발표자가 가정 장부의 그 줄에 줄을 긋고 면접관의 숫자를 적고, 세 방안의 예상 효과가 다시 계산되어 추천안이 그대로 버티는지 미리 그어 둔 '뒤집히는 선'을 넘는지를 면접관들이 같이 본다.

**정지 슬라이드였다면** 가정이 틀렸다는 한마디에 뒤의 장이 전부 무효가 된다. '그래도 결론은 같습니다'를 말로만 해야 하고, 면접관은 믿을 근거가 없다.

**왜 발표 자리여야 하나** 실제 숫자는 면접관만 알고 그 자리에서만 나온다. 면접관의 숫자로 고친 장부가 파일에 남아, 면접 뒤 평가할 때 '우리 숫자로 고친 판'을 다시 열어 볼 수 있다.

## 구성

1. 결론: 추천안과 가정 다섯 개
2. 과제 범위와 일부러 뺀 것
3. 가정 장부: 면접관 숫자 재계산
4. 추천안: 첫 2주 안 두 번째 주문
5. 버린 두 안과 역전 조건
6. 4주 실험 계획과 중단 기준
7. [부록] 계산식과 추정 출처
8. [부록] 앱 리뷰 120건 손분류
9. 모르는 것과 입사 첫 주 확인

## 쓰인 기능

`PH.keep` · `PH.kept` · `pptHtml.gotoSlide` · `ph-frag` · `연필(편집)`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 면접관이 그 자리에서 부른 실제 숫자가 계산의 출발점이 된다. 지원자는 그 숫자를 모르고 들어온다(H24). 부른 숫자를 장부에 넣으면 세 방안의 효과가 다시 계산된다(H01).
- **순서**: 과제 발표는 결론을 먼저 말하고, 그 결론이 서 있는 가정을 내놓고, 자료와 정할 것으로 간다.
- **말투**: 잘하는 지원자는 한계를 먼저 말한다. '추정입니다', '이 값 아래에서는 틀립니다' 같은 한정어가 이 덱의 말투다.
- **디자인**: 사흘 동안 푼 풀이 공책의 모습이다. 내 가정은 연필, 면접관의 정정은 빨간 펜, 뒤집히는 선은 형광펜이라 누가 무엇을 고쳤는지 한눈에 보인다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/032-interview-assumptions 의 구성과 결정적 장면을 참고해서,
내 주제로 면접 과제 발표 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
