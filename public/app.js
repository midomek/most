// Most (Lesson Bridge): live Polish lesson captions + Ukrainian/English translation, glossary and test/homework
// detector. Everything runs on the device: speech recognition (Whisper) on the GPU via WebGPU, translation in a worker.
import { pipeline, read_audio } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1';
import { DICT, lookup, phrase } from './school-dict.js';
import { LANGS, NLLB, RTL } from './langs.js';

const $ = (s) => document.querySelector(s);
const SR = 16000, FRAME = 1600; // 100 ms frames at 16 kHz

// ---------- UI language ----------
const T = {
  uk: { start: 'Почати урок', stop: 'Зупинити', sample: 'Демо: біологія', sample2: 'Демо: математика', loading: 'Завантаження моделей…', ready: 'Готово. Натисніть «Почати урок».',
    listening: 'Слухаю…', paused: 'Пауза', live: 'Наживо', gloss: 'Словник', imp: 'Важливо', recap: 'Підсумок', empty: 'Тут з’являться субтитри уроку.',
    impEmpty: 'Тут з’являться речення про контрольні, домашні завдання та терміни.', glossEmpty: 'Тут з’являться нові предметні слова.',
    export: 'Завантажити підсумок (.txt)', privacy: 'Усе працює на цьому пристрої. Звук і текст нікуди не надсилаються.', translating: 'перекладаю…',
    micErr: 'Немає доступу до мікрофона.', gpuNo: 'Без WebGPU: повільніший режим.', flip: 'Натисніть, щоб перевернути' },
  en: { start: 'Start lesson', stop: 'Stop', sample: 'Demo: biology', sample2: 'Demo: maths', loading: 'Loading models…', ready: 'Ready. Press “Start lesson”.',
    listening: 'Listening…', paused: 'Paused', live: 'Live', gloss: 'Glossary', imp: 'Important', recap: 'Recap', empty: 'Lesson captions will appear here.',
    impEmpty: 'Sentences about tests, homework and deadlines will appear here.', glossEmpty: 'New subject words will appear here.',
    export: 'Download recap (.txt)', privacy: 'Everything runs on this device. No audio or text is sent anywhere.', translating: 'translating…',
    micErr: 'No microphone access.', gpuNo: 'No WebGPU: slower mode.', flip: 'Tap to flip' },
};
// lang = caption target language (28 supported); the UI itself is Ukrainian for 'uk', English otherwise.
let lang = NLLB[new URLSearchParams(location.search).get('to')] ? new URLSearchParams(location.search).get('to') : 'uk';
const ui = () => (lang === 'uk' ? 'uk' : 'en');
const t = (k) => T[ui()][k];
const dictTr = (d) => (lang === 'uk' ? d.uk : d.en); // hand-checked meanings exist in UK and EN
function applyLang() {
  document.documentElement.lang = ui();
  document.querySelectorAll('[data-t]').forEach((el) => (el.textContent = t(el.dataset.t)));
  const sel = $('#langsel'); if (sel) sel.value = lang;
  document.body.classList.toggle('rtl', RTL.has(lang));
  render();
}

// ---------- state ----------
const sentences = []; // {id, pl, tr:{uk,en}, imp, t}
const terms = new Map(); // word -> {count, first, tr:{}}
let asr = null, worker = null, mtModel = new URLSearchParams(location.search).get('mt') || 'nllb';
let running = false, ctx = null, stream = null, node = null, src = null, feedTimer = null;
const stats = { segments: 0, asrMs: 0, audioMs: 0, mt: [] };

