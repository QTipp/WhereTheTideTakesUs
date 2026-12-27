/* Tam (or Nell) on foot, and the camera that follows everything. */
'use strict';
W.cam = (() => {
  const G = W.gfx, C = { yaw: 0, pitch: .28, dist: 5, tgt: [0, 2, 0], want: { dist: 5, h: 1.25, fov: .82, side: 0, lo: -.12, hi: 1.1, pitch: .28 }, k: 1, shake: 0, cut: true, focus: null, idle: 9 };
  /* a fixed shot: {pos,tgt,fov}; null returns to the orbit */
  C.shot = null; C.blend = 0;
  C.set = (o, cut) => { Object.assign(C.want, { side: 0, lo: -.12, hi: 1.1, fov: .82 }, o); if (cut) C.cut = true; };
  C.frame = (s, k = 3) => { C.shot = s; C.shotK = k; };
  const blocked = p => { if (!G.outdoors) return W.home ? W.room().camHit(p) : false; for (const q of W.world.rocks) { const dx = p[0] - q[0], dz = p[2] - q[1], m = q[2] * 1.15 + .3; if (dx * dx + dz * dz < m * m && p[1] < q[2] * 1.3) return true; } return W.world.solid(p, .22) || p[1] < W.world.height(p[0], p[2]) + .28 || (W.world.ground(p[0], p[2]).h > 0 && p[1] < W.world.ground(p[0], p[2]).h + .25); };
  C.update = (dt, base, look, o = {}) => {
    const w = C.want; C.idle = look[0] || look[1] ? 0 : C.idle + dt; C.yaw = wrapA(C.yaw - look[0]); C.pitch = clamp(C.pitch + look[1], w.lo, w.hi); if (o.follow !== undefined && C.idle > (o.wait ?? 1.6)) C.yaw = dampA(C.yaw, o.follow, o.fk ?? 1.4, dt); if (o.pitch !== undefined && C.idle > (o.wait ?? 1.6)) C.pitch = damp(C.pitch, o.pitch, 1.4, dt);
    const port = G.asp && G.asp < 1 ? 1.32 : 1; C.fov = damp(C.fov ?? w.fov, w.fov * port, C.cut ? 99 : 4, dt); C.d = damp(C.d ?? w.dist, w.dist * (C.zoom || 1), C.cut ? 99 : 3.5, dt); C.side = damp(C.side ?? 0, w.side, C.cut ? 99 : 4, dt); C.h = damp(C.h ?? w.h, w.h, C.cut ? 99 : 5, dt);
    const T = [base[0], base[1] + C.h, base[2]]; C.tgt = C.cut ? T : [damp(C.tgt[0], T[0], o.stiff ?? 13, dt), damp(C.tgt[1], T[1], o.vk ?? 7, dt), damp(C.tgt[2], T[2], o.stiff ?? 13, dt)];
    const cp = Math.cos(C.pitch), dir = [Math.sin(C.yaw) * cp, Math.sin(C.pitch), Math.cos(C.yaw) * cp], rt = [Math.cos(C.yaw), 0, -Math.sin(C.yaw)]; const pivot = v3.mad(C.tgt, rt, C.side); let d = C.d; for (let i = 1; i <= 10; i++) { const q = C.d * i / 10; if (blocked(v3.mad(pivot, dir, q))) { d = Math.max(.7, q - C.d / 10 * .9); break; } } C.free = d < (C.free ?? d) ? damp(C.free ?? d, d, 22, dt) : damp(C.free ?? d, d, 3, dt); if (C.cut) C.free = d;
    let pos = v3.mad(pivot, dir, C.free), tgt = pivot; if (G.outdoors) pos[1] = Math.max(pos[1], W.world.sea(pos[0], pos[2]) + .35); C.orbit = { pos, tgt, fov: C.fov };
    C.blend = damp(C.blend, C.shot ? 1 : 0, C.shotK || 3, dt); if (C.blend > .999) C.blend = 1; if (C.blend < .001) C.blend = 0; if (C.shot) C.last = C.shot; let f = C.fov; if (C.blend > 0 && C.last) { const e = C.blend * C.blend * (3 - 2 * C.blend), L = C.last; if (L.arc) { /* from in front of him to behind: go round, never over the top of his head. via: which way round is clear */ const c = L.arc, ax = pos[0] - c[0], az = pos[2] - c[1], bx = L.pos[0] - c[0], bz = L.pos[2] - c[1], aA = Math.atan2(ax, az); let q = wrapA(Math.atan2(bx, bz) - aA); if (!C.way || C.blend < .02 || C.blend > .98) C.way = Math.sign(L.via === undefined ? q : wrapA(L.via - aA)) || 1; if (q * C.way < 0 && Math.abs(q) > .6) q += TAU * C.way; const r = lerp(Math.hypot(ax, az), Math.hypot(bx, bz), e), g = aA + q * e; pos = [c[0] + Math.sin(g) * r, lerp(pos[1], L.pos[1], e), c[1] + Math.cos(g) * r]; } else pos = v3.lerp(pos, L.pos, e); tgt = v3.lerp(tgt, C.last.tgt, e); f = lerp(f, (C.last.fov || .7) * (port > 1 ? 1.25 : 1), e); }
    if (C.shake > .001) { const s = C.shake * .05 * W.store.set.shake, t = performance.now() * .03; tgt = v3.add(tgt, [Math.sin(t * 1.7) * s, Math.cos(t * 2.1) * s, Math.sin(t * 1.3) * s]); C.shake = damp(C.shake, 0, 6, dt); }
    G.cam.pos = pos; G.cam.tgt = tgt; G.cam.fov = f; C.cut = false;
  };
  C.rel = (x, y) => { const s = Math.sin(C.yaw), c = Math.cos(C.yaw); return [c * x - s * y, -s * x - c * y]; }; /* stick to world xz */
  return C;
})();
W.player = (() => {
  const P = { p: [0, 1.5, -10], yaw: 0, v: [0, 0], sp: 0, step: 0, person: null, y: 1.5, indoor: false, freeze: false };
  P.init = () => { P.person = new W.chars.Person(W.who.me()); P.person.p = P.p; };
  P.place = (x, z, yaw = 0, y) => { P.p = [x, y ?? (P.indoor ? 0 : W.world.ground(x, z).h), z]; P.y = P.p[1]; P.yaw = yaw; P.v = [0, 0]; P.sp = 0; P.person.pv = P.p.slice(); };
  const okay = (x, z, y) => { if (P.indoor) return W.room().walk(x, z) ? { h: 0, s: 'wood' } : null; const g = W.world.ground(x, z); if (z > 170 && W.chapel.steep(x, z)) return null; /* a kerb, but nothing higher: there are steps for that */ return g.h < .02 || Math.abs(g.h - y) > .42 ? null : g; };
  P.update = (dt, mv) => {
    const m = P.freeze ? 0 : Math.min(1, Math.hypot(mv[0], mv[1])), run = m > .72 && !W.input.walk ? 1 : 0, top = P.indoor ? 2.3 : P.stairs ? 2.5 : 4.1, want = m < .05 ? 0 : run ? top : lerp(.5, 1.45, m / .72); let wx = 0, wz = 0; if (m > .05) { const d = W.cam.rel(mv[0] / m, mv[1] / m); wx = d[0] * want; wz = d[1] * want; }
    const k = want > P.sp ? 9 : 11; P.v[0] = damp(P.v[0], wx, k, dt); P.v[1] = damp(P.v[1], wz, k, dt); const sp = Math.hypot(P.v[0], P.v[1]); if (sp > .15 && m > .05) P.yaw = dampA(P.yaw, Math.atan2(P.v[0], P.v[1]), 11, dt);
    let nx = P.p[0] + P.v[0] * dt, nz = P.p[2] + P.v[1] * dt, q = [nx, P.p[1], nz]; if (P.indoor) W.room().push(q, .24); else { W.world.push(q, .26); W.people && W.people.push(q, .3); } let g = okay(q[0], q[2], P.p[1]); if (!g) { g = okay(q[0], P.p[2], P.p[1]); if (g) q[2] = P.p[2]; else { g = okay(P.p[0], q[2], P.p[1]); if (g) q[0] = P.p[0]; } } if (!g) { q = P.p.slice(); g = { h: P.p[1], s: P.surf }; P.v = [0, 0]; }
    const real = Math.hypot(q[0] - P.p[0], q[2] - P.p[2]) / Math.max(dt, 1e-4); P.sp = damp(P.sp, Math.min(real, sp), 14, dt); if (P.sp < .02) P.sp = 0; P.p = [q[0], damp(P.p[1], g.h, g.r ? 70 : 16, dt), q[2]]; P.surf = g.s; P.stairs = !!g.r;
    /* a footstep is heard when a boot comes down */ const down = Math.floor((P.person.ph || 0) / PI + .03); if (down !== P.step && P.sp > .25) { P.step = down; W.emit('foot', P.surf); if (P.sp > 3 && (P.surf === 'path' || P.surf === 'sand')) W.world.puff({ p: [P.p[0], P.p[1] + .05, P.p[2]], v: [0, .3, 0], s: .07, gs: .15, life: .5, c: [.95, .88, .7], a: .35, k: 2 }); }
    const a = P.person; a.p = P.p; a.yaw = P.yaw; a.tilt = null; a.sp = P.sp; a.windSp = P.sp; a.pose(P.sp > .12 ? 'move' : 'idle');
  };
  return P;
})();
