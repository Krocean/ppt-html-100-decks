# 045. 가장 짧은 길에는 계단이 마흔한 개 있었다

**캡스톤·졸업 작품 발표** · E. 대학·대학원 · 6장 · [전체 목록으로](../../README.md)

![캡스톤·졸업 작품 발표 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [045-stairless-campus-route.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/045-stairless-campus-route.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [045-stairless-campus-route_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/045-stairless-campus-route_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [045-stairless-campus-route.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/045-stairless-campus-route.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=045-stairless-campus-route) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 컴퓨터공학과 4학년 캡스톤 팀 4명
- **청중**: 학과 교수 심사단과 산업체 심사위원, 전시를 보러 온 사람들
- **목표**: 캡스톤 경진 평가의 시연 점수. 되는 것만 골라 찍은 영상이 아니라는 것을 보인다
- **주제**: '계단 없는 길': 휠체어와 유모차를 위한 캠퍼스 길 찾기. 지어낸 대학의 건물 14곳, 길 137구간의 경사·계단·엘리베이터를 직접 재서 만든 졸업 작품

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 심사위원이 출발 건물과 도착 건물을 부르면 발표자가 지도에서 그 둘을 누르고, 슬라이드 안에서 진짜 경로 계산이 돌아 계단 없는 길이 그려지며, '그 엘리베이터가 고장이면요?'라는 말에 엘리베이터를 꺼 버리자 길이 다른 쪽으로 돌아간다.

**정지 슬라이드였다면** 녹화 영상과 화면 캡처는 팀이 고른 경로만 보여 줘서 '되는 것만 보여 준 것 아니냐'는 의심을 지우지 못한다. 발표 창과 시연 창을 오가는 사이 흐름이 끊기고, 그때 꼭 뭔가 안 열린다.

**왜 발표 자리여야 하나** 입력이 심사위원에게서 나온다(짜 둔 것이 아니라는 증명). 발표자가 청중 앞에서 다룬다. 심사에서 돌려 본 경로들이 파일에 남아 전시 부스에서 다시 연다.

## 구성

1. 문제: 계단 마흔한 개
2. 조사: 길 137구간 실측
3. 방법: 비용 규칙 세 가지
4. 시연: 계단 없는 길 찾기
5. 검증: 다섯 경로 실주행
6. 한계와 인계 계획

## 쓰인 기능

`SVG 지도` · `페이지 안 경로 계산` · `PH.keep` · `pptshow 에서 지도 처음으로` · `선이 그려지는 효과(stroke-dashoffset)`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 만든 작품의 계산이 슬라이드 안에서 실제로 돈다. 보조 H15 는 그 무대가 캠퍼스 지도이기 때문이다.
- **순서**: 문제(계단 마흔한 개) → 해법(비용 규칙) → 증거(시연과 실측) → 요청(평가와 인계). 캡스톤 평가표의 순서와 같다.
- **말투**: 공학 심사에서는 명사로 끝나는 짧은 문장과 잰 값이 통한다. 꾸미는 말이 없어야 시연이 돋보인다.
- **디자인**: 길 찾기 작품이니 노선도와 안내 표지의 말을 쓴다. 굵은 선, 색으로 가른 경로, 픽토그램이 지도를 한눈에 읽게 한다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/045-stairless-campus-route 의 구성과 결정적 장면을 참고해서,
내 주제로 캡스톤·졸업 작품 발표 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

법·제도·교과 내용처럼 사실에 기대는 주제를 다루는 발표 예시입니다. 전문 자문이 아니며, 등장하는 인물·단체·사례는 지어낸 것입니다. 실제로 쓰기 전에 최신 기준을 확인하세요. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
