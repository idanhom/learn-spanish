# Memory and learning science for a Spanish app

## Summary

- Spacing and retrieval practice are the two strongest levers. Make every item a retrieval, schedule it across days, and never treat one session as learning (Dunlosky et al. 2013; Rowland 2014; Cepeda et al. 2006).
- Use FSRS through ts-fsrs, pinned and bundled from the app origin. Start at 0.90 desired retention with 1 min and 10 min learning steps. Optimize weights on the device only after about 1,000 reviews (verifier: the 1,000-review figure is a design choice, not a current source requirement; the Anki FSRS FAQ says that minimum applied only to earlier Anki versions and the optimizer now runs with any number of reviews). On large Anki data, FSRS predicts recall far better than Duolingo's half-life regression (HLR). No trial yet shows it teaches better (open-spaced-repetition 2026b; Settles and Meeder 2016).
- Feedback roughly doubles the testing effect (g 0.73 vs 0.39). Cued recall beats recognition (g 0.61 vs 0.29) (verifier: corrected; 0.61 is cued recall only, and free recall as the initial test also gave 0.29). Retrieval without feedback at 50% success or lower gives no benefit (Rowland 2014).
- A short guess before teaching helps the exact items guessed (g 0.54) and nothing else (g 0.04) (St. Hilaire et al. 2024).
- Interleaving Spanish preterite and imperfect helped when spread over two weekly sessions (d 0.53 and 0.79). Within one session it did not (Pan et al. 2019).
- Extra drilling in one session fades within weeks. Successive relearning on separate days lasts (Rohrer et al. 2005; Rawson and Dunlosky 2011).
- Sleep between learning and relearning halved the practice needed (Mazza et al. 2016). Sleep helps new words overall (g 0.50, Schimke et al. 2021).
- The "85% rule" comes from a model of machine classifiers. It is a sensible starting band for accuracy, not a law of human memory (Wilson et al. 2019).
- Learners misjudge all of this. Massing and rereading feel better and work worse, so the app, not the learner, owns the schedule (Kornell 2009; Soderstrom and Bjork 2015).

## Findings

### Forgetting follows a power curve, not an exponential

Memory loss over time is best fit by a power function. It falls fast at first, then flattens. Wixted and Ebbesen (1991) compared six functional forms in word recall, face recognition and pigeon data. The power function won each time, and Ebbinghaus's own savings data fit it too. **Grade: moderate.** (Wixted and Ebbesen 1991)

A modern single-subject replication of Ebbinghaus reproduced the classic curve. It took 70 hours of list learning, with relearning at 20 min to 31 days. It also showed an upward jump at the 24 hour point, which the authors tentatively link to sleep (verifier: corrected; the paper calls sleep a plausible cause that "remains to be established"). **Grade: weak** (n = 1). (Murre and Dros 2015)

Why it matters: a scheduler's forgetting model decides when to review. HLR assumes exponential decay, p = 2^(-Δ/h) (Settles and Meeder 2016). FSRS-6 uses a power curve with a trainable decay: R(t,S) = (1 + factor · t/S)^(-w20), with factor = 0.9^(-1/w20) - 1, so R = 0.90 when t = S (open-spaced-repetition 2026c). Under the default decay (w20 = 0.1542), predicted recall at 2S, 5S and 10S is 0.85, 0.76 and 0.69. A learner back from a long break has lost less than an exponential model claims. Cards should therefore never be reset after a break.

### Spacing and distributed practice

Spaced study beats massed study for verbal material. Cepeda et al. (2006) reviewed 839 assessments in 317 experiments from 184 articles. The best gap between sessions grows as the retention interval grows. **Grade: strong.** (Cepeda et al. 2006)

The best gap is a shrinking share of the retention interval. In a study of more than 1,350 people, it fell from about 20 to 40% of a 1-week test delay to about 5 to 10% of a 1-year delay. Gaps that are too long hurt less than gaps that are too short. **Grade: strong.** (Cepeda et al. 2008)

In second-language (L2) learning specifically, spacing has a medium-to-large effect (98 effect sizes, 48 experiments, N = 3,411). Longer spacing beat shorter spacing on delayed posttests, though not on immediate ones. Equal and expanding spacing were statistically equivalent. The number of sessions, feedback timing and retention interval moderated the effect. **Grade: strong.** (Kim and Webb 2022)

Spacing out retrieval practice beat massing it (g = 0.74, 29 studies). Expanding and uniform schedules did not differ (g = 0.034). **Grade: strong** for spacing; **myth** for the popular claim that expanding intervals are inherently superior. (Latimier et al. 2021; Karpicke and Roediger 2007)

One L2 vocabulary study found a small but significant edge for expanding spacing (n = 128). The amount of spacing mattered far more. **Grade: weak.** (Nakata 2015)

In a 9-year study, 4 participants each learned 300 English and foreign word pairs. Thirteen sessions 56 days apart gave retention (tested 1, 2, 3 or 5 years after training) comparable to 26 sessions 14 days apart (verifier: corrected; the abstract does not limit the comparison to the 5-year test). **Grade: weak** (n = 4, but unique in duration). (Bahrick et al. 1993)

In flashcard use, one large stack (more spacing between repeats) beat four small stacks. Spacing beat massing for 90% of participants (verifier: corrected; the 90% figure compares spacing with massing across experiments, not with cramming). Yet 72% believed massing had worked better. **Grade: moderate.** (Kornell 2009)

When spacing is equal, splitting a 20-word set into smaller sets barely changes learning. Spacing matters more than set size. **Grade: moderate.** (Nakata and Webb 2016)

### Scheduling algorithms: Leitner, SM-2, HLR, FSRS

**Pimsleur and Leitner.** Pimsleur's graduated-interval recall used a fixed ladder: 5 s, 25 s, 2 min, 10 min, 1 h, 5 h, 1 day, 5 days, 25 days, 4 months, 2 years. It cannot adapt to the learner. Leitner boxes (1, 2, 4, 8, 16 days) promote a card on success and demote it on failure. Duolingo launched with a Leitner variant. **Grade: weak** as a scheduling method (no fitted model). (Settles and Meeder 2016)

**SM-2.** Wozniak's 1990 algorithm grades recall 0 to 5. It sets I(1) = 1 day, I(2) = 6 days, then I(n) = I(n-1) × EF. The ease factor EF starts at 2.5 and is updated by EF' = EF + (0.1 - (5-q)(0.08 + (5-q)·0.02)), with a floor of 1.3. A grade below 3 restarts the item. **Grade: weak** (heuristic, not fitted to data). (Wozniak 1990)

**HLR.** Settles and Meeder fit the half-life h = 2^(Θ·x) from learner features. The data were 12.9 million Duolingo practice traces from two weeks. HLR cut mean absolute error to 0.128, against 0.235 for Leitner and 0.445 for Pimsleur. But Leitner had the highest AUC (0.542 vs 0.538), and the mean recall rate was 0.859.

The live tests are more sobering. HLR against Leitner (about 1 million students, 6 weeks) gave +0.3% daily retention for any activity. Practice-session return fell by a significant 7.3%. The headline "+12% engagement" came from a second test (3.3 million students, 2 weeks): HLR without lexeme features against HLR with them. Users had complained that some words decayed too fast regardless of practice. **Grade: moderate.** Better prediction did not automatically improve behavior. (Settles and Meeder 2016) (verifier: partly; the authors read the practice drop as a good sign, because students had practiced "just to keep the tree gold", and deployed HLR to all students.)

