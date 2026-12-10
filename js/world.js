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
  m.npc = (id, name, x, y, look, lines, extra = {}) => { m.npcs.push({ id, name, x, y, look, lines, dir: extra.dir || 'down', wander: extra.wander || 0, show: extra.show }); return m; };
  m.trainer = (id, name, x, y, look, dir, range, o) => { m.npcs.push({ id, name, x, y, look, dir, wander: 0, lines: o.after, trainer: { range, topic: 'silabas', ...o } }); return m; };
  m.warp = (x, y, to, tx, ty, dir = 'down') => { m.warps.push({ x, y, to, tx, ty, dir }); return m; };
  m.building = (kind, x, y, w2, h2, door, to, tx, ty, num) => { m.obj('building', x, y, { kind, w: w2, h: h2, door, num }); return m.warp(x + door, y + h2 - 1, to, tx, ty, 'up'); };
  m.lock = key => { m.warps[m.warps.length - 1].lock = key; return m; }; // puerta cerrada según la historia (engine/quests)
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
  tom: { hair: '#c0702a', shirt: '#2f9e6a', pants: '#4a4a52', skin: '#f6d0b0' },
  profe: { hair: '#2a2230', shirt: '#4aa860', pants: '#3a3a48', glasses: true },
  biblio: { hair: '#c8c8d0', shirt: '#9a5ad0', pants: '#4a3a5a', glasses: true },
  tendero: { hair: '#2a2230', shirt: '#f4f4f4', pants: '#3f6ac8' },
  nino1: { hair: '#f0c040', shirt: '#e8a030', pants: '#3a5a9a' },
  nina1: { hair: '#7a3a1a', shirt: '#e0503e', pants: '#2a3448' },
  nino2: { hair: '#1e1a20', shirt: '#4ab0c0', pants: '#5a4030', skin: '#c88a5a' },
  abuelo: { hair: '#e8e8ec', shirt: '#8a6a4a', pants: '#4a4a52' },
  vecina: { hair: '#d86a30', shirt: '#6ac070', pants: '#4a5a8a', skin: '#e8b088' },
  explora: { hair: '#5a3a1a', cap: '#d8a040', shirt: '#7a8a3a', pants: '#5a4a30' },
  decano: { hair: '#d8d8e0', shirt: '#3a3a72', pants: '#2a2a3a', shoes: '#5a3418', glasses: true },
  andra: { hair: '#c8502a', shirt: '#f0b43a', pants: '#3a4a8a', shoes: '#e85a8a' },
  pilar: { hair: '#9a9aa8', shirt: '#d87ab0', pants: '#5a4a6a', skin: '#e8b088' },
  mateo: { hair: '#2a1a14', cap: '#3f7ad8', shirt: '#e03c3c', pants: '#3a3a48', skin: '#c88a5a' },
  fermin: { hair: '#e8e8ec', shirt: '#6a8a5a', pants: '#4a4a52', glasses: true },
  alcaldesa: { hair: '#3a2a20', shirt: '#c0392b', pants: '#2a2a3a', skin: '#e8b088', glasses: true },
  lola: { hair: '#f0c040', cap: '#e85a8a', shirt: '#4ab0c0', pants: '#5a4a7a' }
};

const M = {};

