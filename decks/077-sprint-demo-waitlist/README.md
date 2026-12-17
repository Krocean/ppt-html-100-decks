# 077. 스토리 다섯 장 가운데 한 장엔 빨간 조건이 남아요

**스프린트 데모** · H. 개발·데이터·디자인 · 9장 · [전체 목록으로](../../README.md)

![스프린트 데모 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [077-sprint-demo-waitlist.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/077-sprint-demo-waitlist.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [077-sprint-demo-waitlist_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/077-sprint-demo-waitlist_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [077-sprint-demo-waitlist.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/077-sprint-demo-waitlist.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=077-sprint-demo-waitlist) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 미용실 예약 앱을 만드는 스크럼 팀(진행은 스크럼 마스터, 시연은 개발자 셋이 돌아가며)
- **청중**: PO, 영업, 고객 지원, 디자이너
- **목표**: 이번 스프린트의 스토리 다섯 건을 실제로 보여 주고, 건마다 수락이나 반려를 받아 기록으로 남긴다
- **주제**: 미용실 예약 앱의 '대기 명단' 기능을 만든 2주 스프린트의 데모. 스토리가 표 한 장씩이고, 표마다 진짜 기능과 인수 조건이 붙어 있다

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 개발자가 슬라이드 안의 새 기능을 실제로 쓰면 옆에 붙은 인수 조건이 동작에 따라 하나씩 스스로 초록이 되고, 고객 지원 담당이 '같은 시간에 둘이 누르면요?' 하고 부른 경우를 해 보이자 조건 하나가 빨갛게 남아 PO 가 그 표에 '반려' 도장을 찍는다.

**정지 슬라이드였다면** 캡처 화면과 '완료' 표시는 믿어 달라는 말이다. 조건을 충족했는지는 발표자의 주장으로만 남고, 청중이 부른 경우는 '다음에 확인하겠습니다'가 된다.

**왜 발표 자리여야 하나** 무엇을 눌러 볼지를 청중이 부른다. 수락과 반려는 PO 가 그 자리에서 정하고 도장이 파일에 남는다. 창을 바꾸지 않으므로 데모 환경 접속, 로그인 풀림, 지저분한 시험 데이터로 시간을 잃지 않는다.

## 구성

1. 스토리 다섯 장 가운데 한 장엔 빨간 조건이 남아요
2. 표 다섯 장: 고르면 그 시연 장으로 가요
3. 스토리 1: 대기 명단에 이름 올리기
4. 스토리 2: 자리가 나면 차례대로 알림
5. 스토리 3: 10분 안에 응답하지 않으면 다음 사람에게
6. 스토리 4: 같은 시간에 둘이 수락하면
7. 스토리 5: 점주 화면에서 대기 순서 바꾸기
8. 우리가 못 한 것과 이유
9. 집계 영수증: 수락과 반려, 다음 스프린트로 넘기는 것

## 쓰인 기능

`pptHtml.gotoSlide` · `pptHtml.deck` · `PH.keep` · `PH.kept` · `pptshow`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 이번에 만든 기능이 슬라이드 안에서 실제로 돌고, 그 동작이 인수 조건을 켠다. 보조 H03: 표마다 찍힌 수락·반려 도장이 파일에 남는다.
- **순서**: 표 다섯 장에서 하나를 고르고, 시연을 자세히 보고, 수락함이나 반려함에 담는다.
- **말투**: 스프린트 데모는 무대가 아니라 팀 회의다. 동료끼리의 해요체, 주어는 '우리'. '이번엔 우리 대기 명단 만들었어요. 직접 눌러 볼게요. 여기까지 괜찮아요?' 못 한 것도 같은 말투로 말한다.
- **디자인**: 스토리는 원래 티켓이다. 번호와 절취선이 있는 표, 수락하면 찍히는 도장, 끝나면 남는 집계 영수증.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/077-sprint-demo-waitlist 의 구성과 결정적 장면을 참고해서,
내 주제로 스프린트 데모 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
