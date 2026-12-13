# Verification of 14-content-licensing-qa

## Summary

The note holds up well. No source is fabricated. All 64 URLs load, and authors, venues, volumes and pages match Crossref, ACL Anthology or arXiv. Almost every quoted licence phrase was found word for word on the live page, and every Tatoeba, spaCy, LanguageTool and GitHub Pages number matches its source.

The problems are specific:

- One factual error. The note said kaikki.org states no data licence. Its front page says the data is under "the same licenses as Wiktionary - both CC-BY-SA and GFDL". Corrected, and the grade raised from weak to moderate under the note's own convention. The matching "Not verified" item is marked resolved for kaikki.org.
- One wrong Spanish variety rule. CON-20 fails any item with *coche* as a Peninsular marker. Wiktionary labels *coche* "chiefly Spain, Mexico" and notes that Mexico uses it along with *carro*. A hard fail would reject natural Mexican Spanish. A note was added to CON-20 and to the error catalogue row. Note 07 (SYL-20) has the same issue but was outside this check.
- Two misstated numbers. SUBTLEX-ESP frequencies "explained 6% more of the variance" (2% for naming). They did not predict "6% better". Sexist bias was magnified in five of the six LLMs, not all six. Both corrected.
- One rule misreads its source. CON-13 calls wordfreq "subtitle-based", but wordfreq blends seven source types for Spanish. Its README FAQ also asks users not to convert the data to CSV-like files, which matters for a static app that ships rank tables. A note was added to the finding, the matrix row and CON-13.
- Five grades were higher than their evidence. CON-01, CON-03 and CON-04 went from strong to moderate. The legal code requires the attribution elements, but not dump hashes, REUSE metadata, CI gates or a 2-tap reach. CON-24 went from moderate to weak, because Graham et al. screened crowd raters with a significance test, not reviewer recall against a 90% threshold. The ARASAAC finding went from moderate to weak, because the cited page covers Open Classroom resources, not the pictogram set.
- One dead source. The Mozilla Data Collective dataset id for Common Voice 23.0 Spanish returns "Dataset no longer available". It is marked dead, with the current CC0-1.0 Mexican Spanish 26.0 subset given as a replacement. The re-hosting and speaker-identity terms are still in the site's generic download terms.
- Scope notes were added where a finding is used beyond what its study tested: Huang et al. (reasoning tasks only), Malik et al. (English text only), the Llama 3.1 naming clause (only for models that are distributed), the Piper "claude" card (it does list apache-2.0, but for a demo Space), and the LFDA WIPO Lex record (a 2013 amendment decree, not the consolidated law). The 7 June 2023 Wikimedia date is not in the cited CC post, so the Wikimedia Foundation Terms of Use page was added as source 65.
- The Summary listed six LLM failure modes as fact. Only the first two come from studies. A tag says so.

The note fits the user's local-only requirement. LanguageTool runs on localhost, drafting uses local open-weight models, and CON-07 and CON-21 forbid hosted APIs at build time and run time. Only the stage 0 dump download touches the network.

The note was edited in place, with 26 "(verifier: ...)" tags. No finding or rule was deleted, no dash characters were added, and the eight H2 headings are unchanged. Every wiki link resolves to an existing note and heading.

Method: all 64 URLs were fetched with curl and searched for the quoted phrases in the page text. arXiv abstracts were read for all 10 preprints, and the full text was read for Conde et al. (arXiv HTML), Malik et al. (arXiv HTML) and Graham et al. (Cambridge HTML). Crossref was used for DOIs, the Mozilla Data Collective API for Common Voice, and raw files for the Piper model cards, Kokoro VOICES.md, wordfreq README, RLA-ES LICENSE.md, Jehle license.txt and the Llama 3.1 LICENSE. The web search budget ran out after two queries, so later checks used direct fetches only.

## Claims checked