// ---------- models ----------
const progress = new Map();
function showProgress() {
  let l = 0, tot = 0; for (const p of progress.values()) { l += p.loaded || 0; tot += p.total || 0; }
  const pct = tot ? Math.round((l / tot) * 100) : 0;
  $('#bar').style.width = pct + '%'; $('#status').textContent = `${t('loading')} ${pct}% (${(tot / 1e6).toFixed(0)} MB)`;
}
async function loadModels() {
  $('#status').textContent = t('loading'); $('#start').disabled = true; $('#sample').disabled = true; $('#sample2').disabled = true;
  const gpu = !!navigator.gpu && !!(await navigator.gpu.requestAdapter().catch(() => null));
  if (!gpu) $('#note').textContent = t('gpuNo');
  const id = gpu ? 'onnx-community/whisper-small' : 'onnx-community/whisper-base';
  worker = new Worker('mt-worker.js', { type: 'module' });
  worker.onmessage = onWorker;
  const QP = new URLSearchParams(location.search); worker.postMessage({ type: 'load', model: mtModel, device: QP.get('mtdev') || 'wasm', dtype: QP.get('mtdtype') || 'q8' });
  asr = await pipeline('automatic-speech-recognition', id, {
    device: gpu ? 'webgpu' : 'wasm', dtype: gpu ? { encoder_model: 'fp16', decoder_model_merged: 'q4' } : 'q8',
    progress_callback: (p) => { if (p.status === 'progress') { progress.set('asr:' + p.file, p); showProgress(); } },
  });
  await asr(new Float32Array(SR), { language: 'polish', task: 'transcribe' }); // warm-up: the first WebGPU run once returned garbage (eval 10.12)
  $('#bar').style.width = '100%'; $('#status').textContent = t('ready');
  $('#start').disabled = false; $('#sample').disabled = false; $('#sample2').disabled = false;
  window.__ready = true;
}
function onWorker(e) {
  const m = e.data;
  if (m.type === 'progress') { progress.set('mt:' + m.file, m); showProgress(); }
  if (m.type === 'done') {
    if (m.id.startsWith('term:')) { const [, to, w] = m.id.split(':'); const x = terms.get(w); if (x) x.tr[to] = m.text; }
    else { const [to, sid] = m.id.split(':'); const s = sentences.find((x) => x.id === +sid); if (s) { s.tr[to] = m.text; stats.mt.push(m.ms); } }
    render();
  }
}
const asked = new Set();
function translate(id, text, to) { const k = id + ':' + to; if (asked.has(k)) return; asked.add(k); worker.postMessage({ type: 'translate', id: to + ':' + id, text, to, model: mtModel }); }
function translateTerm(w, to) { const k = 'term:' + w + ':' + to; if (asked.has(k)) return; asked.add(k); worker.postMessage({ type: 'translate', id: 'term:' + to + ':' + w, text: w, to, model: mtModel }); }

// ---------- segmentation (energy VAD) ----------
// 10.12 fix: the noise floor is the 15th percentile of the last 5 s of frame energy (the old slow-average floor never
// adapted to constant classroom noise, so a noisy lesson became one endless segment and Whisper looped).
let seg = [], speechFrames = 0, silence = 0;
const preroll = [], recent = [];
function noiseFloor() { const s = [...recent].sort((a, b) => a - b); return s.length ? s[Math.floor(s.length * 0.15)] : 0.004; }
function pushFrame(f) {
  let e = 0; for (let i = 0; i < f.length; i++) e += f[i] * f[i]; const rms = Math.sqrt(e / f.length);
  recent.push(rms); if (recent.length > 50) recent.shift();
  const speech = rms > Math.max(0.006, noiseFloor() * 1.8);
  $('#vu').style.width = Math.min(100, rms * 800) + '%';
  if (speech) { if (!seg.length) seg.push(...preroll); seg.push(f); speechFrames++; silence = 0; }
  else if (seg.length) { seg.push(f); silence++; }
  else { preroll.push(f); if (preroll.length > 3) preroll.shift(); }
  if (seg.length && ((silence >= 6 && speechFrames >= 5) || seg.length >= 100)) flush(); // max 10 s per segment
  else if (seg.length && silence >= 6) { seg = []; speechFrames = 0; silence = 0; }
}
// Whisper sometimes loops on noisy audio ("że jest w tym, że jest w tym, ..."): collapse any phrase of 1-7 words
// repeated 3+ times in a row to one copy.
const collapseRepeats = (text) => text.replace(/((?:[^\s,.]+[\s,]+){0,6}?[^\s,.]+)(?:[\s,]+\1){2,}/giu, '$1');
function flush() {
  if (!seg.length) return; const n = seg.reduce((a, f) => a + f.length, 0), audio = new Float32Array(n);
  let o = 0; for (const f of seg) { audio.set(f, o); o += f.length; }
  seg = []; speechFrames = 0; silence = 0; enqueue(audio);
}

