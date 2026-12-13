# Verification of 10-motivation-habits

## Summary

The note holds up well on numbers. No source is fabricated. All 60 DOIs resolve, and the authors, titles, journals, volumes, issues, pages and years match Crossref. Online-first years (Lally 2009, Silverman and Barasch 2022, Bureau 2021) differ from the cited print years, which is expected. Almost every effect size and sample size matches its abstract or full text, including the reward meta-analyses, the habit and if-then studies, the L2 motivation meta-analyses and the gamification meta-analyses.

The problems:

- **Wrong facts.** Four statements were wrong and are now corrected:
  - Sailer and Homner did assess publication bias, using funnel plots, a selection model and fail-safe N.
  - In Sisk et al., only the second meta-analysis (k = 43) tested mind-set interventions. The first (k = 273) related mind-sets to achievement.
  - Richards does not propose "new goals" or "authentic input" for the plateau. He proposes noticing, stretched output, vocabulary, collocations and conversational routines, and he links heavy early "authentic communication" to fossilization.
  - Nation's 6,000 to 7,000 word families are for spoken English. The note had said "spoken language".
- **A missed correction.** Buyalskaya et al. published a correction in 2023. It revised the gym habit estimate from 4 to 7 months to 68 to 78 days. A verifier note now gives the correction's DOI.
- **A misread source in a rule.** MOT-14 turns Patall et al.'s "2 to 4 successive choices" into a cap of 4 options per screen. Patall also found weaker effects for instructionally relevant choices and choices between activities, which is what MOT-14 offers.
- **Grades.** Eight design rules were graded above their evidence. MOT-10 went from strong to moderate. MOT-01, MOT-02, MOT-06, MOT-08, MOT-14, MOT-19 and MOT-21 went from moderate to weak. The common reasons:
  - The reward studies used tangible rewards, and the note itself says they apply to app points only by analogy.
  - The rule's specifics are untested.
  - The evidence is mixed. For example, Sailer and Homner found that competition combined with collaboration worked best for behavioral outcomes.
- **Unconfirmed values.** The subgroup values in Gollwitzer and Sheeran (d = .61 for getting started, d = .77 for not being derailed) could not be found. Only the overall d = .65 across 94 tests is confirmed.
- **Project constraint.** All ideas run locally and nothing calls a cloud API. The one open question that suggests a learner-sent data export now carries a note. The project rule says the app collects no personal data, so the export needs a recorded reason in 00-synthesis.md before it is adopted.
- **Spanish.** Accents, ¿ and ¡, and the Mexican and Latin American usage in the examples are correct.

Several items in the note's own "Not verified" section were resolved and now carry verifier notes: Deci et al., Kluger and DeNisi, Milkman et al., Mekler et al., Stawarz et al. and Renfree et al. No finding or rule was deleted. The eight H2 headings are unchanged. One blank line was added before "Conflicts and open questions". The note has no em or en dashes, and every wiki link resolves to an existing note and heading.

Method:

- Crossref and OpenAlex metadata and abstracts were pulled for every DOI. Europe PMC and the ERIC API were used for a few more abstracts.
- Full texts were read for Milkman et al. 2021 (PMC), Mekler et al. 2017 (author PDF), Richards 2008 (author PDF) and Li et al. 2023 (Frontiers).
- Pages fetched directly: the Duolingo blog, both MDN pages, the ACTFL Can-Do page, the Teimouri erratum and the Huang et al. repository abstract.
- The session's web search budget ran out partway through. After that, checks used only direct fetches and the metadata APIs.

## Claims checked

