/* Deck 084 shared data, storage, calculations, and verification helpers. */
(function (window, document) {
  "use strict";

  var NS = "d084.";
  var mem = {};

  function shGet(k, d) {
    try {
      var v = window.localStorage.getItem(NS + k);
      if (v !== null) { return JSON.parse(v); }
    } catch (e) { }
    return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : d;
  }

  function shSet(k, v) {
    mem[k] = v;
    try { window.localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) { }
  }

  function shDel(k) {
    delete mem[k];
    try { window.localStorage.removeItem(NS + k); } catch (e) { }
  }

  function fmtWon(n) {
    var sign = n < 0 ? "-" : "";
    var s = String(Math.abs(Math.round(n)));
    return sign + s.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + "원";
  }

  function fmtNum(n) {
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  var CASE = {
    court: "한빛지방법원 제14민사단독",
    room: "제3별관 204호 법정",
    no: "2025가단48102",
    name: "용역대금 청구의 소",
    hearingDate: "2025. 10. 16.",
    plaintiff: "주식회사 나루소프트 (대표이사 서정우)",
    plaintiffLawyer: "법무법인 청람 변호사 한도윤",
    defendant: "주식회사 들녘상회 (대표이사 강민석)",
    defendantLawyer: "변호사 최태영",
    app: "들녘장터",
    totalFee: 140000000,
    balance: 42000000,
    dailyRate: 0.002,
    dailyPenalty: 280000,
    penaltyCap: 21000000
  };

  /* Timeline geometry inside .tl-stage (1188 x 346, axis y=172):
     Upper 7 cards (odd: e01,e03,e05,e07,e09,e11,e13) top=2, centers x=77+k*166
     Lower 7 cards (even: e02,e04,e06,e08,e10,e12,e14) top=248, centers x=115+k*166 */
  var EXHIBITS = [
    {
      id: "e01", no: "갑1", fullNo: "갑 제1호증", date: "1.06", fullDate: "2025년 1월 6일",
      short: "용역계약서 체결", title: "앱 개발 용역계약서 (별첨 과업지시서 포함)",
      from: "원고 · 피고 쌍방 날인", to: "계약 원본",
      excerpt: "총 용역대금 1억 4,000만 원, 약정 완성기한 2025년 3월 31일. 제3조 5대 기능에 한하며, 제5조② 실제 서비스 제공 시 완성 의제, 제9조② 발주자 추가 요청 기간은 지체일수에서 제외한다.",
      pRole: "5대 과업·검수 의제(제5조)·지체 제외(제9조)의 기준 문서",
      dRole: "납품기한 3.31. 및 지체상금 0.2% 약정의 근거로 인용",
      orphan: false, slide: 10, row: "top", cx: 77
    },
    {
      id: "e02", no: "갑2", fullNo: "갑 제2호증", date: "1.09", fullDate: "2025년 1월 9일",
      short: "계약금 4,200만 입금", title: "계약금 4,200만 원 입금 확인증",
      from: "주식회사 들녘상회", to: "주식회사 나루소프트",
      excerpt: "계약 체결 3일 후인 2025년 1월 9일, 총 용역대금의 30%인 계약금 42,000,000원이 원고 법인 계좌로 정상 입금되었다.",
      pRole: "계약 착수 및 1차 대금(30%) 정상 지급 완료",
      dRole: "계약 체결에 따른 착수금 지급 (당사자 다툼 없음)",
      orphan: false, slide: 2, row: "bot", cx: 115
    },
    {
      id: "e03", no: "갑3", fullNo: "갑 제3호증", date: "2.14", fullDate: "2025년 2월 14일",
      short: "중간 검수 회의록", title: "중간 산출물(UI·결제) 검수 회의록",
      from: "원고 개발팀 · 피고 사업팀", to: "양사 확인 서명",
      excerpt: "5대 과업 중 회원가입·상품목록·장바구니 및 결제 연동 3개 핵심 모듈의 중간 시연을 마치고 1차 통과를 확인하였다.",
      pRole: "일정에 맞춘 정상 개발 및 핵심 3종 1차 통과",
      dRole: "개발 도중 실시한 중간 진도 점검 회의",
      orphan: false, slide: 4, row: "top", cx: 243
    },
    {
      id: "e04", no: "갑4", fullNo: "갑 제4호증", date: "2.20", fullDate: "2025년 2월 20일",
      short: "중도금 5,600만 입금", title: "중도금 5,600만 원 입금 확인증",
      from: "주식회사 들녘상회", to: "주식회사 나루소프트",
      excerpt: "중간 검수 통과 후 2025년 2월 20일, 총 용역대금의 40%인 중도금 56,000,000원(누적 70%)이 정상 지급되었다.",
      pRole: "중간 검수 확인에 따른 2차 대금(누적 70%) 지급",
      dRole: "중도금 지급 완료 (당사자 다툼 없음)",
      orphan: false, slide: 2, row: "bot", cx: 281
    },
    {
      id: "e05", no: "갑5", fullNo: "갑 제5호증", date: "3.24", fullDate: "2025년 3월 24일",
      short: "최종본 v1.0 인도", title: "최종 빌드(v1.0.0) 인도 및 검수 요청 공문",
      from: "주식회사 나루소프트 대표이사 서정우", to: "주식회사 들녘상회",
      excerpt: "약정 완성기한(3.31.) 7일 전인 2025년 3월 24일, 5대 기능 전체가 구현된 최종 설치본(v1.0.0)과 검수 점검표를 인도하고 검수를 요청하였다.",
      pRole: "약정 기한 7일 전 최종 산출물 인도 및 공식 검수 요청",
      dRole: "피고는 '미완성 시험판 제출에 불과하다'고 주장",
      orphan: false, slide: 4, row: "top", cx: 409
    },
    {
      id: "e06", no: "갑6", fullNo: "갑 제6호증", date: "3.28", fullDate: "2025년 3월 28일",
      short: "검수 확인 메일", title: "검수 확인 전자우편 원본 (피고 사업총괄이사 발신)",
      from: "박지훈 이사 (참조: 강민석 대표이사)", to: "서정우 대표이사",
      excerpt: "\"3월 24일 인도하신 최종 빌드(v1.0.0)에 대하여 과업지시서상 5대 기능 전 항목 검수를 마쳤습니다. 다음 주 초 앱 장터 등록 및 정식 배포를 진행하겠습니다. 잔금 지급은 계약서 제6조에 따라 진행하겠습니다.\"",
      pRole: "5대 과업 검수 통과 및 배포 승인 — 계약상 완성일(3.28.)",
      dRole: "설명 불가: 5월 20일 완성이라면 왜 3월 28일에 검수 완료·배포 승인 메일을 보냈는가?",
      orphan: true, slide: 6, row: "bot", cx: 447
    },
    {
      id: "e07", no: "갑7", fullNo: "갑 제7호증", date: "3.31", fullDate: "2025년 3월 31일",
      short: "운영 서버 인계서", title: "운영 서버 계정 이관 및 관리자 매뉴얼 인도서",
      from: "주식회사 나루소프트", to: "주식회사 들녘상회",
      excerpt: "약정 기한 당일인 2025년 3월 31일, 운영 서버 최고관리자 권한·소스코드 저장소·운영 매뉴얼 일체를 피고에게 인계하고 서명 확인을 받았다.",
      pRole: "약정 기한 당일 운영권·소스코드 최종 인계 완료",
      dRole: "피고는 '시험 서버 계정 전달일 뿐'이라고 축소 주장",
      orphan: false, slide: 4, row: "top", cx: 575
    },
    {
      id: "e08", no: "갑8", fullNo: "갑 제8호증", date: "4.02", fullDate: "2025년 4월 2일",
      short: "앱 장터 등록", title: "앱 장터 등록 및 일반 공개 화면 (v1.0.0)",
      from: "주식회사 들녘상회 공식 계정", to: "대한민국 전체 일반 이용자",
      excerpt: "2025년 4월 2일 09:40 심사 승인, 10:15 일반 공개. 비공개 시험판이 아닌 정식 무료 앱(유상 결제 활성)으로 출시되어 4월 누적 2,180건 내려받기·평점 4.7·결제 오류 중단 0건을 기록하였다.",
      pRole: "계약 제5조② 실제 서비스 개시 — 완성 의제 요건 충족",
      dRole: "설명 불가: 앱이 미완성이었다면 왜 4월 2일에 피고 계정으로 일반 소비자에게 정식 출시했는가?",
      orphan: true, slide: 7, row: "bot", cx: 613
    },
    {
      id: "e09", no: "갑9", fullNo: "갑 제9호증", date: "4.10", fullDate: "2025년 4월 10일",
      short: "잔금 지급 요청서", title: "잔금 4,200만 원 지급 요청서 (세금계산서 첨부)",
      from: "주식회사 나루소프트", to: "주식회사 들녘상회",
      excerpt: "계약서 제6조(검수 완료 다음 달 10일)에 따라 2025년 4월 10일 잔금 42,000,000원 지급을 공식 요청하였다.",
      pRole: "계약 제6조상 잔금 지급기일 도래 및 적법 청구",
      dRole: "피고는 '완성 전 청구이므로 지급을 보류했다'고 주장",
      orphan: false, slide: 4, row: "top", cx: 741
    },
    {
      id: "e10", no: "갑10", fullNo: "갑 제10호증", date: "4.11~", fullDate: "2025년 4월 11일~5월 16일",
      short: "사후 요청 11건", title: "4월 10일 뒤 피고의 추가·수정 요청 11건 일괄",
      from: "주식회사 들녘상회 사업팀", to: "주식회사 나루소프트",
      excerpt: "잔금 지급기일 다음 날(4.11.)부터 5월 16일까지 제기된 11건의 요청: 선물하기·정기구독·실시간 위치지도·영상 후기 등 과업 외 추가 9건, 단순 문구 수정 2건, 핵심 기능 하자 0건.",
      pRole: "잔금 기일 경과 후 제기된 과업 외 추가 9건·단순 수정 2건(하자 0건)",
      dRole: "피고는 이를 '미완성 앱의 하자 보수 지시'라고 주장",
      orphan: false, slide: 9, row: "bot", cx: 779
    },
    {
      id: "e11", no: "갑11", fullNo: "갑 제11호증", date: "5.02", fullDate: "2025년 5월 2일",
      short: "4월 매출 정산서", title: "2025년 4월분 모바일 앱 매출 정산서 (피고 내부본)",
      from: "주식회사 들녘상회 정산팀", to: "내부 회계 보고",
      excerpt: "정산 기간 2025. 4. 2.~4. 30. 들녘장터 v1.0.0 모바일 앱 단일 채널에서 1~4주차 유상 주문 합계 1,420건, 매출 합계 68,400,000원이 정상 결제·정산되었다.",
      pRole: "4월 한 달간 유상 주문 1,420건·매출 6,840만 원 발생 입증",
      dRole: "설명 불가: 5월 20일에야 완성된 앱이 어떻게 4월에 1,420건, 6,840만 원을 판매하였는가?",
      orphan: true, slide: 8, row: "top", cx: 907
    },
    {
      id: "e12", no: "갑12", fullNo: "갑 제12호증", date: "5.20", fullDate: "2025년 5월 20일",
      short: "v1.2.0 추가 완료", title: "추가 기능 반영판(v1.2.0) 업데이트 배포 완료 통보",
      from: "주식회사 나루소프트", to: "주식회사 들녘상회",
      excerpt: "원고가 사후 요청 11건을 반영한 업데이트판(v1.2.0)을 2025년 5월 20일 앱 장터에 배포 완료하고 잔금 지급을 거듭 요청하였다.",
      pRole: "4월 10일 뒤 추가 요청 11건을 신의칙상 무상 지원 완료한 날",
      dRole: "피고는 이날을 본래 앱의 최초 완성일(50일 지체)로 지목",
      orphan: false, slide: 4, row: "bot", cx: 945
    },
    {
      id: "e13", no: "갑13", fullNo: "갑 제13호증", date: "5.27", fullDate: "2025년 5월 27일",
      short: "피고 공제 내용증명", title: "피고의 지체상금 1,400만 원 공제 통보 내용증명",
      from: "주식회사 들녘상회", to: "주식회사 나루소프트",
      excerpt: "피고는 5월 20일 완성을 전제로 50일 지체상금 14,000,000원을 상계하고 28,000,000원만 지급하겠다고 처음 통보하였다.",
      pRole: "추가 기능까지 모두 수령한 뒤 사후적으로 완성일을 번복한 통지",
      dRole: "50일 지체상금 상계 및 2,800만 원 변제 의사 표시",
      orphan: false, slide: 12, row: "top", cx: 1073
    },
    {
      id: "e14", no: "갑14", fullNo: "갑 제14호증", date: "6.05", fullDate: "2025년 6월 5일",
      short: "원고 반박 최고서", title: "원고의 반박 및 잔금 전액 이행 최고 내용증명",
      from: "법무법인 청람 (원고 대리인)", to: "주식회사 들녘상회",
      excerpt: "3월 28일 검수 메일·4월 2일 배포·4월 매출 정산서를 근거로 공제 거절 및 잔금 42,000,000원 전액과 지연손해금 지급을 최고하였다.",
      pRole: "3.28. 완성 근거 제시 및 소 제기 전 최종 이행 최고",
      dRole: "원고의 일방적 주장으로 다툼",
      orphan: false, slide: 13, row: "bot", cx: 1111
    }
  ];

  var REQUESTS = [
    { id: "R01", date: "4.11", type: "add", label: "추가", text: "선물하기(타인 배송지 입력) 신설", scope: "과업지시서 주문 항목에 없음 (신규 기능)", clause: "제3조 과업 외 추가 · 제9조② 지체 제외" },
    { id: "R02", date: "4.14", type: "edit", label: "단순 수정", text: "첫 화면 홍보 배너 문구·크기 변경", scope: "운영 중 마케팅 문구 변경", clause: "제5조③ 검수 후 단순 문구 수정(완성일 무관)" },
    { id: "R03", date: "4.17", type: "add", label: "추가", text: "매주 자동 결제 정기구독 모듈 추가", scope: "과업지시서는 일회성 단건 결제만 명시", clause: "제3조 과업 외 추가 · 제9조② 지체 제외" },
    { id: "R04", date: "4.21", type: "add", label: "추가", text: "외부 택배사 실시간 위치 지도 연동", scope: "과업지시서는 송장번호 텍스트 조회만 명시", clause: "제3조 과업 외 추가 · 제9조② 지체 제외" },
    { id: "R05", date: "4.24", type: "add", label: "추가", text: "생산자 짧은 영상 후기 탭 신설", scope: "과업지시서는 글·사진 후기만 명시", clause: "제3조 과업 외 추가 · 제9조② 지체 제외" },
    { id: "R06", date: "4.28", type: "add", label: "추가", text: "VIP 등급별 자동 쿠폰 발급 추가", scope: "과업지시서는 단일 정액 할인쿠폰만 명시", clause: "제3조 과업 외 추가 · 제9조② 지체 제외" },
    { id: "R07", date: "5.01", type: "edit", label: "단순 수정", text: "주문 확인 안내 문구 오탈자 2곳", scope: "기능 작동과 무관한 단순 문구 수정", clause: "제5조③ 검수 후 단순 문구 수정(완성일 무관)" },
    { id: "R08", date: "5.05", type: "add", label: "추가", text: "법인 대량 주문 세금계산서 자동 발행", scope: "과업지시서는 개인 소비자 거래만 명시", clause: "제3조 과업 외 추가 · 제9조② 지체 제외" },
    { id: "R09", date: "5.08", type: "add", label: "추가", text: "판매자 정산표 엑셀 일괄 내려받기", scope: "과업지시서는 관리자 화면 조회만 명시", clause: "제3조 과업 외 추가 · 제9조② 지체 제외" },
    { id: "R10", date: "5.12", type: "add", label: "추가", text: "친구 초대 추천인 포인트 적립 신설", scope: "과업지시서에 포인트 적립 제도 없음", clause: "제3조 과업 외 추가 · 제9조② 지체 제외" },
    { id: "R11", date: "5.16", type: "add", label: "추가", text: "야간 공동구매 예약 알림 발송 추가", scope: "과업지시서는 일반 주문 알림만 명시", clause: "제3조 과업 외 추가 · 제9조② 지체 제외" }
  ];

  var SALES = [
    { week: "1주차", period: "4.02. ~ 4.08.", orders: 285, amount: 13680000 },
    { week: "2주차", period: "4.09. ~ 4.15.", orders: 342, amount: 16416000 },
    { week: "3주차", period: "4.16. ~ 4.22.", orders: 388, amount: 18764000 },
    { week: "4주차", period: "4.23. ~ 4.30.", orders: 405, amount: 19540000 }
  ];

  var CLAUSES = {
    art5: {
      id: "art5",
      label: "제5조 (검수 및 완성)",
      paragraphs: [
        "① 을(원고)이 최종 산출물을 인도하고 검수를 요청하면, 갑(피고)은 인도일로부터 7영업일 이내에 서면 또는 전자우편으로 검수 결과를 통지한다.",
        "② 갑이 검수 통과를 통지하거나, 통지 전이라도 산출물을 앱 장터 배포·유상 거래 등 실제 서비스에 제공한 때에는 그 시점에 검수가 완료되고 용역이 완성된 것으로 본다.",
        "③ 검수 완료 후 발생하는 단순 문구 수정이나 추가 기능 요청은 완성일에 영향을 미치지 아니한다."
      ],
      lens: "산출물을 앱 장터 배포·유상 거래 등 실제 서비스에 제공한 때에는 그 시점에 검수가 완료되고 용역이 완성된 것으로 본다.",
      apply: [
        "갑 제6호증: 3월 28일 피고 이사의 전자우편으로 제5조① 검수 통과 통지 완료.",
        "갑 제8·11호증: 4월 2일 일반 공개 및 4월 매출 6,840만 원으로 제5조② 완성 의제 충족.",
        "갑 제10호증: 4월 11일 이후 요청 11건은 제5조③에 따라 완성일을 뒤로 미루지 못함."
      ]
    },
    art9: {
      id: "art9",
      label: "제9조 (지체상금)",
      paragraphs: [
        "① 을의 귀책사유로 약정 완성기한(2025년 3월 31일)을 넘겨 용역을 완성한 경우, 을은 지체일수 1일마다 총 용역대금(1억 4,000만 원)의 1,000분의 2(0.2%, 1일 280,000원)를 지체상금으로 부담한다. 다만 상한은 총 용역대금의 15%(21,000,000원)로 한다.",
        "② 갑의 추가 기능 요청, 과업 외 변경 지시, 검수 통지 지연 등 갑의 사유로 소요된 기간은 지체일수에 산입하지 아니한다."
      ],
      lens: "갑의 추가 기능 요청, 과업 외 변경 지시, 검수 통지 지연 등 갑의 사유로 소요된 기간은 지체일수에 산입하지 아니한다.",
      apply: [
        "완성일은 3월 28일로 약정 기한(3월 31일)보다 3일 빨라 지체일수 자체가 0일임.",
        "설령 4~5월 작업 기간을 보더라도 11건 중 9건이 과업 외 추가 요청(갑 제10호증)임.",
        "제9조②에 따라 피고의 추가 요청 기간은 모두 공제되므로 지체상금은 0원임."
      ]
    },
    art10: {
      id: "art10",
      label: "제10조 (지연손해금, 지어낸 약정 예시)",
      paragraphs: [
        "① 갑은 제6조에 따라 검수 완료일이 속한 달의 다음 달 10일까지 잔금 42,000,000원을 지급한다.",
        "② 갑이 지급기일까지 대금을 지급하지 아니한 때에는 지급기일 다음 날부터 다 갚는 날까지 연 6%의 약정 지연손해금을 가산하여 지급한다.",
        "③ 본 변론 예시에서는 소장 부본 송달 다음 날(2025. 7. 11.)부터 변론기일(2025. 10. 16.)까지의 구간에 가산 예시 이율 연 12%를 함께 비교한다(실제 법정 이율은 별도 확인 대상)."
      ],
      lens: "지급기일(2025. 4. 10.) 다음 날인 2025년 4월 11일부터 변론기일(2025. 10. 16.)까지 총 189일의 지연손해금이 발생한다.",
      apply: [
        "3.28. 완성 기준 지급기일은 2025년 4월 10일, 지연 기산일은 2025년 4월 11일임.",
        "구간 1(4.11.~7.10., 91일 연 6%) 628,273원 + 구간 2(7.11.~10.16., 98일 예시 12%) 1,353,205원.",
        "변론기일 기준 지연손해금 1,981,478원 합산 총액 43,981,478원(12장 상세 산출)."
      ]
    }
  };

  function calc(delayDays, rateMode) {
    var d = Math.max(0, Math.min(50, Math.round(Number(delayDays) || 0)));
    var mode = rateMode === "flat6" ? "flat6" : "split";
    var pPrin = CASE.balance;
    var pD1 = 91, pD2 = 98;
    var pInt1, pInt2, pInt;
    if (mode === "split") {
      pInt1 = Math.floor(pPrin * 0.06 * pD1 / 365);
      pInt2 = Math.floor(pPrin * 0.12 * pD2 / 365);
      pInt = pInt1 + pInt2;
    } else {
      pInt = Math.floor(pPrin * 0.06 * (pD1 + pD2) / 365);
      pInt1 = Math.floor(pPrin * 0.06 * pD1 / 365);
      pInt2 = pInt - pInt1;
    }
    var pTotal = pPrin + pInt;

    var dPenalty = Math.min(CASE.dailyPenalty * d, CASE.penaltyCap);
    var dPrin = pPrin - dPenalty;
    var dD1 = d === 0 ? 91 : (d <= 30 ? 61 : 30);
    var dD2 = 98;
    var dDue = d === 0 ? "4.11.~7.10." : (d <= 30 ? "5.11.~7.10." : "6.11.~7.10.");
    var dInt1, dInt2, dInt;
    if (mode === "split") {
      dInt1 = Math.floor(dPrin * 0.06 * dD1 / 365);
      dInt2 = Math.floor(dPrin * 0.12 * dD2 / 365);
      dInt = dInt1 + dInt2;
    } else {
      dInt = Math.floor(dPrin * 0.06 * (dD1 + dD2) / 365);
      dInt1 = Math.floor(dPrin * 0.06 * dD1 / 365);
      dInt2 = dInt - dInt1;
    }
    var dTotal = dPrin + dInt;

    return {
      days: d,
      rateMode: mode,
      p: { prin: pPrin, penalty: 0, d1: pD1, d2: pD2, int1: pInt1, int2: pInt2, intSum: pInt, total: pTotal },
      d: { prin: dPrin, penalty: dPenalty, d1: dD1, d2: dD2, dueLabel: dDue, int1: dInt1, int2: dInt2, intSum: dInt, total: dTotal },
      diff: { prin: pPrin - dPrin, intSum: pInt - dInt, total: pTotal - dTotal }
    };
  }

  function findEx(id) {
    for (var i = 0; i < EXHIBITS.length; i++) {
      if (EXHIBITS[i].id === id) { return EXHIBITS[i]; }
    }
    return null;
  }

  function showToast(msg) {
    var el = document.getElementById("d84-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "d84-toast";
      el.className = "d84-toast ph-noedit";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("is-on");
    if (!window.PH || !PH.still()) {
      if (window.PH && PH.wait) {
        PH.wait(2600, function () { el.classList.remove("is-on"); });
      }
    }
  }

  function gotoSlide(n) {
    var num = Number(n);
    if (!num || num < 1 || num > 13) { return false; }
    if (window.pptHtml && window.pptHtml.gotoSlide) {
      if (window.pptHtml.host === "native") {
        showToast(num + "장으로 이동하려면 Esc 를 누른 뒤 방향키로 넘기세요.");
        return false;
      }
      window.pptHtml.gotoSlide(num);
      return true;
    }
    showToast(num + "장 이동 요청 (쇼에서 해당 장으로 건너뜁니다)");
    return false;
  }

  function overflow() {
    var de = document.documentElement;
    if (de.scrollWidth <= 1280 && de.scrollHeight <= 720) { return "ok"; }
    return "over:" + de.scrollWidth + "x" + de.scrollHeight;
  }

  var SMALL_ALLOW = { "spine-no": 1, "page-no": 1, "stamp-meta": 1 };
  var SKIP_ZONE = ".ph-dock, .ph-editbar, .ph-picker, .ph-hint, .ph-shade, .ph-pen, dialog:not([open])";

  function isAllowedSmall(el) {
    var cur = el;
    while (cur && cur !== document.body) {
      if (cur.classList) {
        for (var k in SMALL_ALLOW) {
          if (Object.prototype.hasOwnProperty.call(SMALL_ALLOW, k) && cur.classList.contains(k)) { return true; }
        }
      }
      cur = cur.parentNode;
    }
    return false;
  }

  function smallTextCount() {
    var all = document.body.querySelectorAll("*");
    var cnt = 0;
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      var tag = el.tagName;
      if (tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT" || tag === "SVG" || tag === "PATH" || tag === "CIRCLE" || tag === "LINE" || tag === "RECT" || tag === "POLYGON" || tag === "G" || tag === "DEFS") { continue; }
      if (el.closest && el.closest(SKIP_ZONE)) { continue; }
      if (isAllowedSmall(el)) { continue; }
      var hasDirect = false;
      for (var c = el.firstChild; c; c = c.nextSibling) {
        if (c.nodeType === 3 && /\S/.test(c.nodeValue)) { hasDirect = true; break; }
      }
      if (!hasDirect) { continue; }
      var cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") { continue; }
      var r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) { continue; }
      var fs = parseFloat(cs.fontSize);
      if (fs < 17.9) { cnt++; }
    }
    return cnt;
  }

  function overlaps(sel) {
    var els = document.querySelectorAll(sel);
    var rects = [];
    for (var i = 0; i < els.length; i++) {
      var r = els[i].getBoundingClientRect();
      if (r.width > 0 && r.height > 0) { rects.push(r); }
    }
    var n = 0;
    for (var a = 0; a < rects.length; a++) {
      for (var b = a + 1; b < rects.length; b++) {
        var r1 = rects[a], r2 = rects[b];
        if (r1.left < r2.right - 1 && r1.right > r2.left + 1 && r1.top < r2.bottom - 1 && r1.bottom > r2.top + 1) {
          n++;
        }
      }
    }
    return n;
  }

  function renderSpine(pageNum) {
    var s = document.createElement("aside");
    s.className = "spine ph-noedit";
    var numStr = (pageNum < 10 ? "0" : "") + pageNum;
    s.innerHTML =
      '<div class="hole hole-top"></div>' +
      '<div class="spine-no">' + CASE.no + '</div>' +
      '<div class="hole hole-bot"></div>' +
      '<div class="page-no">' + numStr + '/13</div>';
    document.body.insertBefore(s, document.body.firstChild);
  }

  window.D84 = {
    CASE: CASE,
    EXHIBITS: EXHIBITS,
    REQUESTS: REQUESTS,
    SALES: SALES,
    CLAUSES: CLAUSES,
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    fmtWon: fmtWon,
    fmtNum: fmtNum,
    calc: calc,
    findEx: findEx,
    goto: gotoSlide,
    toast: showToast,
    overflow: overflow,
    smallTextCount: smallTextCount,
    overlaps: overlaps,
    renderSpine: renderSpine,
    probe: function () { return ""; },
    zero: function () { }
  };
}(window, document));
