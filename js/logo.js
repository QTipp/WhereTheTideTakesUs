/* The name of the game, painted on a small canvas: the lettering from assets/logo.js, with the sea coming and going inside the word "Tide" and Tam's float for the dot of its i.
   It is the first script to run, because the loading screen is this same picture: the water comes up as the game loads. LOGO.level runs from 0, low water, to 1. */
'use strict';
(() => {
  const L = window.LOGO, BW = 880, BH = 472, INK = '#0d2a40', P = s => new Path2D(s), big = P(L.big.join('')), small = P(L.wh + L.tk), all = P(L.big.join('') + L.wh + L.tk); let back = null, front = null, cv = null, x = null, k = 0;
  L.level = 0; L.shown = 0; L.t = 0; let vis = 0;
  const layer = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.scale(k, k); f(g); return c; };
  /* everything that never moves, once for each size: the shadow, the ink and the bare letters behind the water, the light and shade on them in front of it */
  const build = () => {
    const w = cv.width, h = cv.height; k = w / BW;
    back = layer(w, h, g => { g.lineJoin = g.lineCap = 'round'; g.lineWidth = 23; g.save(); g.translate(0, 10); g.strokeStyle = 'rgba(5,26,46,.36)'; g.stroke(all); g.restore(); g.strokeStyle = g.fillStyle = INK; g.stroke(all); g.fill(all, 'evenodd');
      let c = g.createLinearGradient(0, 14, 0, 124); c.addColorStop(0, '#fffaf0'); c.addColorStop(1, '#ffe6b0'); g.fillStyle = c; g.fill(P(L.wh), 'evenodd'); c = g.createLinearGradient(0, 100, 0, 330); c.addColorStop(0, '#fffaf0'); c.addColorStop(.7, '#ffe2a6'); g.fillStyle = c; g.fill(big, 'evenodd'); c = g.createLinearGradient(0, 345, 0, 446); c.addColorStop(0, '#ffe9b8'); c.addColorStop(1, '#ffbf5e'); g.fillStyle = c; g.fill(P(L.tk), 'evenodd'); });
    const rim = (g, dx, dy, col, p) => { const t = layer(w, h, q => { q.fillStyle = col; q.fill(p, 'evenodd'); q.globalCompositeOperation = 'destination-out'; q.fillStyle = '#000'; q.translate(dx, dy); q.fill(p, 'evenodd'); }); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(t, 0, 0); g.restore(); };
    front = layer(w, h, g => { rim(g, -5, -6, 'rgba(150,72,20,.40)', small); rim(g, -7, -8, 'rgba(70,40,60,.34)', big); rim(g, 3.5, 4.5, 'rgba(255,255,255,.95)', small); rim(g, 4.5, 5.5, 'rgba(255,255,255,.92)', big); });
  };
  /* the top of the water at x */
  const sea = (X, y, a, l, s, p) => y + Math.sin(X / l + L.t * s + p) * a + Math.sin(X / (l * .43) - L.t * s * 1.7 + p * 2) * a * .32 - .035 * (X - 400);
  const wave = (y, a, l, s, p) => { x.beginPath(); x.moveTo(0, 360); for (let X = 0; X <= 800; X += 16) x.lineTo(X, sea(X, y, a, l, s, p)); x.lineTo(800, 360); x.closePath(); };
  const float = () => { const t = L.t, bx = 388, by = 150 + Math.sin(t * 1.9) * 2.6 + Math.sin(t * 1.1 + 1) * 1.4, a = Math.sin(t * 1.35) * .13 + .05, top = [bx + Math.sin(a) * 40, by - Math.cos(a) * 40], tie = [524, 118], mid = [(top[0] + tie[0]) / 2 - 4, Math.max(top[1], tie[1]) + 16 + Math.sin(t * 1.9 + .6) * 3];
    const line = () => { x.beginPath(); x.moveTo(...top); x.quadraticCurveTo(...mid, ...tie); x.stroke(); }; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = 13; line();
    x.save(); x.translate(bx, by); x.rotate(a); x.fillStyle = INK; x.beginPath(); x.arc(0, 0, 31, 0, 7); x.fill(); x.beginPath(); x.moveTo(0, -20); x.lineTo(0, -40); x.lineWidth = 17; x.stroke();
    x.strokeStyle = '#ffc64a'; x.lineWidth = 7; x.beginPath(); x.moveTo(0, -20); x.lineTo(0, -39); x.stroke(); x.beginPath(); x.arc(0, 0, 22.5, 0, 7); x.fillStyle = '#fffaf0'; x.fill(); x.save(); x.clip(); x.fillStyle = '#e8432a'; x.fillRect(-30, -30, 60, 29); x.fillStyle = INK; x.fillRect(-30, -2.5, 60, 5); x.fillStyle = 'rgba(70,30,60,.26)'; x.beginPath(); x.arc(0, 0, 40, 0, 7); x.arc(-6, -7, 23, 0, 7, true); x.fill(); x.restore(); x.fillStyle = 'rgba(255,255,255,.92)'; x.beginPath(); x.ellipse(-9, -11, 5.5, 3.6, -.7, 0, 7); x.fill(); x.restore();
    x.strokeStyle = '#fffaf0'; x.lineWidth = 4.6; line(); };
  L.frame = dt => {
    if (!cv || !cv.isConnected) return; const r = cv.clientWidth, d = Math.min(3, window.devicePixelRatio || 1), w = Math.round(r * d); if (!w) return; if (cv.width !== w || !back) { cv.width = w; cv.height = Math.round(w * BH / BW); build(); }
    L.t += Math.min(dt, .1); vis += (L.level - vis) * (1 - Math.exp(-3.2 * dt)); const low = 338, high = 268, y = low + (high - low) * vis + Math.sin(L.t * .62) * 7 * vis;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); x.drawImage(back, 0, 0); x.setTransform(k, 0, 0, k, 0, 0);
    if (vis > .01) { x.save(); x.clip(big, 'evenodd'); const g = x.createLinearGradient(0, y, 0, 340); g.addColorStop(0, '#2fa9e6'); g.addColorStop(1, '#1272c0'); wave(y, 6, 38, 1.5, 0); x.fillStyle = g; x.fill(); x.strokeStyle = '#ffffff'; x.lineWidth = 9; x.stroke(); wave(y + 23, 5, 30, -1.15, 2); x.fillStyle = 'rgba(9,72,142,.62)'; x.fill(); wave(y + 47, 5, 34, .9, 4); x.fillStyle = 'rgba(8,48,104,.55)'; x.fill(); x.restore(); }
    x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(front, 0, 0); x.setTransform(k, 0, 0, k, 0, 0); float();
  };
  /* the one canvas, wherever it is wanted */
  L.el = () => { if (!cv) { cv = document.createElement('canvas'); cv.id = 'logo'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Where the Tide Takes Us'); x = cv.getContext('2d'); } return cv; };
  /* on the loading screen, by itself, until the game is there to do it: the first half of the tide is the files arriving, the second is the world being built (main.js) */
  const h = document.querySelector('#load .lg'); if (h) { h.append(L.el()); L.auto = true; let was = 0; const run = t => { if (!L.auto) return; requestAnimationFrame(run); const dt = was ? (t - was) / 1000 : .016; was = t; L.level = Math.max(L.level, .5 * Math.min(1, document.scripts.length / 58)); L.frame(Math.min(dt, .25)); }; L.frame(.016); requestAnimationFrame(run); }
})();
