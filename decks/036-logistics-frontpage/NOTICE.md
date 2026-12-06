# 참고한 도서관 항목과 라이선스 (`NOTICE.md`)

이 덱의 모든 HTML·CSS·JavaScript 코드와 문구·자료는 새로 작성했으며, 외부 저장소의 코드를 복사·재배포하지 않았습니다. 아래 도서관 항목에서 배치 원칙과 수치 기준만 참고했습니다.

| 도서관 ID | 칸 | 라이선스 | 참고하여 가져온 것 | 가져오지 않은 것 |
|---|---|---|---|---|
| `guardian-source-csnx` | D03 | Apache-2.0 | 머리기사 세리프의 조밀한 행간(`1.15~1.2`)과 본문 행간(`1.4~1.45`), 큰 제목에 2~3px 굵은 괘선을 매칭하는 위계, 굵기 대비(400/700/900) | 가디언 전용 서체(GuardianTextEgyptian, GH Guardian Headline), TypeScript 패키지 코드, 15~17px 웹 본문 크기 |
| `wiki-broadsheet-frontpage` | D03 | CC BY-SA 4.0 | 대판 1면의 상단 제호 이중 괘선, 접선 위 머리기사·단신과 접선 아래 보조 3단 편성 구조 | 실제 신문의 제호·삽화·사진, 세로 대판 비율 |
| `gapminder-vizabi-timeslider` | H07 | BSD-3-Clause | 눈금 좌표를 시점 모델로 환산해 화면 전체를 동기 갱신하는 구조 | D3 라이브러리, 연속 시간축 코드, 소스 파일 |
| `chrome-view-transitions` | M10 | Apache-2.0 | `document.startViewTransition()` 과 `view-transition-name` 으로 지정 영역만 수평 슬라이드(`translateX` + `opacity`, 240~250ms) 전환하는 패턴 | 원형 `clip-path`, 동영상 확대 데모, 원본 데모 코드 |

- 글꼴은 내장 글꼴(`Noto Serif KR`, `Noto Sans KR`)과 폴백(`Malgun Gothic`)만 사용했습니다.
- 덱 안의 인물(강도윤), 가상 신문(현장일보), 회사(청솔로지스·물결프레시·가람풀필먼트), 운영 수치는 모두 지어낸 예시입니다.
