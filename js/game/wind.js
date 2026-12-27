/* The wind: which way it blows, how hard, and what that means under sail.
   Angles are the way it blows TOWARDS, in the same terms as headings: 0 is south, out to sea; PI is north, back to the land.
   It keeps the coast's own hours. Before sunrise it comes off the land and takes you out; by late morning it comes off the sea and brings you home. */
'use strict';
W.wind = (() => {
  const T = W.world, G = W.gfx, S = () => W.store.S, V = { a: 0, k: .5, gust: 1, dir: [0, 0, 1], told: null };
  /* no sail works within 50 degrees of straight into it */ V.NO = 130 * PI / 180; V.OK = 119 * PI / 180; /* and within 40 of straight behind, it gives everything */ V.GO = 40 * PI / 180;
  V.at = (day, h) => {
    const r = i => hash2(day * 13 + i, 47) - .5, out = r(1) * 1.35, home = PI + r(2) * 1.35, turn = r(3) > 0 ? 1 : -1, wander = .13 * Math.sin(h * 1.9 + day) + .07 * Math.sin(h * 4.3 + day * 2);
    const go = (a, b, k) => a + (turn > 0 ? ((b - a) % TAU + TAU) % TAU : -(((a - b) % TAU + TAU) % TAU)) * k; let a;
    if (h < 7.6) a = out; else if (h < 10.2) a = go(out, home, sstep(7.6, 10.2, h)); else if (h < 17.6) a = home; else if (h < 21) a = go(home, out, sstep(17.6, 21, h)); else a = out; return wrapA(a + wander);
  };
  /* the first morning is kind: it blows to Gull Cove while Tam is learning, then comes round for the trip home */
  const target = () => { const s = S(); if (!s) return -.9; if (V.fix !== undefined) return V.fix; if (W.sailing && W.sailing.on) return -.06 + .05 * Math.sin(T.env.t * .13); const st = s.story.step; if (st < 10) return -.86 + .08 * Math.sin(T.env.t * .11); if (st < 13) return 2.15 + .08 * Math.sin(T.env.t * .11); return V.at(s.day, s.min / 60); };
  V.set = () => { V.a = wrapA(target()); V.told = V.a; };
  V.update = dt => { const E = T.env, t = E.t, to = target(); V.a = wrapA(dampA(V.a, to, .22, dt)); V.gust = 1 + (.10 * Math.sin(t * .83) + .07 * Math.sin(t * 1.71 + 1) + .05 * Math.sin(t * 3.3 + 2)) * clamp(.5 + E.wind * .6); V.k = E.wind; V.dir = [Math.sin(V.a), 0, Math.cos(V.a)]; if (V.told === null) V.told = V.a; /* say so once it has finished turning, not half way round */ if (S() && Math.abs(wrapA(V.a - V.told)) > 1.2 && Math.abs(wrapA(V.a - to)) < .16) { V.told = V.a; W.emit('windshift', V.words()); } };
  /* how far off the stern it is for a given heading: 0 dead behind, PI straight in the face; positive when it pushes to port */
  V.rel = yaw => wrapA(V.a - yaw);
  /* share of top speed the sail can give: everything with the wind behind, about two thirds across it, half when close to it */
  V.drive = d => { d = Math.abs(d); return d < V.GO ? 1 : lerp(1, .52, clamp((d - V.GO) / (V.NO - V.GO))); };
  /* which part of the dial a heading falls in: 'go', 'side' or 'row' */ V.zone = d => { d = Math.abs(d); return d < V.GO ? 'go' : d < V.NO ? 'side' : 'row'; };
  V.force = () => lerp(.74, 1, sstep(.10, .42, T.env.wind)) + .07 * clamp((T.env.wind - .45) / .55);
  V.words = () => { const c = Math.cos(V.a), s = Math.sin(V.a); return c > .75 ? 'out to sea' : c < -.75 ? 'in towards the harbour' : s > 0 ? 'east along the coast' : 'west along the coast'; };
  /* a few long threads of moving air, so the direction can be read off the sea as well as off the dial */
  const N = 16, st = []; const born = (o, far) => { const C = G.cam, f = v3.norm(v3.sub(C.tgt, C.pos)), a = Math.atan2(f[0], f[2]) + rnd(-.80, .80), d = rnd(9, 30); return Object.assign(o, { p: [C.pos[0] + Math.sin(a) * d - V.dir[0] * 5, 0, C.pos[2] + Math.cos(a) * d - V.dir[2] * 5], y: rnd(.5, 4.0), t: far ? rnd(-3, 0) : rnd(-1.2, 0), T: rnd(1.5, 2.4), l: rnd(4.0, 8.0), w: rnd(TAU), s: rnd(.75, 1.2) }); };
  V.hop = (dx, dz) => { for (const o of st) { o.p[0] += dx; o.p[2] += dz; } };
  V.draw = dt => { if (!G.outdoors || !S()) return; const E = T.env, sail = W.game.mode === 'sail', many = Math.round(N * (sail ? 1 : .45) * clamp(.35 + E.wind * .8)); while (st.length < N) st.push(born({}, 1)); const c = v3.lerp([1, 1, 1], [.62, .72, .86], E.night);
    for (let i = 0; i < many; i++) { const o = st[i]; o.t += dt; if (o.t > o.T) born(o); if (o.t < 0) continue; const v = (7 + 6 * E.wind) * o.s, k = o.t / o.T, head = v * o.t, al = Math.sin(k * PI) * (sail ? .74 : .40); let prev = null; const y0 = Math.max(T.sea(o.p[0], o.p[2]), T.height(o.p[0], o.p[2])) + o.y; for (let j = 0; j <= 9; j++) { const q = j / 9, x = head - o.l * q, z = Math.sin(x * .55 + o.w) * .20, p = [o.p[0] + V.dir[0] * x + V.dir[2] * z, y0 + Math.sin(x * .42 + o.w * 2) * .16, o.p[2] + V.dir[2] * x - V.dir[0] * z]; if (prev) G.ribbon([prev, p], clamp(v3.dist(p, G.cam.pos) * .0034, .008, .10) * (.35 + .65 * Math.sin((q - .055) * PI)), c, al * Math.pow(Math.sin((q - .055) * PI), .7), 1.7); prev = p; } } };
  return V;
})();
