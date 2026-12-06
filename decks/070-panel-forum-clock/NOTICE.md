# NOTICE — 덱 070 (패널 넷, 60분. 누가 오래 말했는지 다 보입니다)

이 덱의 HTML·CSS·JavaScript는 새로 작성했으며, 외부 저장소의 코드를 옮겨 넣지 않았다.

## 글꼴

빌드 시 `ppt-html` 스킬에 포함된 글꼴을 부분 내장(subset)하여 사용한다.

- **Noto Sans KR** (400, 600, 700, 800) — SIL Open Font License 1.1
- **Inter** (700, 800) — SIL Open Font License 1.1

## 참고만 한 도서관 항목 (코드 미사용)

1. **`spx-gc`** — SPX Graphics Controller (`https://github.com/TuomoKu/SPX-GC`, MIT License)
   - 가져온 것: 하단 자막 띠(Lower-Third)의 3단 위계(작은 머리말 · 큰 이름 · 직함), 강조선 즉시 전환 후 50ms / 150ms / 250ms 엇갈림 + 260ms 가로 슬라이드 등장 수치.
   - 가져오지 않은 것: `anime.js`, `clip-path` 와이프 애니메이션, 반투명 오버레이, 진입·퇴장 반복 구조(이 덱은 불투명 하단 띠를 상시 고정하고 내용만 교체).
2. **`wiki-scorebug`** — Score bug (`https://en.wikipedia.org/wiki/Scorebug`, CC BY-SA 4.0)
   - 가져온 것: 상시 고정된 구획, 고정폭 숫자(`tabular-nums`), 줄 차례 고정(재정렬 없음).
   - 가져오지 않은 것: 방송사 로고, 승패·우세 팀 강조.
3. **`cpvalente-ontime`** — Ontime Stage Timer & Rundown (`https://github.com/cpvalente/ontime`, GPL-3.0 — 코드 미복사, 구조만 참고)
   - 가져온 것: 시계의 4단계 색 전이(대기 → 진행 → 알림 → 넘김), 큰 시계 숫자 + 구간 눈금, 깜박임 없음.
   - 가져오지 않은 것: React/소켓 구조 및 카운트다운 방식(이 덱은 0:00에서 2:00을 지나 계속 오르는 발언 시계).
4. **`bbc-subtitle-guidelines`** — BBC Subtitle Guidelines (`https://www.bbc.co.uk/accessibility/forproducts/guides/subtitles/`, Copyright © BBC — 규칙·수치만 참고)
   - 가져온 것: 하단 자막 최대 2줄, 구두점·의미 단위 줄바꿈(`word-break: keep-all`), 어두운 단색 바탕 위 고대비 산세리프.
   - 가져오지 않은 것: Teletext 37자 영문 기준 및 중앙 정렬(이 덱은 600px 좌측 정렬 28px 한국어 진행 자막, 최대 35자).