/* ---------- PUEBLO ABECEDARIO ---------- */
M.pueblo = map('pueblo', 'Pueblo Abecedario', 30, 30, '.')
  .rect(':', 14, 0, 2, 26).rect(':', 3, 7, 24, 2).rect(':', 3, 15, 24, 2).rect(':', 3, 26, 24, 2)
  .rect('s', 3, 17, 8, 5).rect('~', 4, 18, 6, 3)
  .rect('*', 11, 18, 2, 2).rect('*', 20, 20, 3, 1).rect('*', 8, 4, 2, 1).rect('*', 17, 3, 3, 1)
  .border([14])
  .building('house', 3, 3, 5, 4, 2, 'casa', 4, 6)
  .building('library', 21, 3, 6, 4, 3, 'biblioteca', 5, 7)
  .building('school', 3, 10, 9, 5, 4, 'colegio', 6, 8)
  .building('shop', 19, 11, 5, 4, 2, 'tienda', 4, 5)
  .obj('tree', 17, 18).obj('tree', 24, 18).obj('bush', 11, 21).obj('bush', 12, 21).obj('bush', 2, 5).obj('rock', 26, 13, { act: 'roca' })
  .sign(12, 2, ['PUEBLO ABECEDARIO', '«Donde cada letra cuenta».'])
  .sign(12, 13, ['COLEGIO ABECEDARIO', 'Horario: de 9:00 a 14:00.'])
  .sign(18, 14, ['TIENDA DEL SABER', 'Pócimas, conjuros, ataques y equipo.', '¡Mejora tus atributos y prepárate para los duelos!'])
  .sign(9, 6, ['Casa de la familia del protagonista.'])
  /* Calle del Ábaco: casas con número (misión del Mapamundi) */
  .building('houseB', 3, 22, 5, 4, 2, 'casa14', 3, 5, 14)
  .building('houseC', 8, 22, 5, 4, 2, 'casa27', 3, 5, 27)
  .building('houseD', 16, 22, 5, 4, 2, 'casa36', 3, 5, 36).lock('andra')
  .building('houseE', 21, 22, 5, 4, 2, 'casa52', 3, 5, 52)
  .sign(13, 24, ['CALLE DEL ÁBACO', 'Casas n.º 14, 27, 36 y 52.'])
  /* obras del pueblo: aparecen cuando se pagan (need 'town:…') */
  .obj('fountain', 24, 11, { need: 'town:fuente', act: 'fuente' })
  .obj('stall', 19, 17, { w: 3, need: 'town:mercado', act: 'lola' })
  .npc('alcaldesa', 'Alcaldesa Carmen', 16, 13, LOOK.alcaldesa, ['¡Gracias a ti el pueblo está precioso! Pronto tendré nuevos proyectos.'], { dir: 'left' })
  .npc('lola', 'Lola', 22, 17, LOOK.lola, ['¡Vuelve cuando quieras!'], { show: S => S && S.town.includes('mercado') })
  .trainer('leo', 'Aprendiz Leo', 16, 2, LOOK.nino1, 'left', 3, {
    level: 1, hp: 26, atk: 4,
    intro: ['¡Alto ahí! Nadie sale del pueblo sin demostrar lo que sabe.', '¡Te reto a un duelo de sílabas!'],
    win: ['¡Vaya! Sabes contar sílabas mejor que yo.', 'Puedes pasar. El Bosque de las Sílabas está al norte.'],
    after: ['Dicen que en la hierba alta se esconden los Silabones…', '¡Practica con ellos para hacerte más sabio!'] })
  .npc('vecina', 'Marta', 11, 5, LOOK.vecina, ['¡Buenos días! Hoy hace un día perfecto para aprender algo nuevo.'], { wander: 2 })
  .npc('abuelo', 'Abuelo Tomás', 10, 9, LOOK.abuelo, ['Cuando yo iba al colegio, separábamos las sílabas dando palmadas.', 'Ma-ri-po-sa. ¡Cuatro palmadas! ¿Lo ves?'])
  .npc('nina', 'Sara', 18, 12, LOOK.nina1, ['La biblioteca está a la derecha, con el tejado verde.', '¡La bibliotecaria sabe muchísimas cosas!'], { wander: 2 });
for (const x of [17, 18, 19, 20, 21, 22, 23, 24, 25, 26]) M.pueblo.obj('fence', x, 9);
M.pueblo.warp(14, 0, 'bosque', 10, 34, 'up').warp(15, 0, 'bosque', 11, 34, 'up');

