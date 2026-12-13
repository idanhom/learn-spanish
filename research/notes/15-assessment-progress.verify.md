# Verification of 15-assessment-progress

## Summary

No source in the note is fabricated. All 56 DOIs resolve, and authors, titles, journals, volumes, issues, pages and years match Crossref. Butler (2023) is online-first 2023 in a 2024 volume, which is acceptable. The eight non-DOI URLs all return HTTP 200, and no URL needed replacing. Nearly every number matches the primary text: the Izura et al. PDF, the Milton chapter, the Bermúdez-Margaretto and Brysbaert full text, the Lozano-Argüelles and Gatti article, the Settles et al. paper, the CEFR Companion Volume, the SIELE and Instituto Cervantes pages, and the abstracts of every other paper.

The problems are four misstatements and grades that sit above their evidence:

- **Settles et al. (2020).** The note said the method "relied on server-side pooled data". The paper's point is the opposite: difficulty comes from ML/NLP models so that human pilot testing is not needed. Pooled operational data (524,921 responses from 21,351 sessions) was used only to validate it. Corrected.
- **Yan et al. (2022).** The 175 studies and 19,383 participants cover self- and peer-assessment together, not self-assessment alone. Corrected.
- **Instituto Cervantes page.** The phrase "en preparación" is not on the page. It says "Estamos preparando una nueva web de exámenes del Instituto Cervantes". Corrected in Findings and annotated in Not verified. The session counts (7 sessions in 2027, A2 in all 7, B1 in 5) are right.
- **Bermúdez-Margaretto and Brysbaert (2025).** The note said "mostly native" speakers. All were screened as native speakers, and in Study 1, 136 of 231 lived in Mexico and 67 in Spain. A native sample that was mostly Mexican averaged 0.80 on LexTALE-Esp. That weakens the note's framing of LexTALE-Esp as Spain-bound for native speakers. It does not touch the beginner floor effect that ASM-08 rests on. A verifier note was added in Spanish-specific notes.
- **Finding grades.** Three were lowered. Ziegler (2016) on remote interaction went from strong to moderate: 14 studies from 1990 to 2012, and a null difference is not equivalence. The task-versus-self part of Kluger and DeNisi (1996) went to moderate: the one-third figure covers all feedback interventions, and the self result comes from moderator analyses that the authors call a preliminary theory. "Prompts beat recasts" went to moderate: Lyster and Saito pooled classroom studies only, and Li (2010) found implicit feedback effects better maintained.
- **Rule grades.** Five rules were lowered:
  - ASM-09 from moderate to weak. It builds on one Rasch study's suspected misfit causes.
  - ASM-11 from moderate to weak. No source tests a calibration view.
  - ASM-14 from moderate to weak. No source compares a profile with a composite, and Campbell is weak.
  - ASM-20 from strong to moderate.
  - ASM-21 from moderate to weak. The note itself grades the error notebook as weak inference.
- **Smaller notes.** ASM-04 cites Huibregtse et al. for hits-minus-false-alarms scoring, but that paper argues such corrections miss response style and proposes a signal detection index. The scoring does match Izura et al.'s own footnote. The 250 ms pause default goes back to Goldman-Eisler (1968), and De Jong and Bosker (2013) tested thresholds. The optimum of 250 to 300 ms was seen only in a secondary summary.

The Spanish examples are correct: accents, ¿ and ¡, *tú* and *usted* register, *qué tan*, *platicar*, *me da pena*, *jugar fútbol*, the starred error forms and their corrections, and the filler list. "Estoy en nivel A2" is colloquial but acceptable in Latin American speech, so it was left as written.

The note's local-only stance matches the user request and the project CLAUDE.md. Cloud speech scoring is excluded. EI and fluency scoring run on the device. Partner ratings stay on the device. Calibration uses opt-in manual exports with no telemetry. Nothing in the note depends on Azure or any other hosted API.

