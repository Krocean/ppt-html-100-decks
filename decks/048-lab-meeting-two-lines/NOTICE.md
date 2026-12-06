# NOTICE — 덱 048 참고 저장소 및 라이선스

덱 048(`pages/01-blank.html`~`04-blank.html`, `pages/deck.css`, `pages/deck.js`)에는 외부 라이브러리 코드나 외부 자산을 복사·포함하지 않았습니다. 아래 저장소와 문서는 디자인 구조와 상호작용 패턴을 참고하기 위해 읽기 전용으로만 열람했습니다.

| 도서관 ID | 출처 | 라이선스 | 참고 방식 |
|---|---|---|---|
| `diff2html-side-by-side` | `https://github.com/rtfpessoa/diff2html` (`side-by-side-renderer.ts`, 로컬 `library/_src/h1/raw/rtfpessoa--diff2html/`) | **MIT License** (`LICENSE.md`: Copyright 2014-2016 Rodrigo Fernandes) | 코드 미복사. 같은 행에 이전/현재 값 나란히 배치, `−`/`+` 접두어와 변경 줄 띠 패턴만 참고 |
| `gapminder-vizabi-timeslider` | `https://github.com/Gapminder/vizabi` (`src-timeslider.js`, v0.44.2, 로컬 `library/_src/h2/raw/vizabi--vizabi/`) | **BSD-3-Clause License** (`LICENSE`: Copyright (c) 2012-2015, Gapminder Foundation) | 코드 미복사. 드래그 중 시점 상태 일괄 동기화, 값 변경 시에만 갱신, 드래그 종료 시 정리 구조만 참고 |
| `vscode-theme-color` | Visual Studio Code Extension API — Theme Color (`https://code.visualstudio.com/api/references/theme-color`, 로컬 `library/_src/d1/pages/vscode-theme-color--1.html`) | 저장소·문서 고유 약관 (Microsoft) | 코드·색값 미복사. 편집기 바탕·탭 바·줄 번호·diff 행의 색 역할 분리만 참고(색상은 설계서 3.0 값만 사용) |

## 글꼴
- 본문: `IBM Plex Sans KR` (스킬 내장 글꼴, SIL Open Font License 1.1) 및 대체 글꼴 `Malgun Gothic`.
- 코드·숫자: `Cascadia Mono` (PC 설치 글꼴, SIL Open Font License 1.1) 및 대체 글꼴 `Consolas`, `Menlo`, `IBM Plex Sans KR`, `Malgun Gothic`.
