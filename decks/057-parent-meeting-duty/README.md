# 057. '수요일은 안 돼요' 한마디에 배정표가 다시 짜입니다

**학부모 총회·학급 운영 안내** · F. 초중고 수업 · 4장 · [전체 목록으로](../../README.md)

![학부모 총회·학급 운영 안내 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [057-parent-meeting-duty.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/057-parent-meeting-duty.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [057-parent-meeting-duty_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/057-parent-meeting-duty_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [057-parent-meeting-duty.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/057-parent-meeting-duty.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=057-parent-meeting-duty) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 달빛내초등학교 3학년 2반 담임
- **청중**: 3월 학부모 총회에 온 학부모 열여덟 명, 교실
- **목표**: 학급 운영 안내를 짧게 끝내고, 등굣길 교통 봉사 날짜와 학급 역할을 그 자리에서 확정해 돌아가게 한다
- **주제**: 3월 학부모 총회. 담임의 편지와 1학기 달력으로 안내를 마친 뒤, 스물두 가정의 교통 봉사 날짜를 화면에서 나누고 사정을 듣고 고쳐서 표 슬라이드로 남긴다

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 담임이 '나누기'를 누르면 스물두 가정의 번호표가 1학기 달력의 날짜 칸으로 한 장씩 날아가 앉고, 한 학부모가 '수요일은 안 돼요'라고 하면 그 표를 금요일로 끌어 옮기자 밀려난 표가 빈 날짜로 따라 옮겨 가며, '확정'을 누르면 배정표가 PowerPoint 표 슬라이드로 생겨 그날 저녁 알림장에 붙는다.

**정지 슬라이드였다면** 빈 표를 띄워 놓고 손 드는 사람을 기다리거나, 회신서를 일주일 동안 걷는다. 그 자리에서 나온 사정을 넣어 다시 짜고, 모두가 보는 앞에서 고르게 나뉜 것을 확인하는 일이 없다.

**왜 발표 자리여야 하나** 당사자가 한 방에 모이는 날은 이날뿐이다. 그 자리에서 나온 사정이 들어가고, 여럿이 보는 앞에서 정해지고, 결과가 고칠 수 있는 도형 슬라이드로 파일에 남아 인쇄와 알림장으로 간다.

## 구성

1. 담임의 편지
2. 1학기 달력
3. 교통 봉사 나누기
4. 확정본

## 쓰인 기능

`pptHtml.addShapes(새 슬라이드)` · `PH.keep(배정 상태)` · `끌어 놓기(pointer events)` · `연필(일정과 역할 이름 고치기)`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 총회에서 정한 배정이 PowerPoint 도형으로 된 새 슬라이드가 된다. 표를 끌면 밀려난 표가 따라 움직이는 것이 보조(H16).
- **순서**: 열기(편지), 펼치기(달력과 일정), 모으기(나누고 사정 듣기), 확정(표로 남기기).
- **말투**: '3학년 2반 부모님께'로 시작하는 담임의 편지. 첫 만남이라 안내문보다 편지가 맞다.
- **디자인**: 가정통신문과 학습지의 종이. 학교 이름 머리, 학년 반 칸, 점선 절취선과 회신란, 빈칸에 채워 넣는 표. 배정판이 회신란을 그 자리에서 다 채운 통신문처럼 보이고, 확정본은 그대로 인쇄해 알림장에 붙일 모양이다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/057-parent-meeting-duty 의 구성과 결정적 장면을 참고해서,
내 주제로 학부모 총회·학급 운영 안내 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
