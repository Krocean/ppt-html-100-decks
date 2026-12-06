# NOTICE (덱 069)

이 덱의 코드는 외부 코드를 복사하지 않고 전부 새로 작성했다. 디자인 기법과 구조만 도서관(`library\catalog.md`)의 아래 항목에서 참고했다.

- **`nes-css`** (MIT, https://github.com/nostalgic-css/NES.css)
  - 가져온 것: 8비트 게임기의 절제된 고채도 색 팔레트, 각진 픽셀 테두리(`border-radius: 0`), `image-rendering: pixelated` 개념.
  - 가져오지 않은 것: 원본 SCSS 파일, 외부 픽셀 웹폰트(Press Start 2P 등), 로고·문구.
- **`98-css`** (MIT, https://github.com/jdan/98.css)
  - 가져온 것: 블러 없는 `inset box-shadow` 로 버튼 양각·음각 질감과 클릭 시 `1px` 눌림 이동을 내는 기법.
  - 가져오지 않은 것: 원본 CSS 파일, Windows 98 회색 팔레트, 비트맵 폰트 파일.
- **`terminal-css`** (MIT, https://github.com/Gioni06/terminal.css)
  - 가져온 것: 고정폭 코드·콘솔의 균일한 줄 간격과 5색 이내 출력 색 제한 규칙.
  - 가져오지 않은 것: 원본 CSS 파일, 깜빡이는 커서 애니메이션.
- **`codemirror-editor`** (MIT, https://codemirror.net/)
  - 가져온 것: 줄 번호 거터(gutter)와 편집 영역의 줄 단위 정렬, 오류 줄 강조 표시 구조.
  - 가져오지 않은 것: CodeMirror JS 번들 및 외부 패키지.
- **`classquiz`** (MPL-2.0, https://github.com/mawoka-myblock/ClassQuiz)
  - 가져온 것: 교실 참여형 예측 → 공개 흐름 구조만 참고.
  - 가져오지 않은 것: 코드·스타일·에셋 일체.
