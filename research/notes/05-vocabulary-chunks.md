# Vocabulary and chunks

## Summary

- Listening is adequate at about 95% known tokens. Reading without help needs about 98%. Comprehension rises roughly linearly with coverage, so treat coverage as a dial rather than a gate.
- In English, about 3,000 word families plus proper nouns cover 95% of spoken text. In Spanish, the 3,000 most frequent words reportedly cover about 94% of oral text. The core target is therefore the top 3,000 lemmas plus several hundred chunks.
- Deliberate word-focused study (flashcards, word lists) yields far more per word (about 60% immediate, 39% delayed meaning recall) than incidental exposure (9 to 18%). Incidental input is still needed for depth and recycling, so the app needs both.
- There is no magic number of encounters. About 10 encounters in context for words and about 15 for collocations give sizeable gains. Five to seven retrievals beat one to three.
- Use pictures together with English glosses, never pictures alone. Use keyword mnemonics only for leeches. Use self-reference sentences only after the word form is established.
- Do not introduce co-hyponyms (colours, body parts) or confusable pairs together. Group new words by scene instead.
- Teach English-Spanish cognate patterns with audio, and flag false friends. Teach chunks and collocations explicitly, with heavy recycling.
- Everything here runs locally: frequency lists, coverage checks and personal sentences are computed at build time or in the browser, with no hosted API.

## Findings

### Lexical coverage thresholds

- Nation used fourteen 1,000-family lists built from the British National Corpus. If 98% coverage is needed for unassisted comprehension, he estimates 8,000 to 9,000 word families for written text and 6,000 to 7,000 for spoken text. **Grade: strong** (corpus profiling, widely replicated in method) (Nation 2006).
- Laufer and Ravenhorst-Kalovski propose two reading thresholds. The optimal one is about 8,000 families, giving 98% coverage including proper nouns. The minimal one is 4,000 to 5,000 families, giving 95%. **Grade: moderate** (one study, test-based size estimates) (Laufer and Ravenhorst-Kalovski 2010).
- Schmitt, Jiang and Grabe tested 661 readers from 8 countries. They found a relatively linear relationship between percentage of words known and comprehension, with no threshold where comprehension jumps. They judged 98% the more reasonable target for academic reading. **Grade: moderate** (one large study) (Schmitt et al. 2011).
- For listening, van Zeeland and Schmitt inserted pseudowords into four informal spoken narratives (36 native and 40 non-native listeners). Most listeners coped at 90% coverage, but non-native results varied widely. At 95%, non-native comprehension was relatively good and much more consistent. They estimate 2,000 to 3,000 word families for 95%. **Grade: moderate** (one study with best-case conditions: short narratives, repeated listening, as the replication notes) (van Zeeland and Schmitt 2013; Schmitt et al. 2017) (verifier: partly; the replication calls the two-minute passages relatively long in experimental terms, and the best-case caveat rests on the easy narrative genre and two listenings).

