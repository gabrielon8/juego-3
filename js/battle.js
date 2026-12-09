/* =========================================================
   COMBATE: duelos de sabiduría por turnos.
   Acertar = Golpe de Sabiduría. Fallar = el rival contraataca.
   ========================================================= */
const BATTLE = (() => {
const $ = id => document.getElementById(id);
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
let st = null;
const lvlOf = xp => 1 + Math.floor(xp / 50);
const maxHp = S => 18 + 2 * lvlOf(S.xp);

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
  st.phase = 'msg'; st.then = then;
  $('bOpts').innerHTML = ''; $('bOpts').hidden = true;
  $('bMsg').textContent = text; $('bMsg').classList.add('more');
}
function ask() {
  const ch = st.ch = CONTENT.challenge(st.topic, st.foe.level);
  st.phase = 'q'; st.sel = 0;
  $('bMsg').textContent = ch.q; $('bMsg').classList.remove('more');
  const o = $('bOpts'); o.hidden = false;
  o.innerHTML = ch.opts.map((t, i) => `<button data-i="${i}"><b>${i + 1}</b>${t}</button>`).join('');
  o.querySelectorAll('button').forEach(b => b.onclick = () => answer(+b.dataset.i));
  hl();
}
function hl() { $('bOpts').querySelectorAll('button').forEach((b, i) => b.classList.toggle('sel', i == st.sel)); }
function answer(i) {
  if (st.phase != 'q') return;
  const v = st.ch.opts[i], S = st.S, btn = $('bOpts').children[i];
  st.phase = 'wait';
  if (v == st.ch.ok) {
    btn.classList.add('ok'); GAME.sfx(880, .08);
    let dmg = 4 + lvlOf(S.xp) + R(0, 2); const crit = Math.random() < .12; if (crit) dmg = Math.ceil(dmg * 1.5);
    st.foe.hp -= dmg; st.good++;
    setTimeout(() => { shake('bFoe'); bars();
      msg(`¡Correcto! Lanzas un Golpe de Sabiduría${crit ? '… ¡CRÍTICO!' : '.'} ${st.foe.name} pierde ${dmg} PS.`, () => st.foe.hp <= 0 ? win() : ask()); }, 350);
  } else {
    btn.classList.add('ko'); GAME.sfx(150, .15);
    $('bOpts').querySelectorAll('button').forEach(b => { if (b.textContent.slice(1) == st.ch.ok) b.classList.add('ok'); });
    const hurt = st.foe.atk + R(0, 1);
    if (st.foe.practice) { setTimeout(() => msg(`¡Uy! La respuesta correcta era «${st.ch.ok}». ${st.ch.exp}`, () => msg('En el duelo de práctica no pierdes energía. ¡Sigue intentándolo!', ask)), 600); return; }
    setTimeout(() => msg(`¡Uy! La respuesta correcta era «${st.ch.ok}». ${st.ch.exp}`, () => {
      S.hp -= hurt; shake('bMe'); bars(); GAME.sfx(200, .1);
      msg(`${st.foe.name} contraataca: pierdes ${hurt} PS.`, () => S.hp <= 0 ? lose() : ask());
    }), 600);
  }
}
function win() {
  const S = st.S, f = st.foe, before = lvlOf(S.xp);
  const xp = f.practice ? 5 : 8 + f.level * 7, coins = f.practice ? 0 : f.wild ? 5 + f.level * 3 : 10 + f.level * 10;
  S.xp += xp; S.coins += coins;
  $('bFoe').classList.add('gone'); GAME.sfx(660, .1);
  const after = lvlOf(S.xp);
  msg(f.wild ? `¡${f.name} se ha calmado y vuelve a la hierba!` : `¡Has ganado el duelo contra ${f.name}!`, () =>
    msg(coins ? `Consigues ${xp} de experiencia y ${coins} monedas.` : `Consigues ${xp} de experiencia.`, () => {
      if (after > before) { S.hp = maxHp(S); bars(); GAME.sfx(990, .2); msg(`¡Subes al nivel ${after}! Tu energía máxima aumenta y te recuperas.`, () => end(true)); }
      else end(true);
    }));
}
function lose() { msg('¡Te has quedado sin energía!', () => end(false)); }
function end(won) {
  const cb = st.onEnd; $('battle').classList.remove('on'); st = null; BATTLE.on = false;
  setTimeout(() => cb(won), 50);
}

/* arranque */
function start(o) {
  st = { ...o, good: 0, phase: 'intro' }; BATTLE.on = true;
  st.foe = { ...o.foe, max: o.foe.hp };
  const b = $('battle'); b.classList.remove('on'); void b.offsetWidth; b.classList.add('on');
  $('bFoe').classList.remove('gone', 'hit');
  if (o.foe.monster) sprite($('bFoeSpr'), o.foe.monster, 0, 32); else sprite($('bFoeSpr'), PX.makeSprite(o.foe.look), 0, 16);
  sprite($('bMeSpr'), PX.makeSprite(o.me), 3, 16);
  $('bFoeSpr').classList.toggle('big', !!o.foe.monster);
  $('bFoeName').textContent = o.foe.name; $('bFoeLv').textContent = 'Nv. ' + o.foe.level;
  $('bMeName').textContent = o.S.name; $('bMeLv').textContent = 'Nv. ' + lvlOf(o.S.xp);
  bars();
  $('bOpts').hidden = true; $('bMsg').textContent = ''; $('bMsg').classList.remove('more');
  setTimeout(() => msg(o.foe.wild ? `¡Un ${o.foe.name} salvaje salta de la hierba!` : o.foe.practice ? `¡Duelo de práctica con ${o.foe.name}!` : `¡${o.foe.name} te reta a un duelo de sabiduría!`,
    () => msg(o.foe.practice ? 'Elige la respuesta tocándola (o con los números 1-4). ¡Adelante!' : o.foe.wild ? 'Los Silabones rompen las palabras. ¡Demuestra que sabes separarlas bien!' : '¡Responde bien para lanzar Golpes de Sabiduría!', ask)), 700);
}
function a() {
  if (!st) return;
  if (st.phase == 'msg') { const t = st.then; st.phase = 'wait'; GAME.sfx(660, .04); t && t(); }
  else if (st.phase == 'q') answer(st.sel);
}
function nav(d) {
  if (!st || st.phase != 'q') return;
  const n = st.ch.opts.length, cols = 2;
  if (d == 'right') st.sel = Math.min(n - 1, st.sel + 1); if (d == 'left') st.sel = Math.max(0, st.sel - 1);
  if (d == 'down') st.sel = Math.min(n - 1, st.sel + cols); if (d == 'up') st.sel = Math.max(0, st.sel - cols);
  hl();
}
function num(k) { if (st && st.phase == 'q' && k <= st.ch.opts.length) answer(k - 1); }
$('bMsg').addEventListener('click', () => { if (st && st.phase == 'msg') a(); });

return { start, a, nav, num, on: false, lvlOf, maxHp };
})();
