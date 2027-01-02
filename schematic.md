# Athena's world — Schematic

**Status:** V3 (3.0.0): Family life, Making friends, Exploring the world and a play tracker (see `ai/brief.md` and `convo/convo v1.1.md`). Home decor is a 3-D world with places, players and an outside view. Partly tested on iPad (2.0.0); V3 not yet.
**Owner:** Jimmy
**Platform:** iPad web app, landscape first (portrait stacks the room above the buttons)
**Conversations:** `convo/convo v0.1.md` (questions), `convo/convo v0.2.md` (visibility answers), `convo/convo v0.3.md` (purpose, MVP, assumptions), `convo/convo v0.4.md` (five houses, ready pop-up, open questions)

## Purpose

A decorating game. Athena picks who a house or workplace is for, then decorates a blank white room with things like a bed, a window, a picture, a sofa and a plant. When a house is finished she moves on to the next one.

## How it plays

> **Historical (V1).** V2 replaces the flat room, the five houses and the emoji things: see "V2: the 3-D home" and "Players, places and the outside". Current state: `ai/brief.md`.

- **Left:** the white room. Walls above the line, floor below. A line of hint text sits above it.
- **Right:** "Who is it for?" buttons (locked houses show 🔒, finished ones ⭐). Under it, "Decorate" buttons for the things the chosen house needs (✓ once placed), then ↩️ Undo.
- **Gear ⚙️ (lower right):** sound on or off, and "Empty this house".
- **Placing:** tap a decoration and it appears up top. Tap the room and it moves there straight away. Tap a placed thing to pick it up, tap the room to move it, or tap it again to put it down where it is.
- **Wall things (window, picture)** stay on the wall. **Floor things (bed, sofa, plant)** stay on the floor.
- **Finishing:** when all the listed things are placed, a celebration card appears and the next house unlocks.
- **Five houses** (v0.4.0): Athena's cottage 🏡, Beach hut 🏖️, Treehouse 🌳, City flat 🏙️, Farmhouse 🚜. Each has its own list of things. The workplace shop is no longer a house.
- **Ready pop-up:** after the fifth house, "Are you ready for the next experience?" **Yes** opens Retail therapy (a placeholder screen for now). **Not yet** shows a **Replay** button, which starts again at the first house. Everything decorated stays.
- **Assets** are emoji only (no image files): 4 wall things and 10 floor things, listed in the script.

## Settings, notes and version

- **⚙️ (lower right)** opens the Settings drawer: Sound on or off, "Empty this house", Show errors, Notes for improvement, and About (version and changelog). Follows `02 Refs/Skills/settings_gear.md`.
- **Show errors** is off by default. Errors are always recorded, and turning the switch on shows the bottom panel with any that already happened.
- **Notes for improvement** save on this device only, under `athena.notes`. Each note records the house and the thing picked (for example "Athena's house · bed"), the time and the version. Copy notes puts them on the clipboard. Nothing is sent anywhere. Follows `02 Refs/Skills/feedback_notes.md`.
- **Version** is `VERSION` at the top of the script. Add a line to the changelog in the drawer when it changes.
- **Family sign-in:** the drawer has the family email and password. Signed in, the saved game (unlocked houses and rooms) and the notes go to the Family project's database (`athena_saves`, `athena_notes`). Signed out, everything stays on this device.
- **Sync pill** (top of the play area): `💾 this device`, `☁️ synced`, `☁️ syncing…`, `⚠️ check`. Check database lists each table in the drawer.
- Settings are kept on the device only. The publishable key is in the script; the service-role key is never used.
- The SQL lives in `supabase/`: `test_001` (rolled back, run first), `001_athena_family` (the tables), `verify_001` (read-only, paste the result back). Applied to the Family project on 2026-11-08.

## Prices by time (2.2.0)

- About 10 credits is 5 minutes of questions, enough for two small things. Small things 3–5, furniture 8–12, special beds 14–18, things that move 60. The tiers are noted above `SHOPS` in `content.js`.
- New: decorative pony (Toy shop, 5) and a windmill whose sails turn (Garden centre, 60). Moving things have `animate(obj, seconds)` and `loop` in `models.js`; the world plays them, and the shop plays their loop as a strip of pictures.
- Shop rows show a 3-D picture, "✨ it moves!" and "save up N more".
- Job people have drawn placeholder faces (`people.js`, `personSVG(job)`): same picture every time, hats for jobs that wear one.

## Players, places and the outside (2.1.0)

