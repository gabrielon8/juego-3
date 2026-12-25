/* =========================================================
   MISIONES. El motor le pasa una API (G) con say, fight,
   banner, sfx, save, walkOut, refresh y showMap.
   Misión 1 · El Mapamundi (S.mq):
   0 sin dar · 1 buscar al Decano · 2 tienes el recado · 3 recado descifrado
   4 recado entregado a Andra · 5 Mapamundi conseguido
   Misión 2 · El móvil de mamá (S.pq), al vencer a todos los aprendices:
   0 sin dar · 1 cuentas hechas, falta decidir · 2 dijo que no (al salir
   de casa piensa en ello) · 3 móvil conseguido (S.pqF = lo que faltaba)
   Misión 3 · El amigo de intercambio (S.xq), cerca de la guarida del Trol:
   0 sin dar · 1 mamá llama, Tom espera en casa · 2 hecha
   Misión 4 · La leyenda del Trol (S.sq), tras Tom (xq 2). Un código de 4 dígitos
   (S.sqCode, distinto en cada partida) y 4 pistas; cada una da un dígito y dice dónde
   está la siguiente:
   0 sin dar · 1 leída la placa de la cueva · 2 pista 1 (roca gris del pueblo)
   3 pista 2 (Zorro Pergamino, hierba del bosque; duelo) · 4 pista 3 (Abuelo Tomás; duelo)
   5 pista 4 (piedras del claro; puzzle de sílabas) · 6 código metido: cueva abierta
   Los duelos son de repaso del 1.er trimestre (CONTENT.challenge('repaso')).
   Misión 5 · Alcalde por un día (S.cq), en la Ciudad de Concordia (tras la leyenda, sq 6):
   0 sin dar (al pisar la ciudad, la Guía Lía avisa de las elecciones) · 1 ve a la comisaría y
   supera a los 3 agentes (pol1-3, duelos 'ciudad1-3'); la Inspectora Marta te inscribe ·
   2 inscrito: ve al ayuntamiento · 3 el alcalde habla: las concejalías están reunidas
   (PENDIENTE: abrirlas en orden, probar cada una, proceso electoral, el gruñón y el búho: al final el alcalde da a Plumo con G.giveOwl(nombre, T().cqOwl); hasta entonces nadie lo regala).
   ========================================================= */
