/* Deck 040 — Shared Data & Verification Helpers */
(function () {
  var WEEKDAYS = [1, 2, 3, 4, 5, 8, 9, 10, 11, 12, 15, 16, 17, 18, 19, 22, 23, 24, 25, 26, 29, 30];
  var DOW_NAMES = ["월", "화", "수", "목", "금", "토", "일"];

  var META = {
    company: "주식회사 모눈문구",
    presenter: "서지연",
    meetingDate: "2027. 10. 25 (월)",
    lastWorkDay: "2027. 10. 29 (금)",
    leaveDate: "2027. 10. 31 (일)",
    monthLabel: "2027년 11월",
    daysCount: 30,
    disclosure: "이 덱의 회사·인물·연락처·갱신일은 지어낸 예시이며, 세무·노무 기한은 담당 대리인 안내를 확인합니다."
  };

  var MEMBERS = [
    { id: "p1", name: "강도현", role: "대표", shortRole: "대표" },
    { id: "p2", name: "윤채린", role: "MD 팀장", shortRole: "MD" },
    { id: "p3", name: "박민수", role: "물류·출고", shortRole: "물류" },
    { id: "p4", name: "이수진", role: "CS·운영", shortRole: "CS" },
    { id: "p5", name: "정태호", role: "마케팅·웹", shortRole: "웹" }
  ];

  var CATS = [
    { id: "ord", label: "주문·출고" },
    { id: "pur", label: "발주·재고" },
    { id: "tax", label: "세무·급여" },
    { id: "set", label: "정산·계약" },
    { id: "sys", label: "계정·시설" }
  ];

  var CYCLES = [
    { id: "daily", label: "매일" },
    { id: "weekly", label: "매주" },
    { id: "monthly", label: "매달" },
    { id: "periodic", label: "분기·연간" },
    { id: "incident", label: "비상·수시" }
  ];

  var TASKS = [
    { id: "t01", name: "주문 수집·송장 출력", cat: "ord", cycle: "daily", cycleText: "매일(평일)", days: WEEKDAYS.slice(), slide: 4, desc: "오전 9시·오후 2시 주문서 내려받아 물류 전달" },
    { id: "t02", name: "품절·재입고 처리", cat: "ord", cycle: "daily", cycleText: "매일(평일)", days: WEEKDAYS.slice(), slide: 4, desc: "재고 0 품목 숨김 처리 뒤 고객 문자 발송" },
    { id: "t03", name: "교환·반품 검수", cat: "ord", cycle: "daily", cycleText: "매일(평일)", days: WEEKDAYS.slice(), slide: 4, desc: "오후 4시 반품 송장 대조 뒤 환불 승인" },
    { id: "t04", name: "일본 거래처 발주", cat: "pur", cycle: "weekly", cycleText: "매주 월", days: [1, 8, 15, 22, 29], slide: 5, desc: "오전 10시 안전재고 미만 품목 발주서 발송" },
    { id: "t05", name: "유럽 선적 서류 확인", cat: "pur", cycle: "weekly", cycleText: "매주 월", days: [1, 8, 15, 22, 29], slide: 5, desc: "인보이스·패킹리스트 검토 뒤 포워더 전달" },
    { id: "t06", name: "주간 출금 예정 보고", cat: "set", cycle: "weekly", cycleText: "매주 수", days: [3, 10, 17, 24], slide: 8, desc: "이번 주 출금 예정 금액 정리해 대표 보고" },
    { id: "t07", name: "포장 부자재 발주", cat: "pur", cycle: "weekly", cycleText: "매주 목", days: [4, 11, 18, 25], slide: 5, desc: "박스·완충재 소진량 확인 뒤 2주치 주문" },
    { id: "t08", name: "주간 택배 정산 집계", cat: "ord", cycle: "weekly", cycleText: "매주 금", days: [5, 12, 19, 26], slide: 4, desc: "분실·파손 건 택배사 보상 접수 뒤 마감" },
    { id: "t09", name: "전월 매출·입금 대사", cat: "set", cycle: "monthly", cycleText: "매달 2일", days: [2], slide: 8, desc: "쇼핑몰·PG 입금액과 통장 입금 내역 대조" },
    { id: "t10", name: "원천세 자료 전달", cat: "tax", cycle: "monthly", cycleText: "매달 5일", days: [5], slide: 6, desc: "급여·프리랜서 지급 내역 세무 대리인 전달" },
    { id: "t11", name: "세금계산서 발행 대조", cat: "set", cycle: "monthly", cycleText: "매달 8일", days: [8], slide: 8, desc: "전월 매입·매출 계산서 누락 여부 최종 확인" },
    { id: "t12", name: "원천세 납부 확인", cat: "tax", cycle: "monthly", cycleText: "매달 10일", days: [10], slide: 6, desc: "세무 대리인 납부서 확인 뒤 기한 내 납부" },
    { id: "t13", name: "4대 보험 고지 대조", cat: "tax", cycle: "monthly", cycleText: "매달 10일", days: [10], slide: 7, desc: "고지 내역과 입·퇴사 변동 사항 일치 확인" },
    { id: "t14", name: "법인카드 영수증 정리", cat: "set", cycle: "monthly", cycleText: "매달 15일", days: [15], slide: 8, desc: "팀별 지출 증빙 취합 뒤 항목별 정리 전달" },
    { id: "t15", name: "급여 근태·수당 마감", cat: "tax", cycle: "monthly", cycleText: "매달 20일*", days: [19], slide: 7, desc: "근태 반영해 급여 초안 작성 (11월은 19일 금 마감)" },
    { id: "t16", name: "급여 이체·명세 발송", cat: "tax", cycle: "monthly", cycleText: "매달 25일", days: [25], slide: 7, desc: "대표 승인 뒤 오전 급여 이체·명세서 발송" },
    { id: "t17", name: "말일 거래처 정산", cat: "set", cycle: "monthly", cycleText: "매달 말일", days: [30], slide: 8, desc: "물류·포장·해외 송금 마감 뒤 정산표 확정" },
    { id: "t18", name: "분기 재고 실사 준비", cat: "pur", cycle: "periodic", cycleText: "분기(11월)", days: [26], slide: 9, desc: "4분기 말 실사 전 장부 동결·구역표 확정" },
    { id: "t19", name: "도메인·SSL 갱신", cat: "sys", cycle: "periodic", cycleText: "연 1회(11월)", days: [18], slide: 10, desc: "11월 24일 만료 도메인 자동결제 카드 확인" },
    { id: "t20", name: "창고·적하보험 갱신", cat: "sys", cycle: "periodic", cycleText: "연 1회(11월)", days: [23], slide: 10, desc: "연간 보험 증권 조건 검토 뒤 갱신 견적 확인" },
    { id: "t21", name: "법인카드 만료 점검", cat: "sys", cycle: "periodic", cycleText: "연 1회(11월)", days: [12], slide: 10, desc: "해외 결제 카드 유효기간·자동이체 항목 점검" },
    { id: "t22", name: "통관 보류 비상 대응", cat: "pur", cycle: "incident", cycleText: "수시(비상)", days: [4], slide: 11, desc: "통관 보류 시 관세사 연락·서류 제출 (11/4 연락망)" },
    { id: "t23", name: "PG 장애·계정 관리", cat: "sys", cycle: "incident", cycleText: "수시(비상)", days: [16], slide: 12, desc: "결제 장애 대응·비밀번호 금고 관리 (11/16 점검)" }
  ];

  var TASK_MAP = {};
  for (var i = 0; i < TASKS.length; i++) { TASK_MAP[TASKS[i].id] = TASKS[i]; }
  var MEMBER_MAP = {};
  for (var j = 0; j < MEMBERS.length; j++) { MEMBER_MAP[MEMBERS[j].id] = MEMBERS[j]; }

  function iconSvg(cat) {
    if (cat === "ord") {
      return '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="#14181D" stroke-width="2.2"/><path d="M3 10h18M9 14l2 2 4-4" fill="none" stroke="#14181D" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    }
    if (cat === "pur") {
      return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 19h18M5 15V7l7-3 7 3v8" fill="none" stroke="#14181D" stroke-width="2.2" stroke-linejoin="round"/><rect x="9" y="10" width="6" height="5" fill="#14181D"/></svg>';
    }
    if (cat === "tax") {
      return '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="1.5" fill="none" stroke="#14181D" stroke-width="2.2"/><path d="M8 8h8M8 12h8M8 16h5" fill="none" stroke="#14181D" stroke-width="2.2" stroke-linecap="round"/></svg>';
    }
    if (cat === "set") {
      return '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="#14181D" stroke-width="2.2"/><path d="M12 7v5l3.5 2" fill="none" stroke="#14181D" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    }
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="12" r="4.5" fill="none" stroke="#14181D" stroke-width="2.2"/><path d="M13.5 12H21M18 12v3M21 12v3" fill="none" stroke="#14181D" stroke-width="2.2" stroke-linecap="round"/></svg>';
  }

  function dow(day) {
    return DOW_NAMES[(day - 1) % 7];
  }

  function isWeekend(day) {
    var idx = (day - 1) % 7;
    return idx === 5 || idx === 6;
  }

  function tasksForDay(day) {
    var out = [];
    for (var k = 0; k < TASKS.length; k++) {
      if (TASKS[k].days.indexOf(day) >= 0) { out.push(TASKS[k]); }
    }
    return out;
  }

  function cleanOwners(obj) {
    var clean = {};
    if (!obj || typeof obj !== "object") { return clean; }
    for (var k in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, k) && TASK_MAP[k] && MEMBER_MAP[obj[k]]) {
        clean[k] = obj[k];
      }
    }
    return clean;
  }

  function dayStats(day, owners) {
    var list = tasksForDay(day);
    var assigned = 0;
    for (var k = 0; k < list.length; k++) {
      if (owners && owners[list[k].id]) { assigned++; }
    }
    return {
      total: list.length,
      assigned: assigned,
      unassigned: list.length - assigned,
      isWeekend: list.length === 0
    };
  }

  function summary(owners) {
    var byMember = {};
    for (var m = 0; m < MEMBERS.length; m++) { byMember[MEMBERS[m].id] = []; }
    var assigned = 0;
    for (var k = 0; k < TASKS.length; k++) {
      var oid = owners && owners[TASKS[k].id];
      if (oid && byMember[oid]) {
        byMember[oid].push(TASKS[k]);
        assigned++;
      }
    }
    var redDays = 0, greenDays = 0;
    for (var d = 1; d <= 30; d++) {
      var st = dayStats(d, owners);
      if (st.total > 0) {
        if (st.unassigned > 0) { redDays++; } else { greenDays++; }
      }
    }
    return {
      total: TASKS.length,
      assigned: assigned,
      unassigned: TASKS.length - assigned,
      redDays: redDays,
      greenDays: greenDays,
      byMember: byMember
    };
  }

  function nextRedDay(fromDay, owners) {
    for (var off = 1; off <= 30; off++) {
      var d = ((fromDay - 1 + off) % 30) + 1;
      if (dayStats(d, owners).unassigned > 0) { return d; }
    }
    return 0;
  }

  function checkData() {
    var catCounts = CATS.map(function (c) {
      return TASKS.filter(function (t) { return t.cat === c.id; }).length;
    }).join(",");
    var cycCounts = CYCLES.map(function (c) {
      return TASKS.filter(function (t) { return t.cycle === c.id; }).length;
    }).join(",");
    var maxDay = 0;
    for (var d = 1; d <= 30; d++) {
      var n = tasksForDay(d).length;
      if (n > maxDay) { maxDay = n; }
    }
    var allInNov = TASKS.every(function (t) {
      return t.days.length > 0 && t.days.some(function (x) { return x >= 1 && x <= 30; });
    });
    return "tasks=" + TASKS.length + ";members=" + MEMBERS.length + ";cats=" + catCounts + ";cycles=" + cycCounts + ";maxDay=" + maxDay + ";allInNov=" + allInNov;
  }

  function checkOverflow(maxH) {
    var sw = document.documentElement.scrollWidth <= 1280;
    var sh = !maxH || document.documentElement.scrollHeight <= maxH;
    return sw && sh;
  }

  function countSmallText() {
    var count = 0;
    var all = document.body.querySelectorAll("*");
    for (var k = 0; k < all.length; k++) {
      var el = all[k];
      if (el.closest && el.closest(".sign-code, .ph-dock, .ph-picker, .ph-pen, .ph-edit, .ph-bar, .ph-toast, [id^='ph-'], [class^='ph-']")) {
        continue;
      }
      var hasText = false;
      for (var c = 0; c < el.childNodes.length; c++) {
        if (el.childNodes[c].nodeType === 3 && el.childNodes[c].nodeValue.trim().length > 0) {
          hasText = true;
          break;
        }
      }
      if (!hasText) { continue; }
      var st = window.getComputedStyle(el);
      if (st.display === "none" || st.visibility === "hidden") { continue; }
      var r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) { continue; }
      var fs = parseFloat(st.fontSize);
      if (fs > 0 && fs < 17.9) { count++; }
    }
    return count;
  }

  function checkNoOverlap(selA, selB) {
    var a = document.querySelectorAll(selA);
    var b = document.querySelectorAll(selB);
    var hits = 0;
    for (var i1 = 0; i1 < a.length; i1++) {
      var r1 = a[i1].getBoundingClientRect();
      if (!r1.width || !r1.height) { continue; }
      for (var j1 = 0; j1 < b.length; j1++) {
        if (a[i1] === b[j1]) { continue; }
        var r2 = b[j1].getBoundingClientRect();
        if (!r2.width || !r2.height) { continue; }
        if (r1.left < r2.right - 1 && r1.right > r2.left + 1 && r1.top < r2.bottom - 1 && r1.bottom > r2.top + 1) {
          hits++;
        }
      }
    }
    return hits;
  }

  window.D40 = {
    META: META,
    WEEKDAYS: WEEKDAYS,
    MEMBERS: MEMBERS,
    MEMBER_MAP: MEMBER_MAP,
    CATS: CATS,
    CYCLES: CYCLES,
    TASKS: TASKS,
    TASK_MAP: TASK_MAP,
    iconSvg: iconSvg,
    dow: dow,
    isWeekend: isWeekend,
    tasksForDay: tasksForDay,
    cleanOwners: cleanOwners,
    dayStats: dayStats,
    summary: summary,
    nextRedDay: nextRedDay,
    checkData: checkData,
    checkOverflow: checkOverflow,
    countSmallText: countSmallText,
    checkNoOverlap: checkNoOverlap
  };
})();
