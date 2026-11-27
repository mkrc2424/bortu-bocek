/* Börtü Böcek - istemci. Kampanya (50 bölüm), sonsuz mod ve online. */
(() => {
'use strict';
const { BUG, ARENA, LEVELS, ORD, ORDER, UPG } = Sim;
const $ = id => document.getElementById(id);
const cv = $('c'), ctx = cv.getContext('2d');
let W, H, dpr, cx, cy, k;
function fit() { dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; k = Math.min(W, H * .9) * .47 / 1000; cx = W / 2; cy = H * (H > W * 1.2 ? .45 : .53); }
addEventListener('resize', fit); fit();
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

/* ---------- Kayıt: jeton, böcekler, geliştirmeler, bölüm ilerlemesi ---------- */
const UPN = { hp: ['Can', '❤'], pw: ['Güç', '💪'], sp: ['Hız', '⚡'], cd: ['Yetenek hızı', '⏱'] }, UPCOST = [60, 110, 170, 250, 350];
let sv = { coins: 60, owned: { g: 1, u: 1 }, up: {}, unlocked: 1, stars: {}, sel: 'g' };
try { const o = JSON.parse(localStorage.getItem('bb_save') || 'null'); if (o && typeof o === 'object') { sv = Object.assign(sv, o); sv.owned = Object.assign({ g: 1, u: 1 }, o.owned || {}); } } catch (e) {}
if (!BUG[sv.sel] || !sv.owned[sv.sel]) sv.sel = 'g';
const persist = () => { try { localStorage.setItem('bb_save', JSON.stringify(sv)); } catch (e) {} };
const upOf = sp => Object.assign({ hp: 0, pw: 0, sp: 0, cd: 0 }, sv.up[sp] || {});
const starsTxt = (n, m = 3) => '★'.repeat(n) + '☆'.repeat(m - n);

/* ---------- Durum ---------- */
const ui = { kind: 'camp', arena: 'k', mode: 'me', info: '', lv: Math.min(50, sv.unlocked), hi: null };
let phase = 'menu', L = null, ws = null, myPid = '', inRoom = false, lobby = null, isHost = false, curLevel = 1, sheetKind = '';
let rooms = [], meta = new Map(), metaVer = -1, buf = [], shake = 0, fx = [], phases = new Map(), lastT = performance.now(), T = 0, acc = 0, bannerT = 0;
let sentIn = '', sentAt = 0, lastView = null, resDone = false;
const keys = {}; let joy = null; const icons = {};

const KINDS = { camp: { n: 'Kampanya', e: '🗺️' }, endless: { n: 'Sonsuz', e: '♾️' }, online: { n: 'Online', e: '🌐' } };
const MODES = { me: { n: 'Hepsi bana', e: '🎯', d: 'Tüm düşmanlar sana saldırır.' }, ffa: { n: 'Kendi aralarında', e: '⚔️', d: 'Düşmanlar birbirleriyle savaşır.' }, rnd: { n: 'Rastgele', e: '🎲', d: 'Herkes rastgele birini hedef alır.' } };
const FALL = ['', 'Düşme riski: düşük', 'Düşme riski: orta', 'Düşme riski: yüksek'];

/* ---------- Ses / müzik düğmeleri ---------- */
['pointerdown', 'keydown', 'touchstart'].forEach(n => addEventListener(n, () => Snd.init(), { passive: true }));
const sndIcon = () => { $('sndBtn').textContent = Snd.on ? '🔊' : '🔇'; }, musIcon = () => { $('musBtn').textContent = Music.on ? '🎵' : '🔕'; };
$('sndBtn').onclick = () => { Snd.toggle(); sndIcon(); }; $('musBtn').onclick = () => { Music.toggle(); musIcon(); }; sndIcon(); musIcon();
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if (e.code === 'KeyM') { Music.toggle(); musIcon(); } if (e.code === 'KeyN') { Snd.toggle(); sndIcon(); } });

