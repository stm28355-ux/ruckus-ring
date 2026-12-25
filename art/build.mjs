// 絵を全部作って assets へ：node art/build.mjs [出来上がりを1枚に見る.png]
import { writeFileSync } from 'node:fs';
import { Pix, savePng } from './pix.mjs';
import { POSES } from './rig.mjs';
import { GODS_ART } from './gods.mjs';
import { MASKS_ART, maskArt } from './masks.mjs';
import * as S from './scene.mjs';
import { title, digits, icons, moon, badge } from './ui.mjs';
// 神さま：64×64 を、横6（立つ・ゆれる・ためる・とぶ・へとへと・ふみだす）×縦20
const ids = Object.keys(GODS_ART), sheet = new Pix(64 * POSES.length, 64 * ids.length), at = {};
ids.forEach((id, j) => { at[id] = POSES.map((q, i) => { const g = GODS_ART[id](q); sheet.blit(g, i * 64, j * 64); return g.mask1.map(Math.round); }); });
savePng('assets/gods.png', sheet);
const ms = Object.keys(MASKS_ART), mk = new Pix(24 * ms.length, 24); ms.forEach((m, i) => mk.blit(maskArt(m), i * 24, 0)); savePng('assets/masks.png', mk);
// 舞台の部品：1枚に詰める
const parts = { boulder: S.boulder(), sunSleep: S.sun('sleep'), sunHalf: S.sun('half'), sunUp: S.sun('up'), sunUp2: S.sun('up2'), caveN: S.caveBack('night'), caveD: S.caveBack('dawn'), torii: S.torii(), drum: S.drum(false), drumHit: S.drum(true), ema: S.ema(), pad: S.pad(), padStart: S.pad('start'), rock: S.pad('rock'), lantern: S.lantern(), mat: S.mat(), cloud: S.cloudPng() };
for (let k = 0; k < 6; k++) parts['fire' + k] = S.fire(k); for (let k = 0; k < 4; k++) parts['crow' + k] = S.crow(k);
for (let k = 0; k < 7; k++) parts['moon' + k] = moon(k); for (let k = 0; k < 3; k++) parts['badge' + k] = badge(k); parts.title = title(); for (const [set, g] of Object.entries(digits)) for (const [k, p] of Object.entries(g)) parts[`${set}:${k}`] = p; for (const [k, p] of Object.entries(icons)) parts['i:' + k] = p;
let x = 0, y = 0, rowH = 0; const box = {}, W = 560; for (const [k, p] of Object.entries(parts).sort((a, b) => b[1].h - a[1].h)) { if (x + p.w > W) { x = 0; y += rowH + 1; rowH = 0; } box[k] = [x, y, p.w, p.h]; x += p.w + 1; rowH = Math.max(rowH, p.h); }
const atlas = new Pix(W, y + rowH); for (const [k, p] of Object.entries(parts)) atlas.blit(p, box[k][0], box[k][1]); savePng('assets/parts.png', atlas);
{ const ic = new Pix(108, 108); ic.blit(S.sun('up'), 0, 0); savePng('assets/icon.png', ic); }
for (const k of ['night', 'dawn']) savePng(`assets/bg-${k}.png`, S.backdrop(k));
writeFileSync('src/gfx/atlas.js', `// art/build.mjs が書く。手で直さない\nexport const GOD_ROWS = ${JSON.stringify(ids)};\nexport const MASK_AT = ${JSON.stringify(at)};\nexport const MASK_ROWS = ${JSON.stringify(ms)};\nexport const PARTS = ${JSON.stringify(box)};\nexport const BG = ${JSON.stringify(S.BG)};\n`);
const out = process.argv[2]; if (out) { savePng(out + '-parts.png', atlas, 2, 0x4b4a7a); }