| Claim | Source | Status | Action taken |
|---|---|---|---|
| 60 DOIs resolve; authors, titles, journals, volumes, issues, pages, years correct | Crossref records | confirmed | None |
| SDT continuum; autonomy, competence and relatedness needs | Ryan and Deci 2000 abstract | confirmed | None |
| 344 samples, 223,209 participants; intrinsic with performance and well-being, identified with persistence, introjected with persistence and ill-being, external unrelated to performance and persistence | Howard et al. 2021 abstract | confirmed | None |
| 144 studies, over 79,000 students; competence, then autonomy, then relatedness | Bureau et al. 2022 abstract | confirmed | Summary wording changed from "driver" to "predictor" (correlational data) |
| k = 183, N = 212,468, ρ = .21 to .45; intrinsic predicts quality, incentives quantity; crowding out with directly salient incentives | Cerasoli et al. 2014 abstract | confirmed | None |
| SDT measures valid for L2 learning | Noels et al. 2000 abstract | confirmed | None |
| Four studies; autonomy and competence predicted enjoyment and continued play | Ryan et al. 2006 (Semantic Scholar summary; abstract withheld by publisher) | partly | None |
| 41 studies; choice raised intrinsic motivation, effort, competence; stronger with 2 to 4 successive choices and with no reward after the choice | Patall et al. 2008 abstract | confirmed | None (see MOT-14 row) |
| Autonomy-supportive behaviors: reasons, informational language, accepting negative feelings, patience | Reeve 2009 abstract (ERIC) | partly | None; the abstract promises practical examples but does not list them |
| Autonomy-supportive style can be taught | Su and Reeve 2011 abstract (ERIC): 19 studies, effect size 0.63 | confirmed | None |
| METUX separates spheres from interface to life | Peters et al. 2018 abstract | confirmed | None |
| L2 motivational self system has three parts | Dörnyei 2009, as summarized in Al-Hoorie 2018 abstract | confirmed | None |
| 32 reports, 39 samples, 32,078 learners; r = .61, .38, .41 for effort and .20, -.05, .17 for achievement; wording-overlap artifact | Al-Hoorie 2018 abstract | confirmed | None |
| 172 Chinese secondary students; ideal self related to effort and grades; visual and auditory imagery | Dörnyei and Chan 2013 abstract | confirmed | None |
| n = 4; stable phases; context effects | Waninge et al. 2014 abstract | confirmed | None |
| DMCs need vision, proximal subgoals with progress checks, positive emotion | Dörnyei et al. 2016 publisher description | partly | None; the description does not list the three features |
| Sailer and Homner: k, N and g for cognitive, motivational and behavioral outcomes | Sailer and Homner 2020 abstract (OpenAlex) | confirmed | None |
| Only the cognitive effect was stable in high-rigor studies | Sailer and Homner 2020 abstract | confirmed | None |
| Sailer and Homner did not assess publication bias | Search snippets quoting the paper: funnel plot, selection model, fail-safe N of 469, 316 and 136 | unsupported | Corrected in the table |
| Game fiction and social interaction moderated behavioral effects; competition with collaboration best | Sailer and Homner 2020 abstract | confirmed | None |
| Bai et al.: 30 interventions, 24 studies, N = 3,202, g = 0.504; no publication bias; element type and count did not matter | Semantic Scholar abstract; University of Zurich reference summary | confirmed | None |
| Bai et al. qualitative synthesis of 32 studies: liked feedback, recognition, goal setting; disliked no utility, anxiety, jealousy | University of Zurich reference summary | confirmed | None |
| Huang et al.: 30 studies, N = 3,083, g = .464, 14 design elements | ECNU repository abstract | confirmed | None |
| Li et al.: 41 studies, 49 samples, N > 5,071, g = 0.822; large heterogeneity; duration and design principles moderate | Li et al. 2023 abstract and full text (I² = 94%) | confirmed | None |
| Gamified course lowered intrinsic motivation, satisfaction and empowerment | Hanus and Fox 2015 (Semantic Scholar summary) | confirmed | None |
| Gamified course had lower exam scores | Hanus and Fox 2015 (secondary summaries only) | partly | None; finding already graded weak |
| Points, levels and leaderboards raised quantity of work, not intrinsic motivation or competence | Mekler et al. 2017 full text (N = 273) | confirmed | Not verified entry updated with N |
| Review found results depend on context and users | Hamari et al. 2014 abstract | confirmed | None |
| The review covered 24 studies | Hamari et al. 2014 (full text blocked) | partly | None; count not checked |
| Expected award lowered later free-play interest compared with unexpected or no award | Lepper et al. 1973 abstract | confirmed | None |
| 128 experiments; d = -0.40, -0.36, -0.28 | Deci et al. 1999 abstract | confirmed | Not verified entry updated |
| 96 experiments; no overall harm; verbal praise helps; only expected tangible rewards for doing a task harm | Cameron and Pierce 1994 abstract | confirmed | None |
| Losses loom larger than gains | Kahneman and Tversky 1979 abstract | confirmed | None |
| N = 281, 13 weeks, 7,000 steps; loss 0.45 vs control 0.30; gain and lottery not different; no difference in follow-up | Patel et al. 2016 abstract (Europe PMC) | confirmed | None; the abstract states the follow-up result for daily steps |
| 7 studies; intact vs broken logged streaks; independent of actual behavior; amplified by self-blame, attenuated by repair | Silverman and Barasch 2023 abstract | confirmed | None |
| Duolingo: 3.6 times, +0.38%, +1.7% | Mansur 2022 blog | confirmed | None |
| 54 programs, 61,293 members, 45% worked, microrewards for returning top, 8% lasting, forecasts failed | Milkman et al. 2021 abstract and full text | confirmed | Not verified entry updated (27%, 0.40 visits) |
| Fresh start effect after new week, month, year, birthday | Dai et al. 2014 abstract | confirmed | None |
| Five dark-pattern strategies (nagging, obstruction, sneaking, interface interference, forced action) | Gray et al. 2018 abstract; ACM full text returned 403 | partly | None; strategy names not checked against the text |
| About 11,000 sites, 1,818 instances, 15 types | Mathur et al. 2019 abstract | confirmed | None |
| 12-stamp card with 2 bonus stamps completed faster than 10-stamp card | Kivetz et al. 2006 abstract | confirmed | None |
| Artificial head start increases completion | Nunes and Drèze 2006 abstract | confirmed | None |
| Habit is a learned context-response link that runs without a goal | Wood and Neal 2007 abstract | confirmed | None |
| 96 volunteers, 82 analyzed, 12 weeks, 18 to 254 days, 39 good fits, one missed opportunity did not matter | Lally et al. 2010 abstract | confirmed | None |
| Average of 66 days; small action tied to a cue at the same time and place | Gardner et al. 2012 (only the opening via OpenAlex; PMC and BJGP blocked) | partly | None; the opening confirms "repeat a chosen behaviour in the same context", the 66 days was not seen |
| Gym habits take months, handwashing weeks; no magic number | Buyalskaya et al. 2023 abstract and 2023 correction | confirmed | Verifier note added: correction revised gym estimate to 68 to 78 days |
| 94 tests, d = .65 | Gollwitzer and Sheeran 2006 abstract | confirmed | None |
| d = .61 for getting started, d = .77 for not being derailed | Gollwitzer and Sheeran 2006 (chapter text not reachable) | unsupported | None; already listed under Not verified |
| MCII: 21 studies, 15,907 participants, g = 0.336, 0.465 with a person, 0.277 from a document, possible publication bias | Wang et al. 2021 abstract | confirmed | None |
| Behavior needs motivation, ability and a prompt at the same moment | Fogg 2009 abstract | confirmed | None |
| Fogg's practical advice is to shrink the behavior | Fogg 2009 (full text not read) | partly | None |
| Duolingo notification arms recover and lose effect with repetition | Yancey and Settles 2020 abstract | confirmed | None |
| Push API needs a server to push messages | MDN Push API page | confirmed | None |
| Periodic Background Sync experimental; Chrome only for installed apps; browser decides timing | MDN Periodic Background Sync page | confirmed | None |
| iCalendar supports RRULE and VALARM | RFC 5545 (page loads) | confirmed | None |
| Flow occurs in foreign language classrooms | Egbert 2003 abstract | confirmed | None |
| Challenging games helped students learn | Hamari et al. 2016 (title and Semantic Scholar summary) | confirmed | None |
| 85% rule is a result for machine learning classifiers | Wilson et al. 2019 abstract | confirmed | None; the paper also models biologically plausible networks |
| L2 anxiety r = -.36, 97 reports, N = 19,933 | Teimouri et al. 2019 abstract; erratum only adds a reference | confirmed | None |
| L2 self-efficacy r = .46, 37 studies, N = 23,050 | Goetze and Driver 2022 abstract | confirmed | None |
| Mastery experiences are the most dependable source of self-efficacy | Bandura 1977 abstract | confirmed | None |
| Feedback improves performance on average, a share lowers it, worse when aimed at the self | Kluger and DeNisi 1996 abstract (d = .41, over one-third negative) | confirmed | Not verified entry updated |
| Intelligence praise led to less persistence and worse performance after failure | Mueller and Dweck 1998 abstract | confirmed | None |
| Two meta-analyses (273 and 43 "studies") of growth-mindset interventions | Sisk et al. 2018 abstract | partly | Corrected: only k = 43 tested interventions; k = 273 was mind-set and achievement |
| Specific hard goals beat "do your best"; learning goals for complex new skills | Locke and Latham 2002 abstract (general) | partly | None; details not in the abstract |
| Proximal subgoals gave faster progress, self-efficacy and interest | Bandura and Schunk 1981 abstract | confirmed | None |
| 138 studies, N = 19,951, d = 0.40 [0.32, 0.48]; larger when recorded or public | Harkin et al. 2016 abstract | confirmed | None |
| Progress principle from workplace diaries | Amabile and Kramer 2011 HBR page (summary only) | partly | None |
| CEFR B1 descriptors | Council of Europe 2020 (rm.coe.int returns 403 to automated clients) | unreachable | None; wording matches the B1 text quoted in 07-spanish-syllabus |
| Can-Do statements "not a checklist of tasks to be demonstrated once and checked off" | ACTFL Can-Do page | confirmed | None (verbatim) |
| Plateau remedies are new goals, complexity and authentic input | Richards 2008 full text | partly | Corrected to the booklet's remedies |
| 98% of spoken language needs 6,000 to 7,000 word families | Nation 2006 abstract | partly | Corrected to "spoken English" |
| 9 Turkish learners; motivation varied; frustration with materials | Loewen et al. 2019 abstract | confirmed | None |
| Pedagogical agents: 43 studies, 3,088 participants, small significant effect | Schroeder et al. 2013 abstract | confirmed | None |
| Shortt et al. citation details | Crossref (35 studies included) | confirmed | None |
| Reminders hinder habit development; streaks create dependency | Stawarz et al. 2015 and Renfree et al. 2016 abstracts (OpenAlex) | confirmed | Not verified entry updated |
| MOT-01 graded moderate | Deci et al. 1999; Cameron and Pierce 1994; Mekler et al. 2017 | partly | Downgraded to weak (tangible-reward evidence applies by analogy) |
| MOT-02 graded moderate | Lepper et al. 1973; Deci et al. 1999 | partly | Downgraded to weak (tangible awards; analogy) |
| MOT-06 graded moderate | Lally et al. 2010; Silverman and Barasch 2023 | partly | Downgraded to weak (weekly target never compared with a streak; repair blunts the effect) |
| MOT-08 graded moderate | Milkman et al. 2021; Bandura 1977 | partly | Downgraded to weak (top arm paid rewards, did not test easy sessions) |
| MOT-10 graded strong | Gollwitzer and Sheeran 2006; Wang et al. 2021 | partly | Downgraded to moderate (form untested; document-based plans weaker) |
| MOT-14 caps choice screens at 4 options based on Patall | Patall et al. 2008 abstract | unsupported | Downgraded to weak with the reason |
| MOT-19 graded moderate | NCSSFL-ACTFL; Harkin et al. 2016 | partly | Downgraded to weak (guidance, not evidence; 2-day rule a design choice) |
| MOT-21 graded moderate | Bai et al. 2020; Hanus and Fox 2015; Sailer and Homner 2020 | partly | Downgraded to weak (competition with collaboration worked best in Sailer and Homner) |
| Grades of the other 22 rules | Their cited bases | confirmed | None |
| Spanish examples: accents, ¿ and ¡, Mexican usage (platillo, platicar, ¡Qué padre!, ¡Órale!, ¿Mande?), voseo and vosotros forms | Checked by hand | confirmed | None; "¿Dónde puedo reportarlo?" uses neutral "lo" for the loss, which is natural ("reportarla" would point to the suitcase) |
| MEM-23 band (75 to 92%) and MEM-28 order (ascending retrievability) | 01-memory-science design rules | confirmed | None |
| Wiki links resolve to existing notes and headings | Notes 01 to 15 | confirmed | None |
| Everything local; no cloud APIs | Project CLAUDE.md | partly | Verifier note on the opt-in data export (conflicts with "collects no personal data") |
| Non-DOI URLs load | Duolingo blog, MDN (2), RFC 5545, ACTFL, HBR, Richards PDF | confirmed | None |

