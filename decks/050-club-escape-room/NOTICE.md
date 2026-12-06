# NOTICE — 덱 050 참고 출처

이 덱의 코드는 외부 소스·글꼴·그림 파일을 복사하지 않고 전부 새로 작성했다. 아래 도서관 항목에서 **시각 규칙과 화면 구조 개념만** 참고했다.

## 1. `nes-css`
- 출처: https://github.com/nostalgic-css/NES.css (MIT)
- 가져온 것: 굵은 단색 테두리(`4px solid #0B0E1A`)와 안쪽 하이라이트 선(`box-shadow: inset 0 0 0 2px`), 제한된 레트로 색 팔레트, 둥근 모서리·그라디언트·흐린 그림자 없는 단단한 UI, 단추 누름 깊이(`translateY(2px)`), 정수 배율 픽셀 그림(`LK.sprite`, `LK.glyph`).
- 바꾼 것: `border-image` SVG 대신 `border` + `inset box-shadow`를 써서 고해상도에서도 선이 또렷하게 했다. 픽셀 영문 글꼴 대신 한글 본문은 `Noto Sans KR` 500/700/900을 쓰고, 시계·바퀴·문패 숫자만 직접 그린 5×7 픽셀 SVG로 만들었다.
- 가져오지 않은 것: CSS 소스, 글꼴, 아이콘 파일 일체.

## 2. `cpvalente-ontime`
- 출처: https://github.com/cpvalente/ontime (GPL-3.0)
- 가져온 것(구조 개념만): 시계 표시의 4단계 전환(`normal` → `warn` → `danger` → `over`), 0초를 넘겨도 멈추지 않고 `+M:SS`로 흐르는 연장전 표시, 깜빡임 대신 색 변화로 단계를 알리는 방식.
- 바꾼 것: 임계값을 본 덱의 8분 제한에 맞춰 2분 이하 `warn`, 30초 이하 `danger`, 초과 `over`로 설정했다.
- 가져오지 않은 것: 코드 일체(GPL-3.0 소스 미복사).

## 3. `classquiz`
- 출처: https://github.com/mawoka-myblock/ClassQuiz (MPL-2.0)
- 가져온 것(구조 개념만): 진행자 1대가 큰 화면을 다루는 단일 초점 화면 구성(지금 열린 수 `k/3`, 한 번에 하나의 자물쇠 과제, 하나의 큰 주 단추 `열기`).
- 가져오지 않은 것: 점수판, 순위표, 학생 기기 연동, 코드 일체(MPL-2.0 소스 미복사).
