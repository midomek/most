// Translation worker: Polish -> Ukrainian / English, sentence by sentence, on the CPU (WASM, q8).
// (Measured 10.12: these seq2seq models give garbage on WebGPU with q8, but are correct on WASM.)
import { pipeline, env } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1';
import { NLLB } from './langs.js';
env.allowLocalModels = false;
const MODELS = {
  m2m: { id: 'Xenova/m2m100_418M', code: new Proxy({ pl: 'pl' }, { get: (o, k) => o[k] || k }) }, // m2m uses ISO codes
  nllb: { id: 'Xenova/nllb-200-distilled-600M', code: { ...NLLB, pl: 'pol_Latn' } },                // 28 target languages
};
let mt = null, cur = null, DEV = 'wasm', DT = 'q8';
async function load(name) {
  if (cur === name && mt) return;
  const M = MODELS[name];
  mt = await pipeline('translation', M.id, {
    device: DEV, dtype: DT,
    progress_callback: (p) => { if (p.status === 'progress') postMessage({ type: 'progress', what: 'mt', file: p.file, loaded: p.loaded, total: p.total }); },
  });
  cur = name; postMessage({ type: 'ready', what: 'mt' });
}
const queue = []; let busy = false;
async function pump() {
  if (busy) return; busy = true;
  while (queue.length) {
    const job = queue.pop(); // newest first: live captions stay current, older sentences fill in later
    try {
      await load(job.model);
      const c = MODELS[job.model].code, t0 = performance.now();
      const r = await mt(job.text, { src_lang: c.pl, tgt_lang: c[job.to], max_new_tokens: 256 });
      postMessage({ type: 'done', id: job.id, text: r[0].translation_text, ms: Math.round(performance.now() - t0) });
    } catch (e) { postMessage({ type: 'error', id: job.id, error: String(e) }); }
  }
  busy = false;
}
onmessage = (e) => {
  const m = e.data;
  if (m.type === 'load') { if (m.device) DEV = m.device; if (m.dtype) DT = m.dtype; } if (m.type === 'load') load(m.model).catch((err) => postMessage({ type: 'error', error: String(err) }));
  if (m.type === 'translate') { queue.push(m); pump(); }
};
