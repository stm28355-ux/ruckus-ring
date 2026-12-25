// 祭りばやし：太鼓・鉦・笛・拍子木の音を、その場で作る。神さまごとに音色がちがう。流れる音は、短い ひと節 → 長い間。
import { tone, noise, setSounds, bgmOut } from './audio.js';
const PENTA = [0, 2, 5, 7, 9]; // 祭りの笛の音階（よな抜きに近い並び）
export const hz = (k, base = 293.7) => base * 2 ** ((PENTA[((k % 5) + 5) % 5] + 12 * Math.floor(k / 5)) / 12);
const don = (v = 0.6, f = 92, t = 0) => { tone(f * 1.7, t, 0.22, { type: 'sine', vol: v, slide: 0.42 }); noise(t, 0.05, { vol: v * 0.35, f: 900 }); };
const ka = (v = 0.3, t = 0) => { tone(1150, t, 0.05, { type: 'square', vol: v * 0.35, slide: 0.8 }); noise(t, 0.03, { vol: v * 0.6, f: 3200 }); };
const kane = (v = 0.2, f = 1870, t = 0) => { tone(f, t, 0.34, { type: 'triangle', vol: v }); tone(f * 1.51, t, 0.2, { type: 'sine', vol: v * 0.6 }); };
const fue = (k, v = 0.2, d = 0.16, t = 0) => { tone(hz(k, 587.3), t, d, { type: 'triangle', vol: v }); tone(hz(k, 587.3) * 2.01, t, d * 0.8, { type: 'sine', vol: v * 0.3 }); };
const suzu = (v = 0.16, t = 0) => { for (let i = 0; i < 3; i++) { tone(3100 + i * 640, t + i * 0.025, 0.09, { type: 'sine', vol: v }); } };
const koto = (k, v = 0.24, t = 0) => tone(hz(k, 293.7), t, 0.32, { type: 'sawtooth', vol: v * 0.55, slide: 0.995 });
// 神さまの音（k：拍で上がる高さ）
export const VOICE = {
  taiko: () => don(0.75), fue: (k) => fue(k + 2, 0.22, 0.2), kappa: (k) => { tone(hz(k, 440), 0, 0.12, { type: 'sine', vol: 0.3, slide: 1.7 }); }, kami: () => { noise(0, 0.3, { vol: 0.34, f: 420 }); don(0.4, 70); },
  ino: () => { for (let i = 0; i < 3; i++) don(0.34, 120, i * 0.045); }, daru: (k) => tone(hz(k, 146.8), 0, 0.2, { type: 'square', vol: 0.2, slide: 0.8 }), mai: () => suzu(0.2), jizo: () => { tone(740, 0, 0.09, { type: 'sine', vol: 0.34, slide: 0.9 }); }, usa: (k) => tone(hz(k, 587.3), 0, 0.13, { type: 'square', vol: 0.12, slide: 1.5 }),
  yama: (k) => { fue(k, 0.18, 0.12); fue(k, 0.09, 0.12, 0.09); }, tanu: () => { tone(210, 0, 0.14, { type: 'sine', vol: 0.5, slide: 0.7 }); ka(0.2); }, shishi: () => { ka(0.5); ka(0.4, 0.06); }, fuku: (k) => { kane(0.16, 2090); koto(k + 5, 0.2, 0.05); }, kaze: () => noise(0, 0.3, { vol: 0.24, f: 1800, slide: 0.4 }),
  neko: (k) => tone(hz(k + 5, 440), 0, 0.17, { type: 'triangle', vol: 0.24, slide: 0.7 }), binbo: () => kane(0.24, 1240), yuki: (k) => { tone(hz(k + 10, 587.3), 0, 0.22, { type: 'sine', vol: 0.2 }); }, oni: () => { don(0.95, 74); noise(0, 0.34, { vol: 0.5, f: 700 }); }, tori: (k) => { fue(k + 5, 0.24, 0.1); fue(k + 8, 0.26, 0.22, 0.1); }, ryu: () => { tone(90, 0, 0.4, { type: 'sawtooth', vol: 0.26, slide: 2.4 }); noise(0, 0.3, { vol: 0.2, f: 500 }); },
};
setSounds({
  tap: () => ka(0.7), ok: () => { ka(0.4); don(0.3, 130); }, lift: () => tone(520, 0, 0.08, { type: 'sine', vol: 0.4, slide: 1.25 }), put: () => { don(0.42, 125); ka(0.16); }, no: () => { tone(190, 0, 0.12, { type: 'square', vol: 0.24, slide: 0.8 }); }, mask: (n) => { ka(0.6); koto(n + 3, 0.6, 0.02); },
  welcome: (n) => { suzu(0.24); koto(n + 2, 0.5, 0.05); koto(n + 4, 0.5, 0.12); }, start: () => { for (let i = 0; i < 6; i++) don(0.3 + i * 0.07, 88, 0.5 * (1 - 0.62 ** i) * 1.15); ka(0.5, 0.55); },
  // 1拍：{ who, n, groove }
  beat: (q) => { const { who, n, groove } = typeof q === 'number' ? { who: ['taiko', 'fue', 'kappa'], n: 3, groove: 9 } : q, k = Math.min(14, Math.floor(groove / 3)); don(Math.min(0.62, 0.26 + n * 0.05), 88 + Math.min(40, groove)); const used = new Set(); for (const g of who) { if (used.has(g) || used.size > 3) continue; used.add(g); VOICE[g]?.(k); } if (n >= 4) kane(0.12, 1870 + n * 60); if (n >= 7) { koto(k + 5, 0.2); koto(k + 7, 0.2, 0.03); } },
  quiet: () => tone(1480, 0, 0.05, { type: 'sine', vol: 0.18 }), cut: (n) => { noise(0, 0.12, { vol: 0.4, f: 2600 }); for (let i = 0; i < 5; i++) koto(n + i * 2, 0.3, 0.05 + i * 0.05); don(0.8, 66, 0.1); }, roll: () => { noise(0, 0.6, { vol: 0.34, f: 240 }); don(0.5, 56); },
  end: (n) => { don(0.7, 80); ka(0.5, 0.1); if (n) for (let i = 0; i < 4; i++) koto(4 + i, 0.24, 0.1 + i * 0.07); }, best: () => { for (let i = 0; i < 6; i++) fue(3 + i, 0.42, 0.14, i * 0.07); suzu(0.2, 0.4); },
  dawn: () => { [0, 2, 4, 5, 7, 9, 10, 12].forEach((k, i) => { fue(k, 0.24, 0.32, i * 0.14); koto(k, 0.24, i * 0.14); if (i % 2 === 0) don(0.6, 82, i * 0.14); }); kane(0.3, 1870, 1.2); suzu(0.24, 1.25); }, late: () => { [5, 4, 2, 0].forEach((k, i) => fue(k - 3, 0.36, 0.36, i * 0.26)); }, fire: () => { noise(0, 0.5, { vol: 0.3, f: 700, slide: 2.4 }); don(0.5, 70, 0.08); }, scroll: () => noise(0, 0.18, { vol: 0.7, f: 2200, slide: 0.6 }),
});
// 流れる音：祭りの ひと節。鳴らし続けず、間を長く空ける
const PHRASES = [[4, 5, 7, 5, 4], [2, 4, 5, 4, 2, 0], [7, 5, 4, 5, 7, 9], [0, 2, 4, 2, 5], [5, 4, 2, 4]]; let nextAt = 0, idx = 0;
export function hayashi(now, quiet) {
  const b = bgmOut(); if (!b || quiet || now < nextAt) return; nextAt = now + 9000 + (idx % 3) * 3500; const { ctx, out } = b, t = ctx.currentTime + 0.05, p = PHRASES[idx++ % PHRASES.length];
  const v = (f, at, d, vol, type) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, at); g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, at + d); o.connect(g); g.connect(out); o.start(at); o.stop(at + d + 0.02); };
  p.forEach((k, i) => { v(hz(k, 587.3), t + i * 0.3, 0.42, 0.16, 'triangle'); }); for (let i = 0; i < p.length * 2; i++) { if (i % 4 === 3) continue; const at = t + i * 0.15; const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(i % 4 ? 170 : 120, at); o.frequency.exponentialRampToValueAtTime(60, at + 0.16); g.gain.setValueAtTime(i % 4 ? 0.1 : 0.2, at); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.2); o.connect(g); g.connect(out); o.start(at); o.stop(at + 0.22); }
}
