# 072. 여기가 죽으면요? 직접 꺼 보겠습니다

**아키텍처 설계 리뷰** · H. 개발·데이터·디자인 · 5장 · [전체 목록으로](../../README.md)

![아키텍처 설계 리뷰 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [072-architecture-review.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/072-architecture-review.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [072-architecture-review_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/072-architecture-review_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [072-architecture-review.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/072-architecture-review.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=072-architecture-review) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 식자재 배송 서비스 주문 플랫폼 팀의 백엔드 리드
- **청중**: 사내 아키텍처 리뷰 위원 다섯 명(SRE, 보안, 결제 팀, 데이터 팀, 기술 총괄)
- **목표**: 주문 처리를 줄줄이 부르는 방식에서 큐를 거치는 방식으로 바꾸는 설계의 승인과, 승인에 붙는 조건의 확정
- **주제**: 주문이 몰리는 저녁 8시마다 결제사 지연이 주문 전체를 멈추게 하는 구조를 큐 기반으로 바꾸는 설계안을, 리뷰어의 '여기가 죽으면요?' 다섯 가지로 검증받는 리뷰

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 리뷰어가 '여기가 죽으면요?' 하고 짚은 구성도의 노드를 발표자가 눌러 끄면 흐르던 요청들이 그 앞에 밀려 서고, 리뷰어가 부른 재시도 횟수와 타임아웃을 넣어 밀림이 풀리는지 본 뒤, 문서 여백에 댓글로 달린 그 숫자들이 '승인 조건' 슬라이드(고칠 수 있는 PowerPoint 도형)로 새로 생긴다.

**정지 슬라이드였다면** 구성도는 평소의 길만 보여 준다. 고장 났을 때 무슨 일이 생기는지는 말싸움이 되고, 리뷰어가 낸 조건은 누군가의 메모에만 남았다가 사라진다.

**왜 발표 자리여야 하나** 어느 노드를 끌지는 리뷰어의 질문이 정하고, 재시도 3회·타임아웃 2초 같은 숫자는 그 자리에서 나온 것이 들어간다. 여럿이 같이 조건을 정하고, 끝나면 그 조건이 같은 파일의 슬라이드로 남아 다음 리뷰에서 열어 본다.

## 구성

1. 승인 대상과 리뷰 질문
2. 현재 동기 구조 장애 재현
3. 제안 큐 구조와 질문 검증
4. 기각 대안과 감수할 단점
5. 승인 조건 확정과 슬라이드 생성

## 쓰인 기능

`pptHtml.addShapes` · `pptshapes 이벤트` · `PH.keep` · `PH.loop` · `pptshow/ppthide` · `pptHtml.gotoSlide`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 리뷰의 산출물은 '승인 조건'이다. 회의에서 정한 숫자가 PowerPoint 도형으로 된 새 슬라이드가 되어 리뷰가 끝난 뒤 누구나 고칠 수 있다. 보조 H08: 요청이 흐르고 막히는 것은 규칙으로 매번 계산되는 시뮬레이션이다.
- **순서**: 설계 리뷰는 발표가 아니라 질문을 받는 자리다. 나올 질문 다섯('큐가 죽으면', '결제사가 느려지면', '열 배가 오면', '배포 중이면', '되돌릴 수 있나')이 곧 차례다.
- **말투**: 설계 문서를 잘 쓰는 조직의 말투: 명사로 끝나는 문장, 수치와 조건, 포기한 대안과 그 이유.
- **디자인**: 설계 리뷰를 잘하는 조직이 실제로 띄우는 것은 발표 자료가 아니라 설계 문서다. 문서 도구의 본문 폭과 제목 단계, 머리의 상태 딱지('검토 중'에서 '조건부 승인'으로), 본문 안의 구성도(노드와 화살표), 여백의 댓글. 리뷰어의 조건이 댓글로 달리는 것이 이 모양에서는 가장 자연스럽다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/072-architecture-review 의 구성과 결정적 장면을 참고해서,
내 주제로 아키텍처 설계 리뷰 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