/* ---------- Menü ---------- */
const name = () => ($('nick').value || 'Oyuncu').trim().slice(0, 12);
try { const v = JSON.parse(localStorage.getItem('bb_ui') || '{}'); if (ARENA[v.arena]) ui.arena = v.arena; if (MODES[v.mode]) ui.mode = v.mode; if (KINDS[v.kind]) ui.kind = v.kind; if (typeof v.nick === 'string') $('nick').value = v.nick.slice(0, 12); } catch (e) {}
const saveUi = () => { try { localStorage.setItem('bb_ui', JSON.stringify({ arena: ui.arena, mode: ui.mode, kind: ui.kind, nick: $('nick').value })); } catch (e) {} };
$('nick').addEventListener('input', () => { saveUi(); if (inRoom) send({ t: 'me', nm: name(), sp: sv.sel }); });
const bi = id => `<img src="${icons[id] || (icons[id] = (window.R3 && R3.ready ? R3.preview(id) : previewImg(id)))}" alt="">`;
const sw = v => `<i class="sw" style="background:radial-gradient(circle,${v.c0},${v.c1})"></i>`;
const em = v => `<span class="em">${v.e}</span>`;
const nextLv = () => Math.min(50, sv.unlocked);
window.addEventListener('r3ready', () => { for (const x in icons) delete icons[x]; menu(); if (sheetKind) drawSheet(); });

function menu() {
  $('coins').textContent = '🪙 ' + sv.coins;
  const resMode = phase === 'over' && $('res').dataset.on === '1';
  $('main').hidden = resMode; $('res').hidden = !resMode;
  if (resMode) return;
  $('pm').innerHTML = Object.entries(KINDS).map(([id, v]) => `<button class="cd${id === ui.kind ? ' on' : ''}" data-p="${id}">${em(v)}<b>${v.n}</b></button>`).join('');
  const bg = BUG[sv.sel], ar = ARENA[ui.arena], md = MODES[ui.mode], camp = ui.kind === 'camp';
  const sb = (key, ico, lab, val) => `<button class="sb" data-s="${key}">${ico}<b>${lab}</b><small>${val}</small></button>`;
  $('sel').innerHTML = sb('b', bi(sv.sel), 'Böcek', bg.n) + (camp ? sb('l', '<span class="em">🗺️</span>', 'Bölüm', ui.lv + ' / 50') : sb('a', sw(ar), 'Alan', ar.n) + sb('m', em(md), 'Savaş', md.n));
  const on = ui.kind === 'online';
  $('on').style.display = on && !inRoom ? '' : 'none';
  $('li').style.display = on && inRoom ? '' : 'none';
  $('lv').style.display = on && inRoom ? '' : 'none';
  $('go').style.display = !on || (inRoom && isHost) ? '' : 'none';
  $('go').textContent = camp ? 'Başla · Bölüm ' + ui.lv : 'Başla';
  if (on && inRoom && lobby) $('li').textContent = 'Oda ' + lobby.room.toUpperCase() + ' · ' + lobby.players.map(p => p.nm).join(', ') + (isHost ? '' : ' · bekleniyor');
  if (on && !inRoom) renderRooms();
  $('st').textContent = ui.info || '';
}
$('pm').addEventListener('click', e => {
  const c = e.target.closest('.cd'); if (!c || inRoom) return;
  ui.kind = c.dataset.p; ui.info = ''; saveUi();
  if (ui.kind === 'online') connect(() => send({ t: 'list' }));
  menu();
});
$('sel').addEventListener('click', e => { const b = e.target.closest('.sb'); if (b) openSheet(b.dataset.s); });
$('rl').addEventListener('click', e => { const rb = e.target.closest('.room'); if (rb && !rb.disabled) join(rb.dataset.r, false); });

