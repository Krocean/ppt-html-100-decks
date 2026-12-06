# NOTICE — 참고 자료 및 라이선스 고지 (덱 056 「6학년 3반 골든벨」)

이 덱의 모든 HTML, CSS, JavaScript 코드는 **외부 라이브러리·코드·이미지·글꼴(키트 내장 글꼴 제외)을 번들하거나 복사하지 않고 처음부터 새로 작성**했습니다. 아래 목록은 화면 구성, 타이포그래피, 타이머 상태 단계, 움직임 타이밍, 문장 규칙을 설계할 때 **열람해 개념만 참고한 공개 자료**입니다.

---

## 1. 디자인·상호작용·움직임 참고 자료

### 1) Codrops — Type Shuffle Animation (`codrops-type-shuffle-animation`)
- **URL**: https://github.com/codrops/TypeShuffleAnimation (데모 안내: https://tympanus.net/codrops/?p=70337)
- **라이선스**: MIT License (`LICENSE`, Copyright 2009–2022 Codrops)
- **참고한 개념**: 전광판처럼 칸마다 짧은 시간차를 두고 무작위 문자가 순환한 뒤 좌→우로 차례로 확정되는 타이밍 구조(`src/js/typeShuffle.js`의 `fx2`).
- **복사하지 않은 것**: 원본 코드, `Splitting.js` 라이브러리, `setTimeout` 중첩 루프, 외부 웹폰트 로더, 기호·영문자 섞기 로직은 일절 포함하지 않았습니다. 덱 056에서는 `PH.animate`로 4칸 이하 아라비아 숫자만 480ms 이내로 치환하도록 새로 구현했습니다.

### 2) SPX Graphics Controller (`spx-gc`)
- **URL**: https://github.com/TuomoKu/SPX-GC (프로젝트 홈: https://spxgraphics.com)
- **라이선스**: MIT License (`LICENSE.txt`, Copyright 2020– Tuomo Kulomaa)
- **참고한 개념**: 방송 하단 자막 띠(로워서드, `NAME_LEFT.html`)의 안전 여백, 굵은 강조 테두리, 고대비 2구획 위계, `50ms` 선행 리드 및 `200ms` 빠른 퇴장·`easeOutCubic` 진입 리듬.
- **복사하지 않은 것**: 원본 HTML/CSS/JS 템플릿 코드, `anime.js`, `clip-path: inset()` 애니메이션, 반투명 오버레이, Node.js/Socket.io 서버 구조, SPX 테마 색상은 복사하지 않았습니다.

### 3) Ontime (`cpvalente-ontime`)
- **URL**: https://github.com/cpvalente/ontime
- **라이선스**: GNU General Public License v3.0 (`LICENSE.md`, Copyright 2021 Carlos Valente @ light-dev)
- **참고한 개념**: 무대 진행 타이머(`Timer.tsx`)의 3단계 시간 경고 상태 모델(`normal` → `warning` → `over`)과 대형 카운트다운 숫자 + 분할 진행 표시 짝 배치 개념.
- **복사하지 않은 것**: **GPL-3.0 카피레프트 소스 코드는 단 한 줄도 복사·번안하지 않았습니다.** React/TypeScript 컴포넌트, 깜박임(`.blink`), 오디오 알림, WebSocket 연동은 사용하지 않았습니다.

### 4) ClassQuiz (`classquiz`)
- **URL**: https://github.com/mawoka-myblock/ClassQuiz (프로젝트 홈: https://classquiz.de)
- **라이선스**: Mozilla Public License 2.0 (`SPDX-License-Identifier: MPL-2.0`, Copyright 2023 Marlon W / Mawoka)
- **참고한 개념**: 교실 퀴즈 진행자 화면(`question.svelte`, `controls.svelte`)의 `문제 → 타이머 → 정답 공개 → 현황` 진행 흐름, 타이머 진행 중에도 교사가 즉시 정답을 공개할 수 있는 제어권, 정답 공개 시 오답 보기 감광 처리 개념.
- **복사하지 않은 것**: **MPL-2.0 소스 코드는 복사하지 않았습니다.** Svelte/Tailwind 코드, Kahoot풍 4색 타일과 아이콘, 학생 기기 소켓 입력 구조는 포함하지 않았습니다.

### 5) Wikipedia — Score bug (`wiki-scorebug`)
- **URL**: https://en.wikipedia.org/wiki/Scorebug
- **라이선스**: Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0)
- **참고한 개념**: 스포츠 중계 상시 점수 띠의 하단 1/3 고정 배치, 원거리 가독성 중심의 고대비 타이포그래피, 하단 안전 구역 확보 원칙.
- **복사하지 않은 것**: 특정 방송사 그래픽 모양, 로고, 팀 약칭 체계, 브랜드 색상은 가져오지 않았습니다.

### 6) KBO 스코어보드 · MLB 디자인 토큰 (형식 참고)
- **URL**: https://www.koreabaseball.com/Schedule/ScoreBoard.aspx (로컬 사본 `koreabaseball--2.html`), MLB 웹 페이지 디자인 토큰(로컬 사본 `mlb-scorekeeping--1.html`)
- **라이선스**: 각 권리자 All Rights Reserved (형식·비율 관찰 전용)
- **참고한 개념**: 점수판 표의 고정 열 비율 구조, `tabular-nums`와 `line-height: 1` 기반의 숫자 정렬, 큰 수치와 보조 라벨 사이의 크기 대비(`3.3~3.6:1`).
- **복사하지 않은 것**: 소스 코드, 스타일시트, 서체(Proxima Nova 등), 로고, 구단·리그 명칭, 브랜드 색상은 일절 복사하지 않았습니다.

### 7) CrazyTim — Spin Wheel (`crazytim-spin-wheel`)
- **URL**: https://github.com/CrazyTim/spin-wheel
- **라이선스**: MIT License (`LICENSE.md`)
- **참고한 개념**: 청중 참여 게임 보드(H13)에서 활성 상태와 정지 완료 상태를 명확히 나누는 원칙, 그리고 4K 캔버스 재칠 비용(`W1`)을 피하기 위해 본 덱을 순수 HTML/CSS 격자로 구성하는 판단 근거.
- **복사하지 않은 것**: 라이브러리 파일 및 캔버스 렌더링 코드는 포함하지 않았습니다.

---

## 2. 내장 구성 요소

- **ppt-html 디자인 키트 (`kit/`)**: 본 프로젝트의 기본 제공 키트(`theme-cobalt.css`, `kit.css`, `kit.js`, `kit-deck.js`)와 스킬 내장 글꼴(`Pretendard`, `Noto Sans KR`)을 그대로 사용하며 외부 인터넷/CDN 자원을 요청하지 않습니다.
- **외부 번들 라이브러리**: **없음 (0개)**.
- **외부 이미지·로고·아이콘 팩·방송 상표**: **없음 (0개)**. 모든 화면 요소는 순수 HTML/CSS로 직접 구성했으며, 실제 방송 프로그램의 이름·로고·구호·색상과 실제 학교 이름·인물 정보는 사용하지 않았습니다.