// ---------- speech recognition queue ----------
const asrQueue = []; let asrBusy = false;
const HALLU = /(napisy (stworzone|wykonane)|amara\.org|dziękuję za uwagę|subskryb|zapraszam na kanał|www\.|\.pl\b)/i;
function enqueue(audio) { asrQueue.push(audio); pumpAsr(); }
async function pumpAsr() {
  if (asrBusy) return; asrBusy = true;
  while (asrQueue.length) {
    const audio = asrQueue.shift(), t0 = performance.now();
    const r = await asr(audio, { language: 'polish', task: 'transcribe', chunk_length_s: 30 });
    stats.segments++; stats.asrMs += performance.now() - t0; stats.audioMs += (audio.length / SR) * 1000;
    const text = collapseRepeats((r.text || '').replace(/\[[^\]]*\]|\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim()); // drop [MUZYKA]-style tags
    if (!text || HALLU.test(text) || text.length < 3) continue;
    for (const s of splitSentences(text)) addSentence(s);
  }
  asrBusy = false; if (!running && !asrQueue.length) $('#status').textContent = t('paused');
}
function splitSentences(text) { return text.match(/[^.!?…]+[.!?…]*/g).map((s) => s.trim()).filter((s) => s.length > 1); }

// ---------- understanding the lesson ----------
const IMP = /(s?prawdzian|kartkówk|klasówk|\btest|egzamin|prac[aęy] domow|zadani[aeu] domow|na ?jutro|na (poniedziałek|wtorek|środę|czwartek|piątek|przyszły tydzień)|do (poniedziałku|wtorku|środy|czwartku|piątku)|termin|odda(ć|cie|jcie)|przynie(ść|ście|ś)|zeszyt|stron[aęy] \d+|ćwiczeni[aeu] \d+|zadani[aeu] \d+|nauczcie się|powtórzcie|ocen[aęy])/i;
const STOP = new Set(('dzisiaj dzisiejszej jutrzejszy przyszłym następnej następnym pierwszy pierwsza drugiej trzeciej wszystko wszystkie wszystkich ' +
  'bardzo właśnie dlatego ponieważ również jednak zawsze często czasem bardziej najbardziej musicie możecie będziemy będziecie zrobimy omówimy ' +
  'powiedzieć zobaczmy pamiętajcie słuchajcie proszę dziękuję pytanie pytania odpowiedź odpowiedzi przykład przykładu przykładzie lekcji lekcja ' +
  'lekcję zadanie zadania sprawdzianie sprawdzian kartkówka kartkówkę piątek piątku poniedziałek czwartek środę wtorek strona stronie zeszycie ' +
  'którzy które który która których którym zawierają zachodzi pobierają wytwarzają znajduje znajdują oznacza nazywamy nazywa możemy jesteście ' +
  'wszyscy kolejny kolejne ostatni ostatnie powietrza zaczynamy kończymy najpierw obliczamy obliczania obliczenia obliczyć pierwszego drugiego trzeciego czwartego piątego szóstego ' +
  'zróbcie napiszcie przeczytajcie otwórzcie zamknijcie pamiętajcie popatrzcie spójrzcie zapiszcie zrobimy napiszemy przeczytamy policzymy ' +
  'jeżeli ponieważ dlatego którego której których wszystkich większa mniejsza większy mniejszy następnie następny poprzedni wcześniej później ' +
  'dokładnie przykładowo oczywiście naprawdę rozumiecie wiecie słyszycie widzicie mówiliśmy omawialiśmy powiedziałem powiedziałam').split(' '));
