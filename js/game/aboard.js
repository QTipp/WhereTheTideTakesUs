/* Getting in and out of the boat, and the anchor: the things he does aboard with his whole body.

   A crossing is a short list of footholds. One foot moves at a time while the other stays exactly where it was put, on the pier or in the boat, and his weight goes over it.
   Where his hips are follows from where his feet are and how long his legs are; nothing here is a canned jump. The boat carries his weight wherever it happens to be, so she dips and rolls by herself.

   The anchor hangs on an iron hook over the stern. It is lifted off by its wooden stock, swung once along the transom and let go; it comes back hand over hand. */
'use strict';
W.aboard = (() => {
  const G = W.gfx, T = W.world, B = W.boat, P = W.player, A = { on: null };
  const TOP = .3275, SEAT = .4725, RAIL = .775, DECK = .95; /* stern boards, after thwart, rail, pier: how high each is, the first three from the boat's own zero */
  const { HIP, HALF, SOLE, LEG, APART } = W.BODY, WT = .058; /* hip joint and ankle above the ground, the furthest a leg goes, his weight against the boat's */
  const Q = PI / 2;
  /* where he stands to steer: to port of the tiller, or beside the outboard once he has one, with its handle under his right hand */ const TILLER = [.22, TOP, -1.86], MOTOR = [-.445, TOP, -1.90]; A.helm = () => B.fitted() === 1 ? MOTOR : TILLER;
  /* how high his boots are, walking the length of the boat */ A.floor = z => lerp(.05, TOP, sstep(-1.50, -1.66, z)) + .425 * bump(z, -1.42, .17) + /* along the lids of the ice hold */ (B.long ? .4225 * sstep(-.24, -.04, z) * sstep(1.20, 1.04, z) : 0);

  /* ================= footholds =================
     f: which foot. at: 'b' in the boat (her own space), 'q' on the pier (x from its edge, z from the boat's middle). to: where the ankle goes, on what surface.
     fy: which way the boot points. y: which way his body faces by then. sw: seconds in the air. st: seconds getting his weight over it. up: how high he picks it up.
     on: how narrow the footing is, 0 to 1, which is how far his arms go out. go: how far through the step his weight starts to follow. wait: how long he stands half and half, making sure of it */
  const IN = [
    { f: 'L', at: 'b', to: [-1.095, RAIL, -1.47], fy: Q, y: Q, sw: .52, st: .20, up: .10, on: 1, go: .30, wait: .10, s: 'rail' },
    { f: 'R', at: 'b', to: [-.67, SEAT, -1.335], fy: Q, y: Q, sw: .50, st: .08, up: .09, on: .8, go: .36 },
    /* well forward on the seat, so that he goes round the end of the tiller and not through it */ { f: 'L', at: 'b', to: [-.25, SEAT, -1.400], fy: Q, y: 1.55, sw: .42, st: .05, up: .07, on: .7, go: .40 },
    { f: 'R', at: 'b', to: [.17, SEAT, -1.345], fy: .95, y: .80, sw: .42, st: .07, up: .07, on: .5, go: .42 },
    { f: 'L', at: 'b', to: [.292, TOP, -1.84], fy: .25, y: .35, sw: .44, st: .08, up: .05, on: .3, go: .45 },
    { f: 'R', at: 'b', to: [.148, TOP, -1.88], fy: -.05, y: 0, sw: .36, st: .12, up: .05, on: 0, go: .35 }];
  const OUT = [
    /* up on the seat with both feet first, and only then along it */ { f: 'L', at: 'b', to: [.275, SEAT, -1.375], fy: -.15, y: -.10, sw: .40, st: .05, up: .05, on: .3, go: .42 },
    { f: 'R', at: 'b', to: [.130, SEAT, -1.405], fy: -1.0, y: -.75, sw: .38, st: .05, up: .05, on: .5, go: .42 },
    { f: 'L', at: 'b', to: [-.27, SEAT, -1.325], fy: -Q, y: -1.5, sw: .40, st: .05, up: .06, on: .6, go: .42 },
    { f: 'R', at: 'b', to: [-.69, SEAT, -1.405], fy: -Q, y: -Q, sw: .40, st: .06, up: .07, on: .8, go: .42 },
    { f: 'L', at: 'b', to: [-1.07, RAIL, -1.36], fy: -Q, y: -Q, sw: .48, st: .18, up: .09, on: 1, go: .36, wait: .06, s: 'rail' },
    /* one boot on the pier, and a moment to be sure of it */ { f: 'R', at: 'q', to: [-.16, DECK, -1.47], fy: -Q, y: -Q, sw: .54, st: .44, up: .12, on: .9, go: .30, wait: .25, late: .12, s: 'quay' },
    { f: 'L', at: 'q', to: [-.42, DECK, -1.342], fy: -Q, y: -Q, sw: .46, st: .06, up: .135, on: .2, go: .30, s: 'quay' },
    { f: 'R', at: 'q', to: [-.42, DECK, -1.486], fy: -Q, y: -Q, sw: .32, st: .10, up: .05, on: 0, go: .30, s: 'quay' }];
  /* and with the outboard, whose place is on the side he gets in by, so he has less far to go */
  const IN1 = [IN[0], { ...IN[1], to: [-.655, SEAT, -1.420], go: .36 },
    { f: 'L', at: 'b', to: [-.373, TOP, -1.875], fy: .30, y: .50, sw: .50, st: .10, up: .06, on: .3, go: .40 },
    { f: 'R', at: 'b', to: [-.517, TOP, -1.920], fy: -.05, y: 0, sw: .38, st: .12, up: .05, on: 0, go: .35 }];
  const OUT1 = [{ f: 'R', at: 'b', to: [-.625, SEAT, -1.430], fy: -1.2, y: -.80, sw: .46, st: .10, up: .06, on: .5, go: .42 }, { ...OUT[4], sw: .54, by: [.10, .20] }, ...OUT.slice(5)];
  /* and with the inboard there is a box in front of the seat, so everything there is a little further back */ const boxed = L => L.map(s => s.to[1] === SEAT ? { ...s, to: [s.to[0], SEAT, s.to[2] - .022], on: s.on * .75 } : s), IN2 = boxed(IN), OUT2 = boxed(OUT);
  /* where the pier ends, seen from a berth */ const EDGE = 1.40;

  const hold = (h, b) => h.at === 'q' ? [b.x - EDGE + h.to[0], h.to[1] + SOLE, b.z + h.to[2]] : B.world([h.to[0], h.to[1] + SOLE, h.to[2]]);
  /* t0 the boot lifts, t1 it lands, t2 the other one lifts. Between a and b his hips travel to it: half way there as it lands, right over it half way through the next step */
  const plan = L => { let t = 0; return L.map((s, i) => { const q = { ...s, t0: t, t1: t + s.sw, t2: t + s.sw + s.st }; q.a = q.t0 + s.sw * s.go; q.b = q.t2 + (L[i + 1] ? L[i + 1].sw * .5 : .10) + (s.late || 0); t = q.t2; return q; }); };
  const RY = (y, x, z) => [Math.cos(y) * x + Math.sin(y) * z, -Math.sin(y) * x + Math.cos(y) * z];

  /* dir: 'in' or 'out'. then: what happens once he is standing where he is going */
  A.go = (dir, then) => {
    const b = B.berth, small = B.fitted() === 1, big = B.fitted() === 2, L = plan(dir === 'in' ? small ? IN1 : big ? IN2 : IN : small ? OUT1 : big ? OUT2 : OUT), X = A.on = { dir, b, L, then, t: 0, i: -1, hurry: 0, w: dir === 'in' ? 0 : .001, yaw0: dir === 'in' ? Q : 0 };
    if (dir === 'in') { /* first along the pier to the right place, keeping clear of the posts at the edge, then square to the boat */ const z = b.z - 1.42, x = b.x - EDGE; X.path = [...(Math.abs(P.p[2] - z) > .35 ? [[x - .62, lerp(P.p[2], z, .25)], [x - .62, z]] : []), [x - .14, z]]; } else { const h = A.helm(); X.start = { L: { at: 'b', to: [h[0] + APART, TOP, h[2]], fy: 0 }, R: { at: 'b', to: [h[0] - APART, TOP, h[2]], fy: 0 } }; }
    X.T = L[L.length - 1].t2 + .06; P.person.freeHands(); B.load = B.load || []; };

  /* to the edge of the pier on foot. True once he is there and facing her */
  const walk = (X, dt) => {
    const a = P.person, q = X.path[0]; let there = false; if (q) { const dx = q[0] - P.p[0], dz = q[1] - P.p[2], l = Math.hypot(dx, dz), last = X.path.length === 1, v = last ? clamp(l * 5, .5, 2.0) : 2.3, st = Math.min(l, v * dt); if (l > .012) { P.p = [P.p[0] + dx / l * st, damp(P.p[1], DECK, 14, dt), P.p[2] + dz / l * st]; if (l > .10) P.yaw = dampA(P.yaw, Math.atan2(dx, dz), 11, dt); } P.sp = damp(P.sp, last && l < .06 ? 0 : v, 12, dt); if (l < (last ? .014 : .22)) X.path.shift(); P.step += st; if (P.step > .55) { P.step = 0; W.emit('foot', 'wood'); } }
    else { P.yaw = dampA(P.yaw, Q, 10, dt); P.sp = damp(P.sp, 0, 14, dt); there = Math.abs(wrapA(P.yaw - Q)) < .06; }
    if (q && X.path.length === 1 && Math.hypot(q[0] - P.p[0], q[1] - P.p[2]) < .12) P.yaw = dampA(P.yaw, Q, 12, dt);
    a.p = P.p; a.yaw = P.yaw; a.tilt = null; a.feet = null; a.sp = P.sp; a.fast = 9; a.pose(P.sp > .12 ? 'move' : 'idle'); a.lookT = B.world([-.9, .8, -1.45]); a.lean = [damp(a.lean[0], 0, 6, dt), damp(a.lean[1], 0, 6, dt)];
    if (there) { const s = [Math.cos(P.yaw) * APART, -Math.sin(P.yaw) * APART]; X.start = {}; for (const [k, e] of [['L', 1], ['R', -1]]) X.start[k] = { at: 'w', to: [P.p[0] + s[0] * e, DECK, P.p[2] + s[1] * e], fy: P.yaw }; X.path = null; X.yaw0 = P.yaw; } return !!X.path || !there; };

  const spot = (h, X) => h.at === 'w' ? [h.to[0], h.to[1] + SOLE, h.to[2]] : hold(h, X.b), facing = h => (h.at === 'b' ? B.yaw : 0) + h.fy;
  /* everything about one moment of a crossing: where both feet are, where his hips should be over them, which way he faces and how much of him is aboard */
  const moment = (X, t) => {
    const L = X.L, cur = { L: X.start.L, R: X.start.R }, o = { now: {}, fy: {}, on2: {}, tip: { L: 0, R: 0 }, slack: { L: 0, R: 0 }, next: null, down: -1 };
    for (const k of ['L', 'R']) { o.now[k] = spot(cur[k], X); o.fy[k] = facing(cur[k]); }
    const mid = v3.lerp(o.now.L, o.now.R, .5); let x = mid[0], z = mid[2], yaw = X.yaw0, px = x, pz = z, py = yaw, on = 0, po = 0, w = X.dir === 'in' ? 0 : 1, pw = w, lean = 0; o.on = 0;
    const hm = A.helm(); let from = X.dir === 'in' ? null : [hm[0], hm[2]], share = 1; o.load = [];
    L.forEach((s, i) => {
      const c = spot(s, X);
      if (t >= s.t0) { const f = s.f, p0 = o.now[f], k = clamp((t - s.t0) / s.sw); o.on2[f] = [p0, c]; if (k < 1) { /* up first, then over; or over, then down */ const e = k * k * (3 - 2 * k), rise = c[1] > p0[1] + .02, ey = rise ? sstep(0, .62, k) : sstep(.38, 1, k), sw = Math.sin(PI * k), by = s.by || [0, 0]; o.now[f] = [lerp(p0[0], c[0], e) + by[0] * sw, lerp(p0[1], c[1], ey) + s.up * sw * (rise ? .6 + .4 * sstep(1, .8, k) : 1), lerp(p0[2], c[2], e) + by[1] * sw]; o.slack[f] = .30 * sw * sw; o.tip[f] = .55 * sstep(0, .16, k) * sstep(.66, .24, k) - .20 * sstep(.60, .84, k) * sstep(1, .90, k); o.fy[f] += wrapA(facing(s) - o.fy[f]) * e; o.next = o.next || s; } else { o.now[f] = c; o.fy[f] = facing(s); o.down = i; } } else o.next = o.next || s;
      /* his weight goes from foot to foot, and his hips with it */
      const u = s.wait ? .48 * sstep(s.a, s.t1, t) + .52 * sstep(s.t1 + s.wait, s.b, t) : sstep(s.a, s.b, t), last = i === L.length - 1, other = i ? spot(L[i - 1], X) : spot(X.start[s.f === 'L' ? 'R' : 'L'], X), yb = (s.at === 'b' ? B.yaw : 0) + s.y, r = RY(yb, s.f === 'L' ? -.034 : .034, .014), q = last ? v3.lerp(c, other, .5) : [c[0] + r[0], 0, c[2] + r[1]], uy = sstep(s.t0, s.t2, t), n = s.at === 'b' ? 1 : 0;
      x += (q[0] - px) * u; z += (q[2] - pz) * u; px = q[0]; pz = q[2]; yaw += wrapA(yb - py) * uy; py = yb; on += (s.on - po) * u; po = s.on; w += (n - pw) * u; pw = n; if (u > 0) { share = u; if (u < 1 && from) o.load.push([from[0], from[1], WT * (1 - u)]); from = n ? [s.to[0], s.to[2]] : null; }
      lean += clamp((c[1] - other[1]) * 1.3, -.10, .42) * sstep(s.t0, s.t0 + s.sw * .7, t) * sstep(s.b + .05, s.a, t); });
    if (from) o.load.push([from[0], from[1], WT * share]); Object.assign(o, { x, z, yaw, on, w, lean });
    /* a boot he is about to lift rolls up onto its toe as his weight goes off it */ { const s = L[o.down + 1]; /* more forward than up when it is coming off the rail */ const was = i => o.down > 0 && (L[i - 2] || {}).s === 'rail', n = o.down + 1, fw = was(n) ? .060 : .030, hi = was(n) ? .030 : .050; if (s && t < s.t0 && t > s.t0 - .20) { const k = sstep(s.t0 - .20, s.t0, t), f = s.f, r = RY(o.fy[f], 0, 1); o.now[f] = [o.now[f][0] + r[0] * fw * k, o.now[f][1] + hi * k, o.now[f][2] + r[1] * fw * k]; o.tip[f] = .42 * k; } else if (s && t >= s.t0) { const k = clamp((t - s.t0) / s.sw), e = (1 - k) ** 3, r = RY(facing(s.t0 && L.slice(0, o.down + 1).filter(q => q.f === s.f).pop() || X.start[s.f]), 0, 1); if (o.down >= 0) { o.now[s.f] = [o.now[s.f][0] + r[0] * fw * e, o.now[s.f][1] + hi * e, o.now[s.f][2] + r[1] * fw * e]; o.tip[s.f] = Math.max(o.tip[s.f], .42 * e); } } }
    /* rolling on to a toe or a heel, it is the toe or the heel that stays on the wood */ for (const k of ['L', 'R']) { const p = o.tip[k]; if (Math.abs(p) < .01) continue; const need = SOLE * Math.cos(p) - SOLE + (p > 0 ? .087 * Math.sin(p) : -.076 * Math.sin(p)); for (const s of o.on2[k] || [spot(X.start[k], X)]) { const d = Math.hypot(o.now[k][0] - s[0], o.now[k][2] - s[2]); if (d < .20) o.now[k][1] = Math.max(o.now[k][1], s[1] + need * sstep(.20, .12, d)); } }
    /* what each boot is over, for its toe */ o.g = {}; for (const k of ['L', 'R']) { let d = .26; for (const s of o.on2[k] || [spot(X.start[k], X)]) { const e = Math.hypot(o.now[k][0] - s[0], o.now[k][2] - s[2]); if (e < d) { d = e; o.g[k] = s[1] - SOLE; } } }
    /* as high as his legs will reach to both */ const K = .022, h = ['L', 'R'].map(k => { const j = RY(yaw, k === 'L' ? HALF : -HALF, 0), d = Math.hypot(o.now[k][0] - x - j[0], o.now[k][2] - z - j[1]); return o.now[k][1] + Math.sqrt(Math.max(.020, LEG * LEG - d * d)) + o.slack[k]; }); o.h = -K * Math.log(Math.exp(-h[0] / K) + Math.exp(-h[1] / K)) + K * .30; return o; };
  /* he bends for a step before he gets to it and comes up out of it after, never with a jolt: the lowest he will need to be round about now, and the average of that */
  const hips = (X, t) => { const n = 5, w = .10, v = []; for (let i = -2 * n; i <= 2 * n; i++) v.push(moment(X, clamp(t + i / n * w, 0, X.T)).h); let s = 0, q = 0; for (let i = -n; i <= n; i++) { let m = 9; for (let j = -n; j <= n; j++) m = Math.min(m, v[i + j + 2 * n]); const k = 1 + Math.cos(i / n * PI); s += m * k; q += k; } return s / q; };

  A.step = dt => {
    const X = A.on, a = P.person; if (X.path && walk(X, dt)) return P.p; const L = X.L;
    /* push the stick and he gets a move on */ const mv = W.input.move || [0, 0]; X.hurry = damp(X.hurry, Math.hypot(mv[0], mv[1]) > .4 ? 1 : 0, 5, dt); X.t += dt * (1 + .8 * X.hurry); const t = X.t, o = moment(X, t), w = o.w, yaw = o.yaw, hy = hips(X, t);
    while (X.i < o.down) { X.i++; land(L[X.i]); } B.load = o.load; B.loadK = X.dir === 'in' ? 1 : sstep(0, .5, t);
    const q = lerp(1, B.spec().calm, .8), M = m4.trs([0, 0, 0], B.pitch * q * w, B.yaw, B.roll * q * w), off = m4.dir(M, [0, HIP, 0]); P.p = [o.x - off[0], hy - off[1], o.z - off[2]]; P.yaw = yaw; P.sp = 0; M[12] = P.p[0]; M[13] = P.p[1]; M[14] = P.p[2];
    a.p = P.p; a.tilt = M; a.yaw = wrapA(yaw - B.yaw); a.sp = 0; a.windSp = 0; const inv = m4.inv(m4.mul(M, m4.trs([0, 0, 0], 0, a.yaw))); a.feet = { L: m4.pt(inv, o.now.L), R: m4.pt(inv, o.now.R), tL: o.tip.L, tR: o.tip.R, gL: o.g.L === undefined ? undefined : m4.pt(inv, [o.now.L[0], o.g.L, o.now.L[2]])[1], gR: o.g.R === undefined ? undefined : m4.pt(inv, [o.now.R[0], o.g.R, o.now.R[2]])[1], yL: wrapA(o.fy.L - yaw), yR: wrapA(o.fy.R - yaw), knee: [.13, .10, 1] }; a.legW = Math.max(a.legW || 0, sstep(0, .14, t));
    a.bal = damp(a.bal || 0, o.on, 9, dt); a.fast = 8; a.pose('step'); a.lean = [damp(a.lean[0], (B.roll * w) * -1.2 * Math.cos(yaw - B.yaw), 5, dt), damp(a.lean[1], o.lean, 7, dt)]; a.twist = damp(a.twist || 0, 0, 6, dt); a.effort = damp(a.effort || 0, .22 * o.on, 5, dt); a.puff = 0; a.mood = damp(a.mood, .35, 3, dt);
    /* one hand on the tiller for as long as he is beside it: it is there to be leant on, and otherwise his arm would be in it */ { const n = L.length, near = X.dir === 'in' ? t > L[n - 2].t0 + L[n - 2].sw * .45 : t < L[0].t0 + L[0].sw * .55, ST = B.steering(); if (near) { const g = m4.pt(inv, B.world(ST.at)), v = m4.dir(inv, m4.dir(B.M, ST.v)); a.give = 1.12; if (v3.dist(g, [-.134, .749, 0]) < .40) { a.grab('R', g, v, 10, [-.6, -.5, .3]); a.ik.R.over = .11; } else a.freeHands(); } else a.freeHands(); }
    /* eyes on the next foothold, until there are no more */ const n = o.next ? L.indexOf(o.next) + (t > o.next.t0 + o.next.sw * .75 ? 1 : 0) : 99; if (n < L.length - 1) { const g = spot(L[n], X); a.lookT = [g[0], g[1] + .05, g[2]]; } else a.lookT = null;
    if (t >= X.T) { A.on = null; a.feet = null; a.tilt = X.dir === 'in' ? a.tilt : null; if (X.dir === 'in') P.yaw = B.yaw; const f = X.then; f && f(P.p.slice()); }
    return P.p; };
  /* a boot comes down: a knock, a creak, a ripple round the hull, and she gives under him */
  const land = s => { W.emit('foot', 'wood'); if (s.at === 'b') { const r = s.s === 'rail'; W.emit('tread', r ? 1 : .55); B.vy -= r ? .07 : .04; B.wr -= s.to[0] * (r ? .12 : .07); B.wp += -s.to[2] * -.018; if (r) { B.s += A.on.dir === 'in' ? -.14 : 0; } for (const z of [-1.2, .2]) { const q = B.at(-1.10, z); G.ring(q[0], q[1], .18, .95, 1.6, r ? .8 : .45); } } else if (s.f === 'R' && s.sw > .5) { /* leaning on the pier pushes her off a little */ W.emit('tread', .7); } };
  /* once he is off her, or settled, the weight goes */
  A.tick = dt => { if (B.slip && (B.slip.t += dt) > .95) B.slip = null; if (!A.on && B.load && B.load.length) { B.loadK = damp(B.loadK ?? 1, 0, 1.5, dt); if (B.loadK < .02) { B.load = []; B.loadK = 0; } } if (!IR.busy) { if (IR.k === 'down' !== !!B.anchor) { IR.k = B.anchor ? 'down' : 'up'; IR.at = null; } } if (IR.fly) fly(dt); if (IR.wet > 0) { IR.wet -= dt; if (IR.M && Math.random() < dt * 26 * clamp(IR.wet)) { const q = m4.pt(IR.M, [rnd(-.16, .16), rnd(-.38, -.1), 0]); T.puff({ p: q, v: [0, -.2, 0], g: -6, s: .016, life: .5, c: [.88, .96, 1], a: .9, k: 1 }); } } };

  /* ================= the anchor ================= */
  const HOOK = [.58, .8835, -2.432], STAND = [.565, TOP, -2.115], NOTCH = [.585, 1.083, -2.312];
  const IR = A.iron = { k: 'up', t: 0, busy: null, seat: null, M: null, L: null, fly: null, at: null, wet: 0, pull: 0 };
  A.busy = () => !!A.on || !!IR.busy || !!B.come;
  A.reset = () => { A.on = null; B.come = null; B.slip = null; Object.assign(IR, { k: B.anchor ? 'down' : 'up', busy: null, seat: null, fly: null, at: null, wet: 0 }); B.load = []; B.loadK = 0; P.person.feet = null; };
  A.drop = done => { if (IR.busy || IR.k !== 'up') return; Object.assign(IR, { busy: 'drop', t: 0, seat: STAND, done, let: 0 }); };
  A.raise = done => { if (IR.busy || IR.k !== 'down') return; if (!IR.at) IR.at = B.at(1.0, -3.9); Object.assign(IR, { busy: 'raise', t: 0, seat: STAND, done, n: 0, out: 0 }); };
  /* seconds */ const DR = { lift: .24, wind: .60, heave: 1.02, let: 1.27, end: 1.66 }, PULL = [.24, .62, 1.00, 1.42, 2.06], SET = 2.46;

  /* what his hands and the iron are doing. seat is where he stands in the boat; both are in her space until it leaves his hands */
  A.work = (a, seat, dt) => {
    P.yaw = dampA(P.yaw, B.yaw + PI, 12, dt); if (Math.abs(wrapA(P.yaw - B.yaw - PI)) > .5 && IR.t === 0) { /* there isn't much room to turn round in: his hands stay in front of him, out of the way of the transom */ a.pose('move'); a.sp = 1.2; for (const [h, e] of [['L', 1], ['R', -1]]) { a.hand(h, [e * .085, .770, .215], 16); a.ik[h].dir = v3.norm([-e * .75, .25, .6]); a.ik[h].up = [0, 1, -.2]; a.ik[h].pole = [e * .35, -1, -.25]; } return; }
    IR.t += dt; const t = IR.t, r = wrapA(P.yaw - B.yaw), cr = Math.cos(r), sr = Math.sin(r), pt = p => { const x = p[0] - seat[0], z = p[2] - seat[2]; return [x * cr - z * sr, p[1] - seat[1], x * sr + z * cr]; }, dir = d => [d[0] * cr - d[2] * sr, d[1], d[0] * sr + d[2] * cr];
    a.fast = 10; a.give = 1.32; a.feet = null; a.sp = 0; a.pose('lug'); let lean = [0, 0], tw = 0, heft = 0, load = .02;
    if (IR.busy === 'drop') {
      const k1 = sstep(DR.lift, DR.wind, t), k2 = sstep(DR.wind, DR.heave, t), k3 = clamp((t - DR.heave) / (DR.let - DR.heave)), kh = Math.pow(k3, 1.5);
      if (!IR.let) { const o = v3.lerp(v3.lerp(v3.lerp(HOOK, [.575, 1.07, -2.44], k1), [.44, 1.075, -2.435], k2), [.83, 1.17, -2.52], kh), f = lerp(-.62 * k2, 1.18, kh), az = .80 * sstep(.35, 1, k3); IR.L = m4.trs(o, 0, az, f); for (const [s, e] of [['L', -1], ['R', 1]]) a.grab(s, pt(m4.pt(IR.L, [e * .078, 0, 0])), dir(m4.dir(IR.L, [-e, 0, 0])), t < DR.lift ? 16 : 40, [0, .15, 1]);
        if (t > DR.lift && !IR.up) { IR.up = 1; W.emit('clank', .5); } if (t >= DR.let) { /* away it goes */ IR.let = 1; IR.up = 0; const M = m4.mul(B.M, IR.L), q = B.at(1.20, -3.85); IR.fly = { p: m4.pos(M), to: q, t: 0, T: .72, f, az: B.yaw + az, w: 4.6 }; IR.L = null; a.freeHands(); B.wp -= .16; B.wr -= .22; B.vy += .05; W.emit('heave'); } }
      { /* right up to the transom for as long as he is reaching down over it */ IR.seat = [STAND[0], TOP, STAND[2] - .055 * (1 - k1)]; } heft = k1 * (1 - .6 * kh); lean = [lerp(-.26 * k2, .06, kh) * (IR.let ? sstep(DR.end + .2, DR.let, t) : 1), lerp(lerp(.60, .20, k1), .36, kh) * (IR.let ? sstep(DR.end + .3, DR.let + .05, t) : 1)]; tw = lerp(-.45 * k2, .55, kh) * (IR.let ? sstep(DR.end + .2, DR.let, t) : 1); load = lerp(.02, .065, k1) * (IR.let ? 0 : 1);
      a.effort = damp(a.effort || 0, IR.let ? .1 : lerp(.3, .95, kh), 10, dt); a.shock = 0; a.puff = !IR.let && k2 > .5; if (IR.fly) a.lookT = IR.fly.p; else a.lookT = B.world([.6, .7, -3.4]);
      if (IR.let && !IR.fly && t > DR.end) { IR.seat = null; IR.busy = null; }
    } else {
      /* hand over hand: while one hand draws it in, the other goes back to the rail for more */
      let j = 0; while (j < 3 && t > PULL[j + 1]) j++; const k = clamp((t - PULL[j]) / (PULL[j + 1] - PULL[j])), pulling = t > PULL[0] && t < PULL[4], e = sstep(.10, .92, k), p = pulling ? j + e : t >= PULL[4] ? 4 : 0; IR.pull = p; if (pulling && IR.n <= j && k > .12) { IR.n = j + 1; W.emit('ropepull', j); B.wp += .075; B.vy -= .04; const q = B.at(.6, -2.65); G.ring(q[0], q[1], .12, .8, 1.3, .7); }
      /* in over the rail, down and past his side: never into him */ const IN0 = [.565, 1.135, -2.335], IN1 = [.565, .930, -2.175], O = h => h === 'L' ? -1 : 1, b2 = j % 2 ? 'R' : 'L', ek = sstep(.15, .85, k), near = v3.lerp(IN0, IN1, e), back = v3.lerp(IN1, IN0, ek); near[0] += O(j % 2 ? 'L' : 'R') * lerp(.012, .155, e * e); back[0] += O(b2) * (lerp(.155, .030, ek) + .04 * Math.sin(PI * ek)); back[1] += .07 * Math.sin(PI * ek); { /* there is only just room between him and the rail */ const z = lerp(STAND[2] + .085 * sstep(0, .22, t), STAND[2] - .050, sstep(PULL[4] - .25, PULL[4] + .05, t)); IR.seat = [STAND[0], TOP, z]; } const A1 = j % 2 ? 'L' : 'R', set = sstep(PULL[4] - .10, PULL[4] + .10, t);
      /* where the iron is: far down, then up out of the water and up the stern */ const y = lerp(-3.4, .99, clamp((p - .6) / 3.4)), wasUnder = IR.under; const place = sstep(PULL[4] + .08, SET - .12, t), o = v3.lerp([.575 + .03 * Math.sin(t * 5) * (1 - place), y, lerp(-2.50, -2.455, clamp(y))], HOOK, place); if (y > -1.4) { IR.L = m4.trs(o, 0, 0, Math.sin(t * 6.2) * .16 * (1 - place) * clamp(1.3 - y)); IR.under = B.y + y - .1 < T.sea(...B.at(.58, -2.5)); if (wasUnder && !IR.under) { const q = B.at(.58, -2.55); T.splash(q[0], q[1], .75, 14); G.ring(q[0], q[1], .15, 1.3, 1.5, .9); IR.wet = 2.4; W.emit('surface'); } } else { IR.L = null; IR.under = true; }
      if (set < .5) { a.hold1 = near; const v = v3.norm(v3.sub(IN0, IN1)); for (const [h, q] of [[A1, near], [b2, back]]) { let c = pt(q); const [dp, n] = a.deep(c, .050); if (n && dp > 0) c = v3.mad(c, n, dp); a.grab(h, c, dir(v), 26, [0, .1, 1]); } IR.hand = near; }
      else if (IR.L && t < SET) { for (const [s, e2] of [['L', -1], ['R', 1]]) a.grab(s, pt(m4.pt(IR.L, [e2 * .078, 0, 0])), dir(m4.dir(IR.L, [-e2, 0, 0])), 24, [0, .15, 1]); IR.hand = null; }
      const h = pulling ? Math.sin(PI * clamp(k * 1.1)) : 0; heft = .35 + .65 * h; lean = [(j % 2 ? .10 : -.10) * h * (1 - set), lerp(.42, -.34, pulling ? e * (1 - sstep(.88, 1, k) * .5) : 0) * (1 - set) + .50 * set * (1 - sstep(SET - .1, SET + .1, t))]; tw = (j % 2 ? .30 : -.30) * (pulling ? lerp(-1, 1, e) : 0) * (1 - set); load = .03 + .06 * h; a.effort = damp(a.effort || 0, .35 + .6 * h, 10, dt); a.puff = pulling && k > .3 && k < .8; a.lookT = B.world([.6, clamp(y, -.4, .9), -2.9]);
      if (t > PULL[1] && !IR.out) { IR.out = 1; } if (t >= SET && !IR.home) { IR.home = 1; IR.L = null; IR.k = 'up'; a.freeHands(); W.emit('clank', 1); const f = IR.done; IR.done = null; f && f(); } if (t >= SET + .16) { IR.seat = null; IR.busy = null; IR.home = 0; IR.hand = null; }
    }
    a.heft = damp(a.heft || 0, heft, 12, dt); a.lean = [damp(a.lean[0], lean[0], 13, dt), damp(a.lean[1], lean[1], 13, dt)]; a.twist = damp(a.twist || 0, tw, 13, dt); a.mood = damp(a.mood, .3, 3, dt); if (!A.on) { B.load = [[.58, -2.35, load]]; B.loadK = 1; } };
  /* turning over in the air, then a great splash and the rope running out after it */
  const fly = dt => { const F = IR.fly; F.t += dt; const k = Math.min(1, F.t / F.T), y1 = T.sea(F.to[0], F.to[1]) - .2, p = [lerp(IR.fly.p0 ? F.p0[0] : (F.p0 = F.p.slice())[0], F.to[0], k), 0, lerp(F.p0[2], F.to[1], k)]; p[1] = lerp(F.p0[1], y1, k) + 4 * .52 * k * (1 - k); F.p = p; F.f += F.w * dt; IR.M = m4.trs(p, 0, F.az, F.f); if (k >= 1) { T.splash(F.to[0], F.to[1], 1.5, 26); G.ring(F.to[0], F.to[1], .2, 1.9, 1.7, 1); G.ring(F.to[0], F.to[1], .1, 1.1, 1.2, .9); G.foam(F.to[0], F.to[1], .5, .8); IR.fly = null; IR.M = null; IR.k = 'down'; IR.at = F.to.slice(); IR.sink = 0; IR.run = 1; B.wp += .10; const f = IR.done; IR.done = null; f && f(); } };

  /* ================= the mooring ropes =================
     Coming alongside: a rope from the stern goes over with his right hand, the one from the bow, led aft along the boat, with his left, each with a loop at the end that drops over its post.
     Then he leans back and draws her in. The seconds are boat.js's (B.TIE), so what he does and what she does cannot drift apart. */
  const TIE = B.TIE, CLEAT = [[-.62, 1.17, 1.95], [-.86, .98, -2.20]], PH = 1.36, LINES = [{ i: 1, h: 'R', t0: 0, t1: TIE.a1, t2: TIE.b1, sag: .13 }, { i: 0, h: 'L', t0: .56, t1: TIE.a2, t2: TIE.b2, sag: .20 }];
  const palmAt = h => m4.pt(P.person.boneWorld(h === 'R' ? 10 : 7), [0, -.040, .010]), sideOf = b => Math.sign(b.x - b.off[0]) || 1;
  A.moor = (a, seat, dt) => {
    const c = B.come, k = c.k, s = sideOf(B.berth); P.yaw = dampA(P.yaw, B.yaw - s * PI / 2, 9, dt); const r = wrapA(P.yaw - B.yaw), cr = Math.cos(r), sr = Math.sin(r), pt = p => { const x = p[0] - seat[0], z = p[2] - seat[2]; return [x * cr - z * sr, p[1] - seat[1], x * sr + z * cr]; };
    a.fast = 9; a.give = 1.16; a.feet = null; a.sp = 0; a.pose('lug'); let lean = [0, 0], tw = 0, heft = 0;
    /* swing it back, then away */ const REST = e => [e * .185, .600, .135]; for (const L of LINES) { const e = L.h === 'R' ? -1 : 1, w = sstep(L.t0, L.t1 - .16, k), f = sstep(L.t1 - .16, L.t1 + .05, k), back = sstep(L.t1 + .16, L.t1 + .42, k), h = v3.lerp(v3.lerp(REST(e), [e * .225, .565, -.05], w), [e * .17, .87, .185], f); if (k > L.t0 && k < L.t1 + .42) { a.hand(L.h, v3.lerp(h, REST(e), back), 24); const g = w * (1 - back); tw += -e * lerp(.42, -.34, f) * g; lean[1] += lerp(-.08, .30, f) * g; a.lookT = [B.berth.posts[0], 1.5, B.berth.posts[L.i ? 2 : 1]]; if (k > L.t1 && c.thrown !== L.i) { c.thrown = L.i; W.emit('ropeout'); B.wr += s * .05; } } if (k > L.t2 && !(c.on || (c.on = {}))[L.i]) { c.on[L.i] = 1; W.emit('ropeon'); } }
    /* hand over hand on the stern rope */ const u = (k - TIE.in0) / (TIE.in1 - TIE.in0); c.hand = null; if (u > -.10 && u < 1) { const j = u < .5 ? 0 : 1, q = clamp((u - j * .5) * 2), e = sstep(.06, .94, q), one = j ? 'L' : 'R', two = j ? 'R' : 'L', to = pt(CLEAT[1]), far = [-.03, .705, .235], v = v3.norm(v3.sub(to, far)), sd = one === 'L' ? 1 : -1, near = v3.lerp([-.03, .705, .235], [sd * .165, .590, .135], e), other = v3.lerp([-sd * .165, .590, .135], [-.03, .705, .235], sstep(.15, .85, q)); /* past his side, not into him */ for (const c of [near, other]) { const [dp, n] = a.deep(c, .050); if (n && dp > 0) { c[0] += n[0] * dp; c[2] += n[2] * dp; } } a.grab(one, near, v, 22, [0, .1, 1]); a.grab(two, [other[0] + (two === 'L' ? .035 : -.035), other[1], other[2]], v, 22, [0, .1, 1]); c.hand = one; const m = Math.sin(PI * q); heft = .35 + .6 * m; lean = [0, lerp(.20, -.26, e)]; tw = (j ? .16 : -.16) * lerp(-1, 1, e); if (c.pull !== j && q > .10) { c.pull = j; W.emit('ropepull', j); } a.lookT = [B.berth.posts[0], 1.2, B.berth.posts[2] + 1.6]; } else if (u >= 1) { a.freeHands(); a.lookT = null; }
    a.effort = damp(a.effort || 0, heft * .8, 9, dt); a.puff = heft > .7; a.heft = damp(a.heft || 0, heft, 10, dt); a.lean = [damp(a.lean[0], lean[0] - B.roll * .5, 11, dt), damp(a.lean[1], lean[1], 11, dt)]; a.twist = damp(a.twist || 0, tw, 12, dt); a.mood = damp(a.mood, .5, 3, dt); };
  /* letting go: the loops are flicked up off the posts and come back aboard */ A.slip = () => { if (B.berth) { B.slip = { t: 0, b: B.berth }; W.emit('ropeout'); } };
  const loopAt = (c, r, flat, a0 = 0) => [...Array(17)].map((_, i) => { const b = i / 16 * TAU + a0; return [c[0] + Math.sin(b) * r, c[1] + Math.cos(b) * r * (1 - flat), c[2] + Math.cos(b) * r * flat]; });
  const lines = () => {
    if (B.yard) return; const c = B.come, S = B.slip; if (!S && !(B.moored && B.berth) || c && c.st !== 'tie') return; const b = S ? S.b : B.berth, s = sideOf(b), n = T.env.night > .5 ? .35 : .85, col = v3.mul(ROPE, n), rib = (q, w) => G.ribbon(q, w, col, 1, 1.4), hang = (a, e, g, w = .022) => rib(sag(a, e, g, 10), w);
    for (const L of LINES) { const px = b.posts[0], pz = b.posts[L.i ? 2 : 1], cl = B.world([s * CLEAT[L.i][0], CLEAT[L.i][1], CLEAT[L.i][2] + (L.i ? 0 : B.long)]), top = [px, 1.95, pz], on = [px, PH, pz], end = [px + s * .12, PH, pz];
      if (S) { /* up, over and in */ const t = S.t - (L.i ? 0 : .10); if (t > .80) continue; const up = sstep(0, .16, t), fl = clamp((t - .14) / .42), p = fl <= 0 ? v3.lerp(on, top, up) : v3.lerp(top, v3.add(cl, [0, -.25, 0]), fl); p[1] += .55 * 4 * fl * (1 - fl); const g = lerp(L.sag, .62, sstep(.2, .8, t)), w = .022 * sstep(.80, .62, t); hang(cl, p, g, w); rib(loopAt(p, .16, 1 - fl * .8, t * 7), w); continue; }
      const k = c ? c.k : 99; if (k < L.t1) { /* in his hand, the rest of it lying along the boat */ if (k <= L.t0) continue; const h = palmAt(L.h), a = sstep(L.t0, L.t0 + .16, k); hang(cl, h, L.i ? lerp(.55, .10, sstep(L.t0, L.t1, k)) : lerp(.95, .22, sstep(L.t0, L.t1, k)), .022 * a); rib(loopAt([h[0], h[1] - .15, h[2]], .15 * a, .12), .022 * a); L.from = h; }
      else if (k < L.t2) { /* through the air, and down over the post */ const u = (k - L.t1) / (L.t2 - L.t1), f = clamp(u / .80), d = sstep(.80, 1, u), p = v3.lerp(L.from || top, top, f); p[1] += .62 * 4 * f * (1 - f) * .8; const q = v3.lerp(p, on, d); hang(cl, v3.lerp(q, end, d), lerp(.10, .34, Math.sin(PI * clamp(u))), .022); rib(loopAt(q, .162, lerp(.25, 1, sstep(.1, .75, u)), u * 6), .023); }
      else { /* made fast: two turns round the post. Tight while he is pulling on it, easy again after */ const u = c ? clamp((k - TIE.in0) / (TIE.in1 - TIE.in0)) : 1, tight = c ? Math.sin(PI * clamp(u * 1.02)) : 0; hang(cl, end, lerp(L.sag, L.i ? .02 : .10, tight)); for (const y of [PH - .03, PH + .025]) rib([...Array(17)].map((_, i) => { const e = i / 16 * TAU; return [px + Math.sin(e) * .168, y + .012 * Math.sin(e), pz + Math.cos(e) * .168]; }), .024);
        if (L.i && c && c.hand) { /* and in over the rail to his hands, the slack going down at his feet */ const h = palmAt(c.hand), d = B.world([s * -.30, .40, -2.02]); hang(cl, h, .02); hang(h, d, .06, .020); rib(loopAt([d[0], d[1], d[2]], .12, 1), .020); } } } };

  /* ---- drawing: the stern boards, the anchor wherever it is, its coil and its rope ---- */
  const mesh = n => W.assets.mesh(n), ROPE = [.86, .74, .50];
  const rope = (q, w = .0165) => { const n = T.env.night > .5 ? .35 : .90, c = v3.mul(ROPE, n); G.ribbon(q, w * 1.45, v3.mul(c, .42), 1, 1.7); G.ribbon(q, w, c, 1, 1.0); }, sag = (a, b, s, n = 8) => [...Array(n + 1)].map((_, i) => { const p = v3.lerp(a, b, i / n); p[1] -= Math.sin(i / n * PI) * s; return p; });
  A.draw = () => { const d = v3.dist([B.x, B.y, B.z], G.cam.pos); G.draw(mesh('stern'), B.M, {}); if (d > 70) return; lines(); const up = IR.k === 'up', down = IR.k === 'down', R = W.BAKED.boat.meta.anchor, N = B.world(NOTCH), C = B.world([.675, .40, -1.80]);
    if (!IR.fly) IR.M = IR.L ? m4.mul(B.M, IR.L) : up ? m4.mul(B.M, m4.trs(HOOK, 0, 0, clamp(B.roll * -.5, -.12, .12))) : null;
    if (IR.M) G.draw(mesh('anchor'), IR.M, { outline: .0022 }); IR.pay = damp(IR.pay ?? 1, down && !IR.busy ? .35 : 1, 4, .016); if (d < 32) G.draw(mesh('acoil'), m4.mul(B.M, m4.trs([.675, TOP, -1.80], 0, .5, 0, lerp(.80, 1, IR.pay), lerp(.42, 1, IR.pay), lerp(.80, 1, IR.pay))), {});
    /* the rope: up off the coil, over the rail, and away to whatever is on the end of it */ const inside = to => IR.hand ? [...sag(C, B.world(IR.hand), .05, 5), ...sag(B.world(IR.hand), N, .012, 3).slice(1)] : sag(C, N, .06, 6); let end = null; if (IR.M && !(down && !IR.fly && IR.under)) { end = m4.pt(IR.M, [0, R.eye, 0]); rope([...inside(), ...sag(N, end, IR.fly ? .10 + .25 * clamp(IR.fly.t * 2) : .015, IR.fly ? 10 : 4).slice(1)]); }
    else { /* down through the water towards where it went in. It hangs straighter as he hauls her up to it */ const at = IR.at || B.at(1.0, -3.9), k = IR.busy === 'raise' ? sstep(0, 2.4, IR.pull) : 0, D = Math.max(3, T.depth(at[0], at[1])), u = B.at(.58, -2.52), b = [lerp(at[0], u[0], k), -D, lerp(at[1], u[1], k)], m = Math.min(1, (N[1] + 1.1) / (N[1] + D)), e = v3.lerp(N, b, m); /* it leaves the rail over its outer edge, not through it */ const o = B.world([.585, 1.05, -2.375]), e2 = v3.add(e, v3.mul(v3.sub(o, N), .8)); rope([...inside(), o, ...sag(o, e2, 0, 5).slice(1)]); if (Math.random() < .02) { const f = (o[1] - T.sea(o[0], o[2])) / Math.max(.2, o[1] - e2[1]), q = v3.lerp(o, e2, clamp(f)); G.ring(q[0], q[2], .04, .30, 1.1, .5); } } };
  return A;
})();