/* casas de la Calle del Ábaco (todas con la misma planta) */
function abaco(num, who) {
  const m = room('casa' + num, 'Casa n.º ' + num, 8, 8, 'w').rect('m', 3, 6, 1, 1)
    .obj('shelf', 1, 1).obj('winIn', 3, 1).obj('winIn', 5, 1).obj('table', 1, 4, { w: 2, items: true }).obj('plant', 6, 3)
    .warp(3, 6, 'pueblo', { 14: 5, 27: 10, 36: 18, 52: 23 }[num], 26, 'down');
  if (who) m.npc(...who);
  return m;
}
M.casa14 = abaco(14, ['pilar', 'Señora Pilar', 5, 4, LOOK.pilar, ['¿Andra? No, no. Aquí vivimos mi gato Bigotes y yo.', 'Andra es la hija del Decano. Vive en esta misma calle, pero no recuerdo el número…']]);
M.casa27 = abaco(27, ['mateo', 'Mateo', 5, 4, LOOK.mateo, ['Aquí no vive ninguna Andra. Yo soy Mateo y estoy haciendo los deberes de mates.', 'Sumas con llevadas… ¡Uf! Si te llevas una, ¡no te olvides de sumarla a las decenas!']]);
M.casa36 = abaco(36, ['andra', 'Andra', 5, 4, LOOK.andra, ['…'], { show: S => !S || (S.mq | 0) < 4 }]);
M.casa52 = abaco(52, ['fermin', 'Don Fermín', 5, 4, LOOK.fermin, ['¿Andra? Sí, la conozco: siempre va con un libro debajo del brazo.', 'Pero aquí no vive, no. Busca bien en el recado del Decano.']]);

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
  .obj('rock', 10, 1, { act: 'cueva' }).obj('rock', 11, 1, { act: 'cueva' })
  .obj('runestone', 17, 3, { need: 'sq:4', act: 'piedras' }).obj('runestone', 19, 3, { need: 'sq:4', act: 'piedras' }).obj('runestone', 18, 5, { need: 'sq:4', act: 'piedras' }).obj('rock', 13, 6).obj('rock', 20, 12).obj('bush', 5, 33).obj('bush', 19, 28)
  .sign(12, 33, ['BOSQUE DE LAS SÍLABAS', '¡Cuidado con la hierba alta!'])
  .sign(12, 3, ['GUARIDA DEL TROL TROCAPALABRAS', '¡Peligro! Solo para quien domine las sílabas.'])
  .trainer('clara', 'Estudiante Clara', 18, 25, LOOK.nina1, 'left', 2, {
    level: 2, hp: 30, atk: 4,
    intro: ['¡Eh, tú! Este puente lo vigilo yo.', 'Si quieres cruzar, tendrás que ganarme.'],
    win: ['¡Qué rapidez! Me has dejado sin palabras… ¡y sin sílabas!'],
    after: ['Al otro lado del río los retos son más difíciles. ¡Ánimo!'] })
  .trainer('bruno', 'Erudito Bruno', 12, 13, LOOK.nino2, 'down', 2, {
    level: 2, hp: 36, atk: 5,
    intro: ['Llevo años estudiando las palabras largas.', '¿Sabrás separarlas tan bien como yo?'],
    win: ['Increíble… Hasta «bi-blio-te-ca» la separas sin dudar.'],
    after: ['Sigue hacia el norte. La Sabia Elvira te espera.'] })
  .trainer('elvira', 'Sabia Elvira', 8, 11, LOOK.vecina, 'left', 2, {
    level: 3, hp: 42, atk: 5,
    intro: ['Soy la última prueba antes de la guarida del Trol.', 'Muéstrame toda tu sabiduría.'],
    win: ['Lo has conseguido. Eres digno de enfrentarte al Trol Trocapalabras.', 'Cuando la guarida se abra, estarás preparado.'],
    after: ['La sabiduría no se gana en un día: se gana paso a paso.'] })
  .npc('explora', 'Exploradora Nuria', 18, 23, LOOK.explora, ['Llevo días estudiando a los Silabones.', 'Rompen las palabras en trozos… ¡pero mal!'])
  .npc('nino2', 'Hugo', 12, 16, LOOK.nino2, ['Me he perdido… ¿El pueblo estaba al sur?'], { wander: 1 })
  .npc('decano', 'Decano Augusto', 13, 30, LOOK.decano, ['Sigue el camino al norte y cruza el puente. Los grandes sabios te esperan.'], { dir: 'up' })
  .npc('guardian', 'Guardián Silvio', 9, 3, LOOK.abuelo, ['Esas rocas tapan la guarida del Trol.', 'Cuando estés preparado, volverás a por él.']);
M.bosque.warp(10, 35, 'pueblo', 14, 1, 'down').warp(11, 35, 'pueblo', 15, 1, 'down');

