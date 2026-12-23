/* Perangkat model low-poly GrowthLab. Semua bentuk dibuat dari kode, jadi tidak ada aset pihak ketiga dan tidak ada tekstur.
   Tiap benda digabung menjadi satu geometri berwarna per titik (satu kali gambar per benda). Dimuat hanya saat materi 3D dibuka. */
window.GL3DKIT = (() => {
  const T = THREE, W = { tinta: "#1b1740", putih: "#ffffff", krem: "#fff4de", kuning: "#ffc83d", oranye: "#ff6b45", toska: "#14b8a6", ungu: "#6d4cff", biru: "#2b55ff", birumuda: "#bfd0ff", kayu: "#c98d5b", kayutua: "#8a5a3c", abu: "#aeb6d6", daun: "#2fa36b", kulit: "#f2b48c", kulit2: "#c98460", kulit3: "#e0a07a" };

  /* perakit: tambahkan bentuk, lalu jadi(bahan) menggabungkannya. Titik y adalah alas benda. */
  function rakit() {
    const pos = [], nor = [], col = [], m = new T.Matrix4(), q = new T.Quaternion(), c = new T.Color();
    const tambah = (geo, warna, x, y, z, r = [0, 0, 0], s = [1, 1, 1]) => {
      const g = geo.index ? geo.toNonIndexed() : geo; c.set(W[warna] || warna);
      m.compose(new T.Vector3(x, y, z), q.setFromEuler(new T.Euler(...r)), new T.Vector3(...s)); g.applyMatrix4(m);
      const p = g.attributes.position.array, n = g.attributes.normal.array;
      for (let i = 0; i < p.length; i += 3) { pos.push(p[i], p[i + 1], p[i + 2]); nor.push(n[i], n[i + 1], n[i + 2]); col.push(c.r, c.g, c.b) }
      g.dispose(); geo.dispose(); return A;
    };
    const A = {
      kotak: (w, h, d, warna, x = 0, y = 0, z = 0, r) => tambah(new T.BoxGeometry(w, h, d), warna, x, y + h / 2, z, r),
      tabung: (a, b, h, warna, x = 0, y = 0, z = 0, r, sisi = 14) => tambah(new T.CylinderGeometry(a, b, h, sisi), warna, x, y + h / 2, z, r),
      bola: (a, warna, x = 0, y = 0, z = 0, s, r) => tambah(new T.SphereGeometry(a, 14, 10), warna, x, y, z, r, s),
      kubah: (a, warna, x, y, z, s, r, sudut = 1.75) => tambah(new T.SphereGeometry(a, 14, 8, 0, Math.PI * 2, 0, sudut), warna, x, y, z, r, s),
      jadi(bahan) {
        const g = new T.BufferGeometry();
        g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3)); g.setAttribute("color", new T.Float32BufferAttribute(col, 3));
        const o = new T.Mesh(g, bahan); o.castShadow = o.receiveShadow = true; return o;
      }
    };
    return A;
  }
  const bahan = () => new T.MeshLambertMaterial({ vertexColors: true });
  const letak = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; return o };

  /* sikap tubuh: b = bungkuk badan, h = kepala [x,y,z], k/n = lengan kiri/kanan [bahu x,z, siku x,z] */
  const SIKAP = {
    biasa: { b: 0, h: [0, 0, 0], k: [0, -.12, -.15, 0], n: [0, .12, -.15, 0] },
    kerja: { b: .08, h: [.18, 0, 0], k: [-.7, -.05, -.8, .15], n: [-.7, .05, -.8, -.15] },
    kewalahan: { b: .05, h: [-.05, 0, .16], k: [-2.1, -.35, -.9, .5], n: [-2.1, .35, -.9, -.5] },
    lambai: { b: 0, h: [0, 0, .08], k: [0, -.12, -.15, 0], n: [-2.5, .3, -.35, 0] },
    tunjuk: { b: 0, h: [0, .25, 0], k: [-.3, -.1, -1.1, .5], n: [-1.45, .75, -.05, 0] },
    silang: { b: -.12, h: [0, -.35, 0], k: [-.62, 0, -.35, 1.5], n: [-.5, 0, -.35, -1.5] },
    tunduk: { b: .16, h: [.55, 0, 0], k: [-.55, 0, -.95, .35], n: [-.75, 0, -.75, -.3] },
    condong: { b: .26, h: [-.12, .3, 0], k: [-1, -.1, -.45, .1], n: [-1.75, .2, -.75, 0] },
    dengar: { b: .12, h: [.04, 0, .1], k: [-.6, 0, -.8, .4], n: [-.6, 0, -.8, -.4] },
    terbuka: { b: .06, h: [0, 0, 0], k: [-.55, -.3, -1, -.15], n: [-.55, .3, -1, .15] },
    paling: { b: -.08, h: [.1, .95, 0], k: [-.62, 0, -.35, 1.5], n: [-.5, 0, -.35, -1.5] },
    tuduh: { b: .2, h: [0, 0, 0], k: [-.4, -.2, -.9, 0], n: [-1.55, 0, 0, 0] }
  };
  /* orang: duduk = true menekuk kaki. Menghadap +z. */
  function orang(bhn, o = {}) {
    const G = new T.Group(), kulit = o.kulit || "kulit", baju = o.baju || "biru", celana = o.celana || "tinta", y = o.duduk ? .52 : .62;
    const kaki = rakit();
    if (o.duduk) [-.14, .14].forEach(x => kaki.tabung(.115, .11, .46, celana, x, .29, .22, [Math.PI / 2, 0, 0]).tabung(.1, .09, .46, celana, x, .06, .44).kotak(.17, .1, .28, "tinta", x, 0, .5));
    else [-.13, .13].forEach(x => kaki.tabung(.12, .1, .56, celana, x, .08, 0).kotak(.18, .1, .3, "tinta", x, 0, .05));
    G.add(kaki.jadi(bhn));
    const badan = new T.Group(); badan.position.y = y; G.add(badan);
    const t = rakit().tabung(.2, .27, .56, baju, 0, 0, 0).bola(.2, baju, 0, .55, 0, [1, .45, 1]).tabung(.08, .09, .12, kulit, 0, .58, 0);
    if (o.celemek) t.kotak(.36, .44, .06, o.celemek, 0, -.04, .22).kotak(.2, .16, .05, o.celemek, 0, .38, .185);
    if (o.kartu) t.kotak(.12, .16, .02, "putih", 0, .16, .262).kotak(.03, .24, .02, "kuning", 0, .32, .225);
    badan.add(t.jadi(bhn));
    const kepala = new T.Group(); kepala.position.y = .68; badan.add(kepala);
    const k = rakit().bola(.29, kulit, 0, .24, 0, [1, 1.04, .96]).bola(.036, "tinta", -.1, .25, .262, [1, 1.35, .6]).bola(.036, "tinta", .1, .25, .262, [1, 1.35, .6]).kotak(.09, .018, .02, "#a14b3b", 0, .118, .262).bola(.045, kulit, -.29, .23, 0).bola(.045, kulit, .29, .23, 0);
    const r = o.rambut || "tinta";
    if (o.gaya === "hijab") k.kubah(.335, r, 0, .24, -.035, [1, 1.04, 1], [-.42, 0, 0], 1.9).tabung(.2, .34, .3, r, 0, -.17, -.03);
    else { k.kubah(.318, r, 0, .255, -.025, [1, 1.02, 1], [-.5, 0, 0], 1.6); if (o.gaya === "panjang") k.bola(.27, r, 0, .06, -.14, [1.05, 1.25, .62]); if (o.gaya === "cepol") k.bola(.13, r, 0, .56, -.16); if (o.gaya === "topi") k.tabung(.3, .32, .16, o.topi || "kuning", 0, .4, -.01).kotak(.4, .035, .22, o.topi || "kuning", 0, .4, .3) }
    kepala.add(k.jadi(bhn));
    const lengan = [-1, 1].map(s => {
      const bahu = new T.Group(); bahu.position.set(s * .25, .5, 0); badan.add(bahu); bahu.add(rakit().tabung(.075, .07, .27, baju, 0, -.27, 0).bola(.078, baju, 0, 0, 0).jadi(bhn));
      const siku = new T.Group(); siku.position.y = -.27; bahu.add(siku); siku.add(rakit().tabung(.066, .055, .22, o.lengan ? baju : kulit, 0, -.22, 0).bola(.068, o.lengan ? baju : kulit, 0, 0, 0).bola(.072, kulit, 0, -.26, 0).jadi(bhn));
      return { bahu, siku };
    });
    G.tangan = lengan[1].siku;
    /* sikap(nama, gerak): gerak = fungsi tween dari mesin */
    G.sikap = (n, gerak) => {
      if (G.kini === n) return; G.kini = n; const S = SIKAP[n], ke = [[badan.rotation, "x", S.b], [kepala.rotation, "x", S.h[0]], [kepala.rotation, "y", S.h[1]], [kepala.rotation, "z", S.h[2]]];
      [S.k, S.n].forEach((a, i) => ke.push([lengan[i].bahu.rotation, "x", a[0]], [lengan[i].bahu.rotation, "z", a[1]], [lengan[i].siku.rotation, "x", a[2]], [lengan[i].siku.rotation, "z", a[3]]));
      const dari = ke.map(([o, p]) => o[p]); gerak(420, t => ke.forEach(([o, p, v], i) => o[p] = dari[i] + (v - dari[i]) * t));
    };
    G.sikap(o.sikap || "biasa", (_, f) => f(1)); return G;
  }

  /* benda yang dipakai di beberapa ruang */
  const tanaman = (R, x, z, s = 1, y = 0) => { R.tabung(.2 * s, .15 * s, .32 * s, "oranye", x, y, z); [[0, .62, 0, .24], [-.15, .5, .08, .17], [.16, .52, -.05, .18], [.02, .47, .15, .15]].forEach(([a, b, c, r]) => R.bola(r * s, "daun", x + a * s, y + b * s, z + c * s, [1, 1.25, 1])) };
  const kursi = (R, x, z, ry, warna = "ungu") => { const c = Math.cos(ry), s = Math.sin(ry), p = (a, b) => [x + a * c + b * s, z - a * s + b * c]; const [ax, az] = p(0, 0); R.kotak(.6, .09, .56, warna, ax, .42, az, [0, ry, 0]); const [bx, bz] = p(0, -.29); R.kotak(.6, .62, .09, warna, bx, .5, bz, [0, ry, 0]); [[-.23, -.21], [.23, -.21], [-.23, .21], [.23, .21]].forEach(([a, b]) => { const [u, v] = p(a, b); R.tabung(.03, .03, .42, "tinta", u, 0, v) }) };
  const laptop = (R, x, y, z, ry = 0) => { const c = Math.cos(ry), s = Math.sin(ry); R.kotak(.52, .03, .36, "abu", x, y, z, [0, ry, 0]).kotak(.52, .36, .03, "tinta", x - .18 * s, y + .02, z - .18 * c, [0, ry, 0]).kotak(.45, .28, .012, "birumuda", x - .162 * s, y + .06, z - .162 * c, [0, ry, 0]) };
  /* lantai dan dua dinding rendah, sisi depan terbuka */
  const ruang = (R, w, d, o = {}) => {
    R.kotak(w + .5, .28, d + .5, o.tepi || "tinta", 0, -.38, 0).kotak(w + .3, .1, d + .3, o.lantai || "krem", 0, -.1, 0);
    for (let i = 1; i < w; i++) R.kotak(.02, .006, d + .3, o.nat || "#ecdcbb", -w / 2 + i, 0, 0);
    const h = o.h || 2.7; R.kotak(w + .3, h, .15, o.dinding || "birumuda", 0, 0, -d / 2 - .08).kotak(.15, h, d + .3, o.dinding2 || "#d3deff", -w / 2 - .08, 0, 0).kotak(w + .34, .09, .22, "putih", 0, h, -d / 2 - .08).kotak(.22, .09, d + .34, "putih", -w / 2 - .08, h, 0);
  };
  return { T, W, rakit, bahan, letak, orang, tanaman, kursi, laptop, ruang };
})();
