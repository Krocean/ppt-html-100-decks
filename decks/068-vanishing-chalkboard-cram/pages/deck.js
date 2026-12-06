/* Deck 068: Vanishing Chalkboard Shared Data & Engine */
(function (window, document) {
  "use strict";

  var NS = "d068.";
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

  function mulberry32(a) {
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffledOrder(n, seed) {
    var arr = [], i, j, tmp, rnd = mulberry32(seed);
    for (i = 0; i < n; i++) { arr.push(i); }
    for (i = n - 1; i > 0; i--) {
      j = Math.floor(rnd() * (i + 1));
      tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr;
  }

  function eraseCount(total, stage) {
    if (stage <= 0) { return 0; }
    if (stage === 1) { return Math.round(total * 0.30); }
    if (stage === 2) { return Math.round(total * 0.60); }
    if (stage === 3) { return Math.round(total * 0.85); }
    return total;
  }

  var CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
  function chosung(str) {
    var out = "", i, c, code;
    for (i = 0; i < str.length; i++) {
      c = str.charAt(i);
      code = str.charCodeAt(i);
      if (code >= 0xAC00 && code <= 0xD7A3) {
        out += CHO.charAt(Math.floor((code - 0xAC00) / 588));
      } else if (/[A-Za-z0-9]/.test(c)) {
        out += (i === 0 || !/[A-Za-z0-9]/.test(str.charAt(i - 1))) ? c : "·";
      } else {
        out += c;
      }
    }
    return out;
  }

  var SETS = [
    {
      num: 1, slide: 4, shortName: "통신 7계층",
      title: "OSI 통신 7계층",
      headline: "통신 7계층은 아래 물리에서 위 응용까지 한 줄로 외웁니다",
      mnemonic: "물 · 데 · 네 · 전 · 세 · 표 · 응",
      seed: 6804, layout: "tower",
      items: [
        { id: "s1-1", badge: "L1", term: "물리 계층", key: "비트", glue: "전송, 전기·광 신호" },
        { id: "s1-2", badge: "L2", term: "데이터링크 계층", key: "프레임", glue: "단위, MAC·오류 제어" },
        { id: "s1-3", badge: "L3", term: "네트워크 계층", key: "패킷", glue: "단위, IP·라우팅" },
        { id: "s1-4", badge: "L4", term: "전송 계층", key: "세그먼트", glue: "단위, 포트·TCP/UDP" },
        { id: "s1-5", badge: "L5", term: "세션 계층", key: "대화 제어", glue: "기능, 동기점 설정" },
        { id: "s1-6", badge: "L6", term: "표현 계층", key: "암호화·압축", glue: "처리, 코드 변환" },
        { id: "s1-7", badge: "L7", term: "응용 계층", key: "사용자 접점", glue: "제공, HTTP·SMTP" }
      ]
    },
    {
      num: 2, slide: 5, shortName: "결합도 6단계",
      title: "결합도 6단계",
      headline: "결합도는 약할수록 좋습니다, 자료에서 내용까지 여섯 계단입니다",
      mnemonic: "자 · 스 · 제 · 외 · 공 · 내 (약함 → 강함)",
      seed: 6805, layout: "stairs",
      items: [
        { id: "s2-1", badge: "1", term: "자료 결합도", key: "값(매개변수)", glue: "만 전달(가장 약함)" },
        { id: "s2-2", badge: "2", term: "스탬프 결합도", key: "자료구조", glue: "통째 전달" },
        { id: "s2-3", badge: "3", term: "제어 결합도", key: "제어 신호", glue: "로 흐름 제어" },
        { id: "s2-4", badge: "4", term: "외부 결합도", key: "외부 변수", glue: "·공통 형식 공유" },
        { id: "s2-5", badge: "5", term: "공통 결합도", key: "전역 변수", glue: "함께 참조" },
        { id: "s2-6", badge: "6", term: "내용 결합도", key: "내부 직접 참조", glue: "·수정(가장 강함)" }
      ]
    },
    {
      num: 3, slide: 6, shortName: "응집도 7단계",
      title: "응집도 7단계",
      headline: "응집도는 강할수록 좋습니다, 우연에서 기능까지 일곱 막대입니다",
      mnemonic: "우 · 논 · 시 · 절 · 교 · 순 · 기 (약함 → 강함)",
      seed: 6806, layout: "bars",
      items: [
        { id: "s3-1", badge: "1", term: "우연적", key: "관련 없음", glue: "기능 단순 묶음" },
        { id: "s3-2", badge: "2", term: "논리적", key: "조건 분기", glue: "유사 성격 묶음" },
        { id: "s3-3", badge: "3", term: "시간적", key: "같은 시점", glue: "초기화 동시 실행" },
        { id: "s3-4", badge: "4", term: "절차적", key: "정해진 순서", glue: "순차 흐름 실행" },
        { id: "s3-5", badge: "5", term: "교환적", key: "같은 입출력", glue: "공통 자료 처리" },
        { id: "s3-6", badge: "6", term: "순차적", key: "출력→입력", glue: "앞 결과를 다음 입력" },
        { id: "s3-7", badge: "7", term: "기능적", key: "단일 기능", glue: "하나에 완전 집중" }
      ]
    },
    {
      num: 4, slide: 7, shortName: "생명주기 4모형",
      title: "개발 생명주기 4모형",
      headline: "개발 생명주기 네 모형은 모양과 핵심 짝으로 구분합니다",
      mnemonic: "폭포수 · 프로토타입 · 나선형 · 애자일",
      seed: 6807, layout: "quad",
      items: [
        { id: "s4-1", badge: "모형 1", term: "폭포수 모형", key: "선형 순차", glue: "진행, 복귀 어려움" },
        { id: "s4-2", badge: "모형 2", term: "프로토타입 모형", key: "시제품 선제작", glue: "으로 요구 조기 확인" },
        { id: "s4-3", badge: "모형 3", term: "나선형 모형", key: "위험 분석", glue: "포함 4단계 반복" },
        { id: "s4-4", badge: "모형 4", term: "애자일 모형", key: "짧은 주기 반복", glue: "으로 변화에 빠른 대응" }
      ]
    },
    {
      num: 5, slide: 8, shortName: "테스트 단계·기법",
      title: "테스트 단계와 기법",
      headline: "테스트는 단위에서 인수로 올라가고, 속을 보느냐로 갈립니다",
      mnemonic: "단 · 통 · 시 · 인  /  화이트 · 블랙",
      seed: 6808, layout: "vmodel",
      items: [
        { id: "s5-1", badge: "1단계", term: "단위 테스트", key: "개별 모듈", glue: "하나씩 검증" },
        { id: "s5-2", badge: "2단계", term: "통합 테스트", key: "인터페이스", glue: "모듈 간 연결 검증" },
        { id: "s5-3", badge: "3단계", term: "시스템 테스트", key: "전체 기능·성능", glue: "통합 환경 검증" },
        { id: "s5-4", badge: "4단계", term: "인수 테스트", key: "사용자 요구", glue: "충족 최종 확인" },
        { id: "s5-5", badge: "기법 A", term: "화이트박스", key: "내부 소스코드", glue: "·논리 경로 검증" },
        { id: "s5-6", badge: "기법 B", term: "블랙박스", key: "입출력 명세", glue: "중심 검증(내부 비공개)" }
      ]
    }
  ];

  window.W68 = {
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    mulberry32: mulberry32,
    shuffledOrder: shuffledOrder,
    eraseCount: eraseCount,
    chosung: chosung,
    DATA: { sets: SETS, sampleStalls: {} }
  };
}(window, document));

/* Deck 068: Sets 6-10, Sample Data, & Helpers */
(function (window, document) {
  "use strict";
  var W68 = window.W68;

  var MORE_SETS = [
    {
      num: 6, slide: 9, shortName: "정규화 6단계",
      title: "정규화 6단계",
      headline: "정규화 여섯 단계는 도·부·이·결·다·조로 이어집니다",
      mnemonic: "도 · 부 · 이 · 결 · 다 · 조",
      seed: 6809, layout: "chain",
      items: [
        { id: "s6-1", badge: "도", term: "제1정규형(1NF)", key: "원자값", glue: "으로 도메인 구성" },
        { id: "s6-2", badge: "부", term: "제2정규형(2NF)", key: "부분 함수 종속", glue: "제거" },
        { id: "s6-3", badge: "이", term: "제3정규형(3NF)", key: "이행 함수 종속", glue: "제거" },
        { id: "s6-4", badge: "결", term: "BCNF", key: "결정자가 후보키", glue: "가 되도록 분해" },
        { id: "s6-5", badge: "다", term: "제4정규형(4NF)", key: "다치 종속", glue: "제거" },
        { id: "s6-6", badge: "조", term: "제5정규형(5NF)", key: "조인 종속성", glue: "이용해 분해" }
      ]
    },
    {
      num: 7, slide: 10, shortName: "트랜잭션 ACID",
      title: "트랜잭션 ACID 4성질",
      headline: "트랜잭션의 네 성질은 A·C·I·D 네 글자에서 바로 꺼냅니다",
      mnemonic: "A 원자성 · C 일관성 · I 격리성 · D 영속성",
      seed: 6810, layout: "radial",
      items: [
        { id: "s7-1", badge: "A", term: "원자성", key: "모두 반영·취소", glue: "(All or Nothing)" },
        { id: "s7-2", badge: "C", term: "일관성", key: "무결성 제약", glue: "실행 전후 유지" },
        { id: "s7-3", badge: "I", term: "격리성", key: "동시 간섭 차단", glue: "(독립성 보장)" },
        { id: "s7-4", badge: "D", term: "영속성", key: "영구 반영", glue: "장애 뒤에도 유지" }
      ]
    },
    {
      num: 8, slide: 11, shortName: "프로세스 스케줄링",
      title: "프로세스 스케줄링 6종",
      headline: "스케줄링은 빼앗지 않는 비선점 셋, 빼앗는 선점 셋으로 나눕니다",
      mnemonic: "비선점: FCFS·SJF·HRN  /  선점: RR·SRT·MFQ",
      seed: 6811, layout: "tchart",
      items: [
        { id: "s8-1", badge: "비선점 1", term: "FCFS(FIFO)", key: "도착 순서", glue: "대로 먼저 처리" },
        { id: "s8-2", badge: "비선점 2", term: "SJF", key: "가장 짧은 실행", glue: "시간 작업 우선" },
        { id: "s8-3", badge: "비선점 3", term: "HRN", key: "대기시간 반영", glue: "우선순위(기아 보완)" },
        { id: "s8-4", badge: "선점 1", term: "Round Robin", key: "시간 할당량", glue: "만큼 순환 처리" },
        { id: "s8-5", badge: "선점 2", term: "SRT", key: "남은 실행 시간", glue: "짧은 작업 우선" },
        { id: "s8-6", badge: "선점 3", term: "다단계 피드백 큐", key: "큐 이동·할당량", glue: "단계별 조절" }
      ]
    },
    {
      num: 9, slide: 12, shortName: "UML 다이어그램",
      title: "UML 다이어그램 6종",
      headline: "UML 다이어그램은 뼈대인 구조 셋, 움직임인 행위 셋입니다",
      mnemonic: "구조(정적) 3종  /  행위(동적) 3종",
      seed: 6812, layout: "tree",
      items: [
        { id: "s9-1", badge: "구조 1", term: "클래스 다이어그램", key: "속성·연산·관계", glue: "정적 구조 표현" },
        { id: "s9-2", badge: "구조 2", term: "객체 다이어그램", key: "시점별 인스턴스", glue: "사이 관계 표현" },
        { id: "s9-3", badge: "구조 3", term: "컴포넌트 다이어그램", key: "물리적 구현 단위", glue: "간 의존성 표현" },
        { id: "s9-4", badge: "행위 1", term: "유스케이스 다이어그램", key: "사용자 관점 기능", glue: "요구사항 표현" },
        { id: "s9-5", badge: "행위 2", term: "시퀀스 다이어그램", key: "메시지 시간 순서", glue: "객체 간 흐름 표현" },
        { id: "s9-6", badge: "행위 3", term: "상태 다이어그램", key: "이벤트 상태 변화", glue: "생명주기 표현" }
      ]
    },
    {
      num: 10, slide: 13, shortName: "보안 3요소·공격",
      title: "보안 3요소와 공격",
      headline: "보안 세 요소 기·무·가는 각각 노리는 공격과 짝지어 외웁니다",
      mnemonic: "CIA: 기밀성·무결성·가용성 ↔ 스니핑·SQL 삽입·DDoS",
      seed: 6813, layout: "cia",
      items: [
        { id: "s10-1", badge: "C", term: "기밀성", key: "인가자만 열람", glue: "허용, 비밀 유지" },
        { id: "s10-2", badge: "I", term: "무결성", key: "위·변조 불가", glue: "정확성 유지" },
        { id: "s10-3", badge: "A", term: "가용성", key: "언제든 정상 접근", glue: "중단 방지" },
        { id: "s10-4", badge: "공격 1", term: "스니핑", key: "패킷 엿보기", glue: "— 기밀성 위협" },
        { id: "s10-5", badge: "공격 2", term: "SQL 삽입", key: "악성 쿼리 삽입", glue: "— 무결성·기밀성 위협" },
        { id: "s10-6", badge: "공격 3", term: "DDoS", key: "대량 트래픽 마비", glue: "— 가용성 위협" }
      ]
    }
  ];

  Array.prototype.push.apply(W68.DATA.sets, MORE_SETS);

  W68.DATA.sampleStalls = {
    "s2-2-t": { n: 4, set: 2, slide: 5, word: "스탬프 결합도", cue: "자료구조 통째 전달", kind: "t", sample: true },
    "s6-4-k": { n: 4, set: 6, slide: 9, word: "결정자가 후보키", cue: "BCNF 분해 조건", kind: "k", sample: true },
    "s3-5-t": { n: 3, set: 3, slide: 6, word: "교환적", cue: "같은 입출력 자료 처리", kind: "t", sample: true },
    "s8-3-k": { n: 3, set: 8, slide: 11, word: "대기시간 반영", cue: "HRN 기아 현상 보완", kind: "k", sample: true },
    "s1-5-k": { n: 2, set: 1, slide: 4, word: "대화 제어", cue: "세션 계층 핵심 기능", kind: "k", sample: true },
    "s9-5-k": { n: 2, set: 9, slide: 12, word: "메시지 시간 순서", cue: "시퀀스 다이어그램", kind: "k", sample: true },
    "s10-4-t": { n: 2, set: 10, slide: 13, word: "스니핑", cue: "패킷 엿보기(기밀성 위협)", kind: "t", sample: true }
  };

  W68.getSet = function (num) {
    return W68.DATA.sets[num - 1] || null;
  };

  W68.getSetBlanks = function (setObj) {
    var list = [], i, it;
    for (i = 0; i < setObj.items.length; i++) {
      it = setObj.items[i];
      list.push({ bid: it.id + "-t", kind: "t", word: it.term, cue: it.key + " · " + it.glue, set: setObj.num, slide: setObj.slide });
      list.push({ bid: it.id + "-k", kind: "k", word: it.key, cue: it.term + " — " + it.glue, set: setObj.num, slide: setObj.slide });
    }
    return list;
  };

  W68.makeTenStalls = function () {
    var counts = [4, 3, 3, 2, 2, 2, 2, 2, 2, 1];
    var out = {}, i, s, it;
    for (i = 0; i < 10; i++) {
      s = W68.DATA.sets[i];
      it = s.items[0];
      out[it.id + "-t"] = {
        n: counts[i], set: s.num, slide: s.slide,
        word: it.term, cue: it.key + " · " + it.glue,
        kind: "t", sample: false
      };
    }
    return out;
  };

  W68.esc = function (s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  };

  W68.blankHtml = function (bid, kind, text) {
    return '<button type="button" class="blank" data-bid="' + bid + '" data-kind="' + kind + '">' +
      '<span class="b-txt">' + W68.esc(text) + '</span>' +
      '<span class="b-smear" aria-hidden="true"><span class="b-hint">· · ·</span></span>' +
      '<span class="b-wipe" aria-hidden="true"></span>' +
      '<svg class="b-uline" viewBox="0 0 120 10" preserveAspectRatio="none" aria-hidden="true">' +
      '<path class="u1" d="M2 5 Q 60 2 118 5" pathLength="1"/>' +
      '<path class="u2" d="M116 8 Q 58 6 4 8" pathLength="1"/>' +
      '</svg></button>';
  };

  W68.tap = function (sel) {
    var el = document.querySelector(sel);
    if (!el) { return false; }
    el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    return true;
  };

  W68.sumStalls = function (obj) {
    var total = 0, unique = 0, k;
    if (!obj) { return { total: 0, unique: 0 }; }
    for (k in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, k) && obj[k] && obj[k].n > 0) {
        total += obj[k].n;
        unique += 1;
      }
    }
    return { total: total, unique: unique };
  };

  W68.checkOverflow = function () {
    var de = document.documentElement;
    if (de.scrollWidth > 1280 || de.scrollHeight > 720) { return false; }
    var btns = document.querySelectorAll(".cb-tray button");
    var i, r;
    for (i = 0; i < btns.length; i++) {
      if (btns[i].offsetParent === null) { continue; }
      r = btns[i].getBoundingClientRect();
      if (r.right > 912 || btns[i].scrollWidth > btns[i].clientWidth + 2) { return false; }
    }
    var boardEls = document.querySelectorAll(".cb-board .blank, .cb-board .relay-card, .cb-board .t7-row");
    for (i = 0; i < boardEls.length; i++) {
      if (boardEls[i].offsetParent === null) { continue; }
      r = boardEls[i].getBoundingClientRect();
      if (r.right > 1254 || r.bottom > 646) { return false; }
    }
    var smears = document.querySelectorAll(".blank.is-erased .b-smear");
    for (i = 0; i < smears.length; i++) {
      if (smears[i].offsetParent === null) { continue; }
      if (smears[i].scrollWidth > smears[i].clientWidth + 2) { return false; }
    }
    var rBodies = document.querySelectorAll(".relay-card .r-body");
    for (i = 0; i < rBodies.length; i++) {
      if (rBodies[i].offsetParent === null) { continue; }
      if (rBodies[i].scrollHeight > rBodies[i].clientHeight + 2 || rBodies[i].scrollWidth > rBodies[i].clientWidth + 2) { return false; }
    }
    return true;
  };

  W68.smallTextCount = function () {
    var shell = document.querySelector(".cb-shell");
    if (!shell) { return 0; }
    var all = shell.getElementsByTagName("*"), i, el, n, hasTxt, cs, cnt = 0;
    for (i = 0; i < all.length; i++) {
      el = all[i];
      if (/^(SCRIPT|STYLE|SVG|PATH|LINE|RECT|CIRCLE|POLYGON|POLYLINE)$/i.test(el.tagName)) { continue; }
      if (el.classList.contains("slide-no") || el.classList.contains("disclaimer")) { continue; }
      if (el.closest(".ph-dock, .ph-editbar, .ph-picker, .ph-hint")) { continue; }
      hasTxt = false;
      for (n = el.firstChild; n; n = n.nextSibling) {
        if (n.nodeType === 3 && /\S/.test(n.nodeValue)) { hasTxt = true; break; }
      }
      if (!hasTxt) { continue; }
      cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") { continue; }
      if (el.offsetParent === null && cs.position !== "fixed") { continue; }
      if (parseFloat(cs.fontSize) < 17.5) { cnt++; }
    }
    return cnt;
  };
}(window, document));