- **Players:** 👧 Athena, 👦 Felix and 🙂 Guest, picked at the top of every screen. Each has their own game. On the device: `athena.save` (Athena, shared with V1), `athena.save.felix`, `athena.save.guest`. In the family database, one row each in `athena_saves`: `main` (Athena), `felix`, `guest`. Notes carry the player's name in their label.
- **Places** (`PLACES`): Cottage, Beach hut (sand island in the sea), Treehouse (room up a tree, ladder), Farm (one island, two rooms: Farmhouse and Barn, switch with the buttons or by tapping the other building), City apartment (a middle floor of a block), Tall tower (a middle floor high up). Places open one after another.
- **To buy** (`AWAY`, 3.1.0): Island, 200 credits, any time, asked first. Palm hut and Lookout (on a rock), a jetty with a boat, a steaming mountain, a dolphin. 🐚 Beach walk: the tide goes out in two steps; take what people left, leave what is alive or a home; then "low tide was at 9, about 6 hours to high tide".
- **To buy, 3.2.0:** Boat, 250 credits. Cabin and Wheelhouse on one deck, a mast, gulls, moving waves (the sea moves, not the boat, so taps land where you look). 🧭 Sail to the island: compass directions, a plan, then the boat follows it.
- **RV homes, 3.3.0:** Camper van 60 (forest), Silver trailer 90 (desert, with a truck), School bus home 150 (by a pond; it replaces the locked Bus), Big motorhome 200 (mountains, two rooms). Each has an awning, a campfire and a picnic table. 📐 pushes out the slide-outs. 🎒 Pack for a trip: a cupboard of squares, tap a thing, tap a space, turn it, or ask for help.
- **Road trip, 3.4.0:** 🗺️ on any RV. Roads: forest–mountains 40, mountains–desert 70, desert–pond 50, pond–forest 30, and a winding forest–desert road of 90. Plan, add up, drive; the RV stays. A star on each campsite camped at.
- **Coming later** (`FUTURE`, shown locked with prices): Airplane 350, Spaceship 500.
- **Bigger room:** 📐 Make this room bigger costs 40 credits and turns a 5 × 5 room (10 × 10 units) into 8 × 8 (16 × 16). The island grows with it.
- **Outside view:** zoom far out, or press 🔭. The walls go back up, the roof goes on (or the upper floors come down), and the inside hides. 🛋️ goes back in. While you look inside, a building's upper floors float above the room like a doll's house lid.
- **Full screen** (⛶): the world fills the page, with a strip of things along the bottom and ✖ to leave. Two fingers pan (or right-drag / shift-drag with a mouse).
- **Outside things** (Home Depot): front door, shutters, flower box, porch lamp, awning. Picking one switches to the outside view; tap the outside of a wall. **Siding** (mint, pink, brick, wood) changes a room's outside walls at once; pick it again to take it off.
- **Shops** now use names Athena knows: H Mart, Costco, Target, and a new Home Depot. The trip needs 25% of the shops (see Retail therapy, 2026-11-25 feedback).
- **Jobs:** every job has a person to meet (a picture, a name and a 2–3 line hello). About four in five are women.

## V2: the 3-D home (2.0.0)

- **V1 is archived** in `v1/` (index.html and content.js as they were) and opens from ⚙️ → Versions. V1 and V2 share credits, the bag, trips, jobs and answers. Each keeps its own houses: V2 saves under `world` in the save data, V1 keeps `rooms` and `unlocked`. Each version keeps the other's fields when it saves.
- **The world:** a cut-away room (10 × 10, walls 5 high) on a little island, drawn with Three.js (r128, vendored in `lib/`, classic scripts so a double-click works). Orthographic camera at an isometric angle.
- **Turning:** drag to turn the world, drag up or down to tip it, pinch (or the mouse wheel) to zoom. Buttons on the scene: ⟲ ⟳ ➕ ➖ 🎯 (back to the first view).
- **Cut-away:** the two walls nearest the camera drop to a low stub, so you always see in, from any side. Things hung on a dropped wall hide with it. Scenery between the camera and the room (trees, the barn) sinks out of the way.
- **Placing:** pick a thing and it floats above the room. Tap the floor (floor things) or a standing wall (wall things) and it drops in with a squash and bounce. Tap a placed thing to pick it up; tap it again to put it down. 🔄 Turn it round turns a floor thing a quarter.
- **Houses (worlds):** Athena's cottage (garden, trees, fence), Farmhouse (with the barn and silo outside), The barn (inside the barn, the farmhouse outside), City apartment (a room on a building roof, neighbours around), Tall tower (top of a tall tower among clouds). Beach hut and Treehouse stay in V1.
- **Things** are chunky cartoon 3-D models built from boxes, balls, cylinders and cones with dark outlines and three flat tones (`models.js`). Sizes are exaggerated on purpose (the big fat mushroom). Buttons show a small picture of each model.
- **New things to buy:** beds (bunk bed, canopy bed, race car bed, hay bed) at the Furniture shop; mushrooms (glow mushroom at the Korean grocery, tall mushroom and mushroom trio at the Garden centre, mushroom stool at the Toy shop); hay bale at the Garden centre.
- **Front page** shows a 3-D picture of the current house.
- Without WebGL the room shows a message and a link to V1.

