/* The saved games: three of them, each with whoever was chosen for it. Continue on the title carries on with the one that was played last. This is the list behind Load Game,
   and what New Game asks when there is no room left. Nothing is deleted or replaced without asking first, and a replaced game is still there until the new one has begun. */
'use strict';
W.saves = (() => {
  const V = {}, U = W.ui, T = W.store, name = s => `${s.who === 'nell' ? 'Nell' : 'Tam'}, day ${s.day}`, MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const chapter = s => { const c = s.story.step < 15 ? 1 : Math.max(2, s.tale.ch || 0); return `Chapter ${c}: ${W.tale.TITLE[c]}`; };
  /* the day, written out */ const date = V.date = t => { const d = new Date(t); return `${d.getDate()} ${MONTH[d.getMonth()]} ${d.getFullYear()}`; };
  /* t: when it was saved. In whole days by the calendar, not by the clock */
  V.when = (t, now = Date.now()) => { if (!t) return ''; const d = new Date(t), n = new Date(now), day = q => Date.UTC(q.getFullYear(), q.getMonth(), q.getDate()), k = Math.round((day(n) - day(d)) / 864e5), h = d.getHours(), at = `${h % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; return 'Last played ' + (k <= 0 ? `today, ${at}` : k === 1 ? `yesterday, ${at}` : d.getFullYear() === n.getFullYear() ? date(t).slice(0, -5) : date(t)); };
  const row = V.row = (s, ...bs) => U.whose(s.who === 'nell' ? 'nell' : 'tam', Object.assign(U.row(`<b>${name(s)}</b><p class="sv"><span>${chapter(s)}</span><span>${V.when(s.when)}</span></p>`, ...bs), { className: 'row game' }));
  const none = b => Object.assign(U.row('<b>Empty</b>', b), { className: 'row game none' });
  /* a question on top of a list: whichever way it is answered no, the list comes back */ const ask = (t, yes, f, back) => { U.ask(t, yes, f); U.after = back; };
  V.list = () => U.sheet('Saved games', 'You can keep three games at once.', b => T.all().forEach((s, i) => b.append(s ? row(s, U.btn('Delete', 'l', () => ask(`Delete ${name(s)}? It’ll be gone for good.`, 'Delete it', () => gone(i), V.list)), U.btn('Play', 'c', () => { U.after = null; U.close(); W.game.cont(i); })) : none(U.btn('New game', 'l', () => begin(i))))) || b.append(W.backup.both(V.list)), { fit: 1 });
  /* the title may have to show another one now */ const gone = i => { T.wipe(i); W.game.lend(); U.title(true); if (T.free() >= 0 && T.all().some(Boolean)) V.list(); };
  const begin = i => { U.after = null; U.close(); W.choose.open(i); };
  V.fresh = () => { const i = T.free(); if (i >= 0) return begin(i); full(begin); };
  /* then: what to do with the space, once he has said whose it may be. back: where the cross leads */ const full = V.full = (then, back) => { U.sheet('Which game do you want to replace?', 'All three spaces are full.', b => T.all().forEach((s, i) => b.append(row(s, U.btn('Replace', 'l', () => ask(`Replace ${name(s)}? It’ll be gone for good.`, 'Replace it', () => then(i), () => full(then, back)))))), { fit: 1 }); U.after = back || null; };
  return V;
})();
