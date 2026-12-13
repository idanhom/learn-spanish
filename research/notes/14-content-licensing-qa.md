# Open content, licensing and content QA

## Summary

- Most open Spanish data the app needs can ship: Tatoeba sentences (CC BY 2.0 FR, some CC0), Wiktionary and kaikki.org extracts (CC BY-SA 4.0), FrequencyWords and wordfreq (CC BY-SA 4.0), OpenMoji, Twemoji, Noto and Fluent emoji, Lingua Libre audio, US public domain texts and LibriVox audio.
- Several popular sources must not ship: Corpus del Español frequency data (licence forbids posting it on the web), ARASAAC pictograms and the Jehle verb database (non-commercial), MMS-TTS voices (CC BY-NC), and any Tatoeba audio with an empty licence field.
- Simplest legal shape: code under MIT, original content under CC BY-SA 4.0, every file covered by REUSE/SPDX metadata, and one offline Credits screen plus a one-tap "Source" detail per item.
- Licence work is a pipeline, not a page. Each item carries a provenance record, and the build fails if a field is missing or a licence is off the allowlist.
- LLM Spanish fails in predictable ways: wrong meanings for less common words, low lexical diversity, Peninsular forms leaking into a Mexican default, calques, diacritic and punctuation slips, and tú/usted drift. (verifier: only the first two come from studies; the rest are expert opinion, graded weak in Findings.)
- An LLM checking its own work is weak evidence: intrinsic self-correction often fails and judges favour their own outputs. Use deterministic checks first, LanguageTool and Hunspell on localhost, a separate reviewer pass, seeded-error calibration and native review.
- Everything runs locally. Dumps are fetched once and pinned by checksum. No hosted API, CDN or hotlinked asset is used at build time or run time.

## Findings

### How grades apply here

Research claims use the standard grades. Licence and legal claims use this convention: **strong** means the primary licence or legal text states it, **moderate** means the project's own documentation page states it, and **weak** means it is an inference or comes from a secondary summary. None of this is legal advice.

### Source licence matrix

| Source | Licence found | Ship in app? | Main condition |
|---|---|---|---|
| Tatoeba sentences | CC BY 2.0 FR, part CC0 | Yes | Credit the sentence owner |
| Tatoeba audio | Per contributor, may be empty | Only allowlisted | Empty licence field means no reuse outside Tatoeba |
| Wiktionary, kaikki.org | CC BY-SA 4.0 and GFDL | Yes | ShareAlike on adapted text |
| FrequencyWords | CC BY-SA 4.0 (content), MIT (code) | Yes | Credit, ShareAlike |
| wordfreq data | CC BY-SA 4.0 | Yes | Frozen snapshot to 2021 (verifier: the README FAQ says the data should not be converted to CSV-like files, because attribution gets stripped) |
| Corpus del Español frequency files | Paid licence, no web posting | No | Internal use only |
| SUBTLEX-ESP, EsPal | No licence found | No | Sanity checks only |
| Jehle verb database | CC BY-NC-SA 3.0 | No | Non-commercial |
| verbecc | LGPL-3.0 | Build-time only | Library licence |
| mlconjug3 | MIT | Build-time only | ML predictions need checking |
| OpenMoji | CC BY-SA 4.0 | Yes | ShareAlike if modified |
| Twemoji (jdecked) | CC BY 4.0 graphics, MIT code | Yes | Credit in About or footer |
| Noto Emoji | Apache 2.0 images, OFL 1.1 fonts | Yes | Keep licence notice |
| Fluent Emoji | MIT | Yes | Keep licence notice |
| ARASAAC pictograms | CC BY-NC-SA | No | Non-commercial, NC-SA |
| Wikimedia Commons | Per file | Case by case | Read each file page |
| Common Voice | CC0 plus usage terms | Not yet | No speaker identification, no re-hosting |
| Lingua Libre | CC BY-SA 4.0 | Yes | Credit speaker |
| LibriVox | Public domain (US) | Yes | Check text status too |
| VOA (exclusive material) | US public domain | Yes, per item | Not AP, AFP or Reuters items |
| Piper es_MX "ald" voice | Unlicense data | Yes | Record model card |
| MMS-TTS Spanish | CC BY-NC 4.0 | No | Non-commercial |

### Creative Commons mechanics that drive the design

- CC 4.0 attribution can be met "in any reasonable manner based on the medium, means, and context", including "providing a URI or hyperlink to a resource that includes the required information". A linked Credits screen is therefore a valid pattern. **Grade: strong** (Creative Commons 2013).
- ShareAlike: adapted material must carry "the same License Elements, this version or later, or a BY-SA Compatible License", and the adapter must include or link the licence. **Grade: strong** (Creative Commons 2013).
- Including a CC work in a collection lets you choose a licence for the collection, but "this does not change the license applicable to the original material". Translation is generally an adaptation. Format changes are not. Pre-4.0 licences also require the title in the credit. **Grade: moderate** (Creative Commons n.d.b).
- Adaptations of BY-NC-SA 4.0 material may only be licensed BY-NC-SA, and BY-SA is not on that list. NC-SA material therefore cannot be blended into a BY-SA lesson. BY-SA 4.0 is one-way compatible with GPLv3 (declared 8 October 2015). **Grade: strong** (Creative Commons n.d.c).
- Recommended practice is TASL (title, author, source, licence), clickable links where the medium allows, a separate attribution web page when credit does not fit inline, and never relying on hidden metadata or alt text for licence information. **Grade: moderate** (Creative Commons n.d.a).
- The SPDX licence list (checked 2026-12-12) has `CC-BY-2.0`, `CC-BY-4.0`, `CC-BY-SA-4.0`, `CC0-1.0`, `CC-BY-NC-SA-3.0` and `OFL-1.1`, but no identifier for CC BY 2.0 FR. Tatoeba text needs a `LicenseRef-CC-BY-2.0-FR` identifier. **Grade: strong** (SPDX n.d.).
- The REUSE specification gives every file machine-readable copyright and licence data through comment headers, `.license` sidecar files (for images and audio) or a `REUSE.toml` file with path globs, with licence texts in `LICENSES/`. **Grade: strong** (FSFE n.d.).

### Tatoeba

- Sentences are CC BY 2.0 FR. A subset is also CC0, published as a separate per-language file. Licence changes may only go toward more restrictive terms. **Grade: moderate** (Tatoeba n.d.a; Tatoeba n.d.b).
- Audio licences are set per contributor. The `sentences_with_audio` export lists sentence id, audio id, username, licence and attribution URL. If the licence field is empty, the audio "may not be reused outside the Tatoeba project". Some audio is NC, ND or SA. **Grade: moderate** (Tatoeba n.d.a; Tatoeba n.d.b).
- Quality signals are available as data: `user_languages` (self-reported skill level per language), `users_sentences` (reviews of -1, 0 or 1, marked experimental) and `sentences_base` (original or translation). **Grade: moderate** (Tatoeba n.d.a).
- On 2026-12-12 Tatoeba listed 447,391 Spanish sentences and 119,428 Spanish audio recordings. **Grade: moderate** (Tatoeba n.d.c).

