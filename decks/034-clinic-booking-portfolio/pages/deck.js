/* Deck 034 shared data, storage, specimen renderer, and probe helpers */
(function (window, document) {
  "use strict";

  var NS = "d034.";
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

  var Z0 = {
    id: "z0",
    num: "00",
    code: "CAT-00",
    name: "여백과 틀",
    title: "여기는 처음 안 그대로입니다",
    date: "1안(v01) — 14안(v14) 동일 유지",
    desc: "상단 상태 줄과 화면 좌우 여백(20px)은 1안부터 14안까지 한 번도 바꾸지 않았습니다. 바꾼 것은 일곱 군데뿐입니다.",
    quote: "일곱 구역 중 아무 곳이나 눌러 시안 이력을 되감아 보세요.",
    source: "화면을 직접 누르거나 왼쪽 01~07 번호를 고르면 바로 열립니다."
  };

  var ZONES = [
    {
      id: "z1", num: "01", code: "CAT-01", name: "의원 머리말",
      coverHint: "사진 배너를 내리고 화면 위 공간을 비워 시간을 한 화면에 올린 자리",
      stages: [
        {
          step: 1, ver: 1, date: "1주 차 · 2026년 4월 6일", isFinal: false,
          title: "의원 이름·주소·영업시간 3줄 나열",
          desc: "병원 기본 정보를 3줄로 적고 실시간 대기 현황은 넣지 않았습니다.",
          quote: "\"지금 가면 얼마나 기다리는지 모른 채 예약해야 해서 불안했어요.\"",
          source: "정병철(68세 · 재진) · 1주 차 현장 테스트"
        },
        {
          step: 2, ver: 4, date: "2주 차 · 2026년 4월 16일", isFinal: false,
          title: "빨간 경고 배지 '대기 12명 · 혼잡'",
          desc: "대기 인원을 눈에 띄게 하려고 붉은 바탕의 혼잡 배지를 붙였습니다.",
          quote: "\"대기 12명이라고 빨갛게 써 있어서 지금 가도 못 보는 줄 알고 껐어요.\"",
          source: "이영수(74세 · 재진) · 2주 차 테스트 · 3명 즉시 이탈"
        },
        {
          step: 3, ver: 8, date: "3주 차 · 2026년 4월 24일", isFinal: false,
          title: "대형 의원 전경 사진 배너 (버린 안 #1)",
          desc: "내부 리뷰 호평을 받아 병원 전경 일러스트 배너를 크게 올렸습니다.",
          quote: "\"사진이 멋있긴 한데, 시간 고르는 데가 밑으로 숨어서 못 찾았어요.\"",
          source: "정병철(68세 · 재진) · 3주 차 테스트 · 60세+ 20명 중 11명 스크롤 실패"
        },
        {
          step: 4, ver: 12, date: "5주 차 · 2026년 5월 7일", isFinal: true,
          title: "1줄 압축 머리말 + 청록 예상 대기 시간",
          desc: "사진 배너를 내려 첫머리를 압축하고, 인원 대신 차분한 청록 '지금 약 20분 대기'로 바꿨습니다.",
          quote: "시간 선택까지 첫 화면에 올려 스크롤 이탈을 없애고, 인원 대신 체감 시간으로 불안을 줄였습니다.",
          source: "5~6주 차 검증 · 60세 이상 첫 화면 도달률 100%"
        }
      ]
    },
    {
      id: "z2", num: "02", code: "CAT-02", name: "방문자 구분",
      coverHint: "'초진·재진'을 지우고 가족 대신 예약 토글을 첫 줄에 넣은 자리",
      stages: [
        {
          step: 1, ver: 1, date: "1주 차 · 2026년 4월 6일", isFinal: false,
          title: "'초진 / 재진' 병원 용어 2탭",
          desc: "의원 접수 기준 그대로 초진과 재진 두 탭을 맨 위에 두었습니다.",
          quote: "\"초진이랑 재진이 뭐가 다른지 모르겠고, 나는 지난번에도 여기 왔는데.\"",
          source: "정병철(68세 · 재진) · 1주 차 현장 테스트"
        },
        {
          step: 2, ver: 5, date: "2주 차 · 2026년 4월 17일", isFinal: false,
          title: "'처음 와요 / 와 본 적 있어요' 쉬운 말 교체",
          desc: "병원 용어를 일상어로 바꿨으나 본인 외 대리 예약은 구분하지 못했습니다.",
          quote: "\"어머니 대신 예약하는데 제 이름으로 들어가 버려요.\"",
          source: "오현정(59세 · 보호자) · 2주 차 테스트 · 대리 예약 비중 23%"
        },
        {
          step: 3, ver: 10, date: "4주 차 · 2026년 4월 30일", isFinal: true,
          title: "'본인 / 가족 대신' + '처음 / 다시 방문' 한 줄 통합",
          desc: "보호자 대리 예약을 첫 줄 왼쪽에 분리하고, 방문 횟수는 오른쪽 보조 토글로 묶었습니다.",
          quote: "전체 예약의 23%를 차지한 가족 대리 예약 오류를 줄이고, 병원 용어를 모두 일상어로 바꿨습니다.",
          source: "4~6주 차 검증 · 방문 구분·의사 관련 이탈 21건 → 3건"
        }
      ]
    },
    {
      id: "z3", num: "03", code: "CAT-03", name: "날짜 고르기",
      coverHint: "28px 월간 달력을 접고 사흘 큰 카드에 진료 가능 여부를 먼저 적은 자리",
      stages: [
        {
          step: 1, ver: 1, date: "1주 차 · 2026년 4월 6일", isFinal: false,
          title: "7열 월간 미니 달력 전체 펼침",
          desc: "한 달 날짜를 7열 격자(칸 크기 28px)로 한꺼번에 펼쳤습니다.",
          quote: "\"오늘이 며칠인지도 헷갈리는데 숫자가 깨알 같아서 자꾸 옆 날짜가 눌려요.\"",
          source: "김미경(64세 · 초진) · 1주 차 테스트 · 날짜 오터치 14회"
        },
        {
          step: 2, ver: 3, date: "2주 차 · 2026년 4월 13일", isFinal: false,
          title: "숫자만 나열한 14일 가로 띠",
          desc: "달력을 접어 14일 날짜 숫자(18, 19, 20…)를 가로 스크롤 띠로 바꿨습니다.",
          quote: "\"18일이 오늘인지 내일인지 몰라서 한참 달력을 다시 봤어요.\"",
          source: "박순자(71세 · 초진) · 2주 차 현장 테스트"
        },
        {
          step: 3, ver: 9, date: "4주 차 · 2026년 4월 27일", isFinal: false,
          title: "'오늘·내일·모레' 3칸 카드 (휴진 미표시)",
          desc: "가장 많이 쓰는 사흘을 큰 카드로 키웠지만 휴진·마감 여부를 적지 않았습니다.",
          quote: "\"내일 눌렀더니 토요일 오후 휴진이라 시간 칸이 텅 비어 있었어요.\"",
          source: "한도윤(37세 · 재진) · 4주 차 현장 테스트"
        },
        {
          step: 4, ver: 12, date: "5주 차 · 2026년 5월 7일", isFinal: true,
          title: "사흘 큰 카드 + '오전·오후 가능' 사전 요약",
          desc: "오늘(수)·내일(목)·모레(금) 3칸을 48px 이상 터치 영역으로 키우고 가능 시간대를 미리 적었습니다.",
          quote: "동네 의원 예약의 89%가 사흘 안에 몰려 3칸에 집중하고, 누르기 전에 진료 가능 여부를 먼저 알립니다.",
          source: "5~6주 차 검증 · 60세 이상 날짜 오터치 0건"
        }
      ]
    }
  ];

  window.D34 = {
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    Z0: Z0,
    ZONES: ZONES
  };
}(window, document));

