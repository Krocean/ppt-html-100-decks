/* Deck 048 shared data, helpers, and cross-slide storage */
var NS = "d048.", mem = {};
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

var KEYS = ["train_manifest", "valid_manifest", "encoder_layers", "d_model", "batch_size", "peak_lr", "warmup_steps", "max_epochs", "spec_augment", "speed_perturb"];

function cfg(a) {
  var o = {};
  for (var i = 0; i < KEYS.length; i++) { o[KEYS[i]] = a[i]; }
  return o;
}

var WEEKS = [
  { w: 1, date: "2026-09-08", commit: "7b02d1f", cer: 32.4,
    line: "기준 모델을 처음 돌렸습니다. 검증 손실은 0.95 에서 멈추고 흔들립니다.",
    config: cfg(["train_v1", "valid_v1", "12", "144", "16", "1.0e-3", "2000", "20", "false", "false"]),
    val: [2.026, 1.476, 1.211, 1.053, 0.979, 0.951, 0.946, 0.958, 0.982, 0.997],
    train: [2.206, 1.568, 1.208, 0.966, 0.826, 0.745, 0.702, 0.66, 0.644, 0.642],
    orders: ["학습률을 절반으로 낮출 것", "warmup 을 1만 스텝으로 늘릴 것", "30 에폭까지 돌려 볼 것"] },
  { w: 2, date: "2026-09-15", commit: "7b02d1f", cer: 24.1,
    line: "학습률을 절반으로 낮추니 0.71 까지 내려갑니다. 20 에폭 뒤로는 다시 오릅니다.",
    config: cfg(["train_v1", "valid_v1", "12", "144", "16", "5.0e-4", "10000", "30", "false", "false"]),
    val: [2.079, 1.493, 1.151, 0.964, 0.848, 0.789, 0.748, 0.731, 0.719, 0.707, 0.713, 0.72, 0.727, 0.73, 0.74],
    train: [2.28, 1.658, 1.241, 0.963, 0.779, 0.654, 0.571, 0.517, 0.476, 0.454, 0.436, 0.423, 0.415, 0.413, 0.411],
    orders: ["SpecAugment 를 켤 것", "검증 세트의 발화 길이 분포를 볼 것", "CER 도 같이 보고할 것"] },
  { w: 3, date: "2026-09-22", commit: "7b02d1f", cer: 18.3,
    line: "증강을 켜니 다시 오르던 것이 사라졌습니다. 검증 손실은 0.55 입니다.",
    config: cfg(["train_v1", "valid_v1", "12", "144", "16", "5.0e-4", "10000", "30", "true", "false"]),
    val: [2.283, 1.711, 1.323, 1.065, 0.891, 0.775, 0.7, 0.644, 0.611, 0.586, 0.574, 0.563, 0.552, 0.55, 0.547],
    train: [2.528, 1.917, 1.496, 1.196, 0.988, 0.839, 0.74, 0.666, 0.614, 0.585, 0.554, 0.54, 0.53, 0.522, 0.512],
    orders: ["인코더를 16층·256차원으로 키울 것", "GPU 메모리를 얼마나 쓰는지 잴 것", "학습 기록을 주차별 폴더에 모을 것"] },
  { w: 4, date: "2026-09-29", commit: "e5a9c30", cer: 13.8,
    line: "인코더를 키워 0.43 입니다. 대신 한 에폭이 두 배쯤 걸립니다.",
    config: cfg(["train_v1", "valid_v1", "16", "256", "16", "5.0e-4", "10000", "30", "true", "false"]),
    val: [2.215, 1.655, 1.275, 1.01, 0.825, 0.701, 0.611, 0.551, 0.513, 0.482, 0.463, 0.447, 0.441, 0.434, 0.426],
    train: [2.451, 1.856, 1.438, 1.136, 0.915, 0.762, 0.651, 0.573, 0.518, 0.47, 0.443, 0.42, 0.405, 0.401, 0.392],
    orders: ["배치를 32 로 올릴 것", "40 에폭까지 돌릴 것", "발화를 길이순으로 묶어 넣을 것"] },
  { w: 5, date: "2026-10-06", commit: "c41e9a2", cer: 11.5,
    line: "배치를 32 로 올려 40 에폭을 돌렸습니다. 0.36 이고 아직 내려갑니다.",
    config: cfg(["train_v1", "valid_v1", "16", "256", "32", "5.0e-4", "10000", "40", "true", "false"]),
    val: [2.22, 1.693, 1.311, 1.04, 0.845, 0.709, 0.606, 0.536, 0.487, 0.449, 0.421, 0.402, 0.391, 0.382, 0.374, 0.37, 0.366, 0.364, 0.362, 0.36],
    train: [2.454, 1.889, 1.476, 1.174, 0.945, 0.781, 0.658, 0.569, 0.502, 0.449, 0.411, 0.386, 0.369, 0.352, 0.343, 0.332, 0.324, 0.321, 0.322, 0.315],
    orders: ["속도 섭동(0.9·1.0·1.1)을 넣을 것", "틀린 발화 50개를 유형별로 나눌 것", "15초 넘는 발화의 CER 을 따로 볼 것"] },
  { w: 6, date: "2026-10-13", commit: "c41e9a2", cer: 9.8,
    line: "속도 섭동을 넣어 0.31 입니다. 38 에폭에서 더 내려가지 않습니다.",
    config: cfg(["train_v1", "valid_v1", "16", "256", "32", "5.0e-4", "10000", "40", "true", "true"]),
    val: [2.171, 1.645, 1.265, 0.996, 0.801, 0.662, 0.561, 0.488, 0.437, 0.401, 0.376, 0.359, 0.343, 0.332, 0.328, 0.32, 0.319, 0.314, 0.312, 0.313],
    train: [2.405, 1.849, 1.432, 1.13, 0.905, 0.737, 0.611, 0.523, 0.454, 0.405, 0.369, 0.342, 0.323, 0.304, 0.296, 0.29, 0.284, 0.28, 0.275, 0.271],
    orders: ["통화 음성 90시간을 학습에 넣을 것", "지금 체크포인트를 따로 보관할 것", "통화 음성 검증 세트를 만들 것"] },
  { w: 7, date: "2026-10-20", commit: "c41e9a2", cer: 10.6,
    line: "통화 음성 90시간을 더했습니다. 0.33 으로 6주보다 0.02 높습니다.",
    config: cfg(["train_v2", "valid_v1", "16", "256", "32", "5.0e-4", "10000", "40", "true", "true"]),
    val: [2.194, 1.665, 1.288, 1.017, 0.823, 0.684, 0.582, 0.512, 0.462, 0.422, 0.397, 0.377, 0.364, 0.356, 0.35, 0.345, 0.339, 0.338, 0.334, 0.333],
    train: [2.427, 1.865, 1.454, 1.147, 0.924, 0.757, 0.633, 0.544, 0.476, 0.426, 0.388, 0.363, 0.342, 0.327, 0.316, 0.305, 0.3, 0.297, 0.295, 0.291],
    orders: ["손실이 큰 v2 발화를 찾아볼 것", "통화 음성만 따로 CER 을 잴 것", "한 주 더 돌려 추세를 볼 것"] },
  { w: 8, date: "2026-10-27", commit: "c41e9a2", cer: 13.2,
    line: "검증 손실이 0.41 에서 멈췄습니다. 학습 손실만 계속 내려갑니다.",
    config: cfg(["train_v2", "valid_v1", "16", "256", "32", "5.0e-4", "10000", "40", "false", "true"]),
    val: [1.701, 1.052, 0.725, 0.565, 0.48, 0.441, 0.421, 0.415, 0.413, 0.416, 0.418, 0.427, 0.429, 0.433, 0.439, 0.445, 0.449, 0.46, 0.465, 0.467],
    train: [1.965, 1.301, 0.869, 0.592, 0.413, 0.297, 0.221, 0.175, 0.143, 0.12, 0.107, 0.1, 0.098, 0.093, 0.09, 0.089, 0.089, 0.085, 0.087, 0.088],
    orders: ["학습·검증 손실을 한 그림에 겹칠 것", "6주 체크포인트로 CER 을 다시 잴 것", "손실이 큰 v2 발화 100개를 들을 것"] },
  { w: 9, date: "2026-11-03", commit: "c41e9a2", cer: 13.1,
    line: "3주 전에는 됐습니다. 그 사이 바꾼 것은 두 줄입니다.",
    config: cfg(["train_v2", "valid_v1", "16", "256", "32", "5.0e-4", "10000", "40", "false", "true"]),
    val: [1.7, 1.05, 0.722, 0.562, 0.479, 0.441, 0.419, 0.412, 0.414, 0.417, 0.419, 0.425, 0.432, 0.432, 0.441, 0.447, 0.45, 0.454, 0.462, 0.465],
    train: [1.961, 1.301, 0.87, 0.591, 0.415, 0.299, 0.223, 0.175, 0.142, 0.125, 0.108, 0.102, 0.094, 0.092, 0.088, 0.089, 0.088, 0.084, 0.085, 0.083],
    orders: null }
];

