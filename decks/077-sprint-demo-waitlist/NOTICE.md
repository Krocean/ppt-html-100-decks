# 참고한 레퍼런스와 라이선스 고지 (덱 077)

이 덱의 모든 HTML·CSS·JavaScript 코드와 문구, SVG 그림은 새로 작성했으며, 외부 저장소의 코드를 복사해 옮기지 않았다. 도서관 항목에서는 배치 규칙과 움직임 수치·구조만 참고했다.

## 참고한 도서관 항목

1. **`receiptline`** (D12 · H10, Apache-2.0, `https://github.com/receiptline/receiptline`)
   - 가져온 것: 감열지 영수증의 고정폭 열 정렬(품목 왼쪽 · 수치 오른쪽), `2px` 점선 구분선, 이중 절취선(`===`), 합계 강조, 하단 바코드 + HRI 식별 코드 배치 규칙(9장).
   - 가져오지 않은 것: `lib/receiptline.js` 코드, `feFlood`/`feComposite` SVG 필터, ESC/POS 명령 생성기.
2. **`google-wallet-event-tickets`** (D12, CC BY 4.0, `https://developers.google.com/wallet/tickets/events/resources/template`)
   - 가져온 것: 티켓 상단 고정 머리말(번호·포인트·담당자) + 본문 + 하단 검표 영역 구조(1·2·3~8장).
   - 가져오지 않은 것: Google Wallet 스키마, 로고, 공식 샘플 이미지·문구.
3. **`aerotwist-flip-animations`** (M12 · `library\deep\flip.md`, Apache-2.0 / 본문 CC BY 3.0, `https://aerotwist.com/blog/flip-your-animations/`)
   - 가져온 것: 7장 점주 대기 순서 변경 시 `top`/`height` 배치 애니메이션 대신 고정 높이 슬롯 + `transform: translateY(...)` (`300ms cubic-bezier(0, 0, 0.32, 1)`)로 레이아웃 재계산 없이 이동시키는 원리와 수치.
   - 가져오지 않은 것: 원문 예제 코드 및 이미지.
4. **`cpvalente-ontime`** (H14, GPL-3.0, `https://github.com/cpvalente/ontime`)
   - 가져온 것: 5장 10분 응답 타이머의 현재 대상 표시, 고정폭 대형 카운트다운, `data-phase` 3단계 색상 구간(정상·경고·위험) 화면 구성 아이디어만 참고.
   - 가져오지 않은 것: GPL-3.0 소스 코드 일체(코드 복사 없음, `PH.loop` 기반으로 전면 새로 작성).
