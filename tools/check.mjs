// 押して通す確かめ（手順13）。本物のブラウザ（画面なし）で、人と同じマウスの動きだけで、始める・むかえる・動かす・外す・戻す・踊る・続きから・消す を通す。
// node tools/check.mjs（合わない所があれば終わりの番号が 1）
import { launch, attach, sleep } from './cdp.mjs';
import { serve } from './serve.mjs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spots } from './ops.mjs';
const server = await serve(5392), conn = await launch({ headless: true, port: 9392, userDataDir: join(tmpdir(), `pc-${Date.now()}`) }), errors = [], bad = [];
const ok = (name, v, more = '') => { console.log(`${v ? '○' : '×'} ${name}${v ? '' : `　${more}`}`); if (!v) bad.push(name); };
try {
  const { targetId } = await conn.send('Target.createTarget', { url: 'about:blank' }), p = await attach(conn, targetId); await p.send('Runtime.enable'); await p.send('Emulation.setDeviceMetricsOverride', { width: 1366, height: 657, deviceScaleFactor: 1, mobile: false });
  conn.on((m) => { if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description); if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map((a) => a.value).join(' ')); });
  const J = async (e) => JSON.parse(await p.evaluate(`JSON.stringify(${e})`)), S = (e) => J(`(() => { const s = window.__game.s, G = window.__game.G; return ${e}; })()`);
  const open = async (q) => { await p.send('Page.navigate', { url: `http://localhost:5392/${q}` }); await sleep(100); for (let i = 0; i < 80 && !(await p.evaluate('window.__ready === true').catch(() => false)); i++) await sleep(50); await sleep(150); };
  const at = async (q) => { if (typeof q === 'object') return q; if (q[0] === '@') return (await J(`(${spots})()`))[q.slice(1)]; const r = await J(`(() => { const e = document.querySelector(${JSON.stringify(q)}); if (!e) return null; const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, t = document.elementFromPoint(x, y); return { x, y, w: r.width, off: !!e.disabled, over: !(t && (e.contains(t) || t.contains(e))) }; })()`); if (!r || !r.w || r.off || r.over) throw new Error(`押せない：${q} ${JSON.stringify(r)}`); return r; };
  const mouse = (type, q, down = 0, button = 'left') => p.send('Input.dispatchMouseEvent', { type, x: q.x, y: q.y, button: type === 'mouseMoved' && !down ? 'none' : button, buttons: down, clickCount: 1 });
  const click = async (q, button = 'left') => { const a = await at(q); await mouse('mouseMoved', a); await mouse('mousePressed', a, button === 'left' ? 1 : 2, button); await mouse('mouseReleased', a, 0, button); await sleep(60); };
  const drag = async (q, r) => { const a = await at(q), b = await at(r); await mouse('mouseMoved', a); await mouse('mousePressed', a, 1); for (let i = 1; i <= 6; i++) { await mouse('mouseMoved', { x: a.x + ((b.x - a.x) * i) / 6, y: a.y + ((b.y - a.y) * i) / 6 }, 1); await sleep(12); } await sleep(380); await mouse('mouseReleased', b); await sleep(60); };
  const key = async (k, code) => { await p.send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: code === 'Escape' ? 27 : code === 'Space' ? 32 : 90 }); await p.send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code }); await sleep(60); };
  const seat = (i) => J(`(() => { const g = window.__game, q = g.L.seats[${i}]; return { x: q.x * g.st.s, y: (q.y - 26) * g.st.s }; })()`), has = (q) => p.evaluate(`!!document.querySelector(${JSON.stringify(q)})`), said = () => J('document.querySelector("#bubble").textContent');
  const danced = async (n) => { for (let i = 0; i < 100; i++) { if ((await S('s.turn')) >= n && !(await p.evaluate('!!window.__game.dance'))) return true; await sleep(100); } return false; };

  await open('?test=start'); ok('目当ての文が、始めの画面に出ている', (await J('document.body.innerText')).includes('岩戸のしめ縄を8本ぜんぶ切って'));
  await click('.go'); await sleep(200); ok('かがり火をつけると、夜が始まる', (await S('s.turn')) === 0 && (await J('document.body.dataset.screen')) === 'play');
  ok('まず列を指す', /神さま/.test(await said()), await said()); await drag('@列の神さま', '@空いた席'); ok('ひっぱって むかえられる', (await S('s.invites')) === 0 && (await S('s.ring.filter(Boolean).length')) === 4);
  ok('つぎに太鼓を指す', /太鼓/.test(await said()), await said()); await drag('@列の神さま', '@空いた席'); ok('2人めは むかえられない', (await S('s.ring.filter(Boolean).length')) === 4);
  await click('#undo'); await sleep(260); ok('1つ戻すと、列へ帰る', (await S('s.invites')) === 1 && (await S('s.ring.filter(Boolean).length')) === 3); await click('@列の神さま'); await click('[data-act=welcome]'); ok('押して「輪へ むかえる」でも入る', (await S('s.invites')) === 0);
  await drag(await seat(1), await seat(5)); ok('席をかえられる', !!(await S('s.ring[5]')) && !(await S('s.ring[1]'))); const a = await S('[s.ring[5].id, s.ring[0].id]'); await drag(await seat(5), await seat(0)); const b = await S('[s.ring[5].id, s.ring[0].id]'); ok('重ねると入れかわる', a[0] === b[1] && a[1] === b[0]);
  await click(await seat(5), 'right'); ok('右クリックで休み場へ', (await S('s.bench.length')) === 1); await key('z', 'KeyZ'); ok('Z で戻る', (await S('s.bench.length')) === 0); const before = await S('JSON.stringify(s.ring)'); await click(await seat(8)); ok('空いた席を押しても、何も動かない', (await S('JSON.stringify(s.ring)')) === before);
  await click('#drum'); await sleep(200); ok('太鼓を打つと踊る', await p.evaluate('!!window.__game.dance')); await click('#undo'); ok('踊りが終わると、つぎの番', await danced(1)); ok('むかえられる人数が もどる', (await S('s.invites')) >= 1);
  await key(' ', 'Space'); ok('スペースでも踊れる', await p.evaluate('!!window.__game.dance')); await click(await seat(8)); ok('踊りの間に押すと、早送り', (await p.evaluate('window.__game.dance?.rate ?? 9')) > 1); await danced(2);
  await p.evaluate(`window.__game.set((s) => ({ ...s, ropes: s.ropes.map((r, i) => ({ ...r, ask: 'sum', n: i < 2 ? 1 : 1e12 })) }))`); await click('#drum'); await click(await seat(8)); await danced(3); ok('しめ縄が切れて、お面をもらう', (await S('s.masks.length')) === 3 && (await J('document.querySelector("#panel").dataset.kind')) === 'news');
  await click(await seat(0)); await click('[data-act="mask:kit"]'); ok('お面をかえられる', (await S('s.ring[0].mask')) === 'kit'); await click('[data-act="rope:3"]'); ok('絵馬を押すと、注文が読める', (await J('document.querySelector("#panel").dataset.kind')) === 'rope');
  for (const [n, act] of [['×', () => click('[data-act=close]')], ['Esc', () => key('Escape', 'Escape')], ['窓の外', () => click({ x: 20, y: 400 })]]) { await click('[data-act=book]'); const o = await has('.dlg'); await act(); ok(`帖を ${n} で閉じる`, o && !(await has('.dlg'))); }
  await click('[data-act=help]'); for (const t of ['god', 'mask', 'rope', 'rec']) { await click(`[data-act="tab:${t}"]`); ok(`帖のタブ ${t}`, await has(`[data-tab=${t}][aria-current]`)); if (t === 'god') { await click('[data-act="see:ryu"]'); ok('神さまを選べる', (await J('document.querySelector(".info h3").textContent')).startsWith('りゅうの子')); } } await key('Escape', 'Escape');
  await open('?test'); ok('読み込み直すと「つづきから」', /つづきから/.test(await J('document.querySelector(".go").textContent'))); await click('.go'); await sleep(150); ok('つづきの番から始まる', (await S('s.turn')) === 3);
  await p.evaluate(`window.__game.set((s) => ({ ...s, turn: 11 }))`); await click('#drum'); await click(await seat(8)); await danced(12); ok('12回で切れないと、夜が終わる', (await S('s.over')) === 'late'); await click('[data-act=extend]'); ok('夜をのばせる（1度だけ）', (await S('G.left(s)')) === 3 && !(await S('s.over')));
  await p.evaluate(`window.__game.set((s) => ({ ...s, ropes: s.ropes.map((r) => ({ ...r, n: 1 })) }))`); await click('#drum'); await click(await seat(8)); await danced(13); ok('8本切ると、夜が明ける', (await S('s.over')) === 'dawn'); await click('#panel .pb'); ok('つぎの夜へ', (await S('s.night')) === 'rocks'); await click('#side [data-act=sky]'); await click('[data-act="moon:first"]'); ok('前の夜も えらべる', (await J('document.querySelector(".night").textContent')).startsWith('はじめの夜'));
  await click('[data-act=settings]'); await click('[data-act=reset]'); ok('消すボタンは1回では効かない', (await has('.dlg')) && !!(await S('s'))); await click('[data-act=reset]'); ok('2回目で消える', !(await has('.dlg')) && (await J('window.__game.s')) === null); ok('消した後は、はじめの夜だけ ひらいている', (await J('document.querySelectorAll(".moonb:not(:disabled)").length')) === 1);
  ok(`エラー 0（${errors.length}）`, !errors.length); if (errors.length) console.log([...new Set(errors)].slice(0, 5).join('\n'));
} finally { await conn.close(); server.close(); }
process.exitCode = bad.length ? 1 : 0;
