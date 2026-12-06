/* Deck 061 shared data, state, SVG avatars, and room engine */
(function (window, document) {
  "use strict";

  var DATA = {
    company: "산들곳간",
    cohort: 21,
    dateLabel: "2026년 12월 7일 월요일",
    channels: [
      { n: 1, label: "1 표지 · Top 5" },
      { n: 2, label: "2 손 들기 규칙" },
      { n: 3, label: "#09시-첫출근" },
      { n: 4, label: "#11시-오전회의" },
      { n: 5, label: "#14시-결재품의" },
      { n: 6, label: "#17시-퇴근일정" },
      { n: 7, label: "7 5층 자리표" },
      { n: 8, label: "8 첫 주 · 결산" }
    ],
    hires: [
      { id: "h1", name: "강민서", team: "상품MD팀", welcome: "민서 님, 오늘은 11시 방의 'SKU'와 '발주 D-1'만 익히셔도 든든합니다." },
      { id: "h2", name: "노태훈", team: "물류운영팀", welcome: "태훈 님, 새벽 배송 용어는 11시 방 정현석 과장님께 편히 물으시면 됩니다." },
      { id: "h3", name: "배지은", team: "거래처영업팀", welcome: "지은 님, 첫 주에는 거래처 이름보다 '한눈에' 품의 올리는 길부터 눈에 익혀요." },
      { id: "h4", name: "신준혁", team: "재무회계팀", welcome: "준혁 님, 오후 2시 방에서 적격증빙과 월말 마감 기준을 함께 짚어 보겠습니다." },
      { id: "h5", name: "오하늘", team: "품질위생팀", welcome: "하늘 님, 냉장 온도 관리와 결품 대응 흐름을 11시 방에서 먼저 만나 보세요." },
      { id: "h6", name: "임채린", team: "IT운영팀", welcome: "채린 님, 사번과 SSO 세팅은 창가 B구역 장혜림 선임님이 바로 도와드립니다." },
      { id: "h7", name: "조태영", team: "고객지원팀", welcome: "태영 님, 배송 문의가 올 때 누구에게 연결할지 7장 자리표에서 한눈에 확인해요." }
    ],
    people: [
      { id: "p1", name: "서연주", role: "인사팀 매니저", team: "인사팀", seat: "5층 A구역 1번", ext: "401", x: 24, y: 48, w: 130, h: 78, color: "#146C53", hair: "bob", help: "임시출입증, 반차·연차, 온보딩 버디 배정이 궁금할 때" },
      { id: "p2", name: "권석호", role: "총무팀 대리", team: "총무팀", seat: "5층 A구역 2번", ext: "402", x: 168, y: 48, w: 130, h: 78, color: "#2B6CB0", hair: "short", help: "공용사물함 비밀번호, 법인카드 수령·정산, 비품 신청할 때" },
      { id: "p3", name: "장혜림", role: "IT운영팀 선임", team: "IT운영팀", seat: "5층 B구역 1번", ext: "403", x: 364, y: 88, w: 200, h: 84, color: "#6B46C1", hair: "long", help: "사번·SSO 로그인, 곳간톡 채널, 노트북·VPN 설정이 막힐 때" },
      { id: "p4", name: "박현우", role: "상품MD팀 팀장", team: "상품MD팀", seat: "5층 C구역 1번", ext: "404", x: 36, y: 294, w: 140, h: 78, color: "#B45309", hair: "part", help: "SKU 품목 코드, 발주 마감 D-1, 수요일 샘플 품평을 물을 때" },
      { id: "p5", name: "정현석", role: "물류운영팀 과장", team: "물류운영팀", seat: "5층 D구역 1번", ext: "405", x: 414, y: 294, w: 168, h: 78, color: "#0F766E", hair: "crop", help: "콜드체인 냉장 기준, 결품 발생 시 대체 입고 절차를 물을 때" },
      { id: "p6", name: "한미정", role: "재무회계팀 과장", team: "재무회계팀", seat: "5층 A구역 3번", ext: "406", x: 24, y: 140, w: 130, h: 78, color: "#9B2C2C", hair: "bun", help: "기안·품의 작성, 전결 라인, 적격증빙과 월말 마감 확인할 때" },
      { id: "p7", name: "최도윤", role: "경영기획팀 대리", team: "경영기획팀", seat: "5층 C구역 2번", ext: "407", x: 198, y: 294, w: 140, h: 78, color: "#374151", hair: "wave", help: "데일리 랩업 양식, 격주 금요일 주간 타운홀 일정이 궁금할 때" },
      { id: "p8", name: "윤미경", role: "피플케어 담당", team: "피플케어", seat: "5층 A구역 4번", ext: "408", x: 168, y: 140, w: 130, h: 78, color: "#1D4ED8", hair: "mid", help: "유연근무 출퇴근 기록, 코어타임 예외 신청, 복리후생 물을 때" }
    ],
    fallbackPeople: ["p3", "p4", "p6"],
    terms: [
      { id: "t01", room: "r09", slide: 3, hour: "09시 방", term: "임시출입증", person: "p1", prior: 5, def: "1층 안내데스크에서 받는 1주일용 출입 카드입니다. 정식 사원증은 금요일 오후에 나옵니다.", tool: "1층 데스크 · 한눈에", steps: ["1. 1층에서 신분증을 보여 주고 받습니다.", "2. 분실 시 인사팀 서연주 매니저에게 바로 알립니다."] },
      { id: "t02", room: "r09", slide: 3, hour: "09시 방", term: "공용사물함", person: "p2", prior: 3, def: "5층 입구 왼편 개인 보관함입니다. 외투나 노트북 가방을 넣어 둘 수 있습니다.", tool: "총무팀 쪽지", steps: ["1. 배정된 번호를 곳간톡 쪽지로 확인합니다.", "2. 첫날 안에 본인 비밀번호로 바꿉니다."] },
      { id: "t03", room: "r09", slide: 3, hour: "09시 방", term: "사번·SSO", person: "p3", prior: 14, def: "한 번 로그인으로 곳간톡·한눈에·곳간ERP를 모두 여는 통합 계정입니다. 사번은 26으로 시작합니다.", tool: "한눈에 · 헬프창구", steps: ["1. 받은 임시 비밀번호로 한눈에에 첫 로그인합니다.", "2. 잠기면 곳간톡 #IT-요청에 사번을 남깁니다."] },
      { id: "t04", room: "r09", slide: 3, hour: "09시 방", term: "스레드", person: "p3", prior: 7, def: "단체 방이 어지러워지지 않게 원래 메시지 아래로 달아 잇는 답글 묶음입니다.", tool: "곳간톡", steps: ["1. 답할 말풍선에 마우스를 올려 '답글 달기'를 누릅니다.", "2. 확인만 할 때는 이모지 표시로 대신합니다."] },
      { id: "t05", room: "r09", slide: 3, hour: "09시 방", term: "VPN", person: "p3", prior: 6, def: "외근이나 재택에서 사내 전산에 안전하게 붙는 암호 통로입니다. 사무실 안에서는 켤 필요 없습니다.", tool: "헬프창구 · 보안앱", steps: ["1. 외근 전날 헬프창구에서 사용 신청을 올립니다.", "2. 외부망 접속 때만 보안앱 스위치를 켭니다."] },
      { id: "t06", room: "r11", slide: 4, hour: "11시 방", term: "SKU", person: "p4", prior: 12, def: "상품 하나하나를 구분하는 품목 코드입니다. 같은 양파라도 1kg 망과 10kg 상자는 다른 SKU입니다.", tool: "곳간ERP", steps: ["1. 곳간ERP 상단 '품목조회'에서 한글 이름으로 찾습니다.", "2. 발주·문의 때는 반드시 SKU 번호를 함께 적습니다."] },
      { id: "t07", room: "r11", slide: 4, hour: "11시 방", term: "콜드체인", person: "p5", prior: 4, def: "산지 출하부터 새벽 배송까지 0~5℃ 냉장 온도를 끊지 않고 잇는 유통 과정입니다.", tool: "곳간ERP · 온도판", steps: ["1. 입고 검수표에서 차량 도착 온도를 확인합니다.", "2. 기준을 벗어나면 물류운영팀에 즉시 공유합니다."] },
      { id: "t08", room: "r11", slide: 4, hour: "11시 방", term: "발주 D-1", person: "p4", prior: 10, def: "내일 새벽에 나갈 식자재 주문을 전날 오후 3시까지 확정하는 마감 기준입니다.", tool: "곳간ERP", steps: ["1. 오후 2시 30분까지 변경 수량을 입력합니다.", "2. 3시 이후 긴급 건은 상품MD팀에 전화로 알립니다."] },
      { id: "t09", room: "r11", slide: 4, hour: "11시 방", term: "결품", person: "p5", prior: 8, def: "날씨나 산지 사정으로 주문받은 품목이 창고에 모자란 상태입니다. 대체 품목을 바로 안내합니다.", tool: "곳간톡 · 곳간ERP", steps: ["1. 물류방에 결품 알림이 뜨면 대체 품목표를 확인합니다.", "2. 담당 거래처에 오후 4시 전 안내 문자를 보냅니다."] },
      { id: "t10", room: "r11", slide: 4, hour: "11시 방", term: "샘플 품평", person: "p4", prior: 2, def: "새 거래처 식자재를 매주 수요일 오후 3시 라운지에서 맛보고 납품 여부를 정하는 자리입니다.", tool: "라운지 · 한눈에", steps: ["1. 수요일 오전 공지 스레드에 참석을 누릅니다.", "2. 시식 뒤 한눈에 평가표에 한 줄 의견을 남깁니다."] },
      { id: "t11", room: "r14", slide: 5, hour: "14시 방", term: "기안·품의", person: "p6", prior: 11, def: "돈을 쓰거나 계약을 맺기 전에 이유와 금액을 적어 결재를 받는 사내 서류입니다.", tool: "한눈에 (전자결재)", steps: ["1. '한눈에 → 전자결재 → 품의서' 양식을 엽니다.", "2. 견적서를 붙이고 부서 팀장을 결재선에 넣습니다."] },
      { id: "t12", room: "r14", slide: 5, hour: "14시 방", term: "전결 라인", person: "p6", prior: 9, def: "금액에 따라 어디까지 결재를 올리는지 정한 기준입니다. 30만 원 이하는 팀장 전결입니다.", tool: "한눈에 (전결표)", steps: ["1. 30만 원 이하는 팀장까지, 초과는 본부장까지 올립니다.", "2. 헷갈리면 재무회계팀 한미정 과장님께 확인합니다."] },
      { id: "t13", room: "r14", slide: 5, hour: "14시 방", term: "적격증빙", person: "p6", prior: 8, def: "회계 처리에 인정되는 세금계산서·법인카드 전표·현금영수증입니다. 간이영수증은 3만 원까지입니다.", tool: "한눈에 (비용정산)", steps: ["1. 거래처 결제 시 사업자 지출증빙 번호를 부릅니다.", "2. 영수증 사진은 날짜와 금액이 잘 보이게 올립니다."] },
      { id: "t14", room: "r14", slide: 5, hour: "14시 방", term: "월말 마감", person: "p6", prior: 5, def: "매달 25일까지 그달 거래처 정산과 비용 전표를 모두 올려 장부를 닫는 날입니다.", tool: "한눈에 · 곳간ERP", steps: ["1. 매달 24일 오후까지 내 비용 전표를 제출합니다.", "2. 25일 이후 누락 건은 재무팀에 사유를 알립니다."] },
      { id: "t15", room: "r14", slide: 5, hour: "14시 방", term: "법인카드 정산", person: "p2", prior: 6, def: "외근·식대 등 법인카드로 결제한 내역을 '한눈에'에서 용도만 붙여 제출하는 절차입니다.", tool: "한눈에 (카드내역)", steps: ["1. 사용 다음 날 자동 연동된 결제 줄을 선택합니다.", "2. 참석자와 용도를 한 줄 적어 '제출'을 누릅니다."] },
      { id: "t16", room: "r17", slide: 6, hour: "17시 방", term: "반차·반반차", person: "p1", prior: 4, def: "하루 연차를 4시간(반차) 또는 2시간(반반차)으로 나눠 쓰는 휴가입니다. 첫 달 만근 시 1개 생깁니다.", tool: "한눈에 (근태)", steps: ["1. '한눈에 → 휴가 신청'에서 날짜와 시간대를 고릅니다.", "2. 사용 전날까지 팀장 승인을 받습니다."] },
      { id: "t17", room: "r17", slide: 6, hour: "17시 방", term: "데일리 랩업", person: "p7", prior: 7, def: "퇴근 15분 전 팀 방에 '오늘 끝낸 일 1줄·내일 할 일 1줄'을 짧게 남기는 습관입니다.", tool: "곳간톡 (팀 방)", steps: ["1. 오후 5시 45분쯤 팀 방 공지 스레드에 2줄 적습니다.", "2. 막힌 일이 있으면 도움 요청 표시를 붙입니다."] },
      { id: "t18", room: "r17", slide: 6, hour: "17시 방", term: "코어타임", person: "p8", prior: 6, def: "8시~10시 사이 자유롭게 출근하되 오전 10시~오후 4시에는 모두가 함께 일하는 집중 시간입니다.", tool: "한눈에 (출퇴근)", steps: ["1. 출근 시 '한눈에' 상단 출근 단추를 누릅니다.", "2. 10시 이후 병원 진료 등은 반반차로 미리 올립니다."] },
      { id: "t19", room: "r17", slide: 6, hour: "17시 방", term: "온보딩 버디", person: "p1", prior: 3, def: "첫 한 달 동안 점심과 업무 질문을 편하게 묻도록 짝지어 주는 같은 팀 2~3년 차 선배입니다.", tool: "곳간톡 (1:1 방)", steps: ["1. 화요일 점심에 버디 선배와 첫 식사를 합니다.", "2. 사소한 질문도 버디 1:1 방에 바로 물어보세요."] },
      { id: "t20", room: "r17", slide: 6, hour: "17시 방", term: "주간 타운홀", person: "p7", prior: 3, def: "격주 금요일 오후 4시 전 직원이 30분간 회사 소식과 새 식자재 이야기를 나누는 자리입니다.", tool: "라운지 · 곳간톡", steps: ["1. 이번 주 금요일(12/11) 오후 4시 라운지에 모입니다.", "2. 21기 신입 소개가 2분씩 있습니다."] }
    ],
    rooms: {
      r09: {
        slide: 3, tag: "#09시-첫출근",
        title: "오전 9시 첫 출근 방 — 장비와 계정은 인사·총무·IT 세 분이 열어 줍니다",
        dateLine: "2026년 12월 7일 월요일 · 오전 9시",
        msgs: [
          { from: "p1", time: "09:02", text: "21기 여러분 환영합니다! 1층에서 받으신 {t01} 꼭 목에 걸고 올라오세요." },
          { from: "p2", time: "09:10", text: "5층 입구 왼편 {t02} 배정해 두었습니다. 외투 먼저 넣어 두세요." },
          { from: "p3", time: "09:18", text: "노트북 켜시면 먼저 {t03} 로그인하시고, 질문은 곳간톡 {t04}로 달아 주세요." },
          { from: "p1", time: "09:32", text: "외근이나 재택 때 쓰는 {t05}은 오늘 안 켜셔도 됩니다. 자, 회의실로 모일까요?" }
        ]
      },
      r11: {
        slide: 4, tag: "#11시-오전회의",
        title: "오전 11시 회의 방 — 산지와 물류 줄임말 다섯만 알면 회의가 들립니다",
        dateLine: "2026년 12월 7일 월요일 · 오전 11시",
        msgs: [
          { from: "p4", time: "11:04", text: "이번 주 신규 양파 10kg 상자 {t06} 새로 땄습니다. ERP에서 먼저 확인해 주세요." },
          { from: "p5", time: "11:12", text: "내일 새벽 차는 영하권이라 {t07} 온도 점검표를 한 번 더 보겠습니다." },
          { from: "p4", time: "11:25", text: "오늘 {t08} 마감은 평소대로 오후 3시입니다. 거래처 변경분은 그전에 올려 주세요." },
          { from: "p5", time: "11:38", text: "폭우로 쪽파 {t09} 떴어요. 대체 품목은 수요일 {t10} 때 같이 맛보죠." }
        ]
      },
      r14: {
        slide: 5, tag: "#14시-결재품의",
        title: "오후 2시 결재 방 — 품의와 비용 처리는 '한눈에' 한 곳에서 끝납니다",
        dateLine: "2026년 12월 7일 월요일 · 오후 2시",
        msgs: [
          { from: "p6", time: "14:05", text: "거래처 샘플 구매하실 때는 먼저 한눈에에서 {t11}부터 올려 주세요." },
          { from: "p6", time: "14:16", text: "30만 원 이하는 팀장님까지 올리시면 됩니다. 금액별 {t12} 꼭 확인하세요." },
          { from: "p6", time: "14:28", text: "간이영수증은 3만 원까지만 되고, 그 이상은 {t13}을 붙여 {t14} 전까지 올려 주세요." },
          { from: "p2", time: "14:42", text: "오늘 버디 점심 결제하신 영수증은 내일 오전 {t15} 메뉴에서 용도만 적으면 끝납니다." }
        ]
      },
      r17: {
        slide: 6, tag: "#17시-퇴근일정",
        title: "오후 5시 퇴근 방 — 휴가와 퇴근 인사는 정해진 규칙대로 편하게 올립니다",
        dateLine: "2026년 12월 7일 월요일 · 오후 5시",
        msgs: [
          { from: "p8", time: "17:04", text: "내일부터 오전 8~10시 자유 출근이고, 오전 10시~오후 4시 {t18}만 지켜 주시면 됩니다." },
          { from: "p1", time: "17:15", text: "병원이나 개인 일정이 생기면 {t16}로 2시간·4시간씩 나눠 쓰실 수 있어요." },
          { from: "p7", time: "17:38", text: "퇴근 15분 전에는 팀 방에 오늘 한 줄·내일 한 줄 {t17} 남기고 마무리합니다." },
          { from: "p1", time: "17:48", text: "내일 점심은 {t19} 선배와 함께하고, 금요일 오후 4시 {t20}에서 전 직원께 인사해요." }
        ]
      }
    },
    week: [
      { day: "월 12/7", short: "첫 출근", items: ["1. 오전 온보딩 및 사번·SSO 로그인 완료", "2. 오후 팀 자리 배치와 공용사물함 수령"], who: "서연주 · 장혜림" },
      { day: "화 12/8", short: "버디 점심", items: ["1. 온보딩 버디 선배와 첫 환영 점심 식사", "2. 곳간ERP 읽기 권한 확인 및 화면 둘러보기"], who: "온보딩 버디" },
      { day: "수 12/9", short: "샘플 품평", items: ["1. 오후 3시 라운지 수요일 샘플 품평 참관", "2. 부서별 주간 업무 용어 1:1 질문 시간"], who: "박현우 팀장" },
      { day: "목 12/10", short: "물류·정산", items: ["1. 콜드체인 입고 흐름 브리핑(30분)", "2. 한눈에 테스트 품의서 작성 연습"], who: "정현석 · 한미정" },
      { day: "금 12/11", short: "사원증·타운홀", items: ["1. 오후 2시 정식 사원증 수령(임시출입증 반납)", "2. 오후 4시 주간 타운홀 21기 신입 인사"], who: "서연주 · 최도윤" }
    ],
    presets: [
      { label: "식대 한도", text: "점심 식대 지원 한도가 얼마인가요?" },
      { label: "야근 택시비", text: "야근 택시비는 어떻게 정산하나요?" },
      { label: "명함 신청", text: "개인 명함은 언제 어디서 신청하나요?" },
      { label: "동호회 가입", text: "사내 동호회는 어디서 신청하나요?" }
    ]
  };

  var PEOPLE = {}, TERMS = {}, HIRES = {};
  DATA.people.forEach(function (p) { PEOPLE[p.id] = p; });
  DATA.terms.forEach(function (t) { TERMS[t.id] = t; });
  DATA.hires.forEach(function (h) { HIRES[h.id] = h; });

  var NS = "d061.";
  var mem = {};

  function emptyState() {
    var h = {};
    DATA.terms.forEach(function (t) { h[t.id] = 0; });
    return { v: 1, t: 0, hands: h, opened: {}, questions: [], committedAt: 0 };
  }

  function cleanState(raw) {
    var base = emptyState();
    if (!raw || typeof raw !== "object") { return base; }
    base.t = Number(raw.t) || 0;
    base.committedAt = Number(raw.committedAt) || 0;
    if (raw.hands && typeof raw.hands === "object") {
      DATA.terms.forEach(function (t) {
        var v = parseInt(raw.hands[t.id], 10);
        base.hands[t.id] = isNaN(v) ? 0 : Math.max(0, Math.min(7, v));
      });
    }
    if (raw.opened && typeof raw.opened === "object") {
      DATA.terms.forEach(function (t) {
        if (raw.opened[t.id]) { base.opened[t.id] = true; }
      });
    }
    if (Array.isArray(raw.questions)) {
      base.questions = raw.questions.filter(function (q) { return typeof q === "string" && q.trim(); }).slice(0, 4);
    }
    return base;
  }

  var store = {
    read: function (key) {
      var k = key || "state";
      try {
        var v = window.localStorage.getItem(NS + k);
        if (v !== null) { return JSON.parse(v); }
      } catch (e) { }
      return mem.hasOwnProperty(k) ? JSON.parse(JSON.stringify(mem[k])) : null;
    },
    write: function (val, key) {
      var k = key || "state";
      mem[k] = JSON.parse(JSON.stringify(val));
      try { window.localStorage.setItem(NS + k, JSON.stringify(val)); } catch (e) { }
    },
    del: function (key) {
      var k = key || "state";
      delete mem[k];
      try { window.localStorage.removeItem(NS + k); } catch (e) { }
    }
  };

  var S = emptyState();
  var pageHooks = { render: null, onZero: null, probe: null };

  function sync() {
    var ls = store.read("state");
    var kept = (window.PH && PH.kept) ? PH.kept("state", null) : null;
    var lsT = (ls && typeof ls.t === "number") ? ls.t : -1;
    var keptT = (kept && typeof kept.t === "number") ? kept.t : -1;
    if (lsT < 0 && keptT < 0) {
      S = emptyState();
    } else if (lsT >= keptT) {
      S = cleanState(ls);
    } else {
      S = cleanState(kept);
      store.write(S, "state");
    }
    window.S = S;
    return S;
  }

  function saveState(alsoKeep) {
    S.t = Date.now();
    window.S = S;
    store.write(S, "state");
    if (alsoKeep !== false && window.PH && PH.keep) {
      PH.keep("state", S);
    }
  }

  function todayTotal() {
    var sum = 0;
    DATA.terms.forEach(function (t) { sum += (S.hands[t.id] || 0); });
    return sum;
  }

  function priorTotal() {
    var sum = 0;
    DATA.terms.forEach(function (t) { sum += t.prior; });
    return sum;
  }

  function openedCount() {
    var n = 0;
    DATA.terms.forEach(function (t) { if (S.opened[t.id] || S.hands[t.id] > 0) { n++; } });
    return n;
  }

  function rank(mode) {
    var list = DATA.terms.map(function (t) {
      var h = S.hands[t.id] || 0;
      return {
        id: t.id,
        term: t.term,
        hour: t.hour,
        slide: t.slide,
        person: t.person,
        prior: t.prior,
        hands: h,
        total: t.prior + h
      };
    });
    if (mode === "today") {
      list = list.filter(function (x) { return x.hands > 0; });
      list.sort(function (a, b) {
        if (b.hands !== a.hands) { return b.hands - a.hands; }
        if (b.prior !== a.prior) { return b.prior - a.prior; }
        return a.id < b.id ? -1 : 1;
      });
      return list;
    }
    list.sort(function (a, b) {
      if (b.total !== a.total) { return b.total - a.total; }
      if (b.hands !== a.hands) { return b.hands - a.hands; }
      if (b.prior !== a.prior) { return b.prior - a.prior; }
      return a.id < b.id ? -1 : 1;
    });
    return list;
  }

  function litPeopleIds() {
    var map = {}, out = [];
    DATA.terms.forEach(function (t) {
      if (S.opened[t.id] || S.hands[t.id] > 0) { map[t.person] = true; }
    });
    DATA.people.forEach(function (p) { if (map[p.id]) { out.push(p.id); } });
    return out;
  }

  function personTodayHits(pid) {
    var n = 0;
    DATA.terms.forEach(function (t) {
      if (t.person === pid && (S.opened[t.id] || S.hands[t.id] > 0)) { n++; }
    });
    return n;
  }

  var clipSeq = 0;

  function avatarSvg(pid, size) {
    var p = PEOPLE[pid] || DATA.people[0];
    var sz = size || 40;
    var cid = "cp-" + pid + "-" + (++clipSeq);
    var hair = "";
    if (p.hair === "bob") {
      hair = '<path d="M16 26 C16 14 48 14 48 26 L48 36 L42 34 L42 25 C42 20 22 20 22 25 L22 34 L16 36 Z" fill="#2A2624"/>';
    } else if (p.hair === "long") {
      hair = '<path d="M15 26 C15 12 49 12 49 26 L50 44 L42 42 L42 24 C42 19 22 19 22 24 L22 42 L14 44 Z" fill="#23201F"/>';
    } else if (p.hair === "bun") {
      hair = '<circle cx="32" cy="11" r="6" fill="#2A2624"/><path d="M18 25 C18 14 46 14 46 25 C41 21 23 21 18 25 Z" fill="#2A2624"/>';
    } else if (p.hair === "mid") {
      hair = '<path d="M16 25 C16 13 48 13 48 25 L47 38 L42 36 L42 24 C38 21 26 21 22 24 L22 36 L17 38 Z" fill="#3B2F2F"/>';
    } else if (p.hair === "part") {
      hair = '<path d="M18 25 C18 14 46 14 46 25 C40 19 30 22 25 19 C22 21 20 23 18 25 Z" fill="#262626"/>';
    } else if (p.hair === "wave") {
      hair = '<path d="M17 26 C17 13 47 13 47 26 C42 20 35 23 32 20 C27 23 21 20 17 26 Z" fill="#2D2926"/>';
    } else {
      hair = '<path d="M18 24 C18 13 46 13 46 24 C40 20 24 20 18 24 Z" fill="#252525"/>';
    }
    return '<svg width="' + sz + '" height="' + sz + '" viewBox="0 0 64 64" aria-hidden="true">' +
      '<circle cx="32" cy="32" r="31" fill="#E8EFEA" stroke="#C8D6CE" stroke-width="2"/>' +
      '<clipPath id="' + cid + '"><circle cx="32" cy="32" r="30"/></clipPath>' +
      '<g clip-path="url(#' + cid + ')">' +
      '<path d="M10 64 C12 46 52 46 54 64 Z" fill="' + p.color + '"/>' +
      '<rect x="27" y="38" width="10" height="10" rx="4" fill="#F2C9A5"/>' +
      '<circle cx="32" cy="29" r="12" fill="#F7D5B6"/>' +
      hair +
      '<circle cx="27.5" cy="30" r="1.6" fill="#18221F"/>' +
      '<circle cx="36.5" cy="30" r="1.6" fill="#18221F"/>' +
      '<path d="M28.5 35 Q32 38 35.5 35" fill="none" stroke="#8C5A3C" stroke-width="1.8" stroke-linecap="round"/>' +
      '</g></svg>';
  }

  function renderRail(pageNum) {
    var rail = document.getElementById("rail");
    if (!rail) { return; }
    if (!rail.dataset.built) {
      rail.dataset.built = "1";
      var html = '<div class="rail-brand"><div class="rail-brand-name">산들곳간</div><span class="meta-role">곳간톡 · 21기 온보딩</span></div>' +
        '<nav class="rail-nav" aria-label="채널 이동">';
      DATA.channels.forEach(function (c) {
        html += '<button type="button" class="ch' + (c.n === pageNum ? ' is-cur' : '') + '" data-goto="' + c.n + '">' + c.label + '</button>';
      });
      html += '</nav><div class="rail-tally"><span class="meta-role">21기 손 든 수</span>' +
        '<div class="rail-tally-num tnum"><b id="rail-total">0</b>회</div>' +
        '<div class="rail-tally-sub tnum">풀어 본 말 <span id="rail-opened">0</span>/20</div></div>';
      rail.innerHTML = html;
    }
    var rt = document.getElementById("rail-total");
    var ro = document.getElementById("rail-opened");
    if (rt) { rt.textContent = String(todayTotal()); }
    if (ro) { ro.textContent = String(openedCount()); }
  }

  function check() {
    var r09 = 0, r11 = 0, r14 = 0, r17 = 0, sum = 0, minP = 999;
    DATA.terms.forEach(function (t) {
      if (t.room === "r09") { r09++; }
      else if (t.room === "r11") { r11++; }
      else if (t.room === "r14") { r14++; }
      else if (t.room === "r17") { r17++; }
      sum += t.prior;
      if (t.prior < minP) { minP = t.prior; }
    });
    var savedS = S;
    S = emptyState();
    var top5 = rank("all").slice(0, 5).map(function (x) { return x.id; }).join(",");
    S = savedS;
    return "terms=" + DATA.terms.length +
      ";rooms=" + [r09, r11, r14, r17].join(",") +
      ";people=" + DATA.people.length +
      ";hires=" + DATA.hires.length +
      ";priorSum=" + sum +
      ";minPrior=" + minP +
      ";top5=" + top5;
  }

  function audit() {
    var ov = (document.documentElement.scrollWidth > 1280 || document.documentElement.scrollHeight > 720) ? 1 : 0;
    var boxes = document.querySelectorAll(".stream, .drawer, #welcome-box, #top5-card, #practice-box, #p-drawer, #person-card, #week-card, #summary-card, #hw-card, .desk-sub");
    for (var i = 0; i < boxes.length; i++) {
      var b = boxes[i];
      if (b.offsetParent !== null && (b.scrollHeight > b.clientHeight + 2 || b.scrollWidth > b.clientWidth + 2)) {
        ov++;
      }
    }
    var small = 0;
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    var node;
    while ((node = walker.nextNode())) {
      if (!node.nodeValue || !node.nodeValue.trim()) { continue; }
      var el = node.parentElement;
      if (!el) { continue; }
      if (el.closest && el.closest(".ph-dock, .ph-bar, .ph-tip, .ph-picker, .ph-shade, script, style, svg")) { continue; }
      var st = window.getComputedStyle(el);
      if (st.display === "none" || st.visibility === "hidden" || el.offsetWidth === 0) { continue; }
      if (el.closest && el.closest(".meta-time, .meta-role, .floor-zone-lbl, .fiction-note")) { continue; }
      if (parseFloat(st.fontSize) < 17.5) { small++; }
    }
    return "overflow=" + ov + ";small=" + small;
  }

  function deskOverlap() {
    var desks = document.querySelectorAll(".desk");
    var rects = [], overlaps = 0;
    for (var i = 0; i < desks.length; i++) { rects.push(desks[i].getBoundingClientRect()); }
    for (var a = 0; a < rects.length; a++) {
      for (var b = a + 1; b < rects.length; b++) {
        var r1 = rects[a], r2 = rects[b];
        if (r1.left < r2.right && r1.right > r2.left && r1.top < r2.bottom && r1.bottom > r2.top) {
          overlaps++;
        }
      }
    }
    return overlaps;
  }

  function zero() {
    if (window.PH && PH.keep) {
      PH.keep("state", null);
      PH.keep("practice", null);
    }
    S = emptyState();
    window.S = S;
    store.del("state");
    store.del("focus");
    if (pageHooks.onZero) { pageHooks.onZero(); }
    if (pageHooks.render) { pageHooks.render(); }
  }

  function inject(handsObj) {
    if (handsObj && typeof handsObj === "object") {
      Object.keys(handsObj).forEach(function (k) {
        if (TERMS[k]) {
          var v = Math.max(0, Math.min(7, parseInt(handsObj[k], 10) || 0));
          S.hands[k] = v;
          if (v > 0) { S.opened[k] = true; }
        }
      });
      S.t = Date.now();
      window.S = S;
      store.write(S, "state");
    }
    if (pageHooks.onInject) { pageHooks.onInject(); }
    if (pageHooks.render) { pageHooks.render(); }
  }

  function formatMsgHtml(text) {
    return text.replace(/\{(t\d\d)\}/g, function (_, tid) {
      var t = TERMS[tid];
      if (!t) { return tid; }
      return '<button type="button" class="term-chip" data-term="' + tid + '">' +
        '<span class="chip-txt">' + t.term + '</span>' +
        '<span class="chip-n" hidden>0</span></button>';
    });
  }

  function initRoom(roomId) {
    var room = DATA.rooms[roomId];
    var roomTerms = DATA.terms.filter(function (t) { return t.room === roomId; });
    var ui = { sel: "", stepMode: false, shown: 4, armed: false, armTimer: 0, lastAnimSel: "" };

    var streamEl = document.getElementById("msg-list");
    var drawerEl = document.getElementById("drawer");
    var flowBtn = document.getElementById("flow-btn");
    var flowNext = document.getElementById("flow-next");
    var resetBtn = document.getElementById("room-reset");
    var stepNotice = document.getElementById("step-notice");

    document.getElementById("room-tag").textContent = room.tag;
    document.getElementById("room-title").textContent = room.title;
    document.getElementById("room-date").textContent = room.dateLine;

    var mHtml = "";
    room.msgs.forEach(function (m, idx) {
      var p = PEOPLE[m.from];
      var isHost = (m.from === "p1");
      mHtml += '<div class="msg-row' + (isHost ? ' is-host' : '') + '" data-idx="' + idx + '">' +
        '<div class="msg-avatar">' + avatarSvg(m.from, 40) + '</div>' +
        '<div class="msg-content msg-anim">' +
          '<div class="msg-head"><span class="msg-sender">' + p.name + '</span>' +
          '<span class="meta-role">' + p.team + '</span>' +
          '<span class="meta-time">' + m.time + '</span></div>' +
          '<div class="bubble">' + formatMsgHtml(m.text) + '</div>' +
        '</div></div>';
    });
    streamEl.innerHTML = mHtml;

    function disarm() {
      if (ui.armTimer && window.PH && PH.stop) { PH.stop(ui.armTimer); }
      ui.armTimer = 0;
      ui.armed = false;
      renderReset();
    }

    function renderReset() {
      resetBtn.textContent = ui.armed ? "한 번 더 누르면 초기화" : "이 방 초기화";
      resetBtn.classList.toggle("is-armed", ui.armed);
    }

    function renderDrawer() {
      if (!ui.sel) {
        var qHtml = '<div class="drawer-anim"><div class="drawer-empty-title">궁금한 회사 말을 눌러 보세요</div>' +
          '<p class="drawer-empty-sub">신입이 손을 든 노란 말을 누르면 담당자 얼굴·자리·쓰는 도구가 이 자리에 펼쳐집니다.</p>' +
          '<div class="drawer-quick-list">';
        roomTerms.forEach(function (t) {
          var h = S.hands[t.id] || 0;
          var meta = h > 0 ? ("선배 " + t.prior + " · 21기 +" + h) : ("선배 " + t.prior + "회");
          qHtml += '<button type="button" class="drawer-term-btn" data-term="' + t.id + '">' +
            '<span>' + t.term + '</span><span class="drawer-term-meta">' + meta + '</span></button>';
        });
        qHtml += '</div></div>';
        drawerEl.innerHTML = qHtml;
        return;
      }
      var t = TERMS[ui.sel];
      var p = PEOPLE[t.person];
      var h = S.hands[t.id] || 0;
      var tot = t.prior + h;
      var enterCls = (ui.lastAnimSel !== ui.sel) ? " is-enter" : "";
      ui.lastAnimSel = ui.sel;
      var dots = "";
      for (var i = 0; i < 7; i++) {
        dots += '<span class="h-dot' + (i < h ? ' is-on' : '') + '"></span>';
      }
      var raiseLabel = (h >= 7) ? "7명 모두 들음" : "손 들기 +1";
      drawerEl.innerHTML =
        '<div class="drawer-anim' + enterCls + '">' +
          '<div class="d-tags"><span class="pill-room">' + t.hour + '</span>' +
          '<span class="pill-prior" id="d-prior">선배 18~20기 누적 ' + t.prior + '회</span></div>' +
          '<h2 class="d-title" id="d-term">' + t.term + '</h2>' +
          '<p class="d-def" id="d-def">' + t.def + '</p>' +
          '<div class="d-person" id="d-person">' +
            '<div class="d-person-top">' + avatarSvg(p.id, 56) +
              '<div><div class="d-person-name">' + p.name + ' · ' + p.role + '</div>' +
              '<div class="d-person-seat">' + p.seat + ' · 내선 ' + p.ext + '</div></div></div>' +
            '<button type="button" class="d-map-btn" id="d-goto-map" data-person="' + p.id + '">5층 자리표에서 보기 →</button>' +
          '</div>' +
          '<div class="d-tool" id="d-tool">' +
            '<div class="d-tool-head">쓰는 도구: ' + t.tool + '</div>' +
            '<p class="d-tool-step">' + t.steps[0] + '</p>' +
            '<p class="d-tool-step">' + t.steps[1] + '</p>' +
          '</div>' +
          '<div class="d-hand-box" id="d-hand-box">' +
            '<div class="d-hand-stat tnum"><span>21기 손 든 수 <b id="d-today">' + h + '</b> / 7명</span>' +
            '<span>총 누적 <b id="d-total">' + tot + '</b>회</span></div>' +
            '<div class="dots-row">' + dots + '</div>' +
            '<div class="d-hand-btns">' +
              '<button type="button" class="btn btn-primary" id="raise-btn"' + (h >= 7 ? ' disabled' : '') + '>' + raiseLabel + '</button>' +
              '<button type="button" class="btn btn-ghost" id="unraise-btn"' + (h <= 0 ? ' disabled' : '') + '>-1 취소</button>' +
            '</div>' +
          '</div>' +
        '</div>';
    }

    function render() {
      renderRail(room.slide);
      var rows = streamEl.querySelectorAll(".msg-row");
      for (var i = 0; i < rows.length; i++) {
        var vis = !ui.stepMode || i < ui.shown;
        rows[i].classList.toggle("is-hidden", !vis);
      }
      flowBtn.textContent = ui.stepMode ? "전체 보기" : "한 줄씩 보기";
      flowBtn.classList.toggle("is-on", ui.stepMode);
      if (ui.stepMode) {
        flowNext.hidden = false;
        flowNext.disabled = ui.shown >= 4;
        flowNext.textContent = ui.shown >= 4 ? "모두 열림" : ("다음 줄 (" + ui.shown + "/4)");
        stepNotice.hidden = ui.shown >= 4;
        if (ui.shown < 4) {
          stepNotice.textContent = "남은 대화 " + (4 - ui.shown) + "줄 · '다음 줄' 단추를 누르면 이어서 열립니다";
        }
      } else {
        flowNext.hidden = true;
        stepNotice.hidden = true;
      }

      var chips = streamEl.querySelectorAll(".term-chip");
      for (var j = 0; j < chips.length; j++) {
        var cid = chips[j].getAttribute("data-term");
        var cnt = S.hands[cid] || 0;
        chips[j].classList.toggle("is-active", cid === ui.sel);
        var badge = chips[j].querySelector(".chip-n");
        if (cnt > 0) {
          badge.hidden = false;
          badge.textContent = "+" + cnt;
        } else {
          badge.hidden = true;
        }
      }
      renderDrawer();
      renderReset();
    }

    function selectTerm(tid, recordOpen) {
      if (!TERMS[tid]) { return; }
      ui.sel = tid;
      if (recordOpen !== false) {
        S.opened[tid] = true;
        saveState(true);
      }
      render();
    }

    streamEl.addEventListener("click", function (e) {
      var chip = e.target.closest ? e.target.closest(".term-chip") : null;
      if (chip) { disarm(); selectTerm(chip.getAttribute("data-term"), true); }
    });

    drawerEl.addEventListener("click", function (e) {
      var btn = e.target.closest ? e.target.closest("button") : null;
      if (!btn) { return; }
      disarm();
      if (btn.classList.contains("drawer-term-btn")) {
        selectTerm(btn.getAttribute("data-term"), true);
      } else if (btn.id === "raise-btn" && ui.sel) {
        if ((S.hands[ui.sel] || 0) < 7) {
          S.hands[ui.sel] = (S.hands[ui.sel] || 0) + 1;
          S.opened[ui.sel] = true;
          saveState(true);
          render();
        }
      } else if (btn.id === "unraise-btn" && ui.sel) {
        if ((S.hands[ui.sel] || 0) > 0) {
          S.hands[ui.sel] = S.hands[ui.sel] - 1;
          saveState(true);
          render();
        }
      } else if (btn.id === "d-goto-map") {
        var pid = btn.getAttribute("data-person");
        store.write({ person: pid, t: Date.now() }, "focus");
        if (window.PH && PH.goto) { PH.goto(7); }
      }
    });

    flowBtn.addEventListener("click", function () {
      disarm();
      var rows = streamEl.querySelectorAll(".msg-row");
      for (var r = 0; r < rows.length; r++) { rows[r].classList.remove("is-new"); }
      if (ui.stepMode) {
        ui.stepMode = false;
        ui.shown = 4;
      } else {
        ui.stepMode = true;
        ui.shown = 1;
      }
      render();
    });

    flowNext.addEventListener("click", function () {
      disarm();
      if (ui.stepMode && ui.shown < 4) {
        ui.shown += 1;
        render();
        var newly = streamEl.querySelector('.msg-row[data-idx="' + (ui.shown - 1) + '"]');
        if (newly) { newly.classList.add("is-new"); }
      }
    });

    resetBtn.addEventListener("click", function () {
      if (!ui.armed) {
        ui.armed = true;
        renderReset();
        if (window.PH && !PH.still()) {
          ui.armTimer = PH.wait(4000, disarm);
        }
        return;
      }
      disarm();
      roomTerms.forEach(function (t) {
        S.hands[t.id] = 0;
        delete S.opened[t.id];
      });
      ui.sel = "";
      ui.lastAnimSel = "";
      saveState(true);
      render();
    });

    document.addEventListener("click", function (e) {
      if (ui.armed && e.target !== resetBtn && !resetBtn.contains(e.target)) {
        disarm();
      }
    });

    document.addEventListener("keydown", function (e) {
      var t = e.target;
      if (t && t.closest && t.closest("input, textarea, button, [contenteditable]")) { return; }
      if (e.key === " " && ui.stepMode && ui.shown < 4) {
        e.preventDefault();
        flowNext.click();
      }
    }, true);

    pageHooks.render = render;
    pageHooks.onZero = function () {
      disarm();
      ui.sel = "";
      ui.lastAnimSel = "";
      ui.stepMode = false;
      ui.shown = 4;
    };
    pageHooks.probe = function () {
      var rh = 0;
      roomTerms.forEach(function (t) { rh += (S.hands[t.id] || 0); });
      return "room=" + roomId +
        ";sel=" + ui.sel +
        ";step=" + (ui.stepMode ? 1 : 0) +
        ";shown=" + ui.shown +
        ";roomHands=" + rh +
        ";today=" + todayTotal() +
        ";opened=" + openedCount();
    };

    sync();
    var focus = store.read("focus");
    if (focus && focus.term && TERMS[focus.term] && TERMS[focus.term].room === roomId) {
      ui.sel = focus.term;
      store.del("focus");
    }
    render();

    if (window.PH && PH.onShow) {
      PH.onShow(function () {
        sync();
        var f = store.read("focus");
        if (f && f.term && TERMS[f.term] && TERMS[f.term].room === roomId) {
          ui.sel = f.term;
          store.del("focus");
        }
        render();
      });
      PH.onHide(function () { disarm(); });
    }
  }

  window.S = S;
  window.O61 = {
    DATA: DATA,
    PEOPLE: PEOPLE,
    TERMS: TERMS,
    HIRES: HIRES,
    store: store,
    sync: sync,
    saveState: saveState,
    todayTotal: todayTotal,
    priorTotal: priorTotal,
    openedCount: openedCount,
    rank: rank,
    litPeopleIds: litPeopleIds,
    personTodayHits: personTodayHits,
    avatarSvg: avatarSvg,
    renderRail: renderRail,
    initRoom: initRoom,
    check: check,
    audit: audit,
    deskOverlap: deskOverlap,
    zero: zero,
    inject: inject,
    registerPage: function (hooks) {
      pageHooks.render = hooks.render || null;
      pageHooks.onZero = hooks.onZero || null;
      pageHooks.onInject = hooks.onInject || null;
      pageHooks.probe = hooks.probe || null;
    },
    probe: function () { return pageHooks.probe ? pageHooks.probe() : ""; }
  };
}(window, document));
