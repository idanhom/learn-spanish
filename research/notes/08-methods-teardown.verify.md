# Verification of 08-methods-teardown

## Summary

The note holds up well on its sources. All 36 DOIs resolve, and authors, titles, journals, volumes, pages and years match Crossref. No source is fabricated. Almost every quote from a vendor page was found on the live page, and almost every number checked against an abstract, a full text or a vendor PDF is correct.

The problems are specific:

- One wrong effect size. "Testing beats restudy" cited Adesope et al. (2017) as g = 0.61. That figure is the fixed-effect estimate against all comparison conditions. The restudy comparison is g = 0.51. Corrected.
- The Summary misreported the Pimsleur study. It said the study "left most finishers at ACTFL Novice Mid after about 29 hours". In fact 47.5% ended at Novice Mid and 41.3% stayed at Novice Low, and the 29-hour mean belongs to the 63 finishers with 8 or more hours, not to all 80 tested. Corrected in the Summary and clarified in the Pimsleur section.
- Four grades were higher than their evidence. MTH-02 and MTH-19 went from strong to moderate, MTH-17 from moderate to weak, and the Assimil claim that L1 translation beside the text helps from moderate to weak.
- One Spanish example was wrong. *Hotel* was listed as a cognate whose stress moves, but English *hotel* is already stressed on the last syllable. Corrected.
- One quote was cited to the wrong page. Refold's "not a dogma" is on the method overview page (n.d.-b), not the roadmap page (n.d.-a). Corrected.
- Several smaller scope notes were added: Carpenter and Olson's picture advantage, Symons and Johnson's word-list scope, "every vocabulary meta-analysis", Lewis's full-time missions, Wyner's thirty cards a day, and MTH-07's use of de Groot and Keijzer.

The note was edited in place. Every change carries a "(verifier: ...)" tag, 25 in all. No finding or rule was deleted, and the eight H2 headings are unchanged. Two sources were added to support corrections: Kang et al. (2019) and Sundar and Agarwal (2021).

Method: Crossref and OpenAlex metadata and abstracts for every DOI. Full texts were read for the Pimsleur efficacy report, Bertsch et al. (2007) and Settles and Meeder (2016), plus the Latimier et al. preprint from OSF and the Sundar and Agarwal guide, which reproduces Adesope et al.'s summary table. All 34 non-DOI URLs were fetched directly, and their quoted phrases were searched for in the page text. The web search budget ran out early in this session, so no search engine results were used beyond one query that confirmed Bertsch et al.

## Claims checked

