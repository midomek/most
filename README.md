# Most: live lesson captions for Ukrainian students in Polish schools

**Most** ("bridge" in Polish) listens to a lesson in Polish and shows live captions with a **Ukrainian or English translation**. It also builds a subject **glossary** and highlights **tests, homework and deadlines** so they are not missed.

**Everything runs on the device.** Speech recognition (Whisper) runs on the GPU with WebGPU, and translation (NLLB-200) runs in a Web Worker. No audio or text leaves the phone or laptop: no account, no server.

Live: https://midomek.github.io/most/ · Built for Ryze Hacks 2026 (Accessible Education).

## Why
- About **224 thousand** Ukrainian citizens attend Polish schools (Ministry of Education, Oct 2026).
- Only about **14 thousand** of them attend the extra Polish-language classes.
- The rest often sit through lessons they only half understand, and miss the one sentence that matters: "na jutro zadania ze strony 112", "w czwartek kartkówka".

## Features
- Live Polish captions plus a Ukrainian or English translation (UI in UA or EN).
- A **school dictionary** with hand-checked translations of words that must never be wrong: *kartkówka, sprawdzian, praca domowa, strona, termin*, the days of the week, and core maths, biology, chemistry and Polish terms. These are shown as chips under each sentence, even when the AI translation is off.
- **Important** tab: sentences about tests, homework and deadlines.
- **Glossary** flashcards: ✓ = from the dictionary, AI = auto-detected and machine-translated.
- **Recap** export (.txt) after the lesson.
- A demo lesson button (biology) for trying it without a microphone.

## How it works
- **Mic capture:** mic → AudioWorklet (16 kHz) → energy-based voice activity detection cuts the audio into utterances.
- **Speech recognition:** `onnx-community/whisper-small` on WebGPU (fp16 encoder, q4 decoder); `whisper-base` on WASM without WebGPU.
- **Translation:** `Xenova/nllb-200-distilled-600M` on WASM q8, sentence by sentence, newest sentence first. On WebGPU with q8 these models produced garbage in our test, so translation runs on the CPU.
- **Text checks:** a filter drops Whisper's known silence hallucinations (e.g. "Napisy stworzone przez…").

## Measured (laptop, RTX 3060, Edge)
- **Speech recognition:** about 0.9–1.5× real time; near-perfect Polish on test lessons.
- **Translation:** about 8–14 s per sentence on the CPU.
- Example translations and errors are listed in the evaluation section (coming).

## Licences
- Code: MIT.
- Models: Whisper (Apache-2.0); NLLB-200 (CC-BY-NC-4.0, non-commercial use only; this is a free, non-commercial student tool).
- Transformers.js (Apache-2.0).
