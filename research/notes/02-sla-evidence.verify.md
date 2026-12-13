# Verification of 02-sla-evidence

## Summary

The note holds up well. All 44 DOIs resolve, and authors, titles, volumes, pages and years match Crossref. No source is fabricated. Almost every number checked against an abstract or a saved page copy is correct. These include the meta-analytic effect sizes and sample sizes, the FSI and Cambridge hours, and the Dreaming Spanish levels.

The problems are smaller and more specific:

- Two design rules were graded strong on evidence that does not carry that weight. SLA-04 and SLA-12 are now moderate.
- One caveat attributed to van Zeeland and Schmitt (2013) could not be found.
- Two findings were worded more strongly than their sources: Ziegler's "text chat" and Boers et al.'s "most".
- One worked example had wrong arithmetic: "35 minutes a day, 2 to 3 years" is really 1.9 to 3.3 years.
- One ticket-buying example mislabeled its negotiation moves and had the clerk use tú with a customer.
- The "Project constraint conflict" paragraph is out of date. The project CLAUDE.md now says everything is local (no Azure or other hosted API, and models are served from the app's origin), so SLA-26 already matches the project rules.

The note was edited in place. Every change carries a "(verifier: ...)" tag. No finding or rule was deleted, and the eight H2 headings are unchanged.

Method: Crossref and OpenAlex metadata and abstracts for every DOI, plus publisher abstracts. The full text of Loewen and Sato (2018) was read from the open-access PDF, and the PMC full text of Grüter et al. (2012). The vendor pages were fetched directly. For FSI and Cambridge, the live pages returned HTTP 403 to the fetch tool. FSI was checked against a copy of the current page saved earlier in this session (modified 3 November 2026). Cambridge was checked against an archived copy from December 2024, which shows the article's 23 October 2023 update.

## Claims checked

| Claim | Source | Status | Action taken |
|---|---|---|---|
| 44 DOIs resolve; authors, titles, journals, volumes, issues, pages and years are correct | Crossref records for all 44 DOIs | confirmed | None |
| Hu and Nation DOI with the unusual 10.64152 prefix resolves | doi.org handle API (points to ScholarSpace handle 10125/66973) | confirmed | None |
| Kang et al.: 54 studies, 5,051 learners, g = 1.06 (95% CI 0.84-1.29), moderated by outcome measure, onset proficiency, setting, intensity | Kang et al. 2019 abstract | confirmed | None |
| Kang et al.: explicit-implicit gap shrinks "on free-production measures" | Kang et al. 2019 abstract | partly | Verifier note added in Summary; abstract gives only an overall "minor difference" |
| L2 benchmarks run higher than Cohen's; 346 primary studies, 91 meta-analyses | Plonsky and Oswald 2014 abstract | confirmed | None |
| Norris and Ortega: 49 unique samples, 1980-1998, large durable gains, explicit beats implicit, focus on form and focus on forms equivalent, outcome measure type affects size | Norris and Ortega 2000 abstract | confirmed | None |
| Norris and Ortega: most measures in the corpus let learners use explicit knowledge | Norris and Ortega 2000 abstract | partly | None; abstract says only that measure type likely affects magnitude |
| Spada and Tomita: 41 studies, explicit beats implicit for simple and complex features, controlled knowledge and spontaneous use | Spada and Tomita 2010 abstract | confirmed | None |
| Goo et al.: 34 samples (11 old, 23 from 1999-2011), explicit more effective | Goo et al. 2015 abstract | confirmed | None |
| Lichtman and VanPatten trace three of Krashen's five hypotheses to current constructs | Lichtman and VanPatten 2021 abstract | confirmed | None |
| Krashen 1982 sets out five hypotheses; source URL works | Krashen PDF (HTTP 200, application/pdf); Lichtman and VanPatten abstract | confirmed | None |
| Gregg: acquisition-learning distinction and i+1 too loosely defined to falsify | Gregg 1984 (no abstract in Crossref or OpenAlex, full text not reachable) | unreachable | None |
| White: positive input alone cannot handle some properties; comprehension failure can drive change | White 1987 abstract | partly | None; abstract confirms the first part (retreat from non-target forms), not the comprehension-failure part |
| Suzuki and DeKeyser: 100 advanced L2 Japanese speakers, SEM chain explicit aptitude to automatized explicit to implicit knowledge | Suzuki and DeKeyser 2017 abstract | confirmed | None |
| Hu and Nation: about 98% coverage for adequate unassisted reading of fiction | Hu and Nation 2000 (repository behind a browser check); restated in Nation 2006 and van Zeeland and Schmitt 2013 abstracts | partly | None |
| Nation 2006: 98% coverage of spoken text needs 6,000-7,000 word families | Nation 2006 abstract | confirmed | None |
| van Zeeland and Schmitt: 36 native and 40 non-native listeners, informal narratives, 95% coverage, 2,000-3,000 families | van Zeeland and Schmitt 2013 abstract | confirmed | None |
| van Zeeland and Schmitt call these best-case conditions with short passages and repeated listening | van Zeeland and Schmitt 2013 abstract (full text not reachable) | unsupported | Verifier note added; also noted the 90% finding from the abstract |
| Nakanishi: 34 studies, 3,942 participants, 43 effect sizes, d = 0.46 group and d = 0.71 pre-post | Nakanishi 2015 abstract | confirmed | None |
| Nation: roughly equal time for the four strands | Nation 2007 abstract | confirmed | None |
| Nation: language-focused learning no more than about 25%; fluency strand uses familiar material, meaning focus, pressure to go faster | Nation 2007 full text (HTTP 403 and 202 challenge from both repository copies) | unreachable | None; already listed in the note's Not verified |
| Long: negotiation connects input, selective attention and output in productive ways | Long 1996, quoted with page numbers 451-452 in Loewen and Sato 2018 full text | confirmed | None |
| Loewen and Sato: interaction effective, efficacy moderated by interlocutor, task and linguistic feature | Loewen and Sato 2018 abstract and full text | confirmed | None |
| Ziegler: 14 studies, both modes significant, no significant difference between modes | Ziegler 2016 abstract; Loewen and Sato 2018 | confirmed | None |
| Ziegler: small advantage for "text chat" on productive and written measures | Ziegler 2016 abstract (reports SCMC, not text chat) | partly | Corrected to SCMC, verifier note added |
| Swain and Lapkin: think-aloud data from French immersion learners show noticing during output | Swain and Lapkin 1995 abstract | partly | None; abstract confirms noticing during output, not the think-aloud method or immersion setting |
| Izumi 2002: output-input group beat input-only group; enhancement raised noticing without measurable learning | Izumi 2002 abstract | confirmed | None |
| Izumi et al. 1999: writing then native model improved posttest 2; reconstruction gave noticing but no posttest gain | Izumi et al. 1999 abstract | confirmed | None |
| Shintani et al.: 35 comparisons, large effects for both, comprehension-based advantage short-term and receptive only, production-based better on delayed productive tests, PI explains early advantage | Shintani et al. 2013 abstract | confirmed | None |
| Schmidt: noticing necessary for input to become intake | Schmidt 1990 abstract | confirmed | None |
| Truscott: weak foundations, no clear predictions, holds for metalinguistic knowledge not competence | Truscott 1998 abstract | confirmed | None |
| Lee and Huang: 20 samples, d = 0.22, meaning comprehension d = -0.26 | Lee and Huang 2008 abstract | confirmed | None |
| DeKeyser 1997: 61 learners, four rules, artificial language, 8 weeks, power function, skill-specific | DeKeyser 1997 abstract | confirmed | None |
| DeKeyser 2020: theory best fits adults with explicit rules and systematic practice | DeKeyser 2020 chapter abstract | partly | None; abstract does not state the scope condition |
| Ellis 2016: focus on form best treated as procedures, not an approach; examples include pre-task explicit teaching, feedback, enhanced input | Ellis 2016 abstract (open-access copy redirected away) | partly | None; procedures-not-approach confirmed, the example list not checked |
| VanPatten and Cadierno: processing instruction improved interpretation and production, traditional instruction production only | VanPatten and Cadierno 1993 abstract | confirmed | None; the target structure (Spanish object pronouns) is not named in the abstract |
| Li: 33 studies (22 published, 11 dissertations), medium durable effect, implicit better maintained, lab beats classroom, shorter beats longer, foreign beats second language setting | Li 2010 abstract | confirmed | None |
| Lyster and Saito: 15 classroom studies, N = 827, prompts beat recasts, strongest on free constructed response, treatment length pattern, younger learners benefit more | Lyster and Saito 2010 abstract | confirmed | None |
| Ellis et al. 2006: low-intermediate learners, recasts versus metalinguistic explanation, explicit better on delayed imitation and grammaticality judgment | Ellis, Loewen and Erlam 2006 abstract | confirmed | None |
| Bryfonski and McKay: 52 studies, d = 0.93 | Bryfonski and McKay 2019 abstract | confirmed | None |
| Boers et al. 2021 found "most" comparative studies unsuitable | Boers and Faez 2023 abstract ("27 comparative studies ... with one exception") | partly | Corrected to "all but one" of 27, verifier note added |
| Xuan et al.: g = 0.61 with stricter inclusion | Xuan et al. 2022 abstract | confirmed | None |
| Boers and Faez: field "not ripe yet"; "task" not defined consistently | Boers and Faez 2023 abstract | confirmed | None |
| Boers et al. 2021: three meta-analyses re-run with different outcomes; causes are effect size calculation, construct definition, inclusion | Boers et al. 2021 abstract | confirmed | None |
| N. Ellis: frequency effects across domains; formula to low-scope pattern to construction | Ellis 2002 abstract | confirmed | None |
| Goldberg et al.: skewed input advantage in construction learning | Goldberg et al. 2004 abstract | confirmed | None |
| Year and Gordon: Korean children, little benefit of skewed input, balanced better | Year and Gordon 2009 abstract | confirmed | None |
| Kaleta: 80 Polish university learners, balanced more facilitative than skewed | Kaleta 2026 abstract | confirmed | None; abstract adds that the advantage over control held only for familiar scenes |
| FSI: Spanish Category I at 30 weeks, French 30, Italian and Portuguese 24, range 552-690 class hours, integrated ILR 3 (speaking plus listening), 23 class plus 17 self-study hours a week | Saved copy of the current state.gov page, modified 3 November 2026 | confirmed | Canonical URL added to Sources (old URL gave HTTP 403 to the fetch tool) |
| FSI: older page said "600-750 class hours" | Archived 2021 state.gov page as reported in search results (Spanish 24 weeks, 600-750 hours) | confirmed | None |
| Cambridge: cumulative hours A1 90-100, A2 180-200, B1 350-400, B2 500-600, C1 700-800; about 200 hours per level step; "a guideline only"; four factors; updated 23 October 2023 | Archived copy of the Cambridge support article (December 2024) | confirmed | None |
| Dreaming Spanish levels at 0, 50, 150, 300, 600, 1,000, 1,500 hours with the quoted descriptions | Palteca review page | confirmed | None |
| Dreaming Spanish levels based on Thai learners at AUA and the founder's experience | Dreaming Spanish support article and FAQ | confirmed | None |
| Dreaming Spanish hours assume speakers of European languages | Dreaming Spanish blog post | confirmed | None |
| Dreaming Spanish recommends speaking from Level 6, optionally Level 5 | Dreaming Spanish FAQ | confirmed | None |
| Roadmap warns early speaking causes hard-to-fix errors (third-party quote) | Palteca review page | confirmed | None |
| Hours table (20, 30, 60, 90 minutes a day to 400 and 700 hours) | Arithmetic | confirmed | None |
| Ambitious idea 8: "35 minutes a day: B1 in about 2 to 3 years" | Arithmetic on the note's own 400-700 hour range | partly | Corrected to 1.9 to 3.3 years |
| Planning range 400-700 engaged hours to practical B1 | Inference from FSI, Cambridge, Dreaming Spanish | partly | None; the note already labels it an inference and grades it weak |
| Grüter et al.: highly proficient English-speaking learners at ceiling offline, errors in production, weaker online gender cues | Grüter et al. 2012 abstract and PMC full text (19 L1 English participants) | confirmed | None |
| Montrul and Slabakova: very advanced learners can reach native-like preterite-imperfect interpretation; imperfect meanings acquired late | Montrul and Slabakova 2003 abstract | confirmed | None |
| Pellegrino et al.: Spanish has a fast rate of low-information syllables compared with the other languages | Pellegrino et al. 2011 abstract (table not readable) | partly | Verifier note added; the word-linking point is flagged as not from this study |
| Project CLAUDE.md requires a learner-supplied key for AI features | CLAUDE.md | unsupported | Verifier correction added; current CLAUDE.md says everything is local, so there is no conflict with SLA-26 |
| Mackey and Goo: about 28 studies, large effects (Not verified section) | Loewen and Sato 2018 full text | partly | Verifier note added; d values still unconfirmed |
| Keck et al.: task-based interaction meta-analysis (Not verified section) | Loewen and Sato 2018 full text (14 studies, large immediate effect) | partly | Verifier note added |
| Mackey and Goo repository URL | eprints.lancs.ac.uk (connection refused) | unreachable | Marked "(verifier: URL dead)", book ISBN 9780194422499 added (checked on Open Library) |
| SLA-04 graded strong | Kang et al. 2019; note's own moderate grade for spontaneous use | partly | Downgraded from strong to moderate |
| SLA-12 graded strong | Long 1996; Loewen and Sato 2018; Ziegler 2016 (all human interlocutors) | partly | Downgraded from strong to moderate |
| Spanish examples: accents, ¿ and ¡, Latin American forms (ustedes, boletos, ¿Me da...?, clitic doubling, preterite and imperfect pairs) | Manual review | confirmed | None, except the ticket example below |
| Ticket example: clerk says "¿Cuántos boletos quieres...?" labeled a confirmation check; "¿Para qué hora?" labeled clarification | Manual review against Long's move definitions and the usted register of "¿Me da...?" | unsupported | Corrected to "quiere"; relabeled as a clarification request; added "¿Dos boletos para las tres?" as the confirmation check |

## Could not check

- Gregg (1984): no abstract is indexed and the full text was not reachable, so the specific falsifiability argument is unread.
- Nation (2007) full text: the 25% ceiling on language-focused learning and the exact fluency-strand conditions. Both repository copies blocked the fetch tool. SLA-01 and SLA-03 rest on this wording.
- van Zeeland and Schmitt (2013) full text: whether passages were short and repeated, and the authors' own caveats.
- Kang et al. (2019) full text: separate explicit and implicit effect sizes, and any free-production or delayed-test breakdown.
- Plonsky and Oswald (2014) benchmark values (0.40, 0.70, 1.00), Li (2010) overall d, Lyster and Saito (2010) per-type effect sizes, Norris and Ortega (2000) table values, Mackey and Goo (2007) d values: all still unconfirmed, as the note already says.
- Pellegrino et al. (2011) syllable rate and information density values per language: the table was not readable.
- DeKeyser (2020) scope conditions, Ellis (2016) list of focus-on-form procedures, Swain and Lapkin (1995) think-aloud method, White (1987) comprehension-failure argument: only abstracts were read.
- Live state.gov and Cambridge pages returned HTTP 403 to the fetch tool. Their content was checked against a saved current copy (FSI) and an archived copy (Cambridge), not the live pages.
- The web search budget for the session ran out partway through, which limited the search for open-access full texts.
- Wiki links to notes 12 to 15 (12-browser-speech-audio, 13-architecture-ai, 14-content-licensing-qa, 15-assessment-progress) point to notes that do not exist yet in research/notes. Check them once those notes are written. They were not changed.
