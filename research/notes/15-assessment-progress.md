# Assessment and progress for a zero-to-B1 Latin American Spanish app

## Summary

- Measure many things and add none of them up. No single number (XP, streak, hours, words, a self-rating) predicts conversational ability. Show a profile: verified can-dos, natural-speed listening, a known-words range, speaking measures and a real-conversation log (Jiang et al. 2021; Campbell 1979; Li and Zhang 2021).
- Self-assessment correlates only moderately with performance (r = .466 over 67 studies; Li and Zhang 2021). Beginners overrate themselves most (Trofimovich et al. 2016; Izura et al. 2014). Self-assessment is useful as a learning activity (g = 0.585; Yan et al. 2022). It is weak as a measurement.
- The best cheap local proxies for oral proficiency are elicited imitation (r = .66 with proficiency; Kostromitina and Plonsky 2022) and on-device fluency measures. Speed and pause frequency correlate .59 to .62 with listener-judged fluency, and composites reach .72 to .76 (Suzuki et al. 2021).
- Yes/no vocabulary tests with pseudowords are quick and valid for form recognition (r = .8 with the VLT; Mochida and Harrington 2006). LexTALE-Esp floors out for beginners (mean 7.2 of 60 after 2.5 months) and is normed on Spain-based words (Izura et al. 2014). The app needs its own es-MX banded test.
- Adaptive testing gives accurate placement with fewer items (Weiss and Kingsbury 1984). It runs fully in the browser, but with no backend, item calibration must happen offline.
- Formative assessment helps, but the popular 0.4 to 0.7 effect claims are not supported. The weighted mean is 0.20 (Kingston and Nash 2011; Bennett 2011). Feedback must target the task, not the person, because over a third of feedback interventions lowered performance (Kluger and DeNisi 1996).
- The bridge to real conversation is a prep sheet, a partner rating taken on the learner's own device, and a self-reported log, always labeled as self-reported.
- In-session performance is not learning (Soderstrom and Bjork 2015). Every "achieved" claim needs unseen items and a delay.

## Findings

### Placement and computerized adaptive testing

**Claim: adaptive tests reach a decision with fewer items.** A computerized adaptive test (CAT) picks each item based on the test taker's earlier responses, so items sit near the current ability estimate (Chalhoub-Deville and Deville 1999). Weiss and Kingsbury (1984) report a series of studies in which adaptive mastery testing gave more accurate mastery classifications than conventional tests, using fewer questions. They also describe adaptive self-referenced testing for estimating change in one student's level, which is exactly a progress check. **Grade: moderate** (older review evidence, consistent with later psychometric practice).

**Claim: item difficulty can be predicted from item features, which reduces the need for human pilot testing.** Settles et al. (2020) used machine learning and NLP to estimate item difficulty for an adaptive English test and report reliable scores that align with other high-stakes tests. **Grade: weak** for this app. The paper is peer-reviewed, but its authors work for the vendor (Duolingo), it covers English, and its validation relied on pooled operational data (524,921 responses from 21,351 test sessions) (verifier: corrected; the difficulty method itself was built to replace human pilot testing, not to depend on pooled data). A static app can still seed difficulties from features (frequency rank, cognate status, sentence length, grammar stage), then recalibrate offline on pilot data.

**Claim: diagnostic, feedback-oriented testing exists at scale.** DIALANG offers tests in 14 European languages. It is based on the CEFR and gives diagnosis and feedback rather than certification. Its development analysed both items and self-assessment statements (Alderson and Huhta 2005). **Grade: moderate** as a precedent. Its vocabulary placement procedure is under Not verified.

**Claim: the official computer-based Spanish exam is adaptive.** The SIELE home page says it certifies Spanish "mediante un examen digital adaptado a cada candidato" (SIELE 2026b). **Grade: weak.** This is an official claim, and the page does not explain the mechanism.

