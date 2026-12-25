// 人のまねのボットを、夜ごとに回す（28 コアを分けて使う）。1 分以内に終わる大きさにする。
// node tools/bot.mjs [--runs 60] [--night first,rocks] [--who まっすぐな人] [--mono 記録.json] [--turns]
// 出す数：12回以内に明けた%／のばして15回以内に明けた%（切った本数の真ん中）
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { writeFileSync } from 'node:fs';
import { PLAYERS, playNight } from '../src/core/bot.js';
import { NIGHTS } from '../src/core/nights.js';
const med = (a) => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];
if (!isMainThread) {
  const { night, who, from, to } = workerData, out = [];
  for (let i = from; i < to; i++) { const use = {}, r0 = { s: null }; const r = playNight(i + 1, who, night, (b, a) => { const seg = Math.floor(b.turn / 3), u = (use[seg] ??= {}), prev = r0.s; for (const c of b.ring) if (c) { const p = prev && prev.ring.findIndex((x) => x?.id === c.id); if (!prev || p < 0) u[`むかえる:${c.g}`] = (u[`むかえる:${c.g}`] ?? 0) + 1; else if (prev.ring[p].mask !== c.mask) u[`お面:${c.mask}`] = (u[`お面:${c.mask}`] ?? 0) + 1; else if (b.ring.indexOf(c) !== p) u[`席:${c.g}`] = (u[`席:${c.g}`] ?? 0) + 1; } r0.s = a; }); out.push({ turns: r.turns, cut: r.cut, over: r.over, sums: r.log.map((l) => l.total), cutAt: r.s.ropes.map((p) => p.cut), use }); }
  parentPort.postMessage(out);
} else {
  const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; }, runs = Number(arg('--runs', 60)), nights = arg('--night', NIGHTS.map((n) => n.id).join(',')).split(','), whos = arg('--who', Object.keys(PLAYERS).join(',')).split(',');
  const jobs = []; for (const night of nights) for (const who of whos) for (let f = 0; f < runs; f += 10) jobs.push({ night, who, from: f, to: Math.min(runs, f + 10) }); jobs.sort((a, b) => (b.who === 'やり直す人') - (a.who === 'やり直す人'));
  const got = {}; let k = 0; const t0 = Date.now();
  await Promise.all(Array.from({ length: 22 }, async () => { while (k < jobs.length) { const j = jobs[k++]; const r = await new Promise((ok, ng) => { const w = new Worker(new URL(import.meta.url), { workerData: j }); w.once('message', ok); w.once('error', ng); }); (got[`${j.night}|${j.who}`] ??= []).push(...r); } }));
  const pc = (a, f) => `${Math.round((a.filter(f).length / a.length) * 100)}`.padStart(3);
  console.log(`夜 ＼ 人（12回以内 / のばして）　${whos.join('　')}`);
  for (const night of nights) console.log(`${night.padEnd(8)} ${whos.map((w) => { const a = got[`${night}|${w}`]; return `${pc(a, (r) => r.over === 'dawn' && r.turns <= 12)}/${pc(a, (r) => r.over === 'dawn')} (${med(a.map((r) => r.cut))}本 ${med(a.map((r) => r.turns))}回)`; }).join('  ')}`);
  if (process.argv.includes('--turns')) for (const night of nights) for (const w of whos) { const a = got[`${night}|${w}`]; console.log(`${night} ${w}：しめ縄ごとに切った番（真ん中／切れた%）　${NIGHTS.find((n) => n.id === night).ropes.map((p, i) => { const c = a.map((r) => r.cutAt[i]).filter(Boolean); return `${p[0]}${p[1]}=${c.length ? med(c) : '-'}/${Math.round((c.length / a.length) * 100)}`; }).join(' ')}　さわぎ ${[2, 5, 8, 11].map((i) => med(a.map((r) => r.sums[i] ?? 0).concat(0))).join('→')}`); }
  const mono = arg('--mono', null); if (mono) { const w = whos[0]; writeFileSync(mono, JSON.stringify({ game: 'どんちき岩戸', unit: '夜', segments: nights.map((night) => { const actions = {}; for (const r of got[`${night}|${w}`]) for (const u of Object.values(r.use)) for (const [a, n] of Object.entries(u)) actions[a] = (actions[a] ?? 0) + n; return { name: night, actions }; }) }, null, 1)); }
  console.log(`${((Date.now() - t0) / 1000).toFixed(1)}秒`);
}
