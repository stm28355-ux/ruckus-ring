// 人の形の神さまの骨組み（正面・2頭身）。足元の真ん中は (32, 61)。ポーズ q は poses から。
import { Pix, ramp, uni, sub, and, hex } from './pix.mjs';
export const INK = 0x2b1b33;
export const R = {
  skin: ramp('#8a4038', '#e2957a', '#f8c4a0', '#ffdfc4', '#fff0de'),
  pale: ramp('#7a5a7c', '#c7b4d6', '#e8dcf0', '#f8f2fb', '#ffffff'),
  tan: ramp('#6b2f2a', '#c4764f', '#e39c6c', '#f6bf8e', '#ffdcb4'),
  red: ramp('#6e1426', '#b3202f', '#df3a35', '#f7694a', '#ffa27a'),
  orange: ramp('#7e2f12', '#c95a16', '#f0861f', '#ffb13f', '#ffd980'),
  gold: ramp('#7a4210', '#c07d16', '#edb428', '#ffd955', '#fff3a6'),
  green: ramp('#164a3a', '#2a8050', '#4db35a', '#8bd66a', '#c9f192'),
  leaf: ramp('#2a4a1c', '#4f8228', '#80b53a', '#b4db5c', '#e2f596'),
  teal: ramp('#0f4452', '#1b7a86', '#35adab', '#7bd9c4', '#c4f5e0'),
  blue: ramp('#1c2c6e', '#2c55b4', '#4688e2', '#7cbcf8', '#c2e6ff'),
  navy: ramp('#171a44', '#28306e', '#3d4c9a', '#6176c4', '#99aee6'),
  purple: ramp('#3b1a58', '#66349a', '#9257cc', '#bd8bea', '#e4c4fc'),
  pink: ramp('#7c2450', '#cc4b82', '#f27fa8', '#ffb0c6', '#ffdbe4'),
  white: ramp('#6a6590', '#b4b4d8', '#dcdff2', '#f6f6ff', '#ffffff'),
  cream: ramp('#7e5a3c', '#cfa878', '#efd6a8', '#fdf0ce', '#fffbea'),
  gray: ramp('#3a3a54', '#6c6e8c', '#9699b2', '#c0c4d4', '#e6e8f0'),
  black: ramp('#17122a', '#2c2546', '#463c66', '#6c5f90', '#a196c2'),
  brown: ramp('#40201c', '#74402a', '#a5653c', '#cc9158', '#ecbf88'),
  straw: ramp('#6b4a1c', '#ab7e30', '#d9ae50', '#f2d480', '#fdf0b8'),
};
// 立つ2・ためる・とぶ・へとへと・ふみだす
const base = { dy: 0, hy: 0, hx: 0, L: [17, 47], Rr: [47, 47], legs: [0, 0], eyes: 'open', mouth: 'smile', mask: [45, 14, 0], sit: 0, sway: 0 };
export const POSES = [
  { ...base, name: 'a', L: [16, 46], Rr: [48, 46], sway: -1 },
  { ...base, name: 'b', dy: 1, hy: 1, L: [15, 44], Rr: [49, 44], sway: 1, mask: [45, 15, 0] },
  { ...base, name: 'ready', dy: 2, hy: 3, L: [19, 50], Rr: [45, 50], eyes: 'shut', mouth: 'flat', sway: 0, mask: [44, 18, 0], legs: [1, 1] },
  { ...base, name: 'act', dy: -1, hy: -1, L: [10, 19], Rr: [54, 19], eyes: 'happy', mouth: 'open', legs: [-3, 3], sway: 2, mask: [32, 26, 1] },
  { ...base, name: 'tired', dy: 5, hy: 7, L: [18, 55], Rr: [46, 55], eyes: 'sleep', mouth: 'small', sit: 1, mask: [45, 22, 0] },
  { ...base, name: 'step', dy: 0, hy: -1, hx: 0, L: [20, 42], Rr: [50, 48], legs: [-2, 1], sway: -2, mask: [45, 13, 0] },
];
const EYE = {
  open: ['.kkk.', 'kkkkk', 'kwkck', 'kkkck', '.ccc.', '.....'],
  shut: ['.....', '.....', 'k...k', '.kkk.', '.....', '.....'],
  happy: ['.....', '.kkk.', 'k...k', 'k...k', '.....', '.....'],
  sleep: ['.....', '.....', '.....', 'kkkkk', '.k.k.', '.....'],
  wide: ['.www.', 'wwwww', 'wwkww', 'wwwww', '.www.', '.....'],
};
const MOUTH = {
  smile: ['k...k', '.kkk.'], flat: ['.....', '.kkk.'], small: ['..k..', '.....'],
  open: ['kkkkk', 'krrrk', 'krtrk', '.kkk.'], o: ['.kk.', 'krrk', 'krrk', '.kk.'], cat: ['k.k.k', '.k.k.'], fang: ['wkkkw', '.krk.'],
};
export class Doll {
  constructor(q, o = {}) { this.p = new Pix(64, 64); this.q = q; this.o = { hx: 32, hy: 25, hr: [14, 12.5], by: 45, ...o }; this.hx = this.o.hx + q.hx; this.hy = this.o.hy + q.hy; this.by = this.o.by + q.dy; }
  // 足
  legs(rp, { w = 3, gap = 5, top = 50, foot = null, len = 60 } = {}) { const { p, q } = this; const y0 = top + q.dy; if (q.sit) { for (const s of [-1, 1]) { p.solid(p.cap(32 + s * 5, 57, 32 + s * 12, 59.5, w, w), rp); if (foot) p.solid(p.ell(32 + s * 13, 59, 3.4, 3.2), foot); } return this; }
    [-1, 1].forEach((s, i) => { const k = q.legs[i], x = 32 + s * gap; const fy = len - Math.abs(k) * (q.name === 'step' ? 0.6 : 1.1); p.solid(p.cap(x, y0, x + k, fy - 1, w, w), rp); if (foot) p.solid(p.ell(x + k + s * 0.6, fy, w + 1.1, 2.6), foot); }); return this; }
  // 胴（きもの：えりと帯）
  body(rp, { top = 6, bot = 9.5, y0 = 37, y1 = 54, collar = null, obi = null, skirt = 0 } = {}) { const { p, q } = this; const a = y0 + this.q.hy, b = (q.sit ? 60 : y1 + q.dy); const m = p.blob([[32 - top, a], [32 + top, a], [32 + top + 2, (a + b) / 2], [32 + bot + skirt, b], [32, b + 1], [32 - bot - skirt, b], [32 - top - 2, (a + b) / 2]]); this.torso = m; p.solid(m, rp, { r: 8 });
    if (collar) { const c = hex(collar), y = a + 1; for (let i = 0; i < 6; i++) { p.paint(p.rect(32 - 5 + i - 0.1, y + i, 32 - 3 + i + 0.1, y + i + 1), c); p.paint(p.rect(32 + 3 - i - 0.1, y + i, 32 + 5 - i + 0.1, y + i + 1), c); } }
    if (obi) { const y = b - (q.sit ? 8 : 8); p.solid(and(m, p.rect(0, y, 64, y + 4)), obi, { r: 6, line: false }); } return this; }
  // うで（そで → 手）
  arm(side, sleeve, skin, { w = 3.2, wide = 4.2, hand = 2.8, from = 40, long = 0.72, x = 7 } = {}) { const { p, q } = this, s = side === 'L' ? -1 : 1, H = side === 'L' ? q.L : q.Rr, sx = 32 + s * x, sy = from + q.hy * 0.8; const ex = sx + (H[0] - sx) * long, ey = sy + (H[1] - sy) * long; if (skin) { p.solid(p.cap(ex, ey, H[0], H[1], hand - 0.6, hand - 0.4), skin); p.solid(p.ell(H[0], H[1], hand, hand), skin); } if (sleeve) p.solid(p.cap(sx, sy, ex, ey, w, wide), sleeve); return this; }
  arms(sleeve, skin, o) { return this.arm('L', sleeve, skin, o).arm('R', sleeve, skin, o); }
  hand(side) { return side === 'L' ? this.q.L : this.q.Rr; }
  head(skin, { ears = true } = {}) { const { p } = this, [rx, ry] = this.o.hr; if (ears) for (const s of [-1, 1]) p.solid(p.ell(this.hx + s * (rx - 0.2), this.hy + 3, 2.6, 3), skin); this.face = p.sup(this.hx, this.hy, rx, ry, 2.4); p.solid(this.face, skin, { r: 13, cut: [0.12, 0.42, 0.97] }); return this; }
  // 顔：目の間・色・ほっぺ
  eyes({ dx = 7, y = 2, c = '#7a3a1e', blush = '#ff8f86', kind = null, k = INK } = {}) { const { p, q } = this, e = kind ?? q.eyes, X = Math.round(this.hx), Y = Math.round(this.hy + y); const key = { k, c, w: '#ffffff' }; const pat = EYE[e]; p.dots(X - dx - 2, Y - 2, pat, key); p.dots(X + dx - 3, Y - 2, pat, key, { flip: e !== 'open' }); if (blush) for (const s of [-1, 1]) { const bx = X + (s < 0 ? -dx - 4 : dx + 1); p.dots(bx, Y + 4, ['bbb', 'bbb'], { b: blush }); } return this; }
  mouth({ y = 8, kind = null, c = INK } = {}) { const { p, q } = this, m = kind ?? q.mouth, pat = MOUTH[m]; p.dots(Math.round(this.hx) - Math.ceil(pat[0].length / 2), Math.round(this.hy + y) - 1, pat, { k: c, r: '#c4303c', t: '#ff8d8d', w: '#ffffff' }); return this; }
  hair(m, rp, o = {}) { this.p.solid(m, rp, { r: 7, ...o }); return this; }
  done() { this.p.ink(INK); this.p.mask1 ??= [this.hx + this.o.hr[0] + 1, this.hy - this.o.hr[1] - 1]; return this.p; }
}
export { Pix, ramp, uni, sub, and, hex };
