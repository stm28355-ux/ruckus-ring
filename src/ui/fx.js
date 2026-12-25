// 演出の粒・輪・線・飛ぶ数字と擬音。場所はドット、時間はミリ秒。描く順は、神さまより前。
import { st, num, word, maskArt } from './stage.js';
let list = [], shakeT = 0, shakeA = 0, flash = null;
let sd = 1; export const rnd = () => { sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0; return sd / 4294967296; };
const add = (o) => { if (list.length < 700) list.push({ t: 0, ...o }); };
export const clear = () => { list = []; flash = null; shakeA = 0; };
export const count = () => list.length;
export const shake = (a) => { shakeA = Math.max(shakeA, a); shakeT = 0; };
export const flashOn = (col, a = 0.5, ms = 220) => { flash = { col, a, ms, t: 0 }; };
export function dots(x, y, cols, n = 10, { v = 70, up = 40, g = 220, ms = 520, size = 2, spread = 6.283, dir = 0, wide = 4 } = {}) { for (let i = 0; i < n; i++) { const a = dir + (rnd() - 0.5) * spread, q = v * (0.4 + rnd() * 0.8); add({ k: 'dot', x: x + (rnd() - 0.5) * wide, y: y + (rnd() - 0.5) * wide, vx: Math.cos(a) * q, vy: Math.sin(a) * q - up, g, ms: ms * (0.6 + rnd() * 0.7), size: rnd() < 0.3 ? size + 1 : size, col: cols[(rnd() * cols.length) | 0] }); } }
export const ring = (x, y, col, r = 30, ms = 380, flat = 0.36) => add({ k: 'ring', x, y, col, r, ms, flat });
// 光の玉が、元の席から先の席へ飛ぶ
export const orb = (a, b, col, ms = 160, h = 22) => add({ k: 'orb', x: a.x, y: a.y, bx: b.x, by: b.y, h, col, ms });
export function bolt(a, b, col = '#fff07a', ms = 260) { const pts = [[a.x, a.y]]; for (let i = 1; i < 7; i++) { const q = i / 7; pts.push([a.x + (b.x - a.x) * q + (rnd() - 0.5) * 24, a.y + (b.y - a.y) * q + (rnd() - 0.5) * 18]); } pts.push([b.x, b.y]); add({ k: 'line', pts, col, ms }); }
export const say = (t, x, y, col, { size = 15, ms = 620, vy = -26 } = {}) => add({ k: 'word', c: word(t, col, size), x, y, vy, ms });
export const pop = (v, x, y, set = 'sm', { ms = 640, vy = -30, z = 1 } = {}) => add({ k: 'num', v, x, y, set, vy, ms, z });
export const fly = (mask, a, b, ms = 700, h = 40, end = null) => add({ k: 'mask', mask, x: a.x, y: a.y, bx: b.x, by: b.y, h, ms, end });
export function fall(draw, x, y, { vx = 0, vy = -60, ms = 900 } = {}) { add({ k: 'fall', draw, x, y, vx, vy, g: 420, ms }); }
export function confetti(n = 40) { const cols = ['#ff6f7d', '#ffd24f', '#7ce0c8', '#8fb4ff', '#ffffff', '#ff9ad0']; for (let i = 0; i < n; i++) add({ k: 'paper', x: rnd() * st.W, y: -6 - rnd() * 60, vx: (rnd() - 0.5) * 24, vy: 34 + rnd() * 40, g: 6, ms: 4200, size: 3, col: cols[(rnd() * cols.length) | 0], ph: rnd() * 6 }); }
const R = Math.round;
export function step(dt) {
  shakeT += dt; shakeA *= Math.exp(-dt / 90); if (shakeA < 0.3) shakeA = 0; if (flash) { flash.t += dt; if (flash.t > flash.ms) flash = null; }
  const s = dt / 1000; for (const p of list) { p.t += dt; if (p.vx !== undefined || p.vy !== undefined) { p.x += (p.vx ?? 0) * s; p.y += (p.vy ?? 0) * s; if (p.g) p.vy += p.g * s; } if (p.t >= p.ms) p.end?.(); }
  list = list.filter((p) => p.t < p.ms);
}
export const offset = () => (shakeA ? { x: R(Math.sin(shakeT * 0.09) * shakeA), y: R(Math.cos(shakeT * 0.13) * shakeA) } : { x: 0, y: 0 });
export function draw() {
  const g = st.g;
  for (const p of list) {
    const q = p.t / p.ms, e = 1 - (1 - q) ** 2;
    if (p.k === 'dot') { g.fillStyle = p.col; const z = q > 0.7 ? Math.max(1, p.size - 1) : p.size; g.fillRect(R(p.x), R(p.y), z, z); }
    else if (p.k === 'paper') { g.fillStyle = p.col; const w = Math.abs(Math.cos(p.t / 160 + p.ph)) * 3 + 1; g.fillRect(R(p.x + Math.sin(p.t / 300 + p.ph) * 6), R(p.y), R(w), 3); }
    else if (p.k === 'ring') { const r = p.r * e; oval(p.x, p.y, r, r * p.flat, p.col, q > 0.6 ? 1 : 2); }
    else if (p.k === 'orb') { for (let i = 0; i < 5; i++) { const k = Math.max(0, q - i * 0.07), x = p.x + (p.bx - p.x) * k, y = p.y + (p.by - p.y) * k - Math.sin(k * Math.PI) * p.h, z = i ? 4 - i * 0.7 : 5; g.fillStyle = i ? p.col : '#fff'; g.fillRect(R(x - z / 2), R(y - z / 2), R(z), R(z)); } }
    else if (p.k === 'line') { for (const [w, c] of [[4, p.col], [2, '#fff']]) { g.fillStyle = c; for (let i = 1; i < p.pts.length; i++) seg(p.pts[i - 1], p.pts[i], w); } }
    else if (p.k === 'word') { const z = q < 0.12 ? 0.5 + q * 4.2 : 1; g.globalAlpha = q > 0.75 ? (1 - q) * 4 : 1; g.drawImage(p.c, R(p.x - (p.c.width * z) / 2), R(p.y - (p.c.height * z) / 2), R(p.c.width * z), R(p.c.height * z)); g.globalAlpha = 1; }
    else if (p.k === 'num') { g.globalAlpha = q > 0.75 ? (1 - q) * 4 : 1; if (p.z > 1) { g.save(); g.translate(R(p.x), R(p.y)); g.scale(p.z, p.z); num(p.v, 0, 0, p.set, 'center'); g.restore(); } else num(p.v, p.x, p.y, p.set, 'center'); g.globalAlpha = 1; }
    else if (p.k === 'mask') maskArt(p.mask, p.x + (p.bx - p.x) * e - 12, p.y + (p.by - p.y) * e - Math.sin(e * Math.PI) * p.h - 12);
    else if (p.k === 'fall') p.draw(p.x, p.y, q);
  }
}
export function drawFlash() { if (!flash) return; const g = st.g; g.globalAlpha = flash.a * (1 - flash.t / flash.ms); g.fillStyle = flash.col; g.fillRect(-20, -20, st.W + 40, st.H + 40); g.globalAlpha = 1; }
export function seg(a, b, w = 2, dash = 0, off = 0) { const g = st.g, n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]))); for (let i = 0; i <= n; i++) { if (dash && Math.floor((i + off) / dash) % 2) continue; g.fillRect(R(a[0] + ((b[0] - a[0]) * i) / n - w / 2), R(a[1] + ((b[1] - a[1]) * i) / n - w / 2), w, w); } }
export function oval(x, y, rx, ry, col, w = 1) { const g = st.g, n = Math.max(12, Math.ceil(rx * 3.2)); g.fillStyle = col; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283; g.fillRect(R(x + Math.cos(a) * rx), R(y + Math.sin(a) * ry), w, w); } }
