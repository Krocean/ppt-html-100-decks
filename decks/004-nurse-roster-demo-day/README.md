# 004. 아무 날이나 휴가를 불러 주세요. 근무표를 다시 짭니다

**데모데이 3분 피칭** · A. 창업·투자 · 3장 · [전체 목록으로](../../README.md)

![데모데이 3분 피칭 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [004-nurse-roster-demo-day.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/004-nurse-roster-demo-day.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [004-nurse-roster-demo-day_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/004-nurse-roster-demo-day_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [004-nurse-roster-demo-day.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/004-nurse-roster-demo-day.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=004-nurse-roster-demo-day) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 병동 교대 근무표를 자동으로 짜는 서비스 '번표'의 대표
- **청중**: 액셀러레이터 데모데이의 심사위원 다섯 명과 객석 200명
- **목표**: 시범 도입할 병원 세 곳과 후속 투자 미팅
- **주제**: 간호사 3교대 근무표를 자동으로 짜는 스타트업이 데모데이 3분 동안, 심사위원이 부른 휴가를 슬라이드 안의 실제 제품에 넣어 근무표를 다시 짜 보이는 피칭

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 발표자가 심사위원에게 '아무 간호사나, 아무 날이나 휴가를 불러 주세요' 하고 그 칸을 누르면 슬라이드 안의 실제 제품이 열두 명의 4주 근무표를 그 자리에서 다시 짜 바뀐 칸들이 미끄러져 자리를 잡고 규칙 위반 0이 뜨며, 화면 가장자리에서는 3분이 계속 줄어들어 청중은 녹화가 아닌 진짜를 시간 안에 본다.

**정지 슬라이드였다면** 제품 화면 갈무리나 녹화 영상이 되어 '진짜 되는 건가'라는 의심이 남는다. 브라우저로 창을 바꾸다가 3분 가운데 20초를 잃는 사고도 그대로다.

**왜 발표 자리여야 하나** 입력이 심사위원의 입에서 나오므로 미리 짠 시연이 아님이 증명된다. 3분이라는 시간 제한이 화면에 같이 흐르고, 2분 45초에는 덱이 스스로 요청 장으로 넘어가 마이크가 꺼지기 전에 요청이 화면에 있다.

## 구성

1. 손으로 짜는 사흘
2. 휴가를 부르면 다시 짭니다
3. 숫자와 요청

## 쓰인 기능

`PH.timer` · `pptHtml.gotoSlide` · `pptshow/ppthide` · `document.startViewTransition` · `PH.loop`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 만든 제품(근무표 풀이기)이 슬라이드 안에서 실제로 돈다. 3분 시계와 자동 넘김이 보조(H14).
- **순서**: 3분 피칭은 문제 → 해법(시연) → 증거 → 요청을 세 장으로 줄인 것이다.
- **말투**: 200명이 뒷자리에서 한 번 듣고 기억해야 한다. 한 줄, 리듬, 제품이 주어인 문장.
- **디자인**: 큰 무대의 큰 화면. 어두운 배경에 제품 하나만 크게 놓고, 글자는 뒷줄에서도 읽히는 크기로.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/004-nurse-roster-demo-day 의 구성과 결정적 장면을 참고해서,
내 주제로 데모데이 3분 피칭 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
