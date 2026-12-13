# Verification of 06-grammar-acquisition

## Summary

The note is mostly sound. No source is fabricated. All 24 DOIs resolve, and authors, titles, volumes, pages and years match Crossref. The core numbers hold up against the primary texts. This includes the Troya Déniz frequency table (read in full), the meta-analytic effect sizes and sample sizes, and the Lew-Williams and Fernald group sizes.

The problems are specific:

- **PCIC levels.** The note put the imperfect subjunctive ("quisiera", reported commands) at B1 in two places. The PCIC grammar inventory lists the whole imperfect subjunctive, including "Quisiera ver ese abrigo" and "Dijo que fuera", in the B2 column. Courtesy "podría" is B1, as the note says. Both places are corrected.
- **Misread findings.** Gudmestad reports that semantic category shaped mood choice *earlier in development*, not that it predicted mood choice *better*. Lyster and Saito tie the free-production result to feedback in general, not to prompts. For Suzuki and DeKeyser 2017, "faster at first, the gap closed over time" goes beyond the abstract, which says only that massed practice "may lead to more rapid utterances". All three are corrected.
- **Unconfirmed details.** Three details could not be found in their sources: the ERP study on estar for location, the quote that ser "takes care of itself", and the "remapping" framing given to Domínguez et al. Each now carries a verifier note.
- **Grades.** Seven design rules and one finding were graded above their evidence. GRM-07 and GRM-11 went from strong to moderate. GRM-02, GRM-09, GRM-10, GRM-19 and GRM-21 went from moderate to weak. The finding that prompts beat recasts went from strong to moderate. Feedback in general stays strong.
- **Spanish.** Accents, ¿ and ¡, and the Latin American forms are correct. However, the preterite and imperfect recognition sets are labeled "no time adverb, per GRM-04" while containing "en 2015", "tres días", "ya" and "cuando era niño". A verifier note now flags this.
- **Out-of-date constraint.** The "Project constraint conflict" paragraph quotes a line about a learner-supplied key. That line is no longer in the project CLAUDE.md, which now says everything is local. All ideas in the note already assume local-only processing, so nothing conflicts.

One URL redirected to a bot check (Collentine 1995 on typeset.io) and was replaced with its DOI. DOIs were added to eleven sources that lacked them, and missing volume, issue and page data were filled in for Pan et al., Lee and Huang, Lyster and Saito, and VanPatten and Oikkenon. No finding or rule was deleted. The eight H2 headings are unchanged, the note has no em or en dashes, and every wiki link resolves to an existing note and heading.

Method: Crossref and OpenAlex metadata and abstracts were pulled for every DOI. Publisher abstract pages were read on Cambridge Core. Full texts were read for:

- Troya Déniz 2007 (ULL repository PDF);
- the PCIC grammar inventories A1-A2 and B1-B2 (HTML parsed by table column, so each item could be tied to its level);
- Lew-Williams and Fernald 2010 (PMC author manuscript);
- Domínguez et al. 2013 (Essex repository PDF).

The following were fetched directly: the Gudmestad dissertation abstract, the Tes article, the Farsang interview and the Hachette page. The session's web search budget ran out partway through. After that, checks used only direct fetches of known pages and the metadata APIs.

## Claims checked

