# NOTICE — 덱 039 («누가 먼저 숫자를 말할까요? 동시에 엽시다»)

외부 저장소의 코드·이미지·문구를 복사하지 않고, HTML·CSS·ES5 JavaScript와 SVG를 모두 직접 작성했습니다.

## 참고한 도서관 항목과 기법

| 항목 id | 라이선스 | 가져온 것 (기법 · 수치) | 가져오지 않은 것 |
|---|---|---|---|
| `mobile-wedding-invitation` (D23) | MIT | 인쇄 초대장 계열의 미색 종이(`#F3EFE6`)·먹(`#1F1D19`)·봉납(`#8A3324`) 배색, `Noto Serif KR` 600 제목 위계, 넓은 여백과 단정한 여백 구성 | 저장소 코드, 세로 스크롤 구조, 청첩장 전용 기능(지도·계좌·방명록 등) |
| `wiki-wedding-invitation` (D23) | CC BY-SA 4.0 | 정중한 한국어 초대장·격식 있는 문장의 어조와 항목 배열 감각 | 원문 문구·이미지 일체 |
| `redprinting-print-guide` | (도서관 안내) | 종이 톤·얇은 선(`1px`)·봉인 도장의 시각적 비유 | 외부 이미지, 인쇄 재단선·도련 규격 |
| `you-draw-it` | BSD-3-Clause | 3장 「같이 열기」에서 양쪽이 먼저 숫자를 확정해 숨겨 둔 뒤 한 번에 열어 간격을 확인하는 공개 구조 착안 | 코드, D3 라이브러리, 마우스 드래그 곡선 입력 |
| `desandro 3dtransforms` (설계서 7절) | MIT | `perspective` + `transform-origin: top center` + `rotateX` 로 봉투 뚜껑이 젖혀지는 3D 회전 기법 원리 | 예제 코드·복잡한 다면체 구조 |

※ 인터넷 미접속 환경이므로 외부 URL 원문은 열람하지 않았고, 로컬 `library\catalog.md` 와 `brief.md` 의 지침을 따랐습니다.

## 글꼴

- `Noto Serif KR` (600), `Noto Sans KR` (400, 500) — SIL Open Font License 1.1 (빌드 단계에서 로컬 글꼴이 페이지에 포함되며, 미설치 환경 대비 `"Malgun Gothic"` 대체 글꼴을 지정함).
- 키트 파일(`kit\kit.css`, `kit\kit.js`, `kit\kit-deck.js`)은 제공된 원본 그대로 사용했습니다.
