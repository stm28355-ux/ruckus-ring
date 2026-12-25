// ドット絵を組み立てる道具（作る時だけ使う。出来上がりは assets の PNG）。
// 形（mask）を作る → solid() で、まるみの影を色の段（ramp）に落とす → 外側に1ドットの線 → 顔や柄は文字の並びで置く。
import { deflateSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';

export const hex = (s) => { if (typeof s === 'number') return s; s = s.replace('#', ''); if (s.length === 3) s = [...s].map((c) => c + c).join(''); return parseInt(s, 16); };
export const ramp = (...c) => c.map(hex); // 暗い → 明るい（0 は線の色）
const mix = (a, b, k) => { const f = (s) => Math.round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k); return (f(16) << 16) | (f(8) << 8) | f(0); };
export { mix };

export class Pix {
  constructor(w = 64, h = 64) { this.w = w; this.h = h; this.c = new Int32Array(w * h).fill(-1); }
  get(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? -1 : this.c[y * this.w + x]; }
  set(x, y, v) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.c[y * this.w + x] = v; return this; }
  clone() { const p = new Pix(this.w, this.h); p.c.set(this.c); return p; }
  blit(s, dx = 0, dy = 0, { flip = false, tint = null, under = false } = {}) {
    for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const v = s.c[y * s.w + (flip ? s.w - 1 - x : x)]; if (v < 0) continue; if (under && this.get(x + dx, y + dy) >= 0) continue; this.set(x + dx, y + dy, tint === null ? v : tint); }
    return this;
  }
  // ---- 形 ----
  mask(f) { const m = new Uint8Array(this.w * this.h); for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (f(x + 0.5, y + 0.5)) m[y * this.w + x] = 1; return m; }
  ell(cx, cy, rx, ry = rx, rot = 0) { const c = Math.cos(rot), s = Math.sin(rot); return this.mask((x, y) => { const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / rx, v = (-dx * s + dy * c) / ry; return u * u + v * v <= 1; }); }
  sup(cx, cy, rx, ry, n = 3) { return this.mask((x, y) => Math.abs((x - cx) / rx) ** n + Math.abs((y - cy) / ry) ** n <= 1); }
  rect(x0, y0, x1, y1) { return this.mask((x, y) => x > x0 && x < x1 && y > y0 && y < y1); }
  poly(pts) { return this.mask((x, y) => { let on = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [ax, ay] = pts[i], [bx, by] = pts[j]; if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) on = !on; } return on; }); }
  cap(x0, y0, x1, y1, r0, r1 = r0) { const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1e-9; return this.mask((x, y) => { const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l)), r = r0 + (r1 - r0) * k; return (x - x0 - dx * k) ** 2 + (y - y0 - dy * k) ** 2 <= r * r; }); }
  // なめらかな曲線のひも（しっぽ・髪・帯）
  tube(pts, r0, r1 = r0, n = 8) { const q = spline(pts, n), m = new Uint8Array(this.w * this.h); for (let i = 0; i + 1 < q.length; i++) { const a = i / (q.length - 1), b = (i + 1) / (q.length - 1); or(m, this.cap(...q[i], ...q[i + 1], r0 + (r1 - r0) * a, r0 + (r1 - r0) * b)); } return m; }
  blob(pts, n = 8) { return this.poly(spline([...pts, pts[0]], n, true)); }
  // ---- 塗る ----
  // o：r まるみの深さ／line 線の色（false で線なし）／flat 影なし／lift 明るさの足し引き／clip この形の中だけ／cut 段の境目
  solid(m, rp, o = {}) {
    const { w, h } = this, r = o.r ?? 9, cut = o.cut ?? [0.3, 0.62, 0.93], L = o.light ?? [-0.42, -0.66, 0.62];
    if (o.clip) { m = m.slice(); for (let i = 0; i < m.length; i++) m[i] &= o.clip[i]; }
    if (o.line !== false) { const ln = o.line === undefined ? rp[0] : hex(o.line); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (m[y * w + x]) continue; if ((x > 0 && m[y * w + x - 1]) || (x < w - 1 && m[y * w + x + 1]) || (y > 0 && m[(y - 1) * w + x]) || (y < h - 1 && m[(y + 1) * w + x])) if (!o.clip || o.lineOut) this.c[y * w + x] = ln; } }
    if (o.flat) { for (let i = 0; i < m.length; i++) if (m[i]) this.c[i] = rp[o.flat === true ? 2 : o.flat]; return this; }
    const d = dist(m, w, h), H = new Float32Array(w * h);
    for (let i = 0; i < m.length; i++) if (m[i]) { const k = Math.min(1, d[i] / r); H[i] = Math.sqrt(1 - (1 - k) ** 2) * r; }
    const S = blur(blur(H, m, w, h), m, w, h);
    const lv = new Int8Array(w * h).fill(-1);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!m[i]) continue; const g = (a, b) => (a >= 0 && b >= 0 && a < w && b < h ? S[b * w + a] : 0); const nx = (g(x - 1, y) - g(x + 1, y)) / 2, ny = (g(x, y - 1) - g(x, y + 1)) / 2, nl = Math.hypot(nx, ny, 1); const v = (-(nx * -L[0]) + -(ny * -L[1]) + L[2]) / nl / 0.99 + (o.lift ?? 0); lv[i] = v < cut[0] ? 1 : v < cut[1] ? 2 : v < cut[2] ? 3 : 4; }
    const cl = clean(lv, w, h);
    for (let i = 0; i < m.length; i++) if (m[i]) this.c[i] = rp[Math.min(rp.length - 1, cl[i])];
    return this;
  }
  // 1段暗く（影を落とす）・別の色を重ねる
  shade(m, rp, by = 1) { for (let i = 0; i < m.length; i++) if (m[i]) { const k = rp.indexOf(this.c[i]); if (k > 1) this.c[i] = rp[Math.max(1, k - by)]; } return this; }
  paint(m, map) { for (let i = 0; i < m.length; i++) if (m[i] && this.c[i] >= 0) { const v = typeof map === 'function' ? map(this.c[i], i % this.w, (i / this.w) | 0) : map; if (v !== null && v !== undefined) this.c[i] = v; } return this; }
  // 柄を、下の影の段を残したまま塗りかえる
  dye(m, from, to) { return this.paint(m, (c) => { const k = from.indexOf(c); return k > 0 ? to[Math.min(k, to.length - 1)] : null; }); }
  // 文字の並びで点を打つ。空白と . は透明。key は 文字 → 色
  dots(x, y, rows, key, { flip = false } = {}) { rows.forEach((row, j) => { const s = flip ? [...row].reverse().join('') : row; [...s].forEach((ch, i) => { if (ch !== ' ' && ch !== '.' && key[ch] !== undefined) this.set(x + i, y + j, hex(key[ch])); }); }); return this; }
  line(x0, y0, x1, y1, v) { v = hex(v); x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy; for (let k = 0; k < 400; k++) { this.set(x0, y0, v); if (x0 === x1 && y0 === y1) break; const q = 2 * e; if (q >= dy) { e += dy; x0 += sx; } if (q <= dx) { e += dx; y0 += sy; } } return this; }
  // いちばん外の線を、濃い墨の色にそろえる（なければ足す）
  ink(v = 0x2a1a2e, add = false) { v = hex(v); const out = []; for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { const on = this.get(x, y) >= 0, edge = this.get(x - 1, y) < 0 || this.get(x + 1, y) < 0 || this.get(x, y - 1) < 0 || this.get(x, y + 1) < 0; if (!add && on && edge) out.push([x, y]); if (add && !on && (this.get(x - 1, y) >= 0 || this.get(x + 1, y) >= 0 || this.get(x, y - 1) >= 0 || this.get(x, y + 1) >= 0)) out.push([x, y]); } for (const [x, y] of out) this.set(x, y, v); return this; }
  box() { let a = 99999, b = 99999, c = -1, d = -1; for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (this.c[y * this.w + x] >= 0) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return c < 0 ? null : { x: a, y: b, w: c - a + 1, h: d - b + 1 }; }
}
export const or = (a, ...bs) => { for (const b of bs) for (let i = 0; i < a.length; i++) a[i] |= b[i]; return a; };
export const uni = (a, ...bs) => or(a.slice(), ...bs);
export const sub = (a, b) => a.map((v, i) => (v && !b[i] ? 1 : 0));
export const and = (a, b) => a.map((v, i) => (v && b[i] ? 1 : 0));
function spline(p, n, closed = false) { const out = [], g = (i) => (closed ? p[(i + p.length - 1) % (p.length - 1)] : p[Math.max(0, Math.min(p.length - 1, i))]); for (let i = 0; i < p.length - 1; i++) { const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); for (let k = 0; k < n; k++) { const t = k / n, f = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3); out.push([f(0), f(1)]); } } out.push(p[p.length - 1]); return out; }
function dist(m, w, h) { const d = new Float32Array(w * h).fill(0), B = 1e6; for (let i = 0; i < m.length; i++) d[i] = m[i] ? B : 0; const g = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : d[y * w + x]); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (d[i]) d[i] = Math.min(d[i], g(x - 1, y) + 1, g(x, y - 1) + 1, g(x - 1, y - 1) + 1.414, g(x + 1, y - 1) + 1.414); } for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) { const i = y * w + x; if (d[i]) d[i] = Math.min(d[i], g(x + 1, y) + 1, g(x, y + 1) + 1, g(x + 1, y + 1) + 1.414, g(x - 1, y + 1) + 1.414); } return d; }
function blur(H, m, w, h) { const o = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!m[i]) continue; let s = 0, n = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const X = x + a, Y = y + b; const v = X < 0 || Y < 0 || X >= w || Y >= h ? 0 : H[Y * w + X]; s += v; n++; } o[i] = s / n; } return o; }
function clean(lv, w, h) { const o = lv.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (lv[i] < 0) continue; const ns = []; for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < w && Y < h && lv[Y * w + X] >= 0) ns.push(lv[Y * w + X]); } if (ns.length >= 3 && !ns.includes(lv[i])) o[i] = ns.sort()[1]; } return o; }

// ---- PNG ----
const T = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (b) => { let c = 0xffffffff; for (const v of b) c = T[(c ^ v) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (t, d) => { const b = Buffer.alloc(12 + d.length); b.writeUInt32BE(d.length, 0); b.write(t, 4, 'latin1'); d.copy(b, 8); b.writeUInt32BE(crc(b.subarray(4, 8 + d.length)), 8 + d.length); return b; };
export function savePng(path, p, scale = 1, bg = null) {
  const W = p.w * scale, H = p.h * scale, raw = Buffer.alloc((W * 4 + 1) * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let v = p.c[((y / scale) | 0) * p.w + ((x / scale) | 0)], a = 255; if (v < 0) { if (bg === null) a = 0; v = bg === null ? 0 : hex(bg); } const i = y * (W * 4 + 1) + 1 + x * 4; raw[i] = v >> 16; raw[i + 1] = (v >> 8) & 255; raw[i + 2] = v & 255; raw[i + 3] = a; }
  const hd = Buffer.alloc(13); hd.writeUInt32BE(W, 0); hd.writeUInt32BE(H, 4); hd[8] = 8; hd[9] = 6;
  writeFileSync(path, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', hd), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]));
}
