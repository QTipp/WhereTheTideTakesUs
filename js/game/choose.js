/* Who do you want to be? Tam and Nell on the end of the pier in the morning, in the game's own world, with Patience tied up next to them.
   A touch picks one, who steps forward and says hello; the other stays put and looks on. Nothing is kept until Start is pressed. js/game/title.js opens it from New game, and it takes over the title's camera while it is up (X.sel) */
'use strict';
W.choose = (() => {
  const G = W.gfx, T = W.world, B = W.boat, U = W.ui, X = W.title, $ = id => document.getElementById(id), C = { at: [-8, .9, 19.7], who: null, t: 0 }, S = () => W.store.S;
  const SAY = { tam: ['Tam', 'Calm, stubborn, and never without his hat.'], nell: ['Nell', 'Fast, fearless, and never on time for dinner.'] }, IDS = ['tam', 'nell'];
  let P = null, box = null, look = 0;
  const side = id => id === 'tam' ? 1 : -1 /* east is on the left, looking out to sea */;
  const set = () => {
    X.sel = C; C.who = null; C.t = 0; look = 0; S().min = 500; T.setWeather('clear', true); B.on = false; B.anchor = false; B.moored = true; B.come = null; B.berth = B.berths[1]; B.v = 0; B.reset(B.berth.x, B.berth.z, B.berth.yaw); W.aboard.reset(); W.wake.clear(); T.env.mist = 0; T.env.open = 0; G.drift = [0, 0]; W.wind.fix = W.wind.a = .9; W.wind.set();
    /* the sun over your shoulder, so that their faces are in the light */ const L = [Math.sin(PI + .75) * Math.cos(.80), Math.sin(.80), Math.cos(PI + .75) * Math.cos(.80)]; T.aim = { day: L, night: L, key: L }; T.light(S().min / 60, 9); G.redoShadows && G.redoShadows();
    P = {}; for (const id of IDS) { const a = P[id] = new W.chars.Person(id); a.p = [C.at[0] + side(id) * GAP(), C.at[1], C.at[2]]; a.yaw = PI; a.pv = a.p.slice(); a.wv = 0; }
    const o = $('title'); if (o) o.remove(); draw();
  };
  const GAP = () => G.asp < 1 ? .50 : .66;
  /* slot: which of the three saved games it is going to be (saves.js) */ C.open = slot => { if (U.block || X.sel) return; C.slot = slot ?? Math.max(0, W.store.free()); if (!W.before.off) W.before.ready(); U.fade(set); };
  C.back = () => { if (U.block) return; W.emit('ui', 'page'); U.fade(() => { C.shut(); X.enter(); U.title(true); }); };
  C.shut = () => { X.sel = null; P = null; if (box) box.remove(); box = null; delete W.wind.fix; T.aim = null; };
  C.pick = id => { if (U.block || !P || C.who === id) return; C.who = id; P[id].wv = 1.7; P[id].hello(1.7); W.emit('ui', 'tap'); W.emit('hail', id); draw(); };
  C.start = () => { if (U.block || !C.who) return; W.emit('ui', 'tap'); P[C.who].wv = 0; P[C.who].cheer = 1; W.game.fresh(C.who, 0, C.slot); };
  /* what is written over it */
  const draw = () => {
    if (!box) { box = document.createElement('div'); box.id = 'pick'; box.innerHTML = `<h2>Who do you want to be?</h2><div class="ft"></div>${IDS.map(id => `<button class="who ${id}" data-w="${id}"><span class="cd"><b>${SAY[id][0]}</b><i>${SAY[id][1]}</i></span></button>`).join('')}`; box.append(Object.assign(U.btn('Back', 'l', C.back), { id: 'pickback' })); for (const b of box.querySelectorAll('.who')) b.addEventListener('click', () => C.pick(b.dataset.w)); $('over').appendChild(box); }
    for (const b of box.querySelectorAll('.who')) { const on = b.dataset.w === C.who; b.classList.toggle('on', on); b.classList.toggle('off', !!C.who && !on); b.setAttribute('aria-pressed', on); }
    const f = box.querySelector('.ft'); f.innerHTML = ''; f.className = 'ft ' + (C.who || ''); if (C.who) f.append(U.btn('Start as ' + SAY[C.who][0], 'c big', C.start)); else f.innerHTML = '<p>They’re twins. Whoever you don’t choose helps you out in the village.</p>';
  };
  /* every tick, instead of the title's own camera */
  C.step = dt => {
    if (!P) return; C.t += dt; const tall = G.asp < 1, on = C.who;
    for (const id of IDS) { const a = P[id], s = side(id), me = on === id, tx = C.at[0] + s * GAP() * (me ? .82 : 1), tz = C.at[2] - (me ? .50 : 0), dx = tx - a.p[0], dz = tz - a.p[2], d = Math.hypot(dx, dz), sp = d > .015 ? Math.min(1.15, .2 + d * 4.5) : 0; a.sp = damp(a.sp, sp, 12, dt); if (d > .001) { const st = Math.min(d, sp * dt); a.p = [a.p[0] + dx / d * st, a.p[1], a.p[2] + dz / d * st]; }
      /* back to his place he goes with his face still to us, so that one is only a shuffle */ a.yaw = dampA(a.yaw, PI + s * (me || !on ? .10 : .30), 6, dt); a.wv = Math.max(0, a.wv - dt); a.pose(a.cheer ? 'cheer' : a.sp > .12 ? 'move' : a.wv > 0 ? 'wave' : 'idle'); const him = P[id === 'tam' ? 'nell' : 'tam'];
      a.lookT = on && !me ? [him.p[0], him.p[1] + 1, him.p[2]] : [G.cam.pos[0], G.cam.pos[1] - .15, G.cam.pos[2]]; a.mood = damp(a.mood, me ? 1.2 : on ? .7 : .8, 4, dt); a.windSp = 1.2; a.tilt = null; a.update(dt); }
    look = damp(look, on ? side(on) : 0, 2.2, dt); const k = on ? 1 : 0; C.near = damp(C.near || 0, k, 2.2, dt); const dist = (tall ? 4.9 : 4.35) - C.near * .12, x = C.at[0] + look * .035, sw = .05 * Math.sin(C.t * .23);
    G.cam.pos = [x + sw, C.at[1] + (tall ? 1.15 : 1.12), C.at[2] - dist]; G.cam.tgt = [x, C.at[1] + (tall ? .42 : .70), C.at[2]]; G.cam.fov = tall ? .92 : .50;
  };
  C.draw = () => { if (P) for (const id of IDS) P[id].draw({}); };
  W.on('key', c => { if (!X.sel || U.block) return; if (c === 'ArrowLeft' || c === 'KeyA') C.pick('tam'); else if (c === 'ArrowRight' || c === 'KeyD') C.pick('nell'); else if (c === 'Enter' || c === 'KeyE' || c === 'Space') C.start(); else if (c === 'Escape') C.back(); });
  return C;
})();
