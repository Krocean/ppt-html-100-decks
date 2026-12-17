# 013. 낙관·보통·비관 말고, 천 번 돌려 보겠습니다

**신사업 제안** · B. 회사 보고·기획 · 7장 · [전체 목록으로](../../README.md)

![신사업 제안 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [013-furniture-sub-experiment.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/013-furniture-sub-experiment.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [013-furniture-sub-experiment_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/013-furniture-sub-experiment_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [013-furniture-sub-experiment.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/013-furniture-sub-experiment.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=013-furniture-sub-experiment) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 사무용 가구 제조사 '나무결' 신사업 TF 리더(과장)
- **청중**: 대표, 재무 담당 임원, 영업본부장으로 된 사내 투자 심의
- **목표**: 6개월, 3억 원짜리 첫 단계 실험의 승인과 ‘접는 조건’의 합의
- **주제**: 사무용 가구 회사가 ‘사무실 가구 구독’ 신사업을 6개월짜리 실험으로 제안한다

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 재무 임원이 ‘해지율은 그 두 배로 봐야지’ 하면 발표자가 그 범위를 넣고 ‘천 번 돌리기’를 눌러, 구슬 천 개가 떨어져 쌓인 3년 손익 분포에서 ‘6개월 철수 관문’을 켜는 순간 왼쪽 꼬리가 잘려 최대 손실이 첫 단계 3억 원에서 멈추는 것을 임원들이 본다.

**정지 슬라이드였다면** 낙관·보통·비관 세 칸은 발표자가 고른 세 점이라 ‘그건 자네 가정이고’로 끝난다. 임원이 부른 범위로 다시 돌린 분포, 그리고 관문 하나가 꼬리를 자르는 순간은 정지 그림으로 보여 줄 수 없다.

**왜 발표 자리여야 하나** 가정의 범위를 발표자가 아니라 가장 의심하는 사람이 정한다. 자기 숫자로 돌린 결과라 반박할 곳이 줄어든다. 합의한 철수 조건(무엇이 얼마 밑이면 접는다)이 파일에 남아, 6개월 뒤 같은 장을 열어 실적과 맞대어 본다.

## 구성

1. 가설: 50인 이하 사무실 가구 구독
2. 예측: 6개월 안에 보일 숫자 셋
3. 실험 설계: 3억 원과 30개 사 상한
4. 천 번 돌리기: 3년 손익 분포
5. 철수 관문: 3억 원 손실 상한
6. 맞았을 때: 2단계 5억 원 확장
7. 요청: 3억 원과 접을 권한

## 쓰인 기능

`PH.keep` · `ph-frag` · `data-tip` · `숫자 입력 <input>` · `작은 캔버스 + PH.loop (ppthide 에 쉼)`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 범위라는 규칙을 정하고 돌리면 결과가 매번 계산된다. 가정 하나를 바꾸는 것(H01)이 아니라 불확실성 전체를 돌려 보는 것이 중심이다.
- **순서**: 신사업을 확신이 아니라 실험으로 판다: 가설 → 맞다면 보일 숫자 → 6개월 실험 → 접을지 갈지 읽는 기준.
- **말투**: 사내 투자 심의도 투자자 앞이다. 단정하고 짧게, 최상급 없이.
- **디자인**: 실험 계획서의 모습: 번호 붙은 그림, 방법, 한계. 구슬이 쌓인 분포가 ‘그림 1’이 된다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/013-furniture-sub-experiment 의 구성과 결정적 장면을 참고해서,
내 주제로 신사업 제안 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
