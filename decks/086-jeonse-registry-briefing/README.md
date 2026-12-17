# 086. 등기부등본 세 통 가운데 계약해도 되는 집은 하나

**부동산 매물 브리핑** · I. 공공·전문직 · 7장 · [전체 목록으로](../../README.md)

![부동산 매물 브리핑 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [086-jeonse-registry-briefing.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/086-jeonse-registry-briefing.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [086-jeonse-registry-briefing_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/086-jeonse-registry-briefing_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [086-jeonse-registry-briefing.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/086-jeonse-registry-briefing.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=086-jeonse-registry-briefing) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 개업 공인중개사
- **청중**: 첫 전셋집을 구하는 신혼부부(중개사무소의 큰 모니터 앞)
- **목표**: 오늘 본 전세 매물 셋 가운데 보증금이 안전한 집을 부부가 등기부를 보고 스스로 가려내게 하고, 계약 전 확인 순서를 남긴다
- **주제**: 다가구 주택, 아파트, 신축 빌라의 전세 매물 셋을 등기부등본을 같이 읽으며 '집이 경매에 넘어가면 보증금이 얼마 돌아오는가'로 비교하는 브리핑

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 부부가 '보증금은 2억 3천이요'라고 말하면 중개사가 그 숫자를 넣고, 크게 띄운 등기부등본의 줄이 위에서부터 차례로 불이 켜지며 경매 낙찰가 막대에서 제 몫을 떼어 가다가, 등기부에는 없는 '먼저 들어온 세입자들'의 점선 줄이 끼어든 뒤 맨 끝의 부부 몫이 다 채워지지 못하고 모자란 4천만 원이 붉게 남는 것을 부부가 본다.

**정지 슬라이드였다면** '선순위 근저당이 있으니 조심하세요'라는 말로 끝난다. 등기부의 어느 줄이 내 돈보다 먼저인지, 내 보증금을 넣으면 얼마가 모자라는지는 매물과 보증금마다 달라 미리 그려 둘 수 없고, 서류를 확대해 줄을 짚으며 읽는 일이 빠진다.

**왜 발표 자리여야 하나** 중개사가 계약하려는 사람 앞에서 그 사람의 보증금으로 계산한다. 부부가 '낙찰가가 더 낮으면요' 하고 묻는 값이 그 자리에서 들어가고, 셋을 같은 조건으로 놓은 결과와 계약 전 확인 표시가 파일에 남아 부부가 집에 가져간다. 중개사가 불리한 것까지 눌러 보였다는 것이 믿음이 된다.

## 구성

1. 오늘 본 집 셋
2. 등기부 읽는 법
3. 다가구 주택 검증
4. 아파트 검증
5. 신축 빌라 신탁
6. 세 집 나란히 비교
7. 계약 전 확인 순서

## 쓰인 기능

`PH.keep` · `PH.kept` · `data-zoom` · `펜` · `ph-frag` · `PH.ring`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 등기부등본이라는 서류를 크게 띄워 줄마다 확대하고 표시하며 같이 읽는다(H17). 넣는 값은 그 부부의 보증금이다(H02).
- **순서**: 매물 셋을 한 가지 기준(보증금이 돌아오는가)으로 겨루게 하고 판정한다.
- **말투**: 누구나 따라 하게 순서와 금지로 말한다. '이 줄이 있으면 계약하지 않습니다'.
- **디자인**: 등기부등본과 계약서의 양식, 열람용 도장, 접수 번호가 그대로 화면이다. 서류를 읽는 법을 가르치는 덱이니 서류처럼 생겨야 한다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/086-jeonse-registry-briefing 의 구성과 결정적 장면을 참고해서,
내 주제로 부동산 매물 브리핑 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

법·제도·교과 내용처럼 사실에 기대는 주제를 다루는 발표 예시입니다. 전문 자문이 아니며, 등장하는 인물·단체·사례는 지어낸 것입니다. 실제로 쓰기 전에 최신 기준을 확인하세요. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
