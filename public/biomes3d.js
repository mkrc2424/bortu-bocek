/* Börtü Böcek - 3D alanlar (biyomlar) ve olay efektleri. render3d.js tarafından kullanılır. */
import * as THREE from 'three';

const S = .01, R = Math.random;
export const DEPTH = { k: 1.7, c: 1.9, e: 1.2, z: 1.4, b: 1.0, m: 1.6, t: .35, v: 1.8, y: .8, u: .15 };

/* ---------- Dokular ---------- */
function cv(n = 512) { const c = document.createElement('canvas'); c.width = c.height = n; return c; }
function toTex(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
function noise(x, n, a, cols, rmin, rmax) { for (let i = 0; i < n; i++) { x.fillStyle = cols[R() * cols.length | 0].replace('A', (R() * a).toFixed(2)); x.beginPath(); x.arc(R() * 512, R() * 512, rmin + R() * (rmax - rmin), 0, 7); x.fill(); } }
function crack(x, n, col, w, len) { x.strokeStyle = col; x.lineWidth = w; for (let i = 0; i < n; i++) { let px = R() * 512, py = R() * 512; x.beginPath(); x.moveTo(px, py); for (let j = 0; j < len; j++) { px += (R() - .5) * 80; py += (R() - .5) * 80; x.lineTo(px, py); } x.stroke(); } }

const texCache = {};
function terrainTex(key) {
  if (texCache[key]) return texCache[key];
  const c = cv(), x = c.getContext('2d'); let emi = null;
  if (key === 'k') {
    x.fillStyle = '#b9854d'; x.fillRect(0, 0, 512, 512);
    for (let r = 252; r > 0; r -= 2 + R() * 4) { x.strokeStyle = `hsl(${26 + R() * 8},${40 + R() * 20}%,${26 + R() * 24}%)`; x.lineWidth = 1 + R() * 2.6; x.beginPath(); x.arc(256 + (R() - .5) * 8, 256 + (R() - .5) * 8, r, 0, 7); x.stroke(); }
    crack(x, 14, 'rgba(45,22,8,.4)', 1.3, 2);
  } else if (key === 'c') {
    x.fillStyle = '#4a3a1e'; x.fillRect(0, 0, 512, 512); noise(x, 900, .5, ['hsla(32,40%,18%,A)', 'hsla(36,35%,28%,A)', 'hsla(28,30%,12%,A)'], 3, 22); noise(x, 80, .12, ['rgba(255,240,200,A)'], 2, 7);
  } else if (key === 'b') {
    const g = x.createRadialGradient(256, 256, 20, 256, 256, 256); g.addColorStop(0, '#9fd0ee'); g.addColorStop(1, '#e8f6ff'); x.fillStyle = g; x.fillRect(0, 0, 512, 512);
    crack(x, 40, 'rgba(255,255,255,.8)', 1.5, 5); noise(x, 400, .25, ['rgba(255,255,255,A)'], 1, 4);
  } else if (key === 'e') {
    const g = x.createLinearGradient(0, 0, 512, 512); g.addColorStop(0, '#e6c27a'); g.addColorStop(1, '#c99a52'); x.fillStyle = g; x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 46; i++) { x.strokeStyle = `rgba(${R() < .5 ? '140,95,40' : '255,235,180'},${.12 + R() * .2})`; x.lineWidth = 1 + R() * 3; x.beginPath(); const y0 = R() * 512; x.moveTo(0, y0); for (let px = 0; px <= 512; px += 32) x.lineTo(px, y0 + Math.sin(px / 60 + i) * 9); x.stroke(); }
    noise(x, 700, .3, ['rgba(110,70,25,A)', 'rgba(255,240,200,A)'], 1, 2.5);
  } else if (key === 'z') {
    x.fillStyle = '#35432a'; x.fillRect(0, 0, 512, 512); noise(x, 600, .5, ['hsla(95,40%,24%,A)', 'hsla(70,30%,16%,A)', 'hsla(120,35%,30%,A)'], 4, 26);
    for (let i = 0; i < 14; i++) { x.fillStyle = 'rgba(20,45,50,.7)'; x.beginPath(); x.ellipse(R() * 512, R() * 512, 14 + R() * 30, 8 + R() * 16, R() * 3, 0, 7); x.fill(); }
  } else if (key === 'm') {
    x.fillStyle = '#241f3a'; x.fillRect(0, 0, 512, 512); noise(x, 800, .5, ['rgba(60,50,100,A)', 'rgba(20,16,36,A)', 'rgba(90,80,140,A)'], 3, 24); crack(x, 20, 'rgba(10,8,20,.7)', 1.5, 4);
    for (let i = 0; i < 110; i++) { x.fillStyle = R() < .5 ? 'rgba(120,230,255,.9)' : 'rgba(190,140,255,.9)'; x.beginPath(); x.arc(R() * 512, R() * 512, .8 + R() * 2.4, 0, 7); x.fill(); }
  } else if (key === 't') {
    x.fillStyle = '#6e6e78'; x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const l = 40 + R() * 14; x.fillStyle = `hsl(240,6%,${l}%)`; x.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); }
    noise(x, 400, .25, ['rgba(0,0,0,A)', 'rgba(255,255,255,A)'], 1, 4); x.strokeStyle = 'rgba(200,170,90,.7)'; x.lineWidth = 6; x.beginPath(); x.arc(256, 256, 150, 0, 7); x.stroke(); x.beginPath(); x.arc(256, 256, 70, 0, 7); x.stroke();
  } else if (key === 'v') {
    x.fillStyle = '#1b1210'; x.fillRect(0, 0, 512, 512); noise(x, 800, .6, ['rgba(50,36,30,A)', 'rgba(10,6,6,A)'], 3, 22);
    const e = cv(), ex = e.getContext('2d'); ex.fillStyle = '#000'; ex.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 26; i++) { let px = R() * 512, py = R() * 512; const pts = [[px, py]]; for (let j = 0; j < 5; j++) { px += (R() - .5) * 80; py += (R() - .5) * 80; pts.push([px, py]); }
      for (const [cx, w, col] of [[x, 3, 'rgba(255,120,30,.95)'], [ex, 3, 'rgba(255,140,40,1)']]) { cx.strokeStyle = col; cx.lineWidth = w; cx.beginPath(); pts.forEach((p, k) => k ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1])); cx.stroke(); } }
    emi = toTex(e);
  } else if (key === 'y') {
    const g = x.createRadialGradient(256, 256, 30, 256, 256, 256); g.addColorStop(0, '#7fb04a'); g.addColorStop(1, '#4f7a34'); x.fillStyle = g; x.fillRect(0, 0, 512, 512);
    noise(x, 900, .35, ['rgba(40,90,30,A)', 'rgba(160,210,90,A)'], 2, 9); noise(x, 60, .9, ['rgba(255,255,255,A)', 'rgba(255,220,90,A)', 'rgba(255,120,150,A)'], 2, 4); noise(x, 40, .45, ['rgba(120,90,50,A)'], 8, 26);
  } else {
    x.fillStyle = '#6a6c80'; x.fillRect(0, 0, 512, 512); noise(x, 700, .4, ['rgba(40,42,60,A)', 'rgba(150,152,176,A)'], 2, 14);
    for (let i = 0; i < 18; i++) { const px = R() * 512, py = R() * 512, r = 14 + R() * 38; x.fillStyle = 'rgba(30,32,48,.55)'; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); x.strokeStyle = 'rgba(190,195,220,.5)'; x.lineWidth = 3; x.beginPath(); x.arc(px - 2, py - 2, r, .5, 2.6); x.stroke(); }
  }
  return (texCache[key] = { map: toTex(c), emi });
}
export function terrainMat(key) {
  const t = terrainTex(key), o = { map: t.map, roughness: .85, metalness: 0, envMapIntensity: .4 };
  if (key === 'b') Object.assign(o, { roughness: .12, metalness: .05, envMapIntensity: 1.2 });
  if (key === 'c' || key === 'z') o.roughness = 1;
  if (key === 'k') o.color = 0xd9b48a;
  if (key === 'v') Object.assign(o, { emissiveMap: t.emi, emissive: 0xffffff, emissiveIntensity: 1.4, roughness: .7 });
  if (key === 'm') Object.assign(o, { roughness: .6, envMapIntensity: .7 });
  return new THREE.MeshStandardMaterial(o);
}
const RIMC = { k: [0x6b4528, .9], c: [0x4a3a1c, 1], e: [0xa97c44, .95], z: [0x34421e, 1], b: [0xa8d4ee, .15], m: [0x3b3566, .6], t: [0x6a6a74, .8], v: [0x1c1014, .25] };
export function rimMat(key) { const [c, r] = RIMC[key] || RIMC.k; return new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: key === 'v' ? .4 : 0 }); }

