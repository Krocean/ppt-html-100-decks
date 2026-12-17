# 005. 이 방에서 손 든 사람 수로 시장 규모를 셉니다

**시장 규모 분석** · A. 창업·투자 · 4장 · [전체 목록으로](../../README.md)

![시장 규모 분석 미리보기](preview.jpg)

| 받기 | |
|---|---|
| PowerPoint 파일 (Windows) | [005-market-size-by-hands.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/005-market-size-by-hands.pptm) — 슬라이드 쇼(F5)에서 화면이 움직입니다. 처음 열 때는 [차단 해제](../../README.md#받은-파일이-움직이지-않을-때)가 필요할 수 있습니다. |
| PowerPoint 파일 (Mac) | [005-market-size-by-hands_Mac.pptm](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/005-market-size-by-hands_Mac.pptm) — PowerPoint for Mac에서 열고 슬라이드 쇼를 시작합니다. 매크로 질문은 어느 쪽을 눌러도 됩니다. |
| 웹 버전 | [005-market-size-by-hands.html](https://github.com/Krocean/ppt-html-100-decks/releases/download/v1.0/005-market-size-by-hands.html) — 받아서 더블클릭하면 브라우저에서 열립니다. ←/→ 로 넘깁니다. |
| 바로 보기 | [브라우저에서 넘겨 보기](https://krocean.github.io/ppt-html-100-decks/view.html?d=005-market-size-by-hands) — 설치 없이 원본 페이지를 그대로 엽니다. |
| 원본 | [pages/](pages) · [job.json](job.json) · [card.json](card.json) |

## 어떤 발표인가

- **발표자**: 직장인 점심 정기배달 '열두시'를 준비하는 창업자
- **청중**: 창업 보육 프로그램의 같은 기수 창업자와 멘토 스물네 명이 모인 세미나실
- **목표**: 시장 규모 숫자를 믿게 만들고, 첫 해에 노릴 범위에 대한 조언을 받기
- **주제**: 직장인 점심 정기배달을 준비하는 창업자가 세미나실에 앉은 스물네 명의 손든 수에서 시작해 한 단계씩 곱해 전국 시장을 세고, 조사로 센 숫자와 나란히 놓는 시장 규모 발표

## 결정적 장면

정지된 슬라이드로는 할 수 없고, 슬라이드 안의 HTML이라서 되는 한 장면입니다.

> 발표자가 '오늘 점심을 사 드신 분, 손 들어 주세요' 하고 손든 수를 화면에 넣으면, 이 방 스물네 명에서 시작한 셈이 한 단계씩 곱해져 전국의 숫자가 되고, 미리 조사해 둔 숫자 옆에 나란히 서서 청중은 자기 손으로 센 시장이 조사와 얼마나 가깝고 어디서 갈리는지를 본다.

**정지 슬라이드였다면** '시장 규모 ○조 원'이라는 숫자 하나와 동심원 셋이 남고, 청중은 '그 숫자 어디서 났어요'라고 묻는다. 곱한 숫자 하나가 의심받으면 장 전체가 죽는다.

**왜 발표 자리여야 하나** 청중이 곧 표본이다. 방이 없으면 성립하지 않는 장면이고, 발표할 때마다 그 방의 숫자가 파일에 쌓여 '지금까지 세 번의 방'이 다음 발표의 자료가 된다.

## 구성

1. 이 숫자를 믿으십니까
2. 이 방에서 세기
3. 왜 갈리는가
4. 첫 해에 닿는 범위

## 쓰인 기능

`ph-frag` · `PH.keep` · `PH.kept` · `market` · `연필(편집)`

기능 설명은 [ppt-html 스킬 문서](https://github.com/Krocean/PPHTML-BD#readme)에 있습니다.

## 왜 이렇게 만들었나

- **장면**: 그 자리에서 손 든 수가 계산의 출발점이다. 방 스물네 명의 숫자를 한 단계씩 곱해 전국으로 넓히고, 의심받은 단계로 되돌아가 고칠 수 있다. 방의 숫자가 파일에 남아 지난 방들의 기록에 더해지는 것이 보조(H03).
- **순서**: 가설(조사 기관의 숫자) → 예측(그 숫자가 맞다면 이 방에서도 비슷한 비율이 나와야 한다) → 실험(손 세기와 곱하기) → 해석(왜 갈리는가). 청중에게 답을 먼저 걸게 하지는 않는다.
- **말투**: 묻고 기다렸다가 한 줄씩 말하는 강연의 호흡. 화면의 글자는 적고 발표자의 질문이 중심이다.
- **디자인**: 아래에서 위로 세는 셈은 봉투 뒷면의 계산이다. 줄 공책, 손글씨 숫자, 곱셈 기호, 믿는 숫자에 형광펜.

## 이 덱을 참고해서 만들기

AI 도구에 [ppt-html 스킬](https://github.com/Krocean/PPHTML-BD)을 설치한 뒤 이렇게 말하면 됩니다.

```text
https://github.com/Krocean/ppt-html-100-decks/tree/main/decks/005-market-size-by-hands 의 구성과 결정적 장면을 참고해서,
내 주제로 시장 규모 분석 발표 자료를 ppt-html 로 만들어 줘.
```

이 폴더를 그대로 다시 빌드하려면 스킬 폴더의 스크립트에 `job.json`을 넘깁니다(Windows + PowerPoint).

```powershell
powershell -ExecutionPolicy Bypass -File "<ppt-html 스킬 폴더>\scripts\html2ppt.ps1" -Job job.json
```

## 내용에 대하여

공개된 사실과 자료에 기대어 만든 발표 예시입니다. 등장하는 인물·단체·사례는 지어낸 것이고, 수치와 날짜는 실제로 쓰기 전에 원자료로 다시 확인하세요. 참고한 자료와 라이선스는 [NOTICE.md](NOTICE.md)에 있습니다.