| Claim | Source | Status | Action taken |
|---|---|---|---|
| CC 4.0 credit "in any reasonable manner", including a URI to a resource holding the information | Creative Commons 2013 (legal code) | confirmed | None |
| ShareAlike: "same License Elements, this version or later, or a BY-SA Compatible License"; include or link the licence | Creative Commons 2013 | confirmed | None |
| A collection licence "does not change the license applicable to the original material"; translation is an adaptation, a format change is not; pre-4.0 credit needs the title | Creative Commons FAQ | confirmed | None |
| BY-NC-SA 4.0 adaptations only under BY-NC-SA; GPLv3 one-way compatible, declared 8 October 2015 | CC Compatible Licenses | confirmed | None |
| TASL, a separate attribution page, no licence data only in alt text or metadata | CC Recommended practices | confirmed | None |
| SPDX has CC-BY-2.0, CC-BY-4.0, CC-BY-SA-4.0, CC0-1.0, CC-BY-NC-SA-3.0, OFL-1.1 but no CC BY 2.0 FR | SPDX list 3.29.0 (2026-09-16) | confirmed | None (only CC-BY-NC-SA-2.0-FR exists) |
| REUSE: comment headers, `.license` sidecars, `REUSE.toml`, `LICENSES/` | REUSE spec 3.3 | confirmed | None |
| Tatoeba sentences CC BY 2.0 FR; CC0 subset in per-language files | Tatoeba downloads | confirmed | None |
| Tatoeba licence changes only toward more restrictive terms | Tatoeba terms 6.4 | confirmed | None |
| `sentences_with_audio` fields; an empty licence means no reuse outside Tatoeba; some audio NC, ND or SA | Tatoeba downloads; terms 6.2 and 6.5 | confirmed | None |
| `user_languages`, `users_sentences` (-1, 0, 1, experimental), `sentences_base` | Tatoeba downloads | confirmed | None |
| 447,391 Spanish sentences, 119,428 Spanish audio recordings | Tatoeba stats (fetched 2026-12-13) | confirmed | None |
| Wiktionary dual CC BY-SA 4.0 and GFDL; a conspicuous link meets the GFDL duties | Wiktionary:Copyrights | confirmed | None |
| Wikimedia moved to 4.0 with Terms of Use effective 7 June 2023; older edits stay 3.0 | Creative Commons 2023 | partly | Date not in the CC post; confirmed on the WMF Terms of Use page, added as source 65 |
| Wiktextract expands templates and Lua, English glosses, coverage often matches or exceeds native editions | Ylonen 2022 abstract | confirmed | None |
| kaikki `es-extract.jsonl` about 98 MB compressed | kaikki raw data page (98.4 MB) | confirmed | None |
| kaikki.org states no data licence | kaikki.org front page | unsupported | Corrected; grade weak to moderate; Not verified item marked resolved |
| wiktextract README gives only an MIT code licence | GitHub README | confirmed | None |
| FrequencyWords: CC BY-SA 4.0 content, MIT code, OpenSubtitles 2016 and 2018 | FrequencyWords README | confirmed | None |
| OpenSubtitles2016: 60 languages, 2.6 billion sentences; pages 923 to 929 | Lison and Tiedemann 2016 | confirmed | None |
| SUBTLEX-ESP predicts lexical decision "about 6% better", naming "about 2% better"; 41.5 million words | Cuetos et al. 2011 abstract (Univ. Oviedo portal) | partly | Corrected to "explained 6% (2%) more of the variance" |
| wordfreq data CC BY-SA 4.0; Spanish from Wikipedia, OpenSubtitles 2018, news, Google Books, OSCAR, Twitter, Reddit | wordfreq README | confirmed | Added the README's "no CSV conversion" caveat |
| wordfreq frozen at 2021, note from September 2024, generative AI pollution | Speer 2024 (SUNSET.md) | confirmed | None |
| CON-13 calls wordfreq a subtitle-based list | wordfreq README | unsupported | Corrected in CON-13 |
| Corpus del Español data: not "to anyone else outside of your university or company", "cannot post it on the web" | wordfrequency.info | confirmed | None |
| Basic access: 20 searches, 2,000 KWIC lines a day | corpusdelespanol.org limits | confirmed | None |
| Jehle database: 600+ verbs, 11,000+ combinations, CC BY-NC-SA 3.0 | ghidinelli repo, license.txt | confirmed | None |
| verbecc LGPL-3.0, XML templates, ML at 99% accuracy (claim), vosotros and voseo | verbecc README | confirmed | None |
| mlconjug3 MIT, conjugates made-up verbs | mlconjug3 README | confirmed | None |
| es_core_news_sm GPL-3.0, AnCora and WikiNER, lemma 96.31, POS 98.13, morph 97.72; 1 lemma in 27 wrong | spaCy release notes | confirmed | None |
| RLA-ES dictionaries, es_MX, GPL 3+, LGPL 3+ or MPL 1.1+ | RLA-ES LICENSE.md | confirmed | None |
| OpenMoji CC BY-SA 4.0, commercial use, suggested credit, SA on changes, fonts beta | OpenMoji FAQ | confirmed | None |
| Twemoji graphics CC BY 4.0, code MIT, credit in README, About or footer | jdecked/twemoji README | confirmed | None |
| Noto Emoji: images mostly Apache 2.0, fonts OFL 1.1, flags public domain or exempt | noto-emoji README | confirmed | None |
| Fluent Emoji MIT | fluentui-emoji repo | confirmed | None |
| ARASAAC BY-NC-SA, "within any product or publication for commercial purposes", Sergio Palao, Government of Aragón | ARASAAC Aula Abierta terms | partly | Quote confirmed, but the page covers Open Classroom resources and Palao appears only in secondary documents; downgraded moderate to weak |
| Commons: licence per file page, no warranty, personality rights | Commons reuse page | confirmed | None |
| Common Voice "largest audio corpus in the public domain", crowd-sourced recording and validation | Ardila et al. 2020 abstract | confirmed | None (claim dates from 2019 to 2020) |
| Common Voice Spanish CC0, no speaker identification, 23.0 datasheet forbids re-hosting | Mozilla Foundation 2025 (MDC) | unreachable | Dataset id withdrawn; URL marked dead with the 26.0 Mexican Spanish replacement; generic MDC terms confirm both clauses |
| Lingua Libre records words and phrases, CC BY-SA 4.0 on Commons | Wikipedia | confirmed | None (secondary, already weak) |
| Piper es_MX "ald": Unlicense dataset, fine-tuned from a CC0 base | Piper model card | confirmed | None |
| Piper es_MX "claude" names only a Hugging Face Space | Piper model card | partly | Noted the card's apache-2.0 field and that a Space is not a dataset |
| Kokoro-82M Apache 2.0, 3 Spanish voices, "may be absent or thin" | Kokoro card, VOICES.md | confirmed | None |
| MMS-TTS Spanish CC BY-NC 4.0 | facebook/mms-tts-spa card | confirmed | None |
| 1930 works entered US public domain 1 January 2026; authors Jenkins and Boyle | Duke CSPD 2026 | confirmed | None |
| Mexico LFDA art. 29: life plus 100 years | WIPO Lex record 3094 | partly | Confirmed; noted the record is the 2013 amendment decree showing the 2003 text |
| Gutenberg: stripped text is "unrestricted by U.S. intellectual property law"; trademark needs verbatim copies | Project Gutenberg licence | confirmed | None |
| LibriVox public domain in the USA "but not necessarily in other countries" | LibriVox | confirmed | None |
| VOA-exclusive material public domain; AP, AFP, Reuters not | VOA terms | confirmed | None |
| Pages: site 1 GB, repo 1 GB recommended, 100 GB a month soft bandwidth, no business or SaaS | GitHub docs | confirmed | None |
| 32 kbit/s Opus is 14.4 MB an hour; about 60 hours in 900 MB | Arithmetic | confirmed | None (62.5 hours) |
| Llama 3.1: "Built with Llama"; derived model names start with "Llama" | Llama 3.1 LICENSE | partly | Added that both clauses depend on distribution |
| Qwen2.5-7B-Instruct Apache 2.0, Spanish among 29+ languages | Qwen model card | confirmed | None |
| Memorization grows log-linearly with capacity, duplication and prompt length | Carlini et al. 2022 abstract | confirmed | None |
| USCO Part 2 published 29 January 2025 | copyright.gov/ai | confirmed | None |
| Conde et al.: 100 random words from an ~84,000-word dictionary (DEA), 12 models, best 66%, most under 50%, use best 25%, most under 10%, one expert rater | Conde et al. 2024 full text | confirmed | None |
| ChatGPT fewer distinct words, lower richness, "very preliminary" | Reviriego et al. 2024 abstract | confirmed | None |
| Six LLMs: narrower vocabulary, less varied sentence length, more auxiliaries and pronouns, amplified sexist bias | Muñoz-Ortiz et al. 2024 abstract | partly | Corrected to five of six for sexist bias |
| Prompting gap between GPT-4 and open 7B models; fine-tuning plus RL closes it | Malik et al. 2024 abstract and full text | confirmed | Added scope: English only |
| LLMs "struggle to self-correct" without external feedback; performance can drop | Huang et al. 2024 abstract | confirmed | Added scope: reasoning tasks |
| Self-recognition at non-trivial accuracy, linear correlation with self-preference | Panickssery et al. 2024 abstract | confirmed | None |
| LLM judges over 80% agreement, same as human-human; position, verbosity, self-enhancement biases | Zheng et al. 2023 abstract | confirmed | None |
| GEMBA works only with GPT-3.5 and larger; GEMBA-MQM relies on GPT-4, caution in academic use | Kocmi and Federmann 2023a, 2023b | confirmed | None |
| Expert MQM with document context ranks systems differently from crowd, prefers human output; embedding metrics can beat the crowd | Freitag et al. 2021 (arXiv abstract) | confirmed | None |
| MQM error typology | Lommel et al. 2014 (Tradumàtica 12, 455 to 463) | confirmed | None |
| Degraded and repeated items; raters failing at p < 0.05 discarded | Graham et al. 2017 full text | confirmed | None |
| LanguageTool LGPL 2.1+, localhost unless `--public`, `/v2/check` | LT HTTP server docs, repo | confirmed | None |
| LT 6.6 (2025-03-27) Spanish: 1,644 XML, 23 Java, spell check, 5 confusion pairs, voseo only; 6.8 snapshot 1,681 rules | LT languages page; rule list | confirmed | None |
| `ngrams-es-20150915.zip` about 1.7 GB enables confusion detection | LT n-gram page and download index (1,724,041,515 bytes) | confirmed | None |
| Bibliographic details of all cited papers | Crossref, ACL Anthology, arXiv | confirmed | None |
| All 64 URLs resolve | Direct fetch | partly | 63 load (MIT Press blocks bots, DOI fine); MDC dataset dead and marked |
| CON-01 graded strong | Creative Commons 2013; n.d.a | partly | Downgraded strong to moderate |
| CON-03 graded strong | FSFE n.d.; Creative Commons 2013 | partly | Downgraded strong to moderate |
| CON-04 graded strong | Creative Commons 2013; n.d.a | partly | Downgraded strong to moderate |
| CON-24 thresholds (5%, 10 items, 5 categories, 90%) | Graham et al. 2017 | unsupported | Downgraded moderate to weak |
| CON-20 lists *coche* as a Peninsular marker | Wiktionary "coche" | unsupported | Note added to CON-20 and catalogue row |
| CON-02 and CON-06 graded strong | Legal code, Compatible Licenses, Tatoeba | confirmed | None |
| Other 23 rules: grades fit the cited findings | Various | confirmed | None |
| Summary: six LLM failure modes stated as fact | Findings (only Conde, Reviriego, Muñoz-Ortiz are studies) | partly | Tag added |
| Error catalogue: 15 faulty and corrected pairs, accents, ¿ ¡, gender, number format | Spanish check | confirmed | *coche* caveat added; *camión* noted for Mexican city bus |
| Notes: Mexican number format, preterite preference, *solo* and demonstratives without accent (Ortografía 2010), *el agua fría*, *ustedes* only | Spanish check | confirmed | None |
| Passing item: "¿Me pasas la sal, por favor?" / "Claro, aquí tienes." | Spanish check | confirmed | None |
| Wiki links point to existing notes and headings; VOC-21 covers calques | Vault files | confirmed | None |

