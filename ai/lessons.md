# Athena's world — lessons

Project lessons, from the schematic and the current code.

- **Price by play time, not by number.** About 10 credits is 5 minutes of questions. New shop things follow the tiers above `SHOPS` in `content.js`.
- **Job content has two copies.** `file://` play needs it in `content.js`; `bank/jobs_round1.json` is the source. Compare them after any edit.
- **Saves are shared across versions.** V1 and V2 each keep the fields they don't use (`legacy` in `index.html`). Keep that when changing the save shape.
- **Room ids, not list position.** 2.0.0 saved rooms as a list; `V2_ROOM_IDS` still converts it. Keep new save data keyed by id.
- **Audio is made ahead of time.** `tools/make_audio.py` builds the clips; model files stay outside the repo.
- **Check quiz content by reading it, too.** The 2.2.5 review found wrong or unclear questions that a check of answers against choices would not catch.

General 3-D lessons (cut-away camera, toon shading, vendoring Three.js) are in the nursery's `04 AI/lessons_pool.md`, under "3-D toy worlds".