var RUNS = {
  A: { data: 1, aug: 1, cer: 9.9, name: "둘 다 되돌림 (6주 설정)", say: "둘 다 되돌리면 0.31 입니다. 6주의 기록(0.31)이 다시 나옵니다.",
    val: [2.172, 1.643, 1.265, 0.995, 0.801, 0.661, 0.563, 0.492, 0.44, 0.404, 0.377, 0.358, 0.345, 0.334, 0.328, 0.322, 0.319, 0.318, 0.315, 0.313],
    train: [2.405, 1.85, 1.432, 1.131, 0.904, 0.734, 0.615, 0.525, 0.454, 0.406, 0.372, 0.34, 0.325, 0.306, 0.296, 0.291, 0.28, 0.276, 0.273, 0.275] },
  B: { data: 1, aug: 0, cer: 12.4, name: "데이터만 되돌림", say: "데이터만 v1 으로 되돌리면 0.39 입니다. 18 에폭 뒤로 다시 오르는 것은 그대로입니다.",
    val: [1.678, 1.032, 0.705, 0.54, 0.459, 0.42, 0.399, 0.39, 0.389, 0.394, 0.397, 0.402, 0.409, 0.416, 0.421, 0.427, 0.429, 0.438, 0.443, 0.447],
    train: [1.957, 1.293, 0.867, 0.592, 0.412, 0.292, 0.221, 0.172, 0.136, 0.115, 0.104, 0.093, 0.091, 0.087, 0.085, 0.084, 0.082, 0.082, 0.082, 0.083] },
  C: { data: 0, aug: 1, cer: 10.7, name: "증강만 되돌림", say: "증강을 다시 켜면 0.33 입니다. 40 에폭까지 다시 오르지 않습니다.",
    val: [2.196, 1.666, 1.29, 1.016, 0.824, 0.685, 0.584, 0.512, 0.461, 0.423, 0.397, 0.38, 0.367, 0.358, 0.35, 0.345, 0.34, 0.338, 0.337, 0.334],
    train: [2.427, 1.869, 1.453, 1.147, 0.921, 0.76, 0.635, 0.546, 0.475, 0.425, 0.389, 0.361, 0.344, 0.326, 0.317, 0.308, 0.3, 0.297, 0.293, 0.292] },
  D: { data: 0, aug: 0, cer: 13.1, name: "지금 설정 그대로", say: "검증 손실은 16 에폭에서 0.41 을 찍고 다시 오릅니다. 학습 손실은 0.08 까지 내려갑니다.",
    val: WEEKS[8].val, train: WEEKS[8].train }
};

