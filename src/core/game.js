// 一夜の進み方。純粋な関数：state を書き換えず、新しい state を返す。乱数は種から（rng.js）。
// 1回の番：列から1人むかえる → ならべる・お面をかえる（何度でも） → 踊る（しめ縄が切れる・ごほうび）
import { rand } from './rng.js';
import { SEATS, GODS, MASKS } from './cast.js';
import { NIGHTS, ASKS, TURNS, EXTRA, SHOWN, GOLD } from './nights.js';
import { perform } from './show.js';

export const SAVE_VERSION = 1;
export const nightOf = (s) => NIGHTS.find((n) => n.id === s.night);

export function newGame(seed = 1, night = NIGHTS[0].id) {
  const N = NIGHTS.find((n) => n.id === night);
  let r = seed >>> 0; const next = () => { const [v, k] = rand(r); r = k; return v; };
  // 列：同じ神さまが続きすぎないように、山を混ぜて配る（同じ夜でも、種ごとに順がちがう）
  const line = [];
  while (line.length < 24) { const deck = N.pool.slice(); for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; } if (line.length && deck[0] === line[line.length - 1]) deck.push(deck.shift()); line.push(...deck); }
  const ring = Array(SEATS).fill(null); let id = 1;
  const free = seatsOf(N); N.start.forEach((g, i) => { ring[free[i]] = { id: id++, g, mask: N.masks[0] }; });
  return { v: SAVE_VERSION, seed, night, turn: 0, turns: TURNS, extra: false, ring, bench: [], line: line.map((g) => ({ id: id++, g })), invites: 1, masks: N.masks.slice(), plus: 0,
    ropes: N.ropes.map(([ask, n, gift]) => ({ ask, n, gift, cut: 0 })), best: { total: 0, groove: 0, peak: 0 }, last: null, over: null };
}
export const seatsOf = (N) => [...Array(SEATS).keys()].filter((i) => !(N.rule.rocks ?? []).includes(i));
export const isRock = (s, i) => (nightOf(s).rule.rocks ?? []).includes(i);
export const shownLine = (s) => s.line.slice(0, SHOWN);
export const people = (s) => [...s.ring.filter(Boolean), ...s.bench];
export const find = (s, id) => people(s).find((c) => c.id === id) ?? null;
export const seatOf = (s, id) => s.ring.findIndex((c) => c?.id === id);
export const isOver = (s) => !!s.over;
export const left = (s) => s.turns - s.turn;
export const result = (s, trace = false) => perform(s.plus ? s.ring.map((c) => c && { ...c, plus: s.plus }) : s.ring, nightOf(s).rule, trace);
export const met = (rope, r) => ASKS[rope.ask].of(r) >= rope.n;

export const canInvite = (s, id) => !s.over && s.invites > 0 && shownLine(s).some((c) => c.id === id);
// 列からむかえる。seat があればそこへ（だれかいれば、その神さまは休み場へ）
export function invite(s, id, seat = null) {
  if (!canInvite(s, id)) return s;
  const c = shownLine(s).find((x) => x.id === id), t = { ...s, line: s.line.filter((x) => x.id !== id), invites: s.invites - 1, bench: [...s.bench, { ...c, mask: s.masks[0] }] };
  return seat === null ? t : place(t, id, seat);
}
// 席をかえる。seat が null なら休み場へ。だれかがいれば入れかわる
export function place(s, id, seat) {
  if (s.over || (seat !== null && (seat < 0 || seat >= SEATS || isRock(s, seat)))) return s;
  const from = seatOf(s, id), c = find(s, id); if (!c || from === seat) return s;
  const ring = s.ring.slice(); let bench = s.bench.filter((x) => x.id !== id);
  if (seat === null) { if (from < 0) return s; ring[from] = null; bench = [...bench, c]; return { ...s, ring, bench }; }
  const q = ring[seat]; ring[seat] = c;
  if (from >= 0) ring[from] = q; else if (q) bench = [...bench, q];
  return { ...s, ring, bench };
}
export function wear(s, id, mask) {
  if (s.over || !s.masks.includes(mask) || !find(s, id) || find(s, id).mask === mask) return s;
  const f = (c) => (c?.id === id ? { ...c, mask } : c);
  return { ...s, ring: s.ring.map(f), bench: s.bench.map(f) };
}
export const starts = (s) => nightOf(s).rule.starts ?? [0];
export const canDance = (s) => !s.over && starts(s).some((i) => s.ring[i]);
// 踊る：しめ縄を切って、ごほうびをもらい、つぎの番へ
export function dance(s) {
  if (!canDance(s)) return s;
  const r = result(s), cut = []; let masks = s.masks, plus = s.plus, invites = 1;
  const ropes = s.ropes.map((p, i) => { if (p.cut || !met(p, r)) return p; cut.push(i); if (MASKS[p.gift] && !masks.includes(p.gift)) masks = [...masks, p.gift]; if (p.gift === 'feast') plus++; if (p.gift === 'guest') invites++; return { ...p, cut: s.turn + 1 }; });
  const turn = s.turn + 1, all = ropes.every((p) => p.cut);
  const best = { total: Math.max(s.best.total, r.total), groove: Math.max(s.best.groove, r.groove), peak: Math.max(s.best.peak, r.peak) };
  const { beats, ...sum } = r;
  return { ...s, ropes, masks, plus, invites, turn, best, last: { ...sum, cut }, over: all ? 'dawn' : turn >= s.turns ? 'late' : null };
}
// 夜をのばす（1回だけ）
export const canExtend = (s) => s.over === 'late' && !s.extra;
export const extend = (s) => (canExtend(s) ? { ...s, over: null, extra: true, turns: s.turns + EXTRA } : s);
// 日の出のでき（3＝金、2＝朱、1＝くもり）
export const grade = (s) => (s.over !== 'dawn' ? 0 : s.extra ? 1 : s.turn <= GOLD ? 3 : 2);

// 記録の区切り（切ったしめ縄の数）
export const SEGMENT = 'しめ縄';
export const segmentOf = (s) => s.ropes.filter((p) => p.cut).length;

// 今やること：1行と、指す物
export function nextTask(s) {
  const n = s.ropes.filter((p) => !p.cut).length;
  if (s.over === 'dawn') return { text: 'お日さまが 起きた！', left: 0, at: 'sun' };
  if (s.over) return { text: `しめ縄が あと ${n}本`, left: n, at: 'door' };
  if (!canDance(s) && s.ring.some(Boolean)) return { text: '赤い席に、だれかを立たせよう', left: n, at: 'start' };
  if (s.invites > 0 && s.ring.filter(Boolean).length < SEATS) return { text: '鳥居の列から、神さまを1人 輪へ', left: n, at: 'line' };
  if (!canDance(s)) return { text: '赤い席に、だれかを立たせよう', left: n, at: 'start' };
  return { text: '太鼓を打って、踊りをはじめる', left: n, at: 'drum' };
}
export { GODS, MASKS, SEATS };
