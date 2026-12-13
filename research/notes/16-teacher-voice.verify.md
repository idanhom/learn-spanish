# Verification of 16-teacher-voice

## Summary

The note is sound on sources. No source is fabricated. All 43 DOIs resolve, and authors, titles, journals, volumes, issues, pages and years match Crossref. Most effect sizes and sample sizes match their abstracts or full texts. That includes Ginns et al., the Mayer chapter tallies (2009 and the three 2014 handbook chapters), Castro-Alonso et al., Kluger and DeNisi, Keith and Frese, Liu et al., Witt et al., Fong et al. and Yeager et al. The Wang et al. 2005 figures were checked against the PDF, and the note's own d of about 0.7 recomputes to 0.70. The app-copy counts match a fresh count.

The problems:

- **Misattributed finding.** Wisniewski et al. (2020) is cited for low effects of praise. Their meta-analysis coded "reinforcement or punishment" (d = 0.24, k = 39) and did not code praise separately. The praise claim is Hattie and Timperley's (2007), which they cite. The summary and the feedback section are corrected. VOI-06 used this source as a basis.
- **Wrong descriptions of results.**
  - Moreno and Mayer (2000) did not show "the same pattern" as Mayer et al. (2004). Personalization also improved retention in the game experiments.
  - In Moreno et al. (2001), transfer and interest without retention was the result of Experiments 1 and 2, not of all five.
  - Vansteenkiste et al. (2004) framed tasks around intrinsic goals, not "personal" goals. The synergy held for deep processing and test performance, not for persistence.
  - Almeida et al. (2024) recruited 143 university students and analysed 139.
  - Kühl and Zander (2017) found the reversal on transfer, over two experiments.
  - Mayer et al. (2004) changed "the" to "your" in 12 places, not throughout.
  - The tts skill says to aim for under 18 words. The 20-word figure is the study-material rule that applies the skill to written text.
- **Grades.** Six grades were above their evidence:
  - The Ginns finding for short lessons went from strong to moderate. Brom et al. and Almeida et al. found null or reversed effects in short lessons.
  - Sheen (2008) went from moderate to weak. It is one study of 45 learners, and the note grades other single small studies weak.
  - VOI-02 went from moderate to weak. The note itself calls its pronoun split a design inference.
  - VOI-05 went from moderate to weak. No study tested the opening order. Its support is one correlational study, a practitioner guide, and a meta-analysis in which negative feedback did not lower motivation compared with neutral feedback.
  - VOI-06 went from moderate to weak because of the Wisniewski misattribution and the guessed cap.
  - VOI-13 went from moderate to weak. Both agent meta-analyses found small positive effects of agents, so the ban is a cost judgment.
- **Paraphrases marked partly.** These are Bolkan et al.'s "before or after the lesson", the Reddit part of Hussein and Tormala, Schulz's student and teacher differences, Ginns's "less difficult" label, and Fyfe et al.'s support for concrete to abstract order.
- **Resolved "Not verified" items.** These are Witt et al. (correlations and study count), Brom et al. (278 participants over four experiments and 138 in the fifth) and the Fong et al. moderators. For the Wang et al. (2008) language results, a related conference paper on a language tutor was added: it found no overall quiz difference and a polite advantage on one item type.

No finding or rule was deleted. The eight H2 headings are unchanged. The note has no em or en dashes. All 15 wiki links resolve, and the cross-referenced rules (MOT-04, MOT-05, MOT-15, MOT-17, GAM-20, GRM-06, GRM-11, GRM-21, SLA-02, SLA-09, MEM-08, MEM-18, MEM-29, SYL-08) exist and say what the note claims. The Spanish in the Spanish-specific notes is correct.

Method:

