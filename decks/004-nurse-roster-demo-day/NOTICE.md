# 참고 자료와 라이선스 (`NOTICE.md`)

이 덱의 코드는 외부 라이브러리나 남의 코드를 옮기지 않고 모두 새로 작성했다. 아래 도서관 항목에서 배치 원리·상태 구조·움직임 수치만 참고했다.

| 도서관 id | 출처 · 라이선스 | 가져온 것 | 가져오지 않은 것 |
|---|---|---|---|
| `linear-app` (D16) | https://linear.app/ · 모든 권리 보유 | 검정에 가까운 어두운 무대(`#0A0C10`), 한 줄 선언, 실제 제품 화면을 화면 중심으로 크게 놓는 구성 | 글·그림·코드·상표·색 이름 일체 |
| `apple-macbook-pro` (D16) | https://www.apple.com/macbook-pro/ · 모든 권리 보유 | 3장의 큰 숫자 나란히 비교(앞 값 → 뒤 값)와 번호 없는 각주 한 줄 | 글·사진·상표·코드 일체 |
| `chrome-view-transitions` (M10) | https://github.com/bramus/view-transitions-demos · Apache-2.0 (`LICENSE`) | `:root { view-transition-name: none }`, `document.startViewTransition()` 안에서 바뀐 칩에만 `view-transition-name`을 부여하고 `::view-transition-group(*)`로 시간·가감속을 지정한 뒤 끝나면 이름을 비우는 방식 | 데모 코드·스타일시트·글꼴 |
| `aerotwist-flip-animations` (M12) | Paul Lewis, `aerotwist.com` · 본문 CC BY 3.0 / 코드 Apache-2.0 (`library/deep/flip.md`) | 끝 자리를 먼저 확정하고 옛 자리에서 합성기 속성으로 미끄러뜨리는 원리, `520ms cubic-bezier(.2, .8, .2, 1)` 수치 | 원문 코드 |
| `cpvalente-ontime` (H14) | https://github.com/cpvalente/ontime · GNU GPL v3.0 (`library/deep/cpvalente-ontime.md`) | 시계 상태 단계(`idle` → `run` → `warn` → `danger` → `over`)와 구간별 색 분리, 구간 눈금이 있는 진행 막대, 종료 시 깜박이지 않기 | GPL-3.0이므로 코드를 한 줄도 옮기지 않음(깜박임·소리·웹소켓도 제외) |
| `rough-notation` (D08/M06) | https://github.com/rough-stuff/rough-notation · MIT (`library/deep/rough-notation.md`) | 1장 종이 위 빨간 취소선의 굵기(2px)와 살짝 기운 획(-12도) | 라이브러리 파일·코드 일체 |
