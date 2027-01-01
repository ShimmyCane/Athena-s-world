# Athena's world — Claude Code pointer

Purpose: a decorating game. Athena decorates a white room for a house or workplace, one house after another. Nursery seed project, now at MVP.

- Design: `schematic.md`
- Q&A history: `convo/` (never compact; start a new version instead)
- AI notes: `ai/brief.md` (current state, start here) and `ai/lessons.md`
- Shared conventions: root `CLAUDE.md` (public repo, privacy rules)

How to run: open `index.html` in a browser (no build step). For iPad, host it on GitHub Pages or open the file directly. Edit `PLACES` (places and their rooms), `AWAY` (places to buy), `FUTURE` (locked ideas) and `PROFILES` (players) at the top of the script; things (3-D models) are in `models.js` (`ITEMS`); the 3-D world (rooms, scenery, touch) is in `world3d.js`. Three.js r128 is vendored in `lib/` so it works offline.

V3 parts: `sections/` holds Family life, Making friends and Exploring the world (read `sections/CONTRACT.md` first); `models3.js` the V3 gifts and souvenirs; `tracker.js` and `tracker.html` the play tracker (table `athena_play`). New areas need a name in `SECTIONS` in `tracker.html`.

Before every merge: bump `VERSION` and every `?v=` link (also in `tracker.html`), tint `--paper` slightly, add a version-log line.

`v2/` is the frozen V2 (uses `../lib` and `../audio`). Don't change it. `v1/` is the frozen V1 (flat emoji room). Don't change it except to keep it from overwriting V2 save data.
