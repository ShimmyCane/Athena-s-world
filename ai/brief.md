# Athena's world — brief

Updated 2026-12-31. Version 2.3.1. Design history is in `../schematic.md` and `../convo/`.

## What it is now
- A decorating game in plain HTML, CSS and JS. No build step. Three.js r128 is vendored.
- Players: Athena, Felix, Guest, each with a separate save.
- Places (3-D): Cottage, Beach hut, Treehouse, Farm (Farmhouse and Barn), City apartment, Tall tower. They open one after another. Island, bus, boat, airplane and spaceship are shown locked (`FUTURE`).
- Sections: Home decor and Learning center are always open. Retail therapy opens after the first place, Get a job after all places. Family life, Making friends and Exploring the world are not built.
- Credits come from 30 dessert questions and from jobs. 13 shops; a trip home needs 4 visited. A bigger room costs 40.
- 37 jobs, each with a person, learn pages, quiz, scenario, task, harder questions, a trophy and a spoken description.
- V1 is frozen in `../v1/` and shares credits, bag, trips, jobs and answers.

## Data
- Device: `athena.save`, `athena.save.felix`, `athena.save.guest`.
- Family database (signed in only): `athena_saves` (keys `main`, `felix`, `guest`) and `athena_notes`. SQL in `../supabase/`.
- Job content lives twice: `bank/jobs_round1.json` and `JOB_STEPS` in `content.js`. Change both.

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
