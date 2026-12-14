# Synthesis: what the research says and what we decided

This note turns 17 verified research notes, 2 design documents and a red-team review into one set of decisions. It wins over every other document in `research/`. Where a note, the curriculum or the app vision says something different, this note says which side was taken and why. The 457 design rules are listed with their tiers in [[rule-index|the rule index]], and every source is in [[sources|the bibliography]].

Inputs:

- Notes 01 to 15 in `research/notes/`, each checked by an adversarial verifier (reports beside them as `.verify.md`).
- Notes 16 (teacher voice) and 17 (explanation density), added after the first build at the user's request, verified the same way.
- [[curriculum-a0-b1|The curriculum]], [[app-vision|the app vision]] and [[red-team|the red-team review]] in `research/design/`.

## The goal in one paragraph

An adult English speaker starts with no Spanish and ends able to hold real, unplanned conversations in Latin American Spanish on familiar topics: about CEFR B1. The app gets them there with the methods that have the best evidence: retrieval practice and spacing for memory, comprehensible input for acquisition, explicit grammar followed by structured practice, real speaking from day one, and a serial story that makes the input worth following. It runs entirely on the learner's device, from a static site, with no account, no tracking and no cloud service. It is honest about time: B1 takes roughly 400 to 700 total hours, and most of that cannot happen inside any app ([[02-sla-evidence#Findings|SLA findings]]).

## Principles ranked by evidence

The rank follows the post-verification grade of the evidence, not how often a principle appears in the notes.

