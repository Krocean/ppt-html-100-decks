# 082. 10월 12일, 어머니는 걸어서 식장에 들어갈 수 있을까

**병원 환자 설명** · I. 공공·전문직 · 4장 · [전체 목록으로](../../README.md)

![병원 환자 설명 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [082-knee-surgery-calendar.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/082-knee-surgery-calendar.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [082-knee-surgery-calendar_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/082-knee-surgery-calendar_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [082-knee-surgery-calendar.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/082-knee-surgery-calendar.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=082-knee-surgery-calendar) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 동네 정형외과 전문의
- **청중**: 무릎 관절염 말기 진단을 받은 67세 환자와 함께 온 딸(진료실 모니터 앞)
- **목표**: 지금 수술, 결혼식 뒤 수술, 수술 없이 주사와 운동이라는 세 길을 환자의 일정 위에서 비교해 환자가 스스로 고르게 하고, 설명한 내용을 기록으로 남긴다
- **주제**: 넉 달 뒤 딸의 결혼식을 앞둔 67세 환자에게 무릎 인공관절 수술의 시기를 설명하는 진료실 상담

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 환자가 '10월 둘째 주에 딸 결혼식이 있어요'라고 말하면 의사가 달력에서 그 날을 찍고, 나란히 놓인 세 가지 길의 회복 띠에 그 날짜의 세로줄이 그어져 '지금 수술하면 그날은 지팡이 없이 걷는 단계, 식 뒤로 미루면 그날은 지금의 통증 그대로, 수술 없이 가면 주사 효과가 남아 있을 때'가 한 줄에 나란히 뜨고 환자와 딸이 같은 줄을 본다.

**정지 슬라이드였다면** '보통 석 달이면 걸으십니다'라는 평균만 남는다. 환자가 알고 싶은 것은 평균이 아니라 '그날의 나'인데, 날짜가 환자마다 달라 미리 그려 둘 수 없다. 종이에 그려 주면 세 길이 같은 눈금에 놓이지 않고 진료실을 나서면 사라진다.

**왜 발표 자리여야 하나** 날짜는 진료실에서 환자의 입에서 나온다. 의사가 환자와 보호자 앞에서 그 날짜를 찍고, 환자가 물은 질문과 고른 길이 설명 기록으로 파일에 남아 다음 진료에서 그대로 열린다. 혼자 보는 안내 페이지에는 '의사가 내 날짜로 설명해 주었다'가 없다.

## 구성

1. 지금 무릎
2. 세 가지 길과 그날
3. 길마다 나쁜 경우
4. 오늘 정한 것과 남은 질문

## 쓰인 기능

`PH.keep` · `PH.kept` · `data-zoom` · `펜` · `ph-frag`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 세 가지 길을 같은 입력(환자의 날짜)으로 같은 눈금에 나란히 놓는다(H22). 넣는 것은 환자 한 사람의 일정이다(H02).
- **순서**: 고르는 길에 따라 그날과 1년 뒤가 달라지는 갈림길이다. 어느 길이 옳다고 정해 두지 않는다.
- **말투**: 쉬운 말로, 단정은 조심스럽게, 고르는 것은 환자가 한다.
- **디자인**: 67세 환자가 진료실 모니터로 본다. 큰 글자와 픽토그램(지팡이, 계단, 운전), 색 셋으로 끝나는 환자용 결정 안내문이 본보기다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/082-knee-surgery-calendar 의 구성과 결정적 장면을 참고해서,
내 주제로 병원 환자 설명 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

법·제도·교과 내용처럼 사실에 기대는 주제를 다루는 발표 예시입니다. 전문 자문이 아니며, 등장하는 인물·단체·사례는 지어낸 것입니다. 실제로 쓰기 전에 최신 기준을 확인하세요. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