const QUESTS = (() => {
const ANDRA_HOUSE = 36;
const T = () => WORLD.STORY;
const fill = lines => lines.map(l => l.replace(/\{casa\}/g, ANDRA_HOUSE));
const drop = (S, id) => { const i = S.owned.indexOf(id); if (i >= 0) S.owned.splice(i, 1); };
const give = (S, id) => { if (!S.owned.includes(id)) S.owned.push(id); };

const ALL = ['leo', 'clara', 'bruno', 'elvira'];
const allBeaten = S => ALL.every(id => S.defeated.includes(id));
const fillPQ = (lines, S) => lines.map(l => l.replace(/\{F\}/g, S.pqF).replace(/\{C\}/g, S.coins));

/* hablar con alguien: devuelve true si la misión se encarga */
/* el Decano da el recado (misión del Mapamundi) */
function decanoRecado(G, name, lines) {
  const S = G.S;
  G.say(name, lines, () => { S.mq = 2; give(S, 'recado'); G.save(); G.sfx(990, .2); G.banner('Recado del Decano'); });
}
function talk(n, G) {
  const S = G.S;
  if (n.id == 'inspectora' && (S.sq | 0) >= LEY) { inspectora(n, G); return true; }
  if (GIFTS[n.id]) { giftDuel(n, G); return true; }
  if (n.id == 'reto') { reto(G); return true; }
  if (n.id == 'testigo') { testigo(n, G); return true; }
  if (n.id == 'gruñon') { gruñon(n, G); return true; }
  if (n.id == 'andra3') { andra3(n, G); return true; }
  if (n.id == 'andraCueva') { G.say(n.name, T().andraCueva); return true; }
  if (n.id == 'andra2') { G.say(n.name, T().cqAndra); return true; }
  if (n.id == 'alcalde' && S.cq >= 2) { alcalde(n, G); return true; }
  if (n.id == 'guarda') { G.say(n.name, (S.sq | 0) >= LEY ? T().guardaWait : T().guarda); return true; }
  if (n.id == 'guarda2') { G.say(n.name, T().guardaOpen); return true; }
  if (n.id == 'guardian' && S.xq >= 2) { silvio(n, G); return true; }
  if (n.id == 'abuelo' && S.sq == 3) { abuelo(n, G); return true; }
  if (n.id == 'mama' && S.xq == 1) { S.hp = BATTLE.maxHp(S); G.save(); G.say(n.name, T().xqMama); return true; }
  if (n.id == 'tom' && S.xq == 1) { G.say(n.name, T().xqTom, () => chat(G, 0, true)); return true; }
  if (n.id == 'mama' && allBeaten(S) && S.pq < 3) {
    S.hp = BATTLE.maxHp(S); G.save(); // mamá siempre te cura
    if (!S.pq) { G.say(n.name, T().pqIntro, () => movilPuzzle(G)); return true; }
    G.say(n.name, fillPQ(S.pq == 2 ? T().pqAgain2 : T().pqAgain, S), () => decide(G));
    return true;
  }
  if (n.id == 'profe' && S.tut && S.mq && S.sq >= LEY) { // acabada la leyenda, Luna lo cuenta en persona
    if (!S.sqL) { G.say(n.name, T().lunaLey, () => { S.sqL = 1; G.save(); G.sfx(990, .2); G.banner('Consejos de la Profe Luna'); }); return true; }
    G.say(n.name, WORLD.cityOpen(S) ? T().lunaCity : T().lunaWait); return true;
  }
  if (n.id == 'profe' && S.tut && !S.mq) {
    const pass = !ITEMS.has(S, 'pasaporte');
    G.say(n.name, [...(pass ? T().passGive : []), ...T().mqGive], () => { if (pass) { give(S, 'pasaporte'); S.badges = S.badges || []; } S.mq = 1; G.save(); G.sfx(990, .2); G.banner(pass ? 'Misión: el Mapamundi · ¡y tu Pasaporte Sabiondo!' : 'Misión: el Mapamundi'); });
    return true;
  }
  if (n.id == 'decano') {
    if (S.mq <= 1) {
      decanoRecado(G, n.name, T().mqDecano);
      return true;
    }
    if (S.mq == 2) { G.say(n.name, T().mqRead, () => read(G)); return true; }
    if (S.mq == 3) { G.say(n.name, fill(T().mqHint)); return true; }
    if (S.mq == 4) {
      G.say(n.name, T().mqThanks, () => {
        S.mq = 5; give(S, 'mapamundi'); G.save(); G.sfx(784, .12); setTimeout(() => G.sfx(1046, .25), 130);
        G.say('', T().mqGot, () => G.say(n.name, T().stampDecano, () => G.banner('Objetivo: cruza el puente')));
      });
      return true;
    }
    return false; // ya terminada: frase normal
  }
  if (n.id == 'andra' && S.mq == 3) {
    G.say(n.name, T().mqAndra, () => {
      drop(S, 'recado'); G.save();
      G.walkOut(n, () => { S.mq = 4; G.refresh(); G.save(); G.say('', T().mqAlone, () => G.banner('Objetivo: vuelve con el Decano')); });
    });
    return true;
  }
  return false;
}

/* leer el recado: enigma de tres cuentas encadenadas */
function read(G) {
  const S = G.S;
  if (S.mq >= 3) return G.say('', fill(T().mqSolved));
  G.fight({ name: 'Recado del Decano', icon: PX.makeIcon('scroll', '#c8502a'), level: 0, hp: 3, atk: 0,
    puzzle: CONTENT.recado(ANDRA_HOUSE), intro: T().mqReadIntro, done: '¡Has descifrado el recado!' }, 'cuentas',
    () => { S.mq = 3; G.save(); G.say('', fill(T().mqSolved), () => G.banner(`Objetivo: casa n.º ${ANDRA_HOUSE}`)); });
}

/* misión del móvil: las cuentas (restas) y la decisión */
function movilPuzzle(G) {
  const S = G.S, m = CONTENT.movil(S.coins);
  G.fight({ name: 'Las cuentas del móvil', icon: PX.makeIcon('phone', '#3a8ad8'), level: 0, hp: m.puzzle.length, atk: 0,
    puzzle: m.puzzle, intro: T().pqPzIntro, done: '¡Cuentas resueltas!' }, 'cuentas',
    () => { S.pq = 1; S.pqF = m.F; G.save(); G.say('Mamá', fillPQ(T().pqAsk, S), () => decide(G)); });
}
function decide(G) {
  const S = G.S, F = S.pqF;
  if (S.coins < F) { if (S.pq == 2) S.pq = 1; G.save(); return G.say('Mamá', fillPQ(T().pqPoor, S), () => G.banner(`Objetivo: consigue ${F} monedas`)); }
  G.choose('¿Ayudas a mamá?', `A mamá le faltan ${F} monedas para el móvil. Tú tienes ${S.coins}.`, [
    { badge: 'SÍ', name: 'Ayudar a mamá', desc: `Le das ${F} monedas y te quedan ${S.coins - F}.`, label: 'Ayudar', fn: () => {
      S.coins -= F; S.pq = 3; give(S, 'movil'); G.save(); G.sfx(784, .12); setTimeout(() => G.sfx(1046, .25), 130);
      G.say('Mamá', T().pqYes, () => G.say('', T().pqGot, () => { G.msg('mama1', 'Mamá', T().msgMama1); tick(G); }));
    } },
    { badge: 'NO', name: 'Ahora no', desc: 'Te guardas tus monedas.', label: 'Ahora no', fn: () => {
      S.pq = 2; S.pqRef = 0; G.save(); G.say('Mamá', T().pqNo);
    } }
  ]);
}
/* Misión 5 · las 6 concejalías, EN ORDEN: S.cq 3 = abierta la 1.ª … 8 = abierta la 6.ª, 9 = todas revisadas */
const CONCS = ['sociales', 'sanidad', 'educacion', 'movilidad', 'urbanismo', 'limpieza'];
const CONC_ICON = { sociales: ['cookie', '#e86a8a'], sanidad: ['potion', '#4ac8a0'], educacion: ['book', '#e8a83a'], movilidad: ['star', '#4a8ae8'], urbanismo: ['globe', '#8a6a40'], limpieza: ['clover', '#4aa84a'] };
/* Cofres escondidos: el candado (un Candadón) se abre ganándole un duelo; solo se abre una vez */
const CHESTS = {1: { coins: 12, topic: 'repaso' }, 2: { coins: 12, topic: 'repaso' }, 3: { coins: 12, topic: 'repaso' }, 4: { coins: 15, topic: 'repaso' }, 5: { coins: 15, topic: 'repaso' }, 6: { coins: 15, topic: 'repaso' }, 7: { coins: 15, topic: 'repaso' }, 8: { coins: 20, topic: 'ciudad' }, 9: { coins: 20, topic: 'ciudad' }};
function cofre(n, G) {
  const S = G.S, c = CHESTS[n];
  if (S.owned.includes('cofre' + n)) return G.say('', T().cofreDone);
  G.say('', T().cofreIntro, () => {
    const lv = Math.max(1, BATTLE.lvlOf(S.xp));
    G.fight({ name: 'Candadón', level: lv, ...ITEMS.foe(lv, true), wild: true, chest: true, monster: PX.makeMonster('#c8a040') }, c.topic, won => {
      if (!won) return G.lost();
      give(S, 'cofre' + n); S.coins += c.coins; G.recompile(); G.refresh(); G.save(); G.sfx(784, .12); setTimeout(() => G.sfx(1046, .25), 130);
      G.say('', [`¡Clac! El candado se abre y dentro hay ${c.coins} monedas.`], () => G.banner(`Cofre abierto: +${c.coins} monedas`));
    });
  });
}
/* Casa del árbol · regalos: 4 vecinos te retan a un duelo y, si ganas (solo una vez), te regalan algo para la casa */
const GIFTS = {
  gGael: { item: 'rCuadro', lv: 3, topic: 'repaso' }, gVega: { item: 'rCatalejo', lv: 4, topic: 'repaso' },
  gFlora: { item: 'rPlanta', lv: 3, topic: 'repaso' }, gDora: { item: 'rGlobo', lv: 5, topic: 'ciudad' }
};
function giftDuel(n, G) {
  const S = G.S, g = GIFTS[n.id], t = T().gift[n.id];
  if (S.owned.includes(g.item)) return G.say(n.name, t.done);
  G.say(n.name, t.intro, () => G.fight({ name: n.name, look: n.look, level: g.lv, ...ITEMS.foe(g.lv, false) }, g.topic, won => {
    if (!won) return G.lost();
    give(S, g.item); G.recompile(); G.refresh(); G.save();
    G.say(n.name, t.win, () => { G.sfx(784, .12); setTimeout(() => G.sfx(1046, .25), 130); G.banner(T().giftMsg.replace('{item}', ITEMS.BY[g.item].name)); });
  }));
}
/* Casa del árbol · consola: minijuegos de pensar. Premio SOLO la 1.ª vez de cada uno (S.cons) para que no se pueda farmear */
const CONSOLA = [
  { id: 'series', name: 'Series de números', desc: 'Descubre qué número sigue.', icon: 'tv', col: '#4f98e8' },
  { id: 'anagramas', name: 'Letras revueltas', desc: 'Ordena las letras y encuentra la palabra.', icon: 'book', col: '#e8584a' },
  { id: 'ingles', name: 'English words', desc: 'Palabras en inglés.', icon: 'globe', col: '#58ac4a' },
  { id: 'logica', name: 'Acertijos de lógica', desc: 'Piensa con calma: no hay prisa.', icon: 'scroll', col: '#c8502a' }
];
const CONSOLA_PRIZE = 12;
function consola(G) {
  const S = G.S; S.cons = S.cons || [];
  G.say('', T().tcConsole, () => G.choose('Consola', T().tcConsoleHello, CONSOLA.map(g => {
    const done = S.cons.includes(g.id);
    return { badge: done ? 'OK' : 'NUEVO', name: g.name, desc: g.desc, tag: done ? 'Premio ya conseguido' : `Premio: ${CONSOLA_PRIZE} monedas`, label: 'Jugar',
      fn: () => G.fight({ name: g.name, icon: PX.makeIcon('pad', '#7a58c8'), level: 0, hp: 1, atk: 0, puzzle: CONTENT.consola(g.id), intro: [T().tcConsolePz],
        done: '¡Juego superado!', prize: done ? 0 : CONSOLA_PRIZE, noReward: done }, 'casa', () => {
        if (!S.cons.includes(g.id)) { S.cons.push(g.id); G.save(); G.banner(`Premio de la consola: ${g.name}`); }
        G.refresh(); G.save();
      }) };
  })));
}
/* ---------- EL RETO (sala del colegio, dic. 2026): duelos seguidos de repaso, sin premios gordos, con récords ---------- */
const RETO_MODOS = [
  { id: 'a', name: 'Modo Torneo', badge: 'DURO', regen: true, desc: 'Recuperas toda la energía tras cada rival, pero los rivales son más fuertes y van subiendo de nivel.' },
  { id: 'b', name: 'Modo Maratón', badge: 'FÁCIL', regen: false, desc: 'No recuperas energía entre rivales, pero son más suaves. Usa bien tus pócimas: ¿hasta dónde llegas?' }
];
const RETO_TEMAS = [['repaso', 'Todas las asignaturas', 'Lengua, Mates, Naturales, Sociales e Inglés mezcladas.'], ['repaso:len', 'Lengua', 'Solo preguntas de Lengua.'], ['repaso:mat', 'Matemáticas', 'Solo preguntas de Mates.'],
  ['repaso:nat', 'Naturales', 'Solo preguntas de Naturales.'], ['repaso:soc', 'Sociales', 'Solo preguntas de Sociales.'], ['repaso:ing', 'Inglés', 'Solo preguntas de Inglés.']];
const RETO_HITOS = [[3, 8], [6, 12], [10, 20]]; // [rivales, monedas]: una sola vez por modo
const RETO_ELLAS = ['Nora', 'Lucía', 'Aitana', 'Sofía', 'Vera', 'Alma', 'Nerea', 'Carla'], RETO_ELLOS = ['Íñigo', 'Biel', 'Marcos', 'Pol', 'Darío', 'Hugo', 'Leo', 'Iker'];
const RETO_PELO = ['#2a1a14', '#4a3020', '#7a3a1a', '#c0702a', '#f0c040', '#1e1a20', '#d86a30', '#9a9aa8'], RETO_CAMISA = ['#e03c3c', '#3a7ad8', '#4aa860', '#e8a030', '#9a5ad0', '#4ab0c0', '#e85a8a', '#f4f4f4'],
  RETO_PANT = ['#2a3448', '#5a4a7a', '#3a3a48', '#5a4030', '#3f6ac8'], RETO_PIEL = [undefined, undefined, '#c88a5a', '#e8b088', '#f6d0b0'];
const rPick = a => a[Math.random() * a.length | 0];
const rFill = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => k in o ? o[k] : m);
const rLines = (L, o) => L.map(l => rFill(l, o));
function retador() {
  const ella = Math.random() < .5, name = (ella ? 'Retadora ' : 'Retador ') + rPick(ella ? RETO_ELLAS : RETO_ELLOS), look = { hair: rPick(RETO_PELO), shirt: rPick(RETO_CAMISA), pants: rPick(RETO_PANT) };
  const skin = rPick(RETO_PIEL); if (skin) look.skin = skin; if (Math.random() < .25) look.glasses = true; if (Math.random() < .25) look.cap = rPick(RETO_CAMISA);
  return { name, look };
}
function reto(G) {
  const S = G.S, t = T().reto, a = S.reto.a, b = S.reto.b;
  G.say('Presentadora Alba', [...t.hello, rFill(t.best, { a: a.best, as: a.racha, b: b.best, bs: b.racha })], () => G.choose('El Reto', t.pick,
    RETO_MODOS.map(m => { const r = S.reto[m.id]; return { badge: m.badge, name: m.name, desc: m.desc, tag: `Récord: ${r.best} rival${r.best == 1 ? '' : 'es'} · racha de ${r.racha} aciertos`, label: 'Elegir',
      fn: () => G.choose('El Reto · ' + m.name, t.subject, [...RETO_TEMAS, ...(WORLD.cityOpen(S) ? [['ciudad', 'La ciudad', 'Preguntas de la unidad de Concordia.']] : [])].map(([topic, name, desc]) => ({ badge: 'TEMA', name, desc, label: 'Jugar', fn: () => retoRun(G, m, topic) }))) }; })));
}
function retoRun(G, mode, topic) {
  const S = G.S, t = T().reto, rec = S.reto[mode.id], keep = S.hp, run = { w: 0, cur: 0, best: 0 }, maxHp = () => BATTLE.maxHp(S);
  const finish = (lines) => {
    S.hp = Math.max(1, keep); // vuelves a como estabas: la sala no cura ni quita energía
    const nb = run.w > rec.best, nr = run.best > rec.racha; rec.best = Math.max(rec.best, run.w); rec.racha = Math.max(rec.racha, run.best);
    const hitos = []; while (rec.h < RETO_HITOS.length && run.w >= RETO_HITOS[rec.h][0]) { const [n, c] = RETO_HITOS[rec.h]; S.coins += c; rec.h++; hitos.push(...rLines(t.hito, { n, c })); }
    G.save(); G.refresh();
    G.say('Presentadora Alba', [...rLines(lines, { n: run.w, es: run.w == 1 ? '' : 'es', v: run.w == 1 ? 'vencido' : 'vencidos' }), ...(nb || nr ? [t.record + ` (${rec.best} rival${rec.best == 1 ? '' : 'es'}, racha de ${rec.racha} aciertos)`] : []), ...hitos, ...t.bye], () => { if (hitos.length) { G.sfx(784, .12); setTimeout(() => G.sfx(1046, .25), 130); G.banner('Hito de El Reto'); } });
  };
  S.hp = maxHp();
  const next = () => {
    if (mode.regen) S.hp = maxHp();
    const plv = BATTLE.lvlOf(S.xp), lv = mode.regen ? plv + Math.floor(run.w / 3) : Math.max(1, plv - 1) + Math.floor(run.w / 4), who = retador(), base = ITEMS.foe(lv, !mode.regen);
    G.fight({ name: who.name, look: who.look, level: lv, hp: base.hp, atk: base.atk, extraHits: mode.regen ? 2 : 1, noReward: true, coinsMul: 0, reto: true,
      noRewardMsg: 'En El Reto no hay experiencia por rival: ¡lo que cuenta es tu récord!', intro: rLines(t.intro, { name: who.name, n: run.w + 1 }),
      onAns: ok => { if (ok) { run.cur++; run.best = Math.max(run.best, run.cur); } else run.cur = 0; } }, topic, won => {
      if (!won) return finish(t.lost);
      run.w++; G.save();
      G.choose('El Reto · ' + mode.name, rFill(t.next, { n: run.w, es: run.w == 1 ? '' : 'es', v: run.w == 1 ? 'vencido' : 'vencidos', hp: mode.regen ? maxHp() : S.hp, max: maxHp() }), [
        { badge: 'SEGUIR', name: 'Siguiente rival', desc: mode.regen ? 'Recuperas toda la energía y sube un poco la dificultad.' : 'Sigues con la energía que te queda.', label: 'Seguir', fn: next },
        { badge: 'PARAR', name: 'Plantarme aquí', desc: `Te quedas con ${run.w} rival${run.w == 1 ? ' vencido' : 'es vencidos'}.`, label: 'Plantarme', fn: () => finish(t.stop) }
      ], () => finish(t.stop));
    });
  };
  G.say('Presentadora Alba', t.start, next);
}
function concejalia(id, G) {
  const S = G.S, t = T().conc[id], i = CONCS.indexOf(id), cur = S.cq - 3;
  if (S.cq < 3) return G.say('', [t.title, ...T().concNo]);
  if (i > cur) return G.say('', [t.title, ...T().concClosed, t.desc]);
  if (i < cur) return G.say('', [t.title, ...T().concDone]);
  const ic = CONC_ICON[id];
  G.say(t.who, t.intro, () => G.fight({ name: t.name, icon: PX.makeIcon(ic[0], ic[1]), level: 0, hp: 1, atk: 0,
    puzzle: CONTENT.conc(id), intro: [T().concPz], done: T().concDoneMsg }, 'cuentas', () => {
    S.cq++; S.coins += T().concReward; G.refresh(); G.save(); G.sfx(784, .12); setTimeout(() => G.sfx(1046, .25), 130);
    G.say(t.who, t.outro, () => {
      if (S.cq >= 9) { G.banner('Las 6 concejalías, comprobadas'); return G.msg('cqc9', 'Alcalde Rafael', ['¡Las seis concejalías funcionan! Ven a verme al ayuntamiento: preparo las pruebas de las elecciones.']); }
      const nx = T().conc[CONCS[S.cq - 3]];
      G.msg('cqc' + S.cq, 'Alcalde Rafael', T().concNext.map(l => l.replace('{conc}', nx.name)));
      G.banner('¡Novedades en el ayuntamiento!');
    });
  }));
}
/* Misión 5 · Alcalde por un día */
const POLIS = ['pol1', 'pol2', 'pol3'];
const polisBeaten = S => POLIS.every(id => S.defeated.includes(id));
function inspectora(n, G) {
  const S = G.S;
  if (S.cq < 1) return G.say(n.name, T().cqInsp);
  if (S.cq == 1 && !polisBeaten(S)) return G.say(n.name, T().cqInsp);
  if (S.cq == 1) {
    return G.say(n.name, T().cqInspOk, () => {
      S.cq = 2; S.coins += 20; G.refresh(); G.save(); G.sfx(784, .12); setTimeout(() => G.sfx(1046, .25), 130);
      G.banner('Objetivo: habla con el alcalde');
    });
  }
  G.say(n.name, S.cq == 2 ? T().cqInsp2 : T().cqInsp3);
}
function alcalde(n, G) {
  const S = G.S;
  if (S.cq == 2) return G.say(n.name, T().cqAlcalde, () => { S.cq = 3; G.refresh(); G.save(); G.sfx(990, .2); G.banner('Misión: Alcalde por un día'); });
  if (S.cq >= 9) return elecAlcalde(n, G);
  const c = CONCS[S.cq - 3], t = T().conc[c];
  G.say(n.name, T().cqAlcaldeNext.map(l => l.replace('{conc}', `Ahora toca la concejalía de ${t.name}. Está abierta: ¡ve a comprobar que funciona!`)));
}
/* Misión 5 · proceso electoral (cq 9-19): fases con el alcalde + pistas por la ciudad.
   9 campaña (alcalde) → 10 cartel arrancado (Plaza Vieja) → 11 votación (alcalde) → 12 testigo (duelo) → 13 …(recuento, pendiente) */
const eFoe = (name, ic, id) => ({ name, icon: PX.makeIcon(ic[0], ic[1]), level: 0, hp: 1, atk: 0, puzzle: CONTENT.elec(id), intro: [T().concPz], done: T().concDoneMsg });
function elecPay(G, c) { const S = G.S; S.coins += c; G.refresh(); G.save(); G.sfx(784, .12); setTimeout(() => G.sfx(1046, .25), 130); }
function elecAlcalde(n, G) {
  const S = G.S;
  if (S.cq == 9) return G.say(n.name, T().elecIntro, () => G.fight(eFoe('La campaña electoral', ['poster', '#e8a83a'], 'campana'), 'cuentas', () => {
    S.cq = 10; elecPay(G, 8); G.recompile(); G.say(n.name, T().elecCampanaWin, () => G.banner('Pista 1: el cartel arrancado'));
  }));
  if (S.cq == 10) return G.say(n.name, T().elecPista1);
  if (S.cq == 11) return G.say(n.name, T().elecVotacionIntro, () => G.fight(eFoe('La votación', ['scroll', '#4a8ae8'], 'votacion'), 'cuentas', () => {
    S.cq = 12; elecPay(G, 8); G.say(n.name, T().elecVotacionWin, () => G.banner('Testigo: Doña Remedios'));
  }));
  if (S.cq == 12) return G.say(n.name, T().elecTestigo);
  if (S.cq == 13) return G.say(n.name, T().elecRecuentoIntro, () => G.fight(eFoe('El recuento de votos', ['scroll', '#4ac8a0'], 'recuento'), 'cuentas', () => {
    S.cq = 14; elecPay(G, 8); G.recompile(); G.say(n.name, T().elecRecuentoWin, () => G.banner('Pista 2: el contenedor del Barrio Nuevo'));
  }));
  if (S.cq == 14) return G.say(n.name, T().elecPista2);
  if (S.cq == 15) return G.say(n.name, T().elecGobIntro, () => G.fight(eFoe('El nuevo gobierno', ['star', '#e8a83a'], 'gobierno'), 'cuentas', () => {
    S.cq = 16; elecPay(G, 8); G.recompile(); G.say(n.name, T().elecGobWin, () => G.banner('Pista 3: la nota del Barrio Viejo'));
  }));
  if (S.cq == 16) return G.say(n.name, T().elecPista3);
  if (S.cq == 17 || S.cq == 18) return G.say(n.name, T().elecGruñon);
  if (S.cq == 19) return G.giveOwl(n.name, T().cqOwl, () => { S.cq = 20; G.save(); G.say(n.name, T().stampAlcalde, () => { G.banner('Misión cumplida: Alcalde por un día'); G.msg('cqAndra', 'Andra', T().cqAndraMsg.map(l => l.replace('{nombre}', S.name)), true); }); });
  G.say(n.name, T().elecFin);
}
function pistaObj(G, n, need, hello, id, win, done, next, banner, pay) {
  const S = G.S;
  if (S.cq != need) return G.say('', done);
  G.say('', hello, () => G.fight(eFoe(n[0], n[1], id), 'cuentas', () => {
    S.cq = next; elecPay(G, pay); G.refresh(); G.say('', win, () => G.banner(banner));
  }));
}
function gruñon(n, G) {
  const S = G.S;
  if (S.cq != 17) return G.say(n.name, T().gruñonDone);
  G.say(n.name, T().gruñonIntro, () => G.fight(eFoe(n.name, ['star', '#8a8a94'], 'gruñon'), 'cuentas', () => {
    S.cq = 18; elecPay(G, 8); G.refresh(); G.say(n.name, T().gruñonWin, () => andra3({ name: 'Andra', look: null }, G, true));
  }));
}
function andra3(n, G, auto) {
  const S = G.S;
  if (S.cq != 18) return G.say('Andra', T().andraDone);
  const look = n.look || LOOKS().andra;
  G.say('Andra', T().andraIntro, () => G.fight({ name: 'Andra', look, level: 8, hp: 96, atk: 11 }, 'ciudadDif', won => {
    if (!won) return G.lost();
    S.cq = 19; G.refresh(); G.save(); G.sfx(784, .12);
    G.say('Andra', T().andraWin, () => G.banner('Vuelve con el alcalde'));
  }));
}
const LOOKS = () => WORLD.LOOK;
function cartel(G) {
  const S = G.S;
  if (S.cq != 10) return G.say('', T().cartelDone);
  G.say('', T().cartelHello, () => G.fight(eFoe('El cartel roto', ['poster', '#c8502a'], 'pista1'), 'cuentas', () => {
    S.cq = 11; elecPay(G, 10); G.say('', T().cartelWin, () => G.banner('Pista 1 conseguida: vuelve con el alcalde'));
  }));
}
function testigo(n, G) {
  const S = G.S;
  if (S.cq != 12) return G.say(n.name, T().testigoDone);
  G.say(n.name, T().testigoIntro, () => G.fight({ name: n.name, look: n.look, level: 7, hp: 84, atk: 10 }, 'ciudadDif', won => {
    if (!won) return G.lost();
    S.cq = 13; G.refresh(); G.save(); G.sfx(784, .12);
    G.say(n.name, T().testigoWin, () => G.banner('Pista conseguida: vuelve con el alcalde'));
  }));
}
/* al cruzar una puerta: si le dijo que no a mamá, lo piensa al salir de casa */
function enter(from, to, G) {
  const S = G.S;
  if (from == 'casa' && to == 'pueblo' && S.pq == 2) {
    G.say('', fillPQ(S.pqRef ? T().pqThink2 : T().pqThink, S), () => { S.pqRef = 1; G.face('up'); G.save(); });
  }
}
/* avisos que dependen del avance (tras un duelo o al conseguir el móvil) */
function tick(G) {
  const S = G.S;
  if (!allBeaten(S)) return;
  if (!S.pq) G.banner('Objetivo: vuelve a casa');
  if (S.owned.includes('movil')) G.msg('trol', 'Profe Luna', T().msgTrol);
}

/* conversación en inglés con Tom: solo hablar, sin duelo ni castigo; si fallas, una pista y otra vez */
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
function chat(G, i, first) {
  const S = G.S, c = WORLD.ENG[i], nm = t => t.replace(/\{nombre\}/g, S.name);
  if (!c) return endChat(G);
  if (first) return G.say('Tom', [nm(c.q)], () => chat(G, i, false));
  const opts = shuffle(c.opts.map((t, k) => ({ t, ok: !k }))).map((o, k) => ({
    badge: 'ABC'[k], name: nm(o.t), desc: '', label: 'Decir',
    fn: () => o.ok
      ? G.say('Tom', c.good.map(nm), () => G.say('', [`«${nm(c.q)}» significa «${c.es}».`], () => chat(G, i + 1, true)))
      : G.say('Tom', c.bad.map(nm), () => G.say('', [c.hint], () => chat(G, i, false)))
  }));
  G.choose('Responde a Tom', `Tom: «${nm(c.q)}»`, opts);
}
function endChat(G) {
  const S = G.S;
  G.say('', T().xqTomEnd, () => {
    S.xq = 2; S.bag.galleta = Math.min(ITEMS.MAX_STACK, (S.bag.galleta || 0) + 2);
    G.save(); G.sfx(784, .12); setTimeout(() => G.sfx(1046, .25), 130);
    G.msg('tom1', 'Tom', T().msgTom); G.banner('Misión cumplida: Tom');
  });
}
/* al andar: cerca de la guarida del Trol, mamá llama (una sola vez) */
function step(mapId, P, G) {
  const S = G.S;
  if (mapId == 'ciudad' && WORLD.cityOpen(S) && !S.cq) { // al llegar a la ciudad, la Guía Lía cuenta lo de las elecciones
    S.cq = 1; G.save(); G.sfx(1320, .08);
    G.say('Guía Lía', T().cqAviso, () => G.banner('Misión: Alcalde por un día'));
    return true;
  }
  if (S.xq >= 2 && WORLD.cityOpen(S) && !S.msgs.some(m => m.id == 'ciudad1')) G.msg('ciudad1', 'Profe Luna', T().msgCiudad); // el árbol ya no corta el camino
  if (WORLD.caveOpen(S) && !S.msgs.some(m => m.id == 'cueva1')) G.msg('cueva1', 'Profe Luna', T().msgCueva); // la cueva se ha abierto
  if (S.xq >= 2 && !S.msgs.some(m => m.id == 'leyenda1')) G.msg('leyenda1', 'Profe Luna', T().msgLeyenda1); // la misión de la leyenda llega por el móvil
  if (S.sq >= LEY && !S.tc) { // acabada la leyenda, Tom llama: ha construido una casa en el árbol (misión secundaria)
    G.sfx(1320, .08); setTimeout(() => G.sfx(1320, .08), 180);
    G.say('', T().tcRing, () => tomCall(G, true));
    return true;
  }
  // el Decano llama a quien va a pasar de largo sin hablar con él
  if (mapId == 'bosque' && S.mq == 1 && P.y >= 27 && P.y <= 31) {
    G.sfx(880, .1); decanoRecado(G, 'Decano Augusto', [...T().mqCall, ...T().mqDecano]);
    return true;
  }
  if (mapId != 'bosque' || P.y > 8 || S.xq || S.pq < 3 || !allBeaten(S)) return false;
  if (G.locked()) { G.say('', T().codeNeed, () => G.go('bosque', P.x, 10, 'down')); return true; } // sin código de partida el camino se detiene aquí
  G.sfx(1320, .08); setTimeout(() => G.sfx(1320, .08), 180);
  G.say('', T().xqRing, () => { S.xq = 1; G.save(); G.banner('Objetivo: vuelve a casa'); });
  return true;
}

/* ---------- Misión secundaria · La casa del árbol (S.tc: 0 sin avisar · 1 Tom ha llamado · 2 ya has entrado) ---------- */
/* Tom da las indicaciones en inglés: la 1.ª vez con traducción; después solo en inglés (con opción de pedir la traducción) */
function tomCall(G, first) {
  const S = G.S, nm = t => t.replace(/\{nombre\}/g, S.name), withEs = !(S.tcN | 0);
  const lines = []; for (const [en, es] of T().tcCall) { lines.push(nm(en)); if (withEs) lines.push(nm(es)); }
  S.tcN = (S.tcN | 0) + 1;
  G.say('Tom', lines, () => {
    if (first) { S.tc = 1; G.save(); G.recompile(); G.banner('Misión: la casa del árbol'); }
    if (!withEs) G.choose('Tom', T().tcAsk[0], [
      { badge: 'ES', name: 'Sí, en español', desc: 'Mamá me lo cuenta despacio.', label: 'Traducir', fn: () => G.say('', T().tcCall.map(l => nm(l[1])), () => {}) },
      { badge: 'EN', name: 'No, ya lo tengo apuntado', desc: '', label: 'Vale', fn: () => {} }]);
  });
}
function enterTree(G) {
  const S = G.S, nm = t => t.replace(/\{nombre\}/g, S.name);
  G.go('casaarbol', 4, 6, 'up', () => {
    if (S.tc != 1) return;
    S.tc = 2; G.save(); G.sfx(784, .12); setTimeout(() => G.sfx(1046, .25), 130);
    const lines = []; for (const [en, es] of T().tcWelcome) lines.push(nm(en), nm(es));
    G.say('Tom', lines, () => G.say('', T().tcWelcomeEnd, () => G.banner('Misión cumplida: la casa del árbol')));
  });
}

/* ---------- Misión 4 · La leyenda del Trol ---------- */
const LEY = 6;
const dig = (S, i) => (S.sqCode || '0000')[i];
const fillD = (lines, d) => lines.map(l => l.replace(/\{d\}/g, d));
function goalLey(S) {
  return ['Ve a la entrada de la guarida del Trol (al norte del bosque) y lee la placa de las rocas.',
    'Busca la roca gris que está sola, a la derecha del pueblo, y mira debajo.',
    'Camina por la hierba alta del bosque: un animal guarda la siguiente pista.',
    'Habla con el Abuelo Tomás, en el pueblo, para conocer la leyenda del Trol.',
    'Ve al claro que hay a la derecha de las rocas de la cueva y resuelve las piedras.',
    'Vuelve a la roca gris del pueblo y mete el código de 4 dígitos.'][S.sq] || null;
}
/* objetos del mapa que se usan con A: rocas de la cueva, roca gris del pueblo, piedras del claro */
function act(a, G) {
  const S = G.S;
  if (a == 'cueva') {
    if (S.xq < 2) { G.say('', T().sqEarly); return true; }
    if (S.sq >= LEY) { G.say('', T().sqCaveOpen); return true; }
    if (S.sq == 0) {
      S.sqCode = Array.from({ length: 4 }, () => R(0, 9)).join(''); S.sq = 1; give(S, 'leyenda'); G.save();
      G.say('', T().sqCave, () => { G.sfx(990, .2); G.banner('Misión: la vieja leyenda'); });
    } else G.say('', T().sqCaveAgain);
    return true;
  }
  if (a.startsWith('refugio:')) {
    const id = a.slice(8), r = WORLD.REFUGIOS[id]; if (!r) return false;
    if (S.resp == id) G.say('', T().refugioYa);
    else { S.resp = id; G.save(); G.sfx(784, .12); G.say('', T().refugioSet, () => G.banner('Refugio apuntado')); }
    return true;
  }
  if (a == 'portonCueva') { G.say('', T().portonCueva); return true; }
  if (a == 'roca') {
    if (S.sq == 0) G.say('', T().sqRockPlain);
    else if (S.sq == 1) G.say('', T().sqRock, () => { S.sq = 2; G.save(); G.sfx(784, .12); G.say('', fillD(T().sqClue1, dig(S, 0)), () => G.banner('Pista 1: dígito ' + dig(S, 0))); });
    else if (S.sq < 5) G.say('', T().sqRockAgain);
    else if (S.sq == 5) codeLock(G);
    else G.say('', T().sqRockOpen);
    return true;
  }
  if (a == 'consola') { consola(G); return true; }
  if (a.startsWith('cofre:')) { cofre(+a.slice(6), G); return true; }
  if (a == 'arbol') { G.say('', T().arbol); return true; }
  if (a == 'casaarbol') {
    G.choose('Casa del árbol', T().tcHello, [
      { badge: 'SÍ', name: 'Subir a la casa', desc: 'Por la escalera de cuerda.', label: 'Subir', fn: () => enterTree(G) },
      { badge: 'NO', name: 'Ahora no', desc: '', label: 'Salir', fn: () => {} }]);
    return true;
  }
  if (a == 'clue:1') { cartel(G); return true; }
  if (a == 'clue:2') { pistaObj(G, ['La bolsa de papeletas', ['poster', '#4a8ae8']], 14, T().bolsaHello, 'pista2', T().bolsaWin, T().bolsaDone, 15, 'Pista 2 conseguida: vuelve con el alcalde', 10); return true; }
  if (a == 'clue:3') { pistaObj(G, ['La nota arrugada', ['scroll', '#c8502a']], 16, T().notaHello, 'pista3', T().notaWin, T().notaDone, 17, 'Pista 3: busca a Don Cascarrabias', 10); return true; }
  if (a.startsWith('conc:')) { concejalia(a.slice(5), G); return true; }
  if (a == 'piedras') {
    if (S.sq == 4) G.say('', T().sqStones, () => stones(G));
    else G.say('', T().sqStonesDone);
    return true;
  }
  return false;
}
/* pista 2: al pisar la hierba alta del bosque sale seguro el Zorro Pergamino */
const wildSpecial = (S, mapId) => S.sq == 2 && mapId == 'bosque';
function animal(G) {
  const S = G.S;
  G.say('', T().sqAnimal, () => G.fight({ name: 'Zorro Pergamino', level: 4, ...ITEMS.foe(4, true), wild: true, monster: PX.makeFox() }, 'repaso', won => {
    if (!won) return G.lost();
    S.sq = 3; G.save(); G.sfx(784, .12);
    G.say('', fillD(T().sqAnimalWin, dig(S, 1)), () => G.banner('Pista 2: dígito ' + dig(S, 1)));
  }));
}
/* pista 3: el Abuelo Tomás cuenta el lore y te reta */
function abuelo(n, G) {
  const S = G.S;
  G.say(n.name, T().sqAbuelo, () => G.fight({ name: n.name, look: n.look, level: 4, hp: 58, atk: 7 }, 'repaso', won => {
    if (!won) return G.lost();
    S.sq = 4; G.save(); G.recompile(); G.sfx(784, .12);
    G.say(n.name, fillD(T().sqAbueloWin, dig(S, 2)), () => G.banner('Pista 3: dígito ' + dig(S, 2)));
  }));
}
/* pista 4: puzzle de piedras, ordenar las sílabas de 3 palabras de la leyenda */
const PIEDRAS = [['a', 'mi', 'gos'], ['es', 'cu', 'char'], ['com', 'par', 'tir']];
function stones(G) {
  const S = G.S; let r = 0, picked = [], bag = shuffle(PIEDRAS[0].map((t, i) => ({ t, i })));
  const next = () => { picked = []; bag = shuffle(PIEDRAS[r].map((t, i) => ({ t, i }))); };
  G.panel('Las piedras de la leyenda', 'Toca las sílabas en orden para formar cada palabra. Son tres palabras.', () => [
    { badge: `${r + 1}/3`, name: `Palabra ${r + 1}: ${picked.map(x => x.t).join('-') || '…'}`, desc: 'Tiene 3 sílabas: es una palabra trisílaba. ¿En qué orden suena bien?' },
    ...bag.filter(b => !picked.includes(b)).map(b => ({ badge: 'SÍL', name: b.t, desc: 'Sílaba suelta', btn: { label: 'Poner', fn: () => {
      picked.push(b);
      if (picked.length < 3) return '';
      const w = picked.map(x => x.t).join('');
      if (picked.every((x, k) => x.i == k)) {
        G.sfx(880, .08); setTimeout(() => G.sfx(1320, .12), 90);
        if (++r < 3) { const ok = w; next(); return `¡Bien! «${ok}». Sigue con la siguiente palabra.`; }
        G.sfx(784, .12);
        SHOP.close(() => { S.sq = 5; G.save(); G.say('', fillD(T().sqStonesWin, dig(S, 3)), () => G.banner('Pista 4: dígito ' + dig(S, 3))); });
        return '';
      }
      const bad = w; next(); return `«${bad}» no suena bien. Vuelve a probar: ¿cómo se dice la palabra?`;
    } } })),
    { badge: '↺', name: 'Empezar la palabra otra vez', desc: 'Si te has equivocado de sílaba.', btn: { label: 'Borrar', off: !picked.length, why: 'Todavía no has puesto ninguna sílaba.', fn: () => { next(); return ''; } } }
  ]);
}
/* el código de la roca gris: cuatro ruedas */
function codeLock(G) {
  const S = G.S, d = [0, 0, 0, 0];
  G.panel('La roca gris', T().sqLockHello, () => [
    ...d.map((v, i) => ({ badge: String(v), name: `Rueda ${i + 1}: ${v}`, desc: `Dígito ${i + 1} del código`, btn: { label: 'Girar', fn: () => { d[i] = (d[i] + 1) % 10; G.sfx(660, .04); return ''; } } })),
    { badge: 'OK', name: `Probar el código ${d.join(' ')}`, desc: 'Si es correcto, la roca se abre.', btn: { label: 'Probar', fn: () => {
      if (d.join('') != S.sqCode) { G.sfx(150, .15); return 'La roca no se mueve. Algún dígito no es el correcto: mira el Pergamino de la leyenda (Menú → Mochila).'; }
      SHOP.close(() => { S.sq = LEY; G.save(); G.recompile(); G.sfx(784, .12); setTimeout(() => G.sfx(1046, .25), 130);
        G.say('', T().sqOpen, () => G.banner('Misión cumplida: la vieja leyenda')); });
      return '';
    } } }
  ]);
}
/* lo que dice el Pergamino de la leyenda (Menú → Mochila) */
function pergamino(G) {
  const S = G.S;
  if (!S.sqCode) return G.say('', ['El pergamino está en blanco: todavía no has leído la placa de la cueva.']);
  const ds = [0, 1, 2, 3].map(i => S.sq >= i + 2 ? dig(S, i) : '?').join(' · ');
  G.say('', ['Pergamino de la leyenda.', `Dígitos: ${ds}`, S.sq >= LEY ? 'La leyenda está completa. Pero la frase de la roca gris sigue dando vueltas: «aprender a convivir… en la ciudad».' : 'Siguiente pista: ' + goalLey(S)]);
}
/* el Guardián Silvio, junto a las rocas, da pistas según vayas */
const SILVIO = [
  ['Esas rocas tapan la guarida del Trol. Hay una placa escrita en ellas: léela, anda.'],
  ['Los viejos dicen que la primera pista duerme bajo una roca gris del pueblo, la que está sola.', 'Creo que está a la derecha de la tienda.'],
  ['En la hierba alta del bosque anda suelto un zorro con un pergamino atado a la cola.', 'Dicen que guarda algo importante.'],
  ['El Abuelo Tomás, en el pueblo, conoce mejor que nadie la leyenda. ¡Ve a verle!'],
  ['Esas piedras del claro, a mi derecha, se han iluminado… Seguro que las has hecho brillar tú.', 'Ordénalas bien: dicen que son palabras muy importantes.'],
  ['Solo te falta meter el código en la roca gris del pueblo. ¡Ya casi está!'],
  ['La roca gris ya está abierta, pero la cueva del Trol seguirá cerrada un tiempo.', 'Dice la leyenda que primero hay que aprender a convivir… en la ciudad.']
];
function silvio(n, G) { G.say(n.name, SILVIO[Math.min(G.S.sq, 6)]); }

/* objetos clave desde la mochila */
function useKey(id, G) {
  if (id == 'movil') return G.phone();
  if (id == 'recado') return read(G);
  if (id == 'mapamundi') return G.showMap();
  if (id == 'leyenda') return pergamino(G);
}

/* puertas cerradas: devuelve las frases o null si se puede pasar */
function lock(wp, S) {
  if (wp.lock == 'reto' && !(S.tc >= 2)) return T().retoLock; // se abre tras la casa del árbol: primero, la historia
  if (wp.lock == 'andra' && S.mq < 3) return T().mqLocked;
  if (wp.lock == 'ciudad' && !WORLD.cityOpen(S)) return T().ciudadLock; // el árbol caído cierra el camino hasta acabar la leyenda
  return null;
}

/* objetivo al final del capítulo (tras los aprendices) */
function goalEnd(S) {
  if (!allBeaten(S)) return null;
  if (S.pq == 0) return 'Vuelve a casa: mamá quiere hablar contigo.';
  if (S.pq == 1 && S.coins < S.pqF) return `Consigue ${S.pqF} monedas (tienes ${S.coins}) y vuelve con mamá.`;
  if (S.pq == 1) return 'Vuelve a casa y decide si ayudas a mamá con el móvil.';
  if (S.pq == 2) return 'Vuelve a casa y habla con mamá.';
  if (S.pq == 3 && !S.xq) return 'Acércate a la guarida del Trol, al norte del bosque.';
  if (S.xq == 1) return 'Vuelve a casa: mamá te ha llamado, ha llegado Tom, un amigo que solo habla inglés.';
  if (S.xq >= 2 && S.sq < LEY) return goalLey(S);
  if (S.xq >= 2 && S.tc == 1) return T().tcGoal;
  if (S.xq >= 2 && S.sq >= LEY && !S.sqL && !S.cq) return T().lunaGoal; // si ya está en la ciudad (cq ≥ 1) manda el objetivo de la ciudad, aunque no haya pasado por el cole
  if (S.xq >= 2 && S.cq == 1) return polisBeaten(S) ? 'Habla con la Inspectora Marta, en la comisaría, para inscribirte.' : `Ve a la comisaría (al sur de la plaza de Concordia) y supera a los 3 agentes (${POLIS.filter(id => S.defeated.includes(id)).length}/3).`;
  if (S.xq >= 2 && S.cq == 2) return 'Ve al ayuntamiento de Concordia y habla con el alcalde Rafael.';
  if (S.xq >= 2 && S.cq >= 3 && S.cq < 9) return `Ve a la concejalía de ${T().conc[CONCS[S.cq - 3]].name}, en el ayuntamiento, y comprueba que funciona.`;
  if (S.xq >= 2 && S.cq == 9) return 'Habla con el alcalde Rafael: ¡empieza la campaña electoral!';
  if (S.xq >= 2 && S.cq == 10) return 'Examina el cartel arrancado de la Plaza Vieja (Barrio Viejo, al noroeste de la ciudad).';
  if (S.xq >= 2 && S.cq == 11) return 'Vuelve con el alcalde Rafael: toca la fase de la votación.';
  if (S.xq >= 2 && S.cq == 12) return 'Doña Remedios, en la plaza del ayuntamiento, vio algo raro. ¡Gánale en un duelo para que te lo cuente!';
  if (S.xq >= 2 && S.cq == 13) return 'Habla con el alcalde Rafael: toca la fase del recuento de votos.';
  if (S.xq >= 2 && S.cq == 14) return 'Busca la bolsa de papeletas en el contenedor de reciclaje del Barrio Nuevo (al este de la ciudad).';
  if (S.xq >= 2 && S.cq == 15) return 'Vuelve con el alcalde Rafael: toca la formación del gobierno.';
  if (S.xq >= 2 && S.cq == 16) return 'Lee la nota que ha dejado la policía en el Barrio Viejo, junto al camino de la izquierda de la Plaza Vieja.';
  if (S.xq >= 2 && S.cq == 17) return 'Habla con Don Cascarrabias, en la Plaza Vieja: no hace falta pelear, hace falta convencerle.';
  if (S.xq >= 2 && S.cq == 18) return 'Andra quiere un duelo contigo en la Plaza Vieja. ¡Acepta el reto!';
  if (S.xq >= 2 && S.cq == 19) return 'Vuelve con el alcalde Rafael: tiene un regalo para ti.';
  if (S.xq >= 2 && S.cq >= 20 && WORLD.caveOpen(S)) return 'La cueva del Trol está abierta: entra por el norte del bosque, donde estaban las rocas. ¡Andra ya ha entrado!';
  if (S.xq >= 2 && S.cq >= 20) return 'Has terminado la misión de Concordia. Dicen que en el bosque algo se mueve tras las rocas de la cueva… ¡Practica, abre cofres y mejora tu equipo!';
  if (S.xq >= 2 && !WORLD.cityOpen(S)) return S.tc >= 2 ? 'Has descifrado la leyenda. El camino del este sigue cortado por un árbol caído: ¿Qué habrá al otro lado? ¡Mientras, decora tu casa del árbol, juega a la consola y busca cofres con candado!' : 'Has descifrado la leyenda. El camino del este sigue cortado por un árbol caído: ¿Qué habrá al otro lado? ¡Mientras, practica y mejora tu equipo!';
  if (S.xq >= 2) return 'El camino del este se ha abierto: visita la Ciudad de Concordia, a la derecha del pueblo.';
  return null;
}

/* objetivo para el menú (null = lo decide el motor) */
function goal(S) {
  return [null,
    'Busca al Decano de la Universidad en el Bosque del Saber, junto al camino.',
    'Abre el recado del Decano (Menú → Mochila → Leer) y resuelve las cuentas.',
    `Lleva el recado a Andra: casa n.º ${ANDRA_HOUSE}, en la Calle del Ábaco (sur del pueblo).`,
    'Vuelve con el Decano, en el bosque, para recoger el Mapamundi.'][S.mq] || null;
}

return { ANDRA_HOUSE, callTom: G => tomCall(G, false), talk, read, useKey, lock, goal, goalEnd, enter, tick, step, act, wildSpecial, animal };
})();
