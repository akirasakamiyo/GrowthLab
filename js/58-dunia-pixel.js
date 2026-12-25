/* Dunia pixel GrowthLab: mesin gambar resolusi rendah untuk peta beranda, pita pemandangan halaman, dan mesin latihan.
   Semua digambar ke kanvas kecil lalu diperbesar bilangan bulat. Arah cahaya selalu dari kanan atas (matahari pagi). */
window.GLDUNIA = (() => {
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16 - .5);
  const by = (x, y) => BY[(y & 3) * 4 + (x & 3)];
  const hs = (x, y = 0) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296 };
  const H = c => { const n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255] };
  const u32 = c => { const [r, g, b] = typeof c === "string" ? H(c) : c; return (255 << 24 | b << 16 | g << 8 | r) >>> 0 };
  const mix = (a, b, t) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * t);
  const cl = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const K = "#1b1740";
  /* noise halus untuk bercak rumput dan garis pantai */
  const ns = (x, y, s) => { const X = x / s, Y = y / s, a = Math.floor(X), b = Math.floor(Y), f = X - a, g = Y - b, e = t => t * t * (3 - 2 * t), u = e(f), v = e(g); return (hs(a, b) * (1 - u) + hs(a + 1, b) * u) * (1 - v) + (hs(a, b + 1) * (1 - u) + hs(a + 1, b + 1) * u) * v };

  class Px {
    constructor(w, h) { this.w = w; this.h = h; this.d = new Uint32Array(w * h); this.em = [] }
    set(x, y, c) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < this.w && y < this.h && c) this.d[y * this.w + x] = typeof c === "number" ? c : u32(c) }
    get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : 0 }
    glow(x, y, c) { this.set(x, y, c); this.em.push([x | 0, y | 0, u32(c)]) }
    rect(x, y, w, h, c) { const k = u32(c); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, k) }
    spr(x, y, rows, pal, flip) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = pal[r[flip ? r.length - 1 - i : i]]; if (c) this.set(x + i, y + j, c) } }) }
    canvas() { const c = document.createElement("canvas"); c.width = this.w; c.height = this.h; const x = c.getContext("2d"), im = x.createImageData(this.w, this.h); new Uint32Array(im.data.buffer).set(this.d); x.putImageData(im, 0, 0); return c }
  }
  /* warna menerus -> palet terbatas dengan dither teratur */
  const snap = pal => { const P = pal.map(H), U = pal.map(u32); return (c, x, y, k = 34) => { const o = by(x, y) * k; let b = 0, m = 1e9; for (let i = 0; i < P.length; i++) { const p = P[i], e = (c[0] + o - p[0]) ** 2 * .8 + (c[1] + o - p[1]) ** 2 + (c[2] + o - p[2]) ** 2 * .7; if (e < m) { m = e; b = i } } return U[b] } };

  /* ================= langit, gunung, laut ================= */
  const SKY = snap(["#070f45", "#0a1a6b", "#10258a", "#1733ad", "#2145d0", "#2b5cf0", "#4a86fa", "#7ab2ff", "#b4d6ff", "#e2ecf4", "#fff3d6", "#ffe39a", "#ffd23f", "#ffb347"]);
  const N1 = ["#070f45", "#0d1f7c", "#1c3cc0"].map(H), D1 = ["#2350e2", "#6da6ff", "#fff0cc"].map(H), SUN = H("#ffd23f");
  const g3 = (g, t) => t < .5 ? mix(g[0], g[1], t * 2) : mix(g[1], g[2], t * 2 - 1);
  /* u = posisi waktu 0 (malam) .. 1 (pagi) */
  function sky(P, hz, uf, sun) {
    for (let y = 0; y < hz; y++) for (let x = 0; x < P.w; x++) {
      const u = cl(uf(x)), t = y / hz, e = cl(u * 1.15 + (t - .5) * .35 * u); let c = mix(g3(N1, t), g3(D1, Math.pow(t, 1.25)), e * e * (3 - 2 * e));
      if (sun) { const d = Math.hypot(x - sun[0], (y - sun[1]) * 1.1); c = mix(c, SUN, .85 * Math.exp(-Math.max(0, d - sun[2]) / (sun[2] * 1.5))) }
      P.set(x, y, SKY(c, x, y, 30));
    }
    if (sun) for (let y = -sun[2]; y <= sun[2]; y++) for (let x = -sun[2]; x <= sun[2]; x++) { const d = x * x + y * y, r = sun[2]; if (d <= r * r + r * .8 && sun[1] + y < hz) P.set(sun[0] + x, sun[1] + y, d < (r - 3) ** 2 ? "#fffbe6" : "#ffe680") }
  }
  const GN = snap(["#0a1a6b", "#10258a", "#1733ad", "#2145d0", "#3a68e6", "#5a8cf4", "#86b4ff", "#a9ccff", "#ffe3a8"]);
  function mounts(P, hz, uf, far, sd = 0) {
    const f = x => { const X = x + sd * 97; let v = 5 + ns(X, sd, 34) * 15 + ns(X, 9 + sd, 11) * 5; far.forEach(([cx, h, w]) => { const d = Math.abs(x - cx) / w; if (d < 1) v = Math.max(v, h * Math.pow(1 - d, 1.45) + ns(X, 3, 5) * 2) }); return v };
    for (let x = 0; x < P.w; x++) { const h = f(x), sl = f(x + 2) - f(x - 2), u = cl(uf(x)); for (let k = 0; k < h; k++) { const y = hz - 1 - k, lit = -sl * .16 + ns(x, y, 5) * .5 - .22; let c = mix(H("#0c1c78"), H("#4a7cf0"), u * .9); c = mix(c, u > .45 ? H("#ffe3a8") : H("#5a8cf4"), cl(lit) * (.3 + u * .5)); c = mix(c, mix(H("#1c3cc0"), H("#a9ccff"), u), cl(1 - k / 12) * .55); P.set(x, y, GN(c, x, y, 26)) } }
  }
  const SEA = snap(["#081a6e", "#0b2590", "#1035b4", "#164bd4", "#2068ea", "#3c90f2", "#6fbdf8", "#a8e0fa", "#fff0b8"]);
  function sea(P, hz, uf, sun, bot = P.h) {
    for (let y = hz; y < bot; y++) for (let x = 0; x < P.w; x++) {
      const u = cl(uf(x)), t = Math.min(1, (y - hz) / 150); let c = mix(mix(H("#1a45cc"), H("#0a2288"), t), mix(H("#7cc4f8"), H("#1c62e0"), Math.min(1, t * 1.7)), u * u * .9 + .06);
      const w = ns(x + y * .6, y * 3.2, 9); c = mix(c, H("#6fbdf8"), cl(w - .66) * 1.1 * (.3 + u * .7));
      if (sun) { const s = 4 + (y - hz) * .28, d = Math.abs(x - sun[0]) / s; if (d < 1 && y - hz < 90 && hs(x >> 2, y) > .3 + d * .5 + (y - hz) / 150) c = H("#fff0b8") }
      P.set(x, y, SEA(c, x, y, 22));
    }
    for (let x = 0; x < P.w; x++) if (hs(x >> 2, 7) > .35) P.set(x, hz, cl(uf(x)) > .5 ? "#d9f1ff" : "#3c70e8");
  }
  const CL = (() => { let m; return () => m || (m = [[46, 0], [34, 1], [62, 2], [26, 3]].map(([w, s]) => { const h = Math.round(w * .38) + 4, P = new Px(w, h), n = 4 + (w > 40 ? 2 : 0), B = []; for (let i = 0; i < n; i++) { const t = (i + .5) / n, r = (.5 + Math.sin(t * Math.PI) * .75 + hs(i, s) * .25) * h * .42; B.push([w * (.13 + t * .74), h - 3 - r * .75, r]) }
    const inn = (x, y) => y < h - 1 && B.some(([a, b, r]) => (x - a) ** 2 + (y - b) ** 2 <= r * r) || (y === h - 2 || y === h - 3) && x > 2 && x < w - 3;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (inn(x, y)) { let l = -1; B.forEach(([a, b, r]) => { if ((x - a) ** 2 + (y - b) ** 2 <= r * r) l = Math.max(l, ((x - a) * .5 - (y - b) * .85) / r) }); l += by(x, y) * .3 - (y / h) * .35 + .1; P.set(x, y, l > .42 ? "#ffffff" : l > .02 ? "#eef4ff" : l > -.38 ? "#cfe0ff" : "#a9c4fb") }
    return P.canvas() })) })();

  /* ================= daratan ================= */
  const LAND = [
    { g: ["#0b6a66", "#129080", "#1fb292", "#5bd3a0", "#a5eeb4"], c: ["#4a2b45", "#7a4030", "#a8623a", "#d08d50", "#efc07c"], fl: ["#ffd23f", "#fff3d6", "#ff8c5f"] },
    { g: ["#b0482a", "#e0692f", "#f58d3c", "#ffb14e", "#ffd98a"], c: ["#45243f", "#6d3340", "#9c4c3e", "#c9744a", "#eba968"], fl: ["#ff5a7a", "#fff3d6", "#ffffff"] },
    { g: ["#a8843c", "#d6b35a", "#eed17e", "#fae6a6", "#fff8dc"], c: ["#2c3a6c", "#47609a", "#6d8cc4", "#9db8e2", "#d4e3f8"], fl: ["#14b8a6", "#ff6b3d", "#2b6bea"] }
  ];
  /* el = [[cx,cy,rx,ry],...]; tebing d piksel ke bawah */
  function island(P, el, T, d = 13, uf) {
    const M = (x, y) => el.some(([a, b, rx, ry]) => { const n = 1 + (ns(x, y, 6) - .5) * .22; return ((x - a) / (rx * n)) ** 2 + ((y - b) / (ry * n)) ** 2 <= 1 });
    const x0 = Math.floor(Math.min(...el.map(e => e[0] - e[2]))) - 3, x1 = Math.ceil(Math.max(...el.map(e => e[0] + e[2]))) + 3, y0 = Math.floor(Math.min(...el.map(e => e[1] - e[3]))) - 3, y1 = Math.ceil(Math.max(...el.map(e => e[1] + e[3]))) + 3;
    const cx = (x0 + x1) / 2, rw = (x1 - x0) / 2;
    /* bayangan di air, buih, tebing */
    for (let x = x0; x <= x1; x++) for (let y = y1; y >= y0; y--) if (M(x, y) && !M(x, y + 1)) {
      const dd = d + Math.round(ns(x, 1, 7) * 4 - 2);
      for (let k = dd; k < dd + 10; k++) { const yy = y + k; if (!M(x, yy) && by(x, yy) > (k - dd) / 10 - .5) P.set(x, yy, uf && uf(x) > .6 ? "#1549c0" : "#0a1f80") }
      P.foam.push([x, y + dd]);
      const nx = (x - cx) / rw;
      for (let k = 1; k <= dd; k++) { const s = k / dd; let v = 3.1 - s * 2.4 + nx * 1.15 + (ns(x * 1.7, (y + k) * .55, 5) - .5) * 2.6 + by(x, y + k) * .7; if (ns(x, 20 + (x >> 3), 3) > .8) v -= 1.4; P.set(x, y + k, T.c[Math.max(0, Math.min(4, Math.round(v)))]) }
      const lip = 2 + (hs(x, 5) * 3 | 0); for (let k = 1; k <= lip; k++) P.set(x, y + k, k === lip ? T.g[0] : T.g[1]);
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (M(x, y)) {
      const n = ns(x, y * 1.7, 13) * .65 + ns(x, y * 1.6, 4) * .35; let v = 2 + (n - .5) * 3 + (x - cx) / rw * .35 + by(x, y) * .55; v = Math.max(1, Math.min(3, Math.round(v)));
      if (!M(x, y - 1) || !M(x + 1, y)) v = 4; else if (!M(x - 1, y)) v = 1;
      P.set(x, y, T.g[v]);
      const h = hs(x, y); if (h > .985 && M(x + 2, y) && M(x, y - 2)) { P.set(x, y, T.g[Math.max(0, v - 2)]); P.set(x + 1, y - 1, T.g[4]); P.set(x - 1, y - 1, T.g[Math.max(0, v - 1)]) }
    }
    return M;
  }
  const curve = pts => { const o = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i - 1] || pts[i], b = pts[i], c = pts[i + 1], d = pts[i + 2] || c; for (let k = 0; k < 24; k++) { const t = k / 24, q = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3); o.push([q(0), q(1), i + t]) } } o.push([...pts[pts.length - 1], pts.length - 1]); return o };
  function road(P, C, on) {
    const st = (r, f) => C.forEach(([x, y]) => { for (let j = -r; j <= r; j++) for (let i = -r - 1; i <= r + 1; i++) if ((i / (r + 1)) ** 2 + (j / r) ** 2 <= 1.05 && on(x + i | 0, y + j | 0)) f(x + i | 0, y + j | 0) });
    st(4, (x, y) => P.set(x, y + 1, "#c08a4e")); st(4, (x, y) => P.set(x, y, "#e6bd7c"));
    st(3, (x, y) => { const h = hs(x, y), v = ns(x, y, 4); P.set(x, y, h > .95 ? "#d9a964" : v > .62 ? "#fff8e4" : "#fbe8bf") });
  }
  function bridge(P, a, b) {
    const ver = Math.abs(b[1] - a[1]) > Math.abs(b[0] - a[0]), n = Math.round(ver ? Math.abs(b[1] - a[1]) : Math.abs(b[0] - a[0])), W = ver ? 6 : 4;
    const at = k => { const t = k / n; return [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t + (ver ? 0 : Math.sin(t * Math.PI) * -3))] };
    if (!ver) for (let k = 5; k < n - 3; k += 9) { const [x, y] = at(k); P.rect(x, y + W, 2, 13, "#5a3222"); P.rect(x + 1, y + W, 1, 13, "#8a4f2c"); P.foam.push([x, y + W + 12], [x + 1, y + W + 12]) }
    for (let k = 0; k <= n; k++) { const [x, y] = at(k); if (ver) { const c = k % 4 === 0 ? "#6d3f24" : k % 4 === 1 ? "#e0a45e" : "#c4824a"; for (let i = -W; i <= W; i++) P.set(x + i, y, Math.abs(i) === W ? "#6d3f24" : i > 3 && k % 4 ? "#edbd78" : c); if (k % 9 === 0) { P.rect(x - W - 1, y - 5, 2, 7, "#8a4f2c"); P.rect(x + W, y - 5, 2, 7, "#c4824a") } }
      else { const c = k % 4 === 0 ? "#6d3f24" : k % 4 === 1 ? "#edbd78" : "#c4824a"; for (let j = -W; j <= W; j++) P.set(x, y + j, j === W ? "#6d3f24" : c); P.set(x, y + W + 1, "#45243f") } }
    if (!ver) for (const s of [-W - 1, W - 1]) for (let k = 0; k <= n; k++) { const [x, y] = at(k); P.set(x, y + s - 4 + (k % 9 > 2 && k % 9 < 7 ? 1 : 0), "#6d3f24"); if (k % 9 === 0) { P.rect(x, y + s - 5, 2, 6, "#8a4f2c"); P.set(x + 1, y + s - 5, "#edbd78") } }
  }

  /* ================= benda ================= */
  const shade = (P, x, y, rx = 6, ry = 2) => { for (let j = -ry; j <= ry; j++) for (let i = -rx - 2; i <= rx; i++) if (((i + 1) / rx) ** 2 + (j / ry) ** 2 <= 1 && P.get(x + i, y + j)) { const v = P.get(x + i, y + j), c = [v & 255, v >> 8 & 255, v >> 16 & 255]; P.set(x + i, y + j, u32(mix(c, H("#1b2468"), .38).map(Math.round))) } };
  const LEAF = { hijau: ["#06484f", "#0b6e68", "#14957f", "#3dbf8c", "#93e8a8"], tua: ["#0a2f58", "#0d5063", "#107a72", "#2aa283", "#74d79c"], jingga: ["#7a2430", "#b83c2c", "#e85f2e", "#ff8f3f", "#ffc866"], merah: ["#741f3c", "#b22f4a", "#e84d5c", "#ff7f7d", "#ffbfa8"], kuning: ["#9a5a14", "#cf8416", "#f2ad22", "#ffd23f", "#fff0a0"], biru: ["#0e2a78", "#1a4aa8", "#2b78cc", "#58a8e4", "#a8dcf4"] };
  function blob(P, B, pal, sd) {
    const x0 = Math.min(...B.map(b => b[0] - b[2])) - 1 | 0, x1 = Math.max(...B.map(b => b[0] + b[2])) + 1 | 0, y0 = Math.min(...B.map(b => b[1] - b[2])) - 1 | 0, y1 = Math.max(...B.map(b => b[1] + b[2])) + 1 | 0;
    const inn = (x, y) => B.some(([a, b, r]) => (x - a) ** 2 + (y - b) ** 2 <= r * r + r * .5);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (inn(x, y)) {
      let l = 0; for (const [a, b, r] of B) if ((x - a) ** 2 + (y - b) ** 2 <= r * r + r * .5) l = ((x - a) * .55 - (y - b) * .8) / r;
      l = l * 1.7 + 1.9 + (ns(x + sd * 7, y, 2.3) - .5) * 2.4 - (y - y0) / (y1 - y0) * .8 + .2;
      let v = Math.max(1, Math.min(4, Math.round(l))); if (!inn(x - 1, y) || !inn(x, y + 1)) v = 0; else if ((!inn(x + 1, y) || !inn(x, y - 1)) && v < 3) v = 2; P.set(x, y, pal[v]);
    }
  }
  const O = {
    pohon(P, x, y, s = 8, w = "hijau") { shade(P, x - 2, y, s, 2); P.rect(x - 1, y - s * .9, 3, s * .9 + 1, "#7a4030"); P.rect(x + 1, y - s * .9, 1, s * .9 + 1, "#c4824a"); P.set(x - 2, y, "#4a2b30"); P.set(x + 2, y, "#7a4030");
      const t = y - s * 1.55; blob(P, [[x - s * .55, t + s * .25, s * .62], [x + s * .6, t + s * .2, s * .6], [x, t - s * .3, s * .78], [x + s * .1, t + s * .35, s * .6]], LEAF[w], x) },
    semak(P, x, y, s = 4, w = "hijau") { shade(P, x - 1, y, s + 1, 1); blob(P, [[x - s * .6, y - s * .5, s * .7], [x + s * .5, y - s * .55, s * .75], [x, y - s * .8, s * .7]], LEAF[w], x) },
    cemara(P, x, y, h = 20, w = "tua") { const L = LEAF[w]; shade(P, x - 1, y, 6, 2); P.rect(x - 1, y - 3, 2, 4, "#5a3222"); const n = 4; for (let k = 0; k < h - 3; k++) { const yy = y - 3 - k, t = k / (h - 3), seg = (k % (h / n)) / (h / n), hw = Math.round((1 - t) * h * .3 + (1 - seg) * 2.4 - .6); for (let i = -hw; i <= hw; i++) { let v = 2 + i / (hw + 1) * 1.6 + (seg < .22 ? -1.5 : seg > .7 ? .8 : 0) + (hs(x + i, yy) - .5) * 1.4; if (i === -hw) v = 0; P.set(x + i, yy, L[Math.max(0, Math.min(4, Math.round(v)))]) } } P.set(x, y - h, L[4]) },
    kelapa(P, x, y, h = 22, b = 1) { shade(P, x, y, 7, 1); let tx = x, ty = y; for (let k = 0; k <= h; k++) { const t = k / h; tx = Math.round(x + b * t * t * 6); ty = y - k; P.set(tx, ty, k % 3 ? "#a8623a" : "#6d3f24"); P.set(tx + 1, ty, k % 3 ? "#edbd78" : "#a8623a") }
      const L = LEAF.hijau; [[-11, 3, 1], [-9, -3, 2], [11, 3, 3], [10, -2, 4], [-4, -6, 2], [5, -6, 4], [-6, 8, 0], [6, 9, 2]].forEach(([dx, dy, v]) => { const n = 14; for (let k = 0; k <= n; k++) { const t = k / n, X = tx + dx * t, Y = ty + dy * t - Math.sin(t * Math.PI) * 4; P.set(X, Y, L[v]); P.set(X, Y + 1, L[Math.max(0, v - 1)]); if (k % 2 && t < .9) P.set(X, Y + 2, L[Math.max(0, v - 1)]) } }); P.rect(tx - 1, ty + 1, 2, 2, "#8a4f2c"); P.set(tx + 2, ty + 2, "#c4824a") },
    rumah(P, x, y, o = {}) { const { w = 26, h = 11, r = 11, at = ["#8f2c22", "#c83724", "#ff5a3c", "#ff9168"], dd = ["#b9a27c", "#f0dcae", "#fff6de"], pintu = "#7a4030" } = o; const l = x - (w >> 1), t = y - h; shade(P, x - 3, y, w / 2 + 4, 2);
      P.rect(l, t, w, h, dd[1]); P.rect(l, t, 3, h, dd[0]); P.rect(l + w - 4, t, 4, h, dd[2]); P.rect(l, y - 2, w, 2, "#8a7a78"); P.rect(l + w - 4, y - 2, 4, 1, "#c9bdb4"); for (let i = 0; i < w; i++) P.set(l + i, t, dd[0]), P.set(l + i, t + 1, dd[0]);
      const px = x - 3; P.rect(px, y - 9, 6, 9, "#4a2b30"); P.rect(px + 1, y - 8, 4, 8, pintu); P.rect(px + 4, y - 8, 1, 8, "#c4824a"); P.set(px + 3, y - 4, "#ffd23f"); P.rect(px - 1, y, 8, 1, "#d9c9b0");
      [l + 3, l + w - 8].forEach(q => { if (Math.abs(q + 2 - x) < 6) return; P.rect(q, t + 2, 5, 5, "#4a2b30"); for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) i !== 1 && P.glow(q + 1 + i, t + 3 + j, j ? "#ffd23f" : "#fff3a8"); P.rect(q, t + 7, 5, 1, "#fff6de") });
      for (let j = 0; j < r; j++) { const yy = t - r + j + 1, hw = w / 2 - r * .75 + j * (r * .75 + 3) / (r - 1); for (let i = Math.ceil(-hw); i <= hw; i++) { let v = j % 3 === 2 ? 1 : 2; if ((i + (j / 3 | 0) * 2) % 4 === 0 && j % 3 !== 2) v--; if (i > hw - 4 - j * .35) v++; if (i < -hw + 2) v = Math.min(v, 1); P.set(x + i, yy, at[Math.max(0, Math.min(3, v))]) } P.set(x - hw, yy, K) }
      const rw = w / 2 - r * .75; for (let i = -rw; i <= rw; i++) P.set(x + i, t - r, at[3]); for (let i = -w / 2 - 3; i <= w / 2 + 3; i++) P.set(x + i, t + 1, at[0]); P.rect(x - rw - 1, t - r - 1, 2, 2, at[1]); P.rect(x + rw, t - r - 1, 2, 2, at[3]) },
    lampu(P, x, y) { shade(P, x, y, 3, 1); P.rect(x, y - 12, 1, 13, "#2a2f6e"); P.rect(x + 1, y - 12, 1, 13, "#6d7fd0"); P.rect(x - 1, y, 4, 1, "#2a2f6e"); P.rect(x - 1, y - 16, 4, 1, "#2a2f6e"); [0, 1].forEach(i => [13, 14, 15].forEach(j => P.glow(x + i, y - j, j === 14 ? "#fffbe0" : "#ffd23f"))); P.lamp.push([x + .5, y - 14]) },
    bunga(P, x, y, c = "#ffd23f") { P.set(x, y, "#0b6e68"); P.set(x, y + 1, "#0b6e68"); P.set(x, y - 1, c); P.set(x - 1, y, c); P.set(x + 1, y, c); P.set(x, y, "#fff3d6") },
    batu(P, x, y, s = 4) { shade(P, x, y, s + 1, 1); for (let j = 0; j < s; j++) { const hw = Math.round(Math.sqrt(1 - (j / s) ** 2) * s); for (let i = -hw; i <= hw; i++) P.set(x + i, y - j, i === -hw ? "#3a4684" : i + j * .7 > s * .35 ? "#d4def4" : i > -s * .3 ? "#9caada" : "#6a79b8") } },
    pagar(P, x, y, n = 4) { for (let k = 0; k < n; k++) { P.rect(x + k * 4, y - 5, 2, 6, "#e8d6ac"); P.set(x + k * 4 + 1, y - 5, "#fffbe8"); P.set(x + k * 4, y, "#a08a68") } P.rect(x, y - 4, n * 4 - 2, 1, "#fff3d6"); P.rect(x, y - 2, n * 4 - 2, 1, "#c9b184") },
    kolam(P, x, y, rx = 13, ry = 5) { for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) { const d = (i / rx) ** 2 + (j / ry) ** 2; if (d <= 1.05) P.set(x + i, y + j, d > .78 ? (j < 0 ? "#c9744a" : "#ffe0a0") : ns(i, j * 3, 4) > .62 ? "#b8ecfa" : j < -1 ? "#1f7fd6" : "#44aef0") } [[-5, 0], [4, 2]].forEach(([a, b]) => { P.rect(x + a, y + b, 3, 1, "#14957f"); P.set(x + a + 1, y + b - 1, "#ff7f9d") }) },
    pendopo(P, x, y) { shade(P, x - 2, y, 13, 2); P.rect(x - 11, y - 2, 22, 3, "#d4c2a0"); P.rect(x - 11, y - 2, 22, 1, "#fff6de"); P.rect(x - 11, y, 22, 1, "#8a7a78"); P.rect(x - 8, y - 9, 16, 7, "#7a3a34"); [-10, -4, 3, 8].forEach(i => { P.rect(x + i, y - 11, 2, 9, "#8a4f2c"); P.rect(x + i + 1, y - 11, 1, 9, "#e0a45e") });
      const A = ["#8f2c22", "#c83724", "#ff5a3c", "#ff9168"]; for (let j = 0; j < 7; j++) { const hw = 7 + j * 1.25; for (let i = Math.ceil(-hw); i <= hw; i++) P.set(x + i, y - 17 + j, A[j % 3 === 2 ? 1 : i > hw - 4 ? 3 : i < -hw + 2 ? 0 : 2]) } for (let j = 0; j < 6; j++) { const hw = 2 + j * .9; for (let i = Math.ceil(-hw); i <= hw; i++) P.set(x + i, y - 23 + j, A[i > hw - 2 ? 3 : i < -hw + 1 ? 0 : 2]) } P.rect(x, y - 26, 1, 3, "#ffd23f"); P.rect(x - 15, y - 11, 31, 1, "#6a1f1c") },
    warung(P, x, y, c = "#14b8a6") { shade(P, x - 2, y, 10, 2); P.rect(x - 8, y - 11, 16, 11, "#8a4f2c"); P.rect(x - 7, y - 10, 14, 5, "#3a2038"); [[-5, "#ff5a3c"], [-2, "#ffd23f"], [1, "#fff3d6"], [4, "#ff8c5f"]].forEach(([i, q]) => P.rect(x + i, y - 7, 2, 2, q)); P.rect(x - 9, y - 5, 18, 5, "#c4824a"); P.rect(x - 9, y - 5, 18, 1, "#edbd78"); P.rect(x - 9, y - 1, 18, 1, "#6d3f24"); for (let i = 0; i < 20; i++) { const q = (i >> 2) % 2 ? "#fffbe8" : c; P.rect(x - 10 + i, y - 16, 1, 5, q); if (i % 4 === 1 || i % 4 === 2) P.set(x - 10 + i, y - 11, q) } P.rect(x - 10, y - 16, 20, 1, "#ffffff") },
    kincir(P, x, y) { shade(P, x - 2, y, 9, 2); for (let j = 0; j < 24; j++) { const hw = 3.4 + (1 - j / 24) * 3.6; for (let i = Math.ceil(-hw); i <= hw; i++) P.set(x + i, y - j, i > hw * .35 ? "#ffffff" : i < -hw * .45 ? "#a9bbe6" : "#e6edfb") } P.rect(x - 2, y - 7, 4, 7, "#7a4030"); P.rect(x + 1, y - 7, 1, 7, "#c4824a"); P.glow(x - 1, y - 14, "#ffd23f"); P.glow(x, y - 14, "#ffd23f"); P.glow(x - 1, y - 13, "#ffd23f"); P.glow(x, y - 13, "#ffd23f"); for (let j = 0; j < 6; j++) for (let i = -5 + j; i <= 5 - j; i++) P.set(x + i, y - 24 - j, i > 1 ? "#ff9168" : i < -2 ? "#8f2c22" : "#e84a30"); P.mill.push([x, y - 23]) },
    teropong(P, x, y) { shade(P, x - 2, y, 12, 2); P.rect(x - 10, y - 9, 20, 9, "#d9e3f7"); P.rect(x - 10, y - 9, 4, 9, "#93a6d8"); P.rect(x + 6, y - 9, 4, 9, "#ffffff"); P.rect(x - 11, y - 10, 22, 2, "#f0b429"); P.rect(x + 5, y - 10, 6, 1, "#fff0a0"); P.rect(x - 2, y - 6, 4, 6, "#7a4030"); for (let j = 0; j < 10; j++) { const hw = Math.sqrt(1 - (j / 10) ** 2) * 9.5; for (let i = Math.ceil(-hw); i <= hw; i++) { const l = i * .09 + j * .07; P.set(x + i, y - 11 - j, l > .75 ? "#9fd0ff" : l > .1 ? "#4a86fa" : l > -.45 ? "#2b5cf0" : "#1733ad") } } for (let k = 0; k < 13; k++) { const X = x + k * .85, Y = y - 15 - k * .75; for (let q = -1; q <= 2; q++) P.set(X + q * .6, Y + q * .8, q < 0 ? "#fff0a0" : q > 1 ? "#a8741a" : "#ffd23f") } P.rect(x + 10, y - 26, 3, 4, "#cfe8ff") },
    papan(P, x, y, c = "#ffd23f") { P.rect(x, y - 9, 2, 10, "#8a4f2c"); P.rect(x - 4, y - 11, 10, 5, "#6d3f24"); P.rect(x - 3, y - 10, 9, 3, c); P.set(x + 6, y - 9, c); P.rect(x - 1, y - 9, 5, 1, "#8a4f2c") },
    bangku(P, x, y) { shade(P, x, y, 6, 1); P.rect(x - 5, y - 6, 11, 2, "#c4824a"); P.rect(x - 5, y - 6, 11, 1, "#edbd78"); P.rect(x - 5, y - 3, 11, 2, "#a8623a"); P.rect(x - 4, y - 1, 1, 2, "#45243f"); P.rect(x + 4, y - 1, 1, 2, "#45243f") },
    blok(P, x, y, w, h, c) { P.rect(x - 4, y - h + 3, 4, h - 3, c[0]); P.set(x - 1, y - h + 2, c[0]); P.set(x - 2, y - h + 2, c[0]); P.rect(x, y - h, w, h, c[1]); P.rect(x + w - 2, y - h, 2, h, c[2]); P.rect(x, y - h, w, 1, c[2]); for (let j = 3; j < h - 5; j += 4) for (let i = 2; i < w - 3; i += 4) { const l = hs(x + i, y + j) > .45; (l ? P.glow : P.set).call(P, x + i, y - h + j, l ? "#ffe680" : "#8fc0ff"); (l ? P.glow : P.set).call(P, x + i + 1, y - h + j, l ? "#ffd23f" : "#b4d6ff"); P.set(x + i, y - h + j + 1, l ? "#f0b429" : "#5a8cf4"); P.set(x + i + 1, y - h + j + 1, l ? "#f0b429" : "#5a8cf4") } },
    /* tujuan akhir: gedung kantor bertanda sertifikat */
    kantor(P, x, y, buka) { shade(P, x - 6, y + 1, 24, 3); O.blok(P, x - 25, y - 1, 14, 34, ["#0d1f7c", "#1c3cc0", "#3a68e6"]); O.blok(P, x + 13, y, 13, 26, ["#7a3a24", "#e85f2e", "#ffa060"]);
      const w = 25, h = 74, l = x - 12; for (let k = 0; k < 7; k++) P.rect(l - 7 + k, y - h + 7 - k, 1, h - 7 + k * .5, k < 1 ? "#070f45" : "#10258a"); for (let j = 0; j < h - 14; j += 5) for (let k = 1; k < 6; k += 2) P.set(l - 7 + k, y - h + 12 - k + j, hs(j, k) > .5 ? "#f0b429" : "#3a68e6");
      P.rect(l, y - h, w, h, "#2350e2"); P.rect(l, y - h, 1, h, "#5a8cf4"); P.rect(l + w - 3, y - h, 3, h, "#a9ccff"); P.rect(l + w - 1, y - h, 1, h, "#e2ecf4");
      for (let j = 0; j < 12; j++) for (let i = 0; i < 4; i++) { const X = l + 2 + i * 5, Y = y - h + 17 + j * 4; if (Y > y - 12) continue; const a = hs(i * 5 + 1, j) > .42; for (let p = 0; p < 4; p++) { const c = a ? (p > 1 ? "#ffe680" : "#ffd23f") : (p + j > 9 - i ? "#b4d6ff" : "#7ab2ff"); a ? P.glow(X + p, Y, c) : P.set(X + p, Y, c); P.set(X + p, Y + 1, a ? "#ffb347" : "#4a86fa") } P.rect(X, Y + 2, 4, 1, "#1733ad") }
      P.rect(l - 1, y - h - 2, w + 2, 3, "#fff3d6"); P.rect(l + w - 5, y - h - 2, 6, 1, "#ffffff"); P.rect(l - 1, y - h, w + 2, 1, "#c9b184");
      /* medali di puncak */
      const mx = x, my = y - h + 8; for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) { const d = i * i + j * j; if (d <= 40) P.glow(mx + i, my + j, d > 29 ? "#0a1a6b" : d > 19 ? (i - j > 1 ? "#fff0a0" : "#ffb81f") : "#ffd23f") } P.spr(mx - 3, my - 2, [".....W.", "....WW.", "W..WW..", "WWWW...", ".WW...."], { W: buka ? "#0a1a6b" : "#0a1a6b" });
      P.rect(l + 3, y - 10, 19, 10, "#0a1a6b"); for (let i = 0; i < 17; i++) for (let j = 0; j < 8; j++) (i % 6 !== 5) && P.glow(l + 4 + i, y - 9 + j, j < 3 ? "#fff3a8" : "#ffd23f"); P.rect(l, y - 12, w, 3, "#ff5a3c"); P.rect(l, y - 12, w, 1, "#ff9168"); P.rect(l + 2, y, 21, 2, "#fff3d6"); P.rect(l, y + 2, w, 1, "#c9b184");
      P.rect(x, y - h - 13, 1, 11, "#c9d6f4"); P.flag.push([x + 1, y - h - 13]) },
    peti(P, x, y) { P.rect(x - 4, y - 6, 8, 7, "#8a4f2c"); P.rect(x - 3, y - 5, 6, 5, "#c4824a"); P.rect(x - 3, y - 3, 6, 1, "#8a4f2c"); P.rect(x + 2, y - 5, 1, 5, "#edbd78") },
    mercu(P, x, y) { shade(P, x - 1, y, 7, 2); for (let j = 0; j < 26; j++) { const hw = 2.5 + (1 - j / 26) * 2.4, s = (j / 5 | 0) % 2; for (let i = Math.ceil(-hw); i <= hw; i++) P.set(x + i, y - j, s ? (i > hw * .3 ? "#ff9168" : i < -hw * .4 ? "#b22f1f" : "#ff5a3c") : (i > hw * .3 ? "#ffffff" : i < -hw * .4 ? "#a9bbe6" : "#f2f0e6")) } P.rect(x - 4, y - 27, 8, 1, "#2a2f6e"); P.rect(x - 2, y - 31, 5, 4, "#2a2f6e"); for (let i = -1; i < 2; i++) for (let j = 28; j < 31; j++) P.glow(x + i, y - j, "#fff3a8"); P.rect(x - 3, y - 32, 7, 1, "#c83724"); P.rect(x - 1, y - 34, 3, 2, "#c83724"); P.lamp.push([x, y - 29, 9]) }
  };

  /* ================= titik pelajaran, Labi kecil, perahu ================= */
  function disc(P, x, y, kind, big) {
    const rx = big ? 9 : 8, ry = big ? 7 : 6, t = 3, C = { d: ["#8f2c22", "#ff5a3c", "#ff9168", "#ffffff"], n: ["#a8620a", "#ffd23f", "#fff3a8", "#0a1a6b"], o: ["#a8620a", "#fff3d6", "#ffffff", "#0a1a6b"], k: ["#3a4684", "#a3b0dc", "#cbd5f2", "#3a4684"] }[kind];
    const q = (a, b, e = 0) => (a / (rx + e)) ** 2 + (b / (ry + e)) ** 2 <= 1.02;
    for (let j = -ry - 1; j <= ry + t + 1; j++) for (let i = -rx - 1; i <= rx + 1; i++) { let on = false; for (let k = 0; k <= t; k++) on = on || q(i, j - k, 1); if (on) P.set(x + i, y + j, q(i, j) ? (q(i + 1, j - 1) && q(i - .5, j + 1.5) ? C[1] : (i - j > 0 ? C[2] : C[1])) : q(i, j - t) || q(i, j - 1) || q(i, j - 2) ? C[0] : K) }
    if (kind === "d") P.spr(x - 4, y - 3, [".......W", "......WW", "W....WW.", "WW..WW..", ".WWWW...", "..WW...."], { W: C[3] });
    if (kind === "k") P.spr(x - 3, y - 4, ["..KKK..", ".K...K.", ".K...K.", "KKKKKKK", "KKKYKKK", "KKKYKKK", "KKKKKKK"], { K: C[3], Y: "#e6ebff" });
    if (kind === "n" || kind === "o") P.spr(x - 2, y - 4, ["KK....", "KKKK..", "KKKKK.", "KKKKKK", "KKKKK.", "KKKK..", "KK...."], { K: C[3] });
  }
  const LP = { K, W: "#fffcf0", B: "#cdd7fa", R: "#ff5a3c", D: "#c83724", O: "#ffb08a", T: "#14b8a6", t: "#0a7878", V: "#6d4cff", v: "#a08cff", P: "#ff8ca5" };
  const LB = ["...........KKKK..", "..KKKK....KvVVVK.", ".KTTTTK..KvVVVVK.", ".KtTTTTK.KVVVVK..", "..KttTTKtKVVVK...", "...KKKKttKKKK....", ".....KKKKKKK.....", ".....KWWWWBK.....", "......KWWBK......", "......KWWBK......", "......KWWBK......", ".....KWWWWBK.....", "....KWWWWWWBK....", "....KWKWWKWBK....", "...KWWKWWKWWBK...", "..KWWPWWWWPWWBK..", ".KKRRWWRRWWRRRKK.", "KWKRRRRRRRRRRRKWK", ".KRRORRRRRRORRRK.", ".KRRRRRORRRRRRRK.", "..KDDDDDDDDDDDK..", "...KKKKKKKKKKK..."];
  const labi = (() => { let m; return () => m || (m = [0, 1, 2, 3].map(f => { const P = new Px(17, 24), R = LB.slice(); if (f === 1) R[13] = "....KWWWWWWBK...."; P.spr(0, 0, R, LP); const k = f === 2 ? [3, 11, 1, 0] : f === 3 ? [4, 10, 0, 1] : [4, 10, 0, 0]; [0, 1].forEach(i => { P.rect(k[i], 22 - k[2 + i], 3, 1, "#c83724"); P.rect(k[i], 23 - k[2 + i], 3, 1, K) }); return P.canvas() })) })();
  const perahu = (() => { let m; return () => { if (m) return m; const P = new Px(26, 26); for (let j = 0; j < 17; j++) { for (let i = 0; i < j * .62; i++) P.set(13 + i, 2 + j, j % 6 < 2 ? "#ff5a3c" : i > j * .4 ? "#fffef4" : "#fff3d6"); for (let i = 0; i < j * .5 && j > 3; i++) P.set(10 - i, 2 + j, i > j * .3 ? "#d9b04a" : "#ffd23f") } P.rect(11, 0, 1, 21, "#8a4f2c"); P.rect(12, 0, 1, 21, "#c4824a"); P.spr(0, 20, ["AAAAAAAAAAAAAAAAAAAAAAAAAB", ".CAAAAAAAAAAAAAAAAAAAAAAB.", "..CCDDDDDDDDDDDDDDDDDDDB..", "...CCCCDDDDDDDDDDDDDDD...."], { A: "#e0a45e", B: "#ffdca0", C: "#5a3222", D: "#a8623a" }); return m = P.canvas() } })();

  /* tint malam: sisi kiri lebih biru, dilakukan bertahap dengan dither supaya tetap terasa pixel */
  function malam(P, uf, k = .46) { const N = H("#0c1c86"); for (let i = 0; i < P.d.length; i++) { const v = P.d[i]; if (!v) continue; const x = i % P.w, y = i / P.w | 0, u = cl(uf(x)); let a = k * cl(1 - u * 1.6); a = Math.round((a * 10 + by(x, y))) / 10; if (a <= 0) continue; const c = mix([v & 255, v >> 8 & 255, v >> 16 & 255], N, a); P.d[i] = (255 << 24 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0 } P.em.forEach(([x, y, c]) => P.set(x, y, c)) }
  const baru = (w, h) => { const P = new Px(w, h); P.foam = []; P.lamp = []; P.mill = []; P.flag = []; return P };
  /* lingkar cahaya lampu: titik kuning bertabur */
  const pendar = (P, uf) => P.lamp.forEach(([a, b, r = 8]) => { if (uf(a) > .62) return; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y) / r; if (d < 1) { const X = a + x | 0, Y = b + y | 0, v = P.get(X, Y); const s = (1 - d) * .55 + by(X, Y) * .25; if (v && s > .12) P.set(X, Y, u32(mix([v & 255, v >> 8 & 255, v >> 16 & 255], H("#ffd96a"), Math.min(.6, Math.round(s * 5) / 5)).map(Math.round))) } } });
  const taruh = (P, L) => L.sort((a, b) => a[2] - b[2]).forEach(([n, x, y, ...r]) => O[n](P, Math.round(x), Math.round(y), ...r));

  /* ================= pita pemandangan halaman ================= */
  /* rentang waktu tiap bab: malam -> fajar -> pagi */
  const RENT = { 0: [0, .34], 1: [.34, .7], 2: [.72, 1.05], all: [0, 1.05] };
  function pita(w, h, tema = "all") {
    const P = baru(w, h), [a, b] = RENT[tema] || RENT.all, uf = x => a + (b - a) * x / w, hz = Math.round(h * .6), sun = tema === 2 ? [w * .8 | 0, hz - 10, 9] : tema === "all" ? [w * .9 | 0, hz - 12, 9] : null, S = w > 220 ? 1 : .6;
    sky(P, hz, uf, sun); mounts(P, hz, uf, [[w * .62, h * .3, 60 * S + 12], [w * .3, h * .2, 44 * S]], tema === "all" ? 4 : tema); sea(P, hz, uf, sun);
    for (let i = 0; i < w / 9; i++) { const x = hs(i, 41) * w | 0, y = hs(i, 42) * hz * .7 | 0; if (uf(x) < .5) { P.set(x, y, i % 4 ? "#9fb6ff" : "#ffd23f"); if (i % 7 === 0) { P.set(x - 1, y, "#5a78e0"); P.set(x + 1, y, "#5a78e0"); P.set(x, y - 1, "#5a78e0"); P.set(x, y + 1, "#5a78e0") } } }
    /* daratan depan: melengkung dari kiri bawah, naik ke kanan */
    const bands = tema === "all" ? [0, 1, 2] : [tema], T0 = new Px(w, h); T0.foam = [];
    const top = x => h - 5 - Math.pow(cl((x / w - .3) / .7), .8) * h * .17 - ns(x, tema === "all" ? 2 : tema, 16) * 4;
    for (let x = 0; x < w; x++) { const T = LAND[bands[Math.min(bands.length - 1, Math.max(0, Math.floor((x + (hs(x, 3) - .5) * 8) / w * bands.length)))]], t = Math.round(top(x)); for (let y = t; y < h; y++) { const k = y - t; let v = k === 0 ? 4 : Math.max(1, Math.min(3, Math.round(2.4 + (ns(x, y * 1.7, 9) - .5) * 3 - k * .05 + by(x, y) * .5))); P.set(x, y, T.g[v]); if (hs(x, y) > .982 && k > 3) { P.set(x, y, T.g[0]); P.set(x + 1, y - 1, T.g[4]) } } if (hs(x, 8) > .5) P.set(x, t - 1, T.g[3]) }
    const g = (x, d = 3) => Math.round(top(x * w)) + d, L = [], m = w > 220;
    const put = (n, x, d, ...r) => L.push([n, x * w, g(x, d), ...r]);
    if (tema === "all") { put("kelapa", .5, 4, 18, -1); put("rumah", .6, 5, { w: 22, h: 10, r: 9 }); put("lampu", .55, 7); m && put("pohon", .665, 5, 7, "jingga"); m && put("pendopo", .72, 6); put("kincir", .82, 5); put("cemara", .77, 5, 19); put("cemara", .88, 6, 22); put("pohon", .945, 6, 8, "kuning") }
    if (tema === 0) { m && put("kelapa", .5, 5, 20, -1); put("pohon", .59, 4, 8, "hijau"); put("rumah", .7, 6, { w: 26 }); put("lampu", .62, 9); put("lampu", .8, 9); put("pohon", .85, 5, 10, "tua"); put("cemara", .93, 6, 24); m && put("pagar", .755, 9, 3); put("semak", .97, 9, 5) }
    if (tema === 1) { put("pohon", .53, 4, 8, "merah"); put("pendopo", .66, 6); put("pohon", .77, 4, 10, "jingga"); put("lampu", .59, 8); put("bangku", .84, 9); put("pohon", .92, 6, 11, "merah"); put("lampu", .87, 8); m && put("semak", .72, 9, 4, "jingga") }
    if (tema === 2) { put("cemara", .52, 4, 18, "biru"); put("teropong", .64, 7); put("cemara", .74, 5, 24); put("kincir", .87, 6); put("cemara", .8, 6, 18, "biru"); put("batu", .7, 10, 4); put("pohon", .955, 7, 9, "kuning") }
    taruh(P, L); for (let i = 0; i < w / 14; i++) { const x = (.34 + hs(i, 71) * .64), y = g(x, 6 + hs(i, 72) * 7), T = LAND[bands[Math.min(bands.length - 1, Math.floor(x * bands.length))]]; if (y < h - 2) O.bunga(P, x * w | 0, y, T.fl[i % 3]) }
    malam(P, x => uf(x) * 1.15 + .12, .36); pendar(P, uf); const c = P.canvas(), x = c.getContext("2d");
    CL().forEach((q, i) => { if (h < 60 && i !== 1) return; const px = [.58, .84, .36, .72][i] * w, u = uf(px); x.globalAlpha = .22 + cl(u) * .7; x.drawImage(q, px | 0, [.14, .1, .3, .3][i] * hz | 0) }); return c;
  }
  return { Px, baru, sky, mounts, sea, CL, LAND, island, curve, road, bridge, O, taruh, disc, labi, perahu, malam, pendar, pita, hs, ns, by, cl, u32, H, mix, K };
})();
