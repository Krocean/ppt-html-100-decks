(function () {
  var NS = "d052.";
  var mem = {};

  function shGet(k, d) {
    try {
      var v = localStorage.getItem(NS + k);
      if (v !== null) { return JSON.parse(v); }
    } catch (e) { }
    return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : d;
  }

  function shSet(k, v) {
    mem[k] = v;
    try {
      localStorage.setItem(NS + k, JSON.stringify(v));
    } catch (e) { }
  }

  function shDel(k) {
    delete mem[k];
    try {
      localStorage.removeItem(NS + k);
    } catch (e) { }
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function cleanCount(val) {
    var s = String(val === undefined || val === null ? "" : val).trim();
    if (!s || !/^-?\d+$/.test(s)) { return 0; }
    var n = parseInt(s, 10);
    if (isNaN(n) || n < 0) { return 0; }
    return n > 99 ? 99 : n;
  }

  function cleanFloat(val, lo, hi, fallback) {
    var s = String(val === undefined || val === null ? "" : val).trim();
    var n = parseFloat(s);
    if (isNaN(n) || !isFinite(n)) { return fallback; }
    n = Math.round(n * 10) / 10;
    return clamp(n, lo, hi);
  }

  var DATA = {
    school: "은하수고등학교",
    teacher: "이서윤",
    date: "2027년 4월 14일 수요일 3교시",
    G_EARTH: 9.8,
    G_MOON: 1.6,
    H0: 1.225,
    V0: 4.0,
    R_EARTH_KM: 6400,
    DEMO_3: { fast: 4, drop: 18, same: 4 },
    CLASSES: {
      "1": { id: "1", name: "1반", cap: 26, fast: 5, drop: 17, same: 4, locked: true, updatedAt: 1 },
      "2": { id: "2", name: "2반", cap: 26, fast: 7, drop: 14, same: 5, locked: true, updatedAt: 1 },
      "3": { id: "3", name: "3반", cap: 26, fast: 0, drop: 0, same: 0, locked: false, updatedAt: 0 },
      "4": { id: "4", name: "4반", cap: 26, fast: 0, drop: 0, same: 0, locked: false, updatedAt: 0 },
      "5": { id: "5", name: "5반", cap: 26, fast: 0, drop: 0, same: 0, locked: false, updatedAt: 0 },
      "6": { id: "6", name: "6반", cap: 26, fast: 0, drop: 0, same: 0, locked: false, updatedAt: 0 }
    },
    QUIZ: [
      {
        q: "Q1. 무거운 공을 쏘면 먼저 닿을까?",
        a: "공기 저항이 없다면 질량과 관계없이 동시에 닿습니다."
      },
      {
        q: "Q2. 달에서는 두 공 중 누가 먼저 닿을까?",
        a: "시간은 1.24초로 길어지지만 두 공은 동시에 닿습니다."
      },
      {
        q: "Q3. 인공위성에는 중력이 없을까?",
        a: "중력이 계속 작용해 떨어지면서 둥근 궤도를 돕니다."
      }
    ]
  };

  function validClassRec(rec, base) {
    if (!rec || typeof rec !== "object") { return clone(base); }
    return {
      id: base.id,
      name: base.name,
      cap: base.cap,
      fast: cleanCount(rec.fast),
      drop: cleanCount(rec.drop),
      same: cleanCount(rec.same),
      locked: !!rec.locked,
      updatedAt: typeof rec.updatedAt === "number" && isFinite(rec.updatedAt) ? rec.updatedAt : 0
    };
  }

  function mergeClasses(keptObj, sharedObj) {
    var out = {};
    var ids = ["1", "2", "3", "4", "5", "6"];
    for (var i = 0; i < ids.length; i++) {
      var id = ids[i];
      var base = DATA.CLASSES[id];
      var a = keptObj && keptObj[id] ? validClassRec(keptObj[id], base) : null;
      var b = sharedObj && sharedObj[id] ? validClassRec(sharedObj[id], base) : null;
      if (a && b) {
        out[id] = b.updatedAt >= a.updatedAt ? b : a;
      } else if (b) {
        out[id] = b.updatedAt >= base.updatedAt ? b : clone(base);
      } else if (a) {
        out[id] = a.updatedAt >= base.updatedAt ? a : clone(base);
      } else {
        out[id] = clone(base);
      }
    }
    return out;
  }

  function sync() {
    var keptCls = (window.PH && PH.kept) ? PH.kept("classes", null) : null;
    var sharedCls = shGet("classes", null);
    var classes = mergeClasses(keptCls, sharedCls);
    var keptAct = (window.PH && PH.kept) ? PH.kept("activeClass", null) : null;
    var sharedAct = shGet("activeClass", null);
    var act = sharedAct || keptAct || "3";
    if (!DATA.CLASSES[act]) { act = "3"; }
    if (keptCls) { shSet("classes", classes); }
    if (keptAct && !sharedAct) { shSet("activeClass", act); }
    return { classes: classes, activeClass: act };
  }

  function save(classes, activeClass) {
    var act = DATA.CLASSES[activeClass] ? activeClass : "3";
    var snap = clone(classes);
    if (window.PH && PH.keep) {
      PH.keep("classes", snap);
      PH.keep("activeClass", act);
    }
    shSet("classes", snap);
    shSet("activeClass", act);
  }

  function resetAllStorage() {
    var fresh = clone(DATA.CLASSES);
    if (window.PH && PH.keep) {
      PH.keep("classes", null);
      PH.keep("activeClass", null);
    }
    shDel("classes");
    shDel("activeClass");
    return { classes: fresh, activeClass: "3" };
  }

  function stats(classes) {
    var ids = ["1", "2", "3", "4", "5", "6"];
    var done = 0, total = 0, fast = 0, drop = 0, same = 0, wrong = 0;
    for (var i = 0; i < ids.length; i++) {
      var c = classes[ids[i]];
      if (c && c.locked) {
        var s = c.fast + c.drop + c.same;
        if (s > 0) {
          done++;
          total += s;
          fast += c.fast;
          drop += c.drop;
          same += c.same;
          wrong += (c.fast + c.drop);
        }
      }
    }
    var rate = total > 0 ? Math.round((wrong / total) * 1000) / 10 : 0;
    return {
      done: done,
      total: total,
      fast: fast,
      drop: drop,
      same: same,
      wrong: wrong,
      rate: rate
    };
  }

  function fallTime(h, g) {
    return Math.sqrt((2 * h) / g);
  }

  function fallY(t, g) {
    return 0.5 * g * t * t;
  }

  function orbitData(vKmS) {
    var v = cleanFloat(vKmS, 2.0, 12.0, 3.0);
    var v1 = Math.sqrt(DATA.G_EARTH * DATA.R_EARTH_KM * 1000) / 1000;
    var rho0 = 1.12;
    var u = v / v1;
    var u2 = u * u;
    var e = u2 - 1;
    var grazeU2 = 2 / (1 + rho0);
    var regime, deg, apogee, label, detail;

    if (u2 < grazeU2) {
      regime = "crash";
      var cosHit = (1 - rho0 * u2) / (1 - u2);
      cosHit = clamp(cosHit, -1, 1);
      deg = Math.round((Math.acos(cosHit) * 180 / Math.PI) * 10) / 10;
      apogee = rho0;
      label = "지표 충돌";
      detail = "낙하 각도 " + deg.toFixed(1) + "° 지점에서 땅에 닿습니다.";
    } else if (v >= 11.2) {
      regime = "escape";
      deg = 0.0;
      apogee = 99;
      label = "지구 탈출";
      detail = "지구 중력을 벗어나 돌아오지 않습니다.";
    } else if (v >= 7.8 && v <= 8.0) {
      regime = "circle";
      deg = 360.0;
      apogee = rho0;
      label = "원 궤도";
      detail = "땅에 닿지 않고 지구를 한 바퀴 완주합니다.";
    } else {
      regime = "ellipse";
      deg = 360.0;
      var rhoPi = (rho0 * u2) / (2 - u2);
      apogee = Math.max(rho0, rhoPi);
      label = "타원 궤도";
      detail = "가장 먼 거리 " + apogee.toFixed(2) + " R인 타원 궤도를 돕니다.";
    }

    var pts = [];
    var maxTh = regime === "crash" ? (deg * Math.PI / 180) : (regime === "escape" ? Math.PI * 0.92 : Math.PI * 2);
    var steps = regime === "crash" ? Math.max(24, Math.round(deg * 1.2)) : 160;
    for (var i = 0; i <= steps; i++) {
      var th = maxTh * (i / steps);
      var denom = 1 + e * Math.cos(th);
      if (denom <= 0.04) { break; }
      var rho = (rho0 * u2) / denom;
      if (regime === "escape" && rho > 4.2) { break; }
      pts.push({
        th: th,
        rho: rho,
        nx: rho * Math.sin(th),
        ny: -rho * Math.cos(th)
      });
    }

    return {
      v: v,
      u: u,
      u2: u2,
      e: e,
      rho0: rho0,
      regime: regime,
      deg: deg,
      apogee: apogee,
      label: label,
      detail: detail,
      pts: pts
    };
  }

  function updateHeaderClass(clsId) {
    var el = document.getElementById("hdr-class");
    if (el) {
      el.textContent = "은하수고 1학년 " + (DATA.CLASSES[clsId] ? DATA.CLASSES[clsId].name : "3반");
    }
  }

  function rectsOverlap(a, b, pad) {
    var p = pad || 0;
    return !(a.right - p <= b.left || b.right - p <= a.left || a.bottom - p <= b.top || b.bottom - p <= a.top);
  }

  function isVisibleEl(el) {
    if (!el || el.nodeType !== 1) { return false; }
    var st = window.getComputedStyle(el);
    if (st.display === "none" || st.visibility === "hidden" || parseFloat(st.opacity) === 0) { return false; }
    var r = el.getBoundingClientRect();
    return r.width > 0.5 && r.height > 0.5;
  }

  function audit() {
    var overflow = (document.documentElement.scrollWidth > 1280 || document.documentElement.scrollHeight > 720);
    var small = 0;
    var all = document.body.querySelectorAll("*");
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      var tag = el.tagName ? el.tagName.toLowerCase() : "";
      if (tag === "script" || tag === "style" || tag === "title") { continue; }
      if (el.closest && (el.closest(".ph-dock") || el.closest("#ph-dock") || el.closest(".deco-mark"))) { continue; }
      if (el.id && el.id.indexOf("ih") === 0) { continue; }
      if (!isVisibleEl(el)) { continue; }
      var hasDirectText = false;
      for (var j = 0; j < el.childNodes.length; j++) {
        var cn = el.childNodes[j];
        if (cn.nodeType === 3 && cn.nodeValue && cn.nodeValue.trim().length > 0) {
          hasDirectText = true;
          break;
        }
      }
      if (hasDirectText) {
        var fs = parseFloat(window.getComputedStyle(el).fontSize);
        if (fs < 17.5) { small++; }
      }
    }

    var overlap = 0;
    if (typeof window.G52.checkOverlaps === "function") {
      overlap = window.G52.checkOverlaps();
    }
    var boxes = document.querySelectorAll("[data-box]");
    for (var k = 0; k < boxes.length; k++) {
      if (!isVisibleEl(boxes[k])) { continue; }
      var br = boxes[k].getBoundingClientRect();
      if (br.left < -1 || br.top < -1 || br.right > 1281 || br.bottom > 721) {
        overflow = true;
      }
    }
    return "overflow=" + overflow + ";small=" + small + ";overlap=" + overlap;
  }

  window.G52 = {
    DATA: DATA,
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    clone: clone,
    clamp: clamp,
    cleanCount: cleanCount,
    cleanFloat: cleanFloat,
    mergeClasses: mergeClasses,
    sync: sync,
    save: save,
    resetAllStorage: resetAllStorage,
    stats: stats,
    fallTime: fallTime,
    fallY: fallY,
    orbitData: orbitData,
    updateHeaderClass: updateHeaderClass,
    rectsOverlap: rectsOverlap,
    isVisibleEl: isVisibleEl,
    audit: audit,
    checkOverlaps: null,
    zero: function () {},
    probe: function () { return "err=" + (window.__ihErr ? window.__ihErr.length : 0); }
  };
})();