/* ---------- Açılır pencereler: böcek, alan, savaş şekli, bölümler ---------- */
const stat = (n, v) => `<div class="stat"><span>${n}</span><b>${starsTxt(v, 5)}</b></div>`;
function drawSheet() {
  const kd = sheetKind, B = $('shB'), D = $('shD'), A = $('shA'); D.innerHTML = ''; A.innerHTML = '';
  $('shT').textContent = { b: 'Böcekler', a: 'Alan', m: 'Savaş şekli', l: 'Bölümler' }[kd];
  if (kd === 'b') {
    const hi = ui.hi && BUG[ui.hi] ? ui.hi : sv.sel;
    B.innerHTML = ORDER.map(id => `<button class="cd${id === hi ? ' on' : ''}${sv.owned[id] ? '' : ' lock'}" data-v="${id}">${bi(id)}<b>${BUG[id].n}</b><small>${sv.owned[id] ? (id === sv.sel ? '✓ seçili' : '') : '🔒 ' + BUG[id].price}</small></button>`).join('');
    const b = BUG[hi], own = !!sv.owned[hi], u = upOf(hi);
    let h = `<h3>${esc(b.n)}</h3><p>${esc(b.tr)}</p><div class="stats">${stat('Güç', b.st[0])}${stat('Hız', b.st[1])}${stat('Can', b.st[2])}${stat('Ağırlık', b.st[3])}</div><p><b>Yetenek: ${esc(b.ab)}</b><br>${esc(b.d)}</p>`;
    if (own) {
      h += '<div class="ups">' + ['hp', 'pw', 'sp', 'cd'].map(t => { const lv = u[t], cost = UPCOST[lv]; return `<div class="up"><span>${UPN[t][1]} ${UPN[t][0]}</span><i class="pips">${'●'.repeat(lv)}${'○'.repeat(5 - lv)}</i><button class="mini" data-u="${t}"${lv >= 5 || sv.coins < cost ? ' disabled' : ''}>${lv >= 5 ? 'En üst' : '+ 🪙' + cost}</button></div>`; }).join('') + `<p class="hint2">Her seviye: can +%${UPG.hp * 100 | 0}, güç +%${UPG.pw * 100 | 0}, hız +%${UPG.sp * 100 | 0}, yetenek beklemesi -%${UPG.cd * 100 | 0}. Geliştirmeler Kampanya ve Sonsuz modda geçerlidir, online'da herkes eşit başlar.</p></div>`;
      A.innerHTML = hi === sv.sel ? '<span class="ok">✓ Seçili böcek</span>' : `<button class="mini" data-a="pick">Bu böceği seç</button>`;
    } else A.innerHTML = `<button class="mini" data-a="buy"${sv.coins < b.price ? ' disabled' : ''}>Satın al · 🪙 ${b.price}</button>${sv.coins < b.price ? '<span class="hint2">Yetersiz jeton</span>' : ''}`;
    D.innerHTML = h;
  } else if (kd === 'a') {
    const hi = ui.hi && ARENA[ui.hi] ? ui.hi : ui.arena;
    B.innerHTML = ORD.map(id => `<button class="cd${id === hi ? ' on' : ''}" data-v="${id}">${sw(ARENA[id])}<b>${ARENA[id].n}</b></button>`).join('');
    const a = ARENA[hi]; D.innerHTML = `<h3>${esc(a.n)}</h3><p>${esc(a.d)}</p><p><b>${FALL[a.fall]}</b> ${'●'.repeat(a.fall)}${'○'.repeat(3 - a.fall)}</p>`;
    A.innerHTML = hi === ui.arena ? '<span class="ok">✓ Seçili</span>' : '<button class="mini" data-a="pick">Seç</button>';
  } else if (kd === 'm') {
    const hi = ui.hi && MODES[ui.hi] ? ui.hi : ui.mode;
    B.innerHTML = Object.entries(MODES).map(([id, v]) => `<button class="cd${id === hi ? ' on' : ''}" data-v="${id}">${em(v)}<b>${v.n}</b></button>`).join('');
    D.innerHTML = `<h3>${esc(MODES[hi].n)}</h3><p>${esc(MODES[hi].d)}</p>`; A.innerHTML = hi === ui.mode ? '<span class="ok">✓ Seçili</span>' : '<button class="mini" data-a="pick">Seç</button>';
  } else if (kd === 'l') {
    const hi = ui.hi | 0 || ui.lv, lv = LEVELS[hi - 1];
    B.innerHTML = ORD.map((bio, ch) => `<div class="chap"><div class="chh">${sw(ARENA[bio])}<span>${ch + 1}. ${ARENA[bio].n}</span><small>${'●'.repeat(ARENA[bio].fall)}${'○'.repeat(3 - ARENA[bio].fall)}</small></div><div class="lvrow">${[0, 1, 2, 3, 4].map(j => { const id = ch * 5 + j + 1, st = sv.stars[id] | 0, lock = id > sv.unlocked; return `<button class="lvb${id === hi ? ' on' : ''}${lock ? ' lock' : ''}${j === 4 ? ' boss' : ''}" data-v="${id}"><b>${j === 4 ? '👑' : id}</b><small>${lock ? '🔒' : starsTxt(st)}</small></button>`; }).join('')}</div></div>`).join('');
    const ar = ARENA[lv.biome], waves = lv.waves.map((w, i) => `Dalga ${i + 1}: ` + w.map(e => (e.boss ? '👑' : '') + BUG[e.sp].n).join(', ')).join('<br>');
    D.innerHTML = `<h3>Bölüm ${lv.title} · ${esc(lv.name)}</h3><p>${FALL[ar.fall]} ${'●'.repeat(ar.fall)}${'○'.repeat(3 - ar.fall)} · Ödül: 🪙 ${lv.reward}+</p><div class="foes">${lv.species.map(bi).join('')}</div><p class="hint2">${waves}</p>`;
    A.innerHTML = hi > sv.unlocked ? '<span class="hint2">Önceki bölümü bitirince açılır</span>' : `<button class="mini" data-a="play">▶ Bölüm ${lv.title} · Başla</button>`;
    ui.hi = hi;
  }
}
function openSheet(kd) { sheetKind = kd; ui.hi = kd === 'l' ? ui.lv : kd === 'b' ? sv.sel : kd === 'a' ? ui.arena : ui.mode; drawSheet(); $('sheet').hidden = false; if (kd === 'l') setTimeout(() => { const o = $('shB').querySelector('.lvb.on'); if (o) o.scrollIntoView({ block: 'center' }); }, 30); }
$('shB').addEventListener('click', e => { const c = e.target.closest('[data-v]'); if (!c) return; ui.hi = sheetKind === 'l' ? +c.dataset.v : c.dataset.v; drawSheet(); });
$('shA').addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a, hi = ui.hi;
  if (a === 'buy') { const c = BUG[hi]; if (sv.coins >= c.price) { sv.coins -= c.price; sv.owned[hi] = 1; sv.sel = hi; persist(); Snd.play('pk'); } }
  else if (a === 'pick') { if (sheetKind === 'b') sv.sel = hi; else if (sheetKind === 'a') ui.arena = hi; else if (sheetKind === 'm') ui.mode = hi; persist(); saveUi(); if (sheetKind !== 'b') { $('sheet').hidden = true; sheetKind = ''; } if (inRoom && sheetKind === 'b') send({ t: 'me', nm: name(), sp: sv.sel }); }
  else if (a === 'play') { ui.lv = hi; $('sheet').hidden = true; sheetKind = ''; startCampaign(hi); return; }
  if (sheetKind) drawSheet(); menu();
});
$('shD').addEventListener('click', e => {
  const b = e.target.closest('[data-u]'); if (!b || b.disabled) return; const t = b.dataset.u, sp = ui.hi, u = upOf(sp), cost = UPCOST[u[t]];
  if (u[t] >= 5 || sv.coins < cost) return; sv.coins -= cost; u[t]++; sv.up[sp] = u; persist(); Snd.play('pk'); drawSheet(); menu();
});
$('shX').onclick = () => { $('sheet').hidden = true; sheetKind = ''; menu(); };

