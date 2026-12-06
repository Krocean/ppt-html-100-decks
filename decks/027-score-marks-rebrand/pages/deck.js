/* Deck 027: 온밀 베이커리 — 자료, 스크롤 지도, 칼금 규칙, 그리기 도우미 */

var STAFF = "함재근05o0 변영순05b1 길정란05s1 표상철05b1 남미경06s6 송영배06b5 어봉수07s3 추명수07s14 엄영숙07s7 국명자08s9 강창호08d0 구현숙09s14 선영길09b1 나종태09s1 편재식09s12 육인숙10b3 신만석10d0 남석진10s7 신동수10o0 은학수11b1 기정희11b14 선덕희11s13 설지영12s10 윤순덕12s12 곽성호12s5 민상현12b3 차광수12s2 기춘식13s13 류현정13s8 류소영13s1 손형준13o0 허정훈13b8 방동욱14s5 성길수14b10 손연주14s2 성경자14o0 오윤정15s3 선아름15s14 추유리15b5 남송이15b5 심나영15b6 소기현15d0 소한솔16s3 정보람16b2 백수진16s7 고병호16b12 천미진16b8 고종민16s6 윤말숙16s3 배민정17b5 윤동현17b11 백현우17s5 민진우17s7 전기석17o0 현혜진17s9 봉소라17s6 소다혜18d0 전순남18b11 도혜원18s4 옥미숙18d0 채승현18b4 탁영훈18o0 곽은정19s4 변병철19o0 모서윤19o0 반정자19b8 문상우19s11 진성훈19s8 노미란19b7 성태호19b7 함지혜20s1 심나은20d0 손누리20b12 국민서20s12 엄경아20s13 염선영21b14 은채원21b7 기민준21b13 신창민21d0 김재훈21b2 황가은21b4 명슬기21b9 안다솜21s3 안하람21b11 심건우22s10 권단비22s4 반성민22b6 조대현22s8 송재석22s1 조예준22s9 제하린22b3 최주원22d0 엄은영22s2 탁유나22s6 류주희23s4 조서연23b1 서현준23s4 최유주23b6 석태윤23b13 우은주23o0 백우빈23s9 진미라23s6 양한별23s10 추세아23b14 문승우24b8 임선우24b10 편가람24b4 박준서24b1 송솔비24s11 연은우24d0 용로운24b2 구이랑24b12 유해준24b7 주하은24b4 전수아24b3 석성진24s2 구소율25d0 유다은25s10 길세영25o0 민지우25s14 국경민25d0 위다온25s1 어보람25b13 강라희25o0 표지안25b2 인성진25s5 오슬기25s13 함보늬26b10 노도윤26o0 주마루26s5 장예린26d0 마도현26s8 곽시우26s2 방지호26s12 반초롱26b9 황새봄26b9 명연우26s11 차동욱26b6 지시현26s11 채하람26s7".split(" ").map(function (s) {
  return [s.slice(0, 3), 2000 + Number(s.slice(3, 5)), s.charAt(5), Number(s.slice(6))];
});
var STORES = ["본사", "본점", "시장점", "역전점", "시청앞점", "호수공원점", "대학로점", "터미널점", "강변점", "도서관앞점", "산단점", "신시가지점", "병원앞점", "체육공원점", "솔내역점"];
var OPEN = [0, 2005, 2007, 2009, 2010, 2012, 2013, 2015, 2016, 2017, 2019, 2021, 2022, 2024, 2026];
var SWAPDAY = ["", "1월 5일(화)", "1월 6일(수)", "1월 7일(목)", "1월 8일(금)", "1월 11일(월)", "1월 12일(화)", "1월 13일(수)", "1월 14일(목)", "1월 15일(금)", "1월 18일(월)", "1월 19일(화)", "1월 20일(수)", "1월 21일(목)", "1월 22일(금)"];

