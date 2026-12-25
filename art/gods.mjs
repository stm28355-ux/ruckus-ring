// 神さま20人。1人ずつ、輪郭・色・小物・髪がちがう。
import { Doll, R, INK, Pix, ramp, uni, sub, and, hex } from './rig.mjs';

export const GODS_ART = {
  // たいこ坊：まるい腹に大きな太鼓、ねじりはちまき、ばち
  taiko(q) {
    const d = new Doll(q, { hr: [14, 12] }), p = d.p;
    d.legs(R.skin, { w: 3.4, gap: 6, foot: R.white }).body(R.navy, { top: 7, bot: 11 });
    d.head(R.skin);
    // 髪：つんつんの短い髪
    const hx = d.hx, hy = d.hy;
    d.hair(uni(sub(p.sup(hx, hy - 2, 14.6, 12.6, 2.3), p.ell(hx, hy + 6, 13.4, 11.5)), p.poly([[hx - 3, hy - 13], [hx + 1, hy - 20], [hx + 4, hy - 13]]), p.poly([[hx - 9, hy - 11], [hx - 7, hy - 18], [hx - 1, hy - 13]])), R.black);
    // はちまき
    const band = and(p.rect(0, hy - 7, 64, hy - 3), d.face); p.solid(uni(band, p.rect(hx - 14, hy - 7, hx + 14, hy - 3)), R.white, { r: 3, line: R.red[1] });
    for (let i = -12; i < 13; i += 5) p.line(hx + i, hy - 4, hx + i + 2, hy - 7, R.red[2]);
    d.eyes({ c: '#8a4a1e' }).mouth();
    // 太鼓（正面の皮と鋲）
    const ty = q.sit ? 53 : 48 + q.dy; p.solid(p.ell(32, ty, 12, 9), R.red, { r: 4 }); p.solid(p.ell(32, ty, 9.6, 7), R.cream, { r: 12, cut: [0.1, 0.3, 0.9] });
    for (let k = 0; k < 14; k++) { const a = (k / 14) * 6.283; p.set(31.5 + Math.cos(a) * 10.7, ty - 0.5 + Math.sin(a) * 8, R.gold[3]); }
    p.dots(28, Math.round(ty) - 4, ['..rrr..', '.r...r.', 'r..r..r', 'r.rrr.r', 'r..r..r', '.r...r.', '..rrr..'], { r: R.red[2] });
    d.arms(R.navy, R.skin, { long: 0.45 });
    for (const s of ['L', 'R']) { const [x, y] = d.hand(s), k = s === 'L' ? -1 : 1; const up = q.name === 'act'; const tx = up ? x + k * 2 : x - k * 5, tz = up ? y - 10 : y - 8; p.solid(p.cap(x, y, tx, tz, 1.5, 1.5), R.straw); p.solid(p.ell(tx, tz, 2.4), R.straw); }
    return d.done();
  },
  // かっぱ：頭の皿、くちばし、甲羅
  kappa(q) {
    const d = new Doll(q, { hr: [13.5, 12] }), p = d.p, hx = d.hx, hy = d.hy;
    p.solid(p.ell(32, 46 + q.dy + (q.sit ? 5 : 0), 14, 11), R.brown, { r: 6 }); for (const [x, y] of [[-12, 0], [12, 0], [-10, 6], [10, 6], [-10, -6], [10, -6]]) p.set(32 + x, 46 + q.dy + y + (q.sit ? 5 : 0), R.brown[4]);
    d.legs(R.green, { w: 3, gap: 5, foot: R.leaf }).body(R.green, { top: 6, bot: 8 });
    p.solid(p.ell(32, 48 + q.dy + (q.sit ? 5 : 0), 6.5, 7), R.cream, { r: 6, line: R.green[1] });
    d.arms(R.green, R.green, { w: 2.6, wide: 2.6, hand: 3 });
    d.head(R.green, { ears: false });
    // 髪のふさ
    const tufts = []; for (let k = 0; k < 9; k++) { const x = hx - 12 + k * 3, e = Math.abs(k - 4), y = hy - 9 + e * 0.5; tufts.push(p.poly([[x - 3, y - 2], [x + 3, y - 2], [x + (k - 4) * 0.9, y + 6 + (k % 2) * 2 + e * 0.6]])); }
    d.hair(uni(...tufts, p.ell(hx, hy - 9, 13, 4)), R.black, { r: 4 });
    p.solid(p.ell(hx, hy - 9.5, 9.5, 4.2), R.white, { r: 3 }); p.solid(p.ell(hx, hy - 10, 7, 2.6), R.blue, { r: 3, line: false }); p.line(hx - 4, hy - 11, hx - 1, hy - 11, '#ffffff');
    d.eyes({ c: '#1b5e3a', blush: '#f7a35c', y: 1 });
    // くちばし
    const by = hy + 7; if (q.mouth === 'open') { p.solid(p.ell(hx, by + 1.5, 5.5, 4), R.gold, { r: 4 }); p.solid(p.ell(hx, by + 2, 3, 2), R.red, { r: 3, line: false }); } else p.solid(p.ell(hx, by, 5.5, 2.8), R.gold, { r: 3 }), p.line(hx - 4, by, hx + 3, by, R.gold[0]);
    return d.done();
  },
  // かみなり：もじゃもじゃの雲の髪、小さな角、背中の太鼓の輪、とらの皮
  kami(q) {
    const d = new Doll(q), p = d.p, hx = d.hx, hy = d.hy;
    const cy = hy + 2; for (let k = 0; k < 7; k++) { const a = Math.PI * (0.92 + (k / 6) * 1.16), x = 32 + Math.cos(a) * 25, y = cy + Math.sin(a) * 18.5; if (k < 6) { const b = Math.PI * (0.92 + ((k + 1) / 6) * 1.16); p.line(x, y, 32 + Math.cos(b) * 26, cy + Math.sin(b) * 18.5, R.gold[1]); } }
    for (let k = 0; k < 7; k++) { const a = Math.PI * (0.92 + (k / 6) * 1.16), x = 32 + Math.cos(a) * 25, y = cy + Math.sin(a) * 18.5; p.solid(p.ell(x, y, 4.6), R.red, { r: 3 }); p.solid(p.ell(x, y, 3), R.cream, { r: 6, line: false }); p.set(x - 0.5, y - 0.5, R.purple[1]); }
    d.legs(R.skin, { w: 3.2, gap: 5 }).body(R.skin, { top: 6.5, bot: 8 });
    const pan = and(d.torso, p.rect(0, (q.sit ? 53 : 47) + q.dy * (q.sit ? 0 : 1), 64, 64)); p.solid(pan, R.gold, { r: 6 }); for (const [x, y] of [[25, 50], [30, 52], [36, 50], [39, 53], [33, 55], [26, 54]]) { const Y = y + (q.sit ? 5 : q.dy); if (p.get(x, Y) >= 0) { p.set(x, Y, INK).set(x + 1, Y, INK).set(x + 1, Y + 1, INK); } }
    d.arms(null, R.skin, { hand: 3 }); for (const s of ['L', 'R']) { const [x, y] = d.hand(s); p.solid(p.cap(32 + (s === 'L' ? -7 : 7), 40 + q.hy * 0.8, x, y, 2.6, 2.4), R.skin); p.solid(p.ell(x, y, 3), R.skin); }
    d.head(R.skin);
    const curls = []; for (let k = 0; k < 9; k++) { const a = Math.PI * (0.94 + (k / 8) * 1.12); curls.push([hx + Math.cos(a) * 13, hy - 3 + Math.sin(a) * 11, 5.4]); } for (const [x, y, r] of [...curls, [hx - 6, hy - 7, 5.5], [hx + 6, hy - 7, 5.5], [hx, hy - 9, 6]]) p.solid(p.ell(x, y, r), R.purple, { r: 5, line: R.purple[1] });
    for (const s of [-1, 1]) p.solid(p.poly([[hx + s * 7 - 3, hy - 12], [hx + s * 7 + 3, hy - 12], [hx + s * 9, hy - 21]]), R.cream, { r: 4 });
    d.eyes({ c: '#5b2f9a' }); if (q.eyes === 'open') { p.line(hx - 10, hy - 3, hx - 5, hy - 2, INK); p.line(hx + 9, hy - 3, hx + 4, hy - 2, INK); } d.mouth({ kind: q.mouth === 'smile' ? 'fang' : null });
    return d.done();
  },
  // いのしし：横を向いた大きな体、きば、たてがみ
  ino(q) {
    const p = new Pix(64, 64), dy = q.dy + (q.sit ? 3 : 0), run = q.name === 'act', st = q.name === 'step';
    const legs = q.sit ? [[16, 60], [24, 61], [40, 61], [47, 60]] : run ? [[9, 54], [20, 57], [44, 58], [55, 53]] : st ? [[15, 60], [25, 59], [39, 60], [48, 58]] : [[17, 60], [24, 60], [40, 60], [47, 60]];
    const top = [[18, 48], [24, 49], [39, 49], [45, 48]]; legs.forEach(([x, y], i) => { p.solid(p.cap(top[i][0], top[i][1] + dy, x, y - 1, 3.6, 2.8), i % 3 ? R.brown : R.brown); p.solid(p.ell(x, y, 3.2, 2), R.black, { r: 2 }); });
    p.solid(p.tube([[9, 36 + dy], [5, 33 + dy + q.sway], [7, 28 + dy]], 1.6, 1.2), R.brown); p.solid(p.ell(7, 28 + dy, 2.4), R.black);
    p.solid(p.blob([[8, 40 + dy], [12, 29 + dy], [26, 25 + dy], [42, 27 + dy], [52, 36 + dy], [50, 48 + dy], [36, 53 + dy], [18, 52 + dy], [9, 47 + dy]]), R.brown, { r: 12 });
    for (const [x, y] of [[16, 34], [24, 31], [21, 40], [30, 37]]) p.solid(p.cap(x, y + dy, x + 6, y + dy + 1, 1, 1), R.straw, { line: false, flat: 2 });
    // 頭
    const hx = 43, hy = 36 + dy + q.hy * 0.4; const mane = []; for (let k = 0; k < 7; k++) mane.push(p.poly([[14 + k * 4.4, 30 + dy - (k > 1 ? 3 : 0)], [20 + k * 4.4, 30 + dy - (k > 1 ? 4 : 0)], [13 + k * 4.4, 20 + dy - (k > 2 ? 3 : 0) + (k % 2) * 2]])); p.solid(uni(...mane), R.black, { r: 4 });
    p.solid(p.ell(hx, hy, 14, 13), R.brown, { r: 11 });
    for (const s of [-1, 1]) { p.solid(p.poly([[hx + s * 6 - 4, hy - 9], [hx + s * 6 + 4, hy - 10], [hx + s * 11, hy - 19]]), R.brown, { r: 4 }); p.solid(p.poly([[hx + s * 7 - 2, hy - 11], [hx + s * 7 + 2, hy - 11], [hx + s * 10, hy - 16]]), R.pink, { r: 3, line: false }); }
    p.solid(p.ell(hx + 1, hy + 6, 7.5, 5.6), R.pink, { r: 6 }); p.dots(hx - 3, hy + 4, ['kk..kk', 'kk..kk', '.k..k.'], { k: R.pink[0] });
    for (const s of [-1, 1]) p.solid(p.tube([[hx + s * 7 + 1, hy + 9], [hx + s * 11 + 1, hy + 7], [hx + s * 12 + 1, hy + 2]], 2, 0.8), R.cream, { r: 2 });
    const e = { k: INK, w: '#ffffff', c: '#a33a1e' }; const pat = q.eyes === 'open' ? ['.kk.', 'kwkk', 'kkck', '.kk.'] : q.eyes === 'happy' ? ['k..k', '.kk.', 'k..k'] : ['....', 'kkkk', '....']; p.dots(hx - 9, hy - 4, pat, e); p.dots(hx + 7, hy - 4, pat, e); if (q.eyes === 'open') { p.line(hx - 10, hy - 6, hx - 5, hy - 5, INK); p.line(hx + 11, hy - 6, hx + 7, hy - 5, INK); }
    p.ink(INK); p.mask1 = [hx - 10, hy - 11]; return p;
  },
  // ふえ童：耳の横に輪にした髪、水色の水干、横笛
  fue(q) {
    const d = new Doll(q, { hr: [13.5, 12] }), p = d.p, hx = d.hx, hy = d.hy, act = q.name === 'act';
    d.legs(R.white, { w: 4, gap: 5.5, foot: R.brown, top: 49 }).body(R.teal, { top: 6, bot: 10.5, collar: R.white[3], obi: R.pink });
    for (const [x, y] of [[26, 50], [38, 50]]) p.dots(x - 1, y + (q.sit ? 5 : q.dy) - 2, ['.w.', 'www', '.w.'], { w: R.white[3] });
    d.head(R.skin, { ears: false });
    for (const s of [-1, 1]) { p.solid(p.ell(hx + s * 14, hy + 5, 4.6, 7.5), R.brown, { r: 4 }); p.solid(p.ell(hx + s * 14, hy + 6, 1.4, 3), [R.brown[0], R.brown[0], R.brown[0]], { flat: true, line: false }); p.solid(p.rect(hx + s * 14 - 3, hy - 2, hx + s * 14 + 3, hy + 1), R.red, { r: 2 }); }
    d.hair(uni(sub(p.sup(hx, hy - 1.5, 14, 12.4, 2.3), uni(p.ell(hx - 5, hy + 6, 9, 11), p.ell(hx + 6, hy + 6, 8, 10))), p.ell(hx, hy - 13, 3.5, 3)), R.brown);
    d.eyes({ c: '#1d6f86' });
    const fy = act ? hy + 4 : hy + 8; if (q.sit) { d.mouth({ kind: 'small' }); d.arms(R.teal, R.skin); p.solid(p.cap(38, 57, 54, 59, 1.4), R.gold); return d.done(); }
    const L = [hx + 4, fy + 3], Rr = [hx + 15, fy + 1]; q = { ...q, L, Rr }; d.q = q;
    p.solid(p.cap(hx - 5, fy + 1, hx + 23, fy - (act ? 5 : 1), 1.5, 1.5), R.gold); for (let k = 0; k < 5; k++) p.set(hx + 5 + k * 3, fy - (act ? 1 + k * 0.6 : 0), R.gold[0]);
    d.arm('L', R.teal, R.skin, { wide: 5 }).arm('R', R.teal, R.skin, { wide: 5 });
    return d.done();
  },
  // だるま：赤い玉。金のまゆとひげ。鳴る時は、手足が出る
  daru(q) {
    const p = new Pix(64, 64), act = q.name === 'act', tilt = q.sway * 0.03, cy = 38 + q.dy * 0.6 + (act ? -3 : 0), sq = q.name === 'ready' ? 2 : 0;
    if (act) for (const s of [-1, 1]) { p.solid(p.cap(32 + s * 18, cy - 2, 32 + s * 27, cy - 13, 2.6, 2.4), R.red); p.solid(p.ell(32 + s * 27, cy - 14, 3.2), R.white, { r: 3 }); p.solid(p.cap(32 + s * 8, cy + 18, 32 + s * 12, cy + 22, 2.6), R.red); p.solid(p.ell(32 + s * 13, cy + 22.5, 4, 2.6), R.white, { r: 3 }); }
    const m = p.sup(32, cy + 1 + sq, 22 + sq, 22 - sq, 2.25); p.solid(m, R.red, { r: 18 });
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) p.solid(p.tube([[32 + s * (19 - k * 1.5), cy + 6 + k * 4], [32 + s * (13 - k), cy + 9 + k * 4], [32 + s * (8 - k * 1.5), cy + 14 + k * 2.4]], 1.1, 0.7), R.gold, { line: false, r: 2 });
    const f = p.sup(32 + q.sway * 0.7, cy - 3, 15, 11.5, 2.5); p.solid(f, R.skin, { r: 12, cut: [0.1, 0.35, 0.97], line: R.red[0] });
    const X = Math.round(32 + q.sway * 0.7), Y = Math.round(cy - 3);
    for (const s of [-1, 1]) { p.solid(p.tube([[X + s * 2, Y - 5], [X + s * 7, Y - 8], [X + s * 13, Y - 4]], 2, 1.4), R.black, { r: 3 }); p.solid(p.tube([[X + s * 2, Y + 6], [X + s * 8, Y + 8], [X + s * 12, Y + 4]], 1.5, 0.8), R.black, { r: 3 }); }
    const e = q.eyes; if (e === 'open') for (const s of [-1, 1]) { p.solid(p.ell(X + s * 7, Y, 4.2, 4), [INK, R.white[2], R.white[3], R.white[3], R.white[4]], { r: 9 }); p.solid(p.ell(X + s * 6.4, Y + 0.3, 2, 2.2), [INK, INK, INK, INK, INK], { flat: true, line: false }); p.set(X + s * 6.4 - 1, Y - 1, 0xffffff); }
    else { const pat = e === 'happy' ? ['.kkk.', 'k...k', 'k...k'] : ['k...k', '.kkk.']; p.dots(X - 9, Y - 1, pat, { k: INK }); p.dots(X + 5, Y - 1, pat, { k: INK }); }
    if (act) p.dots(X - 3, Y + 5, ['kkkkkk', 'krrrrk', '.kttk.', '..kk..'], { k: INK, r: '#c4303c', t: '#ff8d8d' }); else p.dots(X - 2, Y + 6, ['kkkk'], { k: INK });
    for (const s of [-1, 1]) p.dots(X + s * 12 - 1, Y + 1, ['bb', 'bb'], { b: '#ff8f86' });
    p.solid(p.ell(32, cy - 19 + sq * 1.6, 5, 2), R.gold, { r: 2 });
    p.ink(INK); p.mask1 = [32 + 18, cy - 17]; return p;
  },
  // まいひめ：長い黒髪、金のかんむり、赤い袴、ひらひらの羽衣と扇
  mai(q) {
    const d = new Doll(q, { hr: [13, 12] }), p = d.p, hx = d.hx, hy = d.hy, act = q.name === 'act', w = q.sway;
    const hy0 = q.sit ? 10 : 0; p.solid(p.tube(act ? [[7, 34], [6, 18], [15, 7], [32, 5], [49, 7], [58, 18], [57, 34]] : [[8, 50 + w], [7, 36], [14, 27 + hy0 * 0.5], [32, 42], [50, 27 + hy0 * 0.5], [57, 36], [56, 50 - w]], 2.4, 2.2), R.pink, { r: 3 });
    p.solid(p.blob([[hx - 13, hy - 4], [hx - 16, hy + 14], [hx - 13 + w * 0.5, hy + (q.sit ? 26 : 30)], [hx, hy + 24], [hx + 13 + w * 0.5, hy + (q.sit ? 26 : 30)], [hx + 16, hy + 14], [hx + 13, hy - 4]]), R.black, { r: 6 });
    d.legs(R.red, { w: 4.6, gap: 5, top: 50, foot: R.white }).body(R.white, { top: 6, bot: 8, collar: R.red[2] });
    p.solid(p.blob([[25, 46 + q.dy + hy0 * 0.5], [39, 46 + q.dy + hy0 * 0.5], [43, 58 + q.dy * 0.4], [32, 59.5], [21, 58 + q.dy * 0.4]]), R.red, { r: 6 });
    d.arms(R.white, R.skin, { wide: 6, long: 0.8, hand: 2.4 });
    d.head(R.skin, { ears: false });
    d.hair(uni(sub(p.sup(hx, hy - 1.5, 13.8, 12.4, 2.3), p.ell(hx, hy + 7, 10.5, 10.5)), p.rect(hx - 13.5, hy, hx - 10, hy + 9), p.rect(hx + 10, hy, hx + 13.5, hy + 9)), R.black);
    // かんむり
    p.solid(p.poly([[hx - 9, hy - 9], [hx - 10, hy - 14], [hx - 5, hy - 12], [hx, hy - 20], [hx + 5, hy - 12], [hx + 10, hy - 14], [hx + 9, hy - 9]]), R.gold, { r: 3 }); p.dots(hx - 1, hy - 14, ['rr', 'rr'], { r: R.red[2] }); for (const s of [-1, 1]) { for (let k = 0; k < 4; k++) p.set(hx + s * 11, hy - 8 + k * 2, R.gold[3]); }
    d.eyes({ c: '#8c2f5a', blush: '#ff9bb0' }).mouth({ y: 8 }); p.set(hx - 1, hy - 5, R.red[2]).set(hx, hy - 5, R.red[2]);
    const [fx, fy] = d.hand('R'); if (!q.sit) { const a0 = act ? -2.4 : -1.9; p.solid(p.mask((x, y) => { const dx = x - fx, dy = y - fy, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx); return r < 10.5 && r > 1 && a > a0 && a < a0 + 1.9; }), R.gold, { r: 4 }); for (let k = 0; k < 4; k++) { const a = a0 + 0.25 + k * 0.45; p.line(fx + Math.cos(a) * 3, fy + Math.sin(a) * 3, fx + Math.cos(a) * 9, fy + Math.sin(a) * 9, R.red[2]); } }
    return d.done();
  },
  // じぞう：石の体、赤い帽子と前かけ、錫杖
  jizo(q) {
    const d = new Doll(q, { hr: [12.5, 12.5], hy: 27 }), p = d.p, hx = d.hx, hy = d.hy, act = q.name === 'act';
    const sx = 52, top = act ? 4 : 12; if (!q.sit) { p.solid(p.cap(sx, top + 8, sx, 60, 1.1), R.gold); p.solid(p.ell(sx, top + 5, 4.5), R.gold, { r: 2 }); p.solid(p.ell(sx, top + 5, 2), [0, 0, 0], { flat: true, line: false }); p.paint(p.ell(sx, top + 5, 2.2), R.gray[0]); for (const s of [-1, 1]) p.solid(p.ell(sx + s * 4.5 + (act ? s : 0), top + 11, 1.6), R.gold, { r: 2 }); }
    p.solid(p.blob([[21, 42 + q.dy], [43, 42 + q.dy], [47, 60], [32, 61], [17, 60]]), R.gray, { r: 9 });
    for (const [x, y] of [[22, 54], [41, 56], [26, 58]]) p.set(x, y, R.gray[1]).set(x + 1, y, R.gray[1]);
    p.dots(19, 57, ['gg.', 'ggg'], { g: R.leaf[2] }); p.dots(43, 58, ['.g', 'gg'], { g: R.leaf[3] });
    d.head(R.gray, { ears: true });
    p.solid(p.blob([[21, 40 + q.dy + q.hy * 0.3], [32, 43 + q.dy], [43, 40 + q.dy + q.hy * 0.3], [41, 52 + q.dy * 0.7], [32, 54 + q.dy * 0.7], [23, 52 + q.dy * 0.7]]), R.red, { r: 6 }); p.dots(30, Math.round(45 + q.dy), ['.ww.', 'wwww', 'wwww', '.ww.'], { w: R.white[3] });
    if (q.sit) { } else { p.solid(p.cap(43, 46 + q.dy, 51, 48 + (act ? -4 : 0), 2.6, 2.4), R.gray); p.solid(p.ell(51.5, 48 + (act ? -4 : 0), 2.8), R.gray, { r: 3 }); }
    d.hair(uni(sub(p.sup(hx, hy - 2.5, 14, 12.6, 2.3), p.rect(0, hy - 3, 64, 64)), p.ell(hx, hy - 15, 3.6)), R.red, { r: 8 }); p.solid(p.sup(hx, hy - 3.5, 14.6, 2.6, 4), R.white, { r: 3 });
    const X = hx, Y = hy + 3; const pat = act ? ['.kkk.', 'k...k'] : ['k...k', '.kkk.']; p.dots(X - 9, Y, pat, { k: INK }); p.dots(X + 4, Y, pat, { k: INK }); if (act) p.dots(X - 2, Y + 4, ['kkkk', 'krrk', '.kk.'], { k: INK, r: '#c4303c' }); else p.dots(X - 2, Y + 5, ['k..k', '.kk.'], { k: INK }); p.dots(X - 11, Y + 3, ['bbb', '.b.'], { b: '#f2a0a0' }); p.dots(X + 8, Y + 3, ['bbb', '.b.'], { b: '#f2a0a0' }); p.dots(X - 1, Y - 3, ['yy'], { y: R.gold[3] });
    return d.done();
  },
  // うさぎ：長い耳、むらさきの法被、丸いしっぽ
  usa(q) {
    const d = new Doll(q, { hy: 32, hr: [13.5, 11.5] }), p = d.p, hx = d.hx, hy = d.hy, act = q.name === 'act', sl = q.sit;
    for (const s of [-1, 1]) { const f = sl ? [[hx + s * 6, hy - 7], [hx + s * 13, hy - 14], [hx + s * 20, hy - 6]] : act ? [[hx + s * 5, hy - 8], [hx + s * 7, hy - 17], [hx + s * 12, hy - 25]] : s < 0 ? [[hx - 5, hy - 8], [hx - 7, hy - 18], [hx - 8 + q.sway * 0.6, hy - 26]] : [[hx + 5, hy - 8], [hx + 8, hy - 18], [hx + 15 + q.sway * 0.6, hy - 20]]; p.solid(p.tube(f, 3.8, 3.2), R.white, { r: 4 }); p.solid(p.tube(f.map(([x, y], i) => [x, y + (i === 2 ? 2 : 0)]), 1.7, 1.2), R.pink, { r: 3, line: false }); }
    d.legs(R.white, { w: 3.6, gap: 5.5, foot: R.white }).body(R.purple, { top: 6.5, bot: 9.5, collar: R.gold[3], obi: R.gold });
    p.solid(p.ell(32, 47 + (sl ? 6 : q.dy), 0.1), R.white, { line: false });
    d.arms(R.purple, R.white, { hand: 3.2, wide: 4.4 });
    d.head(R.white, { ears: false }); const X = hx, Y = hy;
    d.eyes({ c: '#d8344e', y: 1, blush: '#ffb0c0' }); p.dots(X - 2, Y + 5, ['pppp', '.pp.'], { p: R.pink[1] }); if (q.mouth === 'open') p.dots(X - 2, Y + 7, ['krrk', '.kk.'], { k: INK, r: '#c4303c' }); else p.dots(X - 3, Y + 7, ['k.kk.k', '.k..k.'], { k: INK });
    return d.done();
  },
  // やまびこ：若草色のもふもふ、大きなたれ耳、口に手をあてる
  yama(q) {
    const p = new Pix(64, 64), dy = q.dy + (q.sit ? 4 : 0), act = q.name === 'act', cy = 38 + dy; const F = R.leaf;
    for (const s of [-1, 1]) p.solid(p.ell(32 + s * 8 + q.legs[s < 0 ? 0 : 1], 59.5, 5, 2.8), R.brown, { r: 3 });
    const fur = []; for (let k = 0; k < 26; k++) { const a = (k / 26) * 6.283, rx = 19, ry = 19, x = 32 + Math.cos(a) * rx, y = cy + Math.sin(a) * ry; const o = a + 0.35; fur.push(p.poly([[x + Math.cos(a + 1.57) * 4, y + Math.sin(a + 1.57) * 4], [x - Math.cos(a + 1.57) * 4, y - Math.sin(a + 1.57) * 4], [32 + Math.cos(o) * (rx + 5), Math.min(60, cy + Math.sin(o) * (ry + 4.5))]])); }
    for (const s of [-1, 1]) p.solid(act ? p.tube([[32 + s * 12, cy - 15], [32 + s * 21, cy - 20], [32 + s * 25.5, cy - 13]], 4.6, 3.6) : p.tube([[32 + s * 12, cy - 15], [32 + s * 22, cy - 15 + q.sway * 0.5], [32 + s * 26, cy - 2]], 4.6, 4), R.brown, { r: 5 });
    p.solid(uni(p.ell(32, cy, 20, 19.5), ...fur), F, { r: 14 });
    for (const [x, y] of [[20, 14], [26, 17], [38, 16], [44, 13], [32, 18], [17, 8], [47, 8]]) p.dots(x - 1, cy - 1 + y - 4, ['k.k', '.k.'], { k: F[1] });
    p.solid(p.sup(32, cy - 3, 13.5, 10.5, 2.4), R.cream, { r: 11, line: F[1], cut: [0.1, 0.35, 0.96] });
    const X = 32, Y = Math.round(cy - 4), e = q.eyes; const pat = e === 'open' ? ['.kk.', 'kwkk', 'kkkk', 'kkck', '.kk.'] : e === 'happy' ? ['.kk.', 'k..k', 'k..k'] : ['....', '....', 'k..k', '.kk.']; p.dots(X - 9, Y - 2, pat, { k: INK, w: '#fff', c: '#7a9a2e' }); p.dots(X + 5, Y - 2, pat, { k: INK, w: '#fff', c: '#7a9a2e' });
    for (const s of [-1, 1]) p.dots(X + (s < 0 ? -12 : 9), Y + 4, ['bbb', 'bbb'], { b: '#ffab8a' });
    p.solid(p.ell(X, Y + 2, 2.2, 1.5), R.brown, { r: 2 });
    if (act) { p.solid(p.ell(X, Y + 8, 4.2, 4), [INK, 0xa02030, 0xc4303c, 0xc4303c, 0xe06060], { r: 5 }); for (const s of [-1, 1]) p.solid(p.ell(X + s * 9, Y + 9, 4, 5.4, s * 0.4), F, { r: 4 }); }
    else { p.dots(X - 2, Y + 5, ['k..k', '.kk.'], { k: INK }); const h = q.sit ? 15 : 12; for (const s of [-1, 1]) p.solid(p.ell(X + s * (13 + (q.name === 'b' ? 1 : 0)), Y + h, 4, 4.6), F, { r: 4 }); }
    p.ink(INK); p.mask1 = [32 + 13, cy - 20]; return p;
  },
  // たぬき：葉っぱをのせた頭、しまのしっぽ、大きなおなか
  tanu(q) {
    const d = new Doll(q, { hy: 27, hr: [14.5, 11.5] }), p = d.p, hx = d.hx, hy = d.hy, act = q.name === 'act', by = q.sit ? 51 : 47 + q.dy;
    const tail = p.tube([[42, 53], [53, 52 + q.sway], [56, 42 + q.sway], [52, 34 + q.sway]], 4, 5.4); p.solid(tail, R.brown, { r: 5 }); p.dye(uni(p.rect(48, 44, 64, 48), p.rect(44, 0, 64, 37 + q.sway)), R.brown, R.black);
    d.legs(R.black, { w: 3.6, gap: 7, foot: R.black }); p.solid(p.ell(32, by, 13, 11.5), R.brown, { r: 9 }); p.solid(p.ell(32, by + 1.5, 9.5, 9), R.cream, { r: 9, line: R.brown[1] }); p.dots(31, by + 3, ['k.', '.k'], { k: R.cream[1] });
    if (act) { p.line(20, by - 1, 17, by - 4, R.gold[3]); p.line(44, by - 1, 47, by - 4, R.gold[3]); }
    const Hs = act ? [[22, by - 1], [42, by - 1]] : [d.hand('L'), d.hand('R')]; Hs.forEach(([x, y], i) => { const s = i ? 1 : -1; p.solid(p.cap(32 + s * 11, 41 + q.hy * 0.7, x, y, 3, 3), R.black); p.solid(p.ell(x, y, 3.2), R.black); });
    for (const s of [-1, 1]) { p.solid(p.ell(hx + s * 10.5, hy - 10, 4.6, 4.8), R.brown, { r: 4 }); p.solid(p.ell(hx + s * 10.5, hy - 9.5, 2.2, 2.6), R.black, { r: 3, line: false }); }
    d.head(R.brown, { ears: false }); p.solid(uni(p.ell(hx - 7, hy + 3, 6.3, 4.6, 0.35), p.ell(hx + 7, hy + 3, 6.3, 4.6, -0.35)), R.black, { r: 6, line: false }); p.solid(p.ell(hx, hy + 7, 5.6, 4.2), R.cream, { r: 6, line: false });
    const e = q.eyes, X = hx, Y = hy + 2; const pat = e === 'open' ? ['.ww.', 'wkkw', 'wkkw', '.ww.'] : e === 'happy' ? ['.ww.', 'w..w'] : ['w..w', '.ww.']; p.dots(X - 9, Y - 1, pat, { w: '#ffffff', k: INK }); p.dots(X + 5, Y - 1, pat, { w: '#ffffff', k: INK });
    p.dots(X - 2, Y + 3, ['kkkk', '.kk.'], { k: INK }); if (act) p.dots(X - 2, Y + 5, ['krrk', '.kk.'], { k: INK, r: '#c4303c' }); else p.dots(X - 2, Y + 6, ['k..k', '.kk.'], { k: INK });
    p.solid(p.blob([[hx - 8, hy - 13], [hx - 1, hy - 18], [hx + 8, hy - 14], [hx + 1, hy - 10]]), R.green, { r: 4 }); p.line(hx - 7, hy - 13, hx + 6, hy - 14, R.green[1]);
    return d.done();
  },
  // ししまい：赤い獅子頭、金の目、緑の唐草の布、下から人の足
  shishi(q) {
    const p = new Pix(64, 64), dy = q.dy + (q.sit ? 5 : 0), act = q.name === 'act', hy = 26 + q.hy + (act ? -2 : 0);
    for (const s of [-1, 1]) { const x = 32 + s * 7 + q.legs[s < 0 ? 0 : 1]; p.solid(p.cap(x, 52, x, 59, 2.8), R.white); p.solid(p.ell(x + s, 60, 4, 2.2), R.brown, { r: 2 }); }
    const cloth = p.blob([[18, 34 + dy], [46, 34 + dy], [52 + q.sway, 50 + dy * 0.5], [49, 57], [40, 55 + (q.name === 'b' ? 1 : 0)], [32, 58], [23, 55], [15, 57], [12 + q.sway, 50 + dy * 0.5]]); p.solid(cloth, R.green, { r: 10 });
    for (const [x, y] of [[20, 46], [31, 49], [42, 46]]) p.dots(x - 2, y + dy * 0.6, ['.www.', 'w...w', 'w.w.w', 'w.ww.', '.w...'], { w: R.white[3] });
    // たてがみ
    const mane = []; for (let k = 0; k < 11; k++) { const a = Math.PI * (0.93 + (k / 10) * 1.14); mane.push(p.ell(32 + Math.cos(a) * 20, hy + 1 + Math.sin(a) * 17, 5, 5)); } p.solid(uni(...mane), R.white, { r: 4 });
    p.solid(p.sup(32, hy + 1, 18.5, 14, 3), R.red, { r: 10 });
    for (const s of [-1, 1]) { p.solid(p.poly([[32 + s * 13, hy - 10], [32 + s * 20, hy - 15], [32 + s * 21, hy - 4]]), R.red, { r: 4 }); p.solid(p.ell(32 + s * 8, hy - 3, 5.6, 5), R.gold, { r: 5 }); const e = q.eyes; if (e === 'open' || act) { p.solid(p.ell(32 + s * 7.5, hy - 2.5, 2.4, 2.8), [INK, INK, INK, INK, INK], { flat: true, line: false }); p.set(32 + s * 7.5 - 1, hy - 4, 0xffffff); } else p.line(32 + s * 8 - 3, hy - 3, 32 + s * 8 + 2, hy - 3, INK); p.solid(p.tube([[32 + s * 2, hy - 7], [32 + s * 8, hy - 10], [32 + s * 15, hy - 8]], 1.8, 1.2), R.gold, { r: 2 }); }
    p.solid(p.ell(32, hy + 3, 5.5, 3.6), R.gold, { r: 3 }); p.set(29, hy + 4, INK).set(34, hy + 4, INK);
    const open = act ? 7 : q.name === 'b' ? 2 : 1; p.solid(p.rect(18, hy + 8, 46, hy + 10 + open), [INK, 0x5a0f22, 0x8a1a2c, 0x8a1a2c, 0x8a1a2c], { flat: 2 }); p.solid(p.sup(32, hy + 13 + open, 14.5, 3.4, 3), R.red, { r: 3 });
    for (let k = 0; k < 6; k++) { p.dots(20 + k * 4, hy + 8, ['www', 'www'], { w: k % 5 ? R.white[3] : R.gold[3] }); p.dots(20 + k * 4, hy + 8 + open, ['www', 'www'], { w: k % 5 ? R.white[3] : R.gold[3] }); }
    p.ink(INK); p.mask1 = [32 + 19, hy - 13]; return p;
  },
  // ふくのかみ：まるい頭巾、大きな福耳、背中の白い袋、打ち出の小づち
  fuku(q) {
    const d = new Doll(q, { hr: [14, 11.5], hy: 27 }), p = d.p, hx = d.hx, hy = d.hy, act = q.name === 'act';
    p.solid(p.blob([[34, 34 + q.dy], [50, 28 + q.dy], [61, 38 + q.dy], [60, 54 + q.dy * 0.5], [46, 59], [34, 52]]), R.white, { r: 10 }); p.solid(p.ell(40, 36 + q.dy, 4, 2.4, 0.4), R.red, { r: 2 });
    d.legs(R.white, { w: 4, gap: 6, foot: R.brown }).body(R.orange, { top: 8, bot: 12.5, obi: R.gold, collar: R.white[3] }); for (const [x, y] of [[24, 45], [39, 46], [32, 43]]) p.dots(x, y + (q.sit ? 5 : q.dy), ['.y.', 'yyy', '.y.'], { y: R.gold[3] });
    d.arms(R.orange, R.skin, { wide: 5, hand: 3 });
    for (const s of [-1, 1]) p.solid(p.ell(hx + s * 14, hy + 5, 3, 5.4), R.skin, { r: 3 });
    d.head(R.skin, { ears: false });
    d.hair(uni(p.sup(hx, hy - 10, 16.5, 7.5, 2.4)), R.green, { r: 7 }); p.solid(p.sup(hx, hy - 4.5, 14.5, 2.4, 4), R.gold, { r: 3 });
    d.eyes({ kind: act ? 'happy' : q.eyes === 'sleep' ? 'sleep' : 'happy', y: 2, blush: '#ff7f78' }); for (const s of [-1, 1]) p.dots(hx + (s < 0 ? -13 : 9), hy + 5, ['.bb.', 'bbbb', '.bb.'], { b: '#ff9a8c' }); if (act) d.mouth({ y: 7 }); else p.dots(hx - 4, hy + 6, ['k......k', '.kkkkkk.', '..krrk..', '...kk...'], { k: INK, r: '#c4303c' });
    p.dots(hx - 3, hy + 10, ['wwwwww', '.wwww.'], { w: R.white[2] });
    const [x, y] = d.hand('R'); if (!q.sit) { const tx = act ? x + 1 : x + 3, ty = act ? y - 9 : y - 8; p.solid(p.cap(x, y, tx, ty, 1.3), R.brown); p.solid(p.sup(tx, ty - 2, 6.5, 4.6, 4), R.gold, { r: 4 }); p.line(tx - 4, ty - 5, tx - 4, ty + 1, R.red[2]); p.line(tx + 4, ty - 5, tx + 4, ty + 1, R.red[2]); p.dots(tx - 1, ty - 3, ['rr', 'rr'], { r: R.red[2] }); }
    return d.done();
  },
  // かぜのこ：頭の上に大きな風の袋、横へ流れる髪
  kaze(q) {
    const d = new Doll(q, { hy: 29, hr: [13, 11.5] }), p = d.p, hx = d.hx, hy = d.hy, act = q.name === 'act', w = q.sway; const L = act ? [8, 34] : [12, 40 + q.dy], Rr = act ? [56, 34] : [52, 40 + q.dy];
    const top = q.sit ? 18 : act ? 0 : 6; p.solid(p.blob([[Rr[0], Rr[1]], [61, 26 + (q.sit ? 8 : 0)], [54, top + 8], [34, top + 3 - w * 0.5], [12, top + 7], [3, 26 + (q.sit ? 8 : 0)], [L[0], L[1]], [13, 28], [22, top + 19], [32, top + 16], [42, top + 19], [51, 28]]), R.white, { r: 8 });
    p.line(18, top + 9, 26, top + 7, R.white[2]); p.line(40, top + 7, 48, top + 10, R.white[2]);
    d.q = { ...q, L, Rr }; d.legs(R.tan, { w: 3, gap: 5.5 }).body(R.blue, { top: 6, bot: 9, collar: R.white[3], obi: R.leaf }); d.arms(R.blue, R.tan, { wide: 3.6, hand: 3 });
    d.head(R.tan);
    d.hair(uni(sub(p.sup(hx, hy - 2, 13.8, 11.8, 2.3), p.ell(hx - 1, hy + 6, 12, 10.5)), p.tube([[hx - 4, hy - 10], [hx + 8, hy - 13], [hx + 20, hy - 9 + w]], 4, 1), p.tube([[hx + 6, hy - 7], [hx + 14, hy - 7], [hx + 21, hy - 2 + w]], 3.4, 0.8), p.tube([[hx - 11, hy - 6], [hx - 4, hy - 9], [hx + 5, hy - 5]], 3.4, 1.4)), R.green, { r: 4 });
    d.eyes({ c: '#1f7a4a' }); if (act) { p.solid(p.ell(hx, hy + 8, 3, 3), [INK, 0xc4303c, 0xc4303c, 0xc4303c, 0xc4303c], { flat: true }); for (const s of [-1, 1]) p.solid(p.tube([[hx + s * 5, hy + 9], [hx + s * 11, hy + 12]], 0.8, 0.6), R.white, { line: false }); } else d.mouth({ kind: q.mouth === 'smile' ? 'fang' : null });
    return d.done();
  },
  // ねこまた：三毛、先に火のともる二本のしっぽ、鈴
  neko(q) {
    const d = new Doll(q, { hy: 27, hr: [14.5, 11.5] }), p = d.p, hx = d.hx, hy = d.hy, act = q.name === 'act', w = q.sway, lo = q.sit ? 10 : 0;
    for (const s of [-1, 1]) { const tip = [32 + s * (act ? 24 : 22) + w, 22 + lo + (act ? -8 : 0) + (s > 0 ? 3 : 0)]; p.solid(p.tube([[32 + s * 5, 54], [32 + s * 18, 55], [32 + s * 25, 44 + lo * 0.4], tip], 2.6, 2.4), s < 0 ? R.black : R.orange, { r: 3 }); p.solid(p.poly([[tip[0] - 4, tip[1]], [tip[0] - 3, tip[1] - 5], [tip[0] + w, tip[1] - 11], [tip[0] + 3, tip[1] - 5], [tip[0] + 4, tip[1]], [tip[0], tip[1] + 3]]), R.blue, { r: 4, cut: [-1, 0.2, 0.75] }); }
    d.legs(R.white, { w: 3.2, gap: 5 }).body(R.white, { top: 6.5, bot: 8.5 }); p.dye(p.ell(25, 50 + q.dy, 5, 6), R.white, R.orange);
    d.arms(null, R.white, { hand: 3 }); for (const s of ['L', 'R']) { const [x, y] = d.hand(s), k = s === 'L' ? -1 : 1; p.solid(p.cap(32 + k * 6, 41 + q.hy * 0.7, x, y, 2.8, 2.8), s === 'L' ? R.white : R.orange); }
    for (const s of [-1, 1]) { const r = s < 0 ? R.orange : R.black; p.solid(p.poly([[hx + s * 14, hy - 4], [hx + s * 13, hy - 18], [hx + s * 3, hy - 10]]), r, { r: 4 }); p.solid(p.poly([[hx + s * 12, hy - 7], [hx + s * 11.5, hy - 14], [hx + s * 6, hy - 9]]), R.pink, { r: 3, line: false }); }
    d.head(R.white, { ears: false }); p.dye(and(d.face, p.ell(hx - 11, hy - 9, 11, 9)), R.white, R.orange); p.dye(and(d.face, p.ell(hx + 12, hy - 9, 10, 10)), R.white, R.black);
    d.eyes({ c: '#c99a1a', blush: '#ffb0a0', y: 2 }); p.dots(hx - 1, hy + 5, ['pp'], { p: R.pink[1] }); if (act) p.dots(hx - 3, hy + 7, ['k.kk.k', '.krrk.', '..kk..'], { k: INK, r: '#c4303c' }); else p.dots(hx - 3, hy + 6, ['k.kk.k', '.k..k.'], { k: INK }); for (const s of [-1, 1]) { p.line(hx + s * 12, hy + 5, hx + s * 17, hy + 4, R.white[1]); p.line(hx + s * 12, hy + 7, hx + s * 17, hy + 8, R.white[1]); }
    p.solid(p.rect(26, 38 + q.hy, 38, 41 + q.hy), R.red, { r: 2 }); p.solid(p.ell(32, 42 + q.hy, 2.8), R.gold, { r: 3 }); p.set(31, 43 + q.hy, INK).set(32, 43 + q.hy, INK);
    return d.done();
  },
  // びんぼうがみ：青白くやせた顔、ぼさぼさの髪、つぎはぎの着物、破れうちわ
  binbo(q) {
    const d = new Doll(q, { hr: [11.5, 13], hy: 26 }), p = d.p, hx = d.hx, hy = d.hy, act = q.name === 'act';
    d.legs(R.pale, { w: 2, gap: 4, foot: R.straw }).body(R.gray, { top: 5, bot: 8.5, collar: R.brown[3], obi: R.brown });
    p.dots(26, 49 + (q.sit ? 5 : q.dy), ['rrrr', 'rwrr', 'rrrr'], { r: R.brown[3], w: R.brown[1] }); p.dots(35, 46 + (q.sit ? 5 : q.dy), ['ggg', 'ggg', 'ggg'], { g: R.leaf[2] });
    d.arms(R.gray, R.pale, { w: 2.4, wide: 3.8, hand: 2.2 });
    d.head(R.pale);
    const h = []; for (let k = 0; k < 13; k++) { const a = Math.PI * (0.96 + (k / 12) * 1.08), x = hx + Math.cos(a) * 10, y = hy - 4 + Math.sin(a) * 9; h.push(p.poly([[x - 3.4, y], [x + 3.4, y], [x + Math.cos(a) * 8 + (k % 2 ? 2 : -1), y + Math.sin(a) * 7 + 2]])); } d.hair(uni(...h, sub(p.ell(hx, hy - 6, 12, 8), p.ell(hx, hy + 4, 11, 9))), R.gray, { r: 4 });
    const X = hx, Y = hy + 2; if (q.eyes === 'open') for (const s of [-1, 1]) { p.dots(X + (s < 0 ? -8 : 3), Y - 2, ['kkkkk', 'k...k', '.wkw.', '.www.', 'uuuuu'], { k: INK, w: '#ffffff', u: R.purple[3] }); } else d.eyes({ blush: null, dx: 6 });
    p.dots(X - 9, Y - 5, ['..kkk', 'kk...'], { k: INK }); p.dots(X + 4, Y - 5, ['kkk..', '...kk'], { k: INK }); if (act) p.dots(X - 3, Y + 6, ['kkkkkk', 'krrrrk', 'k.w..k', '.kkkk.'], { k: INK, r: '#8c3a5c', w: '#ffffff' }); else p.dots(X - 3, Y + 6, ['.kkkk.', 'k....k'], { k: INK }); p.dots(X + 6, Y + 3, ['uu', 'uu'], { u: '#8fd0ff' });
    const [x, y] = d.hand('R'); if (!q.sit) { const u = act ? 9.5 : 12, z = act ? -1 : 3; p.solid(p.cap(x, y, x + z - 1, y - u / 2, 1), R.brown); p.solid(sub(p.ell(x + z, y - u, 6.5, 6.5), p.poly([[x + z, y - u], [x + z + 8, y - u - 5], [x + z + 8, y - u + 1]])), R.straw, { r: 3 }); p.line(x + z - 1, y - u + 5, x + z - 2, y - u - 5, R.straw[1]); p.line(x + z - 1, y - u + 5, x + z - 5, y - u - 2, R.straw[1]); }
    return d.done();
  },
  // ゆきんこ：わらの三角の頭巾、雪、赤いほっぺ、赤いはんてん
  yuki(q) {
    const d = new Doll(q, { hy: 30, hr: [12, 11] }), p = d.p, hx = d.hx, hy = d.hy, act = q.name === 'act';
    d.legs(R.navy, { w: 3.4, gap: 5, foot: R.straw }).body(R.red, { top: 7, bot: 10 });
    const lo = q.sit ? 57 : 50 + q.dy; if (act) d.arms(R.red, R.white, { wide: 4.4, hand: 3.2 });
    p.solid(p.blob([[hx - 2, hy - 21], [hx + 2, hy - 21], [hx + 14, hy - 4], [46, 40 + q.dy], [50 + q.sway * 0.5, lo], [40, lo + 2], [32, lo], [24, lo + 2], [14 + q.sway * 0.5, lo], [18, 40 + q.dy], [hx - 14, hy - 4]]), R.straw, { r: 10 });
    for (let k = -5; k <= 5; k++) p.line(hx + k * 1.5, hy - 10, 32 + k * 3.2, lo - 1, k % 2 ? R.straw[1] : R.straw[2]);
    const fr = p.ell(32, 46 + q.dy + (q.sit ? 5 : 0), 5, 7.5); p.solid(fr, R.red, { r: 5 }); p.dots(31, 43 + q.dy + (q.sit ? 5 : 0), ['ww', '..', 'ww', '..', 'ww'], { w: R.white[3] });
    if (!act) for (const s of ['L', 'R']) { const [x, y] = d.hand(s), k = s === 'L' ? -1 : 1; p.solid(p.ell(32 + k * 14, Math.min(57, y + 2), 3.4), R.white, { r: 3 }); }
    d.head(R.skin, { ears: false }); d.hair(sub(p.sup(hx, hy - 1, 12.8, 11.6, 2.3), p.ell(hx, hy + 6, 11.5, 11)), R.black); for (let k = 0; k < 3; k++) p.solid(p.poly([[hx - 8 + k * 5, hy - 8], [hx - 3 + k * 5, hy - 8], [hx - 6 + k * 6, hy - 2]]), R.black, { r: 3, line: false });
    // 頭巾のふち
    const rim = sub(p.sup(hx, hy - 1, 15.5, 14, 2.2), uni(p.sup(hx, hy + 1, 12, 11.5, 2.3), p.rect(0, hy + 6, 64, 64))); p.solid(rim, R.straw, { r: 3 });
    d.eyes({ c: '#3a5cae', blush: null, y: 3 }); for (const s of [-1, 1]) p.dots(hx + (s < 0 ? -11 : 7), hy + 6, ['.rr.', 'rrrr', '.rr.'], { r: '#ff7d74' }); d.mouth({ y: 8, kind: act ? 'open' : q.mouth === 'smile' ? 'cat' : null });
    p.solid(uni(p.ell(hx, hy - 20, 6, 3.4), p.ell(hx - 6, hy - 16, 4, 2.6), p.ell(hx + 6, hy - 15, 4, 2.4)), R.white, { r: 3 });
    return d.done();
  },
  // おにの子：青い肌、一本角、だいだいの髪、大きな金棒
  oni(q) {
    const d = new Doll(q, { hr: [14, 12], hy: 27 }), p = d.p, hx = d.hx, hy = d.hy, act = q.name === 'act'; const S = ramp('#1f2a6b', '#3f6fc0', '#62a0e4', '#97cbf8', '#d0ecff');
    d.legs(S, { w: 3.4, gap: 5.5, foot: null }).body(S, { top: 7, bot: 9 }); p.solid(and(d.torso, p.rect(0, (q.sit ? 53 : 47 + q.dy), 64, 64)), R.red, { r: 6 }); for (const x of [26, 32, 38]) p.dots(x - 1, 50 + (q.sit ? 5 : q.dy), ['y.', 'yy'], { y: R.gold[3] });
    const [x, y] = d.hand('R'); if (!q.sit) { const a = act ? [x - 3, y - 11] : [x + 6, y - 20]; const m = p.cap(x, y + 2, a[0], a[1], 1.8, 5.2); p.solid(m, R.black, { r: 5 }); for (let k = 0; k < 4; k++) for (const s of [-1, 1]) { const t = 0.4 + k * 0.17, cx = x + (a[0] - x) * t + s * (1 + t * 2.4), cy = y + 2 + (a[1] - y - 2) * t; p.set(cx, cy, R.gold[3]).set(cx, cy + 1, R.gold[1]); } } else p.solid(p.cap(45, 58, 57, 53, 2, 4.4), R.black, { r: 5 });
    d.arms(null, S, {}); for (const s of ['L', 'R']) { const [ax, ay] = d.hand(s), k = s === 'L' ? -1 : 1; p.solid(p.cap(32 + k * 7, 40 + q.hy * 0.8, ax, ay, 2.8, 2.8), S); p.solid(p.ell(ax, ay, 3.2), S, { r: 3 }); }
    d.head(S); p.solid(p.poly([[hx - 4, hy - 10], [hx + 4, hy - 10], [hx + 1, hy - 24]]), R.gold, { r: 4 });
    const c = []; for (let k = 0; k < 8; k++) { const a = Math.PI * (0.98 + (k / 7) * 1.04); c.push(p.ell(hx + Math.cos(a) * 13, hy - 4 + Math.sin(a) * 8, 4.4)); } d.hair(uni(...c), R.orange, { r: 4 });
    d.eyes({ c: '#c23a2a', blush: '#8f8df0' }); if (q.eyes === 'open') { p.dots(hx - 11, hy - 4, ['kk....', '..kkk.'], { k: INK }); p.dots(hx + 5, hy - 4, ['....kk', '.kkk..'], { k: INK }); } d.mouth({ kind: act ? 'open' : q.mouth === 'smile' ? 'fang' : null });
    return d.done();
  },
  // にわとり：白い体、大きな赤いとさか、黒緑の長い尾
  tori(q) {
    const p = new Pix(64, 64), act = q.name === 'act', lo = q.sit ? 5 : 0, dy = q.dy + lo, w = q.sway; const hy = 21 + q.hy + lo * 0.6 + (act ? -1 : 0);
    if (!q.sit) for (const s of [-1, 1]) { const x = 30 + s * 6 + q.legs[s < 0 ? 0 : 1]; p.solid(p.cap(x, 50, x, 59, 1), R.gold); p.solid(uni(p.cap(x, 60, x - 3, 60.5, 0.9), p.cap(x, 60, x + 4, 60.5, 0.9)), R.gold); }
    for (let k = 0; k < 4; k++) p.solid(p.tube([[40, 44 + dy], [52, 32 + dy - k * 3], [57 - k * 2 + w, 18 + dy + k * 2 + (act ? -6 : 0)], [59.5 - k * 5 + w, 26 + dy + k * 7 - (act ? 8 : 0)]], 3.2, 1.4), k % 2 ? R.teal : R.black, { r: 3 });
    p.solid(p.blob([[17, 38 + dy], [22, 28 + dy], [36, 30 + dy], [46, 38 + dy], [44, 50 + dy * 0.6], [30, 55 + dy * 0.6], [18, 49 + dy * 0.6]]), R.white, { r: 12 });
    p.solid(p.cap(28, 34 + dy, 26, hy + 2, 9, 8.6), R.white, { r: 10 }); p.dye(p.rect(10, 34 + dy, 40, 36 + dy), R.white, R.white);
    for (let k = 0; k < 5; k++) p.solid(p.poly([[17 + k * 4.6, 32 + dy], [22 + k * 4.6, 32 + dy], [19 + k * 4.6, 38 + dy]]), R.gold, { r: 3 });
    const wg = act ? [[38, 40 + dy], [50, 32 + dy], [46, 24 + dy]] : [[30, 42 + dy], [40, 45 + dy], [47, 41 + dy + w]]; p.solid(p.tube(wg, 6, 3), R.white, { r: 5 }); if (act) p.solid(p.tube([[18, 40 + dy], [8, 34 + dy], [9, 25 + dy]], 5.4, 2.6), R.white, { r: 5 });
    // とさか・くちばし
    p.solid(uni(p.ell(20, hy - 9, 3.6, 4), p.ell(26, hy - 12, 4, 5), p.ell(32, hy - 9, 3.6, 4), p.rect(17, hy - 8, 35, hy - 4)), R.red, { r: 4 });
    p.solid(p.sup(26, hy + 1, 9.5, 8.6, 2.3), R.white, { r: 9 });
    const pat = q.eyes === 'open' ? ['.kk.', 'kwkk', 'kkck', '.kk.'] : q.eyes === 'happy' ? ['.kk.', 'k..k', 'k..k'] : ['....', 'k..k', '.kk.']; p.dots(18, hy - 2, pat, { k: INK, w: '#fff', c: '#b5651d' }); p.dots(29, hy - 2, pat, { k: INK, w: '#fff', c: '#b5651d' });
    if (act) { p.solid(p.poly([[21, hy + 3], [31, hy + 3], [25, hy - 2]]), R.gold, { r: 3 }); p.solid(p.ell(26, hy + 6, 3.4, 3), [INK, 0xc4303c, 0xc4303c, 0xe06060, 0xe06060], { r: 4 }); } else p.solid(p.poly([[21, hy + 2], [31, hy + 2], [26, hy + 8]]), R.gold, { r: 4 });
    for (const s of [-1, 1]) p.solid(p.ell(26 + s * 2, hy + 10, 2.2, 3), R.red, { r: 3 }); for (const s of [-1, 1]) p.dots(26 + (s < 0 ? -10 : 7), hy + 3, ['bb', 'bb'], { b: '#ffb3a8' });
    p.ink(INK); p.mask1 = [26 + 14, hy - 7]; return p;
  },
  // りゅうの子：雲に乗ってとぐろ、金の角とひげ、玉
  ryu(q) {
    const p = new Pix(64, 64), act = q.name === 'act', lo = q.sit ? 7 : 0, w = q.sway, hy = 23 + q.hy * 0.8 + lo + (act ? -1 : 0), hx = 30, dy = q.dy * 0.6;
    p.solid(p.tube([[44, 50], [56, 46 + w], [58, 36 + w], [52, 30 + w]], 4, 1.4), R.teal, { r: 4 }); p.solid(p.poly([[48, 34 + w], [50, 22 + w], [58, 28 + w], [55, 35 + w]]), R.orange, { r: 4 });
    p.solid(p.ell(33, 50 + dy, 17, 7.5), R.teal, { r: 7 }); for (let k = 0; k < 6; k++) p.dots(20 + k * 5, 48 + dy + Math.abs(k - 2.5) * -0.6 + 1, ['k..', '.kk'], { k: R.teal[1] });
    p.solid(p.tube([[36, 48 + dy], [24, 44 + dy], [28, hy + 12]], 7.5, 7), R.teal, { r: 7 }); p.solid(p.tube([[33, 50 + dy], [26, 45 + dy], [29, hy + 13]], 3.6, 3.8), R.cream, { r: 4, line: false }); for (let k = 0; k < 4; k++) p.line(25, 38 + dy + k * 3 + lo * 0.6, 30, 38 + dy + k * 3 + lo * 0.6, R.cream[1]);
    const cl = [p.ell(14, 57, 8, 4.4), p.ell(26, 58.5, 9, 4), p.ell(40, 58.5, 10, 4), p.ell(51, 57, 7.5, 4.4), p.ell(32, 55.5, 12, 4)]; p.solid(uni(...cl), R.white, { r: 4 });
    // 手と玉
    const bx = act ? 46 : 41, by = act ? hy + 6 : 40 + dy + lo * 0.5; p.solid(p.cap(34, 40 + dy + lo * 0.5, bx, by, 2.4), R.teal); p.solid(p.ell(bx + 3, by - 2, 4.6), R.gold, { r: 5 }); p.set(bx + 1, by - 4, 0xffffff);
    // たてがみ・角・頭
    const m = []; for (let k = 0; k < 7; k++) { const a = Math.PI * (0.95 + (k / 6) * 1.1); m.push(p.poly([[hx + Math.cos(a) * 10, hy + Math.sin(a) * 8 - 3], [hx + Math.cos(a) * 10 + 5, hy + Math.sin(a) * 8 + 3], [hx + Math.cos(a) * 18, hy + Math.sin(a) * 14]])); } p.solid(uni(...m), R.orange, { r: 4 });
    for (const s of [-1, 1]) { p.solid(uni(p.tube([[hx + s * 6, hy - 8], [hx + s * 9, hy - 15], [hx + s * 15, hy - 18]], 1.8, 1), p.tube([[hx + s * 9, hy - 14], [hx + s * 7, hy - 19]], 1.2, 0.8)), R.gold, { r: 2 }); p.solid(p.ell(hx + s * 14, hy + 1, 4, 2.4, s * -0.5), R.teal, { r: 3 }); }
    p.solid(p.sup(hx, hy, 13.5, 11, 2.4), R.teal, { r: 11 }); p.solid(p.ell(hx, hy + 6, 8.5, 4.8), R.cream, { r: 6, line: R.teal[1] }); p.set(hx - 3, hy + 4, INK).set(hx + 2, hy + 4, INK);
    const pat = q.eyes === 'open' ? ['.kkk.', 'kkkkk', 'kwkck', 'kkkck', '.ccc.'] : q.eyes === 'happy' ? ['.kkk.', 'k...k', 'k...k'] : ['.....', 'k...k', '.kkk.']; p.dots(hx - 10, hy - 4, pat, { k: INK, w: '#fff', c: '#d08a1a' }); p.dots(hx + 5, hy - 4, pat, { k: INK, w: '#fff', c: '#d08a1a' });
    for (const s of [-1, 1]) { p.dots(hx + (s < 0 ? -13 : 10), hy + 2, ['bbb', 'bbb'], { b: '#ffa58c' }); const e = [[hx + s * 6, hy + 5], [hx + s * 15, hy + 7], [hx + s * 20, hy + 2 + w * s]]; p.solid(p.tube(e, 0.8, 0.6), R.gold, { line: false, r: 1, flat: 3 }); }
    if (act) p.dots(hx - 4, hy + 6, ['kkkkkkkk', 'kwrrrrwk', '.krttrk.', '..kkkk..'], { k: INK, r: '#c4303c', t: '#ff8d8d', w: '#ffffff' }); else p.dots(hx - 3, hy + 7, ['k....k', '.kkkk.'], { k: INK });
    p.ink(INK); p.mask1 = [hx + 15, hy - 11]; return p;
  },
};
