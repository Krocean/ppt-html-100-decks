/* Deck 018 Shared Data, State, Layout & Audit Helpers */
(function () {
  var GM = window.GM = {};
  var NS = "d018.", mem = {};

  GM.shGet = function (k, d) {
    try {
      var v = localStorage.getItem(NS + k);
      if (v !== null) { return JSON.parse(v); }
    } catch (e) { }
    return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : d;
  };

  GM.shSet = function (k, v) {
    mem[k] = v;
    try { localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) { }
  };

  GM.shDel = function (k) {
    delete mem[k];
    try { localStorage.removeItem(NS + k); } catch (e) { }
  };

  GM.CEO = "윤정호 대표";
  GM.CHOS = ["ㄱ","ㄴ","ㄷ","ㄹ","ㅁ","ㅂ","ㅅ","ㅇ","ㅈ","ㅊ","ㅋ","ㅌ","ㅍ","ㅎ"];
  var CHO19 = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
  var CHO_NORM = { "ㄲ": "ㄱ", "ㄸ": "ㄷ", "ㅃ": "ㅂ", "ㅆ": "ㅅ", "ㅉ": "ㅈ" };

  GM.choOf = function (name) {
    if (!name) { return ""; }
    var code = name.charCodeAt(0) - 0xAC00;
    if (code < 0 || code > 11171) { return ""; }
    var c = CHO19.charAt(Math.floor(code / 588));
    return CHO_NORM[c] || c;
  };

  GM.OLD_DEPTS = {
    F1: { id: "F1", name: "콘텐츠기획본부", short: "기획", floor: "6층", head: "강태훈 본부장", color: "#5CC8FF", count: 36 },
    F2: { id: "F2", name: "디자인·영상본부", short: "디자인·영상", floor: "7층", head: "이태훈 본부장", color: "#C4A5FF", count: 32 },
    F3: { id: "F3", name: "플랫폼개발본부", short: "개발", floor: "8층", head: "윤지호 본부장", color: "#4ADEB5", count: 34 },
    F4: { id: "F4", name: "영업·운영본부", short: "영업·운영", floor: "7층", head: "조성준 본부장", color: "#F48B7B", count: 24 },
    F5: { id: "F5", name: "경영지원실", short: "경영지원", floor: "6층", head: GM.CEO, color: "#D4E4F4", count: 14 }
  };

  GM.OLD_TEAMS = {
    F1:  { name: "콘텐츠기획본부 직속", lead: GM.CEO, dept: "F1" },
    F1a: { name: "초중등기획팀", lead: "김도현 팀장", dept: "F1" },
    F1b: { name: "성인어학기획팀", lead: "박서연 팀장", dept: "F1" },
    F2:  { name: "디자인·영상본부 직속", lead: GM.CEO, dept: "F2" },
    F2a: { name: "편집디자인팀", lead: "최유진 팀장", dept: "F2" },
    F2b: { name: "영상제작팀", lead: "정하윤 팀장", dept: "F2" },
    F3:  { name: "플랫폼개발본부 직속", lead: GM.CEO, dept: "F3" },
    F3a: { name: "서비스개발팀", lead: "한재석 팀장", dept: "F3" },
    F3b: { name: "데이터·QA팀", lead: "오지민 팀장", dept: "F3" },
    F4:  { name: "영업·운영본부 직속", lead: GM.CEO, dept: "F4" },
    F4a: { name: "학교·기관영업팀", lead: "임채원 팀장", dept: "F4" },
    F4b: { name: "고객운영팀", lead: "신예린 팀장", dept: "F4" },
    F5a: { name: "인사총무팀", lead: "서민재 팀장", dept: "F5" },
    F5b: { name: "재무법무팀", lead: "권하은 팀장", dept: "F5" }
  };

  GM.NEW_UNITS = {
    B1: { id: "B1", name: "초등사업부", short: "초등", floor: "6층", head: "강태훈 사업부장", count: 41 },
    B2: { id: "B2", name: "중고등사업부", short: "중고등", floor: "7층", head: "조성준 사업부장", count: 41 },
    B3: { id: "B3", name: "성인·자격사업부", short: "성인·자격", floor: "8층", head: "이태훈 사업부장", count: 35 },
    B4: { id: "B4", name: "공통기반·지원본부", short: "공통지원", floor: "8층", head: "윤지호 본부장", count: 23 }
  };

  GM.NEW_TEAMS = {
    B1:  { name: "초등사업부 총괄", lead: GM.CEO, unit: "B1" },
    B1a: { name: "초등콘텐츠팀", lead: "김도현 팀장", unit: "B1" },
    B1b: { name: "초등제품팀", lead: "한재석 팀장", unit: "B1" },
    B1c: { name: "초등고객팀", lead: "신예린 팀장", unit: "B1" },
    B2:  { name: "중고등사업부 총괄", lead: GM.CEO, unit: "B2" },
    B2a: { name: "중고등콘텐츠팀", lead: "최유진 팀장", unit: "B2" },
    B2b: { name: "중고등제품팀", lead: "오지민 팀장", unit: "B2" },
    B2c: { name: "중고등학교팀", lead: "임채원 팀장", unit: "B2" },
    B3:  { name: "성인·자격사업부 총괄", lead: GM.CEO, unit: "B3" },
    B3a: { name: "성인콘텐츠팀", lead: "박서연 팀장", unit: "B3" },
    B3b: { name: "성인영상·제품팀", lead: "정하윤 팀장", unit: "B3" },
    B4:  { name: "공통기반·지원본부 총괄", lead: GM.CEO, unit: "B4" },
    B4a: { name: "공통플랫폼팀", lead: "강민석 팀장", unit: "B4" },
    B4b: { name: "피플팀", lead: "서민재 팀장", unit: "B4" },
    B4c: { name: "재무법무팀", lead: "권하은 팀장", unit: "B4" }
  };

  var GROUPS = [
    ["F1","F1","B1","B1",["e001:강태훈:H"]],
    ["F1","F1a","B1","B1a",["e002:김도현:L","e003:나수진","e004:도지훈","e005:류서아","e006:문재원","e007:박지우","e008:서하윤","e009:안민서","e010:장유나","e011:최준혁"]],
    ["F1","F1a","B2","B2a",["e012:표지민","e013:한소율","e014:강지완","e015:김예진","e016:남기현","e017:백승민","e018:송다은","e019:이민혁","e020:정민재","e021:황지안"]],
    ["F1","F1b","B3","B3a",["e022:박서연:L","e023:권도윤","e024:김하린","e025:민채린","e026:배지훈","e027:신도영","e028:오세현","e029:윤아라","e030:전우진","e031:조수아","e032:차민수","e033:허윤서","e034:홍지석"]],
    ["F1","F1b","B2","B2a",["e035:고은채","e036:임도경"]],
    ["F2","F2","B3","B3",["e037:이태훈:H"]],
    ["F2","F2a","B2","B2a",["e038:최유진:L","e049:구본혁","e050:손지혜","e051:하승준"]],
    ["F2","F2a","B1","B1a",["e039:곽서진","e040:노은지","e041:도현우","e042:문하영","e043:박건우","e044:심재윤"]],
    ["F2","F2a","B1","B1b",["e045:양서영","e046:정다인","e047:천지우","e048:한예지"]],
    ["F2","F2a","B2","B2b",["e052:유시원","e053:진하은","e054:홍채원"]],
    ["F2","F2b","B3","B3b",["e055:정하윤:L","e056:강다현","e057:김시윤","e058:류건우","e059:변서준","e060:서지민","e061:안지호","e062:이채은","e063:장동현","e064:최준서","e065:표서연","e066:황도현"]],
    ["F2","F2b","B3","B3a",["e067:박소미","e068:허지안"]],
    ["F3","F3","B4","B4",["e069:윤지호:H"]],
    ["F3","F3a","B1","B1b",["e070:한재석:L","e072:김태윤","e073:나준영","e074:민서현","e075:박현서","e076:송재현","e077:엄지훈","e078:이도윤","e079:주성민","e080:차유림","e081:하은서"]],
    ["F3","F3a","B4","B4a",["e071:강민석:NL","e086:배수현","e087:신우진","e088:정서윤","e089:허재민"]],
    ["F3","F3a","B3","B3b",["e082:권지아","e083:오민재","e084:전서영","e085:홍승민"]],
    ["F3","F3b","B2","B2b",["e090:오지민:L","e091:김정훈","e092:노지훈","e093:도서연","e094:문지훈","e095:백지우","e096:서동욱","e097:유하진","e098:조민서","e099:최은서"]],
    ["F3","F3b","B4","B4a",["e100:류하늘","e101:진성훈","e102:황예린"]],
    ["F4","F4","B2","B2",["e103:조성준:H"]],
    ["F4","F4a","B2","B2c",["e104:임채원:L","e109:강서윤","e110:남윤호","e111:박태준","e112:손민혁","e113:이지안","e114:장서현","e115:한도윤"]],
    ["F4","F4a","B1","B1c",["e105:김성진","e106:문예은","e107:최서아","e108:표민재"]],
    ["F4","F4b","B1","B1c",["e116:신예린:L","e117:고지훈","e118:배민지","e119:안태민","e120:허수진"]],
    ["F4","F4b","B2","B2c",["e121:변하율","e122:송유진","e123:정우빈"]],
    ["F4","F4b","B3","B3a",["e124:차승호","e125:하윤아","e126:홍다인"]],
    ["F5","F5a","B4","B4b",["e127:서민재:L","e128:곽지현","e129:민도현","e130:백서윤","e131:윤서진","e132:전하람","e133:천민기","e134:황서연"]],
    ["F5","F5b","B4","B4c",["e135:권하은:L","e136:박준영","e137:심지호","e138:양도윤","e139:주예은","e140:한지윤"]]
  ];

  function buildEmployees() {
    var list = [], map = {}, grades = ["책임", "선임", "주임"];
    for (var i = 0; i < GROUPS.length; i++) {
      var g = GROUPS[i], od = g[0], ot = g[1], nu = g[2], nt = g[3], arr = g[4];
      for (var j = 0; j < arr.length; j++) {
        var p = arr[j].split(":"), id = p[0], name = p[1], tag = p[2] || "";
        var num = parseInt(id.slice(1), 10);
        var grade = tag === "H" ? "본부장" : (tag === "L" || tag === "NL" ? "책임" : grades[num % 3]);
        var oldRole = tag === "H" ? "부서장" : (tag === "L" ? "팀장" : "팀원");
        var newRole = tag === "H" ? "부서장" : (tag === "L" || tag === "NL" ? "팀장" : "팀원");
        var oldDeptObj = GM.OLD_DEPTS[od], newUnitObj = GM.NEW_UNITS[nu];
        var oldLead, oldEval1, oldEval2, newLead, newEval1, newEval2;

        if (oldRole === "부서장") {
          oldLead = GM.CEO; oldEval1 = GM.CEO; oldEval2 = GM.CEO;
        } else if (oldRole === "팀장") {
          oldLead = oldDeptObj.head; oldEval1 = oldDeptObj.head; oldEval2 = GM.CEO;
        } else {
          oldLead = GM.OLD_TEAMS[ot].lead; oldEval1 = oldLead; oldEval2 = oldDeptObj.head;
        }

        if (newRole === "부서장") {
          newLead = GM.CEO; newEval1 = GM.CEO; newEval2 = GM.CEO;
        } else if (newRole === "팀장") {
          newLead = newUnitObj.head; newEval1 = newUnitObj.head; newEval2 = GM.CEO;
        } else {
          newLead = GM.NEW_TEAMS[nt].lead; newEval1 = newLead; newEval2 = newUnitObj.head;
        }

        var c1 = oldEval1.slice(0, 3) !== newEval1.slice(0, 3);
        var c2 = oldEval2.slice(0, 3) !== newEval2.slice(0, 3);
        var evalType = (!c1 && !c2) ? "same" : (!c1 && c2) ? "eval2" : (c1 && !c2) ? "eval1" : "both";
        var emp = {
          id: id, num: num, name: name, cho: GM.choOf(name), grade: grade,
          oldRole: oldRole, newRole: newRole, isNewLead: tag === "NL",
          oldDept: od, oldDeptName: oldDeptObj.name, oldTeam: ot, oldTeamName: GM.OLD_TEAMS[ot].name, oldFloor: oldDeptObj.floor,
          newUnit: nu, newUnitName: newUnitObj.name, newTeam: nt, newTeamName: GM.NEW_TEAMS[nt].name, newFloor: newUnitObj.floor,
          oldLead: oldLead, newLead: newLead, leadChanged: oldLead.slice(0, 3) !== newLead.slice(0, 3),
          oldEval1: oldEval1, oldEval2: oldEval2, newEval1: newEval1, newEval2: newEval2,
          evalType: evalType
        };
        list.push(emp);
        map[id] = emp;
      }
    }
    list.sort(function (a, b) { return a.num - b.num; });
    GM.EMPS = list;
    GM.EMP_MAP = map;
  }
  buildEmployees();
})();

