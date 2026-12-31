/* Learning to run the stall, the way Nanny Pam always did it. She can't get down to the harbour yet, so she has left a note on the counter. After that it is Bram's turn: he is patient, he always wants something, and he will wait to be shaken hands with for as long as it takes.
   S().story.flags.shake is there when it is done. Until then S().story.stall says how far he has got: 1 Bram is on his way or making his offer, 2 it is sold, 3 and what the people watching are for.
   (A save from when he set the prices by hand has a 9 there and no flag. It gets the note as well, the next time the stall opens.) */
'use strict';
W.selling = (() => {
  const L = { on: false }, S = () => W.store.S, U = () => W.ui, st = () => W.market.st; let ask = 0, t = 0, early = false;
  const n = L.n = () => S().story.flags.shake ? 9 : S().story.stall === 9 ? 0 : S().story.stall || 0, set = k => { S().story.stall = k; if (k === 9) S().story.flags.shake = 1; t = 0; W.store.save(); };
  const done = () => { L.on = false; set(9); };
  const NOTE = ['There’s a note on the counter. It’s Nanny Pam’s writing.', '“{Tam}, love. I ran this stall for thirty years, so listen to me.”', '“They’ll always start too low. Don’t say a word! Just wait, and they’ll go up all on their own.”', '“Watch their face. While they’re happy, you wait. When they start to fidget, they’ve nearly had enough. THAT’S when you shake on it.”', '“Leave it too long and they’ll go off in a huff. But look after them and they’ll stay for a natter, and nothing sells fish like a crowd.”', '“Bram’s always first in the queue, so try it on him. He’s lovely, and he’s hopeless at it. Love, Nanny Pam.”'];
  L.again = () => { /* it is his lesson, so it is his stall */ if (W.keeper.on()) W.keeper.set(0); S().story.stall = 0; S().story.flags.shake = 0; U().toast('Open your stall to start the lesson', 'shop'); };
  L.open = () => { ask = 0; if (n() < 9) S().story.stall = 0; L.on = false; };
  L.shut = () => { if (n() < 9) S().story.stall = 0; L.on = false; glow(null); };
  /* nobody else until he is ready for them */ L.wait = () => n() === 0 || n() === 2 || n() === 3;
  /* Bram comes first, and wants the best thing on the counter */ L.who = () => { const N = W.people.all.bram; N.task = null; return N; }; L.wants = () => S().fish.slice().sort((a, b) => W.market.price(b) - W.market.price(a))[0];
  const glow = q => { const e = q && document.querySelector(q); document.querySelectorAll('.tapme').forEach(x => { if (x !== e && x.id !== 'pack') x.classList.remove('tapme'); }); if (e) e.classList.add('tapme'); };
  let huff = null; W.on('shaken', ({ c }) => { if (huff && W.story.tip === huff) W.story.tip = null; huff = null; if (L.on && n() === 1) { early = c.early; set(2); } });
  /* and the first time anybody is kept waiting too long */ W.on('fedup', () => { const f = S().story.flags; if (f.fedup) return; f.fedup = 1; W.story.say('You waited too long, so that’s a silly offer. Take it, or let them storm off', 2.7); huff = W.story.tip; });
  /* once a tick, from the story: what to say along the bottom, or nothing */
  L.frame = dt => {
    if (W.game.mode !== 'stall' || !st().on) return null; const free = !U().card && !U().dialog && !U().panel && !U().block;
    if (!n()) { if (free && (ask += dt) > .9) { ask = -1e9; U().say('note', NOTE, () => { }, [{ t: 'Let’s sell some fish', cls: 'c', f: () => { L.on = true; set(1); st().t = .2; } }, { t: 'I know how this works', cls: 'l', f: done }]); } return null; }
    if (n() > 3 || !L.on) return null; t += dt; const c = st().cust; let hint = '', at = null;
    if (n() === 1) { if (!c || c.st !== 'up') hint = 'Here comes <b>Bram</b>. He’ll start low, so don’t shake on it yet'; else if (c.k !== 'dear') hint = 'He’s happy, so <b>keep waiting</b>. His offer goes up by itself'; else { hint = c.told ? 'Now he’s rocking on his heels, so he’s nearly had enough. <b>Shake on it!</b>' : 'He’s not so sure now. <b>Get ready…</b>'; at = c.told ? '.act.a0' : null; } }
    /* (not over the sign with the handshake on it) */ else if (n() === 2) { hint = t < 1.45 ? '' : early ? '<b>Sold!</b> But he was still happy, so he’d have gone higher. Wait a bit longer next time' : '<b>Perfect!</b> That’s about as high as he’d go'; if (t > (early ? 5.4 : 4.4)) set(3); }
    else { hint = 'Happy customers <b>stay to watch</b>. The more people there are round your stall, the higher the offers'; at = '#crowd'; if (t > 5.2) { done(); glow(null); /* one thing at a time */ if (!(W.story.tip && W.story.tip.t > 0) && S().fish.length) U().toast('You’re ready to run the stall', 'shop', 1); return null; } }
    glow(at); return { hint };
  };
  return L;
})();
