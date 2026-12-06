/* Deck 047: data, calculations, state, actions */
var DATA = { day: "2026-08-06", t0: 6, dt: 0.5,
  ref: [26.2,26.9,28,29.4,30.5,31.8,32.9,34.3,35.7,37,38.2,39.6,40.7,41.4,42.3,43,43.2,42.9,42.4,41.7,40.5,39.1,37.3,35.4,33.8,31.8,30.3,28.7,27.4],
  stops: [
    {id:"S01",name:"미루시청 앞",x:58,row:1,kind:"n",mx:208,my:90,tr:3,sh:0,bd:0,na:180,bp:1,
     c:[25.8,26.8,27.3,28.2,28.7,29.7,30.4,31,31.7,32.4,32.8,34.1,34.7,35.5,36.5,37.2,37.7,37.4,37.5,37.1,36.3,35.7,34.7,33.4,32.2,31,29.8,28.5,27.6]},
    {id:"S02",name:"느티나무길 입구",x:74,row:1,kind:"n",mx:60,my:56,tr:3,sh:0,bd:0,na:90,bp:2,
     c:[25.9,26.6,27.7,28,28.8,29.5,30.5,30.9,31.4,32.5,32.9,33.9,34.8,35.8,36.6,36.9,37.3,37.4,37.4,36.9,36.1,35.5,34.6,33.8,32.3,31.2,29.6,28.4,27.5]},
    {id:"S03",name:"미루천 다리",x:9,row:0,kind:"n",mx:237,my:120,tr:0,sh:1,bd:0,na:0,bp:0,
     c:[26.2,27.1,28.1,29.3,30.3,31.6,33.1,34.3,35.9,37.1,38.2,39.5,40.6,41.7,42.2,42.8,43,42.7,42.6,41.4,40.4,38.9,37.5,35.8,34,32,30.4,28.8,27.7]},
    {id:"S04",name:"은행나무길 중앙",x:88,row:1,kind:"n",mx:154,my:54,tr:4,sh:1,bd:0,na:90,bp:2,
     c:[25.8,26.3,27,28,28.2,29,29.1,29.8,30.1,30.4,31.2,31.9,32.8,33.9,34.4,34.8,35.3,35.8,35.7,35.4,35,34.3,33.9,32.8,32.2,30.8,29.5,28.5,27.2]},
    {id:"S05",name:"새터 사거리",x:22,row:0,kind:"n",mx:158,my:21,tr:1,sh:0,bd:0,na:0,bp:0,
     c:[26.1,27,27.7,28.7,30.1,30.9,32.3,33.2,34.4,35.7,36.6,37.9,38.9,39.8,40.3,40.8,41,41.3,41.1,40,39,38,36.8,35,33.2,31.8,30.3,28.5,27.2]},
    {id:"S06",name:"둔치 주차장 앞",x:0,row:0,kind:"n",mx:109,my:84,tr:0,sh:0,bd:0,na:90,bp:1,
     c:[25.9,27.2,28,29.3,30.6,31.5,33.1,34.3,35.4,37,37.9,39.2,40.2,41.4,42,42.6,42.9,42.7,42.1,41.3,40.1,38.7,37.5,35.3,33.6,31.7,30,28.8,27.6]},
    {id:"S07",name:"미루타워 북쪽",x:6,row:0,kind:"b",mx:250,my:85,tr:0,sh:1,bd:2,na:270,bp:0,
     c:[25.8,26.4,26.6,27.1,27.4,28.2,28.7,29.5,30.7,31.4,32.4,33,34.2,35.2,35.9,36.5,36.9,42.3,41.7,40.9,40,38.4,36.8,35.1,33.7,32,30.3,28.5,27.2]},
    {id:"S08",name:"솔밭초등학교",x:63,row:1,kind:"n",mx:17,my:54,tr:3,sh:1,bd:0,na:90,bp:0,
     c:[26.1,26.5,27.4,27.7,28.3,29,29.6,30.4,31.1,31.7,32.5,33.1,34.2,35,35.7,36.6,36.8,36.8,37.1,36.5,35.7,35,34.3,33.6,32.3,30.7,29.7,28.3,27.5]},
    {id:"S09",name:"장터 입구",x:18,row:0,kind:"n",mx:113,my:125,tr:0,sh:0,bd:0,na:135,bp:2,
     c:[26.4,27.2,28,29.2,30.3,31.2,32.4,33.7,34.8,35.9,37.3,38.2,39.6,40.3,41.3,42,41.9,41.8,41.5,40.7,39.8,38.2,36.6,35.2,33.3,32,30.2,28.5,27.2]},
    {id:"S10",name:"미루역 동쪽",x:47,row:1,kind:"n",mx:251,my:16,tr:2,sh:1,bd:0,na:90,bp:0,
     c:[26.2,26.7,27.8,28.8,29.8,30.5,31.3,32.4,33,34.1,34.7,36.1,37.1,37.8,38.9,39.1,39.5,39.6,39.1,39,37.6,36.9,35.6,34.4,32.9,31.6,29.9,28.6,27.7]},
    {id:"S11",name:"도서관 앞",x:79,row:1,kind:"n",mx:193,my:123,tr:4,sh:0,bd:0,na:90,bp:0,
     c:[26.2,26.9,27.4,28,28.7,29.2,29.9,30.5,31.1,31.4,32.1,32.8,34.2,35.1,35.6,36.3,36.7,36.6,36.9,36.5,35.7,35.3,34.3,33.5,32.2,30.9,29.7,28.5,27.5]},
    {id:"S12",name:"벚나무길 가운데",x:71,row:1,kind:"s",mx:209,my:17,tr:3,sh:0,bd:0,na:90,bp:0,
     c:[26,26.9,28,29,30.3,31.3,32.1,33.7,34.5,35.7,36.8,37.9,39.2,40.1,41.1,41.3,41.6,41.6,41.4,40.5,39.7,38.3,36.7,35.2,33.3,31.7,30,28.4,27.5]},
    {id:"S13",name:"버들아파트",x:54,row:1,kind:"n",mx:77,my:85,tr:2,sh:0,bd:0,na:135,bp:1,
     c:[26.2,26.8,27.6,28.5,29,29.8,30.4,31.5,32.1,32.7,33.9,34.7,35.8,36.3,37.4,38,38.3,38.6,37.9,37.8,36.7,36.2,34.9,34,32.7,31,29.7,28.3,27.3]},
    {id:"S14",name:"체육공원",x:92,row:1,kind:"n",mx:67,my:20,tr:4,sh:1,bd:0,na:135,bp:0,
     c:[25.8,26.6,27,27.7,28,28.3,28.9,29.4,29.6,29.8,30.1,30.9,31.7,33,33.6,34.1,34.7,34.8,34.8,34.5,34.1,33.8,33.6,32.8,31.5,30.9,29.7,28.1,27.4]},
    {id:"S15",name:"물류단지 입구",x:4,row:0,kind:"n",mx:110,my:51,tr:0,sh:0,bd:0,na:45,bp:0,
     c:[25.9,26.7,27.9,29.2,30.3,31.3,32.5,33.6,35,36,37.6,38.5,40,40.8,41.7,42.2,42.2,42,41.5,41.1,39.9,38.3,37,35.1,33.5,31.7,30,28.4,27.4]},
    {id:"S16",name:"미루종합병원",x:67,row:1,kind:"n",mx:33,my:18,tr:3,sh:1,bd:0,na:90,bp:2,
     c:[26.2,26.7,27.4,28.1,29.1,29.8,30.4,30.9,31.7,32.5,32.8,33.9,34.8,35.7,36.8,37,37.7,37.9,37.6,37,36.1,35.7,34.7,33.8,32.3,31,29.6,28.3,27.7]},
    {id:"S17",name:"유리마루빌딩 앞",x:84,row:1,kind:"g",mx:77,my:116,tr:4,sh:0,bd:1,na:135,bp:0,
     c:[25.7,26.6,27.1,27.8,28.2,28.6,29.4,29.8,29.8,30.4,31,31.9,32.6,35.5,38.4,40.8,42.6,43.7,43.5,42.4,40.9,38.8,35.6,33.1,32.1,30.7,29.5,28.5,27.4]},
    {id:"S18",name:"중앙로 환승장",x:27,row:0,kind:"n",mx:25,my:123,tr:1,sh:1,bd:0,na:225,bp:0,
     c:[25.9,26.6,27.6,28.4,29.7,30.4,31.7,32.3,33.7,34.5,35.3,36.8,37.7,38.8,39.6,40,40.1,40.1,40.1,39.1,38.6,37.5,36.1,34.4,33.1,31.5,29.9,28.3,27.6]},
    {id:"S19",name:"북부순환로 방음벽",x:65,row:1,kind:"r",mx:32,my:83,tr:3,sh:2,bd:3,na:180,bp:1,
     c:[25.9,26.5,27.5,28.6,29.3,30.1,30.7,32.7,34.8,36.5,37.4,38,39.3,40.2,40.8,41.2,41.6,42,41.7,41.3,40.3,40.6,39.2,37.8,36.6,34.8,33.4,31.9,30.5]},
    {id:"S20",name:"플라타너스길",x:96,row:1,kind:"n",mx:161,my:124,tr:4,sh:1,bd:0,na:90,bp:0,
     c:[25.8,26.4,27.3,28,28.4,28.9,29.2,29.9,30.3,30.6,30.9,32,33,33.4,34.4,34.9,35.5,35.6,35.9,35.1,34.7,34.7,34.1,33.2,31.8,30.9,29.9,28.3,27.2]},
    {id:"S21",name:"구청 별관",x:41,row:1,kind:"n",mx:238,my:52,tr:2,sh:1,bd:0,na:180,bp:0,
     c:[26,26.9,28,28.7,29.9,30.8,31.9,32.9,33.9,34.8,35.6,36.8,37.9,38.8,39.6,40,40.5,40.3,40.1,39.5,38.4,37.3,36,34.9,33.3,31.4,30.2,28.8,27.4]},
    {id:"S22",name:"중앙시장 뒷길",x:31,row:0,kind:"n",mx:198,my:49,tr:1,sh:1,bd:0,na:225,bp:0,
     c:[26,27.1,28,28.9,29.9,31,31.9,32.9,34.4,35,36.2,37.2,38.4,39.3,40.1,40.8,41.1,40.8,40.5,40,38.8,38,36.5,35,33.4,31.7,30.1,28.4,27.5]},
    {id:"S23",name:"미루고등학교",x:82,row:1,kind:"n",mx:107,my:22,tr:4,sh:1,bd:0,na:90,bp:1,
     c:[25.8,26.4,27,27.7,28.5,29,29.5,29.6,30.2,30.6,30.9,32,32.8,34,34.3,34.9,35.5,35.7,35.6,35.3,34.7,34.7,33.7,32.8,32.1,30.9,29.8,28.5,27.6]},
    {id:"S24",name:"종점 차고지",x:13,row:0,kind:"n",mx:160,my:91,tr:0,sh:1,bd:0,na:0,bp:0,
     c:[25.8,27.1,27.7,28.9,29.8,30.7,32,33.2,34.3,35.4,36.4,37.7,38.7,39.9,40.4,41,41.5,41.1,40.7,40,38.9,37.8,36.5,34.9,33,31.6,29.9,28.5,27.5]}
  ] };

