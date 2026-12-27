/* Fuel: what the motor burns, the gauge that shows it, the pump on the quay that sells it, and what happens when there is none left.
   With a dry tank Tam gets the oars out. It is slow, but she can always be got home. And Maud will take the motor off for nothing, and put it back for nothing. */
'use strict';
W.fuel = (() => {
  const L = {}, B = W.boat, D = W.data.fuel, G = W.gfx, T = W.world, P = W.player, S = () => W.store.S, b = () => S().boat, U = () => W.ui, F = 1.5, PUMP = W.yard.pump;
  /* what the engine he owns can carry, and a full one */ L.tank = () => D.tank[b().engine] || 0; L.left = () => b().fuel; L.fill = () => { b().fuel = L.tank(); low = 0; }; L.reset = () => { low = 0; };
  /* how far it is back to the pier by water: there is a headland on either side to go round */
  const TIPS = [[122, 104], [-88, 88]]; L.way = () => { const q = B.berths[0], d = (a, b, c, e) => Math.hypot(a - c, b - e), k = B.x > TIPS[0][0] ? 0 : B.x < TIPS[1][0] ? 1 : -1; if (k >= 0) { const [x, z] = TIPS[k], f = (x - B.x) / (q.x - B.x); if (lerp(B.z, q.z, f) < z) return { d: d(B.x, B.z, x, z) + d(x, z, q.x, q.z), at: [x, z] }; } return { d: d(B.x, B.z, q.x, q.z), at: null }; };
  /* what it takes to get there, with something to spare */
  L.home = () => { const m = B.fitted(); return L.way().d / (6.6 * W.data.boat.engine.levels[m].v) * D.burn[m] * 1.35 + .35; };
  let low = 0; const half = v => (Math.round(v * 2) / 2).toString();
  L.update = dt => { const m = B.motor(); if (!m || !B.on || B.moored || B.anchor) return; const q = b(); q.fuel = Math.max(0, q.fuel - D.burn[m] * (D.idle + (1 - D.idle) * Math.abs(B.thr)) * dt); if (!q.fuel) { low = 2; return W.emit('dry'); } const h = L.home(); if (!low && q.fuel < h) { low = 1; W.emit('lowfuel'); } else if (low && q.fuel > h * 1.6) low = 0; };
  /* for a sentence */ L.words = () => { const v = b().fuel; return v < .3 ? 'Nothing' : v < .75 ? 'Half a litre' : `${half(v)} litre${v < 1.25 ? '' : 's'}`; };
  /* once he is back on dry land the next warning is a new one */ W.on('mode', m => { if (m === 'walk') low = 0; });

  W.on('lowfuel', () => U().toast('You’re low on fuel. Head home', 'fuel', 1)); W.on('dry', () => U().toast('You’re out of fuel, so you’ll have to row', 'fuel', 1));

  /* ================= the gauge ================= in the place of the wind dial, and made like it */
  const arc = (r, p, q) => { const a = t => `${(Math.sin(t * PI / 180) * r).toFixed(2)} ${(-Math.cos(t * PI / 180) * r).toFixed(2)}`; return `M${a(p)}A${r} ${r} 0 ${q - p > 180 ? 1 : 0} 1 ${a(q)}`; }, A0 = -118, A1 = 118;
  const CAN = '<path d="M-7 12V-7Q-7 -10 -4 -10H4Q7 -10 7 -7V12ZM-9 12H9M-3.500 -6H3.500V-1H-3.500ZM7 -5L11 -1V7Q11 9.500 9 9.500T7 7" fill="none" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/>'; L.icon = `<svg viewBox="-16 -16 32 32" stroke="currentColor">${CAN}</svg>`;
  L.svg = () => `<svg class="dial" viewBox="-50 -50 100 100"><circle r="47" fill="#123a55" stroke="#fff6df" stroke-width="5"/><g fill="none" stroke-width="9"><path d="${arc(36.8, A0, -70)}" stroke="#f0563a"/><path d="${arc(36.8, -65, -14)}" stroke="#f4b430"/><path d="${arc(36.8, -9, A1)}" stroke="#4fd996"/></g><g fill="#fff6df" font-family="Fira Sans,sans-serif" font-weight="600" font-size="13" text-anchor="middle"><text x="-21" y="33">E</text><text x="21" y="33">F</text></g><g stroke="#8fb3c8" transform="translate(0 20) scale(.62)">${CAN}</g><g class="n"><path d="M-3.600 6L0 -30L3.600 6Z" fill="#fff6df" stroke="#123a55" stroke-width="1.600" stroke-linejoin="round"/></g><circle r="6.500" fill="#fff6df" stroke="#123a55" stroke-width="2"/></svg>`;
  let el = null, was = '';
  L.gauge = () => { el = el || document.getElementById('fuel'); if (!el || !S() || !b().engine) return; const t = L.tank(), v = b().fuel, k = clamp(v / t), a = (Math.round(lerp(A0, A1, k) * 2) / 2).toFixed(1), n = v <= 0 ? 'Empty' : `${v < .5 ? '½' : half(v)} / ${t} L`, c = v <= 0 ? 'out' : low || k < .22 ? 'low' : k < .45 ? 'mid' : '', key = a + n + c; if (key === was) return; was = key; el.querySelector('.n').setAttribute('transform', `rotate(${a})`); if (el.lastChild.textContent !== n) { el.lastChild.textContent = n; el.setAttribute('aria-label', `Fuel: ${n}`); } if (el.className !== c) el.className = c; };

  /* ================= the pump ================= he works the handle and it goes in by the litre, for as long as you hold the button, the tank has room and the coins last */
  const X = L.at = { on: false }, FACE = PUMP.yaw - PI, R = .93, HI = .42, LO = -.60, made = {};
  const place = a => [PUMP.x + Math.sin(a) * R, F, PUMP.z + Math.cos(a) * R], MINE = PUMP.yaw;
  L.near = () => !P.indoor && Math.hypot(P.p[0] - PUMP.x, P.p[2] - PUMP.z) < 2.2;
  L.open = () => { const q = b(); if (!B.fitted()) return U().toast('The motor’s at Maud’s boatyard. She’ll put it back on for free', 'boat'); if (q.fuel >= L.tank() - .2) return U().toast('The tank is full', 'fuel'); if (S().coins < 1) return U().toast('You’ve got no coins for fuel. Maud can take the motor off for free', 'coin');
    Object.assign(X, { on: true, st: 'go', t: 0, hold: 0, u: 0, run: 0, acc: 0, got: 0, bowl: .30, end: 0, a: Math.atan2(P.p[0] - PUMP.x, P.p[2] - PUMP.z), r: Math.hypot(P.p[0] - PUMP.x, P.p[2] - PUMP.z), th: HI }); P.sp = 0; W.game.setMode('pump'); W.cam.frame(L.shot(), 3.2); W.story.say(`Hold <b>Pump</b> to fill the tank. ${D.price} coins a litre`, 5); };
  L.close = () => { if (!X.on || X.st === 'off') return; X.on = false; X.hold = 0; W.story.say('', 0); W.cam.frame(null); W.game.setMode('walk'); W.store.save(); };
  /* from the side, where you can see his hands, with Patience lying at the pier beyond */
  L.shot = () => G.asp < 1 ? { pos: [PUMP.x - 3.15, F + 1.95, PUMP.z - 2.55], tgt: [PUMP.x + .05, F + .98, PUMP.z - .36], fov: .96 } : { pos: [PUMP.x - 2.85, F + 1.62, PUMP.z - 1.95], tgt: [PUMP.x + .30, F + 1.00, PUMP.z - .30], fov: .74 };
  L.actions = () => X.end || U().block ? [] : [{ id: 'pump', label: 'Pump', icon: 'fuel', slot: 0, key: 'Space', down: () => { X.hold = 1; }, up: () => { X.hold = 0; } }, { id: 'done', label: 'Done', icon: 'hand', slot: 1, key: 'KeyE', fn: L.close }];
  L.step = dt => {
    const a = P.person, q = b(), s = S(); X.t += dt; a.tilt = null; a.feet = null; P.sp = 0;
    if (X.st === 'go') { /* round to the handle, never through the pump */ let d = wrapA(MINE - X.a); const far = Math.abs(d) * R + Math.abs(X.r - R), st = Math.min(1, 1.9 * dt / Math.max(far, .001)), p0 = P.p; X.a = wrapA(X.a + d * st); X.r = lerp(X.r, R + .22 * Math.min(1, Math.abs(d)), Math.min(1, st * 1.4)); const p = [PUMP.x + Math.sin(X.a) * X.r, F, PUMP.z + Math.cos(X.a) * X.r]; P.p = p; if (far > .10) { P.yaw = dampA(P.yaw, Math.atan2(p[0] - p0[0], p[2] - p0[2]), 12, dt); a.pose('move'); a.fast = 12; a.sp = 1.7; a.freeHands(); } else { X.st = 'at'; X.t = 0; } }
    if (X.st === 'at') {
      P.p = place(MINE); P.yaw = dampA(P.yaw, MINE + PI, 12, dt); a.sp = 0; const T1 = .94, UP = .46, go = X.hold && !X.end && X.t > .30;
      /* a stroke once begun is finished: down with his weight on it, and up again */ if (go || X.u > 0) { const w = X.u; X.u += dt / T1; if (w === 0 || w < .001) { W.emit('pumpdown'); } if (w < 1 - UP && X.u >= 1 - UP) W.emit('pumpup'); if (X.u >= 1) { X.u = 0; } }
      const u = X.u, down = u < 1 - UP ? sstep(0, 1, u / (1 - UP)) : 1 - sstep(0, 1, (u - 1 + UP) / UP); X.th = lerp(HI, LO, down); const pushing = u > 0 && u < 1 - UP;
      /* it is sold a coin's worth at a time */ const each = 1 / D.price; if (pushing) { X.acc += dt / (T1 * (1 - UP)) * L.tank() / 5; while (X.acc >= each) { X.acc -= each; if (X.end) break; if (s.coins < 1 || q.fuel >= L.tank() - .01) break; s.coins--; q.fuel = Math.min(L.tank(), q.fuel + each); X.got++; X.fill = .30; } }
      X.fill = Math.max(0, (X.fill || 0) - dt); if (X.fill > 0 && (X.gl = (X.gl || 0) - dt) <= 0) { X.gl = rnd(.09, .16); W.emit('glug', q.fuel / L.tank()); } X.bowl = damp(X.bowl, X.fill > 0 ? .80 - .22 * Math.sin(X.t * 9) : .30, 4, dt);
      if (!X.end && X.got && q.fuel >= L.tank() - .01) { q.fuel = L.tank(); X.end = 1; X.out = 1.5; low = 0; W.emit('tankfull'); U().toast('The tank is full', 'fuel', 1); } else if (!X.end && s.coins < 1) { X.end = 1; X.out = 1.7; U().toast(`You’ve run out of coins. There are ${half(q.fuel)} litres in the tank`, 'coin'); }
      if (X.end && (X.out -= dt) <= 0) L.close();
      /* both hands on the bar */ const h = L.bar(X.th), y = h[1] - F, z = R - PUMP.lever[2] - Math.cos(X.th) * PUMP.arm, turned = Math.abs(wrapA(P.yaw - MINE - PI)); a.give = 1.12; a.lean = [0, damp(a.lean[1], .06 + .30 * down, 14, dt)]; a.effort = damp(a.effort || 0, pushing ? .7 : 0, 9, dt); a.grin = X.end && q.fuel >= L.tank() - .01; a.mood = damp(a.mood, X.end ? 1 : .4, 4, dt); if (turned < .6) for (const [n, k] of [['L', 1], ['R', -1]]) a.grab(n, [k * .085, y, z], [k, 0, 0], X.t < .35 ? 12 : 30, [0, -.35, 1]); else a.freeHands(); a.lookT = X.end ? [PUMP.x - 2.2, F + 1.4, PUMP.z - 3] : X.fill > 0 ? [PUMP.x, F + PUMP.bowl[0] + .25, PUMP.z] : h; a.pose(X.end ? 'idle' : 'work'); if (X.end) a.freeHands(); }
    a.p = P.p; a.yaw = P.yaw; return P.p; };
  /* the middle of the bar, for an angle of the handle */ L.bar = th => { const s = Math.sin(PUMP.yaw), c = Math.cos(PUMP.yaw), z = PUMP.lever[2] + Math.cos(th) * PUMP.arm; return [PUMP.x + s * z, F + PUMP.lever[1] + Math.sin(th) * PUMP.arm, PUMP.z + c * z]; };
  const make = { handle(g) { g.tex = TX.gloss; g.col = hex('4a5862'); g.tube([[0, 0, -.035], [0, 0, .06], [0, 0, PUMP.arm]], [[.024, .015], [.021, .014], [.016, .013]], 8); g.at([0, 0, 0], g => g.at(m4.trs([-.036, 0, 0], 0, 0, -PI / 2), g => g.cyl(.024, .024, .072, 10))); g.tex = TX.wood; g.col = hex('b06f34'); g.tube([[-.155, 0, PUMP.arm], [-.09, 0, PUMP.arm], [.09, 0, PUMP.arm], [.155, 0, PUMP.arm]], [.0155, .0175, .0175, .0155], 10); }, fill(g) { g.tex = TX.gloss; g.col = hex('f2a92c'); g.cyl(PUMP.bowl[2], PUMP.bowl[2], 1, 18); } };
  const mesh = n => { if (!made[n]) { const g = new Geo(); g.rim = .3; g.ao = 1; make[n](g); made[n] = G.mesh(g); } return made[n]; };
  L.draw = () => { if (!G.outdoors) return; const d = Math.hypot(G.cam.pos[0] - PUMP.x, G.cam.pos[2] - PUMP.z); if (d > 70) return; const M = m4.trs([PUMP.x, F, PUMP.z], 0, PUMP.yaw), l = PUMP.lever; G.draw(mesh('handle'), m4.mul(M, m4.trs(l, -(X.on ? X.th : HI))), { outline: d < 9 ? .0018 : 0 }); const [y0, y1] = PUMP.bowl; G.draw(mesh('fill'), m4.mul(M, m4.basis([1, 0, 0], [0, (y1 - y0) * (X.on ? X.bowl : .30), 0], [0, 0, 1], [0, y0 - .005, 0])), {}); };
  return L;
})();
