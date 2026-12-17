# 083. 가장 싼 검사로 맞혀 보세요: 열흘째 열이 나는 52세

**의학 증례 발표** · I. 공공·전문직 · 8장 · [전체 목록으로](../../README.md)

![의학 증례 발표 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [083-fever-case-conference.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/083-fever-case-conference.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [083-fever-case-conference_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/083-fever-case-conference_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [083-fever-case-conference.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/083-fever-case-conference.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=083-fever-case-conference) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 수련병원 내과 전공의 3년 차
- **청중**: 월례 증례 집담회에 모인 전공의, 전임의, 교수 40여 명
- **목표**: 진단이 9일 늦어진 증례를 청중이 직접 검사를 골라 가며 다시 겪게 하고, 비싼 검사보다 먼저 했어야 할 일을 가져가게 한다
- **주제**: 늦가을에 열흘째 열과 발진으로 온 52세 환자. 답은 다시 한 신체 진찰에 있었는데 병원은 CT 와 배양 검사부터 냈던 증례(쯔쯔가무시병을 염두에 둔 지어낸 증례)

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 청중이 '혈액 배양이요', 'CT 요' 하고 부르는 대로 발표자가 검사 주문판에서 그 검사를 누르면 결과지가 열리고, 옆의 감별 진단 목록이 순위를 바꿔 다시 줄을 서며 쓴 검사비와 지나간 입원 날짜가 쌓이다가, 누군가 0원짜리 '신체 진찰 다시 하기'를 부르는 순간 목록이 한 줄로 줄어들고 청중이 탄식한다.

**정지 슬라이드였다면** 정지 슬라이드에서는 공개 순서가 발표자가 정한 한 가지뿐이라 청중은 구경만 한다. '나라면 무엇을 먼저 냈을까'가 사라지고, 내가 고른 순서의 값(돈과 날짜)을 볼 수 없으며, 감별 진단이 검사마다 다시 줄 서는 과정을 따라갈 수 없다.

**왜 발표 자리여야 하나** 검사 순서를 청중이 그 자리에서 부른다. 집담회마다 다른 길이 나오고, 손 들어 정한 진단 투표와 '오늘 이 방이 쓴 검사비'가 파일에 남아 다음 달 다른 연차 앞에서 견줄 수 있다. 혼자 푸는 웹 문제와 달리 틀리는 것을 같이 겪는다.

## 구성

1. 규칙: 가장 싼 검사로 맞혀 보세요
2. 내원 당시: 열흘째 고열과 발진
3. 검사 주문판: 부르는 대로 열리는 감별 진단
4. 진단 투표: 이 방의 최종 진단 남기기
5. 공개: 9일째 겨드랑이 가피와 48시간 해열
6. 비교: 여러분의 순서와 실제 9일·214만 원
7. 왜 놓쳤나: 빠진 진찰 부위와 묻지 않은 질문
8. 가져갈 것 셋과 이 증례의 한계

## 쓰인 기능

`PH.keep` · `PH.kept` · `pptHtml.gotoSlide` · `data-zoom` · `poll` · `PH.ring`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 검사를 하나씩 열고 되돌릴 수 있고 그때마다 진단 목록이 다시 선다(H12). 가장 싸게 맞히기라는 판이 벌어지고 투표가 남는다(H13).
- **순서**: 질문(이 열은 무엇인가), 단서(검사), 뒤집기(답은 진찰에 있었다), 답의 순서다.
- **말투**: 증례 발표의 말투다. 한정어를 쓰고, 한 증례의 한계를 먼저 말하고, 근거를 인용한다.
- **디자인**: 활력 징후 기록지, 검사 결과지, 경과 기록의 모양을 그대로 쓴다. 결과지가 실제 양식처럼 생겨야 열어 보는 맛이 난다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/083-fever-case-conference 의 구성과 결정적 장면을 참고해서,
내 주제로 의학 증례 발표 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

법·제도·교과 내용처럼 사실에 기대는 주제를 다루는 발표 예시입니다. 전문 자문이 아니며, 등장하는 인물·단체·사례는 지어낸 것입니다. 실제로 쓰기 전에 최신 기준을 확인하세요. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
