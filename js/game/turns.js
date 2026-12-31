/* Changing over just as the fish turns. fishsim.js decides whether it was in time and what it is worth; here is what there is to see and hear of it, and the card that explains it.
   While a fish is about to turn, the gold arrow for what comes next has a ring round it that closes on it, and shuts in the very moment. It is only there when he has to change over.
   Nobody is told about any of this while he is still learning to fish. It is Gramps who teaches him, by the fire, on the evening it is lit again (story.js): S().story.turns is 0 until then, and there is no ring and nothing to be in time for;
   8 when he knows how, but hasn't had his rod out since; and 9 from then on. Somebody whose fire was lit before there was any of this gets the card with his rod in his hand instead. */
'use strict';
W.turns = (() => {
  const X = {}, S = () => W.store.S, U = () => W.ui, F = () => W.fishing, ARROW = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3L36 21H26V37H14V21H4Z"/></svg>'; let word = null, ask = 0, after = false;
  X.on = () => S().story.turns > 0;
  /* ---- in the fight: one word where he is looking anyway, on the label by the fish ---- */
  const show = (t, c) => { word = { t, c, sim: F().sim, until: F().sim.t + .75 }; };
  W.on('sim:fine', n => { const s = S().stats; s.turns = (s.turns || 0) + 1; show(n > 1 ? `Nice! ×${n}` : 'Nice!', n === 3 ? 'best' : 'yes'); });
  /* too soon is worth saying to somebody who is still finding out how it goes, or was doing well. Too late can be seen */ W.on('sim:off', q => { if (q.early && (q.row || (S().stats.turns || 0) < 5)) show('Too soon!', 'no'); });
  X.word = s => word && word.sim === s && s.phase === 'fight' && s.t < word.until ? word : null;
  /* how far open the ring is, from 1 to 0, or nothing if this turn makes no difference to him */ X.ring = s => s.phase === 'fight' && s.next && s.turn ? clamp(s.left / W.FishSim.TELL) : null;
  /* ---- the card ---- */
  const nx = c => `<i class="tn"><i class="nx ${c}">${ARROW}<i></i></i></i>`;
  const HOW = 'Switch your pull just as the fish turns, and you’ll reel in a big stretch of line.', card = (title = 'Time Your Turns', sub = HOW, n = 9, then) => U().learn(title, sub, [[nx(''), 'Gold arrow', 'That’s the way it’s about to swim'], [nx('cl'), 'Wait for the ring', 'The fish turns when it closes'], [`<i class="tn"><i class="ye">${ARROW}<u>Nice!</u></i></i>`, 'Now switch!', 'Three in a row makes it a better fish, worth more']], [['Got it', 'c', () => { const y = S().story; y.turns = Math.max(y.turns || 0, n); W.store.save(); then && then(); }]]).classList.add('turns');
  X.again = () => card(); X.learn = then => { card('New Skill: Time Your Turns', 'You’ve learnt Gramps’s trick! ' + HOW, 8, then); W.emit('learnt', 3); };
  /* once a tick, from the story: with the rod out and nothing going on, when he has caught a few and has had the cards about bait; and never both on the same cast */ const rested = () => { after = false; ask = 0; }; W.on('fishing', k => { if (k === 'lost' || k === 'show') rested(); }); W.on('begin', rested);
  X.teach = dt => {
    const s = S(), y = s.story, busy = U().card || U().dialog || U().panel || U().block; if (y.bait === 0 || y.bait === 1) after = true;
    /* the first time out with it */ if (y.turns === 8 && y.bait !== 1 && W.game.mode === 'fish' && F().state === 'ready' && !busy) { if ((ask += dt) < .7) return; ask = 0; y.turns = 9; W.store.save(); W.story.say('Remember Gramps’s trick. Switch your pull just as the <b>ring closes</b>', 9); return; }
    if (y.turns || y.step < 15 || y.bait === 0 || y.bait === 1 || after || s.stats.caught < 3 || W.game.mode !== 'fish' || F().state !== 'ready' || busy || W.night.on() || W.tale.scene() || W.tale.wants && W.tale.wants()) { ask = 0; return; } if ((ask += dt) < .7) return; ask = 0; card();
  };
  return X;
})();
