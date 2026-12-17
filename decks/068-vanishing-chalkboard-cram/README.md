# 068. 40분 뒤, 이 칠판에는 한 글자도 안 남습니다

**자격증 시험 요약 강의** · G. 강의·교육·연수 · 15장 · [전체 목록으로](../../README.md)

![자격증 시험 요약 강의 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [068-vanishing-chalkboard-cram.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/068-vanishing-chalkboard-cram.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [068-vanishing-chalkboard-cram_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/068-vanishing-chalkboard-cram_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [068-vanishing-chalkboard-cram.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/068-vanishing-chalkboard-cram.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=068-vanishing-chalkboard-cram) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 지어낸 IT 학원의 정보처리기사 필기 강사
- **청중**: 시험 전날 저녁 벼락치기 특강에 온 수험생 서른 명, 마지막 40분
- **목표**: 순서와 묶음으로 외워야 하는 항목 열 세트를 빈 화면을 보고 말할 수 있게 한다
- **주제**: 읽기만 한 요약은 시험장에서 떠오르지 않는다는 데서 출발해, 요약문의 낱말을 회마다 더 지우며 반 전체가 소리 내어 채워 읽는 '사라지는 판서' 특강

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 강사가 '한 번 더'를 누를 때마다 칠판의 요약문에서 낱말이 더 지워지고 반 전체가 소리 내어 빈 곳을 채워 읽다가, 반이 막힌 낱말만 강사가 눌러 되살리고, 끝에는 빈 칠판을 보고 끝까지 외운다.

**정지 슬라이드였다면** 빈칸을 미리 뚫어 둔 장을 여러 장 만들 수는 있지만 빈칸이 늘 같은 자리다. 반이 어디서 막혔는지에 맞춰 되살리거나 지우는 양을 조절하지 못하고, 강사는 결국 요약을 읽어 주게 된다.

**왜 발표 자리여야 하나** 서른 명이 한 화면을 보고 한목소리로 읽는다. 어디서 소리가 줄어드는지 강사가 듣고 그 낱말만 되살린다. 이 반이 막힌 낱말이 파일에 남아 마지막 장과 다음 회차 특강의 첫 장이 된다.

## 구성

1. 표지: 40분 뒤 빈 칠판
2. 규칙: 소리 내어, 멈추지 않고
3. 왜 지우는가: 읽기와 꺼내기
4. 세트 1: OSI 통신 7계층
5. 세트 2: 결합도 6단계
6. 세트 3: 응집도 7단계
7. 세트 4: 개발 생명주기 4모형
8. 세트 5: 테스트 단계와 기법
9. 세트 6: 정규화 6단계
10. 세트 7: 트랜잭션 ACID
11. 세트 8: 프로세스 스케줄링
12. 세트 9: UML 다이어그램
13. 세트 10: 보안 3요소와 공격
14. 결승: 열 세트 5분 빈 칠판
15. 오늘 막힌 낱말 7개 요약

## 쓰인 기능

`PH.keep` · `PH.timer` · `ph-frag` · `pptHtml.gotoSlide`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 한 단계씩 지우고, 막힌 곳은 되돌린다(H12). 막힌 낱말이 파일에 남는다(H03).
- **순서**: 규칙(소리 내어, 멈추지 않고) → 세트마다 한 판 → 막힌 수 → 열 세트를 잇는 결승.
- **말투**: 시험 전날 특강의 말은 묻고 기다리는 교사의 말과 호흡이 반대다. 끊어 치는 단정, 같은 말의 반복, 출제 예고. '이거 나옵니다. 다시. 한 번 더.' 화면의 단추와 안내 문구도 이 말투로 쓴다('한 번 더', '막혔다', '끝까지').
- **디자인**: 지워지는 것이 장면의 전부이므로 분필 글씨와 지우개 자국이 뜻을 가진다. 지운 자리에 희미한 자국이 남아 힌트가 된다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/068-vanishing-chalkboard-cram 의 구성과 결정적 장면을 참고해서,
내 주제로 자격증 시험 요약 강의 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

법·제도·교과 내용처럼 사실에 기대는 주제를 다루는 발표 예시입니다. 전문 자문이 아니며, 등장하는 인물·단체·사례는 지어낸 것입니다. 실제로 쓰기 전에 최신 기준을 확인하세요. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