| Claim | Source | Status | Action taken |
|---|---|---|---|
| 24 DOIs resolve; authors, titles, journals, volumes, issues, pages, years correct | Crossref records | confirmed | None |
| Adults who first heard nouns with articles learned gender better (artificial language) | Arnon and Ramscar 2012 abstract (Europe PMC) | confirmed | None |
| 26 L2 adults vs 26 native adults; natives faster on different-gender trials, L2 adults not | Lew-Williams and Fernald 2010 full text, Expt 1 | confirmed | None |
| L2 adults used articles only with consistent article-noun pairs and did not generalize from un/una to el/la | Lew-Williams and Fernald 2010 full text, Expts 2 and 3 (12 and 18 per group) | confirmed | None |
| Gender errors come from lexical storage of gender and affect comprehension as well as production | Grüter, Lew-Williams and Fernald 2012 abstract | confirmed | None |
| Over 140 L2 learners and heritage speakers; L2 better on written tasks, worse on oral | Montrul, Foote and Perpiñán 2008 abstract (72 L2, 69 heritage, 22 native) | confirmed | None |
| "Untimed tasks overestimate what learners can do in speech" | Montrul et al. 2008 abstract | partly | None; reasonable inference from written versus oral results, not a tested claim |
| Structure learned only if learner is one stage before it; processing, not input; child learners | Pienemann 1984 abstract; secondary sources for German and migrant-worker children | confirmed | DOI added |
| Bonilla: n = 21, five stages, 100% scalability, syntax before morphology for all learners | Bonilla 2015 abstract | confirmed | None |
| Norris and Ortega: 49 studies, explicit beats implicit, durable effects | Norris and Ortega 2000 abstract | confirmed | None |
| Norris and Ortega: d = 1.13 for 69 explicit vs d = 0.54 for 29 implicit treatments | Secondary source (book excerpt quoting the paper) | confirmed | None; primary table not read |
| Spada and Tomita: 41 studies, explicit advantage for simple and complex features, controlled and spontaneous use | Spada and Tomita 2010 abstract | confirmed | None |
| Goo et al.: 34 studies, explicit advantage | Goo et al. 2015 abstract | confirmed | None |
| Kang et al.: 54 studies, 5,051 learners, g = 1.06, minor explicit-implicit gap, four moderators | Kang, Sok and Han 2019 abstract | confirmed | None |
| Five copula stages (no copula, ser, estar progressive, estar location, estar condition) | VanPatten 2010 abstract (reanalysis of VanPatten 1985, 1987) | partly | None; abstract confirms the reanalysis, not the stage list |
| VanPatten 2010: the task is acquiring estar's perfective-like meaning | VanPatten 2010 abstract | confirmed | DOI added |
| ser "takes care of itself" (quote) | VanPatten 2010 (full text not reachable) | unsupported | Verifier note added |
| One ERP study found estar for location earlier than predicted | Rothman, González Alonso and Miller 2018 (chapter text not reachable) | unsupported | Verifier note added |
| Geeslin treats copula choice as variable even in native speech | Rothman, González Alonso and Miller 2018 | unreachable | None |
| PI gave interpretation and production gains; traditional instruction production only | VanPatten and Cadierno 1993 abstract | confirmed | None |
| Aspect Hypothesis is the most tested hypothesis in L2 temporality research | Bardovi-Harlig and Comajoan-Colomé 2020 abstract | confirmed | None |
| Early past use follows dynamicity more than telicity; three English-speaking groups; pattern reverses in non-prototypical contexts | Domínguez et al. 2013 full text (20 per group; beginners and intermediates were school pupils) | confirmed | None |
| Domínguez et al. describe the job as remapping past meanings onto new forms | Domínguez et al. 2013 full text | unsupported | Verifier note added |
| Intermediate learners have not mastered mood selection and still struggle with subordinate clauses | Collentine 1995 abstract | confirmed | URL replaced with DOI |
| Semantic category predicted mood choice better than time reference or regularity | Gudmestad 2008 dissertation abstract (LINGUIST List) | partly | Corrected to "earlier in development", n = 150 added |
| Task predicted mood use in every group | Gudmestad 2008 dissertation abstract | confirmed | Wording tightened to "the only factor that" |
| Adverb cues block learning of Latin tense endings | Ellis and Sagarra 2010 and 2011 abstracts | confirmed | DOI added for 2010 |
| Entrenchment +1.23, blocking -0.52 | Ellis and Sagarra 2011 abstract | confirmed | None |
| L1 ordering Chinese < English < Russian < Spanish for uptake of inflections | Ellis and Sagarra 2011 abstract | confirmed | None |
| 59 learners, three groups; structured input alone matched full PI; explanation alone no interpretation gains | VanPatten and Oikkenon 1996 abstract | confirmed | Issue and DOI added; the EI-only detail rests on the abstract's "effects were due to structured input" |
| No difference on OVS; explicit information speeds subjunctive processing | Fernández 2008 abstract | confirmed | None |
| Four groups (explanation, feedback) all improved similarly on interpretation and production | Sanz and Morgan-Short 2004 abstract | confirmed | None |
| 30 studies (35 projects); large effects for both; CBI short-term receptive lead due to PI, shrinking at delay | Shintani, Li and Ellis 2013 abstract | confirmed | None |
| Visual enhancement: 16 studies, d = 0.22, comprehension d = -0.26 | Lee and Huang 2008 abstract | confirmed | Issue and DOI added |
| Visual enhancement at delayed tests d = -0.13 | Secondary source quoting the paper | confirmed | None; primary table not read |
| 61 learners, four rules, eight weeks, skill-specific, power-function curve | DeKeyser 1997 abstract | confirmed | None |
| Massed practice: similar accuracy, faster responses "at first", "gap closed over time" | Suzuki and DeKeyser 2017 abstract | partly | Corrected to "possibly faster responses", verifier note added |
| No interleaving benefit in one session; benefit at one week across two weekly sessions; conjugation only | Pan et al. 2019 abstract | confirmed | Volume and pages added |
| Feedback has a medium, durable effect; implicit feedback better maintained | Li 2010 abstract | confirmed | None |
| 15 classroom studies, N = 827, prompts beat recasts | Lyster and Saito 2010 abstract | confirmed | Issue and DOI added |
| Prompts beat recasts "especially on free production measures" | Lyster and Saito 2010 abstract | partly | Corrected: free-response result applies to feedback overall |
| Deductive advantage on French direct object pronouns in a New Zealand secondary school | Erlam 2003 abstract; Erlam 2003 thesis record (NZ high school) | confirmed | None |
| 70 beginners; videogame guided induction beat deductive on all productive posttests except immediate oral; both beat control; high awareness | Cerezo, Caras and Leow 2016 abstract | confirmed | None |
| Michel Thomas: no memorizing, notes or homework; teacher takes responsibility | Makins 2000, Tes | confirmed | None |
| BBC documentary at an Islington sixth-form centre; monitored trial announced (Impington Village College) | Makins 2000, Tes | confirmed | None |
| Thomas claim of solid grammar in two or three days | Makins 2000, Tes ("In two or three days you would acquire a solid, comprehensive knowledge of the entire grammar") | confirmed | None |
| Language Transfer founder: basis to transfer thinking; contrasts with rote; no outcome data | Eleftheriou 2022, Farsang interview | confirmed | None |
| Solity 2008 book exists as described | Hachette page (30 May 2008, ISBN 9780340928332) | confirmed | None |
| Generation effect about 0.40 SD over 86 studies | Bertsch et al. 2007 abstract | confirmed | DOI added |
| L1 explicit information plus L1 practice improved accuracy and online speed, n = 50 | McManus and Marsden 2017 abstract | confirmed | None |
| L1 practice without L1 explanation added nothing, n = 19 | McManus and Marsden 2018 abstract | confirmed | None |
| Han 2004 reviews nearly 30 years of fossilization research | 2006 review of the sequel volume; 2005 SSLA review | confirmed | None |
| 83,715 forms, 84 hours, 168 speakers, 12 cities | Troya Déniz 2007 full text | confirmed | None |
| Present over 55%; present, imperfect, preterite over 85%; present perfect just above 5%; present subjunctive just below; others under 1.6% | Troya Déniz 2007 full text | confirmed | None |
| Synthetic future about 0.8% overall | Troya Déniz 2007 ("apenas sobrepasan el 0.8%") | confirmed | None |
| Future subjunctive practically gone; -se forms 9% of imperfect subjunctive, 0.123% overall | Troya Déniz 2007, text and note 15 | confirmed | None |
| Mexico City N = 7,640 and the nine-row share table | Troya Déniz 2007, Cuadro 2 | confirmed | None |
| Madrid present perfect 6.47%, preterite 10.61% | Troya Déniz 2007, Cuadro 2 | confirmed | None |
| Post-B1 forms at most 0.38% in every city; future perfect at most 0.18% | Troya Déniz 2007, Cuadro 2 and notes 15, 17 | confirmed | None |
| Count excludes imperatives | Troya Déniz 2007, criteria a) and e) | partly | Verifier note: command uses of present subjunctive are counted |
| "Voy a + infinitive" counts as present of ir | Troya Déniz 2007 method (inferred, not stated) | partly | None |
| Mexican Spanish uses the preterite as default perfective; Peninsular moves to present perfect | Schwenter and Torres Cacoullos 2008 abstract | confirmed | DOI added |
| PCIC A1-A2: present, preterite, imperfect, present perfect, ir a, estar + gerund, imperatives, clitics with "se lo", gustar; future via present and ir a | PCIC A1-A2 grammar inventory | confirmed | None |
| PCIC B1: present subjunctive after ojalá, quiero que, es bueno que, cuando, antes de que, para que; synthetic future and conditional for probability and courtesy; impersonal se | PCIC B1-B2 grammar inventory, B1 column | confirmed | None |
| PCIC B1: limited imperfect subjunctive ("quisiera", reported commands) | PCIC B1-B2 grammar inventory (section 9.2.2 is in the B2 column) | unsupported | Corrected: moved to B2 |
| PCIC B2: no creo que, concessive aunque, non-specific relatives, unreal conditionals, ser passive | PCIC B1-B2 grammar inventory, B2 column | confirmed | Imperfect subjunctive added to the B2 list |
| PCIC is Peninsular-normed (vosotros imperatives, present perfect with "hoy") | PCIC A1-A2 inventory, sections 9.1.6 and 9.3 | confirmed | None |
| Spanish-specific notes: PCIC places "quisiera" at B1 | PCIC B1-B2 grammar inventory | unsupported | Corrected: "podría" B1, "quisiera" B2 |
| Project CLAUDE.md says AI features use a learner-supplied key | CLAUDE.md | unsupported | Verifier note: CLAUDE.md now says everything is local, so there is no conflict |
| Spanish examples: accents, ¿ and ¡, ustedes, lo/la (no leísmo), clitic placement, gender traps, subjunctive triggers, Mexican preterite use | Manual review | confirmed | None |
| Preterite and imperfect recognition sets have no time adverb (per GRM-04) | Manual review against GRM-04 | unsupported | Verifier note listing the cues ("en 2015", "tres días", "ya", "cuando era niño") |
| Wiki links to notes 01, 04, 05, 07, 08, 11, 12, 13, 14, 15 resolve to existing headings | research/notes files | confirmed | None |
| GRM-02 graded moderate | Lew-Williams and Fernald 2010 (did not test the intervention) | partly | Downgraded to weak |
| GRM-07 graded strong | VanPatten and Oikkenon 1996; DeKeyser 1997 (single studies the note grades moderate) | partly | Downgraded to moderate |
| GRM-09 graded moderate | Suzuki and DeKeyser 2017 (no spacing benefit on accuracy); Pan et al. 2019 (spacing not varied alone) | partly | Downgraded to weak |
| GRM-10 graded moderate | Pan et al. 2019 (conjugation only, one contrast) | partly | Downgraded to weak |
| GRM-11 graded strong | Lyster and Saito 2010 (classroom, human teachers); Li 2010 (implicit better maintained) | partly | Downgraded to moderate |
| Finding "prompts beat recasts" graded strong | Lyster and Saito 2010; Li 2010 | partly | Split: strong for feedback, moderate for prompts over recasts |
| GRM-19 graded moderate | Cerezo et al. 2016 (guided induction); VanPatten and Cadierno 1993 (object pronouns) | partly | Downgraded to weak |
| GRM-21 graded moderate | McManus and Marsden 2017, 2018 (n = 50 and 19, French imparfait only) | partly | Downgraded to weak |
| Collentine 1995 URL (typeset.io) | HTTP check: redirect to scispace, 202 bot challenge | unreachable | Replaced with DOI 10.2307/345232 |
| Pan et al. 2019 citation lacks volume and pages | Crossref (111(7), 1172-1188) | partly | Corrected |
| Other non-DOI URLs (Tes, Farsang, LINGUIST List, ULL repository, PCIC, Cambridge Core, Hachette, PubMed, umich offprint) | HTTP checks | confirmed | None |
| Rothman, González Alonso and Miller chapter: authors, book, pages | Crossref, Cambridge Core | confirmed | DOI added |
| Gudmestad 2012 Language Learning article citation | Crossref | confirmed | DOI added |

