/* Deck 038 Shared Data, State Validators, Visual Renderers, Probe Helpers */
(function (window, document) {
  "use strict";

  var DATA = {
    studio: {
      name: "작업실 결",
      en: "GYEOL STUDIO",
      presenter: "정소미",
      career: "상세페이지 6년 차",
      email: "somi@gyeol-studio.example",
      phone: "010-0000-0380",
      channel: "@gyeol_studio (예시)",
      hours: "평일 10:00 ~ 18:00 · 문의 후 4시간 안에 답드립니다."
    },
    client: {
      shop: "구운오트",
      owner: "서다은",
      partner: "임현수",
      product: "구운오트 통귀리 메이플 그래놀라 380g",
      price: 16800,
      firstPrice: 14900,
      shipping: 3000,
      freeShip: 35000,
      meetingDate: "2026. 12. 09."
    },
    rules: [
      {
        no: 1, code: "R01", short: "01 먹는컷",
        title: "첫 화면에 먹는 장면 하나",
        std: "1화면 안에 음식을 먹는 장면 1컷을 둡니다.",
        good: "숟가락에 그래놀라와 요거트를 뜬 근접 컷과 상품명 한 줄.",
        bad: "포장 봉투만 멀리 세워 두고 영문 감성 문구 네 줄을 얹음."
      },
      {
        no: 2, code: "R02", short: "02 가격",
        title: "가격은 화면 두 번 안에",
        std: "위에서 화면을 두 번 내리기 전에 가격과 용량을 보여 줍니다.",
        good: "2화면 위에 380g 16,800원과 1회(40g) 1,768원을 함께 표기.",
        bad: "브랜드 이야기를 일곱 화면 내린 뒤에야 맨 아래 가격표 배치."
      },
      {
        no: 3, code: "R03", short: "03 원재료",
        title: "원재료는 사진 옆에 바로",
        std: "주재료 이름·원산지·함량을 재료 사진 옆 3줄 표로 적습니다.",
        good: "통귀리(국산 62%) · 메이플시럽(캐나다 18%) · 피칸(미국 12%) 표.",
        bad: "'엄선된 재료로 정성껏' 문장만 적고 원산지와 함량 숫자 누락."
      },
      {
        no: 4, code: "R04", short: "04 글4줄",
        title: "한 화면에 글은 네 줄까지",
        std: "모바일 1화면의 본문은 네 줄(60자 안팎)을 넘기지 않습니다.",
        good: "소제목 한 줄과 본문 두 줄을 줄 간격 1.6으로 여유 있게 배치.",
        bad: "배경 사진 위에 열한 줄 문단을 작은 글씨로 빽빽하게 채움."
      },
      {
        no: 5, code: "R05", short: "05 색·글꼴",
        title: "글꼴은 두 벌, 강조색은 하나",
        std: "글꼴은 두 벌까지만 쓰고, 강조색은 가격과 핵심 숫자에만 씁니다.",
        good: "본문은 먹색 한 가지, 강조색(버밀리온)은 첫 구매가에만 사용.",
        bad: "손글씨·명조·고딕·장식체 네 벌과 형광 띠 세 색을 한 화면에 혼용."
      },
      {
        no: 6, code: "R06", short: "06 크기감",
        title: "크기와 양은 손으로 가늠",
        std: "무게 숫자 옆에 밥그릇·손바닥·몇 회분 기준을 나란히 둡니다.",
        good: "'380g = 아침 요거트 볼 9.5회분(1회 40g)' 그릇 도식 병기.",
        bad: "'380g / 180×240mm' 치수만 적고 실제 양 가늠 기준 없음."
      },
      {
        no: 7, code: "R07", short: "07 표기표",
        title: "알레르기·유통기한은 표로 또렷이",
        std: "원재료·알레르기·소비기한을 고대비 2열 표로 적습니다.",
        good: "흰 바탕 검정 글자 2열 표, 알레르기 품목에 굵은 테두리 강조.",
        bad: "연회색 바탕에 흐린 작은 글씨로 영양성분과 알레르기 표시 압축."
      }
    ],
    works: [
      {
        id: 0,
        name: "산들방앗간 들기름 250ml",
        meta: "2026.08 · 5화면 · 규칙 4개",
        period: "2026년 8월 · 15영업일 · 촬영 12컷",
        rules: [1, 2, 3, 6],
        sections: [
          { title: "1화면 · 첫 먹는 장면", rule: 1, note: "따뜻한 밥 위에 들기름을 한 숟가락 붓는 근접 컷을 1화면에 두었습니다.", focus: "밥 위 들기름 한 숟가락 · 1화면 근접 연출" },
          { title: "2화면 · 용량별 가격표", rule: 2, note: "250ml 19,500원과 500ml 36,000원을 두 번째 화면에 바로 세웠습니다.", focus: "250ml 19,500원 / 500ml 36,000원" },
          { title: "3화면 · 원재료와 원산지", rule: 3, note: "안동 햇들깨 100%와 저온 압착 날짜를 들깨 사진 바로 옆 표로 적었습니다.", focus: "경북 안동 햇들깨 100% · 당일 착유" },
          { title: "4화면 · 250ml 양 가늠", rule: 6, note: "250ml 한 병이 나물 무침 약 25회분임을 밥숟가락 도식으로 보여 줍니다.", focus: "250ml = 밥숟가락 25회분" },
          { title: "5화면 · 보관과 차광 포장", rule: 0, note: "개봉 후 냉장 보관 60일과 갈색 차광병 완충 포장을 정리했습니다.", focus: "갈색 차광병 · 개봉 후 냉장 60일" }
        ]
      },
      {
        id: 1,
        name: "모래시계 드립백 커피 10입",
        meta: "2026.05 · 6화면 · 규칙 5개",
        period: "2026년 5월 · 15영업일 · 촬영 14컷",
        rules: [1, 2, 4, 5, 7],
        sections: [
          { title: "1화면 · 뜨거운 물 추출 컷", rule: 1, note: "머그잔 위 드립백에 뜨거운 물을 붓는 장면을 맨 첫 화면에 배치했습니다.", focus: "머그잔 위 드립 추출 · 1화면 연출" },
          { title: "2화면 · 10입·30입 단가표", rule: 2, note: "10입 15,000원(1잔 1,500원)과 30입 42,000원을 2화면에 나란히 적었습니다.", focus: "10입 15,000원 · 1잔당 1,500원" },
          { title: "3화면 · 원두 향미 3줄 요약", rule: 4, note: "산미와 구수함 설명을 긴 문단 대신 한 화면 세 줄로 끊어 적었습니다.", focus: "한 화면 3줄 · 행간 1.6 여백 조판" },
          { title: "4화면 · 배전도 표기 정리", rule: 5, note: "명조·고딕 두 벌과 강조색 한 가지만 써서 중배전 눈금을 정리했습니다.", focus: "글꼴 2벌 · 강조색 1개로 배전도 통일" },
          { title: "5화면 · 92도 추출 순서", rule: 0, note: "물 온도 92도와 두 번 나눠 붓는 시간을 세 칸 그림으로 풀었습니다.", focus: "92도 물 · 180ml 2회 나눠 붓기" },
          { title: "6화면 · 제조일·보관 고대비 표", rule: 7, note: "로스팅 날짜, 소비기한 12개월, 직사광선 보관법을 흰 바탕 표로 적었습니다.", focus: "제조일 표기 · 소비기한 12개월 고대비 표" }
        ]
      },
      {
        id: 2,
        name: "초록부엌 햇밤 잼 220g",
        meta: "2026.02 · 5화면 · 규칙 5개",
        period: "2026년 2월 · 15영업일 · 촬영 12컷",
        rules: [1, 2, 3, 4, 7],
        sections: [
          { title: "1화면 · 식빵 단면 컷", rule: 1, note: "구운 식빵에 밤 잼을 두툼하게 펴 바르는 장면을 1화면에 넣었습니다.", focus: "식빵 위 밤 잼 펴 바르기 · 1화면 근접" },
          { title: "2화면 · 단품·선물세트 가격", rule: 2, note: "단품 11,800원과 2병 선물세트 22,000원을 두 번째 화면에 정리했습니다.", focus: "단품 11,800원 / 2병 세트 22,000원" },
          { title: "3화면 · 원재료 함량 3줄 표", rule: 3, note: "공주 햇밤 68%, 비정제 설탕 24%, 생크림 8%를 재료 사진 옆에 적었습니다.", focus: "햇밤 68% · 설탕 24% · 생크림 8%" },
          { title: "4화면 · 식감과 당도 3줄", rule: 4, note: "덜 단 맛의 이유를 한 화면 세 줄 문장으로 짧게 정리했습니다.", focus: "본문 3줄 · 18px 기준 여유 배치" },
          { title: "5화면 · 알레르기·냉장 보관 표", rule: 7, note: "우유 함유 항목에 굵은 테두리를 두르고 개봉 후 냉장 14일을 명시했습니다.", focus: "우유 함유 강조 · 개봉 후 냉장 14일" }
        ]
      }
    ],
    zones: [
      {
        id: "z1", screen: 1, title: "1화면 · 상단 표지", hasPrice: false, eatingCount: 0, recRule: 1, recKeep: "copy",
        fact: "1화면에 먹는 장면이 없고 봉투 사진만 있습니다. 먹는 컷을 올릴까요?"
      },
      {
        id: "z2", screen: 2, title: "2화면 · 브랜드 이야기", hasPrice: false, textLines: 11, recRule: 4, recKeep: "copy",
        fact: "이 화면만 본문이 열한 줄입니다. 네 줄 안으로 줄여 볼까요?"
      },
      {
        id: "z3", screen: 3, title: "3화면 · 오븐 로스팅 현장", hasPrice: false, recRule: 4, recKeep: "photo",
        fact: "직접 구우시는 현장 사진입니다. 아끼시는 자리면 지킬 곳으로 둘까요?"
      },
      {
        id: "z4", screen: 4, title: "4화면 · 재료 소개", hasPrice: false, recRule: 3, recKeep: "copy",
        fact: "원산지와 함량 숫자가 빠졌고 색이 세 가지입니다. 재료 표로 바꿀까요?"
      },
      {
        id: "z5", screen: 5, title: "5화면 · 굽는 과정 3단계", hasPrice: false, recRule: 5, recKeep: "process",
        fact: "굽는 순서 세 단계가 또렷합니다. 공정 도식은 그대로 지켜 갈까요?"
      },
      {
        id: "z6", screen: 6, title: "6화면 · 먹는 법 3가지", hasPrice: false, recRule: 1, recKeep: "photo",
        fact: "먹는 장면이 6화면에 들어 있습니다. 이 컷을 1화면으로 끌어올릴까요?"
      },
      {
        id: "z7", screen: 7, title: "7화면 · 규격·영양표", hasPrice: false, recRule: 7, recKeep: "copy",
        fact: "380g 양 가늠이 없고 알레르기 표가 흐립니다. 고대비 표로 바꿀까요?"
      },
      {
        id: "z8", screen: 8, title: "8화면 · 가격 및 구성", hasPrice: true, recRule: 2, recKeep: "copy",
        fact: "가격이 8화면(일곱 번 내림)에 처음 나옵니다. 2화면 안으로 올릴까요?"
      }
    ],
    keepReasons: [
      { id: "photo", label: "사진 유지", desc: "아끼시는 현장·제품 사진을 그대로 살립니다." },
      { id: "copy", label: "문구 유지", desc: "가게만의 말투와 이야기를 건드리지 않습니다." },
      { id: "process", label: "공정 유지", desc: "굽는 순서와 제조 강점 구성을 유지합니다." }
    ],
    steps: [
      {
        no: 1, name: "1단계 · 기획과 구성안", days: 3, range: "1~3영업일",
        work: "4장에서 표시한 고칠 곳·지킬 곳을 화면 순서표(와이어프레임)로 정리합니다.",
        check: "의뢰인 확인: 화면 순서와 문구 초안 확정"
      },
      {
        no: 2, name: "2단계 · 촬영과 보정", days: 5, range: "4~8영업일",
        work: "먹는 장면 근접 컷·원재료·크기 비교 컷을 스튜디오에서 촬영하고 색을 맞춥니다.",
        check: "의뢰인 확인: 대표 컷 3장 선별"
      },
      {
        no: 3, name: "3단계 · 디자인과 조판", days: 4, range: "9~12영업일",
        work: "규칙 일곱 가지에 맞춰 모바일 가로 860px 기준으로 본편을 조판합니다.",
        check: "의뢰인 확인: 전체 1차 시안 검토"
      },
      {
        no: 4, name: "4단계 · 수정 두 번과 납품", days: 3, range: "13~15영업일",
        work: "두 차례 교정을 반영하고 플랫폼용 분할 PNG와 원본 PSD를 전달합니다.",
        check: "의뢰인 확인: 최종본 검수 및 납품"
      }
    ],
    plans: [
      {
        id: "polish", name: "다듬기형", price: "90만 원", days: "10영업일", badge: "",
        items: ["기존 사진 활용", "기획 재구성 · 전면 조판", "촬영 제외 · 수정 2회 포함"]
      },
      {
        id: "standard", name: "표준형", price: "160만 원", days: "15영업일", badge: "권함",
        items: ["기획 · 화면 재구성", "먹는 장면·재료 촬영 12컷", "디자인 조판 · 수정 2회 포함"]
      },
      {
        id: "bundle", name: "묶음형", price: "240만 원", days: "20영업일", badge: "",
        items: ["대표 1종 + 변주 2종 세트", "연출·재료 촬영 20컷", "썸네일 5장 · 수정 2회 포함"]
      }
    ],
    revisions: {
      in: [
        "문구 다듬기, 오탈자, 가격·용량 숫자 변경",
        "찍어 둔 후보 컷 가운데 사진 교체와 순서 조정",
        "배경 톤과 강조색 명도의 미세 조정"
      ],
      out: [
        "4장에서 '지킬 곳'으로 둔 구역을 뒤집어 새로 촬영",
        "미팅에 없던 새 맛이나 선물세트 구성 추가",
        "1단계 확정 기획안의 전체 흐름 전면 재작성"
      ]
    },
    preps: [
      { no: "01", title: "상품 실물 3봉", desc: "촬영·시식·계량용 완제품 2봉과 원재료(귀리·피칸·시럽) 소분 1세트." },
      { no: "02", title: "법정 필수 표기사항", desc: "원재료명·함량·알레르기 유발물질·소비기한·품목보고번호 정리 문서." },
      { no: "03", title: "로고·패키지 원본", desc: "로고 AI 또는 투명 배경 PNG 파일과 아끼시는 현장 사진 원본." }
    ]
  };

  function getRule(no) {
    var i;
    for (i = 0; i < DATA.rules.length; i++) {
      if (DATA.rules[i].no === Number(no)) { return DATA.rules[i]; }
    }
    return DATA.rules[0];
  }
  function getZone(id) {
    var i;
    for (i = 0; i < DATA.zones.length; i++) {
      if (DATA.zones[i].id === id) { return DATA.zones[i]; }
    }
    return DATA.zones[0];
  }
  function getKeepReason(id) {
    var i;
    for (i = 0; i < DATA.keepReasons.length; i++) {
      if (DATA.keepReasons[i].id === id) { return DATA.keepReasons[i]; }
    }
    return DATA.keepReasons[0];
  }

  function validateMarks(raw) {
    var out = {}, k, item, validZone, validR, validK;
    if (!raw || typeof raw !== "object") { return out; }
    for (k in raw) {
      if (!raw.hasOwnProperty(k)) { continue; }
      validZone = DATA.zones.some(function (z) { return z.id === k; });
      item = raw[k];
      if (!validZone || !item || typeof item !== "object") { continue; }
      if (item.kind === "fix") {
        validR = Number(item.reason);
        if (validR >= 1 && validR <= 7) { out[k] = { kind: "fix", reason: String(validR) }; }
      } else if (item.kind === "keep") {
        validK = DATA.keepReasons.some(function (r) { return r.id === item.reason; });
        if (validK) { out[k] = { kind: "keep", reason: item.reason }; }
      }
    }
    return out;
  }

  function clampPan(panX, panY, zoom, vw, vh) {
    var maxX = Math.max(0, Math.round((vw * (zoom - 1)) / 2));
    var maxY = Math.max(0, Math.round((vh * (zoom - 1)) / 2));
    return {
      x: Math.max(-maxX, Math.min(maxX, Math.round(panX))),
      y: Math.max(-maxY, Math.min(maxY, Math.round(panY)))
    };
  }

  /* Probe & Verification Helpers */
  function overflowCheck() {
    return document.documentElement.scrollWidth <= 1280 && document.documentElement.scrollHeight <= 720;
  }

  function hasDirectText(el) {
    var n;
    for (n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3 && /\S/.test(n.nodeValue)) { return true; }
    }
    return false;
  }

  function smallTextCount() {
    var all = document.body.getElementsByTagName("*"), i, el, cs, count = 0;
    for (i = 0; i < all.length; i++) {
      el = all[i];
      if (el.tagName === "SCRIPT" || el.tagName === "STYLE" || el.namespaceURI === "http://www.w3.org/2000/svg") { continue; }
      if (el.closest && el.closest(".deco-code, .deco-hex, .mini-page, .ph-dock, .ph-editbar, .ph-picker, .ph-hint")) { continue; }
      if (!hasDirectText(el)) { continue; }
      if (el.hidden || el.offsetParent === null) { continue; }
      cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") { continue; }
      if (parseFloat(cs.fontSize) < 17.9) { count++; }
    }
    return count;
  }

  function overlapCount(selector) {
    var els = Array.prototype.slice.call(document.querySelectorAll(selector)), rects = [], i, j, a, b, bad = 0;
    for (i = 0; i < els.length; i++) {
      if (els[i].hidden || els[i].offsetParent === null) { continue; }
      a = els[i].getBoundingClientRect();
      if (a.width === 0 || a.height === 0) { continue; }
      if (a.left < -1 || a.top < -1 || a.right > 1281 || a.bottom > 721) { bad++; }
      rects.push(a);
    }
    for (i = 0; i < rects.length; i++) {
      for (j = i + 1; j < rects.length; j++) {
        a = rects[i]; b = rects[j];
        if (a.right - b.left > 2 && b.right - a.left > 2 && a.bottom - b.top > 2 && b.bottom - a.top > 2) { bad++; }
      }
    }
    return bad;
  }

  function checkData() {
    var used = {}, i, j, allUsed = true, priceIdx = -1, stepDays = 0;
    for (i = 0; i < DATA.works.length; i++) {
      for (j = 0; j < DATA.works[i].rules.length; j++) { used[DATA.works[i].rules[j]] = true; }
    }
    for (i = 1; i <= 7; i++) { if (!used[i]) { allUsed = false; } }
    for (i = 0; i < DATA.zones.length; i++) { if (DATA.zones[i].hasPrice && priceIdx < 0) { priceIdx = i; } }
    for (i = 0; i < DATA.steps.length; i++) { stepDays += DATA.steps[i].days; }
    return "rules=" + DATA.rules.length +
      ";works=" + DATA.works.length +
      ";allRulesUsed=" + allUsed +
      ";zones=" + DATA.zones.length +
      ";priceScrolls=" + priceIdx +
      ";stepDays=" + stepDays +
      ";preps=" + DATA.preps.length;
  }

  window.D38 = {
    DATA: DATA,
    getRule: getRule,
    getZone: getZone,
    getKeepReason: getKeepReason,
    validateMarks: validateMarks,
    clampPan: clampPan,
    overflowCheck: overflowCheck,
    smallTextCount: smallTextCount,
    overlapCount: overlapCount,
    checkData: checkData
  };
}(window, document));