/* ---------- CASA ---------- */
M.casa = room('casa', 'Tu casa', 10, 9, 'w').rect('r', 3, 4, 3, 2).rect('m', 4, 7, 1, 1)
  .obj('shelf', 1, 1).obj('winIn', 3, 1).obj('winIn', 6, 1).obj('picture', 8, 1)
  .obj('table', 5, 4, { w: 2, items: true }).obj('bed', 8, 3).obj('plant', 1, 3)
  /* lo que compres en el Mercadillo para tu cuarto */
  .obj('poster', 5, 1, { need: 'poster' }).obj('frameArt', 7, 1, { need: 'cuadro' })
  .obj('globe', 1, 6, { need: 'globo' }).obj('fishtank', 8, 6, { need: 'pecera' }).obj('telescope', 2, 3, { need: 'telescopio' })
  .npc('mama', 'Mamá', 6, 6, LOOK.mama, ['¡Hola, {nombre}! ¿Vienes a descansar un rato?', '¡Listo! Ya has recuperado toda tu energía.'])
  .npc('tom', 'Tom', 3, 6, LOOK.tom, ['Hello again, {nombre}! Nice to see you!', '(Significa: «¡Hola otra vez! ¡Qué bien verte!»)'], { dir: 'right', show: S => S && S.xq >= 1 })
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
    'Toma, 10 monedas para empezar. Gástalas con cabeza: en la tienda nada es barato.'
  ],
  /* misión 1: el Mapamundi */
  mqGive: [
    'Y ahora, tu primera misión de verdad.',
    'Para recorrer el Reino de Saberia necesitarás un MAPAMUNDI: el mapa de toda la región.',
    'El Decano de la Universidad tiene uno. Hoy está de visita en el Bosque de las Sílabas, junto al camino.',
    'Sal del pueblo por el norte. ¡El aprendiz Leo te espera en la salida! Y luego busca al Decano.'
  ],
  mqDecano: [
    '¡Hola! Soy el Decano Augusto, de la Universidad de Saberia.',
    '¿Te envía la Profe Luna? ¿Buscas un Mapamundi? Tengo uno aquí mismo.',
    'Te lo daré encantado… si antes me haces un favor.',
    'Mi hija Andra vive en el Pueblo Abecedario y tengo que darle un recado muy importante. Pero hoy no puedo moverme de aquí: estoy estudiando a los Silabones.',
    'Toma, llévaselo tú. Lo escribí en clave, por si se perdía: el número de su casa está escondido en unas cuentas.',
    'Ábrelo y resuelve las sumas y restas. Puedes hacerlo desde la mochila (Menú → Mochila → Leer) o hablando otra vez conmigo.'
  ],
  mqRead: ['¿Todavía no sabes qué casa es? ¡Vamos, abre el recado y lo vemos juntos!'],
  mqSolved: ['El recado dice: «Andra vive en la casa n.º {casa}».', 'Las casas con número están en la Calle del Ábaco, al sur del pueblo.'],
  mqHint: ['Andra vive en la casa n.º {casa}, en la Calle del Ábaco, al sur del pueblo. ¡Gracias por llevárselo!'],
  mqLocked: ['Llamas a la puerta de la casa n.º 36… pero nadie contesta.', '¿Quién vivirá aquí? Quizá el recado del Decano lo diga.'],
  mqAndra: [
    '¿Sí? ¿Quién eres?',
    '¿Un recado de mi padre? ¡A ver, a ver!',
    '«Querida Andra: ha llegado el día. Ya estás preparada para salir de viaje y buscar la sabiduría por todo el reino. Estoy muy orgulloso de ti. Papá».',
    '¡¡Por fin!! ¡Llevaba muchísimo tiempo esperando este momento!',
    'Gracias por traérmelo, {nombre}. Oye… tú también quieres ser el Gran Sabio de Saberia, ¿verdad?',
    'Pues que lo sepas: yo también voy a ser la persona más sabia del mundo.',
    'Así que desde hoy somos amigos… ¡y rivales! Nos veremos por el camino. ¡Y no pienso ponértelo fácil!',
    '¡Hasta pronto!'
  ],
  mqAlone: ['Andra sale corriendo de casa y te quedas a solas.', 'Ahora tienes una amiga… y una rival. Vuelve al bosque: el Decano te dará el Mapamundi.'],
  mqThanks: [
    '¿Ya se lo has dado? ¡Muchas gracias!',
    'Así que Andra empieza hoy su viaje… Me alegra que tenga a alguien como tú con quien medirse.',
    'Aquí tienes, como te prometí: el Mapamundi de Saberia.'
  ],
  mqGot: ['¡Has conseguido el MAPAMUNDI!', 'Ábrelo desde el menú para ver dónde estás. Cuantos más lugares descubras, más completo estará.'],
  mqReadIntro: ['Abres el recado del Decano.', 'Está escrito en clave: para saber el número de la casa hay que resolver tres cuentas seguidas.'],
  /* Misión 3 · El amigo de intercambio (S.xq) */
  xqRing: [
    'Estás cerca de la guarida del Trol cuando… ¡riiing, riiing! Te suena el móvil.',
    'Es mamá.',
    '«¿{nombre}? ¡Menos mal que te encuentro! Ha llegado un amigo de intercambio, Tom, para pasar unos días con nosotros.»',
    '«El problema es que solo habla inglés y yo no consigo entenderle. ¿Puedes volver a casa un momentito?»',
    '«Seguro que a ti, que eres tan sabio, te entiende mejor que a mí. ¡Te espero!»'
  ],
  xqMama: ['¡Ya has llegado! Tom está en el salón. Habla con él, anda: yo solo le entiendo cuando dice «okay».'],
  xqTom: ['Un chico pelirrojo con una mochila enorme te sonríe y te saluda con la mano.', 'Habla otro idioma, pero con calma y con gestos se le entiende bastante.'],
  xqTomEnd: [
    'Tom dice, despacio y con gestos: «In my town they tell a story about a Troll. He steals words and mixes them up. Then nobody understands anybody!»',
    'Es decir: en su pueblo cuentan que un Trol roba las palabras y las mezcla, y entonces nadie entiende a nadie. ¡Justo como el Trol Trocapalabras!',
    'Tom sigue: «Words are bridges between people. You speak Spanish, I speak English… together we have two bridges!»',
    '(«Las palabras son puentes entre las personas. Tú hablas español, yo hablo inglés… ¡juntos tenemos dos puentes!»)',
    'Tom saca de la mochila una bolsa de galletas: «Biscuits for you, and for your owl!». (Galletas para ti… y para tu búho.)',
    'Has conseguido 2 galletas de Tom. ¡Y has practicado inglés sin darte cuenta!'
  ],
  msgTom: [
    'Hi, {nombre}! It\'s Tom. Good luck with the Troll!',
    '(Significa: «¡Hola, {nombre}! Soy Tom. ¡Buena suerte con el Trol!»)',
    'Ho-la! Gra-cias! Two syllables each. I\'m learning!',
    '(«¡Hola! ¡Gracias! Dos sílabas cada una. ¡Estoy aprendiendo!»)'
  ],
  /* Misión 4 · La leyenda del Trol (S.sq): 4 dígitos, 4 pistas */
  msgLeyenda1: [
    '{nombre}, soy la Profe Luna. Tom me ha contado la leyenda del Trol Trocapalabras… y creo que hay algo más detrás.',
    'Ve a la entrada de la guarida, al norte del bosque, y lee lo que hay escrito en las rocas.',
    'Dicen que la cueva solo se abre a quien descifra la vieja leyenda del pueblo. ¡Ánimo!'
  ],
  sqEarly: ['Unas rocas enormes tapan la entrada de la cueva.', 'Todavía no es el momento de acercarse…'],
  sqCave: [
    'Entre las rocas hay una placa muy antigua, con letras talladas.',
    '«Para abrir esta puerta, descifra la VIEJA LEYENDA DEL PUEBLO.»',
    '«Cuatro dígitos forman la llave. Cada pista te dará uno… y te dirá dónde está la siguiente.»',
    '«La primera pista duerme bajo una roca gris del pueblo: la que está sola, a la derecha.»',
    'Has conseguido el Pergamino de la leyenda. Ahí apuntarás los dígitos y las pistas (Menú → Mochila).'
  ],
  sqCaveAgain: ['La placa sigue ahí: «Cuatro dígitos forman la llave. Cada pista te dará uno».', 'Repasa el Pergamino de la leyenda (Menú → Mochila) para recordar dónde está la siguiente pista.'],
  sqCaveOpen: ['Las rocas de la entrada se han apartado. La cueva del Trol está abierta.', 'Dentro hay oscuridad… y un silencio extraño.'],
  sqRockPlain: ['Es una roca grande y gris, sola junto al camino.', 'Nada especial… por ahora.'],
  sqRock: ['Esta es la roca gris, la que está sola, a la derecha del pueblo.', 'Apartas la tierra de debajo y encuentras un pergamino enrollado, muy viejo.'],
  sqClue1: [
    '«Primera pista. Dígito 1: el {d}.»',
    '«Cuenta la leyenda que los animales de la hierba alta guardan las palabras que el Trol les robó.»',
    '«Camina por la hierba alta del bosque… y uno de ellos saldrá a tu encuentro. Véncelo con sabiduría.»'
  ],
  sqRockAgain: ['Debajo de la roca ya no queda nada. Todo lo importante está en tu Pergamino de la leyenda.'],
  sqRockOpen: ['La roca gris está abierta y vacía. Ya has descifrado la leyenda.'],
  sqAnimal: [
    '¡Los arbustos se mueven! De la hierba alta sale un zorro de pelo naranja, con un pergamino atado a la cola.',
    'Te mira con ojos de listo y parece decir: «¿Quieres mi pista? ¡Demuéstrame lo que sabes!»'
  ],
  sqAnimalWin: [
    'El Zorro Pergamino suelta el rollo de su cola y se va correteando, contento.',
    '«Segunda pista. Dígito 2: el {d}.»',
    '«Quien mejor conoce la leyenda vive en el pueblo, y ya no es joven. Habla con el Abuelo Tomás.»'
  ],
  sqAbuelo: [
    '¿Sigues la pista de la leyenda? Siéntate, que te la cuento.',
    'Desde hace un tiempo, en la cueva del norte vive algo que asusta a los viajeros. Lo llaman el Trol Trocapalabras.',
    'Pero yo, con los años, me he vuelto desconfiado. Hay quien dice que ese «monstruo» grita tan fuerte porque hace mucho que nadie lo escucha.',
    'La última palabra de la leyenda solo se la cuento a quien ha aprendido de verdad. ¡Un duelo de sabiduría!'
  ],
  sqAbueloWin: [
    '«¡Bien! Has aprendido mucho este trimestre. Te debo la tercera pista.»',
    '«Tercera pista. Dígito 3: el {d}.»',
    '«Junto a la cueva, a la derecha de las rocas, hay un claro con unas piedras muy antiguas. Allí se guarda el último dígito… pero hay que saber leerlas.»',
    'Las piedras del claro ya brillan, a la derecha de la entrada de la cueva.'
  ],
  sqStones: [
    'Tres piedras antiguas, con sílabas grabadas, brillan entre la hierba.',
    'Sobre ellas pone: «Ordena las sílabas y la leyenda hablará. Son tres palabras que el Trol olvidó.»'
  ],
  sqStonesWin: [
    'Las tres piedras brillan a la vez y una voz suave susurra: «Amigos… escuchar… compartir».',
    '«Cuarta pista. Dígito 4: el {d}.»',
    '«Ya tienes todos los dígitos. Vuelve a la roca gris del pueblo y gira las ruedas en orden.»'
  ],
  sqStonesDone: ['Las piedras susurran sin parar: «Amigos… escuchar… compartir…»', 'Ya tienes los cuatro dígitos. Vuelve a la roca gris del pueblo.'],
  sqLockHello: 'Gira las cuatro ruedas hasta formar el código de tu Pergamino de la leyenda.',
  sqOpen: [
    'Las cuatro ruedas encajan con un clic. La roca gris se abre y, dentro, hay una frase grabada:',
    '«Ahora conoces la leyenda. Pero el Trol sigue esperando… y quizá no sea lo que parece.»',
    'Muy lejos, al norte del bosque, se oye un gran estruendo: las rocas de la cueva se han movido.'
  ],
  msgLeyenda2: [
    '¡Lo has conseguido, {nombre}! He oído un gran estruendo en el bosque: la cueva del Trol se ha abierto.',
    'Descansa, recupera energía y prepara tu mochila. Pronto te contaré qué hay dentro…',
    'Y recuerda lo que dijo el Abuelo Tomás: a veces, quien asusta es quien más necesita que lo escuchen.'
  ],
  /* Misión 2 · El móvil de mamá (S.pq) */
  pqIntro: [
    '¡{nombre}! Me han contado que has superado a todos los aprendices del bosque. ¡Qué orgullosa estoy!',
    'Ahora que vas a llegar tan lejos, me gustaría poder hablar contigo estés donde estés.',
    'Por eso quiero regalarte un móvil. He visto uno en la Tienda del Saber de Don Ernesto.',
    'Pero no sé si me llegan los ahorros… ¿Me ayudas a hacer las cuentas?'
  ],
  pqPzIntro: ['Mamá saca papel y lápiz.', 'Son restas: empieza por las unidades y, si arriba hay menos, pide prestada una decena.'],
  pqAsk: ['Vaya… me faltan {F} monedas.', 'Tú has ganado muchas monedas en tus duelos. ¿Me ayudarías a pagarlo?', 'No tienes que hacerlo si no quieres: decide tú.'],
  pqAgain: ['¿Has pensado lo del móvil? Me faltan {F} monedas.'],
  pqAgain2: ['¡Has vuelto! ¿Querías decirme algo?'],
  pqPoor: ['Ahora mismo tienes {C} monedas y me faltan {F}.', 'No pasa nada: gana unas cuantas más en los duelos y en la hierba alta, y vuelve.'],
  pqYes: ['¿De verdad? ¡Gracias, {nombre}!', 'Entre los dos lo hemos conseguido. Voy un momento a la tienda de Don Ernesto…'],
  pqGot: ['Al rato, mamá vuelve con una caja envuelta en papel de regalo.', '¡Has conseguido un MÓVIL!', 'Está en Menú → Móvil: ahí puedes leer los mensajes y llamar a mamá.'],
  pqNo: ['Vale, cariño. No pasa nada, son tus monedas.', 'Ya buscaré la manera. ¡Ve con cuidado!'],
  pqThink: [
    'Sales de casa… pero algo no te deja tranquilo.',
    'Mamá te cuida cada vez que vuelves sin energía. Nunca te ha pedido nada a cambio.',
    'Ella ha ahorrado casi todo y solo le faltan {F} monedas. Y el móvil… ¡era para ti!',
    'Ser sabio no es solo saber muchas cosas. También es saber compartir y ayudar a quien te ayuda.',
    'Quizá deberías volver a casa y hablar con mamá.'
  ],
  pqThink2: ['Todavía piensas en mamá y en el móvil…', 'Solo le faltan {F} monedas. ¿Vuelves a hablar con ella?'],
  msgMama1: ['¡Hola, {nombre}! ¿Te llega? Soy mamá.', 'Ya puedo escribirte estés donde estés. Si no sabes qué hacer, llámame y te lo recuerdo.', 'Gracias por ayudarme. ¡Te quiero mucho!'],
  msgTrol: [
    '¡Hola, {nombre}! Soy la Profe Luna. Tu madre me ha dado tu número.',
    'Me han dicho que has superado a todos los aprendices del bosque. ¡Enhorabuena!',
    'Al norte del bosque, tras unas rocas, vive el Trol Trocapalabras. Rompe las palabras y las mezcla…',
    'Pronto podrás enfrentarte a él. Te avisaré por aquí.'
  ],
  call: ['¡Hola, cariño! ¿Qué tal vas?', 'Lo siguiente que tienes que hacer es esto: {goal}', '¡Ánimo, que tú puedes!'],
  /* Plumo, la alcaldesa, el mercadillo y la fuente */
  rosaOwl: [
    '¡Ah, eres tú, {nombre}! Mira quién se ha colado esta mañana por la ventana: un búho bebé.',
    'Se pasa el día mirando los libros… Creo que quiere aprender, como tú.',
    'Aquí no puede quedarse. ¿Lo cuidarías? Se llama Plumo.'
  ],
  owlGot: [
    '¡Plumo se posa en tu hombro! Desde hoy te acompañará a todas partes.',
    'Si le das galletas de nueces y cuentos ilustrados (en la Tienda del Saber), crecerá y te ayudará en los duelos.',
    'Puedes ver cómo está en Menú → Búho.'
  ],
  rosaClass: ['¿Vienes a una clase particular? Cuestan monedas, pero cada clase te da un punto de saber.'],
  alcaldesa: [
    '¡Hola! Soy Carmen, la alcaldesa del Pueblo Abecedario.',
    'Quiero hacer obras para que el pueblo sea aún mejor, pero las arcas están vacías…',
    'Si me ayudas con tus monedas, ¡lo disfrutaremos todos!'
  ],
  lola: ['¡Hola, hola! Te doy la bienvenida al Mercadillo de Lola.', 'Ropa para ir a la moda y cosas bonitas para tu cuarto. ¡Mira, mira!'],
  fuente: ['Bebes agua fresca de la Fuente de las Palabras.', '¡Recuperas toda tu energía!'],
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

