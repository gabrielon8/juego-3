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
function talk(n, G) {
  const S = G.S;
  if (n.id == 'mama' && S.xq == 1) { S.hp = BATTLE.maxHp(S); G.save(); G.say(n.name, T().xqMama); return true; }
  if (n.id == 'tom' && S.xq == 1) { G.say(n.name, T().xqTom, () => chat(G, 0, true)); return true; }
  if (n.id == 'mama' && allBeaten(S) && S.pq < 3) {
    S.hp = BATTLE.maxHp(S); G.save(); // mamá siempre te cura
    if (!S.pq) { G.say(n.name, T().pqIntro, () => movilPuzzle(G)); return true; }
    G.say(n.name, fillPQ(S.pq == 2 ? T().pqAgain2 : T().pqAgain, S), () => decide(G));
    return true;
  }
  if (n.id == 'profe' && S.tut && !S.mq) {
    G.say(n.name, T().mqGive, () => { S.mq = 1; G.save(); G.sfx(990, .2); G.banner('Misión: el Mapamundi'); });
    return true;
  }
  if (n.id == 'decano') {
    if (S.mq <= 1) {
      G.say(n.name, T().mqDecano, () => { S.mq = 2; give(S, 'recado'); G.save(); G.sfx(990, .2); G.banner('Recado del Decano'); });
      return true;
    }
    if (S.mq == 2) { G.say(n.name, T().mqRead, () => read(G)); return true; }
    if (S.mq == 3) { G.say(n.name, fill(T().mqHint)); return true; }
    if (S.mq == 4) {
      G.say(n.name, T().mqThanks, () => {
        S.mq = 5; give(S, 'mapamundi'); G.save(); G.sfx(784, .12); setTimeout(() => G.sfx(1046, .25), 130);
        G.say('', T().mqGot, () => G.banner('Objetivo: cruza el puente'));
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
  if (mapId != 'bosque' || P.y > 8 || S.xq || S.pq < 3 || !allBeaten(S)) return false;
  G.sfx(1320, .08); setTimeout(() => G.sfx(1320, .08), 180);
  G.say('', T().xqRing, () => { S.xq = 1; G.save(); G.banner('Objetivo: vuelve a casa'); });
  return true;
}

/* objetos clave desde la mochila */
function useKey(id, G) {
  if (id == 'movil') return G.phone();
  if (id == 'recado') return read(G);
  if (id == 'mapamundi') return G.showMap();
}

/* puertas cerradas: devuelve las frases o null si se puede pasar */
function lock(wp, S) {
  if (wp.lock == 'andra' && S.mq < 3) return T().mqLocked;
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
  return null;
}

/* objetivo para el menú (null = lo decide el motor) */
function goal(S) {
  return [null,
    'Busca al Decano de la Universidad en el Bosque de las Sílabas, junto al camino.',
    'Abre el recado del Decano (Menú → Mochila → Leer) y resuelve las cuentas.',
    `Lleva el recado a Andra: casa n.º ${ANDRA_HOUSE}, en la Calle del Ábaco (sur del pueblo).`,
    'Vuelve con el Decano, en el bosque, para recoger el Mapamundi.'][S.mq] || null;
}

return { ANDRA_HOUSE, talk, read, useKey, lock, goal, goalEnd, enter, tick, step };
})();