Takeaway: Tatoeba is the richest open source of short Spanish sentences with English links and audio. It is a community corpus with non-native contributors and many Peninsular sentences, so it needs filtering, not blind import.

### Wiktionary and kaikki.org

- Wiktionary text is dual-licensed under CC BY-SA 4.0 and the GFDL. A conspicuous link to the entry can satisfy the GFDL authorship requirement. **Grade: moderate** (Wiktionary n.d.). Wikimedia projects moved from CC BY-SA 3.0 to 4.0 with the Terms of Use update effective 7 June 2023, and older edits stay under 3.0. **Grade: moderate** (Creative Commons 2023). (verifier: the CC post gives no effective date; 7 June 2023 is confirmed by the Wikimedia Foundation Terms of Use page, added to Sources.)
- Wiktextract expands Wiktionary templates and Lua modules. It outputs lemmas, inflected forms, translations, etymologies, pronunciations and semantic relations as JSON from English Wiktionary, with English glosses for every language. For non-English languages its coverage often matches or exceeds the language's own edition. **Grade: moderate** (Ylonen 2022).
- kaikki.org now also extracts other editions, including a Spanish Wiktionary extract (`es-extract.jsonl`, about 98 MB compressed), besides the multilingual English Wiktionary dump. **Grade: moderate** (kaikki.org n.d.).
- Neither kaikki.org nor the wiktextract README states a data licence; the code is MIT. Because the data is extracted from Wiktionary, treat it as CC BY-SA 4.0. **Grade: moderate** (verifier: corrected and upgraded from weak; the kaikki.org front page states "This data is made available under the same licenses as Wiktionary - both CC-BY-SA and GFDL". Only the wiktextract README lacks a data licence.) (kaikki.org n.d.; Ylonen n.d.).

### Frequency lists

