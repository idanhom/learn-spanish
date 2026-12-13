# Verification of 12-browser-speech-audio

## Summary

All 63 sources exist and match their entries. All 15 DOIs resolve to the right paper (Crossref metadata matches authors, venue, volume and pages), and every URL in Sources is live. No source is fabricated. Most numbers match their sources exactly: the Whisper WER table (15 values from appendix D), the language-ID figure (80.3%), the ONNX model sizes, the GOPT correlations, the hallucination rates, the Piper voice table, the licence texts and the browser version numbers.

Six claims were wrong or unsupported:

- Finding 22 said Moonshine's streaming models are English-only. Since 24 August 2026 the repository lists MIT-licensed Spanish Small Streaming (123 M) and Tiny Streaming (34 M) models. The Community-licensed Spanish Base is now deprecated.
- SPE-12 and two Spanish-specific notes said that `es-419` phonemes make the yeísmo pairs match. A local espeak-ng 1.52 run writes word-internal *ll* as [jj] and *y* as [ʝ], so *valla*/*vaya*, *halla*/*haya* and *calló*/*cayó* do not match. The seseo pairs, *hola*/*ola* and *b*/*v* do match. The same run means an `es-419` Kokoro build voices *calle* with a geminate glide that the θ/ʎ validator does not catch.
- Finding 21 put Firefox WebGPU on Apple-silicon macOS from 141. BCD gives 145 (macOS Tahoe) and 147 (older macOS), and no Intel Macs.
- Finding 54 gave `ambient` as the Audio Session default. The W3C draft and MDN give `auto`; only the WebKit engineer's comment says WebKit's default behaves as `ambient`.
- Finding 14 said Firefox asks before downloading a language model. No source states it.
- Finding 22 gave the Moonshine Spanish Base as about 64 MB. No source gives a size (58 M parameters).

Two grades were too high. Finding 28 (Ngo, Chen and Lai) went from strong to moderate: it is one meta-analysis of 15 English-learner studies. SPE-17 went from moderate to weak: its cited meta-analysis tested ASR feedback, not record-and-compare. No finding or rule is now graded strong.

The Spanish examples are correct. Accents, ¿ and ¡, and Mexican usage (*camión*, *¡Qué padre!*, *cuarto para las cuatro*, *primero de mayo*, *$* for pesos, the decimal point) are all right.

The note matches the user's constraint that everything runs locally with no Azure or other hosted API. It excludes network voices, keeps browser vendor recognition off by default, and generates and recognizes speech with local models served from the app's origin. The newly found Moonshine Spanish streaming models also fit that constraint (MIT, on-device), but they download from Moonshine's server by default, so they would have to be self-hosted.

Method: Crossref, OpenAlex and Semantic Scholar metadata and abstracts; arXiv API abstracts; the Whisper paper's tables (ar5iv HTML); raw files from GitHub (Readium, Piper, Moonshine, Silero, Chatterbox, kokoro-onnx, kokoro.js, espeak-ng, Whisper, faster-whisper, GOPT, Kaldi, mdn/content, mdn/browser-compat-data, caniuse); the Hugging Face API for model files, sizes and licences; Bugzilla REST for Mozilla and WebKit bugs; whattrainisitnow for Firefox dates; live fetches of GitHub Docs, WebKit, Chrome, Xiph, Vosk, OpenSLR, ACL Anthology and Addpipe pages. The espeak-ng claims were re-run locally with the espeak-ng 1.52.0 library that kokoro-onnx uses, and the Opus sizes were re-measured with ffmpeg libopus. The session's web search budget was used up on the first search, so every check used direct fetches of known URLs.

## Results

| Claim | Source | Status | Action taken |
|---|---|---|---|
| F1: `localService` read-only boolean, true for a local synthesizer; Chrome 33, Firefox 49, Safari 7 | MDN 2026c; MDN BCD 2026 | confirmed | None |
| F2: Readium says `localService` "seems to be working as expected" | Readium 2026a | confirmed | None |
| F3: Chrome desktop Google voices need online access with no offline fallback; fail past about 14 s; no `boundary` events | Readium 2026a; Readium 2026b | confirmed | None |
| F4: 45 Edge "Online (Natural)" Spanish voices including Dalia (es-MX); ML voices need network; Edge on Android returns an empty list | Readium 2026a; es.json | confirmed | None (45 counted in es.json) |
| F5: listen for `voiceschanged` and also call `getVoices()` directly | MDN 2026a | confirmed | None |
| F6: Safari `default: true` for every voice, omits downloaded variants, "can drop voices after an upgrade" | Readium 2026a | partly | Clarified: voices disappear when the user installs a higher-quality variant, not after an OS update |
| F6: iOS lists voices twice; ChromeOS drops packs after updates, first utterance up to a minute; Firefox ships no voices | Readium 2026a | confirmed | None |
| F6: Chrome on Android returns an unfiltered list, uses `es_US`, falls back to English | Readium 2026a | partly | Corrected: Readium's example is lowercase (`en_us`) |
| F7: since Chrome 71, `speechSynthesis.speak()` throws without user activation | Chrome Developers 2018b | confirmed | None |
| F8 table: Windows Sabina, Raul, Helena, Laura, Pablo ("normal"); Apple es-MX, es-AR, es-CL, es-CO and Spain voices ("low/normal"); Android and ChromeOS Google es-US 1 to 4 and es-ES 1 to 5 with `-local`/`-network` variants | Readium 2026b | confirmed | None (es-ES 4 and 5 list no `-network` variant) |
| Readium voice JSON is CC0 | Readium README | confirmed | None (repository code is BSD-3-Clause) |
| F9: Windows natural voices work offline but show in Edge only as online voices | Readium 2026a | confirmed | None |
| F10: "your audio might be sent to a server-based recognition service"; Blink "had a cloud-based path for a long time" | MDN 2026a; Mozilla 2026 | confirmed | None |
| F11: Chrome 139 desktop; `processLocally`, `available()`, `install()`; packs about 60 MB, one copy per browser; no Chrome for Android | MDN 2026b; MDN BCD 2026; Chromium 2025 | confirmed | None (the intent first targeted M135; BCD gives 139) |
| F12: "neither raw audio nor transcriptions leave the user's device"; 17 Chrome languages; Spanish only as es-ES | WebAudio CG 2025 | confirmed | None |
| F13: `available()` reports `downloadable` until `install()`; Permissions-Policy default `self`; `quality` values command, dictation, conversation | MDN 2026a; MDN 2026b | confirmed | None |
| F14: Firefox 160 on 10 November 2026, desktop only, strictly on-device, 40 languages, with `processLocally`, `available()`, `install()` | MDN 2026d; MDN BCD 2026; Bugzilla 2080908; whattrainisitnow | confirmed | None |
| F14: "Firefox asks before downloading a language model" | Not in release notes, intent thread, bug or BCD | unsupported | Marked unsupported in place |
| F14 engine not named; Mozilla planned 161 (Conflicts) | Mozilla 2026 | confirmed | None |
| F15: Safari prefixed recognition since 14.1, no `processLocally` or `available()`; macOS 26 Safari prompts about sending data to Apple and fails with Wi-Fi off | MDN BCD 2026; Addpipe 2026 | confirmed | None |
| F16: `phrases` added in Chrome 142 | MDN BCD 2026 | confirmed | None (Firefox 160 accepts `phrases` but ignores them) |
| F17: Whisper WER for Spanish, FLEURS 15.9/9.9/5.6/3.6/3.0, CV9 30.3/19.6/10.3/6.9/5.6, MLS 19.2/12.8/7.8/5.3/4.2 | Radford et al. 2022, Tables 10, 11, 13 | confirmed | None |
| F17: parameter counts 39, 74, 244, 769, 1550, 809 M | OpenAI 2026 | confirmed | None |
| F17: 8-bit ONNX sizes 41, 77, 249 MB; turbo q4f16 564 MB | onnx-community 2026 (Hugging Face API) | confirmed | None (10.1+30.7, 23.2+53.7, 92.3+156.8, 370.0+193.5 MB) |
| F17: Whisper code and weights MIT | OpenAI 2026 | confirmed | None |
| F18: language ID 80.3% on the 82 FLEURS languages in the training data | Radford et al. 2022, section 3.6 | confirmed | None (best model) |
| F19: about 1% of transcriptions hallucinated; 38% of those harmful; more with longer non-vocal durations | Koenecke et al. 2024 | confirmed | None |
| F20: transformers.js v3, WebGPU or WASM, dtypes fp32/fp16/q8/q4, "up to 100x faster than WASM" | Hugging Face 2024 | confirmed | None |
| F21: WebGPU in Chrome 113+ (Windows, macOS, ChromeOS), Linux from 144 on Intel Gen12+; Chrome Android 121; Safari 26 including iOS | MDN BCD 2026 | confirmed | None |
| F21: Firefox 141+ on Windows and Apple-silicon macOS | MDN BCD 2026 | partly | Corrected: macOS from 145 (Tahoe) or 147 (older), no Intel Macs |
| F22: Moonshine Community Licence, free below USD 1M revenue; Spanish Base not MIT | Moonshine AI 2026 (LICENSE) | confirmed | None |
| F22: Moonshine streaming models are English-only | Moonshine AI 2026 (LICENSE, available-models.md) | unsupported | Corrected: MIT Spanish Small and Tiny Streaming models since 24 August 2026 |
| F22: Moonshine Spanish Base about 64 MB quantized | Moonshine docs (58 M parameters) | unsupported | Marked size not confirmed |
| F22: Moonshine Tiny 5x less compute than Whisper tiny.en with no WER increase (English) | Jeffries et al. 2024 | confirmed | None |
| F22: Vosk small Spanish 39 MB, Apache-2.0, 16.0 on CV test; big model 1.4 GB, 7.5 | Alpha Cephei 2026 | confirmed | None |
| F22: Spanish wav2vec2 CTC WER 8.82, Apache-2.0, 1.26 GB fp32 | Grosman 2021 (card and file list) | confirmed | None (trained on CV 6.1; the card's eval script names the CV 6.0 test split) |
| F23: Silero VAD about 2 MB, under 1 ms per 30 ms chunk on one thread, browser example with ONNX Runtime Web | Silero 2026 | confirmed | None (the browser example is a third-party project; licence MIT) |
| F24: GOP as duration-normalized log posterior of the expected phone against the best competitor, after forced alignment | Witt and Young 2000 (metadata); Kaldi GOP recipe | confirmed | None (abstract elided by publisher; definition checked against Kaldi's description of Witt et al.) |
| F25: wav2vec 2.0 and HuBERT beat baselines on Korean child ESL data and speechocean762 | Kim, Jeon et al. 2022 | confirmed | None |
| F26: GOPT phone 0.612, word 0.549, utterance 0.742 on speechocean762 | Gong et al. 2022; GOPT README | confirmed | None |
| F27: phoneme model recognizes unseen languages; checkpoint Apache-2.0, 1.26 GB fp32 | Xu, Baevski and Auli 2021; Hugging Face API | confirmed | None (300 MB at 8 bits is the note's own estimate, about 1.26 GB / 4) |
| F28: g = 0.69, medium; explicit corrective feedback largely effective | Ngo, Chen and Lai 2024 | partly | Numbers confirmed; downgraded from strong to moderate (one meta-analysis, 15 studies, English learners only) |
| F29: accurate individualized feedback is an unsolved core problem | Rogerson-Revell 2021 abstract | partly | Noted that the abstract calls it a key current issue; weak grade kept |
| F30: device feasibility synthesis | Findings 17, 27; McAuliffe et al. 2017 | confirmed | None (internally consistent; weak grade appropriate) |
| F31: piper1-gpl is GPL-3.0; MIT repository archived 6 October 2025; no licence grant over voices; derivative status "unsettled" | OHF-Voice 2026a; GitHub | confirmed | None |
| F32 table: sizes 63/63/114/63/77/28/63 MB, speakers, dataset licences, commercial-use verdicts; both es_MX voices use `es-419` | rhasspy 2026 (voices.json, MODEL_CARDs, .onnx.json); OHF-Voice 2026b | confirmed | None |
| F32: mls_9972/10246 "not reviewed here" | MODEL_CARD; COMMERCIAL_USE.md | partly | Filled in: fine-tuned from Ryan, which COMMERCIAL_USE excludes |
| F33: Kokoro Apache-2.0, permissive data; `ef_dora`, `em_alex`, `em_santa`; espeak-ng `es`; "may be absent or thin"; ONNX fp32 326 MB, q8 92 MB, 0.5 MB per voice; kokoro-js lists English voices only | hexgrad 2025; onnx-community 2026; kokoro.js README | confirmed | None |
| F34: MMS-TTS spa 36.3 M, CC BY-NC 4.0; XTTS-v2 17 languages, 6-second cloning, CPML "non-commercial use of a machine learning model and its outputs", terms travel with outputs; F5-TTS and the Spanish fine-tune CC BY-NC 4.0 | Hugging Face cards and API; Coqui 2023; SWivid 2024 | confirmed | None |
| F35: Chatterbox MIT; Multilingual V3 at 500 M with Spanish; "Latam Spanish" pack; Perth watermark on every output; retired August 2026 | Resemble AI 2026 | confirmed | None (the Latam pack is MIT on Hugging Face) |
| F36: Supertonic 2, 66 M, en/ko/es/pt/fr, F1 to F5 and M1 to M5, OpenRAIL-M; RTF 0.012 to 0.015 vs Kokoro 0.124 to 0.144 on M4 Pro CPU | Supertone 2026 | confirmed | None |
| F37: Qwen3-TTS Apache-2.0, January 2026, 10 languages, 0.6 B and 1.7 B, 9 preset timbres, VoiceDesign | Qwen 2026; Hugging Face API | partly | Added: VoiceDesign is 1.7 B only; no preset speaker is a native Spanish speaker |
| F38: espeak-ng `es` gives [ˈɡɾaθjas], [ʎeˈɣe]; `es-419` gives [ˈɡɾasjas], [ʝeˈɣe] | espeak-ng 2026; local re-run (espeak-ng 1.52.0) | confirmed | None |
| F39: OpenSLR SLR61 (Argentina) and SLR71 (Chile), CC BY-SA 4.0; LREC 2020, 6504-6513 | OpenSLR; ACL Anthology | confirmed | None |
| F40: Piper 5 to 8 times faster than Kokoro; 34 CPU minutes per audio hour | Arithmetic on F40's figures | confirmed | None (0.55/0.104 = 5.3, 0.58/0.073 = 7.9; 0.57 x 60 = 34) |
| F40, F42: measured RTFs, round-trip WERs, Piper error examples | Local single runs | unreachable | None (model files are no longer on disk; not re-run) |
| F41: kokoro-onnx accepts `lang="es-419"`, which switches [θ] to [s] | kokoro-onnx source; local espeak-ng run | confirmed | None (speed not re-run) |
| F43: `es-419` reads *$150* "dólar ciento cincuenta", *1.º* "uno punto o", splits at *Sr.*, *3:30* "tres treinta" | Local re-run (espeak-ng 1.52.0) | confirmed | None |
| F44: Opus mono 2.1, 3.1, 4.1 kB/s at 16, 24, 32 kbps; about 11 MB per hour, 90 hours per GB | Local re-run (ffmpeg libopus, two speech clips) | confirmed | None (re-run gave 2.2 to 2.4, 3.1 to 3.3, 4.1 to 4.3 kB/s) |
| F44: Xiph recommends 24 kbps mono for audiobooks and podcasts | Xiph 2026 | confirmed | None |
| F45: Opus in `audio`: Chrome 33, Firefox 15, Safari CAF only before 17.4, WebM from 17.5, iOS 18.4 full, macOS needs 15.4 | caniuse 2026 (data file) | confirmed | None (17.4 had WebM with a known regression) |
| F46: Pages site max 1 GB; 100 GB per month soft bandwidth; Git warns above 50 MiB; GitHub blocks above 100 MiB | GitHub Docs 2026a; 2026b | confirmed | None |
| F47: 7-day cap on script-writable storage, home-screen apps keep their own counter; 60% origin quota since Safari 17; `persist()` granted by heuristics | WebKit 2020; WebKit 2023 | confirmed | None |
| F48: MediaRecorder in Safari 14.1; Safari 18.4 records WebM with Opus and lossless ALAC or PCM | WebKit 2025; MDN BCD 2026 | confirmed | None |
| F49: `echoCancellation` and related constraints are preferences unless `exact` | MDN 2026f | confirmed | None |
| F50: YIN, pYIN, CREPE descriptions | de Cheveigné and Kawahara 2002; Mauch and Dixon 2014; Kim, Salamon et al. 2018 | confirmed | None (metadata and titles; abstracts elided by publishers) |
| F51: AudioWorklet Chrome 66, Firefox 76, Safari 14.1; `preservesPitch` Chrome 86, Firefox 101, Safari 17.2, prefixed earlier | MDN BCD 2026 | confirmed | None |
| F52: English speakers learned Spanish words better from several talkers than one at equal exposure | Barcroft and Sommers 2005 | confirmed | None (Experiment 2; Experiment 1 varied voice type and found no difference) |
| F53: Chrome autoplay rules, MEI on desktop, `AudioContext` starts suspended | Chrome Developers 2018a | confirmed | None |
| F54: silent switch mutes Web Audio; WebKit engineer says `playback` fixes it since iOS 17; Audio Session in Safari 16.4; `play-and-record` for microphone use | WebKit Bugzilla 237322; MDN BCD 2026; MDN 2026e | confirmed | None |
| F54: the default type is `ambient` | W3C 2026; MDN 2026e | partly | Corrected: spec and MDN default is `auto` |
| F55: all iOS browsers behave like Safari Mobile for speech | Readium 2026a | confirmed | None |
| Summary bullets (11 MB per hour, 5 to 8 times, 77 MB, 15.9 to 5.6%, about 0.6, 300 MB) | Findings above | confirmed | None |
| Pipeline budget: 28 CPU-hours synthesis, 28 to 37 QA, 550 MB for 50 hours; 1,000 learners at 102 MB exceed 100 GB | Arithmetic | confirmed | None |
| SPE-12: seseo and yeísmo homophones match in `es-419` phoneme space | Local espeak-ng 1.52.0 run | unsupported | Corrected: *valla*/*vaya*, *halla*/*haya*, *calló*/*cayó* differ ([jj] against [ʝ]) |
| Spanish notes: `es-419` gives [ʝ] for both *ll* and *y* | Local espeak-ng 1.52.0 run | partly | Corrected: word-internal *ll* is [jj]; noted the validator gap |
| Spanish notes: `es-419` comparison handles all listed homophones | Local espeak-ng 1.52.0 run | partly | Corrected: seseo pairs, *hola*/*ola*, *b*/*v* match; yeísmo pairs need one more mapping |
| SPE-17 graded moderate | Ngo, Chen and Lai 2024 (ASR feedback); WebKit 2023 | partly | Downgraded from moderate to weak |
| SPE-18 cites Barcroft and Sommers 2005 | Barcroft and Sommers 2005 abstract | partly | Note added: not relevant to pitch display; grade kept on the pitch papers |
| Other 26 rules (SPE-01 to 11, 13 to 16, 19 to 29): grades consistent with cited findings | Various | confirmed | None |
| Not verified: vosk-browser GitHub page returned 404 | GitHub API; npm | partly | Note added: repository exists (Apache-2.0), last push December 2025, last npm release 2022 |
| Not verified: other Latin American OpenSLR sets | OpenSLR 72 to 75 | confirmed | Resolved in place: Colombia, Peru, Puerto Rico, Venezuela; no Mexican set |
| Source years: Chrome Developers 2018a, W3C 2026 | Page dates | partly | Notes added: autoplay page dated 13 September 2017; Audio Session draft dated 13 November 2024 |
| Cross-references: LIS-25 (3 voices per item), LIS-26 (6 per level), SPK-23 (no browser recognition) and all wiki-link targets | 03 and 04 notes; heading check | confirmed | None |
| Existence and metadata of all 63 sources; 15 DOIs; all URLs | Crossref; doi.org; HTTP checks | confirmed | None (publisher 403s and the caniuse 406 are bot blocks, not dead links) |
| Spanish examples: accents, ¿ ¡, *camión*, *¡Qué padre!*, *zócalo*, *cuarto para las cuatro*, *primero de mayo*, *1.º*, stress pairs, *vosotros habláis*, *vos hablás* | Spanish check | confirmed | None |
| Local-only constraint from the user's request | Project rules; note's pipeline | confirmed | None |