No finding or rule was deleted. The eight H2 headings are unchanged, the note has no em or en dashes, and all 22 wiki links resolve to existing notes and headings. The cross-referenced rules MOT-19, MOT-30 and SPK-29 exist and agree with how this note uses them.

Method: Crossref and OpenAlex metadata and abstracts for every DOI. Full texts were read for:

- Izura et al. 2014;
- Milton 2010;
- Bermúdez-Margaretto and Brysbaert 2025 (Europe PMC);
- Lozano-Argüelles and Gatti 2025;
- Settles et al. 2020;
- the CEFR Companion Volume 2020.

The SIELE, Instituto Cervantes, ACTFL and Dreaming Spanish pages were fetched directly. Web search was used for Campbell (1979), Gignac and Zajenkowski (2020), Derwing and Munro (1997), Ziegler (2016) and the pause threshold.

## Claims checked

| Claim | Source | Status | Action taken |
|---|---|---|---|
| All 56 DOIs resolve with matching metadata | Crossref | confirmed | None |
| 8 non-DOI URLs (CEFR CV, Izura PDF, Milton PDF, SIELE x2, Cervantes, ACTFL, Dreaming Spanish) live | Direct fetch, HTTP 200 | confirmed | None |
| CAT selects each item from earlier responses | Chalhoub-Deville and Deville 1999 | confirmed | None |
| Adaptive mastery testing: more accurate classification, fewer items; self-referenced change testing | Weiss and Kingsbury 1984 | confirmed | None |
| ML/NLP item difficulty for an adaptive English test; scores align with high-stakes tests; vendor authors | Settles et al. 2020 | confirmed | None |
| Settles et al. "relied on server-side pooled data" | Settles et al. 2020 full text | partly | Corrected: method replaces pilot testing; pooled data used for validation |
| DIALANG: 14 languages, CEFR-based, diagnosis not certification, items and self-assessment statements analysed | Alderson and Huhta 2005 | confirmed | None |
| SIELE "examen digital adaptado a cada candidato"; "No se suspende, siempre se obtiene un nivel" | SIELE 2026b | confirmed | None |
| SIELE table: 5/6/2/5 tasks, 38/38 questions, 60/55/50/15 min, 250 points each, automatic vs human scoring | SIELE 2026a | confirmed | None |
| SIELE S1 to S5 (S3 listening plus speaking, S4 speaking), 0 to 1000, 5-year validity, text and audio prompts, recorded answers | SIELE 2026a | confirmed | None |
| SIELE co-promoted by UNAM; several varieties | SIELE 2026b; note 07 verification | confirmed | None |
| DELE 2027: 7 sessions, A2 in 7, B1 in 5 | Instituto Cervantes 2026 | confirmed | None |
| Cervantes page says exam site is "en preparación" | Instituto Cervantes 2026 | partly | Quote corrected in Findings; annotated in Not verified |
| DELE grouped scoring | Wikipedia (as the note says) | unsupported | None; already graded weak and no rule depends on it |
| Yes/no format proposed as alternative to multiple choice | Meara and Buxton 1987 | confirmed | None |
| Yes/no scores need correction for guessing and response style; SDT index proposed | Huibregtse et al. 2002 | confirmed | None |
| 36 learners, r = .8 with VLT for every scoring method, raw hits best, false alarms rare | Mochida and Harrington 2006 | confirmed | None |
| LexTALE predicts vocabulary, correlates with proficiency, beats self-ratings | Lemhöfer and Broersma 2012 | confirmed | None |
| Partial replication, L1 Spanish n = 288, L1 Chinese n = 266, low to moderate correlations | Puig-Mayenco et al. 2023 | confirmed | None |
| LexTALE-Esp: 60 words and 30 nonwords from 90 each, IRT, SUBTLEX-ESP, words minus 2 x nonwords, max 60, random about 0, negatives possible | Izura et al. 2014 | confirmed | None |
| L1 n = 91, M = 53.9; L2 n = 123, M = 11.9; alpha .96 | Izura et al. 2014 | confirmed | None |
| Beginners after 2.5 months n = 100, M = 7.2; self-ratings 6 or 7 with scores -3 to 24 | Izura et al. 2014 | confirmed | None |
| *asesinato* discriminates poorly via "assassin"; *cenefa*, *laúd*, *alpiste* among hard items | Izura et al. 2014 | confirmed | None |
| Split-half .75 and .70, ceiling in Study 2, r about .4 with meaning-recognition tests, partly different skills | Bermúdez-Margaretto and Brysbaert 2025 | confirmed | None |
| Samples were "mostly native" speakers | Bermúdez-Margaretto and Brysbaert 2025 | partly | Corrected: all native, Study 1 mostly living in Mexico; note added on Spain bias |
| 96 heritage learners, rho .59 vs .48, "developed exclusively in Spain", 49% self-rated Advanced, 73% Intermediate | Lozano-Argüelles and Gatti 2025 | confirmed | None |
| XLex B1 2750 to 3250 of 5000; teacher-placed French B1 learners lower | Milton 2010 | confirmed | None |
| 6,000 to 7,000 word families for 98% coverage of spoken English | Nation 2006 | confirmed | None |
| r = .466, 67 studies, 97 samples, 68,500+; six moderators; skill and Likert length not significant | Li and Zhang 2021 | confirmed | None |
| 60 correlations; 236 learners; validity depends on experience with the skill | Ross 1998 | confirmed | None |
| N = 382, 50 statements, 15 misfitting; vague, unexperienced, multi-skill | Tigchelaar et al. 2017 | confirmed | None |
| Then-now survey reliable, items ordered, only moderate correlation with OPI | Brown et al. 2014 | confirmed | None |
| Can-do placement: strong internal consistency, weak correlations with placement tests | Summers et al. 2019 | confirmed | None |
| N = 134; low end overestimates, high end underestimates | Trofimovich et al. 2016 | confirmed | None |
| Bottom quartile at 12th percentile estimated 62nd | Kruger and Dunning 1999 | confirmed | None |
| 929 adults; no heteroscedasticity; artefact argument | Gignac and Zajenkowski 2020 | confirmed | None |
| Self-assessment g = 0.585; repeated measures larger | Yan et al. 2022 | confirmed | None |
| "Across 175 studies (19,383 participants), self-assessment interventions" | Yan et al. 2022 | partly | Corrected: 175 studies cover self- and peer-assessment |
| 254 Korean sixth graders, small positive effects, accuracy improved | Butler and Lee 2010 | confirmed | None |
| Review calls for more formative self-assessment research | Andrade 2019 | confirmed | None |
| Apps often contain self-assessment items | Butler 2023 | confirmed | None |
| ELP puts learner self-assessment at the centre | Little 2005 | confirmed | None |
| "not a checklist of tasks to be demonstrated once and checked off" | NCSSFL-ACTFL n.d. | confirmed | None |
| Frequent feedback yields substantial gains | Black and Wiliam 1998 | confirmed | None |
| 300+ studies, 13 usable, 42 effect sizes, median .25, weighted .20, ELA .32, maths .17, science .09, computer-based .28 | Kingston and Nash 2011 | confirmed | None |
| "untraceable, flawed, dated, or unpublished sources" | Bennett 2011 | confirmed | None |
| 607 effect sizes, 23,663 observations, d = .41, over one third negative, worse toward self | Kluger and DeNisi 1996 | confirmed | None |
| Finding "feedback often hurts when it targets the self", graded strong | Kluger and DeNisi 1996 | partly | Downgraded to moderate for the task-versus-self part |
| Feedback model: where going, how going, where next | Hattie and Timperley 2007 | confirmed | None |
| 33 studies, medium effect maintained over time | Li 2010 | confirmed | None |
| 15 classroom studies, N = 827, prompts over recasts, largest on free constructed responses | Lyster and Saito 2010 | confirmed | None |
| "Prompts beat recasts" graded strong | Lyster and Saito 2010; Li 2010 | partly | Downgraded to moderate for that part |
| Recasts rarely lead to student-generated repair; four other types do | Lyster and Ranta 1997 | confirmed | None |
| 21 studies; moderated by proficiency, setting, genre | Kang and Han 2015 | confirmed | None |
| 138 studies, d = 0.40, larger when public or physically recorded | Harkin et al. 2016 | confirmed | None |
| 54 learners, 12 weeks, study time strongest predictor | Loewen et al. 2020 | confirmed | None |
| 40 learners, contact hours interact with cognition and context | Segalowitz and Freed 2004 | confirmed | None |
| Language Contact Profile questionnaire | Freed et al. 2004 | confirmed | None |
| Dreaming Spanish levels based on vendor experience, not research | Dreaming Spanish n.d. | confirmed | None |
| 263 effect sizes, 22 studies; speed and pause frequency .59 to .62, pause duration .46, repair .20, composites .72 to .76 | Suzuki et al. 2021 | confirmed | None |
| Accent, comprehensibility, intelligibility partly independent, incl. Spanish L1; 9-point scales | Derwing and Munro 1997; Isaacs and Thomson 2022 (search) | confirmed | None |
| 21 studies, 1,089 participants, g = 1.34; construct, length, scoring as moderators | Yan et al. 2016 | confirmed | None |
| 46 reports, 60 effect sizes, r = .66, stronger with longer stimuli | Kostromitina and Plonsky 2022 | confirmed | None |
| Spanish EIT validated with 37 learners against a simulated OPI | Bowden 2016 | confirmed | None |
| Longer items improve discrimination among advanced learners | Solon et al. 2019 | confirmed | None |
| Campbell's law quotation | Campbell 1979 (via secondary sources) | partly | None; wording matches widely cited text, original paywalled |
| 1.3 million observations, 27 datasets, 65% initial, 55% vs 75%, 0.1 log-odds or 2.5 points | Koedinger et al. 2023 | confirmed | None |
| 65% start reaches about 83% after 10 opportunities | Arithmetic from Koedinger et al. 2023 | confirmed | None (83.5%) |
| Individual practice curves exponential, averages favour power | Heathcote et al. 2000 | confirmed | None |
| Errorful learning plus feedback helps; high-confidence errors hypercorrected | Metcalfe 2017; Butterfield and Metcalfe 2001 | confirmed | None |
| SCMC and face-to-face both effective, no significant difference (k = 14) | Ziegler 2016 | confirmed | None |
| "Remote interaction counts", graded strong | Ziegler 2016; Loewen and Sato 2018 | partly | Downgraded to moderate |
| Interaction effective, many moderating factors | Loewen and Sato 2018 | confirmed | None |
| Telecollaboration synthesis 2010 to 2015, five themes | Çiftçi and Savaş 2018 | confirmed | None |
| B1 overall oral interaction descriptor quoted | Council of Europe 2020, p. 72 | confirmed | None |
| Duolingo: Intermediate Low reading, Novice High listening, "No other skills were assessed" | Jiang et al. 2021 | confirmed | None |
| Performance vs learning; fluency misread as learning; illusions of competence | Soderstrom and Bjork 2015; Bjork et al. 2013; Koriat and Bjork 2005 | confirmed | None |
| ASM-01 (moderate) | Weiss and Kingsbury 1984; Chalhoub-Deville and Deville 1999 | partly | None; SE 0.45, 30 items and 15 min are design choices |
| ASM-02 (moderate) | Puig-Mayenco et al. 2023; Summers et al. 2019; Li and Zhang 2021 | confirmed | None |
| ASM-03, 05, 06, 13, 15, 16, 19, 22, 25, 26, 28, 29 (weak) | As cited | confirmed | None; weak grades fit |
| ASM-04 (moderate) | Izura et al. 2014; Huibregtse et al. 2002 | partly | Verifier note: Huibregtse et al. favour an SDT index; 25% cut-off unsourced |
| ASM-07, 08, 10, 12, 18, 23, 30 (moderate) | As cited | confirmed | None; numeric thresholds are design choices |
| ASM-09 (moderate) | Tigchelaar et al. 2017; Ross 1998 | partly | Downgraded to weak |
| ASM-11 (moderate) | Trofimovich et al. 2016; Kruger and Dunning 1999; Yan et al. 2022 | partly | Downgraded to weak |
| ASM-14 (moderate) | Jiang et al. 2021; Campbell 1979; Li and Zhang 2021 | partly | Downgraded to weak |
| ASM-17 (moderate) | Suzuki et al. 2021; Segalowitz and Freed 2004 | partly | None; 250 ms default partly resolved in Not verified |
| ASM-20 (strong) | Kluger and DeNisi 1996; Hattie and Timperley 2007 | partly | Downgraded to moderate |
| ASM-21 (moderate) | Li 2010; Kang and Han 2015; Metcalfe 2017 | partly | Downgraded to weak |
| ASM-24 (moderate) | Lyster and Ranta 1997; Lyster and Saito 2010; Derwing and Munro 1997 | partly | None; transfer from classrooms to tutor sessions is inference |
| ASM-27 (moderate) | Koedinger et al. 2023; Heathcote et al. 2000 | partly | None; the 10-point threshold is derived, not sourced |
| Wiki links (22) and cross-references MOT-19, MOT-30, SPK-29 | Notes 01 to 14 | confirmed | None |
| Spanish examples: error pairs, can-do exponents, prep-sheet lines, missions, fillers, *qué tan*, *platicar*, *me da pena* | Manual review | confirmed | None |
| Local-only constraint | User request; project CLAUDE.md | confirmed | None |

