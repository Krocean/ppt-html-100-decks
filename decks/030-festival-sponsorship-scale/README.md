# 030. 과장님, 저울이 맞을 때까지 추를 옮겨 보시죠

**제휴·협찬 제안서** · C. 영업·마케팅 · 6장 · [전체 목록으로](../../README.md)

![제휴·협찬 제안서 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [030-festival-sponsorship-scale.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/030-festival-sponsorship-scale.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [030-festival-sponsorship-scale_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/030-festival-sponsorship-scale_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [030-festival-sponsorship-scale.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/030-festival-sponsorship-scale.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=030-festival-sponsorship-scale) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 대학 축제 준비위원회의 대외협력팀장(3학년)
- **청중**: 학교 앞 상권을 맡은, 지어낸 치킨 프랜차이즈 지역 본부의 마케팅 과장 한 사람
- **목표**: 축제 사흘의 협찬(현금과 현물) 약속
- **주제**: 대학 축제 준비위가 학교 앞 치킨 프랜차이즈 한 곳에만 쓰는 협찬 제안. 주는 것과 받는 것을 저울에 올려 놓고, 조건의 숫자를 그 자리에서 고쳐 쓰며 수평을 맞춰 합의서를 완성한다

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 과장이 '업종 독점은 부담스럽고, 대신 쿠폰을 8천 장으로 늘려 주시죠'라고 하면 발표자가 저울의 축제 쪽 접시에서 '업종 독점' 추를 내리고 '쿠폰 5천 장' 추의 숫자를 8천으로 고쳐 적어 저울이 다시 기울고, 두 사람이 이렇게 조건을 고쳐 쓰고 추를 주고받아 수평이 된 순간의 두 접시가 협찬 조건 합의서 한 장이 된다.

**정지 슬라이드였다면** 금·은·동 등급표만 남아 상대는 고르거나 거절할 뿐이다. 조건을 바꾸자는 말이 나오면 '돌아가서 다시 보내 드리겠습니다'가 되고, 어느 쪽이 더 받는지는 끝까지 말하지 못한다.

**왜 발표 자리여야 하나** 조건의 숫자는 두 사람이 그 자리에서 고쳐 쓰고, 추는 그 자리에서 주고받는다. 수평이 된 접시는 한쪽이 써 온 조건이 아니라 둘이 같이 고친 조건이고, 고칠 수 있는 슬라이드로 남아 과장은 그것을 윗사람에게 올린다.

## 구성

1. 받는 분: 과장님께 드리는 편지
2. 축제 사흘: 13,500명과 도보 4분 약도
3. 과장님이 얻는 것: 추 여섯 개와 셈법
4. 저희가 부탁드리는 것: 추 네 개
5. 저울: 조건을 고쳐 쓰고 합의서 만들기
6. 맺음: 합의 확인과 다음 일정

## 쓰인 기능

`pptHtml.addShapes` · `pptshapes 이벤트` · `PH.keep` · `PH.kept`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: H18: 조건의 문구와 숫자(쿠폰 몇 장, 현금 얼마, 독점을 넣을지)를 미팅 중에 고쳐 써서 합의서를 완성하고 남긴다. 저울은 고친 것이 공평한지 보여 주는 눈금이다. 보조 H16: 추를 끌어 옮기면 저울이 따라 기운다. 합의서는 addShapes 로 도형 슬라이드가 된다(100개 가운데 열 덱에 든다).
- **순서**: S17 한 사람에게: 첫 장부터 받는 사람의 이름을 부른다. 여러 곳에 뿌리는 제안서와 갈리는 지점이다.
- **말투**: V16 편지·축사: '과장님께'로 시작하는 글. 학생이 어른에게 쓰는 공손하고 분명한 편지의 말투다.
- **디자인**: D34 종이 공작·콜라주: 축제 포스터의 손맛. 오려 붙인 종이 추와 저울이 숫자 얘기를 가볍게 꺼내게 한다.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/030-festival-sponsorship-scale 의 구성과 결정적 장면을 참고해서,
내 주제로 제휴·협찬 제안서 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

이 덱의 회사·가게·인물·기관 이름과 모든 수치는 발표 예시로 지어낸 것입니다. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
