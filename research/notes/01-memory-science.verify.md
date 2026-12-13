# Verification of 01-memory-science

## Summary

The note is mostly sound. All 58 DOIs resolve, and authors, titles, journals, volumes, pages and years match Crossref. No source is fabricated. Nearly every effect size, sample size and count checked against an abstract or full text is correct. That includes the Rowland (2014) moderator values, the Pan et al. (2019) Spanish interleaving results, the Settles and Meeder (2016) tables and live tests, the srs-benchmark log losses, and the ts-fsrs version facts. The FSRS-6 arithmetic (recall at 2S, 5S, 10S and the retention to interval table) was recomputed and is right.

The problems found:

- One wrong claim about the benchmark. The note said only per-user GRU and LSTM beat FSRS-7. RWKV models, FSRS-7 with recency weighting, a zero-parameter moving average and logistic regression also have lower log loss.
- One unsupported threshold. The "about 1,000 reviews before optimizing" rule (Summary and MEM-05) is not in the Anki Manual. The Anki FSRS FAQ says that minimum applied only to earlier Anki versions.
- Three design rules were graded above their evidence. MEM-01 is now moderate (from strong). MEM-17 and MEM-20 are now weak (from moderate).
- Several findings were worded more strongly or loosely than their sources: Wisniewski et al. (no right-answer against "wrong" contrast), Nakata and Suzuki ("best" instead of "beat blocking"), Kornell 2009 (90% was spacing against massing, not cramming), Bahrick et al. ("5-year" retention), Murre and Dros (sleep is tentative), Rowland (0.61 is cued recall only; the low-success value is "<50%"), and the Anki 97% wording.
- One interpretive point was missing. Settles and Meeder read the 7.3% drop in practice as a good sign and shipped HLR to everyone.
- The "Project rule conflict" paragraph is out of date. The project CLAUDE.md now says everything is local, with no learner-supplied key.
- One URL is dead: the Bjork and Bjork (2011) PDF on the UCLA lab host refused connections.

The Spanish examples are correct: accents, ¿ and ¡, and Latin American usage (ustedes, camión for bus, papa for potato, seseo homophones). All wiki links resolve, including 13-architecture-ai and 15-assessment-progress, which now exist.

The note was edited in place. Every change carries a "(verifier: ...)" tag. No finding or rule was deleted, no dashes were added, and the eight H2 headings are unchanged.

