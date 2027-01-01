/* People who are not in Merrow to begin with: Ivo, who gets off a boat one morning and won't say why, and later on Kit and Marnie, home; and Yara, who comes in on the first boat of spring. Their models are in a file of their own (assets/kin.js), fetched when the story is getting near them.
   They live by the hour like everybody else (people.js); of() says who they are, spot() where they ought to be. room() is for anybody who is indoors without a chair or a bed of their own to be in. */
'use strict';
W.kin = (() => {
  const X = { ready: false }, S = () => W.store.S, IDS = ['ivo', 'kit', 'marnie', 'yara'], T = W.world, P = () => W.people;
  const DAY = {
    ivo: { door: [9, -20.2], spots: [[5.6, 11, 28.6, -2.4, .15, 'idle'], [11, 14, -13.2, -3.2, .4, 'idle'], [14, 19.8, 36.4, -2.2, -.25, 'idle']] },
    kit: { door: [9, -20.2], spots: [[6, 10, -8.2, 6.4, 1.4, 'idle'], [10, 13, 4.2, -2.2, .1, 'idle'], [13, 17, -26.0, -9.4, .6, 'idle'], [17, 20, 22.2, -3.0, .1, 'idle']] },
    /* on her stool next to Sef's stall, mending things (firstboat.js); and at four o'clock, wherever he is */ yara: { door: [27, -20.6], spots: [[7.5, 12.5, 22.861, -9.935, .10, 'sit', .345], [12.5, 13.5, 22.4, -7.7, -.5, 'idle'], [13.5, 15.75, 22.861, -9.935, .10, 'sit', .345], [15.75, 16.5, 21.62, -10.35, -1.35, 'idle'], [16.5, 18.6, 22.861, -9.935, .10, 'sit', .345]] },
    marnie: { door: [9, -20.2], spots: [[6.5, 11, -12.6, -2.6, .3, 'idle'], [11, 14, 17.0, -4.2, -2.6, 'idle'], /* (next to the barrel, and not in it) */ [14, 18, -21.95, -8.85, -1.0, 'idle']] },
  };
  X.of = id => IDS.includes(id); let QQ = null; X.init = Q => { QQ = Q; if (X.ready) seat(); };
  const seat = () => { for (const id of IDS) if (QQ && !QQ[id]) QQ[id] = { id, kin: true, a: new W.chars.Person(id), d: DAY[id], p: [9, 1.5, -20.2], yaw: 0, hid: true, task: null, stuck: 0 }; };
  /* are they in Merrow yet? */ X.here = id => { const s = S(); return !!s && (id === 'ivo' ? !!s.tale.ivo : id === 'yara' ? !!s.tale.yara : !!s.tale.home); };
  X.spot = (n, h) => { /* Ivo has a boat to go out in now (ivo.js) */ const q = n.id === 'ivo' && W.ivo.on() ? W.ivo.spot(h) : undefined; return q !== undefined ? q : spot0(n, h); }; const spot0 = (n, h) => X.here(n.id) ? n.d.spots.find(s => h >= s[0] && h < s[1]) : null;
  let asked = 0; X.load = then => { if (X.ready) { then && then(); return; } if (then) (X.wait = X.wait || []).push(then); if (asked) return; asked = 1; const e = document.createElement('script'); e.src = 'assets/kin.js' + W.mark('assets/kin.js'); e.onload = () => { X.ready = !!(W.BAKED && W.BAKED.ivo); if (!X.ready) return; seat(); for (const f of X.wait || []) f(); X.wait = []; }; e.onerror = () => { asked = 0; e.remove(); }; document.head.append(e); };
  /* somebody standing about in the cottage. n.p and n.yaw are where whoever put them there said */
  X.room = (n, dt, talk) => { const a = n.a, me = W.player.p; a.p = n.p; a.yaw = n.yaw; a.tilt = null; a.sp = 0; a.feet = null; if (n.seat) { a.seat = n.seat; a.pose('sit'); } else a.pose('idle'); if (!n.holds) a.freeHands(); const d = v3.dist(me, n.p), e = W.tale.eye; /* in a scene, at whoever is speaking */ if (n.stool) ; /* on a stool it is only the head that turns */ else if (e && e !== n) n.yaw = dampA(n.yaw, Math.atan2(e.p[0] - n.p[0], e.p[2] - n.p[2]), 4, dt); /* and round again to say something himself */ else if (e) n.yaw = dampA(n.yaw, Math.atan2(me[0] - n.p[0], me[2] - n.p[2]), 6, dt); a.lookT = n.look ? n.look : n.stool ? [me[0], me[1] + 1.0, me[2]] : e && e !== n ? [e.p[0], e.p[1] + (e.id === 'amos' ? .7 : .95), e.p[2]] : talk || d < 2.6 ? [me[0], me[1] + 1.0, me[2]] : null; a.mood = damp(a.mood, talk ? .8 : n.mood ?? .4, 3, dt); a.lean = [damp(a.lean[0], 0, 5, dt), damp(a.lean[1], 0, 5, dt)]; a.dangle = 0; a.twist = 0; a.effort = 0; a.shock = 0; a.grin = 0; a.windSp = 0; a.update(dt); };
  return X;
})();
