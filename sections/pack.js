// Athena's world: packing an RV (3.3.0). Everything has to fit in the cupboard: turn things, move them, try again.
// Tap a thing, tap where it goes. Any way that fits is right. Three cupboards, each fuller than the last.
// Same contract as the other sections (CONTRACT.md); its key is 'pack', its save is v3.pack = { trip, done }.
window.Sections = window.Sections || {};
(function () {
  'use strict';
  const TRIPS = [                                           // things: [picture, name, squares wide, squares high]
    { id: 'weekend', name: 'One night away', w: 4, h: 4, things: [['🧊', 'cooler', 2, 2], ['⛺', 'tent', 3, 1], ['🎒', 'backpack', 1, 2], ['🥾', 'boots', 2, 1], ['🔦', 'flashlight', 1, 1], ['⚽', 'ball', 1, 1]] },
    { id: 'week', name: 'A week away', w: 5, h: 4, things: [['🚲', 'bike', 3, 2], ['🧊', 'cooler', 2, 2], ['⛺', 'big tent', 4, 1], ['🎸', 'guitar', 1, 3], ['🎒', 'backpack', 1, 2]] },
    { id: 'summer', name: 'All summer', w: 6, h: 5, things: [['🛶', 'kayak', 5, 1], ['🚲', 'bike', 3, 2], ['🧊', 'cooler', 2, 2], ['⛺', 'big tent', 4, 1], ['🪑', 'chairs', 2, 2], ['🎸', 'guitar', 1, 3], ['🎒', 'backpack', 1, 2]] }
  ];
  const COLORS = ['#BFE3F5', '#F9C8A8', '#CDEFE0', '#FBE9A6', '#D9C8F0', '#F7B8CF', '#B9D8A8'];
  let ctx = null, body = null, st = null;

  function open(b, c) {
    leave();
    ctx = c; body = b;
    const n = Math.floor(+ctx.data.trip) || 0;
    if (n >= TRIPS.length) prize(false); else start(Math.max(0, n));
  }
  function leave() { ctx = body = st = null; }
  function start(n) {
    const T = TRIPS[n];
    st = { n, T, put: T.things.map(t => ({ w: t[2], h: t[3], x: -1, y: -1 })), pick: 0, msg: '', helped: false, won: false, show: null };
    ctx.at(T.id, T.name);
    draw();
  }
  const placed = p => p.x >= 0;
  const clash = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  const fits = (T, put, i, p) => p.x >= 0 && p.y >= 0 && p.x + p.w <= T.w && p.y + p.h <= T.h && put.every((q, j) => j === i || !placed(q) || !clash(p, q));

  // A way to finish from here, or null: always fill the first thing left, biggest first
  function solve(T, put0) {
    const put = put0.map(p => ({ ...p }));
    const order = put.map((p, i) => i).filter(i => !placed(put[i])).sort((a, b) => put[b].w * put[b].h - put[a].w * put[a].h || a - b);
    const go = k => {
      if (k === order.length) return true;
      const i = order[k], { w, h } = put[i];
      for (const [a, b] of w === h ? [[w, h]] : [[w, h], [h, w]]) for (let y = 0; y + b <= T.h; y++) for (let x = 0; x + a <= T.w; x++) {
        const p = { x, y, w: a, h: b };
        if (!fits(T, put, i, p)) continue;
        put[i] = p;
        if (go(k + 1)) return true;
      }
      put[i] = { w, h, x: -1, y: -1 };
      return false;
    };
    return go(0) ? put : null;
  }

  function tapCell(x, y) {
    if (st.won) return;
    const T = st.T, on = st.put.findIndex(p => placed(p) && x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.h);
    st.show = null;
    if (on >= 0) {                                          // pick a packed thing up again
      Object.assign(st.put[on], { x: -1, y: -1 }); st.pick = on; st.msg = ''; ctx.blip(440, 0.08);
      return draw();
    }
    if (st.pick < 0) { st.msg = 'Pick a thing first.'; return draw(); }
    const i = st.pick, p = st.put[i], name = T.things[i][1];
    // try the tapped square as each part of the thing, its top left corner first
    for (let dy = 0; dy < p.h; dy++) for (let dx = 0; dx < p.w; dx++) {
      const q = { ...p, x: x - dx, y: y - dy };
      if (!fits(T, st.put, i, q)) continue;
      st.put[i] = q; st.msg = ''; ctx.blip(660, 0.09);
      st.pick = st.put.findIndex(r => !placed(r));
      if (st.pick < 0) won();
      return draw();
    }
    st.msg = `The ${name} does not fit there. ${p.w === p.h ? 'Try another spot.' : 'Turn it, or try another spot.'}`;
    ctx.blip(260, 0.15);
    draw();
  }
  function won() {
    st.won = true;
    ctx.tried(!st.helped);
    ctx.data.trip = Math.max(Math.floor(+ctx.data.trip) || 0, st.n + 1);
    ctx.save();
    [523, 659, 784].forEach((f, k) => ctx.blip(f, 0.2 + k * 0.1));
  }
  function hint() {
    const way = solve(st.T, st.put);
    st.helped = true;
    if (!way) { st.show = null; st.msg = 'The rest cannot fit the way things are now. Take one big thing out and move it.'; return draw(); }
    const i = st.pick >= 0 ? st.pick : st.put.findIndex(p => !placed(p));
    st.pick = i; st.put[i] = { ...st.put[i], w: way[i].w, h: way[i].h }; st.show = way[i];
    st.msg = `The ${st.T.things[i][1]} can go in the dotted box.`;
    draw();
  }

  const at = (e, p) => { e.style.gridColumn = `${p.x + 1} / span ${p.w}`; e.style.gridRow = `${p.y + 1} / span ${p.h}`; return e; };
  function draw() {
    const T = st.T, el = ctx.el, board = el('div', 'pkBoard'), grid = el('div', 'pkGrid'), card = el('div', 'pkCard');
    grid.style.setProperty('--w', T.w); grid.style.setProperty('--h', T.h);
    for (let y = 0; y < T.h; y++) for (let x = 0; x < T.w; x++) {
      const b = at(el('button', 'pkCell'), { x, y, w: 1, h: 1 });
      b.type = 'button'; b.setAttribute('aria-label', `Shelf ${y + 1}, space ${x + 1}`); b.onclick = () => tapCell(x, y);
      grid.append(b);
    }
    st.put.forEach((p, i) => {
      if (!placed(p)) return;
      const b = at(el('button', 'pkThing', T.things[i][0]), p);
      b.type = 'button'; b.style.background = COLORS[i]; b.disabled = st.won; b.setAttribute('aria-label', `${T.things[i][1]}, packed. Tap to take it out.`);
      b.onclick = () => tapCell(p.x, p.y);
      grid.append(b);
    });
    if (st.show) grid.append(at(el('span', 'pkShow'), st.show));
    card.append(el('p', 'question', `Trip ${st.n + 1} of ${TRIPS.length}: ${T.name}`));
    const left = st.put.filter(p => !placed(p)).length;
    if (st.won) {
      const used = st.put.reduce((s, p) => s + p.w * p.h, 0), all = T.w * T.h;
      card.append(el('p', 'feedback', 'It all fits!'), el('p', '', `The cupboard has ${T.h} shelves of ${T.w} spaces. That is ${all}. You filled ${used}, so ${all - used} ${all - used === 1 ? 'is' : 'are'} empty.`));
      card.append(ctx.choiceBtn(st.n + 1 < TRIPS.length ? 'Next trip ➜' : 'Hit the road 🚐', () => { if (st.n + 1 < TRIPS.length) start(st.n + 1); else prize(ctx.finish('summer', 6, 'toycamper')); }));
      card.append(ctx.choiceBtn('🔁 Pack it another way', () => start(st.n)));
    } else {
      const m = el('p', st.msg ? 'feedback' : '', st.msg || (left === T.things.length ? 'Pick a thing, then tap a space in the cupboard. Everything has to fit.' : `${left} more to pack. Tap a packed thing to take it out.`));
      m.setAttribute('role', 'status');
      const tray = el('div', 'pkTray');
      T.things.forEach((t, i) => {
        const p = st.put[i];
        if (placed(p)) return;
        const b = el('button', 'pkPiece' + (st.pick === i ? ' on' : '')), pic = el('span', 'pkPic', t[0]);
        b.type = 'button'; b.setAttribute('aria-pressed', st.pick === i); b.setAttribute('aria-label', `${t[1]}, ${p.w} wide and ${p.h} high`);
        pic.style.cssText = `width:${p.w * 20}px;height:${p.h * 20}px;background-color:${COLORS[i]}`;
        b.append(pic, el('small', '', t[1]));
        b.onclick = () => { st.pick = i; st.show = null; st.msg = ''; ctx.blip(520, 0.07); draw(); };
        tray.append(b);
      });
      const row = el('div', 'pkRow'), p = st.put[st.pick];
      const turn = ctx.choiceBtn('🔄 Turn it', () => { [p.w, p.h] = [p.h, p.w]; st.show = null; st.msg = ''; ctx.blip(600, 0.07); draw(); });
      turn.disabled = !p || p.w === p.h;
      row.append(turn, ctx.choiceBtn('💡 Help me', hint));
      card.append(m, tray, row);
    }
    board.append(grid, card);
    body.replaceChildren(el('p', 'bank', '🪙 ' + ctx.credits() + ' credits'), board, back());
  }
  function back() { return ctx.choiceBtn('🚐 Back home', () => ctx.home()); }

  function prize(first) {
    if (!ctx.data.done.includes('summer')) first = ctx.finish('summer', 6, 'toycamper');   // closed the page just before the end
    st = null;
    const el = ctx.el, box = el('div', 'pkCard'), src = ctx.thumb('toycamper');
    if (src) { const img = el('img', 'pkPrize'); img.src = src; img.alt = 'A toy camper'; box.append(img); } else box.append(el('span', 'bigEmoji', '🚐'));
    box.append(el('p', 'question', first ? 'You got a toy camper and 6 credits!' : 'You packed for all three trips.'));
    if (first) box.append(el('p', '', 'It is in your bag. You can put it in any room.'));
    box.append(el('p', 'pkAway', '📏 Away from the screen: make a camper on the floor. Use tape or string, 3 big steps long and 1 big step wide. Where do you sleep? Where do you cook? What can do two jobs?'));
    TRIPS.forEach((T, n) => box.append(ctx.choiceBtn(`🎒 Pack again: ${T.name.toLowerCase()}`, () => start(n))));
    body.replaceChildren(el('p', 'bank', '🪙 ' + ctx.credits() + ' credits'), box, back());
  }

  window.Sections.pack = { open, leave, TRIPS, solve };
})();
