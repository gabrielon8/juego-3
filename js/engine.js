/* =========================================================
   MOTOR: mapas, cámara, movimiento, colisiones, puertas,
   NPC y aprendices que retan, historia, guardado y controles.
   ========================================================= */
(() => {
const TS = 16, $ = id => document.getElementById(id);
const cv = $('screen'), ctx = cv.getContext('2d');
let VW = 15, VH = 11;

/* ---------- sprites con caché ---------- */
const sprCache = {};
const spr = look => { const k = JSON.stringify(look); return sprCache[k] || (sprCache[k] = PX.makeSprite(look)); };
const tallTiles = [0, 1, 2].map(f => { const c = document.createElement('canvas'); c.width = c.height = TS; PX.tall(c.getContext('2d'), 0, 0, 0, 0, f); return c; });

/* ---------- compilar mapas ---------- */
const compiled = {};
/* ¿se cumple la condición de un objeto del mapa? ('!' delante = al revés) */
function needOk(need) {
  if (need[0] == '!') return !needOk(need.slice(1));
  if (need == 'ciudad') return WORLD.cityOpen(S);
  if (need == 'cueva') return WORLD.caveOpen(S);
  return !!S && (need.startsWith('town:') ? S.town.includes(need.slice(5)) : need.startsWith('sq:') ? (S.sq | 0) >= +need.slice(3) : need.startsWith('cq:') ? (S.cq | 0) >= +need.slice(3) : need.startsWith('tc:') ? (S.tc | 0) >= +need.slice(3) : ITEMS.has(S, need));
}
function compile(id) {
  if (compiled[id]) return compiled[id];
  const def = WORLD.MAPS[id], { w, h, g } = def;
  const solid = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (PX.SOLID_GROUND.includes(g[y][x])) solid[y * w + x] = 1;
  const objs = def.objs.filter(o => !o.need || needOk(o.need)).map(o => { const s = PX.OBJ[o.type]; return { ...o, w: o.w || s.w || 1, h: o.h || s.h || 1, pass: !!s.pass }; });
  for (const o of objs) if (!o.pass) for (let j = 0; j < o.h; j++) for (let i = 0; i < o.w; i++) { const X = o.x + i, Y = o.y + j; if (X >= 0 && Y >= 0 && X < w && Y < h) solid[Y * w + X] = 1; }
  for (const wp of def.warps) solid[wp.y * w + wp.x] = 0;
  const frames = [0, 1, 2].map(f => {
    const c = document.createElement('canvas'); c.width = w * TS; c.height = h * TS; const x = c.getContext('2d');
    for (let ty = 0; ty < h; ty++) for (let tx = 0; tx < w; tx++) {
      const nb = (dx, dy) => { const X = tx + dx, Y = ty + dy; return (X < 0 || Y < 0 || X >= w || Y >= h) ? g[ty][tx] : g[Y][X]; };
      (PX.GROUND[g[ty][tx]] || PX.GROUND['.'])(x, tx * TS, ty * TS, tx, ty, f, nb);
    }
    for (const o of objs.slice().sort((a, b) => (a.y + a.h) - (b.y + b.h))) PX.OBJ[o.type].draw(x, o.x * TS, o.y * TS, o);
    return c;
  });
  const signs = {}; for (const o of objs) if (o.type == 'sign' && !o.act) signs[o.x + ',' + o.y] = o.lines;
  const counters = new Set(); for (const o of objs) if (o.type == 'counter') for (let i = 0; i < o.w; i++) counters.add((o.x + i) + ',' + o.y);
  const acts = {}; for (const o of objs) if (o.act) for (let j = 0; j < o.h; j++) for (let i = 0; i < o.w; i++) acts[(o.x + i) + ',' + (o.y + j)] = o.act;
  const warps = {}; for (const wp of def.warps) warps[wp.x + ',' + wp.y] = wp;
  const npcs = def.npcs.map(n => ({ ...n, px: n.x * TS, py: n.y * TS, fx: n.x, fy: n.y, hx: n.x, hy: n.y, moving: false, t: 0, step: 0, timer: 1 + Math.random() * 3, alert: 0, approach: false }));
  return compiled[id] = { def, w, h, g, solid, frames, signs, warps, npcs, counters, acts };
}
/* al pagar una obra o comprar algo para tu cuarto, el mapa cambia (los personajes siguen donde estaban) */
function recompile() {
  const old = MAP; for (const k in compiled) delete compiled[k];
  if (old) { MAP = compile(old.def.id); MAP.npcs = old.npcs; refresh(); }
}

/* ---------- partida ---------- */
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const OPP = { up: 'down', down: 'up', left: 'right', right: 'left' };
let KEY = 'aventura_save_v1', profe = false; // en modo profe se guarda aparte
let S = null;
const P = { x: 0, y: 0, fx: 0, fy: 0, px: 0, py: 0, dir: 'down', moving: false, t: 0, dur: .2, step: 0, look: WORLD.PLAYERS[0] };
const OWL = { px: 0, py: 0, tx: 0, ty: 0, img: PX.makeOwl() };
const restyle = () => { if (S) P.look = ITEMS.look(WORLD.PLAYERS[S.look] || WORLD.PLAYERS[0], S); };
let MAP = null, busy = true, debug = false, encCool = 0, time = 0, bumpT = 0, mode = 'title';

function loadSave() { try { const s = JSON.parse(localStorage.getItem(KEY)); return s && s.name ? s : null; } catch (e) { return null; } }
function save(force) { if (!S || !MAP) return; ITEMS.badgesNew(S).forEach((b, i) => setTimeout(() => { banner('¡Nuevo sello! ' + b.name); blip(1175, .15); }, i * 2600)); Object.assign(S, { map: MAP.def.id, x: P.x, y: P.y, dir: P.dir }); try { if (!locked()) localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { warnNoStorage(); } cloudSave(force === true); syncSave(force === true); }

/* ---------- progreso de los testers en la nube ----------
   Solo funciona en el enlace de Claude con la sesión iniciada (capacidad «db»).
   Cada tester escribe su propio resumen en testers/<su id>; solo el dueño ve la lista.
   En otro sitio (Cloudflare, archivo local) no hace nada. */
const CLOUD = { db: null, id: null, last: '', t: 0 };
(async () => {
  try {
    if (!window.claude || !claude.use) return;
    const db = await claude.use('db'), user = await claude.use('user');
    if (!db || !user) return;
    CLOUD.id = await user.id(); CLOUD.db = db;
  } catch (e) {}
})();
function cloudSave(force) {
  if (!CLOUD.db || !CLOUD.id || !S || profe) return;
  const now = Date.now(); if (!force && now - CLOUD.t < 20000) return;
  const p = { name: S.name, lvl: BATTLE.lvlOf(S.xp), xp: S.xp, coins: S.coins, tut: S.tut || 0, mq: S.mq || 0, defeated: S.defeated.slice(),
    owl: ITEMS.owlLevel(S), town: S.town.slice(), place: MAP ? MAP.def.name : '', goal: goal() };
  const k = JSON.stringify(p); if (k == CLOUD.last) return;
  CLOUD.t = now; CLOUD.last = k;
  // si no tiene permiso (entró por el enlace público sin invitación), se deja de intentar; puede seguir jugando igual
  const off = () => { CLOUD.fails = (CLOUD.fails || 0) + 1; CLOUD.last = ''; if (CLOUD.fails >= 3) CLOUD.id = null; };
  try { CLOUD.db.doc('testers/' + CLOUD.id).set({ ...p, at: now }).then(() => CLOUD.fails = 0, off); } catch (e) { off(); }
}
/* ---------- códigos de partida (Cloudflare Pages + D1) ----------
   Si el sitio tiene la API (/api/ping responde), cada partida recibe un código tipo LUNA-4827,
   se copia al servidor mientras juegas y se puede recuperar en otro dispositivo.
   Si no la tiene (archivo local, enlace de Claude…), todo sigue igual que antes. */
/* Códigos de partida: los reparte el profe (el alumno no se los crea). Con el servidor activo y sin código solo se juegan las 2 primeras misiones y no se guarda nada;
   una partida antigua de este dispositivo (LEGACY) sigue como estaba. SYNC.on: null = comprobando, true = hay servidor, false = no hay (archivo local, enlace de Claude). */
const SYNC = { on: null, code: '', t: 0, last: '', busy: false };
let LEGACY = false;
try { SYNC.code = localStorage.getItem('aventura_code') || ''; } catch (e) {}
const locked = () => !profe && SYNC.on !== false && !SYNC.code && !LEGACY;
const syncFetch = (path, opt) => fetch(path, { cache: 'no-store', ...opt });
/* interruptor de la ciudad desde el panel del profe (si hay API): manda sobre js/config.js */
async function loadConfig() {
  if (profe) return;
  try {
    const r = await syncFetch('/api/config' + (SYNC.code ? '?code=' + encodeURIComponent(SYNC.code) : '')); const j = r.ok && await r.json();
    let ch = false;
    if (j && typeof j.ciudad == 'boolean' && j.ciudad != WORLD.FLAGS.ciudad) { WORLD.FLAGS.ciudad = j.ciudad; ch = true; }
    if (j && typeof j.cueva == 'boolean' && j.cueva != WORLD.FLAGS.cueva) { WORLD.FLAGS.cueva = j.cueva; ch = true; }
    if (j && typeof j.libreta == 'boolean') { WORLD.FLAGS.libreta = j.libreta; if (j.libreta) loadEnlaces(); } // el menú se rehace cada vez que se abre
    if (ch && S && MAP) { recompile(); refresh(); }
  } catch (e) {}
}
loadConfig(); document.addEventListener('visibilitychange', () => { if (!document.hidden) loadConfig(); });
(async () => { try { const r = await syncFetch('/api/ping'); const j = r.ok && await r.json(); if (j && j.ok) { SYNC.on = true; $('tCodeBtn').hidden = false; } } catch (e) {} if (SYNC.on !== true) { SYNC.on = false; if (S) save(); } })();
async function syncSave(force) {
  if (!SYNC.on || !SYNC.code || !S || profe || SYNC.busy) return;
  const now = Date.now(); if (!force && now - SYNC.t < 15000) return;
  const k = JSON.stringify(S); if (!force && k == SYNC.last) return;
  const sum = { lvl: BATTLE.lvlOf(S.xp), tut: S.tut || 0, mq: S.mq || 0, pq: S.pq || 0, xq: S.xq || 0, sq: S.sq || 0, cq: S.cq || 0, defeated: S.defeated.filter(id => ['leo', 'clara', 'bruno', 'elvira'].includes(id)).length, coins: S.coins, tc: S.tc || 0, tm: Math.floor(S.tm || 0), sellos: ITEMS.badgesEarned(S).length, ...(() => { let pr = 0, ac = 0; for (const t of Object.values(S.stats || {})) for (const [a, n] of Object.values(t)) { ac += a; pr += n; } return { pr, ac }; })(), place: MAP ? MAP.def.name : '', goal: goal() };
  SYNC.busy = true; SYNC.t = now;
  try {
    const r = await syncFetch('/api/save', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: SYNC.code, nick: S.name, save: S, sum }) });
    const j = await r.json().catch(() => ({}));
    if (r.ok && j.code) SYNC.last = k;
    else if (r.status == 404 || r.status == 403) { SYNC.code = ''; try { localStorage.removeItem('aventura_code'); } catch (e) {} } // el profe borró ese código: hace falta otro
  } catch (e) {}
  SYNC.busy = false;
}
/* si el navegador no deja guardar (modo privado, almacenamiento bloqueado o lleno), se avisa una vez: la partida no quedará en este dispositivo */
let noStoreWarned = false;
function warnNoStorage() {
  if (noStoreWarned) return; noStoreWarned = true;
  const t = setInterval(() => {
    if (mode == 'play' && !DLG.on && !busy && !BATTLE.on && !SHOP.on && !P.moving) {
      clearInterval(t);
      say('', ['¡Ojo! Este navegador no deja guardar la partida en la tableta.', SYNC.code ? `Apunta tu código de partida: ${SYNC.code}. Con él podrás seguir jugando.` : 'Si sales del juego, tendrás que empezar de nuevo. Prueba a abrirlo en una pestaña normal (no privada) o pide ayuda a tu profe.']);
    }
  }, 700);
}
/* cuando se crea el código, se avisa en cuanto no haya nada más en pantalla */
function announceCode() { // en cuanto no haya nada más en pantalla
  const t = setInterval(() => {
    if (mode == 'play' && !DLG.on && !busy && !BATTLE.on && !SHOP.on && !P.moving) {
      clearInterval(t);
      say('', [`¡Código aceptado! Tu código de partida es ${SYNC.code}.`, 'Ya se guarda tu partida. Con el código puedes seguir jugando en otra tableta o en otro ordenador, y también lo ves en el menú.']);
    }
  }, 700);
}
addEventListener('visibilitychange', () => { if (document.hidden) syncSave(true); });
/* tiempo jugado: suma 1 s por segundo con la pestaña visible, jugando (no en el título) y sin modo profe;
   si pasan más de 3 s entre ticks (pestaña dormida) no se cuenta lo que falte */
