/* Who is being played: Tam or his sister Nell. Whoever is not has the other's place in the village, and everything else is the same either way.
   Inside the game the one being played always goes by the name 'tam' and the other by 'nell', in saved games and everywhere else; is() says who that really is.
   Lines are written once for both. For the one being played: {Tam} {he} {him} {his} {boy} {lad} {brother} {grandson}, and {T} for an initial. For the other: {Nell} {she} {her} {hers} {girl} {lass} {sister}.
   A capital letter gives a capital letter ({He}, {Hers}). t() fills them in, and everything that puts words on the screen goes through it (js/game/ui.js) */
'use strict';
W.who = (() => {
  const H = {}, S = () => W.store.S, P = {
    tam: { name: 'Tam', he: 'he', him: 'him', his: 'his', boy: 'boy', lad: 'lad', brother: 'brother', grandson: 'grandson' },
    nell: { name: 'Nell', he: 'she', him: 'her', his: 'her', boy: 'girl', lad: 'lass', brother: 'sister', grandson: 'granddaughter' } };
  /* the words for the other one, and which of the words above each of them stands for */ const THEIRS = { she: 'he', her: 'him', hers: 'his', girl: 'boy', lass: 'lad', sister: 'brother' };
  H.me = () => { const s = S(); return s && s.who === 'nell' ? 'nell' : 'tam'; };
  H.other = () => H.me() === 'tam' ? 'nell' : 'tam';
  H.is = id => id === 'tam' ? H.me() : id === 'nell' ? H.other() : id;
  H.name = id => P[H.is(id)].name;
  const word = k => { if (k === 'Tam') return P[H.me()].name; if (k === 'Nell') return P[H.other()].name; if (k === 'T') return P[H.me()].name[0]; const l = k.toLowerCase(), w = THEIRS[l] ? P[H.other()][THEIRS[l]] : P[H.me()][l]; return w === undefined ? null : k === l ? w : w[0].toUpperCase() + w.slice(1); };
  H.t = s => typeof s !== 'string' || s.indexOf('{') < 0 ? s : s.replace(/\{([A-Za-z]+)\}/g, (all, k) => word(k) ?? all);
  /* the right one at the helm and the right one on the quay, whenever a game is started, taken up again or left */
  H.dress = () => { const p = W.player, n = W.people.all.nell, swap = (a, look) => { if (a && a.look === look) return a; const b = new W.chars.Person(look); if (a) { b.p = a.p; b.yaw = a.yaw; b.pv = a.pv; } return b; }; p.person = swap(p.person, H.me()); if (n) n.a = swap(n.a, H.other()); };
  return H;
})();
