/* What is seen while time goes by. Neither of these is a screen with words on it: the game plays them itself, quickly, and a tap ends either one.
   night: the village from the hill behind the cottage, or from over the harbour, while the hours run past. Underneath, a little boat crosses from the moon to the sun.
   work: something is being done to the cottage. It builds itself in front of you, a piece at a time. */
'use strict';
W.pass = (() => {
  const G = W.gfx, T = W.world, X = { on: null }, S = () => W.store.S, U = () => W.ui, g = () => W.game, $ = id => document.getElementById(id), calm = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (id, c, h) => { const e = document.createElement('div'); e.id = id; if (c) e.className = c; e.innerHTML = h; return e; }, gone = () => { const e = $('pass'); if (e) e.remove(); };
  /* big letters that hop in one after the other: a line of them in ink, and the same again in cream on top, or each would cut into the one before it */
  const word = t => { const l = [...t].map((c, i) => c === ' ' ? '<i> </i>' : `<span style="--i:${i}">${c}</span>`).join(''); return `<div class="n"><div class="bk">${l}</div><div class="fr">${l}</div></div>`; };
  /* the dark between two places: quick, with nothing written on it. Or the light, first thing in the morning */
  const dark = (mid, lit) => { const f = $('fade'); U().block = true; f.innerHTML = ''; f.classList.toggle('lit', !!lit); f.classList.add('on'); setTimeout(() => { mid(); setTimeout(() => f.classList.remove('on'), 90); }, 380); };
  const free = () => { U().block = false; X.on = null; W.emit('faded'); };

  /* ================= a night ================= */
  const dir = (b, h) => [Math.sin(b) * Math.cos(h), Math.sin(h), Math.cos(b) * Math.cos(h)], turn = (a, b, k) => v3.norm(v3.lerp(a, b, k)), slow = k => { k = clamp(k); return k * k * (3 - 2 * k); };
  /* where it is watched from: pos and what is looked at, to begin with and at the end. sun: the bearing it comes up on. mid: what the shadows are worked out round */
  const VIEWS = X.views = [
    { a: [[-39, 13.5, -70], [-18, 8.4, -32]], b: [[-46.5, 18.2, -81], [-14, 9.6, -30]], fov: .82, sun: .60, mid: [-24, 0, -46] },
    { a: [[-54, 17.5, -75], [-6, 5.2, -8]], b: [[-52, 21.5, -72], [0, 4.6, 0]], fov: .76, sun: .74, mid: [-26, 0, -40] },
    { a: [[20, 17, -58], [8, 4, 4]], b: [[14, 22.5, -63], [6, 4.4, 6]], fov: .80, sun: .10, mid: [10, 0, -24] }];
  const SKIES = { clear: 'Fair', breeze: 'Fresh breeze', rain: 'Rain', fog: 'Sea fog', storm: 'Squally' };
  X.said = () => { const w = T.weather; return w === 'fog' ? 'Fog, and hardly any wind' : `${SKIES[w]}, wind blowing ${W.wind.words()}`; };
  const icon = m => { const w = T.weather, h = m / 60; return U().icons[w === 'rain' || w === 'storm' ? 'rain' : w === 'fog' ? 'fog' : h < 5.5 || h > 20 ? 'moon' : w === 'breeze' ? 'wind' : 'sun']; };
  /* eve: from the sun to the moon instead */ const STRIP = eve => { const n = 11, x0 = 34, w = 17, wave = a => `M${x0} 25` + [...Array(a)].map(() => `q${w / 4} -5 ${w / 2} 0t${w / 2} 0`).join(''), end = x0 + n * w; X.len = n * w; return `<svg class="st" viewBox="0 0 ${end + 34} 40" width="${end + 34}" height="40"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${wave(n)}" stroke="#123a55" stroke-width="8"/><path d="${wave(n)}" stroke="#fff6df" stroke-opacity=".45" stroke-width="3.4"/><path class="go" d="${wave(n)}" stroke="#fff6df" stroke-width="3.4"/></g><g stroke="#123a55" stroke-width="2.6" stroke-linejoin="round"><path d="M21 13a9.500 9.500 0 1 0 4.500 14A8 8 0 0 1 21 13z" fill="#dfe9ff" transform="translate(${eve ? end - 2 : 0} 0)"/><g transform="translate(${eve ? 17 : end + 16} 21)"><path class="ra" d="M0 -15v3M0 12v3M-15 0h3M12 0h3M-10.600 -10.600l2 2M8.600 8.600l2 2M-10.600 10.600l2 -2M8.600 -8.600l2 -2" stroke="#ffc83f" stroke-width="3.2" stroke-linecap="round"/><circle r="8" fill="#ffc83f"/></g></g><g class="bt"><path d="M-1 -2V-20L-12 -4Z" fill="#fff6df" stroke="#123a55" stroke-width="2.200" stroke-linejoin="round"/><path d="M1.500 -3V-17L9 -4Z" fill="#fff6df" stroke="#123a55" stroke-width="2.200" stroke-linejoin="round"/><path d="M-13 -1H12L8 7H-8Z" fill="#1fa3a8" stroke="#123a55" stroke-width="2.400" stroke-linejoin="round"/></g></svg>`; };
  /* from, to: minutes; to can be past midnight. title: what it says when it is over. change: what is different by the morning, done while it is dark. after: where everyone is when it is light */
  X.night = o => {
    if (X.on) return; X.on = { k: 'night', t: -1, T: calm() ? 3.6 : 5.6 };
    dark(() => {
      o.change(); const N = X.on, V = VIEWS[(S().day * 5 + (o.to > 1440 || o.to < 720 ? 0 : 1)) % VIEWS.length], G2 = o.to % 1440; W.player.indoor = false; G.outdoors = true; g().hideTam = true; U().cls('lapse', true);
      Object.assign(N, { V, o, t: 0, end: G2, dawn: G2 < 720 }); aim(o.from); N.at = W.title.hours(o.from, G2); G.redoShadows(); gone(); $('over').appendChild(el('pass', 'night', `<div class="tx"></div>${STRIP(G2 >= 720)}`)); N.box = $('pass'); N.boat = N.box.querySelector('.bt'); N.go = N.box.querySelector('.go'); N.L = N.go.getTotalLength ? N.go.getTotalLength() : 200; N.go.style.strokeDasharray = `${N.L} ${N.L}`; X.night.step(0);
    });
  };
  /* where the sun and the moon stand. Tonight's moon goes down on the right, and the sun comes up out of the sea on the left */
  const aim = m => { const N = X.on, h = m / 60, V = N.V, q = clamp((((h + 24 - 18.5) % 24)) / 10.8), a = (h - 5.1) / 14.9 * PI, sun = h < 12 ? dir(V.sun, (h - 5) * .16) : v3.norm([Math.cos(a) * .95, Math.max(-.06, Math.sin(a) * .95), .42]), moon = dir(lerp(V.sun + .42, V.sun - .62, q), .06 + .30 * Math.sin(PI * q)); T.aim = { day: sun, night: moon, key: h < 12 ? turn(moon, sun, sstep(4.4, 5.8, h)) : turn(sun, moon, sstep(19.2, 20.6, h)) }; };
  X.night.step = dt => {
    const N = X.on, k = clamp(N.t / N.T), V = N.V, tall = G.asp < 1; N.t += dt; const m = N.at(k < .12 ? 0 : slow((k - .12) / .80)); N.min = m; aim(m); T.light(m / 60, dt); /* the clouds race */ G.env.run = (G.env.run || 0) + dt * .016 * Math.sin(PI * clamp(k * 1.05)); W.wind.update(dt); const B = W.boat; B.update(dt, [0, 0]); for (const b of B.others) b.y = damp(b.y ?? 0, T.sea(b.x, b.z), 3, dt);
    const e = calm() ? 1 : slow(k); G.cam.pos = v3.lerp(V.a[0], V.b[0], e); G.cam.tgt = v3.lerp(V.a[1], V.b[1], e); G.cam.fov = tall ? 1.22 : V.fov; G.focus = V.mid; G.camBasis(); W.audio.frame(dt); T.update(dt, G.focus);
    /* the little boat */ /* and stops short of the sun if it isn't up yet */ const p = slow(clamp((k - .06) / .74)) * (N.end < 330 || N.end >= 720 ? .74 : 1); N.boat.setAttribute('transform', `translate(${(47 + (X.len - 25) * p).toFixed(1)} ${(21 + 1.6 * Math.sin(p * 69)).toFixed(1)}) rotate(${(7 * Math.cos(p * 69)).toFixed(1)})`); N.go.style.strokeDashoffset = (N.L * (1 - (13 + (X.len - 25) * p) / X.len)).toFixed(1);
    if (!N.told && k > .60) { N.told = 1; W.emit('begin'); N.box.firstChild.innerHTML = word(N.o.title) + `<div class="pill w">${icon(N.end)}<span>${X.said()}</span></div>`; if (N.end >= 330) N.box.classList.add('sun'); }
    if (N.t >= N.T && !N.over) { N.over = 1; N.lit = N.end > 330 && N.end < 1080 && T.weather !== 'storm'; dark(() => { N.back = true; N.min = null; T.aim = null; gone(); U().cls('lapse', false); g().hideTam = false; W.player.indoor = true; G.outdoors = false; W.home.light(S().min / 60); G.redoShadows(); N.o.after(); setTimeout(free, 420); }, N.lit); }
  };

  /* ================= a job on the cottage =================
     It puts itself together. What was there hops out of the way, and the new thing comes in a piece at a time, from the floor up, each landing with a knock of its own. Last of all comes whatever makes it theirs: the fire catches, or somebody sits down in it.
     The pieces are found by pieces.js. rank: which comes before which. swap: each old bit stays until the new one is on its way in. T: how long from the first to the last, in how many knocks. who: somebody who has to get up for it, and is put back. name: what belongs together though it doesn't touch ('last' comes down over whoever it is, 'tucked' is only there when it is finished).
     at, r: the middle of it and how far it reaches each way; also: anywhere else */
  const STONE = TX.stone, CLOTH = TX.pCloth, WOOD = TX.pWood, low = p => p.lo[1];
  const JOBS = X.jobs = {
    fire: { at: [3.62, .94, -.55], r: [.46, .92, .96], T: 3.9, beats: 25, swap: true, rank: p => p.tex === STONE ? low(p) : p.tex === CLOTH && p.d[1] < .04 ? 5 : low(p) > 1.42 ? 7 + Math.abs(p.c[2] + .55) * .2 + (p.d[2] > .6 ? 2 : 0) : p.tex === TX.pFlat && Math.abs(p.c[2] + .55) < .5 ? 12 : 4 + low(p) * .1, done: 'A Warm Fire' },
    bed: { at: [-2.92, .72, -1.90], r: [.72, .62, 1.02], T: 2.7, beats: 14, rank: p => p.tex !== CLOTH ? low(p) : p.d[2] > 2 ? 5 : 8 + low(p), who: 'amos', name: q => q.tex !== CLOTH || q.c[2] < -2.25 || q.d[2] > 2 ? '' : q.d[0] > 1 && q.d[1] < .03 && q.d[2] < .03 ? 'tucked' : 'last', done: 'A Proper Bed' },
    lamps: { at: [.50, .82, .10], r: [.30, .30, .30], also: [[[3.40, .62, 1.42], [.42, .60, .42]]], T: 2.3, beats: 12, rank: p => (p.c[0] > 2 ? 0 : 5) + low(p) + (p.tex === CLOTH && low(p) > .65 ? .5 : 0), done: 'New Lamps' },
    chair: { at: [2.42, .55, .55], r: [.66, .56, .66], T: 2.5, beats: 12, rank: p => p.d[0] > 2 ? 0 : (p.c[2] < .55 && p.c[0] < 2.3 ? 4 : 1) + low(p), who: 'edie', done: 'Nanny Pam’s Armchair' },
    stove: { at: [1.88, .92, -2.62], r: [1.02, .80, .40], T: 3.9, beats: 24, rank: p => p.s === 3 && p.c[2] < -3.05 ? 4 + low(p) + p.c[0] * .1 : p.s === 3 ? 8 + p.c[0] * .1 : low(p) > .92 ? 6 + low(p) * .1 : low(p), done: 'A New Kitchen' },
    rails: { at: [-3.86, .78, .10], r: [.36, .64, 1.70], T: 2.3, beats: 9, rank: p => p.long > 1.5 && p.s === 4 ? 8 : p.s === 4 ? low(p) + (p.tex === WOOD ? 0 : 2) : 9, done: 'Handrail and Ramp' },
    shelf: { at: [-1.30, 1.42, -2.80], r: [1.02, .80, .30], T: 3.5, beats: 26, rank: p => p.s === 4 ? p.tex === WOOD && p.d[2] < .1 ? 0 : p.long > 1.4 ? 1 : 2 + (p.c[1] > 1.9 ? 1 : 0) - p.c[2] * .3 : p.tex === WOOD ? 5 + p.c[0] : 7 + p.c[0] * .2, done: 'Books, Pictures, Flowers' } };
  const AIR = .46, LAND = .76, UP = .40 /* when they get up */, KIND = { [STONE]: 'stone', [WOOD]: 'wood', [CLOTH]: 'cloth', [TX.pMetal]: 'metal', [TX.gloss]: 'glass' }, luck = (i, k) => { const q = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return q - Math.floor(q); };
  /* k: which. say: what is written while it goes on. from, to: the clock, if the light should move with it. start: once, in the dark. burst: the moment it is finished. after: a little later */
  X.work = (k, o) => {
    if (X.on) return; const J = JOBS[k]; W.home.hold = true; X.on = { k: 'work', J, o, t: -1, T: 99, knocks: [], kick: 0 };
    dark(() => { const N = X.on; N.room = W.home.apart(k, J.name); if (o.start) o.start(); N.t = 0; g().hideTam = true; U().cls('lapse', true); G.redoShadows(); gone(); $('over').appendChild(el('pass', 'work', `<div class="tx">${word(o.say)}</div>`)); N.box = $('pass'); });
  };
  /* who comes when. It has to be known where it is being watched from: what is out of the picture is simply there already */
  const plan = N => {
    const J = N.J, { old, now } = N.room, c = $('c'), w = c.clientWidth, h = c.clientHeight, seen = p => { for (let i = 0; i < 9; i++) { const q = G.project(i > 7 ? p.c : [i & 1 ? p.hi[0] : p.lo[0], i & 2 ? p.hi[1] : p.lo[1], i & 4 ? p.hi[2] : p.lo[2]]); if (q[2] > .1 && q[0] > 0 && q[0] < w && q[1] > 0 && q[1] < h) return true; } return false; }, make = p => { p.m = G.mesh(p.g); p.g = null; p.un = m4.trs(v3.mul(p.c, -1)); p.see = seen(p); };
    old.forEach(make); now.forEach(make); const back = v3.norm([G.cam.pos[0] - J.at[0], 0, G.cam.pos[2] - J.at[2]]), side = [back[2], 0, -back[0]]; N.near = back; for (const p of now) { p.t = -9; p.r = J.rank(p); if (p.name === 'tucked') p.see = false; }
    const L = now.filter(p => p.see && !p.name).sort((a, b) => a.r - b.r), heavy = p => clamp(p.bulk / .09, .16, 1), all = L.reduce((a, p) => a + heavy(p), 0), B = []; let q = [], sum = 0; for (const p of L) { /* anything big for this job has a knock to itself */ if (q.length && heavy(p) > all / J.beats * 1.2) { B.push(q); q = []; } q.push(p); sum += heavy(p); if (sum >= all / J.beats * (B.length + 1) - .001) { B.push(q); q = []; } } if (q.length) B.push(q);
    /* slowly to begin with, so that you see how it goes, then as fast as anyone could, and the last few take their time */ const n = B.length, gap = i => 1.75 - 1.0 * sstep(0, .42, i / n) + .55 * sstep(.80, 1, i / n), whole = B.reduce((a, _, i) => a + gap(i), 0), k = calm() ? .5 : 1, first = J.swap ? .75 : 1.10; let t = first; B.forEach((q, i) => { if (i) t += gap(i) / whole * J.T * k; q.sort((a, b) => b.bulk - a.bulk).forEach((p, j) => { p.t = t - AIR * LAND + Math.min(.10, j * .034); }); N.knocks.push({ t, k: KIND[q[0].tex] || 'small', w: clamp(q[0].bulk / .22) }); });
    now.forEach((p, i) => { const a = clamp(.34 / p.long, .10, 1); p.away = [0, 1, 2].map(j => back[j] * (.30 + .28 * luck(i, 1)) + side[j] * (luck(i, 2) - .5) * .45 + (j === 1 ? .30 + .30 * luck(i, 3) : 0)).map(v => v * clamp(.55 / p.long, .5, 1)); p.spin = [(luck(i, 4) - .5) * 2.6 * a, (luck(i, 5) - .5) * 2.2 * a, (luck(i, 6) - .5) * 2.6 * a]; p.roll = p.d[1] < .045 && p.d[0] * p.d[2] > .6; });
    if (J.who) { N.hop = t + .16; t = N.hop + .5 * LAND; N.knocks.push({ t, k: 'cloth', w: 1 }); } for (const p of now) if (p.name === 'last') { p.t = t + .10; p.slow = 1; N.knocks.push({ t: p.t + .72, k: 'cloth', w: .5 }); } if (now.some(p => p.name === 'last')) t += .80;
    /* and what was there: from the top down, or each as the one that takes its place comes in */ const O = old.filter(p => p.see).sort((a, b) => b.hi[1] - a.hi[1]); for (const p of old) p.t = -9; O.forEach((p, i) => { p.t = (J.who ? .52 : .42) + i / O.length * .42; if (!J.swap) return; let best = null, bv = 0; for (const r of now) { let v = 1; for (let k = 0; k < 3; k++) v *= Math.max(0, Math.min(p.hi[k], r.hi[k]) - Math.max(p.lo[k], r.lo[k])); if (v > bv) { bv = v; best = r; } } if (best && best.t > 0) p.t = best.t + AIR * .42; }); if (!J.swap && O.length) for (const i of [0, .4, .8]) N.knocks.push({ t: .46 + i * .42, k: 'off', w: .5 });
    N.knocks.sort((a, b) => a.t - b.t); N.T = t + .34; N.planned = true;
  };
  const burst = () => {
    const N = X.on, J = N.J; if (N.done) return; N.done = N.t; N.room.done(); for (const p of [...N.room.old, ...N.room.now]) if (p.m) G.free(p.m); W.emit('fitted', J); if (J === JOBS.fire) W.emit('kindle'); g().hideTam = false; N.box.classList.add('new'); N.box.firstChild.innerHTML = word(J.done); G.redoShadows(); if (N.o.burst) N.o.burst();
  };
  X.work.step = dt => {
    const N = X.on, J = N.J, o = N.o; if (N.t < 0) return; if (!N.planned) { /* it is worked out when the first picture is drawn; if none ever is, get on with it all the same */ N.watched = true; if ((N.idle = (N.idle || 0) + 1) < 6) return; plan(N); } N.t += dt; const t = N.t; if (!N.sat && t > UP + .30) { N.sat = true; N.room.seat(); } N.kick = damp(N.kick, 0, 11, dt); N.min = o.from === undefined ? null : lerp(o.from, o.to, slow(clamp(t / N.T)));
    if (!N.done) { while (N.knocks.length && N.knocks[0].t <= t) { const q = N.knocks.shift(); W.emit('lay', [q.k, q.w]); N.kick = Math.max(N.kick, q.k === 'off' || q.k === 'cloth' ? .1 : .15 + .7 * q.w); } if (t >= N.T) burst(); }
    /* the fire takes hold */ W.hearth.lit = N.done && J === JOBS.fire ? clamp((t - N.done) / .7) : 1;
    if (N.done && !N.over && t > N.done + 2.1) { N.over = 1; W.hearth.lit = 1; N.box.classList.add('bye'); const b = N.box; setTimeout(() => b.remove(), 400); U().cls('lapse', false); free(); if (o.after) o.after(); }
  };
  /* p.un puts the middle of a piece at nought, so that it can be turned about it */ const SET = m4.id(), paint = (p, M) => G.draw(p.m, M === SET ? M : m4.mul(M, p.un), { by: 'room', noShadow: p.s > 0 });
  /* where a piece is on its way in: out of nowhere, over in a little arc, down with a knock, and up once more by a finger's breadth */
  const coming = (p, t) => {
    const u = (t - p.t) / (p.slow ? .95 : p.roll ? .60 : AIR); if (u <= 0) return null; if (u >= 1) return SET; const pop = u < .34 ? 1 + 2.4 * Math.pow(u / .34 - 1, 3) + 1.4 * Math.pow(u / .34 - 1, 2) : 1;
    if (p.roll) { /* a rug, rolled out */ const e = 1 - Math.pow(1 - u, 3), x = Math.max(.02, e); return m4.mul(m4.trs([p.lo[0] + p.d[0] / 2 * x, p.c[1] + .02 * (1 - e), p.c[2]]), [x, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); }
    if (p.slow) { /* a quilt, let fall */ const e = u * u * (3 - 2 * u); return m4.trs([p.c[0] + .05 * Math.sin(u * 7) * (1 - u), p.c[1] + .62 * (1 - e), p.c[2] + .22 * (1 - e)], .16 * Math.sin(u * 6) * (1 - u), 0, .12 * Math.cos(u * 7) * (1 - u), lerp(.80, 1, sstep(0, .4, u)) * pop); }
    const v = Math.min(1, u / LAND), k = Math.pow(1 - v, 1.35), up = 1 - v * v, on = u > LAND ? Math.sin(PI * (u - LAND) / (1 - LAND)) * .022 * clamp(.4 / p.long, .35, 1) : 0; return m4.trs([p.c[0] + p.away[0] * k, p.c[1] + p.away[1] * up + on, p.c[2] + p.away[2] * k], p.spin[0] * k, p.spin[1] * k, p.spin[2] * k, pop);
  };
  /* somebody who had to get up: nowhere, then in the air, then where they belong */ X.who = (id, base) => { const N = X.on; if (!N || N.k !== 'work' || N.t < 0 || N.done || N.J.who !== id) return base; const e = (N.t - UP) / .26; if (e <= 0) return base; if (e < 1) return m4.mul(m4.trs([base[12], base[13] + .34 * e * (1.6 - e), base[14]], 0, 0, 0, Math.max(.01, 1 + .9 * e - 1.9 * e * e)), m4.mul(m4.trs([-base[12], -base[13], -base[14]]), base)); const u = N.hop ? (N.t - N.hop) / .5 : 0; if (u <= 0) return null; if (u >= 1) return base; const v = Math.min(1, u / LAND), y = .60 * (1 - v * v) + (u > LAND ? .03 * Math.sin(PI * (u - LAND) / (1 - LAND)) : 0), s = u < .3 ? 1 + 2.4 * Math.pow(u / .3 - 1, 3) + 1.4 * Math.pow(u / .3 - 1, 2) : 1, o = [base[12], base[13], base[14]]; return m4.mul(m4.trs([o[0] + N.near[0] * .3 * (1 - v), o[1] + y, o[2] + N.near[2] * .3 * (1 - v)], 0, 0, 0, Math.max(.01, s)), m4.mul(m4.trs(v3.mul(o, -1)), base)); };
  X.work.draw = () => {
    const N = X.on, J = N.J; if (N.t < 0) return; if (!N.planned) { /* not before the camera has got there */ if (!N.watched) return; plan(N); } const t = N.t, out = N.done ? t - N.done : 0;
    if (!N.done) { const hid = W.home.meshes.map(m => m.n && v3.dot(m.n, v3.sub(G.cam.pos, m.o)) < .05); for (const p of N.room.now) { if (hid[p.s] || p.name === 'tucked') continue; const M = p.see ? coming(p, t) : SET; if (M) paint(p, M); }
      for (const p of N.room.old) { const u = (t - p.t) / .28; if (u >= 1 || hid[p.s]) continue; const e = clamp(u), s = 1 + .9 * e - 1.9 * e * e; paint(p, m4.trs([p.c[0] + N.near[0] * .20 * e, p.c[1] + .26 * e * (1.6 - e), p.c[2] + N.near[2] * .20 * e], 0, .5 * e, .35 * e, Math.max(.01, s))); } }
    /* a twinkle or two on it when it is done */ if (N.done && out > .20 && out < 1.8) { const R = G.R, Up = G.U; [[J.at, J.r], ...(J.also || [])].forEach(([at, r], n) => { const rx = Math.abs(R[0]) * r[0] + Math.abs(R[2]) * r[2]; for (let i = 0; i < 8; i++) { const f = a => (i * a + .37 + n * .2) % 1 * 2 - 1, u = (out - .20 - i * .09) / .55; if (u > 0 && u < 1) G.sprite([0, 1, 2].map(j => at[j] + R[j] * rx * f(.7549) + Up[j] * r[1] * f(.5698) + N.near[j] * (.12 + .5 * r[0])), .15 * Math.sin(PI * u), [1, .97, .80], 1, 5, 0, u * .9); } }); }
  };

  /* once a step and once a picture, from main.js. Outdoors it is the whole of what happens, so nobody walks into anything while it runs */
  X.away = () => W.plates.away() || !!X.on && X.on.k === 'night' && X.on.t >= 0 && !X.on.back; X.step = dt => { if (W.plates.away()) return W.plates.step(dt); if (X.on && X.on.t >= 0 && !X.on.back) X[X.on.k].step(dt); }; X.draw = () => { if (X.on && X.on.k === 'work') X.work.draw(); };
  /* a tap is enough of that */ X.skip = () => { const N = X.on; if (!N || N.t < .35 || N.over) return; if (N.k === 'night') N.t = Math.max(N.t, N.T); else if (!N.done) { N.t = Math.max(N.t, N.T); } else N.t = Math.max(N.t, N.done + 2.1); };
  addEventListener('pointerdown', () => X.skip(), true); addEventListener('keydown', e => { if (['Space', 'Enter', 'KeyE', 'Escape'].includes(e.code)) X.skip(); }, true);
  return X;
})();
