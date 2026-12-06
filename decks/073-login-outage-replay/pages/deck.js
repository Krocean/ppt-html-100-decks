/* 덱 073 공통 자료 및 순수 함수 */
var DATA = {
  N: 60,
  ROOM: 60,
  LINES: 5,
  DP: [9, 14, 31, 48],
  MARK: { ack: 10, found: 40, fix: 49 },
  LIMIT0: 2000,
  LIMIT1: 4000,
  DBMAX: 500,
  ok: [
    99.6, 99.5, 99.7, 99.6, 99.4, 99.6, 99.5, 81.2, 44, 12.4,
    5.1, 3.2, 3.4, 2.4, 2.9, 3.1, 2.7, 2.6, 3.3, 3.4,
    2.4, 2.9, 3.1, 2.7, 2.6, 3.3, 3.4, 2.4, 2.9, 3.1,
    2.7, 2.6, 3.3, 3.4, 2.4, 2.9, 3.1, 2.7, 2.6, 3.3,
    3.4, 2.4, 2.9, 3.1, 2.7, 2.6, 3.3, 3.4, 2.4, 3,
    38.5, 71.3, 88.6, 96.4, 99.2, 99.5, 99.6, 99.4, 99.6, 99.5,
    99.7
  ],
  lag: [
    0.4, 1.2, 2.3, 3.4, 4.6, 5.5, 6.3, 6.9, 7.4, 7.7,
    7.9, 8.1, 8.2, 8.4, 8.4, 8.6, 8.5, 8.7, 8.8, 8.9,
    9, 9.1, 9, 9.2, 9.1, 9.3, 2.1, 0.6, 0.4, 0.3,
    0.4, 0.3, 0.5, 0.4, 0.3, 0.4, 0.3, 0.5, 0.4, 0.3,
    0.4, 0.3, 0.5, 0.4, 0.3, 0.4, 0.3, 0.5, 0.4, 0.3,
    0.4, 0.3, 0.5, 0.4, 0.3, 0.4, 0.3, 0.5, 0.4, 0.3,
    0.4
  ],
  dbc: [],
  ssc: [],
  att: [],
  Q: [
    {
      m: 9,
      name: "경보",
      q: "02:09, 경보가 울렸습니다. 무엇부터 엽니까",
      opts: [
        "로그인 서비스 로그",
        "경보에 걸린 DB 대시보드",
        "최근 배포 목록",
        "당직 안내서 목차"
      ],
      act: 1,
      did: "경보에 걸린 '계정 DB 복제 현황' 대시보드 열림"
    },
    {
      m: 14,
      name: "첫 판단",
      q: "02:14, 당신이 당직이라면 무엇을 눌렀겠습니까",
      opts: [
        "DB 장애 조치 시작",
        "직전 배포 되돌리기",
        "로그인 서비스 재시작",
        "로그인 서비스 로그 열기"
      ],
      act: 0,
      did: "경보에 걸린 안내서 'DB 장애 조치 절차' 착수"
    },
    {
      m: 31,
      name: "방향 전환",
      q: "02:31, 장애 조치는 끝났고 로그인은 그대로입니다. 다음은 무엇입니까",
      opts: [
        "로그인 서비스 로그 열기",
        "로그인 서비스 재시작",
        "직전 배포 되돌리기",
        "DB 를 원래 구성으로"
      ],
      act: 2,
      did: "login-api 직전 배포(v2.31.4) 되돌리기 시작"
    },
    {
      m: 48,
      name: "복구 조치",
      q: "02:48, 연결 한도 2,000이 꽉 찼습니다. 무엇으로 풉니까",
      opts: [
        "주간 요약 배치 중단",
        "연결 한도 올리기",
        "세션 저장소 재시작",
        "로그인 서비스 재시작"
      ],
      act: 1,
      did: "session-store 연결 한도 2,000 → 4,000 적용"
    }
  ],
  LOG: [
    [10, 9,  "02:09:48", "WARN",  "account-db-r1", "복제 지연 {lag}초 (경고 기준 5초)"],
    [11, 10, "02:10:52", "WARN",  "account-db-r2", "복제 지연 {lag}초"],
    [13, 12, "02:12:50", "WARN",  "account-db-r1", "복제 지연 {lag}초"],
    [14, 13, "02:13:51", "WARN",  "account-db-r2", "복제 지연 {lag}초"],
    [17, 16, "02:16:40", "INFO",  "account-db",    "장애 조치 사전 점검 통과"],
    [19, 19, "02:19:05", "INFO",  "account-db",    "장애 조치 시작: r1 승격"],
    [26, 26, "02:26:11", "INFO",  "account-db",    "장애 조치 완료 (7분 6초)"],
    [27, 27, "02:27:30", "INFO",  "account-db-r2", "복제 지연 {lag}초"],
    [29, 29, "02:29:02", "INFO",  "account-db",    "질의 지연 p95 12ms (정상 범위)"],
    [32, 32, "02:32:10", "INFO",  "deploy",        "login-api v2.31.4 → v2.31.3 되돌리기 시작"],
    [35, 35, "02:35:22", "INFO",  "deploy",        "되돌리기 6/12 완료"],
    [39, 38, "02:38:54", "INFO",  "deploy",        "되돌리기 12/12 완료"],
    [40, 7,  "02:07:13", "ERROR", "login-api",     "세션 생성 실패: session-store 연결 거부"],
    [40, 7,  "02:07:13", "ERROR", "session-store", "max_conn 도달 ({ssc}/{lim})"],
    [40, 39, "02:39:58", "ERROR", "login-api",     "같은 오류 반복 (02:07부터)"],
    [43, 43, "02:43:20", "INFO",  "session-store", "연결 2000 중 1600: digest-batch"],
    [46, 46, "02:46:05", "INFO",  "digest-batch",  "설정 변경 3/11(목): 워커 8 → 64"],
    [49, 49, "02:49:08", "INFO",  "session-store", "max_conn 2000 → 4000 적용"],
    [50, 50, "02:50:02", "INFO",  "login-api",     "세션 생성 재개"],
    [54, 54, "02:54:00", "INFO",  "login-api",     "로그인 성공률 {ok}%"],
    [58, 58, "02:58:31", "INFO",  "digest-batch",  "주간 요약 완료, 연결 반납"]
  ],
  CHAT: [
    [9,  "경보 봇",  "[P1] 로그인 성공률 {ok}% (기준: 90% 미만 2분 지속)"],
    [9,  "경보 봇",  "추정 원인: account-db 복제 지연"],
    [9,  "경보 봇",  "대시보드: 계정 DB 복제 현황 · 안내서: DB 장애 조치 절차"],
    [10, "1차 당직", "확인. 경보에 걸린 DB 대시보드 여는 중."],
    [12, "고객지원", "로그인 불가 문의 9건. 재생 중인 사용자는 문의 없음."],
    [13, "1차 당직", "복제 지연 {lag}초 확인. 경고 기준 5초 초과."],
    [15, "1차 당직", "안내서대로 DB 장애 조치 진행. 사전 점검부터."],
    [19, "1차 당직", "r1 승격 시작. 완료까지 7분 안팎 예상."],
    [22, "고객지원", "문의 누적 41건. 공지 초안 준비."],
    [26, "1차 당직", "장애 조치 완료. 복제 지연 내려감. 로그인은 그대로."],
    [29, "1차 당직", "DB 지표 전부 정상 범위. DB 원인 가설 보류."],
    [32, "1차 당직", "금요일 18:20 배포(v2.31.4) 되돌리기 시작."],
    [33, "1차 당직", "2차 당직 호출."],
    [37, "2차 당직", "합류. 지금까지 본 화면 공유 요청."],
    [39, "배포 봇",  "login-api v2.31.3 되돌리기 12/12 완료."],
    [40, "2차 당직", "login-api 오류 로그: 02:07부터 session-store 연결 거부."],
    [41, "1차 당직", "session-store 대시보드 열림. 연결 {ssc}/{lim}."],
    [43, "2차 당직", "연결 1,600개가 digest-batch. 워커 64개 × 25."],
    [46, "2차 당직", "digest-batch 설정 3/11(목) 변경: 워커 8 → 64."],
    [49, "1차 당직", "연결 한도 2,000 → 4,000 적용. 무중단 설정."],
    [51, "고객지원", "로그인 성공 사례 확인. 문의 유입 감소."],
    [54, "1차 당직", "로그인 성공률 {ok}%. 복구 선언."],
    [58, "2차 당직", "digest-batch 완료. 연결 반납 확인."]
  ],
  OWNERS: [
    ["탁은호", "SRE팀"],
    ["봉채린", "SRE팀"],
    ["어진서", "SRE팀"],
    ["길하람", "인증팀"],
    ["편수아", "인증팀"],
    ["서도윤", "플랫폼팀"],
    ["맹지안", "플랫폼팀"],
    ["국연우", "데이터팀"]
  ],
  DUE: [
    ["3/19(금)", 2],
    ["3/24(수)", 7],
    ["3/31(수)", 14],
    ["4/7(수)", 21],
    ["4/14(수)", 28],
    ["4/30(금)", 44]
  ]
};