## Start and cheat mode (v0.9.0)

- A new game starts with 50 credits. Saves from before this version also get the 50 once.
- ⚙️ settings has Cheat mode: 🪙 Add 50 credits, each press.

## The three MVPs (v0.8.0)

> **Partly superseded.** There are now 13 shops, named after ones Athena knows, and all 37 jobs have full steps.

- **Learning center:** the first round is about baking desserts. It has 30 questions, 41 points in all: 25 core questions (1 point each), 3 bonus questions (2 points each, harder), and 2 challenge questions (5 points each, where you put several facts together). Questions are multiple choice or true/false, in the Test Bank's JSON shape (`bank/desserts_round1.json`, loaded into `content.js`). A right answer on the first try earns its full points as credits; a right answer after a wrong try earns half, rounded up. Credits show as 🪙 on the front page and in every level.
- **Retail therapy:** 12 shops (`SHOPS` in `content.js`), each selling things by id with a price. Buying puts the thing in the bag, so it becomes a decorate button in every house. A trip home needs 25% of the shops visited, rounded up (4 of 13 shops), and no credits spent (`TRIP`, from tester feedback 2026-11-25). Shop names are generic until Jimmy answers convo v0.5.
- **Get a job:** the job board holds all 37 jobs (`JOBS`, from `jobs.md`). Architect, Pilot and Artist have full steps (`JOB_STEPS`): two learn pages, a three-question quiz, a scenario to ask a real worker (with choices and a sentence starter, saved as the answer), a first-pass task, then Hired ⭐. The other 34 show their card; their steps come later.
- Saved on the device, and in `athena_saves` when signed in: credits, the trip, hired jobs, and the challenge answers.

## Front page (v0.7.0)

- The front page is the landing screen. On the left, a small read-only picture of the current house (the home room as it is now). On the right, the sections as tabs: Home decor, Learning center, Retail therapy, Get a job, then Family life, Making friends, Exploring the world (coming soon).
- Home decor opens the full room. The side panel's bottom button, 🏠 Front page, brings you back. Other sections open their own screen with 🏠 Back to front page.
- The sync pill sits at the top of every screen.

## The bag (v0.6.0)

- Things bought in the shops go into the bag with `addToBag(id)`. Each bag item becomes a decorate button in every house, and can be placed in any house.
- The house's own list comes first, then the rest of the bag.
- The bag is saved with the game (on the device, and in `athena_saves` when signed in).
- To add a new thing, add one line to `ITEMS` in the script (emoji, label, zone: `wall` or `floor`). A shop then sells it by its id.
- Example things in v0.6.0: vase 🏺, candle 🕯️, cactus 🌵, balloon 🎈 (floor); rainbow 🌈, kite 🪁 (wall).

## Levels (v0.5.0)

> **Partly superseded.** Levels 2–4 are built. Retail therapy opens after the first place, Get a job after all places.

A level menu floats above the home room. Home is always level 1, underneath, and always reachable.

| # | Level | Opens when |
|---|-------|------------|
| 1 | Home decor | Always |
| 2 | Learning center (Test Bank) | Always, so credits can be earned |
| 3 | Retail therapy | The first house is finished |
| 4 | Get a job | All five houses are finished |
| 5 | Family life | Coming soon (locked) |
| 6 | Making friends | Coming soon (locked) |
| 7 | Exploring the world | Coming soon (locked) |

Levels 2–4 open as placeholder screens for now. Lock rules are a suggestion, see convo v0.6.

## Jobs (original plan)

> **Historical.** Built: see "Job questions and trophies (2.3.0)". Hiring is not bought with credits; the first hire pays 10.

- After the houses and the shops, Athena can **buy a job** from the job board. There are 37 jobs (see `jobs.md`).
- Flow: job board → job card → Apply → learn (two or three pages) → quiz → challenge for a real person (scaffolded scenario) → work on it (first pass) → Hired! badge.
- Each job is developed on its own later.

## Files

