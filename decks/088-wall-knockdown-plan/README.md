# 088. 이 벽을 트면 얼마입니까: 눌러서 묻는 34평

**건축·인테리어 설계 제안** · I. 공공·전문직 · 7장 · [전체 목록으로](../../README.md)

![건축·인테리어 설계 제안 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [088-wall-knockdown-plan.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/088-wall-knockdown-plan.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [088-wall-knockdown-plan_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/088-wall-knockdown-plan_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [088-wall-knockdown-plan.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/088-wall-knockdown-plan.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=088-wall-knockdown-plan) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 주거 리모델링 스튜디오의 실내 건축 디자이너
- **청중**: 지은 지 22년 된 34평 아파트로 이사할 네 식구(부부와 중학생, 초등학생)
- **목표**: 예산 4천만 원 안에서 어느 벽을 트고 어느 벽을 둘지 가족이 그 자리에서 정하게 하고, 확정안과 견적을 들고 돌아가게 한다
- **주제**: 아침마다 욕실 앞에 줄을 서는 네 식구의 34평 아파트. 틀 수 있는 벽 셋을 평면도에서 눌러 가며 정하는 설계 제안 회의

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 의뢰인이 '주방 벽을 트면요?' 하고 물으면 디자이너가 평면도에서 그 벽을 누르고, 벽이 지워지며 주방과 거실이 한 공간으로 이어지는 동시에 옆의 견적 합계와 공사 날수가 바뀌며, 아이가 '이 벽도요' 하고 가리킨 벽을 누르면 벽이 꿈쩍하지 않고 '내력벽: 트지 못합니다' 도장이 찍히는 것을 네 식구가 본다.

**정지 슬라이드였다면** 가안과 나안 두 장이 된다. 벽 셋의 조합 여덟 가지와 그때마다의 견적을 다 그려 둘 수 없으니 '그 벽만 트면요'라는 질문에 '돌아가서 견적을 다시 내 드리겠습니다'가 되고, 회의가 한 번 더 잡힌다.

**왜 발표 자리여야 하나** 어느 벽을 누를지는 식구들의 입에서 나온다. 네 사람이 같은 평면을 보며 같이 정하고, 고른 조합으로 아침 7시 반의 움직임을 다시 돌려 확인한 뒤 확정안과 견적이 파일에 남는다. 평면도를 읽지 못하는 의뢰인도 벽이 사라지는 것은 읽는다.

## 구성

1. 아침 7시 반, 욕실 앞의 줄
2. 이 집의 벽 다섯
3. 벽을 눌러 보기
4. 다시 아침 7시 반
5. 바닥과 주방 상판
6. 공사 달력
7. 확정안과 견적서

## 쓰인 기능

`PH.keep` · `PH.kept` · `pptHtml.gotoSlide` · `data-zoom` · `View Transitions` · `pptshow`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 평면도 위에서 벽을 없애고 공간을 비교한다(H15). 고른 조합이 확정안으로 파일에 남는다(H03).
- **순서**: 벽과 마감을 고르고, 하나씩 자세히 보고, 견적에 담는 차례다.
- **말투**: 좋은 설계 제안은 장면으로 시작한다. '아침 7시 반, 욕실 앞에 세 사람이 서 있습니다.'
- **디자인**: 평면도가 주인공이니 도면의 말(치수선, 축척, 벽의 해치, 도면 번호 칸)로 화면 전체를 짠다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/088-wall-knockdown-plan 의 구성과 결정적 장면을 참고해서,
내 주제로 건축·인테리어 설계 제안 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

법·제도·교과 내용처럼 사실에 기대는 주제를 다루는 발표 예시입니다. 전문 자문이 아니며, 등장하는 인물·단체·사례는 지어낸 것입니다. 실제로 쓰기 전에 최신 기준을 확인하세요. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
