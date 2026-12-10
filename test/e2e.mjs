// End-to-end check: open the app in headless Edge (WebGPU on), wait for the models, play a sample lesson through the
// real pipeline (segmentation -> Whisper -> translation worker), wait for all translations, print the result + timing.
// node test/e2e.mjs <url> <sample.wav> [to=uk|en] [timeoutS]
import { spawn } from 'node:child_process';
const [URL0, SAMPLE, TO = 'uk', TOS = '900'] = process.argv.slice(2);
const edge = spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-first-run', '--no-default-browser-check', '--enable-unsafe-webgpu', '--autoplay-policy=no-user-gesture-required', '--remote-debugging-port=9372', `--user-data-dir=${process.env.TEMP}/mostchk`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let tabs; for (let i = 0; i < 200; i++) { try { tabs = await (await fetch('http://127.0.0.1:9372/json')).json(); break; } catch { await sleep(200); } }
const ws = new WebSocket(tabs.find((t) => t.type === 'page').webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = {}; const errs = [];
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend[d.id]) { pend[d.id](d.result); delete pend[d.id]; }
  if (d.method === 'Runtime.exceptionThrown') errs.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); };
const send = (method, params = {}) => new Promise((r) => { pend[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
const ev = async (e) => (await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true })).result?.value;
await send('Runtime.enable'); await send('Page.enable'); await send('Page.navigate', { url: `${URL0}?to=${TO}&mute=1${process.env.MT ? "&mt=" + process.env.MT : ""}${process.env.MTQ || ""}` });
const t0 = Date.now();
while (!(await ev('!!window.__ready')) && Date.now() - t0 < +TOS * 1000) await sleep(2000);
console.log('models ready after', ((Date.now() - t0) / 1000).toFixed(0), 's');
const t1 = Date.now(); await ev(`window.__most.startSample(${JSON.stringify(SAMPLE)})`);
let last = '';
while (Date.now() - t0 < +TOS * 1000) {
  await sleep(3000);
  const st = await ev(`JSON.stringify({n: __most.sentences.length, done: __most.sentences.filter(s => s.tr[${JSON.stringify(TO)}]).length, running: document.querySelector('#start').classList.contains('rec')})`);
  if (st !== last) { console.log(((Date.now() - t1) / 1000).toFixed(0) + 's', st); last = st; }
  const s = JSON.parse(st); if (!s.running && s.n && s.done === s.n) break;
}
console.log('lesson processed in', ((Date.now() - t1) / 1000).toFixed(0), 's');
const out = await ev(`JSON.stringify({sent: __most.sentences.map(s => ({pl: s.pl, tr: s.tr[${JSON.stringify(TO)}], imp: s.imp})), terms: [...__most.terms.keys()], stats: document.querySelector('#stats').textContent})`);
console.log(JSON.stringify(JSON.parse(out), null, 1));
if (errs.length) console.log('PAGE ERRORS:', errs);
await send('Page.captureScreenshot', { format: 'png' }).then((r) => import('node:fs').then((fs) => fs.writeFileSync(`${process.env.TEMP}/most-e2e.png`, Buffer.from(r.data, 'base64'))));
ws.close(); edge.kill(); process.exit(0);
