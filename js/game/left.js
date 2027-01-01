/* What's Left to Find: one more page in the bag, once the story is over. Everything there is to catch, mend, buy and see in Merrow, and everybody there is to get to know, in ten parts. The first page says how much of each he has; behind every one of them is what is left of it, with something to go on.
   Nothing in here puts a mark on anything. It says where somebody might begin to look, and the rest is theirs to find.
     PART    id, name, icon, word ("9 of 14 caught"), did (said once, when there is nothing left of it), of(s): what is in it. One thing is
             { n: what it is called, ok: whether he has it, x: something to go on, pic | face: what stands beside it, dark: nobody has seen it yet, k and of: how much of it, where it is not only yes or no }
     X.sum() [how many of a part, out of how many]; X.all() the whole of it, in hundredths, every part worth the same. It is 100 when it is all there, and never before
   S().left: { told: it has been put in his bag, done: { part: 1 } for the ones that have been said, all: the day there was nothing left } */
'use strict';
W.left = (() => {
  const X = {}, S = () => W.store.S, U = () => W.ui, D = W.data, num = n => W.wishes.num ? W.wishes.num(n) : String(n).replace(/\B(?=(\d{3})+$)/g, ','), el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h) e.innerHTML = h; return e; };
  X.open = () => { const s = S(); return !!s && W.legends.open() && W.game.mode !== 'title'; };
  const coins = (who, p) => `${num(W.friends.price(who, p))} coins, from ${U().names[who]}`, love = id => { const b = D.fav(id); return b === 'lure' ? 'a lure' : D.baitName[b]; };

  /* ================= what there is ================= */
  const WHERE = { cove: 'To the west. It’s calm there, even when everywhere else is wild.', bay: 'Straight out, past the harbour wall.', kelp: 'South-east. Look for an island with herons on it.', teeth: 'East, past the lighthouse. Watch out for the rocks.', drop: 'A long way south-west, where the sea bed just stops.', chapel: 'Out to the west. Look for a ruin, on a rock.' };
  const FIT = { engine: ['A motor', 'A proper engine'], hold: ['Two more fish boxes', 'Fish boxes, stacked two high'], keel: ['A deeper keel'], lamp: ['A mast lantern'], rack: ['Rod holders'], seat: ['A second seat'], hull: ['A mend and a polish'], long: ['A longer Patience'] };
  const TACKLE = [['rods', 'coast'], ['rods', 'sea'], ['rods', 'deep'], ['reels', 'geared'], ['lines', 'braid'], ['hooks', 'fine'], ['nets', 'drift'], ['nets', 'wide']];
  const fishes = s => D.order.map(id => { const k = s.book[id], when = W.seasons.when(id); return { n: k ? D.fish[id].name : 'Not caught yet', ok: !!k, dark: !k, pic: id, x: `${U().seen(id)}.${when === 'All year' || when === 'Never many' ? '' : ` Most of them come ${when.includes(' to ') ? 'from' : 'in'} ${when.toLowerCase()}.`}` }; });
  const best = s => D.order.map(id => { const k = s.book[id]; return k ? { n: D.fish[id].name, ok: k.q === 3, pic: id, x: `Your best one so far is ${D.quality[k.q]}. Use ${love(id)}: that’s what they love most.` } : { n: '', ok: false, more: 1 }; });
  const legends = s => { const L = W.legends, O = L.ORDER, un = O.filter(id => !L.told(id) && !L.done(id)); return [...O.filter(id => !un.includes(id)).map(id => ({ n: L.WHO[id].name, ok: L.done(id), dark: !L.done(id), img: L.pic(id), x: `${L.WHO[id].where}. ${L.WHO[id].when}.` })), ...un.map(() => ({ n: '', ok: false, more: 1 }))]; };
  const wishes = s => { const Q = W.wishes, w = Q.data(); if (!w) return Q.ORDER.map(() => ({ n: '', ok: false, more: 1 }));
    return Q.ORDER.map(id => { const q = Q.WHO[id], ok = Q.has(id), him = { edie: 'her', ash: 'her', maud: 'her', nell: '{her}' }[q.by] || 'him'; if (id === 'kittiwake' && !w.secret) return { n: 'One more', ok: false, x: 'It isn’t on the list. Not yet, anyway.', svg: 'star' };
      return w.asked[q.by] || id === 'kittiwake' ? { n: q.name, ok, face: q.by, x: w.done[id] ? 'It’s ready. Go and see it!' : w.now && w.now.id === id ? 'It’s being built.' : `${num(q.price)} coins, at the notice board.` } : { n: U().names[q.by], ok: false, face: q.by, x: `You haven’t asked ${him} yet.` }; }); };
  const cottage = s => D.homeOrder.map(k => ({ n: D.home[k].name, ok: !!s.home[k], svg: 'home', x: `${num(D.home[k].price)} coins. ${D.home[k].about}` }));
  const patience = s => Object.keys(FIT).flatMap(k => FIT[k].map((n, i) => { const q = D.boat[k].levels[i + 1], ok = (s.boat[k] || 0) > i, free = k === 'hull' && W.friends.level('maud') > 2; return { n, ok, svg: 'boat', x: (s.boat[k] || 0) < i ? `${coins('maud', q.price)}, once you’ve got the ${k === 'hold' ? 'first two' : 'motor'}.` : free ? 'Free, from Maud.' : coins('maud', q.price) + '.' }; }));
  const tackle = s => [...TACKLE.map(([g, k]) => ({ n: D[g][k].name, ok: s.own[g].includes(k), svg: g === 'nets' ? 'net' : g === 'rods' ? 'rod' : g === 'reels' ? 'reel' : g === 'hooks' ? 'hook' : 'reel', x: g === 'rods' && k === 'deep' ? 'Sef has been keeping it for somebody.' : coins('sef', D[g][k].price) + '.' })), { n: D.baits.lure.name, ok: !!s.own.lure, svg: 'b_lure', x: coins('sef', D.baits.lure.price) + '.' }];
  const folk = () => W.friends.ALL.map(id => { const F = W.friends, l = F.level(id), met = F.met(id), p = F.PERK[id][l]; return { n: met ? U().names[id] : 'Somebody you haven’t met', ok: l > 3, k: l, of: 4, ...(met ? { face: id, hearts: 1 } : { svg: 'heart' }), x: met && p ? `Next heart: ${p.t[0].toLowerCase() + p.t.slice(1)}.` : 'Talk to everybody.' }; });
  const places = s => Object.keys(W.world.places).map(k => ({ n: s.places[k] || k === 'harbour' ? W.world.places[k].name : 'Somewhere you haven’t been', ok: !!s.places[k] || k === 'harbour', svg: 'map', x: WHERE[k] }));
  const days = s => { const q = s.days || {}, done = q.done || {}, been = q.been || {}, seen = { first: !!been.first || done.first > 0, race: !!been.race || done.race > 0 || (q.race || {}).n > 0, harvest: !!been.harvest || done.harvest > 0 || (q.weigh || {}).n > 0, lantern: !!been.lantern || done.lantern > 0 || s.tale.lan !== undefined }, N = id => Object.values(W.days.DAY).find(d => d.id === id).name;
    const day = (id, when) => ({ n: seen[id] ? N(id) : `Something in ${when}`, ok: seen[id], svg: 'flags', x: `It’s on the fourth day of ${when}, and it only comes once a year.` });
    return [day('first', 'spring'), day('race', 'summer'), { n: seen.race ? 'Win the Harbour Race' : 'Something to win', ok: (q.race || {}).wins > 0, svg: 'flag', x: seen.race ? 'It’s in summer. Watch the wind, and go round the buoys as close as you dare.' : 'That’s in summer too.' }, day('harvest', 'autumn'), { n: seen.harvest ? 'Bring the heaviest fish to the party' : 'Something else to win', ok: (q.weigh || {}).wins > 0, svg: 'flag', x: seen.harvest ? 'It’s in autumn. Ivo’s the one to beat.' : 'That’s in autumn. Bring a fish.' }, day('lantern', 'winter')]; };
  const PART = X.PART = [
    { id: 'fish', name: 'Fish', icon: 'fish', word: 'caught', did: 'You’ve caught every kind of fish in Merrow', of: fishes },
    { id: 'best', name: 'Excellent Fish', icon: 'star', word: 'caught', did: 'You’ve caught an Excellent one of every fish', of: best, sub: 'One of every kind, in the best condition a fish can be in.', more: n => [n === 14 ? 'All fourteen of them' : n > 1 ? `${WORDS[n]} you haven’t caught` : 'One you haven’t caught', `You’ve got to meet ${n > 1 ? 'them' : 'it'} before you can be picky.`, 'fish'] },
    { id: 'legend', name: 'Legendary Fish', icon: 'crown', word: 'met', did: 'You’ve met every legend in Merrow', of: legends, more: n => [n === 7 ? 'All seven of them' : n > 1 ? `${WORDS[n]} more` : 'One more', `Nobody’s told you about ${n > 1 ? 'them' : 'it'} yet. Listen to what people say in the village.`, 'crown'] },
    { id: 'kit', name: 'Tackle', icon: 'rod', word: 'yours', did: 'You’ve got every bit of tackle there is', of: tackle },
    { id: 'boat', name: 'Patience', icon: 'boat', word: 'done', did: 'Patience has got everything a boat could want', of: patience },
    { id: 'folk', name: 'Friends', icon: 'heart', word: 'hearts', did: 'Everybody in Merrow is like family now', of: folk },
    { id: 'wish', name: 'The Wish List', icon: 'lantern', word: 'built', did: 'Every wish in Merrow came true', of: wishes, more: n => ['All seven of them', 'It starts with 1,000 coins. Bring that many home, and see what happens at breakfast.', 'lantern'] },
    { id: 'home', name: 'The Cottage', icon: 'home', word: 'done', did: 'The cottage is finished', of: cottage, sub: 'The plans are on the table.' },
    { id: 'days', name: 'Special Days', icon: 'flags', word: 'done', did: 'You’ve done everything there is to do on a special day', of: days },
    { id: 'place', name: 'Places', icon: 'map', word: 'found', did: 'You’ve been everywhere there is to go', of: places }];
  const WORDS = ['None', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen'];
  const sum = X.sum = p => { let a = 0, b = 0; for (const q of p.of(S())) { a += q.of ? q.k : q.ok ? 1 : 0; b += q.of || 1; } return [a, b]; };
  X.all = () => { let t = 0, full = true; for (const p of PART) { const [a, b] = sum(p); t += a / b; if (a < b) full = false; } return full ? 100 : Math.min(99, Math.floor(t / PART.length * 100 + 1e-6)); };
  /* how many single things there are still to do, hearts counted one by one */ X.to = () => PART.reduce((n, p) => { const [a, b] = sum(p); return n + b - a; }, 0);

  /* ================= what the other one has written on it ================= */
  X.note = () => { const k = X.all(), n = X.to(); return n === 0 ? 'That’s everything. I’ve checked it three times. Do you want to go fishing anyway?' : n === 1 ? 'One thing left. ONE! I can’t sleep.' : n < 10 ? `Only ${WORDS[n].toLowerCase()} things left! I’ve started counting them in bed.` : k >= 85 ? 'We’re nearly there! Don’t tell anybody, but I’ve started a second list.' : k >= 70 ? 'I’ve had to sharpen my pencil for all the ticks. You’re actually quite good at this.' : k >= 50 ? 'That’s more than half! Jory says nobody’s ever done all of it. Jory hasn’t met us.' : k >= 30 ? 'I wrote down everything we haven’t done yet. I ran out of paper. Twice.' : 'I’ve written down everything there is to do round here. It took me all night.'; };

  /* ================= the page ================= */
  const pic = n => U().icons[n], bar = k => `<u class="lb"><i style="width:${(k * 100).toFixed(1)}%"></i></u>`;
  X.page = () => { const k = X.all(); X.in = null; U().sheet('What’s Left to Find', k === 100 ? 'You’ve found everything there is to find in Merrow.' : `You’ve found <b>${k}%</b> of everything there is to find in Merrow.`, b => { const g = el('div', 'grid lft');
    for (const p of PART) { const [a, n] = sum(p), c = el('button', 'card lf' + (a === n ? ' all' : ''), `<i class="ic">${pic(p.icon)}</i><div><b>${p.name}</b><span>${a === n ? `${TICK}All ${n}` : `${a} of ${n}`}</span>${bar(a / n)}</div>`); c.addEventListener('click', () => { W.emit('ui', 'page'); X.part(p.id); }); g.append(c); }
    b.append(g); b.append(el('div', 'jot', `<p>${X.note()}</p><i>${W.who.t('{Nell}')}</i>`)); }, { tabs: 'left' }); };
  /* one part of it: what is left first, since that is what anybody came for, and then what he has */
  X.part = id => { const p = PART.find(p => p.id === id), L = p.of(S()), [a, n] = sum(p); X.in = id; U().sheet(p.name, `${a === n ? p.did + '.' : `${a} of ${n} ${p.word}.`}${p.sub && a < n ? ' ' + p.sub : ''}`, b => {
    const say = (q, t, x) => { const r = U().row(`<b>${t}</b>${q.hearts ? W.friends.hearts(q.face) : ''}<p>${x}</p>`); r.classList.add('lr'); if (q.face) U().whose(q.face, r); else r.insertAdjacentHTML('afterbegin', q.pic || q.img ? `<img class="fp" src="${q.img || `assets/img/${q.pic}.webp`}" alt="">` : `<i class="ic">${pic(q.svg)}</i>`); if (q.dark) r.classList.add('dk'); b.append(r); };
    for (const q of L) if (!q.ok && !q.more) say(q, q.n, q.x); const m = L.filter(q => q.more).length; if (m) { const [t, x, ic] = p.more(m); say({ svg: ic }, t, x); }
    const got = L.filter(q => q.ok); if (got.length) { if (a < n) b.append(el('h3', '', id === 'folk' ? 'Like Family' : id === 'legend' ? 'Met' : 'Found')); b.append(el('div', 'got', got.map(q => `<span>${TICK}${U().head(W.who.t(q.n))}</span>`).join(''))); }
    b.append(Object.assign(U().btn('Back', 'l', () => U().open('left')), { style: 'margin-top:12px' })); }, { tabs: 'left' }); };
  const TICK = '<svg viewBox="0 0 16 16"><path d="M2.800 8.600l3.300 3.300 7-7.600" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* ================= while he is out and about =================
     it turns up in his bag once the story has been over for a night, and nothing else is going on. After that, whenever there is nothing left of one of the parts, that is said, once */
  let wait = 2; X.tick = dt => { if ((wait -= dt) > 0) return; wait = 1; const s = S(); if (!X.open() || !W.tale.quiet() || W.fishing.state !== 'off') return; const q = s.left || (s.left = { told: 0, done: {} }), full = PART.filter(p => { const [a, b] = sum(p); return a === b; });
    if (!q.told) { if (!(s.day > (s.tale.day || 0)) || s.min < 380) return; q.told = 1; for (const p of full) q.done[p.id] = 1; W.store.save(); W.emit('ui', 'page'); U().toast('{Nell} has put a list in your bag: <b>What’s Left to Find</b>', 'nell', 1); wait = 6; return; }
    const p = full.find(p => !q.done[p.id]); /* and when there is nothing left of any of them, there is one thing more (SCENE.last in wishes.js) */ if (!p) { if (full.length === PART.length && !q.all) { q.all = s.day; W.store.save(); } return; } q.done[p.id] = 1; W.store.save(); W.emit('moment'); U().toast(p.did, p.icon, 1); wait = 7; };
  /* there is nothing left at all, and there never will be again */ X.over = () => { const s = S(); return !!(s && s.left && s.left.all); };
  X.ended = () => { W.store.save(); U().toast('You’ve found <b>everything</b> there is to find in Merrow', 'star', 1); };
  return X;
})();
