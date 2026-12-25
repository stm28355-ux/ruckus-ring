// 画面の入口。心臓部（core）の関数を呼び、舞台（draw.js）と、立て札・ふきだし・ボタン（DOM）を合わせる。
import * as G from '../core/game.js';
import { GODS, MASKS, SEATS } from '../core/cast.js';
import { NIGHTS, ASKS, GIFTS, EXTRA, GOLD, fresh } from '../core/nights.js';
import { REST } from '../core/show.js';
import { VERSION } from '../version.js';
import { TEST, SCENE, SCENES, scene, now, loop } from './test.js';
import { load, save, wipe, loadSettings, saveSettings, loadRecords, saveRecords, addCount, setMax, exportText, importText } from './store.js';
import { wake, play, setAudio } from './audio.js';
import { hayashi } from './sounds.js';
import { st, fit, onArt, loadArt, space, partCss, maskCss, part, god } from './stage.js';
import { layout } from './layout.js';
import * as D from './draw.js';
import * as fx from './fx.js';
import { makeDance, beatMs } from './dance.js';
import { makePlacer } from './place.js';
import { closeDialog, dialogOpen } from './dialog.js';
import { openBook, openHelp, openSettings, icon } from './book.js';
import { startPlaylog, note } from './playlog.js';

const $ = (q) => document.querySelector(q), rem = (v) => `${v / 10}rem`;
const put = (el, x, y, w, h) => { el.style.left = rem(x); el.style.top = rem(y); if (w !== undefined) el.style.width = rem(w); if (h !== undefined) el.style.height = rem(h); };
let s = load(), rec = loadRecords(), L = null, past = [], sel = null, news = null, dance = null, screen = 'title', pick = null, lapStart = 0, whole = false, dirty = true;
rec.nights ??= {}; rec.seen ??= {}; rec.played ??= {};
const settings = loadSettings(); setAudio(settings);
const GOAL = '夜が明けるまでに、岩戸のしめ縄を8本ぜんぶ切って、お日さまを起こす';
// 舞台に渡す物
const v = { dawn: 0, open: 0, rumble: 0, sunY: 0, foreShown: 0, up: 0, drumHit: 0, fire: 0, lit: 0, rocks: [], starts: [], ropes: [], ringIds: [], pointRope: null, spot: null, crow: { x: 0, y: 0 } };
const pos = new Map(); // 神さま → 今の場所（描いた所。道具と演出が使う）

// ---- 進み ----
const openNights = () => { const i = NIGHTS.findIndex((n) => !rec.nights[n.id]); return i < 0 ? NIGHTS.length : i + 1; };
const cutsOf = (x) => x.ropes.filter((p) => p.cut).length;
function persist() { if (s) save(s); saveRecords(rec); }
function startNight(id, seed = Date.now() % 100000) {
  s = G.newGame(seed, id); past = []; sel = null; news = null; dance = null; lapStart = now(); whole = true; fx.clear(); placer.keep([]); note('盤', `始める:${id}:${seed}`);
  addCount(rec, 'night'); v.sunY = 0; v.dawn = 0; v.open = 0; go('play'); refresh(true); persist();
}
function go(name) { screen = name; document.body.dataset.screen = name; if (name === 'title') { v.lit = 0; pick = s && !s.over ? s.night : pick ?? NIGHTS[Math.min(openNights(), NIGHTS.length) - 1].id; titleDom(); } dirty = true; }
// みこみ：今の並びで踊ると どうなるか。つまんでいる間・お面に乗せている間は、そうした時の数
function forecast(t = s) { const r = G.result(t, true); return { ...r, song: undefined }; }
let baseTotal = 0;
function refresh(jump = false, t = s) {
  const f = forecast(t); if (t === s) { v.up = 0; baseTotal = f.total; v.base = f.beats; v.was = null; } else { v.up = Math.sign(f.total - baseTotal); v.was = v.base; } // was：かえる前の拍（巻物の緑と赤）
  v.fore = f; v.rings = new Set(f.beats.flatMap((b) => (b.who ?? []).map((w) => w.id))); if (jump) v.foreShown = f.total; v.song = G.nightOf(s).rule.song ?? 64; v.canDance = G.canDance(s);
  v.ropes = s.ropes.map((p) => ({ ...p, met: !p.cut && f.total > 0 && ASKS[p.ask].of(f) >= p.n, now: f.total > 0 ? ASKS[p.ask].of(f) / p.n : 0 }));
  v.rocks = G.nightOf(s).rule.rocks ?? []; v.starts = G.starts(s); v.turnsLeft = G.left(s); v.nightNo = NIGHTS.findIndex((n) => n.id === s.night); v.over = s.over; v.moonAt = Math.min(1, s.turn / 12); dirty = true; fcDom();
}
function change(next, what) { if (next === s) return false; const was = v.base; past.push(s); s = next; note('盤', what); refresh(); v.was = was; save(s); return true; }
let fell = false; // 今の手で、さわぎが へった

// ---- 置く・かえる ----
const lineIds = () => G.shownLine(s).map((c) => c.id), inLine = (id) => lineIds().includes(id), who = (id) => G.find(s, id) ?? s.line.find((c) => c.id === id) ?? null;
const near = (p) => { let b = null, bd = 1; L.seats.forEach((q, i) => { const d = ((p.x - q.x) / 44) ** 2 + ((p.y - q.y) / 34) ** 2; if (d < bd) { bd = d; b = i; } }); if (b === null && p.x < 118 && p.y > L.mat.y - 6) b = 'bench'; return b; };
const seatNo = (spot) => (spot === 'bench' ? null : spot);
const may = (id, spot) => spot !== null && (spot === 'bench' ? !inLine(id) || s.invites > 0 : !G.isRock(s, spot) && (!inLine(id) || s.invites > 0));
const moved = (id, spot) => (inLine(id) ? G.invite(s, id, seatNo(spot)) : G.place(s, id, seatNo(spot)));
function drop(id, spot) { const fresh = inLine(id), c = who(id), was = baseTotal; if (!change(moved(id, spot), `${fresh ? 'むかえる' : '置く'}:${c.g}:${spot}`)) return; select({ god: id }); play(fresh ? 'welcome' : 'put', s.turn); const q = spot === 'bench' ? null : L.seats[spot]; if (q) { fx.dots(q.x, q.y, ['#fff2d0', '#e0b890'], 9, { v: 60, up: 26, wide: 30 }); if (fresh) { fx.say(VOICE_WORD[c.g], q.x, q.y - 66, D.COL[c.g][0]); addCount(rec, 'invite'); } } told(id, was, q); crowNext(); if (spot === 'bench' && fresh) crowSay('席の神さまに 重ねると、入れかわる', 'god'); }
const told = (id, was, q) => { const p = pos.get(id), d = v.fore.total - was; rec.seen.move = 1; fell = d < 0 && was > 0; if (p && d) fx.pop(`${d > 0 ? '+' : '-'}${Math.abs(Math.floor(d)).toLocaleString('en-US')}`, q?.x ?? p.hx, (q?.y ?? p.hy) - 74, d > 0 ? 'big' : 'sm', { ms: 900, vy: -16 }); };
function wearMask(id, m) { const was = G.result(s).total; if (change(G.wear(s, id, m), `お面:${who(id).g}:${m}`)) { rec.seen.mask = 1; play('mask', Object.keys(MASKS).indexOf(m)); const p = pos.get(id); if (p) fx.ring(p.x, p.y - 30, '#fff2b0', 26, 260, 1); told(id, was); renderPanel(); crowNext(); } }
function undo() { if (!past.length || dance) return; s = past.pop(); note('盤', '戻す'); play('lift'); if (sel?.god && !who(sel.god)) sel = null; refresh(); save(s); renderPanel(); crowNext(); }
function select(x) { sel = x; news = null; renderPanel(); }

