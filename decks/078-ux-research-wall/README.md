# 078. 우리 깃발과 열두 명의 쪽지를 겹쳐 봅니다

**UX 리서치 결과** · H. 개발·데이터·디자인 · 6장 · [전체 목록으로](../../README.md)

![UX 리서치 결과 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [078-ux-research-wall.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/078-ux-research-wall.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [078-ux-research-wall_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/078-ux-research-wall_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [078-ux-research-wall.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/078-ux-research-wall.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=078-ux-research-wall) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 취미 수업 예약 앱의 UX 리서처
- **청중**: 제품 팀 전체(PM, 디자이너, 개발자, 마케터)와 대표
- **목표**: 첫 예약 전에 떠나는 이유에 대한 팀의 믿음을 인터뷰 결과로 바꾸고, 다음 분기에 손댈 단계 하나를 고르게 한다
- **주제**: 첫 예약까지의 여정을 열두 명에게 물은 결과. 팀은 모두 결제에서 떠난다고 믿었지만, 사람들은 '같이 갈 친구와 날짜를 맞추러' 메신저로 나갔다가 돌아오지 않았다

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 리서처가 결과를 보여 주기 전에 팀원들이 부르는 대로 '여기서 떠난다' 깃발을 여정 위에 꽂고, 가림막을 걷으면 인터뷰 열두 명의 발언 쪽지가 같은 여정 위에 겹쳐 쌓여 깃발이 선 곳과 쪽지가 몰린 곳('날짜 고르기')이 맞는지 어긋나는지가 한눈에 드러나며, 쪽지가 몰린 단계를 누르면 쪽지가 한 장씩 원문으로 펼쳐진다.

**정지 슬라이드였다면** 결과부터 보여 주면 팀은 '원래 알던 얘기'라고 한다. 자기 예상과 실제의 차이를 본 적이 없으므로 믿음이 바뀌지 않고, '그건 한 명 얘기 아닌가요'라는 물음에 원문 쪽지를 세어 보일 수도 없다.

**왜 발표 자리여야 하나** 깃발은 그 자리에 있는 팀원들의 믿음이다. 누가 어디에 걸었는지가 화면에 남은 채로 결과가 열리고, 그 깃발 배치는 파일에 남아 '조사 전 우리는 이렇게 믿었다'의 기록이 된다. 마지막에 팀이 고른 단계도 남는다.

## 구성

1. 누구를 어떻게 만났나
2. 여정과 깃발 꽂기
3. 가림막 걷어 보기
4. 민서 씨의 화요일 밤
5. 문제 셋과 팀의 깃발
6. 제안 셋과 다음 선택

## 쓰인 기능

`PH.keep` · `PH.kept` · `data-zoom` · `pptshow` · `poll`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 팀이 예상(깃발)을 먼저 걸어 두고, 가림막을 걷어 실제 결과(쪽지)를 그 위에 겹쳐 같이 연다. 깃발을 꽂은 뒤에는 잠겨서 결과를 보고 옮길 수 없다. 보조 H11: 예상과 실제를 한 화면에 겹쳐 본다.
- **순서**: 여정 전체(큰 그림)에서 한 단계(한 점)로 들어가 한 사람의 화요일 밤을 읽고, 다시 전체로 나와 문제의 크기를 잰다.
- **말투**: 리서치 보고를 잘하는 사람은 장면으로 시작한다. '화요일 밤 11시, 민서 씨는 날짜 고르는 화면에서 앱을 닫았다.'
- **디자인**: 인터뷰를 정리하는 벽이 그대로 화면이다. 발언 쪽지, 묶음, 깃발. 쪽지의 수가 곧 근거의 수로 보인다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/078-ux-research-wall 의 구성과 결정적 장면을 참고해서,
내 주제로 UX 리서치 결과 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
