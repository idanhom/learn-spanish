# Verification of 03-listening-pronunciation

## Summary

All 55 sources exist and match their bibliographic entries. All 54 DOIs resolve, and the MDN page loads. No source is fabricated. Most numbers match their sources. Six claims were wrong:

- Finding 11 attached the publication-bias-adjusted g = 0.71 to the treatment-control effect. It adjusts the pre-post effect (0.92).
- Finding 22 and its Not verified bullet said Lee, Jang and Plonsky's abstract lacks d = 0.89. The abstract reports d = 0.89 within groups and d = 0.80 between groups, and calls the effect "generally large".
- Finding 19 credited SLM-r with the original 1995 SLM's view that perception bounds production. SLM-r treats perception and production as co-evolving.
- Finding 16 misdescribed Barcroft and Sommers' three experiments. Only one of them varied talkers.
- LIS-04 cited the 2025 HVPT meta-analysis as support for blocking by talker. That meta-analysis found no noticeable difference between blocked and intermixed talker presentation.
- Ambitious idea 2 paired the resyllabification of *los otros* with the phrase *¿Qué es esto?*.

Seven design rules had grades that were too high: all five "strong" rules (LIS-02, 05, 12, 18, 23), plus LIS-04 and LIS-21. Each was downgraded with a reason in the note. No rule is now graded strong.

The Spanish examples are correct for Latin American Spanish. The accents, ¿ and ¡ marks, seseo, yeísmo, rhotic and approximant rules, and regional forms are all right.

The note matches the user's constraint that everything runs locally. It requires on-device recognition and local pitch tracking, excludes cloud Web Speech recognition, and flags the repository rule about a learner-supplied API key as a conflict.

Method: Crossref and OpenAlex metadata and abstracts, publisher full texts (Cambridge open access, PLoS ONE, NSF public access copy, UCL and NIE repository copies), Europe PMC, Semantic Scholar, and web searches. This agent's share of the session's web search budget ran out partway through the work. Checks after that point used direct fetches of known URLs only.

## Results

