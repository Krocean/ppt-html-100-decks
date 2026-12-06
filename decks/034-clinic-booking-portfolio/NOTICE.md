# 참고 자료 및 라이선스 고지 (`NOTICE.md`)

이 덱(덱 034: 「이 화면에서 아무 데나 짚어 보세요. 이유를 댑니다」)은 외부 코드를 복사하지 않고, 도서관(`library\catalog.md`)의 네 항목에서 배치 규칙·상호작용 구조·전환 기법만 참고해 순수 HTML·CSS·JavaScript로 새로 작성했다.

## 참고한 도서관 항목

1. **`getty-quire`** (D10, J. Paul Getty Trust, BSD-3-Clause)
   - 가져온 것: 전시 작품 영역과 해설 영역의 좌우 분리(side-by-side) 배치, 제목 바로 아래 고정 제원 블록(tombstone) 구성, 전후 이동 조작부 구조.
   - 가져오지 않은 것: Eleventy 기반 템플릿 코드, 이미지·글꼴·문구 일체.
2. **`vam-explore-collections`** (D10, Victoria and Albert Museum, 모든 권리 보유)
   - 가져온 것: 소장번호(`CAT-01`~`CAT-07`), 제작 시기, 유형, 간결한 해설 요약, 제원 목록의 정보 위계 규칙.
   - 가져오지 않은 것: 소장품 사진·문구·HTML/CSS 코드 일체.
3. **`chrome-view-transitions`** (M10 · H05 · H12, Chrome DevRel, Apache-2.0)
   - 가져온 것: `document.startViewTransition()` 으로 DOM 갱신을 감싸고 특정 요소에만 `view-transition-name` 을 주어 `translate` + `opacity` 전환을 적용하는 기법(4K 재칠 방지를 위해 `root` 전환은 비활성화하고 짚은 구역과 캡션 본문만 220ms 전환).
   - 가져오지 않은 것: 데모 저장소의 코드 및 자산.
4. **`gapminder-vizabi-timeslider`** (H07, Gapminder / Vizabi, BSD-3-Clause)
   - 가져온 것: 시간축 트랙 위의 포인터 끌기·클릭을 단일 시점 모델(`S.ver`)에 연결해 화면 전체를 동기화하는 구조.
   - 가져오지 않은 것: d3·Vizabi 라이브러리 코드 일체(순수 포인터 이벤트와 14개 버튼으로 직접 구현).

## 지어낸 예시 고지

이 덱의 발표자(서지민), 가상 이메일(`jimin.seo@example.kr`), 앱(오늘의원), 의원(솔빛내과의원), 의료진, 테스트 참가자 7명, 14개 시안과 성과 수치는 모두 지어낸 예시이며 1장과 7장에 명시했다.
