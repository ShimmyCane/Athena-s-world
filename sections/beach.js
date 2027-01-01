// Athena's world: the beach walk on the island (3.1.0). The tide goes out in two steps and leaves things on the sand.
// For each one: look closely, then take it or leave it. Then a small clock sum about the tide.
// Same contract as the other sections (CONTRACT.md); its key is 'beach' and its save is v3.beach.
// Facts: tides are about 6 h 12 min from low to high; the Moon is the main cause, with help from the Sun.
window.Sections = window.Sections || {};
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const LINE = [470, 320, 165];                              // where the water's edge is: high, half out, low
  // step: how far the tide must be out. take: does it belong in the basket?
  const FINDS = [
    { id: 'glass', step: 0, x: 210, y: 535, name: 'A green stone you can see through', take: true,
      look: 'It is smooth and cloudy, like frosted glass. It was once part of a bottle.',
      why: 'Sea glass. People left a bottle behind, and the sea rubbed the sharp edges smooth. It is fine to take.',
      hint: 'Did this grow in the sea, or did people make it?' },
    { id: 'cap', step: 0, x: 560, y: 540, name: 'A little red circle', take: true,
      look: 'It is a plastic bottle cap. A hungry bird might think it is food.',
      why: 'Into the basket, then into the bin. The beach is safer without it.',
      hint: 'Would the beach be better with it, or without it?' },
    { id: 'hermit', step: 1, x: 140, y: 385, name: 'A curly shell', take: false,
      look: 'Wait, it moved! Small legs are peeking out.',
      why: 'A hermit crab lives in there. It cannot make its own shell, so it borrows an empty one.',
      hint: 'Somebody is at home. Look at the legs.' },
    { id: 'weed', step: 1, x: 400, y: 400, name: 'A pile of wet seaweed', take: false,
      look: 'Lift one edge. Tiny sandhoppers jump about underneath, then hide again.',
      why: 'The pile is food and shade for sandhoppers, and birds come to eat the sandhoppers.',
      hint: 'Who would lose their home if it went away?' },
    { id: 'net', step: 1, x: 660, y: 385, name: 'A knot of blue string', take: true,
      look: 'It is a piece of fishing net. Animals can get stuck in it.',
      why: 'Good to take away. Ask a grown-up to help, because old net can hide hooks.',
      hint: 'Think of a bird or a turtle walking past it.' },
    { id: 'star', step: 2, x: 130, y: 235, name: 'A star in a pool', take: false,
      look: 'It has five arms. Under each arm are many tiny tube feet, and they are moving.',
      why: 'A sea star is an animal. It takes its air from the water, so it must stay wet.',
      hint: 'Are the tiny feet still, or moving?' },
    { id: 'anemone', step: 2, x: 400, y: 245, name: 'A red blob, like jelly', take: false,
      look: 'It is stuck to the rock. Near the water, another one is open like a flower.',
      why: 'A sea anemone. It folds up when the tide is out, to keep water inside. It opens when the sea comes back.',
      hint: 'The open one is catching food. So what is this one?' },
    { id: 'limpet', step: 2, x: 665, y: 235, name: 'A pointed hat on a rock', take: false,
      look: 'You touch it softly. It holds on tighter!',
      why: 'A limpet. It crawls about to eat, and many go back to the very same spot on the rock.',
      hint: 'Can an empty shell hold on tighter?' }
  ];
  const TIDE = ['The tide is in', 'The tide is halfway out', 'The tide is out'];
  const SUMS = [[9, 3], [8, 2], [7, 1], [10, 4]];             // low tide at, high tide about six hours later

  let ctx = null, body = null, state = null;

  const S = (tag, at, kids) => {
    const e = document.createElementNS(NS, tag);
    for (const k in at || {}) e.setAttribute(k, at[k]);
    (kids || []).forEach(k => e.append(k));
    return e;
  };
  const INK = '#3B3A4A';
  const P = (d, fill, o) => S('path', { d, fill: fill || 'none', stroke: INK, 'stroke-width': 4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', ...o });
  const O = (cx, cy, rx, ry, fill, o) => S('ellipse', { cx, cy, rx, ry, fill, stroke: INK, 'stroke-width': 4, ...o });
  // Pictures, drawn round 0,0 and about 90 wide
  const PIC = {
    glass: () => [P('M-34 6 Q-30 -24 0 -26 Q34 -22 36 4 Q24 28 -8 24 Q-32 22 -34 6Z', '#8FD6B4', { 'fill-opacity': 0.85 }), P('M-16 -8 Q-4 -16 10 -14', null, { stroke: '#fff', 'stroke-width': 6 })],
    cap: () => [O(0, 4, 32, 22, '#EA7468'), O(0, -4, 32, 20, '#F08A7E'), O(0, -4, 18, 10, '#F9C8A8', { 'stroke-width': 3 })],
    hermit: () => [P('M-36 16 L-48 28 M-26 20 L-34 34 M-14 22 L-18 36', null, { 'stroke-width': 6, stroke: '#C9583F' }), O(-34, 8, 15, 12, '#F08A7E'), O(-42, -5, 4, 5, '#fff', { 'stroke-width': 3 }), O(-31, -7, 4, 5, '#fff', { 'stroke-width': 3 }),
      P('M-26 18 Q-30 -28 8 -32 Q46 -28 42 4 Q36 26 6 24 Z', '#F3C98B'), P('M28 2 Q24 -16 6 -14 Q-8 -8 0 4 Q10 10 14 0', null)],
    weed: () => [P('M-46 26 Q-50 -6 -30 2 Q-32 -26 -10 -12 Q-2 -36 12 -12 Q34 -26 32 2 Q52 -4 46 26Z', '#7C9A52'), P('M-24 22 Q-26 8 -18 2 M0 22 Q-4 2 2 -8 M24 22 Q28 10 20 4', null, { 'stroke-width': 3 })],
    net: () => [P('M-40 10 Q-36 -28 2 -26 Q44 -22 38 10 Q26 30 -4 26 Q-34 26 -40 10Z', '#CFE6F7'), P('M-32 -8 L20 24 M-18 -22 L36 12 M4 -26 L38 -2 M-38 10 L-6 26 M30 -14 L-20 24 M8 -24 L-36 12 M38 6 L10 26', null, { stroke: '#3E78B2' }), P('M36 12 Q56 18 48 34', null, { stroke: '#3E78B2' })],
    star: () => [O(0, 6, 62, 40, '#A9DCEE'), P('M0 -32 L9 -8 L36 -8 L14 8 L24 34 L0 18 L-24 34 L-14 8 L-36 -8 L-9 -8Z', '#F7A65A', { 'stroke-width': 5 }), O(0, 4, 3, 3, INK), O(-14, -2, 2, 2, INK), O(14, -2, 2, 2, INK)],
    anemone: () => [P('M-58 34 Q-60 4 -24 6 L30 8 Q62 8 58 34Z', '#B9B6C6'), P('M-38 10 Q-38 -22 -14 -22 Q10 -22 10 10Z', '#D9605A'), P('M-20 -14 Q-14 -8 -8 -14', null, { 'stroke-width': 3 }),
      P('M26 10 L26 -6 Q36 -12 46 -6 L46 10Z', '#F7B8CF'), P('M26 -8 Q14 -18 16 -28 M32 -10 Q26 -24 30 -34 M40 -10 Q46 -24 42 -34 M46 -8 Q58 -18 56 -28', null, { stroke: '#D46A93', 'stroke-width': 6 })],
    limpet: () => [P('M-58 34 Q-56 4 -30 10 L36 10 Q60 8 56 34Z', '#B9B6C6'), P('M-34 12 L-2 -30 L34 12Z', '#E9D3A8'), P('M-2 -30 L-14 12 M-2 -30 L12 12', null, { 'stroke-width': 3 })]
  };

  const tides = () => FINDS.filter(f => !(ctx.data.sorted || []).includes(f.id));
  function bank() { return ctx.el('p', 'bank', '🪙 ' + ctx.credits() + ' credits'); }
  function back() { return ctx.choiceBtn('🏝️ Back to the island', () => ctx.home()); }

  function open(b, c) {
    leave();
    ctx = c; body = b;
    state = { step: 0, find: null, wrong: false, msg: '' };
    if (!Array.isArray(ctx.data.sorted)) ctx.data.sorted = [];
    ctx.at('walk', 'the sand');
    const left = tides();
    if (left.length) { state.step = left[0].step; draw(); } else if (ctx.data.done.includes('walk')) again(); else sum();
  }
  function leave() { ctx = body = state = null; }

  function scene() {
    const svg = S('svg', { viewBox: '0 0 800 600', class: 'bwScene', role: 'group', 'aria-label': TIDE[state.step] });
    svg.append(S('rect', { width: 800, height: 600, fill: '#FBE9A6' }), S('rect', { width: 800, height: 92, fill: '#DDF3FA' }), O(680, 46, 30, 30, '#FBDD6B'));
    // wet sand with ripples, seen once the water has gone
    svg.append(S('rect', { y: 92, width: 800, height: LINE[0] - 92, fill: '#EFD79A' }));
    for (let i = 0; i < 7; i++) svg.append(P(`M${40 + (i % 2) * 60} ${150 + i * 48} q40 -12 80 0 t80 0 M${440 + (i % 3) * 50} ${170 + i * 44} q40 -12 80 0 t80 0`, null, { stroke: '#D9BC78', 'stroke-width': 3 }));
    const y = LINE[state.step], from = state.from === undefined ? y : LINE[state.from];
    FINDS.filter(f => f.step <= state.step).forEach(f => {
      const sorted = ctx.data.sorted.includes(f.id);
      if (sorted && f.take) return;                          // it is in the basket now
      const g = S('g', { transform: `translate(${f.x} ${f.y})`, class: 'bwFind' + (sorted ? ' ok' : '') + (state.find === f ? ' on' : '') });
      g.append(S('circle', { r: 64, class: 'bwHit' }), S('g', { transform: 'scale(1.15)' }, PIC[f.id]()));
      if (sorted) g.append(S('text', { x: 44, y: -26, 'font-size': 34, 'text-anchor': 'middle' }, ['💚']));
      else {
        g.setAttribute('role', 'button'); g.setAttribute('tabindex', '0'); g.setAttribute('aria-label', f.name);
        const go = () => { state.find = f; state.wrong = false; state.msg = ''; state.from = undefined; ctx.blip(560, 0.08); draw(true); };
        g.addEventListener('click', go);
        g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
      }
      svg.append(g);
    });
    // the sea lies over whatever the tide has not uncovered yet
    const wave = 'M-60 0 q40 22 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 V-420 H-60Z';
    const sea = S('g', { class: 'bwSea' }, [S('g', { class: 'bwWave' }, [S('path', { d: wave, fill: '#fff', transform: 'translate(0 10)' }), P(wave, '#8EC5EA', { stroke: 'none' })])]);
    sea.style.transform = `translateY(${from}px)`;
    const sky = [S('rect', { width: 800, height: 92, fill: '#DDF3FA' }), O(680, 46, 30, 30, '#FBDD6B'), P('M0 92 H800', null)];
    svg.append(sea, ...sky);
    if (from !== y) requestAnimationFrame(() => requestAnimationFrame(() => { sea.style.transform = `translateY(${y}px)`; }));
    const wrap = ctx.el('div', 'bwWrap');
    wrap.append(svg);
    return wrap;
  }

  function draw(scroll) {
    const left = tides(), here = left.filter(f => f.step <= state.step), f = state.find;
    const box = ctx.el('div', 'bwCard');
    if (f) {
      box.append(ctx.el('p', 'question', f.name), ctx.el('p', '', '🔍 ' + f.look));
      if (state.solved) {
        box.append(ctx.el('p', 'feedback', (f.take ? '🧺 ' : '💚 ') + f.why));
        box.append(ctx.choiceBtn('Keep looking ➜', () => { state.find = null; state.solved = false; draw(); }));
      } else {
        box.append(ctx.el('p', 'feedback', state.msg));
        const row = ctx.el('div', 'bwRow');
        row.append(ctx.choiceBtn('🧺 Take it', () => choose(true)), ctx.choiceBtn('🌊 Leave it', () => choose(false)));
        box.append(row, ctx.flagBtn('Beach walk: ' + f.name));
      }
    } else if (here.length) {
      box.append(ctx.el('p', 'question', TIDE[state.step]), ctx.el('p', '', here.length === 1 ? 'One more thing to find here. Tap it to look closely.' : `${here.length} things to find here. Tap one to look closely.`));
    } else if (left.length) {
      box.append(ctx.el('p', 'question', 'You looked at everything here.'), ctx.el('p', '', 'The sea covers more things. What could be under there?'));
      box.append(ctx.choiceBtn('🌊 Wait for the tide to go out', () => { state.from = state.step; state.step = left[0].step; ctx.blip(300, 0.5); draw(); state.from = undefined; }));
    } else {
      box.append(ctx.el('p', 'question', 'You found all eight!'), ctx.el('p', '', 'Did you see the rule? We took what people left behind. We left what was alive, or somebody\'s home.'));
      box.append(ctx.choiceBtn('When does the sea come back? ➜', sum));
    }
    body.replaceChildren(bank(), scene(), box, back());
    if (scroll) box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function choose(take) {
    const f = state.find;
    if (take !== f.take) { state.wrong = true; state.msg = 'Look again. ' + f.hint; ctx.blip(300, 0.15); draw(true); return; }
    ctx.data.sorted.push(f.id);
    ctx.tried(!state.wrong);
    state.solved = true;
    ctx.blip(880, 0.12);
    ctx.save();
    draw(true);
  }

  // The tide clock: six hours on from low tide, across twelve
  function sum() {
    ctx.at('walk', 'the tide clock');
    const [low, high] = SUMS[Math.floor(Math.random() * SUMS.length)];
    const picks = ctx.shuffled([high, low + 1, 12]);
    let wrong = false;
    const show = (msg, done) => {
      const face = S('svg', { viewBox: '0 0 240 240', class: 'bwClock', role: 'img', 'aria-label': `A clock. Low tide is at ${low}.` });
      face.append(O(120, 120, 108, 108, '#fff'));
      const pt = (h, r) => [120 + Math.sin(h * Math.PI / 6) * r, 120 - Math.cos(h * Math.PI / 6) * r];
      if (msg || done) {                                      // the six hops, as a hint
        const [x0, y0] = pt(low, 66), [x1, y1] = pt(low + 6, 66);
        face.append(P(`M${x0} ${y0} A66 66 0 0 1 ${x1} ${y1}`, null, { stroke: '#8EC5EA', 'stroke-width': 14 }));
      }
      for (let h = 1; h <= 12; h++) {
        const [x, y] = pt(h, 88);
        if (h === low || (done && h === high)) face.append(O(x, y, 17, 17, h === low ? '#FBE9A6' : '#8EC5EA', { 'stroke-width': 3 }));
        face.append(S('text', { x, y: y + 7, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 800, fill: INK }, [String(h)]));
      }
      const [hx, hy] = pt(done ? high : low, 52);
      face.append(P(`M120 120 L${hx} ${hy}`, null, { 'stroke-width': 9 }), P('M120 120 L120 56', null, { 'stroke-width': 5 }), O(120, 120, 6, 6, INK));
      const box = ctx.el('div', 'bwCard');
      box.append(ctx.el('p', '', 'The Moon pulls on the sea, and the Earth turns. So the water on a beach goes out and comes in, again and again.'));
      box.append(ctx.el('p', 'question', `Low tide was at ${low} o'clock. The sea takes about 6 hours to come all the way in. When is high tide?`));
      box.append(ctx.el('p', 'feedback', msg || ''));
      if (!done) picks.forEach(h => box.append(ctx.choiceBtn(`About ${h} o'clock`, () => {
        if (h === high) { ctx.tried(!wrong); ctx.blip(880, 0.12); show(`Yes! 6 hours after ${low} is ${high}. Time to go back up the beach.`, true); }
        else { wrong = true; ctx.blip(300, 0.15); show(`Not yet. Start at ${low} and count six hops round the clock. After 12 comes 1.`); }
      })));
      else box.append(ctx.choiceBtn('Finish the walk 🦀', end));
      body.replaceChildren(bank(), face, box, back());
    };
    show('');
  }
  function end() {
    const first = ctx.finish('walk', 6, 'tidepool');
    again(first);
  }
  function again(first) {
    const box = ctx.el('div', 'bwCard'), src = ctx.thumb('tidepool');
    if (src) { const img = ctx.el('img', 'bwPrize'); img.src = src; img.alt = 'A tide pool with a crab'; box.append(img); } else box.append(ctx.el('span', 'bigEmoji', '🦀'));
    box.append(ctx.el('p', 'question', first ? 'You got a tide pool and 6 credits!' : 'You finished the beach walk.'));
    if (first) box.append(ctx.el('p', '', 'The tide pool is in your bag. You can put it in any room.'));
    box.append(ctx.el('p', 'bwAway', '🥣 Away from the screen: fill a bowl with water and find five small things. Guess first: which will float, and which will sink? Then try them.'));
    box.append(ctx.choiceBtn('🔁 Walk again', () => { ctx.data.sorted = []; ctx.save(); state = { step: 0, find: null, wrong: false, msg: '' }; ctx.at('walk', 'the sand'); draw(); }));
    body.replaceChildren(bank(), box, back());
  }

  window.Sections.beach = { open, leave };
})();
