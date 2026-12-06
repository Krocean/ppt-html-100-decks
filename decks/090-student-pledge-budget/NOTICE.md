# 참고 자료 및 출처 고지 (NOTICE — 덱 090)

이 덱은 외부 라이브러리나 남의 코드를 복사해 넣지 않고, 아래 도서관 항목의 구성 원리와 수치만 참고해 모든 HTML·CSS·JS·SVG를 새로 작성했습니다.

| 도서관 id | 출처 · 라이선스 | 가져온 것 | 가져오지 않은 것 |
|---|---|---|---|
| `nec-election-posters` | 중앙선거관리위원회 선거정보도서관 · 공공누리 제1유형 (후보자선전물 저작권 별도) | 선거벽보·선거공보의 구획 방식, 대형 기호 번호 배치, 공약 칸 구분 | 실존 후보자·정당의 벽보 이미지, 초상, 문구 |
| `eac-voter-education-design` | U.S. Election Assistance Commission · 라이선스 확인 못 함 | 정보 밀도 3단계(큰 선언 → 카드 요약 → 상세 명세)와 2색/흑백 겸용 고대비 인쇄 위계 | 원문 템플릿 파일(PDF/PPT/DOCX), 문구, 로고 |
| `aerotwist-flip-animations` | Paul Lewis, "FLIP Your Animations" (도서관 `deep\flip.md`) · 본문 CC BY 3.0 / 코드 Apache-2.0 | 1280×720 고정 창에서 같은 기준점의 `transform: translate3d(0, y, 0)`만으로 재배치하는 레이아웃 재계산 0 원리 | 원문 JS 코드 복사 없음 (덱 090에 맞게 새로 작성) |
| `codrops-line-maker` | Codrops LineMaker (도서관 `deep\codrops-line-maker.md`) · 저장소 고유 문구 | `width` 대신 `transform-origin: 0% 50%` + `scaleX(0 → 1)` 1회 재생 직선 긋기 원리 | 원문 코드·`anime.js` 의존성 전부 가져오지 않음 |