## Could not check

- **Campbell (1979) original text.** It is paywalled. The quotation was matched against secondary sources only. One of them dates the passage to a 1976 version of the same paper.
- **Ziegler (2016) full text.** It was not read, so the share of text-chat versus voice or video studies among the 14 is unknown. The downgrade does not depend on it.
- **Gignac and Zajenkowski (2020) full text.** The 929 figure and the null heteroscedasticity result come from the abstract as quoted in search results. Later comments dispute the reanalysis (Hiller 2023; Dunkel et al. 2023). These were seen only as search snippets and were not added to the note.
- **De Jong and Bosker (2013).** The CORE PDF returned 403, so the 250 to 300 ms optimum rests on a secondary summary.
- **Derwing and Munro (1997) rating procedure.** The 9-point scales are attributed to the paper by Isaacs and Thomson (2022), seen in a search result. The article itself was not read.
- **Full texts read only as abstracts.** These cover all other DOI sources, including Kingston and Nash, Kluger and DeNisi, Suzuki et al., Kostromitina and Plonsky, Koedinger et al. and Heathcote et al. Moderator details beyond the abstracts were not checked. Examples are Suzuki et al. on mid-clause pauses specifically, and Koedinger et al. on using flat curves for content review.
- **Items already in the note's Not verified section** were left as they were: DELE task formats and pass marks, SIELE cut scores, Ross averages, the Spanish EIT format, Dunlosky and Rawson 2012, Lalande 1982, DIALANG VSPT, LexTALE-Esp licensing, Chandler 2021, Robles-García et al. 2022, AERA/APA/NCME 2014 and Hulstijn 2011. The Cervantes and pause-threshold items got verifier notes.
- **SUBTLEX-ESP origin.** The note says it was "compiled in Spain". The compilers were at Oviedo, but whether the subtitles themselves were Peninsular was not checked.
