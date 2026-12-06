/* 덱 094 공통 자료·상태·검증 도우미 (window.D94) */
(function () {
  var NS = "d094.";
  var mem = {};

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

  var DATA = {
    band: {
      name: "오후 네 시",
      concertDate: "2027. 01. 16. (토) 19:00",
      concertVenue: "서교 소극장 홀",
      concertPrice: "68,000원"
    },
    friends: [
      { id: "f1", name: "권세아", role: "출판 에디터", bio: "가사와 뒷얘기가 있는 팀만 듣는 편", quick: ["story", "note"] },
      { id: "f2", name: "박윤호", role: "오늘 생일 주인공", bio: "밤에 이어폰으로 듣는 목소리파", quick: ["voice", "growth"] },
      { id: "f3", name: "신혜림", role: "공간 디자이너", bio: "짧고 웃긴 클립 아니면 바로 스킵", quick: ["laugh", "note"] },
      { id: "f4", name: "정찬호", role: "체육 교사", bio: "공연장은 뛰어야 제맛인 라이브파", quick: ["stage", "laugh"] }
    ],
    weaknesses: [
      { id: "voice", num: "01", label: "목소리", desc: "이어폰 끼고 밤에 들으면 끝나는 음색", tags: "숨소리 · 저음 · 새벽 감성" },
      { id: "story", num: "02", label: "서사", desc: "가사 뒷얘기와 팀 결성 비하인드에 약함", tags: "앨범 속지 · 메모 · 세계관" },
      { id: "laugh", num: "03", label: "웃음", desc: "무대 밖 헛소리, 진지하다 터지는 갭", tags: "2절 웃참 · 막내 몰이 · 비하인드" },
      { id: "growth", num: "04", label: "성장", desc: "30석 지하에서 500석까지 올라온 기록", tags: "연습실 밤샘 · 첫 앙코르" },
      { id: "stage", num: "05", label: "무대", desc: "조명 켜지면 눈빛 바뀌는 라이브 에너지", tags: "기타 솔로 · 드럼 카운트 · 떼창" },
      { id: "note", num: "06", label: "손글씨", desc: "앨범에 직접 접어 넣는 짧은 편지와 메모", tags: "세트리스트 낙서 · 팬 쪽지" }
    ],
    members: [
      {
        id: "m1", num: "01", name: "이해성", pos: "보컬 · 어쿠스틱", shortPos: "보컬",
        color: "#1F3A6D", soft: "#E8EEF8",
        canonical: ["voice", "story"],
        topTags: ["목소리", "서사"],
        weights: { voice: 10, story: 6, laugh: 2, growth: 7, stage: 2, note: 6 },
        copy: "이 사람은 숨 쉬는 소리까지 1절이다.",
        scene: "01:18 '네 시의 정류장' · 반주 멈춘 3초에 숨소리만 남는 구간",
        lyric: "퇴근길 창문에 이마 대면 하루가 반쯤 지워져",
        rx: [
          { tag: "STEP 01 · 1분 입구", title: "어쿠스틱 원테이크 '창밖의 빗소리'(58초)", desc: "반주 빼고 목소리만 남긴 새벽 녹음 클립" },
          { tag: "STEP 02 · 대표곡 4분", title: "미니 2집 타이틀 '네 시의 정류장'(4:12)", desc: "01:18 브리지 숨소리 구간을 이어폰으로" },
          { tag: "STEP 03 · 결정타 떡밥", title: "첫 단독 공연 엔딩 멘트(2:40)", desc: "가사집에 못 실은 마지막 세 줄을 직접 낭독" }
        ]
      },
      {
        id: "m2", num: "02", name: "차유담", pos: "일렉 기타 · 작곡", shortPos: "기타",
        color: "#C43628", soft: "#FCEBE9",
        canonical: ["growth", "stage"],
        topTags: ["성장", "무대"],
        weights: { voice: 5, story: 8, laugh: 2, growth: 9, stage: 9, note: 2 },
        copy: "이 사람은 솔로 8마디에서 눈빛이 바뀐다.",
        scene: "03:42 '불 꺼진 옥상' · 페달 밟고 조명 아래로 두 걸음 나서는 찰나",
        lyric: "연습실 밤 불빛이 결국 제일 큰 무대가 됐어",
        rx: [
          { tag: "STEP 01 · 1분 입구", title: "기타 솔로 직캠 '불 꺼진 옥상'(1:05)", desc: "03:42 페달 밟고 앞줄로 나오는 8마디" },
          { tag: "STEP 02 · 대표곡 4분", title: "정규 1집 5번 '지하 합주실의 봄'(3:54)", desc: "30석 시절 데모와 정규 편곡의 극적 대비" },
          { tag: "STEP 03 · 결정타 떡밥", title: "장비 소개 브이로그(3:10)", desc: "낡은 첫 기타에 붙인 스티커 사연을 담담히 푸는 편" }
        ]
      },
      {
        id: "m3", num: "03", name: "남주원", pos: "베이스 · 막내", shortPos: "베이스",
        color: "#1B6646", soft: "#E6F4ED",
        canonical: ["laugh", "note"],
        topTags: ["웃음", "손글씨"],
        weights: { voice: 6, story: 2, laugh: 10, growth: 7, stage: 2, note: 8 },
        copy: "이 사람은 2절에서 웃는다.",
        scene: "02:14 '겨울의 횡단보도' · 드럼과 눈 마주치고 웃참 실패하는 2초",
        lyric: "진지한 척해도 네가 웃으면 박자를 놓쳐",
        rx: [
          { tag: "STEP 01 · 1분 입구", title: "2절 웃참 실패 모음(52초)", desc: "'겨울의 횡단보도' 02:14 드럼과 눈 마주친 2초" },
          { tag: "STEP 02 · 대표곡 4분", title: "미니 1집 3번 '우산 없는 목요일'(3:48)", desc: "묵직한 베이스 라인이 훅 치고 들어오는 곡" },
          { tag: "STEP 03 · 결정타 떡밥", title: "사인회 포스트잇 모음집(2:15)", desc: "질문마다 손글씨 그림으로 답한 막내 센스" }
        ]
      },
      {
        id: "m4", num: "04", name: "배하린", pos: "키보드 · 작사", shortPos: "키보드",
        color: "#7A2E62", soft: "#F5E9F1",
        canonical: ["story", "note"],
        topTags: ["서사", "손글씨"],
        weights: { voice: 4, story: 9, laugh: 7, growth: 7, stage: 2, note: 9 },
        copy: "이 사람은 앨범 속지에 편지를 접어 넣는다.",
        scene: "04:05 '창가 자리' 인터뷰 · 3년 전 메모장 펼쳐 가사 초안 읽는 장면",
        lyric: "영수증 뒷면에서 그해 가을의 제목을 찾았어",
        rx: [
          { tag: "STEP 01 · 1분 입구", title: "가사 노트 낭독 쇼츠(1:02)", desc: "영수증 뒷면에 적은 첫 문장이 제목이 된 사연" },
          { tag: "STEP 02 · 대표곡 4분", title: "정규 1집 타이틀 '창가 자리'(4:26)", desc: "잔잔한 피아노 전주와 담백한 서사 가사" },
          { tag: "STEP 03 · 결정타 떡밥", title: "앨범 속지 손편지 제작기(2:50)", desc: "초판 500장에 들어간 접이식 편지 초안 공개" }
        ]
      },
      {
        id: "m5", num: "05", name: "고윤재", pos: "드럼 · 리더", shortPos: "드럼",
        color: "#9E4B0A", soft: "#FAF0E4",
        canonical: ["stage", "laugh"],
        topTags: ["무대", "웃음"],
        weights: { voice: 2, story: 8, laugh: 7, growth: 2, stage: 10, note: 7 },
        copy: "이 사람은 스틱 두 개로 공기를 바꾼다.",
        scene: "00:08 '네 시 정각' 오프닝 · 카운트 네 번 만에 500명이 뛰는 순간",
        lyric: "망설이는 발끝에 박자를 얹으면 내일이 가벼워져",
        rx: [
          { tag: "STEP 01 · 1분 입구", title: "페스티벌 오프닝 카운트(48초)", desc: "'네 시 정각' 00:08 스틱 네 번에 터지는 떼창" },
          { tag: "STEP 02 · 대표곡 4분", title: "정규 1집 2번 '네 시 정각'(3:36)", desc: "퇴근길 피로를 단번에 날리는 질주 드럼 트랙" },
          { tag: "STEP 03 · 결정타 떡밥", title: "리더의 세트리스트 메모(2:20)", desc: "매 공연 종이 밑에 적어 두는 팀원 응원 한 줄" }
        ]
      }
    ]
  };

  DATA.pairNotes = {
    "story+voice": "밤에 듣는 음색에 가사 사연까지 얹히면 이해성 첫 소절에서 게임 끝이야.",
    "laugh+voice": "2절마다 웃으면서도 저음 코러스 깔아 주는 막내 남주원이 반전 입구지.",
    "growth+voice": "첫 데모 때 떨리던 보컬이 4년 만에 단단해진 기록, 이해성 라이브로 들어 봐.",
    "stage+voice": "후렴 화음 얹다가 기타 솔로로 판 뒤집는 차유담이 딱 네 취향이야.",
    "note+voice": "가사집 여백에 녹음 일기 적고 그 톤 그대로 부르는 이해성부터 열어.",
    "laugh+story": "제일 애절한 가사 써 놓고 인터뷰에선 엉뚱한 농담 던지는 배하린 매력이 커.",
    "growth+story": "지하 합주실 밤샘 악보가 정규 1집 타이틀이 된 서사, 차유담이 주인공이지.",
    "stage+story": "팀을 4년 묶어 온 리더가 500석 첫 카운트 치는 순간, 고윤재한테 반한다.",
    "note+story": "앨범 속지에 직접 편지 접어 넣은 작사가 배하린, 네 취향 정중앙이야.",
    "growth+laugh": "첫 무대서 말도 못 잇던 막내가 이제 멘트 다 살리는 남주원 성장기 보자.",
    "laugh+stage": "무대 위에선 500명 흔드는 드러머인데 토크만 잡으면 제일 웃긴 고윤재야.",
    "laugh+note": "사인회 포스트잇마다 드립 적어 주는 막내 남주원, 1분이면 정든다.",
    "growth+stage": "30석 구석에서 치던 기타가 이제 스포트라이트 받는 차유담 무대가 압권이야.",
    "growth+note": "3년 치 수첩 낙서가 그대로 정규 앨범 가사가 된 배하린 기록부터 읽자.",
    "note+stage": "공연 직전 세트리스트 종이에 관객용 멘트 적어 붙이는 고윤재가 딱 맞아."
  };

  DATA.objections = [
    {
      id: "o1", num: "01",
      quote: "\"노래가 내 취향이 아니야\"",
      head: "타이틀 말고 수록곡 두 개만 들어. 장르가 달라.",
      p1: "잔잔한 팝 쪽이면 미니 2집 '창밖의 빗소리'(어쿠스틱·보컬 중심)부터 틀어 봐.",
      p2: "신나는 리듬 쪽이면 정규 1집 '네 시 정각'(드럼·일렉 기타 질주 트랙)이 딴 팀 같아.",
      bridge: "우회 입구: 이해성(목소리) 또는 차유담(무대) 카드부터 다시 보기"
    },
    {
      id: "o2", num: "02",
      quote: "\"다섯 명 이름이랑 얼굴을 어떻게 다 외워\"",
      head: "다섯 다 외우지 마. 네 최애 한 명만 알면 돼.",
      p1: "오늘 바인더에 꽂힌 딱 한 사람만 알고 가면, 나머지 넷은 무대 보며 저절로 구분돼.",
      p2: "보컬·기타·베이스·건반·드럼 악기가 전부 달라서 자리만 봐도 30초 만에 헷갈림 끝.",
      bridge: "우회 입구: 바인더에 꽂힌 내 매칭 멤버 한 명만 기억하기"
    },
    {
      id: "o3", num: "03",
      quote: "\"다음 달 공연 갈 시간도 체력도 없어\"",
      head: "토요일 저녁 7시, 90분 공연이야. 9시 전에 끝나.",
      p1: "2027년 1월 16일 토요일 저녁 7시 시작, 8시 30분 종료. 다음 날 출근 부담이 없어.",
      p2: "서교 소극장 홀은 지정석 구역도 있어서 90분 내내 편히 앉아 귀만 열어도 돼.",
      bridge: "우회 입구: 바인더에서 '관심 있음'으로만 먼저 걸어 두기"
    }
  ];

  var W_IDS = ["voice", "story", "laugh", "growth", "stage", "note"];
  var F_IDS = ["f1", "f2", "f3", "f4"];
  var M_IDS = ["m1", "m2", "m3", "m4", "m5"];
  var STATUS_OK = { none: 1, warm: 1, go: 1 };

  function byId(list, id) {
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) { return list[i]; }
    }
    return null;
  }

  function pairKey(picks) {
    if (!picks || picks.length !== 2) { return ""; }
    var a = picks.slice().sort();
    return a[0] + "+" + a[1];
  }

  function match(picks) {
    if (!picks || picks.length !== 2 || picks[0] === picks[1]) { return null; }
    if (W_IDS.indexOf(picks[0]) < 0 || W_IDS.indexOf(picks[1]) < 0) { return null; }
    var best = null, bestScore = -1, scores = {}, ties = 0;
    for (var i = 0; i < DATA.members.length; i++) {
      var m = DATA.members[i];
      var sc = m.weights[picks[0]] + m.weights[picks[1]];
      scores[m.id] = sc;
      if (sc > bestScore) { bestScore = sc; best = m; ties = 0; }
      else if (sc === bestScore) { ties++; }
    }
    return { id: best.id, member: best, score: bestScore, pct: bestScore * 5, scores: scores, ties: ties, key: pairKey(picks) };
  }

  function canonicalPair(mid) {
    var m = byId(DATA.members, mid);
    return m ? m.canonical.slice() : [];
  }

  function freshState() {
    var friends = {};
    for (var i = 0; i < F_IDS.length; i++) {
      friends[F_IDS[i]] = { picks: [], member: "", filed: false, hw: [false, false, false], status: "none" };
    }
    return { v: 1, t: 0, activeFriend: "f1", friends: friends, objections: { o1: false, o2: false, o3: false } };
  }

  function sanitize(raw) {
    var out = freshState();
    if (!raw || typeof raw !== "object") { return out; }
    if (typeof raw.t === "number" && raw.t > 0) { out.t = raw.t; }
    if (F_IDS.indexOf(raw.activeFriend) >= 0) { out.activeFriend = raw.activeFriend; }
    if (raw.friends && typeof raw.friends === "object") {
      for (var i = 0; i < F_IDS.length; i++) {
        var fid = F_IDS[i], src = raw.friends[fid];
        if (!src || typeof src !== "object") { continue; }
        var p = [];
        if (Array.isArray(src.picks)) {
          for (var j = 0; j < src.picks.length && p.length < 2; j++) {
            if (W_IDS.indexOf(src.picks[j]) >= 0 && p.indexOf(src.picks[j]) < 0) { p.push(src.picks[j]); }
          }
        }
        var mid = "";
        if (p.length === 2) { mid = match(p).id; }
        else if (M_IDS.indexOf(src.member) >= 0) { mid = src.member; p = canonicalPair(mid); }
        var hw = [false, false, false];
        if (Array.isArray(src.hw)) {
          hw = [Boolean(src.hw[0]), Boolean(src.hw[1]), Boolean(src.hw[2])];
        }
        var st = STATUS_OK[src.status] ? src.status : "none";
        out.friends[fid] = { picks: p, member: mid, filed: Boolean(src.filed) && Boolean(mid), hw: hw, status: st };
      }
    }
    if (raw.objections && typeof raw.objections === "object") {
      out.objections = { o1: Boolean(raw.objections.o1), o2: Boolean(raw.objections.o2), o3: Boolean(raw.objections.o3) };
    }
    return out;
  }

  function stats(st) {
    var s = st || window.S || freshState();
    var filed = 0, warm = 0, go = 0, hwDone = 0, picked = 0;
    for (var i = 0; i < F_IDS.length; i++) {
      var fr = s.friends[F_IDS[i]];
      if (fr.picks.length === 2) { picked++; }
      if (fr.filed) { filed++; }
      if (fr.status === "warm") { warm++; }
      if (fr.status === "go") { go++; }
      for (var k = 0; k < 3; k++) { if (fr.hw[k]) { hwDone++; } }
    }
    return { picked: picked, filed: filed, warm: warm, go: go, hwDone: hwDone, goalMet: go >= 1 };
  }

  function load() {
    var kVal = (typeof PH !== "undefined" && PH.kept) ? PH.kept("state", null) : null;
    var sVal = shGet("state", null);
    var kt = (kVal && typeof kVal.t === "number") ? kVal.t : -1;
    var st = (sVal && typeof sVal.t === "number") ? sVal.t : -1;
    var chosen = null;
    if (st >= kt && st >= 0) { chosen = sVal; }
    else if (kt >= 0) { chosen = kVal; shSet("state", kVal); }
    window.S = sanitize(chosen);
    return window.S;
  }

  function save(st) {
    var s = st || window.S;
    s.t = Math.max(Date.now(), (s.t || 0) + 1);
    window.S = s;
    if (typeof PH !== "undefined" && PH.keep) { PH.keep("state", s); }
    shSet("state", s);
    return s;
  }

  function zero() {
    shDel("state");
    if (typeof PH !== "undefined" && PH.keep) {
      PH.keep("state", null);
      PH.keep("tab", null);
    }
    window.S = freshState();
    if (typeof D94._onZero === "function") { D94._onZero(); }
    if (typeof window.render === "function") { window.render(); }
    return window.S;
  }

  function refresh(patch) {
    var base = sanitize(patch);
    base.t = Math.max(Date.now(), 1);
    window.S = base;
    shSet("state", base);
    if (typeof D94._onRefresh === "function") { D94._onRefresh(); }
    if (typeof window.render === "function") { window.render(); }
    return window.S;
  }

  function tap(sel) {
    var el = document.querySelector(sel);
    if (!el) { return false; }
    el.click();
    return true;
  }

  function wLabel(id) {
    var w = byId(DATA.weaknesses, id);
    return w ? w.label : "";
  }

  function memberSvg(mid, size) {
    var m = byId(DATA.members, mid);
    if (!m) { return ""; }
    var sz = size || 140;
    var c = m.color, soft = m.soft, ink = "#181A20";
    var body = "";
    if (mid === "m1") {
      body = '<circle cx="80" cy="76" r="54" fill="' + soft + '"/>' +
        '<rect x="64" y="26" width="32" height="54" rx="16" fill="' + c + '" stroke="' + ink + '" stroke-width="3"/>' +
        '<line x1="68" y1="44" x2="92" y2="44" stroke="#FFFFFF" stroke-width="2.5"/>' +
        '<line x1="68" y1="54" x2="92" y2="54" stroke="#FFFFFF" stroke-width="2.5"/>' +
        '<line x1="68" y1="64" x2="92" y2="64" stroke="#FFFFFF" stroke-width="2.5"/>' +
        '<path d="M52 62 C52 94, 108 94, 108 62" fill="none" stroke="' + ink + '" stroke-width="3.5" stroke-linecap="round"/>' +
        '<line x1="80" y1="90" x2="80" y2="122" stroke="' + ink + '" stroke-width="3.5"/>' +
        '<line x1="58" y1="122" x2="102" y2="122" stroke="' + ink + '" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M26 76 Q34 56 42 76 T56 76" fill="none" stroke="' + c + '" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M106 76 Q114 56 122 76 T136 76" fill="none" stroke="' + c + '" stroke-width="3" stroke-linecap="round"/>';
    } else if (mid === "m2") {
      body = '<circle cx="80" cy="76" r="54" fill="' + soft + '"/>' +
        '<path d="M54 114 L96 42 L114 54 L72 126 Z" fill="' + c + '" stroke="' + ink + '" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M96 42 L112 22 L126 30 L114 54 Z" fill="#FFFFFF" stroke="' + ink + '" stroke-width="3" stroke-linejoin="round"/>' +
        '<circle cx="114" cy="30" r="3" fill="' + ink + '"/><circle cx="119" cy="38" r="3" fill="' + ink + '"/>' +
        '<line x1="64" y1="116" x2="104" y2="48" stroke="#FFFFFF" stroke-width="2"/>' +
        '<path d="M32 34 L54 44 L44 54 L64 68 L36 62 L44 50 Z" fill="' + c + '" stroke="' + ink + '" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<path d="M104 94 C122 92, 130 108, 118 122 C108 132, 92 122, 96 108 Z" fill="#FFFFFF" stroke="' + ink + '" stroke-width="3"/>';
    } else if (mid === "m3") {
      body = '<circle cx="80" cy="76" r="54" fill="' + soft + '"/>' +
        '<rect x="34" y="34" width="92" height="84" rx="10" fill="#FFFFFF" stroke="' + ink + '" stroke-width="3"/>' +
        '<line x1="52" y1="34" x2="52" y2="118" stroke="' + c + '" stroke-width="3"/>' +
        '<line x1="70" y1="34" x2="70" y2="118" stroke="' + c + '" stroke-width="3"/>' +
        '<line x1="88" y1="34" x2="88" y2="118" stroke="' + c + '" stroke-width="3"/>' +
        '<line x1="106" y1="34" x2="106" y2="118" stroke="' + c + '" stroke-width="3"/>' +
        '<rect x="42" y="70" width="76" height="16" rx="4" fill="' + c + '" stroke="' + ink + '" stroke-width="2.5"/>' +
        '<circle cx="52" cy="78" r="3" fill="#FFFFFF"/><circle cx="70" cy="78" r="3" fill="#FFFFFF"/>' +
        '<circle cx="88" cy="78" r="3" fill="#FFFFFF"/><circle cx="106" cy="78" r="3" fill="#FFFFFF"/>' +
        '<path d="M98 100 L134 100 L128 130 L92 130 Z" fill="' + soft + '" stroke="' + ink + '" stroke-width="2.5"/>' +
        '<path d="M104 114 Q113 122 122 114" fill="none" stroke="' + c + '" stroke-width="3" stroke-linecap="round"/>';
    } else if (mid === "m4") {
      body = '<circle cx="80" cy="76" r="54" fill="' + soft + '"/>' +
        '<rect x="26" y="42" width="108" height="62" rx="6" fill="#FFFFFF" stroke="' + ink + '" stroke-width="3"/>' +
        '<line x1="44" y1="42" x2="44" y2="104" stroke="' + ink + '" stroke-width="2"/>' +
        '<line x1="62" y1="42" x2="62" y2="104" stroke="' + ink + '" stroke-width="2"/>' +
        '<line x1="80" y1="42" x2="80" y2="104" stroke="' + ink + '" stroke-width="2"/>' +
        '<line x1="98" y1="42" x2="98" y2="104" stroke="' + ink + '" stroke-width="2"/>' +
        '<line x1="116" y1="42" x2="116" y2="104" stroke="' + ink + '" stroke-width="2"/>' +
        '<rect x="38" y="42" width="12" height="36" fill="' + ink + '"/>' +
        '<rect x="56" y="42" width="12" height="36" fill="' + ink + '"/>' +
        '<rect x="92" y="42" width="12" height="36" fill="' + ink + '"/>' +
        '<rect x="110" y="42" width="12" height="36" fill="' + ink + '"/>' +
        '<path d="M54 92 L116 92 L116 128 L54 128 Z" fill="' + c + '" stroke="' + ink + '" stroke-width="2.5"/>' +
        '<polyline points="54,92 85,112 116,92" fill="none" stroke="#FFFFFF" stroke-width="2.5"/>';
    } else {
      body = '<circle cx="80" cy="76" r="54" fill="' + soft + '"/>' +
        '<ellipse cx="80" cy="86" rx="48" ry="22" fill="' + c + '" stroke="' + ink + '" stroke-width="3"/>' +
        '<ellipse cx="80" cy="86" rx="16" ry="7" fill="#FFFFFF" stroke="' + ink + '" stroke-width="2.5"/>' +
        '<line x1="34" y1="30" x2="124" y2="116" stroke="' + ink + '" stroke-width="5" stroke-linecap="round"/>' +
        '<line x1="126" y1="30" x2="36" y2="116" stroke="' + ink + '" stroke-width="5" stroke-linecap="round"/>' +
        '<circle cx="34" cy="30" r="5" fill="' + c + '" stroke="' + ink + '" stroke-width="2"/>' +
        '<circle cx="126" cy="30" r="5" fill="' + c + '" stroke="' + ink + '" stroke-width="2"/>' +
        '<line x1="80" y1="108" x2="80" y2="132" stroke="' + ink + '" stroke-width="4" stroke-linecap="round"/>';
    }
    return '<svg width="' + sz + '" height="' + sz + '" viewBox="0 0 160 152" aria-hidden="true">' + body + '</svg>';
  }

  function checkAll15() {
    var counts = { m1: 0, m2: 0, m3: 0, m4: 0, m5: 0 };
    var pairs = 0, ties = 0;
    for (var i = 0; i < W_IDS.length; i++) {
      for (var j = i + 1; j < W_IDS.length; j++) {
        var r = match([W_IDS[i], W_IDS[j]]);
        pairs++;
        if (r.ties > 0) { ties++; }
        counts[r.id]++;
      }
    }
    return "pairs=" + pairs + ";ties=" + ties + ";counts=" + M_IDS.map(function (id) { return counts[id]; }).join(",");
  }

  function isKitNode(el) {
    var p = el;
    while (p && p !== document.body) {
      if (p.id && (p.id.indexOf("ph-") === 0 || p.id.indexOf("ih") === 0)) { return true; }
      if (p.className && typeof p.className === "string" && p.className.indexOf("ph-") >= 0 && p.tagName !== "HTML") { return true; }
      p = p.parentElement;
    }
    return false;
  }

  function audit() {
    var ov = (document.documentElement.scrollWidth > 1280 || document.documentElement.scrollHeight > 720) ? 1 : 0;
    var small = 0, clipped = 0;
    var all = document.body.querySelectorAll("*");
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      var tag = el.tagName;
      if (tag === "SCRIPT" || tag === "STYLE" || tag === "SVG" || el.closest("svg")) { continue; }
      if (isKitNode(el)) { continue; }
      if (el.classList.contains("zine-meta") || el.classList.contains("fiction-note")) { continue; }
      if (el.offsetWidth === 0 || el.offsetHeight === 0) { continue; }
      var cs = getComputedStyle(el);
      if (cs.visibility === "hidden" || cs.display === "none") { continue; }
      var hasText = false;
      for (var c = 0; c < el.childNodes.length; c++) {
        if (el.childNodes[c].nodeType === 3 && el.childNodes[c].nodeValue.trim().length > 0) { hasText = true; break; }
      }
      if (hasText && parseFloat(cs.fontSize) < 17.9) { small++; }
      if (el.classList.contains("check-clip")) {
        if (el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 2) { clipped++; }
      }
    }
    return "overflow=" + ov + ";small=" + small + ";clipped=" + clipped;
  }

  window.D94 = {
    DATA: DATA,
    W_IDS: W_IDS,
    F_IDS: F_IDS,
    M_IDS: M_IDS,
    byId: byId,
    wLabel: wLabel,
    pairKey: pairKey,
    match: match,
    canonicalPair: canonicalPair,
    freshState: freshState,
    sanitize: sanitize,
    stats: stats,
    load: load,
    save: save,
    zero: zero,
    refresh: refresh,
    tap: tap,
    memberSvg: memberSvg,
    checkAll15: checkAll15,
    audit: audit,
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    _onZero: null,
    _onRefresh: null,
    probe: function () { return ""; }
  };
})();
