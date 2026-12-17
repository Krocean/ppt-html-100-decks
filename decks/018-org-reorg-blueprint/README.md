# 018. 140명이 한꺼번에 이사하는 조직 개편 발표

**조직 개편안** · B. 회사 보고·기획 · 8장 · [전체 목록으로](../../README.md)

![조직 개편안 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [018-org-reorg-blueprint.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/018-org-reorg-blueprint.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [018-org-reorg-blueprint_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/018-org-reorg-blueprint_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [018-org-reorg-blueprint.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/018-org-reorg-blueprint.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=018-org-reorg-blueprint) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 교육 콘텐츠 회사 '글마루'(직원 140명)의 대표와 인사팀장
- **청중**: 전 직원 타운홀
- **목표**: 기능별 조직을 고객군별 세 사업부로 바꾸는 개편을 알리고, ‘나는 어떻게 되나’에 그 자리에서 답하려고
- **주제**: 직원 140명 교육 콘텐츠 회사가 기능별 조직을 고객군별 세 사업부로 바꾼다. 감원은 없고, 자리와 보고선이 바뀐다

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 발표자가 전환 막대를 밀면 직원 140명의 점이 옛 조직도의 칸에서 새 조직도의 칸으로 한꺼번에 이사하고, 손 든 직원의 이름을 명단에서 누르면 그 점 하나만 빛나며 ‘팀장, 같이 일할 사람, 평가자가 이렇게 바뀝니다’가 떠서, 청중 각자가 큰 그림과 자기 자리를 한 화면에서 본다.

**정지 슬라이드였다면** 전과 후의 조직도 두 장은 상자만 보여 주고, 사람이 어디서 어디로 가는지는 보이지 않는다. 140명 각자의 답을 140장으로 만들 수는 없으니 ‘개별 면담에서 안내’가 되고, 그 사이에 소문이 돈다.

**왜 발표 자리여야 하나** 질문은 그 자리의 직원에게서 나온다. 모두가 같은 화면에서 같은 답을 들으니 사람마다 다른 말을 들었다는 불신이 줄어든다. 발표 뒤에 파일을 받아 각자 제 이름을 눌러 볼 수 있다.

## 구성

1. 무엇이 바뀌나
2. 왜 바꾸나
3. 전과 후 140명 이사
4. 저는 어디로 가나요
5. 안 바뀌는 것
6. 평가와 보고선
7. 4주 전환 일정
8. 아직 못 정한 것과 묻는 곳

## 쓰인 기능

`document.startViewTransition 또는 transform 전환` · `PH.keep` · `초성 단추 + 명단 누르기` · `data-zoom` · `쪽 번호 길게 눌러 건너뛰기`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 옛 조직과 새 조직을 막대 하나로 오가며 본다. 그 위에서 한 사람의 결과(H02)를 꺼낸다.
- **순서**: 개편 발표에서 직원이 물을 것은 정해져 있다: 왜, 나는 어디로, 무엇이 안 바뀌나, 평가는, 언제부터. 그 질문이 곧 차례다.
- **말투**: 불안한 사람에게는 수사가 아니라 안내가 필요하다. 순서대로, 바뀌는 것과 안 바뀌는 것을 갈라서.
- **디자인**: 조직을 다시 짓는 일이다. 청사진의 선과 치수 글씨로 그린 설계도, 전과 후는 개정 전 도면과 개정 도면.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/018-org-reorg-blueprint 의 구성과 결정적 장면을 참고해서,
내 주제로 조직 개편안 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
