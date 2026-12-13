# Verification of 05-vocabulary-chunks

## Summary

The note is mostly accurate. All 54 DOIs resolve, and authors, titles, journals, volumes, pages and years match Crossref. No source is fabricated and no URL is dead. Nearly every number checked against an abstract or full text is correct, including all the meta-analytic figures, the coverage percentages and the Pruss et al. (2025) results.

The problems are in grading and in a few specific claims:

- Four design rules were graded higher than their evidence carries. VOC-01, VOC-14 and VOC-23 went from strong to moderate, and VOC-12 went from moderate to weak.
- Two findings were graded strong on a wrong label. Dunlosky et al. (2013) is a narrative monograph, not a systematic review. The cognate finding cited "independent labs", but both studies come from de Groot's group. Both are now moderate.
- Davies (2005) was read in the original for this check. The 94% oral figure is correct. "About 90% written" is really 88.2 to 89.6%, and "each band after 3,000 adds less than 1%" is not in the paper.
- Zhang et al. (2025) found no difference between L1-only and picture-only learning. The note's claim that a picture alone is a weaker cue rests on one study (Lotto and de Groot 1998).
- Three claims attribute more than their sources say. These are the "consistent interference errors" in Nakata and Suzuki's review, "inconsistent" self-reference effects in Symons and Johnson, and Hulstijn and Laufer's composition task as coming "once the form is known".
- Pruss et al. (2025) used self-reference sentences at first exposure, so the study does not support delaying them until after recalls. VOC-18 now says that its delay is an inference.
- SUBTLEX-ESP is about 93% Spanish subtitles of English-language films and series, from mostly Argentine subtitle sites, and counts word forms. That matters for VOC-24.
- Two Spanish notes were wrong or too narrow. Seseo does not hide the cognate in ciudad, and "este" as a filler is not only Mexican. Everything else in the Spanish examples is correct.
- The "Project rule conflict" paragraph is out of date. The project CLAUDE.md now says everything is local.

The note was edited in place. Every change carries a "(verifier: ...)" tag, 47 in total. No finding or rule was deleted. The eight H2 headings are unchanged, and the note contains no em or en dashes.

Method: Crossref metadata for every DOI, and Crossref, OpenAlex, Europe PMC and Semantic Scholar abstracts. Full texts were read for Davies (2005), Nation (2014), Cuetos et al. (2011), Nakata and Suzuki (2019), Lubliner and Hiebert (2011), Schmitt et al. (2017) and Pruss et al. (2025, PMC). Publisher and repository pages were fetched directly for the RFL items, Routledge, LSE, Goodreads and ERIC. No hosted AI or cloud API was used.

## Claims checked

