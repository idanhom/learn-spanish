# Verification of 04-speaking-fluency

## Summary

The note is sound at the source level. All 62 DOIs resolve, and authors, titles, journals, volumes, issues, pages and years match Crossref. The four arXiv preprints, the MDN page, both GitHub Docs pages, the Wood PDF, the UCL accepted manuscript and the Bibauw handle all load. No source is fabricated. The 2026 items (Hou and Min, Lee et al., Liang and Wang, Wang and Li, Pan et al., Park et al.) exist and their abstracts match what the note says.

The problems are in how some findings were carried into rules:

- Tran and Saito (2021) was misread. Their correction group got delayed metalinguistic feedback after the first telling, not correction while speaking. The lost mid-clause pause gain was a missed Bonferroni threshold, with effect sizes (d = 0.88, 0.92) close to the plain 4/3/2 group's (0.99, 0.96). The finding, the conflicts bullet and SPK-05 now say so.
- SPK-25 asked for "at least 4 weeks" of ASR feedback, but Ngo et al. (2024) define 1 to 4 weeks as short use, which showed no advantage. Corrected to at least 5 weeks.
- Suzuki and Hanzawa (2022) had 79 participants, but only 64 did the six repetitions; 15 were untrained controls. Corrected.
- The Summary called Teimouri et al.'s r = -.36 "speaking anxiety". It is all L2 anxiety. Corrected.
- Five grades were too high. SPK-07 went from strong to moderate, and SPK-14, SPK-17 and SPK-18 from moderate to weak. The Ziegler interaction finding went from strong to moderate, and the Bygate summary from moderate to weak.
- The "Project rules conflict" bullet is out of date. The project CLAUDE.md now says everything is local (no hosted APIs, models served from the app's own origin), so SPK-23 already matches the project rules and the user's local-only requirement.
- Smaller fixes: Miles and Crisp's "strongest on intentions" (the abstract compares intentions with attitudes only), Dörnyei and Chan's imagery claim, Hou and Min's text-only result (not significant), the "guided" part of "goal-oriented, guided" (Bibauw only), and the Spanish chunk analogy to De Jong and Perfetti.

All Spanish examples are correct, with the right accents, ¿ and ¡, and Latin American usage. The note was edited in place, and every change carries a "(verifier: ...)" tag. No finding or rule was deleted, and the eight H2 headings are unchanged.

Method: I read the Crossref metadata and abstracts for every DOI, plus OpenAlex and Semantic Scholar abstracts where Crossref had none. I read these full texts: Tran and Saito (UCL accepted manuscript), Hou and Min (open access, Cambridge), Ngo et al. (Cambridge), Suzuki and Hanzawa (Cambridge reader), Coupé et al. (Europe PMC) and Wood (UNB PDF). I fetched MDN and GitHub Docs live, and the arXiv records through the arXiv API.

## Claims checked

| Claim | Source | Status | Action taken |
|---|---|---|---|
| Speaking as parallel conceptualizing, formulating, articulating | Levelt 1989 (publisher description; model as summarized in Tran and Saito 2021) | partly | None (book not read) |
| Cognitive fluency vs utterance fluency | Segalowitz 2010 | unreachable | None (book not read; matches standard secondary descriptions) |
| Perceived fluency: 22 studies, 263 effect sizes; speed and pause frequency r = \|.59 to .62\|, pause duration \|.46\|, repair \|.20\|, composite \|.72 to .76\| | Suzuki et al. 2021 abstract | confirmed | None |
| Pause and speed predict untrained listeners' ratings of L2 Dutch, repairs add little | Bosker et al. 2013 abstract | confirmed | None |
| 40 Japanese learners; perceived fluency tied to mid-clause pauses, comprehensibility to articulation rate | Suzuki and Kormos 2020 abstract | confirmed | None |
| N = 32, Aptis; speed and composite measures separate A2 to B2, breakdown mainly A2 vs rest | Tavakoli et al. 2020 abstract | confirmed | None |
| L1 fluency predicts L2 fluency early on; longitudinal over 2 years | Derwing et al. 2009 abstract | confirmed | None |
| N = 51; L1-corrected syllable duration a stronger predictor | De Jong et al. 2015 abstract | confirmed | None |
| Praat script finds syllable nuclei from intensity peaks | De Jong and Wempe 2009 (abstract text quoted by citing sources) | confirmed | None (validated on Dutch corpora) |
| 250 ms pause threshold, following Bosker et al. 2013 | Tran and Saito 2021 full text | confirmed | Note added: Suzuki and Hanzawa 2022 used 200 ms |
| 35 comparisons; both instruction types large; production-based better for productive knowledge on delayed tests | Shintani et al. 2013 abstract | confirmed | None |
| Only interaction, not modified input, improved later task performance | Gass and Varonis 1994 abstract | confirmed | None |
| k = 14; interaction helps in SCMC and face to face; no significant difference between modes | Ziegler 2016 abstract | confirmed | None |
| Video or text tutoring is a real substitute; grade strong "consistent across meta-analyses" | Ziegler 2016 abstract | partly | Downgraded strong to moderate: one meta-analysis cited, no video breakdown |
| 15 studies, N = 827; durable effects; prompts beat recasts; largest on free production | Lyster and Saito 2010 abstract | confirmed | None |
| Nation 1989: 6 advanced learners; Arevart and Nation: 20 intermediate; gains within the activity only | Arevart and Nation 1991 abstract; Tran and Saito 2021 review | confirmed | None |
| 24 ESL learners; only the repetition group kept gains; repeated words mostly not topic-specific | De Jong and Perfetti 2011 abstract | confirmed | None |
| Boers (10) and Thai and Boers (20): fluency up most under shrinking time, no complexity or accuracy gain, verbatim duplication, constant time gives modest gains | Boers 2014 and Thai and Boers 2016 abstracts; Tran and Saito 2021 review | confirmed | None (Boers 2014 abstract reports fluency gains in both conditions; "most" comes from Thai and Boers and the review) |
| 36 learners, three 20-minute sessions, 4/3/2 gains generalized, d = 0.96 to 2.35 | Tran and Saito 2021 full text | confirmed | None |
| Correction group corrected "during the activity" and lost the mid-clause pause gain | Tran and Saito 2021 full text | partly | Corrected: delayed feedback after the first telling; similar effect sizes, missed only the corrected threshold |
| 32 learners, three tasks six times; speech rate to fifth, clause-final pauses to second, mid-clause to fourth, repairs after fourth | Lambert et al. 2017 abstract | confirmed | None |
| "Seventy-nine learners told the same story six times" | Suzuki and Hanzawa 2022 full text | partly | Corrected to 64 (79 including 15 untrained controls) |
| Massed practice cut pauses most, slowed articulation, raised verbatim repetition; little difference a week later | Suzuki and Hanzawa 2022 abstract and full text | confirmed | None |
| Bygate: task repetition mainly benefits fluency, mixed for complexity and accuracy | Tran and Saito 2021 | partly | Downgraded moderate to weak: one secondary source, which states only the fluency part |
| Planning: strong fluency effect, linear complexity effect, accuracy best with less detailed planning | Foster and Skehan 1996 abstract | confirmed | None |
| 31 learners of German; fluency and lexical density rise with planning; accuracy at 1 min; complexity only at 10 min | Mehnert 1998 abstract | confirmed | None |
| 22 hours, 17 vs 15 students, blind judges, chunk counts correlated with ratings | Boers et al. 2006 abstract | confirmed | None |
| 56 test-takers B1 to C1; n-gram frequency and proportion linked to articulation and mid-clause pauses; verbatim vs varied use | Tavakoli and Uchihara 2020 abstract | confirmed | None |
| Focused formulaic instruction improved fluency in a case study | Wood 2009 full text | confirmed | None (one Japanese learner, six weeks) |
| Creative automatization (1988); ACCESS methodology (2005) | Gatbonton and Segalowitz 1988 and 2005 abstracts; ACCESS expansion from secondary sources | confirmed | None |
| 40 English-speaking learners of Spanish; study abroad gains on some fluency measures; interactions with lexical access and contact hours | Segalowitz and Freed 2004 abstract | confirmed | None |
| "Fluency depends on fast word retrieval, which is trainable" | Segalowitz and Freed 2004 abstract | partly | Note added: correlational, trainability not tested |
| Definitions and taxonomies of communication strategies | Dörnyei and Scott 1997 abstract | confirmed | None |
| Strategy training can change quantity and quality of use; about 109 students; six weeks | Dörnyei 1995 abstract; secondary descriptions | partly | None (the note already lists the sample and duration as unverified) |
| 62 female EFL learners, 12 weeks; strategy group (n = 28) improved, control (n = 34) did not | Nakatani 2005 abstract | confirmed | None |
| High-proficiency students report social affective, fluency-oriented, negotiation strategies | Nakatani 2006 abstract | confirmed | None |
| 61 studies, d = 0.49; moderated by strategy type and number, context, length | Plonsky 2011 abstract | confirmed | None |
| Summary: communication strategies teachable "with a small-to-medium effect" | Plonsky 2011 abstract | partly | Note added: 0.49 is for strategy instruction in general |
| "uh" and "um" announce minor and major delays | Clark and Fox Tree 2002 (abstract as quoted by indexing sources) | confirmed | None |
| English "um" in Spanish marks the speaker as foreign; "este" keeps the floor | None cited | unsupported | None (the note already labels it an inference) |
| FLCA built from communication apprehension, test anxiety, fear of negative evaluation; FLCAS | Horwitz et al. 1986 | unreachable | None (no abstract; matches standard secondary descriptions) |
| Output-stage anxiety correlates with output tasks | MacIntyre and Gardner 1994 abstract | confirmed | None |
| 97 reports, 105 samples, N = 19,933, r = -.36, four moderator types | Teimouri et al. 2019 abstract | confirmed | None |
| Summary: "Speaking anxiety correlates about r = -.36" | Teimouri et al. 2019 abstract | partly | Corrected to "L2 anxiety" |
| FLCAS r = -.39 with general achievement (k = 59, N = 12,585); moderate for all skills | Botes et al. 2020 abstract | confirmed | None |
| Anxious learners show perfectionism; interview study | Gregersen and Horwitz 2002 abstract | confirmed | None |
| Teacher advice on low-anxiety classrooms | Young 1991 (title and metadata only) | partly | None |
| 1,746 learners; enjoyment above anxiety; supportive people; effort paid off | Dewaele and MacIntyre 2014 abstract | confirmed | None |
| WTC model; WTC as the primary goal of instruction | MacIntyre et al. 1998 abstract | confirmed | None (pyramid shape is in the full text, not the abstract) |
| Perceived competence, anxiety, motivation correlate moderately with WTC; perceived competence largest | Elahi Shirvan et al. 2019 abstract (via indexing sources) | confirmed | None (pooled r values still not retrieved) |
| 17 studies, k = 100, d = 0.58; form-focused, goal-oriented, system-guided, feedback, gamification; lower-proficiency benefits | Bibauw et al. 2022 abstract | confirmed | None |
| 16 studies, 89 effect sizes, g = .61; goal-oriented > reactive; mixed modality large, voice small; fluency large, pronunciation g = .58, accuracy n.s.; 15 of 16 under 60 learners; mostly rule-based | Hou and Min 2026 full text | confirmed | None |
| Text-only systems "the lowest" | Hou and Min 2026 full text | partly | Note added: difference not significant |
| "Goal-oriented, guided" designs work best (Summary, idea 7) | Hou and Min 2026 full text | partly | Note added: Hou and Min found no interaction-type effect and diverge from Bibauw on guidance |
| 31 studies, g = 0.608; moderated by mobile access, modality, generative AI, comparison group | Lyu et al. 2025 abstract | confirmed | None |
| 19 studies, 32 samples, N = 2,643; 0.68 learning, 0.64 affective; moderators | Lee et al. 2026 abstract | confirmed | None |
| Chatbot task interest dropped after the first task, human did not; only human-partner interest predicted course interest | Fryer et al. 2017 abstract | confirmed | None (n = 122) |
| Prior interest in human partners best predicted chatbot interest "in the next semester" | Fryer et al. 2019 abstract | partly | Note added: timing not confirmed |
| 25 studies; technological limits, novelty effect, cognitive load | Huang et al. 2022 abstract | confirmed | None |
| 112 adolescent learners, two weeks, higher WTC, lower anxiety | Tai and Chen 2023 abstract | confirmed | None |
| 105 learners, 8-week quasi-experiment vs self-directed practice; self-report; authors call for behavioral measures | Liang and Wang 2026 abstract | confirmed | None |
| Survey of 708; AI practice linked to higher human-directed WTC, lower anxiety; no causal or transfer claim | Wang and Li 2026 abstract | confirmed | None |
| 20 participants, daily 30-min VR role-plays for five days, no control group | Pan et al. 2026 abstract | partly | None (abstract describes a single-arm design but does not say "no control" outright) |
| 20 adult learners; own-voice fluent rephrasing more engaging than explicit correction | Park et al. 2026 arXiv abstract | confirmed | None (within-subject; also beat non-personalized rephrasing) |
| 14 learners; LLM game master beat control on slang phrases; preprint | Tahmasbi et al. 2025 arXiv abstract | confirmed | None |
| ChatGPT review: conversation practice as affordance, errors and over-reliance as drawbacks | Kohnke et al. 2023 abstract | partly | None (abstract names affordances and drawbacks only in general) |
| 15 studies, 38 effect sizes, g = 0.69; explicit feedback best; segmental large, suprasegmental small; short use no effect; peers beat alone; adults and intermediates | Ngo et al. 2024 abstract and full text | confirmed | Note added: short is 1 to 4 weeks, medium 5 to 8 |
| Whisper: 680,000 hours; approaches human accuracy and robustness | Radford et al. 2022 arXiv abstract | confirmed | None |
| SpeechRecognition may use a server engine by default; processLocally forces on-device; install() fetches language packs | MDN SpeechRecognition page | confirmed | None |
| WebLLM retains up to 80% of native performance | Ruan et al. 2024 arXiv abstract | confirmed | None |
| GitHub Pages: 1 GB site, 100 GB soft monthly bandwidth; files over 100 MiB blocked | GitHub Docs (both pages) | confirmed | None |
| Mental practice helps, moderated by task type and retention interval | Driskell et al. 1994 abstract | confirmed | None (effect size still unconfirmed, as the note says) |
| Self-talk ES = .48; larger for novel tasks and with training | Hatzigeorgiadis et al. 2011 abstract | confirmed | None |
| Imagined contact d = 0.35; elaboration strengthens effect | Miles and Crisp 2014 abstract | confirmed | None |
| Imagined contact "strongest on behavioral intentions" | Miles and Crisp 2014 abstract | partly | Corrected: stronger on intentions than on attitudes |
| 172 students; imagery capacity and ideal L2 self related to effort and grades | Dörnyei and Chan 2013 abstract | partly | Note added: ideal self linked to criteria; imagery linked to self-guides |
| Imagination broadens emotional resources | MacIntyre and Gregersen 2012 abstract | confirmed | None |
| Spanish has a high syllable rate relative to English | Pellegrino et al. 2011 abstract; rates as given in the 03 verification | partly | None (exact rates still in Not verified) |
| Similar information rate across languages; cross-language mean 6.63 syllables per second | Coupé et al. 2019 full text (Europe PMC) | confirmed | None |
| Spanish chunks are "the reusable, non-topic language" De Jong and Perfetti found | De Jong and Perfetti 2011 abstract | partly | Note added: analogy only |
| SPK-05: correction only after the final round | Tran and Saito 2021 full text | partly | Note added: tested design gave feedback after round 1 |
| SPK-07 graded strong | Suzuki et al. 2021; Bosker et al. 2013; De Jong and Wempe 2009 | partly | Downgraded strong to moderate |
| SPK-14 graded moderate | Nakatani 2005; Gass and Varonis 1994 | partly | Downgraded moderate to weak |
| SPK-17 graded moderate | MacIntyre et al. 1998; Elahi Shirvan et al. 2019 | partly | Downgraded moderate to weak |
| SPK-18 graded moderate | Teimouri et al. 2019; Horwitz et al. 1986; Gregersen and Horwitz 2002 | partly | Downgraded moderate to weak |
| SPK-25: pronunciation feedback across "at least 4 weeks" | Ngo et al. 2024 full text | partly | Corrected to at least 5 weeks |
| SPK-23 graded strong: local recognition and models from the app's origin, no Web Speech recognition | MDN; GitHub Docs; project CLAUDE.md | confirmed | None |
| Other 22 rules (SPK-01 to 04, 06, 08 to 13, 15, 16, 19 to 22, 24, 26 to 30): grades consistent with cited findings | Various | confirmed | None |
| Conflicts: Tran and Saito "lost mid-clause pause gains" | Tran and Saito 2021 full text | partly | Note added |
| Conflicts: project CLAUDE.md requires a learner-supplied API key | Project CLAUDE.md | unsupported | Note added: out of date, CLAUDE.md is now local-only |
| Not verified: Fryer et al. 2017 sample size | Fryer et al. 2017 abstract | confirmed | Note added: n = 122 |
| Fillers: eh, este, pues, bueno, a ver, o sea; "Este... no sé, creo que sí", "A ver, déjame pensar" | Spanish check | confirmed | None (este is common across Latin America, not only Mexico) |
| Clarification: ¿Perdón?, ¿Cómo?, ¿Me lo puede repetir, por favor?, ¿Me lo repites?, No entendí vs no he entendido, ¿Mande? (Mexico) | Spanish check | confirmed | None |
| Circumlocution and help frames: No me sale la palabra, Se me olvidó la palabra, Es una cosa que sirve para..., Es el lugar donde... | Spanish check | confirmed | None |
| Backchannels and Mexican informal: Ajá, Claro, ¿En serio?, ¡Qué bien!, ¡Qué padre!, Órale, ¿Neta?, ¡No manches! | Spanish check | confirmed | None |
| Self-repair and chunks: Digo, Perdón quise decir, Lo que pasa es que, Fíjate que, ¿Me trae la cuenta?, ¿Dónde queda...? | Spanish check | confirmed | None |
| Register: tú with tutors and peers, usted with shopkeepers and officials, ustedes only plural | Spanish check; project CLAUDE.md | confirmed | None |
| Sinalefa in "la amiga" and "¿qué es esto?"; may make nucleus counts undercount | Spanish check | partly | None (merging is correct; the undercount is a hedged inference) |
| 62 DOIs resolve; bibliographic details match | Crossref; doi.org (all 302) | confirmed | None |
| Non-DOI links: Bibauw handle, Wood PDF, UCL PDF, 4 arXiv, MDN, 2 GitHub Docs | Live fetch | confirmed | None (UCL returned a transient 500, then 200; Bibauw also has DOI 10.64152/10125/73488) |

## Could not check

- Segalowitz (2010) and Levelt (1989): only the publisher descriptions were read, not the books.
- Horwitz, Horwitz and Cope (1986) and Young (1991): no abstract was available and the full texts are paywalled.
- Dörnyei (1995): the sample of about 109 students and the six-week duration. Only the abstract and secondary descriptions were reached.
- Elahi Shirvan et al. (2019): the pooled r for each correlate. The open-access copy returned a landing page, not the PDF.
- Pan et al. (2026): the ACM full text returned 403, so "no control group" rests on the abstract's description of the design.
- Kohnke et al. (2023): full text not reached, so the specific affordances and drawbacks were not checked.
- Ziegler (2016): whether any primary studies used voice or video SCMC. The web search budget ran out before this could be checked.
- Whether De Jong and Wempe's script undercounts Spanish syllables. A Loquens (CSIC) study testing intensity-based methods on Spanish was found, but its server's TLS certificate failed verification, so it was not read.
- Items the note already lists as unverified were not rechecked: Bygate's chapters, Pellegrino's exact rates, the Burrows replication, the Teimouri speaking moderator, the Wang 2024 and TOJDE meta-analyses, Tai and Chen 2024, Karami et al. 2026, Bashori et al. results, Yuan and Ellis, Driskell's effect size, L2 private speech, and browser es-MX recognition packs.
- The wiki links to `13-architecture-ai` and `15-assessment-progress` point to notes that do not exist yet in `research/notes/`. All other wiki-link targets exist.