var _yVal = [], _fitVal = null;
(function () {
  var n = DATA.stops.length, i, k, sum, yv, x, sx = 0, sy = 0, sxx = 0, sxy = 0;
  for (i = 0; i < n; i++) {
    sum = 0;
    for (k = 14; k <= 18; k++) { sum += DATA.ref[k] - DATA.stops[i].c[k]; }
    yv = Math.round((sum / 5) * 100) / 100;
    _yVal.push(yv);
    x = DATA.stops[i].x;
    sx += x; sy += yv; sxx += x * x; sxy += x * yv;
  }
  var b = (n * sxy - sx * sy) / (n * sxx - sx * sx);
  var a = (sy - b * sx) / n;
  _fitVal = { a: a, b: b };
}());

function zero24() {
  var a = [], i;
  for (i = 0; i < 24; i++) { a.push(0); }
  return a;
}
function isNonNegInt(v) {
  return typeof v === "number" && isFinite(v) && v >= 0 && Math.floor(v) === v;
}
function clampInt(v, lo, hi) {
  return v < lo ? lo : (v > hi ? hi : v);
}
function loadRec() {
  var asked = zero24(), log = [], visitor = 0, raw = null, i, ok, pair;
  if (window.PH && typeof PH.kept === "function") { raw = PH.kept("rec", null); }
  if (raw && typeof raw === "object") {
    if (Array.isArray(raw.asked) && raw.asked.length === 24) {
      ok = true;
      for (i = 0; i < 24; i++) { if (!isNonNegInt(raw.asked[i])) { ok = false; break; } }
      if (ok) { asked = raw.asked.slice(); }
    }
    if (Array.isArray(raw.log)) {
      ok = true;
      for (i = 0; i < raw.log.length; i++) {
        pair = raw.log[i];
        if (!Array.isArray(pair) || pair.length !== 2 || !isNonNegInt(pair[0]) || !isNonNegInt(pair[1]) || pair[1] > 23) {
          ok = false; break;
        }
      }
      if (ok) { log = raw.log.slice(-300); }
    }
    if (isNonNegInt(raw.visitor)) { visitor = raw.visitor; }
  }
  return { asked: asked, log: log, visitor: visitor };
}