## Could not check

- **Gollwitzer and Sheeran (2006), subgroup values.** The d = .61 and d = .77 values are unchecked. The Konstanz repository served only a download shell, and the search budget ran out.
- **Sailer and Homner (2020), selection-model result.** The paper's own wording on the selection model is unread. Springer and the Augsburg repository refused automated access. The correction rests on search snippets that quote the paper.
- **Gardner et al. (2012), the 66 days.** The "average of 66 days" and the Box 1 advice are unchecked (PMC, Europe PMC and BJGP blocked). Whether Lally et al. report 66 days as a mean or a median is also still open.
- **Hanus and Fox (2015).** The exam-score result and the sample size are unchecked. The 09-app-teardown verifier also notes a 2018 corrigendum, which was not read.
- **Hamari et al. (2014).** The count of 24 reviewed studies is unchecked (IEEE full text not loaded).
- **Gray et al. (2018).** The five strategy names were not checked against the paper (ACM returned 403).
- **Council of Europe (2020).** The URL returns 403 to automated clients. It was not marked dead, because the block looks like bot protection.
- **Richards (2008).** The Cambridge University Press imprint and the 2008 year are not printed in the author PDF.
- **Amabile and Kramer (2011).** The study size and the exact HBR wording are unchecked (the page shows only a summary).
- **Ryan et al. (2006), Locke and Latham (2002), Reeve (2009) and Fogg (2009).** Only abstracts or machine summaries were read, not the passages behind the specific details.
- **Items the note already lists as unverified and that were not reopened:**
  - Zagal et al. 2013;
  - Li, Ritzhaupt et al. (conference abstract);
  - "streak anxiety" as a construct;
  - L2-specific gamification meta-analyses;
  - Ross 1998;
  - the size of loss aversion;
  - the replication status of Mueller and Dweck;
  - the numeric effects in Sisk et al.;
  - the Notification Triggers API.
