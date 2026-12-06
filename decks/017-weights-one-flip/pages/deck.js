/* 덱 017 공통 계산 · 장 사이 공유 · 확인 도우미 */
var NS = 'd017.', mem = {};
function shGet(k, d) {
  try {
    var v = localStorage.getItem(NS + k);
    if (v !== null) { return JSON.parse(v); }
  } catch (e) { }
  return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : d;
}
function shSet(k, v) {
  mem[k] = v;
  try { localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) { }
}
function shDel(k) {
  delete mem[k];
  try { localStorage.removeItem(NS + k); } catch (e) { }
}

var DD = (function () {
  var W0 = [20, 15, 30, 20, 15];
  var IDS = ['A', 'B', 'C'];
  var PIDS = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'];
  var SC = {
    A: [3, 1, 4, 6, 6],
    B: [7, 7, 9, 8, 7],
    C: [9, 5, 6, 5, 4]
  };
  var censusCache = null;

  function total(w, sc) {
    var s = sc || SC, out = {}, i, id, sum;
    for (i = 0; i < IDS.length; i++) {
      id = IDS[i];
      sum = 0;
      for (var k = 0; k < 5; k++) {
        sum += w[k] * s[id][k];
      }
      out[id] = sum;
    }
    return out;
  }

  function fmt(T) {
    return Math.floor(T / 10) + '.' + (T % 10);
  }

  function order(w, sc) {
    var t = total(w, sc);
    return IDS.slice().sort(function (a, b) {
      if (t[b] !== t[a]) { return t[b] - t[a]; }
      return a < b ? -1 : (a > b ? 1 : 0);
    });
  }

  function topOf(w, sc) {
    var t = total(w, sc), ord = order(w, sc), mx = t[ord[0]], res = [], i;
    for (i = 0; i < ord.length; i++) {
      if (t[ord[i]] === mx) { res.push(ord[i]); }
    }
    return res.join('=');
  }

  function mix(w, k, v, lock) {
    var lk = lock || [0, 0, 0, 0, 0];
    var pool = [], fixed = 0, i, num, R, base = [], sum = 0;
    for (i = 0; i < 5; i++) {
      if (i === k) { continue; }
      if (lk[i]) { fixed += w[i]; } else { pool.push(i); }
    }
    if (!pool.length) { return w.slice(); }
    num = Math.round(Number(v));
    if (isNaN(num)) { return w.slice(); }
    if (num < 0) { num = 0; }
    if (num > 100 - fixed) { num = 100 - fixed; }
    R = 100 - fixed - num;
    for (i = 0; i < pool.length; i++) {
      base.push(w[pool[i]]);
      sum += w[pool[i]];
    }
    if (sum === 0) {
      base = [];
      for (i = 0; i < pool.length; i++) {
        base.push(W0[pool[i]]);
        sum += W0[pool[i]];
      }
    }
    var q = [], rem = [], sumQ = 0;
    for (i = 0; i < pool.length; i++) {
      var prod = R * base[i];
      var qi = Math.floor(prod / sum);
      q.push(qi);
      rem.push(prod % sum);
      sumQ += qi;
    }
    var left = R - sumQ;
    var idx = [];
    for (i = 0; i < pool.length; i++) { idx.push(i); }
    idx.sort(function (a, b) {
      if (rem[b] !== rem[a]) { return rem[b] - rem[a]; }
      return pool[a] - pool[b];
    });
    for (i = 0; i < left; i++) { q[idx[i]] += 1; }
    var out = w.slice();
    out[k] = num;
    for (i = 0; i < pool.length; i++) { out[pool[i]] = q[i]; }
    return out;
  }

  function span(w) {
    var hold = 0, firstC = -1, v, tp;
    for (v = 0; v <= 100; v++) {
      tp = topOf(mix(w, 0, v));
      if (tp === 'B') { hold = v; }
      if (tp === 'C' && firstC === -1) { firstC = v; }
    }
    return { hold: hold, at: firstC === -1 ? 100 : firstC - 1 };
  }

  function keeps(w, k) {
    var u, tp;
    for (u = w[k]; u <= 100; u++) {
      tp = topOf(mix(w, k, u));
      if (tp === 'C') { return false; }
    }
    return topOf(mix(w, k, 100)) === 'B';
  }

  function zone() {
    var i, k, id, pos, g, m, M;
    for (i = 0; i < IDS.length; i++) {
      id = IDS[i];
      if (id === 'B') { continue; }
      pos = [];
      for (k = 0; k < 5; k++) {
        if (SC[id][k] > SC.B[k]) { pos.push(k); }
      }
      if (pos.length === 1) {
        k = pos[0];
        g = SC[id][k] - SC.B[k];
        m = Infinity;
        M = -Infinity;
        for (var j = 0; j < 5; j++) {
          if (j === k) { continue; }
          var d = SC.B[j] - SC[id][j];
          if (d < m) { m = d; }
          if (d > M) { M = d; }
        }
        return {
          k: k,
          to: id,
          lo: Math.round((100 * m) / (m + g)),
          hi: Math.round((100 * M) / (M + g))
        };
      }
    }
    return { k: 0, to: 'C', lo: 50, hi: 60 };
  }

  function census() {
    if (censusCache !== null) { return censusCache; }
    var tot = 0, b = 0, c = 0, tie = 0;
    var a, b0, c0, d0, e0, tp;
    for (a = 0; a <= 20; a++) {
      for (b0 = 0; b0 <= 20 - a; b0++) {
        for (c0 = 0; c0 <= 20 - a - b0; c0++) {
          for (d0 = 0; d0 <= 20 - a - b0 - c0; d0++) {
            e0 = 20 - a - b0 - c0 - d0;
            tot++;
            tp = topOf([a * 5, b0 * 5, c0 * 5, d0 * 5, e0 * 5]);
            if (tp === 'B') { b++; }
            else if (tp === 'C') { c++; }
            else { tie++; }
          }
        }
      }
    }
    censusCache = [tot, b, c, tie].join(',');
    return censusCache;
  }

  function cellFlips() {
    var parts = [], i, k, s, id, scCopy, hits;
    for (i = 0; i < IDS.length; i++) {
      id = IDS[i];
      for (k = 0; k < 5; k++) {
        hits = [];
        for (s = 1; s <= 10; s++) {
          scCopy = { A: SC.A.slice(), B: SC.B.slice(), C: SC.C.slice() };
          scCopy[id][k] = s;
          if (topOf(W0, scCopy) !== 'B') { hits.push(s); }
        }
        if (hits.length) {
          parts.push(id + k + ':' + hits.join(','));
        }
      }
    }
    return parts.join(';');
  }

  function validW(arr) {
    if (!Array.isArray(arr) || arr.length !== 5) { return false; }
    var sum = 0, i, x;
    for (i = 0; i < 5; i++) {
      x = arr[i];
      if (typeof x !== 'number' || !isFinite(x) || Math.floor(x) !== x || x < 0 || x > 100) {
        return false;
      }
      sum += x;
    }
    return sum === 100;
  }

  function cleanRec(o) {
    var out = {}, i, id;
    if (!o || typeof o !== 'object') { return out; }
    for (i = 0; i < PIDS.length; i++) {
      id = PIDS[i];
      if (Object.prototype.hasOwnProperty.call(o, id) && validW(o[id])) {
        out[id] = o[id].slice();
      }
    }
    return out;
  }

  function recLine(rec) {
    var r = cleanRec(rec), parts = [], i, id;
    for (i = 0; i < PIDS.length; i++) {
      id = PIDS[i];
      if (r[id]) { parts.push(id + ':' + topOf(r[id])); }
    }
    return parts.join(',');
  }

  function tallyText(rec) {
    var r = cleanRec(rec), n = 0, a = 0, b = 0, c = 0, tie = 0, i, id, tp, parts = [];
    for (i = 0; i < PIDS.length; i++) {
      id = PIDS[i];
      if (!r[id]) { continue; }
      n++;
      tp = topOf(r[id]);
      if (tp === 'A') { a++; }
      else if (tp === 'B') { b++; }
      else if (tp === 'C') { c++; }
      else { tie++; }
    }
    if (!n) { return ''; }
    if (a) { parts.push('A안 1위 ' + a + '건'); }
    if (b) { parts.push('B안 1위 ' + b + '건'); }
    if (c) { parts.push('C안 1위 ' + c + '건'); }
    if (tie) { parts.push('동점 ' + tie + '건'); }
    return '기록 ' + n + '건 가운데 ' + parts.join(', ');
  }

  function demo() {
    return {
      p1: [20, 15, 30, 20, 15],
      p2: [59, 8, 15, 10, 8],
      p3: [10, 10, 20, 10, 50],
      p4: [15, 10, 50, 15, 10],
      p5: [60, 0, 0, 40, 0],
      p6: [20, 20, 20, 20, 20]
    };
  }

  /* 9.1 확인 도우미 */
  function tap(sel, v) {
    var el = null;
    if (v === undefined) {
      el = document.querySelector(sel);
    } else {
      var list = document.querySelectorAll(sel), sv = String(v), i, it;
      for (i = 0; i < list.length; i++) {
        it = list[i];
        if (it.getAttribute('data-id') === sv ||
            it.getAttribute('data-y') === sv ||
            it.getAttribute('data-k') === sv ||
            it.getAttribute('data-i') === sv ||
            it.getAttribute('data-d') === sv) {
          el = it;
          break;
        }
      }
    }
    if (el) { el.click(); }
    return el;
  }

  function t(id) {
    var el = document.getElementById(id);
    return el ? el.textContent : '';
  }

  function hid(id) {
    var el = document.getElementById(id);
    if (!el) { return true; }
    if (el.hidden) { return true; }
    if (el.closest && el.closest('[hidden]')) { return true; }
    return false;
  }

  function n(sel) {
    return document.querySelectorAll(sel).length;
  }

  function isVis(el) {
    if (!el || el.nodeType !== 1) { return false; }
    if (el.hidden || (el.closest && el.closest('[hidden]'))) { return false; }
    var cs = window.getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') { return false; }
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }

  function fit(sel) {
    var list = document.querySelectorAll(sel), i, el, cs, cnt = 0;
    for (i = 0; i < list.length; i++) {
      el = list[i];
      if (!isVis(el)) { continue; }
      if (el.tagName === 'INPUT' || el.namespaceURI === 'http://www.w3.org/2000/svg') { continue; }
      cs = window.getComputedStyle(el);
      if (cs.display === 'inline') { continue; }
      if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) {
        cnt++;
      }
    }
    return cnt;
  }

  function within(sel, l, topY, r, b) {
    var list = document.querySelectorAll(sel), i, el, rc;
    for (i = 0; i < list.length; i++) {
      el = list[i];
      if (!isVis(el)) { continue; }
      rc = el.getBoundingClientRect();
      if (rc.left < l - 1 || rc.top < topY - 1 || rc.right > r + 1 || rc.bottom > b + 1) {
        return false;
      }
    }
    return true;
  }

  function small() {
    var all = document.body.getElementsByTagName('*'), i, el, nd, hasTxt, fs, cnt = 0;
    for (i = 0; i < all.length; i++) {
      el = all[i];
      if (el.tagName === 'SCRIPT' || el.tagName === 'STYLE') { continue; }
      if (el.closest && el.closest('.ph-dock, .ph-editbar, .ph-picker, .ph-hint, .ph-pen, .ph-shade')) { continue; }
      if (!isVis(el)) { continue; }
      hasTxt = false;
      for (nd = el.firstChild; nd; nd = nd.nextSibling) {
        if (nd.nodeType === 3 && /\S/.test(nd.nodeValue)) { hasTxt = true; break; }
      }
      if (!hasTxt) { continue; }
      fs = parseFloat(window.getComputedStyle(el).fontSize);
      if (fs < 17.9) { cnt++; }
    }
    return cnt;
  }

  function again() {
    window.dispatchEvent(new Event('ppthide'));
    window.dispatchEvent(new Event('pptshow'));
  }

  function slide(sel, arr) {
    var el = document.querySelector(sel), i;
    if (!el) { return; }
    for (i = 0; i < arr.length; i++) {
      el.value = String(arr[i]);
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  return {
    W0: W0,
    IDS: IDS,
    SC: SC,
    total: total,
    fmt: fmt,
    order: order,
    top: topOf,
    mix: mix,
    span: span,
    keeps: keeps,
    zone: zone,
    census: census,
    cellFlips: cellFlips,
    validW: validW,
    cleanRec: cleanRec,
    recLine: recLine,
    tallyText: tallyText,
    demo: demo,
    tap: tap,
    t: t,
    hid: hid,
    n: n,
    fit: fit,
    within: within,
    small: small,
    again: again,
    slide: slide
  };
})();