/* ---------- teoría que cuentan los vecinos (40 % de las veces) ----------
   Una entrada = lo que dice el personaje. Se elige según lo que estés haciendo. */
const TIPS = {
  intro: ['¿Sabes una cosa? Te cuento un truco:', 'Mi profe siempre decía esto:', 'Escucha, que esto te vendrá bien:', '¡Ah! Una cosa que aprendí en el cole:'],
  silabas: [
    ['Una sílaba es cada golpe de voz al decir una palabra.', 'Da palmadas: «ca-sa» son dos palmadas, así que tiene dos sílabas.'],
    ['Truco: pon la mano debajo de la barbilla y di la palabra despacio.', 'Cada vez que la barbilla baja, es una sílaba. «Pe-lo-ta»: ¡tres!'],
    ['Según sus sílabas, las palabras pueden ser:', 'monosílabas, con una (sol, pan); bisílabas, con dos (me-sa);', 'trisílabas, con tres (pe-lo-ta); y polisílabas, con cuatro o más (ma-ri-po-sa).'],
    ['¿Te lías con los nombres? Fíjate en el principio:', '«mono» es uno, «bi» es dos, «tri» es tres y «poli» quiere decir muchos.'],
    ['En cada sílaba hay siempre, por lo menos, una vocal.', '¡Sin vocal no hay sílaba! Cuenta las vocales separadas y tendrás una pista.'],
    ['Las letras ch, ll y rr nunca se separan: van juntas en la misma sílaba.', 'Mira: co-che, ca-lle, pe-rro.'],
    ['Si una consonante está entre dos vocales, se va con la vocal de detrás.', 'Por eso es «pa-to» y «lu-na», y no «pat-o».'],
    ['Las parejas pl, pr, bl, br, cl, cr, fl, fr, gl, gr, tr y dr van siempre juntas.', 'Por ejemplo: pla-to, li-bro, ca-bra, glo-bo.'],
    ['Si hay dos consonantes entre vocales (y no son pareja), se separan.', 'Así: al-to, can-ta, ár-bol.'],
    ['Cuando una palabra no cabe al final de la línea, se corta por sus sílabas con un guion.', '«Mari-» en una línea y «posa» en la siguiente. ¡Nunca partas una sílaba!']
  ],
  repaso: [
    ['En el diccionario las palabras van por orden alfabético: primero por la primera letra y, si coinciden, por la segunda.'],
    ['Según dónde suena más fuerte, las palabras son agudas (la última sílaba: ca-FÉ), llanas (la penúltima: ME-sa) o esdrújulas (la antepenúltima: PÁ-ja-ro).'],
    ['Las agudas llevan tilde si acaban en n, s o vocal. Las llanas, si NO acaban en n, s o vocal. Las esdrújulas, siempre.'],
    ['Un cuento tiene tres partes: inicio (se presenta todo), nudo (aparece el problema) y desenlace (se resuelve).', 'La fábula acaba con una moraleja: la lección.'],
    ['Palabras derivadas: salen de otra palabra y comparten raíz (pan → panadero). Compuestas: unen dos palabras (para + aguas = paraguas).'],
    ['Diminutivos: hacen pequeño (casa → casita). Aumentativos: hacen grande (casa → casona). Sinónimos: significan casi lo mismo.'],
    ['Polisemia: una palabra con varios significados. «Banco» es para sentarse y también donde se guarda el dinero.'],
    ['Después de punto va mayúscula, y también en los nombres propios (Madrid, Lucía). La coma separa los elementos de una lista.'],
    ['Números de cuatro cifras: unidades, decenas, centenas y unidades de millar. En 4573, el 5 vale 500.', 'Para redondear, mira la cifra de la derecha: si es 5 o más, la anterior sube.'],
    ['Multiplicar es sumar el mismo número varias veces: 4 + 4 + 4 = 3 × 4. Por 10, 100 o 1000 solo hay que añadir ceros.'],
    ['En una división, dividendo ÷ divisor = cociente. Si sobra algo, es el resto, y siempre es menor que el divisor.', 'La mitad es ÷ 2, un tercio es ÷ 3 y un cuarto es ÷ 4.'],
    ['El método científico: observar, preguntar, hacer una hipótesis, comprobarla con un experimento y sacar conclusiones.'],
    ['Los seres vivos nacen, se nutren, se relacionan y se reproducen. Una piedra es un ser inerte.', 'Las plantas fabrican su alimento con luz, agua y aire: eso es la fotosíntesis.'],
    ['La Tierra gira sobre sí misma (rotación: día y noche) y alrededor del Sol (traslación: un año). Por eso hay cuatro estaciones.'],
    ['Mapa físico: montañas, ríos y mares. Mapa político: países y ciudades. Plano: las calles de un lugar pequeño.'],
    ['Los archipiélagos de España son Baleares y Canarias. El Teide, en Tenerife, es el pico más alto de España.'],
    ['En inglés, con deportes de juego se usa «play» (I play hockey) y con judo o gimnasia, «do» (I do judo).', '«It’s got» es «tiene» y «it hasn’t got» es «no tiene».']
  ],
  cuentas: [
    ['Para sumar, coloca bien los números:', 'unidades debajo de unidades y decenas debajo de decenas.'],
    ['Suma con llevadas: empieza siempre por las unidades.', 'Si te sale 10 o más, escribe las unidades y «llévate una» a las decenas.'],
    ['Ejemplo de suma con llevadas: 27 + 15.', '7 + 5 = 12: escribo 2 y me llevo 1. Luego 2 + 1 = 3, y la que me llevaba, 4. ¡Son 42!'],
    ['Resta con llevadas: si arriba hay menos que abajo, no se puede quitar.', 'Pon un 1 delante de la cifra de arriba (le sumas 10) y llévate una a las decenas de abajo.'],
    ['Ejemplo de resta con llevadas: 52 − 27.', 'De 2 no puedo quitar 7: de 12 quito 7 y quedan 5, y me llevo 1.', 'Las decenas: 2 + 1 = 3, y de 5 quito 3, quedan 2. ¡El resultado es 25!'],
    ['¿Quieres comprobar una resta? ¡Haz una suma!', 'Si 52 − 27 = 25, entonces 25 + 27 tiene que dar 52.'],
    ['En las cuentas encadenadas, el resultado de una cuenta es el primer número de la siguiente.', 'Ve paso a paso y no te saltes ninguno.'],
    ['Antes de calcular, piensa más o menos cuánto saldrá.', '38 + 47 es casi 40 + 50 = 90. Si te sale 185, ¡algo ha fallado!']
  ]
};
/* ---------- conversación con Tom (inglés muy básico, A1) ----------
   q = lo que dice Tom · es = su traducción · opts = respuestas (la primera es la buena)
   good = lo que contesta Tom · bad = cuando fallas · hint = pista en español */
