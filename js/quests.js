/* =========================================================
   MISIONES. El motor le pasa una API (G) con say, fight,
   banner, sfx, save, walkOut, refresh y showMap.
   Misión 1 · El Mapamundi (S.mq):
   0 sin dar · 1 buscar al Decano · 2 tienes el recado · 3 recado descifrado
   4 recado entregado a Andra · 5 Mapamundi conseguido
   ========================================================= */
const QUESTS = (() => {
const ANDRA_HOUSE = 36;
const T = () => WORLD.STORY;
const fill = lines => lines.map(l => l.replace(/\{casa\}/g, ANDRA_HOUSE));
const drop = (S, id) => { const i = S.owned.indexOf(id); if (i >= 0) S.owned.splice(i, 1); };
const give = (S, id) => { if (!S.owned.includes(id)) S.owned.push(id); };

/* hablar con alguien: devuelve true si la misión se encarga */
function talk(n, G) {
  const S = G.S;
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

/* objetos clave desde la mochila */
function useKey(id, G) {
  if (id == 'recado') return read(G);
  if (id == 'mapamundi') return G.showMap();
}

/* puertas cerradas: devuelve las frases o null si se puede pasar */
function lock(wp, S) {
  if (wp.lock == 'andra' && S.mq < 3) return T().mqLocked;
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

return { ANDRA_HOUSE, talk, read, useKey, lock, goal };
})();
