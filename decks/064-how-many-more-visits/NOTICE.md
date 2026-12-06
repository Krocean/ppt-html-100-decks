# NOTICE (참고 자료 및 출처·라이선스 고지)

이 덱(`064: 부모님을 앞으로 몇 번 더 볼 수 있을까요`)은 외부 라이브러리나 남의 코드·문장·그림을 포함하지 않고 처음부터 새로 작성했다. 아래 자료는 설계·구현 과정에서 **읽고 배우기만 했다.**

## 1. 착상 및 이야기 구조 참고

- **Tim Urban**, *"Your Life in Weeks"* (Wait But Why, 2014), *"The Tail End"* (Wait But Why, 2015), TED 강연 *"Inside the mind of a master procrastinator"* (2016)
  - 인생을 주 단위 격자로 펼쳐 보이고, "남은 해"가 아니라 "부모님과 앞으로 만나는 횟수"로 세어 보여 주는 핵심 착상이 여기서 비롯되었다. 화면의 문장·구성·시각화 코드는 모두 한국어 대중 강연 형식에 맞게 새로 작성했다.

## 2. 읽고 참고한 오픈소스 저장소 (코드 미포함)

1. **Scrollama** (`https://github.com/russellsamora/scrollama`, 로컬 사본: `library/_src/h1/scrollama`)
   - **라이선스**: MIT License — Copyright (c) 2022 Russell Samora (`LICENSE` 직접 확인)
   - **이용 범위**: 읽고 배우기만 했다. `position: sticky` 기반 고정 무대 구조와 `vh` 단위 회피 권고를 참고했으며 코드는 포함하지 않았다.
2. **Codrops — Animations for Sticky Sections** (`https://github.com/codrops/StickySections`, 로컬 사본: `library/_src/m1/StickySections`)
   - **라이선스**: MIT License — Copyright (c) 2009 - 2022 Codrops (`LICENSE` 직접 확인)
   - **이용 범위**: 읽고 배우기만 했다. `position: sticky` CSS 배치와 `overflow` 분리 원칙, 4K 환경에서의 `filter` 스크럽 부하 주의점을 참고했으며 코드는 포함하지 않았다.

## 3. 읽고 참고한 공개 지침 및 자료 (문구·코드 미복제)

- **BBC Subtitle Guidelines** (`https://www.bbc.co.uk/accessibility/forproducts/guides/subtitles/`, Copyright © 2026 BBC) — 자막 줄 수(최대 2줄), 의미 단위 줄바꿈, 하단 중앙 배치 규칙 참고.
- **Netflix Timed Text Style Guide — Korean & General Requirements** (`https://partnerhelp.netflixstudios.com/hc/en-us/articles/216001127-Korean-Timed-Text-Style-Guide`, `https://partnerhelp.netflixstudios.com/hc/en-us/articles/215758617-Timed-Text-Style-Guide-General-Requirements`, © Netflix, Inc.) — 한국어 자막 줄당 글자 수, 최대 2줄, 줄 끝 마침표·쉼표 금지 규칙 참고.
- **Art of the Title** (`https://www.artofthetitle.com/`, © 2007–2026 Art of the Title, LLC) — 검은 화면 제목 카드의 절제된 글자 배치와 여백 참고.

## 4. 공공 통계 출처

- **국가데이터처**, 「2024년 생명표 작성 결과」 중 통계표 **「3. 완전 생명표, 2024년」** (공표일 2025-12-03, `https://mods.go.kr/board.es?mid=a10301010000&bid=208&act=view&list_no=439533`, 첨부 HWPX `https://mods.go.kr/boardDownload.es?bid=208&list_no=439533&seq=2`, 공공누리 출처 표시).
  - 화면의 성별·나이별 기대여명(50~100세+) 수치로만 사용하며, 강연자·도서관·초기 입력값은 모두 지어낸 예시이다.
