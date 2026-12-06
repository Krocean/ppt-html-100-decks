/* 5장(열두 번째 카드) 상태 · 그리기 · 움직임 · 보관 */
var HAND5 = CAT.order(20270514).split(",").slice(0, 3); /* c11, c12, c08 */
var S = { p: -1, h: -1, t: -1, deal: 0, g: null, flip: 0, armed: 0 };
var armTimer = 0;
var vtSeq = 0;

var ASK_COPY = {
  pattern: ["첫째, 무늬. 마음에 드는 쪽에 손을 들어 주세요.", "가장 많은 손이 이깁니다. 같으면 한 번 더 듭니다."],
  habit:   ["둘째, 버릇. 이 고양이는 무엇을 못 참을까요?", "이번에도 손으로 정합니다."],
  talent:  ["셋째, 재주. 어느 막힌 길을 열게 할까요?", "고른 재주는 조금 뒤 판에서 바로 씁니다."]
};

var s5 = document.getElementById("s5");
var stEls = [0, 1, 2, 3, 4].map(function (i) { return document.getElementById("st" + i); });
var bigEl = document.getElementById("big");
var tagEl = document.getElementById("tag");
var lyBase = document.getElementById("lyBase");
var lyP = document.getElementById("lyP");
var lyFace = document.getElementById("lyFace");
var lyH = document.getElementById("lyH");
var lyT = document.getElementById("lyT");
var bignameEl = document.getElementById("bigname");
var bighabitEl = document.getElementById("bighabit");
var bigtalEl = document.getElementById("bigtal");
var askEl = document.getElementById("ask");
var askQ = document.getElementById("askQ");
var askSub = document.getElementById("askSub");
var optEls = [0, 1, 2, 3].map(function (i) { return document.getElementById("o" + i); });
var saidEl = document.getElementById("said");
var saidnameEl = document.getElementById("saidname");
var saidHabitEl = document.getElementById("saidHabit");
var saidTalEl = document.getElementById("saidTal");
var mixEl = document.getElementById("mix");
var backEl = document.getElementById("back");
var resetEl = document.getElementById("reset");
var boardEl = document.getElementById("board");
var handEls = [0, 1, 2].map(function (i) { return document.getElementById("h" + i); });
var pileEl = document.getElementById("pile");
var sayEl = document.getElementById("say");
var noteEl = document.getElementById("note");
var againEl = document.getElementById("again");
var resultEl = document.getElementById("result");
var closingEl = document.getElementById("closing");
var payEl = document.getElementById("pay");

lyBase.innerHTML = CAT.art.base();
document.getElementById("backPaws").innerHTML = CAT.art.paw("#FBF3E4") + CAT.art.paw("#F2C94C") + CAT.art.paw("#FBF3E4");
pileEl.innerHTML = CAT.pileHtml();
handEls[0].innerHTML = CAT.card("hand", CAT.CAT_MAP[HAND5[0]]);
handEls[2].innerHTML = CAT.card("hand", CAT.CAT_MAP[HAND5[2]]);

function stageOf() {
  if (S.p < 0) { return "pattern"; }
  if (S.h < 0) { return "habit"; }
  if (S.t < 0) { return "talent"; }
  if (!S.deal) { return "done"; }
  if (!S.g || !S.g.res) { return "play"; }
  return "end";
}

CAT._gameRef = function () { return S.g; };

CAT.state = function () {
  var st = stageOf();
  var nm = (S.p >= 0 && S.t >= 0) ? CAT.name(S.p, S.t) : "-";
  var base = "st=" + st +
    ";p=" + (S.p >= 0 ? S.p : "-") +
    ";h=" + (S.h >= 0 ? S.h : "-") +
    ";t=" + (S.t >= 0 ? S.t : "-") +
    ";name=" + nm +
    ";flip=" + (S.flip ? 1 : 0) +
    ";deal=" + (S.deal ? 1 : 0);
  if (S.deal && S.g) {
    base += " | " + S.g.state();
  }
  return base;
};

CAT.where = function () {
  return stEls.map(function (el) {
    if (el.classList.contains("is-done")) { return "done"; }
    if (el.classList.contains("is-now")) { return "now"; }
    return "todo";
  }).join(",");
};

function clearArm() {
  S.armed = 0;
  if (armTimer) { PH.stop(armTimer); armTimer = 0; }
}

