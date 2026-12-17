# 043. 심사가 끝나면 수정 요구표가 이미 써져 있다

**졸업 논문 심사** · E. 대학·대학원 · 16장 · [전체 목록으로](../../README.md)

![졸업 논문 심사 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [043-thesis-defense.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/043-thesis-defense.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [043-thesis-defense_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/043-thesis-defense_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [043-thesis-defense.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/043-thesis-defense.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=043-thesis-defense) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 교육공학 석사 학위 청구자
- **청중**: 심사위원 3인(위원장, 지도교수, 외부 위원)
- **목표**: 심사 통과. 그리고 심사에서 나온 수정 요구를 빠짐없이 받아 내는 것
- **주제**: 지어낸 석사 논문 '온라인 강의의 배속 시청이 학습 성취에 미치는 영향'(수강 기록 186명)의 최종 심사

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 심사위원이 어느 장에서 지적을 하면 발표자가 그 표나 문장을 그 위원의 이름표로 찍어 두고, 마지막 장에서 '정리'를 누르면 찍힌 자리들이 위원별·장별로 모인 '수정 요구 대조표'가 PowerPoint 슬라이드로 새로 생겨 파일에 남는다.

**정지 슬라이드였다면** 지적은 발표자의 머릿속과 동료의 메모에 흩어진다. 심사가 끝나고 수정 요구 반영표를 쓸 때 누가 어느 표를 두고 한 말인지 다시 맞춰야 하고, 빠뜨린 것은 재심에서 드러난다.

**왜 발표 자리여야 하나** 지적은 그 자리에서 나온다. 심사위원들이 대조표를 함께 보고 '이것이 전부입니까'를 확인한다. 생긴 슬라이드는 도형이라 심사 뒤 PowerPoint 에서 내용을 채워 제출 양식으로 쓴다.

## 구성

1. 표지
2. 한 장 결론
3. 문제 제기
4. 선행 연구와 빈틈
5. 연구 질문과 가설
6. 자료와 변수
7. 분석 모형
8. 결과 1 배속별 성취도
9. 결과 2 과목 유형별 차이
10. 결과 3 다시 보기 매개 경로
11. 강건성 점검
12. 논의와 대안 설명
13. 연구의 한계
14. 기여와 후속 연구
15. 질문 지도와 보충 표
16. 수정 요구 대조표

## 쓰인 기능

`pptHtml.addShapes("new")` · `pptshapes 이벤트` · `PH.keep` · `localStorage(장 사이에 찍은 자리 모으기)` · `pptHtml.gotoSlide` · `pptHtml.deck`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 심사에서 정해진 것이 쇼 도중에 고칠 수 있는 슬라이드가 된다. 보조 H05 는 예상 질문에서 보충 자료로 건너뛰는 질문 지도다.
- **순서**: 답 → 이유 셋 → 자료 → 정할 것. 심사에서 '정할 것'은 수정 요구이고, 대조표가 그 자리를 채운다.
- **말투**: 학위 심사는 한정어와 인용, 한계를 먼저 말하는 학술 발표의 말투가 맞다.
- **디자인**: 학위 논문은 꾸밈없이 격자와 글자만으로 짠 것이 가장 믿음직하다. 이름표 세 색만 강조색으로 쓴다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/043-thesis-defense 의 구성과 결정적 장면을 참고해서,
내 주제로 졸업 논문 심사 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
