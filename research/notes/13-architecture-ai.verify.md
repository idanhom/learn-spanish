# Verification of 13-architecture-ai

## Summary

The note is in good shape on its sources. All 11 DOIs resolve, and authors, titles, venues, volumes and pages match Crossref. Every web source URL works. Four DOIs and the npm page return HTTP 403 to scripts, but these are publisher bot blocks, and the doi.org handle API resolves them all. No source is fabricated. Most numbers were confirmed against the source itself: the GitHub Pages limits, the browser quotas, the Prompt API requirements, the WebLLM benchmark table, the model sizes and VRAM figures, the Llama 3.2 Spanish MMLU scores, and the WebAIM and Deque figures. The QR capacities, the export-size simulation and the `Intl.Collator` test were re-run here and give the same numbers.

The problems are these:

- **Wrong or outdated facts.** `CompressionStream` now supports Brotli in Firefox 147 and Safari 18.4. The manifest spec discards a `scope` that does not contain `start_url`; it does not reject the `start_url`. The COOP and COEP request dates from March 2022, not 2021. All of Playwright's service worker features are Chromium-only, not just its network events.
- **A misleading summary of one study.** Settles and Meeder report a 0.3% gain (not significant) and a 7.3% drop in practice retention for HLR against Leitner. They also report a 12% gain for a later HLR variant. The note gave only the 0.3%.
- **Export sizes that leave out the rule's own fields.** The binary log in the simulation has no UUID and no response time. With the ARC-06 fields, 40,000 events deflate to about 1.0 MB, not 72.9 KB. The 11-byte card snapshot is lossy, so it cannot restore exact ts-fsrs states or feed the ARC-12 merge.
- **Grades above the note's own convention.** Four single studies were graded moderate: Almasi, Malik, Heift, and Pelánek and Řihák. Six platform findings rest only on vendor documentation but were graded strong. ARC-14 was graded strong although MEM-02, which sets the same scheduler choice, is moderate. ARC-11 and ARC-13 depend on items the note lists as not verified.
- **Two pinned versions break the note's own 14-day rule:** @playwright/test 1.66.0 and fake-indexeddb 6.2.9.
- **Spanish.** One feedback example said the accent on *habló* changes only the tense. It also changes the person. *coche* is flagged "used in Spain", but it is also common in Mexico.
- **WCAG inference.** The claim that a listening item may withhold its transcript ignores SC 1.2.1. That criterion covers prerecorded audio and has no test exception.

The note was edited in place, and every change carries a "(verifier: ...)" tag (41 tags). No finding or rule was deleted. The eight H2 headings are unchanged, and the note has no em or en dashes.

Grades changed:

- **Findings, strong to moderate:** the service worker update flow, localStorage, quotas, eviction, the Safari 7-day cap, `CompressionStream` and knowledge tracing.
- **Findings, moderate to weak:** Pelánek and Řihák, Almasi and Kristensen-McLachlan, Malik et al. and Heift.
- **Rules, strong to moderate:** ARC-05, ARC-10, ARC-11, ARC-13, ARC-14 and ARC-16.

Method:

- Crossref and OpenAlex for metadata and abstracts.
- Full texts from the ACL Anthology (Almasi, Malik, Settles) and arXiv (Khajah, WebLLM v1 and v2).
- Direct fetches of every vendor page, raw source from WebLLM v0.2.89 and the Llama 3.2 model card.
- The Hugging Face Hub API for repository sizes and licences, the npm registry for versions and dates, and MDN browser-compat-data.
- Local re-runs: the QR capacities (qrcode 1.5.4), the export-size script, a UUID-sized log variant, and `Intl.Collator` (Node 22.23.4, ICU 78.3).
- `curl -I` against live GitHub Pages sites.

The project's "everything local" rule (no Azure or other hosted API) agrees with the note. ARC-18 and ARC-24 keep model files and runtimes on the app origin, and the browser-vendor Prompt API stays out of the default build.

## Claims checked