function clearVtNames() {
  var els = document.querySelectorAll("[data-vt-piece]"), i;
  for (i = 0; i < els.length; i++) {
    els[i].style.viewTransitionName = "";
    els[i].removeAttribute("data-vt-piece");
  }
}

function setVtName(el) {
  if (!el) { return; }
  el.style.viewTransitionName = "piece";
  el.setAttribute("data-vt-piece", "1");
}

function renderSteps(st) {
  var idxMap = { pattern: 0, habit: 1, talent: 2, done: 3, play: 4, end: 5 };
  var cur = idxMap[st];
  var labels = [
    S.p >= 0 ? "무늬 " + CAT.PATTERNS[S.p].name : "무늬",
    S.h >= 0 ? "버릇 " + CAT.HABITS[S.h].name : "버릇",
    S.t >= 0 ? "재주 " + CAT.TALENTS[S.t].name : "재주",
    cur > 3 ? "섞기 ✓" : "섞기",
    cur > 4 ? "한 차례 ✓" : "한 차례"
  ];
  for (var i = 0; i < 5; i++) {
    var done = i < cur;
    var now = i === cur;
    stEls[i].className = "stp" + (done ? " is-done" : (now ? " is-now" : ""));
    stEls[i].textContent = now ? "▸ " + labels[i] : labels[i];
  }
}

function renderBigCard() {
  var pObj = S.p >= 0 ? CAT.PATTERNS[S.p] : null;
  var hObj = S.h >= 0 ? CAT.HABITS[S.h] : null;
  var tObj = S.t >= 0 ? CAT.TALENTS[S.t] : null;

  if (pObj) {
    if (lyP.getAttribute("data-k") !== pObj.key) {
      lyP.innerHTML = CAT.art.patternLayer(pObj.key);
      lyP.setAttribute("data-k", pObj.key);
    }
    lyP.classList.add("is-on");
    lyFace.innerHTML = CAT.art.faceLayer(pObj.key);
    lyFace.hidden = false;
  } else {
    lyP.classList.remove("is-on");
    lyP.removeAttribute("data-k");
    lyP.innerHTML = "";
    lyFace.hidden = true;
  }

  if (hObj) {
    if (lyH.getAttribute("data-k") !== hObj.key) {
      lyH.innerHTML = CAT.art.habitLayer(hObj.key);
      lyH.setAttribute("data-k", hObj.key);
    }
    lyH.classList.add("is-on");
  } else {
    lyH.classList.remove("is-on");
    lyH.removeAttribute("data-k");
    lyH.innerHTML = "";
  }

  if (tObj) {
    if (lyT.getAttribute("data-k") !== tObj.key) {
      lyT.innerHTML = CAT.art.talentBadgeLayer(tObj.key);
      lyT.setAttribute("data-k", tObj.key);
    }
    lyT.classList.add("is-on");
  } else {
    lyT.classList.remove("is-on");
    lyT.removeAttribute("data-k");
    lyT.innerHTML = "";
  }

  if (!pObj) {
    bignameEl.className = "is-empty";
    bignameEl.textContent = "이름은 조각이 정합니다";
  } else if (!tObj) {
    bignameEl.className = "";
    bignameEl.innerHTML = '<span class="name-blank" aria-hidden="true"></span><span>' + pObj.name + "</span>";
  } else {
    bignameEl.className = "";
    bignameEl.textContent = CAT.name(S.p, S.t);
  }

  bighabitEl.textContent = hObj ? hObj.line : "버릇 ?";
  bigtalEl.textContent = tObj ? "걸음 2 · " + tObj.name : "걸음 2 · 재주 ?";
  bigEl.classList.toggle("is-flipped", !!S.flip);
}

var lastChipSt = "";
function renderChips(st) {
  if (st !== "pattern" && st !== "habit" && st !== "talent") { return; }
  askQ.textContent = ASK_COPY[st][0];
  askSub.textContent = ASK_COPY[st][1];
  if (lastChipSt === st) { return; }
  lastChipSt = st;
  var i, item, artHtml, descTxt;
  for (i = 0; i < 4; i++) {
    if (st === "pattern") {
      item = CAT.PATTERNS[i];
      artHtml = CAT.art.cat({ pKey: item.key, hKey: "", tKey: "" });
      descTxt = item.desc;
    } else if (st === "habit") {
      item = CAT.HABITS[i];
      artHtml = CAT.art.chipHabit(item.key);
      descTxt = item.line;
    } else {
      item = CAT.TALENTS[i];
      artHtml = CAT.art.chipTalent(item.key);
      descTxt = item.desc;
    }
    optEls[i].querySelector(".chip-art").innerHTML = artHtml;
    optEls[i].querySelector(".chip-name").textContent = item.name;
    optEls[i].querySelector(".chip-desc").textContent = descTxt;
  }
}

