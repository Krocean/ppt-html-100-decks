/* 덱 011 공통 자료와 계산: DATA, WK, shGet / shSet / shDel */

var DATA = {
  cube: {
    w48: {
      ad:  { v: [3647, 3589, 4268, 3997, 3617, 3393, 3489], s1: [159, 153, 266, 230, 177, 194, 188], tc: [33, 33, 58, 52, 37, 44, 41], te: [81, 76, 131, 115, 88, 95, 94], oc: [31, 31, 55, 49, 35, 41, 39], oe: [77, 73, 125, 110, 84, 91, 90] },
      org: { v: [3232, 3087, 3806, 3509, 3117, 2910, 3089], s1: [131, 116, 201, 180, 140, 158, 155], tc: [44, 40, 71, 63, 49, 54, 52], te: [49, 45, 73, 65, 52, 58, 59], oc: [42, 38, 67, 60, 46, 51, 49], oe: [47, 43, 69, 62, 50, 55, 56] },
      ref: { v: [601, 575, 709, 658, 609, 559, 589], s1: [61, 57, 94, 88, 64, 70, 72], tc: [17, 16, 27, 24, 18, 21, 20], te: [27, 24, 41, 38, 29, 30, 31], oc: [16, 15, 25, 23, 17, 20, 19], oe: [26, 23, 39, 36, 27, 28, 29] },
      crm: { v: [1162, 1104, 1343, 1254, 1168, 1078, 1091], s1: [82, 71, 120, 108, 86, 93, 91], tc: [26, 23, 41, 35, 28, 31, 30], te: [32, 29, 47, 43, 33, 36, 35], oc: [24, 21, 39, 33, 26, 29, 28], oe: [30, 27, 45, 41, 31, 34, 33] }
    },
    w49: {
      ad:  { v: [3737, 3613, 4352, 4138, 3611, 3458, 3571], s1: [160, 157, 269, 230, 179, 194, 189], tc: [33, 34, 59, 52, 37, 44, 41], te: [81, 78, 132, 115, 89, 95, 94], oc: [31, 33, 56, 50, 35, 42, 39], oe: [78, 75, 11, 8, 85, 91, 91] },
      org: { v: [3266, 3153, 3762, 3498, 3230, 2935, 3166], s1: [131, 119, 203, 182, 143, 161, 155], tc: [44, 41, 72, 64, 50, 55, 52], te: [49, 46, 74, 66, 53, 59, 59], oc: [42, 39, 69, 61, 48, 52, 50], oe: [47, 44, 4, 3, 51, 57, 57] },
      ref: { v: [614, 589, 718, 688, 623, 569, 589], s1: [62, 58, 96, 90, 64, 71, 74], tc: [17, 16, 28, 25, 18, 21, 20], te: [28, 25, 42, 39, 29, 31, 32], oc: [16, 15, 27, 24, 17, 20, 19], oe: [27, 24, 3, 2, 28, 30, 31] },
      crm: { v: [1161, 1115, 1348, 1313, 1164, 1088, 1111], s1: [82, 71, 123, 108, 88, 94, 93], tc: [26, 23, 42, 35, 29, 31, 31], te: [32, 29, 48, 43, 34, 36, 36], oc: [25, 22, 40, 34, 28, 30, 30], oe: [31, 28, 3, 3, 33, 35, 35] }
    }
  },
  ch:    [["ad", "광고"], ["org", "자연 유입"], ["ref", "친구 추천"], ["crm", "메시지·메일"]],
  steps: [["v", "방문"], ["s1", "구독 시작"], ["try", "결제 시도"], ["card", "카드 승인"], ["easy", "간편결제 승인"]],
  days:  ["월 (11.30)", "화 (12.1)", "수 (12.2)", "목 (12.3)", "금 (12.4)", "토 (12.5)", "일 (12.6)"],
  dayShort: ["월", "화", "수", "목", "금", "토", "일"],
  churn:  [["price", "가격 부담", 331, 338], ["left", "원두가 남음", 402, 396], ["late", "배송 지연", 96, 154], ["taste", "맛·취향", 214, 221], ["etc", "기타", 137, 142]],
  active: [["single", "싱글 200g", 17930, 18304], ["duo", "듀오 400g", 11240, 11552], ["office", "오피스 1kg", 2250, 2322]],
  rev:    [["single", "싱글 200g", 12460, 12720], ["duo", "듀오 400g", 13830, 14210], ["office", "오피스 1kg", 5180, 5350]],
  trend:  [2180, 2214, 2251, 2238, 2290, 2317, 2352, 2341, 2398, 2421, 2450, 2009],
  teams:  ["그로스팀", "광고팀", "결제팀", "CX팀", "상품팀", "데이터팀"]
};