/* Deck 068: Unified Set Page Engine (Slides 4-13) */
(function (window, document) {
  "use strict";
  var W68 = window.W68;

  W68.initSetPage = function (setNum, buildBoardHtml) {
    var setObj = W68.getSet(setNum);
    var blanks = W68.getSetBlanks(setObj);
    var blankMap = {};
    var i;
    for (i = 0; i < blanks.length; i++) { blankMap[blanks[i].bid] = blanks[i]; }

    var slideStr = (setObj.slide < 10 ? "0" : "") + setObj.slide + " / 15";
    var setTag = "세트 " + (setNum < 10 ? "0" : "") + setNum + " / 10 · " + setObj.mnemonic;

    var shell = document.getElementById("app");
    shell.innerHTML =
      '<header class="cb-head">' +
        '<div class="cb-head-left">' +
          '<div class="cb-tag">' + W68.esc(setTag) + '</div>' +
          '<h1>' + W68.esc(setObj.headline) + '</h1>' +
        '</div>' +
        '<div class="cb-head-right">' +
          '<div class="cb-pill" id="head-pill"></div>' +
          '<span class="slide-no">' + slideStr + '</span>' +
        '</div>' +
      '</header>' +
      '<main class="cb-board">' +
        '<div class="set-stage">' + buildBoardHtml(setObj) + '</div>' +
      '</main>' +
      '<footer class="cb-tray">' +
        '<div class="cb-controls">' +
          '<button type="button" class="tb is-primary" id="btn-more">한 번 더</button>' +
          '<button type="button" class="tb" id="btn-less">되돌리기</button>' +
          '<div class="step-group" role="group" aria-label="지움 단계">' +
            '<button type="button" class="step-dot" data-step="0" title="전체 보기">0</button>' +
            '<button type="button" class="step-dot" data-step="1" title="30% 지우기">1</button>' +
            '<button type="button" class="step-dot" data-step="2" title="60% 지우기">2</button>' +
            '<button type="button" class="step-dot" data-step="3" title="85% 지우기">3</button>' +
            '<button type="button" class="step-dot" data-step="4" title="빈 칠판">4</button>' +
          '</div>' +
          '<button type="button" class="tb" id="btn-speed">4단계</button>' +
          '<button type="button" class="tb" id="btn-shuffle">섞기</button>' +
          '<button type="button" class="tb" id="btn-hint">초성 끔</button>' +
          '<button type="button" class="tb" id="btn-reset">초기화</button>' +
        '</div>' +
        '<div class="cb-tray-meta" id="tray-meta"></div>' +
      '</footer>';

    function clampStage(v) {
      var n = Number(v);
      return (isNaN(n) || n < 0) ? 0 : (n > 4 ? 4 : Math.floor(n));
    }

    function loadState() {
      var kStage = clampStage(PH.kept("stage", 0));
      var kSeed = Number(PH.kept("seed", setObj.seed));
      if (isNaN(kSeed) || kSeed < 1) { kSeed = setObj.seed; }
      var kMode = PH.kept("stepMode", 1) === 2 ? 2 : 1;
      var kHint = !!PH.kept("hint", false);
      var kRev = PH.kept("revived", null);
      if (!kRev || typeof kRev !== "object") { kRev = {}; }
      var kStalls = PH.kept("setStalls", null);
      if (!kStalls || typeof kStalls !== "object") {
        kStalls = {};
        var shared = W68.shGet("stalls", {});
        var k;
        for (k in shared) {
          if (Object.prototype.hasOwnProperty.call(shared, k) && shared[k] && shared[k].set === setNum && !shared[k].sample) {
            kStalls[k] = shared[k].n || 0;
          }
        }
      }
      return {
        set: setNum,
        stage: kStage,
        seed: kSeed,
        stepMode: kMode,
        hint: kHint,
        revived: kRev,
        setStalls: kStalls,
        armed: ""
      };
    }

    var S = window.S = loadState();
    var armTimer = 0;
    var prevErasedMap = {};

    function saveAll() {
      PH.keep("stage", S.stage);
      PH.keep("seed", S.seed);
      PH.keep("stepMode", S.stepMode);
      PH.keep("hint", S.hint);
      PH.keep("revived", S.revived);
      PH.keep("setStalls", S.setStalls);
    }

    function computeErasedSet() {
      var k = W68.eraseCount(blanks.length, S.stage);
      var order = W68.shuffledOrder(blanks.length, S.seed);
      var map = {}, idx;
      for (idx = 0; idx < k; idx++) {
        map[blanks[order[idx]].bid] = true;
      }
      return map;
    }

    function getSetStallSum() {
      var sum = 0, k;
      for (k in S.setStalls) {
        if (Object.prototype.hasOwnProperty.call(S.setStalls, k)) { sum += (S.setStalls[k] || 0); }
      }
      return sum;
    }

    function disarm() {
      if (armTimer) { PH.stop(armTimer); armTimer = 0; }
      if (S.armed) { S.armed = ""; render(); }
    }

    function render(animateWipe) {
      var erasedMap = computeErasedSet();
      var erasedNow = 0, revivedNow = 0;
      var btns = shell.querySelectorAll(".blank");
      var j, btn, bid, isTarget, isRev, hintEl, meta;

      document.documentElement.setAttribute("data-stage", String(S.stage));

      for (j = 0; j < btns.length; j++) {
        btn = btns[j];
        bid = btn.getAttribute("data-bid");
        meta = blankMap[bid];
        isTarget = !!erasedMap[bid];
        isRev = isTarget && !!S.revived[bid];

        btn.classList.remove("just-erased");
        if (isTarget && !isRev) {
          btn.classList.add("is-erased");
          btn.classList.remove("is-revived", "just-revived");
          erasedNow++;
          hintEl = btn.querySelector(".b-hint");
          if (hintEl && meta) {
            hintEl.textContent = S.hint ? W68.chosung(meta.word) : "· · ·";
          }
          if (animateWipe && !prevErasedMap[bid] && !PH.still()) {
            void btn.offsetWidth;
            btn.classList.add("just-erased");
          }
        } else if (isRev) {
          btn.classList.remove("is-erased");
          btn.classList.add("is-revived");
          revivedNow++;
        } else {
          btn.classList.remove("is-erased", "is-revived", "just-revived");
        }
      }

      prevErasedMap = {};
      for (j = 0; j < blanks.length; j++) {
        bid = blanks[j].bid;
        if (erasedMap[bid] && !S.revived[bid]) { prevErasedMap[bid] = true; }
      }

      var setStallSum = getSetStallSum();
      var pill = document.getElementById("head-pill");
      if (S.stage === 4 && revivedNow === 0) {
        pill.className = "cb-pill is-done";
        pill.textContent = "빈 칠판 완성! 입으로 끝까지";
      } else {
        pill.className = "cb-pill";
        pill.innerHTML = '지움 <b>' + erasedNow + ' / ' + blanks.length + '</b> · 막힘 <span class="pill-stall">' + setStallSum + '회</span>';
      }

      document.getElementById("btn-more").disabled = (S.stage >= 4);
      document.getElementById("btn-less").disabled = (S.stage <= 0);

      var dots = shell.querySelectorAll(".step-dot");
      for (j = 0; j < dots.length; j++) {
        dots[j].classList.toggle("is-on", Number(dots[j].getAttribute("data-step")) === S.stage);
      }

      var spd = document.getElementById("btn-speed");
      spd.textContent = S.stepMode === 2 ? "2단계" : "4단계";
      spd.classList.toggle("is-on", S.stepMode === 2);

      var hBtn = document.getElementById("btn-hint");
      hBtn.textContent = S.hint ? "초성 켬" : "초성 끔";
      hBtn.classList.toggle("is-on", S.hint);

      var rBtn = document.getElementById("btn-reset");
      rBtn.textContent = S.armed === "reset" ? "다시 눌러 초기화" : "초기화";
      rBtn.classList.toggle("is-armed", S.armed === "reset");

      var allStalls = W68.shGet("stalls", {});
      var totalObj = W68.sumStalls(allStalls);
      var showTotal = Math.max(totalObj.total, setStallSum);
      document.getElementById("tray-meta").innerHTML = '누적 막힘 <b>' + showTotal + '회</b> · 시드 #' + S.seed;
    }

    window.render = render;

    document.getElementById("btn-more").addEventListener("click", function () {
      S.armed = "";
      if (S.stage < 4) {
        S.stage = Math.min(4, S.stage + S.stepMode);
        S.revived = {};
        saveAll();
        render(true);
      }
    });

    document.getElementById("btn-less").addEventListener("click", function () {
      S.armed = "";
      if (S.stage > 0) {
        S.stage = Math.max(0, S.stage - S.stepMode);
        S.revived = {};
        saveAll();
        render(false);
      }
    });

    shell.querySelector(".step-group").addEventListener("click", function (e) {
      var b = e.target.closest(".step-dot");
      if (!b) { return; }
      S.armed = "";
      var nextStage = clampStage(b.getAttribute("data-step"));
      var wiping = nextStage > S.stage;
      S.stage = nextStage;
      S.revived = {};
      saveAll();
      render(wiping);
    });

    document.getElementById("btn-speed").addEventListener("click", function () {
      S.armed = "";
      S.stepMode = S.stepMode === 1 ? 2 : 1;
      saveAll();
      render(false);
    });

    document.getElementById("btn-shuffle").addEventListener("click", function () {
      S.armed = "";
      S.seed += 1;
      S.revived = {};
      if (S.stage === 0) { S.stage = 1; }
      else if (S.stage === 4) { S.stage = 2; }
      saveAll();
      render(true);
    });

    document.getElementById("btn-hint").addEventListener("click", function () {
      S.armed = "";
      S.hint = !S.hint;
      saveAll();
      render(false);
    });

    document.getElementById("btn-reset").addEventListener("click", function () {
      if (S.armed !== "reset") {
        S.armed = "reset";
        render(false);
        if (!PH.still()) { armTimer = PH.wait(4000, disarm); }
        return;
      }
      if (armTimer) { PH.stop(armTimer); armTimer = 0; }
      S.stage = 0;
      S.seed = setObj.seed;
      S.stepMode = 1;
      S.hint = false;
      S.revived = {};
      S.setStalls = {};
      S.armed = "";
      var shared = W68.shGet("stalls", {});
      var k, nextShared = {};
      for (k in shared) {
        if (Object.prototype.hasOwnProperty.call(shared, k) && shared[k] && shared[k].set !== setNum) {
          nextShared[k] = shared[k];
        }
      }
      W68.shSet("stalls", nextShared);
      saveAll();
      render(false);
    });

    shell.querySelector(".cb-board").addEventListener("click", function (e) {
      var btn = e.target.closest(".blank");
      if (!btn) { return; }
      S.armed = "";
      var bid = btn.getAttribute("data-bid");
      var meta = blankMap[bid];
      if (!meta) { return; }
      if (btn.classList.contains("is-erased")) {
        S.revived[bid] = true;
        S.setStalls[bid] = (S.setStalls[bid] || 0) + 1;
        var shared = W68.shGet("stalls", {});
        var prev = shared[bid];
        var nextN = (prev && !prev.sample ? (prev.n || 0) : 0) + 1;
        shared[bid] = {
          n: nextN, set: setNum, slide: setObj.slide,
          word: meta.word, cue: meta.cue, kind: meta.kind, sample: false
        };
        W68.shSet("stalls", shared);
        saveAll();
        render(false);
        if (!PH.still()) {
          btn.classList.remove("just-revived");
          void btn.offsetWidth;
          btn.classList.add("just-revived");
        }
      } else if (btn.classList.contains("is-revived")) {
        delete S.revived[bid];
        saveAll();
        render(false);
      }
    });

    shell.addEventListener("click", function (e) {
      if (S.armed && !e.target.closest("#btn-reset")) { disarm(); }
    });

    PH.onShow(function () { render(false); });
    PH.onHide(function () { if (armTimer) { PH.stop(armTimer); armTimer = 0; } S.armed = ""; });

    W68.probe = function () {
      var erasedNow = shell.querySelectorAll(".blank.is-erased").length;
      var revivedNow = shell.querySelectorAll(".blank.is-revived").length;
      return "set=" + S.set + ";stage=" + S.stage + ";seed=" + S.seed +
        ";mode=" + S.stepMode + ";erased=" + erasedNow + ";revived=" + revivedNow +
        ";stalls=" + getSetStallSum();
    };

    W68.zero = function () {
      if (armTimer) { PH.stop(armTimer); armTimer = 0; }
      PH.keep("stage", null);
      PH.keep("seed", null);
      PH.keep("stepMode", null);
      PH.keep("hint", null);
      PH.keep("revived", null);
      PH.keep("setStalls", null);
      var shared = W68.shGet("stalls", {});
      var k, nextShared = {};
      for (k in shared) {
        if (Object.prototype.hasOwnProperty.call(shared, k) && shared[k] && shared[k].set !== setNum) {
          nextShared[k] = shared[k];
        }
      }
      W68.shSet("stalls", nextShared);
      S.stage = 0;
      S.seed = setObj.seed;
      S.stepMode = 1;
      S.hint = false;
      S.revived = {};
      S.setStalls = {};
      S.armed = "";
      prevErasedMap = {};
      render(false);
    };

    render(false);
  };
}(window, document));
