/* =========================================================
   COMBATE: duelos de sabiduría por turnos.
   Acertar = Golpe de Sabiduría. Fallar = el rival contraataca.
   ========================================================= */
const BATTLE = (() => {
const $ = id => document.getElementById(id);
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
let st = null;
const lvlOf = ITEMS.lvlOf;
const maxHp = S => 22 + 2 * lvlOf(S.xp);

function sprite(cvs, src, fx, size) {
  cvs.width = size; cvs.height = size; const c = cvs.getContext('2d'); c.imageSmoothingEnabled = false;
  c.clearRect(0, 0, size, size); c.drawImage(src, fx * size, 0, size, size, 0, 0, size, size);
}
function bars() {
  const set = (el, hp, max) => { const p = Math.max(0, hp) / max; el.style.width = p * 100 + '%'; el.className = p > .5 ? '' : p > .2 ? 'mid' : 'low'; };
  set($('bFoeBar'), st.foe.hp, st.foe.max); set($('bMeBar'), st.S.hp, maxHp(st.S));
  $('bMeHp').textContent = `${Math.max(0, st.S.hp)}/${maxHp(st.S)}`;
}
function shake(id) { const e = $(id); e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit'); }

/* mensajes y preguntas */
function msg(text, then) {
  st.phase = 'msg'; st.then = then; $('bBag').hidden = true;
  $('bOpts').innerHTML = ''; $('bOpts').hidden = true;
  $('bMsg').textContent = text; $('bMsg').classList.add('more');
}
function ask() {
  st.crossed = [];
  if (st.foe.puzzle) { st.ch = st.foe.puzzle[st.step]; return showQ(); }
  const ch = st.ch = CONTENT.challenge(st.topic, st.foe.level);
  // Plumo (nivel 2): tras el primer fallo del duelo, tacha una incorrecta
  if (st.owlHint) { st.owlHint = false; crossWrong(1); return msg('Plumo ulula bajito y tacha una respuesta incorrecta con el ala.', showQ); }
  // Suerte: a partir de 2 puntos, a veces tacha sola una respuesta incorrecta
  if (!st.foe.practice && Math.random() < .03 * (ITEMS.stats(st.S).sue - 1)) {
    crossWrong(1);
    return msg('¡Qué suerte! Una respuesta incorrecta se ha tachado sola.', showQ);
  }
  showQ();
}
function crossWrong(n) {
  const wrong = st.ch.opts.map((v, i) => i).filter(i => st.ch.opts[i] != st.ch.ok && !st.crossed.includes(i));
  for (let k = 0; k < n && wrong.length; k++) st.crossed.push(wrong.splice(R(0, wrong.length - 1), 1)[0]);
}
function showQ() {
  const ch = st.ch;
  st.phase = 'q'; st.sel = ch.opts.findIndex((v, i) => !st.crossed.includes(i));
  $('bMsg').textContent = ch.q; $('bMsg').classList.remove('more');
  const o = $('bOpts'); o.hidden = false;
  o.innerHTML = ch.opts.map((t, i) => `<button data-i="${i}"${st.crossed.includes(i) ? ' class="x" aria-disabled="true"' : ''}><b>${i + 1}</b>${t}</button>`).join('');
  o.querySelectorAll('button').forEach(b => b.onclick = () => answer(+b.dataset.i));
  $('bBag').hidden = !!(st.foe.practice || st.foe.puzzle);
  hl();
}
function hl() { $('bOpts').querySelectorAll('button').forEach((b, i) => b.classList.toggle('sel', i == st.sel)); }
function answer(i) {
  if (st.phase != 'q' || st.crossed.includes(i)) return;
  const v = st.ch.opts[i], S = st.S, A = ITEMS.stats(S), btn = $('bOpts').children[i];
  st.phase = 'wait'; $('bBag').hidden = true;
  if (typeof TEMAS != 'undefined') TEMAS.record(S, st.ch, v == st.ch.ok); // informe del alumno: solo cuenta el primer intento
  if (st.foe.onAns) st.foe.onAns(v == st.ch.ok); // sala El Reto: récord de aciertos seguidos
  if (st.foe.puzzle) return puzzleAnswer(i, v == st.ch.ok, btn);
  if (v == st.ch.ok) {
    btn.classList.add('ok'); GAME.sfx(880, .08);
    st.streak++;
    // equilibrio: con nivel 1 hacen falta al menos 4 aciertos (ver CLAUDE.md)
    let dmg = 2 + lvlOf(S.xp) + A.sab + R(0, 1);
    const combo = st.streak >= 3 ? A.con : 0; dmg += combo; // racha: desde el 3.er acierto seguido
    const crit = Math.random() < .04 + .02 * A.sue; if (crit) dmg += 3;
    const boost = st.boost; st.boost = null;
    if (boost) dmg *= 2;
    let heal = 0;
    if (boost == 'destello') { const m = maxHp(S); heal = Math.min(6, m - S.hp); S.hp += heal; }
    st.foe.hp -= dmg; st.good++;
    let t = `¡Correcto! Lanzas un Golpe de Sabiduría${crit ? '… ¡CRÍTICO!' : '.'}`;
    if (boost) t = `¡Correcto! ¡${ITEMS.BY[boost].name}!${crit ? ' ¡Y es CRÍTICO!' : ''}`;
    if (combo) t += ` ¡Racha de ${st.streak}!`;
    t += ` ${st.foe.name} pierde ${dmg} PS.`;
    if (heal) t += ` Recuperas ${heal} PS.`;
    setTimeout(() => { shake('bFoe'); bars(); msg(t, () => st.foe.hp <= 0 ? win() : ask()); }, 350);
  } else {
    btn.classList.add('ko'); GAME.sfx(150, .15);
    st.streak = 0;
    const owl = st.foe.practice ? 0 : ITEMS.owlLevel(S);
    if (owl >= 2 && !st.owlHintUsed) st.owlHint = st.owlHintUsed = true;
    $('bOpts').querySelectorAll('button').forEach(b => { if (b.textContent.slice(1) == st.ch.ok) b.classList.add('ok'); });
    const raw = st.foe.atk + R(0, 1), blocked = Math.max(0, Math.min(A.esc - 1, raw - 1));
    let hurt = raw - blocked, guard = false;
    if (owl >= 4 && !st.owlGuard && hurt > 1) { st.owlGuard = guard = true; hurt = Math.ceil(hurt / 2); } // Plumo se pone delante
    const fail = `¡Uy! La respuesta correcta era «${st.ch.ok}». ${st.ch.exp}`;
    if (st.foe.practice) { setTimeout(() => msg(fail, () => msg('En el duelo de práctica no pierdes energía. ¡Sigue intentándolo!', ask)), 600); return; }
    if (st.ink) { st.ink = false; setTimeout(() => msg(fail, () => { shake('bMe'); msg(`${st.foe.name} contraataca… ¡pero tu Escudo de Tinta para el golpe! No pierdes energía.`, ask); }), 600); return; }
    setTimeout(() => msg(fail, () => {
      S.hp -= hurt; shake('bMe'); bars(); GAME.sfx(200, .1);
      msg(`${st.foe.name} contraataca: pierdes ${hurt} PS.${guard ? ' ¡Plumo se pone delante y para la mitad!' : blocked ? ` (Tu Escudo para ${blocked}).` : ''}`, () => S.hp <= 0 ? lose() : ask());
    }), 600);
  }
}

/* enigma (recados en clave…): sin daño; al fallar se tacha y se repite la cuenta */
function puzzleAnswer(i, ok, btn) {
  if (ok) {
    btn.classList.add('ok'); GAME.sfx(880, .08);
    st.step++; st.foe.hp--;
    setTimeout(() => { shake('bFoe'); bars(); msg(`¡Correcto! ${st.ch.exp}`, () => st.step >= st.foe.puzzle.length ? win() : ask()); }, 350);
  } else {
    btn.classList.add('ko'); GAME.sfx(150, .15);
    setTimeout(() => msg(`No es ${st.ch.opts[i]}. ${st.ch.hint || ''} ¡Inténtalo otra vez!`, () => { st.crossed.push(i); showQ(); }), 500);
  }
}

/* mochila dentro del duelo: usar algo no gasta el turno */
function bag() {
  if (!st || st.phase != 'q' || st.foe.practice) return;
  const S = st.S, list = [];
  for (const it of ITEMS.LIST) {
    if (it.cat == 'equipo' || it.cat == 'clave') continue;
    if (it.perm ? !ITEMS.has(S, it.id) : !ITEMS.count(S, it.id)) continue;
    let off = '';
    if (it.heal && S.hp >= maxHp(S)) off = 'Ya tienes toda la energía.';
    if (it.id == 'pista' && st.ch.opts.length - st.crossed.length <= 2) off = 'Ya quedan pocas respuestas.';
    if (it.id == 'tinta' && st.ink) off = 'Tu Escudo de Tinta ya está activo.';
    if (!it.perm && st.usedItem) off = 'Solo puedes usar una pócima o un conjuro por duelo.';
    if (it.perm && st.used.includes(it.id)) off = 'Ya lo has usado en este duelo.';
    if (it.perm && st.boost) off = 'Ya tienes un ataque preparado.';
    list.push({ it, off, n: it.perm ? '1 vez' : '×' + ITEMS.count(S, it.id) });
  }
  st.phase = 'bag'; st.bagList = list; st.sel = 0; $('bBag').hidden = true;
  $('bMsg').textContent = list.length ? '¿Qué usas? Solo 1 pócima o conjuro por duelo (no gasta turno).' : 'Tu mochila está vacía. Compra pócimas y conjuros en la Tienda del Saber.';
  const o = $('bOpts');
  o.innerHTML = list.map((x, i) => `<button data-i="${i}"${x.off ? ' class="off"' : ''}>${x.it.name}<small>${x.n}</small></button>`).join('') + `<button class="back" data-i="${list.length}">Volver</button>`;
  o.querySelectorAll('button').forEach(b => b.onclick = () => { st.sel = +b.dataset.i; useSel(); });
  hl();
}
function useSel() {
  if (st.phase != 'bag') return;
  const x = st.bagList[st.sel];
  if (!x) return showQ();
  if (x.off) { GAME.sfx(150, .1); $('bMsg').textContent = x.off; return; }
  const S = st.S, it = x.it;
  st.phase = 'wait'; GAME.sfx(990, .12);
  if (it.perm) { st.used.push(it.id); st.boost = it.id; return msg(`Preparas ${it.name}. ¡Acierta la pregunta para lanzarlo!`, showQ); }
  ITEMS.take(S, it.id); st.usedItem = true; GAME.save();
  if (it.heal) { const before = S.hp; S.hp = Math.min(maxHp(S), S.hp + it.heal); bars(); return msg(`Usas ${it.name}: recuperas ${S.hp - before} PS.`, showQ); }
  if (it.id == 'pista') { crossWrong(2); return msg('El Conjuro Pista tacha dos respuestas incorrectas.', showQ); }
  if (it.id == 'tinta') { st.ink = true; return msg('Te rodea un Escudo de Tinta: tu próximo fallo no te quitará energía.', showQ); }
  showQ();
}
function win() {
  const S = st.S, f = st.foe, before = lvlOf(S.xp);
  const xp = f.noReward ? 0 : f.puzzle ? 10 : f.practice ? 5 : f.wild ? 5 + f.level * 3 : 10 + f.level * 8;
  const coins = f.puzzle ? (f.prize | 0) : f.practice ? 0 : Math.round((f.wild ? 2 + f.level : 8 + 5 * Math.min(f.level, 5)) * (f.coinsMul == null ? 1 : f.coinsMul));
  S.xp += xp; S.coins += coins;
  const owlHeal = !f.practice && !f.puzzle && !f.noReward && ITEMS.owlLevel(S) >= 3 ? Math.min(4, maxHp(S) - S.hp) : 0; S.hp += owlHeal;
  $('bFoe').classList.add('gone'); GAME.sfx(660, .1);
  const after = lvlOf(S.xp), up = after - before;
  msg(f.puzzle ? f.done : f.reto ? `¡Rival superado: ${f.name}!` : f.chest ? '¡El Candadón se rinde y se abre!' : f.wild ? `¡${f.name} se ha calmado y vuelve a la hierba!` : `¡Has ganado el duelo contra ${f.name}!`, () =>
    msg((f.noReward ? (f.noRewardMsg || '¡Bien jugado! Los premios de la consola solo se ganan la primera vez.') : coins ? `Consigues ${xp} de experiencia y ${coins} monedas.` : `Consigues ${xp} de experiencia.`) + (owlHeal ? ` Plumo te anima: recuperas ${owlHeal} PS.` : ''), () => {
      if (up > 0) {
        S.pts = (S.pts || 0) + up; S.hp = maxHp(S); bars(); GAME.sfx(990, .2);
        msg(`¡Subes al nivel ${after}! Tu energía máxima aumenta y te recuperas. Tu rango: ${ITEMS.rank(after)}.`, () =>
          msg(`Ganas ${up == 1 ? '1 punto' : up + ' puntos'} de saber. Repártelos en Menú → Atributos.`, () =>
            GAME.code && (after <= 3 || after % 3 == 0) ? msg(`Recuerda apuntar tu código de partida: ${GAME.code}. Lo copias en Menú → Ajustes.`, () => end(true)) : end(true)));
      } else end(true);
    }));
}
function lose() { msg('¡Te has quedado sin energía!', () => end(false)); }
function end(won) {
  const cb = st.onEnd; $('battle').classList.remove('on'); st = null; BATTLE.on = false;
  setTimeout(() => cb(won), 50);
}

/* arranque */
function start(o) {
  st = { ...o, good: 0, step: 0, streak: 0, used: [], crossed: [], boost: null, ink: false, phase: 'intro' }; BATTLE.on = true;
  const fhp = o.foe.hp + ITEMS.extraHp(o.foe);
  st.foe = { ...o.foe, hp: fhp, max: fhp };
  const b = $('battle'); b.classList.remove('on'); void b.offsetWidth; b.classList.add('on');
  $('bFoe').classList.remove('gone', 'hit');
  if (o.foe.icon) sprite($('bFoeSpr'), o.foe.icon, 0, 12);
  else if (o.foe.monster) sprite($('bFoeSpr'), o.foe.monster, 0, 32); else sprite($('bFoeSpr'), PX.makeSprite(o.foe.look), 0, 16);
  sprite($('bMeSpr'), PX.makeSprite(o.me), 3, 16);
  $('bFoeSpr').classList.toggle('big', !!(o.foe.monster || o.foe.icon));
  $('bFoeTag').textContent = o.foe.puzzle ? 'Clave' : 'PS';
  $('bFoeName').textContent = o.foe.name; $('bFoeLv').textContent = o.foe.puzzle ? '' : 'Nv. ' + o.foe.level;
  $('bMeName').textContent = o.S.name; $('bMeLv').textContent = 'Nv. ' + lvlOf(o.S.xp);
  bars();
  $('bOpts').hidden = true; $('bBag').hidden = true; $('bMsg').textContent = ''; $('bMsg').classList.remove('more');
  if (o.foe.intro) { const L = o.foe.intro, nx = i => i < L.length ? msg(L[i], () => nx(i + 1)) : ask(); setTimeout(() => nx(0), 700); return; }
  setTimeout(() => msg(o.foe.wild ? `¡Un ${o.foe.name} salvaje salta de la hierba!` : o.foe.practice ? `¡Duelo de práctica con ${o.foe.name}!` : `¡${o.foe.name} te reta a un duelo de sabiduría!`,
    () => msg(o.foe.practice ? 'Elige la respuesta tocándola (o con los números 1-4). ¡Adelante!' : o.foe.wild ? 'Los Saberones te ponen a prueba con todo lo aprendido. ¡Demuestra lo que sabes!' : '¡Responde bien para lanzar Golpes de Sabiduría!', ask)), 700);
}
function a() {
  if (!st) return;
  if (st.phase == 'msg') { const t = st.then; st.phase = 'wait'; GAME.sfx(660, .04); t && t(); }
  else if (st.phase == 'q') answer(st.sel);
  else if (st.phase == 'bag') useSel();
}
function b() {
  if (!st) return;
  if (st.phase == 'q') { GAME.sfx(520, .04); bag(); }
  else if (st.phase == 'bag') { GAME.sfx(440, .04); showQ(); }
}
function nav(d) {
  if (!st || (st.phase != 'q' && st.phase != 'bag')) return;
  const n = $('bOpts').children.length, cols = 2, skip = i => st.phase == 'q' && st.crossed.includes(i);
  const step = { right: 1, left: -1, down: cols, up: -cols }[d];
  let i = st.sel + step;
  while (i >= 0 && i < n && skip(i)) i += step;
  if (i >= 0 && i < n) st.sel = i;
  hl();
}
function num(k) {
  if (!st) return;
  if (st.phase == 'q' && k <= st.ch.opts.length) answer(k - 1);
  else if (st.phase == 'bag' && k <= $('bOpts').children.length) { st.sel = k - 1; useSel(); }
}
$('bMsg').addEventListener('click', () => { if (st && st.phase == 'msg') a(); });

$('bBag').addEventListener('click', () => b());

return { start, a, b, nav, num, on: false, lvlOf, maxHp };
})();
