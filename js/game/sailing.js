/* Learning to sail. The first time Tam steps aboard: a picture of the wind dial, then three things to try, in the order Grandad put them.
   Nothing here is locked. Sail off to the cove and the lesson lets you go. S().story.sail: nothing yet, 1..3 while learning, 9 when done. */
'use strict';
W.sailing = (() => {
  const L = { on: false, t: 0 }, S = () => W.store.S, U = () => W.ui, K = (t, k) => W.input.touch ? t : k; let hold = 0, ask = 0;
  const TRY = [
    { z: 'go', T: 3.2, goal: 'Turn so the wind is <b>behind</b> you', hint: 'Turn until the little boat points at <b class="g">green</b>', in: 'The wind’s right behind you. This is your <b class="g">top speed</b>', said: '“Green means you’re flying”' },
    { z: 'side', T: 2.8, goal: 'Sail <b>across</b> the wind', hint: 'Now turn until it points at <b>gold</b>, and watch the sail swing', in: 'The wind’s coming from the <b>side</b>, so you go a bit slower', said: '“Gold means slow and steady”' },
    { z: 'row', T: 4.2, goal: 'Turn <b>against</b> the wind', hint: 'Turn all the way round to <b class="r">red</b>. Keep pushing the stick up', in: 'The sail doesn’t work against the wind, so {Tam} <b class="r">rows</b>', said: '“Red means row”' },
  ];
  const n = () => S().story.sail || 0; L.can = () => W.game.mode !== 'title' && S().story.step > 3 && !W.boat.fitted();
  const done = () => { S().story.sail = 9; L.on = false; U().cls('teach', false); W.store.save(); };
  /* what Grandad said, in three pictures */
  const card = () => { const D = U().dial; U().learn('Gramps’s wind dial', 'The blue arrow is the wind. The little boat is you.', [[D(0, 0), 'Tailwind', 'Behind you: top speed'], [D(0, 90), 'Side wind', 'Across you: slower'], [D(0, 180), 'Headwind', 'Against you: {Tam} rows']], [['Show me', 'c', () => { S().story.sail = 1; L.on = true; hold = 0; W.wind.set(); W.store.save(); }], ['Skip the lesson', 'l', done]]); };
  L.again = () => { S().story.sail = 0; ask = 0; if (W.game.mode !== 'sail') U().toast('Get into Patience to start the lesson', 'boat'); };
  /* called every tick from the story. Gives back the goal and hint to show, or nothing */
  L.frame = dt => {
    const B = W.boat, g = W.game; if (g.mode !== 'sail' || B.fitted() || n() > 3) { if (L.on && g.mode !== 'fish') L.on = false; U().cls('teach', false); ask = 0; return null; }
    if (!n()) { if (!U().dialog && !U().panel && !U().card && !U().block && (ask += dt) > .7) { ask = -1e9; card(); } return null; } if (!L.on) L.on = true;
    const q = TRY[n() - 1], z = W.wind.zone(W.wind.rel(B.yaw)), sp = B.speed(), ok = z === q.z && !B.moored && !B.anchor && (q.z === 'row' ? B.oar.ready && B.thr > .15 : sp > 2.4); U().cls('teach', true); hold = ok ? hold + dt : Math.max(0, hold - dt * .7);
    if (hold > q.T) { hold = 0; W.emit('learnt', n()); U().toast(q.said, 'amos'); if (n() === 3) { done(); U().toast('Now you know how to sail', 'boat', 1); if (S().story.step === 4) W.story.say('The wind’s blowing west now. Follow it to <b>Gull Cove</b>', 8); return null; } S().story.sail++; W.store.save(); return L.frame(0); }
    const h = B.anchor ? K('Tap <b>Raise</b> to lift the anchor', 'Press <b>E</b> to lift the anchor') : B.moored ? K('Tap <b>Cast off</b>, then push the stick <b>up</b>', 'Press <b>Space</b> to cast off, then hold <b>W</b>') : z === q.z && (q.z !== 'row' || B.oar.on) ? q.in : sp < 1.2 && B.thr < .2 ? K('Push the stick <b>up</b> to go faster, and <b>left or right</b> to steer', 'Hold <b>W</b> to go faster, and use <b>A</b> and <b>D</b> to steer') : q.hint;
    return { goal: `${q.goal} <b>${n()}/3</b>`, hint: h };
  };
  /* sailed off to the cove without finishing? Then he has the idea */
  W.on('step', k => { if (k === 5 && n() < 9) done(); });
  return L;
})();