| Claim | Source | Status | Action taken |
|---|---|---|---|
| 36 DOIs resolve; authors, titles, journals, volumes, issues, pages and years correct | Crossref records | confirmed | None |
| Pimsleur study funded by Pimsleur, no control group | Vesselinov and Grego 2019 (PDF) | confirmed | None |
| 120 randomly selected, 82 finished (31.7% dropout), 80 analysed | Vesselinov and Grego 2019 | confirmed | None (2 final tests excluded for technical problems) |
| Finishers with 8 or more hours studied a mean of about 29 hours | Vesselinov and Grego 2019, Table 11 (n = 63, 29.0 h) | confirmed | None |
| Final OPIc split 41.3, 47.5, 7.5, 2.5, 1.3% | Vesselinov and Grego 2019, Table 8 | confirmed | Clarified that the split covers all 80 tested, not only the 63 |
| "83%" is the share of 30-lesson finishers who rose at least one level | Vesselinov and Grego 2019 | confirmed | Added n = 24, 95% CI 63% to 94%, and the 73% figure for 8+ hours |
| Summary: "most finishers at ACTFL Novice Mid after about 29 hours" | Vesselinov and Grego 2019 | unsupported | Corrected: 88.8% at Novice Low or Mid; Novice Mid a 47.5% plurality |
| Perception training: d = 0.92 perception, d = 0.54 production, 25 years | Sakai and Moorman 2018 abstract | confirmed | None |
| HVPT pre-post g = 0.92, gains retained | Uchihara, Karas and Thomson 2025 abstract | confirmed | None |
| 56 Dutch adults, 80 Italian words; word learning beat picture learning; cognates and frequent words easier | Lotto and de Groot 1998 abstract | confirmed | None |
| Pictures no better than translations; overconfidence; pictures win after retrieval practice or a warning | Carpenter and Olson 2012 abstract | confirmed | None |
| L1-glossed words always retained better than L2-glossed | Laufer and Shmueli 1997 abstract | confirmed | None |
| Summary: evidence contradicts "images beating translations" | Carpenter and Olson 2012 | partly | Note added: pictures win once overconfidence is removed |
| Self-reference advantage, "mostly for native-language word lists" | Symons and Johnson 1997 abstract | partly | Note added: scope not in the abstract |
| Pleasantness ratings on 24 Spanish words lowered recall against no elaboration | Barcroft 2002 abstract | confirmed | None |
| Wyner: personal connection makes a concept "50 percent more" memorable | Sivers n.d. | confirmed | None (quote exists; no study behind it) |
| User-generated flashcards beat premade | Pan et al. 2023 abstract | confirmed | Added: six experiments, text-passage material, d = 0.45 |
| 22 studies; immediate gains about 60%, delayed 39.4% and 25.1% | Webb, Yanagisawa and Uchihara 2020 abstract | confirmed | None |
| "Delayed-test drops in every vocabulary meta-analysis" | Webb, Yanagisawa and Uchihara 2020 only | partly | Note added: one meta-analysis cited |
| n = 133; related words no worse on posttests but more interference errors | Nakata and Suzuki 2019 abstract | confirmed | None |
| Generation effect d = 0.40 over 86 studies | Bertsch et al. 2007 full text | confirmed | None |
| L1 explicit information improved accuracy and online processing of French | McManus and Marsden 2017 abstract | confirmed | None |
| L1 practice without L1 explanation added nothing (n = 19) | McManus and Marsden 2018 abstract | confirmed | None |
| Skill grows slowly on a power curve | DeKeyser 1997 abstract | confirmed | None |
| Thomas: whole grammar in two or three days, no memorizing, notes or homework; teacher takes responsibility | Makins 2000 (Tes) | confirmed | None |
| Testing beats restudy, g = 0.50 | Rowland 2014 | partly | None (g not in abstract; matches the figure the memory note reports) |
| Testing beats restudy, g = 0.61 | Adesope et al. 2017 via Sundar and Agarwal 2021 table | unsupported | Corrected to g = 0.51; 0.61 is fixed-effect against all conditions; source added |
| Expanding and uniform schedules do not differ, g = 0.034 | Latimier et al. 2020 preprint (OSF) | partly | Note added: preprint gives g = 0.032 (k = 54); published abstract unreachable |
| Equal spacing beat expanding on long-term retention | Karpicke and Roediger 2007 abstract | confirmed | None |
| Pimsleur model MAE 0.445 against 0.128 for HLR; worst predictor | Settles and Meeder 2016, Table 2 | confirmed | None |
| Pimsleur's four principles; "scientifically proven" without citations | Pimsleur vendor page | confirmed | None |
| About 30 min per lesson, 30 per level; Spanish (Latin American) 5 levels, 150 lessons; COI notice | Wikipedia, Pimsleur Language Programs | confirmed | None |
| Pimsleur 1967 article is three pages | Crossref (pp. 73-75) | confirmed | None |
| Assimil: lessons 1-49 impregnation, 50 on activation, 30 to 40 min, review every 7 lessons, B2 quote | Assimil vendor page | confirmed | None |
| Most Assimil courses have about 100 lessons | Wikipedia, Assimil | confirmed | None |
| 4 to 5 months at 30 to 40 min a day is roughly 60 to 100 hours | Arithmetic | confirmed | None |
| Cambridge guideline for B2 is 500 to 600 guided hours | Cambridge English support page | confirmed | Noted the page's new update date (12 December 2026) |
| L1 translation beside the text helps (graded moderate) | Laufer and Shmueli 1997 | partly | Downgraded from moderate to weak: single study of word glosses |
| Longer gaps help long-term retention | Cepeda et al. 2008 abstract | confirmed | None (optimal gap grows with test delay) |
| Spacing medium-to-large in L2; equal and expanding equivalent | Kim and Webb 2022 abstract | confirmed | None |
| Production-based instruction better for productive knowledge on delayed tests | Shintani, Li and Ellis 2013 abstract | confirmed | None |
| Ferriss's 6 + 2 sentences, three questions, "less than an hour", "2-12 months" | Ferriss 2007 blog | confirmed | None |
| Processing instruction on object-pronoun sentences improved interpretation and production | VanPatten and Cadierno 1993 abstract | partly | None (abstract confirms both gains but does not name the structure) |
| 32 students, 22 hours, 17 made aware of chunks, rated more proficient by blind judges | Boers et al. 2006 abstract | confirmed | None |
| Lewis: speaks from day one, ignores mistakes, basic language, 3-month missions; Mandarin B1 against C1 target | Wikipedia, Benny Lewis | confirmed | None |
| "15-minute conversation in your new language after 90 days" | Fluent in 3 Months home page | confirmed | None |
| Language Hacking "beginner conversation tasks and personal scripts" | Lewis n.d.-b (redirected page) | confirmed | URL redirect noted in Sources |
| Fluency in three months graded myth from hours data | FSI; Cambridge | partly | Scope note added: holds for part-time study, not full-time immersion |
| Interaction is effective | Loewen and Sato 2018 abstract | confirmed | None |
| 105 samples, N = 19,933, r = -.36 | Teimouri, Goetze and Plonsky 2019 abstract | confirmed | None |
| Madrigal's Magic Key to Spanish, Doubleday, 1953 or 1955 | Wikipedia, Margarita Madrigal | confirmed | None (1952 not seen on this page) |
| Publisher: "read, write, and speak Spanish in only a few short weeks" | Madrigal 1989 (Open Library) | unreachable | None |
| Cognates and concrete words easier to learn and less forgotten | de Groot and Keijzer 2000 abstract | confirmed | None |
| TV viewing gives incidental word learning; frequency, prior vocabulary, cognateness matter | Peters and Webb 2018 abstract | confirmed | None |
| Dreaming Spanish: grammar study "does nothing", against flashcards, speak from level 6 (5 optional), 30 min a day, Superbeginner drawings, Argentina, Chile, Caribbean slower | Dreaming Spanish FAQ | confirmed | None |
| Level 6 at 1,000 input hours | Palteca n.d. | confirmed | None (third-party transcription) |
| Refold phases; speaking phase ends about B1; grammar returns in Phase 5 through writing; read with audio | Refold n.d.-a, n.d.-b | confirmed | None |
| Refold calls itself "not a dogma" (cited n.d.-a) | Refold n.d.-b | partly | Citation corrected to n.d.-b |
| Sentence mining from Phase 2B; "1 (or maybe 2) unknown words"; audio or image | Refold n.d.-c | confirmed | None |
| Original roadmap built with Matt vs Japan | Refold n.d.-d | confirmed | None |
| Repetition r = .34 across 26 studies; visual support a moderator | Uchihara, Webb and Yanagisawa 2019 abstract | confirmed | None |
| About 95% coverage for listening, 98% for reading | van Zeeland and Schmitt 2013 abstract | confirmed | None |
| Large, durable effects of focused instruction; explicit beats implicit | Norris and Ortega 2000; Spada and Tomita 2010 abstracts | confirmed | None |
| Glossika: 5 sentences x 5 reps new, 25 single reviews, 10 reviews per new card, 8 to 10 min | Glossika n.d.-b | confirmed | None |
| Nearly 400,000 sentences, 65 languages, IPA; "(yet) so great" not for total beginners; no outcome data | Glossika n.d.-a | confirmed | None |
| Shadowing improved phoneme perception; comprehension gains only for low proficiency | Hamada 2016 abstract | confirmed | None |
| Coffee Break: Mark and Kara, five levels A1 to C2, 40 lessons in Levels 1, 3, 4, quote, Level 3 Latin America, AI chatbot | Coffee Break vendor page | confirmed | None |
| Four strands with roughly equal time | Nation 2007 abstract | confirmed | None |
| "None of my flash cards has a word of English"; four or five chunks; exploding and burning genders | Sivers n.d. | confirmed | None |
| Thirty new cards a day | Sivers n.d. | partly | Note added: advice for the pronunciation phase |
| 625 list from "an English frequency list" that won't always work; alphabetical order | Wyner n.d.-a | confirmed | None |
| Separate Spanish (Latin America) and Spanish (Spain) lists | Wyner n.d.-b | confirmed | None |
| "We guarantee you will learn a language and never forget it" | Fluent Forever vendor page | confirmed | None |
| Language Transfer free, one person, the "pause, think" quote, learner feedback only | Language Transfer pages | confirmed | None |
| Solity 2008 exists as a Hachette book | Hachette page | confirmed | None |
| FSI hours for Spanish | State Department page | confirmed | None (Spanish 30 weeks; category I 552 to 690 class hours) |
| MTH-02 graded strong | Latimier; Karpicke and Roediger; Settles and Meeder; MEM-02 | partly | Downgraded from strong to moderate |
| MTH-17 graded moderate | Teimouri, Goetze and Plonsky 2019 (correlational) | partly | Downgraded from moderate to weak |
| MTH-19 graded strong | Norris and Ortega; Spada and Tomita; Kang et al. 2019 via SLA-04 | partly | Downgraded from strong to moderate; Kang et al. added to Sources |
| MTH-07 rests on de Groot and Keijzer | de Groot and Keijzer 2000 abstract | partly | Note added: source favours concrete words |
| Other 23 rules: grades consistent with cited findings | Various | confirmed | None |
| Deconstruction set (13 sentences) grammar and glosses | Spanish check | confirmed | Note added: 13 lines exceed MTH-24's 8 to 12 |
| Written accents on attached clitics (dársela, dámelo, explícamelo) | Spanish check | confirmed | None |
| Cognate patterns and accents (nación, decisión, rápidamente, público, eléctrico and others) | Spanish check | confirmed | None |
| Stress moves in hospital, hotel, animal, natural; chocolate on the third syllable | Spanish and English stress | unsupported | Corrected: hotel has final stress in both languages |
| False friends and Mexican "me da pena" | Spanish check | confirmed | None |
| Helper-verb chunks, tú script questions, pronunciation targets (pero/perro, papa/papá, nada, lago) | Spanish check | confirmed | None |
| Wiki links to sibling notes resolve to real headings | Vault files | confirmed | None |
| Non-DOI URLs work | Direct fetch of 34 URLs | confirmed | None dead; Lewis n.d.-b redirect noted |
| Open Library ISBN links (Davies, Ferriss, Lewis, Madrigal, Wyner) | openlibrary.org | unreachable | None (3 resolved to edition records early in the session, then the site refused connections) |

