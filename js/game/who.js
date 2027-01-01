/* Who is being played: Tam or his sister Nell. Whoever is not has the other's place in the village, and everything else is the same either way.
   Inside the game the one being played always goes by the name 'tam' and the other by 'nell', in saved games and everywhere else; is() says who that really is.
   Lines are written once for both. For the one being played: {Tam} {he} {him} {his} {boy} {lad} {brother} {grandson}, {T} for an initial, and {TAM} when it is shouted. {NELL} is the same for the other one. For the other: {Nell} {she} {her} {hers} {girl} {lass} {sister}.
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
  const word = k => { if (k === 'Tam') return P[H.me()].name; if (k === 'Nell') return P[H.other()].name; if (k === 'T') return P[H.me()].name[0]; /* shouted */ if (k === 'TAM') return P[H.me()].name.toUpperCase(); if (k === 'NELL') return P[H.other()].name.toUpperCase(); const l = k.toLowerCase(), w = THEIRS[l] ? P[H.other()][THEIRS[l]] : P[H.me()][l]; return w === undefined ? null : k === l ? w : w[0].toUpperCase() + w.slice(1); };
  H.t = s => typeof s !== 'string' || s.indexOf('{') < 0 ? s : s.replace(/\{([A-Za-z]+)\}/g, (all, k) => word(k) ?? all);
  /* ---- faces that go with names ---- A small picture in front of somebody's name, the first time a conversation gets round to it, for anybody who hasn't learnt who they all are yet. Whoever is talking has a big one already, and nobody needs one of themselves */
  const CALLED = { Bram: 'bram', Maud: 'maud', Jory: 'jory', Sef: 'sef', Ash: 'ash', Ivo: 'ivo', 'Nanny Pam': 'edie', Pamela: 'edie', Gramps: 'amos', Roger: 'amos', Kit: 'kit', Marnie: 'marnie', Yara: 'yara' }, ANY = new RegExp(`\\b(${Object.keys(CALLED).join('|')}|Tam|Nell)\\b`, 'g');
  /* nobody knows what he looks like until he has said hello */ const met = id => !['ivo', 'yara'].includes(id) || !!(S() && S().tale && S().tale[id]);
  /* the picture of somebody: of the twins, in whatever they have on (wear.js) */ H.pic = id => { const w = H.is(id), s = S(), k = (w === 'tam' || w === 'nell') && s && s.wear && s.wear.on[w]; return k ? w + '_' + k : w; };
  H.face = (id, cls = '') => `<i class="pf ${cls}" style="background-image:url(assets/img/${H.pic(id)}.webp)"></i>`;
  /* cut up into words and people: ['Ask ', { id: 'sef', name: 'Sef' }, ' about it.']. seen: whose have been shown, which this adds to */ H.split = (text, seen) => { const L = []; let at = 0; for (const m of text.matchAll(ANY)) { const n = m[1], id = n === 'Tam' || n === 'Nell' ? n === H.name('nell') ? 'nell' : null : CALLED[n]; if (!id || seen.has(id) || !met(id)) continue; seen.add(id); if (m.index > at) L.push(text.slice(at, m.index)); L.push({ id, name: n }); at = m.index + n.length; } if (at < text.length) L.push(text.slice(at)); return L; };
  /* ---- a pause ---- Somebody stops, and starts again: that goes on a line of its own, and carries on in small letters. Not I, and not a name, and not something that is being shouted */
  const NAMED = /^(I|Tam|Nell|Mum|Dad|Gramps|Nanny|Pam|Pamela|Roger|Marlow|Kit|Marnie|Bram|Maud|Sef|Yara|Jory|Ash|Ivo|Patience|Merrow|Halcyon|Kittiwake|Skarra|Chapel|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|Captain|Mr|Mrs)$/, small = w => { const b = w.match(/^([“‘"']*)([A-Za-zÀ-ÿ]+)(.*)$/); if (!b || NAMED.test(b[2]) || b[2].length > 1 && b[2] === b[2].toUpperCase()) return w; return b[1] + b[2][0].toLowerCase() + b[2].slice(1) + b[3]; };
  H.beats = t => { if (typeof t !== 'string' || t.indexOf('…') < 0) return t; for (let was = ''; was !== t;) { was = t; t = t.replace(/([.!?…][”’"')]*)[ \t]+…[ \t]+(\S+)/g, (all, a, w) => `${a}\n… ${small(w)}`); } return t.replace(/(^|\n|[“"])…[ \t]+(\S+)/g, (all, a, w) => `${a}… ${small(w)}`); };
  /* the right one at the helm and the right one on the quay, whenever a game is started, taken up again or left */
  H.dress = () => { const p = W.player, n = W.people.all.nell, swap = (a, look) => { if (a && a.full === look) return a; const b = new W.chars.Person(look); if (a) { b.p = a.p; b.yaw = a.yaw; b.pv = a.pv; /* and stands as the other one stood until the first time they move, so that there is always somebody to draw */ b.base = a.base; if (a.W) b.W = a.W.map(m => m && m.slice()); b.bones.set(a.bones); } return b; }; p.person = swap(p.person, W.wear.look(H.me())); /* (nobody sleeps in a sou'wester) */ if (n) n.a = swap(n.a, n.abode === 'bed' ? H.other() : W.wear.look(H.other())); };
  return H;
})();
