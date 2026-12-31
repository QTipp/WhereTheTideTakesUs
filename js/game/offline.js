/* Playing with no internet. Once a game is being played, everything the game is made of is put away on the phone, a file at a time, and sw.js hands it out again when there is no signal, or none worth having.
   It is only there in the version that has been put together for the web, which comes with a list of every file and what is in it (window.PACK: tools/web/stage.py). Anywhere else nothing in here does anything */
'use strict';
W.offline = (() => {
  const U = W.ui, P = window.PACK, SHELF = 'tide', LIST = 'pack.json', TOLD = 'tide.tip', ua = navigator.userAgent, is = q => matchMedia(q).matches, rest = ms => new Promise(r => setTimeout(r, ms)), el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h) e.innerHTML = h; return e; };
  const X = { st: 'off', n: 0, of: 0, had: false, able: !!P && /^https?:$/.test(location.protocol) && self.isSecureContext && top === self && 'serviceWorker' in navigator && 'caches' in self && !!(self.crypto && crypto.subtle),
    /* opened from its own icon, with no browser round it */ app: navigator.standalone === true || is('(display-mode: standalone)') || is('(display-mode: fullscreen)') && !document.fullscreenElement, apple: /iPhone|iPod|iPad/.test(ua) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1 };
  /* what a file is called on the shelf has what is in it in its name: one that hasn't changed since the last version is there already */
  const all = P ? Object.keys(P.files) : [], kept = f => `${f}?v=${P.files[f]}`, abs = f => new URL(f, document.baseURI).href;
  const sum = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].slice(0, 4).map(v => v.toString(16).padStart(2, '0')).join('');
  /* and only if it is the one that goes with this page: somebody may be putting a newer game online at this very moment. (Asked for by the name the game uses, so that what it has fetched already doesn't come twice; and then by one that nobody can have an old one of) */
  const bring = async f => { for (const [u, cache] of [[/\.(js|css)$/.test(f) ? kept(f) : f, 'default'], [kept(f), 'reload']]) { const r = await fetch(u, { cache }); if (!r.ok) throw new Error('net'); const b = await r.arrayBuffer(); if (await sum(b) === P.files[f]) return new Response(b, { headers: { 'content-type': r.headers.get('content-type') || 'application/octet-stream' } }); } X.odd = f; throw new Error('newer'); };
  const set = st => { X.st = st; tell(); }; let busy = false;
  X.go = async () => { if (!X.able || busy || X.st === 'ready') return; busy = true; set('busy');
    try { const reg = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }), c = await caches.open(SHELF), there = new Set((await c.keys()).map(q => q.url)), need = all.filter(f => !there.has(abs(kept(f)))); X.of = all.length; X.n = X.of - need.length; tell();
      for (const f of need) { while (document.hidden) await rest(700); await c.put(kept(f), await bring(f)); X.n++; tell(); await rest(20); }
      /* the page comes last, and the list that belongs to it in the same breath: until then the older version is still all there */
      const page = await (await fetch('./', { cache: 'no-store' })).text(); if (!page.includes(P.v)) throw new Error('newer'); await c.put(LIST, new Response(JSON.stringify({ ...P, page }), { headers: { 'content-type': 'application/json' } }));
      const w = reg.active || reg.waiting || reg.installing; if (w) w.postMessage('pack'); const good = new Set([...all.map(f => abs(kept(f))), abs(LIST)]); for (const q of await c.keys()) if (!good.has(q.url)) await c.delete(q);
      set('ready'); /* so that the phone doesn't throw it out when it is short of space (Firefox would ask about it) */ if (navigator.storage && navigator.storage.persist && !/Firefox/.test(ua)) navigator.storage.persist().catch(() => { });
      if (X.app && !X.had && !U.dialog) U.toast('You can play with no internet now', 'boat', 1); X.had = true;
    } catch (e) { set(e.name === 'QuotaExceededError' ? 'full' : e.message === 'newer' ? 'newer' : 'wait'); X.err = e; if (X.st === 'wait') setTimeout(() => { if (X.st === 'wait' && navigator.onLine) X.go(); }, 40000); } finally { busy = false; } };
  addEventListener('online', () => { if (X.st === 'wait') X.go(); });
  /* is all of it there from the last time? */ X.check = async () => { if (!X.able) return; try { if (!await caches.has(SHELF)) return; const c = await caches.open(SHELF), r = await c.match(LIST); if (!r) return; X.had = true; if ((await r.json()).v === P.v && (await c.keys()).length > all.length) set('ready'); } catch (e) { } };
  /* not while it is loading, nor for somebody who is only having a look. From its own icon there is no doubt about it */
  if (X.able) { X.check(); let t = 0; const n = setInterval(() => { if (!W.game || !W.game.ready || document.hidden) return; if (X.app || X.had || W.game.mode !== 'title') t++; if (t < (X.app ? 4 : 14)) return; clearInterval(n); if (!(navigator.connection && navigator.connection.saveData)) X.go(); }, 1000); }
  /* ---- what Settings says about it */
  const SAY = { ready: () => 'Ready', busy: () => `Getting ready: ${Math.floor(100 * X.n / Math.max(1, X.of))}%`, wait: () => 'Waiting for internet', full: () => 'Not enough space on this device', newer: () => 'Open the game again to finish' }; let at = null;
  const tell = () => { if (!at || !at.isConnected) return; const t = SAY[X.st]; if (!t) { if (!at.firstElementChild) at.replaceChildren(U.btn('Get it ready', 'l', X.go)); return; } const s = t(); if (at.textContent !== s) at.textContent = s; at.classList.toggle('ok', X.st === 'ready'); };
  X.rows = (b, sw) => { if (!X.able) return; b.append(el('h3', '', 'Offline')); at = el('div', 'off'); sw('Play with no internet', at); tell(); if (X.apple && !X.app) sw('Home Screen', U.btn('Show me how', 'l', () => X.tip(() => U.open('set')))); };
  /* ---- on an iPhone the way to keep it for good is an icon on the Home Screen, which starts with nothing: the saved games are the browser's */
  const SHARE = '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M8 6.500l4-3.500 4 3.500M7 10H5.500v11h13V10H17"/></svg>';
  X.tip = back => { const any = W.store.all().some(Boolean); let i = 0; const step = (h, ...bs) => { const r = U.row(h, ...bs); r.classList.add('step'); r.prepend(el('i', '', String(++i))); return r; };
    U.sheet('Add it to your Home Screen', 'It opens full screen, and you can play with no internet.', b => { if (any) b.append(step('<b>Back up your saved games</b><p>They don’t move over by themselves.</p>', U.btn('Back up', 'c', () => W.backup.open(() => X.tip(back))))); b.append(step('<b>Tap Share, then Add to Home Screen</b><p>Can’t see Share? Touch and hold the address bar.</p>', el('span', 'sh', SHARE)), step(`<b>Open the game from its new icon</b><p>${any ? 'Do that while you’re online, and then tap Restore a Back-Up.' : 'The first time, you need to be online.'}</p>`)); }, { fit: 1 }); U.after = back || null; };
  /* said once, on the title, to somebody who has played for a while */
  X.may = () => X.able && X.apple && !X.app && /Safari\//.test(ua) && W.store.all().some(s => s && s.played > 240);
  W.on('title', () => setTimeout(() => { let had = null; try { had = localStorage.getItem(TOLD); } catch (e) { return; } if (had || !X.may() || W.game.mode !== 'title' || U.panel || W.title.sel || !document.getElementById('title')) return; try { localStorage.setItem(TOLD, '1'); } catch (e) { } X.tip(); }, 1600));
  /* the first time from its own icon: whoever has just come over will be looking for this */ X.fresh = () => X.able && X.app;
  return X;
})();