## Could not check

- Rowland (2014): the pooled g = 0.50 is not in the abstract, and the full text was not reachable.
- Latimier, Peyre and Ramus (2021): the published abstract (Springer) sat behind a browser check. Only the 2020 preprint was read, which gives g = 0.032.
- Symons and Johnson (1997): the open-access copy returned HTTP 403, so the stimulus types and effect sizes were not checked.
- VanPatten and Cadierno (1993): the full text was not read, so the target structure rests on the standard description, not the paper.
- Madrigal (1989): the publisher description on Open Library could not be reached, so the "few short weeks" and "rote memorization" quotes are unconfirmed. The cognate-first structure is still unchecked.
- Open Library records for the five books: the site refused connections after the first few lookups, so ISBN-to-title matches rest on the early redirects and on Wikipedia for Madrigal.
- Books themselves (Wyner 2014, Ferriss 2012, Lewis 2014, Davies 2006, Solity 2008): only existence and secondary summaries were checked.
- Items the note already lists as unverified were not rechecked: the AJATT details, Matt vs Japan's Mass Immersion Approach, Ferriss's DiSSS and CaFE, the Language Transfer lesson counts, Glossika's 25,000 repetitions, the Coffee Break start year, the Pennsylvania Foreign Language Project, the Michel Thomas school trials and ACTFL to CEFR equivalence. Settles and Meeder confirm only that Pimsleur's schedule is fixed and exponentially increasing, not the exact intervals.
