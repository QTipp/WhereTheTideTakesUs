/* The music. It was written, and played, by the little orchestra in tools/music, and is kept as sound files (assets/music/<name>.js) that are fetched when they are first likely to be wanted.
   Each file holds one whole time round and a little more. It plays from the top, and once it gets to X + T it goes back to X, where exactly the same thing is sounding, so nobody hears the join.
   js/game/audio.js says which one the moment calls for; this looks after having it ready, crossing from one to the next, and picking a tune up where it was left. */
'use strict';
W.music = (() => {
  const M = { name: '', stats: { made: 0 } }, TAPE = {}; let cur = null, resume = null; const left = {};
  /* v: how loud, so that they match one another and stay well under the rest of the game. come: how long it takes to come in. top: always from the beginning. over: a second one that runs along with it, bar for bar, and is only let in when it is needed */
  const SET = M.set = { title: { v: .53, come: .12, top: 1 }, village: { v: .395 }, market: { v: .395 }, sail: { v: .50 }, sunset: { v: .475 }, dawn: { v: .53 }, night: { v: .40 }, home: { v: .425 }, fish: { v: .32, top: 1, over: 'fight' }, fight: { v: .51 }, /* the same tune, for the rest of the year (tools/music/t_seasons.py) */ village_summer: { v: .395 }, village_autumn: { v: .395 }, village_winter: { v: .415 }, race: { v: .47, come: .03, top: 1 }, /* the opening (before.js): nine o'clock in the fog, and the morning after it */ fog: { v: .52, come: 2.2, top: 1 }, lost: { v: .60, come: .25, top: 1 }, moment: { v: .59, come: .7, top: 1 }, supper: { v: .72, come: .25, top: 1 }, triumph: { v: .60, come: .03, top: 1 }, /* the end of it all (credits.js) */ credits: { v: .53, come: .03, top: 1 }, /* three people on a bandstand (band.js) */ band: { v: .53, come: .10, top: 1 } };
  /* which one of them it is at this time of year. The one the game begins with belongs to spring */ const here = M.here = name => { const n = W.seasons && W.store.S ? `${name}_${W.seasons.now()}` : name; return SET[n] ? n : name; };
  /* the files call this when they arrive */ W.tape = (name, X, T, b64) => { const t = TAPE[name], s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); Object.assign(t, { X, T, bytes: u.buffer }); t.here(); };
  const tape = name => TAPE[name] || (TAPE[name] = (() => { const t = { used: 0 }; t.come = new Promise(r => { t.here = r; }); return t; })());
  /* get the file. If it can't be had, ask again some other time */
  const get = name => { const t = tape(name); if (t.bytes || t.busy || t.wait > performance.now()) return t.come; t.busy = true; const s = document.createElement('script'); s.src = `assets/music/${name}.js${W.mark(`assets/music/${name}.js`)}`; s.onload = () => { t.busy = false; s.remove(); }; s.onerror = () => { t.busy = false; s.remove(); t.tries = (t.tries || 0) + 1; t.wait = performance.now() + 4000 * t.tries * t.tries; }; document.head.appendChild(s); return t.come; };
  /* turn it into sound. That doesn't need the speaker, so it can be done before the first touch */
  const open = name => { const t = tape(name); t.used = performance.now(); if (t.buf || t.opening) { if (!t.bytes) get(name); /* it couldn't be had before: ask again */ return t.opening || Promise.resolve(t.buf); } return t.opening = get(name).then(() => new Promise((ok, no) => { const O = window.OfflineAudioContext || window.webkitOfflineAudioContext, c = M.C || new O(2, 64, /iP(hone|ad|od)/.test(navigator.userAgent) ? 48000 : 44100), p = c.decodeAudioData(t.bytes.slice(0), ok, no); p && p.then && p.then(ok, no); })).then(b => { t.buf = b; t.opening = null; M.stats.made++; keep(); return b; }, () => { t.opening = null; t.bad = (t.bad || 0) + 1; }); };
  /* opened up, each is some thirty megabytes, so only the last few stay that way */
  const keep = () => { const a = Object.keys(TAPE).filter(n => TAPE[n].buf && !(cur && (cur.name === n || SET[cur.name].over === n))).sort((x, y) => TAPE[y].used - TAPE[x].used); for (const n of a.slice(2)) TAPE[n].buf = null; };
  M.load = name => open(here(name)); /* have the rest ready, one after another, starting with whatever is most likely */
  M.fetchAll = async first => { for (const n of [first, 'village', 'home', 'dawn', 'sail', 'fish', 'fight', 'market', 'sunset', 'night', 'moment']) if (n && SET[n]) { await Promise.race([get(here(n)), new Promise(r => setTimeout(r, 20000))]); await new Promise(r => setTimeout(r, 700)); } };
  M.ready = name => !!(name = here(name), tape(name).buf && (!SET[name].over || tape(SET[name].over).buf));
  M.at = () => { if (!cur) return 0; const t = TAPE[cur.name]; let p = cur.from + Math.max(0, cur.C.currentTime - cur.t0); if (p > t.X + t.T) p = t.X + (p - t.X) % t.T; return p; };
  const part = (C, name, t0, from) => { const t = TAPE[name], s = C.createBufferSource(), g = C.createGain(); s.buffer = t.buf; s.loop = true; s.loopStart = t.X; s.loopEnd = t.X + t.T; s.connect(g); s.start(t0, from); t.used = performance.now(); return { s, g }; };
  const stop = (secs = 2.4) => { if (!cur) return; const { C, name, g, all } = cur, t = C.currentTime; left[name] = { p: M.at(), at: performance.now() }; try { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(.0001, t + secs); for (const p of all) p.s.stop(t + secs + .1); } catch (e) { } setTimeout(() => g.disconnect(), secs * 1000 + 600); cur = null; M.name = ''; keep(); };
  /* go over to this one. If it isn't here yet the old one plays on until it is */
  /* exact: that one, whatever the time of year */ M.play = (C, out, name, exact) => {
    if (!exact) name = here(name); if (M.name === name) return true; const S = SET[name]; if (!S) return false; if (!M.ready(name)) { open(name); if (S.over) open(S.over); return false; }
    const quiet = !cur, l = left[name]; stop(name === 'moment' ? 1.6 : 2.4); let from = 0, come = S.come ?? (quiet ? .5 : 1.8); if (resume && resume.name === name) { from = resume.p; come = .5; } else if (!S.top && l && performance.now() - l.at < 90000) from = l.p; resume = null;
    const t0 = C.currentTime + .05, g = C.createGain(); g.gain.setValueAtTime(.0001, t0); g.gain.linearRampToValueAtTime(S.v, t0 + come); g.connect(out); const a = part(C, name, t0, from), all = [a]; a.g.connect(g); let over = null; if (S.over) { over = part(C, S.over, t0, from); over.g.gain.value = 0; over.g.connect(g); all.push(over); }
    cur = { C, name, g, all, over, t0, from, k: 0 }; M.name = name; keep(); return true;
  };
  /* how much of the second one: 0 to 1 */
  M.over = (k = 0) => { if (!cur || !cur.over || cur.k === k) return; cur.k = k; const t = cur.C.currentTime, r = SET[SET[cur.name].over].v / SET[cur.name].v; cur.over.g.gain.setTargetAtTime(k * r, t, k ? .35 : 1.1); };
  /* the sound system is about to be thrown away: remember where we were */
  M.drop = () => { if (cur) { resume = { name: cur.name, p: M.at() }; for (const p of cur.all) try { p.s.stop(); } catch (e) { } } cur = null; M.name = ''; };
  M.hush = (secs = .6) => stop(secs); M.forget = name => { delete left[name]; }; Object.defineProperty(M, 'cur', { get: () => cur }); M.tapes = TAPE;
  return M;
})();