(function () {
  var m, fo = [96, 41, 12, 8, 9, 14, 62];
  var head = [400, 629, 857, 1086, 1314, 1543, 1771];
  var tail = [2180, 2390, 2420, 2410, 2400, 2400, 2390, 2390, 2380, 820, 800, 790];
  for (m = 0; m <= DATA.N; m++) {
    DATA.dbc.push(m >= 19 && m <= 25 ? fo[m - 19] : (136 + (m * 5) % 9));
    if (m < 7) {
      DATA.ssc.push(head[m]);
    } else if (m <= 48) {
      DATA.ssc.push(2000);
    } else {
      DATA.ssc.push(tail[m - 49]);
    }
    DATA.att.push(DATA.ok[m] >= 90 ? (236 + (m * 7) % 23) : (298 + (m * 11) % 37));
  }
}());

var IR = {
  hhmm: function (m) {
    var h = 2 + Math.floor(m / 60);
    var mm = m % 60;
    return (h < 10 ? "0" : "") + h + ":" + (mm < 10 ? "0" : "") + mm;
  },
  comma: function (n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  },
  limit: function (m) {
    return m < DATA.MARK.fix ? DATA.LIMIT0 : DATA.LIMIT1;
  },
  marks: function () {
    var start = 0, rec = DATA.N, i;
    for (i = 0; i <= DATA.N; i++) {
      if (DATA.ok[i] < 90) { start = i; break; }
    }
    for (i = start + 1; i <= DATA.N; i++) {
      if (DATA.ok[i] >= 99) { rec = i; break; }
    }
    return {
      start: start,
      alert: start + 2,
      ack: DATA.MARK.ack,
      found: DATA.MARK.found,
      fix: DATA.MARK.fix,
      rec: rec
    };
  },
  tries: function () {
    var mk = IR.marks(), sum = 0, m;
    for (m = mk.start; m < mk.rec; m++) { sum += DATA.att[m]; }
    return sum;
  },
  fails: function () {
    var mk = IR.marks(), sum = 0, m;
    for (m = mk.start; m < mk.rec; m++) {
      sum += Math.round(DATA.att[m] * (100 - DATA.ok[m]) / 100);
    }
    return sum;
  },
  seg: function () {
    var mk = IR.marks();
    return [
      mk.alert - mk.start,
      mk.ack - mk.alert,
      mk.found - mk.ack,
      mk.fix - mk.found,
      mk.rec - mk.fix
    ];
  },
  fill: function (s, m) {
    return String(s)
      .replace(/\{ok\}/g, DATA.ok[m].toFixed(1))
      .replace(/\{lag\}/g, DATA.lag[m].toFixed(1))
      .replace(/\{ssc\}/g, IR.comma(DATA.ssc[m]))
      .replace(/\{lim\}/g, IR.comma(IR.limit(m)));
  },
  level: function (kind, m) {
    var v, r;
    if (kind === "ok") {
      v = DATA.ok[m];
      return v >= 99 ? "good" : (v < 90 ? "bad" : "warn");
    }
    if (kind === "lag") {
      return DATA.lag[m] > 5 ? "warn" : "good";
    }
    if (kind === "dbc") {
      return "good";
    }
    if (kind === "ssc") {
      r = DATA.ssc[m] / IR.limit(m);
      return r >= 1 ? "bad" : (r >= 0.8 ? "warn" : "good");
    }
    return "good";
  },
  tiles: function (t) {
    var a = "ok:" + DATA.ok[t].toFixed(1) + ":" + IR.level("ok", t);
    if (t < DATA.MARK.ack) {
      return [a, "off", "off"];
    }
    var b = "lag:" + DATA.lag[t].toFixed(1) + ":" + IR.level("lag", t);
    var c;
    if (t < DATA.MARK.found) {
      c = "dbc:" + DATA.dbc[t] + ":" + IR.level("dbc", t);
    } else {
      c = "ssc:" + DATA.ssc[t] + "/" + IR.limit(t) + ":" + IR.level("ssc", t);
    }
    return [a, b, c];
  },
  vis: function (list, t) {
    var out = [], i;
    for (i = 0; i < list.length; i++) {
      if (list[i][0] <= t) { out.push(i); }
    }
    if (out.length > DATA.LINES) {
      out = out.slice(out.length - DATA.LINES);
    }
    return out;
  },
  news: function (list, t) {
    var v = IR.vis(list, t), n = 0, i;
    for (i = 0; i < v.length; i++) {
      if (list[v[i]][0] === t) { n++; }
    }
    return n;
  },
  logSrc: function (t) {
    if (t < 10) { return "none"; }
    if (t < 32) { return "account-db"; }
    if (t < 40) { return "deploy"; }
    return "login-api";
  },
  mode: function (t) {
    var mk = IR.marks(), g, last = 0;
    if (t < DATA.DP[0]) { return "pre"; }
    for (g = 0; g < DATA.DP.length; g++) {
      if (t === DATA.DP[g]) { return "ask" + g; }
    }
    if (t >= mk.rec) { return "end"; }
    for (g = 0; g < DATA.DP.length; g++) {
      if (DATA.DP[g] < t) { last = g; }
    }
    return "seen" + last;
  },
  frontier: function (gate) {
    return gate < DATA.DP.length ? DATA.DP[gate] : DATA.N;
  },
  status: function (t) {
    var mk = IR.marks();
    if (t < mk.start) { return "정상"; }
    if (t === mk.start) { return "장애 시작"; }
    if (t < mk.rec) { return "장애 중 · " + (t - mk.start) + "분 경과"; }
    return "복구 · 장애 " + (mk.rec - mk.start) + "분";
  },
  check: function () {
    var mk = IR.marks();
    var low = Math.min.apply(null, DATA.ok);
    var acts = [];
    var i;
    for (i = 0; i < DATA.Q.length; i++) { acts.push(DATA.Q[i].act); }
    return [
      "len=" + [DATA.ok.length, DATA.lag.length, DATA.dbc.length, DATA.ssc.length, DATA.att.length].join(","),
      "marks=" + [mk.start, mk.alert, mk.ack, mk.found, mk.fix, mk.rec].join(","),
      "out=" + (mk.rec - mk.start),
      "tries=" + IR.tries(),
      "fails=" + IR.fails(),
      "low=" + low.toFixed(1),
      "seg=" + IR.seg().join("+"),
      "log=" + DATA.LOG.length,
      "chat=" + DATA.CHAT.length,
      "q=" + DATA.Q.length,
      "act=" + acts.join(",")
    ].join(";");
  },
  tap: function (sel) {
    var el = document.querySelector(sel);
    if (el) { el.click(); }
    return "";
  },
  small: function () {
    var all = document.body.getElementsByTagName("*");
    var cnt = 0, i, el, cs, node, hasTxt, rect;
    for (i = 0; i < all.length; i++) {
      el = all[i];
      if (el.tagName === "SCRIPT" || el.tagName === "STYLE" || el.namespaceURI === "http://www.w3.org/2000/svg") {
        continue;
      }
      if (el.closest && el.closest(".ph-dock, .ph-editbar, .ph-picker, .ph-hint, .ph-pen, .ph-shade, .ph-progress")) {
        continue;
      }
      hasTxt = false;
      for (node = el.firstChild; node; node = node.nextSibling) {
        if (node.nodeType === 3 && /\S/.test(node.nodeValue)) {
          hasTxt = true;
          break;
        }
      }
      if (!hasTxt) { continue; }
      cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) {
        continue;
      }
      rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) { continue; }
      if (parseFloat(cs.fontSize) < 17.99) { cnt++; }
    }
    return cnt;
  }
};
