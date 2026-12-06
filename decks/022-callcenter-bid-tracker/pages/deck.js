/* Deck 022 Shared Data & Helpers (window.D22) */
(function (window, document) {
  "use strict";
  var D22 = window.D22 = {};

  D22.META = {
    org: "청솔군청 행정지원국 민원봉사과",
    project: "청솔군청 통합 민원 콜센터 구축 사업",
    notice: "청솔군 공고 제2026-412호",
    docCode: "RFP-2026-CS-047",
    version: "v2.4",
    vendor: "해온시스템 주식회사",
    pm: "정태훈 수석부장",
    pl: "강서연 수석아키텍트",
    date: "2026. 12. 10.",
    budget: "7억 8,000만 원",
    period: "24주 (2027.01.04.~2027.06.25.)"
  };

  D22.STATUS_LABEL = {
    met: "충족",
    alt: "대안 제시",
    unmet: "미충족",
    commit: "확약"
  };

  D22.PRESETS = [
    "추가 비용 없이 사업 범위 내 포함",
    "사업 기간(24주) 내 완료",
    "대안 방식으로 동일 수준 구현",
    "기술 협상 시 세부 수치 확정"
  ];

  D22.REQS = [
    { id: 1, code: "REQ-001", cat: "기능", title: "대표번호 통합 착신", status: "met", ref: "4·5장", req: "군청 대표번호 착신 후 18개 과 통합 분배", resp: "IP-PBX 기반 통합 ACD 호 분배 구성 및 대기열 관리" },
    { id: 2, code: "REQ-002", cat: "기능", title: "발신번호 자동 팝업", status: "met", ref: "5장", req: "착신 시 발신자 정보 및 직전 이력 자동 표시", resp: "CTI 연동 0.8초 이내 상담 팝업 출력 및 과거 3건 요약" },
    { id: 3, code: "REQ-003", cat: "기능", title: "다단계 ARS 음성 안내", status: "met", ref: "4·5장", req: "주요 민원 6대 분야 음성 메뉴 분기 제공", resp: "2단계 이내 단축 ARS 구성 및 0번 즉시 상담원 연결" },
    { id: 4, code: "REQ-004", cat: "기능", title: "상담 이력 통합 조회", status: "met", ref: "5장", req: "전화번호·성명·민원번호별 과거 이력 검색", resp: "5년 치 통합 인덱스 기반 단일 화면 즉시 검색" },
    { id: 5, code: "REQ-005", cat: "기능", title: "민원 유형 자동 분류", status: "met", ref: "5장", req: "대·중·소 3단계 표준 민원 분류 코드 부여", resp: "18개 과 표준 84종 분류 코드 체계 및 자동 추천" },
    { id: 6, code: "REQ-006", cat: "기능", title: "부서 간 호 전환(3자)", status: "met", ref: "4·5장", req: "상담 중 담당 공무원 내선 전환 및 사전 설명", resp: "18개 과 내선 통화 상태 실시간 표시·협의 전환 지원" },
    { id: 7, code: "REQ-007", cat: "기능", title: "세무·민원 행정 조회", status: "met", ref: "5장", req: "지방세·민원접수 기본 현황 읽기 전용 연계", resp: "내부 행정 API 읽기 전용 조회 연동 및 화면 통합" },
    { id: 8, code: "REQ-008", cat: "기능", title: "복지·생활 안내 스크립트", status: "met", ref: "5장", req: "자주 묻는 민원 답변 지식베이스 제공", resp: "320건 표준 스크립트 탑재 및 키워드 실시간 검색" },
    { id: 9, code: "REQ-009", cat: "기능", title: "문자·알림 발송 연계", status: "met", ref: "5장", req: "상담 후 필요 서류·위치 안내 문자 발송", resp: "군청 기존 문자 중계 서버 연동 및 템플릿 1회 발송" },
    { id: 10, code: "REQ-010", cat: "기능", title: "콜백(회신 예약) 접수", status: "met", ref: "5장", req: "통화 폭주 시 번호 등록 및 순차 회신", resp: "대기 3분 초과 시 자동 콜백 예약 안내 및 전담 배정" },
    { id: 11, code: "REQ-011", cat: "기능", title: "야간·휴일 안내 녹음", status: "met", ref: "5장", req: "업무 외 시간 음성 안내 및 긴급 당직 연결", resp: "당직실 자동 착신 전환 및 익일 우선 콜백 녹음 접수" },
    { id: 12, code: "REQ-012", cat: "기능", title: "전 통화 자동 녹취", status: "met", ref: "5·6장", req: "발·수신 전체 통화 자동 녹음 및 이력 연결", resp: "상담 ID 자동 매핑·무손실 압축 및 암호화 저장" },
    { id: 13, code: "REQ-013", cat: "기능", title: "악성 민원 녹음 고지", status: "met", ref: "5장", req: "폭언·반복 통화 시 경고 멘트 및 종료 지원", resp: "상담원 단축 버튼 1회 경고 송출·자동 종료 및 관리자 알림" },
    { id: 14, code: "REQ-014", cat: "기능", title: "읍·면 출장소 민원 공유", status: "met", ref: "5장", req: "9개 읍·면 출장소 민원 대장 연동 조회", resp: "내부망 웹 대장 연계 구축(4개월 차 조기 오픈 검증)" },
    { id: 15, code: "REQ-015", cat: "기능", title: "관리자 실시간 모니터링", status: "met", ref: "5장", req: "대기 호·상담원 상태 실시간 현황판 제공", resp: "관리자 2석 전용 실시간 관제 화면 및 임계치 경보" },
    { id: 16, code: "REQ-016", cat: "기능", title: "상담 품질 청취·코칭", status: "met", ref: "5장", req: "신규 상담원 통화 실시간 감청 및 속삭임 지원", resp: "관리자 권한 분리 감청·실시간 코칭 개입 기능 제공" },
    { id: 17, code: "REQ-017", cat: "기능", title: "통계·보고서 자동 출력", status: "met", ref: "5장", req: "일·주·월별 응대율·유형별 통계 엑셀 출력", resp: "12종 정형 보고서 자동 생성 및 맞춤형 기간 집계" },
    { id: 18, code: "REQ-018", cat: "기능", title: "설문(만족도) 자동 연동", status: "met", ref: "5장", req: "통화 종료 후 2문항 자동 만족도 조사", resp: "ARS 종료 연동 5점 척도 집계 및 유형별 대시보드" },
    { id: 19, code: "REQ-019", cat: "성능·보안", title: "동시 착신 60회선 처리", status: "met", ref: "6장", req: "피크 시간 동시 60통화 이상 무지연 처리", resp: "120회선 용량 설계(목표 대비 200% 여유) 및 부하 검증" },
    { id: 20, code: "REQ-020", cat: "성능·보안", title: "월 2만 통화 확장성", status: "met", ref: "6장", req: "향후 5년 통화량 증가 대비 월 2만 통화 수용", resp: "DB 연도별 파티셔닝 및 상담석 24석 무중단 확장 구조" },
    { id: 21, code: "REQ-021", cat: "성능·보안", title: "상담 팝업 2초 이내", status: "met", ref: "6장", req: "착신 후 발신자 화면 표시 2.0초 이내 응답", resp: "P95 기준 0.8초 이하 응답(동시 60통화 부하 시험 검증)" },
    { id: 22, code: "REQ-022", cat: "성능·보안", title: "이력 검색 3초 이내", status: "met", ref: "6장", req: "5년 치 50만 건 검색 시 3.0초 이내 응답", resp: "복합 인덱스 적용으로 0.6초 이내 조회 성능 보장" },
    { id: 23, code: "REQ-023", cat: "성능·보안", title: "교환·CTI 서버 이중화", status: "met", ref: "6장", req: "주 장비 장애 시 60초 이내 자동 절체", resp: "Active-Standby 이중화 구성 및 15초 이내 자동 절체" },
    { id: 24, code: "REQ-024", cat: "성능·보안", title: "무정전 전원 연동", status: "met", ref: "6장", req: "군청 전산실 UPS 연동 및 정상 종료 보장", resp: "이중 전원 모듈 탑재 및 전산실 UPS 신호 연계" }
  ];

  D22.REQS = D22.REQS.concat([
    { id: 25, code: "REQ-025", cat: "성능·보안", title: "전송 구간 전수 암호화", status: "met", ref: "6장", req: "상담 PC·서버·연계 구간 암호화 통신 적용", resp: "전 구간 TLS 1.3 및 내부 전용 암호화 채널 구성" },
    { id: 26, code: "REQ-026", cat: "성능·보안", title: "녹취·개인정보 암호 저장", status: "met", ref: "6장", req: "녹취 파일·전화번호·식별정보 암호화 보관", resp: "AES-256 저장 암호화 적용 및 암호 키 분리 관리" },
    { id: 27, code: "REQ-027", cat: "성능·보안", title: "접근 권한·열람 이력", status: "met", ref: "6장", req: "역할별 권한 분리 및 개인정보 열람 로그 보존", resp: "3단계 권한 분리 + 5년 위변조 방지(WORM) 감사 로그" },
    { id: 28, code: "REQ-028", cat: "성능·보안", title: "화면 마스킹·유출 방지", status: "met", ref: "6장", req: "기본 화면 전화번호·성명 일부 마스킹 처리", resp: "사유 입력 후 임시 해제·파일 내려받기 관리자 승인제" },
    { id: 29, code: "REQ-029", cat: "성능·보안", title: "일 증분·주 전체 백업", status: "met", ref: "6장", req: "DB 및 녹취 파일 정기 백업 체계 구축", resp: "일 증분·주 전체 소산 백업 자동 스케줄 및 복원 점검" },
    { id: 30, code: "REQ-030", cat: "성능·보안", title: "장애 복구 목표(RTO)", status: "met", ref: "6장", req: "시스템 전면 장애 시 2시간 이내 서비스 복구", resp: "이중화·백업 이미지 기반 RTO 30분 달성 및 훈련 완료" },
    { id: 31, code: "REQ-031", cat: "자료 이관", title: "구 녹취 42만 건 이관", status: "met", ref: "7장", req: "최근 5년 구 교환기 녹취 파일 42만 건 일괄 이관", resp: "코덱 변환·메타 매핑 작업 제안 금액 전액 포함(추가 비용 없음)" },
    { id: 32, code: "REQ-032", cat: "자료 이관", title: "과거 민원 이력 18.5만 건", status: "met", ref: "7장", req: "기존 상담 대장 185,000건 스키마 변환 이관", resp: "자동 정제 스크립트 및 중복 분류 코드 표준 매핑" },
    { id: 33, code: "REQ-033", cat: "자료 이관", title: "건수·해시 무결성 검증", status: "met", ref: "7장", req: "원본 대비 이관 누락 0건 및 파일 손상 검증", resp: "전수 건수 대조 + SHA-256 해시 일치 검증서 납품" },
    { id: 34, code: "REQ-034", cat: "자료 이관", title: "녹취 표본 재생 시험", status: "met", ref: "7장", req: "이관 녹취 파일 정상 재생 여부 사전 확인", resp: "연도별 무작위 500건 실제 재생 점검 및 결과서 제출" },
    { id: 35, code: "REQ-035", cat: "자료 이관", title: "개통 후 2주 병행 운영", status: "met", ref: "7장", req: "개통 초기 장애 대비 구 시스템 병행 유지", resp: "2주간 구 교환기 읽기 전용 유지·신구 이력 교차 확인" },
    { id: 36, code: "REQ-036", cat: "자료 이관", title: "15분 이내 롤백 절차", status: "met", ref: "7장", req: "본 이관 이상 시 즉시 원복 가능한 절차 수립", resp: "오류율 0.5% 초과 시 15분 내 구 교환기 회선 복귀" },
    { id: 37, code: "REQ-037", cat: "운영·교육", title: "1등급 장애 15분 착수", status: "met", ref: "8장", req: "착신 전면 장애 시 즉시 대응 및 1시간 복구", resp: "24시간 전담 핫라인·15분 내 원격 및 현장 복구 착수" },
    { id: 38, code: "REQ-038", cat: "운영·교육", title: "3개월 상주 안정화", status: "met", ref: "8장", req: "개통 후 초기 3개월 전문 인력 현장 상주", resp: "PM·CTI 담당 교대 상주 및 일일 품질 점검 보고" },
    { id: 39, code: "REQ-039", cat: "운영·교육", title: "12개월 무상 하자보수", status: "met", ref: "8장", req: "검수 완료 후 12개월 결함 무상 조치·정기점검", resp: "월 1회 정기 방문 점검 및 분기별 보안 패치 포함" },
    { id: 40, code: "REQ-040", cat: "운영·교육", title: "운영·장애 매뉴얼 납품", status: "met", ref: "8장", req: "관리자·상담원·전산용 매뉴얼 문서 납품", resp: "역할별 인쇄본 20부 및 검색형 전자 매뉴얼 제출" },
    { id: 41, code: "REQ-041", cat: "운영·교육", title: "상담원 12명 실습 교육", status: "met", ref: "8장", req: "개통 전 상담원 전원 실전 통화 실습 진행", resp: "21주차 16시간(4일×4시간) 모의 통화 집중 실습" },
    { id: 42, code: "REQ-042", cat: "운영·교육", title: "관리자 2명 운영 교육", status: "met", ref: "8장", req: "통계 추출·권한 관리·품질 청취 운영 교육", resp: "12시간 운영 실습 및 시나리오 점검표 제공" },
    { id: 43, code: "REQ-043", cat: "운영·교육", title: "전산 담당 2명 기술 이전", status: "met", ref: "8장", req: "장애 조치·백업·이중화 절체 기술 이전", resp: "16시간 기술 이전 및 장애 절체 모의 훈련 2회 실시" },
    { id: 44, code: "REQ-044", cat: "운영·교육", title: "18개 과 담당자 안내 교육", status: "met", ref: "8장", req: "부서별 호 전환 수신 및 대장 확인 교육", resp: "4시간(2회 분산) 집합 교육 및 1장 요약 안내서 배포" },
    { id: 45, code: "REQ-045", cat: "연계·특수", title: "민원 위치 지도 표시", status: "alt", ref: "2·9장", req: "외부 상용 지도 API 연동으로 민원 위치 실시간 표시", resp: "망분리 환경상 외부 API 호출 불가 → 군청 보유 공간정보 내부망 오프라인 타일 서버 탑재로 동일 기능 구현(추가 비용 0원)" },
    { id: 46, code: "REQ-046", cat: "연계·특수", title: "외부 4개 기관 교환기 통합", status: "unmet", ref: "2·13장", req: "상하수도·보건·농업·문화재단 교환기 물리 회선 통합", resp: "별도 회선 임대 계약(2027년 하반기 만료) 및 장비 이질로 6개월 내 물리 통합 불가 → 대표번호 단축 착신 전환만 연결" },
    { id: 47, code: "REQ-047", cat: "연계·특수", title: "무인 AI 감정·음성봇 응대", status: "unmet", ref: "2·13장", req: "실시간 감정 분석 및 AI 음성봇 전면 무인 응대", resp: "고령·방언 민원 비중 62%·예산 및 GPU 인프라 범위 초과 → ARS 단축 메뉴 + 상담원 실시간 키워드 추천까지만 구축" }
  ]);

  D22.EXCEPTIONS = {
    46: {
      id: 46, code: "REQ-046", status: "unmet", title: "외부 4개 기관 교환기 물리 회선 통합",
      orig: "상하수도사업소·보건소·농업기술센터·문화재단의 교환기 회선을 본 사업에서 단일 물리 망으로 통합한다.",
      why: "4개 기관은 제조사가 서로 다른 구형 교환기를 사용 중이며, 별도 통신사 회선 임대 계약이 2027년 하반기까지 묶여 있어 6개월 사업 기간 안에 물리 통합이 불가합니다.",
      scope: "본 사업에서는 4개 기관 대표번호로의 단축 호 전환(착신 전환)과 민원 이력 메모 공유까지만 구현하고, 물리 통합은 계약 만료 시점 2단계 고도화로 분리 제안합니다.",
      impact: "억지 통합 시 중도 해지 위약금 및 일정 4개월 이상 지연 우려 → 범위 명확화로 24주 개통 준수"
    },
    47: {
      id: 47, code: "REQ-047", status: "unmet", title: "상담원 감정 분석 기반 무인 AI 음성봇 전면 응대",
      orig: "민원인 음성의 감정을 실시간 분석하고 AI 음성봇이 일반 민원을 무인 완결 처리한다.",
      why: "청솔군 민원의 62%가 고령층·지역 방언·복합 문의이며, 7억 8,000만 원 예산과 6개월 일정 안에 전용 GPU 인프라와 방언 학습 검증을 포함할 수 없습니다.",
      scope: "시연용 음성봇 도입 시 오인식으로 재통화만 증가합니다. 본 사업은 2단계 단축 ARS와 상담원 화면 키워드 추천(REQ-008)으로 1차 해결률 76% 달성에 집중합니다.",
      impact: "미검증 AI 모듈 제외로 예산 초과 0원 · 상담원 실무 화면 안정성 확보"
    },
    45: {
      id: 45, code: "REQ-045", status: "alt", title: "외부 상용 지도 API 연동 민원 위치 표시",
      orig: "외부 상용 지도 API를 실시간 호출하여 도로·상수도 민원 발생 지점을 상담 화면에 표시한다.",
      why: "군청 내부 행정망은 외부 인터넷과 분리되어 있어 상용 클라우드 지도 API를 직접 호출하면 보안 정책 예외 개방과 연간 API 사용료가 발생합니다.",
      scope: "군청이 이미 보유한 수치지형도·지번 레이어를 내부망 타일 서버에 탑재해 오프라인 지도 조회로 동일 기능을 구현합니다(상세 비교: 9장).",
      impact: "외부 통신 0건(망분리 준수) · 응답 0.3초 이내 · 추가 구축 비용 0원(연 2회 갱신 포함)"
    }
  };

  D22.FLOW = {
    now: {
      label: "현재 방식 (분산 착신)", fcr: 38, xfer: 39, drop: 23,
      fcrCnt: "5,396통", xferCnt: "5,538통", dropCnt: "3,266통",
      avgXfer: "2.8회", avgWait: "74초",
      steps: [
        { n: 1, name: "군청 대표번호 착신", vol: "14,200통", sub: "월평균 전체 유입", note: "구형 교환기 단일 착신으로 민원 유형 구분 없이 교환대 집중", reqs: "REQ-001" },
        { n: 2, name: "교환원 수동 안내", vol: "12,920통", sub: "초기 포기 1,280통", note: "18개 과 업무 구분을 구두로 확인하는 과정에서 평균 74초 대기 및 초기 포기 1,280통 발생", reqs: "REQ-003" },
        { n: 3, name: "18개 과 돌려주기", vol: "10,934통", sub: "전환 중 포기 1,986통", note: "부서 오연결·부재로 전환 중 1,986통이 추가 이탈해 누적 포기율 23%(3,266통) 기록", reqs: "REQ-006" },
        { n: 4, name: "2회 이상 재전환", vol: "5,538통", sub: "전체 39% · 평균 2.8회", note: "연결된 통화 중 담당 부서 재전환이 2회 이상 반복되는 통화가 전체의 39%(5,538통)", reqs: "REQ-010" },
        { n: 5, name: "1차 해결(이력 누락)", vol: "5,396통", sub: "1차 해결 38%", note: "수기 메모 의존으로 1차 해결률 38%에 그치고 재전화 시 민원인이 같은 설명을 반복", reqs: "REQ-004" }
      ]
    },
    after: {
      label: "구축 후 (통합 콜센터)", fcr: 76, xfer: 19, drop: 5,
      fcrCnt: "10,792통", xferCnt: "2,698통", dropCnt: "710통",
      avgXfer: "0.4회", avgWait: "18초",
      steps: [
        { n: 1, name: "통합 대표번호 착신", vol: "14,200통", sub: "120회선 이중화", note: "IP-PBX 통합 ACD 분배로 피크 시간 60통화 동시 유입 무지연 수용", reqs: "REQ-001, 019" },
        { n: 2, name: "단축 ARS·CTI 팝업", vol: "13,490통", sub: "상담 연결 95% · 18초", note: "2단계 단축 메뉴와 0.8초 발신자 팝업으로 민원 이력을 즉시 확인", reqs: "REQ-002, 003" },
        { n: 3, name: "상담원 12석 1차 완결", vol: "10,792통", sub: "1차 해결 76%", note: "표준 스크립트 320건과 행정 조회 연계로 단순·반복 민원 즉시 종결", reqs: "REQ-007, 008" },
        { n: 4, name: "담당 부서 협의 전환", vol: "2,698통", sub: "전환 19% (0.4회)", note: "18개 과 내선 상태 확인 후 상담 내용과 함께 3자 협의 전환", reqs: "REQ-006, 014" },
        { n: 5, name: "콜백 방어·잔여 포기", vol: "710통", sub: "중간 포기 5%", note: "대기 3분 초과 시 자동 콜백 예약과 전 통화 녹취 연계로 포기 통화를 5%(710통)로 축소", reqs: "REQ-010, 012" }
      ]
    }
  };

  D22.SCENARIOS = [
    {
      name: "사례 A: 상수도 누수 신고", caller: "박영철 (010-****-4821)", wait: "11초", ars: "1번 생활민원 > 2번 상수도",
      dept: "상하수도과 누수기동팀 (내선 412 · 통화가능)",
      history: ["2026-09-14 계량기 교체 문의 (1차 완결)", "2026-05-03 단수 일정 안내 (문자 발송)", "2025-11-22 동파 예방 점검 (부서 연계)"],
      script: "도로 누수 접수 시 지번·인근 건물 확인 → 오프라인 지도 핀 지정 → 긴급 출동 문자 자동 발송",
      memo: "청솔읍 중앙로 48 앞 보도블록 누수 발생. 내부망 지번 확인 완료 및 기동팀 협의 전환 준비.",
      reqs: [
        { id: 2, zone: "cti", label: "REQ-002 발신 팝업", desc: "착신 0.8초 내 발신자 성명과 최근 3건 이력을 좌측에 자동 표시" },
        { id: 5, zone: "center", label: "REQ-005 민원 분류", desc: "상수도>누수신고 표준 코드(W-04) 자동 추천 및 통계 집계" },
        { id: 9, zone: "center", label: "REQ-009 문자 발송", desc: "접수 번호와 출동 예정 안내 문자를 상담 화면에서 1회 클릭 발송" }
      ],
      defaultReq: 2
    },
    {
      name: "사례 B: 지방세 납부 확인", caller: "이정순 (010-****-7190)", wait: "16초", ars: "2번 세무·납부 > 1번 재산세",
      dept: "재무과 세정팀 (내선 205 · 통화가능)",
      history: ["2026-07-18 재산세 고지서 재발급 (완결)", "2026-01-12 자동차세 연납 신청 (완결)", "2025-07-20 가상계좌 문자 발송 (완결)"],
      script: "본인 확인(생년월일·주소) → 세무 읽기 전용 API 조회 → 수납 완료 여부 즉시 안내 및 영수증 안내",
      memo: "2026년 2기분 재산세 수납 완료 상태 조회 확인. 추가 방문 불필요 안내 후 상담 종결.",
      reqs: [
        { id: 4, zone: "cti", label: "REQ-004 이력 조회", desc: "5년 치 세무 상담 이력을 단일 검색창에서 0.6초 이내 통합 조회" },
        { id: 7, zone: "center", label: "REQ-007 행정 조회", desc: "내부 세무 행정 API 읽기 전용 연계로 부서 전환 없이 1차 완결" },
        { id: 12, zone: "cti", label: "REQ-012 자동 녹취", desc: "세무 안내 전 통화 자동 녹취 및 상담 ID 매핑(AES-256 저장)" }
      ],
      defaultReq: 4
    },
    {
      name: "사례 C: 복지 바우처 재발급", caller: "최민수 (010-****-3305)", wait: "14초", ars: "3번 복지·보건 > 1번 바우처",
      dept: "주민복지과 통합조사팀 (내선 318 · 통화중)",
      history: ["2026-10-02 에너지 바우처 자격 문의 (완결)", "2026-04-11 읍면 출장소 방문 예약 (연계)", "2025-12-05 겨울 난방비 안내 (완결)"],
      script: "재발급 구비서류(신분증) 안내 → 거주지 읍·면 출장소 민원 대장 연동 확인 → 담당자 콜백 예약",
      memo: "남면 출장소 대장 조회 결과 카드 분실 신고 접수 확인. 구비서류 문자 발송 및 만족도 설문 연계.",
      reqs: [
        { id: 8, zone: "center", label: "REQ-008 스크립트", desc: "복지 바우처 표준 안내 스크립트 320건 중 키워드 즉시 추천" },
        { id: 14, zone: "center", label: "REQ-014 읍면 공유", desc: "9개 읍·면 출장소 민원 대장과 실시간 연동해 방문 이력 확인" },
        { id: 18, zone: "cti", label: "REQ-018 만족도 연동", desc: "통화 종료 즉시 2문항 ARS 만족도 조사 자동 연결 및 집계" }
      ],
      defaultReq: 8
    }
  ];

  D22.PERF = [
    { reqs: "REQ-019~020", item: "동시 착신·확장 용량", target: "60회선 · 월 2만 통", spec: "120회선 (여유 200%)", method: "SIP 부하 발생기 60·90·120통 단계별 동시 착신 시험", pass: "120회선 호 손실 0% · 오류율 0%", doc: "성능 부하 시험 결과서" },
    { reqs: "REQ-021~022", item: "팝업·이력 응답 속도", target: "팝업 2.0초 · 검색 3.0초", spec: "팝업 0.8초 · 검색 0.6초", method: "50만 건 더미 DB 적재 후 동시 60통화 P95 응답 계측", pass: "P95 팝업 1.0초 미만 · 검색 1.5초 미만", doc: "응답 시간 계측 보고서" },
    { reqs: "REQ-023~024", item: "이중화 자동 절체(HA)", target: "60초 이내 절체", spec: "15초 이내 자동 절체", method: "주 교환기·CTI 서버 전원 강제 차단 모의 장애 시험", pass: "15초 이내 예비기 자동 승격 및 신규 착신 정상", doc: "이중화 절체 검증서" },
    { reqs: "REQ-025~026", item: "전송·저장 암호화", target: "전 구간·녹취 암호화", spec: "TLS 1.3 + AES-256", method: "패킷 캡처 평문 노출 점검 및 녹취 원본 바이너리 검증", pass: "평문 노출 0건 · 암호 키 분리 저장 확인", doc: "보안 취약점 점검서" },
    { reqs: "REQ-027~028", item: "권한 분리·열람 감사", target: "접속 이력·마스킹", spec: "3단계 권한 + 5년 WORM", method: "상담원·관리자·전산 계정별 비인가 접근 및 마스킹 해제 시험", pass: "비인가 차단 100% · 열람 사유 로그 수정 불가 확인", doc: "권한·감사 로그 확인서" },
    { reqs: "REQ-029~030", item: "백업·장애 복구(RTO)", target: "일 1회 · RTO 2시간", spec: "일 증분/주 전체 · RTO 30분", method: "백업 이미지 기반 가상 장애 복원 리허설 2회 수행", pass: "복원 완료 30분 이내 · 데이터 누락 0건", doc: "백업·복구 훈련 결과서" }
  ];

  D22.LOADS = [
    { load: 15, label: "평시 15통", resp: "0.32", cpu: 24, note: "일반 평일 오전 기준 — 여유율 87%" },
    { load: 40, label: "집중 40통", resp: "0.54", cpu: 51, note: "세무 고지·재난 안내 집중 시 — 목표 2.0초 대비 27%" },
    { load: 60, label: "폭주 60통", resp: "0.78", cpu: 72, note: "요구사항 최대 피크 기준 — 0.8초 이내 안정 응답" }
  ];

  D22.MIGRATION = [
    { step: "1/4", title: "1단계 사전 추출·정제", when: "D-14 (21주차)", reqs: "31,32", owner: "이관 담당 김도현 · 군청 전산 담당", dur: "4일간 (주간 병행)",
      checks: ["구 교환기 5년 녹취 420,000건(1.8TB) 코덱 전수 조사 및 변환 스크립트 검증", "기존 상담 대장 185,000건 중복 행 정제 및 18개 과 표준 분류 코드 매핑", "군청 제공 백업본 기준 격리 스테이징 서버 사전 적재 완료"],
      rollback: "실운영 구 시스템 미변경(읽기 전용 복사만 수행) — 운영 영향 0%" },
    { step: "2/4", title: "2단계 모의 이관·대사", when: "D-7 (22주차)", reqs: "33,34", owner: "김도현 · 품질 QA 윤수진 · 기술 PL 강서연", dur: "3일간 (검증 포함)",
      checks: ["원본 vs 이관본 총 건수 100% 대조(녹취 420,000건 · 이력 185,000건 누락 0건)", "파일별 SHA-256 해시 일치 여부 자동 검증 리포트 생성", "연도별 무작위 추출 500건 실제 상담 화면 재생 시험 및 음질 확인"],
      rollback: "모의 이관 오류율 0.1% 이상 발견 시 본 이관 진입 보류 및 스크립트 보완" },
    { step: "3/4", title: "3단계 본 이관·병행 운영", when: "D-1 ~ D+14", reqs: "35", owner: "전체 상주팀 4명 + 이관 담당", dur: "야간 12시간 + 2주 병행",
      checks: ["주말 야간(토 20:00~일 08:00) 최종 증분 이관 및 일요일 오전 착신 리허설", "개통 직후 2주간 구 교환기·상담 DB를 읽기 전용으로 유지해 교차 검증", "매일 영업 종료 후 신·구 시스템 통화 건수 및 녹취 누락 여부 일일 점검"],
      rollback: "증분 이관 실패 시 일요일 12:00 이전 구 교환기 회선 그대로 월요일 정상 업무 개시" },
    { step: "4/4", title: "4단계 롤백 기준·15분 복구", when: "개통 직후 상시", reqs: "36", owner: "기술 PL 강서연 · CTI 담당 오현우", dur: "발동 후 15분 이내",
      checks: ["롤백 발동 기준 명문화: 착신 전면 장애 5분 지속 또는 이관 데이터 오류율 0.5% 초과", "IP-PBX 회선 절체 스위치로 15분 이내 구 교환기 대표번호 착신 원복", "원복 후 원인 분석·재이관 보고서 제출 및 군청 승인 후 재전환"],
      rollback: "구 교환기 2주 병행 유지 덕분에 15분 이내 즉시 원상 복구 보장" }
  ];

  D22.SLA = [
    { grade: "1등급 (긴급)", scope: "대표번호 착신 전면 장애 · 녹취 전체 중단", start: "15분 이내 착수", fix: "1시간 이내 복구", cls: "st-unmet" },
    { grade: "2등급 (중요)", scope: "일부 상담석 연결 지연 · 통계/연계 기능 저하", start: "30분 이내 착수", fix: "4시간 이내 복구", cls: "st-alt" },
    { grade: "3등급 (일반)", scope: "단순 사용 문의 · 스크립트/권한 설정 변경", start: "2시간 이내 착수", fix: "당일 업무 내 처리", cls: "st-met" }
  ];

  D22.EDU = [
    { role: "상담원 (12명)", hours: 16, req: "REQ-041", schedule: "21주차 (4일 × 4시간, 2개 조 분할)",
      items: ["CTI 발신 팝업·이력 검색·표준 분류 코드 입력 모의 통화 실습", "3자 협의 전환·악성 민원 경고 송출·콜백 예약 처리 반복 훈련", "오프라인 지번 지도 위치 조회 및 안내 문자 발송 실무"],
      manual: "상담원 실무 매뉴얼 15부 + 단축키 데스크 카드 12장" },
    { role: "관리자 (2명)", hours: 12, req: "REQ-042", schedule: "21주차 (3일 × 4시간)",
      items: ["실시간 대기열·상담원 상태 관제 화면 운영 및 임계치 설정", "신규 상담원 통화 감청·속삭임 코칭 및 품질 평가표 작성", "12종 정형 보고서 추출·개인정보 열람 승인 및 감사 로그 점검"],
      manual: "관리자 운영 지침서 3부 + 일일 점검표 서식" },
    { role: "전산 담당 (2명)", hours: 16, req: "REQ-043", schedule: "22주차 (4일 × 4시간, 현장 실습)",
      items: ["IP-PBX·CTI 이중화 절체(Active-Standby) 및 15분 롤백 모의 훈련 2회", "AES-256 녹취 저장소·일 증분/주 전체 백업 복원 실습", "오프라인 공간정보 타일 서버 반기 갱신 절차 기술 이전"],
      manual: "시스템 운영·장애 대응 매뉴얼 2부 + 구성도·계정 관리 대장" },
    { role: "18개 과 담당자", hours: 4, req: "REQ-044", schedule: "22주차 (2시간 × 2회 분산 집합)",
      items: ["콜센터 3자 협의 전환 수신 방법 및 부재 시 내선 상태 설정", "상담 메모 연계 확인 및 9개 읍·면 출장소 대장 공유 화면 안내", "부서별 자주 묻는 민원 스크립트 갱신 요청 절차"],
      manual: "부서 담당자 1장 요약 안내서(전 부서 배포 + 전자 매뉴얼)" }
  ];

  D22.ALT_CMP = [
    { name: "보안·망분리", orig: "외부 상용 API 호출을 위해 내부 행정망 방화벽 예외 개방 및 외부 통신 경로 신설 필요", alt: "군청 내부망 서버에만 타일 탑재 — 외부 통신 0건으로 망분리 보안 정책 100% 준수", verdict: "대안 우위 (보안 심의 반려 위험 제거)" },
    { name: "응답 속도", orig: "외부 인터넷 회선·중계 프록시 경유 시 평균 1.4~2.2초 소요 및 외부 장애 시 조회 중단", alt: "내부 기가비트 망 로컬 타일 조회로 0.3초 이내 표시 및 외부 장애 영향 0%", verdict: "대안 우위 (상담 중 끊김 없음)" },
    { name: "운영 비용", orig: "구축 이후 매월 상용 지도 API 호출량에 따른 연간 약 960만 원 유지 비용 추가 발생", alt: "군청 보유 수치지형도 활용으로 구축비·연간 API 사용료 모두 0원(제안 금액 전액 포함)", verdict: "대안 우위 (5년 누적 약 4,800만 원 절감)" },
    { name: "갱신 방법", orig: "외부 사업자 갱신 주기에 종속되며 군청 자체 도로·상수도 시설물 레이어 중첩 불가", alt: "군청 공간정보 부서 갱신본을 반기별(연 2회) 무상 반영하며 시설물 레이어 동시 표시", verdict: "대안 우위 (행정 실무 정확도 향상)" }
  ];

  D22.GANTT = {
    tasks: [
      { name: "1. 착수·요구 확정", s: 1, e: 4, phase: "분석", note: "47개 요구 추적 기준선 확정 및 18개 과 연계 명세 합의" },
      { name: "2. 설계·인프라 구축", s: 5, e: 10, phase: "설계", note: "IP-PBX 이중화·서버 설치·내부망 오프라인 지도 타일 설계" },
      { name: "3. 기능 개발·행정 연계", s: 11, e: 16, phase: "구축", note: "상담 UI·18개 과 연계·읍면 대장·320건 스크립트 구현" },
      { name: "4. 통합 시험·모의 이관", s: 17, e: 20, phase: "검증", note: "60통화 부하 시험·보안 점검·42만 건 모의 이관 및 500건 재생" },
      { name: "5. 교육·병행 운영 준비", s: 21, e: 22, phase: "이행", note: "역할별 48시간 실습 교육·최종 이관 리허설 및 롤백 점검" },
      { name: "6. 본 개통·안정화 착수", s: 23, e: 24, phase: "개통", note: "주말 증분 이관·2주 병행 운영 개시·3개월 상주 안정화 진입" }
    ],
    gates: [
      { code: "M1", week: 3, title: "18개 과 연계 항목·분류 코드 확정", owner: "민원봉사과 + 18개 과 담당", delay: "지연 시 개발 착수 최대 2주 순연", support: "착수 1주차에 당사가 표준 84종 초안과 연계 정의서 선제 제공" },
      { code: "M2", week: 7, title: "전산실 상면·내부망 IP·UPS 배정", owner: "정보통신팀 전산 담당", delay: "지연 시 장비 입고 및 이중화 시험 2주 순연", support: "5주차에 장비 규격·전력·포트 명세서 일괄 제출 및 현장 실사" },
      { code: "M3", week: 16, title: "구 교환기 5년 녹취 백업본 제공", owner: "정보통신팀 · 기존 유지보수사", delay: "지연 시 D-14 사전 추출·500건 재생 검증 1주 순연", support: "14주차부터 당사 이관 담당(김도현)이 추출 스크립트 공동 작업" },
      { code: "M4", week: 21, title: "상담원 12명·부서 담당 교육 일정 확정", owner: "민원봉사과 운영 담당", delay: "지연 시 개통 첫 주 상담 전환 실수 증가 위험", support: "업무 공백 없도록 2개 조 분할(오전/오후) 교육안 사전 편성" }
    ]
  };

  D22.TEAM = [
    { name: "정태훈", role: "제안 PM · 수석부장", onsite: true, m: [1.0, 1.0, 1.0, 1.0, 1.0, 1.0], total: "6.0", career: "경력 16년 · 지자체 콜센터 PM 4회", reqs: "전체 총괄 · REQ-037~040 · 군청 관문 협의", track: "남빛군청·들꽃시청 통합 콜센터 PM 수행(무지연 개통)" },
    { name: "강서연", role: "기술 PL · 수석아키텍트", onsite: true, m: [1.0, 1.0, 1.0, 1.0, 1.0, 1.0], total: "6.0", career: "경력 13년 · 교환·이중화·보안 설계", reqs: "REQ-019~030 · REQ-036 롤백 · REQ-045 대안", track: "이중화 15초 절체 및 내부망 오프라인 타일 아키텍처 주도" },
    { name: "오현우", role: "CTI·교환 연계 · 책임", onsite: true, m: [0.5, 1.0, 1.0, 1.0, 1.0, 0.5], total: "5.0", career: "경력 10년 · IP-PBX·ARS·CTI 연동", reqs: "REQ-001~003 · REQ-006 · REQ-010~013", track: "지자체 18개 과 협의 전환·콜백·자동 녹취 연계 5건 수행" },
    { name: "박지민", role: "상담 UI 개발 · 선임", onsite: true, m: [0.5, 1.0, 1.0, 1.0, 0.5, 0.5], total: "4.5", career: "경력 8년 · 상담 화면·통계·지도 UI", reqs: "REQ-004~005 · REQ-007~009 · REQ-014~018", track: "단일 화면 CTI 팝업·행정 조회·읍면 대장 UI 전담 구축" },
    { name: "김도현", role: "자료 이관·DB · 책임", onsite: false, m: [0.5, 0.5, 0.5, 1.0, 1.0, 0.5], total: "4.0", career: "경력 11년 · 대용량 녹취·DB 이관", reqs: "REQ-031~035 (녹취 42만 건·이력 18.5만 건)", track: "남빛군청 구 교환기 녹취 코덱 변환·SHA-256 무결성 검증 주도" },
    { name: "윤수진", role: "보안·품질 QA · 선임", onsite: false, m: [0.0, 0.5, 0.5, 0.5, 0.5, 0.5], total: "2.5", career: "경력 7년 · 부하 시험·암호화·교육 QA", reqs: "REQ-021~028 검증 · REQ-041~044 교육 점검", track: "동시 60통화 부하 계측·보안 취약점 점검·500건 재생 검수" }
  ];

  D22.CASES = [
    { client: "남빛군청", year: "2024년", title: "민원 콜센터 고도화", scale: "6억 4,000만 원 · 10석", req: "REQ-031", cause: "사전 검증 누락",
      result: "1차 해결률 41% → 74% 상승, 개통 이후 12개월 무중단 운영 달성 및 16개 부서 내선 통합 완료.",
      mistake: "구 교환기 제조사의 비표준 녹취 코덱 차이를 모의 이관 단계에서 뒤늦게 발견해 변환 도구 재개발로 개통이 1주 지연되었습니다.",
      fix: "청솔군청 본 사업에서는 1단계(D-14)에 코덱 전수 추출과 연도별 500건 실제 재생 시험(REQ-031~034)을 선행 관문으로 고정했습니다." },
    { client: "들꽃시청", year: "2025년", title: "통합 복지상담실 구축", scale: "8억 9,000만 원 · 18석", req: "REQ-041", cause: "교육 일정 편중",
      result: "평균 응답 대기 68초 → 19초 단축, 폭주 시 콜백 자동 회신율 98.4% 달성.",
      mistake: "상담원 교육을 개통 직전 3일에 몰아서 진행한 탓에 개통 첫 주 부서 호 전환 실수와 콜백 누락이 집중 발생했습니다.",
      fix: "청솔군청 일정 21주차에 2개 조 분할 16시간 모의 통화 실습(REQ-041)과 개통 후 2주 병행 운영(REQ-035)을 필수 공정으로 반영했습니다." },
    { client: "솔내군청", year: "2023년", title: "민원 안내 시스템 구축", scale: "5억 2,000만 원 · 8석", req: "REQ-045", cause: "망분리 제약 간과",
      result: "14개 과 행정 연계 구축 완료, 자체 운영 만족도 점검 91점(100점 만점) 기록.",
      mistake: "망분리 행정망 환경에서 외부 상용 지도 API 연동을 원안대로 추진하다 중간 보안 심의에서 반려되어 설계를 다시 작성했습니다.",
      fix: "청솔군청 REQ-045에서는 처음부터 외부 호출이 없는 내부망 오프라인 타일 서버 대안(9장)을 제시해 심의 반려 위험을 없앴습니다." }
  ];

  var CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";

  D22.getChoseong = function (str) {
    var out = "", i, c;
    for (i = 0; i < str.length; i++) {
      c = str.charCodeAt(i);
      if (c >= 0xAC00 && c <= 0xD7A3) {
        out += CHO.charAt(Math.floor((c - 0xAC00) / 588));
      } else {
        out += str.charAt(i);
      }
    }
    return out;
  };

  D22.reqById = function (id) {
    var n = Number(id), i;
    for (i = 0; i < D22.REQS.length; i++) {
      if (D22.REQS[i].id === n) { return D22.REQS[i]; }
    }
    return D22.REQS[0];
  };

  D22.effStatus = function (r, commits) {
    return (commits && commits[r.id]) ? "commit" : r.status;
  };

  D22.statusCounts = function (commits) {
    var c = { met: 0, alt: 0, unmet: 0, commit: 0, total: D22.REQS.length }, i, st;
    for (i = 0; i < D22.REQS.length; i++) {
      st = D22.effStatus(D22.REQS[i], commits);
      c[st] = (c[st] || 0) + 1;
    }
    return c;
  };

  D22.searchReqs = function (query, filter, commits) {
    var q = String(query || "").trim();
    var ql = q.toLowerCase();
    var isNum = /^\d+$/.test(q);
    var numVal = isNum ? parseInt(q, 10) : -1;
    var exact = [], rest = [], i, r, st, hay, cho;

    for (i = 0; i < D22.REQS.length; i++) {
      r = D22.REQS[i];
      st = D22.effStatus(r, commits);
      if (filter && filter !== "all" && st !== filter) { continue; }
      if (!q) {
        rest.push(r);
        continue;
      }
      if (isNum) {
        if (r.id === numVal) { exact.push(r); }
        else if (String(r.id).indexOf(q) >= 0 || r.code.indexOf(q) >= 0) { rest.push(r); }
      } else {
        hay = (r.code + " " + r.cat + " " + r.title + " " + r.req + " " + r.resp).toLowerCase();
        cho = D22.getChoseong(r.cat + " " + r.title + " " + r.req);
        if (hay.indexOf(ql) >= 0 || cho.indexOf(q) >= 0) {
          rest.push(r);
        }
      }
    }
    return exact.concat(rest);
  };

  D22.formatClock = function (elapsedSec) {
    var base = 14 * 3600 + 20 * 60 + Math.max(0, Math.floor(elapsedSec || 0));
    var h = Math.floor(base / 3600) % 24;
    var m = Math.floor((base % 3600) / 60);
    var s = base % 60;
    function p(v) { return (v < 10 ? "0" : "") + v; }
    return p(h) + ":" + p(m) + ":" + p(s);
  };

  D22.lastSpecRows = 0;

  D22.buildShapesSpec = function (commits) {
    var ids = Object.keys(commits || {}).map(Number).sort(function (a, b) { return a - b; });
    var rows = [], i, r, cm, promiseText, rowHeights, cells;
    for (i = 0; i < ids.length; i++) {
      r = D22.reqById(ids[i]);
      cm = commits[ids[i]];
      promiseText = D22.PRESETS[cm.preset] || D22.PRESETS[0];
      if (cm.note) { promiseText += " (" + cm.note + ")"; }
      rows.push({
        code: r.code,
        title: r.title,
        trans: (D22.STATUS_LABEL[cm.orig] || "충족") + " → 확약",
        promise: promiseText,
        ts: cm.ts || "14:20:00"
      });
    }
    D22.lastSpecRows = rows.length;
    var shown = rows.slice(0, 7);
    rowHeights = [46];
    cells = [[
      { s: "요구번호", f: "Malgun Gothic", z: 16, b: 1, c: "#FFFFFF", fill: "#0F172A", al: "c", va: "m", pad: [6, 8, 6, 8] },
      { s: "요구사항명", f: "Malgun Gothic", z: 16, b: 1, c: "#FFFFFF", fill: "#0F172A", al: "l", va: "m", pad: [6, 10, 6, 10] },
      { s: "상태 변경", f: "Malgun Gothic", z: 16, b: 1, c: "#FFFFFF", fill: "#0F172A", al: "c", va: "m", pad: [6, 8, 6, 8] },
      { s: "발표 중 확약 내용", f: "Malgun Gothic", z: 16, b: 1, c: "#FFFFFF", fill: "#0F172A", al: "l", va: "m", pad: [6, 10, 6, 10] },
      { s: "기록 시각", f: "Malgun Gothic", z: 16, b: 1, c: "#FFFFFF", fill: "#0F172A", al: "c", va: "m", pad: [6, 8, 6, 8] }
    ]];
    for (i = 0; i < shown.length; i++) {
      var bg = i % 2 === 0 ? "#FFFFFF" : "#F8FAFC";
      rowHeights.push(56);
      cells.push([
        { s: shown[i].code, f: "Malgun Gothic", z: 16, b: 1, c: "#1D4ED8", fill: bg, al: "c", va: "m", pad: [6, 8, 6, 8] },
        { s: shown[i].title, f: "Malgun Gothic", z: 16, b: 1, c: "#0F172A", fill: bg, al: "l", va: "m", pad: [6, 10, 6, 10] },
        { s: shown[i].trans, f: "Malgun Gothic", z: 15, b: 1, c: "#5B21B6", fill: "#EDE9FE", al: "c", va: "m", pad: [6, 8, 6, 8] },
        { s: shown[i].promise, f: "Malgun Gothic", z: 16, c: "#334155", fill: bg, al: "l", va: "m", pad: [6, 10, 6, 10] },
        { s: shown[i].ts, f: "Malgun Gothic", z: 15, c: "#475569", fill: bg, al: "c", va: "m", pad: [6, 8, 6, 8] }
      ]);
    }
    return {
      w: 1280, h: 720, bg: "#F8FAFC", name: "d22Commitments",
      items: [
        { t: "rect", x: 0, y: 0, w: 1280, h: 98, fill: "#0F172A" },
        { t: "text", x: 48, y: 18, w: 900, h: 44, s: "오늘 말로 약속한 것 " + rows.length + "건", f: "Malgun Gothic", z: 32, b: 1, c: "#FFFFFF", al: "l", wrap: false },
        { t: "text", x: 48, y: 64, w: 1184, h: 26, s: "청솔군청 통합 민원 콜센터 구축 사업 · 해온시스템 주식회사 · 발표일 2026. 12. 10. (RFP-2026-CS-047)", f: "Malgun Gothic", z: 16, c: "#CBD5E1", al: "l", wrap: false },
        { t: "table", x: 48, y: 120, cols: [120, 240, 174, 510, 140], rows: rowHeights, cells: cells },
        { t: "rect", x: 48, y: 618, w: 1184, h: 68, fill: "#EDE9FE", line: "#5B21B6", lw: 1.5, r: 6 },
        { t: "text", x: 68, y: 632, w: 1144, h: 42, s: "본 목록은 질의응답 중 제안사가 구두 확약한 사항이며, 기술 협상 및 계약 협의 시 검토·반영할 출발 문서로 제출합니다. (PM 정태훈 · PL 강서연)", f: "Malgun Gothic", z: 16, b: 1, c: "#0F172A", al: "l", va: "m" }
      ]
    };
  };

  D22.checkOverflow = function () {
    var de = document.documentElement;
    if (de.scrollWidth > 1280 || de.scrollHeight > 720) {
      return "doc:" + de.scrollWidth + "x" + de.scrollHeight;
    }
    var containers = document.querySelectorAll(".sheet, .end-wrap, .cover, .workspace"), c, el, r;
    for (c = 0; c < containers.length; c++) {
      el = containers[c];
      if (el.scrollHeight > el.clientHeight + 2 || el.scrollWidth > el.clientWidth + 2) {
        return "box:" + el.className + ":" + el.scrollHeight + "/" + el.clientHeight;
      }
      r = el.getBoundingClientRect();
      if (r.bottom > 721 || r.right > 1281) {
        return "rect:" + el.className + ":" + Math.round(r.bottom);
      }
    }
    var clips = document.querySelectorAll(".chk-clip"), i;
    for (i = 0; i < clips.length; i++) {
      el = clips[i];
      if (el.offsetParent !== null && el.scrollWidth > el.clientWidth + 2) {
        return "clip:" + (el.id || el.className);
      }
    }
    return "ok";
  };

  D22.smallTextCount = function () {
    var all = document.body.querySelectorAll("*"), i, el, cs, fs, txt, cnt = 0;
    for (i = 0; i < all.length; i++) {
      el = all[i];
      if (el.tagName === "SCRIPT" || el.tagName === "STYLE") { continue; }
      if (el.closest && el.closest(".ph-dock, .ph-hint, .ph-picker, .ph-edit-bar, .ph-pen, .top-meta, .gantt-tick, .flow-micro")) { continue; }
      if (el.tagName === "DIALOG" && !el.open) { continue; }
      if (el.closest && el.closest("dialog:not([open])")) { continue; }
      cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") { continue; }
      /* Only check elements with direct non-whitespace text nodes */
      txt = "";
      var k;
      for (k = 0; k < el.childNodes.length; k++) {
        if (el.childNodes[k].nodeType === 3) { txt += el.childNodes[k].nodeValue; }
      }
      if (!txt.trim()) { continue; }
      fs = parseFloat(cs.fontSize);
      if (fs < 17.9) { cnt++; }
    }
    return String(cnt);
  };

  D22.checkOverlap = function (selector) {
    var els = document.querySelectorAll(selector), rects = [], i, j, r, a, b, hits = 0;
    for (i = 0; i < els.length; i++) {
      r = els[i].getBoundingClientRect();
      if (r.width > 0 && r.height > 0) { rects.push(r); }
    }
    for (i = 0; i < rects.length; i++) {
      for (j = i + 1; j < rects.length; j++) {
        a = rects[i]; b = rects[j];
        if (a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1) {
          hits++;
        }
      }
    }
    return String(hits);
  };
}(window, document));