/* Part 2: Visual Specimen Renderers for Slide 2 (Rules DO/DON'T) and Slide 3 (Works) */
(function (window) {
  "use strict";
  var D38 = window.D38;
  if (!D38) { return; }

  D38.renderRuleMock = function (ruleNo, isGood) {
    if (ruleNo === 1) {
      if (isGood) {
        return '<div class="mp-hero-good">' +
          '<div style="display:flex;justify-content:space-between;align-items:center">' +
          '<span class="mp-tag good">1화면 · 먹는 장면</span><span style="font-size:11px;color:#5D6066">380g</span></div>' +
          '<svg viewBox="0 0 280 118" style="width:100%;height:118px;display:block">' +
          '<rect x="0" y="0" width="280" height="118" rx="4" fill="#F4EAD4"/>' +
          '<ellipse cx="136" cy="74" rx="82" ry="32" fill="#FFFFFF" stroke="#CFCBC2" stroke-width="2"/>' +
          '<ellipse cx="136" cy="70" rx="68" ry="22" fill="#FBF8F1"/>' +
          '<circle cx="110" cy="64" r="7" fill="#B5742E"/><circle cx="126" cy="60" r="8" fill="#8C5319"/>' +
          '<circle cx="144" cy="66" r="7" fill="#C98A3E"/><circle cx="160" cy="61" r="6" fill="#7A4414"/>' +
          '<circle cx="120" cy="74" r="6" fill="#D49C4A"/><circle cx="152" cy="75" r="7" fill="#9A5D21"/>' +
          '<path d="M168 58 L244 26 L248 34 L174 66 Z" fill="#686B72"/>' +
          '<ellipse cx="156" cy="62" rx="22" ry="11" fill="#D9D6CE" stroke="#686B72" stroke-width="1.5"/>' +
          '<circle cx="151" cy="60" r="5" fill="#9A5D21"/><circle cx="161" cy="61" r="4.5" fill="#C98A3E"/>' +
          '</svg>' +
          '<div style="font-weight:700;font-size:14px;color:#17181A">통귀리 메이플 그래놀라 380g</div>' +
          '</div>';
      }
      return '<div class="mp-hero-bad">' +
        '<span class="mp-tag bad">먹는 장면 0컷</span>' +
        '<svg viewBox="0 0 260 94" style="width:100%;height:94px;display:block">' +
        '<rect x="108" y="10" width="44" height="74" rx="4" fill="#D8C9B0" stroke="#8C7E6A" stroke-width="1.5"/>' +
        '<rect x="114" y="24" width="32" height="24" fill="#FFFFFF"/><line x1="118" y1="33" x2="142" y2="33" stroke="#8C7E6A" stroke-width="2"/>' +
        '<line x1="118" y1="40" x2="136" y2="40" stroke="#B5A996" stroke-width="1.5"/>' +
        '</svg>' +
        '<div style="font-style:italic;font-size:11px;color:#76797F;line-height:1.4">Handmade Daily Slow Morning<br>Natural Craft Granola For You<br>With Warm Sunlight &amp; Love<br>Since 2021 Seoul Kitchen</div>' +
        '</div>';
    }
    if (ruleNo === 2) {
      if (isGood) {
        return '<div style="padding:12px;height:100%;display:flex;flex-direction:column;justify-content:space-between;background:#FFFFFF">' +
          '<div style="display:flex;justify-content:space-between;border-bottom:1px dashed #1F6B4C;padding-bottom:6px">' +
          '<span class="mp-tag good">2화면 상단 · 가격 먼저</span><span style="font-size:11px;color:#165239;font-weight:700">스크롤 1번</span></div>' +
          '<div style="padding:10px;background:#F7F6F2;border:1px solid #CFCBC2;border-radius:4px">' +
          '<div style="font-size:12px;color:#4A4D52">통귀리 메이플 그래놀라 380g</div>' +
          '<div style="font-size:20px;font-weight:700;color:#17181A;margin-top:2px">16,800원 <span style="font-size:12px;color:#C23B22">(첫 구매 14,900원)</span></div>' +
          '<div style="font-size:11px;color:#4A4D52;margin-top:4px">1회(40g) 1,768원 · 배송비 3,000원 (35,000원 무료)</div>' +
          '</div>' +
          '<div style="font-size:11px;color:#165239;font-weight:700">1화면 먹는 컷 → 2화면 가격표 바로 연결</div></div>';
      }
      return '<div style="padding:12px;height:100%;display:flex;flex-direction:column;justify-content:space-between;background:#F7F6F2">' +
        '<div style="display:flex;justify-content:space-between"><span class="mp-tag bad">8화면(7번 내림)에 첫 가격</span></div>' +
        '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:8px 0">' +
        '<div style="background:#E4E2DA;padding:8px 4px;text-align:center;font-size:10px">1화면<br>봉투</div>' +
        '<div style="background:#E4E2DA;padding:8px 4px;text-align:center;font-size:10px">2화면<br>이야기</div>' +
        '<div style="background:#E4E2DA;padding:8px 4px;text-align:center;font-size:10px">3~6화면<br>소개</div>' +
        '<div style="background:#FBEAE6;border:1.5px solid #C23B22;padding:8px 4px;text-align:center;font-size:10px;font-weight:700;color:#9E2A15">8화면<br>16,800원</div>' +
        '</div>' +
        '<div style="font-size:11px;color:#9E2A15">가격을 보기 전까지 일곱 화면을 계속 내려야 함</div></div>';
    }
    if (ruleNo === 3) {
      if (isGood) {
        return '<div style="padding:12px;height:100%;display:flex;flex-direction:column;justify-content:space-between">' +
          '<span class="mp-tag good" style="align-self:flex-start">사진 옆 3줄 원재료 표</span>' +
          '<div style="display:flex;gap:10px;align-items:center;margin-top:6px">' +
          '<svg viewBox="0 0 84 96" style="width:84px;height:96px;flex-shrink:0">' +
          '<rect width="84" height="96" rx="4" fill="#F4EAD4"/>' +
          '<circle cx="28" cy="30" r="14" fill="#C99B53"/><circle cx="56" cy="36" r="12" fill="#8C5319"/>' +
          '<circle cx="40" cy="68" r="16" fill="#D9A84E"/><text x="42" y="90" text-anchor="middle" font-size="9" fill="#4A4D52">원물 3종</text>' +
          '</svg>' +
          '<table class="mp-tbl"><tr><th>재료</th><th>원산지</th><th>함량</th></tr>' +
          '<tr><td>통귀리</td><td>국산</td><td>62%</td></tr>' +
          '<tr><td>메이플시럽</td><td>캐나다</td><td>18%</td></tr>' +
          '<tr><td>피칸</td><td>미국</td><td>12%</td></tr></table>' +
          '</div>' +
          '<div style="font-size:11px;color:#165239">주재료 3종의 원산지와 비율을 한눈에 확인</div></div>';
      }
      return '<div style="padding:14px;height:100%;display:flex;flex-direction:column;justify-content:space-between;background:#FBF8F1">' +
        '<span class="mp-tag bad" style="align-self:flex-start">원산지·함량 숫자 0개</span>' +
        '<div style="padding:14px;border:1px dashed #C23B22;background:#FFFFFF;text-align:center">' +
        '<div style="font-size:14px;font-weight:700;color:#4A4D52">엄선된 최상급 재료로</div>' +
        '<div style="font-size:12px;color:#686B72;margin-top:4px">자연의 깊은 풍미를 정성껏 담았습니다.<br>건강한 한 끼를 경험해 보세요.</div>' +
        '</div>' +
        '<div style="font-size:11px;color:#9E2A15">귀리가 국산인지, 몇 %인지 알 수 없음</div></div>';
    }
    if (ruleNo === 4) {
      if (isGood) {
        return '<div style="padding:14px;height:100%;display:flex;flex-direction:column;justify-content:space-between">' +
          '<span class="mp-tag good" style="align-self:flex-start">소제목 1줄 + 본문 2줄 (여백 확보)</span>' +
          '<div style="padding:12px;background:#F7F6F2;border-left:3px solid #1F6B4C">' +
          '<div style="font-size:14px;font-weight:700;margin-bottom:6px">145도 저온에서 40분 굽습니다</div>' +
          '<div style="font-size:12px;line-height:1.65;color:#2B2D30">센 불에 빨리 굽지 않고 천천히 수분을 뺍니다.<br>우유에 말아도 10분 넘게 바삭함이 남습니다.</div>' +
          '</div>' +
          '<div style="font-size:11px;color:#165239">총 3줄 · 한 화면 4줄 기준 충족</div></div>';
      }
      return '<div style="padding:10px 12px;height:100%;display:flex;flex-direction:column;justify-content:space-between;background:#ECEAE3">' +
        '<span class="mp-tag bad" style="align-self:flex-start">한 화면에 본문 11줄 빽빽함</span>' +
        '<div style="font-size:9.5px;line-height:1.28;color:#3E4044;background:#FFFFFF;padding:7px;border:1px solid #CFCBC2">' +
        '새벽 다섯 시가 되면 작은 작업실의 오븐을 먼저 켭니다. 우리는 처음부터 대량 생산을 원하지 않았고 오직 가족이 먹는 마음으로 귀리를 고릅니다. 시중의 많은 제품들이 설탕과 기름을 과하게 넣어 바삭함을 억지로 만들지만 저희는 캐나다산 메이플시럽만으로 은은한 단맛을 냅니다. 바쁜 아침마다 무엇을 먹을지 고민하는 분들을 떠올리며 한 판 한 판 손으로 뒤집어 굽습니다. 굽는 동안 작업실에 퍼지는 고소한 냄새를 그대로 봉투에 담아 보내 드리고 싶었습니다. 작은 차이가 큰 만족을 만든다는 믿음으로 오늘도 오븐 앞을 지킵니다.</div>' +
        '<div style="font-size:11px;color:#9E2A15">글 11줄 압축 · 모바일에서 읽기 막힘</div></div>';
    }
    if (ruleNo === 5) {
      if (isGood) {
        return '<div style="padding:14px;height:100%;display:flex;flex-direction:column;justify-content:space-between">' +
          '<span class="mp-tag good" style="align-self:flex-start">글꼴 2벌 · 강조색 1개</span>' +
          '<div style="padding:12px;border:1px solid #CFCBC2;background:#FFFFFF">' +
          '<div style="font-family:var(--g-serif);font-size:16px;font-weight:700;color:#17181A">통귀리 메이플 그래놀라</div>' +
          '<div style="font-size:12px;color:#4A4D52;margin-top:4px">정가 16,800원 · 무료배송 35,000원</div>' +
          '<div style="font-size:16px;font-weight:700;color:#C23B22;margin-top:6px">첫 구매 14,900원</div>' +
          '</div>' +
          '<div style="font-size:11px;color:#165239">명조(제목) + 고딕(본문) · 버밀리온 1색만 사용</div></div>';
      }
      return '<div style="padding:12px;height:100%;display:flex;flex-direction:column;justify-content:space-between">' +
        '<span class="mp-tag bad" style="align-self:flex-start">글꼴 4벌 · 형광 띠 3색 혼용</span>' +
        '<div style="padding:8px;border:1px dashed #C23B22;background:#FFFDF0;display:flex;flex-direction:column;gap:4px">' +
        '<div style="background:#FFEE58;color:#C62828;font-weight:700;font-size:13px;padding:2px 4px">★인기폭발★ 진짜 고소한 맛</div>' +
        '<div style="background:#66BB6A;color:#FFFFFF;font-family:var(--g-serif);font-size:12px;padding:2px 4px">건강한 아침을 위한 선택</div>' +
        '<div style="background:#29B6F6;color:#17181A;font-style:italic;letter-spacing:2px;font-size:12px;padding:2px 4px">SPECIAL EVENT 지금 바로</div>' +
        '</div>' +
        '<div style="font-size:11px;color:#9E2A15">강조가 세 곳이라 정작 가격이 안 보임</div></div>';
    }
    if (ruleNo === 6) {
      if (isGood) {
        return '<div style="padding:12px;height:100%;display:flex;flex-direction:column;justify-content:space-between">' +
          '<span class="mp-tag good" style="align-self:flex-start">그릇·횟수 기준 병기</span>' +
          '<svg viewBox="0 0 280 100" style="width:100%;height:100px;display:block">' +
          '<rect x="10" y="14" width="66" height="72" rx="4" fill="#EFE8DA" stroke="#17181A" stroke-width="1.5"/>' +
          '<text x="43" y="54" text-anchor="middle" font-size="13" font-weight="700" fill="#17181A">380g</text>' +
          '<text x="94" y="54" text-anchor="middle" font-size="16" font-weight="700" fill="#1F6B4C">=</text>' +
          '<ellipse cx="144" cy="48" rx="22" ry="12" fill="#E6F3EC" stroke="#1F6B4C" stroke-width="1.5"/>' +
          '<ellipse cx="196" cy="48" rx="22" ry="12" fill="#E6F3EC" stroke="#1F6B4C" stroke-width="1.5"/>' +
          '<ellipse cx="246" cy="48" rx="18" ry="10" fill="#E6F3EC" stroke="#1F6B4C" stroke-width="1.5"/>' +
          '<text x="194" y="84" text-anchor="middle" font-size="12" font-weight="700" fill="#165239">아침 요거트 볼 9.5회분 (1회 40g)</text>' +
          '</svg>' +
          '<div style="font-size:11px;color:#165239">1봉으로 며칠 먹는지 바로 가늠됨</div></div>';
      }
      return '<div style="padding:14px;height:100%;display:flex;flex-direction:column;justify-content:space-between;background:#F7F6F2">' +
        '<span class="mp-tag bad" style="align-self:flex-start">무게·mm 치수만 표기</span>' +
        '<table class="mp-tbl"><tr><th>내용량</th><td>380g</td></tr><tr><th>파우치 규격</th><td>180 × 240 × 65 mm</td></tr></table>' +
        '<div style="font-size:11px;color:#9E2A15">몇 번 먹을 수 있는 양인지 떠올리기 어려움</div></div>';
    }
    /* Rule 7 */
    if (isGood) {
      return '<div style="padding:12px;height:100%;display:flex;flex-direction:column;justify-content:space-between">' +
        '<span class="mp-tag good" style="align-self:flex-start">고대비 2열 표 · 알레르기 강조</span>' +
        '<table class="mp-tbl">' +
        '<tr><th style="width:36%">소비기한</th><td>제조일로부터 6개월 (별도 표기)</td></tr>' +
        '<tr><th>보관방법</th><td>직사광선 피하고 서늘한 곳 밀봉</td></tr>' +
        '<tr><th style="border:2px solid #17181A">알레르기</th><td style="border:2px solid #17181A;font-weight:700">견과류(피칸) · 대두 함유</td></tr>' +
        '</table>' +
        '<div style="font-size:11px;color:#165239">흰 바탕 먹색 글자로 즉시 판독 가능</div></div>';
    }
    return '<div style="padding:12px;height:100%;display:flex;flex-direction:column;justify-content:space-between;background:#ECECE8">' +
      '<span class="mp-tag bad" style="align-self:flex-start">연회색 바탕 · 흐린 작은 표</span>' +
      '<table class="mp-tbl is-bad">' +
      '<tr><th>유통기한</th><td>후면 별도표기</td></tr>' +
      '<tr><th>보관</th><td>실온보관</td></tr>' +
      '<tr><th>알레르기</th><td>피칸, 대두 함유 (밀 혼입 가능)</td></tr>' +
      '</table>' +
      '<div style="font-size:11px;color:#9E2A15">명암 대비가 낮아 휴대폰에서 흐리게 보임</div></div>';
  };

  D38.renderWorkSec = function (workIdx, secIdx) {
    var palettes = [
      { bg: "#F8F3E6", ink: "#6B4E16", accent: "#B8860B", icon: "들기름" },
      { bg: "#F2EFEA", ink: "#3E2C22", accent: "#7B4B2A", icon: "드립백" },
      { bg: "#F6EFE6", ink: "#5A381E", accent: "#8E5225", icon: "햇밤 잼" }
    ];
    var p = palettes[workIdx] || palettes[0];
    var w = D38.DATA.works[workIdx];
    var s = w.sections[secIdx];
    var body = "";
    if (secIdx === 0) {
      body = '<div style="height:132px;background:' + p.bg + ';padding:10px;display:flex;align-items:center;justify-content:space-between;border-radius:3px">' +
        '<div style="width:55%"><div style="font-size:11px;color:' + p.accent + ';font-weight:700">1화면 먹는 장면</div>' +
        '<div style="font-family:var(--g-serif);font-size:14px;font-weight:700;color:#17181A;margin-top:4px">' + w.name + '</div>' +
        '<div style="font-size:11px;color:#4A4D52;margin-top:4px">' + s.focus + '</div></div>' +
        '<svg viewBox="0 0 110 88" style="width:110px;height:88px">' +
        '<circle cx="55" cy="48" r="34" fill="#FFFFFF" stroke="' + p.accent + '" stroke-width="2"/>' +
        '<circle cx="55" cy="48" r="24" fill="' + p.accent + '" fill-opacity="0.22"/>' +
        '<text x="55" y="52" text-anchor="middle" font-size="11" font-weight="700" fill="' + p.ink + '">' + p.icon + ' 컷</text>' +
        '</svg></div>';
    } else if (secIdx === 1) {
      body = '<div style="height:132px;background:#F7F6F2;padding:12px;border:1px solid #CFCBC2;border-radius:3px;display:flex;flex-direction:column;justify-content:center;gap:6px">' +
        '<div style="font-size:11px;color:#165239;font-weight:700">2화면 가격·용량 표</div>' +
        '<div style="font-size:15px;font-weight:700;color:#17181A">' + s.focus + '</div>' +
        '<div style="font-size:11px;color:#4A4D52">첫 화면 바로 아래에서 용량과 단가를 비교합니다.</div></div>';
    } else {
      body = '<div style="height:132px;background:#FFFFFF;padding:12px;border:1px solid #ECEAE3;border-radius:3px;display:flex;flex-direction:column;justify-content:center;gap:6px">' +
        '<div style="font-size:11px;color:' + p.ink + ';font-weight:700">' + s.title + '</div>' +
        '<div style="font-size:13px;font-weight:700;color:#17181A">' + s.focus + '</div>' +
        '<div style="font-size:11px;color:#4A4D52;line-height:1.45">' + s.note + '</div></div>';
    }
    return body;
  };
}(window));