const surface = $('#surface');
surface.addEventListener('click', (e) => { if (busy()) return; const p = space(e), i = L.seats.findIndex((q, k) => G.isRock(s, k) && Math.abs(p.x - q.x) < 30 && Math.abs(p.y - q.y + 12) < 26); if (i >= 0) crowSay('岩の席には、だれも 立てない', null); else if (p.x < 112 && p.y > L.mat.y && !s.bench.length) crowSay('畳は 休み場。輪の神さまを 休ませられる', null); });
const busy = () => !!dance || !!s?.over || screen !== 'play';
const placer = makePlacer(surface, {
  space,
  pick(p) { if (busy()) return null; let b = null; for (const [id, q] of pos) { if (p.x < q.x - 27 || p.x > q.x + 27 || p.y < q.y - 58 || p.y > q.y + 5) continue; const z = q.z + (onArt(who(id)?.g, q.x, q.y, p.x, p.y) ? 1e4 : 0); if (!b || z > b.z) b = { id, x: q.hx, y: q.hy, z, spot: q.spot }; } return b; },
  spotAt: (shown, p) => near({ x: shown.x, y: shown.y }) ?? near(p), // 足もとか指の、どちらかが席に入れば置ける
  holder: (spot) => (typeof spot === 'number' ? s.ring[spot]?.id ?? null : null),
  can: may, drop,
  no(id, spot) { play('no'); if (typeof spot === 'number' && G.isRock(s, spot)) crowSay('岩の席には、だれも 立てない', null); else if (spot === null && s.invites) crowSay('石の席の上で はなすと、そこに立つ', null); else if (inLine(id) && !s.invites) crowSay('むかえるのは、1回の番に1人。太鼓を打つと、つぎの番', 'drum'); },
  tap(id) { if (dance) { dance.rate = 5; return; } if (screen !== 'play' || s.over) return; play('tap'); select(id === null ? null : { god: id }); if (id !== null) note('盤', `見る:${who(id)?.g}`); },
  remove(id) { if (busy() || inLine(id)) return; const on = G.seatOf(s, id) >= 0; if (on) { if (change(G.place(s, id, null), `休む:${who(id).g}`)) { play('put'); renderPanel(); } } else { const e = L.seats.findIndex((_, i) => !s.ring[i] && !G.isRock(s, i)); if (e >= 0) drop(id, e); } },
  change() { const p = placer.plan; if (p?.ok) { if (v.held !== p.spot) { v.held = p.spot; refresh(false, moved(p.id, p.spot)); } } else if (v.held !== undefined) { v.held = undefined; refresh(); } if (p && sel?.god !== p.id) select({ god: p.id }); },
});