var PREV = [
  { state: "done", note: "9주치를 한 파일에 모았습니다. 2장에서 주차를 끌어 봅니다." },
  { state: "done", note: "9.8% 그대로입니다. 평가 코드는 믿어도 됩니다." },
  { state: "part", note: "40개까지 들었습니다. 전사가 틀린 것이 11개였습니다." }
];

var DRAFT = ["증강을 켠 설정을 기본값으로 둘 것", "v2 전사를 고친 v2.1 로 다시 돌릴 것", "설정 파일을 주마다 커밋해 둘 것"];
var CAND = DRAFT.concat(["통화 음성 검증 세트로 6주·9주를 견줄 것", "증강의 마스크 폭을 두 가지로 견줄 것"]);
var NEXT = { w: 10, date: "2026-11-10" };

var LAB = (function () {
  var NOW = WEEKS.length;

  function week(w) {
    return WEEKS[w - 1];
  }

  function diff(a, b) {
    var ca = week(a).config, cb = week(b).config, out = [];
    for (var i = 0; i < KEYS.length; i++) {
      var k = KEYS[i];
      if (ca[k] !== cb[k]) { out.push(k); }
    }
    return out;
  }

  function best(arr) {
    var bv = arr[0], bi = 0;
    for (var i = 1; i < arr.length; i++) {
      if (arr[i] < bv) { bv = arr[i]; bi = i; }
    }
    return { v: bv, e: (bi + 1) * 2 };
  }

  function f2(v) {
    return (Math.round(v * 100) / 100).toFixed(2);
  }

  function delta(a, b) {
    var d = Math.round(a * 100) - Math.round(b * 100);
    if (d === 0) { return "0.00"; }
    return (d > 0 ? "+" : "-") + (Math.abs(d) / 100).toFixed(2);
  }

  function dispDelta(a, b) {
    return delta(a, b).replace("-", "\u2212");
  }

  function when(w, k) {
    var nowVal = week(NOW).config[k];
    if (week(w).config[k] === nowVal) { return 0; }
    var first = NOW;
    for (var i = NOW; i > w; i--) {
      if (week(i).config[k] === nowVal) { first = i; }
      else { break; }
    }
    return first;
  }

  function bestWeek() {
    var bw = 1, bv = best(WEEKS[0].val).v;
    for (var i = 1; i < NOW; i++) {
      var v = best(WEEKS[i].val).v;
      if (v < bv) { bv = v; bw = i + 1; }
    }
    return bw;
  }

  function runOf(data, aug) {
    if (data && aug) { return "A"; }
    if (data && !aug) { return "B"; }
    if (!data && aug) { return "C"; }
    return "D";
  }

  function X(e) {
    return 52 + e * 13.8;
  }

  function Y(v) {
    return 12 + (1 - v / 1.2) * 262;
  }

  function path(arr) {
    var parts = [];
    for (var i = 0; i < arr.length; i++) {
      parts.push((i === 0 ? "M" : "L") + X((i + 1) * 2).toFixed(1) + "," + Y(arr[i]).toFixed(1));
    }
    return parts.join("");
  }

  function check() {
    var diffs = [], bests = [], orderCount = 0, maxLen = 0, top26 = 0;
    for (var i = 0; i < NOW; i++) {
      var w = WEEKS[i];
      diffs.push(diff(w.w, NOW).length);
      var b = best(w.val);
      bests.push(f2(b.v) + "@" + b.e);
      if (w.orders) {
        orderCount += w.orders.length;
        for (var j = 0; j < w.orders.length; j++) {
          if (w.orders[j].length > maxLen) { maxLen = w.orders[j].length; }
        }
      }
      for (var k = 12; k < w.val.length; k++) {
        if (w.val[k] > top26) { top26 = w.val[k]; }
      }
      for (var m = 12; m < w.train.length; m++) {
        if (w.train[m] > top26) { top26 = w.train[m]; }
      }
    }
    var bw = bestWeek();
    var c6 = week(6).commit === week(NOW).commit ? "same" : "diff";
    return "weeks=" + NOW +
      ";diff=" + diffs.join(",") +
      ";best=" + bests.join(",") +
      ";orders=" + orderCount +
      ";maxlen=" + maxLen +
      ";ago=" + (NOW - bw) +
      ";commit6=" + c6 +
      ";top26=" + f2(top26);
  }

  function parseSt(obj) {
    if (!obj || typeof obj !== "object" || obj.w !== NOW || !Array.isArray(obj.list) || obj.list.length !== 3) {
      return null;
    }
    var ok = { done: 1, part: 1, none: 1 };
    for (var i = 0; i < 3; i++) {
      if (!ok[obj.list[i]]) { return null; }
    }
    return obj.list.slice();
  }

  function parseTodo(obj) {
    if (!obj || typeof obj !== "object" || obj.w !== NOW || !Array.isArray(obj.list) || obj.list.length !== 3) {
      return null;
    }
    var out = [];
    for (var i = 0; i < 3; i++) {
      if (typeof obj.list[i] !== "string") { return null; }
      out.push(obj.list[i].replace(/\s+/g, " ").trim().slice(0, 26));
    }
    return { w: NOW, list: out, locked: obj.locked === 1 ? 1 : 0 };
  }

  function tap(idList) {
    String(idList).trim().split(/\s+/).forEach(function (id) {
      if (!id) { return; }
      var el = document.getElementById(id);
      if (el) { el.click(); }
    });
  }

  function type(id, text) {
    var el = document.getElementById(id);
    if (!el) { return; }
    el.value = String(text);
    el.dispatchEvent(new Event("input", { bubbles: true }));
  }

  function range(id, v, done) {
    var el = document.getElementById(id);
    if (!el) { return; }
    el.value = String(v);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    if (done) { el.dispatchEvent(new Event("change", { bubbles: true })); }
  }

  function key(ch, code) {
    var c = code || 0;
    var ev = new KeyboardEvent("keydown", {
      key: ch,
      keyCode: c,
      which: c,
      bubbles: true,
      cancelable: true
    });
    document.dispatchEvent(ev);
  }

  function txt(sel) {
    var el = document.querySelector(sel);
    return el ? String(el.textContent).replace(/\s+/g, " ").trim() : "";
  }

  function ids(sel) {
    return Array.prototype.map.call(document.querySelectorAll(sel), function (el) {
      return el.id;
    }).join(",");
  }

  function pf(i, j) {
    var p = probe().split(";");
    if (j === undefined) { return p[i]; }
    return p.slice(i, j + 1).join(";");
  }

  function ga(n) {
    var s = "";
    for (var i = 0; i < n; i++) { s += "가"; }
    return s;
  }

  function fits(sel) {
    var bad = [];
    Array.prototype.forEach.call(document.querySelectorAll(sel), function (el, idx) {
      if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) {
        bad.push(el.id || (el.parentElement && el.parentElement.id ? el.parentElement.id + ":" + el.className : "#" + idx));
      }
    });
    return bad.length ? bad.join(",") : "ok";
  }

  function noscroll() {
    var d = document.documentElement;
    if (d.scrollWidth <= 1280 && d.scrollHeight <= 720) { return "ok"; }
    return d.scrollWidth + "x" + d.scrollHeight;
  }

  return {
    KEYS: KEYS,
    WEEKS: WEEKS,
    RUNS: RUNS,
    PREV: PREV,
    DRAFT: DRAFT,
    CAND: CAND,
    NEXT: NEXT,
    NOW: NOW,
    week: week,
    diff: diff,
    best: best,
    f2: f2,
    delta: delta,
    dispDelta: dispDelta,
    when: when,
    bestWeek: bestWeek,
    runOf: runOf,
    X: X,
    Y: Y,
    path: path,
    check: check,
    parseSt: parseSt,
    parseTodo: parseTodo,
    tap: tap,
    type: type,
    range: range,
    key: key,
    txt: txt,
    ids: ids,
    pf: pf,
    ga: ga,
    fits: fits,
    noscroll: noscroll
  };
})();
