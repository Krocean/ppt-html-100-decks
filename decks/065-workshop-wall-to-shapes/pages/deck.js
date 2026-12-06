/* 덱 065 공통 자료·상태·도형 명세·검증 도우미 (ES5 호환) */
(function (window, document) {
  "use strict";

  var NS = "d065.";
  var mem = {};

  function shGet(k, d) {
    try {
      var v = window.localStorage.getItem(NS + k);
      if (v !== null) { return JSON.parse(v); }
    } catch (e) { }
    return mem.hasOwnProperty(k) ? mem[k] : d;
  }

  function shSet(k, v) {
    mem[k] = v;
    try { window.localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) { }
  }

  function shDel(k) {
    delete mem[k];
    try { window.localStorage.removeItem(NS + k); } catch (e) { }
  }

  function clone(o) {
    return JSON.parse(JSON.stringify(o));
  }

  var PEOPLE = [
    { id: "p01", name: "강다혜", dept: "어린이자료실", yr: "6년 차" },
    { id: "p02", name: "권민수", dept: "종합자료실", yr: "4년 차" },
    { id: "p03", name: "김서진", dept: "독서문화팀", yr: "8년 차" },
    { id: "p04", name: "나지훈", dept: "디지털열람실", yr: "2년 차" },
    { id: "p05", name: "박소연", dept: "어린이자료실", yr: "5년 차" },
    { id: "p06", name: "백현우", dept: "상호대차팀", yr: "7년 차" },
    { id: "p07", name: "송은지", dept: "독서문화팀", yr: "3년 차" },
    { id: "p08", name: "안태호", dept: "종합자료실", yr: "9년 차" },
    { id: "p09", name: "오유림", dept: "수서정리팀", yr: "4년 차" },
    { id: "p10", name: "윤재석", dept: "디지털열람실", yr: "6년 차" },
    { id: "p11", name: "이가영", dept: "수서정리팀", yr: "1년 차" },
    { id: "p12", name: "정우진", dept: "상호대차팀", yr: "5년 차" },
    { id: "p13", name: "조하늘", dept: "독서문화팀", yr: "2년 차" },
    { id: "p14", name: "한미경", dept: "어린이자료실", yr: "10년 차" }
  ];

  var GROUPS = [
    { id: "g1", name: "가조", short: "가", colorName: "노랑", size: 4, bg: "#FFF0A8", border: "#C8A832", ink: "#6B5300" },
    { id: "g2", name: "나조", short: "나", colorName: "연두", size: 4, bg: "#DDF0C2", border: "#7BA04A", ink: "#2F5618" },
    { id: "g3", name: "다조", short: "다", colorName: "하늘", size: 3, bg: "#D4EAFC", border: "#5A93C4", ink: "#194B7A" },
    { id: "g4", name: "라조", short: "라", colorName: "살구", size: 3, bg: "#FCE0D2", border: "#C77A57", ink: "#7A3214" }
  ];

  var GROUP_MAP = {};
  GROUPS.forEach(function (g) { GROUP_MAP[g.id] = g; });

  var CLUSTERS = [
    {
      id: "c1", name: "종이 홍보물",
      presets: ["종이 홍보물", "인쇄 안내물", "오프라인 게시"],
      votes: 12, owner: "p03", due: "12/18",
      action: "1월호부터 인쇄 중단, 누리집 공지 전환",
      actionPresets: ["1월호부터 인쇄 중단, 누리집 공지 전환", "인쇄 예산 삭감, 알림톡으로 일원화"]
    },
    {
      id: "c2", name: "중복 정기행사",
      presets: ["중복 정기행사", "소모성 이벤트", "월례 부대행사"],
      votes: 10, owner: "p07", due: "12/23",
      action: "연간 행사표에서 삭제 후 팀 회람",
      actionPresets: ["연간 행사표에서 삭제 후 팀 회람", "유사 기념행사 통합, 월례 이벤트 종료"]
    },
    {
      id: "c3", name: "낡은 대여매체",
      presets: ["낡은 대여매체", "저이용 비도서", "구형 자료코너"],
      votes: 7, owner: "p06", due: "12/30",
      action: "폐기·보존 서고 이관 목록 관장 결재",
      actionPresets: ["폐기·보존 서고 이관 목록 관장 결재", "DVD·CD 신규 구입 중단 및 서가 정리"]
    },
    {
      id: "c4", name: "수기 행정업무",
      presets: ["수기 행정업무", "종이 대장·유선", "수작업 집계"],
      votes: 5, owner: "p02", due: "12/23",
      action: "전산 자동 알림으로 대체, 종이 대장 폐지",
      actionPresets: ["전산 자동 알림으로 대체, 종이 대장 폐지", "무인 집계·문자 알림으로 전면 전환"]
    },
    {
      id: "c5", name: "형식적 전시",
      presets: ["형식적 전시", "관행적 서가연출", "복도 패널전시"],
      votes: 3, owner: "p05", due: "12/30",
      action: "상시 전시 중단, 반기 기획전으로 통합",
      actionPresets: ["상시 전시 중단, 반기 기획전으로 통합", "복도 패널 철거, 연 2회 기획전만 운영"]
    },
    {
      id: "c6", name: "저참여 강좌",
      presets: ["저참여 강좌", "정원미달 교실", "유사 외부강좌"],
      votes: 2, owner: "p10", due: "12/18",
      action: "1분기 폐강 안내, 지역 문화센터 연계",
      actionPresets: ["1분기 폐강 안내, 지역 문화센터 연계", "정원 미달 강좌 종료, 수강생 사전 안내"]
    }
  ];

  var NOTES = [
    { id: "n01", group: "g1", cluster: "c1", text: "종이 월간소식지" },
    { id: "n02", group: "g2", cluster: "c1", text: "우편 행사전단지" },
    { id: "n03", group: "g3", cluster: "c1", text: "인쇄 신간목록집" },
    { id: "n04", group: "g4", cluster: "c1", text: "계단 벽보게시판" },
    { id: "n05", group: "g1", cluster: "c1", text: "현수막 월별교체" },
    { id: "n06", group: "g2", cluster: "c1", text: "종이 이용안내서" },
    { id: "n07", group: "g3", cluster: "c1", text: "리플릿 분기인쇄" },
    { id: "n08", group: "g4", cluster: "c1", text: "주간 알림판부착" },

    { id: "n09", group: "g1", cluster: "c2", text: "매달 도장쿠폰북" },
    { id: "n10", group: "g2", cluster: "c2", text: "개관기념 떡나눔" },
    { id: "n11", group: "g3", cluster: "c2", text: "봄가을 백일장" },
    { id: "n12", group: "g4", cluster: "c2", text: "연말 다독상시상" },
    { id: "n13", group: "g1", cluster: "c2", text: "매주 퀴즈응모함" },
    { id: "n14", group: "g2", cluster: "c2", text: "명절 윷놀이마당" },
    { id: "n15", group: "g3", cluster: "c2", text: "주말 풍선나눔" },

    { id: "n16", group: "g4", cluster: "c3", text: "주말 DVD 대여" },
    { id: "n17", group: "g1", cluster: "c3", text: "오디오 CD 대출" },
    { id: "n18", group: "g2", cluster: "c3", text: "어학 카세트서고" },
    { id: "n19", group: "g3", cluster: "c3", text: "전자책단말기대여" },
    { id: "n20", group: "g4", cluster: "c3", text: "DVD 관내상영회" },
    { id: "n21", group: "g1", cluster: "c3", text: "잡지 부록추첨" },
    { id: "n22", group: "g2", cluster: "c3", text: "음반 청음코너" },

    { id: "n23", group: "g3", cluster: "c4", text: "유선 연체안내" },
    { id: "n24", group: "g4", cluster: "c4", text: "종이 희망도서장" },
    { id: "n25", group: "g1", cluster: "c4", text: "수기 열람실일지" },
    { id: "n26", group: "g2", cluster: "c4", text: "팩스 상호대차" },
    { id: "n27", group: "g3", cluster: "c4", text: "방문자 수기집계" },
    { id: "n28", group: "g4", cluster: "c4", text: "종이 대출영수증" },

    { id: "n29", group: "g1", cluster: "c5", text: "로비 분기원화전" },
    { id: "n30", group: "g2", cluster: "c5", text: "복도 시화패널" },
    { id: "n31", group: "g3", cluster: "c5", text: "월별 테마서가" },
    { id: "n32", group: "g4", cluster: "c5", text: "사서 손글씨추천" },
    { id: "n33", group: "g1", cluster: "c5", text: "창가 계절장식" },
    { id: "n34", group: "g2", cluster: "c5", text: "신간 표지복사판" },

    { id: "n35", group: "g3", cluster: "c6", text: "평일오전 서예반" },
    { id: "n36", group: "g4", cluster: "c6", text: "성인 시낭송모임" },
    { id: "n37", group: "g1", cluster: "c6", text: "초급 컴퓨터교실" },
    { id: "n38", group: "g2", cluster: "c6", text: "야간 고전읽기" },
    { id: "n39", group: "g3", cluster: "c6", text: "토요 종이접기반" },
    { id: "n40", group: "g4", cluster: "c6", text: "어르신 스마트폰" }
  ];

  var QUICK_NOTES = [
    { text: "월간 도서퀴즈", cluster: "c2" },
    { text: "종이 회원증발급", cluster: "c4" },
    { text: "주간 영화게시판", cluster: "c1" }
  ];

  var DUE_OPTIONS = ["12/18", "12/23", "12/30"];
  var REPORT_DATES = ["12/14(월) 10시", "12/15(화) 10시", "12/16(수) 14시"];
  var MAX_VOTES = 42;
  var MAX_NOTES = 48;
  var MAX_PER_CLUSTER = 10;

  function mulberry32(a) {
    return function () {
      a |= 0;
      a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function shufflePeople(seed) {
    var arr = PEOPLE.slice();
    var rnd = mulberry32(seed || 20261211);
    var i, j, tmp;
    for (i = arr.length - 1; i > 0; i--) {
      j = Math.floor(rnd() * (i + 1));
      tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return {
      g1: arr.slice(0, 4),
      g2: arr.slice(4, 8),
      g3: arr.slice(8, 11),
      g4: arr.slice(11, 14)
    };
  }

  function defaultWall() {
    var votes = {};
    var clusters = CLUSTERS.map(function (c) {
      votes[c.id] = c.votes;
      return { id: c.id, name: c.name };
    });
    return {
      v: 1,
      t: 0,
      notes: clone(NOTES),
      clusters: clusters,
      votes: votes
    };
  }

  function sampleOvertakeWall() {
    var w = defaultWall();
    w.t = Date.now();
    w.votes.c4 = 8;
    return w;
  }

  function totalVotesOf(wall) {
    var sum = 0, k;
    if (!wall || !wall.votes) { return 0; }
    for (k in wall.votes) {
      if (wall.votes.hasOwnProperty(k)) { sum += (Number(wall.votes[k]) || 0); }
    }
    return sum;
  }

  function noteCountByCluster(wall) {
    var counts = {};
    CLUSTERS.forEach(function (c) { counts[c.id] = 0; });
    if (wall && wall.notes) {
      wall.notes.forEach(function (n) {
        if (counts.hasOwnProperty(n.cluster)) { counts[n.cluster]++; }
      });
    }
    return counts;
  }

  function rankClusters(wall) {
    var counts = noteCountByCluster(wall);
    var list = (wall && wall.clusters ? wall.clusters : CLUSTERS).map(function (c, idx) {
      var v = (wall && wall.votes && typeof wall.votes[c.id] === "number") ? wall.votes[c.id] : 0;
      return {
        id: c.id,
        name: c.name,
        votes: v,
        count: counts[c.id] || 0,
        idx: idx
      };
    });
    list.sort(function (a, b) {
      if (b.votes !== a.votes) { return b.votes - a.votes; }
      if (b.count !== a.count) { return b.count - a.count; }
      return a.idx - b.idx;
    });
    return list;
  }

  function buildWallSpec(wall) {
    var ranked = rankClusters(wall);
    var totalV = totalVotesOf(wall);
    var rankMap = {};
    ranked.forEach(function (item, idx) {
      if (idx < 3 && item.votes > 0) { rankMap[item.id] = idx + 1; }
    });
    var top3Names = ranked.slice(0, 3).map(function (r) { return r.name; }).join(" · ");
    var items = [];

    items.push({
      t: "text", x: 24, y: 16, w: 880, h: 40,
      s: "솔빛시립도서관 2026 연말 워크숍 — 그만둘 일 벽 (쪽지 " + wall.notes.length + "장 · " + totalV + "표)",
      f: "Malgun Gothic", z: 20, b: 1, c: "#1C1B18", al: "l", va: "m", name: "wall-title"
    });
    items.push({
      t: "rect", x: 916, y: 18, w: 340, h: 36,
      fill: "#B91C1C", r: 4,
      s: "상위 3: " + top3Names,
      f: "Malgun Gothic", z: 13, b: 1, c: "#FFFFFF", al: "c", va: "m", pad: 4, name: "wall-top3"
    });

    wall.clusters.forEach(function (cl, idx) {
      var col = idx % 3;
      var row = Math.floor(idx / 3);
      var cx = 24 + col * 416;
      var cy = 76 + row * 288;
      var cNotes = wall.notes.filter(function (n) { return n.cluster === cl.id; });
      var v = (wall.votes && wall.votes[cl.id]) ? wall.votes[cl.id] : 0;
      var rk = rankMap[cl.id] || 0;

      items.push({
        t: "rect", x: cx, y: cy, w: 400, h: 276,
        fill: "#FFFFFF", line: rk ? "#B91C1C" : "#CFC8BA", lw: rk ? 2 : 1.5, r: 6,
        name: "frame-" + cl.id
      });
      items.push({
        t: "text", x: cx + 10, y: cy + 6, w: 266, h: 32,
        s: cl.name + " (" + cNotes.length + "장)",
        f: "Malgun Gothic", z: 16, b: 1, c: "#1C1B18", al: "l", va: "m", name: "title-" + cl.id
      });
      items.push({
        t: "rect", x: cx + 286, y: cy + 8, w: 104, h: 28,
        fill: rk ? "#B91C1C" : "#ECE7DC", r: 4,
        s: (rk ? rk + "위 · " : "") + v + "표",
        f: "Malgun Gothic", z: 13, b: 1, c: rk ? "#FFFFFF" : "#1C1B18", al: "c", va: "m", name: "votes-" + cl.id
      });

      var crowded = cNotes.length > 8;
      var nw = 188;
      var nh = crowded ? 36 : 46;
      var gy = crowded ? 4 : 5;
      cNotes.forEach(function (n, ni) {
        var ncol = ni % 2;
        var nrow = Math.floor(ni / 2);
        var nx = cx + 8 + ncol * 196;
        var ny = cy + 48 + nrow * (nh + gy);
        var grp = GROUP_MAP[n.group] || GROUPS[0];
        items.push({
          t: "rect", x: nx, y: ny, w: nw, h: nh,
          fill: grp.bg, line: grp.border, lw: 1.5, r: 4,
          s: n.text, f: "Malgun Gothic", z: 14, b: 1, c: "#1C1B18",
          al: "l", va: "m", pad: 6, name: "note-" + n.id
        });
      });

      var dotShow = Math.min(v, 14);
      var di;
      for (di = 0; di < dotShow; di++) {
        items.push({
          t: "ellipse", x: cx + 12 + di * 16, y: cy + 256, w: 11, h: 11,
          fill: "#B91C1C", name: "dot-" + cl.id + "-" + (di + 1)
        });
      }
    });

    items.push({
      t: "text", x: 24, y: 656, w: 1232, h: 36,
      s: "2026. 12. 11. 솔빛시립도서관 연말 워크숍 · 각 쪽지는 PowerPoint에서 바로 끌어 옮기고 글자를 고칠 수 있습니다.",
      f: "Malgun Gothic", z: 13, c: "#4F4A42", al: "l", va: "m", name: "wall-footer"
    });

    return {
      w: 1280,
      h: 720,
      bg: "#F4F1EA",
      group: false,
      name: "workshop-wall",
      items: items
    };
  }

  function specInBounds(spec) {
    var i, it;
    if (!spec || !spec.items) { return false; }
    for (i = 0; i < spec.items.length; i++) {
      it = spec.items[i];
      if (it.x < 0 || it.y < 0 || (it.x + it.w) > spec.w || (it.y + it.h) > spec.h) {
        return false;
      }
    }
    return true;
  }

  function checkBounds() {
    return document.documentElement.scrollWidth <= 1280 && document.documentElement.scrollHeight <= 720;
  }

  function overlaps(sel) {
    var list = document.querySelectorAll(sel);
    var rects = [], i, j, r, a, b, cnt = 0;
    for (i = 0; i < list.length; i++) {
      r = list[i].getBoundingClientRect();
      if (r.width > 0 && r.height > 0 && window.getComputedStyle(list[i]).visibility !== "hidden") {
        rects.push(r);
      }
    }
    for (i = 0; i < rects.length; i++) {
      a = rects[i];
      for (j = i + 1; j < rects.length; j++) {
        b = rects[j];
        if (a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1) {
          cnt++;
        }
      }
    }
    return cnt;
  }

  function smallTextCount() {
    var all = document.body.querySelectorAll("*");
    var i, el, cs, node, hasTxt, cnt = 0;
    for (i = 0; i < all.length; i++) {
      el = all[i];
      if (/^(SCRIPT|STYLE|NOSCRIPT|SVG|PATH|CIRCLE|RECT|LINE|POLYLINE|OPTION)$/i.test(el.tagName)) { continue; }
      if (el.closest(".is-meta, .ph-dock, .ph-editbar, .ph-picker, .ph-hint")) { continue; }
      if (el.offsetWidth === 0 && el.offsetHeight === 0) { continue; }
      cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) { continue; }
      hasTxt = false;
      for (node = el.firstChild; node; node = node.nextSibling) {
        if (node.nodeType === 3 && /\S/.test(node.nodeValue)) { hasTxt = true; break; }
      }
      if (!hasTxt && (el.tagName === "INPUT" || el.tagName === "SELECT" || el.tagName === "TEXTAREA")) {
        hasTxt = true;
      }
      if (hasTxt && parseFloat(cs.fontSize) < 17.9) { cnt++; }
    }
    return cnt;
  }

  function clippedCount(sel) {
    var list = document.querySelectorAll(sel);
    var i, el, cnt = 0;
    for (i = 0; i < list.length; i++) {
      el = list[i];
      if (el.offsetWidth > 0 && el.offsetHeight > 0 && el.scrollWidth > el.clientWidth + 1) {
        cnt++;
      }
    }
    return cnt;
  }

  function clusterMeta(cid) {
    var i;
    for (i = 0; i < CLUSTERS.length; i++) {
      if (CLUSTERS[i].id === cid) { return CLUSTERS[i]; }
    }
    return CLUSTERS[0];
  }

  function personById(pid) {
    var i;
    for (i = 0; i < PEOPLE.length; i++) {
      if (PEOPLE[i].id === pid) { return PEOPLE[i]; }
    }
    return PEOPLE[0];
  }

  window.W65 = {
    DATA: {
      PEOPLE: PEOPLE,
      GROUPS: GROUPS,
      GROUP_MAP: GROUP_MAP,
      CLUSTERS: CLUSTERS,
      NOTES: NOTES,
      QUICK_NOTES: QUICK_NOTES,
      DUE_OPTIONS: DUE_OPTIONS,
      REPORT_DATES: REPORT_DATES,
      MAX_VOTES: MAX_VOTES,
      MAX_NOTES: MAX_NOTES,
      MAX_PER_CLUSTER: MAX_PER_CLUSTER
    },
    clone: clone,
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    mulberry32: mulberry32,
    shufflePeople: shufflePeople,
    defaultWall: defaultWall,
    sampleOvertakeWall: sampleOvertakeWall,
    totalVotesOf: totalVotesOf,
    noteCountByCluster: noteCountByCluster,
    rankClusters: rankClusters,
    buildWallSpec: buildWallSpec,
    specInBounds: specInBounds,
    checkBounds: checkBounds,
    overlaps: overlaps,
    smallTextCount: smallTextCount,
    clippedCount: clippedCount,
    clusterMeta: clusterMeta,
    personById: personById
  };
}(window, document));
