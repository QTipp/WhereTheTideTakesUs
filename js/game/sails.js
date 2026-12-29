/* What Ash paints on Patience, once she is one of the family: something on the sail in place of the old sun, and the same on both bows, where it shows whether the sail is up or not.
   The shapes themselves are worked out in js/gfx.js (emblem). S().boat.emblem says which, S().boat.badge whether there is one on the bows. */
'use strict';
W.sails = (() => {
  const X = {}, S = () => W.store.S, U = () => W.ui, R = '#e4502c', Y = '#f0b032';
  const st = (x, y, r) => `<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}z" fill="${Y}"/>`;
  X.LIST = [
    ['The sun', `<circle cx="32" cy="32" r="12" fill="${R}"/><g stroke="${Y}" stroke-width="4" stroke-linecap="round">${[...Array(12)].map((_, i) => { const a = i / 12 * TAU, l = i % 2 ? 22 : 25; return `<path d="M${32 + Math.cos(a) * 17} ${32 + Math.sin(a) * 17}L${32 + Math.cos(a) * l} ${32 + Math.sin(a) * l}"/>`; }).join('')}</g>`],
    ['The moon', `<path d="M38 8A24 24 0 1 0 54 42A20 20 0 1 1 38 8z" fill="${R}"/>${st(42, 24, 8)}${st(51, 36, 5)}${st(38, 38, 4)}`],
    ['A fish', `<path d="M18 32C28 18 44 18 57 32C44 46 28 46 18 32L7 21Q11 32 7 43z" fill="${R}"/><circle cx="47" cy="29" r="2.600" fill="${Y}"/><path d="M40 25Q36 32 40 39M20 32H34" fill="none" stroke="${Y}" stroke-width="2.200" stroke-linecap="round"/>`],
    ['A gull', `<path d="M5 34Q18 14 32 31Q46 14 59 34Q46 24 34 38Q32 42 30 38Q18 24 5 34z" fill="${R}"/><circle cx="46" cy="14" r="5" fill="${Y}"/>`],
    ['An anchor', `<g fill="none" stroke="${R}" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"><circle cx="32" cy="13" r="5"/><path d="M32 18V54M22 25H42M14 40Q17 54 32 54Q47 54 50 40M14 40L10.500 45M14 40L20 43M50 40L53.500 45M50 40L44 43"/></g>`],
    ['A heart', `<path d="M32 54C12 40 8 31 8 23A12 12 0 0 1 32 19A12 12 0 0 1 56 23C56 31 52 40 32 54z" fill="${R}"/>`]];
  const pic = i => `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="31" fill="#fbf3df" stroke="#e9d6a6" stroke-width="2"/>${X.LIST[i][1]}</svg>`; X.pic = pic;
  X.choose = back => { const b = S().boat; let done = false; U().sheet('Ash’s big brush', 'It goes on the sail, with a small one on each side of the boat. She won’t let you pay.', e => { const g = document.createElement('div'); g.className = 'grid emb'; X.LIST.forEach(([n], i) => { const c = document.createElement('button'), on = b.badge && (b.emblem || 0) === i; c.className = 'card' + (on ? ' on' : ''); c.innerHTML = `${pic(i)}<b>${n}</b>`; c.addEventListener('click', () => { if (done || on) return; done = true; W.emit('ui', 'tap'); U().after = null; U().close(); W.game.endTalk(); X.paint(i); }); g.append(c); }); e.append(g); }, { fit: 1 }); U().after = back; };
  /* she does it there and then, and he is taken round to see */ X.paint = i => { const g = W.game, B = W.boat, b = S().boat; U().fade(() => { b.emblem = i; b.badge = 1; { const m = S().min; g.later(m < 960 ? 1000 : m + 60); } W.store.save(); W.emit('fitted'); if (B.moored && !W.player.indoor) { const a = B.world([4.1, 1.75, 3.9]), t = B.world([.35, .92, 1.15]); g.show = { t: 0, T: 4.6, out: 1, at: () => ({ pos: a, tgt: t, fov: .62 }) }; g.busy = { k: 'look', t: 0, T: 4.4, then: () => { } }; W.cam.frame(g.show.at(0), 99); W.cam.blend = 1; } setTimeout(() => U().toast(b.engine && !b.ashore ? `${X.LIST[i][0]}, on both sides of the boat, and on the sail` : `${X.LIST[i][0]}, on both sides of the boat, and on the sail`, 'ash', 1), 700); }, 'It takes all afternoon and a very big brush'); };
  return X;
})();
