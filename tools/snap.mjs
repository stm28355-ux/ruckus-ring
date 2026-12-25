// 1枚だけ撮る：node tools/snap.mjs <出力.png> <?test=場面 など> [幅x高さ] [--js "押す式"] [--wait ミリ秒] [--file 絶対パス]
import { writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { launch, attach, sleep } from './cdp.mjs';
import { serve } from './serve.mjs';
const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; };
const [out, q = '', size = '1366x657'] = a, [w, h] = size.split('x').map(Number), port = 5400 + Math.floor(Math.random() * 400), prof = join(tmpdir(), `snap-${Date.now()}-${port}`);
const server = await serve(port), conn = await launch({ headless: true, port: port + 4000, userDataDir: prof });
try {
  const { targetId } = await conn.send('Target.createTarget', { url: 'about:blank' }), p = await attach(conn, targetId);
  await p.send('Runtime.enable'); conn.on((m) => { if (m.method === 'Runtime.exceptionThrown') console.log('エラー', m.params.exceptionDetails.exception?.description); if (m.method === 'Runtime.consoleAPICalled') console.log('log', m.params.args.map((x) => x.value ?? x.description).join(' ')); });
  await p.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: +opt('--dpr', 1), mobile: a.includes('--mobile') });
  await p.send('Page.navigate', { url: opt('--file') ? 'file:///' + opt('--file') : `http://localhost:${port}/${q}` });
  let broke = false; conn.on((m) => { if (m.method === 'Runtime.exceptionThrown') broke = true; });
  for (let i = 0; i < 100 && !broke && !(await p.evaluate('window.__ready === true').catch(() => false)); i++) await sleep(100);
  await sleep(+opt('--wait', 400));
  const js = opt('--js'); if (js) { const r = await p.evaluate(js, { gesture: true }); if (r !== undefined) console.log(typeof r === 'string' ? r : JSON.stringify(r)); await sleep(+opt('--after', 300)); }
  const { data } = await p.send('Page.captureScreenshot', { format: 'png' }); writeFileSync(out, Buffer.from(data, 'base64'));
} finally { await conn.close(); server.close(); try { rmSync(prof, { recursive: true, force: true }); } catch { /* 使用中 */ } }