**Personalized review in a classroom.** A semester-long middle-school foreign-language course compared time-matched review strategies. Personalized review gave a 16.5% retention gain over massed study and 10.0% over one-size-fits-all spaced review. **Grade: moderate** (one strong field study). (Lindsey et al. 2014)

**Optimal-control scheduling.** For two standard memory models, the optimal review intensity follows the recall probability itself (the MEMORIZE algorithm). A natural experiment on Duolingo data favored it over heuristics. **Grade: moderate.** (Tabibian et al. 2019)

MaiMemo's stochastic-shortest-path scheduler minimizes memorization cost, using 220 million logs. **Grade: moderate.** (Ye et al. 2022; Su et al. 2023)

**FSRS.** FSRS models each card with difficulty D, stability S (the days until R falls to 0.90) and retrievability R. The open srs-benchmark covers about 10,000 Anki collections and about 350 million evaluated reviews (same-day reviews excluded). Log loss (lower is better):

- FSRS-7 (34 parameters): 0.3401
- FSRS-6 (21 parameters): 0.3460
- FSRS-5: 0.3561
- HLR: 0.4694
- ACT-R: 0.4033

With same-day reviews included, FSRS-7 scores 0.3206 and FSRS-6 scores 0.3842. FSRS-7 models sub-day intervals directly. Per-user recurrent networks (GRU 0.3328, LSTM 0.3332) do slightly better, and so do RWKV models trained across users with extra features (0.2773 and 0.3193), FSRS-7 with recency weighting (0.3370), a zero-parameter moving average (0.3369, with lower AUC) and logistic regression (0.3393) (verifier: corrected; the note said only GRU and LSTM beat FSRS-7). **Grade: moderate** for prediction accuracy (huge open data set, not peer reviewed). **Grade: weak** for any claim that FSRS improves learning outcomes, since no controlled trial was found. (open-spaced-repetition 2026b; open-spaced-repetition 2026c)

**ts-fsrs facts, verified from the npm registry and the package source.**

- 5.4.2 (2026-09-01, MIT, Node ≥ 20) defaults to FSRS-6. Defaults: request_retention 0.9, maximum_interval 36500, enable_fuzz false, enable_short_term true, learning_steps ['1m','10m'], relearning_steps ['10m'].
- FSRS-6 default initial stability after the first rating: Again 0.212 d, Hard 1.2931 d, Good 2.3065 d, Easy 8.2956 d.
- 6.0.0 (2026-10-28) and 6.0.1 (2026-11-22) default to FSRS-7 and use a new DefaultScheduler API (newCard, preview, review). Both declare Node ≥ 24 but still ship a UMD browser build.
- The optimizer package @open-spaced-repetition/binding offers WASI builds for browser workers. It recommends cross-origin isolation headers.

**Grade: moderate** (vendor and open-source documentation). (open-spaced-repetition 2026a)

**Desired retention.** Anki's manual sets 90% as the default and warns that workload rises very quickly above 90%. It recommends keeping it lower than 97% (verifier: corrected; the manual says "lower than 97%", not "at or below"). The FSRS "optimal retention" analysis shows a U-shaped workload curve: high targets shorten intervals, while low targets cause more lapses. **Grade: weak** (vendor docs). (Anki Manual 2026; open-spaced-repetition n.d.)

From the FSRS-6 formula with default decay, the interval as a multiple of stability S is:

| Desired retention | Interval / S |
|---|---|
| 0.80 | 3.32 |
| 0.85 | 1.91 |
| 0.90 | 1.00 |
| 0.93 | 0.61 |
| 0.95 | 0.40 |
| 0.97 | 0.22 |

Moving from 0.90 to 0.95 cuts every interval by about 60%. This table is computed here from the published formula, not taken from a source.

### Retrieval practice and the testing effect

Testing beats restudying. Rowland's (2014) meta-analysis found g = 0.50 [0.42, 0.58] over k = 159 effect sizes. Moderators:

- Corrective feedback: g = 0.73 with it, 0.39 without.
- Initial test format: cued recall g = 0.61, recognition g = 0.29 (verifier: free recall as the initial test also gave g = 0.29).
- Retention interval: g = 0.69 at 1 day or longer, 0.41 under 1 day.
- Initial success without feedback: 50% or less, g = 0.03 (no effect); 51 to 75%, g = 0.29; above 75%, g = 0.56.
- With feedback, low initial success gave numerically larger effects (g = 0.99) (verifier: this is initial success below 50%, and Rowland advises caution because the data set is constrained).
- Publication: published studies g = 0.58, unpublished 0.25, which is a bias warning.

**Grade: strong.** (Rowland 2014)

Practice tests beat comparison conditions: random-effects g = 0.70 [0.63, 0.78], k = 272, N = 15,427. The effect was g = 0.51 against restudy (k = 195) and g = 0.93 against filler activity. **Grade: strong.** (Adesope et al. 2017, figures as tabulated by co-author Sundar in Sundar and Agarwal 2021)

In real classrooms, quizzing raised achievement by g = 0.499 (222 studies, 48,478 students). Corrective feedback, matched formats and repetitions moderated the effect. **Grade: strong.** (Yang et al. 2021)

Retrieval practice and distributed practice are the only two techniques Dunlosky et al. rated "high utility". Interleaving, elaborative interrogation and self-explanation were rated moderate. Rereading, highlighting, summarization, keyword mnemonics and imagery for text were rated low. **Grade: strong.** (Dunlosky et al. 2013)

Testing helps more as delay grows. After 5 minutes, restudy beat testing. After 2 days and 1 week, testing won, even though restudying made students more confident. **Grade: strong.** (Roediger and Karpicke 2006)

The original experiment used foreign-language vocabulary. Once a word was recalled, further testing had a large positive effect on delayed recall, while further study had none. Students' predictions did not correlate with their performance. **Grade: strong.** (Karpicke and Roediger 2008)

One nuance: within subjects, repeated restudy also helped once spacing was equated. Part of the classic gap is a spacing confound. **Grade: moderate.** (Soderstrom et al. 2016)

Spaced, test-based practice is cheap and generalizes to problem solving and new situations. **Grade: strong** (review). (Kang 2016)

### Retrieval direction and transfer

Testing transfers to new contexts at d = 0.40 [0.31, 0.50] (192 effect sizes, N = 10,382). Transfer is weakest to rearranged stimulus-response pairs. Practicing Spanish to English does not reliably train English to Spanish (verifier: partly; this applies the rearranged stimulus-response result, the meta-analysis does not test Spanish or translation direction as such). Corrected for publication bias, transfer is near zero unless the right moderators are present (response congruency, elaborated retrieval, high initial success). **Grade: strong.** (Pan and Rickard 2018)

### Within-session criterion, overlearning and successive relearning

Practicing to 3 correct recalls in the first session, then relearning 3 times at widely spaced intervals, was the best balance of durability and efficiency (533 students, over 100,000 scored responses). After relearning, the effects of the initial criterion shrink. **Grade: moderate.** (Rawson and Dunlosky 2011)

Successive relearning improved course exam scores and long-term retention in real courses. **Grade: moderate.** (Rawson et al. 2013)

For L2 vocabulary (n = 98, 16 pairs), 5 or 7 retrievals in one session beat 1 or 3 on posttests up to more than 2 weeks later. Per minute of practice, though, 1 retrieval gave the largest gain. **Grade: moderate.** (Nakata 2017)

Harder successful retrievals, produced by longer lags, gave better retention. Raising the criterion showed diminishing returns. **Grade: moderate.** (Pyc and Rawson 2009)