/* ---------- Bilgi ---------- */
function buildInfo() {
  const L1 = a => '<ul>' + a.map(x => '<li>' + x + '</li>').join('') + '</ul>';
  $('infoBody').innerHTML =
    '<h3>Nasıl oynanır</h3>' + L1(['Hareket: WASD / ok tuşları ya da ekranda parmağını sürükle.', 'Hamle: Boşluk ya da Hamle düğmesi. Hızlı atılış, daha çok hasar verir.', 'Yetenek: E / Shift ya da mor düğme. Her böceğin yeteneği farklı.',
      'Rakipleri deliklere, çukurlara ve kenardan düşür. Eğim seni de çeker.', 'Can: arkadan ve yandan gelen darbe çok, önden az hasar verir. Canın azaldıkça hızın ve gücün düşer.']) +
    '<h3>Kampanya ve jeton</h3>' + L1(['50 bölüm kolaydan zora doğru gider. Her 5. bölümde bir Patron çıkar.', 'Bölümü bitirince yıldız (1-3) ve 🪙 jeton kazanırsın. Canın ne kadar çok kalırsa o kadar çok yıldız.', 'Alanda çıkan 🪙 jetonları toplarsan ekstra kazanırsın. Kaybetsen de topladığın jeton kalır.', 'Jetonla yeni böcek alır, böceğini geliştirirsin (Böcek düğmesi).']) +
    '<h3>Olaylar ve güçler</h3>' + L1(['⚡ Hız, 💪 Güç, 🛡️ Kalkan 5 saniye sürer. ❤ canı yeniler, 💣 patlar, ❄ rakipleri dondurur, 🪙 jeton verir.', 'Oyun sırasında ani çukurlar açılır, gök taşları düşer, lav fışkırır ya da rüzgar eser. Uyarı halkalarına dikkat et.']) +
    '<h3>Böcekler</h3>' + L1(Object.values(BUG).map(b => '<b>' + esc(b.n) + '</b> · ' + esc(b.tr) + ' Yetenek (' + esc(b.ab) + '): ' + esc(b.d))) +
    '<h3>Alanlar</h3>' + L1(ORD.map(i => '<b>' + esc(ARENA[i].n) + '</b> · ' + esc(ARENA[i].d) + ' ' + FALL[ARENA[i].fall].toLowerCase())) +
    '<h3>Savaş şekilleri (Sonsuz ve Online)</h3>' + L1(Object.values(MODES).map(m => '<b>' + esc(m.n) + '</b> · ' + esc(m.d))) +
    '<h3>Online</h3>' + L1(['"+ Yeni oda kur" ile oda aç ya da listeden bir odaya dokun. Odayı kuran Başla\'ya basar. En fazla 4 kişi.', 'Online\'da geliştirmeler geçerli değildir, herkes eşit başlar. Sunucu uyuyorsa ilk bağlantı 1 dakikaya kadar sürebilir.']) +
    '<h3>Ses ve titreşim</h3>' + L1(['🔊 (N tuşu) ses efektlerini ve titreşimi, 🎵 (M tuşu) müziği açıp kapatır.']);
}
$('infoBtn').onclick = () => { buildInfo(); $('infoM').hidden = false; };
$('infoX').onclick = () => { $('infoM').hidden = true; };

