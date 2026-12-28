/* What the boat does to the water she moves through, all of it by how fast she is going:
     a wave that curls away from each side of the bow, with spray flying off the top of it,
     a burst when she drops her bow into a sea,
     and behind her a trail of ripples that spreads as it fades.
   The white tracks and the bubbles are stamped into the foam map, as before (boat.js, gfx.js). */
'use strict';
W.wake = (() => {
  const G = W.gfx, T = W.world, B = W.boat, K = { k: 0, trail: [], hits: 0 }, LIFE = 6.4, GAP = 1.15, L = K.trail;
  /* how far out the hull is at the waterline, from the stem aft */ const HULL = [[2.22, .03], [1.9, .10], [1.6, .24], [1.3, .42], [1.0, .58], [.7, .72], [.4, .81], [.1, .86], [-.3, .89], [-.9, .88], [-1.5, .82], [-2.35, .58]];
  /* all of that is as far forward as she is long; between there and the stern she is as wide as she gets */ const beam = z => { if (B.long) z = z > B.long - .3 ? z - B.long : z > -.6 ? -.45 : z; for (let i = 1; i < HULL.length; i++) if (z >= HULL[i][0]) { const [a, b] = [HULL[i - 1], HULL[i]]; return lerp(a[1], b[1], clamp((a[0] - z) / (a[0] - b[0]))); } return .58; };
  const lit = () => { const E = T.env; return [0, 1, 2].map(i => Math.min(1, E.amb[i] * .90 + E.sunCol[i] * .72)); };
  const hash = v => { const s = Math.sin(v * 127.1) * 43758.5453; return s - Math.floor(s); };
  let run = 0, spray = 0, was = null, fall = 0, cool = 0, foam = 0;
  K.clear = () => { L.length = 0; was = null; K.k = 0; }; K.hop = (dx, dz) => { for (const q of L) { q.x += dx; q.z += dz; } };

  /* a handful of drops off one side of the bow. f: how hard */
  const fling = (s, n, f, c) => { const fx = Math.sin(B.yaw), fz = Math.cos(B.yaw), rx = Math.cos(B.yaw) * s, rz = -Math.sin(B.yaw) * s, sp = Math.max(0, B.v); for (let i = 0; i < n; i++) { const u = Math.pow(rnd(1), 1.5), z = lerp(2.2, .4, u) + B.long, p = B.at(s * (beam(z) + .06 + .50 * u * K.k + rnd(.10)), z), out = rnd(1.1, 3.6) * (.50 + .60 * f), up = rnd(2.0, 4.7) * (.50 + .55 * f), on = sp * rnd(.35, .72), r = (Math.random() < .12 ? rnd(.052, .080) : rnd(.018, .046)) * (.70 + .40 * f), life = rnd(.50, .95) * (.75 + .3 * f); T.puff({ p: [p[0], T.sea(p[0], p[1]) + rnd(.10, .40) * f, p[1]], v: [rx * out + fx * on, up, rz * out + fz * on], g: -8.6, s: r, gs: -r / life * .55, life, c, a: 1, k: 6, rot: 0 }); } };

  K.step = dt => {
    const sp = B.speed(), on = !B.moored || B.come, v = B.v, want = on && v > 0 ? clamp((v - 1.5) / 4.6, 0, 1.25) : 0; K.k = damp(K.k, want, want > K.k ? 1.8 : 2.6, dt); const k = K.k;
    for (const q of L) q.t += dt; while (L.length && L[0].t > LIFE) L.shift(); if (Math.hypot(B.x - G.cam.pos[0], B.z - G.cam.pos[2]) > 140) { was = null; return; }
    /* a ripple every so often along the way */ if (sp > .9 && on) { run += sp * dt; if (run > GAP) { run = 0; const p = B.at(0, -1.9), e = Math.atan2(Math.sin(B.yaw) * B.v + Math.cos(B.yaw) * B.s, Math.cos(B.yaw) * B.v - Math.sin(B.yaw) * B.s); L.push({ x: p[0], z: p[1], a: e, k: clamp((sp - .7) / 4.8), sp, t: 0, j: rnd(100) }); if (L.length > 38) L.shift(); } }
    /* how deep her bow is, and how fast it is going in */ const zb = 2.0 + B.long, n = B.at(0, zb), d = T.sea(n[0], n[1]) - (B.y - Math.sin(B.pitch) * zb), dd = was === null ? 0 : (d - was) / Math.max(dt, .001); was = d; fall = damp(fall, dd, 14, dt); cool -= dt;
    if (k > .16 && fall > .34 && cool <= 0) { const f = clamp(.45 + (fall - .34) * .9) * (.55 + .75 * k), c = lit(); cool = rnd(.55, .95); K.hits++; K.burst = 1; for (const s of [-1, 1]) fling(s, 12 + 26 * f | 0, .8 + .7 * f, c); for (const s of [-1, 1]) { const p = B.at(s * .55, 1.7 + B.long); G.foam(p[0], p[1], .50 + .25 * f, .55); G.ring(p[0], p[1], .2, 1.7 + f, 1.5, .8); } W.emit('slap', clamp(.25 + .6 * f)); }
    K.burst = damp(K.burst || 0, 0, 3.2, dt);
    if (k > .04) { spray += dt * (5 + 135 * k * k); const c = spray > 1 ? lit() : null; while (spray > 1) { spray--; fling(pick([-1, 1]), 1, .35 + .65 * k, c); } }
    /* white water down both sides */ foam += sp * dt; if (k > .10 && foam > .42) { foam = 0; for (const s of [-1, 1]) for (const [z, r, a] of [[1.7 + B.long, .17, .34], [.6 + B.long * .6, .24, .26], [-.7, .22, .17]]) { const p = B.at(s * (beam(z) + .12 + .10 * k + rnd(.08)), z + rnd(-.2, .2)); G.foam(p[0], p[1], r * (.8 + .5 * k), a * k); } }
  };

  /* a line on the water that can thicken and fade along its length. P: points, w: widths, a: how strong at each */
  const stroke = (P, w, c, a) => G.strip(P.map(p => [p[0], T.sea(p[0], p[1]) + .045, p[1]]), w, c, a, 1.3);
  const wide = q => 1.25 + q.t * (.42 + .125 * q.sp);
  const trail = () => {
    if (!L.length) return; const c = v3.lerp(lit(), [1, 1, 1], .12), t = T.env.t, me = [B.x, B.z];
    /* the ripples: pairs of curved strokes, their outer ends trailing, further apart the older they are */
    for (const q of L) { const age = q.t / LIFE, f = q.k * sstep(0, .5, q.t) * Math.pow(1 - age, .95) * 1.0; if (f < .02) continue; const W0 = wide(q), fx = Math.sin(q.a), fz = Math.cos(q.a), rx = fz, rz = -fx; for (const s of [-1, 1]) { const P = [], w = [], a = [], gap = hash(q.j + s), N = 6; for (let i = 0; i <= N; i++) { const u = i / N, l = lerp(.32 + .12 * gap, 1.08 + .10 * hash(q.j * 2 + s), u), y = -Math.pow(l, 1.7) * W0 * .50 + .10 * Math.sin(q.j + u * 5 + t * 1.6); P.push([q.x + rx * s * W0 * l + fx * y, q.z + rz * s * W0 * l + fz * y]); const e = Math.pow(Math.sin(PI * clamp((u + .06) / 1.12)), .55), hole = Math.abs(u - lerp(.35, .75, gap)) < .10 && gap > .45 ? .25 : 1; w.push((.055 + .085 * q.k) * (.30 + .70 * e) * (1 + age * .6)); a.push(f * e * hole); } stroke(P, w, c, a); } }
    /* and the edge of it all, one long line each side from the shoulder of the bow back along the trail */
    if (K.k > .03 || L[L.length - 1].t < 2) for (const s of [-1, 1]) { const P = [], w = [], a = [], fresh = L[L.length - 1].t < .6 && !(B.moored && !B.come), n = K.k; if (fresh) for (const [x, z, f] of [[.34, 1.75, 0], [.86, 1.05, .8], [1.20, .1, 1], [1.42, -1.0, 1]]) { const p = B.at(s * x, z); P.push(p); w.push(.05 + .06 * n); a.push(.95 * f * clamp(n * 1.6)); }
      for (let i = L.length - 1; i >= 0; i--) { const q = L[i], age = q.t / LIFE, W1 = wide(q) * 1.06 + (.08 + .60 * age) * Math.sin(q.j * 3 + t * 1.3); if (!fresh && P.length === 0 && q.t > LIFE * .9) break; P.push([q.x + Math.cos(q.a) * s * W1, q.z - Math.sin(q.a) * s * W1]); w.push((.05 + .06 * q.k) * (1 + age * .8)); a.push(.80 * q.k * sstep(.36, .02, age) * (hash(q.j + s * 3) > .42 ? 1 : .12)); if (age > .38) break; }
      if (P.length > 1) stroke(P, w, c, a); }
  };

  /* the wave at the bow: a ridge that climbs away from the planks each side, turns over and falls back, always moving, and leaves the hull as it goes aft */
  const curl = () => {
    const k = K.k; if (k < .03) return; const c = lit(), t = T.env.t, N = 22, top = Math.min(1.1, k), hi = (.14 + .42 * top) * (1 + .50 * (K.burst || 0)), len = lerp(1.3, 2.9, clamp(k)), white = c.map(v => Math.min(1, v * 1.12)), soft = [white[0] * .74, white[1] * .93, white[2]], blue = [white[0] * .34, white[1] * .76, white[2] * .96], m = clamp(k * 3.4);
    for (const s of [-1, 1]) {
      const R = [], at = (x, z, y) => { const p = B.at(s * x, z); return [p[0], T.sea(p[0], p[1]) + y, p[1]]; };
      for (let i = 0; i <= N; i++) { const u = i / N, z = 2.34 - u * len, w = beam(z), q = u * 14 + t * 9, lump = 1 + .19 * Math.sin(q + s) + .13 * Math.sin(q * 1.83 + s * 2), rise = Math.pow(Math.sin(PI * Math.pow(clamp(u * .95 + .035), .40)), .78), h = hi * rise * lump * clamp(.34 + i * .30), o = .03 + (.12 + .86 * k) * Math.pow(u, .90), off = Math.max(0, o - .24), lip = .12 + .22 * h + .10 * top * rise; R.push([at(w + off - .03, z, h * lerp(.60, .10, u) + .01), at(w + o + .02, z - .05 * u, h), at(w + o + lip * .62, z - .10 * u - .03, h * .62), at(w + o + lip * (1.05 + .22 * Math.sin(q * 1.3 + 2)), z - .16 * u - .06, .015)]); }
      for (let i = 1; i <= N; i++) { const A = R[i - 1], D = R[i], e = i => clamp(.55 + i) * Math.pow(clamp((N - i) / 7), .8) * m, a0 = e(i - 1), a1 = e(i); for (const [j, c0, c1, e0, e1] of [[0, blue, soft, .92, 1], [1, white, white, 1, 1], [2, soft, blue, 1, .80]]) G.quad4([A[j], D[j], D[j + 1], A[j + 1]], [c0, c0, c1, c1], [a0 * e0, a1 * e0, a1 * e1, a0 * e1]); }
    }
  };
  K.draw = () => { if (Math.hypot(B.x - G.cam.pos[0], B.z - G.cam.pos[2]) > 140) return; trail(); curl(); };
  return K;
})();