let tmLast = Date.now();
setInterval(() => { const n = Date.now(), d = n - tmLast; tmLast = n; if (S && !profe && mode == 'play' && !document.hidden && d < 3000) S.tm = (S.tm || 0) + d / 1000; }, 1000);
/* sin zoom: se bloquean el pellizco y Ctrl+rueda/+/-; el doble toque ya lo evita touch-action:none (algunos navegadores ignoran user-scalable=no) */
['gesturestart', 'gesturechange', 'gestureend'].forEach(e => document.addEventListener(e, ev => ev.preventDefault()));
document.addEventListener('touchmove', ev => { if (ev.touches.length > 1) ev.preventDefault(); }, { passive: false });
document.addEventListener('wheel', ev => { if (ev.ctrlKey) ev.preventDefault(); }, { passive: false });
addEventListener('keydown', ev => { if ((ev.ctrlKey || ev.metaKey) && ['+', '-', '=', '0'].includes(ev.key)) ev.preventDefault(); });

async function cloudList() {
  if (!CLOUD.db) return null;
  const q = CLOUD.db.collection('testers').get();
  const snap = await Promise.race([q, new Promise((_, no) => setTimeout(() => no('tiempo'), 10000))]);
  return snap.docs.map(d => d.data()).sort((a, b) => (b.at || 0) - (a.at || 0));
}
/* {nombre} y marcas de género: {o} → o/a (list{o}), {a} → nada/a (chaval{a}), {el} → el/la */
const fmt = t => { const f = S && S.g == 'a'; return t.replace(/\{nombre\}/g, S ? S.name : '').replace(/\{o\}/g, f ? 'a' : 'o').replace(/\{a\}/g, f ? 'a' : '').replace(/\{el\}/g, f ? 'la' : 'el'); };
const beaten = id => S && S.defeated.includes(id);

function enter(id, x, y, dir, quiet) {
  MAP = compile(id);
  Object.assign(P, { x, y, fx: x, fy: y, px: x * TS, py: y * TS, dir: dir || P.dir, moving: false });
  const [bx, by] = DIRS[OPP[P.dir]]; Object.assign(OWL, { tx: x + bx, ty: y + by, px: (x + bx) * TS, py: (y + by) * TS }); // Plumo, detrás de ti
  refresh();
  for (const n of MAP.act) { n.alert = 0; n.approach = false; n.path = null; }
  if (!quiet) { banner(MAP.def.name); save(); }
}

/* si la partida guardada cae dentro de algo (un seto nuevo, por ejemplo), sale a la casilla libre más cercana */
function unstick() {
  if (!MAP.solid[P.y * MAP.w + P.x]) return;
  for (let r = 1; r < 8; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++)
    if (Math.max(Math.abs(dx), Math.abs(dy)) == r && free(P.x + dx, P.y + dy, P)) return enter(MAP.def.id, P.x + dx, P.y + dy, P.dir);
}
/* personajes presentes: algunos aparecen o se van según la historia (show) */
function refresh() { if (MAP) MAP.act = MAP.npcs.filter(n => !n.show || n.show(S)); }

/* ---------- colisiones ---------- */
const npcAt = (x, y) => MAP.act.find(n => n.x == x && n.y == y);
function free(x, y, self) {
  if (x < 0 || y < 0 || x >= MAP.w || y >= MAP.h) return false;
  if (MAP.solid[y * MAP.w + x]) return false;
  if (self !== P && P.x == x && P.y == y) return false;
  const n = npcAt(x, y); return !n || n === self;
}

/* ---------- entrada ---------- */
const held = []; let touchDir = null, runHeld = false;
const heldDir = () => held[held.length - 1] || touchDir;
const KEYDIR = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right', W: 'up', S: 'down', A: 'left', D: 'right' };
addEventListener('keydown', e => {
  if (e.target.tagName == 'INPUT') { if (e.key == 'Enter') { e.preventDefault(); $('cGo').click(); } return; }
  const d = KEYDIR[e.key];
  if (BATTLE.on) {
    if (d) { e.preventDefault(); return BATTLE.nav(d); }
    if (/^[1-9]$/.test(e.key)) return BATTLE.num(+e.key);
  }
  if (mapOn()) { if (!e.repeat && !d) closeMap(); return; }
  if (menuOn()) {
    if (d) { e.preventDefault(); return menuNav(d); }
    if (e.repeat) return;
    if ([' ', 'Enter', 'z', 'Z'].includes(e.key)) { e.preventDefault(); return pressA(); }
    if (['x', 'X', 'Shift', 'Escape', 'm', 'M'].includes(e.key)) return toggleMenu();
    return;
  }
  if (mode == 'profeCode' || mode == 'codeBox') return;
  if (mode == 'title' && (e.key == 'p' || e.key == 'P')) return profeAsk();
  if (SHOP.on) {
    if (d) { e.preventDefault(); return SHOP.nav(d); }
    if (e.repeat) return;
    if ([' ', 'Enter', 'z', 'Z'].includes(e.key)) { e.preventDefault(); return SHOP.a(); }
    if (['x', 'X', 'Shift', 'Escape', 'm', 'M'].includes(e.key)) return SHOP.close();
    return;
  }
  if (d) { e.preventDefault(); if (!held.includes(d)) held.push(d); return; }
  if (e.repeat) return;
  if ([' ', 'Enter', 'z', 'Z'].includes(e.key)) { e.preventDefault(); pressA(); }
  else if (['x', 'X', 'Shift'].includes(e.key)) { runHeld = true; pressB(); }
  else if (['Escape', 'm', 'M'].includes(e.key)) toggleMenu();
  else if (e.key == 'c' || e.key == 'C') debug = !debug;
});
addEventListener('keyup', e => { const d = KEYDIR[e.key]; if (d && held.includes(d)) held.splice(held.indexOf(d), 1); if (['x', 'X', 'Shift'].includes(e.key)) runHeld = false; });
addEventListener('blur', () => { held.length = 0; touchDir = null; runHeld = false; });

