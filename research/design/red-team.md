# Red team: where this plan fails a real learner

This review attacks the app vision, the curriculum from zero to B1 and the 15 research notes behind them. It asks one question: where does this plan fail an adult English speaker who wants to hold real conversations in Latin American Spanish? The hard constraint stays fixed throughout. Nothing uses a hosted API at build time or run time, and every model is served from the app's own origin. Cloud services appear only where a fix has to say why it does not use them.

Conventions:

- Release labels: **Before v1** (a decision, recording or measurement needed before code), **v1**, **v2**, **v3**, **Drop**.
- A number marked *estimate* is computed in this review from figures in the notes plus stated assumptions. It is not a research value, and each one names the local check that should replace it.
- Rules are cited by ID with a link to the note that defines them. Grades are the post-verification grades.
- "The vision" means the app vision document, and "the curriculum" means the curriculum document. D1 to D31 are the vision's Decision register rows.

## Ranked failure modes at a glance

| Rank | Failure mode | Severity | Root cause in the plan | First fix | Release |
|---|---|---|---|---|---|
| 1 | Scope that will never ship | Critical | Two incompatible design documents. 418 rules treated as gates. A v1 with 16 game mechanics, human talker banks and per-mechanic playtests | Merge the documents, triage the rules, cut v1 to a vertical slice | Before v1 |
| 2 | Motivation cliffs | Critical | A card load that outgrows a 15-minute day. A content cliff at the end of v1. A 4 to 8 year horizon at the default dose | Simulate the card load locally and put the card plan on a diet | Before v1 |
| 3 | Too little real speaking | Critical | Nothing checks speech in v1. The scripted partner is the main speaking channel. "Conversational B1" asks for 50 minutes of human conversation | Make human conversation a weekly strand, and measure speech in v1 without a recognizer | v1 |
| 4 | Listening at natural speed | High | Read-style TTS from two synthetic voices. Captions on by default. Most input happens outside the app with no support | Record a human core and an unscripted corpus, and turn captions off for scored listening | Before v1 |
| 5 | The A2 plateau | High | An overloaded M5, peak review load, unsupported outside input, and free speaking pushed to v2 and v3 | Rebuild M5, then ship an A2 plateau kit | v2 |
| 6 | A false sense of progress | High | "You know 96%" counts words recalled once. FSRS all but guarantees the delayed-probe score. Scripted tasks tick can-dos | Rename and recompute the meters, and probe with unseen material | v1 |
| 7 | Content quality from AI-written Spanish | High | Small local drafting and reviewing models, constraint-heavy prompts, native review as the only real gate, and minor naturalness errors allowed to ship | Human writers for the episodes. Naturalness counts as a major error in model dialogue. Measure review throughput | Before v1 |
| 8 | Data loss and a shared origin | High | Safari's 7-day deletion, manual backups, recordings left out of the default backup, and storage shared across the owner's github.io sites | A dedicated origin, a backup at every session end in a Safari tab, and recovery placement | v1 |
| 9 | Browser support gaps | Medium to high | Unknown recognition speed on phones, no WebGPU on many phones, no local Spanish voice on many devices, and service worker tests that run only in Chromium | Benchmark three reference devices before scoping v2 | Before v2 |

## Ranked failure modes

### 1. Scope that will never ship

**What the learner gets.** Either nothing, or a v1 that stops partway through A1 and never grows. The plan is a research synthesis turned into a product spec, and nothing in it has been cut.

**Why the plan produces it.**