// ---- 踊る ----
const VOICE_WORD = { taiko: 'ドン', fue: 'ピーヒョロ', kappa: 'ポチャ', kami: 'ゴロゴロ', ino: 'ドドド', daru: 'ゴロン', mai: 'シャラン', jizo: 'コツン', usa: 'ピョン', yama: 'ヤッホー', tanu: 'ポンポコ', shishi: 'ガブッ', fuku: 'チャリン', kaze: 'ビュー', neko: 'ニャニャ', binbo: 'チーン', yuki: 'キラッ', oni: 'ドカーン', tori: 'コケコッコー', ryu: 'ゴオー' };
let endedAt = -1e9, warned = -1; // 踊りの直後の つづけ打ちと、むかえ忘れの1打めは、踊らない（番は戻せないので）
function doDance() {
  if (busy() || performance.now() - endedAt < 600) return; if (!G.canDance(s)) { play('no'); crowNext(); return; }
  if (s.invites > 0 && G.shownLine(s).length && nextFree() !== 'bench' && warned !== s.turn) { warned = s.turn; play('no'); v.hop = clock; crowSay('まだ 1人 むかえられる。このまま踊るなら、もう1度 太鼓', 'line'); return; }
  sel = null; news = null; past = []; rec.seen.dance = 1; play('start'); v.drumHit = 420; fx.shake(3); note('手番', `踊る:${s.turn + 1}:${v.fore.total}`);
  const before = s; document.body.dataset.busy = ''; $('#undo').hidden = false;
  dance = makeDance(s, { onBeat: beat, onCut: cutRope, onEnd: (after, dd) => endDance(before, after, dd) }); renderPanel(); crowNext();
}
const S = (i) => { const q = L.seats[((i % SEATS) + SEATS) % SEATS]; return { x: q.x, y: q.y - 26 }; };
function beat(b, d) {
  if (!b.act.length) { play('quiet'); return; }
  play('beat', { who: b.who.map((w) => w.as ?? w.g), n: b.n, groove: b.groove }); const fast = d.rate > 1, many = b.n > 5;
  if (b.n >= 3) fx.shake(Math.min(6, b.n * 0.7)); if (b.n >= 6) fx.flashOn('#fff2b0', 0.18, 140);
  b.who.forEach((w, j) => {
    const c = D.COL[w.g], p = S(w.seat), q = L.seats[w.seat]; fx.ring(q.x, q.y, c[0], 34, 300);
    if (w.by !== null && w.by !== undefined) fx.orb(S(w.by), p, c[0], 130, 16);
    if (w.v > 0) fx.pop(w.v, p.x + (p.y > L.mid + 10 ? 40 : 0), p.y - (p.y > L.mid + 10 ? 14 : 46), w.v >= 40 ? 'hot' : 'sm', { ms: 520, vy: p.y > L.mid + 10 ? -8 : -30 });
    fx.dots(q.x, q.y - 4, [c[0], '#fff', '#ffe9b0'], many ? 5 : 9, { v: 74, up: 50, wide: 20 });
    if (!fast && (d.i < 14 || j === 0) && j < 3) { if (p.y > L.mid + 10) fx.say(VOICE_WORD[w.as ?? w.g], p.x + 41, p.y - 26, c[0], { size: 12, ms: 480, vy: -6 }); else fx.say(VOICE_WORD[w.as ?? w.g], p.x + (j % 2 ? 14 : -14), p.y - 60, c[0], { size: 13, ms: 480 }); }
    effect(w, b, p, q, c);
  });
}
function effect(w, b, p, q, c) {
  const k = w.as && GODS[w.as].fx; if (!k) { if (w.as === 'oni') { fx.shake(9); fx.flashOn('#ff8a5c', 0.4, 200); fx.ring(q.x, q.y, '#ff8a5c', 90, 420); } return; }
  const N = [S(w.seat - 1), S(w.seat + 1)], opp = S(w.seat + 6);
  if (k === 'cheer' && !w.gave) return; if (k === 'wet') for (const n of N) { fx.orb(p, n, '#6cd0ff', 190, 24); fx.dots(n.x, n.y, ['#6cd0ff', '#c8f4ff'], 6, { up: 30, v: 40 }); }
  else if (k === 'bolt') { fx.bolt({ x: p.x, y: p.y - 24 }, opp); fx.flashOn('#fff8c0', 0.3, 110); fx.dots(opp.x, opp.y, ['#fff07a', '#fff'], 8); }
  else if (k === 'dash' && w.to !== undefined) { const t = S(w.to); for (let i = 0; i < 5; i++) fx.dots(p.x + ((t.x - p.x) * i) / 5, q.y - 2, ['#e8c8a0', '#b8906c'], 3, { up: 16, v: 26 }); fx.orb(p, t, '#ffb06c', 180, 6); }
  else if (k === 'grow') fx.ring(p.x, p.y, '#ff7a6c', 18 + Math.min(40, Math.log2(w.v + 1) * 5), 360, 1);
  else if (k === 'cheer') for (const n of N) { fx.orb(p, n, '#ff9ad0', 220, 30); fx.dots(n.x, n.y - 14, ['#ff9ad0', '#ffd0ea', '#ff5a5a'], 6, { up: 20, v: 30, g: 60, ms: 800 }); }
  else if (k === 'leap') fx.dots(q.x, q.y, ['#fff', '#d8d0ff'], 10, { up: 60 });
  else if (k === 'echo') for (const r of [26, 44, 62]) fx.ring(p.x, p.y, '#c8f08c', r, 300 + r * 4, 0.8);
  else if (k === 'pack') fx.dots(p.x, p.y - 10, ['#ff6a2c', '#fff', '#ffd24f'], b.n * 2, { v: 90 });
  else if (k === 'luck') fx.dots(p.x, p.y - 20, ['#ffd24f', '#fff6b0', '#d8901c'], 14, { up: 90, v: 60, size: 3, ms: 700 });
  else if (k === 'gust') { for (let i = 0; i < 12; i++) fx.dots(L.cx - 260 + i * 46, L.mid - 30 + (i % 3) * 26, ['#d8fff0', '#90ecd0'], 2, { up: 0, v: 160, dir: 0, spread: 0.3, g: 0, ms: 420 }); }
  else if (k === 'twice') { fx.dots(p.x - 18, p.y - 12, ['#6cc8ff', '#fff'], 4, { up: 30, v: 20, g: -40 }); fx.dots(p.x + 18, p.y - 12, ['#6cc8ff', '#fff'], 4, { up: 30, v: 20, g: -40 }); }
  else if (k === 'beat') fx.pop('+3', p.x, p.y - 62, 'big', { ms: 700 });
  else if (k === 'fresh') for (const n of N) fx.dots(n.x, n.y - 20, ['#e8f8ff', '#fff', '#a8d8ff'], 7, { up: 10, v: 24, g: 40, ms: 800 });
  else if (k === 'wake') { fx.flashOn('#fff', 0.35, 160); fx.shake(5); fx.ring(p.x, p.y, '#fff', 160, 460, 0.6); }
  else if (k === 'rise') fx.dots(p.x, p.y - 10, ['#6cf0e0', '#c8fff4', '#ffd24f'], 14, { up: 140, v: 40, g: -30, ms: 700 });
}
function cutRope(i, p, d) {
  play('cut', cutsOf(s) + d.cut.size); setTimeout(() => play('roll'), 160); fx.shake(7); fx.flashOn('#ffe9a0', 0.35, 200); v.rumble = 620; const q = L.plate(i); note('しめ縄', `切る:${i}:${p.ask}:${p.n}`);
  fx.dots(q.x + 26, q.y + 8, ['#f8dc8c', '#d8a24c', '#fff'], 22, { v: 110, up: 50, wide: 40 }); fx.pop(cutsOf(s) + d.cut.size, q.x + 26, q.y + 4, 'hot', { ms: 900, z: 2, vy: -10 }); const plateArt = { ...v.ropes[i], gift: null, met: false, now: 1 };
  fx.fall((x, y) => D.plate(plateArt, { x, y }, 0, i, {}), q.x, q.y, { vx: i < 4 ? -26 : 26, vy: -90, ms: 1100 });
  if (MASKS[p.gift]) fx.fly(p.gift, { x: q.x + 26, y: q.y + 57 }, { x: L.cx, y: L.mid - 50 }, 900, 30);
  v.ropes[i] = { ...v.ropes[i], cut: 1 };
}
function endDance(before, after, d) {
  s = after; dance = null; endedAt = performance.now(); delete document.body.dataset.busy; const got = after.last.cut.map((i) => before.ropes[i].gift).filter(Boolean), r = after.last, isBest = r.total > (rec.max.total ?? 0) && before.turn > 0;
  addCount(rec, 'dance'); addCount(rec, 'rope', after.last.cut.length); setMax(rec, 'total', r.total); setMax(rec, 'groove', r.groove); setMax(rec, 'peak', r.peak); setMax(rec, 'most', r.most); setMax(rec, 'best', r.best);
  for (let i = 0; i < after.last.cut.length; i++) rec.laps.push([cutsOf(before) + i + 1, Math.round((now() - lapStart) / 1000)]); if (rec.laps.length > 400) rec.laps.splice(0, rec.laps.length - 400);
  news = got.length ? { gifts: got } : null; play(isBest ? 'best' : 'end', after.last.cut.length); if (isBest) fx.say('さいこうの さわぎ！', L.cx, L.mid - 44, '#ffd24f', { size: 18, ms: 1500, vy: -8 });
  note('手番', `おわり:${r.total}:${r.groove}:${r.peak}:切${after.last.cut.length}`);
  if (s.over === 'dawn') { const g = G.grade(s); rec.nights[s.night] = Math.max(rec.nights[s.night] ?? 0, g); addCount(rec, 'dawn'); rec.played[s.night] = Math.min(rec.played[s.night] ?? 99, s.turn); if (whole) (rec.fast ??= {})[s.night] = Math.min(rec.fast[s.night] ?? 1e9, Math.round((now() - lapStart) / 1000)); news = null; setTimeout(() => play('dawn'), 300); note('夜', `明けた:${s.night}:${s.turn}`); fx.shake(9); }
  else if (s.over) { play('late'); note('夜', `明けない:${s.night}:${cutsOf(s)}`); }
  refresh(true); v.foreShown = v.fore.total; persist(); renderPanel(); crowNext();
}

