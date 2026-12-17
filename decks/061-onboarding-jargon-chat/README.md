# 061. 모르는 말에 손 드세요. 선배들도 다 들었습니다

**신입사원 온보딩** · G. 강의·교육·연수 · 8장 · [전체 목록으로](../../README.md)

![신입사원 온보딩 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [061-onboarding-jargon-chat.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/061-onboarding-jargon-chat.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [061-onboarding-jargon-chat_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/061-onboarding-jargon-chat_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [061-onboarding-jargon-chat.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/061-onboarding-jargon-chat.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=061-onboarding-jargon-chat) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 지어낸 식자재 유통 회사(직원 180명)의 인사팀 3년 차 담당자
- **청중**: 이번 달 입사한 신입 일곱 명, 첫 출근 날 오전 회의실
- **목표**: 첫 주에 모르는 말 때문에 멈추지 않게 하고, 무엇을 누구에게 물을지 알고 자리로 가게 한다
- **주제**: 입사 첫날 팀 메신저 방에 올라오는 말을 아침 9시부터 퇴근까지 따라가며, 신입이 못 알아듣는 회사 말을 그 자리에서 사람·자리·도구로 풀어 주는 온보딩

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 진행자가 첫날 단톡방을 한 줄씩 흘리다가 신입이 손을 든 낱말을 누르면 그 말이 담당자 얼굴·자리·쓰는 도구로 펼쳐지고, 손 든 횟수가 덱에 쌓여 다음 기수의 표지에 '선배들이 가장 많이 물은 말 다섯'으로 뜬다.

**정지 슬라이드였다면** 용어집 표 한 장이 되어 아무도 읽지 않는다. 이 기수가 실제로 막힌 말이 무엇인지 남지 않아 다음 기수도 같은 덱을 처음부터 듣는다.

**왜 발표 자리여야 하나** 어느 말을 풀지는 그 방의 신입이 손으로 정한다. 손 든 횟수가 파일에 남아 기수가 지날수록 덱이 그 회사에 맞게 자란다. 혼자 위키를 읽을 때는 못 묻는 말을 여럿이 같이 묻게 된다.

## 구성

1. 표지 · 선배들이 물은 말 다섯
2. 오늘의 규칙 · 손 들기 연습
3. 오전 9시 방 · 장비와 계정
4. 오전 11시 방 · 회의 줄임말
5. 오후 2시 방 · 결재와 품의
6. 오후 5시 방 · 퇴근과 휴가
7. 5층 자리표 · 오늘 나온 담당자
8. 첫 주 달력 · 21기 결산

## 쓰인 기능

`PH.keep` · `popover` · `ph-frag` · `PH.ring` · `pptHtml.gotoSlide`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 청중이 손 든 낱말에 따라 숨겨 둔 설명이 열린다(H05). 손 든 횟수가 기수를 넘어 파일에 남는다(H03).
- **순서**: 첫날 아침 9시부터 퇴근까지 메신저 방의 시간 순서를 그대로 따라간다.
- **말투**: 잘하는 회사의 온보딩은 이름을 불러 맞이하는 환영 편지의 말투다. 규정 낭독이 아니라 '○○님, 오늘은 이것만 아시면 됩니다'.
- **디자인**: 신입이 첫날 가장 오래 들여다보는 화면이 사내 메신저다. 덱 전체가 그 방의 모습이면 설명 없이도 자기 일로 읽힌다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/061-onboarding-jargon-chat 의 구성과 결정적 장면을 참고해서,
내 주제로 신입사원 온보딩 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
