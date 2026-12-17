# 009. 평균 매출은 보여 드리지 않겠습니다

**프랜차이즈 가맹 설명회** · A. 창업·투자 · 9장 · [전체 목록으로](../../README.md)

![프랜차이즈 가맹 설명회 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [009-franchise-briefing.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/009-franchise-briefing.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [009-franchise-briefing_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/009-franchise-briefing_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [009-franchise-briefing.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/009-franchise-briefing.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=009-franchise-briefing) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 무인 스터디카페 프랜차이즈 '한칸'의 가맹 담당 이사
- **청중**: 가맹 설명회에 온 예비 점주 서른 명(퇴직을 앞둔 직장인, 건물주, 부업을 찾는 자영업자)
- **목표**: 과장 없는 숫자로 신뢰를 얻어 개별 상담 예약을 받기
- **주제**: 무인 스터디카페 가맹본부가 설명회에서, 객석의 예비 점주가 부른 평수와 상권으로 가맹점 87곳 가운데 비슷한 곳의 잘되는 점포, 중간 점포, 안되는 점포의 월 손익을 나란히 여는 가맹 설명회

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 객석의 한 분이 '학원가, 40평, 보증금 5천'이라고 부르면 발표자가 그대로 넣고, 가맹점 87곳의 점 가운데 조건이 비슷한 열한 곳만 남아 그중 잘되는 곳, 중간, 안되는 곳 세 점포의 월 손익서가 나란히 열리며, 그분은 임대료와 로열티를 다 빼고 사장 손에 남는 돈의 범위를 자기 조건으로 본다.

**정지 슬라이드였다면** '가맹점 평균 월 매출 ○○만 원' 한 줄과 잘되는 점포의 사진이 남는다. 자기 조건에서는 얼마인지, 안되는 곳은 얼마인지는 설명회가 끝나도 알 수 없다.

**왜 발표 자리여야 하나** 조건이 객석에서 나오고, 안되는 점포의 숫자를 본사가 서른 명 앞에서 직접 연다. 설명회에서 넣은 조건들이 파일에 남아, 뒤이은 개별 상담에서 그 사람의 화면부터 다시 연다.

## 구성

1. 평균 매출은 보여 드리지 않겠습니다
2. 예비 점주께서 가장 묻기 어려운 질문 일곱 개
3. 내 조건이면 얼마가 남습니까
4. 처음에 얼마가 듭니까
5. 본사는 무엇으로 법니까
6. 안되는 점포는 왜 안됩니까
7. 그만두면 어떻게 됩니까
8. 근처에 또 내줍니까
9. 오늘 넣은 조건으로 개별 상담을 예약합니다

## 쓰인 기능

`PH.keep` · `PH.kept` · `pptHtml.gotoSlide` · `data-tip` · `table`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 청중 한 사람의 조건(상권, 평수, 보증금)을 넣으면 그 사람의 결과가 나온다. 상·중·하 세 점포를 같은 조건으로 나란히 놓는 것이 보조(H22).
- **순서**: 예비 점주가 정말 묻고 싶지만 묻기 어려운 질문 일곱 개가 곧 차례다.
- **말투**: 밀어붙이지 않는 상담가의 말. '이 조건이시면 이 점은 꼭 보셔야 합니다'처럼 권하고 되묻는다.
- **디자인**: 무인 매장에는 화면이 둘 있다. 손님이 누르는 입구의 키오스크와 점주가 날마다 보는 관리 화면이다. 큰 단추, 좌석 배치도, 오늘 매출, 하루 마감 정산표의 모습을 그대로 써서 '점주가 되면 보게 될 화면'으로 설명회를 한다. 세 점포의 월 손익서는 마감 정산표의 꼴로 나란히 선다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/009-franchise-briefing 의 구성과 결정적 장면을 참고해서,
내 주제로 프랜차이즈 가맹 설명회 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

법·제도·교과 내용처럼 사실에 기대는 주제를 다루는 발표 예시입니다. 전문 자문이 아니며, 등장하는 인물·단체·사례는 지어낸 것입니다. 실제로 쓰기 전에 최신 기준을 확인하세요. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
