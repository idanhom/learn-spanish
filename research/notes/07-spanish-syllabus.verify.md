# Verification of 07-spanish-syllabus

## Summary

Most of [[07-spanish-syllabus|the note]] is accurate. All 16 DOIs resolve, and Crossref gives the same authors, titles, journals, volumes, pages and years. No source is fabricated. Each quoted CEFR descriptor appears word for word at the stated level of the Companion Volume. Each PCIC level placement, function code and Latin American flag that was checked matches the live Centro Virtual Cervantes pages. The DPD seseo, yeísmo and voseo statements match the online entries. The Milton, Nation, Bryfonski and McKay, Norris and Ortega, Spada and Tomita, Salaberry and FSI numbers are all correct.

The problems are in a few rules and details:

- **SYL-20** listed *billete* and *coche* as Peninsular words that may appear only as tagged variants. DAMER contradicts this. It gives *billete* as the ordinary word for money or a banknote in Mexico and most of Latin America. Its Mexican entries *coche de sitio* and *coche libre* show *coche* in Mexican use. DAMER also tags neither *manejar* nor *boleto* for Mexico. SYL-20 is now moderate (was strong).
- **SYL-05 and SYL-15** were graded strong, but their sources do not test the specific teaching steps the rules prescribe. Both are now moderate.
- **Finding 15** said the reversed tilde rules predict stress "for every word". That is false for agudas ending in a consonant plus -s, such as *robots* and *tictacs*. The note's three-step reading rule had the same gap. Both are corrected.
- **Source 18** cites the 2005 DPD. The online text read is the 2.ª edición (2025). The optional tilde on *solo* and the demonstratives, which Finding 16 states, comes from the RAE's 2023 clarification.
- **SYL-17** cites Salaberry (1999) for teaching end-point verbs first. Salaberry found that lexical aspect had minimal effect at the lowest level, so the study does not support that order. A verifier note was added and the rule stays weak.
- **Smaller fixes:** DAMER country lists (*guagua*, *carro*, *chévere*, *coger*), the PCIC areas that keep the ll/y distinction, the scope of the CV's 2014 to 2017 project, Milton's Hungarian exception, and one model sentence (*tacos al pastor*).

The note follows the project's local-only rule. Its ideas use a local build script, an on-device recogniser, and audio made locally or recorded with consenting speakers. Nothing in it calls Azure or any other hosted API.

The note was edited in place. Every change carries a "(verifier: ...)" tag. No finding or rule was deleted, the eight H2 headings are unchanged, and the note contains no em or en dashes.

Method: Crossref and OpenAlex records for every DOI. Full texts read: the CEFR Companion Volume PDF, Milton (2010), Hulstijn (2007, University of Amsterdam repository) and Martínez-Celdrán et al. (2003, Cambridge open access). PCIC pages (grammar, pronunciation, functions and notions), DPD entries, DAMER entries, the Instituto Cervantes exam pages and the FSI page were all fetched live on 12 December 2026. The PCIC tables were parsed by column (the HTML `headers` attribute) so that A1, A2, B1 and B2 placements could be told apart.

## Claims checked

