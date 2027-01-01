// Exploring the world: a picture map with six places to visit, a notebook to compare animals, and a story walk.
// Everything is drawn here as SVG strings; words a child types only ever go in through textContent / value.
window.Sections = window.Sections || {};
(function () {
  'use strict';
  const TICKET = 3, PAY = 5, KEEP_STORIES = 5, MAX = 300;
  const INK = '#3b3a4a';

  // ---- Drawing helpers: each returns an SVG string ----
  const P = (d, fill = 'none', sw = 4, more = '') => `<path d="${d}" fill="${fill}"${sw ? ` stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"` : ''} ${more}/>`;
  const L = (d, color, sw, more = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
  const E = (x, y, rx, ry, fill, sw = 4, more = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"${sw ? ` stroke="${INK}" stroke-width="${sw}"` : ''} ${more}/>`;
  const C = (x, y, r, fill, sw = 4, more = '') => E(x, y, r, r, fill, sw, more);
  // Placed (and maybe moving) group: the outer one places, the inner one moves
  const G = (x, y, s, inner, move = '', delay = 0) => `<g transform="translate(${x} ${y}) scale(${Array.isArray(s) ? s.join(' ') : s})">${move ? `<g class="explore-${move}"${delay ? ` style="animation-delay:${-delay}s"` : ''}>${inner}</g>` : inner}</g>`;
  const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const rnd = (i, k = 1) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };   // the same "random" every time
  let uid = 0;
  const grad = (id, ...stops) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`).join('')}</linearGradient>`;
  const eye = (x, y, r = 6) => C(x, y, r, INK, 0) + C(x + r * 0.3, y - r * 0.35, r * 0.35, '#fff', 0);
  const svg = (w, h, inner, label) => `<svg viewBox="0 0 ${w} ${h}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${inner}</svg>`;

  // ---- The animals, each drawn round its own middle ----
  const A = {
    frog: () => P('M-38 24C-98 2-116 56-84 74L-112 84L-34 84Z', '#7DB86B') + P('M38 24C98 2 116 56 84 74L112 84L34 84Z', '#7DB86B')
      + P('M0-52C62-52 78 18 60 62C44 88-44 88-60 62C-78 18-62-52 0-52Z', '#94CE7C')
      + E(0, 42, 40, 36, '#E9F4C4', 0)
      + C(-33, -58, 21, '#94CE7C') + C(33, -58, 21, '#94CE7C') + C(-33, -59, 12, '#FFE48A', 3) + C(33, -59, 12, '#FFE48A', 3)
      + E(-33, -59, 8, 5, INK, 0) + E(33, -59, 8, 5, INK, 0)
      + P('M-38-14Q0 16 38-14', 'none', 4) + C(-7, -27, 2, INK, 0) + C(7, -27, 2, INK, 0)
      + E(-47, 8, 8, 6, '#6FA95F', 0) + E(46, 0, 7, 9, '#6FA95F', 0) + E(-20, -38, 7, 4, '#6FA95F', 0) + E(-88, 48, 9, 6, '#5F9A52', 0) + E(88, 48, 9, 6, '#5F9A52', 0)
      + P('M-34 40C-46 62-44 72-60 86L-20 86C-16 70-18 52-16 46', '#94CE7C') + P('M34 40C46 62 44 72 60 86L20 86C16 70 18 52 16 46', '#94CE7C'),
    tadpole: legs => P('M20 0C50-22 66 20 104-6C76 32 52 30 20 14Z', '#7B8F6A') + (legs ? L('M18 14L34 34L46 32', INK, 9) + L('M18 14L34 34L46 32', '#7B8F6A', 4) + L('M-8 16L-16 32L-4 34', INK, 9) + L('M-8 16L-16 32L-4 34', '#7B8F6A', 4) : '')
      + E(0, 2, 32, 22, '#8FA57B') + eye(-15, -5, 5) + P('M-26 8Q-20 13-13 10', 'none', 3),
    spawn: () => many(19, i => { const a = i * 2.4, r = 13 * Math.sqrt(i); return C(Math.cos(a) * r * 1.35, Math.sin(a) * r * 0.85, 17, '#EAF7F4', 2.5, 'fill-opacity=".82"') + C(Math.cos(a) * r * 1.35, Math.sin(a) * r * 0.85, 5.5, INK, 0); }),
    macaw: () => P('M-16 62C-34 120-44 168-40 214C-24 206-12 150-2 90Z', '#4E8FCB') + P('M-4 66C-14 120-22 180-14 232C4 200 12 130 16 70Z', '#DF5A4E')
      + P('M18-94C70-90 64-28 54 16C46 62 14 92-10 84C-44 66-46-8-28-50C-16-82-2-96 18-94Z', '#E8665A')
      + P('M-26-34C-60 4-58 74-36 122C-6 102 24 44 14-8C6-32-14-42-26-34Z', '#DF5A4E')
      + P('M-47 14C-56 54-50 92-36 122C-10 104 12 64 15 20C-6 34-28 32-47 14Z', '#FBD65C') + P('M-51 50C-52 78-46 102-36 122C-14 106 2 78 9 52C-10 64-34 64-51 50Z', '#4E8FCB')
      + L('M-38 74L-32 104M-22 78L-22 102M-6 74L-14 94', '#2F6A9E', 3)
      + P('M30-82C50-84 62-66 56-50C42-42 24-50 22-64C22-74 24-80 30-82Z', '#FFF6EE', 3) + eye(40, -67, 6) + L('M30-56L40-54M30-61L36-60', '#DF5A4E', 2)
      + P('M56-50C66-48 72-38 66-28C58-26 50-36 50-46Z', '#4a4657', 3) + P('M54-80C86-84 96-54 82-28C78-44 66-50 52-52Z', '#FBE9CB'),
    macawChick: () => E(0, 20, 34, 36, '#F3B4A4') + C(4, -24, 28, '#F7C8BA') + many(6, i => L(`M${-20 + i * 9} ${30 + (i % 2) * 8}l3 8`, '#E8665A', 4)) + P('M24-34C48-36 52-14 40-4C38-14 30-18 22-18Z', '#FBE9CB', 3) + eye(12, -28, 5) + L('M-4-52L-8-62M6-53L8-64', '#E8665A', 4),
    giraffe: () => L('M-68 0C-90 20-88 40-82 62', INK, 7) + E(-81, 68, 6, 11, '#8A5A3C', 3)
      + P('M-34 20L-36 156H-20L-12 30Z', '#E9BE72') + P('M36 20L40 156H56L58 20Z', '#E9BE72')
      + P('M-72-4C-72-46-20-46 20-58C40-90 56-150 66-204L104-200C96-130 88-60 78-14C74 34 34 42 0 40C-46 42-72 30-72-4Z', '#F6D08A')
      + P('M-62 20L-64 156H-46L-34 32Z', '#F6D08A') + P('M58 10L60 156H78L78-6Z', '#F6D08A')
      + many(4, i => E([-54, -28, 48, 69][i], 152, 11, 6, '#8A5A3C', 3))
      + ['M-58-16L-36-30L-22-12L-38 4L-58 2Z', 'M-12-34L12-42L20-20L0-10L-14-16Z', 'M-28 12L-6 4L6 20L-10 32L-30 28Z', 'M18 0L36-14L50 4L38 24L20 20Z', 'M34-52L54-64L64-42L48-26Z', 'M54-98L70-106L80-84L66-72L52-78Z', 'M64-140L82-142L84-120L72-112L62-120Z', 'M72-178L90-176L88-156L74-154Z', 'M-60 50L-46 50L-48 74L-60 70Z', 'M62 40L76 36L76 62L64 64Z'].map(d => P(d, '#C98749', 0)).join('')
      + L('M62-204C50-140 38-92 20-60', '#8A5A3C', 7)
      + L('M80-228L76-252M96-230L98-254', INK, 7) + C(76, -254, 6, '#8A5A3C', 3) + C(98, -256, 6, '#8A5A3C', 3)
      + P('M62-220C46-240 36-236 34-228C42-216 54-212 64-212Z', '#F6D08A', 3)
      + P('M62-210C60-238 92-242 112-230L152-208C166-198 158-180 140-182L100-188C78-190 64-196 62-210Z', '#F6D08A') + P('M132-219L152-208C166-198 158-180 140-182L124-184C118-196 122-210 132-219Z', '#FBE6BC', 3)
      + eye(98, -214, 6) + C(146, -200, 2.5, INK, 0) + P('M132-189L150-190', 'none', 3),
    whale: () => P('M-196 8C-226-14-254-54-264-46C-260-14-244 2-234 12C-250 30-262 58-250 66C-222 56-202 32-188 24Z', '#5F87A8')
      + P('M-198 8C-130-28-90-60-44-66L-30-82C-18-80-14-72-10-66C60-74 130-54 168-22C190-4 196 14 186 26C150 74 20 86-70 50C-130 30-170 28-198 20Z', '#7FA9C6')
      + P('M186 26C150 74 20 86-70 50C-20 50 20 34 70 20C110 12 150 20 186 26Z', '#EAF3F5')
      + L('M172 38C110 30 60 44 6 62M152 52C110 44 70 54 34 68M-20 56C0 54 20 46 36 40', '#A9BFCB', 3)
      + P('M190 18C150 24 128 12 106 14', 'none', 4) + eye(104, 2, 6)
      + many(6, i => C(128 + i * 9, -30 + i * 7, 3.5, '#5F87A8', 0)) + C(150, 6, 3, '#5F87A8', 0) + C(164, 10, 3, '#5F87A8', 0)
      + P('M54 30C50 66 20 112-24 124C-34 110-4 70 12 30Z', '#5F87A8') + L('M44 54C34 78 10 104-16 114', '#EAF3F5', 4),
    penguin: () => P('M-26 104L-50 120H-8Z', '#4a4657', 3) + P('M26 104L50 120H8Z', '#4a4657', 3)
      + P('M-48-34C-82 4-84 54-70 78C-60 60-52 30-46 14Z', '#3F4A60') + P('M48-34C82 4 84 54 70 78C60 60 52 30 46 14Z', '#3F4A60')
      + P('M0-116C40-116 50-82 50-50C70-10 74 80 44 110H-44C-74 80-70-10-50-50C-50-82-40-116 0-116Z', '#4C5870')
      + P('M0-52C38-50 54 10 42 92Q0 112-42 92C-54 10-38-50 0-52Z', '#FFFDF6', 3) + P('M0-52C28-50 42-22 46 6C20-14-20-14-46 6C-42-22-28-50 0-52Z', '#FCE49A', 0)
      + P('M-46-70C-30-76-22-60-28-46C-36-38-46-44-50-52Z', '#F8C04E', 0) + P('M46-70C30-76 22-60 28-46C36-38 46-44 50-52Z', '#F8C04E', 0)
      + C(-17, -84, 6, '#fff', 0) + C(17, -84, 6, '#fff', 0) + C(-16, -84, 3.5, INK, 0) + C(16, -84, 3.5, INK, 0)
      + P('M-9-76Q0-82 9-76Q5-58 0-54Q-5-58-9-76Z', '#4a4657', 3) + L('M-3-62L0-57L3-62', '#F2A27E', 4),
    penguinChick: () => P('M-14 48L-28 56H-4ZM14 48L28 56H4Z', '#4a4657', 3) + P('M-32 0C-48 14-46 32-40 38M32 0C48 14 46 32 40 38', '#C9CFD8', 4) + P('M0-50C34-50 30-18 32-4C42 18 36 50 20 52H-20C-36 50-42 18-32-4C-30-18-34-50 0-50Z', '#D9DEE5')
      + P('M0-54C28-54 30-32 24-22C16-10-16-10-24-22C-30-32-28-54 0-54Z', '#4a4657', 3) + E(-11, -28, 11, 12, '#fff', 0) + E(11, -28, 11, 12, '#fff', 0) + C(-10, -28, 4, INK, 0) + C(10, -28, 4, INK, 0) + P('M-4-22H4L0-13Z', '#4a4657', 2),
    fennec: () => P('M34 62C90 76 112 44 104 10C96-8 78 2 78 18C76 36 54 36 34 40Z', '#F1D1A0') + P('M104 10C96-8 78 2 78 18C86 24 98 22 104 10Z', '#6B5547', 3)
      + P('M0-10C40-6 52 50 44 84H-44C-52 50-40-6 0-10Z', '#F5DBB0') + P('M0 0C20 4 24 40 16 70H-16C-24 40-20 4 0 0Z', '#FFF7E8', 0)
      + P('M-26 40L-28 88H-6L-4 48M26 40L28 88H6L4 48', '#FBE8C8')
      + P('M-12-58C-30-118-60-140-82-136C-90-100-72-56-36-32Z', '#F5DBB0') + P('M-22-62C-36-100-58-120-72-122C-74-96-60-62-38-44Z', '#F4B8A0', 0)
      + P('M12-58C30-118 60-140 82-136C90-100 72-56 36-32Z', '#F5DBB0') + P('M22-62C36-100 58-120 72-122C74-96 60-62 38-44Z', '#F4B8A0', 0)
      + P('M0-68C36-68 48-40 42-20C30-4 14 10 0 12C-14 10-30-4-42-20C-48-40-36-68 0-68Z', '#F5DBB0') + P('M-40-18C-24-22-14-14 0-16C14-14 24-22 40-18C28-2 14 10 0 12C-14 10-28-2-40-18Z', '#FFF7E8', 0)
      + eye(-19, -30, 7) + eye(19, -30, 7) + P('M-7-4Q0-9 7-4Q4 4 0 5Q-4 4-7-4Z', INK, 0) + L('M-30-4L-54-8M-30 0L-52 4M30-4L54-8M30 0L52 4', '#8b7c6b', 2),
    fish: (a = '#F8A65B', b = '#FFE48A') => P('M-26 0C-10-22 20-20 34 0C20 20-10 22-26 0Z', a) + P('M-24 0L-44-15V15Z', b) + P('M2-16Q8 0 2 16', 'none', 4) + eye(19, -4, 4)
  };

  // ---- The six scenes. 1000 x 640. Each thing to find sits at [x, y] ----
  const reed = (x, y, h, d) => G(x, y, 1, L(`M0 0Q${h * 0.06} ${-h / 2} 0 ${-h}`, '#6FA062', 7) + L(`M-8 0Q-26 ${-h * 0.4} -34 ${-h * 0.7}`, '#8FBF78', 8) + L(`M8 0Q22 ${-h * 0.4} 38 ${-h * 0.62}`, '#7FB26C', 8) + `<rect x="-9" y="${-h - 6}" width="18" height="52" rx="9" fill="#A06F4C" stroke="${INK}" stroke-width="3"/>`, 'sway', d);
  const pad = (x, y, s, c = '#8CC97E') => G(x, y, s, E(0, 5, 72, 23, '#4f9091', 0, 'opacity=".4"') + P('M0 0L62-13C80 8 42 24 0 24C-42 24-72 14-72 0C-72-16-40-25 0-25C18-25 38-22 50-17Z', c, 3.5) + L('M0 0L-50-6M0 0L-36 14M0 0L8 18M0 0L-12-19M0 0L26-16', '#6FAE68', 3));
  const cloud = (x, y, s, d) => G(x, y, s, P('M-60 20C-88 20-84-12-56-12C-50-42-6-44 4-20C26-38 62-20 52 2C80 2 76 20 56 20Z', '#fff', 0, 'opacity=".85"'), 'drift', d);
  const stars = (n, w, h, k) => many(n, i => `<circle cx="${(rnd(i, k) * w).toFixed(0)}" cy="${(rnd(i, k + 1) * h).toFixed(0)}" r="${(1.2 + rnd(i, k + 2) * 2.4).toFixed(1)}" fill="#FFF9DF"${i % 4 === 0 ? ` class="explore-twinkle" style="animation-delay:${-(i % 9) * 0.5}s"` : ''}/>`);
  const zebra = () => L('M-54-4Q-70 14-66 36', INK, 6)
    + P('M-40 14L-42 70H-28L-22 20ZM28 14L32 70H46L44 12Z', '#F0EAE2') + P('M-54 0C-54-34-10-30 24-32L50-78C66-88 78-82 84-70L108-50C112-38 100-32 90-38L74-46C62-20 60 20 30 24C-10 28-54 30-54 0Z', '#FFFDF8')
    + L('M-38-22L-44 14M-22-27L-26 20M-6-29L-8 22M10-31L10 21M26-34L32 20M34-46L52-18M42-60L64-36M52-72L70-56M-38 34L-30 34M-38 50L-30 50M32 36L44 36M33 52L44 52', INK, 6) + L('M48-82L26-36', INK, 9) + P('M58-82L56-98L70-86Z', '#FFFDF8', 3) + eye(78, -66, 4.5) + P('M96-60L108-50C112-38 100-32 90-38Z', '#5b5563', 3);
  const elephant = () => P('M-64 20L-62 84H-34L-30 30ZM20 30L24 84H50L52 20Z', '#A7ABBB') + P('M-82-8C-84-62-30-70 10-64C50-72 84-50 86-10C88 24 100 46 94 72C84 82 74 74 76 62C76 44 66 30 58 18C40 40-30 48-62 32C-76 24-82 10-82-8Z', '#B9BDCC')
    + G(20, -18, 1, P('M8-36C-34-44-46 6-22 34C2 40 22 14 24-12Z', '#CDB9C4'), 'flap') + eye(58, -26, 5) + P('M62 10C80 24 96 18 102 8C92 8 84 2 76-4Z', '#FFF9EA', 3) + L('M-82-10Q-98 10-92 30', INK, 5);
  const camel = () => P('M-58 10L-62 92H-50L-38 20ZM-28 14L-30 92H-18L-12 18ZM30 14L32 92H44L46 10ZM52 4L62 92H74L66 0Z', '#C79F76', 3) + P('M-70 4C-72-26-40-28-28-34C-18-76 14-76 24-36C44-28 64-24 78-22C90-40 92-66 96-88C108-104 128-98 142-84C146-74 134-68 118-70C112-40 110-4 78 12C40 28-50 34-70 4Z', '#DDB98C') + P('M102-96L98-112L112-102Z', '#DDB98C', 3) + eye(116, -87, 4) + L('M-70 0Q-84 18-78 38', INK, 5) + P('M-34-28C-20-10 18-10 30-28L34 4C10 14-20 14-40 4Z', '#E59A8C', 3) + L('M-37-10C-16 2 16 2 31-10', '#FBE9A6', 5);
  const flat = n => `<rect width="1000" height="640" fill="url(#${n})"/>`;

  const SCENES = {
    pond(u) {
      return `<defs>${grad(u + 'a', [0, '#FFF1CF'], [0.5, '#DDF2E6'])}${grad(u + 'b', [0, '#BFE6E4'], [0.5, '#83C3C6'], [1, '#5B9EA9'])}</defs>` + flat(u + 'a')
        + C(150, 90, 44, '#FFE08A', 0) + C(150, 90, 62, '#FFE08A', 0, 'opacity=".35"') + cloud(420, 80, 1, 0) + cloud(820, 60, 0.8, 9)
        + P('M0 220C140 140 260 150 400 200C560 130 760 140 1000 210V330H0Z', '#C5E3BE', 0) + P('M0 250C200 200 320 220 480 246C640 200 860 200 1000 250V340H0Z', '#A9D39F', 0)
        + [[60, 236, 1], [140, 226, 1.25], [905, 226, 1.3], [820, 232, 0.9], [560, 234, 0.7], [620, 236, 0.8]].map(([x, y, s], i) => G(x, y, s, P('M-6 0L-4-30H4L6 0Z', '#A9805F', 3) + P('M-30-32C-46-62-18-92 0-92C22-92 44-62 30-34C14-22-14-22-30-32Z', i % 2 ? '#8CC383' : '#9DCF8D', 3.5), 'sway', i)).join('')
        + P('M-10 300C160 262 380 274 520 268C700 262 880 270 1010 296V650H-10Z', `url(#${u}b)`, 5)
        + many(13, i => L(`M${40 + rnd(i, 3) * 880} ${300 + i * 24}h${30 + rnd(i, 4) * 60}`, '#E3F6F4', 4, `opacity=".7" class="explore-drift" style="animation-delay:${-i}s"`))
        + P('M-10 640V500C60 470 90 540 180 560C340 600 660 604 830 570C900 556 940 500 1010 500V650Z', '#47808F', 0, 'opacity=".45"')
        + reed(40, 420, 190, 0) + reed(92, 400, 150, 2) + reed(960, 420, 200, 1) + reed(905, 396, 150, 3)
        + pad(300, 330, 0.8, '#A5D692') + pad(660, 340, 0.75, '#A5D692') + pad(212, 408, 1.1) + pad(500, 478, 2.1, '#9AD389') + pad(720, 600, 1, '#8CC97E')
        + G(212, 386, 1.1, many(7, i => `<g transform="rotate(${-72 + i * 24})">${P('M0 6C-16-14-12-40 0-50C12-40 16-14 0 6Z', i % 2 ? '#FFD9E0' : '#FFF4F4', 3)}</g>`) + E(0, 2, 20, 9, '#FFE08A', 3), 'bob')
        + G(495, 392, 1.15, A.frog(), 'breathe') + G(170, 560, 1.05, A.spawn(), 'bob')
        + G(390, 590, 0.55, A.tadpole(), 'swim', 1) + G(560, 606, 0.5, A.tadpole(), 'swim', 4) + G(480, 572, 0.4, A.tadpole(), 'swim', 2)
        + G(780, 180, 1.15, L('M-64 10C-30 2 0 0 30-2', INK, 15) + L('M-64 10C-30 2 0 0 30-2', '#6FB7D6', 9) + L('M-50 2L-48 14M-32 0L-30 10M-14-4L-12 8', INK, 3) + G(8, -6, 1, P('M0 0C-30-60-8-78 6-66C18-50 12-20 6 0ZM10 0C14-50 44-72 54-58C58-40 32-14 14 2Z', '#E5F6FF', 3, 'fill-opacity=".85"'), 'flap') + C(38, -4, 14, '#6FB7D6', 3.5) + C(44, -9, 6, INK, 0), 'hover')
        + E(800, 470, 92, 24, 'none', 0) + many(3, i => `<ellipse cx="800" cy="470" rx="${36 + i * 26}" ry="${9 + i * 7}" fill="none" stroke="#E3F6F4" stroke-width="3" class="explore-ripple" style="animation-delay:${-i * 0.9}s"/>`)
        + G(800, 462, 1.1, L('M-10 0Q-36-22-62 8M-4 0Q-20-16-42 20M8 0Q20-16 42 20M14 0Q36-22 62 8M30 2Q40 2 46 11M26 4Q32 12 42 18', INK, 4) + E(2, 0, 30, 8, '#8A6A54', 3) + C(34, -2, 6, INK, 0), 'skate');
    },
    rainforest(u) {
      const leaf = (x, y, s, r, c, d) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><g class="explore-sway" style="animation-delay:${-d}s">${P('M0 0C40-50 120-60 190-10C130 40 50 44 0 0Z', c, 3.5)}${L('M8 0C60-8 120-12 170-8M50-6L70-30M50-4L72 18M90-10L108-34M90-8L112 14M128-10L142-26', '#3f7f5a', 3, 'opacity=".55"')}</g></g>`;
      const trunk = (x, w, c, sw) => P(`M${x - w / 2} 0C${x - w * 0.4} 260 ${x - w * 0.5} 420 ${x - w} 600H${x + w}C${x + w * 0.5} 420 ${x + w * 0.4} 260 ${x + w / 2} 0Z`, c, sw);
      const bird = (x, y, s) => G(x, y, s, P('M0 0C10-14 26-10 24 4C18 16 4 20-6 30C-4 16-6 8 0 0Z', '#E8665A', 3) + P('M2 4C10 2 14 6 10 14C4 18-2 22-4 24Z', '#4E8FCB', 2) + P('M23-4L31 1L24 6Z', '#FBE9CB', 2));
      const ant = (x, y, d, c) => G(x, y, 1, L('M-10 2L-16 14M0 2L0 15M8 2L15 13', INK, 3) + E(-12, 0, 9, 7, '#B5583F', 2.5) + C(2, 0, 5, '#B5583F', 2.5) + C(14, -2, 6, '#B5583F', 2.5) + P('M10-6C-4-20 2-44 26-46C40-34 34-14 18-6Z', c, 3), 'march', d);
      return `<defs>${grad(u + 'a', [0, '#F4F7D0'], [0.6, '#BFE5C4'], [1, '#8CC9A5'])}${grad(u + 'b', [0, '#FFFBE0', 0.75], [1, '#FFFBE0', 0])}</defs>` + flat(u + 'a')
        + [[120, 44], [330, 34], [690, 40], [860, 50], [560, 26]].map(([x, w]) => trunk(x, w, '#A9D3B4', 0)).join('')
        + P('M180-10L40 640H200L300-10ZM520-10L470 640H640L610-10ZM840-10L860 640H960L900-10Z', `url(#${u}b)`, 0)
        + P('M0 420C160 380 300 430 480 410C680 390 860 430 1000 400V640H0Z', '#86C192', 0)
        + trunk(940, 92, '#A98567', 5) + trunk(400, 52, '#BC9A78', 4) + L('M392 120C388 260 386 360 372 480M410 90C412 240 414 340 424 450M930 100C924 260 920 400 896 540M955 60C960 240 966 380 984 520', '#8A684F', 4)
        + P('M-10 470C30 360 90 330 190 340C280 350 320 400 330 480L350 650H-10Z', '#DDA277') + P('M20 480C60 410 130 384 200 394C260 404 286 440 292 490C200 520 90 520 20 480Z', '#EDBE94', 0) + L('M50 470Q80 440 110 462M130 430Q160 412 190 434M200 480Q230 456 262 476M90 512Q130 496 160 514M30 560Q150 540 300 566', '#B97F58', 5)
        + bird(150, 420, 1.1) + bird(225, 444, 1) + bird(86, 448, 0.9)
        + P('M-10 600C120 570 260 610 420 590C620 560 800 600 1010 570V650H-10Z', '#6FB3B5') + L('M60 618h70M240 622h50M420 610h90M720 606h60M880 604h60', '#CFEDEA', 4, 'class="explore-drift"')
        + P('M560 560C560 530 590 520 620 520L1010 490V580L620 592C586 594 560 590 560 560Z', '#A77E5E') + E(585, 557, 22, 32, '#D9B68F') + C(585, 557, 9, 'none', 3) + L('M650 540L760 532M700 566L860 554M820 524L940 514', '#8A684F', 4)
        + ant(700, 512, 0, '#A5D46F') + ant(770, 506, 1, '#8CC383') + ant(840, 500, 2, '#C9E07F')
        + P('M240 196C340 168 420 176 520 232C610 262 740 250 960 214L960 238C760 286 620 300 510 268C410 218 330 206 244 224Z', '#9C7658') + P('M244 224C190 220 110 180-10 190V160C100 150 180 176 242 196Z', '#9C7658')
        + L('M600 0C596 60 612 110 590 160M760 0C770 80 748 140 764 204M90 0C96 50 82 110 92 160', '#5F9F6B', 7)
        + G(560, 200, 1.28, A.macaw(), 'rock')
        + L('M540 306l-10 12M548 306l2 14M578 306l-4 14', INK, 6)
        + G(200, 262, 1, L('M-46-62C-46-20-34 0-24 10M44-62C44-20 34 0 24 10', INK, 24) + L('M-46-62C-46-20-34 0-24 10M44-62C44-20 34 0 24 10', '#B5A083', 16) + P('M-44 2C-50 46-20 62 10 60C44 58 54 30 46 2C20 18-20 18-44 2Z', '#B5A083') + L('M-30 22L-34 38M-14 28L-16 48M4 30L4 52M20 26L24 46M34 20L40 34', '#8FB57A', 5) + G(-44, 12, 1, C(0, 0, 25, '#CDB999') + E(0, 3, 18, 15, '#F4E6CB', 0) + L('M-15-2L-6 0M15-2L6 0', '#7b6550', 7) + C(-7, 0, 3, INK, 0) + C(7, 0, 3, INK, 0) + E(0, 8, 5, 3.5, INK, 0) + P('M-7 13Q0 18 7 13', 'none', 2.5)), 'hang')
        + G(800, 330, 1.15, G(0, 0, 1, P('M0 0C-20-54-76-58-78-26C-78 0-40 12 0 6C-40 14-54 40-36 50C-14 54 0 26 0 8Z', '#5DA9E0') + P('M-16-8C-32-34-60-38-62-24C-60-8-36 0-16-2Z', '#9AD2F5', 0), 'wingL') + G(0, 0, 1, P('M0 0C20-54 76-58 78-26C78 0 40 12 0 6C40 14 54 40 36 50C14 54 0 26 0 8Z', '#5DA9E0') + P('M16-8C32-34 60-38 62-24C60-8 36 0 16-2Z', '#9AD2F5', 0), 'wingR') + E(0, 8, 6, 26, '#4a4657', 2) + L('M-2-16L-12-32M2-16L12-32', INK, 3), 'hover')
        + leaf(-20, 30, 1.2, 24, '#6FB57C', 0) + leaf(40, -20, 1.1, 50, '#8CC97E', 1) + leaf(300, -10, 1, 20, '#7CC087', 2) + leaf(700, -20, 1, 30, '#8CC97E', 1.5) + leaf(1020, 40, 1.3, 165, '#6FB57C', 3) + leaf(1000, -10, 1.1, 130, '#8CC97E', 2)
        + leaf(-20, 640, 1.1, -45, '#5FA56F', 2) + leaf(1010, 650, 1.1, -128, '#5FA56F', 0) + leaf(400, 660, 0.9, -70, '#6FB57C', 1) + leaf(470, 670, 0.8, -40, '#8CC97E', 3);
    },
    savanna(u) {
      const grass = (n, y, k, c, h) => many(n, i => { const x = (i + rnd(i, k)) * 1000 / n; return G(x.toFixed(0), y + rnd(i, k + 1) * 20, 1, L(`M0 0L${-8} ${-h}M0 0L2 ${-h - 10}M0 0L12 ${-h + 4}`, c, 4), i % 3 ? '' : 'sway', i % 5); });
      const acacia = (x, y, s) => G(x, y, s, P('M-10 0C-6-60-8-100-44-148L-32-156L0-112L8-172H22L18-112L62-160L74-150C36-100 22-60 26 0Z', '#9C7658') + P('M-150-150C-170-186-110-206-76-198C-50-232 30-236 62-206C110-222 176-196 160-160C120-136 60-148 10-142C-50-132-120-130-150-150Z', '#8DB567') + P('M-110-172C-80-190-50-180-36-172M0-196C26-212 54-200 66-188M90-172C110-184 134-178 142-168', 'none', 3, 'opacity=".5"'));
      return `<defs>${grad(u + 'a', [0, '#FFD9B8'], [0.55, '#FFF0C9'])}${grad(u + 'b', [0, '#F3D489'], [1, '#DDAF5E'])}</defs>` + flat(u + 'a')
        + C(190, 130, 110, '#FFE9A8', 0, 'opacity=".5"') + C(190, 130, 66, '#FFD36E', 0) + cloud(480, 60, 0.9, 3) + cloud(760, 90, 0.7, 12)
        + P('M0 320L120 250L230 300L380 220L560 310L700 268L860 312L1000 262V420H0Z', '#E5BFA8', 0) + P('M0 340C240 300 520 330 1000 320V440H0Z', '#EFD9A0', 0)
        + acacia(440, 350, 0.45) + acacia(60, 348, 0.55)
        + P('M-10 350C220 320 640 350 1010 336V650H-10Z', `url(#${u}b)`, 0) + grass(34, 372, 2, '#C99B4E', 16)
        + G(300, 340, 1.05, elephant())
        + P('M0 440C240 410 500 450 1000 424V470C500 490 240 460 0 486Z', '#E7C274', 0)
        + acacia(860, 480, 1.45)
        + G(150, 500, 1.15, zebra())
        + G(540, 440, 1.02, A.giraffe(), 'browse')
        + G(905, 560, 1, P('M-62 30C-58-10-40-30-34-70C-28-96-14-90-10-66C-4-120 16-124 22-76C28-100 42-90 44-58C52-24 68 0 70 30Z', '#C98A62') + L('M-34-8Q-28-34-24-44M0 4Q4-40 6-70M34 8Q34-20 32-40M-44 20Q-20 8 0 20M10 18Q34 8 54 20', '#A56E4B', 4) + E(2, 8, 6, 8, '#6B4631', 0) + E(-24, -18, 4, 6, '#6B4631', 0) + E(32, -14, 4, 6, '#6B4631', 0))
        + many(7, i => G(850 + i * 20, 596 + (i % 2) * 6, 1, E(0, 0, 7, 4, '#FFF1DA', 2) + C(8, 0, 3, '#B5583F', 2), 'march', i))
        + G(430, 130, 0.6, L('M-30 0Q-16-18 0 0Q16-18 30 0', INK, 5) + L('M40 26Q52 12 64 26Q76 12 90 26', INK, 5), 'drift', 5)
        + grass(26, 622, 7, '#B8873E', 42) + grass(20, 640, 11, '#F7E0A0', 34);
    },
    reef(u) {
      const coralA = (x, y, s, c, d) => G(x, y, s, [['M0 0C-4-40-34-50-40-96M-22-50C-50-60-62-70-64-92M0 0C2-50 4-80 0-124M1-60C20-76 26-90 24-110M0-10C20-40 44-46 54-88M36-50C58-52 70-62 76-78']].map(([p]) => L(p, INK, 24) + L(p, c, 17)).join(''), 'sway', d);
      const brain = (x, y, s, c) => G(x, y, s, P('M-64 0C-70-56-30-76 0-76C34-76 70-54 64 0Z', c) + L('M-46-16Q-40-40-24-34Q-14-16-30-8M-12-56Q6-66 10-48Q-2-34 6-22Q20-20 22-38Q34-54 44-36Q34-22 46-10M-8-8Q2-4 18-8', '#c77b8a', 4));
      return `<defs>${grad(u + 'a', [0, '#CFF2F0'], [0.35, '#8ED0DE'], [1, '#4E93B8'])}${grad(u + 'b', [0, '#FFFFFF', 0.5], [1, '#FFFFFF', 0])}</defs>` + flat(u + 'a')
        + P('M120 0L-60 560H80L240 0ZM420 0L330 600H470L520 0ZM760 0L800 560H940L860 0Z', `url(#${u}b)`, 0, 'class="explore-glow"')
        + L('M-20 24Q40 4 100 24T220 24T340 24T460 24T580 24T700 24T820 24T940 24T1060 24', '#F4FFFE', 8)
        + P('M0 470C160 400 300 440 420 470C600 420 800 410 1000 460V640H0Z', '#3F7FA6', 0, 'opacity=".55"')
        + many(14, i => G(700 + (i % 5) * 38 + rnd(i) * 14, 356 + Math.floor(i / 5) * 26, 0.38, A.fish('#FBE9A6', '#F8A65B'), 'swim', i * 0.3))
        + G(650, 185, 1.15, A.whale(), 'glide') + G(470, 342, 0.42, A.whale(), 'glide', 2)
        + P('M-10 560C140 520 300 560 480 548C660 530 860 560 1010 530V650H-10Z', '#F1DDB0') + many(24, i => E(rnd(i, 5) * 1000, 580 + rnd(i, 6) * 55, 5, 3, '#D9BE86', 0))
        + brain(90, 585, 0.95, '#F5B6BF') + coralA(200, 585, 1.1, '#F08A7E', 0) + coralA(300, 600, 0.75, '#F9C8A8', 2) + coralA(960, 590, 1, '#C9A4DC', 1) + coralA(690, 602, 0.6, '#FBE08A', 3)
        + G(500, 590, 1.05, many(11, i => { const x = -60 + i * 12, d = `M${x} 0Q${x - 10 + i * 2} -50 ${x * 1.35} ${-78 - 14 * Math.sin(i / 10 * Math.PI)}`; return `<g class="explore-sway" style="animation-delay:${-i * 0.4}s">${L(d, INK, 19)}${L(d, i % 2 ? '#F3B7D3' : '#E79DC2', 12)}</g>`; }) + P('M-74 4C-60-18 60-18 74 4L60 34H-60Z', '#D989B2'))
        + G(484, 492, 1.05, P('M-40 0C-22-32 28-32 46 0C28 32-22 32-40 0Z', '#F79245') + P('M-36 0L-64-20C-58-4-58 4-64 20Z', '#F79245') + P('M14-25C22-8 22 8 14 25C26 22 30 18 32 15C36 4 36-4 32-15C28-20 22-23 14-25ZM-14-22C-8-6-8 6-14 22C-6 25 0 26 4 25C10 8 10-8 4-25C0-26-6-25-14-22Z', '#fff', 3) + eye(36, -5, 5), 'swim')
        + G(830, 520, 1.15, [0, 7, 1, 6, 2, 5, 3, 4].map(i => { const k = i - 3.5, a = `M${k * 9} 6C${k * 18} ${40 - Math.abs(k) * 3} ${k * 34} ${26 - Math.abs(k) * 4} ${k * 29} ${66 - Math.abs(k) * 8}`; return L(a, INK, 18) + L(a, i % 2 ? '#E58B78' : '#EA9784', 11); }).join('') + P('M-44 16C-58-30-34-74 0-74C34-74 58-30 44 16C24 30-24 30-44 16Z', '#F0A08E') + C(-17, -14, 12, '#FFF7E8', 3) + C(17, -14, 12, '#FFF7E8', 3) + E(-17, -13, 8, 3.5, INK, 0) + E(17, -13, 8, 3.5, INK, 0) + P('M-8 6Q0 12 8 6', 'none', 3) + C(-22, -46, 5, '#D97C69', 0) + C(8, -56, 6, '#D97C69', 0) + C(26, -38, 4, '#D97C69', 0), 'breathe')
        + G(140, 200, 1.05, P('M-48 18C-80 24-88 46-78 52C-62 48-44 38-34 26ZM34 20C40 50 20 74 8 74C2 58 8 36 14 24Z', '#9CC58A') + P('M44-10C56-30 92-28 94-8C94 8 66 14 46 8Z', '#9CC58A') + P('M-60 8C-50-46 30-56 54 0C50 22-30 34-60 8Z', '#7FAE73') + P('M-34-10L-16-30L4-26L8-4L-12 8L-32 4ZM8-28L30-20L38-2L20 6L10-4Z', '#B9D89B', 3) + P('M28-20C50-64 84-70 88-62C88-40 62-14 44 0Z', '#9CC58A') + eye(78, -12, 4), 'glide', 3)
        + many(12, i => `<circle cx="${60 + rnd(i, 8) * 880}" cy="600" r="${4 + rnd(i, 9) * 7}" fill="#fff" fill-opacity=".4" stroke="#F4FFFE" stroke-width="2" class="explore-rise" style="animation-delay:${-i * 1.1}s"/>`);
    },
    antarctica(u) {
      const aur = (x, h, c, d) => `<path d="M${x} 190C${x + 60} 120 ${x + 110} 200 ${x + 180} 130C${x + 240} 80 ${x + 300} 150 ${x + 400} 90C${x + 330} ${120 - h} ${x + 250} ${80 - h} ${x + 190} ${120 - h}C${x + 120} ${170 - h} ${x + 50} ${130 - h} ${x} 190Z" fill="url(#${u}${c})" class="explore-glow" style="animation-delay:${-d}s"/>`;
      return `<defs>${grad(u + 'a', [0, '#5E6A9C'], [0.35, '#9AA6CE'], [0.6, '#F2D6DC'])}${grad(u + 'g', [0, '#A8F0C8', 0], [1, '#A8F0C8', 0.9])}${grad(u + 'p', [0, '#E9B8E6', 0], [1, '#C7F0D8', 0.7])}${grad(u + 'w', [0, '#A9D9E6'], [1, '#4E83A8'])}${grad(u + 's', [0, '#FFFFFF'], [1, '#DCEAF4'])}</defs>` + flat(u + 'a')
        + stars(50, 1000, 200, 3) + aur(60, 130, 'g', 0) + aur(200, 110, 'p', 3) + aur(420, 120, 'g', 5)
        + P('M0 330L90 250L170 300L290 220L400 300L520 250L640 330V420H0Z', '#C7D3EA', 0) + P('M290 220L330 252L300 262L268 248ZM90 250L120 276L84 276L64 274Z', '#fff', 0)
        + P('M560 372H1010V650H560Z', `url(#${u}w)`, 0)
        + P('M700 372L690 440L740 540L830 566L930 530L972 440L960 372Z', '#CBE9F2', 3, 'opacity=".75"') + L('M740 400L770 500M830 390L840 540M910 400L890 500', '#fff', 4, 'opacity=".6"')
        + P('M716 372L740 290L790 300L820 236L880 262L900 320L940 330L956 372Z', '#F4FBFF') + P('M820 236L880 262L900 320L940 330L956 372H860Z', '#C9DFEE', 0) + P('M716 372L740 290L790 300L820 236L880 262L900 320L940 330L956 372Z', 'none')
        + L('M570 372Q600 360 630 372T690 372M956 372Q980 362 1010 372', '#F4FFFE', 6)
        + P('M-10 340C160 312 400 330 590 350L610 372L596 470C620 520 590 560 610 650H-10Z', `url(#${u}s)`, 5) + L('M40 380C160 366 300 380 420 372M420 600C480 590 520 596 560 590M60 600C100 590 140 596 180 592M470 420C510 416 540 420 560 418', '#BFD3E4', 5)
        + many(7, i => G(36 + i * 37, 364 + (i % 2) * 14, 0.32, A.penguin(), 'rock', i * 0.4))
        + E(395, 592, 130, 15, '#BFD3E4', 0) + G(365, 455, 1.15, A.penguin(), 'rock') + G(482, 530, 1, A.penguinChick(), 'bob', 1)
        + E(160, 560, 118, 38, '#5E93B4') + E(160, 556, 104, 28, '#3F7597', 0) + G(160, 540, 1, P('M-44 24C-50-40-30-64 0-64C30-64 50-40 44 24C20 36-20 36-44 24Z', '#8C93A3') + E(-20, -10, 7, 5, '#C3C8D3', 0) + E(24, 6, 8, 6, '#C3C8D3', 0) + E(-28, 10, 6, 5, '#C3C8D3', 0) + C(-16, -34, 7, INK, 0) + C(16, -34, 7, INK, 0) + C(-14, -36, 2.3, '#fff', 0) + C(18, -36, 2.3, '#fff', 0) + E(0, -18, 15, 10, '#C3C8D3', 3) + E(0, -23, 5, 3.5, INK, 0) + L('M-14-16L-34-20M-14-12L-32-10M14-16L34-20M14-12L32-10', INK, 2), 'bob')
        + P('M44 566C70 596 250 596 276 566L290 590C240 620 80 620 30 590Z', '#F4FBFF', 0)
        + many(6, i => G(648 + (i % 3) * 52, 570 + Math.floor(i / 3) * 40, 0.85, P('M-24 2C-16-14 12-14 24-2C14 8-8 12-24 2Z', '#F6A796', 3) + L('M-24 2L-36-4M-24 2L-36 8', INK, 3) + L('M-10 8L-14 18M-2 9L-4 19M6 8L6 18M22-2L38-10M22-2L38 2', INK, 2) + C(17, -3, 3, INK, 0), 'swim', i * 0.7))
        + many(22, i => `<circle cx="${rnd(i, 12) * 1000}" cy="${rnd(i, 13) * 620}" r="${2 + rnd(i, 14) * 3}" fill="#fff" class="explore-snow" style="animation-delay:${-i * 0.7}s"/>`);
    },
    desert(u) {
      return `<defs>${grad(u + 'a', [0, '#3F477F'], [0.5, '#7C7BB4'], [0.75, '#E8B9BC'])}${grad(u + 'b', [0, '#F3CFA0'], [1, '#D9A274'])}${grad(u + 'c', [0, '#D9A98F'], [1, '#B98678'])}<radialGradient id="${u}m"><stop offset="0" stop-color="#FFF1E0" stop-opacity=".75"/><stop offset=".45" stop-color="#CFC6F0" stop-opacity=".5"/><stop offset="1" stop-color="#BEB8E6" stop-opacity="0"/></radialGradient></defs>` + flat(u + 'a')
        + `<g transform="rotate(-24 420 170)">${E(470, 160, 700, 92, `url(#${u}m)`, 0, 'class="explore-glow"')}${many(130, i => `<circle cx="${(-100 + rnd(i, 21) * 1150).toFixed(0)}" cy="${(160 + (rnd(i, 22) + rnd(i, 23) - 1) * 62).toFixed(0)}" r="${(0.9 + rnd(i, 24) * 1.9).toFixed(1)}" fill="#FFF9E6"/>`)}</g>`
        + stars(90, 1000, 330, 31)
        + P('M0 380C120 320 260 340 380 380C520 330 700 330 1000 390V520H0Z', '#A9869F', 0)
        + P('M560 430C680 330 760 250 850 232C880 300 930 360 1010 400V560H520Z', `url(#${u}c)`) + P('M850 232C810 300 800 380 860 450C920 440 980 420 1010 400C930 360 880 300 850 232Z', '#9C7183', 0) + P('M560 430C680 330 760 250 850 232C810 300 800 380 860 450', 'none')
        + L('M850 230C890 222 930 230 970 216M846 238C880 240 920 246 950 240', '#F7DDBB', 5, 'class="explore-blow"')
        + P('M-10 450C140 390 320 420 470 450C640 480 820 430 1010 450V650H-10Z', `url(#${u}b)`) + L('M40 470C140 440 240 450 330 470M640 478C740 470 820 462 900 470M30 610C160 590 240 600 340 620M560 620C640 606 700 612 760 622', '#C48F65', 4)
        + G(170, 376, 1.02, camel(), 'rock')
        + E(375, 556, 96, 46, '#C48F65') + E(372, 562, 74, 34, '#5E4450', 0) + P('M262 572C290 620 460 622 490 568C470 600 290 604 262 572Z', '#EBC296', 3)
        + G(372, 548, 0.42, A.fennec(), 'peek') + P('M300 574C320 600 430 602 446 572L470 610H280Z', '#E6BA8B', 0)
        + G(540, 490, 1.25, A.fennec())
        + `<g class="explore-glow">${E(815, 560, 120, 56, '#B79BF0', 0, 'opacity=".55"')}</g>` + G(935, 500, 1, L('M0 70V16', INK, 9) + P('M-26 16L-18-14H18L26 16Z', '#8C7FD0') + E(0, 17, 26, 7, '#E3D6FF', 3))
        + G(810, 566, 1.05, L('M-14 6L-30 24M0 8L-6 27M14 8L18 27M26 4L42 20', INK, 6) + L('M-34-2C-76-8-78-50-48-56', INK, 20) + L('M-34-2C-76-8-78-50-48-56', '#8FF0DC', 12) + P('M-50-64L-30-54L-46-46Z', '#8FF0DC', 3) + E(0, 0, 40, 15, '#8FF0DC') + L('M-18-12V12M0-14V14M18-12V12', INK, 3) + L('M34-4L54-16M34 6L54 16', INK, 11) + L('M34-4L54-16M34 6L54 16', '#8FF0DC', 5) + P('M52-16C56-34 78-32 80-22L66-18L78-10C70-4 54-6 52-16ZM52 16C56 34 78 32 80 22L66 18L78 10C70 4 54 6 52 16Z', '#8FF0DC', 3), 'breathe')
        + [[60, 560], [690, 520], [470, 626]].map(([x, y]) => G(x, y, 1, P('M-26 0C-24-16-4-20 4-14C18-20 28-8 26 0Z', '#B98C7C', 3))).join('');
    }
  };

  // ---- The places: what to find, and the same four questions for every animal ----
  const QUESTIONS = ['Where was it born?', 'Who raises it?', 'How does it learn?', 'When does it leave?'];
  const SHORT = ['Born', 'Raised by', 'Learns', 'Leaves'];
  // find: [name, x, y, fact]   q: { ok: right choice, no: [[wrong choice, a kind note], ...], say: the true answer, s: a few words }
  const PLACES = [
    { id: 'pond', name: 'The pond', item: 'frogpond', thing: 'A frog pond', animal: 'frog', kind: 'The common frog', hello: 'This is a common frog. It changes its whole shape as it grows up.',
      find: [
        ['water lily', 212, 385, 'The leaves float on top. The roots are in the mud at the bottom.'],
        ['frog eggs', 170, 555, 'Each black dot can grow into a tadpole. The clear jelly is round it.'],
        ['dragonfly', 785, 175, 'A young dragonfly lives under the water. Later it climbs out, and a dragonfly with wings comes out of its skin.'],
        ['pond skater', 800, 462, 'It stands on top of the water. Its front legs feel tiny ripples from insects that fall in.']
      ],
      q: [
        { ok: 'In an egg, in the pond', no: [['In a nest in a tree', 'A bird\'s egg is in a nest. A frog starts in an egg too, but somewhere wet.'], ['Under a warm rock', 'Grown frogs do hide in damp places. But their eggs need water.']],
          say: 'In an egg like a ball of jelly, in shallow pond water. One frog mother can lay hundreds or even thousands of eggs.', s: 'in a jelly egg in the pond' },
        { ok: 'Nobody', no: [['Its mother', 'Many animal mothers stay. This mother lays her eggs, and then she goes.'], ['All the frogs in the pond', 'There can be many frogs in the pond. They do not look after the eggs.']],
          say: 'Nobody raises it. The tadpoles look after themselves. A few other kinds of frog do care for their young.', s: 'nobody' },
        { ok: 'It just knows how', no: [['Its father shows it', 'Some animal fathers do help. A tadpole never has its father\'s help.'], ['It copies the fish', 'Fish may live close by. But a tadpole does not need them to show it.']],
          say: 'Nobody teaches a tadpole to swim or eat. It just knows how. Scientists found that some tadpoles can also learn: they learn which smells mean danger.', s: 'it mostly just knows how' },
        { ok: 'When it has legs and breathes air', no: [['On the day it hatches', 'It is very small then, and it can only live in water.'], ['When it is three years old', 'Three is about when it is grown up. It leaves the water long before that.']],
          say: 'A few months after it hatches. Its legs grow, its tail shrinks, and it climbs out as a tiny frog.', s: 'after a few months, as a tiny frog' }
      ] },
    { id: 'rainforest', name: 'The rainforest', item: 'parrotperch', thing: 'A parrot perch', animal: 'macaw', kind: 'The scarlet macaw', hello: 'This is a scarlet macaw. It is a big parrot from the Americas.',
      find: [
        ['sloth', 195, 265, 'Tiny green plants called algae grow in its fur. The green helps it hide in the leaves.'],
        ['blue butterfly', 800, 330, 'There is no blue paint in its wings. Tiny shapes on them send back blue light.'],
        ['leafcutter ants', 775, 490, 'They do not eat the leaves. They use them to grow a fungus, and they eat that.'],
        ['clay bank', 160, 440, 'Macaws come here to eat clay. It has salt in it that they need.']
      ],
      q: [
        { ok: 'In a hole, high in a big tree', no: [['In a nest on the ground', 'A nest, yes. But the ground is easy for hungry animals to reach.'], ['On a rock by the river', 'Rivers do run through the forest. A macaw egg needs a place that is hidden and dry.']],
          say: 'In an egg, in a hole in a big tree. There are often two or three white eggs.', s: 'in an egg in a tree hole' },
        { ok: 'Its mother and its father', no: [['Only its mother', 'Its mother does a lot: she sits on the eggs. But she has help.'], ['Nobody', 'That is true for some animals, like the common frog. A macaw chick cannot feed itself.']],
          say: 'Both. The mother sits on the eggs while the father brings her food. Then both of them feed the chicks.', s: 'mother and father' },
        { ok: 'By following its parents and the flock', no: [['It learns alone in the nest', 'It does start in the nest. But the food is out in the forest.'], ['It waits until it just knows', 'Some things it just knows. Finding the right food takes time to learn.']],
          say: 'Scientists think it follows its parents to find out what to eat and where. Later it learns from other macaws too.', s: 'from its parents and the flock' },
        { ok: 'About a year after it can fly', no: [['On the day it first flies', 'It leaves the nest that day. But it stays near its parents.'], ['Never', 'Macaws do like to be together. But one day it goes off without its parents.']],
          say: 'It flies from the nest at about three months old. Then it stays with its parents for about one more year.', s: 'about a year after it can fly' }
      ] },
    { id: 'savanna', name: 'The savanna', item: 'giraffe', thing: 'A giraffe', animal: 'giraffe', kind: 'The giraffe', hello: 'This is a giraffe. It lives on the wide, grassy land of Africa.',
      find: [
        ['elephant', 310, 325, 'An elephant flaps its big ears to cool down.'],
        ['zebra', 155, 490, 'Look closely at zebras. Each one has its own pattern of stripes.'],
        ['thorn tree', 880, 225, 'This acacia tree has sharp thorns. A giraffe picks the leaves off with its tongue, which is about 45 centimetres long.'],
        ['termite mound', 905, 525, 'Tiny insects called termites built this from mud and spit. Some mounds are much taller than a grown-up.']
      ],
      q: [
        { ok: 'On open ground, with a big drop', no: [['In a den under the ground', 'Baby foxes are born in dens. A giraffe mother is much too tall for one.'], ['In a soft nest', 'A nest would be soft. But giraffes do not make nests.']],
          say: 'Its mother stands up, so the baby drops about two metres, as high as a door. It is often on its feet within an hour.', s: 'on open ground, with a drop' },
        { ok: 'Its mother', no: [['Its mother and its father', 'Its mother, yes. Giraffe fathers do not help.'], ['Nobody', 'A baby giraffe needs milk, so somebody has to be there.']],
          say: 'Its mother. Mothers with babies often stay close together. One may stay with the babies while others go to eat.', s: 'mother' },
        { ok: 'It can walk on its first day', no: [['Its mother gives it lessons', 'It does stay near its mother. But we do not know of giraffe lessons like ours.'], ['Its father shows it', 'Father giraffes do not help to raise the babies.']],
          say: 'It can stand and walk on its first day, with no lessons. What it learns from other giraffes is not well known yet. Scientists are still finding out.', s: 'it can walk at once; the rest is still a puzzle' },
        { ok: 'At about four, but many stay', no: [['At one week old', 'At one week it mostly hides, and its mother comes to feed it.'], ['On its first birthday', 'By then many have stopped drinking milk. But they are not ready to go.']],
          say: 'In one big study, the ones that left were about four years old. Most sons joined a new group. Most daughters stayed.', s: 'at about four; many daughters stay' }
      ] },
    { id: 'reef', name: 'The reef and the sea', item: 'whale', thing: 'A whale', animal: 'whale', kind: 'The humpback whale', hello: 'This is a humpback whale. It lives in the sea, but it breathes air, just like you.',
      find: [
        ['sea turtle', 145, 195, 'A sea turtle has lungs. It must swim up to the top to breathe.'],
        ['coral', 195, 520, 'Coral is not a plant. It is made by many tiny animals living side by side.'],
        ['clownfish', 490, 510, 'It hides in this stinging animal, called an anemone. Slime on its skin helps keep it safe from the stings.'],
        ['octopus', 830, 505, 'An octopus has three hearts.']
      ],
      q: [
        { ok: 'In the sea, mostly in warm water', no: [['On a beach', 'Seals are born on land or on ice. A whale stays in the sea.'], ['Deep under the ice', 'Humpbacks do go to cold seas, to eat. Most are born somewhere warmer.']],
          say: 'In the sea, mostly in warm water near a coast. Scientists have found new babies in cooler water too, so there is more to find out.', s: 'in the sea, mostly in warm water' },
        { ok: 'Its mother', no: [['Its father', 'A baby whale does have a father. But he is not known to stay and help.'], ['The whole group', 'Other whales may swim near. But only one whale gives it milk.']],
          say: 'Its mother. She feeds it milk and stays close. As far as we know, the father does not help.', s: 'mother' },
        { ok: 'By travelling with its mother', no: [['It just knows the way', 'That would be handy! But scientists think it has to be shown the way.'], ['The fish show it', 'There are fish all along the way. But fish do not lead whales.']],
          say: 'It makes its first long trip beside its mother. Scientists think that is how it learns the way. Males also learn songs by listening to other males.', s: 'on a long trip with its mother' },
        { ok: 'When it is about one', no: [['As soon as it can swim', 'It can swim on its first day. But it still needs milk.'], ['When it is ten', 'That is a long time. It is ready much sooner.']],
          say: 'At about one year old, when it can find its own food. Some stay with their mother for longer.', s: 'at about one' }
      ] },
    { id: 'antarctica', name: 'Antarctica', item: 'penguin', thing: 'A penguin', animal: 'penguin', kind: 'The emperor penguin', hello: 'This is an emperor penguin. It is the biggest penguin of all.',
      find: [
        ['southern lights', 300, 110, 'Tiny bits from the Sun hit the air high up, and the air glows. These are the southern lights.'],
        ['iceberg', 845, 340, 'Only about one part in ten is above the water. The rest is hidden below.'],
        ['seal', 160, 525, 'A Weddell seal scrapes the ice with its teeth. That keeps its breathing hole open.'],
        ['krill', 700, 590, 'Krill look like tiny shrimps. Penguins and big whales eat them.']
      ],
      q: [
        { ok: 'On the ice, on its father\'s feet', no: [['In a nest made of grass', 'Many birds do use grass. Out on the ice there is none.'], ['In the sea', 'Penguins are at home in the sea. But an egg has to stay warm and dry.']],
          say: 'In an egg, on the ice, in the dark winter. The father keeps the egg on his feet, under a warm fold of skin, for about two months.', s: 'in an egg on its father\'s feet' },
        { ok: 'Its mother and father, in turns', no: [['Only its father', 'He does keep the egg warm by himself. Then the mother comes back with food.'], ['Only its mother', 'She does bring food from the sea. But somebody kept the egg warm while she was away.']],
          say: 'Both, in turns. One goes to sea for food while the other keeps the chick warm. Later the chicks stand close together to stay warm.', s: 'mother and father, in turns' },
        { ok: 'It works it out in the sea', no: [['Its father gives swimming lessons', 'He keeps it warm and fed. As far as we know, he gives no swimming lessons.'], ['Its mother pushes it in', 'Its mother brings it food. Nobody has to push it in.']],
          say: 'As far as scientists know, nobody gives it swimming lessons. Young penguins are clumsy in the water at first. A few weeks later they can dive very deep.', s: 'by trying, in the sea' },
        { ok: 'At about five months old', no: [['On the day it hatches', 'It is tiny then. It would be much too cold alone.'], ['When it is three years old', 'It is at sea long before that.']],
          say: 'At about five months old, in summer. Its parents stop bringing food, and the young penguin goes to the sea.', s: 'at about five months' }
      ] },
    { id: 'desert', name: 'The desert at night', item: 'telescope', thing: 'A telescope', animal: 'fennec', kind: 'The fennec fox', hello: 'This is a fennec fox. It sleeps in the hot day and comes out at night.',
      find: [
        ['Milky Way', 420, 165, 'This pale band is the Milky Way. It is made of billions of stars, and our Sun is one of them.'],
        ['camel', 180, 350, 'There is no water in its hump. The hump is fat, and the camel can live on it when food is hard to find.'],
        ['sand dune', 850, 320, 'The wind built this hill. It blows the sand along, so a dune can slowly move.'],
        ['scorpion', 810, 555, 'Under a special purple lamp, a scorpion glows blue-green. Nobody is sure why.']
      ],
      q: [
        { ok: 'In a den under the sand', no: [['On top of a dune', 'There are dunes here. But the top of one is hot and easy to see.'], ['In a hollow tree', 'That is a good hiding place. But there are few big trees here.']],
          say: 'In a den dug in the sand. The babies are tiny, and their eyes stay closed for the first week or two.', s: 'in a den under the sand' },
        { ok: 'Its mother and its father', no: [['Only its mother', 'She does give the milk. But she has help.'], ['Nobody', 'It is born with its eyes closed. It needs somebody.']],
          say: 'Both. The mother gives milk in the den. The father brings her food and keeps watch.', s: 'mother and father' },
        { ok: 'Maybe by playing near the den', no: [['It knows it all when it is born', 'It knows some things. But at first it cannot even see.'], ['It copies the camels', 'Camels live here too. But a young fox stays with its own family.']],
          say: 'The young ones play near the den, and maybe that is how they practise. Nobody is sure yet. Wild fennecs are small and out at night, so they are hard to watch.', s: 'nobody is sure; maybe by playing' },
        { ok: 'After some months, and some stay', no: [['When its eyes open', 'That is after a week or two. It still needs milk then.'], ['When it is five years old', 'It is grown up long before that.']],
          say: 'Its parents look after it for its first months. Then it can look after itself, but some stay on with the family.', s: 'after some months; some stay' }
      ] }
  ];
  const placeOf = id => PLACES.find(p => p.id === id);

  // The animal with its young one, for the notebook pages. The frog shows how it changes, one step per question.
  function portrait(p, step) {
    const ground = c => E(200, 206, 176, 20, c, 0);
    const inner = {
      frog: () => G(200, 110, 1, '') + ground('#A9DAD8') + [G(200, 118, 1.25, A.spawn(), 'bob'), G(186, 120, 1.6, A.tadpole(), 'swim'), G(186, 116, 1.6, A.tadpole(true), 'swim'), pad(200, 184, 1.7) + G(200, 116, 0.95, A.frog(), 'breathe')][step],
      macaw: () => L('M20 190C120 176 260 196 380 180', INK, 20) + L('M20 190C120 176 260 196 380 180', '#A77E5E', 13) + G(150, 98, 0.82, A.macaw(), 'rock') + G(266, 142, 0.9, A.macawChick(), 'bob'),
      giraffe: () => ground('#F0D79A') + G(140, 138, 0.44, A.giraffe()) + G(262, 158, 0.3, A.giraffe(), 'browse'),
      whale: () => `<rect x="10" y="14" width="380" height="202" rx="26" fill="#A9DCE6"/>` + G(196, 92, 0.66, A.whale(), 'glide') + G(260, 176, 0.3, A.whale(), 'glide', 2),
      penguin: () => ground('#D8E8F3') + G(160, 110, 0.83, A.penguin(), 'rock') + G(258, 158, 0.85, A.penguinChick(), 'bob'),
      fennec: () => ground('#F0CFA0') + G(150, 126, 0.86, A.fennec()) + G(278, 158, 0.5, A.fennec(), 'bob')
    }[p.animal]();
    return svg(400, 226, inner, p.kind);
  }

  // Islands on the map
  const ISLAND = {
    pond: ['#CDE8BE', () => E(0, 22, 62, 22, '#8FCBD0', 3) + G(56, 22, 0.34, reed(0, 0, 150, 0)) + G(-4, 2, 0.48, A.frog())],
    rainforest: ['#9FD3A0', () => G(-58, 26, 0.5, P('M-10 0L-6-80H6L10 0Z', '#A98567') + P('M-50-70C-70-120-20-150 0-146C30-150 70-110 48-72C20-54-24-56-50-70Z', '#6FB57C')) + G(56, 24, 0.55, P('M-10 0L-6-80H6L10 0Z', '#A98567') + P('M-50-70C-70-120-20-150 0-146C30-150 70-110 48-72C20-54-24-56-50-70Z', '#7FC18A')) + G(0, -12, 0.42, A.macaw())],
    savanna: ['#F2D58E', () => G(54, 24, 0.5, P('M-8 0L-4-90H8L12 0Z', '#9C7658') + P('M-80-84C-90-116-30-130 0-126C40-132 92-112 80-86C40-74-40-74-80-84Z', '#8DB567')) + G(-24, 8, 0.27, A.giraffe())],
    reef: ['#8ED0DE', () => G(-48, 32, 0.32, L('M0 0C-4-40-34-50-40-96M0 0C2-50 4-80 0-124M0-10C20-40 44-46 54-88', INK, 26) + L('M0 0C-4-40-34-50-40-96M0 0C2-50 4-80 0-124M0-10C20-40 44-46 54-88', '#F08A7E', 16)) + G(14, -8, 0.36, A.whale()) + G(52, 28, 0.5, A.fish())],
    antarctica: ['#F4FBFF', () => P('M28 26L40-16L58-8L74 26Z', '#CBE3F2', 3) + G(-22, -6, 0.44, A.penguin()) + G(14, 14, 0.42, A.penguinChick())],
    desert: ['#EBC296', () => P('M-84 26C-60-6-40-20-26-22C-14 0 0 16 20 26Z', '#DBA878', 3) + G(30, -2, 0.42, A.fennec()) + P('M-8-56l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1Z', '#FFE48A', 2.5, 'class="explore-twinkle"')]
  };
  const island = id => svg(200, 150, E(100, 118, 96, 26, '#7FC3CC', 0, 'opacity=".5"') + P('M8 104C8 84 40 78 70 80C110 70 160 78 186 92C200 110 176 130 130 132C80 138 10 132 8 104Z', ISLAND[id][0]) + G(98, 78, 1, ISLAND[id][1]()));

  // ---- Story cards: 24 small drawings, 120 x 120 ----
  const CARDS = [
    ['hill', 'a hill', '#DDF2E6', () => P('M8 104C30 50 84 40 112 104Z', '#A9D39F') + P('M54 66L56 44H64L66 66Z', '#A9805F', 3) + P('M42 46C24 42 28 20 44 20C50 4 74 6 76 20C94 20 96 42 78 46Z', '#8CC383')],
    ['bridge', 'a bridge', '#DFF1F8', () => P('M6 92H114V112H6Z', '#8FCBD0', 0) + P('M6 60Q60 22 114 60V88H96Q92 62 60 62Q28 62 24 88H6Z', '#E5BFA8') + L('M30 50V62M60 40V62M90 50V62', INK, 3)],
    ['cave', 'a cave', '#FBE9CB', () => P('M6 106C10 40 40 20 62 22C96 22 112 60 114 106Z', '#B9B3C4') + P('M36 106C36 70 50 58 62 58C78 58 86 76 86 106Z', '#5b5563') + C(54, 82, 3, '#FFE48A', 0) + C(68, 82, 3, '#FFE48A', 0)],
    ['lighthouse', 'a lighthouse', '#E3EDFA', () => P('M6 102H114V112H6Z', '#8FCBD0', 0) + P('M44 104L50 44H70L76 104Z', '#fff') + P('M48 66L72 66L74 84L46 84Z', '#F08A7E', 3) + P('M48 30H72V44H48Z', '#FFE48A') + P('M44 30L60 14L76 30Z', '#F08A7E') + L('M84 36L108 28M84 42L108 48', '#F8C04E', 5)],
    ['market', 'a market stall', '#FFF1CF', () => P('M20 48V104M100 48V104M14 76H106V92H14Z', '#D9B68F') + P('M10 48L20 22H100L110 48Q102 60 93 48Q85 60 76 48Q68 60 60 48Q52 60 43 48Q35 60 26 48Q18 60 10 48Z', '#F08A7E') + C(36, 68, 9, '#F8A65B', 3) + C(56, 68, 9, '#A5D46F', 3) + C(78, 68, 9, '#E8665A', 3)],
    ['island', 'a tiny island', '#DFF1F8', () => P('M0 84H120V120H0Z', '#8FCBD0', 0) + P('M22 92C30 72 90 72 98 92Z', '#F3CFA0') + P('M58 78C62 58 56 48 62 36', 'none', 7) + P('M62 36C40 22 30 32 26 42C40 38 50 40 62 36C84 22 94 32 98 44C84 38 74 40 62 36C60 50 68 56 74 60C74 48 70 42 62 36Z', '#8CC383', 3)],
    ['snail', 'a snail', '#E6F4DA', () => P('M16 96C20 80 40 86 60 84L90 78C92 62 104 58 108 70C110 90 100 98 88 98Z', '#FBE0B8') + L('M100 62L98 46M106 62L112 48', INK, 4) + C(56, 66, 28, '#F5B6BF') + L('M56 66C62 60 70 66 66 74C58 84 42 76 42 62C44 48 62 44 74 54', INK, 4)],
    ['owl', 'an owl', '#DDE0F4', () => P('M60 18C92 18 96 50 92 84C84 110 36 110 28 84C24 50 28 18 60 18Z', '#C79F76') + P('M32 26L28 10L46 20ZM88 26L92 10L74 20Z', '#C79F76', 3) + E(60, 82, 20, 22, '#FBE9CB', 0) + C(44, 46, 15, '#fff', 3) + C(76, 46, 15, '#fff', 3) + C(45, 47, 6, INK, 0) + C(75, 47, 6, INK, 0) + P('M54 58H66L60 70Z', '#F8C04E', 3)],
    ['hedgehog', 'a hedgehog', '#F8E7D6', () => P('M18 92L14 78L22 74L16 60L28 58L26 44L40 46L44 32L56 40L66 30L72 44L86 44L84 60C100 66 112 80 110 88C104 96 90 98 80 98H24Z', '#A9805F') + P('M78 62C96 64 112 80 110 88C104 96 90 98 76 98C66 86 68 70 78 62Z', '#FBE0B8', 3) + eye(90, 78, 4) + C(111, 86, 5, INK, 0)],
    ['dragon', 'a small dragon', '#FDE4DF', () => P('M20 98C4 80 14 66 24 72C24 86 40 86 46 78C40 54 54 46 62 46C58 22 92 18 98 36C110 38 108 54 94 54L82 56C92 76 86 100 66 100Z', '#9AD5B8') + P('M50 62C26 62 22 40 30 28C42 40 56 42 62 52Z', '#FBE08A') + eye(84, 36, 4) + P('M62 36L58 26L68 30M66 100V108M50 100V108', 'none', 4) + L('M106 46l10 2M106 50l8 8', '#F08A7E', 4)],
    ['cat', 'a cat', '#FBE9F2', () => L('M88 92C112 90 106 62 98 56', INK, 13) + L('M88 92C112 90 106 62 98 56', '#F8B777', 7) + P('M36 104C34 78 46 64 62 64C80 64 90 80 88 104Z', '#F8B777') + P('M34 40L32 16L48 26H72L88 16L86 40C90 62 74 72 60 72C46 72 30 62 34 40Z', '#F8B777') + eye(48, 46, 5) + eye(72, 46, 5) + P('M56 55H64L60 60Z', INK, 0) + L('M44 30V36M60 28V36M76 30V36', '#D98A48', 4)],
    ['bear', 'a bear', '#E6F4DA', () => C(36, 32, 13, '#A9805F') + C(84, 32, 13, '#A9805F') + P('M28 108C24 84 40 72 60 72C80 72 96 84 92 108Z', '#A9805F') + C(60, 54, 32, '#B98E6B') + E(60, 66, 15, 11, '#F4E0C4', 3) + E(60, 61, 6, 4, INK, 0) + eye(47, 48, 4.5) + eye(73, 48, 4.5)],
    ['key', 'an old key', '#FFF1CF', () => `<g transform="rotate(-35 60 60)">${P('M50 52H108V64H100V76H90V64H82V72H74V64H50Z', '#F8C04E')}${C(34, 58, 22, '#F8C04E')}${C(34, 58, 9, '#FFF1CF')}</g>`],
    ['umbrella', 'an umbrella', '#DFF1F8', () => L('M60 20V94C60 108 42 108 42 96', INK, 6) + P('M10 66C12 30 40 20 60 20C80 20 108 30 110 66Q98 54 85 66Q72 54 60 66Q48 54 35 66Q22 54 10 66Z', '#F08A7E') + L('M60 22Q38 36 35 64M60 22Q82 36 85 64', INK, 3)],
    ['boat', 'a little boat', '#E3EDFA', () => P('M0 92H120V120H0Z', '#8FCBD0', 0) + P('M58 14V76', 'none', 5) + P('M62 18L100 70H62Z', '#fff') + P('M54 28L26 70H54Z', '#FBE9A6') + P('M14 76H106L92 100H28Z', '#E59A8C')],
    ['lantern', 'a lantern', '#DDE0F4', () => C(60, 66, 46, '#FFF1B8', 0, 'opacity=".8"') + P('M46 26Q60 6 74 26', 'none', 5) + P('M40 28H80L74 40H46Z', '#8C93A3') + P('M44 40H76L84 92H36Z', '#FFF9DF') + P('M34 92H86V102H34Z', '#8C93A3') + P('M60 58C74 72 68 86 60 86C52 86 46 72 60 58Z', '#F8A65B', 3)],
    ['kite', 'a kite', '#DFF1F8', () => L('M58 70C50 88 78 92 66 112', INK, 3) + P('M60 10L90 40L58 76L32 38Z', '#F5B6BF') + L('M60 10L58 76M32 38L90 40', INK, 3) + P('M58 90l-10-6v10zM58 90l10-6v10zM72 104l-9-6v10zM72 104l10-5v10z', '#FBE08A', 2)],
    ['teapot', 'a teapot', '#FBE9F2', () => L('M34 54C10 46 10 84 36 82', INK, 8) + P('M82 62C96 62 92 42 108 42L112 48C104 54 104 78 86 82Z', '#9AD5B8') + P('M32 50H86C94 80 82 98 76 100H42C36 98 24 80 32 50Z', '#9AD5B8') + P('M36 50C40 32 78 32 82 50Z', '#CDEFE0') + C(59, 30, 6, '#F08A7E', 3) + C(50, 74, 5, '#fff', 0) + C(66, 82, 5, '#fff', 0) + C(68, 66, 5, '#fff', 0)],
    ['treedoor', 'a door in a tree', '#E6F4DA', () => P('M26 112C38 80 36 50 30 8H92C84 50 84 84 96 112Z', '#B98E6B') + P('M46 104V72C46 50 76 50 76 72V104Z', '#F08A7E') + C(69, 82, 3.5, '#FFE48A', 2) + P('M54 68H68', 'none', 3)],
    ['fallingstar', 'a falling star', '#CFD2F0', () => L('M14 20L54 52M34 12L66 42M12 44L48 70', '#FFF9DF', 6) + P('M78 42L86 62L108 64L92 78L98 100L78 88L60 100L64 78L48 64L70 62Z', '#FFE48A')],
    ['letter', 'a letter with no name', '#FDE4DF', () => P('M14 34H106V94H14Z', '#FFFDF6') + P('M14 34L60 70L106 34M14 94L46 60M106 94L74 60', 'none', 4) + C(60, 72, 11, '#E8665A', 3)],
    ['footprints', 'big footprints', '#F4E6CB', () => [[30, 92, -12], [56, 62, 14], [84, 34, -10]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(.8)">${E(0, 6, 13, 17, '#8A684F', 0)}${[-13, -4, 5, 13].map((a, i) => E(a, -16 + Math.abs(a) * 0.3, 4, 6, '#8A684F', 0)).join('')}</g>`).join('')],
    ['egg', 'an egg that wobbles', '#FFF1CF', () => P('M20 100C30 84 90 84 100 100C90 112 30 112 20 100Z', '#E6BA8B') + L('M24 96l16 8M50 90l10 14M84 92l-12 12', '#A9805F', 4) + P('M62 24C86 28 94 90 60 94C28 92 38 24 62 24Z', '#CDEFE0') + C(52, 54, 5, '#F5B6BF', 0) + C(72, 66, 6, '#F5B6BF', 0) + C(54, 78, 4, '#F5B6BF', 0) + L('M20 50l-8 6M20 64l-10 2M102 50l8 6M102 64l10 2', INK, 4)],
    ['cloud', 'a cloud that came down', '#E3EDFA', () => L('M10 106H110', INK, 4) + P('M26 90C4 90 8 62 28 64C30 38 66 34 74 54C92 44 112 62 100 78C98 90 88 90 80 90Z', '#fff') + eye(46, 70, 4) + eye(68, 70, 4) + P('M52 78Q57 83 62 78', 'none', 3)]
  ].map(([id, name, bg, draw]) => ({ id, name, bg, draw }));
  const cardOf = id => CARDS.find(c => c.id === id);
  const cardArt = id => { const c = cardOf(id); return c ? svg(120, 120, `<rect width="120" height="120" fill="${c.bg}"/>` + c.draw(), c.name) : ''; };
  const SCENE_Q = [
    ['What is happening here?', 'Look at your first picture. Where are we? Who is there?'],
    ['Who comes round the corner?', 'What do they look like? What do they say?'],
    ['What goes wrong?', 'Something breaks, or gets lost, or gets stuck…'],
    ['How does it end?', 'All three pictures can be in it.']
  ];

  // ---- The screens ----
  let saving = 0;
  const keep = () => { clearTimeout(saving); saving = 0; if (ctx) ctx.save(); };   // typed words, kept now
  const soon = () => { if (!saving) saving = setTimeout(keep, 800); };             // or a moment from now
  window.addEventListener('pagehide', () => { if (saving) keep(); });
  let ctx = null, body = null, v = null;      // v: what is on screen now; gone when the child leaves
  const d = () => ctx.data;
  const tickets = () => Array.isArray(d().tickets) ? d().tickets : (d().tickets = []);
  const notebook = () => d().notebook && typeof d().notebook === 'object' && !Array.isArray(d().notebook) ? d().notebook : (d().notebook = {});
  const stories = () => Array.isArray(d().stories) ? d().stories : (d().stories = []);
  const done = id => Array.isArray(d().done) && d().done.includes(id);
  const hasTicket = id => tickets().includes(id) || done(id);
  const art = (cls, html) => { const e = ctx.el('div', cls); e.innerHTML = html; return e; };   // drawings only, never typed words
  const btn = (text, fn, cls) => { const b = ctx.choiceBtn(text, fn); if (cls) b.className += ' ' + cls; return b; };
  const row = (...kids) => { const r = ctx.el('div', 'explore-row'); r.append(...kids); return r; };
  const str = x => typeof x === 'string' ? x : '';

  // Each new screen starts here: credits, a way back, and the top of the page
  function screen(title, back, keepScroll) {
    const head = ctx.el('div', 'explore-head');
    if (back) { const b = btn(back[0], back[1], 'explore-back'); b.classList.add('ghost'); head.append(b); }
    head.append(ctx.el('p', 'bank', '🪙 ' + ctx.credits() + ' credits'));
    body.replaceChildren(head);
    if (title) body.append(ctx.el('p', 'question explore-title', title));
    const panel = body.closest('.panel');
    if (panel && !keepScroll) panel.scrollTop = 0;
  }
  const toMap = ['🗺️ Map', () => map()];

  function map() {
    v = { at: 'map' };
    ctx.at('');
    screen('Where shall we go?');
    const sea = ctx.el('div', 'explore-map');
    sea.append(art('explore-sea', `<svg viewBox="0 0 1000 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="1000" height="560" fill="#BFE6EA"/>`
      + many(46, i => L(`M${(rnd(i, 41) * 1000).toFixed(0)} ${(rnd(i, 42) * 560).toFixed(0)}q9-9 18 0t18 0`, '#E9F8F9', 4, `class="explore-drift" style="animation-delay:${-(i % 11)}s"`))
      + L('M170 160C300 60 380 220 500 150S740 60 840 170S860 330 780 400S560 330 490 410S260 480 170 400', '#F7A78E', 6, 'stroke-dasharray="2 17"')
      + G(330, 290, 0.55, cardOf('boat').draw(), 'bob') + '</svg>'));
    PLACES.forEach(p => {
      const b = ctx.el('button', 'explore-place explore-at-' + p.id);
      b.type = 'button';
      b.append(art('explore-island', island(p.id)), ctx.el('span', 'explore-name', p.name),
        ctx.el('span', 'explore-tag' + (hasTicket(p.id) ? ' on' : ''), done(p.id) ? '⭐ been here' : hasTicket(p.id) ? '🎫 yours' : '🎫 ' + TICKET + ' credits'));
      b.onclick = () => hasTicket(p.id) ? arrive(p) : ticket(p);
      sea.append(b);
    });
    body.append(sea);
    const walk = ctx.el('button', 'explore-door explore-walk'), book = ctx.el('button', 'explore-door');
    walk.type = book.type = 'button';
    walk.append(art('explore-doorArt', svg(150, 100, G(8, 22, 0.62, `<g transform="rotate(-10)">${cardFrame('cat')}</g>`) + G(42, 10, 0.62, cardFrame('key')) + G(78, 12, 0.62, `<g transform="rotate(10)">${cardFrame('island')}</g>`))), ctx.el('span', 'explore-name', 'Story walk' + (done('story') ? ' ⭐' : '')), ctx.el('span', 'explore-sub', 'Three pictures, and you tell the story. Free.'));
    walk.onclick = () => storyStart();
    book.append(art('explore-doorArt', svg(150, 100, P('M14 22C40 12 62 16 75 26C88 16 110 12 136 22V84C110 76 88 78 75 88C62 78 40 76 14 84Z', '#FFFDF6') + P('M75 26V88', 'none', 3) + G(44, 50, 0.24, A.frog()) + G(106, 50, 0.24, A.penguin()))), ctx.el('span', 'explore-name', 'My notebook'), ctx.el('span', 'explore-sub', 'What you saw, side by side.'));
    book.onclick = () => openNotebook();
    const doors = ctx.el('div', 'explore-doors');
    doors.append(walk, book);
    body.append(doors);
  }
  const cardFrame = id => `<rect x="-5" y="-5" width="130" height="130" rx="16" fill="${cardOf(id).bg}" stroke="${INK}" stroke-width="5"/>` + cardOf(id).draw();

  function ticket(p) {
    v = { at: 'ticket' };
    ctx.at('');
    screen('A ticket to: ' + p.name, toMap);
    const t = ctx.el('div', 'explore-ticket');
    t.append(art('explore-island', island(p.id)), ctx.el('p', 'explore-price', '🎫 ' + TICKET + ' credits'), ctx.el('p', '', 'You pay once. Then you can come back as often as you like.'));
    body.append(t);
    const short = TICKET - ctx.credits();
    if (short > 0) {
      body.append(ctx.el('p', 'explore-say tip', `You need ${short} more credit${short === 1 ? '' : 's'}. You can earn credits in the Learning center. This place will wait for you.`));
      body.append(row(btn('✏️ Story walk (free)', () => storyStart()), btn('🗺️ Back to the map', () => map(), 'ghost')));
      return;
    }
    body.append(row(btn('🎫 Get the ticket', () => {
      if (!hasTicket(p.id)) {
        tickets().push(p.id);                                 // first, so one save holds both the ticket and the payment
        if (!ctx.spend(TICKET)) { d().tickets = tickets().filter(x => x !== p.id); ticket(p); return; }
        ctx.blip(660, 0.12);
      }
      arrive(p);
    }), btn('Not now', () => map(), 'ghost')));
  }

  // 1. Arrive: four things to find
  function arrive(p) {
    const me = v = { at: 'arrive', found: [] };
    ctx.at(p.id, p.name);
    screen(p.name, toMap);
    const view = ctx.el('div', 'explore-scene');
    view.append(art('explore-pic', `<svg viewBox="0 0 1000 640" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${p.name}">${SCENES[p.id]('xs' + (++uid))}</svg>`));
    const fact = ctx.el('p', 'explore-fact', 'Find these four things in the picture. Tap a name for a clue.');
    fact.setAttribute('aria-live', 'polite');
    const chips = ctx.el('div', 'explore-chips');
    const next = btn('0 of 4 found', () => question(p, 0), 'explore-next');
    next.disabled = true;
    p.find.forEach(([name, x, y, text], i) => {
      const spot = ctx.el('button', 'explore-spot'), chip = ctx.el('button', 'explore-chip', name);
      spot.type = chip.type = 'button';
      spot.style.left = x / 10 + '%'; spot.style.top = y / 6.4 + '%';
      spot.setAttribute('aria-label', name);
      const tell = () => {
        if (!me.found.includes(i)) me.found.push(i);
        spot.classList.add('found'); chip.classList.add('found');
        chip.textContent = '✓ ' + name;
        fact.textContent = text;
        ctx.blip(520 + me.found.length * 90, 0.12);
        next.disabled = me.found.length < 4;
        next.textContent = me.found.length < 4 ? me.found.length + ' of 4 found' : 'Meet the animal ➜';
      };
      spot.onclick = tell;
      chip.onclick = () => {
        if (me.found.includes(i)) { tell(); return; }
        spot.classList.remove('clue'); void spot.offsetWidth; spot.classList.add('clue');   // start the ring again
        fact.textContent = 'Look where the ring is: ' + name + '.';
        ctx.blip(440, 0.08);
      };
      view.append(spot); chips.append(chip);
    });
    const side = ctx.el('div', 'explore-side'), visit = ctx.el('div', 'explore-visit');
    side.append(chips, fact, next); visit.append(view, side); body.append(visit);
  }

  // 2. The field notebook: guess first, then the true answer
  function question(p, i) {
    const Q = p.q[i], wrong = [];
    v = { at: 'question' };
    ctx.at(p.id, p.name + ' · ' + QUESTIONS[i]);
    screen('', toMap);
    const pic = art('explore-portrait', portrait(p, i));
    const dots = ctx.el('p', 'explore-dots', `${p.kind} · ${i + 1} of 4`);
    body.append(pic, dots);
    if (i === 0) body.append(ctx.el('p', 'explore-hello', p.hello));
    body.append(ctx.el('p', 'question', QUESTIONS[i]));
    const list = ctx.el('div', 'explore-choices');
    const say = ctx.el('p', 'explore-say', 'What do you think? Guess first.');
    say.setAttribute('aria-live', 'polite');
    const next = btn(i < 3 ? 'Next ➜' : 'Write in my notebook ➜', () => i < 3 ? question(p, i + 1) : lines(p), 'explore-next');
    next.disabled = true;
    ctx.shuffled([[Q.ok, null], ...Q.no]).forEach(([text, note]) => {
      const b = btn(text, () => {
        if (note) {
          wrong.push(text); b.disabled = true;
          say.textContent = 'Not this one. ' + note;
          if (wrong.length === 2) { say.textContent += ' So it is the last one. Tap it to see why.'; list.querySelector('button:not(:disabled)').classList.add('explore-ring'); }
          ctx.blip(300, 0.1);
          return;
        }
        list.querySelectorAll('button').forEach(x => { x.disabled = true; });
        b.classList.remove('explore-ring'); b.classList.add('explore-right');
        say.textContent = Q.say;
        say.classList.add('true');
        next.disabled = false;
        ctx.tried(!wrong.length);
        ctx.blip(880, 0.12);
      });
      list.append(b);
    });
    body.append(list, say, next);
  }

  // 3. Three lines of the child's own, all optional
  const LINES = [['notice', 'I notice…'], ['wonder', 'I wonder…'], ['remind', 'It reminds me of…']];
  function lines(p) {
    v = { at: 'lines' };
    ctx.at(p.id, p.name + ' · my lines');
    screen('My own words', toMap);
    body.append(art('explore-portrait small', portrait(p, 3)), ctx.el('p', '', 'Write a little, or say it out loud. You can skip any of them.'));
    const kept = notebook()[p.id] || {}, boxes = {};
    LINES.forEach(([k, label]) => {
      const l = ctx.el('label', 'explore-line'), t = ctx.el('textarea', 'answerBox');
      t.rows = 2; t.maxLength = MAX; t.value = str(kept[k]);
      l.append(ctx.el('span', '', label), t);
      boxes[k] = t;
      // kept as typed; saved when the child moves on from the box
      t.oninput = () => {
        const all = {};
        LINES.forEach(([n]) => { const s = boxes[n].value.slice(0, MAX); if (s) all[n] = s; });
        if (Object.keys(all).length) notebook()[p.id] = all; else delete notebook()[p.id];
        soon();
      };
      t.onchange = keep;
      body.append(l);
    });
    body.append(btn('Done ➜', () => finished(p), 'explore-next'));
  }

  function finished(p) {
    v = { at: 'done' };
    const first = ctx.finish(p.id, PAY, p.item);
    screen('You have been to: ' + p.name, toMap);
    const card = ctx.el('div', 'explore-ticket');
    const url = ctx.thumb(p.item);
    if (url) { const im = ctx.el('img', 'explore-thumb'); im.src = url; im.alt = p.thing; card.append(im); }
    else card.append(art('explore-island', island(p.id)));
    if (ctx.has(p.item)) card.append(ctx.el('p', 'explore-price', p.thing), ctx.el('p', '', 'It is in your bag. You can put it in a room.'));
    if (first) card.append(ctx.el('p', '', `You found four things and met the ${p.animal === 'fennec' ? 'fox' : p.animal}. +${PAY} credits.`));
    body.append(card, row(btn('📓 My notebook', () => openNotebook()), btn('🗺️ Where next?', () => map(), 'ghost')));
  }

  function openNotebook() {
    v = { at: 'notebook' };
    ctx.at('notebook', 'My notebook');
    screen('My notebook', toMap);
    const seen = PLACES.filter(p => done(p.id) || notebook()[p.id]);
    if (!seen.length) body.append(ctx.el('p', 'explore-say tip', 'Nothing here yet. Visit a place on the map, and its animal comes to live on this page.'));
    else {
      body.append(ctx.el('p', '', 'Look across. What is the same? What is different?'));
      const grid = ctx.el('div', 'explore-pages');
      seen.forEach(p => {
        const pg = ctx.el('section', 'explore-page'), kept = notebook()[p.id] || {};
        pg.append(art('explore-portrait small', portrait(p, 3)), ctx.el('h2', '', p.kind));
        if (done(p.id)) {
          const dl = ctx.el('dl');
          p.q.forEach((q, i) => dl.append(ctx.el('dt', '', SHORT[i]), ctx.el('dd', '', q.s)));
          pg.append(dl);
        }
        LINES.forEach(([k, label]) => { if (str(kept[k])) { const b = ctx.el('div', 'explore-mine'); b.append(ctx.el('b', '', label), ctx.el('p', '', kept[k])); pg.append(b); } });
        grid.append(pg);
      });
      body.append(grid);
    }
    const out = ctx.el('div', 'explore-out');
    out.append(art('explore-outArt', svg(200, 110, P('M0 84C50 66 140 66 200 84V110H0Z', '#A9D39F', 0) + G(50, 54, 0.9, P('M-26 4C-26-20 6-24 14-12C20-24 38-18 36-6L46 0L34 4C28 24-8 26-26 4Z', '#7FB6DE') + P('M-26 4L-46-4L-40 12Z', '#7FB6DE') + eye(24, -8, 3.5) + P('M-10 0C4-10 14 0 8 10C0 14-8 10-10 0Z', '#5F9BC6', 3)) + L('M44 74v12M52 74v12', INK, 3) + G(116, 88, 0.9, L('M-10 2L-16 12M0 2V13M8 2L15 12', INK, 3) + E(-12, 0, 9, 7, '#8A4B3A', 2.5) + C(2, 0, 5, '#8A4B3A', 2.5) + C(14, -2, 6, '#8A4B3A', 2.5)) + G(144, 34, 0.5, cardOf('cat').draw()))), ctx.el('p', '', 'Go outside and do the same four questions for a real animal: a bird, an ant, a pet.'));
    const ul = ctx.el('ul');
    QUESTIONS.forEach(q => ul.append(ctx.el('li', '', q)));
    out.append(ul);
    body.append(out);
  }

  // ---- Story walk ----
  function storyStart() {
    const deck = ctx.shuffled(CARDS.map(c => c.id));
    v = { at: 'story', cards: deck.slice(0, 3), rest: deck.slice(3), swapped: [false, false, false], words: ['', '', '', ''], name: '' };
    drawCards(true);
  }
  function drawCards(top) {
    const s = v;
    ctx.at('story', 'Story walk · three cards');
    screen('Here are your three pictures', toMap, !top);
    body.append(ctx.el('p', '', 'You tell the story. You can swap each picture once.'));
    const hand = ctx.el('div', 'explore-hand');
    s.cards.forEach((id, i) => {
      const c = ctx.el('div', 'explore-cardCol');
      const sw = btn(s.swapped[i] ? 'Swapped' : '🔄 Swap', () => { s.cards[i] = s.rest.shift(); s.swapped[i] = true; ctx.blip(600, 0.08); drawCards(); }, 'explore-swap');
      sw.disabled = s.swapped[i];
      c.append(art('explore-card', cardArt(id)), ctx.el('p', 'explore-cardName', cardOf(id).name), sw);
      hand.append(c);
    });
    body.append(hand, btn('Start the walk ➜', () => scene(0), 'explore-next'));
    const old = stories().filter(x => x && Array.isArray(x.cards));
    if (old.length) {
      body.append(ctx.el('p', 'topic', 'Stories you kept'));
      const shelf = ctx.el('div', 'explore-shelf');
      old.forEach(st => { const b = btn('', () => bookPage(st), 'explore-spine'); b.append(art('explore-mini', cardArt(st.cards[0])), ctx.el('span', '', str(st.name) || 'A story with no name')); shelf.append(b); });
      body.append(shelf);
    }
  }
  function scene(i) {
    const s = v;
    ctx.at('story', 'Story walk · ' + SCENE_Q[i][0]);
    screen('', [i ? '⬅ Back' : '⬅ Pictures', () => i ? scene(i - 1) : drawCards(true)]);
    const hand = ctx.el('div', 'explore-hand walk');
    s.cards.forEach((id, k) => hand.append(art('explore-card' + (i === 3 || k === i ? ' on' : ''), cardArt(id))));
    body.append(hand, ctx.el('p', 'explore-dots', `Part ${i + 1} of 4`), ctx.el('p', 'question', SCENE_Q[i][0]), ctx.el('p', '', SCENE_Q[i][1]), ctx.el('p', 'explore-say tip', '🗣️ Tell it out loud. Take all the time you like.'));
    const l = ctx.el('label', 'explore-line'), t = ctx.el('textarea', 'answerBox');
    t.rows = 3; t.maxLength = MAX; t.value = s.words[i];
    t.oninput = () => { s.words[i] = t.value.slice(0, MAX); };
    l.append(ctx.el('span', '', 'Type it too, if you want'), t);
    body.append(l, btn(i < 3 ? 'And then? ➜' : 'Name my story ➜', () => i < 3 ? scene(i + 1) : nameIt(), 'explore-next'));
  }
  function nameIt() {
    const s = v;
    ctx.at('story', 'Story walk · the name');
    screen('What is your story called?', ['⬅ Back', () => scene(3)]);
    const hand = ctx.el('div', 'explore-hand walk');
    s.cards.forEach(id => hand.append(art('explore-card on', cardArt(id))));
    const t = ctx.el('input', 'answerBox');
    t.type = 'text'; t.maxLength = 80; t.value = s.name; t.setAttribute('aria-label', 'The name of your story');
    t.oninput = () => { s.name = t.value.slice(0, 80); };
    body.append(hand, t, btn('Make it a book ➜', () => {
      const st = { name: s.name, cards: s.cards.slice(), words: s.words.slice() };
      d().stories = [st, ...stories()].slice(0, KEEP_STORIES);
      ctx.save();
      const first = ctx.finish('story', PAY, 'storybook');
      if (!first) ctx.blip(880, 0.14);
      bookPage(st, true, first);
    }, 'explore-next'));
  }
  function bookPage(st, fresh, first) {
    v = { at: 'book' };
    ctx.at('story', 'Story walk · the book');
    screen('', fresh ? toMap : ['⬅ Stories', () => storyStart()]);
    const words = Array.isArray(st.words) ? st.words : [];
    const book = ctx.el('div', 'explore-book');
    book.append(ctx.el('h2', '', str(st.name) || 'A story with no name'));
    const pages = ctx.el('div', 'explore-leaves');
    SCENE_Q.forEach((q, i) => {
      const pg = ctx.el('div', 'explore-leaf'), pics = ctx.el('div', 'explore-leafPics');
      (i < 3 ? [st.cards[i]] : st.cards).forEach(id => pics.append(art('explore-mini', cardArt(id))));
      pg.append(pics, str(words[i]) ? ctx.el('p', 'explore-words', words[i]) : ctx.el('p', 'explore-told', 'This part was told out loud.'));
      pages.append(pg);
    });
    book.append(pages);
    body.append(book);
    if (first) {
      const url = ctx.thumb('storybook');
      if (url) { const im = ctx.el('img', 'explore-thumb'); im.src = url; im.alt = 'A story book'; body.append(im); }
      body.append(ctx.el('p', '', `You told a whole story, from start to end. +${PAY} credits${ctx.has('storybook') ? ', and a story book for your bag.' : '.'}`));
    }
    if (fresh) body.append(ctx.el('p', 'explore-say tip', 'Tell it to someone now. Then draw the best moment on paper.'));
    body.append(row(btn('✨ A new story', () => storyStart()), btn('🗺️ Map', () => map(), 'ghost')));
  }

  Sections.world = {
    open(b, c) { body = b; ctx = c; b.classList.add('explore-wide'); map(); },
    leave() { if (saving) keep(); if (body) body.classList.remove('explore-wide'); ctx = body = v = null; }
  };
})();

/* Sources for the facts (looked up 1 January 2027).
   Opened and read, through a page reader (long pages only in part):
   - Common frog: https://en.wikipedia.org/wiki/Common_frog
   - Scarlet macaw: https://en.wikipedia.org/wiki/Scarlet_macaw
   - Giraffe: https://en.wikipedia.org/wiki/Giraffe
   - Humpback whale: https://en.wikipedia.org/wiki/Humpback_whale
   - Emperor penguin: https://en.wikipedia.org/wiki/Emperor_penguin
   - Fennec fox: https://en.wikipedia.org/wiki/Fennec_fox
   - Gerridae (pond skaters): https://en.wikipedia.org/wiki/Gerridae
   - Nymphaeaceae (water lilies): https://en.wikipedia.org/wiki/Nymphaeaceae
   - Morpho (butterfly): https://en.wikipedia.org/wiki/Morpho_(butterfly)
   - Coral: https://en.wikipedia.org/wiki/Coral
   - Amphiprioninae (clownfish): https://en.wikipedia.org/wiki/Amphiprioninae
   - Sea turtle: https://en.wikipedia.org/wiki/Sea_turtle
   - Iceberg: https://en.wikipedia.org/wiki/Iceberg
   - Aurora: https://en.wikipedia.org/wiki/Aurora
   - Milky Way: https://en.wikipedia.org/wiki/Milky_Way
   Only seen in search results (titles and short extracts, page not opened):
   - Tadpoles to frogs, weeks: https://www.woodlandtrust.org.uk/blog/2019/04/when-do-frogs-spawn-and-how-to-spot-them/
   - Few frogs care for their young: https://pmc.ncbi.nlm.nih.gov/articles/PMC7616154
   - Tadpoles learn the smell of danger: https://pmc.ncbi.nlm.nih.gov/articles/PMC2605805
   - Dragonfly larvae: https://mdc.mo.gov/discover-nature/field-guide/dragonfly-larvae
   - Macaw parents and learning: https://www.snexplores.org/article/helping-cause-macaws
   - Leafcutter ants: https://reed.edu/biology/professors/srenn/pages/teaching/web_2010/ec_ant_site_FINAL/index.html
   - Sloth fur and algae: https://www.nationalgeographic.com/animals/article/sloth-poop-moth-relationship
   - Baby giraffes: https://giraffeconservation.org/facts-about-giraffe/faqs-about-baby-giraffe/ and https://ielc.libguides.com/sdzg/factsheets/giraffes/reproduction
   - Young giraffes leaving, a study of 137 calves: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9291750/
   - Termite mounds of mud and spit: https://www.scientificamerican.com/article/secret-lives-of-animals/
   - Elephant ears, zebra stripes: https://www.discoverwildlife.com/animal-facts/facts-about-animals
   - Humpback births outside warm water: https://connectsci.au/news/news-parent/2117/Assumptions-about-humpback-breeding-blown-out-of
   - Humpback calves and mothers, about one year: https://link.springer.com/article/10.1007/s00265-025-03575-7
   - Humpback songs pass between males: https://news.uq.edu.au/2022-07-01-whales-learn-songs-each-other-cultural-deep-dive
   - Octopus hearts: https://www.livescience.com/how-many-hearts-does-an-octopus-have
   - Emperor chicks' year: https://www.antarctica.gov.au/about-antarctica/animals/penguins/emperor-penguin/breeding-cycle/
   - Young emperors' first swims: https://www.whoi.edu/press-room/news-release/emperor-penguins-first-journey-to-sea
   - Weddell seal: https://www.antarctica.gov.au/about-antarctica/animals/seals/weddell-seal/
   - Fennec pups and play: https://animaldiversity.org/accounts/Vulpes_zerda/ and https://ielc.libguides.com/sdzg/factsheets/fennec-fox/reproduction
   - Camel humps: https://www.nhm.ac.uk/discover/how-do-camels-survive-in-deserts.html
   - Scorpions glow: https://www.nationalgeographic.com/science/article/why-do-scorpions-glow-in-the-dark-and-could-their-whole-bodies-be-one-big-eye
   - Wind and dunes: https://link.springer.com/chapter/10.1007/978-3-031-18923-4_11
*/
