# 064. 부모님을 앞으로 몇 번 더 볼 수 있을까요

**대중 강연** · G. 강의·교육·연수 · 1장 · [전체 목록으로](../../README.md)

![대중 강연 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [064-how-many-more-visits.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/064-how-many-more-visits.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [064-how-many-more-visits_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/064-how-many-more-visits_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [064-how-many-more-visits.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/064-how-many-more-visits.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=064-how-many-more-visits) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 지어낸 강연자, 요양병원에서 15년 일한 사회복지사
- **청중**: 시립 도서관 시민 강연에 온 150명, 15분
- **목표**: 청중이 이번 주 안에 부모에게 전화 한 통을 걸게 한다
- **주제**: 우리는 남은 시간을 '해'로 세기 때문에 넉넉하다고 착각한다는 이야기를, 한 사람의 숫자로 '남은 만남의 횟수'를 세어 보이는 15분 강연

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 강연자가 맨 앞줄 한 사람에게 부모님 연세와 한 해에 찾아뵙는 횟수를 물어 넣고 휠을 굴리면, 화면을 채운 인생 4천 칸이 스크롤을 따라 꺼지다 점 몇십 개만 남고, 강연자는 그동안 한마디도 하지 않는다.

**정지 슬라이드였다면** 숫자가 미리 정한 평균이 되어 남의 얘기로 들린다. 칸이 꺼져 가는 길이를 눈으로 따라가는 시간이 없어 '서른 번'이 그냥 글자가 된다.

**왜 발표 자리여야 하나** 그 방에 앉은 한 사람의 숫자가 150명 앞에서 계산된다. 스크롤의 속도, 곧 침묵의 길이를 강연자가 손으로 정한다. 같은 페이지를 혼자 열면 계산기지만 무대에서는 그 침묵이 강연이다.

## 구성

1. 남은 만남을 세는 한 장

## 쓰인 기능

`animation-timeline: scroll()` · `position: sticky` · `숫자 입력창` · `휠 스크롤`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 한 장 안에서 스크롤로 이야기 전체가 풀린다(H06). 청중 한 사람의 조건으로 결과가 나온다(H02).
- **순서**: 장을 넘기는 끊김 없이 한 호흡으로 가야 침묵이 선다. 한 장 스크롤.
- **말투**: 좋은 강연자는 화면에 한 줄만 두고 나머지는 말로 한다. 짧은 문장과 여백.
- **디자인**: 검은 바탕, 넓은 화면, 아래쪽 자막 한 줄. 4천 칸이 화면의 전부여야 하므로 꾸밈이 없는 다큐의 모습이 맞다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/064-how-many-more-visits 의 구성과 결정적 장면을 참고해서,
내 주제로 대중 강연 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

공개된 사실과 자료에 기대어 만든 발표 예시입니다. 등장하는 인물·단체·사례는 지어낸 것이고, 수치와 날짜는 실제로 쓰기 전에 원자료로 다시 확인하세요. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
