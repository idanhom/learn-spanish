# Speaking and conversational fluency

## Summary

Speaking fluency grows from repeated, time-pressured use of the same language, not from more input alone. The best-tested classroom tools are the 4/3/2 activity and task repetition. Both reliably raise speed and cut pauses. They do little for accuracy or complexity unless a change step is added.
Listeners judge fluency mainly by speed and pause frequency. Self-repairs barely matter, so the app should measure speed and pausing on the device and leave repairs alone.
Formulaic chunks that are reused across tasks carry over to new topics. Topic-specific words do not.
Communication strategies (fillers, circumlocution, clarification requests) can be taught, with a small-to-medium effect (verifier: partly; the d = 0.49 is Plonsky's 2011 figure for language learning strategy instruction in general, not for communication strategies alone). They let a B1 learner survive real conversations.
L2 anxiety correlates about r = -.36 with achievement (verifier: corrected; Teimouri et al. 2019 pooled all L2 anxiety types, not speaking anxiety alone). Perceived competence is the strongest correlate of willingness to communicate. The app should build success early, privately and in graded steps.
Dialogue systems show medium effects (d or g around 0.6), but the studies are small and short and often depend on novelty. Goal-oriented, guided, multimodal designs work best (verifier: partly; "guided" rests on Bibauw et al. 2022 alone, while Hou and Min 2026 found no effect of interaction type and say they diverge from Bibauw on system-guided interaction). No study yet shows transfer to talking with humans.
Everything here must run locally: on-device recognition from model files on the app's own origin, scripted goal-oriented dialogues by default, and a small local LLM only as an optional, validated layer.

## Findings

### What fluency is and how to measure it

Speaking means conceptualizing, formulating and articulating in parallel (Levelt 1989). In a second language, formulating is not yet automatic, and the effort shows up as pauses. Segalowitz calls the underlying efficiency "cognitive fluency" and the measurable surface "utterance fluency" (Segalowitz 2010). **Grade: moderate** (dominant framework, supported indirectly by the studies below).

Listeners judge fluency mostly by speed and pausing. A meta-analysis of 22 studies (263 effect sizes) found that perceived fluency correlates with speed and pause frequency at r = |.59 to .62|, with pause duration at |.46|, and with repair measures (self-corrections, repetitions) at only |.20|. Composite measures such as speech rate reached |.72 to .76| (Suzuki et al. 2021). **Grade: strong.**

Bosker and colleagues reached the same conclusion experimentally with L2 Dutch speech. Pause and speed measures predicted untrained listeners' ratings, and repairs added very little (Bosker et al. 2013). **Grade: moderate.**

Where pauses fall matters. Pauses inside a clause signal trouble with formulation (finding a word or form). Pauses at clause boundaries are normal planning, which native speakers also do. In argumentative speech by 40 Japanese learners of English, perceived fluency was most strongly tied to the frequency of mid-clause pauses, while comprehensibility was best predicted by articulation rate (Suzuki and Kormos 2020). **Grade: moderate.**

Fluency measures separate proficiency levels only up to a point. Speed and composite measures distinguished each step from A2 to B2, and breakdown (pause) measures mainly separated A2 from everyone else (Tavakoli et al. 2020, N = 32, Aptis test). For a B1 target this means speed and pausing are exactly the right progress signals. **Grade: moderate.**

Part of fluency is personal style. Fluency in the first language predicts fluency in the second, especially early on (Derwing et al. 2009, longitudinal over 2 years). Correcting L2 measures for the same speaker's L1 behavior made syllable duration a stronger predictor of L2 proficiency (De Jong et al. 2015, N = 51). A naturally slow, careful English speaker should not be judged against a fast native norm. **Grade: moderate.**

Speech rate can be estimated without speech recognition. A Praat script detects syllable nuclei from intensity peaks and computes speech rate automatically (De Jong and Wempe 2009). Studies in this area commonly count silences of 250 ms or longer as pauses (Tran and Saito 2021, following Bosker et al. 2013) (verifier: thresholds vary; Suzuki and Hanzawa 2022 used 200 ms). Both techniques can run in the browser with the Web Audio API, with no model at all. **Grade: moderate** (validated research tooling; calibration on Spanish learner speech is untested).

### Output practice in general

Producing language is not just a display of what was learned from input. A meta-analysis of 35 direct comparisons found that comprehension-based and production-based instruction both had large effects. For productive knowledge, production-based instruction was more effective on delayed tests (Shintani et al. 2013). **Grade: moderate** (meta-analytic, but about grammar instruction rather than conversation).

Interaction (talking with someone who reacts, asks, and pushes back) drives development. In native/non-native direction-giving tasks, only interaction, not modified input, improved later task performance (Gass and Varonis 1994). A meta-analysis of 14 studies found that interaction helps L2 development both face to face and through synchronous computer-mediated communication, with no significant difference between the two modes (Ziegler 2016). Video or text sessions with an online tutor are therefore a real substitute for in-person practice. **Grade: moderate** (verifier: downgraded from strong; only one meta-analysis and one primary study are cited, and Ziegler pooled SCMC studies from 1990 to 2012 with no text, voice or video breakdown in the abstract, so extending it to video tutoring is an inference).

Oral corrective feedback works and lasts. Across 15 classroom studies (N = 827), feedback had significant, durable effects. Prompts (moves that push the learner to self-correct, such as a clarification request or elicitation) beat recasts (the partner simply says the corrected version). Effects were largest on free production measures (Lyster and Saito 2010). **Grade: strong.**

### Fluency development: 4/3/2 and task repetition

In the 4/3/2 activity a learner gives the same talk three times to three different listeners, in 4, then 3, then 2 minutes. Nation's original study (6 advanced learners) and its replication (20 intermediate learners) found faster speech and fewer hesitations by the third telling (Nation 1989; Arevart and Nation 1991). Both measured gains within the activity, not lasting change. **Grade: weak** on their own.

De Jong and Perfetti ran 24 ESL learners through three training sessions. Some repeated the same topic in all three speeches, others spoke on three different topics. Both groups became more fluent during training, but only the repetition group kept the gain on posttests. Those learners had reused many words across speeches, mostly words not specific to the topic. The authors argue that repetition proceduralized general-purpose language (De Jong and Perfetti 2011). **Grade: moderate.**

Shrinking time buys fluency at the cost of change. With 10 learners (Boers 2014) and 20 learners (Thai and Boers 2016), fluency rose most under increasing time pressure, but complexity and accuracy did not improve. Learners duplicated word strings verbatim from one telling to the next. A constant-time version gave smaller fluency gains plus modest gains in complexity and accuracy. The authors recommend building in chances for language adjustment early in the sequence. **Grade: moderate** (two small studies, consistent).

Tran and Saito tested 36 learners over three 20-minute sessions. The 4/3/2 group improved articulation rate and pause ratios, and the gains generalized to a new topic with large effects (d = 0.96 to 2.35). A group that also received delayed metalinguistic correction between the first and second tellings improved accuracy on irregular past tense, but its mid-clause pause ratio did not improve significantly (Tran and Saito 2021) (verifier: corrected; the feedback came after the first monologue, not while the learner spoke, and the group's mid-clause effect sizes, d = 0.88 and 0.92, were close to the 4/3/2 group's 0.99 and 0.96 and missed only the Bonferroni-corrected threshold). Correction during a fluency drill seems to compete with formulation speed. **Grade: weak** (single small study).

The number of repetitions has a ceiling. Thirty-two learners repeated each of three task types six times. Speech rate gains were largest across the first three performances and continued to the fifth. Clause-final pauses fell until the second performance, mid-clause pauses until the fourth, and self-repairs only after the fourth (Lambert et al. 2017). **Grade: moderate.**

Massing all repetitions is double-edged. Sixty-four learners told the same cartoon story six times (verifier: corrected; 79 took part, including 15 untrained controls), either in a row, split across a class, or split across two weeks. Massed practice cut pauses the most on an immediate new-story test, but it slowed articulation and increased verbatim repetition. On a one-week delayed test with another new story, the schedules barely differed (Suzuki and Hanzawa 2022). **Grade: moderate.**

Bygate's task repetition work started this line of research. Reviews summarize it as mainly benefiting fluency, with mixed effects on complexity and accuracy (Tran and Saito 2021; originals under Not verified). **Grade: weak** (verifier: downgraded from moderate; a single secondary source, which states the fluency benefit but not the mixed complexity and accuracy effects).

### Planning before speaking

Giving learners time to plan raises fluency. Across three task types, planning had strong effects on fluency and a linear effect on complexity, while accuracy peaked with less detailed planning (Foster and Skehan 1996). With 31 learners of German, fluency and lexical density rose with planning time. Accuracy improved after only 1 minute of planning and did not improve further, while complexity rose only with 10 minutes (Mehnert 1998). **Grade: moderate.** Real conversation offers no planning time, so planned tasks are a step toward unplanned ones, not an end state.

### Retrieving formulaic chunks under time pressure

Formulaic sequences (prefabricated chunks such as "lo que pasa es que...") let a speaker skip word-by-word assembly. In a 22-hour course, 17 students taught to notice chunks were judged more proficient by blind raters than 15 controls, and chunk counts correlated with the ratings (Boers et al. 2006). **Grade: moderate** (small, but replicated in direction by later work).

In 56 test-takers from B1 to C1, high-frequency n-grams correlated with faster articulation, and a higher proportion of n-grams correlated with fewer mid-clause pauses. Lower-level speakers reused task-specific chunks verbatim, while C1 speakers varied them (Tavakoli and Uchihara 2020). **Grade: moderate.**

A case study found that focused instruction in formulaic sequences improved fluent expression in L2 narratives (Wood 2009). **Grade: weak.**

Gatbonton and Segalowitz proposed "creative automatization": genuinely communicative but inherently repetitive tasks, so a small set of essential utterances is produced many times in real exchanges (Gatbonton and Segalowitz 1988). They later built this into the ACCESS methodology (Gatbonton and Segalowitz 2005). **Grade: weak** as an outcome claim (a design framework with limited controlled testing).

For Spanish specifically, 40 English-speaking learners of Spanish were followed for a semester at home or abroad. Study abroad produced greater gains on some fluency measures. Gains interacted with speed of lexical access and with hours of out-of-class contact (Segalowitz and Freed 2004). Fluency depends on fast word retrieval, which is trainable (verifier: partly; the study reports interactions and correlations with lexical access speed and contact hours, and does not test whether retrieval speed can be trained). **Grade: moderate.**

### Conversation strategies: fillers, circumlocution, clarification, repair

Communication strategies are the moves speakers use when their language runs out: fillers, describing a missing word, asking for repetition, checking understanding. Dörnyei and Scott reviewed their definitions and taxonomies (Dörnyei and Scott 1997). **Grade: moderate** (review, used for the taxonomy).

Can they be taught? Dörnyei trained Hungarian secondary learners for six weeks in topic avoidance and replacement, circumlocution, and fillers. Secondary sources report about 109 students. He found evidence that training can change how often and how well strategies are used (Dörnyei 1995). **Grade: weak to moderate** (quasi-experimental; statistics not checked here).

Nakatani gave 62 Japanese female EFL learners 12 weeks of awareness-raising strategy training. The strategy group significantly improved oral proficiency test scores; the control group did not (Nakatani 2005). In a follow-up survey study, high-proficiency students reported more social affective, fluency-oriented and negotiation-of-meaning strategies (Nakatani 2006). **Grade: moderate** for 2005 (one controlled study), **weak** for 2006 (correlational).

Across all kinds of language learning strategy instruction, a meta-analysis of 61 studies found a small-to-medium effect, d = 0.49. Effects depended on the type and number of strategies, the context, and the intervention length (Plonsky 2011). **Grade: strong** for strategy instruction in general.

Fillers are not noise. In English, "uh" and "um" work as words that announce a minor or a major delay, and listeners use them (Clark and Fox Tree 2002). Fillers are language-specific. An English "um" in Spanish speech marks the speaker as foreign and breaks the flow, while "este..." keeps the floor. **Grade: moderate** for the L1 finding; the L2 implication is an inference.

### Willingness to communicate and speaking anxiety

Horwitz and colleagues defined foreign language classroom anxiety as a specific anxiety built from communication apprehension, test anxiety and fear of negative evaluation, and introduced the FLCAS scale (Horwitz et al. 1986). **Grade: strong** (the construct has been measured in hundreds of studies since).

Anxiety hits output specifically. Output-stage anxiety correlated with performance on output tasks (MacIntyre and Gardner 1994). **Grade: moderate.**

Two meta-analyses agree on the size of the link. Across 97 reports, 105 samples and N = 19,933, L2 anxiety correlated r = -.36 with achievement, moderated by measure type, level, target language and anxiety type (Teimouri et al. 2019). FLCAS scores correlated r = -.39 with general achievement (k = 59, N = 12,585), with moderate negative correlations for speaking as well as the other skills (Botes et al. 2020). **Grade: strong.** These are correlations. They do not settle whether anxiety causes weak performance or weak skills cause anxiety.

Anxious learners tend to be perfectionists. They hold higher personal standards, worry more about errors, and react more harshly when watching their own oral performance (Gregersen and Horwitz 2002). **Grade: weak** (interview study). Long-standing teacher advice on lowering classroom anxiety exists (Young 1991). **Grade: weak** (expert opinion).

Enjoyment is not just the absence of anxiety. In 1,746 learners worldwide, enjoyment was higher than anxiety on average. Enjoyment episodes often involved supportive people and the moment learners realized their effort had paid off (Dewaele and MacIntyre 2014). **Grade: moderate.**

Willingness to communicate (WTC) is the readiness to speak when given the chance. MacIntyre and colleagues modeled it as a pyramid of enduring and situational influences, and proposed WTC itself as the main goal of instruction (MacIntyre et al. 1998). A meta-analysis found that perceived communicative competence, anxiety and motivation all correlate moderately with WTC, with perceived competence the largest (Elahi Shirvan et al. 2019). **Grade: strong.** The implication is direct: learners speak more when they believe they can, and that belief grows from visible success.

### Chatbots, voice bots and LLM role-play (2017 to 2026)

The pre-LLM evidence is consistent. A meta-analysis of dialogue-based CALL (17 studies, 100 effect sizes) found a medium effect on L2 proficiency (d = 0.58). It supported form-focused and goal-oriented designs, system-guided interaction, corrective feedback and gamification, and found clear benefits for lower-proficiency learners (Bibauw et al. 2022). **Grade: moderate** (meta-analysis of small studies).

A three-level meta-analysis on speaking only (16 studies, 89 effect sizes) found g = .61. Fluency effects were large, pronunciation g = .58, and grammatical accuracy not significant. Goal-oriented systems outperformed reactive ones. Mixed multimodal systems had a large effect, voice-only a small effect, and text-only the lowest (verifier: the text-only difference was not statistically significant). Fifteen of the 16 studies had fewer than 60 learners, and most systems were rule-based rather than generative (Hou and Min 2026). **Grade: moderate.**

A broader meta-analysis of 31 studies found g = 0.608 for chatbots on L2 learning. Effects were moderated by mobile access, modality, generative AI involvement and the nature of the comparison group (Lyu et al. 2025). **Grade: moderate.**

For speech-enabled LLM chatbots specifically, a multilevel meta-analysis of 19 studies (32 samples, N = 2,643) found effects of 0.68 on learning outcomes and 0.64 on affective outcomes. Proficiency, educational level, interaction format and context moderated the effects (Lee et al. 2026). **Grade: moderate** (a young literature, likely dominated by short quasi-experiments).

Novelty fades. In a language course, task interest dropped after the first task with a chatbot partner but not with a human partner. Only human-partner interest predicted later course interest (Fryer et al. 2017). In the next semester, prior interest in human conversation partners best predicted interest in chatbot conversation (Fryer et al. 2019) (verifier: "next semester" not confirmed; the abstract says only that the study built on the 2017 experiment). A systematic review of 25 studies listed technological limits, the novelty effect and cognitive load as the main challenges (Huang et al. 2022). **Grade: moderate.** The popular claim that a chatbot keeps learners as engaged as a human partner is a **myth** on this evidence.

Bots can lower the barrier to speaking. After two weeks of activities with Google Assistant, 112 adolescent learners reported higher WTC and lower speaking anxiety (Tai and Chen 2023). In an 8-week quasi-experiment with 105 university learners, AI-mediated speaking practice was associated with lower anxiety and higher enjoyment, perceived competence and WTC than self-directed practice. All outcomes were self-reported, and the authors call for behavioral measures (Liang and Wang 2026). **Grade: weak.**

Transfer to human conversation is unproven. In a survey of 708 learners, more AI-assisted speaking correlated with higher WTC toward humans and lower anxiety. The authors state that their data do not establish causal effects or transfer to actual human speaking (Wang and Li 2026). **Grade: weak.**

Recent LLM prototypes are promising but tiny. Twenty participants who did daily 30-minute role-plays with an LLM agent in social VR for five days reported growing comfort, with no control group (Pan et al. 2026). Twenty adult learners felt more emotionally engaged when their own utterances were rephrased more fluently and played back in their own voice, compared with explicit correction (Park et al. 2026). Fourteen learners in an LLM "game master" role-play learned target slang phrases better than a control group (Tahmasbi et al. 2025, preprint). **Grade: weak.** Reviews of ChatGPT for language learning list conversation practice as an affordance and errors and over-reliance as drawbacks (Kohnke et al. 2023). **Grade: weak** (expert opinion).

### Speech recognition for practice and feedback

A meta-analysis of 15 ASR studies (2008 to 2021, 38 effect sizes) found g = 0.69 on pronunciation. Explicit corrective feedback worked best and indirect feedback such as dictation moderately. Effects were large for segments (individual sounds) and small for suprasegmentals (stress, rhythm, intonation). Short use showed no advantage, while medium to long use did (verifier: short means 1 to 4 weeks and medium 5 to 8 weeks). Practicing with peers beat practicing alone, and adult and intermediate learners benefited most (Ngo et al. 2024). **Grade: moderate.** Pronunciation detail belongs to [[03-listening-pronunciation#Design rules|listening and pronunciation rules]].

Open speech models make local recognition possible. Whisper was trained on 680,000 hours of multilingual audio and approaches human robustness on standard benchmarks (Radford et al. 2022). **Grade: moderate** (developer's own evaluation). How accurate it is on beginner Spanish with an English accent was not established here. That matters, because a false "wrong" from the recognizer is an anxiety trigger.

Browser speech recognition is not local by default. MDN documents that in some browsers SpeechRecognition uses a server-based engine by default, so audio is sent to a web service, unless on-device recognition is required with the processLocally property (MDN 2026). **Grade: strong** (platform documentation). Even with processLocally, the language pack comes from the browser vendor, not from the app's origin.

In-browser LLMs are feasible but costly. WebLLM runs models in the browser with WebGPU and reports retaining up to 80% of native performance on the same device (Ruan et al. 2024). **Grade: weak** (developer claim). GitHub Pages caps a published site at 1 GB with a soft 100 GB monthly bandwidth limit, and GitHub blocks files over 100 MiB (GitHub Docs 2026). Every model file shipped counts against those limits. See [[13-architecture-ai#Design rules|architecture rules]] and [[12-browser-speech-audio#Findings|browser speech findings]].

### Self-talk, mental rehearsal and imagined interaction

No controlled study of L2 self-talk or imagined conversation for speaking fluency was found (see Not verified). The adjacent evidence:

- Mental practice of a task improves later performance, more for tasks with cognitive components, with effects that fade over time (Driskell et al. 1994). **Grade: moderate** in its own domain, **weak** for L2 speaking.
- Self-talk interventions in sport had a moderate effect (ES = .48), larger for novel tasks and when self-talk was trained (Hatzigeorgiadis et al. 2011). **Grade: moderate** in sport, **weak** for L2 speaking.
- Imagining a positive interaction with an outgroup member reduced intergroup bias (d = 0.35). The effect was stronger on behavioral intentions than on attitudes (verifier: corrected; the abstract compares intentions with attitudes only) and grew when people elaborated the context of the imagined scene (Miles and Crisp 2014). **Grade: moderate** in its domain, **weak** as a WTC lever.
- Learners' imagery capacity and ideal L2 self (a vivid picture of themselves using the language) related to intended effort and grades in 172 students (Dörnyei and Chan 2013) (verifier: partly; the abstract ties the ideal L2 self to effort and grades, and links imagery capacity to the self-guides rather than to grades directly). MacIntyre and Gregersen argue that imagination broadens learners' emotional resources (MacIntyre and Gregersen 2012). **Grade: weak to moderate** (correlational and theoretical).

## Design rules

1. **SPK-01** (moderate): Include at least one spoken production task (learner speaks aloud, app records or times it) in every lesson from lesson 1; no run of lessons may be listening-only for more than one session. Basis: Shintani et al. 2013; Ziegler 2016.
2. **SPK-02** (moderate): Give every unit from A2 a repeated-monologue drill: the same content told 3 times with time limits in a 4:3:2 ratio and a different listener persona each round. Basis: Nation 1989; Arevart and Nation 1991; De Jong and Perfetti 2011.
3. **SPK-03** (weak): Set the first round of a 4:3:2 drill to 60 s at A2, 120 s at early B1 and 240 s at late B1. Basis: Nation 1989 (level scaling is a design inference).
4. **SPK-04** (moderate): Follow every shrinking-time drill, in the same session, with one constant-time retelling whose prompt demands at least one change (a new detail, connector or tense). Basis: Boers 2014; Thai and Boers 2016.
5. **SPK-05** (weak): Give no inline error correction during the rounds of a timed fluency drill; show accuracy feedback only after the final round. Basis: Tran and Saito 2021. (verifier: Tran and Saito gave their delayed correction after the first telling, before rounds 2 and 3, so "only after the final round" goes beyond what was tested.)
6. **SPK-06** (moderate): Schedule 3 to 5 performances of each core speaking task; never require more than 5, and split any repeated set into at least 2 blocks separated by other activities or by a day. Basis: Lambert et al. 2017; Suzuki and Hanzawa 2022.
7. **SPK-07** (moderate): Compute fluency feedback on the device from speed (speech rate, articulation rate) and pausing (silent pauses of 250 ms or more per minute, mean pause length), and show the learner only these two families. Basis: Suzuki et al. 2021; Bosker et al. 2013; De Jong and Wempe 2009. (verifier: downgraded from strong; the sources show what listeners judge, not that showing these measures to learners helps, and syllable-nucleus detection was validated on Dutch, not on Spanish learner speech.)
8. **SPK-08** (moderate): Never lower a fluency or task score for self-repairs or reformulations (for example "perdón, quise decir..."). Basis: Bosker et al. 2013; Suzuki et al. 2021.
9. **SPK-09** (moderate): Offer an optional 60-s English baseline recording at onboarding and report Spanish speed and pausing relative to the learner's own baseline, never against a native-speaker norm. Basis: De Jong et al. 2015; Derwing et al. 2009.
10. **SPK-10** (moderate): Offer at least 60 s of optional planning before every open speaking task (up to 5 min for B1 narratives and opinions), and make the last speaking task of each unit unplanned. Basis: Mehnert 1998; Foster and Skehan 1996.
11. **SPK-11** (moderate): Tag 5 to 10 target chunks per unit, and elicit each aloud in at least 3 different communicative tasks in that unit and again in at least 2 later units. Basis: Gatbonton and Segalowitz 2005; De Jong and Perfetti 2011; Tavakoli and Uchihara 2020.
12. **SPK-12** (weak): Run oral chunk-retrieval drills with a visible response window (start 5 s, shrink 1 s after 2 consecutive successes, floor 2 s), and cue at least half the items with a situation, not an English translation. Basis: Gatbonton and Segalowitz 1988; Segalowitz 2010.
13. **SPK-13** (moderate): Teach the strategy kit explicitly by the end of A1 and before the first free conversation task: at least 2 fillers, 3 circumlocution frames, 3 clarification requests, 1 comprehension check and 1 appeal for help. Basis: Dörnyei 1995; Nakatani 2005; Plonsky 2011.
14. **SPK-14** (weak): Build at least one engineered breakdown (unknown word, fast or garbled line, missing information) into every bot conversation from A2, and mark the task complete only when the learner uses a kit strategy. Basis: Nakatani 2005; Gass and Varonis 1994. (verifier: downgraded from moderate; neither source tests engineered breakdowns or making completion depend on strategy use, and both used human partners.)
15. **SPK-15** (weak): Include at least one circumlocution game per unit from A2, in which the learner describes an item without naming it and the partner guesses. Basis: Dörnyei 1995; Dörnyei and Scott 1997.
16. **SPK-16** (moderate): Answer an error on a unit focus form first with a prompt (clarification request or elicitation), give a recast only after a failed prompt, and correct at most one form per learner turn. Basis: Lyster and Saito 2010.
17. **SPK-17** (weak): Give every conversation scenario 3 support levels (scripted lines, keyword cues, free) plus a human prep pack, allow stepping down without penalty, and unlock "free" only after one success at "cued". Basis: MacIntyre et al. 1998; Elahi Shirvan et al. 2019. (verifier: downgraded from moderate; the basis is a theoretical model and a correlational meta-analysis, and no cited study tests graded support levels.)
18. **SPK-18** (weak): Keep speaking performance private: no leaderboard, sharing or ranking of speaking scores, and no numeric score on screen while the learner is speaking. Basis: Teimouri et al. 2019; Horwitz et al. 1986; Gregersen and Horwitz 2002. (verifier: downgraded from moderate; no cited study tests leaderboards or on-screen scores, and the basis is a correlation, a construct definition and an interview study.)
19. **SPK-19** (weak): After each scenario, offer side-by-side playback of the learner's first and latest recording of the same task, with the change in speech rate and pauses. Basis: Dewaele and MacIntyre 2014; Elahi Shirvan et al. 2019.
20. **SPK-20** (moderate): Give every bot conversation a stated goal with 2 to 5 checkable success conditions; open free chat is never the only speaking mode in a unit. Basis: Bibauw et al. 2022; Hou and Min 2026.
21. **SPK-21** (moderate): Present bot turns multimodally by default (audio, text and an image or scene), with text hiding as an option; voice-only is a challenge mode, not the default. Basis: Hou and Min 2026.
22. **SPK-22** (moderate): Pair every 5 units with a human-conversation prep pack, and never state in UI copy that bot practice replaces conversation with people. Basis: Fryer et al. 2017; Huang et al. 2022; Wang and Li 2026.
23. **SPK-23** (strong): Run all speech recognition and any language model on the device from model files served by the app's own origin; never call the Web Speech API SpeechRecognition, and a network log of a speaking session shows zero requests to other hosts. Basis: MDN 2026; GitHub Docs 2026.
24. **SPK-24** (weak): When local recognition confidence is low or the expected intent is missing, reply in character with a Spanish clarification request (¿Perdón? ¿Me lo repites?) and never mark that turn wrong. Basis: Gass and Varonis 1994; Ngo et al. 2024; Radford et al. 2022.
25. **SPK-25** (moderate): Make recognition-based pronunciation feedback explicit (name the word and the sound, offer a model replay and a retry) rather than a holistic score alone, and schedule it across at least 5 weeks, not as a one-off. Basis: Ngo et al. 2024. (verifier: corrected; Ngo et al. define short use as 1 to 4 weeks, which showed no advantage, and medium use as 5 to 8 weeks.)
26. **SPK-26** (weak): If a local LLM generates bot lines, constrain it to the scenario script and unit word list, validate every line against both before it is spoken, and ship a scripted fallback that works with the LLM disabled. Basis: Hou and Min 2026; Bibauw et al. 2022; Kohnke et al. 2023.
27. **SPK-27** (moderate): Give each human prep pack a 60-s self-introduction rehearsed 3 times under shrinking time, 5 questions to ask, the strategy kit, a card asking the tutor to prompt rather than recast, and a debrief with a recorded 60-s retelling. Basis: De Jong and Perfetti 2011; Lyster and Saito 2010; Nakatani 2005; Ziegler 2016.
28. **SPK-28** (weak): Label imagined-interaction and self-talk exercises as rehearsal, specify place, person and goal in every prompt, require both roles spoken aloud, and never count them toward conversation milestones. Basis: Miles and Crisp 2014; Driskell et al. 1994; Hatzigeorgiadis et al. 2011.
29. **SPK-29** (weak): Count Spanish fillers (eh, este, pues, bueno, o sea) separately from English fillers (um, uh) in fluency feedback, flag English fillers as a habit to replace, and never count Spanish fillers as errors. Basis: Clark and Fox Tree 2002; Dörnyei 1995.
30. **SPK-30** (weak): Offer an optional 1-to-5 speaking-anxiety rating at scenario start, and after two consecutive ratings of 4 or 5, offer the next lower support level. Basis: Teimouri et al. 2019; MacIntyre and Gardner 1994.

Related rule sets: chunk selection in [[05-vocabulary-chunks#Design rules|vocabulary and chunk rules]], spacing of repeated tasks in [[01-memory-science#Design rules|memory rules]], accuracy work in [[06-grammar-acquisition#Design rules|grammar rules]], progress display in [[15-assessment-progress#Design rules|assessment rules]], and motivation loops in [[10-motivation-habits#Design rules|motivation rules]].

## Spanish-specific notes

**Fillers to teach for production.** "Eh..." is the neutral hesitation sound and replaces English "um". "Este..." is the typical Mexican filler: "Este... no sé, creo que sí." "Pues..." opens an answer: "Pues, la verdad, no me gusta mucho." "Bueno..." starts or closes a stretch. "A ver..." buys time before an answer: "A ver, déjame pensar." "O sea..." reformulates, and it is very frequent in Mexico. Learners should use it sparingly to avoid sounding like a caricature. Lengthening the last vowel of a function word ("el... la... queee...") is also a natural Spanish hesitation device.

**Clarification requests.** These are neutral and polite: "¿Perdón?", "¿Cómo?", "¿Me lo puede repetir, por favor?" (usted), "¿Me lo repites?" (tú), "¿Puede hablar más despacio, por favor?", "¿Qué quiere decir "chamba"?", "¿Qué significa eso?", "No entendí." "No entendí" uses the preterite, as Latin America does; "no he entendido" is the Spain pattern and belongs in recognition only. "¿Mande?" is the polite Mexican way to say "pardon?" or to answer when called. Teach it for recognition everywhere and production in Mexico only, because outside Mexico it can sound odd.

**Appeals for help and circumlocution frames.** "¿Cómo se dice "wrench" en español?" "No me sale la palabra." "Se me olvidó la palabra." "Es una cosa que sirve para abrir latas." "Es como un vaso, pero más grande." "Es un tipo de fruta." "Es la persona que te corta el pelo." "Es el lugar donde compras medicinas." "Es lo contrario de caro." These frames recycle relative clauses ("que", "donde") and "para" plus infinitive. That ties them to [[06-grammar-acquisition#Design rules|grammar sequencing]].

**Comprehension checks and backchannels.** "¿Me explico?" and "¿Sí me entiendes?" check understanding. For production, neutral backchannels are "Ajá.", "Sí, sí.", "Claro.", "¿En serio?", "¡Qué bien!" Mexican informal ones are for recognition and optional use: "¡Qué padre!", "Órale.", "¿Neta?" "¡No manches!" is informal and slangy, so it is recognition only.

**Self-repair markers.** "Perdón, quise decir..." "Digo, ..." (very common Mexican self-correction: "Fue el martes, digo, el miércoles.") "O sea, lo que quiero decir es que..." Under SPK-08 these must never be penalized.

**High-value fluency chunks.** Narrative chunks are the core of 4/3/2 retellings: "Un día...", "Y entonces...", "De repente...", "Al final...", "Total que..." (colloquial). Explanation openers work across almost every topic: "Lo que pasa es que...", "Es que...", "La verdad es que...", "Fíjate que..." (Mexican, to introduce news). Transactional chunks: "¿Me da...?", "Quisiera...", "¿Cuánto cuesta?", "¿Me trae la cuenta, por favor?", "¿Dónde queda...?" Self and life: "Me llamo...", "Soy de...", "Trabajo en...", "Me gusta mucho...", "Acabo de...", "Voy a...", "Tengo que..." These are the reusable, non-topic language that De Jong and Perfetti 2011 found carried over to new topics (verifier: analogy only; De Jong and Perfetti counted repeated English words in ESL speeches, not these Spanish chunks).

**Register under time pressure.** Prep packs must state tú or usted for the target situation. A tutor or a peer of similar age usually takes tú. A shopkeeper, an older stranger or an official usually takes usted. Ustedes is the only plural "you" in production. Vosotros and voseo appear only in recognition items tagged as variants, per [[07-spanish-syllabus#Spanish-specific notes|syllabus notes]].

**What breaks first under time pressure.** Shrinking-time drills trade accuracy for speed (Thai and Boers 2016). For English speakers of Spanish, the forms likely to slip are noun-adjective agreement, verb person endings and ser/estar. These belong in the constant-time "upgrade" round (SPK-04), not as interruptions during the timed rounds (SPK-05).

**Measuring Spanish speech rate.** Spanish links vowels across word boundaries (sinalefa): "la amiga" and "¿qué es esto?" often merge syllables. Automatic syllable-nucleus counting may therefore undercount Spanish syllables. This is another reason to compare learners with their own baseline and earlier recordings (SPK-09) rather than with a fixed norm. Spanish is often reported to have a high syllable rate relative to English (Pellegrino et al. 2011), and the information rate per second is similar across languages (Coupé et al. 2019). The exact Spanish figure is under Not verified.

## Ambitious ideas

**1. Fluency mirror.** After every speaking task, the browser computes speech rate, articulation rate, silent pauses per minute and mean pause length with Web Audio and syllable-nucleus detection, with no recognizer. It plots them against the learner's English baseline and first attempt. Evidence: Suzuki et al. 2021, De Jong and Wempe 2009, De Jong et al. 2015. Normal apps score "correctness"; almost none show what listeners actually judge.

**2. Three listeners, one story.** A 4:3:2 drill with three local TTS personas (different es-MX voices and faces) as the audience, so each retelling has a new listener (Arevart and Nation 1991). A fourth constant-time "upgrade" round asks for one change (Thai and Boers 2016). Personas backchannel ("Ajá", "¿En serio?") from the script.

**3. Chunk speed-runs.** Oral retrieval of the unit's chunks with response-time tracking and a shrinking window. A chunk counts as "automatic" only after fast, correct retrieval on 3 separate days, which ties it to the spacing logic in [[01-memory-science#Design rules|memory rules]]. Evidence: Segalowitz and Freed 2004 (lexical access speed predicts fluency gains), De Jong and Perfetti 2011.

**4. Engineered breakdowns.** Scripted partners deliberately mumble, speed up, or use one unknown word, so the learner has to deploy "¿Perdón?" or a circumlocution frame to finish the goal. The app scores strategy use, not just the outcome. Evidence: Nakatani 2005, Gass and Varonis 1994. Most apps remove all friction; real conversation is full of it.

**5. Recognizer misses as natural repair.** When the local recognizer is unsure, the character says "¿Perdón? ¿Me lo repites?" instead of showing a red X. This turns a technical weakness into practice of the most important B1 survival move, and it avoids false negatives that feed anxiety (Teimouri et al. 2019; Gass and Varonis 1994).

**6. Better-me replay.** After a turn, the app plays back a reformulated, more fluent version of what the learner tried to say, taken from the scenario's model answers or from a validated local LLM paraphrase. Evidence: Park et al. 2026 found higher engagement than explicit correction (weak, N = 20). Playing it back in the learner's own voice would need local voice conversion. That is an open question for [[12-browser-speech-audio#Ambitious ideas|browser speech ideas]], and the voice data must never leave the device.

**7. Goal-directed local dialogue director.** Each scenario is a scripted state machine with goals and success conditions (SPK-20). An optional small local LLM may only paraphrase lines within the unit's vocabulary, and a validator checks each line. Bibauw et al. 2022 and Hou and Min 2026 show goal-oriented, guided systems are the effective ones (verifier: partly; both support goal-oriented systems, but "guided" is Bibauw's finding only), so the local constraint costs little pedagogically.

**8. Tutor bridge.** A prep pack exported as plain text for any human tutor or exchange partner: scenario goal, target chunks, level, and "Please ask me to try again before you correct me." Afterwards the learner records a 60-s retelling of the real conversation (another task repetition). Evidence: Lyster and Saito 2010, Ziegler 2016, De Jong and Perfetti 2011. Nothing leaves the app unless the learner copies it.

**9. Rehearsal theater.** A guided-imagery prompt sets a vivid scene (place, person, goal, what could go wrong). The learner then speaks both sides aloud, and the app times it and shows the fluency mirror. Evidence: Miles and Crisp 2014 (elaborated context strengthens imagined-contact effects), Driskell et al. 1994, Dörnyei and Chan 2013. It is labeled as rehearsal and never counted as conversation (SPK-28).

**10. Anxiety-aware ladder.** Scenarios climb from scripted to cued to free to a human prep pack. The app steps down silently after high anxiety ratings and steps up after successes, so perceived competence (the strongest WTC correlate) grows from real evidence. Evidence: Elahi Shirvan et al. 2019, MacIntyre et al. 1998. Story wrappers for the ladder belong in [[11-story-games-edutainment#Ambitious ideas|story and game ideas]].

## Conflicts and open questions

- **Fluency versus accuracy in 4/3/2.** Boers 2014 and Thai and Boers 2016 found no accuracy gains under shrinking time. Tran and Saito 2021 got accuracy gains by adding correction, but lost mid-clause pause gains (verifier: the correction was delayed until after the first telling, and the mid-clause result missed the corrected significance threshold with an effect size close to the 4/3/2 group's). The design choice here (correction after the drill, plus a constant-time change round) is a compromise that has not been tested directly.
- **Massed versus spaced repetition.** Suzuki and Hanzawa 2022 found massed repetition best for pauses right away but worse for speed and verbatim repetition, and no difference a week later. This sits awkwardly with the strong general spacing evidence in [[01-memory-science#Findings|memory findings]]. SPK-06 splits repetitions as a hedge.
- **Chatbot effect sizes.** Meta-analytic estimates cluster around 0.6 (Bibauw et al. 2022; Hou and Min 2026; Lyu et al. 2025; Lee et al. 2026). But the primary studies are small and short, often quasi-experimental and self-reported, and exposed to novelty effects (Fryer et al. 2017). None shows transfer to conversation with humans (Wang and Li 2026).
- **Voice-first versus multimodal.** A speaking app wants voice-only conversations, yet voice-only systems had the smallest effect in Hou and Min 2026. It is unclear whether that reflects voice itself or weak recognizers in older studies.
- **Local recognition and the "own origin" rule.** The Web Speech API with processLocally keeps audio on the device but downloads its language pack from the browser vendor. That does not meet "model files served from the app's own origin". Default here: do not use it (SPK-23). Any exception needs a recorded decision in 00-synthesis.
- **Project rules conflict with the hard constraint.** The project CLAUDE.md says optional AI features use a key the learner supplies. That implies a hosted API, which the user's local-only requirement rules out. 00-synthesis should record that the local-only constraint wins and update CLAUDE.md. (verifier: out of date; the project CLAUDE.md now says everything is local, with no hosted TTS, recognition or LLM and models served from the app's own origin, so this conflict no longer exists.)
- **Model size versus hosting limits.** GitHub Pages allows 1 GB per site and blocks files over 100 MiB (GitHub Docs 2026). A recognizer, a small LLM, TTS voices and audio may not all fit. Model sharding and which features to cut are questions for [[13-architecture-ai#Conflicts and open questions|architecture open questions]].
- **Recognizer accuracy on learner Spanish.** Whisper's benchmark robustness (Radford et al. 2022) does not tell us its error rate on A1 to B1 English-accented Spanish. A pilot on real learner recordings is needed before any recognizer verdict is shown as "wrong".
- **Small local LLM Spanish quality.** No evidence was found on how often small in-browser models make Spanish errors or drift from level. SPK-26 assumes they do and requires validation.
- **Direction of the anxiety link.** The r = -.36 correlation (Teimouri et al. 2019) does not show whether anxiety lowers performance or low skill raises anxiety. The design treats both as likely.
- **Imagined interaction.** No direct L2 speaking evidence was found. Ideas 9 and SPK-28 are low-cost bets, not evidence-based features.

## Not verified

- Bygate's original task repetition chapters (Bygate 1996; Bygate 2001, in edited volumes) could not be accessed. The summary in Findings comes from Tran and Saito 2021.
- The exact Spanish and English syllable rates in Pellegrino et al. 2011 (commonly quoted as about 7.8 and 6.2 syllables per second) could not be confirmed from the article text. Coupé et al. 2019 confirmed only the cross-language mean of 6.63 syllables per second.
- Dörnyei 1995: the sample of about 109 students and the six-week duration come from secondary descriptions; the result statistics were not checked.
- A replication of Nakatani 2005 by Burrows (2013, conference paper) reportedly found only tentative support; it was not read.
- Elahi Shirvan et al. 2019: the pooled correlation values for each correlate were not retrieved.
- Teimouri et al. 2019: the speaking-specific moderator value was not retrieved.
- A meta-analysis attributed to Wang and colleagues (2024, Review of Educational Research) reporting g of about 0.49 for chatbot-assisted language learning across 28 studies was seen only in a search summary.
- A Turkish Online Journal of Distance Education meta-analysis reporting g = 1.035 for chatbots on speaking was seen in search results with inconsistent study counts.
- Tai and Chen's 2024 Computers and Education comparison of intelligent personal assistants and human partners: details not confirmed.
- Karami, Feizarbabi and Xodabande (2026) on ChatGPT-assisted speaking practice and complexity, accuracy and fluency: the results were not accessible.
- Bashori et al. (2021, 2024) on ASR websites, speaking anxiety and enjoyment: titles confirmed, results not read.
- Yuan and Ellis (2003) and Ellis (2009) on pre-task versus online planning: titles confirmed, results not read, so they are not used in Findings.
- The exact effect size in Driskell et al. 1994 was not confirmed; only the direction and moderators are used.
- The sample size in Fryer et al. 2017 was not confirmed. (verifier: confirmed as n = 122 from the published abstract.)
- No study of L2 private speech or inner speech (for example de Guerrero's work) was read, so self-talk claims rest on non-L2 evidence.
- Whether Chrome or other browsers offer an on-device es-MX or es-419 recognition pack was not checked.

## Sources

1. Arevart, S., & Nation, P. (1991). Fluency improvement in a second language. RELC Journal, 22(1), 84-94. https://doi.org/10.1177/003368829102200106
2. Bashori, M., van Hout, R., Strik, H., & Cucchiarini, C. (2024). 'Look, I can speak correctly': Learning vocabulary and pronunciation through websites equipped with automatic speech recognition technology. Computer Assisted Language Learning, 37(5-6), 1335-1363. https://doi.org/10.1080/09588221.2022.2080230
3. Bibauw, S., Van den Noortgate, W., François, T., & Desmet, P. (2022). Dialogue systems for language learning: A meta-analysis. Language Learning & Technology, 26(1), 1-24. https://hdl.handle.net/10125/73488
4. Boers, F. (2014). A reappraisal of the 4/3/2 activity. RELC Journal, 45(3), 221-235. https://doi.org/10.1177/0033688214546964
5. Boers, F., Eyckmans, J., Kappel, J., Stengers, H., & Demecheleer, M. (2006). Formulaic sequences and perceived oral proficiency: Putting a Lexical Approach to the test. Language Teaching Research, 10(3), 245-261. https://doi.org/10.1191/1362168806lr195oa
6. Bosker, H. R., Pinget, A.-F., Quené, H., Sanders, T., & de Jong, N. H. (2013). What makes speech sound fluent? The contributions of pauses, speed and repairs. Language Testing, 30(2), 159-175. https://doi.org/10.1177/0265532212455394
7. Botes, E., Dewaele, J.-M., & Greiff, S. (2020). The Foreign Language Classroom Anxiety Scale and academic achievement: An overview of the prevailing literature and a meta-analysis. Journal for the Psychology of Language Learning, 2(1), 26-56. https://doi.org/10.52598/jpll/2/1/3
8. Clark, H. H., & Fox Tree, J. E. (2002). Using uh and um in spontaneous speaking. Cognition, 84(1), 73-111. https://doi.org/10.1016/S0010-0277(02)00017-3
9. Coupé, C., Oh, Y. M., Dediu, D., & Pellegrino, F. (2019). Different languages, similar encoding efficiency: Comparable information rates across the human communicative niche. Science Advances, 5(9), eaaw2594. https://doi.org/10.1126/sciadv.aaw2594
10. De Jong, N., & Perfetti, C. A. (2011). Fluency training in the ESL classroom: An experimental study of fluency development and proceduralization. Language Learning, 61(2), 533-568. https://doi.org/10.1111/j.1467-9922.2010.00620.x
11. De Jong, N. H., Groenhout, R., Schoonen, R., & Hulstijn, J. H. (2015). Second language fluency: Speaking style or proficiency? Correcting measures of second language fluency for first language behavior. Applied Psycholinguistics, 36(2), 223-243. https://doi.org/10.1017/S0142716413000210
12. De Jong, N. H., & Wempe, T. (2009). Praat script to detect syllable nuclei and measure speech rate automatically. Behavior Research Methods, 41(2), 385-390. https://doi.org/10.3758/BRM.41.2.385
13. Derwing, T. M., Munro, M. J., Thomson, R. I., & Rossiter, M. J. (2009). The relationship between L1 fluency and L2 fluency development. Studies in Second Language Acquisition, 31(4), 533-557. https://doi.org/10.1017/S0272263109990015
14. Dewaele, J.-M., & MacIntyre, P. D. (2014). The two faces of Janus? Anxiety and enjoyment in the foreign language classroom. Studies in Second Language Learning and Teaching, 4(2), 237-274. https://doi.org/10.14746/ssllt.2014.4.2.5
15. Dörnyei, Z. (1995). On the teachability of communication strategies. TESOL Quarterly, 29(1), 55-85. https://doi.org/10.2307/3587805
16. Dörnyei, Z., & Chan, L. (2013). Motivation and vision: An analysis of future L2 self images, sensory styles, and imagery capacity across two target languages. Language Learning, 63(3), 437-462. https://doi.org/10.1111/lang.12005
17. Dörnyei, Z., & Scott, M. L. (1997). Communication strategies in a second language: Definitions and taxonomies. Language Learning, 47(1), 173-210. https://doi.org/10.1111/0023-8333.51997005
18. Driskell, J. E., Copper, C., & Moran, A. (1994). Does mental practice enhance performance? Journal of Applied Psychology, 79(4), 481-492. https://doi.org/10.1037/0021-9010.79.4.481
19. Elahi Shirvan, M., Khajavy, G. H., MacIntyre, P. D., & Taherian, T. (2019). A meta-analysis of L2 willingness to communicate and its three high-evidence correlates. Journal of Psycholinguistic Research, 48(6), 1241-1267. https://doi.org/10.1007/s10936-019-09656-9
20. Foster, P., & Skehan, P. (1996). The influence of planning and task type on second language performance. Studies in Second Language Acquisition, 18(3), 299-323. https://doi.org/10.1017/S0272263100015047
21. Fryer, L. K., Ainley, M., Thompson, A., Gibson, A., & Sherlock, Z. (2017). Stimulating and sustaining interest in a language course: An experimental comparison of Chatbot and Human task partners. Computers in Human Behavior, 75, 461-468. https://doi.org/10.1016/j.chb.2017.05.045
22. Fryer, L. K., Nakao, K., & Thompson, A. (2019). Chatbot learning partners: Connecting learning experiences, interest and competence. Computers in Human Behavior, 93, 279-289. https://doi.org/10.1016/j.chb.2018.12.023
23. Gass, S. M., & Varonis, E. M. (1994). Input, interaction, and second language production. Studies in Second Language Acquisition, 16(3), 283-302. https://doi.org/10.1017/S0272263100013097
24. Gatbonton, E., & Segalowitz, N. (1988). Creative automatization: Principles for promoting fluency within a communicative framework. TESOL Quarterly, 22(3), 473. https://doi.org/10.2307/3587290
25. Gatbonton, E., & Segalowitz, N. (2005). Rethinking communicative language teaching: A focus on access to fluency. The Canadian Modern Language Review, 61(3), 325-353. https://doi.org/10.3138/cmlr.61.3.325
26. GitHub Docs. (2026). GitHub Pages limits; About large files on GitHub. Accessed 2026-12-12. https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits and https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github
27. Gregersen, T., & Horwitz, E. K. (2002). Language learning and perfectionism: Anxious and non-anxious language learners' reactions to their own oral performance. The Modern Language Journal, 86(4), 562-570. https://doi.org/10.1111/1540-4781.00161
28. Hatzigeorgiadis, A., Zourbanos, N., Galanis, E., & Theodorakis, Y. (2011). Self-talk and sports performance. Perspectives on Psychological Science, 6(4), 348-356. https://doi.org/10.1177/1745691611413136
29. Horwitz, E. K., Horwitz, M. B., & Cope, J. (1986). Foreign language classroom anxiety. The Modern Language Journal, 70(2), 125-132. https://doi.org/10.1111/j.1540-4781.1986.tb05256.x
30. Hou, Z., & Min, S. (2026). Dialogue-based computer-assisted language learning systems for second language speaking development: A three-level meta-analysis. ReCALL, 38(1), 40-56. https://doi.org/10.1017/S0958344025100268
31. Huang, W., Hew, K. F., & Fryer, L. K. (2022). Chatbots for language learning: Are they really useful? A systematic review of chatbot-supported language learning. Journal of Computer Assisted Learning, 38(1), 237-257. https://doi.org/10.1111/jcal.12610
32. Kohnke, L., Moorhouse, B. L., & Zou, D. (2023). ChatGPT for language teaching and learning. RELC Journal, 54(2), 537-550. https://doi.org/10.1177/00336882231162868
33. Lambert, C., Kormos, J., & Minn, D. (2017). Task repetition and second language speech processing. Studies in Second Language Acquisition, 39(1), 167-196. https://doi.org/10.1017/S0272263116000085
34. Lee, E., Lee, H., & Lee, J. (2026). Effects of speech-enabled LLM-based chatbots on L2 learning outcomes and affective domains: A multilevel meta-analysis. International Review of Applied Linguistics in Language Teaching. https://doi.org/10.1515/iral-2026-0172
35. Levelt, W. J. M. (1989). Speaking: From intention to articulation. MIT Press. https://doi.org/10.7551/mitpress/6393.001.0001
36. Liang, H., & Wang, H. (2026). Promoting oral communication among Chinese university EFL learners through AI-mediated interaction: A mixed-methods investigation. European Journal of Education, 61(4). https://doi.org/10.1111/ejed.70847
37. Lyster, R., & Saito, K. (2010). Oral feedback in classroom SLA: A meta-analysis. Studies in Second Language Acquisition, 32(2), 265-302. https://doi.org/10.1017/S0272263109990520
38. Lyu, B., Lai, C., & Guo, J. (2025). Effectiveness of chatbots in improving language learning: A meta-analysis of comparative studies. International Journal of Applied Linguistics, 35(2), 834-851. https://doi.org/10.1111/ijal.12668
39. MacIntyre, P. D., Clément, R., Dörnyei, Z., & Noels, K. A. (1998). Conceptualizing willingness to communicate in a L2: A situational model of L2 confidence and affiliation. The Modern Language Journal, 82(4), 545-562. https://doi.org/10.1111/j.1540-4781.1998.tb05543.x
40. MacIntyre, P. D., & Gardner, R. C. (1994). The subtle effects of language anxiety on cognitive processing in the second language. Language Learning, 44(2), 283-305. https://doi.org/10.1111/j.1467-1770.1994.tb01103.x
41. MacIntyre, P., & Gregersen, T. (2012). Emotions that facilitate language learning: The positive-broadening power of the imagination. Studies in Second Language Learning and Teaching, 2(2), 193. https://doi.org/10.14746/ssllt.2012.2.2.4
42. MDN Web Docs. (2026). SpeechRecognition. Mozilla. Accessed 2026-12-12. https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition
43. Mehnert, U. (1998). The effects of different lengths of time for planning on second language performance. Studies in Second Language Acquisition, 20(1), 83-108. https://doi.org/10.1017/S0272263198001041
44. Miles, E., & Crisp, R. J. (2014). A meta-analytic test of the imagined contact hypothesis. Group Processes & Intergroup Relations, 17(1), 3-26. https://doi.org/10.1177/1368430213510573
45. Nakatani, Y. (2005). The effects of awareness-raising training on oral communication strategy use. The Modern Language Journal, 89(1), 76-91. https://doi.org/10.1111/j.0026-7902.2005.00266.x
46. Nakatani, Y. (2006). Developing an oral communication strategy inventory. The Modern Language Journal, 90(2), 151-168. https://doi.org/10.1111/j.1540-4781.2006.00390.x
47. Nation, P. (1989). Improving speaking fluency. System, 17(3), 377-384. https://doi.org/10.1016/0346-251X(89)90010-9
48. Ngo, T. T.-N., Chen, H. H.-J., & Lai, K. K.-W. (2024). The effectiveness of automatic speech recognition in ESL/EFL pronunciation: A meta-analysis. ReCALL, 36(1), 4-21. https://doi.org/10.1017/S0958344023000113
49. Pan, M., Liu, P., Zhang, J., Cao, R., Ariyawansa, V., Li, Y., et al. (2026). LLM-based embodied conversational agent for reducing foreign language speaking anxiety in social VR. Proceedings of the 2026 CHI Conference on Human Factors in Computing Systems, 1-24. https://doi.org/10.1145/3772318.3791068
50. Park, M., Lee, S., Ma, J., & Yoon, D. (2026). AI Twin: Enhancing ESL speaking practice through AI self-clones of a better me. arXiv:2601.11103 (CHI 2026). https://arxiv.org/abs/2601.11103
51. Pellegrino, F., Coupé, C., & Marsico, E. (2011). A cross-language perspective on speech information rate. Language, 87(3), 539-558. https://doi.org/10.1353/lan.2011.0057
52. Plonsky, L. (2011). The effectiveness of second language strategy instruction: A meta-analysis. Language Learning, 61(4), 993-1038. https://doi.org/10.1111/j.1467-9922.2011.00663.x
53. Radford, A., Kim, J. W., Xu, T., Brockman, G., McLeavey, C., & Sutskever, I. (2022). Robust speech recognition via large-scale weak supervision. arXiv:2212.04356. https://arxiv.org/abs/2212.04356
54. Ruan, C. F., Qin, Y., Parthasarathy, A. R., Zhou, X., Lai, R., Jin, H., et al. (2024). WebLLM: A high-performance in-browser LLM inference engine. arXiv:2412.15803. https://arxiv.org/abs/2412.15803
55. Segalowitz, N. (2010). Cognitive bases of second language fluency. Routledge. https://doi.org/10.4324/9780203851357
56. Segalowitz, N., & Freed, B. F. (2004). Context, contact, and cognition in oral fluency acquisition: Learning Spanish in at home and study abroad contexts. Studies in Second Language Acquisition, 26(2), 173-199. https://doi.org/10.1017/S0272263104262027
57. Shintani, N., Li, S., & Ellis, R. (2013). Comprehension-based versus production-based grammar instruction: A meta-analysis of comparative studies. Language Learning, 63(2), 296-329. https://doi.org/10.1111/lang.12001
58. Suzuki, S., & Kormos, J. (2020). Linguistic dimensions of comprehensibility and perceived fluency: An investigation of complexity, accuracy, and fluency in second language argumentative speech. Studies in Second Language Acquisition, 42(1), 143-167. https://doi.org/10.1017/S0272263119000421
59. Suzuki, S., Kormos, J., & Uchihara, T. (2021). The relationship between utterance and perceived fluency: A meta-analysis of correlational studies. The Modern Language Journal, 105(2), 435-463. https://doi.org/10.1111/modl.12706
60. Suzuki, Y., & Hanzawa, K. (2022). Massed task repetition is a double-edged sword for fluency development: An EFL classroom study. Studies in Second Language Acquisition, 44(2), 536-561. https://doi.org/10.1017/S0272263121000358
61. Tahmasbi, A., Esrafilian, M., Wright, J., Jeong, S., & Bera, A. (2025). Game-master LLMs for task-based role-play: Supporting the acquisition of idiomatic language in L2 learning. arXiv:2511.15504 (preprint). https://arxiv.org/abs/2511.15504
62. Tai, T.-Y., & Chen, H. H.-J. (2023). The impact of Google Assistant on adolescent EFL learners' willingness to communicate. Interactive Learning Environments, 31(3), 1485-1502. https://doi.org/10.1080/10494820.2020.1841801
63. Tavakoli, P., Nakatsuhara, F., & Hunter, A.-M. (2020). Aspects of fluency across assessed levels of speaking proficiency. The Modern Language Journal, 104(1), 169-191. https://doi.org/10.1111/modl.12620
64. Tavakoli, P., & Uchihara, T. (2020). To what extent are multiword sequences associated with oral fluency? Language Learning, 70(2), 506-547. https://doi.org/10.1111/lang.12384
65. Teimouri, Y., Goetze, J., & Plonsky, L. (2019). Second language anxiety and achievement: A meta-analysis. Studies in Second Language Acquisition, 41(2), 363-387. https://doi.org/10.1017/S0272263118000311
66. Thai, C., & Boers, F. (2016). Repeating a monologue under increasing time pressure: Effects on fluency, complexity, and accuracy. TESOL Quarterly, 50(2), 369-393. https://doi.org/10.1002/tesq.232
67. Tran, M. N., & Saito, K. (2021). Effects of the 4/3/2 activity revisited: Extending Boers (2014) and Thai & Boers (2016). Language Teaching Research (accepted manuscript). https://discovery.ucl.ac.uk/10128571/1/LTR2021.pdf
68. Wang, R., & Li, J. (2026). AI-assisted speaking practice and human-directed communicative readiness: Survey and scenario evidence on anxiety, self-efficacy, and evaluation pressure. Behavioral Sciences, 16(10), 1770. https://doi.org/10.3390/bs16101770
69. Wood, D. (2009). Effects of focused instruction of formulaic sequences on fluent expression in second language narratives: A case study. Canadian Journal of Applied Linguistics, 12(1). https://journals.lib.unb.ca/index.php/CJAL/article/download/19898/21737
70. Young, D. J. (1991). Creating a low-anxiety classroom environment: What does language anxiety research suggest? The Modern Language Journal, 75(4), 426-437. https://doi.org/10.1111/j.1540-4781.1991.tb05378.x
71. Ziegler, N. (2016). Synchronous computer-mediated communication and interaction: A meta-analysis. Studies in Second Language Acquisition, 38(3), 553-586. https://doi.org/10.1017/S027226311500025X
