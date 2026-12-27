/* The title screen. The game itself is running behind it: Patience out on the water with Tam at the helm and Nell on the lookout in the bow, in whatever state the saved game has her.
   It is all one shot. She never leaves the picture and nothing is ever cut: every so often a sea mist comes in behind her and takes the coast away, the hours run on like clouds, and when it clears she is somewhere else.
   (While nobody can see land, she and the sea round her are picked up and put down in another place: hop.) The lettering is js/logo.js; the loading screen hands it over.
   Nothing here touches the saved game: main.js puts a made-up one in place and locks the store for as long as the title is up. */
'use strict';
W.title = (() => {
  const G = W.gfx, T = W.world, B = W.boat, V = W.wind, U = W.ui, $ = id => document.getElementById(id), el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.innerHTML = h; return e; }, X = { on: false, i: 0, t: 0, course: 0 }, S = () => W.store.S;
  /* Each: the hour in minutes, where she comes out of the mist and which way she is sailing (0 is out to sea, PI is home), and how the camera lies from her (0 south, PI/2 east), how far off and how high.
     sun, moon: where they stand, [bearing, height]. The turns from one to the next are small on purpose, so she seems only to be easing round */
  const SHOTS = X.shots = [
    { min: 556, x: -4, z: 98, yaw: -.72, a: .06, thr: .62, d: 9.2, h: 1.25, up: 1.5, fov: .76, sun: [.96, .90] },
    { min: 672, x: 266, z: 178, yaw: -.30, a: .58, thr: .50, d: 9.5, h: 1.20, up: 1.65, fov: .79, sun: [.62, 1.02] },
    { min: 1118, x: -30, z: 128, yaw: .36, a: 1.20, thr: .52, d: 9.6, h: 1.10, up: 1.5, fov: .78, sun: [-1.62, .24] },
    { min: 1238, x: 8, z: 88, yaw: -.40, a: .34, thr: .50, d: 9.4, h: 1.35, up: 1.55, fov: .78, sun: [.75, .55] },
  ];
  /* how long the weather stays clear, how long the change takes, and when in the change she is moved */ const STAY = X.STAY = 17, TURN = X.TURN = 8.4, HOP = X.HOP = 3.5, DAY = 1440;
  const calm = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, dir = ([b, h]) => [Math.sin(b) * Math.cos(h), Math.sin(h), Math.cos(b) * Math.cos(h)], slerp = (a, b, k) => { const c = clamp(v3.dot(a, b), -1, 1), w = Math.acos(c); return w < .001 ? b.slice() : v3.norm(v3.add(v3.mul(a, Math.sin((1 - k) * w) / Math.sin(w)), v3.mul(b, Math.sin(k * w) / Math.sin(w)))); }, ease = k => { k = clamp(k); return k * k * k * (k * (k * 6 - 15) + 10); };
  /* the camera and the course go to where they are wanted without a jerk: they pick up speed and lose it again */
  const go = {}, chase = (n, to, dt, w = .62) => { const q = go[n] || (go[n] = { x: to, v: 0 }); const k = Math.max(1, Math.ceil(dt * 60)), h = dt / k; for (let i = 0; i < k; i++) { q.v += (w * w * (to - q.x) - 2 * w * q.v) * h; q.x += q.v * h; } return q.x; };
  /* her, the sea she is on and everything in the air round her, moved so that she comes out at x, z. Nothing near her changes */
  const hop = X.hop = (x, z) => { const dx = x - B.x, dz = z - B.z, a = W.player.person, h = a && a.hs, h2 = X.bow && X.bow.hs; B.x += dx; B.z += dz; T.hop(dx, dz); W.wake.hop(dx, dz); V.hop(dx, dz); for (const q of [h, h2]) if (q && q.q) q.q = [q.q[0] + dx, q.q[1], q.q[2] + dz]; const c = G.cam; c.pos = [c.pos[0] + dx, c.pos[1], c.pos[2] + dz]; c.tgt = [c.tgt[0] + dx, c.tgt[1], c.tgt[2] + dz]; W.player.p = [W.player.p[0] + dx, W.player.p[1], W.player.p[2] + dz]; B.mat(); };
  /* the hours between two places, gone through by how much the light changes and not by the clock: a long dark night with nothing in it takes no time, and a sunrise gets its due */
  const road = (m0, m1) => { const E = T.env, D = ((m1 - m0) % DAY + DAY) % DAY, N = 96, P = [[m0, 0]]; let was = null, sum = 0; for (let i = 0; i <= N; i++) { const m = m0 + D * i / N; T.light(m % DAY / 60, 0); const c = [...E.top, ...E.hor, ...v3.mul(E.amb, .8), ...v3.mul(E.sunCol, .8), ...v3.mul(E.glow, .5)]; if (was) { let d = 0; for (let k = 0; k < c.length; k++) d += (c[k] - was[k]) ** 2; sum += Math.sqrt(d) + .002; P.push([m, sum]); } was = c; } T.light(m0 / 60, 0); return k => { const t = clamp(k) * sum; let i = 1; while (i < N && P[i][1] < t) i++; const [a, x] = P[i - 1], [b, y] = P[i]; return lerp(a, b, clamp((t - x) / Math.max(1e-9, y - x))) % DAY; }; };
  /* somebody else runs through the hours too: js/game/pass.js */ X.hours = road;
  const mist = m => { T.env.mist = m <= 0 ? 0 : (Math.exp(m * Math.log(120)) - 1) / 119 * .0714; T.env.open = sstep(.22, .85, m); };
  /* Nell, on a plank across the bow, with a hand up to keep the sun out of her eyes. Everybody aboard is worked out in the boat's own space, and goes with her */
  /* clear of the sail behind her and of the prow in front (test/bow.js), and on the side of it we see */ const PLANK = X.plank = { x: .27, y: 1.06, z: 2.10 }; let plankM = null;
  const lookout = dt => { const a = X.bow || (X.bow = new W.chars.Person('nell')); a.pose('lookout'); a.sp = 0; a.tilt = m4.mul(B.M, m4.trs([PLANK.x, PLANK.y, PLANK.z])); a.p = B.world([PLANK.x, PLANK.y, PLANK.z]); a.yaw = 0; a.windSp = 1 + B.speed() * .9; a.lean = [-B.roll * .5, .04 - B.pitch * .5]; a.lookT = null; a.mood = .7; a.shade(); a.update(dt); };
  const plank = () => { if (plankM) return plankM; const g = new Geo(), Q = W.kit; for (const [z, l, c] of [[-.135, 1.262, 'a9743f'], [.000, 1.100, 'b67f48'], [.135, .930, 'a26d3a']]) { Q.on(g, Q.P.wood, c); g.at([0, -.022, z], g => g.box(l, .044, .124, .008)); } return plankM = G.mesh(g); };
  /* drawn with the boat (js/game/main.js) */ X.draw = () => { if (X.sel) return X.sel.draw(); if (!X.bow || !B.on) return; G.draw(plank(), m4.mul(B.M, m4.trs([0, PLANK.y, PLANK.z])), { outline: .003 }); X.bow.draw({}); };
  /* what the light does: k of the way from this place's to the next one's. By day the sun goes down behind the sea before the moon takes over, but the light on the clouds and the water only ever turns slowly */
  const light = (s, n, k) => { const now = S().min / 60, sunset = q => q.min > 1000 && q.min < 1190, A = dir(s.sun), Z = dir(n.sun); let day = slerp(A, Z, k), night = Z; if (sunset(s) && !sunset(n)) { day = dir([s.sun[0], Math.max(-.06, s.sun[1] * (19.55 - now) / .92)]); night = Z; } else if (s.min >= 1190 || s.min < 300) night = A; T.aim = { day, night, key: slerp(A, Z, k) }; };
  /* straight to a place, already under way with the sail full: when the title opens, and while the game is loading */
  const set = X.set = i => {
    const s = SHOTS[X.i = i % SHOTS.length]; X.t = 0; X.moved = false; X.due = null; for (const k in go) delete go[k]; S().min = s.min; T.setWeather('clear', true); B.anchor = false; mist(0); G.drift = [0, 0]; W.shoals.near.length = W.shoals.far.length = 0; light(s, s, 0);
    B.on = true; B.moored = false; B.easy = .62; X.course = s.yaw; V.fix = V.a = wrapA(s.yaw + .30); V.set(); B.reset(s.x, s.z, s.yaw); const q = G.cam.pos; G.cam.pos = [0, 900, -900]; B.v = 2; for (let n = 0; n < 80; n++) B.update(.05, X.helm(.05)); G.cam.pos = q; B.x = s.x; B.z = s.z; W.wake.clear(); B.mat();
    W.aboard.reset(); W.people.reset(); W.game.takeHelm(); T.light(s.min / 60, 9);
  };
  X.enter = () => { X.on = true; set(0); };
  X.leave = () => { if (X.sel) X.sel.shut(); X.on = false; delete V.fix; delete B.easy; T.aim = null; mist(0); G.drift = [0, 0]; /* nobody is aboard now, whoever takes over */ B.on = false; B.moored = true; B.anchor = false; const a = W.player.person; if (a) a.freeHands(); };
  /* she keeps to her course, with a little weave in it so the sail and the tiller are never quite still */
  X.helm = () => { /* before anybody has worked out where they are standing this time */ if (X.due) { hop(...X.due); X.due = null; } const s = SHOTS[X.i], to = X.course + .07 * Math.sin((X.age || 0) * .33 + 1); return [clamp(-wrapA(to - B.yaw) * 2.2 - B.w * .8, -1, 1), go.thr ? go.thr.x : s.thr]; };
  X.cam = dt => {
    LOGO.frame(dt); if (X.sel) return X.sel.step(dt); lookout(dt); X.t += dt; X.age = (X.age || 0) + dt; const s = SHOTS[X.i], n = SHOTS[(X.i + 1) % SHOTS.length], m = S(), hold = calm() || U.panel || U.block; if (hold && X.t > STAY - .5 && X.t < STAY) X.t = STAY - .5;
    const c = X.t - STAY, on = c > 0, w = on && c > .5 ? n : s, tall = G.asp < 1;
    if (!on) { if (m) m.min = (m.min + dt * .6) % DAY; X.road = null; light(s, s, 0); mist(0); }
    else { if (m) { if (!X.road) X.road = road(m.min, n.min); m.min = X.road(ease((c - .3) / (TURN - .9))); } light(s, n, ease(c / TURN)); mist(c < HOP ? sstep(0, HOP - .7, c) : 1 - sstep(HOP + .5, TURN - .2, c)); if (!X.moved && c >= HOP) { X.moved = true; X.due = [n.x, n.z]; } }
    /* the wind goes round with her, so the sail stays as it is */ X.course = chase('yaw', w.yaw, dt); V.fix = V.a = wrapA(X.course + .30); chase('thr', w.thr, dt);
    const drift = .0045 * (on ? 0 : X.t - STAY / 2), a = chase('a', w.a + drift, dt), d = chase('d', w.d, dt) * (tall ? 1.35 : 1), h = chase('h', w.h, dt), up = chase('up', w.up, dt), fov = chase('fov', w.fov, dt), side = tall ? .2 : 3; X.bob = damp(X.bob ?? B.y, B.y, 1.2, dt);
    const p = [B.x + Math.sin(a) * d, 0, B.z + Math.cos(a) * d]; p[1] = Math.max(h + X.bob * .5 + .06 * Math.sin(X.age * .7), T.sea(p[0], p[2]) + .55); const r = [Math.cos(a), 0, -Math.sin(a)];
    G.cam.pos = p; G.cam.tgt = [B.x - r[0] * side, 1.5 + X.bob * .5 + (tall ? up - .55 : up), B.z - r[2] * side]; G.cam.fov = tall ? 1.0 : fov;
    if (c >= TURN) { X.i = (X.i + 1) % SHOTS.length; X.t = 0; X.moved = false; }
  };
  /* what is written over it */
  U.title = on => {
    const o = $('title'); if (o) o.remove(); if (!on) { X.leave(); return; }
    const old = W.store.load(), b = el('div'), lg = el('div', 'lg'), bs = el('div', 'bs'), row = el('div', 'mn'), first = document.querySelector('#load #logo'), from = first && place(first); b.id = 'title'; lg.append(LOGO.el()); LOGO.level = 1;
    const again = () => { if (W.store.has()) U.ask('Start again from the beginning? This will replace your saved game.', 'Start again', () => W.choose.open()); else W.choose.open(); };
    if (old) { bs.append(U.btn(`Continue <small>${old.who === 'nell' ? 'Nell' : 'Tam'}, day ${old.day}</small>`, 'c big', () => W.game.cont())); row.append(U.btn('New Game', 'l', again)); } else bs.append(U.btn('New Game', 'c big', again));
    row.append(U.btn('Settings', 'l', () => U.open('set')), U.btn('Credits', 'l', () => U.sheet('Credits', 'Two twins, one old boat, and a family to bring back together.', b => b.append(U.row('<b>Where the Tide Takes Us</b><p>Playable prototype. Design direction by its owner; code, models, music and sound made by Claude. Every model, tune and sound is generated in code, with no sampled or borrowed assets. The title is drawn from Bitter, an open typeface by Sol Matas.</p>')))));
    bs.append(row); b.append(lg, bs);
    if (innerHeight > innerWidth * 1.05) { const side = W.store.set.turn === 'side', q = U.btn(side ? 'Play upright' : 'Play sideways', 'l', () => { W.store.set.turn = side ? 'up' : 'side'; W.store.saveSet(); U.layout(); U.title(true); }); if (side) { const c = el('div', 'cn'); c.append(q); b.append(c); } else row.append(q); }
    $('over').appendChild(b);
    /* the loading screen hands the lettering over: it slides from the middle of that to its place on this */
    if (from) { b.classList.add('first'); const to = place(LOGO.el()), k = from.w / Math.max(1, to.w); LOGO.auto = false; if (LOGO.el().animate && !calm()) LOGO.el().animate([{ transform: `translate(${from.x - to.x}px,${from.y - to.y}px) scale(${k})`, transformOrigin: '0 0' }, { transform: 'none', transformOrigin: '0 0' }], { duration: 1150, delay: 120, fill: 'backwards', easing: 'cubic-bezier(.55,0,.15,1)' }); }
  };
  /* where something is on the stage, whichever way round the phone is held */ const place = e => { let x = 0, y = 0, q = e; const st = $('stage'); while (q && q !== st) { x += q.offsetLeft; y += q.offsetTop; q = q.offsetParent; } return { x, y, w: e.offsetWidth }; };
  return X;
})();
