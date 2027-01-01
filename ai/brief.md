# Athena's world — brief

Updated 2027-01-01. Version 3.4.0. Design history is in `../schematic.md` and `../convo/`.

## What it is now
- A decorating game in plain HTML, CSS and JS. No build step. Three.js r128 is vendored.
- Players: Athena, Felix, Guest, each with a separate save.
- Places (3-D): Cottage, Beach hut, Treehouse, Farm (Farmhouse and Barn), City apartment, Tall tower. They open one after another. Airplane and spaceship are shown locked (`FUTURE`).
- Places to buy (`AWAY`): Island, 200 credits, any time. Two rooms (`palmhut`, `lookout`) and a beach walk (`sections/beach.js`, key `beach`, an `OUTINGS` entry with no tab): eight finds to take or leave as the tide goes out, then a clock sum. 6 credits and a tide pool, once. Buying does not count towards opening Get a job.
- Boat (`AWAY`), 250 credits: `cabin` and `bridge` (Wheelhouse), and Sail to the island (`sections/sail.js`, key `sail`): plan a compass route on a 7 × 6 chart, then sail it. Trips `buoy`, `reef`, `wind` (straight north is stopped by the wind; zigzag). Any safe route is right. 6 credits and a ship in a bottle, once. `v3.sail.trip` is the next trip.
- RV homes (`AWAY`, `kind: 'rv'`): Camper van 60, Silver trailer 90, School bus home 150, Big motorhome 200 (`rvliving`, `rvbedroom`). Long rooms: `hx`, `hz` are half the inside; bigger means slide-outs (wider, not longer). `spot` picks the campsite. All share Pack for a trip (`sections/pack.js`, key `pack`): fit everything in the cupboard, three trips (`weekend`, `week`, `summer`), any way that fits is right. 6 credits and a toy camper, once.
- Road trip (`sections/drive.js`, key `drive`): from any RV, plan a way on a road map of the four campsites, answer one miles sum, watch it drive. The RV stays there (`v3.away[rv].spot`, read by `spotOf`). Camping at all four (`v3.drive.visited`) wins a postcard board and 6 credits, once. Section context has `rv()`, `park(spot)` and `home(true)`.
- Add new places at the end of `AWAY`: a save remembers the open place by its number.
- Sections: Home decor and Learning center are always open. Retail therapy opens after the first place, Get a job after all places. Family life opens after the first place, Making friends after one Family life activity, Exploring the world after one friend.
- Family life: `breakfast` (clue puzzles and a table sum), `teddy` (the child teaches two-digit carrying), `tune` (three takes, choose one, name it). 6 credits each, once.
- Making friends: `robin`, `kai`, `momo`, `lulu`, `otto`, `mimi` (branching stories, no right answer) and `draw` (a drawing that hangs on a wall). 4 credits each, once.
- Exploring the world: `pond`, `rainforest`, `savanna`, `reef`, `antarctica`, `desert` (ticket 3 credits once; four facts, the same four notebook questions for every animal, own lines) and `story` (the child tells it). 5 credits each, once.
- Every V3 activity gives one 3-D thing (`models3.js`) and ends with something to do away from the screen.
- Play tracker: time, visits, tries and finishes by area and player. On by default.
- Credits come from 30 dessert questions and from jobs. 13 shops; a trip home needs 4 visited. A bigger room costs 40.
- 37 jobs, each with a person, learn pages, quiz, scenario, task, harder questions, a trophy and a spoken description.
- V1 (`../v1/`) and V2 (`../v2/`) are frozen and share the same save.

## Data
- Device: `athena.save`, `athena.save.felix`, `athena.save.guest`.
- Family database (signed in only): `athena_saves` (keys `main`, `felix`, `guest`) `athena_notes` and `athena_play` (tracker counts; no delete from the browser). SQL in `../supabase/`.
- V3 progress is in the save under `v3`: `family`, `friends`, `world` (each with a `done` list) and `drawing` (strokes, not an image). Typed words are kept exactly as typed.
- Bought places are in `v3.away[place] = { at, rooms }`, not in `world.rooms`: V1, V2 and 3.0.0 pass `v3` on untouched but drop rooms they do not know.
- Tracker counts on the device: `athena.track.<player>`. The tutor's reading guide is in `ShimmyCane/Index`, `03 Projects/My Curiosities/planning/play_tracker.md`.
- Job content lives twice: `bank/jobs_round1.json` and `JOB_STEPS` in `content.js`. Change both.

