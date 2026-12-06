/* 덱 078 공통 자료 · 상태 공유 · 확인 식 도우미 */
(function () {
  var NS = "d078.";
  var mem = {};

  var DATA = {
    service: "손끝하루",
    presenter: "서지연",
    period: "2027.03.09 ~ 03.19",
    meetingDate: "2027년 3월 26일",
    targetQuarter: "2027년 2분기",
    disclosure: "이 덱의 서비스(손끝하루), 인터뷰 참여자, 팀원과 수치는 지어낸 예시입니다.",
    members: [
      { id: "ceo",  short: "대표",    label: "대표 한도윤" },
      { id: "pm1",  short: "PM1",    label: "PM 강서현" },
      { id: "pm2",  short: "PM2",    label: "PM 임재우" },
      { id: "des1", short: "디자인1", label: "디자이너 오유진" },
      { id: "des2", short: "디자인2", label: "디자이너 배민기" },
      { id: "dev1", short: "개발1",   label: "개발자 정현수" },
      { id: "dev2", short: "개발2",   label: "개발자 신아름" },
      { id: "mkt",  short: "마케터",  label: "마케터 조은채" }
    ],
    stages: [
      { id: "s1", num: "1단계", name: "수업 탐색", short: "탐색", sub: "목록·필터" },
      { id: "s2", num: "2단계", name: "수업 상세", short: "상세", sub: "소개·후기·위치" },
      { id: "s3", num: "3단계", name: "날짜 고르기", short: "날짜", sub: "날짜·시간·인원" },
      { id: "s4", num: "4단계", name: "결제 화면", short: "결제", sub: "결제·환불 확인" },
      { id: "s5", num: "5단계", name: "예약 확정", short: "확정", sub: "완료·일정 안내" }
    ],
    users: [
      {
        id: "P01", name: "김민서", age: 29, job: "회계팀 대리",
        cls: "도예 물레", party: "친구 2인", companion: "group",
        when: "3/10 19:00", stop: "s3", issues: ["p_date"],
        peerSummary: "친구에게 토요일 2시 물으려 캡처 전송 뒤 미복귀",
        quote: "토요일 2시가 괜찮은지 친구한테 물으려고 화면을 캡처해 메신저로 보냈는데, 답장 기다리다 잠들고 다음 날엔 잊어버렸어요."
      },
      {
        id: "P02", name: "박준호", age: 33, job: "물류 기획",
        cls: "가죽 카드지갑", party: "연인 2인", companion: "group",
        when: "3/10 20:30", stop: "s3", issues: ["p_date", "p_info"],
        peerSummary: "연인 교대근무표 확인하러 나간 뒤 공방을 못 찾음",
        quote: "여자친구 교대근무표를 보고 골라야 해서 날짜 화면에서 나왔죠. 나중에 다시 열었을 땐 어느 공방이었는지 못 찾겠더라고요."
      },
      {
        id: "P03", name: "이수진", age: 27, job: "초등교사",
        cls: "프랑스 자수", party: "친언니 2인", companion: "group",
        when: "3/11 19:30", stop: "s3", issues: ["p_date"],
        peerSummary: "친언니에게 가능 요일 둘을 적어 보내고 창을 닫음",
        quote: "언니랑 갈 거라 가능한 요일 두 개를 적어 보내고 창을 닫았어요. 공유 링크를 누르면 그 날짜가 바로 열렸으면 돌아왔을 텐데요."
      },
      {
        id: "P04", name: "최태현", age: 36, job: "건축 설비",
        cls: "목공 도마", party: "동료 3인", companion: "group",
        when: "3/12 12:00", stop: "s3", issues: ["p_date", "p_pay"],
        peerSummary: "동료 셋 단체방에 시간대 세 개를 손으로 쳐서 투표",
        quote: "셋이 날짜 맞추기가 제일 어려워요. 단체방에 시간대 세 개를 손으로 쳐서 올리고 투표 기다리다가 그 주가 그냥 지나갔습니다."
      },
      {
        id: "P05", name: "정하은", age: 24, job: "대학원생",
        cls: "베이킹 휘낭시에", party: "동기 2인", companion: "group",
        when: "3/12 18:00", stop: "s3", issues: ["p_date", "p_info"],
        peerSummary: "2인 즉시 결제 부담에 친구와 메신저 상의하다 잊음",
        quote: "2인 신청하면 바로 결제해야 해서 망설였어요. 친구한테 돈부터 걷을지 날짜부터 정할지 얘기하다가 앱을 아예 까먹었네요."
      },
      {
        id: "P06", name: "윤도윤", age: 31, job: "영상 편집",
        cls: "필름 사진 현상", party: "선배 2인", companion: "group",
        when: "3/13 15:00", stop: "s3", issues: ["p_date"],
        peerSummary: "선배 일요일 일정 확인 뒤 돌아오니 수업이 안 남아 있음",
        quote: "선배가 일요일 오후 되는지 확인하려고 메신저로 넘어갔는데, 돌아와 보니 골라 둔 수업이 장바구니에도 안 남아 있더군요."
      },
      {
        id: "P07", name: "강지우", age: 41, job: "약사",
        cls: "수채화 드로잉", party: "혼자 1인", companion: "solo",
        when: "3/14 14:00", stop: "s1", issues: ["p_info"],
        peerSummary: "평일 저녁 시간 필터 부재로 탐색 중 포기",
        quote: "평일 저녁 7시 이후만 보고 싶은데 시간 필터가 없어서 일일이 눌러 봐야 했어요. 다섯 개쯤 열어 보고 지쳐서 그만뒀습니다."
      },
      {
        id: "P08", name: "한소연", age: 28, job: "간호사",
        cls: "향수 조향", party: "친구 2인", companion: "group",
        when: "3/15 16:00", stop: "s3", issues: ["p_date"],
        peerSummary: "친구에게 토요일 4시 묻고 늦은 답장 사이 잔여석 마감",
        quote: "제가 먼저 시간표를 훑고 친구한테 토요일 4시 어때 하고 보냈어요. 친구가 밤늦게 된다고 했는데 그땐 이미 자리가 찼더라고요."
      },
      {
        id: "P09", name: "오현우", age: 34, job: "기계 설계",
        cls: "스테인드글라스", party: "아내 2인", companion: "group",
        when: "3/16 19:00", stop: "s4", issues: ["p_date", "p_pay"],
        peerSummary: "결제 직전 3일 전 환불 불가 문구 보고 닫음",
        quote: "날짜는 겨우 맞췄는데 결제 직전에 3일 전부터 환불 불가를 보고 멈칫했어요. 일정 바뀔까 봐 다음 주에 다시 보자 하고 닫았습니다."
      },
      {
        id: "P10", name: "송예린", age: 26, job: "편집 디자이너",
        cls: "라탄 바구니", party: "혼자 1인", companion: "solo",
        when: "3/17 20:00", stop: "s4", issues: ["p_info", "p_pay"],
        peerSummary: "결제 단계에서 갑자기 붙은 재료비 만 원에 이탈",
        quote: "수강료 4만 5천 원만 보고 들어왔는데 결제 단계에서 재료비 만 원이 붙더라고요. 미리 적혀 있었으면 괜찮았을 텐데 기분이 꺾였어요."
      },
      {
        id: "P11", name: "임재민", age: 38, job: "회계사",
        cls: "가죽 필통", party: "혼자 1인", companion: "solo",
        when: "3/18 12:30", stop: "s2", issues: ["p_info"],
        peerSummary: "초보 난이도·복장 안내 누락으로 상세에서 닫음",
        quote: "처음 해 보는 사람도 두 시간 안에 끝낼 수 있는지, 옷에 뭐가 묻는지 안 적혀 있더군요. 문의 남기기 번거로워 창을 내렸습니다."
      },
      {
        id: "P12", name: "배서윤", age: 30, job: "인사 담당",
        cls: "플라워 센터피스", party: "어머니 2인", companion: "group",
        when: "3/19 19:30", stop: "s4", issues: ["p_date", "p_pay"],
        peerSummary: "어머니 일정 조율 뒤 새 카드 등록 중 지갑 찾다 중단",
        quote: "어머니 일정 맞추고 겨우 결제 화면까지 왔는데 새 카드를 등록해야 해서 지갑 찾으러 일어났다가 그대로 밤이 지나 버렸습니다."
      }
    ],
    questions: [
      {
        id: "q1", label: "Q1 누구와 찾았나",
        ask: "\"어떤 수업을 누구와 갈 생각으로 앱을 여셨나요?\"",
        note: "열두 명 중 아홉은 친구·연인·동료·가족과 함께 갈 수업을 찾았습니다. 혼자 신청하려던 분은 세 명이었습니다."
      },
      {
        id: "q2", label: "Q2 어디서 멈췄나",
        ask: "\"어느 화면에서 손이 멈췄나요? 그 화면을 지금 다시 열어 볼까요?\"",
        note: "기억에 기대지 않고 앱을 직접 열어 멈춘 화면을 짚게 한 뒤, 그때의 생각을 쪽지 한 장씩 적었습니다."
      },
      {
        id: "q3", label: "Q3 닫은 뒤 무엇을",
        ask: "\"앱을 닫고 바로 다음 5분 동안 무엇을 하셨나요?\"",
        note: "앱 안에서 끝난 이탈이 아니라, 다른 앱으로 넘어간 뒤 돌아오는 길이 끊긴 사례가 많았습니다."
      }
    ],
    minseoSteps: [
      {
        step: 0, time: "23:04", stageLabel: "수업 탐색",
        screenTitle: "주말 도예 검색 결과",
        quote: "퇴근하고 침대에 누워서 주말에 물레 한번 돌려 보자고 친구랑 얘기한 게 떠올라 검색했어요.",
        obs: "탐색 의도가 분명해 2분 만에 원하는 지역과 가격대의 수업을 찾아냈습니다.",
        gap: "탐색 자체의 마찰은 낮음"
      },
      {
        step: 1, time: "23:06", stageLabel: "수업 상세",
        screenTitle: "성수 흙빚기 2시간 물레",
        quote: "사진이 깔끔하고 집에서 20분 거리라 딱이었어요. 여기로 가자고 속으로 정했죠.",
        obs: "후기·위치·소요 시간을 읽고 이미 수강 의사를 확정했습니다.",
        gap: "수강 의사는 상세에서 이미 확정"
      },
      {
        step: 2, time: "23:07", stageLabel: "날짜 고르기",
        screenTitle: "날짜·인원 선택 (멈춤)",
        quote: "혼자 가는 게 아니니까요. 토요일 2시 괜찮은지 친구한테 먼저 물어야 했어요.",
        obs: "토요일 14:00(잔여 2석)을 눌렀지만 결제 전 친구에게 날짜를 보낼 단추가 없었습니다.",
        gap: "빠진 기능: 일정 공유·좌석 임시 보류"
      },
      {
        step: 3, time: "23:08", stageLabel: "메신저 이탈",
        screenTitle: "캡처 전송 후 대기",
        quote: "앱 안에 날짜만 공유하는 단추가 없더라고요. 캡처해서 메신저에 붙이고 기다리다 잠들었어요.",
        obs: "화면을 캡처해 메신저로 보내는 순간 앱 세션이 끊겼습니다.",
        gap: "외부 메신저 이동 → 복귀 고리 단절"
      },
      {
        step: 4, time: "다음 날 10:15", stageLabel: "미복귀",
        screenTitle: "답장 도착 · 잔여 0석",
        quote: "다음 날 답장 왔을 때 앱 이름도 가물가물하고, 다시 들어가려다 회의 들어가서 끝났어요.",
        obs: "바로 열리는 링크가 없어 재탐색 비용이 생겼고, 그사이 토요일 자리는 마감되었습니다.",
        gap: "재방문 경로 없음 → 예약 포기"
      }
    ],
    problems: [
      {
        id: "p_date", rank: "1위", stageId: "s3", stageName: "날짜 고르기",
        title: "동행과 날짜 맞추러 메신저로 나간 뒤 미복귀",
        shortTitle: "날짜 조율",
        barColor: "#CA8A04", softBg: "#FEF08A", badgeInk: "#713F12"
      },
      {
        id: "p_info", rank: "2위", stageId: "s2", stageName: "수업 상세",
        title: "초보 난이도·준비물·추가 비용이 한눈에 안 보임",
        shortTitle: "수업 정보",
        barColor: "#047857", softBg: "#D1FAE5", badgeInk: "#065F46"
      },
      {
        id: "p_pay", rank: "3위", stageId: "s4", stageName: "결제 화면",
        title: "결제 직전 환불 규정·추가 재료비·카드 등록 부담",
        shortTitle: "결제 부담",
        barColor: "#C2410C", softBg: "#FED7AA", badgeInk: "#7C2D12"
      }
    ],
    proposals: [
      {
        id: "prop1", stageId: "s3", probId: "p_date", stageName: "날짜 고르기",
        title: "일정 후보 공유 + 24시간 임시 보류",
        change: "날짜 화면에 후보 2개 공유 링크를 두고, 동행이 링크로 바로 들어와 확정합니다.",
        effort: "2주 (프론트 1 · 백엔드 1)",
        nextStudy: "시안 프로토타입 5명 사용성 시험 (4월 둘째 주)"
      },
      {
        id: "prop2", stageId: "s2", probId: "p_info", stageName: "수업 상세",
        title: "상세 상단 '초보·준비물·총액' 3줄 요약",
        change: "난이도, 재료비 포함 총액, 소요 시간을 상세 맨 위 고정 상자에 먼저 보여 줍니다.",
        effort: "1주 (디자인 1 · 프론트 1)",
        nextStudy: "상세 이탈률 A/B 지표 2주 추적"
      },
      {
        id: "prop3", stageId: "s4", probId: "p_pay", stageName: "결제 화면",
        title: "간편결제 기본 노출 + 환불 기준 1줄 요약",
        change: "새 카드 등록 없이 1회 간편결제를 먼저 띄우고, 환불 마감일을 날짜로 계산해 적습니다.",
        effort: "2주 (백엔드 1 · PG 연동)",
        nextStudy: "결제 진입 대비 완료율 주간 추적"
      }
    ],
    owners: [
      { id: "pm1",  short: "PM1" },
      { id: "pm2",  short: "PM2" },
      { id: "des1", short: "디자인1" },
      { id: "dev1", short: "개발1" }
    ],
    quickMemos: ["4월 1주 착수", "시안 5명 검증"]
  };

  var store = {
    read: function (k, d) {
      try {
        var raw = localStorage.getItem(NS + k);
        if (raw !== null) {
          return JSON.parse(raw);
        }
      } catch (e) { }
      return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : d;
    },
    write: function (k, v) {
      mem[k] = v;
      try {
        localStorage.setItem(NS + k, JSON.stringify(v));
      } catch (e) { }
    },
    del: function (k) {
      delete mem[k];
      try {
        localStorage.removeItem(NS + k);
      } catch (e) { }
    }
  };

  function emptyFlags() {
    return { v: 1, t: 0, locked: false, items: {} };
  }

  function sanitizeFlags(obj) {
    if (!obj || typeof obj !== "object") { return emptyFlags(); }
    var validMember = {};
    var validStage = {};
    DATA.members.forEach(function (m) { validMember[m.id] = true; });
    DATA.stages.forEach(function (s) { validStage[s.id] = true; });
    var clean = {};
    if (obj.items && typeof obj.items === "object") {
      Object.keys(obj.items).forEach(function (k) {
        if (validMember[k] && validStage[obj.items[k]]) {
          clean[k] = obj.items[k];
        }
      });
    }
    return {
      v: 1,
      t: typeof obj.t === "number" ? obj.t : 0,
      locked: !!obj.locked,
      items: clean
    };
  }

  function loadBestFlags() {
    var kept = sanitizeFlags(typeof PH !== "undefined" && PH.kept ? PH.kept("flags", null) : null);
    var ls = sanitizeFlags(store.read("flags", null));
    if (ls.t > kept.t) { return ls; }
    if (kept.t > 0) { return kept; }
    return ls.t > 0 ? ls : emptyFlags();
  }

  function flagStats(flagsObj) {
    var f = sanitizeFlags(flagsObj);
    var counts = { s1: 0, s2: 0, s3: 0, s4: 0, s5: 0 };
    var byStage = { s1: [], s2: [], s3: [], s4: [], s5: [] };
    DATA.members.forEach(function (m) {
      var st = f.items[m.id];
      if (st && counts.hasOwnProperty(st)) {
        counts[st] += 1;
        byStage[st].push(m);
      }
    });
    var total = counts.s1 + counts.s2 + counts.s3 + counts.s4 + counts.s5;
    var max = 0;
    DATA.stages.forEach(function (s) {
      if (counts[s.id] > max) { max = counts[s.id]; }
    });
    var topStages = [];
    if (max > 0) {
      DATA.stages.forEach(function (s) {
        if (counts[s.id] === max) { topStages.push(s); }
      });
    }
    var branch = "none";
    if (total > 0) {
      branch = counts.s3 === max ? "match" : "miss";
    }
    return {
      counts: counts,
      byStage: byStage,
      total: total,
      max: max,
      topStages: topStages,
      branch: branch
    };
  }

  function stageById(id) {
    for (var i = 0; i < DATA.stages.length; i++) {
      if (DATA.stages[i].id === id) { return DATA.stages[i]; }
    }
    return null;
  }

  function usersByStage(stageId) {
    return DATA.users.filter(function (u) { return u.stop === stageId; });
  }

  function usersByProblem(probId, mode) {
    var prob = null;
    for (var i = 0; i < DATA.problems.length; i++) {
      if (DATA.problems[i].id === probId) { prob = DATA.problems[i]; break; }
    }
    if (!prob) { return []; }
    if (mode === "dropoffs") {
      return DATA.users.filter(function (u) { return u.stop === prob.stageId; });
    }
    return DATA.users.filter(function (u) { return u.issues.indexOf(probId) >= 0; });
  }

  function flagSvg() {
    return '<svg class="flag-svg" viewBox="0 0 14 16" aria-hidden="true">' +
      '<line x1="2.5" y1="1.5" x2="2.5" y2="14.5" stroke="#1E3A8A" stroke-width="2" stroke-linecap="round"/>' +
      '<polygon points="3.5,2 13,5.2 3.5,9" fill="#1D4ED8"/>' +
      '</svg>';
  }

  function tap(sel) {
    var el = document.querySelector(sel);
    if (!el) { return false; }
    if (typeof el.click === "function") {
      el.click();
    } else {
      var ev = document.createEvent("MouseEvents");
      ev.initEvent("click", true, true);
      el.dispatchEvent(ev);
    }
    return true;
  }

  function errCount() {
    return window.__ihErr ? window.__ihErr.length : 0;
  }

  function checkOverflow() {
    return document.documentElement.scrollWidth <= 1280 &&
           document.documentElement.scrollHeight <= 720;
  }

  function isPhUi(el) {
    if (el.closest) {
      try {
        if (el.closest(".ph-dock, .ph-picker, .ph-penbar, .ph-editbar, .ph-zoom-backdrop, [data-ph-ui]")) {
          return true;
        }
      } catch (e) { }
    }
    var p = el;
    while (p && p.nodeType === 1) {
      var cls = " " + (p.getAttribute ? (p.getAttribute("class") || "") : "") + " ";
      if (cls.indexOf(" ph-dock ") >= 0 || cls.indexOf(" ph-picker ") >= 0 ||
          cls.indexOf(" ph-penbar ") >= 0 || cls.indexOf(" ph-editbar ") >= 0 ||
          cls.indexOf(" ph-zoom-backdrop ") >= 0 || (p.hasAttribute && p.hasAttribute("data-ph-ui"))) {
        return true;
      }
      p = p.parentNode;
    }
    return false;
  }

  function hasClass(el, name) {
    if (el.classList && el.classList.contains) {
      return el.classList.contains(name);
    }
    var cls = " " + (el.getAttribute ? (el.getAttribute("class") || "") : "") + " ";
    return cls.indexOf(" " + name + " ") >= 0;
  }

  function checkFontSizes() {
    var bad = 0;
    var all = document.body.querySelectorAll("*");
    var skipTags = { SCRIPT: 1, STYLE: 1, SVG: 1, PATH: 1, LINE: 1, POLYGON: 1, RECT: 1, CIRCLE: 1, G: 1 };
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      var tag = String(el.tagName || "").toUpperCase();
      if (skipTags[tag]) { continue; }
      if (isPhUi(el)) { continue; }
      if (hasClass(el, "slide-num") || hasClass(el, "meta-code")) { continue; }
      var st = window.getComputedStyle(el);
      if (!st || st.display === "none" || st.visibility === "hidden" || parseFloat(st.opacity) === 0) { continue; }
      if (el.offsetWidth === 0 && el.offsetHeight === 0) { continue; }
      var hasText = false;
      if (tag === "INPUT") {
        hasText = true;
      } else {
        for (var j = 0; j < el.childNodes.length; j++) {
          var cn = el.childNodes[j];
          if (cn.nodeType === 3 && cn.nodeValue && cn.nodeValue.trim().length > 0) {
            hasText = true;
            break;
          }
        }
      }
      if (!hasText) { continue; }
      var fs = parseFloat(st.fontSize);
      if (fs < 17.9) { bad += 1; }
    }
    return bad;
  }

  function checkLayout() {
    return String(checkOverflow()) + ";" + checkFontSizes();
  }

  function checkData() {
    var stops = DATA.stages.map(function (s) { return usersByStage(s.id).length; });
    var beforePay = stops[0] + stops[1] + stops[2];
    var group = DATA.users.filter(function (u) { return u.companion === "group"; }).length;
    var solo = DATA.users.filter(function (u) { return u.companion === "solo"; }).length;
    var issues = DATA.problems.map(function (p) { return usersByProblem(p.id, "mentions").length; });
    return "users=" + DATA.users.length +
      ";stages=" + DATA.stages.length +
      ";stops=" + stops.join(",") +
      ";beforePay=" + beforePay +
      ";group=" + group +
      ";solo=" + solo +
      ";issues=" + issues.join(",");
  }

  window.D78 = {
    DATA: DATA,
    store: store,
    emptyFlags: emptyFlags,
    sanitizeFlags: sanitizeFlags,
    loadBestFlags: loadBestFlags,
    flagStats: flagStats,
    stageById: stageById,
    usersByStage: usersByStage,
    usersByProblem: usersByProblem,
    flagSvg: flagSvg,
    tap: tap,
    errCount: errCount,
    checkOverflow: checkOverflow,
    checkFontSizes: checkFontSizes,
    checkLayout: checkLayout,
    checkData: checkData
  };
})();
