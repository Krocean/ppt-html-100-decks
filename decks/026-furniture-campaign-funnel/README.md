# 026. 클릭은 목표를 넘었습니다. 왜 안 팔렸을까요

**캠페인 성과 보고** · C. 영업·마케팅 · 7장 · [전체 목록으로](../../README.md)

![캠페인 성과 보고 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [026-furniture-campaign-funnel.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/026-furniture-campaign-funnel.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [026-furniture-campaign-funnel_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/026-furniture-campaign-funnel_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [026-furniture-campaign-funnel.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/026-furniture-campaign-funnel.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=026-furniture-campaign-funnel) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 온라인 가구 쇼핑몰의 퍼포먼스 마케터
- **청중**: 마케팅 본부장과 상품·개발 팀장이 함께 앉은 월간 성과 회의
- **목표**: 다음 달 돈을 광고가 아니라 구매 화면 수정에 쓰자는 결정
- **주제**: 광고비 4천만 원을 쓴 이사철 캠페인. 클릭률은 목표를 넘었는데 매출은 절반에 그친 까닭을 깔때기에서 찾는 성과 보고

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 본부장이 '모바일만 보면?' 하고 묻는 순간 발표자가 모바일을 누르면 다섯 단 깔때기가 통째로 다시 그려지며 가장 크게 새는 곳이 결제 단에서 배송비 안내 단으로 옮겨 가고, 그 단을 누르면 그때 고객이 보던 화면이 열린다.

**정지 슬라이드였다면** 미리 뽑아 둔 단면만 보여 줄 수 있다. 준비하지 않은 질문은 '확인해서 다시 보고드리겠습니다'가 되고, 구멍이 단면에 따라 옮겨 다닌다는 사실 자체가 보이지 않는다.

**왜 발표 자리여야 하나** 어떤 단면을 볼지는 회의에서 나온 질문이 정한다. 광고, 상품, 개발 세 팀이 같은 구멍을 같이 보고 누구의 일인지를 그 자리에서 정한다.

## 구성

1. 사건 개요
2. 용의자 넷
3. 깔때기 전체
4. 걸러 보기
5. 현장 화면
6. 알리바이
7. 처분 확정

## 쓰인 기능

`PH.keep` · `ph-frag` · `data-zoom` · `data-tip`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: H09: 깔때기를 기기, 주차, 신규·재방문으로 걸러 본다. 보조 H12: 처음에는 단을 하나씩 열어 가며 범인을 좁힌다.
- **순서**: S03 수수께끼: 질문(왜 안 팔렸나) → 단서(깔때기) → 뒤집기(구멍이 옮겨 간다) → 답. 숫자 나열식 보고의 반대다.
- **말투**: V05 기술 문서: 명사로 끝나는 문장, 시각과 사실. 수사 기록처럼 건조해야 범인 찾기가 장난이 되지 않는다.
- **디자인**: D31 법원 기록·사건 파일: '사라진 4천만 원' 사건철. 증거 번호가 붙은 깔때기와 용의자 넷. 흔한 대시보드 모양을 피한다(무난한 대안은 D06).

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/026-furniture-campaign-funnel 의 구성과 결정적 장면을 참고해서,
내 주제로 캠페인 성과 보고 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
