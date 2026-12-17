# 021. 열두 장 가져왔습니다. 세 장만 고르세요

**제품 소개서** · C. 영업·마케팅 · 14장 · [전체 목록으로](../../README.md)

![제품 소개서 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [021-bento-product-selector.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/021-bento-product-selector.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [021-bento-product-selector_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/021-bento-product-selector_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [021-bento-product-selector.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/021-bento-product-selector.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=021-bento-product-selector) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 소규모 사업장용 근무표·급여 정리 서비스의 영업 담당
- **청중**: 매장 세 곳, 직원 서른 명을 둔 베이커리 카페 대표와 점장 한 사람(첫 방문 미팅, 40분)
- **목표**: 한 매장 2주 시범 도입 날짜를 받아 낸다
- **주제**: 근무표·급여 서비스 영업 담당이 카페 대표에게, 소개서 열두 장 가운데 대표가 고른 고민 세 개에만 답하고 끝내는 첫 미팅

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 발표자가 사장님 말로 쓴 고민 열두 칸의 벽을 띄우고 '세 개만 골라 주세요'라고 하면, 대표가 고른 세 칸만 남고 아홉 칸이 접혀 발표가 그 세 장으로 줄어들고, 세 장을 다 본 뒤 벽은 '오늘 고르신 셋과 답, 다음에 볼 것, 시범 시작일' 한 장으로 바뀌어 파일에 남는다.

**정지 슬라이드였다면** 열네 장을 순서대로 넘기게 되고 고객과 상관없는 아홉 장이 40분을 먹는다. 무엇을 봤고 무엇을 안 봤는지가 남지 않아, 고객 담당자는 윗사람에게 올릴 요약을 따로 쓰고 영업 담당은 방문 기록을 따로 쓴다.

**왜 발표 자리여야 하나** 무엇을 볼지를 그 자리에 앉은 고객이 정한다. 고른 셋과 '다음에 볼 것' 표시가 같은 파일에 남아, 고객에게는 내부 보고 한 장이 되고 영업 담당에게는 다음 방문의 차례가 된다.

## 구성

1. 열두 장 가져왔습니다. 세 장만 고르세요
2. 고민 벽과 오늘의 요약
3. 근무표 짜기: 지난주 표에서 빈칸만
4. 대타 구하기: 되는 사람에게만 알림
5. 수당 계산: 기록에서 계산식 펼치기
6. 출퇴근 관리: 기록이 말하게 하기
7. 급여 명세서: 30명 한 번에 발송
8. 퇴사 정산: 줄 돈과 확인 서류 정리
9. 다매장 관리: 세 매장 한 화면 보기
10. 신규 온보딩: 첫 출근 안내 자동 발송
11. 인건비 관리: 오늘까지의 비율 보기
12. 휴가 관리: 신청과 근무표 한 줄 반영
13. 근로계약서: 휴대폰 서명과 보관
14. 기본 기록 묶음: 기간별 한 번에 정리

## 쓰인 기능

`PH.keep` · `PH.kept` · `pptHtml.gotoSlide` · `pptshow`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: H05: 청중의 선택이 갈 장을 정한다. 보조 H03: 고른 것과 미룬 것이 파일에 남는다.
- **순서**: S11 카탈로그: 벽에서 고르기 → 한 장씩 자세히 → 요약에 담기. 차례를 발표자가 아니라 고객이 짠다.
- **말투**: V14 상담가: 잘하는 영업은 설명하지 않고 되묻는다. '~하시면', '어느 쪽이 더 급하세요'로 끌고 간다.
- **디자인**: D27 벤토 격자: 열두 칸의 벽이 곧 표지이자 차례다. 칸이 접히고 커지는 움직임이 격자에서 가장 자연스럽다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/021-bento-product-selector 의 구성과 결정적 장면을 참고해서,
내 주제로 제품 소개서 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

법·제도·교과 내용처럼 사실에 기대는 주제를 다루는 발표 예시입니다. 전문 자문이 아니며, 등장하는 인물·단체·사례는 지어낸 것입니다. 실제로 쓰기 전에 최신 기준을 확인하세요. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
