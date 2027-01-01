// Making friends: a street with six neighbours (short branching stories) and a drawing pad.
// Stories: STORIES below. Nothing here is marked right or wrong; an unkind choice opens a way to mend it.
window.Sections = window.Sections || {};
(function () {
  const INK = '#3b3a4a';
  const PAY = 4;
  let uid = 0;

  // ---------- Small SVG helpers ----------
  const ln = (d, w = 3, c = INK, extra = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  const sh = (d, fill, w = 3) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const el4 = (x, y, rx, ry, fill, w = 3) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${w ? `stroke="${INK}" stroke-width="${w}"` : ''}/>`;
  const box = (x, y, w, h, fill, r = 4, sw = 3) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${sw ? `stroke="${INK}" stroke-width="${sw}"` : ''}/>`;
  const svg = (w, h, inner, label) => `<svg viewBox="0 0 ${w} ${h}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${inner}</svg>`;

  // ---------- Faces: happy, sad, unsure, surprised ----------
  // o: { l, r: eye x; y: eye y; m: mouth y; beak: a beak in place of a mouth; cheek: colour }
  function face(mood, o) {
    const mid = (o.l + o.r) / 2, p = [];
    const both = f => { p.push(f(o.l, -1), f(o.r, 1)); };
    if (o.cheek) both((x, s) => `<ellipse cx="${x + s * 11}" cy="${o.y + 17}" rx="8" ry="5.5" fill="${o.cheek}" opacity="0.75"/>`);
    if (mood === 'surprised') {
      both(x => el4(x, o.y, 10, 11.5, '#fff', 2.5) + el4(x, o.y, 4, 4.5, INK, 0));
      both((x, s) => ln(`M${x - 8} ${o.y - 18 - s} Q${x} ${o.y - 24} ${x + 8} ${o.y - 18 + s}`));
    } else if (mood === 'sad') {
      both(x => el4(x, o.y + 1, 5.5, 6.5, INK, 0) + el4(x + 1.5, o.y - 1.5, 2, 2, '#fff', 0));
      both((x, s) => ln(`M${x - s * 7} ${o.y - 17} L${x + s * 8} ${o.y - 11}`));
      p.push(`<path d="M${o.l - 8} ${o.y + 9} q-6 9 0 11 q6 -2 0 -11z" fill="#8FC9F0" stroke="${INK}" stroke-width="1.5"/>`);
    } else if (mood === 'unsure') {
      both(x => el4(x, o.y, 9, 9.5, '#fff', 2.5) + el4(x + 3.5, o.y + 1, 4.5, 5, INK, 0));
      p.push(ln(`M${o.l - 8} ${o.y - 14} L${o.l + 7} ${o.y - 16}`), ln(`M${o.r - 7} ${o.y - 20} Q${o.r + 1} ${o.y - 24} ${o.r + 9} ${o.y - 18}`));
    } else {
      both(x => el4(x, o.y, 6, 7.5, INK, 0) + el4(x + 2, o.y - 3, 2.3, 2.3, '#fff', 0));
    }
    if (o.beak) {
      const y = o.m;
      if (mood === 'happy') p.push(sh(`M${mid - 13} ${y} Q${mid} ${y + 26} ${mid + 13} ${y} Z`, '#E8746A'), sh(`M${mid - 15} ${y + 1} Q${mid} ${y - 15} ${mid + 15} ${y + 1} Q${mid} ${y + 9} ${mid - 15} ${y + 1}Z`, '#F7B84B'));
      else if (mood === 'surprised') p.push(el4(mid, y + 5, 10, 12, '#F7B84B') + el4(mid, y + 6, 5, 7, '#B9524A', 2));
      else p.push(sh(`M${mid - 13} ${y} Q${mid} ${y - 13} ${mid + 13} ${y} L${mid} ${y + 15} Z`, '#F7B84B'), ln(mood === 'sad' ? `M${mid - 11} ${y + 5} Q${mid} ${y - 4} ${mid + 11} ${y + 5}` : `M${mid - 11} ${y + 2} L${mid + 10} ${y + 3}`, 2.5));
      return p.join('');
    }
    const y = o.m;
    p.push(mood === 'happy' ? sh(`M${mid - 13} ${y - 3} Q${mid} ${y + 1} ${mid + 13} ${y - 3} Q${mid + 9} ${y + 14} ${mid} ${y + 14} Q${mid - 9} ${y + 14} ${mid - 13} ${y - 3}Z`, '#C4564E', 2.8)
      : mood === 'sad' ? ln(`M${mid - 11} ${y + 8} Q${mid} ${y - 4} ${mid + 11} ${y + 8}`, 3.2)
      : mood === 'surprised' ? el4(mid, y + 4, 6.5, 8.5, '#C4564E', 2.8)
      : ln(`M${mid - 11} ${y + 3} q5.5 -6 11 0 t11 0`, 3.2));
    return p.join('');
  }

  // ---------- The six friends (200 x 200, from the chest up) ----------
  const WAVE = (inner, x, y) => `<g class="friends-wave" style="transform-origin:${x}px ${y}px">${inner}</g>`;
  const human = (skin, shirt, wave) => [
    sh('M38 204 Q40 156 78 150 L122 150 Q160 156 162 204 Z', shirt),
    box(87, 132, 26, 26, skin, 8),
    wave ? WAVE(sh('M146 166 Q176 146 172 104 L188 102 Q196 158 158 190 Z', shirt) + sh('M169 104 Q162 84 172 86 Q174 70 181 84 Q189 74 189 88 Q198 90 190 104 Z', skin), 155, 176) : ''
  ];
  const CHAR = {
    robin(m, w) {
      const wing = '#9A7458', droop = m === 'sad' ? 10 : 0;
      return sh('M62 190 L52 204 M138 190 L148 204', 'none') +
        sh('M100 42 Q92 20 104 14 Q102 26 112 20 Q108 30 104 42Z', '#B98F6E') +
        el4(100, 120, 66, 82, '#B98F6E') +
        `<path d="M100 78 Q150 78 152 128 Q148 184 100 192 Q52 184 48 128 Q50 78 100 78Z" fill="#F08A5E"/>` +
        `<path d="M66 168 Q100 150 134 168 Q122 190 100 192 Q78 190 66 168Z" fill="#FFF1DF"/>` +
        sh(`M38 ${108 + droop} Q10 ${138 + droop} 34 ${176 + droop} Q56 ${160 + droop} 50 ${118 + droop}Z`, wing) +
        (w ? WAVE(sh('M152 128 Q176 108 178 70 Q186 80 188 70 Q196 84 192 98 Q190 134 158 156 Z', wing), 155, 140)
          : sh(`M162 ${108 + droop} Q190 ${138 + droop} 166 ${176 + droop} Q144 ${160 + droop} 150 ${118 + droop}Z`, wing)) +
        face(m, { l: 78, r: 122, y: 80, m: 104, beak: true, cheek: '#F7A6B8' });
    },
    kai(m, w) {
      const s = '#DDA273', h = '#2f2a33';
      const [body, neck, arm] = human(s, '#7CC4B5', w);
      return body + ln('M42 180 Q100 172 158 180', 9, '#FFF9EE') + neck + arm +
        el4(48, 92, 10, 12, s) + el4(152, 92, 10, 12, s) + el4(100, 90, 52, 54, s) +
        sh('M46 82 Q38 48 56 40 L54 24 L72 32 L82 16 L96 29 L112 14 L120 30 L138 22 L140 38 Q162 50 154 82 Q146 62 132 58 L122 66 L112 56 L100 66 L88 56 L76 66 Q54 62 46 82Z', h) +
        face(m, { l: 80, r: 120, y: 90, m: 114, cheek: '#F08A7E' });
    },
    momo(m, w) {
      const f = '#A9714B', t = '#F6D3AE';
      return sh('M40 204 Q44 152 100 150 Q156 152 160 204Z', f) + `<path d="M72 204 Q74 170 100 170 Q126 170 128 204Z" fill="${t}"/>` +
        (w ? WAVE(sh('M144 166 Q174 150 174 110 L190 110 Q194 166 154 192Z', f) + el4(182, 102, 14, 14, t), 152, 176) : '') +
        el4(38, 88, 22, 24, f) + el4(38, 88, 12, 14, t, 0) + el4(162, 88, 22, 24, f) + el4(162, 88, 12, 14, t, 0) +
        el4(100, 88, 58, 58, f) + sh('M92 32 Q84 12 102 12 Q96 20 110 18 Q112 26 106 32Z', f) +
        `<path d="M100 66 Q112 50 130 58 Q150 72 138 96 Q152 112 136 128 Q100 150 64 128 Q48 112 62 96 Q50 72 70 58 Q88 50 100 66Z" fill="${t}"/>` +
        ln('M95 102 h0.1 M105 102 h0.1', 5) +
        sh('M58 148 Q100 168 142 148 L146 162 Q100 184 54 162Z', '#F3C64E') +
        face(m, { l: 80, r: 120, y: 84, m: 116, cheek: '#F29C8E' });
    },
    lulu(m, w) {
      const s = '#9C6644', h = '#33241f';
      const [body, neck, arm] = human(s, '#FBE9A6', w);
      return el4(44, 42, 29, 28, h) + el4(156, 42, 29, 28, h) + ln('M62 56 L70 64', 8, '#F08A7E') + ln('M138 56 L130 64', 8, '#F08A7E') +
        body + `<circle cx="70" cy="182" r="7" fill="#F08A7E"/><circle cx="92" cy="192" r="5" fill="#7FB7E6"/><circle cx="128" cy="178" r="8" fill="#9FD3A4"/>` + neck + arm +
        el4(49, 94, 9, 11, s) + el4(151, 94, 9, 11, s) + el4(100, 92, 51, 52, s) +
        sh('M50 86 Q48 38 100 38 Q152 38 150 86 Q136 62 102 56 Q66 60 50 86Z', h) + ln('M101 39 L102 55', 2, s) +
        face(m, { l: 80, r: 120, y: 92, m: 116, cheek: '#D9766A' });
    },
    otto(m, w) {
      const c = '#BFA5E3', d = '#A98BD3', dr = m === 'sad' ? 8 : 0;
      const arm = (x, y, x2, y2) => ln(`M${x} ${y} Q${x2} ${y - 6} ${x2} ${y2}`, 25) + ln(`M${x} ${y} Q${x2} ${y - 6} ${x2} ${y2}`, 19, c);
      return arm(70, 148, 20, 196) + (w ? '' : arm(130, 148, 180, 196)) + arm(76, 156, 48, 206) + arm(124, 156, 152, 206) +
        (w ? WAVE(ln('M136 150 Q184 156 178 100 Q176 84 190 80', 25) + ln('M136 150 Q184 156 178 100 Q176 84 190 80', 19, c) + `<circle cx="171" cy="124" r="4" fill="#E9DDF8"/><circle cx="172" cy="108" r="4" fill="#E9DDF8"/>`, 140, 152) : '') +
        arm(90, 160, 84, 208) + arm(110, 160, 116, 208) +
        sh(`M40 ${98 + dr} Q36 ${22 + dr} 100 ${20 + dr} Q164 ${22 + dr} 160 ${98 + dr} Q162 164 100 166 Q38 164 40 ${98 + dr}Z`, c) +
        `<ellipse cx="72" cy="${46 + dr}" rx="9" ry="6" fill="${d}"/><ellipse cx="128" cy="${40 + dr}" rx="6" ry="5" fill="${d}"/><ellipse cx="106" cy="${34 + dr}" rx="5" ry="4" fill="${d}"/>` +
        face(m, { l: 78, r: 122, y: 92 + dr, m: 118 + dr, cheek: '#EE9CC0' });
    },
    mimi(m, w) {
      const c = '#FFFDF9', p = '#F7C4D2';
      const ear = s => {
        const X = x => 100 + s * x;
        if (m === 'sad') return sh(`M${X(24)} 62 Q${X(56)} 30 ${X(78)} 74 Q${X(88)} 120 ${X(66)} 124 Q${X(58)} 90 ${X(38)} 82Z`, c) + ln(`M${X(58)} 66 Q${X(70)} 86 ${X(69)} 108`, 8, p);
        return sh(`M${X(14)} 62 Q${X(8)} 2 ${X(32)} 0 Q${X(56)} 4 ${X(42)} 70Z`, c) + ln(`M${X(29)} 50 Q${X(25)} 20 ${X(33)} 15`, 9, p);
      };
      return ear(-1) + ear(1) + sh('M44 204 Q46 154 100 150 Q154 154 156 204Z', '#8FC6EA') +
        `<path d="M70 158 Q100 178 130 158 L124 152 L76 152Z" fill="#fff" stroke="${INK}" stroke-width="2.5"/>` +
        (w ? WAVE(sh('M142 168 Q170 152 172 112 L188 112 Q194 166 152 192Z', '#8FC6EA') + el4(180, 102, 13, 15, c), 150, 178) : '') +
        el4(100, 102, 56, 50, c) + sh('M94 102 Q100 98 106 102 Q104 109 100 110 Q96 109 94 102Z', p, 2.5) +
        ln('M44 112 L24 108 M44 120 L26 124 M156 112 L176 108 M156 120 L174 124', 2) +
        face(m, { l: 78, r: 122, y: 92, m: 120, cheek: p });
    }
  };

  // ---------- Places the stories happen in (360 x 200) ----------
  const ground = (sky, land, y = 150) => `<rect width="360" height="200" fill="${sky}"/><path d="M0 ${y} Q90 ${y - 14} 180 ${y} T360 ${y - 4} V200 H0Z" fill="${land}" stroke="${INK}" stroke-width="3"/>`;
  const cloud = (x, y) => `<path d="M${x} ${y} q4 -16 20 -12 q12 -14 24 0 q18 -2 16 12 Z" fill="#fff" opacity="0.9"/>`;
  const tree = (x, y) => box(x - 8, y - 50, 16, 52, '#B98F6E') + sh(`M${x - 34} ${y - 50} q-12 -26 12 -36 q4 -26 28 -18 q28 -6 28 20 q20 14 2 34 Z`, '#9FD3A4');
  const ball = (x, y, r = 15) => `<g>${el4(x, y, r, r, '#fff')}<path d="M${x} ${y - 6} l6 4 l-2 7 h-8 l-2 -7z" fill="${INK}"/>${ln(`M${x} ${y - 6} V${y - r + 1} M${x + 6} ${y - 2} L${x + r - 2} ${y - 5} M${x - 6} ${y - 2} L${x - r + 2} ${y - 5} M${x + 4} ${y + 5} L${x + 7} ${y + r - 3} M${x - 4} ${y + 5} L${x - 7} ${y + r - 3}`, 2)}</g>`;
  const sock = (x, y, c, a) => `<g transform="translate(${x} ${y}) rotate(${a})">${sh('M0 0 h11 v14 l10 6 q4 8 -4 9 h-11 q-6 -2 -6 -8 Z', c, 2.5)}${ln('M1 6 h9', 3, '#fff')}</g>`;
  const drum = (x, y) => sh(`M${x - 36} ${y} L${x - 32} ${y + 42} Q${x} ${y + 56} ${x + 32} ${y + 42} L${x + 36} ${y}Z`, '#F08A7E') + ln(`M${x - 34} ${y + 8} L${x - 20} ${y + 46} L${x - 6} ${y + 13} L${x + 8} ${y + 49} L${x + 20} ${y + 12} L${x + 32} ${y + 40}`, 3, '#FFF5EC') + el4(x, y, 37, 13, '#FFF9EE');
  const logs = (x, y) => sh(`M${x} ${y} h62 q10 11 0 22 h-62Z`, '#C79A72') + el4(x, y + 11, 8, 11, '#F3DABC') + el4(x, y + 11, 3, 4, '#C79A72', 1.5);
  function horsePicture(state) {
    const splat = (x, y) => `<path d="M${x} ${y - 20} q8 10 18 2 q-2 12 8 16 q-12 4 -6 18 q-14 -6 -20 6 q-4 -14 -18 -8 q6 -12 -6 -16 q12 -4 8 -16 q10 6 16 -2z" fill="#6FA9E4" stroke="${INK}" stroke-width="2.5"/>`;
    return ln('M262 150 L248 196 M330 150 L344 196 M296 40 V22', 7) + ln('M262 150 L248 196 M330 150 L344 196 M296 40 V22', 3, '#D9AE84') +
      box(240, 38, 112, 104, '#FFFDF7', 3) + `<path d="M242 122 h108 v18 h-108z" fill="#BFE3B6"/>` +
      // the horse: body, legs, neck and head, mane, tail
      sh('M266 92 h40 l10 -22 l-2 -8 l8 5 l14 12 l-4 7 l-12 -2 l-4 18 v28 h-8 v-20 h-28 v20 h-8 v-26 z', '#C98F62', 2.5) + ln('M264 92 q-12 4 -8 20', 4, '#6b4226') + ln('M312 69 L305 87', 5, '#6b4226') + el4(322, 73, 1.8, 1.8, INK, 0) +
      (state === 'splat' ? splat(284, 98) : '') +
      (state === 'puddle' ? sh('M250 130 q12 -12 36 -8 q28 -6 44 6 q4 10 -16 10 h-48 q-18 0 -16 -8z', '#6FA9E4', 2.5) + ln('M262 116 l-6 -8 M320 116 l7 -8 M340 120 l5 -5', 3, '#6FA9E4') : '') +
      (state === 'hat' ? `<g transform="translate(1 5)">${sh('M302 62 L332 55 L330 49 L324 50 L320 36 L304 41 L307 54 L300 56Z', '#6FA9E4', 2.5)}</g>` : '');
  }
  const SCENE = {
    robin: { back: () => `<rect width="360" height="200" fill="#DDF0FA"/>${box(232, 26, 90, 150, '#F9C8A8', 6)}${el4(308, 106, 4, 4, '#F3C64E', 2)}${box(250, 42, 54, 36, '#FFF9EE')}<path d="M0 172 H360 V200 H0Z" fill="#E9DCCB" stroke="${INK}" stroke-width="3"/>` + box(14, 112, 66, 62, '#E2BB8C') + box(24, 66, 48, 46, '#EBCBA3') + ln('M47 66 V84 M46 112 V134', 6, '#FFF5EC'),
      front: p => (p === 'socks' ? sock(40, 166, '#F08A7E', -20) + sock(88, 172, '#8FC6EA', 24) + sock(246, 168, '#F3C64E', -32) + sock(288, 172, '#9FD3A4', 12) + sock(326, 164, '#BFA5E3', 40) : '') +
        (p === 'box' || p === 'hidden' ? box(106, 128, 148, 76, '#E2BB8C') + ln('M180 128 V160', 12, '#FFF5EC') + (p === 'hidden' ? sh('M98 112 h164 v18 h-164z', '#EBCBA3') + `<path d="M148 100 q32 -12 64 0 v12 h-64z" fill="${INK}"/>` + el4(168, 106, 5, 5, '#fff', 0) + el4(192, 106, 5, 5, '#fff', 0) + sh('M102 96 l154 -14 v12 l-154 14z', '#EBCBA3') : sh('M106 128 l-22 14 v10 l22 -12z', '#EBCBA3') + sh('M254 128 l22 14 v10 l-22 -12z', '#EBCBA3')) : '') },
    kai: { back: () => ground('#DDF0FA', '#BFE3B6') + cloud(210, 46) + tree(52, 160) + ln('M276 158 V96 H344 V154', 9) + ln('M276 158 V96 H344 V154', 4, '#fff') + ln('M288 100 V150 M302 100 V150 M316 100 V150 M330 100 V150 M280 112 H342 M280 128 H342 M280 144 H342', 1.2, '#8f8d9c'),
      front: p => p === 'pond' ? el4(300, 180, 54, 15, '#9FD0F0') + ball(318, 172, 12) + sh('M262 178 q2 -12 14 -10 q2 -16 14 -12 q6 4 2 10 q4 14 -10 18 h-14z', '#F3C64E', 2.5) + sh('M292 158 l10 3 l-10 4z', '#F08A5E', 2) + el4(286, 160, 1.8, 1.8, INK, 0) + ln('M281 155 l8 2', 2.5)
        : p === 'shoe' ? sh('M282 150 v-18 h16 l6 10 l20 4 q6 6 2 10 h-44z', '#F08A7E') + ln('M283 156 h43', 4, '#fff') + ln('M300 138 l8 -4 M304 143 l8 -4', 2.5, '#fff') + ball(262, 178) : ball(278, 176) },
    momo: { back: () => `<rect width="360" height="200" fill="#FCEFC4"/><path d="M0 160 H360 V200 H0Z" fill="#EBCBA3" stroke="${INK}" stroke-width="3"/>` + box(20, 24, 62, 54, '#DDF0FA') + ln('M51 24 V78 M20 51 H82') + ln('M262 40 v-18 l22 -5 v18 M316 62 v-18 l22 -5 v18', 3.5) + el4(257, 41, 6, 5, INK, 0) + el4(279, 36, 6, 5, INK, 0) + el4(311, 63, 6, 5, INK, 0) + el4(333, 58, 6, 5, INK, 0),
      front: p => drum(p === 'mouse' ? 84 : 280, 138) + (p === 'mouse' ? el4(292, 176, 17, 20, '#CFCBD8') + el4(278, 146, 11, 11, '#CFCBD8') + el4(306, 146, 11, 11, '#CFCBD8') + el4(292, 158, 16, 14, '#CFCBD8') + el4(287, 157, 2.2, 3, INK, 0) + el4(297, 157, 2.2, 3, INK, 0) + el4(292, 164, 2.5, 2, '#F08A7E', 0) + ln('M309 186 q20 4 18 -14') : '') },
    lulu: { shift: -66, back: () => `<rect width="360" height="200" fill="#FBE0D2"/><path d="M0 168 H360 V200 H0Z" fill="#E5C9A8" stroke="${INK}" stroke-width="3"/>`,
      front: p => horsePicture(p) + (p === 'splat' ? sh('M206 178 l26 8 l-4 16 l-26 -8z', '#FFF9EE', 2.5) + `<path d="M203 178 q-26 6 -30 20 h32z" fill="#6FA9E4" stroke="${INK}" stroke-width="2.5"/>` : box(208, 172, 24, 24, '#FFF9EE') + `<path d="M210 176 h20 v7 h-20z" fill="#6FA9E4"/>` + ln('M220 172 l6 -18', 4)) },
    otto: { back: p => `<rect width="360" height="200" fill="#DDF0FA"/><path d="M0 104 H360 V200 H0Z" fill="#9FD0F0"/>` + ln('M10 122 q8 -7 16 0 t16 0 M300 126 q8 -7 16 0 t16 0', 2.5, '#fff') + (p === 'boats' ? sh('M14 100 h70 l-12 18 h-48z', '#F08A7E') + sh('M48 100 V54 L78 92Z M44 92 V62 L22 92Z', '#FFF9EE') + sh('M282 104 h34 l-6 10 h-22z', '#F3C64E') + sh('M299 104 V80 L314 100Z', '#FFF9EE') : cloud(30, 46)) + `<path d="M0 156 Q180 138 360 156 V200 H0Z" fill="#F7E3B5" stroke="${INK}" stroke-width="3"/>`,
      front: p => p === 'boats' ? '' : p === 'letter' ? `<g transform="rotate(-6 300 170)">${box(268, 146, 62, 44, '#FFFDF7')}${ln('M276 158 h26 M276 167 h20', 2.5)}${sh('M306 174 h18 l-4 7 h-10z', '#F08A7E', 2)}${ln('M315 174 v-14', 2)}</g>`
        : box(252, 140, 98, 62, '#FBE9A6') + ln('M268 143 V200 M300 143 V200 M332 143 V200', 9, '#fff') + box(246, 132, 110, 12, '#FFF9EE') + sh('M262 104 h28 l-3 28 h-22z', '#FFE873') + ln('M290 110 q12 2 6 14 l-6 2') + [310, 334].map(x => sh(`M${x - 8} 114 h16 l-2 18 h-12z`, '#FFE873', 2.5)).join('') },
    mimi: { back: () => ground('#E6F3FB', '#CBE8B8', 146) + cloud(36, 40) + cloud(276, 54) + [[28, 176, '#F7A6C4'], [66, 186, '#F3C64E'], [330, 182, '#F7A6C4'], [292, 172, '#fff']].map(([x, y, c]) => ln(`M${x} ${y} v14`, 2.5, '#6FAE6A') + [0, 72, 144, 216, 288].map(a => `<circle cx="${x + 6 * Math.cos(a * Math.PI / 180)}" cy="${y + 6 * Math.sin(a * Math.PI / 180)}" r="4.5" fill="${c}"/>`).join('') + `<circle cx="${x}" cy="${y}" r="4" fill="#F7B84B"/>`).join(''),
      front: p => p === 'logs' ? logs(18, 156) + logs(276, 160) : '' }
  };
  function scene(id, mood, prop, wave) {
    const S = SCENE[id], c = uid++;
    return svg(360, 200, `<defs><clipPath id="friends-s${c}"><rect width="360" height="200"/></clipPath></defs><g clip-path="url(#friends-s${c})">${S.back(prop)}` +
      (prop === 'hidden' ? '' : `<g transform="translate(${88 + (S.shift || 0)} 14) scale(0.93)"><g class="friends-bob">${CHAR[id](mood, wave)}</g></g>`) + S.front(prop) + '</g>', NAME[id] + (prop === 'hidden' ? ' is hiding in the box' : ' looks ' + mood));
  }

  // ---------- The street: one house each (150 x 200, the road joins up) ----------
  const flower = (x, c) => ln(`M${x} 168 v-12`, 2.5, '#6FAE6A') + el4(x, 153, 5, 5, c, 2);
  const HOUSE = {
    robin: { win: [75, 98, 33], body: () => box(69, 150, 12, 20, '#B98F6E') + sh('M26 66 H124 V152 H26Z', '#EBCBA3') + sh('M14 70 L75 20 L136 70Z', '#E8877A') + ln('M75 136 v14', 8) + ln('M75 137 v12', 4, '#F3C64E') + flower(34, '#F7A6C4') + flower(118, '#F3C64E') },
    kai: { win: [56, 96, 31], sq: true, body: () => box(104, 26, 14, 30, '#D98B6B') + box(18, 62, 114, 106, '#F5B79A') + ln('M100 76 h14 M108 88 h14 M26 142 h14 M34 154 h14 M62 148 h14', 3, '#D98B6B') + sh('M10 66 L30 36 H120 L140 66Z', '#7CC4B5') + box(96, 110, 27, 58, '#8FC6EA') + el4(116, 140, 2.5, 2.5, INK, 0) + ball(80, 161, 8) },
    momo: { win: [75, 92, 33], body: () => box(28, 48, 94, 120, '#F3C64E') + ln('M30 132 L46 166 L62 132 L78 166 L94 132 L110 166 L120 144', 3, '#fff') + el4(75, 48, 52, 15, '#FFF9EE') + ln('M102 44 L130 14', 5, '#B98F6E') + el4(131, 13, 7, 7, '#F08A7E') + ln('M58 44 L26 18', 5, '#B98F6E') + el4(25, 17, 7, 7, '#F08A7E') },
    lulu: { win: [75, 92, 32], sq: true, body: () => sh('M20 168 V58 L110 24 L130 40 V168Z', '#FFF9EE') + `<circle cx="38" cy="74" r="8" fill="#F08A7E"/><circle cx="34" cy="136" r="10" fill="#7FB7E6"/><circle cx="116" cy="58" r="9" fill="#F3C64E"/><circle cx="118" cy="122" r="7" fill="#9FD3A4"/><circle cx="50" cy="152" r="6" fill="#BFA5E3"/>` + sh('M12 64 L112 18 L138 40 L130 46 L110 30 L18 72Z', '#BFA5E3') + sh('M88 168 v-32 q12 -12 24 0 v32z', '#F7A6C4') },
    otto: { win: [75, 94, 34], body: () => sh('M22 168 V80 Q22 32 75 32 Q128 32 128 80 V168Z', '#9FD0F0') + ln('M26 146 q8 -8 16 0 t16 0 t16 0 t16 0 t16 0 t16 0', 3, '#fff') + sh('M60 32 q15 -24 30 0z', '#F08A7E') + [[-44, 0], [44, 0]].map(([dx]) => el4(75 + dx, 94, 2.5, 2.5, INK, 0)).join('') + box(106, 148, 34, 20, '#FBE9A6') + sh('M104 136 h38 l4 12 h-46z', '#F08A7E', 2.5) },
    mimi: { win: [75, 106, 32], body: () => sh('M6 168 Q8 46 75 44 Q142 46 144 168Z', '#A9D79A') + ln('M30 92 l5 -9 l5 9 M112 76 l5 -9 l5 9 M50 62 l4 -8 l4 8', 3, '#6FAE6A') + sh('M92 46 v-22 h16 v28z', '#E2BB8C') + el4(22, 148, 5, 5, '#F7A6C4', 2) + el4(128, 150, 5, 5, '#F7A6C4', 2) }
  };
  function houseSVG(id, done) {
    const H = HOUSE[id], [x, y, r] = H.win, c = uid++;
    const shape = H.sq ? `<rect x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}" rx="8"` : `<circle cx="${x}" cy="${y}" r="${r}"`;
    const k = r * (done ? 2 : 1.75) / 200;
    return svg(150, 200, `<defs><clipPath id="friends-w${c}">${shape}/></clipPath></defs>
      <path d="M0 150 Q38 138 75 150 T150 150 V200 H0Z" fill="#CBE8B8"/><path d="M0 168 H150 V200 H0Z" fill="#CFCBD8"/><path d="M0 168 H150" stroke="${INK}" stroke-width="3"/><path d="M12 185 h34 M104 185 h34" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
      ${H.body()}${shape} fill="${done ? '#FFF1B8' : '#DDF0FA'}"/>
      <g clip-path="url(#friends-w${c})"><g transform="translate(${x - 100 * k} ${y + r - (done ? 196 : 168) * k}) scale(${k})">${CHAR[id](done ? 'happy' : 'unsure', done)}</g>${done ? '' : `<path d="M${x - r} ${y - r} h${r * 0.72} q-2 ${r} -${r * 0.72} ${r * 1.7}z M${x + r} ${y - r} h-${r * 0.72} q2 ${r} ${r * 0.72} ${r * 1.7}z" fill="#F9C8A8" stroke="${INK}" stroke-width="2.5"/>`}</g>
      ${shape} fill="none" stroke="${INK}" stroke-width="4"/>`);
  }

  // ---------- The stories ----------
  // A beat: n (which step), face, narr, say, prop, opts. An option: t (words), do (true = an action, not words),
  // then how it felt: face, narr, say, prop, and go (the next beat; none = the end). hurt: true opens `mend`, ways to put it right. wave: true = the friend waves.
  const NAME = { robin: 'Robin', kai: 'Kai', momo: 'Momo', lulu: 'Lulu', otto: 'Otto', mimi: 'Mimi' };
  const STORIES = {
    robin: {
      about: 'Somebody new', item: 'birdhouse', gift: 'a birdhouse',
      give: 'I built this birdhouse. I have a house already, so this one is for you.',
      ask: 'When did someone say hello to you first?',
      beats: {
        a: { n: 1, face: 'unsure', prop: 'box', narr: 'Somebody new is moving in. A small bird looks out of a very big box.', say: '…peep.', opts: [
          { do: true, t: 'Give a little wave.', wave: true, face: 'happy', narr: 'One wing lifts up, just a tiny bit.', say: 'Oh. Hello. I’m Robin.', go: 'b' },
          { t: 'Hi! I live near here. What’s your name?', face: 'surprised', narr: 'The answer is very quiet, but it comes.', say: 'Robin. I’m… Robin.', go: 'b' },
          { do: true, t: 'Shout HELLO as loud as you can!', hurt: true, prop: 'hidden', face: 'surprised', narr: 'The bird drops back into the box. The lid comes down.', say: 'Too loud!', mend: [
            { t: 'Sorry. That was my outside voice. Hello.', face: 'happy', narr: 'The lid opens again.', say: 'That one fits my ears better. I’m Robin.', go: 'b' },
            { do: true, t: 'Sit on the step and wait.', face: 'unsure', narr: 'The lid lifts. One eye looks out. Then two.', say: 'You’re still here? Good. I’m Robin.', go: 'b' }] }] },
        b: { n: 2, face: 'unsure', narr: 'Robin looks at the floor for a bit.', say: 'I don’t know anybody here.', opts: [
          { t: 'You know me now.', face: 'happy', say: 'That’s one. One is a good start.', go: 'c' },
          { t: 'I feel shy sometimes too.', face: 'surprised', say: 'Do you? I thought it was only me.', go: 'c' },
          { t: 'Why are you so quiet?', hurt: true, face: 'sad', narr: 'Robin’s wings go droopy.', say: 'I don’t know. Now I feel even quieter.', mend: [
            { t: 'That’s OK. You don’t have to talk.', face: 'happy', narr: 'Robin’s wings come up again.', say: 'Thanks. I like a slow start.', go: 'c' },
            { t: 'Sorry. Shall I talk first?', face: 'happy', say: 'Yes, please. I’m good at the listening part.', go: 'c' }] }] },
        c: { n: 3, face: 'surprised', prop: 'socks', narr: 'A box falls over. Out come lots and lots of socks.', say: 'I don’t even wear socks. I just like them.', opts: [
          { t: 'Can I help you pick them up?', face: 'happy', prop: 'socks', narr: 'You find three under the mat and one on Robin’s head.', say: 'So that’s where it was!', go: 'd' },
          { t: 'Which one do you like best?', face: 'happy', prop: 'socks', say: 'The yellow one! Nobody has ever asked me that.', go: 'd2' },
          { do: true, t: 'Point at the socks and laugh.', hurt: true, prop: 'socks', face: 'sad', narr: 'Robin tries to hide the socks.', say: 'Please don’t laugh at them.', mend: [
            { t: 'Sorry. I do like the yellow one.', face: 'happy', prop: 'socks', say: 'Me too! It’s the best one.', go: 'd2' },
            { do: true, t: 'Stop laughing. Help pick them up.', face: 'happy', prop: 'socks', narr: 'You make a neat pile. It falls over. You make it again.', say: 'Thank you. That’s kind.', go: 'd' }] }] },
        d: { n: 4, face: 'unsure', narr: 'The socks are all packed. It is time for you to go home.', say: 'Are you going now?', opts: [
          { t: 'Yes, but I’ll come back tomorrow.', face: 'happy', say: 'Tomorrow! I’ll save you a sock.' },
          { t: 'Do you want to walk with me?', face: 'happy', say: 'Just to the corner today. I like corners.' },
          { do: true, t: 'Walk off without a word.', hurt: true, face: 'sad', narr: 'Robin looks at the empty step.', say: 'Did I do something wrong?', mend: [
            { do: true, t: 'Turn back and wave goodbye.', wave: true, face: 'happy', narr: 'Robin waves with both wings and nearly takes off.', say: 'Bye! See you soon!' },
            { t: 'No! I forgot to say bye. Bye, Robin!', wave: true, face: 'happy', say: 'Oh, phew. Bye!' }] }] },
        d2: { n: 4, face: 'happy', prop: 'socks', narr: 'Robin holds out the yellow sock.', say: 'Do you want to borrow it? It’s only one. I lost the other.', opts: [
          { t: 'Thank you! I’ll bring it back tomorrow.', face: 'happy', say: 'Then I’ll see you tomorrow! That’s good.' },
          { do: true, t: 'Put it on your hand and make it talk.', face: 'surprised', narr: '“Hello, Robin,” says the sock.', say: 'It talks! It never talks to me!' },
          { t: 'No thank you. You keep it safe.', face: 'happy', say: 'OK. You can visit it. And me.' }] }
      }
    },
    kai: {
      about: 'Left out of the game', item: 'soccerball', gift: 'a ball',
      give: 'Here, have my ball. Now you have to come and play again!',
      ask: 'When did someone ask you to join in?',
      beats: {
        a: { n: 1, face: 'unsure', narr: 'You are playing ball in the park with some friends. Kai is on the side, by a tree.', say: 'I’m just… looking at this tree.', opts: [
          { t: 'Do you want to play with us?', face: 'surprised', say: 'Me? Yes! I mean… if that’s OK.', go: 'b' },
          { do: true, t: 'Go over and look at the tree too.', face: 'happy', narr: 'You both look. It is a tree.', say: 'It’s quite a good tree. But I’d like to play.', go: 'b' },
          { do: true, t: 'Keep on playing.', hurt: true, face: 'sad', narr: 'The ball rolls over to Kai. Kai rolls it back and looks down.', say: 'Here’s your ball.', mend: [
            { t: 'Thanks! Come and play.', face: 'surprised', say: 'Really? I thought you’d never ask!', go: 'b' },
            { do: true, t: 'Roll the ball back to Kai.', face: 'happy', narr: 'Kai stops it with one foot and grins.', say: 'Is this for me? Can I play?', go: 'b' }] }] },
        b: { n: 2, face: 'sad', narr: 'Someone calls out, “But we have our teams already!”', say: 'It’s OK. I can go home.', opts: [
          { t: 'Let’s make new teams.', face: 'happy', narr: 'Everyone mixes up. It takes about one minute.', say: 'I’m on your team? Yes!', go: 'c' },
          { t: 'You can have my place for a bit.', face: 'surprised', say: 'Really? And then we swap back?', go: 'c2' },
          { t: 'Oh well. Bye, then.', hurt: true, face: 'sad', narr: 'Kai picks up a stick and starts to walk.', say: 'Bye. I’ll go back to my tree.', mend: [
            { t: 'Wait! One more person is fine.', face: 'happy', narr: 'Your friends say, “Oh! Yes. Come on!”', say: 'I’m coming!', go: 'c' },
            { t: 'Wait! We can take turns.', face: 'happy', say: 'You’d do that? You go and sit by my tree. It’s comfy.', go: 'c2' }] }] },
        c: { n: 3, face: 'surprised', prop: 'pond', narr: 'Kai kicks. The ball goes up, up… and into the pond. A duck is cross.', say: 'Oops. Sorry, duck!', opts: [
          { t: 'Big kick! Wrong pond.', face: 'happy', prop: 'pond', say: 'Ha! It WAS a big kick.', go: 'd' },
          { do: true, t: 'Help get the ball out with a stick.', face: 'happy', narr: 'You hold the stick. Kai holds you. The duck watches.', say: 'Got it! It’s a bit green now.', go: 'd' },
          { t: 'You’re no good at this!', hurt: true, prop: 'pond', face: 'sad', narr: 'Kai’s face goes red.', say: 'I said sorry.', mend: [
            { t: 'That was mean of me. Sorry, Kai.', face: 'happy', prop: 'pond', say: 'Thanks. It did hurt a bit. It’s better now.', go: 'd' },
            { t: 'I kick it the wrong way too, you know.', face: 'happy', prop: 'pond', say: 'Do you? Has the duck told you off too?', go: 'd' }] }] },
        c2: { n: 3, face: 'happy', prop: 'shoe', narr: 'Kai kicks so hard that a shoe flies off. The shoe goes in the goal.', say: 'My shoe scored! Does that count?', opts: [
          { t: 'Yes! One goal for the shoe!', face: 'happy', prop: 'shoe', say: 'Good work, shoe. Now it’s your turn to play!', go: 'd' },
          { do: true, t: 'Cheer and bring the shoe back.', face: 'happy', narr: 'You hold your nose, just a little.', say: 'Thanks! Here, swap with me. Your turn.', go: 'd' },
          { t: 'Get off now! It’s my turn!', hurt: true, prop: 'shoe', face: 'sad', narr: 'Kai stands on one foot.', say: 'Oh. I only just started.', mend: [
            { t: 'Sorry. Three more kicks, then swap?', face: 'happy', prop: 'shoe', say: 'Three more kicks. Then you. Deal!', go: 'd' },
            { do: true, t: 'Take a breath. Wait for your turn.', face: 'happy', narr: 'Soon Kai runs over, puffing.', say: 'Thanks for waiting! Your go.', go: 'd' }] }] },
        d: { n: 4, face: 'happy', narr: 'The game is over. Nobody knows who won. You both lie on the grass.', say: 'I watched all week. I’m glad you asked me.', opts: [
          { t: 'Will you come again tomorrow?', face: 'happy', say: 'Yes! I’ll tie my shoes this time.' },
          { t: 'I don’t like being left out either.', face: 'surprised', say: 'You get left out too? Then we’ll look out for each other.' },
          { do: true, t: 'High five!', wave: true, face: 'happy', narr: 'You miss. You try again. Slap!', say: 'Second time lucky!' }] }
      }
    },
    momo: {
      about: 'Two friends, one drum', item: 'drum', gift: 'a drum',
      give: 'I got a new drum, so you can have this one. Two drums! Poor street.',
      ask: 'When did someone take turns with you?',
      beats: {
        a: { n: 1, face: 'surprised', narr: 'There is just one drum. You reach for it. So does Momo.', say: 'I want the drum!', opts: [
          { t: 'I want it too. What shall we do?', face: 'unsure', narr: 'Momo thinks very hard.', say: 'Two of us. One drum. Hmm.', go: 'b' },
          { t: 'You go first. Then me.', face: 'happy', say: 'OK! I won’t be long. Well… not VERY long.', go: 'b' },
          { do: true, t: 'Grab it and pull!', hurt: true, face: 'sad', narr: 'You pull. Momo pulls. The drum goes BOING and rolls away.', say: 'You grabbed!', mend: [
            { t: 'Sorry I grabbed.', face: 'unsure', say: 'I grabbed too. Sorry. Is the drum OK?', go: 'b' },
            { do: true, t: 'Let go. Take a big breath.', face: 'unsure', narr: 'Momo takes one as well. It is a very loud breath.', say: 'Better. Now what?', go: 'b' }] }] },
        b: { n: 2, face: 'unsure', narr: 'You need a plan.', say: 'I might forget to stop. Drums make me forget things.', opts: [
          { t: 'Ten bangs each. Then we swap.', face: 'happy', say: 'Ten! I can count to ten. Mostly.', go: 'c' },
          { t: 'Let’s both play it at once.', face: 'happy', say: 'Four hands! It’ll be so loud!', go: 'c2' },
          { t: 'I’ll have it all day.', hurt: true, face: 'sad', narr: 'Momo looks at the floor.', say: 'All day? But when is my go?', mend: [
            { t: 'That’s too long. Ten bangs each?', face: 'happy', say: 'Ten each. That’s fair.', go: 'c' },
            { t: 'Sorry. Shall we play it together?', face: 'happy', say: 'Yes! You take that side.', go: 'c2' }] }] },
        c: { n: 3, face: 'unsure', narr: 'Momo bangs the drum. Nine, ten, eleven, twelve…', say: 'Was that ten?', opts: [
          { t: 'That was twelve! My turn, please.', face: 'surprised', say: 'Twelve? Oops! Here you go.', go: 'd' },
          { t: 'You have two extra. Can I have two extra?', face: 'happy', say: 'Yes! Twelve each. That’s fair.', go: 'd' },
          { t: 'You cheated!', hurt: true, face: 'sad', narr: 'Momo puts the sticks down.', say: 'I didn’t mean to. I got lost after nine.', mend: [
            { t: 'OK. Let’s count out loud together.', face: 'happy', say: 'Good idea! Your turn. ONE!', go: 'd' },
            { t: 'Sorry. Can I have my turn now?', face: 'happy', say: 'Yes. Here are the sticks.', go: 'd' }] }] },
        c2: { n: 3, face: 'unsure', narr: 'You bang. Momo bangs. It sounds like an elephant falling down the stairs.', say: 'Is it meant to sound like this?', opts: [
          { t: 'You do BOOM. I’ll do tap tap.', face: 'happy', narr: 'BOOM, tap tap. BOOM, tap tap.', say: 'That’s a song! We made a song!', go: 'd' },
          { t: 'Let’s go slow first. Then fast.', face: 'happy', narr: 'Slow… slow… fastfastfast!', say: 'My hands are buzzing!', go: 'd' },
          { do: true, t: 'Bang much louder than Momo.', hurt: true, face: 'sad', narr: 'Momo stops playing.', say: 'I can’t hear my side at all.', mend: [
            { do: true, t: 'Stop, and listen to Momo’s side.', face: 'happy', narr: 'Tap, tappy, tap. It is good.', say: 'Did you hear? That was me!', go: 'd' },
            { t: 'Sorry. Let’s both play softly.', face: 'happy', narr: 'You play as softly as rain.', say: 'Ooh. That’s lovely.', go: 'd' }] }] },
        d: { n: 4, face: 'surprised', prop: 'mouse', narr: 'A very small mouse is at the door. She looks at the drum.', say: 'I think she wants a go too.', opts: [
          { t: 'Here you are! It’s your turn.', face: 'happy', prop: 'mouse', narr: 'The mouse jumps on the drum with all four feet.', say: 'She’s the best one in the band!' },
          { t: 'One more go for us. Then it’s yours.', face: 'happy', prop: 'mouse', narr: 'You play one more go. Then you hand it over, just like you said.', say: 'We said it, and we did it.' },
          { t: 'Do you want to play with us?', face: 'happy', prop: 'mouse', say: 'BOOM, tap tap, squeak!' }] }
      }
    },
    lulu: {
      about: 'Splat!', item: 'easel', gift: 'an easel',
      give: 'I have one easel too many. This one is splat-proof. Nearly.',
      ask: 'When did someone say sorry to you? What helped?',
      beats: {
        a: { n: 1, face: 'surprised', prop: 'splat', narr: 'Lulu has painted a horse. You turn round. Your elbow hits the paint. Splat!', say: 'My horse!', opts: [
          { t: 'I’m sorry. I knocked the paint.', face: 'sad', prop: 'splat', narr: 'Lulu is still sad. But she looks at you.', say: 'I painted it all morning.', go: 'b' },
          { do: true, t: 'Run and get a cloth.', face: 'unsure', prop: 'splat', narr: 'You both dab at it. Some of the paint comes off.', say: 'Just dab it. Don’t rub!', go: 'b' },
          { t: 'It wasn’t me!', hurt: true, prop: 'splat', face: 'sad', narr: 'Lulu looks at your elbow. It is very blue.', say: 'But there’s paint on your elbow.', mend: [
            { t: 'It was me. I was scared to say.', face: 'unsure', prop: 'splat', say: 'Thank you for telling me. I was sad AND mixed up.', go: 'b' },
            { t: 'OK, it was my elbow. I’m sorry.', face: 'unsure', prop: 'splat', narr: 'Lulu nearly smiles at the elbow.', say: 'That elbow needs to look where it’s going.', go: 'b' }] }] },
        b: { n: 2, face: 'sad', prop: 'splat', narr: 'The big blue splat is right on top of the horse.', say: 'It’s all spoiled.', opts: [
          { t: 'What would make it better?', face: 'unsure', prop: 'splat', say: 'I don’t know yet. Let me look at it.', go: 'c' },
          { do: true, t: 'Stay with Lulu while she is sad.', face: 'unsure', prop: 'splat', narr: 'Lulu huffs. Then she sniffs. Then she breathes out.', say: 'I’m still a bit cross. But less than before.', go: 'c' },
          { t: 'It’s only a picture.', hurt: true, prop: 'splat', face: 'sad', narr: 'Lulu turns away.', say: 'Not to me. I made it.', mend: [
            { t: 'You’re right. You worked hard on it.', face: 'unsure', prop: 'splat', say: 'I did. The legs took ages.', go: 'c' },
            { t: 'Sorry. Tell me about your horse?', face: 'happy', prop: 'splat', say: 'His name is Gravy. He’s very brave.', go: 'c' }] }] },
        c: { n: 3, face: 'unsure', prop: 'splat', narr: 'Lulu puts her head on one side. Then on the other side.', say: 'Does that splat look like something to you?', opts: [
          { t: 'Could it be a puddle to jump in?', face: 'happy', prop: 'puddle', narr: 'Lulu paints and paints. Now there is a big puddle.', say: 'He LOVES puddles!', go: 'd' },
          { t: 'Could it be a hat?', face: 'happy', prop: 'hat', narr: 'Lulu paints and paints. Now the horse has a fine blue hat.', say: 'He looks ready for a party!', go: 'd2' },
          { do: true, t: 'Grab a brush and fix it yourself.', hurt: true, prop: 'splat', face: 'surprised', narr: 'Lulu puts her hand over the picture.', say: 'Wait! It’s mine. Please ask me first.', mend: [
            { t: 'Sorry. Can I help you?', face: 'happy', prop: 'puddle', narr: 'You hold the pots. Lulu paints a big puddle.', say: 'Now he’s jumping in it!', go: 'd' },
            { do: true, t: 'Give Lulu the brush.', face: 'happy', prop: 'hat', narr: 'Lulu thinks. Then she paints a fine blue hat.', say: 'There! A hat. He always wanted one.', go: 'd2' }] }] },
        d: { n: 4, face: 'happy', prop: 'puddle', narr: 'The puddle is nearly dry. The paint pot is still next to your elbow.', say: 'What if it happens again?', opts: null },
        d2: { n: 4, face: 'happy', prop: 'hat', narr: 'The hat is nearly dry. The paint pot is still next to your elbow.', say: 'What if it happens again?', opts: [
          { t: 'Let’s move the pot to the middle.', face: 'happy', say: 'Good plan. No elbow can reach it there.' },
          { t: 'I’ll look before I turn round.', face: 'happy', say: 'Me too. I knock things over all the time.' },
          { do: true, t: 'Walk past the paint like a careful crab.', face: 'happy', narr: 'Sideways. Very slowly.', say: 'Ha! Wait for me. I’m a crab too!' }] }
      }
    },
    otto: {
      about: 'A quiet, sad day', item: 'lemonade', gift: 'some lemonade',
      give: 'Eight arms, so I always make too much. This lemonade is for you.',
      ask: 'When did someone listen to you?',
      beats: {
        a: { n: 1, face: 'sad', narr: 'Otto always sings when he sells lemonade. Today he is not singing.', say: 'Oh. Hello.', opts: [
          { t: 'You’re quiet today. Are you OK?', face: 'sad', narr: 'Otto looks up.', say: 'Not really. Thank you for asking.', go: 'b' },
          { do: true, t: 'Sit down next to him.', face: 'unsure', narr: 'Otto moves over. With eight arms, it takes a while.', say: 'You can stay, if you like.', go: 'b' },
          { t: 'Cheer up! Smile!', hurt: true, face: 'sad', narr: 'Otto tries to smile. It slides off.', say: 'I can’t. My smile isn’t working today.', mend: [
            { t: 'That’s OK. You don’t have to smile.', face: 'unsure', say: 'Oh, good. It was hard work.', go: 'b' },
            { do: true, t: 'Sit with him and be quiet too.', face: 'unsure', narr: 'You look at the sea together.', say: 'This is better.', go: 'b' }] }] },
        b: { n: 2, face: 'sad', narr: 'Otto takes a big breath.', say: 'My best friend moved away today. She lives by a different sea now.', opts: [
          { t: 'That sounds really sad.', face: 'sad', say: 'It is. It’s a big, heavy sad.', go: 'c' },
          { do: true, t: 'Just listen.', face: 'unsure', narr: 'Otto sees that you are listening, so he says some more.', say: 'We used to count boats. She let me have all the big ones.', go: 'c' },
          { t: 'You can just get a new friend.', hurt: true, face: 'sad', narr: 'Otto looks down at his cups.', say: 'But I don’t want a new one. I miss HER.', mend: [
            { t: 'Sorry. You really miss her.', face: 'sad', narr: 'Otto nods a big, wobbly nod.', say: 'Yes. That’s it. I miss her.', go: 'c' },
            { t: 'Sorry. What is she like?', face: 'unsure', say: 'She’s funny. And she can whistle under water.', go: 'c' }] }] },
        c: { n: 3, face: 'sad', narr: 'Otto wipes his eyes. He needs three arms for it.', say: 'I’m still sad.', opts: [
          { t: 'Do you want a hug, or just company?', face: 'unsure', say: 'Just company, please. My hugs take ages to undo.', go: 'd' },
          { t: 'Do you want to tell me more about her?', face: 'happy', say: 'She laughs like a seagull. You’d like her.', go: 'd2' },
          { do: true, t: 'Do a very silly dance.', hurt: true, face: 'unsure', narr: 'Otto watches. He does not laugh.', say: 'It’s a good dance. But I’m still in the sad part.', mend: [
            { t: 'OK. I’ll save the dance for later.', face: 'happy', narr: 'You sit down again.', say: 'Yes, please. I do want to see the end.', go: 'd' },
            { t: 'Sorry. Do you want to talk some more?', face: 'unsure', say: 'Yes. I want to tell you how she laughs.', go: 'd2' }] }] },
        d: { n: 4, face: 'unsure', prop: 'boats', narr: 'You sit and count boats. A little one goes by. Then a big one.', say: 'You can have the big one.', opts: [
          { t: 'Thank you. You have the next one.', face: 'happy', prop: 'boats', say: 'That’s what she always said.' },
          { t: 'I like sitting here with you.', face: 'happy', prop: 'boats', say: 'I’m still sad. But it’s a smaller sad now.' },
          { do: true, t: 'Count boats and say nothing.', face: 'happy', prop: 'boats', narr: 'Four boats. Five boats. One seagull.', say: 'The seagull doesn’t count. Well… all right.' }] },
        d2: { n: 4, face: 'unsure', prop: 'letter', narr: 'Otto has thought of something, all by himself.', say: 'I could send her a letter. With a boat on it.', opts: [
          { t: 'She’d like that.', face: 'happy', prop: 'letter', say: 'I’ll use all my pens. At the same time.' },
          { t: 'What will you tell her?', face: 'happy', prop: 'letter', say: 'That I miss her. And that you came and sat with me.' },
          { do: true, t: 'Take the pen and write it for him.', hurt: true, prop: 'letter', face: 'sad', narr: 'Otto looks at the pen in your hand.', say: 'Oh. I wanted to do the words.', mend: [
            { t: 'Sorry. Here’s your pen.', face: 'happy', prop: 'letter', say: 'Thanks. You can lick the stamp. It tastes awful.' },
            { do: true, t: 'Give it back and hold the paper still.', face: 'happy', prop: 'letter', say: 'That helps. It’s windy by the sea.' }] }] }
      }
    },
    mimi: {
      about: 'No, thank you', item: 'kitten', gift: 'a kitten',
      give: 'My cat had kittens! This one likes you. Ask her before you hug her.',
      ask: 'When did you say no, and someone said “that’s fine”?',
      beats: {
        a: { n: 1, face: 'unsure', narr: 'You see Mimi! You run up with your arms out. Mimi steps back.', say: 'No, thank you. I don’t want a hug today.', opts: [
          { t: 'OK! Shall we wave?', wave: true, face: 'happy', narr: 'You wave. Mimi waves. Her ears wave too.', say: 'That was just right.', go: 'b' },
          { do: true, t: 'Stop. Put your arms down.', face: 'happy', say: 'Thanks for stopping.', go: 'b' },
          { do: true, t: 'Hug Mimi anyway.', hurt: true, face: 'sad', narr: 'Mimi goes stiff. Her ears go flat.', say: 'I said no.', mend: [
            { do: true, t: 'Let go. Say sorry.', face: 'unsure', narr: 'You step back. Mimi’s ears come up slowly.', say: 'Thank you for letting go.', go: 'b' },
            { t: 'You said no. I should have stopped. Sorry.', face: 'unsure', say: 'Thank you. Next time, stop when I say it.', go: 'b' }] }] },
        b: { n: 2, face: 'unsure', narr: 'You really wanted that hug. You feel a bit funny inside.', say: 'Are you cross with me?', opts: [
          { t: 'No. It’s fine to say no.', face: 'happy', say: 'Phew! I still like you, you know.', go: 'c' },
          { t: 'I’m a bit sad, but it’s OK.', face: 'happy', say: 'I like you. I just don’t want a squeeze today.', go: 'c' },
          { t: 'You don’t like me any more!', hurt: true, face: 'sad', narr: 'Mimi shakes her head. Her ears flap.', say: 'I do! I said no to a hug. Not to you.', mend: [
            { t: 'Oh! You can like me and say no.', face: 'happy', say: 'Yes! Both at the same time.', go: 'c' },
            { t: 'Sorry. I got a bit worried.', face: 'happy', say: 'That’s OK. I like you. Hug or no hug.', go: 'c' }] }] },
        c: { n: 3, face: 'unsure', narr: 'You ask, “Do you want to run a race?” Mimi looks at her feet.', say: 'No. I hopped all morning. My feet are done.', opts: [
          { t: 'OK. What do you want to do?', face: 'happy', say: 'I know a game with no feet in it!', go: 'd' },
          { t: 'OK. I’ll go and run, then come back.', face: 'happy', say: 'Good! I’ll sit here and cheer.', go: 'd2' },
          { t: 'Please, please, please, PLEASE?', hurt: true, face: 'sad', narr: 'Mimi puts her paws over her ears. They are big ears.', say: 'That’s a lot of pleases. It’s still no.', mend: [
            { t: 'OK. No is no. What do you like?', face: 'happy', say: 'Thank you. I like games with no feet in them.', go: 'd' },
            { t: 'Sorry. I’ll stop asking. I’ll go and run.', face: 'happy', say: 'Have a good run! I’ll cheer.', go: 'd2' }] }] },
        d: { n: 4, face: 'happy', prop: 'logs', narr: 'Mimi tells you her game.', say: 'We lie down and be logs. I’m very good at it.', opts: [
          { do: true, t: 'Lie down. Be a log.', face: 'happy', prop: 'logs', narr: 'You are a log. Mimi is a log. A bug walks over both of you.', say: 'Shh. Logs don’t giggle.' },
          { t: 'No, thank you. I’ll watch.', face: 'happy', prop: 'logs', narr: 'You can say no too.', say: 'That’s fine! You can guard the logs.' },
          { t: 'Can I be a log that rolls?', face: 'surprised', prop: 'logs', narr: 'You roll all the way down the hill.', say: 'A rolling log! Why didn’t I think of that?' }] },
        d2: { n: 4, face: 'happy', narr: 'You run all the way round the field. Then you come back, puffing.', say: 'You came back! I cheered very loudly.', opts: [
          { t: 'I heard you! Thanks.', face: 'happy', say: 'It’s my ears. They make me extra loud.' },
          { t: 'How are your feet?', face: 'happy', say: 'Much better. They might race you tomorrow.' },
          { do: true, t: 'Flop down on the grass near Mimi.', face: 'happy', narr: 'You look at the clouds. One looks like a potato.', say: 'They all look like potatoes.' }] }
      }
    }
  };
  STORIES.lulu.beats.d.opts = STORIES.lulu.beats.d2.opts;     // same talk, two different pictures
  const IDS = Object.keys(STORIES);

  // ---------- The drawing pad ----------
  const W = 480, H = 320, GAP = 3, MAX_POINTS = 6000;
  const COLOURS = [['#3b3a4a', 'dark'], ['#8a5a3c', 'brown'], ['#e2504a', 'red'], ['#f59b42', 'orange'], ['#f7d354', 'yellow'],
    ['#57ad6a', 'green'], ['#9fd6f2', 'light blue'], ['#3f78cf', 'blue'], ['#9a6bc9', 'purple'], ['#f7a6c4', 'pink']];
  const PAPERS = [['#fffdf7', 'white'], ['#fbe9a6', 'yellow'], ['#cdefe0', 'green'], ['#d9ecfa', 'blue'], ['#34365a', 'night']];
  const BRUSHES = [[4, 'thin'], [10, 'middle'], [22, 'thick']];
  const IDEAS = ['the best moment of your day', 'an animal that lives in a teapot', 'the place you would take a friend', 'a house for a very tall friend',
    'a machine that makes breakfast', 'two friends who look nothing alike', 'a boat made of something silly', 'what the moon does all day',
    'a hat for a giraffe', 'a tree with surprising fruit', 'the smallest shop in the world', 'a monster who is scared of mice'];
  const DRAW_LABEL = 'Draw a picture';
  const count = strokes => strokes.reduce((n, s) => n + s.p.length / 2, 0);
  const copyPic = d => ({ w: W, h: H, bg: d.bg, strokes: d.strokes.map(s => ({ c: s.c, s: s.s, p: s.p.slice() })) });
  const usable = d => !!(d && Array.isArray(d.strokes) && d.strokes.length);

  function line(g, s, from) {
    g.strokeStyle = s.c; g.lineWidth = s.s; g.lineCap = g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(s.p[from], s.p[from + 1]);
    if (s.p.length - from <= 2) g.lineTo(s.p[from] + 0.5, s.p[from + 1]);
    for (let i = from + 2; i < s.p.length; i += 2) g.lineTo(s.p[i], s.p[i + 1]);
    g.stroke();
  }
  function paint(g, d) {
    g.fillStyle = d.bg; g.fillRect(0, 0, W, H);
    d.strokes.forEach(s => line(g, s, 0));
  }
  function padCanvas(d, cls) {
    const c = document.createElement('canvas');
    c.width = W * 2; c.height = H * 2; c.className = cls;
    const g = c.getContext('2d');
    g.scale(2, 2);
    paint(g, d);
    return { c, g };
  }

  // ---------- Screens ----------
  let body = null, ctx = null;
  let pad = null;                                              // the picture being made; kept in data.draft until it is hung up
  let saveTimer = 0;

  const MODES = ['friends-street-on', 'friends-story-on', 'friends-pad-on'];
  function begin(mode, toTop) {
    body.classList.remove(...MODES);
    if (mode) body.classList.add(mode);
    body.replaceChildren(ctx.el('p', 'bank', '🪙 ' + ctx.credits() + ' credits'));
    const panel = body.closest('.panel');
    if (toTop && panel) panel.scrollTop = 0;
  }
  const art = (cls, markup) => { const d = ctx.el('div', cls); d.innerHTML = markup; return d; };   // only our own drawings
  const ghost = (text, fn) => { const b = ctx.choiceBtn(text, fn); b.classList.add('ghost'); return b; };
  const toStreet = () => ghost('⬅ Back to the street', () => { flush(); pad = null; street(); });

  function street() {
    ctx.at('');
    begin('friends-street-on', true);
    const done = ctx.data.done;
    body.append(ctx.el('p', 'friends-lead', 'Who will you visit today?'));
    const row = ctx.el('div', 'friends-street');
    IDS.forEach(id => {
      const b = ctx.el('button', 'friends-house'), ok = done.includes(id);
      b.type = 'button';
      b.append(art('friends-housePic', houseSVG(id, ok)), ctx.el('span', 'friends-name', NAME[id] + (ok ? ' ⭐' : '')), ctx.el('span', 'friends-about', STORIES[id].about));
      b.onclick = () => startStory(id);
      row.append(b);
    });
    const card = ctx.el('button', 'friends-drawCard');
    card.type = 'button';
    const mine = ctx.drawing.get(), pic = ctx.el('span', 'friends-drawPic');
    if (usable(mine)) pic.append(padCanvas(mine, 'friends-mini').c);
    else pic.innerHTML = svg(120, 84, box(3, 3, 114, 78, '#FFFDF7', 6) + `<circle cx="94" cy="24" r="10" fill="#F7D354"/><path d="M6 66 Q40 44 70 62 T114 58 V78 H6Z" fill="#9FD3A4"/>` + sh('M30 60 V42 L46 28 L62 42 V60Z', '#F7A6C4') + ln('M78 66 L104 38', 9) + ln('M78 66 L104 38', 5, '#F59B42'));
    const words = ctx.el('span', 'friends-drawText');
    words.append(ctx.el('b', '', 'Draw a picture for a friend' + (done.includes('draw') ? ' ⭐' : '')),
      ctx.el('span', '', ctx.data.draft ? 'Your picture is waiting for you' : usable(mine) ? 'Look at yours, or make a new one' : 'It can hang on your wall'));
    card.append(pic, words);
    card.onclick = openDraw;
    body.append(row, card);
  }

  // A story. view: { id, beat, opts (mixed up), after (the option just picked) }
  function startStory(id) {
    ctx.at(id, NAME[id]);
    showBeat(id, 'a', true);
  }
  function showBeat(id, key, toTop) {
    const B = STORIES[id].beats[key];
    storyScreen(id, B.n, B, ctx.shuffled(B.opts).map(o => optionBtn(id, B, o)), toTop);
  }
  function optionBtn(id, B, o) {
    const b = ctx.choiceBtn('', () => react(id, B, o));
    b.classList.add('friends-opt');
    const icon = ctx.el('span', 'friends-optIcon');
    icon.innerHTML = o.do ? svg(32, 32, sh('M9 29 V17 L5 12 q0 -4 4 -2 l3 4 V5 q2 -4 4 0 V4 q3 -3 4 1 v2 q3 -2 4 1 v3 q3 -1 3 2 v9 q0 7 -6 7z', '#F9C8A8', 2.2))
      : svg(32, 32, sh('M4 5 h24 q2 0 2 2 v13 q0 2 -2 2 h-13 l-7 7 v-7 h-4 q-2 0 -2 -2 v-13 q0 -2 2 -2z', '#FFFDF7', 2.2) + ln('M9 11 h14 M9 16 h9', 2.2));
    b.append(icon, ctx.el('span', '', o.do ? o.t : '“' + o.t + '”'));
    b.setAttribute('aria-label', (o.do ? 'Do: ' : 'Say: ') + o.t);
    return b;
  }
  function react(id, B, o) {
    if (o.hurt) ctx.blip(233, 0.22, 'triangle'); else if (o.face === 'sad') ctx.blip(349, 0.16); else ctx.blip(o.face === 'surprised' ? 740 : 620, 0.12);
    const view = { wave: o.wave, face: o.face, narr: o.narr, say: o.say, prop: o.prop || (B.prop === 'pond' || B.prop === 'hat' || B.prop === 'puddle' ? B.prop : undefined) };
    if (o.hurt) { storyScreen(id, B.n, view, [ctx.el('p', 'friends-mend', 'Let’s try that again. What now?'), ...ctx.shuffled(o.mend).map(m => optionBtn(id, B, m))]); return; }
    const b = ctx.choiceBtn('Next ➜', () => o.go ? showBeat(id, o.go) : question(id));
    b.classList.add('friends-next');
    storyScreen(id, B.n, view, [b]);
  }
  function storyScreen(id, n, view, controls, toTop) {
    begin('friends-story-on', toTop);
    const dots = ctx.el('div', 'friends-dots');
    dots.setAttribute('role', 'img');
    dots.setAttribute('aria-label', `Part ${n} of 4`);
    for (let i = 1; i <= 4; i++) dots.append(ctx.el('span', i <= n ? 'on' : ''));
    const left = ctx.el('div', 'friends-stage');
    left.setAttribute('aria-live', 'polite');
    left.append(art('friends-scene friends-' + view.face, scene(id, view.face, view.prop, view.wave)));
    left.append(ctx.el('p', 'friends-narr', view.narr || ''));
    const say = ctx.el('div', 'friends-say');
    say.append(ctx.el('b', '', NAME[id]), ctx.el('span', '', view.say));
    left.append(say);
    const right = ctx.el('div', 'friends-choices');
    right.append(...controls);
    const two = ctx.el('div', 'friends-two');
    two.append(left, right);
    body.append(dots, two, footer([view.narr, NAME[id] + ': ' + view.say].filter(Boolean).join(' ')));
  }
  function footer(flagText) {
    const f = ctx.el('div', 'friends-foot');
    f.append(toStreet());
    if (flagText) { const b = ctx.flagBtn(flagText); b.classList.add('ghost'); f.append(b); }
    return f;
  }
  function wordsBox(value, hint, onText) {
    const t = ctx.el('textarea', 'answerBox');
    t.rows = 2; t.maxLength = 300; t.placeholder = hint; t.value = value || '';
    t.setAttribute('aria-label', hint);
    t.oninput = () => onText(t.value.slice(0, 300));
    return t;
  }
  function question(id) {
    const S = STORIES[id];
    begin('friends-story-on', true);
    const left = ctx.el('div', 'friends-stage');
    left.append(art('friends-scene', scene(id, 'happy', undefined, true)));
    const right = ctx.el('div', 'friends-choices');
    const data = ctx.data;
    right.append(ctx.el('p', 'question', S.ask), ctx.el('p', 'friends-small', 'Tell a grown-up out loud, or type it here. You can skip it.'));
    right.append(wordsBox(data.words && data.words[id], 'You can type here', v => {
      data.words = data.words || {};
      if (v) data.words[id] = v; else delete data.words[id];
      later();
    }));
    const b = ctx.choiceBtn('Next ➜', () => { stopTimer(); present(id); });
    b.classList.add('friends-next');
    right.append(b);
    const two = ctx.el('div', 'friends-two');
    two.append(left, right);
    body.append(two, footer());
  }
  function present(id) {
    const S = STORIES[id], first = ctx.finish(id, PAY, S.item);
    begin('friends-story-on', true);
    const left = ctx.el('div', 'friends-stage');
    left.append(art('friends-scene', scene(id, 'happy', undefined, true)));
    const say = ctx.el('div', 'friends-say');
    say.append(ctx.el('b', '', NAME[id]), ctx.el('span', '', first ? S.give : 'You came back! I like it when you visit.'));
    left.append(say);
    const right = ctx.el('div', 'friends-choices');
    right.append(giftBox(ctx.thumb(S.item), S.gift),
      ctx.el('p', 'question', first ? `${NAME[id]} gave you ${S.gift}!` : `You still have ${S.gift} from ${NAME[id]}.`),
      ctx.el('p', 'friends-small', first ? `And 🪙 ${PAY}. It is in your bag. You can put it in any room.` : 'Look in your bag to put it in a room.'));
    const typed = ctx.data.words && ctx.data.words[id];
    if (typed) { const q = ctx.el('p', 'friends-typed', typed); right.append(ctx.el('p', 'friends-small', 'You said:'), q); }
    const b = ctx.choiceBtn('Back to the street ➜', street);
    b.classList.add('friends-next');
    right.append(b, ghost('🔁 Visit ' + NAME[id] + ' again', () => startStory(id)));
    const two = ctx.el('div', 'friends-two');
    two.append(left, right);
    body.append(two);
  }
  function giftBox(url, alt) {
    const g = ctx.el('div', 'friends-gift');
    if (url) { const i = document.createElement('img'); i.src = url; i.alt = alt; g.append(i); }
    else g.innerHTML = svg(100, 100, box(18, 42, 64, 46, '#CDEFE0', 5) + box(12, 30, 76, 18, '#F9C8A8', 5) + ln('M50 30 V88', 9, '#F08A7E') + sh('M50 30 Q24 30 30 14 Q44 8 50 30 Q56 8 70 14 Q76 30 50 30Z', '#F08A7E'));
    return g;
  }

  // ---------- Draw a picture ----------
  function openDraw() {
    ctx.at('draw', DRAW_LABEL);
    if (usable(ctx.data.draft)) { startPad(ctx.data.draft, !!ctx.data.draft.fresh, ctx.data.draft.words); return; }
    if (usable(ctx.drawing.get())) savedPicture(false); else startPad(null, true, '');
  }
  function framed(d) { const f = ctx.el('div', 'friends-frame'); f.append(padCanvas(d, 'friends-framed').c); return f; }
  function savedPicture(asking) {
    begin('friends-story-on', !asking);
    const mine = ctx.drawing.get();
    const left = ctx.el('div', 'friends-stage'), right = ctx.el('div', 'friends-choices');
    left.append(framed(mine));
    if (ctx.data.drawingWords) left.append(ctx.el('p', 'friends-typed', ctx.data.drawingWords));
    if (asking) {
      right.append(ctx.el('p', 'question', 'Make a new one?'), ctx.el('p', 'friends-small', 'When you hang up a new picture, this one goes away for good.'),
        ctx.choiceBtn('Keep this one', () => savedPicture(false)), ghost('Yes, make a new one', () => startPad(null, true, '')));
    } else {
      right.append(ctx.el('p', 'question', 'Here is your picture.'),
        ctx.choiceBtn('🖍 Draw some more on it', () => startPad(mine, false, ctx.data.drawingWords)), ghost('📄 Make a new picture', () => savedPicture(true)));
    }
    const two = ctx.el('div', 'friends-two');
    two.append(left, right);
    body.append(two, footer());
  }
  function startPad(d, fresh, words) {
    pad = { pic: d ? copyPic(d) : { w: W, h: H, bg: PAPERS[0][0], strokes: [] }, fresh, words: words || '', colour: COLOURS[7][0], size: BRUSHES[1][0], undo: [], ideas: ctx.shuffled(IDEAS), idea: 0 };
    padScreen(true);
  }
  // The draft is saved a moment after each line, so a half-made picture is never lost
  function keepDraft() {
    if (!pad) return;
    if (pad.pic.strokes.length) ctx.data.draft = { ...pad.pic, fresh: pad.fresh, words: pad.words };
    else delete ctx.data.draft;
  }
  function later() {
    if (saveTimer) return;                                  // not put off by the next line
    saveTimer = setTimeout(() => { saveTimer = 0; keepDraft(); ctx.save(); }, 900);
  }
  function stopTimer() { clearTimeout(saveTimer); saveTimer = 0; }
  function flush() { if (!saveTimer) return; stopTimer(); keepDraft(); ctx.save(); }

  function padScreen(toTop) {
    begin('friends-pad-on', toTop);
    const P = pad, { c: canvas, g } = padCanvas(P.pic, 'friends-pad');
    canvas.setAttribute('aria-label', 'Your paper. Draw with a finger or a pencil.');
    const repaint = () => paint(g, P.pic);
    const idea = ctx.el('div', 'friends-idea');
    const ideaText = ctx.el('span', '');
    ideaText.setAttribute('aria-live', 'polite');
    const showIdea = () => { ideaText.textContent = '💡 Maybe ' + P.ideas[P.idea % P.ideas.length] + '?'; };
    const more = ctx.el('button', 'friends-tool', 'Another idea');
    more.type = 'button';
    more.onclick = () => { P.idea++; showIdea(); };
    showIdea();
    idea.append(ideaText, more);

    const tools = ctx.el('div', 'friends-tools');
    const undoBtn = ctx.el('button', 'friends-tool', '↩️ Undo'), againBtn = ctx.el('button', 'friends-tool', '🧽 Start again');
    const doneBtn = ctx.choiceBtn('I’m finished ➜', () => { stop(); stopTimer(); keepDraft(); ctx.save(); hangScreen(); });
    doneBtn.classList.add('friends-next');
    undoBtn.type = againBtn.type = 'button';
    let pts = count(P.pic.strokes);
    const full = () => pts >= MAX_POINTS;
    const refresh = () => {
      const empty = !P.pic.strokes.length;
      undoBtn.disabled = empty && !P.undo.length;
      againBtn.disabled = doneBtn.disabled = empty;
      if (full()) ideaText.textContent = 'This paper is full! You drew a lot. Hang it up, or undo a bit.'; else showIdea();
    };

    // Swatches: one group of buttons, the picked one is marked
    function group(list, cls, label, isOn, pick, fill) {
      const r = ctx.el('div', cls);
      r.setAttribute('role', 'group');
      r.setAttribute('aria-label', label);
      const buttons = list.map(([v, name]) => {
        const b = ctx.el('button', 'friends-swatch');
        b.type = 'button';
        b.setAttribute('aria-label', name + ' ' + label);
        fill(b, v);
        b.onclick = () => { pick(v); mark(); };
        r.append(b);
        return [b, v];
      });
      const mark = () => buttons.forEach(([b, v]) => b.setAttribute('aria-pressed', String(isOn(v))));
      mark();
      r.mark = mark;
      return r;
    }
    const tint = (b, v) => { b.style.background = v; };
    const colours = group(COLOURS, 'friends-colours', 'colour', v => v === P.colour, v => { P.colour = v; }, tint);
    const brushes = group(BRUSHES, 'friends-brushes', 'brush', v => v === P.size, v => { P.size = v; },
      (b, v) => { b.innerHTML = svg(48, 32, ln('M10 20 Q20 8 26 17 T39 13', Math.max(3, v * 0.62))); });
    const papers = group(PAPERS, 'friends-papers', 'paper', v => v === P.pic.bg, v => {
      if (v === P.pic.bg) return;
      stop();
      P.undo.push({ bg: P.pic.bg });
      P.pic.bg = v;
      repaint(); refresh(); later();
    }, tint);

    undoBtn.onclick = () => {
      stop();
      const u = P.undo.pop();
      if (u && u.bg) P.pic.bg = u.bg;
      else if (u && u.strokes) P.pic.strokes = u.strokes;
      else P.pic.strokes.pop();
      pts = count(P.pic.strokes);
      repaint(); papers.mark(); refresh(); later();
    };
    againBtn.onclick = () => {
      stop();
      P.undo.push({ strokes: P.pic.strokes });
      P.pic.strokes = [];
      pts = 0;
      repaint(); refresh(); later();
      ideaText.textContent = 'All clear. Undo brings it back.';
    };

    // Drawing: one pointer at a time; a pencil wins over a resting palm
    let cur = null, pid = null, kind = '', lastPen = -1e9;
    const at = e => {
      const r = canvas.getBoundingClientRect();
      const fit = (v, hi) => Math.min(hi, Math.max(0, Math.round(v)));
      return [fit((e.clientX - r.left) / r.width * W, W), fit((e.clientY - r.top) / r.height * H, H)];
    };
    function add(e, last) {
      const [x, y] = at(e), p = cur.p, n = p.length;
      if (Math.hypot(x - p[n - 2], y - p[n - 1]) < (last ? 1 : GAP)) return;
      p.push(x, y); pts++;
      line(g, cur, n - 2);
    }
    function stop(drop) {
      if (!cur) return;
      const s = cur;
      cur = null; pid = null;
      if (drop) { pts -= s.p.length / 2; repaint(); return; }
      if (s.p.length === 2) { s.p.push(s.p[0] < W ? s.p[0] + 1 : s.p[0] - 1, s.p[1]); pts++; }   // a tap makes a dot
      P.pic.strokes.push(s);
      P.undo.push({ line: 1 });
      refresh(); later();
    }
    canvas.onpointerdown = e => {
      e.preventDefault();
      if (e.button > 0) return;
      if (e.pointerType === 'pen') { lastPen = e.timeStamp; if (cur && kind !== 'pen') stop(true); }
      else if (e.pointerType === 'touch' && e.timeStamp - lastPen < 600) return;
      if (cur) return;
      if (full()) { refresh(); return; }
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* fine without it */ }
      pid = e.pointerId; kind = e.pointerType;
      cur = { c: P.colour, s: P.size, p: at(e) };
      pts++;
      line(g, cur, 0);
    };
    canvas.onpointermove = e => {
      if (!cur || e.pointerId !== pid) return;
      if (kind === 'pen') lastPen = e.timeStamp;
      const all = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
      (all.length ? all : [e]).forEach(ev => { if (!full()) add(ev); });
      if (full()) stop();
    };
    canvas.onpointerup = e => { if (!cur || e.pointerId !== pid) return; if (kind === 'pen') lastPen = e.timeStamp; if (!full()) add(e, true); stop(); };
    canvas.onpointercancel = e => { if (e.pointerId === pid) stop(); };
    canvas.addEventListener('touchstart', e => e.preventDefault(), { passive: false });       // no double-tap zoom on the paper
    canvas.oncontextmenu = e => e.preventDefault();

    const acts = ctx.el('div', 'friends-acts');
    acts.append(undoBtn, againBtn);
    const paperRow = ctx.el('div', 'friends-paperRow');
    paperRow.append(ctx.el('span', 'friends-small', 'Paper'), papers);
    tools.append(colours, brushes, acts, paperRow, doneBtn);
    const sheet = ctx.el('div', 'friends-sheet');
    sheet.append(idea, canvas);
    const two = ctx.el('div', 'friends-padGrid');
    two.append(sheet, tools);
    body.append(two, footer());
    refresh();
  }
  function hangScreen() {
    begin('friends-story-on', true);
    const P = pad;
    const left = ctx.el('div', 'friends-stage'), right = ctx.el('div', 'friends-choices');
    left.append(framed(P.pic));
    right.append(ctx.el('p', 'question', 'Tell me one thing about your picture.'), ctx.el('p', 'friends-small', 'Say it out loud, or type it. You can skip it.'),
      wordsBox(P.words, 'You can type here', v => { P.words = v; later(); }));
    const b = ctx.choiceBtn('🖼 Hang it on my wall', hang);
    b.classList.add('friends-next');
    right.append(b, ghost('🖍 Draw some more', () => padScreen(true)));
    const two = ctx.el('div', 'friends-two');
    two.append(left, right);
    body.append(two, footer());
  }
  function hang() {
    stopTimer();
    const P = pad;
    pad = null;
    if (P.words) ctx.data.drawingWords = P.words; else delete ctx.data.drawingWords;
    delete ctx.data.draft;
    ctx.drawing.set(copyPic(P.pic));
    const first = ctx.finish('draw', PAY, 'mydrawing');
    if (!first) ctx.blip(660, 0.14);
    begin('friends-story-on', true);
    const left = ctx.el('div', 'friends-stage'), right = ctx.el('div', 'friends-choices');
    left.append(framed(ctx.drawing.get()));
    if (P.words) left.append(ctx.el('p', 'friends-typed', P.words));
    right.append(ctx.el('p', 'question', 'Your picture is ready for the wall!'),
      ctx.el('p', 'friends-small', (first ? `You earned 🪙 ${PAY}. ` : '') + 'Go to Home decor. Pick your drawing, then tap a wall.'));
    const b = ctx.choiceBtn('Back to the street ➜', street);
    b.classList.add('friends-next');
    right.append(b);
    const two = ctx.el('div', 'friends-two');
    two.append(left, right);
    body.append(two);
  }

  window.addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });

  Sections.friends = {
    open(b, c) { stopTimer(); body = b; ctx = c; pad = null; street(); },
    leave() {
      if (ctx) flush();
      if (body) body.classList.remove(...MODES);
      body = ctx = pad = null;
    }
  };
  Sections.friends._stories = STORIES;                         // for the checks in tests
})();
