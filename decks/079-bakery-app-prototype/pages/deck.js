/* Deck 079 Shared Data, State Storage, Phone Layout Engine, and Audit Helpers */
(function () {
  var NS = "d079.";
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

  function fmt(n) {
    var s = String(Math.round(Number(n) || 0));
    return s.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + "원";
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function normSel(sel) {
    return String(sel).replace(/\[([a-zA-Z0-9_-]+)=([^\]"']+)\]/g, function (_, a, v) {
      return "[" + a + '="' + v.replace(/\\:/g, ":") + '"]';
    });
  }

  function tap(sel) {
    var el = document.querySelector(normSel(sel));
    if (!el) { return false; }
    if (typeof el.click === "function") {
      el.click();
    } else {
      el.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    }
    return true;
  }

  function type(sel, val) {
    var el = document.querySelector(normSel(sel));
    if (!el) { return false; }
    el.value = String(val);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("compositionend", { bubbles: true }));
    return true;
  }

  var DATA = {
    stores: {
      short: {
        key: "short",
        name: "밀밭아래",
        badge: "08:30 갓 구움",
        area: "서촌 3길"
      },
      medium: {
        key: "medium",
        name: "느티나무 아침 발효빵집",
        badge: "10:00 2차 출고",
        area: "망원동 14길"
      },
      long: {
        key: "long",
        name: "할머니가 구워주시던 통밀 화덕빵",
        badge: "당일 예약 마감 임박",
        area: "연희로 안길"
      },
      worst: {
        key: "worst",
        name: "아침햇살 천연발효 통밀사워도우 구움과자점",
        badge: "오후 2시 3차 출고 · 1인 3개 제한",
        area: "성북동 언덕길 2층 작업실"
      }
    },
    breads: [
      { id: "p1", name: "소금버터롤", longName: "프랑스산 발효버터와 천일염을 올린 겉바속촉 소금버터롤(3입)", price: 3800, stock: 12, time: "09:00", cat: "식사빵", tag: "인기", hue: "#D98A3C" },
      { id: "p2", name: "통밀 깜빠뉴", longName: "48시간 저온숙성 유기농 통밀 호두 무화과 사워도우 깜빠뉴", price: 7200, stock: 4, time: "10:30", cat: "식사빵", tag: "대표", hue: "#A46233" },
      { id: "p3", name: "밤식빵", longName: "공주 알밤을 통째로 채워 구운 촉촉한 우유 탕종 밤식빵 한 덩이", price: 6500, stock: 2, time: "11:00", cat: "식빵", tag: "마감임박", hue: "#C27D3B" },
      { id: "p4", name: "바질 치아바타", longName: "직접 만든 생바질 페스토와 말린 토마토 올리브 치아바타", price: 4600, stock: 0, time: "13:00", cat: "식사빵", tag: "품절", hue: "#5C7C4A" },
      { id: "p5", name: "레몬 마들렌", longName: "유기농 레몬 껍질과 글라세를 두 번 입힌 촉촉한 레몬 마들렌", price: 3200, stock: 9, time: "10:00", cat: "구움과자", tag: "신메뉴", hue: "#D9A834" },
      { id: "p6", name: "단팥 크림빵", longName: "매일 아침 직접 쑤어 덜 단 국산 통팥과 생크림을 채운 단팥빵", price: 3900, stock: 6, time: "09:30", cat: "단빵", tag: "인기", hue: "#B56A45" }
    ],
    cats: ["전체", "식사빵", "식빵", "구움과자", "단빵"],
    issues: [
      {
        idx: 0,
        bugTag: "name",
        code: "01",
        title: "가게 이름 겹침",
        cases: 52,
        share: "40.6%",
        quote: "\"가게 이름이 12자만 넘어도 영업 배지랑 글자가 겹쳐요.\"",
        who: "오성민 점주 · 22자 상호 운영",
        cause: "원인: 상단 헤더를 한 줄 고정(nowrap)으로 묶어 긴 이름이 배지를 덮습니다."
      },
      {
        idx: 1,
        bugTag: "photo",
        code: "02",
        title: "사진 빠진 자리 붕괴",
        cases: 44,
        share: "34.4%",
        quote: "\"새벽에 급히 올린 빵은 사진이 없는데 빈 회색 칸만 커요.\"",
        who: "박미정 점주 · 밀밭아래",
        cause: "원인: 사진이 없어도 110px 빈 박스를 고정해 첫 화면에 빵이 두 개도 안 들어갑니다."
      },
      {
        idx: 2,
        bugTag: "font",
        code: "03",
        title: "큰 글씨·품절 밀림",
        cases: 32,
        share: "25.0%",
        quote: "\"어르신 손님이 글씨를 키우면 담기 버튼이 가격을 가려요.\"",
        who: "윤태호 팀장 · 서른오븐 협동조합",
        cause: "원인: 가로 1단 고정이라 150%에서 충돌하고, 품절 빵이 맨 위에 그대로 남습니다."
      }
    ],
    states: {
      loading: {
        key: "loading",
        code: "01",
        name: "불러오는 중",
        when: "오전 8시 30분 주문이 몰려 응답이 0.5초 넘게 걸릴 때",
        show: "실제 카드와 같은 자리의 정지 스켈레톤 4줄로 화면 튐을 막습니다.",
        action: "기다림 안내 한 줄만 띄우고, 누를 수 없는 가짜 버튼은 두지 않습니다.",
        dev: "300ms 이상 지연 시 노출, 4K 부하를 주는 그라디언트 이동 효과 금지."
      },
      empty: {
        key: "empty",
        code: "02",
        name: "비었음",
        when: "아침 첫 출고 전이거나 점주가 오늘 메뉴를 아직 올리지 않았을 때",
        show: "빈 화면 대신 오늘 첫 출고 시각과 안내 문구 한 줄을 가운데에 놓습니다.",
        action: "'출고 시간표 보기'를 누르면 1·2·3차 구워지는 시각이 바로 펼쳐집니다.",
        dev: "breads.length === 0 일 때 자동 전환, 9장 문구 c1 과 연동."
      },
      error: {
        key: "error",
        code: "03",
        name: "오류",
        when: "지하철·골목 등에서 일시적으로 통신이 끊어졌을 때",
        show: "장바구니와 기존 주문이 안전함을 먼저 알려 불안을 줄입니다.",
        action: "'다시 불러오기' 버튼을 누르면 그 자리에서 정상 목록으로 복구됩니다.",
        dev: "HTTP 5xx·타임아웃 5초 시 노출, 재시도 시 기존 입력 상태 유지."
      },
      soldout: {
        key: "soldout",
        code: "04",
        name: "전체 품절",
        when: "오후 3시 이전에 당일 예약 물량이 전부 소진됐을 때",
        show: "상단에 '오늘 예약 마감'을 못 박고, 품절 빵은 흐린 점선 카드로 내립니다.",
        action: "'내일 08:30 오픈 알림 받기' 버튼으로 내일 재방문을 바로 잡습니다.",
        dev: "모든 상품 stock === 0 일 때 노출, 알림 토글은 즉시 확정."
      }
    },
    levels: [
      { level: 0, label: "0 견본", storeKey: "short", photo: true, scale: 100, count: 6, longBread: false },
      { level: 1, label: "1 긴이름", storeKey: "medium", photo: true, scale: 100, count: 6, longBread: false },
      { level: 2, label: "2 무사진", storeKey: "long", photo: false, scale: 125, count: 6, longBread: true },
      { level: 3, label: "3 150%", storeKey: "worst", photo: false, scale: 150, count: 6, longBread: true },
      { level: 4, label: "4 최악", storeKey: "worst", photo: false, scale: 150, count: 0, longBread: true }
    ],
    extras: [
      { id: "butter", name: "무염 발효버터 20g", price: 1200 },
      { id: "jam", name: "무화과 잼 미니", price: 1800 }
    ],
    cuts: ["통째로", "두껍게 6조각", "샌드위치용 10조각"],
    pickups: ["11:00", "12:30", "14:00", "16:30"],
    copies: [
      { key: "c1", label: "홈 빈 목록 안내", orig: "오늘 구울 빵을 준비하고 있어요", rec: "오늘 예약할 빵이 아직 올라오지 않았어요" },
      { key: "c2", label: "품절 버튼 문구", orig: "품절", rec: "오늘 마감 · 내일 08:30 오픈" },
      { key: "c3", label: "취소 규정 한 줄", orig: "픽업 1시간 전까지 취소할 수 있어요", rec: "픽업 2시간 전까지 무료 취소돼요" },
      { key: "c4", label: "예약 완료 인사", orig: "예약이 끝났습니다", rec: "예약 접수됨 · 갓 구워 기다릴게요" }
    ],
    approvals: [
      { key: "a1", title: "22자 가게 이름 2줄 줄바꿈 규칙 확정", who: "오성민 점주" },
      { key: "a2", title: "사진 없는 상품 텍스트형 축약 카드 확정", who: "박미정 점주" },
      { key: "a3", title: "큰 글씨 150% 세로 2단 전환 규칙 확정", who: "윤태호 팀장" },
      { key: "a4", title: "상세·주문 흐름과 4종 예외 상태 개발 착수", who: "정하준 리드" }
    ],
    schedule: [
      {
        step: 0, date: "3월 18일 (목)", title: "오늘 · 시안 승인", owner: "강서윤 · 참석자 전원",
        items: ["승인 체크 4건 확정 및 서명", "앱 핵심 문구 4줄 최종 결정", "오늘 고친 .pptm 합의본 공유"],
        gate: "4/4 항목 승인 완료 및 문구 확정"
      },
      {
        step: 1, date: "3월 22일 (월)", title: "토큰·테스트팩 넘김", owner: "강서윤 → 정하준",
        items: ["색·글자 크기(100/125/150%) 디자인 토큰", "불러오는 중·비었음·오류·품절 4종 명세", "22자 상호·33자 상품명 최악 데이터 JSON"],
        gate: "개발 리드 규격서 검토 및 공수 확인"
      },
      {
        step: 2, date: "3월 29일 (월)", title: "1차 구현 · 점주 시험", owner: "정하준 · 윤태호",
        items: ["홈·상품 상세 1차 테스트 빌드", "서른 곳 점주 테스트 계정 일괄 배포", "실제 가게명·사진 없는 메뉴 등록 시험"],
        gate: "서른 곳 실제 가게명 겹침·잘림 0건"
      },
      {
        step: 3, date: "4월 5일 (월)", title: "큰 글씨·오류 검수", owner: "강서윤 · 정하준",
        items: ["150% 시스템 글씨·다크 모드 실기기 점검", "통신 끊김·전체 품절 복구 동선 확인", "점주 피드백 1차 반영 및 최종 마감"],
        gate: "접근성 대비 4.5:1 이상 · 결함 0건"
      },
      {
        step: 4, date: "4월 12일 (월)", title: "서른 곳 동시 출시", owner: "서른오븐 협동조합",
        items: ["앱스토어·플레이스토어 동시 업데이트", "점주용 한 장 안내서 배포", "출시 첫 주 예약 문의·취소율 추적"],
        gate: "깨짐 관련 예약 문의 월 128건 → 10건 이하"
      }
    ]
  };

  function breadSvg(b) {
    var c = b.hue || "#C27D3B";
    if (b.id === "p1") {
      return '<svg width="42" height="42" viewBox="0 0 42 42" aria-hidden="true"><ellipse cx="21" cy="24" rx="15" ry="10" fill="' + c + '"/><path d="M13 21 Q21 15 29 21" stroke="#F7E4C8" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="19" cy="19" r="1.4" fill="#FFF8EE"/><circle cx="24" cy="20" r="1.2" fill="#FFF8EE"/></svg>';
    }
    if (b.id === "p2") {
      return '<svg width="42" height="42" viewBox="0 0 42 42" aria-hidden="true"><circle cx="21" cy="22" r="14" fill="' + c + '"/><path d="M14 17 L28 27 M17 14 L25 20 M16 25 L23 30" stroke="#F3DFC1" stroke-width="2" stroke-linecap="round"/></svg>';
    }
    if (b.id === "p3") {
      return '<svg width="42" height="42" viewBox="0 0 42 42" aria-hidden="true"><path d="M9 20 C9 12 33 12 33 20 L31 33 L11 33 Z" fill="' + c + '"/><rect x="13" y="21" width="16" height="10" rx="2" fill="#F8E7CA"/><circle cx="18" cy="25" r="2.2" fill="#8C5327"/><circle cx="24" cy="27" r="2.2" fill="#8C5327"/></svg>';
    }
    if (b.id === "p4") {
      return '<svg width="42" height="42" viewBox="0 0 42 42" aria-hidden="true"><rect x="7" y="15" width="28" height="14" rx="7" fill="#C9A87C"/><circle cx="16" cy="21" r="2.5" fill="' + c + '"/><circle cx="24" cy="23" r="2.5" fill="' + c + '"/><circle cx="28" cy="19" r="2" fill="#B91C1C"/></svg>';
    }
    if (b.id === "p5") {
      return '<svg width="42" height="42" viewBox="0 0 42 42" aria-hidden="true"><path d="M21 9 C29 13 33 22 29 31 C25 34 17 34 13 31 C9 22 13 13 21 9 Z" fill="' + c + '"/><path d="M21 13 L21 31 M16 17 L18 30 M26 17 L24 30" stroke="#FFF4CC" stroke-width="1.5" stroke-linecap="round"/></svg>';
    }
    return '<svg width="42" height="42" viewBox="0 0 42 42" aria-hidden="true"><circle cx="21" cy="23" r="13" fill="' + c + '"/><circle cx="21" cy="20" r="6" fill="#FDEFD9"/><circle cx="21" cy="20" r="2.4" fill="#6D3225"/></svg>';
  }

  function statusbarHtml() {
    return '<div class="phone-status" data-decor="1"><span>09:41</span><span class="phone-notch"></span><span>5G · 98%</span></div>';
  }

  function sortedBreads(cat, count) {
    var list = DATA.breads.filter(function (b) {
      return !cat || cat === "전체" || b.cat === cat;
    });
    list.sort(function (a, b) {
      var ao = a.stock === 0 ? 1 : 0;
      var bo = b.stock === 0 ? 1 : 0;
      return ao - bo;
    });
    if (typeof count === "number") {
      return list.slice(0, count);
    }
    return list;
  }

  function renderNewHome(container, opts) {
    var o = opts || {};
    var store = DATA.stores[o.storeKey || "short"] || DATA.stores.short;
    var storeName = o.storeName != null && String(o.storeName).trim() !== "" ? String(o.storeName).trim() : store.name;
    var badge = o.badge || store.badge;
    var area = o.area || store.area;
    var photo = o.photo !== false;
    var scale = o.scale || 100;
    var count = typeof o.count === "number" ? o.count : 6;
    var longBread = Boolean(o.longBread);
    var dark = Boolean(o.dark);
    var cat = o.cat || "전체";
    var showCats = o.showCats !== false;
    var showCart = Boolean(o.showCart);
    var cart = o.cart || {};
    var pin = o.pin || "";
    var state = o.state || (count === 0 ? "empty" : "normal");
    if (o.recovered) { state = "normal"; }

    var cls = "app-new" + (dark ? " is-dark" : "") + (scale === 125 ? " fs-125" : scale === 150 ? " fs-150" : "");
    var h = '<div class="' + cls + '">';

    // Header
    h += '<div class="app-header' + (pin === "header" ? " app-pin-on" : "") + '">';
    h += '<div class="app-store-name">' + esc(storeName) + '</div>';
    h += '<div class="app-store-meta">';
    h += '<span class="app-open-pill">' + esc(state === "soldout" ? "오늘 예약 마감" : badge) + '</span>';
    h += '<span class="app-area">' + esc(area) + '</span>';
    h += '</div></div>';

    // Categories
    if (showCats && state === "normal") {
      h += '<div class="app-cats' + (pin === "tabs" ? " app-pin-on" : "") + '">';
      for (var ci = 0; ci < DATA.cats.length; ci++) {
        var cName = DATA.cats[ci];
        h += '<button type="button" class="app-cat' + (cat === cName ? " is-on" : "") + '" data-cat="' + esc(cName) + '">' + esc(cName) + '</button>';
      }
      h += '</div>';
    }

    // Main Area by state
    if (state === "loading") {
      h += '<div class="app-list">';
      h += '<div class="app-sub" style="padding:2px 2px 4px;font-weight:700;">오늘 빵을 불러오는 중입니다</div>';
      for (var si = 0; si < 4; si++) {
        h += '<div class="skel-card"><div class="skel-box"></div><div class="skel-lines"><div class="skel-bar" style="width:72%"></div><div class="skel-bar" style="width:48%"></div><div class="skel-bar" style="width:36%"></div></div></div>';
      }
      h += '</div>';
    } else if (state === "empty") {
      h += '<div class="app-state-box">';
      h += '<svg width="46" height="46" viewBox="0 0 46 46" aria-hidden="true"><rect x="6" y="18" width="34" height="16" rx="5" fill="none" stroke="#C2410C" stroke-width="2.4"/><path d="M13 18 C13 12 33 12 33 18" fill="none" stroke="#C2410C" stroke-width="2.2"/><line x1="12" y1="38" x2="34" y2="38" stroke="#A8A29E" stroke-width="2" stroke-linecap="round"/></svg>';
      h += '<div class="app-state-title">오늘 예약할 빵이 아직 올라오지 않았어요</div>';
      h += '<div class="app-state-desc">오전 8시 30분 첫 출고 뒤 예약이 열립니다.</div>';
      h += '<button type="button" class="app-state-btn" id="phone-sched">' + (o.scheduleOpen ? "출고 시간표 닫기" : "출고 시간표 보기") + '</button>';
      if (o.scheduleOpen) {
        h += '<div class="app-sched-box"><div><strong>1차 08:30</strong> · 소금버터롤 · 단팥 크림빵</div><div><strong>2차 10:30</strong> · 통밀 깜빠뉴 · 밤식빵</div><div><strong>3차 13:00</strong> · 바질 치아바타</div></div>';
      }
      h += '</div>';
    } else if (state === "error") {
      h += '<div class="app-state-box">';
      h += '<svg width="46" height="46" viewBox="0 0 46 46" aria-hidden="true"><circle cx="23" cy="23" r="17" fill="none" stroke="#9F1239" stroke-width="2.4"/><line x1="23" y1="14" x2="23" y2="25" stroke="#9F1239" stroke-width="2.8" stroke-linecap="round"/><circle cx="23" cy="31" r="1.8" fill="#9F1239"/></svg>';
      h += '<div class="app-state-title">잠시 연결이 고르지 않습니다</div>';
      h += '<div class="app-state-desc">장바구니와 주문 내역은 그대로 안전합니다.</div>';
      h += '<button type="button" class="app-state-btn" id="phone-retry">다시 불러오기</button>';
      h += '</div>';
    } else if (state === "soldout") {
      h += '<div class="app-list">';
      h += '<div class="app-card is-compact" style="background:var(--abad-bg);border-color:var(--abad);"><div class="app-card-body"><div class="app-bread-name" style="color:var(--abad);">오늘 준비한 빵이 모두 마감됐어요</div><div class="app-sub">내일 오전 8시 30분 첫 출고 알림을 받아 보세요.</div></div></div>';
      var outList = DATA.breads.slice(0, 3);
      for (var oi = 0; oi < outList.length; oi++) {
        var ob = outList[oi];
        h += '<div class="app-card is-compact is-soldout"><div class="app-card-body"><div class="app-card-top"><div class="app-bread-name">' + esc(ob.name) + '</div><span class="app-tag is-out">품절</span></div><div class="app-card-foot"><span class="app-price">' + fmt(ob.price) + '</span><button type="button" class="app-add-btn" disabled>오늘 마감</button></div></div></div>';
      }
      h += '</div>';
      h += '<div class="app-cartbar"><button type="button" class="app-state-btn" id="phone-alert" style="width:100%;margin:0;">' + (o.alertOn ? "내일 08:30 알림 예약됨" : "내일 08:30 오픈 알림 받기") + '</button></div>';
    } else {
      var list = sortedBreads(cat, count);
      h += '<div class="app-list">';
      for (var i = 0; i < list.length; i++) {
        var b = list[i];
        var out = b.stock === 0;
        var qty = cart[b.id] || 0;
        var cardPin = (pin === "card" && i === 0) ? " app-pin-on" : "";
        h += '<div class="app-card' + (photo ? "" : " is-compact") + (out ? " is-soldout" : "") + cardPin + '" data-bread="' + b.id + '">';
        if (photo) {
          h += '<div class="app-thumb">' + breadSvg(b) + '</div>';
        }
        h += '<div class="app-card-body">';
        h += '<div class="app-card-top"><div class="app-bread-name">' + esc(longBread ? b.longName : b.name) + '</div><span class="app-tag' + (out ? " is-out" : "") + '">' + esc(b.tag) + '</span></div>';
        h += '<div class="app-sub">' + esc(b.time) + ' 출고 · ' + (out ? "오늘 마감" : "남은 수량 " + b.stock + "개") + '</div>';
        h += '<div class="app-card-foot">';
        h += '<span class="app-price">' + fmt(b.price) + '</span>';
        if (out) {
          h += '<button type="button" class="app-add-btn" disabled>오늘 마감</button>';
        } else {
          h += '<button type="button" class="app-add-btn" data-add="' + b.id + '">' + (qty > 0 ? "+ 담기 (" + qty + ")" : "+ 담기") + '</button>';
        }
        h += '</div></div></div>';
      }
      h += '</div>';
    }

    // Cart bar (Slide 3)
    if (showCart && state === "normal") {
      var totalN = 0, totalWon = 0;
      for (var k in cart) {
        if (Object.prototype.hasOwnProperty.call(cart, k) && cart[k] > 0) {
          for (var j = 0; j < DATA.breads.length; j++) {
            if (DATA.breads[j].id === k) {
              totalN += cart[k];
              totalWon += cart[k] * DATA.breads[j].price;
            }
          }
        }
      }
      h += '<div class="app-cartbar' + (pin === "bar" ? " app-pin-on" : "") + '">';
      if (totalN === 0) {
        h += '<div class="app-cart-pill is-empty">빵을 눌러 장바구니에 담아 보세요</div>';
      } else {
        h += '<div class="app-cart-pill"><span>' + totalN + '개 담음</span><span>' + fmt(totalWon) + '</span></div>';
      }
      h += '</div>';
    }

    h += '</div>';
    container.innerHTML = statusbarHtml() + h + '<div class="phone-homebar" data-decor="1"><i></i></div>';
  }

  function renderOldHome(container, opts) {
    var o = opts || {};
    var storeName = o.storeName || DATA.stores.worst.name;
    var photo = o.photo !== false;
    var scale = o.scale || 100;
    var bug = o.bugFocus || "";

    // Legacy app leaves sold-out item (p4) stuck at the very top
    var list = [DATA.breads[3], DATA.breads[0], DATA.breads[1], DATA.breads[2]];
    var cls = "app-old" + (scale >= 150 ? " old-fs-150" : "");
    var h = '<div class="' + cls + '">';

    // Bug 1: single line nowrap collides with absolute badge
    h += '<div class="old-header' + (bug === "name" ? " bug-ring" : "") + '">';
    if (bug === "name") { h += '<span class="bug-tag">01 겹침</span>'; }
    h += '<div class="old-name">' + esc(storeName) + '</div>';
    h += '<span class="old-badge">예약 가능</span>';
    h += '</div>';

    h += '<div class="old-list">';
    for (var i = 0; i < list.length; i++) {
      var b = list[i];
      var isPhotoBug = (bug === "photo" && i < 2);
      var isFontBug = (bug === "font" && i < 2);
      h += '<div class="old-card' + (isPhotoBug ? " bug-ring" : "") + '">';
      if (isPhotoBug && i === 0) { h += '<span class="bug-tag">02 빈 상자</span>'; }
      if (!photo) {
        h += '<div class="old-nophoto">이미지 준비중 (110px)</div>';
      }
      h += '<div class="old-title">' + esc(scale >= 150 ? b.longName : b.name) + (b.stock === 0 ? " [품절]" : "") + '</div>';
      h += '<div class="old-row' + (isFontBug ? " bug-ring" : "") + '">';
      if (isFontBug && i === 0) { h += '<span class="bug-tag">03 겹침</span>'; }
      h += '<span class="old-price">' + fmt(b.price) + '</span>';
      h += '<button type="button" class="old-btn" tabindex="-1">' + (b.stock === 0 ? "품절" : "+ 담기") + '</button>';
      h += '</div></div>';
    }
    h += '</div></div>';

    container.innerHTML = statusbarHtml() + h + '<div class="phone-homebar" data-decor="1"><i></i></div>';
  }

  function phoneOverflowCount() {
    var root = document.querySelector(".app-new");
    if (!root) { return 0; }
    var els = root.querySelectorAll("*");
    var cnt = 0;
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.namespaceURI && el.namespaceURI.indexOf("svg") >= 0) { continue; }
      if (el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1) {
        cnt++;
      }
    }
    return cnt;
  }

  function hasDirectText(el) {
    for (var i = 0; i < el.childNodes.length; i++) {
      var n = el.childNodes[i];
      if (n.nodeType === 3 && n.nodeValue && n.nodeValue.trim().length > 0) {
        return true;
      }
    }
    return false;
  }

  function smallStageTextCount() {
    var slide = document.querySelector(".slide");
    if (!slide) { return 0; }
    var els = slide.querySelectorAll("*");
    var cnt = 0;
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.closest(".phone") || el.closest("[data-decor]") || el.classList.contains("fig-meta") || el.classList.contains("disclaimer")) { continue; }
      if (el.namespaceURI && el.namespaceURI.indexOf("svg") >= 0) { continue; }
      if (el.offsetParent === null) { continue; }
      if (!hasDirectText(el)) { continue; }
      var fs = parseFloat(window.getComputedStyle(el).fontSize) || 0;
      if (fs < 17.9) { cnt++; }
    }
    return cnt;
  }

  function audit() {
    var ox = document.documentElement.scrollWidth > 1280 ? 1 : 0;
    var oy = document.documentElement.scrollHeight > 720 ? 1 : 0;
    var pov = phoneOverflowCount();
    var sm = smallStageTextCount();
    return "ox=" + ox + ";oy=" + oy + ";pov=" + pov + ";sm=" + sm;
  }

  window.D79 = {
    DATA: DATA,
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    fmt: fmt,
    esc: esc,
    tap: tap,
    type: type,
    breadSvg: breadSvg,
    statusbarHtml: statusbarHtml,
    sortedBreads: sortedBreads,
    renderNewHome: renderNewHome,
    renderOldHome: renderOldHome,
    phoneOverflowCount: phoneOverflowCount,
    audit: audit,
    probe: function () { return ""; },
    zero: function () { }
  };
})();