// ---- 立て札（輪の真ん中） ----
function fcDom() { const e = $('#panel .fc'); if (!e || !v.fore) return; e.dataset.up = v.up; e.innerHTML = `${chip('i:sum')}${Math.floor(v.fore.total).toLocaleString('ja-JP')}`; }
const chip = (n, extra = '') => `<i class="pix" style="${partCss(n)}${extra}"></i>`;
const maskI = (m, k = 1) => `<i class="pix" style="width:${2.4 * k}rem;height:${2.4 * k}rem;${maskCss(m)}"></i>`;
const giftHtml = (g) => (MASKS[g] ? `${maskI(g)}<b>${MASKS[g].name}</b>` : `${chip(`i:${g}`)}<b>${GIFTS[g].name}</b>`);
const giftText = (g) => (MASKS[g] ? MASKS[g].when : GIFTS[g].does);
function renderPanel() {
  const el = $('#panel'); if (!s || screen !== 'play') return; let kind = 'none', html = '';
  if (dance) { el.dataset.kind = 'none'; $('#undo').innerHTML = icon('fast'); $('#undo').dataset.act = 'fast'; $('#undo').setAttribute('aria-label', 'はやく おどる'); $('#undo').disabled = false; return; }
  const u = $('#undo'); if (u.dataset.act !== 'undo') { u.dataset.act = 'undo'; u.setAttribute('aria-label', '1つ戻す'); u.innerHTML = icon('undo'); } u.disabled = !past.length || !!s.over; u.hidden = !!s.over;
  const c = sel?.god ? who(sel.god) : null, left = s.ropes.length - cutsOf(s);
  if (s.over === 'dawn') { kind = 'dawn'; const g = G.grade(s), i = NIGHTS.findIndex((n) => n.id === s.night), nx = NIGHTS[i + 1]; html = `<div class="row">${chip(`badge${g - 1}`)}<b>夜が明けた！</b><span>${s.turn}回の踊りで、しめ縄 8本${g < 3 ? `。${GOLD}回までなら 金の日の出` : '。金の日の出！'}</span></div><div class="row">${nx ? `<button class="pb" data-act="night:${nx.id}">つぎは ${nx.name}</button>` : ''}<button class="pb sub" data-act="night:${s.night}">もう一度</button><button class="pb sub" data-act="sky">夜えらび</button></div>`; }
  else if (s.over === 'late') { kind = 'late'; html = `<div class="row"><b>夜が終わる……</b><span>しめ縄が、あと${left}本</span></div><div class="row">${G.canExtend(s) ? `<button class="pb" data-act="extend">夜をのばす　あと${EXTRA}回</button>` : ''}<button class="pb sub" data-act="night:${s.night}">もう一度</button><button class="pb sub" data-act="sky">夜えらび</button></div>`; }
  else if (c) {
    kind = 'god'; const g = GODS[c.g], line = inLine(c.id), e = Math.max(1, g.gen + (G.nightOf(s).rule.gen ?? 0) + s.plus);
    const right = line ? `<button class="pb push" data-act="welcome" ${s.invites ? '' : 'disabled'}>${!s.invites ? 'つぎの番に むかえる' : nextFree() === 'bench' ? '畳で まつ' : '輪へ むかえる'}</button>` : `<span class="masks">${Object.keys(MASKS).map((m, k) => `<button data-act="mask:${m}" aria-label="${MASKS[m].name}" title="${s.masks.includes(m) ? `${MASKS[m].name}：${MASKS[m].when}` : 'まだ持っていないお面'}" aria-pressed="${c.mask === m}" ${s.masks.includes(m) ? '' : 'disabled'}>${maskI(m)}</button>`).join('')}</span>`;
    html = `<span class="fc"></span><header><b>${g.name}</b><span class="st">${chip('i:note')}${g.snd}</span><span class="st">${chip('i:heart')}${e}</span>${right}</header><p data-does>${g.does}</p><p data-when>${line ? 'お面は、むかえてから えらべる。' : `<b>${MASKS[c.mask].name}</b>：${MASKS[c.mask].when}`}</p>`;
  } else if (sel?.rope !== undefined) { const p = s.ropes[sel.rope]; kind = 'rope'; html = `<header>${chip(`i:${p.ask}`)}<b>${ASKS[p.ask].text(p.n.toLocaleString('ja-JP'))}</b></header><p>いまの みこみは ${Math.floor(ASKS[p.ask].of(v.fore)).toLocaleString('ja-JP')}${ASKS[p.ask].unit}</p><p>${p.gift ? `ごほうび　<b>${MASKS[p.gift]?.name ?? GIFTS[p.gift].name}</b>：${giftText(p.gift)}` : 'これで、お日さまが起きる。'}</p>`; }
  else if (news) { kind = 'news'; const g = news.gifts, one = g[g.length - 1]; html = g.length > 2 ? g.slice(-3).map((x) => `<p class="g3">${giftHtml(x)}：${giftText(x)}</p>`).join('') : `<header>${g.map((x) => giftHtml(x)).join('')}<span>${MASKS[one] ? 'の お面を もらった' : 'を もらった'}</span></header>${g.slice(-2).map((x) => `<p>${g.length > 1 ? `${MASKS[x]?.name ?? GIFTS[x].name}：` : ''}${giftText(x)}</p>`).join('')}`; }
  else if (s.turn && s.turn < 3) { kind = 'goal'; html = `<p><b>1度鳴った神さまは、${G.nightOf(s).rule.rest ?? REST}拍 休む。</b></p><p>休んでいる間を、ほかの神さまで つなごう。</p>`; }
  else if (!s.turn) { kind = 'goal'; html = `<p><b>${GOAL}</b></p><div class="row">${chip('i:sum')}1拍ごとに ${chip('i:note')}音 × ${chip('i:kind')}そろったお面の種類 × ${chip('i:beat')}何拍め を足す</div>`; }
  else { kind = 'none'; }
  el.dataset.kind = kind; el.innerHTML = html; fcDom();
}
// お面に乗せている間は、そのお面にした時の みこみ
$('#panel').addEventListener('pointerover', (e) => { const b = e.target.closest('[data-act^="mask:"]'); if (!b || b.disabled || !sel?.god || e.pointerType === 'touch') return; const m = b.dataset.act.slice(5), t = G.wear(s, sel.god, m); refresh(false, t); const w = $('#panel [data-when]'); if (w) w.innerHTML = `<b>${MASKS[m].name}</b>：${MASKS[m].when}`; });
$('#panel').addEventListener('pointerout', (e) => { if (e.target.closest('[data-act^="mask:"]') && s && !dance && !s.over) { refresh(); const c = sel?.god && who(sel.god), w = $('#panel [data-when]'); if (c?.mask && w) w.innerHTML = `<b>${MASKS[c.mask].name}</b>：${MASKS[c.mask].when}`; } });

// ---- からす：次に触る所へ飛んで、1行だけ言う ----
let said = null;
function crowSay(text, where) { said = { text, at: where }; place1(); }
function crowNext() {
  if (!s || screen !== 'play') return; if (dance || s.over) { said = { text: '', at: s.over ? 'sun' : 'sky' }; place1(); return; }
  const t = G.nextTask(s), ring = s.ring.filter(Boolean).length; let text = t.text, where = t.at;
  if (t.at === 'line') text = s.turn === 0 && ring === 3 ? 'まずは、神さまを1人 ひっぱって、空いた席へ' : s.invites > 1 ? `神さまを、あと${s.invites}人 むかえられる` : '列から、神さまを1人 輪へ むかえよう';
  else if (t.at === 'drum') {
    const hot = v.ropes.filter((p) => p.met).length;
    if (!rec.seen.dance) text = '太鼓を打つと、踊りが はじまる'; else if (s.masks.length > 1 && !rec.seen.mask) { text = '輪の神さまを押して、お面を かえよう。ちがうお面が そろうと 倍に'; where = 'god'; } else if (!hot && !rec.seen.move && s.turn > 1) { text = '席は、なんどでも かえられる。巻物の数を 見くらべて'; where = 'god'; } else text = hot ? `絵馬が ${hot}まい 光った！　太鼓を打てば 切れる` : fell ? 'さわぎが へった。戻すか、席やお面を かえてみよう' : '席やお面を かえるか、このまま 太鼓を打つ';
  }
  said = { text, at: where }; place1(); fell = false;
}
function place1() {
  if (!L || !said) return; const b = $('#bubble'); v.crowTo = { x: st.W - 46, y: L.perch }; v.pointAt = said.text ? said.at : null; if (b.textContent !== said.text) b.textContent = said.text; b.style.right = rem(66); b.style.top = rem(L.perch - 17);
}

