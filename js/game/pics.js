/* Pictures of people, fetched and unpacked while the game is loading. A picture in a page is only fetched when it is first shown, and only unpacked after that: on a phone the words were there before the face that goes with them.
   So every face is kept here, already painted, and the dialogue box has a canvas to copy it on to. That happens in the same moment as the words change. Everything else there are pictures of (customers, fish, rods, the chart) comes in quietly once the game has started, and is held on to. */
'use strict';
W.pics = (() => {
  const X = {}, HAVE = {}, FOLK = X.FOLK = ['tam', 'nell', 'amos', 'edie', 'kit', 'marnie', 'ivo', 'yara', 'bram', 'maud', 'jory', 'sef', 'ash'];
  /* one of them. paint: unpack it now and keep it. If it won't come it is asked for again, and in the end nobody waits for it */
  const get = (id, paint) => HAVE[id] || (HAVE[id] = (() => { const q = { id, n: 0 }; q.p = new Promise(ok => { const go = () => { const i = q.i = new Image(); i.decoding = 'sync'; i.onload = () => { if (paint) { const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; c.getContext('2d').drawImage(i, 0, 0); q.c = c; } q.ok = true; ok(q); }; i.onerror = () => { if (++q.n < 4) setTimeout(go, 700 * q.n); else { ok(q); delete HAVE[id]; } }; i.src = `assets/img/${id}.webp`; }; go(); }); return q; })());
  X.load = () => Promise.all(FOLK.map(id => get(id, 1).p)); X.has = id => !!(HAVE[id] && HAVE[id].c);
  /* this face on that canvas, now. If it isn't here yet the canvas is empty until it is: never somebody else's face */
  X.put = (cv, id) => { cv._id = id; const q = get(id, 1), g = cv.getContext('2d'), draw = () => { g.clearRect(0, 0, cv.width, cv.height); if (q.c) g.drawImage(q.c, 0, 0, cv.width, cv.height); }; draw(); if (!q.c) q.p.then(() => { if (cv._id === id) draw(); }); };
  /* the rest, two at a time, in nobody's way */
  X.rest = () => { const L = [...Object.keys(W.visitors.who).flatMap(id => [0, 1, 2].map(k => `${id}_${k}`)), ...Object.keys(W.data.fish), ...Object.keys(W.data.rods).map(k => 'rod_' + k), 'chart', 'chartboat']; const next = () => { const id = L.shift(); if (id) get(id).p.then(() => setTimeout(next, 60)); }; next(); next(); };
  return X;
})();
