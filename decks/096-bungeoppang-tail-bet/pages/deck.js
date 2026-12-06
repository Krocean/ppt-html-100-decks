/* Deck 096 Shared Data, Storage, Broadcast Chrome, and Probe Helpers */
(function (window, document) {
  "use strict";

  var NS = "d096.";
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

  var FRIENDS = [
    { id: "f1", name: "김도현", no: "07", tag: "집주인·머리강경파", defaultPre: "head", bio: "붕어빵은 눈 마주치고 머리부터 뜯어야지" },
    { id: "f2", name: "박서연", no: "11", tag: "다음 순서·팥집착", defaultPre: "head", bio: "첫 입에 팥 안 나오면 사기 아니냐" },
    { id: "f3", name: "이태현", no: "14", tag: "팩트체커·조건부", defaultPre: "head", bio: "근거가 말이 되면 넘어갈 의향은 있음" },
    { id: "f4", name: "최다은", no: "22", tag: "식감파·바삭주의", defaultPre: "head", bio: "원래 머리파인데 눅눅한 건 못 참음" },
    { id: "f5", name: "정민재", no: "31", tag: "대세파·눈치형", defaultPre: "head", bio: "남들 다 머리부터 먹길래 따라 먹음" },
    { id: "f6", name: "오채린", no: "44", tag: "꼬리원조·선구자", defaultPre: "tail", bio: "나는 3년 전부터 꼬리파였어" },
    { id: "f7", name: "윤기훈", no: "88", tag: "꼬리동맹·끝맛파", defaultPre: "tail", bio: "마지막 한 입에 팥 없으면 화남" }
  ];

  var DEFAULT_PRE = { f1: "head", f2: "head", f3: "head", f4: "head", f5: "head", f6: "tail", f7: "tail" };

  function cloneMap(m) {
    var out = {}, i, id;
    for (i = 0; i < FRIENDS.length; i++) {
      id = FRIENDS[i].id;
      out[id] = (m && (m[id] === "head" || m[id] === "tail")) ? m[id] : DEFAULT_PRE[id];
    }
    return out;
  }

  function countSides(votes) {
    var h = 0, t = 0, i, id;
    for (i = 0; i < FRIENDS.length; i++) {
      id = FRIENDS[i].id;
      if (votes[id] === "tail") { t++; } else { h++; }
    }
    return { head: h, tail: t };
  }

  function computeResult(pre, post) {
    var p = cloneMap(pre), q = cloneMap(post);
    var flipped = [], backslid = [], stayHead = [], stayTail = [];
    var i, id;
    for (i = 0; i < FRIENDS.length; i++) {
      id = FRIENDS[i].id;
      if (p[id] === "head" && q[id] === "tail") { flipped.push(id); }
      else if (p[id] === "tail" && q[id] === "head") { backslid.push(id); }
      else if (q[id] === "head") { stayHead.push(id); }
      else { stayTail.push(id); }
    }
    var counts = countSides(q);
    var net = flipped.length - backslid.length;
    if (net < -2) { net = -2; }
    if (net > 5) { net = 5; }
    return {
      pre: p,
      post: q,
      flipped: flipped,
      backslid: backslid,
      stayHead: stayHead,
      stayTail: stayTail,
      head: counts.head,
      tail: counts.tail,
      net: net,
      dx: net * 72,
      won: flipped.length >= 3
    };
  }

  function calcPenalty(res) {
    if (!res.won) {
      return {
        who: "강민수 단독 결제",
        perWon: 16000,
        perFish: 16,
        totalText: "16마리 · 16,000원",
        sub: "전향 " + res.flipped.length + "명(목표 3명 미달) · 지금 바로 포장마차 출발!"
      };
    }
    var n = res.stayHead.length;
    if (n === 0) {
      return {
        who: "머리파 전멸 · 완승!",
        perWon: 0,
        perFish: 0,
        totalText: "벌칙 면제 · 전원 자축",
        sub: "끝까지 남은 머리파 0명! 다음 모임엔 각자 1봉지(3마리)씩 지참."
      };
    }
    var names = res.stayHead.map(function (id) { return byId(id).name; }).join(" · ");
    var perWon = Math.round(16000 / n);
    var perFish = Math.ceil(16 / n);
    return {
      who: "머리 잔류 " + n + "명 (" + names + ")",
      perWon: perWon,
      perFish: perFish,
      totalText: "1인당 " + perFish + "마리 · " + perWon.toLocaleString("ko-KR") + "원",
      sub: "총 16마리(16,000원)를 끝까지 버틴 머리파가 나눠 낸다!"
    };
  }

  function byId(id) {
    var i;
    for (i = 0; i < FRIENDS.length; i++) {
      if (FRIENDS[i].id === id) { return FRIENDS[i]; }
    }
    return FRIENDS[0];
  }

  function readPre() {
    var raw = shGet("pre", null);
    if (raw && raw.votes) { return { t: Number(raw.t) || 0, votes: cloneMap(raw.votes), src: "local" }; }
    return null;
  }

  function writePre(votes) {
    var obj = { v: 1, t: Date.now(), votes: cloneMap(votes) };
    shSet("pre", obj);
    return obj;
  }

  function readFinal() {
    var raw = shGet("final", null);
    if (raw && raw.pre && raw.post) { return raw; }
    return null;
  }

  function writeFinal(res, locked) {
    var obj = {
      v: 1,
      t: Date.now(),
      pre: cloneMap(res.pre),
      post: cloneMap(res.post),
      flipped: res.flipped.slice(),
      backslid: res.backslid.slice(),
      won: !!res.won,
      locked: !!locked
    };
    shSet("final", obj);
    return obj;
  }

  var DATA = {
    FRIENDS: FRIENDS,
    DEFAULT_PRE: DEFAULT_PRE,
    BITES: [
      { idx: 0, part: "머리 끝", bean: 15, crisp: 70 },
      { idx: 1, part: "가슴", bean: 30, crisp: 60 },
      { idx: 2, part: "배 한가운데", bean: 35, crisp: 50 },
      { idx: 3, part: "허리", bean: 15, crisp: 80 },
      { idx: 4, part: "꼬리 끝", bean: 5, crisp: 98 }
    ],
    TEMP: [
      { min: 0, head: 78, tail: 68, note: "갓 나왔을 때 머리는 78°C 용암이야. 꼬리(68°C)부터 먹어야 입천장이 살아!" },
      { min: 1, head: 72, tail: 54, note: "1분 만에 꼬리가 14°C나 빠져. 지금이 꼬리 바삭+따뜻 골든타임 끝자락이야." },
      { min: 2, head: 65, tail: 43, note: "딱 2분! 꼬리는 43°C로 식음 기준선 아래로 추락, 머리는 이제 먹기 좋은 65°C." },
      { min: 3, head: 58, tail: 36, note: "머리부터 먹는 동안 꼬리는 벌써 36°C 미지근한 밀가루가 됐어." },
      { min: 4, head: 52, tail: 31, note: "4분이 지나도 머리는 52°C로 든든하게 버텨. 반대로 꼬리는 31°C 완식 포기 각." },
      { min: 5, head: 47, tail: 28, note: "5분째에도 머리는 여전히 47°C! 꼬리 먼저 먹고 머리를 아껴 둔 쪽의 완승." },
      { min: 6, head: 42, tail: 26, note: "6분이면 다 식어 가. 그러니까 온기가 제일 빨리 도망가는 꼬리부터 지켜야지!" }
    ],
    CRISP: {
      labels: ["0분 (갓 구움)", "1분", "2분", "3분 (머리 먹은 뒤)", "5분 (수다 후)"],
      closed: {
        tail: [96, 82, 64, 46, 28],
        head: [72, 66, 58, 52, 42],
        sounds: ["바사삭!", "파삭!", "바삭...?", "눅... 찌익...", "물에 빠진 과자"]
      },
      open: {
        tail: [96, 88, 76, 64, 48],
        head: [72, 68, 62, 56, 48],
        sounds: ["바사삭!", "파사삭!", "바삭", "살짝 눅눅", "질겨짐..."]
      }
    },
    MOOD: {
      tail: [78, 84, 92, 95, 96],
      head: [90, 94, 88, 70, 52],
      notes: [
        "1입: 머리파가 첫 입 팥으로 기선제압(+12점). 근데 이건 3초짜리 반짝 리드야.",
        "2입: 꼬리파는 바삭한 워밍업 통과, 슬슬 팥 향이 올라오기 시작한다.",
        "3입: 배 한가운데 정면 승부! 꼬리파가 만족도 92점으로 역전 성공.",
        "4입: 머리파는 팥이 바닥나며 급추락(70점), 꼬리파는 팥 폭주로 95점 돌파!",
        "5입 엔딩: 꼬리파는 달콤한 팥으로 96점 명작 엔딩, 머리파는 빈 꼬리 52점 용두사미."
      ]
    },
    CONCESSIONS: [
      {
        title: "인정 ① 첫 입 쾌감",
        claim: "받자마자 머리 물면 바로 달콤한 팥이 터진다.",
        counter: "그 3초 쾌감 뒤에 4분 동안 식은 꼬리만 씹을래?"
      },
      {
        title: "인정 ② 김 빼기 안전",
        claim: "머리부터 뜯어야 뜨거운 김이 먼저 빠져나간다.",
        counter: "꼬리 1분 먹는 동안 김은 저절로 식어. 입천장 무사!"
      },
      {
        title: "인정 ③ 근본의 미학",
        claim: "생선 모양인데 눈 마주치고 머리부터 먹는 게 국룰이다.",
        counter: "야, 고등어구이도 머리부터 먹는 사람 없잖아!"
      }
    ],
    REBUTTALS: [
      {
        id: "r1", who: "박서연 예상", q: "슈크림 붕어빵은 어떡할 건데?",
        head: "슈크림일수록 꼬리부터가 더 절실해",
        body: "슈크림은 팥보다 더 묽어서 머리부터 물면 옆구리로 줄줄 흘러내려. 꼬리부터 먹어야 손 안 버리고 끝까지 깔끔하게 먹는다."
      },
      {
        id: "r2", who: "이태현 예상", q: "꼬리까지 팥 든 집도 있잖아!",
        head: "그건 특급 맛집 예외고, 그래도 꼬리가 먼저 식어",
        body: "꼬리까지 팥이 찼어도 꼬리가 제일 얇아서 2분 만에 식는 물리 법칙은 똑같아. 바삭하고 따뜻할 때 먼저 먹는 게 이득이야."
      },
      {
        id: "r3", who: "최다은 예상", q: "난 팥보다 바삭한 밀가루 꼬리가 좋아",
        head: "그럼 더더욱 꼬리부터 먹어야지!",
        body: "제일 좋아하는 바삭한 꼬리를 왜 봉지 수증기에 3분이나 불려서 눅눅하게 먹어? 진짜 꼬리 러버라면 0분대에 꼬리부터 사수해."
      },
      {
        id: "r4", who: "김도현 예상", q: "반으로 쪼개 먹으면 끝 아냐?",
        head: "반으로 쪼개도 결국 어느 쪽을 먼저 집느냐가 남아",
        body: "길거리에서 손에 쥐고 쪼개면 뜨거운 팥이 손가락에 다 묻어. 게다가 쪼개 놓고도 꼬리 쪽을 먼저 먹어야 안 눅눅해져."
      },
      {
        id: "r5", who: "정민재 예상", q: "두 마리 사서 번갈아 먹으면 되지",
        head: "두 마리여도 첫 번째 꼬리가 제일 빨리 죽어",
        body: "한 마리 머리 먹는 동안 두 마리째 꼬리까지 쌍으로 식어 가. 두 마리 살수록 1호 꼬리부터 빠르게 공략하는 게 정석이야."
      },
      {
        id: "r6", who: "전원 예상", q: "먹는 순서가 뭐가 중요해, 맛있으면 장땡",
        head: "그 말 하면 오늘 붕어빵 내기가 성립이 안 돼!",
        body: "우리 지금 16,000원 걸고 진지하게 붙는 중이야. 같은 천 원짜리 붕어빵을 두 배 맛있게 먹는 법을 알았으면 이제 꼬리로 넘어와."
      }
    ],
    WITNESS_QS: [
      {
        q: "갓 나온 붕어빵 머리부터 물다가 입천장 데어 본 적 있지?",
        yes: "거 봐! 꼬리부터 1분만 먹었으면 입천장 안 데었어.",
        no: "진짜? 거짓말 탐지기 가져와야겠네."
      },
      {
        q: "마지막에 팥 없는 꼬리만 남았을 때 살짝 아쉬웠던 적 있지?",
        yes: "그 아쉬움이 바로 꼬리파 입문 신호야.",
        no: "오, 진성 밀가루 러버 인정..."
      },
      {
        q: "지금 당장 바삭한 꼬리랑 눅눅한 꼬리 중에 바삭한 쪽 고르지?",
        yes: "끝났네! 바삭할 때 먼저 먹어야지!",
        no: "눅눅파 선언? 방 안 전원 증인 확보!"
      }
    ],
    NEXT_TOPICS: [
      "「치킨은 퍽퍽살이 진짜다」",
      "「민트초코는 치약이 아니라 허브다」",
      "「탕수육 부먹이 요리사의 의도다」"
    ]
  };

  function fmtClock(sec) {
    var s = Math.max(0, Math.floor(sec));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return m + ":" + (r < 10 ? "0" : "") + r;
  }

  function mountChrome(cfg) {
    var bug = document.getElementById("b96-bug");
    var chyron = document.getElementById("b96-chyron");
    var slideStr = (cfg.slide < 10 ? "0" : "") + cfg.slide + "/14";

    if (bug) {
      bug.className = "b96-bug";
      bug.innerHTML =
        '<div class="b96-bug-left">' +
          '<span class="b96-live-pill"><span class="b96-live-dot"></span><span class="b96-deco">BBN-96 LIVE</span></span>' +
          '<span class="b96-round-label">' + cfg.round + ' · ' + cfg.label + '</span>' +
        '</div>' +
        '<div class="b96-scorebug">' +
          '<span class="b96-sb-team b96-sb-head">머리파 <span id="bug-head" class="b96-num">5</span></span>' +
          '<span class="b96-sb-vs">VS</span>' +
          '<span class="b96-sb-team b96-sb-tail">꼬리파 <span id="bug-tail" class="b96-num">2</span></span>' +
          '<span class="b96-sb-goal" id="bug-goal">목표: 3명 전향</span>' +
        '</div>' +
        '<div class="b96-bug-right">' +
          '<button type="button" id="bug-clock" class="b96-clock-btn" title="누르면 10분 시계 시작/정지">10:00</button>' +
          '<span class="b96-slide-no">' + slideStr + '</span>' +
        '</div>';
    }

    if (chyron) {
      chyron.className = "b96-chyron" + (cfg.accent === "head" ? " is-head" : (cfg.accent === "win" ? " is-win" : ""));
      var tagCls = "b96-chyron-tag" + (cfg.tagTone ? " is-" + cfg.tagTone : "");
      chyron.innerHTML =
        '<div class="b96-chyron-left">' +
          '<span id="chyron-tag" class="' + tagCls + '">' + (cfg.chyronTag || "중계 자막") + '</span>' +
          '<span id="chyron-text" class="b96-chyron-text">' + (cfg.chyronText || "") + '</span>' +
        '</div>' +
        '<div class="b96-chyron-right">' +
          (cfg.rightHtml || '<span class="b96-disclaimer">지어낸 예시 덱</span>') +
        '</div>';
    }

    /* Shared Scorebug Clock powered by PH.loop(dt) */
    var clkEl = document.getElementById("bug-clock");
    var clkState = { sec: 600, running: false, acc: 0 };

    function paintClock() {
      if (!clkEl) { return; }
      clkEl.textContent = fmtClock(clkState.sec);
      clkEl.classList.toggle("is-running", clkState.running && clkState.sec > 0);
      clkEl.classList.toggle("is-over", clkState.sec <= 0);
    }

    function syncClockFromStore() {
      var saved = shGet("clock", null);
      if (saved && typeof saved.sec === "number") {
        clkState.sec = Math.max(0, Math.min(600, saved.sec));
        clkState.running = false;
      }
      paintClock();
    }

    if (clkEl) {
      syncClockFromStore();
      clkEl.addEventListener("click", function () {
        if (clkState.sec <= 0) {
          clkState.sec = 600;
          clkState.running = false;
        } else {
          clkState.running = !clkState.running;
        }
        shSet("clock", { sec: clkState.sec, running: false });
        paintClock();
      });
      if (window.PH && PH.loop) {
        PH.loop(function (t, dt) {
          if (!clkState.running || clkState.sec <= 0 || PH.still()) { return; }
          clkState.acc += dt;
          if (clkState.acc >= 1000) {
            var dec = Math.floor(clkState.acc / 1000);
            clkState.acc -= dec * 1000;
            clkState.sec = Math.max(0, clkState.sec - dec);
            if (clkState.sec <= 0) { clkState.running = false; }
            paintClock();
          }
        });
      }
      if (window.PH && PH.onHide) {
        PH.onHide(function () {
          if (clkState.running) {
            clkState.running = false;
            shSet("clock", { sec: clkState.sec, running: false });
            paintClock();
          }
        });
      }
      if (window.PH && PH.onShow) {
        PH.onShow(function () {
          syncClockFromStore();
          refreshScorebug();
        });
      }
    }

    refreshScorebug();
  }

  function refreshScorebug(customCounts, customGoal) {
    var hEl = document.getElementById("bug-head");
    var tEl = document.getElementById("bug-tail");
    var gEl = document.getElementById("bug-goal");
    if (!hEl || !tEl) { return; }
    var counts = customCounts;
    var goal = customGoal;
    if (!counts) {
      var fin = readFinal();
      var pre = readPre();
      if (fin && fin.post) {
        counts = countSides(fin.post);
        goal = "전향 " + (fin.flipped ? fin.flipped.length : 0) + " / 3명";
      } else if (pre && pre.votes) {
        counts = countSides(pre.votes);
        goal = "목표: 3명 전향";
      } else {
        counts = countSides(DEFAULT_PRE);
        goal = "목표: 3명 전향";
      }
    }
    hEl.textContent = String(counts.head);
    tEl.textContent = String(counts.tail);
    if (gEl && goal) { gEl.textContent = goal; }
  }

  function setChyron(text, tag, tagTone) {
    var tx = document.getElementById("chyron-text");
    var tg = document.getElementById("chyron-tag");
    if (tx && typeof text === "string") { tx.textContent = text; }
    if (tg && typeof tag === "string") {
      tg.textContent = tag;
      tg.className = "b96-chyron-tag" + (tagTone ? " is-" + tagTone : "");
    }
  }

  /* ========== Probe & Verification Helpers ========== */
  function tap(sel) {
    var el = typeof sel === "string" ? document.querySelector(sel) : sel;
    if (!el) { return false; }
    el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    return true;
  }

  function dragPointer(el, dx, dy) {
    if (typeof el === "string") { el = document.querySelector(el); }
    if (!el) { return false; }
    var r = el.getBoundingClientRect();
    var sx = r.left + r.width / 2;
    var sy = r.top + r.height / 2;
    var ex = sx + dx;
    var ey = sy + dy;
    el.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true, pointerId: 1, clientX: sx, clientY: sy, isPrimary: true }));
    el.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, cancelable: true, pointerId: 1, clientX: ex, clientY: ey, isPrimary: true }));
    el.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, cancelable: true, pointerId: 1, clientX: ex, clientY: ey, isPrimary: true }));
    return true;
  }

  function checkBounds() {
    return document.documentElement.scrollWidth <= 1280 && document.documentElement.scrollHeight <= 720;
  }

  function smallTextCount() {
    var all = document.body.querySelectorAll("*");
    var cnt = 0, i, el, cs, fs, hasText, n;
    for (i = 0; i < all.length; i++) {
      el = all[i];
      if (el.closest(".ph-dock, .ph-hint, .ph-picker, .ph-shade, .b96-deco")) { continue; }
      if (el.tagName === "SCRIPT" || el.tagName === "STYLE" || el.tagName === "TITLE") { continue; }
      hasText = false;
      for (n = el.firstChild; n; n = n.nextSibling) {
        if (n.nodeType === 3 && n.nodeValue && n.nodeValue.trim().length > 0) { hasText = true; break; }
      }
      if (!hasText) { continue; }
      cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") { continue; }
      var rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) { continue; }
      fs = parseFloat(cs.fontSize);
      if (fs < 17.5) { cnt++; }
    }
    return cnt;
  }

  function overlapCount(sel) {
    var els = document.querySelectorAll(sel);
    var rects = [], i, j, r, a, b, cnt = 0;
    for (i = 0; i < els.length; i++) {
      r = els[i].getBoundingClientRect();
      if (r.width > 0 && r.height > 0) { rects.push(r); }
    }
    for (i = 0; i < rects.length; i++) {
      a = rects[i];
      for (j = i + 1; j < rects.length; j++) {
        b = rects[j];
        if (a.left + 1 < b.right && b.left + 1 < a.right && a.top + 1 < b.bottom && b.top + 1 < a.bottom) {
          cnt++;
        }
      }
    }
    return cnt;
  }

  window.B96 = {
    DATA: DATA,
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    cloneMap: cloneMap,
    countSides: countSides,
    computeResult: computeResult,
    calcPenalty: calcPenalty,
    byId: byId,
    readPre: readPre,
    writePre: writePre,
    readFinal: readFinal,
    writeFinal: writeFinal,
    fmtClock: fmtClock,
    mountChrome: mountChrome,
    refreshScorebug: refreshScorebug,
    setChyron: setChyron,
    tap: tap,
    dragPointer: dragPointer,
    checkBounds: checkBounds,
    smallTextCount: smallTextCount,
    overlapCount: overlapCount,
    probe: function () { return ""; },
    zero: function () { }
  };
}(window, document));
