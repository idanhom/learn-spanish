# Verification of 09-app-teardown

## Summary

The note holds up well on facts. No source is fabricated. All 28 DOIs resolve, and authors, titles, journals, volumes, issues, pages and years match Crossref. Every non-DOI URL is live. The four SEC links return 403 to browser-style clients, but they return 200 with a declared user agent, and their filing dates match the note. Most numbers match the primary text. That includes the Duolingo vendor reports (read in full), the Settles and Meeder tables, the Vesselinov 2009 report, Krashen 2014, the Kittredge 2025 paper and the four Duolingo filings.

The problems are in grades and a few misread details:

- **Rule grades.** Eight design rules were graded above their evidence. APP-07 and APP-08 went from strong to moderate. Neither source tested glossing every word on demand. The 85% to 92% recall band in APP-08 is in none of the sources. APP-02, APP-09, APP-10, APP-11, APP-14 and APP-19 went from moderate to weak. Their sources describe a problem (novelty decay, attrition, a weak correlation) but do not test the remedy the rule prescribes.
- **Internal conflict.** APP-19 shows engaged hours next to each skill level. APP-02's validator rejects a minutes count placed next to "level". A verifier note flags this.
- **Finding grades.** "Duolingo's core lessons train form more than communication" went from moderate to weak. It rests on a short commentary and preliminary classroom impressions. "Points, badges and leaderboards undermine motivation" went from strong to moderate. Deci et al. is strong for tangible rewards, but the evidence on points, badges and leaderboards is one two-class study.
- **Ngo et al. 2024 peer effect.** Peer practice (g = 0.89, 5 studies) and solo practice (g = 0.44, 11 studies) both have 95% confidence intervals that include zero. The note presented the contrast as a finding, and APP-11 and Ambitious idea 4 build on it.
- **Rosetta Stone 55 hours.** The note called the 55-hour result a projection and gave the confidence interval as the result. The report observed the 55-hour level, and it meets the second-semester cutoff only for six-semester programs. The projection is 70 hours. 64.4% rose at least one oral level (CI 56% to 72%).
- **Smaller corrections.** Kittredge 2024 tested learners after 4 to 8 weeks, not 4 to 6. Yanagisawa et al. list in-text glosses and glossaries as least effective. LingQ says "at least an hour". Busuu's own summary gives 144 learners where its web page says 196. Univerbal's 250k+ figure is downloads. Praktika shows four featured tutors, not a fixed four. The Busuu 2016b efficacy summary is dated May 2016.
- **Time and proficiency.** The negative time-proficiency correlation is for Spanish only. French showed none. Both independent studies found time positively related to gains. A verifier note now says this in the Conflicts section.
- **Resolved from Not verified.** The MSU Today 2019 release confirms 85 starters, 54 completers and 36% attrition for Loewen et al. 2020. It also shows that 59% (overall) and 69% (those with at least 6 hours) do not conflict. This release was added as source 59. The Deci et al. effect sizes are now given from the abstract.

The Spanish examples are correct: accents, ¿ and ¡, usted in service encounters, ustedes, and Mexican "¿Mande?". The lexical pairs are standard Latin American and Peninsular pairs. The note's local-only stance matches the user request and the project CLAUDE.md. Every AI idea runs on the device or at build time, and learner-supplied API keys are ruled out.

No finding or rule was deleted. The eight H2 headings are unchanged, the note has no em or en dashes, and every wiki link resolves to an existing note and heading.

Method: Crossref and OpenAlex metadata and abstracts for every DOI. Full texts were read for:

- Jiang et al. 2021b and 2021c;
- Kittredge et al. 2024 and 2025;
- Settles and Meeder 2016;
- Ngo et al. 2024;
- Tabssam et al. 2025;
- Munday 2016;
- Krashen 2014;
- Vesselinov 2009;
- Busuu 2016b;
- the Duolingo Q1 2025, Q3 2025 and Q3 2026 shareholder letters and the 2025 10-K.

Vendor pages were fetched directly. The web search budget ran out near the end of the session.

## Claims checked