// ---- 置き場を決める ----
function relayout() {
  fit($('#cv'), $('#root')); L = layout(st.W, st.H); placer.snap(); const d = L.drum; put($('#drum'), d.x + 6, d.y + 2, 80, 78); put($('#undo'), st.W - 54, d.y - 28);
  [...$('#side').children].forEach((b, i) => put(b, L.side(i).x - 3, L.side(i).y)); put($('#panel'), L.cx - 194, L.panel, 388, 44); L.plateBox = [...Array(8)].map((_, i) => L.plate(i));
  $('#plates').innerHTML = L.plateBox.map((q, i) => `<button data-act="rope:${i}" data-rope="${i}" style="left:${rem(q.x - 1)};top:${rem(q.y)}"></button>`).join(''); if (screen === 'title') titleDom(); place1(); v.crow = { x: v.crowTo?.x ?? 0, y: v.crowTo?.y ?? 0 }; dirty = true;
}
function platesDom() { document.querySelectorAll('#plates button').forEach((b, i) => { const p = s.ropes[i]; b.hidden = !!p.cut; b.setAttribute('aria-label', `しめ縄：${ASKS[p.ask].text(p.n)}`); }); }

// ---- はじまりの画面 ----
const moonAt = (i) => ({ x: L.cx + (i - 3) * 58, y: 84 + Math.floor((st.H - 328) * 0.2) - Math.round(Math.cos((i - 3) * 0.42) * 12) });
function titleDom() {
  if (!L || !pick) return; const el = $('#title'), n = openNights(), N = NIGHTS.find((x) => x.id === pick), on = s && !s.over && s.night === pick, my = moonAt(0).y;
  el.innerHTML = `${NIGHTS.map((x, i) => { const q = moonAt(i); return `<button class="moonb" data-act="moon:${x.id}" aria-label="${x.name}" aria-pressed="${x.id === pick}" style="left:${rem(q.x - 22)};top:${rem(q.y - 21)}" ${i < n ? '' : 'disabled title="前の夜が明けると ひらく"'}></button>`; }).join('')}
    <div class="night" style="top:${rem(my + 24)}">${N.name}<small>${N.note}</small></div>
    <button class="fireb" data-act="light" aria-label="かがり火をつける" style="left:${rem(L.fire.x - 30)};top:${rem(L.fire.y - 52)}"></button>
    <button class="pb go" data-act="light" style="left:${rem(L.cx)};top:${rem(L.fire.y + 14)}">${on ? `つづきから　あと${G.left(s)}回` : 'かがり火をつける'}</button>${on && s.turn ? `<button class="pb sub again" data-act="again" style="left:${rem(L.cx + 78)};top:${rem(L.fire.y + 16)}">はじめから</button>` : ''}
    ${meet(pick).map((g, i) => { const q = L.seats[[3, 9, 4][i]]; return `<div class="neu" style="left:${rem(q.x)};top:${rem(q.y + 6)}">${GODS[g].name}</div>`; }).join('')}
    <div class="goal" style="top:${rem(Math.min(st.H - 26, L.bot + 26))}">${GOAL}</div>`;
}
function light() { if (v.lit) return; play('fire'); v.lit = 1; const on = s && !s.over && s.night === pick; if (on) { note('盤', `続き:${s.night}:${s.seed}`); lapStart = now(); whole = false; setTimeout(() => { go('play'); refresh(true); renderPanel(); crowNext(); platesDom(); }, TEST ? 0 : 620); } else setTimeout(() => { startNight(pick); renderPanel(); crowNext(); platesDom(); }, TEST ? 0 : 620); }

// ---- 押した時 ----
const nextFree = () => { const o = [1, 11, 2, 10, 0, 3, 9, 4, 8, 5, 7, 6]; return o.find((i) => !s.ring[i] && !G.isRock(s, i)) ?? 'bench'; };
document.addEventListener('click', (e) => {
  wake(); const el = e.target.closest('[data-act]'); if (!el || el.disabled) return; const [a, x] = el.dataset.act.split(':');
  if (a === 'dance') doDance(); else if (a === 'fast') { if (dance) dance.rate = 5; } else if (a === 'undo') undo(); else if (a === 'help') { play('scroll'); openHelp(rec); } else if (a === 'book') { play('scroll'); openBook(sel?.god ? who(sel.god).g : null, { rec }); }
  else if (a === 'settings') { play('scroll'); openSettings({ settings, setAudio, saveSettings, getState: () => s, onImport(o) { s = o; persist(); go('play'); refresh(true); renderPanel(); crowNext(); platesDom(); }, onReset() { wipe(); s = null; rec = { counts: {}, max: {}, playSec: 0, laps: [], nights: {}, seen: {}, played: {} }; saveRecords(rec); pick = null; go('title'); } }); }
  else if (a === 'sky') { play('tap'); persist(); pick = null; fx.clear(); v.dawn = 0; if (s?.over === 'dawn') { const i = NIGHTS.findIndex((n) => n.id === s.night); pick = NIGHTS[Math.min(NIGHTS.length - 1, i + 1)].id; } go('title'); }
  else if (a === 'moon') { play('tap'); pick = x; titleDom(); } else if (a === 'light') light(); else if (a === 'again') { play('tap'); if (el.dataset.sure) startNight(pick), renderPanel(), crowNext(), platesDom(); else { el.dataset.sure = 1; el.textContent = 'もう1度おす'; } }
  else if (a === 'night') { play('ok'); startNight(x); renderPanel(); crowNext(); platesDom(); } else if (a === 'extend') { play('ok'); s = G.extend(s); past = []; refresh(true); persist(); renderPanel(); crowNext(); }
  else if (a === 'welcome') { if (sel?.god && inLine(sel.god)) drop(sel.god, nextFree()); } else if (a === 'mask') { if (sel?.god) wearMask(sel.god, x); }
  else if (a === 'rope') { play('tap'); select({ rope: Number(x) }); note('盤', `絵馬:${x}`); }
});
$('#plates').addEventListener('pointerover', (e) => { const b = e.target.closest('[data-rope]'); if (!b || busy() || e.pointerType === 'touch') return; v.pointRope = Number(b.dataset.rope); });
$('#plates').addEventListener('pointerout', () => { v.pointRope = null; });
document.addEventListener('keydown', (e) => {
  if (dialogOpen() || e.repeat || e.ctrlKey || e.metaKey) return; const typing = document.activeElement?.matches('input, textarea');
  if (typing) return; if (screen === 'play') { if (e.key === ' ' || e.key === 'Enter') { if (document.activeElement?.matches('button') && document.activeElement !== $('#drum')) return; e.preventDefault(); wake(); if (dance) dance.rate = 5; else doDance(); } else if (e.key === 'z' || e.key === 'Z') undo(); else if (e.key === 'Escape') select(null); }
});
addEventListener('resize', relayout);

