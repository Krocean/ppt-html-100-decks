# 산이 높으면 골이 깊다

1980년 1월 4일 100에서 시작한 코스피가 2026년 6월 22일 9,114.55까지 올랐다가 12월에 다시 5,000대에 선 기록을, 지폐 한 장에 새긴 산맥으로 읽는 아홉 장짜리 발표다. 산은 확인한 종가로 세운 지형이고, 나머지 그림(나이테, 돌, 절벽, 물줄기, 다리, 밤하늘, 기둥)은 모두 같은 460가닥의 조각선이 모양을 바꾼 것이다. 과거 기록이며 투자 권유가 아니다.

## 파일
- `KOSPI_46_Years.pptm`(Windows와 Mac 공용), `index.html` (브라우저). 방향키·스페이스로 넘긴다. 브라우저에서는 `R` 다시 재생, `F` 전체 화면.

## 만질 것
| 장 | 조작 |
|---|---|
| 1 | 마우스를 옮기면 지폐가 기울고, 좌우로 기울이면 산 속에 숨은 9,114.55가 금빛으로 드러난다 |
| 2 | 붉은 단추를 위아래로 끌면 1980년의 몇 배 높이인지 나온다. 1,000 단위에서 그 선을 넘은 날이 붙는다. 가로선 끝에 그 선을 처음 넘은 해가 적혀 있다 |
| 3 | 푸른 단추를 끌면 푸른 고리가 따라오며(굵은 회색 줄 하나가 1년) 그해와 중심에서 지난 햇수를 센다 |
| 4 | 두 회사의 비중을 끌면 돌의 크기와 저울이 바뀌고, 두 회사가 10% 내릴 때 지수가 받는 몫이 나온다 |
| 5 | 붉은 단추를 끌어 하루를 되감는다. 절벽의 높이와 화면의 기울기가 함께 바뀌고, 가운데에서는 내린 폭의 비율만 나온다(하루 중간의 지수는 확인하지 못했다) |
| 6 | 물길에 마우스를 넣으면 선이 갈라지고, 걸린 선의 수(1가닥 = 1조 원)를 센다 |
| 7 | 빌린 돈을 0에서 300까지 끌면 다리가 처지고, 하루 9.99% 내릴 때 내 돈의 손실률이 나온다 |
| 8 | 날짜 단추를 끌면 그날 종가에 산 사람의 12월 24일 성적이 나온다 |
| 9 | “기둥 둘을 빼 보기”를 누르면 두 기둥이 사라지고 산이 44.58%만큼 낮아진다 |

## 레퍼런스 (움직임과 원리만 가져와 새로 만들었다)
| 번호 | 이름 · 만든 이 · 날짜 | 주소 | 쓴 곳 | 확인 |
|---|---|---|---|---|
| ul11 | Shaders · Engraving · shader-effects-inc · 2026-12-25 | https://www.npmjs.com/package/shaders | 1·8·9장: 어두울수록 굵어지는 조각선 | 코드를 읽음 |
| st8 | facevalue · Athul Iyju Jacob · 2026-12-25 | https://aijacob.github.io/facevalue/ | 1·8·9장: 어두운 곳에 겹치는 교차선, 굴곡을 타는 결 | 코드를 읽음 |
| st9 | Burin-Vec · Lumonopolis · 2026-12-27 | https://lumonopolis.github.io/burin-vec/ | 4·5장: 굵기가 변하는 리본 선으로 돌과 절벽의 결 채우기 | 코드를 읽음 |
| gh26 | PaperPeaks · clamperouge · 2026-12-25 | https://github.com/clamperouge/PaperPeaks | 1장 오프닝: 평평한 종이에서 앞쪽부터 솟는 산맥 | 설명만 봄 |
| st17 | Advanced Terrain Erosion Filter · Rune Skovbo Johansen 외 · 날짜 미확인 | https://www.shadertoy.com/view/sf23W1 | 1장: 식으로 파는 침식 골짜기(원리만 보고 식을 새로 씀) | 코드를 읽음 |
| np12 | holofoil · Akshit Tiwari · 2026-12-13 | https://github.com/AkshitTiwarii/holofoil | 1장: 기울이면 떠오르는 숨은 숫자 | 코드를 읽음 |
| np34 | partenza · Akshit Tiwari · 2026-12-13 | https://github.com/AkshitTiwarii/partenza | 1장 오프닝: 굴러가는 연도 숫자 | 코드를 읽음 |
| ex51 | landloaf 0.3.0 · godzillastaman · 2026-12-27 | https://github.com/godzillastaman/landloaf | 1·8·9장: 높이를 따라 긋되 어느 거리에서나 굵기가 같은 결 | 코드를 읽음 |
| st32 | Readout · Tom Creighton · 2026-12-14 | https://tomcreighton.github.io/readout/ | 4·7장: 문장 안에서 바로 바뀌는 숫자 | 설명만 봄 |

“확인”은 레퍼런스를 모은 사람의 기록을 그대로 옮긴 것이다. 함께 받은 lp19(snow-drift)와 ex52(@lumaform/orb)는 쓰지 않았다.