(function () {
  var GM = window.GM;

  GM.getEmp = function (id) {
    var e = GM.EMP_MAP[id];
    if (!e) { return null; }
    var mates = [], sameOld = 0;
    for (var i = 0; i < GM.EMPS.length; i++) {
      var o = GM.EMPS[i];
      if (o.id === e.id) { continue; }
      if (e.newRole === "부서장") {
        if (o.newUnit === e.newUnit && o.newRole === "팀장") {
          var s0 = o.oldDept === e.oldDept;
          if (s0) { sameOld++; }
          mates.push({ id: o.id, name: o.name, role: o.newTeamName + "장", sameOld: s0 });
        }
      } else if (o.newTeam === e.newTeam) {
        var s1 = o.oldTeam === e.oldTeam;
        if (s1) { sameOld++; }
        mates.push({ id: o.id, name: o.name, role: o.newRole, sameOld: s1 });
      }
    }
    mates.sort(function (a, b) { return a.name < b.name ? -1 : (a.name > b.name ? 1 : 0); });
    return {
      emp: e, mates: mates, sameOldCount: sameOld,
      unitTotal: GM.NEW_UNITS[e.newUnit].count
    };
  };

  GM.byCho = function (cho) {
    var out = [];
    for (var i = 0; i < GM.EMPS.length; i++) {
      if (GM.EMPS[i].cho === cho) { out.push(GM.EMPS[i]); }
    }
    out.sort(function (a, b) { return a.name < b.name ? -1 : (a.name > b.name ? 1 : 0); });
    return out;
  };

  GM.OLD_BOXES_3 = [
    { id: "F1", x: 14, y: 14, w: 278, h: 192, cols: 6, px: 40, py: 22, sx: 46, sy: 68 },
    { id: "F2", x: 306, y: 14, w: 278, h: 192, cols: 8, px: 31, py: 32, sx: 330, sy: 72 },
    { id: "F3", x: 598, y: 14, w: 272, h: 192, cols: 7, px: 34, py: 26, sx: 624, sy: 68 },
    { id: "F4", x: 14, y: 222, w: 478, h: 196, cols: 8, px: 52, py: 38, sx: 64, sy: 286 },
    { id: "F5", x: 506, y: 222, w: 364, h: 196, cols: 7, px: 44, py: 46, sx: 550, sy: 296 }
  ];

  GM.NEW_BOXES_3 = [
    { id: "B1", x: 14, y: 14, w: 422, h: 196, cols: 9, px: 42, py: 27, sx: 50, sy: 68 },
    { id: "B2", x: 450, y: 14, w: 420, h: 196, cols: 9, px: 42, py: 27, sx: 486, sy: 68 },
    { id: "B3", x: 14, y: 224, w: 422, h: 194, cols: 9, px: 42, py: 32, sx: 50, sy: 282 },
    { id: "B4", x: 450, y: 224, w: 420, h: 194, cols: 8, px: 46, py: 38, sx: 492, sy: 288 }
  ];

  GM.OLD_BOXES_4 = [
    { id: "F1", x: 8, y: 8, w: 104, h: 94, cols: 6, px: 15, py: 10, sx: 22, sy: 42 },
    { id: "F2", x: 118, y: 8, w: 152, h: 94, cols: 8, px: 17, py: 14, sx: 134, sy: 45 },
    { id: "F3", x: 276, y: 8, w: 104, h: 94, cols: 7, px: 14, py: 12, sx: 286, sy: 43 },
    { id: "F4", x: 8, y: 108, w: 212, h: 90, cols: 8, px: 22, py: 16, sx: 34, sy: 148 },
    { id: "F5", x: 226, y: 108, w: 154, h: 90, cols: 7, px: 19, py: 20, sx: 246, sy: 154 }
  ];

  GM.NEW_BOXES_4 = [
    { id: "B1", x: 8, y: 220, w: 182, h: 91, cols: 9, px: 18, py: 12, sx: 26, sy: 254 },
    { id: "B2", x: 198, y: 220, w: 182, h: 91, cols: 9, px: 18, py: 12, sx: 216, sy: 254 },
    { id: "B3", x: 8, y: 317, w: 182, h: 91, cols: 9, px: 18, py: 14, sx: 26, sy: 353 },
    { id: "B4", x: 198, y: 317, w: 182, h: 91, cols: 8, px: 20, py: 16, sx: 218, sy: 358 }
  ];

  function computeLayout(oldBoxes, newBoxes) {
    var oMap = {}, nMap = {}, oIdx = {}, nIdx = {}, pos = {};
    var i, b, e, k, col, row;
    for (i = 0; i < oldBoxes.length; i++) { b = oldBoxes[i]; oMap[b.id] = b; oIdx[b.id] = 0; }
    for (i = 0; i < newBoxes.length; i++) { b = newBoxes[i]; nMap[b.id] = b; nIdx[b.id] = 0; }
    for (i = 0; i < GM.EMPS.length; i++) {
      e = GM.EMPS[i];
      b = oMap[e.oldDept]; k = oIdx[e.oldDept]++;
      col = k % b.cols; row = Math.floor(k / b.cols);
      var x0 = b.sx + col * b.px, y0 = b.sy + row * b.py;
      b = nMap[e.newUnit]; k = nIdx[e.newUnit]++;
      col = k % b.cols; row = Math.floor(k / b.cols);
      var x1 = b.sx + col * b.px, y1 = b.sy + row * b.py;
      pos[e.id] = { x0: x0, y0: y0, x1: x1, y1: y1 };
    }
    return pos;
  }

  GM.layoutDots3 = function () { return computeLayout(GM.OLD_BOXES_3, GM.NEW_BOXES_3); };
  GM.layoutDots4 = function () { return computeLayout(GM.OLD_BOXES_4, GM.NEW_BOXES_4); };

  GM.mountFrame = function (opts) {
    var sheet = document.querySelector(".bp-sheet");
    if (!sheet) { return; }
    var num = String(opts.page < 10 ? "0" + opts.page : opts.page);
    var rev = opts.rev || "REV 2.0";
    var frag = document.createDocumentFragment();

    var fo = document.createElement("div"); fo.className = "bp-frame-outer"; frag.appendChild(fo);
    var fi = document.createElement("div"); fi.className = "bp-frame-inner"; frag.appendChild(fi);

    var zx = document.createElement("div"); zx.className = "bp-zones-x";
    "123456".split("").forEach(function (ch) {
      var s = document.createElement("span"); s.className = "bp-zone-lbl bp-meta"; s.textContent = ch; zx.appendChild(s);
    });
    frag.appendChild(zx);

    var zy = document.createElement("div"); zy.className = "bp-zones-y";
    "ABCD".split("").forEach(function (ch) {
      var s = document.createElement("span"); s.className = "bp-zone-lbl bp-meta"; s.textContent = ch; zy.appendChild(s);
    });
    frag.appendChild(zy);

    if (!opts.noHeader) {
      var hd = document.createElement("header"); hd.className = "bp-header";
      hd.innerHTML = '<div class="bp-q">' + opts.kicker + '</div><h1 class="bp-h1">' + opts.title + '</h1>';
      frag.appendChild(hd);
    }

    var tb = document.createElement("aside"); tb.className = "bp-titleblock";
    tb.innerHTML =
      '<div class="bp-tb-cell bp-meta"><span>도면</span><strong>GM-ORG-2027-' + num + '</strong></div>' +
      '<div class="bp-tb-cell bp-meta"><span id="tb-rev" class="bp-tb-rev">' + rev + '</span></div>' +
      '<div class="bp-tb-cell bp-meta"><span>시행</span><strong>2027.03.29</strong></div>' +
      '<div class="bp-tb-cell bp-meta"><strong>' + opts.page + ' / 8</strong></div>';
    frag.appendChild(tb);

    sheet.insertBefore(frag, sheet.firstChild);
  };

  GM.tap = function (sel) {
    var el = document.querySelector(sel);
    if (!el) { return false; }
    el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    return true;
  };

  GM.byAttr = function (attr, val, rootSel) {
    var root = rootSel ? document.querySelector(rootSel) : document;
    if (!root) { return null; }
    return root.querySelector("[" + attr + "=\"" + val + "\"]");
  };

  GM.tapAttr = function (attr, val, rootSel) {
    var el = GM.byAttr(attr, val, rootSel);
    if (!el) { return false; }
    el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    return true;
  };
})();

