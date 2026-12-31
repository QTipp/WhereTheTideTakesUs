/* What it is like to have one of the seven legends on the line. The numbers only, like fishsim.js, which this is built on: no pictures, no buttons.
   It goes in rounds. He fights like any strong fish, he does his trick, he tires and is brought in; and when he is nearly there he bolts, and it starts again. When he has been beaten at his trick three times (BEATS) he has nothing left.
     pier     (the Harbourmaster) he makes for one of the old posts. Hold him off it, or bring the line back round it
     dig      (the Duchess) she digs herself in. Leave her be, and lift the moment she stirs
     tow      (the Herring King) he is off, boat and all. Hang on
     weed     (the Weaver) she is under one of three patches of weed: the one that goes the wrong way. Point at it
     bite     (the Dentist) he turns his head to get at the line: a few times, quickly, left or right
     dazzle   (the Rose Window) all its colours at once. Nothing to go by but the line
     dark     (the Lamplighter) his lamp goes out. Nothing to go by but the line, and the sea lighting up where it goes in
   q, the trick that is on: { k, st: which part of it, t: how long that has been going on, ... }. What is to be read about it on the screen is in legends.js.
   Every round is a bit quicker than the one before, and the very first time there is a moment longer to see what is going on */
'use strict';
W.LegendSim = class extends W.FishSim {
  constructor(fish, gear, o = {}) {
    super(fish, gear, { ...o, gentle: 0 }); this.trick = o.trick; this.beats = this.bolts = this.tries = 0; this.need = W.LegendSim.BEATS; this.q = null; this.due = 5.5; this.f = { ...this.f }; this.bolt = 0; this.d = Math.max(this.d, 8.5);
  }
  start() { const k = this.trick, q = this.q = { k, st: '', t: 0, u: 0, n: 0, s: Math.random() < .5 ? -1 : 1 }; this.next = this.turn = null; this.phase = 'fight'; this.tries++; q.st = { pier: 'bolt', dig: 'down', tow: 'go', weed: 'in', bite: 'set', dazzle: 'on', dark: 'on' }[k]; if (k === 'weed') q.at = pick([-1, 0, 1]); if (k === 'bite') q.miss = 0; if (k === 'dazzle' || k === 'dark') { q.next = rnd(1.9, 2.4); /* from the middle, so that it can be seen going both ways */ this.emit('shift', this.a); this.a = 0; } this.emit('trick', k); }
  /* one of three numbers: without help, with some, with lots */ by(a, b, c) { return [a, b, c][this.assist]; } /* how far on in it he is: 0, 1, 2 */ get lv() { return Math.min(this.beats, this.need - 1); } /* and a bit longer the first time */ get slow() { return this.tries < 2 ? 1 : 0; }
  /* well: he was beaten at it */ finish(well) { const k = this.q.k; this.q = null; if (well) { this.beats++; this.st = clamp(this.st - .30); this.zip = .30; this.pw *= .5; this.T *= .7; } this.over = 0; this.due = this.t + (well ? 99 : 3.4); this.left = Math.max(this.left, 1.0); this.next = null; /* out to one side, further than he goes by himself: whoever is watching looks round there with him */ const a = clamp(this.a, -.60, .60); if (a !== this.a) { this.emit('shift', this.a - a); this.a = a; } this.emit(well ? 'beat' : 'missed', k); }
  /* 1: just right, 0: not at all, less than that: the wrong way */ aim(x, y, rx, ry) { const m = Math.hypot(rx, ry), l = Math.hypot(x, y) || 1; return m < .12 ? 0 : Math.min(1, m) * (rx * x + ry * y) / (m * l); }
  step(dt, rx, ry, reel, sx = rx, sy = ry) {
    if (this.done) return; if (this.q) return this.play(dt, rx, ry, reel, sx, sy);
    /* worn out for good once he has been beaten often enough; until then he comes round */ const last = this.beats >= this.need; this.f.recover = last ? 0 : .72; if (last) this.f.rest = 99;
    /* nearly there: he is off again */ if (this.phase === 'tired' && !last && this.d < 4.6) { this.phase = 'fight'; this.st = .84; this.bolts++; this.warned = false; this.left = 1.6; this.next = this.turn = null; this.tx = 0; this.tz = 1; this.tp = 1.25; this.tv = 0; this.last = 'away'; this.bolt = 1.35; this.due = this.t + 3.0; this.emit('bolt'); }
    if (this.bolt > 0) { this.bolt -= dt; this.d += dt * 5.6; this.left = Math.max(this.left, .4); }
    super.step(dt, rx, ry, reel, sx, sy); if (this.done === 'land' && !last) { this.done = null; this.ev = this.ev.filter(e => e[0] !== 'land'); this.d = 2.6; } if (this.done || last) return;
    /* he has a go at his trick before he gets tired, and once in every round */ if (this.phase === 'fight' && !(this.bolt > 0) && this.due < this.t + 50 && (this.t >= this.due || this.st < .30)) { this.st = Math.max(this.st, .30); this.start(); }
  }
  /* pull against something: how much the line has to take, eased, and what happens when that is too much for too long */
  load_(T, dt) { this.T = damp(this.T, T * this.by(1, .86, .72), T > this.T ? 4.6 : 6.5, dt); if (this.T > 1) { this.over += dt; if (this.over > this.by(1.5, 2.4, 3.4)) { this.done = 'snap'; this.emit('snap'); } } else this.over = Math.max(0, this.over - dt * 1.2); this.slack = 0; }
  /* some of it is rubbed or bitten through. All of it, and that is that */ frays(k) { this.fray += k * this.by(1, .72, .45) / (this.gear.wax || 1); const n = Math.min(3, Math.floor(this.fray * 4)); if (n > this.strands) { this.strands = n; this.emit('strand', n); } if (this.fray >= 1) { this.done = 'snap'; this.why = 'worn'; this.emit('snap'); } return !!this.done; }
  play(dt, rx, ry, reel, sx, sy) {
    const q = this.q, lv = this.lv, m = Math.min(1, Math.hypot(sx, sy)); this.t += dt; q.t += dt; this.reelV = damp(this.reelV, reel, 9, dt); this.jumpT = Math.max(0, this.jumpT - dt); this.vd = 0; const to = (st, o) => { q.st = st; q.t = 0; if (o) Object.assign(q, o); this.emit('trickst', st); };
    /* where he is heading, for the arrow and for his body */ const head = (x, z, v, pw) => { const k = 1 - Math.exp(-6.5 * dt); this.px += (x - this.px) * k; this.pz += (z - this.pz) * k; this.pv += (v - this.pv) * k; this.pw = damp(this.pw, pw, 5, dt); this.gx = this.px; this.gz = lerp(this.pz, -1, this.pv); this.tx = x; this.tz = z; this.last = v > .5 ? 'dive' : 'x'; }, opp = () => { const l = Math.hypot(this.gx, this.gz) || 1, a = this.aim(-this.gx / l, this.gz / l, rx, ry); this.acc = clamp((a - .1) / .7); this.wrong = clamp((-a - .1) / .8); return a; }, move = (v, w, A = .80) => { const d = this.d; this.d = clamp(this.d + v * dt, 2.6, 18); this.vd = (this.d - d) / Math.max(dt, .001); this.a = clamp(this.a + w * dt, -A, A); };
    if (q.k === 'pier') {
      head(q.s, .25, 0, 1.15); const a = opp(), P = q.to, lim = this.by(1.55 - .16 * lv, 2.1, 2.8) + 1.0 * this.slow;
      if (q.st === 'bolt') { /* he is on his way to it, and can still be turned. Then he makes for one on the other side */ q.u += dt * clamp((a - .3) / .5); const free = 1 - .86 * this.acc, left = Math.max(.12, lim - q.t); if (P) { const k = Math.min(1, dt / left) * free; this.a += (P.a - this.a) * k; const d = this.d; this.d += (P.d - this.d) * k; this.vd = (this.d - d) / Math.max(dt, .001); } else move(.3 * free, q.s * .40 * free); this.load_(.54 + .32 * this.acc + this.wrong * .3 + this.reelV * .45, dt); if (q.u > .62) { q.n++; if (q.n > lv + 1) return this.finish(true); q.s = -q.s; q.u = 0; q.to = null; to('bolt'); this.emit('turned'); return; } if (q.t > lim && (!P || Math.abs(P.a - this.a) * this.d < 1.1 && Math.abs(P.d - this.d) < 1.1)) { if (!P) return this.finish(false); to('round', { u: 0, rub: 0 }); } }
      else { /* the line is round the post. It rubs, and he has to be brought back the way he went */ q.u = clamp(q.u + dt * (this.acc * .62 - this.wrong * .5)); this.load_(.62 + .20 * this.acc + this.wrong * .3 + .10 * Math.sin(q.t * 7) + this.reelV * .5, dt); q.rub += dt * (.55 + this.wrong + this.reelV); if (q.rub > 1.25) { q.rub = 0; if (this.frays(.17)) return; } if (P) { this.a = damp(this.a, P.a, 5, dt); this.d = damp(this.d, P.d, 5, dt); } if (q.u >= 1) return this.finish(true); }
    } else if (q.k === 'dig') {
      head(0, .2, 1, q.st === 'now' ? .9 : .35); opp(); const pull = Math.max(m > .4 ? m : 0, this.reelV > .2 ? this.reelV : 0);
      if (q.st === 'down') { this.dep = damp(this.dep, 2.6, 3, dt); this.load_(.45, dt); if (q.t > 1.0) to('dug', { w: rnd(1.6, 2.9) + .8 * this.slow, rub: 0 }); }
      else if (q.st === 'dug') { this.dep = 2.6; /* the harder one pulls, the deeper she goes, the longer she stays, and the more the sand wears the line */ q.w += pull * dt * .9; q.rub += pull * dt; if (q.rub > .75) { q.rub = 0; if (this.frays(.14)) return; } this.load_(.20 + 1.05 * pull, dt); if (q.t > q.w) to('now'); }
      else { /* she is on the move */ this.load_(.42 + .3 * m, dt); if (sy < -.5 && q.t > .06) { this.dep = .4; this.emit('up'); q.n++; if (q.n > (lv > 0 ? 1 : 0)) return this.finish(true); to('down', {}); return; } if (q.t > this.by(.95 - .10 * lv, 1.5, 2.3) + .5 * this.slow) { if (this.frays(.13)) return; this.emit('sleep'); to('dug', { w: rnd(1.3, 2.4), rub: 0 }); } }
      move(0, 0);
    } else if (q.k === 'tow') {
      /* first one way, then the other: she goes with him, and so does everybody in her */ if (q.turn === undefined) { q.turn = rnd(2.4, 3.0) + this.slow; q.x = q.s * .75; } q.turn -= dt; if (q.turn < 0) { q.turn = rnd(1.9, 2.8) - .25 * lv; q.x = -q.x; this.emit('swerve', q.x); } head(q.x, .55, 0, 1.2); opp(); q.u += dt * (.020 + .085 * this.acc) * (1 - .10 * lv); this.load_(.60 + .14 * (1 - this.acc) + this.wrong * .55 + this.reelV * .62, dt); move((10.5 - this.d) * .5, -this.a * .5 + q.x * .16 * (1 - this.acc)); this.dep = damp(this.dep, .2, 2, dt); if (q.u >= 1) return this.finish(true);
    } else if (q.k === 'weed') {
      if (q.st === 'in') { head(q.at * .8, .5, 0, .9); this.load_(.45, dt); move((9.2 - this.d) * .9, (q.at * .35 - this.a) * 2.2); if (q.t > 1.1) to('hid', { hold: 0, on: null }); }
      else if (q.st === 'hid') { head(q.at * .3, .1, 0, .15); this.load_(.24 + this.reelV * .85, dt); this.a = damp(this.a, q.at * .35, 6, dt); /* which one is he pointing at? up the screen is the one in the middle */ const c = m < .5 ? null : Math.abs(sx) > Math.abs(sy) * .9 ? Math.sign(sx) : sy < 0 ? 0 : null; if (c !== q.on) { q.on = c; q.hold = 0; } else if (c !== null) q.hold += dt; if (q.hold > .5 && q.t > .6) { if (q.on === q.at) { q.n++; if (q.n > (lv > 0 ? 1 : 0)) return this.finish(true); this.emit('found'); } else { this.emit('justweed'); this.T = Math.max(this.T, .92); if (this.frays(.19)) return; } to('move', { at: pick([-1, 0, 1].filter(v => v !== q.at)) }); } }
      else { this.load_(.5, dt); this.a = damp(this.a, q.at * .35, 2.6, dt); if (q.t > 1.4) to('hid', { hold: 0, on: null }); }
    } else if (q.k === 'bite') {
      const n = 3 + lv; if (q.st === 'set') { head(0, .6, 0, .6); opp(); this.load_(.42, dt); move((8 - this.d) * .4, -this.a * .6); if (q.t > .7 + 1.0 * this.slow) to('turn', { s: Math.random() < .5 ? -1 : 1 }); }
      else if (q.st === 'turn') { q.T0 = this.by(1.0 - .09 * lv - .05 * q.n, 1.45, 2.0) + .30 * this.slow; head(q.s, .2, 0, 1.1); const a = this.aim(-q.s, 0, sx, sy); opp(); q.ok = a > .45; this.load_(.55 + .2 * this.acc + this.reelV * .4, dt); move(0, q.s * .25 * (1 - this.acc)); if (q.t > q.T0) { if (q.ok) { q.miss++; this.emit('snapmiss'); } else { this.emit('bitten'); this.T = 1.02; if (this.frays(.22)) return; } q.n++; to('shut', {}); } }
      else { head(q.s * .3, .4, 0, .5); opp(); this.load_(.40, dt); if (q.t > .40) { if (q.n >= n) return this.finish(q.miss >= n - 1); to('turn', { s: Math.random() < .70 ? -q.s : q.s }); } }
      q.T0 = q.T0 || 1.3;
    } else { /* 'dazzle' and 'dark': he runs one way and then the other, and nothing says which */
      q.next -= dt; if (q.next < 0) { q.next = rnd(1.6, 2.3) - .12 * lv; q.s = -q.s; this.emit('swerve', q.s); } head(q.s, .15, 0, 1.0); const a = opp(); q.u += dt * (a > .35 ? 1 : a < -.2 ? -.5 : 0); q.u = Math.max(0, q.u); this.load_(.50 + .24 * this.acc + this.wrong * .46 + this.reelV * .45, dt); q.rub = (q.rub || 0) + dt * this.wrong; if (q.rub > 1.2) { q.rub = 0; if (this.frays(.10)) return; } move((9 - this.d) * .5, q.s * .17 * (1 - .5 * this.acc), .40); if (q.u > 4.2 + .5 * lv) return this.finish(true);
    }
  }
  /* which way to hold the rod just now, for a player who is only made up (the tests): [x, y], y down the screen, or null: it's for him to find out */
  want() { const q = this.q; if (!q) return undefined; if (q.k === 'weed' || q.k === 'dazzle' || q.k === 'dark') return null; if (q.k === 'dig') return q.st === 'now' ? [0, -1] : null; if (q.k === 'bite') return q.st === 'turn' ? [-q.s, 0] : null; const l = Math.hypot(this.gx, this.gz) || 1; return [-this.gx / l, this.gz / l]; }
};
W.LegendSim.BEATS = 3;
