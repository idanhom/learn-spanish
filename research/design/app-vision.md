# App vision for learn-spanish

This is the product vision for learn-spanish. It is a static browser app that takes an adult native English speaker from zero to practical, real-life conversation in Latin American Spanish, at about CEFR B1. The document turns the 15 verified research notes into one product. It says what the learner does, how the engine decides, how everything stays on the device, and what ships first.

How to read it:

- Every design choice cites the rules it serves, linked to the note that defines them, for example [[05-vocabulary-chunks#Design rules|VOC-04]]. Grades are the verified ones, after the downgrades in each note's `.verify.md` report.
- Where notes disagree, the choice carries a number (D1, D2 and so on) and is argued in the Decision register near the end. A decision that departs from a design rule also needs a recorded reason in `research/00-synthesis.md`, as the project rules require.
- The UI and every explanation are in English. All Spanish is neutral Latin American Spanish with a Mexican base: ustedes, seseo, yeísmo, tú and usted. Vosotros and voseo appear only in tagged recognition items ([[07-spanish-syllabus#Design rules|SYL-07, SYL-08, SYL-09]]).

## What we are building

### The promise

> Understand people at natural speed and hold your own in everyday conversation. Plan on 400 to 700 hours. Nothing you do leaves your device.

The learner is an adult native speaker of English who starts with no Spanish, studies alone, and mostly uses a phone in short daily sessions. Typical reasons are a partner's family in Guadalajara, Spanish-speaking neighbors and coworkers in the US, or travel.

"Practical B1" means CEFR B1 spoken interaction. The learner can enter unprepared into conversation on familiar topics, give and justify opinions, tell a past experience with feelings and reasons, and handle a non-routine transaction such as a complaint or a return ([[07-spanish-syllabus#Design rules|SYL-29]], [[15-assessment-progress#Findings|assessment findings]]).

### Why another app

Course apps leave a clear gap. Duolingo's Spanish completers read at ACTFL Intermediate High but listened at Intermediate Low after a median of 227 hours. Babbel learners gained less than one oral sublevel in 12 weeks. Most self-study learners stop, and engagement figures are not proficiency ([[09-app-teardown#Findings|app teardown findings]]). learn-spanish aims straight at that gap:

- listening at natural speed, trained from week 1;
- speaking from lesson 1, with goal-driven conversations;
- honest, skill-specific measurement based on delayed checks;
- motivation without guilt, ads, paywalls or accounts;
- conversation practice that runs on the device, so it works offline and keeps the learner's voice private;
- one consistent target variety.

### What it is not

- Not an XP game. There is no points economy, streak, hearts, league or ad ([[10-motivation-habits#Design rules|MOT-01, MOT-06, MOT-21, MOT-27]], [[09-app-teardown#Design rules|APP-16]]).
- Not a translation drill. English sentences to translate are at most 1 in 3 production prompts ([[06-grammar-acquisition#Design rules|GRM-22]], [[09-app-teardown#Design rules|APP-05]]).
- Not a cloud AI tutor. No hosted TTS, speech recognition or language model is used at build time or run time. Azure, Google Cloud, AWS, OpenAI, Anthropic and every other hosted service are excluded because they would send the learner's voice and text off the device and stop working offline. Quality is not the reason ([[11-story-games-edutainment#Conflicts and open questions|story conflicts]]).
- Not a promise of speed. Time to B1 appears only as a range of total hours with its sources ([[02-sla-evidence#Design rules|SLA-22]], [[08-methods-teardown#Design rules|MTH-26]]).

### The honest number

The planning range is 400 to 700 total engaged hours to practical B1. It triangulates FSI's intensive figures, Cambridge's guided hours and a vendor's input roadmap. It is graded weak, because no controlled study of hours to B1 for English speakers learning Spanish exists ([[02-sla-evidence#Findings|SLA findings]]).

| Engaged time per day | Reaching 400 hours | Reaching 700 hours |
|---|---|---|
| 15 minutes | 4.4 years | 7.7 years |
| 30 minutes | 2.2 years | 3.8 years |
| 60 minutes | 1.1 years | 1.9 years |
| 90 minutes | 0.7 years | 1.3 years |

The core session is 15 minutes, the default in [[01-memory-science#Design rules|MEM-28]] and [[10-motivation-habits#Design rules|MOT-16]]. On its own that is the slow row. The fastest lever is more input. The listening library, story replays, hands-free audio lessons and logged outside listening all count toward the hours ([[02-sla-evidence#Design rules|SLA-23]]).

## Product principles

The principles are ranked. When two collide, the higher one wins.

1. **Local by construction.** Every file the app runs comes from its own origin, and no request leaves it. This ranks first because it is a hard constraint, not a preference: a feature that cannot meet it does not ship. Rules: [[02-sla-evidence#Design rules|SLA-26]], [[04-speaking-fluency#Design rules|SPK-23]], [[09-app-teardown#Design rules|APP-13]], [[12-browser-speech-audio#Design rules|SPE-29]], [[13-architecture-ai#Design rules|ARC-18]], [[14-content-licensing-qa#Design rules|CON-07]].
2. **Honest about learning.** Progress is shown only when delayed recall, unseen items and the right skill back it. No screen promises fast fluency. Rules: [[01-memory-science#Design rules|MEM-26]], [[09-app-teardown#Design rules|APP-01, APP-02, APP-03]], [[02-sla-evidence#Design rules|SLA-21, SLA-22]], [[08-methods-teardown#Design rules|MTH-26]], [[15-assessment-progress#Design rules|ASM-12, ASM-14]], [[06-grammar-acquisition#Design rules|GRM-27]].
3. **The app owns the schedule.** Every item is a retrieval, spaced across days by FSRS. Learners believe massing works, so the engine decides what is due. Rules: [[01-memory-science#Design rules|MEM-02, MEM-07, MEM-14, MEM-27]], [[09-app-teardown#Design rules|APP-08]], [[11-story-games-edutainment#Design rules|GAM-02]].
4. **Four strands, every week.** Meaning-focused input, meaning-focused output, language-focused study and fluency each get time. Speaking starts in lesson 1. Rules: [[02-sla-evidence#Design rules|SLA-01, SLA-16]], [[04-speaking-fluency#Design rules|SPK-01]], [[08-methods-teardown#Design rules|MTH-18, MTH-27]].
5. **Natural speed is the target.** Listening is where app learners fall furthest behind. Audio plays at natural speed with decoding practice beside it, and slowing down is a scaffold. Rules: [[09-app-teardown#Design rules|APP-04]], [[03-listening-pronunciation#Design rules|LIS-17, LIS-21, LIS-22]].
6. **Teach briefly, then make the form matter.** A short explicit explanation comes first. Structured input follows, in which the form is the only cue, and then production. Rules: [[02-sla-evidence#Design rules|SLA-04, SLA-05, SLA-06]], [[06-grammar-acquisition#Design rules|GRM-03, GRM-04, GRM-06]], [[08-methods-teardown#Design rules|MTH-19]].
7. **Prompt, show, try again.** Feedback first names the problem and lets the learner retry. Then it shows the correct form as text and audio. No activity ends on a correction. Rules: [[01-memory-science#Design rules|MEM-08]], [[02-sla-evidence#Design rules|SLA-09, SLA-11]], [[06-grammar-acquisition#Design rules|GRM-11]], [[04-speaking-fluency#Design rules|SPK-16]], [[11-story-games-edutainment#Design rules|GAM-03]].
8. **The story is the Spanish.** One serial story carries the input, the tasks and the reasons to come back. It is never a wrapper around drills. Rules: [[11-story-games-edutainment#Design rules|GAM-01, GAM-05, GAM-09, GAM-22]], [[10-motivation-habits#Design rules|MOT-25]].
9. **Competence and belonging, never guilt.** Motivation comes from verified can-dos, real choices, characters and real-world use. Rules: [[10-motivation-habits#Design rules|MOT-01, MOT-03, MOT-05, MOT-06, MOT-21, MOT-27]], [[11-story-games-edutainment#Design rules|GAM-04]].
10. **Intelligible, not native. Private, not judged.** Pronunciation goals are about being understood. Speaking scores stay on the device and are never ranked. Rules: [[03-listening-pronunciation#Design rules|LIS-12]], [[07-spanish-syllabus#Design rules|SYL-23]], [[12-browser-speech-audio#Design rules|SPE-13]], [[04-speaking-fluency#Design rules|SPK-18]], [[08-methods-teardown#Design rules|MTH-17]], [[10-motivation-habits#Design rules|MOT-23]].
11. **Produce one variety, recognize many.** Rules: [[07-spanish-syllabus#Design rules|SYL-07, SYL-08, SYL-09, SYL-20]], [[05-vocabulary-chunks#Design rules|VOC-24]], [[14-content-licensing-qa#Design rules|CON-20]].
12. **Every line checked, every asset licensed.** Rules: [[09-app-teardown#Design rules|APP-17]], [[14-content-licensing-qa#Design rules|CON-02, CON-23, CON-25, CON-26]].
13. **A mid-range phone, offline, for everyone.** Rules: [[13-architecture-ai#Design rules|ARC-04, ARC-27, ARC-28, ARC-29]].

Why this order: principles 1 and 2 bound everything else. Principles 3 to 7 follow the strength of the learning evidence: spacing and retrieval are the strongest levers, then balanced strands and natural-speed listening, then explicit teaching and feedback, whose effects are real but smaller than once claimed. Principles 8 to 10 govern motivation and anxiety. Principles 11 to 13 are quality floors that apply to every screen. So a fun mechanic that hides delayed recall loses to principle 2, and a recognizer that needs a hosted model loses to principle 1.

## The learner journey

### First launch

The first session must end with a complete, usable exchange within about 10 minutes ([[09-app-teardown#Design rules|APP-14]]). Setup comes after that first success, not before.

1. **Start screen.** One line, "Learn Spanish for real conversations. Everything stays on this device. No account.", and one button, "Start". The tap unlocks audio, and on iOS it sets the audio session to playback ([[12-browser-speech-audio#Design rules|SPE-05, SPE-06]]). There is no sign-in ([[09-app-teardown#Design rules|APP-16]]).
2. **One question.** "Have you learned any Spanish before?" The answers are "No, I'm starting from zero", "A little" and "Yes, I can get by in simple conversations". Zero goes straight to the first lesson. The other two are offered placement, which they can skip.
3. **Chapter 0.1, "Buenos días, doña Lupe".** The learner arrives in the story world (see The story world) and meets doña Lupe at her fonda. In about 8 minutes they:
   - guess before being taught, with two prequestions labelled as guesses and never scored ([[01-memory-science#Design rules|MEM-15]]);
   - hear and say *hola*, *buenos días*, *me llamo...*, *mucho gusto* and *¿Puede repetir, por favor?*, each with model audio in 3 voices ([[03-listening-pronunciation#Design rules|LIS-25]], [[04-speaking-fluency#Design rules|SPK-01]], [[02-sla-evidence#Design rules|SLA-16]]). The microphone permission is asked here, with one line saying recordings never leave the device ([[12-browser-speech-audio#Design rules|SPE-17]]);
   - retrieve each chunk again a few trials later ([[01-memory-science#Design rules|MEM-10, MEM-14]]);
   - finish a whole exchange, saying each line aloud and then choosing or typing it: *¡Buenos días! ¿Cómo te llamas?* / *Me llamo Sam. Mucho gusto.* / *Mucho gusto, Sam. Yo soy Lupe.*
4. **Summary.** "You greeted doña Lupe, said your name and asked her to repeat." The can-do shows as "first success", not as achieved ([[10-motivation-habits#Design rules|MOT-04, MOT-19, MOT-20]]).
5. **Keep it safe.** A button, "Keep my progress on this device", calls `navigator.storage.persist()` inside the tap ([[13-architecture-ai#Design rules|ARC-07]]). In a Safari tab on iOS, a short install explainer follows ([[13-architecture-ai#Design rules|ARC-09]]).
6. **Plan, optional, about 2 minutes.** The learner sets a weekly target (default 5 days of 15 minutes, [[10-motivation-habits#Design rules|MOT-16]]). They write one if-then plan with a cue, a place and a minimal action ("After I pour my morning coffee, at the kitchen table, I do one review") and one obstacle plan ([[10-motivation-habits#Design rules|MOT-10, MOT-11]]). They can download a calendar file whose weekly reminder quotes the plan ([[10-motivation-habits#Design rules|MOT-12]]). The main button on the finish screen is "Done for today" ([[10-motivation-habits#Design rules|MOT-28]]).

Session 2 opens with vision scenes. The learner picks or writes 1 to 3 future scenes, such as "Ordering at a taquería in Guadalajara" or "Talking with my partner's family", and each scene maps to at least 2 can-dos and one next action ([[10-motivation-habits#Design rules|MOT-24]]). Sessions 2 and 3 each end with a new usable exchange ([[09-app-teardown#Design rules|APP-14]]). Session 3 offers the optional 60-second English baseline recording, kept for later fluency comparison ([[04-speaking-fluency#Design rules|SPK-09]]), and the unscored deconstruction screen ([[08-methods-teardown#Design rules|MTH-24]]). By day 7 the learner has had at least 3 perception sessions of 10 to 15 minutes ([[08-methods-teardown#Design rules|MTH-13]]).

### Placement

Learners who report prior study get an adaptive placement ([[15-assessment-progress#Design rules|ASM-01]]). Each item is chosen at the current ability estimate, and the test stops at a standard error of 0.45 logits, 30 items or 15 minutes. It samples three strands: natural-speed listening, a yes/no vocabulary sample with pseudowords, and at least 5 spoken sentence repetitions. It never rests on vocabulary size or self-rating alone ([[15-assessment-progress#Design rules|ASM-02, ASM-04, ASM-05, ASM-10]]). With no server, item difficulties are seeded from features (frequency rank, cognate tag, sentence length, grammar stage) and refit offline from pilot exports ([[15-assessment-progress#Ambitious ideas|assessment ideas]]).

Placement puts the learner at a milestone. Units before it count as placed out: their items are marked known, and each is still scheduled once within 7 days ([[09-app-teardown#Design rules|APP-18]]). After the first 20 scored items of the placed unit, accuracy below 60% or above 95% brings a one-tap offer to move down or up one milestone ([[15-assessment-progress#Design rules|ASM-03]]). Every unit also opens with an optional place-out test ([[09-app-teardown#Design rules|APP-18]]).

Scoring spoken repetitions needs on-device recognition, which arrives in v2. Until then, placement is the M0 check plus unit place-out tests (see Release plan).

### From M0 to B1

The road follows the eight milestones in [[07-spanish-syllabus#Spanish-specific notes|syllabus notes]], adapted from the PCIC for Mexican usage: ir a + infinitive in M2, the preterite before the present perfect, and only -ra subjunctive forms ([[07-spanish-syllabus#Design rules|SYL-11, SYL-12, SYL-13]]). Chunks such as *Quisiera...*, *Me gustaría...* and *¿Me da...?* arrive up to 2 milestones before their paradigms ([[07-spanish-syllabus#Design rules|SYL-14]]). There are about 45 units, and each unit is one story chapter.

| Milestone | Level | Story | Signature can-dos | Grammar and sound focus | Receptive lemmas | Gate |
|---|---|---|---|---|---|---|
| M0 | Pre-A1 | Prologue "Prueba de sonido", 4 chapters | Greet, give your name, ask for repetition; read any word aloud with the right stress | Five vowels, the sound-letter map, the stress rule, ¿ and ¡, numbers 0 to 20, survival chunks | 150 | M0 check, 80% on 20 items ([[07-spanish-syllabus#Design rules\|SYL-03]]) |
| M1 | A1.1 | Season 1 "Primera transmisión", chapters 1 to 5 | Say who you are, where you live and what you like | ser, tener, llamarse, regular presents, agreement, articles, question words, *me gusta* as a chunk | 400 | Unit tests |
| M2 | A1.2 | Season 1, chapters 6 to 11 | Order food, handle prices and times, ask the way | estar for location, hay and está, querer and poder + infinitive, ir a + infinitive, frequent irregular presents | 750 | A1 gate: role-play ([[07-spanish-syllabus#Design rules\|SYL-28]]), stress 90% ([[07-spanish-syllabus#Design rules\|SYL-05]]), numbers and times 85% in 3 voices ([[07-spanish-syllabus#Design rules\|SYL-27]]), melody contrasts 80% ([[07-spanish-syllabus#Design rules\|SYL-24]]) |
| M3 | A2.1 | Season 2 "Las cintas del Profe" | Make, accept and decline invitations; describe routines and plans | Reflexives, stem changes, estar + gerund, tener que, acabar de, comparatives | 1,050 | Unit tests |
| M4 | A2.2 | Season 2 | Tell what you did | Preterite; lo, la, los, las after input processing ([[07-spanish-syllabus#Design rules\|SYL-16]]); stress training first ([[03-listening-pronunciation#Design rules\|LIS-27]]) | 1,350 | Unit tests |
| M5 | A2+ | Season 2 finale | Describe how things were; sort out a problem | Imperfect, preterite and imperfect contrast, present perfect for experience, le and les, se lo, doler; first regional voices | 1,750 | A2 gate |
| M6 | B1.1 | Season 3 "Frecuencia abierta" | Give opinions, wishes and advice | Present subjunctive after the B1 triggers, conditional for advice, future of probability, connectors | 2,400 | Unit tests |
| M7 | B1.2 | Season 3 finale | Complain and negotiate a fix; narrate an incident; chat unprepared | Pluperfect, reported speech, relatives, si + present | 3,000 | B1 gate and the conversational B1 milestone |

The lemma column is the cumulative receptive target of [[07-spanish-syllabus#Design rules|SYL-19]]. The B1 exit inventory also needs at least 300 tagged chunks ([[05-vocabulary-chunks#Design rules|VOC-02]]). The app shows no hours per milestone. Personal projections come only from the learner's own data and reach at most 4 weeks ahead (D13).

### Gates and the B1 finish

- **Level gates.** A role-play check samples at least 80% of the level's tagged descriptors. It passes on task completion and intelligibility, and never fails a B1 learner for errors that leave the meaning clear ([[07-spanish-syllabus#Design rules|SYL-28]]).
- **Band claims.** "You reached A2" appears only after a check taken at least 7 days after the band's last practice, including at least 2 free spoken responses scored on a rubric ([[09-app-teardown#Design rules|APP-03]]). How those responses are scored without a human rater is D22.
- **Can-dos.** A can-do is ticked only after its task is passed on unseen content on 2 separate days, with at least one free spoken response ([[15-assessment-progress#Design rules|ASM-12]], [[10-motivation-habits#Design rules|MOT-19]]).
- **The conversational B1 milestone** needs all B1 spoken-interaction can-dos verified, a natural-speed listening checkpoint passed at 70% or more, and at least 5 human conversations of 10 minutes or more over at least 3 weeks. The last 3 need partner-rated task success and comprehensibility of 6 or more out of 9 ([[15-assessment-progress#Design rules|ASM-26]]). These thresholds are design anchors that pilot data must tune.

### The plateau and beyond

The A2 to B1 stretch has known Spanish bottlenecks: preterite against imperfect, the subjunctive after wishes, clitic clusters, and the gap between app audio and fast Mexican speech ([[10-motivation-habits#Spanish-specific notes|motivation notes]]). The app answers with a learner-chosen project of 2 to 6 weeks with a fixed end date and capability metrics such as minutes of natural-speed audio understood ([[10-motivation-habits#Design rules|MOT-29]]). Regional guest voices add new listening without new production load ([[07-spanish-syllabus#Design rules|SYL-22]]). Contrast rounds recur across days ([[01-memory-science#Design rules|MEM-16]]), and prep packs push the learner toward human conversation ([[04-speaking-fluency#Design rules|SPK-22]]).

After B1, a dialect passport trains recognition of Rioplatense, Caribbean and Peninsular speech ([[03-listening-pronunciation#Ambitious ideas|listening ideas]]). A checkpoint shaped like SIELE, built only from the app's own items, reports a band with its uncertainty ([[15-assessment-progress#Design rules|ASM-29]]).

## The daily session loop

### Session sizes

| Size | Length | Contents | Rules |
|---|---|---|---|
| Minimum | 2 minutes or less | Up to 10 due reviews or one listening clip. Counts as an active day. | [[10-motivation-habits#Design rules\|MOT-07]] |
| Short | 5 minutes | Due reviews only, lowest retrievability first | [[01-memory-science#Design rules\|MEM-28]] |
| Standard (default) | 15 minutes | The five parts below | [[01-memory-science#Design rules\|MEM-28]], [[10-motivation-habits#Design rules\|MOT-16]] |
| Long | 30 minutes | Standard, plus extended input and a pronunciation lab block (perceptual training capped at 30 minutes) | [[03-listening-pronunciation#Design rules\|LIS-06]] |
| Audio walk (v2) | 10 to 15 minutes | Hands-free anticipation lesson built from due and new items, playable with the screen off | [[08-methods-teardown#Design rules\|MTH-01, MTH-25]] |

Before a session the home screen offers 2 to 4 choices, such as which story thread or which kind of output task. Due reviews stay under scheduler control ([[10-motivation-habits#Design rules|MOT-14]]).

### The standard session

| Part | A1 minutes | A2 to B1 minutes | Strand |
|---|---|---|---|
| 1. Echo and review | 4 | 3 | Language-focused, with 1 minute of fluency |
| 2. New material | 3 | 2 | Language-focused |
| 3. Input | 4 | 5 | Meaning-focused input |
| 4. Output | 3 | 4 | Meaning-focused output |
| 5. Mission and close | 1 | 1 | Not counted |

**1. Echo and review.** The first minute replays yesterday's errors as fresh retrievals ([[01-memory-science#Ambitious ideas|memory ideas]]). Then due cards come in ascending retrievability ([[01-memory-science#Design rules|MEM-28]]). From an item's second day, at least 70% of its trials are recall format ([[01-memory-science#Design rules|MEM-07]]). A failed item returns after 4 to 10 other trials and must be recalled once before the end ([[01-memory-science#Design rules|MEM-09]]). No item appears on consecutive trials ([[01-memory-science#Design rules|MEM-10]]), and an item stops after 3 correct recalls in a session ([[01-memory-science#Design rules|MEM-11]]). Taught contrasts are mixed, with at least 2 categories per set ([[01-memory-science#Design rules|MEM-16]], [[06-grammar-acquisition#Design rules|GRM-10]]). The last minute is fluency: fast rounds on mature items, with response time compared only with the learner's own past ([[02-sla-evidence#Design rules|SLA-03]], [[04-speaking-fluency#Design rules|SPK-12]], [[11-story-games-edutainment#Design rules|GAM-07]]).

**2. New material.** A lesson brings at most one grammar concept ([[01-memory-science#Design rules|MEM-21]]) plus a few new words and chunks, released only when the review forecast allows (D5). The order is fixed:

1. 2 to 5 prequestions, labelled as guesses and kept out of scores ([[01-memory-science#Design rules|MEM-15]]);
2. a skippable English explanation of at most 120 words with 3 Spanish examples (D17; [[06-grammar-acquisition#Design rules|GRM-06]]);
3. at least 2 worked examples with the changed morpheme highlighted, plus one completion item ([[01-memory-science#Design rules|MEM-20]]);
4. at least 8 structured-input items in which the target form is the only cue (D16; [[02-sla-evidence#Design rules|SLA-05, SLA-06]], [[06-grammar-acquisition#Design rules|GRM-04]]);
5. the first retrievals of each new item, 3 in recall format before the session ends ([[01-memory-science#Design rules|MEM-14]], [[05-vocabulary-chunks#Design rules|VOC-06, VOC-08]]).

A lesson can span sessions as named subgoals of 20 minutes or less ([[10-motivation-habits#Design rules|MOT-17]]).

**3. Input.** A story episode or a library item plays at natural speed with Spanish captions ([[03-listening-pronunciation#Design rules|LIS-21, LIS-23]]). It is gated at 95% known tokens for listening ([[05-vocabulary-chunks#Design rules|VOC-04]]). It opens with a prediction ([[11-story-games-edutainment#Design rules|GAM-10]]) and pairs with one decoding task on the same audio ([[03-listening-pronunciation#Design rules|LIS-17]]).

**4. Output.** The learner does one spoken task: a scene with the conversation partner, a line of their personal script ([[08-methods-teardown#Design rules|MTH-16]]), or an output-then-model cycle in which they speak, hear a native model and speak again ([[02-sla-evidence#Design rules|SLA-15]]). From A2, some days bring a 4/3/2 retelling on air ([[04-speaking-fluency#Design rules|SPK-02]]).

**5. Mission and close.** A mission brief or log comes first (see Missions in the real world), then the session summary ([[10-motivation-habits#Design rules|MOT-20]]) and "Done for today" ([[10-motivation-habits#Design rules|MOT-28]]). Backup reminders and the "Update ready" control appear only here or between exercises, never during one ([[13-architecture-ai#Design rules|ARC-03, ARC-08]]).

M0 uses its own sound-first template. Each M0 session spends about half its time on perception and spelling: identification games, stress taps and reading pseudo-words aloud. Survival chunks and a short picture-supported scene fill the rest ([[07-spanish-syllabus#Design rules|SYL-03]], [[08-methods-teardown#Design rules|MTH-13]]).

### Weekly rhythm and strand balance

A four-strand engine tracks minutes per strand over a rolling 7 days and fills the weakest strand first ([[02-sla-evidence#Ambitious ideas|SLA ideas]], [[08-methods-teardown#Design rules|MTH-27]]). One session in five is a replay day. It brings no new material. An older episode plays one rung faster on the speed ladder, rapid recognition rounds follow, and from A2 a 4/3/2 retelling with a constant-time change round closes it ([[04-speaking-fluency#Design rules|SPK-02, SPK-04]]).

With 4 standard sessions and 1 replay day, a typical week comes out like this:

| Strand | A1 week (M1 and M2) | A2 to B1 week | Target |
|---|---|---|---|
| Language-focused | 39% | 24% | At most 25% from M3; at most 40% in A1 (D4) |
| Fluency | 17% | 17% | 15 to 35% |
| Meaning-focused input | 27% | 33% | 15 to 35% |
| Meaning-focused output | 17% | 26% | 15 to 35% |

[[02-sla-evidence#Design rules|SLA-01]] caps language-focused work at 25%. In A1 the cap cannot be met honestly. The coverage gate leaves little input that a 400-word learner can follow at 95%, and deliberate retrieval is the strongest lever available at that stage. So M1 and M2 run at up to 40%, and the cap applies from M3 (D4). Logged outside input and real-world missions add to the input and output strands, and the engine rebalances around them ([[02-sla-evidence#Design rules|SLA-23]]).

### How a session adapts

| Signal | Response | Rules |
|---|---|---|
| Rolling accuracy on the last 20 graded trials below 75% | Pause new items; add worked examples or recognition trials | [[01-memory-science#Design rules\|MEM-23]] |
| Accuracy above 92% for 40 trials | Harder formats: production, faster audio, fewer hints | [[01-memory-science#Design rules\|MEM-23]] |
| Last 10 trials below 60% | Next 2 trials are known or hinted items; the session never ends on a failure | [[10-motivation-habits#Design rules\|MOT-22]] |
| 7-day review forecast exceeds the planned review block | No new items today; input and output fill the time | D5; [[01-memory-science#Design rules\|MEM-22]] |
| Gap of 2 or more days | Welcome-back session of 5 minutes or less; first 3 trials have retrievability of 0.85 or more; no overdue count | [[10-motivation-habits#Design rules\|MOT-08]], [[01-memory-science#Design rules\|MEM-13]], D6 |
| New week or month, or a gap of 7 or more days | One-tap fresh start for targets and plans; history kept | [[10-motivation-habits#Design rules\|MOT-09]] |
| Gap of 3 or more days before a new episode | Offer to replay the previous episode first | [[11-story-games-edutainment#Design rules\|GAM-24]] |
| A strand under-served over 7 days | Next session leads with it | [[02-sla-evidence#Design rules\|SLA-01]], [[08-methods-teardown#Design rules\|MTH-27]] |
| Two speaking-anxiety ratings of 4 or 5 in a row | Offer the next lower support level | [[04-speaking-fluency#Design rules\|SPK-30]] |
| A pair confused twice | Schedule the two in different sessions; add a contrast exercise | [[05-vocabulary-chunks#Design rules\|VOC-13]] |
| An item failed in 3 retrievals | Offer an opt-in keyword mnemonic; keep it scheduled | [[05-vocabulary-chunks#Design rules\|VOC-17]] |
| A confident answer is wrong (v2) | Distinct correction screen, retest later in the session and after a day | [[15-assessment-progress#Design rules\|ASM-23]] |
| A pattern reaches 90% over its last 10 trials | Skip its worked examples | [[01-memory-science#Design rules\|MEM-20]] |
| An error category is not falling (v2) | Schedule a targeted mini-lesson | [[15-assessment-progress#Design rules\|ASM-22]] |
| The device lacks a microphone or recognizer | Switch to the matching fallback (see Speech and audio, all local) | [[12-browser-speech-audio#Design rules\|SPE-09]] |

## Modes of the app

The app has five tabs: Today (the session), Path, Story, Library and Me. The Me tab holds progress, the error notebook, missions, the pronunciation lab and settings. Every mode below lists what the learner does, the mechanics, the rules it serves and its edge cases.

### Learn path

**What the learner does.** The learner follows a map of units grouped by milestone and story chapter. Each unit is one real-life situation, such as a taquería, a video call or a doctor visit. It ends with a task that has a non-linguistic outcome, for example "order two tortas and a drink for under 150 pesos".

**Mechanics.**

- The unit runs a task cycle: pre-task input (the chapter's episode), a first attempt at the task, language focus, then a repeat of the same task ([[02-sla-evidence#Design rules|SLA-17, SLA-18]], [[07-spanish-syllabus#Design rules|SYL-02]]).
- Unit metadata holds a CEFR descriptor and a PCIC function code ([[07-spanish-syllabus#Design rules|SYL-01]]), the anchor task with its pass criterion, 5 to 10 target chunks to be elicited in 3 tasks in the unit and in 2 later units ([[04-speaking-fluency#Design rules|SPK-11]]), and a register on every dialogue line ([[07-spanish-syllabus#Design rules|SYL-10]]).
- Lessons introduce at most 2 members of a tight semantic set per session and group new words by scene, not by category ([[05-vocabulary-chunks#Design rules|VOC-11, VOC-12]]). Nouns always carry articles ([[06-grammar-acquisition#Design rules|GRM-01]], [[05-vocabulary-chunks#Design rules|VOC-20]]). At least 25% of new items are chunks ([[05-vocabulary-chunks#Design rules|VOC-19]]), and new single words come mostly from the top 3,000 lemmas ([[05-vocabulary-chunks#Design rules|VOC-01]], [[08-methods-teardown#Design rules|MTH-06]]).
- For at least 1 in 5 new content words, once the word has 2 correct recalls, the learner completes a frame about their own life, such as *Los domingos yo ___*. These "Mi vida" sentences stay on the device and come back later as prompts ([[05-vocabulary-chunks#Design rules|VOC-18]], [[08-methods-teardown#Design rules|MTH-10]]).
- Cognate patterns and false friends are taught explicitly, with audio, because stress shifts hide cognates by ear ([[05-vocabulary-chunks#Design rules|VOC-14, VOC-15, VOC-16]], [[08-methods-teardown#Design rules|MTH-14, MTH-15]]).
- Item types: structured input, picture or audio to meaning, typed recall, spoken recall, sentence assembly by tap (no drag needed), dictation and situational prompts such as "You're at a stand in the market. Ask how much the avocados cost." Translation stays at 1 in 3 production prompts or fewer, and every sentence is tagged with a situation a native reviewer accepts as plausible ([[06-grammar-acquisition#Design rules|GRM-22]], [[09-app-teardown#Design rules|APP-05, APP-06]]).
- Each unit ends with a personal script task ([[08-methods-teardown#Design rules|MTH-16]]), a unit test with at least one free constructed response per feature ([[02-sla-evidence#Design rules|SLA-20]]) and a mission. Every 5 units bring a human-conversation prep pack ([[04-speaking-fluency#Design rules|SPK-22]]).
- Unlocks use learning state only: unit order, mastery and coverage ([[10-motivation-habits#Design rules|MOT-01]]).

**Rules served.** The rules above, plus [[01-memory-science#Design rules|MEM-17, MEM-21]], [[02-sla-evidence#Design rules|SLA-12, SLA-19, SLA-24, SLA-25]], [[06-grammar-acquisition#Design rules|GRM-05, GRM-08, GRM-12 to GRM-21]], [[07-spanish-syllabus#Design rules|SYL-04, SYL-15 to SYL-18]] and [[10-motivation-habits#Design rules|MOT-17]].

**Edge cases.**

- The learner wants to skip ahead: the unit's place-out test ([[09-app-teardown#Design rules|APP-18]]).
- The learner replays a mastered lesson: allowed, logged as review only, with no progress credit ([[09-app-teardown#Design rules|APP-09]]).
- The learner wants "no grammar": an explanation can be collapsed only after it has been shown once ([[08-methods-teardown#Design rules|MTH-19]]).
- The learner prefers input: production can drop to 15% of planned minutes, never to zero ([[08-methods-teardown#Design rules|MTH-18]]).
- A placed learner meets an episode below 95% coverage: a 2-minute pre-teach opens it if coverage is at least 90% ([[02-sla-evidence#Design rules|SLA-02]]); below that, earlier review is suggested first.
- No microphone: speaking tasks become "say it aloud, then hear the model", unrecorded, and the speaking indicator reads "not measured" instead of low.

### Review engine (FSRS)

**What the learner does.** The learner answers due cards. They hear Spanish and give the meaning, type or say the Spanish for a picture or a situation, complete a chunk in context, or conjugate a fresh verb for a pattern. The learner never picks what is due.

**Mechanics.**

- ts-fsrs 5.4.2 (FSRS-6), pinned and bundled from the app's origin (D1; [[01-memory-science#Design rules|MEM-02, MEM-30]]). Desired retention is 0.90. The learner may choose 0.80 to 0.95 after seeing the projected daily minutes ([[01-memory-science#Design rules|MEM-03]]). Learning steps are 1 and 10 minutes, relearning is 10 minutes, the maximum interval is 36,500 days and fuzz is on ([[01-memory-science#Design rules|MEM-04]]). The day starts at 04:00 local time ([[01-memory-science#Design rules|MEM-24]]).
- Grades come from performance, never from self-report. Wrong or skipped is Again. Correct after a hint or retry, or with a minor form error, is Hard. Correct is Good. Easy exists only as a "too easy" button ([[01-memory-science#Design rules|MEM-06]]). Accent and typo cases follow D3.
- Each lexical item gets a card per direction: audio to meaning, text to meaning, and English or picture to Spanish. Meaning recall comes first, and the production card unlocks after the recognition card is recalled on a later day ([[01-memory-science#Design rules|MEM-25]], [[05-vocabulary-chunks#Design rules|VOC-07]]). Every item in the productive core (top 1,000 lemmas plus chunks tagged `speak`) reaches form recall.
- Verbs get three card kinds: a meaning card, cards for frequent irregular forms (*soy, fui, tengo, voy, dije*), and pattern cards that draw a different regular verb on each review, with build-time audio ([[01-memory-science#Spanish-specific notes|memory notes]]).
- Contrast sets start once both forms are taught (ser and estar, preterite and imperfect, por and para). They mix across at least 2 days with at least 2 categories per set and no more than 3 trials in a row from one category ([[01-memory-science#Design rules|MEM-16]]).
- Extra practice never shows an item reviewed in the last 60 minutes, and there is no cram loop ([[01-memory-science#Design rules|MEM-27]]).
- A weekly card shows predicted against actual recall ([[05-vocabulary-chunks#Design rules|VOC-25]]).
- From v2, weights are optimized on the device in a Worker after 1,000 graded reviews, at most once per 30 days (D2; [[01-memory-science#Design rules|MEM-05]]).
- Every graded answer is an immutable event, and card states are rebuilt from the log ([[13-architecture-ai#Design rules|ARC-06, ARC-14]]).

**Rules served.** [[01-memory-science#Design rules|MEM-01 to MEM-16, MEM-24 to MEM-30]], [[05-vocabulary-chunks#Design rules|VOC-06, VOC-07, VOC-13, VOC-17, VOC-25]], [[09-app-teardown#Design rules|APP-08]], [[13-architecture-ai#Design rules|ARC-06, ARC-14]].

**Edge cases.**

- Back after three months: FSRS receives the true elapsed time, nothing resets, daily reviews are capped at the normal load, and no overdue count appears ([[01-memory-science#Design rules|MEM-13]], [[10-motivation-habits#Design rules|MOT-08]]).
- Seseo homophones (*ciento* and *siento*, *casa* and *caza*): audio-to-meaning cards carry a context sentence, such as *¿Cuántos son? Ciento veinte.*, or accept both meanings ([[01-memory-science#Spanish-specific notes|memory notes]]).
- An accent that changes the word: "*Papa* means potato. *Mi papá trabaja en Puebla.*" This is graded Again ([[01-memory-science#Design rules|MEM-29]], [[13-architecture-ai#Design rules|ARC-25]]).
- A correct answer the key does not know: a "My answer is right" button regrades to Good, stores the variant on the device and adds it to an exportable list of answer-key issues. An override never sets Easy.
- Siblings (*hablo* and *habla*, or the recognition and production cards of one item) stay at least 4 trials apart. The best gap is a tuning parameter, since no evidence exists ([[01-memory-science#Conflicts and open questions|memory conflicts]]).
- Clock changes and travel: events keep UTC epoch times, the 04:00 boundary uses the current time zone, and a clock that jumps backward never reorders the log.
- Two devices used without syncing: the union of both event logs, then a full replay ([[13-architecture-ai#Design rules|ARC-12]]).

### Pronunciation lab

**What the learner does.** The learner plays short perception games ("*pero* or *perro*?"), taps the stressed syllable of words they have never seen, records a phrase and compares it with the model. From v2 they also match pitch contours and check whether a machine listener caught their words. Visits last 10 to 15 minutes, and the lab never gates vocabulary ([[08-methods-teardown#Design rules|MTH-13]]).

**Mechanics.**

- **Targets in priority order.** Intelligibility-critical targets get at least 70% of lab time: stress (*hablo* and *habló*, *papa* and *papá*), full unstressed vowels, tap against trill (*pero* and *perro*) and connected-speech decoding. Accent-only targets come later: short-lag *p, t, k* and soft *b, d, g* between vowels ([[03-listening-pronunciation#Design rules|LIS-12, LIS-28]]).
- **Minimal-pair arcade (HVPT).** Mostly identification trials, with discrimination trials at 25% or fewer ([[03-listening-pronunciation#Design rules|LIS-01]]). Every trial gets feedback, and errors replay the correct token ([[03-listening-pronunciation#Design rules|LIS-02]]). Each contrast's bank has at least 4 human talkers, 3 word positions and 20 words ([[03-listening-pronunciation#Design rules|LIS-03]], D10). Trials are blocked by talker while accuracy is below 70%, then mixed ([[03-listening-pronunciation#Design rules|LIS-04]]). Mastery is judged only on a held-out talker and words ([[03-listening-pronunciation#Design rules|LIS-05]]). Sessions run 10 to 15 minutes, each contrast spreads over at least 6 days, and it retires at 90% held-out accuracy or after about 400 minutes ([[03-listening-pronunciation#Design rules|LIS-06]]). A new talker retests it 28 days later ([[03-listening-pronunciation#Design rules|LIS-07]]). Each contrast opens with at most 3 sentences of phonetic explanation and one annotated example ([[03-listening-pronunciation#Design rules|LIS-08]]).
- **Perception before contrast production.** No spoken repetition within 2.5 seconds of a new-contrast stimulus. Production drills for a contrast unlock after 2 perception sessions and test at least 50% unseen words ([[03-listening-pronunciation#Design rules|LIS-09, LIS-10, LIS-11]], D7).
- **Stress.** The stress detective asks for the stressed syllable of invented, well-formed words, then plays them ([[07-spanish-syllabus#Ambitious ideas|syllabus ideas]]). At least 30 stress items run before the preterite ([[03-listening-pronunciation#Design rules|LIS-27]]). Stress is tested in the M0 check and the A1 gate ([[07-spanish-syllabus#Design rules|SYL-03, SYL-05]]).
- **Record-and-compare.** One tap plays the model, then the learner, with the learner's loudness matched to the model within 3 dB ([[12-browser-speech-audio#Design rules|SPE-17]]).
- **Pitch mirror (v2).** A YIN pitch track is drawn in semitones relative to each speaker's median and overlaid on the model by syllable within 1 second, with one line naming the change to make ([[03-listening-pronunciation#Design rules|LIS-15]], [[12-browser-speech-audio#Design rules|SPE-18]]). First targets: *Tienes hambre.* against *¿Tienes hambre?*, and the falling *¿Dónde vives?* ([[07-spanish-syllabus#Design rules|SYL-24]]).
- **Delayed echo and shadowing (v2).** New contrasts use an adaptive pause of 2.5 to 5.5 seconds. Shadowing runs only on audio already understood, in blocks of 15 minutes or less, listening-focused before pronunciation-focused ([[03-listening-pronunciation#Design rules|LIS-20]]).
- **Intelligibility probe (v2).** On-device recognition acts as a machine listener: "The app did not catch *aguacates*. Listen and try again." There is never a 0 to 100 score ([[12-browser-speech-audio#Design rules|SPE-13]], [[03-listening-pronunciation#Design rules|LIS-16]]).
- **Phone-level verdicts (v3, desktop opt-in).** Only for the curriculum's target contrasts, only after calibration on 200 native and 200 learner recordings, and naming at most 2 segments per attempt ([[12-browser-speech-audio#Design rules|SPE-14]]).
- At least 1 in 3 activities targets prosody, and at least 1 in 4 ends with a spontaneous turn ([[03-listening-pronunciation#Design rules|LIS-13]]). Progress is reported separately for controlled and spontaneous tasks ([[03-listening-pronunciation#Design rules|LIS-14]]).

**Rules served.** [[03-listening-pronunciation#Design rules|LIS-01 to LIS-16, LIS-20, LIS-27, LIS-28]], [[07-spanish-syllabus#Design rules|SYL-03, SYL-05, SYL-23, SYL-24]], [[08-methods-teardown#Design rules|MTH-13]], [[12-browser-speech-audio#Design rules|SPE-13, SPE-14, SPE-17, SPE-18]], [[11-story-games-edutainment#Design rules|GAM-26]].

**Edge cases.**

- A noisy room: voice activity detection trims silence, and an attempt with under 0.3 seconds of speech is discarded with a calm retry prompt ([[12-browser-speech-audio#Design rules|SPE-10]]).
- Speakers instead of headphones: echo cancellation stays on when model audio plays while the microphone is open, and is off for pitch tasks ([[12-browser-speech-audio#Design rules|SPE-16]]).
- A learner with a speech difference or no microphone keeps perception, stress and decoding training. Production indicators read "not measured".
- Very low or high voices: pitch is plotted relative to the speaker's own median ([[12-browser-speech-audio#Design rules|SPE-18]]).
- The recognizer "fixes" a mispronounced word or hallucinates: it never lowers a grade, and the probe ships only after a pilot with human-rated learner recordings (D23).

### Listening and reading library

**What the learner does.** The learner browses a shelf of Radio Ajolote archive programs, graded stories, dialogues, voice messages and short readings. Each carries a badge such as "You know 96% of the words here". Any word glosses on tap. Lines can be replayed and slowed, and the learner logs outside listening.

**Mechanics.**

- **Coverage gate.** Computed in the browser from the learner's own state: an item opens at 95% known tokens for listening and 98% for unassisted reading, and an item at 90 to 95% opens after a 2-minute pre-teach ([[02-sla-evidence#Design rules|SLA-02]], [[05-vocabulary-chunks#Design rules|VOC-04]], [[11-story-games-edutainment#Design rules|GAM-23]]). The gate uses the "met" set and claims use the "known" set (D14).
- **Glosses.** Every word and tagged chunk is tappable for an English gloss shown next to it ([[09-app-teardown#Design rules|APP-07]], [[01-memory-science#Design rules|MEM-18]]).
- **Listening cycle.** Items of 60 seconds or more run predict, first listen, compare and check, second listen, reflect ([[03-listening-pronunciation#Design rules|LIS-18]]). Every item pairs with a decoding task: word boundaries, gap dictation, counting words or spotting a reduced form ([[03-listening-pronunciation#Design rules|LIS-17]]). Items with linking across words are tagged, at least 10 per milestone from M1 to M5 ([[07-spanish-syllabus#Design rules|SYL-25]]).
- **Dictation.** At least once per unit: segments of 4 to 12 words, unlimited replays, and word-boundary errors reported apart from spelling and accent errors ([[03-listening-pronunciation#Design rules|LIS-19]], [[07-spanish-syllabus#Design rules|SYL-26]]).
- **Captions.** Spanish captions by default. English appears per line, after a tap, once the line has played ([[03-listening-pronunciation#Design rules|LIS-23]]). Captions hide in pronunciation-focused tasks ([[03-listening-pronunciation#Design rules|LIS-24]]). Transcripts are on tap at A1 and A2 and open after the first full listen at B1 ([[01-memory-science#Design rules|MEM-19]]). Karaoke highlighting comes from build-time alignment.
- **Speed.** Natural speed by default. Learner-controlled 0.85 and 0.75 keep pitch, and mastery counts only at 1.0 ([[03-listening-pronunciation#Design rules|LIS-21]], [[12-browser-speech-audio#Design rules|SPE-27]]). The listening level uses only natural-speed audio ([[09-app-teardown#Design rules|APP-04]]).
- **Voices.** Each core item in at least 3 voices, at least 6 voices per level, and by B1 at least 15% of recognition-only listening from tagged non-Mexican varieties ([[03-listening-pronunciation#Design rules|LIS-25, LIS-26]]). From A2, at least 30% of listening is unscripted or semi-scripted, with hesitations and false starts ([[03-listening-pronunciation#Design rules|LIS-22]], D30).
- **Outside input log.** Minutes of podcasts, series and reading, labelled self-reported, count in the input strand ([[02-sla-evidence#Design rules|SLA-23]]).
- **Sentence mining (v2).** Only lines with 1 or 2 unknown items can be mined, and the card keeps its clip and the lines around it ([[08-methods-teardown#Design rules|MTH-21]]).

**Rules served.** The rules above, plus [[05-vocabulary-chunks#Design rules|VOC-05, VOC-23]] and [[08-methods-teardown#Design rules|MTH-20]].

**Edge cases.**

- A true beginner: picture-supported scenes count pictured words as known and open at 90% ([[08-methods-teardown#Design rules|MTH-20]], D15).
- Homophones in dictation (*casa* and *caza*, *hola* and *ola*): the audio or prompt gives disambiguating context, or both spellings are accepted ([[13-architecture-ai#Spanish-specific notes|architecture notes]]).
- An item not yet downloaded while offline: it shows greyed out with its size. A "Download the next 3 chapters" action prepares for travel.
- Deaf or hard-of-hearing learners: a "Transcripts always available" setting. The listening skill then reads "not measured" rather than failing (D20).
- Word lookups: logged as exposures for the learner model, never as FSRS grades (D21).

### Story world

**What the learner does.** The learner follows *La Señal*, a serial radio drama set at a community radio station in Guadalajara (see The story world). Episodes run 2 to 4 minutes at A1 and up to 8 minutes at B1. Each opens with a prediction and ends on an open question. The learner makes plot choices, keeps a story notebook, and takes part: reading labels aloud, interviewing neighbors, speaking on air.

**Mechanics.** Episode unlocks, prediction beats, branching, vocabulary recycling and register consequences are described in The story world. The story is meaning-focused input and the stage for tasks, never English framing around drills ([[11-story-games-edutainment#Design rules|GAM-01, GAM-05]]).

**Rules served.** [[11-story-games-edutainment#Design rules|GAM-01 to GAM-05, GAM-08 to GAM-12, GAM-16, GAM-20, GAM-22 to GAM-25]], [[10-motivation-habits#Design rules|MOT-25]], [[05-vocabulary-chunks#Design rules|VOC-05, VOC-23]].

**Edge cases.**

- A gap of 3 or more days: an offer to replay the previous episode first ([[11-story-games-edutainment#Design rules|GAM-24]]).
- Regret over a choice: the latest branch can be replayed once. All branches carry the same target items, so nothing is lost ([[11-story-games-edutainment#Design rules|GAM-12]]).
- A learner who dislikes the story: episodes still count as input. The library offers the same items as stand-alone clips, and the strand engine keeps input time up.
- Content that could misfire: a reviewer blocklist covers *coger* and Mexican double meanings (*albur*) ([[11-story-games-edutainment#Spanish-specific notes|story notes]]).

### Conversation partner

Everyone gets a scripted branching partner that works with no model and no network. Where the hardware allows, an optional on-device language model adds flexibility inside the same scripts.

**What the learner does.** The learner talks with story characters to reach a goal: buy two bus tickets for 3 p.m., find out when the last camión leaves, explain a problem with a cold soup. They choose, type or (from v2) speak each turn. When stuck, they use the strategy kit: *¿Perdón?*, *¿Me lo puede repetir, por favor?*, *¿Cómo se dice "wrench" en español?*, *Es una cosa que sirve para...*

**Mechanics of the scripted engine (all devices, v1).**

- Each scenario is a state machine with a stated goal and 2 to 5 checkable success conditions. Open free chat is never the only speaking mode ([[04-speaking-fluency#Design rules|SPK-20]], [[13-architecture-ai#Design rules|ARC-16]], [[11-story-games-edutainment#Design rules|GAM-15]]).
- Turns are multimodal by default: audio, text and a scene image. Voice-only is a challenge mode ([[04-speaking-fluency#Design rules|SPK-21]]).
- Three support levels: scripted lines to choose from, keyword cues, and free input. Free unlocks after one success at cued, and stepping down carries no penalty ([[04-speaking-fluency#Design rules|SPK-17]]).
- Typed turns go through an intent matcher that uses the answer checker's normalization. In v1 the learner says a turn aloud first, then chooses or types it, which keeps speaking in every lesson ([[04-speaking-fluency#Design rules|SPK-01]]). In v2, spoken turns go through on-device recognition.
- When a message is ambiguous or wrong, the partner makes at least one negotiation move per task, a clarification request or a confirmation check. A ticket clerk says *¿Dos boletos para las tres?* ([[02-sla-evidence#Design rules|SLA-13]]).
- From A2, every conversation contains an engineered breakdown (an unknown word, a fast line or missing information), and the task completes only when the learner uses a kit strategy ([[04-speaking-fluency#Design rules|SPK-13, SPK-14]]).
- Feedback is a prompt first, naming the feature without the answer, with at most one form corrected per turn. A recast comes only after a failed prompt, with a rule note of at most 25 words. The exchange never ends on the correction ([[02-sla-evidence#Design rules|SLA-09, SLA-10, SLA-11]], [[04-speaking-fluency#Design rules|SPK-16]], [[06-grammar-acquisition#Design rules|GRM-11]]). Example: learner *Soy cansado.* / partner *¿Eres cansado? ¿O estás cansado hoy?* / learner *Estoy cansado.* / partner *¡Uy! ¿Dormiste mal?*
- Explanations for every expected answer and every common wrong answer are written at build time and reviewed, at most 40 words each, so "why was this wrong?" never needs a model ([[09-app-teardown#Design rules|APP-12]]).
- Every unit has an information-gap quest, where the learner must ask for a fact not on screen ([[02-sla-evidence#Design rules|SLA-12]], [[11-story-games-edutainment#Design rules|GAM-14]]).
- At least one unscored rehearsal comes before any scored speaking task, and two private rehearsals before a graded conversation ([[10-motivation-habits#Design rules|MOT-23]], [[08-methods-teardown#Design rules|MTH-17]]).
- At least 4 partner characters per CEFR band, a change of task type at least every 3 conversation sessions, and a one-tap interest rating per task ([[09-app-teardown#Design rules|APP-10]]).
- Each core dialogue returns 21 to 35 days later in a second wave, with the roles swapped and only situation cues ([[08-methods-teardown#Design rules|MTH-22]]).
- From A2, the 4/3/2 drill runs "on air": the same story told 3 times to 3 listener personas with time budgets in a 4:3:2 ratio, then one constant-time retelling that must add a change. No correction during the timed rounds ([[04-speaking-fluency#Design rules|SPK-02 to SPK-05]], D8).
- From A2, each unit has a circumlocution game, *Adivina qué es*, in which the learner describes an object and a character guesses ([[04-speaking-fluency#Design rules|SPK-15]]).
- Every correction becomes an error-notebook entry and a scheduled review within 24 hours ([[09-app-teardown#Design rules|APP-21]]).

**Optional on-device language model (v3).**

- Opt-in only, after a capability check: a WebGPU adapter with `shader-f16`, a first token within 3 seconds and at least 8 tokens per second ([[13-architecture-ai#Design rules|ARC-20]]). The screen shows the download size, free storage and a Wi-Fi advisory before an explicit tap ([[13-architecture-ai#Design rules|ARC-17]], [[12-browser-speech-audio#Design rules|SPE-28]]).
- The model is Qwen2.5-0.5B-Instruct (Apache-2.0, about 290 MB), served from a second project repository on the same origin (D29; [[13-architecture-ai#Design rules|ARC-18, ARC-19]]).
- It plays a character inside the scripted goal frame. It only paraphrases authored lines and answers off-script turns ([[04-speaking-fluency#Design rules|SPK-26]]). Every turn is checked before it is shown: detected as Spanish, no English outside proper nouns, at most 12 words at A1, 20 at A2 and 30 at B1, at least 95% of tokens in the learner's known lemmas plus the scenario glossary, and no Peninsular or voseo forms unless the scenario allows them. A failed turn is regenerated at most twice, then replaced by the authored line ([[13-architecture-ai#Design rules|ARC-21]]).
- The prompt is rebuilt every turn from the scenario card, the level specification and at most the last 4 turns. Free conversations close with a scripted ending after 8 learner turns ([[13-architecture-ai#Design rules|ARC-22]]).
- The model never grades, corrects or explains the learner's Spanish. Correctness comes only from authored keys and deterministic checks ([[13-architecture-ai#Design rules|ARC-23]]).
- Model lines are spoken by a local `speechSynthesis` voice, or shown as text when none exists ([[12-browser-speech-audio#Design rules|SPE-02]]). Turns are typed or push-to-talk, because seconds of silence feel unlike talk ([[13-architecture-ai#Findings|architecture findings]]).
- From v3, characters remember a few facts the learner chose to share and bring them back: *¿Cómo le fue a tu hija en el partido?* ([[10-motivation-habits#Ambitious ideas|motivation ideas]]).

**The bridge to people.** Every 5 units, a prep pack readies the learner for a tutor or exchange partner. It has a 60-second self-introduction rehearsed 3 times under shrinking time, 5 questions to ask, the strategy kit, a card asking the partner to prompt before correcting, and a recorded 60-second debrief ([[04-speaking-fluency#Design rules|SPK-27]], [[15-assessment-progress#Design rules|ASM-24]]). A sample line: *Si me equivoco, por favor pídeme que lo intente otra vez antes de darme la forma correcta.* At the end, the partner rates three things on the learner's phone: task done, comprehensibility from 1 to 9, and switches to English ([[15-assessment-progress#Ambitious ideas|assessment ideas]]). UI copy never says bot practice replaces people ([[04-speaking-fluency#Design rules|SPK-22]]).

**Rules served.** The rules above, plus [[02-sla-evidence#Design rules|SLA-26]] and [[04-speaking-fluency#Design rules|SPK-23, SPK-24, SPK-25, SPK-28]].

**Edge cases.**

- The learner answers in English: the character replies *¿En español, por favor?* and shows the cued level.
- A correct but unexpected answer: the intent matcher accepts synonyms and variants, and a "Show me options" button drops to scripted lines.
- Low recognition confidence (v2): the character says *¿Perdón? ¿Me lo repites?*, and the turn is never marked wrong ([[04-speaking-fluency#Design rules|SPK-24]]). If confidence is low on a verb ending, the app asks the learner to type that word (D23).
- The wrong register, such as *tú* to doña Lupe: not marked wrong. It plays out as a story consequence (see The story world).
- The model is slow, fails or produces *vosotros*: the validator swaps in the authored line, and the learner never sees the failure ([[13-architecture-ai#Ambitious ideas|architecture ideas]]).
- No WebGPU, or a phone: the scripted engine is complete on its own, and a Playwright run with `navigator.gpu` deleted must finish every scenario ([[13-architecture-ai#Design rules|ARC-16]]).

### Missions in the real world

**What the learner does.** Each unit ends with an optional mission outside the app that names a place, a person and a checkable outcome ([[09-app-teardown#Ambitious ideas|app ideas]], [[15-assessment-progress#Spanish-specific notes|assessment notes]]). Examples:

- M0: say *hola* and *gracias* to a Spanish speaker, or send a friend a voice note: *Hola, me llamo Sam. ¡Gracias!*
- M2: order at a taquería and ask the price: *¿Cuánto cuesta la torta?*
- M2: *Pide un café con leche y pregunta si tienen leche de almendra.*
- M4: send a 60-second voice note about last weekend: *El sábado fui al mercado con mi hermana y compramos fruta.*
- M7: talk with a tutor for 10 minutes about a problem you solved.

**Mechanics.**

- Three kinds: in person (a taquería, a market, a neighbor), remote (a tutor, an exchange partner, a voice note to a friend) and solo. Solo missions, such as narrating your commute, are labelled rehearsal and never count as conversation ([[04-speaking-fluency#Design rules|SPK-28]]).
- The learner logs date, minutes, partner type and outcome, labelled self-reported everywhere. An optional 20-second audio note records how it went ([[15-assessment-progress#Design rules|ASM-25]]).
- Human conversations can include the 3-item partner check ([[15-assessment-progress#Design rules|ASM-24]]).
- A logged real-world use earns a gold stamp in the situation passport. A self-reported entry alone never verifies a can-do ([[10-motivation-habits#Design rules|MOT-03]], [[15-assessment-progress#Design rules|ASM-25]]).
- Mission minutes add to the output strand.

**Rules served.** [[10-motivation-habits#Design rules|MOT-03]], [[15-assessment-progress#Design rules|ASM-24, ASM-25, ASM-26]], [[04-speaking-fluency#Design rules|SPK-22, SPK-27, SPK-28]], [[02-sla-evidence#Design rules|SLA-17]].

**Edge cases.**

- No Spanish speakers nearby: remote and solo variants are always offered. A Spanish-speaking partner in the US counts as much as a trip to Mexico.
- Safety and consent: missions never ask the learner to approach strangers in unsafe ways. The audio note records only the learner's own voice, never the partner's. Partner names are optional and stay on the device.
- Missions are optional and never gate content ([[10-motivation-habits#Design rules|MOT-01]]).

### Error notebook

**What the learner does.** The learner sees their recurring mistakes grouped by category, replays the exchange where each happened and tries again. Errors that stop recurring move to a "Retired errors" list, a kind of progress that replaying easy lessons cannot fake.

**Mechanics.**

- FSRS already handles failed cards. The notebook stores production errors from dialogues, writing, unit tests and tutor sessions, with a category, the wrong form, the corrected form, the source (app, tutor or self) and the date ([[15-assessment-progress#Design rules|ASM-21]]).
- Categories follow the taxonomy for English speakers: gender agreement, ser and estar, preterite and imperfect, por and para, gustar-type verbs, personal *a*, subjunctive triggers, clitic placement, false friends and calques, and written accents ([[15-assessment-progress#Spanish-specific notes|assessment notes]]). The spelling classes of [[07-spanish-syllabus#Design rules|SYL-26]] and the confused pairs of [[05-vocabulary-chunks#Design rules|VOC-13]] are added.
- Each entry becomes a scheduled retrieval of the corrected form in context within 24 hours ([[15-assessment-progress#Design rules|ASM-21]], [[09-app-teardown#Design rules|APP-21]]), and the next session's echo opens with it.
- From v2, each category's rate per 100 opportunities is tracked over rolling 4-week windows. A category that is not falling gets a mini-lesson, and one below 2 per 100 for 2 windows retires ([[15-assessment-progress#Design rules|ASM-22]]).
- Weekly, the learner can replay an original exchange and try again ([[09-app-teardown#Ambitious ideas|app ideas]]).

**Rules served.** [[15-assessment-progress#Design rules|ASM-21, ASM-22, ASM-23]], [[09-app-teardown#Design rules|APP-21]], [[05-vocabulary-chunks#Design rules|VOC-13]], [[07-spanish-syllabus#Design rules|SYL-26]], [[01-memory-science#Design rules|MEM-08, MEM-09]].

**Edge cases.**

- Errors on cross-phrase agreement or subordinate clauses before the learner passes phrase-internal agreement are shown as recasts only and not scheduled ([[06-grammar-acquisition#Design rules|GRM-26]], D31).
- Gender errors in free speech weigh less than meaning errors ([[02-sla-evidence#Spanish-specific notes|SLA notes]]).
- Recognition output never creates an entry on its own. Only typed answers or learner-confirmed transcripts do (D23).
- The learner can delete an entry marked "just a typo". The deletion is logged as an event.

### Progress views

**What the learner sees.** The home screen leads with can-dos achieved and the next subgoal, then the weekly ring. The Me tab holds a profile, never a single score.

**Mechanics.**

- **The profile** has at least 5 separate indicators: verified can-dos, natural-speed listening, a known-words range, speaking measures and a real-conversation log ([[15-assessment-progress#Design rules|ASM-14]], [[10-motivation-habits#Design rules|MOT-18]]).
- **Skill levels** for listening, reading, speaking and writing are each computed only from scored items in that skill ([[09-app-teardown#Design rules|APP-01]], [[02-sla-evidence#Design rules|SLA-08]]).
- **Grammar** appears three ways per point: recognition, typed production and spoken production, with gender tracked the same way ([[06-grammar-acquisition#Design rules|GRM-23, GRM-24]]).
- **Pronunciation** shows controlled and spontaneous progress separately ([[03-listening-pronunciation#Design rules|LIS-14]]).
- **Known words** show as a range with three layers: lemmas proven by delayed recall, lemmas estimated from banded yes/no samples (v2), and transparent cognates counted apart ([[15-assessment-progress#Design rules|ASM-06, ASM-07]], D14).
- **Speaking measures (v2)**: speech rate, mean length of run and mid-clause pauses of 250 ms or more, each compared only with the learner's own baseline and earlier recordings of the same task type ([[15-assessment-progress#Design rules|ASM-17]], [[04-speaking-fluency#Design rules|SPK-07, SPK-09]]). Elicited imitation shows as a trend line until on-device scoring correlates at 0.80 or more with 2 human raters ([[15-assessment-progress#Design rules|ASM-18]]).
- **Delayed probes**: 21 to 35 days after a unit, 10 of its items are sampled, and delayed accuracy shows next to the immediate accuracy ([[15-assessment-progress#Design rules|ASM-30]]).
- **Then and now**: the first and the latest recording of the same task, side by side ([[04-speaking-fluency#Design rules|SPK-19]], [[15-assessment-progress#Ambitious ideas|assessment ideas]]).
- **Time**: hours per strand on a separate view, with the 400 to 700 hour range and its sources (D12, D13; [[15-assessment-progress#Design rules|ASM-15]]).
- **Calibration**: the weekly predicted-against-actual recall card ([[05-vocabulary-chunks#Design rules|VOC-25]]). From v2, a 14-day check rates confidence on 3 can-dos and then tests them ([[10-motivation-habits#Design rules|MOT-30]], [[15-assessment-progress#Design rules|ASM-11]]).
- **Glass-box learner model (v2)**: what the app thinks the learner knows, from retrievability and production accuracy ([[13-architecture-ai#Ambitious ideas|architecture ideas]], [[13-architecture-ai#Design rules|ARC-15]]).
- Every result is phrased at task level and ends with one named next step ([[15-assessment-progress#Design rules|ASM-20]]). Any forward projection is a band at most 4 weeks ahead, fitted to the learner's own data ([[15-assessment-progress#Design rules|ASM-28]]).

**Rules served.** The rules above, plus [[01-memory-science#Design rules|MEM-01, MEM-26]], [[09-app-teardown#Design rules|APP-02, APP-03]] and [[10-motivation-habits#Design rules|MOT-20]].

**Edge cases.**

- A placed learner with thin data: indicators say "not enough data yet" rather than showing zeros.
- No microphone: speaking indicators say "not measured", not low.
- After a merge import: everything is recomputed from the merged log.
- Hidden game layer: hiding badges or celebrations never changes what progress shows ([[10-motivation-habits#Design rules|MOT-26]]).

## The story world

### Premise

*La Señal* is an original serial radio drama, a radionovela, that runs from the first lesson to B1. It belongs to no existing franchise.

Radio Ajolote was a small community station in the colonia Las Jacarandas, a fictional neighborhood of Guadalajara, Jalisco. Twenty years ago its founder, Ernesto Salinas, known as el Profe, switched off the transmitter and left without a word. He left a box of cassettes. The first one begins: *Si alguien escucha esto, la radio todavía tiene algo que decir.*

The learner moves into the room above the old station. Mateo, el Profe's grandson, wants to bring the station back. A city official says the building will be sold in a year unless the radio shows it serves the community. Each chapter gets the station a little closer to broadcasting again, and each cassette brings a clue about where el Profe went and why.

Why a radio station: the setting makes the language acts the game ([[11-story-games-edutainment#Design rules|GAM-01]]). Reading the old labels aloud is the sound-letter map. Interviewing neighbors is the information gap. Announcing prices and times is the numbers test. Speaking on air is the 4/3/2 drill. Call-in shows bring opinions, advice and, later, callers from other countries. A radionovela also fits audio made with local TTS, with no video production ([[11-story-games-edutainment#Spanish-specific notes|story notes]]). It is a telenovela in sound, a home-grown Latin American genre whose secrets and reveals create the curiosity gaps the evidence favors ([[11-story-games-edutainment#Findings|story findings]]).

### The cast

The main cast has 7 people, within the 4 to 8 of [[11-story-games-edutainment#Design rules|GAM-09]]. Each has one fixed voice identity for the whole course ([[12-browser-speech-audio#Ambitious ideas|audio ideas]]). Each also anchors vocabulary domains, so topics recycle through people the learner knows.

| Character | Who they are | Register with the learner | Carries | Sample line |
|---|---|---|---|---|
| Doña Lupe (Guadalupe Reyes) | 68, runs Fonda Lupita downstairs, knew el Profe for 40 years | She uses tú; the learner uses usted | Greetings, food, the market, prices, numbers, family, home remedies | *¡Qué gusto verte! Te guardé un cafecito.* |
| Mateo Salinas | 27, sound engineer and musician, el Profe's grandson | Tú both ways | Equipment, music, plans, invitations, the station schedule | *¿Quieres venir al ensayo el sábado?* |
| Itzel Morales | 20, communication student, runs the station's podcast | Tú both ways | Studies, routines, opinions, fast colloquial speech for recognition | *O sea, ¿neta no conoces las tortas ahogadas?* |
| Don Chuy (Jesús Navarro) | 55, drives the camión that passes the station, jokes every morning | He uses tú; the learner uses usted | Transport, directions, times, the city | *El último camión sale a las once y media.* |
| Dra. Valeria Ortiz | 38, doctor at the colonia clinic, was a child guest on el Profe's show | Usted, then tú when she offers it | Health, the body across many scenes, childhood memories | *Cuando era niña, escuchaba el programa del Profe todas las tardes.* |
| Licenciada Beatriz Campos | 45, city official who must decide the building's fate | Usted both ways, always | Rules and obligations, formal requests, opinions, complaints, negotiation | *Si en un año la radio no funciona, se vende el edificio.* |
| El Profe (Ernesto Salinas) | 74, the founder, heard only on old cassettes until Season 3 | Speaks to "whoever is listening" | Storytelling in the past, radio history, the mystery | *El último día, cerré la puerta, apagué el transmisor y me fui.* |

Chispa, the station's axolotl, lives in a tank by the microphone. Chispa is comic relief and has no lines. The mascot never cries, sulks or scolds ([[10-motivation-habits#Design rules|MOT-05]]).

### Guest voices, for recognition only

From M5, listeners call in from other countries. Their lines are tagged as variants and used only in comprehension items, never as production models ([[07-spanish-syllabus#Design rules|SYL-08, SYL-09, SYL-22]], [[11-story-games-edutainment#Spanish-specific notes|story notes]]).

| Caller | Variety | Sample line | Audio source |
|---|---|---|---|
| Camila | Buenos Aires: voseo, [ʃ] for *ll* and *y* | *¿Vos sabés qué pasó con el Profe?* | Consenting human speaker; no clean synthetic voice exists |
| Andrés | Bogotá | *¡Qué chévere la emisora!* | Audited voice or human speaker |
| Yarelis | San Juan, Puerto Rico: weakened /s/ | *Aquí la guagua siempre llega tarde.* | Consenting human speaker |
| Pablo | Madrid, a tourist: vosotros, [θ] | *¿Vosotros sabéis dónde está la radio?* | Clean-chain Spain voice (`es_ES-davefx-medium`) |

### Seasons and chapters

| Season | Milestones | Arc |
|---|---|---|
| Prologue "Prueba de sonido" | M0 | The learner arrives, finds the silent station and hears the first cassette. |
| Season 1 "Primera transmisión" | M1, M2 | The neighbors meet the learner, the station is repaired, and the first live broadcast goes out. |
| Season 2 "Las cintas del Profe" | M3 to M5 | The cassettes tell what el Profe did and how life used to be. The station builds a schedule, and callers from other countries begin to phone in. The last tape names a town and cuts off. |
| Season 3 "Frecuencia abierta" | M6, M7 | Call-in advice shows, a debate about the building, a complaint and negotiation with the city, and a trip to find el Profe that starts with lost luggage. The finale is a live broadcast with el Profe on the line. |

The chapters in v1 are fully specified here. Later chapters are sketched and will be written with their units.

| Chapter | Situation and anchor task | Language focus | Hook into the next chapter |
|---|---|---|---|
| 0.1 "Buenos días, doña Lupe" | Arrive at Fonda Lupita. Greet doña Lupe, give your name, ask her to repeat. | Five vowels; *hola*, *buenos días*, *me llamo*, *mucho gusto*, *¿Puede repetir, por favor?* | Upstairs, a locked door with a faded sign: Radio Ajolote. |
| 0.2 "Las etiquetas" | Read old labels on the equipment aloud. Spell your name for the station's guest book. | The sound-letter map (h, j, g, ll, y, ñ, r, rr, c, z, qu), the alphabet | One label reads "Ernesto". Who is he? |
| 0.3 "¿Papa o papá?" | Read the fonda's menu and the station's phone numbers aloud; settle a joke about *papa* and *papá*. | The stress rule, written accents, numbers 0 to 20 | Mateo arrives with the keys. |
| 0.4 "¿Qué es esto?" | Find out what the objects in the studio are and ask what words mean. | ¿ and ¡, question melody, *No entiendo*, *¿Cómo se dice...?*, *¿Qué significa...?* | The first cassette plays. M0 check. |
| 1.1 "¿De dónde eres?" | Introduce yourself to Mateo and Itzel: name, origin, where you live. | ser for origin, nationalities in lower case, tú and usted | Itzel wants you on the station's first podcast. |
| 1.2 "¿A qué te dedicas?" | Itzel interviews you for the segment "Nuevos vecinos". Find out what she studies (information gap). | Regular present tense, work and study | Itzel mentions that the building may be sold. |
| 1.3 "La fiesta de la colonia" | At a neighborhood party, introduce Mateo to Dra. Valeria and say what each of them likes. | *me gusta* and *me gustan* as chunks, introducing someone | Licenciada Campos arrives with her warning. |
| 1.4 "Videollamada" | On a video call, show Itzel your family and your home. Find out how many siblings she has. | tener, possessives, agreement, articles; kinship terms spread over sessions ([[05-vocabulary-chunks#Design rules\|VOC-11]]) | Valeria remembers el Profe's show from her childhood. |
| 1.5 "Intercambio de idiomas" | Run a 5-question language exchange with Itzel, then record your first "Nuevos vecinos" spot on air. | Question words, the personal script | Mateo finds a second cassette labelled "Para quien siga aquí". |

Season 1 continues in v2 with chapters 2.1 "Tortas ahogadas" (ordering, prices), 2.2 "En el tianguis" (quantities, numbers to 1,000), 2.3 "El camión de don Chuy" (times, ir a + infinitive), 2.4 "¿Cómo llego a la radio?" (directions, estar, hay and está), 2.5 "Una noche de hotel" (a cousin checks in, querer and poder) and 2.6 "Primera transmisión", the A1 gate. In 2.6 the learner reads live community announcements with prices, times and places, and at the end a caller hums el Profe's old theme.

### How chapters unlock

- A chapter unlocks by learning state only: its unit is next in order, and its episode reaches the coverage gate for this learner. Points, streaks and purchases play no part ([[10-motivation-habits#Design rules|MOT-01]], [[11-story-games-edutainment#Design rules|GAM-22, GAM-23]]).
- An episode at 90 to 95% coverage opens after a 2-minute pre-teach of the missing words ([[02-sla-evidence#Design rules|SLA-02]]).
- The episode is the unit's pre-task input, and the unit's anchor task happens inside the story ([[10-motivation-habits#Design rules|MOT-25]], [[02-sla-evidence#Design rules|SLA-18]]).
- Every episode opens with an unscored prediction of 2 to 4 options that it resolves, and ends on an open question that the next episode answers within its first 2 minutes ([[11-story-games-edutainment#Design rules|GAM-10]]).
- Every game and episode spans at least 3 sessions on 3 days and gets a delayed check of at least 2 recall items 24 hours or more later ([[11-story-games-edutainment#Design rules|GAM-02, GAM-16]]).
- One episode in 6 is a recap that replays earlier scenes with new questions ([[11-story-games-edutainment#Design rules|GAM-24]]).

### How chapters carry vocabulary

- Each episode reuses at least 2 main characters, 1 setting and at least 15 lemmas taught in the previous 3 episodes ([[11-story-games-edutainment#Design rules|GAM-09]]).
- A validator counts encounters across episodes, dialogues and library items. Each taught word recurs at least 10 times and each chunk at least 15 times, over at least 4 units, with no more than half in one unit ([[05-vocabulary-chunks#Design rules|VOC-05]]).
- From M1, every unit has at least one story or dialogue of 400 tokens or more with audio, text and 98% coverage ([[05-vocabulary-chunks#Design rules|VOC-23]]). M0 uses picture-supported scenes instead (D15).
- A wrong prediction schedules the words or forms that carried the answer within 24 hours ([[11-story-games-edutainment#Design rules|GAM-11]]).
- Finite verbs follow the Mexican spoken profile: at least 45% present indicative and at least 80% present, preterite and imperfect, with ir a + infinitive as the future ([[06-grammar-acquisition#Design rules|GRM-14, GRM-15, GRM-16]]).
- From v2, key scenes have authored variants, and the player picks the one richest in the learner's due words ([[05-vocabulary-chunks#Ambitious ideas|vocabulary ideas]]).
- The story notebook lists characters, places and facts learned, each in Spanish with audio.

### Branches and register

Every episode has at least one plot-relevant choice with 3 or 4 options (D18). All branches carry the same target items ([[11-story-games-edutainment#Design rules|GAM-12]]). Register choices have consequences that play out over later episodes ([[11-story-games-edutainment#Ambitious ideas|story ideas]]). Greet doña Lupe with *Buenos días, doña Lupe, ¿cómo está usted?* and she warms up. Try *¿Qué onda, Lupe?* and she raises an eyebrow: *¿Lupe? Para ti soy doña Lupe, ¿eh?* Choices of *tú* or *usted*, or of a blunt or softened request (*Pásame la sal* against *¿Me pasas la sal?*), change how characters treat the learner. A neighbor you were rude to stops sharing gossip. The L2 pragmatic benefit is untested, so the app checks it with in-app measures ([[11-story-games-edutainment#Conflicts and open questions|story conflicts]]).

### Tone, humor and review

Humor lives in story situations, never inside grammar explanations, and at most 1 in 5 examples per target item is funny ([[11-story-games-edutainment#Design rules|GAM-20]]). Learner-style mistakes give safe humor. Itzel says *Estoy muy embarazada* when she means embarrassed. Doña Lupe answers *¿Embarazada? ¡Felicidades!* Itzel fixes it: *¡No, no! Quise decir que me da mucha pena.* Scenes are drawn in a schematic 2D style ([[11-story-games-edutainment#Design rules|GAM-08]]). Decorative sound and motion stop while Spanish audio plays or an answer is pending, and no music plays under speech ([[11-story-games-edutainment#Design rules|GAM-06]]). Cultural details such as *tortas ahogadas*, *tejuino*, *tianguis* and *camión* need sign-off from a Mexican reviewer, as every line does ([[14-content-licensing-qa#Design rules|CON-25]]). Before release, at least 5 adult playtesters rate each episode for enjoyment without being told the learning goal ([[11-story-games-edutainment#Design rules|GAM-25]]).

## Game mechanics catalogue

In every mechanic the scored action is the language act ([[11-story-games-edutainment#Design rules|GAM-01]]). There are no countdown timers in games ([[11-story-games-edutainment#Design rules|GAM-07]]) and no comparison with other learners ([[11-story-games-edutainment#Design rules|GAM-04]]). Each new game type must match a plain drill on delayed recall in a playtest with at least 10 adults before it ships ([[11-story-games-edutainment#Design rules|GAM-17]]).

| Mechanic | Skill | What is scored | Where | Rules | Release |
|---|---|---|---|---|---|
| Prediction beat | Listening, reading | Picking what happens next before hearing it | Episode openers | [[11-story-games-edutainment#Design rules\|GAM-10, GAM-11]], [[01-memory-science#Design rules\|MEM-15]] | v1 |
| Episode questions | Listening, vocabulary | Gist and detail after the episode | Story | [[11-story-games-edutainment#Design rules\|GAM-09, GAM-16]], [[03-listening-pronunciation#Design rules\|LIS-18]] | v1 |
| Prequestion guess | Vocabulary, grammar | Unscored guess before teaching | Lesson openers | [[01-memory-science#Design rules\|MEM-15]] | v1 |
| ¿Quién lo hizo? | Grammar: verb endings, gender, object-first order | Deciding who did what from the form alone | Story mysteries, review | [[11-story-games-edutainment#Design rules\|GAM-13]], [[02-sla-evidence#Design rules\|SLA-06, SLA-25]], [[06-grammar-acquisition#Design rules\|GRM-04, GRM-05]] | v1 endings and gender; v2 clitics |
| ¿La o el? | Gender in real time | Tapping the referent after hearing *la* or *el*, before the noun | Review | [[02-sla-evidence#Design rules\|SLA-24]], [[06-grammar-acquisition#Design rules\|GRM-24]] | v1 |
| Alibi check | Preterite and imperfect | Judging whether a line is background or event | Season 2 cassettes | [[06-grammar-acquisition#Design rules\|GRM-13]], [[01-memory-science#Design rules\|MEM-16]] | v2 |
| Information-gap quest | Interaction | Asking a character for a fact not on screen | Every unit | [[02-sla-evidence#Design rules\|SLA-12, SLA-13]], [[11-story-games-edutainment#Design rules\|GAM-14]] | v1 typed, v2 spoken |
| Goal role-play | Speaking, conversation | Meeting the scenario's success conditions | Conversation partner | [[04-speaking-fluency#Design rules\|SPK-17, SPK-20]], [[11-story-games-edutainment#Design rules\|GAM-15]] | v1 |
| Register choice | Pragmatics | Choosing a tú or usted line and living with the reaction | Story branches | [[07-spanish-syllabus#Design rules\|SYL-10]], [[11-story-games-edutainment#Design rules\|GAM-12]] | v1 |
| Scene recall | Vocabulary | Naming or finding objects in a scene, recall format | Learn path | [[01-memory-science#Design rules\|MEM-17]], [[05-vocabulary-chunks#Design rules\|VOC-09]] | v1 |
| Minimal-pair arcade | Perception | Identifying which word was heard | Pronunciation lab | [[03-listening-pronunciation#Design rules\|LIS-01 to LIS-07]], [[11-story-games-edutainment#Design rules\|GAM-26]] | v1 |
| Stress detective | Stress, reading aloud | Tapping the stressed syllable of an unseen word, then hearing it | M0, lab | [[07-spanish-syllabus#Design rules\|SYL-05]], [[03-listening-pronunciation#Design rules\|LIS-27]] | v1 |
| Dictado | Decoding, spelling | Typed segments, with boundary errors scored apart from spelling | Library | [[03-listening-pronunciation#Design rules\|LIS-19]], [[07-spanish-syllabus#Design rules\|SYL-26]] | v1 |
| Cognate by ear | Vocabulary, listening | Hearing a cognate in a sentence and naming the English word | Learn path | [[05-vocabulary-chunks#Design rules\|VOC-14]], [[08-methods-teardown#Design rules\|MTH-14]] | v1 |
| False-friend contrast | Vocabulary | Contrast card, then recall | Review | [[05-vocabulary-chunks#Design rules\|VOC-16]], [[08-methods-teardown#Design rules\|MTH-15]] | v1 |
| Fast rounds | Fluency | Recognition of mature items; latency compared with the learner's own past | Review | [[02-sla-evidence#Design rules\|SLA-03]], [[11-story-games-edutainment#Design rules\|GAM-07]] | v1 |
| Speed ladder | Listening | Passing a clip at 0.75, 0.85, then 1.0 | Library, replay days | [[03-listening-pronunciation#Design rules\|LIS-21]], [[12-browser-speech-audio#Design rules\|SPE-27]] | v1 |
| Segmentation microscope | Decoding | Tapping word boundaries in a fast phrase such as *¿Qué es esto?* | Library | [[03-listening-pronunciation#Design rules\|LIS-17]], [[07-spanish-syllabus#Design rules\|SYL-25]] | v2 |
| Homophone garden | Spelling | Choosing *casa* or *caza*, *tuvo* or *tubo* from context | Review | [[07-spanish-syllabus#Design rules\|SYL-26]] | v2 |
| Collocation judge | Collocations | Choosing the verb for *una decisión* against English calques | Review | [[05-vocabulary-chunks#Design rules\|VOC-21, VOC-22]] | v2 |
| Contrast arena | Grammar contrasts | Discrimination rounds on 3 or more days | Review | [[01-memory-science#Design rules\|MEM-16]], [[06-grammar-acquisition#Design rules\|GRM-10]] | v2 |
| Confidence bet | Metacognition | Rating confidence before the answer shows | Review | [[15-assessment-progress#Design rules\|ASM-23]] | v2 |
| Chunk speed-run | Fluency | Saying the chunk within a shrinking response window | Review | [[04-speaking-fluency#Design rules\|SPK-11, SPK-12]] | v2 (needs recognition) |
| On air 4/3/2 | Fluency | Retelling 3 times under shrinking time budgets, then a change round | Story, partner | [[04-speaking-fluency#Design rules\|SPK-02 to SPK-05]] | v2 |
| Adivina qué es | Circumlocution | Describing an object without naming it | Partner | [[04-speaking-fluency#Design rules\|SPK-13, SPK-15]] | v2 |
| Engineered breakdown | Repair strategies | Using a kit strategy to finish the task | Partner | [[04-speaking-fluency#Design rules\|SPK-14, SPK-24]] | v2 |
| Station jingles | Pronunciation, chunks | Singing a line after hearing it; chunks tested in speech a day later | Story | [[11-story-games-edutainment#Design rules\|GAM-18, GAM-19]] | v2 (D25) |
| Archive escape room | Reading, listening | Decoding a Spanish clue for a code; 3 attempts, then a hint | Story specials | [[11-story-games-edutainment#Design rules\|GAM-21, GAM-16]] | v3 |
| Whodunit cases | Grammar and interaction | Interrogating suspects and decoding the clue form | Story side cases | [[11-story-games-edutainment#Design rules\|GAM-13, GAM-14]] | v3 |
| Eavesdropping | Natural-speed listening | Overheard lines that carry plot clues | Story | [[03-listening-pronunciation#Design rules\|LIS-22]] | v3 |
| Pass-the-phone pairs | Perception, role-play | One learner reads a minimal pair, the other identifies it; then swap | Pair mode | [[09-app-teardown#Design rules\|APP-11]], [[11-story-games-edutainment#Design rules\|GAM-04]] | v3 (D24) |

## Motivation without dark patterns

The type of motivation matters more than the amount. Interest and personal value predict persistence, while guilt-driven persistence comes with ill-being. Competence is the strongest predictor of self-determined motivation ([[10-motivation-habits#Findings|motivation findings]]). So the app builds competence, choice and belonging, and it bans pressure.

### What replaces streak pressure

| Instead of | learn-spanish shows | Rules |
|---|---|---|
| A daily streak that resets to zero | A weekly ring: active days this week against a target the learner picks (1 to 7, default 5). Nothing ever resets because of a missed day. | [[10-motivation-habits#Design rules\|MOT-06, MOT-07]] |
| A broken-streak screen | "La vuelta": doña Lupe says *¡Qué gusto verte! Te guardé un cafecito.* and a 3-minute session of easy reviews follows. | [[10-motivation-habits#Design rules\|MOT-08]] |
| Paid streak repair | A one-tap fresh start each week and month and after 7 days away, with all history kept | [[10-motivation-habits#Design rules\|MOT-09]] |
| Push notifications | A reminder in the learner's own calendar that quotes their if-then plan | [[10-motivation-habits#Design rules\|MOT-10, MOT-11, MOT-12]] |
| XP and levels | Can-dos and a situation passport: one stamp per situation after passes on 2 days, a gold stamp for a real-world use | [[10-motivation-habits#Design rules\|MOT-03, MOT-18, MOT-19]] |
| Gems and chests | The next episode, a new place, a new character | [[11-story-games-edutainment#Design rules\|GAM-22]] |
| Leaderboards and leagues | Comparisons with yourself: this week against last week, your first recording against today's | [[10-motivation-habits#Design rules\|MOT-21]], [[04-speaking-fluency#Design rules\|SPK-19]] |
| "You're a genius!" | Task-specific praise: *¡Lo lograste! Pediste la cuenta sin ayuda.* | [[10-motivation-habits#Design rules\|MOT-04]] |
| An endless "next lesson" | "Done for today" as the main button; extra practice as a secondary one | [[10-motivation-habits#Design rules\|MOT-28]] |

The trade is deliberate. Vendor data says streaks retain learners, but broken streaks cut later engagement and a missed day does not harm habit formation. Whether a weekly target keeps learners as well as a streak is untested, and the app cannot A/B test it without telemetry (D26; [[09-app-teardown#Conflicts and open questions|app conflicts]], [[10-motivation-habits#Conflicts and open questions|motivation conflicts]]).

### What the release checklist bans

A string and asset linter runs in CI and fails the build on any of these ([[09-app-teardown#Ambitious ideas|app ideas]]):

- consecutive-day streak counters ([[10-motivation-habits#Design rules|MOT-06]]);
- lives, hearts or energy that block practice; countdown timers; confirmshaming exit dialogs; progress bars filled beyond completed work; random or variable-ratio rewards ([[10-motivation-habits#Design rules|MOT-27]]);
- leaderboards, leagues and rankings ([[10-motivation-habits#Design rules|MOT-21]], [[11-story-games-edutainment#Design rules|GAM-04]]);
- guilt, shame, fear and obligation copy, such as "lose your", "don't let", "last chance" or "you must", and any crying or angry mascot asset ([[10-motivation-habits#Design rules|MOT-05]]);
- rewards phrased as contracts ("finish 3 lessons to get...") ([[10-motivation-habits#Design rules|MOT-02]]);
- person-praise words such as genius, smart, talented or natural ([[10-motivation-habits#Design rules|MOT-04]]);
- a fixed number of days to form a habit ("21 days") ([[10-motivation-habits#Design rules|MOT-13]]);
- unlocks tied to points, currency or streak length ([[10-motivation-habits#Design rules|MOT-01]]);
- XP, streak, lesson or minute counts placed next to "level", "fluent" or a CEFR label ([[09-app-teardown#Design rules|APP-02]]);
- "semester" within 10 words of an hour count, and time claims faster than the 400 to 700 hour range ([[09-app-teardown#Design rules|APP-20]], [[08-methods-teardown#Design rules|MTH-26]]);
- ads, upsells, locked features and sign-in screens ([[09-app-teardown#Design rules|APP-16]]).

### Autonomy and transparency

- Before each session, 2 to 4 choices: which story thread, which output task, which library item ([[10-motivation-habits#Design rules|MOT-14]]).
- Every activity type has a "why this works" line of at most 25 words, shown on first use and on tap afterwards ([[10-motivation-habits#Design rules|MOT-15]]).
- The learner can hide each game-layer element (the weekly ring, celebrations, badges, sounds) in at most 2 taps, with no effect on content or scheduling ([[10-motivation-habits#Design rules|MOT-26]]).
- One settings page, "How this app tries to motivate you", lists every mechanism with its evidence grade and an off switch ([[10-motivation-habits#Ambitious ideas|motivation ideas]]).
- The weekly target changes in 2 taps and never rises without confirmation ([[10-motivation-habits#Design rules|MOT-16]]).

### Belonging without a server

There are no friends lists and no community feed. Relatedness comes from the cast, who recognize the learner and remember what they shared, from missions with real people, and from prep packs for tutors and exchange partners ([[10-motivation-habits#Conflicts and open questions|motivation conflicts]], [[04-speaking-fluency#Design rules|SPK-22]]). The plan and obstacle review comes back after day 14 and after 2 weeks below target ([[10-motivation-habits#Design rules|MOT-11]]). From A2, a learner-chosen project such as *Cuenta la historia de tu vida en tres minutos* gives the plateau a goal with a fixed end date ([[10-motivation-habits#Design rules|MOT-29]]).

## Typed answers and accent-aware checking

Typed Spanish is checked by a deterministic checker that ships with the app. No model judges correctness ([[13-architecture-ai#Design rules|ARC-23]]).

**Normalization.** The checker applies NFC, trims, collapses spaces, lowercases and removes ¿ ¡ ? ! . , ; and :. It then folds á é í ó ú ü to a e i o u u with an explicit table that behaves the same in every browser, and it never folds ñ to n ([[13-architecture-ai#Design rules|ARC-25]]).

**Accent classes.** A build step marks an answer `accent_critical` when removing its accents gives another entry in the inflected-form lexicon: *tú* and *tu*, *él* and *el*, *sí* and *si*, *más* and *mas*, interrogatives against relatives, *hablo* and *habló*, *esta* and *está*, *papa* and *papá* ([[13-architecture-ai#Spanish-specific notes|architecture notes]]).

**Typos.** A typo is accepted only when the folded target has at least 5 letters, the answer is within Damerau-Levenshtein distance 1 of an accepted answer, and the answer is not itself a form in the lexicon. So *pero* for *perro* and *casa* for *cama* are wrong, and words of 4 letters or fewer get no typo tolerance ([[13-architecture-ai#Design rules|ARC-26]]).

**Variants.** The checker accepts an answer with or without a subject pronoun, and either gender for first-person agreement unless the prompt fixes one. The learner can store a preferred gender on the device. Regional words are accepted with a note, and *carro* and *coche* are both accepted with no note (D19). Vosotros and voseo forms are accepted only in recognition items tagged as variants.

| Case | Example answer | Shown as | FSRS grade |
|---|---|---|---|
| Exact | *Tengo que tomar el camión.* | Correct | Good |
| Missing accent, no other word results | *camion* | Correct, with a note: "Accent on *camión*." | Hard (D3) |
| Accent changes the word | *Mi papa trabaja en Puebla.* | Wrong. "*Papa* means potato. *Mi papá trabaja en Puebla.*" | Again |
| Missing accent on a question word | *¿Donde vives?* | Correct, with a note on *dónde* | Hard |
| Missing opening mark | *Donde vives?* | Correct, with a note on ¿ | Hard |
| Optional accent | *sólo* | Correct, no comment | Good |
| ñ typed as n, forming another word | *ano* for *año* | Wrong word, plus how to type ñ | Again |
| Typo within tolerance | *restuarante* | "Accepted with typo", letters highlighted | Hard (D3) |
| Typo that forms another word | *pero* for *perro* | Wrong, both meanings shown | Again |
| Noun without its article | *problema* for *el problema* | Correct, with a note on the article | Hard |
| Peninsular word | *ordenador* | Correct, with a note: "Used in Spain. In Mexico: *computadora*." | Good |

The grades follow [[01-memory-science#Design rules|MEM-06 and MEM-29]] and the gender rule in [[01-memory-science#Spanish-specific notes|memory notes]]. The first time a learner types n for ñ, the app shows how to type ñ: Option+n then n on a Mac, ~ then n on Windows US-International, and a long press on n on phones. Every field also has an on-screen key row for á é í ó ú ü ñ ¿ ¡ with a capitals toggle, at least 44 by 44 CSS pixels per key, inserting at the caret without moving focus. Fields set `lang="es-MX"` and switch off autocomplete, autocorrect, autocapitalize and spellcheck ([[13-architecture-ai#Design rules|ARC-27]]). Spelling errors are classified (b and v, s and c and z, ll and y, h, g and j, c and qu and k, r and rr, missing tilde, missing ¿ or ¡) and reported apart from comprehension errors ([[07-spanish-syllabus#Design rules|SYL-26]]). Feedback names the letter and its position and shows the correct form as text and audio on the same screen ([[01-memory-science#Design rules|MEM-08]]).

## Speech and audio, all local

### Three sources of Spanish audio

| Source | Used for | How | Rules |
|---|---|---|---|
| Studio audio, pre-generated on the developer machine with open TTS models | Every curriculum line: vocabulary, examples, dialogues, story episodes, library items, pattern-card instances, numbers and times | Kokoro-82M with espeak-ng `es-419` phonemes and audited voices, encoded as Opus in WebM, served from the app's origin | [[12-browser-speech-audio#Design rules\|SPE-01, SPE-19 to SPE-26]] |
| Human recordings by consenting native speakers | HVPT banks and held-out test talkers, checkpoint voices, regional callers with no clean synthetic voice (voseo, Caribbean), songs | Signed release granting CC BY 4.0 or CC0, region recorded, no voice cloning without separate consent | [[14-content-licensing-qa#Design rules\|CON-18]], [[03-listening-pronunciation#Design rules\|LIS-03, LIS-05]] |
| On-device `speechSynthesis` | Only text that did not exist at build time: sentences the learner types, personal "Mi vida" sentences, language model turns (v3) | Local voices only (`localService` true), es-MX first; nothing is spoken if no local Spanish voice exists | [[12-browser-speech-audio#Design rules\|SPE-02, SPE-03, SPE-04]] |

### The studio pipeline

The pipeline runs on the developer machine (8 CPU cores, no GPU). Models are downloaded once, pinned by hash, and nothing calls a hosted service ([[14-content-licensing-qa#Design rules|CON-08]], [[12-browser-speech-audio#Findings|audio findings]]).

1. **Text.** Each line carries its text, variety tag (`es-MX`, `es-419`, `es-AR`, `es-ES`), speaker and level. The project's `spanish-reviewer` gate runs on the TTS source text before synthesis, because a missing tilde silently teaches the wrong word ([[12-browser-speech-audio#Spanish-specific notes|audio notes]]).
2. **Normalization.** Numbers, money, times, ordinals and abbreviations are written out in Mexican Spanish: *ciento cincuenta pesos*, *las tres y media*, *primero de mayo*. A regex rejects digits, currency signs and abbreviations in TTS text ([[12-browser-speech-audio#Design rules|SPE-20]]).
3. **Phonemes.** espeak-ng `es-419` phonemizes every Latin American line, and `es` only Spain-tagged recognition items. The build fails if a Latin American phoneme string contains θ or ʎ ([[12-browser-speech-audio#Design rules|SPE-19]]). `es-419` writes word-internal *ll* as a geminate [jj] (*calle*), which the validator cannot catch, so the voice audit listens for it.
4. **Synthesis.** Kokoro-82M runs with explicit phonemes and the voices `ef_dora` and `em_alex`, plus audited blends. Supertonic 2 and Qwen3-TTS are candidate second engines once they pass the audit. Piper is used only for clean-chain Spain voices such as `es_ES-davefx-medium`. XTTS-v2, F5-TTS, MMS-TTS and Piper's two es_MX voices are excluded for licence reasons ([[12-browser-speech-audio#Design rules|SPE-21]], [[14-content-licensing-qa#Design rules|CON-17]]).
5. **Voice audit.** Before any voice speaks es-MX content, a reviewer checks it on 30 fixed sentences covering seseo, yeísmo, /x/, tap and trill, stress pairs and question intonation. It passes with no [θ] or [ʎ] and at least 28 of 30 sentences judged natural ([[12-browser-speech-audio#Design rules|SPE-23]]). Two voices count as distinct only if a reviewer tells them apart in 9 of 10 ABX trials ([[12-browser-speech-audio#Design rules|SPE-24]]).
6. **Round-trip QA.** Local Whisper small transcribes every clip, compared in `es-419` phoneme space. Clips of up to 8 words pass at 0 errors and longer clips at 5% WER or less. Failures are regenerated up to 3 times, then go to human review, and humans spot-check at least 5% of accepted clips per voice ([[12-browser-speech-audio#Design rules|SPE-25]]).
7. **Alignment.** CTC forced alignment gives word timestamps for karaoke captions and tap-to-hear words, with merged syllables for linking across words such as *la amiga*.
8. **Encoding.** Clips are trimmed, loudness-normalized to one target within 1 LU, and encoded as Opus at 24 kbps mono in WebM with content-hashed names. A manifest records engine, model hash, voice or blend recipe, phonemizer variant, parameters, licence and date ([[12-browser-speech-audio#Design rules|SPE-22, SPE-26]]).

Budget: 50 hours of audio costs about 28 CPU-hours of synthesis plus 28 to 37 CPU-hours of QA, and takes about 550 MB at 11 MB per hour ([[12-browser-speech-audio#Findings|audio findings]]).

**Voices for the cast.** Each main character keeps one synthetic or human voice for the whole course, recorded in the manifest. Only two clean, phoneme-controllable Latin American synthetic voices exist today. Audited blends and Supertonic styles can widen the pool. If they fail the audit, consenting human speakers voice the rest of the cast, so the v1 targets of 3 voices per core item and 6 audited voices still hold (D11; [[03-listening-pronunciation#Design rules|LIS-25]], [[12-browser-speech-audio#Design rules|SPE-24]]).

### Playback on the device

- No sound plays before the learner's first tap in a session, and `AudioContext.resume()` runs inside the gesture ([[12-browser-speech-audio#Design rules|SPE-05]]).
- On iOS the audio session is `playback` for lessons and `play-and-record` while the microphone is open. The release checklist includes an iPhone with the side switch on silent ([[12-browser-speech-audio#Design rules|SPE-06]]).
- When `canPlayType('audio/webm; codecs="opus"')` returns an empty string, a WASM Opus decoder from the app's origin takes over ([[12-browser-speech-audio#Design rules|SPE-26]]).
- Slow playback uses `playbackRate` 0.85 or 0.75 with `preservesPitch`. The build ships no separate slow renders ([[12-browser-speech-audio#Design rules|SPE-27]]).
- Audio packs are cached per unit on first use and never precached with the app shell ([[13-architecture-ai#Design rules|ARC-04]]).

### Recording and record-and-compare (v1)

- Analysis audio is captured as mono Float32 PCM at 16 kHz through an AudioWorklet. A playback copy is recorded with MediaRecorder, as WebM Opus or else MP4, chosen with `isTypeSupported`. The playback copy is never decoded for scoring ([[12-browser-speech-audio#Design rules|SPE-15]]).
- Echo cancellation, noise suppression and gain control are off for pronunciation and pitch tasks and on when model audio plays while the microphone is open. Applied settings are logged with each attempt ([[12-browser-speech-audio#Design rules|SPE-16]]).
- One tap plays the model, then the learner, with loudness matched within 3 dB. Recordings live only in IndexedDB and are deleted after 30 days unless pinned. The first attempt at each task type is pinned for the then-and-now view, with a one-line notice and an unpin button ([[12-browser-speech-audio#Design rules|SPE-17]]).

### Recognition on the device (v2)

- Multilingual Whisper runs through transformers.js from the app's own files, with remote models switched off and local model and WASM paths set ([[13-architecture-ai#Design rules|ARC-18]]). Base at 8 bits (about 77 MB) is the default, tiny (about 41 MB) serves weak devices, and small (about 249 MB) is a desktop opt-in. Every call forces language `es` and task `transcribe`, and no English-only model is used ([[12-browser-speech-audio#Design rules|SPE-08]]). On native Spanish (FLEURS), word error rates are 15.9% for tiny, 9.9% for base and 5.6% for small. Accuracy on learner Spanish is unknown ([[12-browser-speech-audio#Findings|audio findings]]).
- On first use, a bundled 5-second clip runs through each tier. The app picks the largest tier that answers within 2.5 seconds, on WebGPU if present, else WASM. If tiny takes more than 5 seconds, recognition switches off and record-and-compare stays ([[12-browser-speech-audio#Design rules|SPE-09]]).
- Silero voice activity detection runs first: it trims non-speech to 300 ms at each end, caps an utterance at 15 seconds and discards attempts with under 0.3 seconds of speech. This guards against hallucinated text on long silences ([[12-browser-speech-audio#Design rules|SPE-10]]).
- The target sentence is never passed as a prompt, prefix or phrase list ([[12-browser-speech-audio#Design rules|SPE-11]]).
- Transcript and target are compared in `es-419` phoneme space without stress marks or punctuation, and [jj] and [ʝ] are mapped to one symbol so yeísmo pairs such as *valla* and *vaya* match ([[12-browser-speech-audio#Design rules|SPE-12]], as corrected by its verifier).
- Model files download only after a tap that shows their size and free storage, in chunks of at most 50 MiB, cached with the Cache API ([[12-browser-speech-audio#Design rules|SPE-28]], [[13-architecture-ai#Design rules|ARC-17]]).
- Recognition is used for spoken dialogue turns, chunk speed-runs, the intelligibility probe, the elicited imitation trend and speaking minutes ([[15-assessment-progress#Design rules|ASM-16, ASM-18]]). It is never used to lower a grade, to judge grammar on its own or to set a level before validation (D22, D23).
- Release gate: a pilot with real A1 and A2 learner recordings, rated by human listeners, must show that the recognizer does not silently "fix" learner errors and rarely misses correct speech ([[12-browser-speech-audio#Conflicts and open questions|audio conflicts]], [[04-speaking-fluency#Conflicts and open questions|speaking conflicts]]).

### The feedback ladder

| Level | What the learner gets | Needs | Release |
|---|---|---|---|
| 1. Record-and-compare | Model, then own attempt, loudness matched | A microphone | v1 |
| 2. Pitch mirror | Own contour over the model's, by syllable, with one cue | AudioWorklet, YIN in JavaScript | v2 |
| 3. Fluency mirror | Speech rate, mean length of run, pauses of 250 ms or more, against own baseline | Web Audio, syllable-nucleus detection | v2 |
| 4. Intelligibility probe and spoken turns | Which words a machine listener caught | Whisper base (or tiny) after the device benchmark | v2 |
| 5. Phone-level verdicts | At most 2 named segments on target contrasts | A CTC acoustic model of 300 MB or more, desktop WebGPU | v3, opt-in |

The fluency mirror counts Spanish fillers (*eh*, *este*, *pues*, *bueno*, *o sea*) apart from English ones, never as errors, and never penalizes self-repair such as *Fue el martes, digo, el miércoles.* ([[04-speaking-fluency#Design rules|SPK-07, SPK-08, SPK-29]]). Its syllable rule for linked vowels is fixed and stated, so speech rate never jumps with a rule change ([[15-assessment-progress#Spanish-specific notes|assessment notes]]).

### Fallbacks

| Missing on the device | What the app does | Rules |
|---|---|---|
| A microphone, or permission | Speaking tasks become "say it aloud, then hear the model", unrecorded. Speaking indicators read "not measured". No content is blocked. | [[04-speaking-fluency#Design rules\|SPK-01]], [[08-methods-teardown#Design rules\|MTH-13]] |
| WebGPU | Whisper runs on WASM at the tier the benchmark allows | [[12-browser-speech-audio#Design rules\|SPE-09]] |
| A fast enough CPU (tiny over 5 seconds) | Recognition off; record-and-compare, pitch mirror and typed turns remain | [[12-browser-speech-audio#Design rules\|SPE-09]] |
| Opus in WebM | WASM Opus decoder from the app's origin | [[12-browser-speech-audio#Design rules\|SPE-26]] |
| MediaRecorder WebM | MP4 chosen through `isTypeSupported` | [[12-browser-speech-audio#Design rules\|SPE-15]] |
| AudioWorklet | Pitch and fluency mirrors off; record-and-compare stays | [[12-browser-speech-audio#Design rules\|SPE-18]] |
| `preservesPitch` | Prefixed property; if absent, the slow-down control is hidden | [[12-browser-speech-audio#Design rules\|SPE-27]] |
| A local Spanish `speechSynthesis` voice | Dynamic text is shown, not spoken: "No offline Spanish voice on this device" | [[12-browser-speech-audio#Design rules\|SPE-03]] |
| Sound with the iPhone on silent | Audio session set to playback | [[12-browser-speech-audio#Design rules\|SPE-06]] |
| Persistent storage (a Safari tab) | Install explainer, backup reminders | [[13-architecture-ai#Design rules\|ARC-08, ARC-09]] |
| Storage space | Visible message and an export offer | [[13-architecture-ai#Design rules\|ARC-05]] |
| A capable GPU for the language model | Scripted partner, with the reason shown | [[13-architecture-ai#Design rules\|ARC-20]] |

### Excluded, and why

- **Hosted TTS, recognition and language models from any vendor**, including Azure, Google Cloud, AWS, OpenAI and Anthropic. They send the learner's voice and text off the device, fail offline, and break the hard constraint ([[02-sla-evidence#Design rules|SLA-26]], [[09-app-teardown#Design rules|APP-13]]).
- **Web Speech `SpeechRecognition`.** Chrome's default path is server-based, and Safari's may send audio to Apple. Even the on-device mode in Chrome 139+ and Firefox 160+ downloads its language pack from the browser vendor, not from the app's origin, and Chrome lists only `es-ES` for Spanish. The code never calls it, and every speech feature works without it (D9; [[12-browser-speech-audio#Design rules|SPE-07]], [[04-speaking-fluency#Design rules|SPK-23]]).
- **Network `speechSynthesis` voices**, such as `Google español`, Edge's "Online (Natural)" voices and Android `-network` voices. They need the network and are filtered out ([[12-browser-speech-audio#Design rules|SPE-03, SPE-04]]).
- **Browser Prompt APIs** (Gemini Nano in Chrome, Aion in Edge). They run locally, but the browser downloads the model from its vendor, and they exist only on high-end desktops (D9; [[13-architecture-ai#Design rules|ARC-24]]).
- **CDN-loaded models and runtimes**, such as the Hugging Face Hub and WebLLM's default URLs. Every path is rewritten to the app's origin ([[13-architecture-ai#Design rules|ARC-18]]).

## Data, privacy, offline, accessibility and mobile

### Privacy

- No account, no personal data collected, and no analytics, telemetry, crash reporting or push messages ([[09-app-teardown#Design rules|APP-16]], [[10-motivation-habits#Design rules|MOT-12]]).
- A meta Content-Security-Policy sets `connect-src 'self'` and `media-src 'self' blob:`. A CI network audit of a full session, covering playback, synthesis, recognition and the language model, must find zero requests to other hosts ([[12-browser-speech-audio#Design rules|SPE-29]], [[13-architecture-ai#Design rules|ARC-18]], [[14-content-licensing-qa#Design rules|CON-07]]). The only external URLs are plain links on the Credits screen.
- Personal content stays in IndexedDB: plans, vision scenes, "Mi vida" sentences, recordings, mission logs, partner ratings and facts shared with characters. A backup includes recordings and personal notes only if the learner ticks a box.
- Restore links carry their payload only in the URL fragment, which never reaches the server, and remove it before rendering. A browser that syncs history could still store it, so the file and QR paths are offered as the fully private routes ([[13-architecture-ai#Design rules|ARC-11]], [[13-architecture-ai#Conflicts and open questions|architecture conflicts]]).
- No research or pilot export exists until `research/00-synthesis.md` records a decision (D27).
- All storage names start with `learn-spanish-`, and no service worker sits at the github.io root. The production origin is fixed before the first public release ([[13-architecture-ai#Design rules|ARC-02]], D28). Project sites of one github.io owner share an origin and could read each other's storage. The app stores no secrets, and the privacy page says so.

### Offline and storage

- The app installs as a PWA. The shell is precached (2 MiB or less compressed). Unit packs and their audio are cached on first use, and models only after an explicit download ([[13-architecture-ai#Design rules|ARC-04, ARC-17]]).
- Updates never activate on their own. "Update ready" appears between exercises and applies on tap or at the next cold start ([[13-architecture-ai#Design rules|ARC-03]]).
- `persist()` is requested after the first lesson and after install ([[13-architecture-ai#Design rules|ARC-07]]). Safari-tab learners on iOS see the 7-day deletion explainer at most weekly ([[13-architecture-ai#Design rules|ARC-09]]).
- Backups use one payload: a header with format, schema version and SHA-256, and a body compressed with `deflate-raw` and encoded base64url. It is saved as `.txt` so the share sheet accepts it, offered as a restore link while it fits in 32,768 characters, and from v2 as QR frames of at most 666 bytes ([[13-architecture-ai#Design rules|ARC-10, ARC-11, ARC-13]]). A near-B1 log with every event field is about 1 MB compressed, so the file is the main path for long-time learners ([[13-architecture-ai#Findings|architecture findings]]).
- An import checks format, schema and hash, shows counts and the date range, and offers merge (union of events, then full replay) or replace, with a one-tap undo for 7 days ([[13-architecture-ai#Design rules|ARC-12]]).
- Backup reminders appear at session end ([[13-architecture-ai#Design rules|ARC-08]]), and every storage write handles a full disk with a visible message and an export offer ([[13-architecture-ai#Design rules|ARC-05]]).

### Accessibility

- WCAG 2.2 AA on every route ([[13-architecture-ai#Design rules|ARC-28]]): `lang="es-MX"` on every Spanish span so screen readers switch voice; feedback in a `role="status"` region with an icon and words, never colour alone; a tap alternative for every drag; no horizontal scroll at 320 CSS pixels; targets of at least 24 by 24 pixels, and 44 by 44 for accent keys and main buttons.
- Every timed task has off, adjust and extend controls. Fluency drills keep their time budget by default because time pressure is the treatment. A learner who switches it off gets an untimed drill, and its fluency measures are labelled untimed (D8; [[13-architecture-ai#Conflicts and open questions|architecture conflicts]]).
- Every clip has captions and a transcript, and the "Transcripts always available" setting serves deaf and hard-of-hearing learners (D20).
- Reduced motion is respected, and no decorative motion runs while audio plays ([[11-story-games-edutainment#Design rules|GAM-06]]).
- CI axe scans report zero serious or critical issues, and a manual keyboard and screen reader pass is logged per release ([[13-architecture-ai#Design rules|ARC-28]]).

### Mobile first, light and dark

- Screens are designed at 360 by 800 first, then 1280 by 800 ([[13-architecture-ai#Design rules|ARC-30]]). A bottom tab bar sits within thumb reach, with one primary action per screen.
- The first load fits a mid-range Android phone: at most 365 KiB of compressed JavaScript and 730 KiB in total, with LCP of 2.5 seconds or less, INP of 200 ms or less and CLS of 0.1 or less. Answer feedback renders within 100 ms under 4x CPU throttling ([[13-architecture-ai#Design rules|ARC-29]]).
- Download sizes are always shown. Models carry a Wi-Fi advisory, and "Download the next 3 chapters" prepares for travel.
- Light and dark themes follow `prefers-color-scheme`, with a manual switch. Both are contrast-checked. The pitch overlay and karaoke highlight use colours tested in both themes plus a second cue (a solid learner line against a dashed model line), never colour alone.

## Architecture

### Hosting constraints

GitHub Pages serves static files with no custom headers (so no COOP or COEP), at most 1 GB per site, files under 100 MiB and a soft 100 GB of bandwidth per month. Deep links need hash routes, and Vite needs `base: '/learn-spanish/'` ([[13-architecture-ai#Findings|architecture findings]], [[13-architecture-ai#Design rules|ARC-01]]). Large model weights live in a second project repository on the same origin, each repository kept under 900 MB ([[13-architecture-ai#Design rules|ARC-19]], [[12-browser-speech-audio#Design rules|SPE-28]]).

### Stack

- Vite and TypeScript in strict mode. The UI uses Preact with signals. The notes set the JavaScript budget but name no UI library; Preact fits the budget, and a heavier framework would consume it ([[13-architecture-ai#Design rules|ARC-29]]).
- ts-fsrs 5.4.2, idb for IndexedDB, and vite-plugin-pwa with its prompt-based update flow.
- From v2, transformers.js and ONNX Runtime Web, with every file served locally. From v3, WebLLM with a custom `appConfig`.
- Vitest with fake-indexeddb, Playwright and axe for tests.
- Every dependency is pinned to an exact version at least 14 days old ([[13-architecture-ai#Findings|architecture findings]]). The architecture note's verifier found that its first picks for Playwright and fake-indexeddb broke that rule, so the starting pins are 1.65.1 and 6.2.8.

### Modules

Pure modules hold no DOM code and are unit-tested in Node. The build validators reuse the same checker, coverage and lexicon code, so the app and the build always agree.

| Module | Job | Runs in | Key rules | Release |
|---|---|---|---|---|
| shell | Hash routes, layout, themes, update prompt | Main thread | [[13-architecture-ai#Design rules\|ARC-01, ARC-03]] | v1 |
| content | Load core and unit packs, cache per unit | Main thread and service worker | [[13-architecture-ai#Design rules\|ARC-04]] | v1 |
| store | Event log, projections, schema migrations | Main thread | [[13-architecture-ai#Design rules\|ARC-05, ARC-06]] | v1 |
| scheduler | ts-fsrs wrapper, card directions, grade mapping, replay | Pure | [[01-memory-science#Design rules\|MEM-02 to MEM-06]] | v1 |
| planner | Session composition, strand engine, adaptation | Pure | [[02-sla-evidence#Design rules\|SLA-01]], [[01-memory-science#Design rules\|MEM-22, MEM-23]] | v1 |
| exercises | Item renderers and feedback flows | Main thread | [[01-memory-science#Design rules\|MEM-08]], [[02-sla-evidence#Design rules\|SLA-09]] | v1 |
| checker | Normalization, accent classes, typo tolerance | Pure | [[13-architecture-ai#Design rules\|ARC-25, ARC-26]], [[01-memory-science#Design rules\|MEM-29]] | v1 |
| dialogue | Scenario state machines, intent matching, support levels | Pure | [[04-speaking-fluency#Design rules\|SPK-17, SPK-20]], [[13-architecture-ai#Design rules\|ARC-16]] | v1 |
| story | Episode player, branches, captions, notebook | Main thread | [[11-story-games-edutainment#Design rules\|GAM-09 to GAM-12]] | v1 |
| audio | Playback, rate, audio session, Opus fallback | Main thread | [[12-browser-speech-audio#Design rules\|SPE-05, SPE-06, SPE-26, SPE-27]] | v1 |
| recorder | PCM capture and playback copy | AudioWorklet | [[12-browser-speech-audio#Design rules\|SPE-15 to SPE-17]] | v1 |
| voices | Local `speechSynthesis` picker | Main thread | [[12-browser-speech-audio#Design rules\|SPE-02 to SPE-04]] | v1 |
| learner | Skill estimates, met and known sets, coverage | Worker | [[13-architecture-ai#Design rules\|ARC-15]], [[05-vocabulary-chunks#Design rules\|VOC-04]], [[15-assessment-progress#Design rules\|ASM-07]] | v1 |
| progress | Can-dos, profile, probes, weekly log | Main thread | [[15-assessment-progress#Design rules\|ASM-12, ASM-14, ASM-30]] | v1 |
| habits | Weekly ring, plans, calendar file, comeback | Main thread | [[10-motivation-habits#Design rules\|MOT-06 to MOT-12]] | v1 |
| backup | Export, restore link, merge, undo | Main thread | [[13-architecture-ai#Design rules\|ARC-10 to ARC-12]] | v1 |
| capability | Feature detection and device benchmarks | Main thread | [[12-browser-speech-audio#Design rules\|SPE-09]], [[13-architecture-ai#Design rules\|ARC-20]] | v1 basic, v2 full |
| pitch | YIN tracking and syllable alignment | AudioWorklet | [[12-browser-speech-audio#Design rules\|SPE-18]] | v2 |
| fluency | Syllable nuclei and pause metrics | Worker | [[04-speaking-fluency#Design rules\|SPK-07]], [[15-assessment-progress#Design rules\|ASM-17]] | v2 |
| asr | Whisper and voice activity detection | Worker | [[12-browser-speech-audio#Design rules\|SPE-08 to SPE-13]] | v2 |
| qr | QR frame encoding and decoding | Lazy-loaded | [[13-architecture-ai#Design rules\|ARC-13]] | v2 |
| optimizer | FSRS weight fitting | Worker | [[01-memory-science#Design rules\|MEM-05]] | v2 if feasible (D2) |
| llm | WebLLM, turn validator, dialogue director | Worker | [[13-architecture-ai#Design rules\|ARC-19 to ARC-23]] | v3 |
| gop | Phone-level scoring | Worker | [[12-browser-speech-audio#Design rules\|SPE-14]] | v3 |

### Data model

All learner data is one append-only event log in IndexedDB. Every event is immutable and carries a random UUID, an epoch-millisecond time, the app version and a schema version, and each graded answer is committed in its own transaction before the next item renders ([[13-architecture-ai#Design rules|ARC-06]]). Everything else is a projection that can be rebuilt from the log. Two devices merge by taking the union of events by id and replaying ([[13-architecture-ai#Design rules|ARC-12]]).

| Event | Key fields | Feeds |
|---|---|---|
| review | item, card, rating, response time, answer, check result, hint used | FSRS card states, learner model |
| attempt | task or can-do, outcome, conditions met, unseen content, free spoken response | Can-do status, gates |
| session | start, end, size, minutes per strand | Weekly ring, strand engine, time view |
| exposure | item, source (episode, library, lookup) | Recurrence counts, met set |
| error | category, wrong form, corrected form, source | Error notebook, scheduled retrieval |
| prediction | episode, option, correct | Scheduling of the items that carried the answer |
| choice | episode, node, option | Story state, register consequences |
| mission | mission, minutes, partner type, outcome | Passport, output strand |
| conversation | minutes, partner type, partner ratings | Profile, B1 milestone |
| input_log | minutes, kind | Input strand |
| plan | if-then plan, obstacle plan, weekly target, vision scenes | Home screen, calendar file |
| override | item, accepted answer | Answer-key issue list |

Projections hold card states, can-do states, skill estimates, the met and known sets, error rates and the weekly ring. Recordings are blobs in their own store, outside the log. localStorage holds only UI preferences under 4 KiB ([[13-architecture-ai#Design rules|ARC-05]]). An example review event:

```json
{
  "type": "review",
  "id": "5b0c2f9e-7d41-4c3a-9a57-0e2d1c8b6f10",
  "ts": 1798000000000,
  "item": "lex.camion",
  "card": "en_es_typed",
  "rating": "hard",
  "ms": 5400,
  "answer": "camion",
  "check": "accent_note",
  "app": "1.0.0",
  "schema": 1
}
```

### Content format

Authors write YAML under `content/src`. The build compiles it into static JSON packs: `packs/core.json` (lexicon, accent classes, can-do catalogue, error taxonomy) and one pack per unit (unit metadata, items, lessons, dialogue graphs, episode scripts, mission, tests). Audio lives under `audio/` with content-hashed names, images under `img/` as SVG, and the audio manifest and `credits.json` beside them. The examples below are illustrative.

A unit header:

```json
{
  "id": "u1-2",
  "milestone": "M1",
  "chapter": "1.2",
  "title": "¿A qué te dedicas?",
  "situation": "A podcast interview for new neighbors",
  "cefr": ["Overall spoken interaction, A1"],
  "pcic": ["1.2", "1.3"],
  "anchor_task": {
    "goal": "Answer 3 questions about your work or studies, and find out what Itzel studies",
    "pass": "3 of 3 answers understood and Itzel's subject named"
  },
  "chunks": ["chunk.trabajo-en", "chunk.estudio", "chunk.a-que-te-dedicas"],
  "grammar": ["g.present-regular-singular"],
  "episodes": ["ep.1-2a", "ep.1-2b"],
  "mission": "mis.u1-2"
}
```

A lexical item:

```json
{
  "id": "lex.camion",
  "kind": "lexeme",
  "lemma": "camión",
  "article": "el",
  "pos": "noun",
  "gloss_en": "bus (Mexico)",
  "freq_rank": 1850,
  "cognate": "none",
  "variety": "es-MX",
  "variants": [
    { "form": "autobús", "tag": "es-419", "accept": true },
    { "form": "guagua", "tag": "caribe", "use": "recognition" }
  ],
  "accent_critical": false,
  "collocations": ["tomar el camión", "la parada del camión"],
  "scene": "en la parada",
  "image": "img/camion.svg",
  "cards": ["audio_meaning", "text_meaning", "en_es_typed"],
  "audio": [
    { "voice": "v-chuy", "src": "audio/3f9c1e7a.webm" },
    { "voice": "v-lupe", "src": "audio/b20d44c1.webm" },
    { "voice": "v-human-02", "src": "audio/7e10aa93.webm" }
  ],
  "provenance": {
    "source_id": "gen-0412",
    "source_url": "content/src/u2-3.yaml",
    "creator": "learn-spanish authors",
    "license": "CC-BY-SA-4.0",
    "retrieved": "2027-02-01",
    "dump_sha256": "none (original content)",
    "modified": "no"
  },
  "review": { "native": { "reviewer": "r-02", "date": "2027-02-03" }, "mqm": [] }
}
```

A dialogue node, in which doña Lupe uses tú and expects usted back:

```json
{
  "id": "dlg.u0-1.n03",
  "speaker": "lupe",
  "register": "tu",
  "learner_register": "usted",
  "text": "¡Buenos días! ¿Cómo te llamas?",
  "audio": "audio/91be04d2.webm",
  "words": [["Buenos", 0.12, 0.41], ["días", 0.41, 0.78], ["Cómo", 0.95, 1.21], ["te", 1.21, 1.30], ["llamas", 1.30, 1.74]],
  "expect": {
    "success": "give_name",
    "intents": [{ "id": "give_name", "patterns": ["me llamo {name}", "soy {name}", "mi nombre es {name}"] }],
    "on_unclear": "dlg.u0-1.n03-repair",
    "on_english": "dlg.u0-1.n03-es"
  },
  "support": {
    "scripted": ["Me llamo {name}. Mucho gusto.", "Soy {name}. ¿Y usted?"],
    "cued": ["me llamo", "mucho gusto"]
  },
  "targets": ["chunk.me-llamo", "chunk.mucho-gusto"]
}
```

The repair node says *¿Perdón? ¿Cómo te llamas?*, and the English node says *¿En español, por favor?*

### The content studio

The studio is the build-time half of the app. It runs on the developer machine and ships nothing but its outputs ([[14-content-licensing-qa#Findings|licensing findings]]).

1. **Fetch.** Download the pinned dumps named in `sources.lock` and verify their SHA-256: Tatoeba, kaikki, FrequencyWords, the RLA-ES es_MX Hunspell dictionary, LanguageTool with its Spanish n-grams, and the model weights for TTS, QA and drafting. This is the only step that touches the network ([[14-content-licensing-qa#Design rules|CON-08]]).
2. **Extract and filter.** Apply the licence allowlist, the native-owner filter for Tatoeba and the variety lint ([[14-content-licensing-qa#Design rules|CON-02, CON-09, CON-10, CON-20]]).
3. **Draft.** A local open-weight model with no output conditions, such as an Apache-2.0 model, drafts dialogues, stories and exercises. Each item records the model, version, quantization and prompt hash. Prompts never name copyrighted works ([[14-content-licensing-qa#Design rules|CON-28, CON-29]]).
4. **Validate, cheapest first.** Schema and provenance ([[14-content-licensing-qa#Design rules|CON-01]]); punctuation pairing, RAE spelling, no dashes, the variety lint ([[07-spanish-syllabus#Design rules|SYL-06]]); Hunspell and the kaikki lexicon ([[14-content-licensing-qa#Design rules|CON-22]]); the app's own conjugator checked against kaikki ([[14-content-licensing-qa#Design rules|CON-14]]); LanguageTool on localhost ([[14-content-licensing-qa#Design rules|CON-21]]); a reviewer-model pass in a fresh context with MQM spans and a blind back-translation ([[14-content-licensing-qa#Design rules|CON-23]]); seeded-error calibration ([[14-content-licensing-qa#Design rules|CON-24]]); the project's `spanish-reviewer` and `pedagogy-reviewer` gates; and native review of 100% of core items ([[14-content-licensing-qa#Design rules|CON-25, CON-26]], [[09-app-teardown#Design rules|APP-17]]).
5. **Pedagogy checks.** Coverage ([[05-vocabulary-chunks#Design rules|VOC-04]]), cue-only structured input ([[06-grammar-acquisition#Design rules|GRM-04]], [[02-sla-evidence#Design rules|SLA-06]]), tense profile ([[06-grammar-acquisition#Design rules|GRM-14, GRM-15]]), recurrence counts ([[05-vocabulary-chunks#Design rules|VOC-05]], [[11-story-games-edutainment#Design rules|GAM-09]]), frequency and chunk shares and the B1 inventory ([[05-vocabulary-chunks#Design rules|VOC-01, VOC-02, VOC-19]]), articles on nouns ([[06-grammar-acquisition#Design rules|GRM-01]]), false-friend glosses ([[05-vocabulary-chunks#Design rules|VOC-16]]), images nameable by 2 of 2 reviewers ([[05-vocabulary-chunks#Design rules|VOC-10]]), the translation cap ([[06-grammar-acquisition#Design rules|GRM-22]]) and B1 can-do coverage ([[07-spanish-syllabus#Design rules|SYL-29]]).
6. **Voice.** The audio pipeline above.
7. **Attribute.** Generate `credits.json`, the Credits screen, per-item Source details and REUSE metadata ([[14-content-licensing-qa#Design rules|CON-03 to CON-06]]).
8. **Ship.** Check the size budget, check that nothing points to another origin, and run `reuse lint` ([[14-content-licensing-qa#Design rules|CON-07]]).

Native reviewers work in an offline reviewer mode: a hidden route that loads a review bundle, plays each item's audio exactly as learners hear it, and exports MQM annotations as a file. No backend and no account are involved ([[14-content-licensing-qa#Ambitious ideas|licensing ideas]]).

### Budgets

| Budget | Limit | Rules |
|---|---|---|
| App shell precache | 2 MiB compressed or less | [[13-architecture-ai#Design rules\|ARC-04]] |
| First load | 365 KiB compressed JavaScript, 730 KiB total | [[13-architecture-ai#Design rules\|ARC-29]] |
| Model files | Chunks of 50 MiB or less; 450 MB or less per model | [[12-browser-speech-audio#Design rules\|SPE-28]], [[13-architecture-ai#Design rules\|ARC-19]] |
| Each published repository | 900 MB or less | [[12-browser-speech-audio#Design rules\|SPE-28]], [[14-content-licensing-qa#Design rules\|CON-07]] |
| Audio | About 11 MB per hour. The v1 slice is estimated at 4 hours (about 45 MB); the full course aims at about 50 hours (about 550 MB) | [[12-browser-speech-audio#Findings\|audio findings]] |
| Main repository at B1 | Shell, packs, about 550 MB of audio and Whisper tiny and base (about 120 MB) | [[13-architecture-ai#Design rules\|ARC-19]] |
| Second repository | Whisper small (about 249 MB) and the language model (about 290 MB) | [[13-architecture-ai#Design rules\|ARC-19]] |

Bandwidth is the tighter limit. At 100 GB a month, about 1,000 learners fetching Whisper base plus a month of audio would use it all, so lazy loading and caching are mandatory ([[12-browser-speech-audio#Conflicts and open questions|audio conflicts]]). From v3, models can be sideloaded from local disk and checked by hash ([[13-architecture-ai#Ambitious ideas|architecture ideas]]).

### Testing

CI runs Vitest with fake-indexeddb: the answer checker against at least 200 golden cases covering every accent class, migrations from every past schema version, FSRS replay equality, the voice picker against mocked voice lists, and the validators. Playwright runs on Chromium, Firefox and WebKit at 360 by 800 and 1280 by 800: an offline lesson, the update flow from build N to N+1, export then wipe then import equality, a network audit that fails on any off-origin request, and every scenario with `navigator.gpu` deleted ([[13-architecture-ai#Design rules|ARC-16, ARC-30]], [[12-browser-speech-audio#Design rules|SPE-04]]). Service worker checks run only in Chromium, where Playwright supports them. Axe scans and Lighthouse budgets run on every build. Each release logs a manual pass on a real iPhone, including the silent switch ([[12-browser-speech-audio#Design rules|SPE-06]]).

## Release plan

### v1, the MVP with the full engine and the first slice of the curriculum

**In v1, the engine:**

1. Static PWA: Vite and TypeScript, base path `/learn-spanish/`, hash routes, fixed manifest `id`, `scope` and `start_url`, a service worker with a prompt-based update, and offline use after the first visit ([[13-architecture-ai#Design rules|ARC-01 to ARC-04]]).
2. Phone-first layout at 360 pixels with a desktop layout, light and dark themes, and WCAG 2.2 AA ([[13-architecture-ai#Design rules|ARC-27, ARC-28]]).
3. Progress store: the IndexedDB event log with derived states, schema migrations, quota handling and the persistence request ([[13-architecture-ai#Design rules|ARC-05 to ARC-07]]).
4. Export and restore: the `.txt` backup, the share sheet, the fragment restore link while it fits, merge or replace with a 7-day undo, and backup reminders ([[13-architecture-ai#Design rules|ARC-08, ARC-10 to ARC-12]]).
5. FSRS review engine: ts-fsrs 5.4.2 with default weights, all card directions, verb pattern cards, contrast sets, performance-based grades, re-queueing, the 04:00 day boundary and the weekly calibration card ([[01-memory-science#Design rules|MEM-01 to MEM-04, MEM-06 to MEM-30]], [[05-vocabulary-chunks#Design rules|VOC-25]]).
6. Core session loop: minimum, short, standard and long sessions, the four-strand engine with replay days, the accuracy band and floor, the review-budget release cap, comeback sessions and fresh starts (D4, D5, D6).
7. Accent-aware answer checking: the folding table, `accent_critical` classes for the v1 lexicon, ñ as a letter, typo tolerance, homophone and variant acceptance, and on-screen accent keys ([[13-architecture-ai#Design rules|ARC-25 to ARC-27]], D3).
8. Local pre-generated audio: every curriculum line as Opus WebM from audited voices, 3 voices per core item, karaoke captions, slow-down to 0.85 and 0.75, iOS audio session handling and the WASM Opus fallback ([[12-browser-speech-audio#Design rules|SPE-01, SPE-05, SPE-06, SPE-19 to SPE-27]]).
9. Record-and-compare with local recordings, 30-day retention and pinned first attempts, plus storage of the optional English baseline for v2's fluency mirror ([[12-browser-speech-audio#Design rules|SPE-15 to SPE-17]]).
10. Local `speechSynthesis` for learner-typed sentences only, with the voice picker and its tests ([[12-browser-speech-audio#Design rules|SPE-02 to SPE-04]]).
11. Modes: learn path; review engine; scripted conversation partner with tap, cued and typed turns and spoken rehearsal; story player with branches and the story notebook; library with coverage badges, glosses, dictation, decoding tasks and the outside input log; missions with logging and the partner check; the error notebook with categories and scheduled retrieval; progress views.
12. Pronunciation lab, first part: HVPT identification for the M0 contrasts (stress, vowels, tap and trill) with at least 4 human talkers and held-out tests, the stress detective, and record-and-compare (D10; [[03-listening-pronunciation#Design rules|LIS-01 to LIS-10, LIS-12, LIS-27, LIS-28]]). Production tests of contrasts ([[03-listening-pronunciation#Design rules|LIS-11]]) need recognition and come in v2.
13. Progress: can-dos on the home screen, the weekly ring, the session summary and weekly log, four skill profiles, the situation passport, delayed unit probes, then-and-now recordings and the separate time view ([[10-motivation-habits#Design rules|MOT-18 to MOT-20]], [[09-app-teardown#Design rules|APP-01]], [[15-assessment-progress#Design rules|ASM-12, ASM-30]]).
14. Motivation: vision scenes, if-then and obstacle plans, the calendar file, "why this works" lines, game-layer switches, the motivation page and the copy linters ([[10-motivation-habits#Design rules|MOT-04, MOT-05, MOT-10 to MOT-13, MOT-15, MOT-24, MOT-26 to MOT-28]]).
15. The Credits screen and per-item Source details ([[14-content-licensing-qa#Design rules|CON-04, CON-05]]).
16. A basic capability check: microphone, Opus playback, AudioWorklet, local voices and persistence state.
17. The content studio, its validators and the offline reviewer mode, for the v1 content.
18. CI: Vitest, Playwright on three engines at two sizes, axe, the network audit and Lighthouse budgets, plus a manual iOS pass per release ([[13-architecture-ai#Design rules|ARC-29, ARC-30]]).

**In v1, the curriculum slice:**

19. M0, the sounds and spelling level: 4 units (prologue chapters 0.1 to 0.4), 150 receptive lemmas with their chunks, the sound-letter map, the stress rule, ¿ and ¡, numbers 0 to 20, the deconstruction screen, the first cognate patterns, and the M0 check ([[07-spanish-syllabus#Design rules|SYL-03, SYL-04]], [[08-methods-teardown#Design rules|MTH-24]]).
20. M1, the first A1 units: 5 units (Season 1 chapters 1.1 to 1.5), up to 400 receptive lemmas. Each unit has its story chapter of 2 episodes, scripted dialogues, an information-gap quest, a personal script task, a unit test, a place-out test and a mission.
21. One human-conversation prep pack, after the fifth unit ([[04-speaking-fluency#Design rules|SPK-22, SPK-27]]).
22. Content release gates: 100% native review of core items, the voice audit, round-trip audio QA, game playtests for every v1 game type, and licence and REUSE checks ([[14-content-licensing-qa#Design rules|CON-25]], [[12-browser-speech-audio#Design rules|SPE-23, SPE-25]], [[11-story-games-edutainment#Design rules|GAM-17, GAM-25]]).

**Out of v1:**

- On-device speech recognition, voice activity detection, the intelligibility probe, spoken dialogue turns, spoken speed-runs and elicited imitation.
- The pitch mirror, shadowing and delayed echo, the fluency mirror and 4/3/2 drills.
- The optional language model partner. Browser Prompt APIs are never in the default build.
- Full adaptive placement and the yes/no known-words test. v1 offers only the M0 check and unit place-out tests.
- The FSRS weight optimizer.
- QR transfer and the camera beam.
- Curriculum M2 to M7, the A1, A2 and B1 gates, regional recognition units, Seasons 2 and 3, and songs (D25).
- Hands-free audio lessons, sentence mining, imported outside texts, caption fading and due-word weaving.
- Confidence bets, the 14-day calibration view, error recurrence analytics and the glass-box learner model.
- Pair mode, escape rooms, whodunit cases, the eavesdropping layer and the learner-written finale.
- Any research or pilot export (D27).

### v2, hear and speak, with A1 complete and A2

- Content: M2 (the rest of Season 1 and the A1 gate) and M3 to M5 (Season 2 and the A2 gate), the first regional recognition units, songs with human performers, and recap episodes.
- On-device recognition after the learner-recording pilot: Whisper tiers, voice activity detection, phoneme-space comparison, spoken dialogue turns, chunk speed-runs and the intelligibility probe ([[12-browser-speech-audio#Design rules|SPE-08 to SPE-13]]).
- The pitch mirror, delayed echo and shadowing, and the melody contrasts of the A1 gate ([[03-listening-pronunciation#Design rules|LIS-15, LIS-20]], [[07-spanish-syllabus#Design rules|SYL-24]]).
- The fluency mirror against the English baseline, 4/3/2 on air, engineered breakdowns, *Adivina qué es*, and the full strategy kit ([[04-speaking-fluency#Design rules|SPK-02 to SPK-15]]).
- Assessment: adaptive placement, the known-words range, elicited imitation as a trend, calibration views, error recurrence and retirement, and confidence bets ([[15-assessment-progress#Design rules|ASM-01 to ASM-23]]).
- Engine: the FSRS optimizer if feasible (D2), QR frames, the glass-box learner model, sentence mining, caption fading, due-word weaving and hands-free audio walks.
- A pilot export, only if D27 is resolved.

### v3, talk freely, up to B1

- Content: M6 and M7, Season 3, the B1 gate, the conversational B1 milestone, the dialect passport and the SIELE-shaped checkpoint.
- The optional on-device language model partner with its validator and director, characters who remember, weights in the second same-origin repository, and sideloaded models (D29).
- Phone-level verdicts on desktop as an opt-in, and research on tap, trill and VOT detectors.
- Whodunit cases, the eavesdropping layer, archive escape rooms, the learner-written season finale, pass-the-phone pair mode, the camera beam transfer and a portfolio export.

## Success metrics

The app has no telemetry. Learner metrics are computed on the device and shown to the learner. App metrics come from CI, release checklists, playtests and pilots with consenting participants.

### For the learner

| Metric | How it is measured on the device | Target | Rules |
|---|---|---|---|
| Verified can-dos | Passed on unseen content on 2 days, one free spoken response | All of a milestone's can-dos before its gate | [[15-assessment-progress#Design rules\|ASM-12]] |
| Delayed recall | 10 items sampled 21 to 35 days after each unit | 80% or more, and within 10 points of immediate accuracy (anchor) | [[15-assessment-progress#Design rules\|ASM-30]] |
| Scheduler calibration | Observed recall against desired retention | Within 3 points of 0.90 after 1,000 reviews (anchor) | [[01-memory-science#Design rules\|MEM-03]] |
| Known lemmas | Correct recall on 3 separate days, one at least 7 days after introduction | 150, 750, 1,750 and 3,000 at M0, A1, A2 and B1 | [[07-spanish-syllabus#Design rules\|SYL-19]], D14 |
| Natural-speed listening | Checkpoints with unseen Latin American voices at 1.0x | 70% or more at B1 | [[15-assessment-progress#Design rules\|ASM-19, ASM-26]] |
| Speaking fluency | Speech rate, mean length of run, mid-clause pauses on the same task type | Rising trend against the learner's own baseline; no fixed norm | [[15-assessment-progress#Design rules\|ASM-17]] |
| Error categories | Rate per 100 opportunities, rolling 4 weeks | Categories retired over time | [[15-assessment-progress#Design rules\|ASM-22]] |
| Human conversation | Logged conversations with partner ratings | 5 of 10 minutes or more over 3 weeks; the last 3 rated 6 or more of 9 | [[15-assessment-progress#Design rules\|ASM-26]] |
| Consistency | Weeks that met the learner's own target | Shown as a habit view, never as proficiency | [[10-motivation-habits#Design rules\|MOT-06]] |
| Balance | Minutes per strand | Each strand within its weekly target | [[02-sla-evidence#Design rules\|SLA-01]], [[15-assessment-progress#Design rules\|ASM-15]] |

Targets marked anchor are starting values for pilot calibration, not research values.

### For the app

| Area | Metric | Target | Rules |
|---|---|---|---|
| Privacy | Off-origin requests in a full session | Zero | [[12-browser-speech-audio#Design rules\|SPE-29]] |
| Reliability | Offline lesson, update from build N to N+1, export then wipe then import | All pass on three engines | [[13-architecture-ai#Design rules\|ARC-03, ARC-30]] |
| Performance | First-load size, Core Web Vitals, feedback latency | Within the first-load and latency budgets | [[13-architecture-ai#Design rules\|ARC-29]] |
| Accessibility | Axe serious and critical issues; manual pass | Zero; logged per release | [[13-architecture-ai#Design rules\|ARC-28]] |
| Spanish quality | Native review coverage of core items; major or critical errors in sampled batches | 100%; 1% or less | [[14-content-licensing-qa#Design rules\|CON-25, CON-26]], [[09-app-teardown#Design rules\|APP-17]] |
| Licensing | Off-allowlist licences; `reuse lint` | Zero; pass | [[14-content-licensing-qa#Design rules\|CON-02, CON-03]] |
| Audio | Voice audit; round-trip QA; human spot-checks | 28 of 30 and no θ or ʎ; pass; 5% per voice | [[12-browser-speech-audio#Design rules\|SPE-23, SPE-25]] |
| Games | Delayed recall against a plain drill (10 adults); enjoyment (5 adults) | Not worse; 3 of 5 rate 4 or more | [[11-story-games-edutainment#Design rules\|GAM-17, GAM-25]] |
| Recognition (v2) | Human-rated pilot on learner recordings | Agreement good enough to name words; elicited imitation at r of 0.80 or more before any level claim | [[15-assessment-progress#Design rules\|ASM-18]] |
| Content | Learning curves per skill tag from pilot data | Tags whose error rate does not drop 10 points over 10 opportunities go to content review | [[15-assessment-progress#Design rules\|ASM-27]] |
| Efficacy | Pilot results | Reported for everyone who started, with dropouts, a delayed measure and a speaking measure | [[09-app-teardown#Design rules\|APP-15]], [[02-sla-evidence#Design rules\|SLA-21]] |

The project's north star is verified spoken can-dos per learner, measured on unseen content after a delay and reported for everyone who starts a pilot.

## Decision register

Rows marked "yes" depart from a design rule and need a recorded reason in `research/00-synthesis.md`.

| ID | Conflict | Decision | Why | Record |
|---|---|---|---|---|
| D1 | FSRS-6 or FSRS-7 | FSRS-6 through ts-fsrs 5.4.2 | FSRS-7 predicts better, but its package is new, has a new API and declares Node 24 or later. Switch only after an offline replay beats FSRS-6 ([[01-memory-science#Design rules\|MEM-02, MEM-30]]). | no |
| D2 | On-device optimizer against static hosting | Default weights in v1. From v2, optimize only if a non-threaded build runs without cross-origin isolation; never inject headers with a service worker | Pages cannot send COOP or COEP, and header-injecting workers have reported reload loops ([[13-architecture-ai#Conflicts and open questions\|architecture conflicts]]). The 1,000-review threshold of [[01-memory-science#Design rules\|MEM-05]] is a design choice and is kept. | no |
| D3 | Accent-only and typo answers: Good or Hard | Shown as correct with a note, graded Hard. Accent-critical answers are Again. Optional accents are Good. | [[01-memory-science#Design rules\|MEM-06, MEM-29]] grade minor form errors Hard. Reading "correct" in [[13-architecture-ai#Design rules\|ARC-25]] as Good would lengthen intervals for forms the learner cannot yet write. | no |
| D4 | Language-focused share at 25% against retrieval-heavy early learning | Cap of 25% from M3 over 7 days; up to 40% in M1 and M2; M0 has a sound-first template | The coverage gate leaves little input at 95% for a beginner, and retrieval and spacing carry the strongest evidence ([[02-sla-evidence#Design rules\|SLA-01]] against [[01-memory-science#Design rules\|MEM-07]], [[05-vocabulary-chunks#Design rules\|VOC-06]]) | yes |
| D5 | How many new items to release | Only while the 7-day review forecast fits the session's review block (about a quarter of daily time) | Stricter than the 70% ceiling of [[01-memory-science#Design rules\|MEM-22]] and consistent with it; it keeps D4 true over time | no |
| D6 | Comeback order against hardest-first | The first 3 trials after a gap of 2 days or more are easy; then ascending retrievability | The resolution proposed in the motivation note ([[10-motivation-habits#Design rules\|MOT-08]], [[01-memory-science#Design rules\|MEM-28]]) | no |
| D7 | Speak from day one against perception first | Whole chunks are spoken from lesson 1. Contrast-specific production waits for 2 perception sessions, with no repetition within 2.5 seconds on new contrasts. | Output evidence favors early speaking ([[02-sla-evidence#Design rules\|SLA-16]], [[04-speaking-fluency#Design rules\|SPK-01]]); the blocking effect is specific to new contrasts ([[03-listening-pronunciation#Design rules\|LIS-09, LIS-10]]) | no |
| D8 | Time pressure: no countdowns against shrinking-time drills | No timers in games. Fluency drills keep a time budget shown as a filling ring, with off and extend controls. | Time pressure is the treatment in 4/3/2, with moderate evidence ([[04-speaking-fluency#Design rules\|SPK-02, SPK-12]]); [[10-motivation-habits#Design rules\|MOT-27]] (weak) targets urgency tricks; WCAG needs the controls ([[13-architecture-ai#Design rules\|ARC-28]]) | yes |
| D9 | Browser-vendor speech and language models | Excluded from every build | They run locally but are downloaded from the vendor, not the app's origin, and the user's requirement is that everything be local ([[12-browser-speech-audio#Design rules\|SPE-07]], [[13-architecture-ai#Design rules\|ARC-24]]) | no |
| D10 | Synthetic voices in HVPT | At least 4 human talkers per contrast; synthetic voices may add training tokens but are never the held-out talker | All HVPT evidence found uses natural recordings ([[03-listening-pronunciation#Conflicts and open questions\|listening conflicts]]) | no |
| D11 | Voice counts against licence-clean voices | 3 voices per core item and 6 audited voices are v1 gates, met with human speakers if synthetic candidates fail the audit | Talker variability helps word learning ([[03-listening-pronunciation#Design rules\|LIS-25]]), and only 2 clean Latin American voices exist ([[12-browser-speech-audio#Conflicts and open questions\|audio conflicts]]) | no |
| D12 | Hours next to skill levels against no counts next to levels | Hours live on a separate time view | [[09-app-teardown#Design rules\|APP-02]] protects against dose-as-proficiency; [[09-app-teardown#Design rules\|APP-19]] is weak and its verifier flagged the clash | yes |
| D13 | Showing time to B1 | The 400 to 700 hour range is a static fact with its sources and simple arithmetic by daily time; personal projections reach at most 4 weeks | [[02-sla-evidence#Design rules\|SLA-22]] with [[15-assessment-progress#Design rules\|ASM-28]] | no |
| D14 | Which words count as known | Coverage gates use the "met" set (recalled once). Counts and claims use "known": correct recall on 3 separate days, one at least 7 days after introduction, with the inflection type taught. | Satisfies [[01-memory-science#Design rules\|MEM-01]], [[15-assessment-progress#Design rules\|ASM-07]] and [[05-vocabulary-chunks#Design rules\|VOC-03]] without locking beginners out of input | no |
| D15 | A 400-token story per unit in M0 | M0 uses picture-supported scenes at 90% coverage; [[05-vocabulary-chunks#Design rules\|VOC-23]] applies from M1 | A 150-lemma learner cannot follow 400 tokens at 98% ([[08-methods-teardown#Design rules\|MTH-20]]) | yes |
| D16 | 4 or 8 structured-input items | 8 | The stricter sibling rule wins ([[02-sla-evidence#Design rules\|SLA-05]] over [[06-grammar-acquisition#Design rules\|GRM-03]]) | no |
| D17 | Explanation length and examples | At most 120 words with 3 examples | Satisfies [[06-grammar-acquisition#Design rules\|GRM-06]], [[02-sla-evidence#Design rules\|SLA-04]] and [[07-spanish-syllabus#Design rules\|SYL-15]] at once | no |
| D18 | Options per story branch | 3 or 4 | [[11-story-games-edutainment#Design rules\|GAM-12]] (3 to 5, as corrected) and [[10-motivation-habits#Design rules\|MOT-14]] (4 or fewer) | no |
| D19 | *coche* as a Peninsular marker | Accepted with no note; content prefers *carro*; the lint treats it as style | Three verifiers found *coche* in everyday Mexican use ([[14-content-licensing-qa#Design rules\|CON-20]], [[07-spanish-syllabus#Design rules\|SYL-20]]) | no |
| D20 | Hidden transcripts against audio access | "Transcripts always available" setting; listening then reads "not measured" | WCAG 1.2.1 has no test exception for prerecorded audio ([[13-architecture-ai#Findings\|architecture findings]]) | yes |
| D21 | Word lookups as scheduler exposures | Logged as exposures for the learner model; never FSRS grades | [[01-memory-science#Design rules\|MEM-06]] bases grades on performance; the logging part of [[09-app-teardown#Design rules\|APP-07]] was not supported by its source | no |
| D22 | Scoring free spoken answers in gates | After the v2 pilot, the recognizer checks that key information came through; until validated, band claims are "provisional" and a partner check is offered | [[09-app-teardown#Design rules\|APP-03]] and [[07-spanish-syllabus#Design rules\|SYL-28]] need free speech; [[15-assessment-progress#Design rules\|ASM-18]] forbids levels from an unvalidated scorer | no |
| D23 | How far to trust the recognizer | It never lowers a grade, never judges grammar alone and never writes the error notebook. Low confidence brings an in-character repair; low confidence on an ending asks the learner to type it. | [[12-browser-speech-audio#Design rules\|SPE-13]], [[04-speaking-fluency#Design rules\|SPK-24]], [[06-grammar-acquisition#Ambitious ideas\|grammar ideas]] | no |
| D24 | Pair mode against single-player play | Cooperative only, in v3 | [[09-app-teardown#Design rules\|APP-11]] is weak; [[11-story-games-edutainment#Design rules\|GAM-04]] forbids competition | no |
| D25 | Songs in A1 | From v2, recorded by human performers | No licence-clean singing voice exists, and adult song evidence is short-term ([[11-story-games-edutainment#Conflicts and open questions\|story conflicts]]); v1 misses [[11-story-games-edutainment#Design rules\|GAM-18]] | yes |
| D26 | Streaks retain, streaks harm | No streak; a weekly target | A deliberate trade of possible retention for less guilt ([[10-motivation-habits#Design rules\|MOT-06]], [[09-app-teardown#Conflicts and open questions\|app conflicts]]) | no |
| D27 | Learning from users without telemetry | No research export until a recorded decision; earliest v2, opt-in, without recordings or free text | The project rule says the app collects no personal data ([[10-motivation-habits#Conflicts and open questions\|motivation conflicts]]) | yes |
| D28 | Shared github.io origin | Prefix all storage, keep no root worker, fix the origin before the first public release | [[13-architecture-ai#Design rules\|ARC-02]] | no |
| D29 | Which on-device language model | Qwen2.5-0.5B-Instruct first; Qwen3-0.6B after a Spanish evaluation; Llama 3.2 1B excluded | Apache-2.0, 290 MB, no file over 100 MiB; Llama 3.2 1B exceeds the 450 MB cap ([[13-architecture-ai#Design rules\|ARC-19]]) | no |
| D30 | Unscripted listening from TTS | Semi-scripted TTS with written hesitations counts toward the 30% only when a native reviewer judges it natural; human recordings are preferred | [[03-listening-pronunciation#Design rules\|LIS-22]] asks for natural hesitations and reductions that TTS may not render | no |
| D31 | Errors in free speech | Gender errors weigh less than meaning errors; cross-phrase agreement is recast only until phrase-internal agreement passes | [[06-grammar-acquisition#Design rules\|GRM-26]] and [[02-sla-evidence#Spanish-specific notes\|SLA notes]] | no |

## Risks and open questions

- **Voice supply.** Only two licence-clean, controllable Latin American synthetic voices exist. The cast, the 3-voice rule and the regional callers may need more human recording than planned (D11).
- **Recognizer validity.** Whisper's accuracy on English-accented beginner Spanish is unknown, and it may silently correct errors. Every recognition feature waits for the pilot (D23).
- **Native review capacity.** Reviewing 100% of core items, plus samples, may cost more than a solo project can pay. Seeded-error calibration makes volunteer review usable ([[14-content-licensing-qa#Conflicts and open questions|licensing conflicts]]).
- **Expressive prosody.** A radionovela needs emotion that local TTS may not deliver. The playtest enjoyment gate will show it early ([[11-story-games-edutainment#Design rules|GAM-25]]).
- **Small-model Spanish.** No evaluation exists of 0.5B to 1B models holding A1 to B1 Spanish. The validator may reject so many turns that the language model adds little, and the scripted partner is complete without it ([[13-architecture-ai#Conflicts and open questions|architecture conflicts]]).
- **Safari eviction.** A learner who studies in a Safari tab and takes a week off can lose everything. Install prompts and backups reduce the risk but cannot remove it.
- **No telemetry.** The app cannot learn from its users. Pilots and opt-in exports are slow and small (D27).
- **Bandwidth.** The soft monthly limit caps first-time model downloads at a few hundred learners. Lazy loading, caching and sideloading are the mitigations.
- **The honest number may discourage.** Showing 400 to 700 hours is right but sobering. The response is visible progress in can-dos and in what the learner can understand, not a smaller number.