/* ---------- Oyunu başlatma / bitirme ---------- */
function toPlay() { phase = 'play'; Music.set('game'); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); buf = []; meta = new Map(); metaVer = -1; fx = []; phases = new Map(); resDone = false; $('ov').style.display = 'none'; $('dash').style.display = $('ab').style.display = 'block'; }
function startCampaign(level) {
  curLevel = level; ui.kind = 'camp'; L = Sim.Game(); L.addPlayer('p1', name(), sv.sel, upOf(sv.sel)); L.start({ game: 'camp', level }); myPid = 'p1'; saveUi(); toPlay();
}
function startEndless() { L = Sim.Game(); L.addPlayer('p1', name(), sv.sel, upOf(sv.sel)); L.start({ mode: ui.mode, arena: ui.arena }); myPid = 'p1'; saveUi(); toPlay(); }
function finishCommon() { phase = 'over'; Music.set('menu'); $('dash').style.display = $('ab').style.display = 'none'; $('ov').style.display = 'flex'; }
function showResult(v) {
  if (resDone) return; resDone = true; finishCommon();
  const res = v.res, me = v.sc[0] || [0, '', 0, 0], jeton = me[3] | 0;
  const box = $('res'); box.dataset.on = '1';
  if (res && res.win) {
    const first = !(sv.stars[res.level] > 0), reward = first ? res.coins : Math.round(res.coins * .4), total = reward + jeton;
    sv.coins += total; sv.stars[res.level] = Math.max(sv.stars[res.level] | 0, res.stars); sv.unlocked = Math.max(sv.unlocked, Math.min(50, res.level + 1)); persist();
    $('t').textContent = 'Bölüm tamam!'; $('sub').textContent = '';
    $('resStars').textContent = starsTxt(res.stars); $('resTxt').innerHTML = `🪙 +${total} jeton${first ? '' : ' (tekrar: %40 ödül)'}${jeton ? ` · toplanan ${jeton}` : ''}`;
    const nx = res.level < 50;
    $('resBtn').innerHTML = (nx ? `<button class="mini" data-r="next">Sonraki bölüm ▶</button>` : '') + '<button class="mini" data-r="again">Tekrar</button><button class="mini" data-r="menu">Menü</button>';
    ui.lv = Math.min(50, res.level + 1);
  } else {
    sv.coins += jeton; persist();
    $('t').textContent = 'Düştün!'; $('sub').textContent = ''; $('resStars').textContent = '';
    $('resTxt').innerHTML = `Bölüm ${LEVELS[curLevel - 1].title}${jeton ? ` · 🪙 +${jeton} (topladığın)` : ''}`;
    $('resBtn').innerHTML = '<button class="mini" data-r="again">Tekrar dene</button><button class="mini" data-r="menu">Menü</button>';
  }
  menu();
}
function showOver(v) {
  finishCommon(); const box = $('res'); box.dataset.on = '0';
  if (ui.kind === 'endless' && L) { const me = v.sc[0]; const c = Math.floor(((me && me[2]) | 0) / 250); if (c > 0 && !resDone) { sv.coins += c; persist(); } resDone = true; }
  $('t').textContent = 'Oyun bitti'; $('sub').textContent = v.sc.map(s => s[1] + ': ' + s[2]).join(' · ') + (ui.kind === 'endless' ? ' · 🪙 +' + Math.floor(((v.sc[0] && v.sc[0][2]) | 0) / 250) : '');
  menu();
}
$('resBtn').addEventListener('click', e => {
  const b = e.target.closest('[data-r]'); if (!b) return; const r = b.dataset.r; $('res').dataset.on = '0'; $('t').textContent = 'Börtü Böcek'; $('sub').textContent = '';
  if (r === 'next') startCampaign(Math.min(50, curLevel + 1)); else if (r === 'again') startCampaign(curLevel); else { phase = 'menu'; menu(); }
});
$('go').onclick = () => {
  if (ui.kind === 'online') { if (isHost) send({ t: 'start', mode: ui.mode, arena: ui.arena }); return; }
  if (ui.kind === 'camp') { startCampaign(ui.lv); return; }
  if (phase === 'over') { $('t').textContent = 'Börtü Böcek'; $('sub').textContent = ''; } startEndless();
};
$('lv').onclick = () => { send({ t: 'leave' }); inRoom = false; lobby = null; isHost = false; phase = 'menu'; $('t').textContent = 'Börtü Böcek'; $('sub').textContent = ''; menu(); };

