// The play tracker: how long each player spends in each area, and how questions go. tracker.html shows it.
// Kept on this device, one record per player (athena.track.<player>). When the family is signed in, the same counts go to
// the family database (table athena_play), where the tutor reads them. Counts only: nothing typed or drawn is in here.
// Time counts while the page is visible and someone is using it: two minutes without a touch stops the clock.
//
// A record: { v: 1, days: { '2027-01-01': { 'home/cottage': { s, o, t, f, d, x } } } }
//   s seconds, o times opened, t questions answered, f of those right first time, d activities finished, x 1 = not sent yet
(function () {
  'use strict';
  const PREFIX = 'athena.track.', DEVICE = 'athena.device', KEEP_DAYS = 180, IDLE_MS = 120000, SAVE_MS = 10000, SEND_MS = 60000;
  const FIELD = { tries: 't', firsts: 'f', finished: 'd' };
  let opt = null, area = '', who = '', data = null, dirty = false, sending = false, warned = false;
  let last = Date.now(), lastInput = Date.now(), part = 0;

  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* storage full or blocked: play goes on */ } };
  const pad = n => String(n).padStart(2, '0');
  const dayOf = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());   // the local day, not UTC
  const daysAgo = n => { const d = new Date(); d.setDate(d.getDate() - n); return dayOf(d); };
  function read(player) {
    try { const d = JSON.parse(get(PREFIX + player) || 'null'); if (d && d.v === 1 && d.days) return d; } catch (e) { /* start again */ }
    return { v: 1, days: {} };
  }
  let id = '';
  function device() {
    id = id || get(DEVICE) || '';
    if (!id) { id = 'd-' + Math.random().toString(36).slice(2, 10); put(DEVICE, id); }
    return id;
  }
  function save() {
    if (!data || !dirty) return;
    const old = daysAgo(KEEP_DAYS);
    Object.keys(data.days).forEach(d => { if (d < old) delete data.days[d]; });
    put(PREFIX + who, JSON.stringify(data));
    dirty = false;
  }
  // The player's record; when the player changes, the old one is saved first
  function rec() {
    const now = opt.player();
    if (!data || now !== who) { save(); who = now; data = read(who); part = 0; }
    return data;
  }
  function cell(a) {
    const days = rec().days, day = dayOf(new Date());
    const row = days[day] || (days[day] = {});
    const c = row[a] || (row[a] = { s: 0, o: 0, t: 0, f: 0, d: 0 });
    c.x = 1; dirty = true;
    return c;
  }
  const on = () => opt && opt.enabled();

  function tick() {
    const now = Date.now(), dt = Math.min(5, (now - last) / 1000);   // a late timer counts at most 5 seconds
    last = now;
    if (!on() || !area || document.hidden || now - lastInput > IDLE_MS) return;
    rec();
    part += dt;
    const whole = Math.floor(part);
    if (whole >= 1) { part -= whole; cell(area).s += whole; }
  }
  function setArea(a) {
    if (!a) return;
    const changed = a !== area || (opt && data && opt.player() !== who);
    area = a;
    if (on() && changed) cell(a).o++;
  }
  function tally(kind, a) { if (on() && FIELD[kind]) cell(a || area)[FIELD[kind]]++; }

  const toRow = (player, day, a, c) => ({ player, day, device: device(), area: a, seconds: c.s, opens: c.o, tries: c.t, firsts: c.f, finished: c.d,
    version: opt ? opt.version : '', updated_at: new Date().toISOString() });
  // Send what changed, for every player who used this device. Totals are sent, not steps, so sending twice is safe.
  const total = c => c.s + c.o + c.t + c.f + c.d;
  async function send() {
    if (!on() || sending) return;
    rec(); save();
    const rows = [], sent = [];
    opt.players.forEach(p => {
      const days = (p === who ? data : read(p)).days;
      for (const day in days) for (const a in days[day]) {
        const c = days[day][a];
        if (c.x && rows.length < 400) { sent.push([p, day, a, total(c)]); rows.push(toRow(p, day, a, c)); }
      }
    });
    if (!rows.length) return;
    sending = true;
    try {
      const job = opt.send(rows);
      if (job) {
        await job;
        warned = false;
        save();
        opt.players.forEach(p => {
          const d = p === who ? data : read(p);
          let hit = false;
          sent.forEach(([q, day, a, n]) => { const c = q === p && d.days[day] && d.days[day][a]; if (c && total(c) === n) { delete c.x; hit = true; } });
          if (hit) put(PREFIX + p, JSON.stringify(d));
        });
      }
    } catch (e) { if (!warned) { warned = true; opt.onError(e.message); } }   // say it once; it is tried again each minute
    finally { sending = false; }
  }

  function start(options) {
    opt = options;
    ['pointerdown', 'keydown', 'wheel'].forEach(ev => document.addEventListener(ev, () => { lastInput = Date.now(); }, { passive: true, capture: true }));
    document.addEventListener('visibilitychange', () => { last = Date.now(); if (document.hidden) { save(); send(); } else lastInput = Date.now(); });
    window.addEventListener('pagehide', save);
    window.addEventListener('pageshow', e => { if (e.persisted) { data = null; dirty = false; last = Date.now(); } });   // back from the tracker page: read again
    setInterval(tick, 1000);
    setInterval(save, SAVE_MS);
    setInterval(send, SEND_MS);
    setTimeout(send, 4000);
  }

  window.Track = { start, area: setArea, tally, save, send, read, device, dayOf, daysAgo, PREFIX };
})();
