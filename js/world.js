/* =========================================================
   MUNDO: mapas del capítulo 1 (3.º de Primaria)
   Leyenda del suelo:
   .  hierba     "  hierba alta (enemigos)   *  flores
   :  camino     s  arena    ~  agua    =  puente
   w  madera     q  baldosa  c  moqueta  r  alfombra  m  felpudo
   X  muro oscuro            W  pared interior
   ========================================================= */
const WORLD = (() => {
function map(id, name, w, h, fill, opt = {}) {
  const g = Array.from({ length: h }, () => Array(w).fill(fill));
  const m = { id, name, w, h, g, objs: [], npcs: [], warps: [], indoor: !!opt.indoor, enc: opt.enc || null };
  m.rect = (t, x, y, ww, hh) => { for (let j = y; j < y + hh; j++) for (let i = x; i < x + ww; i++) if (j >= 0 && j < h && i >= 0 && i < w) g[j][i] = t; return m; };
  m.obj = (type, x, y, extra = {}) => { m.objs.push({ type, x, y, ...extra }); return m; };
  m.sign = (x, y, lines) => m.obj('sign', x, y, { lines });
  m.npc = (id, name, x, y, look, lines, extra = {}) => { m.npcs.push({ id, name, x, y, look, lines, dir: extra.dir || 'down', wander: extra.wander || 0 }); return m; };
  m.trainer = (id, name, x, y, look, dir, range, o) => { m.npcs.push({ id, name, x, y, look, dir, wander: 0, lines: o.after, trainer: { range, topic: 'silabas', ...o } }); return m; };
  m.warp = (x, y, to, tx, ty, dir = 'down') => { m.warps.push({ x, y, to, tx, ty, dir }); return m; };
  m.building = (kind, x, y, w2, h2, door, to, tx, ty) => { m.obj('building', x, y, { kind, w: w2, h: h2, door }); return m.warp(x + door, y + h2 - 1, to, tx, ty, 'up'); };
  m.border = (top = [], bottom = []) => {
    for (let x = 0; x < w; x += 2) { if (!top.includes(x)) m.obj('tree', x, 0); if (!bottom.includes(x)) m.obj('tree', x, h - 2); }
    for (let y = 2; y < h - 2; y += 2) { m.obj('tree', 0, y); m.obj('tree', w - 2, y); }
    return m;
  };
  return m;
}
function room(id, name, w, h, floor) {
  const m = map(id, name, w, h, 'X', { indoor: true });
  m.rect('W', 1, 1, w - 2, 2).rect(floor, 1, 3, w - 2, h - 4);
  return m;
}

/* aspecto de los personajes */
const LOOK = {
  player: { hair: '#4a3020', cap: '#e03c3c', shirt: '#3a7ad8', pants: '#2a3448', shoes: '#e03c3c' },
  mama: { hair: '#8a4a2a', shirt: '#e88aa8', pants: '#5a4a7a' },
  profe: { hair: '#2a2230', shirt: '#4aa860', pants: '#3a3a48', glasses: true },
  biblio: { hair: '#c8c8d0', shirt: '#9a5ad0', pants: '#4a3a5a', glasses: true },
  tendero: { hair: '#2a2230', shirt: '#f4f4f4', pants: '#3f6ac8' },
  nino1: { hair: '#f0c040', shirt: '#e8a030', pants: '#3a5a9a' },
  nina1: { hair: '#7a3a1a', shirt: '#e0503e', pants: '#2a3448' },
  nino2: { hair: '#1e1a20', shirt: '#4ab0c0', pants: '#5a4030', skin: '#c88a5a' },
  abuelo: { hair: '#e8e8ec', shirt: '#8a6a4a', pants: '#4a4a52' },
  vecina: { hair: '#d86a30', shirt: '#6ac070', pants: '#4a5a8a', skin: '#e8b088' },
  explora: { hair: '#5a3a1a', cap: '#d8a040', shirt: '#7a8a3a', pants: '#5a4a30' }
};

const M = {};

/* ---------- PUEBLO ABECEDARIO ---------- */
M.pueblo = map('pueblo', 'Pueblo Abecedario', 30, 24, '.')
  .rect(':', 14, 0, 2, 17).rect(':', 3, 7, 24, 2).rect(':', 3, 15, 24, 2)
  .rect('s', 3, 17, 8, 5).rect('~', 4, 18, 6, 3)
  .rect('*', 11, 18, 2, 2).rect('*', 20, 20, 3, 1).rect('*', 8, 4, 2, 1).rect('*', 17, 3, 3, 1)
  .border([14])
  .building('house', 3, 3, 5, 4, 2, 'casa', 4, 6)
  .building('library', 21, 3, 6, 4, 3, 'biblioteca', 5, 7)
  .building('school', 3, 10, 9, 5, 4, 'colegio', 6, 8)
  .building('shop', 19, 11, 5, 4, 2, 'tienda', 4, 5)
  .obj('tree', 17, 18).obj('tree', 24, 18).obj('bush', 13, 20).obj('bush', 14, 20).obj('bush', 2, 5).obj('rock', 26, 13)
  .sign(12, 2, ['PUEBLO ABECEDARIO', '«Donde cada letra cuenta».'])
  .sign(12, 13, ['COLEGIO ABECEDARIO', 'Horario: de 9:00 a 14:00.'])
  .sign(18, 14, ['TIENDA DEL SABER', 'Pócimas, conjuros, ataques y equipo.', '¡Mejora tus atributos y prepárate para los duelos!'])
  .sign(9, 6, ['Casa de la familia del protagonista.'])
  .trainer('leo', 'Aprendiz Leo', 16, 2, LOOK.nino1, 'left', 3, {
    level: 1, hp: 12, atk: 3,
    intro: ['¡Alto ahí! Nadie sale del pueblo sin demostrar lo que sabe.', '¡Te reto a un duelo de sílabas!'],
    win: ['¡Vaya! Sabes contar sílabas mejor que yo.', 'Puedes pasar. El Bosque de las Sílabas está al norte.'],
    after: ['Dicen que en la hierba alta se esconden los Silabones…', '¡Practica con ellos para hacerte más sabio!'] })
  .npc('vecina', 'Marta', 11, 5, LOOK.vecina, ['¡Buenos días! Hoy hace un día perfecto para aprender algo nuevo.'], { wander: 2 })
  .npc('abuelo', 'Abuelo Tomás', 10, 9, LOOK.abuelo, ['Cuando yo iba al colegio, separábamos las sílabas dando palmadas.', 'Ma-ri-po-sa. ¡Cuatro palmadas! ¿Lo ves?'])
  .npc('nina', 'Sara', 18, 12, LOOK.nina1, ['La biblioteca está a la derecha, con el tejado verde.', '¡La bibliotecaria sabe muchísimas cosas!'], { wander: 2 });
for (const x of [17, 18, 19, 20, 21, 22, 23, 24, 25, 26]) M.pueblo.obj('fence', x, 9);
M.pueblo.warp(14, 0, 'bosque', 10, 34, 'up').warp(15, 0, 'bosque', 11, 34, 'up');

/* ---------- BOSQUE DE LAS SÍLABAS ---------- */
M.bosque = map('bosque', 'Bosque de las Sílabas', 24, 36, '.', { enc: { rate: .12 } })
  .rect(':', 10, 28, 2, 8).rect(':', 10, 28, 8, 2).rect(':', 16, 16, 2, 14)
  .rect(':', 6, 14, 12, 2).rect(':', 6, 4, 2, 12).rect(':', 6, 4, 6, 2).rect(':', 10, 0, 2, 6)
  .rect('~', 2, 20, 20, 2).rect('=', 16, 20, 2, 2)
  .rect('s', 2, 19, 14, 1).rect('s', 18, 19, 4, 1).rect('s', 2, 22, 14, 1).rect('s', 18, 22, 4, 1)
  .rect('"', 3, 24, 6, 6).rect('"', 12, 23, 4, 4).rect('"', 9, 8, 8, 5).rect('"', 2, 6, 4, 7)
  .rect('*', 18, 16, 3, 2).rect('*', 2, 31, 3, 2)
  .border([10], [10])
  .obj('tree', 14, 2).obj('tree', 18, 6).obj('tree', 2, 16).obj('tree', 10, 17).obj('tree', 19, 24).obj('tree', 13, 31).obj('tree', 17, 32)
  .obj('rock', 10, 1).obj('rock', 11, 1).obj('rock', 13, 6).obj('rock', 20, 12).obj('bush', 5, 33).obj('bush', 19, 28)
  .sign(12, 33, ['BOSQUE DE LAS SÍLABAS', '¡Cuidado con la hierba alta!'])
  .sign(12, 3, ['GUARIDA DEL TROL TROCAPALABRAS', '¡Peligro! Solo para quien domine las sílabas.'])
  .trainer('clara', 'Estudiante Clara', 18, 25, LOOK.nina1, 'left', 2, {
    level: 1, hp: 14, atk: 3,
    intro: ['¡Eh, tú! Este puente lo vigilo yo.', 'Si quieres cruzar, tendrás que ganarme.'],
    win: ['¡Qué rapidez! Me has dejado sin palabras… ¡y sin sílabas!'],
    after: ['Al otro lado del río los retos son más difíciles. ¡Ánimo!'] })
  .trainer('bruno', 'Erudito Bruno', 12, 13, LOOK.nino2, 'down', 2, {
    level: 2, hp: 18, atk: 4,
    intro: ['Llevo años estudiando las palabras largas.', '¿Sabrás separarlas tan bien como yo?'],
    win: ['Increíble… Hasta «bi-blio-te-ca» la separas sin dudar.'],
    after: ['Sigue hacia el norte. La Sabia Elvira te espera.'] })
  .trainer('elvira', 'Sabia Elvira', 8, 11, LOOK.vecina, 'left', 2, {
    level: 3, hp: 22, atk: 5,
    intro: ['Soy la última prueba antes de la guarida del Trol.', 'Muéstrame toda tu sabiduría.'],
    win: ['Lo has conseguido. Eres digno de enfrentarte al Trol Trocapalabras.', 'Cuando la guarida se abra, estarás preparado.'],
    after: ['La sabiduría no se gana en un día: se gana paso a paso.'] })
  .npc('explora', 'Exploradora Nuria', 18, 23, LOOK.explora, ['Llevo días estudiando a los Silabones.', 'Rompen las palabras en trozos… ¡pero mal!'])
  .npc('nino2', 'Hugo', 12, 16, LOOK.nino2, ['Me he perdido… ¿El pueblo estaba al sur?'], { wander: 1 })
  .npc('guardian', 'Guardián Silvio', 9, 3, LOOK.abuelo, ['Esas rocas tapan la guarida del Trol.', 'Cuando estés preparado, volverás a por él.']);
M.bosque.warp(10, 35, 'pueblo', 14, 1, 'down').warp(11, 35, 'pueblo', 15, 1, 'down');

/* ---------- CASA ---------- */
M.casa = room('casa', 'Tu casa', 10, 9, 'w').rect('r', 3, 4, 3, 2).rect('m', 4, 7, 1, 1)
  .obj('shelf', 1, 1).obj('winIn', 3, 1).obj('winIn', 6, 1).obj('picture', 8, 1)
  .obj('table', 5, 4, { w: 2, items: true }).obj('bed', 8, 3).obj('plant', 1, 3)
  .npc('mama', 'Mamá', 6, 6, LOOK.mama, ['¡Hola, {nombre}! ¿Vienes a descansar un rato?', '¡Listo! Ya has recuperado toda tu energía.'])
  .warp(4, 7, 'pueblo', 5, 7, 'down');

/* ---------- COLEGIO ---------- */
M.colegio = room('colegio', 'Colegio Abecedario', 14, 11, 'w')
  .rect('m', 6, 9, 1, 1)
  .obj('board', 5, 1, { w: 4 }).obj('winIn', 2, 1).obj('winIn', 10, 1).obj('shelf', 12, 1)
  .obj('table', 6, 3, { w: 2, items: true }).obj('plant', 1, 3).obj('plant', 12, 3)
  .npc('profe', 'Profe Luna', 9, 3, LOOK.profe, ['Recuerda: la sabiduría se gana paso a paso.', 'Si te atascas, vuelve a hablar conmigo o mira el menú.'])
  .npc('alu1', 'Irene', 5, 6, LOOK.nina1, ['¿Sabías que «sol» tiene una sola sílaba? Es monosílaba.'], { dir: 'up' })
  .npc('alu2', 'Pablo', 10, 8, LOOK.nino1, ['Yo quiero ser el mejor separando sílabas de toda la clase.'], { dir: 'up' })
  .warp(6, 9, 'pueblo', 7, 15, 'down');
for (const [x, y] of [[3, 5], [5, 5], [8, 5], [10, 5], [3, 7], [5, 7], [8, 7], [10, 7]]) M.colegio.obj('desk', x, y);

/* ---------- BIBLIOTECA ---------- */
M.biblioteca = room('biblioteca', 'Biblioteca', 12, 10, 'c').rect('m', 5, 8, 1, 1)
  .obj('winIn', 5, 1).obj('winIn', 6, 1)
  .obj('table', 6, 6, { w: 2, items: true }).obj('plant', 10, 7)
  .npc('biblio', 'Rosa, la bibliotecaria', 7, 4, LOOK.biblio, ['Shhh… En la biblioteca se habla bajito.', 'Aquí aprenderás los secretos de las palabras.'])
  .warp(5, 8, 'pueblo', 24, 7, 'down');
for (const x of [1, 2, 3, 8, 9, 10]) M.biblioteca.obj('shelf', x, 1);
for (const x of [1, 2, 9, 10]) M.biblioteca.obj('shelf', x, 4);

/* ---------- TIENDA ---------- */
M.tienda = room('tienda', 'Tienda del Saber', 10, 8, 'q').rect('m', 4, 6, 1, 1)
  .obj('counter', 1, 4, { w: 3 }).obj('winIn', 3, 1)
  .obj('shelf', 6, 1, { kind: 'potions' }).obj('shelf', 7, 1, { kind: 'potions' }).obj('shelf', 8, 1, { kind: 'potions' }).obj('plant', 8, 3)
  .npc('tendero', 'Don Ernesto', 2, 3, LOOK.tendero, ['¡Bienvenido a la Tienda del Saber, {nombre}!', 'Aquí tengo pócimas, conjuros, ataques y equipo para que seas aún más sabio. ¡Echa un vistazo!'])
  .warp(4, 6, 'pueblo', 21, 15, 'down');

/* ---------- HISTORIA ---------- */
const STORY = {
  intro: [
    'Hace mucho tiempo, en el Reino de Saberia, se descubrió el mayor tesoro de todos.',
    'No era el oro. Ni las joyas. Ni la fuerza.',
    'Era la sabiduría.',
    'Desde entonces, en Saberia se admira a quien más sabe, a quien más lee y a quien mejor comparte lo que aprende.',
    'Cada año, los jóvenes del reino dejan su casa para recorrer el mundo, superar retos y aprender de los grandes sabios.',
    'Quien demuestre más sabiduría recibirá el título más importante del reino: Gran Sabio de Saberia.',
    'Este año… te toca a ti.'
  ],
  mama: [
    '¡{nombre}! ¡Por fin ha llegado el día!',
    'Hoy sales de casa para vivir tu gran aventura y convertirte en la persona más sabia del mundo.',
    'Por el camino encontrarás aprendices y sabios que no te dejarán pasar sin un duelo de sabiduría.',
    'No te preocupes: cada reto te hará más fuerte… ¡por dentro!',
    'Pero antes, pasa por el colegio: la Profe Luna te enseñará todo lo que necesitas saber.',
    '¡Mucha suerte, {nombre}!'
  ],
  tutorial1: [
    '¡{nombre}! Te estaba esperando. Antes de salir de viaje, tienes que aprender cómo funciona el mundo de Saberia.',
    'MOVERTE: usa la cruceta (o las flechas del teclado). Si mantienes pulsado B, correrás.',
    'HABLAR: ponte delante de una persona o de un cartel y pulsa A.',
    'LA HIERBA ALTA: ahí se esconden los Silabones, criaturas que rompen las palabras. Si caminas por ella, ¡pueden saltar sobre ti!',
    'LOS DUELOS: en cada turno te haré una pregunta. Si aciertas, lanzas un Golpe de Sabiduría. Si fallas, el rival te quita energía.',
    'Lo mejor es practicar. ¡Te reto a un duelo de prueba! Tranquilo: en este no pierdes energía.'
  ],
  tutorial2: [
    '¡Muy bien! Así se gana un duelo.',
    'LOS APRENDICES: por los caminos hay aprendices y sabios. Si pasas por delante y te ven, ¡te retarán! Y no te dejarán pasar hasta que les ganes.',
    'LA ENERGÍA: si te quedas sin energía, volverás a casa. Tu madre te ayudará a recuperarte.',
    'EXPERIENCIA Y MONEDAS: cada duelo ganado te da experiencia para subir de nivel y monedas para la Tienda del Saber, la del tejado azul.',
    'ATRIBUTOS: cada vez que subas de nivel ganarás un punto de saber para mejorar tu Sabiduría, tu Escudo, tu Concentración o tu Suerte.',
    'EL MENÚ: ahí puedes ver tu nivel, tu energía, tus monedas y tu objetivo, abrir la mochila y repartir tus puntos de saber.',
    'Toma, 20 monedas para empezar.',
    'Ya estás listo. Sal del pueblo por el norte, hacia el Bosque de las Sílabas. ¡El aprendiz Leo te espera en la salida!'
  ],
  shopBye: ['¡Gracias por tu visita! Vuelve cuando quieras.'],
  gate: ['¡Eh, espera! La Profe Luna te está buscando.', 'Ve primero al colegio: es el edificio del tejado naranja.'],
  lose: ['Te has quedado sin energía…', 'Vuelves a casa para recuperarte.'],
  home: ['¡Ay, {nombre}, qué susto! Descansa un poco…', 'Ya has recuperado toda tu energía. Sigue intentándolo: de los errores también se aprende.']
};
const PLAYERS = [
  { hair: '#4a3020', cap: '#e03c3c', shirt: '#3a7ad8', pants: '#2a3448', shoes: '#e03c3c' },
  { hair: '#7a3a1a', shirt: '#e85a8a', pants: '#3a3a6a', shoes: '#f4f4f4' },
  { hair: '#1e1a20', cap: '#2fa860', shirt: '#f0b43a', pants: '#3a4a3a', skin: '#c88a5a' },
  { hair: '#f0c040', shirt: '#8a5ad0', pants: '#2a3448', shoes: '#f0c040' }
];

return { MAPS: M, LOOK, STORY, PLAYERS, START: { map: 'casa', x: 7, y: 4, dir: 'left' } };
})();
