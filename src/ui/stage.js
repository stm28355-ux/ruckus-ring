// 舞台（canvas）の大きさと、ドット絵を描く部品。画面の中の単位は「ドット」。1ドットを整数倍で出すので、にじまない。
import { GOD_ROWS, MASK_AT, MASK_ROWS, PARTS, BG } from '../gfx/atlas.js';
export const st = { s: 2, W: 683, H: 328, k: 2, rot: false, g: null };
export const POSE = { a: 0, b: 1, ready: 2, act: 3, tired: 4, step: 5 };
const img = {};
const load = (n) => new Promise((ok, ng) => { const i = new Image(); i.onload = () => { img[n] = i; ok(); }; i.onerror = () => ng(new Error(`絵が読めない：${n}`)); i.src = `assets/${n}.png`; });
export const loadArt = () => Promise.all(['gods', 'masks', 'parts', 'bg-night', 'bg-dawn'].map(load));
export const MIN = [640, 320];
export function fit(canvas, root) {
  const vw = innerWidth, vh = innerHeight, rot = vh > vw * 1.05 && Math.min(vw, screen.width || vw) < 620, w = rot ? vh : vw, h = rot ? vw : vh, dpr = devicePixelRatio || 1;
  const dev = Math.min(w / MIN[0], h / MIN[1]) * dpr, fl = Math.floor(dev), k = fl >= 1 && fl / dev >= 0.84 ? fl : Math.max(0.5, Math.floor(dev * 4) / 4), s = k / dpr;
  st.s = s; st.rot = rot; st.W = Math.ceil(w / s); st.H = Math.ceil(h / s); st.k = Math.max(1, Math.ceil(k));
  canvas.width = st.W * st.k; canvas.height = st.H * st.k; canvas.style.width = `${st.W * s}px`; canvas.style.height = `${st.H * s}px`; canvas.style.imageRendering = Number.isInteger(k) ? 'pixelated' : 'auto';
  root.style.width = `${w}px`; root.style.height = `${h}px`; root.style.transform = rot ? `translateX(${vw}px) rotate(90deg)` : ''; root.style.setProperty('--s', s); document.documentElement.style.setProperty('--s', s); document.documentElement.style.fontSize = `${s * 10}px`;
  st.g = canvas.getContext('2d'); st.g.setTransform(st.k, 0, 0, st.k, 0, 0); st.g.imageSmoothingEnabled = false;
}
// 指の場所 → ドットの場所（縦長のスマホでは、画面ごと90度回している）
export const space = (e) => (st.rot ? { x: e.clientY / st.s, y: (innerWidth - e.clientX) / st.s } : { x: e.clientX / st.s, y: e.clientY / st.s });
export const toScreen = (x, y) => (st.rot ? { x: innerWidth - y * st.s, y: x * st.s } : { x: x * st.s, y: y * st.s });
const R = Math.round;
export const partSize = (n) => PARTS[n].slice(2);
export function part(n, x, y, { flip = false, a = 1, g = st.g } = {}) { const b = PARTS[n]; if (!b) return; if (a < 1) g.globalAlpha = Math.max(0, a); if (flip) { g.save(); g.translate(R(x) + b[2], R(y)); g.scale(-1, 1); g.drawImage(img.parts, b[0], b[1], b[2], b[3], 0, 0, b[2], b[3]); g.restore(); } else g.drawImage(img.parts, b[0], b[1], b[2], b[3], R(x), R(y), b[2], b[3]); if (a < 1) g.globalAlpha = 1; }
// 神さま：足元の真ん中 (x, y)。お面つき。sq は縦のつぶれ（1 がふつう）
export function god(id, pose, x, y, { mask = null, flip = false, a = 1, g = st.g, lift = 0, maskUp = 0, dark = false } = {}) {
  const j = GOD_ROWS.indexOf(id), i = POSE[pose] ?? 0, X = R(x) - 32, Y = R(y - lift) - 62; if (a < 1) g.globalAlpha = a;
  if (flip) { g.save(); g.translate(X + 64, Y); g.scale(-1, 1); g.drawImage(img.gods, i * 64, j * 64, 64, 64, 0, 0, 64, 64); g.restore(); } else g.drawImage(img.gods, i * 64, j * 64, 64, 64, X, Y, 64, 64);
  if (mask) { const [mx, my] = MASK_AT[id][i]; maskArt(mask, X + (flip ? 64 - mx : mx) - 12, Y + my - 12 - R(maskUp), { g }); }
  if (a < 1) g.globalAlpha = 1;
}
// その点に、神さまの絵があるか（重なった列で、見えている方を選ぶため）
let alpha = null;
export function onArt(id, x, y, px, py) {
  if (!alpha) { const c = document.createElement('canvas'); c.width = img.gods.width; c.height = img.gods.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img.gods, 0, 0); alpha = g.getImageData(0, 0, c.width, c.height); }
  const X = R(px - x) + 32, Y = R(py - y) + 62, j = GOD_ROWS.indexOf(id); if (X < 0 || X > 63 || Y < 0 || Y > 63) return false; return alpha.data[((j * 64 + Y) * alpha.width + X) * 4 + 3] > 0;
}
export function maskArt(id, x, y, { g = st.g, a = 1 } = {}) { const i = MASK_ROWS.indexOf(id); if (a < 1) g.globalAlpha = a; g.drawImage(img.masks, i * 24, 0, 24, 24, R(x), R(y), 24, 24); if (a < 1) g.globalAlpha = 1; }
export const maskCss = (id) => { const i = MASK_ROWS.indexOf(id); return `background-image:url(assets/masks.png);background-size:calc(${MASK_ROWS.length * 24}px*var(--s)) calc(24px*var(--s));background-position:calc(${-i * 24}px*var(--s)) 0`; };
export const partCss = (n) => { const b = PARTS[n]; return `width:calc(${b[2]}px*var(--s));height:calc(${b[3]}px*var(--s));background-image:url(assets/parts.png);background-size:calc(${img.parts.width}px*var(--s)) calc(${img.parts.height}px*var(--s));background-position:calc(${-b[0]}px*var(--s)) calc(${-b[1]}px*var(--s))`; };
export const godCss = (id, pose = 'a') => { const j = GOD_ROWS.indexOf(id), i = POSE[pose]; return `background-image:url(assets/gods.png);background-size:calc(${6 * 64}px*var(--s)) calc(${GOD_ROWS.length * 64}px*var(--s));background-position:calc(${-i * 64}px*var(--s)) calc(${-j * 64}px*var(--s))`; };
export function backdrop(kind, x, y, a = 1) { const g = st.g, m = img[`bg-${kind}`]; if (a <= 0) return; g.globalAlpha = a; const X = R(x - BG.cx), Y = R(y); g.drawImage(m, X, Y); if (X > 0) { g.save(); g.scale(-1, 1); g.drawImage(m, -X, Y); g.restore(); } if (X + BG.w < st.W) { g.save(); g.scale(-1, 1); g.drawImage(m, -(X + BG.w * 2), Y); g.restore(); } if (Y + BG.h < st.H) g.drawImage(m, 0, BG.h - 60, BG.w, 60, X, Y + BG.h, BG.w, st.H - Y - BG.h + 1); g.globalAlpha = 1; }
// 数字：set は big（金）・hot（赤）・sm（白）・ink（こげ茶）。3けたごとに点
export function numW(v, set = 'sm') { let w = 0; for (const c of fmt(v)) w += (PARTS[`${set}:${c}`]?.[2] ?? 4) - 1; return w; }
const fmt = (v) => (typeof v === 'number' ? Math.floor(v).toLocaleString('en-US') : String(v));
export function num(v, x, y, set = 'sm', align = 'left', o = {}) { const t = fmt(v), w = numW(v, set); let X = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x; X = R(X); for (const c of t) { const b = PARTS[`${set}:${c}`]; if (b) part(`${set}:${c}`, X, y, o); X += (b?.[2] ?? 4) - 1; } return w; }
// 擬音：その場の書体を1ドットの字にする（かなだけ。にじみを消す）
const cache = new Map();
export function word(t, col, size = 15) { const key = t + col + size; if (cache.has(key)) return cache.get(key); const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }), f = `900 ${size}px "Hiragino Maru Gothic ProN","BIZ UDPGothic","Yu Gothic UI",Meiryo,sans-serif`; g.font = f; const w = Math.ceil(g.measureText(t).width) + 6, h = size + 8; c.width = w; c.height = h; g.font = f; g.textBaseline = 'top'; g.fillStyle = '#fff'; g.fillText(t, 3, 4); const d = g.getImageData(0, 0, w, h), on = new Uint8Array(w * h); for (let i = 0; i < on.length; i++) on[i] = d.data[i * 4 + 3] > 110 ? 1 : 0; const C = [1, 3, 5].map((k) => parseInt(col.slice(k, k + 2), 16)); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; let v = null; if (on[i]) v = C; else { let e = false; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (on[(y + b) * w + x + a]) e = true; if (e) v = [43, 27, 51]; } d.data.set(v ? [...v, 255] : [0, 0, 0, 0], i * 4); } g.putImageData(d, 0, 0); cache.set(key, c); return c; }
export { PARTS, BG, img };
