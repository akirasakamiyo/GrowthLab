/* Mesin tampilan 3D: kamera terkontrol, sorotan, panah hubungan, dan pembersihan memori.
   Menggambar hanya saat ada perubahan (tidak ada perulangan yang berjalan terus) dan tidak pernah bergerak sendiri.
   Dipanggil js/55-tiga-dimensi.js: GL3DM.buat(wadah, adegan, {garis, saatPilih, saatGambar, saatPutus}). */
window.GL3DM = (() => {
  const jepit = (v, a, b) => Math.min(b, Math.max(a, v)), halus = t => 1 - (1 - t) ** 3;
  function buat(wadah, rancang, o) {
    const T = THREE, K = GL3DKIT, R = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" }), kv = R.domElement;
    kv.className = "t3-kv"; kv.setAttribute("aria-hidden", "true"); wadah.prepend(kv);
    let dpr = Math.min(devicePixelRatio || 1, 2); R.setPixelRatio(dpr); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.shadowMap.autoUpdate = false;
    const S = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .5, 80); S.add(new T.HemisphereLight("#ffffff", "#b9b4e0", 2.15));
    const L = new T.DirectionalLight("#fff6ea", 1.9); L.position.set(5, 11, 7); L.castShadow = true; L.shadow.mapSize.set(1024, 1024); L.shadow.radius = 4; L.shadow.bias = -.0006; L.shadow.normalBias = .03;
    Object.assign(L.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 30 }); S.add(L);

    /* gerak: tween yang berhenti sendiri; langsung ke akhir bila gerakan dikurangi */
    const tw = new Set(); let raf = 0, mati = false, lalu = 0, lambat = 0;
    const gerak = (lama, fn, kunci) => { if (kunci) tw.forEach(t => t.kunci === kunci && tw.delete(t)); if (GLGERAK.diam() || document.hidden || !lama) { fn(1); minta(true); return } tw.add({ lama, fn, kunci, t0: 0 }); minta(true) };
    const minta = bayang => { if (bayang) R.shadowMap.needsUpdate = true; if (!raf && !mati) raf = requestAnimationFrame(bingkai) };
    function bingkai(t) {
      raf = 0; if (mati) return;
      tw.forEach(x => { if (!x.t0) x.t0 = t; const k = Math.min(1, (t - x.t0) / x.lama); x.fn(halus(k)); if (k >= 1) tw.delete(x) });
      if (tw.size) R.shadowMap.needsUpdate = true;
      /* perangkat yang tidak kuat: turunkan ketajaman setelah beberapa bingkai lambat berturut-turut. Dilakukan sebelum menggambar karena mengubah ukuran kanvas mengosongkannya. */
      if (lalu && t - lalu < 400) { lambat = t - lalu > 34 ? lambat + 1 : 0; if (lambat > 12 && dpr > 1) { dpr = Math.max(1, dpr - .5); R.setPixelRatio(dpr); lambat = 0 } }
      pasangKamera(); R.render(S, cam); o.saatGambar(proyeksi);
      lalu = tw.size || seret ? t : 0; if (tw.size) minta();
    }

    /* adegan */
    const A = rancang(K), dasar = new T.Color("#ffffff"), redup = new T.Color("#8d92b8"); S.add(A.grup);
    const id = Object.keys(A.titik);

    /* panah hubungan */
    const garis = {}; o.garis.forEach(g => {
      const a = A.titik[g.dari], b = A.titik[g.ke]; if (!a || !b) return; let kur;
      if (g.dari === g.ke) { const [x, y, z] = a.p, p = []; for (let i = 0; i <= 14; i++) { const u = -.6 + i / 14 * 5.4; p.push(new T.Vector3(x + Math.sin(u) * .95, y + .55, z + Math.cos(u) * .8)) } kur = new T.CatmullRomCurve3(p) }
      else { const u = new T.Vector3(...a.p), v = new T.Vector3(...b.p), c = u.clone().lerp(v, .5); c.y += .7 + u.distanceTo(v) * .22; kur = new T.QuadraticBezierCurve3(u, c, v) }
      const mat = new T.MeshLambertMaterial({ color: g.jenis === "kuat" ? "#ff5a3c" : g.jenis === "imbang" ? "#0f9d78" : "#2b55ff", emissive: g.jenis === "kuat" ? "#a02a14" : g.jenis === "imbang" ? "#064d3a" : "#12299a" });
      const G = new T.Group(), pipa = new T.Mesh(new T.TubeGeometry(kur, 40, .055, 8), mat), n = pipa.geometry.index.count, uj = new T.Mesh(new T.ConeGeometry(.17, .38, 12), mat);
      const e = kur.getPoint(1), arah = kur.getTangent(1); uj.position.copy(e); uj.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), arah); G.add(pipa, uj); G.visible = false; S.add(G);
      garis[g.id] = { G, on: false, set(v) { if (this.on === v) return; this.on = v; G.visible = v; if (v) { uj.visible = false; gerak(420, t => { pipa.geometry.setDrawRange(0, Math.ceil(n * t / 48) * 48); if (t === 1) uj.visible = true }, G) } else minta() } };
    });

    /* kamera: mengitari satu titik, dengan batas sudut dan jarak supaya tidak masuk ke balik dinding */
    const KM = A.kamera, posisi = { az: KM.az, el: KM.el, z: 1, x: KM.t[0], y: KM.t[1], c: KM.t[2] }; let lb = 1, tg = 1;
    function pasangKamera() {
      const r = KM.r * posisi.z * Math.max(1, 1.32 / (lb / tg)), c = Math.cos(posisi.el);
      cam.position.set(posisi.x + r * c * Math.sin(posisi.az), posisi.y + r * Math.sin(posisi.el), posisi.c + r * c * Math.cos(posisi.az)); cam.lookAt(posisi.x, posisi.y, posisi.c); cam.updateMatrixWorld();
    }
    /* tuj = posisi yang dituju; masukan yang datang selagi kamera masih bergerak ditambahkan ke tujuan, bukan menggantikannya */
    const tuj = { ...posisi }, ke = (ubah, lama = 380) => { Object.assign(tuj, ubah); const d = { ...posisi }, n = { ...tuj }; gerak(lama, t => { for (const k in n) posisi[k] = d[k] + (n[k] - d[k]) * t }, "kamera") };
    const batas = p => ({ az: jepit(p.az, KM.a0, KM.a1), el: jepit(p.el, .16, 1.15), z: jepit(p.z, .5, 1.25) });
    const putar = (a, e, langsung) => { const b = batas(langsung ? { az: posisi.az + a, el: posisi.el + e, z: posisi.z } : { az: tuj.az + a, el: tuj.el + e, z: tuj.z }); if (langsung) { tw.forEach(t => t.kunci === "kamera" && tw.delete(t)); Object.assign(posisi, b); Object.assign(tuj, posisi); minta() } else ke(b, 260) };
    const zoom = (f, langsung) => { const b = batas({ ...tuj, z: tuj.z * f }); if (langsung) { posisi.z = tuj.z = b.z; minta() } else ke({ z: b.z }, 260) };
    const reset = () => ke({ az: KM.az, el: KM.el, z: 1, x: KM.t[0], y: KM.t[1], c: KM.t[2] });

    /* titik 3D ke posisi layar */
    const v3 = new T.Vector3(), proyeksi = i => { v3.set(...A.titik[i].j).project(cam); return [(v3.x + 1) / 2 * lb, (1 - v3.y) / 2 * tg] };

    /* masukan: geser untuk memutar, cubit atau Ctrl+roda untuk zoom, ketuk untuk memilih. Gulir halaman biasa tetap jalan. */
    const jari = new Map(); let seret = false, awal = null, cubit = 0; const ac = new AbortController(), dgr = (n, f, x) => kv.addEventListener(n, f, { signal: ac.signal, ...x });
    dgr("pointerdown", e => { if (e.button) return; jari.set(e.pointerId, [e.clientX, e.clientY]); awal = { x: e.clientX, y: e.clientY, geser: false }; if (jari.size === 2) { const [a, b] = [...jari.values()]; cubit = Math.hypot(a[0] - b[0], a[1] - b[1]) } });
    dgr("pointermove", e => {
      const l = jari.get(e.pointerId); if (!l) { if (e.pointerType === "mouse") kv.style.cursor = kena(e) ? "pointer" : "grab"; return }
      if (!e.buttons) return lepasJari(e);   /* tombol sudah dilepas di luar kanvas */
      jari.set(e.pointerId, [e.clientX, e.clientY]);
      if (jari.size === 2) { const [a, b] = [...jari.values()], n = Math.hypot(a[0] - b[0], a[1] - b[1]); if (cubit) zoom(cubit / n, true); cubit = n; awal.geser = true; return }
      if (!awal.geser && Math.hypot(e.clientX - awal.x, e.clientY - awal.y) < 6) return;
      if (!awal.geser) { awal.geser = seret = true; try { kv.setPointerCapture(e.pointerId) } catch (x) {} kv.style.cursor = "grabbing" }
      putar(-(e.clientX - l[0]) * .0075, e.pointerType === "touch" ? 0 : (e.clientY - l[1]) * .005, true);
    });
    const lepasJari = e => { if (!jari.delete(e.pointerId)) return; cubit = 0; if (e.type === "pointerup" && awal && !awal.geser && !jari.size) { const k = kena(e); k && o.saatPilih(k) } if (!jari.size) { seret = false; kv.style.cursor = "grab" } };
    dgr("pointerup", lepasJari); dgr("pointercancel", lepasJari);
    dgr("wheel", e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); zoom(Math.exp(e.deltaY * .004), true) }, { passive: false });
    dgr("webglcontextlost", e => { e.preventDefault(); if (!mati) o.saatPutus() });
    const sinar = new T.Raycaster(), t2 = new T.Vector2();
    function kena(e) { const b = kv.getBoundingClientRect(); t2.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); sinar.setFromCamera(t2, cam); for (const h of sinar.intersectObject(A.grup, true)) { let n = h.object; for (; n; n = n.parent) if (n.userData.id) return n.userData.id; return null } return null }

    const ukur = () => { const r = wadah.getBoundingClientRect(); if (!r.width || !r.height) return; lb = r.width; tg = r.height; R.setSize(lb, tg, false); cam.aspect = lb / tg; cam.updateProjectionMatrix(); minta() };
    const ro = new ResizeObserver(ukur); ro.observe(wadah); ukur();

    /* keadaan dari halaman: bagian yang disorot, panah yang tampil, dan data simulasi */
    function atur(k) {
      const sr = k.sorot || [];
      id.forEach(i => { const m = A.titik[i].bahan; if (!m) return; const d = m.color.clone(), t = !sr.length || sr.includes(i) ? dasar : redup; if (!d.equals(t)) gerak(220, x => m.color.lerpColors(d, t, x), m) });
      for (const g in garis) garis[g].set((k.garis || []).includes(g));
      A.atur(k.data || {}, gerak);
      const f = k.fokus && A.titik[k.fokus]; ke(f ? { x: KM.t[0] + (f.p[0] - KM.t[0]) * .28, c: KM.t[2] + (f.p[2] - KM.t[2]) * .28 } : { x: KM.t[0], c: KM.t[2] });
      minta(true);
    }
    /* semua memori GPU dilepas saat pelajar meninggalkan materi */
    function lepas() {
      if (mati) return; mati = true; cancelAnimationFrame(raf); tw.clear(); ac.abort(); ro.disconnect();
      S.traverse(n => { n.geometry && n.geometry.dispose(); n.material && n.material.dispose() }); L.shadow.map && L.shadow.map.dispose(); R.dispose(); R.forceContextLoss(); kv.remove();
    }
    return { atur, putar, zoom, reset, lepas, info: () => ({ gambar: R.info.render.calls, segitiga: R.info.render.triangles, geometri: R.info.memory.geometries, dpr, az: posisi.az, z: posisi.z, sibuk: !!raf }) };
  }
  return { buat };
})();
