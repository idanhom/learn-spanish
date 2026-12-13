# Audio model card

Every clip in this folder was synthesized on the developer machine. No cloud service was used.

- Engine: Kokoro-82M (https://huggingface.co/hexgrad/Kokoro-82M), weights licensed Apache-2.0, run with kokoro-onnx 0.6.1.
- Model file SHA-256: `7d5df8ecf7d4b1878015a32686053fd0eebe2bc377234608764cc0ef3636a6c5`.
- Phonemizer: espeak-ng `es-419` for Latin American voices (seseo and yeísmo), `es` only for items tagged es-ES.
- Format: Opus mono 24 kbps in WebM, RMS normalised, file names hash the text, voice and settings.

| Voice | Recipe | Status |
|---|---|---|
| v-lupe | ef_dora 1.0 | audit_pending |
| v-mariana | ef_dora 0.85, em_alex 0.15 | audit_pending |
| v-sofia | ef_dora 0.9, em_santa 0.1 | audit_pending |
| v-beto | em_alex 1.0 | audit_pending |
| v-ernesto | em_alex 0.8, em_santa 0.2 | audit_pending |
| v-tomas | em_alex 0.9, ef_dora 0.1 | audit_pending |
| v-tere | ef_dora 0.85, em_santa 0.15 | audit_pending |
| v-learner | em_alex 0.6, ef_dora 0.4 | audit_pending |
| v-guest-f | ef_dora 0.9, em_alex 0.1 | audit_pending |
| v-guest-m | em_alex 0.9, em_santa 0.1 | audit_pending |
