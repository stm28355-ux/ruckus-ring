// ひと踊り（本番）の決まり。純粋な関数：輪の並びから、1拍ごとに誰が鳴るかと、さわぎを全部計算する。
// ring：長さ12。空きは null、神さまは { id, g, mask }。画面・巻物・ボット・テストが同じ計算を使う。
import { GODS, SEATS, CHEER } from './cast.js';

export const REST = 2;       // 鳴ったら休む拍
export const SONG = 64;      // 1曲の長さ（拍）
const at = (i) => ((i % SEATS) + SEATS) % SEATS;

// rule：夜の決まり { gen: 元気の足し引き, starts: 始まりの席, song, rest, mute:[席] }
export function perform(ring, rule = {}, trace = false) {
  const song = rule.song ?? SONG, restBase = rule.rest ?? REST, starts = rule.starts ?? [0];
  const seat = ring.slice(); // 席 → 神さま（うさぎで入れかわる）
  const st = new Map();
  for (const c of ring) if (c) st.set(c.id, { e: Math.max(1, GODS[c.g].gen + (rule.gen ?? 0) + (c.plus ?? 0)), last: -99, rest: restBase, force: null, snd: GODS[c.g].snd, mask: c.mask, n: 0 });
  const beats = [];
  let prev = [], prevSum = 0, total = 0, groove = 0, luck = false, tired = false, quiet = 0, best = 0, peak = 0, silences = 0, lastN = 0, most = 0;
  const heard = (i) => prev.includes(at(i));
  for (let t = 1; t <= song; t++) {
    const act = [], by = trace ? [] : null;
    const can = (c) => { const s = st.get(c.id); return s.e > 0 && t - s.last > s.rest; };
    const push = (i, why) => { act.push(i); by?.push(why); };
    for (let i = 0; i < SEATS; i++) {
      const c = seat[i]; if (!c) continue;
      const s = st.get(c.id); if (!can(c)) continue;
      if (t === 1) { if (starts.includes(i)) push(i, null); continue; }
      if (s.force !== null) { push(i, s.force); continue; }
      switch (s.mask) {
        case 'hyo': if (heard(i - 1)) push(i, at(i - 1)); else if (heard(i + 1)) push(i, at(i + 1)); break;
        case 'kit': if (heard(i - 2)) push(i, at(i - 2)); else if (heard(i + 2)) push(i, at(i + 2)); break;
        case 'ten': if (heard(i + 6)) push(i, at(i + 6)); break;
        case 'oka': if (!prev.length) push(i, null); break;
        case 'oni': if (prev.length >= 2) push(i, prev[0]); break;
        case 'shi': if (t % 4 === 0) push(i, null); break;
        case 'oki': if (tired) push(i, null); break;
      }
    }
    // さる：左どなりと同じ拍。つられて何人でもつづく
    for (let more = act.length > 0; more;) { more = false; for (let i = 0; i < SEATS; i++) { const c = seat[i]; if (c && st.get(c.id).mask === 'sar' && !act.includes(i) && act.includes(at(i - 1)) && can(c)) { push(i, at(i - 1)); more = true; } } }
    const calls = new Set(); for (const [id, s] of st) { if (s.force !== null) calls.add(id); s.force = null; }
    if (!act.length) {
      silences++; quiet++;
      if (trace) { const rest = {}; for (const [id, s] of st) { const l = s.last + s.rest - t + 1; if (l > 0) rest[id] = l; } beats.push({ t, act: [], rest, sum: 0, n: 0, groove, val: 0 }); }
      let alive = false; for (const c of seat) if (c) { const s = st.get(c.id); if (s.e > 0 && (s.mask === 'oka' || s.mask === 'shi')) alive = true; }
      if (!alive || quiet > 5) { silences -= quiet; break; }
      prev = []; prevSum = 0; tired = false; continue;
    }
    quiet = 0; groove++;
    // 音を出す
    let sum = 0, boost = 0, nextLuck = false; tired = false; const leaps = [], who = [];
    let gust = false, wake = false;
    const order = act.slice().sort((a, b) => a - b);
    for (const i of order) {
      const c = seat[i], s = st.get(c.id);
      // たぬき：左どなりに化ける（左も たぬき なら、その左）
      let kind = c.g, src = s;
      if (kind === 'tanu') { let j = i; for (let k = 0; k < SEATS && kind === 'tanu'; k++) { j = at(j - 1); if (!seat[j]) { kind = null; break; } kind = seat[j].g; src = st.get(seat[j].id); } if (kind === 'tanu') kind = null; }
      const fx = kind && GODS[kind].fx;
      let v = kind ? src.snd : 0;
      if (fx === 'echo') v = prevSum; if (fx === 'pack') v = src.snd * act.length; if (fx === 'rise') v = groove * 2;
      const free = calls.has(c.id); // 神さまに鳴らされた時は、元気が減らない
      sum += v; if (!free) s.e--; s.last = t; s.n++; s.rest = s.awake ? 0 : restBase; if (s.e === 0 && !free) tired = true;
      if (trace) who.push({ seat: i, id: c.id, g: c.g, mask: s.mask, as: kind, v, left: s.e, free, by: by[act.indexOf(i)] });
      const force = (j) => { const q = seat[at(j)]; if (q) st.get(q.id).force = i; };
      if (fx === 'wet') { force(i - 1); force(i + 1); }
      else if (fx === 'bolt') force(i + 6);
      else if (fx === 'dash') { for (let k = 1; k < SEATS; k++) if (seat[at(i + k)]) { force(i + k); if (trace) who[who.length - 1].to = at(i + k); break; } }
      else if (fx === 'grow') src === s ? (s.snd = Math.min(512, s.snd * 2)) : (s.snd = 0);
      else if (fx === 'cheer') { if (s.n <= CHEER) { for (const j of [i - 1, i + 1]) { const q = seat[at(j)]; if (q) st.get(q.id).e++; } if (trace) who[who.length - 1].gave = 1; } }
      else if (fx === 'leap') leaps.push(i);
      else if (fx === 'luck') nextLuck = true;
      else if (fx === 'gust') gust = !gust;
      else if (fx === 'twice') { if (s.n % 2 === 1 && s.e > 0) { s.force = i; s.rest = 0; } }
      else if (fx === 'beat') boost += 3;
      else if (fx === 'fresh') { for (const j of [i - 1, i + 1]) { const q = seat[at(j)]; if (q) { const z = st.get(q.id); z.rest = 0; z.awake = true; } } }
      else if (fx === 'wake') wake = true;
    }
    if (wake) for (let i = 0; i < SEATS; i++) { const c = seat[i]; if (c && st.get(c.id).n === 0) st.get(c.id).force = order[0]; }
    const kinds = new Set(order.map((i) => st.get(seat[i].id).mask)).size; // 同じ拍に そろった お面の種類
    const val = sum * kinds * groove * (luck ? 2 : 1); most = Math.max(most, kinds);
    total += val; lastN = act.length; best = Math.max(best, val); peak = Math.max(peak, act.length);
    const rest = {}; if (trace) for (const [id, s] of st) { const l = s.last + s.rest - t + 1; if (l > 0 && s.last < t) rest[id] = l; } // 休みの のこり（絵のため）
    if (trace) beats.push({ t, act: order, rest, who, sum, n: act.length, kinds, groove, luck, val, leaps: leaps.slice(), gust });
    groove += boost; luck = nextLuck;
    prev = order; prevSum = sum;
    if (gust) { // お面が右どなりの神さまへ飛ぶ
      const on = []; for (let i = 0; i < SEATS; i++) if (seat[i]) on.push(st.get(seat[i].id));
      const m = on.map((s) => s.mask); on.forEach((s, k) => { s.mask = m[(k - 1 + m.length) % m.length]; });
    }
    for (const i of leaps) { const j = at(i + 6); [seat[i], seat[j]] = [seat[j], seat[i]]; }
  }
  const ns = [...st.values()].map((s) => s.n);
  return { total, groove, peak, kinds: most, best, cast: ns.filter((n) => n > 0).length, most: Math.max(0, ...ns), silences: Math.max(0, silences), last: lastN, beats };
}