Method: Crossref and OpenAlex metadata and abstracts for every DOI, PubMed abstracts where OpenAlex had none, and full text where it was open. Full text was read for Settles and Meeder (ACL Anthology), Rowland (course-hosted PDF), Pan et al. 2019 (author's site), Cepeda et al. 2008 (eScholarship), Wisniewski et al. (Frontiers) and Murre and Dros (PLOS ONE). Vendor facts came from the npm registry, the ts-fsrs 5.4.2, 6.0.0 and 6.0.1 tarballs, the srs-benchmark README, the FSRS wiki pages, and the Anki Manual and FSRS FAQ.

## Claims checked

| Claim | Source | Status | Action taken |
|---|---|---|---|
| All 58 DOIs resolve; authors, titles, journals, volumes, pages and years are correct | Crossref records, doi.org | confirmed | None |
| Power function beats five alternatives for word recall, face recognition and pigeons; Ebbinghaus savings fits too | Wixted and Ebbesen 1991 abstract | confirmed | None |
| One subject, 70 hours, relearning 20 min to 31 days, jump at 24 hours | Murre and Dros 2015 abstract | confirmed | None |
| The authors link the 24-hour jump to sleep | Murre and Dros 2015 full text | partly | Corrected to "tentatively"; the paper says it "remains to be established" |
| HLR: p = 2^(-Δ/h), h = 2^(Θ·x) | Settles and Meeder 2016 full text | confirmed | None |
| FSRS-6 curve R(t,S) = (1 + factor·t/S)^(-w20), factor = 0.9^(-1/w20) - 1, R = 0.90 at t = S, default w20 = 0.1542 | FSRS Algorithm wiki; ts-fsrs 5.4.2 source | confirmed | None |
| Recall 0.85, 0.76, 0.69 at 2S, 5S, 10S; interval/S table; 0.90 to 0.95 cuts intervals by about 60% | Recomputed from the formula | confirmed | None |
| 839 assessments, 317 experiments, 184 articles; best gap grows with retention interval | Cepeda et al. 2006 abstract | confirmed | None |
| More than 1,350 people; best gap 20 to 40% of a 1-week delay, 5 to 10% of a 1-year delay | Cepeda et al. 2008 abstract | confirmed | None |
| Gaps that are too long hurt less than gaps that are too short | Cepeda et al. 2008 full text ("these costs are much smaller") | confirmed | None |
| L2 spacing: 98 effect sizes, 48 experiments, N = 3,411, medium-to-large; longer beats shorter only on delayed tests; equal = expanding; sessions, feedback timing and retention interval moderate | Kim and Webb 2022 abstract | confirmed | None |
| Spaced against massed retrieval g = 0.74 (29 studies); expanding against uniform g = 0.034 | Latimier et al. 2021 abstract, reproduced on NYU IFP page | confirmed | Annotated the Not verified entry |
| Equally spaced retrieval beat expanding at 2 days | Karpicke and Roediger 2007 abstract | confirmed | None |
| n = 128, small significant expanding advantage; amount of spacing mattered more | Nakata 2015 abstract | confirmed | None |
| 9 years, 4 participants, 300 pairs; 13 sessions at 56 days comparable to 26 at 14 days | Bahrick et al. 1993 abstract | confirmed | None |
| That comparison is for "5-year retention" | Bahrick et al. 1993 abstract (tests at 1, 2, 3 or 5 years) | partly | Corrected |
| One large stack beat four small; 72% believed massing worked better | Kornell 2009 abstract | confirmed | None |
| "Spacing beat cramming for 90% of participants" | Kornell 2009 abstract (90% is spacing against massing) | partly | Corrected to massing |
| Equal spacing makes set size matter little | Nakata and Webb 2016 abstract | confirmed | None |
| Pimsleur ladder 5 s to 2 years; Leitner boxes 1, 2, 4, 8, 16 days; Duolingo launched with a Leitner variant | Settles and Meeder 2016 full text | confirmed | None |
| SM-2: I(1) = 1, I(2) = 6, EF update formula, EF starts 2.5, floor 1.3, grade below 3 restarts | SuperMemo SM-2 page | confirmed | None |
| 12.9 million traces over two weeks; MAE 0.128, 0.235, 0.445; AUC 0.542 against 0.538; mean recall 0.859 | Settles and Meeder 2016 Table 2 and text | confirmed | None |
| Live tests: just under 1 million students, 6 weeks, +0.3% any, -7.3% practice; second test 3.3 million, 2 weeks, HLR -lex against HLR, +12.0%; decay complaints | Settles and Meeder 2016 Table 4 and text | confirmed | None |
| "Better prediction did not automatically improve behavior" | Settles and Meeder 2016 full text | partly | Note added: the authors read the drop as positive and deployed HLR |
| Personalized review +16.5% over massed, +10.0% over one-size-fits-all spacing | Lindsey et al. 2014 abstract | confirmed | None |
| MEMORIZE: optimal intensity follows recall probability; Duolingo natural experiment | Tabibian et al. 2019 abstract | confirmed | None |
| MaiMemo stochastic shortest path scheduler, 220 million logs, minimizes cost | Ye et al. 2022; Su et al. 2023 abstracts | confirmed | None |
| Benchmark: 9,999 collections, 349.9 million reviews; FSRS-7 0.3401 (34 parameters), FSRS-6 0.3460 (21), FSRS-5 0.3561, HLR 0.4694, ACT-R 0.4033; with same-day reviews 0.3206 and 0.3842 | srs-benchmark README | confirmed | None |
| FSRS-7 models fractional (sub-day) intervals | srs-benchmark README | confirmed | None |
| "Only per-user recurrent networks (GRU, LSTM) do slightly better" | srs-benchmark README | unsupported | Corrected: RWKV (0.2773, 0.3193), FSRS-7 recency (0.3370), MOVING-AVG (0.3369) and logistic regression (0.3393) also beat FSRS-7 |
| Per-user fitting improves prediction (Ambitious idea 1) | srs-benchmark README (FSRS-7 default 0.3620 against optimized 0.3401) | confirmed | None |
| ts-fsrs 5.4.2: 2026-09-01, MIT, Node ≥ 20, FSRS-6; request_retention 0.9, maximum_interval 36500, enable_fuzz false, enable_short_term true, learning steps 1m and 10m, relearning 10m | npm registry; 5.4.2 tarball source | confirmed | None |
| FSRS-6 initial stability 0.212, 1.2931, 2.3065, 8.2956 days | 5.4.2 source default_w; FSRS wiki | confirmed | None |
| ts-fsrs 6.0.0 (2026-10-28) and 6.0.1 (2026-11-22) default to FSRS-7, DefaultScheduler API, Node ≥ 24, UMD build shipped | npm registry; 6.0.0 and 6.0.1 tarballs | confirmed | None |
| Optimizer binding offers WASI builds for browsers and recommends COOP and COEP headers | @open-spaced-repetition/binding npm README | confirmed | None |
| Anki default 90%; workload rises very quickly above 90% | Anki Manual, deck options | confirmed | None |
| Anki advises "at or below 97%" | Anki Manual ("keep it lower than 97%") | partly | Corrected wording |
| Optimal-retention workload curve is U-shaped | fsrs4anki wiki, The optimal retention | confirmed | None |
| Testing effect g = 0.50 [0.42, 0.58], k = 159 | Rowland 2014 full text | confirmed | None |
| Feedback 0.73 against 0.39; cued recall 0.61, recognition 0.29; retention interval 0.69 against 0.41; no-feedback success 0.03, 0.29, 0.56; published 0.58, unpublished 0.25 | Rowland 2014 full text, Table 2 | confirmed | None |
| Summary: "Recall beats recognition (g 0.61 vs 0.29)" | Rowland 2014 full text (free recall also 0.29) | partly | Relabeled as cued recall; free recall value added in Findings |
| With feedback, low success g = 0.99 "at ≤50%" | Rowland 2014 full text ("<50%", with a caution) | partly | Corrected in Findings and Conflicts |
| Practice tests g = 0.70 [0.63, 0.78], k = 272, N = 15,427; 0.51 against restudy (k = 195); 0.93 against filler | Sundar and Agarwal 2021 guide, reproduced table | confirmed | None; still second-hand, as the note says |
| Classroom quizzing g = 0.499, 222 studies, 48,478 students; feedback, format and repetitions moderate | Yang et al. 2021 abstract | confirmed | None |
| Dunlosky utility ratings (high, moderate, low lists) | Dunlosky et al. 2013 abstract | confirmed | None |
| Restudy wins at 5 minutes; testing wins at 2 days and 1 week; restudy raised confidence | Roediger and Karpicke 2006 abstract | confirmed | None |
| Foreign vocabulary; repeated testing large effect, repeated study none; predictions uncorrelated | Karpicke and Roediger 2008 abstract | confirmed | None |
| Within subjects, restudy also helps once spacing is equated | Soderstrom et al. 2016 abstract | confirmed | None |
| Spaced test-based practice generalizes to problem solving and new situations | Kang 2016 abstract | confirmed | None |
| Transfer d = 0.40 [0.31, 0.50], 192 effect sizes, N = 10,382; weakest for rearranged stimulus-response items; near zero after bias correction without moderators | Pan and Rickard 2018 abstract | confirmed | None |
| "Practicing Spanish to English does not reliably train English to Spanish" | Pan and Rickard 2018 abstract | partly | Note added: an application, not a Spanish test |
| 533 students, over 100,000 responses; 3 correct recalls then 3 spaced relearning sessions; criterion effects shrink after relearning | Rawson and Dunlosky 2011 abstract | confirmed | None |
| Successive relearning improved course exams and retention | Rawson et al. 2013 title (abstract not reachable) | partly | None |
| 98 learners, 16 pairs; 5 or 7 retrievals beat 1 or 3; 1 retrieval most efficient per minute | Nakata 2017 abstract | confirmed | None |
| Longer lags (harder retrievals) improve retention; diminishing returns of criterion | Pyc and Rawson 2009 (title only; ScienceDirect 403, no abstract indexed) | unreachable | None |
| Overlearning, n = 218, advantage "decreased dramatically" by 9 weeks | Rohrer et al. 2005 abstract | confirmed | None |
| 9 problems instead of 3 had no effect at 1 or 4 weeks | Rohrer and Taylor 2006 abstract | confirmed | None |
| Driskell et al. 1992: d = 0.75, only 7 of 51 comparisons beyond 1 week | Driskell et al. 1992 abstract via OpenAlex ("moderate overall magnitude", moderated by retention period) | partly | None; already in Not verified |
| Desirable difficulties turn undesirable when the learner cannot respond successfully | Bjork and Bjork 2011 (PDF host refused connections) | unreachable | URL marked dead; grade kept because the principle is confirmed by Soderstrom and Bjork 2015, Kornell 2009 and Roediger and Karpicke 2006 |
| Performance is an unreliable index of learning; learners misread fluency | Soderstrom and Bjork 2015 abstract | confirmed | None |
| 85% rule: 15.87% error, SGD learners, binary classification, rate of learning, AI and biologically plausible networks | Wilson et al. 2019 abstract | confirmed | None |
| Interleaving g = 0.42 (59 studies, 238 effect sizes); paintings 0.67, mathematics 0.34, words -0.39; similarity moderators | Brunmair and Richter 2019 abstract | confirmed | None |
| Spanish interleaving: single session d = 0.42 (p = .057) and d = 0.11; two sessions 0.64 vs 0.52 (d = 0.53) and 0.49 vs 0.30 (d = 0.79) | Pan et al. 2019 full text | confirmed | None |
| n = 115, five structures, most training errors, lower-proficiency learners gained more | Nakata and Suzuki 2019 abstract | confirmed | None |
| Interleaving gave "the best" 1-week judgments | Nakata and Suzuki 2019 abstract (beat blocking only) | partly | Corrected |
| Learners rate massing as more effective even after scores show otherwise | Kornell and Bjork 2008 abstract | confirmed | None |
| Generation effect 0.40; 86 studies, 445 effect sizes | Bertsch et al. 2007 PubMed abstract | confirmed | None |
| Prequestions: specific g = 0.54 (k = 97), general g = 0.04 (k = 91); preregistered | St. Hilaire et al. 2024 PubMed abstract | confirmed | None |
| Prequestioning review | Pan and Carpenter 2023 abstract | confirmed | None |
| Unsuccessful retrieval attempts beat reading | Kornell et al. 2009 abstract | confirmed | None |
| Errorful generation beats reading and wrong choices; learners judged it least effective | Potts and Shanks 2014 abstract | confirmed | None |
| Retrieval potentiates new learning | Chan et al. 2018 abstract | confirmed | None |
| High-confidence errors are hypercorrected | Butterfield and Metcalfe 2001 abstract | confirmed | None |
| Feedback d = 0.48, 435 studies, N > 61,000 | Wisniewski et al. 2020 abstract | confirmed | None |
| "Telling the learner the right answer beats 'wrong'" | Wisniewski et al. 2020 full text (0.24, 0.46, 0.99 by information level) | partly | Corrected with the reported values |
| 53 studies; applied favors immediate, lab favors delay | Kulik and Kulik 1988 abstract | confirmed | None |
| Delayed beat immediate with multiple choice; answer-until-correct equivalent | Butler et al. 2007 abstract | confirmed | None |
| Adults: equal once lag controlled; grade 6: delay helped | Metcalfe et al. 2009 PubMed abstract | confirmed | None |
| Verbal and imagery codes are additive | Clark and Paivio 1991 (no abstract indexed, publisher page blocked) | unreachable | None |
| Pictures did not beat translations until overconfidence was removed | Carpenter and Olson 2012 abstract | confirmed | None |
| Spoken plus written beat spoken-only (low prior knowledge, system-paced, picture-free), not written-only | Adesope and Nesbit 2012 abstract | confirmed | None |
| Split attention and spatial contiguity | Mayer and Moreno 2003 abstract (general overload scenarios only) | partly | None |
| Worked examples help novices in well-structured domains | Sweller et al. 2019 abstract (general CLT summary only) | partly | None |
| Worked examples g = 0.48; correct-only examples did best | Barbieri et al. 2023 abstract, reproduced on NYU IFP page | confirmed | Annotated the Not verified entry |
| Expertise reversal | Kalyuga et al. 2003 abstract | confirmed | None |
| Sleep g = 0.44 (823 effect sizes, 271 samples), 0.28 after bias correction; larger for repeated study and natural sleep | Berres and Erdfelder 2021 abstract | confirmed | None |
| Sleep and word learning g = 0.50 (k = 29, n = 1,396); recall 0.57, recognition 0.52, integration 0.39 | Schimke et al. 2021 abstract | confirmed | None |
| Evening learn, morning relearn halved practice; better at 1 week and 6 months (n = 40) | Mazza et al. 2016 abstract | confirmed | None |
| Spanish HLR weights: liberal +0.83, como +0.40, encuentra +0.10, está -0.05, pensando -0.33, quedado -0.73 | Settles and Meeder 2016 Table 3 | confirmed | None |
| Cognates and short, common or simply inflected words positive; irregular, rare, participles, imperfective negative | Settles and Meeder 2016 full text | confirmed | None |
| Seed cold-start difficulty from these features; lexeme identity frustrated users | Settles and Meeder 2016 full text (fix was dropping lexeme features) | partly | Note added |
| MEM-01 graded strong | Rawson and Dunlosky 2011 (moderate) carries the 3-day threshold | partly | Downgraded from strong to moderate |
| Optimize only after about 1,000 reviews (Summary, MEM-05) | Anki Manual (no such minimum); Anki FSRS FAQ (applied only to earlier versions) | unsupported | Notes added in Summary and MEM-05 |
| Optimize at most once per 30 days (MEM-05) | Anki Manual ("once every month is sufficient") | confirmed | None |
| Learning and relearning steps under 1 day (MEM-04) | Anki Manual | confirmed | None |
| MEM-17 graded moderate | Carpenter and Olson 2012 (weak); Clark and Paivio 1991 (theory) | partly | Downgraded from moderate to weak |
| MEM-20 graded moderate | The note's own weak grade for L2 grammar; Barbieri et al. 2023 is mathematics only | partly | Downgraded from moderate to weak |
| Project CLAUDE.md implies a hosted API through a learner-supplied key | CLAUDE.md | unsupported | Note added: out of date, no conflict |
| Spanish examples: accents, ¿ and ¡, preterite and imperfect pairs, ser and estar, por and para, irregular forms, article genders, false friends, seseo homophones, vosotros and voseo forms, camión, papa and papá, MEM-29 accent pairs | Manual review | confirmed | None |
| Wiki links to notes 05, 06, 10, 11, 12, 13 and 15 and their headings | research/notes directory | confirmed | None |
| Source URLs for Anki Manual, ts-fsrs, srs-benchmark, both FSRS wiki pages, Sundar and Agarwal PDF, SuperMemo SM-2 page | HTTP fetch | confirmed | None |
| Bjork and Bjork 2011 PDF URL | HTTP fetch (connection refused, also on the older bjorklab host) | unreachable | Marked "(verifier: URL dead)" |

## Could not check

- Pyc and Rawson (2009): no abstract is indexed in Crossref, OpenAlex, Semantic Scholar or PubMed, and ScienceDirect returned HTTP 403. Only the title's direction (harder correct retrieval, better memory) is confirmed. MEM-10 cites it.
- Rawson et al. (2013) and Clark and Paivio (1991): Springer pages redirect to a login step and no abstract is indexed. Only metadata and titles were checked.
- Bjork and Bjork (2011): the UCLA lab host refused connections, so the chapter text was not read. No working replacement URL was found, and the web search budget ran out before one could be searched for.
- Driskell et al. (1992): the d = 0.75 figure and the "7 of 51 comparisons beyond 1 week" count. The abstract says only "moderate overall magnitude", and the Rohrer papers that report the figures were not reachable in full text.
- Nakata and Suzuki (2019) full text: whether interleaving also beat the increasing condition.
- Mayer and Moreno (2003) and Sweller et al. (2019) full texts: the specific split-attention and worked-example passages. Only the abstracts were read.
- Adesope et al. (2017): the values are still from the co-author's guide, not the paper's own table.
- Kim and Webb (2022) pooled effect size, Barbieri et al. (2023) study-level moderator values, and Latimier et al. (2021) moderator details: only abstracts were read.
- Whether GitHub Pages can send COOP and COEP headers, and whether ts-fsrs 6.x and the optimizer binding run in target browsers from a static host. These need a runtime test, not a source check.
- The shared web search budget for the session ran out partway through. Later checks used direct fetches of known pages and metadata APIs only.
