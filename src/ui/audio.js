// 小さな音（WebAudio でその場で作る）。音量は効果音（volume）と、流れる音＝BGM・環境音（bgm）の2本。切る設定つき（手順10）。
// 流れる音は bgmOut() につなぐ。鳴らし続ける虫や風の音は「うるさい」と言われるので、間を空けるか場面で変える。
// ブラウザは押す前に音を始めさせないので、最初の押しで wake() を呼ぶ。
let ctx = null;
let master = null;
let back = null;
let settings = { volume: 0.5, bgm: 0.4, mute: false };
let last = 0;

export function setAudio(o) {
  settings = { ...settings, ...o };
  if (master) master.gain.value = settings.mute ? 0 : settings.volume * 0.4;
  if (back) back.gain.value = settings.mute ? 0 : settings.bgm * 0.4;
}

// つなぎ先を決める。tools/sound.mjs は、ここに計算用の場所（OfflineAudioContext）を渡して音の大きさを測る
export function use(c) {
  ctx = c;
  master = ctx.createGain();
  master.connect(ctx.destination);
  back = ctx.createGain();
  back.connect(ctx.destination);
  last = -1e9;
  setAudio(settings);
}

export function wake() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    use(new AC());
  }
  if (ctx.state === 'suspended') ctx.resume();
}

// 流れる音（BGM・環境音）のつなぎ先。{ ctx, out }。音がまだ使えない時は null
export const bgmOut = () => (ctx ? { ctx, out: back } : null);

export function tone(freq, start, dur, { type = 'triangle', vol = 0.5, slide = 0 } = {}) {
  if (!ctx || settings.mute) return;
  const t = ctx.currentTime + start;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq * slide), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  g.connect(master);
  o.start(t);
  o.stop(t + dur + 0.02);
}

// ざらざらした音（太鼓の皮・風・水・紙）。f は通す高さ、slide は終わりの高さの倍率
let hiss = null;
export function noise(start, dur, { vol = 0.3, f = 1200, slide = 0 } = {}) {
  if (!ctx || settings.mute) return;
  if (!hiss || hiss.sampleRate !== ctx.sampleRate) { hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = hiss.getChannelData(0); let k = 9; for (let i = 0; i < d.length; i++) { k = (Math.imul(k, 1664525) + 1013904223) >>> 0; d[i] = k / 2147483648 - 1; } }
  const t = ctx.currentTime + start, o = ctx.createBufferSource(), q = ctx.createBiquadFilter(), g = ctx.createGain();
  o.buffer = hiss; q.type = 'bandpass'; q.Q.value = 0.7; q.frequency.setValueAtTime(f, t); if (slide) q.frequency.exponentialRampToValueAtTime(f * slide, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(q); q.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
}

// 鳴らす音の表。ゲームごとに一から決める（押した・決まった・大きな得点・だめ・区切り）。前のゲームの音を写さない：
// 楽器（type）・高さ・長さ・音の並びを、ゲームの題材に合わせる（木の音・ガラスの音・紙の音 など）。
// 名前 → 鳴らす関数。値（連鎖の深さなど）は n で受ける
const SOUNDS = {}; // 中身は sounds.js
export const setSounds = (o) => Object.assign(SOUNDS, o);
export const soundNames = () => Object.keys(SOUNDS);

export function play(kind, n = 0) {
  if (!ctx || settings.mute || (ctx.state !== 'running' && !(ctx instanceof OfflineAudioContext)) || !SOUNDS[kind]) return;
  const t = performance.now();
  if (t - last < 40 && kind !== 'cut' && kind !== 'dawn') return;
  last = t;
  SOUNDS[kind](n);
}
