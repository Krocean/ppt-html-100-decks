/* Deck 003 공통 자료·상태·공유 저장소·확인 식 도우미 */
var NS = "d003.", mem = {};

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

window.D03 = (function () {
  var DATA = {
    meta: {
      program: "2026년도 지역 예비창업 시제품 제작 지원사업",
      agency: "남해해양창업진흥원",
      project: "양식장 야간 수온·용존산소 30분 원격 감시 부표 '해온(HAEON) 2호기'",
      regNo: "2026-예창-0418",
      team: "해온센서팀",
      ceo: "박진호",
      cto: "최수연",
      submitDate: "2026년 4월 10일",
      evalDate: "2026년 4월 24일",
      certNo: "KMT-2026-0184",
      certOrg: "한국해양계측시험센터",
      certDate: "2026.03.18",
      fictionNote: "※ 이 덱의 기관·팀·인물·시험 성적서와 수치는 모두 지어낸 예시입니다.",
      paperSpec: "210mm×297mm(백상지 80g/㎡)"
    },

    rubric: [
      {
        id: "problem",
        no: "1",
        name: "문제 인식",
        sub: "야간 폐사·14시간 공백",
        points: 20,
        pageLabel: "p.4",
        folio: "제4쪽 / 총 15쪽",
        attachLabel: "붙임 4 (13장)",
        gotoSlide: 13,
        gotoText: "붙임 4 면담 기록 열기 (13장) →",
        docTitle: "1. 문제 인식 — 야간 수온 급변과 감시 공백",
        leadBefore: "1-2. 현장 피해 분석: 남해안 가두리(40,000미)에서 야간 수온이 2.3℃ 상승해 용존산소가 3.4 mg/L로 급락하면",
        highlight: "1회 사고로 6,000미(15%)가 폐사해 4,800만 원의 손실이 발생한다.",
        leadAfter: "기존 오전 9시 1회 수동 측정은 야간 14시간 공백이 남으며, 면담 어가 20곳 중 17곳(85%)이 야간 피해를 겪었다.",
        excerptTitle: "붙임 4. 남해안 양식 어가 20곳 면담 발췌",
        excerptRows: [
          ["사전 면담 어가", "20곳 (가두리 11 · 육상·연안 9)"],
          ["야간 피해 경험", "17곳 (85.0%) · 1회 손실 4,800만 원"],
          ["핵심 현장 요구", "야간 30분 자동 감시 · 1분 내 경보"]
        ]
      },
      {
        id: "feasibility",
        no: "2",
        name: "실현 가능성",
        sub: "공인 시험·90일 실증",
        points: 30,
        pageLabel: "p.7",
        folio: "제7쪽 / 총 15쪽",
        attachLabel: "붙임 1·2 (10·11장)",
        gotoSlide: 10,
        gotoText: "붙임 1 공인 성적서 열기 (10장) →",
        docTitle: "2. 실현 가능성 — 시제품 2호기 검증 및 해상 실증",
        leadBefore: "2-2. 공인 시험·실증 근거: 시제품 2호기(HO-B200)는 한국해양계측시험센터 6개 항목 전부를 적합 통과했으며,",
        highlight: "청해군 솔섬 90일 연속 실증에서 4,320회 중 4,285회 수신(99.2%)과 수온 오차 ±0.08℃를 검증했다.",
        leadAfter: "12월 14일 풍랑주의보(파고 2.8m) 구간에도 재전송 12회만으로 무정지 가동을 유지했고, 90일 후 배터리 잔량은 84%였다.",
        excerptTitle: "붙임 1. 시험성적서 제KMT-2026-0184호 핵심 발췌",
        excerptRows: [
          ["수온 / DO 정확도", "±0.08℃ · ±0.14 mg/L (전부 적합)"],
          ["방수 / 염수분무", "IP68 5m 72h 침수 0 · 염수 120h 적합"],
          ["경보 / 90일 실증", "최대 45초 · 4,285/4,320회 (99.2%)"]
        ]
      },
      {
        id: "growth",
        no: "3",
        name: "성장 전략",
        sub: "월 14만 구독·20곳 보급",
        points: 25,
        pageLabel: "p.11",
        folio: "제11쪽 / 총 15쪽",
        attachLabel: "붙임 4 (13장)",
        gotoSlide: 13,
        gotoText: "붙임 4 의향서 집계 열기 (13장) →",
        docTitle: "3. 성장 전략 — 구독 요금제와 첫 해 20곳 보급",
        leadBefore: "3-1. 수익 모델·보급: 480만 원 일시 구매 장벽을 없앤",
        highlight: "월 14만 원 구독 모델(설치비 0원)로 첫 해 20곳 보급 시 누적 매출 2,058만 원을 달성하며 12개월 만에 원가(132만 원)를 회수한다.",
        leadAfter: "사전 면담 어가 20곳 중 14곳(70%)이 월 14만 원 구독 의향서에 서명했고, 의향 어가 평균 수용 가격은 월 15.5만 원이다.",
        excerptTitle: "붙임 4. 구독 수용성 및 분기 매출 요약",
        excerptRows: [
          ["구독 의향서 확보", "20곳 중 14곳 (70%, 평균 15.5만 원)"],
          ["분기 누적 매출", "Q1 168→Q2 588→Q3 1,218→Q4 2,058만"],
          ["대당 수익성", "원가 132만 ÷ 월이익 11만 = 12개월 회수"]
        ]
      },
      {
        id: "team",
        no: "4",
        name: "팀 구성 및 자금 계획",
        sub: "전담팀·5,000만 원 집행",
        points: 25,
        pageLabel: "p.14",
        folio: "제14쪽 / 총 15쪽",
        attachLabel: "붙임 3 (12장)",
        gotoSlide: 12,
        gotoText: "붙임 3 부품 견적서 열기 (12장) →",
        docTitle: "4. 팀 구성 및 자금 계획 — 전담 인력과 예산 집행",
        leadBefore: "4-2. 총사업비 집행: 총사업비 금50,000,000원(정부지원 4,500만 원·자기부담 현금 500만 원) 중",
        highlight: "재료비 1,320만 원(양산형 10대, 대당 132만 원)은 3개 업체 견적서로 단가를 확정했으며 8개월 공정에 맞춰 집행한다.",
        leadAfter: "대표 박진호(양식기사 10년)가 실증·보급을, 최수연(회로 설계 8년)이 금형·KC 인증을 전담한다.",
        excerptTitle: "붙임 3. 시제품 10대 부품 견적 및 5비목 발췌",
        excerptRows: [
          ["총사업비 구성", "지원금 4,500만(90%) + 자부담 500만(10%)"],
          ["10대 재료비", "DO·수온·LoRa·전원·외함 = 1,320만 원"],
          ["외주·인증·보급", "외주 1,800 · 인증 800 · 기자재·보급 1,080만"]
        ]
      }
    ],

    night: {
      times: ["20:00", "22:00", "00:00", "02:30", "04:00", "06:00"],
      alert: {
        temp: [25.8, 26.5, 27.4, 28.1, 27.9, 27.0],
        doVal: [6.4, 5.6, 4.6, 3.4, 3.6, 4.4],
        rate: "15%",
        dead: "6,000미",
        loss: "48,000,000원",
        lossShort: "4,800만 원",
        badge: "고수온 경보 야간 (수온 +2.3℃ 급상승)",
        note: "02:30 DO 3.4 mg/L 급락(위험선 4.0 미만 3시간) → 오전 9시 수동 측정 전 폐사 발생"
      },
      normal: {
        temp: [25.4, 25.2, 25.0, 24.9, 24.8, 24.9],
        doVal: [6.5, 6.4, 6.3, 6.2, 6.2, 6.3],
        rate: "0%",
        dead: "0미",
        loss: "0원",
        lossShort: "0원",
        badge: "정상 야간 (수온 안정 · DO 6.2 mg/L 유지)",
        note: "야간 수온이 완만히 내려가고 용존산소가 6.2 mg/L 이상 유지되어 폐사 위험 없음"
      }
    },

    parts: {
      sensor: {
        title: "수온·용존산소 3단 센서",
        role: "수심 1m·3m·5m 백금측온저항체(PT100)와 광학식 용존산소(DO) 센서로 가두리 층별 수질을 30분마다 동시 측정함.",
        proof: "공인 시험 수온 오차 ±0.08℃(기준 ±0.20℃), DO 오차 ±0.14 mg/L(기준 ±0.30 mg/L) 적합."
      },
      comm: {
        title: "통신부 (LoRa 원격 송신)",
        role: "면허 불필요 저전력 LoRa 통신으로 해상 3km 육상 게이트웨이까지 30분마다(일 48회) 자동 전송하고, 임계치 초과 시 즉시 경보함.",
        proof: "LoRa 3km 경보 지연 평균 38초(최대 45초), 90일 해상 실증 수신율 99.2%(4,285/4,320회)."
      },
      power: {
        title: "전원부 (태양광·인산철)",
        role: "상단 5W 방수 태양광 패널과 저온 내성 인산철(LiFePO4) 배터리를 결합해 무일조 연속 14일간 독립 가동함.",
        proof: "겨울철 90일 해상 실증(2025.11~2026.01) 종료 시점 배터리 잔량 84% 확인."
      },
      coat: {
        title: "방오 코팅·HDPE 외함",
        role: "고밀도 폴리에틸렌(HDPE) 일체형 외함과 실리콘계 방오 코팅으로 파고 충격과 따개비 부착을 막음.",
        proof: "IP68 수심 5m 72시간 침수 0 mL, 염수분무 120시간 이상 없음, 90일 오염 면적 4%(미코팅 38%)."
      }
    },

    periods: [
      { id: "p1", label: "1~30일 (11월)", span: "2025.11.01~11.30", plan: 1440, ok: 1431, miss: 9, rate: "99.4%", note: "초기 계류 장력 조정 및 전원 안정화 완료" },
      { id: "p2", label: "31~60일 (12월)", span: "2025.12.01~12.31", plan: 1440, ok: 1422, miss: 18, rate: "98.8%", note: "12/14 풍랑 파고 2.8m 재전송 12회 무정지" },
      { id: "p3", label: "61~90일 (1월)", span: "2026.01.01~01.29", plan: 1440, ok: 1432, miss: 8, rate: "99.4%", note: "종료 배터리 84%, 따개비 오염 4%(대조 38%)" }
    ],

    trialSeries: [
      { day: "5일", p: "p1", temp: 17.8, rate: 99.6 },
      { day: "10일", p: "p1", temp: 17.2, rate: 99.2 },
      { day: "15일", p: "p1", temp: 16.5, rate: 99.6 },
      { day: "20일", p: "p1", temp: 15.9, rate: 99.2 },
      { day: "25일", p: "p1", temp: 15.4, rate: 99.6 },
      { day: "30일", p: "p1", temp: 14.8, rate: 99.2 },
      { day: "35일", p: "p2", temp: 14.2, rate: 99.2 },
      { day: "40일", p: "p2", temp: 13.7, rate: 98.8 },
      { day: "44일", p: "p2", temp: 13.1, rate: 97.5 },
      { day: "50일", p: "p2", temp: 12.8, rate: 99.2 },
      { day: "55일", p: "p2", temp: 12.4, rate: 98.8 },
      { day: "60일", p: "p2", temp: 12.1, rate: 99.2 },
      { day: "65일", p: "p3", temp: 11.8, rate: 99.6 },
      { day: "70일", p: "p3", temp: 11.5, rate: 99.2 },
      { day: "75일", p: "p3", temp: 11.2, rate: 99.6 },
      { day: "80일", p: "p3", temp: 11.0, rate: 99.2 },
      { day: "85일", p: "p3", temp: 10.9, rate: 99.6 },
      { day: "90일", p: "p3", temp: 10.8, rate: 99.2 }
    ],

    quarters: {
      Q1: { label: "1분기 (1~3개월)", farms: 4, qRev: 168, cumRev: 168, mrr: 56, note: "실증지 인근 청해권 선도 어가 4곳 우선 보급" },
      Q2: { label: "2분기 (4~6개월)", farms: 10, qRev: 420, cumRev: 588, mrr: 140, note: "고수온 대비 청해·남포권 6곳 추가 설치" },
      Q3: { label: "3분기 (7~9개월)", farms: 15, qRev: 630, cumRev: 1218, mrr: 210, note: "하절기 경보 사례 확산으로 다도권 5곳 진입" },
      Q4: { label: "4분기 (10~12개월)", farms: 20, qRev: 840, cumRev: 2058, mrr: 280, note: "완해권 전복·광어 5곳 합류, 연 누적 2,058만 원 달성" }
    },

    team: {
      career: [
        { name: "박진호", role: "대표자 · 양식 현장 총괄", yrs: "양식기사 10년", bullets: ["청해권 해상 가두리 양식장 10년 현장 운영", "어류 양식기사 자격 및 수질 관리 실무 보유", "남해안 어가 20곳 직접 면담·구독 의향 14곳 확보"] },
        { name: "최수연", role: "하드웨어 책임 · 회로·펌웨어", yrs: "임베디드 8년", bullets: ["산업용 저전력 LoRa 계측기 개발 8년 경력", "방수 센서 인터페이스·초저전력 MCU 보드 설계", "KC 전파인증 및 IP68 환경시험 대응 6회 수행"] }
      ],
      proto: [
        { name: "박진호", role: "시제품 2호기 현장 실증 주도", yrs: "90일 실증 완료", bullets: ["솔섬 가두리 실증지(대청수산) 계류 설치·점검", "수심 1m·3m·5m 센서 배치 및 방오 코팅 현장 비교", "어민 스마트폰 경보 문구·큰 글씨 화면 기획"] },
        { name: "최수연", role: "시제품 2호기 설계·공인 시험", yrs: "6항목 적합", bullets: ["PT100·광학 DO 통합 보드 및 태양광 충방전 설계", "한국해양계측시험센터 6개 항목 전수 적합 통과", "12월 풍랑 구간 자동 재전송 펌웨어 안정화"] }
      ],
      plan: [
        { name: "박진호", role: "협약 8개월 보급·운영 총괄", yrs: "1차 10곳 설치", bullets: ["1~4개월: 어가 설치 표준 매뉴얼 및 약정서 확정", "5~6개월: 수조 교정 체계 구축 및 48시간 교체망 정비", "7~8개월: 의향 어가 1차 10곳 시범 설치 및 교정"] },
        { name: "최수연", role: "협약 8개월 양산·인증 총괄", yrs: "10대 양산형", bullets: ["1~2개월: HDPE 방수 외함 금형 감리 및 초도 사출", "2~4개월: 부품 10대분 조달·PCB 조립·방오 처리", "5~6개월: KC 전파인증 및 IP68·염수 재시험 완료"] }
      ]
    },

    budget: [
      { id: "mat", name: "재료비", detail: "양산형 시제품 10대 핵심 부품 (대당 132만 원)", gov: 13200000, self: 0, total: 13200000, pct: "26.4%", note: "붙임 3 견적서 3건으로 단가 확정 (DO·수온·LoRa·배터리·외함)" },
      { id: "out", name: "외주용역비", detail: "방수 금형 1,200만 + 방오 코팅·PCB 조립 600만", gov: 15000000, self: 3000000, total: 18000000, pct: "36.0%", note: "양산용 HDPE 금형 제작 및 전문 방오 코팅 외주 집행" },
      { id: "cert", name: "시험·인증비", detail: "KC 전파인증 450만 + IP68·염수 재시험 350만", gov: 8000000, self: 0, total: 8000000, pct: "16.0%", note: "시판 전 필수 KC 적합성 평가 및 양산 외함 방수 재검증" },
      { id: "equip", name: "기자재·임차비", detail: "수조 교정기 480만 + 해상 실증선 임차 200만", gov: 5800000, self: 1000000, total: 6800000, pct: "13.6%", note: "출고 전 전수 수온·DO 교정 수조 및 해상 설치 선박 임차" },
      { id: "mkt", name: "현장보급비", detail: "어가 20곳 시범 설치 자재·매뉴얼 제작", gov: 3000000, self: 1000000, total: 4000000, pct: "8.0%", note: "계류 로프·게이트웨이 설치 자재 및 어민용 큰 글씨 안내서" }
    ],

    certRows: [
      { no: "1", item: "수온 측정 정확도 (0~35℃)", std: "±0.20℃ 이내", res: "±0.08℃ (평균 편차 0.05℃)", pass: "적합", grp: "acc" },
      { no: "2", item: "용존산소(DO) 정확도", std: "±0.30 mg/L", res: "±0.14 mg/L", pass: "적합", grp: "acc" },
      { no: "3", item: "방수 등급 (수심 5m, 72h)", std: "침수 없음(IP68)", res: "침수 0 mL, 절연 120 MΩ", pass: "적합", grp: "ip68" },
      { no: "4", item: "염수분무 (5% NaCl, 120h)", std: "부식·박리 없음", res: "외함·커넥터 부식 없음", pass: "적합", grp: "salt" },
      { no: "5", item: "원격 경보 지연 (LoRa 3km)", std: "60초 이내", res: "평균 38초 (최대 45초)", pass: "적합", grp: "salt" },
      { no: "6", item: "온도 작동 (-10~+50℃)", std: "24h 정상 송신", res: "48/48회 정상 송신 (100%)", pass: "적합", grp: "acc" }
    ],

    bom: [
      { no: "1", name: "광학식 용존산소(DO) 센서 모듈", vendor: "가온전자부품", qty: "10개", unit: 480000, sum: 4800000, work: "W2" },
      { no: "2", name: "PT100 3단 수온 센서 세트", vendor: "가온전자부품", qty: "10세트", unit: 160000, sum: 1600000, work: "W2" },
      { no: "3", name: "LoRa 통신·MCU 저전력 보드", vendor: "가온전자부품", qty: "10개", unit: 190000, sum: 1900000, work: "W2" },
      { no: "4", name: "인산철 배터리 + 태양광 패널", vendor: "세영배터리", qty: "10세트", unit: 210000, sum: 2100000, work: "W3" },
      { no: "5", name: "HDPE 부표 외함·방수 커넥터", vendor: "동남정밀사출", qty: "10세트", unit: 180000, sum: 1800000, work: "W1" },
      { no: "6", name: "계류 고리·실리콘 방오 코팅재", vendor: "동남정밀사출", qty: "10세트", unit: 100000, sum: 1000000, work: "W3" }
    ],

    gantt: [
      { id: "W1", label: "W1 외함 금형·초도 사출", start: 1, span: 2, note: "품목 5 (1,800,000원) + 외주 금형 1,200만 원" },
      { id: "W2", label: "W2 센서·통신보드 조달", start: 2, span: 2, note: "품목 1·2·3 합계 8,300,000원 발주 및 조립" },
      { id: "W3", label: "W3 전원·방오 10대 조립", start: 3, span: 2, note: "품목 4·6 합계 3,100,000원 통합 조립" },
      { id: "W4", label: "W4 KC·IP68 공인 재시험", start: 5, span: 2, note: "시험·인증비 8,000,000원 (재료비 외 비목)" },
      { id: "W5", label: "W5 1차 어가 10곳 설치", start: 7, span: 2, note: "기자재·현장보급비 10,800,000원 (재료비 외 비목)" }
    ],

    farms: [
      { no: "01", name: "대청수산", area: "청해권", type: "cage", typeName: "가두리", dmg: true, dmgText: "있음 (5,200만)", wtp: 16, intent: true, memo: "90일 실증지, 새벽 경보 신뢰" },
      { no: "02", name: "해솔영어", area: "청해권", type: "cage", typeName: "가두리", dmg: true, dmgText: "있음 (3,800만)", wtp: 15, intent: true, memo: "초기 장비비 부담 없어 찬성" },
      { no: "03", name: "솔섬가두리", area: "청해권", type: "cage", typeName: "가두리", dmg: true, dmgText: "있음 (6,100만)", wtp: 18, intent: true, memo: "2대 동시 설치 희망" },
      { no: "04", name: "해림수산", area: "청해권", type: "cage", typeName: "가두리", dmg: true, dmgText: "있음 (2,900만)", wtp: 14, intent: true, memo: "문자·전화 동시 알림 요청" },
      { no: "05", name: "바다음양식", area: "남포권", type: "cage", typeName: "가두리", dmg: true, dmgText: "있음 (4,400만)", wtp: 15, intent: true, memo: "48시간 무상 교체 조건 호응" },
      { no: "06", name: "은결어장", area: "남포권", type: "cage", typeName: "가두리", dmg: true, dmgText: "있음 (5,000만)", wtp: 16, intent: true, memo: "수심 3m·5m 동시 측정 필요" },
      { no: "07", name: "윤슬해양", area: "남포권", type: "cage", typeName: "가두리", dmg: false, dmgText: "없음", wtp: 12, intent: false, memo: "외해 파고 내구성 추가 확인" },
      { no: "08", name: "백파수산", area: "남포권", type: "cage", typeName: "가두리", dmg: true, dmgText: "있음 (3,600만)", wtp: 15, intent: true, memo: "기존 수입 장비 수리비 불만" },
      { no: "09", name: "서포가두리", area: "다도권", type: "cage", typeName: "가두리", dmg: true, dmgText: "있음 (4,900만)", wtp: 17, intent: true, memo: "7월 고수온 전 조기 설치 희망" },
      { no: "10", name: "물결수산", area: "다도권", type: "cage", typeName: "가두리", dmg: true, dmgText: "있음 (3,100만)", wtp: 14, intent: true, memo: "스마트폰 큰 글씨 화면 요청" },
      { no: "11", name: "만호양식", area: "다도권", type: "cage", typeName: "가두리", dmg: true, dmgText: "있음 (4,100만)", wtp: 13, intent: false, memo: "월 12만 원 이하 계약 검토" },
      { no: "12", name: "푸른전복", area: "완해권", type: "land", typeName: "육상·연안", dmg: true, dmgText: "있음 (4,500만)", wtp: 16, intent: true, memo: "전복 야간 산소 급락 대비" },
      { no: "13", name: "은파수산", area: "완해권", type: "land", typeName: "육상·연안", dmg: true, dmgText: "있음 (3,300만)", wtp: 15, intent: true, memo: "배터리 3개월 유지 높이 평가" },
      { no: "14", name: "동백수산", area: "완해권", type: "land", typeName: "육상·연안", dmg: true, dmgText: "있음 (2,800만)", wtp: 14, intent: true, memo: "계절별 수온 기록 보관 희망" },
      { no: "15", name: "노을광어", area: "완해권", type: "land", typeName: "육상·연안", dmg: false, dmgText: "없음", wtp: 11, intent: false, memo: "육상 유선 센서 이미 보유" },
      { no: "16", name: "별빛양식", area: "완해권", type: "land", typeName: "육상·연안", dmg: true, dmgText: "있음 (5,500만)", wtp: 17, intent: true, memo: "정전 시 독립 전원 기능 주목" },
      { no: "17", name: "갯내음수산", area: "청해권", type: "land", typeName: "육상·연안", dmg: true, dmgText: "있음 (2,600만)", wtp: 13, intent: false, memo: "1년 약정 기간 단축 원함" },
      { no: "18", name: "해오름전복", area: "남포권", type: "land", typeName: "육상·연안", dmg: true, dmgText: "있음 (3,900만)", wtp: 15, intent: true, memo: "이웃 어가와 공동 구독 문의" },
      { no: "19", name: "물보라수산", area: "다도권", type: "land", typeName: "육상·연안", dmg: true, dmgText: "있음 (2,400만)", wtp: 13, intent: false, memo: "여름철 4개월 단기 대여 선호" },
      { no: "20", name: "파도어장", area: "다도권", type: "land", typeName: "육상·연안", dmg: false, dmgText: "없음", wtp: 11, intent: false, memo: "올해 신규 설비 예산 미편성" }
    ]
  };

  function emptyAnswered() {
    return { problem: false, feasibility: false, growth: false, team: false };
  }

  function normAnswered(obj) {
    var out = emptyAnswered();
    if (obj && typeof obj === "object") {
      ["problem", "feasibility", "growth", "team"].forEach(function (k) {
        out[k] = !!obj[k];
      });
    }
    return out;
  }

  function fmtWon(n) {
    return Number(n).toLocaleString("ko-KR") + "원";
  }

  function fmtTime(sec) {
    var s = Math.max(0, Math.min(600, Math.floor(Number(sec) || 0)));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return (m < 10 ? "0" : "") + m + ":" + (r < 10 ? "0" : "") + r;
  }

  var api = {
    DATA: DATA,
    lastGoto: 0,
    fmtWon: fmtWon,
    fmtTime: fmtTime,
    emptyAnswered: emptyAnswered,
    normAnswered: normAnswered,

    go: function (n) {
      api.lastGoto = n;
      try {
        if (window.pptHtml && typeof window.pptHtml.gotoSlide === "function") {
          window.pptHtml.gotoSlide(n);
        }
      } catch (e) { }
    },

    markFromEvidence: function (itemId) {
      return api.store.markFromEvidence(itemId);
    },

    store: {
      readAnswered: function () {
        return normAnswered(shGet("answered", null));
      },
      writeAnswered: function (map) {
        shSet("answered", normAnswered(map));
      },
      markFromEvidence: function (itemId) {
        var cur = normAnswered(shGet("answered", null));
        if (cur.hasOwnProperty(itemId)) {
          cur[itemId] = true;
          shSet("answered", cur);
        }
        shSet("openItem", itemId);
        api.go(9);
      }
    },

    ok: function () {
      var doc = document.documentElement;
      var ov = doc.scrollWidth > 1280 || doc.scrollHeight > 720;
      var allowSel = ".doc-form-code, .doc-fiction-note, .doc-page-num, .stamp-sub, .binder-tab, .ph-dock, .ph-dock *, .ph-shade, .ph-picker, .ph-picker *, .ph-editbar, .ph-editbar *, .ph-pen, .ph-hint";
      var small = 0, clip = 0, nodes = document.body.querySelectorAll("*"), i, el, cs, node, hasTxt;
      for (i = 0; i < nodes.length; i++) {
        el = nodes[i];
        if (el.namespaceURI === "http://www.w3.org/2000/svg") { continue; }
        if (/^(SCRIPT|STYLE|NOSCRIPT|BR|HR)$/i.test(el.tagName)) { continue; }
        if (el.closest && el.closest(allowSel)) { continue; }
        if (el.offsetWidth === 0 && el.offsetHeight === 0) { continue; }
        hasTxt = false;
        for (node = el.firstChild; node; node = node.nextSibling) {
          if (node.nodeType === 3 && /\S/.test(node.nodeValue)) { hasTxt = true; break; }
        }
        cs = window.getComputedStyle(el);
        if (hasTxt && parseFloat(cs.fontSize) < 17.9) { small++; }
        if (cs.whiteSpace === "nowrap" && (cs.overflowX === "hidden" || cs.overflow === "hidden")) {
          if (el.scrollWidth > el.clientWidth + 2) { clip++; }
        }
      }
      var err = window.__ihErr ? window.__ihErr.length : 0;
      if (!ov && small === 0 && clip === 0 && err === 0) { return "ok=true"; }
      return "overflow=" + ov + ";small=" + small + ";clip=" + clip + ";err=" + err;
    }
  };

  return api;
}());