var lastNewCardKey = "";
function renderNewHandCard() {
  if (S.p < 0 || S.h < 0 || S.t < 0) { return; }
  var key = S.p + "," + S.h + "," + S.t;
  if (lastNewCardKey === key) { return; }
  lastNewCardKey = key;
  handEls[1].innerHTML = CAT.card("hand", {
    pKey: CAT.PATTERNS[S.p].key,
    hKey: CAT.HABITS[S.h].key,
    tKey: CAT.TALENTS[S.t].key,
    topText: CAT.TALENTS[S.t].pre,
    botText: CAT.PATTERNS[S.p].name,
    steps: 2
  }, { isNew: true });
}

function playSayText() {
  var g = S.g;
  if (!g) { return ""; }
  if (g.sel === "c12") {
    return CAT.TALENTS[S.t].openMsg + " 노란 테두리 칸 가운데 갈 곳을 누르세요.";
  }
  if (g.sel) {
    var c = CAT.CAT_MAP[g.sel];
    return "「" + c.name + "」 걸음 " + c.steps + ". 노란 테두리 칸 가운데 갈 곳을 누르세요.";
  }
  if (g.played.length === 0) {
    return "새 카드가 손에 들어왔습니다. 가운데 카드를 내 보세요.";
  }
  return CAT.CELL_MAP[g.pos].name + "까지 갔습니다. 다음 카드를 누르세요.";
}

function render() {
  s5.classList.remove("mixing");
  var st = stageOf();
  s5.setAttribute("data-st", st);
  renderSteps(st);
  renderBigCard();

  var isPick = (st === "pattern" || st === "habit" || st === "talent");
  var isDone = (st === "done");
  var isPlay = (st === "play");
  var isEnd = (st === "end");

  bigEl.hidden = isPlay;
  tagEl.hidden = isPlay;
  tagEl.classList.toggle("is-loud", isEnd);

  askEl.hidden = !isPick;
  for (var i = 0; i < 4; i++) { optEls[i].hidden = !isPick; }
  if (isPick) { renderChips(st); }

  saidEl.hidden = !isDone;
  mixEl.hidden = !isDone;
  if (isDone) {
    saidnameEl.textContent = CAT.name(S.p, S.t);
    saidHabitEl.textContent = "버릇 · " + CAT.HABITS[S.h].line;
    saidTalEl.textContent = "재주 · " + CAT.TALENTS[S.t].name;
  }

  backEl.hidden = !(st === "habit" || st === "talent" || isDone);
  resetEl.hidden = (st === "pattern");
  resetEl.textContent = S.armed ? "한 번 더 누르면 비웁니다" : "다시 만들기";
  resetEl.classList.toggle("is-armed", !!S.armed);

  boardEl.hidden = !(isPlay || isEnd);
  for (var k = 0; k < 3; k++) { handEls[k].hidden = !isPlay; }
  pileEl.hidden = !isPlay;
  sayEl.hidden = !isPlay;
  noteEl.hidden = !isPlay;
  againEl.hidden = !(isPlay || isEnd);
  resultEl.hidden = !isEnd;
  closingEl.hidden = !isEnd;
  payEl.hidden = !isEnd;

  if ((isPlay || isEnd) && S.g) {
    renderNewHandCard();
    CAT.syncBoard(boardEl, S.g, "");
    if (isPlay) {
      for (k = 0; k < 3; k++) {
        var cid = HAND5[k];
        var pl = S.g.played.indexOf(cid) >= 0;
        var sl = S.g.sel === cid;
        handEls[k].classList.toggle("is-sel", sl);
        handEls[k].classList.toggle("is-played", pl);
        handEls[k].setAttribute("aria-disabled", (pl || (!!S.g.sel && !sl)) ? "true" : "false");
      }
      sayEl.textContent = playSayText();
    } else {
      if (S.g.res === "in") {
        resultEl.textContent = CAT.TALENTS[S.t].winMsg + " 안마당에 닿았습니다. 낸 카드 " + S.g.played.length + "장, 이어진 곳 " + S.g.linked() + "/9.";
      } else {
        resultEl.textContent = "이번에는 안마당에 닿지 못했습니다. 이어진 곳 " + S.g.linked() + "/9. 「다시 두기」로 한 번 더 해 보세요.";
      }
    }
  }
}

