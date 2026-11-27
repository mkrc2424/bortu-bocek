/* Börtü Böcek - 3D çizim (Three.js). Oyun mantığına dokunmaz, sadece görüntüyü çizer.
   Dünya: sim birimi * 0.01 = 3D birimi. Arena yarıçapı = 10. Sim (x, y) -> 3D (x, z). */
import * as THREE from 'three';
import { GLTFLoader } from './lib/loaders/GLTFLoader.js';
import { DEPTH, terrainMat, rimMat, createEnv, createHazards } from './biomes3d.js';
import { Extra } from './beetles3d.js';

const S = .01, RIM = 10, PUC = { h: 0xffd23f, g: 0xff6b4a, k: 0x5ec8ff, c: 0xff5a7a }, PUE = { h: '⚡', g: '💪', k: '🛡️', c: '❤', b: '💣', f: '❄', j: '🪙' };
let depth = 1.7;
const hgt = r => depth * Math.pow(Math.min(r, RIM) / RIM, 1.8);

let hemi, env, HZ, renderer, scene, camera, envTex, dl, terrain, hole, rimG, ground, built = '', rimKey = '', size = '', pool = new Map();
const cvs = document.getElementById('gl');
const texCache = {}, pupM = [], webM = [], fxM = [];

/* ---------- Dokular ---------- */
function makeTex(key) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'), R = Math.random;
  if (key === 'k') {
    x.fillStyle = '#b9854d'; x.fillRect(0, 0, 512, 512);
    for (let r = 252; r > 0; r -= 2 + R() * 4) { x.strokeStyle = `hsl(${26 + R() * 8},${40 + R() * 20}%,${26 + R() * 24}%)`; x.lineWidth = 1 + R() * 2.6; x.beginPath(); x.arc(256 + (R() - .5) * 8, 256 + (R() - .5) * 8, r, 0, 7); x.stroke(); }
    x.strokeStyle = 'rgba(45,22,8,.4)'; x.lineWidth = 1.3;
    for (let i = 0; i < 16; i++) { const a = R() * 6.28, l = 50 + R() * 190; x.beginPath(); x.moveTo(256 + Math.cos(a) * 24, 256 + Math.sin(a) * 24); x.lineTo(256 + Math.cos(a) * l, 256 + Math.sin(a) * l); x.stroke(); }
  } else if (key === 'b') {
    const g = x.createRadialGradient(256, 256, 20, 256, 256, 256); g.addColorStop(0, '#9fd0ee'); g.addColorStop(1, '#e8f6ff'); x.fillStyle = g; x.fillRect(0, 0, 512, 512);
    x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = 1.5;
    for (let i = 0; i < 40; i++) { let px = R() * 512, py = R() * 512; x.beginPath(); x.moveTo(px, py); for (let j = 0; j < 5; j++) { px += (R() - .5) * 90; py += (R() - .5) * 90; x.lineTo(px, py); } x.stroke(); }
    for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(255,255,255,${R() * .25})`; x.fillRect(R() * 512, R() * 512, 2 + R() * 4, 2 + R() * 4); }
  } else {
    x.fillStyle = '#4a3a1e'; x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 900; i++) { x.fillStyle = `hsla(${28 + R() * 10},${30 + R() * 20}%,${10 + R() * 22}%,.5)`; x.beginPath(); x.arc(R() * 512, R() * 512, 3 + R() * 20, 0, 7); x.fill(); }
    for (let i = 0; i < 80; i++) { x.fillStyle = 'rgba(255,240,200,.12)'; x.beginPath(); x.arc(R() * 512, R() * 512, 2 + R() * 5, 0, 7); x.fill(); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function webTex() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 2;
  for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + Math.cos(i * .785) * 124, 128 + Math.sin(i * .785) * 124); x.stroke(); }
  for (let k = 1; k < 5; k++) { x.beginPath(); x.arc(128, 128, k * 31, 0, 7); x.stroke(); }
  return new THREE.CanvasTexture(c);
}

/* ---------- Sahne ---------- */
function init() {
  renderer = new THREE.WebGLRenderer({ canvas: cvs, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .85;
  scene = new THREE.Scene(); scene.background = new THREE.Color(0x14200f); scene.fog = new THREE.Fog(0x14200f, 30, 70);
  camera = new THREE.PerspectiveCamera(38, 1, .5, 200);
  // yansıma için basit gökyüzü ortamı
  const ec = document.createElement('canvas'); ec.width = 8; ec.height = 128; const ex = ec.getContext('2d'), eg = ex.createLinearGradient(0, 0, 0, 128);
  eg.addColorStop(0, '#cfe3ff'); eg.addColorStop(.5, '#e9e2c8'); eg.addColorStop(1, '#3a2a18'); ex.fillStyle = eg; ex.fillRect(0, 0, 8, 128);
  const es = new THREE.Scene(); es.add(new THREE.Mesh(new THREE.SphereGeometry(40, 16, 16), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(ec), side: THREE.BackSide })));
  envTex = new THREE.PMREMGenerator(renderer).fromScene(es).texture; scene.environment = envTex;
  hemi = new THREE.HemisphereLight(0xdfeaff, 0x3a2a18, .55); scene.add(hemi);
  dl = new THREE.DirectionalLight(0xfff1d6, 2.2); dl.position.set(-6, 14, 7); dl.castShadow = true; dl.shadow.mapSize.set(1024, 1024);
  Object.assign(dl.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 40 }); dl.shadow.bias = -.0006; scene.add(dl);
  ground = new THREE.Mesh(new THREE.CircleGeometry(90, 48), new THREE.MeshStandardMaterial({ color: 0x1c2b13, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -.4; ground.receiveShadow = true; scene.add(ground);
  env = createEnv(scene, renderer, { hemi, dl, ground }); HZ = createHazards(scene, hgt);
  // havuzlar
  const pg = new THREE.SphereGeometry(.38, 20, 14);
  for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(pg, new THREE.MeshStandardMaterial({ emissiveIntensity: 1.2, roughness: .3 })); m.visible = false; scene.add(m); pupM.push(m); }
  const wt = webTex();
  for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ map: wt, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.visible = false; scene.add(m); webM.push(m); }
  for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(.85, 1, 32), new THREE.MeshBasicMaterial({ color: 0xfff1c0, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.visible = false; scene.add(m); fxM.push(m); }
}

function buildTerrain(hr, key) {
  depth = DEPTH[key] || 1.7;
  for (const o of [terrain, hole]) if (o) { scene.remove(o); o.traverse(m => { if (m.geometry) m.geometry.dispose(); }); }
  const hh = Math.max(hr * S, .001), g = new THREE.RingGeometry(hh, RIM, 128, 40), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, hgt(Math.hypot(p.getX(i), p.getY(i))));
  g.rotateX(-Math.PI / 2); g.computeVertexNormals();
  terrain = new THREE.Mesh(g, terrainMat(key)); terrain.receiveShadow = true; scene.add(terrain);
  hole = new THREE.Group();
  if (hr * S > .05) {
    const dm = new THREE.MeshBasicMaterial({ color: 0x050302, side: THREE.DoubleSide }), y0 = hgt(hh);
    const w = new THREE.Mesh(new THREE.CylinderGeometry(hh, hh * .55, 3, 40, 1, true), dm); w.position.y = y0 - 1.5;
    const b = new THREE.Mesh(new THREE.CircleGeometry(hh * .55, 24), dm); b.rotation.x = -Math.PI / 2; b.position.y = y0 - 3;
    const r = new THREE.Mesh(new THREE.TorusGeometry(hh, .07, 8, 48), new THREE.MeshStandardMaterial({ color: 0x2a1a0c, roughness: .9 })); r.rotation.x = Math.PI / 2; r.position.y = y0;
    hole.add(w, b, r);
  }
  scene.add(hole);
}
function buildRim(gaps, key, open) {
  if (rimG) { scene.remove(rimG); rimG.traverse(m => { if (m.geometry) m.geometry.dispose(); }); }
  rimG = new THREE.Group(); const TAU = Math.PI * 2;
  if (open) { scene.add(rimG); return; }
  const rm = rimMat(key);
  const gs = gaps.map(q => [((q[0] - q[1] / 2) % TAU + TAU) % TAU, q[1]]).sort((a, b) => a[0] - b[0]), h = hgt(RIM);
  const arcs = []; if (!gs.length) arcs.push([0, TAU]); else for (let i = 0; i < gs.length; i++) { const s = gs[i][0] + gs[i][1], e = (i + 1 < gs.length ? gs[i + 1][0] : gs[0][0] + TAU); if (e - s > .02) arcs.push([s, e]); }
  for (const [s, e] of arcs) {
    const m = new THREE.Mesh(new THREE.TorusGeometry(RIM + .1, .36, 12, Math.max(4, Math.ceil((e - s) * 14)), e - s), rm); m.rotation.z = -e; m.castShadow = m.receiveShadow = true;
    const w = new THREE.Group(); w.rotation.x = -Math.PI / 2; w.position.y = h + .05; w.add(m); rimG.add(w);
  }
  const cm = new THREE.MeshStandardMaterial({ color: 0xff7a3a, emissive: 0xff4a1a, emissiveIntensity: .7, roughness: .4 });
  for (const q of gaps) for (const s of [-1, 1]) { const a = q[0] + s * q[1] / 2, c = new THREE.Mesh(new THREE.ConeGeometry(.2, .7, 8), cm); c.position.set(Math.cos(a) * (RIM + .15), h + .45, Math.sin(a) * (RIM + .15)); c.castShadow = true; rimG.add(c); }
  scene.add(rimG);
}

/* ---------- Böcek modelleri ---------- */
const sph = new THREE.SphereGeometry(1, 28, 18), cyl = new THREE.CylinderGeometry(1, 1, 1, 8), cone = new THREE.ConeGeometry(1, 1, 10), V = (x, y, z) => new THREE.Vector3(x, y, z);
function mesh(g, m, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = true; return o; }
function limb(a, b, r, m) { const d = new THREE.Vector3().subVectors(b, a), l = d.length(), o = new THREE.Mesh(cyl, m); o.scale.set(r, l, r); o.position.copy(a).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); o.castShadow = true; return o; }

function makeBeetle(sp, col, tint) {
  if (TPL[sp]) return fromGLB(sp, col, TPL[sp], tint);
  const g = new THREE.Group(), legs = [], ant = [], ent = { g, legs, ant, sp, glb: false };
  const shell = new THREE.MeshPhysicalMaterial({ color: col, metalness: .3, roughness: .28, clearcoat: 1, clearcoatRoughness: .08 });
  const shade = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(col).multiplyScalar(.55), metalness: .3, roughness: .35, clearcoat: .6 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x1a120a, roughness: .55 }), eyeM = new THREE.MeshStandardMaterial({ color: 0x050505, roughness: .08, metalness: .6 });
  ent.shell = shell; ent.shade = shade;
  const eyes = (x, y, z, r) => { for (const s of [-1, 1]) g.add(mesh(sph, eyeM, x, y, s * z, r)); };
  const antenna = (x, y, z, len) => { for (const s of [-1, 1]) { const a = new THREE.Group(); a.position.set(x, y, s * z); a.add(limb(V(0, 0, 0), V(len, .12, s * len * .55), .022, dark)); g.add(a); ant.push({ a, s }); } };
  const leg = (x0, hipY, s, yaw0, off, th, sh, r) => {
    const hip = new THREE.Group(); hip.position.set(x0, hipY, s * .3); hip.rotation.y = yaw0;
    const kx = V(0, th[0], s * th[1]); hip.add(limb(V(0, 0, 0), kx, r, dark));
    const knee = new THREE.Group(); knee.position.copy(kx); knee.add(limb(V(0, 0, 0), V(0, -(hipY + th[0]), s * sh), r * .75, dark)); hip.add(knee);
    g.add(hip); legs.push({ hip, s, off, yaw0 });
  };
  const six = (hy, th, sh, r) => [.55, .05, -.5].forEach((x, i) => [-1, 1].forEach(s => leg(x, hy, s, [-.35, 0, .35][i], (i % 2) * Math.PI + (s > 0 ? Math.PI : 0), th, sh, r)));
  const C = { THREE, g, legs, ant, ent, shell, shade, dark, mesh, limb, sph, cone, cyl, V, eyes, antenna, leg, six };
  if (Extra[sp]) Extra[sp](C);
  else if (sp === 'o') {
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) leg(.5 - i * .26, .5, s, [-.65, -.2, .25, .7][i], (i % 2) * Math.PI + (s > 0 ? Math.PI : 0), [.5, .9], 1.0, .045);
    g.add(mesh(sph, shell, -.75, .6, 0, .9, .68, .72));
    for (let i = 0; i < 3; i++) g.add(mesh(sph, new THREE.MeshStandardMaterial({ color: 0xffe2a8, roughness: .5 }), -.45 - i * .38, .98 - i * .06, 0, .14, .04, .22 - i * .04));
    g.add(mesh(sph, shade, .25, .5, 0, .5, .38, .42)); g.add(mesh(sph, dark, .68, .46, 0, .22, .2, .26)); eyes(.82, .58, .1, .06); eyes(.8, .5, .16, .04);
    for (const s of [-1, 1]) g.add(limb(V(.85, .38, s * .1), V(1.15, .2, s * .07), .035, dark));
  } else if (sp === 'p') {
    [-.15, -.85].forEach((x, i) => [-1, 1].forEach(s => leg(x, .55, s, i ? .2 : -.15, (i * 1) * Math.PI + (s > 0 ? Math.PI : 0), [.3, .75], .55, .035)));
    g.add(mesh(sph, shell, -.35, .62, 0, 1.15, .3, .42));
    g.add(mesh(sph, shade, .62, .62, 0, .55, .17, .17));
    const hd = mesh(sph, shade, 1.15, .62, 0, .3, .22, .34); g.add(hd); eyes(1.22, .7, .27, .13);
    ent.arms = []; for (const s of [-1, 1]) { const a = new THREE.Group(); a.position.set(.85, .6, s * .2); a.add(limb(V(0, 0, 0), V(.55, .25, s * .45), .05, shade)); const f = new THREE.Group(); f.position.set(.55, .25, s * .45); f.add(limb(V(0, 0, 0), V(.55, -.35, -s * .3), .04, shade)); a.add(f); g.add(a); ent.arms.push({ a, s }); }
    antenna(1.3, .78, .12, .6);
  } else if (sp === 'u') {
    six(.32, [.15, .35], .3, .035);
    g.add(mesh(sph, shell, -.1, .5, 0, .95, .7, .9));
    g.add(mesh(new THREE.BoxGeometry(1.8, .02, .02), dark, -.1, 1.17, 0, 1, 1, 1));
    const sm = new THREE.MeshStandardMaterial({ color: 0x120c0a, roughness: .4 });
    [[-.55, -.4], [-.55, .4], [.05, -.46], [.05, .46], [-.25, 0], [-.85, 0]].forEach(([x, z]) => { const y = .5 + Math.sqrt(Math.max(0, .49 - (z / .9) ** 2 * .49 - ((x + .1) / .95) ** 2 * .49)) - .01; g.add(mesh(sph, sm, x, y + .03, z, .15, .05, .15)); });
    g.add(mesh(sph, new THREE.MeshStandardMaterial({ color: 0x151515, roughness: .35 }), .66, .5, 0, .4, .35, .52));
    for (const s of [-1, 1]) g.add(mesh(sph, new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: .4 }), .85, .74, s * .22, .1, .05, .1));
    g.add(mesh(sph, sm, 1.0, .42, 0, .28, .24, .34)); eyes(1.12, .5, .16, .05); antenna(1.1, .5, .12, .5);
  } else {
    six(.38, [.15, .55], .45, .045);
    if (sp === 'd') {
      g.add(mesh(sph, shell, -.1, .62, 0, .92, .72, .85)); g.add(mesh(sph, shade, .65, .6, 0, .45, .34, .55));
      g.add(mesh(new THREE.BoxGeometry(.2, .12, .95), shade, 1.05, .42, 0));
      for (let i = -2; i <= 2; i++) { const tt = mesh(cone, dark, 1.22, .42, i * .19, .05, .16, .05); tt.rotation.z = -Math.PI / 2; g.add(tt); }
      eyes(.98, .6, .24, .06); antenna(1.0, .58, .15, .45);
      const ball = mesh(sph, new THREE.MeshStandardMaterial({ color: 0x7a5230, roughness: 1 }), -2.0, .64, 0, .64); g.add(ball); ent.ball = ball;
      for (let i = 0; i < 6; i++) { const q = mesh(sph, new THREE.MeshStandardMaterial({ color: 0x4a2f14, roughness: 1 }), 0, 0, 0, .14, .1, .14); q.position.set(Math.cos(i * 1.7) * .6, Math.sin(i * 2.3) * .6, Math.cos(i * 3.1) * .1).normalize().multiplyScalar(.64); ball.add(q); q.position.multiplyScalar(1 / .64); }
    } else {
      g.add(mesh(sph, shell, -.2, .58, 0, 1.0, .68, .8)); g.add(mesh(new THREE.BoxGeometry(1.9, .02, .03), dark, -.15, 1.2, 0));
      g.add(mesh(sph, shade, .68, .55, 0, .5, .38, .55)); g.add(mesh(sph, new THREE.MeshStandardMaterial({ color: 0x3a2616, roughness: .5 }), 1.02, .42, 0, .3, .22, .3));
      const hm = new THREE.MeshStandardMaterial({ color: 0x2a1c12, roughness: .4 });
      const h1 = mesh(cone, hm, 1.6, .6, 0, .12, 1.0, .12); h1.rotation.z = -Math.PI / 2 + .25; g.add(h1);
      for (const s of [-1, 1]) { const h2 = mesh(cone, hm, 1.45, .55, s * .06, .05, .5, .05); h2.rotation.z = -Math.PI / 2 + .6; h2.rotation.x = s * .5; g.add(h2); }
      eyes(1.12, .5, .15, .05); antenna(1.1, .45, .1, .5);
    }
  }
  ent.flash = [shell, shade]; addFx(ent);
  return ent;
}

/* Ortak efektler (kalkan, güç halkası, kanat) */
function addFx(ent) {
  const g = ent.g;
  ent.shield = new THREE.Mesh(sph, new THREE.MeshStandardMaterial({ color: 0xcfd8ea, transparent: true, opacity: .25, roughness: .1, metalness: .4 })); ent.shield.scale.set(1.6, 1.1, 1.6); ent.shield.position.y = .55; ent.shield.visible = false; g.add(ent.shield);
  ent.ring = new THREE.Mesh(new THREE.TorusGeometry(1.35, .06, 8, 40), new THREE.MeshBasicMaterial({ color: 0xffd23f })); ent.ring.rotation.x = Math.PI / 2; ent.ring.position.y = .12; ent.ring.visible = false; g.add(ent.ring);
  ent.wings = []; const wm = new THREE.MeshStandardMaterial({ color: 0xe9f4ff, transparent: true, opacity: .55, roughness: .2, side: THREE.DoubleSide });
  for (const s of [-1, 1]) { const w = mesh(sph, wm, -.2, 1.0, s * 1.1, .95, .04, .35); w.visible = false; g.add(w); ent.wings.push({ w, s }); }
  ent.stun = new THREE.Group(); for (let i = 0; i < 3; i++) ent.stun.add(mesh(sph, new THREE.MeshBasicMaterial({ color: 0xffe14a }), Math.cos(i * 2.09) * .8, 1.9, Math.sin(i * 2.09) * .8, .16)); ent.stun.visible = false; g.add(ent.stun);
  ent.foe = new THREE.Mesh(new THREE.TorusGeometry(1.25, .05, 6, 40), new THREE.MeshBasicMaterial({ color: 0xe03a2a, transparent: true, opacity: .55 })); ent.foe.rotation.x = Math.PI / 2; ent.foe.position.y = .05; ent.foe.visible = false; g.add(ent.foe);
  ent.boss = new THREE.Mesh(new THREE.TorusGeometry(1.7, .1, 8, 48), new THREE.MeshBasicMaterial({ color: 0xff2a1a })); ent.boss.rotation.x = Math.PI / 2; ent.boss.position.y = .08; ent.boss.visible = false; g.add(ent.boss);
}
const TPL = {};
function fromGLB(sp, col, tp, tint) {
  const g = new THREE.Group(), root = tp.scene.clone(true), flash = [];
  root.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); if (tint && o.material.color) o.material.color.lerp(new THREE.Color(col), .3); o.castShadow = true; if (o.material.emissive) flash.push(o.material); } });
  root.position.sub(tp.ctr);
  const pivot = new THREE.Group(); pivot.add(root); pivot.scale.setScalar(tp.k); pivot.rotation.y = tp.yaw * Math.PI / 180; pivot.position.y = tp.size.y / 2 * tp.k + tp.lift; g.add(pivot);
  const ent = { g, legs: [], ant: [], sp, glb: true, flash, pivot, base: pivot.position.y };
  if (tp.anims.length) { ent.mixer = new THREE.AnimationMixer(root); ent.mixer.clipAction(tp.anims[0]).play(); }
  addFx(ent); return ent;
}
async function loadModels() {
  let cfg; try { cfg = await (await fetch('models/models.json', { cache: 'no-cache' })).json(); } catch (e) { return; }
  const L = new GLTFLoader();
  for (const sp of Object.keys(cfg || {})) {
    const c = cfg[sp]; if (!Sim.BUG[sp] || !c || !c.file) continue;
    try {
      const gltf = await L.loadAsync('models/' + c.file), sc = gltf.scene; sc.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(sc), size = box.getSize(V(0, 0, 0)), ctr = box.getCenter(V(0, 0, 0));
      TPL[sp] = { scene: sc, anims: gltf.animations || [], ctr, size, k: (c.length || 2.6) / Math.max(size.x, size.z, .0001), yaw: (size.z > size.x ? 90 : 0) + (c.yaw || 0), lift: c.lift || 0 };
      window.dispatchEvent(new Event('r3ready'));
    } catch (e) { console.warn('Model yüklenemedi:', sp, e); }
  }
}
function updBeetle(ent, b, E) {
  const g = ent.g, r = b.r * S, x = b.x * S, z = b.y * S, h = hgt(Math.hypot(x, z)), t = E.t, fly = b.fly ? .9 + Math.sin(t * 9) * .08 : 0;
  g.position.set(x, h + fly - (1 - b.sc) * 3, z); g.scale.setScalar(r * b.sc * 1.15); g.rotation.y = -b.a;
  const spd = Math.hypot(b.vx, b.vy) * S, amp = Math.min(1, spd / 7) * .85 + .15, ph = (E.ph.get(b.id) || 0) * 1.7;
  for (const l of ent.legs) { const c = Math.cos(ph + l.off); l.hip.rotation.y = l.yaw0 + Math.sin(ph + l.off) * .5 * amp; l.hip.rotation.x = -l.s * Math.max(0, c) * .45 * amp; }
  for (const a of ent.ant) a.a.rotation.y = a.s * (.25 + Math.sin(t * 5 + a.s) * .15);
  if (ent.arms) for (const m of ent.arms) m.a.rotation.y = m.s * Math.sin(t * 3 + b.id) * .12;
  if (ent.ball) ent.ball.rotation.z = -(E.ph.get(b.id) || 0) * .6;
  const fl = b.fl | 0;
  for (const m of ent.flash) { if (b.hf) { m.emissive.setRGB(1, .12, .08); m.emissiveIntensity = .9; } else if (fl & 4) { m.emissive.setRGB(1, .45, .05); m.emissiveIntensity = .5 + Math.sin(t * 20) * .25; } else if (fl & 2) { m.emissive.setRGB(.2, .9, .1); m.emissiveIntensity = .45 + Math.sin(t * 8) * .2; } else if (fl & 1) { m.emissive.setRGB(.3, .5, 1); m.emissiveIntensity = .4; } else m.emissiveIntensity = 0; }
  ent.stun.visible = !!(fl & 1); if (fl & 1) ent.stun.rotation.y = t * 4; ent.foe.visible = !b.pid; ent.boss.visible = !!b.boss; ent.boss.rotation.z = t * .8;
  if (ent.flap) for (const f of ent.flap) f.m.rotation.x = f.s * (.35 + Math.sin(t * 55) * .35);
  if (ent.glb) { ent.pivot.position.y = ent.base + Math.sin(ph * 1.2) * .03 * amp; ent.pivot.rotation.z = Math.sin(ph) * .05 * amp; if (ent.mixer) { ent.mixer.update(Math.min(.1, t - (ent.lt === undefined ? t : ent.lt)) * (.3 + amp * 2)); } ent.lt = t; }
  ent.shield.visible = !!b.arm; ent.ring.visible = !!b.pu || !!b.dashT; if (ent.ring.visible) ent.ring.material.color.setHex(b.pu ? PUC[b.pu] || 0xffd23f : 0xfff1aa);
  for (const w of ent.wings) { w.w.visible = !!b.fly; w.w.rotation.x = w.s * (.5 + Math.sin(t * 50) * .4); }
}

/* ---------- Kamera ---------- */
function fitCamera(W, H, cy) {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.setSize(W, H, false); camera.aspect = W / H;
  const pitch = 58 * Math.PI / 180, dir = V(0, Math.sin(pitch), Math.cos(pitch)); camera.clearViewOffset(); camera.updateProjectionMatrix();
  let d = 30;
  for (let it = 0; it < 14; it++) {
    camera.position.copy(dir).multiplyScalar(d); camera.lookAt(0, .3, 0); camera.updateMatrixWorld(); let m = 0;
    for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, p = V(Math.cos(a) * 10.6, 1.2, Math.sin(a) * 10.6).project(camera); m = Math.max(m, Math.abs(p.x), Math.abs(p.y)); }
    d *= m / .93;
  }
  camera.position.copy(dir).multiplyScalar(d); camera.lookAt(0, .3, 0);
  camera.setViewOffset(W, H, 0, -(cy - H / 2), W, H); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
}

/* ---------- Ana çizim ---------- */
const R3 = {
  ready: false,
  models: () => Object.keys(TPL),
  render(v, E) {
    const sz = E.W + 'x' + E.H + 'x' + E.cy; if (sz !== size) { size = sz; fitCamera(E.W, E.H, E.cy); }
    env.set(v.ar); const key = v.ar + '|' + v.h; if (key !== built) { built = key; buildTerrain(v.h, v.ar); rimKey = ''; }
    const rk = v.ar + JSON.stringify(v.g) + (v.op ? 'o' : ''); if (rk !== rimKey) { rimKey = rk; buildRim(v.g, v.ar, !!v.op); }
    const seen = new Set();
    for (const b of v.b) { let e = pool.get(b.id); if (!e || e.sp !== b.sp || e.col !== b.col || e.glb !== !!TPL[b.sp]) { if (e) scene.remove(e.g); e = makeBeetle(b.sp, b.col, !b.pid); e.col = b.col; pool.set(b.id, e); scene.add(e.g); } seen.add(b.id); updBeetle(e, b, E); }
    for (const [id, e] of pool) if (!seen.has(id)) { scene.remove(e.g); pool.delete(id); }
    env.update(E.t); HZ.update(v, E.t);
    fxM.forEach((m, i) => { const f = E.fx[i]; m.visible = !!f; if (f) { const x = f.x * S, z = f.y * S, k = (.3 - f.l) / .3; m.position.set(x, hgt(Math.hypot(x, z)) + .25, z); m.scale.setScalar(.4 + k * 1.8 * f.z); m.material.opacity = f.l * 3; } });
    const s = E.shake * .03, bx = camera.position.x, by = camera.position.y;
    camera.position.x += (Math.random() - .5) * s; camera.position.y += (Math.random() - .5) * s; camera.updateMatrixWorld();
    renderer.render(scene, camera); camera.position.x = bx; camera.position.y = by; camera.updateMatrixWorld();
  },
  /* Ad etiketi ve can çubuğu (2B katmanda) */
  overlay(ctx, v, E) {
    const P = (x, y, hgtAdd) => { const wx = x * S, wz = y * S; return V(wx, hgt(Math.hypot(wx, wz)) + hgtAdd, wz).project(camera); };
    const sx = n => (n.x * .5 + .5) * E.W, sy = n => (-n.y * .5 + .5) * E.H;
    for (const b of v.b) {
      if (b.fall) continue;
      const p = P(b.x, b.y, b.r * S * 3 + (b.fly ? .9 : 0)), q = P(b.x + 100, b.y, 0), o = P(b.x, b.y, 0); // 100 sim birimi = 1 3B birim
      const pxu = Math.abs(sx(q) - sx(o)), w = Math.max(30, b.r * S * 2.4 * pxu), X = sx(p) - w / 2, Y = sy(p), qh = b.can / 100;
      ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(X - 1, Y - 1, w + 2, 7);
      ctx.fillStyle = qh > .6 ? '#6fd25a' : qh > .3 ? '#e6c53a' : '#e0483a'; ctx.fillRect(X, Y, w * qh, 5);
      if (b.pid || b.boss) { ctx.fillStyle = b.boss ? '#ff7a6a' : b.pid === E.me ? '#ffd966' : '#fff'; ctx.font = 'bold 13px Georgia,serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 3; ctx.strokeText(b.nm, sx(p), Y - 4); ctx.fillText(b.nm, sx(p), Y - 4); }
    }
    ctx.font = '22px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const u of v.u) { const p = P(u[0], u[1], 1.5); ctx.fillText(PUE[u[2]] || '', sx(p), sy(p)); }
  },
  /* Menü için küçük böcek resmi */
  preview(sp) {
    const T = Sim.BUG[sp], ent = makeBeetle(sp, T.col, false), sc = new THREE.Scene(); sc.environment = envTex;
    sc.add(new THREE.HemisphereLight(0xffffff, 0x554433, .8)); const d = new THREE.DirectionalLight(0xffffff, 2.0); d.position.set(2, 6, 4); sc.add(d); sc.add(ent.g);
    ent.g.rotation.y = -.5; const cam = new THREE.PerspectiveCamera(30, 1, .1, 60), off = { d: -.4, g: -.3, p: -.2 }[sp] || 0; cam.position.set(off + .6, 6.2, 5.4); cam.lookAt(off + .2, .2, 0);
    const N = 160, rt = new THREE.WebGLRenderTarget(N, N, { samples: 4 }); rt.texture.colorSpace = THREE.SRGBColorSpace;
    renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 0); renderer.render(sc, cam); const buf = new Uint8Array(N * N * 4); renderer.readRenderTargetPixels(rt, 0, 0, N, N, buf); renderer.setRenderTarget(null); renderer.setClearColor(0x14200f, 1); rt.dispose();
    const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), id = x.createImageData(N, N);
    for (let y = 0; y < N; y++) id.data.set(buf.subarray((N - 1 - y) * N * 4, (N - y) * N * 4), y * N * 4);
    x.putImageData(id, 0, 0); return c.toDataURL();
  }
};
try { init(); cvs.style.display = 'block'; R3.ready = true; window.R3 = R3; window.dispatchEvent(new Event('r3ready')); loadModels(); } catch (e) { console.warn('3D başlatılamadı, 2B çizim kullanılacak:', e); }
