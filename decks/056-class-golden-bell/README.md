# 056. 6학년 3반 골든벨

**퀴즈 골든벨** · F. 초중고 수업 · 14장 · [전체 목록으로](../../README.md)

![퀴즈 골든벨 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [056-class-golden-bell.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/056-class-golden-bell.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [056-class-golden-bell_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/056-class-golden-bell_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [056-class-golden-bell.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/056-class-golden-bell.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=056-class-golden-bell) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 솔바람초등학교 6학년 3반 담임
- **청중**: 6학년 3반 24명, 저마다 작은 화이트보드를 들고 앉아 있다
- **목표**: 1학기 마지막 주, 총정리를 겸한 학급 골든벨을 한 시간 안에 사고 없이 진행한다
- **주제**: 6학년 1학기 총정리 학급 골든벨. 출석 번호로 된 자리표에서 틀린 자리의 불이 꺼지고 패자 부활전에서 다시 켜진다

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 10초가 끝나고 선생님이 틀린 학생의 출석 번호 칸을 누르면 자리표의 불이 하나씩 꺼지며 아래 중계 띠에 '17번 탈락, 남은 사람 아홉'이 지나가고, 패자 부활 문제에서 정답이 나와 '부활'을 누르면 꺼진 칸이 한꺼번에 다시 켜지며 띠가 '전원 복귀, 다시 스물넷'을 외쳐 교실이 소리를 지른다.

**정지 슬라이드였다면** 보통의 골든벨 PPT 는 문제와 정답만 있다. 누가 남았는지는 칠판에, 시간은 휴대폰에 따로 둔다. 남은 사람이 문제 장을 넘어가도 이어지는 것, 한꺼번에 되살아나는 순간이 없다.

**왜 발표 자리여야 하나** 누가 남는지는 그 자리에서만 정해진다. 우승한 번호와 날짜가 '명예의 전당'에 남아 다음 골든벨의 표지에 뜬다. 문제 글은 연필로 고쳐서 다음 단원에 다시 쓴다.

## 구성

1. 표지
2. 규칙과 자리표
3. 문제 1 OX
4. 문제 2 OX
5. 문제 3 단답
6. 문제 4 단답
7. 문제 5 단답
8. 전반 종료
9. 패자 부활전
10. 문제 6
11. 문제 7
12. 문제 8
13. 골든벨 문제
14. 명예의 전당

## 쓰인 기능

`localStorage(장 사이에 이어지는 자리 상태, 덱 이름을 열쇠에)` · `PH.keep(명예의 전당)` · `PH.timer` · `연필(문제 고치기)` · `pptHtml.gotoSlide(부활전으로 건너뛰기)` · `pptshow`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 자리표, 타이머, 탈락과 부활로 판이 벌어진다. 우승 기록이 남는 것이 보조(H03).
- **순서**: 규칙, 판, 점수(남은 사람), 결승(마지막 문제)의 순서.
- **말투**: 화면의 글은 중계 자막이다. '17번 탈락', '남은 사람 아홉', '지난 대회 우승 7번, 두 번째 도전'처럼 현재형으로 짧게 외치고 전적을 소개한다. 진행하는 말은 담임이 입으로 한다.
- **디자인**: 방송 퀴즈의 점수판. 큰 숫자, 굵은 띠, 문제 번호. 교실 뒤에서도 남은 사람 수가 읽혀야 한다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/056-class-golden-bell 의 구성과 결정적 장면을 참고해서,
내 주제로 퀴즈 골든벨 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

법·제도·교과 내용처럼 사실에 기대는 주제를 다루는 발표 예시입니다. 전문 자문이 아니며, 등장하는 인물·단체·사례는 지어낸 것입니다. 실제로 쓰기 전에 최신 기준을 확인하세요. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