function saveCard() {
  PH.keep("card", { p: S.p, h: S.h, t: S.t });
}

function savePlay() {
  if (!S.deal || !S.g) { PH.keep("play", null); return; }
  PH.keep("play", { deal: 1, sel: S.g.sel, moves: S.g.moves.slice() });
}

function pickOption(btn, idx) {
  var st = stageOf();
  if (st !== "pattern" && st !== "habit" && st !== "talent") { return; }
  clearArm();
  var targetId = st === "pattern" ? "lyP" : (st === "habit" ? "lyH" : "lyT");
  if (st === "pattern") { S.p = idx; }
  else if (st === "habit") { S.h = idx; }
  else { S.t = idx; }
  saveCard();

  if (!CAT._instant && !PH.still() && CAT.USE_VT && typeof document.startViewTransition === "function") {
    clearVtNames();
    setVtName(btn.querySelector(".chip-art"));
    var seq = ++vtSeq;
    var vt = document.startViewTransition(function () {
      clearVtNames();
      render();
      var ly = document.getElementById(targetId);
      if (ly && ly.classList.contains("is-on")) { setVtName(ly); }
    });
    vt.ready.catch(function () {});
    vt.updateCallbackDone.catch(function () {});
    vt.finished.then(function () {
      if (seq === vtSeq) {
        clearVtNames();
        var ly = document.getElementById(targetId);
        if (ly && !PH.still() && typeof ly.animate === "function") {
          ly.animate([{ transform: "rotate(-2deg)" }, { transform: "rotate(0deg)" }], { duration: 180, easing: "ease-out", fill: "backwards" });
        }
      }
    }, function () {
      if (seq === vtSeq) { clearVtNames(); }
    });
  } else {
    render();
  }
}

optEls.forEach(function (btn, idx) {
  btn.addEventListener("click", function () { pickOption(btn, idx); });
});

backEl.addEventListener("click", function () {
  var st = stageOf();
  if (st !== "habit" && st !== "talent" && st !== "done") { return; }
  clearArm();
  vtSeq++;
  clearVtNames();
  S.flip = 0;
  if (st === "done") { S.t = -1; }
  else if (st === "talent") { S.h = -1; }
  else { S.p = -1; }
  saveCard();
  render();
});

bigEl.addEventListener("click", function () {
  var st = stageOf();
  if (st !== "done" && st !== "end") { return; }
  clearArm();
  S.flip = S.flip ? 0 : 1;
  render();
});

mixEl.addEventListener("click", function () {
  if (stageOf() !== "done") { return; }
  clearArm();
  vtSeq++;
  clearVtNames();
  S.deal = 1;
  S.flip = 0;
  S.g = CAT.Game(HAND5, S.t);
  savePlay();
  render();
  if (!CAT._instant && !PH.still()) {
    s5.classList.add("mixing");
  }
});

handEls[2].addEventListener("animationend", function (e) {
  if (e.animationName === "deal2") {
    s5.classList.remove("mixing");
  }
});

CAT.board(boardEl, function (cellId) {
  if (stageOf() !== "play" || !S.g) { return; }
  clearArm();
  var path = S.g.go(cellId);
  if (!path) { return; }
  savePlay();
  render();
  CAT.walkToken(path.nodes);
});

handEls.forEach(function (el, idx) {
  el.addEventListener("click", function () {
    if (stageOf() !== "play" || !S.g) { return; }
    clearArm();
    if (!S.g.pick(HAND5[idx])) { return; }
    savePlay();
    render();
  });
});

againEl.addEventListener("click", function () {
  var st = stageOf();
  if (st !== "play" && st !== "end") { return; }
  clearArm();
  S.flip = 0;
  S.g = CAT.Game(HAND5, S.t);
  savePlay();
  render();
});

resetEl.addEventListener("click", function () {
  if (stageOf() === "pattern") { return; }
  if (S.armed) {
    clearArm();
    vtSeq++;
    clearVtNames();
    S.p = -1; S.h = -1; S.t = -1; S.deal = 0; S.g = null; S.flip = 0;
    PH.keep("card", null);
    PH.keep("play", null);
    render();
    return;
  }
  S.armed = 1;
  render();
  if (!CAT._instant && !PH.still()) {
    if (armTimer) { PH.stop(armTimer); }
    armTimer = PH.wait(4000, function () {
      armTimer = 0;
      S.armed = 0;
      render();
    });
  }
});

