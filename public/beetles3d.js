/* Börtü Böcek - yeni böcek modelleri (kodla üretilmiş 3D). render3d.js'deki makeBeetle bunları çağırır.
   Her model "birim yarıçap" ölçüsünde, başı +x yönüne bakar. */
export const Extra = {
  /* Geyik böceği: iri, koyu kahve, geniş çatallı kıskaçlar */
  k(C) {
    const { g, shell, shade, dark, mesh, limb, sph, cone, V, eyes, antenna, six, THREE } = C;
    six(.38, [.15, .55], .45, .05);
    g.add(mesh(sph, shell, -.25, .58, 0, 1.08, .64, .82));
    g.add(mesh(new THREE.BoxGeometry(2.0, .02, .03), dark, -.2, 1.2, 0));
    g.add(mesh(sph, shade, .68, .55, 0, .52, .38, .6));
    g.add(mesh(sph, dark, 1.05, .46, 0, .34, .27, .46));
    for (const s of [-1, 1]) {
      g.add(limb(V(1.2, .48, s * .22), V(1.7, .52, s * .62), .075, dark));
      g.add(limb(V(1.7, .52, s * .62), V(2.1, .56, s * .32), .06, dark));
      const t1 = mesh(cone, dark, 1.55, .5, s * .52, .05, .3, .05); t1.rotation.x = s * 1.0; g.add(t1);
      const t2 = mesh(cone, dark, 1.95, .55, s * .48, .045, .25, .045); t2.rotation.x = -s * .8; g.add(t2);
    }
    eyes(1.2, .55, .2, .05); antenna(1.2, .5, .12, .5);
  },
  /* Akrep: yassı gövde, kıvrık kuyruk ve iğne, iki büyük kıskaç, 8 bacak */
  s(C) {
    const { g, shell, shade, dark, mesh, limb, sph, cone, V, eyes, leg } = C;
    [.6, .2, -.2, -.6].forEach((x, i) => [-1, 1].forEach(s => leg(x, .3, s, [-.5, -.15, .2, .55][i], (i % 2) * Math.PI + (s > 0 ? Math.PI : 0), [.2, .5], .4, .04)));
    g.add(mesh(sph, shell, .1, .36, 0, .8, .26, .55));
    g.add(mesh(sph, shade, .75, .36, 0, .4, .22, .42));
    [[-.75, .36, .21], [-1.0, .42, .2], [-1.2, .56, .18], [-1.3, .78, .17], [-1.27, 1.0, .16], [-1.1, 1.18, .15]].forEach(([x, y, r], i) => g.add(mesh(sph, i % 2 ? shell : shade, x, y, 0, r * 1.3, r, r)));
    const st = mesh(cone, dark, -.88, 1.28, 0, .09, .34, .09); st.rotation.z = 2.0; g.add(st);
    for (const s of [-1, 1]) {
      g.add(limb(V(.85, .34, s * .22), V(1.3, .34, s * .62), .07, shade));
      g.add(mesh(sph, shell, 1.42, .34, s * .66, .26, .14, .2));
      const f1 = mesh(cone, dark, 1.78, .34, s * .74, .07, .3, .07); f1.rotation.z = -Math.PI / 2; g.add(f1);
      const f2 = mesh(cone, dark, 1.74, .34, s * .54, .06, .26, .06); f2.rotation.z = -Math.PI / 2; g.add(f2);
    }
    eyes(1.0, .5, .1, .045);
  },
  /* Ateş karıncası: ince bel, uzun bacaklar, dirsekli anten */
  a(C) {
    const { g, shell, shade, dark, mesh, limb, sph, cone, V, eyes, six, ant, THREE } = C;
    six(.5, [.35, .7], .72, .035);
    g.add(mesh(sph, shell, -.85, .55, 0, .85, .58, .56));
    g.add(mesh(sph, dark, -.22, .55, 0, .16, .16, .16));
    g.add(mesh(sph, shade, .2, .56, 0, .5, .36, .34));
    g.add(mesh(sph, shell, .92, .55, 0, .4, .34, .36));
    for (const s of [-1, 1]) { const m = mesh(cone, dark, 1.3, .42, s * .13, .05, .22, .05); m.rotation.z = -Math.PI / 2; g.add(m); }
    eyes(1.05, .63, .22, .06);
    for (const s of [-1, 1]) { const a = new THREE.Group(); a.position.set(1.15, .66, s * .1); a.add(limb(V(0, 0, 0), V(.4, .3, s * .1), .02, dark)); const e = new THREE.Group(); e.position.set(.4, .3, s * .1); e.add(limb(V(0, 0, 0), V(.5, -.18, s * .3), .02, dark)); a.add(e); g.add(a); ant.push({ a, s }); }
  },
  /* Eşek arısı: sarı-siyah çizgili karın, şeffaf kanatlar, iğne */
  w(C) {
    const { g, shell, dark, mesh, sph, cone, eyes, six, antenna, ent, THREE } = C;
    six(.45, [.25, .5], .55, .03);
    g.add(mesh(sph, shell, -.75, .55, 0, 1.0, .55, .52));
    [-.4, -.75, -1.1].forEach(x => g.add(mesh(sph, dark, x, .55, 0, .1, .57 - Math.abs(x + .7) * .12, .55 - Math.abs(x + .7) * .12)));
    const sd = mesh(cone, dark, -1.9, .5, 0, .07, .45, .07); sd.rotation.z = Math.PI / 2; g.add(sd);
    g.add(mesh(sph, dark, -.1, .6, 0, .12, .1, .1));
    g.add(mesh(sph, dark, .3, .62, 0, .45, .38, .4));
    g.add(mesh(sph, shell, .98, .56, 0, .32, .3, .34));
    eyes(1.12, .62, .2, .09); antenna(1.2, .6, .1, .5);
    ent.flap = [];
    const wm = new THREE.MeshStandardMaterial({ color: 0xe9f4ff, transparent: true, opacity: .5, roughness: .2, side: THREE.DoubleSide });
    for (const s of [-1, 1]) { const w = mesh(sph, wm, -.35, .98, s * .55, .95, .03, .3); w.rotation.x = s * .35; g.add(w); ent.flap.push({ m: w, s }); }
  },
  /* Herkül böceği: dev, zeytin yeşili, uzun üst boynuz ve alt boynuz kıskacı */
  m(C) {
    const { g, shell, shade, dark, mesh, limb, sph, cone, V, eyes, six, antenna, THREE } = C;
    six(.4, [.15, .6], .5, .055);
    g.add(mesh(sph, shell, -.25, .62, 0, 1.12, .74, .95));
    g.add(mesh(new THREE.BoxGeometry(2.1, .02, .03), dark, -.2, 1.35, 0));
    g.add(mesh(sph, shade, .72, .6, 0, .55, .44, .62));
    g.add(mesh(sph, dark, 1.1, .46, 0, .34, .26, .4));
    g.add(limb(V(.8, .95, 0), V(1.55, 1.18, 0), .15, dark)); g.add(limb(V(1.55, 1.18, 0), V(2.35, .95, 0), .11, dark));
    for (const s of [-1, 1]) { const t = mesh(cone, dark, 2.1, .88, s * .07, .05, .3, .05); t.rotation.x = Math.PI; t.rotation.z = .2; g.add(t); }
    g.add(limb(V(1.2, .46, 0), V(2.0, .6, 0), .09, dark));
    for (let i = 0; i < 3; i++) { const t = mesh(cone, dark, 1.45 + i * .18, .56 - i * .02, 0, .05, .2, .05); t.rotation.z = Math.PI; g.add(t); }
    eyes(1.22, .52, .22, .06); antenna(1.2, .5, .14, .5);
  }
};
