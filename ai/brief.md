# Athena's world — brief

Updated 2026-12-31. Version 2.3.0. Design history is in `../schematic.md` and `../convo/`.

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
- `index.html` and `v1/index.html` from `file://` in headless Chromium at 390, 768 and 1180 px wide: page loads, no console errors, no horizontal scroll. Nothing was played.
- Counts above match `content.js`. All 37 jobs are identical in the two copies. 37 audio clips are present.
- Family database: all 9 rows in `athena_notes` are done, and `mc_repo_notes` has no tickets for this repo.

## Not verified
- iPad: partly tested at 2.0.0 only.
- Job steps: the 34 added in 2.2.4 had not been played through; no teacher or real worker has checked any.
- Saving a game through a real family sign-in.
- The live GitHub Pages site (not opened in this check).

## Open issues (2026-12-31)
Bugs, confirmed, not fixed:
1. **Trophy after wrong answers.** The schematic says five right answers on the first try each. The code counts any answer that is right in the end. Run in the game: 10 wrong taps, trophy still won.
2. **First-pass task is guessable.** The right answer is the first choice in all 37 jobs, and `index.html` does not shuffle task choices.
3. **Harder questions give no hint.** The schematic says a wrong try shows a hint. It shows only "Not that one. Try another."

To decide:
- The same 30 dessert questions can be replayed for up to 41 credits a round, with no limit.
- `convo v1.0`: is 60 right for the windmill, are more moving things wanted, should a bigger room stay at 40?

To check by hand:
- Play through the job steps on the iPad (only partly tested at 2.0.0).
- Have a teacher or real worker check the job questions.
- A real family sign-in saving a game, and the live Pages site.

Minor:
- Comments and registry text in `supabase/001_athena_family.sql` predate V2 (one family save, repo `ShimmyCane/Index`). The nursery's Supabase notes say the live registry was corrected.

The mock-ups (V1 only) were removed on 2026-12-31; they are in git history.