- **The two design documents describe different apps.** The vision runs *La Señal*, a radio drama in Guadalajara with 7 cast members, about 45 units and a prologue of 4 chapters. Its doña Lupe uses tú with the learner. The curriculum runs *El cuaderno de Lupe*, a recipe mystery in Puebla with 6 cast members, 80 units and 6 L0 units. Its doña Lupe uses usted. The vision's v1 slice (M0 in 4 units, M1 in 5 units, up to 400 lemmas) cannot be built from the curriculum, which needs 16 units for the same 400 lemmas. Every author, validator and voice recording depends on which document wins, and neither says.
- **Everything is a gate.** The notes hold 418 design rules: 21 strong, 250 moderate and 147 weak. Only 4 of the strong rules make a claim about learning: [[01-memory-science#Design rules|MEM-08]], [[01-memory-science#Design rules|MEM-14]], [[11-story-games-edutainment#Design rules|GAM-02]] and [[08-methods-teardown#Design rules|MTH-01]]. The other 17 are spelling norms, variety policy, engineering and licensing. Yet the vision cites almost every rule as satisfied and turns dozens into build validators. The tooling would be finished long before any learner sees a lesson.
- **v1 alone is a year of solo work, or more.** It lists 18 engine items. It needs a content studio (LanguageTool, Hunspell, kaikki, Kokoro, Whisper round-trip QA, CTC alignment, REUSE and an offline reviewer mode) and 16 game mechanics. It needs HVPT banks with at least 4 human talkers per contrast ([[03-listening-pronunciation#Design rules|LIS-03]]). It needs 3 audited voices per core item ([[03-listening-pronunciation#Design rules|LIS-25]], [[12-browser-speech-audio#Design rules|SPE-24]]), when only 2 licence-clean Latin American synthetic voices exist. Add CI on three engines at two sizes and 100% native review ([[14-content-licensing-qa#Design rules|CON-25]]).
- **Release gates a solo project cannot meet.** [[11-story-games-edutainment#Design rules|GAM-17]] wants a delayed-recall playtest with 10 adults for every new game type, and v1 has 16 types. [[11-story-games-edutainment#Design rules|GAM-25]] wants 5 adult raters for every episode. With 10 people, a playtest cannot show that a game is "not worse" than a drill. It can only miss a large harm. That makes it ceremony with a calendar cost.
- **Native review volume (estimate).** Assume 80 units at 300 to 600 Spanish lines each. That covers lexical entries, examples, two episodes of 400 tokens or more, dialogue nodes at three support levels, structured-input sets, unit and place-out tests, prep sheets, and the explanations [[09-app-teardown#Design rules|APP-12]] requires for every expected answer and common wrong answer. The total is 24,000 to 48,000 lines. At 100 to 200 reviewed lines per hour with audio, 100% review takes 120 to 480 reviewer hours, before voice audits and playtests. Replace this with the measured rate from one real unit.
- **Decisions point at a file that does not exist.** Seven "yes" rows in the vision's Decision register and eight items in the curriculum's closing list are parked in `research/00-synthesis.md`, which has not been written.
- **Hosting will bloat.** About 550 MB of audio with content-hashed names will be regenerated many times. Committed to git, each regeneration adds to history, even though the published site stays under the 1 GB cap ([[13-architecture-ai#Summary|architecture summary]]).

**Fixes.**

- **Before v1.** Merge the documents into one unit map and one story.
  - Take the curriculum's 80-unit map. Its per-unit lemma counts reproduce [[07-spanish-syllabus#Design rules|SYL-19]] and allow one grammar concept per lesson ([[01-memory-science#Design rules|MEM-21]]). Forty-five units would need about 65 new lemmas each.
  - Take the curriculum's story, because all 80 hooks already exist. Bring over the radio premise's strongest devices (retelling on air for 4/3/2, regional callers phoning in) through the local radio show the curriculum already uses in L3-U11.
  - Keep doña Lupe on usted, and have her offer tú as a later story beat. That turns a register shift into a scene.
- **Before v1.** Sort the 418 rules into three bins, and publish the bins in 00-synthesis.
  - CI gates: rules that are cheap, mechanical and costly when broken. That means [[07-spanish-syllabus#Design rules|SYL-06]], [[07-spanish-syllabus#Design rules|SYL-07]], [[07-spanish-syllabus#Design rules|SYL-08]], [[12-browser-speech-audio#Design rules|SPE-19]], [[12-browser-speech-audio#Design rules|SPE-20]], [[14-content-licensing-qa#Design rules|CON-02]], [[13-architecture-ai#Design rules|ARC-06]], [[13-architecture-ai#Design rules|ARC-18]] and [[13-architecture-ai#Design rules|ARC-25]].
  - Reviewer checklist: most moderate pedagogy rules.
  - Deferred or dropped: most weak rules.
- **Before v1.** Write 00-synthesis before any code. A decision register that points at a missing file has decided nothing.
- **v1.** Cut v1 to a vertical slice.
  - Content: L0 (6 units) plus L1-U01 to L1-U05, one episode per unit.
  - Mechanics, 6 of them: prediction beat, episode questions, ¿Quién lo hizo?, information-gap quest, goal role-play, and the minimal-pair arcade for one contrast.
  - Also in: dictado, scripted dialogues, record-and-compare, the FSRS engine, the answer checker and backup.
  - Everything else waits for evidence from real learners.
- **v1.** Replace the per-mechanic [[11-story-games-edutainment#Design rules|GAM-17]] playtests with one pilot of 15 to 30 learners on the slice, comparing delayed recall of game-taught and drill-taught item sets within each learner. Replace per-episode [[11-story-games-edutainment#Design rules|GAM-25]] ratings with ratings of the first 3 episodes and a 10% sample after that.
- **v1.** Keep binary audio out of the main branch history. Deploy Pages from a build artifact or a dedicated deploy branch.
- **Drop.** Take these off the roadmap until the slice shows that learners stay: the 25 original songs, the on-device language model, phone-level verdicts, the camera beam, the dialect passport and the SIELE-shaped checkpoint. The evidence table below gives the reason for each.

### 2. Motivation cliffs

**What the learner experiences.**

- In week 1, about half of every M0 session goes to minimal pairs and spelling.
- In months 2 to 4, reviews swell, new material slows to a trickle and the story stops moving.
- After a holiday, an overdue pile is waiting and no new episode unlocks.
- At the end of v1, the path simply runs out.
- Through all of it, the honest number on screen reads 4.4 to 7.7 years at the default 15 minutes a day.

**Why the plan produces it.**

- **The card plan does not fit the day (estimate).**
  - Assumptions: FSRS-6 default parameters and every answer graded Good. Hand-calculated intervals then run about 2, 12, 50 and 175 days. Replay this in ts-fsrs to confirm.
  - With lapses at 0.90 retention, one card costs about 4 to 6 reviews in its first year. A learner who adds n new cards a day carries about 3n to 5n reviews a day during that year.
  - Allow 10 seconds per review. That is generous for typed Spanish on a phone with the full correction screen of [[01-memory-science#Design rules|MEM-08]].
  - Item counts: each lexical item has 2 or 3 card directions ([[01-memory-science#Design rules|MEM-25]]), plus verb pattern cards, error cards ([[09-app-teardown#Design rules|APP-21]]) and personal-kit cards. The curriculum's A1 inventory is about 750 lemmas and 260 chunks.

| Review budget in a 15-minute day | Reviews a day | New cards a day | New items a day | Time to the A1 inventory |
|---|---|---|---|---|
| D5 in the vision: about a quarter (about 225 s) | about 22 | 4 to 6 | 1.5 to 3 | 11 to 22 months |
| [[01-memory-science#Design rules\|MEM-22]] in the curriculum: up to 70% (630 s) | about 63 | 12 to 17 | 4 to 8 | 4 to 8 months, leaving 4.5 minutes a day for teaching, input and output |

The curriculum puts A1 at 62 to 88 in-app hours, which is 8 to 12 months at 15 minutes a day. D5 cannot deliver that pace. MEM-22 can, but only by spending most of every session on cards. That breaks [[02-sla-evidence#Design rules|SLA-01]] and the vision's own session template. At 15 minutes a day, no setting satisfies the hour plan, the strand balance and the card plan together. D3 makes it worse: grading accent slips Hard raises FSRS difficulty, which shortens intervals.

- **The content cliff.** v1 ends at M1. In curriculum terms, L0 plus M1 is 37 to 53 in-app hours: 5 to 7 months at 15 minutes a day, or 2 to 3 months at 45. v1 also has no level gate, so no level claim can ever be reached in it. The most engaged learners run out first.
- **The horizon.** At the default dose, B1 is 4.4 to 7.7 years away by the vision's own table. Attrition is the dominant outcome of self-study software ([[09-app-teardown#Findings|app findings]]).
- **False beginners.** v1 placement is only the M0 check plus place-out tests unit by unit. An adult with school Spanish either tests out one unit at a time or sits through the sound-first M0.
- **Weak reminders.** The only reminder is a downloaded calendar file. Calendar reminders are untested ([[10-motivation-habits#Conflicts and open questions|motivation conflicts]]). The verifier's reading of Stawarz et al. says reminders support repetition but hinder habit formation ([[10-motivation-habits#Not verified|motivation not verified]]). If-then plans written from a document had g = 0.277, smaller than plans made with a person ([[10-motivation-habits#Design rules|MOT-10]]).
- **The comeback trap.** [[01-memory-science#Design rules|MEM-13]] caps daily reviews at the normal load, and D5 blocks new items while the 7-day forecast is high. After three weeks away, the forecast stays high for weeks: the learner comes back to reviews and no story. [[10-motivation-habits#Design rules|MOT-08]] makes the first 3 trials easy. That does nothing for the second week back.
- **Flat voices.** The story is supposed to be the reason to return ([[11-story-games-edutainment#Design rules|GAM-09]], [[10-motivation-habits#Design rules|MOT-25]]). Its cast is voiced by 2 synthetic voices and blends of them, and Kokoro's own card says non-English support "may be absent or thin" ([[12-browser-speech-audio#Findings|audio findings]]). The vision names the risk and offers only the [[11-story-games-edutainment#Design rules|GAM-25]] enjoyment gate, which detects flat drama but does not fix it.

**Fixes.**

- **Before v1.** Replay the planned card load in ts-fsrs on the developer machine. Use synthetic learners at 15, 30 and 45 minutes a day, with the real card directions, pattern cards, error cards and kit cards, and with seconds per review measured on the first prototype. Freeze the [[07-spanish-syllabus#Design rules|SYL-19]] targets, the review budget and the hour plan only once the simulation agrees with all three.
- **v1.** Put the card plan on a diet.
  - Receptive-only items get one card, audio to meaning. Drop text to meaning, because Spanish spelling maps closely to sound ([[07-spanish-syllabus#Summary|syllabus summary]]).
  - Form-recall cards only for the productive core ([[05-vocabulary-chunks#Design rules|VOC-07]]).
  - Run receptive-only cards at 0.85 desired retention, inside the 0.80 to 0.95 range of [[01-memory-science#Design rules|MEM-03]].
  - Bury siblings for the rest of the day.
- **v1.** Give both documents one review budget. This review picks 40% of planned daily minutes, pending the simulation. Measure the language-focused share over all time, including logged outside input (see Contradictions).
- **v1.** After a gap of 7 days or more, unlock episodes and library input whatever the review forecast says. Input does not need the card cap. Let the learner retire overdue receptive-only cards in one tap, with their history kept.
- **v1.** Give false beginners a fast track.
  - Chain the L0 place-out tests into one sitting of about 10 minutes.
  - Pre-test each HVPT contrast on its held-out set ([[03-listening-pronunciation#Design rules|LIS-05]]) and skip contrasts already at 90%.
- **v1.** Ship at least 3 months of content at the default dose. Announce a v2 date range only once the next 3 months of content exist in draft.
- **v1.** Show what each level buys in real life next to the hour range. The curriculum's "Milestones that end each level" section already has the text, and it gives a 4 to 8 year horizon some stops along the way.
- **v1.** Move hands-free audio walks into the slice, one per unit ([[08-methods-teardown#Design rules|MTH-25]]). They need only pre-rendered audio and the 5-second anticipation pause ([[08-methods-teardown#Design rules|MTH-01]]), with no recognition. They are the cheapest way for commuting adults to add time. The vision holds them back until v2.
- **Before v1.** Budget human voice actors for the 6 main characters, to be used if the first 3 episodes fail the enjoyment check.

### 3. Too little real speaking

**What the learner experiences.**

- In v1, the learner says a line aloud, then taps or types it. Nothing checks what was said.
- The partner always says the same authored lines in a clean voice, with answer options on screen.
- By B1, the app has asked for 5 human conversations of 10 minutes each.
- The learner arrives at a real conversation having spent years composing answers, not talking.

**Why the plan produces it.**

- **v1 has no recognizer.** Spoken turns, chunk speed-runs, 4/3/2, circumlocution, engineered breakdowns, elicited imitation and the fluency mirror all arrive in v2 or later. "Speaking from lesson 1" ([[04-speaking-fluency#Design rules|SPK-01]], [[02-sla-evidence#Design rules|SLA-16]]) is speech on the honor system.
- **Can-dos have no honest path in v1.** [[15-assessment-progress#Design rules|ASM-12]] needs a free spoken response before a can-do is ticked. v1 has no recognizer, and no scorer is validated until the pilot ([[15-assessment-progress#Design rules|ASM-18]], D22). So either the primary home-screen display ([[10-motivation-habits#Design rules|MOT-18]]) stays empty in v1, or can-dos get ticked on typed answers. The vision does not say which.
- **Own-speech time (estimate).** The standard session gives 3 to 4 minutes to output. After listening to the partner, reading options and typing, the learner speaks for perhaps 1 minute of it. The curriculum's 252 to 348 in-app hours make 1,000 to 1,400 standard sessions. That is 17 to 23 hours of the learner's own speech over 2 to 4 years, mostly scripted or repeated lines.
- **Human conversation is a token.** [[15-assessment-progress#Design rules|ASM-26]] asks for 50 minutes in total, and prep packs come every 5 units ([[04-speaking-fluency#Design rules|SPK-22]]). The interaction evidence comes from human partners ([[02-sla-evidence#Conflicts and open questions|SLA conflicts]]). Chatbot studies are short and prone to novelty effects, and none shows transfer to talking with people ([[04-speaking-fluency#Conflicts and open questions|speaking conflicts]]). The plan gives most speaking time to the channel with the weakest evidence, and the least to the one with the strongest.
- **The partner is predictable.** Authored lines, a clear TTS voice and on-screen options make turns guessable. Typed and push-to-talk turns train composing a reply, not taking turns under time pressure.
- **The v3 language model reaches few learners.** It needs WebGPU with `shader-f16` and 8 tokens per second ([[13-architecture-ai#Design rules|ARC-20]]), and the only decode figures come from an M3 Max ([[13-architecture-ai#Not verified|architecture not verified]]). In a phone-first app, most learners never see it. Its lines are spoken by a local `speechSynthesis` voice, which many devices lack, so even where it runs it may be text only.
- **v2 uses the wrong tool for scripted turns.** Free transcription with Whisper is pointed at a dialogue node whose expected intents are already known. Whisper base has 9.9% word error rate on native read speech (FLEURS) and an unknown rate on learner speech ([[12-browser-speech-audio#Findings|audio findings]]). In a Duolingo study, the Versant test returned no score for 28% of French test-takers, probably because its recognizer could not process their pronunciation ([[09-app-teardown#Findings|app findings]]). The vision folds two jobs into one recognizer: understanding which intent the learner meant, and probing intelligibility.

**Fixes.**

- **v1.** Make human conversation a strand with a real dose.
  - Generate a prep sheet for every unit from its metadata ([[15-assessment-progress#Design rules|ASM-24]]), not one pack every 5 units.
  - Keep the first human exchange at L0-U06, as the curriculum plans.
  - Recommend one human conversation a week from A1.2.
  - Raise the conversational B1 milestone to a new design anchor, for example 20 logged conversations and 10 hours over at least 8 weeks. Keep the self-reported labels ([[15-assessment-progress#Design rules|ASM-25]]).
- **v1.** Measure speech without a recognizer. Recording length, speech-onset latency from a simple energy threshold, and voiced seconds per session are all computable locally with no model. Set and show a floor of spoken seconds per standard session.
- **v1.** Give the fluency strand oral work without recognition. In timed chunk responses, the learner speaks within a window, latency is measured from speech onset, and the learner then checks the answer against the model. Label the result "self-checked". This replaces the recognition-only fast rounds that otherwise fill the fluency strand ([[02-sla-evidence#Design rules|SLA-03]]).
- **v1.** Make can-do states honest. Use three visible states: "passed in the app, typed", "spoken, self-checked", and "used with a person (self-reported)". A spoken-interaction can-do never shows as achieved on typed evidence alone.
- **v1.** Build paraphrase banks at build time. Each partner line gets 3 to 5 variants, drafted locally, reviewed by a native speaker, voiced, and picked at random at run time. Candidate service lines for native review: *¿Qué le damos, joven?*, *¿Con todo?*, *¿Para aquí o para llevar?*. This brings real variety without a runtime model.
- **v2.** Split recognition into two jobs.
  - Intent recognition for scripted turns may constrain decoding to the node's expected intents. It does not judge pronunciation, so [[12-browser-speech-audio#Design rules|SPE-11]] does not apply.
  - The intelligibility probe stays unbiased.
  - Run a bake-off on the pilot's learner recordings: Whisper tiny and base, Moonshine Spanish Tiny Streaming (34 M parameters, MIT, files self-hosted), and a grammar-constrained recognizer such as vosk-browser, whose last npm release dates from 2022 ([[12-browser-speech-audio#Findings|audio findings]], [[12-browser-speech-audio#Not verified|audio not verified]]).
- **v2.** Add voice-only timed turns as a challenge mode, once recognition passes the pilot, to train turn-taking speed. Multimodal stays the default ([[04-speaking-fluency#Design rules|SPK-21]]).
- **Drop.** Take the language model partner off the roadmap until a local evaluation shows that a 0.5B to 1.5B model passes the [[13-architecture-ai#Design rules|ARC-21]] validator on most turns of real scenario prompts. Spend that effort on scripted breadth.

### 4. Listening at natural speed

**What the learner experiences.** They pass every listening item. Then at a taquería, or on a call with their partner's family, they catch almost nothing. The app's "natural speed" was a clean synthetic voice reading written text.

**Why the plan produces it.**

- **The core audio is read-style TTS.** Kokoro was trained on Castilian `es` phonemes and is fed `es-419`. Its round-trip score of 0% word error rate measures how intelligible it is to a machine, not its accent ([[12-browser-speech-audio#Findings|audio findings]]).
- **A defect hits the first lesson.** espeak-ng `es-419` writes word-internal *ll* as a geminate [jj], in words such as *calle*, *ella*, *allí* and *pollo* (verifier note on [[12-browser-speech-audio#Design rules|SPE-12]]). The θ and ʎ check of [[12-browser-speech-audio#Design rules|SPE-19]] cannot catch it. The vision leaves it to the 30-sentence voice audit, which samples each voice, not the thousands of clips.
- **No evidence links TTS listening to human speech.** The learner-perception studies of TTS could not be retrieved ([[12-browser-speech-audio#Not verified|audio not verified]]), and the HVPT evidence uses natural recordings ([[03-listening-pronunciation#Conflicts and open questions|listening conflicts]]).
- **Nobody measures "natural speed".** Kokoro's syllable rate has never been compared with Mexican conversational speech, and the Spanish syllable rates in the notes are unconfirmed ([[04-speaking-fluency#Not verified|speaking not verified]]). The label "1.0x" means TTS default speed, nothing more.
- **The unscripted 30% has no real source.** [[03-listening-pronunciation#Design rules|LIS-22]] asks for 30% unscripted or semi-scripted listening from A2. D30 lets semi-scripted TTS with written hesitations count if a native reviewer judges it natural, which it rarely will. Season 2 promises overlapping talk, which a single-voice TTS cannot produce.
- **The learner reads instead of listening.** Captions are on by default ([[03-listening-pronunciation#Design rules|LIS-23]], downgraded), and transcripts are a tap away at A1 and A2 ([[01-memory-science#Design rules|MEM-19]]). Neither document says that scored listening runs with captions off.
- **Most input happens outside the app.** In-app input is 80 to 120 hours, and outside input is 185 to 350 hours (curriculum). The app offers no gate, gloss or tool for outside media, and [[14-content-licensing-qa#Design rules|CON-07]] forbids even a link.
- **The intonation models are synthetic.** The pitch mirror's models come from TTS, and Mexican intonation contours are unconfirmed ([[03-listening-pronunciation#Not verified|listening not verified]]). Learners would imitate synthetic melody.

**Fixes.**

- **Before v1.** Record a human core from 6 to 8 consenting native speakers from Mexico (both sexes, at least 2 age groups), under [[14-content-licensing-qa#Design rules|CON-18]] releases. One recording package covers the 3 voices per core item, the HVPT talkers and held-out talkers, the checkpoint voices, the pitch models, and the cast if TTS fails. In short: humans for the core, TTS for the tail.
- **Before v1.** Record an unscripted corpus: pairs of speakers doing each unit's task from role cards, 10 to 20 minutes per unit, transcribed locally with Whisper and corrected by hand. This is the only honest source for [[03-listening-pronunciation#Design rules|LIS-22]].
- **v1.** Rewrite [jj] to [ʝ] in every `es-419` phoneme string before synthesis, and add a build check that fails if a geminate glide remains.
- **v1.** Measure the syllable rate of every clip at build time (syllables from the text, duration from the file) and compare it with the human recordings. Label speed by measured rate. If TTS runs slower than the human sample, add faster renders for B1 practice and label them as untested.
- **v1.** Turn captions off and hide transcripts in every item that feeds the listening level ([[09-app-teardown#Design rules|APP-04]], [[15-assessment-progress#Design rules|ASM-19]]). Captions stay on in practice.
- **v1.** Use the crowd-sourced Latin American read-speech sets on OpenSLR (Argentina, Chile, Colombia, Peru, Puerto Rico and Venezuela, CC BY-SA 4.0, with no Mexican set). They add talker variety to recognition-only items and supply extra HVPT tokens cut out by forced alignment ([[12-browser-speech-audio#Not verified|audio not verified]]).
- **v2.** Let the learner import outside media text locally: they load their own subtitle or transcript file, and the app computes coverage against their state, glosses on tap and offers sentence mining ([[08-methods-teardown#Design rules|MTH-21]]). Nothing is fetched. This brings most of the input strand under the coverage logic.
- **Before v1.** Record a 00-synthesis decision on plain outbound links on the outside-input page, with no embeds, fetches or prefetch. A link the learner chooses to follow is not an API call. The conservative alternative is the current plain-text list.

### 5. The A2 plateau

**What the learner experiences.** Around M5 everything arrives at once. Tenses collide, clitics stack, three new regional accents appear, new lemmas jump to 40 per unit, and reviews peak. Native media is still too hard. Free conversation needs recognition (v2) or a model the learner cannot run (v3). They stall, then stop.

**Why the plan produces it.**

- **M5 is overloaded.** Ten units carry the imperfect, the preterite and imperfect contrast, the present perfect, *le* and *les*, *se lo*, *doler*, non-prototypical pasts and three regional recognition modules. New lemmas rise from 30 to 40 per unit. The motivation note names exactly these bottlenecks ([[10-motivation-habits#Spanish-specific notes|motivation notes]]).
- **Review load peaks** as receptive vocabulary passes 1,000 (see the estimate in failure mode 2).
- **The plateau answer is not in its source.** The vision answers the plateau with a learner-chosen project ([[10-motivation-habits#Design rules|MOT-29]]), citing Richards. The verifier corrected that finding. Richards proposes noticing, stretched output, vocabulary, collocations and conversational routines, and links heavy early "authentic communication" to fossilization ([[10-motivation-habits#Findings|motivation findings]]).
- **Coverage stays short even at the end.** The B1 exit of 3,000 lemmas covers about 94% of oral tokens ([[05-vocabulary-chunks#Findings|vocabulary findings]]), below the 95% listening threshold. A2 learners are further below it, and the A2 plan for outside input (animated series, a telenovela) gets no support.
- **Regional variety lands at the worst moment.** Recognizing Rioplatense voseo is added just as the learner struggles with Mexican clitics.

**Fixes.**

- **Before v1 (curriculum).** Rebuild M5.
  - Move the three regional modules to B1. The B1 share of [[03-listening-pronunciation#Design rules|LIS-26]] is still met.
  - Move clitic clusters (*se lo*) into B1.1.
  - Hold new lemmas at 30 per unit through M5.
  - Side taken: LIS-26 sets a B1 target, and [[07-spanish-syllabus#Design rules|SYL-22]] is the only rule asking for M5. Both are moderate, and the plateau evidence tips the balance.
- **v2.** Build a plateau kit on what Richards actually proposes:
  - stretched-output retellings that demand one upgrade per round, using the change round of [[04-speaking-fluency#Design rules|SPK-04]];
  - collocation work ([[05-vocabulary-chunks#Design rules|VOC-21]] and the collocation judge);
  - conversational routines as chunk sets;
  - noticing through the output-then-model cycle ([[02-sla-evidence#Design rules|SLA-15]]).
- **v2.** Ship the outside-media import (failure mode 4) and a graded ramp of human unscripted audio at A2.
- **v2.** From A2, make one human conversation a week the default plan, each with a prep sheet.

### 6. A false sense of progress

**What the learner experiences.** The meters say they know 96% of an episode, delayed recall sits at 88%, and the can-do list fills up. Then a real conversation goes badly, and the app's numbers stop meaning anything to them.

**Why the plan produces it, and what to change.**

- **The coverage badge counts words met once.** "You know 96% of the words here" (vision library, curriculum coverage targets) is computed from the "met" set, meaning words recalled once (D14). The badge breaks the vision's second principle.
  - **v1.** Relabel it "You've met 96% of the words here".
  - **v1.** Gate and display coverage weighted by retrievability: the sum of each token's current FSRS retrievability divided by the token count.
- **The delayed probe is circular.** [[15-assessment-progress#Design rules|ASM-30]] samples 10 of a unit's items 21 to 35 days later. Those same items are on FSRS cards that keep recall near 0.90 by design. The 80% delayed-recall target is all but guaranteed, and it measures the scheduler, not learning.
  - **v1.** Probe with unseen sentences that use the unit's items, at natural speed, in a new voice, with captions off. Or exclude items reviewed in the previous 14 days.
- **Scripted tasks tick can-dos.** "Unseen content" in an authored state machine still comes from the same templates, in a clear voice, with options on screen. The real taquería sounds nothing like it.
  - **v1.** Use the three can-do states from failure mode 3, and show the gold stamp for real use as a separate track.
  - **v1.** Word any level claim from app-only evidence as "in the app", for example "A2 in the app".
- **"Known" never tests natural-speed audio.** A word counts as known after text-card recalls (D14). It may never have been recognized in connected speech at natural speed. [[03-listening-pronunciation#Design rules|LIS-21]] requires a pass at 1.0x only for audio items.
  - **v1.** For the listening profile, a lemma counts as known only after a correct audio-to-meaning recall inside a sentence at measured natural rate.
- **Spoken grammar accuracy cannot be measured.** [[06-grammar-acquisition#Design rules|GRM-24]] wants accuracy shown three ways, including speech, but D23 forbids the recognizer from judging grammar.
  - **v1.** Show "spoken: not measured" until a validated path exists. Never present typed accuracy as spoken.
- **Timed typing measures thumbs.** It is the fallback for [[06-grammar-acquisition#Design rules|GRM-23]], and on a phone it measures typing speed as much as grammar.
  - **v2.** Allow timed typing on desktop only. On phones, use untimed typing plus a spoken self-check.
- **Self-reported minutes can starve in-app input.** Logged outside minutes satisfy the strand engine ([[02-sla-evidence#Design rules|SLA-23]]). A learner who logs an hour of television with English subtitles fills the input strand, and the planner then cuts in-app input.
  - **v1.** Show outside minutes as their own strand. They never push in-app meaning-focused input below a floor.
- **A scheduler metric sits among learner metrics.** "Scheduler calibration" is listed as a learner metric, but it measures the scheduler.
  - **v1.** Move it to the app metrics.
- **Avoidance looks like progress.** Error categories retire when the rate per opportunity falls ([[15-assessment-progress#Design rules|ASM-22]]). In free tasks, learners avoid hard forms, so opportunities vanish and the rate falls with them.
  - **v2.** Count opportunities only in obligatory contexts, and report avoidance as its own line.

### 7. Content quality from AI-written Spanish

**What the learner experiences.** Stilted, almost-right Spanish. Odd collocations, a Peninsular word here and there, scenes where nobody would say that line. The learner copies it faithfully.

**Why the plan produces it.**

- **The drafting model will be small or slow.** Drafting runs on the developer machine, with 8 CPU cores and no GPU. The licensing note lists how LLM Spanish fails: wrong meanings for less common words and low lexical diversity (both from studies), plus Peninsular leakage, calques and tú and usted drift (expert opinion) ([[14-content-licensing-qa#Summary|licensing summary]]). No study measured small open models in A1 to B1 Spanish ([[13-architecture-ai#Not verified|architecture not verified]]).
- **The automated reviewers share its blind spots.**
  - A reviewer model from another local family may share the author's blind spots ([[14-content-licensing-qa#Conflicts and open questions|licensing conflicts]]).
  - LanguageTool's precision and recall on Mexican usage are unknown ([[14-content-licensing-qa#Not verified|licensing not verified]]).
  - Hunspell checks spelling only.
  - So the native reviewer is the only gate for meaning, naturalness, register and variety. [[14-content-licensing-qa#Design rules|CON-25]] makes that one person the bottleneck for everything.
- **Unnatural lines can ship by design.** [[14-content-licensing-qa#Design rules|CON-26]] lets minor naturalness errors ship once they are logged. In model dialogue and episodes, which learners imitate, unnaturalness is the main harm.
- **The constraints themselves make text stilted.** Each text must meet 98% coverage ([[05-vocabulary-chunks#Design rules|VOC-23]]), recycle 15 lemmas ([[11-story-games-edutainment#Design rules|GAM-09]]), fit a tense profile ([[06-grammar-acquisition#Design rules|GRM-14]]), reach chunk recurrence counts ([[05-vocabulary-chunks#Design rules|VOC-05]]) and carry register tags. That stack produces stilted text even from a skilled human writer.
- **The design documents already show the failure pattern.**
  - L3-U14 sets its scene in "an appliance shop", but its chunks are about returning shoes: *Compré estos zapatos ayer y ya se rompió la suela.*
  - *chévere* and *ahorita* meaning "a while ago" appear in both the Caribbean module (L2-U26) and the Colombian module (L2-U27). That is a sign of thin, unchecked regional content.
  - In the vision's chapter 0.1, doña Lupe says *Yo soy Lupe.* The branch section then has her rebuke *¿Lupe? Para ti soy doña Lupe, ¿eh?* The model line teaches the very form the story then punishes.
  - *¿Mande?* is flagged as the key Mexican repair phrase in two notes ([[09-app-teardown#Spanish-specific notes|app notes]], [[10-motivation-habits#Spanish-specific notes|motivation notes]]). It appears in neither design document, not even in L0-U02, the repair unit.
- **Audio QA cannot hear stress errors.** Round-trip QA compares in phoneme space. If it reuses the comparison of [[12-browser-speech-audio#Design rules|SPE-12]], which strips stress marks, a clip that says *papá* with the stress of *papa* passes. Stress is the first intelligibility target, and Whisper also pulls its output toward plausible text.
- **The project's own gates may break the constraint.** The `spanish-reviewer` and `pedagogy-reviewer` gates in the project rules are agent skills. If they run inside a hosted coding agent, they are a hosted LLM at build time, which the hard constraint forbids.
- **Seed Spanish has no provenance.** The Spanish chunk lines in the curriculum were drafted during a design session and carry no [[14-content-licensing-qa#Design rules|CON-28]] provenance record.

**Fixes.**

- **Before v1.** Hire a native Mexican writer for the story episodes and model dialogues. Local AI drafts only drill items and paraphrase variants. The episodes are the input learners imitate, and the story is the vision's eighth principle.
- **Before v1.** Amend [[14-content-licensing-qa#Design rules|CON-26]]: a naturalness error in model dialogue, episodes or partner lines counts as major.
- **Before v1.** Measure before scaling.
  - Draft one unit with the chosen local model.
  - Seed known errors and measure the automated reviewers' recall ([[14-content-licensing-qa#Design rules|CON-24]] is weak, but cheap).
  - Measure native review lines per hour.
  - Turn those three numbers into a review budget for 80 units.
- **Before v1.** Use two Mexican reviewers for core dialogue lines and one for drill items. Ship regional content only after review by a native of that region. Until then, cut it.
- **v1.** Make audio QA stress-aware for `accent_critical` items and stress-contrast items: compare with stress marks kept, or have a human listen to those items.
- **Before v1.** Decide where the `spanish-reviewer` and `pedagogy-reviewer` gates run: on a local model, or as human checklists. Record design-document Spanish with the provenance "design draft" and send it through the same review.
- **v1.** For episodes, prefer 95% coverage with glosses over 98% where it keeps the text natural. Coverage and comprehension rise together roughly linearly, so either threshold is a design choice ([[05-vocabulary-chunks#Conflicts and open questions|vocabulary conflicts]]).
- **v1.** Add *¿Mande?* to L0-U02 as a recognition and production chunk, tagged Mexican.

### 8. Data loss and a shared origin

**What the learner experiences.** They study in a Safari tab, take a week off, and come back to an empty app. Or they clear their browser data. Either way, months of history are gone, along with the first recordings that made the then-and-now comparison worth having.

**Why the plan produces it.**

- **Safari deletes idle data.** Safari deletes script-written storage after 7 days of Safari use without a visit, unless the app runs from the Home Screen. The Home Screen app starts with its own empty storage ([[13-architecture-ai#Summary|architecture summary]]). It is unverified whether `persist()` exempts a Safari tab from the deletion ([[13-architecture-ai#Not verified|architecture not verified]]).
- **The backup reminder comes too late.** [[13-architecture-ai#Design rules|ARC-08]] reminds after 7 days or 100 reviews. A Safari-tab learner who studies for 6 days and then stops never sees the reminder before deletion.
- **Backups are manual.** Most learners will never make one.
- **Recordings stay out of the default backup.** They are included only if the learner ticks a box, so the then-and-now evidence ([[04-speaking-fluency#Design rules|SPK-19]]) is the first thing lost.
- **The origin is shared.** Every project site of one github.io owner shares the origin, its storage, its quota and its eviction ([[13-architecture-ai#Summary|architecture summary]]). Any sibling page can read or delete this app's IndexedDB. The vision answers that "the app stores no secrets", yet it stores voice recordings, if-then plans, *Mi vida* sentences and optional health lines (the personal kit's *Tengo asma.*).
- **Private browsing clears storage** when the session ends.

**Fixes.**

- **Before v1.** Move to a dedicated origin by giving the Pages site its own subdomain. That is static hosting, not an API. It must happen before the first public release ([[13-architecture-ai#Design rules|ARC-02]]), because moving later forces every learner through export and import.
- **v1.** When `persisted()` is false in a Safari tab, offer a one-tap backup at every session end from day 3. Detect private browsing and warn before the first lesson.
- **v1.** Put pinned recordings (the first attempts) in the default backup, and show the size.
- **v1.** Add recovery placement: after a wipe, chained place-out tests rebuild an approximate state in one sitting, so lost data costs a day, not months.
- **v2.** On Chromium desktop, write a rolling backup through the File System Access API to a local file the learner chooses.
- **v1.** Until the origin moves, the privacy page says plainly that other pages on the same origin could read stored data.

### 9. Browser support gaps

**What the learner experiences.** On a mid-range phone, v2's headline feature never switches on, the language model is never offered, and generated sentences play in silence or in a robotic voice. An update breaks on iOS, and nobody notices until a learner writes in.

**Why the plan produces it.**

- **Recognition speed on phones is unknown.** No in-browser latency was measured for Whisper tiny, base or small ([[12-browser-speech-audio#Not verified|audio not verified]]). [[12-browser-speech-audio#Design rules|SPE-09]] turns recognition off when tiny takes over 5 seconds, so on many phones the main v2 feature disappears.
- **WebGPU is patchy.** Firefox support on desktop is partial and absent on Android ([[13-architecture-ai#Not verified|architecture not verified]]). The language model gate ([[13-architecture-ai#Design rules|ARC-20]]) shuts out most phones.
- **Local Spanish voices are often missing.** Which voices desktop Linux and Android expose with `localService` true is unverified ([[12-browser-speech-audio#Not verified|audio not verified]]). Language model turns and *Mi vida* sentences depend on them.
- **Safari codec support is unclear.** Whether Safari's `decodeAudioData` handles Opus in WebM is unverified. If it does not, every clip on iOS goes through the WASM decoder ([[12-browser-speech-audio#Design rules|SPE-26]]).
- **Updates are only tested in Chromium.** Playwright's service worker features work only there (verifier note on [[13-architecture-ai#Design rules|ARC-30]]). The update flow on Safari and Firefox gets only a manual check.
- **Microphone permission may be asked again and again.** Whether iOS Safari re-prompts on later visits is not covered in the notes. Test it on the release iPhone.
- **Bandwidth runs out with success.** At the 100 GB monthly soft limit, about 1,000 learners fetching Whisper base plus a month of audio use it all ([[12-browser-speech-audio#Conflicts and open questions|audio conflicts]]).

**Fixes.**

- **Before v2.** Benchmark three reference devices: a mid-range Android phone about three years old, an older iPhone and a low-end laptop. Test Whisper tiny and base, Moonshine Spanish Tiny Streaming and a grammar-constrained recognizer. Scope v2 by the results, not by the desktop.
- **v1.** Show the build ID in settings. Script a manual update-flow checklist for iOS Safari and desktop Firefox, run every release.
- **v1.** Pre-render audio for every predictable dynamic line, such as personal-kit sentences built from templates with slots. Keep `speechSynthesis` for truly free text only.
- **v2.** Move model sideloading from v3 to v2: load a model from a local file and check its hash. Ship audio packs per unit, and keep models optional.

## Contradictions

### Between the two design documents

| Topic | App vision | Curriculum | Side taken | Why | Release |
|---|---|---|---|---|---|
| Story and setting | *La Señal*, a radio station in Guadalajara | *El cuaderno de Lupe*, a fonda in Puebla | Curriculum, with the radio's on-air and call-in devices brought in | All 80 hooks exist. The vision specifies 9 chapters | Before v1 |
| Doña Lupe's register | She uses tú, and the learner uses usted | Usted | Usted, with tú offered later as a story beat | An older landlady meeting a new adult tenant, and the switch teaches register | Before v1 |
| Unit count and episodes | About 45 units, 4 in M0, 2 episodes per unit | 80 units, 6 in L0, 1 episode per unit | Curriculum | Its per-unit counts reproduce [[07-spanish-syllabus#Design rules\|SYL-19]] and keep [[01-memory-science#Design rules\|MEM-21]] | Before v1 |
| v1 slice | M0 plus M1 in 9 units | M1 alone needs 10 units | Neither: L0 plus L1-U01 to L1-U05 | Fits the curriculum and lands on prep pack 1 | Before v1 |
| Language-focused cap | Up to 40% in M1 and M2, 25% from M3 (D4) | 25% at every level, 20% at B1 | Up to 40% of in-app time at every level. Balance measured over all time, outside input included | The card estimate in failure mode 2. Retrieval and spacing have the strongest evidence ([[01-memory-science#Summary\|memory summary]]), and [[02-sla-evidence#Design rules\|SLA-01]] rests on Nation's guideline | v1 |
| New-item release | Forecast within about a quarter of daily time (D5) | 7-day forecast at most 70% of the daily goal ([[01-memory-science#Design rules\|MEM-22]]) | One budget in both documents, 40% pending the ts-fsrs simulation | D5 cannot meet the hour plan. MEM-22 starves input and output | Before v1 |
| The honest number | 4.4 to 7.7 years at 15 minutes | "3 to 4 years" of in-app hours at 15 minutes | Show both, labelled. In-app time alone does not reach B1 by the curriculum's own accounting | A "3 to 4 years" figure without that caveat misleads | v1 |
| Songs | From v2, by human performers (D25) | 25 original songs in A1 and A2 | Drop from the core path | Adult song effects are short term, and one study found no delayed benefit ([[11-story-games-edutainment#Conflicts and open questions\|story conflicts]]). The cost is high | Drop |
| Pilot export | None until a recorded decision, v2 at the earliest (D27) | "Pilot learners may export an anonymised file by hand" | An opt-in export the learner can inspect, in v1, with no recordings or free text, recorded in 00-synthesis | Every "anchor" threshold, the recognizer gate and [[15-assessment-progress#Design rules\|ASM-27]] need pilot data | Before v1 |
| Coverage badge | "You know 96%" from the met set (D14) | Same badge | "You've met", plus coverage weighted by retrievability | "Know" overclaims (failure mode 6) | v1 |

### Between notes, and between notes and the design documents

| Conflict | Rules involved | Side taken | Why | Release |
|---|---|---|---|---|
| Captions against listening measurement | [[03-listening-pronunciation#Design rules\|LIS-23]], [[01-memory-science#Design rules\|MEM-19]] against [[09-app-teardown#Design rules\|APP-04]], [[15-assessment-progress#Design rules\|ASM-19]] | Captions in practice, none in scored listening | LIS-23 was downgraded: its meta-analysis compared captions with no captions for comprehension, not for measurement | v1 |
| Replay days against replay credit | The vision's replay day, [[09-app-teardown#Design rules\|APP-09]] against [[10-motivation-habits#Design rules\|MOT-07]] | A scheduled replay day counts as an active day | APP-09 is weak and aims at grinding by the learner. The app must not withhold weekly credit for a session it scheduled | v1 |
| When to correct in 4/3/2 | [[04-speaking-fluency#Design rules\|SPK-05]] against Tran and Saito's design | Feedback after round 1, as tested | SPK-05's "only after the final round" goes beyond the tested design. Tran and Saito's version gave the accuracy gains | v2 |
| Backup timing against Safari deletion | [[13-architecture-ai#Design rules\|ARC-08]] against the 7-day rule ([[13-architecture-ai#Summary\|architecture summary]]) | A backup offer at every session end from day 3 when storage is not persisted | A 7-day reminder arrives after the deletion window | v1 |
| No links against most input happening outside | [[14-content-licensing-qa#Design rules\|CON-07]] against [[02-sla-evidence#Design rules\|SLA-23]] and the curriculum's 185 to 350 outside hours | A recorded exception for plain links, or local file import if refused | A link is not an API call, and the outside strand is most of all input | Before v1 |
| Reviewer skills against no hosted LLM | Project rule on `spanish-reviewer` and `pedagogy-reviewer` against the local-only rule | Local model or human checklist | The user's constraint is explicit: everything local | Before v1 |
| Seven meanings of "done" | [[01-memory-science#Design rules\|MEM-01]], [[15-assessment-progress#Design rules\|ASM-07]], [[13-architecture-ai#Design rules\|ARC-15]], [[06-grammar-acquisition#Design rules\|GRM-23]], [[10-motivation-habits#Design rules\|MOT-19]], [[15-assessment-progress#Design rules\|ASM-12]], [[03-listening-pronunciation#Design rules\|LIS-05]] | One glossary, at most 3 visible states per object | Learners see "met", "known", "mastered", "first success", "achieved", "verified" and "retired", each with its own rule | v1 |
| Delayed probes against desired retention | [[15-assessment-progress#Design rules\|ASM-30]] against [[01-memory-science#Design rules\|MEM-03]] | Probes built from unseen material | FSRS holds recall near 0.90, so a probe of the same cards is circular | v1 |
| Gate set against "known" | D14 (met set) against [[05-vocabulary-chunks#Design rules\|VOC-04]] ("known-lemma set") | Coverage weighted by retrievability | It keeps beginners in input, as D14 intends, without counting forgotten words as known | v1 |
| Regional modules at M5 | [[07-spanish-syllabus#Design rules\|SYL-22]] against [[03-listening-pronunciation#Design rules\|LIS-26]] and the plateau load | B1 | LIS-26 sets a B1 share. M5 is the most overloaded stage | Before v1 |
| Time adverbs in tense items | [[06-grammar-acquisition#Design rules\|GRM-04]] against the grammar note's own recognition sets, which use *en 2015*, *ya* and *cuando era niño* (verifier flag) | GRM-04, enforced by the validator | Ellis and Sagarra's cue-blocking effect is the reason the rule exists | v1 |
| Blocking by talker | [[03-listening-pronunciation#Design rules\|LIS-04]] against the 2025 HVPT meta-analysis | Drop the blocking switch and mix talkers | The meta-analysis found no difference. The only support is one pitch-contrast study, and the thresholds come from no source | v1 |
| Optimizer against static hosting | [[01-memory-science#Design rules\|MEM-05]] against no COOP or COEP on Pages | A one-parameter correction: shift desired retention until observed recall matches 0.90 | The optimizer may never run. Default weights were fit to Anki self-graders, not to graded answers ([[01-memory-science#Conflicts and open questions\|memory conflicts]]) | v2 |
| Accent slips: Hard or Good | D3 and [[01-memory-science#Design rules\|MEM-29]] against [[13-architecture-ai#Design rules\|ARC-25]] | Hard only on form-recall cards of `accent_critical` items. Elsewhere Good with a note, and the slip logged in the spelling class of [[07-spanish-syllabus#Design rules\|SYL-26]] | Hard raises FSRS difficulty and review load. MEM-29 is weak. The spelling error is still tracked | v1 |

## Missing topics and evidence

| Missing | Why it matters for practical conversation | What to do | Release |
|---|---|---|---|
| A model of card load against the time budget | No note checked whether the card plan fits 15, 30 or 45 minutes. The estimate in failure mode 2 says it does not | A ts-fsrs simulation on the developer machine | Before v1 |
| Transfer from TTS listening to human speech | The whole audio strategy assumes it. The TTS perception studies were not retrieved ([[12-browser-speech-audio#Not verified\|audio not verified]]) | A research pass, then a pilot that compares TTS-trained and human-trained item sets on human test audio | Before v1 |
| Mexican conversational speech | Reductions (for example *pa'* for *para* and *'tá* for *está*, to confirm with a native reviewer), overlapping turns, fast service talk, and intonation contours, which are unconfirmed ([[03-listening-pronunciation#Not verified\|listening not verified]]) | Analyse the unscripted corpus from failure mode 4. Tag reduced forms as recognition items | v1 |
| Pragmatics beyond tú and usted | Softened refusals, *¿Mande?*, diminutives such as *ahorita* and *cafecito*, small-talk norms, and how not to sound rude. The notes make no claim about pragmatic gains ([[11-story-games-edutainment#Not verified\|story not verified]]) | A research pass on L2 Spanish pragmatics, then a pragmatics strand in the curriculum | v2 |
| Turn-taking speed | Typed turns and push-to-talk never train answering in real time. No note covers conversational timing | A research pass, then voice-only timed turns once recognition passes (failure mode 3) | v2 |
| Messaging | Texts and voice notes are how many learners first use Spanish with people. The curriculum has voice messages (L2-U03, L2-U10) but no informal written chat | One messaging task per A2 unit, with recognition of common abbreviations | v2 |
| The US setting and Central American varieties | The vision's typical learner has Spanish-speaking neighbours and coworkers in the US. Every unit is set in Mexico, and no unit covers a US workplace, school or clinic. The syllabus note records voseo in Guatemala, El Salvador, Honduras, Nicaragua and Costa Rica ([[07-spanish-syllabus#Findings\|syllabus findings]]), and the design documents never mention Central America | Check which varieties US learners meet, then add a US-setting track and a Central American recognition module | v2 |
| A corpus of learner speech | No open corpus of English-accented learner Spanish was identified. Every recognizer gate depends on one | Record one, with consent, in the pilot. Keep it on the developer machine | Before v2 |
| A production cost model | No note estimates hours for authoring, review, voice recording or playtests | Time the first unit end to end and project the total | Before v1 |
| Finding human partners | With no backend, the app cannot match partners. Evidence on tutor and exchange outcomes was not searched ([[15-assessment-progress#Not verified\|assessment not verified]]) | A plain-text guide to finding partners, plus the link decision above | v1 |
| Individual differences | Older adults (hearing, memory), typing on phones as a confound, and dyslexia. Only deaf and hard-of-hearing learners are handled (D20) | Settings for larger targets, longer response windows and audio-first modes. Never time typing on phones | v1 |
| Evaluation without telemetry | The success metrics need pilot data, and D27 blocks every export | A written pilot protocol (consent, sample size, the comparison used) before v1 ships | Before v1 |
| Keeping Spanish after B1 | Nothing plans maintenance once the path ends | A post-B1 maintenance mode: reviews, input and a monthly human conversation | v3 |

## Design claims that rest on weak or downgraded evidence

| Claim in the design documents | Evidence status | Risk | Fix | Release |
|---|---|---|---|---|
| The story is the engine of return and the main input (principle 8) | [[10-motivation-habits#Design rules\|MOT-25]] moderate. Medium-depth story wrappers gave g = -0.03 ([[11-story-games-edutainment#Summary\|story summary]]), and the narrative-advantage effect size was never read | Eighty episodes written before anyone knows whether learners care | Test the first 3 episodes on the pilot by return rate before writing the rest | v1 |
| A weekly ring instead of a streak | [[10-motivation-habits#Design rules\|MOT-06]] weak. No study compares the two, and there is no telemetry to test it | Unknown retention cost | Accept the trade, but run the pilot with a return-rate measure | v1 |
| If-then plans and calendar reminders carry the habit | [[10-motivation-habits#Design rules\|MOT-10]] downgraded (g = 0.277 for plans from a document). Calendar reminders untested | Habit support rests on the weakest delivery channel | Keep it, and add the minimum session and audio walks as habit anchors | v1 |
| The first three sessions end in a usable exchange | [[09-app-teardown#Design rules\|APP-14]] weak | Onboarding is optimized for an untested lever | Keep it, since it costs little. Do not let it displace the fast track for false beginners | v1 |
| The scripted partner as the main speaking channel | [[02-sla-evidence#Design rules\|SLA-12]] and [[11-story-games-edutainment#Design rules\|GAM-14]] downgraded (human partners only). [[04-speaking-fluency#Design rules\|SPK-14]] and [[04-speaking-fluency#Design rules\|SPK-17]] weak. No transfer to humans shown | Practice that does not reach real conversation | Human conversation as a strand (failure mode 3) | v1 |
| HVPT mechanics in v1 | [[03-listening-pronunciation#Design rules\|LIS-02]], [[03-listening-pronunciation#Design rules\|LIS-05]] and [[03-listening-pronunciation#Design rules\|LIS-12]] downgraded. [[03-listening-pronunciation#Design rules\|LIS-04]] weak. The 70% split comes from no source. The cap of about 400 minutes per contrast in [[03-listening-pronunciation#Design rules\|LIS-06]] is where gains levelled off in the meta-analysis, so it is a ceiling, not a dose | Up to about 400 minutes per contrast across 4 or more contrasts, for small transfer to production ([[03-listening-pronunciation#Conflicts and open questions\|listening conflicts]]) | Diagnostic pre-tests, one contrast in v1, no blocking switch | v1 |
| Fluency mirror metrics | [[04-speaking-fluency#Design rules\|SPK-07]] downgraded. Syllable-nucleus detection was validated on Dutch, not on Spanish learner speech | Wrong numbers shown as feedback | Validate on the pilot's recordings against hand counts before showing them | v2 |
| Songs | [[11-story-games-edutainment#Design rules\|GAM-18]] moderate, resting on short-term adult data and child data. Salcedo found no delayed benefit | Expensive content with weak durable payoff | Drop | Drop |
| Branching choices and register consequences | [[11-story-games-edutainment#Design rules\|GAM-12]] weak. Patall et al. found no significant effect of choice on learning (d = 0.10). The pragmatic benefit is untested | Branch authoring cost for motivation alone | One choice per episode, with shared target items | v1 |
| Per-mechanic playtests | [[11-story-games-edutainment#Design rules\|GAM-17]] moderate, but 10 adults cannot show non-inferiority | False assurance, and a delay | One within-learner pilot comparison | v1 |
| Coverage gates at 95% and 98% | [[05-vocabulary-chunks#Design rules\|VOC-04]] moderate. The note itself calls coverage a dial, not a gate. [[05-vocabulary-chunks#Design rules\|VOC-23]] downgraded | Stilted texts, and gates computed from words met once | Coverage weighted by retrievability, treated as a dial with glosses | v1 |
| Explicit cognate patterns | [[05-vocabulary-chunks#Design rules\|VOC-14]] downgraded. No study tested pattern teaching | Eight patterns in A1 crowd out conversation | Keep them as short recognition drills, unscored | v1 |
| Can-do and assessment thresholds | [[10-motivation-habits#Design rules\|MOT-19]], [[15-assessment-progress#Design rules\|ASM-09]], [[15-assessment-progress#Design rules\|ASM-11]] and [[15-assessment-progress#Design rules\|ASM-14]] weak. The [[15-assessment-progress#Design rules\|ASM-26]] numbers are anchors | Thresholds that never get calibrated | The pilot export (see Contradictions) | Before v1 |
| Accuracy band and optimizer threshold | [[09-app-teardown#Design rules\|APP-08]]'s 85 to 92% band appears in no source. [[01-memory-science#Design rules\|MEM-23]] weak. The 1,000 reviews of [[01-memory-science#Design rules\|MEM-05]] are a design choice | A success metric ("within 3 points after 1,000 reviews") that may never be reachable | The one-parameter retention correction | v2 |
| Stress marking at 90% as part of the A1 gate | [[07-spanish-syllabus#Design rules\|SYL-05]] downgraded. Neither the teaching nor the 90% gate was tested | Learners blocked from A1 by an untested reading test | Report it, but do not gate on it | v1 |
| The strongest syllabus rules | [[07-spanish-syllabus#Design rules\|SYL-25]], [[07-spanish-syllabus#Design rules\|SYL-26]] and [[07-spanish-syllabus#Design rules\|SYL-27]] are graded strong for the authority of descriptive sources (PCIC, RAE, CEFR), not for tested learning effects. The 85% pass mark in 3 voices is not in the CEFR | Pass marks treated as research values | Keep them as content requirements. Treat the thresholds as anchors | v1 |
| Mexican default words | [[07-spanish-syllabus#Design rules\|SYL-20]] downgraded: DAMER does not tag *manejar* or *boleto* for Mexico, *billete* is ordinary for money, and *coche* is used in Mexico | Wrong variety flags | A native Mexican reviewer signs off the defaults list | Before v1 |
| Contrast notes with English and mixed contrast sets | [[06-grammar-acquisition#Design rules\|GRM-21]] and [[06-grammar-acquisition#Design rules\|GRM-10]] weak. Pan et al. tested conjugation, not choosing between forms | Every grammar point carries untested overhead | Keep the notes short. Measure the contrast arena in the pilot | v2 |
| The 400 to 700 hour range | Weak. A triangulation of sources that measure different things ([[02-sla-evidence#Conflicts and open questions\|SLA conflicts]]) | Learners read it as a promise | Show it as a range, and add the level-by-level real-life outcomes | v1 |
| Audio round-trip QA | [[12-browser-speech-audio#Design rules\|SPE-25]] weak (a single run) and blind to stress if marks are stripped | Stress errors ship | Stress-aware QA for flagged items (failure mode 7) | v1 |
| The on-device language model | [[13-architecture-ai#Design rules\|ARC-20]] to [[13-architecture-ai#Design rules\|ARC-23]] weak. No evaluation of small models in Spanish | Months of work for a feature most phones cannot run | Drop until a local evaluation passes | Drop |

## What v1 should be instead

**Before v1, in this order.**

1. Merge the two design documents (one story, the 80-unit map, doña Lupe on usted).
2. Write `research/00-synthesis.md` with the rule triage and every "side taken" in this review.
3. Fix the production origin on a dedicated subdomain.
4. Run the ts-fsrs card-load simulation, then set the review budget and the card diet.
5. Record the human core (6 to 8 Mexican speakers) and the unscripted corpus for the slice.
6. Draft, review and voice one unit end to end, timing every step.
7. Write the pilot protocol and decide the opt-in export.
8. Decide where the reviewer gates run.

**v1 is a vertical slice.**

- Content: L0 and L1-U01 to L1-U05, one episode per unit, written by a native writer and voiced by humans and audited TTS.
- Engine: the FSRS engine with the card diet, the answer checker, scripted dialogues with paraphrase banks, and record-and-compare.
- Speech: own-speech measures and timed oral chunk responses without recognition.
- Mechanics: 6 of them, plus dictado and one audio walk per unit.
- Speaking with people: a prep sheet per unit.
- Honesty: three can-do states, retrievability-weighted coverage, captions off in scored listening, and transfer-based delayed probes.
- Safety: a backup offer at every Safari-tab session end, recovery placement, and the opt-in pilot export.
- Pilot: 15 to 30 learners.

**Out of v1, and why.**

- Recognition waits for the device benchmark and the learner-recording pilot.
- The language model and songs are dropped on the evidence above.
- Regional modules wait for B1 and native reviewers.
- The fluency mirror waits for validation on Spanish learner speech.
- QR frames, the camera beam, the glass-box model and pair mode are features without a learner problem behind them yet.
