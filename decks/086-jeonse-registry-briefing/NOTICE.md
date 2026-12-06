# 참고 자료 및 라이선스 고지 (덱 086)

이 덱은 외부 라이브러리나 남의 코드를 직접 복사·삽입하지 않고, 도서관(`library\catalog.md`, `library\deep\`)에서 읽은 디자인 규칙과 수치만 참고해 새로 작성했습니다.

| 도서관 항목 id | 라이선스 | 가져온 것 (규칙·수치) | 가져오지 않은 것 |
|---|---|---|---|
| `law-admin-doc-rules` | 모든 권리 보유 (공공 법령 조문 규칙 참고) | 한국 공문서의 두문·본문·결문 3단 구조, 금액 병기 관례(`금360,000,000원`), 주홍색 관인 도장 배치, 우측 하단 용지 규격(`210mm×297mm`) 표기 | 법령 원문 문구, 실존 행정기관명·상징 |
| `govuk-frontend-table` | MIT License | `border-collapse: collapse`, 숫자 열 우측 정렬 + `font-variant-numeric: tabular-nums`, 1px 가로 괘선과 3px 합계 바닥선 조판 규칙 | GOV.UK SCSS 파일 원본 및 로고·문구 |
| `timmywil-panzoom` | MIT License | 캔버스·블러 없이 순수 CSS `transform` 중심으로 서류 확대·초점을 다루는 경량 구성 방식 | 라이브러리 코드 파일 |
| `rough-notation` (`library\deep\rough-notation.md`) | MIT License | 대상 요소 옆 소형 `<svg>`에 고정 경로 1회 `stroke-dashoffset` 전환(`480ms ease-out`, 완료 후 멈춤)으로 밑줄을 긋는 방식과 수치 | Rough.js / Rough Notation 라이브러리 파일 및 런타임 난수 경로 생성 코드 |

- 글꼴: PC 내장 공개 글꼴 `Noto Sans KR`(400, 700), `Noto Serif KR`(600, 700) 및 폴백 `Malgun Gothic` / `Batang`. 인터넷 글꼴·CDN 미사용.
- 인물·주소·건물·은행·신탁사·수치는 모두 지어낸 예시입니다.
