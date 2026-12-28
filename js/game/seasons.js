/* The time of year. It follows the story to begin with: spring until the first letter, summer until the party, autumn for the bell and for coming home, winter for Lantern Night. After that it goes round by itself, seven days at a time.
   S().year: i which one it is, d the day it began, y which year. What each of them looks like is in js/world.js (YEAR) and js/gfx.js (leafed, uSs): colours and light only, so that a phone never notices.
   Nothing changes while anybody is looking, except on the night in between: then the whole village turns in front of them (js/game/pass.js). */
'use strict';
W.seasons = (() => {
  const X = {}, S = () => W.store.S, T = W.world, one = i => [0, 1, 2, 3].map(k => +(k === i));
  const LEN = X.LEN = 7, ID = X.ID = ['spring', 'summer', 'autumn', 'winter'], NAME = X.NAME = ['Spring', 'Summer', 'Autumn', 'Winter'];
  let shown = 0, from = 0;
  /* which one it should be, if a day began now */
  X.due = s => { const t = s.tale || {}, c = t.ch || 1, over = t.at === 'end', y = s.year; if (!over) { /* the snow comes when they have had a few days at home together */ const A = W.tale; if (A && A.WINTER.includes(t.at)) return t.at === 'snow' && t.on !== 'snow' && c < 8 && s.day - (t.day ?? s.day) < A.REST ? 2 : 3; return c < 4 ? 0 : c < 6 ? 1 : 2; } const i = y && y.i >= 0 ? y.i : 2; return s.day - y.d >= LEN ? (i + 1) % 4 : i; };
  X.i = () => { const s = S(); return s && s.year && s.year.i >= 0 ? s.year.i : 0; }; X.now = () => ID[X.i()]; X.name = () => NAME[X.i()]; X.left = () => { const s = S(); return Math.max(1, LEN - (s.day - s.year.d)); };
  /* a new day. True if it is the first one of a season */
  X.turn = () => { const s = S(), i = X.due(s); from = X.i(); if (i === from) return false; s.year = { i, d: s.day, y: s.year.y + (i === 0 ? 1 : 0) }; return true; };
  /* ---- how it looks ---- */
  X.show = i => { shown = from = i; T.dress(one(i)); }; X.shown = () => shown;
  /* k: how far from the last one to this one */
  X.fade = k => { const i = X.i(); if (from === i) return; if (k >= 1) return X.show(i); const a = one(from), b = one(i); T.dress(a.map((v, j) => v + (b[j] - v) * k)); shown = i; };
  /* a game has been opened, or put down somewhere for a test */
  X.load = () => { const s = S(); if (!s) return; if (!s.year || !(s.year.i >= 0)) { s.year = { i: -1, d: s.day, y: 1 }; s.year.i = X.due(s); } X.show(s.year.i); };
  /* the title shows the time of year in the game that is waiting */ X.title = () => { let s = null; try { s = JSON.parse(localStorage.getItem('tide.save')); } catch (e) { } X.show(s && s.year && s.year.i >= 0 ? s.year.i : s && s.tale ? X.due({ ...s, year: { i: 2, d: s.day } }) : 0); };
  /* ---- what comes down ---- it is the same clouds all year. In winter it is snow */
  X.snow = () => X.i() === 3; X.wet = () => (T.weather === 'rain' || T.weather === 'storm') && !X.snow(); X.snowing = () => (T.weather === 'rain' || T.weather === 'storm') && X.snow();
  /* how likely each kind of sky is: fair, a breeze, rain, and the rest squalls; and fog first thing */ const SKY = [[.52, .76, .94, .16], [.64, .88, .97, .08], [.42, .70, .92, .26], [.48, .66, .95, .10]]; X.sky = () => SKY[S() ? X.i() : 0];
  /* breath, on a cold morning */ let bt = 0; const puff = a => { if (!a || !a.base || !a.W[4]) return; const M = a.boneWorld(4), h = a.k.L.head, p = m4.pt(M, [0, h * .22, h * .62]), f = v3.norm(m4.dir(M, [0, 0, 1])), w = T.wd(); T.puff({ p, v: [f[0] * .30 + w[0] * T.env.wind * .2, .10, f[2] * .30 + w[2] * T.env.wind * .2], s: .035, gs: .11, life: rnd(.9, 1.3), c: [.95, .97, 1], a: .34, k: 2 }); };
  X.tick = dt => { if (!X.snow() || W.player.indoor || W.game.mode === 'title' || !S()) return; if ((bt -= dt) > 0) return; bt = 1.35; X.odd = !X.odd; if (X.odd && !W.game.hideTam) puff(W.player.person); else { const p = W.player.p, L = Object.values(W.people.all).filter(n => !n.hid && !n.home && Math.hypot(n.p[0] - p[0], n.p[2] - p[2]) < 13); if (L.length) puff(pick(L).a); } };
  /* ---- fish ---- how many of them there are about, for each season: D.fish[…].sea. In words, for the book */
  X.many = sp => (W.data.fish[sp].sea || [1, 1, 1, 1])[X.i()];
  X.when = sp => { const q = (W.data.fish[sp].sea || [1, 1, 1, 1]).map((v, i) => v >= .95 ? i : -1).filter(i => i >= 0); if (q.length === 4) return 'All year'; if (!q.length) return 'Never many'; const N = q.map(i => NAME[i]); /* start after the gap */ if (q.length === 3) { const gap = [0, 1, 2, 3].find(i => !q.includes(i)); return `${NAME[(gap + 1) % 4]} to ${NAME[(gap + 3) % 4].toLowerCase()}`; } if (q.length === 2 && q[0] === 0 && q[1] === 3) return 'Winter and spring'; return N.length === 1 ? N[0] : `${N[0]} and ${N[1].toLowerCase()}`; };
  /* what to say about it on the notes page: only the fish he has met */
  X.note = () => { const s = S(), K = W.data.order.filter(k => s.book[k]), and = L => { const n = L.map(k => W.market.pl(k)); return n.length < 2 ? n[0] : n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1]; }, lots = K.filter(k => X.many(k) >= 1.25), few = K.filter(k => X.many(k) < .45), over = s.tale && s.tale.at === 'end', n = X.left(); return [X.name() + (over ? `, ${n} day${n > 1 ? 's' : ''} left` : ''), (lots.length ? `There are lots of ${and(lots)} around` : 'No fish is more common than usual') + (few.length ? `, but hardly any ${and(few)}` : '') + (over && W.days.note() ? '.' + W.days.note().slice(0, -1) : '')]; };
  return X;
})();