const pad = $('dpad');
function padDir(e) {
  const r = pad.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
  if (Math.hypot(dx, dy) < r.width * .12) return null;
  return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
}
const showPad = d => pad.dataset.dir = d || '';
pad.addEventListener('pointerdown', e => {
  e.preventDefault(); pad.setPointerCapture(e.pointerId); unlockAudio();
  const d = padDir(e); if (BATTLE.on) { d && BATTLE.nav(d); return; } if (SHOP.on) { d && SHOP.nav(d); return; }
  if (menuOn()) { d && menuNav(d); showPad(d); return; } touchDir = d; showPad(d);
});
pad.addEventListener('pointermove', e => { if (pad.hasPointerCapture(e.pointerId) && !BATTLE.on && !SHOP.on) { touchDir = padDir(e); showPad(touchDir); } });
for (const t of ['pointerup', 'pointercancel']) pad.addEventListener(t, () => { touchDir = null; showPad(null); });
$('bA').addEventListener('pointerdown', e => { e.preventDefault(); unlockAudio(); pressA(); });
$('bB').addEventListener('pointerdown', e => { e.preventDefault(); unlockAudio(); runHeld = true; pressB(); });
for (const t of ['pointerup', 'pointercancel', 'pointerleave']) $('bB').addEventListener(t, () => runHeld = false);
$('bStart').addEventListener('click', () => toggleMenu());

function pressA() {
  if (SHOP.on && mode == 'profe') return SHOP.a();
  if (mode == 'title') return titleGo();
  if (mode == 'story') return storyNext();
  if (mode == 'create') return;
  if (BATTLE.on) return BATTLE.a();
  if (SHOP.on) return SHOP.a();
  if (mapOn()) return closeMap();
  if (menuOn()) { const b = menuBtns()[mSel]; if (b) { blip(660, .04); b.click(); } return; }
  if (DLG.on) return DLG.next();
  if (busy || P.moving) return;
  const [dx, dy] = DIRS[P.dir], x = P.x + dx, y = P.y + dy;
  // por encima del mostrador también se puede hablar
  const n = npcAt(x, y) || (MAP.counters.has(x + ',' + y) && npcAt(x + dx, y + dy));
  if (n && !n.moving) { n.dir = OPP[P.dir]; blip(520); return talk(n); }
  const s = MAP.signs[x + ',' + y];
  if (s && P.dir != 'down') { blip(520); return say('', s); }
  const a = MAP.acts[x + ',' + y];
  if (a) { blip(520); return useObj(a); }
}
function pressB() {
  if (BATTLE.on) return BATTLE.b();
  if (SHOP.on) return SHOP.close();
  if (mapOn()) return closeMap();
  if ($('menu').classList.contains('on')) return toggleMenu();
  if (DLG.on) DLG.next();
}

/* ---------- diálogos ---------- */
const DLG = { on: false, lines: [], i: 0, shown: 0, cb: null,
  next() {
    const full = this.lines[this.i];
    if (this.shown < full.length) { this.shown = full.length; return; }
    this.i++; blip(660);
    if (this.i >= this.lines.length) { this.on = false; $('dlg').classList.remove('on'); busy = false; const cb = this.cb; this.cb = null; cb && cb(); return; }
    this.shown = 0;
  } };
let lastSay = null; // último diálogo (para poder releerlo desde Ajustes)
const TV = [28, 60, 150]; // velocidad del texto (caracteres por segundo): tranquilo, normal, rápido
const TV_NAMES = ['Tranquilo', 'Normal', 'Rápido'];
function say(name, lines, cb, again) {
  Object.assign(DLG, { on: true, lines: lines.map(fmt), i: 0, shown: 0, cb }); busy = true;
  if (!again && name != null) lastSay = { name, lines: DLG.lines.slice() };
  $('dlgName').textContent = name; $('dlgName').hidden = !name; $('dlg').classList.add('on');
}
function updDlg(dt) {
  if (!DLG.on) return;
  const full = DLG.lines[DLG.i];
  if (DLG.shown < full.length) DLG.shown = Math.min(full.length, DLG.shown + dt * TV[(S && S.opts && S.opts.tv != null) ? S.opts.tv : 1]);
  $('dlgText').textContent = full.slice(0, DLG.shown | 0);
  $('dlg').classList.toggle('done', DLG.shown >= full.length);
}
function talk(n) {
  if (n.trainer && !beaten(n.id)) return challenge(n);
  if (n.id == 'profe' && !S.tut) return tutorial(n);
  if (QUESTS.talk(n, API)) return;
  if (n.id == 'mama') return say(n.name, n.lines, () => { S.hp = BATTLE.maxHp(S); save(); blip(990, .2); });
  if (n.id == 'tendero') return say(n.name, n.lines, () => sheet('shop', () => say(n.name, WORLD.STORY.shopBye)));
  const T = WORLD.STORY;
  if (n.id == 'alcaldesa' && ITEMS.WORKS.some(w => !S.town.includes(w.id))) return say(n.name, T.alcaldesa, () => sheet('works'));
  if (n.id == 'lola') return say(n.name, T.lola, () => sheet('market'));
  if (n.id == 'biblio' && S.town.includes('aula')) return say(n.name, T.rosaClass, () => sheet('classes'));
  if (!n.trainer && n.id != 'tom' && Math.random() < .4) return say(n.name, tip());
  say(n.name, n.lines);
}
/* teoría útil para lo que estás haciendo: cuentas con el recado; el resto del capítulo 1, repaso de todas las asignaturas */
let tipLast = {};
function tip() {
  const X = WORLD.TIPS; let topic = MAP && (MAP.def.id == 'ciudad' || MAP.def.id == 'ayto') ? 'ciudad' : S.mq == 2 || (S.pq < 3 && ['leo', 'clara', 'bruno', 'elvira'].every(beaten)) ? 'cuentas' : 'repaso';
  /* en la ciudad la teoría se reparte entre las 5 asignaturas de la unidad */
  if (topic == 'ciudad') topic += ['', 'Lengua', 'Mates', 'Ingles', 'Nat'][Math.random() * 5 | 0];
  const L = X[topic];
  let i; do i = Math.random() * L.length | 0; while (L.length > 1 && i == tipLast[topic]);
  tipLast[topic] = i;
  return [X.intro[Math.random() * X.intro.length | 0], ...L[i]];
}

/* objetos que se usan con A: la fuente y el puesto de Lola */
function useObj(a) {
  if (QUESTS.act(a, API)) return;
  if (a == 'fuente') return say('', WORLD.STORY.fuente, () => { S.hp = BATTLE.maxHp(S); save(); blip(990, .2); });
  if (a == 'lola') { const n = MAP.act.find(n => n.id == 'lola'); return n ? talk(n) : null; }
}

/* elegir entre varias opciones (usa el mismo panel que la tienda) */
function choose(title, hello, opts, onCancel) {
  busy = true; held.length = 0; touchDir = null; showPad(null);
  SHOP.open({ title, hello, onClose: next => { busy = false; save(); if (next) next(); else if (onCancel) onCancel(); },
    rows: () => opts.map(o => ({ badge: o.badge, name: o.name, desc: o.desc, tag: o.tag, btn: { label: o.label, off: o.off, why: o.why, fn: () => { SHOP.close(o.fn); } } })) });
}
/* panel libre para misiones (puzzles): igual que choose, pero con filas que cambian */
function panel(title, hello, rows) {
  busy = true; held.length = 0; touchDir = null; showPad(null);
  SHOP.open({ title, hello, onClose: next => { busy = false; save(); next && next(); }, rows });
}
/* mensajes al móvil (sirven para dar misiones estés donde estés) */
function phoneMsg(id, from, text, ask) {
  if (!S || S.msgs.some(m => m.id == id)) return;
  const m = { id, from, text, read: false }; S.msgs.push(m); save();
  if (ask) { // aviso con pregunta: «X te envía un mensaje de texto, ¿quieres leerlo?»
    blip(1320, .08); setTimeout(() => blip(1320, .08), 170);
    return say('', [from + ' te envía un mensaje de texto.'], () => choose('Mensaje de ' + from, '¿Quieres leerlo?', [
      { name: 'Leerlo ahora', desc: 'Ver qué te cuenta.', label: 'Leer', fn: () => { m.read = true; save(); say(from, text); } },
      { name: 'Más tarde', desc: 'Lo tendrás en Menú → Móvil.', label: 'Luego', fn: () => {} }]));
  }
  setTimeout(() => { banner('Nuevo mensaje de ' + from); blip(1320, .08); setTimeout(() => blip(1320, .08), 170); }, 300);
}

