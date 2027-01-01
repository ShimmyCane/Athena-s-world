// Athena's world V3: more things for ITEMS, in the same chunky cartoon style.
// Classic script, loaded after models.js. Same rules as there: floor things stand on y = 0,
// wall things have their back flat at z = 0 and face +z.
// Moving things: animate(obj, seconds) moves only the inner groups kept in obj.userData.parts.
(function () {
  if (!window.Toon || !window.ITEMS) return;
  const { C, INK, add, box, cyl, ball, cone, dome, ring, prism, G } = window.Toon;
  const PI = Math.PI, TAU = PI * 2;
  const BOARD = 0x5F8F7C, SYRUP = 0xC9783F, CAKE = 0xF3C98B, NIGHT = 0x55546E, LEMON = 0xFBDD6B, MACAW = 0xEF6A5E;
  const FLAT = { outline: false };

  // ---- Small helpers ----
  // A ball with fewer faces, for small parts
  const bead = (p, r, c, x, y, z, o) => add(p, r > 0.08 ? new THREE.SphereGeometry(r, 12, 9) : new THREE.SphereGeometry(r, 8, 6), c, x, y, z, o);
  // A round stick from a to b (r0 at a, r1 at b)
  function limb(p, a, b, r0, r1, c, o) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
    const m = cyl(p, r1, r0, d.length(), c, 0, 0, 0, Object.assign({ seg: 10 }, o));
    m.position.copy(A).add(B).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    return m;
  }
  // A bent wire through points
  function wire(p, pts, r, c, x, y, z, o) {
    const curve = new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(q[0], q[1], q[2] || 0)));
    return add(p, new THREE.TubeGeometry(curve, pts.length * 5, r, 6), c, x, y, z, Object.assign({ outline: false }, o));
  }
  function group(parent, x, y, z, ry) {
    const g = G();
    g.position.set(x || 0, y || 0, z || 0);
    if (ry) g.rotation.y = ry;
    parent.add(g);
    return g;
  }
  // Blades of grass in a ring
  function grass(p, n, r, h) {
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU + 0.3;
      cone(p, 0.13, h * (0.75 + (i % 3) * 0.2), i % 2 ? C.leaf : C.darkleaf, Math.cos(a) * r, h * 0.4, Math.sin(a) * r, { seg: 5, out: 0.04, rz: -Math.cos(a) * 0.35, rx: Math.sin(a) * 0.35 });
    }
  }
  // A strawberry, point up (or lying, with o)
  function strawberry(p, s, x, y, z, tipped) {
    const g = group(p, x, y, z);
    if (tipped) g.rotation.set(tipped[0], tipped[1], tipped[2]);
    g.scale.setScalar(s);
    bead(g, 0.3, C.red, 0, 0.22, 0, { sy: 0.8 });
    cone(g, 0.27, 0.42, C.red, 0, 0.47, 0, { seg: 14 });
    for (let i = 0; i < 5; i++) { const a = i * TAU / 5; bead(g, 0.035, C.butter, Math.cos(a) * 0.28, 0.33, Math.sin(a) * 0.28, FLAT); }
    cone(g, 0.3, 0.12, C.darkleaf, 0, 0.0, 0, { seg: 5, rx: PI, outline: false });
    return g;
  }

  // ---- Painted boards: one canvas and one texture each, kept for good, so nothing needs freeing ----
  function painted() {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 512;                 // a square picture, stretched over the board
    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 4;
    return { canvas, tex, mat: new THREE.MeshBasicMaterial({ map: tex }), key: null };
  }
  function board(p, paint, w, h, z, y) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), paint.mat);
    m.position.set(0, y || 0, z);
    p.add(m);
    return m;
  }

  // ---- On the wall ----
  // A framed bit of music: five lines, a treble clef, four notes
  function framedsong() {
    const g = G(), gap = 0.2, z = 0.27;
    box(g, 2.8, 2.0, 0.2, C.purple, 0, 0, 0.1);
    box(g, 2.4, 1.6, 0.08, C.white, 0, 0, 0.21, FLAT);
    for (let i = -2; i <= 2; i++) box(g, 2.16, 0.03, 0.02, INK, 0, i * gap, 0.26, FLAT);
    box(g, 0.04, gap * 4 + 0.03, 0.02, INK, 1.065, 0, 0.265, FLAT);
    wire(g, [[0, -0.3], [-0.1, -0.2], [0, -0.07], [0.15, -0.2], [0.02, -0.41], [-0.2, -0.24], [-0.12, 0.06], [0.08, 0.3], [0.1, 0.52], [0.01, 0.6], [-0.06, 0.38], [0.02, -0.1], [0.08, -0.53], [0, -0.66], [-0.1, -0.58]], 0.034, INK, -0.84, 0, z);
    const head = (x, y, c) => bead(g, 0.14, c, x, y, z + 0.03, { sx: 1.15, sy: 0.85, sz: 0.5, rz: 0.35, out: 0.035 });
    const stem = (x, y0, y1) => box(g, 0.045, Math.abs(y1 - y0), 0.04, INK, x, (y0 + y1) / 2, z, FLAT);
    head(-0.38, -gap, C.coral); stem(-0.24, -gap, 0.45);                      // low: stem up, on the right
    head(0.02, -gap * 1.5, C.blue); stem(0.16, -gap * 1.5, 0.42);             // a joined pair
    head(0.4, -gap * 0.5, C.blue); stem(0.54, -gap * 0.5, 0.52);
    box(g, 0.43, 0.1, 0.05, INK, 0.35, 0.47, z, { rz: 0.25, outline: false });
    head(0.84, gap, C.leaf); stem(0.7, gap, -0.45);                            // high: stem down, on the left
    return g;
  }

  // A chalkboard: 27 + 15 = 42, with the little carried 1. Digits are drawn as chalk lines, no font needed.
  const CHALK = {                                       // points in a box 1 wide, 1.5 high, y down
    0: [[0.5, 0], [0.1, 0.4], [0.1, 1.1], [0.5, 1.5], [0.9, 1.1], [0.9, 0.4], [0.5, 0]],
    1: [[0.25, 0.3], [0.55, 0], [0.55, 1.5]],
    2: [[0.08, 0.35], [0.3, 0.03], [0.72, 0.03], [0.9, 0.38], [0.7, 0.8], [0.08, 1.5], [0.95, 1.5]],
    4: [[0.7, 1.5], [0.7, 0], [0.05, 1.02], [0.98, 1.02]],
    5: [[0.88, 0], [0.2, 0], [0.13, 0.65], [0.55, 0.55], [0.9, 0.85], [0.85, 1.25], [0.5, 1.5], [0.08, 1.32]],
    7: [[0.06, 0], [0.94, 0], [0.4, 1.5]],
    '+': [[0.5, 0.35], [0.5, 1.15], null, [0.1, 0.75], [0.9, 0.75]]
  };
  let chalk = null;
  function chalkPaint() {
    if (chalk) return chalk;
    chalk = painted();
    const c = chalk.canvas.getContext('2d');
    if (!c) return chalk;
    c.fillStyle = '#5F8F7C'; c.fillRect(0, 0, 512, 512);
    c.fillStyle = 'rgba(255,255,255,.07)';
    c.beginPath(); c.ellipse(150, 380, 190, 60, -0.4, 0, TAU); c.ellipse(390, 110, 150, 50, -0.4, 0, TAU); c.fill();
    c.lineCap = c.lineJoin = 'round';
    const sx = 1 / 1.3;                                 // the board is 1.3 times as wide as high
    const draw = (ch, x, y, s, color, w) => {
      c.strokeStyle = color; c.lineWidth = w;
      c.beginPath();
      let pen = false;
      CHALK[ch].forEach(q => {
        if (!q) { pen = false; return; }
        const X = x + q[0] * s * sx, Y = y + q[1] * s;
        if (pen) c.lineTo(X, Y); else c.moveTo(X, Y);
        pen = true;
      });
      c.stroke();
    };
    const W = '#FFFDF7', tens = 205, ones = 325, s = 84;
    draw('1', tens + 14, 20, 36, '#FBE9A6', 11);         // the carried 1, over the tens
    draw('2', tens, 84, s, W, 17); draw('7', ones, 84, s, W, 17);
    draw('+', 92, 218, s, W, 17);
    draw('1', tens, 218, s, W, 17); draw('5', ones, 218, s, W, 17);
    c.beginPath(); c.moveTo(80, 352); c.lineTo(420, 352); c.stroke();
    draw('4', tens, 372, 74, '#F7B8CF', 16); draw('2', ones, 372, 74, '#F7B8CF', 16);
    chalk.tex.needsUpdate = true;
    return chalk;
  }
  function chalkboard() {
    const g = G();
    box(g, 2.9, 2.3, 0.18, C.wood, 0, 0, 0.09);
    box(g, 2.6, 2.0, 0.04, BOARD, 0, 0, 0.19, FLAT);
    board(g, chalkPaint(), 2.6, 2.0, 0.215);
    box(g, 2.7, 0.14, 0.42, C.darkwood, 0, -1.16, 0.28);                        // tray
    box(g, 0.55, 0.2, 0.24, C.coral, 0.98, -1.0, 0.32, { out: 0.04 });          // rubber
    [[-0.8, C.white], [-0.35, C.butter]].forEach(([x, c]) => cyl(g, 0.06, 0.06, 0.34, c, x, -1.03, 0.34, { rz: PI / 2, seg: 8, out: 0.03 }));
    return g;
  }

  // The child's own drawing. The saved data is checked here, because it may come from an old or broken save.
  const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
  const num = (v, lo, hi) => typeof v === 'number' && isFinite(v) ? Math.min(hi, Math.max(lo, v)) : null;
  function cleanDrawing(d) {
    if (!d || typeof d !== 'object') return null;
    const ok = v => typeof v === 'number' && v >= 16 && v <= 4096;
    if (!ok(d.w) || !ok(d.h)) return null;
    const out = { w: d.w, h: d.h, bg: HEX.test(d.bg) ? d.bg : '#FFFDF7', strokes: [] };
    (Array.isArray(d.strokes) ? d.strokes.slice(0, 3000) : []).forEach(s => {
      if (!s || !HEX.test(s.c) || !Array.isArray(s.p)) return;
      const p = [];
      for (let i = 0; i + 1 < s.p.length && i < 20000; i += 2) {
        const x = num(s.p[i], -d.w, 2 * d.w), y = num(s.p[i + 1], -d.h, 2 * d.h);
        if (x !== null && y !== null) p.push(x, y);
      }
      if (p.length) out.strokes.push({ c: s.c, s: num(s.s, 1, Math.max(d.w, d.h)) || 4, p });
    });
    return out;
  }
  let mine = null;
  function myPaint() {
    let d = null;
    try { d = cleanDrawing(window.MY_DRAWING); } catch (e) { d = null; }
    // The frame takes the shape of the drawing, within reason
    const ratio = d ? Math.min(1.7, Math.max(0.7, d.w / d.h)) : 1.3;
    if (!mine) mine = painted();
    const key = d ? JSON.stringify(d) : 'blank';
    if (key === mine.key) return { paint: mine, ratio };
    mine.key = key;
    const c = mine.canvas.getContext('2d');
    if (c) {
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.fillStyle = d ? d.bg : '#FFFDF7';
      c.fillRect(0, 0, 512, 512);
      // Units: the paper is `ratio` wide and 1 high
      const ux = 512 / ratio, uy = 512;
      c.lineCap = c.lineJoin = 'round';
      if (d) {
        const k = Math.min(ratio / d.w, 1 / d.h);
        c.setTransform(k * ux, 0, 0, k * uy, (ratio - d.w * k) / 2 * ux, (1 - d.h * k) / 2 * uy);
        c.beginPath(); c.rect(0, 0, d.w, d.h); c.clip();
        d.strokes.forEach(s => {
          c.strokeStyle = c.fillStyle = s.c;
          c.lineWidth = s.s;
          c.beginPath();
          if (s.p.length === 2) { c.arc(s.p[0], s.p[1], s.s / 2, 0, TAU); c.fill(); return; }
          c.moveTo(s.p[0], s.p[1]);
          for (let i = 2; i < s.p.length; i += 2) c.lineTo(s.p[i], s.p[i + 1]);
          c.stroke();
        });
      } else {                                           // nothing drawn yet: clean paper, a small heart
        c.setTransform(ux / 100, 0, 0, uy / 100, 256, 256);
        c.fillStyle = '#F7B8CF'; c.strokeStyle = '#3b3a4a'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(0, 11);
        c.bezierCurveTo(-22, -3, -11, -19, 0, -7); c.bezierCurveTo(11, -19, 22, -3, 0, 11);
        c.closePath(); c.fill(); c.stroke();
      }
    }
    mine.tex.needsUpdate = true;
    return { paint: mine, ratio };
  }
  function mydrawing() {
    const g = G(), { paint, ratio } = myPaint();
    const w = ratio >= 1.15 ? 2.3 : 2.0 * ratio, h = w / ratio, e = 0.24;
    box(g, w + 0.1, h + 0.1, 0.1, C.white, 0, 0, 0.06, FLAT);
    board(g, paint, w, h, 0.125);
    [-1, 1].forEach(s => {
      box(g, w + e * 2, e, 0.26, C.wood, 0, s * (h + e) / 2, 0.13);
      box(g, e, h, 0.26, C.wood, s * (w + e) / 2, 0, 0.13);
      [-1, 1].forEach(t => bead(g, 0.1, C.gold, s * (w + e) / 2, t * (h + e) / 2, 0.27, { sz: 0.5, out: 0.03 }));
    });
    return g;
  }

  // ---- Floor things that keep still ----
  function cakestand() {
    const g = G();
    cyl(g, 0.5, 0.85, 0.25, C.mint, 0, 0.13, 0);
    cyl(g, 0.16, 0.26, 0.75, C.mint, 0, 0.6, 0, { seg: 12 });
    cyl(g, 1.6, 1.45, 0.18, C.mint, 0, 1.05, 0, { seg: 28 });
    const off = [[0, 0], [0.07, 0.04], [-0.06, 0.05], [0.04, -0.06], [-0.02, 0.02]];
    off.forEach(([x, z], i) => {
      const r = 1.06 - i * 0.05, y = 1.28 + i * 0.27;
      cyl(g, r, r, 0.22, CAKE, x, y, z, { seg: 26 });
      cyl(g, r - 0.1, r - 0.1, 0.04, SYRUP, x, y + 0.115, z, { seg: 26, outline: false });
    });
    cyl(g, 0.7, 0.74, 0.08, SYRUP, 0, 2.53, 0, FLAT);                           // syrup, running down
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.35, l = 0.45 + (i % 3) * 0.22; limb(g, [Math.cos(a) * 0.9, 2.5, Math.sin(a) * 0.9], [Math.cos(a) * 0.99, 2.5 - l, Math.sin(a) * 0.99], 0.09, 0.11, SYRUP, FLAT); bead(g, 0.12, SYRUP, Math.cos(a) * 0.99, 2.5 - l, Math.sin(a) * 0.99, FLAT); bead(g, 0.1, SYRUP, Math.cos(a) * 0.88, 2.51, Math.sin(a) * 0.88, { sy: 0.6, outline: false }); }
    for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + 0.6; strawberry(g, 0.9, Math.cos(a) * 0.36, 2.58, Math.sin(a) * 0.36); }
    strawberry(g, 1.0, 0, 2.95, 0);
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.1; strawberry(g, 0.62, Math.cos(a) * 1.32, 1.16, Math.sin(a) * 1.32); }
    return g;
  }
  function birdhouse() {
    const g = G();
    dome(g, 0.85, C.leaf, 0, 0, 0, { sy: 0.3 });
    grass(g, 7, 0.6, 0.6);
    cyl(g, 0.15, 0.18, 2.5, C.darkwood, 0, 1.3, 0, { seg: 10 });
    const h = group(g, 0, 2.5, 0, PI / 4);
    box(h, 1.9, 0.16, 1.9, C.darkwood, 0, 0, 0);
    box(h, 1.4, 1.3, 1.4, C.sky, 0, 0.72, 0);
    prism(h, 1.4, 0.75, 1.38, C.sky, 0, 1.36, 0, { ry: PI / 2 });
    [-1, 1].forEach(s => box(h, 1.35, 0.16, 1.95, C.coral, s * 0.5, 1.76, 0, { rz: -s * 0.82 }));
    [1, -1].forEach(s => {                                                       // a round door on both ends
      cyl(h, 0.38, 0.38, 0.06, C.white, 0, 0.92, s * 0.72, { rx: PI / 2, out: 0.04 });
      cyl(h, 0.28, 0.28, 0.06, INK, 0, 0.92, s * 0.75, { rx: PI / 2, outline: false });
      cyl(h, 0.06, 0.06, 0.5, C.darkwood, 0, 0.4, s * 0.92, { rx: PI / 2, seg: 8, out: 0.04 });
    });
    const b = group(h, 0, 2.28, 0.3);                                            // a small bird on the roof
    bead(b, 0.34, C.butter, 0, 0.28, 0, { sz: 1.2 });
    bead(b, 0.25, C.butter, 0, 0.66, 0.2);
    cone(b, 0.1, 0.24, C.orange, 0, 0.64, 0.5, { rx: PI / 2, seg: 8, out: 0.04 });
    [-1, 1].forEach(s => { bead(b, 0.05, INK, s * 0.15, 0.73, 0.38, FLAT); bead(b, 0.2, C.gold, s * 0.3, 0.3, -0.05, { sx: 0.4, sz: 1.3, out: 0.04 }); });
    box(b, 0.2, 0.08, 0.45, C.gold, 0, 0.34, -0.5, { rx: 0.4, out: 0.04 });
    return g;
  }
  // The dark patches and seams of a football (a cut-corner icosahedron), lying on a ball of radius r
  function ballPatches(r) {
    const f = (1 + Math.sqrt(5)) / 2, V = [];
    [-1, 1].forEach(a => [-f, f].forEach(b => { V.push(new THREE.Vector3(0, a, b), new THREE.Vector3(a, b, 0), new THREE.Vector3(b, 0, a)); }));
    V.forEach(v => v.normalize());
    const pos = [];
    const near = v => V.filter(u => u !== v && u.dot(v) > 0.4);
    const mix = (a, b, t) => a.clone().lerp(b, t);
    const tri = (a, b, c) => {                                                   // wound to face outwards
      const out = b.clone().sub(a).cross(c.clone().sub(a)).dot(a) > 0;
      (out ? [a, b, c] : [a, c, b]).forEach(q => { const n = q.clone().normalize().multiplyScalar(r); pos.push(n.x, n.y, n.z); });
    };
    const split = (a, b, c, n) => { if (!n) return tri(a, b, c); const ab = mix(a, b, 0.5), bc = mix(b, c, 0.5), ca = mix(c, a, 0.5); split(a, ab, ca, n - 1); split(ab, b, bc, n - 1); split(ca, bc, c, n - 1); split(ab, bc, ca, n - 1); };
    V.forEach(v => {
      const ns = near(v), e1 = ns[0].clone().sub(v.clone().multiplyScalar(ns[0].dot(v))).normalize(), e2 = v.clone().cross(e1);
      ns.sort((a, b) => Math.atan2(a.dot(e2), a.dot(e1)) - Math.atan2(b.dot(e2), b.dot(e1)));
      const corner = ns.map(u => mix(v, u, 1 / 3));
      const mid = corner.reduce((s, q) => s.add(q), new THREE.Vector3()).multiplyScalar(0.2);
      corner.forEach((q, i) => split(mid, q, corner[(i + 1) % 5], 2));
      ns.forEach(u => {                                                          // the seam to the next patch
        if (V.indexOf(u) < V.indexOf(v)) return;
        const side = v.clone().cross(u).normalize().multiplyScalar(0.022);
        for (let k = 0; k < 4; k++) {
          const a = mix(v, u, 1 / 3 + k / 12), b = mix(v, u, 1 / 3 + (k + 1) / 12);
          tri(a.clone().add(side), a.clone().sub(side), b.clone().add(side));
          tri(b.clone().add(side), a.clone().sub(side), b.clone().sub(side));
        }
      });
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map(v => v / r), 3));
    return geo;
  }
  function soccerball() {
    const g = G();
    cyl(g, 1.25, 1.35, 0.22, C.leaf, 0, 0.11, 0, { seg: 24 });
    grass(g, 11, 1.02, 0.6);
    const b = group(g, 0, 1.38, 0);
    b.rotation.set(0.35, 0.5, 0.15);
    add(b, new THREE.SphereGeometry(1.2, 28, 20), C.white, 0, 0, 0);
    add(b, ballPatches(1.215), NIGHT, 0, 0, 0, FLAT);
    return g;
  }
  function drum() {
    const g = G(), r = 1.25, lo = 0.42, hi = 1.88;
    for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + 0.5; bead(g, 0.2, C.darkwood, Math.cos(a) * 1.0, 0.2, Math.sin(a) * 1.0); }
    cyl(g, r, r, 1.5, C.coral, 0, 1.15, 0, { seg: 28 });
    [lo, hi].forEach(y => cyl(g, r + 0.12, r + 0.12, 0.26, C.butter, 0, y, 0, { seg: 28 }));
    cyl(g, r - 0.02, r - 0.02, 0.06, C.white, 0, 2.03, 0, { seg: 28, outline: false });
    const n = 8, at = (k, y) => [Math.cos(k * TAU / n) * (r + 0.05), y, Math.sin(k * TAU / n) * (r + 0.05)];
    for (let i = 0; i < n; i++) {                                                // the zigzag cord
      limb(g, at(i, lo + 0.1), at(i + 0.5, hi - 0.1), 0.05, 0.05, C.white, { outline: false, seg: 6 });
      limb(g, at(i + 0.5, hi - 0.1), at(i + 1, lo + 0.1), 0.05, 0.05, C.white, { outline: false, seg: 6 });
    }
    [[[-1.1, 2.18, 0.75], [0.85, 2.42, -0.5]], [[0.95, 2.18, 0.8], [-0.7, 2.62, -0.55]]].forEach(([a, b]) => { // two sticks, crossed
      limb(g, a, b, 0.09, 0.07, C.wood, { out: 0.045 });
      bead(g, 0.17, C.wood, b[0], b[1], b[2], { out: 0.05 });
    });
    return g;
  }
  function easel() {
    const g = G(), e = group(g, 0, 0, 0, PI / 4);
    limb(e, [-1.05, 0, 0.55], [-0.2, 3.75, -0.25], 0.11, 0.1, C.darkwood);
    limb(e, [1.05, 0, 0.55], [0.2, 3.75, -0.25], 0.11, 0.1, C.darkwood);
    limb(e, [0, 0, -1.3], [0, 3.6, -0.35], 0.11, 0.1, C.darkwood);
    const t = group(e, 0, 1.25, 0.42);
    t.rotation.x = -0.21;
    box(t, 2.5, 0.16, 0.5, C.wood, 0, 0, 0.05);                                  // the ledge
    box(t, 2.3, 1.75, 0.14, C.white, 0, 0.97, 0);
    const P = (w, h, c, x, y, z) => box(t, w, h, 0.03, c, x, y, z, FLAT);
    P(2.06, 1.52, C.sky, 0, 0.97, 0.075);                                        // the painting: sun, hills, a house
    P(2.06, 0.5, C.leaf, 0, 0.46, 0.085);
    bead(t, 0.5, C.sage, -0.5, 0.68, 0.08, { sx: 1.05, sy: 0.55, sz: 0.06, outline: false });
    bead(t, 0.24, C.gold, -0.62, 1.4, 0.1, { sz: 0.2, outline: false });
    P(0.56, 0.5, C.butter, 0.45, 0.82, 0.11);
    cone(t, 0.48, 0.4, C.coral, 0.45, 1.26, 0.11, { seg: 3, sz: 0.06, outline: false });
    P(0.16, 0.3, C.darkwood, 0.45, 0.72, 0.125);
    [[-0.75, C.coral], [-0.2, C.blue], [0.35, C.butter]].forEach(([x, c]) => { cyl(t, 0.14, 0.14, 0.22, C.white, x, 0.18, 0.22, { seg: 10, out: 0.04 }); cyl(t, 0.12, 0.12, 0.05, c, x, 0.3, 0.22, { seg: 10, outline: false }); });
    limb(t, [0.65, 0.14, 0.24], [1.15, 0.14, 0.24], 0.04, 0.04, C.coral, { out: 0.03, seg: 6 });
    return g;
  }
  // A slice of lemon, flat, facing +z
  function slice(p, r, x, y, z, ry) {
    const s = group(p, x, y, z, ry);
    cyl(s, r, r, 0.1, LEMON, 0, 0, 0, { rx: PI / 2, out: 0.04 });
    cyl(s, r * 0.84, r * 0.84, 0.03, C.white, 0, 0, 0.05, { rx: PI / 2, outline: false });
    for (let i = 0; i < 6; i++) { const w = group(s, 0, 0, 0.07); w.rotation.z = i * TAU / 6; add(w, new THREE.CircleGeometry(r * 0.68, 6, PI / 2 - 0.42, 0.84), C.gold, 0, r * 0.08, 0.005, FLAT); }
    return s;
  }
  function lemon(p, s, x, y, z, ry) {
    const l = group(p, x, y, z, ry);
    l.scale.setScalar(s);
    bead(l, 0.3, LEMON, 0, 0, 0, { sx: 1.2 });
    [-1, 1].forEach(k => bead(l, 0.1, LEMON, k * 0.36, 0, 0, FLAT));
  }
  function lemonade() {
    const g = G();
    box(g, 3.0, 1.6, 1.5, C.butter, 0, 0.8, 0);
    for (let i = -3; i <= 3; i += 2) box(g, 0.38, 1.5, 1.54, C.white, i * 0.41, 0.8, 0, FLAT);
    box(g, 3.4, 0.2, 1.9, C.wood, 0, 1.7, 0);
    slice(g, 0.56, 0, 0.85, 0.82, 0); slice(g, 0.5, 1.56, 0.85, 0, PI / 2); slice(g, 0.5, -1.56, 0.85, 0, -PI / 2);
    [[-1.5, -0.7], [1.5, -0.7], [-1.5, 0.7], [1.5, 0.7]].forEach(([x, z]) => cyl(g, 0.09, 0.09, 2.4, C.white, x, 3.0, z, { seg: 8 }));
    [-1, 1].forEach(s => {                                                       // the striped roof
      for (let i = 0; i < 7; i++) box(g, 0.52, 0.14, 1.35, i % 2 ? C.white : LEMON, (i - 3) * 0.52, 4.4, s * 0.56, { rx: s * 0.5 });
      for (let i = 0; i < 7; i++) cyl(g, 0.26, 0.26, 0.1, i % 2 ? C.white : LEMON, (i - 3) * 0.52, 4.04, s * 1.15, { rx: PI / 2, seg: 14, out: 0.04 });
    });
    cyl(g, 0.34, 0.42, 0.72, LEMON, -0.65, 2.18, 0.1, { seg: 16, out: 0.05 }); // the jug
    cyl(g, 0.4, 0.48, 1.05, C.glass, -0.65, 2.34, 0.1, { seg: 16, opacity: 0.45, outline: false }).renderOrder = 1;
    ring(g, 0.27, 0.06, C.white, -1.15, 2.35, 0.1, { out: 0.04 });
    ring(g, 0.4, 0.06, C.white, -0.65, 2.87, 0.1, { rx: PI / 2, out: 0.04 });
    [[0.1, 0.4], [0.5, -0.1]].forEach(([x, z]) => { cyl(g, 0.2, 0.15, 0.45, C.coral, x, 2.03, z, { seg: 12, out: 0.05 }); cyl(g, 0.17, 0.17, 0.04, LEMON, x, 2.25, z, { seg: 12, outline: false }); });
    cyl(g, 0.45, 0.28, 0.25, C.sky, 1.1, 1.94, 0.15, { seg: 16 });
    lemon(g, 0.85, 0.95, 2.18, 0.2, 0.4); lemon(g, 0.85, 1.28, 2.2, 0.05, 1.8); lemon(g, 0.85, 1.1, 2.48, 0.15, 0.9);
    return g;
  }
  // A toy giraffe. It looks along +x, like the pony.
  function giraffe() {
    const g = G(), Y = LEMON, B = C.darkwood;
    [[-0.62, -0.33], [0.62, -0.33], [-0.62, 0.33], [0.62, 0.33]].forEach(([x, z]) => {
      cyl(g, 0.19, 0.16, 1.75, Y, x, 0.9, z, { seg: 12 });
      cyl(g, 0.2, 0.21, 0.24, B, x, 0.12, z, { seg: 12 });
    });
    ball(g, 0.72, Y, 0, 2.0, 0, { sx: 1.45, sy: 0.88, sz: 0.9 });
    limb(g, [0.68, 2.1, 0], [1.25, 4.35, 0], 0.37, 0.24, Y, { seg: 14 });
    ball(g, 0.38, Y, 1.4, 4.55, 0, { sx: 1.2, sy: 0.95 });
    bead(g, 0.25, C.cream, 1.82, 4.43, 0, { sx: 1.15, sy: 0.85 });
    [-1, 1].forEach(s => {
      bead(g, 0.035, INK, 2.07, 4.5, s * 0.09, FLAT);
      bead(g, 0.075, INK, 1.58, 4.68, s * 0.33, FLAT);
      limb(g, [1.25, 4.8, s * 0.14], [1.2, 5.15, s * 0.18], 0.06, 0.05, Y, { seg: 8, out: 0.04 });
      bead(g, 0.1, B, 1.2, 5.18, s * 0.18, { out: 0.04 });
      bead(g, 0.17, Y, 1.13, 4.72, s * 0.46, { sx: 0.5, sy: 0.7, sz: 1.35, out: 0.05 });
    });
    for (let i = 0; i < 6; i++) bead(g, 0.15, B, 0.47 + i * 0.125, 2.72 + i * 0.37, 0, { sy: 1.25, sz: 0.6, out: 0.04 }); // mane
    // Patches, lying on the body and on the neck
    const onBody = (a, h, r) => { const n = [Math.cos(a) * Math.cos(h), Math.sin(h), Math.sin(a) * Math.cos(h)]; const m = bead(g, r, B, n[0] * 1.02, 2.0 + n[1] * 0.62, n[2] * 0.635, FLAT); m.lookAt(n[0] * 1.02 + n[0] / 1.45, 2.0 + n[1] * 0.62 + n[1] / 0.88, n[2] * 0.635 + n[2] / 0.9); m.scale.z = 0.25; };
    [1, -1].forEach(s => { [[0.75, 0.05, 0.2], [1.25, 0.5, 0.21], [1.55, -0.12, 0.22], [2.05, 0.4, 0.2], [2.4, -0.1, 0.19]].forEach(([a, h, r]) => onBody(s * a, h, r)); });
    onBody(PI, 0.55, 0.18);
    for (let i = 0; i < 4; i++) [1, -1].forEach(s => { const k = 0.2 + i * 0.2; bead(g, 0.15 - i * 0.013, B, 0.68 + 0.57 * k + (i % 2 ? 0.1 : -0.05), 2.1 + 2.25 * k, s * (0.36 - 0.13 * k), { sz: 0.25, sy: 1.15, outline: false }); });
    limb(g, [-0.98, 2.15, 0], [-1.3, 1.35, 0], 0.06, 0.05, Y, { seg: 6, out: 0.04 });
    bead(g, 0.14, B, -1.33, 1.25, 0, { sy: 1.5, out: 0.04 });
    return g;
  }
  // An open book with a pop-up castle
  function storybook() {
    const g = G(), b = group(g, 0, 0, 0, PI / 8);
    [-1, 1].forEach(s => {
      box(b, 1.75, 0.14, 2.5, C.coral, s * 0.88, 0.16, 0, { rz: s * 0.09 });     // cover
      box(b, 1.6, 0.24, 2.3, C.white, s * 0.81, 0.34, 0, { rz: s * 0.09 });      // pages
      for (let i = 0; i < 3; i++) box(b, i === 2 ? 0.6 : 1.0, 0.02, 0.07, C.dark, s * 0.85 - (i === 2 ? 0.2 : 0), 0.475 + 0.075 * (i === 2 && s < 0 ? 1.1 : 1), 0.62 + i * 0.2, { rz: s * 0.09, outline: false });
    });
    cyl(b, 0.1, 0.1, 2.5, C.red, 0, 0.14, 0, { rx: PI / 2, seg: 8 });
    const y = 0.46;
    dome(b, 1.1, C.leaf, 0, y, -0.4, { sy: 0.16, sz: 0.62 });
    box(b, 1.0, 0.75, 0.5, C.lilac, 0, y + 0.45, -0.45, { out: 0.05 });
    [-0.34, 0, 0.34].forEach(x => box(b, 0.2, 0.16, 0.5, C.lilac, x, y + 0.9, -0.45, { out: 0.04 }));
    [-0.66, 0.66].forEach(x => {
      cyl(b, 0.25, 0.27, 1.25, C.pink, x, y + 0.65, -0.45, { seg: 14, out: 0.05 });
      cone(b, 0.36, 0.6, C.blue, x, y + 1.56, -0.45, { seg: 14, out: 0.05 });
      box(b, 0.03, 0.3, 0.03, INK, x, y + 1.95, -0.45, FLAT);
      box(b, 0.22, 0.14, 0.04, C.butter, x + 0.12, y + 2.03, -0.45, { out: 0.025 });
      box(b, 0.1, 0.2, 0.04, INK, x, y + 0.9, -0.19, FLAT);
    });
    [-0.19, -0.71].forEach(z => { box(b, 0.34, 0.34, 0.05, C.darkwood, 0, y + 0.27, z, FLAT); cyl(b, 0.17, 0.17, 0.05, C.darkwood, 0, y + 0.44, z, { rx: PI / 2, outline: false }); });
    [[-1.25, -0.25, C.darkleaf], [1.25, -0.25, C.leaf], [1.2, -0.85, C.darkleaf]].forEach(([x, z, c]) => { cyl(b, 0.06, 0.06, 0.25, C.darkwood, x, y + 0.2, z, { seg: 6, outline: false }); cone(b, 0.25, 0.6, c, x, y + 0.6, z, { seg: 10, out: 0.05 }); });
    return g;
  }

  // ---- Things that move ----
  const wave = (t, loop, turns, shift) => Math.sin(((t % loop) / loop * (turns || 1) + (shift || 0)) * TAU);
  const moving = (loop, fn) => ({ loop, animate: (o, t) => { const p = o.userData.parts; if (p) fn(p, t, loop); } });

  // A kitten in a basket: the tail swishes, the head tips
  function kitten() {
    const g = G(), F = C.orange, k = group(g, 0, 0, 0, PI / 4);
    cyl(g, 1.3, 1.05, 0.85, C.wood, 0, 0.43, 0);
    [0.25, 0.55].forEach(y => ring(g, 1.07 + y * 0.28, 0.05, C.darkwood, 0, y, 0, { rx: PI / 2, outline: false }));
    ring(g, 1.25, 0.14, C.darkwood, 0, 0.88, 0, { rx: PI / 2 });
    cyl(g, 1.15, 1.15, 0.14, C.pink, 0, 0.88, 0, FLAT);
    ball(k, 0.72, F, 0, 1.4, -0.1, { sy: 1.05, sz: 0.95 });
    bead(k, 0.42, C.cream, 0, 1.42, 0.4, { sz: 0.5, sy: 1.2, outline: false });
    [-1, 1].forEach(s => bead(k, 0.22, C.cream, s * 0.28, 1.02, 0.62, { sz: 1.25 }));
    const head = group(k, 0, 2.0, 0.15);
    ball(head, 0.62, F, 0, 0.36, 0, { sx: 1.12, sy: 0.95 });
    [-1, 1].forEach(s => {
      cone(head, 0.25, 0.48, F, s * 0.42, 0.95, 0, { seg: 4, ry: PI / 4, rz: -s * 0.25 });
      cone(head, 0.13, 0.28, C.pink, s * 0.415, 0.92, 0.14, { seg: 4, ry: PI / 4, rz: -s * 0.25, outline: false });
      bead(head, 0.1, INK, s * 0.27, 0.44, 0.54, { sz: 0.5, sy: 1.2, outline: false });
      bead(head, 0.035, C.white, s * 0.27 + 0.03, 0.49, 0.59, FLAT);
      bead(head, 0.16, C.cream, s * 0.11, 0.2, 0.54, { sz: 0.7, outline: false });
      [0.24, 0.13].forEach((y, i) => limb(head, [s * 0.25, 0.2, 0.6], [s * 0.72, y + i * -0.03, 0.56], 0.015, 0.015, INK, { outline: false, seg: 4 }));
    });
    bead(head, 0.07, C.pink, 0, 0.3, 0.66, { sx: 1.2, sy: 0.8, outline: false });
    [-0.2, 0, 0.2].forEach(x => box(head, 0.08, 0.05, 0.34, C.brown, x, 0.9 - Math.abs(x) * 0.3, 0.22, { rx: 0.45, outline: false }));
    const tail = group(k, 0.35, 1.2, -0.6);
    const pts = [[0, 0, 0], [0.35, 0.05, -0.2], [0.62, 0.4, -0.25], [0.62, 0.85, -0.2], [0.8, 1.15, -0.15]];
    wire(tail, pts, 0.14, F, 0, 0, 0, { outline: true, out: 0.06 });
    bead(tail, 0.17, C.cream, 0.8, 1.17, -0.15, { out: 0.05 });
    g.userData.parts = { head, tail };
    return g;
  }
  // A pond with a frog that hops on its lily pad
  function frogpond() {
    const g = G();
    cyl(g, 1.85, 1.95, 0.24, C.blue, 0, 0.12, 0, { seg: 28 });
    cyl(g, 1.5, 1.5, 0.03, C.sky, 0, 0.25, 0, { seg: 28, outline: false });
    for (let i = 0; i < 13; i++) { const a = i * TAU / 13; bead(g, 0.3 + (i % 3) * 0.05, i % 2 ? C.grey : C.lilac, Math.cos(a) * 1.88, 0.2, Math.sin(a) * 1.88, { sy: 0.75 }); }
    const pad = (x, z, r, a) => add(g, new THREE.CylinderGeometry(r, r, 0.1, 22, 1, false, 0.25, TAU - 0.5), C.leaf, x, 0.33, z, { ry: a });
    pad(0.25, 0.35, 0.92, 2.6); pad(-0.95, -0.55, 0.48, 1.0); pad(0.6, -1.05, 0.4, 4);
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6; bead(g, 0.17, C.pink, -0.95 + Math.cos(a) * 0.17, 0.5, -0.55 + Math.sin(a) * 0.17, { sy: 1.1, sx: 0.8, sz: 0.8, out: 0.04 }); }
    bead(g, 0.11, C.gold, -0.95, 0.66, -0.55, FLAT);
    [[-0.45, -1.35, 2.1], [-0.1, -1.5, 1.7], [-0.8, -1.4, 1.5]].forEach(([x, z, h], i) => {    // reeds
      limb(g, [x, 0.2, z], [x + (i - 1) * 0.08, h, z], 0.05, 0.04, C.darkleaf, { outline: false, seg: 6 });
      cyl(g, 0.12, 0.12, 0.5, C.darkwood, x + (i - 1) * 0.08, h, z, { seg: 10, out: 0.05 });
    });
    const frog = group(g, 0.25, 0.38, 0.35, PI / 4), F = C.darkleaf;
    ball(frog, 0.5, F, 0, 0.4, 0, { sy: 0.78, sz: 1.05 });
    bead(frog, 0.36, C.butter, 0, 0.3, 0.27, { sy: 0.75, sz: 0.8, outline: false });
    ball(frog, 0.42, F, 0, 0.82, 0.2, { sx: 1.15, sy: 0.72 });
    [-1, 1].forEach(s => {
      bead(frog, 0.18, F, s * 0.27, 1.13, 0.25);
      bead(frog, 0.13, C.white, s * 0.27, 1.15, 0.35, FLAT);
      bead(frog, 0.075, INK, s * 0.27, 1.16, 0.44, FLAT);
      bead(frog, 0.27, F, s * 0.46, 0.25, -0.1, { sx: 0.7, sz: 1.3 });
      bead(frog, 0.16, F, s * 0.52, 0.09, 0.32, { sy: 0.5, sz: 1.4, out: 0.05 });
      bead(frog, 0.12, F, s * 0.2, 0.08, 0.52, { sy: 0.5, out: 0.05 });
      bead(frog, 0.07, C.pink, s * 0.38, 0.79, 0.5, FLAT);
    });
    wire(frog, [[-0.27, 0.06, -0.07], [-0.14, -0.02, 0.01], [0, -0.05, 0.03], [0.14, -0.02, 0.01], [0.27, 0.06, -0.07]], 0.025, INK, 0, 0.78, 0.61);
    g.userData.parts = { frog };
    return g;
  }
  // A macaw that sways on its perch
  function parrotperch() {
    const g = G();
    cyl(g, 0.8, 0.95, 0.25, C.darkwood, 0, 0.13, 0);
    cyl(g, 0.11, 0.13, 2.0, C.wood, 0, 1.2, 0, { seg: 10 });
    const k = group(g, 0, 2.2, 0, PI / 4);
    limb(k, [-1.25, 0, 0], [1.25, 0, 0], 0.12, 0.12, C.wood);
    [-1, 1].forEach(s => cyl(k, 0.27, 0.2, 0.3, s > 0 ? C.sky : C.butter, s * 1.2, 0.2, 0, { seg: 14, out: 0.05 }));
    const b = group(k, 0, 0.1, 0);
    ball(b, 0.52, MACAW, 0, 0.75, 0, { sy: 1.4, sz: 0.95, rx: -0.12 });
    ball(b, 0.44, MACAW, 0, 1.6, 0.1);
    [-1, 1].forEach(s => {
      bead(b, 0.25, C.white, s * 0.24, 1.58, 0.3, { sx: 0.7, sz: 0.75, outline: false });
      bead(b, 0.07, INK, s * 0.34, 1.64, 0.46, FLAT);
      [[1.1, 0.34, C.gold, 0], [0.82, 0.33, C.leaf, -0.08], [0.5, 0.3, C.blue, -0.18]].forEach(([y, r, c, z]) => bead(b, r, c, s * 0.48, y, z - 0.03, { sx: 0.42, sy: 1.15, sz: 0.95, rz: s * 0.12, out: 0.05 }));
      [-0.09, 0.09].forEach(d => bead(b, 0.09, C.dark, s * 0.22 + d * 0.7, 0.06, 0.12, { sz: 1.3, outline: false }));
    });
    bead(b, 0.19, C.cream, 0, 1.63, 0.56, { sx: 0.8, sz: 1.1, out: 0.05 });       // hooked beak
    cone(b, 0.15, 0.36, C.cream, 0, 1.42, 0.69, { seg: 10, rx: PI + 0.25, out: 0.04 });
    bead(b, 0.11, NIGHT, 0, 1.38, 0.52, { out: 0.03 });
    [[-0.15, C.blue, -1.35], [0.15, C.gold, -1.35], [0, MACAW, -1.7]].forEach(([x, c, y]) => limb(b, [x * 0.8, 0.4, -0.28], [x * 1.3, y, -0.62], 0.15, 0.08, c, { seg: 8, out: 0.05 })); // long tail
    g.userData.parts = { b };
    return g;
  }
  // A whale: the tail beats, the spout falls. It looks along +x, a little to the side.
  const DROPS = 10;
  function whale() {
    const top = G(), g = group(top, 0, 0, 0, 0.55), B = C.blue;       // set a little sideways, to show its tail
    cyl(g, 1.7, 1.85, 0.3, C.teal, 0, 0.15, 0, { sx: 1.15, seg: 28 });
    for (let i = 0; i < 11; i++) { const a = i * TAU / 11; bead(g, 0.26, i % 2 ? C.white : C.mint, Math.cos(a) * 1.9, 0.32, Math.sin(a) * 1.65, { sy: 0.8 }); }
    const w = group(g, 0.25, 0.2, 0);
    ball(w, 1.15, B, 0, 1.1, 0, { sx: 1.3, sy: 0.92, sz: 0.98 });
    ball(w, 1.08, C.white, 0.14, 0.95, 0, { sx: 1.27, sy: 0.84, sz: 1.0, outline: false }); // pale belly, showing low down
    ball(w, 1.17, B, 0, 1.27, 0, { sx: 1.3, sy: 0.82, sz: 0.99, outline: false });
    [-1, 1].forEach(s => {
      bead(w, 0.13, INK, 0.98, 1.3, s * 0.84, FLAT);
      bead(w, 0.045, C.white, 1.05, 1.36, s * 0.93, FLAT);
      bead(w, 0.13, C.pink, 0.86, 0.9, s * 0.96, { sz: 0.35, outline: false });
      const fin = bead(w, 0.45, B, 0.1, 0.62, s * 1.15, { sx: 0.75, sy: 0.3, sz: 1.1 });
      fin.rotation.x = s * 0.45;
    });
    const tail = group(w, -1.15, 1.25, 0);
    limb(tail, [0.35, -0.05, 0], [-0.75, 0.6, 0], 0.62, 0.22, B, { seg: 16 });
    [-1, 1].forEach(s => bead(tail, 0.42, B, -0.95, 0.85, s * 0.38, { sx: 0.7, sy: 0.35, sz: 1.35, ry: s * 0.5, rz: -0.5 }));
    cyl(w, 0.17, 0.2, 0.1, C.dark, 0.25, 2.2, 0, { seg: 12, outline: false });
    const drops = [];
    cyl(w, 0.07, 0.1, 0.75, C.sky, 0.25, 2.55, 0, { seg: 8, out: 0.04 });
    for (let i = 0; i < DROPS; i++) drops.push(bead(w, 0.17, i % 2 ? C.sky : C.glass, 0.25, 2.8, 0, { out: 0.05 }));
    top.userData.parts = { w, tail, drops };
    return top;
  }
  // One penguin (s = size); the feet stay on the ice
  function onePenguin(p, s, x, z, chick) {
    const root = group(p, x, 0.34, z), back = chick ? C.grey : NIGHT;
    root.scale.setScalar(s);
    const body = group(root, 0, 0, 0);
    ball(body, 0.72, back, 0, 1.0, 0, { sy: 1.3, sz: 0.95 });
    ball(body, 0.6, C.white, 0, 0.92, 0.2, { sy: 1.28, sz: 0.9, outline: false });
    ball(body, 0.55, chick ? NIGHT : back, 0, 2.05, 0.02);
    [-1, 1].forEach(k => {
      bead(body, 0.2, C.white, k * 0.21, 2.12, 0.42, { sy: 1.15, sz: 0.7, outline: false });
      bead(body, 0.09, INK, k * 0.19, 2.12, 0.55, { sz: 0.5, outline: false });
      bead(body, 0.07, C.pink, k * 0.36, 1.89, 0.42, FLAT);
      const f = group(body, k * 0.66, 1.45, 0);
      f.rotation.z = k * 0.35;
      bead(f, 0.42, back, 0, -0.35, 0, { sx: 0.32, sy: 1.15, sz: 0.65, out: 0.05 });
    });
    cone(body, 0.14, 0.32, C.orange, 0, 1.97, 0.66, { rx: PI / 2, seg: 10, out: 0.045 });
    if (!chick) { bead(body, 0.3, C.coral, 0, 1.55, 0.06, { sx: 2.05, sy: 0.5, sz: 1.95 }); box(body, 0.24, 0.55, 0.12, C.coral, 0.3, 1.25, 0.62, { rx: -0.1, out: 0.05 }); } // a scarf
    const feet = [-1, 1].map(k => bead(root, 0.24, C.orange, k * 0.3, 0.08, 0.3, { sy: 0.4, sz: 1.35, out: 0.05 }));
    return { body, feet };
  }
  function penguin() {
    const g = G();
    cyl(g, 1.75, 1.6, 0.34, C.glass, 0, 0.17, 0, { seg: 9 });
    cyl(g, 1.5, 1.5, 0.04, C.white, 0, 0.35, 0, { seg: 9, outline: false });
    const k = group(g, 0, 0, 0, PI / 4);
    const big = onePenguin(k, 1.05, -0.4, -0.15, false), small = onePenguin(k, 0.58, 0.85, 0.35, true);
    g.userData.parts = { big, small };
    return g;
  }
  // A telescope that turns slowly to look all round the sky
  function telescope() {
    const g = G();
    for (let i = 0; i < 3; i++) {
      const a = i * TAU / 3 + 0.5, c = Math.cos(a), s = Math.sin(a);
      limb(g, [c * 1.2, 0.05, s * 1.2], [c * 0.14, 2.15, s * 0.14], 0.1, 0.11, C.wood);
      bead(g, 0.15, C.dark, c * 1.2, 0.13, s * 1.2, { out: 0.05 });
      limb(g, [c * 0.72, 0.98, s * 0.72], [0, 0.98, 0], 0.05, 0.05, C.darkwood, { outline: false, seg: 6 });
    }
    cyl(g, 0.3, 0.34, 0.3, C.gold, 0, 2.25, 0, { seg: 16 });
    const turn = group(group(g, 0, 2.4, 0, 1.1), 0, 0, 0), tube = group(turn, 0, 0.38, 0);
    box(turn, 0.3, 0.5, 0.3, C.dark, 0, 0.15, 0, { out: 0.05 });
    tube.rotation.z = -1.0;                                                      // +y of the tube looks up and along +x
    cyl(tube, 0.36, 0.36, 1.6, C.blue, 0, 0.45, 0, { seg: 18 });
    cyl(tube, 0.46, 0.46, 0.35, C.purple, 0, 1.35, 0, { seg: 18 });
    cyl(tube, 0.36, 0.36, 0.04, C.glass, 0, 1.54, 0, { seg: 18, outline: false, glow: 0.3 });
    [-0.3, 1.05].forEach(y => cyl(tube, 0.42, 0.42, 0.14, C.gold, 0, y, 0, { seg: 18, out: 0.05 }));
    cyl(tube, 0.24, 0.24, 0.7, C.purple, 0, -0.68, 0, { seg: 14 });
    cyl(tube, 0.3, 0.2, 0.25, C.dark, 0, -1.1, 0, { seg: 14, out: 0.05 });
    cyl(tube, 0.09, 0.09, 0.8, C.gold, -0.52, 0.25, 0, { seg: 8, out: 0.04 });   // the little finder
    bead(tube, 0.12, C.coral, 0.1, 0, 0.42, { out: 0.04 });
    g.userData.parts = { turn };
    return g;
  }

  // ---- The island (3.1.0) ----
  // A hammock between two posts; the cloth swings
  function hammock() {
    const g = G();
    [-2.1, 2.1].forEach(x => {
      cyl(g, 0.16, 0.2, 3.0, C.brown, x, 1.5, 0, { seg: 10 });
      cyl(g, 0.5, 0.6, 0.25, C.darkwood, x, 0.12, 0, { seg: 12 });
    });
    const swing = group(g, 0, 2.7, 0);
    const N = 9;
    for (let i = 0; i < N; i++) {                          // strips of cloth hanging in a curve
      const k = i / (N - 1) * 2 - 1, x = k * 1.5;
      box(swing, 0.4, 0.14, 1.5 - Math.abs(k) * 0.5, i % 2 ? C.butter : C.coral, x, -1.55 + k * k * 1.0, 0, { rz: k * 0.9, out: 0.05 });
    }
    [-1, 1].forEach(k => [-0.4, 0.4].forEach(z => limb(swing, [k * 1.62, -0.45, z], [k * 2.05, 0, 0], 0.04, 0.04, C.cream, FLAT)));
    add(swing, new THREE.SphereGeometry(0.42, 14, 10), C.white, -0.95, -0.95, 0, { sx: 0.9, sy: 0.5, sz: 1.2, rz: -0.6 });
    g.userData.parts = { swing };
    return g;
  }
  // Shells on strings under a stick of driftwood (on the wall)
  function shellchime() {
    const g = G();
    limb(g, [-1.1, 0.9, 0.25], [1.1, 1.0, 0.25], 0.1, 0.13, C.brown);
    wire(g, [[-0.9, 0.95], [0, 1.45], [0.9, 1.0]], 0.035, INK, 0, 0, 0.25);
    const strings = [-0.8, -0.4, 0, 0.4, 0.8].map((x, i) => {
      const s = group(g, x, 0.95, 0.32), long = 1.0 + (i % 2) * 0.45;
      cyl(s, 0.02, 0.02, long, INK, 0, -long / 2, 0, { seg: 5, outline: false });
      const c = [C.pink, C.cream, C.peach, C.white, C.lilac][i];
      bead(s, 0.13, C.sky, 0, -long * 0.45, 0, { out: 0.035 });
      const fan = group(s, 0, -long - 0.2, 0);              // a scallop: ribs in a fan
      for (let r = -2; r <= 2; r++) bead(fan, 0.13, c, r * 0.085, -0.02 - Math.cos(r * 0.5) * 0.08, 0, { sy: 2, sz: 0.5, rz: r * 0.28, out: 0.035 });
      return s;
    });
    g.userData.parts = { strings };
    return g;
  }
  // A sea chest. The lid opens, and there are shells inside, not gold
  function seachest() {
    const g = G();
    box(g, 2.4, 1.1, 1.5, C.brown, 0, 0.6, 0);
    [-0.85, 0.85].forEach(x => box(g, 0.2, 1.16, 1.56, C.gold, x, 0.6, 0, { out: 0.03 }));
    box(g, 2.1, 0.06, 1.2, C.darkwood, 0, 1.16, 0, FLAT);
    [[-0.65, C.pink], [-0.2, C.white], [0.25, C.peach], [0.68, C.lilac]].forEach(([x, c], i) => bead(g, 0.26, c, x, 1.28, i % 2 ? 0.2 : -0.15, { sy: 0.8, out: 0.04 }));
    const lid = group(g, 0, 1.17, -0.75);                    // hinged at the back
    const top = add(lid, new THREE.CylinderGeometry(0.75, 0.75, 2.4, 20, 1, false, 0, PI), C.brown, 0, 0, 0.75, { rz: PI / 2 });
    top.scale.set(0.75, 1, 1);
    [-0.85, 0.85].forEach(x => { const b = add(lid, new THREE.CylinderGeometry(0.78, 0.78, 0.2, 20, 1, false, 0, PI), C.gold, x, 0, 0.75, { rz: PI / 2, out: 0.03 }); b.scale.set(0.75, 1, 1); });
    box(lid, 0.36, 0.42, 0.12, C.gold, 0, 0, 1.53, { out: 0.04 });
    g.userData.parts = { lid };
    return g;
  }
  // A ship's wheel (on the wall)
  function shipwheel() {
    const g = G(), turn = group(g, 0, 0, 0.35);
    cyl(g, 0.2, 0.2, 0.3, C.darkwood, 0, 0, 0.15, { rx: PI / 2, seg: 12 });
    ring(turn, 0.95, 0.13, C.wood, 0, 0, 0);
    for (let i = 0; i < 4; i++) {
      const a = i * PI / 4;
      limb(turn, [-Math.cos(a) * 1.4, -Math.sin(a) * 1.4, 0], [Math.cos(a) * 1.4, Math.sin(a) * 1.4, 0], 0.07, 0.07, C.brown, { out: 0.045 });
    }
    cyl(turn, 0.3, 0.3, 0.24, C.gold, 0, 0, 0.02, { rx: PI / 2, seg: 16 });
    bead(turn, 0.15, C.coral, 0, 1.4, 0, { out: 0.04 });      // one marked handle, so you can see it turn
    g.userData.parts = { turn };
    return g;
  }
  // A small lighthouse; the lamp goes round
  function lighthouse() {
    const g = G();
    cyl(g, 1.0, 1.15, 0.35, C.grey, 0, 0.18, 0);
    for (let i = 0; i < 4; i++) cyl(g, 0.78 - i * 0.09, 0.87 - i * 0.09, 0.75, i % 2 ? C.white : C.red, 0, 0.72 + i * 0.75, 0);
    box(g, 0.45, 0.7, 0.1, C.darkwood, 0, 0.68, 0.84, { out: 0.04 });
    cyl(g, 0.72, 0.72, 0.14, C.grey, 0, 3.42, 0);
    cyl(g, 0.4, 0.4, 0.62, C.glass, 0, 3.8, 0, { opacity: 0.55, outline: false });
    const beam = group(g, 0, 3.8, 0);
    bead(beam, 0.2, C.butter, 0, 0, 0, { glow: 0.7, outline: false });
    [1, -1].forEach(k => cone(beam, 0.3, 1.5, C.butter, k * 0.95, 0, 0, { rz: k * PI / 2, opacity: 0.45, outline: false }));
    cone(g, 0.62, 0.6, C.red, 0, 4.4, 0);
    bead(g, 0.1, C.gold, 0, 4.75, 0, { out: 0.03 });
    g.userData.parts = { beam };
    return g;
  }
  // A tide pool: a ring of rocks, a sea star, an anemone and a crab that walks sideways
  function tidepool() {
    const g = G();
    cyl(g, 1.75, 1.85, 0.3, C.blue, 0, 0.15, 0, { out: 0.05 });
    cyl(g, 1.55, 1.55, 0.03, C.sky, 0, 0.32, 0, { opacity: 0.6, outline: false });
    for (let i = 0; i < 11; i++) { const a = i / 11 * TAU, r = 0.38 + (i * 7 % 4) * 0.06; bead(g, r, i % 3 ? C.grey : 0xB9B6C6, Math.cos(a) * 1.75, 0.25, Math.sin(a) * 1.75, { sy: 0.85 }); }
    const star = group(g, -0.65, 0.4, 0.55);
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; cone(star, 0.15, 0.55, C.orange, Math.cos(a) * 0.26, 0, Math.sin(a) * 0.26, { seg: 8, rz: -PI / 2, ry: 0, out: 0.035 }).rotation.set(0, -a, -PI / 2, 'YXZ'); }
    bead(star, 0.18, C.orange, 0, 0.02, 0, { sy: 0.6, out: 0.03 });
    const anemone = group(g, 0.7, 0.3, -0.55), arms = [];
    cyl(anemone, 0.26, 0.32, 0.4, C.pink, 0, 0.2, 0, { seg: 14, out: 0.04 });
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, t = group(anemone, Math.cos(a) * 0.19, 0.38, Math.sin(a) * 0.19); bead(t, 0.07, C.purple, 0, 0.16, 0, { sy: 2.6, out: 0.03 }); t.userData.a = a; arms.push(t); }
    const crab = group(g, 0, 0.62, 1.72);                    // on the front rocks
    bead(crab, 0.3, C.red, 0, 0.1, 0, { sx: 1.25, sy: 0.7 });
    [-1, 1].forEach(k => {
      bead(crab, 0.07, C.white, k * 0.12, 0.38, 0.12, { out: 0.03 }); bead(crab, 0.035, INK, k * 0.12, 0.38, 0.18, FLAT);
      bead(crab, 0.14, C.red, k * 0.5, 0.2, 0.18, { out: 0.04 });
      [-0.12, 0.08].forEach(z => limb(crab, [k * 0.3, 0.05, z], [k * 0.52, -0.16, z], 0.045, 0.035, C.red, { out: 0.025 }));
    });
    g.userData.parts = { crab, arms };
    return g;
  }

  // ---- The boat (3.2.0) ----
  // A round window with the sea going up and down in it (on the wall)
  function porthole() {
    const g = G();
    cyl(g, 1.05, 1.05, 0.24, C.gold, 0, 0, 0.12, { rx: PI / 2, seg: 28 });
    cyl(g, 0.8, 0.8, 0.06, C.sky, 0, 0, 0.25, { rx: PI / 2, seg: 28, outline: false });
    const sea = group(g, 0, 0, 0.3);                         // the lower half of a disc: tipping it tips the water
    add(sea, new THREE.CircleGeometry(0.79, 28, PI, PI), C.blue, 0, 0, 0, FLAT);
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; bead(g, 0.07, C.cream, Math.cos(a) * 0.92, Math.sin(a) * 0.92, 0.26, { out: 0.03 }); }
    g.userData.parts = { sea };
    return g;
  }
  // A life ring with a rope (on the wall)
  function lifering() {
    const g = G();
    for (let i = 0; i < 8; i++) ring(g, 0.8, 0.26, i % 2 ? C.white : C.red, 0, 0, 0.28, { arc: TAU / 8, rz: i * TAU / 8, out: 0.05 });
    for (let i = 0; i < 4; i++) { const a = i * TAU / 4; wire(g, [0, 0.25, 0.5, 0.75, 1].map(k => { const b = a + k * TAU / 4, r = 1.1 + Math.sin(k * PI) * 0.14; return [Math.cos(b) * r, Math.sin(b) * r]; }), 0.04, INK, 0, 0, 0.28); }
    return g;
  }
  // A brass bell on a bracket (on the wall); it swings
  function shipsbell() {
    const g = G();
    box(g, 0.9, 0.35, 0.2, C.darkwood, 0, 0.95, 0.1);
    limb(g, [0, 0.95, 0.1], [0, 0.95, 0.75], 0.09, 0.09, C.brown);
    const swing = group(g, 0, 0.88, 0.7);
    dome(swing, 0.42, C.gold, 0, -0.55, 0);
    cyl(swing, 0.42, 0.62, 0.5, C.gold, 0, -0.78, 0);
    cyl(swing, 0.68, 0.68, 0.1, C.gold, 0, -1.04, 0, { out: 0.05 });
    bead(swing, 0.13, C.dark, 0, -1.15, 0, { out: 0.03 });
    wire(swing, [[0, -1.2], [0.06, -1.5], [0, -1.8]], 0.04, C.cream, 0, 0, 0);
    bead(swing, 0.1, C.red, 0, -1.85, 0, { out: 0.03 });
    g.userData.parts = { swing };
    return g;
  }
  // A ship's compass on a stand; the needle wobbles and settles on north
  function compass() {
    const g = G();
    cyl(g, 0.75, 0.9, 0.25, C.darkwood, 0, 0.13, 0);
    cyl(g, 0.34, 0.5, 1.6, C.wood, 0, 1.0, 0);
    cyl(g, 0.95, 0.7, 0.5, C.gold, 0, 2.0, 0);
    cyl(g, 0.82, 0.82, 0.05, C.white, 0, 2.27, 0, FLAT);
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; box(g, 0.05, 0.03, i % 2 ? 0.1 : 0.2, INK, Math.sin(a) * 0.68, 2.31, Math.cos(a) * 0.68, { ry: a, outline: false }); }
    const needle = group(g, 0, 2.38, 0);
    add(needle, new THREE.ConeGeometry(0.13, 0.6, 4), C.red, 0, 0, -0.3, { rx: -PI / 2, out: 0.025 });
    add(needle, new THREE.ConeGeometry(0.13, 0.6, 4), C.white, 0, 0, 0.3, { rx: PI / 2, out: 0.025 });
    bead(needle, 0.07, C.gold, 0, 0.1, 0, { out: 0.02 });
    g.userData.parts = { needle };
    return g;
  }
  // A ship in a bottle, on a wooden stand; the small ship rides the waves
  function shipbottle() {
    const g = G();
    [-0.75, 0.75].forEach(x => box(g, 0.25, 0.6, 1.3, C.darkwood, x, 0.3, 0));
    const y = 1.2;
    cyl(g, 0.72, 0.72, 0.03, C.blue, 0, y - 0.28, 0, { outline: false, sx: 1.55, sz: 0.85 });
    const ship = group(g, 0, y - 0.16, 0);
    bead(ship, 0.3, C.coral, 0, 0, 0, { sx: 1.7, sy: 0.6, sz: 0.7, out: 0.03 });
    cyl(ship, 0.03, 0.03, 0.75, C.brown, 0, 0.4, 0, { seg: 6, outline: false });
    const sail = new THREE.Shape(); sail.moveTo(0.05, 0.1); sail.lineTo(0.5, 0.1); sail.lineTo(0.05, 0.68); sail.lineTo(0.05, 0.1);
    add(ship, new THREE.ExtrudeGeometry(sail, { depth: 0.04, bevelEnabled: false }), C.white, 0, 0.08, -0.02, { out: 0.02 });
    bead(g, 0.85, C.glass, 0, y, 0, { sx: 1.55, outline: false, opacity: 0.35 });
    cyl(g, 0.24, 0.42, 0.7, C.glass, 1.5, y, 0, { rz: -PI / 2, outline: false, opacity: 0.45 });
    ring(g, 0.27, 0.07, C.glass, 1.83, y, 0, { ry: PI / 2, out: 0.03 });
    cyl(g, 0.2, 0.18, 0.35, C.wood, 1.98, y, 0, { rz: -PI / 2, out: 0.04 });
    g.userData.parts = { ship };
    return g;
  }

  // ---- RVs (3.3.0) ----
  // A small table between two benches
  function dinette() {
    const g = G();
    [-1, 1].forEach(s => {
      box(g, 1.1, 0.75, 2.2, C.wood, s * 1.55, 0.38, 0);
      box(g, 1.1, 0.28, 2.2, C.coral, s * 1.5, 0.88, 0, { out: 0.05 });
      box(g, 0.3, 1.4, 2.2, C.coral, s * 2.0, 1.55, 0, { out: 0.05 });
    });
    cyl(g, 0.14, 0.3, 1.5, C.grey, 0, 0.75, 0, { seg: 10 });
    box(g, 1.7, 0.16, 2.0, C.cream, 0, 1.56, 0);
    cyl(g, 0.38, 0.28, 0.1, C.white, -0.35, 1.7, 0.4, { out: 0.03 }); cyl(g, 0.16, 0.13, 0.34, C.sky, 0.4, 1.82, -0.3, { out: 0.035 });
    bead(g, 0.16, C.red, -0.35, 1.84, 0.4, { out: 0.03 });
    return g;
  }
  // A tiny kitchen: a sink, a stove with a steaming pot, and a cupboard
  function kitchenette() {
    const g = G();
    box(g, 3.2, 1.7, 1.3, C.mint, 0, 0.85, 0); box(g, 3.4, 0.18, 1.5, C.wood, 0, 1.78, 0);
    [-1.05, 0, 1.05].forEach(x => { box(g, 0.9, 1.2, 0.06, C.cream, x, 0.85, 0.68, { out: 0.035 }); bead(g, 0.07, C.gold, x + 0.28, 1.15, 0.76, { out: 0.025 }); });
    box(g, 1.0, 0.05, 0.85, C.blue, -0.95, 1.88, 0, FLAT); wire(g, [[-0.95, 1.85, -0.5], [-0.95, 2.5, -0.5], [-0.95, 2.55, -0.2], [-0.95, 2.35, -0.1]], 0.06, C.grey, 0, 0, 0);
    box(g, 1.3, 0.06, 1.0, C.dark, 0.85, 1.89, 0, FLAT);
    cyl(g, 0.4, 0.36, 0.45, C.coral, 0.85, 2.15, 0, { out: 0.045 }); [-1, 1].forEach(s => bead(g, 0.09, C.dark, 0.85 + s * 0.48, 2.25, 0, { out: 0.02 }));
    const steam = [0, 1, 2].map(() => { const q = bead(g, 0.15, C.white, 0.85, 2.5, 0, FLAT); q.castShadow = false; return q; });
    g.userData.parts = { steam };
    return g;
  }
  // A sofa that turns into a bed: the seat slides out and the back lies down
  function foldbed() {
    const g = G();
    box(g, 3.4, 0.5, 1.5, C.wood, 0, 0.35, -0.7);
    const seat = group(g, 0, 0.8, -0.7); box(seat, 3.3, 0.4, 1.5, C.blue, 0, 0, 0); box(seat, 0.2, 0.6, 1.3, C.wood, -1.4, -0.45, 0, { out: 0.04 }); box(seat, 0.2, 0.6, 1.3, C.wood, 1.4, -0.45, 0, { out: 0.04 });
    const back = group(g, 0, 0.8, -1.4); box(back, 3.3, 1.5, 0.36, C.blue, 0, 0.78, 0);
    [-0.85, 0.85].forEach(x => bead(back, 0.42, C.butter, x, 0.95, 0.3, { sx: 1.2, sz: 0.45, out: 0.04 }));
    g.userData.parts = { seat, back };
    return g;
  }
  // A small fridge with pictures on its door
  function minifridge() {
    const g = G();
    box(g, 1.5, 2.3, 1.4, C.teal, 0, 1.25, 0); box(g, 1.52, 0.06, 0.06, INK, 0, 1.75, 0.7, FLAT);
    [[1.35, 0.5], [2.05, 0.3]].forEach(([y, h]) => box(g, 0.12, h, 0.14, C.grey, 0.52, y, 0.76, { out: 0.03 }));
    box(g, 0.42, 0.5, 0.03, C.white, -0.2, 1.25, 0.72, { out: 0.02 }); bead(g, 0.1, C.coral, -0.2, 1.25, 0.75, { sz: 0.3, outline: false });
    bead(g, 0.1, C.butter, -0.4, 2.1, 0.72, { sz: 0.4, out: 0.02 });
    strawberry(g, 0.5, 0.3, 2.42, 0); bead(g, 0.25, C.orange, -0.35, 2.65, 0.1, { out: 0.035 });
    return g;
  }
  // A road map for the wall; a tiny camper drives round it
  const LOOP = new THREE.CatmullRomCurve3([[-1.0, -0.45], [-0.75, 0.35], [-0.1, 0.1], [0.35, 0.5], [1.05, 0.3], [0.8, -0.4], [0.1, -0.55]].map(([x, y]) => new THREE.Vector3(x, y, 0)), true);
  function roadmap() {
    const g = G();
    box(g, 3.0, 2.0, 0.12, C.wood, 0, 0, 0.06); box(g, 2.7, 1.7, 0.05, C.mint, 0, 0, 0.14, FLAT);
    bead(g, 0.35, C.blue, 0.35, -0.1, 0.16, { sx: 1.2, sy: 0.7, sz: 0.1, outline: false });
    [[-1.05, 0.55], [-0.82, 0.62]].forEach(([x, y]) => cone(g, 0.17, 0.36, C.lilac, x, y, 0.19, { seg: 4, outline: false }));
    add(g, new THREE.TubeGeometry(LOOP, 70, 0.045, 5, true), C.dark, 0, 0, 0.18, FLAT);
    [0, 0.3, 0.62].forEach((k, i) => { const q = LOOP.getPointAt(k); bead(g, 0.12, [C.red, C.gold, C.purple][i], q.x, q.y, 0.22, { out: 0.025 }); });
    const car = group(g, 0, 0, 0.27); box(car, 0.32, 0.2, 0.1, C.white, 0, 0.1, 0, { out: 0.025 }); box(car, 0.32, 0.06, 0.11, C.coral, 0, 0.07, 0, FLAT);
    [-0.09, 0.09].forEach(x => bead(car, 0.05, INK, x, 0, 0.02, FLAT));
    g.userData.parts = { car };
    return g;
  }
  // A string of little lights that take turns to glow
  function stringlights() {
    const g = G(), pts = [[-1.8, 0.5], [-0.9, 0.05], [0, 0.4], [0.9, 0.05], [1.8, 0.5]];
    wire(g, pts, 0.035, INK, 0, 0, 0.15);
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0.15)));
    const bulbs = [0.06, 0.2, 0.35, 0.5, 0.65, 0.8, 0.94].map((k, i) => { const q = curve.getPointAt(k), b = group(g, q.x, q.y - 0.24, 0.18); cyl(b, 0.07, 0.07, 0.1, C.dark, 0, 0.17, 0, { seg: 8, outline: false }); bead(b, 0.16, [C.butter, C.coral, C.teal, C.pink][i % 4], 0, 0, 0, { sy: 1.2, glow: 0.45, out: 0.03 }); return b; });
    g.userData.parts = { bulbs };
    return g;
  }
  // A toy camper with wheels that roll
  function toycamper() {
    const g = G(), rig = group(g, 0, 0, 0);
    box(rig, 2.6, 1.3, 1.3, C.cream, -0.2, 1.1, 0); box(rig, 2.64, 0.3, 1.34, C.coral, -0.2, 0.85, 0, FLAT);
    box(rig, 0.8, 0.7, 1.3, C.coral, 1.4, 0.8, 0); box(rig, 1.0, 0.5, 1.25, C.cream, 1.2, 1.55, 0);          // the bed over the cab
    [-0.9, 0.1].forEach(x => [-1, 1].forEach(s => box(rig, 0.6, 0.45, 0.06, C.glass, x, 1.35, s * 0.67, { out: 0.03 })));
    box(rig, 0.06, 0.35, 1.0, C.glass, 1.83, 0.95, 0, { out: 0.03 }); box(rig, 0.6, 0.2, 0.5, C.white, -0.7, 1.85, 0, { out: 0.035 });
    const wheels = [-1.0, 1.1].flatMap(x => [-1, 1].map(s => { const w = group(rig, x, 0.38, s * 0.62); cyl(w, 0.38, 0.38, 0.22, C.dark, 0, 0, 0, { rx: PI / 2, seg: 18, out: 0.035 }); box(w, 0.5, 0.1, 0.25, C.grey, 0, 0, 0, FLAT); return w; }));
    g.userData.parts = { rig, wheels };
    return g;
  }

  // Four postcards on a cork board, one from each campsite (3.4.0)
  function postcards() {
    const g = G();
    box(g, 2.8, 2.2, 0.14, C.brown, 0, 0, 0.07); box(g, 2.5, 1.9, 0.05, C.hay, 0, 0, 0.16, FLAT);
    const card = (x, y, sky, tilt) => { const c = group(g, x, y, 0.2); c.rotation.z = tilt; box(c, 1.05, 0.75, 0.05, C.white, 0, 0, 0, { out: 0.035 }); box(c, 0.92, 0.62, 0.02, sky, 0, 0, 0.035, FLAT); bead(c, 0.07, C.red, 0, 0.34, 0.08, { out: 0.02 }); return c; };
    const a = card(-0.6, 0.45, C.sky, 0.07);
    [-0.22, 0.2].forEach(x => cone(a, 0.17, 0.42, C.darkleaf, x, -0.06, 0.08, { seg: 5, outline: false }));
    const b = card(0.62, 0.48, C.peach, -0.06);
    box(b, 0.12, 0.42, 0.06, C.darkleaf, 0, -0.08, 0.08, FLAT); box(b, 0.3, 0.1, 0.06, C.darkleaf, 0.08, 0, 0.08, FLAT);
    const c = card(-0.58, -0.45, C.mint, -0.05);
    bead(c, 0.3, C.blue, 0, -0.14, 0.05, { sx: 1.35, sy: 0.55, sz: 0.15, outline: false }); bead(c, 0.09, C.butter, 0.1, -0.08, 0.12, { out: 0.02 });
    const d = card(0.6, -0.43, C.sky, 0.06);
    cone(d, 0.3, 0.46, C.lilac, -0.08, -0.07, 0.08, { seg: 4, outline: false }); cone(d, 0.12, 0.18, C.white, -0.08, 0.08, 0.14, { seg: 4, outline: false });
    return g;
  }

  const floor = (emoji, label, build, motion) => Object.assign({ emoji, label, zone: 'floor', build }, motion || {});
  Object.assign(window.ITEMS, {
    framedsong: { emoji: '🎼', label: 'framed song', zone: 'wall', build: framedsong },
    chalkboard: { emoji: '🧮', label: 'chalkboard',  zone: 'wall', build: chalkboard },
    mydrawing:  { emoji: '🖍️', label: 'my drawing',  zone: 'wall', build: mydrawing },
    cakestand:  floor('🥞', 'pancake tower', cakestand),
    birdhouse:  floor('🐦', 'bird house', birdhouse),
    soccerball: floor('⚽', 'soccer ball', soccerball),
    drum:       floor('🥁', 'drum', drum),
    easel:      floor('🎨', 'easel', easel),
    lemonade:   floor('🍋', 'lemonade stand', lemonade),
    giraffe:    floor('🦒', 'giraffe', giraffe),
    storybook:  floor('📖', 'pop-up book', storybook),
    kitten: floor('🐱', 'kitten', kitten, moving(4, (p, t, L) => {
      p.tail.rotation.y = wave(t, L, 2) * 0.3;
      p.tail.rotation.z = wave(t, L, 1) * 0.12;
      p.head.rotation.z = wave(t, L, 1) * 0.14;
    })),
    frogpond: floor('🐸', 'frog pond', frogpond, moving(3, (p, t, L) => {
      const k = (t % L) / L, air = k > 0.5 ? (k - 0.5) / 0.5 : 0;                // sits and breathes, then one hop
      const up = Math.sin(air * PI), crouch = Math.sin(Math.min(1, k / 0.5) * TAU) * 0.05;
      const squash = air ? up * 0.12 : crouch;
      p.frog.position.y = 0.38 + up * 0.85;
      p.frog.scale.set(1 - squash / 2, 1 + squash, 1 - squash / 2);
    })),
    parrotperch: floor('🦜', 'parrot', parrotperch, moving(4, (p, t, L) => {
      p.b.rotation.z = wave(t, L) * 0.16;
      p.b.rotation.y = wave(t, L, 1, 0.25) * 0.12;
    })),
    whale: floor('🐳', 'whale', whale, moving(3, (p, t, L) => {
      p.tail.rotation.z = wave(t, L) * 0.22;
      p.w.rotation.z = wave(t, L, 1, 0.25) * 0.025;
      p.drops.forEach((d, i) => {                                                // each drop goes up, out and down, one after another
        const k = ((t % L) / L * 2 + i / DROPS) % 1, a = i * 2.4;
        d.position.set(0.25 + Math.cos(a) * k * 0.85, 2.85 + k * 2.1 - k * k * 2.9, Math.sin(a) * k * 0.85);
        d.scale.setScalar(0.02 + Math.sin(k * PI));
      });
    })),
    penguin: floor('🐧', 'penguins', penguin, moving(2, (p, t, L) => {
      [[p.big, 0, 0.1], [p.small, 0.5, 0.16]].forEach(([q, shift, lean]) => {
        const s = wave(t, L, 1, shift);
        q.body.rotation.z = s * lean;
        q.body.rotation.y = s * 0.12;
        q.feet[0].position.y = 0.08 + Math.max(0, -s) * 0.16;                    // the foot on the light side lifts
        q.feet[1].position.y = 0.08 + Math.max(0, s) * 0.16;
      });
    })),
    telescope: floor('🔭', 'telescope', telescope, moving(12, (p, t, L) => { p.turn.rotation.y = (t % L) / L * TAU; })),
    // RVs
    postcards: { emoji: '📮', label: 'postcard board', zone: 'wall', build: postcards },
    dinette: floor('🍽️', 'dinette', dinette),
    kitchenette: floor('🍳', 'tiny kitchen', kitchenette, moving(3, (p, t, L) => {
      p.steam.forEach((q, i) => { const k = ((t % L) / L + i / 3) % 1; q.position.set(0.85 + Math.sin(k * 6) * 0.1, 2.45 + k * 1.1, 0); q.scale.setScalar(0.05 + Math.sin(k * PI)); });
    })),
    foldbed: floor('🛋️', 'sofa bed', foldbed, moving(10, (p, t, L) => {       // a sofa, then a bed, then a sofa again
      const k = (t % L) / L, up = k < 0.3 ? 0 : k < 0.45 ? (k - 0.3) / 0.15 : k < 0.85 ? 1 : (1 - k) / 0.15, e = (1 - Math.cos(up * PI)) / 2;
      p.seat.position.z = -0.7 + e * 1.55;
      p.back.rotation.x = e * PI / 2;
    })),
    minifridge: floor('🧊', 'mini fridge', minifridge),
    toycamper: floor('🚐', 'toy camper', toycamper, moving(4, (p, t, L) => { const s = wave(t, L) * 0.45; p.rig.position.x = s; p.wheels.forEach(w => { w.rotation.z = -s / 0.38; }); })),
    roadmap: Object.assign({ emoji: '🗺️', label: 'road map', zone: 'wall', build: roadmap }, moving(12, (p, t, L) => { const q = LOOP.getPointAt((t % L) / L); p.car.position.set(q.x, q.y, 0.27); })),
    stringlights: Object.assign({ emoji: '💡', label: 'string lights', zone: 'wall', build: stringlights }, moving(4, (p, t, L) => { p.bulbs.forEach((b, i) => b.scale.setScalar(1 + wave(t, L, 2, i / 4) * 0.18)); })),
    // the boat
    porthole: Object.assign({ emoji: '🔵', label: 'porthole', zone: 'wall', build: porthole }, moving(6, (p, t, L) => { p.sea.rotation.z = wave(t, L) * 0.16; })),
    lifering: { emoji: '🛟', label: 'life ring', zone: 'wall', build: lifering },
    shipsbell: Object.assign({ emoji: '🔔', label: "ship's bell", zone: 'wall', build: shipsbell }, moving(3, (p, t, L) => { p.swing.rotation.z = wave(t, L) * 0.28; })),
    compass: floor('🧭', 'compass', compass, moving(8, (p, t, L) => { const k = (t % L) / L; p.needle.rotation.y = Math.sin(k * TAU * 4) * 0.7 * (1 - k) * Math.min(1, k * 8); })),
    shipbottle: floor('🍾', 'ship in a bottle', shipbottle, moving(4, (p, t, L) => { p.ship.rotation.z = wave(t, L) * 0.1; p.ship.position.y = 1.04 + wave(t, L, 2) * 0.03; })),
    // the island
    hammock: floor('🛌', 'hammock', hammock, moving(4, (p, t, L) => { p.swing.rotation.x = wave(t, L) * 0.2; })),
    seachest: floor('🧰', 'sea chest', seachest, moving(6, (p, t, L) => {        // opens, stays open, closes, rests
      const k = (t % L) / L, up = k < 0.15 ? k / 0.15 : k < 0.5 ? 1 : k < 0.65 ? (0.65 - k) / 0.15 : 0;
      p.lid.rotation.x = -(1 - Math.cos(up * PI)) / 2 * 1.25;
    })),
    lighthouse: floor('🗼', 'lighthouse', lighthouse, moving(6, (p, t, L) => { p.beam.rotation.y = (t % L) / L * TAU; })),
    tidepool: floor('🦀', 'tide pool', tidepool, moving(4, (p, t, L) => {
      p.crab.position.x = wave(t, L) * 0.5;
      p.crab.position.y = 0.62 + Math.abs(wave(t, L, 4)) * 0.06;
      p.arms.forEach(a => { a.rotation.z = -Math.cos(a.userData.a) * 0.3 + wave(t, L, 1) * 0.18; a.rotation.x = Math.sin(a.userData.a) * 0.3; });
    })),
    shellchime: Object.assign({ emoji: '🐚', label: 'shell chime', zone: 'wall', build: shellchime }, moving(4, (p, t, L) => {
      p.strings.forEach((s, i) => { s.rotation.z = wave(t, L, 1, i * 0.12) * 0.12; });
    })),
    shipwheel: Object.assign({ emoji: '☸️', label: "ship's wheel", zone: 'wall', build: shipwheel }, moving(8, (p, t, L) => {
      p.turn.rotation.z = wave(t, L) * 1.2;
    }))
  });
})();
