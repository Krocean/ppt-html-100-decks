/* Deck 063 shared data, storage, SVG sign/pictogram builders, case mount & probe helpers */
(function (window, document) {
  "use strict";

  var NS = "d063.";
  var mem = {};

  function shGet(k, d) {
    try {
      var raw = window.localStorage.getItem(NS + k);
      if (raw !== null) { return JSON.parse(raw); }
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

  function shClearAll() {
    var keys = ["case_1", "case_2", "case_3", "case_4", "case_5", "case_6", "retest", "clean", "leak", "meta", "log_snap", "finalized"];
    for (var i = 0; i < keys.length; i++) { shDel(keys[i]); }
  }

  var META_DEFAULT = {
    company: "한결인테리어",
    date: "2026-12-10",
    time: "14:00~14:30",
    place: "본사 3층 대회의실",
    instructor: "박서윤 대리",
    headcount: 20
  };

  var QUESTIONS = [
    { code: "Q1", title: "왜 받았나", short: "목적", rule: "고객에게 알리고 받은 목적 범위 안에서 쓰는가", risk: "홍보·목적 밖 이용 → 따로 동의 필요", icon: "card" },
    { code: "Q2", title: "누구에게 가나", short: "상대", rule: "우리 업무 대행(위탁)인가 상대 영업(제3자 제공)인가", risk: "동의 없는 제3자 제공 → 따로 동의 필요", icon: "users" },
    { code: "Q3", title: "어떻게 지키나", short: "보호", rule: "담당자만 보게 잠그고 식별 정보·기기를 관리하는가", risk: "무관자·식별 노출, 미초기화 → 불가", icon: "lock" },
    { code: "Q4", title: "언제 지우나", short: "파기", rule: "보관할 이유가 끝났으면 지체 없이 지우는가", risk: "보관 사유 종료 뒤 방치 → 불가", icon: "trash" }
  ];

  var CLEANS = [
    { num: "01", title: "메신저 대화방", icon: "chat", ref: "사례 1", desc: "팀·개인 대화방에 올라간 고객 전화번호·주소 메시지를 삭제하고 사내 업무시스템으로 옮긴다." },
    { num: "02", title: "협력 업체 전달 명단", icon: "doc", ref: "사례 3 · 4", desc: "PC·공유폴더에 남아 있는 전달용 엑셀·견적서 사본 중 끝난 건을 지우고, 넘길 때 위탁과 제3자 제공을 구분한다." },
    { num: "03", title: "지난 상담·임시 파일", icon: "trash", ref: "사례 4 · 6", desc: "계약으로 이어지지 않은 상담 기록·바탕화면 임시 파일·공용 노트북 잔존 자료를 오늘 비운다." }
  ];

  var VERDICT_META = {
    green: { word: "가능", cls: "v-green", code: "S-OK" },
    yellow: { word: "조건부", cls: "v-yellow", code: "W-COND" },
    red: { word: "불가", cls: "v-red", code: "P-NO" }
  };

  var CASES = [
    {
      id: 1, slide: 4, code: "CASE 01",
      short: "팀 대화방 고객 번호",
      headline: "사례 1 · 팀 대화방에 올린 고객 전화번호, 괜찮을까요?",
      coverQ: "현장 방문 일정을 공유하려고 전 직원 45명 대화방에 고객 전화번호를 올려도 될까요?",
      coverIcon: "chat",
      pre: "내일 현장 방문 일정을 공유하려고 고객 이름·전화번호를 ",
      post: " 올렸다.",
      conds: [
        {
          label: "조건 A · 전 직원 대화방",
          swap: "전 직원 45명 대화방에",
          icons: [["phone", "고객 번호"], ["chat", "45명 방"], ["users", "무관자 노출"]],
          lamps: [1, 1, 0, 1],
          verdict: "red",
          sub: "업무 무관자 노출 금지",
          issue: "시공 담당자만 보게 제한했는가.",
          judge: "제한하지 않았다.",
          reason: "시공과 무관한 직원까지 고객 번호를 볼 수 있고 개인 기기에 그대로 남는다."
        },
        {
          label: "조건 B · 담당자 업무시스템",
          swap: "담당자 사내 업무시스템에",
          icons: [["phone", "고객 번호"], ["lock", "권한 시스템"], ["user", "담당자만"]],
          lamps: [1, 1, 1, 1],
          verdict: "green",
          sub: "접근 권한 안 처리",
          issue: "접근 권한이 제한된 경로인가.",
          judge: "제한되었다.",
          reason: "시공 담당자만 확인하고 개인 메신저에 복사본이 남지 않는다."
        }
      ]
    },
    {
      id: 2, slide: 5, code: "CASE 02",
      short: "시공 사진과 집 주소",
      headline: "사례 2 · 시공 전후 사진과 집 주소, 어디까지 올릴까요?",
      coverQ: "동·호수만 가리면 고객 허락 없이 시공 거실 사진을 회사 블로그에 올려도 될까요?",
      coverIcon: "camera",
      pre: "시공 사례를 홍보하려고 ",
      post: " 고객에게 알리지 않고 블로그에 올리려 한다.",
      conds: [
        {
          label: "조건 A · 동·호수 가린 사진",
          swap: "동·호수를 가린 거실 사진을",
          icons: [["camera", "거실 사진"], ["globe", "회사 블로그"], ["warn", "동의 없음"]],
          lamps: [0, 1, 1, 1],
          verdict: "yellow",
          sub: "홍보 동의·식별 점검 필요",
          issue: "시공용 사진을 홍보 목적에 쓸 수 있는가.",
          judge: "사전 동의가 먼저다.",
          reason: "주소를 가렸더라도 집 구조·창밖 풍경으로 특정될 수 있어 게시 동의를 받아야 한다."
        },
        {
          label: "조건 B · 주소·가족사진 포함",
          swap: "동·호수와 가족사진이 나온 사진을",
          icons: [["camera", "주소·가족"], ["globe", "공개 웹"], ["ban", "식별 노출"]],
          lamps: [0, 1, 0, 1],
          verdict: "red",
          sub: "개인 식별 정보 무단 공개",
          issue: "고객을 알아볼 정보가 가려졌는가.",
          judge: "그대로 드러났다.",
          reason: "동·호수와 가족 얼굴이 함께 공개되면 동의 없는 무단 노출로 즉시 중단해야 한다."
        }
      ]
    },
    {
      id: 3, slide: 6, code: "CASE 03",
      short: "협력 업체 고객 명단",
      headline: "사례 3 · 협력 업체에 넘긴 고객 명단, 누구에게 주느냐가 가릅니다",
      coverQ: "시공 고객 명단을 배송 기사에게 주는 것과 제휴 대리점에 주는 것은 어떻게 다를까요?",
      coverIcon: "truck",
      pre: "입주 시공을 진행하며 고객 이름·주소·연락처를 계약한 ",
      post: " 전달했다.",
      conds: [
        {
          label: "조건 A · 배송 기사에게",
          swap: "배송 기사에게",
          icons: [["doc", "고객 명단"], ["truck", "배송 기사"], ["home", "자재 배송"]],
          lamps: [1, 1, 1, 1],
          verdict: "green",
          sub: "업무 위탁 범위 안",
          issue: "원래 시공 업무를 대신 맡긴 것인가.",
          judge: "위탁 업무 범위 안이다.",
          reason: "계약된 자재 배송에 필요한 정보만 위탁 대상에게 넘겼으므로 따로 동의 없이 가능하다."
        },
        {
          label: "조건 B · 제휴 대리점에",
          swap: "제휴 대리점에",
          icons: [["doc", "고객 명단"], ["store", "제휴 대리점"], ["mega", "자체 광고"]],
          lamps: [1, 0, 1, 1],
          verdict: "yellow",
          sub: "따로 동의 필요",
          issue: "상대가 자기 영업에 쓰는 제3자 제공인가.",
          judge: "제3자 제공이다.",
          reason: "제휴 대리점이 가구·가전 홍보에 쓰려면 누구에게 무엇을 넘기는지 알리고 따로 동의를 받아야 한다."
        }
      ]
    },
    {
      id: 4, slide: 7, code: "CASE 04",
      short: "퇴사자 노트북 견적서",
      headline: "사례 4 · 퇴사자 노트북에 남은 견적서, 그대로 넘겨도 될까요?",
      coverQ: "퇴사한 영업 직원의 노트북을 파일 삭제 없이 신입 직원에게 바로 넘겨주어도 될까요?",
      coverIcon: "laptop",
      pre: "퇴사한 영업 직원의 노트북을 ",
      post: " 신입 직원에게 바로 넘겨주었다.",
      conds: [
        {
          label: "조건 A · 삭제 없이 인계",
          swap: "파일 삭제 없이",
          icons: [["laptop", "퇴사자 PC"], ["doc", "옛 견적서"], ["user", "권한 미정리"]],
          lamps: [1, 1, 0, 0],
          verdict: "red",
          sub: "계정·파일 미정리 금지",
          issue: "퇴사 시 계정 권한과 잔존 파일을 정리했는가.",
          judge: "정리하지 않았다.",
          reason: "담당이 아닌 고객의 연락처·주소 견적서가 그대로 남아 유출 위험이 생긴다."
        },
        {
          label: "조건 B · 초기화·권한 회수",
          swap: "초기화·권한 회수 뒤",
          icons: [["laptop", "초기화 PC"], ["lock", "권한 회수"], ["check", "안전 인계"]],
          lamps: [1, 1, 1, 1],
          verdict: "green",
          sub: "보안 조치 후 지급",
          issue: "이전 자료를 지우고 권한을 회수했는가.",
          judge: "조치했다.",
          reason: "기존 파일을 파기하고 계정을 초기화한 뒤 담당 자료만 새 권한으로 배정하면 가능하다."
        }
      ]
    },
    {
      id: 5, slide: 8, code: "CASE 05",
      short: "명함 번호 광고 문자",
      headline: "사례 5 · 박람회 명함 번호로 보낸 광고 문자, 괜찮을까요?",
      coverQ: "박람회에서 받은 고객 명함 번호로 할인 광고 문자를 보내도 괜찮을까요?",
      coverIcon: "card",
      pre: "박람회에서 받은 고객 명함 번호로 ",
      post: " 보내려 한다.",
      conds: [
        {
          label: "조건 A · 할인 광고 문자",
          swap: "할인 광고 문자를",
          icons: [["card", "상담 명함"], ["mega", "할인 광고"], ["warn", "목적 밖"]],
          lamps: [0, 1, 1, 1],
          verdict: "yellow",
          sub: "따로 광고 동의 필요",
          issue: "상담용 명함을 광고 발송에 쓸 수 있는가.",
          judge: "받은 목적 밖이다.",
          reason: "명함 교환은 상담 연락용이므로 할인 광고 문자는 별도 수신 동의를 먼저 받아야 한다."
        },
        {
          label: "조건 B · 요청 견적 안내",
          swap: "요청한 견적 안내를",
          icons: [["card", "상담 명함"], ["doc", "견적 안내"], ["check", "목적 범위 안"]],
          lamps: [1, 1, 1, 1],
          verdict: "green",
          sub: "받은 목적 범위 안",
          issue: "고객이 명함을 건넨 목적에 맞는가.",
          judge: "목적 범위 안이다.",
          reason: "박람회에서 고객이 직접 요청한 견적 결과를 안내하는 연락은 수집 목적과 같다."
        }
      ]
    },
    {
      id: 6, slide: 9, code: "CASE 06",
      short: "3년 전 상담 기록",
      headline: "사례 6 · 3년 전 상담 기록, 계속 들고 있어도 될까요?",
      coverQ: "3년 전 상담만 하고 계약하지 않은 고객 번호를 엑셀에 계속 두어도 될까요?",
      coverIcon: "clock",
      pre: "3년 전 기록 가운데 ",
      post: " 보관하고 있다.",
      conds: [
        {
          label: "조건 A · 계약 안 된 상담",
          swap: "계약 안 된 고객 번호를 일반 엑셀에",
          icons: [["clock", "3년 경과"], ["doc", "상담 엑셀"], ["trash", "미파기"]],
          lamps: [1, 1, 1, 0],
          verdict: "red",
          sub: "보관 사유 끝남 · 즉시 파기",
          issue: "보관할 이유가 남아 있는가.",
          judge: "남지 않았다.",
          reason: "계약으로 이어지지 않은 상담 정보는 목적이 끝난 뒤 지체 없이 지워야 한다."
        },
        {
          label: "조건 B · 하자보수 분리 보관",
          swap: "하자보수 중인 고객 번호를 잠금 폴더에",
          icons: [["clock", "보수 기간"], ["lock", "분리 보관"], ["check", "기간 관리"]],
          lamps: [1, 1, 1, 1],
          verdict: "green",
          sub: "보수 기간 안 · 만료 시 파기",
          issue: "사후 관리 보관 사유가 남아 있는가.",
          judge: "기간 안이다.",
          reason: "시공 하자보수 응대를 위해 필요한 기간에는 따로 분리해 보관하고 기간이 끝나면 즉시 지운다."
        }
      ]
    }
  ];

  function getCase(id) {
    for (var i = 0; i < CASES.length; i++) {
      if (CASES[i].id === Number(id)) { return CASES[i]; }
    }
    return CASES[2];
  }

  /* ISO 7010 / 3864-4 inspired safety sign SVG builder */
  function signSvg(verdict, size) {
    var s = size || 96;
    if (verdict === "green") {
      return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 100 100" aria-hidden="true">' +
        '<circle cx="50" cy="50" r="45" fill="#0E7C3A" stroke="#141920" stroke-width="5"/>' +
        '<path d="M29 52 L44 67 L73 35" fill="none" stroke="#FFFFFF" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>' +
        '</svg>';
    }
    if (verdict === "yellow") {
      return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 100 100" aria-hidden="true">' +
        '<path d="M50 8 L94 86 Q96 90 91 90 L9 90 Q4 90 6 86 Z" fill="#F2B705" stroke="#141920" stroke-width="6" stroke-linejoin="round"/>' +
        '<rect x="45" y="34" width="10" height="30" rx="4" fill="#141920"/>' +
        '<circle cx="50" cy="76" r="6" fill="#141920"/>' +
        '</svg>';
    }
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 100 100" aria-hidden="true">' +
      '<circle cx="50" cy="50" r="45" fill="#FFFFFF" stroke="#C81E1E" stroke-width="10"/>' +
      '<circle cx="50" cy="50" r="48" fill="none" stroke="#141920" stroke-width="2.5"/>' +
      '<line x1="20" y1="20" x2="80" y2="80" stroke="#C81E1E" stroke-width="11" stroke-linecap="round"/>' +
      '</svg>';
  }

  /* Crisp geometric pictogram SVG builder */
  function iconSvg(name, size, stroke) {
    var s = size || 36;
    var c = stroke || "#141920";
    var paths = {
      phone: '<rect x="11" y="4" width="14" height="28" rx="2.5"/><line x1="15" y1="27" x2="21" y2="27"/>',
      chat: '<path d="M5 7 H31 V24 H15 L8 30 V24 H5 Z"/><line x1="11" y1="13" x2="25" y2="13"/><line x1="11" y1="18" x2="20" y2="18"/>',
      users: '<circle cx="13" cy="12" r="4.5"/><path d="M5 29 C5 22 21 22 21 29"/><circle cx="24" cy="13" r="3.5"/><path d="M22 28 C22 23 31 23 31 28"/>',
      user: '<circle cx="18" cy="12" r="5"/><path d="M8 30 C8 22 28 22 28 30"/>',
      lock: '<rect x="8" y="16" width="20" height="15" rx="2"/><path d="M12 16 V11 A6 6 0 0 1 24 11 V16"/><circle cx="18" cy="23.5" r="2" fill="' + c + '"/>',
      camera: '<rect x="4" y="10" width="28" height="20" rx="2.5"/><path d="M12 10 L14.5 6 H21.5 L24 10"/><circle cx="18" cy="20" r="5"/>',
      globe: '<circle cx="18" cy="18" r="13"/><ellipse cx="18" cy="18" rx="6" ry="13"/><line x1="5" y1="18" x2="31" y2="18"/>',
      warn: '<path d="M18 5 L32 30 H4 Z"/><line x1="18" y1="14" x2="18" y2="22"/><circle cx="18" cy="26" r="1.4" fill="' + c + '"/>',
      ban: '<circle cx="18" cy="18" r="13" stroke="#C81E1E"/><line x1="9" y1="9" x2="27" y2="27" stroke="#C81E1E"/>',
      doc: '<path d="M9 4 H22 L28 10 V32 H9 Z"/><path d="M22 4 V10 H28"/><line x1="13" y1="17" x2="24" y2="17"/><line x1="13" y1="23" x2="22" y2="23"/>',
      truck: '<rect x="4" y="10" width="18" height="15"/><path d="M22 14 H28 L32 19 V25 H22 Z"/><circle cx="10" cy="27" r="3"/><circle cx="26" cy="27" r="3"/>',
      home: '<path d="M5 17 L18 6 L31 17"/><path d="M9 15 V30 H27 V15"/><rect x="15" y="21" width="6" height="9"/>',
      store: '<path d="M5 14 L8 6 H28 L31 14 Z"/><path d="M7 14 V30 H29 V14"/><rect x="14" y="21" width="8" height="9"/>',
      mega: '<path d="M6 15 H12 L27 8 V28 L12 21 H6 Z"/><path d="M10 21 L12 29 H16 L14 21"/>',
      laptop: '<rect x="7" y="7" width="22" height="16" rx="1.5"/><path d="M3 26 H33 L30 30 H6 Z"/>',
      check: '<circle cx="18" cy="18" r="13" stroke="#0E7C3A"/><path d="M11 18.5 L16 23.5 L25 13" stroke="#0E7C3A"/>',
      card: '<rect x="4" y="8" width="28" height="20" rx="2.5"/><circle cx="12" cy="17" r="3"/><line x1="18" y1="14" x2="28" y2="14"/><line x1="18" y1="20" x2="26" y2="20"/>',
      clock: '<circle cx="18" cy="18" r="13"/><path d="M18 10 V18 L24 21"/>',
      trash: '<line x1="6" y1="10" x2="30" y2="10"/><path d="M13 10 V6 H23 V10"/><path d="M9 10 L11 31 H25 L27 10"/><line x1="15" y1="15" x2="15" y2="26"/><line x1="21" y1="15" x2="21" y2="26"/>',
      shield: '<path d="M18 4 L30 9 V18 C30 25 24 30 18 32 C12 30 6 25 6 18 V9 Z"/><path d="M13 18 L17 22 L24 14"/>'
    };
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 36 36" fill="none" stroke="' + c + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (paths[name] || paths.doc) + '</svg>';
  }

  function clampVote(v) {
    var n = parseInt(String(v).replace(/[^0-9-]/g, ""), 10);
    if (isNaN(n) || n < 0) { return 0; }
    if (n > 99) { return 99; }
    return n;
  }

  function calcStats(caseId, g, y, r) {
    var c = getCase(caseId);
    var ans = c.conds[0].verdict;
    var total = g + y + r;
    var right = ans === "green" ? g : (ans === "yellow" ? y : r);
    var wrong = total - right;
    var rightPct = total > 0 ? Math.round(right * 100 / total) : 0;
    var wrongPct = total > 0 ? (100 - rightPct) : 0;
    return { total: total, right: right, wrong: wrong, rightPct: rightPct, wrongPct: wrongPct, ans: ans };
  }

  function diagVerdict(lamps) {
    var off = 0;
    for (var i = 0; i < 4; i++) { if (!lamps[i]) { off++; } }
    if (off === 0) { return { verdict: "green", off: 0, sub: "네 기준 모두 충족", desc: "수집 목적·위탁 범위·접근 보호·파기 기준이 모두 켜져 있어 업무 범위 안에서 진행합니다." }; }
    if (!lamps[2] || !lamps[3] || off >= 2) {
      return { verdict: "red", off: off, sub: "즉시 중단·시정 필요", desc: "보호 조치나 파기 기준이 꺼졌거나 두 가지 이상 어긋났습니다. 지금 상태로 진행할 수 없습니다." };
    }
    return { verdict: "yellow", off: off, sub: "따로 동의 필요", desc: "목적 밖 이용이거나 제3자 제공에 해당합니다. 알리고 별도 동의를 먼저 받아야 진행합니다." };
  }

  function readCaseRecord(id, keptFallback) {
    var sh = shGet("case_" + id, null);
    var kp = keptFallback || null;
    var pick = null;
    if (sh && kp) { pick = (sh.t || 0) >= (kp.t || 0) ? sh : kp; }
    else { pick = sh || kp; }
    if (!pick || typeof pick !== "object") {
      return { t: 0, g: 0, y: 0, r: 0, stage: "vote", cond: 0 };
    }
    var st = (pick.stage === "locked" || pick.stage === "open") ? pick.stage : "vote";
    var g = clampVote(pick.g), y = clampVote(pick.y), r = clampVote(pick.r);
    if (g + y + r === 0) { st = "vote"; }
    return { t: Number(pick.t) || 0, g: g, y: y, r: r, stage: st, cond: pick.cond ? 1 : 0 };
  }

  function collectCases(snapMap) {
    var out = {};
    for (var i = 1; i <= 6; i++) {
      out[i] = readCaseRecord(i, snapMap ? snapMap[i] : null);
    }
    return out;
  }

  function weakestCase(map) {
    var best = null;
    for (var i = 1; i <= 6; i++) {
      var rec = map[i];
      if (!rec || rec.stage === "vote") { continue; }
      var st = calcStats(i, rec.g, rec.y, rec.r);
      if (st.total <= 0) { continue; }
      var rate = st.wrong / st.total;
      if (!best || rate > best.rate + 1e-9 || (Math.abs(rate - best.rate) < 1e-9 && st.wrong > best.wrong)) {
        best = { id: i, rate: rate, wrong: st.wrong, wrongPct: st.wrongPct, total: st.total, src: "local" };
      }
    }
    if (!best) {
      return { id: 3, rate: 0, wrong: 0, wrongPct: 0, total: 0, src: "default" };
    }
    return best;
  }

  function summarizeAll(map) {
    var done = 0, total = 0, right = 0;
    for (var i = 1; i <= 6; i++) {
      var rec = map[i];
      if (rec && rec.stage !== "vote" && (rec.g + rec.y + rec.r) > 0) {
        done++;
        var st = calcStats(i, rec.g, rec.y, rec.r);
        total += st.total;
        right += st.right;
      }
    }
    var rightPct = total > 0 ? Math.round(right * 100 / total) : 0;
    var wk = weakestCase(map);
    return { done: done, total: total, right: right, wrong: total - right, rightPct: rightPct, wrongPct: total > 0 ? (100 - rightPct) : 0, weak: wk.src === "local" ? wk.id : 0, weakPct: wk.wrongPct };
  }

  window.D63 = {
    NS: NS,
    META_DEFAULT: META_DEFAULT,
    QUESTIONS: QUESTIONS,
    CLEANS: CLEANS,
    VERDICT_META: VERDICT_META,
    CASES: CASES,
    getCase: getCase,
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    shClearAll: shClearAll,
    signSvg: signSvg,
    iconSvg: iconSvg,
    clampVote: clampVote,
    calcStats: calcStats,
    diagVerdict: diagVerdict,
    readCaseRecord: readCaseRecord,
    collectCases: collectCases,
    weakestCase: weakestCase,
    summarizeAll: summarizeAll
  };
}(window, document));

/* Part 2: Probe helpers, layout/text validators, demo loader, and shared Case controller */
(function (window, document) {
  "use strict";
  var D63 = window.D63;
  var PH = window.PH;

  D63.tap = function (sel) {
    var el = document.querySelector(sel);
    if (!el) { return false; }
    if (el.disabled) { return false; }
    if (typeof el.click === "function") { el.click(); }
    else { el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true })); }
    return true;
  };

  D63.probe = function () {
    var base = typeof D63._probe === "function" ? D63._probe() : "none";
    var errCount = window.__ihErr ? window.__ihErr.length : 0;
    return base + " err=" + errCount;
  };

  D63.zero = function () {
    D63.shClearAll();
    if (typeof D63._zero === "function") { D63._zero(); }
    return "ok";
  };

  D63.loadDemo = function () {
    var now = Date.now();
    var demo = {
      1: { t: now, g: 6, y: 9, r: 5, stage: "open", cond: 0 },
      2: { t: now, g: 9, y: 8, r: 3, stage: "open", cond: 0 },
      3: { t: now, g: 12, y: 5, r: 3, stage: "open", cond: 0 },
      4: { t: now, g: 2, y: 4, r: 14, stage: "open", cond: 0 },
      5: { t: now, g: 4, y: 10, r: 6, stage: "open", cond: 0 },
      6: { t: now, g: 5, y: 11, r: 4, stage: "open", cond: 0 }
    };
    for (var i = 1; i <= 6; i++) {
      D63.shSet("case_" + i, demo[i]);
    }
    D63.shSet("clean", { t: now, v: [true, true, true] });
    if (typeof D63._refresh === "function") { D63._refresh(); }
    return "demo";
  };

  D63.checkLayout = function () {
    var errs = [];
    if (document.documentElement.scrollWidth > 1280) { errs.push("sw=" + document.documentElement.scrollWidth); }
    if (document.documentElement.scrollHeight > 720) { errs.push("sh=" + document.documentElement.scrollHeight); }
    var app = document.getElementById("app");
    if (!app) { return "no-app"; }
    var boxes = Array.prototype.slice.call(app.querySelectorAll("[data-box]")).filter(function (el) {
      var cs = window.getComputedStyle(el);
      return cs.display !== "none" && cs.visibility !== "hidden" && el.offsetWidth > 0 && el.offsetHeight > 0;
    });
    var rects = [];
    for (var i = 0; i < boxes.length; i++) {
      var r = boxes[i].getBoundingClientRect();
      var nm = boxes[i].getAttribute("data-box") || ("b" + i);
      if (r.left < -1 || r.top < -1 || r.right > 1281 || r.bottom > 721) {
        errs.push("out:" + nm + "(" + Math.round(r.left) + "," + Math.round(r.top) + "," + Math.round(r.right) + "," + Math.round(r.bottom) + ")");
      }
      if (boxes[i].scrollWidth > boxes[i].clientWidth + 2) {
        errs.push("ovx:" + nm + "(" + boxes[i].scrollWidth + ">" + boxes[i].clientWidth + ")");
      }
      if (boxes[i].scrollHeight > boxes[i].clientHeight + 2) {
        errs.push("ovy:" + nm + "(" + boxes[i].scrollHeight + ">" + boxes[i].clientHeight + ")");
      }
      rects.push({ el: boxes[i], nm: nm, r: r });
    }
    for (var a = 0; a < rects.length; a++) {
      for (var b = a + 1; b < rects.length; b++) {
        if (rects[a].el.contains(rects[b].el) || rects[b].el.contains(rects[a].el)) { continue; }
        var ra = rects[a].r, rb = rects[b].r;
        var ox = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left);
        var oy = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
        if (ox > 2 && oy > 2) {
          errs.push("ov:" + rects[a].nm + "+" + rects[b].nm);
        }
      }
    }
    return errs.length ? errs.join(",") : "ok";
  };

  D63.checkSmallText = function () {
    var app = document.getElementById("app");
    if (!app) { return -1; }
    var all = app.querySelectorAll("*");
    var bad = 0;
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el.closest("svg") || el.tagName === "SVG" || el.tagName === "SCRIPT" || el.tagName === "STYLE") { continue; }
      if (el.classList.contains("s-code") || el.classList.contains("s-micro") || el.closest(".s-code, .s-micro")) { continue; }
      if (el.closest(".s-shutter.is-open")) { continue; }
      var cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") { continue; }
      var hasText = false;
      if (el.tagName === "INPUT" || el.tagName === "TEXTAREA") { hasText = true; }
      else {
        for (var n = 0; n < el.childNodes.length; n++) {
          if (el.childNodes[n].nodeType === 3 && el.childNodes[n].nodeValue.trim().length > 0) {
            hasText = true;
            break;
          }
        }
      }
      if (!hasText) { continue; }
      var fs = parseFloat(cs.fontSize);
      if (fs < 17.5) { bad++; }
    }
    return bad;
  };

  D63.renderDots = function (container, activeCaseId) {
    if (!container) { return; }
    var map = D63.collectCases();
    var html = "";
    for (var i = 1; i <= 6; i++) {
      var cls = "s-micro";
      if (i === activeCaseId) { cls += " is-cur"; }
      else if (map[i] && map[i].stage !== "vote") { cls += " is-done"; }
      html += '<span class="' + cls + '">' + i + '</span>';
    }
    container.innerHTML = html;
  };

  /* Shared Case Slide Mount (Slides 4~9) */
  D63.mountCase = function (caseId) {
    var data = D63.getCase(caseId);
    var app = document.getElementById("app");

    app.innerHTML =
      '<header class="s-top" data-box="top">' +
        '<div class="s-top-left">' +
          '<span class="s-code">' + data.code + ' / 06</span>' +
          '<h1 class="s-title">' + data.headline + '</h1>' +
        '</div>' +
        '<div class="s-top-right"><div id="top-dots" class="s-dots"></div></div>' +
      '</header>' +
      '<section class="s-plate c-banner" data-box="banner">' +
        '<div id="pic-strip" class="c-pictos"></div>' +
        '<div class="c-sent-box">' +
          '<p id="case-sentence" class="c-sentence"></p>' +
          '<div class="c-cond-bar">' +
            '<button type="button" id="cond-0" class="c-cond-btn">' + data.conds[0].label + '</button>' +
            '<button type="button" id="cond-1" class="c-cond-btn is-alt">' + data.conds[1].label + '</button>' +
            '<span id="cond-hint" class="c-cond-hint"></span>' +
          '</div>' +
        '</div>' +
      '</section>' +
      '<section class="s-plate c-vote-col" data-box="votes">' +
        '<div class="c-col-head">' +
          '<span class="c-col-title">1단계 · 방이 든 손 수</span>' +
          '<span id="vote-total" class="c-total">합계 0명</span>' +
        '</div>' +
        '<div class="c-vote-rows">' +
          '<div class="v-row r-green">' +
            '<div class="v-who">' + D63.signSvg("green", 34) + '<span class="v-name">가능</span></div>' +
            '<div class="v-ctrl">' +
              '<button type="button" id="g-dec" class="v-step" aria-label="가능 1 감소">−</button>' +
              '<input id="in-g" class="v-inp" type="text" inputmode="numeric" maxlength="2" value="0" autocomplete="off" spellcheck="false" aria-label="가능 손 수">' +
              '<button type="button" id="g-inc" class="v-step" aria-label="가능 1 증가">+</button>' +
              '<button type="button" id="g-inc5" class="v-step is-plus5">+5</button>' +
            '</div>' +
          '</div>' +
          '<div class="v-row r-yellow">' +
            '<div class="v-who">' + D63.signSvg("yellow", 34) + '<span class="v-name">조건부</span></div>' +
            '<div class="v-ctrl">' +
              '<button type="button" id="y-dec" class="v-step" aria-label="조건부 1 감소">−</button>' +
              '<input id="in-y" class="v-inp" type="text" inputmode="numeric" maxlength="2" value="0" autocomplete="off" spellcheck="false" aria-label="조건부 손 수">' +
              '<button type="button" id="y-inc" class="v-step" aria-label="조건부 1 증가">+</button>' +
              '<button type="button" id="y-inc5" class="v-step is-plus5">+5</button>' +
            '</div>' +
          '</div>' +
          '<div class="v-row r-red">' +
            '<div class="v-who">' + D63.signSvg("red", 34) + '<span class="v-name">불가</span></div>' +
            '<div class="v-ctrl">' +
              '<button type="button" id="r-dec" class="v-step" aria-label="불가 1 감소">−</button>' +
              '<input id="in-r" class="v-inp" type="text" inputmode="numeric" maxlength="2" value="0" autocomplete="off" spellcheck="false" aria-label="불가 손 수">' +
              '<button type="button" id="r-inc" class="v-step" aria-label="불가 1 증가">+</button>' +
              '<button type="button" id="r-inc5" class="v-step is-plus5">+5</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="c-actions">' +
          '<button type="button" id="btn-lock" class="s-btn is-blue">손 수 잠그기</button>' +
          '<button type="button" id="btn-unlock-edit" class="s-btn is-ghost s-hide">수정</button>' +
          '<button type="button" id="btn-reveal" class="s-btn is-yellow">판정 열기</button>' +
          '<span id="open-badge" class="s-pill v-green s-hide">판정 열림 · 낱말 변경</span>' +
          '<button type="button" id="btn-reset" class="s-btn is-ghost is-reset">처음으로</button>' +
        '</div>' +
        '<div id="room-bar" class="c-room-bar"></div>' +
      '</section>' +
      '<section class="s-plate c-verdict-col" data-box="verdict">' +
        '<div id="verdict-body" class="c-verdict-body">' +
          '<div id="verdict-head" class="c-v-head v-green">' +
            '<div id="verdict-icon" class="c-v-icon s-pop"></div>' +
            '<div class="c-v-text">' +
              '<div class="c-v-top">' +
                '<span id="verdict-word" class="c-v-word"></span>' +
                '<span id="verdict-delta" class="s-pill v-blue s-hide"></span>' +
              '</div>' +
              '<div id="verdict-sub" class="c-v-sub"></div>' +
            '</div>' +
          '</div>' +
          '<div id="lamps" class="c-lamps"></div>' +
          '<div id="verdict-reason" class="c-reason"></div>' +
        '</div>' +
        '<div id="shutter" class="s-shutter">' +
          '<div class="s-shutter-ico">' + D63.iconSvg("lock", 40, "#F2B705") + '</div>' +
          '<div id="shutter-title" class="s-shutter-title">판정 표지 잠김</div>' +
          '<div id="shutter-desc" class="s-shutter-desc">왼쪽에서 방이 든 손의 수를 먼저 적어 잠가야 가림막이 열립니다.</div>' +
          '<div id="shutter-badge" class="s-shutter-badge">1단계 · 손 수를 적으세요</div>' +
        '</div>' +
      '</section>';

    var key = "case_" + caseId;
    var keptInit = PH ? PH.kept(key, null) : null;
    var S = D63.readCaseRecord(caseId, keptInit);
    if (keptInit && (keptInit.t || 0) > 0 && !D63.shGet(key, null)) {
      D63.shSet(key, { t: S.t, g: S.g, y: S.y, r: S.r, stage: S.stage, cond: S.cond });
    }
    S.armed = false;
    window.S = S;

    var elDots = document.getElementById("top-dots");
    var elPic = document.getElementById("pic-strip");
    var elSent = document.getElementById("case-sentence");
    var btnC0 = document.getElementById("cond-0");
    var btnC1 = document.getElementById("cond-1");
    var elHint = document.getElementById("cond-hint");
    var elTotal = document.getElementById("vote-total");
    var inG = document.getElementById("in-g");
    var inY = document.getElementById("in-y");
    var inR = document.getElementById("in-r");
    var btnLock = document.getElementById("btn-lock");
    var btnEdit = document.getElementById("btn-unlock-edit");
    var btnReveal = document.getElementById("btn-reveal");
    var elOpenBadge = document.getElementById("open-badge");
    var btnReset = document.getElementById("btn-reset");
    var elRoomBar = document.getElementById("room-bar");
    var elVHead = document.getElementById("verdict-head");
    var elVIcon = document.getElementById("verdict-icon");
    var elVWord = document.getElementById("verdict-word");
    var elVSub = document.getElementById("verdict-sub");
    var elVDelta = document.getElementById("verdict-delta");
    var elLamps = document.getElementById("lamps");
    var elReason = document.getElementById("verdict-reason");
    var elShutter = document.getElementById("shutter");
    var elShTitle = document.getElementById("shutter-title");
    var elShDesc = document.getElementById("shutter-desc");
    var elShBadge = document.getElementById("shutter-badge");
    var armTimer = null;

    function disarm() {
      if (armTimer && PH && PH.stop) { PH.stop(armTimer); }
      armTimer = null;
      if (S.armed) { S.armed = false; render(); }
    }

    function persist() {
      var rec = { t: Date.now(), g: S.g, y: S.y, r: S.r, stage: S.stage, cond: S.cond };
      S.t = rec.t;
      if (PH && PH.keep) { PH.keep(key, rec); }
      D63.shSet(key, rec);
    }

    function syncInputs(force) {
      if (force || document.activeElement !== inG) { inG.value = String(S.g); }
      if (force || document.activeElement !== inY) { inY.value = String(S.y); }
      if (force || document.activeElement !== inR) { inR.value = String(S.r); }
    }

    function bumpIcon() {
      if (PH && PH.still && PH.still()) { return; }
      elVIcon.classList.add("is-bump");
      PH.wait(30, function () { elVIcon.classList.remove("is-bump"); });
    }

    function render(forceInputs) {
      var cObj = data.conds[S.cond];
      var baseObj = data.conds[0];
      var st = D63.calcStats(caseId, S.g, S.y, S.r);
      var isLocked = S.stage !== "vote";
      var isOpen = S.stage === "open";

      D63.renderDots(elDots, caseId);

      /* Pictograms */
      var pHtml = "";
      for (var i = 0; i < cObj.icons.length; i++) {
        if (i > 0) { pHtml += '<span class="c-pic-arr" aria-hidden="true">→</span>'; }
        pHtml += '<div class="c-pic-step"><div class="c-pic-ico">' + D63.iconSvg(cObj.icons[i][0], 34) + '</div><span class="c-pic-lbl">' + cObj.icons[i][1] + '</span></div>';
      }
      elPic.innerHTML = pHtml;

      /* Sentence with inline Tangle swap button */
      elSent.innerHTML = data.pre +
        '<button type="button" id="inline-swap" class="s-swap' + (S.cond === 1 ? ' is-alt' : '') + '"' + (isOpen ? '' : ' disabled') + '>' + cObj.swap + '</button>' +
        data.post;
      var inlineBtn = document.getElementById("inline-swap");
      if (inlineBtn) {
        inlineBtn.addEventListener("click", function () {
          if (S.stage !== "open") { return; }
          disarm();
          S.cond = S.cond === 0 ? 1 : 0;
          persist();
          render();
          bumpIcon();
        });
      }

      /* Condition switcher buttons */
      btnC0.classList.toggle("is-on", S.cond === 0);
      btnC1.classList.toggle("is-on", S.cond === 1);
      btnC0.disabled = !isOpen;
      btnC1.disabled = !isOpen;
      elHint.textContent = isOpen ? "낱말을 눌러 바꿔 보세요" : "열린 뒤 낱말 변경 가능";

      /* Votes */
      syncInputs(!!forceInputs);
      elTotal.textContent = "합계 " + st.total + "명";
      var stepIds = ["g-dec", "g-inc", "g-inc5", "y-dec", "y-inc", "y-inc5", "r-dec", "r-inc", "r-inc5"];
      for (var k = 0; k < stepIds.length; k++) {
        document.getElementById(stepIds[k]).disabled = isLocked;
      }
      inG.disabled = isLocked;
      inY.disabled = isLocked;
      inR.disabled = isLocked;

      /* Action buttons */
      btnLock.classList.toggle("s-hide", isLocked);
      btnLock.disabled = st.total <= 0;
      btnEdit.classList.toggle("s-hide", S.stage !== "locked");
      btnReveal.classList.toggle("s-hide", isOpen);
      btnReveal.disabled = S.stage !== "locked";
      elOpenBadge.classList.toggle("s-hide", !isOpen);

      btnReset.textContent = S.armed ? "한 번 더 눌러 초기화" : "처음으로";
      btnReset.classList.toggle("is-armed", S.armed);

      /* Room bar */
      if (!isOpen) {
        elRoomBar.innerHTML = '<div class="c-bar-txt">' +
          (S.stage === "locked" ? ('손 수 잠김 (' + st.total + '명) · 판정 표지 열기를 누르세요') : '손 수를 1명 이상 적고 잠가야 판정이 열립니다') +
          '</div>';
      } else {
        var gp = st.total ? (S.g * 100 / st.total) : 0;
        var yp = st.total ? (S.y * 100 / st.total) : 0;
        var rp = st.total ? (100 - gp - yp) : 0;
        elRoomBar.innerHTML =
          '<div class="c-bar-track">' +
            '<div class="c-bar-seg b-g" style="width:' + gp + '%"></div>' +
            '<div class="c-bar-seg b-y" style="width:' + yp + '%"></div>' +
            '<div class="c-bar-seg b-r" style="width:' + rp + '%"></div>' +
          '</div>' +
          '<div class="c-bar-txt s-num">방의 손 · 맞힘 ' + st.right + '명(' + st.rightPct + '%) · 빗나감 ' + st.wrong + '명(' + st.wrongPct + '%)</div>';
      }

      /* Verdict body */
      var vm = D63.VERDICT_META[cObj.verdict];
      elVHead.className = "c-v-head " + vm.cls;
      elVIcon.innerHTML = D63.signSvg(cObj.verdict, 100);
      elVWord.textContent = vm.word;
      elVSub.textContent = cObj.sub;

      if (S.cond === 1) {
        var bWord = D63.VERDICT_META[baseObj.verdict].word;
        elVDelta.textContent = "낱말 변경: " + bWord + " → " + vm.word;
        elVDelta.classList.remove("s-hide");
      } else {
        elVDelta.classList.add("s-hide");
      }

      /* 4 Judgment Lamps */
      var lHtml = "";
      for (var q = 0; q < 4; q++) {
        var on = !!cObj.lamps[q];
        var changed = S.cond === 1 && (cObj.lamps[q] !== baseObj.lamps[q]);
        lHtml += '<div class="c-lamp' + (on ? '' : ' is-off') + (changed ? ' is-changed' : '') + '">' +
          '<div class="c-lamp-top">' +
            '<span class="s-code ' + (on ? 'is-green' : 'is-red') + '">' + D63.QUESTIONS[q].code + '</span>' +
            '<span class="c-lamp-st">' + (on ? '통과' : '꺼짐') + '</span>' +
          '</div>' +
          '<div class="c-lamp-q">' + D63.QUESTIONS[q].title + '</div>' +
        '</div>';
      }
      elLamps.innerHTML = lHtml;

      /* V07 Reasoning */
      elReason.innerHTML =
        '<div class="c-r-line"><span class="c-r-key">쟁점</span><span>' + cObj.issue + '</span></div>' +
        '<div class="c-r-line"><span class="c-r-key">판단</span><span><strong>' + cObj.judge + '</strong></span></div>' +
        '<div class="c-r-line"><span class="c-r-key">이유</span><span>' + cObj.reason + '</span></div>';

      /* Shutter */
      elShutter.classList.toggle("is-open", isOpen);
      if (S.stage === "locked") {
        elShTitle.textContent = "손 수 잠김 (" + st.total + "명)";
        elShDesc.textContent = "가능 " + S.g + "명 · 조건부 " + S.y + "명 · 불가 " + S.r + "명으로 잠겼습니다.";
        elShBadge.textContent = "2단계 · 판정 표지 열기를 누르세요";
      } else {
        elShTitle.textContent = "판정 표지 잠김";
        elShDesc.textContent = "왼쪽에서 방이 든 손의 수를 먼저 적어 잠가야 가림막이 열립니다.";
        elShBadge.textContent = "1단계 · 손 수를 적으세요";
      }
    }

    function addVote(bucket, delta) {
      if (S.stage !== "vote") { return; }
      disarm();
      S[bucket] = D63.clampVote(S[bucket] + delta);
      persist();
      render(true);
    }

    function bindInput(inp, bucket) {
      inp.addEventListener("input", function () {
        if (S.stage !== "vote") { return; }
        disarm();
        S[bucket] = D63.clampVote(inp.value);
        persist();
        render(false);
      });
      inp.addEventListener("blur", function () {
        inp.value = String(S[bucket]);
      });
    }

    bindInput(inG, "g");
    bindInput(inY, "y");
    bindInput(inR, "r");

    document.getElementById("g-dec").addEventListener("click", function () { addVote("g", -1); });
    document.getElementById("g-inc").addEventListener("click", function () { addVote("g", 1); });
    document.getElementById("g-inc5").addEventListener("click", function () { addVote("g", 5); });
    document.getElementById("y-dec").addEventListener("click", function () { addVote("y", -1); });
    document.getElementById("y-inc").addEventListener("click", function () { addVote("y", 1); });
    document.getElementById("y-inc5").addEventListener("click", function () { addVote("y", 5); });
    document.getElementById("r-dec").addEventListener("click", function () { addVote("r", -1); });
    document.getElementById("r-inc").addEventListener("click", function () { addVote("r", 1); });
    document.getElementById("r-inc5").addEventListener("click", function () { addVote("r", 5); });

    btnLock.addEventListener("click", function () {
      if (S.stage !== "vote" || (S.g + S.y + S.r) <= 0) { return; }
      disarm();
      S.stage = "locked";
      persist();
      render(true);
    });

    btnEdit.addEventListener("click", function () {
      if (S.stage !== "locked") { return; }
      disarm();
      S.stage = "vote";
      persist();
      render(true);
    });

    btnReveal.addEventListener("click", function () {
      if (S.stage !== "locked") { return; }
      disarm();
      S.stage = "open";
      persist();
      render(true);
    });

    btnC0.addEventListener("click", function () {
      if (S.stage !== "open" || S.cond === 0) { return; }
      disarm();
      S.cond = 0;
      persist();
      render();
      bumpIcon();
    });

    btnC1.addEventListener("click", function () {
      if (S.stage !== "open" || S.cond === 1) { return; }
      disarm();
      S.cond = 1;
      persist();
      render();
      bumpIcon();
    });

    btnReset.addEventListener("click", function () {
      if (!S.armed) {
        S.armed = true;
        render();
        if (PH && PH.still && !PH.still()) {
          armTimer = PH.wait(4000, disarm);
        }
        return;
      }
      disarm();
      S.g = 0; S.y = 0; S.r = 0; S.stage = "vote"; S.cond = 0; S.t = Date.now();
      if (PH && PH.keep) { PH.keep(key, null); }
      D63.shSet(key, { t: S.t, g: 0, y: 0, r: 0, stage: "vote", cond: 0 });
      render(true);
    });

    D63.setVotes = function (g, y, r) {
      S.g = D63.clampVote(g);
      S.y = D63.clampVote(y);
      S.r = D63.clampVote(r);
      persist();
      render(true);
      return "ok";
    };

    D63.typeVote = function (bucket, raw) {
      var map = { g: inG, y: inY, r: inR };
      var el = map[bucket];
      if (!el) { return false; }
      el.value = String(raw);
      el.dispatchEvent(new Event("input", { bubbles: true }));
      return S[bucket];
    };

    D63._zero = function () {
      disarm();
      S.g = 0; S.y = 0; S.r = 0; S.stage = "vote"; S.cond = 0; S.t = 0;
      if (PH && PH.keep) { PH.keep(key, null); }
      render(true);
    };

    D63._probe = function () {
      var cObj = data.conds[S.cond];
      var st = D63.calcStats(caseId, S.g, S.y, S.r);
      var off = 0;
      for (var i = 0; i < 4; i++) { if (!cObj.lamps[i]) { off++; } }
      return "case=" + caseId +
        ";stage=" + S.stage +
        ";cond=" + S.cond +
        ";votes=" + S.g + "," + S.y + "," + S.r +
        ";total=" + st.total +
        ";verdict=" + cObj.verdict +
        ";lamps=" + cObj.lamps.join(",") +
        ";off=" + off +
        ";wrong=" + st.wrong +
        ";wrongPct=" + st.wrongPct;
    };

    if (PH && PH.onShow) {
      PH.onShow(function () {
        var fresh = D63.readCaseRecord(caseId, PH.kept(key, null));
        if (fresh.t > S.t) {
          S.g = fresh.g; S.y = fresh.y; S.r = fresh.r; S.stage = fresh.stage; S.cond = fresh.cond; S.t = fresh.t;
        }
        render(true);
      });
    }
    if (PH && PH.onHide) {
      PH.onHide(function () { disarm(); });
    }

    render(true);
  };
}(window, document));