/* ---------- Çevrimiçi ---------- */
function wsUrl() { return (window.BB_SERVER || ((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host)) + '/ws'; }
function send(o) { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); }
function connect(then) {
  if (ws && ws.readyState === 1) return then();
  if (ws && ws.readyState === 0) { ws.addEventListener('open', then, { once: true }); return; }
  ui.info = 'Sunucuya bağlanılıyor… (ilk seferde 1 dakikaya kadar sürebilir)'; menu();
  try { ws = new WebSocket(wsUrl()); } catch (e) { ui.info = 'Sunucu adresi hatalı.'; return menu(); }
  ws.onopen = () => { ui.info = ''; then(); menu(); };
  ws.onerror = () => { ui.info = 'Sunucuya bağlanılamadı.'; menu(); };
  ws.onclose = () => { if (inRoom) { inRoom = false; lobby = null; isHost = false; if (phase !== 'menu') { phase = 'menu'; $('ov').style.display = 'flex'; $('dash').style.display = $('ab').style.display = 'none'; } ui.info = 'Bağlantı koptu.'; menu(); } };
  ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } onMsg(m); };
}
function join(code, create) { connect(() => send({ t: 'join', room: code || '', create: create ? 1 : 0, nm: name(), sp: sv.sel })); }
$('hb').onclick = () => join('', true);
let roomsKey = '';
function renderRooms() {
  const el = $('rl'), key = (ws ? ws.readyState : -1) + JSON.stringify(rooms); if (key === roomsKey) return; roomsKey = key;
  if (!ws || ws.readyState !== 1) { el.innerHTML = '<p>Sunucuya bağlanılıyor…</p>'; return; }
  el.innerHTML = rooms.length ? rooms.map(r => `<button class="room" data-r="${esc(r.code)}"${r.st === 'play' || r.n >= r.max ? ' disabled' : ''}><b>${esc(r.host)}</b> · ${r.n}/${r.max} · ${esc((ARENA[r.arena] || {}).n || '')} · ${esc((MODES[r.mode] || {}).n || '')}${r.st === 'play' ? ' · Oyunda' : ''}</button>`).join('') : '<p>Açık oda yok</p>';
}
setInterval(() => { if (ui.kind === 'online' && !inRoom && phase !== 'play') send({ t: 'list' }); }, 2500);
function onMsg(m) {
  if (m.t === 'hello') { myPid = m.pid; inRoom = true; }
  else if (m.t === 'rooms') { rooms = Array.isArray(m.d) ? m.d : []; if (ui.kind === 'online' && !inRoom && phase === 'menu') renderRooms(); }
  else if (m.t === 'err') { ui.info = String(m.m).slice(0, 100); menu(); }
  else if (m.t === 'lobby') { lobby = m; isHost = m.host === myPid; if (m.state === 'play' && phase !== 'play') toPlay(); if (phase !== 'play') menu(); }
  else if (m.t === 'meta') { meta = new Map(m.d.map(e => [e[0], { sp: e[1], col: e[2], r: e[3], nm: e[4], pid: e[5], ix: e[6], boss: e[7] }])); }
  else if (m.t === 'snap') { buf.push({ t: performance.now(), d: m.d }); if (buf.length > 8) buf.shift(); events(m.d.ev); if (m.d.s === 'over' && phase === 'play') { $('res').dataset.on = '0'; showOver(build(m.d)); } }
}