/* ---------- tutorial con la Profe Luna ---------- */
function tutorial(n) {
  const T = WORLD.STORY;
  say(n.name, T.tutorial1, () => fight({ name: n.name, look: n.look, level: 1, hp: 23, atk: 0, practice: true }, 'repaso', () =>
    say(n.name, T.tutorial2, () => { S.tut = 1; S.coins += 10; save(); blip(990, .2); QUESTS.talk(n, API); }))); // y da la misión del Mapamundi
}
function goal() {
  if (!S.tut) return 'Ve al colegio y habla con la Profe Luna.';
  if (!S.mq) return 'Vuelve al colegio: la Profe Luna tiene una misión para ti.';
  if (!beaten('leo')) return 'Sal del pueblo por el norte y supera al aprendiz Leo.';
  const q = QUESTS.goal(S); if (q) return q;
  const order = [['clara', 'Cruza el puente del Bosque del Saber.'], ['bruno', 'Sigue el camino al otro lado del río.'], ['elvira', 'Supera a la Sabia Elvira, al norte del bosque.']];
  for (const [id, t] of order) if (!beaten(id)) return t;
  return QUESTS.goalEnd(S) || 'En la guarida del Trol se oyen ruidos extraños…';
}
function gate() {
  if (S.tut || MAP.def.id != 'pueblo' || P.y > 3 || P.x < 13 || P.x > 16) return false;
  busy = true; P.dir = 'down';
  say('Aprendiz Leo', WORLD.STORY.gate, () => moveEnt(P, 'down', .2));
  return true;
}

/* ---------- aprendices que retan ---------- */
function checkSight() {
  for (const n of MAP.act) {
    if (!n.trainer || beaten(n.id) || n.moving) continue;
    const [dx, dy] = DIRS[n.dir];
    for (let k = 1; k <= n.trainer.range; k++) {
      const x = n.x + dx * k, y = n.y + dy * k;
      if (P.x == x && P.y == y) { spotted(n); return true; }
      if (x < 0 || y < 0 || x >= MAP.w || y >= MAP.h || MAP.solid[y * MAP.w + x] || npcAt(x, y)) break;
    }
  }
  return false;
}
function spotted(n) {
  busy = true; held.length = 0; touchDir = null; n.alert = time; blip(1040, .12);
  setTimeout(() => { n.alert = 0; n.approach = true; }, 750);
}
function challenge(n) {
  busy = true;
  say(n.name, n.trainer.intro, () => fight({ name: n.name, look: n.look, level: n.trainer.level, hp: n.trainer.hp, atk: n.trainer.atk, coinsMul: n.trainer.coinsMul }, n.trainer.topic,
    won => { if (won) { S.defeated.push(n.id); save(); say(n.name, n.trainer.win, () => QUESTS.tick(API)); } else lost(); }));
}
function fight(foe, topic, done) {
  busy = true; blip(880, .25);
  const f = $('flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on');
  setTimeout(() => BATTLE.start({ foe, S, me: P.look, topic, onEnd: won => { busy = false; save(); done(won); } }), 650);
}
const MCOL = ['#8ac85a', '#e8a040', '#6aa8e8', '#d87ad0', '#e86a6a'];
function encounter() {
  if (QUESTS.wildSpecial(S, MAP.def.id)) return QUESTS.animal(API); // pista 2 de la leyenda: sale el Zorro Pergamino
  const lv = Math.max(1, BATTLE.lvlOf(S.xp) + [-1, 0, 0, 1][Math.random() * 4 | 0]); // los Saberones crecen contigo
  fight({ name: 'Saberón', level: lv, ...ITEMS.foe(lv, true), wild: true, monster: PX.makeMonster(MCOL[Math.random() * MCOL.length | 0]) }, 'repaso', won => { if (!won) lost(); });
}
function lost() {
  const r = S.resp && WORLD.REFUGIOS[S.resp]; // si apuntaste un refugio, reapareces allí
  if (r) return say('', WORLD.STORY.loseRef.map(l => l.replace('{refugio}', r.name)), () => warp({ to: r.map, tx: r.x, ty: r.y, dir: r.dir }, () => { S.hp = BATTLE.maxHp(S); save(); say('', WORLD.STORY.refugioBack); }));
  say('', WORLD.STORY.lose, () => warp({ to: 'casa', tx: 5, ty: 6, dir: 'right' }, () => { S.hp = BATTLE.maxHp(S); save(); say('Mamá', WORLD.STORY.home); }));
}

/* ---------- escenas: un personaje sale por la puerta ---------- */
function walkOut(n, cb) {
  busy = true;
  const door = Object.values(MAP.warps)[0], key = (x, y) => x + ',' + y, prev = { [key(n.x, n.y)]: null }, q = [[n.x, n.y]];
  while (q.length) { // camino más corto (BFS) hasta la puerta
    const [x, y] = q.shift(); if (x == door.x && y == door.y) break;
    for (const [d, [dx, dy]] of Object.entries(DIRS)) {
      const X = x + dx, Y = y + dy;
      if (prev[key(X, Y)] !== undefined || !free(X, Y, n)) continue;
      prev[key(X, Y)] = [x, y, d]; q.push([X, Y]);
    }
  }
  const path = []; let c = prev[key(door.x, door.y)];
  if (c !== undefined) { let x = door.x, y = door.y; while (prev[key(x, y)]) { const [px, py, d] = prev[key(x, y)]; path.unshift(d); x = px; y = py; } }
  n.path = path; n.wander = 0;
  n.pathCb = () => { blip(300, .1); n.x = n.y = -9; n.px = n.py = -999; busy = false; cb && cb(); };
}

/* ---------- Mapamundi ---------- */
let mapAfter = null, mapTimer = 0;
function showMap(after) {
  busy = true; mapAfter = after || null; held.length = 0; touchDir = null; showPad(null);
  $('wmap').classList.add('on'); drawMap(true); blip(660, .08);
  clearInterval(mapTimer); let on = true; mapTimer = setInterval(() => drawMap(on = !on), 450);
}
function closeMap() {
  if (!$('wmap').classList.contains('on')) return;
  clearInterval(mapTimer); $('wmap').classList.remove('on'); blip(440, .05); busy = false;
  const a = mapAfter; mapAfter = null; a && a();
}
const mapOn = () => $('wmap').classList.contains('on');
function drawMap(blink) {
  // la región: el bosque encima del pueblo, unidos por el camino del norte
  const open = WORLD.cityOpen(S); // con el camino del este abierto, el mapa incluye la Ciudad de Concordia
  const k = 6, pu = compile('pueblo'), bo = compile('bosque'), place = { bosque: [6, 5], pueblo: [2, 41] };
  if (open) place.ciudad = [32, 38];
  $('wmCity').hidden = !open;
  const cv = $('wmCv'), c = cv.getContext('2d'); cv.width = (open ? 80 : 34) * k; cv.height = (open ? 75 : 73) * k;
  c.fillStyle = '#e9d6a4'; c.fillRect(0, 0, cv.width, cv.height);
  c.imageSmoothingEnabled = true;
  for (const [m, id] of [[bo, 'bosque'], [pu, 'pueblo'], ...(open ? [[compile('ciudad'), 'ciudad']] : [])]) {
    const [tx, ty] = place[id];
    c.drawImage(m.frames[0], tx * k, ty * k, m.w * k, m.h * k);
  }
  c.fillStyle = 'rgba(214,180,110,.28)'; c.fillRect(0, 0, cv.width, cv.height);
  // la guarida del Trol (aún cerrada)
  const gx = (6 + 10.5) * k, gy = 4.6 * k;
  c.fillStyle = '#6a6070'; c.beginPath(); c.moveTo(gx - 36, gy); c.lineTo(gx - 6, gy - 22); c.lineTo(gx + 4, gy - 12); c.lineTo(gx + 14, gy - 26); c.lineTo(gx + 40, gy); c.fill();
  c.fillStyle = '#2a2230'; c.font = '700 14px "Pixelify Sans", sans-serif'; c.textAlign = 'center'; c.fillText('?', gx, gy - 6);
  // marco
  c.strokeStyle = '#8a6a3a'; c.lineWidth = 4; c.strokeRect(2, 2, cv.width - 4, cv.height - 4);
  // estás aquí
  let id = MAP.def.id, x = P.x, y = P.y;
  if (!place[id]) { // dentro de un edificio: su puerta
    const here = id;
    for (const o of Object.keys(place)) { const w = compile(o).def.warps.find(w => w.to == here); if (w) { id = o; x = w.x; y = w.y + 1; break; } }
  }
  if (place[id]) { // late: crece y encoge
    const px = (place[id][0] + x + .5) * k, py = (place[id][1] + y + .5) * k, r = blink ? 9 : 6.5;
    c.fillStyle = '#2a2230'; c.beginPath(); c.arc(px, py, r + 2.5, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(px, py, r + 1, 0, 7); c.fill();
    c.fillStyle = '#e5503e'; c.beginPath(); c.arc(px, py, r - 1.5, 0, 7); c.fill();
  }
  $('wmHere').textContent = MAP.def.name + (place[MAP.def.id] ? '' : ` (${compile(id).def.name})`);
}
$('wmClose').onclick = () => closeMap();

/* ---------- cartel con el nombre del lugar ---------- */
let bnT;
function banner(t) { const b = $('banner'); b.textContent = t; b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); clearTimeout(bnT); bnT = setTimeout(() => b.classList.remove('on'), 2200); }

/* ---------- transiciones ---------- */
function warp(wp, after) {
  busy = true; blip(300, .12); $('fade').classList.add('on');
  setTimeout(() => { enter(wp.to, wp.tx, wp.ty, wp.dir); setTimeout(() => { $('fade').classList.remove('on'); busy = false; after && after(); }, 80); }, 240);
}