| Rank | Principle | Evidence | Main rules |
|---|---|---|---|
| 1 | Test, do not re-show. Every new item is retrieved on its next encounter, and feedback always gives the right form with audio | Strong: testing effect g = 0.50, larger with feedback ([[01-memory-science#Findings\|memory findings]]) | MEM-08, MEM-14, MTH-01 |
| 2 | Space everything across days, with a model-based scheduler | Strong for spacing, moderate for FSRS as the scheduler | MEM-02, MEM-12, GAM-02 |
| 3 | Focused instruction works: short explicit explanation, then structured input, then production | Strong for instruction overall (g = 1.06), moderate for explicit over implicit ([[02-sla-evidence#Findings\|SLA findings]]) | SLA-04, SLA-05, GRM-03, GRM-07 |
| 4 | Lots of comprehensible input at high coverage, with glosses on tap | Strong that input is necessary, moderate for the coverage thresholds ([[05-vocabulary-chunks#Findings\|vocabulary findings]]) | VOC-04, APP-07, SLA-02 |
| 5 | Speak from lesson 1, with prompts before recasts and a retry after every correction | Moderate ([[04-speaking-fluency#Findings\|speaking findings]]) | SPK-01, SLA-09, SLA-11, SPK-16 |
| 6 | Meaning-focused tasks with a real outcome anchor every unit | Moderate (TBLT effect positive, size unsettled) | SLA-17, SLA-18, SYL-02 |
| 7 | Listening needs bottom-up decoding and many voices, at natural speed | Moderate ([[03-listening-pronunciation#Findings\|listening findings]]) | LIS-17, LIS-21, LIS-25 |
| 8 | Frequency first, in lemmas, with chunks taught as wholes | Moderate | VOC-01, VOC-03, VOC-19 |
| 9 | Motivation from competence and autonomy, never from guilt, streak pressure or rankings | Moderate for the harms, weak for most replacements ([[10-motivation-habits#Findings\|motivation findings]]) | MOT-04, MOT-05, MOT-06, MOT-27 |
| 10 | A serial story as the input, not a wrapper around drills | Moderate for intrinsic integration, weak for narrative wrappers alone ([[11-story-games-edutainment#Findings\|story findings]]) | GAM-01, GAM-05, GAM-09 |
| 11 | Pronunciation for intelligibility, perception before production | Moderate, with several thresholds downgraded | LIS-01, LIS-10, LIS-12, SYL-23 |
| 12 | Progress shown as several honest measures, never one score, never XP as proficiency | Moderate to weak | APP-01, APP-02, ASM-14, MOT-18 |

What the evidence does not support, so the app does not do it: picture-only vocabulary, cramming loops, expanding intervals hard-coded in content, "no grammar" or "no speaking" settings, streak counters that reset, leaderboards, translation as the main exercise, hard time promises ("fluent in 3 months"), and an LLM grading the learner's Spanish ([[08-methods-teardown#Summary|methods summary]], [[09-app-teardown#Summary|app summary]]).

## Decisions

Each decision has an ID so the skill, the curriculum and code comments can point at it.

| ID | Decision | Why | Overrides |
|---|---|---|---|
| S1 | **One course, one story.** The curriculum's 80-unit map and its story *El cuaderno de Lupe* (Fonda Lupita, Puebla) are canonical. The vision's *La Señal* radio drama is retired; its on-air retelling and regional callers come back through the local radio show in L3-U11 | Every unit hook exists, and the per-unit counts reproduce SYL-19 and MEM-21 ([[red-team#Contradictions\|red team]]) | Vision story, unit count, M0 in 4 units |
| S2 | **Doña Lupe speaks usted** with the learner, and offers tú later as a story beat | An older landlady with a new adult tenant; the switch teaches register | Vision's tú |
| S3 | **Rules are triaged, not all treated as gates.** See the next section | 418 rules as gates would stop anything shipping (red team failure mode 1) | Every "validator fails" phrasing in rules outside the gate tier |
| S4 | **v1 is a vertical slice**: L0-U01 to L0-U06 and L1-U01 to L1-U05, one episode per unit, the full engine, 6 story mechanics plus cards, structured input, dictado and record-and-compare | A slice that ships beats a plan that does not ([[red-team#What v1 should be instead\|red team v1]]) | Vision's v1 content list |
| S5 | **Who writes the Spanish.** Content is drafted by the coding agent that runs the `learn-spanish-app` skill and reviewed by separate reviewer agents in a fresh context. No build step and no app feature calls a hosted API. The development agent is the author, the way a human author uses an editor. Confirmed by the user on 2026-12-13 | This is how the skill works; the user's constraint is that the app and its pipeline are local | CON-28 (local drafting model) |
| S6 | **AI review is the final review (decided by the user, 2026-12-13).** Every unit carries `review.native: waived`: the owner accepted the reviewer agents (Spanish with seeded errors, pedagogy, teacher voice) as the final review, and no native review is planned. A native speaker who later checks a unit replaces `waived` with their name and date; an AI review is never recorded as a native signature. The About and Credits screens say the Spanish was written and reviewed with AI and that no native speaker has checked it | No native reviewer is available, and the owner judged the teacher-lens AI review enough. The disclosure stays because the site is public and the writer and the reviewers share blind spots | CON-25, APP-17 (100% native review) |
| S7 | **Audio is generated locally** with Kokoro-82M (Apache-2.0) through kokoro-onnx, phonemized with espeak-ng `es-419` for seseo and yeísmo, as Opus mono 24 kbps WebM with names hashed from the inputs (text, voice recipe, engine version, settings). Base voices `ef_dora` and `em_alex`; the cast gets fixed blend recipes. The audit (SPE-23) and ABX distinctness (SPE-24) are recorded as pending until a listener does them | Only licence-clean, phoneme-controllable Latin American voices found ([[12-browser-speech-audio#Summary\|audio summary]]) | Vision's 3 voices per item in v1 |
| S8 | **Talker variety is a known gap in v1.** HVPT and listening use the synthetic cast only. The app makes no claim of HVPT-level effect until 4 or more human talkers exist (LIS-03) | Human recordings need consenting speakers | LIS-03, LIS-25 in v1 |
| S9 | **Hosting**: `https://idanhom.github.io/learn-spanish/`, Vite `base: '/learn-spanish/'`, hash routes, every storage name prefixed `learn-spanish-` (ARC-01, ARC-02). A dedicated subdomain is declined for now: it needs a custom domain, and the user asked for the GitHub page | The user's stated home for the app | Red team's dedicated origin |
| S10 | **Audio is committed** under `public/audio/`. Because names hash the inputs, unchanged lines never produce new files, so history grows only with changed lines. Pages deploys from Actions like learn-billiard | Simple, reproducible, and the red team's history concern is met by input hashing | Red team's deploy branch |
| S11 | **Stack**: Vite, strict TypeScript, Preact with signals, ts-fsrs pinned exactly, idb, Vitest with fake-indexeddb, Playwright. No vite-plugin-pwa: a small hand-written service worker, as in learn-music, keeps the update flow under our control (ARC-03) | Budget (ARC-29) and the existing sibling apps | Vision's vite-plugin-pwa |
| S12 | **External links are allowed** as plain `<a href>` to outside input (podcasts, videos), opened only on a tap. No fetch, embed or prefetch of another origin ever happens | A link is not an API call, and outside input is most of all input ([[red-team#Contradictions\|red team]]) | CON-07 wording |
| S13 | **Captions**: on by default in practice and story, off in scored listening and checkpoints | LIS-23 was downgraded; scored listening must measure listening | LIS-23 vs APP-04 |
| S14 | **Accent slips** in typed answers are correct with a note, except on form-recall cards of `accent_critical` items, where they grade Hard. Every slip is logged in the spelling class (SYL-26) | Hard raises review load; MEM-29 is weak | MEM-29, D3 |
| S15 | **Three visible states per item**: *met* (seen), *learning* (in the scheduler), *known* (recalled correctly at least 7 days after introduction, ASM-07). Can-dos have *first success* and *achieved* (2 days, unseen content, MOT-19 and ASM-12). No other state words appear in the UI | Seven meanings of "done" confuse learners | MEM-01, ARC-15, GRM-23, LIS-05 wording in UI |
| S16 | **Coverage is a dial, not a wall.** The validator enforces coverage against the set taught before or in the unit (95% listening, 98% unassisted reading), and glosses the rest. The app shows coverage weighted by retrievability and never says "you know 96%" | Coverage computed from words met once overclaims | Vision D14 |
| S17 | **Review budget**: new items are released while the 7-day review forecast stays at or below 40% of the daily goal. The number is provisional until the ts-fsrs load simulation in v1 confirms or moves it | MEM-22's 70% and the vision's 25% disagree; the simulation decides | MEM-22, vision D5 |
| S18 | **Language-focused share** may reach 40% of in-app time; the four-strand balance (SLA-01) is measured over all time including logged outside input | Retrieval and spacing carry the strongest evidence; outside input carries meaning-focused volume | SLA-01 cap of 25% inside the app |
| S19 | **Dropped or deferred**: songs (dropped), the on-device LLM partner (deferred to v3 and only after a local Spanish evaluation), browser speech recognition and the Prompt API (excluded by default), Whisper recognition (v2 after a device benchmark), phone-level scoring (v3) | Weak or no evidence of durable benefit for the cost ([[red-team#Design claims that rest on weak or downgraded evidence\|red team evidence table]]) | Curriculum's 25 songs |
| S20 | **Episodes**: L0 episodes are picture-supported, 80 to 200 tokens; A1 episodes aim at 400 tokens with a floor of 250 in v1 | VOC-23 was downgraded; L0 cannot carry 400 tokens at 90% coverage | VOC-23 floor in L0 |
| S21 | **Images**: one self-hosted SVG emoji family, OpenMoji (CC BY-SA 4.0), for picturable items; credited on the Credits screen | CON-15 | ARASAAC |
| S22 | **Frequency source**: FrequencyWords (OpenSubtitles Spanish, CC BY-SA 4.0), ranks recorded per lemma with credit | CON-13 | Corpus del Español, SUBTLEX in shipped data |
| S23 | **Reviewer gates** (`spanish-reviewer`, `pedagogy-reviewer`) are agent prompts run in a fresh context by the coding agent at authoring time, with seeded errors to check that they catch problems (CON-23, CON-24). LanguageTool and Hunspell (CON-21, CON-22) join when a local install is set up | Matches S5; LanguageTool needs a local Java or Docker service | |
| S24 | **Time claims** appear only as ranges with their basis: 400 to 700 total hours to B1, shown per level as in the curriculum | SLA-22, MTH-26 | |
| S26 | **A teacher voice, carried in words.** Explanations, hints and feedback speak to "you" in a calm, precise voice: the Spanish form is the subject of a correction, near misses say what is right first, no false ease ("simply", "obviously"), no controlling wording, no praise of the person, no humour or social talk inside teaching text, and no animated mascot. Grammar notes are 40 to 120 words in paragraphs of 1 to 3 sentences, show a Spanish example before the rule, introduce at most one new grammar term (from `content/terms.json`) per note before A2, and end with an `essence_en` line that restates the rule from a new angle. A Warm or Brief feedback setting carries the same corrections. The tts skill's density rules apply; its audio-only rules (numbers written out, no parentheses) apply only to voiced text | Notes 16 and 17: conversational address helps a little in short lessons (moderate, with failed replications), extraneous material and humour in lessons hurt (moderate), segmenting and signaling help (moderate), praise and self-focused feedback do little or harm (moderate); the persona and density thresholds themselves are weak | SLA-04's 150 words (now 120), GRM-06 |
| S25 | **Daily goal default: 25 minutes (decided by the user, 2026-12-13).** The ts-fsrs load simulation over the 11 v1 units (`artifacts/load-simulation.json`, 90 days) showed that a 15-minute day with the 40% review budget is too small: a unit session plans about 18 minutes, and only 19 of 61 sessions and 3 of 11 units were done. At 25 minutes, 43 sessions and 7 units were done; at 30 minutes, 50 and 9. Days with a unit session still average about 30 minutes, so the goal is a plan, not a cap. The welcome step and settings offer 5 to 60 minutes, and 15 stays as a slower short day | S17 asked for this simulation; MOT-16 and MEM-28 (15-minute default) are moderate and weak and were not tested against this content | MOT-16 and MEM-28 default of 15 minutes |
| S27 | **Preset moments for the vision (decided with the user, 2026-12-13).** The welcome offers about 12 everyday moments from `course.json` (`moments`), each mapped by the course author to 2 to 6 can-dos across the whole course, in course order. The learner taps one; their own words are optional. The Plan page shows the path (done, first success, not yet, later in the course) with a count, and the session summary names a step that moved up. A moment never reorders lessons | The first version asked the learner to write a scene and tick at least 2 of 18 can-do statements, and the user could not tell what it was for. MOT-24 asks for the mapping, not for the learner to do it; the rule is weak (Al-Hoorie 2018: the ideal L2 self predicts intended effort more than achievement), so the step must cost one tap | MOT-24's learner-written scenes (own words stay optional) |
| S28 | **Attribution lives on the Credits screen (decided with the user, 2026-12-13).** Images and any CC BY or BY-SA sentence or clip are credited once, on the Credits screen, which every screen reaches in at most 2 taps (CON-04). No Source detail under each item. Provenance records (CON-01) stay | The user found the Source block under every picture excessive. CC 4.0 attribution may be given in any reasonable manner, including a linked page that holds the credits (note 14, strong); a per-item detail is recommended practice only | CON-05 (dropped) |
| S29 | **Research shapes the design; the learner sees plain words (decided with the user, 2026-12-13).** Rule text, licence text and CEFR phrasing never reach the learner verbatim. Can-dos show `you_en` ("Say your name when someone asks"), with `text_en` kept as the CEFR record. A label that repeats the step title is dropped. An instruction shows until it has been used once (the story's English note). The session summary is one line of counts, one line of tasks done, progress lines and the next lesson. Speed is one cycling button. The theme switch sits in the menu and Settings, not the top bar | The user flagged these screens as cluttered; each item was a rule or a record shown literally | none; VOI-01 and MOT-18 applied more strictly |
| S30 | **A supermarket unit comes next (decided with the user, 2026-12-13).** L1-U06 becomes *En el súper*: finding things, the deli counter, fruit and vegetables, and the checkout. It takes over the buying of the old market-stall row (L1-U12), and *¿Cómo es?* moves from L1-U06 to L1-U12, so nothing is renumbered and the course keeps 80 units. A1.1 keeps agreement inside the noun phrase (taught on food phrases) and its 10 personal-kit questions ("what you usually buy" replaces the family description). Prices to 199 (cien and ciento) come in L1-U06; 200 to 1,000 move to L1-U11. *¿Dónde está...?* and *¿Hay...?* enter as frozen frames before estar for location in L1-U13 | The user wants to ask for things in a supermarket now, and the validator allows no gap in course order, so only the next unit can go live. Frames before their paradigm follow SYL-14, as *¿Cómo se llama usted?* did in L0 | The curriculum order of L1-U06 and L1-U12; GRM-12's copula order, for the frozen *¿Dónde está...?* only |
| S31 | **Several moments (decided with the user, 2026-12-14).** The learner ticks 1 to 3 preset moments; their own words stay optional, one field per moment. Moments with built steps are listed first, each with how many of its steps the course has so far. One card shows the picked moments with a count each and one merged path, where a step shared by 2 moments appears once and says so. The session summary adds "a step toward your moment" to the can-do line that moved, never a second line that repeats it, and one count line when a step is done. Today and Me show a one-line count that links to the Plan page | The user wanted more than one moment. MOT-24 asks for 1 to 3 scenes, and the store already held 3; S27's single tap was a simplification, not a finding | S27's "the learner taps one" |
| S32 | **Lesson first, setup after (decided with the user, 2026-12-14).** The welcome is one screen: what the app is, the time range, privacy, then "Start the first lesson" or "Look around first". The time goal and the if-then plan are offered at the end of the first lesson, the moments at the end of the second, each with "Not now"; after 2 "Not now" taps an offer rests until day 14. Plan and Settings keep every setting reachable. The name question leaves the welcome: conversations ask for it when they need it, and Settings can change it. The welcome counts as seen only once its button is tapped | A UX review found 7 taps, 5 decisions and 4 text fields before the first Spanish word. The app vision ("First launch") already put setup after the first success and the vision scenes at session 2 (APP-14, MOT-24); the welcome had drifted from it with no recorded reason | Where S25 and S27 placed the time and moment questions (the welcome); their content stands |
| S33 | **Practice replaces the Story tab; Me holds progress, Plan holds goals (decided with the user, 2026-12-14).** Tabs: Today, Path, Practice, Me. Practice lists the story episodes, the conversations to redo, the mistakes notebook and the listening log. Plan holds every goal: moments, weekly target and minutes, days and reminder, the if-then plan. Settings holds how lessons behave. Me shows progress only: the moments line, what you can do and what comes next, the week, and one list of measures that each open their own view. The header menu reaches Plan, Backup, Credits and About from every screen | A navigation review found three overlapping link lists, goals split between Settings and Plan, the notebook under Me and conversations reachable only from unit pages. This is the Me-tab declutter left open in v1 | The tab list in the app architecture (Today, Path, Story, Me) |

## Rule triage

The rules keep their text and grade in the notes. The triage only says how each rule is enforced. The lists live in `research/tools/rule_tiers.py`, which generates [[rule-index|the rule index]] and the skill's `pedagogy-rules.md`.

| Tier | Count | Enforced by | Examples |
|---|---|---|---|
| gate | 79 | The skill's content validator. A unit that fails does not ship | RAE spelling and ¿ ¡ (SYL-06), variety lint (SYL-08, CON-20), nouns with articles (GRM-01), cue-only structured input (GRM-04), coverage (VOC-04), anchor task (SLA-17), copy linters (MOT-05) |
| engine | 148 | App code and its tests | FSRS scheduling (MEM-02), feedback with audio (MEM-08), event log (ARC-06), answer checker (ARC-25), no streak resets (MOT-06) |
| review | 99 | The reviewer agents, citing rule IDs | Natural, situationally plausible sentences (APP-06), collocations (VOC-21), image nameability (VOC-10) |
| later | 86 | Planned for v2 or v3 | Whisper recognition (SPE-08), 4:3:2 drills (SPK-02), adaptive placement (ASM-01), human talker banks (LIS-03) |
| dropped | 6 | Not pursued | Songs (GAM-18, GAM-19), talker blocking (LIS-04), per-mechanic playtests (GAM-17), per-item Source details (CON-05, S28), local drafting model (CON-28) |

Conflicts between rules are settled in this order: a decision in this note, then the stronger grade, then the rule that keeps more real speaking and listening.

## The course and the story

The canonical map is [[curriculum-a0-b1#Level map|the curriculum's level map]]: L0 (6 units, Pre-A1), A1 in two stages of 10 units, A2 in three stages of 10, B1 in two stages of 12. Vocabulary grows to 150 lemmas at M0, 400 at M1, 750 at the A1 gate, 1,750 at the A2 gate and 3,000 at B1 (SYL-19). Each unit follows [[curriculum-a0-b1#Unit template|the unit template]] and carries one episode of [[curriculum-a0-b1#Story spine: El cuaderno de Lupe|El cuaderno de Lupe]].

Changes to the curriculum from this note: songs are removed (S19), doña Lupe stays on usted (S2), L0 episodes are shorter (S20), and regional recognition units move to B1 as the red team proposed.

## v1 scope

**Content**: L0-U01 to L0-U06 and L1-U01 to L1-U05, each with one episode, its words and chunks, a grammar focus where the row has one, a sound session, a dictado, a task cycle with the scripted partner, a personal-kit step and a unit check. One human-conversation prep pack after L1-U05.

**Engine**: the event log and projections, the FSRS scheduler with card directions, the session planner with the review budget, the exercise renderers and feedback flow, the answer checker with accent classes and on-screen keys, the scripted dialogue engine with support levels, the story player with prediction beats and branches, local audio playback with slow-down, record-and-compare, the local voice picker for learner-typed text, backup export and restore, the service worker with a prompted update, the progress view with separate measures, the weekly ring, and the Credits screen.

**Mechanics in v1**: the prediction beat, episode questions, *¿Quién lo hizo?* (a grammar mystery where the form is the clue), the information-gap quest, the goal role-play, and the minimal-pair arcade for one contrast (tap and trill), plus cards, structured input, dictado and record-and-compare.

**Out of v1**: recognition, pitch and fluency mirrors, 4:3:2, adaptive placement, the optimizer, QR transfer, songs, the LLM partner, regional units, and everything from M2 on.

## Answers to the red team

| Failure mode | Answer |
|---|---|
| 1. Scope that will never ship | Accepted in full: S1, S3, S4. |
| 2. Motivation cliffs | Accepted: the review budget (S17) and the ts-fsrs load simulation are v1 work. The honest number is shown as a range (S24). The content cliff after v1 is handled by building the skill so that new units are cheap to add. |
| 3. Too little real speaking | Accepted: every unit ends with a personal-kit recording and a prep sheet for a human partner, and the progress view logs human conversations separately (ASM-24, ASM-25). Speech is measured without a recognizer in v1 (recorded minutes, then-and-now playback). |
| 4. Listening at natural speed | Partly accepted: captions off in scored listening (S13), natural speed by default with slow-down only on request. A human recorded core is not possible yet (S8). |
| 5. The A2 plateau | Deferred to v2 with the A2 content, as proposed. |
| 6. A false sense of progress | Accepted: S15 and S16, delayed probes on unseen items, no composite score. |
| 7. AI-written Spanish | Accepted as a risk, handled by S5, S6 and S23: reviewer agents with seeded errors, and naturalness errors in model dialogue count as major. The owner made AI review final (S6); the app discloses that no native speaker has checked the Spanish. |
| 8. Data loss and a shared origin | Partly accepted: storage prefixes and a backup offer at every session end from day 3 when storage is not persisted. Dedicated origin declined (S9). |
| 9. Browser support gaps | Accepted: v1 needs no recognition and no WebGPU. The voice picker reports when a device has no local Spanish voice, and curriculum audio never depends on it. |

## Improvements you did not ask for

These came out of the research and are built into the plan.

- **Your own study method is already in it.** The way you like to study (build from the ground up, restate the point from a new angle, recall before reveal) maps onto the strongest evidence in this research. "Recall before reveal" is retrieval practice, the top principle above. "Restate from a new angle" is the output-then-model cycle (SLA-15) and the varied fillers rule (SLA-19). The app's unit check and its "say it back" step are that pattern.
- **Honest time.** The app tells you B1 is a 400 to 700 hour project and shows where the hours come from, instead of promising months.
- **Speaking with people is part of the course**, with a prep sheet for every five units and a log of real conversations. An app cannot replace them, and the research says so ([[04-speaking-fluency#Summary|speaking summary]]).
- **Mistakes become practice.** Every corrected error goes into an error notebook and comes back as a scheduled item (ASM-21, APP-21).
- **No guilt mechanics.** A weekly target instead of a streak, a two-minute minimum session that still counts, and a welcome-back session after a gap (MOT-06 to MOT-09).
- **Your data stays yours.** No account, no tracking, a backup file and a restore link, and a warning about Safari's 7-day storage rule on iPhone (ARC-09).
- **Varieties without confusion.** You produce one neutral Latin American Spanish, and later learn to recognise Caribbean, Andean, Río de la Plata and Spain Spanish.
- **Cognates as a shortcut.** Eight English to Spanish word patterns (-tion to -ción and others) unlock hundreds of words for recognition.

## Open items for the user

Decided on 2026-12-13: S5 confirmed, AI review final (S6), the GitHub repo and Pages approved, and a 25-minute daily default (S25).

1. Decide whether to record human voices for the core (S8).
