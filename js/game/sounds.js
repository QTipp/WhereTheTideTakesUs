/* Every sound but the music and the voices. They were made beforehand in tools/sfx, all as loud as one another, and are kept in two files: what is wanted straight away, and the rest.
   Each file is one long recording and a list of where everything in it starts. js/game/audio.js decides what is played, when and how loud; this only has them ready. */
'use strict';
W.sfx = (() => {
  const X = { buf: {}, loop: {}, parts: 0 }, got = {}, RATE = 24000 /* plenty for these, and half the memory */;
  /* the files call this when they arrive */ W.sounds = (part, list, b64) => { const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); got[part].here([list, u.buffer]); };
  const get = (part, tries = 0) => { const g = got[part] || (got[part] = (() => { const g = {}; g.come = new Promise(r => { g.here = r; }); return g; })()), s = document.createElement('script'); s.src = `assets/sfx/${part}.js${W.mark(`assets/sfx/${part}.js`)}`; s.onload = () => s.remove(); s.onerror = () => { s.remove(); if (tries < 6) setTimeout(() => get(part, tries + 1), 3000 * (tries + 1)); }; document.head.appendChild(s); return g.come; };
  const O = window.OfflineAudioContext || window.webkitOfflineAudioContext, open = (bytes, rate) => new Promise((ok, no) => { const c = new O(1, 64, rate), p = c.decodeAudioData(bytes, ok, no); p && p.then && p.then(ok, no); });
  const cut = ([list, bytes]) => open(bytes.slice(0), RATE).catch(() => open(bytes.slice(0), 44100)).then(all => {
    /* phones disagree about how much silence comes first, so there is a tick near the front to count from */ const d = all.getChannelData(0), sr = all.sampleRate; let at = 0, top = 0; for (let i = 0; i < sr * .22; i++) if (Math.abs(d[i]) > top) { top = Math.abs(d[i]); at = i; }
    const make = new O(1, 64, sr); for (const n in list) { const [takes, loop] = list[n]; X.buf[n] = takes.map(([t, l]) => { const a = at + Math.round(t * sr), k = Math.round(l * sr), b = make.createBuffer(1, k, sr); b.getChannelData(0).set(d.subarray(a, a + k)); return b; }); if (loop) X.loop[n] = 1; } X.parts++; });
  /* fetched and opened up once each; neither needs the speaker, so it can be done before the first touch */
  const busy = {}; X.load = part => busy[part] || (busy[part] = O ? get(part).then(cut).catch(e => { console.warn('sounds', part, e && e.message); }) : Promise.resolve());
  return X;
})();