var _init = loadRec();
var S = {
  view: "all",
  stop: -1,
  step: 1,
  path: "",
  pos: -1,
  p30: [],
  ti: 16,
  asked: _init.asked,
  log: _init.log,
  visitor: _init.visitor,
  last: -1,
  arm: false
};

var D47 = (function () {
  var onRender = null;
  var fx = { origin: null, drawCurve: false, pulsePanel: false, revealStep: 0 };
  var SECS = ["ga", "na", "da", "ma"];
  var DEF30 = [16, 6, 9];

  function y(i) { return _yVal[i]; }
  function fit() { return { a: _fitVal.a, b: _fitVal.b }; }
  function res(i) {
    return Math.round((_yVal[i] - (_fitVal.a + _fitVal.b * DATA.stops[i].x)) * 100) / 100;
  }
  function rowStats() {
    var s1 = 0, n1 = 0, s0 = 0, n0 = 0, i;
    for (i = 0; i < 24; i++) {
      if (DATA.stops[i].row) { s1 += _yVal[i]; n1++; } else { s0 += _yVal[i]; n0++; }
    }
    var m1 = s1 / n1, m0 = s0 / n0;
    return { m1: m1, m0: m0, n1: n1, n0: n0, diff: m1 - m0 };
  }
  function head() { return rowStats().diff; }
  function px(xv) { return 410 + (xv / 100) * 508; }
  function py(yv) { return 566 - ((yv + 1) / 11) * 416; }
  function dotPos(i) { return { x: px(DATA.stops[i].x), y: py(_yVal[i]) }; }

  function rank() {
    var list = [], i;
    for (i = 0; i < 24; i++) { if (S.asked[i] > 0) { list.push(i); } }
    list.sort(function (a, b) {
      if (S.asked[b] !== S.asked[a]) { return S.asked[b] - S.asked[a]; }
      var ra = Math.abs(res(a)), rb = Math.abs(res(b));
      if (rb !== ra) { return rb - ra; }
      return a - b;
    });
    return list;
  }
  function p30() {
    var r = rank(), path = r.slice(0, 3), i;
    for (i = 0; i < DEF30.length && path.length < 3; i++) {
      if (path.indexOf(DEF30[i]) < 0) { path.push(DEF30[i]); }
    }
    return { path: path, k: Math.min(3, r.length) };
  }
  function sec() {
    return (S.view === "all" && S.path === "p3" && S.pos >= 0 && S.pos < 4) ? SECS[S.pos] : "";
  }
  function timeStr(k) {
    var m = Math.round((DATA.t0 + k * DATA.dt) * 60);
    var hh = Math.floor(m / 60), mm = m % 60;
    return (hh < 10 ? "0" : "") + hh + ":" + (mm < 10 ? "0" : "") + mm;
  }
  function read() {
    var idx = S.stop >= 0 ? S.stop : 0, k = S.ti;
    var rv = DATA.ref[k], cv = DATA.stops[idx].c[k], dv = rv - cv;
    var ds = (Math.abs(dv) < 0.05 ? 0 : dv).toFixed(1);
    return timeStr(k) + "/" + rv.toFixed(1) + "/" + cv.toFixed(1) + "/" + ds;
  }
  function saveRec() {
    if (window.PH && typeof PH.keep === "function") {
      PH.keep("rec", { asked: S.asked.slice(), log: S.log.slice(), visitor: S.visitor });
    }
  }
  function emit() { if (typeof onRender === "function") { onRender(); } }
  function clearFx() { fx.drawCurve = false; fx.pulsePanel = false; fx.revealStep = 0; }

  function ask(i, from) {
    if (typeof i !== "number" || i < 0 || i > 23) { return; }
    i = Math.floor(i);
    clearFx();
    S.arm = false;
    if (i !== S.last) {
      S.asked[i] += 1;
      if (S.visitor === 0) { S.visitor = 1; }
      S.log.push([S.visitor, i]);
      if (S.log.length > 300) { S.log.splice(0, S.log.length - 300); }
      S.last = i;
      saveRec();
    }
    S.view = "stop";
    S.stop = i;
    S.step = 1;
    S.ti = 16;
    if (S.path === "p30") { S.path = ""; S.pos = -1; }
    fx.origin = (from && typeof from.x === "number" && typeof from.y === "number") ? from : dotPos(i);
    fx.drawCurve = true;
    emit();
  }
  function start30() {
    var wasStop = S.view === "stop";
    clearFx();
    S.arm = false;
    S.p30 = p30().path.slice();
    S.path = "p30";
    S.pos = 0;
    S.view = "stop";
    S.stop = S.p30[0];
    S.step = 3;
    S.ti = 16;
    S.visitor += 1;
    S.last = -1;
    saveRec();
    fx.origin = dotPos(S.stop);
    if (wasStop) { fx.pulsePanel = true; }
    emit();
  }
  function start3() {
    clearFx();
    S.arm = false;
    S.path = "p3";
    S.pos = 0;
    S.view = "all";
    S.stop = -1;
    S.visitor += 1;
    S.last = -1;
    saveRec();
    emit();
  }
  function fwd() {
    clearFx();
    S.arm = false;
    if (S.view === "stop") {
      if (S.step < 3) {
        S.step += 1;
        fx.revealStep = S.step;
      } else if (S.path === "p30") {
        if (S.pos < S.p30.length - 1) {
          S.pos += 1;
          S.stop = S.p30[S.pos];
          S.step = 3;
          S.ti = 16;
          fx.origin = dotPos(S.stop);
          fx.pulsePanel = true;
        } else {
          S.view = "all"; S.stop = -1; S.path = ""; S.pos = -1;
        }
      } else {
        S.view = "all"; S.stop = -1;
      }
      emit();
    } else {
      if (S.path === "") {
        start3();
      } else if (S.path === "p3") {
        if (S.pos < 3) { S.pos += 1; } else { S.path = ""; S.pos = -1; }
        emit();
      } else {
        start3();
      }
    }
  }
  function back() {
    clearFx();
    S.arm = false;
    if (S.view === "stop") {
      if (S.path === "p30") {
        if (S.pos > 0) {
          S.pos -= 1;
          S.stop = S.p30[S.pos];
          S.step = 3;
          S.ti = 16;
          fx.origin = dotPos(S.stop);
          fx.pulsePanel = true;
        } else {
          S.view = "all"; S.stop = -1; S.path = ""; S.pos = -1;
        }
      } else if (S.step > 1) {
        S.step -= 1;
      } else {
        S.view = "all"; S.stop = -1;
      }
      emit();
    } else if (S.path === "p3") {
      if (S.pos > 0) { S.pos -= 1; } else { S.path = ""; S.pos = -1; }
      emit();
    } else {
      emit();
    }
  }
  function home() {
    clearFx();
    S.arm = false;
    if (S.view === "stop") {
      S.view = "all";
      S.stop = -1;
      if (S.path === "p30") { S.path = ""; S.pos = -1; }
    } else {
      S.path = "";
      S.pos = -1;
      S.last = -1;
    }
    emit();
  }
  function wipe() {
    clearFx();
    if (!S.arm) {
      S.arm = true;
      emit();
      return;
    }
    S.asked = zero24();
    S.log = [];
    S.visitor = 0;
    S.last = -1;
    S.arm = false;
    if (window.PH && typeof PH.keep === "function") { PH.keep("rec", null); }
    emit();
  }
  function setTi(k) {
    clearFx();
    S.arm = false;
    S.ti = clampInt(Math.round(k), 0, 28);
    emit();
  }
  function stepTi(d) { setTi(S.ti + d); }
  function seed(str) {
    clearFx();
    S.asked = zero24();
    if (str) {
      var parts = String(str).split(","), i, kv, k, v, idx;
      for (i = 0; i < parts.length; i++) {
        kv = parts[i].trim().split(":");
        if (kv.length < 2) { continue; }
        k = kv[0].trim();
        v = Math.max(0, parseInt(kv[1], 10) || 0);
        if (k === "all") {
          for (idx = 0; idx < 24; idx++) { S.asked[idx] = v; }
        } else {
          idx = parseInt(k, 10) - 1;
          if (idx >= 0 && idx < 24) { S.asked[idx] = v; }
        }
      }
    }
    emit();
  }
  function go(str) {
    clearFx();
    S.arm = false;
    var s = String(str || "all").trim(), p = s.split(":"), idx, st, pos;
    if (p[0] === "stop") {
      idx = clampInt((parseInt(p[1], 10) || 1) - 1, 0, 23);
      st = clampInt(parseInt(p[2], 10) || 1, 1, 3);
      S.view = "stop"; S.stop = idx; S.step = st; S.ti = 16; S.path = ""; S.pos = -1;
      fx.origin = dotPos(idx);
    } else if (p[0] === "p3") {
      pos = clampInt(parseInt(p[1], 10) || 0, 0, 3);
      S.view = "all"; S.stop = -1; S.path = "p3"; S.pos = pos;
    } else if (p[0] === "p30") {
      pos = clampInt(parseInt(p[1], 10) || 0, 0, 2);
      S.p30 = p30().path.slice();
      S.path = "p30"; S.pos = pos; S.view = "stop"; S.stop = S.p30[pos]; S.step = 3; S.ti = 16;
      fx.origin = dotPos(S.stop);
    } else {
      S.view = "all"; S.stop = -1; S.path = ""; S.pos = -1;
    }
    emit();
  }

  return {
    ready: true,
    y: y,
    fit: fit,
    res: res,
    head: head,
    rowStats: rowStats,
    px: px,
    py: py,
    dotPos: dotPos,
    rank: rank,
    p30: p30,
    sec: sec,
    timeStr: timeStr,
    read: read,
    ask: ask,
    fwd: fwd,
    back: back,
    home: home,
    start30: start30,
    start3: start3,
    wipe: wipe,
    setTi: setTi,
    stepTi: stepTi,
    seed: seed,
    go: go,
    _fx: fx,
    _clearFx: clearFx,
    _bind: function (fn) { onRender = fn; }
  };
}());
window.D47 = D47;
