/* Deck 081 — Shared Data, Calculations, Cross-Slide Store, and Probe Helpers */
(function (window, document) {
  "use strict";

  var NS = "d081.";
  var mem = {};

  function shGet(k, d) {
    try {
      var v = window.localStorage.getItem(NS + k);
      if (v !== null) { return JSON.parse(v); }
    } catch (e) { }
    return mem.hasOwnProperty(k) ? mem[k] : d;
  }

  function shSet(k, v) {
    mem[k] = v;
    try { window.localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) { }
  }

  function shDel(k) {
    delete mem[k];
    try { window.localStorage.removeItem(NS + k); } catch (e) { }
  }

  var ROUTE_COLORS = {
    "101": "#1558B0",
    "102": "#1558B0",
    "103": "#64748B",
    "104": "#64748B",
    "201": "#147A4B",
    "202": "#147A4B",
    "203": "#64748B",
    "204": "#64748B",
    "301": "#9A6000",
    "302": "#64748B",
    "501": "#5C35A3",
    "01": "#0D6E7A",
    "02": "#0D6E7A"
  };

  var DATA = {
    meta: {
      city: "미리내시",
      dong: "솔마루동",
      presenter: "미리내시 교통정책과 박정훈 주무관",
      date: "2027년 1월 15일(금) 19:00",
      place: "솔마루동 주민센터 3층 강당",
      startDate: "2027년 3월 2일(화) 05:10 첫차",
      noticeNo: "미리내시 공고 제2027-014호",
      ordinance: "미리내시 여객자동차 운수사업 관리 조례 제12조",
      survey: "2026년 9월 교통카드 승하차 전수조사(평일 20일, 일평균 14,820건)"
    },
    zones: [
      { id: "A", name: "솔마루대로", short: "대로" },
      { id: "B", name: "동부 주거지", short: "동부" },
      { id: "C", name: "서부·시장권", short: "서부" },
      { id: "D", name: "북서 언덕권", short: "북서" },
      { id: "E", name: "남부 골목권", short: "남부" }
    ],
    opinionTypes: [
      { id: "headway", label: "배차 간격" },
      { id: "transfer", label: "환승 불편" },
      { id: "location", label: "정류장 위치" },
      { id: "other", label: "그 밖" }
    ],
    worseIds: ["25", "28", "29", "31", "35", "37"],
    routes: [
      { id: "101", kind: "간선", color: "#1558B0", status: "keep", hd0: 14, hd1: 9, noon: 9.4, note: "북서마을–솔마루대로–시청–미리내역 (증차)" },
      { id: "102", kind: "간선", color: "#1558B0", status: "keep", hd0: 15, hd1: 10, noon: 8.8, note: "서부–환승센터–대로–남부고개–시청–시립병원 (증차)" },
      { id: "103", kind: "간선", color: "#64748B", status: "cut", hd0: 18, hd1: 0, noon: 4.2, overlap: 78, note: "솔마루대로 중복률 78%, 101번에 통합" },
      { id: "104", kind: "간선", color: "#64748B", status: "cut", hd0: 20, hd1: 0, noon: 4.8, overlap: 72, note: "솔마루대로–시청 중복률 72%, 102번에 통합" },
      { id: "201", kind: "지선", color: "#147A4B", status: "keep", hd0: 16, hd1: 11, noon: 7.6, note: "동부 주거지–솔마루초교–미리내역 (증차)" },
      { id: "202", kind: "지선", color: "#147A4B", status: "keep", hd0: 18, hd1: 12, noon: 6.5, note: "남부고개–남부초–복지관–대로–시립병원 (직선화)" },
      { id: "203", kind: "지선", color: "#64748B", status: "cut", hd0: 22, hd1: 0, noon: 4.1, overlap: 69, note: "동부–솔마루대로 중복, 201번에 통합" },
      { id: "204", kind: "지선", color: "#64748B", status: "cut", hd0: 18, hd1: 0, noon: 3.4, overlap: 42, note: "북서언덕–시청 직통 폐지, 마을 02 환승 전환" },
      { id: "301", kind: "순환", color: "#9A6000", status: "new", hd0: 0, hd1: 10, noon: null, note: "솔마루 순환(동부–환승센터–시청–병원–서부) 신설" },
      { id: "302", kind: "순환", color: "#64748B", status: "cut", hd0: 25, hd1: 0, noon: 2.9, overlap: 54, note: "서부 단거리 순환 폐지, 301·01 분산" },
      { id: "501", kind: "급행", color: "#5C35A3", status: "keep", hd0: 18, hd1: 12, noon: 11.2, note: "환승센터–주민센터–중앙도서관–시청–역–병원 급행" },
      { id: "01", kind: "마을", color: "#0D6E7A", status: "keep", hd0: 16, hd1: 10, noon: 6.8, note: "느티나무골–서부–환승센터–남부골목(35·37) 연장" },
      { id: "02", kind: "마을", color: "#0D6E7A", status: "new", hd0: 0, hd1: 15, noon: null, note: "산마루빌라–약수터–솔고개–배수지–북서마을 신설" }
    ],
    schedule: [
      {
        date: "01.15",
        short: "1차 설명회(오늘)",
        title: "2027년 1월 15일(금) — 솔마루동 1차 주민설명회",
        desc: [
          "정류장 37곳 전후 비교표와 불편 증가 6곳 보완 초안을 주민에게 공개합니다.",
          "오늘 강당에서 접수된 정류장별 의견은 파일에 기록해 보완 검토 목록에 올립니다.",
          "현장 참석이 어려운 주민을 위해 설명회 자료를 시청 누리집에 같은 날 게시합니다."
        ],
        basis: "근거: 미리내시 공고 제2027-014호 · 담당: 교통정책과 노선개편팀",
        methods: ["주민센터 강당 현장 설명 및 질의응답", "정류장별 의견 실시간 접수·회의록 보존", "시청 누리집 설명회 자료 전문 게시"]
      },
      {
        date: "01.29",
        short: "의견 접수 마감",
        title: "2027년 1월 29일(금) 18:00 — 주민 의견 접수 마감",
        desc: [
          "설명회 다음 날부터 14일간 온·오프라인 4개 창구에서 보완 의견을 받습니다.",
          "접수된 의견은 정류장·시간대·유형별로 분류해 차량 배차와 셔틀 노선에 반영합니다.",
          "반영 결과를 정리해 2월 5일(금) 19:00 같은 강당에서 2차 설명회를 엽니다."
        ],
        basis: "근거: 여객자동차 운수사업 관리 조례 제12조 · 2차 설명회 02.05 개최",
        methods: ["시청 누리집 버스개편 게시판(24시간)", "교통정책과 전화 접수(000-0000-0810)", "솔마루동 주민센터 1층 서면 의견함", "통장단 경유 어르신 대필 의견 수합"]
      },
      {
        date: "02.12",
        short: "최종 노선 고시",
        title: "2027년 2월 12일(금) — 개편 노선 및 보완책 최종 고시",
        desc: [
          "주민 의견 검토 결과와 6개 불편 정류장 최종 보완 대책을 함께 확정 고시합니다.",
          "정류장별 시간표, 첫차·막차 시각, 환승 보행 안내도를 함께 배포합니다.",
          "미반영 의견에도 검토 사유를 명시해 누리집에 게시합니다."
        ],
        basis: "근거: 미리내시 시보 고시 · 담당: 교통정책과 및 대중교통운영팀",
        methods: ["미리내시 시보 및 시청 누리집 고시", "솔마루동 통장단 확정 노선표 배부", "시내버스 운수사 배차·차량 최종 편성"]
      },
      {
        date: "02.16~03.01",
        short: "현장 집중 안내",
        title: "2027년 2월 16일~3월 1일 — 14일간 정류장 현장 집중 안내",
        desc: [
          "솔마루동 37개 정류장 표지판과 노선도를 개편안 기준으로 전수 교체합니다.",
          "폐지 노선(103·104·203·204·302) 차량 내부에 대체 노선과 환승 지점을 방송합니다.",
          "불편 증가 6개 정류장과 솔마루환승센터에 출퇴근 현장 안내원을 배치합니다."
        ],
        basis: "담당: 교통정책과·솔마루동 주민센터·운수사 합동 안내반",
        methods: ["37개 정류장 노선도·표지판 전수 교체", "기존 버스 내부 안내방송 및 안내문 부착", "불편 6곳·환승센터 출근 현장 안내원 배치", "전 세대 가정 안내문 우편함 배포"]
      },
      {
        date: "03.02 05:10",
        short: "개편 첫차 시행",
        title: "2027년 3월 2일(화) 05:10 — 개편 17개 노선 첫차 시행",
        desc: [
          "솔마루동 8개 노선(신설 301·02 포함)과 시 전체 17개 노선이 첫차부터 운행합니다.",
          "시행 첫 2주간(3월 2일~15일) 비상 모니터링반을 운영해 혼잡·지연 구간을 점검합니다.",
          "불편 6곳 보완 셔틀·호출형 버스(DRT) 이용 실적을 3월 말 재점검해 배차를 보정합니다."
        ],
        basis: "시행일: 2027.03.02 05:10 · 2주 비상대응 및 1개월차 보정 점검",
        methods: ["솔마루환승센터 현장 상황실 운영(2주)", "정류장 BIT 단말기 실시간 도착 정보 전환", "시행 1개월차 승하차 데이터 재점검"]
      }
    ],
    channels: [
      { no: "①", title: "미리내시청 누리집", color: "#1558B0", body: "소통창구 > 시내버스 노선개편 의견란 (24시간, 1월 29일 18:00 마감)" },
      { no: "②", title: "교통정책과 전화 접수", color: "#147A4B", body: "평일 09:00~18:00 · 예시 번호 000-0000-0810 (정류장 번호로 접수)" },
      { no: "③", title: "솔마루동 주민센터 서면함", color: "#9A6000", body: "1층 민원실 앞 의견서 비치 · 어르신 대필 지원 창구 병행" },
      { no: "④", title: "2차 주민설명회 (보완안 공개)", color: "#B91C1C", body: "2027년 2월 5일(금) 19:00 · 솔마루동 주민센터 3층 강당" }
    ]
  };

  /* 37 Solmaru-dong Bus Stops — exact hand-verified data from brief.md 2.3 & 2.4 */
  DATA.stops = [
    /* Zone A: 솔마루대로 (01~09) */
    { id: "01", name: "솔마루북문", short: "북문", zone: "A", x: 310, y: 44, lp: "l", r0: ["101","103"], r1: ["101","301"], hd0: 14, hd1: 9, dest: { city: [0,21,0,18], stn: [0,27,0,23], hosp: [1,31,0,26] }, note: "101번 증차와 301번 신설로 병원까지 직통 연결됩니다." },
    { id: "02", name: "솔마루초교", short: "솔마루초", zone: "A", x: 310, y: 86, lp: "rb", r0: ["101","103","203"], r1: ["101","201"], hd0: 14, hd1: 9, dest: { city: [0,19,0,16], stn: [0,25,0,21], hosp: [1,29,1,25] }, note: "중복 노선 정리 후 101·201번 배차가 5분 짧아집니다." },
    { id: "03", name: "솔마루환승센터", short: "환승센터", zone: "A", x: 310, y: 140, lp: "r", hub: true, r0: ["101","102","103","104","501"], r1: ["101","102","301","501","01"], hd0: 12, hd1: 8, dest: { city: [0,16,0,12], stn: [0,22,0,17], hosp: [0,24,0,19] }, note: "핵심 5개 노선이 모이는 환승 거점으로 배차가 8분으로 단축됩니다." },
    { id: "04", name: "솔마루주민센터", short: "주민센터", zone: "A", x: 310, y: 186, lp: "r", r0: ["101","102","103","104"], r1: ["101","102","501"], hd0: 14, hd1: 9, dest: { city: [0,15,0,11], stn: [0,21,0,16], hosp: [0,23,0,19] }, note: "501번 급행 정차 추가와 간선 증차로 3대 거점이 모두 빨라집니다." },
    { id: "05", name: "솔마루우체국", short: "우체국", zone: "A", x: 310, y: 228, lp: "r", r0: ["101","102","103","104","203"], r1: ["101","102"], hd0: 14, hd1: 9, dest: { city: [0,14,0,12], stn: [0,20,0,17], hosp: [0,22,0,19] }, note: "겹치던 3개 노선을 통합해 101·102번 정시성이 높아집니다." },
    { id: "06", name: "중앙도서관", short: "도서관", zone: "A", x: 310, y: 270, lp: "r", r0: ["101","102","104","501"], r1: ["101","102","501"], hd0: 14, hd1: 9, dest: { city: [0,12,0,10], stn: [0,18,0,15], hosp: [0,20,0,17] }, note: "급행 501번과 간선 101·102번 증차로 대기 시간이 줄어듭니다." },
    { id: "07", name: "솔마루사거리", short: "사거리", zone: "A", x: 310, y: 312, lp: "l", r0: ["101","102","103","104","202"], r1: ["101","102","202"], hd0: 14, hd1: 9, dest: { city: [0,11,0,10], stn: [0,17,0,16], hosp: [0,18,0,17] }, note: "3대 목적지 직통은 그대로 유지되며 배차가 5분 짧아집니다." },
    { id: "08", name: "솔마루남문", short: "남문", zone: "A", x: 310, y: 352, lp: "l", r0: ["101","102","202"], r1: ["101","102","202"], hd0: 14, hd1: 10, dest: { city: [0,10,0,9], stn: [0,16,0,15], hosp: [0,17,0,16] }, note: "기존 3개 직통 노선을 유지하며 배차가 4분 단축됩니다." },
    { id: "09", name: "미리내교입구", short: "미리내교", zone: "A", x: 310, y: 394, lp: "l", r0: ["101","102","501"], r1: ["101","102","501"], hd0: 14, hd1: 9, dest: { city: [0,9,0,7], stn: [0,15,0,12], hosp: [0,16,0,13] }, note: "간선·급행 증차로 도심 진입 시간이 2~3분 단축됩니다." },

    /* Zone B: 동부 주거지 (10~17) */
    { id: "10", name: "동부아파트1단지", short: "동부1단지", zone: "B", x: 470, y: 56, lp: "t", r0: ["201","203"], r1: ["201","301"], hd0: 16, hd1: 10, dest: { city: [1,26,0,21], stn: [0,23,0,19], hosp: [1,30,0,26] }, note: "301번 신설로 시청과 시립병원까지 환승 없이 이동합니다." },
    { id: "11", name: "동부아파트2단지", short: "동부2단지", zone: "B", x: 600, y: 56, lp: "t", r0: ["201","203"], r1: ["201","301"], hd0: 16, hd1: 10, dest: { city: [1,25,0,20], stn: [0,22,0,18], hosp: [1,29,0,25] }, note: "301번 신설로 시청·병원 직통이 열리고 배차가 6분 줄어듭니다." },
    { id: "12", name: "푸른중학교", short: "푸른중", zone: "B", x: 600, y: 114, lp: "r", r0: ["201","203"], r1: ["201","301"], hd0: 16, hd1: 10, dest: { city: [1,24,0,19], stn: [0,21,0,17], hosp: [1,28,0,24] }, note: "등하교 시간대 201·301번 교차 배차로 평균 4.3분 빨라집니다." },
    { id: "13", name: "동부근린공원", short: "동부공원", zone: "B", x: 470, y: 114, lp: "l", r0: ["201"], r1: ["201","301"], hd0: 16, hd1: 10, dest: { city: [1,25,0,20], stn: [0,20,0,17], hosp: [1,27,0,24] }, note: "단독 노선 구간에 301번이 추가되어 시청·병원 직통이 생깁니다." },
    { id: "14", name: "맑은샘유치원", short: "맑은샘", zone: "B", x: 600, y: 174, lp: "r", r0: ["201"], r1: ["201"], hd0: 16, hd1: 11, dest: { city: [1,23,1,22], stn: [0,19,0,18], hosp: [1,26,1,25] }, note: "201번 단독 유지 구간이며 배차가 5분 짧아져 변동이 적습니다." },
    { id: "15", name: "동부상가", short: "동부상가", zone: "B", x: 470, y: 174, lp: "l", r0: ["201","203"], r1: ["201","301"], hd0: 16, hd1: 10, dest: { city: [1,22,0,18], stn: [0,18,0,15], hosp: [1,25,0,21] }, note: "중복 203번 대신 301번이 투입되어 시청·병원 환승이 사라집니다." },
    { id: "16", name: "동부보건지소", short: "보건지소", zone: "B", x: 600, y: 236, lp: "r", r0: ["201"], r1: ["201"], hd0: 16, hd1: 11, dest: { city: [1,21,1,20], stn: [0,17,0,16], hosp: [1,24,1,23] }, note: "201번 배차가 16분에서 11분으로 당겨지고 환승 변동은 없습니다." },
    { id: "17", name: "솔마루체육관", short: "체육관", zone: "B", x: 470, y: 236, lp: "b", r0: ["201","203"], r1: ["201","301"], hd0: 16, hd1: 10, dest: { city: [1,20,0,16], stn: [0,16,0,13], hosp: [1,23,0,19] }, note: "301번 경유로 시청·시립병원까지 환승 없이 4분 빨라집니다." },

    /* Zone C: 서부·시장권 (18~25) */
    { id: "18", name: "솔마루전통시장", short: "전통시장", zone: "C", x: 196, y: 150, lp: "rb", r0: ["102","302","01"], r1: ["102","301","01"], hd0: 15, hd1: 10, dest: { city: [0,18,0,15], stn: [1,25,1,21], hosp: [0,24,0,20] }, note: "102번 증차와 301번 대체로 시장 접근 배차가 10분으로 좁혀집니다." },
    { id: "19", name: "서부시장북문", short: "시장북문", zone: "C", x: 196, y: 198, lp: "r", r0: ["102","302"], r1: ["102","301"], hd0: 15, hd1: 10, dest: { city: [0,19,0,16], stn: [1,26,1,22], hosp: [0,25,0,21] }, note: "302번 대신 301번이 투입되어 배차가 15분에서 10분으로 단축됩니다." },
    { id: "20", name: "서부파출소", short: "서부파출", zone: "C", x: 196, y: 246, lp: "r", r0: ["102","01"], r1: ["102","01"], hd0: 15, hd1: 10, dest: { city: [0,20,0,17], stn: [1,27,1,23], hosp: [0,26,0,22] }, note: "102·01번 동시 증차로 3대 목적지 평균 3.7분 단축됩니다." },
    { id: "21", name: "서부연립입구", short: "서부연립", zone: "C", x: 74, y: 174, lp: "r", r0: ["01","302"], r1: ["01","301"], hd0: 16, hd1: 10, dest: { city: [1,24,0,19], stn: [1,29,1,25], hosp: [1,30,0,26] }, note: "301번 경유로 시청과 시립병원 직통이 새로 생깁니다." },
    { id: "22", name: "서부어린이공원", short: "어린이공원", zone: "C", x: 74, y: 222, lp: "r", r0: ["01"], r1: ["01"], hd0: 16, hd1: 10, dest: { city: [1,23,1,22], stn: [1,28,1,27], hosp: [1,29,1,28] }, note: "01번 마을버스 단독 유지 구간으로 배차가 6분 단축됩니다." },
    { id: "23", name: "솔밭교회앞", short: "솔밭교회", zone: "C", x: 74, y: 270, lp: "r", r0: ["01","302"], r1: ["01","301"], hd0: 16, hd1: 10, dest: { city: [1,25,0,21], stn: [1,30,1,26], hosp: [1,31,0,27] }, note: "301번 신설 경유로 시청·시립병원 환승이 1회에서 0회로 줄어듭니다." },
    { id: "24", name: "서부경로당", short: "서부경로당", zone: "C", x: 74, y: 318, lp: "r", r0: ["01"], r1: ["01"], hd0: 16, hd1: 10, dest: { city: [1,24,1,23], stn: [1,29,1,28], hosp: [1,30,1,29] }, note: "01번 증차로 대기 시간이 줄며 환승 횟수는 기존과 같습니다." },
    { id: "25", name: "느티나무골", short: "느티나무골", zone: "C", x: 74, y: 368, lp: "b", r0: ["302","01"], r1: ["01"], hd0: 25, hd1: 10, dest: { city: [0,24,1,30], stn: [1,29,1,33], hosp: [1,32,1,34] }, note: "302번 폐지로 시청 직통이 끊겨 환승 1회와 시청 +6분이 늘어납니다.", reason: "서부 단거리 순환 302번 폐지로 시청 직통이 사라지고, 01번 탑승 후 솔마루환승센터에서 갈아타야 해 시청 +6분·평균 +4.0분이 늘어납니다.", mitigation: "01번 출근시간(07:00~09:00) 배차 7분 단축 및 환승센터 전용 승강장 보행 20m 단축" },

    /* Zone D: 북서 언덕권 (26~31) */
    { id: "26", name: "북서마을입구", short: "북서입구", zone: "D", x: 232, y: 104, lp: "b", r0: ["204","101"], r1: ["101","02"], hd0: 14, hd1: 9, dest: { city: [0,19,0,16], stn: [0,25,0,21], hosp: [1,29,1,25] }, note: "101번 증차와 02번 환승 연계로 시청·역 이동이 빨라집니다." },
    { id: "27", name: "북서어린이집", short: "북서어린이", zone: "D", x: 146, y: 104, lp: "b", r0: ["204","302"], r1: ["301"], hd0: 18, hd1: 10, dest: { city: [0,21,0,18], stn: [1,28,1,24], hosp: [1,31,0,27] }, note: "301번 순환 경유로 배차가 8분 짧아지고 병원 직통이 열립니다." },
    { id: "28", name: "솔고개정상", short: "솔고개정상", zone: "D", x: 232, y: 50, lp: "b", r0: ["204"], r1: ["02"], hd0: 18, hd1: 15, dest: { city: [0,22,1,29], stn: [1,31,1,34], hosp: [1,34,2,39] }, note: "204번 폐지로 시청 환승 1회·병원 환승 2회로 늘어납니다.", reason: "북서 언덕 직통 204번(낮 평균 탑승 3.4명) 폐지로 마을 02번을 타고 북서마을입구에서 갈아타야 해 시청 +7분·병원 환승 2회(+5분)로 늘어납니다.", mitigation: "평일 출근 맞춤형 시청 직행 셔틀 3회(07:10·07:40·08:10) 시범 운영" },
    { id: "29", name: "약수터입구", short: "약수터입구", zone: "D", x: 146, y: 50, lp: "b", r0: ["204"], r1: ["02"], hd0: 18, hd1: 15, dest: { city: [0,24,1,32], stn: [1,33,1,37], hosp: [1,36,2,42] }, note: "204번 폐지로 시청 +8분·병원 +6분(환승 2회)이 늘어납니다.", reason: "204번 폐지 후 마을 02번으로 환승이 추가되어 37개 정류장 중 시간 증가 폭이 가장 큽니다(시청 +8분, 병원 2회 환승 +6분, 평균 +6.0분).", mitigation: "평일 오전 시립병원 직통 호출형 버스(DRT) 2회(09:30·11:00) 어르신 우선 배정" },
    { id: "30", name: "북서배수지", short: "배수지", zone: "D", x: 58, y: 104, lp: "b", r0: ["01"], r1: ["01","02"], hd0: 16, hd1: 10, dest: { city: [1,26,1,25], stn: [1,32,1,31], hosp: [1,35,1,34] }, note: "기존 01번에 02번이 추가 연계되며 환승 횟수는 같습니다." },
    { id: "31", name: "산마루빌라", short: "산마루빌라", zone: "D", x: 58, y: 50, lp: "b", r0: ["204"], r1: ["02"], hd0: 18, hd1: 15, dest: { city: [0,26,1,32], stn: [1,35,1,38], hosp: [1,38,2,43] }, note: "204번 폐지로 시청 환승 1회·병원 환승 2회로 늘어납니다.", reason: "언덕 최상단 204번 폐지로 시청 직통이 끊기고 시립병원까지 2회 환승(+5분, 평균 +4.7분)이 필요해집니다.", mitigation: "02번 기점 180m 연장(도보 단축) 및 06:30~08:30 배차 10분 집중 배치" },

    /* Zone E: 남부 골목권 (32~37) */
    { id: "32", name: "남부고개입구", short: "남부고개", zone: "E", x: 430, y: 312, lp: "t", r0: ["202","102"], r1: ["202","102"], hd0: 15, hd1: 10, dest: { city: [0,16,0,13], stn: [1,23,1,20], hosp: [0,20,0,16] }, note: "202번 직선화와 102번 증차로 시립병원 이동이 4분 빨라집니다." },
    { id: "33", name: "남부초등학교", short: "남부초교", zone: "E", x: 526, y: 312, lp: "rb", r0: ["202"], r1: ["202","301"], hd0: 18, hd1: 10, dest: { city: [1,22,0,18], stn: [1,25,1,21], hosp: [0,21,0,18] }, note: "301번 추가 경유로 시청 직통이 생기고 배차가 8분 짧아집니다." },
    { id: "34", name: "남부우체국", short: "남부우체국", zone: "E", x: 618, y: 312, lp: "b", r0: ["202"], r1: ["202"], hd0: 18, hd1: 12, dest: { city: [1,23,1,22], stn: [1,26,1,25], hosp: [0,22,0,21] }, note: "202번 유지 구간으로 배차가 6분 줄고 환승 변동은 없습니다." },
    { id: "35", name: "은행나무삼거리", short: "은행삼거리", zone: "E", x: 526, y: 382, lp: "b", r0: ["202"], r1: ["01"], hd0: 18, hd1: 10, dest: { city: [1,27,1,28], stn: [1,30,1,32], hosp: [0,25,1,32] }, note: "202번 경유 해제로 시립병원 직통이 끊겨 +7분이 늘어납니다.", reason: "202번 노선 직선화로 남부 안쪽 경유가 해제되어 01번 탑승 후 솔마루환승센터 환승이 생겨 병원 +7분·평균 +3.3분이 늘어납니다.", mitigation: "01번–102번 동일 승강장 평면 환승(횡단보도 없이 15m 이내) 정비" },
    { id: "36", name: "남부복지관", short: "남부복지관", zone: "E", x: 430, y: 382, lp: "b", r0: ["202","01"], r1: ["202","01"], hd0: 16, hd1: 10, dest: { city: [1,24,1,23], stn: [1,27,1,26], hosp: [0,23,0,22] }, note: "202번과 01번이 모두 유지되며 배차가 6분 짧아집니다." },
    { id: "37", name: "햇살어린이집앞", short: "햇살어린이", zone: "E", x: 618, y: 382, lp: "b", r0: ["202"], r1: ["01"], hd0: 18, hd1: 10, dest: { city: [1,29,1,31], stn: [1,32,1,35], hosp: [0,27,1,35] }, note: "202번 경유 해제로 시립병원 직통이 끊겨 +8분이 늘어납니다.", reason: "202번 경유 해제로 병원 직통이 01번 환승으로 바뀌어 병원 +8분·평균 +4.3분이 늘어납니다.", mitigation: "08:00~10:00 01번 저상버스 우선 배차 및 비가림 승강장 신설" }
  ];

  var STOP_MAP = {};
  DATA.stops.forEach(function (st) { STOP_MAP[st.id] = st; });

  function stopById(id) {
    var k = String(id || "").trim();
    if (k.length === 1) { k = "0" + k; }
    return STOP_MAP[k] || null;
  }

  function zoneName(z) {
    var i;
    for (i = 0; i < DATA.zones.length; i++) {
      if (DATA.zones[i].id === z) { return DATA.zones[i].name; }
    }
    return "";
  }

  function calcStop(st) {
    var c = st.dest.city, s = st.dest.stn, h = st.dest.hosp;
    var sum0 = c[1] + s[1] + h[1];
    var sum1 = c[3] + s[3] + h[3];
    var deltaAvg = (sum1 - sum0) / 3;
    var tr0Sum = c[0] + s[0] + h[0];
    var tr1Sum = c[2] + s[2] + h[2];
    var trInc = (c[2] > c[0]) || (s[2] > s[0]) || (h[2] > h[0]);
    var maxDestDelta = Math.max(c[3] - c[1], s[3] - s[1], h[3] - h[1]);
    var verdict = "same";
    if (trInc && (deltaAvg >= 2.0 || maxDestDelta >= 5)) {
      verdict = "worse";
    } else if (!trInc && deltaAvg <= -2.0) {
      verdict = "better";
    }
    return {
      sum0: sum0,
      sum1: sum1,
      avg0: sum0 / 3,
      avg1: sum1 / 3,
      deltaAvg: deltaAvg,
      tr0Sum: tr0Sum,
      tr1Sum: tr1Sum,
      trInc: trInc,
      maxDestDelta: maxDestDelta,
      verdict: verdict
    };
  }

  DATA.stops.forEach(function (st) {
    st.calc = calcStop(st);
    st.verdict = st.calc.verdict;
  });

  function stats() {
    var better = 0, same = 0, worse = 0;
    var min0 = 0, min1 = 0, hd0 = 0, hd1 = 0, tr0 = 0, tr1 = 0;
    DATA.stops.forEach(function (st) {
      var c = st.calc;
      if (c.verdict === "better") { better++; }
      else if (c.verdict === "worse") { worse++; }
      else { same++; }
      min0 += c.sum0;
      min1 += c.sum1;
      hd0 += st.hd0;
      hd1 += st.hd1;
      tr0 += c.tr0Sum;
      tr1 += c.tr1Sum;
    });
    var pairs = DATA.stops.length * 3;
    return {
      total: DATA.stops.length,
      better: better,
      same: same,
      worse: worse,
      avgMin0: (min0 / pairs).toFixed(1),
      avgMin1: (min1 / pairs).toFixed(1),
      avgHd0: (hd0 / DATA.stops.length).toFixed(1),
      avgHd1: (hd1 / DATA.stops.length).toFixed(1),
      hdDropPct: (((hd0 - hd1) / hd0) * 100).toFixed(1),
      tr0: tr0,
      tr1: tr1,
      trDropPct: (((tr0 - tr1) / tr0) * 100).toFixed(1)
    };
  }

  function calcFare(stopId, destKey, payType, waitMin) {
    var st = stopById(stopId) || DATA.stops[0];
    var d = st.dest[destKey] || st.dest.city;
    var tr0 = d[0], tr1 = d[2];
    function one(tr) {
      if (payType === "cash") { return 1600 * (tr + 1); }
      if (waitMin <= 30) { return tr <= 2 ? 1500 : 1500 * (tr - 1); }
      return 1500 * (tr + 1);
    }
    var b = one(tr0), a = one(tr1), diff = a - b;
    var note = "";
    if (payType === "cash") {
      if (diff > 0) { note = "현금은 무료 환승이 적용되지 않아 탑승 횟수만큼 추가됩니다."; }
      else if (diff < 0) { note = "직통 노선이 생겨 현금 탑승 횟수가 줄어듭니다."; }
      else { note = "환승 횟수 변동이 없어 현금 요금이 같습니다."; }
    } else if (waitMin > 30) {
      if (diff > 0) { note = "하차 후 30분을 초과해 재승차하면 기본요금 1,500원이 추가됩니다."; }
      else if (diff < 0) { note = "환승이 줄어 30분 초과 시에도 요금이 줄어듭니다."; }
      else { note = "환승 횟수가 같아 요금 변동이 없습니다."; }
    } else {
      note = "교통카드 하차 후 30분 이내 최대 2회 무료 환승 한도 안이라 1,500원 그대로입니다.";
    }
    return { beforeFare: b, afterFare: a, diff: diff, tr0: tr0, tr1: tr1, note: note };
  }

  function emptyOpinions() {
    return { v: 1, t: 0, items: {} };
  }

  function cloneOpinions(rec) {
    var out = { v: 1, t: Number(rec && rec.t) || 0, items: {} };
    if (!rec || !rec.items || typeof rec.items !== "object") { return out; }
    Object.keys(rec.items).forEach(function (k) {
      var row = rec.items[k];
      if (!row || typeof row !== "object") { return; }
      var h = Math.max(0, Number(row.headway) || 0);
      var tr = Math.max(0, Number(row.transfer) || 0);
      var loc = Math.max(0, Number(row.location) || 0);
      var oth = Math.max(0, Number(row.other) || 0);
      if (h + tr + loc + oth > 0) {
        out.items[k] = { headway: h, transfer: tr, location: loc, other: oth };
      }
    });
    return out;
  }

  var store = {
    readOpinions: function () {
      var r = shGet("opinions", null);
      return r && typeof r === "object" ? cloneOpinions(r) : null;
    },
    writeOpinions: function (rec) {
      shSet("opinions", cloneOpinions(rec));
    },
    readFocus: function () {
      var f = shGet("focus", "");
      return stopById(f) ? stopById(f).id : "";
    },
    writeFocus: function (id) {
      var st = stopById(id);
      if (st) { shSet("focus", st.id); }
    },
    clearAll: function () {
      shDel("opinions");
      shDel("focus");
    }
  };

  function pickNewestOpinions(keptRec, localRec) {
    var a = keptRec ? cloneOpinions(keptRec) : null;
    var b = localRec ? cloneOpinions(localRec) : null;
    if (a && b) { return b.t >= a.t ? b : a; }
    return b || a || emptyOpinions();
  }

  function activeOpinions(rec) {
    if (rec) { return rec; }
    if (window.S && window.S.opinions) { return window.S.opinions; }
    return store.readOpinions() || emptyOpinions();
  }

  function stopOpinionCount(stopId, rec) {
    var r = activeOpinions(rec);
    var row = r.items && r.items[stopId];
    if (!row) { return 0; }
    return (row.headway || 0) + (row.transfer || 0) + (row.location || 0) + (row.other || 0);
  }

  function totalOpinions(rec) {
    var r = activeOpinions(rec);
    var sum = 0;
    if (!r.items) { return 0; }
    Object.keys(r.items).forEach(function (k) {
      sum += stopOpinionCount(k, r);
    });
    return sum;
  }

  function opinionStopCount(rec) {
    var r = activeOpinions(rec);
    var n = 0;
    if (!r.items) { return 0; }
    Object.keys(r.items).forEach(function (k) {
      if (stopOpinionCount(k, r) > 0) { n++; }
    });
    return n;
  }

  function routeColor(code) {
    return ROUTE_COLORS[String(code)] || "#0B1F3A";
  }

  function routePillHtml(code, isCut) {
    var cls = "r-pill" + (isCut ? " is-cut" : "");
    var bg = isCut ? "#64748B" : routeColor(code);
    return '<span class="' + cls + '" style="background:' + bg + '">' + code + '</span>';
  }

  function verdictLabel(v) {
    if (v === "worse") { return "불편 증가"; }
    if (v === "better") { return "개선"; }
    return "변동 적음";
  }

  function fmtWon(n) {
    return Number(n).toLocaleString("en-US") + "원";
  }

  function fmtSignedMin(n) {
    var rounded = Math.round(n * 10) / 10;
    if (rounded > 0) { return "+" + rounded.toFixed(1) + "분"; }
    if (rounded < 0) { return rounded.toFixed(1) + "분"; }
    return "0.0분";
  }

  function vt(fn) {
    if (typeof fn !== "function") { return; }
    var still = window.PH && typeof window.PH.still === "function" ? window.PH.still() : true;
    var ready = document.readyState === "complete" && document.visibilityState === "visible";
    var inPreview = window.pptHtml && window.pptHtml.host === "preview";
    if (ready && !still && !inPreview && typeof document.startViewTransition === "function") {
      try {
        var tr = document.startViewTransition(fn);
        if (tr) {
          var noop = function () { };
          if (tr.ready && tr.ready.catch) { tr.ready.catch(noop); }
          if (tr.finished && tr.finished.catch) { tr.finished.catch(noop); }
          if (tr.updateCallbackDone && tr.updateCallbackDone.catch) { tr.updateCallbackDone.catch(noop); }
        }
        return;
      } catch (e) { }
    }
    fn();
  }

  function tap(sel) {
    var el = typeof sel === "string" ? document.querySelector(sel) : sel;
    if (!el) { return false; }
    el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    return true;
  }

  function tapAttr(cls, attr, val) {
    var list = document.querySelectorAll(cls), i;
    for (i = 0; i < list.length; i++) {
      if (list[i].getAttribute(attr) === String(val)) { return tap(list[i]); }
    }
    return false;
  }

  function checkData() {
    var s = stats();
    var names = {};
    DATA.stops.forEach(function (st) { names[st.name] = 1; });
    return "stops=" + s.total + ";better=" + s.better + ";same=" + s.same + ";worse=" + s.worse +
      ";avg0=" + s.avgMin0 + ";avg1=" + s.avgMin1 + ";hd0=" + s.avgHd0 + ";hd1=" + s.avgHd1 +
      ";tr0=" + s.tr0 + ";tr1=" + s.tr1 + ";uniq=" + Object.keys(names).length;
  }

  function smallTextCount() {
    var all = document.body.querySelectorAll("*");
    var cnt = 0, i, el, cs, tag, rect, hasText, j, ch;
    for (i = 0; i < all.length; i++) {
      el = all[i];
      tag = el.tagName ? el.tagName.toLowerCase() : "";
      if (tag === "script" || tag === "style" || tag === "title" || tag === "br" || tag === "hr") { continue; }
      if (el.closest && el.closest(".deco-small, .ph-dock, .ph-picker, .ph-editbar, .ph-pen, .ph-shade, .ph-hint")) { continue; }
      cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") { continue; }
      rect = el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) { continue; }
      hasText = false;
      if (tag === "input") {
        hasText = true;
      } else {
        for (j = 0; j < el.childNodes.length; j++) {
          ch = el.childNodes[j];
          if (ch.nodeType === 3 && ch.nodeValue && ch.nodeValue.trim().length > 0) {
            hasText = true;
            break;
          }
        }
      }
      if (!hasText) { continue; }
      if (parseFloat(cs.fontSize) < 17.5) { cnt++; }
    }
    return cnt;
  }

  function overflowCheck() {
    var doc = document.documentElement;
    if (doc.scrollWidth > 1280 || doc.scrollHeight > 720) { return "false"; }
    var clips = document.querySelectorAll(".no-clip");
    var i, c;
    for (i = 0; i < clips.length; i++) {
      c = clips[i];
      if (c.clientWidth > 0 && c.scrollWidth > c.clientWidth + 2) { return "false"; }
    }
    return "true";
  }

  function seedManyOpinions(n) {
    var rec = { v: 1, t: Date.now(), items: {} };
    var list = ["28", "29", "31", "25", "35", "37", "03", "10", "18", "21", "04", "15", "01", "12"];
    var k = Math.min(Number(n) || 12, list.length);
    var i, id;
    for (i = 0; i < k; i++) {
      id = list[i];
      rec.items[id] = {
        headway: (i % 3) + 1,
        transfer: i < 6 ? 2 : 1,
        location: i % 2,
        other: i % 4 === 0 ? 1 : 0
      };
    }
    if (window.D81 && typeof window.D81.refresh === "function") {
      window.D81.refresh(rec);
    }
    return rec;
  }

  window.D81 = {
    DATA: DATA,
    stopById: stopById,
    zoneName: zoneName,
    calcStop: calcStop,
    stats: stats,
    calcFare: calcFare,
    emptyOpinions: emptyOpinions,
    cloneOpinions: cloneOpinions,
    pickNewestOpinions: pickNewestOpinions,
    store: store,
    stopOpinionCount: stopOpinionCount,
    totalOpinions: totalOpinions,
    opinionStopCount: opinionStopCount,
    routeColor: routeColor,
    routePillHtml: routePillHtml,
    verdictLabel: verdictLabel,
    fmtWon: fmtWon,
    fmtSignedMin: fmtSignedMin,
    vt: vt,
    tap: tap,
    tapAttr: tapAttr,
    checkData: checkData,
    smallTextCount: smallTextCount,
    overflowCheck: overflowCheck,
    seedManyOpinions: seedManyOpinions
  };
})(window, document);