| Claim | Source | Status | Action taken |
|---|---|---|---|
| 16 DOIs resolve; authors, titles, journals, volumes, issues, pages and years correct | Crossref records | confirmed | None |
| Finding 1: drafting, 32 teacher workshops, Rasch scaling of 250 teachers each rating 10 learners | CV text (description of the original project) | confirmed | None |
| Finding 1: 1994 English difficulty estimates stable in the 1995 French, German and English round | North and Schneider 1998 abstract | confirmed | None |
| Finding 1: 2020 additions validated in a 2014 to 2017 project | CV ("2014-17 project to develop descriptors for mediation"; signing scales from a separate SNSF project) | partly | Corrected to "most of", verifier note |
| Finding 2: descriptors placed "at the first level at which ..."; level "not ... exclusive or mandatory" | CV | confirmed | None |
| Finding 3: Overall oral interaction A1, A2, B1 quotes; B1+ "explain why something is a problem" | CV | confirmed | None |
| Finding 4: Overall oral production A1, A2, B1 quotes | CV | confirmed | None |
| Finding 5: Obtaining goods and services A1, A2, B1 quotes | CV | confirmed | None |
| Finding 6: phonological control A1 and B1 quotes; 2001 phonology scale "least successful" | CV | confirmed | None |
| Finding 7: research in English, French and German shows inaccuracy rising around B1; B1 accuracy quote | CV | confirmed | None |
| Finding 8: critics call for firmer empirical grounding (Hulstijn) | Hulstijn 2007 full text | confirmed | Verifier note with quote |
| Finding 8: same claim for Alderson 2007 | No abstract indexed, no open-access copy | unreachable | Stated in the note that it is still unread |
| Finding 9: English and 12 other orthographies; most children accurate and fluent in year 1; English more than twice as slow | Seymour et al. 2003 abstract | confirmed | None |
| Finding 10: transparent orthography enhanced nonword pronunciation (Turkish and Australian English speakers, Spanish and Irish items) | Erdener and Burnham 2005 abstract | confirmed | None; the abstract does not state participant age |
| Finding 11: n = 20 naive English speakers; orthography raised both target and approximant rhotics | Rafat 2015 abstract | confirmed | None |
| Finding 12: "a review" reports help, hindrance or no effect | Bassetti et al. 2015 (a 6-page special-issue introduction) | partly | Verifier note on source type; grade kept |
| Finding 13: casa/caza and calló/cayó homophones under seseo and yeísmo | DPD seseo and yeísmo | confirmed | None |
| Finding 14: five vowels, "claridad y precisión" | PCIC Pronunciación A1-A2; Martínez-Celdrán et al. 2003 | confirmed | None |
| Finding 15: agudas, llanas, esdrújulas tilde rules; final -y as consonant | DPD tilde 1.2.1 to 1.2.3 | confirmed | None |
| Finding 15: reversed rules predict stress "for every word" | DPD tilde 1.2.1 (robots, tictacs, zigzags take no tilde) | partly | Corrected to "nearly every word", exception named |
| Finding 15: caso vs casó in PCIC A1-A2 | PCIC Pronunciación A1-A2 | confirmed | None |
| Finding 16: diacritic tilde pairs; solo and demonstratives without tilde, optional only where the writer sees ambiguity | DPD tilde 3.3 and 3.4 (2.ª edición online); [RAE note on solo, 2023](https://www.rae.es/noticia/nota-informativa-sobre-la-tilde-en-solo) | confirmed | Verifier note: rule is from the 2.ª edición, not 2005 |
| Finding 17: tap and trill contrast; trill word-initially and after l, n, s | Martínez-Celdrán et al. 2003 full text | confirmed | None |
| Finding 18: /b d g/ stops after pause or nasal, /d/ also after lateral, approximants elsewhere | Martínez-Celdrán et al. 2003 full text | confirmed | None |
| Finding 19: sinalefa example *vivo en Málaga*; *voy a estudiar* as one unit | PCIC Pronunciación A1-A2 5.3 | confirmed | None |
| Finding 20: cadencia, anticadencia (4 or 5 semitones), suspensión; example pairs; Latin American intonation "rica en variantes" | PCIC Pronunciación A1-A2 2.2 and 2.3 | confirmed | None |
| Finding 21: seseo "general en toda Hispanoamérica"; yeísmo "prácticamente general entre los jóvenes" | DPD seseo and yeísmo | confirmed | None |
| Finding 21: ll/y distinction kept mainly in Andean areas and Paraguay | PCIC Pronunciación A1-A2 (also lists Chile except Chiloé, parts of Uruguay and Argentina) | partly | Corrected |
| Finding 22: ustedes as the only plural in Latin America, flagged by PCIC | PCIC Gramática A1 (7.1) | confirmed | None |
| Finding 23: voseo geography, Río de la Plata forms, no irregular imperatives, voseo "carece de prestigio" in Mexico | DPD voseo 2.1.2.5, 2.3, 2.4.1 | confirmed | None |
| Finding 24: present perfect becoming the default perfective in Peninsular, not Mexican, Spanish | Schwenter and Torres Cacoullos 2008 abstract | confirmed | None |
| Finding 25: Latin American flags on future, -ré for probability, temporal conditional, -ra over -se; golpiar even in educated Mexican speech | PCIC Gramática B1-B2 9.1.4, 9.1.5, 9.2.2; PCIC Pronunciación B1-B2 5.1.3 | confirmed | None |
| Finding 26: camión, colectivo, celular, padre, ahorita senses and countries | DAMER entries | confirmed | None |
| Finding 26: guagua = bus countries | DAMER (also western Guatemala) | partly | Corrected |
| Finding 26: carro = car countries | DAMER (sense 1 omits Costa Rica; sense 2 covers all of Mexico) | partly | Corrected |
| Finding 26: chévere countries | DAMER (also Ecuador, Peru, Bolivia) | partly | Corrected |
| Finding 26: coger vulgar in Mexico, "most of" Central America, Venezuela, Argentina, Uruguay | DAMER (all six Central American countries plus the Dominican Republic; Bolivia rare and taboo) | partly | Corrected |
| Finding 27: manejar and boleto carry no Mexico tag | DAMER | confirmed | None |
| Finding 28: PCIC notions use móvil, ordenador, zumo, patata, billete without flags; grammar follows "la variedad septentrional del español de España" | PCIC Nociones específicas A1-A2; Gramática introduction | confirmed | None |
| Finding 29: verb tense placement A1, A2, B1, B2 | PCIC Gramática A1-A2 and B1-B2, parsed by column | confirmed | None |
| Finding 30: 6 function groups; 5.4 Presentar a alguien; 20 notion areas | PCIC Funciones and Nociones específicas | confirmed | None |
| Finding 31: Me gustaría + inf. at A2; *No creo que tengas razón* and *Me alegro de que estés bien* at B1; formula to low-scope pattern to construction | PCIC Funciones A1-A2 and B1-B2; Ellis 2002 abstract | confirmed | None |
| Finding 32: DELE A1 to C2; SIELE A1 to C1 by computer; four promoters; "distintas variedades lingüísticas"; four tests | cervantes.org Exámenes and SIELE pages | confirmed | None |
| Finding 33: 52 studies, d = 0.93 | Bryfonski and McKay 2019 abstract | confirmed | None |
| Finding 34: 49 studies, large durable gains; 41 studies, simple and complex features, spontaneous use | Norris and Ortega 2000; Spada and Tomita 2010 abstracts | confirmed | None |
| Finding 35: processing instruction improved comprehension and production, traditional only production | VanPatten and Cadierno 1993 abstract | confirmed | None; the abstract does not name the Spanish object pronoun structure |
| Finding 36: 20 L1 English learners; lexical aspect minimal at lowest level, growing with development | Salaberry 1999 abstract (OpenAlex) | confirmed | None |
| Finding 37: XLex A1 below 1500, A2 1500 to 2500, B1 2750 to 3250; B1 means 3135 to 3338 vs 2194 to 2422 | Milton 2010 Tables 5 and 6 | confirmed | None |
| Finding 37: size explains 60 to 70% of level variance | Milton 2010 ("with the exception of the Hungarian data") | partly | Verifier note |
| Finding 38: 6000 to 7000 word families at 98% coverage for spoken English | Nation 2006 abstract | confirmed | None |
| Finding 39: Spanish 30 weeks, 23 class plus 17 self-study hours a week, integrated ILR 3 (S+L) | Live FSI page (redirects to the new state.gov path) | confirmed | None |
| Summary: "no Spanish figure exists" for B1 vocabulary size | Milton 2010 (no Spanish data; no wider search made) | unsupported | Verifier note |
| Milestone PCIC function codes (27 codes from 1.1 to 6.13) | PCIC Funciones A1-A2 index | confirmed | None |
| Milestone CEFR anchors (Pre-A1 greet, A1 describe themselves, A2 invitations, A2 pastimes, A2 point out a problem, B1 feelings, B1 complaint, B1 unpredictable occurrences) | CV | confirmed | None |
| PCIC adaptations: vosotros at A1, present perfect at A2 with hoy, ir a at A2, synthetic future at B1, imperfect subjunctive at B2 | PCIC Gramática | confirmed | None |
| PCIC adaptations: billete replaced by boleto | DAMER billete (money or banknote, Mexico and most countries) | partly | Restricted to the ticket sense |
| SYL-05 graded strong | DPD and PCIC describe the rule; no learning study cited | partly | Downgraded from strong to moderate |
| SYL-15 graded strong | Norris and Ortega 2000; Spada and Tomita 2010 (support explicit teaching, not the 150-word, 3-example, input-first specifics) | partly | Downgraded from strong to moderate |
| SYL-17 basis: end-point verbs first | Salaberry 1999 abstract (lexical aspect minimal at lowest level) | unsupported | Verifier note; grade already weak |
| SYL-20 graded strong; coche and billete variant-only | DAMER billete, coche, manejar, boleto | partly | Downgraded from strong to moderate, verifier note |
| Reading stress step 2 (no accent, vowel, -n or -s: penultimate) | DPD tilde 1.2.1 | partly | Exception for robots-type words added |
| Spanish examples: accents, ¿ ¡, usted and tú forms, preterite and present perfect use, voseo forms | Manual review against DPD and PCIC | confirmed | None, except the next row |
| M2 example *dos tacos de pastor* | Manual review (dish name is tacos al pastor) | partly | Corrected |
| Regional starter table: camión, guagua, colectivo, padre, chévere, pibe, ahorita | DAMER | confirmed | None |
| Source 18 dated 2005 | rae.es/dpd pages marked "2.ª edición"; [El Debate, 13 February 2025](https://www.eldebate.com/cultura/20250213/rae-publica-segunda-edicion-diccionario-panhispanico-dudas_269979.html) | partly | Edition and year corrected in a verifier note |
| Not verified: Rafat 2016, Language Learning Journal 44(2) | Crossref (pp. 197-213, doi 10.1080/09571736.2013.784346) | confirmed | Details added |
| Not verified: Seymour et al. per-language figures (about 95% vs 34%) | Seymour 2005 handbook chapter ([Pitt copy](https://sites.pitt.edu/~perfetti/PDF/Seymour.pdf)) | partly | Verifier note |
| Prieto and Roseano 2010, Lincom Europa; atlas URL | OpenAlex record and book reviews; atlas page live | confirmed | None |
| Source URLs (CV, Milton, PCIC index, DAMER, DPD, SIELE, FSI, atlas) | Direct fetch, HTTP 200 (FSI via redirect) | confirmed | None |
| Wiki links to notes 03, 05, 06, 12, 13, 14, 15 and LIS-27 | Local notes | confirmed | None |
| Local-only constraint (no Azure or hosted API) | Project CLAUDE.md; note's ideas 1, 4 and 8 | confirmed | None |

## Could not check

- **Alderson (2007):** no abstract is indexed and no open-access copy was found, so its argument is still unread.
- **Full texts of Bryfonski and McKay (2019), Norris and Ortega (2000), Spada and Tomita (2010), VanPatten and Cadierno (1993), Salaberry (1999), Schwenter and Torres Cacoullos (2008), Erdener and Burnham (2005) and Rafat (2015):** only abstracts were read. Participant age in Erdener and Burnham, and the target structure in VanPatten and Cadierno, are not stated in the abstracts.
- **Seymour et al. (2003) Spanish-only word reading percentage:** only the group summary in Seymour's 2005 chapter was seen.
- **The 2005 first-edition DPD wording on *solo*:** not seen, so the note says only that the current wording comes from the 2.ª edición and the 2023 clarification.
- ***Jugo*, *chido*, *lana* and Colombian *bus*:** DAMER has no "juice" sense for *jugo*, because that sense is general Spanish, so DAMER cannot settle the *zumo* vs *jugo* default.
- **Whether *coche* is the usual word in central Mexico:** DAMER only shows it in Mexican compounds. A native reviewer should decide.
- **DELE A2 and B1 formats and any PCIC basis for DELE specifications:** the Instituto Cervantes exam site is under maintenance and the DELE pages show only dates.
- **Licence terms for reusing CEFR descriptor text:** not checked, as the note itself says.
- **Mexican intonation contours and Mexican realisations of /b d g/:** no Mexico-specific source was read.