/* ---------- Ortam (arka plan, ışık, süsler) ---------- */
function skyTex() { const c = cv(), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#3f82d8'); g.addColorStop(.6, '#8fc4f2'); g.addColorStop(1, '#e8f4ff'); x.fillStyle = g; x.fillRect(0, 0, 512, 512); return toTex(c); }
function bandTex() { const c = cv(), x = c.getContext('2d'); for (let i = 0; i < 32; i++) { x.fillStyle = `hsl(${20 + R() * 30},${30 + R() * 30}%,${35 + R() * 30}%)`; x.fillRect(0, i * 16, 512, 16); } return toTex(c); }
const CFG = {
  k: { bg: 0x14200f, fog: [0x14200f, 30, 70], gy: -.4, gc: 0x1c2b13, hemi: [0xdfeaff, 0x3a2a18, .55], dl: [0xfff1d6, 2.2], exp: .85 },
  c: { bg: 0x1a1608, fog: [0x1a1608, 26, 60], gy: -.4, gc: 0x2a2210, hemi: [0xcfd6c0, 0x2a2010, .5], dl: [0xf0e0c0, 1.9], exp: .85 },
  e: { bg: 0xe2c590, fog: [0xe2c590, 35, 95], gy: -.4, gc: 0xcfa45c, hemi: [0xfff0d0, 0x8a6a3a, .8], dl: [0xfff2c8, 3], exp: .95 },
  z: { bg: 0x16241a, fog: [0x16241a, 18, 50], gy: -.3, gc: 0x1d4a3a, hemi: [0xb8d8c0, 0x1a2a18, .5], dl: [0xdfffe0, 1.6], exp: .85 },
  b: { bg: 0xa9cbe3, fog: [0xa9cbe3, 30, 85], gy: -.4, gc: 0xeaf3fa, hemi: [0xe8f4ff, 0x7a9ab8, .8], dl: [0xf4fbff, 2.6], exp: .9 },
  m: { bg: 0x07050f, fog: [0x07050f, 16, 44], gy: -.4, gc: 0x0d0a18, hemi: [0x6a60c8, 0x120c24, .6], dl: [0x9a90ff, 1.1], exp: .95 },
  t: { bg: 0x1b1b24, fog: [0x1b1b24, 30, 70], gy: -.4, gc: 0x34343e, hemi: [0xd0d0e0, 0x303040, .5], dl: [0xffe9c8, 2.2], exp: .85 },
  v: { bg: 0x1c0804, fog: [0x1c0804, 20, 58], gy: -.6, gc: 0x401000, hemi: [0xff8a50, 0x240a04, .55], dl: [0xff9a60, 1.7], exp: .95 },
  y: { bg: 'sky', fog: [0xbfdcff, 45, 120], gy: -4.2, gc: 0xf4f9ff, hemi: [0xdfeaff, 0x8ab0d0, .9], dl: [0xfff6e0, 3], exp: .95 },
  u: { bg: 0x02020a, fog: [0x02020a, 70, 140], gy: -80, gc: 0x000000, hemi: [0x7080ff, 0x0a0a20, .45], dl: [0xdde4ff, 2.4], exp: .9 }
};

export function createEnv(scene, renderer, L) {
  const g = new THREE.Group(); scene.add(g); let key = '', anims = [], skyT = null, bandT = null;
  const add = (o, a) => { g.add(o); if (a) anims.push(a); return o; };
  const ring = (n, r0, r1, fn) => { for (let i = 0; i < n; i++) { const an = R() * 6.283, r = r0 + R() * (r1 - r0); fn(Math.cos(an) * r, Math.sin(an) * r, i, an); } };
  const cone = (rad, h, mat, x, y, z, seg = 8) => { const m = new THREE.Mesh(new THREE.ConeGeometry(rad, h, seg), mat); m.position.set(x, y, z); m.castShadow = true; return m; };
  const cyl = (rt, rb, h, mat, x, y, z, seg = 10) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat); m.position.set(x, y, z); m.castShadow = true; return m; };
  const points = (n, rad, col, size, spread) => {
    const p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      if (spread) { const a = R() * 6.283, r = rad * R(); p.set([Math.cos(a) * r, R() * 14 - 1, Math.sin(a) * r], i * 3); }
      else { const q = new THREE.Vector3(R() - .5, R() - .5, R() - .5).normalize().multiplyScalar(rad); p.set([q.x, q.y, q.z], i * 3); }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
    return new THREE.Points(geo, new THREE.PointsMaterial({ color: col, size, transparent: true, depthWrite: false, fog: false }));
  };
  const dk = (c, r = .9) => new THREE.MeshStandardMaterial({ color: c, roughness: r });

  function set(k) {
    if (k === key || !CFG[k]) return; key = k; const C = CFG[k];
    while (g.children.length) { const o = g.children.pop(); o.traverse(m => { if (m.geometry) m.geometry.dispose(); }); } anims = [];
    if (C.bg === 'sky') { skyT = skyT || skyTex(); scene.background = skyT; } else scene.background = new THREE.Color(C.bg);
    scene.fog = new THREE.Fog(C.fog[0], C.fog[1], C.fog[2]);
    L.hemi.color.setHex(C.hemi[0]); L.hemi.groundColor.setHex(C.hemi[1]); L.hemi.intensity = C.hemi[2]; L.dl.color.setHex(C.dl[0]); L.dl.intensity = C.dl[1]; renderer.toneMappingExposure = C.exp;
    const gm = L.ground.material; gm.color.setHex(C.gc); gm.map = null; gm.emissive.setHex(0); gm.roughness = 1; gm.metalness = 0; L.ground.position.y = C.gy; L.ground.visible = k !== 'u';
    if (k === 'z') { gm.roughness = .08; gm.metalness = .5; }
    if (k === 'v') {
      const lv = terrainTex('v'); gm.emissive.setHex(0xff3a08); gm.emissiveMap = lv.emi; gm.map = lv.map; gm.map.wrapS = gm.map.wrapT = THREE.RepeatWrapping; gm.map.repeat.set(5, 5);
      gm.emissiveMap.wrapS = gm.emissiveMap.wrapT = THREE.RepeatWrapping; gm.emissiveMap.repeat.set(5, 5); gm.color.setHex(0xffffff);
      anims.push(t => { gm.map.offset.set(t * .01, t * .006); gm.emissiveMap.offset.copy(gm.map.offset); gm.emissiveIntensity = 1.2 + Math.sin(t * 2) * .25; });
    } else { gm.emissiveMap = null; gm.emissiveIntensity = 0; }
    gm.needsUpdate = true;
    if (k === 'k') ring(30, 20, 40, (x, z) => { const h = 4 + R() * 5; add(cyl(.4, .6, h, dk(0x3a2412), x, h / 2, z)); add(cone(2 + R() * 1.5, 5, dk(0x244a1c), x, h + 1.5, z, 9)); });
    if (k === 'c') { ring(16, 18, 38, (x, z) => { const h = 3 + R() * 5; add(cyl(.2, .5, h, dk(0x2a2014), x, h / 2, z)); }); ring(14, 14, 34, (x, z) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), dk(0x3a2c14, 1)); m.position.set(x, -.2, z); m.scale.set(2 + R() * 3, .6, 2 + R() * 3); add(m); }); }
    if (k === 'e') {
      ring(14, 22, 48, (x, z) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 8), dk(0xd8b06a, 1)); m.position.set(x, -1, z); m.scale.set(6 + R() * 8, 2 + R() * 2.5, 5 + R() * 6); m.rotation.y = R() * 3; add(m); });
      ring(7, 15, 30, (x, z) => { const h = 2.5 + R() * 2; add(cyl(.35, .4, h, dk(0x3f7a3a, .8), x, h / 2, z)); add(cyl(.2, .2, 1.1, dk(0x3f7a3a, .8), x + .6, h * .6, z)); });
    }
    if (k === 'z') {
      ring(20, 13, 30, (x, z) => add(cyl(.9 + R() * .8, .9, .05, dk(0x3f7a2a, .8), x, -.2, z, 14)));
      ring(34, 12, 28, (x, z) => { const h = 1.5 + R() * 2.5; add(cone(.08, h, dk(0x5a6a2a), x, h / 2 - .3, z, 5)); });
      const ff = points(40, 22, 0xe8ff90, .35, true); add(ff, t => { ff.rotation.y = t * .03; ff.material.opacity = .5 + Math.sin(t * 3) * .4; });
    }
    if (k === 'b') {
      ring(18, 14, 34, (x, z) => { const h = 2 + R() * 4; add(cone(.7 + R() * .6, h, new THREE.MeshStandardMaterial({ color: 0xbfe3f8, roughness: .1, metalness: .1, transparent: true, opacity: .85 }), x, h / 2 - .3, z, 5)); });
      const sn = points(260, 26, 0xffffff, .22, true); add(sn, () => { const p = sn.geometry.attributes.position; for (let i = 0; i < p.count; i++) { let y = p.getY(i) - .03; if (y < -1) y = 13; p.setY(i, y); } p.needsUpdate = true; });
    }
    if (k === 'm') {
      const cm = [0x58e0ff, 0xb07aff, 0x7affc8].map(c => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.4, roughness: .2, transparent: true, opacity: .92 }));
      ring(18, 12, 26, (x, z) => { for (let i = 0; i < 3; i++) { const h = 2 + R() * 3.5, m = cone(.45 + R() * .3, h, cm[R() * 3 | 0], x + (R() - .5) * 1.4, h / 2 - .3, z + (R() - .5) * 1.4, 5); m.rotation.z = (R() - .5) * .4; add(m); } });
      const pl1 = new THREE.PointLight(0x58e0ff, 40, 30); pl1.position.set(-8, 4, 6); const pl2 = new THREE.PointLight(0xb07aff, 40, 30); pl2.position.set(8, 4, -6);
      add(pl1, t => { pl1.intensity = 36 + Math.sin(t * 1.7) * 10; }); add(pl2, t => { pl2.intensity = 36 + Math.sin(t * 1.3 + 2) * 10; });
    }
    if (k === 't') {
      for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, x = Math.cos(a) * 13.5, z = Math.sin(a) * 13.5; add(cyl(.7, .85, 5.5, dk(0x8a8a96, .8), x, 2.2, z, 12)); add(cyl(.95, .95, .35, dk(0x7a7a86), x, 5.1, z, 12)); const f = cone(.28, .9, new THREE.MeshBasicMaterial({ color: 0xffa030 }), x, 5.7, z, 6); add(f, t => { f.scale.set(1, .8 + Math.sin(t * 9 + i) * .3, 1); }); }
      const pl = new THREE.PointLight(0xffa040, 60, 40); pl.position.set(0, 7, 0); add(pl);
    }
    if (k === 'v') {
      for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + .4, d = 40 + R() * 14; add(cone(15 + R() * 8, 20 + R() * 12, dk(0x2a1a14, 1), Math.cos(a) * d, 8, Math.sin(a) * d, 14)); add(cone(4, 4, new THREE.MeshBasicMaterial({ color: 0xff6a20 }), Math.cos(a) * d, 18 + R() * 3, Math.sin(a) * d, 10)); }
      const em = points(120, 24, 0xffa040, .4, true); add(em, t => { const p = em.geometry.attributes.position; for (let i = 0; i < p.count; i++) { let y = p.getY(i) + .03; if (y > 14) y = -1; p.setY(i, y); p.setX(i, p.getX(i) + Math.sin(t + i) * .004); } p.needsUpdate = true; });
      const pl = new THREE.PointLight(0xff5a20, 90, 36); pl.position.set(0, -.5, 0); add(pl, t => { pl.intensity = 80 + Math.sin(t * 2.5) * 22; });
    }
    if (k === 'y') {
      const cm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: .92 });
      for (let i = 0; i < 26; i++) { const a = R() * 6.283, d = 14 + R() * 34, m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), cm), sp = .15 + R() * .25; m.position.set(Math.cos(a) * d, -3.2 - R() * 2.4, Math.sin(a) * d); m.scale.set(4 + R() * 5, 1.1 + R() * .8, 3 + R() * 4); add(m, () => { m.position.x += sp * .016; if (m.position.x > 50) m.position.x = -50; }); }
      const rm = new THREE.MeshStandardMaterial({ color: 0x6a5238, roughness: 1 }), under = new THREE.Mesh(new THREE.ConeGeometry(10.3, 7, 28), rm); under.rotation.x = Math.PI; under.position.y = -3.4; add(under); under.castShadow = true;
      for (let i = 0; i < 3; i++) { const a = i * 2.1 + 1, d = 38 + i * 6, isl = new THREE.Mesh(new THREE.ConeGeometry(4, 3, 14), rm); isl.rotation.x = Math.PI; isl.position.set(Math.cos(a) * d, -1 + i, Math.sin(a) * d); add(isl); add(cyl(4, 4, .4, new THREE.MeshStandardMaterial({ color: 0x5a9a3a }), isl.position.x, isl.position.y + 1.7, isl.position.z, 14)); }
    }
    if (k === 'u') {
      const st = points(600, 95, 0xffffff, .6, false); add(st, t => { st.rotation.y = t * .004; });
      bandT = bandT || bandTex(); const pm = new THREE.Mesh(new THREE.SphereGeometry(14, 32, 20), new THREE.MeshStandardMaterial({ map: bandT, roughness: 1 })); pm.position.set(-42, 14, -62); add(pm, t => { pm.rotation.y = t * .01; });
      const rg = new THREE.Mesh(new THREE.TorusGeometry(21, .8, 3, 60), new THREE.MeshStandardMaterial({ color: 0xc8b890, roughness: 1 })); rg.position.copy(pm.position); rg.rotation.x = 1.3; add(rg);
      const am = new THREE.Mesh(new THREE.IcosahedronGeometry(9.5, 1), dk(0x4a4c60, 1)); am.scale.set(1, .6, 1); am.position.y = -6.2; add(am);
      for (let i = 0; i < 7; i++) { const r = new THREE.Mesh(new THREE.IcosahedronGeometry(.6 + R() * 1.4, 0), dk(0x6a6c80, 1)), a0 = R() * 6.283, d = 15 + R() * 14, y0 = -2 + R() * 7, sp = .05 + R() * .08; add(r, t => { r.position.set(Math.cos(a0 + t * sp) * d, y0, Math.sin(a0 + t * sp) * d); r.rotation.set(t * .3, t * .2, 0); }); }
    }
  }
  return { set, update(t) { for (const a of anims) a(t); }, get key() { return key; } };
}