| Claim | Source | Status | Action taken |
|---|---|---|---|
| All 54 DOIs resolve; authors, titles, journals, volumes, issues, pages and years correct | Crossref records | confirmed | None |
| Non-DOI URLs work (Cuetos PDF, Davies 2005 PDF, Routledge, RFL items 206 and 78, ERIC Nation 2014, Goodreads, LSE) | Direct fetch, HTTP 200 with matching content | confirmed | None |
| ScholarSpace URLs for Marcos Miguel et al. 2023 and Sánchez-Gutiérrez and Marcos Miguel 2018 | Direct fetch (browser check page); search index shows matching titles | unreachable | Not dead; verifier note and handle links added |
| Zhang et al. 2025 citation (no DOI, no article number) | LSE record, Crossref | partly | DOI 10.1016/j.edurev.2025.100681 and article number added |
| Wyner blog dated "n.d." | Goodreads page (28 June 2017) | partly | Corrected to 2017 in text and Sources |
| Nation 2006: fourteen 1,000-family BNC lists; 8,000-9,000 written, 6,000-7,000 spoken at 98% | Nation 2006 abstract | confirmed | None |
| Laufer and Ravenhorst-Kalovski: 8,000 families for 98%, 4,000-5,000 for 95%, including proper nouns | RFL abstract | confirmed | None |
| Schmitt, Jiang and Grabe: 661 readers, 8 countries, linear relation, no threshold, 98% for academic text | Abstract | confirmed | None |
| van Zeeland and Schmitt: four informal narratives, 36 native and 40 non-native, 90% with variance, 95% consistent, 2,000-3,000 families | Abstract | confirmed | None |
| van Zeeland and Schmitt ran under best-case conditions: "short narratives, repeated listening" | Schmitt et al. 2017 full text | partly | Verifier note: the passages were two minutes, "relatively long" for experiments; the caveat rests on genre and two listenings |
| Nation's spoken corpora (talk-back radio, friendly conversation): about 3,000 families plus proper nouns above 95%, 6,000-7,000 for 98% | Schmitt et al. 2017 full text (Nation 2006 full text blocked) | confirmed | None |
| Adolphs and Schmitt: 2,000 families under 95%; about 5,000 words for about 96% | Abstract | confirmed | None |
| Webb and Rodgers 2009a: 318 scripts, 2.84 million words, 95.76% at 3,000, 98.15% at 6,000 | Abstract | confirmed | None |
| Webb and Rodgers 2009b: 88 programmes, 95.45% at 3,000, 98.27% at 7,000, genres 2,000-4,000 | Abstract | confirmed | None |
| Schmitt and Schmitt: high frequency is the top 3,000; mid frequency 3,000-9,000 | Abstract | confirmed | None |
| Davies 2005: top 3,000 Spanish lemmas cover about 94% of oral text | Original PDF, Table 3 (94.0%) | confirmed | Conflicts entry notes it is now checked first-hand |
| Davies 2005: about 90% of written text | Table 3 (88.2% non-fiction, 89.6% fiction) | partly | Corrected to 88 to 90% |
| Davies 2005: each band after 3,000 adds less than 1% | Original PDF | unsupported | Flagged; the paper's part-of-speech analysis says 4,000 to 6,000 words adds 3 to 4% |
| Davies corpus make-up (single corpus) | Original PDF, Table 2 | confirmed | Note added: 20 million words, 11.36 million Latin American, spoken part mostly Habla Culta interviews |
| Davies and Davies 2018: web corpus over 2 billion words, 21 countries | Routledge product page | confirmed | None |
| Davies dictionary has 5,000 entries (Not verified) | Routledge page (no count) | unsupported | Still unconfirmed; note that Davies 2005 planned about 6,000 |
| SUBTLEX-ESP: 41.5 million words, 6% more variance in lexical decision, 2% in naming | Cuetos et al. full text | confirmed | Note added on the corpus make-up and word-form counts; the "regional make-up" Not verified item marked as resolved |
| EsPal bundles written and subtitle frequencies with other properties | Semantic Scholar summary (300 million written, 460 million subtitle tokens) | confirmed | None |
| Marcos Miguel et al. 2023: gains slowed; outside-class use predicted higher scores | Abstract fragments via search (page behind browser check) | partly | Verifier note; design confirmed, direction of effects unseen |
| Brown et al. 2022: word family unsupported for L2; lemma or flemma | Abstract | confirmed | None |
| Webb et al. 2020: 22 studies, 100 effect sizes, 60.1/58.5% immediate, 39.4/25.1% delayed, 18.4-77.0% range, direction moderates | Abstract | confirmed | None |
| Webb et al. 2023: 24 studies, 2,771 participants, 9-18% immediate, 6-17% delayed, reading 17%, listening 15%, reading while listening 13%, viewing 7% | Abstract | confirmed | None |
| de Vos et al. 2018: g = 1.05, 32 studies, interactive beat non-interactive, adults beat children | Abstract | confirmed | None |
| Nation 2014: 12 encounters need just under 200,000 tokens (2nd 1,000) and 3 million (9th 1,000) | Full text | confirmed | None |
| Uchihara et al. 2019: 26 studies, N = 1,918, r = .34, listed moderators | Abstract | confirmed | None |
| Webb 2007: 121 learners, 1/3/7/10 encounters, sizeable but incomplete at 10 | Abstract | confirmed | None |
| Webb et al. 2013: collocations at 1/5/10/15 encounters; 15 gives sizeable gains | Abstract | confirmed | None |
| Nakata 2017: 98 learners, 1/3/5/7 retrievals, 5 and 7 beat 1 and 3 after more than 2 weeks, 1 most efficient per time | Abstract | confirmed | None |
| Karpicke and Roediger 2008: Swahili words; repeated testing helps, repeated study does not; predictions uncorrelated | Abstract; supporting material (40 Swahili-English pairs) | confirmed | None |
| Kang et al. 2013: retrieval practice beat imitation | Abstract | confirmed | None |
| Kornell 2009: spacing better for 90%; 72% believed massing better | Abstract | confirmed | None |
| de Groot and Keijzer 2000: receptive testing better; concrete words and cognates easier and less forgotten | Abstract | confirmed | None |
| Barcroft 2004: in two experiments, sentence writing hurt form learning compared with repeated word-picture viewing | Abstract | partly | Verifier note: Experiment 2 used one 24-second exposure in both conditions |
| Rice and Tokowicz 2020: massed repetition alone ineffective; effective with spaced retrieval or learner-generated elaboration | Abstract | confirmed | None |
| Clark and Paivio 1991: dual coding favours concrete, picturable words | Crossref record only (no abstract) | partly | None; standard statement of the theory |
| Lotto and de Groot 1998: 56 adults, 80 Italian words, translation beat picture, cue congruency, cognates and frequent words easier | Abstract | confirmed | None |
| Carpenter and Olson 2012: pictures help only once overconfidence is removed | Abstract (OpenAlex) | confirmed | Verifier note; Not verified item marked as resolved |
| Liu et al. 2021: 30 learners, faster with pictures, no accuracy advantage | Abstract | confirmed | None |
| Liu et al. 2021: "ceiling effects" | Abstract | unsupported | Verifier note |
| Zhang et al. 2025: meta-analysis favours L1 plus pictures | LSE abstract | confirmed | Pooled values added (g = 0.334, 0.350; delayed 0.271, p = .067; 2,056 participants) |
| Takeaway: a picture alone is a weaker cue than a gloss | Zhang et al. 2025 (no L1-only vs picture-only difference) | partly | Verifier note |
| Fluent Forever check: translation-only beat picture-only | Lotto and de Groot 1998 vs Zhang et al. 2025 | partly | Verifier note: one study, not borne out by the meta-analysis |
| Wyner blog cites no studies and argues from Hebb's rule | Goodreads post | confirmed | None |
| Atkinson and Raugh 1975: keyword method improved Russian vocabulary recall | Abstract (72% vs 46%) | confirmed | None |
| Wang and Thomas 1995: three experiments, keyword better immediately, reversal after 2 days | Abstract | confirmed | None |
| Dunlosky et al. 2013: keyword rated low utility, limited materials and short intervals | Abstract | confirmed | None |
| Dunlosky et al. 2013 graded strong as a "systematic review" | Abstract (narrative monograph) | partly | Downgraded from strong to moderate |
| Miyatsu and McDaniel 2019: keyword plus retrieval beat keyword alone at one week; mixed against retrieval alone | Abstract (Europe PMC) | partly | Verifier note: no effect at 48 hours; no direct comparison with retrieval alone in the abstract |
| Symons and Johnson 1997: 129 studies; effect inconsistent; smaller against other-reference | Abstract; secondary sources for 129 | partly | Verifier note |
| Pruss et al. 2025: 42 learners, 30.3% vs 14.3% (d = 0.71), 17.0% vs 10.2% (d = 0.52); 40 learners, ηp² = .11 | Full text (PMC12426137) | confirmed | Verifier note on first-exposure timing and meaning-recall test |
| Takeaway: task involvement helps retention "once the form is known" (Hulstijn and Laufer 2001) | Hulstijn and Laufer abstract | unsupported | Verifier note: the composition task came at first contact |
| Tinkham 1993 and Waring 1997: semantic sets needed more trials | Nakata and Suzuki 2019 full text; Semantic Scholar summaries | confirmed | None |
| Tinkham 1997: thematic clusters easier than semantic clusters | Abstract | confirmed | None |
| Nakata and Suzuki 2019: 133 learners, 48 pairs, about 22% delayed for both, more interference errors, spacing helped unrelated items more | Full text (21.95% vs 22.54%) | confirmed | None |
| Nakata and Suzuki 2019: review of 13 studies found consistent interference errors | Full text | partly | Verifier note: review found mixed final scores (6/2/1/4); interference finding is this study's own |
| Cognates and concrete words: strong, "replicated across independent lab studies" | de Groot and Keijzer 2000; Lotto and de Groot 1998 (shared author) | partly | Downgraded from strong to moderate |
| Rogers et al. 2015: cognate forms recalled more, cognates harder in cloze shortly after learning | Abstract | confirmed | None |
| Lubliner and Hiebert 2011: 34% of GSL, nearly 75% of AWL headwords, 87% of 1,198 cognates in 20 patterns, spelling more transparent than sound, over 90% of Latin-based cognates full, rope/ropa | Full text (TextProject PDF) | confirmed | None |
| Wray 2002: much language formulaic; parallel analytic and holistic processing | Abstract | confirmed | None |
| Erman and Warren 2000: prefabricated sequences about half of text | Abstract ("around half") | confirmed | Verifier note; exact split still unconfirmed |
| Conklin and Schmitt 2008: natives and non-natives read formulaic sequences faster | Abstract | confirmed | None |
| Conklin and Schmitt 2012: native advantage strong, non-native mixed, idioms hard | Abstract | confirmed | None |
| Boers and Lindstromberg 2012: slow formulaicity gap; three treatment groups | Abstract | confirmed | None |
| Boers et al. 2006: 22 hours, 17 vs 15 students, blind judges, counts correlate with ratings | Abstract | confirmed | None |
| Martinez and Schmitt 2012: frequency-ranked list of English phrasal expressions | Abstract (505 items) | confirmed | None |
| Durrant and Schmitt 2010: adults retain co-occurrence information; shortfall from input | Abstract | confirmed | None |
| Laufer and Waldman 2011: fewer collocations at all three levels, rise only at advanced, persistent interlingual errors | Abstract | confirmed | None |
| Laufer and Hulstijn 2001: need, search and evaluation components | Hulstijn and Laufer 2001 and Yanagisawa and Webb abstracts (original has no abstract online) | partly | None |
| Hulstijn and Laufer 2001: composition best, then reading plus fill-in, then reading | Abstract | confirmed | None |
| Yanagisawa and Webb 2021: 42 studies, N = 4,628, 15.0% and 5.1% variance, evaluation then need, search none, time on task, frequency | Abstract | confirmed | None |
| Macedonia and Knösche 2011: gestures improved memory and transfer use | Abstract | partly | Verifier note: abstract words of an artificial language, not action verbs |
| Waring and Takaki 2003: words met fewer than 8 times not retained at 3 months (Not verified) | RFL abstract | confirmed | Verifier note |
| Tonzar, Lotto and Job 2009: pictures beat words for children (Not verified) | OpenAlex abstract; Crossref | confirmed | Verifier note with DOI |
| Chiu and Hawkins 2023 (Not verified) | DOAJ record via search | partly | Bibliographic details and DOI added; results and N unseen |
| Qahl and Lambert 2025 (Not verified) | ERIC API record EJ1492042 | confirmed | Verifier note with volume, pages, sample and finding |
| Mayer et al. 2015 bibliographic record | Crossref | confirmed | None |
| VOC-01 graded strong | Schmitt and Schmitt 2014 (argument); Nation 2006 (English families) | partly | Downgraded from strong to moderate |
| VOC-12 graded moderate | Tinkham 1997 alone (trials to criterion) | partly | Downgraded from moderate to weak |
| VOC-14 graded strong | Lubliner and Hiebert 2011 (corpus, Spanish-speaking learners of English); de Groot and Keijzer 2000 | partly | Downgraded from strong to moderate |
| VOC-23 graded strong | Webb et al. 2023; de Vos et al. 2018; Webb et al. 2020 | partly | Downgraded from strong to moderate (thresholds not from sources) |
| VOC-18 timing (after 2 correct recalls) | Pruss et al. 2025 full text | partly | Verifier note: delay is an inference from Barcroft 2004 |
| VOC-24 relies on subtitle frequencies | Cuetos et al. full text | partly | Verifier note on translated subtitles and word forms |
| Grades of the other 19 rules match their cited basis | Sources above | confirmed | None |
| Spanish chunks, collocations, cognate examples, false-friend table, Latin American variants, vosotros and voseo forms | Manual review | confirmed | None |
| Stress shifts in animal, doctor, chocolate, natural, familia | Manual review | confirmed | None |
| "este (a Mexican hesitation filler)" | Manual review | partly | Corrected: common in Mexico and much of Latin America |
| Seseo hides the cognate in ciudad | Manual review | unsupported | Corrected: seseo gives ci- the English s sound; the diphthong, soft d and final stress hide it |
| Project CLAUDE.md requires a learner-supplied key for AI features | CLAUDE.md | unsupported | Verifier note: current rules say everything is local, so no conflict |
| Wiki links resolve to existing notes and headings | research/notes files | confirmed | None |

## Could not check

- Nation (2006) full text: the Wellington repository returned HTTP 403. The spoken-corpus figures were confirmed through Schmitt et al. (2017), which restates them.
- Symons and Johnson (1997) full text: both repository copies were blocked. The 129-study count and any heterogeneity statistics are unconfirmed.
- Marcos Miguel et al. (2023) and Sánchez-Gutiérrez and Marcos Miguel (2018): ScholarSpace serves a browser check to scripts. The per-semester figures and the direction of the outside-class effect remain unread.
- Springer full texts for Miyatsu and McDaniel (2019) and Kang et al. (2013) were blocked by a client challenge. Only abstracts were read.
- Laufer and Hulstijn (2001), Clark and Paivio (1991), Tinkham (1993), Waring (1997), Duchon et al. (2013) and Mayer et al. (2015): no abstract was available. The claims were checked through later papers that describe them, or not at all.
- Chiu and Hawkins (2023): results and sample size were not seen.
- Erman and Warren (2000) exact percentages, the entry count of Davies' dictionary, and the redistribution licences of SUBTLEX-ESP and EsPal remain unconfirmed.
- Herman and Leeser (2022), Pellicer-Sánchez and Schmitt (2010) and Lewis's Lexical Approach were not reviewed, as the note already says.