// ---- 毎フレーム ----
// 選んだ神さまは、列から1歩 前へ
const home = () => { const m = new Map(); if (!s) return m; const ring = dance ? dance.ring : s.ring.map((c) => c?.id ?? null); ring.forEach((id, i) => { if (id !== null) m.set(id, { ...L.seats[i], spot: i, z: L.seats[i].y }); }); const shift = dance ? 0 : 0; G.shownLine(s).forEach((c, i) => { const q = L.line[i + shift]; m.set(c.id, { x: q.x + (sel?.god === c.id && !dance ? 18 : 0), y: q.y, spot: 'line', z: q.y - 0.5 }); }); s.bench.forEach((c, i) => { const q = L.bench(i, s.bench.length); m.set(c.id, { x: q.x, y: q.y, spot: 'bench', z: q.y }); }); return m; };
function linksOf(c, i) {
  if (!c || i < 0) return []; const a = (k) => ((k % SEATS) + SEATS) % SEATS, l = [], In = (k) => l.push({ from: a(k), to: i, kind: 'in' }), Out = (k) => l.push({ from: i, to: a(k), kind: 'out' });
  if (c.mask === 'hyo') { In(i - 1); In(i + 1); } if (c.mask === 'kit') { In(i - 2); In(i + 2); } if (c.mask === 'ten') In(i + 6); if (c.mask === 'sar') In(i - 1);
  const f = GODS[c.g].fx; if (f === 'wet' || f === 'cheer' || f === 'fresh') { Out(i - 1); Out(i + 1); } if (f === 'bolt' || f === 'leap') Out(i + 6); if (f === 'dash') { for (let k = 1; k < SEATS; k++) if (s.ring[a(i + k)]) { Out(i + k); break; } } if (f === 'copy') In(i - 1); return l;
}
function drawPlay(t, dt) {
  const g = st.g, o = fx.offset(); g.save(); g.translate(o.x, o.y);
  const cuts = cutsOf(s) + (dance ? dance.cut.size : 0), k = Math.min(1, dt / 260); v.open += ((s.over === 'dawn' ? 1.9 : cuts / 8) - v.open) * k; v.dawn += ((s.over === 'dawn' ? 1 : (cuts / 8) * 0.42) - v.dawn) * Math.min(1, dt / 700); v.left = 8 - cuts; v.rumble -= dt; v.drumHit -= dt; v.foreShown += (v.fore.total - v.foreShown) * Math.min(1, dt / 60); if (Math.abs(v.fore.total - v.foreShown) < 1) v.foreShown = v.fore.total;
  if (s.over === 'dawn') v.sunY = Math.min(1, v.sunY + dt / 2600); v.dance = dance; v.selId = sel?.god ?? null; v.ringIds = dance ? dance.ring : s.ring.map((c) => c?.id ?? null);
  const plan = placer.plan; v.spot = plan?.ok && typeof plan.spot === 'number' ? plan.spot : null; v.glowSeats = !!plan || (!dance && !s.over && s.invites > 0 && s.turn < 2); v.urge = !s.invites && !past.length;
  D.scenery(v, L, t); if (s.over === 'dawn') { const q = D.ez(v.sunY); part(Math.floor(t / 420) % 2 ? 'sunUp' : 'sunUp2', L.cx - 54, L.cave.y - 52 - q * (L.cave.y - 34)); }
  D.ropes(v, L, t); D.door(v, L, t); D.plates(v, L, t);
  part('torii', -8, L.bot - 178); D.floor(v, L, t); const panelOn = $('#panel').dataset.kind !== 'none'; if (!dance && !panelOn) D.bonfire(L, t); else if (dance) { v.fire += dt; }
  part('mat', L.mat.x, L.mat.y); const sc = sel?.god && !dance ? who(sel.god) : null, si = sc ? (plan?.ok && plan.id === sc.id && typeof plan.spot === 'number' ? plan.spot : G.seatOf(s, sc.id)) : -1; if (sc?.mask) D.links(linksOf(sc, si), L, t);
  // 神さま
  const H = home(), list = []; placer.keep(H.keys()); for (const id of pos.keys()) if (!H.has(id)) pos.delete(id);
  for (const [id, h] of H) { const p = placer.at(id, h.x, h.y); pos.set(id, { x: p.x, y: p.y, hx: h.x, hy: h.y, z: h.z, spot: h.spot }); list.push({ id, ...p, ...{ z: p.held ? 9e3 : h.z, spot: h.spot } }); }
  list.sort((a, b) => a.z - b.z); const next = dance && dance.i + 1 < dance.r.beats.length ? dance.r.beats[dance.i + 1] : null, b = dance?.beat, len = dance ? beatMs(Math.max(0, dance.i)) : 0;
  let told = false; for (const q of list) {
    if (!told && q.z > L.mid) { told = true; D.formula(v, L, t); }
    const c = who(q.id); if (!c) continue; const on = typeof q.spot === 'number'; let pose = Math.floor((t + q.id * 170) / 560) % 2 ? 'a' : 'b', up = 0, nap = 0, mask = c.mask ?? null;
    if (dance && on) { mask = dance.mask[q.id]; const w = b?.who?.find((x) => x.id === q.id); if (w && dance.since < len * 0.72) { pose = 'act'; up = Math.sin(Math.min(1, dance.since / (len * 0.72)) * Math.PI) * (w.as === 'usa' ? 26 : 14); } else if (next?.who?.some((x) => x.id === q.id) && dance.since > len * 0.45) pose = 'ready'; else if (dance.energy[q.id] === 0) pose = 'tired'; else if (b?.rest?.[q.id]) { pose = 'ready'; nap = b.rest[q.id]; } else pose = Math.floor(dance.i / 1) % 2 ? 'a' : 'step'; }
    else if (s.over === 'dawn') { pose = Math.floor((t + q.id * 210) / 420) % 2 ? 'act' : 'a'; up = pose === 'act' ? 9 * Math.abs(Math.sin((t + q.id * 210) / 134)) : 0; } else if (s.over === 'late') pose = 'tired'; else if (q.spot === 'line' && !s.invites) pose = 'ready'; if (q.spot === 'line' && v.hop && t - v.hop < 700) up = Math.abs(Math.sin((t - v.hop) / 111)) * 12;
    D.drawGod({ ...q, kind: c.g, pose, mask, lift: up, held: q.held, sel: sel?.god === q.id }, t);
    if (nap) D.rest(q.x, q.y - 66, nap); else if (on && !dance && !s.over && !q.held && v.canDance && !v.rings.has(q.id)) D.mute(q.x - 27, q.y - 56);
    if (on && !q.held) { const gen = Math.max(1, GODS[c.g].gen + (G.nightOf(s).rule.gen ?? 0) + s.plus); D.pips(q.x, q.y + 3, dance ? dance.energy[q.id] ?? gen : gen, gen); }
  }
  if (plan?.swap && plan.ok) { const h = plan.from; const c = who(plan.swap), to = typeof h === 'number' ? L.seats[h] : null; if (c && to) god(c.g, 'step', to.x, to.y, { a: 0.5, mask: c.mask }); }
  if (!told) D.formula(v, L, t); fx.draw(); D.roll(v, L, t); D.drum(v, L, t);
  // 岩の中から、お日さまの いびき（しめ縄が減るほど、眠りが浅くなる）
  if (!dance && !s.over && t - (v.snore ?? 0) > 3600) { v.snore = t; const k = cutsOf(s); fx.say(k < 3 ? 'ぐう…' : k < 6 ? 'むにゃ…' : 'んん…？', L.cave.x - 34, L.cave.y - 18, '#ffe9a0', { size: 13, ms: 1900, vy: -12 }); }
  // からす
  if (plan) { const h = pos.get(plan.id); if (h) D.near(h.x, h.y - 78, v.fore.total, v.up, plan.ok && plan.spot !== null); }
  if (v.pointAt && !dance && !s.over && !plan) { const T = { line: [L.line[0].x, L.line[4].y - 66], start: [L.seats[0].x, L.seats[0].y - 40], drum: [L.drum.x + 80, L.drum.y + 4], god: [L.seats[0].x, L.seats[0].y - 66] }[v.pointAt]; if (T) D.pointer(T[0], T[1], t); }
  if (v.crowTo) { const cr = v.crow, dx = v.crowTo.x - cr.x, dy = v.crowTo.y - cr.y, far = Math.hypot(dx, dy); const m = Math.min(1, dt / 190); cr.x += dx * m; cr.y += dy * m; part(far > 6 ? `crow${1 + (Math.floor(t / 90) % 3)}` : 'crow0', cr.x - 18, cr.y - 26 - (far > 6 ? 6 : Math.abs(Math.sin(t / 500)) * 1.5), { flip: true }); }
  $('#bubble').style.visibility = said?.text ? 'visible' : 'hidden'; if (s.over === 'dawn' && Math.random() < dt / 260) fx.confetti(3); fx.drawFlash(); g.restore();
}
// 暗がりに立つ12人：えらんだ夜に来る神さま。はじめての神さまは、奥の目立つ席へ
const meet = (id) => (id === 'first' ? NIGHTS[0].start : fresh(id)); // はじめの夜は、輪にいる3人
const castOf = (id) => { const f = meet(id), N = NIGHTS.find((n) => n.id === id), l = [...new Set([...N.pool, ...NIGHTS[0].pool, ...Object.keys(GODS)])].filter((g) => !f.includes(g)), r = Array(12).fill(null); f.slice(0, 2).forEach((g, i) => { r[[3, 9][i]] = g; }); if (f[2]) r[4] = f[2]; for (let i = 0; i < 12; i++) r[i] ??= l.shift(); return r; };
let dark = null;
function drawTitle(t, dt) {
  const g = st.g; v.over = null; v.left = 8; v.moonAt = undefined; v.dance = null; v.starts = [0]; v.rocks = []; v.ringIds = []; v.spot = null; v.glowSeats = false; v.open += (0 - v.open) * 0.1; v.dawn = 0;
  D.scenery(v, L, t); D.door(v, L, t); D.floor(v, L, t); const cast = castOf(pick), neu = meet(pick), o = L.seats.map((q, i) => ({ ...q, g: cast[i], i })).sort((a, b) => a.y - b.y); for (const q of o) D.drawGod({ id: q.g, x: q.x, y: q.y, pose: Math.floor((t + q.i * 190) / 620) % 2 ? 'a' : 'b' }, t);
  // 暗さ：火がつくと、まるく晴れる
  v.fire = v.lit ? v.fire + dt : 0; dark ??= document.createElement('canvas'); if (dark.width !== st.W || dark.height !== st.H) { dark.width = st.W; dark.height = st.H; } const q = dark.getContext('2d'); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, st.W, st.H); q.globalAlpha = 0.88; q.fillStyle = '#0c0922'; q.fillRect(0, 0, st.W, st.H); q.globalAlpha = 1; q.globalCompositeOperation = 'destination-out';
  if (v.lit) { const r = 30 + (v.fire / 600) ** 2 * 520; for (const [m, a] of [[1, 0.5], [0.82, 0.6], [0.64, 1]]) { q.globalAlpha = a; q.beginPath(); q.ellipse(L.fire.x, L.fire.y - 10, r * m, r * m * 0.7, 0, 0, 7); q.fill(); } } else for (const p of o) if (neu.includes(p.g)) for (const [m, a] of [[1, 0.35], [0.75, 0.55]]) { q.globalAlpha = a; q.beginPath(); q.ellipse(p.x, p.y - 26, 42 * m, 40 * m, 0, 0, 7); q.fill(); } q.globalAlpha = 1; g.drawImage(dark, 0, 0);
  if (!v.lit || v.fire < 260) for (const p of o) { if (neu.includes(p.g)) continue; const bl = Math.sin(t / 900 + p.i * 2.3) > 0.94; if (bl) continue; const big = ['ino', 'daru', 'shishi'].includes(p.g), y = p.y - (big ? 26 : 34), w = big ? 8 : 6, c = ['#ffe070', '#ff9a6c', '#9cf0ff', '#ffd0ea', '#c8ff9c'][p.i % 5]; g.fillStyle = c; for (const k of [-1, 1]) { g.fillRect(Math.round(p.x + k * w) - 1, y, 3, 3); g.fillStyle = '#fff'; g.fillRect(Math.round(p.x + k * w) - 1, y, 1, 1); g.fillStyle = c; } }
  // 薪と、題字と、月
  if (v.lit) D.bonfire(L, t); else { g.globalAlpha = 0.5 + 0.3 * Math.sin(t / 380); fx.oval(L.fire.x, L.fire.y - 4, 30, 11, '#ffb04c', 1); g.globalAlpha = 1; g.save(); g.beginPath(); g.rect(L.fire.x - 24, L.fire.y - 11, 48, 16); g.clip(); part('fire0', L.fire.x - 24, L.fire.y - 46); g.restore(); if (Math.random() < dt / 300) fx.dots(L.fire.x, L.fire.y - 10, ['#ffb04c', '#ff7a3c'], 1, { v: 8, up: 24, g: -10, ms: 1200, wide: 20 }); }
  const hop = (i) => 0; part('title', L.cx - 146, 4 + Math.floor((st.H - 328) * 0.08) + hop(0)); const n = openNights(); NIGHTS.forEach((N, i) => { const p = moonAt(i), on = i < n; if (N.id === pick) { g.globalAlpha = 0.35 + 0.15 * Math.sin(t / 300); g.fillStyle = '#fff2b0'; g.beginPath(); g.arc(p.x, p.y, 20, 0, 7); g.fill(); g.globalAlpha = 1; } part(`moon${i}`, p.x - 15, p.y - 15, { a: on ? 1 : 0.22 }); if (rec.nights[N.id]) part(`badge${rec.nights[N.id] - 1}`, p.x + 5, p.y + 4); });
  fx.draw(); fx.drawFlash();
}
let clock = 0, saveIn = 5000;
loop((dt) => {
  if (document.hidden && !TEST) return; clock += dt; fx.step(dt); if (!L) return; if (dance) dance.step(dt); st.g.setTransform(st.k, 0, 0, st.k, 0, 0); st.g.imageSmoothingEnabled = false; st.g.clearRect(0, 0, st.W, st.H);
  if (screen === 'title') drawTitle(clock, dt); else drawPlay(clock, dt); hayashi(clock, !!dance); if (screen === 'play' && dirty) { platesDom(); dirty = false; }
  rec.playSec += dt / 1000; saveIn -= dt; if (saveIn <= 0) { saveIn = 5000; if (!TEST) saveRecords(rec); }
});

