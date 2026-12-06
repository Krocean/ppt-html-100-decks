# 참고 자료와 라이선스 고지 (덱 025)

이 덱의 HTML·CSS·JavaScript 코드는 모두 새로 작성했으며 외부 라이브러리나 타인의 코드를 복사해 넣지 않았다. 아래 도서관 항목에서 시각 구조·조작 원리·움직임 수치만 참고했다.

1. **`chatscope-chat-ui-kit`** (https://github.com/chatscope/chat-ui-kit-styles · MIT License)
   - 가져온 것: 수신·발신 말풍선 좌우 정렬, 비대칭 4모서리 `border-radius`(`4px 16px 16px 16px` / `16px 4px 16px 16px`), 발신 시각 우측 정렬(`margin-left: auto`), 중앙 가로선 날짜 구분 띠 구조.
   - 가져오지 않은 것: 원본 SCSS 파일, 기본 색상표, 아이콘.

2. **`kakao-message-template`** (https://developers.kakao.com/docs/ko/message-template/default · 모든 권리 보유)
   - 가져온 것: 6장 합의 공지 카드의 구획 순서(원형 프로필+제목 → 항목명+값 5줄 목록 → 하단 행동 단추 최대 2개)와 금액 뒤 `'원'` 표기 관례.
   - 가져오지 않은 것: 브랜드 이름·로고·색상·문구·이미지·코드.

3. **`gapminder-vizabi-timeslider`** (https://github.com/vizabi/vizabi · BSD-3-Clause)
   - 가져온 것: 포인터 끌기 좌표를 시간(1~28일)으로 변환해 `transform` 으로 손잡이와 연결 화면을 동기화하는 시간 탐색 구조.
   - 가져오지 않은 것: D3·Vizabi 코드 및 번들.

4. **`aerotwist-flip-animations`** (`library/deep/flip.md`, Paul Lewis · 본문 CC BY 3.0 / 코드 샘플 Apache-2.0)
   - 가져온 것: 합성기 전용 속성(`transform`, `opacity`)만 쓰는 감속 곡선 `cubic-bezier(0, 0, 0.32, 1)` 과 `240~260ms` 전환 길이, 클릭 즉시 상태 반영 원칙.
   - 가져오지 않은 것: 원문 코드.
