# Verification of 17-explanation-density

## Summary

The note holds up well. No source is fabricated. All 48 DOIs resolve, and the authors, titles, journals, volumes, issues, pages and years match Crossref. Crossref misspells Kupferberg as "Kupferborg"; the note's spelling is the correct one. Almost every effect size and sample size matches an abstract, a full text or the named secondary summary. That includes the segmenting, signaling, seductive detail, conversational style, discovery learning and reading rate meta-analyses. The repository claims about the current content also hold: the 18 explanations, their word and sentence counts, `GrammarIntro`, the validator's 150-word check and every cross-referenced rule.

The problems:

- **Wrong or overstated facts.** Five statements are now corrected:
  - Alfieri et al. pooled d = 0.30 over all enhanced discovery. By type, guided discovery (d = 0.50) and elicited explanation (d = 0.36) beat other instruction, but generation did worse (d = -0.15). The note had listed generation among the winners. This also weakens the note's "guess first for single words" reading of Chen et al.
  - Alfieri's d = -0.95 is for "verbal and social skills", not "verbal skills".
  - The summary said knowing grammar terms correlates "weakly to moderately" with proficiency. Most of the cited studies measured rule knowledge with terms as one part, and Roehr (2008) found a strong correlation.
  - Tolentino and Tokowicz found the highest accuracy on similar features only in the exposure and highlighting groups, not in the group given grammar explanations.
  - The tts skill does not ask for "a teacher's voice". It asks for plain-technical's voice, "a good explainer talking to a peer", and has no rule on addressing the listener as "you". The teacher framing comes from the user's question.
- **A misused source in a rule.** Rawson et al. (2015) found similar results whether examples came before or after the definitions. It supports giving an example, not putting it first, yet it is DEN-05's first basis. Notes now say so in the findings and in DEN-05.
- **A partly reported number.** Sundararajan and Adesope's g = -0.37 rests on 19 retention-only results (2,147 participants), not on all 7,521 participants. A secondary summary gives g = -0.33 across all 68 effect sizes.
- **Grades.** Two findings and two rules were graded above their evidence:
  - Segmenting for short written text went from moderate to weak. Rey et al. define segmenting as paced segments of a multimedia lesson, and no included study tested paragraph breaks in a static text. DEN-04 now carries a note on this.
  - Hu (2002) went from moderate to weak. It is one study of 64 Chinese learners of English, and the note grades two comparable Gutiérrez studies weak.
  - DEN-01 went from moderate to weak. No cited study tested one rule per explanation.
  - DEN-15 went from moderate to weak. Highlighting L2 forms has a small effect (d = 0.22) and lowered comprehension (d = -0.26). The ban on other emphasis is untested, and in-text cues such as headings and bold words gave the largest signaling effect (g = 0.71).
- **Sources and URLs.** The CMS URL now redirects to a new page, which is noted. The Teacher magazine summary is dated 2 September 2015, not "n.d.". DOIs were added for Gutiérrez (2016) and Hu (2011).
- **Not verified, now resolved.** Several items in the note's own "Not verified" list were checked and carry verifier notes: the Ginns, Schneider, Rey (2012), Tislar and Steelman, Rawson, Richter, Alpizar and Mikk figures. The preterite naming claim is partly confirmed through the RAE glossary.

No finding or rule was deleted. The eight H2 headings are unchanged. The note has no em or en dashes, and every wiki link resolves to an existing note and heading. The Spanish in the sample rewrite is correct (el pan, la llave, el café, la concha), and the rewrite meets its own rules: 105 words, 10 Spanish word types, an Essence line of 17 words, and at most a 4-word overlap with earlier sentences.

On the user's question: the tts skill's density rules (picture before name, one new term per paragraph, short sentences, prime, give and confirm) mostly line up with the evidence, as the note says. The "warm you voice" the user asked about has support of its own from the conversational style meta-analysis, but it is not part of the tts skill.

Method:

- Crossref and OpenAlex metadata and abstracts were pulled for every DOI. Semantic Scholar supplied abstracts for Diao and Sweller and for Sweller (2010).
- Full texts were read for Rey et al. 2019 (author PDF), Alfieri et al. 2011 (Surrey repository PDF), Roehr-Brackin et al. 2025 (Essex repository PDF) and Tislar and Steelman 2021 (PMC). The TUM Clearinghouse summary PDF was read in full.
- Pages fetched directly: CMS, Digital.gov, the Birmingham Swan page, Teacher magazine and the NIE record for Hu (2010).
- Repository claims were recomputed from `content/units/*.json`, `src/screens/session/GrammarIntro.tsx`, `validate_course.py`, `research/design/skill-feedback.md` and the linked notes. The tts skill claims were checked against `agent-skills/skills/tts/SKILL.md`.
- Springer and ScienceDirect article pages were not readable. For those papers, abstracts came from search listings, university records or the named secondary summaries.

## Claims checked

| Claim | Source | Status | Action taken |
|---|---|---|---|
| 48 DOIs resolve; authors, titles, journals, volumes, issues, pages and years correct | Crossref records | confirmed | None |
| Working memory is limited; stored knowledge escapes those limits | Sweller et al. 2019 abstract | confirmed | None |
| Element interactivity underlies intrinsic and extraneous load | Sweller 2010 abstract | confirmed | None |
| Foreign vocabulary pairs as Sweller's low element interactivity example | Sweller 1994, via Chen et al. 2016 and course pages | partly | None (secondary only) |
| Year 6 geometry: guidance helps high, generation helps low element interactivity | Chen et al. 2016 abstract | confirmed | Note added on the tension with Alfieri's generation result |
| Expertise reversal effect | Kalyuga et al. 2003 abstract | confirmed | None |
| Segmenting: 56 investigations; d = 0.32 retention (67 effect sizes, 6,100); d = 0.36 transfer (56, 4,754); load d = 0.23; longer learning time | Rey et al. 2019 full text, Table 2 | confirmed | Grade for short written text downgraded from moderate to weak |
| Signaling: 103 studies, 12,201 participants; g = 0.53 retention, 0.33 transfer; g = 0.71 for headings and bold words | TUM Clearinghouse summary | confirmed | None (the 0.71 rests on 57 comparisons) |
| Signals improve memory for the content they cue | Lorch 1989 abstract | confirmed | None |
| Highlighting L2 forms: d = 0.22, near zero at delay | Lee and Huang 2008 abstract | partly | None (delayed d = -0.13 is secondary only, as note 06 already says) |
| Rey 2012: d = 0.30 retention (34 studies), 0.48 transfer (21); 15 of 39 studies found no effect | Tislar and Steelman 2021 full text | confirmed | None |
| Sundararajan and Adesope: 58 papers, 7,521 participants, g = -0.37 retention | Tislar and Steelman full text; ACU summary | partly | Note added: 19 retention results, 2,147 participants; overall g = -0.33 |
| Tislar and Steelman's transfer CI repeats the retention CI | Tislar and Steelman full text | confirmed | None |
| Summary of captions and pictures as good as or better than the 600-word lesson; adding text reduced the effect; 3 experiments | Mayer et al. 1996 abstract | confirmed | None |
| Spoken plus written beats spoken-only but not written-only | Adesope and Nesbit 2012 abstract | confirmed | None |
| In EFL reading, concurrent identical narration lowered comprehension | Diao and Sweller 2007 abstract | confirmed | None |
| Unassisted discovery: d = -0.38 (580 comparisons), -0.95 verbal and social, -0.26 adults | Alfieri et al. 2011 full text | confirmed | "verbal skills" corrected to "verbal and social skills" |
| Guided discovery, elicited explanation and generation beat other instruction (d = 0.30, 360) | Alfieri et al. 2011 full text | partly | Corrected: generation d = -0.15; guided 0.50; elicited 0.36 |
| Erlam favored rule first | Erlam 2003 abstract | confirmed | None |
| Cerezo et al. favored guided induction for gustar | Cerezo et al. 2016 abstract | confirmed | None |
| Vogel et al.: guided induction better for 10 French structures, short term only | Vogel et al. 2011 abstract | confirmed | None |
| Beginner Polish, N = 108; 37% and 25% believed they found the patterns | Roehr-Brackin et al. 2025 full text | confirmed | None (the percentages are of the 85 who answered) |
| Examples after definitions beat restudying definitions | Rawson et al. 2015 abstract via search listings | confirmed | Note added: order before or after made no difference; DEN-05 note added |
| Concreteness fading has support in mathematics and science | Fyfe et al. 2014 title and framing | partly | None (already in Not verified) |
| Metalanguage is "language about language", terminology its lexis | Berry 2005 abstract | confirmed | None |
| 372 Hong Kong undergraduates; wide variation; teachers misjudge | Berry 1997 abstract | confirmed | None |
| 296 English majors; indefinite article 95% Polish, 29% Hong Kong; paired-term confusion; synonyms by country | Berry 2009 abstract | confirmed | None |
| 509 learners of French; weak link; no faster progress | Alderson et al. 1997 abstract | confirmed | None |
| Chinese: predicted course results, varying by task and prior study | Elder and Manwaring 2004 abstract | confirmed | None |
| Advanced learners of German: strong correlation | Roehr 2008 abstract | confirmed | None |
| Summary: knowing terms correlates "weakly to moderately" | Alderson 1997; Roehr 2008; Gutiérrez 2013, 2016 | partly | Corrected: rule knowledge measured, range weak to strong |
| L2 Spanish: few terms, mostly correct; written but not oral proficiency | Gutiérrez 2013 abstract | confirmed | None |
| Rule understanding correlates with more proficiency parts than term knowledge | Gutiérrez 2016 abstract (BL record) | confirmed | DOI added |
| 64 adults; better use for prototypical uses and with time to attend to form | Hu 2002 abstract | confirmed | Grade downgraded from moderate to weak |
| Metalanguage deserves a place in L2 teaching | Hu 2010 NIE record | confirmed | None |
| Jargon lowered fluency and interest even with definitions, N = 650 | Shulman et al. 2020; Bullock et al. 2019 abstracts | confirmed | None |
| Swan's six criteria | University of Birmingham page | confirmed | None (secondary, as the note says) |
| 30 cloze tests, ages 17 to 18, 130 to 150 characters, Estonian | Mikk 2008 abstract; Bohrium listing | partly | Note added: country only in a secondary listing |
| One idea per sentence | Digital.gov page | confirmed | None |
| Sentences of 20 words or fewer | CMS page | confirmed | URL redirect noted |
| Cohesion, word frequency and syntactic similarity beat classic formulas | Crossley et al. 2008, 2019 abstracts | confirmed | None |
| 238 words per minute for non-fiction, 190 studies; 120 words in about 30 seconds | Brysbaert 2019 abstract | confirmed | None |
| Summaries beat full chapters, direct and inference questions, up to 6 to 12 months, even with underlining | Reder and Anderson 1980, via search listings | confirmed | None |
| Retrieval beats restudy | Rowland 2014 abstract | confirmed | None |
| Hebrew speakers did better with contrastive input | Kupferberg and Olshtain 1996 abstract | confirmed | None |
| L1 explicit information plus practice, n = 50 | McManus and Marsden 2017 abstract | confirmed | None |
| L1 practice without L1 information did not add the benefit, n = 19 | McManus and Marsden 2018 abstract | confirmed | None |
| Least accurate on dissimilar, most accurate on similar features | Tolentino and Tokowicz 2014 abstract | partly | Corrected: the "most accurate" result excludes the rule group |
| Conversational style: d = 0.30 (30 studies), 0.54 (25); small effects over 35 minutes | Ginns et al. 2013 abstract record; Teacher magazine | confirmed | Teacher magazine date corrected to 2015 |
| "The" changed to "your" in 12 places; transfer, not retention | Mayer et al. 2004 abstract | confirmed | None |
| Personalized voice in a 2 to 3 hour simulation made no difference | Brom et al. 2014, via search listings | confirmed | None |
| Explanation added little to structured input | VanPatten and Oikkenon 1996; Sanz and Morgan-Short 2004 abstracts | confirmed | None |
| Explicit instruction helps simple and complex features, 41 studies | Spada and Tomita 2010 abstract | confirmed | None |
| Richter r = .17; Alpizar d = .38 | Abstract and dataset records | confirmed | Not verified item updated |
| Hu 2011 citation, System 39, 63-77 | Crossref | confirmed | DOI added |
| Preterite named "pretérito perfecto simple" by the RAE, "pretérito indefinido" in textbooks | RAE glossary via search; Las Palmas paper | partly | Not verified item updated |
| SLA-04 allows 150 words, GRM-06 120; validator checks 150; skill-feedback item 41 | Notes 02 and 06; `validate_course.py`; `skill-feedback.md` | confirmed | None |
| SLA-10, GRM-20, GRM-21, MEM-18, MEM-20, MOT-04, MOT-15, MOT-25, GAM-03 say what the note says | Notes 01, 02, 06, 10, 11 | confirmed | None |
| 18 explanations; median 107 words; max 119; mean 12.7 words per sentence; 10 of 144 over 25 in 8 explanations; longest 33; no paragraph breaks | `content/units/*.json`, recomputed | confirmed | None |
| `GrammarIntro` renders one paragraph before the examples; re-encounters show it collapsed | `src/screens/session/GrammarIntro.tsx` | confirmed | None |
| `gr.gender-articles`: 118 words, 14 Spanish types, terms before the first Spanish form, two exceptions | `content/units/L0-U04.json` | confirmed | None |
| The sample rewrite: about 100 words, 10 Spanish types, Essence last | Recount (105 words, 17-word Essence) | confirmed | None |
| tts rules: picture before name, one new term per paragraph, sentences under 18 words, prime, give and confirm, no stock phrases, drumbeat warning, no formula, numbers, symbols, tables and pauses | `tts/SKILL.md` | confirmed | None |
| The tts skill asks for a teacher's voice | `tts/SKILL.md` | unsupported | Corrected: "a good explainer talking to a peer", no "you" rule |
| 14 scriptable rules, 5 for a reviewer | Count of DEN-01 to DEN-19 | confirmed | None |
| DEN-01 graded moderate | Swan 1994; Sweller et al. 2019; Rey et al. 2019 | unsupported | Downgraded from moderate to weak |
| DEN-15 graded moderate | Schneider et al. 2018; Lorch 1989; Lee and Huang 2008 | unsupported | Downgraded from moderate to weak |
| Wiki links resolve | Headings of notes 01, 02, 06, 10, 11, 12 | confirmed | None |

## What could not be checked

- The full texts of Ginns et al. 2013, Schneider et al. 2018, Sundararajan and Adesope 2020, Rey 2012, Rawson et al. 2015, Fyfe et al. 2014, Lorch 1989, Brom et al. 2014 and Reder and Anderson 1980. Springer, Elsevier and CMU pages refused automated access. Their figures rest on abstracts, university records, search listings or the named secondary summaries.
- The overall g = -0.33 for Sundararajan and Adesope comes from one secondary summary (ACU Inspire), not the abstract.
- Lee and Huang's delayed effect (d = -0.13) and the exact wording of Sweller's 1994 vocabulary example.
- The RAE glossary page, which sits behind a bot check. Its synonyms were read only in search results.
- Hu (2011) findings, the NIH sentence-length guidance and Kintsch and Keenan (1973). The note does not use any of them.
- A later paper by Brom's group on Czech learners appeared in search results, reporting that formal texts did no worse than conversational ones. It was not read and is not added to the note, but it may bear on DEN-12's moderate grade.
