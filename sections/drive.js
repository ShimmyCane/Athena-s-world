// Athena's world: driving an RV to a new campsite (3.4.0). Plan the way on a road map, work out the miles, drive.
// The RV stays parked there. All four campsites visited wins a postcard board.
// Same contract as the other sections (CONTRACT.md), plus ctx.rv() (the RV that is open) and ctx.park(spot).
// Its key is 'drive', its save is v3.drive = { visited, done }. The miles are made up for the game.
window.Sections = window.Sections || {};
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg', INK = '#3B3A4A';
  const SPOTS = {                                           // x, y on the map; sky, land and far hills on the road
    forest:   { x: 170, y: 125, icon: '🌲', name: 'the forest',    sky: '#E0F3E4', land: '#8CCB7E', far: '#B9D8A8' },
    mountain: { x: 630, y: 125, icon: '⛰️', name: 'the mountains', sky: '#E2E9F8', land: '#CDEFE0', far: '#D9C8F0' },
    desert:   { x: 630, y: 405, icon: '🌵', name: 'the desert',    sky: '#FDE9D6', land: '#F2D36B', far: '#E59A6E' },
    lake:     { x: 170, y: 405, icon: '🦆', name: 'the pond',      sky: '#D9F0FA', land: '#B9D8A8', far: '#8CCB7E' }
  };
  const ROADS = [['forest', 'mountain', 40], ['mountain', 'desert', 70], ['desert', 'lake', 50], ['lake', 'forest', 30], ['forest', 'desert', 90]];
  const miles = (a, b) => { const r = ROADS.find(([x, y]) => (x === a && y === b) || (x === b && y === a)); return r ? r[2] : 0; };
  let ctx = null, body = null, st = null, timer = 0;

  const S = (tag, at, kids) => {
    const e = document.createElementNS(NS, tag);
    for (const k in at || {}) e.setAttribute(k, at[k]);
    (kids || []).forEach(k => e.append(k));
    return e;
  };
  const P = (d, fill, o) => S('path', { d, fill: fill || 'none', stroke: INK, 'stroke-width': 4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', ...o });
  const R = (x, y, w, h, fill, o) => S('rect', { x, y, width: w, height: h, rx: 8, fill, stroke: INK, 'stroke-width': 4, ...o });
  const T = (x, y, text, size, o) => S('text', { x, y, 'font-size': size, 'text-anchor': 'middle', 'font-weight': 800, fill: INK, ...o }, [text]);
  const calm = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const visited = () => Array.isArray(ctx.data.visited) ? ctx.data.visited.filter(k => SPOTS[k]) : (ctx.data.visited = []);

  function open(b, c) {
    leave();
    ctx = c; body = b;
    if (!ctx.rv()) return ctx.home();                        // another player, or not in an RV
    plan();
  }
  function leave() { clearTimeout(timer); ctx = body = st = null; }
  function plan() {
    const rv = ctx.rv();
    st = { rv, route: [rv.spot], wrong: false };
    ctx.at('', '');
    draw();
  }

  function map() {
    const here = st.route[st.route.length - 1], svg = S('svg', { viewBox: '0 0 800 530', class: 'dvMap', role: 'group', 'aria-label': 'A road map with four campsites' });
    svg.append(S('rect', { width: 800, height: 530, fill: '#EAF6E4' }));
    ROADS.forEach(([a, b, m]) => {
      const A = SPOTS[a], B = SPOTS[b], bend = a === 'forest' && b === 'desert';   // one road winds across the middle
      const d = bend ? `M${A.x} ${A.y} C ${A.x + 300} ${A.y - 20}, ${A.x - 20} ${B.y + 10}, ${B.x} ${B.y}` : `M${A.x} ${A.y} L${B.x} ${B.y}`;
      const used = st.route.some((k, i) => i && ((st.route[i - 1] === a && k === b) || (st.route[i - 1] === b && k === a)));
      svg.append(P(d, null, { 'stroke-width': 26 }), P(d, null, { stroke: used ? '#F9C8A8' : '#D3D4DE', 'stroke-width': 18 }), P(d, null, { stroke: '#fff', 'stroke-width': 3, 'stroke-dasharray': '12 14' }));
      const mx = bend ? 360 : (A.x + B.x) / 2, my = bend ? 235 : (A.y + B.y) / 2;
      svg.append(R(mx - 58, my - 22, 116, 40, '#fff'), T(mx, my + 6, m + ' miles', 22));
    });
    for (const k in SPOTS) {
      const s = SPOTS[k], next = miles(here, k) > 0, g = S('g', { class: 'dvStop' + (next ? ' next' : ''), transform: `translate(${s.x} ${s.y})` });
      g.append(S('circle', { r: 66, fill: s.sky, stroke: INK, 'stroke-width': k === here ? 9 : 4 }), T(0, 14, s.icon, 58), R(-82, 60, 164, 36, '#fff'), T(0, 85, s.name, 22));
      if (k === st.rv.spot) g.append(T(-56, -40, '🚐', 40));
      if (visited().includes(k)) g.append(T(58, -40, '⭐', 34));
      g.setAttribute('role', 'button'); g.setAttribute('tabindex', '0');
      g.setAttribute('aria-label', s.name + (next ? ', ' + miles(here, k) + ' miles from here' : ''));
      const go = () => tap(k);
      g.addEventListener('click', go);
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
      svg.append(g);
    }
    const w = ctx.el('div', 'dvWrap');
    w.append(svg);
    return w;
  }
  function tap(k) {
    const r = st.route, here = r[r.length - 1];
    if (k === here) return;
    if (r.length > 1 && r[r.length - 2] === k) r.pop();                                   // back the way you came: undo
    else if (miles(here, k) && r.length < 5) r.push(k);
    else { st.msg = 'No road goes straight there from ' + SPOTS[here].name + '. Go through another campsite.'; ctx.blip(260, 0.15); return draw(); }
    st.msg = ''; ctx.blip(520, 0.08); draw();
  }

  const legs = () => st.route.slice(1).map((k, i) => miles(st.route[i], k));
  const total = () => legs().reduce((a, b) => a + b, 0);
  function shell(top, card) {
    const back = ctx.choiceBtn('🚐 Back to the RV', () => ctx.home());
    body.replaceChildren(ctx.el('p', 'bank', '🪙 ' + ctx.credits() + ' credits'), top, card, back);
  }
  function draw() {
    const card = ctx.el('div', 'dvCard'), r = st.route, dest = r[r.length - 1], ok = r.length > 1 && dest !== st.rv.spot;
    card.append(ctx.el('p', 'question', `${st.rv.name} is parked at ${SPOTS[st.rv.spot].name}. Where next?`));
    const m = ctx.el('p', st.msg ? 'feedback' : '', st.msg || (r.length === 1 ? 'Tap a campsite to drive there. A road joins it to where you are.' : 'Your way: ' + r.map(k => SPOTS[k].icon).join(' ➜ ') + '   ' + legs().map(n => n + ' miles').join(' + ')));
    m.setAttribute('role', 'status');
    card.append(m);
    const row = ctx.el('div', 'dvRow'), undo = ctx.choiceBtn('↩️ Undo', () => { r.pop(); st.msg = ''; draw(); }), go = ctx.choiceBtn('🚐 Let\'s go!', ask);
    undo.disabled = r.length < 2; go.disabled = !ok; go.classList.add('dvGo');
    row.append(undo, go);
    card.append(row);
    shell(map(), card);
  }

  // Before setting off: one sum about the road
  function ask() {
    const dest = st.route[st.route.length - 1], L = legs(), sum = total();
    ctx.at(dest, SPOTS[dest].name);
    const one = L.length === 1, right = one ? sum - 10 : sum;
    const q = one ? `The road is ${sum} miles. You have driven 10. How many miles are left?` : `Your way is ${L.join(' + ')} miles. How far is that altogether?`;
    const picks = ctx.shuffled([right, right + 10, one ? right + 20 : right - 10]);
    const show = msg => {
      const card = ctx.el('div', 'dvCard');
      card.append(ctx.el('p', 'question', q));
      if (msg) { const m = ctx.el('p', 'feedback', msg); m.setAttribute('role', 'status'); card.append(m); }
      picks.forEach(n => card.append(ctx.choiceBtn(n + ' miles', () => {
        if (n === right) { ctx.tried(!st.wrong); ctx.blip(880, 0.12); drive(); }
        else { st.wrong = true; ctx.blip(300, 0.15); show(one ? `Not yet. Start at ${sum} and take away 10.` : `Not yet. Add the tens: ${L.map(n => n / 10).join(' + ')}, then put a 0 on the end.`); }
      })));
      shell(road(st.rv.spot, false), card);
    };
    show('');
  }

  // ---- The road, seen from the side ----
  const LAND = {                                            // one thing that stands by the road at each campsite
    forest: x => [R(x - 6, 190, 12, 40, '#C08A5E'), P(`M${x - 38} 196 L${x} 130 L${x + 38} 196Z`, '#6FB56A'), P(`M${x - 30} 166 L${x} 108 L${x + 30} 166Z`, '#8CCB7E')],
    mountain: x => [P(`M${x - 90} 232 L${x} 70 L${x + 90} 232Z`, '#D9C8F0'), P(`M${x - 31} 126 L${x} 70 L${x + 31} 126 L${x + 10} 112 L${x - 8} 130Z`, '#fff')],
    desert: x => [R(x - 12, 130, 24, 102, '#6FB56A', { rx: 12 }), R(x - 44, 158, 20, 44, '#6FB56A', { rx: 10 }), R(x + 24, 142, 20, 48, '#6FB56A', { rx: 10 }), R(x - 34, 190, 30, 14, '#6FB56A'), R(x + 6, 178, 30, 14, '#6FB56A')],
    lake: x => [S('ellipse', { cx: x, cy: 222, rx: 80, ry: 18, fill: '#8EC5EA', stroke: INK, 'stroke-width': 4 }), T(x, 220, '🦆', 30), P(`M${x - 74} 222 V170 M${x - 60} 222 V186`, null, { stroke: '#6FB56A', 'stroke-width': 6 })]
  };
  const RIG = {                                             // the four RVs, driving to the right; wheels at y 262
    van:     { body: () => [R(270, 150, 190, 96, '#FFFDF7', { rx: 30 }), R(448, 188, 62, 58, '#FFFDF7', { rx: 14 }), R(458, 196, 36, 26, '#D8F0FF'), R(270, 214, 240, 14, '#8FD6CF'), R(296, 170, 56, 38, '#D8F0FF'), R(378, 168, 42, 72, '#FFFDF7')], wheels: [316, 472] },
    trailer: { body: () => [R(150, 152, 210, 94, '#D3D4DE', { rx: 46 }), R(188, 176, 56, 34, '#D8F0FF'), R(278, 174, 40, 68, '#FFFDF7'), P('M360 232 H392', null, { 'stroke-width': 8 }), R(392, 200, 150, 48, '#F08A7E'), R(434, 160, 62, 46, '#F08A7E', { rx: 16 }), R(446, 170, 40, 26, '#D8F0FF')], wheels: [230, 288, 424, 512] },
    skoolie: { body: () => [R(190, 146, 290, 100, '#F4C95D', { rx: 18 }), R(466, 196, 64, 50, '#F4C95D', { rx: 12 }), ...[0, 1, 2, 3, 4].map(i => R(208 + i * 52, 166, 38, 34, '#D8F0FF')), R(190, 214, 340, 8, INK)], wheels: [244, 296, 486] },
    motor:   { body: () => [R(170, 132, 330, 114, '#FFF3D6', { rx: 22 }), R(440, 150, 56, 50, '#D8F0FF'), R(196, 162, 70, 38, '#D8F0FF'), R(290, 162, 70, 38, '#D8F0FF'), R(382, 158, 40, 82, '#FFF3D6'), R(170, 212, 330, 14, '#B9A2E3')], wheels: [224, 276, 454] }
  };
  function road(spot, moving) {
    const s = SPOTS[spot], svg = S('svg', { viewBox: '0 0 800 300', class: 'dvRoad' + (moving ? ' moving' : ''), role: 'img', 'aria-label': `Your RV on the road near ${s.name}` });
    const scenery = S('g', { class: 'dvScenery' });
    [0, 800].forEach(off => [90, 330, 590].forEach((x, i) => scenery.append(S('g', { transform: `translate(${off} ${i % 2 ? 6 : 0})` }, LAND[spot](x)))));
    svg.append(S('rect', { width: 800, height: 300, fill: s.sky }), S('circle', { cx: 710, cy: 54, r: 30, fill: '#FBDD6B', stroke: INK, 'stroke-width': 4 }),
      P('M0 190 Q120 130 260 188 T540 184 T800 190 V232 H0Z', s.far), scenery,
      S('rect', { y: 232, width: 800, height: 68, fill: s.land }), R(-10, 246, 820, 40, '#B9B6C6'), P('M-10 266 H810', null, { stroke: '#fff', 'stroke-width': 5, class: 'dvLine' }));
    const rig = RIG[st.rv.theme] || RIG.van, car = S('g', { class: 'dvCar' }, rig.body());
    rig.wheels.forEach(x => car.append(S('g', { transform: `translate(${x} 250)` }, [S('g', { class: 'dvWheel' }, [S('circle', { r: 22, fill: '#5a5870', stroke: INK, 'stroke-width': 4 }), S('circle', { r: 9, fill: '#D3D4DE' }), P('M-16 0 H16 M0 -16 V16', null, { stroke: '#D3D4DE', 'stroke-width': 3 })])])));
    svg.append(car);
    const w = ctx.el('div', 'dvWrap');
    w.append(svg);
    return w;
  }
  function drive() {
    const mine = st, route = st.route, sum = total(), dest = route[route.length - 1], STEPS = 8;
    let i = 0;
    const tick = () => {
      if (st !== mine) return;
      const gone = Math.round(sum * i / STEPS / 5) * 5;
      let run = 0, leg = 1;                                   // which road we are on: the scenery is where that road ends
      for (const n of legs()) { if (gone <= run + n) break; run += n; leg++; }
      const near = route[Math.min(leg, route.length - 1)];
      const card = ctx.el('div', 'dvCard');
      card.append(ctx.el('p', 'question', `On the way to ${SPOTS[dest].name}…`), ctx.el('p', 'feedback', `${gone} miles done, ${sum - gone} to go`));
      if (i === 0 || near !== mine.near) { mine.near = near; shell(road(near, true), card); }
      else body.querySelector('.dvCard').replaceWith(card);
      if (i % 2 === 0) ctx.blip(160, 0.2, 'triangle');
      if (i++ < STEPS) timer = setTimeout(tick, calm() ? 80 : 600);
      else arrive();
    };
    tick();
    const top = body.querySelector('.dvWrap');
    if (top && top.getBoundingClientRect().top < 60) top.scrollIntoView({ block: 'start' });
  }
  function arrive() {
    const dest = st.route[st.route.length - 1], from = st.rv.spot, v = visited();
    ctx.park(dest);
    [from, dest].forEach(k => { if (!v.includes(k)) v.push(k); });
    ctx.data.visited = v;
    let won = false;
    if (v.length === Object.keys(SPOTS).length) won = ctx.finish('all', 6, 'postcards'); else ctx.save();
    [523, 659, 784].forEach((f, k) => ctx.blip(f, 0.2 + k * 0.1));
    const card = ctx.el('div', 'dvCard');
    card.append(ctx.el('p', 'question', `You made it to ${SPOTS[dest].name}! ${SPOTS[dest].icon}`), ctx.el('p', '', `Campsites you have camped at: ${v.length} of 4.`));
    if (won) {
      const src = ctx.thumb('postcards');
      if (src) { const img = ctx.el('img', 'dvPrize'); img.src = src; img.alt = 'A postcard board'; card.append(img); }
      card.append(ctx.el('p', 'feedback', 'All four! You got a postcard board and 6 credits. It is in your bag.'));
    }
    card.append(ctx.el('p', 'dvAway', '✉️ Away from the screen: draw a postcard from this campsite. Write who it is for, and one thing you can see, hear and smell there.'));
    card.append(ctx.choiceBtn('🏕️ See your campsite', () => ctx.home(true)), ctx.choiceBtn('🗺️ Drive somewhere else', plan));
    shell(road(dest, false), card);
  }

  window.Sections.drive = { open, leave, miles, SPOTS: Object.keys(SPOTS) };
})();
