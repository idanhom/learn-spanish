# learn-spanish rules

- The target is Latin American Spanish (neutral, Mexican-based): ustedes, seseo, es-MX or es-419 voices. Vosotros and voseo appear only in recognition items, tagged as variants.
- The research in `research/` is the source of truth for design decisions. A feature or content rule that contradicts a design rule in `research/notes/` needs a recorded reason in `research/00-synthesis.md`.
- Never use em dashes or en dashes in prose or in app content.
- Markdown links between notes are Obsidian wiki links: `[[05-vocabulary-chunks#Design rules|label]]`. Every note keeps the standard H2 headings so these links resolve.
- Spanish in the app must pass the skill's `spanish-reviewer` and `pedagogy-reviewer` gates before it ships.
- Everything is local. No cloud APIs at build time or run time: no Azure, Google Cloud, OpenAI, Anthropic or other hosted TTS, speech recognition or LLM, and no models loaded from a CDN. Audio is generated on this machine with open TTS models, or synthesized on the learner's device with voices whose `localService` is true. Speech recognition, pronunciation scoring and any conversation model run on the learner's device, with model files served from the app's own origin.
- The app collects no personal data and works offline.
