# 007. 9,900원을 12,900원으로: 23%가 떠나야 손해입니다

**가격 정책 제안** · A. 창업·투자 · 7장 · [전체 목록으로](../../README.md)

![가격 정책 제안 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [007-price-increase-breakeven.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/007-price-increase-breakeven.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [007-price-increase-breakeven_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/007-price-increase-breakeven_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [007-price-increase-breakeven.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/007-price-increase-breakeven.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=007-price-increase-breakeven) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 가계부 앱 '모아봄'의 가격 담당 프로덕트 매니저
- **청중**: 대표, 재무 책임자, 고객 지원 리더, 마케팅 리더, 개발 리더 다섯 명의 경영 회의
- **목표**: 5년 동안 묶어 둔 월 9,900원을 12,900원으로 올리는 안의 승인과 기존 회원 유예 기간 결정
- **주제**: 가계부 앱의 가격 담당자가 경영 회의에서, 임원 다섯 명이 각자 부른 이탈 예측을 고객 300명의 점에 넣고 돌려 인상안의 손익을 다 같이 보는 가격 정책 제안

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 발표자가 임원 다섯 명에게 '몇 퍼센트가 떠날 것 같습니까' 하고 물어 부른 숫자를 직함과 함께 하나씩 넣고 돌리면, 화면의 고객 점 300개가 새 요금제 칸으로 옮겨 타거나 화면 아래로 떨어져 나가고, 떨어진 점의 줄이 '이만큼 떠나야 손해'인 선에 닿는지 못 닿는지를 다섯 사람이 자기 숫자로 본다.

**정지 슬라이드였다면** '이탈률 10% 가정 시 매출 17% 증가'라는 표 한 줄이 되고, 회의는 '올리면 다 나간다'와 '안 나간다'는 말의 싸움으로 끝난다. 누가 얼마를 예측했는지는 기록되지 않아, 석 달 뒤에 아무도 틀리지 않은 사람이 된다.

**왜 발표 자리여야 하나** 예측이 그 방의 다섯 사람에게서 나오고, 가장 비관적인 사람의 숫자로 돌린 결과를 그 사람이 직접 본다. 다섯 예측과 표결이 직함과 함께 파일에 남아 석 달 뒤 실제 이탈과 견준다.

## 구성

1. 주장: 12,900원으로 올립니다
2. 쟁점 1: 왜 지금인가
3. 쟁점 2: 누가 떠나는가
4. 반박 1: 경쟁사는 올리지 않았다
5. 반박 2: 기존 회원은 어떻게 하나
6. 판결: 표결
7. 붙임: 점이 움직이는 규칙

## 쓰인 기능

`PH.keep` · `PH.kept` · `poll` · `PH.loop` · `pptshow/ppthide`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 고객 300명 하나하나가 쓰는 양과 낼 수 있는 값에 따라 남거나, 낮은 요금제로 내려가거나, 떠나는 규칙을 정하고 돌린다. 예측과 표결이 파일에 남는 것이 보조(H03).
- **순서**: 주장(올려야 한다) → 증거 → 반박(다 떠난다, 경쟁사는 안 올렸다) → 판결(표결).
- **말투**: 가격 결정은 의견서로 쓸 때 가장 단단하다. 쟁점, 판단, 이유의 순서로 적고 감정 섞인 말을 뺀다.
- **디자인**: 가격은 숫자 두 개의 문제다. 흰 바탕, 격자, 아주 큰 숫자 '9,900 → 12,900', 빨강 한 가지(손익 선)만 쓴다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/007-price-increase-breakeven 의 구성과 결정적 장면을 참고해서,
내 주제로 가격 정책 제안 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
