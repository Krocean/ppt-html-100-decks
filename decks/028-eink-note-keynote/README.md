# 028. 이 키노트에는 영상이 없습니다

**신제품 출시 키노트** · C. 영업·마케팅 · 9장 · [전체 목록으로](../../README.md)

![신제품 출시 키노트 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [028-eink-note-keynote.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/028-eink-note-keynote.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [028-eink-note-keynote_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/028-eink-note-keynote_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [028-eink-note-keynote.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/028-eink-note-keynote.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=028-eink-note-keynote) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 전자잉크 필기 노트를 만드는 하드웨어 스타트업 대표
- **청중**: 출시 행사장의 기자와 예약 구매자 200명
- **목표**: 행사 당일 사전 예약
- **주제**: 두께 5.9mm 전자 필기 노트의 출시 키노트. 미리 찍은 영상 없이, 발표자가 무대에서 제품을 돌리고 일곱 겹으로 벌려 객석이 부른 곳을 보여 준다

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 발표자가 화면 속 제품을 잡아 돌리다가 위아래로 당기면 5.9mm 본체가 일곱 겹으로 벌어지고, 객석에서 '배터리는요?' 하는 소리가 나오자 그 겹을 눌러 앞으로 꺼내 숫자를 보여 준 뒤 다시 한 장으로 닫는다.

**정지 슬라이드였다면** 미리 찍은 영상은 정해진 각도와 순서로만 돈다. 객석이 부른 곳을 보여 줄 수 없고, 질문 시간에 뒷면이나 한 겹을 다시 꺼낼 수 없다.

**왜 발표 자리여야 하나** 무대 위 발표자의 손이 제품을 다루는 것 자체가 시연이다. 어느 겹을 열지는 객석이 부르고, 출시 색은 객석의 박수로 정해 그 자리에서 입힌다.

## 구성

1. 종이는 충전하지 않습니다
2. 필기 태블릿의 세 가지 불만
3. 서엽 5.9를 직접 돌려 보겠습니다
4. 5.9mm 안에 일곱 겹이 들어 있습니다
5. 한 겹, 화면: 종이 질감의 0.70mm
6. 한 겹, 배터리: 하루 두 시간으로 3주
7. 다시 한 장으로 닫고, 네 가지 색을 입힙니다
8. 값은 549,000원, 예약은 오늘 오후 4시
9. 궁금한 곳을 부르시면 돌려 보여 드립니다

## 쓰인 기능

`pptshow/ppthide` · `PH.loop` · `PH.keep` · `ph-frag`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: H19: 제품을 돌리고 벌리고 색을 바꾼다(CSS 3D). 보조 H12: 겹을 하나씩 열고 다시 닫는다.
- **순서**: S18 줌 인: 제품 전체 → 한 겹 → 다시 전체. 키노트의 '멀리서, 가까이서, 다시 멀리서'를 그대로 따른다.
- **말투**: V09 광고 카피: 한 줄, 리듬, 제품이 주어. '종이는 충전하지 않습니다.'
- **디자인**: D16 제품 키노트: 어두운 바탕에 제품 하나. 글자는 장마다 한 줄, 숫자는 크게.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/028-eink-note-keynote 의 구성과 결정적 장면을 참고해서,
내 주제로 신제품 출시 키노트 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
