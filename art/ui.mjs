// 題字・数字・印（注文の絵、小さなボタン）。文字の並びで1ドットずつ。
import { Pix, ramp, uni } from './pix.mjs';
import { R, INK } from './rig.mjs';
// ---- 題字：筆の線をなぞる ----
const L = {
  ど: [[[8, 9], [12, 22]], [[26, 16], [14, 22], [7, 30], [13, 37], [28, 37]], [[29, 6], [32, 12], 2], [[37, 3], [40, 9], 2]],
  ん: [[[20, 4], [12, 21], [4, 36]], [[5, 34], [12, 22], [18, 23], [20, 33], [27, 35], [36, 24]]],
  ち: [[[6, 12], [33, 9]], [[19, 3], [16, 13], [12, 24]], [[12, 24], [24, 17], [34, 24], [30, 33], [15, 36]]],
  き: [[[8, 11], [32, 8]], [[6, 20], [34, 16]], [[16, 3], [21, 14], [29, 25]], [[10, 27], [13, 35], [29, 36]]],
  岩: [[[20, 2], [20, 13]], [[8, 6], [8, 14], [32, 14], [32, 6]], [[4, 20], [36, 20]], [[17, 20], [12, 28], [4, 35]], [[15, 27], [32, 27], [32, 36], [15, 36], [15, 27]]],
  戸: [[[7, 6], [34, 6]], [[11, 13], [32, 13], [32, 22], [11, 22]], [[11, 13], [10, 25], [4, 37]]],
};
export function title() {
  const t = 'どんちき岩戸', p = new Pix(292, 58), col = [R.red, R.gold, R.teal, R.pink, R.gold, R.red], dy = [6, 2, 8, 3, 6, 4];
  [...t].forEach((ch, i) => { const q = new Pix(50, 50); let m = null; for (const st of L[ch]) { const thin = st[2] === 2; if (thin) st.pop(); const pts = st.map(([x, y]) => [x + 5, y + 5]); const k = ch === '岩' || ch === '戸'; const s = pts.length === 2 || k ? pts.slice(1).reduce((a, b, j) => { const c = q.cap(...pts[j], ...b, thin ? 2.4 : 3.6, thin ? 2.2 : 3.4); return a ? uni(a, c) : c; }, null) : q.tube(pts, 3.7, 3.3); m = m ? uni(m, s) : s; } q.solid(m, col[i], { r: 4, cut: [0.25, 0.5, 0.86] }); q.ink(0xffffff, true); q.ink(INK, true); q.ink(INK, true); p.blit(q, i * 48, dy[i]); });
  return p;
}
// ---- 数字 ----
const BIG = {
  0: ['.######.', '########', '###..###', '###..###', '###..###', '###..###', '###..###', '###..###', '###..###', '###..###', '########', '.######.'],
  1: ['..###', '.####', '#####', '#####', '..###', '..###', '..###', '..###', '..###', '..###', '..###', '..###'],
  2: ['.######.', '########', '###..###', '.....###', '.....###', '....####', '...####.', '..####..', '.####...', '####....', '########', '########'],
  3: ['.######.', '########', '###..###', '.....###', '.....###', '..#####.', '..#####.', '.....###', '.....###', '###..###', '########', '.######.'],
  4: ['....####', '...#####', '...#####', '..##.###', '..##.###', '.##..###', '.##..###', '##...###', '########', '########', '.....###', '.....###'],
  5: ['########', '########', '###.....', '###.....', '#######.', '########', '.....###', '.....###', '.....###', '###..###', '########', '.######.'],
  6: ['..#####.', '.######.', '####....', '###.....', '#######.', '########', '###..###', '###..###', '###..###', '###..###', '########', '.######.'],
  7: ['########', '########', '.....###', '....####', '....###.', '....###.', '...###..', '...###..', '..###...', '..###...', '..###...', '..###...'],
  8: ['.######.', '########', '###..###', '###..###', '###..###', '.######.', '.######.', '###..###', '###..###', '###..###', '########', '.######.'],
  9: ['.######.', '########', '###..###', '###..###', '###..###', '########', '.#######', '.....###', '.....###', '....####', '.######.', '.#####..'],
  ',': ['', '', '', '', '', '', '', '', '', '###', '###', '.##', '##.'], x: ['', '', '##...##', '###.###', '.#####.', '..###..', '.#####.', '###.###', '##...##'], '=': ['', '', '', '#######', '#######', '', '#######', '#######'], '/': ['....##', '....##', '...##.', '...##.', '..##..', '..##..', '..##..', '.##...', '.##...', '##....', '##....'], '+': ['', '', '...##...', '...##...', '...##...', '########', '########', '...##...', '...##...', '...##...'], '-': ['', '', '', '', '', '#######', '#######'],
};
const SMALL = { 0: ['.###.', '##.##', '##.##', '##.##', '##.##', '##.##', '.###.'], 1: ['.##', '###', '.##', '.##', '.##', '.##', '.##'], 2: ['.###.', '##.##', '...##', '..##.', '.##..', '##...', '#####'], 3: ['####.', '...##', '...##', '.###.', '...##', '...##', '####.'], 4: ['..###', '.####', '##.##', '##.##', '#####', '...##', '...##'], 5: ['#####', '##...', '####.', '...##', '...##', '##.##', '.###.'], 6: ['.###.', '##...', '####.', '##.##', '##.##', '##.##', '.###.'], 7: ['#####', '...##', '..##.', '..##.', '.##..', '.##..', '.##..'], 8: ['.###.', '##.##', '##.##', '.###.', '##.##', '##.##', '.###.'], 9: ['.###.', '##.##', '##.##', '##.##', '.####', '...##', '.###.'], ',': ['', '', '', '', '', '##', '##', '.#'], x: ['', '', '##.##', '.###.', '.###.', '##.##'], '/': ['..##', '..##', '.##.', '.##.', '.##.', '##..', '##..'], '-': ['', '', '', '####', '####'], '+': ['', '', '..#..', '..#..', '#####', '..#..', '..#..'] };
const glyph = (rows, h, fill, line) => { const w = Math.max(...rows.map((r) => r.length)), p = new Pix(w + 2, h + 3); rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === '#') p.set(x + 1, y + 1, fill(y)); })); p.ink(line, true); return p; };
export const digits = {
  // 金の大きな数字（上が明るい）・白い小さな数字・こい小さな数字（絵馬の上）
  big: Object.fromEntries(Object.entries(BIG).map(([k, r]) => [k, glyph(r, 12, (y) => (y < 3 ? 0xfff6b8 : y < 7 ? 0xffd955 : y < 10 ? 0xf6b12e : 0xe08a1c), INK)])),
  hot: Object.fromEntries(Object.entries(BIG).map(([k, r]) => [k, glyph(r, 12, (y) => (y < 3 ? 0xffffff : y < 7 ? 0xffd0b0 : y < 10 ? 0xff7a52 : 0xdf3a35), INK)])),
  sm: Object.fromEntries(Object.entries(SMALL).map(([k, r]) => [k, glyph(r, 7, () => 0xffffff, INK)])),
  ink: Object.fromEntries(Object.entries(SMALL).map(([k, r]) => { const w = Math.max(...r.map((q) => q.length)), p = new Pix(w + 2, 10); r.forEach((q, y) => [...q].forEach((c, x) => c === '#' && p.set(x + 1, y + 1, 0x4a2418))); return [k, p]; })),
};
// ---- 印（14×14） ----
const K = { k: INK, w: '#ffffff', y: '#ffd955', o: '#f0861f', r: '#df3a35', b: '#4688e2', g: '#4db35a', p: '#f27fa8', s: '#f8c4a0', n: '#74402a', v: '#9257cc', d: '#4a2418', c: '#fdf0ce', l: '#b4b4d8' };
const I = {
  sum: ['......k.......', '..k..kyk..k...', '..yk.kyk.ky...', '...ykyyyky....', '....yyoyy.....', '.kkkyoooykkk..', 'kyyyooroooyyyk', '.kkkyoooykkk..', '....yyoyy.....', '...ykyyyky....', '..yk.kyk.ky...', '..k..kyk..k...', '......k.......'],
  len: ['', '', '', '.k.........k..', 'kbk........kk.', 'kbbkkkkkkkkkwk', 'kbbbbbbbbbbbbk', 'kbbkkkkkkkkkwk', 'kbk........kk.', '.k.........k..'],
  peak: ['..kkkkkkkkk...', '..ksssssssk...', '..ksksssksk...', '..ksssssssk...', '..kkkkkkkkk...', '..kwwwwwwwk...', '..kwkwwwkwk...', '..kwwwwwwwk...', '..kkkkkkkkk...', '..krrrrrrrk...', '..krkrrrkrk...', '..krrrrrrrk...', '..kkkkkkkkk...'],
  kind: ['..............', '......kkkkkk..', '.....kwwwwwwk.', '.kkkkkkwwkwwk.', 'krrrrrrkwkwwk.', 'krkrrkrkwwwwk.', 'krkrrkrkwwwwk.', 'krrrrrrkwrrwk.', 'krryyrrkwwwk..', 'krrrrrrkkkk...', '.krkkrk.......', '..kkkk........'],
  hit: ['.......kk.....', '......kyk.....', '.....kyyk.....', '....kyyk......', '...kyyykkkk...', '..kyyyyyyyk...', '...kkkkyyk....', '.....kyyk.....', '....kyyk......', '....kyk.......', '....kk........'],
  cast: ['....kkkkkk....', '..kkggggggkk..', '.kg.......ggk.', '.kg..kk....gk.', 'kg..kssk....gk', 'kg...kk.....gk', 'kg.kk....kk.gk', 'kgkssk..ksskgk', 'kg.kk....kk.gk', '.kg.......ggk.', '..kkggggggkk..', '....kkkkkk....'],
  most: ['....kkkkkk....', '..kkbbbbbbkk..', '.kbbkkkkkkbbk.', '.kbk......kbk.', 'kkbkk.kkkk.kk.', 'kbbbbkssssk...', '.kbbkkskksk...', '..kk.kssssk.k.', '.....kkkkk.kbk', '.kk........kbk', '.kbkk....kkbk.', '..kbbbbbbbbk..', '...kkkkkkkk...'],
  last: ['.kk...........', '.kwkkkkkkk....', '.kwrrwwrrwk...', '.kwrrwwrrwk...', '.kwwwrrwwrk...', '.kwwwrrwwrk...', '.kwrrwwrrwk...', '.kwkkkkkkk....', '.kwk..........', '.kwk..........', '.kwk..........', '.kkk..........'],
  hush: ['', '...kkkkkkkk...', '..kwwwwwwwwk..', '.kwwwwwwwwwwk.', '.kwkkwkkwkkwk.', '.kwkkwkkwkkwk.', '.kwwwwwwwwwwk.', '..kwwwwwwwwk..', '...kkwwkkkk...', '....kwk.......', '....kk........'],
  feast: ['', '......kk......', '.....kssk.....', '....kggggk....', '....kggggk....', '...kwwwwwwk...', '...kwkwwkwk...', '..kwwwppwwwk..', '..kkkkkkkkkk..', '.kryrrryrrryk.', '..kkkkkkkkkk..'],
  guest: ['kkkkkkkkkkkkkk', '.krrrrrrrrrrk.', '..kkrkkkkrkk..', '.krrrrrrrrrrk.', '..kkrkkkkrkk..', '...krk..krk...', '...krkkkkrk...', '...krkskkrk...', '...krksskrk...', '...krkkkkrk...', '...kkk..kkk...'],
  note: ['', '...kkkkkkk....', '...kyyyyyk....', '...kykkkyk....', '...kyk.kyk....', '...kyk.kyk....', '.kkkyk.kyk....', 'kyyyykkkyk....', 'kyyykkyyyk....', '.kkk.kyyyk....', '......kkk.....'],
  face: ['', '...kkkkkk.....', '..knnnnnnk....', '.knnssssnnk...', '.kssssssssk...', '.kskksskksk...', '.kskksskksk...', '.kssssssssk...', '..kssrrssk....', '...kkkkkk.....'],
  beat: ['', '..kk.....kk...', '.knnk...knnk..', '.knnnk.knnnk..', '..knnnknnnk...', '...knnnnnk....', '....knnnk.....', '...knnnnnk....', '..knnnknnnk...', '.knnnk.knnnk..', '.knnk...knnk..', '..kk.....kk...'],
  heart: ['', '..kkk..kkk....', '.krrrkkrrrk...', '.krwrrrrrrk...', '.krrrrrrrrk...', '..krrrrrrk....', '...krrrrk.....', '....krrk......', '.....kk.......'],
  book: ['', '.kkkkkkkkkk...', 'krrrrrrrrrrk..', 'krccccccccrk..', 'krcddddddcrk..', 'krccccccccrk..', 'krcddddddcrk..', 'krccccccccrk..', 'krcddddccrrk..', 'krrrrrrrrrrk..', '.kkkkkkkkkk...'],
  help: ['', '...kkkkkk.....', '..kyyyyyyk....', '.kyykkkkyyk...', '.kyykkkkyyk...', '.kkk..kyyyk...', '.....kyyyk....', '....kyyyk.....', '....kyyk......', '.....kk.......', '....kyyk......', '....kyyk......', '.....kk.......'],
  gear: ['', '.....kkk......', '..kkklllkkk...', '.kllllllllk...', '.klllkkkllk...', 'kkllkkkkkllkk.', 'kllkk...kkllk.', 'kkllkkkkkllkk.', '.klllkkkllk...', '.kllllllllk...', '..kkklllkkk...', '.....kkk......'],
  sound: ['', '......kk......', '.....kwk..k...', '.kkkkwwk...k..', '.kwwwwwk.k.k..', '.kwwwwwk..kk..', '.kwwwwwk..kk..', '.kwwwwwk.k.k..', '.kkkkwwk...k..', '.....kwk..k...', '......kk......'],
  moon: ['....kkkkk.....', '..kkyyyyykk...', '.kyyyykkkk....', '.kyyyk........', 'kyyyk.........', 'kyyyk.........', 'kyyyk.........', '.kyyyk........', '.kyyyykkkk....', '..kkyyyyykk...', '....kkkkk.....'],
  undo: ['', '....kk........', '...kyk........', '..kyyk........', '.kyyyykkkkk...', 'kyyyyyyyyyyk..', '.kyyyykkkyyyk.', '..kyyk...kyyk.', '...kyk...kyyk.', '....kk...kyyk.', '...kkkkkkyyyk.', '..kyyyyyyyyk..', '...kkkkkkkk...'],
  fast: ['', '.kk....kk.....', '.kykk..kykk...', '.kyyykkkyyykk.', '.kyyyyykyyyyyk', '.kyyyyyyyyyyyk', '.kyyyyykyyyyyk', '.kyyykkkyyykk.', '.kykk..kykk...', '.kk....kk.....'],
  sky: ['', '.....kkkk.....', '...kkyyyyk....', '..kyyyykk.....', '.kyyyyk..k....', '.kyyyk..kyk...', 'kyyyyk.kyyyk..', 'kyyyyk..kyk...', 'kyyyyyk..k....', '.kyyyyyk..kk..', '.kyyyyyykkyk..', '..kkyyyyyyk...', '....kkkkkk....'],
  star: ['......kk......', '.....kyyk.....', '.....kyyk.....', 'kkkkkyyyykkkkk', 'kyyyyyyyyyyyyk', '.kyyyyyyyyyyk.', '..kyyyyyyyyk..', '..kyyyyyyyyk..', '.kyyyykkyyyyk.', '.kyykk..kkyyk.', '.kkk......kkk.'],
};
export const icons = Object.fromEntries(Object.entries(I).map(([k, rows]) => [k, new Pix(14, 14).dots(0, 0, rows, K)]));

