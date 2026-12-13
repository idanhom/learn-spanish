# Architecture and on-device AI for a static Spanish learning app

## Summary

- GitHub Pages serves static files with no custom headers (observed `cache-control: max-age=600`, no COOP or COEP), 1 GB per site, a soft 100 GB per month of bandwidth, and a 100 MiB git file cap. Every project site of one owner shares the origin `idanhom.github.io`, so storage, quota and eviction are shared too (GitHub Docs 2026a; GitHub Docs 2026b; MDN 2026e).
- Keep progress in IndexedDB as an append-only review log. ts-fsrs replays that log deterministically, so card states are a cache and two devices merge by taking the union of events (open-spaced-repetition 2026a).
- Browser storage is "best effort". Safari deletes script-written data after 7 days of Safari use without a visit, unless the app runs from the Home Screen. On iOS, the Home Screen app also has its own empty storage (Wilander 2020; LePage 2024). Persistence requests, backup reminders and a serverless transfer path are therefore core features.
- Transfer without a server: one compressed payload goes into a `.txt` file, a fragment-only restore link or QR frames. A single QR code holds at most 2,953 bytes, and a near-B1 card snapshot is about 20 to 60 KB, so one QR code cannot carry it (Wikipedia 2026a; measured here).
- Per-skill mastery: use FSRS retrievability plus a simple moving average. Deep knowledge tracing needs population data that a serverless app never collects, and simpler models match it (Khajah et al. 2016; Gervet et al. 2020; Pelánek and Řihák 2017) (verifier: partly; Gervet et al. found DKT ahead on very large datasets and where precise timing matters).
- The conversation partner is scripted by default. A small local LLM (290 to 705 MB on download) is an opt-in layer, served from the app's origin and checked turn by turn. Prompting alone drifts back toward native-level text even in 7B to 12B models (Almasi and Kristensen-McLachlan 2025) (verifier: partly; the paper says the level differences shrink as models "revert to unconstrained behavior", not that the text reaches native level). Chrome's Prompt API needs a desktop with more than 4 GB of VRAM, or 16 GB of RAM, plus 22 GB of free disk. Its model also comes from the browser vendor, not from our origin (Chrome Developers 2026a).
- Answer checking ignores accent marks but never treats ñ as n. It reports accents that change the word, and it tolerates one typo only when the typo does not form another real word (Damerau 1964; Heift 2004).

## Findings

Grading convention for platform facts: **strong** means a normative specification, or behaviour verified here by a direct test or observation. **Moderate** means official vendor documentation. **Weak** means a blog, an issue thread or a vendor marketing claim. Research findings use the usual meaning (replicated or meta-analytic, several studies, single study, myth).

### Hosting on GitHub Pages under a project sub-path

A project site is published at `https://<owner>.github.io/<repository>` (GitHub Docs 2026b). An origin is scheme plus host plus port, and IndexedDB and Web Storage are separated by origin only (MDN 2026e). Every project site of the same owner therefore shares one origin, one storage quota and one eviction fate. Any of those sites can read the others' IndexedDB. `github.io` is on the Public Suffix List, so different owners do get different sites (Public Suffix List 2026). **Grade: strong.** (GitHub Docs 2026b; MDN 2026e)

A service worker's default scope is the directory of its script (Archibald n.d.). A root user site (`<owner>.github.io` repository) could register a worker with scope `/`, and that worker would intercept requests under every project path. A wider scope needs the `Service-Worker-Allowed` response header, which Pages cannot send (verifier: the header is not in Archibald's article; confirmed on MDN's ServiceWorkerContainer.register() page, https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerContainer/register). **Grade: moderate.** (Archibald n.d.)

Published sites are capped at 1 GB. Bandwidth has a soft limit of 100 GB per month, and requests that trip rate limits get HTTP 429 (GitHub Docs 2026a). Git blocks files larger than 100 MiB and warns above 50 MiB (GitHub Docs 2026c). **Grade: moderate** (vendor documentation).

A `curl -I` request on 2026-12-12 against two Pages project sites returned `cache-control: max-age=600`, `access-control-allow-origin: *`, and no COOP, COEP or CSP headers. Pages offers no way to set custom headers. Users have asked for COOP and COEP since at least March 2022, without result (GitHub Community n.d.) (verifier: corrected; discussion 13309 was opened on 23 March 2022, not 2021, and GitHub staff replied in July 2023 with "No ETA"). The usual workaround is a service worker that adds the headers (gzuidhof n.d.). That worker must sit in its own file on the same origin, and it reloads the page on the first visit. **Grade: strong** for the observed headers. **Grade: weak** for the workaround's reliability (issue threads report reload loops).

Consequence: features that need `SharedArrayBuffer`, such as threaded WebAssembly, need cross-origin isolation, and Pages can only provide it through a service worker. WebGPU does not need isolation.

Pages has no server rewrites, so a deep link to a client-side route returns 404. Hash routes (`#/unit/3`) avoid the problem. For a project sub-path, Vite needs `base: '/<REPO>/'` (Vite 2026). **Grade: moderate.**

### PWA scope, service worker caching and update flow

The Web App Manifest resolves a relative `start_url` and `scope` against the manifest URL. If `scope` is missing, it defaults to the start URL's directory. If the `start_url` falls outside the declared `scope`, the declared scope is ignored and the default scope applies (verifier: corrected; the note said the `start_url` is rejected, but the spec's processing step discards the `scope` instead). The `id` member identifies the installed app and defaults to `start_url`, so changing `start_url` later without a fixed `id` can create a "new" app (W3C 2026). **Grade: strong** (Working Draft, implemented in Chromium).

