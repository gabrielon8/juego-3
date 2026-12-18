/* =========================================================
   OBJETOS Y ATRIBUTOS: catálogo de la Tienda del Saber,
   atributos del jugador y puesta al día de partidas antiguas.
   ========================================================= */
const ITEMS = (() => {
/* atributos: todos empiezan en 1; cada nivel da 1 Punto de saber */
const ATTR = [
  { id: 'sab', name: 'Sabiduría', short: 'SAB', desc: 'Tus Golpes de Sabiduría hacen más daño: +1 por punto.' },
  { id: 'esc', name: 'Escudo', short: 'ESC', desc: 'Recibes menos daño al fallar: −1 por punto (siempre pierdes al menos 1).' },
  { id: 'con', name: 'Concentración', short: 'CON', desc: 'Premia las rachas: desde el 3.er acierto seguido, cada golpe suma tantos puntos de daño como tu Concentración.' },
  { id: 'sue', name: 'Suerte', short: 'SUE', desc: 'Más golpes críticos (+3 de daño) y, desde 2 puntos, a veces tacha sola una respuesta incorrecta.' }
];

/* cat: pocimas, conjuros y buho se gastan; ataques, equipo, ropa y hogar se quedan para siempre.
   CATS = pestañas de la Tienda del Saber; ropa y hogar se venden en el Mercadillo de Lola */
const CATS = [
  { id: 'pocimas', label: 'Pócimas' }, { id: 'conjuros', label: 'Conjuros' },
  { id: 'ataques', label: 'Ataques' }, { id: 'equipo', label: 'Equipo' }, { id: 'buho', label: 'Búho' }, { id: 'arbol', label: 'Casa del árbol' }
];
const MARKET = [{ id: 'ropa', label: 'Ropa' }, { id: 'hogar', label: 'Tu cuarto' }];
const LIST = [
  { id: 'zumo', cat: 'pocimas', name: 'Zumo de Letras', price: 20, heal: 10, icon: ['potion', '#f0a030'],
    desc: 'Recupera 10 PS. Se puede beber en un duelo o desde la mochila.' },
  { id: 'pocima', cat: 'pocimas', name: 'Pócima del Saber', price: 60, heal: 999, icon: ['potion', '#9a5ad0'],
    desc: 'Recupera toda tu energía.' },
  { id: 'pista', cat: 'conjuros', name: 'Conjuro Pista', price: 35, icon: ['scroll', '#3f7ad8'],
    desc: 'En un duelo, tacha dos respuestas incorrectas de la pregunta.' },
  { id: 'tinta', cat: 'conjuros', name: 'Escudo de Tinta', price: 40, icon: ['scroll', '#2a2230'],
    desc: 'En un duelo, tu próximo fallo no te quita energía.' },
  { id: 'doble', cat: 'ataques', name: 'Golpe Doble', price: 120, perm: true, icon: ['bolt', '#ffd84a'],
    desc: 'Una vez por duelo: tu próximo acierto hace el doble de daño.' },
  { id: 'destello', cat: 'ataques', name: 'Destello Sabio', price: 220, perm: true, icon: ['star', '#7ad8f0'],
    desc: 'Una vez por duelo: tu próximo acierto hace el doble de daño y recuperas 6 PS.' },
  { id: 'gafas', cat: 'equipo', name: 'Gafas de Lector', price: 90, perm: true, bonus: { sab: 1 }, icon: ['glasses', '#9fd0ff'],
    desc: '+1 de Sabiduría.' },
  { id: 'chaleco', cat: 'equipo', name: 'Chaleco Acolchado', price: 90, perm: true, bonus: { esc: 1 }, icon: ['vest', '#4aa860'],
    desc: '+1 de Escudo.' },
  { id: 'reloj', cat: 'equipo', name: 'Reloj de Arena', price: 120, perm: true, bonus: { con: 1 }, icon: ['hourglass', '#f0d080'],
    desc: '+1 de Concentración.' },
  { id: 'trebol', cat: 'equipo', name: 'Trébol de Cuatro Hojas', price: 120, perm: true, bonus: { sue: 1 }, icon: ['clover', '#58c050'],
    desc: '+1 de Suerte.' },
  { id: 'capa', cat: 'equipo', name: 'Capa del Bibliotecario', price: 240, perm: true, bonus: { esc: 2 }, icon: ['vest', '#9a5ad0'],
    desc: '+2 de Escudo.' },
  { id: 'diccionario', cat: 'equipo', name: 'Diccionario de Bolsillo', price: 260, perm: true, bonus: { sab: 2 }, icon: ['book', '#d84a3a'],
    desc: '+2 de Sabiduría.' },
  /* comida y lectura para el búho (hacen que crezca) */
  { id: 'galleta', cat: 'buho', name: 'Galleta de nueces', price: 15, owl: 10, icon: ['cookie', '#c8904e'],
    desc: 'A Plumo le encantan. Le da 10 puntos de crecimiento.' },
  { id: 'cuento', cat: 'buho', name: 'Cuento ilustrado', price: 45, owl: 35, icon: ['book', '#3f7ad8'],
    desc: 'Plumo aprende leyéndolo contigo. Le da 35 puntos de crecimiento.' },
  /* ropa (Mercadillo): cambia el aspecto, se pone en el Armario */
  { id: 'gorraAzul', cat: 'ropa', slot: 'cap', val: '#3f7ad8', name: 'Gorra azul', price: 40, perm: true, icon: ['cap', '#3f7ad8'], desc: 'Para los días de sol.' },
  { id: 'gorraVerde', cat: 'ropa', slot: 'cap', val: '#2fa860', name: 'Gorra verde', price: 40, perm: true, icon: ['cap', '#2fa860'], desc: 'Del color del Bosque del Saber.' },
  { id: 'birrete', cat: 'ropa', slot: 'cap', val: '#2a2230', name: 'Birrete de graduado', price: 150, perm: true, icon: ['cap', '#2a2230'], desc: 'El gorro de los sabios de la Universidad.' },
  { id: 'camMorada', cat: 'ropa', slot: 'shirt', val: '#8a5ad0', name: 'Camiseta morada', price: 50, perm: true, icon: ['shirt', '#8a5ad0'], desc: 'Morada como las tapas del diccionario.' },
  { id: 'camRoja', cat: 'ropa', slot: 'shirt', val: '#e03c3c', name: 'Camiseta roja', price: 50, perm: true, icon: ['shirt', '#e03c3c'], desc: 'Para que te vean de lejos.' },
  { id: 'camOro', cat: 'ropa', slot: 'shirt', val: '#f0c040', name: 'Camiseta de campeón', price: 120, perm: true, icon: ['shirt', '#f0c040'], desc: 'Dorada, para quien gana muchos duelos.' },
  { id: 'vaqueros', cat: 'ropa', slot: 'pants', val: '#3f6ac8', name: 'Vaqueros', price: 40, perm: true, icon: ['pants', '#3f6ac8'], desc: 'Cómodos para caminar por el bosque.' },
  { id: 'zapRojas', cat: 'ropa', slot: 'shoes', val: '#e03c3c', name: 'Zapatillas rojas', price: 35, perm: true, icon: ['shoe', '#e03c3c'], desc: 'Rápidas… al menos lo parecen.' },
  { id: 'gafasPasta', cat: 'ropa', slot: 'glasses', val: true, name: 'Gafas de pasta', price: 60, perm: true, icon: ['glasses', '#2a2230'], desc: 'Solo de adorno: ¡pero qué aire tan estudioso te dan!' },
  /* tu cuarto (Mercadillo): aparecen en casa */
  { id: 'poster', cat: 'hogar', name: 'Póster del sistema solar', price: 60, perm: true, icon: ['poster', '#2a3a7a'], desc: 'Para la pared de tu cuarto.' },
  { id: 'cuadro', cat: 'hogar', name: 'Cuadro del Reino', price: 80, perm: true, icon: ['map', '#58ac4a'], desc: 'Un paisaje de Saberia pintado a mano.' },
  { id: 'globo', cat: 'hogar', name: 'Globo terráqueo', price: 120, perm: true, icon: ['globe', '#4f98e8'], desc: 'Para viajar sin moverte de casa.' },
  { id: 'pecera', cat: 'hogar', name: 'Pecera', price: 150, perm: true, icon: ['fish', '#f0a030'], desc: 'Con un pez naranja que se llama Acento.' },
  { id: 'telescopio', cat: 'hogar', name: 'Telescopio', price: 220, perm: true, icon: ['scope', '#c8a040'], desc: 'Para mirar las estrellas desde la ventana.' },
  /* casa del árbol de Tom (Tienda del Saber, tras conseguir la casa): sitios fijos en el mapa `casaarbol` */
  { id: 'tOso', cat: 'arbol', name: 'Peluche de oso', price: 40, perm: true, icon: ['bear', '#b87a3e'], desc: 'Un oso muy blandito para la casa del árbol.' },
  { id: 'tConejo', cat: 'arbol', name: 'Peluche de conejo', price: 40, perm: true, icon: ['bunny', '#ffffff'], desc: 'Con orejas largas y nariz rosa.' },
  { id: 'tPuf', cat: 'arbol', name: 'Puf gigante', price: 70, perm: true, icon: ['pouf', '#e8584a'], desc: 'Para sentarse a leer… o a pensar.' },
  { id: 'tLuces', cat: 'arbol', name: 'Guirnalda de luces', price: 50, perm: true, icon: ['lights', '#ffd84a'], desc: 'Luces de colores para la pared.' },
  { id: 'tPecera', cat: 'arbol', name: 'Pecera de Tom', price: 120, perm: true, icon: ['fish', '#f0a030'], desc: 'Un pececillo naranja que se llama Splash.' },
  { id: 'tTele', cat: 'arbol', name: 'Tele', price: 160, perm: true, icon: ['tv', '#4f98e8'], desc: 'Una pantalla grande para la pared.' },
  { id: 'tConsola', cat: 'arbol', name: 'Consola', price: 200, perm: true, icon: ['pad', '#7a58c8'], desc: 'Con juegos de pensar. ¡Solo se puede ganar premio la primera vez!' },
  /* regalos para la casa del árbol: no se venden, los dan 4 vecinos al ganarles un duelo (una sola vez) */
  { id: 'rCuadro', cat: 'regalo', name: 'Cuadro de Gael', perm: true, icon: ['map', '#58ac4a'], desc: 'Pintado a mano por Gael.' },
  { id: 'rCatalejo', cat: 'regalo', name: 'Telescopio de Vega', perm: true, icon: ['scope', '#c8a040'], desc: 'Para mirar las estrellas desde la casa.' },
  { id: 'rPlanta', cat: 'regalo', name: 'Planta de Flora', perm: true, icon: ['clover', '#58ac4a'], desc: 'Una planta muy sana.' },
  { id: 'rGlobo', cat: 'regalo', name: 'Globo de Dora', perm: true, icon: ['globe', '#4f98e8'], desc: 'Para viajar con el dedo.' },
  { id: 'pasaporte', cat: 'pasaporte', name: 'Pasaporte Sabiondo', key: true, perm: true, icon: ['book', '#e8584a'], desc: 'Aquí se apuntan tus insignias de sabio.' },
  /* objetos clave: no se venden; los da la historia */
  { id: 'recado', cat: 'clave', name: 'Recado del Decano', key: true, perm: true, icon: ['scroll', '#c8502a'],
    desc: 'Un recado para Andra, escrito en clave de cuentas.' },
  { id: 'movil', cat: 'clave', name: 'Móvil', key: true, perm: true, icon: ['phone', '#3a8ad8'], desc: 'El regalo de mamá. Mensajes y llamadas: Menú → Móvil.' },
  { id: 'leyenda', cat: 'clave', name: 'Pergamino de la leyenda', key: true, perm: true, icon: ['scroll', '#8a6a30'], desc: 'Apunta las pistas de la vieja leyenda y los dígitos del código para abrir la cueva del Trol.' },
  { id: 'mapamundi', cat: 'clave', name: 'Mapamundi', key: true, perm: true, icon: ['map', '#4aa860'],
    desc: 'El mapa del Reino de Saberia. Te muestra dónde estás.' }
];
/* cofres escondidos (se guardan en S.owned como «cofreN»; no salen en ninguna tienda ni en la mochila) */
for (let i = 1; i <= 9; i++) LIST.push({ id: 'cofre' + i, cat: 'cofre', name: 'Cofre ' + i, perm: true, icon: ['clover', '#c8a040'], desc: '' });
const BY = Object.fromEntries(LIST.map(i => [i.id, i]));
/* Pasaporte Sabiondo: insignias que se consiguen jugando (las «future» son los próximos capítulos) */
/* Pasaporte Sabiondo: solo las misiones principales dan sello (las secundarias, como la casa del árbol, no) */
const BADGES = [
  { id: 'decano', name: 'Sello del Decano Augusto', desc: 'Consigue el Mapamundi: el Decano te sella el pasaporte.', icon: ['map', '#58ac4a'], ok: S => S.mq >= 5 },
  { id: 'alcalde', name: 'Sello del alcalde Rafael', desc: 'Termina «Alcalde por un día»: el alcalde te sella el pasaporte.', icon: ['cap', '#e03c3c'], ok: S => S.cq >= 20 },
  { id: 'trol', name: 'Sello del Trol', desc: 'Un sello misterioso… todavía en blanco.', icon: ['bolt', '#9a9aa8'], future: true, ok: () => false }
];
/* rango según el nivel: el camino hacia «Gran Sabio de Saberia» (ese título es del reto final) */
const RANKS = ['Aprendiz de Saberia', 'Estudiante curioso', 'Lector atento', 'Explorador del Saber', 'Erudito en prácticas', 'Sabio joven', 'Sabio de Saberia', 'Maestro del Saber'];
const rank = lv => RANKS[Math.min(RANKS.length, Math.max(1, lv)) - 1];
const badgesEarned = S => BADGES.filter(b => b.ok(S)).map(b => b.id);
/* insignias recién conseguidas (las apunta en S.badges); solo cuenta si ya tienes el pasaporte */
function badgesNew(S) {
  if (!S.owned.includes('pasaporte')) return [];
  const have = S.badges || (S.badges = []), fresh = BADGES.filter(b => b.ok(S) && !have.includes(b.id));
  fresh.forEach(b => have.push(b.id));
  return fresh;
}
const MAX_STACK = 5;

/* mejoras del equipo: nivel 1 al comprarlo, hasta el 5; cada nivel suma +1 a su atributo */
const MAX_UP = 5, UP_MULT = [0, 0, 1.6, 2.6, 4, 6]; // precio para llegar a ese nivel = precio × multiplicador
const eqLevel = (S, id) => has(S, id) ? (S.up[id] || 1) : 0;
const upPrice = (it, lvl) => Math.round(it.price * UP_MULT[lvl] / 5) * 5;
/* clases particulares de Rosa (+1 punto de saber): 150, 250, 350… */
const classPrice = S => 150 + 100 * S.classes;
/* obras del pueblo (la alcaldesa) */
const WORKS = [
  { id: 'fuente', name: 'Fuente de las Palabras', price: 120, desc: 'Una fuente en la plaza. Beber de ella te recupera toda la energía.' },
  { id: 'mercado', name: 'Mercadillo de Lola', price: 200, desc: 'Un puesto con ropa y cosas para decorar tu cuarto.' },
  { id: 'aula', name: 'Aula de estudio en la biblioteca', price: 300, desc: 'Rosa podrá darte clases particulares para ganar puntos de saber.' }
];
/* búho: puntos de crecimiento para cada nivel y lo que hace en cada uno */
const OWL_XP = [0, 0, 40, 110, 220, 380];
const OWL_PERKS = [null,
  'Te acompaña a todas partes.',
  'Pista de búho: la primera vez que fallas en un duelo, tacha una respuesta incorrecta de la siguiente pregunta.',
  'Al ganar un duelo, te recupera 4 PS.',
  'Una vez por duelo, se pone delante y pierdes solo la mitad de energía.',
  'Te ayuda a pensar: +1 de Sabiduría.'];
const owlLevel = S => { if (!S.owl) return 0; let l = 1; while (l < 5 && S.owl.xp >= OWL_XP[l + 1]) l++; return l; };

/* partidas guardadas antes de la tienda: se completan sin perder nada */
function migrate(S) {
  if (!S.attr) S.attr = { sab: 1, esc: 1, con: 1, sue: 1 };
  if (!S.bag) S.bag = {};
  if (!S.owned) S.owned = [];
  if (!S.up) S.up = {};       // niveles de mejora del equipo
  if (!S.wear) S.wear = {};   // ropa puesta por hueco (cap, shirt, pants, shoes, glasses)
  if (!S.town) S.town = [];   // obras del pueblo terminadas
  if (S.classes == null) S.classes = 0; // clases particulares recibidas
  if (S.owl === undefined) S.owl = null; // { xp } cuando el alcalde te regala a Plumo
  if (S.xq == null) S.xq = 0; // misión del amigo de intercambio: 0 sin dar · 1 llamada recibida (Tom espera en casa) · 2 hecha
  if (S.pq == null) S.pq = 0; // misión del móvil: 0 sin dar · 1 cuentas hechas, falta decidir · 2 dijo que no · 3 hecha (S.pqF = monedas que faltan)
  if (S.sq == null) S.sq = 0; // misión de la leyenda del Trol: 0 sin dar · 1 leída la placa · 2 pista 1 (roca gris) · 3 pista 2 (zorro) · 4 pista 3 (Abuelo) · 5 pista 4 (piedras) · 6 cueva abierta
  if (S.cq == null) S.cq = 0; // Alcalde por un día: 0 sin dar · 1 avisado, ve a la comisaría · 2 inscrito · 3 el alcalde habla (concejalías reunidas)
  if (S.tc == null) S.tc = 0; // casa del árbol de Tom: 0 sin avisar · 1 Tom ha llamado · 2 ya has entrado
  if (!Array.isArray(S.cons)) S.cons = [];
  if (typeof S.resp != 'string') S.resp = ''; // refugio donde reapareces si pierdes un duelo ('' = casa)
  if (!S.opts || typeof S.opts != 'object') S.opts = {}; if (![0, 1, 2].includes(S.opts.tv)) S.opts.tv = 1; // velocidad del texto
  if (S.sqL == null) S.sqL = ((S.sq | 0) >= 6 && ((S.cq | 0) >= 1 || (S.msgs || []).some(m => m.id == 'leyenda2'))) ? 1 : 0; // ya habló con la Profe Luna tras la leyenda
  if (!S.reto || typeof S.reto != 'object') S.reto = {};
  for (const m of ['a', 'b']) if (!S.reto[m]) S.reto[m] = { best: 0, racha: 0, h: 0 }; // sala El Reto: récords por modo
  if (!S.stats || typeof S.stats != 'object') S.stats = {}; // informe: { asignatura: { tema: [aciertos, total] } }
  if (S.tut && S.mq >= 1 && !S.owned.includes('pasaporte')) { S.owned.push('pasaporte'); S.badges = BADGES.filter(b => b.ok(S)).map(b => b.id); } // partidas antiguas: pasaporte con lo ya conseguido
  if (!Array.isArray(S.badges)) S.badges = [];
  if (S.owned.includes('pasaporte')) S.badges = BADGES.filter(b => b.ok(S)).map(b => b.id); // solo sellos vigentes
  if (S.tcN == null) S.tcN = 0; // veces que has oído las indicaciones de Tom (la 1.ª con traducción)
  if (S.tm == null) S.tm = 0; // segundos jugados (solo cuenta con la pestaña visible y en el mapa)
  if (S.sqCode == null) S.sqCode = ''; // código de 4 dígitos de esta partida, ej. '4827'
  delete S.rq; delete S.rqMet; delete S.rqA; S.owned = S.owned.filter(id => id != 'sello'); // restos de la primera versión de la misión 4
  if (!S.msgs) S.msgs = []; // mensajes del móvil {id, from, text[], read}
  if (S.mq == null) S.mq = 0; // misión del Mapamundi: 0 sin dar · 1 buscar al Decano · 2 recado · 3 descifrado · 4 entregado · 5 hecho
  if (S.pts == null) {
    const lv = lvlOf(S.xp || 0);
    S.pts = lv - 1; // puntos de los niveles que ya se habían subido
  }
  return S;
}
/* niveles: los primeros cuestan 50 de experiencia; a partir del nivel 4 cada uno cuesta más (75, 100, 125…) para que los rivales siempre estén a la altura */
const lvlStep = L => Math.max(50, 25 * (L - 1));
const xpFor = L => { let c = 0; for (let i = 1; i < L; i++) c += lvlStep(i); return c; };
const lvlOf = xp => { let L = 1, c = 0; while (xp >= c + lvlStep(L)) { c += lvlStep(L); L++; } return L; };
/* fuerza de un rival según su nivel (el nivel que se espera que tenga el jugador): entrenadores y Saberones salvajes */
/* más preguntas por duelo (dic. 2026): +1 golpe medio en práctica, Saberones y cofres; +2 en los aprendices y jefes.
   Es un extra de PS que se suma al empezar el duelo (BATTLE.start), así vale para todos los combates. */
const avgHit = L => { const sab = 1 + Math.round((L - 1) * .4) + Math.ceil(Math.floor(L / 2) / 2); return 2 + L + sab + .5; };
const extraHp = f => f.puzzle ? 0 : Math.round((f.extraHits != null ? f.extraHits : f.practice || f.wild ? 1 : 2) * avgHit(Math.max(1, f.level | 0)));
const foe = (lv, wild) => wild ? { hp: 15 + 9 * lv, atk: 2 + lv } : { hp: 18 + 10 * lv, atk: 3 + lv };
const count = (S, id) => S.bag[id] || 0;
const has = (S, id) => S.owned.includes(id);
function equipBonus(S) {
  const b = { sab: 0, esc: 0, con: 0, sue: 0 };
  for (const id of S.owned) { const it = BY[id]; if (it && it.bonus) for (const k in it.bonus) b[k] += it.bonus[k] + eqLevel(S, id) - 1; }
  if (owlLevel(S) >= 5) b.sab += 1;
  return b;
}
/* atributos efectivos = puntos repartidos + equipo */
function stats(S) {
  const b = equipBonus(S), o = {};
  for (const a of ATTR) o[a.id] = S.attr[a.id] + b[a.id];
  return o;
}
/* comprar: devuelve un texto de error o null si todo ha ido bien */
function buy(S, id) {
  const it = BY[id];
  if (!it) return 'Ese objeto no existe.';
  if (it.perm && has(S, id)) {
    if (it.cat != 'equipo') return '¡Ya lo tienes!';
    const lv = eqLevel(S, id); if (lv >= MAX_UP) return '¡Ya está al nivel máximo!';
    const p = upPrice(it, lv + 1); if (S.coins < p) return `Te faltan ${p - S.coins} monedas.`;
    S.coins -= p; S.up[id] = lv + 1; return null;
  }
  if (!it.perm && count(S, id) >= MAX_STACK) return `No te caben más (máximo ${MAX_STACK}).`;
  if (S.coins < it.price) return `Te faltan ${it.price - S.coins} monedas.`;
  S.coins -= it.price;
  if (it.perm) S.owned.push(id); else S.bag[id] = count(S, id) + 1;
  return null;
}
function take(S, id) { if (count(S, id) > 0) { S.bag[id]--; if (!S.bag[id]) delete S.bag[id]; return true; } return false; }

/* aspecto del jugador = personaje elegido + ropa puesta */
function look(base, S) {
  const l = { ...base };
  for (const slot in S.wear) { const it = BY[S.wear[slot]]; if (it) l[slot] = it.val; }
  return l;
}
return { RANKS, rank, BADGES, badgesEarned, badgesNew, ATTR, CATS, MARKET, LIST, BY, MAX_STACK, MAX_UP, WORKS, OWL_XP, OWL_PERKS, migrate, lvlStep, xpFor, lvlOf, foe, extraHp, stats, equipBonus, buy, take, count, has, eqLevel, upPrice, classPrice, owlLevel, look };
})();