/* Deck 034 Part 2: Z4-Z7, VERSIONS(14), DROPS(4), METRICS, UNRESOLVED(3), DISCARDED(3) */
(function (D34) {
  "use strict";

  D34.ZONES.push(
    {
      id: "z4", num: "04", code: "CAT-04", name: "시간 고르기",
      coverHint: "시계 다이얼을 버리고 오전·오후 3열 큰 단추와 마감 글자로 바꾼 자리",
      stages: [
        {
          step: 1, ver: 1, date: "1주 차 · 2026년 4월 6일", isFinal: false,
          title: "30분 단위 드롭다운 목록 (16개)",
          desc: "09:00부터 17:30까지 16개 시간을 좁은 드롭다운 목록으로 접어 두었습니다.",
          quote: "\"목록을 올렸다 내렸다 하다가 손가락이 미끄러져서 엉뚱한 시간을 골랐어요.\"",
          source: "박순자(71세 · 초진) · 1주 차 현장 테스트"
        },
        {
          step: 2, ver: 4, date: "2주 차 · 2026년 4월 16일", isFinal: false,
          title: "4열 시간 칩 (지난 시간·마감 모두 회색)",
          desc: "드롭다운을 4열 칩으로 펼쳤으나 마감과 지난 시간을 같은 회색으로만 표시했습니다.",
          quote: "\"오전 열 시면 아직 안 지났는데 왜 회색이에요?\"",
          source: "박순자(71세 · 초진) · 2주 차 테스트 · 회색 칩 반복 터치 9회"
        },
        {
          step: 3, ver: 8, date: "3주 차 · 2026년 4월 24일", isFinal: false,
          title: "시계 눈금 가로 다이얼 (버린 안 #2)",
          desc: "16개 칩을 한 줄로 줄이려고 손가락으로 밀어 맞추는 가로 다이얼을 시험했습니다.",
          quote: "\"점심시간에 빨리 잡으려고 켰는데 슬라이더 돌리느라 10초 넘게 썼어요.\"",
          source: "한도윤(37세 · 재진) · 3주 차 테스트 · 평균 조작 11.4초"
        },
        {
          step: 4, ver: 13, date: "6주 차 · 2026년 5월 11일", isFinal: true,
          title: "오전·오후 3열 큰 단추 + '마감' 글자 명시",
          desc: "눈금 다이얼을 버리고 3열 큰 단추로 펼쳤습니다. 찬 시간은 색이 아니라 '마감' 글자로 알립니다.",
          quote: "색 단독 구분을 없애 오해를 차단하고, 마감 칸을 눌러도 다음 빈 시간을 바로 안내하게 고쳤습니다.",
          source: "6주 차 검증 · 날짜·시간 이탈 38건 → 4건 · 평균 조작 3.2초"
        }
      ]
    },
    {
      id: "z5", num: "05", code: "CAT-05", name: "담당 의사",
      coverHint: "의사 약력 카드를 빼고 '가장 빠른 의사'를 기본값으로 둔 자리",
      stages: [
        {
          step: 1, ver: 1, date: "1주 차 · 2026년 4월 6일", isFinal: false,
          title: "의사 약력 3줄 카드 2개 (필수 선택)",
          desc: "최영호 원장과 김다은 과장의 약력 카드를 나열하고 반드시 한 분을 고르게 했습니다.",
          quote: "\"의사 선생님을 꼭 골라야 넘어가는데, 아무나 빨리 되는 분이면 되거든요.\"",
          source: "오현정(59세 · 보호자) · 1주 차 현장 테스트"
        },
        {
          step: 2, ver: 6, date: "3주 차 · 2026년 4월 20일", isFinal: false,
          title: "의사 선택을 다음 화면 모달로 분리",
          desc: "본 화면을 줄이려고 의사 선택 단계를 별도 다음 화면으로 넘겼습니다.",
          quote: "\"화면이 또 바뀌니까 방금 고른 시간이 사라진 줄 알고 뒤로 가기를 눌렀어요.\"",
          source: "이영수(74세 · 재진) · 3주 차 테스트 · 중도 이탈 2명"
        },
        {
          step: 3, ver: 11, date: "5주 차 · 2026년 5월 4일", isFinal: true,
          title: "'가장 빠른 의사' 기본 선택 + 원장·과장 전환",
          desc: "가장 빠른 의사를 미리 골라 두고, 지정 진료가 필요한 환자만 한 번 눌러 바꾸게 했습니다.",
          quote: "열 가운데 일곱이 빠른 진료를 원해 기본값으로 판단 부담을 덜고, 화면 이동도 없앴습니다.",
          source: "5~6주 차 검증 · 기본값 그대로 예약 71% · 완료 시간 18초 단축"
        }
      ]
    },
    {
      id: "z6", num: "06", code: "CAT-06", name: "증상 메모",
      coverHint: "신체 그림 맵을 내리고 자주 쓰는 4개 증상 칩을 선택 사항으로 둔 자리",
      stages: [
        {
          step: 1, ver: 1, date: "1주 차 · 2026년 4월 6일", isFinal: false,
          title: "필수 입력 서술형 텍스트 상자",
          desc: "증상을 직접 적어야 예약 단추가 열리도록 필수 입력창을 두었습니다.",
          quote: "\"증상을 뭘 쓰라는 건지 몰라서 한참 멈췄어요. 그냥 '열남'이라고 쓰면 되나요?\"",
          source: "김미경(64세 · 초진) · 1주 차 테스트 · 증상 단계 이탈 14건"
        },
        {
          step: 2, ver: 7, date: "3주 차 · 2026년 4월 22일", isFinal: false,
          title: "신체 부위 일러스트 터치 맵 (버린 안 #3)",
          desc: "글자 입력을 줄이려고 머리·목·가슴·배·관절 그림을 누르는 방식으로 바꿨습니다.",
          quote: "\"약을 타러 온 건데 그림에서 어디를 눌러야 할지 모르겠어요.\"",
          source: "박순자(71세 · 고혈압 약 처방) · 3주 차 현장 테스트"
        },
        {
          step: 3, ver: 11, date: "5주 차 · 2026년 5월 4일", isFinal: true,
          title: "선택 사항 전환 + 자주 쓰는 4개 칩",
          desc: "필수 조건을 풀고 '감기·몸살 / 약 처방 / 정기검진 / 직접 쓰기' 칩 4개로 바꿨습니다.",
          quote: "동네 내과 방문의 78%가 세 목적에 모여 한 번 누르기로 대체하고, 비워도 예약되게 풀었습니다.",
          source: "5~6주 차 검증 · 증상 단계 이탈 14건 → 1건"
        }
      ]
    },
    {
      id: "z7", num: "07", code: "CAT-07", name: "예약 단추",
      coverHint: "단추 바로 위에 고른 날짜·시간 요약 띠를 얹고 누락 안내를 붙인 자리",
      stages: [
        {
          step: 1, ver: 1, date: "1주 차 · 2026년 4월 6일", isFinal: false,
          title: "스크롤 맨 아래 텍스트 링크 '예약 완료하기 >'",
          desc: "테두리 없는 파란 밑줄 글씨를 화면 맨 아래에 두었습니다.",
          quote: "\"누르는 데가 어디예요? 글씨만 있지 단추가 안 보여요.\"",
          source: "박순자(71세 · 초진) · 1주 차 테스트 · 단추 단계 이탈 27건"
        },
        {
          step: 2, ver: 2, date: "1주 차 · 2026년 4월 9일", isFinal: false,
          title: "하단 고정 단추 (미선택 시 회색 무반응)",
          desc: "바닥에 큰 단추를 고정했지만 필수 항목이 비면 눌러도 아무 반응이 없었습니다.",
          quote: "\"눌렀는데 아무 말이 없어서 먹통인 줄 알았어요.\"",
          source: "강혜진(46세 · 초진) · 2주 차 테스트 · 비활성 단추 연타 6회"
        },
        {
          step: 3, ver: 9, date: "4주 차 · 2026년 4월 27일", isFinal: false,
          title: "진한 청록 단추 '예약 확정하기' (요약 없음)",
          desc: "단추를 진한 청록으로 키웠지만 고른 날짜·시간이 단추 근처에 보이지 않았습니다.",
          quote: "\"예약 누르기 전에 내가 고른 날짜랑 시간이 맞는지 한눈에 안 보여서 불안했어요.\"",
          source: "한도윤(37세 · 재진) · 4주 차 현장 테스트"
        },
        {
          step: 4, ver: 14, date: "6주 차 · 2026년 5월 15일", isFinal: true,
          title: "선택 요약 띠 + '이 시간으로 예약하기'",
          desc: "단추 바로 위에 '오늘(수) 10:30 · 가장 빠른 의사' 요약 띠를 붙이고 누락 시 빠진 칸으로 안내합니다.",
          quote: "마지막 확인을 단추 바로 위에 붙여 오예약을 막고, 동사형 문구로 다음 행동을 분명히 했습니다.",
          source: "6주 차 최종 검증 · 단추 단계 이탈 27건 → 2건 · 오예약 0건"
        }
      ]
    }
  );

  D34.ZONE_MAP = {};
  D34.ZONES.forEach(function (z) { D34.ZONE_MAP[z.id] = z; });

  D34.FINAL_STEPS = { z1: 4, z2: 3, z3: 4, z4: 4, z5: 3, z6: 3, z7: 4 };

  D34.VERSIONS = [
    { ver: 1,  date: "1주 차 · 2026년 4월 6일",  steps: { z1:1, z2:1, z3:1, z4:1, z5:1, z6:1, z7:1 }, changed: [],          diff: 0, rate: 60, sec: 168, note: "첫 시안. 달력·드롭다운·의사 약력·필수 서술창을 한 화면에 모두 넣었다." },
    { ver: 2,  date: "1주 차 · 2026년 4월 9일",  steps: { z1:1, z2:1, z3:1, z4:1, z5:1, z6:1, z7:2 }, changed: ["z7"],      diff: 1, rate: 63, sec: 158, note: "텍스트 링크를 하단 고정 단추로 바꿨다. 아직 미선택 시 무반응이다." },
    { ver: 3,  date: "2주 차 · 2026년 4월 13일", steps: { z1:1, z2:1, z3:2, z4:1, z5:1, z6:1, z7:2 }, changed: ["z3"],      diff: 2, rate: 65, sec: 150, note: "깨알 같은 월간 달력을 접고 14일 가로 날짜 띠로 바꿨다." },
    { ver: 4,  date: "2주 차 · 2026년 4월 16일", steps: { z1:2, z2:1, z3:2, z4:2, z5:1, z6:1, z7:2 }, changed: ["z1","z4"], diff: 4, rate: 66, sec: 142, note: "상단에 빨간 대기 배지를 달고, 드롭다운을 4열 시간 칩으로 펼쳤다." },
    { ver: 5,  date: "2주 차 · 2026년 4월 17일", steps: { z1:2, z2:2, z3:2, z4:2, z5:1, z6:1, z7:2 }, changed: ["z2"],      diff: 5, rate: 68, sec: 136, note: "'초진·재진'을 '처음 와요·와 본 적 있어요'로 고쳐 용어 장벽을 낮췄다." },
    { ver: 6,  date: "3주 차 · 2026년 4월 20일", steps: { z1:2, z2:2, z3:2, z4:2, z5:2, z6:1, z7:2 }, changed: ["z5"],      diff: 6, rate: 64, sec: 144, note: "의사 선택을 다음 화면 모달로 뺐더니, 고른 시간이 사라진 줄 알고 이탈했다." },
    { ver: 7,  date: "3주 차 · 2026년 4월 22일", steps: { z1:2, z2:2, z3:2, z4:2, z5:2, z6:2, z7:2 }, changed: ["z6"],      diff: 7, rate: 62, sec: 148, note: "서술창 대신 신체 부위 일러스트 맵을 넣었으나 약 처방 환자가 멈췄다." },
    { ver: 8,  date: "3주 차 · 2026년 4월 24일", steps: { z1:3, z2:2, z3:2, z4:3, z5:2, z6:2, z7:2 }, changed: ["z1","z4"], diff: 7, rate: 58, sec: 154, note: "사진 배너와 시계 다이얼을 넣은 3주 차 시안. 가장 예뻤지만 완료율은 최저였다." },
    { ver: 9,  date: "4주 차 · 2026년 4월 27일", steps: { z1:3, z2:2, z3:3, z4:3, z5:2, z6:2, z7:3 }, changed: ["z3","z7"], diff: 7, rate: 67, sec: 124, note: "14일 띠를 '오늘·내일·모레' 3칸으로 줄이고 하단 단추를 진한 청록으로 키웠다." },
    { ver: 10, date: "4주 차 · 2026년 4월 30일", steps: { z1:3, z2:3, z3:3, z4:3, z5:2, z6:2, z7:3 }, changed: ["z2"],      diff: 7, rate: 72, sec: 108, note: "대리 예약이 23%인 것을 확인하고 '본인·가족 대신' 토글을 첫 줄에 넣었다." },
    { ver: 11, date: "5주 차 · 2026년 5월 4일",  steps: { z1:3, z2:3, z3:3, z4:3, z5:3, z6:3, z7:3 }, changed: ["z5","z6"], diff: 7, rate: 77, sec: 86,  note: "'가장 빠른 의사'를 기본값으로 두고, 증상을 선택형 4개 칩으로 바꿨다." },
    { ver: 12, date: "5주 차 · 2026년 5월 7일",  steps: { z1:4, z2:3, z3:4, z4:3, z5:3, z6:3, z7:3 }, changed: ["z1","z3"], diff: 7, rate: 82, sec: 72,  note: "아까웠던 사진 배너를 내려 공간을 비우고, 날짜 칸에 오전·오후 가능을 적었다." },
    { ver: 13, date: "6주 차 · 2026년 5월 11일", steps: { z1:4, z2:3, z3:4, z4:4, z5:3, z6:3, z7:3 }, changed: ["z4"],      diff: 7, rate: 85, sec: 60,  note: "다이얼을 버리고 오전·오후 3열 큰 단추와 '마감' 글자 안내를 붙였다." },
    { ver: 14, date: "6주 차 · 2026년 5월 15일", steps: { z1:4, z2:3, z3:4, z4:4, z5:3, z6:3, z7:4 }, changed: ["z7"],      diff: 7, rate: 88, sec: 54,  note: "단추 바로 위에 선택 요약 띠를 얹고 누락 안내를 붙여 14안을 완성했다." }
  ];

  D34.DROPS = [
    { id: "d1", rank: 1, count: 38, pct: 38, label: "날짜·시간 조작 실패", zones: ["z3","z4"], title: "깨알 달력과 미끄러지는 목록", quote: "\"오늘이 며칠인지도 헷갈리는데 숫자가 깨알 같아서 자꾸 옆 날짜가 눌려요.\"", who: "김미경 · 64세(초진)", fix: "사흘 큰 카드와 오전·오후 3열 단추로 바꿨습니다." },
    { id: "d2", rank: 2, count: 27, pct: 27, label: "예약 단추 못 찾음·무반응", zones: ["z7"], title: "단추처럼 안 보이는 완료 글씨", quote: "\"누르는 데가 어디예요? 글씨만 있지 단추가 안 보여요.\"", who: "박순자 · 71세(초진)", fix: "하단 고정 요약 띠와 진한 예약 단추로 묶었습니다." },
    { id: "d3", rank: 3, count: 21, pct: 21, label: "방문 구분·의사 선택 막힘", zones: ["z2","z5"], title: "낯선 용어와 의사 필수 선택", quote: "\"초진이랑 재진이 뭐가 다른지 모르겠고, 나는 지난번에도 여기 왔는데.\"", who: "정병철 · 68세(재진)", fix: "일상어로 바꾸고 가장 빠른 의사를 기본값으로 뒀습니다." },
    { id: "d4", rank: 4, count: 14, pct: 14, label: "증상 직접 입력 부담", zones: ["z6"], title: "빈 서술창 앞의 멈춤", quote: "\"증상을 뭘 쓰라는 건지 몰라서 한참 멈췄어요. 그냥 '열남'이라고 쓰면 되나요?\"", who: "김미경 · 64세(초진)", fix: "필수 입력을 풀고 자주 쓰는 증상 4개 칩을 뒀습니다." }
  ];

  D34.METRICS = {
    senior:  { id: "senior",  label: "60세 이상", sample: 250, preRate: 60.0, postRate: 88.0, rateDelta: "+28.0%p", preSec: 168, postSec: 54, secDelta: "-114초", preDrop: 100, postDrop: 30, dropDelta: "-70.0%" },
    all:     { id: "all",     label: "전체 연령", sample: 600, preRate: 76.0, postRate: 93.5, rateDelta: "+17.5%p", preSec: 96,  postSec: 38, secDelta: "-58초",  preDrop: 144, postDrop: 39, dropDelta: "-72.9%" },
    under60: { id: "under60", label: "60세 미만", sample: 350, preRate: 87.4, postRate: 97.4, rateDelta: "+10.0%p", preSec: 61,  postSec: 28, secDelta: "-33초",  preDrop: 44,  postDrop: 9,  dropDelta: "-79.5%" }
  };

  D34.UNRESOLVED = [
    { id: "u1", num: "01", title: "본인인증 6자리 입력", count: 11, short: "예약 화면 앞의 통신사 인증창에서 70대가 멈춥니다.", detail: "다음 과제: 외부 모듈이라 6주 범위에서 빠졌습니다. 다음 분기에 간편인증으로 바꾸는 안을 개발팀과 합의했습니다." },
    { id: "u2", num: "02", title: "현장 대기 15분 오차", count: 6, short: "접수대 수기 입력이 늦으면 앱의 대기 시간과 실제가 어긋납니다.", detail: "다음 과제: 디자인으로 가릴 문제가 아닙니다. 의원 EMR 접수 상태를 자동 연동하는 API 작업을 백로그에 올렸습니다." },
    { id: "u3", num: "03", title: "외국어 보호자 증상 칩", count: 3, short: "증상 칩이 한글뿐이라 외국인 보호자가 선택지를 못 읽었습니다.", detail: "다음 과제: 다음 배포에서 영·중·베트남어 4개 증상 칩과 쉬운 그림 표식을 함께 넣습니다." }
  ];

  D34.SCREEN_RESIDUAL_DROP = 10; /* 4 + 3 + 2 + 1 */

  D34.DISCARDED = [
    {
      id: "k1", code: "CAT-01 · v08 · 3주 차 폐기", title: "의원 전경 사진 배너", zone: "z1", oldStep: 3, newStep: 4,
      loved: "내부 리뷰에서 \"브랜드 인상이 가장 좋다\"는 평을 받았습니다.",
      dropped: "시간 칸이 아래로 밀려 60세 이상 20명 중 11명이 못 찾았습니다.",
      quote: "\"사진이 멋있긴 한데, 시간 고르는 데가 밑으로 숨어서 못 찾았어요.\"",
      who: "정병철 · 68세"
    },
    {
      id: "k2", code: "CAT-04 · v08 · 3주 차 폐기", title: "시계 눈금 가로 다이얼", zone: "z4", oldStep: 3, newStep: 4,
      loved: "손맛이 좋아 보였고 16개 시간 칩을 한 줄로 접을 수 있었습니다.",
      dropped: "30분 칸에 멈추기 어려워 30대 참가자도 평균 11.4초를 썼습니다.",
      quote: "\"점심시간에 빨리 잡으려고 켰는데 슬라이더 돌리느라 10초 넘게 썼어요.\"",
      who: "한도윤 · 37세"
    },
    {
      id: "k3", code: "CAT-06 · v07 · 3주 차 폐기", title: "신체 부위 일러스트 맵", zone: "z6", oldStep: 2, newStep: 3,
      loved: "글을 치기 싫어하는 환자에게 직관적인 그림 입력처럼 보였습니다.",
      dropped: "약 처방이나 정기검진 환자는 누를 부위가 없어 멈췄습니다.",
      quote: "\"약을 타러 온 건데 그림에서 어디를 눌러야 할지 모르겠어요.\"",
      who: "박순자 · 71세"
    }
  ];
}(window.D34));