## Could not check

- **Rothman, González Alonso and Miller (2018), chapter text.** The ERP claim about estar for location and the summary of Geeslin's variable-copula view are unchecked. The ERP claim is marked unsupported.
- **VanPatten (2010), full text.** The MUSE page sits behind a verification wall. The quote "takes care of itself" and the exact stage wording are unchecked. The stage list is consistent with the abstract's reanalysis of VanPatten 1987.
- **Suzuki and DeKeyser (2017), full text.** Whether the speed advantage of massed practice appeared at the immediate or the delayed posttest is unchecked.
- **Values confirmed only through secondary sources.** Norris and Ortega (2000), d = 1.13 and 0.54, and Lee and Huang (2008), delayed d = -0.13. Neither paper's tables were read.
- **Details confirmed through secondary sources or a related record.** Pienemann (1984): the German target language and the children's background come from secondary sources, and the number of children is unconfirmed. Erlam (2003): the New Zealand secondary-school setting comes from the thesis record, not the article.
- **VanPatten and Oikkenon (1996).** The claim that explanation alone gave no interpretation gains rests on the abstract's wording, not the results tables.
- **Gudmestad.** Only the dissertation abstract was read, not the dissertation or the 2012 article body.
- **Items already in the note's Not verified section.** These were left as they were: Spada and Lightbown 1999; Farley and McCollam 2004; Goo et al. pooled effect sizes; Li 2010 overall d; Shintani 2015; Collentine 2010; the Terrell et al. 1987 figures; Geeslin 2003; VanPatten 1987; Lastra and Martín Butragueño 2010; Kanwit and Solon 2013; Rossi et al. 2014; Pan and colleagues 2024; Nakata and Suzuki 2019; Suzuki, Nakata and DeKeyser 2019; the Impington trial results.
- **Regional naturalness of examples.** Whether "Es listo" (clever) is natural in Mexican usage was not checked against a corpus.
- **Search budget.** The session's web search budget ran out partway through. Some open-access full texts therefore may exist but were not looked for.
