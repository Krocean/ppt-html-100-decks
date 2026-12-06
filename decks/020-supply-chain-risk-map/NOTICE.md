# 참고 자료 및 라이선스 고지 (덱 020)

이 덱의 모든 HTML·CSS·JavaScript 코드와 지형도 SVG, 지어낸 회사·협력사·제품 자료는 새로 작성했다. 외부 저장소에서 코드를 복사하지 않았다.

| 도서관 항목 id | 라이선스 | 가져온 것 (원리·기법·수치) | 가져오지 않은 것 |
|---|---|---|---|
| `openstreetmap-carto` | CC0-1.0 | 토지피복 지각 균일 색채(수계·산지·공단 구분), 1px 미만 경계선 원칙 | 타일 서버, CartoCSS 원본, 실제 지리 데이터 |
| `swisstopo-national-maps` | 저장소 고유 문구(OGD) | 등고선 층위, 도엽 외곽 프레임·좌표 눈금(A~E), 표제란, 도형 기호 범례 구성 | 실제 스위스 지형도·기호집 그림 |
| `codrops-interactive-3d-mall-map` | 저장소 고유 문구 | 공통 키(`data-id`)로 목록·지도·상세 3영역 동기화, 사전 렌더 DOM + 클래스 토글 구조 | 3D 원근·기울임, 외부 라이브러리, 원본 JS/CSS 코드 |
| `codrops-line-hover-styles` | MIT | 인라인 SVG `pathLength="1"` + `stroke-dasharray: 1` + `stroke-dashoffset: 1 → 0` 1회 선 그리기 원리(380~420ms, `cubic-bezier(.2,.7,.2,1)`) | 외부 웹폰트, 원본 데모 코드 |