/* Deck 034 Part 3: Specimen Renderer (25 zone states), View Transition helper, Probe helpers */
(function (window, document, D34) {
  "use strict";

  function renderZoneInner(zId, step) {
    if (zId === "z1") {
      if (step === 1) {
        return '<div class="z1-s1"><div class="z1-name">솔빛내과의원</div><div class="z1-meta">은평구 녹번로 42 · 평일 09:00–18:00 · 점심 13:00–14:00</div></div>';
      }
      if (step === 2) {
        return '<div class="z1-s2"><div class="z1-name">솔빛내과의원</div><span class="z1-warn">대기 12명 · 혼잡</span></div>';
      }
      if (step === 3) {
        return '<div class="z1-s3"><div class="z1-photo">' +
          '<svg class="z1-photo-art" viewBox="0 0 96 58" aria-hidden="true">' +
          '<rect x="6" y="14" width="54" height="40" rx="2" fill="#5A877E" stroke="#A6CBC3" stroke-width="1"/>' +
          '<rect x="14" y="22" width="10" height="12" fill="#E6F2EF"/><rect x="30" y="22" width="10" height="12" fill="#E6F2EF"/>' +
          '<rect x="46" y="22" width="8" height="12" fill="#E6F2EF"/><rect x="26" y="40" width="14" height="14" fill="#27413D"/>' +
          '<circle cx="76" cy="30" r="14" fill="#4B786F"/><rect x="74" y="42" width="4" height="12" fill="#27413D"/>' +
          '</svg>' +
          '<div class="z1-photo-tag">SOLBIT INTERNAL MEDICINE</div>' +
          '<div class="z1-photo-title">솔빛내과의원</div>' +
          '<div class="z1-photo-sub">편안한 동네 주치의 · 1층 접수</div>' +
          '</div></div>';
      }
      return '<div class="z1-s4"><div class="z1-name">솔빛내과의원</div><span class="z1-wait">지금 약 20분 대기</span></div>';
    }

    if (zId === "z2") {
      if (step === 1) {
        return '<div class="z2-s1"><span class="z2-tab is-on">초진</span><span class="z2-tab">재진</span></div>';
      }
      if (step === 2) {
        return '<div class="z2-s2"><span class="z2-tab">처음 와요</span><span class="z2-tab is-on">와 본 적 있어요</span></div>';
      }
      return '<div class="z2-s3">' +
        '<div class="z2-pill-grp"><span class="z2-pill is-on">본인</span><span class="z2-pill">가족 대신</span></div>' +
        '<div class="z2-pill-grp"><span class="z2-pill">처음</span><span class="z2-pill is-sub-on">다시 방문</span></div>' +
        '</div>';
    }

    if (zId === "z3") {
      if (step === 1) {
        return '<div class="z3-s1"><div class="z-lbl"><span>2026년 5월</span><span>달력 선택</span></div>' +
          '<div class="z3-cal">' +
          '<span class="is-hd">일</span><span class="is-hd">월</span><span class="is-hd">화</span><span class="is-hd">수</span><span class="is-hd">목</span><span class="is-hd">금</span><span class="is-hd">토</span>' +
          '<span>10</span><span>11</span><span>12</span><span>13</span><span>14</span><span>15</span><span>16</span>' +
          '<span>17</span><span>18</span><span>19</span><span class="is-on">20</span><span>21</span><span>22</span><span>23</span>' +
          '<span>24</span><span>25</span><span>26</span><span>27</span><span>28</span><span>29</span><span>30</span>' +
          '</div></div>';
      }
      if (step === 2) {
        return '<div class="z3-s2"><div class="z-lbl"><span>예약 날짜</span><span>좌우로 밀기 →</span></div>' +
          '<div class="z3-strip"><span>18</span><span>19</span><span class="is-on">20</span><span>21</span><span>22</span><span>23</span><span>24</span></div></div>';
      }
      if (step === 3) {
        return '<div class="z3-s3"><div class="z-lbl"><span>날짜 선택</span><span>다른 날 ›</span></div>' +
          '<div class="z3-cards">' +
          '<div class="z3-card is-on"><b>오늘 (수)</b><i>5월 20일</i></div>' +
          '<div class="z3-card"><b>내일 (목)</b><i>5월 21일</i></div>' +
          '<div class="z3-card"><b>모레 (금)</b><i>5월 22일</i></div>' +
          '</div></div>';
      }
      return '<div class="z3-s4"><div class="z-lbl"><span>날짜 선택</span><span>다른 날 ›</span></div>' +
        '<div class="z3-cards">' +
        '<div class="z3-card is-on"><b>오늘(수) 5/20</b><i>오전·오후 가능</i></div>' +
        '<div class="z3-card"><b>내일(목) 5/21</b><i>오전·오후 가능</i></div>' +
        '<div class="z3-card"><b>모레(금) 5/22</b><i>오전만 가능</i></div>' +
        '</div></div>';
    }

    if (zId === "z4") {
      if (step === 1) {
        return '<div class="z4-s1"><div class="z-lbl"><span>희망 시간</span><span>16개 항목</span></div>' +
          '<div class="z4-select"><span>오전 10:30 선택됨</span><span>▼</span></div></div>';
      }
      if (step === 2) {
        return '<div class="z4-s2"><div class="z-lbl"><span>시간 선택</span><span>30분 간격</span></div>' +
          '<div class="z4-grid4">' +
          '<span class="z4-chip is-dim">09:30</span><span class="z4-chip is-dim">10:00</span><span class="z4-chip is-on">10:30</span><span class="z4-chip">11:00</span>' +
          '<span class="z4-chip">11:30</span><span class="z4-chip is-dim">14:00</span><span class="z4-chip">14:30</span><span class="z4-chip">15:00</span>' +
          '</div></div>';
      }
      if (step === 3) {
        var ticks = "";
        for (var i = 0; i < 19; i++) {
          ticks += '<i' + (i % 3 === 0 ? ' class="is-tall"' : '') + '></i>';
        }
        return '<div class="z4-s3"><div class="z-lbl"><span>시간 다이얼</span><span>밀어서 맞추기</span></div>' +
          '<div class="z4-dial"><div class="z4-dial-val"><span>09:00</span><span>선택: 오전 10:30</span><span>17:30</span></div>' +
          '<div class="z4-dial-ticks">' + ticks + '<span class="z4-dial-knob"></span></div></div></div>';
      }
      return '<div class="z4-s4"><div class="z-lbl"><span>오전 · 오후 시간</span><span>빈 시간만 바로 예약</span></div>' +
        '<div class="z4-grid3">' +
        '<span class="z4-slot is-full">10:00 마감</span><span class="z4-slot is-on">10:30</span><span class="z4-slot">11:00</span>' +
        '<span class="z4-slot">11:30</span><span class="z4-slot">14:00</span><span class="z4-slot">14:30</span>' +
        '</div></div>';
    }

    if (zId === "z5") {
      if (step === 1) {
        return '<div class="z5-s1"><div class="z-lbl"><span>담당 의사 (필수)</span><span>1명 선택</span></div>' +
          '<div class="z5-cards">' +
          '<div class="z5-card"><b>최영호 원장</b><span>내과 전문의 · 소화기·고혈압</span></div>' +
          '<div class="z5-card"><b>김다은 과장</b><span>내과 전문의 · 호흡기·당뇨</span></div>' +
          '</div></div>';
      }
      if (step === 2) {
        return '<div class="z5-s2"><span class="z5-modal-hint">담당 의사</span><span class="z5-modal-go">다음 화면에서 선택 →</span></div>';
      }
      return '<div class="z5-s3"><span class="z5-opt is-on">가장 빠른 의사</span><span class="z5-opt">최영호 원장</span><span class="z5-opt">김다은 과장</span></div>';
    }

    if (zId === "z6") {
      if (step === 1) {
        return '<div class="z6-s1"><div class="z-lbl"><span>증상 입력 (필수)</span><span>최소 5자</span></div>' +
          '<div class="z6-ta">어디가 어떻게 아프신지 자세히 적어 주세요…</div></div>';
      }
      if (step === 2) {
        return '<div class="z6-s2"><div class="z-lbl"><span>아픈 부위를 눌러 주세요</span><span>신체 맵</span></div>' +
          '<div class="z6-body-row">' +
          '<svg class="z6-body-svg" viewBox="0 0 72 38" aria-hidden="true">' +
          '<circle cx="16" cy="9" r="5" fill="#DCE5E3" stroke="#5D716D" stroke-width="1"/>' +
          '<rect x="11" y="15" width="10" height="13" rx="3" fill="#F7E8E5" stroke="#B33A2B" stroke-width="1.2"/>' +
          '<line x1="13" y1="28" x2="13" y2="36" stroke="#5D716D" stroke-width="2"/>' +
          '<line x1="19" y1="28" x2="19" y2="36" stroke="#5D716D" stroke-width="2"/>' +
          '<circle cx="48" cy="19" r="12" fill="none" stroke="#B6C4C1" stroke-dasharray="2 2"/>' +
          '<circle cx="48" cy="19" r="3" fill="#B33A2B"/>' +
          '</svg>' +
          '<div class="z6-body-tags"><span>머리</span><span>목</span><span class="is-on">가슴</span><span>배</span><span>관절</span></div>' +
          '</div></div>';
      }
      return '<div class="z6-s3"><div class="z-lbl"><span>방문 목적 (선택)</span><span>안 골라도 됨</span></div>' +
        '<div class="z6-chips"><span class="z6-chip">감기·몸살</span><span class="z6-chip is-on">약 처방</span><span class="z6-chip">정기검진</span><span class="z6-chip">직접 쓰기</span></div></div>';
    }

    /* z7 */
    if (step === 1) {
      return '<div class="z7-s1"><span class="z7-link">예약 완료하기 &gt;</span></div>';
    }
    if (step === 2) {
      return '<div class="z7-s2"><span class="z7-btn-gray">예약하기</span></div>';
    }
    if (step === 3) {
      return '<div class="z7-s3"><span class="z7-btn-teal">예약 확정하기</span></div>';
    }
    return '<div class="z7-s4"><div class="z7-sum">오늘(수) 10:30 · 가장 빠른 의사</div><span class="z7-btn-teal">이 시간으로 예약하기</span></div>';
  }

  function renderPhone(container, stepsMap, opts) {
    opts = opts || {};
    var activeZone = opts.activeZone || "";
    var hiList = opts.highlightZones || [];
    var showPin = !!opts.showPin;
    var compact = !!opts.compact;
    var vtActive = !!opts.vtActive;
    var html = '<div class="phone-frame' + (compact ? ' is-compact' : '') + '" data-outside="z0">' +
      '<div class="phone-screen ex-mini">' +
      '<div class="phone-status" data-outside="z0"><span>09:41</span><span>오늘의원</span><span>5G · 92%</span></div>' +
      '<div class="phone-body">';
    for (var i = 0; i < D34.ZONES.length; i++) {
      var z = D34.ZONES[i];
      var st = stepsMap && stepsMap[z.id] ? stepsMap[z.id] : D34.FINAL_STEPS[z.id];
      var isAct = activeZone === z.id;
      var isHi = hiList.indexOf(z.id) >= 0;
      var isRew = opts.markRewound && st < D34.FINAL_STEPS[z.id];
      var hasPin = showPin && (isAct || isHi);
      var cls = "zone-box" +
        (isAct ? " is-active" : "") +
        (isHi ? " is-changed" : "") +
        (isRew ? " is-rewound" : "") +
        (hasPin ? " has-pin" : "") +
        (vtActive && isAct ? " vt-zone" : "");
      var pinHtml = "";
      if (hasPin) {
        pinHtml = '<div class="zone-pin-row"><span class="zone-pin">' + z.code + (opts.showStageInPin ? " · " + st + "/" + z.stages.length : "") + '</span></div>';
      }
      html += '<button type="button" class="' + cls + '" data-zone="' + z.id + '">' +
        pinHtml + renderZoneInner(z.id, st) + '</button>';
    }
    html += '</div></div></div>';
    container.innerHTML = html;
  }

  function vt(fn) {
    if (document.startViewTransition && window.PH && !window.PH.still()) {
      try { document.startViewTransition(fn); return; } catch (e) { }
    }
    fn();
  }

  function checkData() {
    var stages = 0;
    for (var i = 0; i < D34.ZONES.length; i++) { stages += D34.ZONES[i].stages.length; }
    var dropSum = 0;
    for (var j = 0; j < D34.DROPS.length; j++) { dropSum += D34.DROPS[j].count; }
    var unresSum = D34.SCREEN_RESIDUAL_DROP;
    for (var k = 0; k < D34.UNRESOLVED.length; k++) { unresSum += D34.UNRESOLVED[k].count; }
    var allSum = D34.METRICS.senior.sample + D34.METRICS.under60.sample;
    return "zones=" + D34.ZONES.length +
      ";stages=" + stages +
      ";vers=" + D34.VERSIONS.length +
      ";dropSum=" + dropSum +
      ";unresSum=" + unresSum +
      ";allSum=" + allSum;
  }

  function noOverflow() {
    return String(document.documentElement.scrollWidth <= 1280 && document.documentElement.scrollHeight <= 720);
  }

  function smallTextCount() {
    var root = document.getElementById("stage") || document.body;
    var els = root.querySelectorAll("*");
    var cnt = 0;
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.closest && (el.closest(".ex-mini") || el.closest("[hidden]"))) { continue; }
      var hasText = false;
      for (var c = 0; c < el.childNodes.length; c++) {
        var n = el.childNodes[c];
        if (n.nodeType === 3 && n.nodeValue && n.nodeValue.trim().length > 0) { hasText = true; break; }
      }
      if (!hasText) { continue; }
      var cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) { continue; }
      var r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) { continue; }
      if (parseFloat(cs.fontSize) < 17.9) { cnt++; }
    }
    return cnt;
  }

  function pinOverlapCount() {
    var pins = document.querySelectorAll(".zone-pin-row");
    var cnt = 0;
    for (var i = 0; i < pins.length; i++) {
      var pr = pins[i].getBoundingClientRect();
      var sib = pins[i].nextElementSibling;
      if (!sib) { continue; }
      var sr = sib.getBoundingClientRect();
      if (pr.bottom > sr.top + 1) { cnt++; }
    }
    return cnt;
  }

  D34.renderZoneInner = renderZoneInner;
  D34.renderPhone = renderPhone;
  D34.vt = vt;
  D34.checkData = checkData;
  D34.noOverflow = noOverflow;
  D34.smallTextCount = smallTextCount;
  D34.pinOverlapCount = pinOverlapCount;
}(window, document, window.D34));
