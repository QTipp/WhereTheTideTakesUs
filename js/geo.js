/* Mesh builder: every model in the game is modelled here in code from these primitives. */
'use strict';
class Geo {
  constructor() { this.p = []; this.n = []; this.c = []; this.m = []; this.ix = []; this.M = m4.id(); this.N = null; this.col = [1, 1, 1]; this.em = 0; this.wind = 0; this.tex = 0; this.rim = 0; this.ao = 1; this.bone = [0, 0, 0]; this.skin = null; this.paint = null; this.count = 0; }
  set(o) { for (const k in o) this[k] = k === 'col' ? hex(o[k]) : o[k]; return this; }
  /* run fn inside a local transform */
  at(m, fn) {
    if (m.length === 3) m = m4.trs(m);
    const oM = this.M, oN = this.N; this.M = m4.mul(oM, m);
    const a = this.M; /* cofactor matrix keeps normals right under uneven scale */
    this.N = [a[5] * a[10] - a[6] * a[9], a[6] * a[8] - a[4] * a[10], a[4] * a[9] - a[5] * a[8], a[9] * a[2] - a[10] * a[1], a[10] * a[0] - a[8] * a[2], a[8] * a[1] - a[9] * a[0], a[1] * a[6] - a[2] * a[5], a[2] * a[4] - a[0] * a[6], a[0] * a[5] - a[1] * a[4]];
    fn(this); this.M = oM; this.N = oN; return this;
  }
  v(p, n) {
    const q = m4.pt(this.M, p); let k = n; const N = this.N;
    if (N) k = [N[0] * n[0] + N[3] * n[1] + N[6] * n[2], N[1] * n[0] + N[4] * n[1] + N[7] * n[2], N[2] * n[0] + N[5] * n[1] + N[8] * n[2]];
    k = v3.norm(k); const c = this.paint ? this.paint(p, n, this.col) : this.col, b = this.skin ? this.skin(q) : this.bone;
    this.p.push(q[0], q[1], q[2]); this.n.push(k[0], k[1], k[2]); this.c.push(c[0], c[1], c[2], this.em);
    this.m.push(typeof this.wind === 'function' ? this.wind(p) : this.wind, this.tex, b[0], b[1], b[2], this.rim, this.ao);
    return this.count++;
  }
  tri(a, b, c) { this.ix.push(a, b, c); }
  /* set down one of the sculpted models (see assets.js: raw). o.tint: a shade to wash it with, o.swap: [[from, to], ...] colours to change, o.wind: how much it stirs */
  add(raw, m, o = {}) {
    if (!raw || !raw.count) return this; const f = new Float32Array(raw.buf), u = new Uint8Array(raw.buf), s = new Int8Array(raw.buf), n0 = this.count, sw = (o.swap || []).map(([a, b]) => [hex(a).map(v => Math.round(v * 255)), typeof b === 'string' ? hex(b) : b]), t = o.tint, w = o.wind;
    this.at(m, () => { const M = this.M, N = this.N; for (let i = 0; i < raw.count; i++) {
      const k = i * 7, q = i * 28, x = f[k], y = f[k + 1], z = f[k + 2], a = s[q + 12], b = s[q + 13], c = s[q + 14]; this.p.push(M[0] * x + M[4] * y + M[8] * z + M[12], M[1] * x + M[5] * y + M[9] * z + M[13], M[2] * x + M[6] * y + M[10] * z + M[14]);
      const nx = N[0] * a + N[3] * b + N[6] * c, ny = N[1] * a + N[4] * b + N[7] * c, nz = N[2] * a + N[5] * b + N[8] * c, l = Math.hypot(nx, ny, nz) || 1; this.n.push(nx / l, ny / l, nz / l);
      let r = u[q + 16] / 255, g = u[q + 17] / 255, e = u[q + 18] / 255; for (const [c0, c1] of sw) if (Math.abs(u[q + 16] - c0[0]) < 40 && Math.abs(u[q + 17] - c0[1]) < 40 && Math.abs(u[q + 18] - c0[2]) < 40) { r = c1[0]; g = c1[1]; e = c1[2]; } if (t && (!o.only || u[q + 21] === o.only && u[q + 25] < 222 /* petals keep their own */)) { r *= t[0]; g *= t[1]; e *= t[2]; } this.c.push(r, g, e, u[q + 19] / 255);
      this.m.push(w !== undefined ? w * u[q + 20] / 255 : u[q + 20] / 255, u[q + 21], o.low ? 1 : 0 /* grows on the ground: it doesn't turn red in the autumn */, 0, 0, u[q + 25] / 255, u[q + 26] / 255); } });
    this.count += raw.count; for (let i = 0; i < raw.ix.length; i++) this.ix.push(raw.ix[i] + n0); return this;
  }
  face(...ps) { const n = v3.norm(v3.cross(v3.sub(ps[1], ps[0]), v3.sub(ps[2], ps[0]))), i = ps.map(p => this.v(p, n)); for (let k = 2; k < i.length; k++) this.tri(i[0], i[k - 1], i[k]); return this; }
  face2(...ps) { this.face(...ps); return this.face(...ps.slice().reverse()); }
  /* chamfered box with smoothed corners: reads as hand-carved instead of a raw cube */
  /* Geo.plain: the same thing for a distance: square edges, fewer sides to anything round */
  box(w, h, d, b = .03) {
    if (Geo.plain || Geo.lite && b <= Geo.lite) { const x = w / 2, y = h / 2, z = d / 2, q = (...p) => { const n = v3.norm(v3.cross(v3.sub(p[1], p[0]), v3.sub(p[2], p[0]))), i = p.map(k => this.v(k, n)); this.tri(i[0], i[1], i[2]); this.tri(i[0], i[2], i[3]); }; q([-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z]); q([x, -y, -z], [-x, -y, -z], [-x, y, -z], [x, y, -z]); q([x, -y, z], [x, -y, -z], [x, y, -z], [x, y, z]); q([-x, -y, -z], [-x, -y, z], [-x, y, z], [-x, y, -z]); q([-x, y, z], [x, y, z], [x, y, -z], [-x, y, -z]); if (Math.max(w, h, d) > .3) q([-x, -y, -z], [x, -y, -z], [x, -y, z], [-x, -y, z]); return this; }
    const x = w / 2, y = h / 2, z = d / 2; b = Math.min(b, x * .9, y * .9, z * .9); const id = {};
    for (const i of [-1, 1]) for (const j of [-1, 1]) for (const k of [-1, 1]) {
      id['x' + i + j + k] = this.v([i * x, j * (y - b), k * (z - b)], [i, 0, 0]); id['y' + i + j + k] = this.v([i * (x - b), j * y, k * (z - b)], [0, j, 0]); id['z' + i + j + k] = this.v([i * (x - b), j * (y - b), k * z], [0, 0, k]);
    }
    const Q = (a, b, c, d, f) => { f ? (this.tri(a, b, c), this.tri(a, c, d)) : (this.tri(a, c, b), this.tri(a, d, c)); };
    for (const s of [-1, 1]) {
      const g = (t, i, j) => t === 'x' ? id['x' + s + i + j] : t === 'y' ? id['y' + j + s + i] : id['z' + i + j + s];
      for (const t of 'xyz') Q(g(t, -1, -1), g(t, 1, -1), g(t, 1, 1), g(t, -1, 1), s > 0);
    }
    for (const i of [-1, 1]) for (const j of [-1, 1]) {
      const f = i * j > 0;
      Q(id['x' + i + j + '-1'], id['y' + i + j + '-1'], id['y' + i + j + 1], id['x' + i + j + 1], !f ? false : true);
      Q(id['y-1' + i + j], id['z-1' + i + j], id['z1' + i + j], id['y1' + i + j], !f ? false : true);
      Q(id['z' + i + '-1' + j], id['x' + i + '-1' + j], id['x' + i + '1' + j], id['z' + i + '1' + j], !f ? false : true);
      for (const k of [-1, 1]) { const a = id['x' + i + j + k], b = id['y' + i + j + k], c = id['z' + i + j + k]; i * j * k > 0 ? this.tri(a, b, c) : this.tri(a, c, b); }
    }
    return this;
  }
  /* revolve [r,y] profile round Y; hard=true gives crisp rings */
  lathe(pr, seg = 12, o = {}) {
    if (Geo.plain) seg = Math.max(5, Math.round(seg * .45));
    const sx = o.sx || 1, sz = o.sz || 1, rows = [];
    const ring = (r, y, nr, ny) => { const a = []; for (let i = 0; i <= seg; i++) { const t = i / seg * TAU, s = Math.sin(t), c = Math.cos(t); a.push(this.v([s * r * sx, y, c * r * sz], [s * nr / sx, ny, c * nr / sz])); } return a; };
    const nor = i => { const a = pr[i], b = pr[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; };
    const join = (a, b) => { for (let i = 0; i < seg; i++) { this.tri(a[i], a[i + 1], b[i + 1]); this.tri(a[i], b[i + 1], b[i]); } };
    if (o.hard) for (let i = 0; i < pr.length - 1; i++) { const n = nor(i); join(ring(pr[i][0], pr[i][1], n[0], n[1]), ring(pr[i + 1][0], pr[i + 1][1], n[0], n[1])); }
    else { for (let i = 0; i < pr.length; i++) { const a = nor(Math.max(0, i - 1)), b = nor(Math.min(pr.length - 2, i)); rows.push(ring(pr[i][0], pr[i][1], a[0] + b[0], a[1] + b[1])); if (i) join(rows[i - 1], rows[i]); } }
    return this;
  }
  cyl(r1, r2, h, seg = 10) { return this.lathe([[0, 0], [r1, 0], [r2, h], [0, h]], seg, { hard: true }); }
  ball(rx, ry = rx, rz = rx, seg = 12, rows = 8) { const p = []; for (let i = 0; i <= rows; i++) { const a = -PI / 2 + PI * i / rows; p.push([Math.max(.0001, Math.cos(a)), Math.sin(a)]); } return this.at(m4.trs([0, 0, 0], 0, 0, 0, rx, ry, rz), g => g.lathe(p, seg)); }
  /* tube through points; radii per point (number or [rx,ry]) */
  tube(pts, rad, seg = 6, cap = true) {
    if (Geo.plain) seg = Math.max(3, Math.round(seg * .5));
    const R = i => { const r = Array.isArray(rad) ? rad[Math.min(i, rad.length - 1)] : rad; return Array.isArray(r) ? r : [r, r]; };
    let t = v3.norm(v3.sub(pts[1], pts[0])), u = Math.abs(t[1]) > .9 ? [1, 0, 0] : [0, 1, 0], prev; u = v3.norm(v3.sub(u, v3.mul(t, v3.dot(u, t))));
    pts.forEach((p, i) => {
      t = v3.norm(v3.sub(pts[Math.min(i + 1, pts.length - 1)], pts[Math.max(0, i - 1)])); { let q = v3.sub(u, v3.mul(t, v3.dot(u, t))); if (v3.len(q) < .05) { const a = Math.abs(t[1]) > .8 ? [0, 0, 1] : [0, 1, 0]; q = v3.sub(a, v3.mul(t, v3.dot(a, t))); } u = v3.norm(q); } const w = v3.cross(t, u), r = R(i), row = [];
      for (let k = 0; k <= seg; k++) { const a = k / seg * TAU, c = Math.cos(a), s = Math.sin(a), n = v3.add(v3.mul(u, c * r[1]), v3.mul(w, s * r[0])); row.push(this.v(v3.add(p, n), v3.add(v3.mul(u, c), v3.mul(w, s)))); }
      if (prev) for (let k = 0; k < seg; k++) { this.tri(prev[k], prev[k + 1], row[k + 1]); this.tri(prev[k], row[k + 1], row[k]); }
      if (cap && (i === 0 || i === pts.length - 1)) { const m = this.v(p, v3.mul(t, i ? 1 : -1)); for (let k = 0; k < seg; k++) i ? this.tri(m, row[k], row[k + 1]) : this.tri(m, row[k + 1], row[k]); }
      prev = row;
    }); return this;
  }
  /* loft of ellipses along Z: [z, halfWidth, halfHeight, yOffset] — fish and hull-like bodies */
  loft(sec, seg = 12) {
    if (Geo.plain) seg = Math.max(5, Math.round(seg * .5));
    let prev; sec.forEach((s, i) => {
      const a = sec[Math.max(0, i - 1)], b = sec[Math.min(sec.length - 1, i + 1)], dz = b[0] - a[0] || 1, sl = (b[2] - a[2]) / dz, row = [];
      for (let k = 0; k <= seg; k++) { const t = k / seg * TAU, S = Math.sin(t), C = Math.cos(t); row.push(this.v([S * s[1], C * s[2] + (s[3] || 0), s[0]], [S / Math.max(s[1], .001), C / Math.max(s[2], .001), -sl / Math.max(s[2], .001)])); }
      if (prev) for (let k = 0; k < seg; k++) { this.tri(prev[k], prev[k + 1], row[k + 1]); this.tri(prev[k], row[k + 1], row[k]); }
      prev = row;
    }); return this;
  }
  /* extruded XY polygon (convex, counter-clockwise) */
  prism(pts, d) { const z = d / 2; this.face(...pts.map(p => [p[0], p[1], z])); this.face(...pts.slice().reverse().map(p => [p[0], p[1], -z])); pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; this.face([p[0], p[1], -z], [q[0], q[1], -z], [q[0], q[1], z], [p[0], p[1], z]); }); return this; }
  /* parametric surface f(u,v), normals from its own slope and turned towards out(p) */
  surf(nu, nv, f, out, col) {
    if (Geo.plain) { nu = Math.max(Math.min(nu, 2), Math.round(nu * .5)); nv = Math.max(Math.min(nv, 2), Math.round(nv * .5)); }
    const id = [], e = 1e-3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, p = f(u, v); const du = v3.sub(f(u + e, v), f(u - e, v)), a = Math.max(0, v - e), b = Math.min(1, v + e), dv = v3.sub(f(u, b), f(u, a)); let n = v3.cross(du, dv); const o = out(p, u, v); if (v3.len(n) < 1e-9) n = o; if (v3.dot(n, o) < 0) n = v3.mul(n, -1); if (col) this.col = col(u, v, p); id.push(this.v(p, n)); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; this.tri(id[a], id[a + 1], id[b + 1]); this.tri(id[a], id[b + 1], id[b]); } return this;
  }
  pack() {
    const n = this.count, buf = new ArrayBuffer(n * 28), f = new Float32Array(buf), u = new Uint8Array(buf), s = new Int8Array(buf); const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < 3; k++) { const x = this.p[i * 3 + k]; f[i * 7 + k] = x; if (x < lo[k]) lo[k] = x; if (x > hi[k]) hi[k] = x; s[i * 28 + 12 + k] = Math.round(clamp(this.n[i * 3 + k], -1, 1) * 127); }
      for (let k = 0; k < 4; k++) u[i * 28 + 16 + k] = clamp(this.c[i * 4 + k]) * 255;
      const m = i * 7; u[i * 28 + 20] = clamp(this.m[m], 0, 1) * 255; u[i * 28 + 21] = this.m[m + 1]; u[i * 28 + 22] = this.m[m + 2]; u[i * 28 + 23] = this.m[m + 3]; u[i * 28 + 24] = clamp(this.m[m + 4]) * 255; u[i * 28 + 25] = clamp(this.m[m + 5]) * 255; u[i * 28 + 26] = clamp(this.m[m + 6]) * 255;
    }
    /* make every triangle agree with its own normals, so mirrored parts never turn inside out */
    const P = this.p, N = this.n, X = this.ix; for (let i = 0; i < X.length; i += 3) { const a = X[i] * 3, b = X[i + 1] * 3, d = X[i + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], wx = P[d] - P[a], wy = P[d + 1] - P[a + 1], wz = P[d + 2] - P[a + 2]; if ((uy * wz - uz * wy) * (N[a] + N[b] + N[d]) + (uz * wx - ux * wz) * (N[a + 1] + N[b + 1] + N[d + 1]) + (ux * wy - uy * wx) * (N[a + 2] + N[b + 2] + N[d + 2]) < 0) { const t = X[i + 1]; X[i + 1] = X[i + 2]; X[i + 2] = t; } }
    const c = v3.mul(v3.add(lo, hi), .5);
    return { buf, n, ix: n > 65535 ? new Uint32Array(this.ix) : new Uint16Array(this.ix), c, r: v3.dist(c, hi) };
  }
}
/* texture kinds used by the toon shader */
const TX = { flat: 0, ground: 1, wood: 2, stone: 3, leaf: 4, cloth: 5, glass: 6, hair: 7, skin: 8, gloss: 9, pCloth: 10, pSkin: 11, pHair: 12, pLeather: 13, pMetal: 14, pFlat: 15, pWood: 16, pWet: 17 };