const ENG = [
  { q: 'Hello! I\'m Tom. What\'s your name?', es: 'Hola, soy Tom. ¿Cómo te llamas?',
    opts: ['My name is {nombre}.', 'I\'m fine, thank you.', 'It\'s a blue chair.'],
    good: ['Nice to meet you, {nombre}!'], bad: ['Sorry? What\'s your name?'],
    hint: 'Tom te pregunta cómo te llamas (name = nombre). Elige la respuesta que dice tu nombre.' },
  { q: 'How are you today?', es: '¿Qué tal estás hoy?',
    opts: ['I\'m fine, thanks!', 'My name is Tom.', 'It\'s on the table.'],
    good: ['Great! I\'m fine too.'], bad: ['Hmm… how are you?'],
    hint: '«How are you?» es «¿Qué tal estás?». Se contesta con «I\'m fine» (estoy bien).' },
  { q: 'How old are you?', es: '¿Cuántos años tienes?',
    opts: ['I\'m nine years old.', 'I\'m fine, thanks.', 'I like pizza.'],
    good: ['Cool! I\'m nine too!'], bad: ['Sorry? How old are you?'],
    hint: '«How old are you?» pregunta tu edad (old = viejo, años). Se contesta con «I\'m… years old».' },
  { q: 'What\'s your favourite colour?', es: '¿Cuál es tu color favorito?',
    opts: ['My favourite colour is blue.', 'I\'m nine years old.', 'Yes, please.'],
    good: ['Blue! Me too! Look, my backpack is blue.'], bad: ['Hmm… a colour, please!'],
    hint: '«Colour» es «color». Tom quiere saber cuál te gusta más: la respuesta nombra un color.' },
  { q: 'How do you say “hello” in Spanish?', es: '¿Cómo se dice “hello” en español?',
    opts: ['Hola.', 'Adiós.', 'Gracias.'],
    good: ['Ho-la! Ho… la! Two syllables! Hola, hola, hola!'], bad: ['Hmm… that is not «hello», I think.'],
    hint: '«Hello» significa «hola». «Adiós» es para despedirse y «gracias» para dar las gracias.' }
];
return { MAPS: M, LOOK, STORY, TIPS, ENG, PLAYERS, START: { map: 'casa', x: 7, y: 4, dir: 'left' } };
})();