/* 장 사이 공유 저장소 (deck-rules.md 3절 나) */
var NS = "d011.", mem = {};
function shGet(k, d) {
  try {
    var v = localStorage.getItem(NS + k);
    if (v !== null) { return JSON.parse(v); }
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

/* 나무 구축과 계산 API */
var WK = (function () {
  var NODES = {};

  function sum(arr) {
    var s = 0, i;
    for (i = 0; i < arr.length; i++) { s += arr[i]; }
    return s;
  }

  function comma(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function stepArr(w, ch, step) {
    var o = DATA.cube[w][ch], i, out = [];
    if (step === "v") { return o.v; }
    if (step === "s1") { return o.s1; }
    if (step === "try") {
      for (i = 0; i < 7; i++) { out.push(o.tc[i] + o.te[i]); }
      return out;
    }
    if (step === "card") { return o.oc; }
    if (step === "easy") { return o.oe; }
    return [0, 0, 0, 0, 0, 0, 0];
  }

  function add(key, level, label, a, b, unit, good, kids) {
    NODES[key] = {
      key: key,
      level: level,
      label: label,
      a: a,
      b: b,
      unit: unit,
      good: good,
      kids: kids
    };
  }

  function buildTree() {
    var i, j, d, cKey, cLab, sKey, sLab, vA = 0, vB = 0, nA = 0, nB = 0;
    var visitKids = [], newKids = [], chDays, stKids, sDays, aArr, bArr;
    var cA, cB, ca, cb, sA, sB, unit;

    for (i = 0; i < DATA.ch.length; i++) {
      cKey = DATA.ch[i][0];
      cLab = DATA.ch[i][1];

      /* visit/<ch> 및 요일 */
      aArr = DATA.cube.w48[cKey].v;
      bArr = DATA.cube.w49[cKey].v;
      cA = sum(aArr);
      cB = sum(bArr);
      vA += cA;
      vB += cB;
      chDays = [];
      for (d = 0; d < 7; d++) {
        chDays.push("visit/" + cKey + "/d" + d);
        add("visit/" + cKey + "/d" + d, 3, DATA.days[d], aArr[d], bArr[d], "세션", 1, []);
      }
      visitKids.push("visit/" + cKey);
      add("visit/" + cKey, 2, cLab, cA, cB, "세션", 1, chDays);

      /* new/<ch>, 단계 다섯, 요일 일곱 */
      ca = sum(DATA.cube.w48[cKey].oc) + sum(DATA.cube.w48[cKey].oe);
      cb = sum(DATA.cube.w49[cKey].oc) + sum(DATA.cube.w49[cKey].oe);
      nA += ca;
      nB += cb;
      stKids = [];
      for (j = 0; j < DATA.steps.length; j++) {
        sKey = DATA.steps[j][0];
        sLab = DATA.steps[j][1];
        unit = sKey === "v" ? "세션" : "건";
        aArr = stepArr("w48", cKey, sKey);
        bArr = stepArr("w49", cKey, sKey);
        sA = sum(aArr);
        sB = sum(bArr);
        sDays = [];
        for (d = 0; d < 7; d++) {
          sDays.push("new/" + cKey + "/" + sKey + "/d" + d);
          add("new/" + cKey + "/" + sKey + "/d" + d, 4, DATA.days[d], aArr[d], bArr[d], unit, 1, []);
        }
        stKids.push("new/" + cKey + "/" + sKey);
        add("new/" + cKey + "/" + sKey, 3, sLab, sA, sB, unit, 1, sDays);
      }
      newKids.push("new/" + cKey);
      add("new/" + cKey, 2, cLab, ca, cb, "건", 1, stKids);
    }

    add("visit", 1, "방문", vA, vB, "세션", 1, visitKids);
    add("new", 1, "신규 구독", nA, nB, "건", 1, newKids);

    function addFlat(rootKey, rootLabel, unit, good, list) {
      var k, totA = 0, totB = 0, kids = [], row, kPath;
      for (k = 0; k < list.length; k++) {
        row = list[k];
        totA += row[2];
        totB += row[3];
        kPath = rootKey + "/" + row[0];
        kids.push(kPath);
        add(kPath, 2, row[1], row[2], row[3], unit, good, []);
      }
      add(rootKey, 1, rootLabel, totA, totB, unit, good, kids);
    }

    addFlat("churn", "구독 해지", "건", -1, DATA.churn);
    addFlat("active", "활성 구독자", "명", 1, DATA.active);
    addFlat("rev", "주간 매출", "만원", 1, DATA.rev);

    add("", 0, "49주차 지표", 0, 0, "", 1, ["visit", "new", "churn", "active", "rev"]);
  }

  buildTree();

  function node(key) {
    if (typeof key !== "string") { return null; }
    return Object.prototype.hasOwnProperty.call(NODES, key) ? NODES[key] : null;
  }

  function parts(key) {
    var n = node(key);
    if (!n) { return null; }
    var d = n.b - n.a;
    var p = n.a === 0 ? 0 : Math.round((d / n.a) * 1000) / 10;
    var isRed = n.key === "" ? false : (n.good === 1 ? p <= -10 : p >= 5);
    var dStr = d === 0 ? "\u2013" : (d > 0 ? "\u25B2" + comma(d) : "\u25BC" + comma(-d));
    var pStr = d === 0 ? "\u2013" : (d > 0 ? "\u25B2" : "\u25BC") + Math.abs(p).toFixed(1) + "%";
    return {
      a: n.a,
      b: n.b,
      d: d,
      p: p,
      aStr: comma(n.a),
      bStr: comma(n.b),
      dStr: dStr,
      pStr: pStr,
      red: isRed
    };
  }

  function red(key) {
    var r = parts(key);
    return r ? r.red : false;
  }

  function fmt(key) {
    var r = parts(key);
    if (!r) { return ""; }
    return r.aStr + "|" + r.bStr + "|" + r.dStr + "|" + r.pStr + "|" + (r.red ? "red" : "no");
  }

  function path(key) {
    var n = node(key);
    if (!n) { return ""; }
    if (key === "") { return n.label; }
    var segs = key.split("/"), out = [], cur = "", i, m;
    for (i = 0; i < segs.length; i++) {
      cur = cur ? cur + "/" + segs[i] : segs[i];
      m = node(cur);
      if (m) { out.push(m.label); }
    }
    return out.join(" \u203A ");
  }

  function cause(key) {
    if (typeof key !== "string") { return ""; }
    var segs = key.split("/");
    if (segs.length !== 3 || segs[0] !== "new") { return ""; }
    var ch = segs[1], step = segs[2];
    if (step !== "easy" && step !== "card") { return ""; }
    if (!DATA.cube.w48[ch] || !DATA.cube.w49[ch]) { return ""; }
    var tField = step === "easy" ? "te" : "tc";
    var oField = step === "easy" ? "oe" : "oc";
    var aTry = DATA.cube.w48[ch][tField], aOk = DATA.cube.w48[ch][oField];
    var bTry = DATA.cube.w49[ch][tField], bOk = DATA.cube.w49[ch][oField];
    var badDays = [], d, ra, rb;
    for (d = 0; d < 7; d++) {
      ra = aTry[d] > 0 ? aOk[d] / aTry[d] : 0;
      rb = bTry[d] > 0 ? bOk[d] / bTry[d] : 0;
      if (ra - rb > 0.20) { badDays.push(d); }
    }
    if (!badDays.length) { return ""; }

    var sumATry = 0, sumAOk = 0, sumBTry = 0, sumBOk = 0, i, idx, c, kCh, lost = 0;
    for (i = 0; i < badDays.length; i++) {
      idx = badDays[i];
      sumATry += aTry[idx];
      sumAOk += aOk[idx];
      sumBTry += bTry[idx];
      sumBOk += bOk[idx];
      for (c = 0; c < DATA.ch.length; c++) {
        kCh = DATA.ch[c][0];
        lost += DATA.cube.w48[kCh][oField][idx] - DATA.cube.w49[kCh][oField][idx];
      }
    }
    var rateA = (sumAOk / sumATry * 100).toFixed(1);
    var rateB = (sumBOk / sumBTry * 100).toFixed(1);
    var newNode = NODES["new"];
    var totalDrop = newNode.a - newNode.b;
    var rest = lost - totalDrop;
    var dayNames = [];
    for (i = 0; i < badDays.length; i++) { dayNames.push(DATA.dayShort[badDays[i]]); }
    var methodLabel = step === "easy" ? "간편결제" : "카드";

    return "원인: " + dayNames.join("\u00B7") + " " + methodLabel + " 승인율 " +
      rateA + "% \u2192 " + rateB + "%. 네 경로 합계로 이틀 동안 \u25BC" + comma(lost) +
      "건, 그 밖에서 \u25B2" + comma(rest) + "건, 그래서 주간 \u25BC" + comma(totalDrop) + "건입니다.";
  }

  function check() {
    var errs = [], topKeys = ["visit", "new", "churn", "active", "rev"];
    var i, j, d, k, n, sumA, sumB, kid, cKey, sKey, w, o;

    /* 1. 맨 위 다섯 줄 = 아래 줄의 합 (48, 49주차) */
    for (i = 0; i < topKeys.length; i++) {
      n = NODES[topKeys[i]];
      sumA = 0; sumB = 0;
      for (j = 0; j < n.kids.length; j++) {
        kid = NODES[n.kids[j]];
        sumA += kid.a; sumB += kid.b;
      }
      if (sumA !== n.a || sumB !== n.b) { errs.push("top-sum:" + n.key); }
    }

    /* 2. 경로마다 card + easy = new/<ch>, 단계마다 요일 합 = 단계 값, visit/<ch> = new/<ch>/v */
    for (i = 0; i < DATA.ch.length; i++) {
      cKey = DATA.ch[i][0];
      var nCh = NODES["new/" + cKey];
      var nCard = NODES["new/" + cKey + "/card"];
      var nEasy = NODES["new/" + cKey + "/easy"];
      if (nCard.a + nEasy.a !== nCh.a || nCard.b + nEasy.b !== nCh.b) { errs.push("card+easy:" + cKey); }

      var nVisit = NODES["visit/" + cKey];
      var nNewV = NODES["new/" + cKey + "/v"];
      if (nVisit.a !== nNewV.a || nVisit.b !== nNewV.b) { errs.push("visit=new-v:" + cKey); }

      sumA = 0; sumB = 0;
      for (d = 0; d < 7; d++) {
        kid = NODES["visit/" + cKey + "/d" + d];
        sumA += kid.a; sumB += kid.b;
      }
      if (sumA !== nVisit.a || sumB !== nVisit.b) { errs.push("visit-days:" + cKey); }

      for (j = 0; j < DATA.steps.length; j++) {
        sKey = DATA.steps[j][0];
        var nStep = NODES["new/" + cKey + "/" + sKey];
        sumA = 0; sumB = 0;
        for (d = 0; d < 7; d++) {
          kid = NODES["new/" + cKey + "/" + sKey + "/d" + d];
          sumA += kid.a; sumB += kid.b;
        }
        if (sumA !== nStep.a || sumB !== nStep.b) { errs.push("step-days:" + cKey + "/" + sKey); }
      }
    }

    /* 3. 요일마다 s1 <= v, tc + te <= s1, oc <= tc, oe <= te */
    var weeks = ["w48", "w49"];
    for (w = 0; w < weeks.length; w++) {
      for (i = 0; i < DATA.ch.length; i++) {
        cKey = DATA.ch[i][0];
        o = DATA.cube[weeks[w]][cKey];
        for (d = 0; d < 7; d++) {
          if (o.s1[d] > o.v[d] || o.tc[d] + o.te[d] > o.s1[d] || o.oc[d] > o.tc[d] || o.oe[d] > o.te[d]) {
            errs.push("funnel:" + weeks[w] + "/" + cKey + "/d" + d);
          }
        }
      }
    }

    /* 4. 활성 구독자 증가 = 신규 - 해지 (49주차) */
    if ((NODES.active.b - NODES.active.a) !== (NODES["new"].b - NODES.churn.b)) {
      errs.push("active-delta");
    }

    /* 5. trend 끝 둘 = 2450, 2009 */
    var len = DATA.trend.length;
    if (DATA.trend[len - 2] !== NODES["new"].a || DATA.trend[len - 1] !== NODES["new"].b) {
      errs.push("trend-tail");
    }

    if (errs.length) { return "BAD " + errs.join("; "); }
    var summary = [];
    for (i = 0; i < topKeys.length; i++) {
      k = topKeys[i];
      summary.push(NODES[k].a + ">" + NODES[k].b);
    }
    return "ok " + summary.join(" ");
  }

  function parent(key) {
    if (!key) { return null; }
    var idx = key.lastIndexOf("/");
    return idx < 0 ? "" : key.slice(0, idx);
  }

  function id(key) {
    return String(key).replace(/\//g, "-");
  }

  return {
    node: node,
    parts: parts,
    fmt: fmt,
    red: red,
    path: path,
    cause: cause,
    check: check,
    parent: parent,
    id: id,
    comma: comma
  };
}());
