// 人のまねのボット（手順20）。心臓部と同じ関数で遊ぶ。
// 人は、1つ動かす → 巻物を見る → よければ残す、をくり返す。その回数（tries）と、使う物の癖で人を分ける。
import { newGame, invite, place, wear, dance, result, people, shownLine, canDance, isOver, extend, seatOf, segmentOf, nightOf, seatsOf, starts } from './game.js';
import { ASKS } from './nights.js';
import { GODS, MASKS } from './cast.js';

export function rng(seed) { let k = seed >>> 0 || 1; const f = () => { k = (Math.imul(k, 1664525) + 1013904223) >>> 0; return k / 4294967296; }; return { f, pick: (a) => a[Math.floor(f() * a.length)] }; }

// よさ：切れるしめ縄が一番、つぎに、のこりのしめ縄への近さ。sum だけ見る人は、さわぎの数だけ
export function worth(s, r, look = 'ropes') {
  if (look === 'sum') return r.total;
  let v = Math.log10(1 + r.total) * 0.15;
  for (const p of s.ropes) { if (p.cut) continue; const k = Math.min(1, ASKS[p.ask].of(r) / p.n); v += k >= 1 ? 3 : k * 0.6; }
  return v;
}
// おなじお面の人：始まりの席のほかは、どれか1つのお面を全員に。どの1つがよいかは、全部くらべる
function uniform(s, R, P) {
  const st = starts(s); let best = s, bv = -1;
  for (const X of s.masks) for (const Y of s.masks) { let t = s; for (const c of people(s)) t = wear(t, c.id, st.includes(seatOf(t, c.id)) ? Y : X); let v = canDance(t) ? worth(t, result(t), P.look) : -1; for (let k = 0; k < 3; k++) { const q = place(t, R.pick(people(t)).id, R.pick(seatsOf(nightOf(s)))); if (!canDance(q)) continue; const w = worth(q, result(q), P.look); if (w > v) { v = w; t = q; } } if (v > bv) { bv = v; best = t; } }
  return best;
}
function tinker(s, R, P) {
  if (P.uni) return uniform(s, R, P);
  let v = worth(s, result(s), P.look); const free = seatsOf(nightOf(s));
  for (let k = 0; k < P.tries; k++) {
    let t = s; const all = people(s); if (!all.length) return s; const c = R.pick(all);
    if (P.masks === false || R.f() < 0.5) t = place(s, c.id, R.pick(free)); else { t = wear(s, c.id, R.pick(s.masks)); if (R.f() < 0.25) t = wear(t, R.pick(all).id, R.pick(s.masks)); }
    if (t === s || !canDance(t)) continue;
    const w = worth(t, result(t), P.look); if (w >= v) { v = w; s = t; }
  }
  return s;
}
// むかえる：列の1人ずつを、少しだけ試して、よくなる人を選ぶ（P.greet＝1人に試す回数。0 なら先頭）
function greet(s, R, P) {
  while (s.invites > 0 && shownLine(s).length) {
    const free = seatsOf(nightOf(s)), empty = free.filter((i) => !s.ring[i]);
    let best = null, bv = -1; const list = P.only ? shownLine(s).filter((c) => c.g === P.only).concat(shownLine(s)).slice(0, 1) : shownLine(s);
    for (const c of P.greet ? list : list.slice(0, 1)) {
      for (let k = 0; k < Math.max(1, P.greet); k++) { const seat = P.inOrder ? empty[0] ?? null : empty.length ? R.pick(empty) : R.f() < 0.5 ? null : R.pick(free); let t = invite(s, c.id, seat); if (P.masks !== false) t = wear(t, c.id, R.pick(s.masks)); if (!canDance(t)) continue; const w = worth(t, result(t), P.look); if (w > bv) { bv = w; best = t; } }
    }
    s = best ?? invite(s, shownLine(s)[0].id, empty[0] ?? null);
  }
  return s;
}
export const PLAYERS = {
  まっすぐな人: { tries: 25, greet: 2, look: 'ropes' },
  全部盛りの人: { tries: 25, greet: 2, look: 'sum' },
  '1種類だけの人': { tries: 25, greet: 2, look: 'ropes', masks: false },
  おなじお面の人: { tries: 1, greet: 2, look: 'ropes', uni: true },
  押すだけの人: { tries: 0, greet: 0, inOrder: true, masks: false },
  やり直す人: { tries: 400, greet: 12, look: 'ropes' },
  手がかりだけの人: { tries: 12, greet: 1, look: 'ropes' },
  はじめての人: { tries: 10, greet: 1, look: 'sum' },
};
export function playNight(seed = 1, player = 'まっすぐな人', night = undefined, onTurn = null) {
  const P = typeof player === 'string' ? PLAYERS[player] : player, R = rng(seed * 7919 + 13);
  let s = newGame(seed, night);
  const log = [];
  while (!isOver(s)) {
    s = greet(s, R, P); if (P.tries) s = tinker(s, R, P);
    if (!canDance(s)) { const c = people(s)[0]; s = place(s, c.id, starts(s)[0]); }
    const before = s; s = dance(s); log.push({ turn: s.turn, total: s.last.total, groove: s.last.groove, peak: s.last.peak, cut: s.last.cut }); onTurn?.(before, s);
    if (s.over === 'late' && !s.extra && P.extend !== false) s = extend(s);
  }
  return { s, log, turns: s.turn, cut: segmentOf(s), over: s.over };
}
