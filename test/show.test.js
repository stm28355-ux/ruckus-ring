// ひと踊りの決まり：神さま20人とお面8つの効き目を、1つずつ「有り」と「無し」で比べる（手順16）
import test from 'node:test';
import assert from 'node:assert/strict';
import { perform, REST, SONG } from '../src/core/show.js';
import { GODS, MASKS } from '../src/core/cast.js';
const ring = (...l) => { const r = Array(12).fill(null); l.forEach(([i, g, mask = 'none'], k) => { r[i] = { id: k + 1, g, mask }; }); return r; };
const beatsOf = (r, id) => r.beats.filter((b) => b.who?.some((w) => w.id === id)).map((b) => b.t);
const run = (l, rule) => perform(ring(...l), rule, true);
test('さわぎ ＝ 音の合計 × お面の種類 × 拍', () => { const same = run([[0, 'taiko'], [1, 'fue', 'hyo'], [11, 'fue', 'hyo']]); assert.deepEqual([same.beats[1].n, same.beats[1].kinds, same.beats[1].val], [2, 1, GODS.fue.snd * 4]); const r = run([[0, 'taiko'], [1, 'fue', 'hyo'], [2, 'fue', 'sar']]); assert.deepEqual(r.beats.map((b) => [b.sum, b.kinds, b.groove, b.val]).slice(0, 2), [[GODS.taiko.snd, 1, 1, GODS.taiko.snd], [GODS.fue.snd * 2, 2, 2, GODS.fue.snd * 8]]); assert.equal(r.total, r.beats.reduce((a, b) => a + b.val, 0)); });
test('鳴ったら 2拍 休み、元気の数だけ鳴れる', () => { const r = run([[0, 'taiko', 'hyo'], [1, 'fue', 'hyo']]); assert.equal(REST, 2); assert.deepEqual(beatsOf(r, 1), [1]); for (const g of Object.keys(GODS)) { const x = run([[0, g, 'hyo'], [1, 'jizo', 'hyo'], [2, 'jizo', 'hyo'], [11, 'jizo', 'hyo']]); assert.ok(beatsOf(x, 1).length <= GODS[g].gen, g); } });
const CASES = {
  hyo: [[[0, 'taiko'], [1, 'fue', 'hyo']], 2, [2]], kit: [[[0, 'taiko'], [2, 'fue', 'kit']], 2, [2]], ten: [[[0, 'taiko'], [6, 'fue', 'ten']], 2, [2]], sar: [[[0, 'taiko'], [1, 'fue', 'sar']], 2, [1]],
  oka: [[[0, 'taiko'], [4, 'fue', 'oka']], 2, [3]], oni: [[[0, 'taiko'], [1, 'taiko', 'sar'], [2, 'taiko', 'sar'], [7, 'fue', 'oni']], 4, [2]], shi: [[[0, 'taiko'], [4, 'fue', 'shi']], 2, [4]], oki: [[[0, 'oni'], [4, 'fue', 'oki']], 2, [2]],
};
for (const [m, [l, id, t]] of Object.entries(CASES)) test(`お面 ${MASKS[m].name}：書いてある時に鳴る`, () => { assert.deepEqual(beatsOf(run(l), id).slice(0, 1), t); assert.deepEqual(beatsOf(run(l.map((x, k) => (k === id - 1 ? [x[0], x[1], 'none'] : x))), id), []); });
test('お面は8つとも試している', () => { assert.deepEqual(Object.keys(CASES).sort(), Object.keys(MASKS).sort()); });
test('ただ：神さまに鳴らされた時は、元気が減らない。お面で鳴ると減る', () => {
  const left = (g, mask) => run([[0, g, 'none'], [1, 'fue', mask]]).beats[1].who.find((w) => w.id === 2).left;
  assert.equal(left('kappa', 'none'), GODS.fue.gen); assert.equal(left('kappa', 'hyo'), GODS.fue.gen); assert.equal(left('taiko', 'hyo'), GODS.fue.gen - 1);
  assert.equal(run([[0, 'neko']]).beats[1].who[0].left, GODS.neko.gen - 1); for (const g of Object.keys(GODS)) if (/ただ/.test(GODS[g].does)) assert.ok(['wet', 'bolt', 'dash', 'wake', 'twice'].includes(GODS[g].fx), g);
});
const T = GODS.taiko.snd, F = GODS.fue.snd, S = GODS.shishi.snd;
const val = (l, rule) => run(l, rule);
const FX = {
  kappa: () => assert.deepEqual(beatsOf(val([[0, 'kappa'], [1, 'fue'], [11, 'fue']]), 2), [2]), kami: () => assert.deepEqual(beatsOf(val([[0, 'kami'], [6, 'fue']]), 2), [2]), ino: () => assert.deepEqual(beatsOf(val([[0, 'ino'], [4, 'fue'], [9, 'fue']]), 2), [2]),
  daru: () => { const r = val([[0, 'daru', 'shi'], [6, 'jizo', 'shi']]); assert.deepEqual(r.beats.filter((b) => b.who?.some((w) => w.id === 1)).map((b) => b.who.find((w) => w.id === 1).v).slice(0, 4), [2, 4, 8, 16]); },
  mai: () => assert.ok(beatsOf(val([[0, 'mai', 'hyo'], [1, 'taiko', 'shi']]), 2).length > GODS.taiko.gen), usa: () => { const r = val([[0, 'usa'], [7, 'fue', 'hyo'], [6, 'fue', 'none']]); assert.deepEqual(r.beats[0].leaps, [0]); assert.ok(r.groove >= 1); },
  yama: () => assert.equal(val([[0, 'taiko'], [1, 'yama', 'hyo']]).beats[1].sum, T), tanu: () => assert.equal(val([[11, 'taiko'], [0, 'tanu']]).beats[0].sum, T), shishi: () => assert.equal(val([[0, 'shishi'], [1, 'fue', 'sar']]).beats[0].sum, S * 2 + F),
  fuku: () => assert.equal(val([[0, 'fuku'], [1, 'taiko', 'hyo']]).beats[1].val, T * 1 * 2 * 2), kaze: () => { const r = val([[0, 'kaze', 'hyo'], [1, 'taiko', 'ten'], [2, 'taiko', 'none']]); assert.ok(r.beats[0].gust); assert.deepEqual(r.beats[1].act, [1], 'ひょっとこが 1つ先へ うつって鳴る'); },
  neko: () => assert.deepEqual(beatsOf(val([[0, 'neko']]), 1), [1, 2]), binbo: () => assert.equal(val([[0, 'binbo'], [1, 'taiko', 'hyo']]).beats[1].groove, 5), yuki: () => { const l = (g) => [[0, 'taiko', 'hyo'], [1, g, 'hyo'], [2, 'jizo', 'hyo']]; assert.ok(beatsOf(val(l('yuki')), 1).length > beatsOf(val(l('fue')), 1).length); },
  tori: () => { const r = val([[0, 'tori'], [4, 'fue'], [7, 'fue']]); assert.deepEqual(r.beats[1].act, [4, 7]); }, ryu: () => assert.equal(val([[0, 'binbo'], [1, 'ryu', 'hyo']]).beats[1].sum, 10),
};
for (const [g, f] of Object.entries(FX)) test(`神さま ${GODS[g].name}：書いてあるとおりに働く`, f);
test('働きのある神さまは、全員試している', () => { assert.deepEqual(Object.keys(GODS).filter((g) => GODS[g].fx).sort(), Object.keys(FX).sort()); });
test('夜の決まり：岩・始まりの席・休み・元気・曲の長さ', () => { const l = [[0, 'taiko', 'hyo'], [6, 'fue', 'hyo'], [1, 'mai', 'hyo'], [11, 'mai', 'hyo']]; assert.deepEqual(val(l, { starts: [0, 6] }).beats[0].act, [0, 6]); assert.ok(beatsOf(val(l, { rest: 3 }), 1).length <= beatsOf(val(l), 1).length); assert.ok(val(Array.from({ length: 12 }, (_, i) => [i, 'mai', 'hyo']), { song: 20 }).beats.length <= 20); });
test('どんな並びでも、曲の長さで止まり、数がこわれない', () => { let k = 5; const r = (n) => { k = (k * 48271) % 2147483647; return k % n; }; const g = Object.keys(GODS), m = Object.keys(MASKS); for (let i = 0; i < 3000; i++) { const x = perform(Array.from({ length: 12 }, (_, j) => (r(6) ? { id: j, g: g[r(20)], mask: m[r(8)] } : null)), {}); assert.ok(Number.isSafeInteger(x.total) && x.groove <= SONG * 13, `${x.total}`); } });
