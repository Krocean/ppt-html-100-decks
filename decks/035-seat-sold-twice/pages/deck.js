var D35 = (typeof D35 !== "undefined") ? D35 : {};
D35.SEED0 = 14883;
D35.P = {
  ROWS: 14, COLS: 12,
  WR: [3, 5, 8, 10, 10, 9, 7, 6, 5, 4, 3, 3, 3, 5],
  WC: [1, 2, 3, 5, 8, 10, 10, 8, 5, 3, 2, 1],
  BURST: 400, OP_MIN: 5, OP_SPAN: 10, POOL: 5, ACQ: 300,
  PAYER: 0.88, PAY_MIN: 300, PAY_SPAN: 600, LIMIT: 1500,
  THINK_MIN: 150, THINK_SPAN: 250, GRAB_MIN: 60, GRAB_SPAN: 120
};
D35.mulberry32 = function (a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };

/* cfg: { n, seed, gate, lock, check, limit }   the four switches are 0 or 1 */
D35.sim = function (cfg) {
  var P = D35.P, NS = P.ROWS * P.COLS, W = [], i, r, c;
  for (r = 0; r < P.ROWS; r++) { for (c = 0; c < P.COLS; c++) { W.push(P.WR[r] * P.WC[c]); } }
  var seats = [], users = [], ev = [], heap = [], seq = 0, now = 0;
  var conn = P.POOL, poolQ = [], gateIn = 0, gateQ = [], waitlist = [], resp = [], firstDone = 0, timeouts = 0, rejects = 0, reqs = 0;
  for (i = 0; i < NS; i++) { seats.push({ holder: -1, tickets: 0, lockedBy: -1, waiters: [] }); }

  function before(a, b) { return a.t < b.t || (a.t === b.t && a.s < b.s); }
  function push(t, kind, u, a) { var e = { t: t, s: seq++, k: kind, u: u, a: a }, j = heap.length, p; heap.push(e); while (j > 0) { p = (j - 1) >> 1; if (before(heap[p], e)) { break; } heap[j] = heap[p]; heap[p] = e; j = p; } }
  function pop() { var top = heap[0], e = heap.pop(), n = heap.length, j = 0, l, m, x; if (n) { heap[0] = e; for (;;) { l = 2 * j + 1; m = j; if (l < n && before(heap[l], heap[m])) { m = l; } if (l + 1 < n && before(heap[l + 1], heap[m])) { m = l + 1; } if (m === j) { break; } x = heap[m]; heap[m] = heap[j]; heap[j] = x; j = m; } } return top; }
  function log(kind, u, s, x) { ev.push({ t: now, k: kind, u: u, s: s, x: x || 0 }); }
  function lat(U) { return P.OP_MIN + Math.floor(U.rnd() * P.OP_SPAN); }
  function pick(U, freeOnly) { var sum = 0, j, x, last = -1;
    for (j = 0; j < NS; j++) { if (!freeOnly || seats[j].holder < 0) { sum += W[j]; last = j; } }
    if (last < 0) { return -1; }
    x = U.rnd() * sum;
    for (j = 0; j < NS; j++) { if (!freeOnly || seats[j].holder < 0) { x -= W[j]; if (x < 0) { return j; } } }
    return last; }

  for (i = 0; i < cfg.n; i++) {
    var U = { id: i, rnd: D35.mulberry32((cfg.seed * 7919 + i * 104729 + 1) | 0), seat: -1, t0: 0, first: 1, waitId: 0, ticket: -1 };
    U.arrive = Math.floor(U.rnd() * P.BURST); U.payer = U.rnd() < P.PAYER ? 1 : 0; U.payDelay = P.PAY_MIN + Math.floor(U.rnd() * P.PAY_SPAN);
    users.push(U); push(U.arrive, "arrive", i, 0);
  }

  function request(U, s) { U.seat = s; U.t0 = now; reqs++; log("req", U.id, s);
    if (cfg.gate) { if (gateIn < P.POOL) { gateIn++; begin(U); } else { gateQ.push(U.id); } }
    else if (conn > 0) { conn--; begin(U); }
    else { U.waitId++; poolQ.push(U.id); push(now + P.ACQ, "acqTimeout", U.id, U.waitId); } }
  function begin(U) { var S = seats[U.seat];
    if (cfg.lock && S.lockedBy >= 0) { S.waiters.push(U.id); return; }
    if (cfg.lock) { S.lockedBy = U.id; }
    push(now + lat(U), "read", U.id, 0); }
  function leave(U) { var S = seats[U.seat], nx;
    if (cfg.lock && S.lockedBy === U.id) { if (S.waiters.length) { nx = users[S.waiters.shift()]; S.lockedBy = nx.id; push(now + lat(nx), "read", nx.id, 0); } else { S.lockedBy = -1; } }
    if (cfg.gate) { if (gateQ.length) { begin(users[gateQ.shift()]); } else { gateIn--; } }
    else if (poolQ.length) { nx = users[poolQ.shift()]; nx.waitId++; begin(nx); }
    else { conn++; } }
  function respond(U) { resp.push(now - U.t0); if (U.first) { U.first = 0; if (now > firstDone) { firstDone = now; } } }

  while (heap.length && ev.length < 60000) {
    var e = pop(), A = users[e.u], S, k; now = e.t;
    if (e.k === "arrive") { request(A, pick(A, 0)); }
    else if (e.k === "acqTimeout") { k = poolQ.indexOf(A.id); if (e.a === A.waitId && k >= 0) { poolQ.splice(k, 1); timeouts++; log("timeout", A.id, A.seat); respond(A); } }
    else if (e.k === "read") { S = seats[A.seat];
      if (cfg.check && S.holder >= 0) { rejects++; log("reject", A.id, A.seat); leave(A); respond(A); push(now + P.THINK_MIN + Math.floor(A.rnd() * P.THINK_SPAN), "retry", A.id, 0); }
      else { push(now + lat(A), "write", A.id, 0); } }
    else if (e.k === "write") { push(now + lat(A), "commit", A.id, 0); }
    else if (e.k === "commit") { S = seats[A.seat]; log("hold", A.id, A.seat, S.holder >= 0 ? 1 : 0); S.holder = A.id; leave(A); respond(A);
      if (A.payer) { push(now + A.payDelay, "pay", A.id, A.seat); } else if (cfg.limit) { push(now + P.LIMIT, "expire", A.id, A.seat); } }
    else if (e.k === "pay") { S = seats[e.a]; S.tickets++; A.ticket = e.a; log("ticket", A.id, e.a, S.tickets); }
    else if (e.k === "expire") { S = seats[e.a];
      if (S.holder === A.id && S.tickets === 0) { S.holder = -1; log("release", A.id, e.a);
        if (waitlist.length) { k = users[waitlist.shift()]; push(now + P.GRAB_MIN + Math.floor(k.rnd() * P.GRAB_SPAN), "grab", k.id, e.a); } } }
    else if (e.k === "retry") { k = pick(A, 1); if (k < 0) { waitlist.push(A.id); log("waitlist", A.id, -1); } else { request(A, k); } }
    else if (e.k === "grab") { request(A, e.a); }
  }

  var out = { cfg: cfg, ev: ev, end: now, tk: [], hd: [], tickets: 0, sold: 0, dup: 0, dupSeats: [], maxOn: 0, unpaid: 0, free: 0, timeouts: timeouts, rejects: rejects, reqs: reqs, firstDone: firstDone, noTicket: 0, p95: 0 };
  for (i = 0; i < NS; i++) { S = seats[i]; out.tk.push(S.tickets); out.hd.push(S.holder >= 0 ? 1 : 0); out.tickets += S.tickets;
    if (S.tickets >= 1) { out.sold++; } if (S.tickets >= 2) { out.dup++; out.dupSeats.push(i); } if (S.tickets > out.maxOn) { out.maxOn = S.tickets; }
    if (S.tickets === 0 && S.holder >= 0) { out.unpaid++; } if (S.tickets === 0 && S.holder < 0) { out.free++; } }
  for (i = 0; i < users.length; i++) { if (users[i].payer && users[i].ticket < 0) { out.noTicket++; } }
  resp.sort(function (a, b) { return a - b; });
  if (resp.length) { out.p95 = resp[Math.ceil(resp.length * 0.95) - 1]; }
  return out;
};
D35.digest = function (r) { var h = 7, i, e; for (i = 0; i < r.ev.length; i++) { e = r.ev[i]; h = (Math.imul(h, 31) + e.t * 13 + e.k.length * 7 + e.u * 3 + e.s + e.x) | 0; } return r.ev.length + ":" + (h >>> 0); };

