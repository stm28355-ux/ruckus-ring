// 舞台の絵：岩山と洞、岩戸、お日さま、鳥居、かがり火、太鼓、絵馬、からす、足場。夜と朝の2つの色で同じ形を描く。
import { Pix, ramp, uni, sub, and, hex, mix } from './pix.mjs';
import { R, INK } from './rig.mjs';
let sd = 7; const rnd = () => { sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0; return sd / 4294967296; };
const PAL = {
  night: { far: ramp('#262a68', '#2c3278', '#343c8a', '#3e489c', '#4a56ae'), mid: ramp('#1c2458', '#262f6c', '#303c80', '#3c4a92', '#4a5aa6'), rock: ramp('#2a2450', '#453d78', '#5d559a', '#7a74b6', '#9a96d0'), tree: ramp('#10283e', '#17404e', '#205a5e', '#2f7770', '#4a9580'), grass: ramp('#1c3a4a', '#2a5a5a', '#38766a', '#4d9276', '#6cae84'), dirt: ramp('#4a3458', '#7c5670', '#a37484', '#bf9194', '#d8b0a8'), cave: ['#170f2e', '#2a1a48'] },
  dawn: { far: ramp('#b06a94', '#d284a0', '#eaa0a8', '#f8bcae', '#ffd6b8'), mid: ramp('#6c5a92', '#84729e', '#9c8aac', '#b8a4b8', '#d6c2c4'), rock: ramp('#5a3c5a', '#8e6a72', '#b88e84', '#dcb498', '#f8dab4'), tree: ramp('#1c4a3a', '#2f7a48', '#4ea356', '#80c668', '#b6e384'), grass: ramp('#2e6a3e', '#54a04e', '#7cc45c', '#a6de72', '#d0f294'), dirt: ramp('#7a5040', '#c08a5c', '#e0ae78', '#f2ca94', '#ffe4b6'), cave: ['#4a2030', '#7a3a3a'] },
};
export const BG = { w: 860, h: 440, cx: 430, horizon: 150 };
// 足場から見た場所は、画面の側（layout.js）と同じ：洞の真ん中 (cx, 86)
export function backdrop(kind) {
  sd = 11; const c = PAL[kind], { w, h, cx } = BG, p = new Pix(w, h);
  // 遠い山なみ
  const ridge = (rp, y, amp, step, seed) => { sd = seed; const pts = [[-20, h]]; for (let x = -20; x <= w + 20; x += step) pts.push([x, y - rnd() * amp]); pts.push([w + 20, h]); p.solid(p.poly(pts), rp, { r: 16, line: false, cut: [0.2, 0.55, 0.9] }); };
  ridge(c.far, 116, 44, 46, 5); ridge(c.mid, 134, 26, 30, 23);
  // 岩山：いくつもの岩を重ねる
  sd = 31; const rocks = [[cx - 150, 146, 70, 62], [cx + 150, 146, 72, 60], [cx - 92, 100, 62, 74], [cx + 94, 102, 64, 74], [cx - 34, 50, 58, 50], [cx + 40, 48, 60, 48], [cx, 84, 92, 84]];
  for (const [x, y, rx, ry] of rocks) { const pts = []; for (let k = 0; k < 11; k++) { const a = (k / 11) * 6.283 - 0.2, q = 0.9 + rnd() * 0.16; pts.push([x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q]); } p.solid(p.poly(pts), c.rock, { r: 26 }); }
  for (let k = 0; k < 60; k++) { const x = cx + (rnd() - 0.5) * 380, y = 20 + rnd() * 120, i = c.rock.indexOf(p.get(x | 0, y | 0)); if (i > 1) { const l = 4 + rnd() * 9; p.line(x, y, x + l * 0.6, y + l, c.rock[i - 1]); p.line(x + 1, y, x + 1 + l * 0.6, y + l, c.rock[Math.min(4, i + 1)]); } }
  // 岩の上の松と草
  const pine = (x, y, s) => { p.solid(p.cap(x, y, x + 2 * s, y - 20 * s, 2.4 * s, 1.4 * s), kind === 'night' ? ramp('#1a1838', '#342a52', '#4a3a66', '#5e4c78', '#78648e') : R.brown); for (const [a, b, q] of [[-8, -14, 9], [9, -18, 10], [0, -26, 11], [-12, -22, 7]]) p.solid(p.ell(x + a * s, y + b * s, q * s, q * 0.52 * s), c.tree, { r: 5 }); };
  pine(cx - 128, 74, 1.3); pine(cx + 136, 74, 1.4); pine(cx - 196, 108, 1.1); pine(cx + 206, 108, 1.1);
  // 森
  sd = 77; for (let x = -10; x < w + 20; x += 17) { if (Math.abs(x - cx) < 168) continue; const y = 150 + rnd() * 6, r = 14 + rnd() * 9; p.solid(p.ell(x, y - r * 0.5, r, r * 1.15), c.tree, { r: 9 }); }
  // 草と、土の広場
  const g = p.poly([[-10, 152], [cx - 170, 150], [cx, 146], [cx + 170, 150], [w + 10, 152], [w + 10, h + 10], [-10, h + 10]]); p.solid(g, c.grass, { flat: 2, line: c.grass[1] });
  sd = 5; for (let k = 0; k < 420; k++) { const x = rnd() * w, y = 156 + rnd() * (h - 160); p.dots(x, y, rnd() < 0.5 ? ['a.a', '.a.'] : ['a..', 'aa.'], { a: rnd() < 0.5 ? c.grass[3] : c.grass[1] }); }
  p.solid(p.sup(cx, 220, 292, 76, 2.8), c.dirt, { flat: 2, line: c.grass[1] }); p.solid(p.sup(cx, 219, 284, 70, 2.8), c.dirt, { flat: 3, line: false });
  p.solid(p.sup(cx, 217, 176, 34, 2.6), c.dirt, { flat: 2, line: false });
  sd = 9; for (let k = 0; k < 260; k++) { const a = rnd() * 6.283, q = Math.sqrt(rnd()), x = cx + Math.cos(a) * 280 * q, y = 219 + Math.sin(a) * 68 * q; p.dots(x, y, rnd() < 0.3 ? ['aa', 'bb'] : ['aa'], { a: rnd() < 0.5 ? c.dirt[4] : c.dirt[2], b: c.dirt[1] }); }
  // 広場のまわりの小石と花
  for (let k = 0; k < 54; k++) { const a = (k / 54) * 6.283, x = cx + Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.72 * 291, y = 220 + Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.72 * 75; if (y < 156) continue; p.solid(p.ell(x, y, 3 + rnd() * 3, 2 + rnd() * 1.4), c.rock, { r: 3 }); }
  sd = 13; for (let k = 0; k < 60; k++) { const x = rnd() * w, y = 170 + rnd() * (h - 180); if (Math.abs((x - cx) / 305) ** 2.8 + Math.abs((y - 220) / 86) ** 2.8 < 1) continue; const f = [['#ffd0e0', '#ff8fb4'], ['#ffffff', '#ffd955'], ['#ffc46a', '#df3a35']][(rnd() * 3) | 0]; p.dots(x, y, ['.a.', 'aba', '.a.', '.g.'], { a: kind === 'night' ? mix(hex(f[0]), 0x4a56ae, 0.35) : f[0], b: f[1], g: c.grass[1] }); }
  // 洞の口（奥は透かして、お日さまを後ろに描く）
  p.solid(p.ell(cx, 88, 56, 52), c.rock, { r: 6 }); const hole = p.ell(cx, 90, 48, 45); for (let i = 0; i < hole.length; i++) if (hole[i]) p.c[i] = -1;
  return p;
}
export function caveBack(kind) { const p = new Pix(104, 100), c = PAL[kind].cave; p.solid(p.ell(52, 50, 51, 48), [hex(c[0]), hex(c[0]), hex(c[1]), hex(c[1]), hex(c[1])], { r: 30, line: false }); return p; }
// 岩戸：丸い大岩
export function boulder() {
  const p = new Pix(108, 104), rp = ramp('#33304c', '#5d5a7c', '#8582a2', '#aeacc4', '#d6d6e4'); p.solid(p.blob([[6, 52], [12, 24], [34, 6], [62, 4], [90, 16], [102, 44], [98, 76], [76, 98], [44, 100], [16, 84]]), rp, { r: 34 });
  sd = 3; for (let k = 0; k < 26; k++) { const x = 14 + rnd() * 78, y = 12 + rnd() * 78, i = rp.indexOf(p.get(x | 0, y | 0)); if (i > 1) { const l = 5 + rnd() * 12, s = rnd() < 0.5 ? -1 : 1; p.line(x, y, x + l * s * 0.7, y + l * 0.6, rp[i - 1]); p.line(x, y + 1, x + l * s * 0.7, y + 1 + l * 0.6, rp[Math.min(4, i + 1)]); } }
  for (const [x, y, r] of [[22, 30, 9], [78, 84, 10], [88, 30, 7]]) { p.dye(p.ell(x, y, r, r * 0.6), rp, R.leaf); }
  p.ink(INK); return p;
}
// お日さま：寝ている・片目をあける・起きた
export function sun(state) {
  const p = new Pix(108, 108), c = 54, rp = ramp('#a8381c', '#f07a24', '#ffab33', '#ffd24f', '#fff09a');
  for (let k = 0; k < 16; k++) { const a = (k / 16) * 6.283 + (state === 'up2' ? 0.2 : 0), L = k % 2 ? 46 : 52, wd = 0.13; p.solid(p.poly([[c + Math.cos(a - wd) * 34, c + Math.sin(a - wd) * 34], [c + Math.cos(a + wd) * 34, c + Math.sin(a + wd) * 34], [c + Math.cos(a) * L, c + Math.sin(a) * L]]), k % 2 ? R.orange : R.gold, { r: 5 }); }
  p.solid(p.ell(c, c, 36, 35), rp, { r: 30 });
  const k = { k: 0x6a2018, w: '#ffffff', r: '#c4303c', t: '#ff9d8d', b: '#ff8a5c' };
  for (const s of [-1, 1]) p.dots(c + (s < 0 ? -28 : 19), c + 7, ['.bbbbbbb.', 'bbbbbbbbb', 'bbbbbbbbb', '.bbbbbbb.'], k);
  if (state === 'sleep') { for (const s of [-1, 1]) p.dots(c + (s < 0 ? -21 : 10), c - 1, ['k.........k', 'kk.......kk', '.kkk...kkk.', '...kkkkk...', '..k..k..k..'], k); p.dots(c - 4, c + 13, ['..kkkk..', '.krrrrk.', '.krrrrk.', '..kkkk..'], k); p.solid(p.ell(c + 10, c + 17, 4.6, 4.8), R.blue, { r: 5 }); p.set(c + 8, c + 15, 0xffffff); }
  else if (state === 'half') { p.dots(c - 21, c - 1, ['k.........k', 'kk.......kk', '.kkk...kkk.', '...kkkkk...'], k); p.dots(c + 10, c - 5, ['kkkkkkkkkkk', '.kkkkkkkkk.', '.kkwwkkkkk.', '..kwwkkkk..', '..kkkkkkk..', '...kkkkk...'], k); p.dots(c - 5, c + 14, ['.kkkkkkkk.', 'k........k'], k); }
  else { for (const s of [-1, 1]) p.dots(c + (s < 0 ? -20 : 10), c - 9, ['...kkkk...', '..kkkkkk..', '.kkwwkkkk.', '.kwwwkkkk.', '.kwwwkkkk.', '.kkwkkkkk.', '.kkkkkkwk.', '.kkkkkwwk.', '..kkkkkk..', '...kkkk...'], k); p.dots(c - 9, c + 9, ['kkkkkkkkkkkkkkkkkk', 'krrrrrrrrrrrrrrrrk', '.krrrrrrrrrrrrrrk.', '.krrrrttttttrrrrk.', '..kkrttttttttrkk..', '....kkkkkkkkkk....'], k); }
  if (state === 'sleep' || state === 'half') { p.solid(p.blob([[c - 32, c - 20], [c - 24, c - 33], [c - 6, c - 41], [c + 14, c - 44], [c + 34, c - 32], [c + 44, c - 12], [c + 37, c - 14], [c + 28, c - 22], [c + 6, c - 26], [c - 14, c - 22]]), R.blue, { r: 9 }); p.solid(p.tube([[c - 33, c - 17], [c - 14, c - 24], [c + 8, c - 27], [c + 31, c - 19]], 4.2, 4.2), R.white, { r: 4 }); p.solid(p.ell(c + 43, c - 9, 5.4), R.white, { r: 5 }); for (const [x, y] of [[-12, -33], [4, -37], [20, -33], [32, -25]]) p.dots(c + x, c + y, ['.w.', 'www', '.w.'], { w: '#ffffff' }); }
  p.ink(0x5a1a20); return p;
}
export function torii() { const p = new Pix(96, 150); const S = R.red; for (const x of [17, 75]) { p.solid(p.cap(x, 26, x, 140, 5, 5.6), S, { r: 6 }); p.solid(p.rect(x - 8, 134, x + 8, 146), R.gray, { r: 5 }); } p.solid(p.rect(8, 40, 86, 48), S, { r: 5 }); p.solid(p.poly([[0, 8], [46, 13], [94, 8], [90, 22], [46, 25], [4, 22]]), S, { r: 6 }); p.solid(p.poly([[0, 4], [46, 9], [95, 4], [95, 11], [46, 15], [0, 11]]), R.black, { r: 4 }); p.solid(p.rect(37, 24, 56, 42), R.gold, { r: 4 }); p.dots(42, 27, ['...rr...', '.rrrrrr.', '...rr...', '..rrrr..', '.r.rr.r.', '...rr...'], { r: S[1] }); const rope = p.tube([[14, 52], [30, 58], [46, 60], [62, 58], [79, 52]], 2.6); p.solid(rope, R.straw, { r: 3 }); for (const x of [26, 46, 66]) p.solid(p.poly([[x - 3, 59], [x + 3, 59], [x + 1, 64], [x + 5, 66], [x + 1, 74], [x - 3, 69], [x, 66], [x - 5, 64]]), R.white, { r: 2 }); p.ink(INK); return p; }
export function fire(k) { const p = new Pix(48, 56), a = k * 1.05; const f = (rp, w, h, o) => { const pts = [[24 - w, 40], [24 - w * 0.9 + Math.sin(a) * 1.4, 40 - h * 0.45], [24 - w * 0.4 + Math.sin(a + 1) * 2, 40 - h * (0.62 + 0.1 * Math.sin(a * 2))], [24 + Math.sin(a + 2) * 3, 40 - h * (0.96 + 0.08 * Math.sin(a * 2 + 1))], [24 + w * 0.45 + Math.sin(a + 3) * 2, 40 - h * (0.6 + 0.12 * Math.cos(a * 2))], [24 + w * 0.9, 40 - h * 0.42], [24 + w, 40], [24, 44]]; p.solid(p.blob(pts), rp, { r: 8, ...o }); }; for (const [x0, y0, x1, y1] of [[8, 50, 40, 44], [40, 50, 8, 44], [12, 52, 36, 52]]) p.solid(p.cap(x0, y0, x1, y1, 3, 3), R.brown, { r: 3 }); f(R.red, 12, 36); f(R.orange, 9, 27, { line: false }); f(R.gold, 5.6, 17, { line: false }); return p; }
export function drum(hit) { const p = new Pix(92, 86), c = 46, y = 40 + (hit ? 1 : 0); for (const s of [-1, 1]) { p.solid(p.cap(c + s * 12, 58, c + s * 30, 80, 4, 4), R.brown, { r: 4 }); } p.solid(p.rect(12, 74, 80, 82), R.brown, { r: 5 }); p.solid(p.ell(c, y, 38, 37), R.red, { r: 9 }); for (let k = 0; k < 24; k++) { const a = (k / 24) * 6.283; p.solid(p.ell(c + Math.cos(a) * 34.4, y + Math.sin(a) * 33.4, 1.7), R.gold, { r: 2 }); } p.solid(p.ell(c, y, 30.5, 29.5), R.cream, { r: 30, cut: [0.1, 0.3, 0.985], lift: hit ? 0.1 : 0 }); p.ink(INK); return p; }
export function ema() { const p = new Pix(52, 44); p.solid(p.poly([[2, 14], [26, 3], [50, 14], [50, 42], [2, 42]]), R.straw, { r: 5 }); p.solid(p.poly([[0, 13], [26, 0], [52, 13], [52, 18], [26, 6], [0, 18]]), R.red, { r: 3 }); for (const y of [23, 31, 38]) p.line(4, y, 48, y, R.straw[2]); p.ink(INK); return p; }
export function crow(k) { const p = new Pix(36, 32), up = k === 1 || k === 3; if (k >= 1) { const y = up ? 3 : 24; p.solid(p.tube([[15, 16], [10, (16 + y) / 2], [3, y]], 5, 2), R.black, { r: 4 }); } p.solid(p.poly([[10, 16], [1, 22], [8, 23]]), R.black, { r: 3 }); p.solid(p.ell(17, 18, 9, 7.6), R.black, { r: 7 }); if (k === 0) p.solid(p.ell(14, 18, 6, 4.6, 0.3), R.black, { r: 4 }); if (k >= 1) { const y = up ? 2 : 25; p.solid(p.tube([[18, 17], [17, (17 + y) / 2], [13, y]], 5, 2), R.black, { r: 4 }); } p.solid(p.ell(24, 12, 7, 6.6), R.black, { r: 6 }); p.solid(p.poly([[29, 10], [35.5, 13], [29, 15.6]]), R.gold, { r: 3 }); p.dots(24, 9, ['ww', 'wk', 'wk'], { w: '#ffffff', k: INK }); p.dots(22, 14, ['rr'], { r: '#ff8f86' }); if (k === 0) for (const x of [14, 17, 20]) p.line(x, 25, x, 29, R.gold[2]); p.ink(INK); return p; }
export function pad(kind) { const p = new Pix(60, 22); if (kind === 'rock') { const q = new Pix(56, 46); q.solid(q.blob([[4, 40], [6, 20], [20, 6], [36, 4], [50, 18], [53, 38], [40, 43], [16, 44]]), R.gray, { r: 14 }); q.dye(q.ell(18, 12, 10, 6), R.gray, R.leaf); q.ink(INK); return q; } p.solid(p.ell(30, 12, 28, 9), R.gray, { r: 5 }); p.solid(p.ell(30, 10.5, 26, 7.6), R.gray, { r: 5, line: false, lift: 0.25 }); if (kind === 'start') { p.solid(p.ell(30, 10.5, 24, 6.6), R.red, { r: 5, line: R.gold[2] }); p.dots(24, 8, ['...yyyyyy...', '.yyyyyyyyyy.', '...yyyyyy...'], { y: R.gold[3] }); } p.ink(INK); return p; }
export function lantern() { const p = new Pix(24, 34); p.solid(p.rect(8, 2, 16, 6), R.black, { r: 2 }); p.solid(p.sup(12, 16, 9.5, 11, 2.6), R.orange, { r: 9, lift: 0.15 }); for (const y of [10, 14, 18, 22]) p.line(3, y, 20, y, R.orange[1]); p.solid(p.rect(8, 26, 16, 30), R.black, { r: 2 }); p.ink(INK); return p; }
export function mat() { const p = new Pix(112, 46); p.solid(p.poly([[10, 4], [102, 4], [111, 44], [1, 44]]), R.leaf, { flat: 3 }); for (let k = 0; k < 9; k++) p.line(16 + k * 10, 5, 8 + k * 12, 43, R.leaf[2]); for (const s of [-1, 1]) p.solid(p.poly([[56 + s * 46, 4], [56 + s * 41, 4], [56 + s * 48, 44], [56 + s * 55, 44]]), R.navy, { flat: 2 }); p.ink(INK); return p; }
export function cloudPng() { const p = new Pix(90, 30); p.solid(uni(p.ell(20, 20, 18, 8), p.ell(42, 14, 20, 12), p.ell(66, 19, 20, 9)), R.white, { r: 9, line: false }); return p; }
