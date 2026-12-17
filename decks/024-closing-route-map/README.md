# 024. 여러분 회사는 지금 저희의 몇 번째 역입니까

**고객 성공 사례 발표** · C. 영업·마케팅 · 8장 · [전체 목록으로](../../README.md)

![고객 성공 사례 발표 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [024-closing-route-map.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/024-closing-route-map.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [024-closing-route-map_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/024-closing-route-map_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [024-closing-route-map.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/024-closing-route-map.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=024-closing-route-map) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 주문·정산 자동화 서비스를 14개월 쓴 식자재 유통사의 운영팀장(고객 당사자)
- **청중**: 공급사가 연 사용자 모임에 온 같은 업종 실무자 120명
- **목표**: '저 회사니까 됐겠지'를 '우리는 저 길의 어디쯤'으로 바꾼다
- **주제**: 월말 마감이 9일 걸리던 식자재 유통사가 2일이 되기까지의 14개월을 노선도로 그리고, 객석의 회사가 그 노선의 몇 번째 역인지 찍어 주는 사례 발표

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 객석의 한 사람이 자기 회사의 월 주문 건수와 마감에 걸리는 날수를 부르면 발표자가 받아 넣고, 사례 회사가 14개월 동안 지나온 노선도 위에 그 회사의 역이 켜지며 '저희의 작년 5월 역입니다. 여기서 네 정거장 뒤에 마감이 닷새가 됐습니다'가 뜬다.

**정지 슬라이드였다면** 전과 후의 숫자 두 개만 남고, 듣는 사람은 자기 회사가 그 사이 어디에 있는지 알 수 없다. 더 나빠졌던 두 달 같은 중간 역은 빠지거나 지나간다.

**왜 발표 자리여야 하나** 숫자가 객석에서 나온다. 서너 회사의 점이 같은 노선 위에 찍히면 그 방 사람들이 서로의 자리를 보게 되고, 쉬는 시간의 대화가 거기서 시작된다. 찍힌 점은 파일에 남는다.

## 구성

1. 장면: 밤 11시의 거래명세서
2. 노선도 전체: 마감 9일에서 2일까지
3. 첫 두 역: 11일로 나빠진 두 달
4. 셋째에서 여섯째 역: 코드 정리 넉 달
5. 일곱째에서 열째 역: 마감 닷새와 정시 퇴근
6. 열한째에서 종점: 마감 이틀과 남은 문제 둘
7. 여러분의 역: 객석 회사 찍기
8. 다음 역까지: 필요했던 세 가지와 질문

## 쓰인 기능

`PH.keep` · `PH.kept` · `data-zoom`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: H02: 청중 한 사람의 숫자를 넣으면 그 사람의 자리가 나온다. 보조 H07: 노선을 따라 달을 옮기면 화면이 그 달의 모습이 된다.
- **순서**: S05 여정: 열네 달을 순서대로 지나간다. 나빠진 구간을 건너뛰지 않는 것이 믿음을 만든다.
- **말투**: V10 잡지 기사: 고객 당사자의 이야기는 숫자가 아니라 장면으로 시작한다. '작년 3월 31일 밤 11시, 사무실에는 저 혼자였습니다.'
- **디자인**: D11 노선도·사인 시스템: 열네 달이 열네 역이다. '지금 몇 번째 역인가'라는 물음이 노선도에서만 한눈에 읽힌다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/024-closing-route-map 의 구성과 결정적 장면을 참고해서,
내 주제로 고객 성공 사례 발표 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