- FrequencyWords provides Spanish word-form counts from OpenSubtitles 2016 and 2018 under CC BY-SA 4.0 (content) and MIT (code). **Grade: moderate** (Dave n.d.). The underlying OpenSubtitles2016 release covers 60 languages and 2.6 billion sentences. **Grade: moderate** (Lison and Tiedemann 2016).
- Subtitle frequencies explained 6% more of the variance in Spanish lexical decision times and 2% more in naming times than existing written-corpus counts (SUBTLEX-ESP, 41.5 million words) (verifier: corrected; the abstract reports extra variance explained, not "6% better" prediction). **Grade: moderate** (Cuetos et al. 2011). No redistribution licence for the SUBTLEX-ESP file was found.
- wordfreq data may be redistributed under CC BY-SA 4.0. Its Spanish sources include Wikipedia, OpenSubtitles 2018, news, Google Books Ngrams, OSCAR web text, Twitter and Reddit. In September 2024 its author froze the data at 2021, because LLM output now skews web word frequencies. **Grade: weak** (single expert statement, but a well-argued one) (Speer 2024). (verifier: the wordfreq README FAQ also answers "No" to converting the data into a CSV file, since that format drops attribution and licence information. Shipping wordfreq ranks as a plain JSON or CSV table goes against the author's stated wish, so keep its credit and licence with any derived file.)
- The Corpus del Español frequency data (wordfrequency.info) is sold under an agreement that says "you will not give the data to anyone else outside of your university or company", which "also means that you cannot post it on the web". Free basic access to the corpus site allows 20 searches and 2,000 KWIC lines a day. **Grade: moderate** (Davies n.d.a; Davies n.d.b).

See [[05-vocabulary-chunks#Design rules|vocabulary rules]] for how frequency ranks are used in lessons.

### Conjugation data and morphology

- The Fred Jehle database (600+ verbs, 11,000+ form combinations) is CC BY-NC-SA 3.0. **Grade: moderate** (Ghidinelli n.d.).
- verbecc (LGPL-3.0) conjugates known Spanish verbs from XML templates and predicts templates for unknown verbs with ML at a claimed 99% accuracy. Its output includes vosotros and voseo. **Grade: weak** (vendor claim) (Tolbert n.d.). mlconjug3 (MIT) conjugates even made-up verbs with a trained model. **Grade: weak** (Ars-Linguistica n.d.).
- spaCy's `es_core_news_sm` is GPL-3.0. It is trained on UD Spanish AnCora (Spanish news) and WikiNER, and reports 96.31% lemma, 98.13% POS and 97.72% morphology accuracy. Roughly 1 lemma in 27 is wrong even in-domain. **Grade: moderate** (Explosion n.d.).
- RLA-ES publishes Hunspell spelling dictionaries, including es_MX, under a choice of GPL 3+, LGPL 3+ or MPL 1.1+. **Grade: moderate** (RLA-ES n.d.).

Takeaway: inflection tables from Wiktionary are the best open reference. ML conjugators and lemmatizers are build-time helpers whose output must be cross-checked. The finite-state checker proposed in [[06-grammar-acquisition#Ambitious ideas|grammar ideas]] can be built from kaikki forms.

### Images and pictograms

- OpenMoji is CC BY-SA 4.0, usable commercially, with a suggested credit line. Modified emoji must be released under CC BY-SA 4.0 with changes noted. Its fonts are beta and not meant for production. **Grade: moderate** (OpenMoji n.d.).
- Twemoji graphics are CC BY 4.0 and code is MIT. The maintainers accept credit in a README, About section or footer. **Grade: moderate** (Twemoji n.d.). Noto Emoji images are mostly Apache 2.0, fonts are OFL 1.1, and flags are public domain or exempt. **Grade: moderate** (Google n.d.). Fluent Emoji is MIT. **Grade: moderate** (Microsoft n.d.).
- ARASAAC resources are CC BY-NC-SA with a ban on use "within any product or publication for commercial purposes". Pictograms are credited to Sergio Palao, with the Government of Aragón as owner. **Grade: weak** (verifier: downgraded from moderate; the cited Aula Abierta page covers Open Classroom tutorials and resources, not the pictogram set, and the Sergio Palao credit appears only in secondary documents) (ARASAAC n.d.; the pictogram terms page itself did not load).
- Every Wikimedia Commons file has its own licence on its description page. Commons gives no warranty that licence data is correct, and personality rights may restrict photos of people. **Grade: moderate** (Wikimedia Commons n.d.).

### Audio corpora and TTS voices

- Common Voice is described as likely the largest public-domain speech corpus, crowd-sourced for both recording and validation. **Grade: moderate** (Ardila et al. 2020). Spanish datasheets list CC0-1.0, but downloaders also agree not to determine speaker identity, and the 23.0 datasheet forbids re-hosting the dataset. **Grade: weak** (datasheet text seen only through search excerpts) (Mozilla Foundation 2025). (verifier: the cited 23.0 dataset id is no longer available on Mozilla Data Collective. The site's generic download terms still say "You agree that you will not re-host or re-share this dataset" and "You agree not to attempt to determine the identity of speakers in the Common Voice dataset". MDC now lists Common Voice Scripted Speech 26.0 Mexican Spanish subsets, female and male, under CC0-1.0.) Clips are read sentences, not conversation.
- Lingua Libre records words and phrases and uploads them to Commons under CC BY-SA 4.0. **Grade: weak** (secondary source) (Wikipedia n.d.).
- Piper's es_MX "ald" voice was trained on a Mexican Spanish dataset released under the Unlicense, fine-tuned from a CC0 base voice. The es_MX "claude" voice card names only a Hugging Face Space as its data source. **Grade: moderate** (Rhasspy n.d.). (verifier: the "claude" card also states "License: apache-2.0" for that Space, but a demo Space is not a dataset, so the recordings and speaker consent stay undocumented.) Kokoro-82M is Apache 2.0 with three Spanish voices, and its maintainers warn that non-English support "may be absent or thin". **Grade: moderate** (Hexgrad n.d.). Meta's MMS-TTS Spanish model is CC BY-NC 4.0. **Grade: moderate** (Meta n.d.).

Formats, voice quality and on-device synthesis are covered in [[12-browser-speech-audio#Design rules|audio rules]]. The multi-talker recording bank is in [[03-listening-pronunciation#Ambitious ideas|listening ideas]].

### Readers and long-form input

- Works published in 1930 entered the US public domain on 1 January 2026. As of this note, works published before 1931 are public domain in the US. **Grade: moderate** (Jenkins and Boyle 2026).
- Mexico's copyright term is the author's life plus 100 years (Ley Federal del Derecho de Autor, art. 29). A text that is public domain in the US can still be protected in Mexico. **Grade: moderate** (LFDA 1996, via WIPO Lex excerpt). (verifier: confirmed, but the cited WIPO Lex record is the 23 July 2013 amendment decree; the life plus 100 years wording comes from the 2003 amending decree shown on that page, not from the consolidated 1996 law.)
- Project Gutenberg texts that are US public domain become "a text unrestricted by U.S. intellectual property law" once all Project Gutenberg references are removed. Keeping the trademark requires verbatim copies. **Grade: strong** (Project Gutenberg n.d.).
- LibriVox recordings are public domain in the USA "but not necessarily in other countries". **Grade: moderate** (LibriVox n.d.).
- Material "produced exclusively by the Voice of America" is public domain. AP, AFP and Reuters content on VOA sites is not. **Grade: moderate** (VOA n.d.).

Takeaway: legally clean authentic Spanish audio at B1 speed is scarce. Pre-1931 literature is archaic for learners. The main input library will be agent-written and locally voiced. That makes the QA pipeline below the main quality risk, more than licensing. This matches the input plan in [[02-sla-evidence#Ambitious ideas|SLA ideas]].

### Hosting on GitHub Pages

- A published Pages site may be no larger than 1 GB. Source repositories have a recommended 1 GB limit, bandwidth has a soft limit of 100 GB per month, and Pages is not meant to run an online business or commercial SaaS. **Grade: moderate** (GitHub n.d.).

At 32 kbit/s mono Opus, one hour of audio is about 14.4 MB, so 900 MB holds roughly 60 hours of audio before images, models and code. Model files for on-device AI ([[13-architecture-ai#Design rules|architecture rules]]) compete for the same budget.

### AI-drafted content and model licences

- The Llama 3.1 licence requires distributors to "prominently display 'Built with Llama'". It also requires any model trained or fine-tuned on Llama outputs to begin its name with "Llama". **Grade: strong** (Meta 2024). (verifier: partly; the naming clause applies only when that model "is distributed or made available", and "Built with Llama" applies to distributing Llama Materials or a product or service that contains them.) Qwen2.5-7B-Instruct is Apache 2.0 and lists Spanish among 29+ languages. **Grade: moderate** (Qwen Team 2024).
- Larger models memorize more, and memorization grows log-linearly with training-data duplication and prompt context length. A model asked for a known text can reproduce it. **Grade: moderate** (Carlini et al. 2022).
- The US Copyright Office published Part 2 of its AI report (copyrightability of outputs) on 29 January 2025. Its conclusions are listed under "Not verified". **Grade: moderate** (date only) (US Copyright Office 2025).

### Known failure modes of LLM Spanish

- Conde et al. sampled 100 random words from a Spanish dictionary of about 84,000 entries and tested 12 open chat models. The best model gave a correct meaning for 66% of the words, and most gave correct meanings for under 50%. In sentence use, the best model reached 25% and most were below 10%. Random dictionary words are mostly rare, so this overstates errors on core vocabulary. It still shows that a model's gloss is not evidence. **Grade: moderate** (one study, one expert rater) (Conde et al. 2024).
- ChatGPT used fewer distinct words and lower lexical richness than humans in answer and paraphrase tasks. The authors call the results preliminary. **Grade: weak** (Reviriego et al. 2024). In English news, six LLMs showed narrower vocabulary, less varied sentence lengths, more auxiliaries and pronouns, and amplified sexist bias compared with human text (verifier: corrected; the abstract says the bias was magnified in all models "but one", so five of six). **Grade: moderate** (English only) (Muñoz-Ortiz et al. 2024).
- Prompting alone to hit a CEFR level showed a large gap between GPT-4 and open 7B models. Fine-tuning plus RL alignment closed the gap. **Grade: moderate** (Malik et al. 2024). (verifier: the study used English stories only; the authors list other languages as future work.) Level control needs measurement, not trust (see [[15-assessment-progress#Design rules|assessment rules]]).
- No peer-reviewed taxonomy of LLM errors specific to Latin American Spanish was found. The catalogue in "Spanish-specific notes" comes from Spanish norms and the project's variety rules. **Grade: weak** (expert opinion).

### Automated checking tools

- The LanguageTool core is LGPL 2.1 or later. It runs as a local HTTP server, reachable only from the local machine unless started with `--public`, and exposes `/v2/check`. **Grade: moderate** (LanguageTool n.d.a; LanguageTool n.d.c).
- Spanish in LanguageTool 6.6 (2025-03-27) has 1,644 XML rules and 23 Java rules, spell checking, 5 confusion pairs, and only one listed variant, "voseo". The 6.8 snapshot rule list showed 1,681 Spanish rules. **Grade: moderate** (LanguageTool 2025; LanguageTool 2026). There is no es-MX variant, so Peninsular-vs-Mexican choices are not flagged by default.
- Spanish n-gram data (`ngrams-es-20150915.zip`, about 1.7 GB) enables confusion-pair detection by comparing context likelihoods. **Grade: moderate** (LanguageTool n.d.b).

### Reviewer passes, model and human

- Without external feedback, LLMs "struggle to self-correct their responses", and performance sometimes drops after self-correction. **Grade: moderate** (Huang et al. 2024). (verifier: shown on reasoning tasks, not on language or translation checking.)
- LLM evaluators recognize their own outputs at non-trivial accuracy. Self-recognition correlates linearly with self-preference. **Grade: moderate** (Panickssery et al. 2024).
- Strong LLM judges reached over 80% agreement with humans, the same as human-human agreement, but showed position, verbosity and self-enhancement biases. **Grade: moderate** (Zheng et al. 2023).
- GEMBA translation scoring works only with GPT-3.5 and larger models. GEMBA-MQM error-span detection depends on proprietary GPT-4, and its authors advise against using it in academic work to claim improvements for that reason. Both are excluded here as cloud models, and small local models may judge worse. **Grade: moderate** (Kocmi and Federmann 2023a; 2023b).
- Professional translators using MQM error annotation with full document context ranked systems substantially differently from crowd workers, and clearly preferred human translations. Embedding-based metrics could outperform the crowd. **Grade: moderate** (one large study) (Freitag et al. 2021). MQM gives a shared error typology with categories and severities (Lommel et al. 2014).
- Crowd evaluations can be quality-controlled by mixing in deliberately degraded items and repeated items. Raters who fail to score degraded items lower at p < 0.05 are discarded. **Grade: moderate** (Graham et al. 2017).

Takeaway: the reviewer must differ from the author in context, prompt and ideally model family. It must output error spans rather than a verdict. Its catch rate must be measured on seeded errors, and native experts are the final gate.

### Synthesis, the content pipeline

**Grade: weak** (design synthesis from the findings above). The pipeline has eight stages. Only stage 0 touches the network, and only to download files.

0. **Fetch.** Download the dumps named in `sources.lock` (Tatoeba exports, kaikki `es-extract.jsonl` and the English Wiktionary Spanish subset, FrequencyWords `es_50k`, RLA-ES es_MX, LanguageTool and its Spanish n-grams), and verify their SHA-256 hashes.
1. **Extract** (offline). Join the Tatoeba sentences, links, audio, skill levels and reviews. Build lemma, form, gender and IPA tables from kaikki. Load frequency ranks.
2. **Filter.** Apply the licence allowlist, native-owner and review filters, the variety lint and the CEFR band.
3. **Generate.** A local open-weight model drafts dialogues, stories and exercises. Each item stores the model, version, quantization and prompt hash.
4. **Validate**, cheapest first:
   1. Schema and provenance checks.
   2. Punctuation pairing and the variety lint.
   3. Hunspell es_MX plus the kaikki lexicon.
   4. Conjugation match against the kaikki tables.
   5. LanguageTool on localhost.
   6. A reviewer-model pass with MQM spans and a blind back-translation.
   7. Seeded-error calibration.
   8. Native review.
5. **Voice.** Render audio with allowlisted local TTS voices or consented human recordings, and store the voice id per clip.
6. **Attribute.** Generate `credits.json`, the Credits screen, per-item "Source" details and REUSE metadata from the provenance records.
7. **Ship.** Check the size budget, check that nothing points to an external origin, and run `reuse lint`.

## Design rules

Rules marked "project constraint" are mandatory whatever their evidence grade.

1. **CON-01** (moderate) (verifier: downgraded from strong; the legal code requires creator, licence, URI and a modification notice for CC items, but the retrieval date, dump hash and build gate are design choices): Give every shipped content item a provenance record with non-empty `source_id`, `source_url`, `creator`, `license` (SPDX id or `LicenseRef-`), `retrieved` (ISO date), `dump_sha256` and `modified` (yes or no); the build fails on any empty field. Basis: Creative Commons 2013; Creative Commons n.d.a.
2. **CON-02** (strong): Ship content only under CC0-1.0, recorded US public domain, CC-BY-2.0, LicenseRef-CC-BY-2.0-FR, CC-BY-4.0, CC-BY-SA-3.0, CC-BY-SA-4.0, MIT, Apache-2.0, Unlicense or OFL-1.1 (fonts only); fail the build on any NC, ND, empty or all-rights-reserved licence. Basis: Creative Commons n.d.c; Tatoeba n.d.a.
3. **CON-03** (moderate) (verifier: downgraded from strong; ShareAlike requires BY-SA for adaptations of BY-SA material, but no licence requires REUSE metadata or a `reuse lint` gate, and MIT for code is a project choice): License app code MIT and original content CC BY-SA 4.0, give every audio and image file a `.license` sidecar or `REUSE.toml` entry, and fail CI unless `reuse lint` passes. Basis: FSFE n.d.; Creative Commons 2013.
4. **CON-04** (moderate) (verifier: downgraded from strong; the legal code allows linked credit "in any reasonable manner" and requires the title only before 4.0, while the 2-tap reach and the field list come from recommended practice and design): Provide an offline Credits screen, reachable from every screen in at most 2 taps, that lists for each source its title, creator, source URL, licence name with link, and modification note. Basis: Creative Commons 2013; Creative Commons n.d.a.
5. **CON-05** (moderate): Give every CC BY or CC BY-SA sentence, clip and image a "Source" detail one tap away (creator, licence, link), and never put licence text in alt text or only in hidden metadata. Basis: Creative Commons n.d.a.
6. **CON-06** (strong): Set `modified: yes` with a one-line change note on any translated, trimmed, re-voiced or recoloured item, and license it CC BY-SA 4.0 when its source is BY-SA. Basis: Creative Commons 2013; Creative Commons n.d.b.
7. **CON-07** (weak, project constraint): Make zero run-time requests to any origin but the app's own, self-host every image, audio, font, model and data file, and fail the build if shipped HTML, CSS or JS contains an external URL outside an `<a href>` on the Credits screen, or if the published site exceeds 900 MB. Basis: project constraint; GitHub n.d.
8. **CON-08** (weak): Pin every downloaded dump by URL, date and SHA-256 in `sources.lock`, and run all stages after the fetch with networking disabled. Basis: Ylonen 2022; Tatoeba n.d.a.
9. **CON-09** (moderate): Ship a Tatoeba audio clip only if its `License` field is non-empty and on the CON-02 allowlist, and credit its `Username` with a link to its `Attribution URL`. Basis: Tatoeba n.d.a; Tatoeba n.d.b.
10. **CON-10** (weak): Import a Tatoeba Spanish sentence only if its owner lists Spanish at the highest self-reported level, it has zero "not OK" (-1) reviews, and it passes CON-20; send all others to native review or drop them. Basis: Tatoeba n.d.a.
11. **CON-11** (moderate): Store the entry URL, dump date and CC-BY-SA-4.0 licence with any copied Wiktionary or kaikki definition, example or usage note, and use kaikki forms, gender and IPA as cross-check data for every lexical item. Basis: Wiktionary n.d.; Ylonen 2022.
12. **CON-12** (moderate): Never ship or publish Corpus del Español or wordfrequency.info data, and use SUBTLEX-ESP and EsPal only in unshipped sanity checks. Basis: Davies n.d.a; Cuetos et al. 2011.
13. **CON-13** (moderate): Derive shipped frequency ranks from CC BY-SA 4.0 subtitle-based lists (FrequencyWords, wordfreq) with credit; exclude post-2021 web text and all LLM-generated text from frequency and coverage counts; and send to review any core-3,000 lemma outside the FrequencyWords Spanish top 10,000. Basis: Cuetos et al. 2011; Dave n.d.; Speer 2024. (verifier: corrected; wordfreq is not subtitle-based but blends Wikipedia, subtitles, news, books, web, Twitter and Reddit, and its README asks that its data not be converted to CSV-like files. Keep its credit and licence with any shipped ranks, or derive ranks from FrequencyWords alone.)
14. **CON-14** (moderate): Generate every displayed verb form with the app's own rule-based conjugator, block the build when a form differs from the kaikki table for the same lemma, tense and person, and never ship the Jehle database or unchecked ML-predicted forms. Basis: Ylonen 2022; Ghidinelli n.d.; Tolbert n.d.
15. **CON-15** (moderate): Use one self-hosted SVG emoji family per screen (OpenMoji, Twemoji, Noto or Fluent), credit it on the Credits screen, and use no ARASAAC pictograms. Basis: OpenMoji n.d.; Twemoji n.d.; Google n.d.; ARASAAC n.d.
16. **CON-16** (moderate): For each Wikimedia Commons file, copy the creator and licence from its description page at download time, confirm them in a second independent check, and exclude photos showing identifiable people. Basis: Wikimedia Commons n.d.
17. **CON-17** (moderate): Ship TTS audio only from voices whose model card names training data under an allowlisted licence, and exclude MMS-TTS and any voice with undocumented data source or speaker consent (including Piper es_MX "claude" until checked). Basis: Rhasspy n.d.; Meta n.d.
18. **CON-18** (weak): Record a human voice only with a signed release that grants CC BY 4.0 or CC0, records the speaker's region and chosen credit name or anonymity, and forbids voice cloning unless separately consented. Basis: Wikimedia Commons n.d.; Mozilla Foundation 2025.
19. **CON-19** (weak): Use Common Voice clips only on the developer machine (for example to evaluate on-device ASR) until the re-hosting term is clarified, and never link clips to speaker identity. Basis: Mozilla Foundation 2025; Ardila et al. 2020.
20. **CON-20** (weak, project constraint): Fail any default Spanish item containing a vosotros verb form, os, vuestro(s) or vuestra(s), leísmo with a male person (le vi), or a listed Peninsular marker (Vale as a standalone reply, ordenador, móvil, coche, zumo, any form of coger), unless tagged `variant: es-ES` for recognition. Basis: project constraint; Conde et al. 2024. (verifier: coche is not a reliable Peninsular marker. Wiktionary labels it "chiefly Spain, Mexico" and notes that in Mexico it is used along with carro, so a hard fail on coche would reject natural Mexican Spanish. Treat it as a style choice to prefer carro, not a variety error.)
21. **CON-21** (moderate): Run LanguageTool only as a localhost server with the Spanish n-gram data, never the public API, and let an item ship only when every match is fixed or listed with a reason in a reviewed exceptions file. Basis: LanguageTool n.d.a; LanguageTool n.d.b.
22. **CON-22** (weak): Check every Spanish token against the RLA-ES es_MX Hunspell dictionary and the kaikki Spanish form list, and fail unknown tokens unless they are on a reviewed proper-name list. Basis: RLA-ES n.d.; Ylonen 2022.
23. **CON-23** (moderate): Never let the authoring agent approve its own Spanish: run a reviewer pass in a fresh context with a reviewer-only prompt (another model family when available) that returns MQM-style error spans with category and severity, plus a blind back-translation compared against the English gloss. Basis: Huang et al. 2024; Panickssery et al. 2024; Zheng et al. 2023.
24. **CON-24** (weak) (verifier: downgraded from moderate; Graham et al. used degraded items to screen crowd raters with a significance test at p < 0.05 over 10 degraded pairs per 100-item task, not to measure a reviewer's error recall, so the 5%, 5-category and 90% thresholds have no source): Seed at least 5% of every review batch (minimum 10 items) with known errors from at least 5 categories, and accept the batch only if the reviewer, human or model, flags at least 90% of them. Basis: Graham et al. 2017.
25. **CON-25** (moderate): Have a native Latin American Spanish reviewer (Mexican for defaults) check 100% of core-path items and a random 10% (minimum 50) of each generated batch, and reject the batch if over 1% of sampled items carry a major or critical MQM error. Basis: Freitag et al. 2021; Lommel et al. 2014.
26. **CON-26** (moderate): Block release for any major or critical error (changed meaning, grammar error, missing or wrong accent, missing ¿ or ¡, wrong variety default), and fix or log with an owner every minor naturalness error before release. Basis: Lommel et al. 2014; Freitag et al. 2021.
27. **CON-27** (weak): In each generated batch, flag every 4-word sequence that appears in over 2% of items (excluding allowlisted set phrases), and every lemma outside the item's CEFR band. Basis: Reviriego et al. 2024; Muñoz-Ortiz et al. 2024; Malik et al. 2024.
28. **CON-28** (moderate): Draft only with local open-weight models whose licence sets no output conditions (for example Apache-2.0), show "Built with Llama" on Credits if a Llama model is used, and record model, version, quantization and prompt hash per item. Basis: Meta 2024; Qwen Team 2024.
29. **CON-29** (weak): Never prompt for song lyrics, published stories, textbook dialogues or other named copyrighted works, and flag any generated passage that shares a 12-word sequence with any held source corpus. Basis: Carlini et al. 2022.
30. **CON-30** (moderate): Ship a public domain text only with a recorded US basis (published before 1931 as of 2026, or an equivalent record), and strip all Project Gutenberg references from any edited text. Basis: Jenkins and Boyle 2026; Project Gutenberg n.d.

## Spanish-specific notes

### Error catalogue for agent-written Spanish

This catalogue is expert-derived (graded weak above). Each row should exist as a seeded-error type (CON-24) and, where possible, as a validator check.

| Error type | Faulty output | Correct default | Check |
|---|---|---|---|
| Vosotros leakage | ¿Vosotros queréis venir? | ¿Ustedes quieren venir? | Variety lint (CON-20) |
| Peninsular lexis and tense | Me he dejado el móvil en el coche. | Dejé el celular en el carro. | Variety lint plus reviewer (verifier: móvil and the perfect tense are the Peninsular markers here; coche is also everyday Mexican usage) |
| Peninsular filler | Vale, nos vemos mañana. | Está bien, nos vemos mañana. | Variety lint |
| Leísmo | A Juan le vi ayer. | A Juan lo vi ayer. | Pattern rule |
| Coger for take | Cogí el autobús. | Tomé el autobús. | Variety lint (verifier: correct; for a city bus in Mexican scenes, camión is the everyday word, as SYL-20 in 07-spanish-syllabus says) |
| Missing opening mark | Si tienes tiempo, vienes? | Si tienes tiempo, ¿vienes? | Regex pairing |
| Diacritic pairs | No se que hacer. Si, claro. | No sé qué hacer. Sí, claro. | LanguageTool plus reviewer |
| Tú and usted drift | ¿Cómo está usted? ¿De dónde eres? | ¿Cómo está usted? ¿De dónde es? | Per-speaker register tag |
| English capitals | El Lunes 3 de Enero hablo Español. | El lunes 3 de enero hablo español. | Regex |
| Calque | Eso no hace sentido. | Eso no tiene sentido. | Calque list (VOC-21) |
| False friend | Estoy embarazada (for "I'm embarrassed") | Me da vergüenza. | Blind back-translation |
| Possessive with body parts | Me lavo mis manos. | Me lavo las manos. | Pattern rule |
| Subject pronoun overuse | Yo me llamo Ana. Yo soy de Puebla. | Me llamo Ana. Soy de Puebla. | Pronoun density |
| Gender exceptions | la problema, el mano | el problema, la mano | kaikki gender |
| Number format | 1.250,50 pesos | $1,250.50 | Regex |

Notes on the rows:

- Mexico uses a decimal point and comma thousands separators ($1,250.50), the reverse of Spain (1.250,50 €). Times follow the 12-hour clock in everyday use (a las 3:30 p. m.).
- Mexican speech prefers the simple preterite for completed recent events (Hoy comí tarde), where Spain often uses the perfect (Hoy he comido tarde). Treat a heavy perfect tense in a Mexican dialogue as a variety smell, not an outright error.
- Write solo and the demonstratives (este, ese, aquel) without an accent, following the 2010 Ortografía.
- Feminine nouns starting with a stressed a take el in the singular but stay feminine: el agua fría, las aguas frías.
- Register must be set per speaker pair. Peers use tú. Strangers, older people and service encounters often use usted. Ustedes is the only plural "you" in default content.

### Tool fit for the target variety

- LanguageTool's Spanish module lists only a voseo variant. It will not flag Peninsular vocabulary in a Mexican default, so CON-20 needs the project's own marker list. Build it from Wiktionary regional labels via kaikki, then confirm each entry by hand, because dictionary tags can disagree with usage. [[07-spanish-syllabus#Conflicts and open questions|Syllabus conflicts]] notes that DAMER omits Mexico for manejar and boleto.
- The RLA-ES es_MX dictionary covers Mexican spellings and forms. It catches typos and accents that make a non-word (cancion for canción). It cannot catch a wrong choice between two real words (esta for está, tu for tú). Those need LanguageTool, the n-gram confusion rule or the reviewer.
- The spaCy Spanish models are trained on Spanish news (AnCora). Their lemmas and tags are least reliable on colloquial Mexican dialogue. Cross-check every lemma against kaikki before it enters coverage counts ([[05-vocabulary-chunks#Spanish-specific notes|vocabulary notes]]).
- Tatoeba Spanish mixes varieties. Expect many sentences with vosotros, vale or ordenador. The variety lint plus the native-owner filter will remove a large share. The surviving share is an open question below.
- Reference dictionaries such as the DLE, the Diccionario de americanismos and the Diccionario del español de México are for human lookup only. No open licence for them was found, and they must not be scraped.

### Example of a passing item

Printed Spanish dialogue normally opens each turn with a long dash (raya). The project bans that character, so app dialogue uses speaker labels instead:

- Ana: ¿Me pasas la sal, por favor?
- Luis: Claro, aquí tienes.

For CON-01 the item stores `source_id: gen-0412`, `license: CC-BY-SA-4.0`, `creator: learn-spanish authors` and `modified: no`. It also stores the drafting model and prompt hash (CON-28), the LanguageTool result (zero matches), the reviewer spans (none), and the native reviewer's id and date. The validator should also reject any raya or en dash in Spanish content.

## Ambitious ideas

1. **Provenance card for every item.** A tap on any sentence, clip or picture shows where it came from, its licence, and which gates it passed (LanguageTool, reviewer model, native reviewer with date). Learners see why they can trust a sentence, and errors are traceable to a stage. Evidence: CC attribution practice favours visible, linked credit over hidden metadata (Creative Commons n.d.a). Professional MQM review ranks quality differently from crowd rating, so the native gate is worth showing (Freitag et al. 2021).
2. **Open content release.** Publish the app's full Spanish content (sentences, glosses, dialogues, audio scripts and provenance) as a CC BY-SA 4.0 dataset in the repository. Other learners and tools can reuse it, and the ShareAlike chain from Wiktionary and OpenMoji is honoured by design. Evidence: BY material may be incorporated into BY-SA works, and ShareAlike requires compatible licensing of adaptations (Creative Commons 2013; Creative Commons n.d.b).
3. **Seeded-error benchmark for Spanish reviewers.** Keep a local test set of a few hundred correct Mexican Spanish items, each paired with seeded variants from the error catalogue. Run every candidate reviewer model (and new human reviewers) against it and publish catch rate per error type. Reviewers are chosen by measured recall, not reputation. Evidence: degraded-item quality control (Graham et al. 2017); LLM judges have biases that need measuring (Zheng et al. 2023).
4. **Triangulated conjugation engine.** Three independent sources vote on every verb form: the app's own rule engine, kaikki tables, and verbecc templates (build-time only). Any disagreement goes to the native reviewer, and confirmed fixes are contributed back to Wiktionary. Evidence: intrinsic self-checking is unreliable without external signals (Huang et al. 2024). ML conjugators predict rather than know (Tolbert n.d.).
5. **Offline reviewer mode.** A hidden route in the static app loads a review bundle (JSON). The native reviewer reads each item, hears its audio, marks MQM spans with severity, and exports a JSON file to send back. No backend and no account are needed, and reviewers see items exactly as learners do. Evidence: professional MQM annotation with full document context gave different and more defensible rankings than crowd rating (Freitag et al. 2021; Lommel et al. 2014).
6. **Variety lint learned from labelled data.** Build the Peninsular marker list from Wiktionary regional labels and from Tatoeba sentences whose owners report a Spain or Mexico location. Every hit is hand-confirmed before it enters the list. The lint grows as reviewers flag new leaks. Evidence: open models misuse many Spanish words (Conde et al. 2024), and dictionaries can disagree with usage (see [[07-spanish-syllabus#Conflicts and open questions|syllabus conflicts]]).
7. **Give back audio.** Release consented native recordings made for the HVPT bank to Lingua Libre or Commons under CC BY 4.0 or CC BY-SA 4.0, with speaker region metadata. The app gains a citable, reusable multi-talker bank, and the open ecosystem gains Mexican Spanish audio. Evidence: Lingua Libre's CC BY-SA 4.0 model (Wikipedia n.d.). Common Voice shows the scale crowd recording can reach (Ardila et al. 2020).

## Conflicts and open questions

- **Common Voice CC0 versus usage terms.** The datasheet says CC0 but forbids re-hosting the dataset and identifying speakers. It is unclear whether serving a few hundred clips inside an app counts as re-hosting. Until Mozilla clarifies, use clips only on the developer machine (CON-19).
- **Facts versus expression in Wiktionary data.** Inflection tables and genders are arguably facts, while definitions are expression. CC BY-SA 4.0 also licenses sui generis database rights. Licensing all original content CC BY-SA 4.0 (CON-03) removes the need to decide the boundary item by item.
- **Llama output terms.** The Llama 3.1 attribution clause targets distribution of Llama materials or products containing them. Whether shipping only text drafted by a Llama model triggers it is unclear. Preferring Apache-2.0 models (CON-28) avoids the question.
- **Copyright in AI-drafted text.** If AI-drafted text without enough human authorship is not protected in the US, the CC BY-SA licence on it may have little force. This does not affect the app's obligations toward third-party licences. It only weakens the ShareAlike reach of the app's own release.
- **Reviewer independence.** Local open models share much training data, so a "different family" reviewer may share the author's blind spots. Seeded-error recall (CON-24) measures this, but only for error types someone thought to seed.
- **Native review capacity.** 100% native review of core content plus 10% sampling (CON-25) may cost more than a solo project can pay. Options are a paid freelance reviewer, an exchange with a Mexican university Spanish programme, or volunteers. Volunteers need seeded-error calibration because crowd raters disagree with experts (Freitag et al. 2021).
- **Tatoeba yield.** It is unknown how many of the 447,391 Spanish sentences survive the native-owner, review and variety filters. It needs a local count before the sentence bank is planned around Tatoeba.
- **Children's open libraries.** CC-licensed children's story platforms could give A1 text, but their tone may not suit adults, and their Spanish licences and variety were not checked.
- **PCIC and CEFR text.** The PCIC is "Reservados todos los derechos", so store level codes and write new examples ([[07-spanish-syllabus#Conflicts and open questions|syllabus conflicts]]). CEFR reproduction terms remain unverified.
- **Size budget versus content ambition.** About 60 hours of compressed audio fit under the 1 GB Pages cap, before on-device models. A larger audio library needs on-device TTS for long-tail items ([[12-browser-speech-audio#Design rules|audio rules]]) or a second static origin, which must still be self-owned.

## Not verified

- A data licence statement on kaikki.org or in the wiktextract README. None was found, and CC BY-SA 4.0 is inferred from Wiktionary. (verifier: resolved for kaikki.org, whose front page states CC-BY-SA and GFDL "same licenses as Wiktionary"; the wiktextract README still states only the MIT code licence.)
- Redistribution terms for SUBTLEX-ESP and EsPal. No licence was found, and no download page was confirmed.
- Common Voice Spanish size. A search excerpt of the Mozilla Data Collective listing for Scripted Speech 25.0 reported 2,275.15 hours from 26,896 speakers, but the page did not render. The share of Mexican-accent clips was also not checked.
- The exact wording of the current ARASAAC pictogram terms page. Licence details come from the ARASAAC Aula Abierta terms and secondary sources.
- The meaning of Tatoeba skill levels (the downloads page does not define the scale; "highest level" is assumed to mean native).
- Any CC-licensed Spanish learner podcast. None could be confirmed because the search budget ran out during this session.
- Spanish availability and licences on StoryWeaver, African Storybook, Let's Read and similar children's libraries.
- Licences of Spanish Spoken Wikipedia recordings on Commons, and Lingua Libre's current Spanish recording count and service status.
- The conclusions of the US Copyright Office Part 2 report (only its January 2025 date was confirmed).
- Council of Europe reproduction terms for CEFR Companion Volume text.
- Whether open-weight LLMs default to Peninsular Spanish. No study was found, though the risk is plausible given Peninsular-heavy web and subtitle data.
- Precision and recall of LanguageTool's Spanish rules, and its false-positive rate on Mexican usage.
- The training data and speaker consent behind Piper's es_MX "claude" voice, and the accent of Kokoro's Spanish voices.
- The FreeLing licence, and the UD Spanish AnCora licence (its README says both CC BY 4.0 and an inherited GNU licence).
- The current wording of Mexico's LFDA art. 29 after the 2013 amendments.
- Whether kaikki records Wiktionary regional labels such as "Mexico" as structured tags or only as raw text.
- The licences of xCOMET and CometKiwi checkpoints, which would decide whether they can serve as local gloss-alignment checkers.

## Sources

1. Ardila, R., Branson, M., Davis, K., et al. (2020). Common Voice: A Massively-Multilingual Speech Corpus. Proceedings of LREC 2020, 4218-4222. https://aclanthology.org/2020.lrec-1.520
2. ARASAAC (n.d.). Terms of Use (Aula Abierta de ARASAAC). Government of Aragón. https://aulaabierta.arasaac.org/en/terms-of-use
3. Ars-Linguistica (n.d.). mlconjug3 (README, MIT licence). https://github.com/Ars-Linguistica/mlconjug3
4. Carlini, N., Ippolito, D., Jagielski, M., Lee, K., Tramer, F., and Zhang, C. (2022). Quantifying Memorization Across Neural Language Models. arXiv:2202.07646. https://arxiv.org/abs/2202.07646
5. Conde, J., González, M., Melero, N., Ferrando, R., Martínez, G., Merino-Gómez, E., Hernández, J. A., and Reviriego, P. (2024). Open Conversational LLMs do not know most Spanish words. Procesamiento del Lenguaje Natural, 73, 95-108. https://arxiv.org/abs/2403.15491
6. Creative Commons (2013). Attribution-ShareAlike 4.0 International, legal code. https://creativecommons.org/licenses/by-sa/4.0/legalcode.en
7. Creative Commons (2023). Wikipedia moves to CC 4.0 licenses. https://creativecommons.org/2023/06/29/wikipedia-moves-to-cc-4-0-licenses/
8. Creative Commons (n.d.a). Recommended practices for attribution. https://wiki.creativecommons.org/wiki/Recommended_practices_for_attribution
9. Creative Commons (n.d.b). Frequently Asked Questions. https://creativecommons.org/faq/
10. Creative Commons (n.d.c). Compatible Licenses. https://creativecommons.org/share-your-work/licensing-considerations/compatible-licenses/
11. Cuetos, F., González-Nosti, M., Barbón, A., and Brysbaert, M. (2011). SUBTLEX-ESP: Spanish word frequencies based on film subtitles. Psicológica, 32(2), 133-143. https://www.uv.es/revispsi/articulos2.11/1CUETOS.pdf
12. Dave, H. (n.d.). FrequencyWords: Repository for Frequency Word List Generator and processed files. https://github.com/hermitdave/FrequencyWords
13. Davies, M. (n.d.a). Spanish word frequency data: licence and ordering. wordfrequency.info. https://www.wordfrequency.info/spanish.asp
14. Davies, M. (n.d.b). Corpus del Español: usage limits. https://www.corpusdelespanol.org/limits.asp
15. Explosion (n.d.). es_core_news_sm 3.8.0 release notes (licence, training data, accuracy). https://github.com/explosion/spacy-models/releases/tag/es_core_news_sm-3.8.0
16. Freitag, M., Foster, G., Grangier, D., Ratnakar, V., Tan, Q., and Macherey, W. (2021). Experts, Errors, and Context: A Large-Scale Study of Human Evaluation for Machine Translation. Transactions of the ACL, 9. https://doi.org/10.1162/tacl_a_00437
17. FSFE (n.d.). REUSE Specification, version 3.3. https://reuse.software/spec-3.3/
18. Ghidinelli, B. (n.d.). fred-jehle-spanish-verbs (original work by Fred Jehle; CC BY-NC-SA 3.0). https://github.com/ghidinelli/fred-jehle-spanish-verbs
19. GitHub (n.d.). GitHub Pages limits. https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
20. Google (n.d.). Noto Emoji (README, licences). https://github.com/googlefonts/noto-emoji
21. Graham, Y., Baldwin, T., Moffat, A., and Zobel, J. (2017). Can machine translation systems be evaluated by the crowd alone? Natural Language Engineering, 23(1), 3-30. https://doi.org/10.1017/S1351324915000339
22. Hexgrad (n.d.). Kokoro-82M model card and VOICES.md. https://huggingface.co/hexgrad/Kokoro-82M
23. Huang, J., Chen, X., Mishra, S., Zheng, H. S., Yu, A. W., Song, X., and Zhou, D. (2024). Large Language Models Cannot Self-Correct Reasoning Yet. ICLR 2024. https://arxiv.org/abs/2310.01798
24. Jenkins, J., and Boyle, J. (2026). Public Domain Day 2026. Duke Center for the Study of the Public Domain. https://web.law.duke.edu/cspd/publicdomainday/2026/
25. kaikki.org (n.d.). Raw data downloads (wiktextract extracts, including es-extract.jsonl). https://kaikki.org/dictionary/rawdata.html
26. Kocmi, T., and Federmann, C. (2023a). Large Language Models Are State-of-the-Art Evaluators of Translation Quality. EAMT 2023. https://arxiv.org/abs/2302.14520
27. Kocmi, T., and Federmann, C. (2023b). GEMBA-MQM: Detecting Translation Quality Error Spans with GPT-4. WMT 2023. https://arxiv.org/abs/2310.13988
28. LanguageTool (n.d.a). HTTP Server documentation. https://dev.languagetool.org/http-server
29. LanguageTool (n.d.b). Finding errors using n-gram data. https://dev.languagetool.org/finding-errors-using-n-gram-data
30. LanguageTool (n.d.c). languagetool repository (LGPL 2.1 or later). https://github.com/languagetool-org/languagetool
31. LanguageTool (2025). Supported languages table (LanguageTool 6.6, 2025-03-27). https://dev.languagetool.org/languages
32. LanguageTool (2026). Spanish rule list (LanguageTool 6.8-SNAPSHOT). https://community.languagetool.org/rule/list?lang=es
33. LFDA (1996, as amended). Ley Federal del Derecho de Autor (Mexico), article 29. WIPO Lex. https://www.wipo.int/wipolex/en/legislation/details/3094 (verifier: this record is titled "Decree on Amendments to the Federal Law on Copyright (published in the Official Journal of the Federation on July 23, 2013)"; its text shows the 2003 amendment to art. 29)
34. LibriVox (n.d.). Public domain. https://librivox.org/pages/public-domain/
35. Lison, P., and Tiedemann, J. (2016). OpenSubtitles2016: Extracting Large Parallel Corpora from Movie and TV Subtitles. Proceedings of LREC 2016, 923-929. https://aclanthology.org/L16-1147/
36. Lommel, A., Uszkoreit, H., and Burchardt, A. (2014). Multidimensional Quality Metrics (MQM): A Framework for Declaring and Describing Translation Quality Metrics. Tradumàtica, 12. https://doi.org/10.5565/rev/tradumatica.77
37. Malik, A., Mayhew, S., Piech, C., and Bicknell, K. (2024). From Tarzan to Tolkien: Controlling the Language Proficiency Level of LLMs for Content Generation. Findings of ACL 2024. https://arxiv.org/abs/2406.03030
38. Meta (2024). Llama 3.1 Community License Agreement. https://github.com/meta-llama/llama-models/blob/main/models/llama3_1/LICENSE
39. Meta (n.d.). facebook/mms-tts-spa model card. https://huggingface.co/facebook/mms-tts-spa
40. Microsoft (n.d.). Fluent UI Emoji (MIT licence). https://github.com/microsoft/fluentui-emoji
41. Mozilla Foundation (2025). Common Voice Scripted Speech 23.0, Spanish, datasheet. Mozilla Data Collective. https://mozilladatacollective.com/datasets/cmflnuzw51ddgmwjkxpm9z1lw (verifier: URL dead; the MDC API returns "Dataset no longer available" for this id. Current CC0-1.0 subset: Common Voice Scripted Speech 26.0, Mexican Spanish (Female), https://mozilladatacollective.com/datasets/cmr3zunmk00flnt07p7ai9p43)
42. Muñoz-Ortiz, A., Gómez-Rodríguez, C., and Vilares, D. (2024). Contrasting Linguistic Patterns in Human and LLM-Generated News Text. Artificial Intelligence Review, 57, 265. https://arxiv.org/abs/2308.09067
43. OpenMoji (n.d.). FAQ (licence and attribution). https://openmoji.org/faq/
44. Panickssery, A., Bowman, S. R., and Feng, S. (2024). LLM Evaluators Recognize and Favor Their Own Generations. arXiv:2404.13076. https://arxiv.org/abs/2404.13076
45. Project Gutenberg (n.d.). The Project Gutenberg License. https://www.gutenberg.org/policy/license.html
46. Qwen Team (2024). Qwen2.5-7B-Instruct model card. https://huggingface.co/Qwen/Qwen2.5-7B-Instruct
47. Reviriego, P., Conde, J., Merino-Gómez, E., Martínez, G., and Hernández, J. A. (2024). Playing with words: Comparing the vocabulary and lexical diversity of ChatGPT and humans. Machine Learning with Applications, 18, 100602. https://arxiv.org/abs/2308.07462
48. Rhasspy (n.d.). Piper voices, es_MX model cards ("ald" medium and "claude" high). https://huggingface.co/rhasspy/piper-voices/blob/main/es/es_MX/ald/medium/MODEL_CARD
49. RLA-ES (n.d.). Recursos Lingüísticos Abiertos del Español (Hunspell dictionaries, licence). https://github.com/sbosio/rla-es
50. SPDX (n.d.). SPDX License List. https://spdx.org/licenses/
51. Speer, R. (2024). Why wordfreq will not be updated (SUNSET.md). https://github.com/rspeer/wordfreq/blob/master/SUNSET.md
52. Tatoeba (n.d.a). Downloads. https://tatoeba.org/en/downloads
53. Tatoeba (n.d.b). Terms of use. https://tatoeba.org/en/terms_of_use
54. Tatoeba (n.d.c). Sentences by language (statistics, retrieved 2026-12-12). https://tatoeba.org/en/stats/sentences_by_language
55. Tolbert, B. (n.d.). verbecc (README, LGPL-3.0). https://github.com/bretttolbert/verbecc
56. Twemoji (n.d.). jdecked/twemoji (README, licences). https://github.com/jdecked/twemoji
57. US Copyright Office (2025). Copyright and Artificial Intelligence, Part 2: Copyrightability. https://www.copyright.gov/ai/
58. VOA (n.d.). Terms of use and copyright statement. https://www.voanews.com/p/5338.html
59. Wikimedia Commons (n.d.). Commons: Reusing content outside Wikimedia. https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia
60. Wikipedia (n.d.). Lingua Libre. https://en.wikipedia.org/wiki/Lingua_Libre
61. Wiktionary (n.d.). Wiktionary: Copyrights. https://en.wiktionary.org/wiki/Wiktionary:Copyrights
62. Ylonen, T. (2022). Wiktextract: Wiktionary as Machine-Readable Structured Data. Proceedings of LREC 2022, 1317-1325. https://aclanthology.org/2022.lrec-1.140/
63. Ylonen, T. (n.d.). wiktextract repository (README, MIT licence for code). https://github.com/tatuylonen/wiktextract
64. Zheng, L., Chiang, W.-L., Sheng, Y., et al. (2023). Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena. NeurIPS 2023 Datasets and Benchmarks. https://arxiv.org/abs/2306.05685
65. Wikimedia Foundation (2023). Terms of Use ("These Terms of Use went into effect on June 7, 2023"). https://foundation.wikimedia.org/wiki/Policy:Terms_of_Use (verifier: added to support the 7 June 2023 date)