function validIdx(v) {
  return typeof v === "number" && Math.floor(v) === v && v >= -1 && v <= 3;
}

CAT.revive = function (card, play) {
  clearArm();
  var p = -1, h = -1, t = -1;
  if (card && typeof card === "object" && validIdx(card.p) && validIdx(card.h) && validIdx(card.t)) {
    p = card.p; h = card.h; t = card.t;
  }
  if (p < 0) { h = -1; t = -1; }
  if (h < 0) { t = -1; }
  S.p = p; S.h = h; S.t = t; S.flip = 0; S.armed = 0;

  if (t >= 0 && play && typeof play === "object" && play.deal === 1) {
    var g = CAT.Game(HAND5, t), i, m, testG;
    if (Array.isArray(play.moves)) {
      for (i = 0; i < play.moves.length && i < 3; i++) {
        m = play.moves[i];
        if (!Array.isArray(m) || typeof m[0] !== "string" || typeof m[1] !== "string") { break; }
        testG = g.clone();
        if (!testG.pick(m[0]) || !testG.go(m[1])) { break; }
        g = testG;
      }
    }
    if (typeof play.sel === "string" && play.sel) {
      g.pick(play.sel);
    }
    S.deal = 1;
    S.g = g;
  } else {
    S.deal = 0;
    S.g = null;
  }
  render();
  return CAT.state();
};

CAT.fit = function () {
  var saved = { p: S.p, h: S.h, t: S.t, deal: S.deal, g: S.g, flip: S.flip, armed: S.armed };
  var over = 0, p, t, h, topEl, botEl;
  S.flip = 0; S.armed = 0; S.deal = 0; S.g = null; S.h = 0;
  for (p = 0; p < 4; p++) {
    for (t = 0; t < 4; t++) {
      S.p = p; S.t = t;
      render();
      if (bignameEl.scrollWidth > bignameEl.clientWidth + 1) { over++; }
      if (saidnameEl.scrollWidth > saidnameEl.clientWidth + 1) { over++; }
    }
  }
  S.p = 0; S.t = 0;
  for (h = 0; h < 4; h++) {
    S.h = h;
    render();
    if (bighabitEl.scrollWidth > bighabitEl.clientWidth + 1) { over++; }
  }
  S.deal = 1; S.h = 0;
  for (p = 0; p < 4; p++) {
    for (t = 0; t < 4; t++) {
      S.p = p; S.t = t; S.g = CAT.Game(HAND5, t);
      render();
      topEl = handEls[1].querySelector(".hc-top");
      botEl = handEls[1].querySelector(".hc-bot");
      if (topEl && topEl.scrollWidth > topEl.clientWidth + 1) { over++; }
      if (botEl && botEl.scrollWidth > botEl.clientWidth + 1) { over++; }
    }
  }
  S.p = saved.p; S.h = saved.h; S.t = saved.t; S.deal = saved.deal;
  S.g = saved.g; S.flip = saved.flip; S.armed = saved.armed;
  render();
  return "names=16;habits=4;over=" + over;
};

function buildSheet() {
  s5.hidden = true;
  var sh = document.getElementById("sheet");
  sh.hidden = false;
  var html = '<div class="sh-head"><div>버릇 · 재주</div>';
  for (var p = 0; p < 4; p++) { html += "<div>" + CAT.PATTERNS[p].name + "</div>"; }
  html += "</div>";
  for (var h = 0; h < 4; h++) {
    var tal = CAT.TALENTS[h];
    html += '<div class="sh-row"><div class="sh-rlbl">' + CAT.HABITS[h].name + "<span>" + tal.name + "</span></div>";
    for (p = 0; p < 4; p++) {
      html += '<div class="paper sh-cell"><div class="art-box">' +
        CAT.art.cat({ pKey: CAT.PATTERNS[p].key, hKey: CAT.HABITS[h].key, tKey: tal.key }) +
        "</div></div>";
    }
    html += "</div>";
  }
  sh.innerHTML = html;
}

CAT.revive(PH.kept("card", null), PH.kept("play", null));

PH.onShow(function () {
  S.flip = 0;
  clearArm();
  render();
});

PH.onHide(function () {
  clearArm();
  s5.classList.remove("mixing");
});

CAT.bootStart(function (val) {
  if (val === "sheet") {
    buildSheet();
    return true;
  }
  return false;
});
