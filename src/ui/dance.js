// ひと踊りの再生：心臓部の記録（trace）を1拍ずつ進め、今の数・切れたしめ縄・席の入れかわりを持つ。描く所と音は、呼ぶ側。
import { result, dance as apply } from '../core/game.js';
import { ASKS } from '../core/nights.js';
import { SEATS, GODS } from '../core/cast.js';
const at = (i) => ((i % SEATS) + SEATS) % SEATS;
export const beatMs = (i) => Math.max(95, 360 * 0.94 ** i);
export function makeDance(s, { onBeat = () => {}, onCut = () => {}, onEnd = () => {} } = {}) {
  const r = result(s, true), after = apply(s), ring = s.ring.map((c) => c?.id ?? null), mask = {}, energy = {}, n = {};
  for (const b of r.beats) for (const w of b.who ?? []) energy[w.id] ??= w.left + (w.free ? 0 : 1); // 始めの元気（とちゅうで増えた分は、鳴った時に直る）
  for (const c of s.ring) if (c) { mask[c.id] = c.mask; n[c.id] = 0; }
  const run = { total: 0, groove: 0, peak: 0, kinds: 0, best: 0, cast: 0, most: 0, silences: 0, last: 0 }, cut = new Set(); let quiet = 0;
  const D = { r, after, ring, mask, energy, run, cut, i: -1, t: 0, wait: 620, rate: 1, beat: null, since: 0, state: 'ready', shown: 0,
    step(dt) {
      if (D.state === 'done') return;
      const d = dt * D.rate; D.t += d; D.since += d; D.wait -= d; D.shown += (run.total - D.shown) * Math.min(1, d / 70);
      let guard = 0;
      while (D.wait <= 0 && guard++ < 40) {
        if (D.state === 'ready') D.state = 'dance';
        if (D.i + 1 < r.beats.length) { D.i++; D.wait += beatMs(D.i); D.since = 0; one(r.beats[D.i]); }
        else if (D.state === 'dance') { D.state = 'tail'; D.beat = null; D.wait += 260; run.last = r.last; Object.assign(run, { total: r.total }); check(true); }
        else { D.state = 'done'; onEnd(after, D); return; }
      }
    } };
  function check(end = false) { s.ropes.forEach((p, i) => { if (p.cut || cut.has(i) || (p.ask === 'last' && !end)) return; if (ASKS[p.ask].of(run) >= p.n) { cut.add(i); if (D.state !== 'done') D.wait += D.rate > 1 ? 120 : 420; onCut(i, p, D); } }); }
  function one(b) {
    D.beat = b; if (!b.act.length) { quiet++; onBeat(b, D); return; }
    run.silences += quiet; quiet = 0; run.total += b.val; run.groove = b.groove; run.peak = Math.max(run.peak, b.n); run.kinds = Math.max(run.kinds, b.kinds ?? 0); run.best = Math.max(run.best, b.val);
    for (const w of b.who) { n[w.id]++; energy[w.id] = w.left; } const c = Object.values(n); run.cast = c.filter((x) => x).length; run.most = Math.max(...c);
    const before = ring.slice(); onBeat(b, D, before);
    for (const w of b.who) if (w.as && GODS[w.as].fx === 'cheer') for (const j of [w.seat - 1, w.seat + 1]) { const id = ring[at(j)]; if (id) energy[id] = (energy[id] ?? GODS[s.ring.find((x) => x?.id === id).g].gen) + 1; }
    if (b.gust) { const on = ring.filter((x) => x !== null), m = on.map((id) => mask[id]); on.forEach((id, k) => { mask[id] = m[(k - 1 + m.length) % m.length]; }); }
    for (const i of b.leaps) { const j = at(i + 6); [ring[i], ring[j]] = [ring[j], ring[i]]; }
    check();
  }
  return D;
}
