# 071. 글자 하나를 더 넣었더니 서버가 멈췄습니다

**기술 컨퍼런스 발표** · H. 개발·데이터·디자인 · 14장 · [전체 목록으로](../../README.md)

![기술 컨퍼런스 발표 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [071-regex-backtracking-freeze.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/071-regex-backtracking-freeze.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [071-regex-backtracking-freeze_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/071-regex-backtracking-freeze_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [071-regex-backtracking-freeze.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/071-regex-backtracking-freeze.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=071-regex-backtracking-freeze) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 예약 서비스의 백엔드 개발자(사고 당시 담당자)
- **청중**: 개발자 컨퍼런스 25분 세션의 청중 300명
- **목표**: 정규식 한 줄이 서버를 멈추는 원리를 눈으로 이해시키고, 자기 코드에서 같은 모양을 찾는 점검표를 가져가게 한다
- **주제**: 이메일 검증 정규식 한 줄 때문에 가입 서버가 멈춘 사고를 계기로, 정규식 엔진의 되돌아가기가 어떻게 폭발하는지 발표장에서 직접 돌려 보는 25분 발표

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 발표자가 입력 끝에 a 를 한 글자 더할 때마다 화면의 되돌아가기 횟수가 두 배로 뛰고, 청중이 부른 정규식을 그 자리에 쳐 넣어 그것도 터지는지 한 단계씩 돌려 본 뒤 질문이 나온 단계로 되감는다.

**정지 슬라이드였다면** 미리 그려 둔 예시 하나의 표와 화살표만 남는다. '제 정규식은요?', '왜 거기서 다시 돌아가죠?'에 답할 수 없고, 두 배씩 뛰는 것을 청중이 제 눈으로 세지 못한다.

**왜 발표 자리여야 하나** 청중이 부른 정규식과 입력이 들어간다. 발표자가 한 글자씩 더하는 속도에 맞춰 300명이 다음 숫자를 먼저 입으로 맞힌다. 질문 시간에 아까 넣은 정규식 목록이 그대로 남아 있다.

## 구성

1. 글자 하나를 더 넣었더니 서버가 멈췄습니다
2. 새벽 3시 17분, 요청 한 건이 서버 CPU를 100%로 묶었습니다
3. 범인은 가입 이메일을 검사하는 정규식 한 줄이었습니다
4. 열한 글자짜리 잘못된 이메일 입력은 몇 단계 만에 끝날까요
5. a 를 하나 더할 때마다 되돌아가기가 두 배로 뜁니다
6. 엔진은 끝까지 먹었다가 한 칸씩 되돌아가며 다시 시도합니다
7. 글자 하나가 갈림길을 두 갈래로 쪼개 2의 거듭제곱이 됩니다
8. 여러분이 부른 정규식도 그 자리에서 한 단계씩 돌려 봅니다
9. 폭발을 부르는 모양은 세 가지로 압축됩니다
10. 수량자 겹침만 풀어도 11글자 실패 입력이 4,094단계에서 32단계로 줄어듭니다
11. 되돌아가지 않는 엔진은 상태를 묶어 입력 길이에 비례해 끝냅니다
12. 정규식 고치기 뒤에 길이·시간·배포 전 검사 세 겹을 세웠습니다
13. 돌아가서 내 코드의 정규식을 확인하는 다섯 줄 점검표입니다
14. 아까 함께 돌려 본 정규식 목록을 보며 질문을 받겠습니다

## 쓰인 기능

`PH.keep` · `PH.kept` · `PH.loop` · `pptshow/ppthide` · `pptHtml.gotoSlide` · `data-zoom`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 엔진이 글자를 읽고 되돌아가는 과정을 한 단계씩 열고 되감는 것이 발표의 몸통이다. 보조 H10: 그림이 아니라 단계 수를 세는 진짜 매처가 슬라이드 안에서 돈다.
- **순서**: '왜 요청 한 건에 서버가 멈췄나'라는 질문에서 시작해 단서(정규식 한 줄), 뒤집기(한 글자에 두 배), 답(고친 한 줄)으로 간다.
- **말투**: 큰 무대의 기술 발표를 잘하는 사람은 화면에 한 줄만 두고 말로 끌고 간다. 짧은 문장, 한 장에 한 줄.
- **디자인**: 주인공이 정규식과 입력 문자열이다. 고정폭 글꼴, 편집기의 줄 번호와 커서, 터미널의 숫자 출력이 내용 그 자체다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/071-regex-backtracking-freeze 의 구성과 결정적 장면을 참고해서,
내 주제로 기술 컨퍼런스 발표 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

법·제도·교과 내용처럼 사실에 기대는 주제를 다루는 발표 예시입니다. 전문 자문이 아니며, 등장하는 인물·단체·사례는 지어낸 것입니다. 실제로 쓰기 전에 최신 기준을 확인하세요. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