/* ---------- Olay efektleri: çukur, gök taşı, ateş, ağ, rüzgar, kaya sütunu, güçler ---------- */
export function createHazards(scene, hgt) {
  const g = new THREE.Group(); scene.add(g); const B = THREE.MeshBasicMaterial, add = THREE.AdditiveBlending;
  const mk = (geo, mat) => new THREE.Mesh(geo, mat);
  const pits = [];
  for (let i = 0; i < 6; i++) { const o = new THREE.Group(), d = mk(new THREE.CircleGeometry(1, 36), new B({ color: 0x040201 })), r = mk(new THREE.RingGeometry(.92, 1.22, 36), new B({ color: 0xff8a30, transparent: true, blending: add, depthWrite: false })); d.rotation.x = r.rotation.x = -Math.PI / 2; r.position.y = .02; o.add(d, r); o.visible = false; g.add(o); pits.push({ o, d, r }); }
  const mets = [];
  for (let i = 0; i < 4; i++) {
    const o = new THREE.Group(), warn = mk(new THREE.RingGeometry(.8, 1, 40), new B({ color: 0xff5a20, transparent: true, depthWrite: false })), sh = mk(new THREE.CircleGeometry(1, 28), new B({ color: 0xff3a10, transparent: true, opacity: .25, depthWrite: false }));
    const rk = mk(new THREE.IcosahedronGeometry(.7, 1), new THREE.MeshStandardMaterial({ color: 0x3a2a22, emissive: 0xff5a10, emissiveIntensity: 1.2, roughness: .8 })), glow = mk(new THREE.SphereGeometry(1.1, 14, 10), new B({ color: 0xff8a30, transparent: true, opacity: .35, blending: add, depthWrite: false }));
    const col = mk(new THREE.CylinderGeometry(.85, 1, 1, 20, 1, true), new B({ color: 0xff7a20, transparent: true, opacity: .7, blending: add, depthWrite: false, side: THREE.DoubleSide }));
    warn.rotation.x = sh.rotation.x = -Math.PI / 2; rk.add(glow); o.add(warn, sh, rk, col); o.visible = false; g.add(o); mets.push({ o, warn, sh, rk, col });
  }
  const wc = document.createElement('canvas'); wc.width = wc.height = 256; const wx = wc.getContext('2d'); wx.strokeStyle = 'rgba(255,255,255,.9)'; wx.lineWidth = 2;
  for (let i = 0; i < 8; i++) { wx.beginPath(); wx.moveTo(128, 128); wx.lineTo(128 + Math.cos(i * .785) * 124, 128 + Math.sin(i * .785) * 124); wx.stroke(); }
  for (let k = 1; k < 5; k++) { wx.beginPath(); wx.arc(128, 128, k * 31, 0, 7); wx.stroke(); }
  const webT = new THREE.CanvasTexture(wc), zones = [];
  for (let i = 0; i < 6; i++) {
    const o = new THREE.Group(), web = mk(new THREE.CircleGeometry(1, 32), new B({ map: webT, transparent: true, depthWrite: false })), fire = mk(new THREE.CircleGeometry(1, 32), new B({ color: 0xff5a14, transparent: true, opacity: .45, blending: add, depthWrite: false })), fl = [];
    web.rotation.x = fire.rotation.x = -Math.PI / 2; o.add(web, fire);
    for (let j = 0; j < 7; j++) { const f = mk(new THREE.ConeGeometry(.12, .5, 6), new B({ color: j % 2 ? 0xffd040 : 0xff6a20, transparent: true, opacity: .85, blending: add, depthWrite: false })); f.userData.a = j / 7 * 6.283; fl.push(f); o.add(f); }
    o.visible = false; g.add(o); zones.push({ o, web, fire, fl });
  }
  const wind = [], wm = new B({ color: 0xffffff, transparent: true, opacity: .35, depthWrite: false });
  for (let i = 0; i < 34; i++) { const m = mk(new THREE.BoxGeometry(2.2, .02, .04), wm); m.visible = false; m.userData = { x: (R() - .5) * 30, z: (R() - .5) * 30, y: .5 + R() * 3, s: .6 + R() }; g.add(m); wind.push(m); }
  const pups = [], kinds = {
    h: () => mk(new THREE.OctahedronGeometry(.5), new THREE.MeshStandardMaterial({ color: 0xffd23f, emissive: 0xffa800, emissiveIntensity: 1, roughness: .3 })),
    g: () => mk(new THREE.IcosahedronGeometry(.45, 0), new THREE.MeshStandardMaterial({ color: 0xff6b4a, emissive: 0xff3010, emissiveIntensity: 1, roughness: .3 })),
    k: () => mk(new THREE.SphereGeometry(.5, 20, 14), new THREE.MeshStandardMaterial({ color: 0x5ec8ff, emissive: 0x2090ff, emissiveIntensity: .9, roughness: .15, transparent: true, opacity: .85 })),
    c: () => mk(new THREE.SphereGeometry(.48, 18, 12), new THREE.MeshStandardMaterial({ color: 0xff5a7a, emissive: 0xff2050, emissiveIntensity: .8, roughness: .3 })),
    b: () => { const m = mk(new THREE.SphereGeometry(.5, 18, 14), new THREE.MeshStandardMaterial({ color: 0x15151a, roughness: .25, metalness: .6 })), sp = mk(new THREE.SphereGeometry(.14, 8, 6), new B({ color: 0xff9a30 })); sp.position.set(.2, .55, 0); m.add(sp); return m; },
    f: () => mk(new THREE.OctahedronGeometry(.55, 0), new THREE.MeshStandardMaterial({ color: 0x9fe8ff, emissive: 0x40b8ff, emissiveIntensity: .8, roughness: .05, metalness: .2, transparent: true, opacity: .9 })),
    j: () => { const m = mk(new THREE.CylinderGeometry(.5, .5, .12, 24), new THREE.MeshStandardMaterial({ color: 0xffd23f, emissive: 0xc88a00, emissiveIntensity: .6, roughness: .25, metalness: .9 })); m.rotation.x = Math.PI / 2; const w = new THREE.Group(); w.add(m); return w; }
  };
  for (let i = 0; i < 4; i++) { const o = new THREE.Group(), ks = {}; for (const k in kinds) { ks[k] = kinds[k](); ks[k].visible = false; o.add(ks[k]); } o.visible = false; g.add(o); pups.push({ o, ks }); }
  let obsKey = ''; const obsG = new THREE.Group(); g.add(obsG);
  function buildObs(list, biome) {
    while (obsG.children.length) { const o = obsG.children.pop(); o.traverse(m => { if (m.geometry) m.geometry.dispose(); }); }
    for (const [x, y, r] of list) {
      const wx = x * S, wz = y * S, rr = r * S, h = hgt(Math.hypot(wx, wz)), rm = new THREE.MeshStandardMaterial({ color: biome === 'm' ? 0x3a3460 : 0x6a6258, roughness: .9 });
      const p = mk(new THREE.CylinderGeometry(rr * .75, rr * 1.05, 2.6, 9), rm); p.position.set(wx, h + 1.2, wz); p.castShadow = p.receiveShadow = true; obsG.add(p);
      const top = mk(new THREE.ConeGeometry(rr * .6, 1.0, 7), biome === 'm' ? new THREE.MeshStandardMaterial({ color: 0x58e0ff, emissive: 0x58e0ff, emissiveIntensity: 1.3, roughness: .2 }) : rm); top.position.set(wx, h + 3.0, wz); top.castShadow = true; obsG.add(top);
    }
  }
  const pos = (o, x, y, up = 0) => { const wx = x * S, wz = y * S; o.position.set(wx, hgt(Math.hypot(wx, wz)) + up, wz); };
  return {
    update(V, t) {
      const ok = JSON.stringify(V.ob || []) + V.ar; if (ok !== obsKey) { obsKey = ok; buildObs(V.ob || [], V.ar); }
      pits.forEach((p, i) => { const q = (V.pt || [])[i]; p.o.visible = !!q; if (!q) return; pos(p.o, q[0], q[1], .04); p.o.scale.setScalar(q[2] * S); const warn = q[3], end = q[4] < .6; p.r.material.color.setHex(warn ? 0xffb030 : 0xff3a10); p.r.material.opacity = warn ? .6 + Math.sin(t * 14) * .35 : end ? .4 + Math.sin(t * 20) * .4 : .9; p.d.visible = !warn; });
      mets.forEach((m, i) => { const q = (V.mt || [])[i]; m.o.visible = !!q; if (!q) return; const x = q[0] * S, z = q[1] * S, r = q[3] * S, tt = q[2], geyser = q[4], h = hgt(Math.hypot(x, z));
        m.o.position.set(x, h + .05, z); m.warn.scale.setScalar(r); m.sh.scale.setScalar(r * Math.max(.05, 1 - tt / 2.5)); m.warn.material.opacity = .5 + Math.sin(t * 16) * .4;
        m.rk.visible = !geyser; m.col.visible = !!geyser;
        if (!geyser) { m.rk.position.y = Math.max(.3, tt * 9); m.rk.rotation.x = t * 3; m.rk.rotation.z = t * 2; } else { const e = Math.max(0, 1 - tt / .5); m.col.scale.set(r * .8, 1 + e * 6, r * .8); m.col.position.y = (1 + e * 6) / 2; m.col.material.opacity = .15 + e * .6; } });
      zones.forEach((z, i) => { const q = (V.zn || [])[i]; z.o.visible = !!q; if (!q) return; pos(z.o, q[0], q[1], .05); const r = q[2] * S, fire = q[4]; z.web.visible = !fire; z.fire.visible = !!fire; z.web.scale.setScalar(r); z.fire.scale.setScalar(r); z.web.material.opacity = Math.min(1, q[3] / 1.5) * .85; z.fire.material.opacity = (.35 + Math.sin(t * 9 + i) * .12) * Math.min(1, q[3] / 1);
        z.fl.forEach((f, j) => { f.visible = !!fire; if (!fire) return; const a = f.userData.a + t * .4, d = r * (.25 + .6 * ((j * .37 + t * .3) % 1)); f.position.set(Math.cos(a) * d, .22 + Math.sin(t * 12 + j * 2) * .1, Math.sin(a) * d); f.scale.set(1, .8 + Math.sin(t * 10 + j) * .5, 1); }); });
      const w = V.wd; wind.forEach(m => { m.visible = !!w; if (!w) return; const u = m.userData, a = w[0], sp = 14 * u.s; u.x += Math.cos(a) * sp * .016; u.z += Math.sin(a) * sp * .016; if (Math.abs(u.x) > 16 || Math.abs(u.z) > 16) { u.x = -Math.cos(a) * 15 + (R() - .5) * 12; u.z = -Math.sin(a) * 15 + (R() - .5) * 12; } m.position.set(u.x, u.y, u.z); m.rotation.y = -a; });
      pups.forEach((p, i) => { const q = (V.u || [])[i]; p.o.visible = !!q; if (!q) return; pos(p.o, q[0], q[1], .8 + Math.sin(t * 4 + i) * .15); for (const k in p.ks) p.ks[k].visible = k === q[2]; const m = p.ks[q[2]]; if (m) m.rotation.y = t * 2; });
    }
  };
}