/* ---------- Görüntü oluşturma ---------- */
function build(sn) {
  return { s: sn.s, w: sn.w, h: sn.h, ar: sn.ar, op: sn.op, lv: sn.lv, nw: sn.nw, en: sn.en, g: sn.g, u: sn.u, zn: sn.zn || [], pt: sn.pt || [], mt: sn.mt || [], ob: sn.ob || [], wd: sn.wd, res: sn.res,
    wb: (sn.zn || []).filter(z => !z[4]).map(z => [z[0], z[1], z[2], z[3]]), sc: sn.sc,
    b: sn.b.map(e => { const m = meta.get(e[0]); if (!m) return null;
      return { id: e[0], x: e[1], y: e[2], a: e[3], vx: e[4], vy: e[5], can: e[6], fall: e[7], fly: e[8], arm: e[9], pu: e[10], dashT: e[11], hf: e[12], sc: e[13], abCd: e[14], dcd: e[15] || 0, fl: e[16] | 0, sp: m.sp, col: m.col, r: m.r, nm: m.nm, pid: m.pid, ix: m.ix, boss: m.boss }; }).filter(Boolean) };
}
function interp(now) {
  if (!buf.length) return null;
  const rt = now - 100; let i = buf.length - 1;
  while (i > 0 && buf[i - 1].t > rt) i--;
  const b = buf[i], a = buf[i - 1];
  if (!a) return build(b.d);
  const f = Math.max(0, Math.min(1, (rt - a.t) / (b.t - a.t || 1))), v = build(b.d), pa = new Map(a.d.b.map(e => [e[0], e]));
  for (const o of v.b) { const p = pa.get(o.id); if (!p) continue; o.x = p[1] + (o.x - p[1]) * f; o.y = p[2] + (o.y - p[2]) * f; const d = ((o.a - p[3] + Math.PI * 3) % (Math.PI * 2)) - Math.PI; o.a = p[3] + d * f; }
  return v;
}
const EVT = { pit: 'Çukur açılıyor!', meteor: 'Gök taşı geliyor!', geyser: 'Lav fışkırıyor!', wind: 'Rüzgar!' };
function events(list) {
  for (const e of list || []) {
    if (e[0] === 'bn') banner(e[1]);
    else if (e[0] === 'fx') { fx.push({ x: e[1], y: e[2], l: .3, z: e[3] }); Snd.play('hit', e[4] ? 1 : .55); }
    else if (e[0] === 'sh') shake = Math.max(shake, e[1]);
    else if (e[0] === 'dash') Snd.play('dash', .6);
    else if (e[0] === 'ab') Snd.play('ab');
    else if (e[0] === 'pk') { if (e[1] === myPid) Snd.play('pk'); }
    else if (e[0] === 'wave') Snd.play('wave');
    else if (e[0] === 'evt') { banner(EVT[e[1]] || ''); Snd.play('evt'); }
    else if (e[0] === 'won') { Snd.play('won'); Snd.buzz([60, 40, 60, 40, 160]); }
    else if (e[0] === 'fall') { Snd.play('fall'); if (e[3] === myPid) Snd.buzz([80, 40, 160]); }
    else if (e[0] === 'hurt') { if (e[1] === myPid) Snd.buzz(35); }
    else if (e[0] === 'over') { Snd.play('over'); Snd.buzz(250); }
  }
}
function banner(s) { if (!s) return; const b = $('banner'); b.textContent = s; b.style.opacity = 1; bannerT = 1.6; }