/* the screen at sim time t */
D35.at = function (r, t) { var NS = D35.P.ROWS * D35.P.COLS, tk = [], hd = [], i, e, o = { t: t, tk: tk, hd: hd, req: 0, rej: 0, to: 0, tickets: 0, x2: 0, sold: 0, held: 0, free: 0 };
  for (i = 0; i < NS; i++) { tk.push(0); hd.push(0); }
  for (i = 0; i < r.ev.length; i++) { e = r.ev[i]; if (e.t > t) { break; }
    if (e.k === "req") { o.req++; } else if (e.k === "reject") { o.rej++; } else if (e.k === "timeout") { o.to++; }
    else if (e.k === "hold") { hd[e.s] = 1; } else if (e.k === "release") { hd[e.s] = 0; } else if (e.k === "ticket") { tk[e.s]++; o.tickets++; } }
  for (i = 0; i < NS; i++) { if (tk[i] >= 2) { o.x2++; } else if (tk[i] === 1) { o.sold++; } else if (hd[i]) { o.held++; } else { o.free++; } }
  return o; };
/* playhead p (0..1) -> sim time in ms */
D35.timeAt = function (r, p) { var T1 = Math.min(r.end, 1200); if (p >= 1) { return r.end; } if (r.end <= 1200) { return Math.round(p * r.end); } return Math.round(p <= 0.6 ? p / 0.6 * T1 : T1 + (p - 0.6) / 0.4 * (r.end - T1)); };

