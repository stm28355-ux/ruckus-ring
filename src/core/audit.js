// 見せる物の総点検（手順22）。問題の一覧を返す（空ならよい）。test/audit.test.js が見張る。
import { GODS, MASKS, SEATS } from './cast.js';
import { NIGHTS, ASKS, GIFTS } from './nights.js';
import { perform } from './show.js';
export function auditShown() {
  const out = [], same = (o, what) => { const n = new Set(); for (const [k, x] of Object.entries(o)) { if (!x.name) out.push(`${what} ${k}：名前がない`); if (n.has(x.name)) out.push(`${what} ${x.name}：同じ名前が2つ`); n.add(x.name); } };
  same(GODS, '神さま'); same(MASKS, 'お面'); same(ASKS, '注文'); same(Object.fromEntries(NIGHTS.map((x) => [x.id, x])), '夜');
  for (const [k, g] of Object.entries(GODS)) { if (!g.does || g.does.length > 34) out.push(`${k}：説明がない・長い`); if (/左|右/.test(g.does)) out.push(`${k}：左右の言い方（輪の上と下で逆に見える）`); }
  for (const [k, m] of Object.entries(MASKS)) if (!m.when || m.when.length > 34 || /左|右/.test(m.when)) out.push(`${k}：説明`);
  // 同じ働きの神さまが2人いない（1人で鳴らした時・まわりを囲んだ時の結果で比べる）
  const sig = (g) => JSON.stringify([[0, g], [0, 'taiko'], [1, g]].map(([seat], k) => { const r = Array(SEATS).fill(null); r[seat] = { id: 1, g, mask: 'hyo' }; if (k) { r[(seat + 1) % 12] = { id: 2, g: 'fue', mask: 'hyo' }; r[(seat + 11) % 12] = { id: 3, g: 'jizo', mask: 'sar' }; r[(seat + 6) % 12] = { id: 4, g: 'taiko', mask: 'ten' }; } const x = perform(r, {}); return [x.total, x.groove, x.most]; }));
  const by = {}; for (const g of Object.keys(GODS)) { const k = sig(g) + GODS[g].fx; if (by[k]) out.push(`${GODS[g].name} と ${GODS[by[k]].name}：働きが同じ`); by[k] = g; }
  for (const n of NIGHTS) {
    if (n.ropes.length !== 8) out.push(`${n.name}：しめ縄が8本でない`);
    const gifts = n.ropes.map((p) => p[2]).filter(Boolean), all = [...n.masks, ...gifts.filter((g) => MASKS[g])];
    if (new Set(all).size !== all.length) out.push(`${n.name}：もう持っているお面を もらう`);
    for (const g of gifts) if (!MASKS[g] && !GIFTS[g]) out.push(`${n.name}：ない ごほうび ${g}`);
    const key = n.ropes.map((p) => p[0] + p[1]); if (new Set(key).size !== 8) out.push(`${n.name}：同じ注文が2つ`);
    const last = {}; for (const [a, x] of n.ropes) { if (last[a] >= x) out.push(`${n.name}：${ASKS[a].name} の注文が、後ろのほうが小さい`); last[a] = x; }
    if (n.ropes[7][0] !== 'sum' || n.ropes[7][2]) out.push(`${n.name}：さいごは さわぎ で、ごほうびなし`);
    const rk = n.rule.rocks ?? []; for (const i of n.rule.starts ?? [0]) if (rk.includes(i)) out.push(`${n.name}：始まりの席が岩`);
    for (const g of [...n.pool, ...n.start]) if (!GODS[g]) out.push(`${n.name}：いない神さま ${g}`);
    const own = new Set([...n.masks, ...n.ropes.map((r) => r[2]).filter((x) => MASKS[x])]).size; for (const [a, x] of n.ropes) if (a === 'kind' && x > own - 1) out.push(`${n.name}：お面が足りない注文`);
    const song = n.rule.song ?? 64; for (const [a, x] of n.ropes) { if (a === 'len' && x > song) out.push(`${n.name}：曲より長い注文`); if ((a === 'peak' || a === 'cast' || a === 'last') && x > SEATS - rk.length) out.push(`${n.name}：席より多い人数`); }
    if (n.name.length > 9 || n.note.length > 24) out.push(`${n.name}：名前か説明が長い`);
  }
  return out;
}
