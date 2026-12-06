/* Deck 037 공통 자료·공유 저장소·검증 도우미 */
(function () {
  var NS = "d037.";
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
    meta: {
      company: "(주)한결홈케어",
      dept: "고객운영본부 고객지원팀",
      part: "고충·기술상담 파트장",
      presenter: "오현석 과장",
      empId: "HK-2019-0412",
      reviewDate: "2026년 11월 20일",
      goalDate: "2025년 1월 15일",
      approver: "김도현 고객지원팀장",
      disclaimer: "※ 이 덱의 회사명·인물·공문·수치는 승진 심사 발표 구성을 위해 지어낸 예시입니다."
    },
    issues: [
      {
        id: 1,
        no: "쟁점 01",
        title: "목표를 채웠는가",
        question: "지원 부서 성과를 객관 숫자로 검증할 수 있는가",
        summary: "확정 목표 5건 중 4건 달성, 1건 미달",
        verdict: "판단: 작년 1월 합의된 목표 5건 가운데 4건을 기준 이상으로 달성했고, 미달 1건은 원인과 재발 방지 기록을 함께 제출합니다.",
        notes: "핵심 근거: 3장 목표 원문표 · 4장 증거 원장(주1~주12) · 8장 목표 5 미달 소명서",
        goSlide: 3,
        goLabel: "3장 목표 원문 보기 →"
      },
      {
        id: 2,
        no: "쟁점 02",
        title: "본인의 기여인가",
        question: "팀 실적이나 자기 평가가 아니라 개인 기록인가",
        summary: "실명 공문·직접 종결 412건·독립 QA",
        verdict: "판단: 본인 평가와 동료 진술을 모두 제외해도, 실명 고객 공문과 개인 사번이 찍힌 전산 원장이 목표 4개에 남습니다.",
        notes: "핵심 근거: 4장 엄격도 3~4단계 · 6장 새빛메디컬 공문(주4) · 7장 후임 독립 QA(주7)",
        goSlide: 4,
        goLabel: "4장 증거 걸러 보기 →"
      },
      {
        id: 3,
        no: "쟁점 03",
        title: "차장의 일인가",
        question: "단순 실무가 아니라 구조 개선·대외 총괄인가",
        summary: "시스템 자동화·186대 방어·후임 3인 육성",
        verdict: "판단: 차장 직급 기준표의 핵심 요건 셋(성과 창출·대외 총괄·후배 육성)이 수정 불가 시스템 기록만으로 충족됩니다.",
        notes: "핵심 근거: 5장 재문의 구조 개선(주1) · 6장 186대 연장(주4) · 10장 직급 기준표",
        goSlide: 10,
        goLabel: "10장 직급 기준표 보기 →"
      }
    ],
    goals: [
      {
        id: "G1",
        text: "7일 내 동일 기기 재문의 비율을 15.0% 이하로 낮춘다",
        base: "18.4%",
        target: "15.0% 이하",
        actual: "11.8% (-6.6%p)",
        pass: true,
        formula: "산식: 종결 후 7일 내 동일 고객·동일 기기번호 재접수 건수 ÷ 분기 전체 종결 건수 × 100 (HK-CSMS 자동 집계)",
        notes: "대응 증거: 주1(시스템 기록), 주2(동료의 말), 주3(내 말) — 엄격도 4단계에서도 주1 유지",
        goSlide: 5,
        goLabel: "5장 시스템 기록 확인 →"
      },
      {
        id: "G2",
        text: "법인 재계약률 95.0% 이상, 100대 이상 이탈 0건을 지킨다",
        base: "88.0%",
        target: "95.0% 이상",
        actual: "97.4% (37/38사)",
        pass: true,
        formula: "산식: 기간 만료 법인 38개사 중 연장 체결 37개사(97.4%), 100대 이상 대형 4개사 전원 유지 (HK-ERP 원장)",
        notes: "대응 증거: 주4·주5(고객 공문·합의서), 주6(ERP 원장) — 외부 공문과 전산 원장 이중 확인",
        goSlide: 6,
        goLabel: "6장 거래처 공문 확인 →"
      },
      {
        id: "G3",
        text: "후임 3인의 6개월 차 독립 QA 평균을 85.0점 이상으로 올린다",
        base: "68.7점",
        target: "85.0점 이상",
        actual: "89.3점 (+20.6점)",
        pass: true,
        formula: "산식: 독립 QA 검수파트 월 15콜 블라인드 채점 3인 평균(강유진 91·배준호 89·송하은 88점, 발표자 채점 권한 없음)",
        notes: "대응 증거: 주7(HK-QAS 원장), 주8(팀장 면담록) — 1년 뒤 26.09에도 90.3점 유지",
        goSlide: 7,
        goLabel: "7장 후임 점수 확인 →"
      },
      {
        id: "G4",
        text: "기술 민원의 타 부서 이관 비율을 20.0% 이하로 줄인다",
        base: "27.6%",
        target: "20.0% 이하",
        actual: "16.4% (-11.2%p)",
        pass: true,
        formula: "산식: 기술 상담 접수 중 품질·설비팀 이관 건수 ÷ 기술 상담 전체 건수 (본인 사번 직접 종결 412건 포함)",
        notes: "대응 증거: 주9(HK-CSMS 이관 로그), 주10(서진물류 확인서) — 엄격도 4단계에서도 주9 유지",
        goSlide: 5,
        goLabel: "5장 전산 로그 확인 →"
      },
      {
        id: "G5",
        text: "방문 정비 부품 오출고·재방문 비율을 9.0% 이하로 낮춘다",
        base: "12.1%",
        target: "9.0% 이하",
        actual: "10.6% (+1.6%p)",
        pass: false,
        formula: "산식: 방문 정비 완료 후 14일 내 부품 미지참·오출고 재방문 건수 ÷ 전체 방문 정비 건수 (목표 대비 1.6%p 미달)",
        notes: "소명 요약: 자체 문진·코드 정비로 8.7%까지 낮췄으나 HK-W700 외부 밸브 결함(+1.9%p)으로 미달. 사전 검수 규칙 신설.",
        goSlide: 8,
        goLabel: "8장 미달 소명서 보기 →"
      }
    ],
    tierLabels: {
      1: "내 말",
      2: "동료의 말",
      3: "고객 문서",
      4: "시스템 기록"
    },
    levelMeta: {
      1: { label: "1단계 · 전체 포함 (12건)", short: "1단계(전체 포함)" },
      2: { label: "2단계 · 내 말 제외 (10건)", short: "2단계(내 말 제외)" },
      3: { label: "3단계 · 고객·시스템만 (7건)", short: "3단계(고객·시스템만)" },
      4: { label: "4단계 · 시스템 기록만 (4건)", short: "4단계(시스템 기록만)" }
    },
    items: [
      {
        id: "A01", noteNo: 1, goalId: "G1", tier: 4, criteriaId: "C1", detailSlide: 5,
        title: "7일 내 재문의 비율 8분기 연속 하락",
        metric: "11.8% (-6.6%p)",
        source: "HK-CSMS #CS-2603 (수정 불가 자동 로그)",
        excerpt: "[자동집계 2026.10.02] 고충·기술파트 26.3Q 종결 12,880건 중 7일 재문의 1,520건(11.8%). 24.4Q 18.4% 대비 8개 분기 연속 하락(-6.6%p). 작성권한: SYSTEM_AUTO.",
        modalQuote: "26.3Q 종결 12,880건 / 7일 재문의 1,520건 / 재문의율 11.8% (24.4Q 18.4% 대비 -6.6%p, 수정 불가 원장)",
        modalContext: "같은 기간 일반가입·요금 파트 대조군은 14.2%→13.9%(-0.3%p)에 머물러 계절성이 아닌 구조 개선 효과로 확인됩니다."
      },
      {
        id: "A02", noteNo: 2, goalId: "G1", tier: 2, criteriaId: "C1", detailSlide: 5,
        title: "상담 유형 14종 재분류·월간 검토 단축",
        metric: "월 9시간 단축",
        source: "정소연 대리(고객지원팀 기획) 업무 확인서",
        excerpt: "[2026.08.19 확인] 오현석 과장이 38개 중복 상담코드를 14종으로 통합한 뒤 월간 오분류 수작업 검토 시간이 평균 14시간에서 5시간으로 9시간 줄었습니다.",
        modalQuote: "중복 코드 38종→14종 통합 이후 월간 오분류 검토 시간이 14시간에서 5시간으로 월 9시간 단축됨.",
        modalContext: "동료의 서면 확인 기록이므로 엄격도 3단계(외부·시스템만) 이상에서는 제외합니다."
      },
      {
        id: "A03", noteNo: 3, goalId: "G1", tier: 1, criteriaId: "C1", detailSlide: 5,
        title: "필터 누수 자가점검 안내문 8편 작성",
        metric: "초안 8편",
        source: "본인 2025년 하반기 자기평가서",
        excerpt: "[2025.12.15 자기평가] 정수기 필터 체결 불량·냉수 수압 저하 등 다빈도 8개 증상의 문자 발송용 자가점검 안내문 초안을 직접 작성했습니다.",
        modalQuote: "다빈도 8개 증상의 문자 발송용 자가점검 안내문 초안을 본인이 직접 작성함.",
        modalContext: "본인 자기평가서에만 기재된 항목이므로 엄격도 2단계(내 말 제외)에서 가장 먼저 제외합니다."
      },
      {
        id: "A04", noteNo: 4, goalId: "G2", tier: 3, criteriaId: "C2", detailSlide: 6,
        title: "새빛메디컬 42대 야간 복구·186대 연장",
        metric: "186대·3년",
        source: "공문 새빛-총무-2026-0418 (2026.07.14)",
        excerpt: "[시행문 발췌] 고객지원팀 오현석 과장이 22시 30분부터 비상 대응을 총괄해 익일 07시 40분 전원 정상화. 전 지점 186대(연 1억 3,392만 원) 3년 연장을 통보합니다.",
        modalQuote: "귀사 고객지원팀 오현석 과장이 22시 30분부터 총괄해 익일 07시 40분 전원 정상화. 186대(연 1억 3,392만 원) 3년 연장 통보.",
        modalContext: "외부 고객사 대표이사 직인이 날인된 공식 시행문으로, 팀명이 아닌 오현석 과장 실명이 명시되어 있습니다."
      },
      {
        id: "A05", noteNo: 5, goalId: "G2", tier: 3, criteriaId: "C2", detailSlide: 6,
        title: "다온연합 28원 필터 일정 합의·연장",
        metric: "112대 전원",
        source: "합의서 다온-운영-2026-0192 (2026.04.22)",
        excerpt: "[외부 합의서] 28개 어린이집 112대의 필터 교체 일정을 하원 이후 시간대로 일괄 재배치한 조치에 만족하며 2026년 단체 계약을 전원 연장합니다. (사무국장 한미경)",
        modalQuote: "28개 원 112대 필터 교체 일정 재배치에 합의하며 2026년도 단체 렌탈 계약을 전원 연장함.",
        modalContext: "외부 고객사 문서로 엄격도 3단계까지 인정되며, 4단계(시스템 기록만)에서는 ERP 원장(주6)이 계약을 증명합니다."
      },
      {
        id: "A06", noteNo: 6, goalId: "G2", tier: 4, criteriaId: "C2", detailSlide: 6,
        title: "법인 38개사 중 37개사 재계약 확정",
        metric: "97.4% (이탈 0)",
        source: "HK-ERP #CT-2610 (법인 계약 원장)",
        excerpt: "[ERP 원장 2026.10.31] 담당 관리 법인 만료 대상 38개사 중 37개사 재계약 확정(97.4%). 100대 이상 대형 계정 4개사 중도해지·만료이탈 0건.",
        modalQuote: "법인 만료 38개사 중 37개사 재계약 체결(97.4%), 100대 이상 대형 4개사 이탈 0건 (HK-ERP 확정 원장).",
        modalContext: "회계·청구와 연동된 수정 불가 ERP 계약 원장으로 엄격도 4단계(시스템 기록만)에서도 그대로 남습니다."
      },
      {
        id: "A07", noteNo: 7, goalId: "G3", tier: 4, criteriaId: "C3", detailSlide: 7,
        title: "후임 3인 6개월 독립 QA 평균 89.3점",
        metric: "+20.6점",
        source: "HK-QAS #QA-2609 (독립 QA 채점원장)",
        excerpt: "[독립 QA 원장] 지도 후임 3인(강유진 91·배준호 89·송하은 88) 6개월 차 평균 89.3점(1개월 68.7점 대비 +20.6점). 1년 뒤 26.09 평균 90.3점 유지.",
        modalQuote: "지도 후임 3인 6개월 차 독립 QA 평균 89.3점(목표 85.0점 초과, +20.6점) / 26.09 유지 평균 90.3점.",
        modalContext: "고객지원팀과 분리된 독립 QA 검수파트의 블라인드 채점 원장이며, 타 파트 신입 4명(81.4점) 대비 +7.9점 높습니다."
      },
      {
        id: "A08", noteNo: 8, goalId: "G3", tier: 2, criteriaId: "C3", detailSlide: 7,
        title: "주 2회 녹취 합평회·신입 정착 단축",
        metric: "정착 4주 단축",
        source: "김도현 고객지원팀장 분기 면담록",
        excerpt: "[2025.10.10 면담록] 오현석 과장이 주 2회 녹취 합평회를 빠짐없이 이끌어 신입 3인의 단독 고충 응대 투입 시점이 기존 12주에서 8주로 4주 단축됨.",
        modalQuote: "주 2회 녹취 합평회 운영으로 신입 단독 응대 투입 시점이 기존 12주에서 8주로 4주 단축됨.",
        modalContext: "상사 면담 기록이므로 엄격도 3단계 이상에서는 제외하고, 독립 QA 원장(주7)으로만 증명합니다."
      },
      {
        id: "A09", noteNo: 9, goalId: "G4", tier: 4, criteriaId: "C1", detailSlide: 5,
        title: "기술 민원 이관율 16.4%·직접 종결",
        metric: "412건(-11.2%p)",
        source: "HK-CSMS #TR-2610 (이관·종결 원장)",
        excerpt: "[전산 로그 2026.10.31] 기술 민원 타 부서 이관 비율 24.4Q 27.6%→26.3Q 16.4%(-11.2%p). 사번 HK-2019-0412 직접 기술 종결 누적 412건.",
        modalQuote: "타 부서 이관 비율 27.6%→16.4%(-11.2%p), 사번 HK-2019-0412 직접 종결 412건 (HK-CSMS 이관 원장).",
        modalContext: "개인 사번으로 기록된 수정 불가 시스템 원장으로, 엄격도 4단계에서 목표 4와 직급 요건 1을 증명합니다."
      },
      {
        id: "A10", noteNo: 10, goalId: "G4", tier: 3, criteriaId: "C2", detailSlide: 6,
        title: "서진물류 야간 누수 원격 1차 복구",
        metric: "44대 무중단",
        source: "확인서 서진-지원-2025-0884 (2025.11.18)",
        excerpt: "[고객 확인서] 야간 근무 시간대 휴게실 정수기 누수 신고에 원격 밸브 차단·긴급 우회 안내를 즉시 제공해 44대 운영 중단 없이 복구했습니다. (총무팀장 임재혁)",
        modalQuote: "야간 누수 신고에 원격 1차 조치를 즉시 안내하여 휴게실 44대 운영 중단 없이 정상 복구 확인.",
        modalContext: "외부 고객사 확인 문서로 엄격도 3단계까지 남습니다."
      },
      {
        id: "A11", noteNo: 11, goalId: "G5", tier: 1, criteriaId: "C4", detailSlide: 8,
        title: "부품 선출고 기준서·현장 면담 12회",
        metric: "미달(+1.6%p)",
        source: "본인 목표 5 소명 메모 (2026.10.25)",
        excerpt: "[본인 소명] 방문 전 고객 사진 2장 확인 기준서를 배포하고 현장 기사 면담 12회를 진행했으나, 신형 HK-W700 결함으로 목표 9.0%에 1.6%p 미달했습니다.",
        modalQuote: "방문 전 사진 2장 확인 기준서 배포 및 현장 면담 12회 진행(목표 9.0% 대비 10.6%로 미달).",
        modalContext: "본인 메모이므로 엄격도 2단계에서 제외되며, 8장 소명서에서 미달 책임과 재발 방지 규칙을 따로 보고합니다."
      },
      {
        id: "A12", noteNo: 12, goalId: "G5", tier: 2, criteriaId: "C4", detailSlide: 8,
        title: "품질팀과 오류코드 조기경보표 제정",
        metric: "15건 경보",
        source: "최민수 과장(품질보증팀) 확인 메일",
        excerpt: "[2026.05.28 메일] 오현석 과장 제안으로 동일 오류코드 7일간 15건 초과 시 품질보증팀 자동 통보 규칙을 신설했고, 결함 인지 기간이 19일에서 3일로 줄었습니다.",
        modalQuote: "동일 오류코드 7일 15건 초과 시 품질팀 자동 통보 규칙 제정, 결함 인지 소요 19일→3일 단축.",
        modalContext: "타 부서 동료 확인 메일이므로 엄격도 3단계 이상에서는 제외됩니다."
      }
    ],
    csms: {
      quarters: [
        { q: "24.4Q", closed: 11420, repeat: 2101, rate: 18.4, ctrl: 14.2, group: "before" },
        { q: "25.1Q", closed: 11680, repeat: 2021, rate: 17.3, ctrl: 14.3, group: "before" },
        { q: "25.2Q", closed: 12050, repeat: 1856, rate: 15.4, ctrl: 14.1, group: "before" },
        { q: "25.3Q", closed: 12310, repeat: 1723, rate: 14.0, ctrl: 14.0, group: "before" },
        { q: "25.4Q", closed: 12190, repeat: 1621, rate: 13.3, ctrl: 14.2, group: "after" },
        { q: "26.1Q", closed: 12480, repeat: 1560, rate: 12.5, ctrl: 14.1, group: "after" },
        { q: "26.2Q", closed: 12740, repeat: 1542, rate: 12.1, ctrl: 14.0, group: "after" },
        { q: "26.3Q", closed: 12880, repeat: 1520, rate: 11.8, ctrl: 13.9, group: "after" }
      ],
      logs: {
        1: {
          code: "LOG-2603-9941",
          title: "HK-CSMS v4.2 분기 자동 마감 원장 (#CS-2603)",
          date: "2026-10-02 03:00:12 KST · 작성권한: SYSTEM_AUTO (수정 불가)",
          rows: [
            ["대상 조직", "고객지원팀 고충·기술상담 파트 (파트장 HK-2019-0412)"],
            ["집계 기간", "2026.07.01 ~ 2026.09.30 (26.3Q 확정)"],
            ["종결 / 재문의", "12,880건 / 1,520건 (7일 내 동일 기기번호 기준)"],
            ["산출 재문의율", "11.8% (목표 15.0% 이하 달성, 24.4Q 대비 -6.6%p)"],
            ["원장 무결성", "SHA-256 검증 통과 · 수기 보정 이력 0건"]
          ],
          quote: "26.3Q 종결 12,880건 중 7일 내 동일 기기 재문의 1,520건(11.8%). 수기 보정 이력 0건(SYSTEM_AUTO)."
        },
        2: {
          code: "LOG-2503-4410",
          title: "자가점검 카드 자동 발송 배포 이력 (#CS-2503)",
          date: "2025-07-08 14:22:09 KST · 요청자: 오현석 과장 (HK-2019-0412)",
          rows: [
            ["변경 번호", "CHG-2025-0718 (상담 종결 연동 알림톡/문자 자동 발송)"],
            ["적용 대상", "필터 교체·수압 경보·냉온수 전환 등 상위 8개 오류유형"],
            ["배포 직전(25.2Q)", "재문의율 15.4% (1,856 / 12,050건)"],
            ["배포 직후(25.3Q)", "재문의율 14.0% (1,723 / 12,310건, 단일 분기 -1.4%p)"],
            ["승인 결재", "고객지원팀장 김도현 · IT운영팀 배포 완료"]
          ],
          quote: "2025.07.08 오현석 과장 요청으로 자가점검 카드 자동 발송 배포 → 직후 25.3Q 재문의율 15.4%→14.0%(-1.4%p) 첫 목표 달성."
        }
      }
    },
    letter: {
      org: "(주)새빛메디컬센터",
      docNo: "새빛-총무-2026-0418",
      date: "2026. 07. 14.",
      receiver: "(주)한결홈케어 대표이사 (참조: 고객운영본부장, 고객지원팀)",
      subject: "본원 14개 지점 정수기 긴급 점검 대응 감사 및 계약 연장 의사 통보",
      pins: {
        1: {
          title: "핀 ① 외부 법인 공식 시행문 확인",
          quote: "문서번호: 새빛-총무-2026-0418 · 시행: 2026. 07. 14. · 발신: (주)새빛메디컬센터 대표이사 장성훈",
          note: "구두 칭찬이나 사내 메모가 아니라 거래처 문서번호와 대표이사 직인이 날인된 공식 시행문입니다."
        },
        2: {
          title: "핀 ② 팀명이 아닌 실명·야간 복구 시각 명시",
          quote: "귀사 고객지원팀 오현석 과장이 당일 22시 30분부터 직접 비상 대응을 총괄하여 익일 오전 7시 40분까지 전원 정상화(진료 개시 전 완료)한 점에 깊이 감사드립니다.",
          note: "팀 전체가 아니라 오현석 과장의 실명과 야간 대응 시간(9시간 10분), 외래 민원 0건 결과가 원문에 적혀 있습니다."
        },
        3: {
          title: "핀 ③ 186대·연 1억 3,392만 원 3년 연장 확정",
          quote: "이에 본원은 2026년 9월 만료 예정이던 전 지점 186대(연간 렌탈료 1억 3,392만 원) 계약을 3년간 연장할 의사를 공식 통보합니다. 끝.",
          note: "186대 × 월 60,000원 × 12개월 = 연 1억 3,392만 원(3년 총 4억 176만 원)의 대형 법인 이탈을 방어한 문서 증거입니다."
        }
      }
    },
    mentees: {
      avg: {
        id: "avg", name: "후임 3인 평균", role: "2025.03~04 배치 3명",
        series: [68.7, 73.7, 78.3, 82.7, 86.7, 89.3], keep26: 90.3,
        gain: "+20.6점",
        sub: [18.3, 17.7, 17.7, 17.7, 18.0],
        totalText: "89.3점", keepText: "90.3점", startText: "68.7점",
        note: "3명 모두 6개월 차에 85.0점 목표를 넘겼고, 타 파트 신입 4명 평균(81.4점)보다 7.9점 높습니다."
      },
      m1: {
        id: "m1", name: "강유진 사원", role: "2025.03 입사 · 정수기 기술상담",
        series: [68, 74, 79, 84, 88, 91], keep26: 92,
        gain: "+23점",
        sub: [19, 18, 18, 18, 18],
        totalText: "91점", keepText: "92점", startText: "68점",
        note: "입사 초기 누수 진단 오판이 잦았으나 8주간 오류코드 판독 실습 후 6개월 차 91점(팀 최상위권)에 올랐습니다."
      },
      m2: {
        id: "m2", name: "배준호 사원", role: "2025.03 입사 · 법인·청정기 담당",
        series: [71, 75, 80, 83, 87, 89], keep26: 90,
        gain: "+18점",
        sub: [18, 18, 17, 18, 18],
        totalText: "89점", keepText: "90점", startText: "71점",
        note: "법인 담당자 일정 조율 통화에서 종결 완결성(18/20)이 안정화되어 현재 법인 정기점검 1차 대응을 단독 수행합니다."
      },
      m3: {
        id: "m3", name: "송하은 사원", role: "2025.04 전배 · 해지 방어·고충",
        series: [67, 72, 76, 81, 85, 88], keep26: 89,
        gain: "+21점",
        sub: [18, 17, 18, 17, 18],
        totalText: "88점", keepText: "89점", startText: "67점",
        note: "세 명 중 출발점이 가장 낮았으나(67점) 주 2회 녹취 복기 후 6개월 차 88점(목표 +3점), 1년 뒤 89점을 유지했습니다."
      },
      subLabels: ["경청·공감", "안내 정확성", "원인 진단", "종결 완결성", "규정 준수"],
      ctrlAvg: 81.4
    },
    g5: {
      waterfall: [
        { label: "24.4Q 기준", val: 12.1, delta: "12.1%", start: 0, end: 12.1, kind: "base" },
        { label: "문진 개선", val: -1.8, delta: "-1.8%p", start: 10.3, end: 12.1, kind: "good" },
        { label: "코드 정비", val: -1.6, delta: "-1.6%p", start: 8.7, end: 10.3, kind: "good" },
        { label: "W700 결함", val: 1.9, delta: "+1.9%p", start: 8.7, end: 10.6, kind: "bad" },
        { label: "26.3Q 최종", val: 10.6, delta: "10.6%", start: 0, end: 10.6, kind: "final" }
      ],
      assets: {
        1: {
          title: "1. 오류코드 조기경보표 (주12, 2026.05 시행)",
          metric: "결함 인지 19일 → 3일 단축",
          who: "고객지원팀(오현석) × 품질보증팀(최민수 과장) 공동 제정",
          points: [
            "동일 모델·동일 오류코드가 7일간 15건 넘게 접수되면 품질보증팀에 자동 경보 메일을 발송합니다.",
            "HK-W700 사태 때는 첫 접수 후 원인 확인까지 19일이 걸렸으나, 규칙 시행 후 유사 경보를 3일 만에 포착했습니다.",
            "담당자가 바뀌어도 HK-CSMS 일일 배치에서 자동으로 집계·통보됩니다."
          ]
        },
        2: {
          title: "2. 부품 선출고 문진 체크리스트 (주11, 2026.04 시행)",
          metric: "자체 오출고 요인 -1.6%p 절감",
          who: "현장 정비기사 12회 면담 반영 · 전 상담원 필수 입력 항목화",
          points: [
            "방문 접수 단계에서 고객에게 배관 연결부·표시창 사진 2장을 받아 모델별 규격 부품을 선확정합니다.",
            "기사 방문 후 부품 미지참으로 재방문하던 내부 요인을 1.6%p 줄여 자체 역량 기준 8.7% 수준까지 내렸습니다.",
            "상담 화면 필수 체크 항목으로 고정되어 신입 상담원도 동일 기준으로 문진합니다."
          ]
        },
        3: {
          title: "3. 신제품 출시 전 상담팀 사전 검수 절차 (2026.08 첫 적용)",
          metric: "후속 HK-A500 첫 분기 재방문율 4.2%",
          who: "신제품 출시 2주 전 품질·개발·상담 3팀 합동 오류코드 점검",
          points: [
            "HK-W700에서 사전 점검을 요구하지 못한 실패를 계기로, 출시 2주 전 상담팀이 오류코드와 부품 목록을 사전 검수합니다.",
            "2026년 8월 출시한 신형 공기청정기 HK-A500에 첫 적용해 출시 첫 분기 부품 재방문율 4.2%를 기록했습니다.",
            "목표 5는 미달로 남겼으나, 같은 원인의 재발을 막는 회사 절차로 굳혔습니다."
          ]
        }
      }
    },
    rebuttals: {
      1: {
        no: "반론 01",
        short: "운이었나",
        sub: "계절성·제품 안정화 덕분 아닌가",
        doubt: "“비수기나 제품 품질 자체가 좋아져서 재문의율이 저절로 내려간 것 아닙니까?”",
        points: [
          "대조군 비교(주1): 같은 기간(24.4Q~26.3Q) 같은 회사의 일반가입·요금 파트 재문의율은 14.2%→13.9%(-0.3%p)로 사실상 제자리였으나, 담당 고충·기술 파트는 18.4%→11.8%(-6.6%p)로 하락했습니다.",
          "시점 일치(로그 #CS-2503): 2025년 7월 8일 자가점검 카드 자동 발송을 배포한 직후인 25.3Q에 단일 분기 최대 낙폭(-1.4%p)이 시스템 로그에 기록되었습니다.",
          "계절 상쇄: 단기 분기가 아니라 전반 4분기 가중평균(16.2%)과 후반 4분기 가중평균(12.4%)을 비교해 -3.8%p 차이를 확인했습니다."
        ],
        limit: "한계 인정: 2026년 여름 폭염 완화에 따른 계절 영향이 소폭 섞였을 수 있어, 단일 분기가 아닌 8분기 연속 추세와 타 파트 대조군으로 검증했습니다.",
        goSlide: 5,
        goLabel: "5장 시스템 기록 보기 →"
      },
      2: {
        no: "반론 02",
        short: "팀의 것인가",
        sub: "팀 전체 실적을 가져온 것 아닌가",
        doubt: "“상담은 팀원들이 했는데, 파트장 자리에서 팀 전체 실적을 본인 성과로 올린 것 아닙니까?”",
        points: [
          "실명 공문(주4): (주)새빛메디컬센터 감사 공문은 팀명이 아니라 '고객지원팀 오현석 과장' 실명과 야간 총괄 시각(22:30~07:40)을 명시했습니다.",
          "개인 사번 원장(주9): HK-CSMS 이관 로그에 본인 사번(HK-2019-0412)으로 직접 기술 종결한 건수가 412건 별도 집계되어 있습니다.",
          "육성 격차(주7): 본인이 직접 지도한 후임 3인의 6개월 독립 QA 평균은 89.3점으로, 같은 시기 타 파트 신입 4명(81.4점)보다 7.9점 높습니다."
        ],
        limit: "한계 인정: 일상 상담 콜 처리는 파트 팀원 11명의 공로입니다. 본인의 기여는 구조 설계·야간 에스컬레이션 총괄·후임 코칭 세 영역에 한정해 제출했습니다.",
        goSlide: 6,
        goLabel: "6장 감사 공문 보기 →"
      },
      3: {
        no: "반론 03",
        short: "내년에도 되나",
        sub: "개인 헌신이 빠지면 무너지지 않나",
        doubt: "“본인 야근으로 버틴 숫자라면, 차장이 되어 역할이 넓어졌을 때 내년에 다시 나빠지지 않겠습니까?”",
        points: [
          "1년 뒤 유지(주7): 코칭 종료 1년 뒤인 2026년 9월에도 후임 3인의 독립 QA 평균은 89.3점→90.3점(강유진 92·배준호 90·송하은 89)으로 오히려 상승했습니다.",
          "시스템 이식(주1·주12): 자가점검 카드 자동 발송과 오류코드 조기경보표는 HK-CSMS 배치 규칙으로 들어가 담당자 개인에게 의존하지 않습니다.",
          "신제품 검증(8장): 사전 검수 절차를 첫 적용한 HK-A500(26.08 출시)이 첫 분기 재방문율 4.2%를 기록해 재현성을 확인했습니다."
        ],
        limit: "한계 인정: 법인 대형 계정의 야간 비상 총괄은 아직 본인 의존도가 높습니다. 2027년 상반기까지 대리급 2인 교대 대응 매뉴얼로 이관할 계획입니다.",
        goSlide: 7,
        goLabel: "7장 후임 유지 점수 보기 →"
      }
    },
    criteria: [
      {
        id: "C1",
        name: "① 독자적 성과 창출",
        rule: "부서 핵심 지표의 구조적 개선을 입증할 것",
        notesText: "주1, 주2, 주3, 주9",
        itemIds: ["A01", "A02", "A03", "A09"],
        core: true
      },
      {
        id: "C2",
        name: "② 대외·고객 총괄",
        rule: "핵심 고객·이해관계자 갈등을 단독 조정·방어할 것",
        notesText: "주4, 주5, 주6, 주10",
        itemIds: ["A04", "A05", "A06", "A10"],
        core: true
      },
      {
        id: "C3",
        name: "③ 후배 육성·역량화",
        rule: "신규 인력의 역량을 측정 가능한 수준으로 끌어올릴 것",
        notesText: "주7, 주8",
        itemIds: ["A07", "A08"],
        core: true
      },
      {
        id: "C4",
        name: "④ 실패 관리·재발 방지",
        rule: "미달 과제의 원인을 투명 보고하고 절차를 보완할 것",
        notesText: "주11, 주12 + 8장 소명",
        itemIds: ["A11", "A12"],
        core: false
      }
    ]
  };

  function clampLevel(n) {
    var v = Number(n);
    if (v === 1 || v === 2 || v === 3 || v === 4) { return v; }
    return 1;
  }

  function filterItems(level) {
    var lvl = clampLevel(level);
    var kept = [];
    var excluded = [];
    var byGoal = { G1: 0, G2: 0, G3: 0, G4: 0, G5: 0 };
    for (var i = 0; i < DATA.items.length; i++) {
      var it = DATA.items[i];
      if (it.tier >= lvl) {
        kept.push(it);
        byGoal[it.goalId] += 1;
      } else {
        excluded.push(it);
      }
    }
    var activeGoals = 0;
    var gKeys = ["G1", "G2", "G3", "G4", "G5"];
    for (var j = 0; j < gKeys.length; j++) {
      if (byGoal[gKeys[j]] > 0) { activeGoals += 1; }
    }
    return { level: lvl, kept: kept, excluded: excluded, byGoal: byGoal, activeGoals: activeGoals };
  }

  function criteriaStatus(level) {
    var lvl = clampLevel(level);
    var itemMap = {};
    for (var i = 0; i < DATA.items.length; i++) {
      itemMap[DATA.items[i].id] = DATA.items[i];
    }
    var rows = [];
    var coreMet = 0;
    for (var c = 0; c < DATA.criteria.length; c++) {
      var cr = DATA.criteria[c];
      var count = 0;
      for (var k = 0; k < cr.itemIds.length; k++) {
        var it = itemMap[cr.itemIds[k]];
        if (it && it.tier >= lvl) { count += 1; }
      }
      if (cr.core && count > 0) { coreMet += 1; }
      rows.push({ id: cr.id, count: count, core: cr.core });
    }
    return { level: lvl, rows: rows, coreMet: coreMet };
  }

  function go(slideNum) {
    if (window.pptHtml && typeof window.pptHtml.gotoSlide === "function") {
      window.pptHtml.gotoSlide(slideNum);
    }
  }

  function checkLayout() {
    var sw = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth);
    var sh = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
    if (sw > 1280 || sh > 720) { return "overflow:" + sw + "x" + sh; }
    var root = document.querySelector(".sheet, .cover-wrap");
    if (root) {
      var els = root.querySelectorAll("*");
      for (var i = 0; i < els.length; i++) {
        var el = els[i];
        var tag = el.tagName;
        if (tag === "SCRIPT" || tag === "STYLE" || tag === "DIALOG") { continue; }
        if (isHiddenEl(el)) { continue; }
        var r = el.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0) { continue; }
        if (r.right > 1280.5 || r.bottom > 720.5) {
          return "clip:" + (el.id || tag) + ":" + Math.round(r.right) + "x" + Math.round(r.bottom);
        }
      }
    }
    return "ok";
  }

  function isHiddenEl(el) {
    var cur = el;
    while (cur && cur.nodeType === 1) {
      if (cur.hasAttribute("hidden")) { return true; }
      if (cur.tagName === "DIALOG" && !cur.open) { return true; }
      if (cur.classList && (cur.classList.contains("ph-dock") || cur.classList.contains("ph-picker") || cur.classList.contains("ph-edit-bar") || cur.classList.contains("ph-zoom-back") || cur.classList.contains("meta-micro"))) {
        return true;
      }
      var cs = window.getComputedStyle(cur);
      if (cs.display === "none" || cs.visibility === "hidden") { return true; }
      cur = cur.parentElement;
    }
    return false;
  }

  function smallTextCount() {
    var bad = 0;
    var all = document.body.querySelectorAll("*");
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      var tag = el.tagName;
      if (tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT") { continue; }
      var hasText = false;
      for (var j = 0; j < el.childNodes.length; j++) {
        var cn = el.childNodes[j];
        if (cn.nodeType === 3 && cn.nodeValue.trim().length > 0) {
          hasText = true;
          break;
        }
      }
      if (!hasText) { continue; }
      if (isHiddenEl(el)) { continue; }
      var fs = parseFloat(window.getComputedStyle(el).fontSize);
      if (fs < 17.5) { bad += 1; }
    }
    return bad;
  }

  function overlapCount(sel) {
    var els = document.querySelectorAll(sel);
    var rects = [];
    for (var i = 0; i < els.length; i++) {
      if (isHiddenEl(els[i])) { continue; }
      var r = els[i].getBoundingClientRect();
      if (r.width > 0 && r.height > 0) { rects.push(r); }
    }
    var count = 0;
    for (var a = 0; a < rects.length; a++) {
      for (var b = a + 1; b < rects.length; b++) {
        var x = Math.min(rects[a].right, rects[b].right) - Math.max(rects[a].left, rects[b].left);
        var y = Math.min(rects[a].bottom, rects[b].bottom) - Math.max(rects[a].top, rects[b].top);
        if (x > 1 && y > 1) { count += 1; }
      }
    }
    return count;
  }

  function clipCount(sel) {
    var els = document.querySelectorAll(sel);
    var count = 0;
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (isHiddenEl(el)) { continue; }
      if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) {
        count += 1;
      }
    }
    return count;
  }

  function dataAudit() {
    var errs = [];
    if (DATA.goals.length !== 5) { errs.push("goals"); }
    if (DATA.items.length !== 12) { errs.push("items"); }
    var f1 = filterItems(1), f2 = filterItems(2), f3 = filterItems(3), f4 = filterItems(4);
    if (f1.kept.length !== 12 || f1.activeGoals !== 5) { errs.push("f1"); }
    if (f2.kept.length !== 10 || f2.activeGoals !== 5) { errs.push("f2"); }
    if (f3.kept.length !== 7 || f3.activeGoals !== 4 || f3.byGoal.G5 !== 0) { errs.push("f3"); }
    if (f4.kept.length !== 4 || f4.activeGoals !== 4 || f4.byGoal.G1 !== 1 || f4.byGoal.G2 !== 1 || f4.byGoal.G3 !== 1 || f4.byGoal.G4 !== 1) { errs.push("f4"); }
    var c4 = criteriaStatus(4);
    if (c4.coreMet !== 3) { errs.push("c4"); }
    var totC = 0, totR = 0, bC = 0, bR = 0, aC = 0, aR = 0;
    for (var q = 0; q < DATA.csms.quarters.length; q++) {
      var qr = DATA.csms.quarters[q];
      totC += qr.closed; totR += qr.repeat;
      if (qr.group === "before") { bC += qr.closed; bR += qr.repeat; }
      else { aC += qr.closed; aR += qr.repeat; }
    }
    if (totC !== 97750 || totR !== 13944) { errs.push("csmsTot"); }
    if (Math.round(bR / bC * 1000) / 10 !== 16.2) { errs.push("csmsBefore"); }
    if (Math.round(aR / aC * 1000) / 10 !== 12.4) { errs.push("csmsAfter"); }
    if (186 * 60000 * 12 !== 133920000) { errs.push("letter"); }
    var mSum = DATA.mentees.m1.series[5] + DATA.mentees.m2.series[5] + DATA.mentees.m3.series[5];
    if (Math.round(mSum / 3 * 10) / 10 !== 89.3) { errs.push("mentees"); }
    var wf = Math.round((12.1 - 1.8 - 1.6 + 1.9) * 10) / 10;
    if (wf !== 10.6) { errs.push("wf"); }
    return errs.length === 0 ? "ok" : "fail:" + errs.join(",");
  }

  window.D37 = {
    DATA: DATA,
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    clampLevel: clampLevel,
    filterItems: filterItems,
    criteriaStatus: criteriaStatus,
    go: go,
    checkLayout: checkLayout,
    smallTextCount: smallTextCount,
    overlapCount: overlapCount,
    clipCount: clipCount,
    dataAudit: dataAudit
  };
})();