| Claim | Source | Status | Action taken |
|---|---|---|---|
| 28 DOIs resolve; authors, titles, journals, volumes, issues, pages, years correct | Crossref records | confirmed | None |
| Non-DOI URLs live | HTTP checks (SEC needs a declared user agent; Anki, LanguaTalk and Rosetta Stone redirect to working pages) | confirmed | None |
| SEC filing types and dates (8-K 1 May 2025, 8-K 5 Nov 2025, 10-K 27 Feb 2026, 8-K 3 Nov 2026) | EDGAR filing indexes | confirmed | None |
| Krashen 2014 in IJFLT 9(1), 13-15 | Krashen PDF; citation in Krashen's reference list | confirmed | None |
| Munday 2016, RIED 19(1), 83-101 | RIED PDF | confirmed | None |
| Busuu 2016b dated January 2016 | Busuu 2016b PDF | partly | Corrected: efficacy summary May 2016, methodology paper January 2016 |
| Burston: 291 studies, 35 meet minimal conditions, 16 flawed, 19 usable, 15 positive, 4 null all vocabulary | Burston 2015 abstract | confirmed | None |
| Shortt et al.: 35 Duolingo studies 2012 to 2020, design-focused, quantitative, non-probability samples | Shortt et al. 2023 abstract | confirmed | None |
| Hours per semester: Rosetta Stone 55, Duolingo 34, Busuu 22.5, Babbel 15; all Spanish, all WebCAPE, all Vesselinov | Vesselinov 2009; Krashen 2014; Busuu 2016a, 2016b; Babbel 2016 | confirmed | None |
| WebCAPE "clearly form-based" | Krashen 2014 | confirmed | None |
| Duolingo and Rosetta Stone volunteers older and more educated than undergraduates | Krashen 2014 (mean age 35, 69% graduates); Vesselinov 2009 (mean 39, 78.5% degree or above) | confirmed | None |
| 34 hours from 8.1 points per hour against a 270 cutoff; median 3.9 | Krashen 2014 | confirmed | None |
| Jiang 2021a: 225 US completers, Intermediate Low reading, Novice High listening, fourth semester | Jiang et al. 2021a abstract | confirmed | None |
| Jiang 2021c: 340 learners, 208 Spanish, units 1 to 7, half of B1 | Jiang et al. 2021c full text | confirmed | None |
| Spanish reading 6.25 (IH), listening 4.79 (IL); French reading IM, both listening IL | Jiang et al. 2021c Table 3 | confirmed | None; note that 63% of Spanish readers hit the test's Advanced Low ceiling |
| Spanish median 227 hours, IQR 129 to 357, max 1,491 | Jiang et al. 2021c Table 4 | confirmed | None |
| Duolingo authors plus one university co-author; completers using no other tool | Jiang et al. 2021a, 2021c (Plonsky, Northern Arizona University) | confirmed | None |
| Spanish sample mean age 42, 58% graduate degrees | Jiang et al. 2021c | confirmed | None |
| Spearman rho -0.26 reading, -0.31 listening | Jiang et al. 2021c Table 5 | confirmed | None; French correlations were not significant (added in Conflicts) |
| Level 1 lessons at least half of sessions for over 25% of participants; 7.1 sessions per study day | Jiang et al. 2021c (pooled; Spanish 23.1%) | confirmed | None |
| 258 unit 5 completers; 66% of Spanish (n = 156) at A2 or higher, mean 40.97, A2 band 36 to 46; French 53% | Jiang et al. 2021b Tables 6 and 7 | confirmed | None |
| 20 Spanish started without finishing; 19 suspicious; 43 French (28%) unscored, probably pronunciation | Jiang et al. 2021b | confirmed | None |
| 140 beginners, 90% accuracy, spoken tasks hardest, "after 4 to 6 weeks" | Kittredge et al. 2024 | partly | Corrected to 4 to 8 weeks of use |
| Loewen 2019: 9 Turkish learners, a semester, moderate time-gain correlation, flexibility liked, frustration with materials | Loewen et al. 2019 abstract | confirmed | None |
| Rachels: no difference in achievement or self-efficacy, elementary pupils | Rachels and Rockinson-Szapkiw 2018 abstract | confirmed | None |
| Duolingo "largely based on translation", aimed at conscious learning | Krashen 2014 | confirmed | None |
| Munday: A1 and B2 courses, main lessons "not based on communicative competence", supplement for vocabulary and grammar | Munday 2016 | confirmed | None |
| Finding "core lessons train form more than communication" graded moderate | Krashen 2014; Munday 2016; Jiang et al. 2021c | partly | Downgraded to weak |
| HLR cut prediction error 45% or more against Leitner and baselines | Settles and Meeder 2016 | confirmed | None |
| Experiment I: 6 weeks, just under 1 million, lesson and any return unchanged, practice -7.3% | Settles and Meeder 2016 Table 4 | confirmed | None |
| Experiment II: HLR without lexical features, 2 weeks, 3.3 million, +12.0%, +1.7%, +9.5% | Settles and Meeder 2016 Table 4 (against HLR) | confirmed | None |
| Students practiced "just to keep the tree gold" | Settles and Meeder 2016 (student claims) | confirmed | None |
| Seven streak studies; log representation; self-blame amplifies, repair attenuates | Silverman and Barasch 2023 abstract | confirmed | None |
| About 43 million DAUs with 7+ day streaks and 15 million with 365+ on 31 December 2025 | Duolingo 10-K for 2025 | confirmed | None |
| Q3 2025: 50.5 million DAUs, 135.3 million MAUs | Q3 2025 shareholder letter | confirmed | None |
| Q3 2026: 64.9 million DAUs, 153.1 million MAUs, 13.1 million paid; DAU to MAU 42% against 37% | Q3 2026 shareholder letter (42.4%, 37.3%) | confirmed | None |
| Video Call: September 2024, Max tier, Lily, about 1 minute up to 3, no outcome data | Duolingo blog, 24 September 2024 | confirmed | None |
| "nearly 150 new language courses" in one quarter "using AI-generated content" | Q1 2025 shareholder letter | confirmed | None |
| April 2025 AI memo "may have contributed to unfavorable publicity" and slower user growth | 10-K for 2025, risk factors | confirmed | None |
| "prioritizing user growth over monetization"; less "unhinged" content | Q3 2025 shareholder letter | confirmed | None |
| Video Call being extended to Super by Q3 2026 | Q3 2026 shareholder letter (Max also being retired) | confirmed | None |
| Kittredge 2025: Roleplay and Explain My Answer; no control, no proficiency measure; Study 1, 280 enrolled, 153 analyzed, 40% attrition, 1 of 7; Study 2, 232 analyzed, 6 of 7 | Kittredge et al. 2025 full text | confirmed | None |
| DET: ML item difficulty, alignment with other tests, high reliability | Settles et al. 2020 abstract | confirmed | None |
| Wagner: accessibility praised; narrow tasks; no discourse or interactional competence; cheating; no independent validation | Wagner 2020 abstract | confirmed | None |
| Isbell and Kremmel: security and score-use questions for at-home tests | Isbell and Kremmel 2020 abstract | confirmed | None |
| Babbel: 54 learners, 12 weeks, about 10 minutes a day; time strongest predictor; motivation predicted oral growth | Loewen et al. 2020 abstract | confirmed | None |
| Babbel oral: about 12 hours, 1.81 to 2.52, "modest" | Jiang et al. 2021b | confirmed | None |
| Babbel release: 391 learners, WebCAPE, 2 months, 15 hours for novices, about 19 hours, 81% self-report | Babbel 2016 press release | confirmed | None |
| Babbel method page cites Yale, CUNY and Michigan State with no numbers | Babbel method page | confirmed | None |
| Busuu 2016: 196 learners, London and New York, 2 hours a week, 8 weeks, 84% written, 75% oral | Busuu 2016a page (196); Busuu 2016b summary (144) | partly | Corrected: both figures given |
| Busuu chart: 22.5 hours against 34 and 55 | Busuu 2016b | confirmed | None |
| Busuu oral recoding: 61 learners, 24 hours, 1.49 to 2.66 | Jiang et al. 2021b | confirmed | None |
| Busuu 2021: 113 participants, self-study plus live lessons, 28 and 76 hours | Busuu blog, 3 June 2021 | confirmed | None |
| Nielson: government volunteers, makers' guidelines, "severe participant attrition", technical problems, lack of support | Nielson 2011 abstract | confirmed | None |
| Lord 2015: Rosetta Stone-only learners struggled in conversation | Jiang et al. 2021b summary | confirmed | None; primary article not read (as the note says) |
| Rosetta Stone: 210 approached, 176 started, 135 finished, 23% dropout | Vesselinov 2009 | confirmed | None |
| Rosetta Stone: "projected a one-semester level after 55 hours"; "56% to 72%" rose one oral level | Vesselinov 2009 | partly | Corrected: 55 hours observed (six-semester cutoff only), 70 hours projected; 64.4% with CI 56% to 72% |
| Rosetta Stone site calls Dynamic Immersion "proven", cites no study | rosettastone.com | confirmed | None |
| Glossing meta-analysis: 42 studies, N = 3,802, L1 beats L2 | Yanagisawa et al. 2020 abstract | confirmed | None |
| 45.3% and 33.4% glossed against 26.6% and 19.8%; multiple-choice best | Yanagisawa et al. 2020 abstract | confirmed | None |
| End-of-text glossaries worst | Yanagisawa et al. 2020 abstract | partly | Corrected: in-text glosses and glossaries least effective |
| Spacing: 48 experiments, 98 effect sizes, N = 3,411; medium to large; longer better at delay; equal equals expanding | Kim and Webb 2022 abstract | confirmed | None |
| Mobile vocabulary: 33 studies, large effect, "suggestive rather than definitive" | Lin and Lin 2019 abstract | confirmed | None |
| Anki: n = 62, days studied predicted performance with controls, reluctance, low enjoyment | Seibert Hanson and Brown 2020 abstract | confirmed | None |
| FSRS default desired retention 90% | Anki manual | confirmed | None |
| Lingvist 80% claim; MosaLingua 20% and 80%; Memrise 15 minutes and 2 months, native-speaker clips; Clozemaster cloze, choice or typing, spaced review; no studies | Vendor pages | confirmed | None |
| LingQ: "one hour a day" moves a level in 90 days | LingQ home page ("at least an hour", "should") | partly | Corrected wording |
| ASR: 15 studies, 38 effect sizes, g = 0.69; explicit feedback large; dictation moderate; segmental large, prosody small; short treatments no advantage | Ngo et al. 2024 abstract and Table 2 | confirmed | None |
| ASR with peers large, alone small | Ngo et al. 2024 Table 2 (peer g = 0.89, k = 5, CI -0.69 to 2.48; alone g = 0.44, k = 11, CI -1.13 to 2.01) | partly | Verifier note in finding and Ambitious idea 4 |
| Glossika: native-speaker sentences, spaced review list, listening-only mode | Glossika page | confirmed | None |
| Speechling: nonprofit, certified coaches, feedback within 24 hours, Latin American and Spain Spanish | Speechling page | confirmed | None |
| Speak: OpenAI partnership, over 15 million downloads, Spanish | Speak page | confirmed | None |
| Praktika: four avatar tutors, Soft, Balanced or Strict, 40M+ learners | Praktika page | partly | Corrected: four featured tutors shown |
| Pingo: roleplays, 25+ languages, providers unnamed, recordings may train own models | Pingo page | confirmed | None |
| Langua: cloned native voices, dialects, subtle or explicit corrections, spaced flashcards, 75 messages and 30 call minutes | LanguaTalk page | confirmed | None |
| Univerbal: 100+ scenarios, predefined answers at A1, saved mistakes | Univerbal page (predefined answers A1 to A2) | confirmed | None |
| Chatbots: 24 randomized studies, large effect, short beats long, novelty | Wu and Yu 2024 abstract | confirmed | None |
| Chatbot partner: 12 weeks, counterbalanced, n = 122, interest dropped after first chatbot task; only human-partner interest predicted course interest | Fryer et al. 2017 abstract (Semantic Scholar) | confirmed | None |
| 25 chatbot studies; technological limits, novelty, cognitive load | Huang et al. 2022 abstract | confirmed | None |
| Gamification g = 0.49, 0.36, 0.25 with k and N; cognitive stable under rigor; game fiction and social interaction; competition with collaboration | Sailer and Homner 2020 abstract | confirmed | None |
| Gamified class lost motivation, satisfaction and empowerment over a semester | Hanus and Fox 2015 (abstract wording via a search result; publisher page blocked) | confirmed | Corrigendum (2018) noted in Sources |
| 128 experiments; tangible rewards undermine intrinsic motivation | Deci et al. 1999 abstract | confirmed | Effect sizes added in Not verified |
| 40 gamified EFL studies; short-lived effects; harm from competition | Zhang and Hasim 2023 abstract | confirmed | None |
| Finding on points, badges and leaderboards graded strong | Hanus and Fox 2015; Deci et al. 1999; Zhang and Hasim 2023; Sailer and Homner 2020 | partly | Downgraded to moderate |
| Duolingo 2012 study: 90 of 156 stayed; 25% used it 8 hours or less | Krashen 2014 | confirmed | None |
| "A paid, supervised Rosetta Stone study" | Vesselinov 2009 (no participant payment stated) | partly | Wording corrected to vendor-commissioned |
| Babbel study attrition 36% of 85 | MSU Today 2019 | confirmed | Added to attrition finding; source 59 added |
| 380 reviews; Duolingo repetitive and not challenging; Babbel expensive and generic | Tabssam et al. 2025 full text | confirmed | None |
| Unstar: 1 to 3 star reviews; themes per app; no published method | Unstar blog, 17 April 2026 (vendor) | confirmed | None |
| Spanish pronunciation on Versant close to B1 | Jiang et al. 2021b Table 8 (45.67; B1 starts at 47) | confirmed | None |
| Loewen 2020 press details (85 started, 36% quit, 69% against 59%) | MSU Today 2019 | confirmed | Not verified entry annotated: 69% is the at-least-6-hours subgroup |
| Time spent does not track proficiency | Jiang et al. 2021c (Spanish only); Loewen et al. 2019, 2020 (positive) | partly | Verifier note in Conflicts |
| Univerbal 250k+ users | Univerbal page (downloads) | partly | Corrected in Not verified |
| APP-01 (moderate) | Jiang et al. 2021a, 2021c | confirmed | None |
| APP-02 (moderate) | Jiang et al. 2021c; Settles and Meeder 2016 | partly | Downgraded to weak |
| APP-03 (moderate) | Kim and Webb 2022; Loewen et al. 2020 | partly | None; the 7-day and 2-response thresholds are design choices |
| APP-04 (moderate) | Jiang et al. 2021a, 2021c | partly | None; the listening lag is supported, the equal-minutes remedy is an inference |
| APP-05, 06, 12, 13, 16, 17, 18 (weak) | As cited | confirmed | None; grades fit the evidence |
| APP-07 (strong) | Yanagisawa et al. 2020 | partly | Downgraded to moderate |
| APP-08 (strong) | Kim and Webb 2022; Settles and Meeder 2016; Anki n.d. | partly | Downgraded to moderate |
| APP-09 (moderate) | Jiang et al. 2021c; Settles and Meeder 2016 | partly | Downgraded to weak |
| APP-10 (moderate) | Fryer et al. 2017; Wu and Yu 2024 | partly | Downgraded to weak |
| APP-11 (moderate) | Ngo et al. 2024 | partly | Downgraded to weak |
| APP-14 (moderate) | Nielson 2011; Krashen 2014; Kittredge et al. 2025 | partly | Downgraded to weak |
| APP-15 (moderate) | Burston 2015; Shortt et al. 2023; Jiang et al. 2021c | confirmed | None |
| APP-19 (moderate) | Loewen et al. 2020; Jiang et al. 2021c | partly | Downgraded to weak; conflict with APP-02 flagged |
| APP-20 (moderate) | Krashen 2014; Vesselinov 2009; Babbel 2016 | confirmed | None |
| APP-21 (moderate) | Kim and Webb 2022; LanguaTalk n.d. | partly | None; the 24-hour window has no source |
| Cross-references GRM-22 (1 in 3 translation cap), MOT-06 (no streak counter), MOT-21 (no leaderboards) | Notes 06 and 10 | confirmed | None |
| Wiki links to notes 01 to 08 and 10 to 15 resolve to existing headings | research/notes files | confirmed | None |
| Spanish examples: accents, ¿ and ¡, usted and tú register, ustedes, voseo tag, lexical pairs, ¿Mande?, ser and estar repair, tap and trill pairs, intervocalic d | Manual review | confirmed | None |
| Local-only constraint (no hosted models, no learner API keys) | User request; project CLAUDE.md | confirmed | None |
| Lord 2015, primary article | Modern Language Journal (paywalled) | unreachable | None; the note already relies on Jiang et al. 2021b |

