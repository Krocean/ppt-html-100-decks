var NS = "d092.", mem = {};
function shGet(k, d) { try { var v = localStorage.getItem(NS + k); if (v !== null) { return JSON.parse(v); } } catch (e) { } return mem.hasOwnProperty(k) ? mem[k] : d; }
function shSet(k, v) { mem[k] = v; try { localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) { } }
function shDel(k) { delete mem[k]; try { localStorage.removeItem(NS + k); } catch (e) { } }

var D92 = (function () {
  "use strict";
  var ART_MAP = "01010101020203030304040405050506070707070808091010101007111111121212121313131314141414151515151515161616161617171717171818191919191920202021";
  var TENS = ["", "열", "스물", "서른", "마흔", "쉰", "예순", "일흔", "여든", "아흔"];
  var ONES_W = ["", "한", "두", "세", "네", "다섯", "여섯", "일곱", "여덟", "아홉"];
  var ONES_H = ["", "하나", "둘", "셋", "넷", "다섯", "여섯", "일곱", "여덟", "아홉"];

  function valid(n) {
    return typeof n === "number" && isFinite(n) && Math.floor(n) === n && n >= 1 && n <= 100;
  }

  function year(n) {
    return 1956 + n;
  }

  function era(n) {
    return n > 70 ? 7 : Math.floor((n - 1) / 10);
  }

  function art(n) {
    if (!valid(n) || n > 70) { return ""; }
    return "A" + ART_MAP.slice((n - 1) * 2, n * 2);
  }

  function words(n) {
    if (n === 100) { return "백 살"; }
    if (n === 20) { return "스무 살"; }
    return TENS[Math.floor(n / 10)] + ONES_W[n % 10] + " 살";
  }

  function head(n) {
    if ((n >= 1 && n <= 10) || n === 20) { return words(n) + "."; }
    if (n === 100) { return "백."; }
    return TENS[Math.floor(n / 10)] + ONES_H[n % 10] + ".";
  }

  function guestSet() {
    var set = {}, list = (typeof DATA !== "undefined" && DATA && DATA.guests) ? DATA.guests : [], i;
    for (i = 0; i < list.length; i++) {
      set[list[i].id] = true;
    }
    return set;
  }

  function fam(n) {
    var out = [], list, y, i, p;
    if (!valid(n) || n > 70) { return out; }
    y = year(n);
    list = (typeof DATA !== "undefined" && DATA && DATA.fam) ? DATA.fam : [];
    for (i = 0; i < list.length; i++) {
      p = list[i];
      if (p.born <= y && (!p.died || p.died >= y)) {
        out.push({
          id: p.id,
          label: p.label,
          age: y - p.born,
          joined: !p.join || y >= p.join
        });
      }
    }
    return out;
  }

  function mirror(n) {
    var m;
    if (n > 70) { return "later:" + (n - 70); }
    if (n === 70) { return "today"; }
    m = 2 * n - 70;
    if (m > 0) { return "was:" + m; }
    if (m === 0) { return "born"; }
    return "before:" + (-m);
  }

  function mirrorText(n) {
    var code = mirror(n), w = words(n), parts;
    if (code === "today") {
      return "오늘이에요. 엄마와 동갑인 분, 손 들어 주세요.";
    }
    if (code === "born") {
      return "오늘 " + w + "인 사람은 바로 그해에 태어났어요.";
    }
    parts = code.split(":");
    if (parts[0] === "before") {
      return "오늘 " + w + "인 사람에게 그해는 태어나기 " + parts[1] + "년 전이에요.";
    }
    if (parts[0] === "was") {
      return "오늘 " + w + "인 사람은 그해에 " + words(Number(parts[1])) + "쯤이었어요.";
    }
    if (parts[0] === "later") {
      return "엄마는 아직 이 나이를 살아 보지 않았어요. " + parts[1] + "년 뒤예요.";
    }
    return "";
  }

  function cleanPins(o) {
    var out = {}, gset, k;
    if (!o || typeof o !== "object" || Array.isArray(o)) { return out; }
    gset = guestSet();
    for (k in o) {
      if (Object.prototype.hasOwnProperty.call(o, k) && gset[k] && valid(o[k])) {
        out[k] = o[k];
      }
    }
    return out;
  }

  function cleanSays(a) {
    var out = [], gset, i, x;
    if (!Array.isArray(a)) { return out; }
    gset = guestSet();
    for (i = 0; i < a.length && out.length < 80; i++) {
      x = a[i];
      if (!x || typeof x !== "object") { continue; }
      if (!valid(x.a)) { continue; }
      if (typeof x.g !== "string" || (x.g !== "" && !gset[x.g])) { continue; }
      if (typeof x.k !== "number" || Math.floor(x.k) !== x.k || x.k < 0 || x.k > 4) { continue; }
      if (typeof x.t !== "string" || x.t.length > 40) { continue; }
      if (x.k === 4 && x.t.trim().length === 0) { continue; }
      out.push({ a: x.a, g: x.g, k: x.k, t: x.t });
    }
    return out;
  }

  function opened(pins, says) {
    var seen = {}, out = [], k, i, a;
    if (pins && typeof pins === "object") {
      for (k in pins) {
        if (Object.prototype.hasOwnProperty.call(pins, k) && valid(pins[k])) {
          seen[pins[k]] = true;
        }
      }
    }
    if (Array.isArray(says)) {
      for (i = 0; i < says.length; i++) {
        if (says[i] && valid(says[i].a)) {
          seen[says[i].a] = true;
        }
      }
    }
    for (a in seen) {
      if (Object.prototype.hasOwnProperty.call(seen, a)) {
        out.push(Number(a));
      }
    }
    out.sort(function (x, y) { return x - y; });
    return out;
  }

  function tap(sel, v) {
    var el = null, list, i, s;
    if (v === undefined) {
      el = document.querySelector(sel);
    } else {
      s = String(v);
      list = document.querySelectorAll(sel);
      for (i = 0; i < list.length; i++) {
        if (list[i].getAttribute("data-age") === s ||
            list[i].getAttribute("data-id") === s ||
            list[i].getAttribute("data-k") === s ||
            list[i].getAttribute("data-grp") === s) {
          el = list[i];
          break;
        }
      }
    }
    if (!el) { return false; }
    el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    return true;
  }

  function t(id) {
    var el = document.getElementById(id);
    return el ? el.textContent : "";
  }

  function hid(id) {
    var el = document.getElementById(id);
    return el ? !!el.hidden : true;
  }

  function n(sel) {
    return document.querySelectorAll(sel).length;
  }

  function type(sel, v) {
    var el = document.querySelector(sel);
    if (!el) { return false; }
    el.value = String(v);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }

  function fit(sel) {
    var list = document.querySelectorAll(sel), i, el, bad = 0, r;
    for (i = 0; i < list.length; i++) {
      el = list[i];
      r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) { continue; }
      if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) {
        bad++;
      }
    }
    return bad;
  }

  function within(sel, l, top, r, b) {
    var list = document.querySelectorAll(sel), i, el, rc;
    for (i = 0; i < list.length; i++) {
      el = list[i];
      rc = el.getBoundingClientRect();
      if (rc.width === 0 && rc.height === 0) { continue; }
      if (rc.left < l - 1 || rc.top < top - 1 || rc.right > r + 1 || rc.bottom > b + 1) {
        return false;
      }
    }
    return true;
  }

  function again() {
    window.dispatchEvent(new Event("ppthide"));
    window.dispatchEvent(new Event("pptshow"));
  }

  function drag(x0, x1) {
    var el = document.getElementById("strip"), mid;
    if (!el) { return ""; }
    el.dispatchEvent(new PointerEvent("pointerdown", {
      bubbles: true, cancelable: true, clientX: x0, clientY: 667,
      pointerId: 1, isPrimary: true, button: 0, buttons: 1
    }));
    el.dispatchEvent(new PointerEvent("pointermove", {
      bubbles: true, cancelable: true, clientX: x1, clientY: 667,
      pointerId: 1, isPrimary: true, button: 0, buttons: 1
    }));
    mid = (window.S ? window.S.age : "") + ":" + document.documentElement.classList.contains("is-scrub");
    el.dispatchEvent(new PointerEvent("pointerup", {
      bubbles: true, cancelable: true, clientX: x1, clientY: 667,
      pointerId: 1, isPrimary: true, button: 0, buttons: 0
    }));
    return mid;
  }

  return {
    valid: valid,
    year: year,
    era: era,
    art: art,
    words: words,
    head: head,
    fam: fam,
    mirror: mirror,
    mirrorText: mirrorText,
    cleanPins: cleanPins,
    cleanSays: cleanSays,
    opened: opened,
    tap: tap,
    t: t,
    hid: hid,
    n: n,
    type: type,
    fit: fit,
    within: within,
    again: again,
    drag: drag
  };
})();
