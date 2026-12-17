# 047. 포스터의 점 하나를 가리키세요. 그 속으로 들어갑니다

**학회 포스터** · E. 대학·대학원 · 1장 · [전체 목록으로](../../README.md)

![학회 포스터 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [047-poster-dot-zoom.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/047-poster-dot-zoom.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [047-poster-dot-zoom_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/047-poster-dot-zoom_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [047-poster-dot-zoom.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/047-poster-dot-zoom.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=047-poster-dot-zoom) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 도시환경 전공 석사과정 연구자
- **청중**: 전자 포스터 화면 앞에 한 사람씩 들르는 방문자
- **목표**: 지나가는 사람을 붙잡고, 원자료를 묻는 전공자에게 그 자리에서 답한다. 누가 어디를 물었는지 남긴다
- **주제**: '가로수 그늘 한 줄은 버스 정류장을 얼마나 식히나': 정류장 24곳을 여름 동안 잰 연구의 포스터(지어낸 측정). 큰 그림의 점 24개가 저마다 그 정류장의 원자료로 들어가는 문이다

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 방문자가 큰 그림에서 혼자 튀는 점 하나를 가리키며 '저건 뭐죠?'라고 물으면 발표자가 그 점을 누르고, 포스터가 그 점 속으로 들어가 그 정류장의 하루치 곡선과 현장 약도가 펼쳐져 튄 까닭이 드러나며, 그 점에 쌓인 '물은 사람 수'가 다음 방문자의 30초 길을 정한다.

**정지 슬라이드였다면** 종이 포스터의 큰 그림에서 점은 점일 뿐이다. 튀는 점을 묻는 전공자에게는 노트북을 꺼내 원자료를 찾아 보여 주고, 그동안 다른 방문자는 지나간다. 누가 어디를 물었는지는 세션이 끝나면 기억나지 않는다.

**왜 발표 자리여야 하나** 어느 점으로 들어갈지는 방문자의 손가락이 정한다. 발표자가 옆에서 누르고 멈추고 짚는다. 방문자들이 물은 자리가 세션 내내 쌓여 다음 사람의 길이 되고(세션마다 길이 다르다), 끝난 뒤에는 논문을 고칠 때 볼 '가장 많이 의심받은 점'의 기록으로 파일에 남는다.

## 구성

1. 포스터의 점 하나를 가리키세요. 그 속으로 들어갑니다

## 쓰인 기능

`점에서 상세 판이 자라나는 확대(transform, View Transitions)` · `PH.keep` · `PH.kept` · `pptHtml.keepKeys(0 으로 전체로, 1·2 로 길 고르기)` · `펜` · `PH.ring`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 큰 한 장의 한 점을 키워 들어가 읽는다. 키우면 글씨가 커지는 것이 아니라 그 점의 원자료가 새로 나온다. 보조 H24 는 방문자들이 물은 횟수가 다음 방문자의 길 순서가 되기 때문이다(파일에도 남는다).
- **순서**: 전체 포스터 → 방문자가 가리킨 한 점 → 다시 전체. 틀의 이름 그대로다.
- **말투**: 포스터는 발표자가 자리를 비워도 혼자 읽혀야 한다. '여기서 시작하세요, 다음은 오른쪽'처럼 따라 하게 하는 안내문의 말투가 맞다.
- **디자인**: 학회 포스터 그 자체다. 단 구분, 그림 번호, 캡션의 규칙을 지켜야 포스터 세션에 걸 수 있는 것으로 보인다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/047-poster-dot-zoom 의 구성과 결정적 장면을 참고해서,
내 주제로 학회 포스터 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
