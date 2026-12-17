# 053. 지도 네 장으로 외운 전쟁을 하루씩 다시 틉니다

**역사 수업** · F. 초중고 수업 · 5장 · [전체 목록으로](../../README.md)

![역사 수업 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [053-korean-war-frontline.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/053-korean-war-frontline.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [053-korean-war-frontline_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/053-korean-war-frontline_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [053-korean-war-frontline.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/053-korean-war-frontline.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=053-korean-war-frontline) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 느티말중학교 3학년 역사 교사
- **청중**: 3학년 1반 25명
- **목표**: 6·25 전쟁을 지도 네 장이 아니라 시간의 길이로 느끼게 한다. 선이 멈춘 뒤의 2년을 생각하게 한다
- **주제**: 중3 역사 6·25 전쟁. 전쟁의 모든 날을 같은 빠르기로 틀면 전선은 첫 1년에 한반도를 오르내리고 남은 2년은 거의 움직이지 않는다

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 선생님이 재생을 누르면 연표의 손잡이가 하루하루 같은 빠르기로 가면서 전선이 낙동강까지 내려갔다 압록강까지 올라갔다 다시 내려오고, 학생들이 '이쯤 휴전 회담이 시작됐겠다' 싶을 때 '멈춰!'를 외쳐 그 날짜에 반의 핀을 꽂지만, 실제 시작일은 훨씬 앞에 찍히고 그 뒤 2년 동안 선이 거의 움직이지 않는 화면을 교실이 말없이 지켜본다.

**정지 슬라이드였다면** 교과서의 지도 네 장은 선이 어디까지 갔는지는 보여 주지만 얼마나 오래 걸렸는지는 보여 주지 못한다. 움직임이 멈춘 2년의 길이가 사라진다.

**왜 발표 자리여야 하나** 반이 외친 '멈춰'의 날짜가 핀으로 들어간다. 선이 멈춘 구간을 선생님이 말없이 틀어 두는 것은 교실에서만 되는 연출이다. '서울은 몇 번 주인이 바뀌었어요?' 같은 질문에는 손잡이를 끌어서 답한다.

## 구성

1. 질문: 전쟁 3년 1개월
2. 전선의 시간: 하루씩 재생
3. 서울의 주인: 1,128일의 띠
4. 멈춘 2년: 회담과 고지전
5. 정전 협정: 왜 2년이 더 걸렸을까

## 쓰인 기능

`끌기와 재생(범위 입력)` · `SVG 지도와 전선` · `PH.keep(반이 꽂은 핀)` · `PH.loop` · `펜`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 연표를 끌거나 틀면 지도 전체가 그 날의 모습이 된다. 지도 위에서 서울과 전선을 찾는 것이 보조(H15).
- **순서**: 질문(선은 얼마나 오래 움직였나), 단서(재생), 뒤집기(회담은 일찍 시작됐다), 답(멈춘 2년)의 순서.
- **말투**: 전쟁을 다루는 화면은 말이 적어야 한다. 날짜와 짧은 한 줄, 나머지는 여백.
- **디자인**: 어두운 와이드 화면, 아래 자막 한 줄, 날짜 표시. 기록 영화처럼 건조하게.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/053-korean-war-frontline 의 구성과 결정적 장면을 참고해서,
내 주제로 역사 수업 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

공개된 사실과 자료에 기대어 만든 발표 예시입니다. 등장하는 인물·단체·사례는 지어낸 것이고, 수치와 날짜는 실제로 쓰기 전에 원자료로 다시 확인하세요. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