(function () {
  var GM = window.GM;

  GM.DATA = {
    stepsBefore: [
      { id: 1, dept: "영업·운영본부", code: "F4", work: 0.5, wait: 1.5, total: 2.0, sign: "1회", task: "학교 요청 접수·요청서 작성", detail: "1단계 영업·운영본부(총 2.0일 · 작업 0.5일 + 대기 1.5일): 학교 문의를 받아 내부 요청서 양식으로 옮기고 본부장 결재를 기다렸습니다." },
      { id: 2, dept: "콘텐츠기획본부", code: "F1", work: 1.0, wait: 3.0, total: 4.0, sign: "1회", task: "문항 검수·원고 수정", detail: "2단계 콘텐츠기획본부(총 4.0일 · 작업 1.0일 + 대기 3.0일): 초등·중고등·성인 요청이 한 대기열에 몰려 착수까지 사흘을 기다렸습니다." },
      { id: 3, dept: "디자인·영상본부", code: "F2", work: 1.0, wait: 3.5, total: 4.5, sign: "1회", task: "교재 조판·삽화 수정", detail: "3단계 디자인·영상본부(총 4.5일 · 작업 1.0일 + 대기 3.5일): 타 부서 대형 인쇄 일정과 겹쳐 조판 배정까지 가장 오래 걸렸습니다." },
      { id: 4, dept: "플랫폼개발본부", code: "F3", work: 0.5, wait: 3.0, total: 3.5, sign: "1회", task: "앱 배포 일정 대기·반영", detail: "4단계 플랫폼개발본부(총 3.5일 · 작업 0.5일 + 대기 3.0일): 전사 정기 배포 창구를 기다리느라 실제 반영 0.5일보다 대기가 여섯 배 길었습니다." }
    ],
    stepsAfter: [
      { id: 1, dept: "중고등사업부", code: "B2", work: 1.5, wait: 0.5, total: 2.0, sign: "1회", task: "통합 접수·원고 동시 수정", detail: "1단계 중고등사업부 통합 접수·원고 수정(총 2.0일 · 작업 1.5일 + 대기 0.5일): 학교 담당과 콘텐츠 담당이 같은 팀 안에서 즉시 원고를 고칩니다." },
      { id: 2, dept: "중고등사업부", code: "B2", work: 1.5, wait: 0.5, total: 2.0, sign: "통합", task: "동시 조판·앱 반영 완료", detail: "2단계 중고등사업부 동시 조판·앱 반영(총 2.0일 · 작업 1.5일 + 대기 0.5일): 사업부 전담 제품팀이 조판과 앱 배포를 한 호흡으로 마칩니다." }
    ],
    keeps: [
      { id: 1, title: "01 급여·보상", badge: "변동 없음", desc: "연봉, 직책수당, 식대, 성과급 기본 기준을 그대로 유지합니다. 직책 강등은 0명이며, 신임 팀장 1명(공통플랫폼팀)은 팀장 직책수당을 신규 지급합니다." },
      { id: 2, title: "02 직급·호칭", badge: "변동 없음", desc: "주임·선임·책임·본부장 직급과 사내 호칭 체계를 그대로 둡니다. 부서 이동을 이유로 한 강등이나 승진 평가 누락은 없습니다." },
      { id: 3, title: "03 근무지·근무제", badge: "변동 없음", desc: "서울 마포구 글마루빌딩 6~8층 근무지를 유지합니다. 시차출퇴근(8~10시)과 주 1회 재택근무 기준도 현행대로 적용합니다." },
      { id: 4, title: "04 근속·연차·복지", badge: "전액 승계", desc: "입사일 기준 근속 연수, 잔여 연차, 교육비·건강검진·경조사 지원 등 모든 복리후생 항목을 예외 없이 승계합니다." }
    ],
    myths: [
      { id: 1, label: "지원 축소?", q: "경영지원실이 줄어들거나 외주화되나요?", a: "아닙니다. 인사총무팀 8명(피플팀)과 재무법무팀 6명 전원(14명)이 공통기반·지원본부에 그대로 배치되며 인원 감축은 0명입니다." },
      { id: 2, label: "수습 재적용?", q: "새 팀으로 옮기면 수습이나 적응 평가가 다시 붙나요?", a: "아닙니다. 기존 정규직 신분과 근속이 그대로 이어지며 수습 기간 재적용이나 별도 적응 불이익은 없습니다." },
      { id: 3, label: "연봉 재협상?", q: "소속 사업부가 바뀌면 연봉 계약서를 새로 쓰나요?", a: "아닙니다. 급여와 근로조건이 변하지 않으므로 개별 근로계약서를 다시 쓰지 않으며 2027년 연봉 일정도 기존대로 진행합니다." }
    ],
    evalBuckets: {
      same: {
        id: "same", code: "유형 A", title: "1·2차 평가자 모두 유지", count: 34, pct: "24.3%", tag: "현행 유지",
        w1: 0, w2: 100, barLabel: "상반기 단일 평가 100%",
        steps: [
          "1분기·2분기 모두 기존 직속 팀장과 부서장이 연속 평가합니다.",
          "목표 설정 면담(3월 말)에서 새 사업부 핵심 지표만 일부 갱신합니다.",
          "평가 일정과 보상 반영 기준은 기존 2027년 상반기 규정과 동일합니다."
        ],
        examples: ["e003", "e056"]
      },
      eval2: {
        id: "eval2", code: "유형 B", title: "1차 유지 · 2차만 변경", count: 50, pct: "35.7%", tag: "1차 동일",
        w1: 0, w2: 100, barLabel: "기존 1차 팀장 100% + 새 2차 검토",
        steps: [
          "실무를 가장 가까이 보는 1차 평가자(팀장)는 그대로 유지됩니다.",
          "2차 평가자(사업부장·본부장)가 4월 중 팀별 1분기 과제 브리핑을 받습니다.",
          "1차 팀장의 원점수 의견을 존중해 2차 조정 폭을 ±1등급 이내로 제한합니다."
        ],
        examples: ["e072", "e128"]
      },
      eval1: {
        id: "eval1", code: "유형 C", title: "1차 변경 · 2차 유지", count: 19, pct: "13.6%", tag: "상반기 특례",
        w1: 40, w2: 60, barLabel: "1분기 옛 팀장 40% + 2분기 새 팀장 60%",
        steps: [
          "3월 26일까지 옛 팀장이 1분기 실적 서면 의견서(비중 40%)를 작성합니다.",
          "새 팀장이 2분기 실적(비중 60%)을 평가해 1분기 점수와 기계 합산합니다.",
          "2차 평가자는 동일하므로 개편 전후 맥락을 함께 확인하고 최종 확정합니다."
        ],
        examples: ["e127", "e086"]
      },
      both: {
        id: "both", code: "유형 D", title: "1·2차 평가자 모두 변경", count: 37, pct: "26.4%", tag: "특례 + 5월 면담",
        w1: 40, w2: 60, barLabel: "1분기 옛 팀장 40% + 2분기 새 팀장 60%",
        steps: [
          "3월 26일까지 옛 팀장이 1분기 서면 의견(40%)을 작성해 본인에게도 공유합니다.",
          "5월 셋째 주 피플팀이 37명 전원 대상 1:1 중간 점검 면담을 진행합니다.",
          "2분기 새 팀장 평가(60%)와 합산하며, 개편 직후 적응 기간의 불이익을 막습니다."
        ],
        examples: ["e042", "e015"]
      }
    },
    weeks: [
      {
        w: 1, title: "1주차 · 발표와 면담", dates: "3월 2일(화) ~ 3월 5일(금)", milestone: "3/2 발표 · 3/5 이의 마감",
        todos: [
          { id: "w1-1", who: "직원 할 일", due: "3/5(금) 18시", text: "4장 명단에서 본인 배치 확인, 필요 시 피플포털 이의 신청" },
          { id: "w1-2", who: "팀장 할 일", due: "3/4(목)까지", text: "이동 예정 팀원과 1:1 면담 진행 및 진행 과제 현황 정리" },
          { id: "w1-3", who: "피플팀 지원", due: "매일 17시", text: "익명 질문함 공식 답변 게시 및 이의 신청 접수 즉시 면담 배정" }
        ]
      },
      {
        w: 2, title: "2주차 · 확정과 인수인계", dates: "3월 8일(월) ~ 3월 12일(금)", milestone: "3/9 확정 공지",
        todos: [
          { id: "w2-1", who: "직원 할 일", due: "3/12(금)까지", text: "진행 중인 문서·외주·일정 인수인계 목록 작성 및 공유" },
          { id: "w2-2", who: "팀장 할 일", due: "3/11(목)까지", text: "옛 팀장-새 팀장 간 과제 이관 협의 및 1분기 실적 기준 확인" },
          { id: "w2-3", who: "회사 지원", due: "3/9(화) 14시", text: "배치 확정 명단 최종 공지 및 6~8층 자리 배치도 게시" }
        ]
      },
      {
        w: 3, title: "3주차 · 킥오프와 이사", dates: "3월 15일(월) ~ 3월 19일(금)", milestone: "3/17~18 자리 이동",
        todos: [
          { id: "w3-1", who: "직원 할 일", due: "3/17~18", text: "새 팀 킥오프 참석 및 글마루빌딩 6~8층 개인 짐 자리 이동" },
          { id: "w3-2", who: "팀장 할 일", due: "3/19(금)까지", text: "새 팀 주간 회의·협업 채널 개설 및 2분기 목표 초안 공유" },
          { id: "w3-3", who: "IT·피플 지원", due: "3/18(목) 완료", text: "전자결재선·협업 도구 권한 일괄 이관 및 책상·모니터 이동 지원" }
        ]
      },
      {
        w: 4, title: "4주차 · 시범 운영과 시행", dates: "3월 22일(월) ~ 3월 26일(금)", milestone: "3/29(월) 정식 시행",
        todos: [
          { id: "w4-1", who: "직원 할 일", due: "3/26(금)까지", text: "개정 조직 1주 시범 운영 참여 및 협업 불편 사항 설문 응답" },
          { id: "w4-2", who: "팀장 할 일", due: "3/26(금) 18시", text: "1차 변경자 56명의 1분기 실적 서면 의견서(40%) 제출 완료" },
          { id: "w4-3", who: "경영진 점검", due: "3/29(월) 09시", text: "시범 운영 고충 점검 회의 반영 후 REV 2.0 정식 시행 개시" }
        ]
      }
    ],
    issues: [
      { id: 1, title: "성과급 배분 기준 (전사 vs 사업부 비중)", due: "3월 19일(금)", owner: "대표 윤정호 · 재무법무팀장 권하은", optA: "A안: 전사 실적 50% + 소속 사업부 실적 50%", optB: "B안: 전사 실적 60% + 소속 사업부 실적 40% (안정형)", note: "공통기반·지원본부(23명)는 세 사업부 평균 성과율을 적용하는 방향으로 검토 중입니다." },
      { id: 2, title: "공통플랫폼팀(8명)의 3개 사업부 우선순위 배정 규칙", due: "3월 16일(화)", owner: "공통기반본부장 윤지호 · 세 사업부장", optA: "A안: 장애·인증 우선 + 사업부별 분기 개발 할당량 고정", optB: "B안: 매월 첫째 주 공동 우선순위 위원회에서 요청 배정", note: "긴급 장애 대응과 공통 로그인·결제 유지보수를 최우선 원칙으로 확정했습니다." },
      { id: 3, title: "진행 중인 2분기 교과 개정 외주 계약 예산 귀속", due: "3월 12일(금)", owner: "재무법무팀장 권하은", optA: "A안: 6월 말까지 기존 본부 예산 코드 유지 후 하반기 이관", optB: "B안: 4월 1일 기준으로 초등·중고등 사업부 예산으로 즉시 분할", note: "기존 거래처 대금 지급이 하루도 늦어지지 않는 쪽을 우선 기준으로 정합니다." },
      { id: 4, title: "7층 촬영 스튜디오·대회의실 공용 예약 우선권", due: "3월 19일(금)", owner: "피플팀장 서민재", optA: "A안: 성인영상·제품팀 화·목 오전 정기 촬영 슬롯 사전 배정", optB: "B안: 2주 전 선착순 예약제 + 사업부별 월 상한 시간 설정", note: "8층으로 이동하는 영상팀의 장비 동선을 고려해 7층 화물 엘리베이터 이용 규칙도 함께 정합니다." }
    ]
  };

  GM.checkData = function () {
    var n = GM.EMPS.length, names = {}, od = { F1: 0, F2: 0, F3: 0, F4: 0, F5: 0 }, nu = { B1: 0, B2: 0, B3: 0, B4: 0 };
    var keep = 0, chg = 0, ev = { same: 0, eval2: 0, eval1: 0, both: 0 }, cho = {};
    var i, e;
    for (i = 0; i < GM.CHOS.length; i++) { cho[GM.CHOS[i]] = 0; }
    for (i = 0; i < n; i++) {
      e = GM.EMPS[i];
      names[e.name] = 1;
      od[e.oldDept]++; nu[e.newUnit]++;
      if (e.leadChanged) { chg++; } else { keep++; }
      ev[e.evalType]++;
      cho[e.cho]++;
    }
    var choArr = GM.CHOS.map(function (c) { return cho[c]; });
    return "n=" + n + ";uniq=" + Object.keys(names).length +
      ";old=" + [od.F1, od.F2, od.F3, od.F4, od.F5].join(",") +
      ";new=" + [nu.B1, nu.B2, nu.B3, nu.B4].join(",") +
      ";lead=" + keep + "/" + chg +
      ";eval=" + [ev.same, ev.eval2, ev.eval1, ev.both].join(",") +
      ";cho=" + choArr.join(",");
  };

  GM.auditLayout = function () {
    var errs = [];
    var sw = document.documentElement.scrollWidth, sh = document.documentElement.scrollHeight;
    if (sw > 1280) { errs.push("sw=" + sw); }
    if (sh > 720) { errs.push("sh=" + sh); }
    if (window.__ihErr && window.__ihErr.length > 0) { errs.push("err=" + window.__ihErr.length); }
    var all = document.querySelectorAll("body *");
    var small = 0, clip = 0;
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el.closest(".bp-meta") || el.closest(".ph-dock") || el.closest("#ph-dock") || el.closest(".ph-picker") || el.closest(".ph-edit") || el.closest(".ph-pen") || el.closest(".ph-zoom-pop")) { continue; }
      if (el.className && typeof el.className === "string" && el.className.indexOf("ph-") >= 0) { continue; }
      if (el.offsetWidth === 0 || el.offsetHeight === 0) { continue; }
      var hasTxt = false;
      for (var j = 0; j < el.childNodes.length; j++) {
        if (el.childNodes[j].nodeType === 3 && el.childNodes[j].nodeValue.trim().length > 0) { hasTxt = true; break; }
      }
      if (!hasTxt) { continue; }
      var cs = getComputedStyle(el);
      if (cs.visibility === "hidden" || cs.display === "none") { continue; }
      if (parseFloat(cs.fontSize) < 17.5) { small++; }
      if (cs.whiteSpace === "nowrap" && el.scrollWidth > el.clientWidth + 3) { clip++; }
    }
    if (small > 0) { errs.push("small=" + small); }
    if (clip > 0) { errs.push("clip=" + clip); }
    return errs.length === 0 ? "ok" : "fail:" + errs.join(",");
  };
})();