## Checked on 2027-01-01 (3.4.0, headless Chromium)
- At 390, 820 and 1180 px: trips of one and two roads, undo, a wrong sum, leaving mid-drive, all four campsites, two RVs parked apart, and the save through 3.3.0, 3.1.0, 3.0.0 and V1. RV, boat, island and unlock tests pass again. No errors.
- Not checked: iPad and Safari.

## Checked on 2027-01-01 (3.3.0, headless Chromium)
- At 390, 820 and 1180 px: buying all four RVs, every room, real taps landing within 0.15 units right to the ends of the bus, slide-outs, all three packing trips with and without help, a reload, and the save through 3.1.0, 3.0.0, V2 and V1. The island and boat tests pass again. No errors.
- Not checked: iPad and Safari.

## Checked on 2027-01-01 (3.2.0, headless Chromium)
- At 390, 820 and 1180 px: buying both places, both rooms, all three trips with a rock, a short plan, the chart's edge and the wind, a reload between trips and before landing, leaving while the boat moves. A separate solver finds a route for every trip. The save went through 3.1.0, 3.0.0, V2 and V1 and came back the same. No errors.
- Not checked: iPad and Safari.

## Checked on 2027-01-01 (3.1.0, headless Chromium)
- At 390, 820 and 1180 px: too few credits, buying, both rooms, the whole beach walk with a wrong tap and a reload halfway, V3 → V2 → V1 → V3, another player without the island, bigger rooms. No errors, no sideways scroll. The 3.0.0 unlock and save tests pass again.
- Not checked: iPad and Safari.

## Checked on 2027-01-01 (3.0.0, headless Chromium)
- Every V3 activity finished end to end at 390, 820 and 1180 px: no errors, no sideways scroll, saves hold after a reload.
- Unlock order from a new game. V3 save opened and saved in V2 and V1, then V3 again: nothing lost.
- Tracker: seconds, tries, player switch, off switch and sending. Table access test on the live database, rolled back: family can write, cannot delete; strangers and signed-out visitors see nothing.
- Saving: ten cases with a mock database (slow or failing first read, new device, first sign-in, signed out for days, switching player). V2 got the same save fix; V1 did not (on a new device, open the newest game first).
- Not checked: iPad, Apple Pencil, Safari, how the piano sounds, a real sign-in sending counts.

## Checked on 2026-12-31
- 2.3.1 in headless Chromium: all 37 jobs run from Apply to trophy; a wrong tap crosses the choice off and withholds the trophy; a flag saves a note. No errors.
- `index.html` and `v1/index.html` from `file://` in headless Chromium at 390, 768 and 1180 px wide: page loads, no console errors, no horizontal scroll.
- Counts above match `content.js`. All 37 jobs are identical in the two copies. 37 audio clips are present.
- Family database: all 9 rows in `athena_notes` are done, and `mc_repo_notes` has no tickets for this repo.

## Open issues (2026-12-31)
Questions are fixed as they come up in play: read the open rows in `athena_notes` (🚩 flags and typed notes; the label says where and how far along). The owner does not do a full read-through.

Decisions left as they are:
- The 30 dessert questions can be replayed with no limit.
- `convo v1.0` (windmill price, more moving things, bigger-room price) is unanswered.

Not checked:
- iPad play, a real family sign-in saving notes, the live Pages site.
- No teacher or real worker has checked the questions. Claude reviewed them all on 2026-12-31.

Minor:
- Comments and registry text in `supabase/001_athena_family.sql` predate V2 (one family save, repo `ShimmyCane/Index`). The nursery's Supabase notes say the live registry was corrected.

The mock-ups (V1 only) were removed on 2026-12-31; they are in git history.