/* ---------- actualización ---------- */
function moveEnt(e, d, dur) {
  const [dx, dy] = DIRS[d]; e.dir = d;
  if (!free(e.x + dx, e.y + dy, e)) return false;
  if (e === P) { OWL.tx = e.x; OWL.ty = e.y; }
  e.fx = e.x; e.fy = e.y; e.x += dx; e.y += dy; e.moving = true; e.t = 0; e.dur = dur; e.step++;
  return true;
}
function stepEnt(e, dt) {
  if (!e.moving) return false;
  e.t += dt / e.dur;
  if (e.t >= 1) { e.t = 1; e.moving = false; }
  e.px = (e.fx + (e.x - e.fx) * e.t) * TS; e.py = (e.fy + (e.y - e.fy) * e.t) * TS;
  return !e.moving;
}
function update(dt) {
  time += dt; updDlg(dt);
  if (!MAP) return;
  if (stepEnt(P, dt)) arrive();
  const k = Math.min(1, dt * 7); OWL.px += (OWL.tx * TS - OWL.px) * k; OWL.py += (OWL.ty * TS - OWL.py) * k;
  if (!busy && !P.moving && mode == 'play') {
    const d = heldDir();
    if (d && !moveEnt(P, d, runHeld ? .11 : .2) && time - bumpT > .35) { bumpT = time; blip(140, .06); }
  }
  for (const n of MAP.act) {
    stepEnt(n, dt);
    if (n.path && !n.moving) { // camina por un recorrido (escenas)
      if (n.path.length) { const d = n.path.shift(); if (!moveEnt(n, d, .24)) n.path.length = 0; }
      else { const cb = n.pathCb; n.path = n.pathCb = null; cb && cb(); }
      continue;
    }
    if (n.approach && !n.moving) {
      const [dx, dy] = DIRS[n.dir];
      if ((n.x + dx == P.x && n.y + dy == P.y) || !moveEnt(n, n.dir, .2)) { n.approach = false; P.dir = OPP[n.dir]; challenge(n); }
      continue;
    }
    if (!n.wander || n.moving || DLG.on || busy) continue;
    n.timer -= dt;
    if (n.timer <= 0) {
      n.timer = 1.5 + Math.random() * 2.5;
      const d = Object.keys(DIRS)[Math.random() * 4 | 0], [dx, dy] = DIRS[d];
      if (Math.abs(n.x + dx - n.hx) <= n.wander && Math.abs(n.y + dy - n.hy) <= n.wander) moveEnt(n, d, .3); else n.dir = d;
    }
  }
}
function arrive() {
  save();
  const wp = MAP.warps[P.x + ',' + P.y];
  if (wp) {
    const no = wp.lock && QUESTS.lock(wp, S);
    if (!no) { const from = MAP.def.id; return warp(wp, () => QUESTS.enter(from, wp.to, API)); }
    busy = true; blip(300, .08);
    return say('', no, () => moveEnt(P, OPP[P.dir], .2));
  }
  if (gate()) return;
  if (checkSight()) return;
  if (QUESTS.step(MAP.def.id, P, API)) return;
  encCool--;
  const enc = MAP.def.enc;
  if (enc && MAP.g[P.y][P.x] == '"' && encCool <= 0 && Math.random() < (QUESTS.wildSpecial(S, MAP.def.id) ? .3 : enc.rate)) { encCool = 5; encounter(); }
}

/* ---------- dibujo ---------- */
function draw() {
  ctx.fillStyle = '#1c1820'; ctx.fillRect(0, 0, cv.width, cv.height);
  if (!MAP) return;
  const mw = MAP.w * TS, mh = MAP.h * TS, vw = VW * TS, vh = VH * TS;
  const cx = mw <= vw ? (mw - vw) / 2 : Math.max(0, Math.min(mw - vw, P.px + 8 - vw / 2));
  const cy = mh <= vh ? (mh - vh) / 2 : Math.max(0, Math.min(mh - vh, P.py + 8 - vh / 2));
  const camX = Math.round(cx), camY = Math.round(cy);
  const wf = [0, 1, 2, 1][(time / .4 | 0) % 4];
  ctx.drawImage(MAP.frames[wf], -camX, -camY);
  const ents = (mode == 'play' || mode == 'cut' ? [P, ...MAP.act] : MAP.act).slice().sort((a, b) => a.py - b.py);
  for (const e of ents) {
    const x = Math.round(e.px) - camX, y = Math.round(e.py) - camY;
    if (x < -16 || y < -32 || x > vw || y > vh) continue;
    ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(x + 3, y + 13, 10, 2); ctx.fillRect(x + 4, y + 15, 8, 1);
    const seq = PX.ANIM[e.dir], fi = e.moving && e.t < .6 ? seq[e.step % 2 ? 1 : 3] : seq[0];
    const bob = e.moving && e.t < .6 ? -1 : 0;
    ctx.drawImage(spr(e.look), fi * 16, 0, 16, 16, x, y - 3 + bob, 16, 16);
    const tx = Math.round(e.px / TS), ty = Math.round(e.py / TS);
    if (MAP.g[ty] && MAP.g[ty][tx] == '"') ctx.drawImage(tallTiles[wf], 0, 9, 16, 7, tx * TS - camX, ty * TS - camY + 9, 16, 7);
    if (e.alert) { // bocadillo «!»
      const by = y - 17 - Math.max(0, 3 - (time - e.alert) * 20);
      ctx.fillStyle = '#2a2230'; ctx.fillRect(x + 3, by, 10, 12); ctx.fillRect(x + 7, by + 12, 2, 2);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 4, by + 1, 8, 10);
      ctx.fillStyle = '#e5503e'; ctx.fillRect(x + 7, by + 2, 2, 5); ctx.fillRect(x + 7, by + 8, 2, 2);
    }
  }
  if (S && S.owl && (mode == 'play' || mode == 'cut')) { // Plumo vuela detrás de ti
    const x = Math.round(OWL.px) - camX, y = Math.round(OWL.py) - camY + Math.round(Math.sin(time * 4) * 1.5) - 9;
    ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.fillRect(x + 5, Math.round(OWL.py) - camY + 13, 6, 2);
    ctx.drawImage(OWL.img, ((time * 4 | 0) % 2) * 16, 0, 16, 16, x, y, 16, 16);
  }
  if (debug) {
    ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(2, 2, 96, 11);
    ctx.fillStyle = '#fff'; ctx.font = '8px monospace'; ctx.fillText(`${MAP.def.id} x:${P.x} y:${P.y}`, 5, 10);
  }
}

/* ---------- tamaño de pantalla ---------- */
function resize() {
  const wrap = $('screenWrap'), cw = wrap.clientWidth, ch = wrap.clientHeight;
  if (!cw || !ch) return;
  const s = Math.max(2, Math.round(Math.min(cw, ch) / (11 * TS)));
  VW = Math.ceil(cw / (TS * s)) | 1; VH = Math.ceil(ch / (TS * s)) | 1;
  cv.width = VW * TS; cv.height = VH * TS;
  cv.style.width = cv.width * s + 'px'; cv.style.height = cv.height * s + 'px';
  cv.style.left = (cw - cv.width * s) / 2 + 'px'; cv.style.top = (ch - cv.height * s) / 2 + 'px';
  $('sbox').style.setProperty('--s', Math.max(2, Math.min(s, 4))); ctx.imageSmoothingEnabled = false;
}
new ResizeObserver(resize).observe($('screenWrap'));

