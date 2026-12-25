// どんちき帖（遊び方・神さま・お面・しめ縄・きろく）と、設定。形は、横に広げた巻物。
import { openDialog, closeDialog, setDialogFace } from './dialog.js';
import { GODS, MASKS } from '../core/cast.js';
import { ASKS, GIFTS, NIGHTS } from '../core/nights.js';
import { GLOSSARY, RULES, NOTES } from './glossary-data.js';
import { partCss, maskCss, godCss, god, part, num } from './stage.js';
import * as fx from './fx.js';
import { VERSION } from '../version.js';
import { play } from './audio.js';
import { exportText, importText } from './store.js';
import { exportPlaylog } from './playlog.js';
import { time } from './format.js';
export const icon = (n) => `<i class="pix" style="${partCss(`i:${n}`)}"></i>`;
setDialogFace(({ title, kind }) => `<header><h2>${title}</h2>${kind === 'book' ? `<nav class="tabs">${TABS.map(([id, t]) => `<button data-act="tab:${id}" data-tab="${id}">${t}</button>`).join('')}</nav>` : ''}<button class="ib x" data-act="close" aria-label="閉じる">×</button></header><div data-dlg="body"></div><div data-dlg="foot"></div>`);
const TABS = [['help', 'あそび方'], ['god', '神さま'], ['mask', 'お面'], ['rope', 'しめ縄'], ['rec', 'きろく']];
const G = (id, pose = 'a') => `<i class="pix" style="width:6.4rem;height:6.4rem;${godCss(id, pose)}"></i>`, M = (id) => `<i class="pix" style="width:2.4rem;height:2.4rem;${maskCss(id)}"></i>`;
const of = (cat, id) => GLOSSARY.find((g) => g.cat === cat).items.find((x) => x.id === id);
const st2 = (n, v) => `<span class="st">${icon(n)}${v}</span>`;
const CROWD = (l) => `<div class="crowd">${l.map((g, i) => `<span style="animation-delay:${-i * 0.23}s">${G(g, i % 3 ? 'a' : 'act')}</span>`).join('')}</div>`;
const VIEW = {
  help: () => `<div class="steps">${RULES.map((r, i) => `<figure><canvas width="170" height="92" data-fig="${i}"></canvas><figcaption><b>${r.name}</b><br>${r.text.join('<br>')}</figcaption></figure>`).join('')}</div><div class="eq">${icon('sum')}1拍ごとに ${icon('note')}音の合計 × ${icon('kind')}そろった お面の種類 × ${icon('beat')}何拍めか を足す</div><p class="note">長くつなげるほど、同じ拍に ちがうお面が そろうほど、大きくなる。だれも鳴らない拍は 数えない。1曲は 64拍まで。</p>${NOTES.map((t) => `<p class="note">${t}</p>`).join('')}`,
  god: (id = 'taiko') => { const g = of('神さま', id); return `<div class="grid">${Object.keys(GODS).map((k) => `<button data-act="see:${k}" aria-label="${GODS[k].name}" ${k === id ? 'aria-current="true"' : ''}>${G(k)}</button>`).join('')}</div><div class="info"><figure>${G(id, 'act')}</figure><div><h3>${g.name}　${st2('note', id === 'yama' || id === 'tanu' || id === 'ryu' ? '？' : g.snd)}　${st2('heart', g.gen)}</h3>${g.text.map((t) => `<p>${t}</p>`).join('')}</div></div>`; },
  mask: (id = 'hyo') => { const m = of('お面', id); return `<p class="note">お面は「いつ鳴るか」を決める。しめ縄を切ると もらえる。同じお面を、何人が かぶってもよい。</p><div class="grid few" style="margin-top:.8rem">${Object.keys(MASKS).map((k) => `<button data-act="see:${k}" aria-label="${MASKS[k].name}" ${k === id ? 'aria-current="true"' : ''}><i class="pix" style="width:2.4rem;height:2.4rem;transform:scale(1.8);${maskCss(k)}"></i></button>`).join('')}</div><div class="info"><figure><canvas width="230" height="112" data-mask="${id}" style="width:23rem;height:11.2rem;image-rendering:pixelated;background:#a37484;box-shadow:0 0 0 .1rem #2b1b33"></canvas></figure><div><h3>${m.name}</h3>${m.text.map((t) => `<p>${t}</p>`).join('')}</div></div>`; },
  rope: () => `<p class="note">絵馬の絵が、注文の種類。下の棒が、いまの並びで どこまで とどくか。</p><div class="recs tight">${Object.entries(ASKS).map(([k, a]) => `<div>${icon(k)}<span>${a.text('□')}</span></div>`).join('')}${Object.entries(GIFTS).map(([k, a]) => `<div>${icon(k)}<span>${a.name}：${a.does}</span></div>`).join('')}</div>${CROWD(['kappa', 'usa', 'daru', 'mai', 'ino', 'fuku', 'ryu'])}`,
  rec: (_, { rec }) => { const m = rec.max, c = rec.counts, n = (x) => (x ?? 0).toLocaleString('ja-JP'); return `<div class="recs">${[['sum', 'いちばん大きな さわぎ', n(m.total)], ['hit', '1拍で いちばんの さわぎ', n(m.best)], ['len', 'いちばん長い 踊り', `${n(m.groove)}拍`], ['peak', 'いちどに鳴った 人数', `${n(m.peak)}人`], ['beat', '踊った回数', `${n(c.dance)}回`], ['last', '切った しめ縄', `${n(c.rope)}本`], ['guest', 'むかえた 神さま', `${n(c.invite)}人`], ['star', '明けた夜', `${n(c.dawn)}回`]].map(([i, t, x]) => `<div>${icon(i)}<span>${t}</span><b>${x}</b></div>`).join('')}</div><div class="nights">${NIGHTS.map((x, i) => { const g = rec.nights?.[x.id], p = rec.played?.[x.id], f = rec.fast?.[x.id]; return `<div class="${g ? '' : 'yet'}"><i class="pix" style="${partCss(`moon${i}`)}"></i>${g ? `<i class="pix bd" style="${partCss(`badge${g - 1}`)}"></i>` : ''}<span>${x.name}</span><b>${p ? `${p}回` : '―'}</b><small>${f ? time(f) : ''}</small></div>`; }).join('')}</div><p class="laps">遊んだ時間　${time(rec.playSec)}</p>`; },
};
// 図：本物の絵で、3つの場面
function fig(cv, i, t) {
  const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 170, 92); const q = (t % 2400) / 2400, G2 = { g }, sway = Math.floor(t / 420) % 2 ? 'a' : 'b';
  const pad = (n, x, y) => part(n, x - 30, y - 12, G2);
  if (i === 0) { part('torii', -4, -20, G2); pad('pad', 128, 82); god('fue', sway, 26, 86, G2); const k = Math.min(1, Math.max(0, (q - 0.2) / 0.5)), e = 1 - (1 - k) ** 3; god('kappa', k > 0 && k < 1 ? 'step' : sway, 50 + 78 * e, 84 - Math.sin(k * Math.PI) * 12, G2); }
  else if (i === 1) { for (const x of [30, 85, 140]) pad('pad', x, 82); god('taiko', sway, 30, 82, { ...G2, mask: 'hyo' }); god('mai', sway, 85, 82, { ...G2, mask: q < 0.5 ? 'hyo' : 'kit' }); god('usa', sway, 140, 82, { ...G2, mask: 'hyo' }); }
  else { pad('padStart', 30, 82); pad('pad', 85, 82); pad('pad', 140, 82); const b = Math.floor(q * 5); ['taiko', 'mai', 'usa'].forEach((id, k) => { const on = b === k + 1, u = (q * 5) % 1; god(id, on ? 'act' : 'a', 30 + k * 55, 82, { ...G2, mask: 'hyo', lift: on ? Math.sin(u * Math.PI) * 12 : 0 }); if (on) num(k + 1, 30 + k * 55, 2, 'hot', 'center', G2); }); }
}
// お面の図：小さな輪で、だれの音で鳴るか。青＝きっかけ、金＝このお面の神さま
const TRIG = { hyo: [[-1], [1]], kit: [[-2], [2]], ten: [[6]], sar: [[-1]], oka: [[]], oni: [[-1, 4, 6]], shi: [[]], oki: [[5]] };
function maskFig(cv, id, t) {
  const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 230, 112); const P = [[115, 104], [85, 104], [55, 104], [26, 82], [55, 58], [85, 58], [115, 58], [145, 58], [175, 58], [204, 82], [175, 104], [145, 104]];
  const o = { g }; P.forEach(([x, y]) => { g.fillStyle = '#7c5670'; g.beginPath(); g.ellipse(x, y - 6, 13, 5, 0, 0, 7); g.fill(); });
  const set = TRIG[id][Math.floor(t / 1600) % TRIG[id].length], ph = (t % 1600) / 1600, same = id === 'sar', a = (k) => ((k % 12) + 12) % 12, chip = (i, c, up) => { const [x, y] = P[a(i)]; g.fillStyle = '#2b1b33'; g.fillRect(x - 9, y - 26 - up, 18, 20); g.fillStyle = c; g.fillRect(x - 8, y - 25 - up, 16, 18); g.fillStyle = '#2b1b33'; g.fillRect(x - 4, y - 19 - up, 2, 4); g.fillRect(x + 2, y - 19 - up, 2, 4); };
  const hop = (x) => (x > 0 && x < 1 ? Math.sin(x * Math.PI) * 9 : 0), h1 = hop((ph - 0.12) / 0.26), h2 = hop((ph - (same ? 0.12 : 0.44)) / 0.26);
  set.forEach((k) => chip(k, id === 'oki' ? '#a8aab8' : '#6cc8ff', h1)); chip(0, '#ffd24f', h2);
  part('i:beat', 100, 8, o); const word = { oka: '―', shi: '4' }[id]; if (id === 'shi') { num('4', 118, 9, 'sm', 'left', o); num('8', 134, 9, 'sm', 'left', o); num('12', 150, 9, 'sm', 'left', o); } else if (id === 'oka') { g.fillStyle = '#fff4dc'; g.fillRect(118, 14, 10, 2); } else num(same ? '+0' : '+1', 118, 9, 'sm', 'left', o); void word; void fx;
}
export function openBook(id = null, { rec = { max: {}, counts: {}, playSec: 0 }, tab = 'god' } = {}) {
  let raf = 0; const pick = { god: id ?? undefined, mask: undefined };
  const body = openDialog({ title: 'どんちき帖', kind: 'book', body: () => {}, onClose: () => cancelAnimationFrame(raf) }), dlg = body.closest('.dlg');
  const show = (t) => { tab = t; body.innerHTML = VIEW[t](pick[t], { rec }); for (const b of dlg.querySelectorAll('[data-tab]')) b.toggleAttribute('aria-current', b.dataset.tab === t); };
  dlg.addEventListener('click', (e) => { const b = e.target.closest('[data-act]'); if (!b) return; const [a, x] = b.dataset.act.split(':'); if (a === 'tab') { play('scroll'); show(x); } else if (a === 'see') { play('tap'); pick[tab] = x; show(tab); body.querySelector('[aria-current]')?.focus?.({ preventScroll: true }); } });
  const tick = (t) => { if (!body.isConnected) return; body.querySelectorAll('[data-fig]').forEach((c) => fig(c, Number(c.dataset.fig), t)); const m = body.querySelector('[data-mask]'); if (m) maskFig(m, m.dataset.mask, t); raf = requestAnimationFrame(tick); };
  show(tab); tick(performance.now());
}
export const openHelp = (rec) => openBook(null, { tab: 'help', rec });
export function openSettings({ settings, setAudio, saveSettings, getState, onImport, onReset }) {
  openDialog({ title: '設定', kind: 'settings', body: (el) => {
    el.innerHTML = `<div class="set"><label><span>効果音の大きさ</span><input type="range" min="0" max="1" step="0.05" value="${settings.volume}" data-act="volume"></label><label><span>祭りばやしの大きさ</span><input type="range" min="0" max="1" step="0.05" value="${settings.bgm}" data-act="bgm"></label><label><span>音を切る</span><input type="checkbox" ${settings.mute ? 'checked' : ''} data-act="mute"></label>
      <div><span>つづきの保存</span><button class="pb sub" data-act="export">書き出す</button><button class="pb sub" data-act="import">読み込む</button></div><textarea data-io rows="1" placeholder="ここに文字が出る・はる" aria-label="書き出した文字"></textarea><div><span>操作の記録</span><button class="pb sub" data-act="playlog">書き出す</button></div><div><span>はじめから</span><button class="pb" data-act="reset" style="min-width:18rem">記録も ぜんぶ消す</button><small>版 ${VERSION}</small></div></div>`;
    const q = (a) => el.querySelector(`[data-act=${a}]`), io = el.querySelector('[data-io]'), keep = () => { setAudio(settings); saveSettings(settings); };
    q('volume').addEventListener('input', (e) => { settings.volume = Number(e.target.value); keep(); }); q('volume').addEventListener('change', () => play('put')); q('bgm').addEventListener('input', (e) => { settings.bgm = Number(e.target.value); keep(); }); q('mute').addEventListener('change', (e) => { settings.mute = e.target.checked; keep(); });
    q('export').addEventListener('click', () => { const s = getState(); io.value = s ? exportText(s) : ''; if (!s) io.placeholder = 'まだ、夜が始まっていない'; io.select(); }); q('import').addEventListener('click', () => { try { const o = importText(io.value); closeDialog('import'); onImport(o); } catch { io.value = ''; io.placeholder = 'このゲームの文字ではないみたい'; } }); q('playlog').addEventListener('click', exportPlaylog);
    let armed = -1e9; const r = q('reset'); r.addEventListener('click', () => { if (performance.now() - armed > 3000) { armed = performance.now(); r.textContent = 'もう一度押すと 消える'; return; } closeDialog('reset'); onReset(); });
  } });
}