/* Part 3: Client Current Detail Page 8-Screen Renderers (Slide 4 Left & Center Zoom) */
(function (window) {
  "use strict";
  var D38 = window.D38;
  if (!D38) { return; }

  D38.renderClientZone = function (zoneId, isZoom) {
    var h = isZoom ? "208px" : "148px";
    var pad = isZoom ? "14px 18px" : "8px 10px";

    if (zoneId === "z1") {
      return '<div class="mini-page" style="height:' + h + ';padding:' + pad + ';background:#EFECE4;display:flex;align-items:center;justify-content:space-between;gap:12px">' +
        '<svg viewBox="0 0 110 130" style="width:' + (isZoom ? '120px' : '82px') + ';height:' + (isZoom ? '142px' : '98px') + ';flex-shrink:0">' +
        '<rect x="26" y="10" width="58" height="106" rx="5" fill="#D5C4A1" stroke="#8C7B5E" stroke-width="2"/>' +
        '<rect x="34" y="34" width="42" height="36" fill="#FFFFFF"/><text x="55" y="50" text-anchor="middle" font-size="9" font-weight="700" fill="#5D5140">GOON OAT</text>' +
        '<text x="55" y="62" text-anchor="middle" font-size="7" fill="#8C7B5E">380g</text>' +
        '<text x="55" y="126" text-anchor="middle" font-size="9" fill="#9E2A15">봉투 원경만 있음</text></svg>' +
        '<div style="flex:1;text-align:left">' +
        '<div style="font-size:' + (isZoom ? '12px' : '10px') + ';color:#9E2A15;font-weight:700;margin-bottom:4px">1화면 · 먹는 장면 0컷</div>' +
        '<div style="font-style:italic;font-size:' + (isZoom ? '13px' : '10px') + ';color:#5D6066;line-height:1.45">' +
        'Handmade Daily Slow Morning<br>Natural Craft Granola For You<br>With Warm Sunlight &amp; Love<br>Since 2021 Goon Oat Kitchen</div>' +
        '</div></div>';
    }
    if (zoneId === "z2") {
      return '<div class="mini-page" style="height:' + h + ';padding:' + (isZoom ? '10px 14px' : '5px 8px') + ';background:#F7F5EF;display:flex;flex-direction:column;justify-content:flex-start;gap:' + (isZoom ? '5px' : '3px') + '">' +
        '<div style="font-size:' + (isZoom ? '12.5px' : '9.5px') + ';line-height:1.2;font-weight:700;color:#17181A">우리는 왜 새벽 5시에 오븐을 켜는가 (본문 11줄)</div>' +
        '<div style="font-size:' + (isZoom ? '10px' : '7.8px') + ';line-height:' + (isZoom ? '1.3' : '1.22') + ';color:#3C3E42;background:#FFFFFF;padding:' + (isZoom ? '6px 8px' : '4px 6px') + ';border:1px solid #CFCBC2;word-break:normal">' +
        '1. 새벽 다섯 시가 되면 작은 작업실의 오븐을 먼저 켭니다.<br>' +
        '2. 대량 생산 대신 작은 배치로 굽는 방식을 고집했습니다.<br>' +
        '3. 가족이 먹는 아침이라는 마음으로 통귀리를 한 알씩 살핍니다.<br>' +
        '4. 시중의 많은 제품이 설탕과 기름을 과하게 넣어 단맛을 냅니다.<br>' +
        '5. 저희는 메이플시럽만으로 은은하고 고소한 맛을 찾으려 했습니다.<br>' +
        '6. 바쁜 아침마다 무엇을 먹을지 고민하는 분들을 떠올리며 굽습니다.<br>' +
        '7. 한 판 한 판 오븐에서 꺼내 손으로 직접 뒤집어 열을 고르게 줍니다.<br>' +
        '8. 굽는 동안 작업실에 퍼지는 고소한 냄새를 봉투에 담고 싶었습니다.<br>' +
        '9. 습기가 차지 않게 충분히 식힌 뒤 그날 바로 포장하는 원칙입니다.<br>' +
        '10. 작은 정성이 매일의 식탁을 바꾼다는 믿음으로 일합니다.<br>' +
        '11. 구운오트는 오늘도 새벽 다섯 시에 오븐 불을 올립니다.</div></div>';
    }
    if (zoneId === "z3") {
      return '<div class="mini-page" style="height:' + h + ';padding:' + pad + ';background:#F9F2E4;display:flex;align-items:center;gap:14px">' +
        '<svg viewBox="0 0 180 120" style="width:' + (isZoom ? '196px' : '128px') + ';height:' + (isZoom ? '132px' : '90px') + ';flex-shrink:0">' +
        '<rect width="180" height="120" rx="4" fill="#EBDAC0" stroke="#A68B64" stroke-width="1.5"/>' +
        '<rect x="14" y="18" width="66" height="82" rx="3" fill="#4A453F"/><rect x="22" y="28" width="50" height="32" fill="#E29B44"/>' +
        '<circle cx="114" cy="36" r="12" fill="#D4A373"/><path d="M96 86 C96 58 132 58 132 86 Z" fill="#1F6B4C"/>' +
        '<circle cx="148" cy="38" r="11" fill="#C99668"/><path d="M132 86 C132 60 164 60 164 86 Z" fill="#5D6066"/>' +
        '<rect x="66" y="70" width="66" height="12" rx="2" fill="#8C5319"/>' +
        '<text x="90" y="112" text-anchor="middle" font-size="9" font-weight="700" fill="#4A3C2A">오븐 앞 두 동업자 현장 사진</text></svg>' +
        '<div style="flex:1">' +
        '<div style="font-size:' + (isZoom ? '14px' : '11px') + ';font-weight:700;color:#165239">매일 아침 직접 굽습니다</div>' +
        '<div style="font-size:' + (isZoom ? '12px' : '10px') + ';color:#4A4D52;margin-top:4px;line-height:1.45">서다은 대표 · 임현수 동업자가<br>갓 구운 귀리 판을 꺼내는 원본 사진</div>' +
        '</div></div>';
    }
    if (zoneId === "z4") {
      return '<div class="mini-page" style="height:' + h + ';padding:' + pad + ';background:#FFFDF0;display:flex;flex-direction:column;justify-content:center;gap:5px">' +
        '<div style="background:#FFEE58;color:#C62828;font-weight:700;font-size:' + (isZoom ? '15px' : '11px') + ';padding:3px 6px">★최고급 재료만 엄선했습니다★</div>' +
        '<div style="background:#66BB6A;color:#FFFFFF;font-family:var(--g-serif);font-size:' + (isZoom ? '14px' : '10.5px') + ';padding:3px 6px">자연 그대로의 건강한 귀리와 시럽</div>' +
        '<div style="background:#29B6F6;color:#17181A;font-style:italic;letter-spacing:1px;font-size:' + (isZoom ? '13px' : '10px') + ';padding:3px 6px">PREMIUM NATURAL INGREDIENTS</div>' +
        '<div style="font-size:' + (isZoom ? '12px' : '9.5px') + ';color:#9E2A15;font-weight:700;margin-top:2px">원산지 표기 0개 · 함량(%) 숫자 0개 · 글꼴 4벌 · 강조색 3색</div></div>';
    }
    if (zoneId === "z5") {
      return '<div class="mini-page" style="height:' + h + ';padding:' + pad + ';background:#FFFFFF;display:flex;flex-direction:column;justify-content:center;gap:8px">' +
        '<div style="font-size:' + (isZoom ? '13px' : '10.5px') + ';font-weight:700;color:#17181A">구운오트 3단계 저온 로스팅 공정</div>' +
        '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">' +
        '<div style="background:#F7F6F2;border:1px solid #CFCBC2;padding:8px 6px;text-align:center;border-radius:3px"><div style="font-weight:700;color:#1F6B4C">01 저온 굽기</div><div style="margin-top:2px">145도 · 40분</div></div>' +
        '<div style="background:#F7F6F2;border:1px solid #CFCBC2;padding:8px 6px;text-align:center;border-radius:3px"><div style="font-weight:700;color:#1F6B4C">02 시럽 코팅</div><div style="margin-top:2px">메이플 얇게</div></div>' +
        '<div style="background:#F7F6F2;border:1px solid #CFCBC2;padding:8px 6px;text-align:center;border-radius:3px"><div style="font-weight:700;color:#1F6B4C">03 2차 건조</div><div style="margin-top:2px">바삭함 고정</div></div>' +
        '</div></div>';
    }
    if (zoneId === "z6") {
      return '<div class="mini-page" style="height:' + h + ';padding:' + pad + ';background:#FBF7EE;display:flex;flex-direction:column;justify-content:center;gap:8px">' +
        '<div style="font-size:' + (isZoom ? '13px' : '10.5px') + ';font-weight:700;color:#17181A">이렇게 드세요 · 먹는 장면 3컷 (6화면에 위치)</div>' +
        '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">' +
        '<div style="background:#FFFFFF;border:1px solid #CFCBC2;padding:8px 4px;text-align:center;border-radius:3px"><svg viewBox="0 0 60 36" style="width:54px;height:32px"><ellipse cx="30" cy="22" rx="22" ry="10" fill="#F4EAD4" stroke="#8C5319"/><circle cx="24" cy="20" r="3" fill="#8C5319"/><circle cx="34" cy="21" r="3" fill="#B5742E"/></svg><div>요거트 볼</div></div>' +
        '<div style="background:#FFFFFF;border:1px solid #CFCBC2;padding:8px 4px;text-align:center;border-radius:3px"><svg viewBox="0 0 60 36" style="width:54px;height:32px"><rect x="14" y="6" width="32" height="24" rx="4" fill="#F7F6F2" stroke="#4A4D52"/><circle cx="26" cy="18" r="3" fill="#B5742E"/><circle cx="34" cy="19" r="3" fill="#8C5319"/></svg><div>우유 한 컵</div></div>' +
        '<div style="background:#FFFFFF;border:1px solid #CFCBC2;padding:8px 4px;text-align:center;border-radius:3px"><svg viewBox="0 0 60 36" style="width:54px;height:32px"><circle cx="30" cy="18" r="12" fill="#FFF8E1" stroke="#C99B53"/><circle cx="26" cy="14" r="2.5" fill="#8C5319"/><circle cx="34" cy="15" r="2.5" fill="#B5742E"/></svg><div>아이스크림</div></div>' +
        '</div></div>';
    }
    if (zoneId === "z7") {
      return '<div class="mini-page" style="height:' + h + ';padding:' + pad + ';background:#ECECE8;display:flex;flex-direction:column;justify-content:center;gap:6px">' +
        '<div style="font-size:' + (isZoom ? '12px' : '10px') + ';color:#7A7C80;font-weight:700">제품 정보 · 영양 및 알레르기 (저대비 축소 표)</div>' +
        '<table class="mp-tbl is-bad">' +
        '<tr><th>내용량/규격</th><td>380g / 180×240mm (몇 회분인지 표기 없음)</td></tr>' +
        '<tr><th>소비기한</th><td>후면 하단 별도표기</td></tr>' +
        '<tr><th>알레르기</th><td>피칸, 대두 함유 (밀·우유 혼입 가능)</td></tr>' +
        '</table>' +
        '<div style="font-size:' + (isZoom ? '11.5px' : '9.5px') + ';color:#9E2A15">연회색 바탕 흐린 글씨 · 실물 양 가늠 비교 0개</div></div>';
    }
    /* z8: price first appears here! */
    return '<div class="mini-page" style="height:' + h + ';padding:' + pad + ';background:#FFFFFF;border-top:2px dashed #C23B22;display:flex;flex-direction:column;justify-content:center;gap:6px">' +
      '<div style="display:flex;justify-content:space-between;align-items:center">' +
      '<span class="mp-tag bad">8화면 · 가격 첫 등장 (스크롤 7번)</span>' +
      '<span style="font-size:' + (isZoom ? '12px' : '10px') + ';color:#5D6066">380g · 1봉</span></div>' +
      '<div style="padding:' + (isZoom ? '12px' : '7px') + ';background:#FBEAE6;border:1.5px solid #C23B22;border-radius:4px">' +
      '<div style="font-size:' + (isZoom ? '13px' : '10.5px') + ';color:#17181A;font-weight:700">구운오트 통귀리 메이플 그래놀라 380g</div>' +
      '<div style="font-size:' + (isZoom ? '20px' : '14px') + ';font-weight:700;color:#9E2A15;margin-top:2px">정가 16,800원 · 첫 구매 14,900원</div>' +
      '<div style="font-size:' + (isZoom ? '12px' : '10px') + ';color:#4A4D52;margin-top:2px">배송비 3,000원 (35,000원 이상 무료)</div>' +
      '</div></div>';
  };
}(window));