- `index.html` — the game (HTML, CSS, JS, Web Audio). The house list is at the top of the script.
- `models.js` — the 3-D things (`ITEMS`): emoji, label, zone (`wall` or `floor`) and a build function.
- `world3d.js` — the 3-D world: places and rooms, scenery, cut-away walls, roofs and the outside view, touch, thumbnails and the front-page picture.
- `people.js` — drawn placeholder faces for the job people.
- `lib/three.min.js` — Three.js r128 (MIT, licence beside it).
- `v1/` — V1, archived.
- `jobs.md` — the 37 jobs to explore, with the job flow.
- `convo/` — Q&A history, one file per round, never compacted (convo v0.6 holds the level plan).
- `bank/` — question banks (desserts, jobs).
- `audio/jobs/` — spoken job descriptions; `tools/` makes them.
- `supabase/` — SQL for the family tables.
- `ai/` — brief and lessons for Claude.
- `CLAUDE.md` — pointer for Claude Code.

## Job questions and trophies (2.3.0)

- **Questions live in `bank/jobs_round1.json`**, like the test bank. `content.js` holds the same data (`JOB_STEPS`); keep the two in step. Each job has `learn`, `quiz`, `challenge`, `task`, and `harder`.
- **Harder questions:** after a job is hired, 🏆 Harder questions (5) opens. Five multiple-choice questions at about the level of the challenge. A wrong try crosses that choice off; each right answer shows why it is right. After a wrong try she can finish, then run the five again for the trophy (2.3.1). Five right answers (first try each) win the job's trophy.
- **Trophies:** a small gold-plinth 3-D object for each job (the job or its stereotype, for example an apple for a teacher, a helmet for a firefighter), turning slowly. The trophy goes in the bag, so any house can show it, and it stays once won. Built in `models.js` (`TROPHY_PROP`). Ids are `trophy-<job>`.
- **Pay:** the first hire pays 🪙 10 (2.2.4).

## Tester feedback (2026-11-25)

Source: `athena_notes` in the Family database. All 9 notes are now done (2.2.1 to 2.2.4). Each note is marked done in the database.

- **Shop trip:** 25% of shops visited, rounded up (4 of 13), no minimum spending. (2.2.1)
- **Shops:** items sit in two or three columns on wide screens. (2.2.2)
- **Moving things:** spinning fan (Target, 60), spinning globe (Bookshop, 60), rocking horse and pinwheel (Toy shop and Garden centre, 60). (2.2.2, 2.2.4)
- **Outside things from home:** picking an outside thing keeps the room view. Tap a wall to put it on that wall's outside. Outside things show when you look from outside. (2.2.4)
- **Windows:** a window on an inside wall also shows on the outside wall. Checked in headless Chromium. (2.2.4)
- **Job steps:** all 37 jobs have learn pages, a quiz, a challenge and a first-pass task. The 34 new ones are not played through yet. (2.2.4)
- **Job review (2.2.5):** every job's questions and answers were read again. Fixed: a first-pass question with two right answers (pilot), a photography tip that contradicted itself, a farming tip that made no sense, a space fact that was misleading (astronauts float because they are falling round the Earth), a bread question with an incomplete answer, a lifeguard task that was a swimming rule, a teacher question worded badly, a mail carrier task that said 'posting', and the beekeeper's name (was a food). Quiz answers are checked against their choices by script. Not yet checked with a teacher or a real worker.
- **Job pay:** finishing a job pays a first day's wages of 10 credits, once per job. This is a design choice: the note did not give an amount. (2.2.4)
- **Job audio:** all 37 job descriptions are spoken (Kokoro English voice `af_heart`). Clips are in `audio/jobs/`, made by `tools/make_audio.py`. Each job card has a 🔊 Listen button. (2.2.3)

**How to make more audio:** write a JSON list of `{"id", "text"}` and run `python3 -I tools/make_audio.py --model <model folder> --manifest <file>`. The model files stay outside the repo; setup steps are in the script's header.

## Flags and review (2.3.1)

- Every question and learn page has 🚩 **Flag this**. One tap saves a note with the text, the player, the job or question, and progress (places, jobs, credits).
- Questions are fixed from flags and notes as they come up in play, not by a full read-through by the owner.
- Claude reviewed all job and dessert questions on 2026-12-31 and reworded the wrong or unsafe ones. No teacher or real worker has checked them.

## Open

> **Older list.** Since answered in code: saving, other players, shops and jobs. The current open questions are in `convo/convo v1.0.md` and `ai/brief.md`.

- Athena's age and what she can do on her own (convo v0.3, Q4).
- Whether houses and decorations should be saved between visits (Q9). Answered in code: yes, through the family sign-in.
- Whether anyone else plays (Q5).
- What comes next (Q16).
- Retail therapy and the economy: credits from questions, a shop trip of 25% of shops with no spending (decided 2026-11-25), going home to decorate, and buying a job (convo v0.5, planned, awaiting answers).
- What Replay should go back to (convo v0.4, Q2).

Details go in `convo/` as they are answered. Do not compact old convo files.
