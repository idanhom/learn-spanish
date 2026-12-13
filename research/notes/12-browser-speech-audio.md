# Speech and audio in the browser: local voices, on-device recognition and a local TTS pipeline

## Summary

- Browser `speechSynthesis` cannot be the main audio source. Voice lists differ by platform, and the best-sounding Spanish voices (Google voices in desktop Chrome, "Online (Natural)" voices in Edge) are network voices. Use it only for text that did not exist at build time, and only with voices whose `localService` is true (MDN 2026c; Readium 2026a).
- Every curriculum clip is pre-generated on the developer machine and served as Opus from the app's origin. At 24 kbps mono, one hour of speech costs about 11 MB (local measurement; Xiph 2026).
- Recommended TTS: Kokoro-82M (Apache-2.0) phonemized with espeak-ng `es-419`, so it uses seseo and yeísmo. Out of the box Kokoro uses Castilian `es` and produces /θ/. Piper is 5 to 8 times faster, but both es_MX Piper voices have unresolved licence chains (hexgrad 2025; OHF-Voice 2026b).
- Only two licence-clean, phoneme-controllable Latin American synthetic voices were found (Kokoro `ef_dora`, `em_alex`). The talker-variability targets in the listening note need extra audited engines (Supertonic 2, Qwen3-TTS) and consenting human speakers.
- Browser speech recognition is server-based by default in Chrome. Chrome 139+ (`processLocally`) and Firefox 160+ (on-device only) can recognize locally, but the language pack comes from the browser vendor, not the app's origin, so it stays off by default (WebAudio CG 2025; MDN 2026d).
- The default recognizer is self-hosted Whisper through transformers.js: base at 8 bits is about 77 MB. On native Spanish, Whisper's word error rate falls from 15.9% (tiny) to 5.6% (small) on FLEURS. Accuracy on learner Spanish is unknown (Radford et al. 2022).
- Pronunciation feedback that is feasible on the device today: record-and-compare, pitch overlay, and an "intelligibility probe" (a transcript diff in phoneme space). Phone-level scoring (GOP, wav2vec2) agrees only moderately with human raters, at a phone-level correlation of about 0.6, and needs 300 MB or more of model (Witt and Young 2000; Gong et al. 2022).
- Audio must start from a tap. On iOS, set `navigator.audioSession.type = "playback"`, or the silent switch mutes Web Audio (Chrome Developers 2018a; WebKit Bugzilla 2024).

## Findings

### Browser speech synthesis (speechSynthesis)