/* ---------- menú ---------- */
function toggleMenu() {
  if (mode != 'play' || DLG.on || BATTLE.on) return;
  const m = $('menu'), on = !m.classList.contains('on');
  if (on && (busy || P.moving)) return;
  m.classList.toggle('on', on); busy = on;
  if (on) {
    const lv = BATTLE.lvlOf(S.xp), next = ITEMS.xpFor(lv + 1);
    $('mStats').innerHTML = `<div><span>Nombre</span><b></b></div><div><span>Nivel</span><b>${lv} · ${ITEMS.rank(lv)}</b></div>
      <div><span>Energía</span><b>${S.hp}/${BATTLE.maxHp(S)}</b></div><div><span>Experiencia</span><b>${S.xp} (próximo nivel: ${next})</b></div>
      <div><span>Monedas</span><b>${S.coins}</b></div><div><span>Atributos</span><b>${ITEMS.ATTR.map(a => a.short + ' ' + ITEMS.stats(S)[a.id]).join(' · ')}</b></div><div><span>Duelos ganados</span><b>${S.defeated.length}</b></div>${SYNC.code ? `<div><span>Código de partida</span><b>${SYNC.code}</b></div>` : ''}<p class="goal">Objetivo: ${goal()}</p>`;
    $('mStats').querySelector('b').textContent = S.name;
    $('mNew').textContent = 'Nueva partida'; delete $('mNew').dataset.sure;
    $('mSave').hidden = locked(); $('mCode').hidden = !locked(); // sin código no se guarda: el alumno escribe el que le da su profe
    $('mMap').hidden = !ITEMS.has(S, 'mapamundi');
    const unread = S.msgs.filter(m => !m.read).length;
    $('mPhone').hidden = !ITEMS.has(S, 'movil'); $('mPhone').innerHTML = 'Móvil' + (unread ? `<span class="pip">${unread}</span>` : '');
    $('mPass').hidden = !ITEMS.has(S, 'pasaporte');
    $('mLib').hidden = !WORLD.FLAGS.libreta; if (WORLD.FLAGS.libreta) loadEnlaces();
    $('mOwl').hidden = !S.owl; $('mWard').hidden = !ITEMS.LIST.some(it => it.cat == 'ropa' && ITEMS.has(S, it.id));
    $('mAttr').innerHTML = 'Atributos' + (S.pts ? `<span class="pip">+${S.pts}</span>` : '');
    $('mProfe').hidden = !profe; mSel = 0; m.scrollTop = 0; menuHl();
  }
}
/* el menú se recorre con la cruceta (o flechas) y se elige con A */
let mSel = 0;
const menuOn = () => $('menu').classList.contains('on');
const menuBtns = () => [...$('menu').querySelectorAll('button')].filter(b => b.offsetParent);
function menuHl() { const L = menuBtns(); L.forEach((b, i) => b.classList.toggle('sel', i == mSel)); L[mSel] && L[mSel].scrollIntoView({ block: 'nearest' }); }
function menuNav(d) {
  const n = menuBtns().length; if (!n) return;
  if (d == 'up') mSel = (mSel + n - 1) % n; else if (d == 'down') mSel = (mSel + 1) % n; else return;
  blip(600, .03); menuHl();
}
$('mClose').onclick = () => toggleMenu();
/* paneles de tienda, mochila y atributos */
function sheet(kind, after) {
  busy = true; held.length = 0; touchDir = null; showPad(null);
  SHOP[kind](next => { busy = false; save(); if (next) next(); else after && after(); });
}
$('mBag').onclick = () => { toggleMenu(); sheet('bag', () => toggleMenu()); };
$('mAttr').onclick = () => { toggleMenu(); sheet('attrs', () => toggleMenu()); };
$('mPhone').onclick = () => { toggleMenu(); sheet('phone', () => toggleMenu()); };
$('mOwl').onclick = () => { toggleMenu(); sheet('owl', () => toggleMenu()); };
$('mPass').onclick = () => { toggleMenu(); sheet('passport', () => toggleMenu()); };
$('mLib').onclick = () => { toggleMenu(); sheet('libreta', () => toggleMenu()); };
/* Cuaderno de repaso: tabla «tema del informe → enlaces de Profe 2.0» (la misma que usa el panel del profe) */
let ENL = null;
function loadEnlaces() { if (!ENL) fetch('profe20-enlaces.json').then(r => r.json()).then(d => { ENL = d; }).catch(() => {}); }
$('mWard').onclick = () => { toggleMenu(); sheet('wardrobe', () => toggleMenu()); };
$('mOpts').onclick = () => { toggleMenu(); sheet('settings', () => toggleMenu()); };
$('mMap').onclick = () => { toggleMenu(); showMap(() => toggleMenu()); };
$('mSave').onclick = () => {
  save(true); blip(880, .08); setTimeout(() => blip(1175, .12), 90);
  const b = $('mSave'); b.textContent = '¡Partida guardada!'; b.classList.add('done');
  setTimeout(() => { b.textContent = 'Guardar partida'; b.classList.remove('done'); }, 1800);
};
$('mCoins').onclick = () => { S.coins += 500; save(); blip(990, .1); $('mCoins').textContent = `+500 monedas (tienes ${S.coins})`; };
$('mLevel').onclick = () => { S.xp = ITEMS.xpFor(BATTLE.lvlOf(S.xp) + 1); S.pts++; S.hp = BATTLE.maxHp(S); save(); blip(990, .1); $('mLevel').textContent = `Subir de nivel (ahora: ${BATTLE.lvlOf(S.xp)})`; };
$('mProfeOut').onclick = () => location.reload();
$('mCoords').onclick = () => { debug = !debug; $('mCoords').textContent = 'Coordenadas: ' + (debug ? 'sí' : 'no'); };
$('mHome').onclick = () => { toggleMenu(); warp({ to: 'casa', tx: 5, ty: 6, dir: 'right' }); };
$('mNew').onclick = () => {
  if ($('mNew').dataset.sure) { try { localStorage.removeItem(KEY); localStorage.removeItem('aventura_code'); } catch (e) {} location.reload(); return; }
  $('mNew').dataset.sure = 1; $('mNew').textContent = '¿Seguro? Se borrará todo. Pulsa otra vez';
};

/* ---------- sonido ---------- */
let ac = null;
function unlockAudio() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume && ac.resume(); } catch (e) {} }
function blip(freq, len = .05) {
  if (!ac || (S && S.opts && S.opts.mute)) return; // Ajustes → Sonido apagado
  try { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'square'; o.frequency.value = freq; g.gain.setValueAtTime(.04, ac.currentTime); g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + len); o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + len); } catch (e) {}
}