| Claim | Source | Status | Action taken |
|---|---|---|---|
| F1: about 40 Chinese-speaking learners, 10 problems, about half in perception, lower-ability listeners had more low-level problems | Goh 2000 | confirmed | None (repository full text: 40 PRC students, 5 of 10 problems perceptual) |
| F2: lexical segmentation is a teachable skill; small-scale intensive practice on process | Field 2003; Field 2008 | confirmed | None (abstract and book description match; weak grade appropriate) |
| F3: 167 Chinese learners; third 1000 band explains 52% of listening variance | Matthews and Cheng 2015 | confirmed | None (repository abstract) |
| F4: treatment n = 21, comparison n = 32, six bottom-up activities, quasi-experimental | Siegel and Siegel 2015 | confirmed | None |
| F5: N = 106 (59 vs 47), same texts same number of times, less-skilled gained most | Vandergrift and Tafaghodtari 2010 | confirmed | None |
| F6: 45 studies, 51 samples, d = 0.69 | Dalman and Plonsky 2022 | confirmed | None |
| F7: n = 6, natural multi-talker tokens produced "reliable gains" | Logan, Lively and Pisoni 1991 | partly | Corrected to "small but reliable gains" (abstract wording) |
| F8: multi-talker training generalised to a new talker; single-talker training did not | Lively, Logan and Pisoni 1993 | confirmed | None |
| F9: perceptual HVPT improved production, judged by native listeners; generalised to new talkers | Bradlow et al. 1997 | confirmed | None |
| F10: synthesis of 32 studies, effective and long-lasting; canonical HVPT = talker variability, context variability, feedback | Thomson 2018 | confirmed | None (32 studies from abstract; definition as cited by Uchihara et al. 2024) |
| F11: 79 studies, pre-post g = 0.92 (k = 96), treatment-control g = 0.67 (k = 32), adjusted g = 0.71 | Uchihara, Karas and Thomson 2025 | partly | Corrected: 0.71 is the trim-and-fill estimate for the pre-post effect, not the treatment-control effect |
| F11: delayed g = 0.98, adjusted 0.73; lower-proficiency decline g = -0.23; small generalisation drops; controls gained 2.7% | Uchihara, Karas and Thomson 2025 | confirmed | None (full text) |
| F12: identification g = 0.95 vs discrimination 0.57; gains level off near 400 min; mean 8.9 sessions; feedback type no difference; up to six talkers help higher-proficiency only; obstruents 0.69, vowels 1.00, sonorants 1.17 | Uchihara, Karas and Thomson 2025 | confirmed | None (full text) |
| F13: preregistered replication, equal learning in training, ambiguous generalisation benefit | Brekelmans et al. 2022 | confirmed | None (abstract: 166 listeners) |
| F14: high variability helped strong perceivers, impaired weak ones; trial-by-trial variability was the harmful element | Perrachione et al. 2011 | confirmed | None |
| F15: multi-talker exposure generalised; replication N = 640, 20 talker combinations, single-talker generalisation depends on talker similarity | Bradlow and Bent 2008; Xie, Liu and Jaeger 2021 | confirmed | None |
| F16: Spanish words learned better from several talkers; "two of three experiments showed the effect" | Barcroft and Sommers 2005 | partly | Corrected: only Experiment 2 varied talkers (1, 3, 6); Experiments 1 and 3 varied voice types (no effect in 1, effect in 3) |
| F16: adults, not children, produced multi-speaker Lithuanian words better | Sinkeviciute et al. 2019 | confirmed | None |
| F17: 25 years of studies, perception d = 0.92, production d = 0.54, obstruents improved most | Sakai and Moorman 2018 | confirmed | None |
| F18: 31 studies, pre-post g = 0.49, treatment-control g = 0.66, 10.5% vs 4.5%, phonetic info g = 0.94 vs 0.45, 20 to 30 min sessions | Uchihara, Karas and Thomson 2024 | confirmed | None (full text) |
| F19: SLM-r holds that production accuracy is bounded by perception | Flege and Bohn 2021 | partly | Corrected: SLM-r posits bidirectional, co-evolving perception and production; the perception-first claim is the original SLM's (per Uchihara et al. 2024) |
| F20: Spanish speakers, /s/ vs /ʃ/, same-trial repetition blocked learning, letter naming disrupted less, prior experience reduced disruption | Baese-Berk and Samuel 2016 | confirmed | None (confirmed through the 2022 paper's summary of the 2016 experiments) |
| F21: jittered delay 0.5 to 3.5 s reduced disruption; 2.5 to 5.5 s eliminated it | Baese-Berk and Samuel 2022 | confirmed | None (NSF public access full text) |
| F22: 86 studies, "medium effect" d = 0.80; figures only from Saito and Plonsky | Lee, Jang and Plonsky 2015 | partly | Corrected: the abstract gives d = 0.89 within-group and 0.80 between-group, "generally large" |
| F22: controlled vs spontaneous between-group d = 0.96 vs 0.37 | Saito and Plonsky 2019 citing Lee et al. 2015 | confirmed | None |
| F23: 77 studies, between-group d = 0.68, within-group 0.73, controls 0.31, global measures' CIs cross zero | Saito and Plonsky 2019 | confirmed | None (author manuscript, Table 7) |
| F24: 75 studies, about 63% nativeness-framed, reading aloud dominant | Thomson and Derwing 2015 | partly | None needed: the abstract confirms 75 studies, the nativeness majority and reading aloud; the 63% figure is already in Not verified |
| F25: n = 95, explicit phonetics gave no added gain over implicit treatment | Kissling 2013 | confirmed | None |
| F26: 18 listeners, 10 Mandarin speakers, accent correlates with intelligibility for fewer listeners than with errors | Munro and Derwing 1995 | confirmed | None |
| F27: myth that accent must be lost to be understood; intelligibility principle | Munro and Derwing 1995; Levis 2005; Derwing and Munro 2005 | confirmed | None |
| F28: 12 weeks, both instructed groups improved on sentences, only global group improved narratives | Derwing, Munro and Wiebe 1998 | confirmed | None |
| F29: 3 weeks real-time pitch display, English learners of French, generalised to novel sentences and segments | Hardison 2004 | confirmed | None |
| F30: visualisation works best tied to discourse function | Levis and Pickering 2004 | partly | None (only a machine summary of the abstract was reachable; weak grade appropriate) |
| F31: visual feedback improved intervocalic stops vs traditional feedback; VOT gains carried into more spontaneous speech | Olson 2014; Offerman and Olson 2016 | confirmed | None |
| F32: n = 43, 9 lessons, phoneme perception improved in both groups, comprehension only for low | Hamada 2016 | confirmed | None |
| F33: n = 36, 8 lessons, prominence and word recognition but not phonemic discrimination; listening before speaking shadowing | Hamada 2020; Hamada 2019 | confirmed | None |
| F34: n = 31, 30, 35; text feedback added nothing; moderate self-chosen input best | Matthews, Cheng and O'Toole 2015 | confirmed | None |
| F35: 11 dictations, 20-session term, 30 per group | Kiany and Shiramiry 2002 | confirmed | None |
| F36: Spanish 7.82 vs English 6.19 syllables per second, read translated texts, lower information per syllable | Pellegrino, Coupé and Marsico 2011 | confirmed | None (trade-off from the abstract; exact rates from several secondary sources quoting the paper, since the primary PDF text could not be decoded) |
| F37: learner-controlled rate improved comprehension, mainly by slowing down | Zhao 1997 | confirmed | None |
| F38: 32 listeners per group, natives gained about 16 rau, non-natives small (5 rau) | Bradlow and Bent 2002 | confirmed | None |
| F39: intermediate Spanish learners, scripted n = 86 vs unscripted n = 85, scripted scored higher | Wagner and Toth 2014 | confirmed | None |
| F40: 18 studies (15 listening, 10 vocabulary), large effects, test type moderated, proficiency did not | Montero Perez, Van den Noortgate and Desmet 2013 | partly | Added verifier note: large effects and test-type moderator confirmed; the 15/10 split and the null proficiency moderator were not checkable |
| F41: 6 groups of 20, 25 minutes, English subtitles helped, Dutch subtitles harmed new items | Mitterer and McQueen 2009 | confirmed | None (full text; participants were fluent in English) |
| F42: n = 90, 8 weeks, segmentation gains either way, captions vs pronunciation focus interaction | Wisniewska and Mora 2020 | confirmed | None |
| F43: 15 studies, 38 effect sizes, g = 0.69, explicit feedback large, segments large, short treatments no advantage, peers large | Ngo, Chen and Lai 2024 | confirmed | None |
| F44: 26 native listeners and 160 learners used VOT in accent judgements | Schoonmaker-Gates 2015 | confirmed | None |
| F45: six-week second-semester course, no advantage for stress lessons, possible pretest effect | Saalfeld 2012 | confirmed | None |
| LIS-02 graded strong: feedback and correct-token replay on every trial | Thomson 2018; Uchihara et al. 2025 | partly | Downgraded strong to moderate: feedback is definitional, not isolated; feedback type made no difference |
| LIS-04 graded moderate: block by talker below 70%, mix after 80% | Perrachione et al. 2011; Uchihara et al. 2025 | partly | Downgraded moderate to weak: the 2025 meta-analysis found blocked vs intermixed made no noticeable difference; thresholds unsourced |
| LIS-05 graded strong: mastery only on held-out items | Lively et al. 1993; Uchihara et al. 2025 | partly | Downgraded strong to moderate: measurement inference, not tested |
| LIS-10 basis includes Flege and Bohn 2021 for perception-first | Flege and Bohn 2021 | partly | Grade kept on the other sources; added a note that SLM-r does not support a perception-first order |
| LIS-12 graded strong: 70% of practice on intelligibility-critical items | Munro and Derwing 1995; Levis 2005; Derwing and Munro 2015 | partly | Downgraded strong to moderate: correlational and position-paper basis; 70% unsourced |
| LIS-18 graded strong: 5-step metacognitive cycle on every 60 s task | Vandergrift and Tafaghodtari 2010; Dalman and Plonsky 2022 | partly | Downgraded strong to moderate: one quasi-experiment for this cycle; the meta-analysis is general |
| LIS-21 graded moderate: natural speed default, slowdown, 1.0x mastery | Zhao 1997; Bradlow and Bent 2002; Pellegrino et al. 2011 | partly | Downgraded moderate to weak: only direct evidence is one small weak study |
| LIS-23 graded strong: Spanish captions, never English subtitles on first viewing | Montero Perez et al. 2013; Mitterer and McQueen 2009 | partly | Downgraded strong to moderate: the meta-analysis did not compare L1 subtitles; the ban rests on one study of advanced listeners |
| Other 20 rules (LIS-01, 03, 06 to 09, 11, 13 to 17, 19, 20, 22, 24 to 28): grades consistent with cited findings | Various | confirmed | None |
| Conflicts: "All HVPT evidence uses natural recordings" | Uchihara et al. 2025 | partly | Added note: the meta-analysis codes acoustic-cue-manipulation studies; no TTS-talker study found |
| Not verified: "0.89 belongs to a different meta-analysis's citation" | Lee et al. 2015 abstract; Saito and Plonsky 2019 | unsupported | Corrected in place: 0.89 is Lee et al.'s within-group effect; Saito and Plonsky's 0.89 for Sakai and Moorman caused the mix-up |
| Not verified: Saito and Plonsky cite Sakai and Moorman as d = 0.93 and 0.89 | Saito and Plonsky 2019 | confirmed | None |
| Ambitious idea 2: *¿Qué es esto?* reveals resyllabification *lo-so-tros* | Spanish check | unsupported | Corrected to *que-ses-to* (*lo-so-tros* is *los otros*) |
| Connected speech: *los otros* [lo.ˈso.tɾos], *¿Qué es esto?* [ke.ˈses.to], *mi hermano* [mjeɾ.ˈma.no], *Va a hablar* single [a] | Spanish check | confirmed | None (*qué* also carries stress in careful speech; the fast-speech transcription is acceptable) |
| Stress pairs: *hablo/habló*, *término/termino/terminó*, *papa/papá* (potato is the Latin American word) | Spanish check | confirmed | None |
| *esta casa* vs *está en casa* as a stress example | Spanish check | confirmed | None (correct Spanish, though not a strict minimal pair; *esta/está* is the contrast) |
| Vowels and endings: *bonito/bonita*, *hablo/habla*; English /e/ /o/ glide | Spanish check | confirmed | None |
| Rhotics: *pero/perro*, *caro/carro*, *cero/cerro*, *para/parra*; trill word-initially and after n, l, s (*rosa*, *honra*, *alrededor*, *Israel*) | Spanish check | confirmed | None |
| Approximants: stops after pause or nasal, /d/ also after /l/; *nada* [ˈna.ða], *agua* [ˈa.ɣwa], *la boca* [la.ˈβo.ka], *un vaso* [um.ˈba.so] | Spanish check | confirmed | None |
| Seseo and yeísmo: *casa/caza*, *coser/cocer*, *calló/cayó* homophones in Latin America | Spanish check | confirmed | None |
| Varieties: Rioplatense [ʃ]/[ʒ], *vos tenés*, *¿Vos sabés?*; Caribbean [ˈko.mo eh.ˈtah]; *vosotros tenéis* | Spanish check | confirmed | None |
| Mexican anchors: *¿Mande?*, *¿Qué onda?*, *pa' que*, *'ta bien*; intonation pairs *¿Tienes hambre?* / *Tienes hambre.* | Spanish check | confirmed | None (exact Mexican contours remain in Not verified) |
| Bibliographic details of all 55 source entries (authors, year, title, journal, volume, issue, pages) | Crossref metadata | confirmed | None (Field 2008 is dated 2009 online by CUP; Dalman and Plonsky and Hamada 2020 print years differ from online years, and the entries already say so) |
| 54 DOI links and the MDN URL | doi.org; developer.mozilla.org | confirmed | None (all DOIs return a redirect to the publisher; MDN describes localService true as a local synthesizer) |

## Could not check

- Montero Perez, Van den Noortgate and Desmet (2013): paywalled. The split of 15 listening and 10 vocabulary studies, the null proficiency moderator and the pooled g values were not confirmed.
- Thomson and Derwing (2015): the 63% nativeness figure. Only the abstract was available.
- Levis and Pickering (2004): only a machine-generated summary was reachable, not the abstract or full text.
- Baese-Berk and Samuel (2016): full text not reached. Its findings were confirmed through the authors' own summary in the 2022 paper.
- Pellegrino, Coupé and Marsico (2011): the primary PDF's font encoding could not be decoded, so the exact rates (7.82 and 6.19) rest on several secondary sources quoting the paper's table.
- Flege and Bohn (2021): the chapter text itself was not read. The correction relies on Uchihara, Karas and Thomson's (2024) description of SLM-r as a bidirectional, co-evolving model.
- Vandergrift and Tafaghodtari (2010): the exact stages of the cycle used in the study (relevant to LIS-18's 5-step order) were not checked in the full text.
- Zhao (1997) sample size, and Hardison (2004) sample and session counts: only the abstracts were read.
- The books (Field 2008; Vandergrift and Goh 2012; Derwing and Munro 2015; Kadota 2019): only existence and the publisher descriptions were checked.
- Items the note already lists as unverified (Field's 12-syllable claim, Hamada's dosage handout, Mexican intonation contours, Web Speech recognition behaviour, on-device L2 Spanish ASR accuracy) were not rechecked.