D35.fmt = function (n) {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
};

D35.parse = function (str) {
  var out = {}, parts, i, eq, k, v;
  if (!str) { return out; }
  parts = String(str).split(";");
  for (i = 0; i < parts.length; i++) {
    eq = parts[i].indexOf("=");
    if (eq < 1) { continue; }
    k = parts[i].slice(0, eq).replace(/^\s+|\s+$/g, "");
    v = parts[i].slice(eq + 1).replace(/^\s+|\s+$/g, "");
    if (k) { out[k] = v; }
  }
  return out;
};

D35.start = function () {
  var raw = document.documentElement.getAttribute("data-start");
  return raw ? D35.parse(raw) : null;
};

D35.nav = function (cur) {
  var el = document.getElementById("nav"), items = [[1, "1 표지"], [2, "2 기록"], [3, "3 재현"], [4, "4 고친 것"], [5, "5 모르는 것"]], i, node;
  if (!el) { return; }
  el.textContent = "";
  for (i = 0; i < items.length; i++) {
    if (items[i][0] === cur) {
      node = document.createElement("span");
      node.className = "cur";
      node.setAttribute("aria-current", "page");
      node.textContent = items[i][1];
    } else {
      node = document.createElement("button");
      node.type = "button";
      node.className = "lk";
      node.setAttribute("data-goto", String(items[i][0]));
      node.textContent = items[i][1];
    }
    el.appendChild(node);
  }
  node = document.createElement("span");
  node.className = "tag";
  node.textContent = "사고 보고 001";
  el.appendChild(node);
};

D35.lay = function () {
  var f = document.querySelectorAll("[data-fit]"), b = document.querySelectorAll("[data-box]"), all = document.body.getElementsByTagName("*"), fit = 0, over = 0, out = 0, small = 0, i, j, a, c, n, e;
  for (i = 0; i < f.length; i++) { if (f[i].scrollWidth > f[i].clientWidth + 1) { fit++; } }
  for (i = 0; i < b.length; i++) { a = b[i].getBoundingClientRect();
    if (a.left < -0.5 || a.top < -0.5 || a.right > 1280.5 || a.bottom > 720.5) { out++; }
    for (j = i + 1; j < b.length; j++) { if (b[i].contains(b[j]) || b[j].contains(b[i])) { continue; } c = b[j].getBoundingClientRect();
      if (Math.min(a.right, c.right) - Math.max(a.left, c.left) > 1 && Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top) > 1) { over++; } } }
  for (i = 0; i < all.length; i++) { e = all[i]; if (/^(SCRIPT|STYLE)$/.test(e.tagName) || !e.getClientRects().length || !e.closest("[data-box]")) { continue; }
    for (n = e.firstChild; n; n = n.nextSibling) { if (n.nodeType === 3 && /\S/.test(n.nodeValue)) { if (parseFloat(getComputedStyle(e).fontSize) < 18) { small++; } break; } } }
  return "fit=" + fit + " over=" + over + " out=" + out + " small=" + small + " sw=" + document.documentElement.scrollWidth;
};