function roleOf(id) {
  if (id === 1) { return "대표 · 본사"; }
  if (id === 65) { return "브랜드 디자이너 · 본사"; }
  var r = STAFF[id - 1];
  if (!r) { return ""; }
  if (r[2] === "b") { return "제빵 · " + STORES[r[3]]; }
  if (r[2] === "s") { return "매장 · " + STORES[r[3]]; }
  if (r[2] === "d") { return "배송팀"; }
  return "본사";
}

/* 3.2 스크롤 지도 */
var STOPS = [0, 800, 1600, 2400, 3200, 3600, 4000, 4400, 4800, 5600, 6400, 7200, 8320, 9000, 9680, 10400, 11600];
var NAV_Y = [0, 1600, 2400, 3200, 5600, 7200, 11600];
var SEC_AT = [1240, 2040, 2840, 5240, 6840, 11240];

function sec(y) {
  var n = 1, i;
  for (i = 0; i < SEC_AT.length; i++) {
    if (SEC_AT[i] <= y) { n++; }
  }
  return n;
}

function zone(y) {
  if (y < 7200) { return "before"; }
  if (y <= 7600) { return "call"; }
  if (y < 10400) { return "flip"; }
  if (y <= 10880) { return "done"; }
  return "after";
}

function k(y) {
  if (y <= 7600) { return 0; }
  if (y >= 10400) { return 140; }
  return Math.round(140 * (y - 7600) / 2800);
}

function swap(y) {
  var out = [], j, v;
  for (j = 0; j < 4; j++) {
    v = (y - (3300 + 400 * j)) / 300;
    if (v < 0) { v = 0; }
    else if (v > 1) { v = 1; }
    out.push(Math.round(v * 100) / 100);
  }
  return out;
}

function swapN(y) {
  var sw = swap(y), n = 0, i;
  for (i = 0; i < sw.length; i++) {
    if (sw[i] === 1) { n++; }
  }
  return n;
}

function stopAfter(y) {
  var i;
  for (i = 0; i < STOPS.length; i++) {
    if (STOPS[i] > y + 1) { return STOPS[i]; }
  }
  return 11600;
}

function stopBefore(y) {
  var i;
  for (i = STOPS.length - 1; i >= 0; i--) {
    if (STOPS[i] < y - 1) { return STOPS[i]; }
  }
  return 0;
}

function at(y) {
  var sw = swap(y), sn = 0, i;
  for (i = 0; i < sw.length; i++) {
    if (sw[i] === 1) { sn++; }
  }
  return { sec: sec(y), zone: zone(y), k: k(y), swap: sw, swapN: sn };
}

/* 3.4 규칙과 계산 */
var BASE = 2026;
function yearsOf(y) { return Math.max(1, BASE - y); }
var EAR = { p: 5, gap: 3, g: 1.6, ang: 52, Ln: 9.5, Ll: 15, wn: 2.6, w1: 5.2 };

function ear(n, lv) {
  var ks = [], i;
  if (lv === "one") { ks = [0]; }
  else if (lv === "five") { ks = [0]; for (i = 5; i <= n; i += 5) { ks.push(i - 1); } }
  else { for (i = 0; i < n; i++) { ks.push(i); } }
  var a = EAR.ang * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), out = [];
  ks.forEach(function (idx, pos) {
    var first = (idx === 0), long = first || ((idx + 1) % 5 === 0), L = long ? EAR.Ll : EAR.Ln,
        side = (pos % 2 === 0) ? -1 : 1,
        x = pos * EAR.p + (lv === "all" || !lv ? Math.floor(pos / 5) * EAR.gap : 0);
    out.push({ k: idx, x1: x, y1: side * EAR.g, x2: x + L * c, y2: side * (EAR.g + L * s), w: first ? EAR.w1 : EAR.wn, long: long, first: first });
  });
  return out;
}