## Could not check

- Cuetos et al. (2011) full text: the PDF fonts are custom-encoded and no PDF tool was installed. The figures rest on the abstract quoted by the University of Oviedo research portal and a search excerpt.
- The Common Voice 23.0 Spanish datasheet itself: the dataset was withdrawn. Only the generic MDC download terms and the 26.0 subset metadata were read. The hours and speaker figures under "Not verified" were not checked.
- The ARASAAC pictogram terms page (arasaac.org/terms-of-use): it returned no readable text. The Sergio Palao credit was seen only in secondary documents in search results.
- The Diccionario del español de México entry for *coche*: blocked by a Cloudflare challenge. The correction rests on English Wiktionary's labels and usage note.
- Ambitious idea 2's claim that BY material may go into BY-SA works: the CC FAQ passage was not found in the fetched text. It is standard CC guidance, but it was not checked here.
- Lingua Libre's own licence page and current status: only the Wikipedia article was read.
- The web search budget ran out after two queries. Everything after that used direct fetches of the cited pages only.
- Items the note already lists as unverified were not rechecked, except the kaikki.org licence (now resolved). This includes the PCIC rights notice, CEFR reproduction terms, children's libraries, FreeLing and AnCora licences, xCOMET and CometKiwi licences, and LanguageTool precision on Mexican usage.
- Note 07 (SYL-20 and its variety table) also treats *coche* as Peninsular. It was outside this check and was not edited.
