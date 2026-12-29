/* atlas.js : 빛이 지나는 구멍들. 흰 곳으로 빛이 나온다. SLOT 은 [u, v, w, h] (0..1), 그리고 낱말의 원래 크기 */
const AW = 2048, AH = 2048;
export const SLOT = {};
export function makeAtlas() {
  const c = document.createElement('canvas'); c.width = AW; c.height = AH; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, AW, AH); g.fillStyle = g.strokeStyle = '#fff'; g.textBaseline = 'alphabetic';
  const slot = (name, x, y, w, h, fn) => { SLOT[name] = [x / AW, y / AH, w / AW, h / AH]; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); fn(w, h); g.restore(); };
  const tx = (s, px, x, y, sp = -.03, al = 'center') => { g.font = `${px}px Title`; g.letterSpacing = (px * sp).toFixed(2) + 'px'; g.textAlign = al; g.fillText(s, x, y); };
  slot('title', 0, 0, 1024, 512, (w, h) => { tx('고요를 보러 온', 146, w / 2, 160); tx('700만', 316, w / 2, 474, -.045); });
  slot('quote', 1024, 0, 1024, 576, (w, h) => { tx('두루 헤아리며', 84, 118, 262, -.03, 'left'); tx('깊은 생각에 잠기는 시간', 84, 118, 372, -.035, 'left'); });
  slot('one', 0, 520, 512, 512, (w, h) => { // 1 은 빛기둥이고 도 표시는 둥근 구멍이다
    g.fillRect(238, 14, 40, 484); g.beginPath(); g.moveTo(240, 14); g.lineTo(240, 74); g.quadraticCurveTo(216, 98, 176, 106); g.lineTo(176, 78); g.quadraticCurveTo(214, 58, 238, 14); g.fill(); g.lineWidth = 13; g.beginPath(); g.arc(332, 48, 27, 0, 7); g.stroke(); });
  slot('four', 520, 520, 500, 500, (w, h) => { for (let i = 0; i < 4; i++) g.fillRect(w * (.5 + (i - 1.5) * .2727) - 26, h / 2 - 22, 52, 44); });
  // 화면에 놓는 큰 말
  slot('w2', 0, 1060, 1400, 190, () => { // 벽을 따라 멀어지는 글: 먼 글자일수록 옆으로 길게 그려, 비스듬히 보아도 마지막 글자까지 읽힌다
    const D = [2.30, 2.63, 3.04, 3.52, 3.73, 4.33, 5.13, 5.53, 6.62, 8.2, 10.7]; [...'어둠을 먼저 지난다'].forEach((c, i) => { if (c === ' ') return; const a = (D[i] - 2.3) / 8.4 * 1400, b = (D[i + 1] - 2.3) / 8.4 * 1400; g.save(); g.font = '168px Title'; g.letterSpacing = '0px'; g.textAlign = 'left'; g.translate(a, 148); g.scale((b - a) * .97 / g.measureText(c).width, 1); g.fillText(c, 0, 0); g.restore(); }); });
  slot('w5', 1024, 590, 620, 170, () => tx('덜어 낸 방', 142, 8, 126, -.04, 'left'));
  slot('w6', 1024, 770, 1000, 288, () => { tx('379만에서', 112, 6, 104, -.04, 'left'); tx('700만으로', 158, 4, 264, -.045, 'left'); });
  slot('w7', 0, 1260, 900, 280, () => { tx('줄은 배지 앞에서', 122, 6, 110, -.04, 'left'); tx('시작됐다', 122, 6, 246, -.04, 'left'); });
  slot('w9', 0, 1670, 1240, 370, () => { tx('고요를 보러 온 사람이', 100, 4, 92, -.04, 'left'); tx('너무 많아졌을 때,', 100, 4, 212, -.04, 'left'); tx('고요는 누가 지키는가.', 100, 4, 332, -.04, 'left'); });
  return c;
}
export const px = n => [SLOT[n][2] * AW, SLOT[n][3] * AH];