Takeaway: listening tolerates more unknown words than reading, and spoken text needs fewer word families than written text for the same coverage (Nation 2006). Coverage targets in this app differ by mode. See [[03-listening-pronunciation#Design rules|listening rules]] for the strategy side.

### How many words conversation needs

- In Nation's spoken corpora (talk-back radio and friendly conversation), about 3,000 word families plus proper nouns gave more than 95% coverage. Reaching 98% needed 6,000 to 7,000. **Grade: strong** (Nation 2006; Schmitt et al. 2017).
- Adolphs and Schmitt analysed the CANCODE corpus and the spoken BNC. They found that 2,000 word families covered less than 95% of everyday spoken discourse, and around 5,000 individual words were needed for about 96%. They concluded that more vocabulary is needed for everyday spoken interaction than the older 2,000-family estimate. **Grade: moderate** (Adolphs and Schmitt 2003).
- TV and film converge on the same number. Across 318 movie scripts (2.84 million words), 3,000 families plus proper nouns and marginal words gave 95.76% coverage, and 6,000 gave 98.15% (Webb and Rodgers 2009a). Across 88 TV programmes, 3,000 families gave 95.45% and 7,000 gave 98.27%, with genre variation from 2,000 to 4,000 families for 95% (Webb and Rodgers 2009b). **Grade: strong** (several corpora agree).
- Schmitt and Schmitt argue on these grounds that "high-frequency vocabulary" should mean the top 3,000 families, not the top 2,000, with mid-frequency vocabulary running from 3,000 to 9,000. **Grade: moderate** (review and argument) (Schmitt and Schmitt 2014).

Takeaway: these figures are receptive. No verified study gives a productive size for B1 speaking. Speaking can work with a smaller productive core plus strategies (see [[04-speaking-fluency#Design rules|speaking rules]]).

### Frequency bands and Spanish frequency sources

- Davies reports that the 3,000 most frequent Spanish words (lemmas) cover about 94% of oral texts and about 88 to 90% of written texts (verifier: corrected, Table 3 gives 94.0% oral, 89.6% fiction and 88.2% non-fiction). Each band after 3,000 adds less than 1% coverage (verifier: not found in Davies 2005; its part-of-speech analysis instead says going from about 4,000 to 6,000 words adds 3 to 4% of a typical conversation). These figures reached this note second-hand, through a textbook-coverage chapter (verifier: the original was read for this check; the 20-million-word corpus is 8.64 million words from Spain and 11.36 million from Latin America, and its spoken part is built largely from educated-speaker interviews, Habla Culta). **Grade: weak** (second-hand, single corpus) (Davies 2005; Sánchez-Gutiérrez and Marcos Miguel 2018).
- Davies' frequency dictionary gives ranked core lemmas with example sentences. The second edition is built from a web corpus of more than 2 billion words from 21 Spanish-speaking countries. **Grade: moderate** (standard reference, but a commercial product) (Davies 2006; Davies and Davies 2018).
- SUBTLEX-ESP counts 41.5 million words of film subtitles. Its frequencies explained 6% more variance in lexical decision times than existing written-corpus frequencies, and 2% more in word naming. Subtitle-based counts predicted word processing better than written-corpus counts. **Grade: moderate** (Cuetos et al. 2011) (verifier: confirmed; the body text says nearly 7% for lexical decision. Of the 41.6 million words, 38.6 million are Spanish subtitles of English-language films and series and 1.2 million come from Spanish-language productions; most files came from Argentine subtitle sites, and the list counts word forms, not lemmas). EsPal bundles Spanish written and subtitle frequencies with other word properties (Duchon et al. 2013).
- A US university study tracked how many of the 3,000 most frequent Spanish words learners recognised over three semesters. Gains slowed as proficiency rose. Use of Spanish outside class predicted higher scores. **Grade: weak** (one study; exact figures not verified here) (Marcos Miguel et al. 2023) (verifier: partly; the design, three semesters with a receptive test of the top 3,000 words and outside-class Spanish use as a factor, is confirmed from abstract fragments; the slowing gains and the direction of the outside-use effect were not seen, because the ScholarSpace page sits behind a browser check).

### Counting units: lemma, flemma, word family

- Brown and colleagues reviewed the evidence on lexical units. They found that the broad "word family", which assumes learners can apply affix knowledge, is not supported for L2 learners. The most appropriate unit may be the lemma or flemma (lemma across parts of speech). **Grade: moderate** (review of several studies, English only) (Brown et al. 2022).

Takeaway: the English coverage figures above are in word families. They cannot be copied directly into Spanish lemma counts. Spanish verb inflection makes this gap larger, because knowing the lemma tener does not mean parsing tuvieran.

### Incidental versus intentional learning

- Across 22 studies (100 effect sizes) of flashcards, word lists, writing and fill-in-the-blank tasks, mean gains were 60.1% (meaning recall) and 58.5% (form recall) on immediate tests. They fell to 39.4% and 25.1% on delayed tests. Gains ranged from 18.4% to 77.0% across activities, and direction of learning moderated results. **Grade: strong** (meta-analysis) (Webb et al. 2020).
- Across 24 studies (2,771 participants) of meaning-focused input, incidental learning produced large effects relative to controls. In absolute terms, though, only 9 to 18% of target words were learned immediately and 6 to 17% at delay. Reading (17%), listening (15%) and reading while listening (13%) were similar, and viewing was lower (7%). **Grade: strong** (meta-analysis) (Webb et al. 2023).
- Incidental learning from spoken input showed a mean g = 1.05 across 32 studies. Interactive tasks beat non-interactive ones, and adults outperformed children. **Grade: strong** (meta-analysis) (de Vos et al. 2018).
- Nation modelled how much reading gives an average of 12 encounters per word. That takes just under 200,000 tokens at the 2nd 1,000 level and about 3 million tokens at the 9th 1,000 level. Incidental input can carry mid-frequency vocabulary only with large volumes. **Grade: moderate** (corpus modelling) (Nation 2014).

Takeaway: intentional study is the efficient way to establish form-meaning links for the high-frequency core. Meaning-focused input adds encounters, depth and collocational knowledge. The two are complements, and neither replaces the other.

### How many encounters it takes

- A meta-analysis of 26 studies (N = 1,918) found a medium correlation (r = .34) between number of encounters and incidental learning. Spacing, visual support, engagement, age and prior vocabulary moderated the effect. **Grade: strong** (Uchihara et al. 2019).
- In a controlled study of 121 learners comparing 1, 3, 7 and 10 encounters in context, each increase produced larger gains in at least one aspect of word knowledge. Ten encounters gave sizeable but not complete knowledge. **Grade: moderate** (Webb 2007).
- Collocations met 1, 5, 10 or 15 times while reading and listening to a graded reader were learned incidentally, with more encounters giving more learning. Fifteen encounters produced sizeable gains. **Grade: moderate** (Webb et al. 2013).
- For deliberate paired-associate study, 98 learners did 1, 3, 5 or 7 retrievals within one session. Five and seven retrievals beat one and three on posttests more than two weeks later. Per minute of study, one retrieval was most efficient. **Grade: moderate** (Nakata 2017).

### Retrieval, direction and first exposure

- Once a Swahili word had been recalled correctly, repeated testing produced a large positive effect on delayed recall. Repeated studying had no effect. Learners' predictions of their own performance were uncorrelated with actual results. **Grade: strong** (classic, widely replicated) (Karpicke and Roediger 2008). Retrieval practice also beat imitation for foreign vocabulary (Kang et al. 2013). See [[01-memory-science#Design rules|memory rules]].
- Studying one large stack of flashcards (spaced) beat four small stacks (massed) for 90% of participants. Yet after the first session, 72% believed massing had worked better. **Grade: strong** (Kornell 2009).
- Receptive testing gave better recall than productive testing. Concrete words and cognates were easier to learn and less often forgotten. **Grade: moderate** (de Groot and Keijzer 2000).
- Learners of Spanish who wrote new words in sentences learned word forms worse than learners who saw word-picture pairs repeatedly, in two experiments. Sentence writing at the first encounter can inhibit form learning. **Grade: moderate** (two experiments, L2 Spanish) (Barcroft 2004) (verifier: partly; in Experiment 2 both groups saw each word once for 24 seconds, so the repeated-viewing contrast applies to Experiment 1 only).
- A review of laboratory studies found that massed repetition alone is ineffective. It becomes effective when paired with spaced retrieval or with semantic elaboration that requires learner-generated responses. **Grade: moderate** (narrative review) (Rice and Tokowicz 2020).

### Pictures, translations and dual coding

- Dual coding theory holds that words with both verbal and imagery codes are remembered better. This predicts advantages for concrete, picturable words. **Grade: moderate** (theory with broad support in L1 memory) (Clark and Paivio 1991).
- With 56 adult Dutch learners of 80 Italian words, learning with a Dutch translation beat learning with a picture. Performance was better when study and test cues matched. Cognates and high-frequency words were easier. **Grade: moderate** (Lotto and de Groot 1998).
- In Carpenter and Olson's experiments with Swahili words, learners believed pictures would help more than English translations. Pictures did not help by default. They helped only once overconfidence was removed from the procedure. **Grade: moderate** (single lab; abstract not accessed, details from title and secondary descriptions) (Carpenter and Olson 2012; Liu et al. 2021) (verifier: abstract now read; it confirms no picture advantage in Experiments 1 to 3, more overconfidence for pictures, and a picture advantage once overconfidence was removed by retrieval practice in Experiment 2 or a warning in Experiment 3).
- In 30 learners, picture referents made recognition and early retrieval faster than L1-word referents, with no accuracy advantage. **Grade: weak** (small study, ceiling effects) (Liu et al. 2021) (verifier: the abstract reports no accuracy difference but does not mention ceiling effects).
- A meta-analysis of multimedia conditions concluded in favour of combining L1 words with pictures in L2 vocabulary instruction. **Grade: moderate** (meta-analysis; pooled effect sizes not verified here) (Zhang et al. 2025) (verifier: pooled effects now read: across 2,056 participants, L1 plus pictures beat L1 alone (g = 0.334) and pictures alone (g = 0.350) on immediate tests, beat pictures alone only marginally at delay (g = 0.271, p = .067), and L1 alone and pictures alone did not differ).

Takeaway: for adults, an English gloss is the reliable meaning cue. A good picture adds to it for concrete items. A picture alone is a weaker cue that learners overrate (verifier: partly; Zhang et al. 2025 found no significant difference between L1-only and picture-only learning, so "weaker" rests on Lotto and de Groot 1998 alone, while the overrating is confirmed by Carpenter and Olson 2012).

### Fluent Forever claims checked

- Wyner's method recommends avoiding English on flashcards and learning words through images and personal connections. His blog cites no studies and argues from Hebb's rule and experience. **Grade: weak** (vendor claim) (Wyner 2017) (verifier: corrected, the post is dated 28 June 2017).
- "Pictures beat translations, so drop English": **Grade: myth** for adult learners as a general rule. Translation-only beat picture-only (Lotto and de Groot 1998) (verifier: one study; the 2025 meta-analysis found no significant difference between the two). Picture benefits appear only when overconfidence is controlled (Carpenter and Olson 2012). The best-supported option combines both (Zhang et al. 2025).
- "Personal connections improve memory": **Grade: moderate** (see the next sections). The self-reference effect is real and has now been shown for L2 vocabulary (Pruss et al. 2025).
- "Spaced repetition flashcards work": **Grade: strong**, but this is not specific to the method (Kornell 2009; Webb et al. 2020).

### Keyword mnemonic

- The keyword method links the L2 word to an English word that sounds similar (the keyword), then to the meaning through an interactive image. It improved recall of Russian vocabulary in its classic test. **Grade: moderate** (Atkinson and Raugh 1975).
- In three experiments, keyword learning gave better immediate recall. After 2 days the pattern reversed, with semantic-context learning retained better, for both obscure English words and L2 vocabulary. **Grade: moderate** (Wang and Thomas 1995).
- A major review rated the keyword mnemonic as low utility. Benefits are limited to some materials and short retention intervals, and the method is hard to apply to many words. **Grade: moderate** (narrative review) (Dunlosky et al. 2013) (verifier: downgraded from strong, the source is a narrative monograph review of 10 techniques, not a systematic review).
- Adding the keyword to retrieval practice beat keyword alone at one week, with mixed results against retrieval alone. **Grade: moderate** (Miyatsu and McDaniel 2019) (verifier: partly; the abstract shows the combination beat keyword alone at 1 week in Experiments 2 and 3 but not at 48 hours in Experiment 1, and two rounds of retrieval alone gave no testing effect over restudy; a direct comparison of the combination with retrieval alone is not in the abstract).

Takeaway: keywords are a repair tool for stubborn items, used inside a retrieval schedule. They are not a default encoding method.

### Self-reference and personal connection

- A meta-analysis of 129 studies found that encoding in relation to oneself improves recall, but the effect is inconsistent across studies. It is smaller when compared with other-reference than with plain semantic encoding. **Grade: strong** (meta-analysis, general memory) (Symons and Johnson 1997) (verifier: partly; the abstract confirms the effect and the smaller advantage over other-reference, but "129 studies" comes only from secondary sources and the abstract does not call the effect inconsistent).
- In L2 vocabulary, 42 learners recalled 30.3% of rare English words after self-reference sentences, against 14.3% after saying the translation (d = 0.71). At one week the figures were 17.0% against 10.2% (d = 0.52). Against semantic processing (40 learners), the self-reference advantage was smaller but significant overall (ηp² = .11). **Grade: moderate** (one paper, two experiments) (Pruss et al. 2025) (verifier: all figures confirmed from the full text; note that learners said the sentence aloud at the single first exposure and the test was L2-to-L1 meaning recall, so this study does not show that sentences should wait for earlier recalls).

Takeaway: timing matters. Sentence writing at first exposure hurt form learning (Barcroft 2004), and task involvement helps retention once the form is known (Hulstijn and Laufer 2001). Personal sentences belong after the first successful recalls (verifier: partly; in Hulstijn and Laufer 2001 the composition task came at first contact with the glossed target words, not after the form was known, so the timing is an inference, as the Conflicts section says).

### Semantic clustering and interference

- Learners needed more trials to learn sets of semantically related words than unrelated sets (Tinkham 1993). A replication found the same negative effect (Waring 1997). Thematic clusters (frog, green, hop, pond) were easier than semantic ones (eye, nose, ear, mouth) (Tinkham 1997). **Grade: moderate** (several small studies, trials-to-criterion only).
- Nakata and Suzuki controlled lexical confounds with 133 learners and 48 word pairs. Related and unrelated items did not differ on posttest scores (about 22% each at delay). Related items did produce more interference errors, and spacing helped unrelated items more. In their review of 13 studies, effects on final scores were mixed while interference errors were consistent. **Grade: moderate** (Nakata and Suzuki 2019) (verifier: partly; the delayed scores are confirmed (21.95% related, 22.54% unrelated), and the review found mixed final-score effects (6 negative, 2 negative under limited conditions, 1 null, 4 positive), but it does not report consistent interference errors; that finding comes from this study alone).

Takeaway: the robust harm is confusion between neighbours. Introduce co-hyponyms and confusable pairs apart, and use scenes rather than category lists to group words.

### Cognates and false friends

- Cognates and concrete words are learned more easily and forgotten less than non-cognates and abstract words (de Groot and Keijzer 2000; Lotto and de Groot 1998). **Grade: moderate** (two studies from one research group) (verifier: downgraded from strong, both cited studies share de Groot as author, so they are not independent labs; Rogers et al. 2015 adds partial independent support for form recall).
- Cognate forms were recalled more often, but learners found cognates harder to use in a cloze task shortly after learning. **Grade: moderate** (Rogers et al. 2015).
- Spanish-English cognates make up 34% of the General Service List (high-frequency English words) and nearly 75% of Academic Word List headwords. 87% of the 1,198 cognates fit one of 20 spelling patterns. Cognates are more transparent in spelling than in sound. The authors cite earlier work showing that over 90% of Latin-based cognates are full cognates, with false cognates such as rope/ropa a minority. **Grade: moderate** (corpus analysis) (Lubliner and Hiebert 2011).

Takeaway: cognates give English speakers a large head start in reading, but less in everyday conversation (34% of high-frequency words versus 75% of academic words). The spoken form often hides the cognate, so cognates need listening practice.

### Formulaic sequences and the lexical approach

- Much everyday language is formulaic: predictable in form and stored as fixed or semi-fixed chunks. Wray proposes parallel analytic and holistic processing. **Grade: moderate** (theoretical synthesis) (Wray 2002). Erman and Warren's corpus count of prefabricated sequences is widely cited as about half of text (Erman and Warren 2000; exact figure under "Not verified") (verifier: the abstract confirms "around half of the texts").
- Native and non-native readers read formulaic sequences faster than matched non-formulaic phrases (Conklin and Schmitt 2008). A later review found the native advantage strong but the non-native evidence mixed. Less proficient learners often process sequences word by word, and opaque idioms are especially hard. **Grade: moderate** (Conklin and Schmitt 2012).
- Learners are slow to close the formulaicity gap with native speakers. Treatments fall into three groups: drawing attention to sequences in input, prompting look-ups and corpus use, and helping learners commit sequences to memory. **Grade: moderate** (review) (Boers and Lindstromberg 2012).
- Over 22 teaching hours, 17 students taught to notice formulaic sequences were rated more proficient in interviews by blind judges than 15 controls. Counts of formulaic sequences in their interviews correlated with the proficiency ratings. **Grade: weak** (N = 32) (Boers et al. 2006).

Takeaway: Martinez and Schmitt built a frequency-ranked list of English phrasal expressions for teaching. No verified Spanish equivalent was found, so the app must build its own chunk list (Martinez and Schmitt 2012).

### Collocations

- Adult L2 learners do retain information about which words occur together in their input. Collocation shortfalls reflect too little input, not a non-native learning style. **Grade: moderate** (Durrant and Schmitt 2010).
- Learner writing at three proficiency levels had far fewer verb-noun collocations than native writing. Numbers rose only at advanced level, and interlingual (L1-transfer) errors persisted. **Grade: moderate** (corpus study) (Laufer and Waldman 2011).
- About 15 encounters in meaning-focused input give sizeable collocation learning (Webb et al. 2013). **Grade: moderate**.

### Involvement load hypothesis

- The involvement load hypothesis says retention of new words depends on task-induced involvement: need (a motivational component), search and evaluation (cognitive components) (Laufer and Hulstijn 2001). Composition writing gave the best retention, then reading plus fill-in, then reading alone (Hulstijn and Laufer 2001). **Grade: moderate**.
- A meta-analysis of 42 studies (N = 4,628) found that involvement load significantly predicted learning. It explained 15.0% of variance in immediate effects and only 5.1% at delay. Evaluation contributed most, then need, and search contributed nothing. Involvement mattered more than time on task, and frequency of encounters also moderated learning. **Grade: strong** (meta-analysis) (Yanagisawa and Webb 2021).

Takeaway: build evaluation tasks (choose which word or collocate fits this context) and do not make learners hunt in dictionaries. Search added nothing in the meta-analysis, so instant glosses lose nothing that a look-up task would have added.

## Design rules

1. **VOC-01** (moderate) (verifier: downgraded from strong, the 3,000 cut-off comes from English word-family coverage and argument, which this note says cannot be copied to Spanish lemmas, and the 85% share is a design choice): Tag every lexical item with `freq_rank` (lemma rank in the app's spoken-weighted list); in A1 and A2 units at least 85% of newly introduced single words must have rank 3000 or better, and every item ranked worse than 3000 must carry a `reason` tag (`survival`, `personal`, `cognate` or `topic`). Basis: Schmitt and Schmitt 2014; Nation 2006.
2. **VOC-02** (moderate): Set the B1 exit inventory at no fewer than 2,500 of the top 3,000 lemmas taught for receptive use plus no fewer than 300 tagged chunks; the curriculum validator fails a build below either count. Basis: van Zeeland and Schmitt 2013; Davies 2005.
3. **VOC-03** (moderate): Count vocabulary in lemmas, never word families; an inflected form counts as known only when its lemma is known and its inflection type has been taught (tuve counts only after the preterite of tener is introduced). Basis: Brown et al. 2022.
4. **VOC-04** (moderate): Compute token coverage of every meaning-focused text against the stage's known-lemma set (proper nouns and pattern-transparent cognates count as known); require at least 95% for listening items and at least 98% for unassisted reading or incidental-learning texts, and gloss every token outside the set. Basis: van Zeeland and Schmitt 2013; Schmitt et al. 2011; Laufer and Ravenhorst-Kalovski 2010.
5. **VOC-05** (moderate): After introduction, make each taught word recur at least 10 times and each taught chunk or collocation at least 15 times in meaning-focused app content (stories, dialogues, audio), spread over at least 4 separate units, with no more than half of those encounters in one unit. Basis: Webb 2007; Webb et al. 2013; Uchihara et al. 2019.
6. **VOC-06** (moderate): Give each new item at least 3 recall-format retrievals (typed or spoken answer, not multiple choice) in its introduction session and at least 5 retrievals in total within its first 7 days. Basis: Nakata 2017; Karpicke and Roediger 2008.
7. **VOC-07** (moderate): Practise meaning recall (Spanish to English) first and add form recall (English to Spanish) after 2 correct meaning recalls; every item in the productive core (top 1,000 lemmas plus chunks tagged `speak`) must reach form-recall practice. Basis: de Groot and Keijzer 2000; Webb et al. 2020.
8. **VOC-08** (moderate): At first exposure show the written form, play the audio at least twice and give an English gloss; ask for no sentence writing or free production until the item has 2 correct recalls. Basis: Barcroft 2004.
9. **VOC-09** (moderate): Give every picturable new item (concrete noun or action verb) both an English gloss and an image; never use an image as the only meaning cue, and attach no image to abstract or function words. Basis: Lotto and de Groot 1998; Carpenter and Olson 2012; Zhang et al. 2025.
10. **VOC-10** (weak): Accept a vocabulary image only if 2 of 2 independent reviewers name the intended concept from the image alone; otherwise replace or drop it. Basis: Clark and Paivio 1991.
11. **VOC-11** (moderate): Introduce no more than 2 members of one tight semantic set (colours, days, months, numbers, body parts, kinship terms) per session, and never introduce both members of a tagged confusable pair (derecha/izquierda, traer/llevar, cansado/casado) in the same session; the second waits until the first has 2 correct spaced recalls. Basis: Tinkham 1997; Waring 1997; Nakata and Suzuki 2019.
12. **VOC-12** (weak) (verifier: downgraded from moderate, the thematic-grouping part rests on one small study measured by trials to criterion): Declare a scene for every lesson (for example en el mercado) and group its new words by that scene rather than by category label; the validator fails a lesson whose new items share only a category tag. Basis: Tinkham 1997.
13. **VOC-13** (moderate): Log each learner confusion (item B given when item A was asked); once a pair is confused twice, schedule the two items in different sessions and add one contrast exercise for the pair. Basis: Nakata and Suzuki 2019.
14. **VOC-14** (moderate) (verifier: downgraded from strong, no cited study tested explicit cognate-pattern teaching; Lubliner and Hiebert 2011 is a corpus analysis aimed at Spanish-speaking learners of English, and de Groot and Keijzer 2000 is about learning cognates, not patterns): Tag each item `cognate` as `transparent`, `partial`, `none` or `false_friend`; teach at least 8 English-Spanish cognate patterns explicitly by the end of A1, each with at least 5 audio examples, including a listening-only recognition task. Basis: Lubliner and Hiebert 2011; de Groot and Keijzer 2000.
15. **VOC-15** (moderate): Never mark a transparent cognate as known on first sight; schedule it for at least 2 form-recall or in-context use retrievals like any other item. Basis: Rogers et al. 2015.
16. **VOC-16** (weak): Show every `false_friend` item first on a contrast card listing the Spanish word, its meaning, the English look-alike and the Spanish word for the look-alike's meaning; the validator fails any gloss that equals the English look-alike. Basis: Lubliner and Hiebert 2011.
17. **VOC-17** (moderate): Offer keyword mnemonics only as an opt-in aid for leeches (items failed in at least 3 retrievals) and keep those items in the normal retrieval schedule afterwards; keyword images are never the default encoding. Basis: Wang and Thomas 1995; Dunlosky et al. 2013; Miyatsu and McDaniel 2019.
18. **VOC-18** (moderate): For at least 1 in 5 new content words, after 2 correct recalls, prompt one self-referential sentence from a frame about the learner's own life (Los domingos yo ___); store the answers only on the device. Basis: Pruss et al. 2025; Symons and Johnson 1997. (verifier: the 2-recall delay is an inference from Barcroft 2004; Pruss et al. 2025 prompted sentences at first exposure.)
19. **VOC-19** (moderate): Make at least 25% of new lexical items in A1 and A2 multiword chunks that are taught and reviewed as wholes, each tagged with a communicative function and a selection source (corpus frequency or situational need). Basis: Boers and Lindstromberg 2012; Boers et al. 2006; Wray 2002.
20. **VOC-20** (weak): Store and review every Spanish noun with its article (el problema, la mano); the validator fails any noun entry without one. Basis: Wray 2002.
21. **VOC-21** (moderate): Store at least 2 frequent collocations for every noun and verb in the top 1,000 lemmas and present the word inside one of them; content must contain no English-calque collocation (estar hambre, hacer una decisión) outside an exercise marked as error correction. Basis: Laufer and Waldman 2011; Durrant and Schmitt 2010; Webb et al. 2013.
22. **VOC-22** (moderate): Within 3 sessions of introduction, give each new item at least 1 evaluation task (choose among 2 or more candidate words, senses or collocates for a context); use no dictionary-search tasks as a learning device and show glosses on tap. Basis: Yanagisawa and Webb 2021; Laufer and Hulstijn 2001.
23. **VOC-23** (moderate) (verifier: downgraded from strong, the meta-analyses support not relying on incidental exposure alone, but the 400-token and 98% thresholds do not come from them): Include in every unit at least 1 meaning-focused story or dialogue of at least 400 tokens, with audio and text and at least 98% coverage, and never rely on incidental exposure alone for any target item. Basis: Webb et al. 2023; de Vos et al. 2018; Webb et al. 2020.
24. **VOC-24** (moderate): Rank frequency from spoken or subtitle Spanish data checked for Latin American usage; tag Spain-only items (vosotros forms, ordenador, coger meaning to take, vale meaning OK) `variant: es-ES` and use them only in recognition items. Basis: Cuetos et al. 2011; Davies 2006. (verifier: SUBTLEX-ESP is mostly translated English-language subtitles and counts word forms, so it needs lemmatising and the Latin American check before use.)
25. **VOC-25** (moderate): Show each learner predicted versus actual recall at least once a week, and offer no setting that masses reviews or replaces English glosses with pictures only. Basis: Carpenter and Olson 2012; Kornell 2009; Karpicke and Roediger 2008.

## Spanish-specific notes

**Lemmas and inflection.** One Spanish verb lemma has dozens of inflected forms. The coverage validator therefore needs a morphological analyser that maps forms to lemma plus tense and person. It runs at build time on the developer machine, never as a hosted API. A form is "known" only when its inflection type has been taught (VOC-03). This ties vocabulary counts to the grammar sequence in [[06-grammar-acquisition#Design rules|grammar rules]] and [[07-spanish-syllabus#Design rules|syllabus rules]].

**Frequency source and licensing.** Davies' dictionary is the standard learner list, but it is a commercial product. SUBTLEX-ESP and EsPal are research resources whose redistribution terms were not checked (see "Not verified"). The safest path is to compute the app's own lemma frequencies locally from openly licensed spoken-style text. Then compare them against published lists only for sanity checks, without shipping those lists. See [[14-content-licensing-qa#Design rules|licensing rules]].

**Latin American adjustments.** Frequency lists mix varieties, so each high-frequency item needs a variant check. Examples for the target variety: carro (Mexico; coche in Spain), computadora (ordenador), celular (móvil), jugo (zumo), departamento (piso), boleto (billete), lentes (gafas), manejar (conducir), platicar (Mexico; charlar elsewhere), extrañar a alguien (echar de menos is more Peninsular). In Mexico, coger is vulgar, so teach tomar or agarrar for "take". Ahorita, ¿Qué onda? and ¡Qué padre! are Mexican colloquial items. Tag them `region: MX` and teach them for recognition first.

**Chunks for conversation (A1 to A2).** Each chunk carries a function tag:
- Repair: ¿Me puede repetir, por favor?; Más despacio, por favor; No entendí; ¿Cómo se dice ___ en español?; ¿Qué quiere decir ___?
- Requests: Quisiera un café, por favor; ¿Me trae la cuenta, por favor?; ¿Cuánto cuesta?
- Plans and obligation: Voy a ___; Tengo que ___; Me gustaría ___; Acabo de ___
- Reactions: A mí también; A mí tampoco; Me da igual; Depende; ¡Qué bien!; Ni modo (MX)
- Politeness: Con permiso; Disculpe; Perdón; Mucho gusto
- Discourse markers for listening: bueno; pues; o sea; la verdad; este (a hesitation filler common in Mexico and much of Latin America) (verifier: corrected, it is not only Mexican)

**Collocations with calque risk.** These are where English-speaking learners go wrong:
- tener hambre / sed / frío / miedo / prisa / razón (not estar hambre)
- tener 30 años (not ser 30 años)
- tomar una decisión (not hacer una decisión)
- hacer una pregunta (not preguntar una pregunta)
- poner atención or prestar atención
- tomar or sacar una foto
- dar un paseo, dar una vuelta, cumplir años, pedir perdón

**Cognate patterns to teach.** These are high-yield patterns (Lubliner and Hiebert 2011 list 20):
- -tion to -ción: la información, la conversación
- -ty to -dad: la ciudad, la universidad
- -ly to -mente: exactamente, normalmente
- -ous to -oso: famoso, delicioso, nervioso
- -ble stays -ble: posible, terrible
- -ist to -ista: el or la turista
- -ic to -ico: público, práctico
- initial s plus consonant to es-: estudiante, especial
- verb infinitives: usar, visitar, practicar, preparar

Pronunciation hides many cognates. Examples are the silent h (hotel, hospital, historia), the diphthong, soft d sounds and final stress in ciudad (verifier: corrected, seseo gives ci- the English s sound, so it does not hide the cognate), and stress shifts (animal, doctor, chocolate, natural and familia are stressed on a different syllable than in English). That is why VOC-14 requires audio and listening-only recognition.

**False friends.** These are confirmed meanings for Latin American use:

| Spanish | Means | English look-alike | Spanish for the look-alike |
|---|---|---|---|
| embarazada | pregnant | embarrassed | avergonzado/a; apenado/a (Mexico) |
| éxito | success | exit | salida |
| actual, actualmente | current, currently | actually | en realidad |
| realizar | carry out | realize | darse cuenta |
| librería | bookstore | library | biblioteca |
| carpeta | folder | carpet | alfombra |
| sensible | sensitive | sensible | sensato |
| molestar | bother | molest | abusar de |
| asistir | attend | assist | ayudar |
| colegio | school | college | universidad |
| ropa | clothes | rope | cuerda |
| largo | long | large | grande |
| lectura | reading | lecture | conferencia, clase |
| pariente | relative | parent | padre, madre |
| suceso | event | success | éxito |
| decepción | disappointment | deception | engaño |
| fábrica | factory | fabric | tela |

**Semantic sets that textbooks cluster.** Units such as los colores, los días de la semana, la familia (el tío, el primo, el sobrino) and las partes del cuerpo (la mano, el brazo, la pierna) are the clustering pattern that VOC-11 limits. Teach these sets across scenes instead. For example, la mano and la pierna can come in a doctor scene on different days, and rojo can come in a shopping scene.

**Gender as part of the word.** Nouns whose gender does not follow the -o/-a pattern (el problema, el día, el mapa, la mano, la foto) are the reason for VOC-20. If the article is learned as part of the chunk, the learner never has to retrieve gender separately.

**Vosotros and voseo.** Forms such as vosotros tenéis and vos tenés appear only in recognition items tagged as variants, per project rules.

## Ambitious ideas

- **Live personal coverage meter.** Every story and audio clip shows "you know 96% of the words here", computed in the browser from the learner's own review state. Clips unlock when coverage passes 95% for listening or 98% for reading. Evidence: coverage predicts comprehension roughly linearly, with 95% adequate for listening (van Zeeland and Schmitt 2013; Schmitt et al. 2011). Unlike word-count streaks, this turns progress into "what I can now understand".
- **Due-word weaving.** At build time, author several variants of each story scene. At run time, the app picks the variant that contains the most words due for review, so spaced retrieval and meaning-focused encounters happen together. Evidence: encounters and spacing drive learning (Uchihara et al. 2019; Webb 2007), and incidental input alone is too slow (Webb et al. 2023). Variants can be drafted with an open-weight model on the developer machine, but each must pass the coverage validator and human Spanish review. See [[11-story-games-edutainment#Ambitious ideas|story ideas]].
- **Mi vida notebook.** The learner fills sentence frames about their own life (Mi hermana vive en ___, Los sábados me gusta ___), stored only on the device. Later reviews reuse these facts as prompts ("Tú dijiste que tu hermana vive en Toronto. ¿Y tú, dónde vives?"). Evidence: self-reference roughly doubled immediate recall over translation repetition (Pruss et al. 2025). The prompts come after form learning, to respect Barcroft 2004.
- **Interference radar.** The app builds a per-learner confusion matrix from wrong answers. Confused pairs are automatically pulled apart in the schedule, and a short contrast game is generated for each pair. Evidence: interference errors are the robust cost of related items (Nakata and Suzuki 2019).
- **Cognate decoder game.** The learner hears (not reads) a Spanish cognate in a sentence and guesses the English word, which trains the sound-level patterns. A counter shows how many words each pattern has "unlocked". Evidence: cognates are easier to learn but less transparent in sound than in spelling (de Groot and Keijzer 2000; Lubliner and Hiebert 2011).
- **Collocation judge.** A fast evaluation game asks which verb goes with una decisión (tomar, hacer or dar), with distractors drawn from typical English calques. Evidence: evaluation is the strongest involvement component (Yanagisawa and Webb 2021), and calque errors persist into advanced levels (Laufer and Waldman 2011).
- **Chunk shadowing with on-device scoring.** The learner shadows high-frequency chunks at natural speed. An in-browser speech recogniser, with model files served from the app's origin, checks whether the whole chunk came out. Evidence: formulaic sequences raise perceived proficiency and are processed faster once known (Boers et al. 2006; Conklin and Schmitt 2012). Feasibility belongs to [[12-browser-speech-audio#Design rules|speech and audio rules]] and [[13-architecture-ai#Design rules|architecture rules]].
- **Gesture mode for action verbs.** For verbs such as abrir, empujar and lavar, an animated figure shows a gesture that the learner performs while hearing the word. Evidence: words encoded with gestures were remembered better and used more in a transfer task (Macedonia and Knösche 2011) (verifier: partly; that study taught abstract words of an artificial language, and the benefit for concrete and action words comes from earlier enactment work it cites). This is optional and needs no camera.
- **Calibration mirror.** Before each review batch, the learner predicts how many items they will get right. A weekly chart shows predicted versus actual results, and the app explains why spacing and retrieval feel worse but work better. Evidence: learners mispredict learning from pictures, massing and restudy (Carpenter and Olson 2012; Kornell 2009; Karpicke and Roediger 2008). This links to [[10-motivation-habits#Design rules|motivation rules]] and [[15-assessment-progress#Design rules|assessment rules]].

## Conflicts and open questions

- **95% or 98%?** Listening evidence supports 95% (van Zeeland and Schmitt 2013), but under best-case conditions (Schmitt et al. 2017). Reading evidence supports 98% for academic text (Schmitt et al. 2011). Since the relation is linear, the 95% gate in VOC-04 is a design choice, not a natural threshold. Open: should unscripted, fast native audio require more than 95%?
- **Word families versus lemmas.** All English size targets use word families, which the newest review rejects for L2 learners (Brown et al. 2022). There is no verified Spanish lemma figure for 95% coverage of conversation. The value of 3,000 for oral coverage (Davies 2005) is second-hand (verifier: now checked in the original; 3,000 lemmas give 94.0% of oral tokens, still short of 95%). Open: compute Spanish lemma coverage on a Latin American spoken corpus at build time.
- **Pictures versus translations.** Lotto and de Groot (1998) found translation better for adults. Carpenter and Olson (2012) found pictures better only without overconfidence. A child study reported the opposite pattern (see "Not verified") (verifier: Tonzar, Lotto and Job 2009, Language Learning 59(3), 623-646, confirmed from the abstract). The 2025 meta-analysis favours combining them. VOC-09 follows the combination.
- **Sentence writing.** Barcroft (2004) found sentence writing harmed early form learning. Hulstijn and Laufer (2001) found composition best for retention, and Pruss et al. (2025) found self-reference sentences helped. These studies differ in timing and time control. The current resolution (production only after 2 recalls) is an inference and should be tested in-app.
- **Keyword method.** The immediate gains are real, but long-term reversal (Wang and Thomas 1995) and low utility ratings (Dunlosky et al. 2013) argue against default use. Results for keyword plus retrieval are mixed (Miyatsu and McDaniel 2019).
- **Semantic clustering.** Final-score harm is inconsistent, while interference errors are consistent (Nakata and Suzuki 2019). This conflicts with topic-based syllabus habits and with CEFR topic lists. Coordinate with [[07-spanish-syllabus#Design rules|syllabus rules]].
- **Cognates in conversation.** Cognates cover a much smaller share of high-frequency words than of academic words (34% versus about 75%, Lubliner and Hiebert 2011). Their value for B1 conversation is therefore smaller than their value for reading. Open: measure the share of transparent cognates in the app's top 3,000 Spanish lemmas.
- **Project rule conflict.** The project CLAUDE.md says optional AI features "use a key the learner supplies". That implies a hosted API, which the user's local-only constraint forbids. This note follows the local-only constraint. The decision should be recorded in research/00-synthesis.md. (verifier: out of date; the project CLAUDE.md now says everything is local, with no hosted API at build or run time, so there is no conflict to record.)
- **Frequency list licensing.** It is open whether any published Spanish frequency list may be redistributed inside the app. See [[14-content-licensing-qa#Conflicts and open questions|licensing questions]].

## Not verified

- The Davies (2005) coverage figures (94% oral and 90% written for the top 3,000 words, under 1% per later band) were seen only as quotations in Sánchez-Gutiérrez and Marcos Miguel (2018). The original PDF could not be text-extracted. (verifier: the original was extracted for this check; 94% oral is confirmed, written is 88.2% non-fiction and 89.6% fiction, and the under-1% per band figure is not in the paper.)
- The number of entries in Davies' frequency dictionary (commonly given as 5,000) was not confirmed from the publisher page. (verifier: still unconfirmed; the publisher page gives no count, and Davies 2005 planned about 6,000 entries.)
- Erman and Warren's (2000) percentage of prefabricated text (cited by others as about 55%, or 52 to 58%) was not confirmed from the original. (verifier: the abstract confirms "around half"; the split figures remain unconfirmed.)
- The Carpenter and Olson (2012) abstract and experiment details were not accessible. The summary relies on the title, Liu et al. (2021) and other secondary descriptions. (verifier: resolved; the abstract was read through OpenAlex and confirms the summary.)
- Pooled effect sizes in Zhang, Sala and Gobet (2025) were not seen. Only the conclusion favouring L1 plus pictures was confirmed. (verifier: resolved; see the Zhang et al. finding for the pooled values.)
- Waring and Takaki (2003): a secondary claim says words met fewer than 8 times were not retained after 3 months. This was not checked against the paper. (verifier: confirmed from the RFL abstract; 15 learners, and the meaning of none of the items met fewer than eight times was remembered after three months.)
- Tonzar, Lotto and Job (2009) reported that picture learning beat word learning for Italian children. This is known only from a search snippet. (verifier: confirmed from the abstract; fourth and eighth graders, Language Learning 59(3), 623-646, https://doi.org/10.1111/j.1467-9922.2009.00519.x, with the effect modulated by cognate status and age.)
- Chiu and Hawkins (2023, Journal on English as a Foreign Language) reported that keyword plus retrieval beat retrieval alone at 4 weeks (N = 42). The bibliographic details and URL could not be confirmed. (verifier: bibliographic details confirmed through DOAJ: 13(2), 452-474, https://doi.org/10.23971/jefl.v13i2.6313; the results and N were not seen.)
- Qahl and Lambert (2025, TESOL Quarterly) reported a self-reference advantage for 144 EFL learners. This is known only from a catalogue record. (verifier: the ERIC record EJ1492042 gives 59(2), S60-S87, 144 Saudi female EFL learners, with self and intimate-other reference beating non-personal processing.)
- Mayer et al. (2015) on gesture and picture enrichment: only the bibliographic record was read, not the abstract or results.
- Marcos Miguel et al. (2023): the exact per-semester word counts were not read.
- No verified figure was found for receptive or productive vocabulary size at CEFR B1 in Spanish.
- Redistribution licences for SUBTLEX-ESP and EsPal were not checked, nor the regional make-up of the SUBTLEX-ESP subtitle corpus. (verifier: the make-up is now known; see the SUBTLEX-ESP finding. Licences are still unchecked.)
- Lewis's original Lexical Approach claims were not checked. Only the Boers et al. (2006) test of it was read.
- The web search budget for this session ran out partway through. Herman and Leeser (2022) and Pellicer-Sánchez and Schmitt (2010) were not reviewed.

## Sources

1. Adolphs, S., & Schmitt, N. (2003). Lexical coverage of spoken discourse. Applied Linguistics, 24(4), 425-438. https://doi.org/10.1093/applin/24.4.425
2. Atkinson, R. C., & Raugh, M. R. (1975). An application of the mnemonic keyword method to the acquisition of a Russian vocabulary. Journal of Experimental Psychology: Human Learning and Memory, 1(2), 126-133. https://doi.org/10.1037/0278-7393.1.2.126
3. Barcroft, J. (2004). Effects of sentence writing in second language lexical acquisition. Second Language Research, 20(4), 303-334. https://doi.org/10.1191/0267658304sr233oa
4. Boers, F., & Lindstromberg, S. (2012). Experimental and intervention studies on formulaic sequences in a second language. Annual Review of Applied Linguistics, 32, 83-110. https://doi.org/10.1017/S0267190512000050
5. Boers, F., Eyckmans, J., Kappel, J., Stengers, H., & Demecheleer, M. (2006). Formulaic sequences and perceived oral proficiency: Putting a Lexical Approach to the test. Language Teaching Research, 10(3), 245-261. https://doi.org/10.1191/1362168806lr195oa
6. Brown, D., Stoeckel, T., McLean, S., & Stewart, J. (2022). The most appropriate lexical unit for L2 vocabulary research and pedagogy: A brief review of the evidence. Applied Linguistics, 43(3), 596-602. https://doi.org/10.1093/applin/amaa061
7. Carpenter, S. K., & Olson, K. M. (2012). Are pictures good for learning new vocabulary in a foreign language? Only if you think they are not. Journal of Experimental Psychology: Learning, Memory, and Cognition, 38(1), 92-101. https://doi.org/10.1037/a0024828
8. Clark, J. M., & Paivio, A. (1991). Dual coding theory and education. Educational Psychology Review, 3(3), 149-210. https://doi.org/10.1007/BF01320076
9. Conklin, K., & Schmitt, N. (2008). Formulaic sequences: Are they processed more quickly than nonformulaic language by native and nonnative speakers? Applied Linguistics, 29(1), 72-89. https://doi.org/10.1093/applin/amm022
10. Conklin, K., & Schmitt, N. (2012). The processing of formulaic language. Annual Review of Applied Linguistics, 32, 45-61. https://doi.org/10.1017/S0267190512000074
11. Cuetos, F., Glez-Nosti, M., Barbón, A., & Brysbaert, M. (2011). SUBTLEX-ESP: Spanish word frequencies based on film subtitles. Psicológica, 32(2), 133-143. https://www.uv.es/revispsi/articulos2.11/1CUETOS.pdf
12. Davies, M. (2005). Vocabulary range and text coverage: Insights from the forthcoming Routledge Frequency Dictionary of Spanish. In D. Eddington (Ed.), Selected Proceedings of the 7th Hispanic Linguistics Symposium. Cascadilla Proceedings Project. https://www.mark-davies.org/articles/davies_26.pdf
13. Davies, M. (2006). A Frequency Dictionary of Spanish: Core Vocabulary for Learners. Routledge. https://doi.org/10.4324/9780203415009
14. Davies, M., & Davies, K. H. (2018). A Frequency Dictionary of Spanish: Core Vocabulary for Learners (2nd ed.). Routledge. https://routledge.com/9781138686540
15. de Groot, A. M. B., & Keijzer, R. (2000). What is hard to learn is easy to forget: The roles of word concreteness, cognate status, and word frequency in foreign-language vocabulary learning and forgetting. Language Learning, 50(1), 1-56. https://doi.org/10.1111/0023-8333.00110
16. de Vos, J. F., Schriefers, H., Nivard, M. G., & Lemhöfer, K. (2018). A meta-analysis and meta-regression of incidental second language word learning from spoken input. Language Learning, 68(4), 906-941. https://doi.org/10.1111/lang.12296
17. Duchon, A., Perea, M., Sebastián-Gallés, N., Martí, A., & Carreiras, M. (2013). EsPal: One-stop shopping for Spanish word properties. Behavior Research Methods, 45(4), 1246-1258. https://doi.org/10.3758/s13428-013-0326-1
18. Dunlosky, J., Rawson, K. A., Marsh, E. J., Nathan, M. J., & Willingham, D. T. (2013). Improving students' learning with effective learning techniques. Psychological Science in the Public Interest, 14(1), 4-58. https://doi.org/10.1177/1529100612453266
19. Durrant, P., & Schmitt, N. (2010). Adult learners' retention of collocations from exposure. Second Language Research, 26(2), 163-188. https://doi.org/10.1177/0267658309349431
20. Erman, B., & Warren, B. (2000). The idiom principle and the open choice principle. Text, 20(1), 29-62. https://doi.org/10.1515/text.1.2000.20.1.29
21. Hulstijn, J. H., & Laufer, B. (2001). Some empirical evidence for the involvement load hypothesis in vocabulary acquisition. Language Learning, 51(3), 539-558. https://doi.org/10.1111/0023-8333.00164
22. Kang, S. H. K., Gollan, T. H., & Pashler, H. (2013). Don't just repeat after me: Retrieval practice is better than imitation for foreign vocabulary learning. Psychonomic Bulletin & Review, 20(6), 1259-1265. https://doi.org/10.3758/s13423-013-0450-z
23. Karpicke, J. D., & Roediger, H. L. (2008). The critical importance of retrieval for learning. Science, 319(5865), 966-968. https://doi.org/10.1126/science.1152408
24. Kornell, N. (2009). Optimising learning using flashcards: Spacing is more effective than cramming. Applied Cognitive Psychology, 23(9), 1297-1317. https://doi.org/10.1002/acp.1537
25. Laufer, B., & Hulstijn, J. (2001). Incidental vocabulary acquisition in a second language: The construct of task-induced involvement. Applied Linguistics, 22(1), 1-26. https://doi.org/10.1093/applin/22.1.1
26. Laufer, B., & Ravenhorst-Kalovski, G. C. (2010). Lexical threshold revisited: Lexical text coverage, learners' vocabulary size and reading comprehension. Reading in a Foreign Language, 22(1), 15-30. https://nflrc.hawaii.edu/rfl/item/206
27. Laufer, B., & Waldman, T. (2011). Verb-noun collocations in second language writing: A corpus analysis of learners' English. Language Learning, 61(2), 647-672. https://doi.org/10.1111/j.1467-9922.2010.00621.x
28. Liu, X., Horinouchi, H., Yang, Y., Yan, Y., Ando, M., Obinna, U. J., Namba, S., & Kambara, T. (2021). Pictorial referents facilitate recognition and retrieval speeds of associations between novel words in a second language (L2) and referents. Frontiers in Communication, 6. https://doi.org/10.3389/fcomm.2021.605009
29. Lotto, L., & de Groot, A. M. B. (1998). Effects of learning method and word type on acquiring vocabulary in an unfamiliar language. Language Learning, 48(1), 31-69. https://doi.org/10.1111/1467-9922.00032
30. Lubliner, S., & Hiebert, E. H. (2011). An analysis of English-Spanish cognates as a source of general academic language. Bilingual Research Journal, 34(1), 76-93. https://doi.org/10.1080/15235882.2011.568589
31. Macedonia, M., & Knösche, T. R. (2011). Body in mind: How gestures empower foreign language learning. Mind, Brain, and Education, 5(4), 196-211. https://doi.org/10.1111/j.1751-228X.2011.01129.x
32. Marcos Miguel, Edge, Beaton, & Sánchez-Gutiérrez (2023). 3,000 words in Spanish L2 basic language courses: A reachable goal? Second Language Research & Practice, 4(1), 17-47. https://scholarspace.manoa.hawaii.edu/items/b55e1ede-feec-4bbf-9265-ddb1a652a10d (verifier: page sits behind a browser check; handle https://hdl.handle.net/10125/69877)
33. Martinez, R., & Schmitt, N. (2012). A phrasal expressions list. Applied Linguistics, 33(3), 299-320. https://doi.org/10.1093/applin/ams010
34. Mayer, K. M., Yildiz, I. B., Macedonia, M., & von Kriegstein, K. (2015). Visual and motor cortices differentially support the translation of foreign language words. Current Biology, 25(4), 530-535. https://doi.org/10.1016/j.cub.2014.11.068
35. Miyatsu, T., & McDaniel, M. A. (2019). Adding the keyword mnemonic to retrieval practice: A potent combination for foreign language vocabulary learning? Memory & Cognition, 47(7), 1328-1343. https://doi.org/10.3758/s13421-019-00936-2
36. Nakata, T. (2017). Does repeated practice make perfect? The effects of within-session repeated retrieval on second language vocabulary learning. Studies in Second Language Acquisition, 39(4), 653-679. https://doi.org/10.1017/S0272263116000280
37. Nakata, T., & Suzuki, Y. (2019). Effects of massing and spacing on the learning of semantically related and unrelated words. Studies in Second Language Acquisition, 41(2), 287-311. https://doi.org/10.1017/S0272263118000219
38. Nation, I. S. P. (2006). How large a vocabulary is needed for reading and listening? The Canadian Modern Language Review, 63(1), 59-82. https://doi.org/10.3138/cmlr.63.1.59
39. Nation, I. S. P. (2014). How much input do you need to learn the most frequent 9,000 words? Reading in a Foreign Language, 26(2), 1-16. https://files.eric.ed.gov/fulltext/EJ1044345.pdf
40. Pruss, S., Karni, A., & Prior, A. (2025). Self-reference promotes vocabulary learning in a foreign language. Psychonomic Bulletin & Review, 32(5), 2104-2113. https://doi.org/10.3758/s13423-025-02674-w
41. Rice, C. A., & Tokowicz, N. (2020). A review of laboratory studies of adult second language vocabulary training. Studies in Second Language Acquisition, 42(2), 439-470. https://doi.org/10.1017/S0272263119000500
42. Rogers, J., Webb, S., & Nakata, T. (2015). Do the cognacy characteristics of loanwords make them more easily learned than noncognates? Language Teaching Research, 19(1), 9-27. https://doi.org/10.1177/1362168814541752
43. Sánchez-Gutiérrez & Marcos Miguel (2018). Vocabulary coverage and lexical characteristics in L2 Spanish textbooks. In AAUSC 2018 Volume: Issues in Language Program Direction. https://scholarspace.manoa.hawaii.edu/bitstream/10125/69783/1/2018_05.pdf (verifier: file sits behind a browser check; handle https://hdl.handle.net/10125/69783)
44. Schmitt, N., & Schmitt, D. (2014). A reassessment of frequency and vocabulary size in L2 vocabulary teaching. Language Teaching, 47(4), 484-503. https://doi.org/10.1017/S0261444812000018
45. Schmitt, N., Cobb, T., Horst, M., & Schmitt, D. (2017). How much vocabulary is needed to use English? Replication of van Zeeland & Schmitt (2012), Nation (2006) and Cobb (2007). Language Teaching, 50(2), 212-226. https://doi.org/10.1017/S0261444815000075
46. Schmitt, N., Jiang, X., & Grabe, W. (2011). The percentage of words known in a text and reading comprehension. The Modern Language Journal, 95(1), 26-43. https://doi.org/10.1111/j.1540-4781.2011.01146.x
47. Symons, C. S., & Johnson, B. T. (1997). The self-reference effect in memory: A meta-analysis. Psychological Bulletin, 121(3), 371-394. https://doi.org/10.1037/0033-2909.121.3.371
48. Tinkham, T. (1993). The effect of semantic clustering on the learning of second language vocabulary. System, 21(3), 371-380. https://doi.org/10.1016/0346-251X(93)90027-E
49. Tinkham, T. (1997). The effects of semantic and thematic clustering on the learning of second language vocabulary. Second Language Research, 13(2), 138-163. https://doi.org/10.1191/026765897672376469
50. Uchihara, T., Webb, S., & Yanagisawa, A. (2019). The effects of repetition on incidental vocabulary learning: A meta-analysis of correlational studies. Language Learning, 69(3), 559-599. https://doi.org/10.1111/lang.12343
51. van Zeeland, H., & Schmitt, N. (2013). Lexical coverage in L1 and L2 listening comprehension: The same or different from reading comprehension? Applied Linguistics, 34(4), 457-479. https://doi.org/10.1093/applin/ams074
52. Wang, A. Y., & Thomas, M. H. (1995). Effects of keyword on long-term retention: Help or hindrance? Journal of Educational Psychology, 87(3), 468-475. https://doi.org/10.1037/0022-0663.87.3.468
53. Waring, R. (1997). The negative effects of learning words in semantic sets: A replication. System, 25(2), 261-274. https://doi.org/10.1016/S0346-251X(97)00013-4
54. Waring, R., & Takaki, M. (2003). At what rate do learners learn and retain new vocabulary from reading a graded reader? Reading in a Foreign Language, 15(2). https://nflrc.hawaii.edu/rfl/item/78
55. Webb, S. (2007). The effects of repetition on vocabulary knowledge. Applied Linguistics, 28(1), 46-65. https://doi.org/10.1093/applin/aml048
56. Webb, S., & Rodgers, M. P. H. (2009a). The lexical coverage of movies. Applied Linguistics, 30(3), 407-427. https://doi.org/10.1093/applin/amp010
57. Webb, S., & Rodgers, M. P. H. (2009b). Vocabulary demands of television programs. Language Learning, 59(2), 335-366. https://doi.org/10.1111/j.1467-9922.2009.00509.x
58. Webb, S., Newton, J., & Chang, A. (2013). Incidental learning of collocation. Language Learning, 63(1), 91-120. https://doi.org/10.1111/j.1467-9922.2012.00729.x
59. Webb, S., Uchihara, T., & Yanagisawa, A. (2023). How effective is second language incidental vocabulary learning? A meta-analysis. Language Teaching, 56(2), 161-180. https://doi.org/10.1017/S0261444822000507
60. Webb, S., Yanagisawa, A., & Uchihara, T. (2020). How effective are intentional vocabulary-learning activities? A meta-analysis. The Modern Language Journal, 104(4), 715-738. https://doi.org/10.1111/modl.12671
61. Wray, A. (2002). Formulaic Language and the Lexicon. Cambridge University Press. https://doi.org/10.1017/CBO9780511519772
62. Wyner, G. (2017, June 28) (verifier: corrected, date from the page). Why monolingual flashcards? Fluent Forever author blog (vendor claim, no studies cited). https://www.goodreads.com/author_blog_posts/15351149-why-monolingual-flashcards
63. Yanagisawa, A., & Webb, S. (2021). To what extent does the involvement load hypothesis predict incidental L2 vocabulary learning? A meta-analysis. Language Learning, 71(2), 487-536. https://doi.org/10.1111/lang.12444
64. Zhang, C., Sala, G., & Gobet, F. (2025). Effectiveness of L1 and pictures in multimedia conditions on learning second-language vocabulary: A meta-analysis. Educational Research Review, 47, 100681. https://doi.org/10.1016/j.edurev.2025.100681 (verifier: DOI added; open copy https://researchonline.lse.ac.uk/id/eprint/127744)
