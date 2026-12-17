# 036. 하루 출고가 몇 건입니까? 그해의 제 1면을 펴겠습니다

**이직용 경력 발표** · D. 취업·커리어 · 7장 · [전체 목록으로](../../README.md)

![이직용 경력 발표 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [036-logistics-frontpage.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/036-logistics-frontpage.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [036-logistics-frontpage_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/036-logistics-frontpage_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [036-logistics-frontpage.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/036-logistics-frontpage.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=036-logistics-frontpage) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 물류센터 운영 9년 차(세 회사). 이커머스 풀필먼트 회사의 운영 총괄 자리에 지원해 경력 발표 10분
- **청중**: 대표, 운영 이사, 인사 담당. 이력서를 이미 읽고 들어온 사람들
- **목표**: 9년을 순서대로 읊지 않고, 이 회사의 지금 물량에서 시작해 '그 경험이 여기서 쓸모가 있다'를 면접관의 숫자로 보인다
- **주제**: 9년 치 경력을 해마다 신문 1면 한 장으로 찍어 두고, 면접관이 부른 하루 출고 건수에 눈금을 맞춰 그 물량을 지나던 해의 1면부터 넘겨 보이는 경력 발표

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 발표자가 '지금 하루에 몇 건 내보내십니까, 내년 이맘때는 몇 건을 보십니까' 하고 물어 면접관이 부른 두 숫자에 눈금 둘을 맞추면, 제 경력에서 그 물량을 지나던 해의 1면이 펴지고, 한 해씩 넘길 때마다 그다음에 터진 일이 머리기사로 다시 찍히며, 그 구간의 머리기사들이 '귀사의 열두 달' 예보란에 옮겨 놓여 면접관이 자기 회사의 내년을 미리 읽는다.

**정지 슬라이드였다면** 연표가 순서가 굳은 장들이 되어 10분의 절반을 이 회사와 상관없는 해에 쓴다. '규모가 다른데 그 경험이 여기서 통합니까'라는 물음에는 말로만 답하게 되고, 면접관의 물량이 내 경력의 어느 해에 해당하는지는 화면에 들어올 자리가 없다.

**왜 발표 자리여야 하나** 어느 해에서 시작할지는 면접관이 그 자리에서 부른 물량이 정한다. 발표자는 그 숫자를 모르고 들어온다. 맞춘 눈금과 그 구간의 예보가 파일에 남아, 면접 뒤에 면접관들이 '우리 물량으로 맞춘 판'을 다시 연다.

## 구성

1. 하루 출고가 몇 건입니까
2. 지금과 내년 물량으로 1면 넘기기
3. 세 번의 이동과 두고 온 숫자
4. 오출고 81% 감축 기획 기사
5. 9년 치 정정 보도 세 건
6. 입사 뒤 첫 90일 내일 자 1면
7. 제가 묻고 싶은 것 셋

## 쓰인 기능

`PH.keep` · `document.startViewTransition` · `data-zoom` · `쪽 번호 길게 눌러 건너뛰기`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 눈금을 끌면 화면 전체가 그해의 1면으로 다시 찍힌다(H07). 어느 해에서 시작하고 어디까지 넘길지는 면접관이 부른 물량 둘이 정한다(H24).
- **순서**: 시간 순서로 따라가는 여정이다. 다만 첫 해가 아니라 이 회사의 지금에 해당하는 해에서 출발한다.
- **말투**: 머리기사는 결론과 숫자가 먼저다. 기사 본문과 발표자의 말은 합니다체로 짧게 쓴다.
- **디자인**: 그해 가장 큰 일이 머리기사, 직함과 맡은 인원은 단신, 틀린 판단은 정정 보도, 이직은 호외다. 해마다 무엇이 가장 컸는지를 지면의 크기가 말해 준다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/036-logistics-frontpage 의 구성과 결정적 장면을 참고해서,
내 주제로 이직용 경력 발표 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
