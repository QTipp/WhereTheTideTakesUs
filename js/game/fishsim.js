/* The fight itself: no graphics, no input devices, just numbers.
   Screen frame: x is left(-)/right(+), z is away from the angler. The rod vector uses the same x, and +y means pulled back.
   To oppose a fish running (x, z) you hold the rod at (-x, +z). A fish that dives is the one exception: it is going down, so you lift.
   gx, gz is where it is heading as the player sees it: up the screen is away, down the screen is down. The stick always goes the opposite way to that.
   It shows which way it is going to turn a moment before it does. Whoever changes over just as it turns, not before and not long after, has it off balance: the line comes in with a rush (zip).
   Three of those in a row and it has been played so well that it comes out of the water a grade better (graded). A sardine gives up long before that, and stays a sardine */
'use strict';
W.FishSim = class {
  constructor(fish, gear, o = {}) {
    const f = W.data.fish[fish.sp].fight; this.f = f; this.fish = fish; this.gear = gear; this.assist = o.assist || 0; this.k = W.data.sizeK(fish); this.gentle = o.gentle || 0; /* he knows about turns (turns.js) */ this.timed = !this.gentle && o.timed !== false;
    this.load = f.power * this.k / gear.strength;
    /* too heavy for this rod? heavy is by how much. While it pulls, the line frays strand by strand; it holds for a while, never exactly the same while twice */ this.heavy = this.gentle ? 0 : Math.max(0, f.power * this.k / (gear.hold || 99) - 1); if (this.heavy < .03) this.heavy = 0; this.fray = 0; this.tough = lerp(.75, 1.75, Math.pow(Math.random(), 1.6)) * (gear.wax || 1); this.strands = 0; this.st = 1; this.T = .25; this.phase = 'fight'; this.t = 0; this.a = 0; this.d = o.d || 14; this.dep = .6; this.px = 0; this.pz = 1; this.gx = 0; this.gz = 1; this.pv = this.tv = 0; this.pw = .8; this.tx = 0; this.tz = 1; this.tp = .8; this.next = null; this.left = .9; this.cycles = 0; this.over = 0; this.slack = 0; this.restT = 0; this.acc = 0; this.done = null; this.ev = []; this.reelV = 0; this.jumpT = 0; this.surged = false; this.last = 'away'; this.script = o.script || null; this.turn = null; this.turns = this.fine = this.row = this.zip = 0; this.graded = false;
  }
  emit(e, d) { this.ev.push([e, d]); }
  choose() {
    if (this.script && this.script.length) { const s = this.script.shift(); return { k: s[0], n: s[1] }; }
    const m = { ...this.f.moves }; if (this.last in m && this.last !== 'away') m[this.last] *= .15; if (this.gentle) { delete m.burst; delete m.jump; } let t = 0; for (const k in m) t += m[k]; let r = Math.random() * t, k = 'L'; for (const q in m) if ((r -= m[q]) <= 0) { k = q; break; }
    let n = rnd(...this.f.run); if (k === 'burst') n = rnd(.8, 1.4); if (k === 'pause') n = rnd(.6, 1.1); if (k === 'jump') n = .9; return { k, n };
  }
  /* where a move takes it: across, away, and how hard */
  path(m) { const s = Math.random() < .5 ? -1 : 1, q = this.gentle ? 0 : rnd(-.25, .25); return { L: [-1, .22, .85], R: [1, .22, .85], away: [q, 1, .92], dive: [q * .6, 1, 1], pause: [this.tx * .5, .3, .28], burst: [m.s ?? s, .55, 1.36], jump: [m.s ?? s * .5, .5, 1.2] }[m.k]; }
  /* and where the stick has to be against it */
  static against(x, z, down) { const y = lerp(z, -1, down), l = Math.hypot(x, y) || 1; return [-x / l, y / l]; }
  begin(m) {
    const T = m.T || this.path(m); this.last = m.k; this.left = m.n; this.tx = T[0]; this.tz = T[1]; this.tp = T[2]; this.tv = m.k === 'dive' ? 1 : 0; this.tdep = { dive: 2.2, jump: .05, pause: .9, burst: .35 }[m.k] ?? .7; if (m.k === 'jump') { this.jumpT = .85; this.emit('jump'); } this.emit('run', m.k);
  }
  /* it is about to turn. Only worth anything if he has to change over for it */
  watch(m) { const A = W.FishSim.against, a = A(this.tx, this.tz, this.tv), b = A(m.T[0], m.T[1], m.k === 'dive' ? 1 : 0); this.turn = this.timed && m.k !== 'pause' && a[0] * b[0] + a[1] * b[1] < .62 ? { t: -this.left, a, b, over: false, at: 0 } : null; }
  /* t: how long since it turned (less than nothing: it hasn't yet). at: when the stick went over to the other side, and has been there since */
  timing(dt, x, y) {
    const q = this.turn, m = Math.hypot(x, y); q.t += dt; const over = m > .5 && x * q.b[0] + y * q.b[1] > x * q.a[0] + y * q.a[1] + .15 * m; if (over && !q.over) q.at = q.t; q.over = over; if (q.t < 0) return;
    const good = over && q.at > -W.FishSim.EARLY[this.assist]; if (!good && !over && q.t < W.FishSim.LATE[this.assist]) return; this.turn = null; this.turns++; if (!good) { this.emit('off', { early: over, row: this.row }); this.row = 0; return; }
    this.fine++; this.row++; this.zip = W.FishSim.ZIP; this.st = clamp(this.st - .06 * this.gear.tire / (this.f.stamina * this.k)); this.pw *= .7; this.T *= .88; this.over = Math.max(0, this.over - .5); if (this.row > 2) this.graded = true; this.emit('fine', this.row);
  }
  /* rx,ry: rod -1..1 (ry>0 is pulled back), reel 0..1. sx,sy: his thumb, which the rod takes a moment to follow */
  step(dt, rx, ry, reel, sx = rx, sy = ry) {
    if (this.done) return; this.t += dt; const f = this.f, g = this.gear; const m = Math.min(1, Math.hypot(rx, ry)); this.reelV = damp(this.reelV, reel, 9, dt); this.jumpT = Math.max(0, this.jumpT - dt);
    if (this.phase === 'fight') {
      this.left -= dt; if (!this.next && this.left < W.FishSim.TELL) { this.next = this.choose(); if (this.next.k === 'burst' || this.next.k === 'jump') this.next.s = Math.random() < .5 ? -1 : 1; this.next.T = this.path(this.next); /* one that has just come round gives no warning */ if (this.left > .3) this.watch(this.next); this.emit('tell', this.next); } if (this.left <= 0) { const n = this.next || this.choose(); this.next = null; this.begin(n); } if (this.turn) this.timing(dt, sx, sy);
      const kk = 1 - Math.exp(-6.5 * dt); this.px += (this.tx - this.px) * kk; this.pz += (this.tz - this.pz) * kk; this.pv += (this.tv - this.pv) * kk; const weary = lerp(.62, 1, this.st); this.pw = damp(this.pw, this.tp * weary, 5, dt); this.dep = damp(this.dep, this.tdep ?? .7, 2, dt);
    } else { this.pw = damp(this.pw, .10, 3.2, dt); this.px = damp(this.px, Math.sin(this.t * 1.3) * .25, 2, dt); this.pz = damp(this.pz, .3, 2, dt); this.pv = damp(this.pv, 0, 4, dt); this.dep = damp(this.dep, .12, 1.4, dt); }
    /* how well does the rod oppose the run? */ this.gx = this.px; this.gz = lerp(this.pz, -1, this.pv);
    const ol = Math.hypot(this.gx, this.gz) || 1, ox = -this.gx / ol, oy = this.gz / ol, dot = m > .02 ? (rx * ox + ry * oy) / Math.hypot(rx, ry) : 0; const wide = [.0, .16, .34][this.assist]; const acc = m < .06 ? 0 : clamp((dot - .12 + wide) / .70), wrong = m < .06 ? 0 : clamp((-dot - .10 - wide) / .8); this.acc = acc; this.wrong = wrong; this.dot = dot; const res = m * acc;
    if (this.phase === 'fight') {
      this.st -= dt * .118 * g.tire * res * (.5 + .6 * this.pw) / (f.stamina * this.k * (this.gentle ? 2.6 : 1)); this.st += dt * .035 * (wrong * m + (m < .06 ? .35 : 0)) / f.stamina; this.st = clamp(this.st);
      if (this.st <= .001) { this.phase = 'tired'; this.restT = f.rest * rnd(.9, 1.15); this.cycles++; this.next = this.turn = null; this.emit('tired'); }
    } else { this.restT -= dt; if (f.recover > 0 && this.restT < 1 && !this.warned) { this.warned = true; this.emit('stirring'); } if (f.recover > 0 && (this.restT <= 0 || (!this.surged && this.d < 4.2 && this.load > .7 && this.cycles < 2 && !this.gentle))) { if (this.restT > 0) this.surged = true; this.st = clamp(f.recover * Math.pow(.82, this.cycles - 1)); this.phase = 'fight'; this.warned = false; this.left = 0; this.emit('recover'); } }
    /* tension */
    const L = this.load, soft = [1, .84, .68][this.assist]; let T = L * this.pw * (.40 + .44 * res); T += (wrong * .30 + (1 - acc) * (1 - wrong) * .16) * m * Math.sqrt(L) * this.pw; T += this.reelV * (this.phase === 'fight' ? .15 + .46 * L * this.pw : .10 + .10 * L); if (this.phase !== 'fight') T += .06 * m; if (this.d > g.line) T += (this.d - g.line) * .12; T *= soft;
    /* fraying: faster the more it outweighs the rod, the harder it is pulling and the more line it has out. A frayed line carries less, so the same pull shows as more strain */
    if (this.heavy && this.phase === 'fight') { this.fray += dt * (.012 + .22 * this.heavy) * (.30 + .75 * this.pw) * lerp(.75, 1.15, clamp(this.T)) * (1 + .5 * clamp((this.d - 15) / 15)) * [1, .6, .3][this.assist] / this.tough; const n = Math.min(3, Math.floor(this.fray * 4)); if (n > this.strands) { this.strands = n; this.emit('strand', n); } if (this.fray >= 1) { this.done = 'snap'; this.emit('snap'); return; } } T /= 1 - .58 * this.fray; this.T = damp(this.T, T, T > this.T ? 4.2 : 6.5, dt);
    if (this.T > 1) { this.over += dt; if (this.over > (this.gentle ? 99 : 1.7) + this.assist * .8) { this.done = 'snap'; this.emit('snap'); return; } } else this.over = Math.max(0, this.over - dt * 1.4);
    if (this.phase === 'fight' && m < .06 && this.reelV < .1 && !this.gentle) { this.slack += dt; if (this.slack > 9 + this.assist * 4 && L > .5) { this.done = 'slack'; this.emit('slack'); return; } } else this.slack = Math.max(0, this.slack - dt * 3);
    /* movement */
    const sp = f.speed * (this.phase === 'fight' ? 1 : .2); let v = this.phase === 'fight' ? sp * this.pw * this.pz * (1 - .94 * res) * (this.d > g.line - 6 ? .35 : 1) : 0; v -= this.reelV * g.reel * (this.phase === 'fight' ? .42 * clamp(1.05 - this.T) * (1.1 - this.pw * .6) : 2.35 * (1 - .10 * this.k)); /* caught off balance */ if (this.zip > 0) { v -= (1.3 + .6 * g.reel) / W.FishSim.ZIP; this.zip -= dt; } this.d = Math.max(2.1, this.d + v * dt); /* no nearer than that: it may be up against a wall (fishing.js) */ const home = Math.max(2.45, this.shore || 0); this.a += this.px * sp * this.pw / Math.max(5, this.d) * (1 - .62 * res) * dt * 2.1; this.a += -this.a * dt * (.10 + .22 * res); this.a = clamp(this.a, -.72, .72); this.vd = v;
    if (this.d < home && this.phase === 'tired') { this.done = 'land'; this.emit('land'); } else if (this.d < home) this.d = home;
  }
};
/* how long before it turns you can see which way. How close is close enough, in seconds before and after, without help, with some and with lots. And how long the rush lasts */
W.FishSim.TELL = .7; W.FishSim.EARLY = [.26, .40, .58]; W.FishSim.LATE = [.36, .48, .66]; W.FishSim.ZIP = .36;