// 夜えらびの月（だんだん満ちる。7つめは初日の出の前の、赤い満月）と、できの印（くもり・朱・金）
export function moon(k) { const p = new Pix(30, 30), rp = k === 6 ? ramp('#8a2c2c', '#d2603c', '#f0904c', '#ffbc6c', '#ffe0a0') : ramp('#8a7a4a', '#d8b858', '#f4dc7c', '#fff0a8', '#fffbe0'), dk = ramp('#1e2250', '#2a3068', '#343c7c', '#3e488c', '#4a56a0'); p.solid(p.ell(15, 15, 13, 13), dk, { r: 12, line: false }); const full = p.ell(15, 15, 13, 13), off = [15, 11, 7, 3, -2, -30, -30][k]; let m = full; if (off > -30) { const cut = off >= 0 ? p.ell(15 - 26 + 26 - (26 - off * 1.6) * 0 - off, 15, 13, 13.4) : null; m = full.map((v, i) => { const x = i % 30, y = (i / 30) | 0; const w = Math.sqrt(Math.max(0, 169 - (y - 15) ** 2)); const edge = 15 + w * (off / 15); return v && x >= edge ? 1 : 0; }); } p.solid(m, rp, { r: 12, line: false }); if (k >= 3) for (const [x, y, r] of [[19, 11, 2.4], [22, 18, 1.8], [14, 20, 2.2]]) { const c = p.ell(x, y, r, r); for (let i = 0; i < c.length; i++) if (c[i] && m[i]) p.c[i] = rp[2]; } p.ink(INK); return p; }
export function badge(k) { const p = new Pix(16, 16), rp = [ramp('#4a4a66', '#7a7a94', '#9c9cb4', '#bcbcd0', '#dcdce8'), ramp('#7a1c1c', '#c43a2c', '#e8603c', '#ff8a5c', '#ffb48c'), ramp('#9a5a10', '#e0982c', '#ffc23c', '#ffe06c', '#fff6b4')][k]; for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; p.solid(p.ell(8 + Math.cos(a) * 5.6, 8 + Math.sin(a) * 5.6, 1.7, 1.7), rp, { r: 2, line: false }); } p.solid(p.ell(8, 8, 5, 5), rp, { r: 5, line: false }); p.ink(INK); return p; }
