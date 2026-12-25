import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../src/core/game.js';
import { NIGHTS } from '../src/core/nights.js';
import { playNight } from '../src/core/bot.js';
const frozen = (o) => { if (o && typeof o === 'object') { Object.freeze(o); Object.values(o).forEach(frozen); } return o; };
test('どの手も state を書き換えず、新しい state を返す', () => {
  const s = frozen(G.newGame(1)); const id = s.line[0].id;
  let t = frozen(G.invite(s, id, 3)); assert.notEqual(t, s); assert.equal(t.ring[3].id, id); assert.equal(t.invites, 0);
  t = frozen(G.place(t, id, 1)); assert.equal(t.ring[1].id, id); assert.ok(t.ring[3], '入れかわる'); t = frozen(G.place(t, id, null)); assert.equal(t.bench.length, 1);
  t = frozen(G.dance(t)); assert.equal(t.turn, 1); assert.equal(t.invites >= 1, true);
});
test('同じ種なら同じ夜（乱数は種から）', () => { assert.deepEqual(G.newGame(7), G.newGame(7)); assert.notDeepEqual(G.newGame(7).line.map((c) => c.g), G.newGame(8).line.map((c) => c.g)); assert.deepEqual(playNight(7), playNight(7)); });
test('できないことは、state をそのまま返す', () => {
  const s = G.newGame(1), id = s.line[0].id; assert.equal(G.invite(s, 9999, 1), s); assert.equal(G.wear(s, s.ring[0].id, 'ten'), s, '持っていないお面'); const t = G.invite(s, id, 5); assert.equal(G.invite(t, t.line[0].id, 6), t, '1回の番に1人');
  const r = G.newGame(1, 'rocks'); assert.equal(G.place(r, r.ring[0].id, 3), r, '岩の席'); const e = { ...s, ring: Array(12).fill(null) }; assert.equal(G.dance(e), e, 'だれもいないと踊れない');
});
test('人は、だれも消えない（入れかえ・休み場・むかえる）', () => { let s = G.newGame(3), k = 0; for (let i = 0; i < 300; i++) { const all = G.people(s); const n = all.length; k = (k * 48271 + 11) % 2147483647; const t = i % 7 === 0 ? G.dance(s) : i % 5 === 0 ? G.invite(s, s.line[k % 5].id, k % 12) : G.place(s, all[k % n].id, k % 13 === 12 ? null : k % 12); if (t.over) break; assert.equal(new Set(G.people(t).map((c) => c.id)).size, G.people(t).length); assert.ok(G.people(t).length >= n); s = t; } });
test('しめ縄：条件にとどくと切れ、ごほうびが入り、8本で夜が明ける。12回で足りなければ1度だけのばせる', () => {
  let s = G.newGame(1); s = { ...s, ropes: s.ropes.map((p, i) => (i ? p : { ...p, n: 1 })) }; const t = G.dance(s); assert.deepEqual(t.last.cut, [0]); assert.ok(t.masks.includes(s.ropes[0].gift));
  const all = { ...s, ropes: s.ropes.map((p) => ({ ...p, ask: 'sum', n: 1 })) }; assert.equal(G.dance(all).over, 'dawn'); assert.equal(G.grade(G.dance(all)), 3);
  let u = { ...s, ropes: s.ropes.map((p) => ({ ...p, ask: 'sum', n: 1e15 })) }; for (let i = 0; i < 12; i++) u = G.dance(u); assert.equal(u.over, 'late'); assert.ok(G.canExtend(u)); u = G.extend(u); for (let i = 0; i < 3; i++) u = G.dance(u); assert.equal(u.over, 'late'); assert.equal(G.canExtend(u), false);
});
test('列は、夜の終わりまで足りる', () => { for (const n of NIGHTS) { const s = G.newGame(1, n.id); assert.ok(s.line.length >= 12 + 3 + 4 + G.shownLine(s).length, n.name); } });
test('今やることは、いつも1行で出る', () => { let s = G.newGame(1); assert.equal(G.nextTask(s).at, 'line'); s = G.invite(s, s.line[0].id, 5); assert.equal(G.nextTask(s).at, 'drum'); s = G.place(s, s.ring[0].id, null); assert.equal(G.nextTask(s).at, 'start'); });
