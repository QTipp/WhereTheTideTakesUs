/* Now and then, while he has a small fish on the line, something a great deal bigger comes up for it.
   First there is only a shadow, going round. Then it comes straight in. If he can get the little one out of the water before that, he keeps it. If not, it is gone, and what is on the hook now is the one that ate it.
   A small fish that is left lying out there is likelier to be taken, so somebody who wants a big one can wait for it. It never happens to a beginner, nor to a kind he has never landed before, nor to one that somebody in the story is waiting for;
   and what comes is something that lives there, is about at that time of day, and can be held by the rod in his hands. */
'use strict';
W.thief = (() => {
  const T = W.world, G = W.gfx, D = W.data, F = W.fishing, X = { on: null, left: null, force: 0 }, S = () => W.store.S, HUNT = ['pollock', 'bass', 'salmon', 'cod', 'tuna', 'halibut', 'swordfish'], /* how far off it is first seen, how near it goes round, and how long the last rush takes */ FAR = 8.6, NEAR = 3.8, RUSH = .55; let may = false, plan = 0;
  /* what would take this one, here and now, and how big it would be: big enough to swallow it, and no more than this rod will stand */
  X.who = (f, x, z) => {
    const s = S(), at = F.ground(x, z), hold = D.hold(s.rod, s.line) * 1.03, L = []; for (const [sp, w] of D.chances({ ground: at, depth: T.depth(x, z), hour: s.min / 60, weather: T.weather, rod: s.rod, pocket: 1 })) { if (!HUNT.includes(sp) || sp === f.sp) continue; const q = D.fish[sp], u = (hold / q.fight.power - .82) / .4, lo = Math.max(q.len[0], f.cm * 1.7, Math.cbrt(f.kg * 4e6 / q.k)), hi = lerp(q.len[0], q.len[1], clamp(u)); /* the bigger the better */ if (u >= 0 && lo <= hi) L.push([sp, w * Math.sqrt(D.weight(sp, hi)), lo, hi]); }
    const sp = D.roll(L), q = L.find(l => l[0] === sp); if (!q) return null; const b = D.make(sp, at, 1, .10); b.cm = Math.round(lerp(q[2], q[3], rnd(.45, 1)) * 10) / 10; b.kg = Math.round(D.weight(sp, b.cm) * rnd(.95, 1.06) * 100) / 100; return b;
  };
  /* is this one of the fish it could happen to? */
  X.may = f => { const s = S(); return f.legend ? false : !!X.force || W.turns.on() && s.story.step >= 15 && !F.lesson && !F.force && !!s.book[f.sp] && !D.fish[f.sp].rare && f.kg < 4 && !W.night.on() && !W.tale.scene() && (!W.tale.wants || W.tale.wants() !== f.sp) && (!W.days.wants || W.days.wants() !== f.sp); };
  /* how likely it is with this fish: not for the first few after the last time, then more with every one, up to one in five. The very first doesn't take so long. About once in a dozen fish, as it works out */
  X.odds = (n, first) => first ? n < 3 ? 0 : .16 : clamp((n - 4) * .022, 0, .20); const IDLE = .015;
  W.on('hooked', f => { X.on = X.left = null; F.prey = null; may = X.may(f); if (!may) return; const st = S().stats; st.since = (st.since || 0) + 1; plan = X.force || Math.random() < X.odds(st.since, !st.thieves) ? rnd(1.6, 3.2) : 0; });
  const come = () => {
    const s = F.sim, [x, , z] = F.fp, b = X.who(F.fish, x, z); if (!b) { may = false; return; } /* from out at sea, to whichever side there is more water */ const a = F.phi - s.a, deep = w => Math.min(...[.2, .5, .8, 1].map(k => { const c = a + w * (-.5 + 1.9 * k), r = lerp(FAR, NEAR, k); const X1 = x + Math.sin(c) * r, Z1 = z + Math.cos(c) * r; return T.stony(X1, Z1, .9, 1) || T.cut(x, z, X1, Z1, 1) ? 0 : T.depth(X1, Z1); })), d = [deep(-1), deep(1)], way = Math.abs(d[0] - d[1]) > 1.5 ? d[0] > d[1] ? -1 : 1 : Math.random() < .5 ? -1 : 1; if (Math.max(...d) < .9) { may = false; return; }
    /* one that is tired already can still be saved, by somebody who starts to reel the moment he sees it */ const v = 2.35 * (1 - .10 * s.k) * s.gear.reel, need = (s.d - 2.45) / v + .9; X.on = { f: b, t: 0, T: s.phase === 'tired' ? clamp(need, 2.9, 6) : rnd(2.9, 3.4), a, way, x: 0, z: 0, h: null, al: 0, tr: [] }; move(X.on, 1 / 60); W.emit('shadow', b);
  };
  /* round it, closer and closer, and then in from the side */
  const move = (q, dt) => {
    const t1 = q.T - RUSH, k = clamp(q.t / t1), u = clamp((q.t - t1) / RUSH), a = q.a + q.way * (-.5 + .72 * Math.min(q.t, t1)) - q.way * .5 * u, r = u > 0 ? NEAR * (1 - u * u) : lerp(FAR, NEAR, sstep(0, 1, k)), /* round the end of a wall, if it comes to that, but never through it */ hf = F.scale(q.f) * (1 + clamp((Math.hypot(q.x - W.player.p[0], q.z - W.player.p[2]) - 6) / 22) * .75) * .53, [x, z] = T.clearOf(F.fp[0] + Math.sin(a) * r, F.fp[2] + Math.cos(a) * r, lerp(hf, Math.min(hf, .5), u), q.h === null ? [F.fp[0], F.fp[2]] : [q.x, q.z], 1); if (q.h === null) { q.h = a + PI + q.way * -1.1; } else if (Math.hypot(x - q.x, z - q.z) > 1e-4) q.h = dampA(q.h, Math.atan2(x - q.x, z - q.z), u > 0 ? 16 : 6, dt); q.x = x; q.z = z; { const L = q.tr, n = L.length; if (!n || Math.hypot(L[n - 1][0] - x, L[n - 1][1] - z) > .24) L.push([x, z]); if (L.length > 17) L.shift(); } q.al = clamp(q.t / .8) * lerp(.55, .85, u) * clamp((T.depth(x, z) - .5) / .8); q.u = u;
    if (u > 0) { G.foam(x, z, .34, .6); if (Math.random() < dt * 26) T.splash(x, z, .5, 6); }
  };
  const take = () => {
    const q = X.on, s = F.sim, old = F.fish, st = S().stats, [x, , z] = F.fp; X.on = null; may = false; st.since = 0; st.thieves = (st.thieves || 0) + 1; F.prey = old.sp; F.preyK = F.scale(old) * 1.3; F.fish = q.f; if (F.school) W.shoals.scare(F.school); F.school = null; F.liked = 1;
    /* up out of the water with it, and then off. The line goes with it */ const n = F.sim = new W.FishSim(q.f, F.gear(), { d: Math.max(5, s.d), assist: W.store.set.assist, timed: W.turns.on() }); n.a = s.a; n.T = .90; n.pw = 1.2; n.left = 1.9; n.leap = n.jumpT = 1.25; n.emit('jump'); F.hd = q.h; F.reeling = 0; F.up = null; F.zk = 0; F.rod.dv = [0, -9, 0]; W.cam.shake = 1.5; T.splash(x, z, 1.5, 24); G.ring(x, z, .3, 3.2, 1.6, 1); G.ring(x, z, .2, 2.0, 1.2, .9); W.emit('stolen', q.f);
  };
  /* every tick of a fight, before anything else happens in it */
  X.step = dt => {
    const s = F.sim; if (!s || s.done || !F.fp) return; const q = X.on; if (q) { q.t += dt; move(q, dt); if (q.t >= q.T) take(); return; }
    if (!may || s.d < 7 || T.depth(F.fp[0], F.fp[2]) < 1.2) return; if (plan ? s.t >= plan : S().stats.since > 3 && s.phase === 'tired' && F.reelV < .1 && Math.random() < IDLE * dt) come();
  };
  /* the little one is out of the water, or the line has been cut: it goes straight on, down and away */
  X.miss = saved => { const q = X.on; if (!q) return; X.on = null; X.left = { ...q, t: 0, al0: q.al }; if (saved) { S().stats.since = 2; W.emit('close', q.f); /* somebody in the front seat will say it, if there is anybody */ if (!W.mate.aboard()) W.ui.toast('That was close!', 'fish'); } };
  X.frame = dt => { const q = X.left; if (!q) return; q.t += dt; { const c = T.clearOf(q.x + Math.sin(q.h) * dt * 3.4, q.z + Math.cos(q.h) * dt * 3.4, F.scale(q.f) * .7, [q.x, q.z], 1), l = Math.hypot(c[0] - q.x, c[1] - q.z); if (l > .005) q.h = dampA(q.h, Math.atan2(c[0] - q.x, c[1] - q.z), 9, dt); const m = Math.min(1, dt * 5 / (l || 1)); q.x += (c[0] - q.x) * m; q.z += (c[1] - q.z) * m; } q.al = q.al0 * clamp(1 - q.t / 1.3); if (q.t > 1.3) X.left = null; };
  /* and the water it pushes aside, opening out behind it. In the last rush there is nothing but spray */ const wake = q => { const L = q.tr, al = .85 * clamp(q.al / .5) * (1 - (q.u || 0)); if (L.length < 4 || al < .02) return; const P = [...L, [q.x + Math.sin(q.h) * .5, q.z + Math.cos(q.h) * .5]], m = P.length, w = .5 + F.scale(q.f) * .22; for (const sd of [-1, 1]) { const R = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(m - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, o = sd * (.05 + w * Math.pow((m - 1 - i) / m, .8) * 1.5), x = p[0] + dz / l * o, z = p[1] - dx / l * o; return [x, T.sea(x, z) + .06, z]; }); /* fainter and finer the longer ago it was */ const c = Math.floor(m / 3); [[0, c + 1, .28, .035], [c, 2 * c + 1, .58, .045], [2 * c, m, 1, .055]].forEach(([a, b, k, w]) => { const Q = R.slice(a, b); if (Q.length > 1) G.ribbon(Q, w, [1, .99, .94], al * k, 1.4 + k); }); } };
  X.draw = () => { const q = X.on || X.left; if (!q || q.al < .01) return; wake(q); const sp = q.f.sp, d = Math.hypot(q.x - W.player.p[0], q.z - W.player.p[2]), sc = F.scale(q.f) * (1 + clamp((d - 6) / 22) * .75); G.shadowFish(W.hold.shade(sp), m4.trs([q.x, 0, q.z], 0, q.h, sp === 'halibut' ? 0 : .9, sc * 1.05), T.sea(q.x, q.z) + .015, q.al, [F.t * (q.u > 0 ? 15 : 6), .09, 1, 0]); };
  /* seen from close by, from soon after the shadow turns up until the big one is back in the water */ X.close = s => s.d > 6 && (X.on ? X.on.t > .25 && (X.on.seen = X.on.seen || s.d > 6.8) : !!s.leap && s.t < 1.35);
  /* ---- what is said about it ---- */
  const name = sp => D.fish[sp].name.toLowerCase(); X.name = name;
  /* in place of the warning about a fish that is too heavy */ X.word = s => X.on && X.on.t > .5 ? 'Something’s coming!' : F.prey && s.t < 3.6 ? `It ate your ${name(F.prey)}!` : '';
  /* nobody knows what it is until it has been on for a moment */ X.what = s => F.prey && s.t < 1.8 ? 'Something Big!' : '';
  X.lost = why => !F.prey ? '' : why === 'snap' ? `The line snapped. Now it’s got your ${name(F.prey)} and your hook` : why === 'slack' ? `It got off the hook, and it’s still got your ${name(F.prey)}` : '';
  return X;
})();
