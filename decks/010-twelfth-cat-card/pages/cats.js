/* 덱 010 인라인 SVG 그림 모음 (필터·사진 없이 오려 낸 종이 콜라주) */
(function (window) {
  "use strict";
  var CAT = window.CAT;
  var uid = 0;
  function nid(p) { return p + (++uid); }

  /* 정면 앉은 고양이 실루엣 (viewBox 0 0 240 240): 머리 + 세모 귀 둘 + 물방울 몸 + 오른쪽 말린 꼬리 */
  var SIL_BODY = "M 72 48 L 86 24 L 106 44 Q 120 40 134 44 L 154 24 L 168 48 " +
    "C 178 62 178 86 164 102 C 176 124 182 156 178 190 C 176 206 164 218 144 218 " +
    "L 96 218 C 76 218 64 206 62 190 C 58 156 64 124 76 102 C 62 86 62 62 72 48 Z";
  var SIL_TAIL = "M 172 196 C 204 196 218 174 214 148 C 211 130 194 124 186 136 " +
    "C 180 145 190 154 196 150 C 200 148 200 166 192 176 C 186 183 176 184 168 184 Z";
  var SIL_FULL = SIL_BODY + " " + SIL_TAIL;

  var art = CAT.art = {};

  /* 1. 점선 실루엣 (빈 칸 · 바탕) */
  art.base = function () {
    return '<svg viewBox="0 0 240 240" aria-hidden="true">' +
      '<path d="' + SIL_FULL + '" fill="#FBF3E4" fill-opacity="0.55" stroke="#5E544B" stroke-width="3" stroke-dasharray="7 6" stroke-linejoin="round"/>' +
      "</svg>";
  };

  /* 2. 무늬 층 (실루엣 모양으로 오림 + 2px 먹선 + (3,4) 어두운 종이 두께) */
  art.patternLayer = function (key) {
    var cid = nid("cp");
    var fill = "#E9A04E", inner = "";
    if (key === "cheese") {
      fill = "#E9A04E";
      inner =
        /* 이마 줄 3 */
        '<path d="M 108 44 L 111 66 M 120 42 L 120 68 M 132 44 L 129 66" stroke="#C97B2A" stroke-width="6" stroke-linecap="round"/>' +
        /* 왼쪽 몸 줄 3 */
        '<path d="M 56 132 Q 78 136 90 130 M 54 156 Q 78 160 92 154 M 56 180 Q 78 184 90 178" fill="none" stroke="#C97B2A" stroke-width="7" stroke-linecap="round"/>' +
        /* 오른쪽 몸 줄 3 */
        '<path d="M 184 132 Q 162 136 150 130 M 186 156 Q 162 160 148 154 M 184 180 Q 162 184 150 178" fill="none" stroke="#C97B2A" stroke-width="7" stroke-linecap="round"/>' +
        /* 꼬리 고리 2 */
        '<path d="M 196 168 L 218 164 M 184 182 L 194 202" stroke="#C97B2A" stroke-width="6" stroke-linecap="round"/>';
    } else if (key === "tabby") {
      fill = "#8E949B";
      inner =
        '<path d="M 108 44 L 111 66 M 120 42 L 120 68 M 132 44 L 129 66" stroke="#4A4F57" stroke-width="6" stroke-linecap="round"/>' +
        '<path d="M 56 132 Q 78 136 90 130 M 54 156 Q 78 160 92 154 M 56 180 Q 78 184 90 178" fill="none" stroke="#4A4F57" stroke-width="7" stroke-linecap="round"/>' +
        '<path d="M 184 132 Q 162 136 150 130 M 186 156 Q 162 160 148 154 M 184 180 Q 162 184 150 178" fill="none" stroke="#4A4F57" stroke-width="7" stroke-linecap="round"/>' +
        '<path d="M 196 168 L 218 164 M 184 182 L 194 202" stroke="#4A4F57" stroke-width="6" stroke-linecap="round"/>';
    } else if (key === "calico") {
      fill = "#FBF3E4";
      inner =
        /* 주황 얼룩 둘: 왼쪽 귀와 눈 둘레, 오른쪽 몸 */
        '<path d="M 60 20 L 116 20 L 114 96 C 96 104 68 96 58 76 Z" fill="#E08A3C"/>' +
        '<path d="M 134 118 C 166 112 192 132 190 178 C 176 196 146 190 132 168 Z" fill="#E08A3C"/>' +
        /* 검정 얼룩 둘: 오른쪽 귀, 왼쪽 몸과 꼬리 */
        '<path d="M 132 20 L 180 20 L 178 72 C 160 76 142 64 132 48 Z" fill="#2E2A27"/>' +
        '<path d="M 50 128 C 78 124 102 146 96 188 C 82 212 52 212 48 184 Z" fill="#2E2A27"/>' +
        '<path d="M 168 130 L 224 130 L 224 208 L 168 208 Z" fill="#2E2A27"/>';
    } else if (key === "tuxedo") {
      fill = "#2E2A27";
      inner =
        /* 흰 주둥이, 가슴, 앞발 */
        '<ellipse cx="120" cy="94" rx="22" ry="14" fill="#FBF3E4"/>' +
        '<path d="M 96 108 C 108 104 132 104 144 108 C 148 140 138 172 120 176 C 102 172 92 140 96 108 Z" fill="#FBF3E4"/>' +
        '<ellipse cx="94" cy="212" rx="18" ry="11" fill="#FBF3E4"/>' +
        '<ellipse cx="146" cy="212" rx="18" ry="11" fill="#FBF3E4"/>';
    } else {
      /* black 단색 */
      fill = "#2E2A27";
    }
    var earFill = (key === "tuxedo" || key === "black") ? "#5E544B" : "#F3B8A6";
    return '<svg viewBox="0 0 240 240" aria-hidden="true">' +
      '<defs><clipPath id="' + cid + '"><path d="' + SIL_FULL + '"/></clipPath></defs>' +
      '<g transform="translate(3,4)"><path d="' + SIL_FULL + '" fill="#1F4238"/></g>' +
      '<path d="' + SIL_FULL + '" fill="' + fill + '"/>' +
      '<g clip-path="url(#' + cid + ')">' + inner + '</g>' +
      '<polygon points="82,46 88,32 98,45" fill="' + earFill + '" stroke="#2B2622" stroke-width="1.5"/>' +
      '<polygon points="158,46 152,32 142,45" fill="' + earFill + '" stroke="#2B2622" stroke-width="1.5"/>' +
      '<path d="' + SIL_TAIL + '" fill="none" stroke="#2B2622" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="' + SIL_BODY + '" fill="none" stroke="#2B2622" stroke-width="2.4" stroke-linejoin="round"/>' +
      "</svg>";
  };

  /* 3. 얼굴 층 (검은 바탕에서는 눈이 #F2C94C) */
  art.faceLayer = function (pKey) {
    var dark = (pKey === "tuxedo" || pKey === "black");
    var eyeFill = dark ? "#F2C94C" : "#2B2622";
    var pupil = dark ? '<circle cx="101" cy="78" r="3" fill="#2B2622"/><circle cx="139" cy="78" r="3" fill="#2B2622"/>' : '<circle cx="99" cy="75" r="2.2" fill="#FBF3E4"/><circle cx="137" cy="75" r="2.2" fill="#FBF3E4"/>';
    var whisk = dark ? "#FBF3E4" : "#2B2622";
    var nose = "#D9756C";
    return '<svg viewBox="0 0 240 240" aria-hidden="true">' +
      '<circle cx="101" cy="78" r="7.5" fill="' + eyeFill + '" stroke="#2B2622" stroke-width="1.8"/>' +
      '<circle cx="139" cy="78" r="7.5" fill="' + eyeFill + '" stroke="#2B2622" stroke-width="1.8"/>' +
      pupil +
      '<polygon points="115,89 125,89 120,95" fill="' + nose + '" stroke="#2B2622" stroke-width="1.4"/>' +
      '<path d="M 120 95 Q 114 102 108 98 M 120 95 Q 126 102 132 98" fill="none" stroke="' + (pKey === "black" ? "#FBF3E4" : "#2B2622") + '" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M 62 84 L 88 88 M 60 94 L 88 94 M 152 88 L 178 84 M 152 94 L 180 94" stroke="' + whisk + '" stroke-width="2" stroke-linecap="round"/>' +
      "</svg>";
  };

  /* 4. 버릇 층 (소품만, 서로 다른 자리) */
  art.habitLayer = function (key) {
    if (!key) { return ""; }
    var body = "";
    if (key === "box") {
      /* 크라프트 상자 (x 40~200, y 176~236) */
      body =
        '<g transform="translate(3,4)"><rect x="40" y="176" width="160" height="58" rx="4" fill="#1F4238"/></g>' +
        '<polygon points="40,176 58,162 182,162 200,176" fill="#C7A678" stroke="#2B2622" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<rect x="40" y="176" width="160" height="58" rx="3" fill="#D8BE94" stroke="#2B2622" stroke-width="2.4"/>' +
        '<line x1="120" y1="176" x2="120" y2="234" stroke="#2B2622" stroke-width="1.8" stroke-dasharray="4 3"/>' +
        '<rect x="98" y="192" width="44" height="16" rx="2" fill="#FBF3E4" stroke="#2B2622" stroke-width="1.8"/>' +
        /* 상자 위에 얹은 앞발 */
        '<ellipse cx="86" cy="176" rx="14" ry="8" fill="#FBF3E4" stroke="#2B2622" stroke-width="2"/>' +
        '<ellipse cx="154" cy="176" rx="14" ry="8" fill="#FBF3E4" stroke="#2B2622" stroke-width="2"/>';
    } else if (key === "sock") {
      /* 빨간 줄 양말을 물었다 (x 96~150, y 104~150) */
      body =
        '<g transform="translate(3,4)"><path d="M 114 104 L 132 104 L 136 130 L 148 138 C 154 143 148 152 138 150 L 116 144 C 110 142 108 134 110 126 Z" fill="#1F4238"/></g>' +
        '<path d="M 114 104 L 132 104 L 136 130 L 148 138 C 154 143 148 152 138 150 L 116 144 C 110 142 108 134 110 126 Z" fill="#FBF3E4" stroke="#2B2622" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<path d="M 113 113 L 133 113 M 112 121 L 135 121" stroke="#B9442E" stroke-width="3.6"/>' +
        '<path d="M 136 132 C 146 136 152 142 144 149 L 134 148 Z" fill="#B9442E" stroke="#2B2622" stroke-width="1.5"/>';
    } else if (key === "knead") {
      /* 노란 체크 담요 + 앞발 둘 (x 30~210, y 204~236) */
      body =
        '<g transform="translate(3,4)"><rect x="30" y="204" width="180" height="30" rx="8" fill="#1F4238"/></g>' +
        '<rect x="30" y="204" width="180" height="30" rx="8" fill="#F2C94C" stroke="#2B2622" stroke-width="2.2"/>' +
        '<path d="M 58 204 L 58 234 M 88 204 L 88 234 M 120 204 L 120 234 M 152 204 L 152 234 M 182 204 L 182 234 M 32 219 L 208 219" stroke="#C97B2A" stroke-width="2"/>' +
        '<ellipse cx="94" cy="208" rx="16" ry="9" fill="#FBF3E4" stroke="#2B2622" stroke-width="2.2"/>' +
        '<ellipse cx="146" cy="208" rx="16" ry="9" fill="#FBF3E4" stroke="#2B2622" stroke-width="2.2"/>' +
        '<path d="M 88 206 L 88 213 M 94 205 L 94 213 M 100 206 L 100 213 M 140 206 L 140 213 M 146 205 L 146 213 M 152 206 L 152 213" stroke="#2B2622" stroke-width="1.6" stroke-linecap="round"/>';
    } else if (key === "moth") {
      /* 왼쪽 위 나비 + 점선 날갯길 (x 12~64, y 20~64) */
      body =
        '<path d="M 52 54 Q 68 72 80 62" fill="none" stroke="#5E544B" stroke-width="2.2" stroke-dasharray="4 4" stroke-linecap="round"/>' +
        '<g transform="translate(3,4)"><ellipse cx="26" cy="34" rx="12" ry="9" fill="#1F4238"/><ellipse cx="46" cy="30" rx="12" ry="9" fill="#1F4238"/></g>' +
        '<ellipse cx="26" cy="34" rx="12" ry="9" transform="rotate(-20 26 34)" fill="#F2C94C" stroke="#2B2622" stroke-width="2"/>' +
        '<ellipse cx="46" cy="30" rx="12" ry="9" transform="rotate(20 46 30)" fill="#F2C94C" stroke="#2B2622" stroke-width="2"/>' +
        '<ellipse cx="29" cy="46" rx="8" ry="6" transform="rotate(15 29 46)" fill="#E08A3C" stroke="#2B2622" stroke-width="2"/>' +
        '<ellipse cx="45" cy="44" rx="8" ry="6" transform="rotate(-15 45 44)" fill="#E08A3C" stroke="#2B2622" stroke-width="2"/>' +
        '<line x1="36" y1="24" x2="38" y2="50" stroke="#2B2622" stroke-width="3" stroke-linecap="round"/>';
    }
    return '<svg viewBox="0 0 240 240" aria-hidden="true">' + body + "</svg>";
  };

  /* 5. 재주 그림 (막힌 길 조각과 같은 그림, viewBox 0 0 48 48) */
  function talentGlyph(key) {
    if (key === "wall") {
      /* 벽돌 세 단 (#B9442E) */
      return '<rect x="6" y="10" width="36" height="28" rx="3" fill="#B9442E" stroke="#2B2622" stroke-width="2.2"/>' +
        '<path d="M 6 19 L 42 19 M 6 29 L 42 29 M 18 10 L 18 19 M 30 10 L 30 19 M 13 19 L 13 29 M 25 19 L 25 29 M 36 19 L 36 29 M 18 29 L 18 38 M 30 29 L 30 38" stroke="#FBF3E4" stroke-width="2"/>';
    }
    if (key === "gap") {
      /* 널 사이가 벌어진 울타리 */
      return '<rect x="6" y="10" width="11" height="28" rx="2" fill="#D8BE94" stroke="#2B2622" stroke-width="2.2"/>' +
        '<rect x="31" y="10" width="11" height="28" rx="2" fill="#D8BE94" stroke="#2B2622" stroke-width="2.2"/>' +
        '<path d="M 19 24 L 29 24 M 22 20 L 19 24 L 22 28 M 26 20 L 29 24 L 26 28" fill="none" stroke="#2B2622" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>';
    }
    if (key === "door") {
      /* 초록 대문과 노란 문고리 */
      return '<path d="M 10 38 L 10 14 C 10 9 16 8 24 8 C 32 8 38 9 38 14 L 38 38 Z" fill="#2F5D50" stroke="#2B2622" stroke-width="2.2"/>' +
        '<line x1="24" y1="8" x2="24" y2="38" stroke="#FBF3E4" stroke-width="1.8"/>' +
        '<circle cx="19" cy="24" r="3" fill="#F2C94C" stroke="#2B2622" stroke-width="1.5"/>' +
        '<circle cx="29" cy="24" r="3" fill="#F2C94C" stroke="#2B2622" stroke-width="1.5"/>';
    }
    if (key === "tiptoe") {
      /* 둥글게 만 잠든 개 */
      return '<ellipse cx="24" cy="27" rx="16" ry="12" fill="#D8BE94" stroke="#2B2622" stroke-width="2.2"/>' +
        '<circle cx="17" cy="22" r="8" fill="#D8BE94" stroke="#2B2622" stroke-width="2.2"/>' +
        '<ellipse cx="11" cy="23" rx="3.5" ry="6" fill="#5E544B" stroke="#2B2622" stroke-width="1.6"/>' +
        '<path d="M 15 21 Q 18 23 21 21" fill="none" stroke="#2B2622" stroke-width="2" stroke-linecap="round"/>' +
        '<circle cx="23" cy="24" r="2" fill="#2B2622"/>' +
        '<path d="M 33 16 Q 37 16 35 12" fill="none" stroke="#5E544B" stroke-width="2" stroke-linecap="round"/>';
    }
    return "";
  }

  art.talentIcon = function (key) {
    if (!key) { return ""; }
    return '<svg viewBox="0 0 48 48" aria-hidden="true">' + talentGlyph(key) + "</svg>";
  };

  /* 큰 카드 오른쪽 위 재주 딱지 (240x240 좌표, 지름 56px 수준) */
  art.talentBadgeLayer = function (key) {
    if (!key) { return ""; }
    return '<svg viewBox="0 0 240 240" aria-hidden="true">' +
      '<circle cx="201" cy="43" r="30" fill="#1F4238"/>' +
      '<circle cx="198" cy="39" r="30" fill="#FBF3E4" stroke="#2B2622" stroke-width="2.4"/>' +
      '<g transform="translate(174,15)">' + talentGlyph(key) + "</g>" +
      "</svg>";
  };

  /* 재주 칩용 큰 원형 딱지 (viewBox 0 0 110 110) */
  art.chipTalent = function (key) {
    return '<svg viewBox="0 0 110 110" aria-hidden="true">' +
      '<circle cx="58" cy="58" r="42" fill="#1F4238"/>' +
      '<circle cx="55" cy="55" r="42" fill="#FBF3E4" stroke="#2B2622" stroke-width="2.6"/>' +
      '<g transform="translate(21,21) scale(1.42)">' + talentGlyph(key) + "</g>" +
      "</svg>";
  };

  /* 버릇 칩용: 점선 실루엣 위에 소품 */
  art.chipHabit = function (key) {
    return '<svg viewBox="0 0 240 240" aria-hidden="true">' +
      '<path d="' + SIL_FULL + '" fill="#FBF3E4" fill-opacity="0.55" stroke="#5E544B" stroke-width="3" stroke-dasharray="7 6" stroke-linejoin="round"/>' +
      art.habitLayer(key).replace(/^<svg[^>]*>|<\/svg>$/g, "") +
      "</svg>";
  };

  /* 합친 고양이 그림 (1장 · 2장 · 5장 손패 · 검수용 모음) */
  art.cat = function (cfg) {
    var inner = "";
    if (!cfg || !cfg.pKey) {
      return art.base();
    }
    inner += art.patternLayer(cfg.pKey).replace(/^<svg[^>]*>|<\/svg>$/g, "");
    inner += art.faceLayer(cfg.pKey).replace(/^<svg[^>]*>|<\/svg>$/g, "");
    if (cfg.hKey) {
      inner += art.habitLayer(cfg.hKey).replace(/^<svg[^>]*>|<\/svg>$/g, "");
    }
    if (cfg.tKey) {
      inner += art.talentBadgeLayer(cfg.tKey).replace(/^<svg[^>]*>|<\/svg>$/g, "");
    }
    return '<svg viewBox="0 0 240 240" aria-hidden="true">' + inner + "</svg>";
  };

  /* 6. 장소 그림 아홉 (64 x 64) */
  art.place = function (id) {
    var g = "";
    if (id === "A") {
      /* 옥상: 물탱크 */
      g = '<rect x="16" y="16" width="32" height="28" rx="4" fill="#8E949B" stroke="#2B2622" stroke-width="2.2"/>' +
        '<path d="M 14 16 L 50 16 M 22 44 L 18 54 M 42 44 L 46 54 M 20 49 L 44 49" stroke="#2B2622" stroke-width="2.4" stroke-linecap="round"/>' +
        '<line x1="16" y1="26" x2="48" y2="26" stroke="#FBF3E4" stroke-width="2"/>' +
        '<line x1="16" y1="35" x2="48" y2="35" stroke="#FBF3E4" stroke-width="2"/>';
    } else if (id === "B") {
      /* 세탁소: 옷걸이 */
      g = '<path d="M 32 14 C 32 10 38 10 38 15 C 38 18 32 20 32 24 L 12 40 L 52 40 L 32 24" fill="none" stroke="#2B2622" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<rect x="18" y="40" width="28" height="12" rx="2" fill="#CFE0D6" stroke="#2B2622" stroke-width="2"/>';
    } else if (id === "C") {
      /* 생선 가게: 생선 상자 */
      g = '<rect x="10" y="28" width="44" height="22" rx="3" fill="#D8BE94" stroke="#2B2622" stroke-width="2.2"/>' +
        '<path d="M 18 24 C 24 14 38 14 44 24 C 38 30 24 30 18 24 Z" fill="#8E949B" stroke="#2B2622" stroke-width="2"/>' +
        '<polygon points="44,24 52,17 52,31" fill="#8E949B" stroke="#2B2622" stroke-width="2"/>' +
        '<circle cx="24" cy="22" r="1.8" fill="#FBF3E4"/>';
    } else if (id === "D") {
      /* 계단 */
      g = '<path d="M 10 50 L 10 40 L 22 40 L 22 30 L 34 30 L 34 20 L 46 20 L 46 12 L 54 12 L 54 50 Z" fill="#D8BE94" stroke="#2B2622" stroke-width="2.2" stroke-linejoin="round"/>';
    } else if (id === "E") {
      /* 안마당: 큰 나무 */
      g = '<rect x="27" y="34" width="10" height="20" fill="#5E544B" stroke="#2B2622" stroke-width="2"/>' +
        '<circle cx="32" cy="24" r="16" fill="#2F5D50" stroke="#2B2622" stroke-width="2.2"/>' +
        '<circle cx="21" cy="29" r="10" fill="#2F5D50" stroke="#2B2622" stroke-width="2.2"/>' +
        '<circle cx="43" cy="29" r="10" fill="#2F5D50" stroke="#2B2622" stroke-width="2.2"/>' +
        '<circle cx="32" cy="24" r="13" fill="#2F5D50"/>';
    } else if (id === "F") {
      /* 철물점: 망치 */
      g = '<rect x="29" y="24" width="7" height="28" rx="2" fill="#D8BE94" stroke="#2B2622" stroke-width="2.2"/>' +
        '<path d="M 14 14 L 44 14 L 50 22 L 42 26 L 14 26 Z" fill="#5E544B" stroke="#2B2622" stroke-width="2.2" stroke-linejoin="round"/>';
    } else if (id === "G") {
      /* 밥자리: 밥그릇 */
      g = '<path d="M 12 32 L 52 32 L 47 48 L 17 48 Z" fill="#B9442E" stroke="#2B2622" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<ellipse cx="32" cy="32" rx="20" ry="6" fill="#E9A04E" stroke="#2B2622" stroke-width="2.2"/>' +
        '<circle cx="26" cy="31" r="2.2" fill="#5E544B"/><circle cx="34" cy="30" r="2.2" fill="#5E544B"/><circle cx="38" cy="33" r="2.2" fill="#5E544B"/>';
    } else if (id === "H") {
      /* 놀이터: 미끄럼틀 */
      g = '<path d="M 14 50 L 14 18 L 24 18 L 52 50" fill="none" stroke="#2B2622" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M 24 18 L 52 50 L 42 50 L 20 24 Z" fill="#E9A04E" stroke="#2B2622" stroke-width="2"/>' +
        '<path d="M 14 28 L 22 28 M 14 38 L 22 38" stroke="#2B2622" stroke-width="2.4"/>';
    } else if (id === "I") {
      /* 꽃집: 화분 */
      g = '<polygon points="18,34 46,34 42,52 22,52" fill="#B9442E" stroke="#2B2622" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<line x1="32" y1="34" x2="32" y2="20" stroke="#2F5D50" stroke-width="3"/>' +
        '<circle cx="32" cy="14" r="5" fill="#F2C94C" stroke="#2B2622" stroke-width="1.8"/>' +
        '<circle cx="24" cy="18" r="5" fill="#FBF3E4" stroke="#2B2622" stroke-width="1.8"/>' +
        '<circle cx="40" cy="18" r="5" fill="#FBF3E4" stroke="#2B2622" stroke-width="1.8"/>' +
        '<circle cx="32" cy="20" r="4" fill="#F2C94C" stroke="#2B2622" stroke-width="1.8"/>';
    }
    return '<svg viewBox="0 0 64 64" aria-hidden="true">' + g + "</svg>";
  };

  /* 7. 발자국 · 나무 말 · 카드 뒷면 묶음 */
  art.paw = function (color) {
    var c = color || "#2B2622";
    return '<svg viewBox="0 0 24 24" aria-hidden="true">' +
      '<ellipse cx="12" cy="15.5" rx="5.5" ry="4.5" fill="' + c + '"/>' +
      '<circle cx="6.2" cy="9.5" r="2.3" fill="' + c + '"/>' +
      '<circle cx="10.2" cy="6.8" r="2.3" fill="' + c + '"/>' +
      '<circle cx="14.2" cy="6.8" r="2.3" fill="' + c + '"/>' +
      '<circle cx="18" cy="9.5" r="2.3" fill="' + c + '"/>' +
      "</svg>";
  };

  art.token = function () {
    return '<svg viewBox="0 0 40 44" aria-hidden="true">' +
      '<g transform="translate(2,3)"><path d="M 8 15 L 12 4 L 18 11 L 22 11 L 28 4 L 32 15 C 35 20 35 30 31 38 L 9 38 C 5 30 5 20 8 15 Z" fill="#1F4238"/></g>' +
      '<path d="M 8 15 L 12 4 L 18 11 L 22 11 L 28 4 L 32 15 C 35 20 35 30 31 38 L 9 38 C 5 30 5 20 8 15 Z" fill="#D8BE94" stroke="#2B2622" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<circle cx="15" cy="19" r="2" fill="#2B2622"/><circle cx="25" cy="19" r="2" fill="#2B2622"/>' +
      '<path d="M 18 23 L 22 23 L 20 26 Z" fill="#B9442E"/>' +
      "</svg>";
  };

  art.cardBackSmall = function () {
    return '<svg viewBox="0 0 28 38" aria-hidden="true">' +
      '<rect x="2" y="2" width="24" height="34" rx="4" fill="#2F5D50" stroke="#2B2622" stroke-width="2"/>' +
      '<rect x="5" y="5" width="18" height="28" rx="2" fill="none" stroke="#FBF3E4" stroke-width="1.2" stroke-dasharray="3 2"/>' +
      '<circle cx="14" cy="21" r="4" fill="#FBF3E4"/>' +
      '<circle cx="10" cy="15" r="1.6" fill="#FBF3E4"/><circle cx="14" cy="13.5" r="1.6" fill="#FBF3E4"/><circle cx="18" cy="15" r="1.6" fill="#FBF3E4"/>' +
      "</svg>";
  };

  art.cardStack = function () {
    return '<svg viewBox="0 0 84 118" aria-hidden="true">' +
      '<rect x="10" y="10" width="70" height="102" rx="8" fill="#1F4238"/>' +
      '<rect x="8" y="8" width="70" height="102" rx="8" fill="#2F5D50" stroke="#2B2622" stroke-width="2"/>' +
      '<rect x="4" y="4" width="70" height="102" rx="8" fill="#2F5D50" stroke="#2B2622" stroke-width="2"/>' +
      '<rect x="1" y="1" width="70" height="102" rx="8" fill="#2F5D50" stroke="#2B2622" stroke-width="2"/>' +
      '<rect x="7" y="7" width="58" height="90" rx="5" fill="none" stroke="#FBF3E4" stroke-width="1.6" stroke-dasharray="5 4"/>' +
      '<g transform="translate(22,38) scale(1.2)">' +
        '<ellipse cx="12" cy="15.5" rx="5.5" ry="4.5" fill="#FBF3E4"/>' +
        '<circle cx="6.2" cy="9.5" r="2.3" fill="#FBF3E4"/>' +
        '<circle cx="10.2" cy="6.8" r="2.3" fill="#FBF3E4"/>' +
        '<circle cx="14.2" cy="6.8" r="2.3" fill="#FBF3E4"/>' +
        '<circle cx="18" cy="9.5" r="2.3" fill="#FBF3E4"/>' +
      "</g>" +
      "</svg>";
  };
}(window));