## Could not check

- The local benchmark itself (F40 RTFs, F42 round-trip WERs and the *avacates* and *Qué pae* errors). The model files are no longer on the machine, so the runs were not repeated. Only their arithmetic was checked.
- The size of the Moonshine Spanish Base model. The docs give 58 M parameters but no file size, and the model is not on Hugging Face under Useful Sensors.
- Whether Firefox prompts before downloading a recognition model. No source was found, and the web search budget was already used up.
- Full texts of Witt and Young (2000), de Cheveigné and Kawahara (2002), Mauch and Dixon (2014) and Kim, Salamon et al. (2018). Publishers elide their abstracts in the open APIs. The descriptions were checked against titles, metadata and Kaldi's description of GOP.
- Baas, van Niekerk and Kamper (2023), "a few minutes of reference speech" (ambitious idea 6). The abstract says only "a few examples"; the paper body was not read.
- How a Kokoro voice sounds when fed `es-419` [jj] for *ll*. This needs a listening test, which falls under SPE-23.
- Items the note already lists as unverified: Firefox 160's engine and language list, Chrome pack support for es-MX or es-US, Linux voice lists, Android `-local` voices' `localService`, accent quality of every engine, in-browser Whisper latency, Whisper on learner Spanish, iOS gesture rules for `speechSynthesis`, Safari `decodeAudioData` for Opus in WebM, and the Cardoso and Liakin abstracts (their metadata was confirmed).