/* ---------- título, historia y creación de personaje ---------- */
const saved = loadSave();
$('tGo').textContent = saved ? `Pulsa A para continuar (${saved.name})` : 'Pulsa A para empezar';
function titleGo() {
  unlockAudio(); blip(660, .08); $('title').hidden = true;
  if (saved && WORLD.MAPS[saved.map]) {
    if (!SYNC.code) LEGACY = true; S = ITEMS.migrate(saved); restyle(); for (const k in compiled) delete compiled[k]; mode = 'play'; busy = false; enter(S.map, S.x, S.y, S.dir); unstick(); checkSight();
    // partidas de antes de elegir chico/chica: se pregunta una sola vez
    if (S.g !== 'o' && S.g !== 'a') {
      const set = g => { S.g = g; save(); };
      setTimeout(() => choose('¿Eres chico o chica?', 'Así el juego te hablará bien.', [
        { badge: '♂', name: 'Chico', desc: '', label: 'Chico', fn: () => set('o') },
        { badge: '♀', name: 'Chica', desc: '', label: 'Chica', fn: () => set('a') }]), 400);
    }
    return;
  }
  mode = 'story'; storyI = -1; $('story').hidden = false; storyNext();
}
let storyI = 0;
function storyNext() {
  const L = WORLD.STORY.intro;
  storyI++; blip(520, .04);
  if (storyI < L.length) { const t = $('stText'); t.classList.remove('in'); void t.offsetWidth; t.textContent = L[storyI]; t.classList.add('in'); return; }
  mode = 'create'; $('stText').hidden = true; $('stMore').hidden = true; $('create').hidden = false;
  setTimeout(() => $('cName').focus(), 60);
}
let lookI = 0;
$('cLooks').innerHTML = WORLD.PLAYERS.map((_, i) => `<button data-i="${i}" aria-label="Personaje ${i + 1}" class="${i ? '' : 'sel'}"><canvas width="16" height="16"></canvas></button>`).join('');
$('cLooks').querySelectorAll('button').forEach((b, i) => {
  const c = b.querySelector('canvas').getContext('2d'); c.drawImage(PX.makeSprite(WORLD.PLAYERS[i]), 0, 0, 16, 16, 0, 0, 16, 16);
  b.onclick = () => { lookI = i; $('cLooks').querySelectorAll('button').forEach(x => x.classList.toggle('sel', x === b)); };
});
/* evitar el zoom accidental en tabletas (Safari no respeta user-scalable=no al pellizcar ni al tocar dos veces) */
for (const t of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(t, e => e.preventDefault(), { passive: false });
document.addEventListener('dblclick', e => e.preventDefault(), { passive: false });
let genI = null;
$('cGen').querySelectorAll('button').forEach(b => b.onclick = () => { genI = b.dataset.g; $('cGen').classList.remove('need'); $('cGen').querySelectorAll('button').forEach(x => x.classList.toggle('sel', x === b)); });
$('cGo').onclick = () => {
  const nm = $('cName').value.trim().replace(/\s+/g, ' ');
  if (!nm) { $('cName').focus(); $('cName').placeholder = '¡Escribe tu nombre!'; return; }
  if (!genI) { $('cGen').classList.add('need'); blip(200, .1); return; }
  S = ITEMS.migrate({ v: 1, name: nm.charAt(0).toUpperCase() + nm.slice(1, 14), look: lookI, g: genI, hp: 20, xp: 0, coins: 0, defeated: [] });
  restyle(); for (const k in compiled) delete compiled[k]; $('cName').blur();
  $('fade').classList.add('on');
  setTimeout(() => {
    $('story').hidden = true; mode = 'play'; const s = WORLD.START; enter(s.map, s.x, s.y, s.dir);
    setTimeout(() => { $('fade').classList.remove('on'); setTimeout(() => say('Mamá', WORLD.STORY.mama), 500); }, 300);
  }, 300);
};
$('story').addEventListener('click', e => { if (mode == 'story') storyNext(); });
$('title').addEventListener('click', () => { if (mode == 'title' && !lpDone) titleGo(); lpDone = false; });

/* escribir un código para seguir una partida en este dispositivo */
let codeIn = false; // true si la caja de código se abre desde el menú, dentro de la partida
function openCodeBox(inGame) {
  codeIn = inGame; mode = 'codeBox'; $('codeBox').hidden = false; $('kCode').value = ''; $('kErr').textContent = ''; $('kWarn').hidden = inGame || !loadSave(); setTimeout(() => $('kCode').focus(), 50);
}
$('tCodeBtn').addEventListener('click', e => { e.stopPropagation(); if (mode == 'title') openCodeBox(false); });
$('mCode').onclick = () => { toggleMenu(); if (mode == 'play') openCodeBox(true); };
$('kCancel').onclick = () => { $('codeBox').hidden = true; mode = codeIn ? 'play' : 'title'; };
$('kCode').addEventListener('keydown', e => { if (e.key == 'Enter') { e.preventDefault(); e.stopPropagation(); $('kOk').click(); } });
$('kOk').onclick = async () => {
  let c = $('kCode').value.trim().toUpperCase().replace(/\s+/g, '');
  if (!/^[A-Z]{2,8}-?\d{4}$/.test(c)) { $('kErr').textContent = 'Escribe el código, por ejemplo LUNA-4827.'; return; }
  if (!c.includes('-')) c = c.replace(/(\d{4})$/, '-$1');
  $('kErr').textContent = 'Buscando…';
  try {
    const r = await syncFetch('/api/load?code=' + encodeURIComponent(c)), j = await r.json().catch(() => ({}));
    if (!r.ok) { $('kErr').textContent = j.error || 'No se ha podido recuperar.'; return; }
    localStorage.setItem('aventura_code', c);
    if (j.fresh) { // código sin estrenar
      if (codeIn && S) { SYNC.code = c; SYNC.last = ''; $('codeBox').hidden = true; mode = 'play'; save(true); loadConfig(); announceCode(); return; } // lo que ya llevas se guarda con el código
      localStorage.removeItem(KEY); location.reload(); return; // desde el título: empieza una partida nueva con ese código
    }
    localStorage.setItem(KEY, JSON.stringify(j.save)); location.reload();
  } catch (e) { $('kErr').textContent = 'No hay conexión. Inténtalo otra vez.'; }
};

/* ---------- MODO PROFE: probar cualquier parte sin empezar de cero ----------
   Mantén pulsado el título 3 segundos (o tecla P) y escribe el código.
   Usa otra partida guardada (no toca la del jugador). */
const PROFE_CODE = 'saberia';
let lpT = 0, lpDone = false;
$('title').addEventListener('pointerdown', () => { clearTimeout(lpT); lpT = setTimeout(() => { lpDone = true; profeAsk(); }, 3000); });
for (const t of ['pointerup', 'pointerleave', 'pointercancel']) $('title').addEventListener(t, () => clearTimeout(lpT));
function profeAsk() {
  if (mode != 'title') return;
  mode = 'profeCode'; $('profeBox').hidden = false; $('pCode').value = ''; $('pErr').textContent = ''; setTimeout(() => $('pCode').focus(), 50);
}
$('pCancel').onclick = () => { $('profeBox').hidden = true; mode = 'title'; };
$('pOk').onclick = () => {
  if ($('pCode').value.trim().toLowerCase() != PROFE_CODE) { $('pErr').textContent = 'Código incorrecto.'; blip(150, .1); return; }
  $('profeBox').hidden = true; $('pCode').blur(); unlockAudio(); mode = 'profe'; $('title').hidden = true; profePanel();
};
$('pCode').addEventListener('keydown', e => { if (e.key == 'Enter') { e.preventDefault(); e.stopPropagation(); $('pOk').click(); } });
const ALL = ['leo', 'clara', 'bruno', 'elvira'];
const CHECKPOINTS = [
  { name: 'Empezar de cero', desc: 'En casa, recién levantado, antes del tutorial.', map: 'casa', x: 7, y: 4, dir: 'left', s: {} },
  { name: 'Tutorial hecho', desc: 'Sales del colegio con la misión del Mapamundi.', map: 'pueblo', x: 7, y: 15, dir: 'down', s: { tut: 1, mq: 1, coins: 10 } },
  { name: 'Con el recado del Decano', desc: 'En el bosque, con el recado sin descifrar (cuentas).', map: 'bosque', x: 12, y: 30, dir: 'right', s: { tut: 1, mq: 2, coins: 24, xp: 18, defeated: ['leo'], owned: ['recado'] } },
  { name: 'Recado descifrado', desc: 'En la Calle del Ábaco, delante de la casa de Andra.', map: 'pueblo', x: 18, y: 26, dir: 'up', s: { tut: 1, mq: 3, coins: 24, xp: 28, defeated: ['leo'], owned: ['recado'] } },
  { name: 'Con el Mapamundi', desc: 'En el bosque, misión 1 terminada; faltan Clara, Bruno y Elvira.', map: 'bosque', x: 12, y: 30, dir: 'right', s: { tut: 1, mq: 5, coins: 40, xp: 40, defeated: ['leo'], owned: ['mapamundi'] } },
  { name: 'Capítulo 1 casi acabado', desc: 'Todos los aprendices vencidos, nivel 3, 150 monedas.', map: 'bosque', x: 10, y: 10, dir: 'up', s: { tut: 1, mq: 5, coins: 150, xp: 110, defeated: ALL, owned: ['mapamundi'] } },
  { name: 'Misión del móvil', desc: 'En casa, con todos los aprendices vencidos y 80 monedas: habla con mamá.', map: 'casa', x: 6, y: 5, dir: 'down', s: { tut: 1, mq: 5, coins: 80, xp: 110, defeated: ALL, owned: ['mapamundi'] } },
  { name: 'Misión del amigo (Tom)', desc: 'En el bosque, más abajo de la guarida del Trol, con el móvil: sube unos pasos y mamá te llamará.', map: 'bosque', x: 7, y: 11, dir: 'up', s: { tut: 1, mq: 5, pq: 3, pqF: 30, coins: 60, xp: 110, defeated: ALL, owned: ['mapamundi', 'movil'] } },
  { name: 'Leyenda · entrada de la cueva', desc: 'Junto a las rocas de la guarida, con las misiones 1 a 3 hechas: lee la placa.', map: 'bosque', x: 10, y: 2, dir: 'up', s: { tut: 1, mq: 5, pq: 3, pqF: 30, xq: 2, coins: 60, xp: 110, defeated: ALL, owned: ['mapamundi', 'movil'] } },
  { name: 'Leyenda · pista 2 (zorro)', desc: 'En el bosque, junto a la hierba alta: sale seguro el Zorro Pergamino. Código 4827.', map: 'bosque', x: 9, y: 27, dir: 'down', s: { tut: 1, mq: 5, pq: 3, pqF: 30, xq: 2, sq: 2, sqCode: '4827', coins: 60, xp: 110, defeated: ALL, owned: ['mapamundi', 'movil', 'leyenda'] } },
  { name: 'Leyenda · pista 3 (Abuelo)', desc: 'En el pueblo, delante del Abuelo Tomás (duelo de repaso). Código 4827.', map: 'pueblo', x: 10, y: 8, dir: 'down', s: { tut: 1, mq: 5, pq: 3, pqF: 30, xq: 2, sq: 3, sqCode: '4827', coins: 60, xp: 110, defeated: ALL, owned: ['mapamundi', 'movil', 'leyenda'] } },
  { name: 'Leyenda · puzzle del claro', desc: 'En el claro junto a la cueva, con las piedras brillando. Código 4827.', map: 'bosque', x: 17, y: 4, dir: 'up', s: { tut: 1, mq: 5, pq: 3, pqF: 30, xq: 2, sq: 4, sqCode: '4827', coins: 60, xp: 110, defeated: ALL, owned: ['mapamundi', 'movil', 'leyenda'] } },
  { name: 'Leyenda · el código', desc: 'Delante de la roca gris del pueblo, con los 4 dígitos (4 · 8 · 2 · 7).', map: 'pueblo', x: 25, y: 13, dir: 'right', s: { tut: 1, mq: 5, pq: 3, pqF: 30, xq: 2, sq: 5, sqCode: '4827', coins: 60, xp: 110, defeated: ALL, owned: ['mapamundi', 'movil', 'leyenda'] } },
  { name: 'Casa del árbol · Tom va a llamar', desc: 'Leyenda acabada, junto a la roca gris. Da un paso y Tom llama con las indicaciones (la ciudad sigue cerrada).', map: 'pueblo', x: 26, y: 14, dir: 'down', s: { tut: 1, mq: 5, pq: 3, pqF: 30, xq: 2, sq: 6, sqCode: '4827', coins: 60, xp: 200, defeated: ALL, owned: ['mapamundi', 'movil', 'leyenda'] } },
  { name: 'El Reto (sala del cole)', desc: 'Dentro de la sala El Reto del colegio (se abre tras la casa del árbol), nivel 4: habla con la presentadora para jugar.', map: 'reto', x: 5, y: 5, dir: 'up', s: { tut: 1, mq: 5, pq: 3, pqF: 30, xq: 2, sq: 6, sqL: 1, tc: 2, sqCode: '4827', coins: 60, xp: 200, defeated: ALL, owned: ['mapamundi', 'movil', 'leyenda'] } },
  { name: 'Ciudad · camino cortado (árbol)', desc: 'En el pueblo, delante del árbol caído y del Guarda Olmo: no se puede pasar todavía.', map: 'pueblo', x: 25, y: 15, dir: 'right', s: { tut: 1, mq: 5, pq: 3, pqF: 30, xq: 2, sq: 5, sqCode: '4827', coins: 60, xp: 200, defeated: ALL, owned: ['mapamundi', 'movil', 'leyenda'] } },
  { name: 'Ciudad de Concordia', desc: 'Con la leyenda resuelta: el árbol ya no está y puedes entrar en la ciudad.', map: 'ciudad', x: 2, y: 18, dir: 'right', s: { tut: 1, mq: 5, pq: 3, pqF: 30, xq: 2, sq: 6, tc: 2, sqCode: '4827', coins: 60, xp: 200, defeated: ALL, owned: ['mapamundi', 'movil', 'leyenda'] } },
  { name: 'Ciudad · comisaría (Alcalde por un día)', desc: 'En la Ciudad de Concordia, ya avisado de las elecciones: ve a la comisaría y supera a los 3 agentes.', map: 'ciudad', x: 18, y: 26, dir: 'up', s: { tut: 1, mq: 5, pq: 3, pqF: 30, xq: 2, sq: 6, tc: 2, sqCode: '4827', cq: 1, coins: 60, xp: 200, defeated: ALL, owned: ['mapamundi', 'movil', 'leyenda'] } },
  { name: 'Ciudad · al ayuntamiento', desc: 'Inscrito en la comisaría: delante del ayuntamiento, a hablar con el alcalde.', map: 'ciudad', x: 22, y: 9, dir: 'up', s: { tut: 1, mq: 5, pq: 3, pqF: 30, xq: 2, sq: 6, tc: 2, sqCode: '4827', cq: 2, coins: 80, xp: 270, defeated: [...ALL, 'pol1', 'pol2', 'pol3'], owned: ['mapamundi', 'movil', 'leyenda'] } },
  { name: 'Ciudad · concejalías (en orden)', desc: 'Dentro del ayuntamiento, con el alcalde ya hablado: la 1.ª concejalía (Servicios Sociales) está abierta; al acabar se abre la siguiente.', map: 'ayto', x: 8, y: 11, dir: 'up', s: { tut: 1, mq: 5, pq: 3, pqF: 30, xq: 2, sq: 6, tc: 2, sqCode: '4827', cq: 3, coins: 80, xp: 300, defeated: [...ALL, 'pol1', 'pol2', 'pol3'], owned: ['mapamundi', 'movil', 'leyenda'] } },
  { name: 'Ciudad · proceso electoral', desc: 'Con las 6 concejalías revisadas: habla con el alcalde para empezar la campaña, la votación y las pistas del gruñón.', map: 'ayto', x: 8, y: 6, dir: 'up', s: { tut: 1, mq: 5, pq: 3, pqF: 30, xq: 2, sq: 6, tc: 2, sqCode: '4827', cq: 9, coins: 120, xp: 420, defeated: [...ALL, 'pol1', 'pol2', 'pol3'], owned: ['mapamundi', 'movil', 'leyenda'] } },
  { name: 'Ciudad · recuento (2.ª parte electoral)', desc: 'Con campaña, votación y testigo hechos: habla con el alcalde para el recuento; luego pistas 2 y 3, el gruñón, Andra y Plumo.', map: 'ayto', x: 8, y: 6, dir: 'up', s: { tut: 1, mq: 5, pq: 3, pqF: 30, xq: 2, sq: 6, tc: 2, sqCode: '4827', cq: 13, coins: 150, xp: 520, defeated: [...ALL, 'pol1', 'pol2', 'pol3'], owned: ['mapamundi', 'movil', 'leyenda'] } },
  { name: 'Cueva del Trol (abierta)', desc: 'Con la ciudad terminada y Plumo: la cueva del Trol está abierta (en modo profe siempre lo está). Rocas al norte del bosque.', map: 'bosque', x: 10, y: 3, dir: 'up', s: { tut: 1, mq: 5, pq: 3, pqF: 30, xq: 2, sq: 6, sqL: 1, tc: 2, sqCode: '4827', cq: 20, coins: 300, xp: 650, defeated: [...ALL, 'pol1', 'pol2', 'pol3'], owl: { xp: 0 }, owned: ['mapamundi', 'movil', 'leyenda'] } },
  { name: 'Partida con todo', desc: 'Nivel 5, 5000 monedas, Plumo, las obras pagadas y todo comprado.', map: 'pueblo', x: 15, y: 13, dir: 'down', s: { tut: 1, mq: 5, coins: 5000, xp: 225, defeated: ALL, owl: { xp: 0 }, town: ['fuente', 'mercado', 'aula'], xq: 2, sq: 6, tc: 2, sqCode: '4827', pq: 3, all: true } }
];
function profePanel() {
  SHOP.open({ title: 'Modo profe', hello: 'Elige desde dónde quieres probar. Se guarda en una partida aparte: la tuya no se toca.',
    onClose: next => { if (next) next(); else { mode = 'title'; $('title').hidden = false; } },
    rows: () => [{ badge: 'VER', name: 'Progreso de los testers', desc: 'Cómo va cada persona que juega con tu enlace de Claude.', btn: { label: 'Ver', fn: () => { SHOP.close(testersPanel); } } },
      ...CHECKPOINTS.map(c => ({ badge: 'IR', name: c.name, desc: c.desc, btn: { label: 'Jugar', fn: () => { SHOP.close(() => profeStart(c)); } } }))] });
}
const ago = t => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'ahora mismo' : m < 60 ? `hace ${m} min` : m < 1440 ? `hace ${Math.round(m / 60)} h` : `hace ${Math.round(m / 1440)} días`; };
async function testersPanel() {
  let list = null, err = '';
  try { list = await cloudList(); } catch (e) { err = 'No se ha podido cargar. Inténtalo de nuevo en un momento.'; }
  if (!list && !err) err = 'El progreso de los testers solo se ve abriendo el juego desde tu enlace de Claude, con tu sesión iniciada.';
  const MQ = ['sin empezar', 'buscar al Decano', 'descifrar el recado', 'llevar el recado a Andra', 'volver con el Decano', 'terminada'];
  SHOP.open({ title: 'Progreso de los testers', onClose: () => profePanel(), head: () => list ? `${list.length} ${list.length == 1 ? 'tester' : 'testers'}` : '',
    hello: err, empty: err || 'Todavía no ha jugado nadie con tu enlace (o no han guardado aún).',
    rows: () => (list || []).map(t => ({ badge: 'Nv ' + t.lvl, name: String(t.name || '¿?'),
      desc: `${t.tut ? 'Tutorial hecho' : 'Sin tutorial'} · Mapamundi: ${MQ[t.mq] || '?'} · Duelos ganados ${(t.defeated || []).length}/4 · ${t.coins} monedas${t.owl ? ' · Plumo nv ' + t.owl : ''}${t.town && t.town.length ? ' · Obras ' + t.town.length + '/3' : ''}. Está en: ${t.place}. Objetivo: ${t.goal}`,
      tag: t.at ? ago(t.at) : '' })) });
}
function profeStart(c) {
  KEY = 'aventura_save_profe'; profe = true; WORLD.FLAGS.ciudad = true; WORLD.FLAGS.cueva = true; WORLD.FLAGS.libreta = true; // en modo profe la ciudad siempre está abierta
  const { all, ...s } = c.s;
  S = ITEMS.migrate({ v: 1, name: 'Profe', look: 0, hp: 20, xp: 0, coins: 0, defeated: [], ...JSON.parse(JSON.stringify(s)) });
  if (all) for (const it of ITEMS.LIST) if (it.perm && it.cat != 'clave' && !ITEMS.has(S, it.id)) S.owned.push(it.id);
  S.hp = BATTLE.maxHp(S); restyle(); for (const k in compiled) delete compiled[k];
  $('title').hidden = true; mode = 'play'; busy = false; enter(c.map, c.x, c.y, c.dir, true); save(); banner('Modo profe · ' + c.name);
}

