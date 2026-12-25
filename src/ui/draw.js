// 舞台を描く。main.js が持つ view（今の輪・踊り・選んでいる物）を読むだけで、状態は変えない。
import { st, god, part, num, numW, maskArt, backdrop, partSize, BG } from './stage.js';
import * as fx from './fx.js';
import { GODS, MASKS, SEATS } from '../core/cast.js';
import { ASKS } from '../core/nights.js';
const R = Math.round, at = (i) => ((i % SEATS) + SEATS) % SEATS, ez = (k) => 1 - (1 - Math.min(1, Math.max(0, k))) ** 3;
// 神さまの色（巻物の札・光・粒に使う）。明るい・暗い
export const COL = { taiko: ['#5b7be0', '#33469c'], fue: ['#3fc0b4', '#1f7a78'], kappa: ['#6cc850', '#35803a'], kami: ['#b06cf0', '#6c34a8'], ino: ['#a87848', '#63422a'], daru: ['#ee4a3c', '#94222a'], mai: ['#ff8fc4', '#b84a84'], jizo: ['#a8aab8', '#65687c'], usa: ['#f4f0ff', '#9c90c0'], yama: ['#8cb430', '#55701c'], tanu: ['#c8925c', '#74482c'], shishi: ['#ff6a2c', '#a23314'], fuku: ['#ffb42c', '#a86a10'], kaze: ['#90ecd0', '#3c9c88'], neko: ['#ffa04c', '#3c4878'], binbo: ['#8c90a4', '#4c5064'], yuki: ['#cfeaff', '#6c94c4'], oni: ['#3f94f4', '#1c4c98'], tori: ['#ffffff', '#d2493c'], ryu: ['#30c8c0', '#146c78'] };
// お面の色（巻物の箱）：色がちがうほど、お面の種類が多い
export const MCOL = { hyo: ['#4f7ee0', '#2f4c9c'], kit: ['#ffffff', '#d87c7c'], ten: ['#e83a30', '#94202a'], sar: ['#a8683c', '#63381c'], oka: ['#4a4060', '#221a30'], oni: ['#2fb8ac', '#146c70'], shi: ['#ffc02c', '#b07a10'], oki: ['#5cbc4c', '#2c7030'] }, MORD = Object.keys(MCOL);
// ---- 空 ----
let skyKey = '', sky = null; const lerp = (a, b, k) => a + (b - a) * k, hx = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
const mixc = (a, b, k) => { const p = hx(a), q = hx(b); return `rgb(${p.map((v, i) => R(lerp(v, q[i], k))).join(',')})`; };
const NIGHT = ['#141238', '#1c1a4c', '#262460', '#342e74', '#463a88', '#5e4c9a'], DAWN = ['#4c7ec8', '#7cacdc', '#b4d0e4', '#f4d8c0', '#ffc494', '#ffa878'];
function drawSky(k, t, bottom) {
  const g = st.g, key = `${st.W}|${bottom}|${R(k * 40)}`;
  if (key !== skyKey) { skyKey = key; sky = document.createElement('canvas'); sky.width = 64; sky.height = bottom; const q = sky.getContext('2d'), n = NIGHT.length, C = NIGHT.map((c, i) => mixc(c, DAWN[i], R(k * 40) / 40)), B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; for (let y = 0; y < bottom; y++) for (let x = 0; x < 64; x++) { const v = (y / bottom) * (n - 1), i = Math.floor(v), f = v - i; q.fillStyle = C[Math.min(n - 1, i + (f > (B[(y % 4) * 4 + (x % 4)] + 0.5) / 16 ? 1 : 0))]; q.fillRect(x, y, 1, 1); } }
  for (let x = 0; x < st.W; x += 64) g.drawImage(sky, x, 0);
  if (k < 0.75) { g.globalAlpha = 1 - k / 0.75; for (let i = 0; i < 70; i++) { const x = (i * 97 + 13) % st.W, y = (i * 53 + (i % 7) * 11) % Math.max(20, bottom - 30), b = (Math.sin(t / 700 + i * 2.4) + 1) / 2; g.fillStyle = i % 5 ? '#c8ccff' : '#fff2c0'; g.fillRect(x, y, 1, 1); if (i % 9 === 0 && b > 0.6) { g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); } } g.globalAlpha = 1; }
}
export const drift = (t) => { const w = st.W + 120; for (const [y, v, o, a] of [[34, 0.004, 0, 0.5], [12, 0.0026, 260, 0.35], [58, 0.0052, 480, 0.4]]) part('cloud', ((t * v + o) % w) - 100, y, { a }); };
// ---- 岩戸 ----
const straw = ['#8a5a24', '#d8a24c', '#f8dc8c'];
function rope(a, b, sag, dim = false) { const g = st.g, n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 2); for (let i = 0; i <= n; i++) { const k = i / n, x = a.x + (b.x - a.x) * k, y = a.y + (b.y - a.y) * k + Math.sin(k * Math.PI) * sag; g.fillStyle = '#2b1b33'; g.fillRect(R(x) - 2, R(y) - 2, 4, 5); } for (let i = 0; i <= n; i++) { const k = i / n, x = a.x + (b.x - a.x) * k, y = a.y + (b.y - a.y) * k + Math.sin(k * Math.PI) * sag; g.fillStyle = dim ? straw[0] : straw[i % 3 === 0 ? 0 : i % 3]; g.fillRect(R(x) - 1, R(y) - 1, 2, 3); } }
export function scenery(v, L, t) {
  const { cave } = L, k = v.dawn, by = cave.y - 88, open = v.open; // open：岩のずれ 0〜1
  drawSky(k, t, by + 156); drift(t);
  if (!v.over && v.moonAt !== undefined) { const m = v.moonAt, x = lerp(26, st.W - 60, m), y = 26 - Math.sin(m * Math.PI) * 18 + (st.H > 400 ? 20 : 0); st.g.globalAlpha = 1 - k; part(`moon${v.nightNo}`, x, y); st.g.globalAlpha = 1; }
  part(k > 0.5 ? 'caveD' : 'caveN', cave.x - 52, cave.y + 2 - 50);
  if (open > 0.01) glow(cave.x, cave.y + 2, 44, 0.25 + open * 0.75);
  if (v.over !== 'dawn') { const face = v.left <= 2 ? 'sunHalf' : 'sunSleep', bob = Math.sin(t / 900) * 1.5; part(face, cave.x - 54, cave.y + 2 - 54 + bob); }
  backdrop('night', cave.x, by); backdrop('dawn', cave.x, by, k);
  if (open > 0.01) rays(cave.x, cave.y + 2, open, t);
}
function glow(x, y, r, a) { const g = st.g; for (let i = 4; i > 0; i--) { g.globalAlpha = a * 0.24; g.fillStyle = ['#fff6b0', '#ffe070', '#ffb83c', '#ff8a3c'][i - 1]; g.beginPath(); g.ellipse(x, y, (r * i) / 3.4, (r * i) / 3.6, 0, 0, 7); g.fill(); } g.globalAlpha = 1; }
function rays(x, y, a, t) { const g = st.g; g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 12; i++) { const q = (i / 12) * 6.283 + t / 9000, w = 0.05 + 0.03 * Math.sin(t / 600 + i * 2), L = 60 + a * 150 + 14 * Math.sin(t / 500 + i); g.fillStyle = `rgba(255,214,110,${0.05 + a * 0.1})`; g.beginPath(); g.moveTo(x + Math.cos(q) * 34, y + Math.sin(q) * 34); g.lineTo(x + Math.cos(q - w) * L, y + Math.sin(q - w) * L); g.lineTo(x + Math.cos(q + w) * L, y + Math.sin(q + w) * L); g.fill(); } g.restore(); }
export function door(v, L, t) {
  const { cave } = L, dx = R(v.open * 112), wob = v.rumble > 0 ? R(Math.sin(t / 22) * 1.5) : 0;
  if (v.over === 'dawn' && v.sunY >= 1) return;
  part('boulder', cave.x - 54 + dx + wob, cave.y + 2 - 52);
}
// 絵馬と縄：注文の絵＋数、今どこまでの棒、ごほうびのお面。縄は岩の後ろ、絵馬は岩の手前
export function ropes(v, L, t) {
  const { cave } = L, dx = R(v.open * 112);
  v.ropes.forEach((p, i) => { if (p.cut) return; const q = L.plate(i), a = { x: q.x + 26, y: q.y + 2 }, s = i < 4 ? -1 : 1, b = { x: cave.x + dx + s * (22 + (3 - Math.min(3, i < 4 ? i : 7 - i)) * 7), y: cave.y - 26 + [30, 18, 8, 0][i < 4 ? i : 7 - i] }; rope(a, b, 10 + Math.sin(t / 700 + i) * 1.5); });
}
export const plates = (v, L, t) => v.ropes.forEach((p, i) => { if (!p.cut) plate(p, L.plate(i), t, i, v); });
export function plate(p, q, t, i, v) {
  const g = st.g, hot = p.met, sway = hot ? R(Math.sin(t / 90 + i) * 1.2) : R(Math.sin(t / 900 + i * 1.7) * 0.8), x = q.x + sway, y = q.y;
  if (hot) { g.fillStyle = Math.floor(t / 160) % 2 ? '#fff4a0' : '#ffd24f'; g.fillRect(x - 2, y + 12, 56, 34); g.fillRect(x + 6, y + 6, 40, 8); }
  if (p.gift) { g.fillStyle = straw[0]; g.fillRect(x + 25, y + 41, 2, 5); if (MASKS[p.gift]) maskArt(p.gift, x + 14, y + 43); else { g.fillStyle = '#2b1b33'; g.fillRect(x + 16, y + 46, 20, 20); g.fillStyle = '#fff4dc'; g.fillRect(x + 17, y + 47, 18, 18); part(`i:${p.gift}`, x + 19, y + 49); } }
  part('ema', x, y); part(`i:${p.ask}`, x + 19, y + 13);
  num(p.n, x + 26, y + 28, 'ink', 'center'); const w = 42, k = Math.min(1, p.now); g.fillStyle = '#7a4a24'; g.fillRect(x + 5, y + 39, w, 3); if (k > 0) { g.fillStyle = hot ? '#2fae4c' : '#e8603c'; g.fillRect(x + 5, y + 39, Math.max(1, Math.floor(w * k)), 3); }
  if (v.pointRope === i) frame(x - 3, y - 3, 58, 74, '#fff');
}
export function frame(x, y, w, h, col) { const g = st.g; g.fillStyle = col; const q = 7; for (const [a, b, c, d] of [[x, y, q, 2], [x, y, 2, q], [x + w - q, y, q, 2], [x + w - 2, y, 2, q], [x, y + h - 2, q, 2], [x, y + h - q, 2, q], [x + w - q, y + h - 2, q, 2], [x + w - 2, y + h - q, 2, q]]) g.fillRect(R(a), R(b), c, d); }
// ---- 地面：向きの矢印と、席 ----
export function floor(v, L, t) {
  const g = st.g, S = L.seats;
  for (let i = 0; i < SEATS; i++) { const a = S[i], b = S[at(i + 1)], n = Math.hypot(b.x - a.x, b.y - a.y), ux = (b.x - a.x) / n, uy = (b.y - a.y) / n, m = ((t / 40 + i * 8) % 40) / 40; const k = 0.5, x = a.x + (b.x - a.x) * k, y = a.y + (b.y - a.y) * k - 1; g.globalAlpha = v.dance ? 0.35 : 0.55 + 0.4 * Math.max(0, Math.sin(m * Math.PI)); chev(x, y, ux, uy, '#ffe9c4'); g.globalAlpha = 1; }
  for (let i = 0; i < SEATS; i++) { const p = S[i]; if (v.rocks.includes(i)) { part('rock', p.x - 28, p.y - 36); continue; } const on = v.starts.includes(i); part(on ? 'padStart' : 'pad', p.x - 30, p.y - 12); if (v.spot === i) { fx.oval(p.x, p.y - 1, 33, 13, Math.floor(t / 120) % 2 ? '#fff' : '#ffe070', 2); } else if (v.glowSeats && !v.ringIds[i]) { const q = 0.5 + 0.5 * Math.sin(t / 260); g.globalAlpha = 0.35 + 0.5 * q; fx.oval(p.x, p.y - 1, 30, 11, '#fff2b0', 1); g.globalAlpha = 1; } }
}
function chev(x, y, ux, uy, col) { const g = st.g; g.fillStyle = col; for (let k = 0; k < 6; k++) { const bx = x + ux * 4 - ux * k, by = y + uy * 4 - uy * k; for (const s of [-1, 1]) g.fillRect(R(bx - uy * k * s), R(by + ux * k * s * 0.7), 2, 2); } }
export function bonfire(L, t, a = 1, big = 1) { const k = Math.floor(t / 110) % 6, g = st.g; g.globalAlpha = 0.16 * a; g.fillStyle = '#ffb04c'; for (const r of [70, 46]) { g.beginPath(); g.ellipse(L.fire.x, L.fire.y - 6, r * big, r * 0.42 * big, 0, 0, 7); g.fill(); } g.globalAlpha = 1; part(`fire${k}`, L.fire.x - 24, L.fire.y - 46, { a }); }
// ---- 神さま ----
export function drawGod(o, t) { const { id, kind = id, x, y, pose = 'a', mask, lift = 0, held = false, sel = false, dim = 1, flip = false } = o, g = st.g; g.globalAlpha = 0.28; g.fillStyle = '#1c1030'; g.beginPath(); g.ellipse(R(x), R(y), 20 - Math.min(9, lift * 0.3), 6 - Math.min(2.5, lift * 0.1), 0, 0, 7); g.fill(); g.globalAlpha = 1; if (sel) { fx.oval(x, y - 1, 30, 11, '#fff', 2); fx.oval(x, y - 1, 33, 13, '#ffd24f', 1); } god(kind, pose, x, y, { mask, lift: lift + (held ? 8 : 0), a: dim, flip }); }
// 元気の数（足元の赤い灯）
export function pips(x, y, n, max) { const g = st.g, k = Math.min(12, Math.max(n, max)), w = k * 4 - 1; let X = R(x - w / 2); g.fillStyle = '#2b1b33'; g.fillRect(X - 2, y - 1, w + 4, 6); for (let i = 0; i < k; i++) { g.fillStyle = i < n ? '#ff5a5a' : '#6a5a72'; g.fillRect(X, y, 3, 4); if (i < n) { g.fillStyle = '#ffc0a8'; g.fillRect(X, y, 1, 1); } X += 4; } }
// 休みの のこり（頭の上の、ねむりの印）
export function rest(x, y, n) { const g = st.g, w = n * 7 + 3, X = R(x - w / 2), Y = R(y); g.fillStyle = '#2b1b33'; g.fillRect(X, Y, w, 9); g.fillRect(X - 1, Y + 1, w + 2, 7); g.fillStyle = '#bfe0ff'; for (let i = 0; i < n; i++) { const q = X + 2 + i * 7; g.fillRect(q, Y + 2, 5, 1); g.fillRect(q + 3, Y + 3, 1, 1); g.fillRect(q + 2, Y + 4, 1, 1); g.fillRect(q + 1, Y + 5, 1, 1); g.fillRect(q, Y + 6, 5, 1); } }
// いまの並びでは 鳴らない（音の印に、赤い斜めの線）
export function mute(x, y) { const g = st.g, X = R(x) - 8, Y = R(y); g.fillStyle = '#2b1b33'; g.fillRect(X, Y, 16, 15); g.fillRect(X - 1, Y + 1, 18, 13); g.fillStyle = '#e9dcc8'; g.fillRect(X, Y + 1, 16, 13); part('i:note', X + 1, Y + 1); g.fillStyle = '#d8342c'; for (let i = 0; i < 11; i++) g.fillRect(X + 2 + i, Y + 2 + i, 3, 1); }
// 選んだ神さまの、つながり：だれの音で鳴るか（青い点線）と、だれを鳴らすか（だいだいの線）
export function links(list, L, t) { const g = st.g; for (const { from, to, kind } of list) { const a = L.seats[from], b = L.seats[to]; if (!a || !b) continue; const A = [a.x, a.y - 4], B = [b.x, b.y - 4], c = kind === 'in' ? '#8fe4ff' : '#ffb03c'; g.fillStyle = '#1c1030'; g.globalAlpha = 0.5; fx.seg(A, B, 4); g.globalAlpha = 1; g.fillStyle = c; fx.seg(A, B, 2, 4, Math.floor(-t / 60)); const n = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, ux = (B[0] - A[0]) / n, uy = (B[1] - A[1]) / n; for (let k = 0; k < 8; k++) for (const s of [-1, 1]) g.fillRect(R(B[0] - ux * (18 + k) - uy * k * 0.7 * s), R(B[1] - uy * (18 + k) + ux * k * 0.7 * s), 2, 2); } }
// ---- 巻物：何拍めに、だれが鳴るか ----
export function roll(v, L, t) {
  const g = st.g, { x, y, w, h } = L.roll, B = v.fore.beats, song = v.song, box = (a, b, c, d, col) => { g.fillStyle = col; g.fillRect(R(a), R(b), R(c), R(d)); };
  box(x - 4, y - 1, 9, h + 2, '#2b1b33'); box(x + w - 5, y - 1, 9, h + 2, '#2b1b33'); box(x + 2, y + 2, w - 4, h - 4, '#2b1b33'); box(x + 3, y + 3, w - 6, h - 6, '#fbeccb'); box(x + 3, y + h - 6, w - 6, 3, '#e4c894'); box(x + 3, y + 3, w - 6, 2, '#fff8e6');
  for (const X of [x - 3, x + w - 4]) { box(X, y, 7, h, '#b8482c'); box(X + 1, y, 2, h, '#f0885c'); box(X, y + 4, 7, 3, '#f8c848'); box(X, y + h - 7, 7, 3, '#f8c848'); }
  const gx = x + 9, gw = w - 128, top = y + 5, bh = h - 20, n = Math.max(B.length, 1), cw = Math.max(3, Math.min(18, Math.floor(gw / Math.max(n, Math.min(song, 16))))), hi = Math.max(3, v.fore.peak), ch = Math.min(11, Math.floor(bh / hi)), base = top + bh;
  v.rollAt = { gx, cw, base, ch, n };
  box(gx, base, gw, 1, '#8a6a4c'); const cur = v.dance ? v.dance.i : -1;
  if (cur >= 0) box(gx + cur * cw - 1, top - 1, cw + 1, bh + 2, '#ffd98c');
  B.forEach((b, k) => { const X = gx + k * cw; if (X + cw > gx + gw + 1) return; const past = v.dance && k > cur; if (!b.act.length) { box(X + cw / 2 - 1, base - 4, 2, 2, '#b89c78'); return; } b.who.slice().sort((p, q) => MORD.indexOf(p.mask) - MORD.indexOf(q.mask)).forEach((q, j) => { const c = MCOL[q.mask] ?? COL[q.g], Y = base - (j + 1) * ch, dim = v.selId && q.id !== v.selId; g.globalAlpha = past ? 0.45 : dim ? 0.55 : 1; box(X, Y, cw - 1, ch - (ch > 3 ? 1 : 0), c[0]); if (ch > 3) box(X, Y + ch - 2, cw - 1, 1, c[1]); if (cw > 6 && ch > 5) { const e = q.mask === 'oka' ? '#fff' : '#2b1b33'; box(X + cw / 2 - 3, Y + 2, 1, 2, e); box(X + cw / 2, Y + 2, 1, 2, e); } if (q.id === v.selId) { box(X, Y, cw - 1, 1, '#2b1b33'); box(X, Y + ch - 2, cw - 1, 1, '#2b1b33'); } }); g.globalAlpha = 1; });
  if (v.was && !v.dance) for (let k = 0; k < Math.max(v.was.length, B.length); k++) { const a = v.was[k]?.val ?? 0, b = B[k]?.val ?? 0, X = gx + k * cw; if (a === b || X + cw > gx + gw + 1) continue; box(X, top - 2, cw - 1, 3, b > a ? '#2fae4c' : '#e0483c'); }
  const every = cw >= 12 && n < 10 ? 1 : cw >= 15 ? 1 : cw >= 7 ? 4 : cw >= 5 ? 8 : 16; for (let k = 0; k < Math.floor(gw / cw); k++) if ((k + 1) % every === 0 || (every === 1)) { if (k + 1 > song) break; if (every === 1 && k >= n && k % 4 !== 3) { box(gx + k * cw + cw / 2 - 1, base + 4, 1, 1, '#b89c78'); continue; } if (every > 1 || k < n || k % 4 === 3) num(k + 1, gx + k * cw + cw / 2, base + 2, 'ink', 'center', { a: 0.85 }); else box(gx + k * cw + cw / 2 - 1, base + 4, 1, 1, '#b89c78'); }
  if (!B.length || !v.fore.total) { /* だれも始まりの席にいない */ }
  // 右の端：みこみの さわぎ
  const rx = x + w - 11; box(rx - 105, y + 7, 1, h - 14, '#c8a878'); const T = v.dance ? v.dance.shown : v.foreShown; box(rx - 103, y + 6, 105, 19, '#3a2446'); box(rx - 102, y + 5, 103, 21, '#3a2446'); num(T, rx - 2, y + 8, 'hot', 'right'); part('i:sum', rx - 101, y + 9);
  num(v.fore.groove, rx - 72, y + 29, 'ink', 'right'); part('i:len', rx - 102, y + 27); num(v.fore.kinds, rx - 26, y + 29, 'ink', 'right'); part('i:kind', rx - 56, y + 27);
  if (!v.dance && v.up) { const c = v.up > 0 ? '#2fae4c' : '#d8443c'; g.fillStyle = c; for (let k = 0; k < 5; k++) { const w2 = 1 + k * 2, Y = v.up > 0 ? y + 28 + k : y + 36 - k; g.fillRect(R(rx - 10 - k), Y, w2, 1); } }
}
// つまんでいる神さまの上に、そこへ置いた時の みこみ
export function near(x, y, n, up, ok) { const g = st.g, w = numW(n, 'sm') + 30, X = R(Math.min(st.W - w - 4, Math.max(4, x - w / 2))), Y = R(Math.max(2, y)); g.fillStyle = ok ? '#3a2446' : '#6c5c78'; g.fillRect(X, Y, w, 16); g.fillRect(X - 2, Y + 2, w + 4, 12); part('i:sum', X + 2, Y + 1, { a: ok ? 1 : 0.4 }); if (!ok) return; num(n, X + 18, Y + 3); if (up) { g.fillStyle = up > 0 ? '#6cf08c' : '#ff7a6c'; for (let k = 0; k < 4; k++) g.fillRect(X + w - 7 - k, up > 0 ? Y + 5 + k : Y + 10 - k, 1 + k * 2, 1); } }
// 次に触る所の、はずむ矢じるし
export function pointer(x, y, t) { const g = st.g, b = R(Math.abs(Math.sin(t / 260)) * 6), Y = y - 12 + b; for (const [c, o] of [['#2b1b33', 2], ['#ffd24f', 0]]) { g.fillStyle = c; for (let k = 0; k < 7 + (o ? 2 : 0); k++) g.fillRect(R(x - (7 - k) - o + (o ? 0 : 0)), R(Y + k - (o ? 1 : 0)), Math.max(1, (7 - k) * 2 + o * 2), 1); g.fillRect(R(x - 3 - o), R(Y - 6 - o + (o ? 1 : 0)), 6 + o * 2, 7); } }
// ---- 太鼓 ----
export function drum(v, L, t) { const { x, y } = L.drum, ready = v.canDance && !v.dance && !v.over, hit = v.drumHit > 0, b = ready && v.urge ? Math.abs(Math.sin(t / 240)) * 3 : 0; if (ready) { st.g.globalAlpha = 0.3 + 0.25 * Math.sin(t / 260); st.g.fillStyle = '#ffe070'; st.g.beginPath(); st.g.ellipse(x + 46, y + 40, 46, 45, 0, 0, 7); st.g.fill(); st.g.globalAlpha = 1; } part(hit ? 'drumHit' : 'drum', x, y - R(b)); if (!v.over) { const n = v.turnsLeft; st.g.save(); st.g.translate(x + 46, y + 25 - R(b)); st.g.scale(2, 2); num(n, 0, 0, n <= 3 ? 'hot' : 'big', 'center'); st.g.restore(); } if (!ready && !v.dance && !v.over) { st.g.globalAlpha = 0.45; st.g.fillStyle = '#1c1030'; st.g.beginPath(); st.g.ellipse(x + 46, y + 41, 40, 39, 0, 0, 7); st.g.fill(); st.g.globalAlpha = 1; } }
// ---- 踊りの間の数：♪ × 人 × 拍 ----
export function formula(v, L, t) {
  const D = v.dance; if (!D) return; const x = L.cx, y = L.mid - 47, g = st.g; if (D.state === 'ready') return;
  g.globalAlpha = 0.72; g.fillStyle = '#241536'; g.fillRect(x - 128, y - 4, 256, 54); g.fillRect(x - 131, y - 1, 262, 48); g.globalAlpha = 1;
  const b = D.beat?.act.length ? D.beat : D.lastBeat; if (b) { D.lastBeat = b; const items = [['i:note', b.sum], ['i:kind', b.kinds], ['i:beat', b.groove]]; let w = 0; for (const [, n] of items) w += 16 + numW(n, 'big') + 14; w -= 14; if (b.luck) w += 30; let X = x - w / 2; items.forEach(([ic, n], i) => { part(ic, X, y - 1); X += 16; X += num(n, X, y - 2, 'big') + 3; if (i < 2) { part('big:x', X, y - 2); X += 11; } }); if (b.luck) { part('hot:x', X + 1, y - 2); num(2, X + 12, y - 2, 'hot'); } }
  const z = D.shown >= 1e7 ? 1 : 2, pop = Math.max(0, 1 - D.since / 90); g.save(); g.translate(x, y + 16 - R(pop * 2)); g.scale(z, z); num(D.shown, 0, 0, 'hot', 'center'); g.restore();
}
export { ez, BG, partSize, GODS, ASKS };