| Claim | Source | Status | Action taken |
|---|---|---|---|
| 11 DOIs resolve; authors, titles, venues, volumes, pages, years correct | Crossref; doi.org handle API | confirmed | None |
| All web source URLs reachable | curl on every URL (403 only from PNAS, ACM, SAGE, npmjs bot blocks) | confirmed | None; no URL replaced |
| Project site URL is `<owner>.github.io/<repository>` | GitHub Docs 2026b | confirmed | None |
| Web Storage and IndexedDB are separated by origin, so same-owner project sites share storage | MDN 2026e | confirmed | None |
| `github.io` is on the Public Suffix List | public_suffix_list.dat (entry present) | confirmed | None |
| Service worker default scope is the script's directory | Archibald n.d.; MDN register() | confirmed | None |
| Wider scope needs `Service-Worker-Allowed` | Archibald n.d. (not mentioned); MDN register() | partly | Verifier note with MDN URL |
| Pages: 1 GB site, soft 100 GB per month, HTTP 429 on rate limits | GitHub Docs 2026a | confirmed | None |
| Git warns above 50 MiB, blocks above 100 MiB | GitHub Docs 2026c | confirmed | None |
| Pages sends `cache-control: max-age=600`, `access-control-allow-origin: *`, no COOP, COEP or CSP | `curl -I` on pages.github.com and w3c.github.io/ServiceWorker/, 2026-12-13 | confirmed | None |
| COOP and COEP requested "since at least 2021" | Discussion 13309 (opened 2022-03-23; staff reply July 2023, "No ETA") | partly | Corrected to March 2022; date added to source entry |
| coi-serviceworker must be its own same-origin file, reloads on first load, MIT | coi-serviceworker README | confirmed | None |
| Reload loops reported | Discussion 13309 (infinite reloads in Chrome reported) | confirmed | None |
| Vite needs `base: '/<REPO>/'` for a project site | Vite 2026 | confirmed | None |
| Manifest resolves `start_url` and `scope` against the manifest URL; default scope is start URL directory; `id` defaults to `start_url` | W3C appmanifest, WD 2026-12-04 | confirmed | None |
| "A `start_url` outside the scope is rejected" | W3C appmanifest processing steps (the scope is discarded instead) | unsupported | Corrected |
| Update checks on navigation and functional events (24 h), Chrome 68 ignores HTTP cache for the worker script, waiting, `skipWaiting()` mixes versions | Archibald n.d. | confirmed | Grade lowered from strong to moderate (vendor article under the note's convention) |
| Workbox flow: wait, prompt, `SKIP_WAITING`, reload on `controlling`, save transient state | Chrome Developers 2026c | confirmed | None |
| vite-plugin-pwa uses the prompt flow by default | Vite PWA 2026 | confirmed | None |
| Cache Storage for app files, IndexedDB for other data | LePage 2024 | confirmed | None |
| localStorage is synchronous, about 5 MiB per origin, throws `QuotaExceededError` | MDN 2026a; LePage 2024 | confirmed | Grade lowered from strong to moderate |
| Quotas: Chromium 60%; Firefox 10% or 10 GiB, persistent 50% capped at 8 TiB; Safari 17+ 60% and 15%; earlier Safari 1 GiB then prompt | MDN 2026a; Liu 2023 (1 GiB only in MDN) | confirmed | Grade lowered from strong to moderate |
| Eviction is LRU, whole origin, skips persistent origins | MDN 2026a | confirmed | Grade lowered from strong to moderate |
| `persist()`: Firefox prompts; Chromium and Safari decide silently | MDN 2026a | confirmed | None |
| Chrome heuristics (engagement, installed or bookmarked, notifications); call on critical save, in a gesture, never on load | web.dev n.d.a | confirmed | None |
| WebKit grants persistence on heuristics such as Home Screen web app | Liu 2023 | confirmed | None |
| WebKit: persistent origins "may be excluded" (Not verified section) | Liu 2023 ("might be excluded") | partly | Quote corrected |
| IndexedDB `durability` values `strict`, `relaxed`, `default` | MDN 2026i | confirmed | None |
| Safari 7-day cap covers IndexedDB, localStorage, service worker registrations and cache; Home Screen apps have their own day count; deletion there would be "a serious bug" | Wilander 2020 | confirmed | Grade lowered from strong to moderate (vendor blog under the note's convention) |
| iOS Home Screen PWA gets a new storage container, nothing shared with Safari | LePage 2024 | confirmed | None |
| Safari 26: every site added to the Home Screen opens as a web app | WebKit 2025 | confirmed | None |
| `CompressionStream` supports gzip, deflate, deflate-raw "but not Brotli" | MDN constructor page; browser-compat-data (brotli in Firefox 147, Safari 18.4, not Chromium; zstd behind a Firefox flag) | partly | Corrected; grade lowered from strong to moderate; constructor URL added to source |
| `CompressionStream` Baseline since May 2023, works in Workers | MDN 2026b | confirmed | None |
| URL fragment is not sent in a dereference | RFC 3986 section 3.5 | confirmed | None |
| Chrome caps URLs at 2 MB and displays at most 32 kB | Chromium URL display guidelines | confirmed | None |
| QR capacities: 2,953 bytes at 40-L; 213, 412, 666, 997, 2,331 bytes at level M for versions 10, 15, 20, 25, 40 | Recomputed with qrcode 1.5.4; Wikipedia 2026a | confirmed | None |
| `BarcodeDetector` experimental, not Baseline | MDN 2026c; browser-compat-data | confirmed | None |
| Export sizes: 61.7 KB, 22.6 KB (30,144 chars), 113.5 KB, 72.9 KB; 34 and 93 frames | Re-ran the original script | confirmed | None for the numbers |
| These sizes represent a near-B1 export under ARC-06 and ARC-12 | Script inspection; UUID-sized log variant measured here (about 1.0 MB deflated) | partly | Verifier notes in Findings and Ambitious idea 1: snapshot is lossy, ARC-06 log is about 14 times larger |
| Web Share list includes `.txt`, not `.json` or `.gz`; needs a gesture and `canShare()` | MDN 2026d | confirmed | None |
| LT codes are rateless erasure codes | Luby 2002 abstract | confirmed | None |
| ts-fsrs 5.4.2: 13.5 KB gzipped ESM, `reschedule`, `rollback`, seed from time, reps, difficulty times stability | Package tarball (13,384 to 13,452 bytes gzipped; `DefaultInitSeedStrategy` source) | confirmed | None |
| @open-spaced-repetition/binding 0.6.3, public beta, Node 24+, WASI builds, README asks for COOP and COEP | npm registry metadata and README | confirmed | None |
| BKT: two-state model with learn, guess, slip; mastery threshold | Corbett and Anderson 1995 (Springer behind login, open PDF is an image scan) | unreachable | None; Crossref metadata and the Semantic Scholar summary agree |
| DKT reported large gains over BKT | Piech et al. 2015 abstract | confirmed | None |
| BKT with forgetting, skill discovery and abilities is "indistinguishable" from DKT | Khajah et al. 2016 full text (sections 2.1 to 2.3) | confirmed | None |
| Nine datasets; logistic regression leads on moderate data; DKT on large data or precise timing; BKT lags | Gervet et al. 2020 abstract | confirmed | Grade lowered from strong to moderate; Summary note added |
| Data source and threshold matter more than model; EMA suitable | Pelánek and Řihák 2017 abstract | confirmed | Grade lowered from moderate to weak (single study) |
| Elo estimates skill and difficulty online cheaply | Pelánek 2016 (ScienceDirect 403; Semantic Scholar summary only) | unreachable | None |
| HLR beat Leitner; "in live tests it added only 0.3% daily retention" | Settles and Meeder 2016, Table 4 and section 4 | partly | Corrected: +0.3% (n.s.), practice -7.3%, later variant +12% |
| ITS meta-analysis: 50 evaluations, median 0.66 SD, larger on local tests | Kulik and Fletcher 2016 abstract | confirmed | None |
| WebLLM on M3 Max: 41.1 vs 57.7 and 71.1 vs 89.3 tokens per second, 71% to 80% | Ruan et al. arXiv v1 and v2 tables | confirmed | None |
| WebLLM defaults to huggingface.co and raw.githubusercontent.com, appends `resolve/main/`, cache backends | WebLLM source at tag v0.2.89 | partly | Note: a fourth `cross-origin` backend exists |
| Model table: downloads 290 to 1,748 MB, largest files, VRAM 945 to 2,505 MB, licences | Hugging Face Hub API; config.ts at v0.2.89; base model cards | confirmed | None |
| About 345 and about 140 first downloads per 100 GB | Arithmetic (344.8 and 141.8) | confirmed | None |
| transformers.js defaults to the Hub and a CDN; three settings disable this | Hugging Face 2026a | confirmed | None |
| Transformers.js v3: "up to 100x faster than WASM", about 70% WebGPU support | Hugging Face 2024 | confirmed | None |
| WebGPU in Chrome 113 (ChromeOS, macOS, Windows), Chrome 121 Android 12+ (Qualcomm, ARM), Safari 26, Firefox 141 Windows | Chrome Developers 2023, 2024; WebKit 2025; Mozilla 2025 | confirmed | None |
| MDN lists WebGPU as not Baseline | MDN 2026f ("Limited availability") | confirmed | None |
| `navigator.deviceMemory` non-standard and coarse | MDN 2026h | confirmed | None |
| Prompt API on web from Chrome 148; OS list; 22 GB free, removal below 10 GB; more than 4 GB VRAM or 16 GB RAM and 4 cores; unmetered; en, ja, es, de, fr; no Workers; user activation; no data to Google | Chrome Developers 2026a (updated 2026-10-21) | confirmed | None |
| Built-in models removed after 45 days unused from Chrome 160 | Chrome Developers 2026b | confirmed | None |
| Edge: Aion Instruct 2.3B, developer preview and origin trial, 3 GB VRAM, 20 GB disk, watermark since Edge 158 except with `responseConstraint` | Microsoft 2026 (updated 2026-11-23) | confirmed | Not verified item on watermark removal partly answered |
| Minimal silence between turns in all 10 languages | Stivers et al. 2009 abstract | confirmed | None |
| Llama 3.2 Spanish MMLU 41.5 (1B), 55.1 (3B), 62.5 (3.1 8B), 36.0 after plain PTQ; Spanish officially supported | Meta 2024 model card | confirmed | None |
| 360 dialogues, nine turns, four 7B to 12B models, A1, B1, C1, readability, length, dependency distance, surprisal; drift; English parentheses at A1; Qwen to Mandarin | Almasi and Kristensen-McLachlan 2025 full text | confirmed | Grade lowered from moderate to weak (single study) |
| Prompting "drifts back toward native-level text" | Almasi and Kristensen-McLachlan 2025 ("revert to unconstrained behavior") | partly | Verifier note in Summary |
| Few-shot open 7B models far behind GPT-4; fine-tuning plus RL closes the gap; English only | Malik et al. 2024 abstract and full text | confirmed | Grade lowered from moderate to weak (single study) |
| `Intl.Collator('es')` folds á and ü but keeps ñ; `en` equates ano and año; NFD stripping turns año into ano | Local test, Node 22.23.4, ICU 78.3 | confirmed | None |
| 2010 *Ortografía* drops the accent on *solo* and demonstratives; Academia Mexicana recommends *sólo* | es.wikipedia Tilde diacrítica | confirmed | None |
| Damerau: one wrong, missing or extra letter or one transposition; over 95% identified | Damerau 1964 abstract | confirmed | None |
| 177 learners; metalinguistic plus highlighting drew the most uptake | Heift 2004 abstract | confirmed | Grade lowered from moderate to weak (single study) |
| WCAG 2.2 Recommendation 5 October 2023; new A and AA criteria; 4.1.1 removed | W3C WCAG 2.2 (TR now the 2024-12-12 edition) | confirmed | Note added to source entry |
| 2.2.1 options and exceptions; 3.1.2 AA; 1.4.10 at 320 CSS px | W3C WAI Understanding; WCAG 2.2 | confirmed | None |
| 1.1.1 test exception with hearing and spelling test examples | Understanding 1.1.1 | confirmed | None |
| A listening item may therefore withhold its transcript | WCAG 2.2 SC 1.2.1 (no test exception) | partly | Verifier note on the bullet |
| WebAIM 2026: 95.9%, 56.1 errors, 83.9% low contrast, 13.5% missing language | WebAIM 2026 | confirmed | None |
| Deque: 57.38% of issues, 13,000+ pages, first-time audits | Deque n.d. | confirmed | None |
| Core Web Vitals thresholds at the 75th percentile | web.dev n.d.b | confirmed | None |
| Russell: 730 KiB and 365 KiB JS at 3 s; 1.3 MiB and 650 KiB at 5 s; Galaxy A51 | Russell 2024 | confirmed | None |
| Nielsen's 0.1 s, 1 s, 10 s limits, building on earlier studies | Nielsen 1993 page (cites Miller 1968, Card et al. 1991) | confirmed | None |
| Playwright: "network events from service workers are reported only in Chromium" | Playwright 2026a (warning: service workers only supported on Chromium-based browsers) | partly | Corrected; note added to ARC-30 |
| Updated main worker script cannot be routed; `serviceWorkers: 'block'` | Playwright 2026a | confirmed | None |
| Playwright WebKit is a patched build, not Safari | Playwright 2026b | confirmed | None |
| CSP in a meta element; no report-only; `'wasm-unsafe-eval'` allows Wasm without `eval` | MDN CSP guide (meta, report-only); MDN script-src page (`wasm-unsafe-eval`) | partly | Source entry notes the second page |
| Eight pinned versions are latest on 2026-12-12 | npm registry | confirmed | None |
| Pinned versions meet the 14-day rule | npm publish dates (Playwright 1.66.0 on 2026-12-10, fake-indexeddb 6.2.9 on 2026-12-04) | unsupported | Verifier note naming 1.65.1 and 6.2.8 |
| ARC-05, ARC-10, ARC-16 graded strong | Their bases are findings graded moderate | partly | Each lowered from strong to moderate |
| ARC-11 graded strong | Depends on unverified Safari, Firefox and app URL limits | partly | Lowered from strong to moderate |
| ARC-13 graded strong | Depends on unverified QR scan reliability | partly | Lowered from strong to moderate |
| ARC-14 graded strong | MEM-02 (moderate) in 01-memory-science; knowledge-tracing finding now moderate | partly | Lowered from strong to moderate |
| Wiki links and cross-referenced rule IDs (MEM-02, MEM-05, VOC-24, VOC-25) exist | Notes 01, 02, 04, 05, 12 | confirmed | None |
| Chatbot practice effects around 0.6 | 04-speaking-fluency Findings | confirmed | None |
| Spanish examples: accents, ¿ and ¡, ñ pairs, diaeresis words, minimal pairs, homophones, capitalization, keyboard input | Manual review | confirmed | None, except the two rows below |
| Feedback: "The accent changes the tense" for *hablo* and *habló* | Manual review | partly | Corrected to "the tense and the person" |
| *coche* gets a "used in Spain" note | Wiktionary (*coche* used in Mexico alongside *carro*; secondary) | unsupported | Verifier note; VOC-24 tagging should be checked |
| Not verified: per-site or per-account bandwidth limit | GitHub Docs 2026a ("GitHub Pages sites have a soft bandwidth limit") | partly | Verifier note |
| Not verified: WebGPU in Firefox beyond Windows | MDN browser-compat-data | partly | Verifier note |

## Could not check

- **Small models in A1 to B1 Spanish.** The note says no published evaluation exists of 0.5B to 1.5B models, Gemini Nano or Aion Instruct. The session's web search budget ran out before this could be searched, so the absence claim is unchecked.
- **Khajah et al. (2016) venue.** The venue (believed to be EDM 2016) is not in the arXiv record or the PDF. The Semantic Scholar API returned HTTP 429.
- **Corbett and Anderson (1995).** The full text is behind a Springer login, and the open ACT-R copy is an image scan with no text layer. No PDF renderer was available. The BKT details (guess, slip, mastery threshold) were not read from the source.
- **Pelánek (2016).** The abstract was not reachable (ScienceDirect returned 403). Only the Semantic Scholar summary was read.
- **Edge watermark characters.** The Windows AI text watermarking page that defines them was not read.
- **Regional variants.** No dialect source was checked for *conducir* versus *manejar* or the other variant pairs, beyond the Wiktionary check of *coche*.
- **Hugging Face sizes.** The model sizes and largest files reflect the repositories on 2026-12-13. They can change if mlc-ai re-uploads builds.
- **Items still open in the note's Not verified section:** Actions artifacts over 100 MiB and Git LFS on Pages; decode speed on phones; non-threaded optimizer builds in Firefox and Safari; Safari and Firefox URL limits; QR scan reliability on screens; WebRTC without STUN; es-MX versus es-419 screen reader voices; `Intl.Collator` tailoring in every browser; and Gemini Nano's download size (Chrome's docs confirm only that it varies).
