/* Learning to run the stall. The first time it opens: what the four faces mean, and then one sale from beginning to end, with Nell on the other side of the counter.
   She is patient, she always wants something, and she will not walk off. S().story.stall: nothing yet, 1..4 while learning, 9 when done. */
'use strict';
W.selling = (() => {
  const L = { on: false }, S = () => W.store.S, U = () => W.ui, st = () => W.market.st, K = (t, k) => W.input.touch ? t : k; let faces = [], ft = 0, ask = 0, t = 0;
  const n = () => S().story.stall || 0, set = k => { S().story.stall = k; t = 0; W.store.save(); };
  const done = () => { L.on = false; set(9); };
  const SHOW = [['like', 'Happy', 'They’re happy with the price'], ['dear', 'Not sure', 'It’s a bit expensive. They might offer you less'], ['high', 'Shocked', 'It’s WAY too expensive. Bring it down, quick'], ['meh', 'Not keen', 'They don’t want anything today']];
  /* four faces that start straight and then make up their minds, over and over */
  const card = () => { const px = U().short() ? 58 : 68; const b = U().learn('Reading your customers', 'Set a price for each fish, then watch the face above their head.', SHOW.map(q => ['<i class="fc"></i>', q[1], q[2]]), [['Show me', 'c', () => { faces = []; L.on = true; set(1); st().t = .3; }], ['Skip the lesson', 'l', () => { faces = []; done(); }]]); b.classList.add('faces'); ft = 0; faces = [...b.querySelectorAll('.fc')].map((e, i) => { const f = W.faces.make(SHOW[i][0], px, .5 + i * .35); e.append(f.el); return { f, k: SHOW[i][0], h: .5 + i * .35 }; }); };
  L.again = () => { /* it is his lesson, so it is his stall */ if (W.keeper.on()) W.keeper.set(0); S().story.stall = 0; ask = 0; U().toast('Open your stall to start the lesson', 'shop'); };
  L.open = () => { ask = 0; if (n() > 0 && n() < 9) S().story.stall = 0; L.on = false; };
  L.shut = () => { faces = []; if (n() > 0 && n() < 9) S().story.stall = 0; L.on = false; document.querySelectorAll('.tapme').forEach(e => e.classList.remove('tapme')); };
  /* Nell comes first, wants the best thing on the counter, and can be talked up a little */
  L.who = () => { const N = W.people.all.nell; N.task = null; return N; };
  L.wants = c => { const s = S(), f = s.fish.slice().sort((a, b) => W.market.price(b) - W.market.price(a))[0], p = W.market.price(f); st().ask[f.id] = p; Object.assign(c, { f, likes: true, loves: false, max: p * 1.12, haggles: true, low: .90, wait: 1e9, range: 1.45, lesson: 1 }); W.market.redraw(); };
  const glow = q => { const e = q && document.querySelector(q); document.querySelectorAll('.tapme').forEach(x => { if (x !== e) x.classList.remove('tapme'); }); if (e) e.classList.add('tapme'); };
  W.on('sold', () => { if (L.on && n() < 4) { L.on = true; set(4); } });
  /* once a tick, from the story: what to say along the bottom, or nothing */
  L.frame = dt => {
    if (W.game.mode !== 'stall' || !st().on) return null; if (faces.length) { ft += dt; for (const q of faces) q.f.tick(dt); if (ft > 4.2) { ft = 0; for (const q of faces) q.f.turn(q.k, q.h); } }
    if (!n()) { if (!U().card && !U().dialog && !U().panel && !U().block && (ask += dt) > .55) { ask = -1e9; card(); } return null; } if (n() > 4 || !L.on) return null;
    t += dt; const c = st().cust, f = c && c.f, nm = f && W.market.low(f.sp), sel = f && st().sel === f.id, k = c && c.k, seen = !!(c && c.priced && (document.getElementById('offer') || k === 'high' && t > .6)); let hint = '', at = null;
    if (n() === 1) { hint = !c || !c.priced ? 'Here comes <b>{Nell}</b>. Watch the bubble over {hers} head' : `{She} likes the <b>${nm}</b>, and {she}’s happy with the price`; if (seen && t > 1 && (t2 += dt) > 3.2) { t2 = 0; set(2); } if (!seen) t2 = 0; }
    else if (n() === 2) { if (!sel) { hint = `See what happens when it costs more. ${K('Tap', 'Click')} the <b>${nm}</b>`; at = '#sell .it.want .chip'; } else { hint = `Now ${K('tap', 'click')} <b>+</b> and watch {hers} face`; at = '#sell .it.on .pm:last-of-type'; } if (k === 'dear' || k === 'high') set(3); }
    else if (n() === 3) { if (k === 'high') { hint = `<b>That’s WAY too much!</b> Bring it down with <b>−</b> before {she} walks off`; at = sel ? '#sell .it.on .pm' : '#sell .it.want .chip'; } else if (k === 'dear') { hint = 'It’s a bit too much, so {she}’s made you an <b>offer</b>. Take it, meet in the <b>middle</b>, or lower your price'; at = '#offer .btn'; } else { hint = `{She}’s happy again. <b>Sell</b> it to {her}`; at = '#offer .btn'; } }
    else { hint = t < 3.6 ? '<b>Sold!</b> Some people want a bargain. Others will pay extra for their favourite' : 'Everybody likes different fish. <b>Watch their faces</b> and you’ll soon learn who likes what'; if (t > 8) { done(); U().toast('You’re ready to run the stall', 'shop', 1); } }
    glow(at); return { hint };
  }; let t2 = 0;
  return L;
})();
