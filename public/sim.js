/* Börtü Börtü Böcek - ortak oyun mantığı (sunucuda ve tarayıcıda aynı kod).
   Dünya birimi: arena yarıçapı = 1000, merkez (0,0). */
(function (root) {
'use strict';
const K = 1000 / 340, R = 1000;

/* ---------- Böcekler ---------- */
const BUG = {
  g: { n: 'Gergedan', r: 20, m: 1, acc: 1, hp: 1, hm: 1, reach: 2.3, col: '#3fbf6a', ab: 'Süper Hamle', cd: 6, st: [3, 3, 3, 3], price: 0,
       tr: 'Dengeli ve güvenilir.', d: 'Çok güçlü ve uzun bir atılış yapar.' },
  u: { n: 'Uğur Böceği', r: 15, m: .7, acc: 1.3, hp: .9, hm: 1, reach: 1.5, col: '#d8392e', ab: 'Kanat', cd: 8, st: [2, 5, 2, 1], price: 0,
       tr: 'Çok hızlı ve çevik.', d: '1,6 saniye uçar, deliğe ve boşluğa düşmez.' },
  d: { n: 'Bok Böceği', r: 23, m: 2, acc: .6, hp: 1, hm: 1.1, reach: 1.6, col: '#34405c', ab: 'Bok Topu Zırhı', cd: 8, st: [3, 1, 5, 5], price: 150,
       tr: 'Ağır, itilmesi zor.', d: '2,5 saniye dev gibi ağırlaşır, hasar neredeyse almaz.' },
  o: { n: 'Örümcek', r: 17, m: .8, acc: 1.1, hp: .9, hm: 1, reach: 1.5, col: '#7a4a8c', ab: 'Ağ', cd: 7, st: [2, 4, 2, 2], price: 200,
       tr: 'Çevik ve sinsi.', d: 'Yere ağ serer, içine giren rakipler yavaşlar.' },
  p: { n: 'Peygamber Devesi', r: 18, m: .9, acc: .95, hp: 1.3, hm: 1, reach: 2.1, col: '#7fb23a', ab: 'Pençe Darbesi', cd: 6, st: [4, 3, 2, 2], price: 300,
       tr: 'Pençeleri çok güçlü vurur.', d: 'Önündeki herkesi pençeyle fırlatır.' },
  k: { n: 'Geyik Böceği', r: 21, m: 1.3, acc: .85, hp: 1.1, hm: 1.2, reach: 2.0, col: '#6b3b1f', ab: 'Kıskaç', cd: 7, st: [4, 2, 4, 3], price: 350,
       tr: 'Geniş kıskaçlarıyla uzaktan vurur.', d: 'Önündeki rakibi yakalar, sersemletir ve büyük hasar verir.' },
  s: { n: 'Akrep', r: 17, m: .85, acc: 1.05, hp: 1, hm: .9, reach: 1.8, col: '#c58a2b', ab: 'Zehir', cd: 8, st: [3, 4, 2, 2], price: 450,
       tr: 'Kuyruğuyla zehirler.', d: '6 saniye boyunca vurduğu rakip zehirlenir ve yavaş yavaş can kaybeder.' },
  a: { n: 'Ateş Karıncası', r: 16, m: .8, acc: 1.15, hp: .9, hm: 1, reach: 1.5, col: '#b8421f', ab: 'Alev Çemberi', cd: 8, st: [2, 4, 3, 2], price: 500,
       tr: 'Küçük ama yakıcı.', d: 'Yere ateş çemberi bırakır, içindeki rakipler yanar.' },
  w: { n: 'Eşek Arısı', r: 15, m: .65, acc: 1.35, hp: 1, hm: .8, reach: 1.7, col: '#e3b52b', ab: 'Fırtına', cd: 7, st: [3, 5, 1, 1], price: 600,
       tr: 'En hızlı sokar, hamle beklemesi kısa.', d: 'Arka arkaya 3 çok hızlı hamle yapar.' },
  m: { n: 'Herkül Böceği', r: 27, m: 2.6, acc: .5, hp: 1.2, hm: 1.4, reach: 1.8, col: '#55623a', ab: 'Yer Sarsıntısı', cd: 9, st: [5, 1, 5, 5], price: 800,
       tr: 'En ağır ve en güçlü dev.', d: 'Yeri sarsar: çevresindeki herkes savrulur ve sersemler.' }
};
for (const k in BUG) BUG[k].sp = k;
const ORDER = ['g', 'u', 'd', 'o', 'p', 'k', 's', 'a', 'w', 'm'];

/* ---------- Alanlar (biyomlar) ---------- */
const ARENA = {
  k: { n: 'Kütük Ormanı', d: 'Kenarları kapalı, düşmek zor.', fall: 1, fr: 2.6, pull: 240, rim: 'closed', hole: .06, ev: {}, c0: '#4a2c14', c1: '#c18a50', ln: 'rgba(70,38,14,.35)', rimc: '#4a2c14' },
  c: { n: 'Çamur Deresi', d: 'Yapış yapış, eğim güçlü.', fall: 1, fr: 4.4, pull: 300, rim: 'closed', hole: .07, ev: { pit: .5 }, c0: '#1d1a0b', c1: '#6b5a2c', ln: 'rgba(0,0,0,.3)', rimc: '#3a2f14' },
  e: { n: 'Çöl Kumulları', d: 'Rüzgar ve ani kum çukurları.', fall: 2, fr: 3.4, pull: 200, rim: 'gaps', gaps: 2, gw: .55, hole: .08, ev: { pit: 1, wind: .7 }, c0: '#a8742c', c1: '#ecc77a', ln: 'rgba(120,80,30,.3)', rimc: '#8a5a22' },
  z: { n: 'Bataklık', d: 'Çamurlu su, ani çukurlar.', fall: 2, fr: 3.8, pull: 260, rim: 'gaps', gaps: 1, gw: .5, hole: .10, ev: { pit: 1.2 }, c0: '#1f3a20', c1: '#6f8a3c', ln: 'rgba(20,50,20,.35)', rimc: '#2a3a18' },
  b: { n: 'Buz Gölü', d: 'Çok kaygan, kenarda boşluklar.', fall: 2, fr: 1.2, pull: 170, rim: 'gaps', gaps: 3, gw: .7, hole: .1, ev: { wind: 1 }, c0: '#3d6f9c', c1: '#d4eefa', ln: 'rgba(255,255,255,.5)', rimc: '#7fb0d4' },
  m: { n: 'Kristal Mağara', d: 'Kaya sütunları ve çukurlar.', fall: 2, fr: 2.8, pull: 220, rim: 'closed', hole: .12, obstacles: 4, ev: { pit: 1 }, c0: '#1a1630', c1: '#5a4f86', ln: 'rgba(160,140,255,.25)', rimc: '#2b2447' },
  t: { n: 'Taş Arena', d: 'Düz ve kapalı, ama gök taşları düşer.', fall: 1, fr: 2.4, pull: 120, rim: 'closed', hole: 0, ev: { pit: 1.4, meteor: .8 }, c0: '#4a4a52', c1: '#a9a9b4', ln: 'rgba(0,0,0,.3)', rimc: '#2e2e36' },
  v: { n: 'Yanardağ', d: 'Lav fışkırır, gök taşları düşer.', fall: 3, fr: 2.6, pull: 280, rim: 'gaps', gaps: 2, gw: .8, hole: .16, ev: { geyser: 1.3, meteor: .7 }, c0: '#2a0f08', c1: '#7a2a14', ln: 'rgba(255,110,30,.35)', rimc: '#1a0a06' },
  y: { n: 'Gökyüzü Adası', d: 'Kenar açık, rüzgar güçlü. Düşmek çok kolay.', fall: 3, fr: 2.2, pull: 100, rim: 'open', hole: .07, ev: { wind: 1.5 }, c0: '#5d7a4a', c1: '#b8d68a', ln: 'rgba(255,255,255,.25)', rimc: '#6a5a3a' },
  u: { n: 'Uzay Taşı', d: 'Yer çekimi yok, çok kaygan, kenar açık.', fall: 3, fr: .8, pull: 0, rim: 'open', hole: 0, ev: { meteor: 1.2 }, c0: '#26263a', c1: '#6f7092', ln: 'rgba(180,200,255,.3)', rimc: '#15152a' }
};
const ORD = ['k', 'c', 'e', 'z', 'b', 'm', 't', 'v', 'y', 'u'];

/* ---------- 50 bölüm ---------- */
function rng(seed) { let s = seed * 9301 + 49297; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
function makeLevel(id) {
  const ch = (id - 1) / 5 | 0, j = (id - 1) % 5, tier = (id - 1) / 49, boss = j === 4, biome = ORD[ch], A = ARENA[biome], rnd = rng(id * 7 + 3);
  const pool = ORDER.slice(0, Math.min(10, 3 + ch)), total = Math.min(2 + ((id - 1) / 6 | 0) + (j >= 3 ? 1 : 0), 7), nw = boss ? 2 : id < 8 ? 1 : id < 25 ? 2 : 3;
  const pick = () => pool[Math.min(pool.length - 1, Math.floor(Math.pow(rnd(), .6) * pool.length))];
  const waves = [];
  for (let w = 0; w < nw; w++) {
    const list = [], cnt = Math.max(2, Math.round(total * (nw === 1 ? 1 : .7 + .3 * w / (nw - 1))));
    if (boss && w === nw - 1) { list.push({ sp: pool[Math.min(pool.length - 1, ch + 2)], boss: 1 }); for (let i = 0; i < Math.max(1, cnt - 3); i++) list.push({ sp: pick() }); }
    else for (let i = 0; i < cnt; i++) list.push({ sp: pick() });
    waves.push(list);
  }
  const species = [...new Set(waves.flat().map(e => e.sp))];
  return { id, ch, j, tier, boss, biome, name: A.n + (boss ? ' · Patron' : ''), title: (ch + 1) + '-' + (j + 1), waves, species, reward: 20 + id * 3,
    hole: id <= 2 ? 0 : A.hole * (.45 + .2 * j), gapN: A.rim === 'gaps' ? A.gaps : 0, gw: (A.gw || 0) + .04 * j, open: A.rim === 'open', obstacles: A.obstacles || 0, evm: .7 + .9 * tier };
}
const LEVELS = Array.from({ length: 50 }, (_, i) => makeLevel(i + 1));

/* Zorluk ve geliştirme ayarları (denge için tek yerden değiştirilir) */
const TUNE = { curve: 1.5, hp0: .35, hp1: .85, dm0: .22, dm1: .6, ac0: .45, ac1: .4, ag0: .3, ag1: .6 };
const UPG = { hp: .15, pw: .1, sp: .06, cd: .07 };
const clampUp = u => { const o = { hp: 0, pw: 0, sp: 0, cd: 0 }; if (u) for (const k in o) o[k] = Math.max(0, Math.min(5, u[k] | 0)); return o; };

function Game() {
  const G = { state: 'lobby', game: 'endless', mode: 'me', selA: 'k', arena: 'k', wave: 0, time: 0, roster: new Map(), bs: [], pups: [], zones: [], pits: [], mets: [], obs: [], gaps: [], open: false,
    wind: null, HR: 0, ev: [], mv: 0, lv: null, nw: 1, result: null };
  let uid = 0, pt = 3, clearT = 0, lastKey = '', evT = 8, cfg = null;
  const em = b => b.m * (b.arm > 0 ? 4 : 1) * (b.put > 0 && b.pu === 'k' ? 3 : 1);
  const hs = b => .4 + .6 * b.can / b.mc;
  const ps = b => .35 + .65 * b.can / b.mc;
  const ev = (...a) => G.ev.push(a);
  const banner = s => ev('bn', s);

  function mk(T, x, y, size) {
    size = size || 1; const mc = (60 + 40 * T.m) * (T.hm || 1);
    return { id: ++uid, x, y, vx: 0, vy: 0, r: T.r * K * size, m: T.m * (size > 1 ? 2.4 : 1), col: T.col, acc: T.acc, sp: T.sp, hp: T.hp, a: Math.random() * 6.28, cd: 0, dashT: 0, hornCd: 0, fall: 0, fs: 0, fe: 0, sc: 1,
      ph: Math.random() * 9, dead: false, can: mc, mc, hf: 0, arm: 0, fly: 0, sup: 0, pu: '', put: 0, abCd: 0, reach: T.reach, stun: 0, poi: 0, pdps: 0, pl: null, bn: 0, venom: 0, burst: 0, bt: 0, boss: size > 1 ? 1 : 0,
      cdm: 1, agg: 1, lh: null, pid: null, nm: '', ax: 0, ay: 0, tg: null, tt: 0, tx: 0, ty: 0 };
  }
  function chip(Y, d, src) {
    if (Y.fall) return; Y.can -= d; if (src) Y.lh = src;
    if (Y.can <= 0) { Y.can = 0; Y.fall = .001; Y.fe = 2; kill(Y); }
  }
  function kill(b) {
    const o = b.lh; if (b.pid || !o || !o.pid) return;
    const e = G.roster.get(o.pid); if (e) { const v = 100 * Math.max(1, G.wave); e.score += v; banner(e.nm + ' +' + v); }
  }
  function dmg(Y, d, src) {
    if (Y.arm > 0) d *= .3; if (Y.put > 0 && Y.pu === 'k') d *= .5;
    Y.hf = .25; ev('hurt', Y.pid || ''); chip(Y, d, src);
  }
  function hurt(X, Y, dx, dy, k) {
    const dot = Math.cos(Y.a) * dx + Math.sin(Y.a) * dy, m = dot < 0 ? 1 + .6 * dot : 1 + .5 * dot;
    dmg(Y, 2.5 * k * m, X);
    if (X.venom > 0 && !Y.fall) { Y.poi = 4; Y.pdps = 6; Y.pl = X; }
  }
  function tgt(b) {
    let c = G.bs.filter(o => o !== b && !o.fall && !o.dead);
    if (G.mode === 'me') c = c.filter(o => o.pid);
    else if (G.mode === 'ffa') { const e = c.filter(o => !o.pid); if (e.length) c = e; }
    if (!c.length) return null;
    if (G.mode === 'rnd') { if (!(b.tg && c.includes(b.tg) && G.time < b.tt)) { b.tg = c[Math.random() * c.length | 0]; b.tt = G.time + 3 + Math.random() * 2; } return b.tg; }
    return c.reduce((m, o) => Math.hypot(o.x - b.x, o.y - b.y) < Math.hypot(m.x - b.x, m.y - b.y) ? o : m);
  }
  const turn = (b, tg, dt, sp) => { const d = ((tg - b.a + Math.PI * 3) % (Math.PI * 2)) - Math.PI; b.a += d * Math.min(1, dt * sp); };
  const mix = (a, c, w) => Math.atan2(Math.sin(a) * (1 - w) + Math.sin(c) * w, Math.cos(a) * (1 - w) + Math.cos(c) * w);
  function inGap(an, m) { for (const q of G.gaps) { const d = ((an - q.a + Math.PI * 3) % (Math.PI * 2)) - Math.PI; if (Math.abs(d) < q.w / 2 + m) return true; } return false; }
  function push(o, x, y, p) { const dx = o.x - x, dy = o.y - y, d = Math.hypot(dx, dy) || 1; o.vx += dx / d * p / em(o); o.vy += dy / d * p / em(o); }

  function dash(b) {
    if (b.cd > 0 || b.fall || b.stun > 0) return;
    const h = hs(b); b.vx += Math.cos(b.a) * 720 * K * h; b.vy += Math.sin(b.a) * 720 * K * h;
    b.dashT = .28; b.cd = (b.pid ? (b.sp === 'w' ? .6 : 1.1) : 2.2 / b.agg); ev('dash');
  }
  function ability(b) {
    if (b.abCd > 0 || b.fall || b.stun > 0) return;
    b.abCd = BUG[b.sp].cd * (b.pid ? b.cdm : 1.7); ev('ab');
    const sp = b.sp, others = G.bs.filter(o => o !== b && !o.fall);
    if (sp === 'g') { b.sup = .6; b.dashT = .5; b.vx += Math.cos(b.a) * 1100 * K; b.vy += Math.sin(b.a) * 1100 * K; }
    else if (sp === 'p') {
      for (const o of others) { const dx = o.x - b.x, dy = o.y - b.y, d = Math.hypot(dx, dy) || 1; if ((dx * Math.cos(b.a) + dy * Math.sin(b.a)) / d < .5 || d > b.r * 6) continue; o.lh = b; push(o, b.x, b.y, 700 * K); }
      ev('fx', b.x, b.y, 2.4); ev('sh', 9);
    }
    else if (sp === 'u') b.fly = 1.6;
    else if (sp === 'o') G.zones.push({ x: b.x, y: b.y, l: 5, o: b.id, r: 75 * K, k: 'web' });
    else if (sp === 'd') b.arm = 2.5;
    else if (sp === 'k') {
      let best = null, bd = 1e9;
      for (const o of others) { const dx = o.x - b.x, dy = o.y - b.y, d = Math.hypot(dx, dy); if ((dx * Math.cos(b.a) + dy * Math.sin(b.a)) / (d || 1) > .6 && d < b.r * b.reach * 1.5 + o.r && d < bd) { bd = d; best = o; } }
      if (best) { const dd = (b.r + best.r) * 1.05; best.x = b.x + Math.cos(b.a) * dd; best.y = b.y + Math.sin(b.a) * dd; best.vx = best.vy = 0; best.stun = 1.3; best.lh = b; dmg(best, 9 * ps(b) * b.hp, b); ev('fx', best.x, best.y, 1.6, 1); ev('sh', 8); }
    }
    else if (sp === 's') b.venom = 6;
    else if (sp === 'a') G.zones.push({ x: b.x, y: b.y, l: 5, o: b.id, r: 80 * K, k: 'fire' });
    else if (sp === 'w') { b.burst = 3; b.bt = 0; }
    else if (sp === 'm') {
      for (const o of others) { const d = Math.hypot(o.x - b.x, o.y - b.y); if (d < b.r * 6.5) { o.lh = b; push(o, b.x, b.y, 900 * K); o.stun = Math.max(o.stun, .7); dmg(o, 3, b); } }
      ev('fx', b.x, b.y, 3.2, 1); ev('sh', 14);
    }
  }
  function blast(x, y, rad, p, d, src) {
    for (const o of G.bs) { if (o.fall) continue; const dist = Math.hypot(o.x - x, o.y - y); if (dist < rad + o.r) { if (o.fly <= 0) push(o, x, y, p * (1 - .5 * dist / (rad + o.r))); if (d) dmg(o, d, src); } }
    ev('fx', x, y, rad / 70, 1); ev('sh', 10);
  }

  /* ---------- Kurulum ---------- */
  G.addPlayer = (pid, nm, sp, up) => { if (!G.roster.has(pid)) G.roster.set(pid, { pid, nm: String(nm || 'Oyuncu').slice(0, 12), sp: BUG[sp] ? sp : 'g', up: clampUp(up), score: 0, coins: 0, b: null }); };
  G.setPlayer = (pid, nm, sp) => { const e = G.roster.get(pid); if (e) { if (nm) e.nm = String(nm).slice(0, 12); if (BUG[sp]) e.sp = sp; } };
  G.removePlayer = pid => { const e = G.roster.get(pid); if (e && e.b) e.b.dead = true; G.roster.delete(pid); };
  G.setInput = (pid, x, y) => { const e = G.roster.get(pid); if (e && e.b) { e.b.ax = Math.max(-1, Math.min(1, +x || 0)); e.b.ay = Math.max(-1, Math.min(1, +y || 0)); } };
  G.act = (pid, k) => { const e = G.roster.get(pid); if (!e || !e.b || G.state !== 'play') return; if (k === 'd') dash(e.b); else if (k === 'a') ability(e.b); };

  function spawnPlayer(e, i, n) {
    const ang = Math.PI / 2 + (n > 1 ? (i - (n - 1) / 2) * .6 : 0), rr = R * .62, b = mk(BUG[e.sp], Math.cos(ang) * rr, Math.sin(ang) * rr), u = e.up;
    b.mc *= 1 + UPG.hp * u.hp; b.can = b.mc; b.hp *= 1 + UPG.pw * u.pw; b.acc *= 1 + UPG.sp * u.sp; b.cdm = 1 - UPG.cd * u.cd;
    b.a = ang + Math.PI; b.pid = e.pid; b.nm = e.nm; b.ix = i; e.b = b; return b;
  }
  function setupArena() {
    const L = G.lv, A = ARENA[G.arena], tier = L ? L.tier : Math.min(1, G.wave / 25);
    if (L) { G.HR = L.hole * R; G.open = L.open; }
    else { G.HR = A.hole ? R * Math.min(.3, A.hole * (1 + .25 * Math.max(0, G.wave - 1))) : 0; G.open = A.rim === 'open'; }
    G.gaps = [];
    const gn = L ? L.gapN : A.rim === 'gaps' ? Math.max(1, A.gaps - ((G.wave - 1) >> 1)) : 0, gw = L ? L.gw : Math.max(.3, (A.gw || .6) - .05 * G.wave), o0 = Math.random() * 6.283;
    for (let i = 0; i < gn; i++) G.gaps.push({ a: o0 + i * 6.283 / gn, w: gw });
    G.obs = []; const on = L ? L.obstacles : A.obstacles || 0;
    for (let i = 0; i < on; i++) { const a = (i + Math.random() * .4) * 6.283 / on + .4, rr = R * (.3 + Math.random() * .16); G.obs.push({ x: Math.cos(a) * rr, y: Math.sin(a) * rr, r: 55 * K * (.8 + Math.random() * .5) }); }
    cfg = { ev: A.ev, evm: L ? L.evm : .8 + .6 * tier };
    G.pups = []; G.zones = []; G.pits = []; G.mets = []; G.wind = null; pt = 3; evT = 6 + Math.random() * 4;
  }
  function nextWave() {
    G.wave++; const L = G.lv;
    G.arena = L ? L.biome : ORD[(ORD.indexOf(G.selA) + G.wave - 1) % ORD.length];
    setupArena();
    const list = [...G.roster.values()], n = list.length, rr = R * .62, humans = [];
    list.forEach((e, i) => {
      let b = e.b; if (!b) b = spawnPlayer(e, i, n);
      const ang = Math.PI / 2 + (n > 1 ? (i - (n - 1) / 2) * .6 : 0);
      Object.assign(b, { x: Math.cos(ang) * rr, y: Math.sin(ang) * rr, vx: 0, vy: 0, a: ang + Math.PI, arm: 0, fly: 0, sup: 0, put: 0, pu: '', cd: 0, stun: 0, poi: 0, bn: 0, venom: 0, burst: 0,
        fall: 0, fs: 0, sc: 1, dead: false, fe: 0, nm: e.nm, ix: i, can: b.can <= 0 ? b.mc * .5 : Math.min(b.mc, b.can + b.mc * (L ? .3 : .35)) });
      humans.push(b);
    });
    G.bs = humans;
    let spec;
    if (L) spec = L.waves[G.wave - 1];
    else { const cnt = Math.min(1 + G.wave + (n > 1 ? 2 : 0), 9), pool = ORDER.slice(0, Math.min(10, 2 + G.wave)); spec = Array.from({ length: cnt }, () => ({ sp: pool[Math.random() * pool.length | 0] })); }
    const tier = L ? L.tier : Math.min(1, G.wave / 25), cnt = spec.length;
    spec.forEach((s, i) => {
      const an = Math.PI / 2 + .7 + i * (Math.PI * 2 - 1.4) / Math.max(1, cnt - 1), T = BUG[s.sp], e = mk(T, Math.cos(an) * rr, Math.sin(an) * rr, s.boss ? 1.55 : 1), tn = Math.pow(tier, TUNE.curve);
      e.mc *= (TUNE.hp0 + TUNE.hp1 * tn) * (s.boss ? 3 : 1); e.can = e.mc; e.hp *= (TUNE.dm0 + TUNE.dm1 * tn) * (s.boss ? 1.25 : 1); e.acc *= (TUNE.ac0 + TUNE.ac1 * tn) * (s.boss ? .85 : 1); e.agg = TUNE.ag0 + TUNE.ag1 * tn;
      e.a = an + Math.PI; e.nm = s.boss ? 'PATRON' : ''; G.bs.push(e);
    });
    banner(L ? ('Bölüm ' + L.title + ' · Dalga ' + G.wave + '/' + G.nw) : ('Dalga ' + G.wave + ' · ' + ARENA[G.arena].n)); ev('wave');
  }
  G.start = (o = {}) => {
    if (['me', 'ffa', 'rnd'].includes(o.mode)) G.mode = o.mode;
    if (ARENA[o.arena]) G.selA = o.arena;
    G.lv = null; G.nw = 1; G.game = 'endless'; G.result = null;
    if (o.game === 'camp' && LEVELS[(o.level | 0) - 1]) { G.lv = LEVELS[o.level - 1]; G.game = 'camp'; G.mode = 'me'; G.nw = G.lv.waves.length; }
    for (const e of G.roster.values()) { e.score = 0; e.coins = 0; e.b = null; }
    G.wave = 0; G.time = 0; G.state = 'play'; nextWave();
  };

  /* ---------- Olaylar ---------- */
  function addPit() {
    const a = Math.random() * 6.283, rr = R * (.2 + Math.random() * .55);
    G.pits.push({ x: Math.cos(a) * rr, y: Math.sin(a) * rr, r: (55 + Math.random() * 35) * K, w: 1.6, l: 7 });
  }
  function trigger(kind) {
    const alive = G.bs.filter(b => !b.fall), near = () => { const t = alive[Math.random() * alive.length | 0] || { x: 0, y: 0 }, a = Math.random() * 6.283, d = Math.random() * 180; return [t.x + Math.cos(a) * d, t.y + Math.sin(a) * d]; };
    if (kind === 'pit') { addPit(); if (Math.random() < .4) addPit(); }
    else if (kind === 'meteor') { for (let i = 0; i < 1 + (Math.random() < .5); i++) { const [x, y] = near(); G.mets.push({ x, y, t: 1.5, r: 120 * K, k: 'm' }); } }
    else if (kind === 'geyser') { for (let i = 0; i < 3; i++) { const a = Math.random() * 6.283, rr = R * (.25 + Math.random() * .5); G.mets.push({ x: Math.cos(a) * rr, y: Math.sin(a) * rr, t: 1.3 + i * .2, r: 100 * K, k: 'g' }); } }
    else if (kind === 'wind') G.wind = { a: Math.random() * 6.283, f: 380 * K, t: 4.5 };
    ev('evt', kind);
  }
  function eventsTick(dt) {
    const e = cfg.ev; if (!e) return; evT -= dt; if (evT > 0) return;
    evT = (7 + Math.random() * 6) / cfg.evm;
    const keys = Object.keys(e); if (!keys.length) return;
    let tot = 0; for (const k of keys) tot += e[k]; let r = Math.random() * tot, pick = keys[0];
    for (const k of keys) { r -= e[k]; if (r <= 0) { pick = k; break; } }
    trigger(pick);
  }

  /* ---------- Adım ---------- */
  G.step = function (dt) {
    if (G.state !== 'play') return;
    G.time += dt; const A = ARENA[G.arena], HR = G.HR, camp = G.game === 'camp';
    eventsTick(dt);
    pt -= dt;
    if (pt <= 0) {
      if (G.pups.length < 2) {
        const w = { h: 2, g: 2, k: 2, c: 2, b: 1.2, f: 1.2, j: camp ? 2.5 : 0 }; let tot = 0; for (const k in w) tot += w[k]; let r = Math.random() * tot, kind = 'h';
        for (const k in w) { r -= w[k]; if (r <= 0) { kind = k; break; } }
        const an = Math.random() * 6.283, rr = G.HR * 1.7 + Math.random() * (R * .72 - G.HR * 1.7); G.pups.push({ x: Math.cos(an) * rr, y: Math.sin(an) * rr, k: kind, l: 12 });
      }
      pt = 6 + Math.random() * 3;
    }
    for (const u of G.pups) u.l -= dt;
    for (const w of G.zones) w.l -= dt; G.zones = G.zones.filter(w => w.l > 0);
    for (const p of G.pits) { if (p.w > 0) p.w -= dt; else p.l -= dt; } G.pits = G.pits.filter(p => p.l > 0);
    for (const m of G.mets) { m.t -= dt; if (m.t <= 0) { m.done = 1; blast(m.x, m.y, m.r, 900 * K, m.k === 'g' ? 5 : 7, null); if (m.k === 'g') G.zones.push({ x: m.x, y: m.y, l: 2.5, o: 0, r: m.r * .8, k: 'fire' }); } }
    G.mets = G.mets.filter(m => !m.done);
    if (G.wind) { G.wind.t -= dt; if (G.wind.t <= 0) G.wind = null; }
    for (const b of G.bs) {
      b.cd -= dt; b.dashT -= dt; b.hornCd -= dt; b.arm -= dt; b.fly -= dt; b.sup -= dt; b.put -= dt; b.abCd -= dt; b.hf -= dt; b.stun -= dt; b.venom -= dt; b.bn -= dt;
      if (b.fall > 0) {
        if (!b.fs) { b.fs = 1; ev('fall', Math.round(b.x), Math.round(b.y), b.pid || ''); }
        b.fall += dt; b.sc = Math.max(0, 1 - b.fall * 1.5);
        if (b.fe === 3) { b.x += (b.tx - b.x) * dt * 6; b.y += (b.ty - b.y) * dt * 6; }
        else { const kk = b.fe === 2 ? 0 : b.fe ? -1.2 : 5; b.x += (0 - b.x) * dt * kk; b.y += (0 - b.y) * dt * kk; }
        if (b.fall > .7) b.dead = true; continue;
      }
      if (b.poi > 0) { b.poi -= dt; chip(b, b.pdps * dt, b.pl); if (b.fall) continue; }
      if (b.burst > 0) { b.bt -= dt; if (b.bt <= 0) { b.burst--; b.bt = .22; b.dashT = .25; b.vx += Math.cos(b.a) * 760 * K; b.vy += Math.sin(b.a) * 760 * K; ev('dash'); } }
      let dx = 0, dy = 0, T = null; const ce = Math.hypot(b.x, b.y), stunned = b.stun > 0;
      if (b.pid) {
        if (!stunned) { dx = b.ax; dy = b.ay; const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; } if (l > .1) turn(b, Math.atan2(dy, dx), dt, 12); }
      } else if (!stunned && (T = tgt(b))) {
        let an = Math.atan2(T.y - b.y, T.x - b.x) + Math.sin(G.time * 2 + b.id) * .45;
        if (HR > 0 && ce < HR * 2.4) { const w = Math.min(1, (HR * 2.4 - ce) / (HR * 1.2)); an = mix(an, Math.atan2(b.y, b.x), w); }
        if (ce > R * .6 && (G.open || inGap(Math.atan2(b.y, b.x), .25))) { const w = Math.min(1, (ce - R * .6) / (R * .25)); an = mix(an, Math.atan2(-b.y, -b.x), w); }
        for (const p of G.pits) { const pd = Math.hypot(p.x - b.x, p.y - b.y); if (pd < p.r * 2) an = mix(an, Math.atan2(b.y - p.y, b.x - p.x), Math.min(1, (p.r * 2 - pd) / p.r)); }
        for (const q of G.obs) { const pd = Math.hypot(q.x - b.x, q.y - b.y); if (pd < q.r + b.r * 2.5) an = mix(an, Math.atan2(b.y - q.y, b.x - q.x), .7); }
        dx = Math.cos(an); dy = Math.sin(an); turn(b, an, dt, 7);
        const dp = Math.hypot(T.x - b.x, T.y - b.y), safe = ce > HR * 2.6 && !(ce > R * .72 && (G.open || inGap(Math.atan2(b.y, b.x), .3)));
        if (dp < b.r * 5 && b.cd <= 0 && Math.random() < dt * 1.6 * b.agg && safe) dash(b);
        if (b.abCd <= 0 && dp < b.r * 7 && Math.random() < dt * .5 * b.agg) ability(b);
      }
      const acc = 900 * K * b.acc * hs(b) * (A.fr / 2.6) * (b.put > 0 && b.pu === 'h' ? 1.7 : 1);
      b.vx += dx * acc * dt; b.vy += dy * acc * dt;
      if (b.fly <= 0 && ce > 1 && A.pull) { const pf = A.pull * K * (G.lv ? .55 + .6 * G.lv.tier : 1) * (.4 + .6 * ce / R); b.vx -= b.x / ce * pf * dt; b.vy -= b.y / ce * pf * dt; }
      if (G.wind) { const f = G.wind.f / Math.sqrt(b.m) * (b.fly > 0 ? 1.6 : 1); b.vx += Math.cos(G.wind.a) * f * dt; b.vy += Math.sin(G.wind.a) * f * dt; }
      let fk = A.fr;
      for (const w of G.zones) {
        const inside = Math.hypot(b.x - w.x, b.y - w.y) < w.r;
        if (w.k === 'web' && inside && b.fly <= 0 && w.o !== b.id) fk += 5;
        if (w.k === 'fire' && inside && b.fly <= 0 && w.o !== b.id) { b.bn = .4; const own = G.bs.find(o => o.id === w.o); chip(b, 9 * dt, own || null); if (b.fall) break; }
      }
      if (b.fall) continue;
      const fr = Math.exp(-fk * dt); b.vx *= fr; b.vy *= fr;
      b.x += b.vx * dt; b.y += b.vy * dt;
      for (const q of G.obs) { if (b.fly > 0) break; const ox = b.x - q.x, oy = b.y - q.y, od = Math.hypot(ox, oy), lim2 = q.r + b.r * .7; if (od < lim2 && od > 0) { const nx = ox / od, ny = oy / od; b.x = q.x + nx * lim2; b.y = q.y + ny * lim2; const vn = b.vx * nx + b.vy * ny; if (vn < 0) { b.vx -= 1.6 * vn * nx; b.vy -= 1.6 * vn * ny; } } }
      const dc = Math.hypot(b.x, b.y), lim = R - b.r * .7;
      if (G.open) { if (dc > R + b.r * .2 && b.fly <= 0) { b.fall = .001; b.fe = 1; kill(b); } }
      else if (dc > lim) {
        if (inGap(Math.atan2(b.y, b.x), 0)) { if (dc > R + b.r * .2 && b.fly <= 0) { b.fall = .001; b.fe = 1; kill(b); } }
        else { const nx = b.x / dc, ny = b.y / dc; b.x = nx * lim; b.y = ny * lim; const vn = b.vx * nx + b.vy * ny; if (vn > 0) { b.vx -= 1.5 * vn * nx; b.vy -= 1.5 * vn * ny; } }
      }
      if (b.fly <= 0 && dc < HR) { b.fall = .001; kill(b); }
      if (b.fly <= 0 && !b.fall) for (const p of G.pits) if (p.w <= 0 && Math.hypot(b.x - p.x, b.y - p.y) < p.r * .85) { b.fall = .001; b.fe = 3; b.tx = p.x; b.ty = p.y; kill(b); break; }
      for (const u of G.pups) if (u.l > 0 && !b.fall && Math.hypot(u.x - b.x, u.y - b.y) < b.r + 14 * K) {
        u.l = 0; ev('pk', b.pid || '');
        if (u.k === 'c') b.can = Math.min(b.mc, b.can + b.mc * .4);
        else if (u.k === 'b') blast(b.x, b.y, 150 * K, 800 * K, 4, b);
        else if (u.k === 'f') { for (const o of G.bs) if (o !== b && !o.fall) o.stun = Math.max(o.stun, 1.6); }
        else if (u.k === 'j') { const e = b.pid && G.roster.get(b.pid); if (e) e.coins += 10; }
        else { b.pu = u.k; b.put = 5; }
        if (b.pid) banner(b.nm + ' ' + ({ h: '⚡ Hız', g: '💪 Güç', k: '🛡️ Kalkan', c: '❤ Can', b: '💣 Bomba', f: '❄ Dondurma', j: '🪙 +10' })[u.k]);
      }
    }
    G.pups = G.pups.filter(u => u.l > 0);
    const bs = G.bs;
    for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) {
      const Aa = bs[i], Bb = bs[j];
      if (Aa.fall || Bb.fall || Aa.fly > 0 || Bb.fly > 0) continue;
      let nx = Bb.x - Aa.x, ny = Bb.y - Aa.y; const d = Math.hypot(nx, ny), rs = Aa.r + Bb.r;
      if (d === 0) continue;
      nx /= d; ny /= d;
      for (const [X, Y, s] of [[Aa, Bb, 1], [Bb, Aa, -1]]) {
        if (X.hornCd > 0 || X.stun > 0 || d > X.r * X.reach + Y.r * .6) continue;
        if (Math.cos(X.a) * nx * s + Math.sin(X.a) * ny * s < .57) continue;
        const str = X.hp * ps(X) * (X.dashT > 0 ? 2.4 : 1) * (X.put > 0 && X.pu === 'g' ? 1.8 : 1) * (X.sup > 0 ? 1.8 : 1);
        const pw = 240 * K * str / em(Y);
        Y.vx += nx * s * pw; Y.vy += ny * s * pw; X.vx -= nx * s * 70 * K; X.vy -= ny * s * 70 * K;
        X.hornCd = .4; hurt(X, Y, nx * s, ny * s, str);
        ev('fx', (Aa.x + Bb.x) / 2, (Aa.y + Bb.y) / 2, 1, X.dashT > 0 ? 1 : 0); ev('sh', X.dashT > 0 ? 9 : 4);
      }
      if (d >= rs) continue;
      const ma = em(Aa), mb = em(Bb), ov = rs - d, ms = ma + mb;
      Aa.x -= nx * ov * mb / ms; Aa.y -= ny * ov * mb / ms; Bb.x += nx * ov * ma / ms; Bb.y += ny * ov * ma / ms;
      const rel = (Bb.vx - Aa.vx) * nx + (Bb.vy - Aa.vy) * ny;
      if (rel < 0) { const jj = -1.8 * rel / (1 / ma + 1 / mb); Aa.vx -= jj * nx / ma; Aa.vy -= jj * ny / ma; Bb.vx += jj * nx / mb; Bb.vy += jj * ny / mb; }
    }
    G.bs = G.bs.filter(b => !b.dead || b.pid);
    const humans = G.bs.filter(b => b.pid);
    if (humans.length && humans.every(b => b.dead)) { G.state = 'over'; ev('over'); return; }
    if (G.bs.every(b => b.pid) && humans.some(b => !b.fall)) {
      clearT += dt;
      if (clearT > 1.2) {
        clearT = 0;
        if (G.lv && G.wave >= G.nw) {
          const me = humans.find(b => !b.dead), ratio = me ? me.can / me.mc : 0, stars = ratio >= .7 ? 3 : ratio >= .35 ? 2 : 1, coins = Math.round(G.lv.reward * (1 + .25 * (stars - 1)));
          const e = [...G.roster.values()][0]; G.result = { win: 1, stars, coins, jeton: e ? e.coins : 0, level: G.lv.id };
          G.state = 'won'; ev('won', stars, coins); return;
        }
        nextWave();
      }
    } else clearT = 0;
    const key = G.bs.map(b => b.id).join(); if (key !== lastKey) { lastKey = key; G.mv++; }
  };

  G.meta = () => G.bs.map(b => [b.id, b.sp, b.col, Math.round(b.r), b.nm, b.pid || '', b.ix || 0, b.boss ? 1 : 0]);
  G.snap = () => ({
    s: G.state, w: G.wave, h: Math.round(G.HR), ar: G.arena, op: G.open ? 1 : 0, lv: G.lv ? G.lv.id : 0, nw: G.nw, en: G.bs.filter(b => !b.pid && !b.fall).length,
    g: G.gaps.map(q => [+q.a.toFixed(2), +q.w.toFixed(2)]),
    u: G.pups.map(u => [Math.round(u.x), Math.round(u.y), u.k]),
    zn: G.zones.map(w => [Math.round(w.x), Math.round(w.y), Math.round(w.r), +w.l.toFixed(1), w.k === 'fire' ? 1 : 0]),
    pt: G.pits.map(p => [Math.round(p.x), Math.round(p.y), Math.round(p.r), p.w > 0 ? 1 : 0, +Math.min(p.l, 2).toFixed(1)]),
    mt: G.mets.map(m => [Math.round(m.x), Math.round(m.y), +m.t.toFixed(2), Math.round(m.r), m.k === 'g' ? 1 : 0]),
    ob: G.obs.map(q => [Math.round(q.x), Math.round(q.y), Math.round(q.r)]),
    wd: G.wind ? [+G.wind.a.toFixed(2), +G.wind.t.toFixed(1)] : null,
    b: G.bs.map(b => [b.id, Math.round(b.x), Math.round(b.y), +b.a.toFixed(2), Math.round(b.vx), Math.round(b.vy), Math.round(100 * b.can / b.mc),
      b.fall > 0 ? 1 : 0, b.fly > 0 ? 1 : 0, b.arm > 0 ? 1 : 0, b.put > 0 ? b.pu : '', b.dashT > 0 ? 1 : 0, b.hf > 0 ? 1 : 0, +b.sc.toFixed(2), Math.ceil(Math.max(0, b.abCd)), +Math.max(0, b.cd).toFixed(1),
      (b.stun > 0 ? 1 : 0) | (b.poi > 0 ? 2 : 0) | (b.bn > 0 ? 4 : 0) | (b.venom > 0 ? 8 : 0)]),
    sc: [...G.roster.values()].map(e => [e.pid, e.nm, e.score, e.coins]),
    res: G.result,
    ev: G.ev.splice(0)
  });
  return G;
}

const api = { UPG, TUNE, Game, BUG, ARENA, ORD, ORDER, LEVELS, makeLevel, K, R };
root.Sim = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