1. `SpeechSynthesisVoice.localService` is a read-only boolean: true means a local synthesizer supplies the voice, false means a remote one. It has been supported since Chrome 33, Firefox 49 and Safari 7. **Grade: moderate** (MDN 2026c; MDN BCD 2026).
2. Readium tested `localService` across platforms and reports that it "seems to be working as expected" as an offline indicator. **Grade: weak** (single project's testing; Readium 2026a).
3. The Google voices preloaded in desktop Chrome (`Google español`, `Google español de Estados Unidos`) "require online access … without any fallback to a lower quality offline variant". They also fail on utterances longer than about 14 seconds and fire no `boundary` events, so word highlighting is impossible. **Grade: weak** (Readium 2026a; Readium 2026b).
4. Edge's "Online (Natural)" voices, 45 Spanish voices in all, including `Microsoft Dalia Online (Natural) - Spanish (Mexico)`, are ML voices that need network access. On Android, Edge returns an empty voice list. **Grade: weak** (Readium 2026a; Readium 2026b).
5. Chrome fills the voice list asynchronously, so pages must listen for `voiceschanged` and also call `getVoices()` directly for browsers that never fire it. **Grade: moderate** (MDN 2026a).
6. Platform quirks that break naive voice picking (Readium 2026a):
   - Safari reports `default: true` for every voice, omits downloaded higher-quality variants, and can drop voices after an upgrade (verifier: clarified; Readium means that installing a preloaded voice's higher-quality variant makes that voice disappear, not an OS update).
   - iOS lists some voices twice.
   - Chrome on Android does not return the voices the user actually has. It uses underscores in `lang` (`es_US`) and silently falls back to English when a voice pack is missing (verifier: corrected; Readium's example is lowercase, `en_us`, so expect `es_us` as well).
   - ChromeOS removes voice packs after OS updates, and its first utterance can take up to a minute.
   - Firefox ships no voices of its own.

   **Grade: weak** (single project's testing).
7. Since Chrome 71, `speechSynthesis.speak()` throws if the document has not received a user activation. **Grade: moderate** (Chrome Developers 2018b).

### Spanish voices by platform

8. The Readium Spanish list (CC0) documents these preloaded or installable voices. **Grade: weak** (community-maintained list; Readium 2026b).

| Platform | Local Latin American voices (API name) | Local Spain voices | Exclude (network) |
|---|---|---|---|
| Windows (any browser) | `Microsoft Sabina - Spanish (Mexico)`, `Microsoft Raul - Spanish (Mexico)`; quality "normal" | Helena, Laura, Pablo | Edge `... Online (Natural)` voices |
| macOS, iOS, iPadOS | Paulina, Juan, Angelica (es-MX); Diego, Isabela (es-AR); Francisca (es-CL); Soledad, Jimena, Carlos (es-CO); quality "low/normal" | Mónica, Jorge, Marisol | none listed; novelty voices need filtering |
| Chrome desktop (all OS) | none | none | `Google español`, `Google español de Estados Unidos` |
| Android, ChromeOS | `Google español de Estados Unidos 1` to `4 (Natural)` (es-US), each with `-local` and `-network` engine variants | `Google español 1` to `5 (Natural)` | the `-network` variants |
| Linux desktop | not documented (see Not verified) | not documented | Chrome's Google voices |

9. Downloadable Windows natural voices work offline, but Chrome and Firefox do not list them properly. They appear in Edge only as online voices. **Grade: weak** (Readium 2026a).

### Browser speech recognition

10. Without on-device mode, the browser decides where recognition runs, and "your audio might be sent to a server-based recognition service". Mozilla's intent to ship notes that Blink "had a cloud-based path for a long time". **Grade: moderate** (MDN 2026a; Mozilla 2026).
11. Chrome added on-device recognition in Chrome 139 on desktop. Sites set `recognition.processLocally = true`, check `SpeechRecognition.available({langs, processLocally: true})` (returns `available`, `downloadable`, `downloading` or `unavailable`) and call `SpeechRecognition.install()`. Language packs are about 60 MB, with one copy per browser. Chrome for Android does not support `processLocally`. **Grade: moderate** (MDN 2026b; MDN BCD 2026; Chromium 2025).
12. The explainer states that with on-device processing "neither raw audio nor transcriptions leave the user's device". It lists 17 Chrome languages. Spanish appears only as `es-ES`; es-MX and es-US are not listed. **Grade: moderate** (WebAudio CG 2025).
13. Until a site calls `install()`, `available()` reports `downloadable` even when the pack is present (an anti-fingerprinting measure). Access is gated by the `on-device-speech-recognition` Permissions-Policy, whose default allowlist is `self`. A `quality` option (`command`, `dictation`, `conversation`) states the use case. **Grade: moderate** (MDN 2026a; MDN 2026b).
14. Firefox 160 (10 November 2026) shipped SpeechRecognition on desktop as a strictly on-device implementation in 40 languages, including `processLocally`, `available()` and `install()`. It is not available on Android. Firefox asks before downloading a language model (verifier: unsupported; not stated in the release notes, the intent thread, bug 2080908 or BCD). The engine is not named. **Grade: moderate** (MDN 2026d; Mozilla 2026; MDN BCD 2026).
15. Safari has had prefixed `webkitSpeechRecognition` since 14.1 but supports neither `processLocally` nor `available()`. A vendor blog reports that Safari on macOS 26 asks about sending data to Apple and fails with Wi-Fi off. **Grade: weak** (MDN BCD 2026; Addpipe 2026, vendor blog).
16. Chrome 142 added `phrases` (contextual biasing). It pushes recognition toward expected phrases, which is exactly what an assessment must not do. **Grade: moderate** (MDN BCD 2026).

### On-device recognition models

17. Whisper's word error rate on native Spanish depends strongly on model size. **Grade: moderate** (developer's own evaluation; Radford et al. 2022).

| Model (params) | FLEURS es | Common Voice 9 es | MLS es | 8-bit ONNX size (encoder + merged decoder) |
|---|---|---|---|---|
| tiny (39 M) | 15.9 | 30.3 | 19.2 | about 41 MB |
| base (74 M) | 9.9 | 19.6 | 12.8 | about 77 MB |
| small (244 M) | 5.6 | 10.3 | 7.8 | about 249 MB |
| medium (769 M) | 3.6 | 6.9 | 5.3 | not used |
| large-v2 (1550 M) | 3.0 | 5.6 | 4.2 | not used |
| large-v3-turbo (809 M) | not in paper | not in paper | not in paper | about 564 MB at q4f16 |

   WER figures come from Radford et al. 2022, appendix D. Sizes are the files on the onnx-community model pages (onnx-community 2026). The Whisper code and weights are MIT-licensed (OpenAI 2026).
18. Whisper's language identification reached only 80.3% on the 82 FLEURS languages it was trained on. A beginner's accented Spanish can therefore be detected as English, so the language must be forced to `es`. **Grade: moderate** (Radford et al. 2022).
19. About 1% of Whisper transcriptions contained whole hallucinated phrases or sentences, and 38% of those carried explicit harms. Hallucinations were more common when the audio had long non-speech stretches. **Grade: moderate** (one peer-reviewed study; Koenecke et al. 2024).
20. transformers.js v3 runs Whisper in the browser on WebGPU (`device: "webgpu"`) or WASM, with `dtype` set to fp32, fp16, q8 or q4. Its claim of "up to 100x faster than WASM" is a vendor headline. **Grade: weak** (Hugging Face 2024).
21. WebGPU support as of December 2026:
   - Chrome 113+ on Windows, macOS and ChromeOS. Linux from Chrome 144, Intel Gen12+ GPUs only.
   - Chrome for Android 121+.
   - Firefox 141+ on Windows and Apple-silicon macOS only (no Linux, no Android) (verifier: corrected; BCD gives Windows from 141, Apple-silicon macOS only from 145 on macOS Tahoe and 147 on older macOS, and no Intel Macs).
   - Safari 26, including iOS.

   A WASM fallback is therefore mandatory. **Grade: moderate** (MDN BCD 2026).
22. Smaller alternatives:
   - Moonshine Spanish base: about 64 MB quantized (verifier: size not confirmed; the docs give 58 M parameters), under the Moonshine Community Licence (free below USD 1M annual revenue, not MIT). Moonshine's streaming models are English-only (Moonshine AI 2026) (verifier: corrected; since 24 August 2026 the repository lists MIT-licensed Spanish Small Streaming (123 M parameters, WER 4.9%) and Tiny Streaming (34 M, WER 6.2%) models, and marks the Community-licensed Spanish Base as deprecated. Those WERs come from Moonshine's own 400-clip panel and are not comparable with Whisper's FLEURS figures. Default downloads come from download.moonshine.ai, so the files would have to be self-hosted). Moonshine Tiny claims 5 times less compute than Whisper tiny.en with no WER loss, on English only (Jeffries et al. 2024).
   - Vosk small Spanish: 39 MB, Apache-2.0, WER 16.0 on Common Voice. The 1.4 GB model reaches 7.5 (Alpha Cephei 2026).
   - A Spanish wav2vec2 CTC model (Apache-2.0): WER 8.82 on Common Voice 6.1 test, 1.26 GB at fp32 (Grosman 2021).

   **Grade: weak** (developer-reported figures).
23. Silero VAD is about 2 MB, processes a 30 ms chunk in under 1 ms on one CPU thread, and has a browser example using ONNX Runtime Web. **Grade: weak** (vendor; Silero 2026).

### Pronunciation scoring

24. Goodness of pronunciation (GOP) works in two steps. A forced alignment places each expected phone in time. The score is then the duration-normalized log-posterior of the expected phone against the best competing phone. It needs an acoustic model and the target transcript. **Grade: moderate** (Witt and Young 2000).
25. Self-supervised speech models (wav2vec 2.0, HuBERT) improved automatic pronunciation assessment over earlier baselines on child ESL data and speechocean762. **Grade: moderate** (Kim, Jeon et al. 2022).
26. Machine scores agree only moderately with human raters at fine grain. The best GOP-based transformer reached a Pearson correlation of 0.612 at phone level, 0.549 at word level and 0.742 at utterance level on speechocean762 (English L2). **Grade: moderate** (Gong et al. 2022).
27. A multilingual wav2vec2 model fine-tuned to output phone strings recognizes phones even in languages it was not trained on. The released checkpoint (`wav2vec2-xlsr-53-espeak-cv-ft`, Apache-2.0) is 1.26 GB at fp32, so an 8-bit version would still be roughly 300 MB or more (an estimate). **Grade: moderate** (Xu, Baevski and Auli 2021).
28. ASR-based pronunciation practice has a medium effect (g = 0.69). Explicit corrective feedback works best. **Grade: moderate** (meta-analysis; Ngo, Chen and Lai 2024) (verifier: downgraded from strong, one meta-analysis of 15 studies, all ESL/EFL learners of English, with ASR systems unlike an on-device Spanish recognizer).
29. Accurate, individualized automated pronunciation feedback remains an unsolved core problem of computer-assisted pronunciation training (CAPT). **Grade: weak** (viewpoint essay; Rogerson-Revell 2021) (verifier: the abstract names it a key current issue; "unsolved core problem" is the note's paraphrase).
30. Feasibility on the learner's device: record-and-compare and pitch overlay need no model; a transcript diff needs the 77 MB Whisper base; segment-level GOP needs a CTC acoustic model of 300 MB or more plus Viterbi alignment in JavaScript, which fits desktop WebGPU as an opt-in download only. Build-time forced alignment of the app's own audio is cheap with the Montreal Forced Aligner (McAuliffe et al. 2017) or CTC alignment with the Apache-2.0 Spanish wav2vec2 model. **Grade: weak** (engineering synthesis).

### Locally generated TTS: engines and licences

31. Piper (VITS-based) lives on as `OHF-Voice/piper1-gpl` under GPL-3.0. The MIT repository was archived on 6 October 2025. Piper "makes no license grant of its own over voice models". Whether a model, or audio it produces, is a derivative of its training recordings is "unsettled". **Grade: moderate** (OHF-Voice 2026a).
32. The Spanish Piper voices. Both es_MX voices use espeak-ng `es-419`. **Grade: moderate** (rhasspy 2026; OHF-Voice 2026b).

| Voice | Speakers | ONNX size | Dataset licence | Commercial-use list |
|---|---|---|---|---|
| es_MX-claude-high | 1 | 63 MB | Apache-2.0 | no: base model undocumented |
| es_MX-ald-medium | 1 | 63 MB | Unlicense | no: "recordings look like vlog audio", speaker consent unclear |
| es_AR-daniela-high | 1 | 114 MB | CC BY-SA 4.0 (OpenSLR 61) | no: fine-tuned from lessac |
| es_ES-davefx-medium | 1 | 63 MB | CC0 | yes |
| es_ES-sharvard-medium | 2 | 77 MB | CC BY 3.0 | yes |
| es_ES-carlfm-x_low | 1 | 28 MB | public domain | yes |
| es_ES-mls_9972/10246-low | 1 each | 63 MB | CC BY 4.0 | not reviewed here (verifier: the MODEL_CARD says fine-tuned from the Ryan voice, and COMMERCIAL_USE.md excludes Ryan-derived voices, so: no) |

33. Kokoro-82M has Apache-2.0 weights trained on permissively licensed audio. It has 3 Spanish voices (`ef_dora`, `em_alex`, `em_santa`, the last a Santa novelty voice), and its card says non-English support "may be absent or thin". Spanish uses espeak-ng `es`, the Spain variant. ONNX sizes: fp32 326 MB, q8 92 MB, plus 0.5 MB per voice. kokoro-js documents English voices only. **Grade: moderate** (hexgrad 2025; onnx-community 2026).
34. MMS-TTS Spanish is one VITS model of 36.3 M parameters per language under CC BY-NC 4.0 (Pratap et al. 2023). XTTS-v2 covers 17 languages, including Spanish, with 6-second voice cloning. Its Coqui Public Model License "allows only non-commercial use of a machine learning model and its outputs" and must travel with the outputs (Coqui 2023). F5-TTS checkpoints and the community Spanish fine-tune are CC BY-NC 4.0 (SWivid 2024). **Grade: moderate** (licence texts).
35. Chatterbox (MIT) has a 500 M Multilingual V3 that includes Spanish, plus a "Latam Spanish" single-language fine-tune. Every output carries an imperceptible Perth watermark. The project was retired in August 2026. **Grade: weak** (vendor README; Resemble AI 2026).
36. Supertonic 2 is a 66 M ONNX model for English, Korean, Spanish, Portuguese and French. It has 10 voice styles (F1 to F5, M1 to M5) under OpenRAIL-M. The vendor reports a real-time factor (RTF) of 0.012 to 0.015 on an M4 Pro CPU, against 0.12 to 0.14 for Kokoro on the same CPU. **Grade: weak** (vendor benchmark; Supertone 2026).
37. Qwen3-TTS (Apache-2.0, released January 2026) covers 10 languages, including Spanish, in 0.6 B and 1.7 B sizes. A CustomVoice variant offers 9 preset timbres and a VoiceDesign variant builds voices from text descriptions (verifier: VoiceDesign is published only at 1.7 B, and none of the 9 CustomVoice speakers is a native Spanish speaker; the card recommends each speaker's native language). CPU speed and Latin American accent quality are undocumented. **Grade: weak** (Qwen 2026).
38. espeak-ng ships `es` (Spain) and `es-419` (Latin America). A local phonemizer run produced:
   - `es`: *gracias* as [ˈɡɾaθjas] and *llegué* as [ʎeˈɣe].
   - `es-419`: [ˈɡɾasjas] and [ʝeˈɣe].

   **Grade: moderate** (deterministic local test; espeak-ng 2026).
39. Clean multi-speaker Latin American recordings exist under CC BY-SA 4.0: the crowdsourced Google sets on OpenSLR, for example SLR61 (Argentina) and SLR71 (Chile). Training new voices from them needs a GPU, and the developer machine has none. **Grade: weak** (Guevara-Rukoz et al. 2020).

### Local benchmark on the developer machine

These measurements were run for this note: one run each, on 8 cores of a Xeon E5-2630 v3, with a 10-sentence, 101-word Mexican Spanish text.

40. Synthesis speed, as wall time divided by audio duration (lower is faster): Piper `es_MX-ald-medium` 0.073 and `es_MX-claude-high` 0.104, both including model load; Kokoro int8 through kokoro-onnx 0.55 to 0.58 for `ef_dora` and `em_alex`. At Kokoro's rate, one hour of audio costs about 34 CPU minutes. **Grade: weak** (single run; rhasspy 2026; thewh1teagle 2025).
41. kokoro-onnx accepts `lang="es-419"`. With it, Kokoro's phonemes switch from [θ] to [s] at the same speed. **Grade: weak** (single run; thewh1teagle 2025).
42. A round trip through faster-whisper small (int8, language forced to `es`) gave WER 0.0% for both Kokoro voices with `es-419` phonemes, 5.9% for Piper claude-high and 9.9% for Piper ald-medium. Piper errors included *avacates* for *aguacates* and *Qué pae* for *¡Qué padre!*. Whisper base gave 5.0 to 13.9%. QA speed was RTF 0.56 to 0.74 for small and 0.22 to 0.29 for base. This measures how intelligible the TTS is to a machine, not its accent. **Grade: weak** (single run, single text; SYSTRAN 2025; Radford et al. 2022).
43. espeak-ng `es-419` misreads raw symbols: *$150* became "dólar ciento cincuenta", *1.º* became "uno punto o", *Sr.* split the sentence, and *3:30* became "tres treinta" rather than "tres y media". Words written out in full were read correctly. **Grade: weak** (single run; espeak-ng 2026).
44. Opus mono, encoded with ffmpeg libopus, used 2.1, 3.1 and 4.1 kB per second of speech at 16, 24 and 32 kbps. At 24 kbps that is about 11 MB per hour, or about 90 hours per GB. Xiph recommends 24 kbps mono for audiobooks and podcasts. **Grade: weak** for the sizes (single run); the bitrate guidance is codec documentation (Xiph 2026; Valin, Vos and Terriberry 2012).

### Audio delivery, encoding and storage

45. Opus support in the `audio` element:
   - Chrome 33+ and Firefox 15+.
   - Safari before 17.4: Opus only inside CAF.
   - Safari 17.5+: Opus in WebM.
   - iOS 18.4+: full support. On macOS, full support needs macOS 15.4.

   WebM is therefore the safest Opus container. **Grade: moderate** (caniuse 2026).
46. GitHub Pages limits: a published site may not exceed 1 GB, with a soft bandwidth limit of 100 GB per month. Git warns on files over 50 MiB and GitHub blocks files over 100 MiB. **Grade: moderate** (GitHub Docs 2026a; GitHub Docs 2026b).
47. Safari storage:
   - Safari deletes script-writable storage, including Cache API and IndexedDB, after 7 days of Safari use without interaction with the site. Home-screen web apps keep their own counter (WebKit 2020).
   - Since Safari 17, a browser origin may use up to 60% of the disk.
   - `navigator.storage.persist()` is granted by heuristics, such as being a home-screen app (WebKit 2023).

   **Grade: moderate**.

### Recording, pitch and playback mechanics

48. MediaRecorder exists in Safari 14.1+. Since Safari 18.4 it records WebM with Opus and can produce lossless ALAC or PCM tracks. Older Safari records MP4/AAC, so `MediaRecorder.isTypeSupported()` must pick the type. **Grade: moderate** (WebKit 2025; MDN BCD 2026).
49. The `echoCancellation`, `noiseSuppression` and `autoGainControl` constraints are only preferences unless given as `exact`. `track.getSettings()` reports what was applied. **Grade: moderate** (MDN 2026f).
50. Classic pitch (F0) trackers run comfortably in JavaScript:
   - YIN, a difference-function autocorrelation method (de Cheveigné and Kawahara 2002).
   - pYIN, which adds probabilistic thresholds and HMM smoothing (Mauch and Dixon 2014).
   - CREPE, a convolutional network that is more robust but needs a model download (Kim, Salamon et al. 2018).

   **Grade: moderate** (peer-reviewed algorithms; speed in browsers not measured here).
51. AudioWorklet runs in Chrome 66+, Firefox 76+ and Safari 14.1+. `HTMLMediaElement.preservesPitch` runs in Chrome 86+, Firefox 101+ and Safari 17.2+ (prefixed earlier). Slowed playback therefore needs no extra files. **Grade: moderate** (MDN BCD 2026).
52. English speakers learned Spanish words better from several talkers than from one at equal exposure. This is the basis for the voice-count rules in [[03-listening-pronunciation#Design rules|listening rules]]. **Grade: moderate** (Barcroft and Sommers 2005).

### Autoplay and iOS

53. Chrome's autoplay rules:
   - Muted autoplay is always allowed.
   - Sound needs a prior user interaction, or a Media Engagement Index above threshold on desktop.
   - An `AudioContext` created before a gesture starts `suspended` and needs `resume()` in a gesture.

   **Grade: moderate** (Chrome Developers 2018a).
54. With the iPhone side switch on silent, Web Audio is muted while `audio` elements still play. A WebKit engineer states that since iOS 17, setting `navigator.audioSession.type = "playback"` fixes this. The default type is `ambient`, which the switch mutes (verifier: corrected; the W3C draft and MDN give `auto` as the default type, and it is the WebKit engineer's comment that says WebKit's default behaves as `ambient`). The Audio Session API exists in Safari 16.4+. Its `play-and-record` type is meant for microphone use. **Grade: moderate** (WebKit Bugzilla 2024; W3C 2026; MDN 2026e; MDN BCD 2026).
55. On iOS and iPadOS, every browser behaves like Safari Mobile for speech features. **Grade: weak** (Readium 2026a).

### Recommended pipeline

The recommendation is one pipeline in two halves: a build "studio" on the developer machine, and a runtime "player" on the learner's device. It satisfies the local-only rule: models are downloaded once to the developer machine, nothing calls a hosted API, and every runtime file comes from the app's origin.

**Studio (8 CPU cores, no GPU), in order:**
- Content JSON holds each line's text, variety tag (`es-MX`, `es-419`, `es-AR`, `es-ES`), speaker role and level.
- Text normalization writes numbers, money, times, ordinals and abbreviations out as Mexican Spanish words.
- Phonemization uses espeak-ng `es-419` for every Latin American line and `es` only for Spain-tagged recognition items. A validator rejects θ or ʎ in any Latin American phoneme string.
- Synthesis uses Kokoro-82M at fp32 with explicit phonemes and voices `ef_dora` and `em_alex`, plus further audited voices. Supertonic 2 and Qwen3-TTS are candidate second engines once they pass the accent audit. Piper is used only for clean-chain voices, for example `es_ES-davefx-medium` for Spain recognition items.
- Round-trip QA transcribes every clip with local Whisper small (RTF about 0.6). Failures are regenerated or sent to human review, and a human spot-checks a sample.
- CTC forced alignment produces word timestamps for captions and tap-to-hear words.
- Clips are trimmed, loudness-normalized and encoded as Opus 24 kbps mono in WebM with content-hashed names. A manifest records engine, model hash, voice, phonemizer variant and licence.
- HVPT banks and pronunciation models come from consenting human speakers, per [[03-listening-pronunciation#Design rules|listening rules]].

Budget: 50 hours of audio costs about 28 CPU-hours of synthesis plus 28 to 37 CPU-hours of QA, and about 550 MB of Opus.

**Player (learner device):** Opus files cached by a service worker after consent; slow-down through `playbackRate` with `preservesPitch`; filtered `speechSynthesis` for dynamic text only; Whisper base q8 through transformers.js (WebGPU, else WASM) with Silero VAD and language forced to `es`, tiny for weak devices and small as a desktop opt-in; feedback by record-and-compare, a YIN pitch overlay in an AudioWorklet, and a transcript diff in phoneme space. Segment-level GOP is an opt-in desktop module.

## Design rules

1. **SPE-01** (moderate): Serve every curriculum clip (vocabulary, example sentence, dialogue, story, HVPT item) as a pre-generated file from the app's origin. A validator fails any content item with Spanish text but no resolvable audio path. Basis: Readium 2026a; MDN 2026a.
2. **SPE-02** (weak): Use `speechSynthesis` only for text created at run time (learner-typed or generated), never for curriculum items that have a pre-generated file. Basis: Readium 2026a; Readium 2026b.
3. **SPE-03** (weak): Pick a runtime voice in this order: read `getVoices()` at once and again on `voiceschanged` (wait at most 2 s); normalize `lang` (lowercase, `_` to `-`); keep only `localService === true`; rank es-MX, then es-US, es-419 and other Latin American tags, with es-ES only for items tagged `es-ES`; drop names on the Readium novelty and low-quality lists; if nothing is left, show "No offline Spanish voice on this device" and speak nothing. Basis: MDN 2026c; Readium 2026a; Readium 2026b.
4. **SPE-04** (weak): Unit-test the voice picker against mocked lists. It must reject `Google español`, `Google español de Estados Unidos`, every Edge `Online (Natural)` voice and every Android `-network` voice, and must pick `Microsoft Sabina - Spanish (Mexico)` over `Microsoft Helena - Spanish (Spain)` for an es-MX item. Basis: Readium 2026a; Readium 2026b.
5. **SPE-05** (moderate): Call `speechSynthesis.speak()`, `HTMLMediaElement.play()` with sound, and `AudioContext.resume()` only inside a user-activation handler. No sound plays before the learner's first tap in a session. Basis: Chrome Developers 2018a; Chrome Developers 2018b.
6. **SPE-06** (moderate): On iOS and iPadOS, when `navigator.audioSession` exists, set its `type` to `"playback"` before lesson audio and to `"play-and-record"` while the microphone is open. The release checklist includes a test on an iPhone with the side switch on silent. Basis: WebKit Bugzilla 2024; W3C 2026; MDN 2026e.
7. **SPE-07** (moderate): The code never calls `SpeechRecognition.start()` unless `processLocally` was set to true first and `SpeechRecognition.available({langs, processLocally: true})` resolved `"available"`. This browser-pack path stays disabled unless `research/00-synthesis.md` records an exception, and every speech feature works with it disabled. Basis: MDN 2026a; MDN 2026b; WebAudio CG 2025; Mozilla 2026.
8. **SPE-08** (moderate): Run multilingual Whisper (never an `.en` model) through transformers.js or ONNX Runtime Web from files on the app's origin, with base at q8 (about 77 MB) as the default, tiny at q8 (about 41 MB) for weak devices and small at q8 (about 249 MB) only as an opt-in desktop download; every call sets language `es` and task `transcribe`. Basis: Radford et al. 2022; onnx-community 2026; Hugging Face 2024.
9. **SPE-09** (weak): On first use of a speech feature, run a bundled 5-second Spanish clip through each tier and choose the largest one that returns in 2.5 s or less (WebGPU if `navigator.gpu` exists, else WASM). If tiny takes more than 5 s, disable recognition features and keep record-and-compare. Store the result on the device only. Basis: MDN BCD 2026; Hugging Face 2024.
10. **SPE-10** (moderate): Run a VAD (Silero VAD or equivalent, served from the app's origin) before recognition. Trim non-speech to at most 300 ms at each end, cap one utterance at 15 s, and discard the transcript when the VAD finds less than 0.3 s of speech. Basis: Koenecke et al. 2024; Silero 2026.
11. **SPE-11** (weak): When a transcript is used to judge the learner, never pass the target sentence or any part of it as prompt, prefix, `phrases` or other contextual bias. Basis: MDN BCD 2026; Radford et al. 2022.
12. **SPE-12** (weak): Compare transcript and target after converting both to espeak-ng `es-419` phonemes, with punctuation, case and stress marks removed. Seseo and yeísmo homophones (*casa*/*caza*, *vaya*/*valla*/*baya*, *hola*/*ola*) therefore count as matches (verifier: corrected; a local espeak-ng 1.52 run writes word-internal *ll* as [jj] and *y* as [ʝ] in `es-419`, so *valla* [ˈbajja] and *vaya* [ˈbaʝa], *calló* and *cayó*, *halla* and *haya* do not match unless the comparison also maps [jj] and [ʝ] to one symbol; the seseo pairs and *hola*/*ola* do match). Basis: espeak-ng 2026; Radford et al. 2022.
13. **SPE-13** (moderate): Word the feedback as what a machine listener caught, for example: "The app did not catch *aguacates*. Listen and try again." Every mismatch offers model replay and retry. A single mismatch never lowers a review grade or score, and no screen shows a 0 to 100 "pronunciation score". Basis: Ngo, Chen and Lai 2024; Koenecke et al. 2024; Gong et al. 2022.
14. **SPE-14** (moderate): Show phone-level verdicts only for the curriculum's target contrasts. Show them only when the GOP or alignment confidence passes a threshold calibrated on at least 200 native and 200 learner recordings, and name at most 2 segments per attempt. Basis: Witt and Young 2000; Gong et al. 2022; Rogerson-Revell 2021.
15. **SPE-15** (moderate): Capture analysis audio as mono Float32 PCM at 16 kHz through an AudioWorklet. Record a playback copy with MediaRecorder, choosing the first type that `isTypeSupported` accepts from `audio/webm;codecs=opus` and then `audio/mp4`. Never decode the MediaRecorder file for scoring. Basis: WebKit 2025; MDN BCD 2026.
16. **SPE-16** (weak): For pronunciation and pitch tasks, request `echoCancellation`, `noiseSuppression` and `autoGainControl` as false, and log `getSettings()` with each attempt. Keep them true for tasks where model audio plays through speakers while the microphone is open. Basis: MDN 2026f.
17. **SPE-17** (weak) (verifier: downgraded from moderate, Ngo, Chen and Lai 2024 tested ASR feedback, not record-and-compare, and the 3 dB and 30-day figures are design choices): Make record-and-compare a single tap that plays model then learner. Match the learner clip's loudness to the model within 3 dB. Keep recordings only in on-device storage and delete them after 30 days unless pinned. No request to any host carries audio. Basis: Ngo, Chen and Lai 2024; WebKit 2023.
18. **SPE-18** (moderate): Compute F0 on the device with YIN or pYIN (40 ms frames, 10 ms hop, 75 to 500 Hz search range). Plot voiced frames only, in semitones relative to each speaker's median F0, and overlay learner on model within 1 s of the end of recording. Basis: de Cheveigné and Kawahara 2002; Mauch and Dixon 2014; Barcroft and Sommers 2005 (verifier: Barcroft and Sommers studied multi-talker vocabulary learning and do not bear on pitch display; the grade rests on the two pitch-tracking papers).
19. **SPE-19** (moderate): Phonemize every Latin American line with espeak-ng `es-419` and pass explicit phonemes to the TTS engine. The build fails if any phoneme string of an item tagged es-MX or es-419 contains θ or ʎ, or if a Spain-tagged item is not phonemized with `es`. Basis: espeak-ng 2026; hexgrad 2025; thewh1teagle 2025.
20. **SPE-20** (weak): TTS source text contains no digits, currency or degree symbols, percent signs, ordinal indicators, Roman numerals or abbreviations such as *Sr.* or *Dra.* The validator regex `[0-9$%°ºª]|\b(Sr|Sra|Dr|Dra|Ud|Uds)\.` must match nothing. Write *ciento cincuenta pesos* and *las tres y media*. Basis: espeak-ng 2026.
21. **SPE-21** (moderate): Allow only TTS weights and voices whose licence chain permits public redistribution of outputs without a non-commercial clause: allowed are Kokoro-82M, Piper voices on the Piper commercial-use list, Supertonic 2 within OpenRAIL-M use limits, and Qwen3-TTS; excluded are XTTS-v2, F5-TTS checkpoints, MMS-TTS, `es_MX-ald-medium`, and `es_MX-claude-high` until its base model is documented. Basis: OHF-Voice 2026b; Coqui 2023; Pratap et al. 2023; SWivid 2024; hexgrad 2025.
22. **SPE-22** (weak): The audio manifest records, for every clip: engine, model file hash, voice ID or blend recipe, phonemizer and variant, generation parameters, licence, and the date. Shipping a voice also ships its model card. Basis: OHF-Voice 2026a; OHF-Voice 2026b.
23. **SPE-23** (weak): Before any voice is used for es-MX content, a reviewer audits it on a fixed 30-sentence set covering seseo, yeísmo, /x/, tap and trill, stress pairs (*papa*/*papá*, *término*/*termino*/*terminó*) and question intonation (*Tienes hambre.* / *¿Tienes hambre?* / *¿Dónde vives?*). It passes with 0 [θ] or [ʎ] realizations and at least 28 of 30 sentences judged natural Latin American speech. Basis: espeak-ng 2026; hexgrad 2025.
24. **SPE-24** (moderate): Keep at least 6 audited voices (at least 3 female, 3 male) in the core pool and voice every core vocabulary item with at least 3 of them. Two voices, including Kokoro blends, count as distinct only if a reviewer tells them apart in at least 9 of 10 ABX trials. Basis: Barcroft and Sommers 2005; hexgrad 2025; Supertone 2026.
25. **SPE-25** (weak): Run round-trip QA on every generated clip with local Whisper small or larger, language `es`, comparing in `es-419` phoneme space. Accept automatically at 0 errors for clips of up to 8 words and at most 5% WER for longer clips. Otherwise regenerate up to 3 times, then send to human review, and have a human spot-check at least 5% of accepted clips per voice. Basis: Radford et al. 2022; SYSTRAN 2025.
26. **SPE-26** (moderate): Encode speech as Opus mono at 24 kbps VBR in WebM, loudness-normalized to one project target within 1 LU, with at most 150 ms of leading and trailing silence and content-hashed file names; when `canPlayType('audio/webm; codecs="opus"')` returns an empty string, decode with a WASM Opus decoder served from the app's origin. Basis: Xiph 2026; caniuse 2026; Valin, Vos and Terriberry 2012.
27. **SPE-27** (moderate): Slow audio only at run time with `playbackRate` 0.75 or 0.85 and `preservesPitch` true (prefixed fallback). The build never ships separate slow renders. Basis: MDN BCD 2026.
28. **SPE-28** (moderate): Store every model in chunks of at most 50 MiB. Show its download size and ask before the first download. Cache it with the Cache API and call `navigator.storage.persist()`. Keep each published GitHub Pages repository under 900 MB in total. Basis: GitHub Docs 2026a; GitHub Docs 2026b; WebKit 2020; WebKit 2023.
29. **SPE-29** (moderate): Ship a Content-Security-Policy with `connect-src 'self'` and `media-src 'self' blob:`. A network log of a full speech session (playback, synthesis, recognition, scoring) shows zero requests to other hosts. Basis: MDN 2026a; GitHub Docs 2026a.

Related rule sets: voice counts and pitch feedback in [[03-listening-pronunciation#Design rules|listening rules]], speaking tasks and the local-recognition rule in [[04-speaking-fluency#Design rules|speaking rules]], model hosting in [[13-architecture-ai#Design rules|architecture rules]], licence checks in [[14-content-licensing-qa#Design rules|licensing rules]], and pronunciation measures in [[15-assessment-progress#Design rules|assessment rules]].

## Spanish-specific notes

**Seseo and yeísmo live in the phonemizer.** Kokoro and Piper turn text into phonemes with espeak-ng. Supertonic 2 ships a Unicode character indexer rather than a phonemizer, and Qwen3-TTS reads text tokens, so their variety can only be checked by listening (SPE-23). In espeak-ng, `es` gives Castilian distinción and the old *ll* lateral; `es-419` gives [s] for *c*, *z* and *s*, and [ʝ] for both *ll* and *y* (verifier: corrected; in a local espeak-ng 1.52 run `es-419` gives [ʝ] for *y* and word-initial *ll* (*llegué* [ʝeˈɣe]) but [jj] for word-internal *ll* (*calle* [ˈkajje], *pollo* [ˈpojjo]). Kokoro's vocabulary accepts [j], so an `es-419` build would voice a geminate glide that the θ/ʎ validator does not catch; the SPE-23 audit has to listen for it). Kokoro's default is `es`, so an unaudited Kokoro build would say *gracias* with [θ]. That would teach the wrong variety on every *cerveza*, *zócalo* and *hace*. Piper's es_MX voices already use `es-419`.

**Homophones under seseo and yeísmo.** Any text comparison has to accept pairs that sound identical in Mexico:
- *casa* and *caza*, *cocer* and *coser*, *ciervo* and *siervo*;
- *vaya*, *valla* and *baya*, *haya* and *halla*;
- *hola* and *ola* (silent *h*); *b* and *v* (both /b/).

Comparing in `es-419` phoneme space (SPE-12) handles all of these (verifier: corrected; it handles the seseo pairs, *hola*/*ola* and *b*/*v*, but espeak-ng writes *valla* and *halla* with [jj] and *vaya* and *haya* with [ʝ], so the yeísmo pairs need one more mapping step). Comparing spelling would wrongly mark a correct learner wrong whenever the recognizer picks the other spelling.

**Stress is written, so TTS depends on accent marks.** *papa* and *papá*, *hablo* and *habló*, *término*, *termino* and *terminó*: the written accent alone tells the engine where the stress goes. A missing tilde silently teaches the wrong word. The `spanish-reviewer` gate must run on TTS source text before synthesis, not only on displayed text.

**Spanish orthography is shallow, which helps scoring.** Letters map to sounds far more regularly than in English. A character-level CTC model is therefore close to a phone model, and forced alignment from spelling works well, apart from *h*, *b*/*v*, *c*/*s*/*z*, *ll*/*y*, *g*/*j* before *e* and *i*, *qu* and *rr*. The main intelligibility-critical targets for English speakers stay as listed in [[03-listening-pronunciation#Spanish-specific notes|listening notes]]: tap versus trill (*pero*, *perro*), full unstressed vowels, and stress.

**Linking blurs word boundaries.** Sinalefa merges vowels across words (*la amiga*, *¿qué es esto?*). Forced alignment and syllable-based pitch alignment need a merged-syllable option, or word timings for captions will drift.

**Mexican conventions for normalization.** In Mexico, *$* means pesos (*ciento cincuenta pesos*) and the decimal separator is a point. Times are said as *las tres y media* or *cuarto para las cuatro*, ordinals as *primero de mayo*. The normalizer should write these out (SPE-20), because espeak-ng reads *$150* as "dólar ciento cincuenta".

**Platform voices by variety.** The es-US Google natural voices on Android and ChromeOS sound Latin American and are acceptable for `es-419` runtime text. Argentine, Colombian, Chilean and Spain platform voices (see the table in Findings) may voice runtime text only for items tagged with that variety.

**Spain and voseo audio from clean sources.** For recognition items tagged `es-ES` (*vosotros habláis*), `es_ES-davefx-medium` (CC0) and `es_ES-sharvard-medium` (CC BY 3.0, two talkers) have clean chains. There is no clean-chain Piper voice for Rioplatense voseo (*vos hablás*): `es_AR-daniela-high` descends from lessac. Voseo items need a human speaker or an audited engine.

**Example lines for the accent audit (SPE-23):** *Gracias por la cerveza, estaba muy rica.* / *¿A qué hora sale el camión para Guadalajara?* / *Ayer llovió y no pudimos salir.* / *¡Qué padre! Nunca había visto un zócalo tan grande.* / *Perdón, ¿me lo repites más despacio, por favor?*

## Ambitious ideas

1. **A voice cast, not a voice list.** Each story character gets one fixed synthetic identity, defined as a Kokoro voice blend recipe or a Supertonic style. It keeps that identity across the whole course, recorded in the manifest. Learners meet the same café owner in A1 and B1, and talker variability still meets SPE-24. Evidence: multi-talker exposure helps L2 word learning (Barcroft and Sommers 2005). Reusing characters is a design bet.
2. **Machine-listener intelligibility probe.** Whisper base runs on the device with no target prompt and compares in phoneme space. It reports which words "came through", following the transcription view of intelligibility in [[03-listening-pronunciation#Ambitious ideas|listening ideas]]. It never gives a nativeness score. Evidence: explicit ASR feedback works (Ngo, Chen and Lai 2024). The risks are documented hallucinations (Koenecke et al. 2024).
3. **Tap or trill detector without a big model.** The trill in *perro* usually shows two or more brief closures, while the tap in *pero* shows one. A small on-device classifier on the aligned segment can count energy dips. VOT for *papá*, *taco* and *casa* can likewise be measured from the burst-to-voicing gap in the waveform. Both need only alignment plus signal processing. Evidence: visual VOT feedback helped English learners of Spanish, per [[03-listening-pronunciation#Findings|listening findings]]. The detectors themselves are untested.
4. **Karaoke captions from build-time alignment.** The studio force-aligns every clip (McAuliffe et al. 2017, or CTC with the Apache-2.0 Spanish model). The player then highlights words as they are spoken and lets learners tap any word to hear it alone, cut from the same clip. This is cheap at build time and free at run time.
5. **Shadowing with live pitch.** While the learner shadows with headphones, an AudioWorklet runs YIN and draws their contour over the model's in real time. Dynamic time warping then aligns the two for the replay. The pitch trackers are mature (de Cheveigné and Kawahara 2002; Mauch and Dixon 2014). The pedagogy is in [[04-speaking-fluency#Design rules|speaking rules]].
6. **"Better me" replay in the learner's own voice.** Nearest-neighbour voice conversion (kNN-VC) needs only a few minutes of reference speech. It could turn the model sentence into the learner's own timbre, so they hear themselves say it fluently. All audio would stay on the device (Baas, van Niekerk and Kamper 2023). Running it in a browser is unproven. Treat it as research for desktop WebGPU only.
7. **Same-origin audio shards.** GitHub Pages project sites under one account share an origin. Overflow audio packs can therefore live in sibling repositories (each under the 1 GB limit) and still satisfy "served from the app's own origin" (GitHub Docs 2026a). The bandwidth accounting per repository is unverified.

## Conflicts and open questions

- **Browser on-device recognition against "own origin".** Chrome 139+ and Firefox 160+ keep audio on the device, but the language pack comes from Google or Mozilla. That matches the privacy goal but not the letter of the project rule. SPE-07 keeps it off by default, which is consistent with SPK-23 in [[04-speaking-fluency#Design rules|speaking rules]]. If 00-synthesis grants an exception, note that Chrome lists only `es-ES` for Spanish.
- **Voice counts against licence-clean voices.** LIS-25 and LIS-26 in [[03-listening-pronunciation#Design rules|listening rules]] require at least 3 voices per item and 6 per level. Today only `ef_dora` and `em_alex` are clean and controllable for Latin American Spanish. Supertonic 2 (10 styles) and Qwen3-TTS might close the gap, but their Spanish accent is unaudited. The fallback is consenting human speakers, which costs recording time.
- **Piper's es_MX voices.** They are the fastest option and already use `es-419`, but Piper's own documentation flags both: speaker consent for `ald`, and an undocumented base model for `claude`. Asking the trainer of `claude-high` about its base could unblock it.
- **Synthetic voices in HVPT.** The listening note warns that HVPT evidence uses natural recordings only. This note's pipeline keeps HVPT banks human. Whether TTS talkers give the same perceptual benefit is untested.
- **Does Whisper hide learner errors?** Whisper is trained to output plausible text. It may "correct" a mispronounced word into the intended one, which would inflate intelligibility scores. A pilot with real A1 to B1 learner recordings, scored by human listeners, is needed before SPE-13 feedback ships.
- **Firefox version.** MDN's release notes and the bug tracker place on-device recognition in Firefox 160. Mozilla's intent thread had planned 161. This note follows the release notes.
- **Kokoro trained on `es`, fed `es-419`.** Feeding Latin American phonemes to a model trained on Castilian phoneme strings worked in the round-trip test (0% WER). Accent naturalness still needs the human audit (SPE-23).
- **Output licences are legally unsettled.** Piper takes no position on whether models or their audio inherit dataset licences. SPE-21 takes the conservative path. A legal reading belongs in [[14-content-licensing-qa#Conflicts and open questions|licensing questions]].
- **Bandwidth.** At the 100 GB per month soft limit, 1,000 learners each fetching the 77 MB Whisper base plus 25 MB of audio a month would use it all. Lazy loading and service-worker caching are mandatory, not optional.

## Not verified

- This session's web search budget ran out partway through the research. Claims below that depend on searching could not be checked further.
- Which engine Firefox 160 uses for on-device recognition, and whether its 40 languages include es-MX or es-US rather than only es-ES.
- Whether Chrome's on-device packs accept `es-MX` or `es-US` tags. The explainer lists only `es-ES`. A Chromebook `language-not-supported` report in a developer forum was not checked further.
- That Safari's `webkitSpeechRecognition` always sends audio to Apple. The only source is a vendor blog (Addpipe 2026), and WebKit source was not inspected.
- Which `speechSynthesis` voices desktop Linux exposes (speech-dispatcher and espeak-ng in Firefox or Chrome), and their `localService` values.
- Whether Android `-local` Google voices report `localService: true` in Chrome.
- The Latin American accent quality of Kokoro's Spanish voices, Supertonic 2, Qwen3-TTS, and Chatterbox's "Latam Spanish" pack. No listening test was done for this note.
- Supertonic's speed claims (vendor), and CPU speed of Qwen3-TTS and Chatterbox Multilingual on the developer machine.
- In-browser latency of Whisper tiny, base and small on WebGPU or WASM. No measured numbers were found, which is why SPE-09 measures on the device.
- Whisper's word error rate on English-accented learner Spanish, and its tendency to normalize learner errors.
- The 8-bit size of `wav2vec2-xlsr-53-espeak-cv-ft` (estimated from fp32), and whether any ONNX export of it runs in browsers.
- The maintenance status of vosk-browser (its GitHub page returned 404), and Vosk grammar-constrained recognition in the browser (verifier: the repository exists at github.com/ccoreilly/vosk-browser under Apache-2.0, last pushed December 2025; its last npm release, 0.0.8, dates from December 2022).
- Learner-perception studies of TTS for L2 listening (Cardoso, Smith and Garcia Fuentes 2015; Liakin, Cardoso and Liakina 2017). The abstracts could not be retrieved, so they are not cited as evidence.
- Whether iOS Safari requires a user gesture for the first `speechSynthesis` utterance, and whether Safari's `decodeAudioData` decodes Opus in WebM.
- Whether GitHub counts the Pages bandwidth soft limit per repository or per account.
- Which other Latin American countries have crowdsourced OpenSLR sets beyond SLR61 (Argentina) and SLR71 (Chile) (verifier: resolved; SLR72 Colombia, SLR73 Peru, SLR74 Puerto Rico and SLR75 Venezuela, all CC BY-SA 4.0; there is no Mexican set).
- Whether Kokoro fp32 sounds better than the int8 model used in the local benchmark.

## Sources

1. Addpipe (2026). A quick look at Apple's SpeechAnalyzer API (vendor blog, 17 August 2026). https://blog.addpipe.com/apple-speechanalyzer-api/
2. Alpha Cephei (2026). Vosk models. Accessed 12 December 2026. https://alphacephei.com/vosk/models
3. Baas, M., van Niekerk, B., & Kamper, H. (2023). Voice conversion with just nearest neighbors. *Interspeech 2023*, 2053-2057. https://doi.org/10.21437/Interspeech.2023-419
4. Barcroft, J., & Sommers, M. S. (2005). Effects of acoustic variability on second language vocabulary learning. *Studies in Second Language Acquisition, 27*(3). https://doi.org/10.1017/S0272263105050175
5. caniuse (2026). Opus audio format. Accessed 12 December 2026. https://caniuse.com/opus
6. Cardoso, W., Smith, G., & Garcia Fuentes, C. (2015). Evaluating text-to-speech synthesizers. In *Critical CALL: Proceedings of the 2015 EUROCALL Conference, Padova, Italy* (pp. 108-113). Research-publishing.net. Abstract not retrieved; listed only under Not verified. https://doi.org/10.14705/rpnet.2015.000318
7. Chrome Developers (2018a). Autoplay policy in Chrome. https://developer.chrome.com/blog/autoplay (verifier: the page is dated 13 September 2017; the policy it describes took effect in April 2018)
8. Chrome Developers (2018b). Deprecations and removals in Chrome 71. https://developer.chrome.com/blog/chrome-71-deps-rems
9. Chromium (2025). Intent to ship: On-device Web Speech API. blink-dev mailing list. https://groups.google.com/a/chromium.org/g/blink-dev/c/VNOok2dbmHM
10. Coqui (2023). Coqui Public Model License 1.0.0 (XTTS-v2 LICENSE.txt). https://huggingface.co/coqui/XTTS-v2/blob/main/LICENSE.txt
11. de Cheveigné, A., & Kawahara, H. (2002). YIN, a fundamental frequency estimator for speech and music. *The Journal of the Acoustical Society of America, 111*(4), 1917-1930. https://doi.org/10.1121/1.1458024
12. espeak-ng (2026). Supported languages (docs/languages.md) and the `es-419` voice definition. https://github.com/espeak-ng/espeak-ng/blob/master/docs/languages.md
13. GitHub Docs (2026a). GitHub Pages limits. https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
14. GitHub Docs (2026b). About large files on GitHub. https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github
15. Gong, Y., Chen, Z., Chu, I.-H., Chang, P., & Glass, J. (2022). Transformer-based multi-aspect multi-granularity non-native English speaker pronunciation assessment. *ICASSP 2022*, 7262-7266. https://doi.org/10.1109/ICASSP43922.2022.9746743 (results table: https://github.com/YuanGongND/gopt)
16. Grosman, J. (2021). wav2vec2-large-xlsr-53-spanish (model card). https://huggingface.co/jonatasgrosman/wav2vec2-large-xlsr-53-spanish
17. Guevara-Rukoz, A., Demirsahin, I., He, F., Chu, S.-H. C., Sarin, S., Pipatsrisawat, K., Gutkin, A., Butryna, A., & Kjartansson, O. (2020). Crowdsourcing Latin American Spanish for low-resource text-to-speech. *Proceedings of LREC 2020*, 6504-6513. Dataset page: https://www.openslr.org/71/
18. hexgrad (2025). Kokoro-82M model card and VOICES.md. https://huggingface.co/hexgrad/Kokoro-82M
19. Hugging Face (2024). Transformers.js v3: WebGPU support, new models and tasks, and more. https://huggingface.co/blog/transformersjs-v3
20. Jeffries, N., King, E., Kudlur, M., Nicholson, G., Wang, J., & Warden, P. (2024). Moonshine: Speech recognition for live transcription and voice commands. arXiv:2410.15608. https://arxiv.org/abs/2410.15608
21. Kim, E., Jeon, J.-J., Seo, H., & Kim, H. (2022). Automatic pronunciation assessment using self-supervised speech representation learning. *Interspeech 2022*, 1411-1415. https://doi.org/10.21437/Interspeech.2022-10245
22. Kim, J. W., Salamon, J., Li, P., & Bello, J. P. (2018). CREPE: A convolutional representation for pitch estimation. *ICASSP 2018*, 161-165. https://doi.org/10.1109/ICASSP.2018.8461329
23. Koenecke, A., Choi, A. S. G., Mei, K. X., Schellmann, H., & Sloane, M. (2024). Careless Whisper: Speech-to-text hallucination harms. *ACM FAccT 2024*, 1672-1681. https://doi.org/10.1145/3630106.3658996
24. Mauch, M., & Dixon, S. (2014). pYIN: A fundamental frequency estimator using probabilistic threshold distributions. *ICASSP 2014*, 659-663. https://doi.org/10.1109/ICASSP.2014.6853678
25. Liakin, D., Cardoso, W., & Liakina, N. (2017). The pedagogical use of mobile speech synthesis (TTS): Focus on French liaison. *Computer Assisted Language Learning, 30*(3-4), 325-342. Abstract not retrieved; listed only under Not verified. https://doi.org/10.1080/09588221.2017.1312463
26. McAuliffe, M., Socolof, M., Mihuc, S., Wagner, M., & Sonderegger, M. (2017). Montreal Forced Aligner: Trainable text-speech alignment using Kaldi. *Interspeech 2017*, 498-502. https://doi.org/10.21437/Interspeech.2017-1386
27. MDN Web Docs (2026a). Using the Web Speech API. Accessed 12 December 2026. https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API/Using_the_Web_Speech_API
28. MDN Web Docs (2026b). SpeechRecognition: available() static method. https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition/available_static
29. MDN Web Docs (2026c). SpeechSynthesisVoice: localService property. https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisVoice/localService
30. MDN Web Docs (2026d). Firefox 160 release notes for developers. https://developer.mozilla.org/en-US/docs/Mozilla/Firefox/Releases/160
31. MDN Web Docs (2026e). AudioSession: type property. https://developer.mozilla.org/en-US/docs/Web/API/AudioSession/type
32. MDN Web Docs (2026f). MediaTrackConstraints: autoGainControl property. https://developer.mozilla.org/en-US/docs/Web/API/MediaTrackConstraints/autoGainControl
33. MDN BCD (2026). mdn/browser-compat-data: api/SpeechRecognition, api/SpeechSynthesisVoice, api/GPU, api/MediaRecorder, api/AudioSession, api/AudioWorklet, api/HTMLMediaElement, api/StorageManager. Accessed 12 December 2026. https://github.com/mdn/browser-compat-data
34. Moonshine AI (2026). Moonshine repository and LICENSE. https://github.com/moonshine-ai/moonshine
35. Mozilla (2026). Intent to prototype and ship: Web Speech SpeechRecognition (on device). dev-platform mailing list, 16 September 2026. https://groups.google.com/a/mozilla.org/g/dev-platform/c/6f4l8P9hO6o
36. Ngo, T. T.-N., Chen, H. H.-J., & Lai, K. K.-W. (2024). The effectiveness of automatic speech recognition in ESL/EFL pronunciation: A meta-analysis. *ReCALL, 36*(1), 4-21. https://doi.org/10.1017/S0958344023000113
37. OHF-Voice (2026a). Piper voice licensing (LICENSING.md), piper1-gpl. https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/LICENSING.md
38. OHF-Voice (2026b). Piper commercial use (COMMERCIAL_USE.md), piper1-gpl. https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/COMMERCIAL_USE.md
39. onnx-community (2026). whisper-tiny, whisper-base, whisper-small, whisper-large-v3-turbo and Kokoro-82M-v1.0-ONNX model files. https://huggingface.co/onnx-community/whisper-base
40. OpenAI (2026). Whisper repository README. https://github.com/openai/whisper
41. Pratap, V., Tjandra, A., Shi, B., Tomasello, P., et al. (2023). Scaling speech technology to 1,000+ languages. arXiv:2305.13516. https://arxiv.org/abs/2305.13516 (MMS-TTS Spanish card: https://huggingface.co/facebook/mms-tts-spa)
42. Qwen (2026). Qwen3-TTS-12Hz-0.6B-CustomVoice model card. https://huggingface.co/Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice
43. Radford, A., Kim, J. W., Xu, T., Brockman, G., McLeavey, C., & Sutskever, I. (2022). Robust speech recognition via large-scale weak supervision. arXiv:2212.04356. https://arxiv.org/abs/2212.04356
44. Readium (2026a). SpeechSynthesis in browsers and OSes. https://readium.org/speech/docs/WebSpeech.html
45. Readium (2026b). Recommended Spanish voices for the Web Speech API (json/es.json, CC0). https://github.com/readium/speech/blob/main/json/es.json
46. Resemble AI (2026). Chatterbox repository. https://github.com/resemble-ai/chatterbox
47. rhasspy (2026). piper-voices: voices.json and Spanish MODEL_CARD files. https://huggingface.co/rhasspy/piper-voices
48. Rogerson-Revell, P. M. (2021). Computer-assisted pronunciation training (CAPT): Current issues and future directions. *RELC Journal, 52*(1), 189-205. https://doi.org/10.1177/0033688220977406
49. Silero (2026). Silero VAD repository. https://github.com/snakers4/silero-vad
50. Supertone (2026). Supertonic 2 model card. https://huggingface.co/Supertone/supertonic-2
51. SWivid (2024). F5-TTS model card (CC BY-NC 4.0). https://huggingface.co/SWivid/F5-TTS
52. SYSTRAN (2025). faster-whisper. https://github.com/SYSTRAN/faster-whisper
53. thewh1teagle (2025). kokoro-onnx. https://github.com/thewh1teagle/kokoro-onnx
54. Valin, J.-M., Vos, K., & Terriberry, T. (2012). Definition of the Opus audio codec. RFC 6716. https://doi.org/10.17487/RFC6716
55. W3C (2026). Audio Session (editor's draft). https://w3c.github.io/audio-session/ (verifier: the current editor's draft is dated 13 November 2024)
56. WebAudio CG (2025). On-device speech recognition explainer, Web Speech API repository. https://github.com/WebAudio/web-speech-api/blob/main/explainers/on-device-speech-recognition.md
57. WebKit (2020). Full third-party cookie blocking and more. https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/
58. WebKit (2023). Updates to storage policy. https://webkit.org/blog/14403/updates-to-storage-policy/
59. WebKit (2025). WebKit features in Safari 18.4. https://webkit.org/blog/16574/webkit-features-in-safari-18-4/
60. WebKit Bugzilla (2024). Bug 237322: webaudio api is muted when the iOS ringer is muted. https://bugs.webkit.org/show_bug.cgi?id=237322
61. Witt, S. M., & Young, S. J. (2000). Phone-level pronunciation scoring and assessment for interactive language learning. *Speech Communication, 30*(2-3), 95-108. https://doi.org/10.1016/S0167-6393(99)00044-8
62. Xiph.Org (2026). Opus recommended settings. https://wiki.xiph.org/Opus_Recommended_Settings
63. Xu, Q., Baevski, A., & Auli, M. (2021). Simple and effective zero-shot cross-lingual phoneme recognition. arXiv:2109.11680. https://arxiv.org/abs/2109.11680 (model: https://huggingface.co/facebook/wav2vec2-xlsr-53-espeak-cv-ft)