- Crossref and OpenAlex metadata and abstracts for every DOI, plus the ERIC API and Semantic Scholar for missing abstracts.
- Full texts read: Wang et al. 2005 (author PDF), Reeve and Jang 2006 (SDT site PDF), Yeager et al. 2014 (SPARQ PDF), Almeida et al. 2024 (repository PDF), the Brom et al. 2017 accepted manuscript, Wisniewski et al. 2020 (Frontiers), the Vansteenkiste et al. 2006 review (for the 2004 wording) and Wang and Johnson 2008 (author PDF).
- Pages fetched: the four Cambridge chapter pages, Teacher magazine, ScienceDaily, Nielsen Norman Group, Microsoft Style Guide, W3C, the NCA summary of Bolkan et al., the Stanford GSB summary of Hussein and Tormala, and the Erasmus repository record of Castro-Alonso et al.
- Local checks: the tts skill file, `src/copy/en.json`, `content/units/*.json`, and the other notes for link targets and rule IDs.
- ScienceDirect and Springer pages were blocked, so abstracts for Elsevier and Springer papers came from ERIC, repositories, author copies or quoted summaries.

## Claims checked

| Claim | Source | Status | Action taken |
|---|---|---|---|
| 43 DOIs resolve; authors, titles, journals, volumes, issues, pages and years correct | Crossref records | confirmed | None |
| Conversational style: d = 0.30 retention (30 studies), d = 0.54 transfer (25 studies), 3,312 students, 16 articles, 4 conference papers, 2 theses | Ginns et al. 2013 ERIC abstract; Teacher magazine | confirmed | None |
| Small, non-significant effects in lessons over 35 minutes | Ginns et al. 2013 abstract | confirmed | None |
| Friendlier d = 0.46 (5 studies), less difficult d = 0.62 (4 studies) | Ginns abstract; Teacher magazine | partly | Note added: the abstract calls the 0.62 outcome "effective cognitive processing" |
| Ginns finding graded strong for short lessons | Brom et al. 2017; Almeida et al. 2024 | partly | Downgraded from strong to moderate |
| Mayer et al. 2004: "the" changed to "your" throughout; 3 experiments; transfer but not retention | Abstract | partly | Corrected: 12 places |
| Moreno and Mayer 2000: lightning lesson and game gave the same pattern over five experiments | Abstract | partly | Corrected: personalization also improved retention in the game experiments |
| Mayer 2009: 11 of 11 tests, median d = 1.11, best when not overdone and with beginners | Cambridge chapter page | confirmed | None |
| Mayer 2014: personalization 14 of 17 tests, median d = 0.79, maybe not for high achievers or long lessons | Cambridge chapter page | confirmed | None |
| The 2021 handbook includes polite wording in the principle | Cambridge chapter page (Fiorella and Mayer 2021) | confirmed | None |
| Brom et al. 2017: five Czech experiments, no overall advantage, cultural background proposed as boundary | Authors' accepted manuscript | confirmed | Resolved the matching "Not verified" item |
| Kühl and Zander 2017: personalized text lowered learning about cerebral hemorrhage | Semantic Scholar summary; Almeida et al. 2024 literature review | partly | Corrected: two experiments, reversal on transfer |
| Almeida et al. 2024: preregistered, 143 adults, lower transfer for neutral and aversive content, no retention difference | Full text | partly | Corrected: 143 university students recruited, 139 analysed |
| Liu et al. 2023: g = 0.40, 20 samples, 1,082 students, reversal for negative material | Abstract | confirmed | None |
| Mayer et al. 2006: direct commands rated least polite, guarded suggestions and questions most, stronger with low computing experience | Abstract (aggregator copy, Semantic Scholar summary) | confirmed | None |
| Wang et al. 2005: 37 analysed, 19.45 against 15.65, t(35) = 2.14, p = .04, d about 0.7 | Author PDF | confirmed | None (15.647 rounds to 15.65; d recomputes to 0.70) |
| Wang et al. 2005: gain only for students who preferred indirect help; cases excluded | Author PDF | confirmed | None |
| Wang et al. 2008 journal version added a language-learning environment | core.ac.uk abstract snippet via search | partly | None; added a related language-tutor result to "Not verified" |
| McLaren et al. 2011a: polite hints helped low-knowledge students; high-knowledge d = -0.47 immediate, -0.13 delayed | Abstract via search | confirmed | None |
| McLaren et al. 2011b: 132 high school students, no benefit, except for those with the most errors | ERIC abstract | confirmed | None |
| Moreno et al. 2001: in five experiments, better transfer and interest but not retention; speech beat text; image made no difference | Abstract | partly | Corrected: transfer and interest result is from Experiments 1 and 2 |
| Mayer 2014: voice 5 of 6 (median d = 0.74), image 14 tests (median d = 0.20), embodiment 11 of 11 (median d = 0.36) | Cambridge chapter page | confirmed | None |
| Schroeder et al. 2013: 43 studies, 3,088 participants; K-12 benefit more; text agents beat narrating ones | Abstract | confirmed | None |
| Castro-Alonso et al. 2021: g = 0.20, 32 effect sizes, N = 2,104; 2D g = 0.38, 3D g = 0.11 | ERIC abstract; Erasmus repository | confirmed | None |
| Craig and Schroeder 2017: modern TTS matched a recorded human voice | Semantic Scholar summary; quotations in later papers | confirmed | None (modern TTS matched or beat the human voice) |
| Isbister and Nass 2000: n = 40, consistent characters preferred | Abstract via search | confirmed | None |
| Vansteenkiste et al. 2004: three field experiments; "you can", "we suggest that you" against "you have to", "you should"; deep processing, test performance, persistence | Abstract; Vansteenkiste et al. 2006 review | confirmed | None |
| Vansteenkiste et al. 2004: effects largest with a personal goal | Abstract | partly | Corrected: intrinsic goals; synergy not for persistence |
| Reeve and Jang 2006: 72 pairs, 10 minutes, coded behaviours and examples, encouragement a unique predictor, controlling questions and early solutions | Full text | confirmed | None |
| Miller et al. 2007: controlling language caused reactance; restoration postscript and concrete wording did better | Abstract | confirmed | None |
| Witt et al. 2004: immediacy linked to learning, much of it self-reported | Abstract | confirmed | Resolved the matching "Not verified" item with the r values |
| Bolkan et al. 2018: two experiments, humour in content lowered retention and transfer | Abstract; NCA summary | confirmed | None |
| Bolkan et al. 2018: authors suggest humour before or after the lesson | NCA summary | partly | Note added: "contiguous" humour separated in time |
| Wanzer et al. 2010: related humour linked to learning, offensive or disparaging humour not | Abstract (378 students, survey) | confirmed | None |
| Kluger and DeNisi 1996: 607 effect sizes, 23,663 observations, d = 0.41, over a third negative, worse toward the self | Abstract | confirmed | None |
| Wisniewski et al. 2020: 435 studies, N over 61,000, d = 0.48, effect grows with information | Abstract | confirmed | None |
| Wisniewski et al. 2020: praise, rewards and punishment had low effects | Full text (Table 3 and discussion) | partly | Corrected in summary and findings: reinforcement or punishment d = 0.24; praise not coded |
| Hattie and Timperley 2007: self-level feedback least effective | Abstract; Wisniewski et al. citation | confirmed | None |
| Fong et al. 2019: 78 studies; no effect against neutral, lower against positive | ERIC abstract | confirmed | Resolved the moderators item |
| Keith and Frese 2008: 24 studies, N = 2,183, d = 0.44, transfer 0.56, adaptive transfer 0.80, both elements effective | Abstract | confirmed | None |
| Yeager et al. 2014: note wording, 64% against 27% raw, 44 students in Study 1, White students not significant | Full text | confirmed | None |
| Meyer et al. 1979: praise after success signals low ability; criticism after failure signals high ability | Abstract via search | confirmed | None |
| Graham and Barker 1990: children from about 5 or 6 judged helped students less able | Abstract | confirmed | None |
| Fogg and Nass 1997: N = 41, flattery acted like sincere praise even when known to be random | Abstract | confirmed | None |
| Neusesser and Sunwall 2023: plain description, remedy, avoid "invalid" and "incorrect", avoid humour that goes stale | Live page | confirmed | None |
| Heift 2004: 177 students at three Canadian universities; metalinguistic plus highlighting drew most uptake; gender and proficiency no effect | Abstract | confirmed | None |
| Sheen 2008: low-anxiety learners modified output more and learned more; graded moderate | Abstract (N = 45 in four groups) | partly | Downgraded from moderate to weak |
| Brown 2009: 49 teachers, 83 classes; disagreement on error correction and group work; students favoured grammar | Abstract | confirmed | None |
| Schulz 2001: USA and Colombia students and teachers differed on grammar and correction | Abstract | partly | Note added: high agreement on most questions, discrepancies mainly on grammar |
| Hussein and Tormala 2024: Reddit and experiments show "you" seems less open; acknowledgments exempt | Stanford GSB summary; Columbia summary | partly | Note added: Reddit measured comment removal |
| Mayer and Fiorella 2014: coherence 23 of 23 (median d = 0.86), signaling 24 of 28 (0.41), spatial contiguity 22 of 22 (1.10) | Cambridge chapter abstract | confirmed | None |
| Rey 2012: 39 effects, small to medium for retention, medium for transfer | ERIC-derived abstract | confirmed | None |
| Sundararajan and Adesope 2020: 58 studies, over 7,500 students; constant details worse | ScienceDaily; ERIC abstract | confirmed | None (press summary only for counts) |
| Kalyuga et al. 2003: expertise reversal | Abstract | confirmed | None |
| Mayer and Pilegard 2014: pre-training 13 of 16 (0.75), segmenting 10 of 10 (0.79), modality 53 of 61 (0.76) | Cambridge chapter abstract | confirmed | None |
| Fyfe et al. 2014: concrete to abstract order supported in maths and science | ERIC abstract | partly | Note added: a theoretical review, no pooled effect |
| tts skill: picture before name, one new term per paragraph, prime, give and confirm, no stock phrases, no parentheses, no tables, spoken numbers | tts SKILL.md | confirmed | None |
| tts skill: sentences under about 20 words | tts SKILL.md ("Aim for under 18 words") | partly | Corrected |
| Microsoft voice: "warm and relaxed, crisp and clear, ready to lend a hand", short everyday words, contractions | Live page | confirmed | None |
| WCAG 3.1.2 Language of Parts, Level AA, screen reader pronunciation | W3C page | confirmed | None |
| App copy: 746 strings, no exclamation marks, no praise words, one "we"; 18 explanations, mean 12.7 words, 10 sentences over 25, max 33 | Recount of `src/copy/en.json` and `content/units` | confirmed | Note added: the one "we" is a person gloss label |
| Roediger and Karpicke 2006 as a testing-effect basis for VOI-18 | Abstract | confirmed | None |
| VOI-02 graded moderate | Note's own open question; Hussein and Tormala; Kluger and DeNisi | partly | Downgraded from moderate to weak |
| VOI-05 graded moderate | Reeve and Jang; Fong et al.; Nielsen Norman Group | partly | Downgraded from moderate to weak |
| VOI-06 graded moderate | Wisniewski et al. full text; Meyer et al. abstract | partly | Downgraded from moderate to weak |
| VOI-13 graded moderate | Schroeder et al.; Castro-Alonso et al.; Mayer 2014 | partly | Downgraded from moderate to weak |
| Wiki links and cross-referenced rule IDs | Other notes in research/notes | confirmed | None |
| Spanish in the Spanish-specific notes (invariant reactions, ¿Estás listo? gender-marked, ¡Órale! Mexican) | Spanish usage | confirmed | None |
| Source URLs (Cambridge chapters, Wang 2005 PDF, Teacher magazine, ScienceDaily, NN/g, Microsoft, W3C) | Live fetch | confirmed | None |

## Could not check

- The pooled effect size of Schroeder et al. (2013). The abstract says only "small but significant".
- The pooled g of Sundararajan and Adesope (2020). The ERIC abstract gives none, and the study and student counts rest on the ScienceDaily press release.
- The language-learning results in the journal version of Wang et al. (2008). Only a snippet confirming two domains was found. A related conference paper on a language tutor found no overall difference.
- Statistical significance of the uptake differences in Heift (2004).
- What Schulz (2001) found about students' wish for correction.
- The experiment-level effect sizes in Mayer et al. (2004).
- The full Kühl and Zander (2017) paper. Its results come from a Semantic Scholar summary and Almeida et al.'s review, because ScienceDirect blocked the fetch.
- The full Craig and Schroeder (2017) abstract. Its finding rests on quoted summaries.
- The full Meyer et al. (1979), Isbister and Nass (2000) and Mayer et al. (2006) abstracts. Each was read only through search snippets or aggregator copies.
