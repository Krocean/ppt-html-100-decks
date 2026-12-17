# 046. 출구 앞에 기둥을 세웠더니 더 빨리 빠져나갔다

**학회 구두 발표** · E. 대학·대학원 · 9장 · [전체 목록으로](../../README.md)

![학회 구두 발표 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [046-exit-pillar-talk.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/046-exit-pillar-talk.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [046-exit-pillar-talk_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/046-exit-pillar-talk_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [046-exit-pillar-talk.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/046-exit-pillar-talk.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=046-exit-pillar-talk) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 건축·안전공학 박사과정 연구자
- **청중**: 학술대회 분과 세션의 청중 60명과 좌장
- **목표**: 12분 안에 통념과 반대인 결과를 믿게 한다. 질의 3분의 '그 조건이면요?'에 그 자리에서 답한다
- **주제**: '출구 앞 기둥이 대피 시간을 줄이는 조건': 보행자 시뮬레이션과 축소 실험. 발표자의 연구와 수치는 지어낸 것이고, 출발점이 된 앞선 연구(출구 앞 장애물)는 실제 문헌을 정확히 인용한다

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 질의 시간에 청중이 '기둥을 문에 더 붙이면요?'라고 묻자 발표자가 평면도 위의 기둥을 끌어 옮기고, 점 300개가 다시 문으로 몰려 빠져나가며 그 대피 시간이 논문의 결과 곡선 위에 새 점으로 찍힌다.

**정지 슬라이드였다면** 조건마다 그래프를 미리 넣어도 청중이 묻는 조건은 늘 그 사이에 있다. 막혔다가 풀리는 모습은 정지 그림에 담기지 않고, 동영상은 정해 둔 조건만 보여 준다.

**왜 발표 자리여야 하나** 조건이 청중에게서 나온다. 발표자가 질의에 말이 아니라 실행으로 답한다. 그 세션에서 돌린 조건들이 점으로 쌓여 그 방의 실험 기록이 된다.

## 구성

1. 표지와 한 줄 결과
2. 통념과 앞선 연구
3. 가설
4. 방법
5. 예측
6. 실행: 나란히 돌리기
7. 결과 곡선
8. 한계
9. 질의 실험대

## 쓰인 기능

`캔버스(PH.dpr(2))` · `PH.loop` · `ppthide 에서 멈춤` · `끌기(pointer events)` · `PH.timer` · `PH.keep`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 규칙을 정하고 돌리면 결과가 매번 계산된다. 보조 H01 은 청중이 부른 조건으로 다시 돌리기 때문이다.
- **순서**: 가설 → 예측(돌리기 전에 적어 둔다) → 실험(돌린다) → 해석. 구두 발표의 표준 순서와 같다.
- **말투**: 통념과 반대인 결과일수록 조건과 한계를 먼저 말해야 받아들여진다.
- **디자인**: 무대가 출구 앞 평면이다. 청사진의 선과 치수 표기로 그리면 시뮬레이션 화면이 곧 도면이 된다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/046-exit-pillar-talk 의 구성과 결정적 장면을 참고해서,
내 주제로 학회 구두 발표 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

법·제도·교과 내용처럼 사실에 기대는 주제를 다루는 발표 예시입니다. 전문 자문이 아니며, 등장하는 인물·단체·사례는 지어낸 것입니다. 실제로 쓰기 전에 최신 기준을 확인하세요. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