// ---- 確かめの場面（?test=名前） ----
const setup = (id, seed, seats, extra = {}) => { startNight(id, seed); const ring = Array(12).fill(null); let n = 100; for (const [i, g, m] of seats) ring[i] = { id: n++, g, mask: m }; s = { ...s, ring, ...extra }; rec.seen = { dance: 1, mask: 1, move: 1 }; refresh(true); renderPanel(); crowNext(); platesDom(); };
const FULL = [[0, 'taiko', 'hyo'], [1, 'kappa', 'kit'], [2, 'mai', 'ten'], [3, 'fue', 'sar'], [4, 'daru', 'hyo'], [5, 'jizo', 'oka'], [6, 'kami', 'shi'], [7, 'usa', 'kit'], [8, 'shishi', 'oki'], [9, 'ino', 'hyo'], [10, 'mai', 'ten'], [11, 'fue', 'oni']];
const cutTo = (k, turn) => ({ ropes: s.ropes.map((p, i) => (i < k ? { ...p, cut: i + 1 } : p)), masks: ['hyo', 'kit', 'ten', 'sar', 'shi', 'oka', 'oki'].slice(0, k + 1), turn });
scene('start', 'はじまり', () => { s = null; rec = { counts: {}, max: {}, playSec: 0, laps: [], nights: {}, seen: {}, played: {} }; pick = null; go('title'); });
scene('sky', '夜えらび（全部ひらいた時）', () => { s = null; rec.nights = Object.fromEntries(NIGHTS.map((n, i) => [n.id, 1 + (i % 3)])); pick = 'omisoka'; go('title'); });
scene('snow', '夜えらび（雪の夜。新しい神さまが見える）', () => { s = null; rec.nights = { first: 3, rocks: 2, twin: 1 }; pick = 'snow'; go('title'); });
scene('first', 'はじめの番', () => { rec.seen = {}; startNight('first', 5); renderPanel(); crowNext(); platesDom(); });
scene('play', '遊んでいる所', () => { setup('first', 3, FULL.slice(0, 8)); Object.assign(s, cutTo(3, 5)); s.invites = 0; refresh(true); select({ god: 102 }); crowNext(); });
scene('moved', '席をかえた後', () => { setup('first', 3, FULL.slice(0, 8)); Object.assign(s, cutTo(3, 5)); s.invites = 0; refresh(true); change(G.place(s, 107, 10), 'x'); renderPanel(); crowNext(); });
scene('full', '輪がいっぱい', () => { setup('first', 3, FULL); Object.assign(s, cutTo(6, 9)); s.invites = 0; s.bench = [{ id: 90, g: 'usa', mask: 'hyo' }, { id: 91, g: 'jizo', mask: 'hyo' }]; refresh(true); renderPanel(); crowNext(); });
scene('rope', '絵馬を見ている所', () => { setup('omisoka', 8, FULL); s.invites = 0; refresh(true); select({ rope: 7 }); crowNext(); });
scene('news', 'ごほうび', () => { setup('first', 3, FULL.slice(0, 5)); Object.assign(s, cutTo(3, 4)); refresh(true); news = { gifts: ['kit', 'ten', 'sar'] }; renderPanel(); crowNext(); });
scene('dance', '踊っている所', () => { setup('first', 3, FULL); Object.assign(s, cutTo(4, 8)); s.invites = 0; refresh(true); doDance(); });
scene('rocks', '岩の夜', () => { startNight('rocks', 4); renderPanel(); crowNext(); platesDom(); });
scene('late', '夜が終わった所', () => { setup('first', 3, FULL); Object.assign(s, cutTo(6, 12)); s.invites = 1; s.over = 'late'; refresh(true); renderPanel(); crowNext(); });
scene('dawn', '夜が明けた所', () => { setup('first', 3, FULL); Object.assign(s, cutTo(8, 10)); s.over = 'dawn'; refresh(true); v.open = 1.8; v.dawn = 0.9; renderPanel(); crowNext(); });
scene('long', '一番大きい数（はみ出しの確かめ）', () => { setup('omisoka', 8, FULL.map(([i]) => [i, i % 2 ? 'mai' : 'daru', ['oka', 'hyo', 'oki'][i % 3]])); s.invites = 2; s.plus = 1; s.masks = Object.keys(MASKS); refresh(true); v.fore.total = v.foreShown = 88888888; select({ god: 101 }); });
scene('help', '遊び方', () => { startNight('first', 5); renderPanel(); return () => openHelp(rec); });
scene('book', '神さま帖', () => { startNight('first', 5); renderPanel(); return () => openBook('kappa', { rec }); });
scene('masks', 'お面の帖', () => { startNight('first', 5); renderPanel(); return () => openBook(null, { rec, tab: 'mask' }); });
scene('ropes', '注文の帖', () => { startNight('first', 5); renderPanel(); return () => openBook(null, { rec, tab: 'rope' }); });
scene('record', '記録', () => { startNight('first', 5); renderPanel(); rec = { counts: { dance: 9999, rope: 9999, dawn: 999, invite: 9999, night: 999 }, max: { total: 888888888, groove: 108, peak: 12, most: 99, best: 88888888 }, playSec: 359999, laps: [[1, 60]], nights: { first: 3, rocks: 2, twin: 1 }, seen: {}, played: { first: 7, rocks: 11, twin: 15 }, fast: { first: 723, rocks: 1410, twin: 3725 } }; return () => openBook(null, { rec, tab: 'rec' }); });
scene('settings', '設定', () => { startNight('first', 5); renderPanel(); return () => openSettings({ settings, setAudio, saveSettings, getState: () => s, onImport() {}, onReset() {} }); });

// ---- 始める ----
await loadArt();
[['#undo', 'undo'], ['[data-act=help]', 'help'], ['[data-act=book]', 'book'], ['[data-act=settings]', 'gear'], ['#side [data-act=sky]', 'sky']].forEach(([q, n]) => { $(q).innerHTML = icon(n); });
relayout(); window.__go = (name) => { closeDialog('go'); fx.clear(); dance = null; delete document.body.dataset.busy; sel = null; news = null; v.lit = 0; const f = SCENES[name].setup(); f?.(); place1(); };
if (TEST && SCENES[SCENE]) window.__go(SCENE); else go('title');
if (!TEST) startPlaylog();
window.__scenes = Object.entries(SCENES).map(([name, x]) => ({ name, note: x.note }));
// 道具から見る：状態と、canvas の中の物の場所（画面の px）
window.__game = { get s() { return s; }, get dance() { return dance; }, get v() { return v; }, get rec() { return rec; }, get L() { return L; }, pos, st, G, set(f) { s = f(s); refresh(true); renderPanel(); crowNext(); platesDom(); }, say: () => (s ? G.nextTask(s).text : '夜をえらぶ') };
window.__ready = true;
