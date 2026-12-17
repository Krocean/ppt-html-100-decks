# 017. 가중치를 마음대로 바꿔 보십시오. 뒤집히는 곳은 한 군데뿐입니다

**임원 의사결정 보고** · B. 회사 보고·기획 · 8장 · [전체 목록으로](../../README.md)

![임원 의사결정 보고 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [017-weights-one-flip.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/017-weights-one-flip.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [017-weights-one-flip_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/017-weights-one-flip_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [017-weights-one-flip.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/017-weights-one-flip.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=017-weights-one-flip) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 건설 자재 유통사 '든든자재' 정보전략팀장
- **청중**: 대표와 임원 다섯 명의 경영회의
- **목표**: 15년 된 주문·정산 시스템을 어떻게 바꿀지 세 안 가운데 하나를 오늘 정하려고
- **주제**: 건설 자재 유통사의 주문·정산 시스템 교체. 전면 재구축, 단계 전환, 묶음 제품 도입 세 안 가운데 단계 전환을 추천한다

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 발표자가 가장 반대하는 임원에게 마우스를 넘겨 다섯 기준의 가중치를 마음대로 끌게 하면 세 안의 점수 막대가 따라 움직이는데 B안은 좀처럼 맨 위에서 내려오지 않고, ‘뒤집히는 곳 찾기’를 누르면 추천이 바뀌는 단 한 군데(비용에 가중치를 58% 넘게 몰아줄 때)가 표시되어, 임원들이 ‘우리가 그 정도로 비용만 볼 것인가’ 하나만 두고 정한다.

**정지 슬라이드였다면** 정지 평가표는 발표자가 정한 가중치 한 벌의 결과다. ‘가중치를 그렇게 주니 그렇게 나오지’가 반드시 나오고, 다른 가중치에서 어떻게 되는지는 다음 회의로 넘어간다.

**왜 발표 자리여야 하나** 가중치를 반대하는 사람이 직접 만진다. 제 손으로 끌어 보고 뒤집히는 곳이 한 군데뿐임을 본 사람은 설득된 것이 아니라 확인한 것이다. 논쟁이 ‘가중치가 맞나’에서 ‘그 한 군데에 우리가 서 있나’로 좁혀진다. 임원마다 놓은 가중치와 최종 결정이 파일에 남아 결정의 근거 기록이 된다.

## 구성

1. 판단을 구하는 사항
2. 왜 지금인가
3. 세 안 나란히
4. 점수의 근거
5. 가중치
6. B안의 약점과 대비
7. 판단
8. 결정 기록

## 쓰인 기능

`PH.keep` · `PH.kept` · `범위 입력(막대)` · `data-tip` · `쪽 번호 길게 눌러 건너뛰기`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 가정(가중치)을 청중이 바꾸면 결과가 다시 계산된다. 다만 보여 주려는 것은 ‘바뀐다’가 아니라 ‘어디까지 안 바뀌고 어디서 바뀌는가’이다. 세 안은 내내 나란히 놓인다(H22).
- **순서**: 세 안의 대결 → 기준 다섯 → 판정. 의사결정 보고의 뼈대 그대로다.
- **말투**: 쟁점, 판단, 이유. 검토 의견서처럼 쓰면 임원이 무엇을 정하면 되는지가 선다.
- **디자인**: 큰 글자, 격자, 색 하나. 판단을 구하는 문서는 꾸밈이 없어야 믿는다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/017-weights-one-flip 의 구성과 결정적 장면을 참고해서,
내 주제로 임원 의사결정 보고 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