Overlearning within one session boosted recall at 1 week, but the advantage "decreased dramatically" by 9 weeks (n = 218). In mathematics, 9 problems instead of 3 had no effect at 1 or 4 weeks. A 1992 meta-analysis reported d = 0.75 for overlearning, but only 7 of its 51 comparisons tested beyond 1 week. **Grade: moderate** that single-session overlearning is an inefficient route to lasting retention. (Rohrer et al. 2005; Rohrer and Taylor 2006)

### Desirable difficulties, accuracy targets and the 85% rule

Spacing, interleaving, varied conditions and testing slow apparent progress but improve long-term retention. These "desirable difficulties" turn undesirable when the learner lacks the knowledge to respond successfully. **Grade: strong** for the principle, **weak** for any specific threshold. (Bjork and Bjork 2011)

Performance during training is an unreliable index of learning. Some manipulations raise performance and lower learning, and learners read fluency as learning. **Grade: strong.** (Soderstrom and Bjork 2015)

Wilson et al. derived an optimal training error rate of 15.87%, which is about 85% accuracy. It holds for gradient-descent learners on binary classification with Gaussian noise. They showed it in artificial and model neural networks. The optimum concerns rate of learning on a perceptual-style task, not long-term retention of vocabulary. **Grade: weak** as a rule for language apps; **myth** as a universal law of human learning. (Wilson et al. 2019)

