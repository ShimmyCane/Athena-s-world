# Sections (V3)

Each section is one script and one stylesheet: `family`, `friends`, `explore` (its key is `world`).

```js
window.Sections = window.Sections || {};
Sections.family = {
  open(body, ctx) {},   // draw into body (#levelBody). Called on entry, after a player switch, and after a cloud pull: start at the menu, keep no old ctx or data
  leave() {}            // stop sounds and timers, forget any half-done state
};
```

`ctx`: `el(tag, cls, text)`, `choiceBtn(text, onClick)` (a `.btn`), `shuffled(arr)`, `blip(freq, dur, type)`, `fanfare()`, `flagBtn(text)`, `thumb(itemId)` (a picture URL, or ''), `sound()` (false = stay silent), `logError(msg)`.
Save: `ctx.data` is this section's own saved object (`data.done` is the list of finished activities). Change it, then `ctx.save()`. Keep it small: no images.
Money and things: `credits()`, `earn(n)`, `spend(n)` (false if too poor), `give(itemId)`, `has(itemId)`.
`finish(activityId, pay, itemId)`: pays and gives the thing the first time only, plays the fanfare, saves, returns true the first time.
`at(activityId, label)`: call whenever the screen changes activity; `at('')` for the menu. Drives the tracker and the notes. Ids: lowercase letters, digits, hyphens.
`tried(firstTry)`: call once when a question with a right answer is answered right; true if there was no wrong tap before.
`drawing.get()/set(d)`: the child's drawing `{ w, h, bg, strokes: [{ c: '#hex', s: size, p: [x, y, x, y] }] }`, whole numbers.
Begin each screen with `ctx.el('p', 'bank')`: the page fills in the credits after `open`, `earn`, `spend` and `finish`; on other redraws, copy the text as '🪙 N credits'.