function earBox(st) {
  var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  st.forEach(function (q) {
    var h = q.w / 2;
    x0 = Math.min(x0, q.x1 - h, q.x2 - h);
    x1 = Math.max(x1, q.x1 + h, q.x2 + h);
    y0 = Math.min(y0, q.y1 - h, q.y2 - h);
    y1 = Math.max(y1, q.y1 + h, q.y2 + h);
  });
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

function level(N) { return N >= 96 ? "all" : (N >= 40 ? "five" : "one"); }
function fmt(n) { return String(n).replace(/\B(?=(\d{3})+$)/g, ","); }
function cap(y) { var n = yearsOf(y); return y + "년부터 · " + (y === 2026 ? "첫 해" : (2026 - y) + "년") + " · 칼금 " + n + "줄"; }
function cap2(n) { return n === 1 ? "첫 줄은 가장 굵게 긋습니다" : (n < 5 ? "다섯 해가 되면 긴 줄을 긋습니다" : "다섯 해마다 긴 줄 · 긴 줄 " + Math.floor(n / 5) + "개"); }
function label(n) { return n === 1 ? "올해나 지난해에 시작한 한 줄" : (n <= 21 ? (2026 - n) + "년에 시작한 " + n + "줄" : (2026 + n - 21) + "년의 본점 간판 · " + n + "줄"); }

/* 그리기 도우미 */
function _f2(v) { return Math.round(v * 100) / 100; }

function earSvg(n, lv, scale, color) {
  var st = ear(n, lv || "all"), b = earBox(st);
  var w = _f2(b.w * scale), h = _f2(b.h * scale), c = color || "#FFF8EA";
  function seg(q) {
    return "M" + _f2((q.x1 - b.x) * scale) + " " + _f2((q.y1 - b.y) * scale) +
      "L" + _f2((q.x2 - b.x) * scale) + " " + _f2((q.y2 - b.y) * scale);
  }
  var d1 = seg(st[0]), d2 = [], i;
  for (i = 1; i < st.length; i++) { d2.push(seg(st[i])); }
  var out = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h +
    '" viewBox="0 0 ' + w + " " + h + '" fill="none" aria-hidden="true">' +
    '<path d="' + d1 + '" stroke="' + c + '" stroke-width="' + _f2(EAR.w1 * scale) + '" stroke-linecap="round"/>';
  if (d2.length) {
    out += '<path d="' + d2.join(" ") + '" stroke="' + c + '" stroke-width="' + _f2(EAR.wn * scale) + '" stroke-linecap="round"/>';
  }
  return out + "</svg>";
}

function earLines(n, scale, color) {
  var st = ear(n, "all"), b = earBox(st);
  var w = _f2(b.w * scale), h = _f2(b.h * scale), c = color || "#FFF8EA";
  var parts = st.map(function (q, i) {
    var d = "M" + _f2((q.x1 - b.x) * scale) + " " + _f2((q.y1 - b.y) * scale) +
      "L" + _f2((q.x2 - b.x) * scale) + " " + _f2((q.y2 - b.y) * scale);
    return '<path pathLength="1" style="--i:' + i + '" d="' + d + '" stroke="' + c +
      '" stroke-width="' + _f2(q.w * scale) + '" stroke-linecap="round"/>';
  });
  return '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h +
    '" viewBox="0 0 ' + w + " " + h + '" fill="none" aria-hidden="true">' + parts.join("") + "</svg>";
}

function wheatOps() {
  var ops = [{ t: "line", x1: 50, y1: 70, x2: 50, y2: 22, stroke: "#C9952F", w: 1.3 }], i, y;
  for (i = 0; i < 6; i++) {
    y = _f2(62 - 7.4 * i);
    ops.push({ t: "ellipse", cx: 44.6, cy: _f2(y - 3), rx: 2.7, ry: 5.2, fill: "#C9952F", rot: -32 });
    ops.push({ t: "ellipse", cx: 55.4, cy: _f2(y - 3), rx: 2.7, ry: 5.2, fill: "#C9952F", rot: 32 });
    ops.push({ t: "line", x1: 42.2, y1: _f2(y - 7.2), x2: 37.5, y2: _f2(y - 15.5), stroke: "#C9952F", w: 0.5 });
    ops.push({ t: "line", x1: 57.8, y1: _f2(y - 7.2), x2: 62.5, y2: _f2(y - 15.5), stroke: "#C9952F", w: 0.5 });
  }
  ops.push({ t: "ellipse", cx: 50, cy: 17.5, rx: 2.7, ry: 5.4, fill: "#C9952F", rot: 0 });
  return ops;
}

function oldOps() {
  var ops = [
    { t: "circle", cx: 50, cy: 50, r: 47, stroke: "#2F6B3A", w: 2.2 },
    { t: "circle", cx: 50, cy: 50, r: 42.5, stroke: "#C9952F", w: 0.8 }
  ];
  ops = ops.concat(wheatOps());
  ops.push(
    { t: "path", d: "M14 66 L86 66 L86 80 L14 80 Z", fill: "#9C5A22" },
    { t: "path", d: "M14 66 L7 69 L11 74.5 L7 80 L14 80 Z", fill: "#6F3E14" },
    { t: "path", d: "M86 66 L93 69 L89 74.5 L93 80 L86 80 Z", fill: "#6F3E14" },
    { t: "text", x: 50, y: 75.4, size: 6.4, ls: 0.6, fill: "#FFF8EA", text: "ONMIL BAKERY" },
    { t: "text", x: 50, y: 88.2, size: 4.6, ls: 0.8, fill: "#2F6B3A", text: "SINCE 2005" },
    { t: "path", d: "M24 50 l2.2 -3 l2.2 3 l-2.2 3 Z", fill: "#2F6B3A" },
    { t: "path", d: "M71.6 50 l2.2 -3 l2.2 3 l-2.2 3 Z", fill: "#2F6B3A" }
  );
  return ops;
}

function newOps(n, lv) {
  var ops = [
    { t: "path", d: "M50 6 C77 6 95 24 95 50 C95 76 77 93 50 93 C23 93 5 76 5 50 C5 24 23 6 50 6 Z", fill: "#9C5A22" }
  ];
  if (lv === "one") {
    ops.push({ t: "line", x1: 36, y1: 67, x2: 64, y2: 33, stroke: "#FFF8EA", w: 10 });
    return ops;
  }
  var st = ear(n, lv || "all"), b = earBox(st);
  var sc = Math.min(72 / b.w, 34 / b.h);
  var ox = 50 - (b.x + b.w / 2) * sc, oy = 50 - (b.y + b.h / 2) * sc;
  st.forEach(function (q) {
    ops.push({
      t: "line",
      x1: _f2(q.x1 * sc + ox), y1: _f2(q.y1 * sc + oy),
      x2: _f2(q.x2 * sc + ox), y2: _f2(q.y2 * sc + oy),
      stroke: "#FFF8EA", w: _f2(q.w * sc)
    });
  });
  return ops;
}

function opsSvg(ops, size, vb) {
  var w = size, h = size, box = "0 0 100 100";
  if (vb) {
    var a = Array.isArray(vb) ? vb : String(vb).split(/\s+/).map(Number);
    box = a.join(" ");
    h = size;
    w = _f2(size * a[2] / a[3]);
  }
  var body = ops.map(function (op) {
    if (op.t === "circle") {
      return '<circle cx="' + op.cx + '" cy="' + op.cy + '" r="' + op.r + '"' +
        (op.fill ? ' fill="' + op.fill + '"' : ' fill="none"') +
        (op.stroke ? ' stroke="' + op.stroke + '" stroke-width="' + op.w + '"' : "") + "/>";
    }
    if (op.t === "line") {
      return '<line x1="' + op.x1 + '" y1="' + op.y1 + '" x2="' + op.x2 + '" y2="' + op.y2 +
        '" stroke="' + op.stroke + '" stroke-width="' + op.w + '" stroke-linecap="round"/>';
    }
    if (op.t === "ellipse") {
      var tf = op.rot ? ' transform="rotate(' + op.rot + " " + op.cx + " " + op.cy + ')"' : "";
      return '<ellipse cx="' + op.cx + '" cy="' + op.cy + '" rx="' + op.rx + '" ry="' + op.ry + '"' +
        (op.fill ? ' fill="' + op.fill + '"' : ' fill="none"') + tf + "/>";
    }
    if (op.t === "path") {
      return '<path d="' + op.d + '"' +
        (op.fill ? ' fill="' + op.fill + '"' : ' fill="none"') +
        (op.stroke ? ' stroke="' + op.stroke + '" stroke-width="' + op.w + '" stroke-linecap="round"' : "") + "/>";
    }
    if (op.t === "text") {
      return '<text x="' + op.x + '" y="' + op.y + '" fill="' + op.fill +
        '" font-family="Noto Serif KR, serif" font-weight="700" font-size="' + op.size +
        '" letter-spacing="' + (op.ls || 0) + '" text-anchor="middle">' + op.text + "</text>";
    }
    return "";
  }).join("");
  return '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h +
    '" viewBox="' + box + '" aria-hidden="true">' + body + "</svg>";
}

function opsCanvas(ops, canvas, N) {
  canvas.width = N;
  canvas.height = N;
  var g = canvas.getContext("2d");
  if (!g) { return; }
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, N, N);
  var sc = N / 100;
  g.save();
  g.scale(sc, sc);
  ops.forEach(function (op) {
    if (op.t === "circle") {
      g.beginPath();
      g.arc(op.cx, op.cy, op.r, 0, Math.PI * 2);
      if (op.fill) { g.fillStyle = op.fill; g.fill(); }
      if (op.stroke) { g.strokeStyle = op.stroke; g.lineWidth = op.w; g.stroke(); }
    } else if (op.t === "line") {
      g.beginPath();
      g.moveTo(op.x1, op.y1);
      g.lineTo(op.x2, op.y2);
      g.strokeStyle = op.stroke;
      g.lineWidth = op.w;
      g.lineCap = "round";
      g.stroke();
    } else if (op.t === "ellipse") {
      g.save();
      g.translate(op.cx, op.cy);
      if (op.rot) { g.rotate(op.rot * Math.PI / 180); }
      g.beginPath();
      g.ellipse(0, 0, op.rx, op.ry, 0, 0, Math.PI * 2);
      if (op.fill) { g.fillStyle = op.fill; g.fill(); }
      g.restore();
    } else if (op.t === "path") {
      var p = new Path2D(op.d);
      if (op.fill) { g.fillStyle = op.fill; g.fill(p); }
      if (op.stroke) { g.strokeStyle = op.stroke; g.lineWidth = op.w; g.lineCap = "round"; g.stroke(p); }
    } else if (op.t === "text") {
      g.save();
      g.fillStyle = op.fill;
      g.font = '700 ' + op.size + 'px "Noto Serif KR", serif';
      g.textAlign = "center";
      g.textBaseline = "alphabetic";
      if ("letterSpacing" in g && op.ls) { g.letterSpacing = op.ls + "px"; }
      g.fillText(op.text, op.x, op.y);
      g.restore();
    }
  });
  g.restore();
}

/* 스포트라이트 판 자리 고르기 (3.6절) */
var CORNERS = {
  TR: { x: 800, y: 90, c0: 10, c1: 14, r0: 1, r1: 6 },
  TL: { x: 40, y: 90, c0: 1, c1: 5, r0: 1, r1: 6 },
  BR: { x: 800, y: 316, c0: 10, c1: 14, r0: 5, r1: 10 },
  BL: { x: 40, y: 316, c0: 1, c1: 5, r0: 5, r1: 10 }
};

function pickCorner(ids) {
  var list = Array.isArray(ids) ? ids : [ids];
  var order = ["TR", "TL", "BR", "BL"], best = "TR", bestN = 1e9, i, j, name, c, n, id, col, row;
  for (i = 0; i < order.length; i++) {
    name = order[i];
    c = CORNERS[name];
    n = 0;
    for (j = 0; j < list.length; j++) {
      id = list[j];
      col = ((id - 1) % 14) + 1;
      row = Math.floor((id - 1) / 14) + 1;
      if (col >= c.c0 && col <= c.c1 && row >= c.r0 && row <= c.r1) { n++; }
    }
    if (n < bestN) { bestN = n; best = name; if (n === 0) { break; } }
  }
  return best;
}