const dictTerms = new Map(); // base -> {uk, en, kind, count, first}: hand-checked school dictionary hits
const coveredByDict = (w) => DICT.some(([re]) => re.test(w));
function addTerms(sent) {
  for (const h of sent.dict) { const x = dictTerms.get(h.base) || { ...h, count: 0, first: sent.pl }; x.count++; dictTerms.set(h.base, x); }
  for (const raw of sent.pl.toLowerCase().match(/[a-ząćęłńóśźż]+/g) || []) {
    if (raw.length < 8 || STOP.has(raw) || coveredByDict(raw)) continue;
    const x = terms.get(raw) || { count: 0, first: sent.pl, tr: {} }; x.count++; terms.set(raw, x);
  }
}
let nextId = 1;
function addSentence(pl) {
  const dict = lookup(pl), fixed = phrase(pl);
  const s = { id: nextId++, pl, tr: fixed ? { uk: fixed[0], en: fixed[1] } : {}, dict, imp: IMP.test(pl) || dict.some((d) => d.kind === 'imp' && !/^(poniedział|wtorek|środa|czwartek|piątek)/.test(d.base)), t: new Date() };
  sentences.push(s); addTerms(s); if (!fixed || !s.tr[lang]) translate(s.id, pl, lang);
  for (const [w] of topTerms()) translateTerm(w, lang);
  render();
}
const topTerms = () => [...terms.entries()].sort((a, b) => b[1].count - a[1].count || 0).slice(0, 12);

