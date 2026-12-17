# 084. 증거 14개를 피고의 주장대로 놓아 보았습니다

**법률 상담·변론 자료** · I. 공공·전문직 · 13장 · [전체 목록으로](../../README.md)

![법률 상담·변론 자료 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [084-court-timeline-argument.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/084-court-timeline-argument.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [084-court-timeline-argument_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/084-court-timeline-argument_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [084-court-timeline-argument.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/084-court-timeline-argument.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=084-court-timeline-argument) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 원고(앱 개발 외주사)의 소송대리인 변호사
- **청중**: 민사 단독 재판부와 상대 대리인(변론기일의 구두 변론 15분)
- **목표**: 잔금 4,200만 원 청구를 인용받고, 납품이 50일 늦었다는 피고의 지체상금 공제 항변을 물리친다
- **주제**: 앱 개발 용역 대금 소송. 발주사는 앱이 5월 20일에야 완성되었다고 하는데 증거 14개의 날짜는 3월 28일을 가리키는 사건의 구두 변론 자료

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 변호사가 '이번에는 피고의 주장대로 놓아 보겠습니다' 하고 스위치를 넘기면, 연표 위에서 원고의 줄거리로 이어져 있던 증거 14개의 선이 풀려 피고의 줄거리(5월 20일 완성)로 다시 이어지다가 그 줄거리로는 설명되지 않는 증거 셋만 붉게 외톨이로 남고, 재판부가 번호를 부르는 증거의 원본이 그 자리에서 크게 열린다.

**정지 슬라이드였다면** 두 줄거리를 슬라이드 두 장으로 따로 보여 주면 '같은 증거 14개'가 다시 이어진다는 것이 보이지 않아, 외톨이 셋이 변호사가 골라 놓은 것처럼 보인다. 재판부가 증거 번호를 물을 때마다 종이 기록을 넘기게 된다.

**왜 발표 자리여야 하나** 법정에서 변호사가 재판부 앞에서 직접 넘긴다. 어느 증거를 열지는 재판부의 질문이 정하고, 15분 안에 상대 주장을 상대의 말대로 놓아 무너뜨리는 것은 말로 하는 변론에서만 생기는 일이다. 서면이나 웹 문서는 읽는 순서를 재판부에 맡긴다.

## 구성

1. 표지: 사건 2025가단48102 용역대금 청구
2. 다툼 없는 사실 다섯 줄
3. 쟁점은 완성일 하나: 3월 28일 대 5월 20일
4. 원고의 줄거리: 증거 14개가 한 줄로 이어집니다
5. 피고의 주장대로 놓으면 증거 셋이 외톨이로 남습니다
6. 외톨이 1: 3월 28일 검수 확인 전자우편(갑 제6호증)
7. 외톨이 2: 4월 2일 앱 장터 등록 화면(갑 제8호증)
8. 외톨이 3: 4월분 매출 정산서 6,840만 원(갑 제11호증)
9. 4월 10일 뒤 요청 11건: 과업 외 추가 9건, 하자 0건
10. 계약서 제5조(검수)와 제9조(지체상금) 원문 대조
11. 피고의 예상 반박 둘과 기록에 따른 답
12. 청구액 계산: 증거대로 4,398만 원 대 피고 주장 2,904만 원
13. 구하는 판결과 증거 14개 색인 목록

## 쓰인 기능

`PH.keep` · `PH.kept` · `pptHtml.gotoSlide` · `data-zoom` · `ph-frag` · `View Transitions` · `PH.timer`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 같은 연표 위에 원고의 줄거리와 피고의 줄거리를 겹쳐 놓고 넘겨 본다(H11). 남은 증거는 원본을 확대해 읽는다(H17).
- **순서**: 주장, 증거, 상대의 반박, 구하는 판결의 순서다.
- **말투**: 준비서면과 판결문의 문장이다. 쟁점, 판단, 이유. 형용사 없이 날짜와 호증 번호로 말한다.
- **디자인**: 사건 기록철의 모양이다. 호증 번호 딱지, 쪽 번호, 접수 도장, 타자기 느낌의 날짜.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/084-court-timeline-argument 의 구성과 결정적 장면을 참고해서,
내 주제로 법률 상담·변론 자료 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

법·제도·교과 내용처럼 사실에 기대는 주제를 다루는 발표 예시입니다. 전문 자문이 아니며, 등장하는 인물·단체·사례는 지어낸 것입니다. 실제로 쓰기 전에 최신 기준을 확인하세요. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
