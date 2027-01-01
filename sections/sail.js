// Athena's world: sailing from the boat (3.2.0). Plan a route on a sea chart with compass directions, then sail it.
// Three trips: to a buoy, round a reef, and into the wind. Any route that gets there safely is right.
// Same contract as the other sections (CONTRACT.md); its key is 'sail', its save is v3.sail = { trip, done }.
// Fact: a sailing boat cannot sail straight into the wind. It zigzags across it; sailors call that tacking.
window.Sections = window.Sections || {};
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg', INK = '#3B3A4A', W = 7, H = 6, Q = 100, MAX = 24;
  const DIRS = {                                            // column, row (down is south), the way the boat points
    NW: [-1, -1, 'north-west', '↖'], N: [0, -1, 'north', '⬆'], NE: [1, -1, 'north-east', '↗'],
    W: [-1, 0, 'west', '⬅'], E: [1, 0, 'east', '➡'],
    SW: [-1, 1, 'south-west', '↙'], S: [0, 1, 'south', '⬇'], SE: [1, 1, 'south-east', '↘']
  };
  const TRIPS = [
    { id: 'buoy', name: 'To the buoy', goal: '🛟', from: [1, 4], to: [5, 2], rocks: [[3, 4], [3, 3], [5, 4]], dirs: ['N', 'W', 'E', 'S'],
      tell: 'Plan a way to the buoy. Each tap is one square. Keep off the rocks.', won: 'You reached the buoy!' },
    { id: 'reef', name: 'Round the reef', goal: '📦', from: [0, 5], to: [6, 4], rocks: [[3, 1], [3, 2], [3, 3], [3, 4], [3, 5], [5, 2], [6, 2], [1, 3]], dirs: ['N', 'W', 'E', 'S'],
      tell: 'A box fell off a ship. Find the gap in the reef, and fetch the box.', won: 'You found the gap and got the box!' },
    { id: 'wind', name: 'Into the wind', goal: '🏝️', from: [3, 5], to: [4, 0], rocks: [[1, 2], [5, 3], [2, 0]], dirs: ['NW', 'N', 'NE', 'W', 'E', 'SW', 'S', 'SE'], wind: true,
      tell: 'The island is north. The wind blows from the north too, straight at you. Which way can a sail still go?', won: 'You zigzagged all the way to the island! Sailors call that tacking.' }
  ];
  let ctx = null, body = null, st = null, timer = 0;

  const S = (tag, at, kids) => {
    const e = document.createElementNS(NS, tag);
    for (const k in at || {}) e.setAttribute(k, at[k]);
    (kids || []).forEach(k => e.append(k));
    return e;
  };
  const P = (d, fill, o) => S('path', { d, fill: fill || 'none', stroke: INK, 'stroke-width': 4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', ...o });
  const mid = ([c, r]) => [c * Q + Q / 2, r * Q + Q / 2];
  const calm = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function open(b, c) {
    leave();
    ctx = c; body = b;
    const n = Math.floor(+ctx.data.trip) || 0;
    if (n >= TRIPS.length) prize(false); else start(Math.max(0, n));
  }
  function leave() { clearTimeout(timer); ctx = body = st = null; }
  function start(n) {
    st = { n, T: TRIPS[n], plan: [], at: TRIPS[n].from, trail: [], bad: -1, msg: '', busy: false, clean: true, won: false };
    ctx.at(st.T.id, st.T.name);
    draw();
  }

  function chart() {
    const T = st.T, svg = S('svg', { viewBox: `0 0 ${W * Q} ${H * Q}`, class: 'slChart', role: 'img', 'aria-label': `A sea chart, ${W} squares wide and ${H} high. North is up. ${describe()}` });
    svg.append(S('rect', { width: W * Q, height: H * Q, fill: '#BFE3F5' }));
    for (let i = 1; i < W; i++) svg.append(S('path', { d: `M${i * Q} 0 V${H * Q}`, stroke: '#fff', 'stroke-width': 3 }));
    for (let i = 1; i < H; i++) svg.append(S('path', { d: `M0 ${i * Q} H${W * Q}`, stroke: '#fff', 'stroke-width': 3 }));
    if (T.wind) for (let i = 0; i < W; i++) svg.append(S('g', { class: 'slWind', style: `animation-delay:${-(i * 0.7) % 3}s` }, [P(`M${i * Q + 50} 20 q10 25 0 50 t0 50 m-12 -14 l12 14 l12 -14`, null, { stroke: '#7FB0CF', 'stroke-width': 5 })]));
    T.rocks.forEach(r => { const [x, y] = mid(r); svg.append(P(`M${x - 38} ${y + 26} L${x - 24} ${y - 14} L${x - 6} ${y - 2} L${x + 10} ${y - 30} L${x + 38} ${y + 26}Z`, '#B9B6C6'), P(`M${x - 44} ${y + 32} q11 -9 22 0 t22 0 t22 0 t22 0`, null, { stroke: '#fff', 'stroke-width': 6 })); });
    const [gx, gy] = mid(T.to), [sx, sy] = mid(T.from);
    svg.append(S('circle', { cx: gx, cy: gy, r: 44, fill: '#FBE9A6', stroke: INK, 'stroke-width': 4 }), S('text', { x: gx, y: gy + 20, 'font-size': 56, 'text-anchor': 'middle' }, [T.goal]));
    svg.append(S('circle', { cx: sx, cy: sy, r: 38, fill: 'none', stroke: INK, 'stroke-width': 4, 'stroke-dasharray': '8 9' }));
    if (st.trail.length > 1) svg.append(S('polyline', { points: st.trail.map(q => mid(q).join(',')).join(' '), fill: 'none', stroke: '#EA7468', 'stroke-width': 7, 'stroke-dasharray': '2 15', 'stroke-linecap': 'round' }));
    const boat = S('g', { class: 'slBoat' }, [P('M-34 10 H34 Q28 32 14 32 H-16 Q-30 30 -34 10Z', '#F08A7E'), P('M0 10 V-38', null), P('M5 -36 Q32 -14 30 4 H5Z', '#fff'), P('M-5 -28 Q-22 -10 -22 4 H-5Z', '#FBE9A6')]);
    const [bx, by] = mid(st.at);
    boat.style.transform = `translate(${bx}px, ${by}px)`;
    svg.append(boat);
    st.boat = boat;
    const w = ctx.el('div', 'slWrap');
    w.append(svg);
    return w;
  }
  function describe() {
    const a = st.at, b = st.T.to, dy = a[1] - b[1], dx = b[0] - a[0], out = [];
    if (dy) out.push(`${Math.abs(dy)} ${dy > 0 ? 'north' : 'south'}`);
    if (dx) out.push(`${Math.abs(dx)} ${dx > 0 ? 'east' : 'west'}`);
    return out.length ? `The goal is ${out.join(' and ')} of the boat.` : 'The boat is at the goal.';
  }

  function draw() {
    const T = st.T, box = ctx.el('div', 'slCard');
    box.append(ctx.el('p', 'question', `Trip ${st.n + 1} of ${TRIPS.length}: ${T.name}`));
    if (st.won) {
      box.append(ctx.el('p', 'feedback', T.won), ctx.el('p', '', `Your way took ${st.plan.length} moves. ${st.n < 2 ? 'Other ways work too.' : 'Nobody can sail straight into the wind, so every sailor has to zigzag.'}`));
      box.append(ctx.choiceBtn(st.n + 1 < TRIPS.length ? 'Next trip ➜' : 'Land on the island 🏝️', () => { if (st.n + 1 < TRIPS.length) start(st.n + 1); else prize(ctx.finish('wind', 6, 'shipbottle')); }));
      box.append(ctx.choiceBtn('🔁 Find another way', () => start(st.n)));
    } else {
      const m = ctx.el('p', st.msg ? 'feedback' : '', st.msg || T.tell);     // one message at a time
      m.setAttribute('role', 'status');
      box.append(m);
      // the plan, with the same direction in a row joined up: "3 north"
      const plan = ctx.el('div', 'slPlan');
      for (let i = 0; i < st.plan.length;) {
        let j = i; while (j < st.plan.length && st.plan[j] === st.plan[i]) j++;
        plan.append(ctx.el('span', st.bad >= i && st.bad < j ? 'bad' : '', `${DIRS[st.plan[i]][3]} ${j - i} ${DIRS[st.plan[i]][2]}`));
        i = j;
      }
      if (!st.plan.length) plan.append(ctx.el('i', '', 'Your plan goes here'));
      box.append(plan);
      const pad = ctx.el('div', 'slPad');
      ['NW', 'N', 'NE', 'W', '', 'E', 'SW', 'S', 'SE'].forEach(d => {
        if (!d) { pad.append(ctx.el('span', 'slRose', '🧭')); return; }
        if (!T.dirs.includes(d)) { pad.append(ctx.el('span')); return; }
        const b = ctx.choiceBtn(DIRS[d][3] + ' ' + d, () => { if (st.busy || st.plan.length >= MAX) return; st.plan.push(d); reset(); ctx.blip(480 + st.plan.length * 12, 0.07); draw(); });
        b.setAttribute('aria-label', DIRS[d][2]);
        b.disabled = st.busy || st.plan.length >= MAX;
        pad.append(b);
      });
      box.append(pad);
      const row = ctx.el('div', 'slRow'), undo = ctx.choiceBtn('↩️ Undo one', () => { st.plan.pop(); reset(); draw(); }), go = ctx.choiceBtn('⛵ Sail!', sail);
      undo.disabled = go.disabled = st.busy || !st.plan.length;
      go.classList.add('slGo');
      row.append(undo, go);
      box.append(row);
    }
    const back = ctx.choiceBtn('⛵ Back to the boat', () => ctx.home());
    const board = ctx.el('div', 'slBoard');
    board.append(chart(), box);
    body.replaceChildren(ctx.el('p', 'bank', '🪙 ' + ctx.credits() + ' credits'), board, back);
  }
  function reset() { st.at = st.T.from; st.trail = []; st.bad = -1; st.msg = ''; }

  // What stops this move? '' when it is fine
  function stops(T, [c, r], d) {
    if (T.wind && d === 'N') return 'wind';
    const x = c + DIRS[d][0], y = r + DIRS[d][1];
    if (x < 0 || y < 0 || x >= W || y >= H) return 'edge';
    return T.rocks.some(k => k[0] === x && k[1] === y) ? 'rock' : '';
  }
  function sail() {
    if (st.busy || !st.plan.length) return;
    reset();
    st.busy = true; st.trail = [st.at];
    draw();
    // on a tall screen the chart can be above the buttons and out of sight: bring it back before the boat moves
    const c = body.querySelector('.slWrap'), q = c.getBoundingClientRect();
    if (q.top < 60 || q.bottom > innerHeight) c.scrollIntoView({ block: 'start', behavior: calm() ? 'auto' : 'smooth' });
    const mine = st, pace = calm() ? 60 : 480;
    let i = 0;
    const same = (a, b) => a[0] === b[0] && a[1] === b[1];
    const step = () => {
      if (st !== mine) return;
      if (same(st.at, st.T.to)) { st.plan.length = i; return won(); }   // there already: any extra moves are not needed
      if (i >= st.plan.length) return stop(-1, 'The boat stopped here. ' + describe() + ' Add more to your plan.');
      const d = st.plan[i], why = stops(st.T, st.at, d);
      if (why) return stop(i, { rock: `Bump! Move ${i + 1} went ${DIRS[d][2]}, into a rock. Undo back to there and steer round it.`,
        edge: `Move ${i + 1} goes off the chart. Undo back to there.`,
        wind: 'The sail flaps and the boat stops. It cannot go straight into the wind. Try going a little to one side, then the other.' }[why]);
      st.at = [st.at[0] + DIRS[d][0], st.at[1] + DIRS[d][1]];
      st.trail.push(st.at);
      const [x, y] = mid(st.at);
      st.boat.style.transform = `translate(${x}px, ${y}px)`;
      ctx.blip(380 + (i % 3) * 60, 0.08);
      i++;
      timer = setTimeout(step, pace);
    };
    timer = setTimeout(step, calm() ? 60 : 600);
  }
  function stop(bad, msg) { st.busy = false; st.clean = false; st.bad = bad; st.msg = msg; ctx.blip(240, 0.2); draw(); }
  function won() {
    st.busy = false; st.won = true;
    ctx.tried(st.clean);
    ctx.data.trip = Math.max(Math.floor(+ctx.data.trip) || 0, st.n + 1);
    ctx.save();
    [523, 659, 784].forEach((f, k) => ctx.blip(f, 0.2 + k * 0.1));
    draw();
  }

  function prize(first) {
    if (!ctx.data.done.includes('wind')) first = ctx.finish('wind', 6, 'shipbottle');   // closed the page just before landing
    st = null;
    const box = ctx.el('div', 'slCard'), src = ctx.thumb('shipbottle');
    if (src) { const img = ctx.el('img', 'slPrize'); img.src = src; img.alt = 'A ship in a bottle'; box.append(img); } else box.append(ctx.el('span', 'bigEmoji', '⛵'));
    box.append(ctx.el('p', 'question', first ? 'You got a ship in a bottle and 6 credits!' : 'You sailed all three trips.'));
    if (first) box.append(ctx.el('p', '', 'It is in your bag. You can put it in any room.'));
    box.append(ctx.el('p', 'slAway', '🪙 Away from the screen: make a small boat from kitchen foil and float it in a bowl. Guess how many coins it can carry. Then add them one at a time. Can a new shape carry more?'));
    TRIPS.forEach((T, n) => box.append(ctx.choiceBtn(`${T.goal} Sail again: ${T.name.toLowerCase()}`, () => start(n))));
    body.replaceChildren(ctx.el('p', 'bank', '🪙 ' + ctx.credits() + ' credits'), box, ctx.choiceBtn('⛵ Back to the boat', () => ctx.home()));
  }

  window.Sections.sail = { open, leave, TRIPS, stops, DIRS };
})();
