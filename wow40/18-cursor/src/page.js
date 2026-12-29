// The page of code everything is made of. Our own lines, written for this deck.
import { seeded } from './stage.js';
export const COLS = 160, ROWS = 60, WROWS = 96;
const LINES = `사명 = "코딩을 자동화한다"
function 짓다(생각) { return 생각.map(줄 => 고친다(줄)) }
const 사람 = { 방향: true, 확인: true, 책임: true }
if (글자.length === 0) return 막대.깜박인다(530)
while (남은일 > 0) { 남은일 -= 맡긴다(에이전트[i++ % n]) }
export default async function 도시(코드) {
for (let i = 0; i < 줄.length; i++) 탑[i] = 쌓는다(줄[i])
type 층 = { 높이: number; 무게: number; 이름?: string }
let 이름 = "Cursor" // 2026-11-30 까지
- const 이름 = 읽는다(어제)
+ const 이름 = 읽는다(오늘)
await Promise.all(부대.map(async (병사) => 병사.걷는다()))
import { 손, 눈, 귀 } from "./사람"
assert(기초.단단하다(), "먼저 바닥을 본다")
return tokens.filter(t => t !== " ").join("")
switch (시대) { case 1: return 탭(); case 2: return 대화() }
try { 합친다(변경) } catch (e) { 사람.부른다(e) }
const [빠르다, 느리다] = [느낌(시간), 잰다(시간)]
/* 읽지 않은 줄은 아직 내 줄이 아니다 */
diff.lines.forEach((l, n) => print(n + 1, l.mark, l.text))
root.children[0].append(...rows.slice(from, to))
믿음 = 확인할수있다 ? 0.48 : 0.07
def 맡긴다(일): yield from (단계(일, k) for k in range(99))
git log --oneline | head -n 1 # 누가 썼나
x => (y => (z => x + y + z))
SELECT 줄 FROM 저장소 WHERE 읽은사람 IS NULL;
#define 한칸 (8 * 12)
fn main() { let mut 탑 = Vec::new(); 탑.push(층::새로()); }
class 막대 extends 물음 { 켠다() {} 끈다() {} }
[0x15, 0x16, 0x1a].reduce((a, b) => a << 8 | b, 0)`.split('\n');
const KEY = /^(function|return|const|let|if|while|for|await|async|import|from|export|default|type|try|catch|switch|case|class|extends|fn|def|yield|in|SELECT|FROM|WHERE|IS|NULL|mut|assert)$/;
const wide = c => /[ᄀ-ᇿ⺀-힣＀-｠]/.test(c);
const JAMO = 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎㅏㅓㅗㅜㅡㅣ';
/** glyph list: 0..94 ascii, then squeezed jamo, then the two halves of every Hangul syllable on the page */
export function makePage() {
  const glyphs = []; for (let i = 32; i < 127; i++) glyphs.push({ c: String.fromCharCode(i), k: 0 });
  for (const c of JAMO) glyphs.push({ c, k: 1 }); const match = glyphs.length, half = new Map();
  const idx = c => { const o = c.charCodeAt(0); if (o >= 32 && o < 127) return [o - 32]; if (!half.has(c)) { half.set(c, glyphs.length); glyphs.push({ c, k: 2 }, { c, k: 3 }); } const h = half.get(c); return [h, h + 1]; };
  const rnd = seeded(18), rows = [], words = []; let order = [...LINES.keys()].slice(1);
  for (let r = 0; r < WROWS; r++) {
    const g = new Uint16Array(COLS), col = new Uint8Array(COLS); let x = 0; x = 5;
    const ind = r === 0 ? 0 : 2 * Math.floor(rnd() * 5); x += ind; let first = true; const mine = []; let word = null;
    while (x < COLS - 2) {
      const s = first && r === 0 ? LINES[0] : LINES[order[Math.floor(rnd() * order.length)]]; first = false;
      const parts = s.split(/(\s+)/); let str = false, com = false;
      for (const w of parts) {
        if (/^\s*$/.test(w)) { x += w.length; continue; }
        if (/^(\/\/|\/\*|#)/.test(w)) com = true; const x0 = x; const bare = w.replace(/[^A-Za-z]/g, '');
        for (const c of w) {
          const id = idx(c); if (x + id.length > COLS) { x = COLS; break; } if (c === '"') str = !str;
          const k = com ? 3 : (str || c === '"') ? 2 : KEY.test(bare) && /[A-Za-z]/.test(c) ? 1 : 0; for (const q of id) { g[x] = q; col[x++] = k; }
        }
        if (x - x0 > 0) mine.push([x0, x - x0]); if (/\*\/$/.test(w)) com = false;
      }
      if (r === 0) { word = x; } x += 2 + Math.floor(rnd() * 3);
    }
    rows.push({ g, col, words: mine, len: x }); if (r === 0) rows[0].first = word;
  }
  return { rows, glyphs, match };
}
export { wide, JAMO };