// ---------- rendering ----------
function render() {
  const live = $('#live'); if (!live) return;
  const chips = (s) => s.dict.length ? `<div class="chips">${s.dict.map((d) => `<span class="chip ${d.kind}"><b>${esc(d.base)}</b> = ${esc(dictTr(d))}</span>`).join('')}</div>` : '';
  const card = (s) => `<div class="cap${s.imp ? ' imp' : ''}"><div class="pl">${esc(s.pl)}</div><div class="tr">${s.tr[lang] ? esc(s.tr[lang]) : `<span class="wait">${t('translating')}</span>`}</div>${chips(s)}</div>`;
  live.innerHTML = sentences.length ? sentences.slice(-30).map(card).join('') : `<p class="empty">${t('empty')}</p>`;
  live.scrollTop = live.scrollHeight;
  const imp = sentences.filter((s) => s.imp);
  $('#impl').innerHTML = imp.length ? imp.map(card).join('') : `<p class="empty">${t('impEmpty')}</p>`;
  $('#impcount').textContent = imp.length ? imp.length : '';
  const tt = topTerms(), dt = [...dictTerms.values()].sort((a, b) => (a.kind === b.kind ? b.count - a.count : a.kind === 'term' ? -1 : 1));
  const flash = (front, back, first, tag) => `<button class="flash" onclick="this.classList.toggle('flip')" title="${t('flip')}"><span class="tag ${tag}">${tag === 'ok' ? '✓' : 'AI'}</span><span class="front">${esc(front)}</span><span class="back">${back ? esc(back) : '…'}<small>${esc(first)}</small></span></button>`;
  const cards = [...dt.map((d) => flash(d.base, dictTr(d), d.first, 'ok')), ...tt.map(([w, x]) => flash(w, x.tr[lang], x.first, 'ai'))];
  $('#glossl').innerHTML = cards.length ? cards.join('') : `<p class="empty">${t('glossEmpty')}</p>`;
  $('#recapl').innerHTML = sentences.map((s) => `<p><b>${esc(s.pl)}</b><br>${s.tr[lang] ? esc(s.tr[lang]) : '…'}</p>`).join('') || `<p class="empty">${t('empty')}</p>`;
  const rtf = stats.audioMs ? (stats.asrMs / stats.audioMs).toFixed(2) : '-';
  $('#stats').textContent = stats.segments ? `segments ${stats.segments} · speech-to-text ${rtf}× real time · translation ~${stats.mt.length ? Math.round(stats.mt.reduce((a, b) => a + b, 0) / stats.mt.length / 100) / 10 : '-'} s/sentence` : '';
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// ---------- audio sources ----------
async function startMic() {
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } }); }
  catch { $('#status').textContent = t('micErr'); return; }
  ctx = new AudioContext({ sampleRate: SR });
  const code = `class P extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(${FRAME});this.n=0}process(i){const c=i[0][0];if(c){for(let k=0;k<c.length;k++){this.b[this.n++]=c[k];if(this.n===${FRAME}){this.port.postMessage(this.b.slice());this.n=0}}}return true}}registerProcessor('p',P)`;
  await ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([code], { type: 'application/javascript' })));
  src = ctx.createMediaStreamSource(stream); node = new AudioWorkletNode(ctx, 'p');
  node.port.onmessage = (e) => pushFrame(e.data); src.connect(node);
  running = true; setRunning();
}
async function startSample(file = 'samples/biologia.wav') {
  const audio = await read_audio(file, SR); let i = 0;
  const el = $('#player'); el.src = file; el.muted = new URLSearchParams(location.search).has('mute'); el.play().catch(() => {});
  running = true; setRunning();
  feedTimer = setInterval(() => {
    if (i >= audio.length) { for (let k = 0; k < 8; k++) pushFrame(new Float32Array(FRAME)); stop(); return; }
    pushFrame(audio.subarray(i, i + FRAME)); i += FRAME;
  }, 100);
}
function stop() {
  running = false; clearInterval(feedTimer); feedTimer = null; flush();
  if (node) { node.disconnect(); node = null; } if (src) { src.disconnect(); src = null; }
  if (stream) { stream.getTracks().forEach((x) => x.stop()); stream = null; } if (ctx) { ctx.close(); ctx = null; }
  $('#player').pause(); setRunning();
}
function setRunning() {
  $('#start').textContent = running ? t('stop') : t('start'); $('#start').classList.toggle('rec', running);
  $('#status').textContent = running ? t('listening') : t('paused'); $('#sample').disabled = running; $('#sample2').disabled = running;
}
function exportTxt() {
  const lines = ['Most - lesson recap ' + new Date().toLocaleString(), '', '== Important ==', ...sentences.filter((s) => s.imp).map((s) => `* ${s.pl}\n  ${s.tr[lang] || ''}`), '',
    '== Glossary ==', ...topTerms().map(([w, x]) => `${w} = ${x.tr[lang] || ''}`), '', '== Full lesson ==', ...sentences.map((s) => `${s.pl}\n  ${s.tr[lang] || ''}`)];
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain' })); a.download = 'lesson-recap.txt'; a.click();
}

// ---------- wiring ----------
$('#start').onclick = () => (running ? stop() : startMic());
$('#sample').onclick = () => startSample('samples/biologia.wav');
$('#sample2').onclick = () => startSample('samples/matematyka.wav');
$('#export').onclick = exportTxt;
const langsel = $('#langsel'); langsel.innerHTML = LANGS.map(([k, n]) => `<option value="${k}">${n}</option>`).join('');
langsel.onchange = () => { lang = langsel.value; for (const s of sentences) if (!s.tr[lang]) translate(s.id, s.pl, lang); for (const [w] of topTerms()) translateTerm(w, lang); applyLang(); };
document.querySelectorAll('.tab').forEach((b) => (b.onclick = () => { document.querySelectorAll('.tab').forEach((x) => x.classList.toggle('on', x === b)); document.querySelectorAll('.pane').forEach((p) => (p.hidden = p.id !== b.dataset.pane)); }));
window.__most = { sentences, terms, stats, startSample };
applyLang(); loadModels();