Browsers check for a new worker on navigation, and at most once every 24 hours for functional events. Since Chrome 68, most browsers ignore HTTP caching headers when fetching the main worker script. A byte-different worker installs, then waits until no page uses the old one. `skipWaiting()` removes the wait. The cost is that one page can then be served by two versions (Archibald n.d.). **Grade: moderate** (verifier: downgraded from strong, the only source is a web.dev article, which the note's own convention grades as vendor documentation; the Service Worker specification is not cited).

Workbox recommends listening for the waiting worker, asking the user, sending `SKIP_WAITING` only after consent, and reloading on `controlling`. It also advises saving transient state before that reload (Chrome Developers 2026c). vite-plugin-pwa uses this prompt flow by default (Vite PWA 2026). **Grade: moderate.**

The Cache Storage API is for the files the app needs to load. IndexedDB is for everything else (LePage 2024). **Grade: moderate.**

### Storage: IndexedDB, localStorage, quotas and eviction

localStorage is synchronous, blocks the main thread, and holds about 5 MiB per origin. Overflow throws `QuotaExceededError` (MDN 2026a; LePage 2024). **Grade: moderate** (verifier: downgraded from strong, the limit is implementation-defined and the sources are vendor documentation).

Quotas per origin (MDN 2026a; Liu 2023):

- Chromium: up to 60% of total disk per origin.
- Firefox, best-effort mode: the smaller of 10% of disk or 10 GiB. Firefox, persistent mode: 50% of disk, capped at 8 TiB.
- Safari 17 and later: about 60% of disk in browser apps and Home Screen apps, and 15% in other WebKit apps.
- Before Safari 17, Safari gave 1 GiB and then asked the user.

**Grade: moderate** (verifier: downgraded from strong, browser quotas are vendor documentation under the note's convention; the 1 GiB figure is in MDN, not in Liu 2023).

Eviction removes a whole origin at once. Under storage pressure the browser deletes least recently used origins first and skips persistent ones (MDN 2026a; Liu 2023). A large model cache and a small progress database on the same origin are therefore deleted together. **Grade: moderate** (verifier: downgraded from strong, the LRU order and the persistent-origin skip come from vendor documentation, not a cited specification).

`navigator.storage.persist()` behaves differently per browser. Firefox shows a permission prompt. Chromium and Safari grant or deny silently from heuristics (MDN 2026a):

- Chrome weighs site engagement, installation or bookmarking, and notification permission (web.dev n.d.a).
- WebKit weighs, for example, whether the site runs as a Home Screen web app (Liu 2023).

Google advises calling it when critical data is saved, ideally from a user gesture, and never on page load (web.dev n.d.a). **Grade: moderate.**

IndexedDB transactions take a `durability` hint (`strict`, `relaxed`, `default`), and browsers choose their own default (MDN 2026i). **Grade: moderate.**

### Safari and iOS specifics

Safari with tracking prevention on deletes all script-writable storage of a site after 7 days of Safari use without user interaction on that site. This covers IndexedDB, localStorage, service worker registrations and their caches. Home Screen web apps keep their own count of days of use. WebKit says that deleting their first-party data would be a serious bug (Wilander 2020; MDN 2026a). A learner who studies in a Safari tab and takes a week off can therefore lose everything. **Grade: moderate** (vendor policy, normative for Safari) (verifier: downgraded from strong, the note's own convention puts official vendor documentation at moderate, and the policy comes from a 2020 WebKit blog post restated on MDN).

A PWA added to the iOS Home Screen gets a new storage container, and nothing is shared with Safari (LePage 2024). From Safari 26, every site added to the Home Screen opens as a web app by default (WebKit 2025). Progress made in a Safari tab does not appear in the installed app unless the app transfers it. **Grade: moderate.**

### Moving progress between devices without a server

`CompressionStream` supports `gzip`, `deflate` and `deflate-raw` in every engine. Brotli is now in the API too, but only Firefox 147 and Safari 18.4 ship it, not Chromium (verifier: corrected; the note said Brotli is not supported, while MDN's constructor page and browser-compat-data now list `brotli`, plus `zstd` behind a Firefox flag). It has been Baseline since May 2023 and works in Workers (MDN 2026b). **Grade: moderate** (verifier: downgraded from strong, vendor documentation, and the claim was partly out of date).

A URL fragment is removed before dereference and handled only by the user agent (Berners-Lee et al. 2005, section 3.5). A restore payload in `#restore=...` never reaches GitHub's servers. It can, however, stay in local history. **Grade: strong.**

Chrome caps URLs at 2 MB and shows at most 32 kB in the address bar (Chromium n.d.). **Grade: moderate.** Limits in Safari, Firefox and messaging apps were not verified.

QR capacity, computed here with the `qrcode` npm library 1.5.4, matches the published maximum of 2,953 bytes at version 40, level L (Wikipedia 2026a). Byte capacities at error-correction level M: version 10 holds 213 bytes, version 15 holds 412, version 20 holds 666, version 25 holds 997, and version 40 holds 2,331. **Grade: strong.**

The `BarcodeDetector` API is experimental and not Baseline (MDN 2026c), so scanning needs a decoder bundled with the app. **Grade: strong.**

Export size, simulated here. The test used 2,500 cards with ts-fsrs fields and 40,000 review events, with random values (a worst case for compression). Card states took 61.7 KB as deflated JSON, or 22.6 KB as an 11-byte-per-card binary record deflated (30,144 base64url characters). The review log took 113.5 KB as deflated JSON, or 72.9 KB as binary. A near-B1 snapshot therefore fits in a restore link or a file, but needs at least 34 QR frames of 666 bytes in the binary form, and about 93 frames as JSON. The log needs a file. **Grade: strong** (direct measurement, synthetic data). (verifier: the figures reproduce exactly with the same script. Two limits apply. The 11-byte card record rounds stability and difficulty and drops `elapsed_days`, `scheduled_days` and `state`, so it is a lossy snapshot that cannot restore ts-fsrs states exactly or feed the ARC-12 merge. The 8-byte log record also omits the ARC-06 fields; adding a random 16-byte UUID and a 2-byte response time per event gave about 1.0 MB deflated for 40,000 events, measured here, roughly 14 times the 72.9 KB figure.)

The Web Share API can share files from a user gesture, after a `navigator.canShare()` check. The list of usually shareable types includes `.txt` but not `.json` or `.gz` (MDN 2026d). A backup wrapped as plain text can therefore use the share sheet, and through it AirDrop or Nearby Share. **Grade: moderate.**

Fountain codes (LT codes) let a receiver rebuild a file from any large enough subset of encoded frames, so missed QR frames do not matter (Luby 2002). **Grade: strong** (theory). Use in browser QR transfer is not verified here.

### FSRS integration and the learner model

ts-fsrs 5.4.2 is 13.5 KB gzipped (ESM build, measured here). It provides `reschedule(card, reviews)` and `rollback()` for replaying imported logs. Its fuzz seed is built from review time, repetition count and difficulty times stability (`DefaultInitSeedStrategy` in the package source), so replaying the same log with the same parameters gives the same intervals. **Grade: strong** (source read here). Version choice and parameters are set in [[01-memory-science#Design rules|memory rules]].

The FSRS optimizer package `@open-spaced-repetition/binding` (0.6.3, public beta, Node 24 or later) has WASI builds for browser Workers. Its README asks for COOP and COEP headers in browser deployments (open-spaced-repetition 2026b). **Grade: moderate.**

Bayesian Knowledge Tracing (BKT) models each skill as a two-state hidden Markov model with learn, guess and slip parameters. Mastery learning moves on when the probability of knowing passes a threshold (Corbett and Anderson 1995). **Grade: strong** (foundational, widely replicated).

Deep Knowledge Tracing (DKT) uses a recurrent network over all of a student's interactions and reported large prediction gains over BKT (Piech et al. 2015). BKT extended with forgetting, skill discovery and student ability reached performance "indistinguishable" from DKT (Khajah et al. 2016). Across nine datasets, logistic regression with the right features led on moderate-sized data, DKT led only on large data or where precise timing mattered, and plain BKT lagged (Gervet et al. 2020). **Grade: moderate** (verifier: downgraded from strong, two comparative studies rather than a replicated or meta-analytic result, and Gervet et al. still find DKT ahead on very large data). A serverless app has one learner's data and no population to train on, so DKT is not an option.

Pelánek and Řihák (2017) compared mastery criteria on simulated and real data. The choice of data used and the threshold mattered more than the modelling technique, and a simple exponential moving average (EMA) was a suitable criterion. **Grade: weak** (verifier: downgraded from moderate, single study). Elo-style updates estimate learner skill and item difficulty online with little computation (Pelánek 2016). **Grade: moderate.**

Half-life regression (HLR) predicted Duolingo recall better than Leitner boxes. In the first live test against Leitner, daily retention rose only 0.3% for any activity and for lessons (not significant) and fell 7.3% for practice sessions. A later variant without lexeme features raised any-activity retention by 12% over standard HLR (Settles and Meeder 2016) (verifier: corrected; the note gave only the 0.3% figure for "live tests"). FSRS predicts better than HLR on large open data (see [[01-memory-science#Findings|memory findings]]). **Grade: moderate.**

Adaptive tutoring is worth the effort when it is aligned with the tests. Across 50 controlled evaluations, intelligent tutoring raised scores by a median 0.66 SD. Effects were larger on locally developed tests than on standardized ones (Kulik and Fletcher 2016). **Grade: strong.**

### On-device conversation partner: engines, sizes and hardware

**WebLLM.** WebLLM compiles models for WebGPU. On an M3 Max it kept 71% to 80% of native decode speed: 41.1 vs 57.7 tokens per second for Llama-3.1-8B, and 71.1 vs 89.3 for Phi-3.5-mini (Ruan et al. 2024). **Grade: weak** (developer benchmark, top-end laptop only).

Its default model list points to `huggingface.co` for weights and to `raw.githubusercontent.com` for compiled model libraries. It appends `resolve/main/` to any model URL that lacks that segment. Its cache backend can be the Cache API (default), IndexedDB or OPFS (MLC 2026, `src/config.ts` and `src/support.ts`, npm 0.2.89) (verifier: partly; 0.2.89 also lists a fourth backend, `cross-origin`, backed by Chrome's Cross-Origin Storage extension, which ARC-18 should not use). Self-hosting therefore means a custom `appConfig` with same-origin URLs. **Grade: strong** (source read here).

Candidate models: WebLLM q4f16 builds. Download size is the sum of repository files and the largest file is shown in MiB (Hugging Face 2026b). VRAM figures are from the WebLLM config (MLC 2026).

| Model (licence) | Download | Largest file | VRAM | Notes |
|---|---|---|---|---|
| Qwen2.5-0.5B-Instruct (Apache-2.0) | 290 MB | 64.9 MiB | 945 MB | Fits every Pages limit |
| Qwen3-0.6B (Apache-2.0) | 352 MB | under 75 MiB | 1,403 MB | Fits |
| Qwen3.5-0.8B (Apache-2.0) | 447 MB | 121.2 MiB | 1,629 MB | Shard over 100 MiB |
| gemma3-1b-it (Gemma terms) | 602 MB | 144.0 MiB | 711 MB | Shard over 100 MiB |
| Llama-3.2-1B-Instruct (Llama 3.2 licence) | 705 MB | 125.2 MiB | 879 MB | Spanish officially supported; shard over 100 MiB |
| Qwen2.5-1.5B-Instruct (Apache-2.0) | 880 MB | over 100 MiB | 1,630 MB | Shard over 100 MiB |
| Qwen2.5-3B-Instruct (Qwen research licence) | 1,748 MB | 148 MiB | 2,505 MB | Too big, non-commercial licence |

**Grade: strong** (measured here from repository metadata). At 100 GB per month, Pages can serve about 345 first-time downloads of the 290 MB model, or about 140 of the 705 MB model, before reaching the soft limit.

**transformers.js.** By default it loads models from the Hugging Face Hub and its WASM runtime from a CDN. Three settings turn this off: `env.allowRemoteModels = false`, `env.localModelPath` and `env.backends.onnx.wasm.wasmPaths` (Hugging Face 2026a). Version 3 added WebGPU, "up to 100x faster than WASM" (vendor claim), when global WebGPU support was about 70% (Hugging Face 2024). **Grade: moderate** for the configuration, **weak** for the speed claim.

**WebGPU availability.** WebGPU shipped in Chrome 113 on ChromeOS, macOS and Windows (Chrome Developers 2023). It reached Chrome 121 on Android 12 and later with Qualcomm or ARM GPUs (Chrome Developers 2024), Safari 26 on macOS, iOS, iPadOS and visionOS (WebKit 2025), and Firefox 141 on Windows (Mozilla 2025). MDN still lists it as not Baseline (MDN 2026f). `navigator.deviceMemory` is non-standard and coarse, so it cannot gate model choice (MDN 2026h). **Grade: moderate.**

**Chrome Prompt API (Gemini Nano).** It is available to web pages from Chrome 148. Requirements:

- Windows 10 or 11, macOS 13 or later, Linux, or ChromeOS on Chromebook Plus. No Android or iOS.
- At least 22 GB free on the profile volume. The model is removed below 10 GB free, and from Chrome 160 after 45 days without use.
- More than 4 GB of VRAM, or 16 GB of RAM and 4 cores.
- An unmetered connection for the first download.

It accepts `en`, `ja`, `es`, `de` and `fr`. It cannot be used from Workers. A user gesture is required to start the download, and no data goes to Google during use (Chrome Developers 2026a; Chrome Developers 2026b). **Grade: moderate.**

**Edge Prompt API.** Edge runs the same API on the 2.3B-parameter "Aion Instruct" model as a developer preview and origin trial. It needs 3 GB of VRAM and 20 GB of free disk. Since Edge 158, its text output carries an invisible watermark, except when `responseConstraint` is used (Microsoft 2026). **Grade: moderate.**

Human conversation minimises silence between turns in all 10 languages sampled (Stivers et al. 2009). A voice partner that takes seconds to answer will feel unlike talk, so typed or push-to-talk turns suit a local LLM better. **Grade: strong** for the timing universal. Its application here is inference.

### Spanish quality and level control in small models

No published evaluation was found of how grammatical or level-appropriate the Spanish of 0.5B to 1.5B models, or of Gemini Nano, is at A1 to B1. This is the central unknown (see [[04-speaking-fluency#Conflicts and open questions|speaking open questions]]).

Indirect signals point to weak quality. On Spanish MMLU (a knowledge test, not a grammar test), Llama 3.2 scores 41.5 at 1B, 55.1 at 3B and 62.5 for Llama 3.1 8B. Plain post-training quantization of the 1B model drops it to 36.0 (Meta 2024). **Grade: moderate** (vendor model card).

Almasi and Kristensen-McLachlan (2025) simulated 360 nine-turn Spanish tutoring dialogues with four 7B to 12B open models prompted for A1, B1 or C1. At first the prompts separated the levels on readability, length, dependency distance and surprisal. Over the turns the differences shrank and the distributions overlapped ("alignment drift"). Some models added English translations in parentheses, and Qwen sometimes switched to Mandarin. **Grade: weak** (one well-designed study, simulated learners) (verifier: downgraded from moderate, a single study is weak under the note's own convention).

Few-shot prompting left open 7B models far behind GPT-4 at hitting a CEFR target. Fine-tuning plus reinforcement learning closed the gap (Malik et al. 2024, English text). **Grade: weak** (verifier: downgraded from moderate, single study, English only). For a 1B model in a browser, prompting alone should therefore not be trusted to hold the level. Every turn needs an external check against the learner's known words (coverage thresholds in [[05-vocabulary-chunks#Design rules|vocabulary rules]]).

Chatbot practice helps on average, with effects around 0.6. The evidence, and the goal-oriented design that works, sit in [[04-speaking-fluency#Findings|speaking findings]].

### Typed answer checking

Accent folding that strips every combining mark after NFD normalization also turns ñ into n, so it would accept *ano* for *año*. Tested here in Node 22 (ICU 78.3), `Intl.Collator('es', {sensitivity: 'base'})` treats á as a and ü as u, but keeps ñ distinct from n. The same collator with locale `en` equates *ano* and *año*. An explicit folding table (á é í ó ú ü to a e i o u u, ñ kept) behaves the same in every browser. **Grade: strong** (direct test).

The diacritic accent separates real word pairs: tú/tu, él/el, mí/mi, sí/si, té/te, dé/de, sé/se, más/mas, and interrogative qué, cómo, dónde, cuándo, quién, cuál, cuánto versus their relatives. The 2010 *Ortografía* drops the accent on *solo* and the demonstratives, while the Academia Mexicana de la Lengua still recommends *sólo* as an adverb (Wikipedia 2026b, summarising the academies' 2010 *Ortografía* and the 2023 *Diccionario panhispánico de dudas*). **Grade: moderate** (secondary summary of the academies' norms).

Damerau's single-error model covers one wrong, missing or extra letter, or one transposition of adjacent letters. In his test it identified over 95% of such errors correctly (Damerau 1964). **Grade: moderate.**

In a study of 177 CALL learners, feedback that explained the error and highlighted it in the learner's input drew the most self-correction (Heift 2004). **Grade: weak** (verifier: downgraded from moderate, single study). A checker that names the accent or letter at fault and marks its position is therefore better than a bare "wrong".

### Accessibility (WCAG 2.2) and mobile-first input

WCAG 2.2 became a Recommendation on 5 October 2023. It added 2.4.11 Focus Not Obscured (AA), 2.5.7 Dragging Movements (AA), 2.5.8 Target Size Minimum of 24 x 24 CSS px (AA), 3.2.6 Consistent Help (A), 3.3.7 Redundant Entry (A) and 3.3.8 Accessible Authentication (AA). It removed 4.1.1 Parsing (W3C 2023). **Grade: strong.**

Criteria that bear directly on a language app (W3C WAI n.d.):

- 3.1.2 Language of Parts (AA) lets screen readers use Spanish pronunciation rules.
- 2.2.1 Timing Adjustable (A) requires that each time limit can be turned off, adjusted to 10 times its length, or extended. The exceptions are real-time events, limits that are essential to the activity, and limits over 20 hours.
- 1.1.1 exempts a test whose validity a text alternative would destroy (its examples are a hearing test and a spelling test). A listening item may therefore withhold its transcript until it is answered (verifier: partly; the 1.1.1 test exception and its examples are confirmed, but prerecorded audio also falls under 1.2.1 Audio-only (Level A), which has no test exception, so this is an interpretation, not settled conformance).
- 1.4.10 Reflow requires use at 320 CSS px wide without two-way scrolling.

**Grade: strong.**

Accessibility errors are the norm. In 2026, 95.9% of the top million home pages had detectable WCAG failures, averaging 56.1 errors per page. Low-contrast text appeared on 83.9% and a missing page language on 13.5% (WebAIM 2026). Automated rules found 57.38% of issues in first-time audits (Deque n.d., vendor study of 13,000+ pages). Automated scans are necessary but not enough. **Grade: moderate.**

### Performance budgets

Core Web Vitals count as "good" at LCP ≤ 2.5 s, INP ≤ 200 ms and CLS ≤ 0.1, measured at the 75th percentile (web.dev n.d.b). **Grade: moderate.**

Russell (2024) sets first-load budgets for a mid-range Android phone (Galaxy A51 class). A 3-second JavaScript-heavy page gets 730 KiB in total with 365 KiB of JavaScript. A 5-second page gets 1.3 MiB with 650 KiB of JavaScript. **Grade: weak** (expert blog).

Nielsen's limits: 0.1 s feels instantaneous, 1 s keeps the flow of thought, and past 10 s users need a progress indicator (Nielsen 1993). **Grade: weak** (expert opinion that builds on earlier human-computer interaction studies it cites).

### Testing with Vitest and Playwright

Playwright can list and await service workers and route their requests, but its documentation says its service worker support works only in Chromium-based browsers, and requests for an updated main worker script cannot be routed (verifier: corrected; the note limited the Chromium restriction to network events, while the page's warning covers all of Playwright's service worker features). `serviceWorkers: 'block'` disables workers for tests that do not need them (Playwright 2026a). Playwright's WebKit is a patched upstream build, not Safari. Safari features such as the 7-day deletion therefore need manual checks on real devices (Playwright 2026b). **Grade: moderate.**

A Content Security Policy can be delivered in a `<meta>` element, which suits a static single-page app. Report-only mode and some directives are unavailable that way. `'wasm-unsafe-eval'` allows WebAssembly compilation without general `eval` (MDN 2026g). A meta CSP with `connect-src 'self'` makes the "everything local" rule enforceable by the browser. **Grade: strong.**

Pinned tool versions on npm as of 2026-12-12: vitest 5.1.2, @playwright/test 1.66.0, fake-indexeddb 6.2.9, @axe-core/playwright 4.14.1, idb 8.0.4, vite-plugin-pwa 2.0.0, @mlc-ai/web-llm 0.2.89, @huggingface/transformers 4.3.2. Pick versions at least 14 days old when pinning. **Grade: strong** (registry read here). (verifier: all eight versions confirmed as latest on 2026-12-12, but two break the 14-day rule: @playwright/test 1.66.0 was published 2026-12-10 and fake-indexeddb 6.2.9 on 2026-12-04. The newest releases at least 14 days old were 1.65.1 and 6.2.8.)

## Design rules

1. **ARC-01** (strong): Build with Vite `base: '/learn-spanish/'`, set manifest `id`, `start_url` and `scope` to `/learn-spanish/`, serve the worker as `/learn-spanish/sw.js` with scope `/learn-spanish/`, and use hash routes only; a build check fails on any other value or on any path-based client route. Basis: W3C 2026; Archibald n.d.; Vite 2026.
2. **ARC-02** (strong): Prefix every IndexedDB database, Cache Storage name and localStorage key with `learn-spanish-`, keep no service worker at the owner's `github.io` root, and fix the production origin before first public release; a later origin change ships only with a tested export-on-old, import-on-new flow. Basis: GitHub Docs 2026b; MDN 2026e; MDN 2026a.
3. **ARC-03** (moderate): Never call `skipWaiting()` automatically; when a worker is waiting, show an "Update ready" control only between exercises and activate it on tap or at the next cold start; a Playwright test serving build N then N+1 finds no page that loads assets from both builds. Basis: Archibald n.d.; Chrome Developers 2026c.
4. **ARC-04** (moderate): Precache only the app shell (at most 2 MiB compressed, content-hashed file names), cache each unit pack on demand, and never precache speech, TTS or language model files. Basis: LePage 2024; Russell 2024.
5. **ARC-05** (moderate): Keep all progress in IndexedDB; localStorage holds only UI preferences totalling under 4 KiB; every storage write handles `QuotaExceededError` with a visible message and an export offer. Basis: LePage 2024; MDN 2026a. (verifier: downgraded from strong, both bases are vendor documentation graded moderate.)
6. **ARC-06** (strong): Commit each graded answer as an immutable review event (random UUID, item id, epoch ms, rating, response ms, app version, schema version) in its own IndexedDB transaction before the next item renders; card states are a derived cache, and a unit test rebuilds them from the log with ts-fsrs and matches every stored state exactly. Basis: open-spaced-repetition 2026a.
7. **ARC-07** (moderate): Call `navigator.storage.persist()` only inside a user gesture after the first completed lesson and again after install, store the result and date, and never call it on page load. Basis: web.dev n.d.a; MDN 2026a; Liu 2023.
8. **ARC-08** (weak): Show a non-blocking backup reminder at session end when `persisted()` is false and 7 days or 100 reviews have passed since the last backup, or when it is true and 30 days have passed; never show it during an exercise. Basis: Wilander 2020; MDN 2026a.
9. **ARC-09** (moderate): On iOS or iPadOS in a Safari tab (`display-mode` not standalone) with stored progress, show at most weekly an install explainer stating that tab data is deleted after 7 days of Safari use without a visit and that the Home Screen app starts empty, with a one-tap transfer into it. Basis: Wilander 2020; LePage 2024; WebKit 2025.
10. **ARC-10** (moderate): Use one backup payload for every path: a header (format name, schema version, SHA-256 of the body) and a body compressed with `CompressionStream('deflate-raw')` and encoded base64url; save it as a `.txt` file so Web Share accepts it, and test `navigator.canShare({files})` before offering the share sheet. Basis: MDN 2026b; MDN 2026d. (verifier: downgraded from strong, both bases are vendor documentation graded moderate.)
11. **ARC-11** (moderate): Put restore payloads only in the URL fragment (`#restore=`), never in the path or query; remove the fragment with `history.replaceState` before anything else renders; offer a link only when the encoded payload is at most 32,768 characters, otherwise offer the file. Basis: Berners-Lee et al. 2005; Chromium n.d. (verifier: downgraded from strong, the 32,768-character cap rests on Chrome's display limit alone, and Safari, Firefox and messaging-app limits are listed as not verified.)
12. **ARC-12** (moderate): Before an import, check format, schema version and hash, show counts of items and reviews and the date range, and offer merge or replace; merge as the union of review events by id followed by a full ts-fsrs replay; keep the pre-import database as a one-tap undo for 7 days. Basis: open-spaced-repetition 2026a.
13. **ARC-13** (moderate): Use a single QR code only for payloads of at most 997 bytes (version 25, level M); larger payloads use numbered QR frames of at most 666 bytes (version 20, level M) or the file; decode with a QR library served from the app origin and treat `BarcodeDetector` as an optional speed-up. Basis: Wikipedia 2026a; MDN 2026c. (verifier: downgraded from strong, the capacities are confirmed but scan reliability of version 20 and 25 codes on screens is listed as not verified.)
14. **ARC-14** (moderate): Schedule items with ts-fsrs only (version per MEM-02) and ship no HLR, BKT-trained-online, DKT or other neural knowledge tracer, since no population data exists to fit one and simpler models match DKT. Basis: Khajah et al. 2016; Gervet et al. 2020; Settles and Meeder 2016. (verifier: downgraded from strong, it cannot be stronger than MEM-02 (moderate), which sets the same scheduler choice, and its knowledge-tracing basis is now moderate.)
15. **ARC-15** (weak): Estimate each skill from (a) the mean current FSRS retrievability of its introduced items and (b) an EMA of first-attempt correctness on its production tasks (start α = 0.3); mark it mastered only when both are at least 0.85 and production was correct on 3 separate days; keep α and both thresholds in one config file. Basis: Pelánek and Řihák 2017; Corbett and Anderson 1995.
16. **ARC-16** (moderate): Make scripted branching dialogue the default engine for every conversation scenario; a Playwright run with `navigator.gpu` and `LanguageModel` deleted must complete every scenario's goals. Basis: MDN 2026f; Chrome Developers 2026a. (verifier: downgraded from strong, both bases are findings graded moderate.)
17. **ARC-17** (moderate): Fetch a model only after an explicit tap on a screen showing its size in MB, the free quota from `navigator.storage.estimate()` and a Wi-Fi advisory; store it in a cache named `learn-spanish-model-<id>`; settings list each model with a delete button showing the MB freed. Basis: Chrome Developers 2026b; MDN 2026a.
18. **ARC-18** (strong): Serve every model and runtime file from the app origin: WebLLM gets a custom `appConfig` (model URLs containing `/resolve/main/`, `model_lib` on origin) and transformers.js sets `allowRemoteModels = false`, `localModelPath` and `backends.onnx.wasm.wasmPaths`; ship a meta CSP with `connect-src 'self'`. Basis: MLC 2026; Hugging Face 2026a; MDN 2026g.
19. **ARC-19** (moderate): Admit a model only if its licence allows redistribution, no file exceeds 95 MiB, the model is at most 450 MB, and the deployed site stays at most 900 MB; otherwise re-shard it, host it from a second project repository on the same `github.io` origin, or drop it. Basis: GitHub Docs 2026a; GitHub Docs 2026c; Hugging Face 2026b.
20. **ARC-20** (weak): Enable the LLM only after an on-device benchmark passes: a WebGPU adapter with every feature the build needs (`shader-f16` for q4f16), first token within 3 s and at least 8 tokens per second over a 64-token test; otherwise stay scripted and tell the learner why. Basis: Ruan et al. 2024; Nielsen 1993.
21. **ARC-21** (weak): Show or speak an LLM turn only if it is detected as Spanish, contains no English outside proper nouns, has at most 12 words at A1, 20 at A2 or 30 at B1, has at least 95% of tokens in the learner's known lemmas plus the scenario glossary, and has no `variant: es-ES` or voseo form unless the scenario allows it; regenerate at most 2 times, then use the scripted line. Basis: Almasi and Kristensen-McLachlan 2025; Malik et al. 2024.
22. **ARC-22** (weak): Rebuild the LLM prompt on every turn from the scenario card, the level specification and at most the last 4 turns, and close free LLM conversations with a scripted ending after 8 learner turns. Basis: Almasi and Kristensen-McLachlan 2025.
23. **ARC-23** (weak): Never let a language model grade, correct or explain the learner's Spanish; correctness and goal completion come only from authored answer keys and deterministic checks. Basis: Almasi and Kristensen-McLachlan 2025; Malik et al. 2024.
24. **ARC-24** (moderate): Leave the browser Prompt API (Chrome Gemini Nano, Edge Aion) out of the default build, because its model comes from the browser vendor and not the app origin; add it only after `research/00-synthesis.md` records an exception, and strip Edge watermark characters before any text comparison. Basis: Chrome Developers 2026a; Microsoft 2026.
25. **ARC-25** (strong): Compare typed Spanish after NFC normalization, trimming, space collapsing, lowercasing and removal of ¿ ¡ ? ! . , ; : and fold á é í ó ú ü to a e i o u u but never ñ to n; an accent-only mismatch is correct with a note naming the letter, unless the folded form is another lexicon word (build-time flag `accent_critical`), which is wrong with both meanings shown. Basis: Wikipedia 2026b; Heift 2004.
26. **ARC-26** (moderate): Accept a typo only when the folded target is at least 5 letters, the answer is within Damerau-Levenshtein distance 1 of an accepted answer, and the answer is not itself a form in the app's inflected-form lexicon; label it "accepted with typo" and highlight the differing letters. Basis: Damerau 1964; Heift 2004.
27. **ARC-27** (moderate): Under every Spanish text field show keys á é í ó ú ü ñ ¿ ¡ with a capitals toggle, each at least 44 x 44 CSS px, inserting at the caret on `pointerdown` without moving focus or hiding the field; set `autocomplete="off"`, `autocorrect="off"`, `autocapitalize="off"`, `spellcheck="false"` and `lang="es-MX"` on the field, and ignore Enter while `isComposing` is true. Basis: W3C 2023.
28. **ARC-28** (strong): Meet WCAG 2.2 AA on every route: `lang="es-MX"` on all Spanish text, feedback in a `role="status"` region with an icon and words (never colour alone), a tap alternative for every drag, no horizontal scroll at 320 CSS px, and off, adjust or extend controls on every timed task; CI axe scans report zero serious or critical issues, and a manual keyboard and screen reader pass is logged per release. Basis: W3C 2023; W3C WAI n.d.; Deque n.d.
29. **ARC-29** (weak): Keep first load at most 365 KiB compressed JavaScript and 730 KiB total; pass LCP ≤ 2.5 s, INP ≤ 200 ms and CLS ≤ 0.1 in Lighthouse CI mobile emulation; render answer feedback within 100 ms of submit under 4x CPU throttling; lazy-load the lexicon, QR code and model code. Basis: Russell 2024; web.dev n.d.b; Nielsen 1993.
30. **ARC-30** (moderate): CI runs Vitest with fake-indexeddb (answer checker with at least 200 golden cases covering every pair listed under Spanish-specific notes, migrations from every past schema version, FSRS replay) and Playwright on Chromium, Firefox and WebKit at 360 x 800 and 1280 x 800 (offline lesson, update flow, export then wipe then import equality, and a network audit failing on any off-origin request); a manual iOS Safari pass is logged per release. Basis: Playwright 2026a; Playwright 2026b. (verifier: Playwright documents its service worker features as Chromium-only, so checks that list, await or route workers run only in Chromium; in Firefox and WebKit the offline and update-flow tests can only observe page behaviour.)

## Spanish-specific notes

**Accent classes for the checker.** Build-time tooling marks an answer `accent_critical` when removing its accents gives another entry in the lexicon of inflected forms. The validator must find these classes:

- Diacritic monosyllables: *tú/tu*, *él/el*, *mí/mi*, *sí/si*, *té/te*, *dé/de*, *sé/se*, *más/mas*.
- Interrogatives and exclamatives against relatives: *¿Qué quieres?* vs *lo que quieres*; *¿Dónde vives?* vs *la casa donde vivo*; also *cómo, cuándo, quién, cuál, cuánto*.
- Accents that mark tense or person: *hablo* (I speak) vs *habló* (he or she spoke); *hable* vs *hablé*; *esta* vs *está*; *estas* vs *estás*; *termino*, *término*, *terminó*.
- Lexical pairs: *papa* (potato) vs *papá*; *ingles* (groins) vs *inglés*; *sabana* vs *sábana*; *aun* vs *aún*.

Feedback names the contrast: "*habló* = he spoke; *hablo* = I speak. The accent changes the tense and the person." (verifier: corrected; the example said only "the tense", but *hablo* and *habló* also differ in person.) In accent-only cases where no other word results (*camion* for *camión*), the answer counts as correct with a short note.

**Optional accents.** Accept *solo* and *sólo*, and *este* and *éste*, without comment. The RAE recommends no accent, while the Academia Mexicana de la Lengua recommends *sólo* for the adverb. Canonical answers use the RAE spelling.

**ñ is a letter, not an accent.** These pairs are wrong-word errors, never accent notes: *año/ano*, *sueño/sueno*, *sueña/suena*, *uña/una*, *caña/cana*, *peña/pena*, *moño/mono*. The first time a learner types n for ñ, show how to type ñ. Mac: Option+n, then n. Windows US-International: ~ then n. Phones: long-press n. Always offer the on-screen key too.

**Diaeresis.** *pingüino*, *vergüenza*, *bilingüe*, *cigüeña*: a missing ü is an accent-only note.

**Typo tolerance and Spanish minimal pairs.** Distance 1 often lands on a real word: *pero/perro*, *caro/carro*, *pelo/pero*, *casa/cama*, *mesa/misa*, *hablo/habla*. The lexicon check in ARC-26 rejects these. Words of 4 letters or fewer get no typo tolerance at all.

**Homophones in dictation.** In seseo and yeísmo varieties, and with silent h and b/v merged, several spellings sound identical:

- *casa/caza*, *ciento/siento*, *coser/cocer*
- *haya/halla*, *vaya/valla*, *tuvo/tubo*
- *hola/ola*, *hecho/echo*, *votar/botar*

Every dictation item whose answer has such a homophone needs disambiguating context in the audio or the prompt, or must accept both spellings. The validator lists these items for review.

**Variants accepted in answers.**

- Subject pronoun dropped or kept: *Hablo español* and *Yo hablo español*.
- Both genders for first-person agreement unless the prompt fixes one (*Estoy cansado* and *Estoy cansada*). The learner can store a preferred form on the device.
- Regional lexical alternatives, flagged per VOC-24: *carro/coche*, *computadora/ordenador*, *celular/móvil*, *jugo/zumo*, *manejar/conducir*. The answer is accepted with a "used in Spain" note. (verifier: *coche* is also common in Mexico alongside *carro* (Wiktionary, secondary source), so with an es-MX base it should be accepted without the Spain note; the other pairs were not checked against a dialect source.)
- *vosotros* and voseo forms are accepted only in recognition items tagged as variants.

**Case and punctuation.** The checker ignores case, but canonical answers must use Spanish capitalization: lower case for days, months, languages and nationalities (*el lunes*, *en enero*, *hablo inglés*, *soy estadounidense*). The checker also ignores ¿ and ¡. The validator fails any canonical question or exclamation without its opening mark, for example *¿Cómo te llamas?* and *¡Qué bueno!*.

**LLM output specifics.** Small models drift toward Spain Spanish and English glosses:

- *vale*, *coger* meaning "take", *ordenador*
- *vosotros* forms
- parenthesised English

Almasi and Kristensen-McLachlan (2025) saw English parentheses at A1. The ARC-21 validator rejects these unless the scenario allows them. Each scenario card declares its register: *tú* among peers, *usted* with an older stranger or in a service encounter. The validator flags turns that mix *tú* forms (*tienes*, *tu*) with *usted* forms (*tiene*, *su*) addressed to the learner, and a reviewer confirms them.

**Text-to-speech for generated turns.** Scripted lines use pre-generated es-MX audio. LLM lines can only be spoken by on-device synthesis (see [[12-browser-speech-audio#Design rules|browser audio rules]]).

**Screen readers.** `lang="es-MX"` on Spanish spans lets VoiceOver and NVDA switch to a Spanish voice where one is installed. Recognition items in Spain Spanish may use `lang="es-ES"`.

## Ambitious ideas

1. **Camera-only progress beam.** The old device shows an animated sequence of version 20 QR frames carrying fountain-coded chunks (Luby 2002). The new device scans until it can rebuild the payload, then verifies the SHA-256. Missed frames do not matter, and no network, account or cable is involved. A near-B1 binary card snapshot of about 23 KB needs at least 34 frames, plus fountain-code overhead (verifier: that snapshot is lossy; a beam that keeps exact states or allows a merge must carry the log, about 1.0 MB with the ARC-06 fields, or roughly 1,500 frames of 666 bytes). Evidence tie: losing a schedule throws away the spacing benefit ([[01-memory-science#Findings|memory findings]]), and Safari can delete data on its own (Wilander 2020).

2. **Lossless two-device merge.** The progress store is an event log and ts-fsrs replay is deterministic. A learner who studied on a phone and a laptop without syncing can merge both exports into one correct history. Cloud apps resolve such conflicts on a server. Here the union of events does it (open-spaced-repetition 2026a).

3. **Glass-box learner model.** A "what the app thinks you know" page shows each skill's FSRS retrievability, its EMA of production accuracy, and the learner's own predicted versus actual recall. It is computed on the device and can be audited. Evidence: thresholds and data choices drive mastery decisions more than model type (Pelánek and Řihák 2017). Learners also misjudge their own learning, so showing prediction against outcome matters (see VOC-25 in [[05-vocabulary-chunks#Design rules|vocabulary rules]]).

4. **Level-locked improv actor.** The LLM only plays a character inside a scripted goal frame. Each turn passes a lemma-coverage check against the learner's own known-word set. A failing turn is regenerated or replaced by the authored line, so the learner never sees it fail. This counters the drift that prompting alone suffers (Almasi and Kristensen-McLachlan 2025; Malik et al. 2024) and keeps the goal-oriented design that works ([[04-speaking-fluency#Design rules|speaking rules]]).

5. **Honest capability ladder.** A first-run check reports what the device can do: "offline lessons: yes; local voice recognition: yes; AI conversation partner: no (GPU lacks shader-f16)". It uses real WebGPU feature detection and a micro-benchmark, not user-agent guesses. Each tier works on its own, and the scripted tier is complete (WebGPU support in MDN 2026f; Prompt API limits in Chrome Developers 2026a).

6. **Provable privacy.** The meta CSP (`connect-src 'self'`) plus a Playwright network audit in CI shows that no request leaves the origin. The test log can be published as a privacy statement. Few apps can prove "no cloud" this way (MDN 2026g; Playwright 2026a).

7. **Metalinguistic accent coach.** The `accent_critical` lexicon drives feedback that explains the meaning change and highlights the letter. It also tracks accent errors as their own skill in the learner model, so accents on verb endings (*habló*) get targeted practice. Evidence: explanation plus highlighting gives the most uptake (Heift 2004).

8. **Sideloaded models.** For learners on slow or metered links, or when Pages bandwidth runs short, a settings screen imports model files from local disk (for example copied from another device) into OPFS. A hash check confirms they match the app's manifest. Inference stays local, and the 100 GB monthly soft limit is spared (GitHub Docs 2026a; MLC 2026 OPFS backend).

## Conflicts and open questions

- **Prompt API versus the origin rule.** The project rule says model files must be served from the app's own origin. The user's request is that everything be local. Gemini Nano and Edge's Aion run locally and send no data during use, but the browser downloads them from its vendor, and they exist only on high-end desktops. ARC-24 keeps them out until `research/00-synthesis.md` records a decision.

- **Pages capacity versus the AI stack.** One site holds 1 GB. A 0.5B to 1B model takes 290 to 705 MB, and a speech recognizer, TTS voices and audio also need room ([[04-speaking-fluency#Conflicts and open questions|speaking open questions]]). Options:
  - a second project repository on the same origin for model weights (same origin, its own 1 GB);
  - sideloading;
  - a smaller model;
  - no LLM.

  Monthly bandwidth caps first-time model downloads at a few hundred.

- **Shards over 100 MiB.** Llama-3.2-1B, Gemma 3 1B and Qwen3.5-0.8B each have a single file over 100 MiB, which git cannot hold. Possible routes: re-convert with smaller shards (not tested), or deploy from an Actions artifact that never enters git (not verified).

- **Cross-origin isolation.** The FSRS optimizer and threaded WASM need COOP and COEP. Pages cannot send them. A header-injecting worker must be merged into our own worker (one worker per scope), forces a reload on first visit, and has reported reload loops. MEM-05 needs the optimizer only after 1,000 reviews, so it can wait. A non-threaded `wasm32-wasip1` build might avoid isolation. This passes to [[01-memory-science#Conflicts and open questions|memory open questions]] as unresolved.

- **Timed fluency drills versus WCAG 2.2.1.** Shrinking-time drills ([[04-speaking-fluency#Design rules|speaking rules]]) use time pressure as the treatment. That may qualify as "essential", but ARC-28 still requires an off or extend control. The drill then runs untimed for learners who choose that, which weakens it for them.

- **Typo and accent leniency versus FSRS grading.** Should "accepted with typo" or "accent note" count as Good or Hard? Generous grading lengthens intervals for forms the learner cannot yet spell. This belongs to [[01-memory-science#Design rules|memory rules]].

- **Restore links and history sync.** The fragment never reaches GitHub. A browser that syncs history to its vendor may still store the URL before `replaceState` runs. Progress data holds no personal details, but this sits uneasily with "nothing leaves the device". File and QR paths avoid it.

- **LLM drift versus open conversation.** SLA evidence values negotiated interaction ([[02-sla-evidence#Ambitious ideas|SLA ideas]]). Measured drift in 7B to 12B models suggests 0.5B to 1B models will drift more. Whether a validator loop lets enough turns through, quickly enough, is unknown until tested.

- **Mastery thresholds.** ARC-15's α = 0.3 and 0.85 thresholds are starting values chosen here, not taken from a source. They need replay calibration on real learner logs.

## Not verified

- Whether a granted `persist()` exempts a Safari-tab origin from the 7-day deletion. WebKit says an origin "might be excluded from eviction" if its storage is in persistent mode, without detail on tracking prevention (verifier: corrected quote; the post says "might", not "may").
- Whether a Pages deployment from an Actions artifact can contain files over 100 MiB, and whether Pages serves Git LFS objects.
- Whether the 100 GB monthly soft limit applies per site or per account, and what GitHub does when it is exceeded. (verifier: partly answered; the limits page says "GitHub Pages sites have a soft bandwidth limit", which reads as per site, and that a site over quota may get an email from GitHub Support suggesting a CDN, or may not be served.)
- Decode speed of 0.5B to 1.5B WebLLM models on mid-range Android phones and iPhones. The only figures found are for an M3 Max.
- Grammaticality and level control of Qwen2.5-0.5B, Qwen3-0.6B, Llama-3.2-1B, Gemma 3 1B, Gemini Nano and Aion Instruct in A1 to B1 Spanish. No published evaluation was found.
- Whether `@open-spaced-repetition/binding`'s non-threaded build runs in Firefox and Safari without cross-origin isolation, and whether coi-serviceworker works in Safari.
- URL length limits in Safari, Firefox and common messaging apps. Only Chrome's 2 MB cap was confirmed.
- Scan reliability of version 20 to 25 QR codes shown on a laptop screen to phone cameras, and the frame rate of an animated sequence.
- Whether WebRTC between two devices on one LAN can work with no STUN server, using QR codes to exchange the connection offers. This would be a faster alternative to QR transfer.
- Whether `lang="es-MX"` and `lang="es-419"` select different screen reader voices.
- That Spanish collation tailoring in `Intl.Collator` is present in every target browser. It was tested only in Node 22 with ICU 78.3, so the rules use an explicit folding table instead.
- The commonly quoted figure that about 80% of misspellings are single-edit errors, attributed to Damerau (1964). His abstract reports only over 95% correct identification on test text.
- The exact characters of Edge's Prompt API watermark, and whether stripping them is allowed under Microsoft's terms. (verifier: partly answered; the Edge page does not forbid removal but says the developer is "responsible for making sure that your website or extension meets all applicable requirements for marking AI-generated content". The characters are defined on the linked Windows AI watermarking page, not read here.)
- Gemini Nano's download size. Chrome's documentation gives none.
- WebGPU status in Firefox on macOS, Linux and Android. (verifier: partly answered; MDN browser-compat-data marks Firefox desktop support as partial from 141 and lists no Firefox for Android support.)
- The publication venue of Khajah et al. (2016), believed to be EDM 2016. Only the arXiv record was checked.

## Sources

1. Almasi, M., & Kristensen-McLachlan, R. D. (2025). Alignment drift in CEFR-prompted LLMs for interactive Spanish tutoring. *Proceedings of the 20th Workshop on Innovative Use of NLP for Building Educational Applications (BEA 2025)*, 70-88. https://doi.org/10.18653/v1/2025.bea-1.6
2. Archibald, J. (n.d.). The service worker lifecycle. web.dev (accessed 2026-12-12). https://web.dev/articles/service-worker-lifecycle
3. Berners-Lee, T., Fielding, R., & Masinter, L. (2005). Uniform Resource Identifier (URI): Generic syntax. RFC 3986, section 3.5. https://www.rfc-editor.org/rfc/rfc3986#section-3.5
4. Chrome Developers. (2023). Chrome ships WebGPU. https://developer.chrome.com/blog/webgpu-release
5. Chrome Developers. (2024). What's new in WebGPU (Chrome 121). https://developer.chrome.com/blog/new-in-webgpu-121
6. Chrome Developers. (2026a). The Prompt API (updated 2026-10-21, accessed 2026-12-12). https://developer.chrome.com/docs/ai/prompt-api
7. Chrome Developers. (2026b). Get started with built-in AI (accessed 2026-12-12). https://developer.chrome.com/docs/ai/get-started
8. Chrome Developers. (2026c). Workbox: Handling service worker updates (accessed 2026-12-12). https://developer.chrome.com/docs/workbox/handling-service-worker-updates
9. Chromium. (n.d.). URL display guidelines: URL length (accessed 2026-12-12). https://chromium.googlesource.com/chromium/src/+/main/docs/security/url_display_guidelines/url_display_guidelines.md
10. Corbett, A. T., & Anderson, J. R. (1995). Knowledge tracing: Modeling the acquisition of procedural knowledge. *User Modeling and User-Adapted Interaction, 4*(4), 253-278. https://doi.org/10.1007/BF01099821
11. Damerau, F. J. (1964). A technique for computer detection and correction of spelling errors. *Communications of the ACM, 7*(3), 171-176. https://doi.org/10.1145/363958.363994
12. Deque Systems. (n.d.). Automated accessibility testing coverage report (vendor study, accessed 2026-12-12). https://www.deque.com/automated-accessibility-testing-coverage/
13. Gervet, T., Koedinger, K., Schneider, J., & Mitchell, T. (2020). When is deep learning the best approach to knowledge tracing? *Journal of Educational Data Mining, 12*(3), 31-54. https://jedm.educationaldatamining.org/index.php/JEDM/article/view/451
14. GitHub Community. (n.d.). Allow setting COOP and COEP headers in GitHub Pages, discussion 13309 (accessed 2026-12-12). https://github.com/orgs/community/discussions/13309 (verifier: opened 2022-03-23.)
15. GitHub Docs. (2026a). GitHub Pages limits (accessed 2026-12-12). https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
16. GitHub Docs. (2026b). About GitHub Pages (accessed 2026-12-12). https://docs.github.com/en/pages/getting-started-with-github-pages/about-github-pages
17. GitHub Docs. (2026c). About large files on GitHub (accessed 2026-12-12). https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github
18. gzuidhof. (n.d.). coi-serviceworker: Cross-origin isolation through a service worker (MIT, accessed 2026-12-12). https://github.com/gzuidhof/coi-serviceworker
19. Heift, T. (2004). Corrective feedback and learner uptake in CALL. *ReCALL, 16*(2), 416-431. https://doi.org/10.1017/S0958344004001120
20. Hugging Face. (2024). Transformers.js v3: WebGPU support, new models and tasks, and more (vendor blog, 2024-10-22). https://huggingface.co/blog/transformersjs-v3
21. Hugging Face. (2026a). Transformers.js: Use custom models (accessed 2026-12-12). https://huggingface.co/docs/transformers.js/custom_usage
22. Hugging Face. (2026b). Model repository metadata for mlc-ai WebLLM builds and base-model licences, queried through the Hub API on 2026-12-12. https://huggingface.co/mlc-ai
23. Khajah, M., Lindsey, R. V., & Mozer, M. C. (2016). How deep is knowledge tracing? arXiv:1604.02416. https://arxiv.org/abs/1604.02416
24. Kulik, J. A., & Fletcher, J. D. (2016). Effectiveness of intelligent tutoring systems: A meta-analytic review. *Review of Educational Research, 86*(1), 42-78. https://doi.org/10.3102/0034654315581420
25. LePage, P. (2024). Storage for the web. web.dev. https://web.dev/articles/storage-for-the-web
26. Liu, S. (2023). Updates to storage policy. WebKit blog, 2023-08-10. https://webkit.org/blog/14403/updates-to-storage-policy/
27. Luby, M. (2002). LT codes. *Proceedings of the 43rd Annual IEEE Symposium on Foundations of Computer Science*, 271-280. https://doi.org/10.1109/SFCS.2002.1181950
28. Malik, A., Mayhew, S., Piech, C., & Bicknell, K. (2024). From Tarzan to Tolkien: Controlling the language proficiency level of LLMs for content generation. *Findings of the Association for Computational Linguistics: ACL 2024*, 15670-15693. https://doi.org/10.18653/v1/2024.findings-acl.926
29. MDN. (2026a). Storage quotas and eviction criteria (accessed 2026-12-12). https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria
30. MDN. (2026b). CompressionStream (accessed 2026-12-12). https://developer.mozilla.org/en-US/docs/Web/API/CompressionStream (verifier: the format list is on the constructor page, https://developer.mozilla.org/en-US/docs/Web/API/CompressionStream/CompressionStream.)
31. MDN. (2026c). Barcode Detection API (accessed 2026-12-12). https://developer.mozilla.org/en-US/docs/Web/API/Barcode_Detection_API
32. MDN. (2026d). Navigator: share() method, including shareable file types (accessed 2026-12-12). https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share
33. MDN. (2026e). Same-origin policy (accessed 2026-12-12). https://developer.mozilla.org/en-US/docs/Web/Security/Same-origin_policy
34. MDN. (2026f). WebGPU API (accessed 2026-12-12). https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API
35. MDN. (2026g). Content Security Policy (CSP) guide and `wasm-unsafe-eval` (accessed 2026-12-12). https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP (verifier: the guide covers the meta element and report-only limits but does not mention `wasm-unsafe-eval`; that keyword is on the script-src page, https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/script-src.)
36. MDN. (2026h). Navigator: deviceMemory property (accessed 2026-12-12). https://developer.mozilla.org/en-US/docs/Web/API/Navigator/deviceMemory
37. MDN. (2026i). IDBTransaction: durability property (accessed 2026-12-12). https://developer.mozilla.org/en-US/docs/Web/API/IDBTransaction/durability
38. Meta. (2024). Llama 3.2 model card. https://github.com/meta-llama/llama-models/blob/main/models/llama3_2/MODEL_CARD.md
39. Microsoft. (2026). Prompt a built-in language model with the Prompt API, Microsoft Edge (updated 2026-11-23). https://learn.microsoft.com/en-us/microsoft-edge/web-ai/prompt-api
40. MLC. (2026). WebLLM source: `src/config.ts` and `src/support.ts` (npm 0.2.89, Apache-2.0, accessed 2026-12-12). https://github.com/mlc-ai/web-llm/blob/main/src/config.ts
41. Mozilla. (2025). Firefox 141.0 release notes. https://www.firefox.com/en-US/firefox/141.0/releasenotes/
42. Nielsen, J. (1993). Response times: The 3 important limits (excerpt from *Usability Engineering*). https://www.nngroup.com/articles/response-times-3-important-limits/
43. open-spaced-repetition. (2026a). ts-fsrs 5.4.2 package source and README (MIT, accessed 2026-12-12). https://github.com/open-spaced-repetition/ts-fsrs
44. open-spaced-repetition. (2026b). @open-spaced-repetition/binding 0.6.3 README (public beta, accessed 2026-12-12). https://www.npmjs.com/package/@open-spaced-repetition/binding
45. Pelánek, R. (2016). Applications of the Elo rating system in adaptive educational systems. *Computers & Education, 98*, 169-179. https://doi.org/10.1016/j.compedu.2016.03.017
46. Pelánek, R., & Řihák, J. (2017). Experimental analysis of mastery learning criteria. *Proceedings of the 25th Conference on User Modeling, Adaptation and Personalization (UMAP 2017)*, 156-163. https://doi.org/10.1145/3079628.3079667
47. Piech, C., Spencer, J., Huang, J., Ganguli, S., Sahami, M., Guibas, L., & Sohl-Dickstein, J. (2015). Deep knowledge tracing. *Advances in Neural Information Processing Systems 28*. arXiv:1506.05908. https://arxiv.org/abs/1506.05908
48. Playwright. (2026a). Service workers (accessed 2026-12-12). https://playwright.dev/docs/service-workers
49. Playwright. (2026b). Browsers (accessed 2026-12-12). https://playwright.dev/docs/browsers
50. Public Suffix List. (2026). public_suffix_list.dat, entry `github.io` (accessed 2026-12-12). https://publicsuffix.org/list/public_suffix_list.dat
51. Ruan, C. F., Qin, Y., Parthasarathy, A. R., Zhou, X., Lai, R., Jin, H., Dong, Y., Hou, B., Yu, M.-S., Zhai, Y., Agarwal, S., Cao, H., Feng, S., & Chen, T. (2024). WebLLM: A high-performance in-browser LLM inference engine. arXiv:2412.15803 (v2, 2026). https://arxiv.org/abs/2412.15803
52. Russell, A. (2024). The performance inequality gap, 2024 (expert blog, 2024-01-31). https://infrequently.org/2024/01/performance-inequality-gap-2024/
53. Settles, B., & Meeder, B. (2016). A trainable spaced repetition model for language learning. *Proceedings of the 54th Annual Meeting of the ACL (Volume 1: Long Papers)*, 1848-1858. https://doi.org/10.18653/v1/P16-1174
54. Stivers, T., Enfield, N. J., Brown, P., Englert, C., Hayashi, M., Heinemann, T., et al. (2009). Universals and cultural variation in turn-taking in conversation. *Proceedings of the National Academy of Sciences, 106*(26), 10587-10592. https://doi.org/10.1073/pnas.0903616106
55. Vite. (2026). Deploying a static site: GitHub Pages (accessed 2026-12-12). https://vite.dev/guide/static-deploy
56. Vite PWA. (2026). Prompt for new content refreshing (accessed 2026-12-12). https://vite-pwa-org.netlify.app/guide/prompt-for-update
57. W3C. (2023). Web Content Accessibility Guidelines (WCAG) 2.2, W3C Recommendation 2023-10-05. https://www.w3.org/TR/WCAG22/ (verifier: the TR URL now serves the updated Recommendation of 2024-12-12; the success criteria cited here are unchanged.)
58. W3C. (2026). Web Application Manifest, W3C Working Draft 2026-12-04. https://www.w3.org/TR/appmanifest/
59. W3C WAI. (n.d.). Understanding WCAG 2.2: Timing Adjustable, Non-text Content, Language of Parts, Dragging Movements, Reflow (accessed 2026-12-12). https://www.w3.org/WAI/WCAG22/Understanding/
60. web.dev. (n.d.a). Persistent storage (accessed 2026-12-12). https://web.dev/articles/persistent-storage
61. web.dev. (n.d.b). Web Vitals (accessed 2026-12-12). https://web.dev/articles/vitals
62. WebAIM. (2026). The WebAIM Million: The 2026 report on the accessibility of the top 1,000,000 home pages. https://webaim.org/projects/million/
63. WebKit. (2025). News from WWDC25: Web technology coming this fall in Safari 26 beta. https://webkit.org/blog/16993/news-from-wwdc25-web-technology-coming-this-fall-in-safari-26-beta/
64. Wikipedia. (2026a). QR code: Storage capacity table (secondary source for ISO/IEC 18004 figures, accessed 2026-12-12; figures re-computed here with the qrcode npm library 1.5.4). https://en.wikipedia.org/wiki/QR_code
65. Wikipedia. (2026b). Tilde diacrítica (Spanish Wikipedia; secondary summary of the RAE and ASALE *Ortografía de la lengua española*, 2010, and the *Diccionario panhispánico de dudas*, 2nd ed., 2023; accessed 2026-12-12). https://es.wikipedia.org/wiki/Tilde_diacr%C3%ADtica
66. Wilander, J. (2020). Full third-party cookie blocking and more. WebKit blog, 2020-03-24. https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/
