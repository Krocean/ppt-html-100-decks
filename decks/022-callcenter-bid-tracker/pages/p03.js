/* Slide 3 — Requirements Tracker Logic (global S, render, go, probe) */
var S = {
  q: "",
  filter: "all",
  sel: 1,
  preset: 0,
  commits: PH.kept("d22_commits", {}) || {},
  log: PH.kept("d22_log", []) || [],
  shape: PH.kept("d22_shape", "idle") || "idle",
  armed: "",
  clockRun: false,
  elapsedSec: 0
};
if (typeof S.commits !== "object" || Array.isArray(S.commits)) { S.commits = {}; }
if (!Array.isArray(S.log)) { S.log = []; }

var lastListKey = "";
var lastMatched = [];
var disarmTimer = 0;

var qInput = document.getElementById("req-q");
var noteInput = document.getElementById("commit-note");
var listEl = document.getElementById("req-list");
var emptyEl = document.getElementById("req-empty");
var dlgEl = document.getElementById("dlg-commit");

function statusShort(st) {
  if (st === "met") { return "충족"; }
  if (st === "alt") { return "대안"; }
  if (st === "unmet") { return "미충족"; }
  return "확약";
}

function statusClass(st) { return "st-" + st; }

function escHtml(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function syncPresetForSel() {
  var cm = S.commits[S.sel];
  if (cm && typeof cm.preset === "number") { S.preset = cm.preset; }
}

function saveKept() {
  var hasC = Object.keys(S.commits).length > 0;
  PH.keep("d22_commits", hasC ? S.commits : null);
  PH.keep("d22_log", S.log.length ? S.log : null);
  PH.keep("d22_shape", S.shape !== "idle" ? S.shape : null);
}

function renderList(forceRebuild) {
  var matched = D22.searchReqs(S.q, S.filter, S.commits);
  lastMatched = matched;
  var key = S.q + "|" + S.filter + "|" + matched.map(function (r) { return r.id; }).join(",");
  if (forceRebuild || key !== lastListKey) {
    lastListKey = key;
    listEl.innerHTML = "";
    var i, r, st, btn;
    for (i = 0; i < matched.length; i++) {
      r = matched[i];
      st = D22.effStatus(r, S.commits);
      btn = document.createElement("button");
      btn.type = "button";
      btn.className = "req-row" + (r.id === S.sel ? " is-sel" : "");
      btn.setAttribute("data-id", String(r.id));
      btn.innerHTML = '<span class="rr-num">' + (r.id < 10 ? "00" : "0") + r.id + '</span>' +
        '<span class="rr-title">' + r.title + '</span>' +
        '<span class="rr-st ' + statusClass(st) + '">' + statusShort(st) + '</span>';
      listEl.appendChild(btn);
    }
  } else {
    var rows = listEl.querySelectorAll(".req-row"), j, rid, reqObj, est, badge;
    for (j = 0; j < rows.length; j++) {
      rid = Number(rows[j].getAttribute("data-id"));
      rows[j].classList.toggle("is-sel", rid === S.sel);
      reqObj = D22.reqById(rid);
      est = D22.effStatus(reqObj, S.commits);
      badge = rows[j].querySelector(".rr-st");
      if (badge) {
        badge.className = "rr-st " + statusClass(est);
        badge.textContent = statusShort(est);
      }
    }
  }
  emptyEl.style.display = matched.length === 0 ? "flex" : "none";
  listEl.style.display = matched.length === 0 ? "none" : "flex";
}

function renderDetail() {
  var r = D22.reqById(S.sel);
  var cm = S.commits[r.id];
  var st = D22.effStatus(r, S.commits);
  document.getElementById("det-code").textContent = r.code;
  document.getElementById("det-cat").textContent = r.cat;
  var badge = document.getElementById("det-badge");
  badge.textContent = D22.STATUS_LABEL[st];
  badge.className = "st-badge " + statusClass(st);
  document.getElementById("det-ref").textContent = "근거: " + r.ref;
  document.getElementById("det-title").textContent = r.title;
  document.getElementById("det-req").textContent = r.req;
  document.getElementById("det-resp").textContent = r.resp;

  var pBtns = document.querySelectorAll("#preset-grid .preset"), i;
  for (i = 0; i < pBtns.length; i++) {
    pBtns[i].classList.toggle("is-on", Number(pBtns[i].getAttribute("data-pi")) === S.preset);
  }
  var stTxt = document.getElementById("det-commit-state");
  var btnC = document.getElementById("btn-commit");
  var btnU = document.getElementById("btn-uncommit");
  if (cm) {
    stTxt.textContent = "확약 기록됨 (" + cm.ts + ")";
    stTxt.style.color = "var(--w-commit)";
    btnC.textContent = "확약 문구 갱신";
    btnU.disabled = false;
  } else {
    stTxt.textContent = "현재 상태: " + D22.STATUS_LABEL[r.status];
    stTxt.style.color = "var(--w-muted)";
    btnC.textContent = "확약으로 기록";
    btnU.disabled = true;
  }
}

function renderLogAndStats() {
  var cnt = D22.statusCounts(S.commits);
  document.getElementById("stat-bar").innerHTML =
    "충족 " + cnt.met + " · 대안 " + cnt.alt + " · 미충족 " + cnt.unmet +
    ' · <span class="' + (cnt.commit > 0 ? "c-em" : "") + '">확약 ' + cnt.commit + "</span>";

  var fBtns = document.querySelectorAll("#flt-bar .flt"), i, f;
  var fMap = { all: "전체 " + cnt.total, met: "충족 " + cnt.met, commit: "확약 " + cnt.commit, alt: "대안 " + cnt.alt, unmet: "미충족 " + cnt.unmet };
  for (i = 0; i < fBtns.length; i++) {
    f = fBtns[i].getAttribute("data-f");
    fBtns[i].textContent = fMap[f];
    fBtns[i].classList.toggle("is-on", f === S.filter);
  }

  document.getElementById("log-count").textContent = cnt.commit + "건";
  document.getElementById("qa-clock").textContent = D22.formatClock(S.elapsedSec);
  document.getElementById("btn-clock").textContent = S.clockRun ? "정지" : "시작";

  var logEl = document.getElementById("log-list");
  if (S.log.length === 0) {
    logEl.innerHTML = '<div class="log-empty">질의 중 확약한 항목이 시각과 함께 여기에 쌓입니다.<br>검색창에 31을 치거나 #31 칩을 눌러 보십시오.</div>';
  } else {
    var html = "", k, it;
    for (k = S.log.length - 1; k >= 0; k--) {
      it = S.log[k];
      html += '<div class="log-card' + (it.revert ? " is-revert" : "") + '">' +
        '<div class="log-top"><span>#' + (k + 1 < 10 ? "0" : "") + (k + 1) + " · " + it.code + '</span><span>' + it.ts + '</span></div>' +
        '<div class="log-trans">' + escHtml(it.trans) + '</div>' +
        '<div class="log-msg">' + escHtml(it.msg) + '</div></div>';
    }
    logEl.innerHTML = html;
  }

  var btnMake = document.getElementById("btn-make-slide");
  var stEl = document.getElementById("shape-status");
  if (S.shape === "done") {
    btnMake.disabled = true;
    btnMake.className = "";
    btnMake.textContent = "확약 슬라이드 생성 완료 (" + cnt.commit + "건)";
    stEl.textContent = "생성 완료: 바로 뒤 슬라이드에 '오늘 말로 약속한 것 " + cnt.commit + "건'이 추가되었습니다.";
  } else if (cnt.commit === 0) {
    btnMake.disabled = true;
    btnMake.className = "";
    btnMake.textContent = "확약 항목을 먼저 기록하십시오";
    stEl.textContent = "확약을 1건 이상 기록하면 제출용 PowerPoint 슬라이드를 생성합니다.";
  } else {
    btnMake.disabled = false;
    btnMake.className = "btn-primary";
    btnMake.textContent = "확약 목록 슬라이드 생성 (" + cnt.commit + "건)";
    if (S.shape === "sent") {
      stEl.textContent = "PowerPoint 도형 슬라이드 생성을 요청했습니다…";
    } else if (S.shape === "fallback") {
      stEl.textContent = "도형 생성 미지원 환경: '미리보기'와 이 화면에 " + cnt.commit + "건을 보관했습니다.";
    } else if (S.shape === "fail") {
      stEl.textContent = "도형 생성 응답 실패: '미리보기'와 이 화면에 " + cnt.commit + "건을 보관했습니다.";
    } else {
      stEl.textContent = "오늘 말로 약속한 것 " + cnt.commit + "건 — 누르면 편집 가능한 PPT 슬라이드가 생깁니다.";
    }
  }

  var btnRst = document.getElementById("btn-reset-log");
  if (S.armed === "wipe") {
    btnRst.className = "btn-danger";
    btnRst.textContent = "한 번 더 누르면 지웁니다";
  } else {
    btnRst.className = "";
    btnRst.textContent = "이력 초기화";
  }
}

function renderDialog() {
  var ids = Object.keys(S.commits).map(Number).sort(function (a, b) { return a - b; });
  document.getElementById("dlg-title").textContent = "오늘 말로 약속한 것 " + ids.length + "건";
  var tb = document.getElementById("dlg-tbody"), html = "", i, r, cm, msg;
  if (ids.length === 0) {
    html = '<tr><td colspan="5" style="text-align:center;color:var(--w-muted);padding:24px">아직 확약된 항목이 없습니다.</td></tr>';
  } else {
    for (i = 0; i < ids.length; i++) {
      r = D22.reqById(ids[i]);
      cm = S.commits[ids[i]];
      msg = D22.PRESETS[cm.preset] || D22.PRESETS[0];
      if (cm.note) { msg += " (" + cm.note + ")"; }
      html += '<tr><td class="mono" style="font-weight:700;color:var(--w-accent)">' + r.code + '</td>' +
        '<td style="font-weight:700">' + r.title + '</td>' +
        '<td><span class="st-badge st-commit">' + escHtml((D22.STATUS_LABEL[cm.orig] || "충족") + ' → 확약') + '</span></td>' +
        '<td>' + escHtml(msg) + '</td>' +
        '<td class="mono">' + cm.ts + '</td></tr>';
    }
  }
  tb.innerHTML = html;
}

function render() {
  renderList(false);
  renderDetail();
  renderLogAndStats();
}

function disarm() {
  S.armed = "";
  if (disarmTimer) { PH.stop(disarmTimer); disarmTimer = 0; }
  renderLogAndStats();
}

function applyQuery(val) {
  S.q = String(val || "").trim();
  var m = D22.searchReqs(S.q, S.filter, S.commits);
  if (m.length === 1) {
    S.sel = m[0].id;
    syncPresetForSel();
  } else if (/^\d+$/.test(S.q)) {
    var n = parseInt(S.q, 10);
    if (n >= 1 && n <= 47) { S.sel = n; syncPresetForSel(); }
  }
  render();
}

qInput.addEventListener("input", function (e) {
  if (e && e.isComposing) { return; }
  applyQuery(qInput.value);
});
qInput.addEventListener("compositionend", function () { applyQuery(qInput.value); });
qInput.addEventListener("keydown", function (e) {
  if (e.key === "Enter" && !e.isComposing && e.keyCode !== 229) {
    if (lastMatched.length >= 1) { S.sel = lastMatched[0].id; syncPresetForSel(); render(); }
    e.preventDefault();
  }
});

document.getElementById("btn-clear-q").addEventListener("click", function () {
  qInput.value = "";
  applyQuery("");
});

document.getElementById("quick-bar").addEventListener("click", function (e) {
  var b = e.target.closest("button[data-num]");
  if (!b) { return; }
  var num = b.getAttribute("data-num");
  qInput.blur();
  S.filter = "all";
  qInput.value = num;
  applyQuery(num);
});

document.getElementById("flt-bar").addEventListener("click", function (e) {
  var b = e.target.closest("button[data-f]");
  if (!b) { return; }
  S.filter = b.getAttribute("data-f");
  var m = D22.searchReqs(S.q, S.filter, S.commits);
  if (m.length > 0 && !m.some(function (r) { return r.id === S.sel; })) { S.sel = m[0].id; syncPresetForSel(); }
  render();
});

listEl.addEventListener("click", function (e) {
  var b = e.target.closest("button[data-id]");
  if (!b) { return; }
  S.sel = Number(b.getAttribute("data-id"));
  syncPresetForSel();
  render();
});

document.getElementById("btn-empty-reset").addEventListener("click", function () {
  qInput.value = "";
  S.q = "";
  S.filter = "all";
  render();
});

document.getElementById("preset-grid").addEventListener("click", function (e) {
  var b = e.target.closest("button[data-pi]");
  if (!b) { return; }
  S.preset = Number(b.getAttribute("data-pi"));
  renderDetail();
});

document.getElementById("btn-commit").addEventListener("click", function () {
  var r = D22.reqById(S.sel);
  var prev = S.commits[r.id];
  var note = String(noteInput.value || "").trim().slice(0, 40);
  var ts = D22.formatClock(S.elapsedSec);
  var orig = prev ? prev.orig : r.status;
  var msg = D22.PRESETS[S.preset] + (note ? " (" + note + ")" : "");
  S.commits[r.id] = { orig: orig, preset: S.preset, note: note, ts: ts };
  S.log.push({
    code: r.code,
    ts: ts,
    trans: prev ? "확약 문구 갱신" : (D22.STATUS_LABEL[orig] + " → 확약"),
    msg: msg,
    revert: false
  });
  noteInput.value = "";
  if (S.shape === "fallback" || S.shape === "fail") { S.shape = "idle"; }
  saveKept();
  render();
});

document.getElementById("btn-uncommit").addEventListener("click", function () {
  var r = D22.reqById(S.sel);
  var prev = S.commits[r.id];
  if (!prev) { return; }
  var ts = D22.formatClock(S.elapsedSec);
  delete S.commits[r.id];
  S.log.push({
    code: r.code,
    ts: ts,
    trans: "확약 → " + D22.STATUS_LABEL[prev.orig] + " 복구",
    msg: "질의 확약 기록 해제",
    revert: true
  });
  if (Object.keys(S.commits).length === 0 && S.shape !== "done") { S.shape = "idle"; }
  saveKept();
  render();
});

document.getElementById("btn-make-slide").addEventListener("click", function () {
  if (S.shape === "done" || Object.keys(S.commits).length === 0) { return; }
  var spec = D22.buildShapesSpec(S.commits);
  var sent = false;
  try {
    if (window.pptHtml && window.pptHtml.addShapes) {
      sent = !!window.pptHtml.addShapes(spec, "new");
    }
  } catch (e) { sent = false; }
  S.shape = sent ? "sent" : "fallback";
  saveKept();
  renderLogAndStats();
});

window.addEventListener("pptshapes", function (e) {
  var ok = e && e.detail && e.detail.ok;
  S.shape = ok ? "done" : "fail";
  saveKept();
  renderLogAndStats();
});

document.getElementById("btn-preview-doc").addEventListener("click", function () {
  renderDialog();
  if (dlgEl && dlgEl.showModal && !dlgEl.open) { dlgEl.showModal(); }
});

document.getElementById("btn-close-dlg").addEventListener("click", function () {
  if (dlgEl && dlgEl.open) { dlgEl.close(); }
  dlgEl.classList.remove("is-static-open");
  var sc = document.getElementById("dlg-scrim");
  if (sc) { sc.classList.remove("is-on"); }
});

document.getElementById("btn-reset-log").addEventListener("click", function (e) {
  e.stopPropagation();
  if (S.armed !== "wipe") {
    S.armed = "wipe";
    renderLogAndStats();
    if (!PH.still()) { disarmTimer = PH.wait(4000, disarm); }
    return;
  }
  S.armed = "";
  if (disarmTimer) { PH.stop(disarmTimer); disarmTimer = 0; }
  S.commits = {};
  S.log = [];
  S.shape = "idle";
  S.q = "";
  S.filter = "all";
  S.sel = 1;
  qInput.value = "";
  noteInput.value = "";
  saveKept();
  render();
});

document.addEventListener("click", function (e) {
  if (S.armed && !e.target.closest("#btn-reset-log")) { disarm(); }
});

document.getElementById("btn-clock").addEventListener("click", function () {
  S.clockRun = !S.clockRun;
  renderLogAndStats();
});

var accMs = 0;
PH.loop(function (t, dt) {
  if (!S.clockRun) { return; }
  accMs += dt;
  if (accMs >= 1000) {
    var sec = Math.floor(accMs / 1000);
    accMs -= sec * 1000;
    S.elapsedSec += sec;
    document.getElementById("qa-clock").textContent = D22.formatClock(S.elapsedSec);
  }
});

PH.onHide(function () {
  S.clockRun = false;
  disarm();
  if (dlgEl && dlgEl.open) { dlgEl.close(); }
});

PH.onShow(function () { render(); });

D22.scanAllReqsOverflow = function () {
  var saved = S.sel, bad = 0, i;
  var p = document.getElementById("det-pane");
  var b1 = document.getElementById("det-req-box");
  var b2 = document.getElementById("det-resp-box");
  for (i = 1; i <= 47; i++) {
    S.sel = i;
    renderDetail();
    if (p.scrollHeight > p.clientHeight + 1 || b1.scrollHeight > b1.clientHeight + 1 || b2.scrollHeight > b2.clientHeight + 1) {
      bad++;
    }
  }
  S.sel = saved;
  renderDetail();
  return String(bad);
};

window.go = function (opt) {
  opt = opt || {};
  if (opt.demo4) {
    S.q = ""; qInput.value = ""; S.filter = "all"; S.shape = "idle"; S.armed = "";
    S.commits = {
      31: { orig: "met", preset: 0, note: "구 녹취 42만 건 무상 변환", ts: "14:21:15" },
      14: { orig: "met", preset: 1, note: "4개월 차 조기 오픈 검증", ts: "14:23:40" },
      27: { orig: "met", preset: 0, note: "월간 감사 리포트 포함", ts: "14:25:10" },
      45: { orig: "alt", preset: 2, note: "연 2회 타일 무상 갱신", ts: "14:27:05" }
    };
    S.log = [
      { code: "REQ-031", ts: "14:21:15", trans: "충족 → 확약", msg: "추가 비용 없이 사업 범위 내 포함 (구 녹취 42만 건 무상 변환)", revert: false },
      { code: "REQ-014", ts: "14:23:40", trans: "충족 → 확약", msg: "사업 기간(24주) 내 완료 (4개월 차 조기 오픈 검증)", revert: false },
      { code: "REQ-027", ts: "14:25:10", trans: "충족 → 확약", msg: "추가 비용 없이 사업 범위 내 포함 (월간 감사 리포트 포함)", revert: false },
      { code: "REQ-045", ts: "14:27:05", trans: "대안 제시 → 확약", msg: "대안 방식으로 동일 수준 구현 (연 2회 타일 무상 갱신)", revert: false }
    ];
    S.sel = 45;
    syncPresetForSel();
    S.elapsedSec = 425;
    saveKept();
    render();
    var selBtn = listEl.querySelector('.req-row.is-sel');
    if (selBtn && selBtn.scrollIntoView) { selBtn.scrollIntoView({ block: "center" }); }
  }
  if (opt.q !== undefined) {
    qInput.value = opt.q;
    applyQuery(opt.q);
  }
  if (opt.commitSel) {
    document.getElementById("btn-commit").click();
  }
  if (opt.makeSlide) {
    document.getElementById("btn-make-slide").click();
  }
  if (opt.openDialog) {
    renderDialog();
    if (dlgEl && !dlgEl.open) {
      var sc = document.getElementById("dlg-scrim");
      if (!sc) { sc = document.createElement("div"); sc.id = "dlg-scrim"; sc.className = "dlg-scrim"; document.body.appendChild(sc); }
      sc.classList.add("is-on");
      dlgEl.classList.add("is-static-open");
      dlgEl.setAttribute("open", "");
    }
  }
  if (opt.armReset) {
    S.armed = "wipe";
    renderLogAndStats();
  }
};

window.probe = function () {
  var cnt = D22.statusCounts(S.commits);
  return "sel=" + S.sel + ";list=" + lastMatched.length + ";met=" + cnt.met + ";alt=" + cnt.alt + ";unmet=" + cnt.unmet + ";commit=" + cnt.commit + ";log=" + S.log.length + ";shape=" + S.shape;
};

render();
