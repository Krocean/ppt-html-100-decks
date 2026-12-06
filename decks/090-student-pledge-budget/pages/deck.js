/* Deck 090 공통 자료·계산·저장소·확인 도우미 */
(function () {
  var NS = "d090.";
  var mem = {};

  var DATA = {
    school: "새물결대학교",
    election: "제42대 총학생회 보궐선거 합동 연설회",
    team: "반듯",
    symbol: 2,
    slogan: "지킬 것만 남깁니다",
    lead: "강도윤",
    vice: "서해인",
    speechDate: "2027년 3월 15일",
    speechDateShort: "2027. 3. 15.",
    checkDate: "2027년 6월 23일",
    checkDateShort: "2027. 6. 23.",
    budgetLimit: 12000,
    totalCost: 21000,
    shortfall: 9000,
    maxVotes: 350,
    pledges: [
      {
        id: "p1", no: 1,
        title: "야간 셔틀버스 1대 증차",
        short: "밤 10시~자정 정문–역 순환 운행",
        cost: 3400,
        term: "4~12월",
        months: [4, 5, 6, 9, 10, 11, 12],
        sem: "양학기",
        dept: "복지국",
        owner: "박시우 복지국장",
        plan: "전세버스 1대를 연간 계약해 평일 밤 10시부터 자정까지 15분 간격으로 정문과 역을 오갑니다.",
        milestone100: "4월 첫 운행 개시, 1학기 야간 탑승률 70% 달성",
        whyCut: "전세버스 연간 계약 단가가 가장 커서 1억 2,000만 원 한도 안으로 줄여 담기 어렵습니다.",
        alt: "심야 귀가 동행 조를 학과별로 꾸리고 막차 10분 전 알림을 무료로 돌립니다.",
        altShort: "심야 귀가 동행 조·막차 알림 운영"
      },
      {
        id: "p2", no: 2,
        title: "시험기간 천원 야식 8회",
        short: "중간·기말 4회씩 회당 700명 배부",
        cost: 2800,
        term: "4·6·10·12월",
        months: [4, 6, 10, 12],
        sem: "양학기",
        dept: "복지국",
        owner: "박시우 복지국장",
        plan: "중간·기말고사 주간마다 이틀씩 총 8회, 학생회관 앞에서 1,000원 야식 700인분을 나눠 드립니다.",
        milestone100: "1학기 중간·기말 4회 총 2,800명 배부 완료",
        whyCut: "연간 5,600명분 식재료와 배부 인건비가 고정으로 들어 횟수만 줄이면 형평성 논란이 생깁니다.",
        alt: "시험 주간 학생식당 저녁 영업 연장을 학교와 협의해 추가 비용 없이 식사 시간을 늘립니다.",
        altShort: "시험 주간 학생식당 연장 운영 협의"
      },
      {
        id: "p3", no: 3,
        title: "중앙도서관 24시 냉난방",
        short: "시험 4주 심야 공조·안전요원 배치",
        cost: 2400,
        term: "4·6·10·12월",
        months: [4, 6, 10, 12],
        sem: "양학기",
        dept: "시설국",
        owner: "정유진 시설국장",
        plan: "시험 전후 4주 동안 제1·2열람실 심야 냉난방을 유지하고 야간 안전요원 2명을 함께 세웁니다.",
        milestone100: "1학기 시험 2주간 24시간 공조 가동 및 민원 0건",
        whyCut: "심야 전기 공조비와 야간 경비 인건비를 학교와 반씩 분담해야 해서 큰 목돈이 묶입니다.",
        alt: "교내 24시간 개방 스터디룸의 빈자리 현황을 매일 저녁 게시판에 정리해 공유합니다.",
        altShort: "24시간 스터디룸 빈자리 현황 공유"
      },
      {
        id: "p4", no: 4,
        title: "대동제 무대·음향 확충",
        short: "본무대 대형 화면·안전 울타리 보강",
        cost: 3200,
        term: "5월",
        months: [5],
        sem: "1학기",
        dept: "문화국",
        owner: "김태훈 문화국장",
        plan: "5월 대동제 운동장 본무대에 대형 화면과 분산 스피커를 들이고 안전 울타리를 2중으로 세웁니다.",
        milestone100: "5월 대동제 3일간 무대 운영 및 안전사고 0건",
        whyCut: "사흘짜리 행사 임차비에 3,200만 원이 들어가면 연중 상시 복지 사업 둘 이상이 빠집니다.",
        alt: "대형 무대 대신 중앙광장 동아리 버스킹 소무대와 잔디 돗자리 구역으로 축제를 꾸립니다.",
        altShort: "중앙광장 동아리 버스킹 소무대 전환"
      },
      {
        id: "p5", no: 5,
        title: "전공 도서·기자재 대여실",
        short: "공학계산기·교재·노트북 400점 비치",
        cost: 2200,
        term: "4~7월",
        months: [4, 5, 6, 7],
        sem: "1학기",
        dept: "학술국",
        owner: "이서연 학술국장",
        plan: "학생회관 2층에 전공 교재 300권과 공학계산기·대여용 노트북 100점을 모아 학기 중 빌려줍니다.",
        milestone100: "대여실 개소, 1학기 누적 대여 300건 돌파",
        whyCut: "초기 장비 구매비와 파손 수리 예비비를 한 번에 세워야 해서 부분 개소가 불가능합니다.",
        alt: "학과별 졸업생 전공 교재 물려주기 직거래 게시판을 열어 재학생끼리 무료로 잇습니다.",
        altShort: "학과별 전공 교재 물려주기 게시판"
      },
      {
        id: "p6", no: 6,
        title: "1인 휴식·수면실 리모델링",
        short: "학생회관 3층 칸막이·침구 24석",
        cost: 2600,
        term: "7~8월",
        months: [7, 8],
        sem: "방학",
        dept: "시설국",
        owner: "정유진 시설국장",
        plan: "여름방학 동안 학생회관 3층 휴게실을 칸막이형 1인 수면석 24개로 고치고 세탁 관리 계약을 맺습니다.",
        milestone100: "6월 말 시공 업체 선정과 설계 도면 공개 완료",
        whyCut: "방학 중 칸막이·환기 공사와 학기 중 침구 세탁 유지비가 한 묶음이라 비용을 쪼개기 어렵습니다.",
        alt: "수업이 빈 강의실을 공강 쉼터로 지정받아 매주 월요일 건물별 시간표를 올립니다.",
        altShort: "빈 강의실 공강 쉼터 시간표 공지"
      },
      {
        id: "p7", no: 7,
        title: "선배 직무 멘토링 12회",
        short: "직무별 현직자 초청·자료집 제작",
        cost: 1600,
        term: "5~11월",
        months: [5, 6, 9, 10, 11],
        sem: "양학기",
        dept: "학술국",
        owner: "이서연 학술국장",
        plan: "5월부터 11월까지 직무별 졸업생 12명을 초청해 소규모 질의응답을 열고 직무 자료집을 배포합니다.",
        milestone100: "1학기 4회 진행 완료 및 만족도 결과 공개",
        whyCut: "외부 강사료와 자료집 인쇄비를 줄이면 초청 횟수가 절반 아래로 떨어져 실효가 낮습니다.",
        alt: "졸업생 자발 참여로 온라인 1대1 질의응답 게시판을 열어 비용 없이 질문을 주고받습니다.",
        altShort: "졸업생 온라인 질의응답 게시판 개설"
      },
      {
        id: "p8", no: 8,
        title: "캠퍼스 공유 우산 거치대",
        short: "단과대 10개 동 우산 600개 배치",
        cost: 1400,
        term: "6~9월",
        months: [6, 7, 8, 9],
        sem: "방학·2학기",
        dept: "소통국",
        owner: "최민재 소통국장",
        plan: "장마철 전에 단과대 10개 건물 로비에 거치대를 놓고 학생증 대여 우산 600개를 비치합니다.",
        milestone100: "장마 전 10개 동 거치대 설치와 우산 배치 완료",
        whyCut: "10개 동 거치대 제작비와 분실 우산 보충비가 반복돼 예산 우선순위에서 밀렸습니다.",
        alt: "각 학과 학생회실에 이미 쌓인 남는 우산의 대여 위치와 수량을 한 장 지도로 안내합니다.",
        altShort: "과 학생회실 남는 우산 대여 지도"
      },
      {
        id: "p9", no: 9,
        title: "동아리방 방음·환기 교체",
        short: "지하 동아리방 18곳 순차 시공",
        cost: 1400,
        term: "7~8월",
        months: [7, 8],
        sem: "방학",
        dept: "문화국",
        owner: "김태훈 문화국장",
        plan: "여름방학 중 학생회관 지하 동아리방 18곳의 낡은 문틀에 방음 패킹을 붙이고 환기 팬을 바꿉니다.",
        milestone100: "지하 18곳 현장 실측과 시공 일정 확정 공고",
        whyCut: "18곳을 일괄 발주해야 자재 단가가 맞아 몇 곳만 따로 고치기에는 효율이 떨어집니다.",
        alt: "소음이 큰 합주 시간대를 겹치지 않게 배정표를 다시 짜고 주 1회 공동 환기 점검을 돕습니다.",
        altShort: "합주 시간표 조정·정기 환기 점검"
      }
    ]
  };

  var PRESETS = {
    demo: { p1: 245, p2: 185, p3: 210, p4: 95, p5: 150, p6: 120, p7: 80, p8: 60, p9: 45 },
    tight: { p1: 40, p2: 118, p3: 125, p4: 60, p5: 150, p6: 120, p7: 175, p8: 200, p9: 230 },
    exact120: { p1: 260, p2: 190, p3: 130, p4: 220, p5: 110, p6: 160, p7: 90, p8: 70, p9: 50 }
  };

  function emptyVotes() {
    var o = {};
    for (var i = 0; i < DATA.pledges.length; i++) { o[DATA.pledges[i].id] = null; }
    return o;
  }

  function cloneVotes(v) {
    var o = emptyVotes();
    if (!v || typeof v !== "object") { return o; }
    for (var i = 0; i < DATA.pledges.length; i++) {
      var id = DATA.pledges[i].id;
      var val = v[id];
      if (typeof val === "number" && isFinite(val) && val >= 0 && val <= DATA.maxVotes) {
        o[id] = Math.round(val);
      }
    }
    return o;
  }

  function byId(id) {
    for (var i = 0; i < DATA.pledges.length; i++) {
      if (DATA.pledges[i].id === id) { return DATA.pledges[i]; }
    }
    return DATA.pledges[0];
  }

  function comma(n) {
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function fmtMan(man) {
    var n = Math.round(man || 0);
    if (n === 0) { return "0원"; }
    var sign = n < 0 ? "−" : "";
    var a = Math.abs(n);
    var eok = Math.floor(a / 10000);
    var rest = a % 10000;
    if (eok > 0 && rest > 0) { return sign + eok + "억 " + comma(rest) + "만 원"; }
    if (eok > 0) { return sign + eok + "억 원"; }
    return sign + comma(rest) + "만 원";
  }

  function fmtShort(man) {
    var n = Math.round(man || 0);
    if (n === 0) { return "0원"; }
    var eok = Math.floor(n / 10000);
    var rest = n % 10000;
    if (eok > 0 && rest > 0) { return eok + "억 " + comma(rest) + "만"; }
    if (eok > 0) { return eok + "억"; }
    return comma(rest) + "만";
  }

  function compute(votes) {
    var v = cloneVotes(votes);
    var list = [];
    var entered = 0;
    for (var i = 0; i < DATA.pledges.length; i++) {
      var p = DATA.pledges[i];
      var cnt = v[p.id];
      if (cnt !== null) { entered++; }
      list.push({
        id: p.id, no: p.no, title: p.title, short: p.short, cost: p.cost,
        term: p.term, months: p.months, sem: p.sem, dept: p.dept, owner: p.owner,
        plan: p.plan, milestone100: p.milestone100, whyCut: p.whyCut,
        alt: p.alt, altShort: p.altShort,
        votes: cnt, entered: cnt !== null,
        rank: i + 1, cum: 0, zone: "wait"
      });
    }
    list.sort(function (a, b) {
      if (a.entered !== b.entered) { return a.entered ? -1 : 1; }
      if (a.entered && a.votes !== b.votes) { return b.votes - a.votes; }
      return a.no - b.no;
    });

    var ready = (entered === DATA.pledges.length);
    var acc = 0;
    var cutIndex = -1;
    var above = [];
    var below = [];

    if (ready) {
      var cut = false;
      for (var j = 0; j < list.length; j++) {
        list[j].rank = j + 1;
        if (!cut && acc + list[j].cost <= DATA.budgetLimit) {
          acc += list[j].cost;
          list[j].cum = acc;
          list[j].zone = "above";
          above.push(list[j]);
        } else {
          if (!cut) { cut = true; cutIndex = j; }
          list[j].cum = acc + list[j].cost;
          list[j].zone = "below";
          below.push(list[j]);
        }
      }
    } else {
      var tmpAcc = 0;
      for (var k = 0; k < list.length; k++) {
        list[k].rank = k + 1;
        if (list[k].entered) {
          tmpAcc += list[k].cost;
          list[k].cum = tmpAcc;
          list[k].zone = "voting";
        } else {
          list[k].cum = 0;
          list[k].zone = "wait";
        }
      }
    }

    var used = ready ? acc : 0;
    var remain = ready ? (DATA.budgetLimit - acc) : DATA.budgetLimit;
    var cutCost = ready ? (DATA.totalCost - acc) : 0;
    var margin = (ready && above.length > 0 && below.length > 0)
      ? (above[above.length - 1].votes - below[0].votes)
      : -1;
    var tight = (ready && margin >= 0 && margin <= 5);

    return {
      ready: ready,
      entered: entered,
      sorted: list,
      cutIndex: cutIndex,
      above: above,
      below: below,
      used: used,
      remain: remain,
      cutCost: cutCost,
      margin: margin,
      tight: tight,
      votes: v
    };
  }

  function shGet(k, d) {
    try {
      var raw = localStorage.getItem(NS + k);
      if (raw !== null) { return JSON.parse(raw); }
    } catch (e) { }
    return mem.hasOwnProperty(k) ? mem[k] : d;
  }

  function shSet(k, v) {
    mem[k] = v;
    try { localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) { }
  }

  function shDel(k) {
    delete mem[k];
    try { localStorage.removeItem(NS + k); } catch (e) { }
  }

  function validPayload(p) {
    return !!(p && typeof p === "object" && typeof p.t === "number" && p.votes && typeof p.votes === "object");
  }

  function makePayload(votes, t) {
    return { v: 1, t: typeof t === "number" ? t : Date.now(), votes: cloneVotes(votes) };
  }

  function pickLatest(localP, keptP) {
    var hasL = validPayload(localP);
    var hasK = validPayload(keptP);
    if (hasL && hasK) {
      return localP.t >= keptP.t ? { payload: localP, src: "local" } : { payload: keptP, src: "kept" };
    }
    if (hasL) { return { payload: localP, src: "local" }; }
    if (hasK) { return { payload: keptP, src: "kept" }; }
    return { payload: null, src: "none" };
  }

  /* 6장 pptHtml.addShapes 용 도형 설명 생성 (1280x720, Malgun Gothic) */
  function buildShapesSpec(calc, fulfilledIds) {
    var doneMap = {};
    if (fulfilledIds && fulfilledIds.length) {
      for (var d = 0; d < fulfilledIds.length; d++) { doneMap[fulfilledIds[d]] = true; }
    }
    var items = [];
    // 바깥 벽보 틀
    items.push({ t: "rect", x: 36, y: 28, w: 1208, h: 664, fill: "#FFFFFF", line: "#111317", lw: 3 });
    // 상단 파랑 머리 띠
    items.push({ t: "rect", x: 36, y: 28, w: 1208, h: 74, fill: "#143C8C" });
    items.push({
      t: "text", x: 60, y: 44, w: 680, h: 42,
      s: "기호 2번 반듯 · 제42대 총학생회 공개 예산 약속문",
      f: "Malgun Gothic", z: 24, b: 1, c: "#FFFFFF", al: "l", va: "m", wrap: false
    });
    items.push({
      t: "text", x: 740, y: 46, w: 480, h: 38,
      s: "약속일 " + DATA.speechDateShort + "  |  100일 점검 " + DATA.checkDateShort,
      f: "Malgun Gothic", z: 18, b: 1, c: "#FFFFFF", al: "r", va: "m", wrap: false
    });

    // 가운데 세로 구분선 + 왼쪽/오른쪽 열
    items.push({ t: "rect", x: 642, y: 102, w: 602, h: 500, fill: "#FAF8F2" });
    items.push({ t: "line", x1: 642, y1: 102, x2: 642, y2: 602, line: "#111317", lw: 2 });

    // 왼쪽 소제목 (선 위 채택)
    items.push({
      t: "text", x: 60, y: 118, w: 560, h: 34,
      s: "선 위 실행 공약 " + calc.above.length + "개 · " + fmtMan(calc.used) + " (예비비 " + fmtMan(calc.remain) + ")",
      f: "Malgun Gothic", z: 18, b: 1, c: "#143C8C", al: "l", va: "m", wrap: false
    });

    for (var i = 0; i < calc.above.length; i++) {
      var a = calc.above[i];
      var ay = 162 + i * 70;
      var isDone = !!doneMap[a.id];
      items.push({
        t: "rect", x: 60, y: ay, w: 558, h: 60,
        fill: isDone ? "#E8EEF9" : "#FFFFFF",
        line: "#143C8C", lw: 2
      });
      items.push({
        t: "text", x: 74, y: ay + 8, w: 410, h: 44,
        s: a.rank + "위  " + a.title + " (" + fmtShort(a.cost) + " · " + a.votes + "명)",
        f: "Malgun Gothic", z: 17, b: 1, c: "#111317", al: "l", va: "m", wrap: false
      });
      items.push({
        t: "rect", x: 500, y: ay + 12, w: 104, h: 36,
        fill: isDone ? "#143C8C" : "#EDEAE1",
        line: isDone ? "#143C8C" : "#B8B2A4", lw: 1,
        s: isDone ? "지킴 ✓" : "점검 전",
        f: "Malgun Gothic", z: 15, b: 1, c: isDone ? "#FFFFFF" : "#4A4F5A"
      });
    }

    // 오른쪽 소제목 (선 아래 포기)
    items.push({
      t: "text", x: 664, y: 118, w: 560, h: 34,
      s: "선 아래 미실시 " + calc.below.length + "개 · 이번 임기에는 하지 않습니다",
      f: "Malgun Gothic", z: 18, b: 1, c: "#9E161B", al: "l", va: "m", wrap: false
    });
    // 붉은 예산선 강조 바
    items.push({ t: "line", x1: 664, y1: 154, x2: 1220, y2: 154, line: "#C42026", lw: 3 });

    for (var j = 0; j < calc.below.length; j++) {
      var b = calc.below[j];
      var by = 166 + j * 84;
      items.push({
        t: "rect", x: 664, y: by, w: 556, h: 74,
        fill: "#EDEAE1", line: "#B8B2A4", lw: 1
      });
      items.push({
        t: "text", x: 678, y: by + 8, w: 528, h: 30,
        s: b.rank + "위  " + b.title + "  (" + fmtShort(b.cost) + " · " + b.votes + "명)",
        f: "Malgun Gothic", z: 17, b: 1, c: "#111317", al: "l", va: "m", wrap: false
      });
      items.push({
        t: "text", x: 678, y: by + 38, w: 528, h: 28,
        s: "0원 대안: " + b.altShort,
        f: "Malgun Gothic", z: 15, b: 0, c: "#4A4F5A", al: "l", va: "m", wrap: false
      });
    }

    // 바닥 서명 구역
    items.push({ t: "line", x1: 36, y1: 602, x2: 1244, y2: 602, line: "#111317", lw: 2 });
    items.push({
      t: "text", x: 60, y: 616, w: 740, h: 58,
      s: DATA.speechDate + " 대강당 재학생 거수로 정한 순서입니다. 100일 뒤(" + DATA.checkDateShort + ") 이 파일로 점검합니다.",
      f: "Malgun Gothic", z: 17, b: 1, c: "#111317", al: "l", va: "m"
    });
    items.push({
      t: "text", x: 810, y: 622, w: 340, h: 46,
      s: "정후보 " + DATA.lead + " · 부후보 " + DATA.vice,
      f: "Malgun Gothic", z: 18, b: 1, c: "#111317", al: "r", va: "m", wrap: false
    });
    items.push({
      t: "ellipse", x: 1164, y: 616, w: 58, h: 58,
      fill: "#FBE9EA", line: "#C42026", lw: 2,
      s: "반듯", f: "Malgun Gothic", z: 16, b: 1, c: "#9E161B"
    });

    return { w: 1280, h: 720, bg: "#FAF8F2", name: "pledge-poster", items: items };
  }

  /* 확인 식용 도우미: 18px 미만 예외 외 글자 개수 */
  function checkFonts() {
    var root = document.getElementById("deck-root");
    if (!root) { return -1; }
    var all = root.querySelectorAll("*");
    var bad = 0;
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      var tag = el.tagName;
      if (tag === "SCRIPT" || tag === "STYLE" || tag === "SVG" || el.closest("svg")) { continue; }
      if (el.closest(".e-meta-small")) { continue; }
      if (el.offsetWidth === 0 || el.offsetHeight === 0) { continue; }
      var hasText = false;
      for (var c = 0; c < el.childNodes.length; c++) {
        if (el.childNodes[c].nodeType === 3 && el.childNodes[c].nodeValue.trim().length > 0) {
          hasText = true; break;
        }
      }
      if (!hasText) { continue; }
      var cs = window.getComputedStyle(el);
      if (cs.visibility === "hidden" || cs.display === "none") { continue; }
      if (parseFloat(cs.fontSize) < 17.5) { bad++; }
    }
    return bad;
  }

  /* 확인 식용 도우미: 문서 넘침 및 고정 상자·한 줄 잘림 검사 */
  function checkOverflow() {
    var doc = document.documentElement;
    if (doc.scrollWidth > 1280 || doc.scrollHeight > 720) {
      return "doc:" + doc.scrollWidth + "x" + doc.scrollHeight;
    }
    var root = document.getElementById("deck-root");
    if (!root) { return "noroot"; }
    var clips = root.querySelectorAll(".e-nowrap");
    for (var i = 0; i < clips.length; i++) {
      var el = clips[i];
      if (el.offsetWidth === 0 || el.offsetHeight === 0) { continue; }
      if (el.scrollWidth > el.clientWidth + 2) {
        return "nowrap:" + (el.id || el.className) + ":" + el.scrollWidth + ">" + el.clientWidth;
      }
    }
    var boxes = root.querySelectorAll(".e-fit-box");
    for (var j = 0; j < boxes.length; j++) {
      var bx = boxes[j];
      if (bx.offsetWidth === 0 || bx.offsetHeight === 0) { continue; }
      if (bx.scrollHeight > bx.clientHeight + 2) {
        return "box:" + (bx.id || bx.className) + ":" + bx.scrollHeight + ">" + bx.clientHeight;
      }
    }
    return "ok";
  }

  window.D90 = {
    DATA: DATA,
    PRESETS: PRESETS,
    emptyVotes: emptyVotes,
    cloneVotes: cloneVotes,
    byId: byId,
    comma: comma,
    fmtMan: fmtMan,
    fmtShort: fmtShort,
    compute: compute,
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    validPayload: validPayload,
    makePayload: makePayload,
    pickLatest: pickLatest,
    buildShapesSpec: buildShapesSpec,
    checkFonts: checkFonts,
    checkOverflow: checkOverflow
  };
})();