/* fondo del título: el pueblo */
enter('pueblo', 14, 10, 'down', true);
resize();
let last = performance.now();
function loop(now) { const dt = Math.min(.05, (now - last) / 1000); last = now; update(dt); draw(); requestAnimationFrame(loop); }
requestAnimationFrame(loop);
/* lo que usan las misiones */
/* Plumo: lo regala el alcalde al final de la Misión 5 (todavía no se consigue en ningún otro sitio) */
function giveOwl(name, lines, after) {
  say(name, lines, () => { S.owl = { xp: 0 }; Object.assign(OWL, { tx: P.x, ty: P.y, px: P.px, py: P.py - 20 }); blip(990, .1); setTimeout(() => blip(1320, .2), 120); save(); say('', WORLD.STORY.owlGot, after); });
}
const API = { get S() { return S; }, locked, giveOwl, say, fight, banner, save, sfx: blip, walkOut, refresh, showMap: () => showMap(), choose, panel, lost, recompile, msg: phoneMsg,
  face: d => { P.dir = d; }, phone: () => sheet('phone'), go: (map, x, y, dir, after) => warp({ to: map, tx: x, ty: y, dir }, after) };
window.GAME = { lost, get code() { return SYNC.code; }, get enlaces() { return ENL; }, TV_NAMES, get lastSay() { return lastSay; }, reread: () => lastSay && say(lastSay.name, lastSay.lines, null, true), fmt, tip, giveOwl, callTom: () => QUESTS.callTom(API), call: () => say('Mamá', WORLD.STORY.call.map(l => l.replace('{goal}', goal()))), P, get MAP() { return MAP; }, get S() { return S; }, enter, say, save, sfx: blip, recompile, restyle, useKey: id => QUESTS.useKey(id, API) };
})();