## Could not check

- **Lord (2015).** The article is paywalled. Its summary rests on Jiang et al. (2021b), as the note says.
- **Hanus and Fox (2015).** The publisher page refused access. The abstract wording, the 16-week semester and the lower exam scores come from a search result that quoted the abstract. The 2018 corrigendum was not read.
- **Full texts read only as abstracts.** Jiang et al. 2021a (the Wiley PDF link returned HTML), Nielson 2011 (repository bot check), Fryer et al. 2017 (HKU repository refused access), Yanagisawa et al. 2020 (no access, so the effect sizes for gloss types are unknown), Wu and Yu 2024 (pooled effect size still unconfirmed), and Silverman and Barasch 2023 (the downloaded PDF was not searched beyond the abstract).
- **Loewen et al. (2020) co-author affiliation and funding.** The MSU release names no Babbel funding or co-author. A search summary said the study was partly funded and co-authored with Babbel staff, but this was not confirmed.
- **Vesselinov and Grego (2012).** The note already lists this as unread. Its figures rest on Krashen (2014), and those were checked against Krashen's text.
- **Items already in the note's Not verified section** were left as they were: Stanulewicz and Radomyski 2024, Babbel's Yale and CUNY studies, Duolingo model providers and contractor cuts, course varieties, content licenses, Jeon et al. 2023, and Lee, Jang and Plonsky 2015.
- **Search budget.** The session's web search budget ran out near the end. Open-access copies of the paywalled papers above may exist but were not looked for.
