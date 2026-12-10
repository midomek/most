// Screen-record the app for the demo video (headless Edge screencast -> JPEG frames + ffmpeg concat list).
// Plays a sample lesson (muted in the page; the lesson audio is added later in ffmpeg), then shows the tabs.
// node test/rec.mjs <outdir> <url> <sample.wav> [to=uk] [w=1280] [h=800]
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path';
const [OUT, URL0, SAMPLE, TO = 'uk', W = '1280', H = '800'] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
const edge = spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-first-run', '--enable-unsafe-webgpu', '--autoplay-policy=no-user-gesture-required', '--remote-debugging-port=9373', `--user-data-dir=${process.env.TEMP}/mostchk`, `--window-size=${W},${H}`, '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let tabs; for (let i = 0; i < 200; i++) { try { tabs = await (await fetch('http://127.0.0.1:9373/json')).json(); break; } catch { await sleep(200); } }
const ws = new WebSocket(tabs.find((t) => t.type === 'page').webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = {}; let rec = false, n = 0; const frames = []; const marks = [];
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend[d.id]) { pend[d.id](d.result); delete pend[d.id]; }
  if (d.method === 'Page.screencastFrame') { const { data, metadata, sessionId } = d.params; ws.send(JSON.stringify({ id: ++id, method: 'Page.screencastFrameAck', params: { sessionId } }));
    if (rec) { const f = `f${String(n++).padStart(5, '0')}.jpg`; fs.writeFileSync(path.join(OUT, f), Buffer.from(data, 'base64')); frames.push([f, metadata.timestamp]); } } };
const send = (method, params = {}) => new Promise((r) => { pend[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
const ev = async (e) => (await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true })).result?.value;
await send('Page.enable'); await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: +W, height: +H, deviceScaleFactor: 1, mobile: +W < 600 });
await send('Page.navigate', { url: `${URL0}?to=${TO}&mute=1` });
for (let i = 0; i < 300 && !(await ev('!!window.__ready')); i++) await sleep(1000);
await send('Page.startScreencast', { format: 'jpeg', quality: 85, maxWidth: +W, maxHeight: +H, everyNthFrame: 1 }); rec = true;
const t0 = Date.now(); const mark = (what) => { marks.push([((Date.now() - t0) / 1000).toFixed(1), what]); console.log(marks.at(-1).join(' ')); };
await sleep(1500); mark('click demo (lesson audio starts)'); await ev(`window.__most.startSample(${JSON.stringify(SAMPLE)})`);
// wait until the lesson is finished and every sentence is translated (max 4 min)
for (let i = 0; i < 240; i++) { await sleep(1000); const s = JSON.parse(await ev(`JSON.stringify({n: __most.sentences.length, d: __most.sentences.filter(s => s.tr[${JSON.stringify(TO)}]).length, r: document.querySelector('#start').classList.contains('rec')})`)); if (!s.r && s.n && s.d === s.n) break; }
mark('lesson done'); await sleep(2000);
const tab = async (p) => { await ev(`document.querySelector('.tab[data-pane="${p}"]').click()`); mark('tab ' + p); await sleep(3500); };
await tab('imp'); await tab('gloss');
await ev(`[...document.querySelectorAll('.flash')].slice(0, 3).forEach((b, i) => setTimeout(() => b.click(), i * 700))`); await sleep(3500); mark('flipped cards');
await tab('recap'); await tab('live');
rec = false; await send('Page.stopScreencast');
const lines = []; for (let i = 0; i < frames.length; i++) { const d = i + 1 < frames.length ? frames[i + 1][1] - frames[i][1] : 1; lines.push(`file '${frames[i][0]}'`, `duration ${Math.max(0.02, d).toFixed(4)}`); }
lines.push(`file '${frames.at(-1)[0]}'`); fs.writeFileSync(path.join(OUT, 'list.txt'), lines.join('\n')); fs.writeFileSync(path.join(OUT, 'marks.json'), JSON.stringify(marks));
console.log('frames', frames.length); ws.close(); edge.kill(); process.exit(0);