/* ---------- Girdi ---------- */
const JR = 60, isTouch = matchMedia('(pointer: coarse)').matches;
function axis() {
  let x = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0), y = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0);
  if (joy) { const jx = joy.x - joy.sx, jy = joy.y - joy.sy, l = Math.hypot(jx, jy); if (l > 6) { const m = Math.min(l, JR) / JR; x = jx / l * m; y = jy / l * m; } }
  return [x, y];
}
function act(kind) { if (phase !== 'play') return; if (ui.kind === 'online') send({ t: 'act', k: kind }); else if (L) L.act('p1', kind); }
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return; keys[e.code] = 1; if (phase !== 'play') return;
  if (e.code === 'Space') { e.preventDefault(); act('d'); }
  if (e.code === 'KeyE' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') { e.preventDefault(); act('a'); }
});
addEventListener('keyup', e => keys[e.code] = 0);
$('dash').addEventListener('pointerdown', e => { e.preventDefault(); Snd.buzz(12); act('d'); });
$('ab').addEventListener('pointerdown', e => { e.preventDefault(); Snd.buzz(12); act('a'); });
cv.addEventListener('pointerdown', e => { if (joy) return; try { cv.setPointerCapture(e.pointerId); } catch (x) {} joy = { id: e.pointerId, sx: e.clientX, sy: e.clientY, x: e.clientX, y: e.clientY }; });
cv.addEventListener('pointermove', e => { if (joy && e.pointerId === joy.id) { joy.x = e.clientX; joy.y = e.clientY; } });
cv.addEventListener('contextmenu', e => e.preventDefault());
['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, e => { if (joy && e.pointerId === joy.id) joy = null; }));

/* ---------- Döngü ---------- */
function frame(n) {
  const dt = Math.min(.05, (n - lastT) / 1000); lastT = n; T += dt;
  shake = Math.max(0, shake - dt * 40);
  for (const e of fx) e.l -= dt; fx = fx.filter(e => e.l > 0);
  if (bannerT > 0) { bannerT -= dt; if (bannerT <= 0) $('banner').style.opacity = 0; }
  let v = null;
  if (phase === 'play' || phase === 'over') {
    if (ui.kind === 'online') {
      const [x, y] = axis(), s = x.toFixed(1) + ',' + y.toFixed(1);
      if (phase === 'play' && (s !== sentIn || n - sentAt > 100)) { sentIn = s; sentAt = n; send({ t: 'in', x: +x.toFixed(1), y: +y.toFixed(1) }); }
      v = interp(n);
    } else if (L) {
      if (phase === 'play') {
        const a0 = axis(); L.setInput('p1', a0[0], a0[1]);
        acc += dt; while (acc >= 1 / 60) { acc -= 1 / 60; L.step(1 / 60); }
        if (L.mv !== metaVer) { metaVer = L.mv; meta = new Map(L.meta().map(e => [e[0], { sp: e[1], col: e[2], r: e[3], nm: e[4], pid: e[5], ix: e[6], boss: e[7] }])); }
        const sn = L.snap(); events(sn.ev); v = build(sn);
        if (sn.s === 'won' || sn.s === 'over') { if (L.game === 'camp') { $('res').dataset.on = '1'; showResult(v); } else { $('res').dataset.on = '0'; showOver(v); } }
      } else v = lastView;
    }
  }
  if (v) {
    lastView = v;
    for (const b of v.b) phases.set(b.id, (phases.get(b.id) || 0) + Math.hypot(b.vx, b.vy) * dt * .017 + dt * 2);
    const camp = v.lv > 0, me0 = v.sc[0], jet = me0 ? me0[3] | 0 : 0;
    $('hw').textContent = camp ? `Bölüm ${LEVELS[v.lv - 1].title} · Dalga ${v.w}/${v.nw} · 🪲 ${v.en}` : `Dalga ${v.w} · 🪲 ${v.en}`;
    $('hs').textContent = camp ? `🪙 ${sv.coins + jet}` : v.sc.map(s => s[1] + ' ' + s[2]).join(' · ');
    const me = v.b.find(b => b.pid === myPid);
    if (me) { const r = me.abCd; $('ab').textContent = r > 0 ? r : BUG[me.sp].ab; $('ab').classList.toggle('w', r > 0); $('dash').textContent = me.dcd > 0 ? me.dcd.toFixed(1) : 'Hamle'; $('dash').classList.toggle('w', me.dcd > 0); }
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const view = v || { h: 0, ar: ui.kind === 'camp' ? LEVELS[ui.lv - 1].biome : ui.arena, g: [], u: [], wb: [], b: [], zn: [], pt: [], mt: [], ob: [], op: 0 };
  const env = { cx, cy, k, t: T, shake, fx, ph: phases, me: myPid, W, H, dpr };
  if (window.R3 && R3.ready) { ctx.clearRect(0, 0, W, H); R3.render(view, env); R3.overlay(ctx, view, env); }
  else { ctx.fillStyle = '#14200f'; ctx.fillRect(0, 0, W, H); drawScene(ctx, view, env); }
  if (!joy && phase === 'play' && isTouch) { ctx.strokeStyle = 'rgba(243,233,198,.18)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(Math.max(JR + 24, W * .14), H - JR - 34, JR, 0, 7); ctx.stroke(); }
  if (joy && phase === 'play') {
    ctx.strokeStyle = 'rgba(243,233,198,.4)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(joy.sx, joy.sy, JR, 0, 7); ctx.stroke();
    const l = Math.hypot(joy.x - joy.sx, joy.y - joy.sy) || 1, m = Math.min(l, JR) / l;
    ctx.fillStyle = 'rgba(243,233,198,.5)'; ctx.beginPath(); ctx.arc(joy.sx + (joy.x - joy.sx) * m, joy.sy + (joy.y - joy.sy) * m, 20, 0, 7); ctx.fill();
  }
  requestAnimationFrame(frame);
}
window.BBDBG = { get L() { return L; } };
$('res').dataset.on = '0';
menu();
requestAnimationFrame(frame);
})();