## 사실 출처
모두 검색 결과에 나타난 기사 내용을 옮긴 것이다. 기사 원문과 한국거래소 원자료는 대조하지 못했다.
- 1980-01-04 = 100, 1,000(1989-03-31), 3,000(2021-01-07, 3,031.68): 뉴시스 2021-01-07 https://www.newsis.com/view/NISX20210107_0001297551
- 2,000(2007-07-25, 2,004.22): 전자신문 2021-01-06 https://m.etnews.com/20210106000153
- 4,000(2025-10-27): 경향신문 2025-10-27 https://www.khan.co.kr/article/202510271831001
- 4,214.17(2025-12-30): 네이트 뉴스 https://m.news.nate.com/view/20251230n28296
- 5,084.85(2026-01-27): 뉴시스 https://www.newsis.com/view/NISX20260127_0003492169
- 6,083.86(2026-02-25): 네이트 뉴스 https://news.nate.com/view/20260225n28316
- 7,384.56(2026-05-06): 뉴시스 https://www.newsis.com/view/NISX20260506_0003618875
- 8,047.51(2026-05-26): 네이트 뉴스 https://news.nate.com/view/20260526n28868
- 9,063.84(2026-06-18): The Korea Times 2026-12-27 https://www.koreatimes.co.kr/economy/20261227/korean-stocks-see-record-rally-sharp-reversal-in-2026
- 9,114.55(2026-06-22, 종가 사상 최고): https://en.wikipedia.org/wiki/KOSPI · 다음 날 8,203.84, -9.99%, 서킷브레이커: 네이트 뉴스 2026-06-23 https://m.news.nate.com/view/20260623n27321
- 8,411.21(2026-06-26): https://www.fntoday.co.kr/news/articleView.html?idxno=387079
- 11-23 ~ 11-25 종가: 아시아투데이 https://www.asiatoday.co.kr/kn/view.php?key=20261125010009982 · 파이낸셜뉴스 https://www.fnnews.com/news/202611231540566252
- 5,150.48(12-18): https://m.news.nate.com/view/20261220n00043 · 5,290.34(12-21): https://www.koreajoongangdaily.com/business/kospi-jumps-nearly-3-as-sentiment-rises-with-robust-export-data/13033873
- 5,246.43(12-24): 서울신문 https://www.seoul.co.kr/news/economy/securities/2026/12/24/20261224500212
- 두 회사 비중 57.1%(6-25), 44.58%(12-11): 네이트 뉴스 2026-12-14 https://news.nate.com/view/20261214n04124 · 1월 초 약 37%: 다음 뉴스 2026-01-09 https://v.daum.net/v/20260109064122609 (우선주를 넣는지에 따라 값이 다르다)
- 외국인 -229.8조, 개인 +90.9조, 기타법인 +89조, 기관 +49.9조(2026-01-02 ~ 12-18): 거래소 집계 보도, MSN 게재 2026-12-21 https://www.msn.com/ko-kr/news/other/%EC%99%B8%EA%B5%AD%EC%9D%B8%EC%9D%B4-%ED%8C%90-%EC%BD%94%EC%8A%A4%ED%94%BC-%EA%B0%9C%EC%9D%B8-%EC%9E%90%EC%82%AC%EC%A3%BC%EA%B0%80-%EB%B0%9B%EC%95%84%EB%83%88%EB%8B%A4-2026-%EC%A6%9D%EC%8B%9C-%EA%B2%B0%EC%82%B0/ar-AA2k0Snc
- 신용융자 잔고 38.6조 원(6-24, 시장 전체): KB증권 뉴스 2026-06-27 https://kbthink.com/news-list/view.html?newsId=20260627083002578
- 단일종목 레버리지 상품 개인 손실 6조 3,130억 원(5-27 ~ 8-14, 확정과 평가 합계): 금감원 자료 보도, 네이트 뉴스 2026-10-21 https://news.nate.com/view/20261021n21766
- “결국은 산이 높으면 골이 깊다고 이제 조정 국면”: 이재명 대통령, 유튜브 ‘대통령의 Y’ 2회, 2026-12-10. 세계일보 https://www.segye.com/newsView/20261211502637

우리가 계산하거나 정한 것
- 능선은 종가 18개와 1,000·4,000을 넘은 날(그 두 날의 종가 값은 확인하지 못해 1,000과 4,000으로 두었다)을 이은 개념도다. 점 사이의 오르내림은 뺐다(1·8·9장에 적어 두었다). 1장과 9장의 가로축은 마지막 14개월을 앞 기간보다 약 54배 넓혀 그렸다.
- 걸린 기간(9년 3개월, 92일 등), 52.5배, 그날 산 사람의 성적, 비중 × 10%의 충격, 빌린 돈의 손실률(이자와 비용 뺌)은 표기한 종가와 비율로 우리가 계산했다.
- 4장의 두 돌은 면적의 합만 비중에 맞췄다. 7장 다리의 처짐, 9장 가는 기둥의 수는 비유다. 38.6조 원과 6.3조 원은 기간과 대상이 달라 서로 견줄 수 없다.

## 글꼴과 라이브러리
- 큰 글자 조선100년체(눈누 `chosun-centennial`), 본문 KBIZ 한마음명조(`kbiz-hanmaum-myungjo`)
- three.js 0.188. 그림 파일 없이 전부 코드로 그렸다. 1장은 발표용 그림이며 화폐가 아니다. 도안은 새로 만든 것이고 실제 지폐의 이름, 인물, 번호, 문양을 쓰지 않았다. 화면에도 “발표용 그림 · 화폐 아님”을 적었다

비공식 발표 자료. 각 회사·기관과 관계없음. 사실은 2026-12-27 기준, 표기된 출처를 따름.