Placement matters less for this app than for a school. Most users start at zero, and a test that a true beginner fails item after item only demoralizes. Placement should be offered to returning learners and then confirmed by early performance. A placed unit should start near the 65% initial accuracy that Koedinger et al. (2023) observed before practice, and rise from there. For grammar-weighted placement tests used in app marketing (WebCAPE), see [[09-app-teardown#Findings|app teardown findings]].

### Vocabulary size tests

**Claim: yes/no tests with pseudowords are a valid quick measure of receptive vocabulary.** Meara and Buxton (1987) proposed the format as an alternative to multiple choice. Huibregtse et al. (2002) showed that scores need correction for guessing and response style, and proposed a signal detection index. In 36 university learners, yes/no scores predicted Vocabulary Levels Test scores at r = .8 whatever the scoring method. Raw hits predicted best, partly because false alarms were rare in that sample (Mochida and Harrington 2006). **Grade: moderate.**

**Claim: LexTALE measures vocabulary well, but global proficiency only partly.** In Dutch and Korean learners of English, LexTALE predicted vocabulary well, correlated substantially with general proficiency and outperformed self-ratings (Lemhöfer and Broersma 2012). A partial replication with L1 Spanish (n = 288) and L1 Chinese (n = 266) learners of English found only low to moderate correlations with a standardized global proficiency measure (Puig-Mayenco et al. 2023). **Grade: moderate** for vocabulary. For the popular claim that a 5-minute vocabulary test measures overall proficiency, **Grade: weak** (contested).

**Claim: LexTALE-Esp discriminates natives from learners, but floors out for beginners.** It has 60 words and 30 nonwords, chosen by IRT from 90 of each, with words drawn from SUBTLEX-ESP. The score is the number of "yes" responses to words minus 2 times the "yes" responses to nonwords (maximum 60). Random responding scores about 0, and negative scores are possible. In the main sample, L1 speakers (n = 91) averaged 53.9 and L2 speakers (n = 123) averaged 11.9. Cronbach's alpha was .96. In a second sample, beginners after 2.5 months of classes (n = 100) averaged 7.2. Some rated themselves 6 or 7 out of 10 while scoring between -3 and 24, because they said yes to nearly anything that looked Spanish. The cognate *asesinato* discriminated poorly, probably because low-level learners recognized it from "assassin" (Izura et al. 2014). **Grade: moderate.**

Later work adds caveats. In two samples of native Spanish speakers (213 and 196 analysed) (verifier: corrected; all participants were screened as native speakers, and in Study 1, 136 of 231 lived in Mexico and 67 in Spain), split-half reliability was .75 and .70, with a ceiling effect in the second, and LexTALE-Esp correlated only about .4 with meaning-recognition tests. The authors read this as form recognition and meaning knowledge being partly different skills (Bermúdez-Margaretto and Brysbaert 2025). In 96 heritage learners, LexTALE-Esp predicted rated writing proficiency better than self-assessment did (ρ = .59 vs .48). The authors note that the test "was developed exclusively in Spain" (Lozano-Argüelles and Gatti 2025). **Grade: moderate** (two independent studies).

**Claim: vocabulary size tracks CEFR level loosely.** XLex scores for English learners were 2750 to 3250 of the top 5000 at B1, but teacher-placed B1 learners of French scored lower (Milton 2010). For 98% coverage of spoken English, about 6,000 to 7,000 word families are needed (Nation 2006). **Grade: moderate.** No Spanish B1 vocabulary figure was verified; see [[05-vocabulary-chunks#Not verified|vocabulary not verified]] and [[07-spanish-syllabus#Findings|syllabus findings]].

### Self-assessment and can-do statements

**Claim: self-assessment correlates moderately with measured performance.** Li and Zhang (2021) pooled 67 studies (97 samples, more than 68,500 participants) and found r = .466. Six moderators mattered: criteria type, presence and form of criteria, instrument, training, number of items, and instrument reliability. Skill and Likert-scale length did not matter. **Grade: strong.** Ross (1998) meta-analysed 60 correlations. In his own study of 236 learners, self-assessment validity depended on how much experience learners had with the skill being rated. **Grade: moderate.**

**Claim: many can-do statements are flawed as items.** Undergraduate Spanish learners (N = 382) rated themselves on 50 NCSSFL-ACTFL speaking statements. Rasch analysis flagged 15 as misfitting, and the suspected causes were vagueness, situations learners had not experienced, and several skills packed into one statement (Tigchelaar et al. 2017). **Grade: moderate** (one strong study, on Spanish learners).

**Claim: can-do self-assessment is reliable but a poor substitute for performance tests.** A retrospective "then-now" can-do survey over a stay abroad was highly reliable, and its items ordered as expected. Gains were significant on both the survey and the OPI, yet the two correlated only moderately (Brown et al. 2014). A can-do placement instrument had strong internal consistency, but its correlations with speaking and writing placement tests were weak, which the authors say rules it out as a replacement (Summers et al. 2019). **Grade: moderate.**

**Claim: weaker learners overrate themselves.** In 134 L2 speakers, those at the low end of comprehensibility and accentedness overestimated their speech, and those at the high end underestimated it (Trofimovich et al. 2016). In Kruger and Dunning (1999), bottom-quartile participants scored at the 12th percentile and estimated the 62nd. Among heritage learners, 49% rated themselves Advanced while a rated test placed 73% at Intermediate (Lozano-Argüelles and Gatti 2025). **Grade: moderate.** A counterpoint: in 929 adults rating their intelligence, the self-rating and test relationship was linear and showed no heteroscedasticity. Much of the classic Dunning-Kruger pattern may be regression to the mean plus a better-than-average effect (Gignac and Zajenkowski 2020). The practical point survives, because low scorers' self-ratings still sit far above their scores. The size of any special metacognitive deficit is uncertain.

**Claim: self-assessment improves learning when used as a formative activity.** Across 175 studies of self- and peer-assessment (19,383 participants), self-assessment interventions improved academic performance (g = 0.585), with larger effects in repeated-measures designs than in experiments (Yan et al. 2022) (verifier: corrected; the 175 studies cover both intervention types, not self-assessment alone). In 254 Korean sixth graders, regular self-assessment slightly improved English performance and confidence, and their accuracy grew over the semester (Butler and Lee 2010). **Grade: strong** for the general effect (meta-analysis, heterogeneous designs), **weak** for adult app learners specifically. Reviews call for more work on formative rather than summative self-assessment (Andrade 2019). Apps often include self-assessment items (Butler 2023). The European Language Portfolio places learner self-assessment at the centre of CEFR-based learning (Little 2005).

The CEFR descriptors themselves are Rasch-scaled teacher judgements (see [[07-spanish-syllabus#Findings|syllabus findings]]), and the NCSSFL-ACTFL statements are "not a checklist of tasks to be demonstrated once and checked off" (NCSSFL-ACTFL n.d.). Both point the same way: tick a can-do from task evidence, and use self-ratings for reflection.

### DELE and SIELE formats

**Claim: SIELE has a fixed four-test, 1000-point structure.** **Grade: strong** (official page; SIELE 2026a).

| Test | Tasks | Questions | Max time | Scoring | Points |
|---|---|---|---|---|---|
| Comprensión de lectura | 5 | 38 | 60 min | automatic | 250 |
| Comprensión auditiva | 6 | 38 | 55 min | automatic | 250 |
| Expresión e interacción escritas | 2 | not stated | 50 min | human raters | 250 |
| Expresión e interacción orales | 5 | not stated | 15 min | human raters | 250 |

SIELE Global includes all four tests (0 to 1000 points, certificate valid 5 years). Modalities S1 to S5 combine subsets, and S4 is speaking alone. Results always give a level, never a fail. Spoken prompts come as text and audio, and answers are recorded (SIELE 2026a; SIELE 2026b). SIELE uses several varieties of Spanish from across the Spanish-speaking world (see [[07-spanish-syllabus#Findings|syllabus findings]]). This suits a Latin American target.

**Claim: DELE A2 and B1 test the same four skills, and passing depends on grouped scores.** A secondary source says DELE A1 to C1 have four tests: reading, listening, written expression and interaction, and oral expression and interaction. Reading and listening are scored objectively, and writing and speaking by two trained examiners. Candidates pass on paired groups (reading with writing, listening with speaking) rather than on each test. **Grade: weak** (unsourced Wikipedia text). Task counts, durations and pass marks are under Not verified. The Instituto Cervantes page lists 2027 sessions. A2 is offered in seven sessions and B1 in five, and the page says a new exams website is being prepared, "Estamos preparando una nueva web de exámenes del Instituto Cervantes" (Instituto Cervantes 2026) (verifier: corrected; the phrase "en preparación" does not appear on this page).

For the app, the two exams fix a target shape: four skills weighted equally, speaking that includes interaction, and a short timed oral test.

### Formative assessment and feedback

**Claim: formative assessment helps, but less than often claimed.** Black and Wiliam (1998) reviewed firm evidence that strengthening frequent feedback produces substantial gains. Kingston and Nash (2011) screened more than 300 studies and found 13 usable ones (42 effect sizes). The median effect was .25 and the weighted mean .20. Moderator analyses suggested larger effects in English language arts (.32) than in mathematics (.17) or science (.09). Computer-based formative systems averaged .28. Bennett (2011) concludes that common quantitative claims derive from "untraceable, flawed, dated, or unpublished sources". **Grade: moderate** for a positive effect. **Myth** for the claim that formative assessment reliably yields 0.4 to 0.7.

**Claim: feedback helps on average, but often hurts when it targets the self.** In 607 effect sizes (23,663 observations), feedback interventions improved performance on average (d = .41), yet over one third decreased it. Effectiveness fell as attention moved from the task toward the self (Kluger and DeNisi 1996). Hattie and Timperley (2007) model effective feedback as answering where the learner is going, how they are doing, and where to go next. **Grade: strong** for the average effect and the share of negative effects. (verifier: downgraded from strong to moderate for the task-versus-self part. The one-third figure covers all feedback interventions, not only self-directed ones, and the task-versus-self result comes from moderator analyses that the authors offer as a preliminary theory.)

**Claim: corrective feedback works in L2, and prompts beat recasts.** Corrective feedback had a medium overall effect that was maintained over time, across 33 studies (Li 2010). In 15 classroom studies (N = 827), prompts were more effective than recasts, and effects were largest on free constructed responses (Lyster and Saito 2010). In immersion classrooms, recasts rarely led to student-generated repair, while elicitation, metalinguistic clues, clarification requests and repetition did (Lyster and Ranta 1997). Written corrective feedback improved accuracy across 21 studies, moderated by proficiency, setting and genre (Kang and Han 2015). **Grade: strong** for corrective feedback in general. (verifier: downgraded from strong to moderate for "prompts beat recasts". Lyster and Saito pooled classroom studies only, and Li (2010) found that implicit feedback effects were better maintained than explicit ones.)

**Claim: monitoring progress raises goal attainment.** Across 138 experiments, interventions that increased progress monitoring improved attainment (d = 0.40). Effects were larger when progress was recorded physically or made public (Harkin et al. 2016). **Grade: strong.** The motivational side is in [[10-motivation-habits#Findings|motivation findings]].

### Metrics that matter

**Hours.** Study time was the strongest predictor of vocabulary, grammar and oral gains for 54 English speakers learning Spanish on Babbel for 12 weeks (Loewen et al. 2020). In 40 English-speaking learners of Spanish, self-estimated hours of out-of-class contact interacted with cognitive measures and learning context in complex ways. Hours were not a simple dose (Segalowitz and Freed 2004). The Language Contact Profile is a standard questionnaire for estimating such contact (Freed et al. 2004). **Grade: moderate** that time on task predicts gains. **Weak** for any hour threshold, including vendor roadmaps such as Dreaming Spanish's input-hour levels (Dreaming Spanish n.d.; see [[02-sla-evidence#Findings|SLA findings]]).

**Known words.** Estimates are possible (see the section above), but each format measures something narrower than "knowing" a word. **Grade: moderate.**

**Speaking measures.** Perceived fluency was strongly associated with speed and pause frequency (r = .59 to .62, absolute values), moderately with pause duration (.46) and weakly with repair (.20). Composite measures reached .72 to .76. This comes from 263 effect sizes in 22 studies (Suzuki et al. 2021). **Grade: strong.** Accent, comprehensibility and intelligibility are partly independent, including for Spanish-speaking learners of English (Derwing and Munro 1997). **Grade: moderate.** "Speaking minutes" as a metric has no direct evidence. It is a dose count like hours. **Grade: weak.**

**Elicited imitation.** In an elicited imitation task (EIT), the learner hears a sentence and repeats it. Across 21 studies (1,089 participants), EI strongly discriminated proficiency levels (g = 1.34). Construct, sentence length and scoring method moderated the effect (Yan et al. 2016). A later meta-analysis of 46 reports (60 effect sizes) found r = .66 with other proficiency measures, stronger with longer stimuli (Kostromitina and Plonsky 2022). A Spanish EIT was validated with 37 learners against a simulated OPI (Bowden 2016). Longer items improved discrimination among advanced learners (Solon et al. 2019). **Grade: strong** for EI as a proficiency proxy. Validity of automated, on-device scoring is untested (see Conflicts).

**Metric corruption.** "The more any quantitative social indicator is used for social decision-making, the more subject it will be to corruption pressures" (Campbell 1979). **Grade: weak** (expert observation), but it is the reason every number in this app must be hard to game by repetition.

### Learning curves

**Claim: learners differ in starting point, much less in learning rate.** The data covered 1.3 million observations in 27 datasets from online practice systems in math, science and language. Initial accuracy averaged about 65%, from about 55% in the lower half to 75% in the upper half. Learning rate was strikingly similar, about 0.1 log-odds (about 2.5 percentage points) per practice opportunity (Koedinger et al. 2023). **Grade: moderate** (one group, many datasets). At that rate, an item type starting at 65% reaches about 83% after 10 opportunities. A skill tag whose curve stays flat signals bad content or a badly defined skill, not a slow learner.

**Claim: individual practice curves are better fit by exponential than power functions.** A survey of individual learners concluded that the exponential (or APEX) function, not the power law, best describes individual practice. The power law fits averages across people better (Heathcote et al. 2000). **Grade: moderate** (abstract-level reading). Projections drawn from group-average curves therefore misstate any one learner's future.

### Error notebook and error tracking

**Claim: errors followed by corrective feedback help learning, especially confident errors.** Errorful learning followed by corrective feedback is beneficial. Errors made with high confidence are corrected more readily than low-confidence ones (hypercorrection) (Metcalfe 2017; Butterfield and Metcalfe 2001). **Grade: moderate** (mostly laboratory).

**Claim: a learner-kept error notebook improves spoken accuracy.** No direct study was verified. The design rests on corrective feedback meta-analyses (Li 2010; Lyster and Saito 2010; Kang and Han 2015), on spaced retrieval of corrected forms ([[01-memory-science#Findings|memory findings]]) and on hypercorrection. **Grade: weak** (inference). Sibling rules already require logging tutor corrections and confusion pairs (see [[09-app-teardown#Design rules|app rules]] and [[05-vocabulary-chunks#Design rules|vocabulary rules]]). This note adds categories, recurrence rates and retirement.

### The bridge to real conversation

**Claim: interaction with people drives development, and remote interaction counts.** Interaction in synchronous computer-mediated communication and face to face both had significant effects on L2 development, with no significant difference between modes (k = 14; Ziegler 2016). Interaction research broadly supports negotiation and feedback (Loewen and Sato 2018). **Grade: moderate** (verifier: downgraded from strong, because the remote-interaction part rests on 14 studies from 1990 to 2012, before video tutoring platforms, and a non-significant difference between modes does not show that they are equivalent). Video lessons with a tutor or exchange partner therefore count as real interaction.

**Claim: telecollaboration brings practical challenges.** A qualitative synthesis of 2010 to 2015 studies grouped findings into views, language learning, intercultural learning, challenges and needs (Çiftçi and Savaş 2018). **Grade: weak** (qualitative synthesis). No outcome study of tutor marketplaces such as italki was found. Prep sheets and debriefs rest on the corrective feedback evidence above, on task repetition ([[04-speaking-fluency#Findings|speaking findings]]) and on partner-rated comprehensibility (Derwing and Munro 1997).

### How to measure "conversational"

The target is CEFR B1 overall oral interaction: "Can enter unprepared into conversation on familiar topics, and express personal opinions and exchange information on topics that are familiar, of personal interest or pertinent to everyday life" (Council of Europe 2020). **Grade: strong** as a definition. The gold-standard measures (OPI, DELE and SIELE speaking) use human raters, and cloud speech scoring services are excluded here by the local-only constraint. A local measure must be a composite of proxies, each with known validity:

1. Task success in goal-based role plays tied to B1 interaction descriptors (verified can-dos).
2. Elicited imitation (r = .66; Kostromitina and Plonsky 2022).
3. Utterance fluency on free speech (composites up to .76 with perceived fluency; Suzuki et al. 2021).
4. Comprehension of unscripted audio at natural speed.
5. Human partner ratings of task success and comprehensibility (Derwing and Munro 1997).

**Grade: moderate** for each component, **weak** for the composite, which has not been validated as a whole. App evidence shows why this matters. Duolingo learners who completed beginner Spanish or French courses reached Intermediate Low in reading and Novice High in listening, and "No other skills were assessed" (Jiang et al. 2021; authors mostly Duolingo staff). Babbel learners made modest oral gains (Loewen et al. 2020).

### How to avoid a false sense of progress

**Claim: performance during practice is a poor index of learning.** Learners read ease and fluency as learning (Soderstrom and Bjork 2015; Bjork et al. 2013). Judgements of learning are made with the answer present, which produces "illusions of competence" that fail at test (Koriat and Bjork 2005). **Grade: strong.**

The sources of false progress in a language app follow from the findings above:

- recognition counted as knowledge (yes/no or multiple choice standing in for recall);
- immediate scores counted as retention;
- practised items reused as test items;
- self-ratings counted as levels (Li and Zhang 2021);
- one skill's gains shown as general ability (Jiang et al. 2021);
- dose counts (minutes, streaks) shown as proficiency (Campbell 1979).

**Grade: strong** for the mechanisms, **weak** for any claim about their size in this app.

## Design rules

1. **ASM-01** (moderate): Offer placement only to learners who report prior Spanish study; run it as an adaptive test that selects each item at the current ability estimate and stops at a standard error of 0.45 logits or less, 30 items, or 15 minutes, whichever comes first. Basis: Weiss and Kingsbury 1984; Chalhoub-Deville and Deville 1999.
2. **ASM-02** (moderate): Build placement from at least 3 strands (natural-speed listening, a yes/no vocabulary sample with pseudowords, and at least 5 spoken sentence repetitions); a placement must never rest on vocabulary size or self-assessment alone. Basis: Puig-Mayenco et al. 2023; Summers et al. 2019; Li and Zhang 2021.
3. **ASM-03** (weak): After placement, check the first 20 scored items of the placed unit; if accuracy is below 60% or above 95%, offer a move down or up one milestone in one tap. Basis: Koedinger et al. 2023; Weiss and Kingsbury 1984.
4. **ASM-04** (moderate): Include at least 1 pseudoword per 2 real words in every yes/no vocabulary check, score it as percent yes to words minus percent yes to pseudowords (floored at 0), and discard and re-run a session whose pseudoword false-alarm rate exceeds 25%. Basis: Izura et al. 2014; Huibregtse et al. 2002; Meara and Buxton 1987. (verifier: the hits-minus-false-alarms score matches Izura et al.'s footnoted percent formula, but Huibregtse et al. argue that such corrections do not handle response style and propose a signal detection index instead; the 25% re-run cut-off has no source.)
5. **ASM-05** (weak): Generate pseudowords that follow Spanish spelling and endings but are at Levenshtein distance 2 or more from every entry in an English word list and every Spanish lemma, and drop any pseudoword that more than 10% of pilot native speakers accept. Basis: Izura et al. 2014.
6. **ASM-06** (weak): Show the known-words estimate only as a range (90% interval) combining scheduler data on taught lemmas with a banded yes/no sample of at least 20 words per 1,000-lemma band, and report transparent cognates as a separate count. Basis: Mochida and Harrington 2006; Bermúdez-Margaretto and Brysbaert 2025; Izura et al. 2014.
7. **ASM-07** (moderate): Count a taught lemma as known only after a correct meaning-recall or form-recall retrieval at least 7 days after its first introduction; recognition-format successes never count. Basis: Soderstrom and Bjork 2015; Bermúdez-Margaretto and Brysbaert 2025.
8. **ASM-08** (moderate): Never use LexTALE-Esp or any test normed on Spain-only word lists to track A1 or A2 progress; offer such a test, if its licence allows, only as an optional benchmark from milestone B1 onward. Basis: Izura et al. 2014; Lozano-Argüelles and Gatti 2025.
9. **ASM-09** (weak; verifier: downgraded from moderate, because the misfit causes in Tigchelaar et al. are the authors' suspicions from one Rasch study and no source tests single-skill wording as a remedy): Write every can-do statement as 1 skill, 1 concrete situation and 1 observable outcome; a validator rejects statements with more than 1 skill verb or with "and" joining two activities. Basis: Tigchelaar et al. 2017; Ross 1998.
10. **ASM-10** (moderate): Allow a self-rating of a can-do only after the learner has attempted its linked task, show the rating criteria (a 3 to 5 point rubric) on the rating screen, and never let a self-rating unlock content, tick a can-do or set a level. Basis: Li and Zhang 2021; Summers et al. 2019; Ross 1998.
11. **ASM-11** (weak; verifier: downgraded from moderate, because the sources show miscalibration and benefits of self-assessment practice but none tests a plotted calibration view, and the 14-day interval and 2-point gap have no source): Every 14 days, show a calibration view that plots self-rating against task score for the same can-dos and highlights any gap of 2 or more rubric points, with one line on what to practise next. Basis: Trofimovich et al. 2016; Kruger and Dunning 1999; Yan et al. 2022.
12. **ASM-12** (moderate): Tick a can-do as achieved only after its task is passed on unseen content (prompts, audio or partners not used in practice) on 2 separate days, consistent with MOT-19, with at least 1 pass containing a free spoken response. Basis: Soderstrom and Bjork 2015; Koriat and Bjork 2005; Lyster and Saito 2010.
13. **ASM-13** (weak): Draw every checkpoint from an item pool so that at most 20% of its items appeared in that learner's earlier practice or checkpoints, and log item exposure per learner on the device. Basis: Koriat and Bjork 2005; Soderstrom and Bjork 2015.
14. **ASM-14** (weak; verifier: downgraded from moderate, because no source compares a profile with a composite progress display, and Campbell 1979 is graded weak in this note): Show progress as a profile of at least 5 separate indicators (verified can-dos, natural-speed listening, known-words range, speaking measures, real-conversation log) and never as one composite score or percentage. Basis: Jiang et al. 2021; Campbell 1979; Li and Zhang 2021.
15. **ASM-15** (weak): Log time per strand (listening input, reading input, speaking output, writing output, explicit study, review) and show hours per strand next to the skill indicators; label any hours-to-level projection as a range and name its sources. Basis: Loewen et al. 2020; Segalowitz and Freed 2004; Dreaming Spanish n.d.
16. **ASM-16** (weak): Count speaking minutes only from learner speech detected by on-device voice activity detection (silence and model audio excluded), reported separately for repetition, cued and free speech. Basis: Segalowitz and Freed 2004; Suzuki et al. 2021.
17. **ASM-17** (moderate): For every free-speech recording of 30 s or longer, compute on the device at least speech rate (syllables per second), mean length of run, and mid-clause pause rate at a stated pause threshold (default 250 ms); compare each learner only with their own earlier recordings on the same task type. Basis: Suzuki et al. 2021; Segalowitz and Freed 2004.
18. **ASM-18** (moderate): Run a Spanish elicited imitation task of at least 30 sentences of graded length every 8 weeks with a parallel form, and show its result as a trend line, not a CEFR level, until on-device scoring correlates at r = .80 or higher with 2 human raters on at least 50 recordings. Basis: Kostromitina and Plonsky 2022; Yan et al. 2016; Bowden 2016; Solon et al. 2019.
19. **ASM-19** (weak): Build every listening checkpoint from unmodified natural-speed audio, with at least 2 Latin American speakers whose voices were not used in that unit's practice. Basis: Jiang et al. 2021; Council of Europe 2020.
20. **ASM-20** (moderate; verifier: downgraded from strong, because the task-versus-self evidence comes from moderator analyses in one meta-analysis, the "next step" part rests on a conceptual model, and the linter is untested): Phrase every assessment result at task level (what was done, what was missed) and end it with 1 named next step (a unit, review set or mission); a linter rejects result text that refers to the learner's ability or talent. Basis: Kluger and DeNisi 1996; Hattie and Timperley 2007.
21. **ASM-21** (weak; verifier: downgraded from moderate, because this note grades the error notebook itself as weak inference, and the 10-category taxonomy and 24-hour window have no source): Store every corrected error with a category from a fixed Spanish taxonomy of at least 10 categories, the wrong form, the corrected form, the source (app, tutor, self) and the date, and turn it into a scheduled retrieval item within 24 hours. Basis: Li 2010; Kang and Han 2015; Metcalfe 2017.
22. **ASM-22** (weak): Compute each error category's rate per 100 opportunities over rolling 4-week windows; schedule a targeted mini-lesson when the rate has not fallen below its first-window value for 2 consecutive windows, and retire a category from the active list after 2 windows below 2 per 100. Basis: Koedinger et al. 2023; Lyster and Saito 2010.
23. **ASM-23** (moderate): When a learner marks high confidence and answers wrong, show a distinct correction screen, re-test the item later in the same session and again after at least 1 day. Basis: Butterfield and Metcalfe 2001; Metcalfe 2017.
24. **ASM-24** (moderate): Generate a prep sheet for every human conversation with 1 to 3 target can-dos, 5 to 10 target chunks, a request to prompt before giving the correct form, and a 3-item partner rating (task done yes or no, comprehensibility 1 to 9, number of switches to English) entered on the learner's device. Basis: Lyster and Ranta 1997; Lyster and Saito 2010; Derwing and Munro 1997.
25. **ASM-25** (weak): Log real-world missions and human conversations with date, minutes, partner type and outcome, label them "self-reported" in every view, and never let a self-reported entry alone verify a can-do. Basis: Freed et al. 2004; Ross 1998.
26. **ASM-26** (weak): Award the "conversational B1" milestone only when all B1 spoken-interaction can-dos are verified (ASM-12), a natural-speed listening checkpoint is passed at 70% or higher, and at least 5 human conversations of 10 minutes or more over at least 3 weeks are logged, the last 3 with partner-rated task success and comprehensibility of 6 or more. Basis: Council of Europe 2020; Ziegler 2016; Derwing and Munro 1997.
27. **ASM-27** (moderate): Compute a learning curve (error rate by practice opportunity) per skill tag from pilot data, and flag for content review any tag whose error rate does not fall by at least 10 percentage points over its first 10 opportunities. Basis: Koedinger et al. 2023; Heathcote et al. 2000.
28. **ASM-28** (weak): Show any forward projection as a band no more than 4 weeks ahead, fitted to that learner's own data with the start date shown; never project from group-average curves. Basis: Heathcote et al. 2000; Koedinger et al. 2023.
29. **ASM-29** (weak): Never copy or paraphrase DELE or SIELE items; label exam-style practice "modeled on the SIELE format", and never show a predicted exam result narrower than one CEFR band. Basis: SIELE 2026a; Bennett 2011.
30. **ASM-30** (moderate): For each finished unit, sample 10 of its items 21 to 35 days after the unit ends as a delayed probe, and show delayed accuracy next to the unit's immediate accuracy in the progress view. Basis: Soderstrom and Bjork 2015; Bjork et al. 2013.

Related rule sets: scheduling and calibration in [[01-memory-science#Design rules|memory rules]], hours by strand in [[02-sla-evidence#Design rules|SLA rules]], controlled and spontaneous pronunciation reporting in [[03-listening-pronunciation#Design rules|listening rules]], prep packs in [[04-speaking-fluency#Design rules|speaking rules]], lemma counting in [[05-vocabulary-chunks#Design rules|vocabulary rules]], three-way mastery in [[06-grammar-acquisition#Design rules|grammar rules]], skill levels and CEFR claims in [[09-app-teardown#Design rules|app rules]], can-do display in [[10-motivation-habits#Design rules|motivation rules]], on-device recognition in [[12-browser-speech-audio#Design rules|browser speech rules]] and [[13-architecture-ai#Design rules|architecture rules]], and exam text reuse in [[14-content-licensing-qa#Design rules|licensing rules]].

## Spanish-specific notes

**Cognates inflate recognition scores for English speakers.** Words like *hospital*, *chocolate*, *teléfono* and *importante* are "known" on day one. Izura et al. (2014) saw *asesinato* lose discrimination through "assassin". The known-words range (ASM-06) shows transparent cognates as a separate count, and the yes/no bands sample non-cognates in proportion. Pseudowords must not look like English words with a Spanish ending (ASM-05). A coinage such as *rapidación*, an English-looking root plus a Spanish suffix, would be accepted by honest English speakers who have never met it.

**LexTALE-Esp is Spain-normed and low-frequency at the top.** Its words came from a subtitle corpus compiled in Spain (Izura et al. 2014), and its difficult items include *cenefa*, *laúd* and *alpiste*. It can serve as a B1+ benchmark. It cannot track A1 or A2 progress. (verifier: its norms come from Oviedo students, but in Bermúdez-Margaretto and Brysbaert 2025 a native sample living mostly in Mexico averaged 0.80 of the maximum, so the Spain bias for native speakers may be small; its effect on learners taught Latin American Spanish is untested.)

**The app's own frequency bands should be es-MX or es-419.** Sample band words from the app's spoken-weighted list ([[05-vocabulary-chunks#Design rules|vocabulary rules]]) and tag Spain-only items (*ordenador*, *vale* as OK) out of the test.

**Syllable counts for speech rate need fixed rules.** Spanish orthography makes syllabification from a transcript easy. In connected speech, though, vowels across word boundaries often merge (*la_amiga*, *mi_hermano*). The fluency module must state whether it merges these and keep the rule fixed, or speech rate will jump with a rule change. Count Spanish fillers (*eh*, *este*, *pues*, *bueno*, *o sea*) as filled pauses, separately from English fillers, as in SPK-29.

**Error taxonomy for English speakers (ASM-21).** The starred forms are wrong for the intended meaning:

- Gender agreement: *\*la problema* becomes "el problema"; *\*Las manos están frío* becomes "Las manos están frías".
- *ser* and *estar*: *\*Soy cansado* (for "I'm tired") becomes "Estoy cansado".
- Preterite and imperfect: *\*Cuando fui niño, jugué fútbol todos los días* becomes "Cuando era niño, jugaba fútbol todos los días".
- *por* and *para*: *\*Gracias para la ayuda* becomes "Gracias por la ayuda".
- *gustar*-type verbs: *\*Yo gusto los tacos* becomes "Me gustan los tacos".
- Personal *a*: *\*Veo mi hermana* becomes "Veo a mi hermana".
- Subjunctive triggers: *\*Quiero que tú vienes* becomes "Quiero que vengas".
- Clitic placement: *\*Lo quiero comprarlo* becomes "Lo quiero comprar." or "Quiero comprarlo."
- False friends and calques: *\*Estoy embarazada* (for "embarrassed") becomes "Me da vergüenza" (in Mexico also "Me da pena"); *\*Soy 25 años* becomes "Tengo 25 años".
- Written accents: *\*Esta en la casa* becomes "Está en la casa".

**Can-do exponents in neutral Mexican-based Spanish.** UI text stays in English, and each can-do carries a Spanish exponent:

- "Can ask for the bill in a restaurant": "¿Me trae la cuenta, por favor?"
- "Can tell what you did last weekend": "El sábado fui al mercado con mi hermana y compramos fruta."
- "Can return a faulty purchase": "Compré estos zapatos ayer y ya se rompió la suela. ¿Me los puede cambiar?"
- "Can ask for directions and follow them": "Disculpe, ¿cómo llego a la estación del metro?"

**Prep sheet lines for a tutor or exchange partner (ASM-24).** Use *tú* with a tutor unless the learner chooses *usted*:

- "Hola, estoy en nivel A2. Hoy quiero practicar cómo contar lo que hice el fin de semana."
- "Si me equivoco, por favor pídeme que lo intente otra vez antes de darme la forma correcta."
- "Al final, ¿me puedes decir del 1 al 9 qué tan fácil fue entenderme?"
- "¿Cuántas veces tuvimos que usar inglés?"

*Qué tan* and *platicar* are Latin American choices; avoid Peninsular *cómo de* in model text.

**Missions should name a place, a person and a checkable outcome.** "Pide un café con leche y pregunta si tienen leche de almendra." "Platica 10 minutos con tu tutor sobre tus planes para el verano." A Spanish-speaking partner in the US counts as much as a trip to Mexico.

**SIELE fits the variety better than a Spain-only norm.** SIELE is co-promoted by UNAM and uses several varieties ([[07-spanish-syllabus#Findings|syllabus findings]]). Learners aiming at a certificate can be pointed at SIELE S3 or S4 (listening plus speaking, or speaking alone), which match the app's conversational focus.

## Ambitious ideas

1. **Local adaptive placement and re-placement.** A Rasch or 2PL model in plain JavaScript, with item difficulties seeded from features (frequency rank, cognate tag, sentence length, grammar stage) and recalibrated offline from pilot exports. The same engine runs short adaptive progress probes each month. Evidence: Weiss and Kingsbury 1984 (fewer items, better classification, self-referenced change); Settles et al. 2020 (feature-based difficulty, vendor).

2. **"Repite la frase": an on-device Spanish EIT.** Thirty graded sentences, repeated aloud, scored by word alignment between a local recognizer's transcript and the target, with parallel forms every 8 weeks. Until the local scorer matches human raters (ASM-18), it shows only a personal trend. Evidence: Kostromitina and Plonsky 2022; Yan et al. 2016; Bowden 2016. Model choices belong to [[12-browser-speech-audio#Ambitious ideas|browser speech ideas]].

3. **Then and now recordings instead of then-now surveys.** Every month the learner describes the same kind of picture for 60 s. The app plays month 1 beside the current month and shows speech rate, mean length of run and mid-clause pauses. Evidence: retrospective can-do surveys correlate only moderately with OPI gains (Brown et al. 2014), while utterance measures track perceived fluency (Suzuki et al. 2021).

4. **Calibration coach.** Before a can-do task the learner predicts a rubric score, then does the task. Over weeks the app shows the gap shrinking and teaches the rubric criteria. Evidence: criteria and training moderate self-assessment accuracy (Li and Zhang 2021); self-assessment interventions raise performance (Yan et al. 2022); improving skill improves calibration (Kruger and Dunning 1999). This feeds MOT-30 in [[10-motivation-habits#Design rules|motivation rules]].

5. **Honest known-words meter.** A range bar with three layers: lemmas proven by delayed recall, lemmas estimated from the yes/no bands, and transparent cognates. Each layer carries its own interval. Evidence: Mochida and Harrington 2006; Bermúdez-Margaretto and Brysbaert 2025; Izura et al. 2014.

6. **Error genome with retirement.** Each error category gets a recurrence curve. Categories that fall below threshold move to a "retired errors" list, which is concrete progress evidence that cannot be gamed by replaying easy lessons. Evidence: Metcalfe 2017; Lyster and Saito 2010; Koedinger et al. 2023.

7. **Partner check on the learner's phone.** At the end of a tutor or tandem session, the learner hands over the device. The partner taps three ratings (task done, comprehensibility 1 to 9, switches to English). Nothing leaves the device. Evidence: Derwing and Munro 1997; Ziegler 2016.

8. **Mission passport and portfolio export.** Missions per unit, a 60-s recorded debrief, and a learner-owned portfolio file in European Language Portfolio style. It holds verified can-dos, selected recordings and partner ratings, exported locally for a tutor or teacher. Evidence: Little 2005; Harkin et al. 2016.

9. **Item and curve QA from opt-in manual exports.** Volunteers export an anonymized local file by hand. On the developer machine, a script refits item difficulties and per-tag learning curves, flags flat curves (ASM-27) and ships new difficulty tables with the next release. No telemetry. Evidence: Koedinger et al. 2023; Heathcote et al. 2000.

10. **Exam bridge without exam content.** A SIELE-shaped checkpoint (four skills, 250 points each, 15-minute speaking block) built from the app's own items, reporting a band with its uncertainty. Evidence: SIELE 2026a; Bennett 2011.

## Conflicts and open questions

- **Self-assessment: tool or measure?** As a learning activity it works (Yan et al. 2022). As a measure it is moderate at best (Li and Zhang 2021) and weak for placement in productive skills (Summers et al. 2019). Resolution here: self-ratings drive reflection and calibration, never levels (ASM-10). This answers the open question in [[10-motivation-habits#Conflicts and open questions|motivation open questions]].
- **Dunning-Kruger or regression to the mean?** L2 data show low-end overestimation (Trofimovich et al. 2016). Gignac and Zajenkowski (2020) argue that much of the classic pattern is statistical. The design consequence is the same either way, but copy should not tell learners they are "unaware".
- **Vocabulary tests as proficiency.** Lemhöfer and Broersma (2012) support LexTALE as a partial proficiency proxy. Puig-Mayenco et al. (2023) find low to moderate correlations. The app treats vocabulary as one indicator among five (ASM-14).
- **Automated EI and fluency scoring on device.** No validation of a browser-run recognizer scoring beginner Spanish was found. Recognizers trained on fluent speech may silently "fix" learner errors, which would inflate EI scores. Validation against human raters is a release gate (ASM-18). Model choice is open in [[13-architecture-ai#Conflicts and open questions|architecture open questions]].
- **No backend, no calibration.** IRT calibration and learning-curve QA need pooled data. Without telemetry, the only route is opt-in manual export (idea 9). Whether enough volunteers will export is unknown.
- **Formative assessment effect size.** Black and Wiliam (1998) report substantial gains. Kingston and Nash (2011) find a weighted mean of .20, and Bennett (2011) calls the larger claims untraceable. Plan for small effects that add up over many cycles, not one big lift.
- **Hours as a metric.** Time on task predicts gains (Loewen et al. 2020), but contact hours interact with cognition and context (Segalowitz and Freed 2004). Vendor hour ladders are unvalidated for English speakers learning Spanish ([[02-sla-evidence#Conflicts and open questions|SLA open questions]]).
- **The B1 milestone thresholds** in ASM-26 (70% listening, 5 conversations, comprehensibility 6 of 9) are design anchors, not research values. They need pilot data.
- **Delayed probes cost session time.** ASM-30 spends review slots on measurement. Retrieval is also practice ([[01-memory-science#Findings|memory findings]]), so the cost is low, but the best sampling rate is untested.
- **DELE or SIELE as an external target.** SIELE's multi-variety stance suits the app. DELE details could not be verified, so no rule depends on DELE format.

## Not verified

- **Search budget.** The session's web search budget ran out partway through. Later checks used direct DOI lookups only, so some topics (CEFR self-assessment grid validation, automated EI scoring, tutor-platform outcomes) were not searched.
- **DELE A2 and B1 formats.** Task counts, durations and pass marks. The Instituto Cervantes level pages redirect to a general page whose exam section is "en preparación". (verifier: the redirect is confirmed, but the page's wording is "Estamos preparando una nueva web de exámenes del Instituto Cervantes", not "en preparación".) Spanish Wikipedia says candidates need "más de un 66%" in each skill group, without a source. A commonly repeated figure of 30 of 50 points per group conflicts with that. Neither is used.
- **SIELE CEFR cut scores.** The conversion tables on siele.org are images and were not read.
- **Ross (1998) average correlations.** Secondary sources report a mean of .63 and .55 for speaking. Only the abstract was read.
- **Spanish EIT format.** The often-cited format (30 sentences of increasing syllable length, each scored 0 to 4) was not confirmed. Sample sizes and correlations in Solon et al. (2019) and the parallel-forms reliability study by Faretta-Stutenberg et al. (2023) were not read.
- **Dunlosky and Rawson (2012),** "Overconfidence produces underachievement" (Learning and Instruction 22(4), 271-280): abstract not available, so not used.
- **Lalande (1982),** "Reducing composition errors: An experiment" (Modern Language Journal 66(2), 140-149), often cited for error logs: only metadata confirmed, not used.
- **DIALANG Vocabulary Size Placement Test.** Item counts and routing rules (CEFR 2001 Appendix C) could not be accessed.
- **Licensing of LexTALE-Esp** for redistribution inside an app.
- **Spanish L2 vocabulary tests** seen only as search snippets: Chandler (2021), a vocabulary levels test for L2 Spanish, and Robles-García, Wallace and Sánchez-Gutiérrez (2022), a multiple-choice placement test.
- **Heathcote et al. (2000)** was read only at summary level. Their data set counts are not given here.
- **Koedinger et al. (2023)** opportunities-to-mastery figures beyond the abstract were not checked.
- **Standards for Educational and Psychological Testing (AERA, APA and NCME 2014).** Exact standard numbers on reporting measurement error could not be extracted from the open-access PDF.
- **Hulstijn (2011)** on basic and higher language cognition: the open-access PDF text could not be extracted.
- **Pause threshold.** 250 ms as a common default in fluency research was not checked against a source. (verifier: partly resolved. The 250 ms boundary goes back to Goldman-Eisler (1968), and De Jong and Bosker (2013, DiSS proceedings) tested thresholds from 100 to 1000 ms; a later review reports 250 to 300 ms as optimal, but the primary text was not read.)

## Sources

1. Alderson, J. C., & Huhta, A. (2005). The development of a suite of computer-based diagnostic tests based on the Common European Framework. Language Testing, 22(3), 301-320. https://doi.org/10.1191/0265532205lt310oa
2. Andrade, H. L. (2019). A critical review of research on student self-assessment. Frontiers in Education, 4, 87. https://doi.org/10.3389/feduc.2019.00087
3. Bennett, R. E. (2011). Formative assessment: A critical review. Assessment in Education: Principles, Policy & Practice, 18(1), 5-25. https://doi.org/10.1080/0969594X.2010.513678
4. Bermúdez-Margaretto, B., & Brysbaert, M. (2025). How efficient is translation in language testing? Deriving valid student vocabulary tests in Spanish (StuVoc1-Esp and StuVoc2-Esp) from established English tests. Behavior Research Methods, 57(7), 183. https://doi.org/10.3758/s13428-025-02708-0
5. Bjork, R. A., Dunlosky, J., & Kornell, N. (2013). Self-regulated learning: Beliefs, techniques, and illusions. Annual Review of Psychology, 64, 417-444. https://doi.org/10.1146/annurev-psych-113011-143823
6. Black, P., & Wiliam, D. (1998). Assessment and classroom learning. Assessment in Education: Principles, Policy & Practice, 5(1), 7-74. https://doi.org/10.1080/0969595980050102
7. Bowden, H. W. (2016). Assessing second-language oral proficiency for research: The Spanish elicited imitation task. Studies in Second Language Acquisition, 38(4), 647-675. https://doi.org/10.1017/S0272263115000443
8. Brown, N. A., Dewey, D. P., & Cox, T. L. (2014). Assessing the validity of can-do statements in retrospective (then-now) self-assessment. Foreign Language Annals, 47(2), 261-285. https://doi.org/10.1111/flan.12082
9. Butler, Y. G. (2023). Self-assessment in second language learning. Language Teaching, 57(1), 42-56. https://doi.org/10.1017/S0261444822000489
10. Butler, Y. G., & Lee, J. (2010). The effects of self-assessment among young learners of English. Language Testing, 27(1), 5-31. https://doi.org/10.1177/0265532209346370
11. Butterfield, B., & Metcalfe, J. (2001). Errors committed with high confidence are hypercorrected. Journal of Experimental Psychology: Learning, Memory, and Cognition, 27(6), 1491-1494. https://doi.org/10.1037/0278-7393.27.6.1491
12. Campbell, D. T. (1979). Assessing the impact of planned social change. Evaluation and Program Planning, 2(1), 67-90. https://doi.org/10.1016/0149-7189(79)90048-X
13. Chalhoub-Deville, M., & Deville, C. (1999). Computer adaptive testing in second language contexts. Annual Review of Applied Linguistics, 19, 273-299. https://doi.org/10.1017/S0267190599190147
14. Çiftçi, E. Y., & Savaş, P. (2018). The role of telecollaboration in language and intercultural learning: A synthesis of studies published between 2010 and 2015. ReCALL, 30(3), 278-298. https://doi.org/10.1017/S0958344017000313
15. Council of Europe (2020). Common European Framework of Reference for Languages: Learning, teaching, assessment. Companion volume. Council of Europe Publishing. https://rm.coe.int/16809ea0d4
16. Derwing, T. M., & Munro, M. J. (1997). Accent, intelligibility, and comprehensibility: Evidence from four L1s. Studies in Second Language Acquisition, 19(1), 1-16. https://doi.org/10.1017/S0272263197001010
17. Dreaming Spanish (n.d.). What are the 7 levels and the number of hours for each one based on? (vendor support article). https://dreamingspanish.freshdesk.com/support/solutions/articles/158000407386-what-are-the-7-levels-and-the-number-of-hours-for-each-one-based-on-
18. Freed, B. F., Dewey, D. P., Segalowitz, N., & Halter, R. (2004). The Language Contact Profile. Studies in Second Language Acquisition, 26(2). https://doi.org/10.1017/S027226310426209X
19. Gignac, G. E., & Zajenkowski, M. (2020). The Dunning-Kruger effect is (mostly) a statistical artefact: Valid approaches to testing the hypothesis with individual differences data. Intelligence, 80, 101449. https://doi.org/10.1016/j.intell.2020.101449
20. Harkin, B., Webb, T. L., Chang, B. P. I., Prestwich, A., Conner, M., Kellar, I., Benn, Y., & Sheeran, P. (2016). Does monitoring goal progress promote goal attainment? A meta-analysis of the experimental evidence. Psychological Bulletin, 142(2), 198-229. https://doi.org/10.1037/bul0000025
21. Hattie, J., & Timperley, H. (2007). The power of feedback. Review of Educational Research, 77(1), 81-112. https://doi.org/10.3102/003465430298487
22. Heathcote, A., Brown, S., & Mewhort, D. J. K. (2000). The power law repealed: The case for an exponential law of practice. Psychonomic Bulletin & Review, 7(2), 185-207. https://doi.org/10.3758/BF03212979
23. Huibregtse, I., Admiraal, W., & Meara, P. (2002). Scores on a yes-no vocabulary test: Correction for guessing and response style. Language Testing, 19(3), 227-245. https://doi.org/10.1191/0265532202lt229oa
24. Instituto Cervantes (2026). Exámenes DELE: convocatorias (official page, accessed 12 December 2026). https://cervantes.org/es/examenes/dele
25. Izura, C., Cuetos, F., & Brysbaert, M. (2014). Lextale-Esp: A test to rapidly and efficiently assess the Spanish vocabulary size. Psicológica, 35(1), 49-66. https://www.uv.es/revispsi/articulos1.14/3IZURA.pdf
26. Jiang, X., Rollinson, J., Plonsky, L., Gustafson, E., & Pajak, B. (2021). Evaluating the reading and listening outcomes of beginning-level Duolingo courses. Foreign Language Annals, 54(4), 974-1002. https://doi.org/10.1111/flan.12600
27. Kang, E., & Han, Z. (2015). The efficacy of written corrective feedback in improving L2 written accuracy: A meta-analysis. The Modern Language Journal, 99(1), 1-18. https://doi.org/10.1111/modl.12189
28. Kingston, N., & Nash, B. (2011). Formative assessment: A meta-analysis and a call for research. Educational Measurement: Issues and Practice, 30(4), 28-37. https://doi.org/10.1111/j.1745-3992.2011.00220.x
29. Kluger, A. N., & DeNisi, A. (1996). The effects of feedback interventions on performance: A historical review, a meta-analysis, and a preliminary feedback intervention theory. Psychological Bulletin, 119(2), 254-284. https://doi.org/10.1037/0033-2909.119.2.254
30. Koedinger, K. R., Carvalho, P. F., Liu, R., & McLaughlin, E. A. (2023). An astonishing regularity in student learning rate. Proceedings of the National Academy of Sciences, 120(13), e2221311120. https://doi.org/10.1073/pnas.2221311120
31. Koriat, A., & Bjork, R. A. (2005). Illusions of competence in monitoring one's knowledge during study. Journal of Experimental Psychology: Learning, Memory, and Cognition, 31(2), 187-194. https://doi.org/10.1037/0278-7393.31.2.187
32. Kostromitina, M., & Plonsky, L. (2022). Elicited imitation tasks as a measure of L2 proficiency: A meta-analysis. Studies in Second Language Acquisition, 44(3), 886-911. https://doi.org/10.1017/S0272263121000395
33. Kruger, J., & Dunning, D. (1999). Unskilled and unaware of it: How difficulties in recognizing one's own incompetence lead to inflated self-assessments. Journal of Personality and Social Psychology, 77(6), 1121-1134. https://doi.org/10.1037/0022-3514.77.6.1121
34. Lemhöfer, K., & Broersma, M. (2012). Introducing LexTALE: A quick and valid Lexical Test for Advanced Learners of English. Behavior Research Methods, 44(2), 325-343. https://doi.org/10.3758/s13428-011-0146-0
35. Li, M., & Zhang, X. (2021). A meta-analysis of self-assessment and language performance in language testing and assessment. Language Testing, 38(2), 189-218. https://doi.org/10.1177/0265532220932481
36. Li, S. (2010). The effectiveness of corrective feedback in SLA: A meta-analysis. Language Learning, 60(2), 309-365. https://doi.org/10.1111/j.1467-9922.2010.00561.x
37. Little, D. (2005). The Common European Framework and the European Language Portfolio: Involving learners and their judgements in the assessment process. Language Testing, 22(3), 321-336. https://doi.org/10.1191/0265532205lt311oa
38. Loewen, S., Isbell, D. R., & Sporn, Z. (2020). The effectiveness of app-based language instruction for developing receptive linguistic knowledge and oral communicative ability. Foreign Language Annals, 53(2), 209-233. https://doi.org/10.1111/flan.12454
39. Loewen, S., & Sato, M. (2018). Interaction and instructed second language acquisition. Language Teaching, 51(3), 285-329. https://doi.org/10.1017/S0261444818000125
40. Lozano-Argüelles, C., & Gatti, A. (2025). Beyond L2 learners: Evaluating LexTALE-ESP as a proficiency measure for heritage language learners of Spanish. Languages, 10(9), 223. https://doi.org/10.3390/languages10090223
41. Lyster, R., & Ranta, L. (1997). Corrective feedback and learner uptake: Negotiation of form in communicative classrooms. Studies in Second Language Acquisition, 19(1), 37-66. https://doi.org/10.1017/S0272263197001034
42. Lyster, R., & Saito, K. (2010). Oral feedback in classroom SLA: A meta-analysis. Studies in Second Language Acquisition, 32(2), 265-302. https://doi.org/10.1017/S0272263109990520
43. Meara, P., & Buxton, B. (1987). An alternative to multiple choice vocabulary tests. Language Testing, 4(2), 142-154. https://doi.org/10.1177/026553228700400202
44. Metcalfe, J. (2017). Learning from errors. Annual Review of Psychology, 68, 465-489. https://doi.org/10.1146/annurev-psych-010416-044022
45. Milton, J. (2010). The development of vocabulary breadth across the CEFR levels. In I. Bartning, M. Martin & I. Vedder (Eds.), Communicative proficiency and linguistic development (EUROSLA Monographs Series 1, pp. 211-232). https://www.eurosla.org/monographs/EM01/211-232Milton.pdf
46. Mochida, A., & Harrington, M. (2006). The Yes/No test as a measure of receptive vocabulary knowledge. Language Testing, 23(1), 73-98. https://doi.org/10.1191/0265532206lt321oa
47. Nation, I. S. P. (2006). How large a vocabulary is needed for reading and listening? The Canadian Modern Language Review, 63(1), 59-82. https://doi.org/10.3138/cmlr.63.1.59
48. NCSSFL-ACTFL (n.d.). NCSSFL-ACTFL Can-Do Statements. ACTFL. https://www.actfl.org/educator-resources/ncssfl-actfl-can-do-statements
49. Puig-Mayenco, E., Chaouch-Orozco, A., Liu, H., & Martín-Villena, F. (2023). The LexTALE as a measure of L2 global proficiency: A cautionary tale based on a partial replication of Lemhöfer and Broersma (2012). Linguistic Approaches to Bilingualism, 13(3), 299-314. https://doi.org/10.1075/lab.22048.pui
50. Ross, S. (1998). Self-assessment in second language testing: A meta-analysis and analysis of experiential factors. Language Testing, 15(1), 1-20. https://doi.org/10.1177/026553229801500101
51. Segalowitz, N., & Freed, B. F. (2004). Context, contact, and cognition in oral fluency acquisition: Learning Spanish in at home and study abroad contexts. Studies in Second Language Acquisition, 26(2), 173-199. https://doi.org/10.1017/S0272263104262027
52. Settles, B., LaFlair, G. T., & Hagiwara, M. (2020). Machine learning-driven language assessment. Transactions of the Association for Computational Linguistics, 8, 247-263 (vendor-affiliated authors). https://doi.org/10.1162/tacl_a_00310
53. SIELE (2026a). Conoce los exámenes SIELE (official page, accessed 12 December 2026). https://siele.org/examen
54. SIELE (2026b). SIELE home page (official page, accessed 12 December 2026). https://siele.org/
55. Soderstrom, N. C., & Bjork, R. A. (2015). Learning versus performance: An integrative review. Perspectives on Psychological Science, 10(2), 176-199. https://doi.org/10.1177/1745691615569000
56. Solon, M., Park, H. I., Henderson, C., & Dehghan-Chaleshtori, M. (2019). Revisiting the Spanish elicited imitation task: A tool for assessing advanced language learners? Studies in Second Language Acquisition, 41(5), 1027-1053. https://doi.org/10.1017/S0272263119000342
57. Summers, M. M., Cox, T. L., McMurry, B. L., & Dewey, D. P. (2019). Investigating the use of the ACTFL can-do statements in a self-assessment for student placement in an Intensive English Program. System, 80, 269-287. https://doi.org/10.1016/j.system.2018.12.012
58. Suzuki, S., Kormos, J., & Uchihara, T. (2021). The relationship between utterance and perceived fluency: A meta-analysis of correlational studies. The Modern Language Journal, 105(2), 435-463. https://doi.org/10.1111/modl.12706
59. Tigchelaar, M., Bowles, R. P., Winke, P., & Gass, S. (2017). Assessing the validity of ACTFL can-do statements for spoken proficiency: A Rasch analysis. Foreign Language Annals, 50(3), 584-600. https://doi.org/10.1111/flan.12286
60. Trofimovich, P., Isaacs, T., Kennedy, S., Saito, K., & Crowther, D. (2016). Flawed self-assessment: Investigating self- and other-perception of second language speech. Bilingualism: Language and Cognition, 19(1), 122-140. https://doi.org/10.1017/S1366728914000832
61. Weiss, D. J., & Kingsbury, G. G. (1984). Application of computerized adaptive testing to educational problems. Journal of Educational Measurement, 21(4), 361-375. https://doi.org/10.1111/j.1745-3984.1984.tb01040.x
62. Yan, X., Maeda, Y., Lv, J., & Ginther, A. (2016). Elicited imitation as a measure of second language proficiency: A narrative review and meta-analysis. Language Testing, 33(4), 497-528. https://doi.org/10.1177/0265532215594643
63. Yan, Z., Lao, H., Panadero, E., Fernández-Castilla, B., Yang, L., & Yang, M. (2022). Effects of self-assessment and peer-assessment interventions on academic performance: A meta-analysis. Educational Research Review, 37, 100484. https://doi.org/10.1016/j.edurev.2022.100484
64. Ziegler, N. (2016). Synchronous computer-mediated communication and interaction: A meta-analysis. Studies in Second Language Acquisition, 38(3), 553-586. https://doi.org/10.1017/S027226311500025X
