# Athena's world — lessons

Project lessons, from the schematic and the current code.

- **Price by play time, not by number.** About 10 credits is 5 minutes of questions. New shop things follow the tiers above `SHOPS` in `content.js`.
- **Job content has two copies.** `file://` play needs it in `content.js`; `bank/jobs_round1.json` is the source. Compare them after any edit.
- **Saves are shared across versions.** V1 and V2 each keep the fields they don't use (`legacy` in `index.html`). Keep that when changing the save shape.
- **Room ids, not list position.** 2.0.0 saved rooms as a list; `V2_ROOM_IDS` still converts it. Keep new save data keyed by id.
- **Audio is made ahead of time.** `tools/make_audio.py` builds the clips; model files stay outside the repo.
- **Check quiz content by reading it, too.** The 2.2.5 review found wrong or unclear questions that a check of answers against choices would not catch.

General 3-D lessons (cut-away camera, toon shading, vendoring Three.js) are in the nursery's `04 AI/lessons_pool.md`, under "3-D toy worlds".

## From V3 (2027-01-01)

- **An archive that shares a save must keep what it does not know.** V2 dropped unknown bag things and placed things, so opening it would have removed V3 rewards. Patch the old version before freezing it, then test new → old → new.
- **Give parallel builders one contract.** Four agents built four parts at once without clashes: one short contract (`sections/CONTRACT.md`), a working stub for each part, and separate files.
- **Rebuilding the 3-D world empties it.** After `World3D.showPlace()`, call `World3D.sync()`. A new drawing emptied the room until this was added.
- **Keep the child's drawing as strokes.** Whole-number points, thinned, fit in the save and repaint at any size. An image does not belong there.
- **Generate puzzles, then solve them with other code.** The breakfast clues were checked by a separate solver that reads the sentences.
- **Send totals, not steps.** Each device sends its running total for the day and area, so a repeat never counts twice.
- **Test saves over http.** In headless Chromium, `file://` pages sometimes came back from a reload with empty storage (3 of 16 tries; 0 of 16 over http).
- **One class name, two looks.** `.mini` was both the front-page picture and the ✖ in settings, and the ✖ grew to fill the drawer.
- **Look before the first upload.** A save made while the first cloud read was still on its way carried a newer time and won, so an old or empty device could replace the family's game. Now nothing goes up for a player until their cloud copy has been read once, and the compare uses the time from before this visit. Two games that never met: ask.
- **Have someone else review what several people built.** The builders' own tests all passed; a separate reviewer then found eight real bugs, mostly where the parts meet (saving, leaving, switching player).

## From the island (3.1.0, 2027-01-01)

- **Put new kinds of data where old versions already pass it on.** Old versions rebuild `world.rooms` from the rooms they know, so a bought room there would vanish. `v3` is copied as a whole, so bought places live in `v3.away`.
- **A bought place is not a step in the story.** Keep it in its own list, or "finish all the places" would start to need it.
- **After a big change, scroll to what changed.** On a portrait iPad the buy button is far below the 3-D world, so the new island was off the screen.

## From the boat (3.2.0, 2027-01-01)

- **Show the cause and the effect on one screen.** The Sail button and the chart did not fit together, so the boat could move out of sight. Side by side on wide screens; on tall ones, scroll the chart back before the boat moves.
- **Let the wrong idea run.** "North" can be planned on the windy trip. The sail flaps, and the message says why. That teaches more than a greyed-out button.
- **Pay when the work is done, not when the last button is tapped.** Closing the page before "Land on the island" would have lost the prize, so opening the chart again gives it.
- **Move the sea, not the boat.** Rocking the whole scene would shift the walls and floor that taps are measured against.

## From the RV homes (3.3.0, 2027-01-01)

- **Give the room its own shape.** Rooms were square everywhere. Two numbers (`hx`, `hz`) and two small helpers (`along`, `reach`) made long rooms, and the old rooms did not change.
- **Test taps with worked-out positions.** Guessed points on the screen missed the ends of a long room. Turning a room position into a screen position with the camera's own numbers checks the whole path.
- **Say when help is not possible.** The packing helper solves from where the child is now. If that cannot work, it says to take something out, not just "try again".
- **Use the real thing's own ideas.** An RV grows with slide-outs, and its sofa is also its bed. The game's rules got better by copying them.

## From the road trip (3.4.0, 2027-01-01)

- **Keep a new setting beside the old data.** Where an RV is parked sits next to its rooms in `v3.away`, which 3.3.0 already passed on untouched.
- **A test selector for a word can match the version log.** `text=Leave it` found a hidden log line. Aim selectors inside the part being tested.
- **A panel in a centred grid takes the width of its text.** The road picture changed size between screens until it got a width of its own.
