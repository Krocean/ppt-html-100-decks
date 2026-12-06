/* Deck 100 공통 자료·공유 저장소·집계·계산·도형 명세·검증 도우미 */
var NS = "d100.";
var _d100Mem = {};

function shGet(k, d) {
  try {
    var v = localStorage.getItem(NS + k);
    if (v !== null) { return JSON.parse(v); }
  } catch (e) {}
  return Object.prototype.hasOwnProperty.call(_d100Mem, k) ? _d100Mem[k] : d;
}

function shSet(k, v) {
  _d100Mem[k] = v;
  try { localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) {}
}

function shDel(k) {
  delete _d100Mem[k];
  try { localStorage.removeItem(NS + k); } catch (e) {}
}

var D100 = (function () {
  var DATA = {
    complex: "도담숲아파트",
    docNo: "제2026-11호",
    date: "2026년 11월 19일 (목) 19:30",
    postDate: "2026년 11월 20일",
    place: "관리동 2층 회의실",
    chair: "강석원",
    manager: "서정훈",
    totalUnits: 612,
    totalArea: 46764,
    disclaimer: "이 덱의 단지·인물·금액·규약 기준은 지어낸 예시이며, 실제 의결은 우리 단지 관리규약을 따릅니다.",
    disclaimerFull: "이 덱의 단지·인물·금액·규약 기준은 지어낸 예시이며, 실제 의결·공고는 우리 단지 관리규약과 관계 법령을 따릅니다.",
    areas: [
      { area: 59, units: 180, totalSqm: 10620 },
      { area: 74, units: 144, totalSqm: 10656 },
      { area: 84, units: 216, totalSqm: 18144 },
      { area: 102, units: 72, totalSqm: 7344 }
    ],
    reps: [
      { id: "r1", name: "강석원", dong: "101동", role: "회장" },
      { id: "r2", name: "윤미경", dong: "102동 1·2호", role: "총무" },
      { id: "r3", name: "박도현", dong: "102동 3·4호", role: "감사" },
      { id: "r4", name: "최은주", dong: "103동", role: "이사" },
      { id: "r5", name: "정태수", dong: "104동 1·2호", role: "이사" },
      { id: "r6", name: "한소라", dong: "104동 3·4호", role: "이사" },
      { id: "r7", name: "오민재", dong: "105동 1·2호", role: "이사" },
      { id: "r8", name: "송혜진", dong: "105동 3·4호", role: "이사" },
      { id: "r9", name: "임재호", dong: "106동", role: "감사" }
    ],
    prevItems: [
      {
        id: "p1",
        title: "지하주차장 LED 조명 48등 교체",
        prevVote: "가결 (찬성 8)",
        status: "완료",
        detail: "11월 4일 전 구역 교체 완료, 검수 사진 보관. 집행액 420만 원(예산 450만 원 대비 30만 원 절감).",
        next: "완료 보고 종결"
      },
      {
        id: "p2",
        title: "재활용 분리수거장 CCTV 2대 증설",
        prevVote: "가결 (찬성 7)",
        status: "진행 중",
        detail: "11월 12일 장비 납품 완료. 배선 공사 11월 24일 시공 예정.",
        next: "12월 정기회의 최종 검수 보고"
      },
      {
        id: "p3",
        title: "단지 가로수 동절기 전지 작업",
        prevVote: "가결 (찬성 9)",
        status: "완료",
        detail: "11월 9일 101~106동 산책로 64그루 전지 완료. 낙엽 수거 병행.",
        next: "완료 보고 종결"
      },
      {
        id: "p4",
        title: "옥상 방수 균열 보수 업체 선정",
        prevVote: "가결 (찬성 6)",
        status: "보류",
        detail: "1차 입찰 1개사 단독 응찰로 유찰(최소 2개사 미달).",
        next: "재공고 후 12월 정기회의 재상정"
      }
    ],
    schedule: [
      { no: 1, tag: "성원·이행", title: "성원 보고 및 10월 의결 이행 확인", min: 10, time: "19:30~19:40", slide: 1, key: null, focus: "재적 9명 과반수(5명) 출석 확인 및 전회 의결 4건 점검" },
      { no: 2, tag: "제1호", title: "승강기 6대 교체 추진(입주민 동의 상정)", min: 25, time: "19:40~20:05", slide: 4, key: "v1", focus: "총 3억 6,000만 원 중 추가 1억 4,400만 원 세대 분담안 심의" },
      { no: 3, tag: "제2호", title: "정문·후문 차량번호인식 주차 차단기 교체", min: 15, time: "20:05~20:20", slide: 6, key: "v2", focus: "수선유지비 2,880만 원 집행 · 무상보증 3년 원안 심의" },
      { no: 4, tag: "제3호", title: "경비 근무 교대 방식 6개월 시범 조정", min: 15, time: "20:20~20:35", slide: 7, key: "v3", focus: "인원 6명 유지 · 야간 휴게 보장 · 세대당 월 약 +1,000원" },
      { no: 5, tag: "제4호", title: "어린이놀이터 바닥재 교체(수정안 심의)", min: 10, time: "20:35~20:45", slide: 8, key: "v4", focus: "전면 교체 원안과 모래 존치 수정안 문구 확정 후 표결" },
      { no: 6, tag: "발언·폐회", title: "방청 입주민 발언 및 폐회·공고문 작성", min: 10, time: "20:45~20:55", slide: 9, key: null, focus: "방청 4명 각 3분 발언 후 11번 공고문 슬라이드 생성" }
    ],
    elevator: {
      totalCost: 360000000,
      reserve: 216000000,
      extra: 144000000
    },
    bids: {
      A: { id: "A", name: "가람시큐어 (상정 원안)", price: 2880, warranty: "무상보증 3년", night: "야간 인식률 99.2%", days: "공사 2일", perUnit: "47,100원" },
      B: { id: "B", name: "한빛게이트 (비교안)", price: 2640, warranty: "무상보증 1년", night: "야간 인식률 96.5%", days: "공사 3일", perUnit: "43,100원" }
    },
    a4Presets: {
      orig: { preset: "orig", label: "원안 (3,200만)", budget: 3200, save: 0, text: "어린이놀이터 전체 240㎡를 EPDM 탄성포장으로 전면 교체한다. (예산 3,200만 원)" },
      A: { preset: "A", label: "수정 A (2,350만)", budget: 2350, save: 850, text: "노후 구간 160㎡는 탄성포장으로 교체하고, 모래놀이터 80㎡는 소독 후 존치한다. (예산 2,350만 원)" },
      B: { preset: "B", label: "수정 B (1,680만)", budget: 1680, save: 1520, text: "유아 구역 120㎡를 우선 교체하고, 나머지 120㎡는 내년 상반기에 시행한다. (예산 1,680만 원)" }
    },
    agendas: [
      { no: 1, key: "v1", shortTitle: "승강기 6대 전면 교체 추진(입주민 동의 절차 상정)" },
      { no: 2, key: "v2", shortTitle: "정문·후문 차량번호인식 주차 차단기 4대 교체 (2,880만 원)" },
      { no: 3, key: "v3", shortTitle: "경비 근무 교대 방식 조정(순환 3조 2교대 6개월 시범)" },
      { no: 4, key: "v4", shortTitle: "어린이놀이터 전체 240㎡를 EPDM 탄성포장으로 전면 교체한다. (예산 3,200만 원)" }
    ],
    speakers: [
      { id: "sp1", no: 1, name: "김현숙", unit: "103동 802호", topic: "제1호 승강기 공사 중 고령자 이동 지원 요청" },
      { id: "sp2", no: 2, name: "이준영", unit: "101동 1204호", topic: "제2호 외부 차량 야간 장기 주차 단속 기준 건의" },
      { id: "sp3", no: 3, name: "조수빈", unit: "105동 401호", topic: "제4호 모래놀이터 존치 및 정기 소독 주기 요청" },
      { id: "sp4", no: 4, name: "배성호", unit: "106동 1503호", topic: "지하주차장 전기차 충전 구역 소화 설비 점검 건의" }
    ]
  };

  function fmt(n) {
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function calcElevator(area, months, method) {
    var a = Number(area) || 84;
    var m = Number(months) || 24;
    var mth = method === "equal" ? "equal" : "area";
    var raw = mth === "equal"
      ? DATA.elevator.extra / DATA.totalUnits
      : DATA.elevator.extra * a / DATA.totalArea;
    return {
      unitTotal: Math.round(raw / 100) * 100,
      monthly: Math.round((raw / m) / 100) * 100,
      perSqm: Math.round(DATA.elevator.extra / DATA.totalArea)
    };
  }

  function isAttending(attObj, repId) {
    if (!attObj || !attObj.active) { return true; }
    return Boolean(attObj.map && attObj.map[repId]);
  }

  function tally(votesObj, attObj) {
    var v = votesObj || {};
    var eligible = 0, yes = 0, no = 0, abs = 0;
    for (var i = 0; i < DATA.reps.length; i++) {
      var id = DATA.reps[i].id;
      if (isAttending(attObj, id)) {
        eligible++;
        if (v[id] === "yes") { yes++; }
        else if (v[id] === "no") { no++; }
        else if (v[id] === "abs") { abs++; }
      }
    }
    var absent = DATA.reps.length - eligible;
    var pending = eligible - (yes + no + abs);
    var status = "voting";
    if (eligible < 5) { status = "quorum"; }
    else if (yes >= 5) { status = "pass"; }
    else if (yes + pending < 5) { status = "fail"; }
    else if (yes + no + abs === 0) { status = "idle"; }
    var labelMap = { pass: "가결", fail: "부결", idle: "미의결", voting: "표결 중", quorum: "성원 미달" };
    var stampMap = { pass: "가 결", fail: "부 결", idle: "표결 중", voting: "표결 중", quorum: "성원 미달" };
    return {
      eligible: eligible,
      absent: absent,
      yes: yes,
      no: no,
      abs: abs,
      pending: pending,
      status: status,
      label: labelMap[status],
      stamp: stampMap[status]
    };
  }

  function collectSnapshot() {
    var att = shGet("att", { active: false, map: {} });
    var attCount = 9;
    if (att && att.active) {
      attCount = 0;
      for (var i = 0; i < DATA.reps.length; i++) {
        if (att.map && att.map[DATA.reps[i].id]) { attCount++; }
      }
    }
    var a4 = shGet("a4text", {
      preset: "orig",
      amended: false,
      text: DATA.a4Presets.orig.text,
      budget: 3200
    });
    var sp = shGet("speakers", { done: [], noted: [] });
    var rows = [];
    for (var j = 0; j < DATA.agendas.length; j++) {
      var ag = DATA.agendas[j];
      var v = shGet(ag.key, {});
      var t = tally(v, att);
      var title = ag.no === 4 ? a4.text : ag.shortTitle;
      rows.push({
        no: ag.no,
        title: title,
        amended: ag.no === 4 && Boolean(a4.amended),
        tally: t
      });
    }
    return {
      attCount: attCount,
      attActive: Boolean(att && att.active),
      spDone: (sp && sp.done) ? sp.done.length : 0,
      spNoted: (sp && sp.noted) ? sp.noted.length : 0,
      a4Amended: Boolean(a4 && a4.amended),
      rows: rows
    };
  }

  function buildNoticeSpec(snap) {
    var s = snap || collectSnapshot();
    var items = [];
    /* 1-2: 상단 공고 띠 + 안전 노랑선 */
    items.push({ t: "rect", x: 0, y: 0, w: 1280, h: 96, fill: "#14428C" });
    items.push({ t: "rect", x: 0, y: 96, w: 1280, h: 8, fill: "#FACC15" });
    /* 3-4: 공고 번호 + 제목 */
    items.push({ t: "rect", x: 48, y: 24, w: 184, h: 48, fill: "#FACC15", r: 4, s: "공고 " + DATA.docNo, c: "#14213D", z: 20, b: 1, f: "Malgun Gothic" });
    items.push({ t: "text", x: 248, y: 22, w: 984, h: 52, s: DATA.complex + " 입주자대표회의 의결 결과 공고", c: "#FFFFFF", z: 30, b: 1, al: "l", va: "m", f: "Malgun Gothic" });
    /* 5-6: 회의 개요 띠 */
    var metaStr = "일시: " + DATA.date + "  |  장소: " + DATA.place + "  |  출석: 동대표 " + s.attCount + "/9명  |  방청 발언: " + s.spDone + "건";
    items.push({ t: "rect", x: 48, y: 120, w: 1184, h: 44, fill: "#F1F5FA", line: "#CBD5E1", lw: 1, r: 4 });
    items.push({ t: "text", x: 64, y: 126, w: 1152, h: 32, s: metaStr, c: "#111827", z: 18, al: "l", va: "m", f: "Malgun Gothic" });
    /* 7-26: 안건 4행 x 5도형 = 20개 */
    for (var i = 0; i < 4; i++) {
      var row = s.rows[i];
      var t = row.tally;
      var ry = 178 + i * 102;
      var stFill = "#F1F5FA", stLine = "#475569", stColor = "#475569", stText = t.label;
      if (t.status === "pass") { stFill = "#FFF5F5"; stLine = "#C81E1E"; stColor = "#991B1B"; stText = "가 결"; }
      else if (t.status === "fail") { stFill = "#F1F5F9"; stLine = "#334155"; stColor = "#334155"; stText = "부 결"; }
      else if (t.status === "quorum") { stFill = "#FEF3C7"; stLine = "#B45309"; stColor = "#78350F"; stText = "성원 미달"; }
      var titleStr = (row.amended ? "[수정안] " : "") + row.title;
      var tallyStr = "재적 9명 · 출석 " + t.eligible + "명 · 찬성 " + t.yes + " · 반대 " + t.no + " · 기권 " + t.abs;
      var titleSize = titleStr.length > 46 ? 18 : 19;
      items.push({ t: "rect", x: 48, y: ry, w: 1184, h: 92, fill: "#FFFFFF", line: "#14213D", lw: 1.5, r: 4 });
      items.push({ t: "rect", x: 64, y: ry + 18, w: 88, h: 56, fill: "#14428C", r: 4, s: "제" + row.no + "호", c: "#FFFFFF", z: 20, b: 1, f: "Malgun Gothic" });
      items.push({ t: "text", x: 168, y: ry + 6, w: 868, h: 50, s: titleStr, c: "#111827", z: titleSize, b: 1, al: "l", va: "m", f: "Malgun Gothic" });
      items.push({ t: "text", x: 168, y: ry + 58, w: 868, h: 28, s: tallyStr, c: "#334155", z: 18, al: "l", va: "m", f: "Malgun Gothic" });
      items.push({ t: "rect", x: 1052, y: ry + 18, w: 160, h: 56, fill: stFill, line: stLine, lw: 3, r: 4, s: stText, c: stColor, z: 22, b: 1, f: "Malgun Gothic" });
    }
    /* 27-30: 하단 구분선 + 발신 + 직인 + 고지 */
    items.push({ t: "line", x1: 48, y1: 598, x2: 1232, y2: 598, line: "#14213D", lw: 2 });
    items.push({ t: "text", x: 48, y: 612, w: 980, h: 38, s: DATA.postDate + "   " + DATA.complex + " 입주자대표회의 회장 " + DATA.chair, c: "#111827", z: 22, b: 1, al: "l", va: "m", f: "Malgun Gothic" });
    items.push({ t: "rect", x: 1052, y: 608, w: 160, h: 44, fill: "#FFF5F5", line: "#C81E1E", lw: 2.5, r: 4, s: "회장 직인", c: "#C81E1E", z: 20, b: 1, f: "Malgun Gothic" });
    items.push({ t: "text", x: 48, y: 664, w: 1184, h: 32, s: "※ " + DATA.disclaimerFull, c: "#475569", z: 18, al: "l", va: "m", f: "Malgun Gothic" });
    return { w: 1280, h: 720, bg: "#FFFFFF", name: "notice11", items: items };
  }

  function injectDemo() {
    shSet("att", {
      active: true,
      map: { r1: true, r2: true, r3: true, r4: true, r5: true, r6: true, r7: true, r8: true, r9: false }
    });
    shSet("a1opt", { area: 84, months: 24, method: "area" });
    shSet("v1", { r1: "yes", r2: "yes", r3: "yes", r4: "yes", r5: "yes", r6: "yes", r7: "no", r8: "abs" });
    shSet("v2", { r1: "yes", r2: "yes", r3: "yes", r4: "yes", r5: "yes", r6: "no", r7: "no", r8: "abs" });
    shSet("v3", { r1: "yes", r2: "yes", r3: "yes", r4: "no", r5: "no", r6: "no", r7: "no", r8: "abs" });
    shSet("a4text", {
      preset: "A",
      amended: true,
      text: DATA.a4Presets.A.text,
      budget: 2350
    });
    shSet("v4", { r1: "yes", r2: "yes", r3: "yes", r4: "yes", r5: "yes", r6: "yes", r7: "yes", r8: "abs" });
    shSet("speakers", { done: ["sp1", "sp2", "sp3"], noted: ["sp1", "sp3"] });
  }

  function clearShared() {
    ["att", "a1opt", "v1", "v2", "v3", "v4", "a4text", "speakers"].forEach(shDel);
  }

  function overflowOk() {
    return document.documentElement.scrollWidth <= 1280 && document.documentElement.scrollHeight <= 720;
  }

  function countSmallText() {
    var root = document.getElementById("slide") || document.body;
    var els = root.querySelectorAll("*");
    var cnt = 0;
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.closest && el.closest("svg")) { continue; }
      var hasText = false;
      for (var c = 0; c < el.childNodes.length; c++) {
        if (el.childNodes[c].nodeType === 3 && el.childNodes[c].nodeValue.trim().length > 0) {
          hasText = true;
          break;
        }
      }
      if (!hasText && (el.tagName === "INPUT" || el.tagName === "TEXTAREA")) { hasText = true; }
      if (!hasText) { continue; }
      var st = getComputedStyle(el);
      if (st.display === "none" || st.visibility === "hidden" || el.offsetParent === null) { continue; }
      if (parseFloat(st.fontSize) < 17.9) { cnt++; }
    }
    return cnt;
  }

  function noOverlap(sel) {
    var els = document.querySelectorAll(sel);
    var rects = [];
    for (var i = 0; i < els.length; i++) {
      var r = els[i].getBoundingClientRect();
      if (r.width > 0 && r.height > 0) { rects.push(r); }
    }
    var ov = 0;
    for (var a = 0; a < rects.length; a++) {
      for (var b = a + 1; b < rects.length; b++) {
        var r1 = rects[a], r2 = rects[b];
        if (r1.left < r2.right - 1 && r1.right > r2.left + 1 && r1.top < r2.bottom - 1 && r1.bottom > r2.top + 1) {
          ov++;
        }
      }
    }
    return ov;
  }

  function iconSvg(kind) {
    var inner = "";
    if (kind === "check") {
      inner = '<rect x="6" y="4" width="16" height="20" rx="2" fill="none" stroke="#FFFFFF" stroke-width="2.2"/><path d="M10 14l3 3 5-6" fill="none" stroke="#FACC15" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>';
    } else if (kind === "list") {
      inner = '<path d="M5 8h18M5 14h18M5 20h12" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/><circle cx="21" cy="20" r="2.5" fill="#FACC15"/>';
    } else if (kind === "clock") {
      inner = '<circle cx="14" cy="14" r="10" fill="none" stroke="#FFFFFF" stroke-width="2.2"/><path d="M14 8v6l4 3" fill="none" stroke="#FACC15" stroke-width="2.4" stroke-linecap="round"/>';
    } else if (kind === "lift") {
      inner = '<rect x="5" y="4" width="18" height="20" rx="2" fill="none" stroke="#FFFFFF" stroke-width="2.2"/><path d="M14 8l-3 4h6l-3-4zM14 20l-3-4h6l-3 4z" fill="#FACC15"/>';
    } else if (kind === "stamp") {
      inner = '<path d="M11 6h6v6l4 3v3H7v-3l4-3V6z" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linejoin="round"/><path d="M6 22h16" stroke="#FACC15" stroke-width="2.8" stroke-linecap="round"/>';
    } else if (kind === "gate") {
      inner = '<rect x="5" y="13" width="6" height="11" fill="none" stroke="#FFFFFF" stroke-width="2.2"/><path d="M11 16l12-6" stroke="#FACC15" stroke-width="3" stroke-linecap="round"/><path d="M4 24h20" stroke="#FFFFFF" stroke-width="2.2"/>';
    } else if (kind === "shield") {
      inner = '<path d="M14 4l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V7l8-3z" fill="none" stroke="#FFFFFF" stroke-width="2.2"/><path d="M14 10v5l3 2" fill="none" stroke="#FACC15" stroke-width="2.2" stroke-linecap="round"/>';
    } else if (kind === "edit") {
      inner = '<path d="M6 22h4l11-11-4-4L6 18v4z" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linejoin="round"/><path d="M15 9l4 4" stroke="#FACC15" stroke-width="2.4"/>';
    } else if (kind === "mic") {
      inner = '<rect x="10" y="4" width="8" height="12" rx="4" fill="none" stroke="#FFFFFF" stroke-width="2.2"/><path d="M7 13a7 7 0 0 0 14 0M14 20v4M10 24h8" fill="none" stroke="#FACC15" stroke-width="2.2" stroke-linecap="round"/>';
    } else {
      inner = '<rect x="5" y="4" width="18" height="20" rx="2" fill="none" stroke="#FFFFFF" stroke-width="2.2"/><path d="M9 10h10M9 15h6" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/><circle cx="18" cy="19" r="3" fill="#FACC15"/>';
    }
    return '<svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">' + inner + '</svg>';
  }

  function renderHeader(cfg) {
    var el = document.getElementById("hdr-slot");
    if (!el) { return; }
    el.innerHTML =
      '<div class="hdr">' +
        '<div class="hdr-tag">' + cfg.tag + '</div>' +
        '<div class="hdr-mid">' +
          '<div class="hdr-eyebrow">' + DATA.complex + ' 2026년 11월 정기회의 · 공고 ' + DATA.docNo + '</div>' +
          '<h1 class="hdr-title">' + cfg.title + '</h1>' +
        '</div>' +
        '<div class="hdr-right">' +
          '<div class="hdr-icon">' + iconSvg(cfg.icon) + '</div>' +
          '<div class="hdr-page tnum">' + (cfg.page < 10 ? "0" + cfg.page : cfg.page) + ' / 10</div>' +
        '</div>' +
      '</div>' +
      '<div class="hdr-stripe"></div>';
  }

  return {
    DATA: DATA,
    fmt: fmt,
    calcElevator: calcElevator,
    isAttending: isAttending,
    tally: tally,
    collectSnapshot: collectSnapshot,
    buildNoticeSpec: buildNoticeSpec,
    injectDemo: injectDemo,
    clearShared: clearShared,
    overflowOk: overflowOk,
    countSmallText: countSmallText,
    noOverlap: noOverlap,
    renderHeader: renderHeader
  };
})();
