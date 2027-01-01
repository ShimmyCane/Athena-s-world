# Athena's world — Convo v1.1

**Project:** Athena's world
**Round:** V3, the three sections that said "Coming soon", and a play tracker (2027-01-01).

## What Jimmy asked for

- Archive this as V2 and start a new version.
- Build out the items that were under construction.
- A tracker mode for areas played and time, for better analytics, coordinated with the tutor.
- The tutor suggests activities for the new sections.

## What I built (correct inline)

- **V2** is in `v2/`, opened from ⚙️ → Versions. It shares the saved game with V3. Before freezing it, I changed one thing: V2 now keeps things it does not know, so opening it never removes V3 things.
- **Family life** (opens after the first place): make breakfast, teach the teddy, make a tune.
- **Making friends** (opens after one Family life activity): six neighbours with a small story each, and a drawing that hangs on the wall.
- **Exploring the world** (opens after one friend): six places with a field notebook, and a story walk. A ticket costs 3 credits, once.
- **Play tracker:** minutes, visits, tries and finishes by area, per player. On by default, off in ⚙️. Page: `tracker.html`. Signed in, the counts also go to the family database, where the tutor reads them.

## What I took as the reading

- "Under construction" means the three "Coming soon" sections. The locked places (island, bus, boat, airplane, spaceship) stay locked, as decided in convo v1.0.

## Questions

1. Should the locked places be next? If yes, which one first?
2. Are the unlock steps right (first place → Family life → Making friends → Exploring)?
3. Still open from v1.0: is 60 right for the windmill, and should a bigger room stay at 40?

---

_Answers go in `convo/convo v1.2.md` once this round is complete._
