/* Deck 028 common data, storage, 3D rig builder, and probe helpers */
(function (window, document) {
  "use strict";
  var NS = "d028.";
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

  var LAYERS = [
    { id: 1, key: "glass", name: "무광 미세 에칭 유리", mm: 0.55, share: "9.3%", spec: "반사율 4.2% · 거칠기 Ra 1.4 µm", desc: "연필심이 사각거리는 마찰을 만드는 최상단 표면입니다." },
    { id: 2, key: "oca", name: "광학 점착층", mm: 0.15, share: "2.5%", spec: "공기층 0.00 mm · 시차 0.70 mm", desc: "유리와 잉크 사이 공기를 없애 펜 끝이 뜨지 않습니다." },
    { id: 3, key: "eink", name: "마이크로캡슐 전자잉크", mm: 0.65, share: "11.0%", spec: "10.8형 · 2480×1860 · 287 ppi", desc: "전기를 끊어도 쓴 글자를 그대로 붙잡는 무백라이트 화면입니다." },
    { id: 4, key: "emr", name: "전자기 필기 감응판", mm: 0.45, share: "7.6%", spec: "4096 필압 · 기울기 ±60° · 14 ms", desc: "배터리 없는 서엽 붓대의 움직임을 14밀리초 만에 읽습니다." },
    { id: 5, key: "pcb", name: "저전력 두뇌 기판", mm: 0.95, share: "16.1%", spec: "대기 0.08 mW · 절전 0.3초 · 64 GB", desc: "펜을 떼면 0.3초 만에 잠들고 노트 48,000쪽을 담습니다." },
    { id: 6, key: "battery", name: "대면적 얇은 배터리", mm: 2.10, share: "35.6%", spec: "3,800 mAh · 하루 2시간 21일(3주)", desc: "일곱 겹 중 가장 두꺼운 층에 3주 치 전력을 채웠습니다." },
    { id: 7, key: "chassis", name: "절삭 알루미늄 뒷판", mm: 1.05, share: "17.8%", spec: "6000계 일체 가공 · 4종 무광 마감", desc: "5.9mm 두께에서도 휘지 않도록 뒷판 통째로 깎았습니다." }
  ];

  var FINISHES = {
    obsidian: { id: "obsidian", name: "먹돌", sub: "무광 흑색 알루미늄", bezel: "#1E2025", edge: "#3C4048", back: "#25282E", etch: "#9CA2AE", swatch: "#2A2D34" },
    porcelain: { id: "porcelain", name: "백자", sub: "따뜻한 회백색 알루미늄", bezel: "#DEDAD1", edge: "#B8B3A8", back: "#CFCBC1", etch: "#4E4B45", swatch: "#D8D4CB" },
    pine: { id: "pine", name: "솔잎", sub: "깊은 숲빛 알루미늄", bezel: "#213029", edge: "#3E5449", back: "#2A3B33", etch: "#9EB5A8", swatch: "#2E4238" },
    terracotta: { id: "terracotta", name: "적토", sub: "구운 흙빛 알루미늄", bezel: "#442A24", edge: "#744B41", back: "#57372F", etch: "#CFA99E", swatch: "#633F36" }
  };
  var FINISH_ORDER = ["obsidian", "porcelain", "pine", "terracotta"];

  var OPTICS = {
    15: { gloss: 94, matte: 18 },
    35: { gloss: 86, matte: 16 },
    55: { gloss: 78, matte: 15 },
    75: { gloss: 91, matte: 21 }
  };

  function glareDrop(ang) {
    var o = OPTICS[ang] || OPTICS[35];
    return Math.round((1 - o.matte / o.gloss) * 100);
  }

  function sumThickness() {
    var s = 0, i;
    for (i = 0; i < LAYERS.length; i++) { s += Math.round(LAYERS[i].mm * 100); }
    return s / 100;
  }

  function calcBattery(hours) {
    var h = Math.max(0.5, Math.min(6.0, Math.round(Number(hours) * 2) / 2));
    var daily = 10 + 85 * h;
    var days = Math.floor(3800 / daily);
    var w = Math.floor(days / 7);
    var r = days % 7;
    var weeks = r === 0 ? (w + "주") : (w + "주 " + r + "일");
    var charges = Math.floor(365 / days);
    var saved = 365 - charges;
    return { hours: h, daily: daily, days: days, weeks: weeks, charges: charges, saved: saved };
  }

  function validFinish(id) {
    return FINISHES.hasOwnProperty(id) ? id : "obsidian";
  }

  function applyFinishVars(el, finId) {
    var f = FINISHES[validFinish(finId)];
    el.style.setProperty("--fin-bezel", f.bezel);
    el.style.setProperty("--fin-edge", f.edge);
    el.style.setProperty("--fin-back", f.back);
    el.style.setProperty("--fin-etch", f.etch);
  }

  function normYaw(v) {
    var n = ((v + 180) % 360 + 360) % 360 - 180;
    return n === -180 ? 180 : n;
  }

  /* Crisp vector artwork for closed slab & 7 exploded plates */
  function frontScreenSVG() {
    return (
      '<svg viewBox="0 0 244 314" width="244" height="314" class="lp-svg">' +
      '<rect x="14" y="16" width="216" height="274" rx="4" fill="#EBE6DC" stroke="#121317" stroke-width="1"/>' +
      '<line x1="28" y1="42" x2="216" y2="42" stroke="#C9C2B5" stroke-width="1"/>' +
      '<text x="28" y="34" font-size="9.5" fill="#4A4741" font-family="Noto Serif KR, serif" data-decor="1">3월 18일 · 설계 노트</text>' +
      '<text x="216" y="34" text-anchor="end" font-size="8.5" fill="#6A655D" data-decor="1">98% · 21일</text>' +
      '<g stroke="#D5CFC3" stroke-width="0.7">' +
      '<line x1="28" y1="68" x2="216" y2="68"/><line x1="28" y1="92" x2="216" y2="92"/>' +
      '<line x1="28" y1="116" x2="216" y2="116"/><line x1="28" y1="140" x2="216" y2="140"/>' +
      '<line x1="28" y1="164" x2="216" y2="164"/><line x1="28" y1="188" x2="216" y2="188"/>' +
      '<line x1="28" y1="212" x2="216" y2="212"/><line x1="28" y1="236" x2="216" y2="236"/>' +
      '<line x1="28" y1="260" x2="216" y2="260"/></g>' +
      '<text x="30" y="63" font-size="11" fill="#1C1B18" font-family="Noto Serif KR, serif" data-decor="1">종이는 충전하지 않는다.</text>' +
      '<text x="30" y="87" font-size="10" fill="#2F2D28" font-family="Noto Serif KR, serif" data-decor="1">5.9mm 안에 일곱 겹을 모으다</text>' +
      '<g fill="none" stroke="#2B2925" stroke-width="1.2" stroke-linecap="round">' +
      '<path d="M46 130 L118 112 L192 130 L120 148 Z"/>' +
      '<path d="M46 146 L120 164 L192 146"/>' +
      '<path d="M46 162 L120 180 L192 162"/>' +
      '<path d="M46 178 L120 196 L192 178" stroke="#8C5E1A" stroke-width="1.8"/>' +
      '<path d="M46 194 L120 212 L192 194"/>' +
      '<path d="M36 232 Q74 224 108 232 T178 228" stroke="#3D3A34" stroke-width="1.1"/></g>' +
      '<text x="122" y="278" text-anchor="middle" font-size="8.5" fill="#6A655D" data-decor="1">0.70 mm 시차 · 287 ppi · 무백라이트</text>' +
      '<rect x="106" y="299" width="32" height="3" rx="1.5" fill="var(--fin-etch)" opacity="0.7"/>' +
      '</svg>'
    );
  }

  function backPlateSVG() {
    return (
      '<svg viewBox="0 0 244 314" width="244" height="314" class="lp-svg">' +
      '<rect x="7" y="7" width="230" height="300" rx="9" fill="none" stroke="var(--fin-etch)" stroke-opacity="0.28" stroke-width="1"/>' +
      '<circle cx="24" cy="24" r="3.5" fill="var(--fin-etch)" fill-opacity="0.35"/>' +
      '<circle cx="220" cy="24" r="3.5" fill="var(--fin-etch)" fill-opacity="0.35"/>' +
      '<circle cx="24" cy="290" r="3.5" fill="var(--fin-etch)" fill-opacity="0.35"/>' +
      '<circle cx="220" cy="290" r="3.5" fill="var(--fin-etch)" fill-opacity="0.35"/>' +
      '<g fill="none" stroke="var(--fin-etch)" stroke-width="1.4" transform="translate(122 132)">' +
      '<path d="M-22 10 Q0 -26 22 10 Q0 22 -22 10 Z"/>' +
      '<line x1="0" y1="-12" x2="0" y2="18"/></g>' +
      '<text x="122" y="176" text-anchor="middle" font-size="13" font-weight="700" fill="var(--fin-etch)" data-decor="1">서엽 5.9</text>' +
      '<text x="122" y="274" text-anchor="middle" font-size="9" fill="var(--fin-etch)" data-decor="1">5.9 mm · 348 g · 묵지공작소</text>' +
      '<text x="122" y="288" text-anchor="middle" font-size="8" fill="var(--fin-etch)" fill-opacity="0.75" data-decor="1">6000 SERIES ANODIZED ALUMINUM</text>' +
      '</svg>'
    );
  }

  function penSVG() {
    return (
      '<svg viewBox="0 0 10 274" width="10" height="274">' +
      '<rect x="1" y="6" width="8" height="244" rx="4" fill="var(--fin-bezel)" stroke="var(--fin-edge)" stroke-width="1"/>' +
      '<rect x="1.5" y="24" width="7" height="4" fill="#E5B25D"/>' +
      '<polygon points="1.5,250 8.5,250 5,270" fill="#2A2D34" stroke="var(--fin-edge)" stroke-width="0.8"/>' +
      '<circle cx="5" cy="270" r="1.2" fill="#E5B25D"/>' +
      '</svg>'
    );
  }

  function layerArtSVG(id) {
    var inner = "";
    if (id === 1) {
      inner = '<g class="lp-art">' +
        '<rect x="14" y="16" width="216" height="282" rx="6" fill="none" stroke="#8594AD" stroke-width="1"/>' +
        '<line x1="28" y1="68" x2="112" y2="26" stroke="#B6C4DC" stroke-width="1.2" stroke-opacity="0.5"/>' +
        '<line x1="28" y1="98" x2="152" y2="36" stroke="#B6C4DC" stroke-width="1" stroke-opacity="0.35"/>' +
        '<line x1="100" y1="282" x2="216" y2="224" stroke="#B6C4DC" stroke-width="1" stroke-opacity="0.35"/>' +
        '<text x="122" y="164" text-anchor="middle" font-size="11" fill="#D5DFEE" data-decor="1">ETCHED GLASS</text>' +
        '<text x="122" y="184" text-anchor="middle" font-size="10" fill="#9FB0C9" data-decor="1">0.55 mm · Ra 1.4 µm</text></g>';
    } else if (id === 2) {
      inner = '<g class="lp-art">' +
        '<rect x="18" y="20" width="208" height="274" rx="4" fill="none" stroke="#7FB5A6" stroke-width="1.5" stroke-dasharray="6 4"/>' +
        '<line x1="122" y1="124" x2="122" y2="190" stroke="#7FB5A6" stroke-width="1"/>' +
        '<line x1="88" y1="157" x2="156" y2="157" stroke="#7FB5A6" stroke-width="1"/>' +
        '<text x="122" y="220" text-anchor="middle" font-size="10" fill="#A6D4C7" data-decor="1">OPTICAL BOND · 0.15 mm</text></g>';
    } else if (id === 3) {
      inner = '<g class="lp-art">' +
        '<line x1="26" y1="62" x2="218" y2="62" stroke="#C5BEB0" stroke-width="1"/>' +
        '<line x1="26" y1="92" x2="218" y2="92" stroke="#D1CABE" stroke-width="0.9"/>' +
        '<line x1="26" y1="122" x2="218" y2="122" stroke="#D1CABE" stroke-width="0.9"/>' +
        '<line x1="26" y1="152" x2="218" y2="152" stroke="#D1CABE" stroke-width="0.9"/>' +
        '<line x1="26" y1="182" x2="218" y2="182" stroke="#D1CABE" stroke-width="0.9"/>' +
        '<line x1="26" y1="212" x2="218" y2="212" stroke="#D1CABE" stroke-width="0.9"/>' +
        '<path d="M40 144 Q90 124 132 146 T202 138" fill="none" stroke="#1E1D19" stroke-width="1.6"/>' +
        '<text x="122" y="256" text-anchor="middle" font-size="10.5" fill="#2A2824" data-decor="1">E-INK 287 ppi · 0.65 mm</text></g>';
    } else if (id === 4) {
      inner = '<g class="lp-art" stroke="#C79A4E" fill="none" stroke-width="0.9">' +
        '<rect x="20" y="24" width="204" height="266" rx="4"/>' +
        '<line x1="20" y1="68" x2="224" y2="68"/><line x1="20" y1="112" x2="224" y2="112"/>' +
        '<line x1="20" y1="156" x2="224" y2="156"/><line x1="20" y1="200" x2="224" y2="200"/>' +
        '<line x1="20" y1="244" x2="224" y2="244"/>' +
        '<line x1="62" y1="24" x2="62" y2="290"/><line x1="102" y1="24" x2="102" y2="290"/>' +
        '<line x1="142" y1="24" x2="142" y2="290"/><line x1="182" y1="24" x2="182" y2="290"/>' +
        '<text x="122" y="262" text-anchor="middle" stroke="none" fill="#E5B25D" font-size="10" data-decor="1">EMR COIL · 4096 · 0.45 mm</text></g>';
    } else if (id === 5) {
      inner = '<g class="lp-art">' +
        '<rect x="22" y="24" width="200" height="266" rx="4" fill="none" stroke="#4D7063" stroke-width="1"/>' +
        '<rect x="86" y="106" width="72" height="72" rx="4" fill="#0E1211" stroke="#E5B25D" stroke-width="1.4"/>' +
        '<text x="122" y="146" text-anchor="middle" font-size="10" fill="#E5B25D" data-decor="1">MK-E1</text>' +
        '<rect x="38" y="48" width="44" height="30" rx="2" fill="#0E1211" stroke="#6E9487" stroke-width="1"/>' +
        '<rect x="162" y="206" width="44" height="50" rx="2" fill="#0E1211" stroke="#6E9487" stroke-width="1"/>' +
        '<path d="M86 124 H48 V78 M158 156 H184 V206 M122 178 V254 H162" fill="none" stroke="#C79A4E" stroke-width="1.2"/>' +
        '<text x="114" y="274" text-anchor="middle" font-size="10" fill="#9BBCAE" data-decor="1">MAIN PCB · 64 GB · 0.95 mm</text></g>';
    } else if (id === 6) {
      inner = '<g class="lp-art">' +
        '<rect x="20" y="26" width="204" height="122" rx="6" fill="#2A303A" stroke="#9AA5B8" stroke-width="1.2"/>' +
        '<rect x="20" y="160" width="204" height="118" rx="6" fill="#2A303A" stroke="#9AA5B8" stroke-width="1.2"/>' +
        '<rect x="104" y="278" width="36" height="16" rx="2" fill="#E5B25D"/>' +
        '<text x="156" y="82" text-anchor="middle" font-size="14" font-weight="700" fill="#F2EFE9" data-decor="1">3,800 mAh</text>' +
        '<text x="156" y="104" text-anchor="middle" font-size="10.5" fill="#E5B25D" data-decor="1">2.10 mm · 35.6%</text>' +
        '<text x="156" y="214" text-anchor="middle" font-size="12.5" font-weight="700" fill="#F2EFE9" data-decor="1">21일 (3주)</text>' +
        '<text x="156" y="236" text-anchor="middle" font-size="10" fill="#B4B0A8" data-decor="1">DUAL-CELL LI-PO</text></g>';
    } else {
      inner = '<g class="lp-art">' +
        '<rect x="14" y="16" width="216" height="282" rx="8" fill="none" stroke="var(--fin-etch)" stroke-width="1.4"/>' +
        '<rect x="28" y="34" width="188" height="112" rx="4" fill="none" stroke="var(--fin-etch)" stroke-opacity="0.45" stroke-width="1"/>' +
        '<rect x="28" y="158" width="188" height="112" rx="4" fill="none" stroke="var(--fin-etch)" stroke-opacity="0.45" stroke-width="1"/>' +
        '<rect x="106" y="288" width="32" height="8" rx="3" fill="#0B0C0E" stroke="var(--fin-etch)" stroke-width="0.9"/>' +
        '<text x="122" y="218" text-anchor="middle" font-size="10.5" fill="var(--fin-etch)" data-decor="1">6000 ALUMINUM · 1.05 mm</text></g>';
    }
    return '<svg viewBox="0 0 244 314" width="244" height="314" class="lp-svg">' + inner + '</svg>';
  }

  function buildRig(container, opts) {
    opts = opts || {};
    var scene = document.createElement("div");
    scene.className = "rig-scene";
    scene.innerHTML =
      '<svg class="rig-grid-bg" viewBox="0 0 760 460" preserveAspectRatio="none">' +
      '<line x1="380" y1="24" x2="380" y2="436" stroke="#1E2129" stroke-width="1"/>' +
      '<line x1="24" y1="230" x2="736" y2="230" stroke="#1E2129" stroke-width="1"/>' +
      '<circle cx="380" cy="230" r="158" fill="none" stroke="#1B1E26" stroke-width="1"/>' +
      '</svg>' +
      '<div class="rig-rotator">' +
      '  <div class="rig-slab">' +
      '    <div class="slab-face slab-front">' + frontScreenSVG() + '</div>' +
      '    <div class="slab-face slab-back">' + backPlateSVG() + '</div>' +
      '    <div class="slab-face slab-right"><span class="edge-pwr"></span><span class="edge-rail"></span></div>' +
      '    <div class="slab-face slab-left"></div>' +
      '    <div class="slab-face slab-top"></div>' +
      '    <div class="slab-face slab-bottom"><span class="edge-screw"></span><span class="edge-usbc"></span><span class="edge-led"></span><span class="edge-screw"></span></div>' +
      '    <div class="slab-pen">' + penSVG() + '</div>' +
      '  </div>' +
      '  <div class="rig-layers"></div>' +
      '</div>';

    var layersBox = scene.querySelector(".rig-layers");
    var plates = [];
    var i, p;
    for (i = 0; i < LAYERS.length; i++) {
      p = document.createElement("div");
      p.className = "lplate";
      p.setAttribute("data-layer", String(i + 1));
      p.innerHTML = '<span class="lp-num">' + (i + 1) + '</span>' + layerArtSVG(i + 1);
      layersBox.appendChild(p);
      plates.push(p);
    }
    container.appendChild(scene);

    var rotator = scene.querySelector(".rig-rotator");

    function apply(st) {
      var rx = st.rx || 0;
      var ry = st.ry || 0;
      var sp = Math.max(0, Math.min(100, st.spread || 0));
      var ly = st.layer || 0;
      var fin = validFinish(st.finish || "obsidian");
      applyFinishVars(scene, fin);

      if (sp > 0) {
        scene.classList.add("is-exploded");
        var f = sp / 100;
        var erx = 56 * f + rx * (1 - f);
        var ery = ry * (1 - f);
        var erz = -28 * f;
        rotator.style.transform =
          "translate3d(-52px, 14px, -40px) rotateX(" + erx.toFixed(1) + "deg) rotateY(" + ery.toFixed(1) + "deg) rotateZ(" + erz.toFixed(1) + "deg)";
        for (var idx = 0; idx < plates.length; idx++) {
          var lid = idx + 1;
          var z = (3 - idx) * 32 * f;
          var pull = ly === lid ? 132 : 0;
          plates[idx].style.transform = "translate3d(" + pull + "px, 0px, " + z.toFixed(1) + "px)";
          plates[idx].classList.toggle("is-active", ly === lid);
          plates[idx].classList.toggle("is-muted", ly > 0 && ly !== lid);
        }
      } else {
        scene.classList.remove("is-exploded");
        rotator.style.transform =
          "translateZ(-5px) rotateX(" + rx.toFixed(1) + "deg) rotateY(" + ry.toFixed(1) + "deg)";
      }
    }

    /* Pointer drag with >4px capture threshold (deck-rules.md sec 5) */
    var drag = { down: false, active: false, id: 0, x0: 0, y0: 0, lx: 0, ly: 0 };
    var suppressClick = false;
    scene.addEventListener("pointerdown", function (e) {
      if (e.button !== undefined && e.button !== 0) { return; }
      suppressClick = false;
      drag.down = true;
      drag.active = false;
      drag.id = e.pointerId || 0;
      drag.x0 = drag.lx = e.clientX;
      drag.y0 = drag.ly = e.clientY;
    });
    scene.addEventListener("pointermove", function (e) {
      if (!drag.down) { return; }
      var dx0 = e.clientX - drag.x0;
      var dy0 = e.clientY - drag.y0;
      if (!drag.active && Math.hypot(dx0, dy0) > 4) {
        drag.active = true;
        scene.classList.add("is-dragging");
        try { if (scene.setPointerCapture && drag.id) { scene.setPointerCapture(drag.id); } } catch (err) { }
      }
      if (drag.active) {
        var dx = e.clientX - drag.lx;
        var dy = e.clientY - drag.ly;
        drag.lx = e.clientX;
        drag.ly = e.clientY;
        if (opts.onDrag) { opts.onDrag(dx, dy); }
      }
    });
    function finishDrag(e, isCancel) {
      if (!drag.down) { return; }
      var wasActive = drag.active;
      drag.down = false;
      drag.active = false;
      scene.classList.remove("is-dragging");
      try { if (scene.releasePointerCapture && drag.id) { scene.releasePointerCapture(drag.id); } } catch (err) { }
      if (wasActive) {
        suppressClick = true;
        if (opts.onDragEnd) { opts.onDragEnd(); }
      } else if (!isCancel && opts.onPlateClick && e) {
        var pl = e.target && e.target.closest ? e.target.closest(".lplate") : null;
        if (!pl && e.clientX !== undefined) {
          var hit = document.elementFromPoint(e.clientX, e.clientY);
          pl = hit && hit.closest ? hit.closest(".lplate") : null;
        }
        if (pl) {
          suppressClick = true;
          opts.onPlateClick(Number(pl.getAttribute("data-layer")));
        }
      }
    }
    scene.addEventListener("pointerup", function (e) { finishDrag(e, false); });
    scene.addEventListener("pointercancel", function (e) { finishDrag(e, true); });

    /* Direct click handler for synthetic click probes / keyboard activation */
    layersBox.addEventListener("click", function (e) {
      if (suppressClick) { suppressClick = false; return; }
      var pl = e.target && e.target.closest ? e.target.closest(".lplate") : null;
      if (pl && opts.onPlateClick) { opts.onPlateClick(Number(pl.getAttribute("data-layer"))); }
    });

    return {
      scene: scene,
      apply: apply,
      cancelDrag: function () { finishDrag(null, true); },
      isDragging: function () { return drag.active; }
    };
  }

  /* Probe helpers */
  function tap(sel) {
    var el = typeof sel === "string" ? document.querySelector(sel) : sel;
    if (!el) { return false; }
    el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    return true;
  }

  function findBy(cls, attr, val) {
    var list = document.querySelectorAll(cls);
    for (var i = 0; i < list.length; i++) {
      if (list[i].getAttribute(attr) === String(val)) { return list[i]; }
    }
    return null;
  }

  function tapBy(cls, attr, val) {
    return tap(findBy(cls, attr, val));
  }

  function jitterBy(cls, attr, val, dx, dy) {
    return jitterClick(findBy(cls, attr, val), dx, dy);
  }

  function jitterClick(sel, dx, dy) {
    var el = typeof sel === "string" ? document.querySelector(sel) : sel;
    if (!el) { return false; }
    var r = el.getBoundingClientRect();
    var cx = Math.round(r.left + r.width / 2);
    var cy = Math.round(r.top + r.height / 2);
    el.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, clientX: cx, clientY: cy, pointerId: 1, button: 0 }));
    el.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, clientX: cx + (dx || 0), clientY: cy + (dy || 0), pointerId: 1 }));
    el.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, clientX: cx + (dx || 0), clientY: cy + (dy || 0), pointerId: 1, button: 0 }));
    return true;
  }

  function probeBounds() {
    var de = document.documentElement;
    if (de.scrollWidth > 1280 || de.scrollHeight > 720) { return false; }
    var nodes = document.querySelectorAll(".kn-top, .kn-h1, .kn-bar, .kn-stage, .chk-box");
    for (var i = 0; i < nodes.length; i++) {
      var r = nodes[i].getBoundingClientRect();
      if (r.width === 0 && r.height === 0) { continue; }
      if (r.left < -1 || r.top < -1 || r.right > 1281 || r.bottom > 721) { return false; }
    }
    return true;
  }

  function probeSmallText() {
    var all = document.body.querySelectorAll("*");
    var count = 0;
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el.closest(".ph-dock, .ph-editbar, .ph-picker, .ph-hint, [data-decor='1']")) { continue; }
      var hasText = false;
      for (var c = 0; c < el.childNodes.length; c++) {
        if (el.childNodes[c].nodeType === 3 && el.childNodes[c].nodeValue.trim().length > 0) {
          hasText = true;
          break;
        }
      }
      if (!hasText) { continue; }
      var cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") { continue; }
      var fs = parseFloat(cs.fontSize);
      if (fs < 17.5) { count++; }
    }
    return count;
  }

  function probeOverlap(selA, selB) {
    var a = document.querySelector(selA);
    var b = document.querySelector(selB);
    if (!a || !b) { return 0; }
    var ra = a.getBoundingClientRect();
    var rb = b.getBoundingClientRect();
    var hit = !(ra.right <= rb.left + 1 || ra.left >= rb.right - 1 || ra.bottom <= rb.top + 1 || ra.top >= rb.bottom - 1);
    return hit ? 1 : 0;
  }

  window.K28 = {
    DATA: { LAYERS: LAYERS, FINISHES: FINISHES, FINISH_ORDER: FINISH_ORDER },
    OPTICS: OPTICS,
    glareDrop: glareDrop,
    sumThickness: sumThickness,
    calcBattery: calcBattery,
    validFinish: validFinish,
    applyFinishVars: applyFinishVars,
    normYaw: normYaw,
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    buildRig: buildRig,
    tap: tap,
    tapBy: tapBy,
    jitterClick: jitterClick,
    jitterBy: jitterBy,
    probeBounds: probeBounds,
    probeSmallText: probeSmallText,
    probeOverlap: probeOverlap
  };
}(window, document));
