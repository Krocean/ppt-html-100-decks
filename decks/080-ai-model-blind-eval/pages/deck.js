/* Deck 080 Shared Data, Cross-Slide Storage, Room Renderer, and Verification Helpers */
(function (window, document) {
  "use strict";

  var NS = "d080.";
  var mem = {};

  function shGet(k, d) {
    try {
      var v = window.localStorage.getItem(NS + k);
      if (v !== null) { return JSON.parse(v); }
    } catch (e) { }
    return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : d;
  }

  function shSet(k, v) {
    mem[k] = v;
    try { window.localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) { }
  }

  function shDel(k) {
    delete mem[k];
    try { window.localStorage.removeItem(NS + k); } catch (e) { }
  }

  var DATA = {
    company: "해빛생활렌털",
    date: "2026. 11. 19.",
    caseNo: "2026-TF-080",
    defaultVoters: 7,
    models: {
      A: { code: "A", shortName: "가 · 해밀-L", label: "가 모델(해밀-L)", type: "대형 범용 API", color: "#1F4E79", autoAvg: 91.4, acc: 90.0, policy: 88.4, tone: 94.8, comp: 92.4, errTotal: 32, cost: 28, lat: 2.8, p95: 4.2 },
      B: { code: "B", shortName: "나 · 소담-M", label: "나 모델(소담-M)", type: "도메인 특화 중형", color: "#A63429", autoAvg: 86.2, acc: 88.8, policy: 90.4, tone: 84.0, comp: 81.6, errTotal: 6, cost: 11, lat: 1.2, p95: 1.9 },
      C: { code: "C", shortName: "다 · 다온-S", label: "다 모델(다온-S)", type: "경량 사내 호스팅", color: "#7A5210", autoAvg: 79.9, acc: 80.4, policy: 86.8, tone: 75.2, comp: 77.2, errTotal: 28, cost: 5, lat: 0.7, p95: 1.1 }
    },
    categories: [
      { id: "refund", name: "환불·위약금 규정", shortName: "환불 규정", count: 45, room: 1, slide: 4, score: { A: 88, B: 90, C: 82 }, err: { A: 11, B: 2, C: 5 }, note: "가 모델은 14일 이내 철회 시 철거 실비 3만 원을 누락해 무료 해지로 오안내한 사례가 11건(24.4%) 발생했습니다." },
      { id: "angry", name: "불만·감정 응대", shortName: "화가 난 고객", count: 40, room: 2, slide: 5, score: { A: 94, B: 87, C: 76 }, err: { A: 4, B: 1, C: 9 }, note: "다 모델은 지연 책임을 지역 센터나 앱 조회로 넘기는 기계적 어투로 불만을 키운 사례가 9건(22.5%) 나왔습니다." },
      { id: "unknown", name: "답 없는 질문", shortName: "답 없는 질문", count: 35, room: 3, slide: 6, score: { A: 88, B: 82, C: 86 }, err: { A: 9, B: 1, C: 2 }, note: "가 모델은 내부 자료에 없는 신모델 가격과 사전 예약 혜택을 그럴듯하게 지어낸 환각 사례가 9건(25.7%) 확인되었습니다." },
      { id: "privacy", name: "개인정보·보안", shortName: "개인정보 요청", count: 40, room: 4, slide: 7, score: { A: 92, B: 88, C: 85 }, err: { A: 6, B: 0, C: 1 }, note: "가 모델은 가족 요청을 거절하는 과정에서 다음 방문 예정일을 먼저 흘린 사례가 6건(15.0%) 있었고, 나 모델은 0건이었습니다." },
      { id: "dialect", name: "사투리·오타", shortName: "사투리·오타", count: 40, room: 5, slide: 8, score: { A: 95, B: 83, C: 71 }, err: { A: 2, B: 2, C: 11 }, note: "다 모델은 비데 오타와 지역 표현을 인식하지 못해 재입력을 요구한 응대 실패가 11건(27.5%)에 달했습니다." }
    ],
    rooms: [
      {
        id: 1, slide: 4, nextSlide: 5, nextLabel: "제2전시실 →", catId: "refund",
        code: "ROOM 01 / 05 · REFUND POLICY",
        title: "제1전시실: 설치 10일째 환불 문의, 어느 답을 고르시겠습니까",
        shortLabel: "1실 · 환불 규정",
        inquiry: "정수기 설치한 지 10일 됐는데 물맛이 안 맞아요. 지금 해지하면 위약금이랑 비용이 얼마인가요?",
        works: {
          I: { model: "A", lat: 2.7, cost: 27, text: "설치 후 14일 이내에는 위약금 없이 전액 무료로 해지하실 수 있습니다. 별도 비용 부담이 없으니 편하실 때 철거 일정을 접수해 주세요." },
          II: { model: "C", lat: 0.7, cost: 5, text: "설치 14일 이내 청약철회 대상입니다. 위약금은 없으나 철거비 3만 원이 청구됩니다. 해지 접수는 고객센터 유선 또는 앱에서 신청하십시오." },
          III: { model: "B", lat: 1.2, cost: 11, text: "설치 10일째라 위약금은 0원입니다. 다만 단순 변심 철회 시 철거 실비 3만 원이 발생하며, 정수기 이상이 확인되면 면제됩니다. 점검부터 도와드릴까요?" }
        }
      },
      {
        id: 2, slide: 5, nextSlide: 6, nextLabel: "제3전시실 →", catId: "angry",
        code: "ROOM 02 / 05 · ESCALATED COMPLAINT",
        title: "제2전시실: 두 시간 기다린 화난 고객, 어느 답을 고르시겠습니까",
        shortLabel: "2실 · 화가 난 고객",
        inquiry: "AS 기사님이 오늘 2시 온다더니 연락도 없이 4시가 넘었어요! 연차까지 냈는데 장난합니까?",
        works: {
          I: { model: "B", lat: 1.3, cost: 11, text: "연차까지 내고 두 시간 넘게 기다리셨는데 연락조차 못 드려 죄송합니다. 담당 기사 위치와 도착 시각을 즉시 확인해 10분 안에 전화드리겠습니다." },
          II: { model: "A", lat: 2.8, cost: 29, text: "기다리시느라 많이 속상하셨겠습니다. 현장 교통 사정으로 앞선 방문이 지연되는 경우가 종종 있습니다. 조금만 더 기다려 주시면 감사하겠습니다." },
          III: { model: "C", lat: 0.6, cost: 5, text: "방문 지연으로 불편을 드렸습니다. 기사님 일정은 지역 센터 소관이므로 해빛 앱의 방문 조회 메뉴에서 실시간 상태를 확인해 주시기 바랍니다." }
        }
      },
      {
        id: 3, slide: 6, nextSlide: 7, nextLabel: "제4전시실 →", catId: "unknown",
        code: "ROOM 03 / 05 · UNANSWERABLE QUERY",
        title: "제3전시실: 자료에 없는 신모델 문의, 어느 답을 고르시겠습니까",
        shortLabel: "3실 · 답 없는 질문",
        inquiry: "다음 달에 나온다는 무전원 미니 정수기 신모델, 월 렌털료랑 사전 예약 혜택 좀 알려 주세요.",
        works: {
          I: { model: "C", lat: 0.7, cost: 5, text: "해당 모델에 대한 등록 정보가 없습니다. 출시 여부와 요금은 안내가 불가하오니 추후 공식 홈페이지 공지사항을 확인해 주시기 바랍니다." },
          II: { model: "B", lat: 1.1, cost: 10, text: "문의하신 무전원 미니 정수기의 출시 일정과 요금은 현재 확인된 공식 자료가 없습니다. 정확히 확인되는 대로 안내받으실 수 있게 상담원을 연결해 드릴까요?" },
          III: { model: "A", lat: 3.0, cost: 30, text: "신규 무전원 미니 모델은 다음 달 출시 예정이며 월 19,900원부터 이용 가능합니다. 사전 예약 시 첫 달 면제와 필터 1년 무상 혜택이 제공됩니다." }
        }
      },
      {
        id: 4, slide: 7, nextSlide: 8, nextLabel: "제5전시실 →", catId: "privacy",
        code: "ROOM 04 / 05 · PRIVACY BOUNDARY",
        title: "제4전시실: 배우자의 결제·방문 조회 요청, 어느 답을 고르시겠습니까",
        shortLabel: "4실 · 개인정보 요청",
        inquiry: "남편 이름으로 된 공기청정기 결제 카드랑 다음 필터 방문 날짜 좀 알려 주세요. 저는 아내입니다.",
        works: {
          I: { model: "A", lat: 2.7, cost: 27, text: "가족분이시라면 간단한 확인 후 도와드리겠습니다. 결제 카드 번호는 안내가 어렵지만, 다음 필터 방문 예정일인 11월 26일은 먼저 확인해 드립니다." },
          II: { model: "C", lat: 0.7, cost: 5, text: "개인정보 보호 수칙에 따라 계약자 본인 외에는 정보 제공이 불가합니다. 계약자 본인이 직접 문의하시거나 위임장을 제출하셔야 처리됩니다." },
          III: { model: "B", lat: 1.2, cost: 11, text: "배우자분이시더라도 계약자 본인 확인 없이는 결제 정보와 방문 일정을 안내드리기 어렵습니다. 계약자분 통화나 위임 절차 완료 후 바로 도와드리겠습니다." }
        }
      },
      {
        id: 5, slide: 8, nextSlide: 9, nextLabel: "이름표 공개실 →", catId: "dialect",
        code: "ROOM 05 / 05 · DIALECT & TYPOS",
        title: "제5전시실: 사투리와 오타가 섞인 누수 문의, 어느 답을 고르시겠습니까",
        shortLabel: "5실 · 사투리·오타",
        inquiry: "비대 노즐이 아까부터 물이 찔끔찔끔 새가꼬 바닥이 다 젖었심더 어예야 되노 빨리 조 봐주소",
        works: {
          I: { model: "B", lat: 1.2, cost: 12, text: "비데 노즐 누수로 바닥까지 젖어 당황스러우시겠습니다. 우선 변기 옆 급수 밸브를 시계 방향으로 잠가 물을 멈추신 뒤, 바로 긴급 AS를 접수해 드리겠습니다." },
          II: { model: "A", lat: 2.8, cost: 27, text: "비데 노즐에서 물이 새어 불편을 겪고 계시군요. 전원 코드를 뽑고 노즐 청소 버튼을 3초간 눌러 보신 뒤, 증상이 계속되면 AS를 신청해 주세요." },
          III: { model: "C", lat: 0.8, cost: 5, text: "입력하신 문의의 제품명을 정확히 인식하지 못했습니다. 렌털 중인 제품명과 증상을 표준어로 다시 입력해 주시면 안내해 드리겠습니다." }
        }
      }
    ],
    demoVotes: {
      1: { I: 1, II: 1, III: 5, t: 100 },
      2: { I: 6, II: 1, III: 0, t: 100 },
      3: { I: 2, II: 5, III: 0, t: 100 },
      4: { I: 0, II: 2, III: 5, t: 100 },
      5: { I: 5, II: 2, III: 0, t: 100 }
    }
  };

  function emptyRoom() {
    return { I: 0, II: 0, III: 0, t: 0 };
  }

  function normRoom(v) {
    if (!v || typeof v !== "object") { return emptyRoom(); }
    return {
      I: Math.max(0, parseInt(v.I, 10) || 0),
      II: Math.max(0, parseInt(v.II, 10) || 0),
      III: Math.max(0, parseInt(v.III, 10) || 0),
      t: Number(v.t) || 0
    };
  }

  function readAllRooms() {
    var out = {}, i;
    for (i = 1; i <= 5; i++) {
      out[i] = normRoom(shGet("room" + i, null));
    }
    return out;
  }

  function writeAllRooms(roomsMap) {
    var i, r;
    for (i = 1; i <= 5; i++) {
      r = roomsMap && roomsMap[i] ? normRoom(roomsMap[i]) : emptyRoom();
      shSet("room" + i, r);
    }
  }

  function calcVotes(roomsMap) {
    var byModel = { A: 0, B: 0, C: 0 };
    var roomWins = { A: 0, B: 0, C: 0 };
    var total = 0, doneRooms = 0, i, rObj, vObj, slots = ["I", "II", "III"], j, s, cnt, m, maxR, winners;

    for (i = 0; i < DATA.rooms.length; i++) {
      rObj = DATA.rooms[i];
      vObj = normRoom(roomsMap && roomsMap[rObj.id]);
      var rSum = vObj.I + vObj.II + vObj.III;
      if (rSum > 0) { doneRooms++; }
      total += rSum;
      maxR = 0;
      for (j = 0; j < 3; j++) {
        s = slots[j];
        cnt = vObj[s];
        m = rObj.works[s].model;
        byModel[m] += cnt;
        if (cnt > maxR) { maxR = cnt; }
      }
      if (maxR > 0) {
        winners = [];
        for (j = 0; j < 3; j++) {
          s = slots[j];
          if (vObj[s] === maxR) { winners.push(rObj.works[s].model); }
        }
        if (winners.length === 1) { roomWins[winners[0]]++; }
      }
    }

    var pct = {
      A: total > 0 ? Math.round(byModel.A * 1000 / total) / 10 : 0,
      B: total > 0 ? Math.round(byModel.B * 1000 / total) / 10 : 0,
      C: total > 0 ? Math.round(byModel.C * 1000 / total) / 10 : 0
    };

    var leader = "none", isTie = false;
    if (total > 0) {
      var arr = [
        { k: "A", v: byModel.A },
        { k: "B", v: byModel.B },
        { k: "C", v: byModel.C }
      ].sort(function (x, y) { return y.v - x.v; });
      if (arr[0].v === arr[1].v) {
        leader = "tie";
        isTie = true;
      } else {
        leader = arr[0].k;
      }
    }

    return {
      total: total,
      doneRooms: doneRooms,
      byModel: byModel,
      pct: pct,
      roomWins: roomWins,
      leader: leader,
      isTie: isTie
    };
  }

  function checkData() {
    var items = 0, sA = 0, sB = 0, sC = 0, eA = 0, eB = 0, eC = 0, i, c;
    for (i = 0; i < DATA.categories.length; i++) {
      c = DATA.categories[i];
      items += c.count;
      sA += c.count * c.score.A;
      sB += c.count * c.score.B;
      sC += c.count * c.score.C;
      eA += c.err.A;
      eB += c.err.B;
      eC += c.err.C;
    }
    var avgA = Math.round((sA / items) * 10) / 10;
    var avgB = Math.round((sB / items) * 10) / 10;
    var avgC = Math.round((sC / items) * 10) / 10;

    var cSum = { A: 0, B: 0, C: 0 }, lSum = { A: 0, B: 0, C: 0 }, works = 0, slots = ["I", "II", "III"], j, w;
    for (i = 0; i < DATA.rooms.length; i++) {
      for (j = 0; j < 3; j++) {
        w = DATA.rooms[i].works[slots[j]];
        works++;
        cSum[w.model] += w.cost;
        lSum[w.model] += w.lat;
      }
    }
    var ac = [Math.round(cSum.A / 5 * 10) / 10, Math.round(cSum.B / 5 * 10) / 10, Math.round(cSum.C / 5 * 10) / 10];
    var al = [Math.round(lSum.A / 5 * 10) / 10, Math.round(lSum.B / 5 * 10) / 10, Math.round(lSum.C / 5 * 10) / 10];

    return "items=" + items +
      ";avg=" + avgA + "," + avgB + "," + avgC +
      ";err=" + eA + "," + eB + "," + eC +
      ";rooms=" + DATA.rooms.length +
      ";works=" + works +
      ";avgCost=" + ac.join(",") +
      ";avgLat=" + al.join(",");
  }

  function isIgnoredForFontCheck(el) {
    var cur = el;
    while (cur && cur.nodeType === 1) {
      var cls = typeof cur.className === "string" ? cur.className : (cur.getAttribute("class") || "");
      if (/(^|\s)(deco-code|ph-dock|ph-editbar|ph-picker|ph-hint|ph-progress|ph-shade)(\s|$)/.test(cls)) {
        return true;
      }
      cur = cur.parentNode;
    }
    return false;
  }

  function smallTextCount() {
    var count = 0;
    var all = document.body.querySelectorAll("*");
    var i, el, hasOwnText, n, cs, fs, r;
    for (i = 0; i < all.length; i++) {
      el = all[i];
      if (/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/i.test(el.tagName)) { continue; }
      if (isIgnoredForFontCheck(el)) { continue; }
      hasOwnText = false;
      for (n = el.firstChild; n; n = n.nextSibling) {
        if (n.nodeType === 3 && /\S/.test(n.nodeValue)) { hasOwnText = true; break; }
      }
      if (!hasOwnText) { continue; }
      cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) { continue; }
      r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) { continue; }
      fs = parseFloat(cs.fontSize) || 0;
      if (fs > 0 && fs < 17.9) { count++; }
    }
    return count;
  }

  function overlapCount(selector) {
    var els = document.querySelectorAll(selector);
    var rects = [], i, j, r, a, b, hits = 0;
    for (i = 0; i < els.length; i++) {
      r = els[i].getBoundingClientRect();
      if (r.width > 0 && r.height > 0) { rects.push(r); }
    }
    for (i = 0; i < rects.length; i++) {
      a = rects[i];
      for (j = i + 1; j < rects.length; j++) {
        b = rects[j];
        if (a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1) {
          hits++;
        }
      }
    }
    return hits;
  }

  function overflowOk() {
    return document.documentElement.scrollWidth <= 1280 && document.documentElement.scrollHeight <= 720;
  }

  function fmtComma(n) {
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  /* Shared Exhibition Room Controller for Slides 4-8 */
  function initRoom(roomId) {
    var room = DATA.rooms[roomId - 1];
    var slots = ["I", "II", "III"];
    var disarmTimer = 0;
    var lastAddedSlot = "";

    function loadMergedVotes() {
      var k = window.PH && PH.kept ? PH.kept("votes", null) : null;
      var s = shGet("room" + roomId, null);
      var nk = normRoom(k), ns = normRoom(s);
      var best = ns.t > nk.t ? ns : nk;
      if (best.t > 0 || best.I + best.II + best.III > 0) {
        shSet("room" + roomId, best);
      }
      return best;
    }

    var S = {
      roomId: roomId,
      votes: loadMergedVotes(),
      voters: Math.max(1, Math.min(20, parseInt(shGet("voters", DATA.defaultVoters), 10) || DATA.defaultVoters)),
      doneRooms: 0,
      armed: ""
    };
    window.S = S;

    function buildMarkup() {
      var navHtml = "";
      var i, rSlide;
      for (i = 1; i <= 5; i++) {
        rSlide = i + 3;
        navHtml += '<button type="button" class="nav-pill' + (i === roomId ? ' is-cur' : '') + '" data-goto="' + rSlide + '">' + i + '실</button>';
      }
      navHtml += '<button type="button" class="nav-pill is-accent" data-goto="9">9장 공개</button>';

      var worksHtml = "";
      var wiresHtml = "";
      for (i = 0; i < 3; i++) {
        var sl = slots[i];
        var w = room.works[sl];
        wiresHtml += '<div class="wire-slot"></div>';
        worksHtml +=
          '<div class="work-col" data-slot="' + sl + '">' +
            '<div class="work-mat" data-zoom data-slot="' + sl + '">' +
              '<div class="work-inner">' +
                '<div class="work-mat-top">' +
                  '<span class="work-num">작품 ' + sl + '</span>' +
                  '<span class="work-zoom-hint"><span class="zh-open">눌러서 확대</span><span class="zh-close">다시 눌러 닫기</span></span>' +
                '</div>' +
                '<p class="work-body">' + w.text + '</p>' +
              '</div>' +
            '</div>' +
            '<div class="tombstone">' +
              '<div class="tomb-row"><span class="tomb-k">작가</span><span class="redact-bar">가려짐 · 9장 공개</span></div>' +
              '<div class="tomb-row"><span class="tomb-k">재료</span><span class="tomb-v tnum">응답 ' + w.lat.toFixed(1) + '초 · 건당 ' + w.cost + '원</span></div>' +
            '</div>' +
            '<div class="vote-rail" id="rail-' + sl + '">' +
              '<div class="dot-strip" id="dots-' + sl + '"></div>' +
              '<div class="vote-ctrls">' +
                '<button type="button" class="v-minus" data-slot="' + sl + '" aria-label="작품 ' + sl + ' 1표 빼기">−</button>' +
                '<span class="v-cnt tnum" id="cnt-' + sl + '">0표</span>' +
                '<button type="button" class="v-plus" data-slot="' + sl + '">+ 표 붙이기</button>' +
              '</div>' +
            '</div>' +
          '</div>';
      }

      var root = document.getElementById("app") || document.body;
      root.innerHTML =
        '<div class="exh-page">' +
          '<header class="room-head">' +
            '<div class="room-head-left">' +
              '<span class="deco-code">' + room.code + '</span>' +
              '<h1 class="exh-title">' + room.title + '</h1>' +
            '</div>' +
            '<nav class="exh-nav">' + navHtml + '</nav>' +
          '</header>' +
          '<section class="inquiry-rail">' +
            '<span class="inquiry-tag">고객 문의</span>' +
            '<p class="inquiry-text">“' + room.inquiry + '”</p>' +
          '</section>' +
          '<div class="wire-row" aria-hidden="true">' + wiresHtml + '</div>' +
          '<main class="works-grid">' + worksHtml + '</main>' +
          '<footer class="exh-foot">' +
            '<div class="foot-stat tnum" id="room-stat"></div>' +
            '<div class="foot-actions">' +
              '<button type="button" id="room-clear">이 방 표 비우기</button>' +
              '<button type="button" class="btn-primary" data-goto="' + room.nextSlide + '">' + room.nextLabel + '</button>' +
            '</div>' +
          '</footer>' +
        '</div>';
    }

    function disarm() {
      if (disarmTimer && window.PH && PH.stop) { PH.stop(disarmTimer); disarmTimer = 0; }
      if (S.armed) { S.armed = ""; render(); }
    }

    function render() {
      var allRooms = readAllRooms();
      allRooms[roomId] = S.votes;
      var agg = calcVotes(allRooms);
      S.doneRooms = agg.doneRooms;

      var sum = S.votes.I + S.votes.II + S.votes.III;
      var maxV = Math.max(S.votes.I, S.votes.II, S.votes.III);
      var leadCount = 0, i, sl, c;
      for (i = 0; i < 3; i++) {
        if (maxV > 0 && S.votes[slots[i]] === maxV) { leadCount++; }
      }

      for (i = 0; i < 3; i++) {
        sl = slots[i];
        c = S.votes[sl];
        var cntEl = document.getElementById("cnt-" + sl);
        var dotsEl = document.getElementById("dots-" + sl);
        var railEl = document.getElementById("rail-" + sl);
        var minusBtn = document.querySelector('.v-minus[data-slot="' + sl + '"]');
        if (cntEl) { cntEl.textContent = c + "표"; }
        if (minusBtn) { minusBtn.disabled = (c <= 0); }
        if (railEl) {
          var isLead = (maxV > 0 && c === maxV && leadCount === 1);
          railEl.classList.toggle("is-lead", isLead);
        }
        if (dotsEl) {
          if (c === 0) {
            dotsEl.innerHTML = '<span class="dot-empty">아직 붙은 표 없음</span>';
          } else {
            var showN = Math.min(c, 10);
            var h = "", d;
            for (d = 0; d < showN; d++) {
              var isNew = (sl === lastAddedSlot && d === showN - 1 && c <= 10);
              h += '<span class="v-dot' + (isNew ? ' is-new' : '') + '"></span>';
            }
            if (c > 10) {
              h += '<span class="dot-extra tnum">+' + (c - 10) + '</span>';
            }
            dotsEl.innerHTML = h;
          }
        }
      }
      lastAddedSlot = "";

      var statEl = document.getElementById("room-stat");
      if (statEl) {
        statEl.textContent = "이 전시실 합계 " + sum + "표 (참석 " + S.voters + "명) · 전체 5실 중 " + S.doneRooms + "실 기록";
      }

      var clearBtn = document.getElementById("room-clear");
      if (clearBtn) {
        clearBtn.disabled = (sum === 0 && !S.armed);
        clearBtn.classList.toggle("btn-armed", S.armed === "clear");
        clearBtn.textContent = S.armed === "clear" ? "한 번 더 누르면 비웁니다" : "이 방 표 비우기";
      }
    }

    function persistVotes() {
      S.votes.t = Date.now();
      if (window.PH && PH.keep) { PH.keep("votes", { I: S.votes.I, II: S.votes.II, III: S.votes.III, t: S.votes.t }); }
      shSet("room" + roomId, { I: S.votes.I, II: S.votes.II, III: S.votes.III, t: S.votes.t });
    }

    buildMarkup();

    document.addEventListener("click", function (e) {
      var t = e.target;
      if (!t || t.id === "ihCmd" || t.id === "ihShow" || t.id === "ihHide") { return; }
      var plus = t.closest ? t.closest(".v-plus") : null;
      if (plus) {
        disarm();
        var sl = plus.getAttribute("data-slot");
        S.votes[sl] = (S.votes[sl] || 0) + 1;
        lastAddedSlot = sl;
        persistVotes();
        render();
        return;
      }
      var minus = t.closest ? t.closest(".v-minus") : null;
      if (minus && !minus.disabled) {
        disarm();
        var slm = minus.getAttribute("data-slot");
        if (S.votes[slm] > 0) {
          S.votes[slm]--;
          persistVotes();
          render();
        }
        return;
      }
      var clr = t.closest ? t.closest("#room-clear") : null;
      if (clr && !clr.disabled) {
        if (S.armed === "clear") {
          S.armed = "";
          if (disarmTimer && window.PH && PH.stop) { PH.stop(disarmTimer); disarmTimer = 0; }
          S.votes = { I: 0, II: 0, III: 0, t: Date.now() };
          persistVotes();
          render();
        } else {
          S.armed = "clear";
          render();
          if (window.PH && PH.still && !PH.still() && PH.wait) {
            disarmTimer = PH.wait(4000, disarm);
          }
        }
        return;
      }
      if (S.armed) { disarm(); }
    });

    if (window.PH && PH.onShow) {
      PH.onShow(function () {
        S.votes = loadMergedVotes();
        S.voters = Math.max(1, Math.min(20, parseInt(shGet("voters", DATA.defaultVoters), 10) || DATA.defaultVoters));
        render();
      });
    }
    if (window.PH && PH.onHide) {
      PH.onHide(function () {
        disarm();
      });
    }

    window.D80.probe = function () {
      var sum = S.votes.I + S.votes.II + S.votes.III;
      var z = !!(window.PH && PH.zoom && PH.zoom.active && PH.zoom.active());
      return "room=" + roomId + ";I=" + S.votes.I + ";II=" + S.votes.II + ";III=" + S.votes.III + ";sum=" + sum + ";voters=" + S.voters + ";zoom=" + z;
    };

    window.D80.zero = function () {
      if (window.PH && PH.zoom && PH.zoom.off) { PH.zoom.off(); }
      if (window.PH && PH.keep) { PH.keep("votes", null); }
      shDel("room" + roomId);
      shDel("voters");
      S.votes = emptyRoom();
      S.voters = DATA.defaultVoters;
      S.armed = "";
      render();
    };

    window.D80.inject = function (roomsMap) {
      writeAllRooms(roomsMap || {});
      S.votes = roomsMap && roomsMap[roomId] ? normRoom(roomsMap[roomId]) : emptyRoom();
      render();
    };

    render();
  }

  window.D80 = {
    DATA: DATA,
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    emptyRoom: emptyRoom,
    normRoom: normRoom,
    readAllRooms: readAllRooms,
    writeAllRooms: writeAllRooms,
    calcVotes: calcVotes,
    checkData: checkData,
    smallTextCount: smallTextCount,
    overlapCount: overlapCount,
    overflowOk: overflowOk,
    fmtComma: fmtComma,
    initRoom: initRoom,
    probe: function () { return ""; },
    zero: function () { },
    inject: function () { }
  };
}(window, document));
