// Family life: make breakfast, teach the teddy, make a tune. See CONTRACT.md for ctx.
window.Sections = window.Sections || {};
(function () {
  const INK = '#3b3a4a';
  let ctx = null, body = null, panel = null;
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
  const clearTimers = () => { timers.forEach(clearTimeout); timers.clear(); };
  const calm = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const rnd = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const plus = list => list.join(' + ');
  const andList = list => list.length < 2 ? list.join('') : list.slice(0, -1).join(', ') + ' and ' + list[list.length - 1];

  // ---- Small building helpers (drawn pictures are fixed strings; typed text only ever goes through textContent) ----
  const el = (t, c, x) => ctx.el(t, c, x);
  const pic = (cls, svg) => { const s = el('span', cls); s.setAttribute('aria-hidden', 'true'); s.innerHTML = svg; return s; };
  const svg = (w, h, inner) => `<svg viewBox="0 0 ${w} ${h}" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="none">${inner}</svg>`;
  function button(cls, label, onClick) {
    const b = el('button', cls);
    b.type = 'button';
    if (label) b.setAttribute('aria-label', label);
    b.onclick = onClick;
    return b;
  }
  function screen(act, label, title) {
    ctx.at(act, label);
    body.className = body.className.replace(/\s*family-(menu|breakfast|teddy|tune)\b/g, '') + ' family-' + (act || 'menu');
    if (panel) { panel.classList.add('family-in'); panel.classList.toggle('family-act', !!act); }
    const bank = el('p', 'bank', '🪙 ' + ctx.credits() + ' credits');
    if (!act) { body.replaceChildren(bank); return; }
    const head = el('div', 'family-head');
    const back = button('family-back', '', () => { stopAll(); menu(); });
    back.textContent = '⬅ Family';
    head.append(back, el('h2', 'family-title', title), bank);
    body.replaceChildren(head);
  }
  const toTop = () => { if (panel) panel.scrollTop = 0; };
  function dots(n, at) {
    const d = el('div', 'family-dots');
    d.setAttribute('aria-label', `${Math.min(at + 1, n)} of ${n}`);
    for (let i = 0; i < n; i++) d.append(el('span', i < at ? 'done' : i === at ? 'now' : ''));
    return d;
  }

  // ---- Drawings ----
  const FOOD_SVG = {
    egg: svg(60, 60, '<path d="M30 7 Q46 5 50 20 Q60 32 48 43 Q42 56 27 52 Q10 54 8 38 Q2 24 15 17 Q20 7 30 7Z" fill="#fff"/><circle cx="30" cy="30" r="11" fill="#FFC94D"/><path d="M25 27 Q27 23 31 23" stroke="#fff"/>'),
    toast: svg(60, 60, '<path d="M14 54 Q10 54 10 50 L10 28 Q3 24 6 15 Q10 6 30 6 Q50 6 54 15 Q57 24 50 28 L50 50 Q50 54 46 54Z" fill="#D99A5B"/><path d="M17 47 L17 25 Q11 21 14 16 Q18 12 30 12 Q42 12 46 16 Q49 21 43 25 L43 47Z" fill="#FBDFA9" stroke="none"/><path d="M24 25 L36 23 L37 34 L25 35Z" fill="#FFE97A" stroke-width="2"/>'),
    straw: svg(60, 60, '<path d="M30 56 Q8 42 9 25 Q11 14 30 16 Q49 14 51 25 Q52 42 30 56Z" fill="#F0685F"/><path d="M30 17 L18 20 L21 12 L14 8 L25 9 L30 3 L35 9 L46 8 L39 12 L42 20Z" fill="#8CC98A" stroke-width="2.5"/><path d="M20 29v2M30 27v2M40 29v2M25 38v2M35 38v2M30 47v1" stroke="#FFE9A6"/>'),
    fish: svg(60, 60, '<path d="M42 30 L56 17 L54 30 L56 43Z" fill="#7FB9DC"/><path d="M4 31 Q16 12 32 16 Q42 20 46 30 Q42 41 32 45 Q16 49 4 31Z" fill="#9AD0EE"/><path d="M22 20 Q29 31 22 42" /><circle cx="14" cy="28" r="2" fill="#3b3a4a"/><path d="M31 26 Q34 30 31 34"/>')
  };
  const eyes = (x1, x2, y) => `<ellipse cx="${x1}" cy="${y}" rx="3" ry="4" fill="${INK}" stroke="none"/><ellipse cx="${x2}" cy="${y}" rx="3" ry="4" fill="${INK}" stroke="none"/>`;
  const blush = (x1, x2, y) => `<circle cx="${x1}" cy="${y}" r="5" fill="#F39BAA" opacity=".6" stroke="none"/><circle cx="${x2}" cy="${y}" r="5" fill="#F39BAA" opacity=".6" stroke="none"/>`;
  const grin = (happy, x, y) => happy ? `<path d="M${x - 10} ${y} Q${x} ${y + 15} ${x + 10} ${y}Z" fill="#D9605A"/>` : `<path d="M${x - 8} ${y} Q${x} ${y + 8} ${x + 8} ${y}"/>`;
  const FACES = {
    rose: h => svg(120, 104, `<path d="M18 110 Q20 86 46 84 L74 84 Q100 86 102 110Z" fill="#D9C8F0"/><circle cx="60" cy="14" r="12" fill="#E4E4EC"/><path d="M30 50 Q28 18 60 18 Q92 18 90 50Z" fill="#E4E4EC"/><ellipse cx="60" cy="54" rx="28" ry="30" fill="#F6CFAE"/><path d="M32 48 Q38 26 60 28 Q82 26 88 48 Q72 42 60 32 Q48 42 32 48Z" fill="#E4E4EC"/>${eyes(49, 71, 55)}${blush(41, 79, 66)}<circle cx="49" cy="55" r="9" stroke-width="2.5"/><circle cx="71" cy="55" r="9" stroke-width="2.5"/><path d="M58 55h4" stroke-width="2.5"/>${grin(h, 60, 69)}<circle cx="48" cy="93" r="3" fill="#fff" stroke-width="2"/><circle cx="60" cy="96" r="3" fill="#fff" stroke-width="2"/><circle cx="72" cy="93" r="3" fill="#fff" stroke-width="2"/>`),
    bo: h => svg(120, 104, `<path d="M8 110 Q12 84 44 82 L76 82 Q108 84 112 110Z" fill="#8EC5EA"/><circle cx="29" cy="54" r="7" fill="#B77B52"/><circle cx="91" cy="54" r="7" fill="#B77B52"/><path d="M30 42 Q30 88 60 88 Q90 88 90 42 Q88 22 60 22 Q32 22 30 42Z" fill="#B77B52"/><path d="M28 40 Q28 10 60 10 Q92 10 92 40Z" fill="#F08A7E"/><path d="M26 40 Q60 28 104 40 Q100 48 88 44 Q58 36 28 45Z" fill="#F7B5AC"/>${eyes(48, 72, 54)}${grin(h, 60, 74)}<path d="M60 65 Q50 60 42 70 Q52 76 60 70 Q68 76 78 70 Q70 60 60 65Z" fill="#4a3328"/>`),
    pip: h => svg(120, 104, `<path d="M28 112 Q30 92 48 90 L72 90 Q90 92 92 112Z" fill="#FBE9A6"/><circle cx="31" cy="62" r="6" fill="#FBDCC4"/><circle cx="89" cy="62" r="6" fill="#FBDCC4"/><circle cx="60" cy="62" r="29" fill="#FBDCC4"/><path d="M31 56 Q28 30 48 32 Q50 18 60 28 Q72 16 73 32 Q92 32 89 56 Q80 42 68 46 Q58 40 50 47 Q38 44 31 56Z" fill="#C9803D"/>${eyes(50, 70, 63)}${blush(42, 78, 72)}${grin(h, 60, 74)}`),
    cat: h => svg(120, 104, `<path d="M30 112 Q30 88 60 88 Q90 88 90 112Z" fill="#F5B26B"/><path d="M32 50 L30 18 L50 32 Q60 29 70 32 L90 18 L88 50Z" fill="#F5B26B"/><path d="M36 30 L37 42 L45 35ZM84 30 L83 42 L75 35Z" fill="#F7C6CF" stroke-width="2"/><ellipse cx="60" cy="61" rx="31" ry="28" fill="#F5B26B"/><path d="M60 34v10M51 36v7M69 36v7" stroke="#C97F3A"/><ellipse cx="60" cy="74" rx="14" ry="10" fill="#FFF3E2" stroke="none"/>${h ? '<path d="M43 60 Q48 53 53 60M67 60 Q72 53 77 60"/>' : eyes(48, 72, 58)}<path d="M56 67h8l-4 4z" fill="#F08A7E" stroke-width="2"/><path d="M60 71 Q56 79 51 75M60 71 Q64 79 69 75" stroke-width="2.5"/><path d="M26 64l-16-3M27 71l-15 4M94 64l16-3M93 71l15 4" stroke-width="2"/>`)
  };
  const TEDDY = mood => svg(130, 130, `<path d="M28 134 Q24 96 65 94 Q106 96 102 134Z" fill="#D9A673"/><ellipse cx="65" cy="122" rx="20" ry="18" fill="#F5DDBB"/><circle cx="33" cy="29" r="16" fill="#D9A673"/><circle cx="33" cy="29" r="7" fill="#F5DDBB" stroke="none"/><circle cx="97" cy="29" r="16" fill="#D9A673"/><circle cx="97" cy="29" r="7" fill="#F5DDBB" stroke="none"/><ellipse cx="65" cy="58" rx="42" ry="40" fill="#D9A673"/><ellipse cx="65" cy="72" rx="20" ry="16" fill="#F5DDBB"/><ellipse cx="65" cy="64" rx="6" ry="4.500" fill="${INK}"/>${mood === 'happy' ? '<path d="M43 52 Q49 44 55 52M75 52 Q81 44 87 52"/><path d="M56 73 Q65 88 74 73Z" fill="#D9605A"/>' : `<circle cx="49" cy="51" r="4" fill="${INK}"/><circle cx="81" cy="51" r="4" fill="${INK}"/>${mood === 'think' ? '<path d="M42 41 L54 38M76 36 Q82 34 88 39"/><path d="M59 78 Q65 74 71 78"/>' : '<path d="M57 75 Q65 82 73 75"/>'}`}<path d="M48 97 L65 104 L82 97 L82 113 L65 106 L48 113Z" fill="#F08A7E"/><rect x="100" y="86" width="9" height="26" rx="3" fill="#fff" transform="rotate(20 104 99)"/><circle cx="99" cy="110" r="10" fill="#D9A673"/>`);
  const MENU_PIC = {
    breakfast: () => svg(200, 130, `<rect x="4" y="66" width="192" height="60" rx="14" fill="#F9C8A8"/><path d="M4 84 Q20 98 36 84 Q52 98 68 84 Q84 98 100 84 Q116 98 132 84 Q148 98 164 84 Q180 98 196 84" stroke="#fff"/><ellipse cx="82" cy="70" rx="62" ry="24" fill="#fff"/><ellipse cx="82" cy="68" rx="46" ry="16" stroke="#d9d4e4"/><g transform="translate(40 32) scale(.8)">${FOOD_SVG.egg.replace(/<\/?svg[^>]*>/g, '')}</g><g transform="translate(78 26) scale(.86)">${FOOD_SVG.toast.replace(/<\/?svg[^>]*>/g, '')}</g><path d="M154 46h28v30q0 8-8 8h-12q-8 0-8-8zM182 53q12 0 10 10-2 8-11 8" fill="#CDEFE0"/><path d="M162 36q-5-6 0-12t0-12M174 36q-5-6 0-12t0-12" stroke="#b9b4c8"/>`),
    teddy: () => svg(200, 130, `<rect x="84" y="10" width="110" height="88" rx="8" fill="#D99A5B"/><rect x="93" y="19" width="92" height="70" rx="4" fill="#5E8C79"/><g stroke="#fff"><path d="M118 36h14l-9 14M150 40a7 7 0 1 1-4 12M108 62h10M113 57v10M128 56v14M146 56h-7v6q9-2 8 5t-9 2M106 77h62"/></g><path d="M100 98l-8 28M178 98l8 28"/><g transform="translate(-2 18) scale(.86)">${TEDDY('ask').replace(/<\/?svg[^>]*>/g, '')}</g>`),
    tune: () => svg(200, 130, `<path d="M14 62h172v58q0 6-6 6H20q-6 0-6-6z" fill="#fff"/><path d="M38.500 62v64M63 62v64M87.500 62v64M112 62v64M136.500 62v64M161 62v64"/><path d="M31 62h15v36H31zM55.500 62h15v36h-15zM104.500 62h15v36h-15zM129 62h15v36h-15zM153.500 62h15v36h-15z" fill="${INK}"/><path d="M8 50h184v14H8z" fill="#F08A7E"/><g fill="#FBE9A6"><ellipse cx="62" cy="36" rx="9" ry="7"/><path d="M71 36V8l34-5v28" fill="none"/><ellipse cx="96" cy="31" rx="9" ry="7"/></g><path d="M141 36V12q10 2 11 12" /><ellipse cx="133" cy="37" rx="8" ry="6" fill="#CDEFE0"/>`)
  };
  const MENU = [
    { id: 'breakfast', name: 'Make breakfast', item: 'cakestand', itemName: 'a cake stand', go: () => startBreakfast() },
    { id: 'teddy', name: 'Teach the teddy', item: 'chalkboard', itemName: 'a chalkboard', go: () => startTeddy() },
    { id: 'tune', name: 'Make a tune', item: 'framedsong', itemName: 'a framed song', go: () => startTune() }
  ];

  function menu() {
    screen('', '');
    const grid = el('div', 'family-cards');
    MENU.forEach(m => {
      const b = button('family-card' + (ctx.data.done.includes(m.id) ? ' done' : ''), '', () => { unlock(); m.go(); toTop(); });
      b.append(pic('family-cardPic', MENU_PIC[m.id]()), el('span', 'family-cardName', m.name + (ctx.data.done.includes(m.id) ? ' ⭐' : '')));
      grid.append(b);
    });
    body.append(grid);
    toTop();
  }

  function finishScreen(id, lines, extra) {
    const m = MENU.find(x => x.id === id);
    const first = ctx.finish(id, 6, m.item);
    screen(id, m.name + ' · finished', m.name);
    const card = el('div', 'family-finish');
    let url = '';
    try { url = ctx.thumb(m.item) || ''; } catch (e) { /* no picture: use the drawn one */ }
    if (url) {
      const img = el('img', 'family-prize');
      img.alt = m.itemName.replace(/^an? /, '');
      img.src = url;
      card.append(img);
    } else card.append(pic('family-prizeDrawn', MENU_PIC[id]()));
    lines.forEach((t, i) => card.append(el('p', i ? '' : 'question', t)));
    if (first) card.append(el('p', 'family-earned', `🪙 6 credits, and ${m.itemName} for your bag.`));
    body.append(card);
    if (extra) body.append(extra);
    body.append(ctx.choiceBtn('🔁 Play again', () => { stopAll(); m.go(); toTop(); }), ctx.choiceBtn('⬅ Family life', () => { stopAll(); menu(); }));
    toTop();
  }

  // ======== 1. Make breakfast ========
  const EATERS = [
    { id: 'rose', name: 'Rose', full: 'Grandma Rose' }, { id: 'bo', name: 'Bo', full: 'Uncle Bo' },
    { id: 'pip', name: 'Pip', full: 'Little Pip' }, { id: 'cat', name: 'Biscuit', full: 'Biscuit the cat' }
  ];
  const nameOf = id => EATERS.find(e => e.id === id).name;
  const FOODS = {
    egg: ['egg', 'eggs', 'eggs'], toast: ['slice of toast', 'slices of toast', 'toast'],
    straw: ['strawberry', 'strawberries', 'strawberries'], fish: ['fish', 'fish', 'fish']
  };
  const HUMAN_FOODS = ['egg', 'toast', 'straw'];
  const PLATE_MAX = 6;
  const unit = (n, f) => FOODS[f][n === 1 ? 0 : 1];
  const qty = (n, f) => WORDS[n] + ' ' + unit(n, f);
  const total = p => Object.values(p).reduce((a, b) => a + b, 0);
  const sig = p => Object.keys(FOODS).map(f => p[f] || 0).join('');
  const clean = p => Object.fromEntries(Object.entries(p).filter(([, n]) => n > 0));

  // Every clue fixes one whole plate from plates already fixed, so each table has exactly one answer.
  // Each maker returns { who, plate, text, why } or null when the clue would not make sense.
  const direct = (who, plate) => {
    const words = andList(Object.keys(plate).map(f => qty(plate[f], f)));
    return { who, plate, text: cap(words) + ', please.', why: `${nameOf(who)} wants ${words}. Nothing else.` };
  };
  function sameBut(who, base, P, drop, more) {
    const plate = { ...P[base] }, b = nameOf(base);
    if ((drop && !plate[drop]) || (more && !plate[more]) || drop === more) return null;
    if (drop) delete plate[drop];
    if (more) plate[more] += 1;
    const say = [drop && `but no ${FOODS[drop][2]}`, more && `${drop ? 'and' : 'but'} one more ${FOODS[more][0]}`].filter(Boolean).join(' ');
    const does = [drop && `take off the ${FOODS[drop][2]}`, more && `add one more ${FOODS[more][0]}`].filter(Boolean).join(' and ');
    return { who, plate, text: `The same as ${b}, ${say}.`, why: `Copy ${b}'s plate. Then ${does}.` };
  }
  function compare(who, base, P, food, d, extra) {
    const n = P[base][food] || 0, b = nameOf(base);
    if (!n || n + d < 1) return null;
    const plate = { [food]: n + d, ...extra }, x = Object.keys(extra || {})[0];
    return {
      who, plate,
      text: `One ${d > 0 ? 'more' : 'fewer'} ${FOODS[food][0]} than ${b}${x ? ', and ' + qty(extra[x], x) : ''}.`,
      why: `${b} has ${n} ${unit(n, food)}. ${d > 0 ? 'One more' : 'One fewer'} is ${n + d}.${x ? ` Then add ${qty(extra[x], x)}.` : ''} Nothing else.`
    };
  }
  function together(who, b1, b2, P, food, extra) {
    const n1 = P[b1][food] || 0, n2 = P[b2][food] || 0;
    if (!n1 || !n2) return null;
    const x = Object.keys(extra || {})[0];
    return {
      who, plate: { [food]: n1 + n2, ...extra },
      text: `As many ${FOODS[food][1]} as ${nameOf(b1)} and ${nameOf(b2)} have together${x ? ', and ' + qty(extra[x], x) : ''}.`,
      why: `${nameOf(b1)} has ${n1} and ${nameOf(b2)} has ${n2}. ${n1} + ${n2} = ${n1 + n2}.${x ? ` Then add ${qty(extra[x], x)}.` : ''} Nothing else.`
    };
  }
  function catMatch(base, P, food, d) {
    const n = P[base][food] || 0, b = nameOf(base);
    if (!n) return null;
    return {
      who: 'cat', plate: { fish: n + d },
      text: d ? `Miaow! One more fish than ${b} has ${FOODS[food][1]}.` : `Miaow! One fish for every ${FOODS[food][0]} on ${b}'s plate.`,
      why: `${b} has ${n} ${unit(n, food)}. ${d ? `One more is ${n + d}` : `So Biscuit gets ${n}`} fish.`
    };
  }
  function tryTable(round) {
    const P = {}, clues = [];
    const add = c => { if (!c) return false; P[c.who] = c.plate; clues.push(c); return true; };
    const [a, b, c] = round === 0 ? ['rose', 'bo', 'pip'] : mix(['rose', 'bo', 'pip']);
    const foods = mix(HUMAN_FOODS);
    const first = {};
    foods.slice(0, round === 2 ? 3 : 2).forEach(f => { first[f] = rnd(1, round === 2 ? 2 : 3); });
    add(direct(a, first));
    const f1 = pick(HUMAN_FOODS), f2 = pick(HUMAN_FOODS), base = pick([a, b]), shared = pick(HUMAN_FOODS);
    const extraOf = f => { const o = pick(HUMAN_FOODS.filter(x => x !== f)); return { [o]: rnd(1, 2) }; };
    let ok;
    if (round === 0) {
      ok = add(Math.random() < 0.5 ? sameBut(b, a, P, f1) : sameBut(b, a, P, null, f1))
        && add(compare(c, base, P, f2, 1))
        && add({ ...direct('cat', { fish: rnd(1, 3) }) });
      if (ok) clues[3].text = 'Miaow! ' + clues[3].text;
    } else if (round === 1) {
      ok = add(compare(b, a, P, f1, pick([1, -1]), extraOf(f1)))
        && add(Math.random() < 0.5 ? sameBut(c, base, P, f2) : compare(c, base, P, f2, 1))
        && add(catMatch(pick([a, b, c]), P, pick(HUMAN_FOODS), 0));
    } else {
      ok = add(sameBut(b, a, P, f1, f2)) && add(together(c, a, b, P, shared, extraOf(shared)))
        && add(catMatch(pick([a, b, c]), P, pick(HUMAN_FOODS), 1));
    }
    if (!ok) return null;
    const plates = clues.map(x => x.plate);
    if (plates.some(p => total(p) < 1 || total(p) > PLATE_MAX)) return null;
    if (new Set(clues.slice(0, 3).map(x => sig(x.plate))).size < 3) return null;
    const people = ['rose', 'bo', 'pip'];
    const askable = HUMAN_FOODS.filter(f => people.filter(p => P[p][f]).length > 1);
    if (!askable.length) return null;
    const food = pick(askable), parts = people.map(p => P[p][food] || 0).filter(Boolean);
    const sum = parts.reduce((x, y) => x + y, 0);
    const PACK = { egg: [12, 'The box had 12 eggs.'], toast: [20, 'The loaf had 20 slices.'], straw: [20, 'The basket had 20 strawberries.'] }[food];
    if (sum > 10) return null;
    const left = round === 2;
    return {
      P, clues,
      sum: {
        food, parts, total: sum, answer: left ? PACK[0] - sum : sum,
        text: left ? `${PACK[1]} How many are left now?`
          : food === 'egg' ? 'How many eggs did you cook altogether?' : `How many ${FOODS[food][1]} did you use altogether?`,
        hint: left ? `First count all the ${FOODS[food][2]} on the plates. Then take them away from ${PACK[0]}.` : `Count all the ${FOODS[food][2]} on the plates.`,
        working: `${plus(parts)} = ${sum}.` + (left ? ` Then ${PACK[0]} − ${sum} = ${PACK[0] - sum}.` : '')
      }
    };
  }
  function mix(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const seenTables = new Set();
  function makeTable(round) {
    let t = null;
    for (let n = 0; n < 5000; n++) {
      t = tryTable(round) || t;
      if (!t) continue;
      const key = round + t.clues.map(c => c.who + c.text).join('|');
      if (seenTables.has(key)) { if (seenTables.size > 200) seenTables.clear(); continue; }
      seenTables.add(key);
      return t;
    }
    return t;
  }

  let bf = null;
  function startBreakfast() { bf = { round: 0 }; newTable(); }
  function newTable() {
    Object.assign(bf, { table: makeTable(bf.round), plates: { rose: {}, bo: {}, pip: {}, cat: {} }, at: 'rose', stage: 'plates', wrong: 0, msg: '', look: '' });
    drawBreakfast();
  }
  function drawBreakfast() {
    screen('breakfast', 'Make breakfast · table ' + (bf.round + 1), 'Make breakfast');
    bf.tableEl = el('div', 'family-table');
    bf.bar = el('div', 'family-bar');
    const words = EATERS.map(e => e.name + ': ' + bf.table.clues.find(c => c.who === e.id).text).join(' ');
    const flag = ctx.flagBtn(words);
    flag.classList.add('ghost');
    body.append(dots(3, bf.round), el('p', 'family-rule', 'Give each one only what they ask for.'), bf.tableEl, bf.bar, flag);
    drawTable();
    drawBar();
  }
  function drawTable() {
    const play = bf.stage === 'plates';
    bf.tableEl.replaceChildren(...EATERS.map(e => {
      const seat = el('div', 'family-seat' + (play && bf.at === e.id ? ' on' : '') + (play && bf.look === e.id ? ' look' : ''));
      seat.dataset.who = e.id;
      const say = button('family-say', '', () => seatTap(e.id));
      say.disabled = !play;
      say.append(el('span', 'family-clue', bf.table.clues.find(c => c.who === e.id).text), pic('family-face', FACES[e.id](!play)), el('span', 'family-name', e.full));
      const plate = el('div', 'family-plate ' + (e.id === 'cat' ? 'bowl' : ''));
      plate.setAttribute('role', 'group');
      plate.setAttribute('aria-label', e.name + (e.id === 'cat' ? "'s bowl" : "'s plate"));
      plate.onclick = () => { if (play) seatTap(e.id); };
      Object.keys(FOODS).forEach(f => {
        for (let i = 0; i < (bf.plates[e.id][f] || 0); i++) {
          const b = button('family-food' + (bf.pop === e.id + f && i === bf.plates[e.id][f] - 1 ? ' pop' : '') + (!play && f === bf.table.sum.food ? ' count' : ''), `Take ${FOODS[f][0]} off ${e.name}'s plate`, ev => { ev.stopPropagation(); takeOff(e.id, f); });
          b.disabled = !play;
          b.append(pic('', FOOD_SVG[f]));
          plate.append(b);
        }
      });
      seat.append(say, plate);
      return seat;
    }));
    bf.pop = '';
  }
  const platePhrase = id => nameOf(id) + (id === 'cat' ? "'s bowl" : "'s plate");
  function seatTap(id) { bf.at = id; if (bf.look !== id) bf.msg = ''; ctx.blip(440, 0.06); drawTable(); drawBar(); }
  function takeOff(id, f) {
    bf.at = id;
    bf.plates[id][f] -= 1;
    bf.plates[id] = clean(bf.plates[id]);
    if (bf.look !== id) bf.msg = '';
    ctx.blip(350, 0.08);
    drawTable(); drawBar();
  }
  function putOn(f) {
    const p = bf.plates[bf.at];
    if (total(p) >= PLATE_MAX) { bf.msg = 'It is full. Tap a food on the plate to take it off.'; drawBar(); return; }
    p[f] = (p[f] || 0) + 1;
    bf.pop = bf.at + f;
    if (bf.look !== bf.at) bf.msg = '';
    ctx.blip(560, 0.08);
    drawTable(); drawBar();
  }
  function drawBar() {
    const bar = bf.bar;
    const say = el('p', 'feedback family-msg', bf.msg);
    say.setAttribute('aria-live', 'polite');
    if (bf.stage === 'plates') {
      if (!bf.msg) say.textContent = `Tap food for ${platePhrase(bf.at)}.`;
      const tray = el('div', 'family-tray');
      Object.keys(FOODS).forEach(f => {
        const b = button('family-add', `Add ${FOODS[f][0]}`, () => putOn(f));
        b.append(pic('', FOOD_SVG[f]), el('span', 'family-plus', '+'));
        tray.append(b);
      });
      const ready = ctx.choiceBtn('🔔 Breakfast is ready!', checkPlates);
      bar.replaceChildren(say, tray, ready);
      return;
    }
    const S = bf.table.sum;
    const q = el('p', 'question', S.text);
    if (bf.stage === 'sum') {
      const row = el('div', 'family-numbers');
      bf.options.forEach(n => {
        const b = ctx.choiceBtn(String(n), () => checkSum(n));
        b.disabled = bf.tapped.includes(n);
        row.append(b);
      });
      bar.replaceChildren(q, say, row);
    } else {
      bar.replaceChildren(q, say, ctx.choiceBtn(bf.round < 2 ? 'Next breakfast ➜' : 'All done ➜', () => {
        if (bf.round < 2) { bf.round += 1; newTable(); toTop(); return; }
        bf = null;
        finishScreen('breakfast', ['Three breakfasts, all made.', 'You worked out every plate from the clues.']);
      }));
    }
  }
  function checkPlates() {
    // Clues come in the order they can be worked out, so the first wrong plate is the useful one to look at
    const bad = bf.table.clues.filter(c => sig(c.plate) !== sig(bf.plates[c.who]));
    if (!bad.length) {
      ctx.tried(bf.wrong === 0);
      ctx.blip(880, 0.15);
      const a = bf.table.sum.answer, near = mix([a - 2, a - 1, a + 1, a + 2, a + 3].filter(n => n > 0)).slice(0, 3);
      Object.assign(bf, { stage: 'sum', look: '', options: [a, ...near].sort((x, y) => x - y), tapped: [], sumWrong: 0, msg: 'Everyone has just what they asked for. Yum!' });
      drawTable(); drawBar();
      bf.bar.scrollIntoView({ block: 'nearest' });
      return;
    }
    const c = bad[0], good = 4 - bad.length;
    bf.wrong += 1;
    bf.look = bf.at = c.who;
    const praise = good === 0 ? '' : good === 1 ? 'One is just right. ' : cap(WORDS[good]) + ' are just right. ';
    bf.msg = praise + (bf.wrong > 1 ? `For ${platePhrase(c.who)}: ${c.why}` : `Look at ${platePhrase(c.who)} again.`);
    ctx.blip(300, 0.12);
    drawTable(); drawBar();
    const seat = bf.tableEl.querySelector('.look');
    const r = seat.getBoundingClientRect(), barTop = bf.bar.getBoundingClientRect().top;
    if (panel && (r.top < 0 || r.bottom > barTop)) panel.scrollTop += r.top - 70;
  }
  function checkSum(n) {
    const S = bf.table.sum;
    if (n !== S.answer) {
      bf.sumWrong += 1;
      bf.tapped.push(n);
      bf.msg = `Not ${n}. ` + (bf.sumWrong > 1 ? 'Here is how: ' + S.working : S.hint);
      ctx.blip(300, 0.12);
      drawBar();
      return;
    }
    ctx.tried(bf.sumWrong === 0);
    ctx.blip(880, 0.15);
    bf.stage = 'next';
    bf.msg = `Yes, ${n}. ${S.working}`;
    drawBar();
  }

  // ======== 2. Teach the teddy ========
  let td = null;
  function makeSums() {
    const out = [], used = new Set();
    while (out.length < 3) {
      const a = rnd(12, 79), b = rnd(12, 79), S = a % 10 + b % 10, key = Math.min(a, b) + '+' + Math.max(a, b);
      if (a + b > 99 || S < 10 || used.has(key)) continue;
      used.add(key);
      out.push({ a, b });
    }
    return out;
  }
  function startTeddy() {
    td = { sums: makeSums(), i: 0 };
    newSum();
  }
  function newSum() {
    const { a, b } = td.sums[td.i];
    const x = a % 10, y = b % 10, p = Math.floor(a / 10), q = Math.floor(b / 10), S = x + y;
    Object.assign(td, { a, b, x, y, p, q, S, left: S - 10, T: p + q + 1, step: 0, wrong: false, misses: 0, tapped: [], say: '', bundled: false, busy: false, mark: '', board: { carry: '', ones: '', tens: '' }, cells: null });
    td.steps = td.i === 0 ? ['count', 'write', 'bundle', 'place', 'tens'] : td.i === 1 ? ['what', 'bundle', 'stay', 'worth', 'tens'] : ['find', 'fix'];
    if (td.i === 2) {
      // One real carrying mistake, and only one digit is wrong
      const kinds = ['forgot', 'noLittle'];
      if (td.T < 9) kinds.push('twice');
      if (S !== 11) kinds.push('swap');
      td.slip = pick(kinds);
      td.board = { carry: td.slip === 'noLittle' ? '' : '1', ones: td.slip === 'swap' ? 1 : td.left, tens: td.slip === 'swap' ? td.T : td.slip === 'twice' ? td.T + 1 : td.T - 1 };
      td.bad = td.slip === 'swap' ? 'ones' : 'tens';
    }
    td.opts = null;
    drawTeddy();
  }
  const makeTen = () => `${td.x} + ${10 - td.x} = 10` + (td.left ? `, and ${td.left} more makes ${td.S}.` : '.');
  const tensWords = () => `${td.p} + ${td.q} + 1 = ${td.T} tens.`;
  // Teddy's questions. options: [text, right?, what to say if tapped]; how: the full help after two wrong tries
  const ASK = {
    count: () => ({
      q: `I start with the ones. ${td.x} and ${td.y}. How many ones is that?`, how: makeTen(),
      o: [[td.S, true], ...[td.S - 1, td.S + 1, td.S - 2].map(n => [n, false, `Not ${n}. Count the small blocks.`])],
      yes: `Yes. ${td.x} + ${td.y} = ${td.S}.`
    }),
    write: () => ({
      q: `There are ${td.S} ones. Can I just write ${td.S} here?`,
      o: [['No. Only one digit fits.', true], [`Yes, write ${td.S}.`, false, `Then the board would say ${td.T - 1}${td.S}. That is much too big!`]],
      yes: 'Right. One digit in each place.'
    }),
    what: () => ({
      q: `I counted ${td.S} ones. What do I do with so many?`,
      o: [['Tie ten of them together.', true], ['Rub some out.', false, 'Then some blocks would be lost. We need them all.'], [`Write ${td.S} in the ones.`, false, 'Only one digit fits in the ones.']],
      how: 'Ten ones make one ten. Tie ten together.', yes: 'Yes. Ten ones make one ten.'
    }),
    stay: () => ({
      q: 'I made a ten. What do I write under the ones now?', how: `${td.S} ones take away ten is ${td.left}. Write ${td.left}.`,
      o: [[td.left, true], [td.left === 1 ? 0 : 1, false, 'Look at the small blocks that are left.'], [td.S, false, `Ten of the ${td.S} are tied up now. How many are left?`]],
      yes: `Yes. ${td.left} ${td.left === 1 ? 'one is' : 'ones are'} left over.`, then: () => { td.board.ones = td.left; td.board.carry = '1'; }
    }),
    worth: () => ({
      q: 'I wrote a little 1 over the tens. Is it one, or one ten?',
      o: [['One ten', true], ['Just one', false, 'It is made of ten small blocks. Count them in the rod.']],
      yes: 'Yes. The little 1 is one ten.'
    }),
    tens: () => ({
      q: `Now the tens. I have ${td.p} and ${td.q}, and a little 1. How many tens?`, how: tensWords(),
      o: [[td.T, true], [td.T - 1, false, `${td.p} + ${td.q} is ${td.T - 1}. Now count the little 1 too.`], ...[td.T + 1, td.T + 2].map(n => [n, false, `Not ${n}. Count the tall rods.`])],
      yes: `Yes. ${tensWords()}`, then: () => { td.board.tens = td.T; }
    }),
    fix: () => ({
      q: { forgot: 'Oh! I forgot to count the little 1.', noLittle: 'Oh! I forgot the new ten.', twice: 'Oh! I counted the little 1 two times.', swap: 'Oh! The 1 is for the new ten.' }[td.slip] + ' What should I write?',
      how: td.bad === 'tens' ? tensWords() : `${td.S} ones make one ten and ${td.left} ${td.left === 1 ? 'one' : 'ones'}. Write ${td.left}.`,
      o: td.bad === 'tens'
        ? [td.T - 1, td.T, td.T + 1, td.T + 2].map(n => [n, n === td.T, `Not ${n}. ${td.p} + ${td.q}, and then the new ten.`])
        : [...new Set([td.left, 1, (td.left + 1) % 10, (td.left + 8) % 10])].map(n => [n, n === td.left, `Not ${n}. How many small blocks are left?`]),
      yes: 'Yes. Now it is right.', then: () => { td.board.carry = '1'; td.board[td.bad] = td.bad === 'tens' ? td.T : td.left; td.mark = ''; }
    })
  };
  function nextStep(say) {
    td.say = say || '';
    td.step += 1;
    td.misses = 0;
    td.tapped = [];
    td.opts = null;
    if (td.step >= td.steps.length) ctx.tried(!td.wrong);
    drawTeddy();
  }
  function miss(text, how) {
    td.wrong = true;
    td.misses += 1;
    td.say = td.misses > 1 && how ? 'Here is how. ' + how : text;
    ctx.blip(300, 0.12);
    drawTeddy();
  }
  function drawTeddy() {
    const step = td.steps[td.step], over = td.step >= td.steps.length;
    if (!td.root || !td.root.isConnected || td.rootFor !== td.i) {
      screen('teddy', 'Teach the teddy · sum ' + (td.i + 1), 'Teach the teddy');
      td.root = el('div', 'family-lesson');
      td.rootFor = td.i;
      td.talk = el('div', 'family-talk');
      td.boardEl = el('div', 'family-board');
      td.blocksEl = el('div', 'family-blocks');
      td.act = el('div', 'family-act');
      const flag = ctx.flagBtn(`Teddy: ${td.a} + ${td.b}`);
      flag.classList.add('ghost');
      td.root.append(td.talk, td.boardEl, td.blocksEl, td.act);
      body.append(dots(3, td.i), td.root, flag);
      makeBlocks();
    }
    const A = ASK[step] ? ASK[step]() : null;
    const line = over ? `${td.a} + ${td.b} = ${td.a + td.b}. Thank you, teacher!`
      : step === 'bundle' ? (td.busy ? 'Ten ones make one ten!' : 'Show me! Tie ten ones together.')
      : step === 'place' ? `I write ${td.left} under the ones. Where does the little 1 go? Tap the board.`
      : step === 'find' ? 'I did this one all by myself. One digit is wrong. Can you tap it?' : A.q;
    td.talk.replaceChildren(pic('family-bear', TEDDY(over ? 'happy' : step === 'find' || step === 'fix' ? 'think' : 'ask')), el('p', 'family-bubble', line));
    drawBoard(step);
    placeBlocks();
    const say = el('p', 'feedback family-msg', td.say);
    say.setAttribute('aria-live', 'polite');
    const act = [say];
    if (over) {
      act.push(ctx.choiceBtn(td.i < 2 ? 'Next sum ➜' : 'All done ➜', () => {
        if (td.i < 2) { td.i += 1; newSum(); toTop(); return; }
        td = null;
        finishScreen('teddy', ['Teddy can do it now.', 'Tell a grown-up how carrying works, in your own words.']);
      }));
    } else if (step === 'bundle') {
      const b = ctx.choiceBtn('🎀 Tie ten together', bundle);
      b.disabled = td.busy;
      act.push(b);
    } else if (A) {
      td.opts = td.opts || (A.o.every(o => typeof o[0] === 'number') ? [...A.o].sort((m, n) => m[0] - n[0]) : mix(A.o)).map(o => o[0]);
      const row = el('div', A.o.length > 2 && typeof A.o[0][0] === 'number' ? 'family-numbers' : 'family-answers');
      td.opts.forEach(t => {
        const o = A.o.find(z => z[0] === t);
        const b = ctx.choiceBtn(String(t), () => {
          if (!o[1]) { td.tapped.push(t); miss(o[2], A.how); return; }
          ctx.blip(880, 0.12);
          if (A.then) A.then();
          nextStep(A.yes);
        });
        b.disabled = td.tapped.includes(t);
        row.append(b);
      });
      act.push(row);
    }
    td.act.replaceChildren(...act);
  }
  function drawBoard(step) {
    const B = td.boardEl;
    const cell = (text, cls, id) => {
      if (step === 'find' && id && text !== '') {
        const b = button('family-digit tap ' + cls, '', () => findTap(id));
        b.textContent = text;
        return b;
      }
      return el('span', 'family-digit ' + cls + (td.mark === id && id ? ' mark' : ''), String(text));
    };
    const slot = (where, label) => {
      if (step !== 'place') return where === 'tens' ? cell(td.board.carry, 'little', 'carry') : el('span', 'family-digit little');
      const b = button('family-digit slot', label, () => {
        if (where === 'ones') { miss('The new rod is a ten. Look where it went.', 'Ten ones made a ten, so the little 1 goes over the tens.'); return; }
        td.board.carry = '1';
        ctx.blip(880, 0.12);
        nextStep('Yes. The new ten goes with the tens.');
      });
      b.textContent = '?';
      return b;
    };
    const hi = td.say && step === 'find' && td.misses > 1;
    B.replaceChildren(
      el('span'), el('span', 'family-col', 'tens'), el('span', 'family-col', 'ones'),
      el('span'), slot('tens', 'Over the tens'), slot('ones', 'Over the ones'),
      el('span'), cell(td.p, '', 'p'), cell(td.x, '', 'x'),
      el('span', 'family-digit', '+'), cell(td.q, '', 'q'), cell(td.y, '', 'y'),
      el('span', 'family-line'),
      el('span'), cell(td.board.tens, 'ans' + (hi && td.bad === 'tens' ? ' glow' : ''), 'tens'), cell(td.board.ones, 'ans' + (hi && td.bad === 'ones' ? ' glow' : ''), 'ones')
    );
  }
  function findTap(id) {
    if (id === td.bad) {
      ctx.blip(880, 0.12);
      td.mark = id;
      td.bundled = true;
      nextStep('Yes, you found it. That digit is wrong.');
      return;
    }
    const why = {
      carry: 'The little 1 is right. Ten ones make one ten.',
      ones: `The ${td.left} is right. ${td.x} + ${td.y} = ${td.S}, so ${td.left} ${td.left === 1 ? 'stays' : 'stay'}.`,
      tens: `The ${td.T} is right. ${tensWords()}`
    }[id] || 'That digit is part of the sum. Look at what Teddy worked out.';
    td.bundled = true;                       // the blocks tie themselves up: something to check against
    miss(why, td.bad === 'tens' ? `Look at the tens: ${tensWords()} What did Teddy write?` : `Look at the ones: ${td.S} is one ten and ${td.left}. What did Teddy write?`);
  }
  // Blocks: every small square is its own rect, so ten ones can really slide together into a rod
  const U = 15;
  const rodAt = (i, k) => [8 + i * 20, 24 + k * U];
  const oneAt = k => [212 + (k % 5) * 21, 24 + Math.floor(k / 5) * 21];
  function makeBlocks() {
    const rect = fill => `<rect width="${U}" height="${U}" rx="2" fill="${fill}" stroke-width="1.800"/>`;
    const A = '#9EDCC3', B = '#F9B98F';
    let s = '<path d="M196 8V178" stroke-dasharray="2 8"/>';
    s += '<g stroke="none" fill="#3b3a4a" font-family="system-ui, sans-serif" font-weight="700" font-size="13"><text x="8" y="14">tens</text><text x="212" y="14">ones</text></g>';
    for (let i = 0; i < td.p + td.q; i++) for (let k = 0; k < 10; k++) { const [x, y] = rodAt(i, k); s += `<g transform="translate(${x} ${y})">${rect(i < td.p ? A : B)}</g>`; }
    for (let k = 0; k < td.S; k++) s += `<g class="family-one">${rect(k < td.x ? A : B)}</g>`;
    td.blocksEl.innerHTML = svg(328, 184, s);
    td.blocksEl.setAttribute('role', 'img');
    td.cells = [...td.blocksEl.querySelectorAll('.family-one')];
    td.gather = false;
  }
  function placeBlocks() {
    td.blocksEl.setAttribute('aria-label', td.bundled ? `${td.T} ten-rods and ${td.left} ones` : `${td.p + td.q} ten-rods and ${td.S} ones`);
    td.cells.forEach((c, k) => {
      let at = oneAt(k);
      if (td.bundled || td.gather) at = k >= 10 ? oneAt(k - 10) : td.bundled ? rodAt(td.p + td.q, k) : [188, 24 + k * U];
      c.style.transform = `translate(${at[0]}px, ${at[1]}px)`;
      c.classList.toggle('tied', (td.bundled || td.gather) && k < 10);
    });
  }
  function bundle() {
    const mine = td;
    const end = () => {
      if (td !== mine) return;
      td.busy = false;
      if (td.i === 0) td.board.ones = td.left;
      ctx.blip(880, 0.15);
      nextStep('Ten ones are now one ten.');
    };
    ctx.blip(520, 0.1);
    if (calm()) { td.bundled = true; end(); return; }
    td.busy = true;
    td.gather = true;
    drawTeddy();
    later(() => { if (td !== mine) return; td.gather = false; td.bundled = true; placeBlocks(); ctx.blip(660, 0.1); }, 900);
    later(end, 1800);
  }

  // ======== 3. Make a tune ========
  const MAX_TAKES = 3, MAX_MS = 20000, MAX_NOTES = 120;
  const KEY_NAMES = ['C', 'C sharp', 'D', 'D sharp', 'E', 'F', 'F sharp', 'G', 'G sharp', 'A', 'A sharp', 'B', 'high C'];
  const BLACK = [1, 3, 6, 8, 10];
  const WHY = ['it bounces', 'it is calm', 'it tells a story', 'it surprised me'];
  let ac = null, out = null, tune = null, playing = null;
  const voices = new Set();
  // iPad: sound may only start after a tap, and can be paused by a call or the lock screen, so ask again on each tap
  let away = true;                                          // the child has left: late fingers must not wake the sound
  function unlock() {
    if (away || !ctx || !ctx.sound()) return;
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        const soft = ac.createBiquadFilter(), squash = ac.createDynamicsCompressor();
        soft.type = 'lowpass';
        soft.frequency.value = 2200;
        out = ac.createGain();
        out.gain.value = 0.35;
        out.connect(soft).connect(squash).connect(ac.destination);
      }
      if (ac.state !== 'running') ac.resume().catch(() => {});
    } catch (e) { ac = null; }
  }
  function sing(n) {
    unlock();
    if (!ctx.sound() || !ac) return () => {};
    const t = ac.currentTime, f = 261.63 * Math.pow(2, n / 12);
    const env = ac.createGain(), rel = ac.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(0.7, t + 0.015);
    env.gain.exponentialRampToValueAtTime(0.2, t + 0.9);
    env.gain.exponentialRampToValueAtTime(0.001, t + 5);
    env.connect(rel).connect(out);
    const os = [['triangle', 1, 1], ['sine', 2, 0.25]].map(([type, mul, vol]) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = type;
      o.frequency.value = f * mul;
      g.gain.value = vol;
      o.connect(g).connect(env);
      o.start(t);
      o.stop(t + 5);
      return o;
    });
    const stop = () => {
      if (!voices.delete(stop)) return;
      const now = ac.currentTime;
      rel.gain.setTargetAtTime(0, now, 0.09);
      os.forEach(o => { try { o.stop(now + 0.6); } catch (e) { /* already over */ } });
    };
    voices.add(stop);
    os[0].onended = () => voices.delete(stop);
    return stop;
  }
  const hush = () => [...voices].forEach(stop => stop());

  function makePiano() {
    const piano = el('div', 'family-piano');
    piano.setAttribute('role', 'group');
    piano.setAttribute('aria-label', 'Piano');
    const keys = {}, count = {};
    let w = 0;
    KEY_NAMES.forEach((name, n) => {
      const black = BLACK.includes(n);
      const k = button('family-key' + (black ? ' black' : ''), name);
      k.dataset.n = n;
      if (black) k.style.left = `calc(${w} * 100% / 8)`;
      else { w += 1; k.append(el('span', '', n === 12 ? 'C' : name)); }
      keys[n] = k;
      count[n] = 0;
      piano.append(k);
    });
    const light = (n, on) => { count[n] = Math.max(0, count[n] + (on ? 1 : -1)); keys[n].classList.toggle('lit', count[n] > 0); };
    const fingers = new Map();              // pointer id -> the note it is holding
    const down = n => {
      if (playing) stopPlaying();
      if (tune) tune.quiet.hidden = ctx.sound();
      const f = { n, stop: sing(n), note: recordNote(n) };
      light(n, true);
      return f;
    };
    const up = f => { f.stop(); light(f.n, false); endNote(f.note); };
    const noteUnder = e => {
      const hit = document.elementFromPoint(e.clientX, e.clientY);
      const k = hit && hit.closest && hit.closest('.family-key');
      return k && piano.contains(k) ? +k.dataset.n : -1;
    };
    piano.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const n = noteUnder(e);
      if (n < 0) return;
      e.preventDefault();
      try { piano.setPointerCapture(e.pointerId); } catch (x) { /* fine without it */ }
      if (fingers.has(e.pointerId)) up(fingers.get(e.pointerId));
      fingers.set(e.pointerId, down(n));
    });
    piano.addEventListener('pointermove', e => {
      const f = fingers.get(e.pointerId);
      if (!f) return;
      const n = noteUnder(e);
      if (n < 0 || n === f.n) return;
      up(f);
      fingers.set(e.pointerId, down(n));
    });
    const lift = e => { const f = fingers.get(e.pointerId); if (f) { fingers.delete(e.pointerId); up(f); } unlock(); };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => piano.addEventListener(t, lift));
    piano.addEventListener('contextmenu', e => e.preventDefault());
    piano.addEventListener('click', e => {   // from a keyboard or a switch: a short note
      const k = e.target.closest('.family-key');
      if (e.detail !== 0 || !k) return;
      const f = down(+k.dataset.n);
      later(() => up(f), 300);
    });
    return { piano, light };
  }

  // A take is a flat list of numbers: start, note, length, start, note, length... (times in hundredths of a second)
  function recordNote(n) {
    const r = tune && tune.rec;
    if (!r || r.p.length >= MAX_NOTES * 3) return null;
    const now = performance.now();
    if (!r.t0) { r.t0 = now; r.tick = setInterval(tickRec, 100); }
    const at = Math.round((now - r.t0) / 10);
    if (at * 10 >= MAX_MS) return null;
    r.p.push(at, n, 0);
    return { r, i: r.p.length - 3, t: now };
  }
  function endNote(note) {
    if (!note || note.r.p[note.i + 2]) return;
    const left = MAX_MS / 10 - note.r.p[note.i];
    note.r.p[note.i + 2] = Math.max(5, Math.min(left, Math.round((performance.now() - note.t) / 10)));
  }
  function ribbon(p, nowMs) {
    let s = `<rect x="1.500" y="1.500" width="237" height="45" rx="10" fill="#fff"/>`;
    for (let i = 0; i < p.length; i += 3) {
      const x = 8 + p[i] / 2000 * 222, len = Math.max(5, (p[i + 2] || 5) / 2000 * 222);
      s += `<rect x="${x.toFixed(1)}" y="${(38 - p[i + 1] * 2.6).toFixed(1)}" width="${len.toFixed(1)}" height="5" rx="2.500" fill="${BLACK.includes(p[i + 1]) ? '#F9C8A8' : '#F08A7E'}" stroke-width="1"/>`;
    }
    if (nowMs !== undefined) { const x = 8 + Math.min(1, nowMs / MAX_MS) * 222; s += `<path d="M${x} 6V42" stroke="#7FB9DC"/>`; }
    return svg(240, 48, s);
  }
  function tickRec() {
    const r = tune && tune.rec;
    if (!r) return;
    const ms = performance.now() - r.t0;
    tune.top.textContent = 'Recording.';
    if (r.el) r.el.innerHTML = ribbon(r.p, ms);
    if (ms >= MAX_MS) stopRec('The tape is full.');
  }
  function dropRec() {
    const r = tune && tune.rec;
    if (!r) return null;
    clearInterval(r.tick);
    tune.rec = null;
    for (let i = 0; i < r.p.length; i += 3) if (!r.p[i + 2]) r.p[i + 2] = Math.max(5, Math.min(MAX_MS / 10 - r.p[i], Math.round((performance.now() - r.t0) / 10) - r.p[i]));
    return r.p;
  }
  function stopRec(say) {
    const p = dropRec();
    if (p && p.length) { tune.takes.push(p); tune.say = (say ? say + ' ' : '') + `Take ${tune.takes.length} is kept.`; }
    else tune.say = 'No notes yet, so that one does not count.';
    drawTuneLow();
  }
  function stopPlaying() {
    if (!playing) return;
    const P = playing;
    playing = null;
    P.timers.forEach(t => { clearTimeout(t); timers.delete(t); });
    P.live.forEach(f => f());
    P.btn.textContent = P.label;
    P.btn.setAttribute('aria-pressed', 'false');
  }
  function playBtn(p, label) {
    const b = button('family-play', '', () => {
      const mine = playing && playing.btn === b;
      stopPlaying();
      if (mine) return;
      unlock();
      const P = playing = { btn: b, label, timers: [], live: new Set() };
      b.textContent = '⏹ Stop';
      b.setAttribute('aria-pressed', 'true');
      const keys = tune && tune.keys;
      let end = 0;
      for (let i = 0; i < p.length; i += 3) {
        const [t, n, d] = [p[i] * 10, p[i + 1], Math.max(8, p[i + 2]) * 10];
        end = Math.max(end, t + d);
        P.timers.push(later(() => {
          const stop = sing(n);
          if (keys) keys.light(n, true);
          const off = () => { P.live.delete(off); stop(); if (keys) keys.light(n, false); };
          P.live.add(off);
          P.timers.push(later(off, d));
        }, t + 60));
      }
      P.timers.push(later(() => { if (playing === P) stopPlaying(); }, end + 200));
    });
    b.textContent = label;
    return b;
  }
  const myTunes = () => Array.isArray(ctx.data.tunes) ? ctx.data.tunes : [];

  function startTune() {
    tune = { takes: [], rec: null, stage: 'play', pick: -1, why: -1, name: '', say: '' };
    drawTune();
  }
  function drawTune() {
    screen('tune', 'Make a tune', 'Make a tune');
    tune.keys = makePiano();
    tune.low = el('div', 'family-low');
    tune.top = el('p', 'family-rule');
    const quiet = tune.quiet = el('p', 'family-quiet', '🔇 The sound is off. Turn it on in ⚙️.');
    quiet.hidden = ctx.sound();
    body.append(tune.top, quiet, tune.keys.piano, tune.low);
    drawTuneLow();
  }
  function drawTuneLow() {
    stopPlaying();
    const low = tune.low, n = tune.takes.length;
    const say = el('p', 'feedback family-msg', tune.say);
    say.setAttribute('aria-live', 'polite');
    low.replaceChildren();
    if (tune.rec) {
      tune.top.textContent = tune.rec.t0 ? 'Recording.' : 'The tape starts with your first note.';
      tune.rec.el = pic('family-ribbon big', ribbon([], 0));
      const stop = ctx.choiceBtn('⏹ Stop', () => stopRec());
      stop.classList.add('family-recOn');
      low.append(tune.rec.el, stop);
      return;
    }
    if (tune.stage === 'play') {
      tune.top.textContent = n === 0 ? 'Play anything. No note is wrong.' : n < MAX_TAKES ? 'Listen. Record again, or choose.' : 'Three takes. Listen, then choose.';
      if (n < MAX_TAKES) low.append(ctx.choiceBtn(`⏺ Record take ${n + 1} of ${MAX_TAKES}`, () => { stopPlaying(); tune.rec = { p: [], t0: 0 }; tune.say = ''; drawTuneLow(); }));
      if (tune.say) low.append(say);
      tune.takes.forEach((p, i) => {
        const row = el('div', 'family-take');
        const choose = button('family-choose', '', () => { tune.pick = i; tune.stage = 'why'; tune.say = ''; drawTuneLow(); });
        choose.textContent = '💛 Choose';
        choose.setAttribute('aria-label', 'Choose take ' + (i + 1));
        row.append(el('span', 'family-takeNo', String(i + 1)), pic('family-ribbon', ribbon(p)), playBtn(p, '▶ Play'), choose);
        low.append(row);
      });
      if (!n && myTunes().length) low.append(tuneList());
    } else if (tune.stage === 'why') {
      tune.top.textContent = `You chose take ${tune.pick + 1}.`;
      const grid = el('div', 'family-whys');
      WHY.forEach((w, i) => grid.append(ctx.choiceBtn(cap(w), () => { tune.why = i; tune.stage = 'name'; ctx.blip(660, 0.08); drawTuneLow(); })));
      low.append(el('p', 'question', 'Why this one?'), grid, playBtn(tune.takes[tune.pick], '▶ Hear it again'), changeBtn());
    } else {
      tune.top.textContent = `You chose it because ${WHY[tune.why]}.`;
      const form = el('form', 'family-nameForm');
      const input = el('input', 'answerBox');
      input.maxLength = 300;
      input.value = tune.name;
      input.setAttribute('aria-label', 'The name of your tune');
      input.autocomplete = 'off';
      input.oninput = () => { tune.name = input.value; };
      const save = el('button', 'btn', '🎵 Keep my tune');
      save.type = 'submit';
      form.onsubmit = e => {
        e.preventDefault();
        if (!input.value.trim()) { say.textContent = 'Give it a name first. Any name will do.'; input.focus(); return; }
        input.blur();
        keepTune(input.value.slice(0, 300));
      };
      form.append(input, save);
      low.append(el('p', 'question', 'What is it called?'), form, say, playBtn(tune.takes[tune.pick], '▶ Hear it again'), changeBtn());
    }
  }
  function changeBtn() {
    const b = ctx.choiceBtn('↩️ Choose a different one', () => { tune.stage = 'play'; tune.say = ''; drawTuneLow(); });
    b.classList.add('ghost');
    return b;
  }
  function tuneList() {
    const box = el('div', 'family-tunes');
    box.append(el('p', 'family-tunesHead', 'My tunes'));
    myTunes().forEach(t => {
      const row = el('div', 'family-tuneRow'), words = el('div', 'family-tuneWords');
      words.append(el('span', 'family-tuneName', t.n), el('span', 'family-tuneWhy', WHY[t.w] ? 'Because ' + WHY[t.w] : ''));
      row.append(words, playBtn(t.p, '▶ Play'));
      box.append(row);
    });
    return box;
  }
  function keepTune(name) {
    stopPlaying();
    const t = { n: name, w: tune.why, p: tune.takes[tune.pick] };
    ctx.data.tunes = [t, ...myTunes()].slice(0, 6);
    ctx.save();
    tune = null;
    const again = el('div', 'family-tuneRow'), words = el('div', 'family-tuneWords');
    words.append(el('span', 'family-tuneName', name), el('span', 'family-tuneWhy', 'Because ' + WHY[t.w]));
    again.append(words, playBtn(t.p, '▶ Play'));
    finishScreen('tune', ['Your tune is kept.', 'You listened, and you chose.'], again);
  }

  // ---- In and out ----
  function stopAll() {
    stopPlaying();
    if (tune) dropRec();
    clearTimers();
    hush();
    bf = td = tune = null;
  }
  Sections.family = {
    open(b, c) {
      Sections.family.leave();
      body = b;
      ctx = c;
      away = false;
      panel = b.closest('.panel');
      menu();
    },
    leave() {
      away = true;
      stopAll();
      if (body) body.className = body.className.replace(/\s*family-\w+/g, '');
      if (panel) panel.classList.remove('family-in', 'family-act');
      if (ac && ac.state === 'running') ac.suspend().catch(() => {});
    },
    _make: { makeTable, makeSums }     // for the tests
  };
})();
