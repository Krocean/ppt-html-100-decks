/* Deck 060 — Shared Data, Spread Calculator, Storage & Probe Helpers */
(function () {
  var NS = "d060.";
  var mem = {};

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

  var DATA = {
    startViews: 12,
    maxViews: 180,
    date1: "2026년 11월 12일 목요일",
    date2: "2026년 11월 13일 금요일",
    avatars: {
      "강도윤": { ch: "도", cls: "m-av-doyun" },
      "박시우": { ch: "시", cls: "m-av-siwoo" },
      "최서연": { ch: "서", cls: "m-av-seoyeon" },
      "이준호": { ch: "준", cls: "m-av-junho" },
      "정하린": { ch: "하", cls: "m-av-harin" },
      "정하린(개인 답장)": { ch: "하", cls: "m-av-harin" }
    },
    forks: [
      {
        idx: 0,
        title: "사진이 올라온 직후",
        time: "오후 8:14",
        prompt: "갈림길 1/4 · 사진이 올라온 직후, 우리 반의 답은?",
        rateLabel: "망설이는 10초마다 +5명씩 증가 · 지어낸 빠르기",
        intro: [
          { type: "date", text: "2026년 11월 12일 목요일" },
          { type: "in", who: "강도윤", time: "오후 8:13", text: "야 아까 체육대회 계주 사진 봐라 ㅋㅋ" },
          { type: "photo", who: "강도윤", time: "오후 8:14", title: "[가려진 사진]", sub: "체육대회 계주 합성 밈 · 정하린 얼굴 합성" },
          { type: "in", who: "박시우", time: "오후 8:14", text: "아 미쳤다 ㅋㅋㅋㅋ 저장함" },
          { type: "in", who: "최서연", time: "오후 8:14", text: "어… 이거 좀 심한 거 아니야?" }
        ],
        choices: [
          {
            id: "1A", num: "①", short: "바로 내려 달라고 말함", tone: "stop", toneKo: "말림", score: 2, burst: 0,
            kind: "out", text: "야 그거 내려, 하린이 보면 진짜 상처받아",
            react: [
              { type: "in", who: "최서연", time: "오후 8:14", text: "맞아 도윤아 지워 줘" },
              { type: "in", who: "강도윤", time: "오후 8:15", text: "아 장난인데… 알겠어 좀 이따 지울게" }
            ]
          },
          {
            id: "1B", num: "②", short: "합성 금지라고 선 그음", tone: "stop", toneKo: "말림", score: 2, burst: 1,
            kind: "out", text: "장난이라도 합성해서 올리는 건 아니지. 지금 지워",
            react: [
              { type: "in", who: "이준호", time: "오후 8:14", text: "진짜 그건 좀 선 넘긴 함" },
              { type: "in", who: "강도윤", time: "오후 8:15", text: "알았어 분위기 왜 이래" }
            ]
          },
          {
            id: "1C", num: "③", short: "읽고 아무 말 안 함", tone: "neutral", toneKo: "침묵", score: 0, burst: 4,
            kind: "sys", text: "(아무 말도 안 하고 읽은 채로 넘긴다)",
            react: [
              { type: "in", who: "박시우", time: "오후 8:15", text: "다들 웃기지 ㅋㅋ 조용하네" },
              { type: "in", who: "이준호", time: "오후 8:15", text: "ㅋㅋ" }
            ]
          },
          {
            id: "1D", num: "④", short: "같이 웃으며 맞장구침", tone: "join", toneKo: "동조", score: -2, burst: 12,
            kind: "out", text: "ㅋㅋㅋ 아 이거 너무 똑같잖아",
            react: [
              { type: "in", who: "박시우", time: "오후 8:15", text: "그치 ㅋㅋㅋ 이거 오늘 레전드다" },
              { type: "in", who: "강도윤", time: "오후 8:15", text: "하나 더 만들어 볼까 ㅋㅋ" }
            ]
          }
        ]
      },
      {
        idx: 1,
        title: "'퍼가도 됨?'",
        time: "오후 8:16",
        prompt: "갈림길 2/4 · 다른 반에 퍼가겠다는 말, 우리 반의 답은?",
        rateLabel: "망설이는 10초마다 +5명씩 증가 · 지어낸 빠르기",
        rateLabelFast: "앞의 동조로 10초마다 +10명씩 증가 · 지어낸 빠르기",
        intro: [
          { type: "in", who: "박시우", time: "오후 8:16", text: "야 이거 5반 애들 있는 방에도 퍼가도 됨?" },
          { type: "in", who: "이준호", time: "오후 8:16", text: "헐 진짜 보내게?" }
        ],
        choices: [
          {
            id: "2A", num: "①", short: "절대 퍼가지 말라 막음", tone: "stop", toneKo: "말림", score: 2, burst: 0,
            kind: "out", text: "절대 퍼가지 마. 여기서 끝내자",
            react: [
              { type: "in", who: "최서연", time: "오후 8:16", text: "제발 보내지 마 시우야" },
              { type: "in", who: "박시우", time: "오후 8:17", text: "알았어 안 보내면 되잖아" }
            ]
          },
          {
            id: "2B", num: "②", short: "커진다고 경고함", tone: "stop", toneKo: "말림", score: 2, burst: 2,
            kind: "out", text: "다른 반 보내면 진짜 커진다. 시우야 멈춰",
            react: [
              { type: "in", who: "박시우", time: "오후 8:17", text: "에이 뭘 커져… 일단 보류" },
              { type: "in", who: "이준호", time: "오후 8:17", text: "안 보내는 게 나을 듯" }
            ]
          },
          {
            id: "2C", num: "③", short: "알아서 하라고 빠짐", tone: "neutral", toneKo: "침묵", score: 0, burst: 14,
            kind: "out", text: "몰라 알아서 해, 나는 낄 생각 없음",
            react: [
              { type: "in", who: "박시우", time: "오후 8:17", text: "오케이 간다 ㅋㅋ" },
              { type: "sys", text: "사진이 다른 반 단톡방으로 전달되었습니다" }
            ]
          },
          {
            id: "2D", num: "④", short: "다른 반에 보내라 부추김", tone: "join", toneKo: "동조", score: -2, burst: 28,
            kind: "out", text: "5반 애들도 웃기겠다 ㅋㅋ 보내 봐",
            react: [
              { type: "in", who: "박시우", time: "오후 8:17", text: "바로 보냄 ㅋㅋㅋ 5반 난리 났다" },
              { type: "sys", text: "사진이 5반·4반 방으로 퍼졌습니다" }
            ]
          }
        ]
      },
      {
        idx: 2,
        title: "당사자가 들어왔을 때",
        time: "오후 8:19",
        prompt: "갈림길 3/4 · 정하린이 방에 들어왔다, 우리 반의 답은?",
        rateLabel: "망설이는 10초마다 +5명씩 증가 · 지어낸 빠르기",
        intro: [
          { type: "in", who: "정하린", time: "오후 8:19", text: "뭐야… 이거 나야?" },
          { type: "in", who: "정하린", time: "오후 8:19", text: "도윤아 진짜 지워 줘 제발. 다른 애들 다 봤어?" }
        ],
        choices: [
          {
            id: "3A", num: "①", short: "공개로 잘못 짚고 편듦", tone: "stop", toneKo: "말림", score: 2, burst: 0,
            kind: "out", text: "하린아 미안, 우리도 이거 잘못됐다고 말해. 도윤아 지금 지워",
            react: [
              { type: "in", who: "최서연", time: "오후 8:19", text: "나도 아까 말렸어, 하린아 괜찮아?" },
              { type: "in", who: "강도윤", time: "오후 8:20", text: "삭제했어 미안" }
            ]
          },
          {
            id: "3B", num: "②", short: "따로 연락해 증거 챙김", tone: "stop", toneKo: "말림", score: 2, burst: 1,
            kind: "dm", text: "(하린이에게 개인 메시지로) 괜찮아? 캡처 내가 챙겨 둘게",
            react: [
              { type: "in", who: "정하린(개인 답장)", time: "오후 8:20", text: "고마워… 나 지금 손이 떨려서 못 보겠어" }
            ]
          },
          {
            id: "3C", num: "③", short: "방이 조용해지길 기다림", tone: "neutral", toneKo: "침묵", score: 0, burst: 8,
            kind: "sys", text: "(아무 말도 못 쓰고 화면만 보고 있는다)",
            react: [
              { type: "sys", text: "정하린 님이 방을 나갔습니다" },
              { type: "in", who: "최서연", time: "오후 8:20", text: "아 어떡해…" }
            ]
          },
          {
            id: "3D", num: "④", short: "정색한다며 몰아감", tone: "join", toneKo: "동조", score: -2, burst: 16,
            kind: "out", text: "에이 장난인데 뭘 그렇게 정색해",
            react: [
              { type: "in", who: "박시우", time: "오후 8:20", text: "맞아 그냥 웃자고 한 건데" },
              { type: "sys", text: "정하린 님이 방을 나갔습니다" }
            ]
          }
        ]
      },
      {
        idx: 3,
        title: "다음 날 아침",
        time: "오전 7:50",
        prompt: "갈림길 4/4 · 다음 날 등교 전, 우리 반의 마지막 답은?",
        rateLabel: "망설이는 10초마다 +4명씩 증가 · 지어낸 빠르기",
        intro: [
          { type: "date", text: "2026년 11월 13일 금요일" },
          { type: "in", who: "최서연", time: "오전 7:50", text: "야 큰일 났어. 아침에 등교하는데 옆 반 애가 어제 사진 얘기하더라" },
          { type: "in", who: "이준호", time: "오전 7:50", text: "하린이 아직 교실에 안 왔는데 어떡하지" }
        ],
        choices: [
          {
            id: "4A", num: "①", short: "선생님께 먼저 알림", tone: "stop", toneKo: "말림", score: 2, burst: 0,
            kind: "out", text: "담임 선생님께 먼저 말씀드리자. 덮으면 하린이만 더 힘들어",
            react: [
              { type: "in", who: "최서연", time: "오전 7:51", text: "응 나도 같이 갈게. 어제 화면 캡처해 뒀어" }
            ]
          },
          {
            id: "4B", num: "②", short: "하린이와 상담실 가자고 함", tone: "stop", toneKo: "말림", score: 2, burst: 2,
            kind: "out", text: "하린이한테 먼저 안부 묻고 같이 상담실 가자",
            react: [
              { type: "in", who: "최서연", time: "오전 7:51", text: "좋은 생각이야, 내가 먼저 문자 보낼게" }
            ]
          },
          {
            id: "4C", num: "③", short: "덮고 잊히길 기다림", tone: "neutral", toneKo: "침묵", score: 0, burst: 10,
            kind: "out", text: "조용히 있으면 내일쯤 잊히겠지, 말 꺼내지 말자",
            react: [
              { type: "in", who: "이준호", time: "오전 7:51", text: "그럼 아무도 얘기 안 하는 거다…" }
            ]
          },
          {
            id: "4D", num: "④", short: "이미 다 봤다며 넘김", tone: "join", toneKo: "동조", score: -2, burst: 18,
            kind: "out", text: "이미 다 본 건데 뭘, 그냥 웃고 넘기자",
            react: [
              { type: "in", who: "박시우", time: "오전 7:51", text: "그래 어차피 다 지나가 ㅋㅋ" },
              { type: "in", who: "최서연", time: "오전 7:51", text: "진짜 그러지 마…" }
            ]
          }
        ]
      }
    ],
    endings: {
      A: {
        id: "A",
        label: "결말 A",
        title: "우리 반 안에서 멈춘 밤",
        cond: "말림 점수 +4 이상 · 최종 본 사람 40명 이하",
        desc: "반이 빠르게 선을 그어 사진이 옆 반으로 크게 번지지 않았습니다. 하린이는 다음 날 등교해 \"아무도 가만히 있지 않아 줘서 버틸 수 있었다\"고 말했습니다.",
        example: "예: 4초 안팎으로 빠르게 말리며 4번 모두 선을 그었을 때 (총 17초 · 20명)"
      },
      B: {
        id: "B",
        label: "결말 B",
        title: "말리려 했지만 이미 번진 밤",
        cond: "점수 0 이상이면서 본 사람 41~85명, 또는 점수 0~3",
        desc: "잘못됐다는 건 알았지만 망설인 시간과 침묵 사이에 사진이 옆 반으로 퍼졌습니다. 뒤늦게 지웠어도 다른 휴대폰에 남은 캡처는 되돌리지 못했습니다.",
        example: "예: 똑같이 모두 말렸더라도 갈림길마다 20초씩 망설였을 때 (총 80초 · 50명)"
      },
      C: {
        id: "C",
        label: "결말 C",
        title: "'장난'이 학년 전체로 퍼진 아침",
        cond: "점수 0 미만 또는 최종 본 사람 86명 이상",
        desc: "웃음과 전달에 동조했거나 너무 오래 망설인 탓에 1학년 여러 반이 다 알게 됐습니다. 하린이는 등교하지 못했고, 단톡방 기록이 그대로 사안 조사의 근거가 됐습니다.",
        example: "예: 'ㅋㅋㅋ'와 전달에 동조했거나 오래 방치했을 때 (총 40초 · 110명 이상)"
      }
    },
    guide: {
      evidence: [
        { id: "1", title: "날짜 구분선 포함", desc: "어느 날 일어난 일인지 화면 위 날짜 띠가 함께 찍히게 캡처합니다." },
        { id: "2", title: "보낸 사람 이름 포함", desc: "말풍선만 자르지 말고 프로필과 이름이 그대로 보이게 남깁니다." },
        { id: "3", title: "문제 내용과 앞뒤 맥락", desc: "합성 사진 안내 줄과 전후 대화가 끊기지 않게 이어서 저장합니다." },
        { id: "4", title: "원본 그대로 보관", desc: "방을 먼저 나가거나 대화방을 지우지 말고 원본을 둔 채 도움을 청합니다." }
      ],
      myths: [
        { id: "1", q: "\"직접 만든 게 아니라 퍼나르기만 했는데?\"", a: "직접 만들지 않았어도 합성 사진을 다른 방으로 옮기거나 공유하는 행동은 피해를 키우는 유포에 해당할 수 있습니다." },
        { id: "2", q: "\"'ㅋㅋㅋ' 한 번만 쳤는데?\"", a: "괴롭힘을 부추기거나 맞장구를 쳐 분위기를 키우는 행동도 학교폭력 사안에서 동조·가담으로 다루어질 수 있습니다." },
        { id: "3", q: "\"올렸다가 바로 지웠으면 괜찮지 않나?\"", a: "지우기 전 몇 초 사이에 이미 저장·캡처가 일어날 수 있고, 삭제했다고 해서 앞서 일어난 피해가 사라지지 않습니다." },
        { id: "4", q: "\"그냥 장난이라고 말했는데?\"", a: "올린 사람의 의도가 장난이었더라도, 당사자가 수치심이나 고통을 겪었다면 장난으로 면제되지 않습니다." }
      ]
    },
    pledge: {
      p1: [
        "단톡방에 놀리는 사진이 올라오면",
        "다른 방으로 퍼가자는 말이 나오면",
        "장난이라는 말이 분위기를 덮을 때"
      ],
      p2: [
        "웃음 대신 멈추자고 말하고",
        "화면을 그대로 남겨 선생님께 알리고",
        "다시 보내지 않고 대화를 끊고",
        "피해 친구에게 먼저 괜찮냐고 묻고"
      ],
      p3: [
        "혼자 버티게 두지 않겠다.",
        "10초 안에 먼저 손을 들겠다.",
        "구경만 하는 사람으로 남지 않겠다."
      ],
      siblings: [
        { cls: "1학년 2반 (예시)", sec: 26, views: 28, ending: "A", text: "단톡방에 놀리는 사진이 올라오면, 웃음 대신 멈추자고 말하고, 혼자 버티게 두지 않겠다." },
        { cls: "1학년 4반 (예시)", sec: 68, views: 63, ending: "B", text: "다른 방으로 퍼가자는 말이 나오면, 다시 보내지 않고 대화를 끊고, 10초 안에 먼저 손을 들겠다." },
        { cls: "1학년 5반 (예시)", sec: 44, views: 49, ending: "B", text: "장난이라는 말이 분위기를 덮을 때, 화면을 그대로 남겨 선생님께 알리고, 구경만 하는 사람으로 남지 않겠다." }
      ]
    }
  };

  function getChoice(forkIdx, choiceId) {
    var f = DATA.forks[forkIdx];
    if (!f) { return null; }
    for (var i = 0; i < f.choices.length; i++) {
      if (f.choices[i].id === choiceId) { return f.choices[i]; }
    }
    return null;
  }

  function waitGain(forkIdx, sec, prevChoices) {
    var s = Math.max(0, Math.floor(sec || 0));
    if (forkIdx === 0) { return Math.min(20, Math.floor(s / 2)); }
    if (forkIdx === 1) {
      var fast = prevChoices && prevChoices[0] === "1D";
      return fast ? Math.min(30, s) : Math.min(20, Math.floor(s / 2));
    }
    if (forkIdx === 2) { return Math.min(20, Math.floor(s / 2)); }
    if (forkIdx === 3) { return Math.min(16, Math.floor((s * 2) / 5)); }
    return 0;
  }

  function judgeEnding(score, views) {
    if (score >= 4 && views <= 40) { return "A"; }
    if (score >= 0 && views <= 85) { return "B"; }
    return "C";
  }

  function buildRun(choices, secs) {
    var views = DATA.startViews;
    var score = 0;
    var totalSec = 0;
    var steps = [];
    var prev = [];
    for (var i = 0; i < choices.length; i++) {
      var c = getChoice(i, choices[i]);
      if (!c) { break; }
      var s = Math.max(0, Math.floor((secs && secs[i]) || 0));
      var wAdd = waitGain(i, s, prev);
      views = Math.min(DATA.maxViews, views + wAdd + c.burst);
      score += c.score;
      totalSec += s;
      prev.push(c.id);
      steps.push({ fork: i, choiceId: c.id, waitSec: s, waitAdd: wAdd, burstAdd: c.burst, afterViews: views });
    }
    var done = steps.length === 4;
    var ending = done ? judgeEnding(score, views) : "";
    return {
      v: 1,
      t: Date.now(),
      done: done,
      choices: prev.slice(),
      secs: steps.map(function (st) { return st.waitSec; }),
      steps: steps,
      views: views,
      score: score,
      totalSec: totalSec,
      ending: ending
    };
  }

  function checkTitleRule() {
    return [0, 10, 20, 30, 40].map(function (s) {
      return DATA.startViews + waitGain(0, s, []);
    }).join(",");
  }

  function saveRun(run) {
    shSet("run", run);
  }

  function readRun() {
    var r = shGet("run", null);
    if (!r || typeof r !== "object" || !Array.isArray(r.choices)) { return null; }
    if (r.cleared) { return null; }
    return r;
  }

  function clearRun() {
    shDel("run");
  }

  function savePledge(obj) {
    shSet("pledge", obj);
  }

  function readPledge() {
    var p = shGet("pledge", null);
    if (!p || typeof p !== "object") { return null; }
    return p;
  }

  function clearPledge() {
    shDel("pledge");
  }

  function fmtTime(sec) {
    var s = Math.max(0, Math.floor(sec || 0));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return (m < 10 ? "0" : "") + m + ":" + (r < 10 ? "0" : "") + r;
  }

  function tap(sel) {
    var el = typeof sel === "string" ? document.querySelector(sel) : sel;
    if (!el) { return false; }
    el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    return true;
  }

  function countSmallText(minPx, excludeSel) {
    var root = document.getElementById("app") || document.body;
    var all = root.querySelectorAll("*");
    var count = 0;
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el.offsetParent === null && getComputedStyle(el).position !== "fixed") { continue; }
      if (excludeSel && el.closest && el.closest(excludeSel)) { continue; }
      var hasText = false;
      for (var c = 0; c < el.childNodes.length; c++) {
        if (el.childNodes[c].nodeType === 3 && el.childNodes[c].nodeValue.trim().length > 0) {
          hasText = true;
          break;
        }
      }
      if (!hasText) { continue; }
      var fs = parseFloat(getComputedStyle(el).fontSize);
      if (fs < minPx - 0.1) { count++; }
    }
    return count;
  }

  function checkOverlap(selector) {
    var els = document.querySelectorAll(selector);
    var rects = [];
    for (var i = 0; i < els.length; i++) {
      if (els[i].offsetParent === null) { continue; }
      rects.push(els[i].getBoundingClientRect());
    }
    var overlaps = 0;
    for (var a = 0; a < rects.length; a++) {
      for (var b = a + 1; b < rects.length; b++) {
        var r1 = rects[a], r2 = rects[b];
        if (r1.left < r2.right - 1 && r1.right > r2.left + 1 && r1.top < r2.bottom - 1 && r1.bottom > r2.top + 1) {
          overlaps++;
        }
      }
    }
    return overlaps;
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderMsgHtml(msg, anim) {
    var animCls = anim ? " is-anim" : "";
    if (msg.type === "date") {
      return '<div class="m-date-pill">' + esc(msg.text) + "</div>";
    }
    if (msg.type === "sys") {
      return '<div class="m-sys-line' + animCls + '">' + esc(msg.text) + "</div>";
    }
    if (msg.type === "out" || msg.type === "dm") {
      var bCls = msg.type === "dm" ? "m-bubble m-bubble--dm" : "m-bubble m-bubble--out";
      return (
        '<div class="m-msg m-msg--out' + animCls + '">' +
          '<div class="m-msg-col">' +
            '<div class="m-bubble-row">' +
              '<div class="' + bCls + '">' + esc(msg.text) + "</div>" +
              '<span class="m-time m-micro">' + esc(msg.time || "") + "</span>" +
            "</div>" +
          "</div>" +
        "</div>"
      );
    }
    var av = DATA.avatars[msg.who] || { ch: "친", cls: "m-av-junho" };
    var bodyHtml;
    if (msg.type === "photo") {
      bodyHtml =
        '<div class="m-photo-mask">' +
          '<div class="m-photo-head">' +
            '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#191B1F" stroke-width="2.2" aria-hidden="true">' +
              '<rect x="4" y="11" width="16" height="10" rx="2"></rect>' +
              '<path d="M8 11V7a4 4 0 0 1 8 0v4"></path>' +
            "</svg>" +
            "<span>" + esc(msg.title) + "</span>" +
          "</div>" +
          '<div class="m-photo-sub">' + esc(msg.sub) + "</div>" +
        "</div>";
    } else {
      bodyHtml = '<div class="m-bubble m-bubble--in">' + esc(msg.text) + "</div>";
    }
    return (
      '<div class="m-msg' + animCls + '">' +
        '<div class="m-avatar ' + av.cls + '">' + esc(av.ch) + "</div>" +
        '<div class="m-msg-col">' +
          '<div class="m-sender">' + esc(msg.who) + "</div>" +
          '<div class="m-bubble-row">' +
            bodyHtml +
            '<span class="m-time m-micro">' + esc(msg.time || "") + "</span>" +
          "</div>" +
        "</div>" +
      "</div>"
    );
  }

  window.M60 = {
    DATA: DATA,
    calc: {
      getChoice: getChoice,
      waitGain: waitGain,
      judgeEnding: judgeEnding,
      buildRun: buildRun
    },
    checkTitleRule: checkTitleRule,
    store: {
      shGet: shGet,
      shSet: shSet,
      shDel: shDel,
      saveRun: saveRun,
      readRun: readRun,
      clearRun: clearRun,
      savePledge: savePledge,
      readPledge: readPledge,
      clearPledge: clearPledge
    },
    dom: {
      fmtTime: fmtTime,
      tap: tap,
      countSmallText: countSmallText,
      checkOverlap: checkOverlap,
      esc: esc,
      renderMsgHtml: renderMsgHtml
    }
  };
})();
