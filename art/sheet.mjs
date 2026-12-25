// 見本を1枚に並べる：node art/sheet.mjs <出力.png> [拡大] [id,id|all|masks]　お面は、かぶった所も見せる
import { Pix, savePng } from './pix.mjs';
import { POSES } from './rig.mjs';
import { GODS_ART } from './gods.mjs';
import { MASKS_ART, maskArt } from './masks.mjs';
const [out, sc = '3', only] = process.argv.slice(2); const ms = Object.keys(MASKS_ART);
if (only === 'masks') { const p = new Pix(8 * 28 + 4, 28 + 4 * 68); ms.forEach((m, i) => p.blit(maskArt(m), 2 + i * 28, 2)); Object.keys(GODS_ART).slice(0, 12).forEach((id, k) => { const g = GODS_ART[id](POSES[k % 2]); const [x, y] = g.mask1; g.blit(maskArt(ms[k % 8]), Math.round(x) - 12, Math.round(y) - 12); p.blit(g, 2 + (k % 3) * 74, 30 + ((k / 3) | 0) * 66); }); savePng(out, p, +sc, 0x4b4a7a); }
else { const ids = only && only !== 'all' ? only.split(',') : Object.keys(GODS_ART), cols = POSES.length, p = new Pix(cols * 66 + 2, ids.length * 66 + 2); ids.forEach((id, j) => POSES.forEach((q, i) => { const g = GODS_ART[id](q), b = g.box(); if (b.y < 1) console.log('上が切れる', id, q.name, b.y); if (b.x < 1 || b.x + b.w > 63) console.log('横が切れる', id, q.name, b.x, b.x + b.w); p.blit(g, 2 + i * 66, 2 + j * 66); })); savePng(out, p, +sc, 0x4b4a7a); }