Practical reading: target about 80 to 92% success on graded trials, and always give feedback. Below about 50% success without feedback, retrieval does nothing (Rowland 2014). With feedback, lower success can still teach, but sustained failure hurts motivation (see [[10-motivation-habits#Findings|motivation findings]]).

### Interleaving

Interleaving categories helps inductive learning overall (g = 0.42; 59 studies, 238 effect sizes). The effect was g = 0.67 for paintings and 0.34 for mathematics. For word materials, blocking won (g = -0.39). Interleaving helps most when categories are similar to each other and examples within a category vary. **Grade: strong.** (Brunmair and Richter 2019)

In a direct Spanish test, adults learned preterite and imperfect conjugation. In one session, interleaving gave no advantage: blocked was numerically better (d = 0.42, p = .057) or equal (d = 0.11). Across two weekly sessions with random interleaving, it gave better 1-week accuracy: 0.64 vs 0.52 (d = 0.53) and 0.49 vs 0.30 (d = 0.79). **Grade: moderate.** (Pan et al. 2019)

For five English grammar structures (n = 115), interleaving produced the most training errors but beat blocking on 1-week grammaticality judgments (verifier: corrected; the abstract says interleaving beat blocking, not that it beat the increasing condition). Lower-proficiency learners gained more. **Grade: moderate.** (Nakata and Suzuki 2019)

Learners rate massed or blocked study as more effective even after their own scores show the opposite. **Grade: strong.** (Kornell and Bjork 2008)

### Generation, pretesting and errorful learning

Generating an answer beats reading it (d = 0.40; 86 studies, 445 effect sizes). **Grade: strong.** (Bertsch et al. 2007)

Prequestions improve learning of the questioned material (g = 0.54, k = 97) but not of other material (g = 0.04, k = 91). The meta-analysis was preregistered. **Grade: strong** for specific effects, **strong** that general effects are near zero. (St. Hilaire et al. 2024; Pan and Carpenter 2023)

Unsuccessful retrieval attempts followed by the answer beat simply reading the answer. **Grade: moderate.** (Kornell et al. 2009)

For foreign vocabulary, generating an error and then seeing the correction beat both reading and choosing a wrong option. Learners judged errorful generation the least effective, the opposite of the result. **Grade: moderate.** (Potts and Shanks 2014)

Retrieval also potentiates learning of new material that follows it. **Grade: moderate.** (Chan et al. 2018)

Errors made with high confidence are corrected more readily than low-confidence errors (hypercorrection). **Grade: moderate.** (Butterfield and Metcalfe 2001)

### Feedback content and timing

Feedback has a medium effect overall (d = 0.48; 435 studies, N > 61,000). Its effect depends on information content: simple reinforcement or punishment d = 0.24, corrective feedback d = 0.46, high-information feedback d = 0.99 (verifier: corrected; the paper reports these three levels, not a right-answer against "wrong" contrast). **Grade: strong.** (Wisniewski et al. 2020)

On timing, a meta-analysis of 53 studies found that classroom studies with real materials usually favored immediate feedback. Lab studies of test content favored delay. **Grade: moderate.** (Kulik and Kulik 1988)

With multiple-choice tests, delayed feedback beat immediate feedback, which the authors attribute to spacing. Answer-until-correct and plain correct-answer feedback were equivalent. **Grade: moderate.** (Butler et al. 2007)

For adults learning vocabulary, delayed and immediate feedback were equal once lag to test was controlled. For grade 6 children, delay helped. **Grade: moderate.** (Metcalfe et al. 2009)

Practical reading: give feedback immediately, then re-present the item later in the session or the next day. That captures the spacing benefit of delay without leaving errors uncorrected.

### Dual coding and multimedia

Dual coding theory holds that verbal and imagery codes are additive. **Grade: moderate** (theory with broad support). (Clark and Paivio 1991)

For foreign vocabulary, Swahili words were not learned better from pictures than from English translations, because learners grew overconfident with pictures. Once retrieval practice or a warning removed that overconfidence, pictures won. **Grade: weak** (one paper, several experiments). The popular belief that pictures automatically beat translations is not supported. (Carpenter and Olson 2012)

Spoken plus written text beat spoken-only text, especially for low prior knowledge learners, system-paced material and picture-free material. It did not beat written-only text. **Grade: moderate.** (Adesope and Nesbit 2012)

Separating related text and image across space forces visual search and adds load. Integrate them instead (split-attention, spatial contiguity). **Grade: moderate.** (Mayer and Moreno 2003; Sweller et al. 2019)

### Cognitive load and worked examples

Novices learn more from studying worked examples than from solving equivalent problems, because working memory is limited for new, interacting elements. **Grade: strong** in well-structured domains. (Sweller et al. 2019)

Worked examples had a medium effect on mathematics performance (g = 0.48). Correct-only examples did best. **Grade: moderate.** (Barbieri et al. 2023)

Guidance that helps novices becomes redundant or harmful as expertise grows (expertise reversal). **Grade: moderate.** (Kalyuga et al. 2003)

Transfer of these results to L2 grammar is plausible but rarely tested. **Grade: weak** for language-specific application.

### Sleep and consolidation

Sleep benefits episodic memory (g = 0.44; 823 effect sizes, 271 samples). The benefit falls to g = 0.28 after correcting for selective reporting. It is larger for repeated study and for natural night sleep. **Grade: strong.** (Berres and Erdfelder 2021)

For novel word learning in adults, sleep beat wake (g = 0.50; k = 29, n = 1,396). By measure: recall g = 0.57, recognition g = 0.52, lexical integration g = 0.39. **Grade: strong.** (Schimke et al. 2021)

Learning foreign vocabulary in the evening and relearning the next morning halved the practice needed. It also gave better retention at 1 week and 6 months than the same 12-hour gap within one day (n = 40). **Grade: weak** (small, single study). (Mazza et al. 2016)

### Session length and daily dose

No study found here identifies an optimal session length in minutes for app-based language learning. The evidence that does exist:

- More sessions improve retention independently of spacing (Bahrick et al. 1993).
- Number of sessions moderates L2 spacing effects (Kim and Webb 2022).
- Per minute, fewer in-session retrievals are more efficient (Nakata 2017).

This points to short, frequent sessions over long, rare ones. The specific minute targets below are design choices. **Grade: weak.**

## Design rules

1. **MEM-01** (moderate): Do not count any reviewable item (word, chunk, verb pattern, sentence frame) as learned until the learner has recalled it correctly on at least 3 separate calendar days. Basis: Cepeda et al. 2006; Rawson and Dunlosky 2011; Kim and Webb 2022. (verifier: downgraded from strong, because the 3-day threshold rests on Rawson and Dunlosky 2011, graded moderate in this note; the strong sources show only that spacing helps.)
2. **MEM-02** (moderate): Schedule all items with FSRS through ts-fsrs, pinned to an exact version (5.4.2 for FSRS-6 until FSRS-7 passes MEM-30), bundled and served from the app origin; do not hand-code Leitner, SM-2 or HLR schedulers. Basis: open-spaced-repetition 2026b; Settles and Meeder 2016.
3. **MEM-03** (weak): Default desired retention to 0.90; accept learner changes only in the range 0.80 to 0.95, and show the projected daily review minutes before the change is saved. Basis: Anki Manual 2026; open-spaced-repetition n.d.
4. **MEM-04** (weak): Use learning steps of 1 min and 10 min and one relearning step of 10 min, keep every step under 1 day, set maximum interval to 36500 days, and enable fuzz. Basis: open-spaced-repetition 2026a; Anki Manual 2026.
5. **MEM-05** (weak): Run FSRS weight optimization only on the device (in a Web Worker), only once the learner has at least 1,000 graded reviews, and at most once per 30 days; until then use the version's default weights. Basis: Anki Manual 2026; open-spaced-repetition 2026a. (verifier: the Anki Manual supports "once every month is sufficient" but sets no 1,000-review minimum; the Anki FSRS FAQ says that minimum applied only to earlier versions, so 1,000 is a design choice.)
6. **MEM-06** (weak): Derive FSRS grades from performance, not self-report: wrong or skipped = Again; correct only after a hint, a retry or with a minor form error = Hard; correct = Good; Easy only via an explicit "too easy" button. Basis: Karpicke and Roediger 2008; Soderstrom and Bjork 2015.
7. **MEM-07** (moderate): From an item's second calendar day onward, make at least 70% of its graded trials recall-format (typed, spoken, assembled or audio-to-meaning without options); use multiple choice only for first encounters and recognition-only items. Basis: Rowland 2014; Adesope et al. 2017.
8. **MEM-08** (strong): After every wrong or partial answer, show the correct Spanish form as text plus audio on the same screen; a bare "incorrect" is never allowed. Basis: Rowland 2014; Wisniewski et al. 2020; Yang et al. 2021.
9. **MEM-09** (moderate): Re-queue every failed item in the same session after 4 to 10 other trials, and require one correct recall of it before the session ends. Basis: Butler et al. 2007; Kornell et al. 2009.
10. **MEM-10** (moderate): Never present the same item on consecutive trials; keep at least 4 other trials between any two presentations of one item in a session. Basis: Kornell 2009; Pyc and Rawson 2009.
11. **MEM-11** (moderate): Stop practicing an item in a session once it has 3 correct recalls in that session, and send further practice to later days. Basis: Rawson and Dunlosky 2011; Rohrer et al. 2005; Nakata 2017.
12. **MEM-12** (moderate): For lesson content outside the card scheduler (dialogues, grammar explanations, stories), schedule re-encounters at +1 day, +5 to 7 days and +21 to 35 days after first study. Basis: Cepeda et al. 2008; Rawson and Dunlosky 2011; Bahrick et al. 1993.
13. **MEM-13** (moderate): Do not reset or re-learn overdue cards after a break; pass the true elapsed time to the scheduler and cap daily reviews at the learner's normal daily load. Basis: Wixted and Ebbesen 1991; open-spaced-repetition 2026c.
14. **MEM-14** (strong): After the first presentation of a new item, make its next encounter a retrieval attempt (recognition allowed), with recall required by its third encounter; never show more than one study-only presentation in a row. Basis: Roediger and Karpicke 2006; Karpicke and Roediger 2008; Bertsch et al. 2007.
15. **MEM-15** (moderate): Open each new grammar or vocabulary lesson with 2 to 5 prequestions on exactly the items it then teaches; label them as guesses, show the answer after each one, and exclude them from scores, streaks and FSRS grades. Basis: St. Hilaire et al. 2024; Potts and Shanks 2014; Kornell et al. 2009.
16. **MEM-16** (moderate): Introduce confusable grammar contrasts (ser and estar, pretérito and imperfecto, por and para, indicativo and subjuntivo) blocked; then mix them in every later practice set on at least 2 different days, with at least 2 categories per set and no more than 3 consecutive trials from one category. Basis: Pan et al. 2019; Nakata and Suzuki 2019; Brunmair and Richter 2019.
17. **MEM-17** (weak): Give every new concrete noun or action verb one image showing only that meaning plus Spanish audio, and test it with a retrieval trial before the lesson ends; never end a lesson on picture study alone. Basis: Carpenter and Olson 2012; Clark and Paivio 1991. (verifier: downgraded from moderate, because the only direct test, Carpenter and Olson 2012, is graded weak in this note and Clark and Paivio 1991 is theory.)
18. **MEM-18** (moderate): Put every English gloss inline or on tap next to its Spanish word, never in a separate panel, footnote or screen. Basis: Mayer and Moreno 2003; Sweller et al. 2019.
19. **MEM-19** (moderate): Offer a synchronized Spanish transcript or key-word captions for every A1 and A2 audio item; for B1 items, keep the transcript hidden until the first full listen ends. Basis: Adesope and Nesbit 2012; Kalyuga et al. 2003.
20. **MEM-20** (weak): Before the first production trial of a new grammar pattern, show at least 2 worked examples (full Spanish sentence, changed morpheme highlighted, one-line English note) and at least 1 completion item; skip the worked examples once accuracy on that pattern reaches 90% over its last 10 trials. Basis: Sweller et al. 2019; Barbieri et al. 2023; Kalyuga et al. 2003. (verifier: downgraded from moderate, because the Findings grade the application of worked examples to L2 grammar as weak, and Barbieri et al. 2023 covers mathematics only.)
21. **MEM-21** (weak): Introduce at most 1 new grammar concept per lesson. Basis: Sweller et al. 2019.
22. **MEM-22** (weak): Release new items only while the scheduler's forecast of review time for each of the next 7 days stays at or below 70% of the learner's daily time goal. Basis: open-spaced-repetition n.d.; Nakata and Webb 2016.
23. **MEM-23** (weak): Keep rolling accuracy on graded trials (last 20) between 75% and 92%: below 75%, pause new items and add worked examples or recognition trials; above 92% for 40 trials, switch to harder formats (production, faster audio, fewer hints). Basis: Bjork and Bjork 2011; Rowland 2014; Wilson et al. 2019.
24. **MEM-24** (moderate): Set the scheduling day boundary at 04:00 local time, and schedule each new item's first review after its learning steps for a later calendar day. Basis: Mazza et al. 2016; Schimke et al. 2021; Berres and Erdfelder 2021.
25. **MEM-25** (moderate): Give each lexical item separately scheduled cards for each needed direction (audio to meaning, text to meaning, English or image to Spanish); unlock the production card only after the recognition card has been recalled on a later day. Basis: Pan and Rickard 2018.
26. **MEM-26** (moderate): Base every progress or mastery display on delayed recall (at least 1 day after the last exposure) or on scheduler retrievability, never on in-session accuracy. Basis: Soderstrom and Bjork 2015; Roediger and Karpicke 2006; Kornell 2009.
27. **MEM-27** (moderate): Make sure extra practice outside due reviews never shows an item that was reviewed in the previous 60 minutes and never offers a "cram this lesson" loop. Basis: Kornell 2009; Cepeda et al. 2006.
28. **MEM-28** (weak): Default the daily goal to 15 minutes, offer a 5-minute session made only of due reviews, and order due reviews by ascending retrievability. Basis: Bahrick et al. 1993; Kim and Webb 2022.
29. **MEM-29** (weak): In typed Spanish answers, grade an accent-only error as Hard with the accent highlighted; grade it as Again only when the unaccented string is a different word (hablo and habló, esta and está, si and sí, tu and tú, el and él, papa and papá); a missing accent on a question word inside ¿ ? (qué, dónde, cómo, cuándo) stays Hard. Basis: Rowland 2014; Wisniewski et al. 2020.
30. **MEM-30** (weak): Switch the FSRS model version only after replaying at least 10,000 local or synthetic review logs offline on the developer machine and confirming lower log loss than the current version. Basis: open-spaced-repetition 2026b; Settles and Meeder 2016.

## Spanish-specific notes

**Which Spanish forms decay fastest.** Duolingo's HLR weights for English speakers learning Spanish are evidence of this (Settles and Meeder 2016). Positive weights mean slower decay:

| Form | Weight |
|---|---|
| liberal (adjective, a cognate) | +0.83 |
| como (comer, 1st person singular present) | +0.40 |
| encuentra | +0.10 |
| está | -0.05 |
| pensando (gerund) | -0.33 |
| quedado (past participle) | -0.73 |

Across languages, cognates and short, common or simply inflected words had positive weights. Irregular forms, rare words, participles and imperfective forms had negative weights. If a cold-start difficulty is ever seeded, use these features. Never seed from lexeme identity alone: that was the feature set that frustrated users. (verifier: partly; Settles and Meeder fixed the problem by dropping lexeme features entirely, which raised engagement. Seeding from cognate status, length, frequency and inflection is this note's inference and was not tested in the paper.)

**Grammar contrasts to interleave.** The only direct interleaving evidence for Spanish is the preterite and imperfect study (Pan et al. 2019). Build contrast sets from minimal sentence pairs:

- *Ayer comí tacos.* and *Cuando era niño, comía tacos los domingos.*
- *Soy de Chicago.* and *Estoy cansado.*
- *Gracias por todo.* and *Este regalo es para ti.*

Mix them only after each form has been introduced on its own, and across sessions on different days (MEM-16). Grammar sequencing belongs to [[06-grammar-acquisition#Design rules|grammar rules]].

**Units of scheduling for verbs.** One Spanish verb has dozens of forms, and FSRS assumes cards are independent. Schedule three kinds of card:

1. A meaning card per verb.
2. Separate cards for high-frequency irregular forms: *soy, eres, es, somos, son; fui, fue; tengo; hago; voy; dije; pude*.
3. Pattern cards for regular endings, such as -ar preterite *yo: -é*, which draw a different regular verb from the curriculum list on each review.

The varied instance keeps the retrieval about the rule rather than one string, the route to transfer in Pan and Rickard (2018).

**Gender.** Production cards for nouns require the article: *la mano, el día, el mapa, el problema, la foto*. Grade a missing or wrong article as Hard, not Good. See [[05-vocabulary-chunks#Design rules|vocabulary rules]].

**False friends.** *Embarazada* (pregnant), *éxito* (success), *actual* (current), *librería* (bookstore), *carpeta* (folder) and *realizar* (to carry out) suit prequestions. Learners will guess the English look-alike with confidence. Immediate correction then exploits hypercorrection (Butterfield and Metcalfe 2001; Potts and Shanks 2014).

**Seseo homophones.** In Latin American Spanish, *casa* and *caza*, *ciento* and *siento*, and *cocer* and *coser* sound the same. An audio-to-meaning card for one of these needs a context sentence (*¿Cuántos son? Ciento veinte.*) or must accept both meanings. Otherwise a correct answer is graded Again and the scheduler learns noise.

**Accents and special characters.** Typed recall needs on-screen keys for á é í ó ú ü ñ ¿ ¡. Accent errors that change meaning are real errors (MEM-29). Missing opening ¿ or ¡ is a Hard-level form error, never Again.

**Variety.** Production cards use *ustedes* for plural "you", never *vosotros*. *Vosotros* (*vosotros habláis*) and voseo (*vos hablás*) appear only as recognition cards tagged as variants. They are exempt from the 70% recall-format share in MEM-07. Audio for every card is es-MX or es-419, generated locally, per [[12-browser-speech-audio#Design rules|audio rules]].

**Example feedback lines.** Here are two examples:

- Prompt: "I have to take the bus." The learner types *Tengo que tomar el camion.* Feedback: "Almost. *Tengo que tomar el camión.* Accent on *camión*." In Mexico, *camión* is the everyday word for bus. This is graded Hard, because *camion* is not another word.
- Prompt: "My dad works in Puebla." The learner types *Mi papa trabaja en Puebla.* Feedback: "*Papa* means potato. *Mi papá trabaja en Puebla.*" This is graded Again, because the accent changes the word (MEM-29).

## Ambitious ideas

1. **Personal memory model, fully offline.** Train FSRS weights on the learner's own review log in a Web Worker, with no network. Lindsey et al. (2014) showed personalized review beats one-size-fits-all spacing by 10%. The srs-benchmark shows per-user fitting improves prediction. The optimizer must run from the app's own files (see [[13-architecture-ai#Design rules|architecture rules]]).

2. **Review-budget planner.** Simulate the next 30 days of reviews locally before every lesson. Release new items only while the forecast fits the learner's time goal (MEM-22). Let the learner see the retention and workload trade-off as a curve, using the optimal-retention analysis (open-spaced-repetition n.d.).

3. **Evening learn, morning relearn.** If the learner opts in with typical times, put new items in evening sessions. Morning sessions then start with the previous evening's items, the schedule Mazza et al. (2016) found halved relearning effort. Nothing about sleep is collected. The learner sets two times, stored on the device.

4. **Confidence bets.** Before revealing the answer, the learner taps a confidence level (1 to 3). High-confidence errors get a distinct correction screen and an extra in-session retry (hypercorrection; Butterfield and Metcalfe 2001). A weekly "calibration" card compares predicted with actual recall. It makes visible the gap Karpicke and Roediger (2008) found between prediction and performance.

5. **Prediction-first stories.** In story mode, the learner guesses the next line or the meaning of a highlighted word before hearing it. Each wrong guess becomes a card. Prequestions help exactly the questioned items (St. Hilaire et al. 2024), so the guessed items are the ones scheduled. Tie-in: [[11-story-games-edutainment#Design rules|story rules]].

6. **Contrast arenas across days.** Short discrimination rounds (*ser* or *estar*? preterite or imperfect?) that unlock only on the day after both forms were introduced. They recur on at least 3 days, the multi-session form of interleaving that worked for Spanish verbs (Pan et al. 2019).

7. **Generated instances for pattern cards.** A local conjugation engine produces a fresh regular verb, person and tense for each pattern review, with locally generated audio. Retrieval then trains the rule, which supports transfer (Pan and Rickard 2018), instead of a memorized string.

8. **Illusion meter.** After the first week, show learners their own data: items reviewed spaced against items crammed in extra practice, and their recall a week later. Learners believe massing works (Kornell 2009; Kornell and Bjork 2008). Their own numbers are the most persuasive correction. Tie-in: [[15-assessment-progress#Design rules|assessment rules]].

9. **Next-day error echo.** The first minute of each session replays yesterday's errors as fresh retrievals. This gives delayed feedback's spacing benefit (Butler et al. 2007) on top of the immediate correction (MEM-08).

## Conflicts and open questions

- **FSRS-6 or FSRS-7.** FSRS-7 predicts better, especially with same-day reviews: log loss 0.3206 against 0.3842 (open-spaced-repetition 2026b). Same-day reviews matter here because of learning steps. But ts-fsrs 6.x with FSRS-7 has been on npm only since 2026-10-28, has a new API and declares Node ≥ 24. Start on 5.4.2 (FSRS-6). Revisit with an offline replay test (MEM-30).
- **Prediction against learning.** Every scheduler comparison found here measures predicted recall (log loss, AUC), not learning gains. Duolingo's own HLR against Leitner experiment showed that better prediction can reduce practice-session return, by 7.3% (Settles and Meeder 2016) (verifier: the authors themselves read this drop as positive, see Findings). There is no randomized evidence that FSRS teaches more than SM-2.
- **Default weights come from flashcard self-grading.** FSRS defaults were fit to Anki users grading themselves. This app grades from typed, spoken or selected answers (MEM-06), so grade distributions will differ. Until a learner has enough reviews for local optimization, intervals may be miscalibrated. How large this error is remains unknown.
- **Target accuracy.** The 85% rule, FSRS's 0.90 retention and Rowland's finding all point the same way. Without feedback, retrieval needs high initial success (>75%) to help. With feedback, low success gave numerically larger effects (g = 0.99 below 50%) (verifier: corrected; Rowland's feedback subgroup is "<50%", not "≤50%"), but that conflicts with motivation. MEM-23's 75 to 92% band is a compromise to tune with local, on-device data.
- **Feedback timing.** Applied studies favor immediate feedback; lab studies favor delay (Kulik and Kulik 1988; Butler et al. 2007). For adults, the two were equal once lag was controlled (Metcalfe et al. 2009). The resolution here is immediate correction plus later re-presentation (MEM-08, MEM-09, idea 9).
- **How many correct recalls in session 1.** Rawson and Dunlosky (2011) found 3 correct recalls optimal for concepts. Nakata (2017) found 5 to 7 retrievals beat 3 for L2 words in absolute terms, while 1 was most efficient per minute. MEM-11 caps at 3. Productive (English to Spanish) cards may deserve 5.
- **Item independence.** FSRS treats cards as independent. Related Spanish forms (*hablo, hablas, habló*) and the recognition and production cards of one word are not. Should siblings be kept apart in a session, and by how many trials? No evidence found. Treat it as a design parameter.
- **Interleaving vocabulary.** Brunmair and Richter (2019) found blocking better for word materials in category induction. Whether this applies to thematic vocabulary lessons (food words together, or mixed) was not settled here. Leave it to [[05-vocabulary-chunks#Findings|vocabulary findings]].
- **Optimizer delivery under local-only constraints.** The FSRS optimizer binding recommends cross-origin isolation headers for browser use. A static GitHub Pages site may not be able to send these. A non-threaded WASM build or a pure-JS optimizer may be needed. Pass to [[13-architecture-ai#Conflicts and open questions|architecture open questions]].
- **Project rule conflict.** The project CLAUDE.md says optional AI features use "a key the learner supplies". That implies a hosted API. It conflicts with the hard local-only constraint for this build: no cloud APIs at build time or run time. Nothing in this note needs a key: scheduling, optimization and grading all run on the device. The conflict should be recorded and resolved in `research/00-synthesis.md`. (verifier: out of date; the project CLAUDE.md now says everything is local, with no cloud APIs at build or run time and no learner-supplied key, so there is no conflict to record.)

## Not verified

- Adesope et al. (2017): the g values (0.70 random effects, 0.61 fixed effect, 0.51 against restudy, 0.93 against filler) come from a guide by co-author Sundar (Sundar and Agarwal 2021), not from the paper's own table.
- Kim and Webb (2022): a pooled g of about 0.80 is cited second-hand. Only "medium-to-large" was confirmed from the abstract.
- Latimier et al. (2021): g = 0.74 (spaced against massed retrieval) and g = 0.034 (expanding against uniform) come from search-result summaries of the abstract, not the full text. (verifier: both values, 29 studies, and 39 and 54 effect sizes per subset are confirmed from a reproduction of the published abstract.)
- Barbieri et al. (2023): g = 0.48 and the correct-examples moderator come from search summaries and a conference poster, not the full paper. (verifier: g = 0.48 and the correct-examples-alone moderator are confirmed from a reproduction of the published abstract: 43 articles, 55 studies, 181 effect sizes.)
- Driskell et al. (1992), overlearning d = 0.75 over 51 comparisons: taken from Rohrer and Taylor (2006), not the original.
- Adesope and Nesbit (2012): no numeric effect sizes were obtained, only the direction of the findings.
- Roediger and Karpicke (2006) and Karpicke and Roediger (2008): exact percentages were not checked. Only the abstracts were read.
- Pyc and Rawson (2009): lag values and effect sizes were not checked. Only the direction was confirmed.
- That FSRS descends from the memory model in Ye et al. (2022) and Su et al. (2023) is commonly stated but was not confirmed from a primary page here.
- That ts-fsrs 6.x and the optimizer binding run in all target browsers from a static host was not tested. The 6.x package declares Node ≥ 24 but ships a UMD build.
- That GitHub Pages cannot send COOP and COEP headers was not checked in this session.
- No SM-2 rows were found in the srs-benchmark README as fetched, so no SM-2 log-loss figure is given.
- No primary study establishing an optimal daily session length (in minutes) for language apps was found. The 15-minute default in MEM-28 is a design choice.
- Duolingo's later scheduling models (after 2016) are known only from vendor blog posts and were not reviewed.
- The web search budget for this session ran out before Bjork (1994), Kang et al. (2014) and claims about semantic-clustering interference in vocabulary learning could be checked, so they are not used.

## Sources

1. Adesope, O. O., & Nesbit, J. C. (2012). Verbal redundancy in multimedia learning environments: A meta-analysis. *Journal of Educational Psychology, 104*(1), 250-263. https://doi.org/10.1037/a0026147
2. Adesope, O. O., Trevisan, D. A., & Sundararajan, N. (2017). Rethinking the use of tests: A meta-analysis of practice testing. *Review of Educational Research, 87*(3), 659-701. https://doi.org/10.3102/0034654316689306
3. Anki Manual (2026). Deck options: FSRS, desired retention, learning steps (vendor documentation, accessed 2026-12-12). https://docs.ankiweb.net/deck-options.html
4. Bahrick, H. P., Bahrick, L. E., Bahrick, A. S., & Bahrick, P. E. (1993). Maintenance of foreign language vocabulary and the spacing effect. *Psychological Science, 4*(5), 316-321. https://doi.org/10.1111/j.1467-9280.1993.tb00571.x
5. Barbieri, C. A., Miller-Cotto, D., Clerjuste, S. N., & Chawla, K. (2023). A meta-analysis of the worked examples effect on mathematics performance. *Educational Psychology Review, 35*, 11. https://doi.org/10.1007/s10648-023-09745-1
6. Berres, S., & Erdfelder, E. (2021). The sleep benefit in episodic memory: An integrative review and a meta-analysis. *Psychological Bulletin, 147*(12), 1309-1353. https://doi.org/10.1037/bul0000350
7. Bertsch, S., Pesta, B. J., Wiscott, R., & McDaniel, M. A. (2007). The generation effect: A meta-analytic review. *Memory & Cognition, 35*(2), 201-210. https://doi.org/10.3758/BF03193441
8. Bjork, E. L., & Bjork, R. A. (2011). Making things hard on yourself, but in a good way: Creating desirable difficulties to enhance learning. In M. A. Gernsbacher et al. (Eds.), *Psychology and the real world* (pp. 56-64). Worth. https://sites.lifesci.ucla.edu/psych-bjorklab/wp-content/uploads/sites/13/2016/04/EBjork_RBjork_2011.pdf (verifier: URL dead; connection refused on 2026-12-12, and no DOI exists for the chapter)
9. Brunmair, M., & Richter, T. (2019). Similarity matters: A meta-analysis of interleaved learning and its moderators. *Psychological Bulletin, 145*(11), 1029-1052. https://doi.org/10.1037/bul0000209
10. Butler, A. C., Karpicke, J. D., & Roediger, H. L. (2007). The effect of type and timing of feedback on learning from multiple-choice tests. *Journal of Experimental Psychology: Applied, 13*(4), 273-281. https://doi.org/10.1037/1076-898X.13.4.273
11. Butterfield, B., & Metcalfe, J. (2001). Errors committed with high confidence are hypercorrected. *Journal of Experimental Psychology: Learning, Memory, and Cognition, 27*(6), 1491-1494. https://doi.org/10.1037/0278-7393.27.6.1491
12. Carpenter, S. K., & Olson, K. M. (2012). Are pictures good for learning new vocabulary in a foreign language? Only if you think they are not. *Journal of Experimental Psychology: Learning, Memory, and Cognition, 38*(1), 92-101. https://doi.org/10.1037/a0024828
13. Cepeda, N. J., Pashler, H., Vul, E., Wixted, J. T., & Rohrer, D. (2006). Distributed practice in verbal recall tasks: A review and quantitative synthesis. *Psychological Bulletin, 132*(3), 354-380. https://doi.org/10.1037/0033-2909.132.3.354
14. Cepeda, N. J., Vul, E., Rohrer, D., Wixted, J. T., & Pashler, H. (2008). Spacing effects in learning: A temporal ridgeline of optimal retention. *Psychological Science, 19*(11), 1095-1102. https://doi.org/10.1111/j.1467-9280.2008.02209.x
15. Chan, J. C. K., Meissner, C. A., & Davis, S. D. (2018). Retrieval potentiates new learning: A theoretical and meta-analytic review. *Psychological Bulletin, 144*(11), 1111-1146. https://doi.org/10.1037/bul0000166
16. Clark, J. M., & Paivio, A. (1991). Dual coding theory and education. *Educational Psychology Review, 3*(3), 149-210. https://doi.org/10.1007/BF01320076
17. Dunlosky, J., Rawson, K. A., Marsh, E. J., Nathan, M. J., & Willingham, D. T. (2013). Improving students' learning with effective learning techniques: Promising directions from cognitive and educational psychology. *Psychological Science in the Public Interest, 14*(1), 4-58. https://doi.org/10.1177/1529100612453266
18. Kalyuga, S., Ayres, P., Chandler, P., & Sweller, J. (2003). The expertise reversal effect. *Educational Psychologist, 38*(1), 23-31. https://doi.org/10.1207/S15326985EP3801_4
19. Kang, S. H. K. (2016). Spaced repetition promotes efficient and effective learning. *Policy Insights from the Behavioral and Brain Sciences, 3*(1), 12-19. https://doi.org/10.1177/2372732215624708
20. Karpicke, J. D., & Roediger, H. L. (2007). Expanding retrieval practice promotes short-term retention, but equally spaced retrieval enhances long-term retention. *Journal of Experimental Psychology: Learning, Memory, and Cognition, 33*(4), 704-719. https://doi.org/10.1037/0278-7393.33.4.704
21. Karpicke, J. D., & Roediger, H. L. (2008). The critical importance of retrieval for learning. *Science, 319*(5865), 966-968. https://doi.org/10.1126/science.1152408
22. Kim, S. K., & Webb, S. (2022). The effects of spaced practice on second language learning: A meta-analysis. *Language Learning, 72*(1), 269-319. https://doi.org/10.1111/lang.12479
23. Kornell, N. (2009). Optimising learning using flashcards: Spacing is more effective than cramming. *Applied Cognitive Psychology, 23*(9), 1297-1317. https://doi.org/10.1002/acp.1537
24. Kornell, N., & Bjork, R. A. (2008). Learning concepts and categories. *Psychological Science, 19*(6), 585-592. https://doi.org/10.1111/j.1467-9280.2008.02127.x
25. Kornell, N., Hays, M. J., & Bjork, R. A. (2009). Unsuccessful retrieval attempts enhance subsequent learning. *Journal of Experimental Psychology: Learning, Memory, and Cognition, 35*(4), 989-998. https://doi.org/10.1037/a0015729
26. Kulik, J. A., & Kulik, C.-L. C. (1988). Timing of feedback and verbal learning. *Review of Educational Research, 58*(1), 79-97. https://doi.org/10.3102/00346543058001079
27. Latimier, A., Peyre, H., & Ramus, F. (2021). A meta-analytic review of the benefit of spacing out retrieval practice episodes on retention. *Educational Psychology Review, 33*(3), 959-987. https://doi.org/10.1007/s10648-020-09572-8
28. Lindsey, R. V., Shroyer, J. D., Pashler, H., & Mozer, M. C. (2014). Improving students' long-term knowledge retention through personalized review. *Psychological Science, 25*(3), 639-647. https://doi.org/10.1177/0956797613504302
29. Mayer, R. E., & Moreno, R. (2003). Nine ways to reduce cognitive load in multimedia learning. *Educational Psychologist, 38*(1), 43-52. https://doi.org/10.1207/S15326985EP3801_6
30. Mazza, S., Gerbier, E., Gustin, M.-P., Kasikci, Z., Koenig, O., Toppino, T. C., & Magnin, M. (2016). Relearn faster and retain longer. *Psychological Science, 27*(10), 1321-1330. https://doi.org/10.1177/0956797616659930
31. Metcalfe, J., Kornell, N., & Finn, B. (2009). Delayed versus immediate feedback in children's and adults' vocabulary learning. *Memory & Cognition, 37*(8), 1077-1087. https://doi.org/10.3758/MC.37.8.1077
32. Murre, J. M. J., & Dros, J. (2015). Replication and analysis of Ebbinghaus' forgetting curve. *PLOS ONE, 10*(7), e0120644. https://doi.org/10.1371/journal.pone.0120644
33. Nakata, T. (2015). Effects of expanding and equal spacing on second language vocabulary learning. *Studies in Second Language Acquisition, 37*(4), 677-711. https://doi.org/10.1017/S0272263114000825
34. Nakata, T. (2017). Does repeated practice make perfect? The effects of within-session repeated retrieval on second language vocabulary learning. *Studies in Second Language Acquisition, 39*(4), 653-679. https://doi.org/10.1017/S0272263116000280
35. Nakata, T., & Suzuki, Y. (2019). Mixing grammar exercises facilitates long-term retention: Effects of blocking, interleaving, and increasing practice. *The Modern Language Journal, 103*(3), 629-647. https://doi.org/10.1111/modl.12581
36. Nakata, T., & Webb, S. (2016). Does studying vocabulary in smaller sets increase learning? *Studies in Second Language Acquisition, 38*(3), 523-552. https://doi.org/10.1017/S0272263115000236
37. open-spaced-repetition (2026a). ts-fsrs: TypeScript FSRS library (npm versions 5.4.2 of 2026-09-01 and 6.0.1 of 2026-11-22; MIT; open-source documentation, accessed 2026-12-12). https://github.com/open-spaced-repetition/ts-fsrs
38. open-spaced-repetition (2026b). srs-benchmark: a benchmark for spaced repetition algorithms (open, not peer reviewed; accessed 2026-12-12). https://github.com/open-spaced-repetition/srs-benchmark
39. open-spaced-repetition (2026c). The Algorithm (FSRS formulas by version, wiki; accessed 2026-12-12). https://github.com/open-spaced-repetition/awesome-fsrs/wiki/The-Algorithm
40. open-spaced-repetition (n.d.). The optimal retention (fsrs4anki wiki; accessed 2026-12-12). https://github.com/open-spaced-repetition/fsrs4anki/wiki/The-optimal-retention
41. Pan, S. C., & Carpenter, S. K. (2023). Prequestioning and pretesting effects: A review of empirical research, theoretical perspectives, and implications for educational practice. *Educational Psychology Review, 35*(4), 97. https://doi.org/10.1007/s10648-023-09814-5
42. Pan, S. C., & Rickard, T. C. (2018). Transfer of test-enhanced learning: Meta-analytic review and synthesis. *Psychological Bulletin, 144*(7), 710-756. https://doi.org/10.1037/bul0000151
43. Pan, S. C., Tajran, J., Lovelett, J., Osuna, J., & Rickard, T. C. (2019). Does interleaved practice enhance foreign language learning? The effects of training schedule on Spanish verb conjugation skills. *Journal of Educational Psychology, 111*(7), 1172-1188. https://doi.org/10.1037/edu0000336
44. Potts, R., & Shanks, D. R. (2014). The benefit of generating errors during learning. *Journal of Experimental Psychology: General, 143*(2), 644-667. https://doi.org/10.1037/a0033194
45. Pyc, M. A., & Rawson, K. A. (2009). Testing the retrieval effort hypothesis: Does greater difficulty correctly recalling information lead to higher levels of memory? *Journal of Memory and Language, 60*(4), 437-447. https://doi.org/10.1016/j.jml.2009.01.004
46. Rawson, K. A., & Dunlosky, J. (2011). Optimizing schedules of retrieval practice for durable and efficient learning: How much is enough? *Journal of Experimental Psychology: General, 140*(3), 283-302. https://doi.org/10.1037/a0023956
47. Rawson, K. A., Dunlosky, J., & Sciartelli, S. M. (2013). The power of successive relearning: Improving performance on course exams and long-term retention. *Educational Psychology Review, 25*(4), 523-548. https://doi.org/10.1007/s10648-013-9240-4
48. Roediger, H. L., & Karpicke, J. D. (2006). Test-enhanced learning: Taking memory tests improves long-term retention. *Psychological Science, 17*(3), 249-255. https://doi.org/10.1111/j.1467-9280.2006.01693.x
49. Rohrer, D., & Taylor, K. (2006). The effects of overlearning and distributed practise on the retention of mathematics knowledge. *Applied Cognitive Psychology, 20*(9), 1209-1224. https://doi.org/10.1002/acp.1266
50. Rohrer, D., Taylor, K., Pashler, H., Wixted, J. T., & Cepeda, N. J. (2005). The effect of overlearning on long-term retention. *Applied Cognitive Psychology, 19*(3), 361-374. https://doi.org/10.1002/acp.1083
51. Rowland, C. A. (2014). The effect of testing versus restudy on retention: A meta-analytic review of the testing effect. *Psychological Bulletin, 140*(6), 1432-1463. https://doi.org/10.1037/a0037559
52. Schimke, E. A. E., Angwin, A. J., Cheng, B. B. Y., & Copland, D. A. (2021). The effect of sleep on novel word learning in healthy adults: A systematic review and meta-analysis. *Psychonomic Bulletin & Review, 28*(6), 1811-1838. https://doi.org/10.3758/s13423-021-01980-3
53. Settles, B., & Meeder, B. (2016). A trainable spaced repetition model for language learning. In *Proceedings of the 54th Annual Meeting of the Association for Computational Linguistics* (pp. 1848-1858). https://doi.org/10.18653/v1/P16-1174
54. Soderstrom, N. C., & Bjork, R. A. (2015). Learning versus performance. *Perspectives on Psychological Science, 10*(2), 176-199. https://doi.org/10.1177/1745691615569000
55. Soderstrom, N. C., Kerr, T. K., & Bjork, R. A. (2016). The critical importance of retrieval, and spacing, for learning. *Psychological Science, 27*(2), 223-230. https://doi.org/10.1177/0956797615617778
56. St. Hilaire, K. J., Chan, J. C. K., & Ahn, D. (2024). Guessing as a learning intervention: A meta-analytic review of the prequestion effect. *Psychonomic Bulletin & Review, 31*(2), 411-441. https://doi.org/10.3758/s13423-023-02353-8
57. Su, J., Ye, J., Nie, L., Cao, Y., & Chen, Y. (2023). Optimizing spaced repetition schedule by capturing the dynamics of memory. *IEEE Transactions on Knowledge and Data Engineering, 35*(10), 10085-10097. https://doi.org/10.1109/TKDE.2023.3251721
58. Sundar, K., & Agarwal, P. K. (2021). *Retrieval practice meta-analysis guide* (practitioner guide from RetrievalPractice.org; reproduces the Adesope et al. 2017 summary table). https://pdf.retrievalpractice.org/MetaAnalysisGuide.pdf
59. Sweller, J., van Merriënboer, J. J. G., & Paas, F. (2019). Cognitive architecture and instructional design: 20 years later. *Educational Psychology Review, 31*(2), 261-292. https://doi.org/10.1007/s10648-019-09465-5
60. Tabibian, B., Upadhyay, U., De, A., Zarezade, A., Schölkopf, B., & Gomez-Rodriguez, M. (2019). Enhancing human learning via spaced repetition optimization. *Proceedings of the National Academy of Sciences, 116*(10), 3988-3993. https://doi.org/10.1073/pnas.1815156116
61. Wilson, R. C., Shenhav, A., Straccia, M., & Cohen, J. D. (2019). The Eighty Five Percent Rule for optimal learning. *Nature Communications, 10*, 4646. https://doi.org/10.1038/s41467-019-12552-4
62. Wisniewski, B., Zierer, K., & Hattie, J. (2020). The power of feedback revisited: A meta-analysis of educational feedback research. *Frontiers in Psychology, 10*, 3087. https://doi.org/10.3389/fpsyg.2019.03087
63. Wixted, J. T., & Ebbesen, E. B. (1991). On the form of forgetting. *Psychological Science, 2*(6), 409-415. https://doi.org/10.1111/j.1467-9280.1991.tb00175.x
64. Wozniak, P. A. (1990). SuperMemo 2 (SM-2) algorithm description. SuperMemo website (vendor web page). https://super-memory.org/english/ol/sm2.htm
65. Yang, C., Luo, L., Vadillo, M. A., Yu, R., & Shanks, D. R. (2021). Testing (quizzing) boosts classroom learning: A systematic and meta-analytic review. *Psychological Bulletin, 147*(4), 399-435. https://doi.org/10.1037/bul0000309
66. Ye, J., Su, J., & Cao, Y. (2022). A stochastic shortest path algorithm for optimizing spaced repetition scheduling. In *Proceedings of the 28th ACM SIGKDD Conference on Knowledge Discovery and Data Mining* (pp. 4381-4390). https://doi.org/10.1145/3534678.3539081
